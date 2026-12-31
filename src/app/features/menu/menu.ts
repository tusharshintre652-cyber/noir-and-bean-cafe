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
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import {
  MENU_CATEGORIES,
  MENU_PRODUCTS,
  MenuCategory,
  MenuProduct,
} from '../../core/data/menu.data';
import { BRAND_CONFIG } from '../../core/config/brand.config';
import { SeoService } from '../../core/services/seo.service';
import { ProductShowcase3dComponent } from '../../shared/components/product-showcase-3d/product-showcase-3d';

@Component({
  selector: 'app-menu-page',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, ProductShowcase3dComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="page-hero menu-hero">
      <div class="container">
        <span class="eyebrow">The Noir &amp; Bean Collection</span>
        <h1 class="section-title">A Taste Worth <em>Remembering.</em></h1>
        <p class="section-subtitle">
          Carefully crafted coffee, freshly baked delights and unforgettable flavours.
        </p>
      </div>
    </section>

    <section class="menu-body">
      <div class="container">
        <!-- Photography-First Featured Showcase -->
        <div class="featured-band">
          <div class="featured-media">
            @if (viewMode() === '3d' && activeProduct().has3DModel) {
              @defer (on immediate) {
                <app-product-showcase-3d [product]="activeProduct()" />
              } @placeholder {
                <img
                  [src]="activeProduct().image"
                  [alt]="activeProduct().alt"
                  width="800"
                  height="600"
                  class="featured-photo"
                />
              }
            } @else {
              <div class="photo-frame">
                <img
                  [src]="activeProduct().image"
                  [alt]="activeProduct().alt"
                  width="800"
                  height="600"
                  class="featured-photo"
                />
                @if (activeProduct().bestseller) {
                  <span class="bestseller-ribbon">Bestseller</span>
                }
              </div>
            }

            @if (activeProduct().has3DModel) {
              <div class="mode-toggle" role="group" aria-label="Product view mode">
                <button
                  type="button"
                  [class.active]="viewMode() === 'photo'"
                  (click)="viewMode.set('photo')"
                >
                  Photography
                </button>
                <button
                  type="button"
                  [class.active]="viewMode() === '3d'"
                  (click)="viewMode.set('3d')"
                >
                  Interactive 3D
                </button>
              </div>
            }
          </div>

          <div class="featured-info">
            <div class="meta-eyebrow-row">
              <span class="eyebrow">{{ activeProduct().category }}</span>
              @if (activeProduct().bestseller) {
                <span class="bestseller-tag">House Bestseller</span>
              }
            </div>
            <h2>{{ activeProduct().name }}</h2>
            <div class="featured-price">
              {{ brand.currencySymbol }}{{ activeProduct().priceInr }}
              <span class="price-code">{{ brand.currencyCode }} · Demo Price</span>
            </div>
            <p class="featured-desc">{{ activeProduct().description }}</p>

            <div class="notes-row">
              @for (note of activeProduct().notes; track note) {
                <span class="note-chip">{{ note }}</span>
              }
            </div>

            @if (activeProduct().origin) {
              <dl class="origin-dl">
                <div>
                  <dt>Origin</dt>
                  <dd>{{ activeProduct().origin }}</dd>
                </div>
                <div>
                  <dt>Roast Profile</dt>
                  <dd>{{ activeProduct().roast }}</dd>
                </div>
                <div>
                  <dt>Serve</dt>
                  <dd>{{ activeProduct().volume }}</dd>
                </div>
              </dl>
            }

            <div class="showcase-actions">
              <a routerLink="/reservation" class="btn btn-primary">Reserve a Table</a>
              <div class="nav-arrows">
                <button
                  type="button"
                  class="arrow-btn"
                  aria-label="Previous menu item"
                  (click)="stepProduct(-1)"
                >
                  ‹
                </button>
                <button
                  type="button"
                  class="arrow-btn"
                  aria-label="Next menu item"
                  (click)="stepProduct(1)"
                >
                  ›
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Category Filters + Search Controls -->
        <div class="menu-controls">
          <div class="filter-bar" role="tablist" aria-label="Menu categories">
            @for (cat of categories; track cat) {
              <button
                type="button"
                role="tab"
                [attr.aria-selected]="activeCategory() === cat"
                class="filter-btn"
                [class.active]="activeCategory() === cat"
                (click)="setCategory(cat)"
              >
                {{ cat }}
              </button>
            }
          </div>

          <div class="search-wrap">
            <label for="menu-search" class="sr-only">Search menu items</label>
            <input
              id="menu-search"
              type="search"
              [ngModel]="searchQuery()"
              (ngModelChange)="searchQuery.set($event)"
              placeholder="Search coffee, pastry, flavour notes…"
              class="search-input"
              autocomplete="off"
            />
            @if (searchQuery().trim()) {
              <button
                type="button"
                class="search-clear"
                aria-label="Clear search"
                (click)="searchQuery.set('')"
              >
                ×
              </button>
            }
          </div>
        </div>

        <div class="results-meta">
          <span>Showing {{ filteredProducts().length }} of {{ products.length }} creations</span>
          <span class="demo-price-note">Demo INR pricing — editable in template data</span>
        </div>

        <!-- Full Menu Grid -->
        @if (filteredProducts().length > 0) {
          <div class="menu-grid">
            @for (item of filteredProducts(); track item.id; let idx = $index) {
              <article
                class="menu-card"
                [class.editorial-wide]="idx % 5 === 0"
                [class.selected]="activeProduct().id === item.id"
                [style.animation-delay.ms]="(idx % 6) * 45"
                (click)="selectProduct(item)"
              >
                <div class="card-img">
                  <img
                    [src]="item.image"
                    [alt]="item.alt"
                    width="600"
                    height="450"
                    loading="lazy"
                  />
                  @if (item.bestseller) {
                    <span class="card-best">Bestseller</span>
                  }
                </div>
                <div class="card-body">
                  <div class="card-head">
                    <h3>{{ item.name }}</h3>
                    <span class="card-price">{{ brand.currencySymbol }}{{ item.priceInr }}</span>
                  </div>
                  <p>{{ item.shortDescription }}</p>
                  <div class="card-footer">
                    <span class="inspect-link">
                      {{
                        activeProduct().id === item.id
                          ? 'Currently Featured'
                          : item.has3DModel
                            ? 'View Photo & 3D →'
                            : 'View Details →'
                      }}
                    </span>
                    <button
                      type="button"
                      class="quick-view-btn"
                      (click)="openDetail(item, $event)"
                      [attr.aria-label]="'Quick view ' + item.name"
                    >
                      Quick View
                    </button>
                  </div>
                </div>
              </article>
            }
          </div>
        } @else {
          <div class="empty-state" role="status">
            <h3>No matching creations found</h3>
            <p>Try another keyword or reset your active category filter.</p>
            <button type="button" class="btn btn-outline" (click)="resetFilters()">
              Reset Filters
            </button>
          </div>
        }
      </div>

      <!-- Accessible Product Detail Modal -->
      @if (modalProduct(); as item) {
        <div
          class="detail-backdrop"
          role="dialog"
          aria-modal="true"
          [attr.aria-label]="item.name"
          (click)="closeDetail()"
        >
          <div class="detail-dialog" (click)="$event.stopPropagation()">
            <button
              type="button"
              class="detail-close"
              aria-label="Close product details"
              (click)="closeDetail()"
            >
              ×
            </button>
            <div class="detail-media">
              <img [src]="item.image" [alt]="item.alt" width="800" height="600" />
            </div>
            <div class="detail-content">
              <span class="eyebrow">{{ item.category }}</span>
              <h3>{{ item.name }}</h3>
              <div class="detail-price">
                {{ brand.currencySymbol }}{{ item.priceInr }}
                <span class="price-code">{{ brand.currencyCode }} · Demo Price</span>
              </div>
              <p>{{ item.description }}</p>
              <div class="notes-row">
                @for (note of item.notes; track note) {
                  <span class="note-chip">{{ note }}</span>
                }
              </div>
              <div class="detail-actions">
                <a routerLink="/reservation" class="btn btn-primary" (click)="closeDetail()">
                  Reserve a Table
                </a>
                <button type="button" class="btn btn-outline" (click)="closeDetail()">
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      }
    </section>
  `,
  styles: [
    `
      .menu-hero {
        background:
          radial-gradient(ellipse 68% 48% at 50% 0%, rgba(169, 129, 85, 0.16), transparent 72%),
          linear-gradient(180deg, #120d0a 0%, #0b0b0a 100%);
      }
      .menu-body {
        padding-block: clamp(3rem, 6vw, 5.5rem);
      }
      .featured-band {
        display: grid;
        grid-template-columns: 1.08fr 0.92fr;
        gap: clamp(2rem, 4vw, 4rem);
        align-items: center;
        margin-bottom: clamp(3rem, 6vw, 4.5rem);
        padding-bottom: clamp(2.5rem, 5vw, 3.75rem);
        border-bottom: 1px solid var(--color-border);
      }
      .featured-media {
        position: relative;
        display: flex;
        flex-direction: column;
        gap: 0.9rem;
        min-height: 360px;
      }
      .photo-frame {
        position: relative;
        aspect-ratio: 3 / 2;
        width: 100%;
        border-radius: 3px;
        overflow: hidden;
        border: 1px solid var(--color-border-strong);
        background: #0b0b0a;
      }
      .featured-photo {
        width: 100%;
        height: 100%;
        object-fit: cover;
        transition: transform 0.6s var(--ease-luxury);
      }
      .photo-frame:hover .featured-photo {
        transform: scale(1.03);
      }
      .bestseller-ribbon {
        position: absolute;
        top: 1rem;
        right: 1rem;
        padding: 0.32rem 0.85rem;
        background: var(--color-bronze);
        color: var(--color-obsidian);
        font-size: 0.64rem;
        font-weight: 600;
        letter-spacing: 0.16em;
        text-transform: uppercase;
        border-radius: 2px;
      }
      .mode-toggle {
        display: inline-flex;
        align-self: flex-start;
        border: 1px solid var(--color-border-strong);
        border-radius: 2px;
        overflow: hidden;
        background: rgba(18, 14, 11, 0.9);
      }
      .mode-toggle button {
        background: transparent;
        border: none;
        padding: 0.5rem 1rem;
        font-size: 0.7rem;
        letter-spacing: 0.16em;
        text-transform: uppercase;
        color: var(--color-cream-muted);
        cursor: pointer;
        transition: background-color 0.2s ease, color 0.2s ease;
      }
      .mode-toggle button.active {
        background: var(--color-bronze);
        color: var(--color-obsidian);
        font-weight: 600;
      }
      .meta-eyebrow-row {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 0.9rem;
      }
      .bestseller-tag {
        padding: 0.22rem 0.65rem;
        border: 1px solid var(--color-bronze);
        font-size: 0.62rem;
        letter-spacing: 0.16em;
        text-transform: uppercase;
        color: var(--color-champagne);
        border-radius: 2px;
      }
      .featured-info h2 {
        font-size: clamp(2.1rem, 4vw, 3.2rem);
        margin: 0.75rem 0 0.5rem;
      }
      .featured-price {
        font-family: var(--font-display);
        font-size: 2rem;
        color: var(--color-champagne);
        margin-bottom: 1rem;
      }
      .price-code {
        font-family: var(--font-sans);
        font-size: 0.7rem;
        letter-spacing: 0.14em;
        text-transform: uppercase;
        color: var(--color-cream-subtle);
        margin-left: 0.45rem;
      }
      .featured-desc {
        color: var(--color-cream-muted);
        line-height: 1.75;
        margin-bottom: 1.4rem;
      }
      .notes-row {
        display: flex;
        flex-wrap: wrap;
        gap: 0.5rem;
        margin-bottom: 1.5rem;
      }
      .note-chip {
        padding: 0.3rem 0.85rem;
        border: 1px solid var(--color-border-strong);
        border-radius: 999px;
        font-size: 0.72rem;
        color: var(--color-champagne);
      }
      .origin-dl {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 1rem;
        margin: 0 0 1.8rem;
        padding-top: 1.2rem;
        border-top: 1px solid var(--color-border);
      }
      .origin-dl dt {
        font-size: 0.64rem;
        letter-spacing: 0.18em;
        text-transform: uppercase;
        color: var(--color-cream-subtle);
      }
      .origin-dl dd {
        margin: 0.25rem 0 0;
        font-size: 0.88rem;
        color: var(--color-cream);
      }
      .showcase-actions {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 1.25rem;
      }
      .nav-arrows {
        display: inline-flex;
        gap: 0.5rem;
      }
      .arrow-btn {
        width: 42px;
        height: 42px;
        background: transparent;
        border: 1px solid var(--color-border-strong);
        color: var(--color-cream);
        font-size: 1.35rem;
        border-radius: 2px;
        cursor: pointer;
        transition: all 0.2s ease;
      }
      .arrow-btn:hover {
        background: var(--color-bronze);
        border-color: var(--color-bronze);
        color: var(--color-obsidian);
      }

      /* Controls: Categories + Search */
      .menu-controls {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        flex-wrap: wrap;
        gap: 1.25rem;
        margin-bottom: 1.25rem;
      }
      .filter-bar {
        display: flex;
        flex-wrap: wrap;
        gap: 0.55rem;
        flex: 1 1 560px;
      }
      .filter-btn {
        padding: 0.56rem 1.05rem;
        border: 1px solid var(--color-border);
        background: transparent;
        color: var(--color-cream-muted);
        font-size: 0.7rem;
        letter-spacing: 0.15em;
        text-transform: uppercase;
        border-radius: 2px;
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
      .search-wrap {
        position: relative;
        width: 100%;
        max-width: 310px;
      }
      .search-input {
        width: 100%;
        padding: 0.65rem 2.2rem 0.65rem 0.95rem;
        background: rgba(18, 14, 11, 0.88);
        border: 1px solid var(--color-border);
        border-radius: 2px;
        color: var(--color-cream);
        font-size: 0.86rem;
      }
      .search-input::placeholder {
        color: rgba(245, 240, 232, 0.38);
      }
      .search-input:focus {
        outline: none;
        border-color: var(--color-bronze);
      }
      .search-clear {
        position: absolute;
        right: 0.55rem;
        top: 50%;
        transform: translateY(-50%);
        background: transparent;
        border: none;
        color: var(--color-champagne);
        font-size: 1.2rem;
        cursor: pointer;
        padding: 0 0.25rem;
      }
      .results-meta {
        display: flex;
        justify-content: space-between;
        align-items: center;
        flex-wrap: wrap;
        gap: 0.75rem;
        margin-bottom: 1.85rem;
        padding-bottom: 1rem;
        border-bottom: 1px solid var(--color-border);
        font-size: 0.76rem;
        letter-spacing: 0.08em;
        color: var(--color-cream-subtle);
      }
      .demo-price-note {
        color: var(--color-champagne);
        opacity: 0.8;
      }

      /* Editorial Asymmetric Menu Grid */
      .menu-grid {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 1.75rem;
      }
      .menu-card {
        display: flex;
        flex-direction: column;
        background: var(--surface-card);
        border: 1px solid var(--color-border);
        border-radius: 3px;
        overflow: hidden;
        cursor: pointer;
        transition: transform 0.3s var(--ease-luxury), border-color 0.3s ease;
        animation: cardIn 0.45s var(--ease-luxury) both;
      }
      .menu-card.editorial-wide {
        grid-column: span 2;
      }
      .menu-card.editorial-wide .card-img {
        aspect-ratio: 16 / 9;
      }
      @keyframes cardIn {
        from {
          opacity: 0;
          transform: translateY(12px);
        }
        to {
          opacity: 1;
          transform: translateY(0);
        }
      }
      .menu-card:hover,
      .menu-card.selected {
        transform: translateY(-4px);
        border-color: var(--color-bronze);
      }
      .card-img {
        position: relative;
        aspect-ratio: 3 / 2;
        overflow: hidden;
        background: #0b0b0a;
      }
      .card-img img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        transition: transform 0.6s var(--ease-luxury);
      }
      .menu-card:hover .card-img img {
        transform: scale(1.05);
      }
      .card-best {
        position: absolute;
        top: 0.85rem;
        right: 0.85rem;
        padding: 0.25rem 0.58rem;
        background: var(--color-bronze);
        color: var(--color-obsidian);
        font-size: 0.6rem;
        font-weight: 600;
        letter-spacing: 0.14em;
        text-transform: uppercase;
      }
      .card-body {
        padding: 1.35rem;
        display: flex;
        flex-direction: column;
        flex: 1;
      }
      .card-head {
        display: flex;
        justify-content: space-between;
        align-items: baseline;
        gap: 0.75rem;
        margin-bottom: 0.5rem;
      }
      .card-head h3 {
        font-size: 1.38rem;
        color: var(--color-cream);
      }
      .card-price {
        font-family: var(--font-display);
        font-size: 1.32rem;
        color: var(--color-champagne);
        white-space: nowrap;
      }
      .card-body p {
        font-size: 0.86rem;
        color: var(--color-cream-muted);
        line-height: 1.6;
        margin-bottom: 1.15rem;
      }
      .card-footer {
        margin-top: auto;
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 0.75rem;
      }
      .inspect-link {
        font-size: 0.68rem;
        letter-spacing: 0.16em;
        text-transform: uppercase;
        color: var(--color-champagne);
      }
      .quick-view-btn {
        background: transparent;
        border: 1px solid var(--color-border);
        border-radius: 2px;
        color: var(--color-cream-muted);
        font-size: 0.64rem;
        letter-spacing: 0.14em;
        text-transform: uppercase;
        padding: 0.32rem 0.65rem;
        cursor: pointer;
        transition: all 0.2s ease;
      }
      .quick-view-btn:hover {
        border-color: var(--color-champagne);
        color: var(--color-cream);
      }

      /* Empty state */
      .empty-state {
        text-align: center;
        padding: 4rem 1.5rem;
        border: 1px solid var(--color-border);
        border-radius: 3px;
        background: rgba(20, 15, 12, 0.5);
      }
      .empty-state h3 {
        font-size: 1.8rem;
        margin-bottom: 0.6rem;
      }
      .empty-state p {
        color: var(--color-cream-muted);
        margin-bottom: 1.5rem;
      }

      /* Detail Modal */
      .detail-backdrop {
        position: fixed;
        inset: 0;
        z-index: 850;
        background: rgba(7, 6, 5, 0.92);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 1.5rem;
      }
      .detail-dialog {
        position: relative;
        max-width: 880px;
        width: 100%;
        display: grid;
        grid-template-columns: 1fr 1fr;
        background: #140f0c;
        border: 1px solid var(--color-border-strong);
        border-radius: 3px;
        overflow: hidden;
      }
      .detail-close {
        position: absolute;
        top: 0.85rem;
        right: 0.85rem;
        width: 36px;
        height: 36px;
        background: rgba(11, 11, 10, 0.86);
        border: 1px solid var(--color-border-strong);
        color: var(--color-cream);
        font-size: 1.35rem;
        cursor: pointer;
        z-index: 2;
      }
      .detail-media img {
        width: 100%;
        height: 100%;
        min-height: 280px;
        object-fit: cover;
      }
      .detail-content {
        padding: 2rem;
        display: flex;
        flex-direction: column;
        justify-content: center;
      }
      .detail-content h3 {
        font-size: 2rem;
        margin: 0.65rem 0 0.4rem;
      }
      .detail-price {
        font-family: var(--font-display);
        font-size: 1.7rem;
        color: var(--color-champagne);
        margin-bottom: 1rem;
      }
      .detail-content p {
        color: var(--color-cream-muted);
        line-height: 1.7;
        margin-bottom: 1.25rem;
        font-size: 0.9rem;
      }
      .detail-actions {
        display: flex;
        flex-wrap: wrap;
        gap: 0.85rem;
      }

      @media (max-width: 1024px) {
        .featured-band {
          grid-template-columns: 1fr;
        }
        .search-wrap {
          max-width: none;
        }
        .menu-grid {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
        .menu-card.editorial-wide {
          grid-column: span 2;
        }
        .detail-dialog {
          grid-template-columns: 1fr;
          max-height: 90vh;
          overflow-y: auto;
        }
      }
      @media (max-width: 640px) {
        .menu-grid {
          grid-template-columns: 1fr;
        }
        .menu-card.editorial-wide {
          grid-column: span 1;
        }
        .menu-card.editorial-wide .card-img {
          aspect-ratio: 4 / 3;
        }
        .featured-media {
          min-height: 260px;
        }
      }
    `,
  ],
})
export class MenuPageComponent implements OnInit {
  private readonly seo = inject(SeoService);

  readonly brand = BRAND_CONFIG;
  readonly categories = MENU_CATEGORIES;
  readonly products = MENU_PRODUCTS;

  readonly activeCategory = signal<MenuCategory>('All');
  readonly searchQuery = signal('');
  readonly activeProduct = signal<MenuProduct>(MENU_PRODUCTS[0]);
  readonly modalProduct = signal<MenuProduct | null>(null);
  readonly viewMode = signal<'photo' | '3d'>('photo');

  readonly filteredProducts = computed(() => {
    const cat = this.activeCategory();
    const q = this.searchQuery().trim().toLowerCase();

    return this.products.filter((p) => {
      const catMatch = cat === 'All' || p.tags.includes(cat);
      if (!catMatch) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.shortDescription.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.notes.some((n) => n.toLowerCase().includes(q))
      );
    });
  });

  ngOnInit(): void {
    this.seo.updatePageMeta({
      title: 'Menu — The Noir & Bean Collection',
      description:
        'From carefully crafted coffee to freshly prepared delights, explore our specialty coffee, bakery, desserts, and savoury menu.',
    });
  }

  setCategory(cat: MenuCategory): void {
    this.activeCategory.set(cat);
  }

  resetFilters(): void {
    this.activeCategory.set('All');
    this.searchQuery.set('');
  }

  selectProduct(product: MenuProduct): void {
    this.activeProduct.set(product);
    if (!product.has3DModel) {
      this.viewMode.set('photo');
    }
    window.scrollTo({ top: 180, behavior: 'smooth' });
  }

  openDetail(product: MenuProduct, event: Event): void {
    event.stopPropagation();
    this.modalProduct.set(product);
  }

  closeDetail(): void {
    this.modalProduct.set(null);
  }

  @HostListener('window:keydown.escape')
  onEscape(): void {
    if (this.modalProduct()) {
      this.closeDetail();
    }
  }

  stepProduct(delta: number): void {
    const list = this.filteredProducts();
    if (list.length === 0) return;
    const currentIdx = list.findIndex((p) => p.id === this.activeProduct().id);
    const nextIdx = (Math.max(0, currentIdx) + delta + list.length) % list.length;
    const next = list[nextIdx];
    this.activeProduct.set(next);
    if (!next.has3DModel) {
      this.viewMode.set('photo');
    }
  }
}
