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

function trace(pointAt, samples) {
  ink.beginPath();
  for (let point = 0; point <= samples; point++) {
    const [x, y] = pointAt(turn * point / samples);
    if (point === 0) ink.moveTo(x, y);
    else ink.lineTo(x, y);
  }
}

function dot(x, y, size) {
  ink.beginPath();
  ink.arc(x, y, size, 0, turn);
  ink.fill();
}

function draw(index) {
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

  // A fixed seed keeps the engraved grain stable between redraws.
  let seed = 21 + index;
  const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32);
  const path = paths[index];
  ink.strokeStyle = orbit;
  ink.fillStyle = orbit;
  for (let filament = 1; filament <= 76; filament++) {
    const i = filament / 76;
    trace(t => path(t, i), 220);
    ink.globalAlpha = filament % 9 === 0 ? .72 : .24 + .29 * random();
    ink.lineWidth = filament % 9 === 0 ? 1.5 : .8;
    ink.stroke();
  }
  for (let fleck = 0; fleck < 2500; fleck++) {
    const [x, y] = path(random() * turn, random());
    const spread = 50 * random() ** 2;
    const angle = random() * turn;
    ink.globalAlpha = .14 + .53 * random();
    dot(x + spread * cos(angle), y + spread * sin(angle), .35 + 1.55 * random() ** 3);
  }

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
  let fade;
  function show(step, animate = false) {
    cue.textContent = step.dataset.cue;
    canvas.setAttribute('aria-label', step.dataset.art);
    draw(Number(step.value));
    fade?.cancel();
    if (animate && !reducedMotion.matches) {
      fade = canvas.animate([{ opacity: .32 }, { opacity: 1 }],
        { duration: 650, easing: 'cubic-bezier(.22, 1, .36, 1)' });
    }
  }

  const selected = () => steps.querySelector(':checked');
  show(selected());
  plate.classList.add('is-drawn');
  steps.hidden = false;
  steps.addEventListener('change', event => show(event.target, true));
  scheme.addEventListener('change', () => show(selected()));
  reducedMotion.addEventListener('change', event => {
    if (event.matches) fade?.cancel();
  });
}
