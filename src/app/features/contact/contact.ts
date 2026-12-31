import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { BRAND_CONFIG } from '../../core/config/brand.config';
import { SeoService } from '../../core/services/seo.service';
import {
  ContactEnquiry,
  ContactService,
  ContactSubmitResult,
  ENQUIRY_CATEGORIES,
  EnquiryCategory,
} from '../../core/services/contact.service';

@Component({
  selector: 'app-contact-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <!-- ===== 1. CONTACT HERO ===== -->
    <section class="con-hero">
      <div class="con-hero-bg">
        <img
          src="/images/cafe-interior.svg"
          alt="Moody luxury espresso bar interior at NOIR & BEAN"
          width="1440"
          height="900"
        />
        <div class="con-hero-scrim" aria-hidden="true"></div>
      </div>

      <div class="container con-hero-content">
        <div class="con-hero-inner">
          <span class="eyebrow">We’d Love to Hear From You</span>
          <h1 class="section-title">
            Let’s Start<br />
            <em>a Conversation.</em>
          </h1>
          <p class="section-subtitle">
            Questions, reservations or simply a love for coffee? We’d be delighted to hear from
            you.
          </p>
          <div class="hero-ctas">
            <a href="#contact-form" class="btn btn-primary" (click)="scrollTo($event, 'contact-form')">
              Contact Us
            </a>
            <a href="#find-our-cafe" class="btn btn-outline" (click)="scrollTo($event, 'find-our-cafe')">
              Find Our Café
            </a>
          </div>
          <div class="hero-scroll-cue" aria-hidden="true">
            <span class="cue-line"></span>
            <span class="cue-label">Scroll to connect</span>
          </div>
        </div>
      </div>
    </section>

    <!-- ===== 2. CONTACT INFORMATION (01–04) ===== -->
    <section class="con-section info-section">
      <div class="container">
        <div class="demo-tag-row">
          <span class="eyebrow">Direct Concierge</span>
          <span class="demo-pill">Demo Contact Details — Editable in brand.config.ts</span>
        </div>

        <div class="info-grid">
          <article class="info-block">
            <span class="info-num">01</span>
            <h2>Visit Us</h2>
            <p>{{ brand.contact.addressLine1 }}</p>
            <p>{{ brand.contact.addressLine2 }}</p>
            <p>{{ brand.contact.cityPostal }}, {{ brand.contact.country }}</p>
          </article>

          <article class="info-block">
            <span class="info-num">02</span>
            <h2>Call Us</h2>
            @if (brand.contact.phone) {
              <a [href]="'tel:' + brand.contact.phone" class="info-link">
                {{ brand.contact.phone }}
              </a>
            }
            <p class="info-hint">Sample concierge telephone number</p>
          </article>

          <article class="info-block">
            <span class="info-num">03</span>
            <h2>Write to Us</h2>
            @if (brand.contact.email) {
              <a [href]="'mailto:' + brand.contact.email" class="info-link">
                {{ brand.contact.email }}
              </a>
            }
            <p class="info-hint">Sample concierge email address</p>
          </article>

          <article class="info-block">
            <span class="info-num">04</span>
            <h2>Opening Hours</h2>
            <div class="hours-mini">
              @for (h of brand.hours; track h.days) {
                <div class="hour-row">
                  <span>{{ h.days }}</span>
                  <span>{{ h.time }}</span>
                </div>
              }
            </div>
            <p class="info-hint">Editable sample hours</p>
          </article>
        </div>
      </div>
    </section>

    <!-- ===== 3. CONTACT FORM ===== -->
    <section id="contact-form" class="con-section form-section">
      <div class="container form-layout">
        <div class="form-intro">
          <span class="eyebrow">Send an Enquiry</span>
          <h2 class="section-title">How Can We <em>Help?</em></h2>
          <p class="section-subtitle">
            Tell us a little about what you’re looking for—from menu questions and reservations to
            private gatherings and collaborations.
          </p>

          @if (!contactService.isConfigured) {
            <div class="notice-banner" style="margin-top: 1.75rem;">
              <div>
                <strong>Template Demo Mode:</strong> No backend email service is currently connected.
                Submissions are validated locally and previewed honestly without claiming delivery.
              </div>
            </div>
          }
        </div>

        <form [formGroup]="form" (ngSubmit)="onSubmit()" class="contact-form" novalidate>
          <div class="form-row">
            <div class="field" [class.has-error]="isInvalid('name')">
              <label for="c-name">Full Name *</label>
              <input
                id="c-name"
                type="text"
                formControlName="name"
                placeholder="Your full name"
                autocomplete="name"
              />
              @if (isInvalid('name')) {
                <span class="field-error">Please enter your name (at least 2 characters).</span>
              }
            </div>

            <div class="field" [class.has-error]="isInvalid('email')">
              <label for="c-email">Email Address *</label>
              <input
                id="c-email"
                type="email"
                formControlName="email"
                placeholder="you@domain.com"
                autocomplete="email"
              />
              @if (isInvalid('email')) {
                <span class="field-error">Please enter a valid email address.</span>
              }
            </div>
          </div>

          <div class="form-row">
            <div class="field" [class.has-error]="isInvalid('phone')">
              <label for="c-phone">Phone Number (Optional)</label>
              <input
                id="c-phone"
                type="tel"
                formControlName="phone"
                placeholder="+91 98000 00000"
                autocomplete="tel"
              />
              @if (isInvalid('phone')) {
                <span class="field-error">Enter a valid phone number or leave blank.</span>
              }
            </div>

            <div class="field">
              <label for="c-category">Enquiry Category *</label>
              <select id="c-category" formControlName="category">
                @for (cat of categories; track cat) {
                  <option [value]="cat">{{ cat }}</option>
                }
              </select>
            </div>
          </div>

          <div class="field" [class.has-error]="isInvalid('subject')">
            <label for="c-subject">Subject *</label>
            <input
              id="c-subject"
              type="text"
              formControlName="subject"
              placeholder="Private gathering, menu question, collaboration…"
            />
            @if (isInvalid('subject')) {
              <span class="field-error">Please include a brief subject (min 3 characters).</span>
            }
          </div>

          <div class="field" [class.has-error]="isInvalid('message')">
            <div class="label-row">
              <label for="c-message">Message *</label>
              <span class="char-count">{{ form.controls.message.value.length }} / 1200</span>
            </div>
            <textarea
              id="c-message"
              rows="5"
              formControlName="message"
              placeholder="Share how we can assist you…"
            ></textarea>
            @if (isInvalid('message')) {
              <span class="field-error">Message must be between 12 and 1200 characters.</span>
            }
          </div>

          <div class="submit-row">
            <button type="submit" class="btn btn-primary" [disabled]="submitting()">
              {{ submitting() ? 'Validating…' : 'Send Enquiry' }}
            </button>
            <span class="submit-hint">No fake delivery or tracking IDs generated in demo mode.</span>
          </div>

          @if (result(); as res) {
            <div
              class="notice-banner"
              [class.success]="res.status === 'sent'"
              [class.error]="res.status === 'error'"
              role="status"
            >
              <div>
                <strong>
                  {{
                    res.status === 'demo'
                      ? 'Demo Enquiry Preview'
                      : res.status === 'sent'
                        ? 'Enquiry Sent'
                        : 'Submission Error'
                  }}
                </strong>
                <p style="margin-top: 0.35rem;">{{ res.message }}</p>
                @if (res.preview; as p) {
                  <div class="demo-preview">
                    <span><strong>Category:</strong> {{ p.category }}</span>
                    <span><strong>Subject:</strong> {{ p.subject }}</span>
                    <span><strong>From:</strong> {{ p.name }} ({{ p.email }})</span>
                  </div>
                }
              </div>
            </div>
          }
        </form>
      </div>
    </section>

    <!-- ===== 4. FIND OUR CAFÉ ===== -->
    <section id="find-our-cafe" class="con-section location-section">
      <div class="container split-grid">
        <div class="split-copy">
          <span class="eyebrow">Find Our Café</span>
          <h2 class="section-title">We’re Closer Than <em>You Think.</em></h2>
          <p>
            Configure a verified street address and privacy-friendly map URL inside
            <code>brand.config.ts</code> when launching for a live venue. No fabricated map pins or
            invented directions are displayed in template mode.
          </p>

          <div class="map-placeholder" role="region" aria-label="Demo location placeholder">
            <span class="map-badge">Demo Location Placeholder</span>
            <p>{{ brand.contact.addressLine1 }}, {{ brand.contact.cityPostal }}</p>
            <small>Replace with verified coordinates or a map embed before commercial launch.</small>
          </div>
        </div>

        <figure class="split-media">
          <img
            src="/images/cafe-interior.svg"
            alt="NOIR & BEAN café interior entrance and counter"
            width="1440"
            height="900"
            loading="lazy"
          />
        </figure>
      </div>
    </section>

    <!-- ===== 5. ATMOSPHERE & SOCIAL ===== -->
    <section class="con-section atmosphere-section">
      <div class="container split-grid reversed">
        <div class="split-copy">
          <span class="eyebrow">The Atmosphere</span>
          <h2 class="section-title">Follow the <em>Noir Moment.</em></h2>
          <p>
            Dark walnut, warm ash stone, quiet amber lighting, and unhurried pours—connect with our
            configurable social channels below.
          </p>

          @if (brand.social.length > 0) {
            <div class="social-list">
              @for (item of brand.social; track item.label) {
                <a
                  [href]="item.url"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="social-link"
                  [attr.aria-label]="item.label + ' (' + item.handle + ')'"
                >
                  <span class="social-label">{{ item.label }}</span>
                  <span class="social-handle">{{ item.handle }} &rarr;</span>
                </a>
              }
            </div>
          }
        </div>

        <figure class="split-media">
          <img
            src="/images/roasting-craft.svg"
            alt="Freshly roasted specialty coffee beans under warm lighting"
            width="1440"
            height="900"
            loading="lazy"
          />
        </figure>
      </div>
    </section>

    <!-- ===== 6. CLOSING CTA ===== -->
    <section class="con-closing">
      <div class="container closing-inner">
        <span class="eyebrow">See You Soon</span>
        <h2 class="section-title">Until We Meet Over <em>Coffee.</em></h2>
        <p class="section-subtitle">
          Discover our menu, find your favourite flavour and make your next visit special.
        </p>
        <div class="closing-actions">
          <a routerLink="/menu" class="btn btn-primary">Explore the Menu</a>
          <a routerLink="/reservation" class="btn btn-outline">Reserve Your Table</a>
        </div>
      </div>
    </section>
  `,
  styles: [
    `
      /* ---- 1. Hero ---- */
      .con-hero {
        position: relative;
        min-height: 70svh;
        display: flex;
        align-items: center;
        padding-top: var(--nav-height);
        overflow: hidden;
        background: #0b0b0a;
        border-bottom: 1px solid var(--color-border);
      }
      .con-hero-bg {
        position: absolute;
        inset: 0;
        z-index: 0;
      }
      .con-hero-bg img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        opacity: 0.7;
      }
      .con-hero-scrim {
        position: absolute;
        inset: 0;
        background:
          linear-gradient(90deg, rgba(11, 11, 10, 0.92) 0%, rgba(11, 11, 10, 0.52) 56%, rgba(11, 11, 10, 0.76) 100%),
          linear-gradient(180deg, rgba(11, 11, 10, 0.55) 0%, transparent 28%, #0b0b0a 100%);
      }
      .con-hero-content {
        position: relative;
        z-index: 2;
        width: 100%;
        min-width: 0;
        animation: conFade 0.85s var(--ease-luxury) both;
      }
      .con-hero-inner {
        max-width: 680px;
      }
      .con-hero-inner .section-title {
        margin: 1rem 0 1.2rem;
      }
      .hero-ctas {
        display: flex;
        flex-wrap: wrap;
        gap: 0.9rem;
        margin-top: 2rem;
      }
      .hero-scroll-cue {
        margin-top: 2.2rem;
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
      @keyframes conFade {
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
      .con-section {
        padding-block: var(--section-pad-y);
      }

      /* ---- 2. Contact Info Grid ---- */
      .demo-tag-row {
        display: flex;
        justify-content: space-between;
        align-items: center;
        flex-wrap: wrap;
        gap: 1rem;
        margin-bottom: 2.5rem;
      }
      .demo-pill {
        padding: 0.3rem 0.85rem;
        border: 1px solid var(--color-border-strong);
        font-size: 0.64rem;
        letter-spacing: 0.16em;
        text-transform: uppercase;
        color: var(--color-champagne);
      }
      .info-grid {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 1.5rem;
      }
      .info-block {
        padding: 1.75rem;
        background: var(--surface-card);
        border: 1px solid var(--color-border);
        border-top: 2px solid rgba(169, 129, 85, 0.55);
      }
      .info-num {
        display: block;
        font-family: var(--font-display);
        font-size: 1.6rem;
        color: var(--color-champagne);
        margin-bottom: 0.7rem;
      }
      .info-block h2 {
        font-size: 1.5rem;
        margin-bottom: 0.75rem;
        color: var(--color-cream);
      }
      .info-block p,
      .info-link {
        font-size: 0.9rem;
        color: var(--color-cream-muted);
        line-height: 1.68;
      }
      .info-link {
        display: inline-block;
        color: var(--color-cream);
        border-bottom: 1px solid rgba(213, 189, 150, 0.35);
        padding-bottom: 0.18rem;
      }
      .info-link:hover {
        color: var(--color-champagne);
        border-color: var(--color-champagne);
      }
      .info-hint {
        margin-top: 0.65rem;
        font-size: 0.72rem !important;
        color: var(--color-cream-subtle) !important;
      }
      .hours-mini {
        display: flex;
        flex-direction: column;
        gap: 0.4rem;
      }
      .hour-row {
        display: flex;
        justify-content: space-between;
        gap: 0.75rem;
        font-size: 0.82rem;
        color: var(--color-cream-muted);
        border-bottom: 1px solid var(--color-border);
        padding-bottom: 0.35rem;
      }

      /* ---- 3. Contact Form ---- */
      .form-section {
        background: linear-gradient(180deg, #0b0b0a 0%, #120d0a 100%);
        border-top: 1px solid var(--color-border);
        border-bottom: 1px solid var(--color-border);
      }
      .form-layout {
        display: grid;
        grid-template-columns: minmax(0, 0.85fr) minmax(0, 1.15fr);
        gap: clamp(2rem, 5vw, 4.5rem);
        align-items: start;
      }
      .form-intro .section-title {
        margin: 0.85rem 0 1.2rem;
      }
      .contact-form {
        display: flex;
        flex-direction: column;
        gap: 1.35rem;
        padding: clamp(1.5rem, 3vw, 2.5rem);
        background: var(--surface-card);
        border: 1px solid var(--color-border);
        border-radius: 3px;
      }
      .form-row {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 1.25rem;
      }
      .label-row {
        display: flex;
        justify-content: space-between;
        align-items: baseline;
      }
      .char-count {
        font-size: 0.72rem;
        color: var(--color-cream-subtle);
      }
      .submit-row {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 1rem;
      }
      .submit-hint {
        font-size: 0.76rem;
        color: var(--color-cream-subtle);
      }
      .demo-preview {
        margin-top: 0.75rem;
        display: flex;
        flex-direction: column;
        gap: 0.25rem;
        font-size: 0.82rem;
        color: var(--color-cream);
      }
      .notice-banner.error {
        border-left-color: var(--color-error);
      }

      /* ---- 4 & 5. Split Sections ---- */
      .split-grid {
        display: grid;
        grid-template-columns: minmax(0, 0.95fr) minmax(0, 1.05fr);
        gap: clamp(2rem, 5vw, 4.5rem);
        align-items: center;
      }
      .split-grid.reversed .split-copy {
        order: 2;
      }
      .split-copy .section-title {
        margin: 0.85rem 0 1.2rem;
      }
      .split-copy p {
        color: var(--color-cream-muted);
        line-height: 1.78;
        margin-bottom: 1.2rem;
        max-width: 50ch;
      }
      .split-copy code {
        color: var(--color-champagne);
      }
      .split-media {
        margin: 0;
        overflow: hidden;
        border: 1px solid var(--color-border-strong);
        background: #0d0a08;
      }
      .split-media img {
        display: block;
        width: 100%;
        height: auto;
        object-fit: cover;
      }
      .map-placeholder {
        margin-top: 1.5rem;
        padding: 1.5rem;
        background: rgba(20, 15, 12, 0.75);
        border: 1px dashed var(--color-border-strong);
      }
      .map-badge {
        display: inline-block;
        font-size: 0.64rem;
        letter-spacing: 0.2em;
        text-transform: uppercase;
        color: var(--color-champagne);
        margin-bottom: 0.55rem;
      }
      .map-placeholder p {
        margin-bottom: 0.35rem;
        color: var(--color-cream);
      }
      .map-placeholder small {
        color: var(--color-cream-subtle);
      }

      .atmosphere-section {
        border-top: 1px solid var(--color-border);
      }
      .social-list {
        display: flex;
        flex-direction: column;
        gap: 0.75rem;
        margin-top: 1.25rem;
      }
      .social-link {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 0.9rem 1.2rem;
        background: rgba(20, 15, 12, 0.72);
        border: 1px solid var(--color-border);
        transition: border-color 0.25s ease;
      }
      .social-link:hover {
        border-color: var(--color-bronze);
      }
      .social-label {
        font-size: 0.74rem;
        letter-spacing: 0.2em;
        text-transform: uppercase;
        color: var(--color-champagne);
      }
      .social-handle {
        font-size: 0.88rem;
        color: var(--color-cream);
      }

      /* ---- 6. Closing ---- */
      .con-closing {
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

      @media (max-width: 1100px) {
        .info-grid {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
      }
      @media (max-width: 960px) {
        .form-layout,
        .split-grid {
          grid-template-columns: 1fr;
        }
        .split-grid.reversed .split-copy {
          order: 0;
        }
      }
      @media (max-width: 640px) {
        .info-grid,
        .form-row {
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
export class ContactPageComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly seo = inject(SeoService);
  readonly contactService = inject(ContactService);

  readonly brand = BRAND_CONFIG;
  readonly categories = ENQUIRY_CATEGORIES;

  readonly submitting = signal(false);
  readonly result = signal<ContactSubmitResult | null>(null);

  readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', [Validators.pattern(/^([+\d\s()-]{8,20})?$/)]],
    category: ['General Enquiry' as EnquiryCategory, [Validators.required]],
    subject: ['', [Validators.required, Validators.minLength(3)]],
    message: ['', [Validators.required, Validators.minLength(12), Validators.maxLength(1200)]],
  });

  ngOnInit(): void {
    this.seo.updatePageMeta({
      title: 'Contact — Let’s Start a Conversation',
      description:
        'Questions, reservations or simply a love for coffee? Reach out to NOIR & BEAN concierge.',
    });
  }

  scrollTo(event: Event, id: string): void {
    event.preventDefault();
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  }

  isInvalid(controlName: keyof typeof this.form.controls): boolean {
    const ctrl = this.form.controls[controlName];
    return ctrl.invalid && (ctrl.touched || ctrl.dirty);
  }

  async onSubmit(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.result.set(null);
      return;
    }

    const v = this.form.getRawValue();
    const payload: ContactEnquiry = {
      name: v.name.trim(),
      email: v.email.trim(),
      phone: v.phone.trim() || undefined,
      category: v.category,
      subject: v.subject.trim(),
      message: v.message.trim(),
    };

    this.submitting.set(true);
    const res = await this.contactService.submitEnquiry(payload);
    this.submitting.set(false);
    this.result.set(res);

    if (res.status === 'sent') {
      this.form.reset({ category: 'General Enquiry' });
    }
  }
}
