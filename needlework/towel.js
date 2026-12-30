// A rushnyk for each seed. Every end is worked from its middle outwards, so
// it is the same on both sides, and its bands, hem and fringe share one count.

import { stream } from './seed.js';
import { signs, DEEP, BROAD } from './signs.js';

const BONE = '#e8e2d2', GOLD = '#dcba67', COPPER = '#c5824f';
const HIGH = 50, HALF = 28, END = HALF * 2 + 1;
/** Stitches across the whole towel. */
export const WIDE = 151;
/** The rows that the flowers have: over them a band, under them the hem. */
const TOP = 7, FOOT = 34;

/** The pixels of one cross in a square of `cell`: two arms, or a block where there is no room for them. */
function cross(cell) {
  if (cell === 2) return [[0, 0, 1, 1], [1, 1, 1, 1]];
  if (cell === 3) return [[0, 0, 2, 2]];
  const thick = Math.ceil(cell / 5), long = cell - Math.max(1, Math.round(cell / 5));
  return Array.from({ length: long }, (_, y) => {
    const left = Math.min(y, long - thick), right = Math.max(0, long - thick - y);
    return left === right ? [[left, y, thick, 1]] : [[left, y, thick, 1], [right, y, thick, 1]];
  }).flat();
}

/**
 * Two mirrored ends and the folds between them, 151 stitches by 50, each in a
 * square of 4 pixels until `size` says another. `sew(name, still)` unpicks the
 * field of both ends and sews it again as that sign, or with no name as it was
 * woven; `still` does it at once.
 */
export function weaveTowel(canvas, seed) {
  const random = stream(seed ^ 0xd7aec);
  const chance = (p) => random() < p;
  const whole = (from, to) => from + Math.floor(random() * (to - from + 1));
  const pick = (list) => list[Math.floor(random() * list.length)];
  /** Which thread is main and which are for accents, in one part of the work. */
  const threads = (plain) => {
    const [g, c] = chance(0.6) ? [GOLD, COPPER] : [COPPER, GOLD];
    return chance(plain) ? { '#': BONE, g, c } : { '#': g, g: BONE, c };
  };

  // ---- One end, counted from its middle: every stitch has its reflection. ----
  const cells = Array(END * HIGH).fill(null);
  const put = (x, y, ink) => {
    if (Math.abs(x) > HALF || y < 0 || y >= HIGH) return;
    cells[y * END + HALF + x] = ink; cells[y * END + HALF - x] = ink;
  };
  /** Sews `rule(e, y)` about an upright axis at `cx`, on ground that is cleared one stitch round it. */
  const sew = (cx, top, wide, high, inks, rule) => {
    const on = [];
    for (let y = 0; y < high; y++) for (let e = 0; e <= wide; e++) { const c = rule(e, y); if (c) on.push([e, y + top, inks[c]]); }
    for (const [e, y] of on) for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) if (y + b >= TOP - 1 && y + b <= FOOT) for (const s of [-1, 1]) put(cx + s * (e + a), y + b, null);
    for (const [e, y, ink] of on) for (const s of [-1, 1]) put(cx + s * e, y, ink);
  };

  // ---- Pieces. Each is a rule, made once and sewn wherever it is wanted. ----
  /** A star or rose of radius r: rings of thread by one of four measures, with its axes or diagonals cut. */
  function medallion(r) {
    const measure = pick([(a, b) => a + b, (a, b) => Math.max(a, b), (a, b) => Math.max(a, b, Math.ceil((a + b) * 0.7)), (a, b) => Math.round(Math.hypot(a, b))]);
    const rings = [pick(['g', 'c', '#'])];
    for (let i = 1; i <= r; i++) rings.push(i === r ? '#' : rings[i - 1] === null ? pick(['#', 'g', 'c']) : pick([null, null, '#', 'g', 'c']));
    const cut = whole(0, 3), star = chance(0.5), wing = whole(1, 2);
    return { wide: r, high: r * 2 + 1, rule(e, y) {
      const b = Math.abs(y - r), low = Math.min(e, b), far = Math.max(e, b) - low, n = Math.max(e, b);
      if (n === 0) return 'g';
      if (star) {
        // The eight-pointed star: eight leaning petals, open, whole or veined.
        const long = Math.max(1, Math.ceil(r / 2)), petal = low > 0 && low <= long && far > 0 && far <= Math.max(1, r - long);
        if (petal) return cut === 1 && r > 4 && low > 1 && low < long && far > 1 ? 'c' : '#';
        return cut === 2 && low === 0 && far >= r - wing ? 'g' : cut === 3 && far === 0 && n > long && n < r ? 'c' : null;
      }
      if ((cut === 1 && low === 0) || (cut === 2 && far === 0)) return n < r - 1 ? 'c' : null;
      const at = measure(e, b);
      return at > r ? null : rings[at];
    } };
  }
  /** A flower that opens upwards, w stitches to each side. */
  function flower(w) {
    const kind = pick(['tulip', 'tulip', 'lily', 'lily', 'pomegranate', 'thistle', 'bell']), h = w + whole(3, 4), deep = 0.5 + random() * 0.5, vein = chance(0.5);
    return { wide: w, high: h, rule(e, y) {
      const t = y / (h - 1), up = 1 - t;
      if (kind === 'tulip') {
        const out = Math.round(w * up ** (deep * 0.5)), gap = Math.round(w * 0.75 * up ** (0.6 + deep));
        if (e < gap - 1 && e <= Math.floor(w / 3) && y > 0) return 'g';
        return e <= out && e >= gap ? (vein && e === out - 1 && w > 2 ? 'c' : '#') : null;
      }
      if (kind === 'lily') {
        const out = Math.round(w * up ** deep);
        if (y === 2 && e === w) return '#';
        if (Math.abs(e - out) < (w > 3 && t > 0.2 ? 1.5 : 1) && y > 0) return '#';
        if (e === 0) return y < h - 1 ? 'g' : 'c';
        return e === 1 && y > 0 && y < h / 2 ? (vein ? 'g' : '#') : null;
      }
      if (kind === 'pomegranate') {
        const mid = h - 1 - w, r = Math.round(Math.hypot(e, y - mid));
        if (y < mid - w + 1) return e === 0 || e === 2 || (e === 1 && y > 0) ? 'g' : null;
        return r === w ? '#' : r < w - 1 || w < 3 ? ((e + y) % 2 ? (vein ? 'c' : null) : 'g') : null;
      }
      if (kind === 'thistle') {
        const cup = Math.ceil(h * 0.5);
        if (y < cup) return (e + (vein ? y : 0)) % 2 === 0 && e <= w - Math.floor(y / 2) && y >= e * (deep - 0.5) ? (y ? '#' : 'g') : null;
        return e <= Math.round((w - 1) * (h - 1 - y) / (h - cup)) ? 'c' : null;
      }
      const out = Math.round(w * (0.35 + 0.65 * t ** (deep * 2))); // A bell, hanging.
      if (y === h - 1) return e === 0 ? 'g' : e % 2 === w % 2 ? '#' : null;
      return e === out || y === 0 && e <= out ? '#' : e < out && vein && (e + y) % 2 === 0 ? 'c' : null;
    } };
  }
  const bloom = (w) => chance(0.62) ? flower(w) : medallion(w);
  const about = (piece, cx, cy, inks) => sew(cx, cy - (piece.high >> 1), piece.wide, piece.high, inks, piece.rule);
  const over = (piece, cx, foot, inks) => sew(cx, foot - piece.high + 1, piece.wide, piece.high, inks, piece.rule);

  /** A vase, a stepped hill or bare roots. Returns the row from which the stem goes up. */
  function stand(cx, w, inks) {
    const kind = pick(['urn', 'urn', 'bowl', 'jug', 'hill', 'roots']), h = kind === 'roots' ? 3 : whole(4, 5), dress = whole(0, 3);
    sew(cx, FOOT - h + 1, w, h, inks, (e, y) => {
      const t = y / (h - 1);
      if (kind === 'roots') return e === y * 2 || (e === 0 && y < 2) || (e === y && y < 2) ? 'c' : null;
      const half = kind === 'hill' ? Math.round(w * (y + 1) / h) : y === h - 1 ? Math.max(1, w - 1) : y === 0 ? w
        : kind === 'urn' ? Math.round(w * (0.92 - 0.55 * t)) : kind === 'bowl' ? Math.round(w * Math.cos(t * 1.2)) : Math.round(w * (0.45 + 0.5 * Math.sin(t * Math.PI)));
      if (e > half) return null;
      if (y === 0 || y === h - 1 || dress === 0) return 'c';
      return dress === 1 ? ((e + y) % 2 ? 'c' : 'g') : dress === 2 ? (e === half ? 'c' : e % 2 ? null : '#') : e === 0 || e === half ? '#' : 'c';
    });
    return FOOT - h;
  }

  /** A plant about `cx`: its stand, its stem, pairs of boughs that keep one habit, and what they bear. */
  function plant(cx, half, top, inks, big) {
    const from = stand(cx, Math.min(half - 1, big ? whole(4, 6) : whole(3, 4)), inks);
    const crown = bloom(big ? whole(3, 4) : whole(2, 3)), first = top + crown.high;
    const stem = pick(['plain', 'thorns', 'leaves', 'double']), habit = pick(['arch', 'rise', 'angle', 'weep', 'curl', 'candle']);
    const tall = from - first, boughs = Math.max(1, Math.min(big ? 4 : 3, Math.floor(tall / whole(4, 6))));
    const shape = pick(['cone', 'lens', 'fan', 'even']), leafy = whole(2, 4), veined = chance(0.6);
    const fruits = [bloom(half > 14 ? 3 : 2), chance(0.6) ? medallion(half > 14 ? 2 : 1) : null], swap = whole(0, 1);
    const both = (e, y, c) => { if (y >= TOP && y <= FOOT) for (const s of [-1, 1]) put(cx + s * e, y, inks[c]); };
    for (let y = first; y <= from; y++) {
      if (stem === 'double') { both(1, y, '#'); if (y % 3 === 0) both(0, y, 'g'); } else both(0, y, '#');
      if (stem === 'thorns' && y % 3 === 0) both(1, y, 'c');
      if (stem === 'leaves' && y % 4 === 1) { both(1, y, 'c'); both(2, y - 1, 'c'); }
    }
    const tips = [];
    for (let n = 0; n < boughs; n++) {
      const u = boughs === 1 ? 0.5 : n / (boughs - 1), y0 = Math.round(from - 1 - (tall - 2) * n / boughs);
      const grown = { cone: 1 - 0.5 * u, lens: 0.6 + 0.4 * Math.sin(u * Math.PI), fan: 0.55 + 0.45 * u, even: 1 }[shape];
      const fruit = fruits[(n + swap) % 2] ?? fruits[0], long = Math.max(2, Math.round((half - fruit.wide) * grown)), lift = Math.max(2, Math.min(7, Math.round(tall / boughs * 0.8)));
      let last = [0, y0];
      for (let i = 1; i <= long * 3; i++) {
        const t = i / (long * 3), e = Math.round(habit === 'candle' ? long * Math.min(1, t * 1.6) : long * t);
        const rise = { arch: Math.sin(t * Math.PI / 2), rise: t * t, angle: t, weep: Math.sin(t * Math.PI * 0.82) * 1.05, curl: 0.5 - 0.5 * Math.cos(t * Math.PI), candle: Math.max(0, (t - 0.6) / 0.4) }[habit];
        const y = Math.round(y0 - lift * rise);
        if (e === last[0] && y === last[1]) continue;
        both(e, y, '#'); last = [e, y];
        if (veined && e > 1 && e < long - 1 && e % leafy === 0) both(e, y + (e / leafy % 2 ? 1 : -1), 'c');
      }
      if (habit === 'curl') { both(last[0] - 1, last[1] - 1, '#'); both(last[0] - 2, last[1], 'g'); }
      tips.push([fruit, ...last]);
    }
    // What hangs, hangs under the bough; what opens, opens over it.
    for (const [fruit, e, y] of tips) for (const s of cx ? [-1, 1] : [1]) {
      const at = habit === 'weep' ? y + fruit.high - 1 : y;
      over(fruit, cx + s * e, Math.max(TOP + fruit.high - 1, Math.min(FOOT, at)), inks);
    }
    over(crown, cx, first - 1, inks);
  }
  /** Pieces one over another on one axis, with a knot between. */
  function column(cx, r, inks) {
    const pieces = chance(0.5) ? [medallion(r)] : [medallion(r), bloom(Math.max(2, r - 1))];
    for (let y = TOP + 1, n = 0; ; n++) {
      const piece = pieces[n % pieces.length];
      if (y + piece.high - 1 > FOOT) { for (; y <= FOOT; y += 2) for (const s of [-1, 1]) put(cx + s * ((y >> 1) % 2), y, inks.c); break; }
      sew(cx, y, piece.wide, piece.high, inks, piece.rule);
      y += piece.high + 1; put(cx, y - 1, inks.c);
    }
  }
  /** A net of lozenges with a flower in every mesh. */
  function net(size, inks) {
    const tall = FOOT - TOP + 1, middle = TOP + (tall >> 1), fills = [bloom(size > 7 ? 3 : 2), medallion(size > 7 ? 3 : 2)], broken = whole(2, 5), knots = chance(0.7);
    for (let y = TOP; y <= FOOT; y++) for (let x = 0; x <= HALF - 3; x++) {
      const a = x % (size * 2), b = Math.abs(y - middle) % (size * 2), d = Math.min(a, size * 2 - a) + Math.min(b, size * 2 - b);
      if (d === size && (broken === 5 || (x + y) % broken)) put(x, y, inks['#']);
      else if (knots && d === size && a % size === 0) put(x, y, inks.g);
    }
    for (let j = -2; j <= 2; j++) for (let i = 0; i < 6; i++) {
      const x = i * size, y = middle + j * size, piece = fills[Math.abs(j) % 2];
      if ((i + j) % 2 === 0 && x + piece.wide < HALF - 2 && y - (piece.high >> 1) >= TOP && y + (piece.high >> 1) <= FOOT) about(piece, x, y, inks);
    }
  }

  // ---- The field: how the pieces are set out. ----
  const inks = threads(0.8), other = threads(0.65), plan = random();
  if (plan < 0.36) {
    // As it is most often sewn: a tree, a smaller plant at either side, a star over each.
    const r = whole(3, 4), sign = medallion(r);
    plant(19, 7, TOP + r * 2 + 2, other, false);
    sew(19, TOP, r, r * 2 + 1, inks, sign.rule);
    plant(0, 10, TOP, inks, true);
  } else if (plan < 0.54) {
    // One tree over the whole width.
    plant(0, 25, TOP, inks, true);
    const low = medallion(whole(2, 3)), high = medallion(whole(2, 3));
    if (chance(0.7)) over(low, 21, FOOT, other);
    if (chance(0.6)) sew(21, TOP, high.wide, high.high, other, high.rule);
  } else if (plan < 0.68) {
    // Three plants in a row, the middle one taller or shorter.
    const drop = whole(2, 7), middle = chance(0.6);
    plant(18, 8, TOP + (middle ? drop : 0), other, false); plant(0, 8, TOP + (middle ? 0 : drop), inks, chance(0.5));
  } else if (plan < 0.82) {
    // A great star with a plant or a column at either side.
    const r = whole(9, 10), great = medallion(r), heart = medallion(whole(2, 3)), middle = TOP + 13;
    about(great, 0, middle, inks); about(heart, 0, middle, other);
    for (const [x, y] of [[0, -r - 2], [0, r + 2]]) { put(x, middle + y, inks.g); put(1, middle + y + Math.sign(y), inks.c); }
    if (chance(0.65)) plant(19, 7, TOP, other, false); else column(19, whole(3, 5), other);
  } else if (plan < 0.92) {
    // Two trees that face, and a column of stars between.
    plant(17, 9, TOP, inks, true); column(0, whole(3, 5), other);
  } else net(pick([7, 7, 9]), inks);

  // ---- Bands. Seven, eight and fourteen all end well on an end this wide. ----
  const count = pick([7, 8, 8, 14]);
  /** One stitch of a running pattern `h` rows high, d from the nearest beat. */
  const runs = {
    wave: (d, y, h, half) => { const v = Math.round(d / half * (h - 1)); return y === v ? '#' : d === 0 && y === h - 2 ? 'g' : null; },
    twin: (d, y, h, half) => { const v = Math.round(d / half * (h - 1)); return y === v ? '#' : y === h - 1 - v ? 'c' : null; },
    lozenge: (d, y, h, half) => { const m = h >> 1, r = d + Math.abs(y - m); return r === m ? '#' : r === 0 ? 'g' : d >= half - 0.5 && y === m ? 'c' : null; },
    steps: (d, y, h, half) => { const v = Math.floor(d / half * (h - 1) / 2) * 2; return y === v ? '#' : y > v ? ((d + y) % 2 ? 'c' : null) : null; },
    crosslet: (d, y, h, half) => { const m = h >> 1, b = Math.abs(y - m); return d + b === 0 ? 'g' : (d === 0 || b === 0) && d <= m ? '#' : d >= half - 1 && b < 1 ? 'c' : null; },
    comb: (d, y, h, half) => y === 0 ? '#' : d === 0 && y < h - 1 ? 'c' : d < 2 && y === h - 1 ? 'g' : d >= half - 0.5 && y === 2 ? 'c' : null,
    vine: (d, y, h, half) => { const m = (h - 1) / 2, v = Math.round(m - m * Math.cos(d / half * Math.PI)); return y === v ? '#' : d === 0 && y === h - 1 ? 'g' : d >= half - 0.5 && y === 0 ? 'g' : d === 1 && y === h - 2 ? 'c' : null; },
    teeth: (d, y, h, half) => { const v = Math.round((half - d) * (h - 1) / half); return y > v ? null : y === v ? '#' : y % 2 ? 'g' : 'c'; },
  };
  const band = (kind, top, h, over_, inks_, shift) => {
    for (let x = 0; x <= HALF; x++) {
      const k = (x + (shift ? count >> 1 : 0)) % count, d = Math.min(k, count - k);
      for (let y = 0; y < h; y++) { const c = runs[kind](d, over_ ? h - 1 - y : y, h, Math.floor(count / 2)); if (c) put(x, top + y, inks_[c]); }
    }
  };
  const line = (y, ink, every, gap) => { for (let x = 0; x <= HALF; x++) if (x % every >= gap) put(x, y, ink); };
  const names = Object.keys(runs), hem = pick(names), hemmed = threads(0.75), above = chance(0.45);
  if (chance(0.5)) { line(1, hemmed.c, 2, chance(0.5) ? 1 : 0); line(4, hemmed.c, 2, chance(0.5) ? 1 : 0); if (chance(0.5)) line(chance(0.5) ? 2 : 3, hemmed.g, count, count - 1); }
  else band(chance(0.5) ? hem : pick(names), 1, whole(3, 4), chance(0.5), threads(0.6), chance(0.5));
  line(0, BONE, 1, 0);
  if (above) line(35, hemmed.c, whole(2, 4), 1);
  band(hem, 36, whole(5, 6), chance(0.65), hemmed, chance(0.4));

  // The selvedge: a short beat of its own, all the way down to the hem.
  const beat = Array.from({ length: whole(3, 6) }, (_, i) => i ? pick(['#', '#', 'g', 'c']) : 'g'), inner = whole(0, 3);
  for (let y = 0; y < 38; y++) {
    put(HALF, y, hemmed[beat[y % beat.length]]);
    if (inner === 1 && y % 2) put(HALF - 1, y, hemmed.c);
    if (inner === 2 && y % beat.length === 0) put(HALF - 1, y, hemmed.g);
  }

  // The fringe falls to the hem's count, longest or shortest on its beat.
  const fall = pick(['even', 'points', 'arches', 'tassels', 'knotted']), long = whole(4, 6), marks = chance(0.7);
  for (let x = 0; x <= HALF; x++) {
    const k = x % count, d = Math.min(k, count - k), half = Math.floor(count / 2), u = d / half;
    if (fall === 'tassels') {
      put(x, 42, hemmed.c);
      if (d < 2) for (let y = 43; y < 44 + long - d; y++) put(x, y, y === 44 && d === 0 ? hemmed.g : y === 43 && d ? null : d ? hemmed.c : hemmed['#']);
      else if (d % 2 === 0) put(x, 43, hemmed.c);
      continue;
    }
    if (fall === 'knotted') {
      // The threads cross once in a net before they hang free.
      const e = x % 4, v = Math.min(e, 4 - e);
      put(x, 42 + v, hemmed.c);
      if (e === 2) for (let y = 45; y < 45 + Math.round(long * (1 - 0.4 * u)); y++) put(x, y, y === 45 ? hemmed.g : hemmed.c);
      continue;
    }
    if (x % 2) continue;
    const n = fall === 'even' ? long - 1 + (d === 0 ? 2 : 0) : fall === 'points' ? 2 + Math.round((long - 1) * (1 - u)) : 2 + Math.round((long - 1) * u);
    for (let y = 43; y < 43 + n; y++) put(x, y, marks && d === 0 ? hemmed.g : hemmed.c);
    if (marks && fall !== 'even') put(x, 42 + n, BONE);
  }

  const pen = canvas.getContext('2d'), laid = Array(WIDE * HIGH).fill(null);
  let cell = 4, mark;
  const draw = (x, y, ink) => { pen.fillStyle = ink; for (const [a, b, w, h] of mark) pen.fillRect(x * cell + a, y * cell + b, w, h); };
  const stitch = (x, y, ink) => { laid[y * WIDE + x] = ink; if (mark) draw(x, y, ink); };
  const ends = [0, WIDE - END];
  for (const left of ends) cells.forEach((ink, i) => { if (ink) stitch(left + i % END, Math.floor(i / END), ink); });

  // Folds hang in one curve, closer together or farther apart, each with a stitch of its own.
  const middle = WIDE >> 1, reach = middle - END, sag = whole(4, 6), curve = 0.8 + random() * 0.5;
  const folds = [[0, BONE, 1]];
  for (let y = whole(1, 2); y < 9; y += whole(1, 3)) folds.push([y, pick([BONE, hemmed.c, hemmed.c, hemmed.g]), whole(1, 4)]);
  folds.push([10, BONE, 1]);
  const drops = pick([4, 6, 6, 9]), trim = whole(0, 2);
  for (let k = 0; k <= reach; k++) {
    const down = Math.round(sag * Math.cos(k / (reach + 1) * Math.PI / 2) ** curve);
    for (const s of k ? [-1, 1] : [1]) {
      for (const [y, ink, every] of folds) if (every === 1 || k % every !== every - 1) stitch(middle + s * k, y + down, ink);
      if (k % drops === 0) { stitch(middle + s * k, 12 + down, hemmed.g); if (trim === 1) stitch(middle + s * k, 13 + down, hemmed.c); }
      else if (trim === 2 && k % 2 === 0) stitch(middle + s * k, 12 + down, hemmed.c);
    }
  }

  // ---- The loom: the flowers give way to a sign, and come back. ----
  const margin = (END - BROAD) >> 1, inkOf = { '#': BONE, g: GOLD, c: COPPER };
  const woven = Array.from({ length: BROAD * DEEP }, (_, i) => cells[(TOP + Math.floor(i / BROAD)) * END + margin + i % BROAD]);
  const signed = {};
  for (const [name, pair] of Object.entries(signs)) signed[name] = pair.map((rows) => Array.from(rows.join(''), (c) => inkOf[c] ?? null));
  // The needle goes to and fro, a row at a time, and starts from the middle of the towel.
  const path = Array.from({ length: BROAD * DEEP }, (_, i) => { const y = Math.floor(i / BROAD), x = i % BROAD; return y * BROAD + (y % 2 ? x : BROAD - 1 - x); });
  const shown = [woven.slice(), woven.slice()];
  let work = 0, now, busy = false;
  const lay = (end, i, ink, shine) => {
    const x = ends[end] + margin + i % BROAD, y = TOP + Math.floor(i / BROAD);
    laid[y * WIDE + x] = ink;
    pen.clearRect(x * cell, y * cell, cell, cell);
    if (ink) draw(x, y, shine ? '#fff7cd' : ink);
  };
  /** The right end is worked as the left one's reflection. */
  const at = (end, k) => (end ? path[k] - path[k] % BROAD + BROAD - 1 - path[k] % BROAD : path[k]);
  const show = (name, still) => {
    if (name === now && !(still && busy)) return;
    now = name; busy = !still;
    cancelAnimationFrame(work);
    const goal = signed[name] ?? [woven, woven], all = path.length;
    if (still) {
      for (const end of [0, 1]) goal[end].forEach((ink, i) => lay(end, i, shown[end][i] = ink));
      return;
    }
    // Two rows are unpicked ahead of the needle, and what it has just sewn still shines.
    const bare = BROAD * 2, fresh = BROAD >> 1;
    let begun, sewn = 0;
    const step = (time) => {
      begun ??= time;
      const next = Math.min(all, Math.round((time - begun) / 850 * all));
      for (const end of [0, 1]) {
        for (let k = sewn; k < Math.min(all, next + bare); k++) { const i = at(end, k); if (shown[end][i]) { shown[end][i] = null; lay(end, i, null); } }
        for (let k = Math.max(0, sewn - fresh); k < next; k++) {
          const i = at(end, k), ink = goal[end][i];
          shown[end][i] = ink;
          if (ink) lay(end, i, ink, k >= next - fresh && next < all);
        }
      }
      sewn = next;
      if (sewn < all) work = requestAnimationFrame(step); else busy = false;
    };
    work = requestAnimationFrame(step);
  };
  const size = (pixels) => {
    if (pixels === cell && mark) return;
    cell = pixels; mark = cross(cell);
    canvas.width = WIDE * cell; canvas.height = HIGH * cell;
    laid.forEach((ink, i) => { if (ink) draw(i % WIDE, Math.floor(i / WIDE), ink); });
  };
  size(4);
  return { sew: show, size };
}
