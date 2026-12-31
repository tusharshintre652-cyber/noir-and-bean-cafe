import { Injectable } from '@angular/core';
import { BRAND_CONFIG } from '../config/brand.config';

export type BookingStatus = 'demo' | 'confirmed' | 'error';

export interface ReservationRequest {
  name: string;
  email: string;
  countryCode: string;
  phone: string;
  date: string;
  time: string;
  guests: string;
  occasion?: string;
  specialRequests?: string;
  accessibility?: string;
}

export interface ReservationResult {
  status: BookingStatus;
  message: string;
  confirmationReference?: string;
  summary?: ReservationRequest;
}

export const RESERVATION_CONFIG = {
  advanceBookingDays: 60,
  countryCodes: [
    { code: '+91', label: 'India (+91)' },
    { code: '+1', label: 'US / Canada (+1)' },
    { code: '+44', label: 'UK (+44)' },
    { code: '+61', label: 'Australia (+61)' },
    { code: '+65', label: 'Singapore (+65)' },
    { code: '+971', label: 'UAE (+971)' },
  ],
  timeSlots: [
    '09:00 AM',
    '10:00 AM',
    '11:00 AM',
    '12:00 PM',
    '01:00 PM',
    '03:00 PM',
    '05:00 PM',
    '06:00 PM',
    '07:00 PM',
  ],
  guestOptions: ['1 Guest', '2 Guests', '3 Guests', '4 Guests', '5 Guests', '6 Guests', '7+ Group Enquiry'],
  occasions: [
    'Casual Coffee',
    'Birthday',
    'Anniversary',
    'Business Meeting',
    'Private Celebration',
    'Other',
  ],
};

/**
 * Integration-ready Reservation service prepared for future FastAPI / REST backends.
 * When `BRAND_CONFIG.integrations.reservationEndpoint` is empty, operates honestly in
 * DEMO MODE — never claiming a table is booked or generating fake confirmation numbers.
 */
@Injectable({ providedIn: 'root' })
export class ReservationService {
  readonly isConfigured = Boolean(BRAND_CONFIG.integrations.reservationEndpoint.trim());

  async checkAvailability(_date: string, _time: string, _guests: string): Promise<'unknown' | 'available' | 'full'> {
    if (!this.isConfigured) {
      return 'unknown';
    }
    return 'available';
  }

  async submitReservation(payload: ReservationRequest): Promise<ReservationResult> {
    const endpoint = BRAND_CONFIG.integrations.reservationEndpoint.trim();

    if (!endpoint) {
      return {
        status: 'demo',
        message:
          'No live booking backend is connected. This enquiry has been validated locally and was NOT booked or stored.',
        summary: payload,
      };
    }

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        return {
          status: 'error',
          message: `Unable to submit reservation right now (HTTP ${response.status}). Please contact us directly.`,
        };
      }

      const data = (await response.json()) as { reference?: string; message?: string };
      return {
        status: 'confirmed',
        message: data.message ?? 'Your reservation request has been confirmed by the venue.',
        confirmationReference: data.reference,
        summary: payload,
      };
    } catch {
      return {
        status: 'error',
        message:
          'Network error while submitting your reservation request. Please try again or contact us directly.',
      };
    }
  }
}
