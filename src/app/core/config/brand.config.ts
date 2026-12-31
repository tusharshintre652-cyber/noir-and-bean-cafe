/**
 * Centralized brand configuration for commercial resale customization.
 * Edit this single file to rebrand business details, hours, currency,
 * hero copy, social links, and backend API integration endpoints.
 */

export interface BrandConfig {
  name: string;
  tagline: string;
  heroEyebrow: string;
  heroHeadlineLine1: string;
  heroHeadlineLine2: string;
  heroDescription: string;
  currencySymbol: string;
  currencyCode: string;
  contact: {
    email: string;
    phone: string;
    addressLine1: string;
    addressLine2: string;
    cityPostal: string;
    country: string;
    coordinates: { lat: number; lng: number };
  };
  hours: Array<{ days: string; time: string }>;
  social: Array<{ label: string; url: string; handle: string }>;
  integrations: {
    /**
     * Leave empty in template mode. When connected to a live API,
     * the UI will transmit forms directly to these endpoints.
     */
    reservationEndpoint: string;
    contactEndpoint: string;
    newsletterEndpoint: string;
  };
  assets: {
    heroFallbackImage: string;
    /** Optional path to a custom GLB/GLTF espresso cup model (e.g. '/models/cup.glb') */
    customCupModelUrl: string | null;
    /** Optional path to a custom GLB/GLTF cafe interior model */
    customInteriorModelUrl: string | null;
  };
  seo: {
    siteUrl: string;
    defaultTitle: string;
    defaultDescription: string;
    ogImage: string;
  };
}

export const BRAND_CONFIG: BrandConfig = {
  name: 'NOIR & BEAN',
  tagline: 'More Than Coffee. An Entire Experience.',
  heroEyebrow: 'Specialty Coffee House · Est. 2019',
  heroHeadlineLine1: 'MORE THAN COFFEE.',
  heroHeadlineLine2: 'AN ENTIRE EXPERIENCE.',
  heroDescription:
    'Discover thoughtfully crafted coffee, exquisite flavours, and moments worth slowing down for.',
  currencySymbol: '₹',
  currencyCode: 'INR',
  contact: {
    email: 'concierge@noirandbean.example',
    phone: '+91 22 4000 8820',
    addressLine1: '18 Kala Ghoda Atelier Lane',
    addressLine2: 'Heritage Arts Quarter, Fort',
    cityPostal: 'Mumbai 400001',
    country: 'India',
    coordinates: { lat: 18.9281, lng: 72.8321 },
  },
  hours: [
    { days: 'Monday – Friday', time: '07:30 – 22:30' },
    { days: 'Saturday', time: '08:30 – 23:30' },
    { days: 'Sunday', time: '09:00 – 22:00' },
  ],
  social: [
    { label: 'Instagram', url: 'https://instagram.com', handle: '@noirandbean' },
    { label: 'Journal', url: 'https://example.com', handle: 'Read Notes' },
    { label: 'Spotify', url: 'https://spotify.com', handle: 'Atelier Sessions' },
  ],
  integrations: {
    reservationEndpoint: '',
    contactEndpoint: '',
    newsletterEndpoint: '',
  },
  assets: {
    heroFallbackImage: '/images/hero-fallback.svg',
    customCupModelUrl: null,
    customInteriorModelUrl: null,
  },
  seo: {
    siteUrl: 'https://noirandbean.example',
    defaultTitle: 'NOIR & BEAN — Luxury Specialty Coffee & Immersive 3D Experience',
    defaultDescription:
      'Discover thoughtfully crafted single-origin espresso, artisanal viennoiserie, and warm architectural hospitality at NOIR & BEAN.',
    ogImage: '/images/hero-fallback.svg',
  },
};
