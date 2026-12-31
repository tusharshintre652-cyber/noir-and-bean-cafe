# Commercial Resale Customization Guide

## 1. Rebrand the Entire Website

Open `src/app/core/config/brand.config.ts` and edit:
- `name`, `tagline`, hero eyebrow, headlines, and description
- `currencySymbol` and `currencyCode` (default `₹` / `INR`)
- `contact` address, phone, email, and coordinates
- `hours` and `social` links
- `seo` defaults

## 2. Update Menu Items & INR Pricing

Edit `src/app/core/data/menu.data.ts`. Each product defines:
- `name`, `category`, `priceInr`, `shortDescription`, `description`
- `notes`, `origin`, `roast`, `volume`, `featured`
- `image`: path to client photograph in `public/images/`
- `showcase`: configures the interactive 3D vessel type (`latte`, `cappuccino`, `espresso`, `mocha`, `cold-brew`, `flat-white`, `pastry`), liquid color, foam color, cup color, and accent lighting.

## 3. Replace Gallery Photography

Edit `src/app/core/data/gallery.data.ts` and drop high-resolution WebP/JPEG/PNG photographs into `public/images/`.

## 4. Connect Backend Endpoints

In template mode, reservation, contact, and newsletter forms perform full client-side validation and transparently disclose that submissions are not stored until connected to a backend API.

To wire live storage:
1. Populate `integrations.reservationEndpoint`, `integrations.contactEndpoint`, and `integrations.newsletterEndpoint` in `src/app/core/config/brand.config.ts`.
2. Add Angular `provideHttpClient()` in `src/app/app.config.ts`.
3. Submit form payloads via `HttpClient.post(...)` inside:
   - `src/app/features/reservation/reservation.ts`
   - `src/app/features/contact/contact.ts`
   - `src/app/shared/components/footer/footer.ts`

## 5. Deployment

Run `npm run build` and deploy the contents of `dist/noir-and-bean/browser/` to any static host (Vercel, Netlify, Cloudflare Pages, S3 + CloudFront, or Nginx) configured with SPA fallback to `index.html`.
