import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import {
  COFFEE_RITUAL_SHOTS,
  FOOD_EXPERIENCE_SHOTS,
  SPACE_SHOTS,
} from '../../core/data/experience.data';
import { GALLERY_ITEMS } from '../../core/data/gallery.data';
import { SeoService } from '../../core/services/seo.service';
import { InteractiveGalleryComponent } from '../../shared/components/interactive-gallery/interactive-gallery';

@Component({
  selector: 'app-experience-page',
  standalone: true,
  imports: [CommonModule, RouterLink, InteractiveGalleryComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <!-- ===== 1. CINEMATIC ESTABLISHING HERO ===== -->
    <section class="exp-hero">
      <div class="exp-hero-bg">
        <img
          src="/images/cafe-interior.svg"
          alt="Wide establishing view of the NOIR & BEAN coffee bar interior"
          width="1440"
          height="900"
        />
        <div class="exp-hero-scrim" aria-hidden="true"></div>
      </div>

      <div class="container exp-hero-content">
        <div class="exp-hero-inner">
          <span class="eyebrow">Step Inside Noir &amp; Bean</span>
          <h1 class="section-title">
            An Experience<br />
            <em>Beyond the Ordinary.</em>
          </h1>
          <p class="section-subtitle">
            Where exceptional coffee, thoughtfully crafted flavours and beautiful surroundings come
            together.
          </p>
          <div class="hero-ctas">
            <a href="#the-space" class="btn btn-primary" (click)="scrollToSpace($event)">
              Explore the Experience
            </a>
            <a routerLink="/reservation" class="btn btn-outline">Reserve Your Table</a>
          </div>
          <div class="hero-scroll-cue" aria-hidden="true">
            <span class="cue-line"></span>
            <span class="cue-label">Scroll to explore</span>
          </div>
        </div>
      </div>
    </section>

    <!-- ===== 2. THE SPACE — ARCHITECTURAL STORYTELLING ===== -->
    <section id="the-space" class="exp-section space-section">
      <div class="container">
        <div class="section-header">
          <div>
            <span class="eyebrow">The Space</span>
            <h2 class="section-title">Designed to Make <em>You Stay.</em></h2>
          </div>
        </div>

        <div class="space-grid">
          @for (shot of spaceShots; track shot.code; let idx = $index) {
            <article class="shot-card" [class.shot-wide]="idx === 0">
              <figure class="shot-media">
                <img
                  [src]="shot.image"
                  [alt]="shot.alt"
                  width="1200"
                  height="800"
                  loading="lazy"
                />
              </figure>
              <div class="shot-body">
                <span class="shot-code">{{ shot.label }}</span>
                <h3>{{ shot.title }}</h3>
                <p>{{ shot.description }}</p>
              </div>
            </article>
          }
        </div>
      </div>
    </section>

    <!-- ===== 3. THE COFFEE RITUAL — MACRO CINEMATOGRAPHY ===== -->
    <section class="exp-section ritual-section">
      <div class="container">
        <div class="section-header">
          <div>
            <span class="eyebrow">The Coffee Ritual</span>
            <h2 class="section-title">Every Great Cup Begins <em>with Craft.</em></h2>
          </div>
        </div>

        <div class="ritual-list">
          @for (shot of ritualShots; track shot.code; let i = $index) {
            <article class="ritual-row" [class.reversed]="i % 2 === 1">
              <figure class="ritual-media">
                <img
                  [src]="shot.image"
                  [alt]="shot.alt"
                  width="1200"
                  height="800"
                  loading="lazy"
                />
              </figure>
              <div class="ritual-copy">
                <span class="shot-code">{{ shot.label }}</span>
                <h3>{{ shot.title }}</h3>
                <p>{{ shot.description }}</p>
              </div>
            </article>
          }
        </div>
      </div>
    </section>

    <!-- ===== 4. THE FOOD EXPERIENCE ===== -->
    <section class="exp-section food-section">
      <div class="container">
        <div class="section-header">
          <div>
            <span class="eyebrow">The Food Experience</span>
            <h2 class="section-title">Crafted for the Moments <em>in Between.</em></h2>
          </div>
        </div>

        <div class="food-grid">
          @for (item of foodShots; track item.code) {
            <article class="food-card" [class.food-duo]="!!item.secondaryImage">
              <div class="food-media" [class.duo]="!!item.secondaryImage">
                <img
                  [src]="item.image"
                  [alt]="item.alt"
                  width="600"
                  height="400"
                  loading="lazy"
                />
                @if (item.secondaryImage) {
                  <img
                    [src]="item.secondaryImage"
                    [alt]="item.secondaryAlt || item.title"
                    width="600"
                    height="400"
                    loading="lazy"
                  />
                }
              </div>
              <div class="food-body">
                <span class="shot-code">{{ item.label }}</span>
                <h3>{{ item.title }}</h3>
                <p>{{ item.description }}</p>
                <a routerLink="/menu" class="btn btn-ghost">Explore on Menu</a>
              </div>
            </article>
          }
        </div>
      </div>
    </section>

    <!-- ===== 5. HUMAN EXPERIENCE ===== -->
    <section class="exp-section human-section">
      <div class="container human-grid">
        <div class="human-copy">
          <span class="eyebrow">Hospitality</span>
          <h2 class="section-title">It’s the People Who Make <em>It Special.</em></h2>
          <p class="section-subtitle">
            Quiet attention at the bar, a thoughtful welcome, and space to share unhurried
            conversations over coffee. Visit the Concierge alcove in our navigation bar anytime for
            a guided introduction to the café.
          </p>
          <a routerLink="/menu" class="btn btn-primary">Explore Our Menu</a>
        </div>

        <figure class="human-visual">
          <img
            src="/images/pour-over-ritual.svg"
            alt="Thoughtful barista coffee preparation ritual"
            width="1440"
            height="900"
            loading="lazy"
          />
        </figure>
      </div>
    </section>

    <!-- ===== 6. CINEMATIC IMAGE GALLERY ===== -->
    <section class="exp-section gallery-section">
      <div class="container">
        <div class="section-header">
          <div>
            <span class="eyebrow">Cinematic Gallery</span>
            <h2 class="section-title">The Beauty Is in the <em>Details.</em></h2>
          </div>
          <a routerLink="/gallery" class="btn btn-ghost">Open Full Gallery</a>
        </div>

        <app-interactive-gallery [items]="galleryItems" [showFilters]="true" />
      </div>
    </section>

    <!-- ===== 7. FINAL CALL TO ACTION ===== -->
    <section class="exp-section closing-section">
      <div class="container closing-inner">
        <span class="eyebrow">Step Inside</span>
        <h2 class="section-title">Your Next Favourite Moment <em>Starts Here.</em></h2>
        <p class="section-subtitle">Come for the coffee. Stay for the experience.</p>
        <div class="closing-actions">
          <a routerLink="/menu" class="btn btn-primary">Explore Our Menu</a>
          <a routerLink="/reservation" class="btn btn-outline">Reserve Your Table</a>
        </div>
      </div>
    </section>
  `,
  styles: [
    `
      /* ---- 1. Establishing Hero ---- */
      .exp-hero {
        position: relative;
        min-height: 82svh;
        display: flex;
        align-items: center;
        padding-top: var(--nav-height);
        overflow: hidden;
        background: #0b0b0a;
        border-bottom: 1px solid var(--color-border);
      }
      .exp-hero-bg {
        position: absolute;
        inset: 0;
        z-index: 0;
      }
      .exp-hero-bg img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        opacity: 0.72;
      }
      .exp-hero-scrim {
        position: absolute;
        inset: 0;
        background:
          linear-gradient(90deg, rgba(11, 11, 10, 0.9) 0%, rgba(11, 11, 10, 0.5) 56%, rgba(11, 11, 10, 0.74) 100%),
          linear-gradient(180deg, rgba(11, 11, 10, 0.55) 0%, transparent 28%, #0b0b0a 100%);
      }
      .exp-hero-content {
        position: relative;
        z-index: 2;
        animation: expReveal 0.85s var(--ease-luxury) both;
      }
      .exp-hero-inner {
        max-width: 680px;
      }
      .exp-hero-inner .section-title {
        margin: 1rem 0 1.25rem;
      }
      @keyframes expReveal {
        from {
          opacity: 0;
          transform: translateY(16px);
        }
        to {
          opacity: 1;
          transform: translateY(0);
        }
      }
      .hero-ctas {
        display: flex;
        flex-wrap: wrap;
        gap: 0.9rem;
        margin-top: 2rem;
      }
      .hero-scroll-cue {
        margin-top: 2.25rem;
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

      /* ---- Shared Section Styles ---- */
      .exp-section {
        padding-block: var(--section-pad-y);
      }
      .section-header {
        display: flex;
        justify-content: space-between;
        align-items: flex-end;
        flex-wrap: wrap;
        gap: 1.5rem;
        margin-bottom: clamp(2.5rem, 5vw, 4rem);
      }
      .section-header .section-title {
        margin-top: 0.8rem;
      }
      .shot-code {
        display: block;
        font-size: 0.68rem;
        letter-spacing: 0.22em;
        text-transform: uppercase;
        color: var(--color-champagne);
        margin-bottom: 0.55rem;
      }

      /* ---- 2. The Space ---- */
      .space-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 1.75rem;
      }
      .shot-card.shot-wide {
        grid-column: span 2;
      }
      .shot-card {
        background: var(--surface-card);
        border: 1px solid var(--color-border);
        overflow: hidden;
      }
      .shot-media,
      .ritual-media,
      .human-visual {
        margin: 0;
        overflow: hidden;
        background: #0d0a08;
        border: 1px solid var(--color-border);
      }
      .shot-media {
        border: none;
        border-bottom: 1px solid var(--color-border);
      }
      .shot-media img,
      .ritual-media img,
      .human-visual img {
        display: block;
        width: 100%;
        height: auto;
        object-fit: cover;
        transition: transform 0.65s var(--ease-luxury);
      }
      .shot-card:hover .shot-media img,
      .ritual-media:hover img,
      .human-visual:hover img {
        transform: scale(1.03);
      }
      .shot-body {
        padding: 1.5rem 1.75rem;
      }
      .shot-body h3 {
        font-size: 1.55rem;
        margin-bottom: 0.55rem;
      }
      .shot-body p {
        color: var(--color-cream-muted);
        font-size: 0.92rem;
        line-height: 1.7;
      }

      /* ---- 3. The Coffee Ritual ---- */
      .ritual-section {
        background: linear-gradient(180deg, #0b0b0a 0%, #110c09 50%, #0b0b0a 100%);
        border-top: 1px solid var(--color-border);
        border-bottom: 1px solid var(--color-border);
      }
      .ritual-list {
        display: flex;
        flex-direction: column;
        gap: clamp(3rem, 6vw, 5rem);
      }
      .ritual-row {
        display: grid;
        grid-template-columns: minmax(0, 1.08fr) minmax(0, 0.92fr);
        gap: clamp(2rem, 4.5vw, 4.5rem);
        align-items: center;
      }
      .ritual-row.reversed .ritual-media {
        order: 2;
      }
      .ritual-copy h3 {
        font-size: clamp(1.85rem, 3vw, 2.55rem);
        margin-bottom: 0.85rem;
      }
      .ritual-copy p {
        color: var(--color-cream-muted);
        line-height: 1.78;
        max-width: 48ch;
      }

      /* ---- 4. Food Experience ---- */
      .food-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 1.75rem;
      }
      .food-card.food-duo {
        grid-column: span 2;
      }
      .food-card {
        background: var(--surface-card);
        border: 1px solid var(--color-border);
        overflow: hidden;
      }
      .food-media img {
        display: block;
        width: 100%;
        aspect-ratio: 3 / 2;
        object-fit: cover;
        background: #0b0b0a;
      }
      .food-media.duo {
        display: grid;
        grid-template-columns: 1fr 1fr;
        border-bottom: 1px solid var(--color-border);
      }
      .food-body {
        padding: 1.5rem 1.75rem;
      }
      .food-body h3 {
        font-size: 1.55rem;
        margin-bottom: 0.55rem;
      }
      .food-body p {
        color: var(--color-cream-muted);
        font-size: 0.92rem;
        line-height: 1.68;
        margin-bottom: 1.1rem;
      }

      /* ---- 5. Human Experience ---- */
      .human-section {
        border-top: 1px solid var(--color-border);
        background: linear-gradient(180deg, #0b0b0a 0%, #120d0a 100%);
      }
      .human-grid {
        display: grid;
        grid-template-columns: minmax(0, 0.95fr) minmax(0, 1.05fr);
        gap: clamp(2rem, 4.5vw, 4.5rem);
        align-items: center;
      }
      .human-copy .section-title {
        margin: 0.85rem 0 1.2rem;
      }
      .human-copy .section-subtitle {
        margin-bottom: 2rem;
      }

      /* ---- 6. Gallery ---- */
      .gallery-section {
        border-top: 1px solid var(--color-border);
      }

      /* ---- 7. Closing ---- */
      .closing-section {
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

      @media (max-width: 1024px) {
        .space-grid,
        .ritual-row,
        .food-grid,
        .human-grid {
          grid-template-columns: 1fr;
        }
        .shot-card.shot-wide,
        .food-card.food-duo {
          grid-column: span 1;
        }
        .ritual-row.reversed .ritual-media {
          order: 0;
        }
      }
      @media (max-width: 640px) {
        .food-media.duo {
          grid-template-columns: 1fr;
        }
        .hero-ctas,
        .closing-actions {
          flex-direction: column;
          width: 100%;
          max-width: 320px;
        }
        .hero-ctas .btn,
        .closing-actions .btn {
          width: 100%;
        }
      }
    `,
  ],
})
export class ExperiencePageComponent implements OnInit {
  private readonly seo = inject(SeoService);

  readonly spaceShots = SPACE_SHOTS;
  readonly ritualShots = COFFEE_RITUAL_SHOTS;
  readonly foodShots = FOOD_EXPERIENCE_SHOTS;
  readonly galleryItems = GALLERY_ITEMS;

  ngOnInit(): void {
    this.seo.updatePageMeta({
      title: 'The Experience — An Experience Beyond the Ordinary',
      description:
        'Where exceptional coffee, thoughtfully crafted flavours and beautiful surroundings come together.',
    });
  }

  scrollToSpace(event: Event): void {
    event.preventDefault();
    document.getElementById('the-space')?.scrollIntoView({ behavior: 'smooth' });
  }
}
