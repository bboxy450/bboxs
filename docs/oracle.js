// Chaos, modernized. https://github.com/bboxy450/bboxs
// CC0. If you reuse this, a credit and a link back are asked for:
// https://github.com/bboxy450/bboxs/blob/main/ATTRIBUTION.md
//
// The two oracles on the chaos page. No dependencies.
//
//   Thoth: draws cards without replacement from the 78 and links each to
//          its note on the tarot page. For three cards it also reads the
//          centre card's dignity: same element strengthens, a friendly one
//          supports, the opposed one weakens (Fire and Water, Air and Earth).
//   I Ching: six throws of three coins, bottom line first. Heads counts 3,
//          tails 2, so a line is 6, 7, 8 or 9. 6 and 9 are changing lines.
//          The hexagram number comes from the King Wen table below.
//
// Randomness is crypto.getRandomValues, with rejection so no outcome is favoured.

function below(n) {                         // a fair integer in 0 .. n-1
  const limit = Math.floor(0x100000000 / n) * n, box = new Uint32Array(1);
  do crypto.getRandomValues(box); while (box[0] >= limit);
  return box[0] % n;
}

const TRUMPS = ['The Fool', 'The Magus', 'The Priestess', 'The Empress', 'The Emperor', 'The Hierophant',
  'The Lovers', 'The Chariot', 'Adjustment', 'The Hermit', 'Fortune', 'Lust', 'The Hanged Man', 'Death',
  'Art', 'The Devil', 'The Tower', 'The Star', 'The Moon', 'The Sun', 'The Aeon', 'The Universe'];
const RANKS = ['Ace', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten',
  'Knight', 'Queen', 'Prince', 'Princess'];
export const DECK = [...TRUMPS, ...['Wands', 'Cups', 'Swords', 'Disks'].flatMap(s => RANKS.map(r => `${r} of ${s}`))];

export function draw(n) {                   // n different cards, in order
  const deck = [...DECK], out = [];
  for (let i = 0; i < n; i++) out.push(deck.splice(below(deck.length), 1)[0]);
  return out;
}

const SUIT = { Wands: 'Fire', Cups: 'Water', Swords: 'Air', Disks: 'Earth' };
const TRUMP = { 'The Fool': 'Air', 'The Emperor': 'Fire', 'The Hierophant': 'Earth', 'The Lovers': 'Air',
  'The Chariot': 'Water', 'Adjustment': 'Air', 'The Hermit': 'Earth', 'Lust': 'Fire', 'The Hanged Man': 'Water',
  'Death': 'Water', 'Art': 'Fire', 'The Devil': 'Earth', 'The Star': 'Air', 'The Moon': 'Water',
  'The Aeon': 'Fire', 'The Universe': 'Earth' };   // the rest are planets and stand alone
const OPPOSED = { Fire: 'Water', Water: 'Fire', Air: 'Earth', Earth: 'Air' };

export const element = card => SUIT[card.split(' of ')[1]] || TRUMP[card] || null;

export function dignity([left, centre, right]) {
  const c = element(centre), l = element(left), r = element(right);
  if (!c) return `${centre} is a planetary trump and stands on its own.`;
  const effect = e => (!e ? 'stands apart' : e === c ? 'strengthens it' : e === OPPOSED[c] ? 'weakens it' : 'supports it');
  const side = (name, e) => `${name}${e ? ` (${e})` : ''} ${effect(e)}`;
  let out = `${centre} (${c}) is the matter. ${side(left, l)}. ${side(right, r)}.`;
  if (l && r && OPPOSED[l] === r) out += ' The two outer cards oppose each other and mostly cancel.';
  return out;
}

const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// Trigrams as three lines, bottom first, 1 = unbroken.
const TRIGRAMS = ['111', '100', '010', '001', '000', '011', '101', '110'];
const TRIGRAM_NAMES = ['Heaven', 'Thunder', 'Water', 'Mountain', 'Earth', 'Wind', 'Fire', 'Lake'];
// King Wen numbers: row = lower trigram, column = upper trigram, both in the order above.
const KING_WEN = [
  [1, 34, 5, 26, 11, 9, 14, 43],
  [25, 51, 3, 27, 24, 42, 21, 17],
  [6, 40, 29, 4, 7, 59, 64, 47],
  [33, 62, 39, 52, 15, 53, 56, 31],
  [12, 16, 8, 23, 2, 20, 35, 45],
  [44, 32, 48, 18, 46, 57, 50, 28],
  [13, 55, 63, 22, 36, 37, 30, 49],
  [10, 54, 60, 41, 19, 61, 38, 58],
];
const NAMES = ['', 'Qian, the creative', 'Kun, the receptive', 'Zhun, difficulty at the start', 'Meng, youthful folly',
  'Xu, waiting', 'Song, conflict', 'Shi, the army', 'Bi, holding together', 'Xiao Xu, small taming', 'Lü, treading',
  'Tai, peace', 'Pi, standstill', 'Tong Ren, fellowship', 'Da You, great possession', 'Qian, modesty', 'Yu, enthusiasm',
  'Sui, following', 'Gu, work on what is spoiled', 'Lin, approach', 'Guan, contemplation', 'Shi He, biting through',
  'Bi, grace', 'Bo, splitting apart', 'Fu, return', 'Wu Wang, innocence', 'Da Xu, great taming', 'Yi, nourishment',
  'Da Guo, great excess', 'Kan, the pit', 'Li, clinging fire', 'Xian, influence', 'Heng, duration', 'Dun, retreat',
  'Da Zhuang, great power', 'Jin, progress', 'Ming Yi, darkening of the light', 'Jia Ren, the family', 'Kui, opposition',
  'Jian, obstruction', 'Xie, deliverance', 'Sun, decrease', 'Yi, increase', 'Guai, breakthrough', 'Gou, coming to meet',
  'Cui, gathering', 'Sheng, pushing upward', 'Kun, exhaustion', 'Jing, the well', 'Ge, revolution', 'Ding, the cauldron',
  'Zhen, thunder', 'Gen, keeping still', 'Jian, gradual progress', 'Gui Mei, the marrying maiden', 'Feng, abundance',
  'Lü, the wanderer', 'Xun, the gentle wind', 'Dui, the joyous lake', 'Huan, dispersion', 'Jie, limitation',
  'Zhong Fu, inner truth', 'Xiao Guo, small excess', 'Ji Ji, after completion', 'Wei Ji, before completion'];

export function hexagram(bits) {            // bits: six of 0/1, bottom first
  const lower = TRIGRAMS.indexOf(bits.slice(0, 3).join('')), upper = TRIGRAMS.indexOf(bits.slice(3).join(''));
  const n = KING_WEN[lower][upper];
  return { n, name: NAMES[n], lower: TRIGRAM_NAMES[lower], upper: TRIGRAM_NAMES[upper] };
}

export function cast() {                    // six lines, each 6, 7, 8 or 9, bottom first
  return Array.from({ length: 6 }, () => 6 + below(2) + below(2) + below(2));
}

function lines(values, marks) {             // an SVG of six lines, top line drawn first
  let body = '';
  values.forEach((v, i) => {
    const y = 20 + (5 - i) * 22, yang = v % 2 === 1;
    body += yang ? `<path d="M10 ${y}H130"/>` : `<path d="M10 ${y}H58M82 ${y}H130"/>`;
    if (marks && v === 9) body += `<circle cx="70" cy="${y}" r="5" fill="var(--bg, #fff)"/>`;
    if (marks && v === 6) body += `<path d="M65 ${y - 5}L75 ${y + 5}M75 ${y - 5}L65 ${y + 5}" stroke-width="2"/>`;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 150" role="img" aria-label="Hexagram lines, top to bottom: ${[...values].reverse().join(' ')}">`
    + `<g fill="none" stroke="currentColor" stroke-width="8">${body}</g></svg>`;
}

function label(h) {
  return `<b>${h.n}. ${h.name}</b><span>${h.upper} over ${h.lower}</span>`;
}

const root = typeof document !== 'undefined' && document.getElementById('oracle');
if (root) {
  const cards = root.querySelector('.oracle-cards'), hex = root.querySelector('.oracle-hex');
  const SPREAD = ['Left', 'Centre', 'Right'], note = root.querySelector('.oracle-note');
  root.querySelectorAll('[data-draw]').forEach(button => button.addEventListener('click', () => {
    const n = Number(button.dataset.draw), drawn = draw(n);
    cards.innerHTML = drawn.map((c, i) =>
      `<li>${n === 3 ? `<span>${SPREAD[i]}</span>` : ''}<a href="tarot.html#${slug(c)}">${c}</a></li>`).join('');
    note.textContent = n === 3 ? dignity(drawn) : '';
  }));
  root.querySelector('[data-cast]').addEventListener('click', () => {
    const values = cast();
    const now = hexagram(values.map(v => v % 2));
    const changing = values.map((v, i) => (v === 6 || v === 9 ? i + 1 : 0)).filter(Boolean);
    let out = `<figure>${lines(values, true)}<figcaption>${label(now)}<span>Lines, bottom first: ${values.join(' ')}</span></figcaption></figure>`;
    if (changing.length) {
      const next = values.map(v => (v === 6 ? 7 : v === 9 ? 8 : v));
      out += `<figure>${lines(next, false)}<figcaption>${label(hexagram(next.map(v => v % 2)))}`
        + `<span>Becoming this. Changing: line ${changing.join(', ')}</span></figcaption></figure>`;
    } else {
      out += '<p>No changing lines. The situation is stable as shown.</p>';
    }
    hex.innerHTML = out;
  });
}
