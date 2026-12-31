import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SeoService } from '../../core/services/seo.service';

@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="nf-section">
      <div class="container nf-inner">
        <span class="eyebrow">Error 404</span>
        <h1 class="nf-code">404</h1>
        <h2>Not All Paths Lead to Coffee.</h2>
        <p>Looks like this page has wandered off the menu.</p>
        <div class="nf-actions">
          <a routerLink="/" class="btn btn-primary">Return Home</a>
          <a routerLink="/menu" class="btn btn-outline">Explore Menu</a>
        </div>
      </div>
    </section>
  `,
  styles: [
    `
      .nf-section {
        min-height: 82vh;
        display: flex;
        align-items: center;
        justify-content: center;
        padding-top: var(--nav-height);
        background: radial-gradient(circle at 50% 45%, rgba(169, 129, 85, 0.14), #0b0b0a 70%);
      }
      .nf-inner {
        text-align: center;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 1rem;
      }
      .nf-code {
        font-family: var(--font-display);
        font-size: clamp(5rem, 16vw, 10rem);
        font-weight: 300;
        color: var(--color-champagne);
        line-height: 0.9;
      }
      h2 {
        font-size: clamp(1.8rem, 3vw, 2.5rem);
        color: var(--color-cream);
      }
      p {
        max-width: 46ch;
        color: var(--color-cream-muted);
      }
      .nf-actions {
        display: flex;
        flex-wrap: wrap;
        gap: 1rem;
        margin-top: 1rem;
      }
    `,
  ],
})
export class NotFoundComponent implements OnInit {
  private readonly seo = inject(SeoService);

  ngOnInit(): void {
    this.seo.updatePageMeta({
      title: 'Page Not Found',
      description: 'The requested page could not be found on NOIR & BEAN.',
    });
  }
}
