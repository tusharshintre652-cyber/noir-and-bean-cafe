import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  NgZone,
  OnDestroy,
  ViewChild,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import * as THREE from 'three';
import { ThreeSceneService } from '../../../core/services/three-scene.service';
import { CoffeeGeometryService } from '../../../core/services/coffee-geometry.service';
import { PerformanceService } from '../../../core/services/performance.service';

interface BeanInstance {
  x: number;
  y: number;
  z: number;
  scale: number;
  rotX: number;
  rotY: number;
  rotZ: number;
  speed: number;
  phase: number;
}

/**
 * Dedicated 3D coffee craftsmanship section using InstancedMesh for
 * depth-layered floating roasted beans with organic motion and pointer parallax.
 * Automatically suspends rendering when scrolled out of view.
 */
@Component({
  selector: 'app-floating-beans-3d',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="beans-stage" #container>
      @if (use3D()) {
        <canvas #canvas class="beans-canvas" aria-hidden="true"></canvas>
      } @else {
        <div class="beans-fallback" aria-hidden="true"></div>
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
      .beans-stage {
        position: relative;
        width: 100%;
        height: 100%;
        min-height: 360px;
        overflow: hidden;
      }
      .beans-canvas {
        display: block;
        width: 100%;
        height: 100%;
      }
      .beans-fallback {
        width: 100%;
        height: 100%;
        background: radial-gradient(
          circle at 50% 50%,
          rgba(80, 55, 43, 0.35),
          rgba(11, 11, 10, 0.9)
        );
      }
    `,
  ],
})
export class FloatingBeans3dComponent implements AfterViewInit, OnDestroy {
  @ViewChild('container') containerRef?: ElementRef<HTMLDivElement>;
  @ViewChild('canvas') canvasRef?: ElementRef<HTMLCanvasElement>;

  private readonly ngZone = inject(NgZone);
  private readonly threeService = inject(ThreeSceneService);
  private readonly geoService = inject(CoffeeGeometryService);
  private readonly perf = inject(PerformanceService);

  readonly use3D = signal(true);

  private renderer: THREE.WebGLRenderer | null = null;
  private scene: THREE.Scene | null = null;
  private camera: THREE.PerspectiveCamera | null = null;
  private envTex: THREE.Texture | null = null;
  private beansMesh: THREE.InstancedMesh | null = null;
  private instances: BeanInstance[] = [];

  private animFrameId: number | null = null;
  private resizeObserver: ResizeObserver | null = null;
  private intersectionObserver: IntersectionObserver | null = null;
  private isVisible = false;
  private clock = new THREE.Clock();
  private pointer = new THREE.Vector2(0, 0);
  private targetPointer = new THREE.Vector2(0, 0);
  private dummy = new THREE.Object3D();

  private readonly onPointerMoveBound = (e: PointerEvent) => {
    if (!this.perf.settings().enablePointerParallax) return;
    this.targetPointer.x = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
    this.targetPointer.y = -(e.clientY / Math.max(1, window.innerHeight)) * 2 + 1;
  };

  ngAfterViewInit(): void {
    if (!this.perf.settings().enable3D) {
      this.use3D.set(false);
      return;
    }

    this.ngZone.runOutsideAngular(() => {
      this.initScene();
      this.setupObservers();
      window.addEventListener('pointermove', this.onPointerMoveBound, { passive: true });
    });
  }

  ngOnDestroy(): void {
    this.stopLoop();
    window.removeEventListener('pointermove', this.onPointerMoveBound);
    this.resizeObserver?.disconnect();
    this.intersectionObserver?.disconnect();
    if (this.scene && this.renderer) {
      this.threeService.disposeScene(this.scene, this.renderer, this.envTex);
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
    this.camera = new THREE.PerspectiveCamera(42, Math.max(1, rect.width) / Math.max(1, rect.height), 0.1, 40);
    this.camera.position.set(0, 0, 7.2);
    this.threeService.resizeRenderer(this.renderer, this.camera, rect.width, rect.height, settings.maxPixelRatio);

    this.scene.add(new THREE.AmbientLight(0x3a281d, 0.7));
    const key = new THREE.DirectionalLight(0xffe0b2, 2.5);
    key.position.set(5, 5, 5);
    this.scene.add(key);
    const rim = new THREE.PointLight(0xa98155, 14, 20);
    rim.position.set(-4, -2, -2);
    this.scene.add(rim);

    const count = settings.tier === 'HIGH' ? 34 : 18;
    const geo = this.geoService.createCoffeeBeanGeometry();
    const mat = this.geoService.createCoffeeBeanMaterial();
    this.beansMesh = new THREE.InstancedMesh(geo, mat, count);
    this.beansMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

    this.instances = [];
    for (let i = 0; i < count; i++) {
      this.instances.push({
        x: (Math.random() - 0.5) * 9.5,
        y: (Math.random() - 0.5) * 4.8,
        z: (Math.random() - 0.5) * 5.2,
        scale: 0.9 + Math.random() * 1.15,
        rotX: Math.random() * Math.PI,
        rotY: Math.random() * Math.PI,
        rotZ: Math.random() * Math.PI,
        speed: 0.25 + Math.random() * 0.45,
        phase: Math.random() * Math.PI * 2,
      });
    }
    this.scene.add(this.beansMesh);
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
    const loop = () => {
      this.animFrameId = requestAnimationFrame(loop);
      this.renderFrame();
    };
    this.animFrameId = requestAnimationFrame(loop);
  }

  private stopLoop(): void {
    if (this.animFrameId !== null) {
      cancelAnimationFrame(this.animFrameId);
      this.animFrameId = null;
    }
  }

  private renderFrame(): void {
    if (!this.renderer || !this.scene || !this.camera || !this.beansMesh) return;
    const elapsed = this.clock.getElapsedTime();
    this.pointer.lerp(this.targetPointer, 0.05);

    this.camera.position.x = this.pointer.x * 0.85;
    this.camera.position.y = this.pointer.y * 0.55;
    this.camera.lookAt(0, 0, 0);

    for (let i = 0; i < this.instances.length; i++) {
      const b = this.instances[i];
      this.dummy.position.set(
        b.x + Math.sin(elapsed * 0.35 + b.phase) * 0.25,
        b.y + Math.cos(elapsed * 0.45 + b.phase) * 0.3,
        b.z,
      );
      this.dummy.rotation.set(
        b.rotX + elapsed * b.speed * 0.5,
        b.rotY + elapsed * b.speed * 0.65,
        b.rotZ + elapsed * 0.15,
      );
      this.dummy.scale.setScalar(b.scale);
      this.dummy.updateMatrix();
      this.beansMesh.setMatrixAt(i, this.dummy.matrix);
    }
    this.beansMesh.instanceMatrix.needsUpdate = true;

    this.renderer.render(this.scene, this.camera);
  }
}
