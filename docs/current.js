// Chaos, modernized. https://github.com/bboxy450/bboxs
// CC0. If you reuse this, a credit and a link back are asked for:
// https://github.com/bboxy450/bboxs/blob/main/ATTRIBUTION.md

const plate = document.querySelector('.current-plate');
const canvas = plate.querySelector('canvas');
const ink = canvas.getContext('2d');
const steps = document.querySelector('.current-steps');
const cue = document.querySelector('.current-cue');
const scheme = matchMedia('(prefers-color-scheme: light)');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const { sin, cos, PI } = Math;
const turn = 2 * PI;

// Each view bends the same bundle of filaments. The middle stays in place.
const paths = [
  // Arrive: a low basin around the body's vertical axis.
  (t, i) => {
    const r = .24 + .76 * i;
    return [r * (370 * cos(t) + 27 * sin(3 * t)),
      r * (108 * sin(t) + 58 * cos(2 * t + .8 * i)) + 55 * (i - .5)];
  },
  // Aim: two lobes pull against the same point.
  (t, i) => {
    const r = .24 + .76 * i;
    const x = r * (236 * sin(t) + 82 * sin(3 * t + 1.9 * i));
    const y = r * (136 * sin(2 * t) + 28 * cos(t + 4 * i));
    return [x + .62 * y, y - .43 * x];
  },
  // Release: an open coil sends its loose ends outward.
  (t, i) => {
    const a = t * (1.22 + .24 * i) + 1.8 * i;
    const r = (t / turn) ** 1.14 * (146 + 222 * i);
    return [r * cos(a), .68 * r * sin(a) - .18 * r * cos(a)];
  },
  // Return: paths cross and settle into repeating, imperfect rings.
  (t, i) => {
    const r = .20 + .80 * i;
    return [r * (269 * cos(t) + 66 * sin(2 * t + 1.8 * i)),
      r * (175 * sin(t) + 41 * cos(3 * t + 1.2 * i) - 58 * cos(t))];
  },
];

const filamentCount = 76;
const samples = 144;
const fleckCount = 1400;

// Sample each engraving once. Matching offsets identify the same strand or
// speck in all four shapes, including the join from Return back to Arrive.
function sampleShape(path) {
  const points = [];
  for (let line = 1; line <= filamentCount; line++) {
    for (let point = 0; point <= samples; point++) {
      points.push(...path(turn * point / samples, line / filamentCount));
    }
  }
  let seed = 21;
  const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32);
  for (let fleck = 0; fleck < fleckCount; fleck++) {
    const [x, y] = path(random() * turn, random());
    const spread = 50 * random() ** 2;
    const angle = random() * turn;
    points.push(x + spread * cos(angle), y + spread * sin(angle));
  }
  return Float32Array.from(points);
}

function dot(x, y, size) {
  ink.beginPath();
  ink.arc(x, y, size, 0, turn);
  ink.fill();
}

function draw(shapes, index, progress) {
  const colors = getComputedStyle(plate);
  const color = name => colors.getPropertyValue('--' + name).trim();
  const orbit = ink.createLinearGradient(-320, 160, 300, -150);
  orbit.addColorStop(0, color('uv'));
  orbit.addColorStop(.50, color('hot'));
  orbit.addColorStop(1, color('acid'));

  ink.clearRect(0, 0, canvas.width, canvas.height);
  ink.save();
  ink.translate(canvas.width / 2, canvas.height / 2);

  // The ruled plate stays fixed while the view changes.
  ink.strokeStyle = color('uv');
  ink.lineWidth = 1;
  ink.globalAlpha = .26;
  for (const radius of [78, 157, 242, 292]) {
    ink.setLineDash(radius === 292 ? [2, 7] : []);
    ink.beginPath();
    ink.arc(0, 0, radius, 0, turn);
    ink.stroke();
  }
  ink.setLineDash([]);
  ink.beginPath();
  for (let tick = 0; tick < 120; tick++) {
    const t = tick * turn / 120;
    const inner = tick % 15 === 0 ? 255 : 276;
    ink.moveTo(inner * cos(t), inner * sin(t));
    ink.lineTo(284 * cos(t), 284 * sin(t));
  }
  ink.moveTo(-428, 0);
  ink.lineTo(428, 0);
  ink.moveTo(0, -312);
  ink.lineTo(0, 312);
  ink.stroke();

  const from = shapes[index];
  const to = shapes[(index + 1) % shapes.length];
  // Zero velocity and acceleration where one breath meets the next.
  const mix = progress ** 3 * (progress * (6 * progress - 15) + 10);
  let offset = 0;
  function coordinate() {
    const at = offset++;
    return from[at] + mix * (to[at] - from[at]);
  }

  ink.save();
  // The bundle expands on the inhale, rests full, contracts, then rests empty.
  const fullness = [0, 1, 1, 0];
  const scale = .84 + .16 * (fullness[index] + mix * (fullness[(index + 1) % 4] - fullness[index]));
  ink.scale(scale, scale);
  ink.strokeStyle = orbit;
  ink.fillStyle = orbit;
  for (let line = 1; line <= filamentCount; line++) {
    ink.beginPath();
    ink.moveTo(coordinate(), coordinate());
    for (let point = 1; point <= samples; point++) ink.lineTo(coordinate(), coordinate());
    ink.globalAlpha = line % 9 === 0 ? .72 : .34;
    ink.lineWidth = line % 9 === 0 ? 1.5 : .8;
    ink.stroke();
  }
  ink.globalAlpha = .5;
  for (let fleck = 0; fleck < fleckCount; fleck++) {
    const size = fleck % 7 === 0 ? 2.3 : 1.2;
    ink.fillRect(coordinate(), coordinate(), size, size);
  }
  ink.restore();

  ink.globalAlpha = .58;
  ink.strokeStyle = color('acid');
  ink.lineWidth = 1;
  ink.beginPath();
  for (let ray = 0; ray < 8; ray++) {
    const t = ray * turn / 8;
    const length = ray % 2 === 0 ? 28 : 13;
    ink.moveTo(8 * cos(t), 8 * sin(t));
    ink.lineTo(length * cos(t), length * sin(t));
    const [x, y] = [306 * cos(t), 306 * sin(t)];
    ink.moveTo(x - 3, y);
    ink.lineTo(x, y - 3);
    ink.lineTo(x + 3, y);
    ink.lineTo(x, y + 3);
    ink.closePath();
  }
  ink.stroke();
  ink.globalAlpha = 1;
  ink.fillStyle = color('acid');
  dot(0, 0, 3);
  ink.restore();
}

if (ink) {
  const shapes = paths.map(sampleShape);
  const radios = [...steps.querySelectorAll('input')];
  const phases = ['Breathe in', 'Rest full', 'Breathe out', 'Rest empty'];
  const phaseLabel = steps.querySelector('.breath-phase');
  // Stack the phrases in one grid cell so their longest line reserves its space.
  function phrases(container, words) {
    const layers = words.map((word, index) => {
      const span = document.createElement('span');
      span.textContent = word;
      span.setAttribute('aria-hidden', String(index !== 0));
      return span;
    });
    container.replaceChildren(...layers);
    return layers;
  }
  const cues = phrases(cue, radios.map(step => step.dataset.cue));
  const labels = phrases(phaseLabel, phases);
  const beats = [...steps.querySelectorAll('.breath-beats i')];
  const toggle = steps.querySelector('button');
  const beatTime = 1000; // Each illuminated mark lasts one second.
  const phaseTime = beats.length * beatTime;
  let elapsed = Number(steps.querySelector(':checked').value) * phaseTime;
  let playing = !reducedMotion.matches;
  let previous = null;
  let frame;
  let beat = -1;
  let phase = -1;
  let afterimage;

  function dissolveDrawing() {
    if (reducedMotion.matches) return;
    const still = canvas.cloneNode(false);
    still.setAttribute('aria-hidden', 'true');
    const snapshot = still.getContext('2d');
    if (!snapshot) return;
    snapshot.globalAlpha = Number(getComputedStyle(canvas).opacity);
    snapshot.drawImage(canvas, 0, 0);
    if (afterimage) {
      snapshot.globalAlpha = Number(getComputedStyle(afterimage).opacity);
      snapshot.drawImage(afterimage, 0, 0);
      afterimage.remove();
    }
    plate.append(still);
    afterimage = still;
    const timing = { duration: 900, easing: 'ease-in-out' };
    canvas.getAnimations().forEach(animation => animation.cancel());
    canvas.animate([{ opacity: 0 }, { opacity: 1 }], timing);
    const fade = still.animate([{ opacity: 1 }, { opacity: 0 }], { ...timing, fill: 'forwards' });
    fade.onfinish = () => {
      still.remove();
      if (afterimage === still) afterimage = undefined;
    };
  }

  function paint(force = false) {
    const index = Math.floor(elapsed / phaseTime);
    const within = elapsed % phaseTime;
    const changed = index !== phase;
    if (changed) {
      phase = index;
      const step = radios[index];
      step.checked = true;
      for (const layers of [cues, labels]) {
        layers.forEach((layer, i) => layer.setAttribute('aria-hidden', String(i !== index)));
      }
      canvas.setAttribute('aria-label', step.dataset.art);
    }
    const nextBeat = Math.floor(within / beatTime);
    if (nextBeat !== beat) {
      beat = nextBeat;
      beats.forEach((mark, i) => mark.classList.toggle('lit', i === beat));
    }
    if (force || changed || !reducedMotion.matches) {
      draw(shapes, index, reducedMotion.matches ? 0 : within / phaseTime);
    }
  }

  function tick(now) {
    if (previous !== null) elapsed = (elapsed + now - previous) % (phaseTime * phases.length);
    previous = now;
    paint();
    frame = requestAnimationFrame(tick);
  }

  function sync() {
    cancelAnimationFrame(frame);
    previous = null;
    toggle.textContent = playing ? 'Pause loop' : 'Play loop';
    paint(true);
    if (playing && !document.hidden) frame = requestAnimationFrame(tick);
  }

  toggle.addEventListener('click', () => { playing = !playing; sync(); });
  steps.addEventListener('change', event => {
    dissolveDrawing();
    playing = false;
    elapsed = Number(event.target.value) * phaseTime;
    sync();
  });
  scheme.addEventListener('change', () => paint(true));
  document.addEventListener('visibilitychange', sync);
  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches) {
      playing = false;
      canvas.getAnimations().forEach(animation => animation.cancel());
      afterimage?.remove();
      afterimage = undefined;
    }
    sync();
  });
  sync();
  plate.classList.add('is-drawn');
  steps.hidden = false;
}
