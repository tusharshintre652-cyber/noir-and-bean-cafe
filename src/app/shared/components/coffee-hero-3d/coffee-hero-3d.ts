import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Input,
  NgZone,
  OnChanges,
  OnDestroy,
  SimpleChanges,
  ViewChild,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import * as THREE from 'three';
import { ThreeSceneService } from '../../../core/services/three-scene.service';
import { CoffeeGeometryService, SteamSystem } from '../../../core/services/coffee-geometry.service';
import { PerformanceService } from '../../../core/services/performance.service';
import { BRAND_CONFIG } from '../../../core/config/brand.config';

interface OrbitBeanData {
  radius: number;
  heightOffset: number;
  angle: number;
  speed: number;
  scale: number;
  rotSpeedX: number;
  rotSpeedY: number;
  phase: number;
}

/**
 * Signature full-screen 3D espresso cup hero scene.
 * Supports scroll-driven cinematic chapters (0..1 progress) for:
 *   0.00–0.20: Scene 01 — The Coffee Cup
 *   0.20–0.42: Scene 02 — The Coffee Beans
 *   0.42–0.68: Scene 03 — The Brew (animated golden pour arc)
 *   0.68–0.85: Scene 04 — The Experience (wide atmospheric pull-back)
 *   0.85–1.00: Scene 05 — The Brand (poised final resting angle)
 * Automatically suspends rendering when off-screen and falls back cleanly
 * to a luxury static composition when WebGL is disabled or tier is LOW.
 */
@Component({
  selector: 'app-coffee-hero-3d',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="hero-3d-shell" #container>
      @if (use3D()) {
        <canvas #canvas class="hero-3d-canvas" aria-hidden="true"></canvas>
      } @else {
        <div class="hero-3d-fallback" role="img" aria-label="NOIR &amp; BEAN signature espresso cup">
          <div class="fallback-glow"></div>
          <img
            [src]="fallbackImage"
            alt="Signature espresso cup with warm bronze lighting"
            class="fallback-img"
            (error)="onFallbackImgError($event)"
          />
          <div class="fallback-vignette"></div>
        </div>
      }
      @if (contextLost()) {
        <div class="context-lost-banner">
          WebGL context paused — displaying static artwork.
        </div>
      }
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
        width: 100%;
        height: 100%;
        position: relative;
      }
      .hero-3d-shell {
        position: relative;
        width: 100%;
        height: 100%;
        overflow: hidden;
        background: radial-gradient(
          circle at 62% 48%,
          rgba(80, 55, 43, 0.28) 0%,
          rgba(33, 23, 17, 0.2) 38%,
          #0b0b0a 78%
        );
      }
      .hero-3d-canvas {
        display: block;
        width: 100%;
        height: 100%;
        outline: none;
      }
      .hero-3d-fallback {
        position: relative;
        width: 100%;
        height: 100%;
        display: flex;
        align-items: center;
        justify-content: center;
        background:
          radial-gradient(circle at 64% 48%, rgba(169, 129, 85, 0.22), transparent 46%),
          radial-gradient(circle at 50% 60%, rgba(80, 55, 43, 0.26), #0b0b0a 72%);
      }
      .fallback-glow {
        position: absolute;
        right: 14%;
        top: 26%;
        width: min(46vw, 520px);
        height: min(46vw, 520px);
        border-radius: 50%;
        background: radial-gradient(
          circle,
          rgba(213, 189, 150, 0.18) 0%,
          rgba(169, 129, 85, 0.08) 38%,
          rgba(169, 129, 85, 0) 72%
        );
        pointer-events: none;
      }
      .fallback-img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        opacity: 0.72;
      }
      .fallback-vignette {
        position: absolute;
        inset: 0;
        background: linear-gradient(
          90deg,
          rgba(11, 11, 10, 0.9) 0%,
          rgba(11, 11, 10, 0.45) 55%,
          rgba(11, 11, 10, 0.7) 100%
        );
        pointer-events: none;
      }
      .context-lost-banner {
        position: absolute;
        bottom: 1.25rem;
        right: 1.25rem;
        padding: 0.5rem 0.9rem;
        background: rgba(11, 11, 10, 0.85);
        border: 1px solid rgba(213, 189, 150, 0.3);
        font-size: 0.75rem;
        color: #d5bd96;
      }
    `,
  ],
})
export class CoffeeHero3dComponent implements AfterViewInit, OnChanges, OnDestroy {
  @ViewChild('container') containerRef?: ElementRef<HTMLDivElement>;
  @ViewChild('canvas') canvasRef?: ElementRef<HTMLCanvasElement>;

  /** Scroll progress normalized 0..1 controlling cinematic camera choreography */
  @Input() scrollProgress = 0;

  private readonly ngZone = inject(NgZone);
  private readonly threeService = inject(ThreeSceneService);
  private readonly geoService = inject(CoffeeGeometryService);
  private readonly perf = inject(PerformanceService);

  readonly fallbackImage = BRAND_CONFIG.assets.heroFallbackImage;
  readonly use3D = signal(true);
  readonly contextLost = signal(false);

  private renderer: THREE.WebGLRenderer | null = null;
  private scene: THREE.Scene | null = null;
  private camera: THREE.PerspectiveCamera | null = null;
  private envTex: THREE.Texture | null = null;

  private cupGroup: THREE.Group | null = null;
  private beansMesh: THREE.InstancedMesh | null = null;
  private beanData: OrbitBeanData[] = [];
  private dustPoints: THREE.Points | null = null;
  private steamSystem: SteamSystem | null = null;
  private pourStream: THREE.Mesh | null = null;
  private keyLight: THREE.DirectionalLight | null = null;

  private raycaster = new THREE.Raycaster();
  private pointer = new THREE.Vector2(0, 0);
  private targetPointer = new THREE.Vector2(0, 0);
  private isHovered = false;

  private animFrameId: number | null = null;
  private resizeObserver: ResizeObserver | null = null;
  private intersectionObserver: IntersectionObserver | null = null;
  private isVisible = true;
  private clock = new THREE.Clock();
  private smoothScroll = 0;
  private tempDummy = new THREE.Object3D();
  private tempTargetCamPos = new THREE.Vector3();
  private tempTargetLookAt = new THREE.Vector3();
  private currentLookAt = new THREE.Vector3(0, 0.32, 0);
  private baseFitDistance = 6.8;

  private readonly onPointerMoveBound = (e: PointerEvent) => this.handlePointerMove(e);
  private readonly onContextLostBound = (e: Event) => {
    e.preventDefault();
    this.contextLost.set(true);
    this.stopLoop();
  };
  private readonly onContextRestoredBound = () => {
    this.contextLost.set(false);
    this.startLoop();
  };

  ngAfterViewInit(): void {
    const settings = this.perf.settings();
    if (!settings.enable3D) {
      this.use3D.set(false);
      return;
    }

    this.ngZone.runOutsideAngular(() => {
      this.initScene();
      this.setupObservers();
      window.addEventListener('pointermove', this.onPointerMoveBound, { passive: true });
      this.startLoop();
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['scrollProgress']) {
      // Clamped smoothly inside render loop
      this.scrollProgress = Math.max(0, Math.min(1, Number(this.scrollProgress) || 0));
    }
  }

  ngOnDestroy(): void {
    this.stopLoop();
    window.removeEventListener('pointermove', this.onPointerMoveBound);
    this.resizeObserver?.disconnect();
    this.intersectionObserver?.disconnect();

    if (this.canvasRef?.nativeElement) {
      this.canvasRef.nativeElement.removeEventListener('webglcontextlost', this.onContextLostBound);
      this.canvasRef.nativeElement.removeEventListener(
        'webglcontextrestored',
        this.onContextRestoredBound,
      );
    }

    if (this.scene && this.renderer) {
      this.threeService.disposeScene(this.scene, this.renderer, this.envTex);
    }
    this.scene = null;
    this.renderer = null;
    this.camera = null;
    this.envTex = null;
  }

  onFallbackImgError(event: Event): void {
    const img = event.target as HTMLImageElement;
    img.style.display = 'none';
  }

  private initScene(): void {
    const canvas = this.canvasRef?.nativeElement;
    const container = this.containerRef?.nativeElement;
    if (!canvas || !container) return;

    const settings = this.perf.settings();

    canvas.addEventListener('webglcontextlost', this.onContextLostBound, false);
    canvas.addEventListener('webglcontextrestored', this.onContextRestoredBound, false);

    try {
      this.renderer = this.threeService.createRenderer({
        canvas,
        antialias: settings.antialias,
        alpha: true,
        maxPixelRatio: settings.maxPixelRatio,
        enableShadows: settings.enableShadows,
      });
    } catch {
      this.ngZone.run(() => this.use3D.set(false));
      return;
    }

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0x0c0907, 0.055);
    this.envTex = this.threeService.createStudioEnvironment(this.renderer);
    this.scene.environment = this.envTex;

    const rect = container.getBoundingClientRect();
    const width = Math.max(1, rect.width);
    const height = Math.max(1, rect.height);

    this.camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 50);
    this.camera.position.set(0.1, 1.82, 6.85);
    this.camera.updateProjectionMatrix();
    this.threeService.resizeRenderer(this.renderer, this.camera, width, height, settings.maxPixelRatio);

    this.buildLighting(settings.enableShadows);
    this.buildHeroSubject(settings.beanCount, settings.particleCount, settings.steamCount);
  }

  private buildLighting(enableShadows: boolean): void {
    if (!this.scene) return;

    const ambient = new THREE.AmbientLight(0x3a2a1e, 0.65);
    this.scene.add(ambient);

    const hemi = new THREE.HemisphereLight(0xd5bd96, 0x1b120d, 0.55);
    this.scene.add(hemi);

    // Warm antique bronze key light
    this.keyLight = new THREE.DirectionalLight(0xffdfb0, 2.8);
    this.keyLight.position.set(4.5, 6.5, 4.2);
    if (enableShadows) {
      this.keyLight.castShadow = true;
      this.keyLight.shadow.mapSize.set(1024, 1024);
      this.keyLight.shadow.bias = -0.0005;
    }
    this.scene.add(this.keyLight);

    // Dramatic espresso rim light behind the cup
    const rimLight = new THREE.PointLight(0xa98155, 16, 18, 1.8);
    rimLight.position.set(-3.4, 2.2, -3.0);
    this.scene.add(rimLight);

    // Subtle cool-neutral fill to sculpt the dark stoneware edge
    const fillLight = new THREE.DirectionalLight(0x8e99a8, 0.7);
    fillLight.position.set(-4.5, 1.2, 3.0);
    this.scene.add(fillLight);

    // Warm spotlight glow on crema surface
    const cremaGlow = new THREE.PointLight(0xe5c391, 5.5, 6, 2);
    cremaGlow.position.set(0.2, 2.5, 1.1);
    this.scene.add(cremaGlow);
  }

  private buildHeroSubject(beanCount: number, particleCount: number, steamCount: number): void {
    if (!this.scene) return;

    // Signature Espresso Cup framed cleanly via THREE.Box3 bounding box calculation
    this.cupGroup = this.geoService.createEspressoCupGroup({
      cupColor: '#2d2520',
      saucerColor: '#241d19',
      accentColor: '#c8a06d',
      liquidColor: '#261209',
      foamColor: '#8d562d',
      scale: 0.96,
    });
    this.cupGroup.name = 'hero-espresso-assembly';
    this.cupGroup.position.set(1.38, -0.42, 0);
    this.cupGroup.rotation.set(0.06, -0.48, 0.0);
    this.scene.add(this.cupGroup);

    // Measure actual assembly bounds via THREE.Box3 for reliable camera framing
    const assemblyBox = new THREE.Box3().setFromObject(this.cupGroup);
    const assemblySize = new THREE.Vector3();
    assemblyBox.getSize(assemblySize);
    this.baseFitDistance = this.computeFitDistance(assemblySize, 34, this.camera?.aspect ?? 1.6);

    // Subtle reflective obsidian stage disc anchored directly beneath the saucer
    const stageDisc = new THREE.Mesh(
      new THREE.CylinderGeometry(2.6, 2.75, 0.04, 64),
      new THREE.MeshPhysicalMaterial({
        color: 0x100c09,
        roughness: 0.24,
        metalness: 0.3,
        clearcoat: 0.58,
        clearcoatRoughness: 0.32,
        transparent: true,
        opacity: 0.52,
      }),
    );
    stageDisc.position.set(0, -0.025, 0);
    stageDisc.receiveShadow = true;
    stageDisc.name = 'stage-disc';
    this.cupGroup.add(stageDisc);

    // Subtle antique bronze inlay hairline on the stage disc
    const stageRing = new THREE.Mesh(
      new THREE.TorusGeometry(2.15, 0.009, 12, 96),
      new THREE.MeshStandardMaterial({
        color: 0xa98155,
        roughness: 0.28,
        metalness: 0.9,
        transparent: true,
        opacity: 0.4,
      }),
    );
    stageRing.rotation.x = Math.PI / 2;
    stageRing.position.set(0, 0.002, 0);
    stageRing.name = 'stage-ring';
    this.cupGroup.add(stageRing);

    // Rising volumetric steam wisps above cup
    if (steamCount > 0) {
      this.steamSystem = this.geoService.createSteamSystem(steamCount, 1.38);
      this.cupGroup.add(this.steamSystem.group);
    }

    // Animated golden espresso pour stream (visible prominently during Scene 03 — The Brew)
    const pourCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.45, 4.2, -0.15),
      new THREE.Vector3(0.32, 3.1, -0.05),
      new THREE.Vector3(0.14, 2.0, 0.02),
      new THREE.Vector3(0.02, 1.15, 0),
    ]);
    const pourGeo = new THREE.TubeGeometry(pourCurve, 32, 0.048, 12, false);
    const pourMat = new THREE.MeshPhysicalMaterial({
      color: 0x5c2f14,
      emissive: 0x2f1506,
      emissiveIntensity: 0.4,
      roughness: 0.12,
      metalness: 0.15,
      clearcoat: 1,
      transparent: true,
      opacity: 0,
    });
    this.pourStream = new THREE.Mesh(pourGeo, pourMat);
    this.cupGroup.add(this.pourStream);

    // Orbiting coffee beans using InstancedMesh for optimal GPU performance
    if (beanCount > 0) {
      const beanGeo = this.geoService.createCoffeeBeanGeometry();
      const beanMat = this.geoService.createCoffeeBeanMaterial();
      this.beansMesh = new THREE.InstancedMesh(beanGeo, beanMat, beanCount);
      this.beansMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

      this.beanData = [];
      for (let i = 0; i < beanCount; i++) {
        this.beanData.push({
          radius: 1.9 + Math.random() * 2.1,
          heightOffset: -0.9 + Math.random() * 2.8,
          angle: (i / beanCount) * Math.PI * 2 + Math.random() * 0.4,
          speed: 0.12 + Math.random() * 0.14,
          scale: 0.65 + Math.random() * 0.65,
          rotSpeedX: (Math.random() - 0.5) * 0.8,
          rotSpeedY: (Math.random() - 0.5) * 0.9,
          phase: Math.random() * Math.PI * 2,
        });
      }
      this.scene.add(this.beansMesh);
    }

    // Subtle warm atmospheric bronze dust motes
    if (particleCount > 0) {
      const positions = new Float32Array(particleCount * 3);
      for (let i = 0; i < particleCount; i++) {
        positions[i * 3] = (Math.random() - 0.45) * 11;
        positions[i * 3 + 1] = (Math.random() - 0.5) * 6;
        positions[i * 3 + 2] = (Math.random() - 0.5) * 8;
      }
      const pGeo = new THREE.BufferGeometry();
      pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      const pMat = new THREE.PointsMaterial({
        color: 0xd5bd96,
        size: 0.036,
        transparent: true,
        opacity: 0.48,
        depthWrite: false,
      });
      this.dustPoints = new THREE.Points(pGeo, pMat);
      this.scene.add(this.dustPoints);
    }
  }

  private setupObservers(): void {
    const container = this.containerRef?.nativeElement;
    if (!container) return;

    this.resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        if (this.renderer && this.camera) {
          this.threeService.resizeRenderer(
            this.renderer,
            this.camera,
            entry.contentRect.width,
            entry.contentRect.height,
            this.perf.settings().maxPixelRatio,
          );
        }
      }
    });
    this.resizeObserver.observe(container);

    this.intersectionObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        this.isVisible = entry?.isIntersecting ?? true;
        if (this.isVisible) {
          this.clock.getDelta();
          this.startLoop();
        } else {
          this.stopLoop();
        }
      },
      { threshold: 0.02 },
    );
    this.intersectionObserver.observe(container);
  }

  private handlePointerMove(event: PointerEvent): void {
    if (!this.perf.settings().enablePointerParallax) return;
    const x = (event.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
    const y = -(event.clientY / Math.max(1, window.innerHeight)) * 2 + 1;
    this.targetPointer.set(x, y);

    // Light raycasting over the hero cup for subtle interactive bronze highlight
    if (this.camera && this.cupGroup) {
      this.raycaster.setFromCamera(this.targetPointer, this.camera);
      const hits = this.raycaster.intersectObject(this.cupGroup, true);
      this.isHovered = hits.length > 0;
    }
  }

  private startLoop(): void {
    if (this.animFrameId !== null || !this.isVisible || this.contextLost()) return;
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
    if (!this.renderer || !this.scene || !this.camera || !this.cupGroup) return;

    const delta = Math.min(this.clock.getDelta(), 0.05);
    const elapsed = this.clock.getElapsedTime();
    const isMobile = this.perf.isMobileViewport();

    // Smooth pointer & scroll interpolation
    this.pointer.lerp(this.targetPointer, 0.055);
    this.smoothScroll += (this.scrollProgress - this.smoothScroll) * 0.075;
    const p = this.smoothScroll;

    // Restrained floating motion and slow rotation on unified parent assembly
    // Ensures cup, saucer, spoon, crema, meniscus, and stage disc never separate
    const desktopRightShift = isMobile ? 0 : 1.38 * (1 - Math.min(p * 2.1, 1));
    this.cupGroup.position.y = (isMobile ? 0.32 : -0.42) + Math.sin(elapsed * 0.85) * 0.065;
    this.cupGroup.position.x = desktopRightShift;
    this.cupGroup.scale.setScalar(isMobile ? 0.72 : 0.96);
    this.cupGroup.rotation.y =
      -0.48 + elapsed * 0.15 + p * Math.PI * 1.1 + this.pointer.x * 0.16;
    this.cupGroup.rotation.x = 0.06 + this.pointer.y * 0.045;

    // Subtle interactive warm light pulse on cup hover
    if (this.keyLight) {
      const targetIntensity = this.isHovered ? 3.2 : 2.65;
      this.keyLight.intensity += (targetIntensity - this.keyLight.intensity) * 0.08;
    }

    // Box3-derived base framing distance keeps full saucer + handle + spoon visible
    const aspect = this.camera.aspect || 1.6;
    const fitZ = Math.max(isMobile ? 7.6 : 6.4, Math.min(9.2, this.baseFitDistance * (aspect < 1.2 ? 1.18 : 1.0)));

    // Scroll-driven cinematic camera choreography aligned with Scene 01–04
    const px = this.perf.settings().enablePointerParallax
      ? this.pointer.x * 0.38
      : Math.sin(elapsed * 0.25) * 0.2;
    const py = this.perf.settings().enablePointerParallax ? this.pointer.y * 0.22 : 0;

    if (p < 0.22) {
      // Initial Hero — poised product-photography elevation showcasing cup silhouette + crema
      const t = p / 0.22;
      this.tempTargetCamPos.set(
        (isMobile ? 0 : 0.08) + px - t * 0.25,
        (isMobile ? 2.15 : 1.82) + py - t * 0.1,
        fitZ - t * 0.55,
      );
      this.tempTargetLookAt.set(isMobile ? 0 : 0.15 * (1 - t), isMobile ? 0.2 : 0.22, 0);
    } else if (p < 0.45) {
      // Scene 01 — The Coffee Cup
      const t = (p - 0.22) / 0.23;
      this.tempTargetCamPos.set(-0.18 + px + t * 0.65, 1.78 + py + t * 0.12, fitZ - 0.55 - t * 0.6);
      this.tempTargetLookAt.set(0, 0.28, 0);
    } else if (p < 0.65) {
      // Scene 02 — The Coffee Beans
      const t = (p - 0.45) / 0.2;
      this.tempTargetCamPos.set(0.45 + px + t * 0.55, 1.9 + py + t * 0.22, fitZ - 1.15 - t * 0.25);
      this.tempTargetLookAt.set(0, 0.35, 0);
    } else if (p < 0.85) {
      // Scene 03 — The Brewing Process
      const t = (p - 0.65) / 0.2;
      this.tempTargetCamPos.set(1.0 + px - t * 1.25, 2.15 + py + t * 0.32, fitZ - 1.4 + t * 1.0);
      this.tempTargetLookAt.set(0, 0.55 - t * 0.18, 0);
    } else {
      // Scene 04 — The Coffee Experience
      const t = (p - 0.85) / 0.15;
      this.tempTargetCamPos.set(-0.25 + px + t * 0.55, 2.4 + py - t * 0.35, fitZ - 0.4 + t * 0.75);
      this.tempTargetLookAt.set(0, 0.3, 0);
    }

    this.camera.position.lerp(this.tempTargetCamPos, 0.08);
    this.currentLookAt.lerp(this.tempTargetLookAt, 0.08);
    this.camera.lookAt(this.currentLookAt);

    // Reveal animated espresso pour stream & subtle crema ripple during Scene 03 (scroll 0.62..0.84)
    if (this.pourStream) {
      const mat = this.pourStream.material as THREE.MeshPhysicalMaterial;
      const brewActive = p > 0.62 && p < 0.84;
      const brewIntensity = brewActive ? Math.sin(((p - 0.62) / 0.22) * Math.PI) : 0;
      mat.opacity += (brewIntensity * 0.88 - mat.opacity) * 0.1;
      this.pourStream.visible = mat.opacity > 0.02;
      this.pourStream.scale.y = 0.96 + Math.sin(elapsed * 8) * 0.04;

      const surface = this.cupGroup.getObjectByName('coffee-surface');
      if (surface) {
        surface.position.y = 1.055 + brewIntensity * 0.045 + Math.sin(elapsed * 5) * 0.004 * brewIntensity;
        surface.scale.setScalar(1 + Math.sin(elapsed * 9) * 0.008 * brewIntensity);
      }
    }

    // Orbiting coffee beans via InstancedMesh (gently widens during Scene 02 — The Coffee Beans)
    if (this.beansMesh && this.beanData.length > 0) {
      const spreadBoost = 1 + (p > 0.42 && p < 0.64 ? 0.18 : 0);
      const centerX = this.cupGroup.position.x;
      for (let i = 0; i < this.beanData.length; i++) {
        const b = this.beanData[i];
        const a = b.angle + elapsed * b.speed + p * 1.8;
        const rx = Math.cos(a) * b.radius * spreadBoost + centerX;
        const rz = Math.sin(a) * (b.radius * 0.72) * spreadBoost;
        const ry = b.heightOffset + Math.sin(elapsed * 0.9 + b.phase) * 0.22;

        this.tempDummy.position.set(rx, ry, rz);
        this.tempDummy.rotation.set(
          elapsed * b.rotSpeedX + b.phase,
          elapsed * b.rotSpeedY + a,
          b.phase * 0.4,
        );
        this.tempDummy.scale.setScalar(b.scale);
        this.tempDummy.updateMatrix();
        this.beansMesh.setMatrixAt(i, this.tempDummy.matrix);
      }
      this.beansMesh.instanceMatrix.needsUpdate = true;
    }

    // Atmospheric dust drift
    if (this.dustPoints) {
      this.dustPoints.rotation.y = elapsed * 0.018;
      this.dustPoints.position.y = Math.sin(elapsed * 0.25) * 0.15;
    }

    // Rising steam (intensifies gently during Scene 03 — The Brewing Process)
    this.steamSystem?.update(elapsed, delta, p > 0.62 && p < 0.84 ? 1.35 : 1);

    this.renderer.render(this.scene, this.camera);
  }

  /**
   * Computes a safe camera distance from a THREE.Box3 bounding box size so the
   * complete cup, handle, saucer, and spoon remain comfortably framed on any aspect ratio.
   */
  private computeFitDistance(size: THREE.Vector3, fovDeg: number, aspect: number): number {
    const vFov = THREE.MathUtils.degToRad(fovDeg);
    const hFov = 2 * Math.atan(Math.tan(vFov / 2) * Math.max(0.5, aspect));
    const distV = size.y / (2 * Math.tan(vFov / 2));
    const distH = size.x / (2 * Math.tan(hFov / 2));
    // Padding factor keeps breathing room around the saucer, handle, and rising steam
    return Math.max(distV, distH) * 1.48;
  }
}
