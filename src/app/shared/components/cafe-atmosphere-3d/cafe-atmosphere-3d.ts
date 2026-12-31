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

/**
 * Real-time architectural 3D café bar atmosphere scene.
 * Renders an original dark walnut bar, fluted bronze trim, dual-group espresso
 * machine, warm pendant lights, and bar stools with subtle camera breathing.
 */
@Component({
  selector: 'app-cafe-atmosphere-3d',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="atmosphere-shell" #container>
      @if (use3D()) {
        <canvas #canvas class="atmosphere-canvas" aria-label="Interactive 3D cafe interior bar"></canvas>
      } @else {
        <img
          src="/images/cafe-interior.svg"
          alt="NOIR &amp; BEAN dark walnut espresso bar interior"
          class="atmosphere-fallback"
        />
      }
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
        width: 100%;
      }
      .atmosphere-shell {
        position: relative;
        width: 100%;
        height: clamp(340px, 52vw, 540px);
        overflow: hidden;
        border-radius: 4px;
        border: 1px solid rgba(213, 189, 150, 0.16);
        background: #0d0a08;
      }
      .atmosphere-canvas,
      .atmosphere-fallback {
        display: block;
        width: 100%;
        height: 100%;
        object-fit: cover;
      }
    `,
  ],
})
export class CafeAtmosphere3dComponent implements AfterViewInit, OnDestroy {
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

  private animFrameId: number | null = null;
  private resizeObserver: ResizeObserver | null = null;
  private intersectionObserver: IntersectionObserver | null = null;
  private isVisible = false;
  private clock = new THREE.Clock();
  private targetX = 0;
  private targetY = 0;
  private curX = 0;
  private curY = 0;

  private readonly onPointerMoveBound = (e: PointerEvent) => {
    if (!this.perf.settings().enablePointerParallax) return;
    this.targetX = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
    this.targetY = -(e.clientY / Math.max(1, window.innerHeight)) * 2 + 1;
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
        alpha: false,
        maxPixelRatio: settings.maxPixelRatio,
        enableShadows: settings.enableShadows,
      });
    } catch {
      this.ngZone.run(() => this.use3D.set(false));
      return;
    }

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0c0907);
    this.scene.fog = new THREE.FogExp2(0x0c0907, 0.085);

    this.envTex = this.threeService.createStudioEnvironment(this.renderer);
    this.scene.environment = this.envTex;

    const rect = container.getBoundingClientRect();
    this.camera = new THREE.PerspectiveCamera(40, Math.max(1, rect.width) / Math.max(1, rect.height), 0.1, 40);
    this.camera.position.set(1.2, 2.25, 6.2);
    this.camera.lookAt(0, 1.55, -0.4);
    this.threeService.resizeRenderer(this.renderer, this.camera, rect.width, rect.height, settings.maxPixelRatio);

    // Warm hospitality lighting
    this.scene.add(new THREE.AmbientLight(0x2e2015, 0.55));
    for (const px of [-2.1, 0, 2.1]) {
      const pendantLight = new THREE.PointLight(0xffd296, 12, 8, 1.6);
      pendantLight.position.set(px, 2.85, 0.25);
      this.scene.add(pendantLight);
    }
    const backWash = new THREE.PointLight(0xa98155, 10, 10, 1.5);
    backWash.position.set(0, 3.0, -2.1);
    this.scene.add(backWash);

    const barEnv = this.geoService.createCafeBarEnvironment();
    this.scene.add(barEnv);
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
    if (!this.renderer || !this.scene || !this.camera) return;
    const elapsed = this.clock.getElapsedTime();

    this.curX += (this.targetX - this.curX) * 0.04;
    this.curY += (this.targetY - this.curY) * 0.04;

    this.camera.position.x = Math.sin(elapsed * 0.16) * 0.85 + this.curX * 0.9;
    this.camera.position.y = 2.15 + Math.cos(elapsed * 0.22) * 0.08 + this.curY * 0.25;
    this.camera.position.z = 5.95 + Math.sin(elapsed * 0.12) * 0.25;
    this.camera.lookAt(0, 1.5, -0.5);

    this.renderer.render(this.scene, this.camera);
  }
}
