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
import { MenuProduct } from '../../../core/data/menu.data';
import { ThreeSceneService } from '../../../core/services/three-scene.service';
import { CoffeeGeometryService, SteamSystem } from '../../../core/services/coffee-geometry.service';
import { PerformanceService } from '../../../core/services/performance.service';

/**
 * Interactive 3D product stage for the NOIR & BEAN menu.
 * Renders procedural 3D vessels matched to each product's colors/type
 * with drag-to-rotate pointer interaction and warm accent rim lighting.
 * Gracefully shows high-res product photography when WebGL is unavailable.
 */
@Component({
  selector: 'app-product-showcase-3d',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="showcase-container"
      #container
      (pointerdown)="onPointerDown($event)"
      (pointermove)="onPointerMove($event)"
      (pointerup)="onPointerUp()"
      (pointerleave)="onPointerUp()"
    >
      @if (use3D()) {
        <canvas #canvas class="showcase-canvas" aria-label="Interactive 3D product preview"></canvas>
        <div class="camera-presets" role="group" aria-label="Camera angle">
          <button
            type="button"
            class="preset-btn"
            [class.active]="cameraAngle() === 'studio'"
            (click)="setCameraAngle('studio'); $event.stopPropagation()"
          >
            3/4 Studio
          </button>
          <button
            type="button"
            class="preset-btn"
            [class.active]="cameraAngle() === 'macro'"
            (click)="setCameraAngle('macro'); $event.stopPropagation()"
          >
            Macro Surface
          </button>
          <button
            type="button"
            class="preset-btn"
            [class.active]="cameraAngle() === 'profile'"
            (click)="setCameraAngle('profile'); $event.stopPropagation()"
          >
            Side Profile
          </button>
        </div>
      } @else {
        <img [src]="product.image" [alt]="product.name" class="showcase-fallback-img" />
      }
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
        width: 100%;
        height: 100%;
      }
      .showcase-container {
        position: relative;
        width: 100%;
        height: 100%;
        min-height: 360px;
        border-radius: 4px;
        overflow: hidden;
        cursor: grab;
        background: radial-gradient(
          circle at 50% 45%,
          rgba(80, 55, 43, 0.34) 0%,
          rgba(22, 16, 12, 0.92) 60%,
          #0b0b0a 100%
        );
        border: 1px solid rgba(213, 189, 150, 0.16);
      }
      .showcase-container:active {
        cursor: grabbing;
      }
      .showcase-canvas {
        display: block;
        width: 100%;
        height: 100%;
      }
      .camera-presets {
        position: absolute;
        top: 0.9rem;
        right: 0.9rem;
        display: inline-flex;
        gap: 0.35rem;
        z-index: 3;
      }
      .preset-btn {
        padding: 0.32rem 0.65rem;
        background: rgba(11, 11, 10, 0.78);
        border: 1px solid rgba(213, 189, 150, 0.24);
        border-radius: 2px;
        color: rgba(245, 240, 232, 0.7);
        font-size: 0.62rem;
        letter-spacing: 0.12em;
        text-transform: uppercase;
        cursor: pointer;
        transition: all 0.2s ease;
      }
      .preset-btn:hover {
        color: #f5f0e8;
        border-color: #d5bd96;
      }
      .preset-btn.active {
        background: #a98155;
        border-color: #a98155;
        color: #0b0b0a;
        font-weight: 600;
      }
      .showcase-fallback-img {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }
    `,
  ],
})
export class ProductShowcase3dComponent implements AfterViewInit, OnChanges, OnDestroy {
  @Input({ required: true }) product!: MenuProduct;

  @ViewChild('container') containerRef?: ElementRef<HTMLDivElement>;
  @ViewChild('canvas') canvasRef?: ElementRef<HTMLCanvasElement>;

  private readonly ngZone = inject(NgZone);
  private readonly threeService = inject(ThreeSceneService);
  private readonly geoService = inject(CoffeeGeometryService);
  private readonly perf = inject(PerformanceService);

  readonly use3D = signal(true);
  readonly cameraAngle = signal<'studio' | 'macro' | 'profile'>('studio');

  private renderer: THREE.WebGLRenderer | null = null;
  private scene: THREE.Scene | null = null;
  private camera: THREE.PerspectiveCamera | null = null;
  private envTex: THREE.Texture | null = null;
  private activeModel: THREE.Group | null = null;
  private steamSystem: SteamSystem | null = null;
  private accentLight: THREE.PointLight | null = null;
  private desiredCamPos = new THREE.Vector3(0, 2.05, 4.9);
  private desiredLookAt = new THREE.Vector3(0, 0.55, 0);
  private currentLookAt = new THREE.Vector3(0, 0.55, 0);
  private modelBoundsSize = new THREE.Vector3(2, 1.5, 2);
  private modelBoundsCenter = new THREE.Vector3(0, 0.6, 0);

  private isDragging = false;
  private lastX = 0;
  private userRotY = -0.45;
  private targetRotY = -0.45;
  private animFrameId: number | null = null;
  private resizeObserver: ResizeObserver | null = null;
  private intersectionObserver: IntersectionObserver | null = null;
  private isVisible = true;
  private clock = new THREE.Clock();

  ngAfterViewInit(): void {
    if (!this.perf.settings().enable3D) {
      this.use3D.set(false);
      return;
    }

    this.ngZone.runOutsideAngular(() => {
      this.initScene();
      this.buildProductModel(this.product);
      this.setupObservers();
      this.startLoop();
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['product'] && !changes['product'].firstChange && this.scene) {
      this.ngZone.runOutsideAngular(() => {
        this.buildProductModel(this.product);
      });
    }
  }

  ngOnDestroy(): void {
    this.stopLoop();
    this.resizeObserver?.disconnect();
    this.intersectionObserver?.disconnect();
    if (this.scene && this.renderer) {
      this.threeService.disposeScene(this.scene, this.renderer, this.envTex);
    }
  }

  onPointerDown(event: PointerEvent): void {
    this.isDragging = true;
    this.lastX = event.clientX;
  }

  onPointerMove(event: PointerEvent): void {
    if (!this.isDragging) return;
    const dx = event.clientX - this.lastX;
    this.lastX = event.clientX;
    this.targetRotY += dx * 0.011;
  }

  onPointerUp(): void {
    this.isDragging = false;
  }

  setCameraAngle(mode: 'studio' | 'macro' | 'profile'): void {
    this.cameraAngle.set(mode);
    this.applyCameraPreset(mode);
  }

  private applyCameraPreset(mode: 'studio' | 'macro' | 'profile'): void {
    if (!this.camera) return;
    const size = this.modelBoundsSize;
    const center = this.modelBoundsCenter;
    const vFov = THREE.MathUtils.degToRad(this.camera.fov);
    const hFov = 2 * Math.atan(Math.tan(vFov / 2) * Math.max(0.6, this.camera.aspect));
    const fitDist =
      Math.max(size.y / (2 * Math.tan(vFov / 2)), size.x / (2 * Math.tan(hFov / 2))) * 1.48;
    const dist = Math.max(3.9, Math.min(6.4, fitDist));

    if (mode === 'macro') {
      // Close-up product photography angle highlighting crema / latte art / ice
      this.desiredCamPos.set(0, size.y * 1.65 + 0.85, Math.max(2.35, dist * 0.54));
      this.desiredLookAt.set(0, size.y * 0.72, 0);
    } else if (mode === 'profile') {
      // Clean side profile angle emphasizing cup/glass silhouette & handle
      this.desiredCamPos.set(0, center.y + 0.18, dist * 1.04);
      this.desiredLookAt.set(0, center.y, 0);
    } else {
      // 3/4 luxury studio framing
      this.desiredCamPos.set(0, center.y + Math.max(0.95, size.y * 0.62), dist);
      this.desiredLookAt.set(0, center.y + 0.05, 0);
    }
  }

  private initScene(): void {
    const canvas = this.canvasRef?.nativeElement;
    const container = this.containerRef?.nativeElement;
    if (!canvas || !container) return;

    const settings = this.perf.settings();
    try {
      this.renderer = this.threeService.createRenderer({
        canvas,
        antialias: settings.antialias,
        alpha: true,
        maxPixelRatio: settings.maxPixelRatio,
      });
    } catch {
      this.ngZone.run(() => this.use3D.set(false));
      return;
    }

    this.scene = new THREE.Scene();
    this.envTex = this.threeService.createStudioEnvironment(this.renderer);
    this.scene.environment = this.envTex;

    const rect = container.getBoundingClientRect();
    this.camera = new THREE.PerspectiveCamera(36, Math.max(1, rect.width) / Math.max(1, rect.height), 0.1, 30);
    this.camera.position.set(0, 2.05, 4.9);
    this.camera.lookAt(0, 0.55, 0);
    this.threeService.resizeRenderer(this.renderer, this.camera, rect.width, rect.height, settings.maxPixelRatio);

    this.scene.add(new THREE.AmbientLight(0x3a281d, 0.72));
    const key = new THREE.DirectionalLight(0xffdfb2, 2.6);
    key.position.set(4, 5, 4);
    this.scene.add(key);

    this.accentLight = new THREE.PointLight(0xa98155, 14, 12);
    this.accentLight.position.set(-2.8, 2.2, -1.5);
    this.scene.add(this.accentLight);

    const pedestal = new THREE.Mesh(
      new THREE.CylinderGeometry(1.75, 1.88, 0.14, 48),
      new THREE.MeshStandardMaterial({ color: 0x15110e, roughness: 0.48, metalness: 0.18 }),
    );
    pedestal.position.y = -0.1;
    this.scene.add(pedestal);
  }

  private buildProductModel(product: MenuProduct): void {
    if (!this.scene) return;

    if (this.activeModel) {
      this.scene.remove(this.activeModel);
      this.threeService.disposeObject(this.activeModel);
      this.activeModel = null;
      this.steamSystem = null;
    }

    const s = product.showcase;
    let group: THREE.Group;

    // Dedicated, visually distinct 3D model for every single coffee & pastry product
    switch (product.id) {
      case 'double-espresso':
      case 'single-origin-cortado':
        group = this.geoService.createDoubleEspressoGroup();
        break;
      case 'velvet-cappuccino':
        group = this.geoService.createVelvetCappuccinoGroup();
        break;
      case 'noir-signature-latte':
        group = this.geoService.createNoirSignatureLatteGroup();
        break;
      case 'dark-mocha':
        group = this.geoService.createDarkMochaGroup();
        break;
      case 'brown-sugar-cold-brew':
      case 'espresso-tonic':
        group = this.geoService.createColdBrewGlassGroup(s.liquidColor, s.accentColor);
        break;
      case 'vanilla-bean-flat-white':
        group = this.geoService.createFlatWhiteGroup();
        break;
      case 'butter-croissant':
        group = this.geoService.createCroissantPlateGroup();
        break;
      case 'belgian-chocolate-tart':
        group = this.geoService.createPastryPlateGroup(s.accentColor, s.liquidColor);
        break;
      default:
        group = this.geoService.createEspressoCupGroup({
          cupColor: s.cupColor,
          saucerColor: '#211a16',
          liquidColor: s.liquidColor,
          foamColor: s.foamColor,
          accentColor: s.accentColor,
          isDemitasse: s.vessel === 'espresso',
        });
    }

    if (s.showSteam && this.perf.settings().steamCount > 0) {
      const steamOrigin =
        product.id === 'dark-mocha'
          ? 1.72
          : product.id === 'noir-signature-latte'
            ? 1.62
            : product.id === 'double-espresso'
              ? 1.15
              : 1.18;
      this.steamSystem = this.geoService.createSteamSystem(
        Math.min(10, this.perf.settings().steamCount),
        steamOrigin,
      );
      group.add(this.steamSystem.group);
    }

    if (this.accentLight) {
      this.accentLight.color.set(s.accentColor);
    }

    group.position.set(0, -0.03, 0);
    group.rotation.y = this.userRotY;
    this.activeModel = group;
    this.scene.add(group);

    // Auto-frame camera cleanly per model using THREE.Box3 bounding box
    if (this.camera) {
      const box = new THREE.Box3().setFromObject(group);
      box.getSize(this.modelBoundsSize);
      box.getCenter(this.modelBoundsCenter);
      this.applyCameraPreset(this.cameraAngle());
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
        this.isVisible = entries[0]?.isIntersecting ?? false;
        if (this.isVisible) {
          this.clock.getDelta();
          this.startLoop();
        } else {
          this.stopLoop();
        }
      },
      { threshold: 0.05 },
    );
    this.intersectionObserver.observe(container);
  }

  private startLoop(): void {
    if (this.animFrameId !== null || !this.isVisible) return;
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
    if (!this.renderer || !this.scene || !this.camera || !this.activeModel) return;
    const delta = Math.min(this.clock.getDelta(), 0.05);
    const elapsed = this.clock.getElapsedTime();

    if (!this.isDragging) {
      this.targetRotY += delta * 0.28;
    }
    this.userRotY += (this.targetRotY - this.userRotY) * 0.1;
    this.activeModel.rotation.y = this.userRotY;
    this.activeModel.position.y = -0.03 + Math.sin(elapsed * 1.1) * 0.04;

    this.camera.position.lerp(this.desiredCamPos, 0.08);
    this.currentLookAt.lerp(this.desiredLookAt, 0.08);
    this.camera.lookAt(this.currentLookAt);

    this.steamSystem?.update(elapsed, delta, 0.9);
    this.renderer.render(this.scene, this.camera);
  }
}
