import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  HostListener,
  OnInit,
  ViewChild,
  computed,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { BRAND_CONFIG } from '../../core/config/brand.config';
import { MENU_PRODUCTS, MenuProduct } from '../../core/data/menu.data';
import { GALLERY_ITEMS } from '../../core/data/gallery.data';
import { SeoService } from '../../core/services/seo.service';
import { CoffeeHero3dComponent } from '../../shared/components/coffee-hero-3d/coffee-hero-3d';
import { FloatingBeans3dComponent } from '../../shared/components/floating-beans-3d/floating-beans-3d';
import { ProductShowcase3dComponent } from '../../shared/components/product-showcase-3d/product-showcase-3d';
import { CafeAtmosphere3dComponent } from '../../shared/components/cafe-atmosphere-3d/cafe-atmosphere-3d';
import { InteractiveGalleryComponent } from '../../shared/components/interactive-gallery/interactive-gallery';

interface StoryChapter {
  index: string;
  label: string;
  title: string;
  copy: string;
  range: [number, number];
}

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    CoffeeHero3dComponent,
    FloatingBeans3dComponent,
    ProductShowcase3dComponent,
    CafeAtmosphere3dComponent,
    InteractiveGalleryComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <!-- ===== CINEMATIC 5-SCENE SCROLLABLE 3D HERO ===== -->
    <section class="cinema-section" #cinemaSection aria-label="NOIR &amp; BEAN 3D Experience">
      <div class="cinema-sticky">
        <!-- Layer 0: Base Background -->
        <div class="cinema-bg" aria-hidden="true"></div>

        <!-- Layer 1: Real-time Three.js Canvas -->
        <div class="cinema-canvas-layer">
          <app-coffee-hero-3d [scrollProgress]="scrollProgress()" />
        </div>

        <!-- Layer 2: Directional Contrast Scrim (no blur) -->
        <div class="cinema-vignette" aria-hidden="true"></div>

        <!-- Layer 3 & 4: Separated Initial Hero vs. Scroll Storytelling -->
        <div class="container cinema-content">
          <!-- A. Initial Hero (visible at 0..0.16, fully hidden before Scene 01 appears) -->
          @if (showHeroIntro()) {
            <div
              class="hero-copy"
              [class.fading-out]="scrollProgress() > 0.1"
              [style.opacity]="heroOpacity()"
            >
              <span class="eyebrow">{{ brand.heroEyebrow }}</span>
              <h1 class="hero-title">
                <span class="brand-wordmark">{{ brand.name }}</span>
                <span class="headline-main">
                  {{ brand.heroHeadlineLine1 }}<br />
                  <em>{{ brand.heroHeadlineLine2 }}</em>
                </span>
              </h1>
              <p class="hero-desc">{{ brand.heroDescription }}</p>
              <div class="hero-ctas">
                <a routerLink="/menu" class="btn btn-primary">Explore the Menu</a>
                <a routerLink="/story" class="btn btn-outline">Discover Our Story</a>
              </div>
            </div>
          }

          <!-- B. Dedicated Scroll Storytelling Panel (only visible when scrollProgress >= 0.22) -->
          @if (showScenePanel() && activeChapter(); as chapter) {
            <article class="chapter-card" aria-live="polite">
              <span class="chapter-index">{{ chapter.label }}</span>
              <h2>{{ chapter.title }}</h2>
              <p>{{ chapter.copy }}</p>
            </article>
          }
        </div>

        <!-- Initial Scroll Hint -->
        @if (scrollProgress() < 0.08) {
          <div class="hero-scroll-hint" aria-hidden="true">
            <span class="hint-line"></span>
            <span class="hint-label">Scroll to explore</span>
          </div>
        }

        <!-- Scroll Progress Rail (desktop) -->
        <div class="cinema-rail" aria-hidden="true">
          <div class="rail-track">
            <div class="rail-fill" [style.height.%]="scrollProgress() * 100"></div>
          </div>
          <div class="rail-steps">
            @for (ch of chapters; track ch.index) {
              <span
                class="rail-dot"
                [class.active]="showScenePanel() && activeChapter()?.index === ch.index"
                [title]="ch.label"
              ></span>
            }
          </div>
          <span class="scroll-cue">Scroll</span>
        </div>
      </div>
    </section>

    <!-- ===== INTERACTIVE 3D SIGNATURE MENU ===== -->
    <section class="home-section menu-preview-section">
      <div class="container">
        <div class="section-head">
          <div>
            <span class="eyebrow">Signature Collection</span>
            <h2 class="section-title">Interactive <em>3D Menu</em></h2>
          </div>
          <p class="section-subtitle">
            Select any house pour or viennoiserie to inspect its vessel, lighting mood, origin
            notes, and INR pricing in real time.
          </p>
        </div>

        <div class="showcase-grid">
          <div class="showcase-stage">
            @defer (on viewport) {
              <app-product-showcase-3d [product]="selectedProduct()" />
            } @placeholder {
              <div class="stage-placeholder">
                <img
                  [src]="selectedProduct().image"
                  [alt]="selectedProduct().alt"
                  width="800"
                  height="600"
                />
              </div>
            }
          </div>

          <div class="showcase-details">
            <div class="product-selector" role="tablist" aria-label="Signature products">
              @for (item of featuredProducts; track item.id) {
                <button
                  type="button"
                  role="tab"
                  [attr.aria-selected]="selectedProduct().id === item.id"
                  class="selector-pill"
                  [class.active]="selectedProduct().id === item.id"
                  (click)="selectProduct(item)"
                >
                  <span>{{ item.name }}</span>
                  <span class="pill-price">{{ brand.currencySymbol }}{{ item.priceInr }}</span>
                </button>
              }
            </div>

            <div class="selected-meta">
              <div class="meta-top">
                <span class="meta-cat">{{ selectedProduct().category }}</span>
                <span class="meta-price">
                  {{ brand.currencySymbol }}{{ selectedProduct().priceInr }}
                </span>
              </div>
              <h3 class="meta-title">{{ selectedProduct().name }}</h3>
              <p class="meta-desc">{{ selectedProduct().description }}</p>

              <div class="meta-notes">
                @for (note of selectedProduct().notes; track note) {
                  <span class="note-tag">{{ note }}</span>
                }
              </div>

              @if (selectedProduct().origin) {
                <div class="meta-specs">
                  <div>
                    <span class="spec-label">Origin</span>
                    <span class="spec-val">{{ selectedProduct().origin }}</span>
                  </div>
                  <div>
                    <span class="spec-label">Roast</span>
                    <span class="spec-val">{{ selectedProduct().roast }}</span>
                  </div>
                  <div>
                    <span class="spec-label">Serve</span>
                    <span class="spec-val">{{ selectedProduct().volume }}</span>
                  </div>
                </div>
              }

              <div class="meta-actions">
                <a routerLink="/menu" class="btn btn-primary">View Full Menu</a>
                <a routerLink="/reservation" class="btn btn-ghost">Reserve a Tasting</a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ===== 3D COFFEE BEAN CRAFTSMANSHIP ===== -->
    <section class="home-section beans-section">
      <div class="beans-bg-layer" aria-hidden="true">
        @defer (on viewport) {
          <app-floating-beans-3d />
        } @placeholder {
          <div class="beans-placeholder"></div>
        }
      </div>

      <div class="container beans-overlay">
        <div class="beans-copy">
          <span class="eyebrow">Origin &amp; Craft</span>
          <h2 class="section-title">Small-Batch Beans, <em>Roasted in Shadow</em></h2>
          <p class="section-subtitle">
            High-altitude Arabica lots sourced directly from Chikmagalur, Coorg, and Araku Valley.
            Every roast curve is tuned to unlock velvet chocolate crema without bitterness.
          </p>
          <div class="craft-metrics">
            <div class="metric">
              <span class="metric-val">1,250m+</span>
              <span class="metric-label">Estate Elevation</span>
            </div>
            <div class="metric">
              <span class="metric-val">93°C</span>
              <span class="metric-label">Precision Extraction</span>
            </div>
            <div class="metric">
              <span class="metric-val">18 hrs</span>
              <span class="metric-label">Cold Brew Steep</span>
            </div>
          </div>
          <a routerLink="/story" class="btn btn-outline">Read Our Craft Philosophy</a>
        </div>
      </div>
    </section>

    <!-- ===== REAL-TIME 3D CAFÉ ATMOSPHERE ===== -->
    <section class="home-section atmosphere-section">
      <div class="container">
        <div class="section-head">
          <div>
            <span class="eyebrow">The Space</span>
            <h2 class="section-title">Warm Timber &amp; <em>Antique Bronze</em></h2>
          </div>
          <p class="section-subtitle">
            Fluted walnut panelling, matte bronze espresso hardware, and soft amber pendants crafted
            for unhurried mornings and lingering evenings.
          </p>
        </div>

        @defer (on viewport) {
          <app-cafe-atmosphere-3d />
        } @placeholder {
          <div class="atmosphere-placeholder">Loading 3D Café Interior…</div>
        }
      </div>
    </section>

    <!-- ===== INTERACTIVE PHOTOGRAPHIC GALLERY TEASER ===== -->
    <section class="home-section gallery-section">
      <div class="container">
        <div class="section-head">
          <div>
            <span class="eyebrow">Photography</span>
            <h2 class="section-title">Moments From <em>the Atelier</em></h2>
          </div>
          <a routerLink="/gallery" class="btn btn-ghost">Open Full Gallery</a>
        </div>

        <app-interactive-gallery [items]="teaserGallery" [showFilters]="false" />
      </div>
    </section>

    <!-- ===== FINAL RESERVATION CTA ===== -->
    <section class="home-section cta-section">
      <div class="container cta-inner">
        <span class="eyebrow">Evening &amp; Morning Seatings</span>
        <h2 class="section-title">Slow Down for <em>Your Next Pour</em></h2>
        <p class="section-subtitle">
          Reserve a quiet table at our espresso bar or inquire about private cupping evenings.
        </p>
        <div class="cta-buttons">
          <a routerLink="/reservation" class="btn btn-primary">Reserve a Table</a>
          <a routerLink="/contact" class="btn btn-outline">Contact Concierge</a>
        </div>
      </div>
    </section>
  `,
  styles: [
    `
      /* ---- Cinematic Scrollable 3D Hero ---- */
      .cinema-section {
        position: relative;
        height: 320vh;
        background: var(--color-obsidian);
      }
      .cinema-sticky {
        position: sticky;
        top: 0;
        height: 100svh;
        min-height: 580px;
        width: 100%;
        overflow: hidden;
        isolation: isolate;
      }
      .cinema-bg {
        position: absolute;
        inset: 0;
        z-index: 0;
        background: radial-gradient(
          circle at 72% 48%,
          rgba(80, 55, 43, 0.3) 0%,
          rgba(26, 18, 13, 0.6) 44%,
          #0b0b0a 82%
        );
      }
      .cinema-canvas-layer {
        position: absolute;
        inset: 0;
        z-index: 1;
      }
      .cinema-vignette {
        position: absolute;
        inset: 0;
        z-index: 2;
        pointer-events: none;
        background:
          linear-gradient(
            90deg,
            rgba(11, 11, 10, 0.92) 0%,
            rgba(11, 11, 10, 0.68) 38%,
            rgba(11, 11, 10, 0.14) 68%,
            rgba(11, 11, 10, 0.3) 100%
          ),
          linear-gradient(
            180deg,
            rgba(11, 11, 10, 0.56) 0%,
            rgba(11, 11, 10, 0) 20%,
            rgba(11, 11, 10, 0) 76%,
            #0b0b0a 100%
          );
      }
      .cinema-content {
        position: relative;
        z-index: 3;
        height: 100%;
        display: grid;
        grid-template-columns: minmax(0, 1.05fr) minmax(0, 0.95fr);
        align-items: center;
        padding-top: calc(var(--nav-height) + clamp(0.75rem, 2.5vh, 2rem));
        padding-bottom: clamp(2.5rem, 6vh, 4.5rem);
        pointer-events: none;
      }
      .hero-copy {
        grid-column: 1;
        max-width: 580px;
        position: relative;
        z-index: 4;
        pointer-events: auto;
        transition: opacity 0.35s var(--ease-smooth), transform 0.35s var(--ease-luxury);
        animation: heroFadeUp 0.85s var(--ease-luxury) both;
      }
      .hero-copy.fading-out {
        pointer-events: none;
        transform: translateY(-16px);
      }
      @keyframes heroFadeUp {
        from {
          opacity: 0;
          transform: translateY(18px);
        }
        to {
          opacity: 1;
          transform: translateY(0);
        }
      }
      .hero-title {
        margin-top: clamp(0.65rem, 1.8vh, 1.15rem);
        margin-bottom: clamp(0.85rem, 2vh, 1.25rem);
        display: flex;
        flex-direction: column;
        gap: clamp(0.45rem, 1vh, 0.7rem);
      }
      .brand-wordmark {
        font-family: var(--font-sans);
        font-size: clamp(0.72rem, 0.9vw, 0.82rem);
        letter-spacing: 0.42em;
        color: var(--color-champagne);
        font-weight: 500;
      }
      .headline-main {
        font-family: var(--font-display);
        font-size: clamp(2.35rem, 5.1vw, 4.85rem);
        line-height: 1.02;
        font-weight: 300;
        color: var(--color-cream);
        letter-spacing: 0.01em;
      }
      .headline-main em {
        font-style: italic;
        color: var(--color-champagne);
      }
      .hero-desc {
        font-size: clamp(0.9rem, 1.15vw, 1.05rem);
        line-height: 1.68;
        color: var(--color-cream-muted);
        max-width: 44ch;
        margin-bottom: clamp(1.35rem, 3vh, 2.1rem);
        font-weight: 300;
      }
      .hero-ctas {
        position: relative;
        z-index: 4;
        display: flex;
        flex-wrap: wrap;
        gap: 0.9rem;
      }

      /* Dedicated Scroll Storytelling Panel (strictly separated from hero intro) */
      .chapter-card {
        grid-column: 1;
        align-self: end;
        max-width: 440px;
        width: 100%;
        padding: clamp(1.25rem, 2.4vw, 1.75rem) clamp(1.4rem, 2.6vw, 2rem);
        background: rgba(14, 11, 9, 0.92);
        border: 1px solid var(--color-border-strong);
        border-left: 2px solid var(--color-bronze);
        border-radius: 2px;
        pointer-events: auto;
        animation: panelReveal 0.45s var(--ease-luxury) both;
      }
      @keyframes panelReveal {
        from {
          opacity: 0;
          transform: translateY(14px);
        }
        to {
          opacity: 1;
          transform: translateY(0);
        }
      }
      .chapter-index {
        display: block;
        font-size: 0.66rem;
        letter-spacing: 0.24em;
        text-transform: uppercase;
        color: var(--color-champagne);
        margin-bottom: 0.5rem;
      }
      .chapter-card h2 {
        font-size: clamp(1.45rem, 2.3vw, 2.05rem);
        line-height: 1.12;
        color: var(--color-cream);
        margin-bottom: 0.5rem;
      }
      .chapter-card p {
        font-size: 0.88rem;
        color: var(--color-cream-muted);
        line-height: 1.65;
      }

      /* Bottom-center scroll cue on initial load */
      .hero-scroll-hint {
        position: absolute;
        left: 50%;
        bottom: 1.35rem;
        transform: translateX(-50%);
        z-index: 4;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 0.45rem;
        pointer-events: none;
      }
      .hint-line {
        width: 1px;
        height: 26px;
        background: linear-gradient(180deg, rgba(213, 189, 150, 0), var(--color-champagne));
      }
      .hint-label {
        font-size: 0.62rem;
        letter-spacing: 0.24em;
        text-transform: uppercase;
        color: var(--color-cream-subtle);
        white-space: nowrap;
      }

      /* Right Scroll Rail */
      .cinema-rail {
        position: absolute;
        right: clamp(1rem, 3vw, 2.5rem);
        top: 50%;
        transform: translateY(-50%);
        z-index: 4;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 0.9rem;
        pointer-events: none;
      }
      .rail-track {
        width: 1px;
        height: 110px;
        background: rgba(213, 189, 150, 0.2);
        position: relative;
        overflow: hidden;
      }
      .rail-fill {
        width: 100%;
        background: var(--color-champagne);
        transition: height 0.1s linear;
      }
      .rail-steps {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
      }
      .rail-dot {
        width: 6px;
        height: 6px;
        border-radius: 50%;
        background: rgba(213, 189, 150, 0.25);
        transition: background-color 0.25s ease, transform 0.25s ease;
      }
      .rail-dot.active {
        background: var(--color-champagne);
        transform: scale(1.35);
      }
      .scroll-cue {
        writing-mode: vertical-rl;
        font-size: 0.62rem;
        letter-spacing: 0.25em;
        text-transform: uppercase;
        color: var(--color-cream-subtle);
      }

      /* ---- Shared Section Styles ---- */
      .home-section {
        padding-block: var(--section-pad-y);
        position: relative;
      }
      .section-head {
        display: flex;
        align-items: flex-end;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 1.5rem;
        margin-bottom: clamp(2.5rem, 5vw, 4rem);
      }
      .section-head .section-title {
        margin-top: 0.85rem;
      }

      /* ---- Interactive 3D Menu Showcase ---- */
      .menu-preview-section {
        background: linear-gradient(180deg, #0b0b0a 0%, #100c09 50%, #0b0b0a 100%);
        border-top: 1px solid var(--color-border);
      }
      .showcase-grid {
        display: grid;
        grid-template-columns: 1.05fr 0.95fr;
        gap: clamp(2rem, 4vw, 4rem);
        align-items: stretch;
      }
      .showcase-stage {
        min-height: 440px;
      }
      .stage-placeholder {
        width: 100%;
        height: 100%;
        min-height: 420px;
        border-radius: 4px;
        overflow: hidden;
        border: 1px solid var(--color-border);
      }
      .stage-placeholder img {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }
      .showcase-details {
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        gap: 2rem;
      }
      .product-selector {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 0.65rem;
      }
      .selector-pill {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 0.65rem;
        padding: 0.72rem 0.95rem;
        background: rgba(20, 15, 12, 0.7);
        border: 1px solid var(--color-border);
        border-radius: 2px;
        color: var(--color-cream-muted);
        font-size: 0.8rem;
        line-height: 1.3;
        cursor: pointer;
        text-align: left;
        transition: all 0.25s ease;
        min-width: 0;
      }
      .selector-pill:hover {
        border-color: var(--color-champagne);
        color: var(--color-cream);
      }
      .selector-pill.active {
        background: rgba(169, 129, 85, 0.16);
        border-color: var(--color-bronze);
        color: var(--color-cream);
      }
      .pill-price {
        font-size: 0.76rem;
        color: var(--color-champagne);
        white-space: nowrap;
      }
      .selected-meta {
        padding: 1.8rem;
        background: var(--surface-card);
        border: 1px solid var(--color-border);
        border-radius: 4px;
      }
      .meta-top {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 0.55rem;
      }
      .meta-cat {
        font-size: 0.68rem;
        letter-spacing: 0.22em;
        text-transform: uppercase;
        color: var(--color-champagne);
      }
      .meta-price {
        font-family: var(--font-display);
        font-size: 1.65rem;
        color: var(--color-champagne);
      }
      .meta-title {
        font-size: 2.15rem;
        color: var(--color-cream);
        margin-bottom: 0.75rem;
      }
      .meta-desc {
        font-size: 0.92rem;
        color: var(--color-cream-muted);
        line-height: 1.72;
        margin-bottom: 1.25rem;
      }
      .meta-notes {
        display: flex;
        flex-wrap: wrap;
        gap: 0.5rem;
        margin-bottom: 1.35rem;
      }
      .note-tag {
        padding: 0.3rem 0.75rem;
        border: 1px solid var(--color-border-strong);
        border-radius: 999px;
        font-size: 0.7rem;
        color: var(--color-champagne);
      }
      .meta-specs {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 1rem;
        padding-top: 1.15rem;
        margin-bottom: 1.4rem;
        border-top: 1px solid var(--color-border);
      }
      .spec-label {
        display: block;
        font-size: 0.64rem;
        letter-spacing: 0.18em;
        text-transform: uppercase;
        color: var(--color-cream-subtle);
      }
      .spec-val {
        font-size: 0.86rem;
        color: var(--color-cream);
      }
      .meta-actions {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 1.5rem;
      }

      /* ---- Floating 3D Beans Section ---- */
      .beans-section {
        min-height: 520px;
        display: flex;
        align-items: center;
        overflow: hidden;
        background: radial-gradient(circle at 70% 50%, rgba(80, 55, 43, 0.25), #0b0b0a 70%);
        border-top: 1px solid var(--color-border);
        border-bottom: 1px solid var(--color-border);
      }
      .beans-bg-layer {
        position: absolute;
        inset: 0;
        z-index: 1;
        opacity: 0.85;
      }
      .beans-placeholder {
        width: 100%;
        height: 100%;
      }
      .beans-overlay {
        position: relative;
        z-index: 2;
      }
      .beans-copy {
        max-width: 580px;
        padding: clamp(1.5rem, 3vw, 2.5rem);
        background: rgba(11, 11, 10, 0.86);
        border: 1px solid var(--color-border);
      }
      .beans-copy .section-title {
        margin: 0.9rem 0 1rem;
      }
      .craft-metrics {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 1.25rem;
        margin: 2rem 0;
        padding-block: 1.25rem;
        border-top: 1px solid var(--color-border);
        border-bottom: 1px solid var(--color-border);
      }
      .metric-val {
        display: block;
        font-family: var(--font-display);
        font-size: 1.85rem;
        color: var(--color-champagne);
      }
      .metric-label {
        font-size: 0.7rem;
        letter-spacing: 0.14em;
        text-transform: uppercase;
        color: var(--color-cream-subtle);
      }

      /* ---- Atmosphere ---- */
      .atmosphere-placeholder {
        height: 420px;
        display: flex;
        align-items: center;
        justify-content: center;
        border: 1px solid var(--color-border);
        color: var(--color-champagne);
        font-size: 0.85rem;
        letter-spacing: 0.18em;
        text-transform: uppercase;
      }

      /* ---- Final CTA ---- */
      .cta-section {
        background: radial-gradient(circle at 50% 50%, rgba(169, 129, 85, 0.14), #0b0b0a 70%);
        border-top: 1px solid var(--color-border);
      }
      .cta-inner {
        text-align: center;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 1.25rem;
      }
      .cta-buttons {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        gap: 1rem;
        margin-top: 0.8rem;
      }

      @media (max-width: 1024px) {
        .cinema-content {
          grid-template-columns: minmax(0, 1fr);
          align-items: end;
          padding-bottom: clamp(3.2rem, 7vh, 5rem);
        }
        .cinema-vignette {
          background: linear-gradient(
            180deg,
            rgba(11, 11, 10, 0.62) 0%,
            rgba(11, 11, 10, 0.14) 36%,
            rgba(11, 11, 10, 0.78) 70%,
            rgba(11, 11, 10, 0.96) 100%
          );
        }
        .hero-copy {
          max-width: 540px;
        }
        .chapter-card {
          max-width: 520px;
        }
        .showcase-grid {
          grid-template-columns: 1fr;
        }
        .cinema-rail {
          display: none;
        }
      }
      @media (max-width: 640px) {
        .cinema-section {
          height: 240vh;
        }
        .cinema-sticky {
          min-height: 540px;
        }
        .hero-ctas {
          flex-direction: column;
          align-items: stretch;
        }
        .hero-ctas .btn {
          width: 100%;
        }
        .hero-scroll-hint {
          display: none;
        }
        .product-selector {
          grid-template-columns: 1fr;
        }
        .craft-metrics {
          grid-template-columns: 1fr;
        }
        .meta-specs {
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 0.75rem;
        }
        .showcase-stage {
          min-height: 320px;
        }
      }
    `,
  ],
})
export class HomeComponent implements OnInit, AfterViewInit {
  @ViewChild('cinemaSection') cinemaSection?: ElementRef<HTMLElement>;

  private readonly seo = inject(SeoService);

  readonly brand = BRAND_CONFIG;
  readonly featuredProducts = MENU_PRODUCTS.filter((p) => p.featured);
  readonly teaserGallery = GALLERY_ITEMS.slice(0, 6);

  readonly scrollProgress = signal(0);
  readonly selectedProduct = signal<MenuProduct>(this.featuredProducts[0]);

  /**
   * Strict non-overlapping state gates:
   * - Initial Hero Intro: 0.00 <= progress < 0.16
   * - Clean Breathing Gap: 0.16 <= progress < 0.22 (prevents any overlap/flashing)
   * - Storytelling Scenes 01–04: 0.22 <= progress <= 1.00
   */
  readonly showHeroIntro = computed(() => this.scrollProgress() < 0.18);
  readonly showScenePanel = computed(() => this.scrollProgress() >= 0.22);
  readonly heroOpacity = computed(() => {
    const p = this.scrollProgress();
    if (p <= 0.08) return 1;
    return Math.max(0, 1 - (p - 0.08) / 0.1);
  });

  readonly chapters: StoryChapter[] = [
    {
      index: '01',
      label: 'The Coffee Cup',
      title: 'Sculpted in Matte Stoneware',
      copy: 'Thrown ceramic forms glazed to retain heat and concentrate every volatile aromatic note.',
      range: [0.22, 0.42],
    },
    {
      index: '02',
      label: 'The Coffee Beans',
      title: 'High-Altitude Origin',
      copy: 'Slow-roasted Arabica beans orbiting in depth—caramelized sugars meeting deep dark cacao.',
      range: [0.42, 0.62],
    },
    {
      index: '03',
      label: 'The Brewing Process',
      title: 'Precision Golden Extraction',
      copy: 'Nine bars of pressure at 93°C coaxing dense, tiger-striped crema into a pre-warmed vessel.',
      range: [0.62, 0.82],
    },
    {
      index: '04',
      label: 'The Coffee Experience',
      title: 'Warm Shadows & Stillness',
      copy: 'An architectural refuge of walnut, antique bronze, and unhurried morning rituals crafted to linger.',
      range: [0.82, 1.01],
    },
  ];

  readonly activeChapter = computed(() => {
    const p = this.scrollProgress();
    return (
      this.chapters.find((c) => p >= c.range[0] && p < c.range[1]) ??
      this.chapters[this.chapters.length - 1]
    );
  });

  ngOnInit(): void {
    this.seo.updatePageMeta({
      title: 'Luxury Specialty Coffee & 3D Experience',
      description: BRAND_CONFIG.seo.defaultDescription,
      ogImage: BRAND_CONFIG.seo.ogImage,
    });
  }

  ngAfterViewInit(): void {
    this.updateScrollProgress();
  }

  @HostListener('window:scroll')
  onScroll(): void {
    this.updateScrollProgress();
  }

  @HostListener('window:resize')
  onResize(): void {
    this.updateScrollProgress();
  }

  selectProduct(product: MenuProduct): void {
    this.selectedProduct.set(product);
  }

  private updateScrollProgress(): void {
    const el = this.cinemaSection?.nativeElement;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
    const raw = -rect.top / scrollable;
    this.scrollProgress.set(Math.max(0, Math.min(1, raw)));
  }
}
