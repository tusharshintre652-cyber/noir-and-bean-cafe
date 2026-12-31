import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ART_OF_COFFEE_STEPS, BRAND_VALUES } from '../../core/data/story.data';
import { SeoService } from '../../core/services/seo.service';

@Component({
  selector: 'app-story-page',
  standalone: true,
  imports: [CommonModule, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <!-- ===== 1. STORY HERO ===== -->
    <section class="story-hero">
      <div class="container hero-grid">
        <div class="hero-copy">
          <span class="eyebrow">The Story Behind Every Cup</span>
          <h1 class="section-title">
            Some Moments Deserve to Be <em>Savoured.</em>
          </h1>
          <p class="section-subtitle">
            Coffee is more than a daily ritual. It is a moment to pause, connect and experience
            something extraordinary.
          </p>
        </div>

        <figure class="hero-media">
          <img
            src="/images/pour-over-ritual.svg"
            alt="Warm pour-over coffee ritual in dark espresso studio lighting"
            width="1440"
            height="900"
          />
        </figure>
      </div>
    </section>

    <!-- ===== 2. OUR PHILOSOPHY ===== -->
    <section class="story-section philosophy-section">
      <div class="container split-grid">
        <figure class="split-media">
          <img
            src="/images/roasting-craft.svg"
            alt="Close-up study of specialty roasted coffee beans"
            width="1440"
            height="900"
            loading="lazy"
          />
        </figure>

        <div class="split-copy">
          <span class="eyebrow">Our Philosophy</span>
          <h2 class="section-title">Created Around the Art of <em>Slowing Down.</em></h2>
          <p>
            NOIR &amp; BEAN was conceived as an unhurried alternative to hurried coffee culture.
            Instead of noise and speed, we celebrate warm amber light, tactile stoneware, and the
            quiet sensory pleasure of freshly ground beans.
          </p>
          <p>
            Every visit is designed around simple, honest craft—thoughtfully prepared coffee,
            freshly baked pastries, and a welcoming room where conversation and solitude feel
            equally at home.
          </p>
        </div>
      </div>
    </section>

    <!-- ===== 3. THE ART OF COFFEE ===== -->
    <section class="story-section art-section">
      <div class="container">
        <div class="section-header">
          <span class="eyebrow">The Art of Coffee</span>
          <h2 class="section-title">Every Cup Begins with <em>Intention.</em></h2>
        </div>

        <div class="art-list">
          @for (step of artSteps; track step.index; let i = $index) {
            <article class="art-row" [class.reversed]="i % 2 === 1">
              <figure class="art-media">
                <img
                  [src]="step.image"
                  [alt]="step.alt"
                  width="1200"
                  height="800"
                  loading="lazy"
                />
              </figure>

              <div class="art-copy">
                <span class="art-index">{{ step.index }} — {{ step.label }}</span>
                <h3>{{ step.title }}</h3>
                <p>{{ step.description }}</p>
              </div>
            </article>
          }
        </div>
      </div>
    </section>

    <!-- ===== 4. THE PEOPLE BEHIND THE EXPERIENCE ===== -->
    <section class="story-section people-section">
      <div class="container split-grid reversed">
        <figure class="split-media">
          <img
            src="/images/cafe-interior.svg"
            alt="Warm welcoming NOIR & BEAN espresso bar interior"
            width="1440"
            height="900"
            loading="lazy"
          />
        </figure>

        <div class="split-copy">
          <span class="eyebrow">Hospitality &amp; Community</span>
          <h2 class="section-title">Coffee Is Better <em>Together.</em></h2>
          <p>
            Behind every pour is genuine human care—baristas who listen to how you like your cup,
            warm welcomes at the counter, and familiar faces sharing quiet morning rituals.
          </p>
          <p>
            Whether you stop by for a focused espresso or linger over a late-afternoon conversation,
            our table is set for relaxed, memorable café moments.
          </p>
        </div>
      </div>
    </section>

    <!-- ===== 5. OUR VALUES ===== -->
    <section class="story-section values-section">
      <div class="container">
        <div class="section-header">
          <span class="eyebrow">Our Values</span>
          <h2 class="section-title">What Guides <em>Every Pour</em></h2>
        </div>

        <div class="values-grid">
          @for (val of values; track val.index) {
            <article class="value-block">
              <span class="value-idx">{{ val.index }}</span>
              <h3>{{ val.title }}</h3>
              <p>{{ val.description }}</p>
            </article>
          }
        </div>
      </div>
    </section>

    <!-- ===== 6. CLOSING CTA ===== -->
    <section class="story-section closing-section">
      <div class="container closing-inner">
        <span class="eyebrow">Visit the Atelier</span>
        <h2 class="section-title">Your Story Starts with a <em>Cup.</em></h2>
        <p class="section-subtitle">
          Step inside NOIR &amp; BEAN and discover a little more than coffee.
        </p>
        <div class="closing-actions">
          <a routerLink="/menu" class="btn btn-primary">Explore Our Menu</a>
          <a routerLink="/reservation" class="btn btn-outline">Reserve Your Table</a>
        </div>
      </div>
    </section>
  `,
  styles: [
    `
      /* ---- 1. Story Hero ---- */
      .story-hero {
        padding-top: calc(var(--nav-height) + clamp(3rem, 6vw, 5.5rem));
        padding-bottom: clamp(3.5rem, 6vw, 5.5rem);
        background:
          radial-gradient(ellipse 68% 50% at 65% 20%, rgba(169, 129, 85, 0.14), transparent 72%),
          linear-gradient(180deg, #120d0a 0%, #0b0b0a 100%);
        border-bottom: 1px solid var(--color-border);
      }
      .hero-grid {
        display: grid;
        grid-template-columns: minmax(0, 1fr) minmax(0, 1.05fr);
        gap: clamp(2rem, 4.5vw, 4.5rem);
        align-items: center;
      }
      .hero-copy {
        animation: storyReveal 0.85s var(--ease-luxury) both;
      }
      .hero-copy .section-title {
        margin: 1rem 0 1.2rem;
      }
      .hero-media,
      .split-media,
      .art-media {
        margin: 0;
        overflow: hidden;
        border: 1px solid var(--color-border-strong);
        border-radius: 3px;
        background: #0d0a08;
      }
      .hero-media img,
      .split-media img,
      .art-media img {
        display: block;
        width: 100%;
        height: auto;
        object-fit: cover;
        transition: transform 0.7s var(--ease-luxury);
      }
      .hero-media:hover img,
      .split-media:hover img,
      .art-media:hover img {
        transform: scale(1.03);
      }
      @keyframes storyReveal {
        from {
          opacity: 0;
          transform: translateY(16px);
        }
        to {
          opacity: 1;
          transform: translateY(0);
        }
      }

      /* ---- Shared Section Spacing ---- */
      .story-section {
        padding-block: var(--section-pad-y);
      }
      .section-header {
        margin-bottom: clamp(2.5rem, 5vw, 4rem);
      }
      .section-header .section-title {
        margin-top: 0.85rem;
      }

      /* ---- 2. Philosophy & 4. People Split Grids ---- */
      .split-grid {
        display: grid;
        grid-template-columns: minmax(0, 1.05fr) minmax(0, 0.95fr);
        gap: clamp(2rem, 5vw, 5rem);
        align-items: center;
      }
      .split-grid.reversed .split-media {
        order: 2;
      }
      .split-copy .section-title {
        margin: 0.9rem 0 1.35rem;
      }
      .split-copy p {
        color: var(--color-cream-muted);
        line-height: 1.8;
        font-size: 0.98rem;
        margin-bottom: 1.15rem;
        max-width: 52ch;
      }
      .split-copy p:last-child {
        margin-bottom: 0;
      }

      /* ---- 3. Art of Coffee Alternating Rows ---- */
      .art-section {
        background: linear-gradient(180deg, #0b0b0a 0%, #110c09 50%, #0b0b0a 100%);
        border-top: 1px solid var(--color-border);
        border-bottom: 1px solid var(--color-border);
      }
      .art-list {
        display: flex;
        flex-direction: column;
        gap: clamp(3rem, 6vw, 5.25rem);
      }
      .art-row {
        display: grid;
        grid-template-columns: minmax(0, 1.08fr) minmax(0, 0.92fr);
        gap: clamp(2rem, 4.5vw, 4.5rem);
        align-items: center;
      }
      .art-row.reversed .art-media {
        order: 2;
      }
      .art-index {
        display: block;
        font-size: 0.7rem;
        letter-spacing: 0.24em;
        text-transform: uppercase;
        color: var(--color-champagne);
        margin-bottom: 0.75rem;
      }
      .art-copy h3 {
        font-size: clamp(1.85rem, 3vw, 2.65rem);
        color: var(--color-cream);
        margin-bottom: 0.9rem;
      }
      .art-copy p {
        font-size: 0.96rem;
        color: var(--color-cream-muted);
        line-height: 1.78;
        max-width: 48ch;
      }

      /* ---- 4. People ---- */
      .people-section {
        background: #0b0b0a;
      }

      /* ---- 5. Our Values ---- */
      .values-section {
        background: linear-gradient(180deg, #0b0b0a 0%, #120d0a 100%);
        border-top: 1px solid var(--color-border);
      }
      .values-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 1.5rem;
      }
      .value-block {
        padding: clamp(1.75rem, 3vw, 2.4rem);
        background: var(--surface-card);
        border: 1px solid var(--color-border);
        border-left: 2px solid rgba(169, 129, 85, 0.45);
        border-radius: 2px;
        transition: border-color 0.3s ease, transform 0.3s var(--ease-luxury);
      }
      .value-block:hover {
        border-color: var(--color-bronze);
        transform: translateY(-3px);
      }
      .value-idx {
        display: block;
        font-family: var(--font-display);
        font-size: 1.9rem;
        color: var(--color-champagne);
        margin-bottom: 0.85rem;
      }
      .value-block h3 {
        font-size: 1.65rem;
        color: var(--color-cream);
        margin-bottom: 0.65rem;
      }
      .value-block p {
        font-size: 0.9rem;
        color: var(--color-cream-muted);
        line-height: 1.72;
      }

      /* ---- 6. Closing Section ---- */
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

      @media (max-width: 980px) {
        .hero-grid,
        .split-grid,
        .art-row {
          grid-template-columns: 1fr;
        }
        .split-grid.reversed .split-media,
        .art-row.reversed .art-media {
          order: 0;
        }
      }
      @media (max-width: 640px) {
        .values-grid {
          grid-template-columns: 1fr;
        }
        .closing-actions {
          flex-direction: column;
          width: 100%;
          max-width: 320px;
        }
        .closing-actions .btn {
          width: 100%;
        }
      }
    `,
  ],
})
export class StoryPageComponent implements OnInit {
  private readonly seo = inject(SeoService);
  readonly artSteps = ART_OF_COFFEE_STEPS;
  readonly values = BRAND_VALUES;

  ngOnInit(): void {
    this.seo.updatePageMeta({
      title: 'Our Story — The Story Behind Every Cup',
      description:
        'Coffee is more than a daily ritual. Discover the philosophy, craft, hospitality, and atmosphere behind NOIR & BEAN.',
    });
  }
}
