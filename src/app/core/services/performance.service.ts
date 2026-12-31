import { Injectable, PLATFORM_ID, inject, signal, computed } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

export type PerformanceTier = 'HIGH' | 'MEDIUM' | 'LOW';

export interface PerformanceSettings {
  tier: PerformanceTier;
  maxPixelRatio: number;
  enableShadows: boolean;
  beanCount: number;
  particleCount: number;
  steamCount: number;
  enablePointerParallax: boolean;
  enable3D: boolean;
  antialias: boolean;
}

@Injectable({ providedIn: 'root' })
export class PerformanceService {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);

  readonly webglSupported = signal<boolean>(false);
  readonly reducedMotion = signal<boolean>(false);
  readonly isMobileViewport = signal<boolean>(false);
  readonly autoTier = signal<PerformanceTier>('HIGH');
  readonly userOverride = signal<PerformanceTier | null>(null);

  readonly activeTier = computed<PerformanceTier>(() => {
    if (!this.webglSupported()) return 'LOW';
    const override = this.userOverride();
    if (override) return override;
    if (this.reducedMotion()) return 'LOW';
    return this.autoTier();
  });

  readonly settings = computed<PerformanceSettings>(() => {
    const tier = this.activeTier();
    const webgl = this.webglSupported();
    const mobile = this.isMobileViewport();
    const reduced = this.reducedMotion();

    if (!webgl || tier === 'LOW') {
      return {
        tier: 'LOW',
        maxPixelRatio: 1,
        enableShadows: false,
        beanCount: 0,
        particleCount: 0,
        steamCount: 0,
        enablePointerParallax: false,
        enable3D: false,
        antialias: false,
      };
    }

    if (tier === 'MEDIUM' || mobile) {
      return {
        tier: 'MEDIUM',
        maxPixelRatio: Math.min(this.getDevicePixelRatio(), 1.5),
        enableShadows: false,
        beanCount: 16,
        particleCount: 38,
        steamCount: 12,
        enablePointerParallax: !mobile && !reduced,
        enable3D: true,
        antialias: true,
      };
    }

    return {
      tier: 'HIGH',
      maxPixelRatio: Math.min(this.getDevicePixelRatio(), 2),
      enableShadows: true,
      beanCount: 28,
      particleCount: 85,
      steamCount: 22,
      enablePointerParallax: !reduced,
      enable3D: true,
      antialias: true,
    };
  });

  constructor() {
    if (this.isBrowser) {
      this.detectCapabilities();
      this.listenToViewportAndMotion();
    }
  }

  setUserTier(tier: PerformanceTier | null): void {
    this.userOverride.set(tier);
    if (this.isBrowser) {
      try {
        if (tier) {
          localStorage.setItem('nb-perf-tier', tier);
        } else {
          localStorage.removeItem('nb-perf-tier');
        }
      } catch {
        // Ignore storage errors in restricted browsing contexts
      }
    }
  }

  private detectCapabilities(): void {
    this.isMobileViewport.set(window.innerWidth < 768);
    this.reducedMotion.set(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    this.webglSupported.set(this.checkWebGLSupport());

    // Heuristic hardware tiering
    const nav = navigator as Navigator & { deviceMemory?: number };
    const cores = nav.hardwareConcurrency ?? 4;
    const memory = nav.deviceMemory ?? 4;
    const mobile = this.isMobileViewport();

    if (mobile || cores <= 4 || memory <= 4) {
      this.autoTier.set('MEDIUM');
    } else {
      this.autoTier.set('HIGH');
    }
  }

  private listenToViewportAndMotion(): void {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onMotionChange = (e: MediaQueryListEvent) => this.reducedMotion.set(e.matches);
    mq.addEventListener('change', onMotionChange);

    const onResize = () => this.isMobileViewport.set(window.innerWidth < 768);
    window.addEventListener('resize', onResize, { passive: true });
  }

  private checkWebGLSupport(): boolean {
    try {
      const canvas = document.createElement('canvas');
      const gl =
        canvas.getContext('webgl2', { failIfMajorPerformanceCaveat: false }) ||
        canvas.getContext('webgl', { failIfMajorPerformanceCaveat: false }) ||
        canvas.getContext('experimental-webgl');
      return !!gl;
    } catch {
      return false;
    }
  }

  private getDevicePixelRatio(): number {
    return this.isBrowser ? window.devicePixelRatio || 1 : 1;
  }
}
