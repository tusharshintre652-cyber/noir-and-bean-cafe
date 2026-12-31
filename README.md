# NOIR & BEAN — Immersive 3D Specialty Coffee Website

A luxury, commercial-resale-ready Angular 22 + Three.js + WebGL website template built for specialty cafés, roasteries, and hospitality brands.

## Architecture Overview

```text
src/app/
  core/
    config/
      brand.config.ts           # Centralized brand, hours, currency, assets & API endpoints
    data/
      menu.data.ts              # Editable menu catalog & INR pricing
      gallery.data.ts           # Photographic archive metadata & categories
      story.data.ts             # Heritage timeline & craftsmanship pillars
    services/
      performance.service.ts    # WebGL detection, HIGH/MEDIUM/LOW tiering & reduced-motion
      seo.service.ts            # Dynamic route Title & Open Graph meta management
      three-scene.service.ts    # WebGLRenderer factory, studio PMREM lighting & GPU disposal
      coffee-geometry.service.ts# Procedural LatheGeometry cup, InstancedMesh beans, steam & bar interior
  shared/
    components/
      header/                   # Sticky glass navigation, mobile drawer, 3D quality switcher
      footer/                   # Brand footer, hours, newsletter validation (template mode)
      coffee-hero-3d/           # Signature full-screen 3D espresso cup + 5-scene scroll camera
      floating-beans-3d/        # InstancedMesh depth-layered roasted coffee beans
      product-showcase-3d/      # Interactive drag-to-rotate 3D menu vessel viewer
      cafe-atmosphere-3d/       # Original architectural 3D coffee bar interior
      interactive-gallery/      # Layered depth gallery grid + keyboard-accessible lightbox
  features/
    home/                       # 5-chapter cinematic scroll hero + full showcase homepage
    menu/                       # Filterable menu with interactive 3D studio stage
    story/                      # Heritage timeline & craft philosophy
    gallery/                    # Full photographic archive with filtering & lightbox
    reservation/                # Validated table reservation form (template mode disclosure)
    contact/                    # Concierge details & validated inquiry form
    not-found/                  # Custom luxury 404 page
```

## Real 3D Features

- **Main 3D Hero (`CoffeeHero3dComponent`)**: Procedural stoneware espresso cup (`LatheGeometry`), curved handle (`TubeGeometry` along `CatmullRomCurve3`), saucer with antique bronze rim inlays, brass espresso spoon, canvas-textured tiger-striped crema with subtle rosette highlight, rising soft volumetric steam wisps, orbiting roasted beans (`InstancedMesh`), ambient bronze dust motes, raycast hover highlight, and pointer parallax.
- **5-Chapter Cinematic Scroll Experience**: Normal page scrolling drives smooth interpolated camera transitions across Scene 01 (The Coffee Cup), Scene 02 (The Coffee Beans), Scene 03 (The Brew — animated golden espresso pour arc), Scene 04 (The Experience), and Scene 05 (The Brand). No scroll hijacking.
- **Interactive 3D Menu (`ProductShowcase3dComponent`)**: Distinct procedural 3D vessels for Espresso, Latte/Cappuccino/Flat White/Mocha, Cold Brew crystal tumbler with ice cubes & straw, and dark slate Belgian tart plate. Supports drag-to-rotate and dynamic accent rim lighting.
- **3D Coffee Bean Craftsmanship (`FloatingBeans3dComponent`)**: Depth-layered `InstancedMesh` coffee beans with authentic center creases and organic motion.
- **3D Café Bar Atmosphere (`CafeAtmosphere3dComponent`)**: Architectural study featuring fluted walnut bar counter, dark marble top, dual-group matte obsidian & bronze espresso machine, hopper grinder, warm pendant lights, back-bar shelving, and velvet stools.

## Performance Profiles

Automatic device capability detection selects the optimal rendering profile silently without exposing debug controls to visitors (internally configurable via `PerformanceService`):
- **HIGH**: Full pixel ratio (up to 2x), soft shadows, full bean/particle/steam counts, pointer parallax.
- **MEDIUM**: Capped 1.5x DPR, shadows disabled, reduced particle counts (default on mobile/compact CPUs).
- **LOW**: Disables WebGL render loops and displays static luxury fallback visuals. Automatically enforced when WebGL is unavailable or `prefers-reduced-motion: reduce` is enabled.

All WebGL scenes:
- Run outside `NgZone` (`runOutsideAngular`) to avoid unnecessary Angular change detection.
- Suspend rendering when off-screen using `IntersectionObserver`.
- Adapt smoothly using `ResizeObserver`.
- Handle `webglcontextlost` and `webglcontextrestored`.
- Recursively dispose geometries, materials, textures, and renderers on `ngOnDestroy`.
- Lazy-load below-the-fold scenes via Angular `@defer (on viewport)`.

## Installation & Commands

```bash
npm install
npm start          # Dev server at http://localhost:4200
npm run build      # Production build into dist/noir-and-bean
```

## Commercial Resale Customization

See:
- [docs/CUSTOMIZATION_GUIDE.md](docs/CUSTOMIZATION_GUIDE.md)
- [docs/THREEJS_INTEGRATION.md](docs/THREEJS_INTEGRATION.md)
- [docs/ASSETS_AND_LICENSES.md](docs/ASSETS_AND_LICENSES.md)
