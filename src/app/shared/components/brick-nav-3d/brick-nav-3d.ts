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
import { PerformanceService } from '../../../core/services/performance.service';

interface BrickPiece {
  mesh: THREE.Mesh;
  targetPos: THREE.Vector3;
  startOffset: THREE.Vector3;
  delay: number;
}

/**
 * Real-time Three.js architectural masonry facade framing the NOIR & BEAN navigation bar.
 * Constructs bevelled dark espresso-fired bricks, recessed mortar backing, left/right
 * architectural piers, staggered top/bottom courses, and brushed antique bronze rails.
 */
@Component({
  selector: 'app-brick-nav-3d',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="brick-nav-shell" #container aria-hidden="true">
      @if (use3D()) {
        <canvas #canvas class="brick-nav-canvas"></canvas>
      } @else {
        <div class="brick-nav-fallback"></div>
      }
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
        position: absolute;
        inset: 0;
        pointer-events: none;
        overflow: hidden;
      }
      .brick-nav-shell {
        position: relative;
        width: 100%;
        height: 100%;
        background: #0d0a08;
      }
      .brick-nav-canvas {
        display: block;
        width: 100%;
        height: 100%;
        pointer-events: none;
      }
      .brick-nav-fallback {
        width: 100%;
        height: 100%;
        background: linear-gradient(180deg, #898780 0%, #62615C 52%, #383732 100%);
        border-bottom: 1px solid rgba(169, 129, 85, 0.45);
      }
    `,
  ],
})
export class BrickNav3dComponent implements AfterViewInit, OnDestroy {
  @ViewChild('container') containerRef?: ElementRef<HTMLDivElement>;
  @ViewChild('canvas') canvasRef?: ElementRef<HTMLCanvasElement>;

  private readonly ngZone = inject(NgZone);
  private readonly threeService = inject(ThreeSceneService);
  private readonly perf = inject(PerformanceService);

  readonly use3D = signal(true);

  private renderer: THREE.WebGLRenderer | null = null;
  private scene: THREE.Scene | null = null;
  private camera: THREE.PerspectiveCamera | null = null;
  private envTex: THREE.Texture | null = null;
  private keyLight: THREE.DirectionalLight | null = null;
  private rootGroup: THREE.Group | null = null;
  private bricks: BrickPiece[] = [];
  private sharedTextures: THREE.Texture[] = [];

  private animFrameId: number | null = null;
  private resizeObserver: ResizeObserver | null = null;
  private clock = new THREE.Clock();
  private introElapsed = 0;
  private pointerX = 0;
  private pointerY = 0;
  private smoothPX = 0;
  private smoothPY = 0;
  private isPageHidden = false;

  private readonly onPointerMoveBound = (e: PointerEvent) => {
    if (!this.perf.settings().enablePointerParallax) return;
    this.pointerX = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
    this.pointerY = -(e.clientY / Math.max(1, window.innerHeight)) * 2 + 1;
  };

  private readonly onVisibilityBound = () => {
    this.isPageHidden = document.hidden;
    if (this.isPageHidden) {
      this.stopLoop();
    } else {
      this.clock.getDelta();
      this.startLoop();
    }
  };

  ngAfterViewInit(): void {
    if (!this.perf.settings().enable3D) {
      this.use3D.set(false);
      return;
    }

    this.ngZone.runOutsideAngular(() => {
      this.initScene();
      this.setupResizeObserver();
      window.addEventListener('pointermove', this.onPointerMoveBound, { passive: true });
      document.addEventListener('visibilitychange', this.onVisibilityBound);
      this.startLoop();
    });
  }

  ngOnDestroy(): void {
    this.stopLoop();
    window.removeEventListener('pointermove', this.onPointerMoveBound);
    document.removeEventListener('visibilitychange', this.onVisibilityBound);
    this.resizeObserver?.disconnect();

    for (const tex of this.sharedTextures) {
      tex.dispose();
    }
    this.sharedTextures = [];

    if (this.scene && this.renderer) {
      this.threeService.disposeScene(this.scene, this.renderer, this.envTex);
    }
    this.scene = null;
    this.renderer = null;
    this.camera = null;
    this.envTex = null;
    this.bricks = [];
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
        maxPixelRatio: Math.min(settings.maxPixelRatio, 1.75),
        enableShadows: settings.enableShadows,
      });
    } catch {
      this.ngZone.run(() => this.use3D.set(false));
      return;
    }

    this.scene = new THREE.Scene();
    this.envTex = this.createNeutralStoneEnvironment(this.renderer);
    this.scene.environment = this.envTex;
    this.scene.environmentIntensity = 0.48;

    const rect = container.getBoundingClientRect();
    const width = Math.max(1, rect.width);
    const height = Math.max(1, rect.height);

    // Wide shallow architectural camera aligned directly with the navbar plane
    this.camera = new THREE.PerspectiveCamera(28, width / height, 0.1, 40);
    this.camera.position.set(0, 0.08, 4.9);
    this.camera.lookAt(0, 0, 0);
    this.threeService.resizeRenderer(
      this.renderer,
      this.camera,
      width,
      height,
      Math.min(settings.maxPixelRatio, 1.75),
    );

    this.buildLighting(settings.enableShadows);
    this.buildMasonryStructure(width);
  }

  /**
   * Neutral white-to-charcoal studio environment map dedicated to ash-stone masonry.
   * Prevents the hero's warm amber/bronze softbox reflections from tinting grey stone brown.
   */
  private createNeutralStoneEnvironment(renderer: THREE.WebGLRenderer): THREE.Texture {
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color(0x2d2d2c);

    const topPanel = new THREE.Mesh(
      new THREE.PlaneGeometry(14, 6),
      new THREE.MeshBasicMaterial({ color: 0xf4f5f6 }),
    );
    topPanel.position.set(0, 6, 4);
    topPanel.lookAt(0, 0, 0);
    envScene.add(topPanel);

    const sideFill = new THREE.Mesh(
      new THREE.PlaneGeometry(10, 8),
      new THREE.MeshBasicMaterial({ color: 0xd0d2d4 }),
    );
    sideFill.position.set(-6, 1, 5);
    sideFill.lookAt(0, 0, 0);
    envScene.add(sideFill);

    const rt = pmrem.fromScene(envScene, 0.04);
    pmrem.dispose();
    this.threeService.disposeObject(envScene);
    return rt.texture;
  }

  private buildLighting(enableShadows: boolean): void {
    if (!this.scene) return;

    // Neutral daylight ambient — preserves true #898780 / #62615C ash-grey hue
    const ambient = new THREE.AmbientLight(0xd8d8d6, 0.55);
    this.scene.add(ambient);

    // Neutral white directional key light raking across bevelled edges
    this.keyLight = new THREE.DirectionalLight(0xffffff, 2.05);
    this.keyLight.position.set(-3.6, 2.8, 4.2);
    if (enableShadows) {
      this.keyLight.castShadow = true;
      this.keyLight.shadow.mapSize.set(1024, 256);
      this.keyLight.shadow.bias = -0.0008;
    }
    this.scene.add(this.keyLight);

    // Soft neutral cool-grey fill light from opposite side (prevents brown shadow shift)
    const neutralFill = new THREE.DirectionalLight(0xe6e8ea, 0.92);
    neutralFill.position.set(3.8, 1.8, 3.6);
    this.scene.add(neutralFill);

    // Subtle restrained antique bronze rim accents strictly at outer piers
    const leftRim = new THREE.PointLight(0xa98155, 1.8, 8, 2);
    leftRim.position.set(-7.0, 0.4, 1.4);
    this.scene.add(leftRim);

    const rightRim = new THREE.PointLight(0xa98155, 1.8, 8, 2);
    rightRim.position.set(7.0, 0.4, 1.4);
    this.scene.add(rightRim);
  }

  /**
   * Neutral grayscale stone grain map centered near #E2E2E0 so multiplying
   * against material.color (#898780, #62615C, #383732) preserves true ash grey
   * instead of darkening into brown/black.
   */
  private createBrickTextures(): { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } {
    const size = 256;
    const diffCanvas = document.createElement('canvas');
    diffCanvas.width = size;
    diffCanvas.height = size;
    const dCtx = diffCanvas.getContext('2d')!;
    dCtx.fillStyle = '#e0e0de';
    dCtx.fillRect(0, 0, size, size);

    const bumpCanvas = document.createElement('canvas');
    bumpCanvas.width = size;
    bumpCanvas.height = size;
    const bCtx = bumpCanvas.getContext('2d')!;
    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, size, size);

    // Pure neutral grayscale mineral grain & subtle stone pitting (zero brown tint)
    for (let i = 0; i < 2400; i++) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      const w = 1 + Math.random() * 5;
      const h = 1 + Math.random() * 3;
      const v = 185 + Math.floor(Math.random() * 60);
      dCtx.fillStyle = `rgb(${v},${v},${v})`;
      dCtx.fillRect(x, y, w, h);

      const bv = 80 + Math.floor(Math.random() * 96);
      bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
      bCtx.fillRect(x, y, w, h);
    }

    for (let y = 0; y < size; y += 8) {
      dCtx.fillStyle = y % 16 === 0 ? 'rgba(0,0,0,0.09)' : 'rgba(255,255,255,0.06)';
      dCtx.fillRect(0, y, size, 2);
    }

    const map = new THREE.CanvasTexture(diffCanvas);
    map.colorSpace = THREE.SRGBColorSpace;
    map.wrapS = THREE.RepeatWrapping;
    map.wrapT = THREE.RepeatWrapping;

    const bumpMap = new THREE.CanvasTexture(bumpCanvas);
    bumpMap.wrapS = THREE.RepeatWrapping;
    bumpMap.wrapT = THREE.RepeatWrapping;

    this.sharedTextures.push(map, bumpMap);
    return { map, bumpMap };
  }

  /**
   * Builds a true bevelled rectangular masonry brick geometry using ExtrudeGeometry.
   */
  private createBevelBrickGeometry(w: number, h: number, d: number): THREE.ExtrudeGeometry {
    const hw = Math.max(0.05, w / 2 - 0.02);
    const hh = Math.max(0.03, h / 2 - 0.018);
    const shape = new THREE.Shape();
    shape.moveTo(-hw, -hh);
    shape.lineTo(hw, -hh);
    shape.lineTo(hw, hh);
    shape.lineTo(-hw, hh);
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: d,
      bevelEnabled: true,
      bevelThickness: 0.022,
      bevelSize: 0.022,
      bevelSegments: 2,
      curveSegments: 2,
    });
    geo.translate(0, 0, -d / 2);
    geo.computeVertexNormals();
    return geo;
  }

  private buildMasonryStructure(viewportWidthPx: number): void {
    if (!this.scene) return;

    if (this.rootGroup) {
      this.scene.remove(this.rootGroup);
      this.threeService.disposeObject(this.rootGroup);
    }
    this.rootGroup = new THREE.Group();
    this.bricks = [];

    const isMobile = viewportWidthPx < 768;
    const isTablet = viewportWidthPx < 1024 && !isMobile;

    const { map, bumpMap } = this.createBrickTextures();

    // Exact neutral Ash Stone (#898780), Charcoal Grey (#62615C) & Dark Accents (#383732)
    const stonePalette = ['#898780', '#7e7c76', '#62615C', '#898780', '#6d6c66', '#383732'];
    const brickMaterials = stonePalette.map(
      (hex) =>
        new THREE.MeshStandardMaterial({
          color: new THREE.Color(hex),
          map,
          bumpMap,
          bumpScale: 0.024,
          roughness: 0.84 + Math.random() * 0.06,
          metalness: 0.04,
        }),
    );

    // Deep Mortar (#292824)
    const mortarMat = new THREE.MeshStandardMaterial({
      color: 0x292824,
      roughness: 0.96,
      metalness: 0.02,
    });

    // Antique Bronze (#A98155) strictly for subtle rail & pier reveal accents
    const bronzeMat = new THREE.MeshStandardMaterial({
      color: 0xa98155,
      roughness: 0.34,
      metalness: 0.88,
    });

    // Compute visible world span across the navbar width at z = 0
    const aspect = this.camera?.aspect ?? 16;
    const vFovRad = THREE.MathUtils.degToRad(this.camera?.fov ?? 28);
    const visibleHeight = 2 * Math.tan(vFovRad / 2) * (this.camera?.position.z ?? 4.9);
    const visibleWidth = visibleHeight * aspect;

    // 1. Recessed dark mortar backing plane (creates crisp shadowed joints between bricks)
    const mortarBack = new THREE.Mesh(
      new THREE.PlaneGeometry(visibleWidth + 2, visibleHeight + 1.2),
      mortarMat,
    );
    mortarBack.position.set(0, 0, -0.2);
    mortarBack.receiveShadow = true;
    this.rootGroup.add(mortarBack);

    // 2. Central structural bronze hairline rails framing the horizontal navigation beam
    const railGeoTop = new THREE.BoxGeometry(visibleWidth + 0.6, 0.032, 0.24);
    const topRail = new THREE.Mesh(railGeoTop, bronzeMat);
    topRail.position.set(0, 0.56, 0.09);
    this.rootGroup.add(topRail);

    const botRail = new THREE.Mesh(railGeoTop.clone(), bronzeMat);
    botRail.position.set(0, -0.56, 0.09);
    this.rootGroup.add(botRail);

    // Vertical bronze pier reveal trims on desktop/tablet
    if (!isMobile) {
      const pierOffsetX = Math.max(visibleWidth * 0.34, 4.2);
      const revealGeo = new THREE.BoxGeometry(0.036, visibleHeight * 0.92, 0.34);
      const leftReveal = new THREE.Mesh(revealGeo, bronzeMat);
      leftReveal.position.set(-pierOffsetX, 0, 0.14);
      this.rootGroup.add(leftReveal);

      const rightReveal = new THREE.Mesh(revealGeo.clone(), bronzeMat);
      rightReveal.position.set(pierOffsetX, 0, 0.14);
      this.rootGroup.add(rightReveal);
    }

    // Helper to register an animated bevelled brick piece
    const addBrick = (
      x: number,
      y: number,
      z: number,
      w: number,
      h: number,
      d: number,
      delay: number,
      fromZ = -0.35,
      fromY = 0.0,
    ) => {
      const geo = this.createBevelBrickGeometry(w, h, d);
      const mat = brickMaterials[Math.floor(Math.random() * brickMaterials.length)];
      const mesh = new THREE.Mesh(geo, mat);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.rotation.z = (Math.random() - 0.5) * 0.008;
      mesh.rotation.y = (Math.random() - 0.5) * 0.012;
      this.rootGroup?.add(mesh);

      const targetPos = new THREE.Vector3(x, y, z);
      const startOffset = new THREE.Vector3(0, fromY, fromZ);
      mesh.position.copy(targetPos).add(startOffset);
      this.bricks.push({ mesh, targetPos, startOffset, delay });
    };

    const span = visibleWidth + 1.2;
    const brickGap = 0.095; // Clear visible espresso-shadow mortar joints between ash-stone blocks
    const topLengths = [0.92, 1.48, 1.12, 1.66, 0.88, 1.38];
    const botLengths = [1.54, 0.86, 1.34, 1.05, 1.62, 0.94];

    // 3. Upper interlocking cornice brick course (strong running-bond lengths & Z-depth)
    const topCourseY = 0.86;
    let cx = -span / 2;
    let idx = 0;
    while (cx < span / 2) {
      const bw = isMobile ? 1.12 : isTablet ? 1.28 : topLengths[idx % topLengths.length];
      const depth = 0.24 + (idx % 3 === 0 ? 0.14 : idx % 2 === 0 ? 0.07 : 0.0);
      addBrick(
        cx + bw / 2,
        topCourseY,
        0.05 + (idx % 3 === 0 ? 0.09 : idx % 2 === 0 ? 0.04 : 0.0),
        bw - brickGap,
        0.54,
        depth,
        idx * 0.032,
        -0.36,
        0.24,
      );
      cx += bw;
      idx++;
    }

    // 4. Lower staggered corbel brick course (offset bond supporting the beam)
    const botCourseY = -0.86;
    cx = -span / 2 - 0.56;
    idx = 0;
    while (cx < span / 2 + 0.56) {
      const bw = isMobile ? 1.12 : isTablet ? 1.28 : botLengths[idx % botLengths.length];
      const depth = 0.24 + (idx % 3 === 1 ? 0.15 : idx % 2 === 1 ? 0.07 : 0.0);
      addBrick(
        cx + bw / 2,
        botCourseY,
        0.06 + (idx % 3 === 1 ? 0.1 : idx % 2 === 1 ? 0.04 : 0.0),
        bw - brickGap,
        0.54,
        depth,
        0.08 + idx * 0.03,
        -0.38,
        -0.22,
      );
      cx += bw;
      idx++;
    }

    // 5. Recessed horizontal navigation beam ash-stone blocks with crisp mortar joints
    const midLengths = isMobile ? [1.2, 1.4, 1.1] : [1.35, 1.85, 1.1, 1.65, 1.42];
    cx = -span / 2;
    idx = 0;
    while (cx < span / 2) {
      const bw = midLengths[idx % midLengths.length];
      addBrick(
        cx + bw / 2,
        0,
        -0.06 + (idx % 2 === 0 ? 0.025 : 0),
        bw - brickGap * 0.9,
        0.92,
        0.18,
        0.05 + idx * 0.02,
        -0.28,
        0,
      );
      cx += bw;
      idx++;
    }

    // 6. Symmetrical Raised Left & Right Architectural Pier Blocks
    const pierWidth = isMobile ? 1.25 : 1.95;
    const leftEdgeX = -visibleWidth * 0.5 + pierWidth * 0.42;
    const rightEdgeX = visibleWidth * 0.5 - pierWidth * 0.42;
    addBrick(leftEdgeX, 0.0, 0.12, pierWidth, 1.0, 0.28, 0.12, -0.45, 0);
    addBrick(rightEdgeX, 0.0, 0.12, pierWidth * 0.92, 1.0, 0.28, 0.16, -0.45, 0);

    if (!isMobile) {
      addBrick(leftEdgeX - 0.65, 0.0, 0.2, 0.72, 1.06, 0.34, 0.18, -0.5, 0);
      addBrick(rightEdgeX + 0.65, 0.0, 0.2, 0.72, 1.06, 0.34, 0.22, -0.5, 0);
    }

    this.scene.add(this.rootGroup);
    this.introElapsed = this.perf.reducedMotion() ? 2.5 : 0;
  }

  private setupResizeObserver(): void {
    const container = this.containerRef?.nativeElement;
    if (!container) return;

    let lastBucket = container.getBoundingClientRect().width < 768 ? 'm' : 'd';

    this.resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = entry.contentRect.width;
        const h = entry.contentRect.height;
        if (this.renderer && this.camera && w > 0 && h > 0) {
          this.threeService.resizeRenderer(
            this.renderer,
            this.camera,
            w,
            h,
            Math.min(this.perf.settings().maxPixelRatio, 1.75),
          );
          const bucket = w < 768 ? 'm' : 'd';
          if (bucket !== lastBucket) {
            lastBucket = bucket;
            this.buildMasonryStructure(w);
          }
        }
      }
    });
    this.resizeObserver.observe(container);
  }

  private startLoop(): void {
    if (this.animFrameId !== null || this.isPageHidden) return;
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
    const delta = Math.min(this.clock.getDelta(), 0.05);
    this.introElapsed += delta;

    // Restrained sequenced architectural brick assembly on initial load
    for (const piece of this.bricks) {
      const localT = Math.max(0, Math.min(1, (this.introElapsed - piece.delay) / 0.72));
      const eased = 1 - Math.pow(1 - localT, 3);
      piece.mesh.position.set(
        piece.targetPos.x + piece.startOffset.x * (1 - eased),
        piece.targetPos.y + piece.startOffset.y * (1 - eased),
        piece.targetPos.z + piece.startOffset.z * (1 - eased),
      );
    }

    // Subtle neutral light warm-in during assembly
    if (this.keyLight) {
      const lightProgress = Math.max(0, Math.min(1, this.introElapsed / 1.1));
      this.keyLight.intensity = 0.85 + lightProgress * 1.2;
    }

    // Very restrained desktop perspective shift (structurally stable, never wobbles)
    this.smoothPX += (this.pointerX - this.smoothPX) * 0.04;
    this.smoothPY += (this.pointerY - this.smoothPY) * 0.04;

    this.camera.position.x = this.smoothPX * 0.16;
    this.camera.position.y = 0.06 + this.smoothPY * 0.04;
    this.camera.lookAt(0, 0, 0);

    this.renderer.render(this.scene, this.camera);
  }
}
