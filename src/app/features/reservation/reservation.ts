import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { BRAND_CONFIG } from '../../core/config/brand.config';
import { SeoService } from '../../core/services/seo.service';
import {
  RESERVATION_CONFIG,
  ReservationRequest,
  ReservationResult,
  ReservationService,
} from '../../core/services/reservation.service';

@Component({
  selector: 'app-reservation-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <!-- ===== 1. RESERVATION HERO ===== -->
    <section class="res-hero">
      <div class="res-hero-bg">
        <img
          src="/images/cafe-interior.svg"
          alt="Warm inviting NOIR & BEAN espresso bar interior"
          width="1440"
          height="900"
        />
        <div class="res-hero-scrim" aria-hidden="true"></div>
      </div>

      <div class="container res-hero-content">
        <div class="res-hero-inner">
          <span class="eyebrow">Your Table Awaits</span>
          <h1 class="section-title">
            Make Time<br />
            <em>for Something Special.</em>
          </h1>
          <p class="section-subtitle">
            Beautiful coffee, thoughtful flavours and a moment worth slowing down. Your experience
            begins here.
          </p>
          <div class="hero-ctas">
            <a
              href="#reservation-form"
              class="btn btn-primary"
              (click)="scrollToForm($event)"
            >
              Reserve Your Table
            </a>
            <a routerLink="/menu" class="btn btn-outline">Discover Our Menu</a>
          </div>
          <div class="hero-scroll-cue" aria-hidden="true">
            <span class="cue-line"></span>
            <span class="cue-label">Scroll to reserve</span>
          </div>
        </div>
      </div>
    </section>

    <!-- ===== 2. RESERVATION FORM & SUPPORTING VISUALS ===== -->
    <section id="reservation-form" class="res-body">
      <div class="container res-grid">
        <div class="form-column">
          <div class="form-heading">
            <span class="eyebrow">Table Enquiry</span>
            <h2 class="section-title">Let’s Reserve <em>Your Moment.</em></h2>
            @if (!reservationService.isConfigured) {
              <div class="demo-banner">
                <strong>DEMO MODE:</strong> No live booking backend is connected. Enquiries are
                validated locally and never stored or confirmed automatically.
              </div>
            }
          </div>

          @if (result(); as res) {
            <article class="summary-card" [class.error-card]="res.status === 'error'" role="status">
              <span class="summary-badge">
                {{
                  res.status === 'demo'
                    ? 'Demo Reservation Enquiry — Not Yet Confirmed.'
                    : res.status === 'confirmed'
                      ? 'Reservation Confirmed'
                      : 'Submission Error'
                }}
              </span>

              <p class="summary-message">{{ res.message }}</p>

              @if (res.summary; as s) {
                <dl class="summary-list">
                  <div>
                    <dt>Name</dt>
                    <dd>{{ s.name }}</dd>
                  </div>
                  <div>
                    <dt>Date</dt>
                    <dd>{{ formatDate(s.date) }}</dd>
                  </div>
                  <div>
                    <dt>Time</dt>
                    <dd>{{ s.time }}</dd>
                  </div>
                  <div>
                    <dt>Guests</dt>
                    <dd>{{ s.guests }}</dd>
                  </div>
                  @if (s.occasion) {
                    <div>
                      <dt>Occasion</dt>
                      <dd>{{ s.occasion }}</dd>
                    </div>
                  }
                  @if (s.specialRequests) {
                    <div class="full-span">
                      <dt>Special Requests</dt>
                      <dd>{{ s.specialRequests }}</dd>
                    </div>
                  }
                  @if (s.accessibility) {
                    <div class="full-span">
                      <dt>Accessibility Notes</dt>
                      <dd>{{ s.accessibility }}</dd>
                    </div>
                  }
                </dl>
              }

              <div class="summary-actions">
                <button type="button" class="btn btn-primary" (click)="editDetails()">
                  Edit Details
                </button>
                <a routerLink="/contact" class="btn btn-outline">Contact Concierge</a>
              </div>
            </article>
          } @else {
            <form [formGroup]="form" (ngSubmit)="onSubmit()" class="res-form" novalidate>
              <!-- Personal Details -->
              <fieldset class="form-group">
                <legend>Personal Details</legend>

                <div class="form-row">
                  <div class="field" [class.has-error]="isInvalid('name')">
                    <label for="res-name">Full Name *</label>
                    <input
                      id="res-name"
                      type="text"
                      formControlName="name"
                      placeholder="Your full name"
                      autocomplete="name"
                    />
                    @if (isInvalid('name')) {
                      <span class="field-error">Please enter your full name (min 2 characters).</span>
                    }
                  </div>

                  <div class="field" [class.has-error]="isInvalid('email')">
                    <label for="res-email">Email Address *</label>
                    <input
                      id="res-email"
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

                <div class="form-row phone-row">
                  <div class="field">
                    <label for="res-cc">Code</label>
                    <select id="res-cc" formControlName="countryCode">
                      @for (cc of config.countryCodes; track cc.code) {
                        <option [value]="cc.code">{{ cc.label }}</option>
                      }
                    </select>
                  </div>

                  <div class="field" [class.has-error]="isInvalid('phone')">
                    <label for="res-phone">Mobile Number *</label>
                    <input
                      id="res-phone"
                      type="tel"
                      formControlName="phone"
                      placeholder="98000 00000"
                      autocomplete="tel"
                    />
                    @if (isInvalid('phone')) {
                      <span class="field-error">Enter a valid mobile number (7–15 digits).</span>
                    }
                  </div>
                </div>
              </fieldset>

              <!-- Booking Details -->
              <fieldset class="form-group">
                <legend>Booking Details</legend>

                <div class="form-row">
                  <div class="field" [class.has-error]="isInvalid('date')">
                    <label for="res-date">Reservation Date *</label>
                    <input
                      id="res-date"
                      type="date"
                      formControlName="date"
                      [min]="minDate"
                      [max]="maxDate"
                    />
                    <span class="date-preview">{{ formattedSelectedDate() }}</span>
                    @if (isInvalid('date')) {
                      <span class="field-error">Please choose a valid upcoming date.</span>
                    }
                  </div>

                  <div class="field">
                    <label for="res-occasion">Occasion (Optional)</label>
                    <select id="res-occasion" formControlName="occasion">
                      <option value="">None specified</option>
                      @for (occ of config.occasions; track occ) {
                        <option [value]="occ">{{ occ }}</option>
                      }
                    </select>
                  </div>
                </div>

                <!-- Interactive Guest Selector -->
                <div class="field">
                  <span class="group-label">Number of Guests * ({{ form.controls.guests.value }})</span>
                  <div class="chip-grid" role="radiogroup" aria-label="Number of guests">
                    @for (g of config.guestOptions; track g) {
                      <button
                        type="button"
                        role="radio"
                        class="choice-chip"
                        [attr.aria-checked]="form.controls.guests.value === g"
                        [class.active]="form.controls.guests.value === g"
                        (click)="form.controls.guests.setValue(g)"
                      >
                        {{ g }}
                      </button>
                    }
                  </div>
                  @if (form.controls.guests.value === '7+ Group Enquiry') {
                    <span class="group-note">
                      Larger group enquiries are coordinated directly with our concierge team.
                    </span>
                  }
                </div>

                <!-- Interactive Demo Time Slots -->
                <div class="field">
                  <span class="group-label">Preferred Time * (Demo Slots)</span>
                  <div class="chip-grid time-grid" role="radiogroup" aria-label="Preferred time slot">
                    @for (slot of config.timeSlots; track slot) {
                      <button
                        type="button"
                        role="radio"
                        class="choice-chip"
                        [attr.aria-checked]="form.controls.time.value === slot"
                        [class.active]="form.controls.time.value === slot"
                        (click)="form.controls.time.setValue(slot)"
                      >
                        {{ slot }}
                      </button>
                    }
                  </div>
                </div>
              </fieldset>

              <!-- Additional Information -->
              <fieldset class="form-group">
                <legend>Additional Information</legend>

                <div class="field" [class.has-error]="isInvalid('specialRequests')">
                  <div class="label-row">
                    <label for="res-requests">Special Requests (Optional)</label>
                    <span class="char-count">
                      {{ form.controls.specialRequests.value.length }} / 500
                    </span>
                  </div>
                  <textarea
                    id="res-requests"
                    rows="3"
                    formControlName="specialRequests"
                    placeholder="Seating preference, celebration note, dietary needs…"
                  ></textarea>
                  @if (isInvalid('specialRequests')) {
                    <span class="field-error">Maximum 500 characters allowed.</span>
                  }
                </div>

                <div class="field">
                  <label for="res-access">Accessibility Requirements (Optional)</label>
                  <input
                    id="res-access"
                    type="text"
                    formControlName="accessibility"
                    placeholder="Step-free seating, quiet corner, etc."
                  />
                </div>
              </fieldset>

              <div class="submit-row">
                <button type="submit" class="btn btn-primary" [disabled]="submitting()">
                  {{ submitting() ? 'Validating…' : 'Submit Reservation Enquiry' }}
                </button>
                <span class="submit-hint">
                  Demo mode — no fake confirmation number generated.
                </span>
              </div>
            </form>
          }
        </div>

        <!-- Editorial Supporting Column -->
        <aside class="res-aside">
          <figure class="aside-photo">
            <img
              src="/images/noir-signature-latte.svg"
              alt="Freshly poured NOIR & BEAN signature latte in dark stoneware"
              width="1200"
              height="800"
              loading="lazy"
            />
          </figure>

          <blockquote class="aside-quote">
            “Some moments deserve a table of their own.”
          </blockquote>

          <div class="aside-card">
            <h3>Sample Opening Hours</h3>
            <ul class="hours-list">
              @for (h of brand.hours; track h.days) {
                <li>
                  <span>{{ h.days }}</span>
                  <span>{{ h.time }}</span>
                </li>
              }
            </ul>
            <small class="hours-note">Editable sample schedule in brand.config.ts</small>
          </div>

          <div class="aside-card">
            <h3>Direct Concierge</h3>
            <p>{{ brand.contact.addressLine1 }}</p>
            <p>{{ brand.contact.cityPostal }}, {{ brand.contact.country }}</p>
            <p class="contact-line">{{ brand.contact.phone }}</p>
            <p class="contact-line">{{ brand.contact.email }}</p>
          </div>
        </aside>
      </div>
    </section>
  `,
  styles: [
    `
      /* ---- 1. Hero ---- */
      .res-hero {
        position: relative;
        min-height: 68svh;
        display: flex;
        align-items: center;
        padding-top: var(--nav-height);
        overflow: hidden;
        background: #0b0b0a;
        border-bottom: 1px solid var(--color-border);
      }
      .res-hero-bg {
        position: absolute;
        inset: 0;
        z-index: 0;
      }
      .res-hero-bg img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        opacity: 0.78;
      }
      .res-hero-scrim {
        position: absolute;
        inset: 0;
        background:
          linear-gradient(90deg, rgba(11, 11, 10, 0.86) 0%, rgba(11, 11, 10, 0.44) 56%, rgba(11, 11, 10, 0.62) 100%),
          linear-gradient(180deg, rgba(11, 11, 10, 0.48) 0%, transparent 28%, #0b0b0a 100%);
      }
      .res-hero-content {
        position: relative;
        z-index: 2;
        width: 100%;
        min-width: 0;
        animation: resFade 0.85s var(--ease-luxury) both;
      }
      .res-hero-inner {
        max-width: 680px;
      }
      .res-hero-inner .section-title {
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
      @keyframes resFade {
        from {
          opacity: 0;
          transform: translateY(16px);
        }
        to {
          opacity: 1;
          transform: translateY(0);
        }
      }

      /* ---- 2. Main Reservation Grid ---- */
      .res-body {
        padding-block: clamp(3.5rem, 6vw, 5.5rem);
      }
      .res-grid {
        display: grid;
        grid-template-columns: minmax(0, 1.38fr) minmax(0, 0.82fr);
        gap: clamp(2rem, 5vw, 4.5rem);
        align-items: start;
      }
      .form-heading {
        margin-bottom: 1.75rem;
      }
      .form-heading .section-title {
        margin: 0.8rem 0 1.1rem;
      }
      .demo-banner {
        padding: 0.9rem 1.1rem;
        background: rgba(33, 23, 17, 0.65);
        border: 1px solid var(--color-border-strong);
        border-left: 3px solid var(--color-bronze);
        font-size: 0.82rem;
        color: var(--color-cream-muted);
        line-height: 1.55;
      }

      /* Form Structure */
      .res-form {
        display: flex;
        flex-direction: column;
        gap: 1.8rem;
        padding: clamp(1.5rem, 3vw, 2.5rem);
        background: var(--surface-card);
        border: 1px solid var(--color-border);
        border-radius: 3px;
      }
      .form-group {
        border: none;
        padding: 0 0 1.5rem;
        margin: 0;
        border-bottom: 1px solid var(--color-border);
        display: flex;
        flex-direction: column;
        gap: 1.25rem;
      }
      .form-group:last-of-type {
        border-bottom: none;
        padding-bottom: 0;
      }
      .form-group legend {
        font-family: var(--font-display);
        font-size: 1.45rem;
        color: var(--color-champagne);
        margin-bottom: 0.4rem;
      }
      .form-row {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 1.2rem;
      }
      .form-row.phone-row {
        grid-template-columns: 0.72fr 1.28fr;
      }
      .date-preview {
        font-size: 0.78rem;
        color: var(--color-champagne);
      }
      .group-label {
        font-size: 0.7rem;
        letter-spacing: 0.18em;
        text-transform: uppercase;
        color: var(--color-champagne);
        font-weight: 500;
      }
      .chip-grid {
        display: flex;
        flex-wrap: wrap;
        gap: 0.55rem;
      }
      .choice-chip {
        padding: 0.56rem 0.95rem;
        background: rgba(18, 14, 11, 0.85);
        border: 1px solid var(--color-border);
        border-radius: 2px;
        color: var(--color-cream-muted);
        font-size: 0.78rem;
        cursor: pointer;
        transition: all 0.2s ease;
      }
      .choice-chip:hover {
        border-color: var(--color-champagne);
        color: var(--color-cream);
      }
      .choice-chip.active {
        background: var(--color-bronze);
        border-color: var(--color-bronze);
        color: var(--color-obsidian);
        font-weight: 600;
      }
      .group-note {
        font-size: 0.78rem;
        color: var(--color-champagne);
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

      /* Confirmation Summary Card */
      .summary-card {
        padding: clamp(1.75rem, 3vw, 2.5rem);
        background: var(--surface-card);
        border: 1px solid var(--color-border-strong);
        border-left: 3px solid var(--color-bronze);
        border-radius: 3px;
      }
      .summary-card.error-card {
        border-left-color: var(--color-error);
      }
      .summary-badge {
        display: inline-block;
        font-size: 0.68rem;
        letter-spacing: 0.2em;
        text-transform: uppercase;
        color: var(--color-champagne);
        margin-bottom: 0.75rem;
      }
      .summary-message {
        color: var(--color-cream-muted);
        font-size: 0.92rem;
        line-height: 1.65;
        margin-bottom: 1.5rem;
      }
      .summary-list {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 1rem 1.5rem;
        margin: 0 0 1.75rem;
        padding-block: 1.25rem;
        border-top: 1px solid var(--color-border);
        border-bottom: 1px solid var(--color-border);
      }
      .summary-list .full-span {
        grid-column: 1 / -1;
      }
      .summary-list dt {
        font-size: 0.64rem;
        letter-spacing: 0.18em;
        text-transform: uppercase;
        color: var(--color-cream-subtle);
      }
      .summary-list dd {
        margin: 0.25rem 0 0;
        font-size: 0.95rem;
        color: var(--color-cream);
      }
      .summary-actions {
        display: flex;
        flex-wrap: wrap;
        gap: 0.9rem;
      }

      /* Supporting Editorial Column */
      .res-aside {
        display: flex;
        flex-direction: column;
        gap: 1.5rem;
      }
      .aside-photo {
        margin: 0;
        overflow: hidden;
        border: 1px solid var(--color-border-strong);
        background: #0d0a08;
      }
      .aside-photo img {
        display: block;
        width: 100%;
        height: auto;
        object-fit: cover;
      }
      .aside-quote {
        margin: 0;
        font-family: var(--font-display);
        font-size: 1.65rem;
        font-style: italic;
        color: var(--color-champagne);
        line-height: 1.3;
        padding-left: 1.15rem;
        border-left: 2px solid var(--color-bronze);
      }
      .aside-card {
        padding: 1.65rem;
        background: rgba(20, 15, 12, 0.72);
        border: 1px solid var(--color-border);
      }
      .aside-card h3 {
        font-size: 1.4rem;
        color: var(--color-champagne);
        margin-bottom: 0.95rem;
      }
      .aside-card p {
        font-size: 0.9rem;
        color: var(--color-cream-muted);
        line-height: 1.65;
      }
      .contact-line {
        color: var(--color-cream) !important;
        margin-top: 0.45rem;
      }
      .hours-list {
        list-style: none;
        padding: 0;
        margin: 0 0 0.75rem;
        display: flex;
        flex-direction: column;
        gap: 0.55rem;
      }
      .hours-list li {
        display: flex;
        justify-content: space-between;
        font-size: 0.86rem;
        color: var(--color-cream-muted);
        border-bottom: 1px solid var(--color-border);
        padding-bottom: 0.45rem;
      }
      .hours-note {
        font-size: 0.72rem;
        color: var(--color-cream-subtle);
      }

      @media (max-width: 980px) {
        .res-grid {
          grid-template-columns: 1fr;
        }
      }
      @media (max-width: 640px) {
        .form-row,
        .form-row.phone-row,
        .summary-list {
          grid-template-columns: 1fr;
        }
        .hero-ctas,
        .summary-actions {
          flex-direction: column;
          width: 100%;
        }
        .hero-ctas .btn,
        .summary-actions .btn,
        .submit-row .btn {
          width: 100%;
        }
      }
    `,
  ],
})
export class ReservationPageComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly seo = inject(SeoService);
  readonly reservationService = inject(ReservationService);

  readonly brand = BRAND_CONFIG;
  readonly config = RESERVATION_CONFIG;

  readonly minDate = this.toIsoDate(new Date());
  readonly maxDate = this.toIsoDate(
    new Date(Date.now() + RESERVATION_CONFIG.advanceBookingDays * 86400000),
  );

  readonly submitting = signal(false);
  readonly result = signal<ReservationResult | null>(null);

  readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    countryCode: ['+91'],
    phone: ['', [Validators.required, Validators.pattern(/^[\d\s()-]{7,15}$/)]],
    date: [this.minDate, [Validators.required]],
    time: ['05:00 PM', [Validators.required]],
    guests: ['2 Guests', [Validators.required]],
    occasion: [''],
    specialRequests: ['', [Validators.maxLength(500)]],
    accessibility: [''],
  });

  readonly formattedSelectedDate = computed(() => {
    const raw = this.form.controls.date.value;
    return this.formatDate(raw);
  });

  ngOnInit(): void {
    this.seo.updatePageMeta({
      title: 'Reservations — Make Time for Something Special',
      description:
        'Plan your visit to NOIR & BEAN with our intuitive table reservation enquiry experience.',
    });
  }

  scrollToForm(event: Event): void {
    event.preventDefault();
    document.getElementById('reservation-form')?.scrollIntoView({ behavior: 'smooth' });
  }

  isInvalid(controlName: keyof typeof this.form.controls): boolean {
    const ctrl = this.form.controls[controlName];
    return ctrl.invalid && (ctrl.touched || ctrl.dirty);
  }

  formatDate(iso: string): string {
    if (!iso) return 'Select a date';
    const d = new Date(`${iso}T12:00:00`);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleDateString('en-IN', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  }

  editDetails(): void {
    this.result.set(null);
  }

  async onSubmit(): Promise<void> {
    if (this.submitting()) return;
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const v = this.form.getRawValue();
    const payload: ReservationRequest = {
      name: v.name.trim(),
      email: v.email.trim(),
      countryCode: v.countryCode,
      phone: v.phone.trim(),
      date: v.date,
      time: v.time,
      guests: v.guests,
      occasion: v.occasion || undefined,
      specialRequests: v.specialRequests.trim() || undefined,
      accessibility: v.accessibility.trim() || undefined,
    };

    this.submitting.set(true);
    const res = await this.reservationService.submitReservation(payload);
    this.submitting.set(false);
    this.result.set(res);
  }

  private toIsoDate(date: Date): string {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }
}
