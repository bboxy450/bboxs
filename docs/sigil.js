// Chaos, modernized. https://github.com/bboxy450/bboxs
// CC0. If you reuse this, a credit and a link back are asked for:
// https://github.com/bboxy450/bboxs/blob/main/ATTRIBUTION.md
//
// The sigil builder on the chaos page. One pure pipeline, no dependencies:
//
//   sentence -> normalise -> reduce -> place -> path -> SVG
//
//   normalise  keep A to Z, upper case
//   reduce     optionally drop vowels, then keep the first of each letter
//   place      wheel:  letter i sits at angle 2*pi*i/26 - pi/2 on a circle
//              square: letter i has value (i mod 9) + 1 and sits in that cell
//              kamea:  same value, cell taken from the magic square of Saturn
//   path       straight chords, or a Catmull-Rom spline through the points
//   fractal    optionally, a smaller copy of the whole path at every vertex,
//              and again on each copy. With k vertices the copies are scaled by
//              s = k^(-1/D), which gives the figure similarity dimension D.
//   prompt     the same letters and path, worded as a brief for an image model
//              or an LLM. The sentence itself is never put in the prompt.
//
// The mark starts at a ring and ends at a bar, the old convention.

const R = 90;                              // radius of the wheel, half-width of the grid
const VOWELS = new Set('AEIOU');
const SATURN = [4, 9, 2, 3, 5, 7, 8, 1, 6]; // rows of the kamea of Saturn
const ROWS = [1, 2, 3, 4, 5, 6, 7, 8, 9];

export const normalise = s => s.toUpperCase().replace(/[^A-Z]/g, '');

export function reduce(s, { vowels = true, repeats = true } = {}) {
  let out = [...s];
  if (vowels) {
    const kept = out.filter(c => !VOWELS.has(c));
    if (kept.length) out = kept;           // an all-vowel sentence keeps its vowels
  }
  if (repeats) out = out.filter((c, i) => out.indexOf(c) === i);
  return out.join('');
}

const index = c => c.charCodeAt(0) - 65;   // A = 0
export const value = c => index(c) % 9 + 1; // 1 to 9

function cell(n, layout) {                  // centre of the cell holding n
  const at = layout.indexOf(n), step = 2 * R / 3;
  return [(at % 3 - 1) * step, (Math.floor(at / 3) - 1) * step];
}

export function place(c, mode) {
  if (mode === 'wheel') {
    const a = 2 * Math.PI * index(c) / 26 - Math.PI / 2;
    return [R * Math.cos(a), R * Math.sin(a)];
  }
  return cell(value(c), mode === 'kamea' ? SATURN : ROWS);
}

const f = n => (Math.round(n * 10) / 10).toString();
const same = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.01;

function pathData(pts, smooth) {
  if (!pts.length) return '';
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 1; i < pts.length; i++) {
    const p1 = pts[i - 1], p2 = pts[i];
    if (!smooth) { d += ` L${f(p2[0])} ${f(p2[1])}`; continue; }
    const p0 = pts[i - 2] || p1, p3 = pts[i + 1] || p2;
    d += ` C${f(p1[0] + (p2[0] - p0[0]) / 6)} ${f(p1[1] + (p2[1] - p0[1]) / 6)}`
       + ` ${f(p2[0] - (p3[0] - p1[0]) / 6)} ${f(p2[1] - (p3[1] - p1[1]) / 6)}`
       + ` ${f(p2[0])} ${f(p2[1])}`;
  }
  return d;
}

// Each level is a list of polylines: the whole path copied onto every vertex
// of the level above, turned to face outward and scaled by s.
export function fractal(pts, depth, D = 1.5) {
  const k = pts.length;
  if (k < 2 || depth < 1) return { s: 0, levels: [] };
  const s = Math.pow(k, -1 / D), levels = [];
  const at = (f, [px, py]) => {
    const c = Math.cos(f.a), n = Math.sin(f.a);
    return [f.x + f.m * (c * px - n * py), f.y + f.m * (n * px + c * py)];
  };
  let frames = [{ x: 0, y: 0, a: 0, m: 1 }];
  for (let d = 0; d < depth && frames.length * k * k <= 20000; d++) {
    const next = [];
    for (const f of frames) {
      for (const p of pts) {
        const [x, y] = at(f, p);
        next.push({ x, y, a: f.a + (p[0] || p[1] ? Math.atan2(p[1], p[0]) + Math.PI / 2 : 0), m: f.m * s });
      }
    }
    levels.push(next.map(f => pts.map(p => at(f, p))));
    frames = next;
  }
  return { s, levels };
}

function guide(mode) {
  if (mode === 'wheel') {
    return `<circle r="${R}"/>` + [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map(c => {
      const [x, y] = place(c, mode);
      return `<text x="${f(x * 1.13)}" y="${f(y * 1.13)}">${c}</text>`;
    }).join('');
  }
  const layout = mode === 'kamea' ? SATURN : ROWS, s = 2 * R / 3;
  return `<rect x="${-R}" y="${-R}" width="${2 * R}" height="${2 * R}"/>`
    + `<path d="M${-R / 3} ${-R}V${R}M${R / 3} ${-R}V${R}M${-R} ${-R / 3}H${R}M${-R} ${R / 3}H${R}"/>`
    + layout.map((n, i) => `<text x="${f((i % 3 - 1) * s - s / 2 + 9)}" y="${f((Math.floor(i / 3) - 1) * s - s / 2 + 11)}">${n}</text>`).join('');
}

export function sigil(letters, { mode = 'wheel', smooth = false, guides = true, ink = 'currentColor', depth = 0 } = {}) {
  const raw = [...letters].map(c => place(c, mode));
  const pts = [], rings = [];
  raw.forEach(p => {                        // two letters in one cell: stay and mark it
    if (pts.length && same(pts[pts.length - 1], p)) rings.push(p); else pts.push(p);
  });
  let mark = '';
  if (pts.length) {
    const [x0, y0] = pts[0], [x1, y1] = pts[pts.length - 1];
    const prev = pts[pts.length - 2] || [x1, y1 + 1];
    const len = Math.hypot(x1 - prev[0], y1 - prev[1]) || 1;
    const nx = -(y1 - prev[1]) / len * 9, ny = (x1 - prev[0]) / len * 9;
    mark = `<path d="${pathData(pts, smooth)}"/>`
      + `<circle cx="${f(x0)}" cy="${f(y0)}" r="5" fill="var(--bg, #fff)"/>`
      + rings.map(p => `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="9"/>`).join('')
      + (pts.length > 1 ? `<path d="M${f(x1 - nx)} ${f(y1 - ny)}L${f(x1 + nx)} ${f(y1 + ny)}"/>` : '');
  }
  const { s, levels } = fractal(pts, depth);
  const copies = levels.map((level, i) =>
    `<path d="${level.map(line => pathData(line, smooth)).join('')}" stroke-width="${f(Math.max(3 * s ** (i + 1), 0.6))}"/>`).join('');
  const fit = levels.length ? 1 - s : 1;
  const g = guides ? `<g class="guide" fill="none" stroke="currentColor" stroke-width=".6" font-size="8" text-anchor="middle" dominant-baseline="middle">${guide(mode)}</g>` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-112 -112 224 224" role="img" aria-label="Sigil of the letters ${letters}">`
    + `<g transform="scale(${f(fit * 100) / 100})">` + g
    + `<g fill="none" stroke="${ink}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${copies}${mark}</g></g></svg>`;
}

const STYLES = {
  brush: 'black ink on rough paper, one loaded brush, dry edges where the stroke runs out',
  pen: 'automatic drawing in fine pen, a thin nervous line with small flourishes, early twentieth-century occult art',
  woodcut: 'heavy woodcut, solid black on cream, bold uneven edges',
  stone: 'cut into dark stone in shallow relief, lit from one side',
  neon: 'one glowing line on black, clean vector, soft bloom',
  chalk: 'white chalk on a slate floor, slightly smudged',
  wax: 'pressed into red sealing wax, seen from above',
};

// Where a point is, in words an image model can follow: a clock position on
// the wheel, a named cell on a square.
function where([x, y], mode) {
  if (mode === 'wheel') {
    const half = Math.round((Math.atan2(y, x) * 180 / Math.PI + 90 + 360) % 360 / 15) % 24;
    const hour = Math.floor(half / 2) || 12;
    return half % 2 ? `half past ${hour}` : `${hour} o'clock`;
  }
  const col = x < -1 ? 'left' : x > 1 ? 'right' : 'centre', row = y < -1 ? 'upper' : y > 1 ? 'lower' : 'middle';
  return row === 'middle' ? (col === 'centre' ? 'the centre' : `the middle ${col}`)
    : col === 'centre' ? (row === 'upper' ? 'the top centre' : 'the bottom centre') : `the ${row} ${col}`;
}

// A brief for an artist that is not you. It never carries the sentence. For an
// image model it carries no letters either: a named letter comes back drawn as
// that letter. The wording was tested on generated images; see ATTRIBUTION.md.
export function prompt(letters, { mode = 'wheel', style = 'brush', target = 'image', depth = 0 } = {}) {
  if (!letters) return '';
  const pts = [...letters].map(c => place(c, mode)).filter((p, i, a) => !i || !same(a[i - 1], p));
  const grow = depth > 0 && pts.length > 1
    ? [`Make it self-similar: at every turn of the line grow a smaller copy of the whole figure, facing outward, ${depth === 1 ? 'one level' : `${depth} levels`} deep and no deeper, each level finer than the last. The first figure stays dominant. The small copies carry no ring and no bar.`] : [];
  if (target === 'svg') {
    return [
      'Draw one sigil: a single abstract glyph for ritual use.',
      `Source letters, in order: ${[...letters].join(' ')}. Merge their strokes into one connected figure. Share stems and curves between letters, rotate and mirror them freely, and simplify until no letter can be read.`,
      `Skeleton to interpret, as an SVG path in a 224 by 224 square centred on 0,0: ${pathData(pts, false)}. Keep its order of turns and its overall balance. You may curve, thicken and taper the strokes.`,
      'Put one small open ring at the start of the line and one short bar across its end.',
      ...grow,
      `Style: ${STYLES[style]}.`,
      'Rules: one glyph, centred. No text elements, no border, no separate motifs.',
      'Output: one self-contained SVG, viewBox -112 -112 224 224, strokes only, nothing but the SVG in your reply.',
    ].join('\n\n');
  }
  const stops = pts.map(p => where(p, mode));
  const route = pts.length > 1
    ? `${mode === 'wheel' ? 'Picture a clock face filling the square. The line runs from rim to rim' : 'Picture the square cut into nine cells. The line runs from cell to cell'}: it starts at ${stops[0]}, goes to ${stops.slice(1, -1).map(s => `${s}, then to `).join('')}${stops[stops.length - 1]}, and ends there.`
    : `A single mark at ${stops[0]}.`;
  return [
    'Draw one sigil: a single abstract glyph for ritual use, made of line alone. It is not writing and spells nothing.',
    `${route} Make each of those places a bend in one continuous main stroke, in that order. Between them the line may bow, swell, thin and cross itself, and corners may be rounded or sharpened as the hand likes.`,
    'Put the only ring, small and open, on one tip of that stroke, and the only bar, short, across the other tip.',
    ...grow,
    `Style: ${STYLES[style]}.`,
    'Rules: one glyph, centred, with clear space round it. Two tones only. Nothing that looks like a letter or numeral of any alphabet; if the route begins to look like one, bend it until it does not. No separate motifs: no star, crescent, eye, dot or second ring. No border or frame. No face or figure.',
    'Output: one square image.',
  ].join('\n\n');
}

// strings of k letters over an alphabet of a: a!/(a-k)! without repeats, a^k with
function strings(k, a, repeats) {
  let n = 1n;
  for (let i = 0; i < k; i++) n *= BigInt(repeats ? a : Math.max(a - i, 1));
  return n;
}

function stats(letters, mode, a, repeats, depth) {
  const k = letters.length;
  if (!k) return '';
  const pts = [...letters].map(c => place(c, mode));
  let len = 0;
  for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  const n = strings(k, a, repeats);
  const bits = mode === 'wheel' ? Math.log2(Number(n)) : k * Math.log2(9);
  const nodes = mode === 'wheel'
    ? [...letters].map(c => index(c)).join(' → ')
    : [...letters].map(c => value(c)).join(' → ');
  const distinct = pts.filter((p, i) => !i || !same(pts[i - 1], p));
  const { s, levels } = fractal(distinct, depth);
  const self = levels.length
    ? `<tr><th>Self-similar</th><td>${distinct.length} copies per level at scale ${s.toFixed(3)}, ${levels.length} deep: `
      + `${levels.reduce((n, l) => n + l.length, 1).toLocaleString('en')} figures, dimension 1.5</td></tr>` : '';
  return `<tr><th>Nodes</th><td>${nodes}</td></tr>`
    + `<tr><th>Strokes</th><td>${Math.max(k - 1, 0)}</td></tr>`
    + `<tr><th>Length</th><td>${(len / R).toFixed(2)} R</td></tr>`
    + `<tr><th>Capacity</th><td>${bits.toFixed(1)} bits`
    + (mode === 'wheel' ? ` (one of ${n.toLocaleString('en')} possible strings)` : ' at most; letters share cells') + `</td></tr>` + self;
}

// Rule 3 of the design system (style.css): every h2 wears the sigil of its own
// words, reduced and drawn by the same functions the builder uses.
if (typeof document !== 'undefined') {
  for (const h of document.querySelectorAll('main h2')) {
    const letters = reduce(normalise(h.textContent));
    if (letters.length < 3) continue;
    const g = document.createElement('span');
    g.className = 'glyph';
    g.setAttribute('aria-hidden', 'true');
    g.innerHTML = sigil(letters, { smooth: true, guides: false });
    h.prepend(g);
  }
}

const root = typeof document !== 'undefined' && document.getElementById('sigil');
if (root) {
  const $ = n => root.querySelector(`[name=${n}]`);
  const out = root.querySelector('.sigil-out'), log = root.querySelector('.sigil-log'), brief = $('prompt');
  let letters = '';
  const opts = (extra = {}) => ({ mode: $('mode').value, smooth: $('smooth').checked, guides: $('guides').checked, depth: Number($('depth').value), ...extra });
  const draw = () => {
    const clean = normalise($('intent').value);
    letters = reduce(clean, { vowels: $('vowels').checked, repeats: $('repeats').checked });
    out.innerHTML = sigil(letters, opts());
    const thin = letters.length && letters.length < 4 ? ' Thin: under four letters makes a poor sigil. Use a phrase, or keep the vowels.' : '';
    log.innerHTML = `<tr><th>Normalised</th><td>${clean || '(nothing yet)'}</td></tr>`
      + `<tr><th>Reduced</th><td>${letters} <span>(${letters.length} of ${clean.length})${thin}</span></td></tr>`
      + stats(letters, $('mode').value, $('vowels').checked ? 21 : 26, !$('repeats').checked, Number($('depth').value));
    brief.value = prompt(letters, { mode: $('mode').value, style: $('style').value, target: $('target').value, depth: Number($('depth').value) });
  };
  root.addEventListener('input', draw);
  root.querySelector('.sigil-save').addEventListener('click', () => {
    const svg = sigil(letters, opts({ guides: false, ink: '#000' })).replace('var(--bg, #fff)', '#fff');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
    a.download = 'sigil.svg';
    a.click();
    URL.revokeObjectURL(a.href);
  });
  const copy = root.querySelector('.sigil-copy');
  copy.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(brief.value); } catch { brief.select(); document.execCommand('copy'); }
    copy.textContent = 'Copied';
    setTimeout(() => { copy.textContent = 'Copy the prompt'; }, 1500);
  });
  draw();
}
