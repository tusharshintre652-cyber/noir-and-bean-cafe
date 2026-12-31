import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { BRAND_CONFIG } from '../../../core/config/brand.config';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <footer class="site-footer">
      <div class="container">
        <div class="footer-grid">
          <div class="footer-brand">
            <div class="footer-logo">{{ brand.name }}</div>
            <p class="footer-tagline">
              {{ brand.tagline }} Single-origin espresso, warm timber, antique bronze, and unhurried
              hospitality.
            </p>
            <div class="footer-social">
              @for (item of brand.social; track item.label) {
                <a [href]="item.url" target="_blank" rel="noopener noreferrer">
                  {{ item.label }}
                </a>
              }
            </div>
          </div>

          <div class="footer-col">
            <h3>Explore</h3>
            <ul>
              <li><a routerLink="/">Home</a></li>
              <li><a routerLink="/menu">Menu</a></li>
              <li><a routerLink="/story">Our Story</a></li>
              <li><a routerLink="/gallery">Gallery</a></li>
              <li><a routerLink="/reservation">Reservations</a></li>
              <li><a routerLink="/contact">Contact</a></li>
            </ul>
          </div>

          <div class="footer-col">
            <h3>Visit</h3>
            <p>{{ brand.contact.addressLine1 }}</p>
            <p>{{ brand.contact.addressLine2 }}</p>
            <p>{{ brand.contact.cityPostal }}, {{ brand.contact.country }}</p>
            <div class="footer-hours">
              @for (h of brand.hours; track h.days) {
                <div class="hour-row">
                  <span>{{ h.days }}</span>
                  <span>{{ h.time }}</span>
                </div>
              }
            </div>
          </div>

          <div class="footer-col">
            <h3>Private Dispatch</h3>
            <p class="newsletter-copy">
              Seasonal single-origin releases, late-night cupping evenings, and atelier notes.
            </p>
            <form class="newsletter-form" (ngSubmit)="onSubscribe()" novalidate>
              <label for="footer-email" class="sr-only">Email address</label>
              <input
                id="footer-email"
                type="email"
                name="email"
                [(ngModel)]="email"
                placeholder="you@domain.com"
                required
              />
              <button type="submit" class="btn btn-primary">Join</button>
            </form>
            @if (feedback()) {
              <p class="newsletter-note" [class.error]="feedbackError()">{{ feedback() }}</p>
            }
          </div>
        </div>

        <div class="divider-bronze"></div>

        <div class="footer-bottom">
          <span>© {{ currentYear }} {{ brand.name }}. Commercial WebGL Template.</span>
          <span>{{ brand.contact.email }} · {{ brand.contact.phone }}</span>
        </div>
      </div>
    </footer>
  `,
  styles: [
    `
      .site-footer {
        background: linear-gradient(180deg, #0b0b0a 0%, #070605 100%);
        border-top: 1px solid var(--color-border);
        padding-top: clamp(4rem, 7vw, 6rem);
        padding-bottom: 2.5rem;
      }
      .footer-grid {
        display: grid;
        grid-template-columns: 1.4fr 0.7fr 1.05fr 1.25fr;
        gap: clamp(2rem, 4vw, 3.5rem);
        margin-bottom: 3.5rem;
      }
      .footer-logo {
        font-family: var(--font-display);
        font-size: 1.7rem;
        letter-spacing: 0.24em;
        color: var(--color-cream);
        margin-bottom: 1rem;
      }
      .footer-tagline {
        color: var(--color-cream-muted);
        font-size: 0.9rem;
        line-height: 1.7;
        max-width: 34ch;
        margin-bottom: 1.4rem;
      }
      .footer-social {
        display: flex;
        gap: 1.25rem;
        font-size: 0.72rem;
        letter-spacing: 0.16em;
        text-transform: uppercase;
        color: var(--color-champagne);
      }
      .footer-social a:hover {
        color: var(--color-cream);
      }
      .footer-col h3 {
        font-family: var(--font-sans);
        font-size: 0.7rem;
        letter-spacing: 0.24em;
        text-transform: uppercase;
        color: var(--color-champagne);
        margin-bottom: 1.2rem;
      }
      .footer-col ul {
        list-style: none;
        padding: 0;
        margin: 0;
        display: flex;
        flex-direction: column;
        gap: 0.65rem;
      }
      .footer-col li a,
      .footer-col p {
        font-size: 0.88rem;
        color: var(--color-cream-muted);
        line-height: 1.65;
        transition: color 0.2s ease;
      }
      .footer-col li a:hover {
        color: var(--color-champagne);
      }
      .footer-hours {
        margin-top: 1rem;
        display: flex;
        flex-direction: column;
        gap: 0.35rem;
      }
      .hour-row {
        display: flex;
        justify-content: space-between;
        gap: 1rem;
        font-size: 0.82rem;
        color: var(--color-cream-subtle);
      }
      .newsletter-copy {
        margin-bottom: 1rem;
      }
      .newsletter-form {
        display: flex;
        gap: 0.5rem;
      }
      .newsletter-form input {
        flex: 1;
        min-width: 0;
        padding: 0.75rem 0.9rem;
        background: rgba(20, 15, 12, 0.9);
        border: 1px solid var(--color-border);
        border-radius: 2px;
        color: var(--color-cream);
        font-size: 0.86rem;
      }
      .newsletter-form .btn {
        padding: 0.75rem 1.25rem;
      }
      .newsletter-note {
        margin-top: 0.75rem;
        font-size: 0.78rem;
        color: var(--color-champagne);
        line-height: 1.5;
      }
      .newsletter-note.error {
        color: var(--color-error);
      }
      .footer-bottom {
        display: flex;
        justify-content: space-between;
        align-items: center;
        flex-wrap: wrap;
        gap: 1rem;
        margin-top: 2rem;
        font-size: 0.78rem;
        color: var(--color-cream-subtle);
      }

      @media (max-width: 1024px) {
        .footer-grid {
          grid-template-columns: repeat(2, 1fr);
        }
      }
      @media (max-width: 600px) {
        .footer-grid {
          grid-template-columns: 1fr;
        }
        .newsletter-form {
          flex-direction: column;
        }
      }
    `,
  ],
})
export class FooterComponent {
  readonly brand = BRAND_CONFIG;
  readonly currentYear = new Date().getFullYear();

  email = '';
  readonly feedback = signal('');
  readonly feedbackError = signal(false);

  onSubscribe(): void {
    const trimmed = this.email.trim();
    const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
    if (!valid) {
      this.feedbackError.set(true);
      this.feedback.set('Please enter a valid email address.');
      return;
    }

    this.feedbackError.set(false);
    if (!this.brand.integrations.newsletterEndpoint) {
      this.feedback.set(
        `Email "${trimmed}" validated in demo mode. Connect integrations.newsletterEndpoint in brand.config.ts to store live subscriptions.`,
      );
      this.email = '';
      return;
    }

    this.feedback.set('Endpoint configured — wire HTTP POST handler to complete live storage.');
    this.email = '';
  }
}
