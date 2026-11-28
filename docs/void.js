// Thelema, decoded. https://github.com/bboxy450/bboxs
// CC0. If you reuse this, a credit and a link back are asked for:
// https://github.com/bboxy450/bboxs/blob/main/ATTRIBUTION.md
//
// The front-page void. What is drawn, and why:
//   - the seal: the geometry of John Dee's Sigillum Dei Aemeth (ring of 40
//     cells, heptagon, heptagram, inner heptagon, pentagram), with Crowley's
//     unicursal hexagram and a red point (Hadit) at the centre;
//   - the tunnel: thirty rings for the thirty Aethyrs of the Enochian system,
//     named as in The Vision and the Voice, falling past you from TEX to LIL.
//     ZAX, the tenth, is the Abyss, and is red;
//   - the spirits: wisps that orbit the seal and leave trails.
// Colours follow the page theme. With reduced motion it draws one still frame.
// Without WebGL the static SVG sigil underneath stays visible.
import * as THREE from './vendor/three.module.min.js';

const AETHYRS = ['LIL', 'ARN', 'ZOM', 'PAZ', 'LIT', 'MAZ', 'DEO', 'ZID', 'ZIP', 'ZAX', 'ICH', 'LOE', 'ZIM', 'UTA', 'OXO',
  'LEA', 'TAN', 'ZEN', 'POP', 'KHR', 'ASP', 'LIN', 'TOR', 'NIA', 'UTI', 'DES', 'ZAA', 'BAG', 'RII', 'TEX'];
const TAU = Math.PI * 2;
const stage = document.querySelector('.stage');

function start() {
  const light = matchMedia('(prefers-color-scheme: light)');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const canvas = renderer.domElement;
  stage.append(canvas);
  stage.classList.add('live');

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(48, 1, 0.05, 60);
  camera.position.z = 4.2;

  // ---- palette, switched with the theme
  const mats = [];
  let pal;
  const palette = () => (pal = light.matches
    ? { uv: 0x5a2be6, gold: 0xa16800, red: 0xc9184a, green: 0x0b7a52, blue: 0x1c5fc4, blend: THREE.NormalBlending, k: 0.9 }
    : { uv: 0xa585ff, gold: 0xf5c451, red: 0xff5a7a, green: 0x4be0a4, blue: 0x6cb6ff, blend: THREE.AdditiveBlending, k: 1 });
  palette();
  const tint = (m, name, opacity) => { mats.push([m, name, opacity]); m.color.setHex(pal[name]); m.opacity = opacity * pal.k; m.blending = pal.blend; return m; };
  const lineMat = (name, opacity) => tint(new THREE.LineBasicMaterial({ transparent: true, depthWrite: false }), name, opacity);

  // ---- geometry helpers
  const ring = (r, n = 128) => new THREE.BufferGeometry().setFromPoints(
    Array.from({ length: n }, (_, i) => new THREE.Vector3(r * Math.sin(TAU * i / n), r * Math.cos(TAU * i / n), 0)));
  const star = (n, k, r) => new THREE.BufferGeometry().setFromPoints(
    Array.from({ length: n }, (_, i) => new THREE.Vector3(r * Math.sin(TAU * i * k / n), r * Math.cos(TAU * i * k / n), 0)));
  const ticks = (n, r1, r2) => new THREE.BufferGeometry().setFromPoints(
    Array.from({ length: n }, (_, i) => [r1, r2].map(r => new THREE.Vector3(r * Math.sin(TAU * i / n), r * Math.cos(TAU * i / n), 0))).flat());
  const glowTex = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const g = c.getContext('2d'), grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, '#fff'); grad.addColorStop(0.25, 'rgba(255,255,255,.55)'); grad.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grad; g.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  })();
  const glow = (name, size, opacity = 1) => {
    const s = new THREE.Sprite(tint(new THREE.SpriteMaterial({ map: glowTex, transparent: true, depthWrite: false }), name, opacity));
    s.scale.setScalar(size); return s;
  };

  // ---- the seal
  const seal = new THREE.Group();
  scene.add(seal);
  const layer = (speed, ...objs) => { const g = new THREE.Group(); g.userData.speed = speed; g.add(...objs); seal.add(g); return g; };
  layer(0.02, new THREE.LineLoop(ring(1), lineMat('uv', 0.9)), new THREE.LineLoop(ring(0.9), lineMat('uv', 0.6)),
    new THREE.LineSegments(ticks(40, 0.9, 1), lineMat('uv', 0.55)));
  layer(-0.035, new THREE.LineLoop(star(7, 1, 0.9), lineMat('gold', 0.75)), new THREE.LineLoop(star(7, 3, 0.9), lineMat('gold', 0.55)));
  layer(0.05, new THREE.LineLoop(star(7, 2, 0.62), lineMat('blue', 0.55)), new THREE.LineLoop(star(7, 1, 0.5), lineMat('uv', 0.8)));
  layer(-0.08, new THREE.LineLoop(star(5, 2, 0.46), lineMat('green', 0.7)), new THREE.LineLoop(ring(0.3, 64), lineMat('uv', 0.5)));
  const hex = [[0, 1], [0.866, -0.5], [-0.866, 0.5], [0, -1], [0.866, 0.5], [-0.866, -0.5]].map(([x, y]) => new THREE.Vector3(x * 0.26, y * 0.26, 0));
  layer(0.12, new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(hex), lineMat('gold', 1)));
  const had = glow('red', 0.22);
  seal.add(had, glow('uv', 2.6, 0.16));

  // ---- the thirty Aethyrs
  const GAP = 0.62, DEPTH = GAP * AETHYRS.length;
  const label = (text) => {
    const c = document.createElement('canvas'); c.width = 256; c.height = 80;
    const g = c.getContext('2d');
    g.font = '300 44px Sora, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff';
    g.letterSpacing = '10px'; g.fillText(text, 133, 42);
    return new THREE.CanvasTexture(c);
  };
  const aethyrs = AETHYRS.map((name, i) => {
    const g = new THREE.Group(), colour = name === 'ZAX' ? 'red' : i % 2 ? 'uv' : 'gold';
    const r = 1.35 + 0.012 * i;
    const line = new THREE.LineLoop(ring(r, 96), lineMat(colour, 1));
    const text = new THREE.Sprite(tint(new THREE.SpriteMaterial({ map: label(name), transparent: true, depthWrite: false }), colour, 1));
    const a = i * 2.39996; // golden angle, so the names spiral
    text.position.set(r * Math.cos(a), r * Math.sin(a), 0); text.scale.set(0.5, 0.156, 1);
    g.add(line, text); g.userData = { line, text, i }; scene.add(g);
    return g;
  });

  // ---- the spirits
  const TRAIL = 80;
  const spirits = ['uv', 'gold', 'green', 'blue', 'red', 'uv', 'gold', 'blue', 'uv', 'green', 'gold', 'uv'].map((name, i) => {
    const pos = new Float32Array(TRAIL * 3), col = new Float32Array(TRAIL * 4);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 4));
    const mat = new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false });
    const trail = new THREE.Line(geo, mat); trail.frustumCulled = false;
    const head = glow(name, 0.16);
    scene.add(trail, head);
    const r = (k) => Math.sin(i * 12.9898 + k * 78.233) * 43758.5453 % 1; // fixed per-spirit numbers
    return { name, pos, col, geo, mat, head, a: 0.21 + 0.13 * Math.abs(r(1)), b: 0.17 + 0.2 * Math.abs(r(2)), w: (i % 2 ? -1 : 1) * (0.25 + 0.3 * Math.abs(r(3))), p: TAU * r(4), q: TAU * r(5) };
  });
  const where = (s, t, out) => {
    const rad = 1.15 + 0.55 * Math.sin(s.a * t + s.p) + 0.12 * Math.sin(1.7 * t + s.q);
    const th = s.w * t + s.q;
    return out.set(rad * Math.cos(th), rad * Math.sin(th) * 0.92, 0.9 * Math.sin(s.b * t + s.p * 2));
  };
  const paint = () => {
    mats.forEach(([m, name, opacity]) => { m.color.setHex(pal[name]); m.blending = pal.blend; m.userData.o = opacity * pal.k; m.opacity = m.userData.o; m.needsUpdate = true; });
    const c = new THREE.Color();
    spirits.forEach(s => {
      c.setHex(pal[s.name]); s.mat.blending = pal.blend;
      for (let j = 0; j < TRAIL; j++) s.col.set([c.r, c.g, c.b, Math.pow(1 - j / TRAIL, 1.6) * pal.k], j * 4);
      s.geo.attributes.color.needsUpdate = true;
    });
    stars.material.color.setHex(light.matches ? pal.uv : 0xffffff); stars.material.opacity = light.matches ? 0.35 : 0.85; stars.material.blending = pal.blend;
  };

  // ---- stars
  const sp = new Float32Array(1600 * 3);
  for (let i = 0; i < 1600; i++) {
    const v = new THREE.Vector3().randomDirection().multiplyScalar(5 + 9 * Math.random());
    sp.set([v.x, v.y, v.z - 4], i * 3);
  }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(sp, 3));
  const stars = new THREE.Points(sg, new THREE.PointsMaterial({ size: 0.035, map: glowTex, transparent: true, depthWrite: false }));
  scene.add(stars);
  paint();

  // ---- pointer, size, theme
  const aim = { x: 0, y: 0 };
  addEventListener('pointermove', e => { aim.x = e.clientX / innerWidth - 0.5; aim.y = e.clientY / innerHeight - 0.5; }, { passive: true });
  const size = () => {
    const w = canvas.clientWidth || 600, h = canvas.clientHeight || 600;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  };
  new ResizeObserver(() => { size(); if (still.matches) frame(20); }).observe(stage);
  light.addEventListener('change', () => { palette(); paint(); if (still.matches) frame(20); });

  // ---- one frame at time t (seconds)
  const v = new THREE.Vector3();
  function frame(t) {
    seal.children.forEach(g => { if (g.userData.speed) g.rotation.z = t * g.userData.speed * TAU / 4; });
    seal.rotation.x += ((-0.32 + aim.y * 0.5) - seal.rotation.x) * 0.04;
    seal.rotation.y += ((aim.x * 0.7 + 0.18 * Math.sin(t * 0.2)) - seal.rotation.y) * 0.04;
    had.scale.setScalar(0.2 + 0.05 * Math.sin(t * 1.6));
    aethyrs.forEach(g => {
      // LIL is nearest the centre of things, TEX nearest the earth: you fall inward
      const z = ((g.userData.i * GAP + t * 0.22) % DEPTH + DEPTH) % DEPTH;
      g.position.z = 2.2 - z; g.rotation.z = g.userData.i * 0.4 + t * 0.03 * (g.userData.i % 2 ? 1 : -1);
      const fade = Math.min(1, z / 1.6) * Math.pow(1 - z / DEPTH, 1.4);
      g.userData.line.material.opacity = 0.55 * fade * pal.k;
      g.userData.text.material.opacity = 0.9 * fade * pal.k;
    });
    spirits.forEach(s => {
      for (let j = 0; j < TRAIL; j++) { where(s, t - j * 0.03, v); s.pos.set([v.x, v.y, v.z], j * 3); }
      s.head.position.set(s.pos[0], s.pos[1], s.pos[2]);
      s.geo.attributes.position.needsUpdate = true;
    });
    stars.rotation.z = t * 0.004; stars.rotation.y = aim.x * 0.05;
    renderer.render(scene, camera);
  }

  let visible = true, t0 = performance.now();
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(stage);
  size();
  if (still.matches) { frame(20); return; }
  renderer.setAnimationLoop(now => { if (visible && !document.hidden) frame(20 + (now - t0) / 1000); });
}

if (stage) {
  (document.fonts ? document.fonts.load('300 44px Sora').catch(() => {}) : Promise.resolve()).then(() => {
    try { start(); } catch (e) { stage.classList.remove('live'); console.warn('void: WebGL unavailable, keeping the still sigil', e); }
  });
}
