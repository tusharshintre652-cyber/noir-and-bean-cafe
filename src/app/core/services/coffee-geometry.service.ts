import { Injectable } from '@angular/core';
import * as THREE from 'three';

export interface CupOptions {
  cupColor?: string;
  saucerColor?: string;
  liquidColor?: string;
  foamColor?: string;
  accentColor?: string;
  scale?: number;
  isDemitasse?: boolean;
}

export interface SteamSystem {
  group: THREE.Group;
  update: (elapsed: number, delta: number, intensity?: number) => void;
}

interface SteamParticle {
  sprite: THREE.Sprite;
  baseX: number;
  baseZ: number;
  speed: number;
  phase: number;
  maxHeight: number;
  baseScale: number;
}

/**
 * Procedural luxury coffee 3D geometry & PBR texture factory.
 * Generates zero-external-license-risk commercial-ready 3D assets directly in WebGL.
 */
@Injectable({ providedIn: 'root' })
export class CoffeeGeometryService {
  /**
   * Generates beverage-specific 1024px organic coffee surface textures so no two
   * drinks share an identical painted look:
   * - 'espresso': rich tiger-striped golden crema + concentrated edge bubbles
   * - 'cappuccino': thick velvety ivory microfoam + cocoa dusting + mocha collar
   * - 'latte': honey-caramel base + detailed multi-leaf rosetta latte art
   * - 'flat-white': smooth amber milk integration + tight double-tulip art
   * - 'mocha': deep glossy Belgian dark chocolate emulsion
   */
  createDrinkSurfaceTexture(
    variant: 'espresso' | 'cappuccino' | 'latte' | 'flat-white' | 'mocha',
  ): THREE.CanvasTexture {
    const size = 1024;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d')!;
    const cx = size / 2;
    const cy = size / 2;

    if (variant === 'espresso') {
      // Deep concentrated espresso & authentic mottled golden crema
      const grad = ctx.createRadialGradient(cx, cy, 40, cx, cy, cx);
      grad.addColorStop(0, '#9d622d');
      grad.addColorStop(0.42, '#6b3b19');
      grad.addColorStop(0.76, '#2f160a');
      grad.addColorStop(1, '#150803');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, size, size);

      ctx.save();
      ctx.translate(cx, cy);
      // Organic asymmetrical tiger mottling (no perfect circles)
      for (let i = 0; i < 140; i++) {
        const a = Math.random() * Math.PI * 2;
        const r = Math.random() * 440;
        const rx = 18 + Math.random() * 68;
        const ry = 8 + Math.random() * 24;
        ctx.save();
        ctx.rotate(a);
        ctx.fillStyle =
          i % 3 === 0
            ? 'rgba(218, 162, 96, 0.16)'
            : i % 3 === 1
              ? 'rgba(34, 15, 6, 0.28)'
              : 'rgba(155, 92, 42, 0.18)';
        ctx.beginPath();
        ctx.ellipse(r * 0.78, (Math.random() - 0.5) * 40, rx, ry, (Math.random() - 0.5) * 1.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      // Fine dense crema bubbles clustered slightly toward meniscus edge
      for (let b = 0; b < 520; b++) {
        const bias = Math.pow(Math.random(), 0.65);
        const r = 60 + bias * 430;
        const a = Math.random() * Math.PI * 2;
        const br = 1.0 + Math.random() * 3.8;
        ctx.fillStyle =
          Math.random() > 0.35 ? 'rgba(235, 195, 140, 0.26)' : 'rgba(18, 8, 3, 0.35)';
        ctx.beginPath();
        ctx.arc(Math.cos(a) * r, Math.sin(a) * r, br, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    } else if (variant === 'cappuccino') {
      // Thick ivory microfoam dome framed by rich mocha espresso ring + cocoa dust
      const grad = ctx.createRadialGradient(cx, cy, 40, cx, cy, cx);
      grad.addColorStop(0, '#f5ebd9');
      grad.addColorStop(0.68, '#ead7bc');
      grad.addColorStop(0.86, '#7a4b2a');
      grad.addColorStop(1, '#3d2111');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, size, size);

      ctx.save();
      ctx.translate(cx, cy);
      // Soft velvety cream heart center
      ctx.fillStyle = 'rgba(255, 250, 242, 0.5)';
      ctx.beginPath();
      ctx.moveTo(0, 180);
      ctx.bezierCurveTo(-240, 20, -240, -180, -90, -180);
      ctx.bezierCurveTo(-20, -180, 0, -110, 0, -90);
      ctx.bezierCurveTo(0, -110, 20, -180, 90, -180);
      ctx.bezierCurveTo(240, -180, 240, 20, 0, 180);
      ctx.fill();

      // Natural fine cocoa dusting speckles
      for (let c = 0; c < 650; c++) {
        const r = Math.random() * 430;
        const a = Math.random() * Math.PI * 2;
        const s = 1 + Math.random() * 3.2;
        ctx.fillStyle = `rgba(56, 31, 16, ${0.12 + Math.random() * 0.25})`;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * r, Math.sin(a) * r, s, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    } else if (variant === 'latte') {
      // Silky honey-caramel canvas with crisp multi-leaf rosetta latte art
      const grad = ctx.createRadialGradient(cx, cy, 40, cx, cy, cx);
      grad.addColorStop(0, '#966137');
      grad.addColorStop(0.65, '#7e4e2a');
      grad.addColorStop(1, '#4c2c16');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, size, size);

      ctx.save();
      ctx.translate(cx, cy);
      // Flowing multi-leaf botanical rosetta
      const leafCount = 11;
      for (let i = 0; i < leafCount; i++) {
        const t = i / (leafCount - 1);
        const y = 210 - t * 390;
        const w = (1 - Math.abs(t - 0.42) * 1.45) * 235 + 42;
        ctx.fillStyle = 'rgba(246, 236, 219, 0.88)';
        ctx.beginPath();
        ctx.ellipse(-w * 0.34, y, Math.max(24, w * 0.48), 24, -0.28, 0, Math.PI * 2);
        ctx.ellipse(w * 0.34, y, Math.max(24, w * 0.48), 24, 0.28, 0, Math.PI * 2);
        ctx.fill();
      }
      // Subtle center draw-through stem
      ctx.strokeStyle = 'rgba(130, 82, 44, 0.6)';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(0, -250);
      ctx.lineTo(0, 260);
      ctx.stroke();
      ctx.restore();
    } else if (variant === 'flat-white') {
      // Smooth warm milk integration with delicate tight double-tulip latte art
      const grad = ctx.createRadialGradient(cx, cy, 30, cx, cy, cx);
      grad.addColorStop(0, '#b58458');
      grad.addColorStop(0.75, '#996a41');
      grad.addColorStop(1, '#6f4828');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, size, size);

      ctx.save();
      ctx.translate(cx, cy);
      for (let tier = 0; tier < 3; tier++) {
        const y = 135 - tier * 105;
        const scale = 1 - tier * 0.16;
        ctx.fillStyle = 'rgba(249, 241, 228, 0.9)';
        ctx.beginPath();
        ctx.ellipse(0, y, 160 * scale, 72 * scale, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(155, 108, 66, 0.35)';
        ctx.beginPath();
        ctx.ellipse(0, y - 34 * scale, 96 * scale, 28 * scale, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    } else {
      // Rich glossy dark Belgian chocolate mocha emulsion
      const grad = ctx.createRadialGradient(cx, cy, 20, cx, cy, cx);
      grad.addColorStop(0, '#3a1b0d');
      grad.addColorStop(0.65, '#251108');
      grad.addColorStop(1, '#140803');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, size, size);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    return tex;
  }

  /**
   * Generates a high-resolution tiger-striped espresso crema canvas texture.
   */
  createCremaTexture(baseHex = '#2e1508', swirlHex = '#c88d52'): THREE.CanvasTexture {
    const size = 1024;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d')!;

    // Deep radial espresso & golden crema base
    const grad = ctx.createRadialGradient(size / 2, size / 2, 24, size / 2, size / 2, size / 2);
    grad.addColorStop(0, swirlHex);
    grad.addColorStop(0.38, '#9b6030');
    grad.addColorStop(0.7, '#5a3016');
    grad.addColorStop(0.9, baseHex);
    grad.addColorStop(1, '#1c0c05');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    ctx.save();
    ctx.translate(size / 2, size / 2);

    // Rich organic tiger striping arcs
    for (let i = 0; i < 96; i++) {
      const angle = (i / 96) * Math.PI * 2;
      const radius = 58 + Math.sin(i * 1.9) * 165 + (i % 6) * 28;
      ctx.beginPath();
      ctx.strokeStyle =
        i % 3 === 0
          ? 'rgba(235, 200, 148, 0.22)'
          : i % 3 === 1
            ? 'rgba(30, 13, 6, 0.3)'
            : 'rgba(176, 114, 58, 0.2)';
      ctx.lineWidth = 3 + (i % 5) * 2.4;
      ctx.arc(Math.cos(angle) * 22, Math.sin(angle) * 22, Math.abs(radius), angle, angle + 1.25);
      ctx.stroke();
    }

    // Subtle delicate cream heart/rosetta pour center
    ctx.fillStyle = 'rgba(244, 229, 204, 0.26)';
    for (let j = 0; j < 9; j++) {
      const y = -112 + j * 28;
      const w = 98 - Math.abs(j - 3.2) * 17;
      ctx.beginPath();
      ctx.ellipse(0, y, Math.max(12, w), 14, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Fine micro-crema bubbles catching studio highlights
    for (let b = 0; b < 360; b++) {
      const r = Math.random() * (size * 0.46);
      const a = Math.random() * Math.PI * 2;
      const br = 1.1 + Math.random() * 3.4;
      ctx.fillStyle =
        Math.random() > 0.4 ? 'rgba(248, 228, 194, 0.24)' : 'rgba(24, 11, 5, 0.28)';
      ctx.beginPath();
      ctx.arc(Math.cos(a) * r, Math.sin(a) * r, br, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    return tex;
  }

  /**
   * Subtle bump map for roasted coffee crema micro-texture.
   */
  createCremaBumpTexture(): THREE.CanvasTexture {
    const size = 256;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#7e7e7e';
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 650; i++) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      const v = 90 + Math.floor(Math.random() * 80);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.beginPath();
      ctx.arc(x, y, 0.8 + Math.random() * 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
    return new THREE.CanvasTexture(canvas);
  }

  /**
   * Subtle ceramic speckle roughness map so stoneware looks tactile and crafted.
   */
  createCeramicBumpTexture(): THREE.CanvasTexture {
    const size = 256;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 1600; i++) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      const shade = 115 + Math.floor(Math.random() * 26);
      ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
      ctx.fillRect(x, y, 2, 2);
    }

    // Faint wheel-thrown horizontal ribs
    for (let y = 0; y < size; y += 6) {
      ctx.fillStyle = y % 12 === 0 ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.04)';
      ctx.fillRect(0, y, size, 2);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    return tex;
  }

  /**
   * Soft radial smoke/steam puff texture for realistic rising wisps.
   */
  createSteamTexture(): THREE.CanvasTexture {
    const size = 128;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d')!;
    const grad = ctx.createRadialGradient(size / 2, size / 2, 4, size / 2, size / 2, size / 2);
    grad.addColorStop(0, 'rgba(245, 236, 222, 0.34)');
    grad.addColorStop(0.45, 'rgba(220, 200, 174, 0.14)');
    grad.addColorStop(1, 'rgba(220, 200, 174, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
    return new THREE.CanvasTexture(canvas);
  }

  /**
   * Builds the signature NOIR & BEAN espresso cup, sculpted handle,
   * saucer with bronze inlay ring, and crema coffee surface.
   */
  createEspressoCupGroup(options: CupOptions = {}): THREE.Group {
    const group = new THREE.Group();
    const cupColor = options.cupColor ?? '#2c241f';
    const saucerColor = options.saucerColor ?? '#241d19';
    const accentColor = options.accentColor ?? '#c39a68';
    const liquidColor = options.liquidColor ?? '#2c150a';
    const foamColor = options.foamColor ?? '#8f5930';
    const heightScale = options.isDemitasse ? 0.84 : 1;

    const bumpTex = this.createCeramicBumpTexture();

    const ceramicMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(cupColor),
      roughness: 0.3,
      metalness: 0.12,
      clearcoat: 0.62,
      clearcoatRoughness: 0.2,
      bumpMap: bumpTex,
      bumpScale: 0.007,
    });

    const saucerMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(saucerColor),
      roughness: 0.34,
      metalness: 0.1,
      clearcoat: 0.52,
      clearcoatRoughness: 0.26,
      bumpMap: bumpTex,
      bumpScale: 0.006,
    });

    const bronzeMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(accentColor),
      roughness: 0.24,
      metalness: 0.9,
    });

    // Cup profile (LatheGeometry with outer wall, rounded lip, and inner wall)
    // Exact foot base sits at y = 0.055 inside the saucer well
    const cupBaseY = 0.055;
    const cupPoints: THREE.Vector2[] = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.45, 0.0),
      new THREE.Vector2(0.48, 0.05),
      new THREE.Vector2(0.58, 0.22 * heightScale),
      new THREE.Vector2(0.7, 0.56 * heightScale),
      new THREE.Vector2(0.79, 0.92 * heightScale),
      new THREE.Vector2(0.83, 1.12 * heightScale),
      new THREE.Vector2(0.815, 1.18 * heightScale),
      new THREE.Vector2(0.76, 1.18 * heightScale),
      new THREE.Vector2(0.72, 1.08 * heightScale),
      new THREE.Vector2(0.66, 0.8 * heightScale),
      new THREE.Vector2(0.54, 0.34 * heightScale),
      new THREE.Vector2(0.36, 0.14 * heightScale),
      new THREE.Vector2(0.0, 0.12 * heightScale),
    ];

    const cupGeo = new THREE.LatheGeometry(cupPoints, 80);
    cupGeo.computeVertexNormals();
    const cupMesh = new THREE.Mesh(cupGeo, ceramicMat);
    cupMesh.position.y = cupBaseY;
    cupMesh.castShadow = true;
    cupMesh.receiveShadow = true;
    cupMesh.name = 'espresso-cup-body';
    group.add(cupMesh);

    // Warm antique bronze lip rim ring
    const lipRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.788, 0.016, 16, 72),
      bronzeMat,
    );
    lipRing.rotation.x = Math.PI / 2;
    lipRing.position.y = cupBaseY + 1.178 * heightScale;
    lipRing.name = 'cup-lip-ring';
    group.add(lipRing);

    // Subtle bronze foot collar seated flush on saucer well
    const footRing = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.014, 12, 56), bronzeMat);
    footRing.rotation.x = Math.PI / 2;
    footRing.position.y = cupBaseY + 0.025;
    footRing.name = 'cup-foot-ring';
    group.add(footRing);

    // Sculpted ear-shaped handle joined firmly to cup outer wall
    const handleCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.72, cupBaseY + 0.96 * heightScale, 0),
      new THREE.Vector3(1.06, cupBaseY + 1.0 * heightScale, 0),
      new THREE.Vector3(1.22, cupBaseY + 0.76 * heightScale, 0),
      new THREE.Vector3(1.1, cupBaseY + 0.44 * heightScale, 0),
      new THREE.Vector3(0.84, cupBaseY + 0.3 * heightScale, 0),
      new THREE.Vector3(0.58, cupBaseY + 0.3 * heightScale, 0),
    ]);
    const handleGeo = new THREE.TubeGeometry(handleCurve, 40, 0.068, 18, false);
    handleGeo.computeVertexNormals();
    const handleMesh = new THREE.Mesh(handleGeo, ceramicMat);
    handleMesh.castShadow = true;
    handleMesh.receiveShadow = true;
    handleMesh.name = 'cup-handle';
    group.add(handleMesh);

    // Recessed espresso crema surface (clearly shows inner ceramic lip above coffee)
    const coffeeLevelY = cupBaseY + 1.0 * heightScale;
    const cremaTex = this.createCremaTexture(liquidColor, foamColor);
    const cremaBump = this.createCremaBumpTexture();
    const coffeeGeo = new THREE.CircleGeometry(0.708, 72);
    const coffeeMat = new THREE.MeshPhysicalMaterial({
      map: cremaTex,
      bumpMap: cremaBump,
      bumpScale: 0.01,
      roughness: 0.2,
      metalness: 0.04,
      clearcoat: 0.85,
      clearcoatRoughness: 0.14,
    });
    const coffeeSurface = new THREE.Mesh(coffeeGeo, coffeeMat);
    coffeeSurface.rotation.x = -Math.PI / 2;
    coffeeSurface.position.y = coffeeLevelY;
    coffeeSurface.receiveShadow = true;
    coffeeSurface.name = 'coffee-surface';
    group.add(coffeeSurface);

    // Subtle golden crema meniscus ring against inner ceramic wall
    const meniscus = new THREE.Mesh(
      new THREE.TorusGeometry(0.692, 0.015, 12, 64),
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(foamColor),
        roughness: 0.26,
        clearcoat: 0.72,
      }),
    );
    meniscus.rotation.x = Math.PI / 2;
    meniscus.position.y = coffeeLevelY + 0.004;
    meniscus.name = 'coffee-meniscus';
    group.add(meniscus);

    // Matching saucer with flat recessed center well (y = 0.055) and smooth curved rim
    const saucerPoints: THREE.Vector2[] = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.56, 0.0),
      new THREE.Vector2(0.66, 0.03),
      new THREE.Vector2(1.04, 0.095),
      new THREE.Vector2(1.36, 0.195),
      new THREE.Vector2(1.42, 0.225),
      new THREE.Vector2(1.38, 0.25),
      new THREE.Vector2(1.04, 0.14),
      new THREE.Vector2(0.6, 0.07),
      new THREE.Vector2(0.49, 0.055),
      new THREE.Vector2(0.0, 0.055),
    ];
    const saucerGeo = new THREE.LatheGeometry(saucerPoints, 80);
    saucerGeo.computeVertexNormals();
    const saucerMesh = new THREE.Mesh(saucerGeo, saucerMat);
    saucerMesh.castShadow = true;
    saucerMesh.receiveShadow = true;
    saucerMesh.name = 'espresso-saucer';
    group.add(saucerMesh);

    // Antique bronze accent trim along saucer rim
    const saucerRim = new THREE.Mesh(
      new THREE.TorusGeometry(1.4, 0.014, 14, 80),
      bronzeMat,
    );
    saucerRim.rotation.x = Math.PI / 2;
    saucerRim.position.y = 0.238;
    saucerRim.name = 'saucer-rim-ring';
    group.add(saucerRim);

    // Brass espresso spoon seated tangent & flush along the saucer shelf (zero floating/clipping)
    const spoonGroup = new THREE.Group();
    spoonGroup.name = 'espresso-spoon';
    const spoonHandle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.012, 0.02, 0.78, 16),
      bronzeMat,
    );
    spoonHandle.rotation.z = Math.PI / 2;
    spoonHandle.position.x = -0.1;
    spoonGroup.add(spoonHandle);

    const spoonBowl = new THREE.Mesh(new THREE.SphereGeometry(0.095, 20, 14), bronzeMat);
    spoonBowl.scale.set(1.45, 0.28, 0.85);
    spoonBowl.position.set(0.38, 0.008, 0);
    spoonGroup.add(spoonBowl);

    // Position along saucer slope at r = 0.96, rotated strictly tangent to the saucer curve
    spoonGroup.position.set(0, 0.146, 0.96);
    spoonGroup.rotation.set(0.06, 0.12, 0.0);
    group.add(spoonGroup);

    if (options.scale && options.scale !== 1) {
      group.scale.setScalar(options.scale);
    }

    return group;
  }

  /**
   * Builds a procedural roasted coffee bean geometry with authentic center crease.
   */
  createCoffeeBeanGeometry(): THREE.BufferGeometry {
    const geo = new THREE.SphereGeometry(0.14, 18, 14);
    const pos = geo.attributes['position'];
    const v = new THREE.Vector3();

    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      // Elongate into bean shape
      v.x *= 1.48;
      v.y *= 0.86;
      v.z *= 0.72;

      // Flatten belly slightly and carve the signature center groove
      if (v.z > 0) {
        const distFromCrease = Math.abs(v.y + Math.sin(v.x * 9) * 0.014);
        const creaseDepth = Math.exp(-Math.pow(distFromCrease / 0.028, 2)) * 0.055;
        v.z -= creaseDepth;
        v.z *= 0.68;
      } else {
        // Gentle rounded back
        v.z *= 1.08;
      }

      pos.setXYZ(i, v.x, v.y, v.z);
    }

    geo.computeVertexNormals();
    return geo;
  }

  createCoffeeBeanMaterial(): THREE.MeshPhysicalMaterial {
    return new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#2b180d'),
      roughness: 0.36,
      metalness: 0.05,
      clearcoat: 0.32,
      clearcoatRoughness: 0.42,
    });
  }

  /**
   * 05. BROWN SUGAR COLD BREW
   * Tall crystal highball glass, 3 visible layers (cold brew, muscovado caramel ribbon,
   * velvety milk cap), crystal ice cubes, condensation droplets (InstancedMesh),
   * bronze coaster & angled brass straw.
   */
  createColdBrewGlassGroup(liquidColor = '#2e160a', accentColor = '#c58f55'): THREE.Group {
    const group = new THREE.Group();
    group.name = 'model-brown-sugar-cold-brew';

    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.22,
      roughness: 0.05,
      metalness: 0.06,
      reflectivity: 0.95,
      clearcoat: 1,
      side: THREE.DoubleSide,
      depthWrite: false,
    });

    const glassMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.6, 0.46, 2.15, 56, 1, true),
      glassMat,
    );
    glassMesh.position.y = 1.12;
    group.add(glassMesh);

    const glassBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.46, 0.44, 0.18, 48),
      glassMat,
    );
    glassBase.position.y = 0.12;
    group.add(glassBase);

    // Layer 1: Translucent dark amber 18-hour cold brew base
    const bottomLiquid = new THREE.Mesh(
      new THREE.CylinderGeometry(0.51, 0.43, 1.05, 48),
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(liquidColor),
        roughness: 0.08,
        metalness: 0.04,
        transparent: true,
        opacity: 0.82,
        clearcoat: 0.9,
      }),
    );
    bottomLiquid.position.y = 0.72;
    group.add(bottomLiquid);

    // Layer 2: Translucent golden brown sugar muscovado ribbon
    const midSwirl = new THREE.Mesh(
      new THREE.CylinderGeometry(0.54, 0.51, 0.38, 48),
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(accentColor),
        roughness: 0.14,
        metalness: 0.04,
        transparent: true,
        opacity: 0.78,
      }),
    );
    midSwirl.position.y = 1.42;
    group.add(midSwirl);

    // Layer 3: Silky cold milk cloud cap
    const topMilk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.555, 0.54, 0.28, 48),
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#efe4d2'),
        roughness: 0.35,
        metalness: 0.0,
      }),
    );
    topMilk.position.y = 1.74;
    group.add(topMilk);

    // Translucent crystal ice cubes peeking at surface
    const iceMat = new THREE.MeshPhysicalMaterial({
      color: 0xf7f2ea,
      transparent: true,
      opacity: 0.54,
      roughness: 0.08,
      clearcoat: 1,
    });
    const icePositions = [
      { x: -0.18, y: 1.82, z: 0.12, r: 0.32 },
      { x: 0.2, y: 1.86, z: -0.09, r: -0.48 },
      { x: 0.02, y: 1.94, z: 0.13, r: 0.78 },
      { x: -0.06, y: 1.72, z: -0.19, r: 0.2 },
    ];
    for (const p of icePositions) {
      const cube = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.25, 0.28), iceMat);
      cube.position.set(p.x, p.y, p.z);
      cube.rotation.set(p.r, p.r * 0.7, p.r * 0.4);
      group.add(cube);
    }

    // Condensation droplets on exterior glass via InstancedMesh
    const dropCount = 65;
    const dropGeo = new THREE.SphereGeometry(0.017, 8, 6);
    const dropMat = new THREE.MeshPhysicalMaterial({
      color: 0xfaf6f0,
      transparent: true,
      opacity: 0.58,
      roughness: 0.06,
      clearcoat: 1,
    });
    const drops = new THREE.InstancedMesh(dropGeo, dropMat, dropCount);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < dropCount; i++) {
      const t = 0.18 + Math.random() * 0.68;
      const y = 0.26 + t * 1.65;
      const radiusAtY = 0.465 + t * 0.135;
      const angle = Math.random() * Math.PI * 2;
      dummy.position.set(Math.cos(angle) * radiusAtY, y, Math.sin(angle) * radiusAtY);
      const s = 0.6 + Math.random() * 0.9;
      dummy.scale.set(s * 0.85, s * 1.25, s * 0.55);
      dummy.lookAt(0, y, 0);
      dummy.updateMatrix();
      drops.setMatrixAt(i, dummy.matrix);
    }
    drops.instanceMatrix.needsUpdate = true;
    group.add(drops);

    // Antique bronze coaster & angled brass straw
    const bronzeMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(accentColor),
      roughness: 0.25,
      metalness: 0.92,
    });
    const coaster = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.78, 0.055, 56), bronzeMat);
    coaster.position.y = 0.027;
    group.add(coaster);

    const straw = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 2.55, 16), bronzeMat);
    straw.position.set(0.18, 1.44, 0.02);
    straw.rotation.z = -0.14;
    group.add(straw);

    return group;
  }

  /**
   * 01. DOUBLE ESPRESSO
   * Compact straight-sided dark obsidian demitasse, crisp angular miniature handle,
   * deep espresso crema, and miniature matching saucer + spoon.
   */
  createDoubleEspressoGroup(): THREE.Group {
    const group = new THREE.Group();
    group.name = 'model-double-espresso';

    const ceramicMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#211d1a'),
      roughness: 0.34,
      metalness: 0.1,
      clearcoat: 0.45,
      bumpMap: this.createCeramicBumpTexture(),
      bumpScale: 0.008,
    });
    const bronzeMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#b88c58'),
      roughness: 0.26,
      metalness: 0.92,
    });

    const cupBaseY = 0.045;
    const pts = [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(0.36, 0),
      new THREE.Vector2(0.41, 0.08),
      new THREE.Vector2(0.45, 0.45),
      new THREE.Vector2(0.49, 0.78),
      new THREE.Vector2(0.47, 0.82),
      new THREE.Vector2(0.42, 0.82),
      new THREE.Vector2(0.39, 0.68),
      new THREE.Vector2(0.34, 0.22),
      new THREE.Vector2(0, 0.12),
    ];
    const cupGeo = new THREE.LatheGeometry(pts, 72);
    cupGeo.computeVertexNormals();
    const cup = new THREE.Mesh(cupGeo, ceramicMat);
    cup.position.y = cupBaseY;
    cup.castShadow = true;
    group.add(cup);

    // Subtle crisp angular demitasse handle
    const handleCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.43, cupBaseY + 0.66, 0),
      new THREE.Vector3(0.69, cupBaseY + 0.66, 0),
      new THREE.Vector3(0.71, cupBaseY + 0.36, 0),
      new THREE.Vector3(0.41, cupBaseY + 0.26, 0),
    ]);
    const handle = new THREE.Mesh(new THREE.TubeGeometry(handleCurve, 28, 0.048, 14, false), ceramicMat);
    group.add(handle);

    // Deep dark espresso with rich organic mottled golden crema
    const cremaTex = this.createDrinkSurfaceTexture('espresso');
    const liquid = new THREE.Mesh(
      new THREE.CircleGeometry(0.405, 64),
      new THREE.MeshPhysicalMaterial({
        map: cremaTex,
        bumpMap: this.createCremaBumpTexture(),
        bumpScale: 0.012,
        roughness: 0.16,
        clearcoat: 0.94,
      }),
    );
    liquid.rotation.x = -Math.PI / 2;
    liquid.position.y = cupBaseY + 0.68;
    group.add(liquid);

    // Miniature matching saucer
    const saucerPts = [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(0.4, 0),
      new THREE.Vector2(0.55, 0.04),
      new THREE.Vector2(0.86, 0.14),
      new THREE.Vector2(0.89, 0.17),
      new THREE.Vector2(0.85, 0.19),
      new THREE.Vector2(0.52, 0.075),
      new THREE.Vector2(0.38, 0.045),
      new THREE.Vector2(0, 0.045),
    ];
    const saucerGeo = new THREE.LatheGeometry(saucerPts, 64);
    saucerGeo.computeVertexNormals();
    group.add(new THREE.Mesh(saucerGeo, ceramicMat));

    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.87, 0.011, 12, 64), bronzeMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.18;
    group.add(rim);

    // Tiny brass demitasse spoon resting on saucer
    const spoon = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.015, 0.56, 12), bronzeMat);
    spoon.rotation.z = Math.PI / 2;
    spoon.position.set(0, 0.11, 0.64);
    spoon.rotation.y = 0.14;
    group.add(spoon);

    group.scale.setScalar(1.25);
    return group;
  }

  /**
   * 02. VELVET CAPPUCCINO
   * Rounded tulip bowl cup in warm mocha stoneware, domed milk microfoam crown
   * with cocoa dusting, detailed latte art, and matching saucer.
   */
  createVelvetCappuccinoGroup(): THREE.Group {
    const group = new THREE.Group();
    group.name = 'model-velvet-cappuccino';

    const mochaMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#5a3d2e'),
      roughness: 0.36,
      metalness: 0.04,
      clearcoat: 0.5,
      bumpMap: this.createCeramicBumpTexture(),
      bumpScale: 0.006,
    });
    const saucerMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#4a3225'),
      roughness: 0.38,
      metalness: 0.04,
      clearcoat: 0.45,
    });

    const cupBaseY = 0.055;
    // Rounded Italian tulip bowl
    const pts = [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(0.42, 0),
      new THREE.Vector2(0.62, 0.14),
      new THREE.Vector2(0.8, 0.44),
      new THREE.Vector2(0.88, 0.78),
      new THREE.Vector2(0.89, 0.94),
      new THREE.Vector2(0.86, 0.98),
      new THREE.Vector2(0.81, 0.98),
      new THREE.Vector2(0.77, 0.86),
      new THREE.Vector2(0.68, 0.46),
      new THREE.Vector2(0.44, 0.16),
      new THREE.Vector2(0, 0.12),
    ];
    const cupGeo = new THREE.LatheGeometry(pts, 76);
    cupGeo.computeVertexNormals();
    const cup = new THREE.Mesh(cupGeo, mochaMat);
    cup.position.y = cupBaseY;
    cup.castShadow = true;
    group.add(cup);

    // Classic rounded loop handle
    const handleCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.82, cupBaseY + 0.8, 0),
      new THREE.Vector3(1.18, cupBaseY + 0.82, 0),
      new THREE.Vector3(1.24, cupBaseY + 0.54, 0),
      new THREE.Vector3(1.06, cupBaseY + 0.3, 0),
      new THREE.Vector3(0.68, cupBaseY + 0.28, 0),
    ]);
    group.add(new THREE.Mesh(new THREE.TubeGeometry(handleCurve, 36, 0.072, 16, false), mochaMat));

    // Domed velvety microfoam crown with heart/cocoa dusting
    const foamTex = this.createDrinkSurfaceTexture('cappuccino');
    const domeGeo = new THREE.SphereGeometry(0.8, 48, 24, 0, Math.PI * 2, 0, Math.PI * 0.42);
    const dome = new THREE.Mesh(
      domeGeo,
      new THREE.MeshPhysicalMaterial({
        map: foamTex,
        roughness: 0.58,
        metalness: 0.0,
        bumpMap: this.createCremaBumpTexture(),
        bumpScale: 0.014,
      }),
    );
    dome.scale.y = 0.28;
    dome.position.y = cupBaseY + 0.86;
    group.add(dome);

    // Subtle dark cocoa dusting ring on the foam dome
    const cocoa = new THREE.Mesh(
      new THREE.TorusGeometry(0.46, 0.08, 10, 40),
      new THREE.MeshStandardMaterial({
        color: 0x3b2214,
        roughness: 0.95,
        transparent: true,
        opacity: 0.36,
      }),
    );
    cocoa.rotation.x = Math.PI / 2;
    cocoa.scale.z = 0.12;
    cocoa.position.y = cupBaseY + 1.045;
    group.add(cocoa);

    // Matching rounded saucer
    const saucerPts = [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(0.56, 0),
      new THREE.Vector2(1.02, 0.09),
      new THREE.Vector2(1.38, 0.23),
      new THREE.Vector2(1.34, 0.26),
      new THREE.Vector2(0.96, 0.13),
      new THREE.Vector2(0.5, 0.055),
      new THREE.Vector2(0, 0.055),
    ];
    const saucerGeo = new THREE.LatheGeometry(saucerPts, 72);
    saucerGeo.computeVertexNormals();
    group.add(new THREE.Mesh(saucerGeo, saucerMat));

    return group;
  }

  /**
   * 03. NOIR SIGNATURE LATTE
   * Tall slender tapered matte-obsidian café cup with distinctive double antique bronze bands,
   * swan-neck handle, detailed rosetta latte art, and matching saucer.
   */
  createNoirSignatureLatteGroup(): THREE.Group {
    const group = new THREE.Group();
    group.name = 'model-noir-signature-latte';

    const cup = this.createEspressoCupGroup({
      cupColor: '#251e1a',
      saucerColor: '#1d1714',
      accentColor: '#d0a56b',
      liquidColor: '#4c2c16',
      foamColor: '#e9d8be',
      scale: 1.0,
    });
    // Elongate height gracefully for tall signature latte silhouette
    cup.scale.set(0.92, 1.24, 0.92);

    // Additional distinctive antique bronze mid-collar band
    const midBand = new THREE.Mesh(
      new THREE.TorusGeometry(0.665, 0.014, 14, 72),
      new THREE.MeshStandardMaterial({
        color: 0xd0a56b,
        roughness: 0.24,
        metalness: 0.94,
      }),
    );
    midBand.rotation.x = Math.PI / 2;
    midBand.position.y = 0.56;
    cup.add(midBand);

    // Swap coffee surface to bespoke botanical multi-leaf rosetta latte art texture
    const coffeeSurface = cup.getObjectByName('coffee-surface') as THREE.Mesh | undefined;
    if (coffeeSurface && coffeeSurface.material instanceof THREE.MeshPhysicalMaterial) {
      const oldMap = coffeeSurface.material.map;
      coffeeSurface.material.map = this.createDrinkSurfaceTexture('latte');
      coffeeSurface.material.needsUpdate = true;
      oldMap?.dispose();
    }

    group.add(cup);
    return group;
  }

  /**
   * 04. DARK MOCHA
   * Heavy cylindrical dark brown ceramic mug with wide squared handle,
   * resting on a dark walnut & bronze coaster (no saucer), topped with
   * billowing whipped cream swirl & dark chocolate shavings.
   */
  createDarkMochaGroup(): THREE.Group {
    const group = new THREE.Group();
    group.name = 'model-dark-mocha';

    const mugMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#341f15'),
      roughness: 0.34,
      metalness: 0.08,
      clearcoat: 0.55,
      bumpMap: this.createCeramicBumpTexture(),
      bumpScale: 0.008,
    });
    const bronzeMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#b57b52'),
      roughness: 0.28,
      metalness: 0.9,
    });

    // Dark walnut coaster base with bronze edge trim (no saucer!)
    const coaster = new THREE.Mesh(
      new THREE.CylinderGeometry(0.92, 0.94, 0.08, 48),
      new THREE.MeshStandardMaterial({ color: 0x26160d, roughness: 0.58 }),
    );
    coaster.position.y = 0.04;
    group.add(coaster);
    const coasterTrim = new THREE.Mesh(new THREE.TorusGeometry(0.93, 0.014, 12, 56), bronzeMat);
    coasterTrim.rotation.x = Math.PI / 2;
    coasterTrim.position.y = 0.075;
    group.add(coasterTrim);

    // Stout cylindrical mug body
    const mugBaseY = 0.08;
    const pts = [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(0.64, 0),
      new THREE.Vector2(0.68, 0.08),
      new THREE.Vector2(0.69, 1.24),
      new THREE.Vector2(0.66, 1.3),
      new THREE.Vector2(0.6, 1.3),
      new THREE.Vector2(0.58, 1.15),
      new THREE.Vector2(0.56, 0.16),
      new THREE.Vector2(0, 0.12),
    ];
    const mugGeo = new THREE.LatheGeometry(pts, 72);
    mugGeo.computeVertexNormals();
    const mug = new THREE.Mesh(mugGeo, mugMat);
    mug.position.y = mugBaseY;
    mug.castShadow = true;
    group.add(mug);

    // Substantial wide squared mug handle
    const handleCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.66, mugBaseY + 1.04, 0),
      new THREE.Vector3(1.08, mugBaseY + 1.04, 0),
      new THREE.Vector3(1.12, mugBaseY + 0.65, 0),
      new THREE.Vector3(1.08, mugBaseY + 0.28, 0),
      new THREE.Vector3(0.66, mugBaseY + 0.28, 0),
    ]);
    group.add(new THREE.Mesh(new THREE.TubeGeometry(handleCurve, 32, 0.082, 16, false), mugMat));

    // Rich dark chocolate coffee rim base
    const chocLiquid = new THREE.Mesh(
      new THREE.CircleGeometry(0.59, 48),
      new THREE.MeshPhysicalMaterial({ color: 0x261209, roughness: 0.16, clearcoat: 0.9 }),
    );
    chocLiquid.rotation.x = -Math.PI / 2;
    chocLiquid.position.y = mugBaseY + 1.2;
    group.add(chocLiquid);

    // Billowing whipped cream swirl topping
    const creamMat = new THREE.MeshPhysicalMaterial({
      color: 0xf4ebe0,
      roughness: 0.65,
      metalness: 0.0,
    });
    const creamPts = [
      new THREE.Vector2(0.0, 0.44),
      new THREE.Vector2(0.14, 0.34),
      new THREE.Vector2(0.28, 0.28),
      new THREE.Vector2(0.22, 0.22),
      new THREE.Vector2(0.42, 0.14),
      new THREE.Vector2(0.54, 0.02),
      new THREE.Vector2(0.0, 0.0),
    ];
    const creamGeo = new THREE.LatheGeometry(creamPts, 48);
    creamGeo.computeVertexNormals();
    const cream = new THREE.Mesh(creamGeo, creamMat);
    cream.position.y = mugBaseY + 1.2;
    group.add(cream);

    // Dark chocolate garnish shavings scattered on the whipped cream
    const shardMat = new THREE.MeshPhysicalMaterial({
      color: 0x1e0e07,
      roughness: 0.35,
      clearcoat: 0.5,
    });
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const r = 0.1 + (i % 3) * 0.11;
      const shard = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.025, 0.055), shardMat);
      shard.position.set(
        Math.cos(a) * r,
        mugBaseY + 1.38 + (i % 2) * 0.06,
        Math.sin(a) * r,
      );
      shard.rotation.set(Math.random() * 0.9, a + 0.5, Math.random() * 0.8);
      group.add(shard);
    }

    return group;
  }

  /**
   * 06. VANILLA BEAN FLAT WHITE
   * Low, wide architectural coupe cup in warm satin cream porcelain,
   * champagne rim trim, crisp tulip microfoam, matching saucer, and whole vanilla pod.
   */
  createFlatWhiteGroup(): THREE.Group {
    const group = new THREE.Group();
    group.name = 'model-vanilla-bean-flat-white';

    const creamPorcelainMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#dfd5c7'),
      roughness: 0.28,
      metalness: 0.04,
      clearcoat: 0.65,
      clearcoatRoughness: 0.2,
    });
    const champagneMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#d5bd96'),
      roughness: 0.24,
      metalness: 0.88,
    });

    const cupBaseY = 0.055;
    // Low, wide minimalist coupe silhouette
    const pts = [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(0.56, 0),
      new THREE.Vector2(0.78, 0.18),
      new THREE.Vector2(0.92, 0.5),
      new THREE.Vector2(0.94, 0.7),
      new THREE.Vector2(0.91, 0.74),
      new THREE.Vector2(0.86, 0.74),
      new THREE.Vector2(0.83, 0.64),
      new THREE.Vector2(0.72, 0.34),
      new THREE.Vector2(0.5, 0.12),
      new THREE.Vector2(0, 0.09),
    ];
    const cupGeo = new THREE.LatheGeometry(pts, 80);
    cupGeo.computeVertexNormals();
    const cup = new THREE.Mesh(cupGeo, creamPorcelainMat);
    cup.position.y = cupBaseY;
    cup.castShadow = true;
    group.add(cup);

    // Subtle champagne lip ring
    const lip = new THREE.Mesh(new THREE.TorusGeometry(0.895, 0.014, 14, 72), champagneMat);
    lip.rotation.x = Math.PI / 2;
    lip.position.y = cupBaseY + 0.738;
    group.add(lip);

    // Delicate ribbon loop handle
    const handleCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.88, cupBaseY + 0.6, 0),
      new THREE.Vector3(1.24, cupBaseY + 0.58, 0),
      new THREE.Vector3(1.22, cupBaseY + 0.32, 0),
      new THREE.Vector3(0.78, cupBaseY + 0.24, 0),
    ]);
    group.add(
      new THREE.Mesh(new THREE.TubeGeometry(handleCurve, 32, 0.056, 14, false), creamPorcelainMat),
    );

    // Silky microfoam surface with bright double-tulip vanilla latte art
    const foamTex = this.createDrinkSurfaceTexture('flat-white');
    const surface = new THREE.Mesh(
      new THREE.CircleGeometry(0.83, 64),
      new THREE.MeshPhysicalMaterial({
        map: foamTex,
        roughness: 0.24,
        clearcoat: 0.72,
      }),
    );
    surface.rotation.x = -Math.PI / 2;
    surface.position.y = cupBaseY + 0.66;
    group.add(surface);

    // Matching wide warm cream saucer
    const saucerPts = [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(0.68, 0),
      new THREE.Vector2(1.16, 0.09),
      new THREE.Vector2(1.48, 0.21),
      new THREE.Vector2(1.44, 0.24),
      new THREE.Vector2(1.08, 0.13),
      new THREE.Vector2(0.6, 0.055),
      new THREE.Vector2(0, 0.055),
    ];
    const saucerGeo = new THREE.LatheGeometry(saucerPts, 80);
    saucerGeo.computeVertexNormals();
    group.add(new THREE.Mesh(saucerGeo, creamPorcelainMat));

    // Whole Madagascar vanilla pod resting on saucer rim
    const podCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.55, 0.155, 0.92),
      new THREE.Vector3(-0.18, 0.14, 1.08),
      new THREE.Vector3(0.28, 0.145, 1.04),
    ]);
    const pod = new THREE.Mesh(
      new THREE.TubeGeometry(podCurve, 24, 0.028, 10, false),
      new THREE.MeshStandardMaterial({ color: 0x26150b, roughness: 0.45 }),
    );
    group.add(pod);

    return group;
  }

  /**
   * 08. BUTTER CROISSANT
   * Sculpted golden-brown crescent laminated pastry on a dark ceramic plate.
   */
  createCroissantPlateGroup(): THREE.Group {
    const group = new THREE.Group();
    group.name = 'model-butter-croissant';

    const plateMat = new THREE.MeshPhysicalMaterial({
      color: 0x1e1916,
      roughness: 0.44,
      metalness: 0.08,
      clearcoat: 0.28,
    });
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(1.22, 1.08, 0.08, 64), plateMat);
    plate.position.y = 0.04;
    group.add(plate);

    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(1.2, 0.014, 12, 64),
      new THREE.MeshStandardMaterial({ color: 0xd4a76a, roughness: 0.28, metalness: 0.9 }),
    );
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.08;
    group.add(rim);

    // Sculpted layered croissant crescent segments
    const crustMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#b67837'),
      roughness: 0.56,
      metalness: 0.04,
      clearcoat: 0.22,
    });
    const count = 9;
    for (let i = 0; i < count; i++) {
      const t = i / (count - 1) - 0.5;
      const angle = t * 1.9;
      const segRadius = 0.34 - Math.abs(t) * 0.44;
      const seg = new THREE.Mesh(
        new THREE.SphereGeometry(Math.max(0.09, segRadius), 24, 18),
        crustMat,
      );
      seg.position.set(Math.sin(angle) * 0.72, 0.16 + (0.5 - Math.abs(t)) * 0.2, Math.cos(angle) * 0.32 - 0.22);
      seg.scale.set(0.95, 0.76, 1.2);
      seg.rotation.y = angle;
      group.add(seg);
    }

    return group;
  }

  /**
   * Builds a minimalist dark slate presentation plate with glossy Belgian tart / croissant proxy.
   */
  createPastryPlateGroup(accentColor = '#a98155', pastryColor = '#2a160c'): THREE.Group {
    const group = new THREE.Group();

    const plateMat = new THREE.MeshPhysicalMaterial({
      color: 0x161311,
      roughness: 0.46,
      metalness: 0.12,
      clearcoat: 0.22,
    });
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.05, 0.08, 64), plateMat);
    plate.position.y = 0.04;
    plate.receiveShadow = true;
    group.add(plate);

    const bronzeRim = new THREE.Mesh(
      new THREE.TorusGeometry(1.17, 0.015, 12, 64),
      new THREE.MeshStandardMaterial({
        color: new THREE.Color(accentColor),
        roughness: 0.28,
        metalness: 0.92,
      }),
    );
    bronzeRim.rotation.x = Math.PI / 2;
    bronzeRim.position.y = 0.08;
    group.add(bronzeRim);

    // Sculpted pastry tart / layered form
    const crustMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#6b4426'),
      roughness: 0.72,
      metalness: 0.04,
    });
    const crust = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.68, 0.28, 36), crustMat);
    crust.position.y = 0.22;
    crust.castShadow = true;
    group.add(crust);

    const ganacheMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(pastryColor),
      roughness: 0.16,
      metalness: 0.08,
      clearcoat: 0.9,
      clearcoatRoughness: 0.12,
    });
    const filling = new THREE.Mesh(new THREE.CylinderGeometry(0.69, 0.68, 0.22, 36), ganacheMat);
    filling.position.y = 0.28;
    group.add(filling);

    // Subtle edible gold leaf accent flake
    const goldFlake = new THREE.Mesh(
      new THREE.BoxGeometry(0.16, 0.02, 0.11),
      new THREE.MeshStandardMaterial({
        color: 0xd9b56f,
        roughness: 0.2,
        metalness: 0.96,
      }),
    );
    goldFlake.position.set(0.14, 0.4, -0.06);
    goldFlake.rotation.y = 0.6;
    group.add(goldFlake);

    return group;
  }

  /**
   * Builds soft rising steam particles above the coffee surface.
   */
  createSteamSystem(count: number, originY = 1.25): SteamSystem {
    const group = new THREE.Group();
    const tex = this.createSteamTexture();
    const particles: SteamParticle[] = [];

    for (let i = 0; i < count; i++) {
      const mat = new THREE.SpriteMaterial({
        map: tex,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.NormalBlending,
      });
      const sprite = new THREE.Sprite(mat);
      const baseX = (Math.random() - 0.5) * 0.46;
      const baseZ = (Math.random() - 0.5) * 0.46;
      const baseScale = 0.45 + Math.random() * 0.42;
      sprite.position.set(baseX, originY + Math.random() * 1.6, baseZ);
      sprite.scale.setScalar(baseScale);
      group.add(sprite);

      particles.push({
        sprite,
        baseX,
        baseZ,
        speed: 0.26 + Math.random() * 0.24,
        phase: Math.random(),
        maxHeight: 1.55 + Math.random() * 1.05,
        baseScale,
      });
    }

    return {
      group,
      update: (elapsed: number, delta: number, intensity = 1) => {
        for (const p of particles) {
          p.phase = (p.phase + delta * p.speed) % 1;
          const t = p.phase;
          const swayX = Math.sin(elapsed * 0.9 + p.baseX * 6 + t * 3.5) * (0.14 + t * 0.24);
          const swayZ = Math.cos(elapsed * 0.7 + p.baseZ * 6 + t * 3) * (0.1 + t * 0.16);

          p.sprite.position.set(p.baseX + swayX, originY + t * p.maxHeight, p.baseZ + swayZ);
          const scale = p.baseScale * (0.65 + t * 1.5);
          p.sprite.scale.set(scale, scale * 1.15, 1);

          // Fade in quickly, dissipate gracefully upward
          const alpha = Math.sin(t * Math.PI) * 0.32 * intensity;
          (p.sprite.material as THREE.SpriteMaterial).opacity = Math.max(0, alpha);
        }
      },
    };
  }

  /**
   * Builds an original, restrained architectural 3D café bar atmosphere:
   * dark walnut counter, fluted front, bronze espresso machine, pendant lights,
   * velvet bar stools, and warm back-bar shelving.
   */
  createCafeBarEnvironment(): THREE.Group {
    const group = new THREE.Group();

    const darkWoodMat = new THREE.MeshStandardMaterial({
      color: 0x241710,
      roughness: 0.48,
      metalness: 0.08,
    });
    const marbleMat = new THREE.MeshPhysicalMaterial({
      color: 0x161311,
      roughness: 0.2,
      metalness: 0.14,
      clearcoat: 0.65,
      clearcoatRoughness: 0.25,
    });
    const bronzeMat = new THREE.MeshStandardMaterial({
      color: 0xa98155,
      roughness: 0.28,
      metalness: 0.9,
    });
    const matteMetalMat = new THREE.MeshStandardMaterial({
      color: 0x141210,
      roughness: 0.38,
      metalness: 0.75,
    });
    const velvetMat = new THREE.MeshStandardMaterial({
      color: 0x3b261c,
      roughness: 0.85,
      metalness: 0.02,
    });

    // Dark polished floor plane
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(24, 18),
      new THREE.MeshStandardMaterial({ color: 0x0e0b09, roughness: 0.52, metalness: 0.15 }),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    group.add(floor);

    // Back architectural wall
    const wall = new THREE.Mesh(
      new THREE.BoxGeometry(16, 7.5, 0.3),
      new THREE.MeshStandardMaterial({ color: 0x140f0c, roughness: 0.8, metalness: 0.05 }),
    );
    wall.position.set(0, 3.75, -3.2);
    wall.receiveShadow = true;
    group.add(wall);

    // Main bar counter base
    const counterBase = new THREE.Mesh(new THREE.BoxGeometry(7.2, 1.08, 1.35), darkWoodMat);
    counterBase.position.set(0, 0.54, 0);
    counterBase.castShadow = true;
    counterBase.receiveShadow = true;
    group.add(counterBase);

    // Vertical fluted timber slats on counter front
    const slatGeo = new THREE.BoxGeometry(0.11, 0.98, 0.06);
    for (let i = -16; i <= 16; i++) {
      const slat = new THREE.Mesh(slatGeo, i % 5 === 0 ? bronzeMat : darkWoodMat);
      slat.position.set(i * 0.21, 0.54, 0.7);
      group.add(slat);
    }

    // Dark marble counter top
    const counterTop = new THREE.Mesh(new THREE.BoxGeometry(7.5, 0.1, 1.6), marbleMat);
    counterTop.position.set(0, 1.13, 0);
    counterTop.receiveShadow = true;
    group.add(counterTop);

    // Dual-group commercial espresso machine in matte obsidian & antique bronze
    const machineGroup = new THREE.Group();
    const machineBody = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.72, 0.76), matteMetalMat);
    machineBody.position.set(0, 0.36, 0);
    machineBody.castShadow = true;
    machineGroup.add(machineBody);

    const machineTrim = new THREE.Mesh(new THREE.BoxGeometry(1.49, 0.06, 0.78), bronzeMat);
    machineTrim.position.set(0, 0.68, 0);
    machineGroup.add(machineTrim);

    // Two brass group heads + portafilter handles
    for (const gx of [-0.36, 0.36]) {
      const head = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.18, 20), bronzeMat);
      head.position.set(gx, 0.36, 0.42);
      machineGroup.add(head);
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.032, 0.32, 12), darkWoodMat);
      handle.rotation.x = Math.PI / 2;
      handle.position.set(gx, 0.26, 0.58);
      machineGroup.add(handle);
    }

    // Cup warmer stack atop espresso machine
    for (let cx = -0.45; cx <= 0.45; cx += 0.3) {
      const stackCup = new THREE.Mesh(
        new THREE.CylinderGeometry(0.07, 0.055, 0.12, 16),
        new THREE.MeshStandardMaterial({ color: 0xf0e8dc, roughness: 0.3 }),
      );
      stackCup.position.set(cx, 0.77, -0.05);
      machineGroup.add(stackCup);
    }

    machineGroup.position.set(-0.9, 1.18, -0.1);
    group.add(machineGroup);

    // Grinder beside machine
    const grinder = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.68, 20), matteMetalMat);
    grinder.position.set(0.35, 1.52, -0.15);
    group.add(grinder);
    const hopper = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.06, 0.3, 20),
      new THREE.MeshPhysicalMaterial({
        color: 0xd5bd96,
        transparent: true,
        opacity: 0.35,
        roughness: 0.1,
      }),
    );
    hopper.position.set(0.35, 1.98, -0.15);
    group.add(hopper);

    // Warm antique bronze pendant lights hovering above the bar
    for (const px of [-2.1, 0, 2.1]) {
      const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 2.4, 8), matteMetalMat);
      cord.position.set(px, 4.4, 0.15);
      group.add(cord);

      const shade = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.3, 28, 1, true), bronzeMat);
      shade.position.set(px, 3.15, 0.15);
      group.add(shade);

      const bulb = new THREE.Mesh(
        new THREE.SphereGeometry(0.085, 16, 12),
        new THREE.MeshBasicMaterial({ color: 0xffe4be }),
      );
      bulb.position.set(px, 3.04, 0.15);
      group.add(bulb);
    }

    // Back-bar bronze shelving with glowing recessed light & coffee canisters
    for (const sy of [2.1, 3.15]) {
      const shelf = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.06, 0.48), bronzeMat);
      shelf.position.set(0, sy, -2.85);
      group.add(shelf);

      for (let bx = -2.7; bx <= 2.7; bx += 0.9) {
        const jar = new THREE.Mesh(
          new THREE.CylinderGeometry(0.1, 0.1, 0.36 + Math.abs(Math.sin(bx)) * 0.16, 16),
          bx % 2 === 0 ? bronzeMat : marbleMat,
        );
        jar.position.set(bx, sy + 0.24, -2.82);
        group.add(jar);
      }
    }

    // Minimalist bar stools in front of counter
    for (const sx of [-2.2, -0.75, 0.75, 2.2]) {
      const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.26, 0.11, 24), velvetMat);
      seat.position.set(sx, 0.74, 1.38);
      group.add(seat);

      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.7, 12), bronzeMat);
      stem.position.set(sx, 0.36, 1.38);
      group.add(stem);

      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.03, 24), matteMetalMat);
      base.position.set(sx, 0.02, 1.38);
      group.add(base);
    }

    return group;
  }
}
