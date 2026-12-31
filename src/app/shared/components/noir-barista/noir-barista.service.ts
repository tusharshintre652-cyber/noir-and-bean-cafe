import { Injectable } from '@angular/core';
import * as THREE from 'three';
import { GLTFLoader, GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';

export interface BaristaSceneConfig {
  canvas: HTMLCanvasElement;
  modelUrl: string;
  maxPixelRatio: number;
  antialias: boolean;
}

/**
 * Dedicated Three.js GLB/GLTF loader for THE NOIR BARISTA (`barista-character.glb`).
 * Strictly preserves the model's original geometry, textures, materials, proportions,
 * and standing pose. Does NOT fake blinking, breathing, or rigid whole-body gestures.
 * Uses a dedicated parent THREE.Group and THREE.Box3 camera framing.
 */
@Injectable()
export class NoirBaristaService {
  private renderer: THREE.WebGLRenderer | null = null;
  private scene: THREE.Scene | null = null;
  private camera: THREE.PerspectiveCamera | null = null;
  private modelPivot: THREE.Group | null = null;
  private keyLight: THREE.DirectionalLight | null = null;
  private rimLight: THREE.PointLight | null = null;

  private clock = new THREE.Clock();
  private animFrameId: number | null = null;
  private isPaused = false;
  private targetCamX = 0;
  private currentCamX = 0;
  private baseCamPos = new THREE.Vector3(0, 1.0, 2.8);
  private lookAtTarget = new THREE.Vector3(0, 0.9, 0);

  async initAndLoad(config: BaristaSceneConfig): Promise<'loaded' | 'missing-asset' | 'error'> {
    // Clean HEAD probe prevents noisy console 404s before file is placed locally
    try {
      const probe = await fetch(config.modelUrl, { method: 'HEAD' });
      if (!probe.ok) {
        return 'missing-asset';
      }
    } catch {
      return 'missing-asset';
    }

    try {
      this.renderer = new THREE.WebGLRenderer({
        canvas: config.canvas,
        antialias: config.antialias,
        alpha: true,
        powerPreference: 'high-performance',
      });
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, config.maxPixelRatio));
      this.renderer.outputColorSpace = THREE.SRGBColorSpace;
      this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
      this.renderer.toneMappingExposure = 1.04;

      this.scene = new THREE.Scene();

      const width = Math.max(1, config.canvas.clientWidth || 300);
      const height = Math.max(1, config.canvas.clientHeight || 240);
      this.camera = new THREE.PerspectiveCamera(32, width / height, 0.05, 50);
      this.renderer.setSize(width, height, false);

      this.setupLighting();

      const loader = new GLTFLoader();
      const gltf = await new Promise<GLTF>((resolve, reject) => {
        loader.load(config.modelUrl, resolve, undefined, reject);
      });

      this.mountModelPreservingOriginals(gltf);
      this.startLoop();
      return 'loaded';
    } catch {
      this.dispose();
      return 'error';
    }
  }

  private setupLighting(): void {
    if (!this.scene) return;

    // Neutral facial fill keeps original skin & clothing tones faithful
    const ambient = new THREE.AmbientLight(0xf0eee9, 0.72);
    this.scene.add(ambient);

    // Controlled warm cinematic key light (never overexposed)
    this.keyLight = new THREE.DirectionalLight(0xffe8cb, 1.85);
    this.keyLight.position.set(1.9, 2.8, 2.5);
    this.scene.add(this.keyLight);

    // Neutral soft fill on opposite side
    const fill = new THREE.DirectionalLight(0xe4e8ec, 0.9);
    fill.position.set(-2.2, 1.8, 1.9);
    this.scene.add(fill);

    // Subtle antique bronze rim accent matching NOIR & BEAN palette
    this.rimLight = new THREE.PointLight(0xa98155, 3.0, 9, 1.8);
    this.rimLight.position.set(-1.3, 2.0, -1.7);
    this.scene.add(this.rimLight);
  }

  private mountModelPreservingOriginals(gltf: GLTF): void {
    if (!this.scene || !this.camera) return;

    // Dedicated parent THREE.Group controls model placement & centering without altering originals
    this.modelPivot = new THREE.Group();
    this.modelPivot.name = 'noir-barista-pivot';
    this.modelPivot.add(gltf.scene);
    this.scene.add(this.modelPivot);

    // Center X/Z and ground base Y cleanly at 0 using Box3
    const rawBox = new THREE.Box3().setFromObject(gltf.scene);
    const rawSize = new THREE.Vector3();
    const rawCenter = new THREE.Vector3();
    rawBox.getSize(rawSize);
    rawBox.getCenter(rawCenter);

    gltf.scene.position.x -= rawCenter.x;
    gltf.scene.position.z -= rawCenter.z;
    gltf.scene.position.y -= rawBox.min.y;

    // Frame full standing character comfortably from updated Box3 bounds
    const box = new THREE.Box3().setFromObject(this.modelPivot);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const vFov = THREE.MathUtils.degToRad(this.camera.fov);
    const hFov = 2 * Math.atan(Math.tan(vFov / 2) * Math.max(0.5, this.camera.aspect));
    const fitV = size.y / (2 * Math.tan(vFov / 2));
    const fitH = size.x / (2 * Math.tan(hFov / 2));
    const dist = Math.max(0.8, Math.max(fitV, fitH) * 1.28);

    this.lookAtTarget.set(0, center.y, 0);
    this.baseCamPos.set(0.08, center.y + size.y * 0.06, dist);
    this.camera.position.copy(this.baseCamPos);
    this.camera.lookAt(this.lookAtTarget);
    this.camera.updateProjectionMatrix();
  }

  /** Very subtle controlled camera framing shift — never rotates or distorts the unrigged model */
  setPointer(nx: number): void {
    this.targetCamX = Math.max(-1, Math.min(1, nx)) * 0.14;
  }

  setPaused(paused: boolean): void {
    this.isPaused = paused;
    if (paused) {
      this.stopLoop();
    } else {
      this.clock.getDelta();
      this.startLoop();
    }
  }

  resize(width: number, height: number, maxPixelRatio = 1.75): void {
    if (!this.renderer || !this.camera) return;
    const w = Math.max(1, width);
    const h = Math.max(1, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxPixelRatio));
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  private startLoop(): void {
    if (this.animFrameId !== null || this.isPaused) return;
    const tick = () => {
      this.animFrameId = requestAnimationFrame(tick);
      this.renderFrame();
    };
    this.animFrameId = requestAnimationFrame(tick);
  }

  private stopLoop(): void {
    if (this.animFrameId !== null) {
      cancelAnimationFrame(this.animFrameId);
      this.animFrameId = null;
    }
  }

  private renderFrame(): void {
    if (!this.renderer || !this.scene || !this.camera) return;
    const elapsed = this.clock.getElapsedTime();

    // Subtle cinematic light warmth modulation (no fake body motion)
    if (this.keyLight) {
      this.keyLight.intensity = 1.82 + Math.sin(elapsed * 0.6) * 0.08;
    }
    if (this.rimLight) {
      this.rimLight.intensity = 2.95 + Math.cos(elapsed * 0.45) * 0.18;
    }

    // Controlled smooth camera framing parallax
    this.currentCamX += (this.targetCamX - this.currentCamX) * 0.05;
    this.camera.position.x = this.baseCamPos.x + this.currentCamX;
    this.camera.position.y = this.baseCamPos.y;
    this.camera.position.z = this.baseCamPos.z;
    this.camera.lookAt(this.lookAtTarget);

    this.renderer.render(this.scene, this.camera);
  }

  dispose(): void {
    this.stopLoop();
    if (this.scene) {
      this.scene.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (mesh.geometry) mesh.geometry.dispose();
        const mats = Array.isArray(mesh.material)
          ? mesh.material
          : mesh.material
            ? [mesh.material]
            : [];
        for (const mat of mats) {
          for (const val of Object.values(mat)) {
            if (val instanceof THREE.Texture) val.dispose();
          }
          mat.dispose();
        }
      });
      this.scene.clear();
    }
    this.renderer?.dispose();
    this.renderer = null;
    this.scene = null;
    this.camera = null;
    this.modelPivot = null;
    this.keyLight = null;
    this.rimLight = null;
  }
}
