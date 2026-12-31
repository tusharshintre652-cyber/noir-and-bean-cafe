import { Injectable } from '@angular/core';
import { BRAND_CONFIG } from '../config/brand.config';

export type EnquiryCategory =
  | 'General Enquiry'
  | 'Menu Enquiry'
  | 'Reservation Question'
  | 'Private Events'
  | 'Business Collaboration'
  | 'Other';

export interface ContactEnquiry {
  name: string;
  email: string;
  phone?: string;
  category: EnquiryCategory;
  subject: string;
  message: string;
}

export interface ContactSubmitResult {
  status: 'demo' | 'sent' | 'error';
  message: string;
  preview?: ContactEnquiry;
}

export const ENQUIRY_CATEGORIES: EnquiryCategory[] = [
  'General Enquiry',
  'Menu Enquiry',
  'Reservation Question',
  'Private Events',
  'Business Collaboration',
  'Other',
];

/**
 * Integration-ready Contact submission service.
 * When `BRAND_CONFIG.integrations.contactEndpoint` is empty, operates transparently
 * in demo mode without generating fake confirmation IDs or claiming delivery.
 * Ready to connect directly to a FastAPI / REST email endpoint later.
 */
@Injectable({ providedIn: 'root' })
export class ContactService {
  readonly isConfigured = Boolean(BRAND_CONFIG.integrations.contactEndpoint.trim());

  async submitEnquiry(payload: ContactEnquiry): Promise<ContactSubmitResult> {
    const endpoint = BRAND_CONFIG.integrations.contactEndpoint.trim();

    if (!endpoint) {
      return {
        status: 'demo',
        message:
          'Demo mode active: no backend email service is connected, so this enquiry was validated locally and NOT transmitted or stored.',
        preview: payload,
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
          message: `Unable to send enquiry right now (HTTP ${response.status}). Please email us directly.`,
        };
      }

      return {
        status: 'sent',
        message: 'Thank you. Your enquiry has been sent to our concierge team.',
      };
    } catch {
      return {
        status: 'error',
        message:
          'Network error while transmitting your enquiry. Please check your connection or reach out directly via email.',
      };
    }
  }
}
