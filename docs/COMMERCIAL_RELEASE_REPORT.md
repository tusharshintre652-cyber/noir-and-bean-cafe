# NOIR & BEAN — Commercial Release & QA Report

## A. Page-by-Page Status Matrix

| Area | Route / Component | Build Status | Edge Screenshot Verified | Runtime Mode |
| --- | --- | --- | --- | --- |
| Homepage + 3D Coffee Hero | `/` (`HomeComponent`, `CoffeeHero3dComponent`) | Passing | Yes (`edge-home-barista.png`, `edge-cachefix-home.png`) | Working & tested |
| 3D Ash-Stone Brick Navbar | Shared (`HeaderComponent`, `BrickNav3dComponent`) | Passing | Yes (visible across all Edge captures) | Working & tested |
| The Noir Barista Alcove | Shared (`NoirBaristaComponent`, `NoirBaristaService`) | Passing | Trigger verified; GLB HTTP `200 OK` (`1,654,752` bytes) | Static GLB pose; open panel needs manual click check |
| Menu Page (21 items, 8 filters, search) | `/menu` (`MenuPageComponent`) | Passing | Yes (`edge-menu-fixed.png`) | Working & tested (demo INR prices) |
| Our Story Page | `/story` (`StoryPageComponent`) | Passing | Yes (`edge-story.png`) | Working & tested (no invented dates/awards) |
| Experience Page (Prompt 21B shot list) | `/experience` (`ExperiencePageComponent`) | Passing | Yes (`edge-experience-21b-fixed.png`) | Working & tested |
| Gallery Page (18 unique items, masonry, lightbox) | `/gallery` (`GalleryPageComponent`) | Passing | Yes (`edge-gallery-desktop.png`) | Working & tested |
| Reservation Page | `/reservation` (`ReservationPageComponent`, `ReservationService`) | Passing | Yes (`edge-reservation.png`) | Demo mode (requires backend API) |
| Contact Page | `/contact` (`ContactPageComponent`, `ContactService`) | Passing | Yes (`edge-contact.png`) | Demo mode (requires backend API) |
| 404 Error Page | `**` (`NotFoundComponent`) | Passing | Yes (`edge-404.png`) | Working & tested |

## B. Known Limitations & Remaining External Work
1. **Photorealistic Raster Photography & Video**:
   - The image-generation service returned `HTTP 503` capacity errors during asset generation, and no licensed raster `.webp`/`.avif` photographs or `.mp4` café loops were supplied locally.
   - All 25 images in `public/images/` are valid, watermark-free, original local **editorial SVG plates** (bare `&` XML characters were escaped to `&amp;` so strict parsers render cleanly). Replace 1:1 with licensed client photography before live commercial launch.
2. **Backend Integrations (Required for Live Venues)**:
   - `ContactService` (`integrations.contactEndpoint`) — connect FastAPI/REST email service.
   - `ReservationService` (`integrations.reservationEndpoint`) — connect availability check, booking persistence, and confirmation reference generator.
   - Footer Newsletter (`integrations.newsletterEndpoint`) — connect mailing list API.
   - Never expose email/API secrets in frontend source code.
3. **Commercial Licensing Verification**:
   - Procedural Three.js models (`CoffeeGeometryService`, `BrickNav3dComponent`) and local SVG plates are 100% original project code.
   - **`public/models/noir-barista.glb`**: supplied by the project owner; verify explicit commercial redistribution permission before including it in a downloadable resale ZIP.
   - Open-source packages: Angular (MIT), Three.js (MIT), GSAP (Standard No-Charge/Commercial), Google Fonts Cormorant Garamond & Inter (SIL OFL 1.1).

## C. Commercial Resale Package Exclusions
When zipping `D:\CAFE` for redistribution, **exclude**:
- `node_modules/`
- `.angular/cache/`
- `dist/` (rebuild cleanly with `npm run build` or ship separately)
- Temporary Edge browser profiles / debug logs
- Any `.glb` model whose license does not explicitly permit template redistribution
