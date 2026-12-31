import {
  ChangeDetectionStrategy,
  Component,
  HostListener,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import {
  GALLERY_PAGE_CATEGORIES,
  GALLERY_PAGE_ITEMS,
  GalleryPageCategory,
} from '../../core/data/gallery.data';
import { SeoService } from '../../core/services/seo.service';

@Component({
  selector: 'app-gallery-page',
  standalone: true,
  imports: [CommonModule, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <!-- ===== 1. GALLERY HERO ===== -->
    <section class="gal-hero">
      <div class="gal-hero-bg">
        <img
          src="/images/cafe-interior.svg"
          alt="Moody luxury coffee bar interior at NOIR & BEAN"
          width="1440"
          height="900"
        />
        <div class="gal-hero-scrim" aria-hidden="true"></div>
      </div>

      <div class="container gal-hero-content">
        <div class="gal-hero-inner">
          <span class="eyebrow">A Visual Journey</span>
          <h1 class="section-title">Captured in Every <em>Detail.</em></h1>
          <p class="section-subtitle">
            From the first pour to the final moment, discover the world of NOIR &amp; BEAN.
          </p>
          <div class="hero-scroll-cue" aria-hidden="true">
            <span class="cue-line"></span>
            <span class="cue-label">Scroll to explore</span>
          </div>
        </div>
      </div>
    </section>

    <!-- ===== 2. FILTERS + 3. MASONRY ARCHIVE ===== -->
    <section class="gal-body">
      <div class="container">
        <div class="filter-bar" role="tablist" aria-label="Gallery categories">
          @for (cat of categories; track cat) {
            <button
              type="button"
              role="tab"
              [attr.aria-selected]="activeCategory() === cat"
              class="filter-btn"
              [class.active]="activeCategory() === cat"
              (click)="setCategory(cat)"
            >
              <span>{{ cat }}</span>
              <span class="cat-count">{{ getCount(cat) }}</span>
            </button>
          }
        </div>

        @if (filteredItems().length > 0) {
          <div class="masonry-grid">
            @for (item of filteredItems(); track item.id; let i = $index) {
              <button
                type="button"
                class="masonry-item"
                [class.is-wide]="item.layout === 'wide'"
                [class.is-tall]="item.layout === 'tall'"
                [style.animation-delay.ms]="(i % 6) * 45"
                (click)="openLightbox(i)"
                [attr.aria-label]="'Open full view of ' + item.title"
              >
                <div class="media-box">
                  <img
                    [src]="item.image"
                    [alt]="item.alt"
                    width="1200"
                    height="800"
                    loading="lazy"
                  />
                  <div class="item-overlay">
                    <span class="item-cat">{{ item.category }}</span>
                    <h3>{{ item.title }}</h3>
                    <p>{{ item.description }}</p>
                  </div>
                </div>
              </button>
            }
          </div>
        } @else {
          <div class="empty-state" role="status">
            <h3>No images found</h3>
            <p>Select another category to explore the archive.</p>
            <button type="button" class="btn btn-outline" (click)="setCategory('All')">
              View All Images
            </button>
          </div>
        }
      </div>
    </section>

    <!-- ===== 4. CLOSING CTA ===== -->
    <section class="gal-closing">
      <div class="container closing-inner">
        <span class="eyebrow">Step Inside</span>
        <h2 class="section-title">Be Part of the <em>Next Moment.</em></h2>
        <p class="section-subtitle">
          Discover your favourite flavours and create new memories at NOIR &amp; BEAN.
        </p>
        <div class="closing-actions">
          <a routerLink="/menu" class="btn btn-primary">Explore the Menu</a>
          <a routerLink="/reservation" class="btn btn-outline">Reserve Your Table</a>
        </div>
      </div>
    </section>

    <!-- ===== 5. ACCESSIBLE FULL-SCREEN LIGHTBOX ===== -->
    @if (activeLightboxItem(); as current) {
      <div
        class="lightbox"
        role="dialog"
        aria-modal="true"
        [attr.aria-label]="current.title"
        (click)="closeLightbox()"
      >
        <button
          type="button"
          class="lb-close"
          aria-label="Close lightbox"
          (click)="closeLightbox()"
        >
          &times;
        </button>

        <button
          type="button"
          class="lb-nav prev"
          aria-label="Previous image"
          (click)="prevImage($event)"
        >
          &#8249;
        </button>

        <figure class="lb-figure" (click)="$event.stopPropagation()">
          <img [src]="current.image" [alt]="current.alt" />
          <figcaption>
            <span class="lb-meta">
              {{ current.category }} · {{ (lightboxIndex() ?? 0) + 1 }} / {{ filteredItems().length }}
            </span>
            <h3>{{ current.title }}</h3>
            <p>{{ current.description }}</p>
          </figcaption>
        </figure>

        <button
          type="button"
          class="lb-nav next"
          aria-label="Next image"
          (click)="nextImage($event)"
        >
          &#8250;
        </button>
      </div>
    }
  `,
  styles: [
    `
      /* ---- 1. Hero ---- */
      .gal-hero {
        position: relative;
        min-height: 68svh;
        display: flex;
        align-items: center;
        padding-top: var(--nav-height);
        overflow: hidden;
        background: #0b0b0a;
        border-bottom: 1px solid var(--color-border);
      }
      .gal-hero-bg {
        position: absolute;
        inset: 0;
        z-index: 0;
      }
      .gal-hero-bg img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        opacity: 0.72;
      }
      .gal-hero-scrim {
        position: absolute;
        inset: 0;
        background:
          linear-gradient(90deg, rgba(11, 11, 10, 0.9) 0%, rgba(11, 11, 10, 0.5) 56%, rgba(11, 11, 10, 0.74) 100%),
          linear-gradient(180deg, rgba(11, 11, 10, 0.55) 0%, transparent 28%, #0b0b0a 100%);
      }
      .gal-hero-content {
        position: relative;
        z-index: 2;
        width: 100%;
        min-width: 0;
        animation: galFade 0.85s var(--ease-luxury) both;
      }
      .gal-hero-inner {
        width: 100%;
        min-width: 0;
        max-width: 680px;
      }
      .gal-hero-inner .section-title {
        margin: 1rem 0 1.2rem;
        overflow-wrap: break-word;
      }
      .hero-scroll-cue {
        margin-top: 2rem;
        display: inline-flex;
        align-items: center;
        gap: 0.85rem;
      }
      .cue-line {
        width: 36px;
        height: 1px;
        background: var(--color-champagne);
      }
      .cue-label {
        font-size: 0.66rem;
        letter-spacing: 0.24em;
        text-transform: uppercase;
        color: var(--color-cream-subtle);
      }
      @keyframes galFade {
        from {
          opacity: 0;
          transform: translateY(16px);
        }
        to {
          opacity: 1;
          transform: translateY(0);
        }
      }

      /* ---- 2. Filters ---- */
      .gal-body {
        padding-block: clamp(3rem, 6vw, 5.5rem);
        overflow-x: hidden;
      }
      .filter-bar {
        display: flex;
        flex-wrap: wrap;
        gap: 0.6rem;
        margin-bottom: 2.5rem;
        width: 100%;
        min-width: 0;
      }
      .filter-btn {
        display: inline-flex;
        align-items: center;
        gap: 0.55rem;
        padding: 0.58rem 1.15rem;
        background: transparent;
        border: 1px solid var(--color-border);
        border-radius: 2px;
        color: var(--color-cream-muted);
        font-size: 0.7rem;
        letter-spacing: 0.16em;
        text-transform: uppercase;
        cursor: pointer;
        transition: all 0.25s ease;
      }
      .filter-btn:hover {
        border-color: var(--color-champagne);
        color: var(--color-cream);
      }
      .filter-btn.active {
        background: var(--color-bronze);
        border-color: var(--color-bronze);
        color: var(--color-obsidian);
        font-weight: 600;
      }
      .cat-count {
        font-size: 0.66rem;
        opacity: 0.72;
      }

      /* ---- 3. Editorial Masonry Grid ---- */
      .masonry-grid {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        grid-auto-flow: dense;
        gap: 1.4rem;
      }
      .masonry-item {
        display: block;
        width: 100%;
        padding: 0;
        border: 1px solid var(--color-border);
        background: #0d0a08;
        cursor: pointer;
        text-align: left;
        overflow: hidden;
        transition: border-color 0.3s ease, transform 0.3s var(--ease-luxury);
        animation: galFade 0.5s var(--ease-luxury) both;
      }
      .masonry-item:hover {
        border-color: var(--color-bronze);
        transform: translateY(-2px);
      }
      .masonry-item.is-wide {
        grid-column: span 2;
      }
      .masonry-item.is-tall {
        grid-row: span 2;
      }
      .media-box {
        position: relative;
        width: 100%;
        height: 100%;
        min-height: 240px;
        aspect-ratio: 3 / 2;
        overflow: hidden;
        background: #0b0b0a;
      }
      .masonry-item.is-tall .media-box {
        aspect-ratio: auto;
        min-height: 100%;
      }
      .media-box img {
        display: block;
        width: 100%;
        height: 100%;
        object-fit: cover;
        transition: transform 0.65s var(--ease-luxury);
      }
      .masonry-item:hover .media-box img {
        transform: scale(1.04);
      }
      .item-overlay {
        position: absolute;
        inset: 0;
        display: flex;
        flex-direction: column;
        justify-content: flex-end;
        padding: 1.3rem 1.4rem;
        background: linear-gradient(180deg, transparent 36%, rgba(11, 11, 10, 0.9) 100%);
      }
      .item-cat {
        font-size: 0.62rem;
        letter-spacing: 0.2em;
        text-transform: uppercase;
        color: var(--color-champagne);
        margin-bottom: 0.3rem;
      }
      .item-overlay h3 {
        font-family: var(--font-display);
        font-size: 1.45rem;
        color: var(--color-cream);
        margin-bottom: 0.2rem;
      }
      .item-overlay p {
        font-size: 0.8rem;
        color: var(--color-cream-muted);
        line-height: 1.45;
      }

      /* Empty state */
      .empty-state {
        text-align: center;
        padding: 4rem 1.5rem;
        border: 1px solid var(--color-border);
      }
      .empty-state h3 {
        font-size: 1.75rem;
        margin-bottom: 0.5rem;
      }
      .empty-state p {
        color: var(--color-cream-muted);
        margin-bottom: 1.4rem;
      }

      /* ---- 4. Closing ---- */
      .gal-closing {
        padding-block: var(--section-pad-y);
        border-top: 1px solid var(--color-border);
        background: radial-gradient(circle at 50% 45%, rgba(169, 129, 85, 0.14), #0b0b0a 72%);
      }
      .closing-inner {
        text-align: center;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 1.15rem;
      }
      .closing-actions {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        gap: 1rem;
        margin-top: 0.8rem;
      }

      /* ---- 5. Lightbox ---- */
      .lightbox {
        position: fixed;
        inset: 0;
        z-index: 950;
        background: rgba(7, 6, 5, 0.96);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 2rem;
      }
      .lb-figure {
        max-width: min(1060px, 86vw);
        margin: 0;
        display: flex;
        flex-direction: column;
        gap: 1.15rem;
      }
      .lb-figure img {
        max-height: 70vh;
        width: auto;
        max-width: 100%;
        object-fit: contain;
        margin-inline: auto;
        border: 1px solid var(--color-border-strong);
      }
      .lb-figure figcaption {
        text-align: center;
      }
      .lb-meta {
        font-size: 0.68rem;
        letter-spacing: 0.2em;
        text-transform: uppercase;
        color: var(--color-champagne);
      }
      .lb-figure h3 {
        font-size: 1.8rem;
        margin: 0.35rem 0;
        color: var(--color-cream);
      }
      .lb-figure p {
        font-size: 0.9rem;
        color: var(--color-cream-muted);
      }
      .lb-close,
      .lb-nav {
        position: fixed;
        background: rgba(20, 15, 12, 0.86);
        border: 1px solid var(--color-border-strong);
        color: var(--color-cream);
        cursor: pointer;
        border-radius: 2px;
        transition: background-color 0.2s ease, color 0.2s ease;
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
        font-size: 1.5rem;
      }
      .lb-nav {
        top: 50%;
        transform: translateY(-50%);
        width: 48px;
        height: 62px;
        font-size: 2rem;
      }
      .lb-nav.prev {
        left: 1.5rem;
      }
      .lb-nav.next {
        right: 1.5rem;
      }

      @media (max-width: 1024px) {
        .masonry-grid {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
        .masonry-item.is-wide {
          grid-column: span 2;
        }
        .masonry-item.is-tall {
          grid-row: span 1;
        }
      }
      @media (max-width: 640px) {
        .masonry-grid {
          grid-template-columns: 1fr;
        }
        .masonry-item.is-wide {
          grid-column: span 1;
        }
        .closing-actions {
          flex-direction: column;
          width: 100%;
          max-width: 320px;
        }
        .closing-actions .btn {
          width: 100%;
        }
        .lb-nav.prev {
          left: 0.65rem;
        }
        .lb-nav.next {
          right: 0.65rem;
        }
      }
    `,
  ],
})
export class GalleryPageComponent implements OnInit {
  private readonly seo = inject(SeoService);

  readonly categories = GALLERY_PAGE_CATEGORIES;
  readonly allItems = GALLERY_PAGE_ITEMS;

  readonly activeCategory = signal<GalleryPageCategory>('All');
  readonly lightboxIndex = signal<number | null>(null);

  readonly filteredItems = computed(() => {
    const cat = this.activeCategory();
    if (cat === 'All') return this.allItems;
    return this.allItems.filter((item) => item.category === cat);
  });

  readonly activeLightboxItem = computed(() => {
    const idx = this.lightboxIndex();
    const list = this.filteredItems();
    if (idx === null || idx < 0 || idx >= list.length) return null;
    return list[idx];
  });

  ngOnInit(): void {
    this.seo.updatePageMeta({
      title: 'Gallery — Captured in Every Detail',
      description:
        'From the first pour to the final moment, explore the visual archive of NOIR & BEAN.',
    });
  }

  getCount(cat: GalleryPageCategory): number {
    if (cat === 'All') return this.allItems.length;
    return this.allItems.filter((item) => item.category === cat).length;
  }

  setCategory(cat: GalleryPageCategory): void {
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

  @HostListener('window:keydown', ['$event'])
  onKeyDown(event: KeyboardEvent): void {
    if (this.lightboxIndex() === null) return;
    if (event.key === 'Escape') this.closeLightbox();
    if (event.key === 'ArrowLeft') this.prevImage(event);
    if (event.key === 'ArrowRight') this.nextImage(event);
  }
}
