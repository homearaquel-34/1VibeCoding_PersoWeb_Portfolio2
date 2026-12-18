/**
 * stage-visuals.js
 * Real-time 3D & Generative Visual Engine inspired by Creative Mints "Portfolio / Animation"
 * 1. Hero 3D Sculptural Concentric Cobalt + Refractive Magenta/Peach Glass Torus (Three.js)
 * 2. 4-Card Generative Topographic Fluid Wave Canvases (HTML5 2D Canvas)
 * 3. Split-Showcase 3D-Lit Beaded Mint & Peach Sphere Sculpture (HTML5 2D Canvas)
 */

import * as THREE from 'https://unpkg.com/three@0.164.1/build/three.module.js';

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ==========================================================================
   1. HERO 3D SCULPTURAL CONCENTRIC GLASS & COBALT TORUS (Three.js)
   ========================================================================== */
export function initHeroTorusStage() {
  const canvas = document.getElementById('torus-canvas');
  if (!canvas) return null;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
  } catch (_err) {
    // Graceful fallback if WebGL context is unavailable
    return null;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;

  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
  camera.position.set(0, 0.12, 8.2);

  // Build rich procedural studio HDR-like environment texture so glass & satin cobalt reflect realistically
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const envCanvas = document.createElement('canvas');
  envCanvas.width = 512;
  envCanvas.height = 256;
  const eCtx = envCanvas.getContext('2d');
  const bgGrad = eCtx.createLinearGradient(0, 0, 512, 256);
  bgGrad.addColorStop(0, '#041232');
  bgGrad.addColorStop(0.32, '#1A66CC');
  bgGrad.addColorStop(0.58, '#FF3E8E');
  bgGrad.addColorStop(0.82, '#FFB26B');
  bgGrad.addColorStop(1, '#050E26');
  eCtx.fillStyle = bgGrad;
  eCtx.fillRect(0, 0, 512, 256);

  // Add bright studio softbox specular strips for crisp glass rim highlights
  eCtx.fillStyle = 'rgba(255, 240, 220, 0.85)';
  eCtx.fillRect(70, 34, 150, 20);
  eCtx.fillStyle = 'rgba(92, 225, 255, 0.80)';
  eCtx.fillRect(290, 28, 140, 24);
  eCtx.fillStyle = 'rgba(255, 82, 168, 0.75)';
  eCtx.fillRect(180, 165, 190, 28);

  const envTex = new THREE.CanvasTexture(envCanvas);
  envTex.mapping = THREE.EquirectangularReflectionMapping;
  envTex.colorSpace = THREE.SRGBColorSpace;
  const envRT = pmremGenerator.fromEquirectangular(envTex);
  scene.environment = envRT.texture;

  // Root sculptural assembly tilted in 3/4 perspective like Dribbble Frame 01
  const sculptureGroup = new THREE.Group();
  sculptureGroup.position.set(0, 0.74, 0);
  sculptureGroup.rotation.set(0.36, -0.68, 0.24);
  scene.add(sculptureGroup);

  // 1A. Outer Satin Cobalt-Sapphire Stepped Architectural Shells
  const outerCobaltMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#0D419E'),
    roughness: 0.24,
    metalness: 0.22,
    clearcoat: 0.62,
    clearcoatRoughness: 0.22,
    sheen: 0.72,
    sheenColor: new THREE.Color('#4CC9F0'),
    envMapIntensity: 1.2,
  });

  const deepNavyShellMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#071D58'),
    roughness: 0.32,
    metalness: 0.28,
    clearcoat: 0.45,
    envMapIntensity: 0.95,
  });

  // Stepped outer ring 1 (primary cobalt bevel shell)
  const outerShellGeo = new THREE.TorusGeometry(1.78, 0.44, 64, 160);
  const outerShell = new THREE.Mesh(outerShellGeo, outerCobaltMat);
  outerShell.position.set(-0.08, -0.02, -0.16);
  outerShell.scale.set(1.03, 1.03, 0.82);
  sculptureGroup.add(outerShell);

  // Stepped rear deep-indigo offset shell (creates the layered stepped back ridge seen on the left of the shot)
  const rearShellGeo = new THREE.TorusGeometry(1.73, 0.40, 56, 140);
  const rearShell = new THREE.Mesh(rearShellGeo, deepNavyShellMat);
  rearShell.position.set(-0.28, -0.08, -0.52);
  rearShell.scale.set(1.0, 1.0, 0.78);
  sculptureGroup.add(rearShell);

  // Cyan-blue precision rim collar between cobalt shell and inner glass core
  const rimCollarMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#1B76C8'),
    emissive: new THREE.Color('#0A2B5E'),
    emissiveIntensity: 0.35,
    roughness: 0.18,
    metalness: 0.28,
    clearcoat: 0.85,
    envMapIntensity: 1.35,
  });
  const collarGeo = new THREE.TorusGeometry(1.66, 0.26, 48, 150);
  const collarMesh = new THREE.Mesh(collarGeo, rimCollarMat);
  collarMesh.position.set(0.03, 0.02, 0.06);
  sculptureGroup.add(collarMesh);

  // 1B. Seamless Glowing Warm Peach-Orange -> Hot Magenta -> Violet Inner Core
  const coreGeo = new THREE.TorusGeometry(1.38, 0.24, 56, 150);
  const posAttr = coreGeo.attributes.position;
  const colors = new Float32Array(posAttr.count * 3);
  const cOrange = new THREE.Color('#FFA958');
  const cMagenta = new THREE.Color('#E81E78');
  const cViolet = new THREE.Color('#4A128C');
  const tempColor = new THREE.Color();

  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i);
    const y = posAttr.getY(i);
    const theta = Math.atan2(y, x);
    // Continuous periodic trigonometric blend so there is zero seam around 360 degrees
    const warmMix = 0.5 + 0.5 * Math.sin(theta + 0.65);
    const deepMix = 0.5 + 0.5 * Math.cos(theta - 0.85);
    tempColor.copy(cMagenta).lerp(cOrange, warmMix * 0.88).lerp(cViolet, deepMix * 0.42);
    colors[i * 3] = tempColor.r;
    colors[i * 3 + 1] = tempColor.g;
    colors[i * 3 + 2] = tempColor.b;
  }
  coreGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const luminousCoreMat = new THREE.MeshPhysicalMaterial({
    vertexColors: true,
    roughness: 0.2,
    metalness: 0.08,
    emissive: new THREE.Color('#D81B60'),
    emissiveIntensity: 0.22,
    clearcoat: 0.9,
    envMapIntensity: 1.05,
  });

  const luminousCore = new THREE.Mesh(coreGeo, luminousCoreMat);
  luminousCore.position.set(0.08, 0.04, 0.14);
  luminousCore.scale.set(1, 1, 0.86);
  sculptureGroup.add(luminousCore);

  // 1C. Outer Translucent Refractive Glass Ring encapsulating the warm magenta/peach core
  const glassRingGeo = new THREE.TorusGeometry(1.45, 0.36, 64, 160);
  const refractiveGlassMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#FFC8E6'),
    transmission: 0.88,
    opacity: 1,
    transparent: true,
    roughness: 0.08,
    ior: 1.5,
    thickness: 1.25,
    attenuationColor: new THREE.Color('#E93B81'),
    attenuationDistance: 1.75,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    iridescence: 0.48,
    iridescenceIOR: 1.34,
    specularIntensity: 1.2,
    envMapIntensity: 1.45,
  });

  const glassRing = new THREE.Mesh(glassRingGeo, refractiveGlassMat);
  glassRing.position.set(0.12, 0.05, 0.24);
  glassRing.scale.set(1.01, 1.01, 0.82);
  sculptureGroup.add(glassRing);

  // 1D. Dynamic Multi-Point Theatrical Lighting (enables the Dribbble shadow-to-light intro sweep!)
  const ambientLight = new THREE.AmbientLight('#0B1D48', 0.55);
  scene.add(ambientLight);

  const cyanRimLight = new THREE.DirectionalLight('#4CC9F0', 3.4);
  cyanRimLight.position.set(-4.5, 4.2, 3.2);
  scene.add(cyanRimLight);

  const warmKeyLight = new THREE.PointLight('#FFA559', 16, 16, 1.6);
  warmKeyLight.position.set(1.2, 2.2, 3.6);
  scene.add(warmKeyLight);

  const magentaGlowLight = new THREE.PointLight('#FF2A85', 18, 16, 1.6);
  magentaGlowLight.position.set(2.8, -1.8, 3.2);
  scene.add(magentaGlowLight);

  const sapphireFillLight = new THREE.DirectionalLight('#2563EB', 2.2);
  sapphireFillLight.position.set(-3.0, -3.5, 2.0);
  scene.add(sapphireFillLight);

  // Resize management
  function handleResize() {
    const parent = canvas.parentElement;
    if (!parent) return;
    const w = parent.clientWidth;
    const h = parent.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / Math.max(h, 1);

    // Responsive framing so the torus floats cleanly below the top nav and above the lower subtitle
    if (w < 640) {
      camera.position.z = 13.8;
      sculptureGroup.position.y = 1.25;
    } else if (w < 1024) {
      camera.position.z = 12.4;
      sculptureGroup.position.y = 0.92;
    } else {
      camera.position.z = 11.75;
      sculptureGroup.position.y = 0.74;
    }
    camera.updateProjectionMatrix();
  }

  handleResize();
  window.addEventListener('resize', handleResize);

  // Pointer parallax & scroll reactivity
  const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
  window.addEventListener(
    'pointermove',
    (e) => {
      pointer.targetX = (e.clientX / window.innerWidth - 0.5) * 2;
      pointer.targetY = (e.clientY / window.innerHeight - 0.5) * 2;
    },
    { passive: true }
  );

  // Intro lighting sweep state (0 -> 1 over first 1.8s, replayable via Tour button!)
  let sweepProgress = prefersReducedMotion ? 1 : 0.02;
  let sweepStart = performance.now();

  function triggerLightingSweep() {
    if (prefersReducedMotion) return;
    sweepProgress = 0.01;
    sweepStart = performance.now();
  }

  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    if (sweepProgress < 1) {
      const elapsed = (performance.now() - sweepStart) / 1750;
      sweepProgress = Math.min(1, Math.max(0.02, 1 - Math.pow(1 - Math.min(elapsed, 1), 3)));
    }

    // Smooth pointer damping
    pointer.x += (pointer.targetX - pointer.x) * 0.045;
    pointer.y += (pointer.targetY - pointer.y) * 0.045;

    const scrollY = window.scrollY || 0;
    const scrollFactor = Math.min(scrollY / 900, 1.2);

    if (!prefersReducedMotion) {
      sculptureGroup.rotation.x = 0.36 + Math.sin(t * 0.45) * 0.04 + pointer.y * 0.1 + scrollFactor * 0.16;
      sculptureGroup.rotation.y = -0.68 + Math.cos(t * 0.38) * 0.07 + pointer.x * 0.15 + scrollFactor * 0.32;
      sculptureGroup.rotation.z = 0.24 + Math.sin(t * 0.3) * 0.03;

      // Subtle counter-breathing between glass core and cobalt shell
      glassRing.rotation.z = t * 0.14;
      luminousCore.rotation.z = -t * 0.11;

      // Orbiting internal specular highlights (matching Frame 1 -> Frame 2 lighting shift!)
      warmKeyLight.position.x = Math.cos(t * 0.7) * 2.2 + 0.6;
      warmKeyLight.position.y = Math.sin(t * 0.55) * 1.6 + 1.4;
      magentaGlowLight.position.x = Math.sin(t * 0.62) * 2.5 + 1.2;
    }

    // Apply dramatic silhouette-to-illumination sweep intensity
    cyanRimLight.intensity = 0.4 + 3.0 * sweepProgress;
    warmKeyLight.intensity = 0.5 + 14.5 * sweepProgress;
    magentaGlowLight.intensity = 0.5 + 15.0 * sweepProgress;
    luminousCoreMat.emissiveIntensity = 0.03 + 0.21 * sweepProgress;
    renderer.toneMappingExposure = 0.45 + 0.66 * sweepProgress;

    renderer.render(scene, camera);
  }

  animate();

  return {
    replaySweep: triggerLightingSweep,
  };
}

/* ==========================================================================
   2. GENERATIVE TOPOGRAPHIC FLUID WAVE CANVASES (4 Expanding Pillar Cards)
   Matches Card 03 "LINEA VOL. 1" cyan / cobalt / amber / violet wave strata
   ========================================================================== */
const PILLAR_PALETTES = [
  // 01: Leadership — Cobalt, Royal Indigo, Warm Gold, Ice Cyan
  ['#071A42', '#12408A', '#2B7AC9', '#64DFDF', '#E2A46B', '#F4C08E', '#4F46E5'],
  // 02: Fast-Track — Deep Navy, Emerald-Mint, Cyan, Amber-Peach
  ['#061B3A', '#0E5A7A', '#2EC4B6', '#72EFDD', '#E9A96B', '#FF7F50', '#3B82F6'],
  // 03: Athena & RCM (Default Active — exact Linea Vol. 1 palette!)
  ['#061539', '#103778', '#2274A5', '#5EDBCF', '#F3B562', '#E07A5F', '#6C63FF'],
  // 04: US Payer Portals — Midnight Sapphire, Violet, Magenta-Peach, Cyan
  ['#081438', '#1F3C88', '#4361EE', '#4CC9F0', '#F72585', '#F4A261', '#7209B7'],
];

export function initPillarWaveCanvases() {
  const canvases = Array.from(document.querySelectorAll('.pillar-wave-canvas'));
  if (canvases.length === 0) return;

  const states = canvases.map((canvas, idx) => {
    const ctx = canvas.getContext('2d');
    canvas.width = 300;
    canvas.height = 250;
    return {
      canvas,
      ctx,
      palette: PILLAR_PALETTES[idx % PILLAR_PALETTES.length],
      seed: idx * 1.9 + 0.7,
    };
  });

  function drawWaveCard(state, time) {
    const { ctx, canvas, palette, seed } = state;
    const w = canvas.width;
    const h = canvas.height;

    // Deep atmospheric base gradient
    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, palette[0]);
    bg.addColorStop(0.5, palette[1]);
    bg.addColorStop(1, '#040B1E');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Warm golden-amber diagonal atmospheric glow (top-left -> bottom-right ridge like Linea Vol. 1)
    const ridgeGlow = ctx.createRadialGradient(
      w * (0.28 + Math.sin(time * 0.4 + seed) * 0.06),
      h * 0.22,
      8,
      w * 0.45,
      h * 0.48,
      w * 0.78
    );
    ridgeGlow.addColorStop(0, 'rgba(255, 198, 122, 0.72)');
    ridgeGlow.addColorStop(0.38, 'rgba(224, 122, 95, 0.42)');
    ridgeGlow.addColorStop(0.72, 'rgba(94, 219, 207, 0.18)');
    ridgeGlow.addColorStop(1, 'rgba(6, 21, 57, 0)');
    ctx.fillStyle = ridgeGlow;
    ctx.fillRect(0, 0, w, h);

    // Draw 18 layered topographic fluid strata ribbons running diagonally
    const layers = 18;
    for (let i = 0; i < layers; i++) {
      const ratio = i / layers;
      ctx.beginPath();

      const baseOffset = -45 + ratio * (w + 95);
      for (let y = -10; y <= h + 10; y += 8) {
        const ny = y / h;
        const wave1 = Math.sin(ny * 5.2 + time * 0.85 + seed + i * 0.34) * 22;
        const wave2 = Math.cos(ny * 9.5 - time * 0.55 + i * 0.48) * 11;
        const diagonalShift = ny * 58;
        const x = baseOffset + diagonalShift + wave1 + wave2;
        if (y === -10) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      }

      // Alternate translucent filled fluid shelves and luminous contour hairlines
      const colorHex = palette[2 + (i % (palette.length - 2))];
      ctx.strokeStyle = colorHex;
      ctx.lineWidth = i % 3 === 0 ? 2.1 : 1.05;
      ctx.globalAlpha = i % 3 === 0 ? 0.78 : 0.38;
      ctx.stroke();

      // Subtle dark depth shadow next to major ridges
      if (i % 4 === 0) {
        ctx.lineTo(w + 40, h + 20);
        ctx.lineTo(w + 40, -20);
        ctx.closePath();
        ctx.fillStyle = i % 8 === 0 ? 'rgba(8, 25, 64, 0.24)' : 'rgba(94, 219, 207, 0.07)';
        ctx.globalAlpha = 1;
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  }

  // Render initial frame for all 4 cards
  states.forEach((s) => drawWaveCard(s, 1.2));

  if (prefersReducedMotion) return;

  let start = performance.now();
  function tick(now) {
    requestAnimationFrame(tick);
    const t = (now - start) * 0.001;
    // Animate only the active or hovered card to keep CPU whisper-quiet!
    states.forEach((s) => {
      const card = s.canvas.closest('.pillar-card');
      if (card && (card.classList.contains('is-active') || card.matches(':hover'))) {
        drawWaveCard(s, t);
      }
    });
  }
  requestAnimationFrame(tick);
}

/* ==========================================================================
   3. 3D-LIT BEADED SPHERES SCULPTURE CANVAS ('ART UNBOUND ODYSSEY' FRAME 07)
   Renders tactile mint-teal & warm peach beaded spheres reacting to active pillar
   ========================================================================== */
const BEAD_THEMES = {
  rcm: {
    bgTop: '#E99B63',
    bgBottom: '#0D3B38',
    mainBeadLight: '#B6F5E8',
    mainBeadMid: '#48A999',
    mainBeadDark: '#0D3B36',
    secBeadLight: '#FFD6B0',
    secBeadMid: '#D97F54',
    secBeadDark: '#4D2118',
    rotationOffset: 0,
  },
  payer: {
    bgTop: '#64B5F6',
    bgBottom: '#10254C',
    mainBeadLight: '#A8F0FF',
    mainBeadMid: '#2D8BBA',
    mainBeadDark: '#0B2A4A',
    secBeadLight: '#F8BBD0',
    secBeadMid: '#C2477A',
    secBeadDark: '#3F122B',
    rotationOffset: 0.65,
  },
  team: {
    bgTop: '#F4A261',
    bgBottom: '#1A2654',
    mainBeadLight: '#CCFBF1',
    mainBeadMid: '#38A3A5',
    mainBeadDark: '#0C2D3A',
    secBeadLight: '#FDE68A',
    secBeadMid: '#D97706',
    secBeadDark: '#451A03',
    rotationOffset: 1.3,
  },
};

export function initBeadedSpheresCanvas() {
  const canvas = document.getElementById('beaded-spheres-canvas');
  if (!canvas) return null;

  const ctx = canvas.getContext('2d');
  const size = 480;
  canvas.width = size;
  canvas.height = size;

  let currentThemeKey = 'rcm';
  let pulsePhase = 0;

  function drawBeadedSphere(cx, cy, radius, rows, themeColors, rotAngle) {
    // Soft ambient base sphere body underneath the beads
    const baseGrad = ctx.createRadialGradient(
      cx - radius * 0.32,
      cy - radius * 0.34,
      radius * 0.08,
      cx,
      cy,
      radius
    );
    baseGrad.addColorStop(0, themeColors.mid);
    baseGrad.addColorStop(0.7, themeColors.dark);
    baseGrad.addColorStop(1, '#041214');
    ctx.beginPath();
    ctx.arc(cx, cy, radius * 0.97, 0, Math.PI * 2);
    ctx.fillStyle = baseGrad;
    ctx.fill();

    // Generate 3D surface beads on hemisphere (front-facing z >= -0.12 sorted back-to-front)
    const beads = [];
    for (let r = 1; r < rows; r++) {
      const phi = (r / rows) * Math.PI;
      const sinPhi = Math.sin(phi);
      const cosPhi = Math.cos(phi);
      const cols = Math.max(6, Math.round(sinPhi * rows * 2));

      for (let c = 0; c < cols; c++) {
        const theta = (c / cols) * Math.PI * 2 + rotAngle;
        let x = sinPhi * Math.cos(theta);
        let y = cosPhi;
        let z = sinPhi * Math.sin(theta);

        // Slight 3D tilt towards viewer
        const tilt = 0.28;
        const ty = y * Math.cos(tilt) - z * Math.sin(tilt);
        const tz = y * Math.sin(tilt) + z * Math.cos(tilt);

        if (tz > -0.15) {
          beads.push({ x, y: ty, z: tz });
        }
      }
    }

    beads.sort((a, b) => a.z - b.z);

    const beadBaseRadius = (radius * Math.PI) / (rows * 2.15);

    for (let i = 0; i < beads.length; i++) {
      const b = beads[i];
      const px = cx + b.x * radius * 0.94;
      const py = cy + b.y * radius * 0.94;
      const br = beadBaseRadius * (0.76 + 0.32 * Math.max(0, b.z));

      // Directional lighting dot product from top-left warm studio key light
      const lightDot = Math.max(0, b.x * -0.45 + b.y * -0.55 + b.z * 0.7);

      const g = ctx.createRadialGradient(
        px - br * 0.32,
        py - br * 0.32,
        br * 0.1,
        px,
        py,
        br
      );
      if (lightDot > 0.35) {
        g.addColorStop(0, '#FFFFFF');
        g.addColorStop(0.28, themeColors.light);
        g.addColorStop(0.76, themeColors.mid);
        g.addColorStop(1, themeColors.dark);
      } else {
        g.addColorStop(0, themeColors.light);
        g.addColorStop(0.45, themeColors.mid);
        g.addColorStop(1, themeColors.dark);
      }

      ctx.beginPath();
      ctx.arc(px, py, br, 0, Math.PI * 2);
      ctx.fillStyle = g;
      ctx.fill();
    }
  }

  function render(angle) {
    const theme = BEAD_THEMES[currentThemeKey] || BEAD_THEMES.rcm;

    // Warm peach-orange -> deep emerald studio backdrop (matches Frame 07!)
    const bg = ctx.createLinearGradient(0, 0, size * 0.85, size);
    bg.addColorStop(0, theme.bgTop);
    bg.addColorStop(0.48, '#285653');
    bg.addColorStop(1, theme.bgBottom);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, size, size);

    // Soft glowing warm peach sphere blur in lower background
    const orbGlow = ctx.createRadialGradient(size * 0.65, size * 0.92, 12, size * 0.65, size * 0.92, 165);
    orbGlow.addColorStop(0, 'rgba(255, 200, 155, 0.92)');
    orbGlow.addColorStop(0.55, 'rgba(226, 145, 96, 0.45)');
    orbGlow.addColorStop(1, 'rgba(13, 59, 56, 0)');
    ctx.fillStyle = orbGlow;
    ctx.fillRect(0, 0, size, size);

    const rot = angle + theme.rotationOffset;

    // Secondary Warm-Peach Fine-Beaded Sphere (left background)
    drawBeadedSphere(
      size * 0.08,
      size * 0.56,
      size * 0.24,
      20,
      {
        light: theme.secBeadLight,
        mid: theme.secBeadMid,
        dark: theme.secBeadDark,
      },
      -rot * 0.8
    );

    // Upper-Left Medium Mint-Teal Beaded Sphere
    drawBeadedSphere(
      size * 0.37,
      size * 0.31,
      size * 0.27,
      16,
      {
        light: theme.mainBeadLight,
        mid: theme.mainBeadMid,
        dark: theme.mainBeadDark,
      },
      rot * 0.65
    );

    // Primary Foreground Large Mint-Teal Beaded Sphere (lower-right focal centerpiece)
    drawBeadedSphere(
      size * 0.66,
      size * 0.58,
      size * 0.39,
      17,
      {
        light: theme.mainBeadLight,
        mid: theme.mainBeadMid,
        dark: theme.mainBeadDark,
      },
      rot
    );
  }

  render(0.3);

  // Animate gently when visible in viewport
  let isVisible = false;
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries.some((e) => e.isIntersecting);
      },
      { threshold: 0.05 }
    );
    io.observe(canvas);
  }

  if (!prefersReducedMotion) {
    function loop() {
      requestAnimationFrame(loop);
      if (isVisible) {
        pulsePhase += 0.0045;
        render(0.3 + pulsePhase);
      }
    }
    requestAnimationFrame(loop);
  }

  return {
    setTheme(key) {
      currentThemeKey = key;
      render(0.3 + pulsePhase);
    },
  };
}
