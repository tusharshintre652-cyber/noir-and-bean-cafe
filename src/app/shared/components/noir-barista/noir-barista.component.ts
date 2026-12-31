import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  HostListener,
  NgZone,
  OnDestroy,
  ViewChild,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { PerformanceService } from '../../../core/services/performance.service';
import { NoirBaristaService } from './noir-barista.service';

/**
 * Isolated reusable component for THE NOIR BARISTA.
 * Lives cleanly inside a compact architectural ash-stone alcove trigger in the navbar
 * and opens a refined greeting panel with predefined navigation actions.
 *
 * Asset contract: place a commercially licensed rigged human model at
 * `public/models/noir-barista.glb` to activate real-time skeletal animation.
 * Never substitutes a primitive-shape cartoon humanoid.
 */
@Component({
  selector: 'app-noir-barista',
  standalone: true,
  imports: [CommonModule],
  providers: [NoirBaristaService],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './noir-barista.component.html',
  styleUrl: './noir-barista.component.scss',
})
export class NoirBaristaComponent implements OnDestroy {
  @ViewChild('canvas') canvasRef?: ElementRef<HTMLCanvasElement>;

  private readonly router = inject(Router);
  private readonly ngZone = inject(NgZone);
  private readonly perf = inject(PerformanceService);
  private readonly baristaService = inject(NoirBaristaService);

  /** Expected commercial GLB/GLTF asset location */
  readonly modelUrl = '/models/noir-barista.glb';

  readonly panelOpen = signal(false);
  readonly modelStatus = signal<'idle' | 'loading' | 'loaded' | 'missing-asset' | 'fallback'>('idle');
  private resizeObserver: ResizeObserver | null = null;
  private initialized = false;

  togglePanel(): void {
    const next = !this.panelOpen();
    this.panelOpen.set(next);

    if (next && !this.initialized) {
      this.initialized = true;
      setTimeout(() => this.tryLoadCharacter(), 0);
    } else if (next && this.modelStatus() === 'loaded') {
      this.baristaService.setPaused(false);
    } else if (!next && this.modelStatus() === 'loaded') {
      this.baristaService.setPaused(true);
    }
  }

  closePanel(): void {
    this.panelOpen.set(false);
    if (this.modelStatus() === 'loaded') {
      this.baristaService.setPaused(true);
    }
  }

  navigate(route: string): void {
    this.closePanel();
    this.router.navigateByUrl(route);
  }

  @HostListener('window:pointermove', ['$event'])
  onPointerMove(event: PointerEvent): void {
    if (!this.panelOpen() || this.modelStatus() !== 'loaded') return;
    if (!this.perf.settings().enablePointerParallax) return;
    const nx = (event.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
    this.baristaService.setPointer(nx);
  }

  @HostListener('window:keydown.escape')
  onEscape(): void {
    if (this.panelOpen()) {
      this.closePanel();
    }
  }

  ngOnDestroy(): void {
    this.resizeObserver?.disconnect();
    this.baristaService.dispose();
  }

  private async tryLoadCharacter(): Promise<void> {
    if (!this.perf.settings().enable3D) {
      this.modelStatus.set('fallback');
      return;
    }

    const canvas = this.canvasRef?.nativeElement;
    if (!canvas) {
      this.modelStatus.set('missing-asset');
      return;
    }

    this.modelStatus.set('loading');
    const result = await this.ngZone.runOutsideAngular(() =>
      this.baristaService.initAndLoad({
        canvas,
        modelUrl: this.modelUrl,
        maxPixelRatio: Math.min(this.perf.settings().maxPixelRatio, 1.75),
        antialias: this.perf.settings().antialias,
      }),
    );

    if (result === 'loaded') {
      this.modelStatus.set('loaded');
      this.resizeObserver = new ResizeObserver((entries) => {
        const rect = entries[0]?.contentRect;
        if (rect) {
          this.baristaService.resize(rect.width, rect.height, this.perf.settings().maxPixelRatio);
        }
      });
      this.resizeObserver.observe(canvas);
    } else if (result === 'missing-asset') {
      this.modelStatus.set('missing-asset');
    } else {
      this.modelStatus.set('fallback');
    }
  }
}
