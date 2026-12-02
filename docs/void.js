// Chaos, modernized. https://github.com/bboxy450/bboxs
// CC0. If you reuse this, a credit and a link back are asked for:
// https://github.com/bboxy450/bboxs/blob/main/ATTRIBUTION.md
//
// The front-page figure: chaos, drawn twice.
//   - the butterfly: three points set off on Lorenz's equations (1963) from
//     starts a ten-thousandth apart. For a few seconds they fly as one line.
//     Then they part, and never agree again. That is what the word chaos means
//     in the science the movement took its name beside: a small cause, a large
//     effect, on a shape that never repeats. Every forty seconds they are set
//     back together and it happens again, differently.
//   - the star: the eight arrows of the chaos star behind it, turning slowly.
// Colours are the three stops of the octarine gradient and follow the theme.
// With reduced motion it draws one still frame. Without WebGL the static
// star underneath stays visible.
import * as THREE from './vendor/three.module.min.js';

const TAU = Math.PI * 2;
const TRAIL = 2200;          // points kept behind each head
const STEPS = 4, DT = 0.006; // integration steps per frame, and their size
const CYCLE = 40, FADE = 2;  // seconds before the three are set back together
const stage = document.querySelector('.stage');

// one midpoint step of the Lorenz system, sigma 10, rho 28, beta 8/3
function lorenz(p) {
  const f = (x, y, z) => [10 * (y - x), x * (28 - z) - y, x * y - 8 / 3 * z];
  const [a, b, c] = f(p[0], p[1], p[2]);
  const [d, e, g] = f(p[0] + a * DT / 2, p[1] + b * DT / 2, p[2] + c * DT / 2);
  p[0] += d * DT; p[1] += e * DT; p[2] += g * DT;
}

function start() {
  const light = matchMedia('(prefers-color-scheme: light)');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const canvas = renderer.domElement;
  canvas.setAttribute('aria-hidden', 'true');
  stage.append(canvas);
  stage.classList.add('live');

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(48, 1, 0.05, 60);
  camera.position.z = 4.2;
  const world = new THREE.Group();
  scene.add(world);

  // ---- palette, switched with the theme
  const names = ['uv', 'hot', 'acid'];
  const palette = () => light.matches
    ? { uv: 0x3f14bd, hot: 0x8f0048, acid: 0x344400, blend: THREE.NormalBlending, k: 0.85 }
    : { uv: 0xc3a8ff, hot: 0xff8cc0, acid: 0xd6f552, blend: THREE.AdditiveBlending, k: 1 };
  let pal = palette();

  // ---- the star: eight arrows from one centre
  const arrows = [];
  for (let k = 0; k < 8; k++) {
    const a = k * TAU / 8, tip = [1.62 * Math.cos(a), 1.62 * Math.sin(a)];
    arrows.push(0.2 * Math.cos(a), 0.2 * Math.sin(a), 0, tip[0], tip[1], 0);
    for (const s of [1, -1]) {
      const b = a + Math.PI - s * 0.45;
      arrows.push(tip[0], tip[1], 0, tip[0] + 0.2 * Math.cos(b), tip[1] + 0.2 * Math.sin(b), 0);
    }
  }
  const starGeo = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(arrows, 3));
  const starMat = new THREE.LineBasicMaterial({ transparent: true, depthWrite: false });
  const star = new THREE.LineSegments(starGeo, starMat);
  const hubGeo = new THREE.BufferGeometry().setFromPoints(
    Array.from({ length: 49 }, (_, i) => new THREE.Vector3(0.2 * Math.cos(i * TAU / 48), 0.2 * Math.sin(i * TAU / 48), 0)));
  star.add(new THREE.Line(hubGeo, starMat));
  star.position.z = -0.6;
  scene.add(star);

  // ---- the butterfly: three trails, bright at the head, gone at the tail
  const glow = document.createElement('canvas');
  glow.width = glow.height = 64;
  const g2 = glow.getContext('2d'), grad = g2.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, 'rgba(255,255,255,1)'); grad.addColorStop(0.25, 'rgba(255,255,255,.55)'); grad.addColorStop(1, 'rgba(255,255,255,0)');
  g2.fillStyle = grad; g2.fillRect(0, 0, 64, 64);
  const dot = new THREE.CanvasTexture(glow);

  const flies = names.map((name, i) => {
    const pos = new Float32Array(TRAIL * 3), rgba = new Float32Array(TRAIL * 4);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(rgba, 4));
    const mat = new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false });
    const head = new THREE.Sprite(new THREE.SpriteMaterial({ map: dot, transparent: true, depthWrite: false }));
    head.scale.setScalar(0.16);
    world.add(new THREE.Line(geo, mat), head);
    return { name, i, p: [0, 0, 0], pos, rgba, geo, mat, head };
  });

  const paint = () => {
    pal = palette();
    starMat.color.setHex(pal.uv); starMat.blending = pal.blend;
    const c = new THREE.Color();
    flies.forEach(f => {
      c.setHex(pal[f.name]);
      for (let j = 0; j < TRAIL; j++) f.rgba.set([c.r, c.g, c.b, Math.pow(1 - j / TRAIL, 1.6)], j * 4);
      f.geo.attributes.color.needsUpdate = true;
      f.mat.blending = pal.blend; f.head.material.blending = pal.blend; f.head.material.color.setHex(pal[f.name]);
    });
  };

  // the attractor sits upright: its two wings left and right, turned to scene units
  const put = (f, j) => f.pos.set([f.p[0] / 24, (f.p[2] - 25) / 24, f.p[1] / 24], j * 3);
  const reset = () => {
    const seed = [1 + Math.random() * 6, 1 + Math.random() * 6, 18 + Math.random() * 10];
    flies.forEach(f => {
      f.p = [seed[0] + f.i * 1e-4, seed[1], seed[2]];
      for (let j = 0; j < TRAIL; j++) put(f, j);
    });
  };
  const advance = steps => flies.forEach(f => {
    f.pos.copyWithin(steps * 3, 0, (TRAIL - steps) * 3);
    for (let s = steps - 1; s >= 0; s--) { lorenz(f.p); put(f, s); }
    f.head.position.set(f.pos[0], f.pos[1], f.pos[2]);
    f.geo.attributes.position.needsUpdate = true;
  });
  reset();
  paint();

  // ---- pointer, size, theme
  const aim = { x: 0, y: 0 };
  addEventListener('pointermove', e => { aim.x = e.clientX / innerWidth - 0.5; aim.y = e.clientY / innerHeight - 0.5; }, { passive: true });
  const size = () => {
    const w = canvas.clientWidth || 600, h = canvas.clientHeight || 600;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  };
  const draw = (t, age) => {
    const k = pal.k * Math.min(1, age / FADE, (CYCLE - age) / FADE);
    flies.forEach(f => { f.mat.opacity = Math.max(0, k); f.head.material.opacity = Math.max(0, k); });
    starMat.opacity = 0.38 * pal.k;
    star.rotation.z = t * 0.03;
    world.rotation.y += ((aim.x * 0.9 + t * 0.12) - world.rotation.y) * 0.05;
    world.rotation.x += ((0.12 + aim.y * 0.5) - world.rotation.x) * 0.05;
    renderer.render(scene, camera);
  };
  new ResizeObserver(() => { size(); if (still.matches) draw(0, CYCLE / 2); }).observe(stage);
  light.addEventListener('change', () => { paint(); if (still.matches) draw(0, CYCLE / 2); });

  size();
  if (still.matches) { for (let n = 0; n < TRAIL; n += STEPS) advance(STEPS); draw(0, CYCLE / 2); return; }

  let visible = true, born = performance.now();
  const t0 = born;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(stage);
  renderer.setAnimationLoop(now => {
    if (!visible || document.hidden) return;
    let age = (now - born) / 1000;
    if (age > CYCLE) { reset(); born = now; age = 0; }
    advance(STEPS);
    draw((now - t0) / 1000, age);
  });
}

if (stage) {
  try { start(); } catch (e) { stage.classList.remove('live'); console.warn('void: WebGL unavailable, keeping the still star', e); }
}
