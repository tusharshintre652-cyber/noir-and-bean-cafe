import { Injectable } from '@angular/core';
import * as THREE from 'three';

export interface RendererOptions {
  canvas: HTMLCanvasElement;
  antialias?: boolean;
  alpha?: boolean;
  maxPixelRatio?: number;
  enableShadows?: boolean;
}

/**
 * Shared Three.js utility service for renderer creation, studio PMREM
 * environment lighting, resizing, and thorough GPU resource disposal.
 */
@Injectable({ providedIn: 'root' })
export class ThreeSceneService {
  createRenderer(options: RendererOptions): THREE.WebGLRenderer {
    const renderer = new THREE.WebGLRenderer({
      canvas: options.canvas,
      antialias: options.antialias ?? true,
      alpha: options.alpha ?? true,
      powerPreference: 'high-performance',
    });

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, options.maxPixelRatio ?? 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;

    if (options.enableShadows) {
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    }

    return renderer;
  }

  /**
   * Builds a procedural dark-studio environment map with warm bronze softbox
   * strips so matte ceramic, glossy crema, and antique bronze reflect realistically
   * without requiring external HDR downloads.
   */
  createStudioEnvironment(renderer: THREE.WebGLRenderer): THREE.Texture {
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    pmremGenerator.compileEquirectangularShader();

    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color(0x0b0908);

    // Warm key softbox
    const keyPanel = new THREE.Mesh(
      new THREE.PlaneGeometry(10, 6),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffe1b8).multiplyScalar(2.6) }),
    );
    keyPanel.position.set(6, 5, 6);
    keyPanel.lookAt(0, 0, 0);
    envScene.add(keyPanel);

    // Bronze overhead strip
    const topStrip = new THREE.Mesh(
      new THREE.PlaneGeometry(12, 3),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(0xd5bd96).multiplyScalar(1.8) }),
    );
    topStrip.position.set(0, 8, 1);
    topStrip.rotation.x = Math.PI / 2;
    envScene.add(topStrip);

    // Cool subtle fill on opposite side for luxury contrast
    const fillPanel = new THREE.Mesh(
      new THREE.PlaneGeometry(8, 8),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(0x7d8a9a).multiplyScalar(0.55) }),
    );
    fillPanel.position.set(-7, 2, 4);
    fillPanel.lookAt(0, 0, 0);
    envScene.add(fillPanel);

    // Warm rim strip behind subject
    const rimStrip = new THREE.Mesh(
      new THREE.PlaneGeometry(9, 4),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(0xa98155).multiplyScalar(2.2) }),
    );
    rimStrip.position.set(-2, 3, -7);
    rimStrip.lookAt(0, 0, 0);
    envScene.add(rimStrip);

    const renderTarget = pmremGenerator.fromScene(envScene, 0.04);
    pmremGenerator.dispose();

    // Dispose helper env scene resources
    this.disposeObject(envScene);

    return renderTarget.texture;
  }

  resizeRenderer(
    renderer: THREE.WebGLRenderer,
    camera: THREE.PerspectiveCamera,
    width: number,
    height: number,
    maxPixelRatio = 2,
  ): void {
    const safeWidth = Math.max(1, width);
    const safeHeight = Math.max(1, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxPixelRatio));
    renderer.setSize(safeWidth, safeHeight, false);
    camera.aspect = safeWidth / safeHeight;
    camera.updateProjectionMatrix();
  }

  /**
   * Recursively disposes geometries, materials, and textures owned by an object tree.
   */
  disposeObject(root: THREE.Object3D): void {
    const disposedTextures = new Set<THREE.Texture>();
    const disposedMaterials = new Set<THREE.Material>();
    const disposedGeometries = new Set<THREE.BufferGeometry>();

    root.traverse((child) => {
      const mesh = child as THREE.Mesh;
      if (mesh.geometry && !disposedGeometries.has(mesh.geometry)) {
        mesh.geometry.dispose();
        disposedGeometries.add(mesh.geometry);
      }

      const materials = Array.isArray(mesh.material)
        ? mesh.material
        : mesh.material
          ? [mesh.material]
          : [];

      for (const mat of materials) {
        if (disposedMaterials.has(mat)) continue;
        disposedMaterials.add(mat);

        for (const value of Object.values(mat)) {
          if (value instanceof THREE.Texture && !disposedTextures.has(value)) {
            value.dispose();
            disposedTextures.add(value);
          }
        }
        mat.dispose();
      }
    });
  }

  disposeScene(
    scene: THREE.Scene,
    renderer: THREE.WebGLRenderer,
    envTexture?: THREE.Texture | null,
  ): void {
    this.disposeObject(scene);
    if (envTexture) {
      envTexture.dispose();
    }
    scene.clear();
    renderer.dispose();
  }
}
