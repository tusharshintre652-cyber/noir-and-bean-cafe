# THE NOIR BARISTA — 3D Digital-Human Asset Requirements

`NoirBaristaComponent` and `NoirBaristaService` are built as a complete, isolated Three.js GLB/GLTF digital-human integration. **No fake sphere/cylinder cartoon humanoid is substituted.**

## Required Asset Location

Place a commercially licensed, rigged digital-human GLB file at:

```text
public/models/noir-barista.glb
```

## Recommended Technical Specification

- **Format**: Binary glTF 2.0 (`.glb`), Draco or Meshopt compressed preferred (< 8 MB web target).
- **Character Design**: Original adult male barista — dark espresso-brown apron, warm cream shirt, small NOIR & BEAN chest badge, dark trousers, realistic skin/hair/eyes (no celebrity likeness).
- **Materials**: PBR `MeshStandardMaterial` / `MeshPhysicalMaterial` with proper roughness/normal/subsurface-friendly textures.
- **Skeletal Rig**: Standard humanoid skeleton with a `Head` bone (enables subtle pointer tracking).
- **Animation Clips** (matched automatically by name):
  - `Idle` (or matching `/idle|breath/i`) — subtle breathing and posture shift.
  - `Greeting` (or matching `/greet|wave|nod/i`) — warm nod and gentle hand welcome gesture.
  - `PresentCoffee` (or matching `/present|coffee|cup|serve/i`) — raising coffee cup / gesturing toward menu.
- **Facial Morph Targets** (optional, enables natural automatic blinking):
  - `eyeBlinkLeft`, `eyeBlinkRight`, `blink`, or `eyesClosed`.

## Commercial Licensing Checklist

Before distributing NOIR & BEAN as a commercial template, confirm your licensed character model explicitly permits:
1. Web embedding in end-user sites.
2. Redistribution inside a template/product (if reselling source files).
3. No unattributed third-party likeness or trademark conflicts.
