# Three.js Integration & Lifecycle Guide

## Why a Dedicated Service Architecture?

All Three.js rendering logic is isolated inside reusable standalone components and `core/services/`:

- `ThreeSceneService`: Creates `WebGLRenderer` with ACES Filmic tone mapping and `SRGBColorSpace`, builds a procedural dark-bronze studio PMREM environment map (zero external HDR fetch), resizes cameras safely, and exposes `disposeObject()` / `disposeScene()`.
- `CoffeeGeometryService`: Generates all procedural geometries (`LatheGeometry`, `TubeGeometry`, `InstancedMesh` coffee beans, steam sprite systems, architectural bar interior) and canvas-based PBR textures.
- `PerformanceService`: Signals for `webglSupported`, `reducedMotion`, `isMobileViewport`, and `activeTier` (`HIGH` / `MEDIUM` / `LOW`).

## Swapping in Custom GLB/GLTF Models

To replace the procedural hero cup or café bar interior with a licensed `.glb` / `.gltf` file:

1. Place your compressed `.glb` file in `public/models/` (e.g., `public/models/espresso-cup.glb`).
2. Set `customCupModelUrl` or `customInteriorModelUrl` in `src/app/core/config/brand.config.ts`.
3. Import `GLTFLoader` from `three/examples/jsm/loaders/GLTFLoader.js` inside `CoffeeGeometryService` or `CoffeeHero3dComponent` and add the loaded `gltf.scene` in place of `createEspressoCupGroup()`.
4. Ensure shadows and `disposeObject()` cover the loaded scene graph.

## Memory & Loop Safety Checklist

- Every `requestAnimationFrame` loop runs inside `ngZone.runOutsideAngular`.
- Every component disconnects `ResizeObserver`, `IntersectionObserver`, and window listeners in `ngOnDestroy`.
- Off-screen WebGL canvases automatically pause animation until visible again.
- `webglcontextlost` pauses the render loop and surfaces a clean static fallback notice.
