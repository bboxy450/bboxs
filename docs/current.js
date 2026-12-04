// Chaos, modernized. https://github.com/bboxy450/bboxs
// CC0. If you reuse this, a credit and a link back are asked for:
// https://github.com/bboxy450/bboxs/blob/main/ATTRIBUTION.md

const plate = document.querySelector('.current-plate');
const canvas = plate.querySelector('canvas');
const ink = canvas.getContext('2d');
const { sin, cos, PI } = Math;
const turn = 2 * PI;
const filamentCount = 52;
const samples = 145;
const fleckCount = 760;
const unit = 265;

// These are the equations printed on the plate. t follows a strand, s picks
// the strand, and phi is the angle of the 24-second clock.
const curves = [
  (t, s, phi) => {
    const r = s * (1 + .16 * cos(3 * t - phi - 2 * s));
    return [1.16 * r * cos(t), .61 * r * sin(t)];
  },
  (t, s, phi) => [s * sin(2 * t + phi + 2 * s), .85 * s * sin(3 * t)],
  (t, s, phi) => {
    const r = s * t / turn;
    const a = (1.75 + s / 2) * t + phi + 3 * s;
    return [1.13 * r * cos(a), .86 * r * sin(a)];
  },
  (t, s, phi) => {
    const r = s * cos(4 * t + 2 * s);
    const a = t + .22 * sin(phi + 3 * s);
    return [r * cos(a), r * sin(a)];
  },
];

// Shared parameter samples keep every strand and fleck matched during a morph.
const parameters = [];
for (let line = 0; line < filamentCount; line++) {
  const s = .24 + .76 * line / (filamentCount - 1);
  for (let point = 0; point < samples; point++) {
    parameters.push([turn * point / (samples - 1), s, 0, 0]);
  }
}
let seed = 21;
const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32);
for (let fleck = 0; fleck < fleckCount; fleck++) {
  const t = random() * turn;
  const s = .24 + .76 * random();
  const spread = 37 * random() ** 2;
  const a = random() * turn;
  parameters.push([t, s, spread * cos(a), spread * sin(a)]);
}

function sampleShape(curve, phi, scale, points) {
  let offset = 0;
  for (const [t, s, dx, dy] of parameters) {
    const [x, y] = curve(t, s, phi);
    points[offset++] = scale * (unit * x + dx);
    points[offset++] = scale * (unit * y + dy);
  }
}

// Smootherstep meets both endpoints with zero first and second derivatives.
const smooth = p => p ** 3 * (p * (6 * p - 15) + 10);
const lerp = (from, to, weight) => from + weight * (to - from);

function dot(x, y, size) {
  ink.beginPath();
  ink.arc(x, y, size, 0, turn);
  ink.fill();
}

function draw(points) {
  const colors = getComputedStyle(plate);
  const color = name => colors.getPropertyValue('--' + name).trim();
  const orbit = ink.createLinearGradient(-320, -160, 300, 150);
  orbit.addColorStop(0, color('uv'));
  orbit.addColorStop(.50, color('hot'));
  orbit.addColorStop(1, color('acid'));

  ink.clearRect(0, 0, canvas.width, canvas.height);
  ink.save();
  ink.translate(canvas.width / 2, canvas.height / 2);
  ink.scale(1, -1);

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

  let offset = 0;
  ink.strokeStyle = orbit;
  ink.fillStyle = orbit;
  for (let line = 0; line < filamentCount; line++) {
    const accent = line % 8 === 3 || line === filamentCount - 1;
    ink.beginPath();
    ink.moveTo(points[offset++], points[offset++]);
    for (let point = 1; point < samples; point++) {
      ink.lineTo(points[offset++], points[offset++]);
    }
    ink.globalAlpha = accent ? .84 : .35;
    ink.lineWidth = accent ? 1.55 : .8;
    ink.stroke();
  }
  ink.globalAlpha = .58;
  for (let fleck = 0; fleck < fleckCount; fleck++) {
    const size = fleck % 7 === 0 ? 2.2 : 1.1;
    ink.fillRect(points[offset++], points[offset++], size, size);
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
  const controls = document.querySelector('.current-controls');
  const steps = controls.querySelector('.current-steps');
  const radios = [...steps.querySelectorAll('input')];
  const toggle = controls.querySelector('button');
  const meter = controls.querySelector('.current-count span');
  const phaseLabel = controls.querySelector('.breath-phase');
  const cue = document.querySelector('.current-cue');
  const equations = [...document.querySelectorAll('.current-equation')];
  const blend = document.querySelector('.current-blend');
  const pair = blend.querySelector('.current-pair');
  const weightLabel = blend.querySelector('.current-weight');
  const scheme = matchMedia('(prefers-color-scheme: light)');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const phaseTime = 6000;
  const loopTime = phaseTime * curves.length;
  const manualTime = 1250;
  const fullness = [0, 1, 1, 0];
  const first = new Float32Array(parameters.length * 2);
  const second = new Float32Array(first.length);
  const drawing = new Float32Array(first.length);
  let elapsed = Number(steps.querySelector(':checked').value) * phaseTime;
  let playing = !reducedMotion.matches;
  let previous = null;
  let frame;
  let phase = -1;
  let transition;

  function paint(force = false) {
    const index = Math.floor(elapsed / phaseTime);
    const next = (index + 1) % curves.length;
    const breath = elapsed % phaseTime / phaseTime;
    const phaseChanged = index !== phase;
    if (phaseChanged) {
      phase = index;
      const step = radios[index];
      step.checked = true;
      cue.textContent = step.dataset.cue;
      phaseLabel.textContent = step.dataset.phase;
      canvas.setAttribute('aria-label', step.dataset.art);
      equations.forEach((equation, i) => equation.setAttribute('aria-hidden', String(i !== index)));
    }
    meter.style.transform = 'scaleX(' + breath + ')';

    const still = reducedMotion.matches;
    const phaseBlend = still ? 0 : smooth(Math.max(0, (breath - 1 / 3) * 1.5));
    const weight = transition ? smooth(transition.age / manualTime) : phaseBlend;
    const fromName = transition ? 'Current shape' : radios[index].dataset.name;
    const toName = radios[transition ? index : next].dataset.name;
    const name = weight > 0 || transition ? fromName + ' → ' + toName : fromName;
    const reading = 'λ = ' + weight.toFixed(2);
    if (pair.textContent !== name) pair.textContent = name;
    if (weightLabel.textContent !== reading) weightLabel.textContent = reading;

    if (!force && !phaseChanged && still) return;
    const clock = elapsed / loopTime;
    const phi = turn * clock;
    const scale = .84 + .16 * lerp(fullness[index], fullness[next], still ? 0 : smooth(breath));
    const from = transition ? transition.from : first;
    if (transition) {
      sampleShape(curves[index], phi, scale, second);
    } else {
      sampleShape(curves[index], phi, scale, first);
      if (weight > 0) sampleShape(curves[next], phi, scale, second);
    }
    if (weight === 0) {
      drawing.set(from);
    } else {
      for (let offset = 0; offset < drawing.length; offset++) {
        drawing[offset] = lerp(from[offset], second[offset], weight);
      }
    }
    draw(drawing);
  }

  function tick(now) {
    const delta = previous === null ? 0 : now - previous;
    previous = now;
    if (transition) {
      transition.age += delta;
      if (transition.age >= manualTime) transition = undefined;
    } else if (playing) {
      elapsed = (elapsed + delta) % loopTime;
    }
    paint();
    if (playing || transition) frame = requestAnimationFrame(tick);
  }

  function sync() {
    cancelAnimationFrame(frame);
    previous = null;
    toggle.textContent = playing ? 'Pause' : 'Play';
    paint(true);
    if ((playing || transition) && !document.hidden) frame = requestAnimationFrame(tick);
  }

  toggle.addEventListener('click', () => { playing = !playing; sync(); });
  steps.addEventListener('change', event => {
    transition = reducedMotion.matches ? undefined : { from: drawing.slice(), age: 0 };
    playing = false;
    elapsed = Number(event.target.value) * phaseTime;
    sync();
  });
  scheme.addEventListener('change', () => paint(true));
  document.addEventListener('visibilitychange', sync);
  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches) {
      playing = false;
      transition = undefined;
    }
    sync();
  });
  sync();
  plate.classList.add('is-drawn');
  blend.hidden = false;
  controls.hidden = false;
}
