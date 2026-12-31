# NOIR & BEAN — Final Project Audit & Release Readiness Assessment

**Audit Date:** 2026-12-30
**Project Path:** `D:\CAFE`
**Audit Type:** Strictly read-only / audit-only (zero source files modified, zero assets moved/deleted, zero dependencies installed).

---

## 1. Overall Project Status

**Status: Structurally Complete, Build-Clean, Demo-Ready — Not Yet Ready for Live Commercial Resale Without Real Photography, Backend Endpoints, and GLB License Verification.**

- **Framework:** Angular 22 standalone architecture, TypeScript strict mode, SCSS, lazy-loaded routes + `@defer` 3D chunks.
- **3D Engine:** Three.js (`WebGLRenderer`, `PerspectiveCamera`, `PMREMGenerator`, `LatheGeometry`, `ExtrudeGeometry`, `TubeGeometry`, `InstancedMesh`, `GLTFLoader`).
- **Latest Verified Production Build (`npm run build`):** Passed cleanly in `12.9s`, **0 errors, 0 warnings** (`dist/noir-and-bean/browser/`, initial bundle `340.80 kB` raw / `87.90 kB` estimated transfer).
- **Security & Hygiene Scan (`src/`):** `0` hits for `backdrop-filter`, `filter: blur`, `apiKey`, `secret`, `password`, `Bearer `, `console.log(`, or hardcoded local paths (`D:\CAFE`, `C:\Users`).
- **SVG XML Validity Audit (`public/images/*.svg`):** All 25 local SVG plates verified valid XML (`0` bare unescaped `&` characters remaining).

---

## 2. Page-by-Page Completion Matrix

| # | Page / Route | Primary Files | Status | Evidence & Notes |
| --- | --- | --- | --- | --- |
| 1 | **Homepage** (`/`) | `src/app/features/home/home.ts`, `coffee-hero-3d.ts`, `product-showcase-3d.ts`, `floating-beans-3d.ts`, `cafe-atmosphere-3d.ts` | **Complete and verified** | Headless Edge capture verified (`edge-cachefix-home.png`). 3D cup, saucer, spoon, tiger crema, orbiting beans, scroll chapters (`01–04`), and typography render cleanly with no overlap. |
| 2 | **Menu** (`/menu`) | `src/app/features/menu/menu.ts`, `src/app/core/data/menu.data.ts` | **Complete and verified (Demo Data)** | Edge capture verified (`edge-menu-fixed.png`). 21 unique products, 8 functional category filters, live search, clear/empty state, demo INR pricing label, Quick View modal, and Photography / Interactive 3D toggle. Aspect ratio fixed to `3:2`. |
| 3 | **Our Story** (`/story`) | `src/app/features/story/story.ts`, `src/app/core/data/story.data.ts` | **Complete and verified** | Edge capture verified (`edge-story.png`). Zero invented founding dates, founders, or awards. |
| 4 | **Experience** (`/experience`) | `src/app/features/experience/experience.ts`, `src/app/core/data/experience.data.ts` | **Complete and verified** | Edge capture verified (`edge-experience-21b-fixed.png`). Aligned to Prompt 21B shot list. Note: not linked in top horizontal navbar by design boundary; directly navigable via `/experience`. |
| 5 | **Gallery** (`/gallery`) | `src/app/features/gallery/gallery.ts`, `src/app/core/data/gallery.data.ts` | **Complete and verified (Desktop)** | Desktop Edge capture verified (`edge-gallery-desktop.png`). 18 unique archive items, live category counts, CSS Grid masonry, keyboard-accessible lightbox. Narrow mobile (`390×844`) capture clipped by Windows headless Chromium minimum window width (~500px); defensive `min-width: 0` rules in place — **manual mobile DevTools verification recommended**. |
| 6 | **Reservation** (`/reservation`) | `src/app/features/reservation/reservation.ts`, `src/app/core/services/reservation.service.ts` | **Complete and verified (Demo Mode)** | Edge capture verified (`edge-reservation.png`). Reactive Forms, past-date prevention, 60-day advance window, guest selector, 9 demo time slots, duplicate-submit guard, honest `DEMO MODE` disclosure. Requires backend API for live bookings. |
| 7 | **Contact** (`/contact`) | `src/app/features/contact/contact.ts`, `src/app/core/services/contact.service.ts` | **Complete and verified (Demo Mode)** | Edge capture verified (`edge-contact.png`). `01–04` demo concierge cards, `tel:`/`mailto:` links, enquiry categories, char counter, honest demo preview, location placeholder (no fake map pin). Requires backend API for email delivery. |
| 8 | **404 Error** (`**`) | `src/app/features/not-found/not-found.ts` | **Complete and verified** | Edge capture verified (`edge-404.png` via `/does-not-exist`). Exact copy + Return Home / Explore Menu CTAs + shared navbar/footer. |

---

## 3. 3D Experience Audit

| 3D Feature | File | Status | Notes |
| --- | --- | --- | --- |
| Signature Espresso Hero | `coffee-hero-3d.ts`, `coffee-geometry.service.ts` | **Complete & verified** | 80-segment `LatheGeometry` stoneware cup, `TubeGeometry` handle, recessed `1024px` crema with bump map & meniscus ring, tangent-seated brass spoon, reflective stage disc with bronze inlay, `THREE.Box3` camera framing, `FogExp2`, steam wisps, orbiting `InstancedMesh` beans. |
| 6 Distinct Coffee + 2 Pastry Models | `coffee-geometry.service.ts`, `product-showcase-3d.ts` | **Implemented & build-clean** | Separate procedural models per `product.id` (Double Espresso, Velvet Cappuccino, Noir Signature Latte, Dark Mocha, Brown Sugar Cold Brew w/ 65 `InstancedMesh` condensation drops & translucent layers, Vanilla Bean Flat White, Belgian Chocolate Tart, Butter Croissant). **3/4 Studio**, **Macro Surface**, and **Side Profile** camera presets. Manual interactive inspection of each individual model recommended. |
| Floating 3D Beans | `floating-beans-3d.ts` | **Implemented & build-clean** | `InstancedMesh`, off-screen `IntersectionObserver` pause, `ResizeObserver`, full disposal. |
| 3D Café Atmosphere | `cafe-atmosphere-3d.ts` | **Implemented & build-clean** | Original walnut fluted bar, dual-group espresso machine, pendants, velvet stools. |
| 3D Ash-Stone Brick Navbar | `brick-nav-3d.ts`, `header.ts` | **Complete & verified** | True `ExtrudeGeometry` bevelled stones, dedicated neutral studio PMREM env map, bright grayscale diffuse map (`#E0E0DE`) preserving exact `#898780` / `#62615C` / `#383732` hues, `#292824` mortar, restrained `#A98155` bronze rails, `@defer (on idle)` lazy loading, zero overflow across desktop screenshots. |
| The Noir Barista GLB | `noir-barista.component.*`, `noir-barista.service.ts` | **Implemented; open panel unverified** | `public/models/noir-barista.glb` exists (`1,654,752` bytes) and serves `HTTP 200 OK` (`model/gltf-binary`). Dedicated parent `THREE.Group` + `Box3` framing + static pose preserved (zero fake blinking/body motion). Closed navbar trigger (`CONCIERGE`) verified in Edge; **manual click to inspect open 3D character lighting/orientation required**. |
| Lifecycle & Memory Cleanup | `three-scene.service.ts` + all 3D components | **Verified in code** | Render loops run outside `NgZone`, pause on off-screen / `visibilitychange`, handle `webglcontextlost`, and recursively dispose geometries, materials, textures, and renderers on `ngOnDestroy`. |

---

## 4. Functional Feature Status

| Feature | Classification |
| --- | --- |
| Angular Router navigation & active link underlines | **Working and tested** |
| Menu category filters (8) + live search + Quick View modal | **Working and tested** |
| Gallery category filters (6 w/ live counts) + lightbox + keyboard nav | **Working and tested** |
| 404 wildcard routing | **Working and tested** |
| Contact form validation & enquiry preview | **Demo only (no backend email service)** |
| Reservation form validation, date bounds, slots, summary | **Demo only (no backend booking DB)** |
| Footer newsletter validation | **Demo only (no mailing list API)** |
| Social links (`Instagram`, `Journal`, `Spotify`) | **Placeholder URLs in `brand.config.ts` — requires client URLs** |
| Mobile drawer navigation | **Implemented & build-clean — manual touch testing recommended on real device/DevTools** |
| Header `Experience` link | **Not linked in top navbar (accessible via `/experience`)** |

---

## 5. Technical Errors & Findings

1. **Stale Default Unit Test (`src/app/app.spec.ts`)** — **HIGH**
   - Lines 18–23 still assert `expect(compiled.querySelector('h1')?.textContent).toContain('Hello, noir-and-bean')` from the initial Angular CLI scaffold. Running `npm test` will fail until updated to test actual `App` shell components (`<app-header>`, `<router-outlet>`, `<app-footer>`).
2. **Previous Vite/Edge Cache Issue (Resolved)** — **Info**
   - Earlier `ERR_CACHE_READ_FAILURE` on `core-BPDB2tc5.js`, `from-Bq15Rkgs.js`, `three.module-B9N6gc-t.js` was caused by stale `.angular\cache\22.3.2\noir-and-bean\dev-server\vite\deps\` chunks. Resolved by clearing `.angular\cache` and restarting the dev server. Users with old Edge disk cache entries should hard-refresh (`Ctrl+Shift+R`) with DevTools **Disable cache** checked.
3. **Headless Mobile Screenshot Limitation** — **Info**
   - Windows headless Edge enforces a minimum outer window width (~500px), so `390×844` / `360×800` screenshots must be verified manually in Edge DevTools Device Mode (`F12`).

---

## 6. Missing Assets & Licensing Risks

| Asset | Current State | Risk / Action |
| --- | --- | --- |
| Food, Coffee & Interior Photography (25 files) | Valid local editorial **SVG plates** (`public/images/*.svg`) | **Commercial-safe, zero broken links**, but **not photorealistic raster photography** (image-generator returned `HTTP 503`). Replace 1:1 with licensed `.webp`/`.avif` photography before live commercial launch. |
| Café Video Loops (`.mp4` / `.webm`) | Not supplied | Optional enhancement; current hero uses live Three.js WebGL with static SVG fallback. |
| `public/models/noir-barista.glb` (`1.65 MB`) | Present & served `200 OK` | **Unverified template redistribution license.** Confirm commercial redistribution rights before bundling in a downloadable resale package. |
| Procedural Three.js Models | Original code (`CoffeeGeometryService`, `BrickNav3dComponent`) | Safe for commercial use & template resale. |
| Google Fonts (`Cormorant Garamond`, `Inter`) | Linked via CDN (`index.html`), font inlining disabled for offline build safety | SIL OFL 1.1. |

---

## 7. Backend Integrations Required (Live Launch)

Configure endpoints inside `src/app/core/config/brand.config.ts` (`integrations.*`) and avoid exposing private API keys in frontend code:
1. **`reservationEndpoint`**: Availability checks, booking creation, server-generated confirmation reference, status lookup, cancellation.
2. **`contactEndpoint`**: FastAPI / REST email dispatch with server-side validation & rate limiting.
3. **`newsletterEndpoint`**: Mailing-list subscription storage.
4. **Live Map Embed / Directions**: Supply verified coordinates/street address before enabling a Google/OSM map embed.

---

## 8. Commercial Readiness Checklist

- [x] Centralized brand configuration (`src/app/core/config/brand.config.ts`)
- [x] Editable menu, pricing (INR), story, gallery, experience data (`src/app/core/data/`)
- [x] Demo labels on Contact, Reservation, Newsletter, and Menu INR prices
- [x] Zero hardcoded secrets, API keys, local paths, or `console.log()` calls in `src/`
- [x] `README.md` + `docs/` guides (`CUSTOMIZATION_GUIDE.md`, `THREEJS_INTEGRATION.md`, `ASSETS_AND_LICENSES.md`, `BARISTA_ASSET_REQUIREMENTS.md`, `COMMERCIAL_RELEASE_REPORT.md`)
- [x] `public/robots.txt` + `public/sitemap.xml` (placeholder domain)
- [ ] Replace placeholder SVG plates with licensed photorealistic raster photography (`.webp`/`.avif`)
- [ ] Verify commercial redistribution license for `public/models/noir-barista.glb`
- [ ] Update stale `src/app/app.spec.ts` unit test
- [ ] Exclude `node_modules/`, `.angular/cache/`, `dist/`, temp browser profiles, and debug logs when creating the final resale ZIP

---

## 9. Prioritized Remaining Tasks

| Priority | Task | Exact Affected Files | Root Cause / Recommendation |
| --- | --- | --- | --- |
| **Critical** | Verify redistribution license for `noir-barista.glb` | `public/models/noir-barista.glb`, `docs/ASSETS_AND_LICENSES.md` | External model requires explicit template-redistribution license before selling a downloadable ZIP; exclude or replace if restricted. |
| **High** | Update stale scaffold unit test | `src/app/app.spec.ts` | Asserts default `'Hello, noir-and-bean'` `<h1>`. Replace with assertions for `<app-header>`, `<router-outlet>`, and `<app-footer>`. |
| **High** | Manual interactive Edge check of open Noir Barista panel | `src/app/shared/components/noir-barista/*` | Headless CLI captured closed trigger only. Click **CONCIERGE** in live Edge to verify model scale, facing direction, and lighting. |
| **High** | Manual responsive QA at `390×844` & `360×800` | All routes (via Edge DevTools `F12`) | Headless Windows Edge enforces ~500px minimum outer window width. |
| **Medium** | Replace editorial SVG plates with licensed photorealistic `.webp`/`.avif` photography | `public/images/*`, `menu.data.ts`, `gallery.data.ts`, `experience.data.ts`, `story.data.ts`, `brand.config.ts` | Image-generator service was unavailable (`HTTP 503`). Swap 1:1 with licensed client/stock photography for photorealistic commercial launch. |
| **Medium** | Connect live backend endpoints (Reservation, Contact, Newsletter) | `src/app/core/config/brand.config.ts`, `contact.service.ts`, `reservation.service.ts`, `footer.ts` | Currently demo mode only. Connect FastAPI/REST backend prior to operating a real venue. |
| **Low** | Decide whether to expose `/experience` in top navbar | `src/app/shared/components/header/header.ts` | Currently omitted to preserve approved 5-link navbar layout. |
| **Low** | Update `robots.txt` / `sitemap.xml` / `brand.config.ts` domain & social URLs | `public/robots.txt`, `public/sitemap.xml`, `src/app/core/config/brand.config.ts` | Replace `https://noirandbean.example` and placeholder contact details when deploying for a real client. |
