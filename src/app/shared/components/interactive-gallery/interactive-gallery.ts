import {
  ChangeDetectionStrategy,
  Component,
  HostListener,
  Input,
  computed,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  GALLERY_CATEGORIES,
  GalleryCategory,
  GalleryItem,
} from '../../../core/data/gallery.data';

/**
 * Interactive photographic gallery with layered depth hover tilt,
 * category filter tabs, preserved aspect ratios, and accessible full-screen lightbox.
 */
@Component({
  selector: 'app-interactive-gallery',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="gallery-wrapper">
      @if (showFilters) {
        <div class="gallery-filters" role="tablist" aria-label="Filter gallery">
          @for (cat of categories; track cat) {
            <button
              type="button"
              role="tab"
              [attr.aria-selected]="activeCategory() === cat"
              class="filter-chip"
              [class.active]="activeCategory() === cat"
              (click)="setCategory(cat)"
            >
              {{ cat }}
            </button>
          }
        </div>
      }

      <div class="gallery-grid">
        @for (item of filteredItems(); track item.id; let i = $index) {
          <button
            type="button"
            class="gallery-card"
            [class.wide]="item.aspect === 'wide' && showFilters"
            (click)="openLightbox(i)"
            (mousemove)="onCardMove($event)"
            (mouseleave)="onCardLeave($event)"
            [attr.aria-label]="'Open full view of ' + item.title"
          >
            <div class="card-media">
              <img [src]="item.image" [alt]="item.alt" loading="lazy" />
              <div class="card-overlay">
                <span class="card-cat">{{ item.category }}</span>
                <h3 class="card-title">{{ item.title }}</h3>
                <p class="card-caption">{{ item.caption }}</p>
              </div>
            </div>
          </button>
        }
      </div>

      @if (activeLightboxItem(); as current) {
        <div
          class="lightbox"
          role="dialog"
          aria-modal="true"
          [attr.aria-label]="current.title"
          (click)="closeLightbox()"
        >
          <button type="button" class="lb-close" aria-label="Close lightbox" (click)="closeLightbox()">
            ✕
          </button>

          <button
            type="button"
            class="lb-nav prev"
            aria-label="Previous image"
            (click)="prevImage($event)"
          >
            ‹
          </button>

          <figure class="lb-figure" (click)="$event.stopPropagation()">
            <img [src]="current.image" [alt]="current.alt" />
            <figcaption>
              <span class="lb-cat">{{ current.category }}</span>
              <h3>{{ current.title }}</h3>
              <p>{{ current.caption }}</p>
            </figcaption>
          </figure>

          <button
            type="button"
            class="lb-nav next"
            aria-label="Next image"
            (click)="nextImage($event)"
          >
            ›
          </button>
        </div>
      }
    </div>
  `,
  styles: [
    `
      .gallery-filters {
        display: flex;
        flex-wrap: wrap;
        gap: 0.65rem;
        margin-bottom: 2.5rem;
      }
      .filter-chip {
        padding: 0.55rem 1.25rem;
        border: 1px solid var(--color-border);
        background: transparent;
        color: var(--color-cream-muted);
        font-size: 0.72rem;
        letter-spacing: 0.18em;
        text-transform: uppercase;
        border-radius: 2px;
        cursor: pointer;
        transition: all 0.25s var(--ease-smooth);
      }
      .filter-chip:hover {
        border-color: var(--color-champagne);
        color: var(--color-cream);
      }
      .filter-chip.active {
        background: var(--color-bronze);
        border-color: var(--color-bronze);
        color: var(--color-obsidian);
        font-weight: 600;
      }
      .gallery-grid {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 1.5rem;
        perspective: 1200px;
      }
      .gallery-card {
        display: block;
        width: 100%;
        padding: 0;
        border: 1px solid var(--color-border);
        border-radius: 4px;
        background: var(--surface-card);
        overflow: hidden;
        cursor: pointer;
        text-align: left;
        transform-style: preserve-3d;
        transition: transform 0.28s var(--ease-luxury), border-color 0.28s ease;
      }
      .gallery-card.wide {
        grid-column: span 2;
      }
      .gallery-card:hover {
        border-color: var(--color-border-strong);
      }
      .card-media {
        position: relative;
        aspect-ratio: 16 / 10;
        width: 100%;
        overflow: hidden;
        background: #140f0c;
      }
      .card-media img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        transition: transform 0.65s var(--ease-luxury);
      }
      .gallery-card:hover .card-media img {
        transform: scale(1.06);
      }
      .card-overlay {
        position: absolute;
        inset: 0;
        display: flex;
        flex-direction: column;
        justify-content: flex-end;
        padding: 1.4rem;
        background: linear-gradient(
          180deg,
          transparent 32%,
          rgba(11, 11, 10, 0.88) 100%
        );
      }
      .card-cat {
        font-size: 0.64rem;
        letter-spacing: 0.2em;
        text-transform: uppercase;
        color: var(--color-champagne);
        margin-bottom: 0.35rem;
      }
      .card-title {
        font-family: var(--font-display);
        font-size: 1.45rem;
        color: var(--color-cream);
        margin-bottom: 0.25rem;
      }
      .card-caption {
        font-size: 0.82rem;
        color: var(--color-cream-muted);
        line-height: 1.45;
      }

      /* Lightbox */
      .lightbox {
        position: fixed;
        inset: 0;
        z-index: 900;
        background: rgba(7, 6, 5, 0.97);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 2rem;
      }
      .lb-figure {
        max-width: min(1040px, 86vw);
        margin: 0;
        display: flex;
        flex-direction: column;
        gap: 1.25rem;
      }
      .lb-figure img {
        max-height: 70vh;
        width: auto;
        max-width: 100%;
        object-fit: contain;
        margin-inline: auto;
        border: 1px solid var(--color-border-strong);
        border-radius: 2px;
      }
      .lb-figure figcaption {
        text-align: center;
      }
      .lb-cat {
        font-size: 0.68rem;
        letter-spacing: 0.22em;
        text-transform: uppercase;
        color: var(--color-champagne);
      }
      .lb-figure h3 {
        font-size: 1.8rem;
        margin: 0.35rem 0;
        color: var(--color-cream);
      }
      .lb-figure p {
        color: var(--color-cream-muted);
        font-size: 0.92rem;
      }
      .lb-close,
      .lb-nav {
        position: fixed;
        background: rgba(20, 15, 12, 0.72);
        border: 1px solid var(--color-border-strong);
        color: var(--color-cream);
        cursor: pointer;
        border-radius: 2px;
        transition: all 0.2s ease;
      }
      .lb-close:hover,
      .lb-nav:hover {
        background: var(--color-bronze);
        color: var(--color-obsidian);
      }
      .lb-close {
        top: 1.5rem;
        right: 1.5rem;
        width: 44px;
        height: 44px;
        font-size: 1.1rem;
      }
      .lb-nav {
        top: 50%;
        transform: translateY(-50%);
        width: 48px;
        height: 64px;
        font-size: 2rem;
      }
      .lb-nav.prev {
        left: 1.5rem;
      }
      .lb-nav.next {
        right: 1.5rem;
      }

      @media (max-width: 980px) {
        .gallery-grid {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
        .gallery-card.wide {
          grid-column: span 2;
        }
      }
      @media (max-width: 640px) {
        .gallery-grid {
          grid-template-columns: 1fr;
        }
        .gallery-card.wide {
          grid-column: span 1;
        }
      }
    `,
  ],
})
export class InteractiveGalleryComponent {
  @Input({ required: true }) items: GalleryItem[] = [];
  @Input() showFilters = true;

  readonly categories = GALLERY_CATEGORIES;
  readonly activeCategory = signal<GalleryCategory>('All');
  readonly lightboxIndex = signal<number | null>(null);

  readonly filteredItems = computed(() => {
    const cat = this.activeCategory();
    if (cat === 'All') return this.items;
    return this.items.filter((i) => i.category === cat);
  });

  readonly activeLightboxItem = computed(() => {
    const idx = this.lightboxIndex();
    const list = this.filteredItems();
    if (idx === null || idx < 0 || idx >= list.length) return null;
    return list[idx];
  });

  setCategory(cat: GalleryCategory): void {
    this.activeCategory.set(cat);
    this.lightboxIndex.set(null);
  }

  openLightbox(index: number): void {
    this.lightboxIndex.set(index);
  }

  closeLightbox(): void {
    this.lightboxIndex.set(null);
  }

  prevImage(event: Event): void {
    event.stopPropagation();
    const len = this.filteredItems().length;
    if (len === 0) return;
    this.lightboxIndex.update((i) => ((i ?? 0) - 1 + len) % len);
  }

  nextImage(event: Event): void {
    event.stopPropagation();
    const len = this.filteredItems().length;
    if (len === 0) return;
    this.lightboxIndex.update((i) => ((i ?? 0) + 1) % len);
  }

  onCardMove(event: MouseEvent): void {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const el = event.currentTarget as HTMLElement;
    const rect = el.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    el.style.transform = `rotateY(${x * 6}deg) rotateX(${-y * 6}deg) translateZ(6px)`;
  }

  onCardLeave(event: MouseEvent): void {
    const el = event.currentTarget as HTMLElement;
    el.style.transform = '';
  }

  @HostListener('window:keydown', ['$event'])
  onKeyDown(event: KeyboardEvent): void {
    if (this.lightboxIndex() === null) return;
    if (event.key === 'Escape') this.closeLightbox();
    if (event.key === 'ArrowLeft') this.prevImage(event);
    if (event.key === 'ArrowRight') this.nextImage(event);
  }
}
