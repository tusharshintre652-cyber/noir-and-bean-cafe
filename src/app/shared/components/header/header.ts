import {
  ChangeDetectionStrategy,
  Component,
  HostListener,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { BRAND_CONFIG } from '../../../core/config/brand.config';
import { BrickNav3dComponent } from '../brick-nav-3d/brick-nav-3d';
import { NoirBaristaComponent } from '../noir-barista/noir-barista.component';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, BrickNav3dComponent, NoirBaristaComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="site-header" [class.scrolled]="scrolled()" [class.menu-open]="mobileMenuOpen()">
      <!-- Layer 1: Real-time 3D Architectural Brick Masonry Structure (lazy-loaded) -->
      <div class="header-brick-layer" aria-hidden="true">
        @defer (on idle) {
          <app-brick-nav-3d />
        } @placeholder {
          <div class="brick-nav-placeholder"></div>
        }
      </div>

      <!-- Layer 2: Subtle directional readability scrim -->
      <div class="header-scrim" aria-hidden="true"></div>

      <!-- Layer 3: Interactive Horizontal Navigation -->
      <div class="container header-inner">
        <a routerLink="/" class="brand-mark" (click)="closeMenu()" aria-label="NOIR & BEAN Home">
          <span class="brand-dot" aria-hidden="true"></span>
          <span class="brand-text">{{ brand.name }}</span>
        </a>

        <nav class="desktop-nav" aria-label="Primary navigation">
          <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }">
            Home
          </a>
          <a routerLink="/menu" routerLinkActive="active">Menu</a>
          <a routerLink="/story" routerLinkActive="active">Our Story</a>
          <a routerLink="/gallery" routerLinkActive="active">Gallery</a>
          <a routerLink="/contact" routerLinkActive="active">Contact</a>
        </nav>

        <div class="header-actions">
          <a routerLink="/reservation" class="btn btn-outline btn-reserve">Reserve &rarr;</a>

          @defer (on immediate) {
            <app-noir-barista />
          }

          <button
            type="button"
            class="mobile-toggle"
            [attr.aria-expanded]="mobileMenuOpen()"
            aria-label="Toggle navigation menu"
            (click)="toggleMenu()"
          >
            <span class="bar"></span>
            <span class="bar"></span>
          </button>
        </div>
      </div>

      @if (mobileMenuOpen()) {
        <div class="mobile-drawer" role="dialog" aria-modal="true" aria-label="Mobile navigation">
          <nav class="mobile-nav">
            <a routerLink="/" (click)="closeMenu()" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }">Home</a>
            <a routerLink="/menu" (click)="closeMenu()" routerLinkActive="active">Menu</a>
            <a routerLink="/story" (click)="closeMenu()" routerLinkActive="active">Our Story</a>
            <a routerLink="/gallery" (click)="closeMenu()" routerLinkActive="active">Gallery</a>
            <a routerLink="/contact" (click)="closeMenu()" routerLinkActive="active">Contact</a>
            <a routerLink="/reservation" (click)="closeMenu()" class="btn btn-primary drawer-cta">Reserve a Table</a>
          </nav>
        </div>
      }
    </header>
  `,
  styles: [
    `
      .site-header {
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        z-index: 100;
        height: var(--nav-height);
        isolation: isolate;
        transition:
          border-color 0.35s var(--ease-smooth),
          box-shadow 0.35s var(--ease-smooth);
        border-bottom: 1px solid rgba(169, 129, 85, 0.28);
        box-shadow: 0 10px 28px rgba(0, 0, 0, 0.45);
      }
      .site-header.scrolled,
      .site-header.menu-open {
        border-bottom-color: rgba(213, 189, 150, 0.42);
        box-shadow: 0 14px 36px rgba(0, 0, 0, 0.68);
      }
      .header-brick-layer {
        position: absolute;
        inset: 0;
        z-index: 0;
        pointer-events: none;
      }
      .brick-nav-placeholder {
        width: 100%;
        height: 100%;
        background: linear-gradient(180deg, #898780 0%, #62615C 55%, #383732 100%);
      }
      .header-scrim {
        position: absolute;
        inset: 0;
        z-index: 1;
        pointer-events: none;
        background: linear-gradient(
          90deg,
          rgba(28, 28, 26, 0.42) 0%,
          rgba(32, 32, 29, 0.28) 22%,
          rgba(32, 32, 29, 0.22) 50%,
          rgba(32, 32, 29, 0.28) 78%,
          rgba(28, 28, 26, 0.42) 100%
        );
      }
      .header-inner {
        position: relative;
        z-index: 2;
        display: flex;
        align-items: center;
        justify-content: space-between;
        height: 100%;
        width: 100%;
        max-width: var(--container-max);
        margin-inline: auto;
        padding-inline: clamp(1rem, 2.8vw, 2.5rem);
        gap: clamp(0.75rem, 1.8vw, 1.75rem);
        min-width: 0;
        overflow: hidden;
        animation: navLabelsReveal 0.85s 0.22s var(--ease-luxury) both;
      }
      @keyframes navLabelsReveal {
        from {
          opacity: 0;
          transform: translateY(-6px);
        }
        to {
          opacity: 1;
          transform: translateY(0);
        }
      }
      .brand-mark {
        flex: 0 0 auto;
        display: inline-flex;
        align-items: center;
        gap: 0.65rem;
        font-family: var(--font-display);
        font-size: clamp(1.1rem, 1.4vw, 1.35rem);
        letter-spacing: clamp(0.14em, 0.2vw, 0.22em);
        color: var(--color-cream);
        white-space: nowrap;
      }
      .brand-dot {
        width: 7px;
        height: 7px;
        border-radius: 50%;
        background: var(--color-bronze);
        box-shadow: 0 0 12px rgba(169, 129, 85, 0.75);
      }
      .desktop-nav {
        flex: 1 1 auto;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: clamp(0.95rem, 1.85vw, 2.05rem);
        min-width: 0;
      }
      .desktop-nav a {
        position: relative;
        font-size: clamp(0.66rem, 0.75vw, 0.72rem);
        letter-spacing: clamp(0.12em, 0.16vw, 0.2em);
        text-transform: uppercase;
        color: var(--color-cream);
        opacity: 0.84;
        white-space: nowrap;
        transition: opacity 0.25s ease, color 0.25s ease;
        padding-block: 0.25rem;
      }
      .desktop-nav a:hover,
      .desktop-nav a.active {
        opacity: 1;
        color: var(--color-champagne);
      }
      .desktop-nav a::after {
        content: '';
        position: absolute;
        left: 0;
        right: 0;
        bottom: -2px;
        height: 1px;
        background: var(--color-champagne);
        transform: scaleX(0);
        transform-origin: center;
        transition: transform 0.3s var(--ease-luxury);
      }
      .desktop-nav a:hover,
      .desktop-nav a.active {
        color: var(--color-cream);
      }
      .desktop-nav a.active::after,
      .desktop-nav a:hover::after {
        transform: scaleX(1);
      }
      .header-actions {
        flex: 0 0 auto;
        display: flex;
        align-items: center;
        gap: 0.75rem;
      }
      .btn-reserve {
        padding: 0.56rem clamp(0.9rem, 1.2vw, 1.3rem);
        font-size: 0.68rem;
        letter-spacing: 0.16em;
        white-space: nowrap;
      }
      .mobile-toggle {
        display: none;
        flex-direction: column;
        justify-content: center;
        gap: 6px;
        width: 38px;
        height: 38px;
        background: transparent;
        border: 1px solid var(--color-border);
        border-radius: 2px;
        padding: 0 9px;
        cursor: pointer;
      }
      .mobile-toggle .bar {
        display: block;
        width: 100%;
        height: 1.5px;
        background: var(--color-cream);
        transition: transform 0.25s ease;
      }
      .mobile-drawer {
        position: fixed;
        top: var(--nav-height);
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(11, 11, 10, 0.98);
        padding: 2.5rem var(--container-pad);
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        border-top: 1px solid var(--color-border);
      }
      .mobile-nav {
        display: flex;
        flex-direction: column;
        gap: 1.4rem;
      }
      .mobile-nav a:not(.btn) {
        font-family: var(--font-display);
        font-size: 2rem;
        color: var(--color-cream-muted);
        border-bottom: 1px solid var(--color-border);
        padding-bottom: 0.7rem;
      }
      .mobile-nav a.active {
        color: var(--color-champagne);
      }
      .drawer-cta {
        margin-top: 1rem;
        width: 100%;
      }

      @media (max-width: 1024px) {
        .desktop-nav,
        .btn-reserve {
          display: none;
        }
        .mobile-toggle {
          display: flex;
        }
      }
    `,
  ],
})
export class HeaderComponent {
  readonly brand = BRAND_CONFIG;

  readonly scrolled = signal(false);
  readonly mobileMenuOpen = signal(false);

  @HostListener('window:scroll')
  onScroll(): void {
    this.scrolled.set(window.scrollY > 40);
  }

  toggleMenu(): void {
    this.mobileMenuOpen.update((v) => !v);
  }

  closeMenu(): void {
    this.mobileMenuOpen.set(false);
  }
}
