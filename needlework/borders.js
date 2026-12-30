// Counted borders. Each pattern works one straight edge; v counts inwards from the selvedge.
import { stream } from './seed.js';

const BONE = '#e8e2d2', GOLD = '#dcba67', COPPER = '#c5824f', SHADE = '#69503a', BLACK = '#050404';
const SIGNS = [-1, 1];

// Work a symmetric motif from one quadrant. Return no ink to expose the ground.
function stamp(put, x, y, radius, ink) {
  for (let i = -radius; i <= radius; i++) for (let j = -radius; j <= radius; j++) {
    const a = Math.abs(i), b = Math.abs(j);
    const color = ink(a, b, Math.max(a, b), Math.min(a, b));
    if (color) put(x + i, y + j, color);
  }
}

function rails(put, length, depth, stride) {
  for (let u = 0; u < length; u++) if (u % stride) {
    put(u, 0, SHADE); put(u, depth - 1, SHADE);
  }
}

// Fit whole repeats between the cornerpieces. Mirror the selection of fillings, not the thread path.
function repeat(length, pitch, odd, work) {
  const target = length / pitch;
  const count = odd ? 2 * Math.floor(target / 2) + 1 : Math.max(1, Math.round(target));
  for (let i = 0; i < count; i++) {
    const start = Math.round(i * length / count), end = Math.round((i + 1) * length / count);
    work(start, end - start, Math.min(i, count - i - 1), i);
  }
}

// The three inlaid hems use a coarser stitch. Each cell starts on a crest.
function hem(put, length, style, work) {
  repeat(length, style.pitch, false, (start, width, index) => {
    const half = width >> 1, kind = style.fill(index);
    for (let i = 0; i < width; i++) {
      const d = Math.min(i, width - i);
      work((v, ink) => put(start + i, v, ink), d, i === half, kind, start + i);
    }
  });
}

function plait(put, length, s) {
  rails(put, length, 15, s.stride);
  const turns = Math.max(1, Math.round(length / s.pitch));
  const cords = [{ k: 0 }, { k: 1 }, { k: 2 }];
  for (let u = 0; u < length; u++) {
    const progress = (u + .5) * turns / length;
    for (const cord of cords) {
      const angle = (progress + cord.k / 3) * Math.PI * 2;
      // Round or flatten the bends without moving the crossings or the outermost stitches.
      const lift = Math.sin(angle);
      cord.v = Math.round(7 + 4 * lift * (1 + s.tension * (1 - lift * lift)));
      cord.z = s.direction * Math.sin(2 * angle);
    }
    cords.sort((a, b) => a.z - b.z);
    for (const { k, v } of cords) {
      put(u, v - 2, BLACK); put(u, v + 2, BLACK);
      put(u, v - 1, s.threads[k]); put(u, v, s.threads[k]); put(u, v + 1, SHADE);
      const pick = (u + k) % s.stride;
      if (s.finish === 0 && !pick) put(u, v, BLACK);
      if (s.finish === 1 && !pick) put(u, v - 1, BONE);
      if (s.finish === 2) put(u, v, pick ? SHADE : s.threads[k]);
      if (s.finish === 3 && pick < 2) put(u, v - pick, SHADE);
    }
  }
}

function fret(put, length, s) {
  hem(put, length, s, (dot, d, middle, kind) => {
    dot(1, '#443627');
    if (d === 0) dot(3, BONE);
    if (d === 1) dot(2, s.a);
    if (middle) { dot(3, s.b); dot(4, SHADE); }
    if (s.finish === 1 && d === 2) dot(2, SHADE);
    if (s.finish === 2 && d === 1) dot(4, kind % 2 ? s.a : SHADE);
    if (s.finish === 3 && middle) dot(5, s.a);
    if (kind === 0) {
      if (d === 0) dot(4, s.b);
      if (d === 1) dot(3, SHADE);
    }
  });
}

function braid(put, length, s) {
  repeat(length, s.pitch, false, (start, width, index) => {
    for (let i = 0; i < width; i++) {
      const u = start + i, v = Math.round(12 * Math.min(i, width - i) / width);
      put(u, 0, SHADE);
      if (u % s.stride) put(u, 10, SHADE);
      const over = (i < width / 2) === (s.direction === 1);
      const a = over ? COPPER : BONE, b = over ? BONE : COPPER;
      const y = over ? 2 + v : 8 - v;
      if (s.finish === 1) { put(u, 1 + v, SHADE); put(u, 9 - v, SHADE); }
      if (s.finish !== 2 || Math.abs(v - 3) > 1) put(u, 10 - y, b);
      put(u, y, a);
      if (s.finish === 3 && Math.abs(v - 3) === 1) put(u, 5, SHADE);
      if (v === 0 || v === 6) {
        put(u, 5, GOLD);
        if (!s.fill(index)) { put(u, 4, COPPER); put(u, 6, COPPER); }
      }
    }
  });
}

function chain(put, length, s) {
  for (let u = 0; u < length; u++) { put(u, 0, SHADE); put(u, 4, SHADE); }
  repeat(length, s.pitch, false, (start, width, index) => {
    const x = start + (width >> 1), r = s.finish === 1 && index % 2 ? 2 : 3;
    stamp(put, x, 4, r, (a, b) => {
      if (a + b === r) return BONE;
      if (a + b === 0) return s.fill(index) % 2 ? GOLD : COPPER;
      if (s.finish === 2 && a + b === r - 1) return SHADE;
      if (s.finish === 3 && a === 1 && b === 1) return COPPER;
    });
    put(start, 4, s.a);
    if (s.fill(index) === 0) { put(start, 3, s.b); put(start, 5, s.b); }
  });
}

function vine(put, length, s) {
  rails(put, length, 15, s.stride);
  repeat(length, s.pitch, true, (start, width, index, i) => {
    const out = (i % 2 ? -1 : 1) * s.direction;
    for (let j = 0; j < width; j++) {
      const v = Math.round(7 + out * 3.4 * Math.sin((j + .5) / width * Math.PI));
      put(start + j, v, BONE); put(start + j, v + 1, SHADE);
    }
    const x = start + (width >> 1), kind = s.fill(index);
    function pair(a, b, ink) {
      put(x + a, 7 - out * b, ink);
      if (a) put(x - a, 7 - out * b, ink);
    }
    for (let j = -2; j <= 2; j++) pair(0, j, SHADE);
    if (kind === 0) {
      stamp(put, x, 7 - out * 3, 2, (a, b) => a + b === 0 ? COPPER : a + b <= 2 ? (a === 2 || b === 2 ? GOLD : BONE) : null);
    } else if (kind === 1) {
      for (const [a, b] of [[0,5],[0,4],[1,4],[2,2],[2,3],[3,2]]) pair(a, b, COPPER);
      pair(0, 2, GOLD); pair(1, 1, SHADE);
    } else if (kind === 2) {
      for (let k = 0; k < 5; k++) {
        pair(k, 5 - k, k % 2 ? GOLD : BONE);
        if (k < 3) pair(k, 3 - k, COPPER);
      }
    } else {
      for (let k = 0; k < 4; k++) { pair(k, 1 + k, GOLD); pair(k, 2 + k, COPPER); }
      pair(0, 4, BONE);
    }
    pair(4, -5, COPPER); pair(5, -4, COPPER);
    if (s.finish !== 2) pair(5, -5, COPPER);
    if (s.finish === 1 || s.finish === 3) pair(6, -4, GOLD);
    if (s.finish >= 2) { pair(6, 1, SHADE); pair(7, 2, GOLD); }
  });
}

function wave(put, length, s) {
  hem(put, length, s, (dot, d, middle, kind) => {
    const step = Math.min(s.finish === 1 ? 3 : 2, d);
    dot(2 + step, '#79684e');
    if (!d) dot(4, GOLD);
    if (middle) dot(2, COPPER);
    if (kind === 0 && d === 1) dot(2, BONE);
    if (s.finish === 2 && middle) dot(5, s.b);
    if (s.finish === 3 && d < 3) dot(5 - step, SHADE);
  });
}

function lattice(put, length, s) {
  repeat(length, s.pitch, false, (start, width, index) => {
    const ink = [GOLD, COPPER, BONE, s.a][s.fill(index)];
    for (let j = 0; j < width; j++) {
      const n = Math.round(Math.abs(j / width - .5) * 16), x = start + j;
      put(x, 0, BONE);
      if (x % 2 === 0) put(x, 12, SHADE);
      for (const dir of SIGNS) {
        put(x, 6 + dir * (4 - n), s.finish % 2 && n > 4 ? COPPER : BONE);
        if (n === 0 || n === 8) put(x, 6 + dir, ink);
        if (n <= 2 || (s.finish === 2 && n >= 6)) put(x, 6 + dir * (2 - Math.min(n, 8 - n)), ink);
        if (s.finish === 3 && n === 4) put(x, 6 + dir * 3, GOLD);
      }
    }
  });
}

function meander(put, length, s) {
  repeat(length, s.pitch, false, (start, width, index) => {
    const half = width >> 1, tall = s.finish === 1 && index % 2;
    const top = tall ? 1 : 2, bottom = tall ? 7 : 6;
    for (let i = 0; i < width; i++) {
      const x = start + i;
      put(x, 0, SHADE); if (x % 2 === 0) put(x, 8, SHADE);
      if (i === 0 || i === half) {
        for (let v = top; v <= bottom; v++) put(x, v, COPPER);
      } else put(x, i < half ? top : bottom, COPPER);
    }
    for (const dir of SIGNS) {
      const x = start + (half >> 1) + (dir < 0 ? half : 0), ink = dir < 0 ? GOLD : BONE;
      put(x, 4 + 2 * dir, ink);
      if (s.finish === 2 || s.fill(index) === 0) put(x, 4 + dir, ink);
      if (s.finish === 3) { put(x + dir, 4 + dir, SHADE); put(x - dir, 4 + dir, SHADE); }
    }
  });
}

function lozenges(put, length, s) {
  for (let u = 0; u < length; u++) for (const v of [0, 14]) put(u, v, u % 2 ? SHADE : BONE);
  repeat(length, s.pitch, true, (start, width, index) => {
    const kind = s.fill(index);
    for (const gap of [start, start + width]) for (let v = 0; v < 4; v++) {
      for (let d = v - 3; d <= 3 - v; d++) {
        if (s.finish === 1 && Math.abs(d) + v < 3) continue;
        put(gap + d, v + 2, COPPER); put(gap + d, 12 - v, COPPER);
      }
    }
    put(start, 7, GOLD);
    stamp(put, start + (width >> 1), 7, 8, (a, b) => {
      const r = a + b;
      if (r === 6) return BONE;
      if (r === 8 && b < 5) return s.finish === 2 ? COPPER : SHADE;
      if (r >= 6) return;
      if (s.finish === 3 && r === 5) return SHADE;
      if (kind === 0 && (!a || !b) && r < 4) return GOLD;
      if (kind === 1) return r === 4 ? COPPER : r < 2 ? GOLD : null;
      if (kind === 2) return a === b && a < 3 ? BONE : r === 4 ? GOLD : null;
      if (kind === 3 && r === 3) return a && b ? BONE : COPPER;
    });
  });
}

function teeth(put, length, s) {
  hem(put, length, s, (dot, d, middle, kind, x) => {
    if (x % 2 === 0) dot(1, '#443b30');
    if (!d) { dot(2, s.a); dot(3, BONE); }
    if (d === 1) dot(2, '#7c6952');
    if (middle) dot(3, s.b);
    if (s.finish === 1 && middle) dot(2, SHADE);
    if (s.finish === 2 && d === 1) dot(4, s.b);
    if (s.finish === 3 && d === 2) dot(1, SHADE);
    if (kind === 0 && !d) dot(4, s.a);
  });
}

// A corner has two independent cuts: the central device and the setting around it.
function corner(put, radius, device, s) {
  stamp(put, radius, radius, radius, (x, y, far, near) => {
    const d = x + y;
    if (!d) return s.jewel === 1 ? BONE : GOLD;
    if (far === radius) {
      if (s.setting === 0) return device === 'potent' ? (d % 2 ? SHADE : BONE) : GOLD;
      if (s.setting === 1 && near >= radius - 2) return near === radius ? BONE : COPPER;
      if (s.setting === 2 && near % 2 === 0) return SHADE;
      if (s.setting === 3 && !near) return GOLD;
    }
    if (device === 'star') {
      if (near && near < 4 && far > near && far - near < 4) return s.jewel === 2 && far < 4 ? COPPER : BONE;
      if (s.jewel === 1 && near === 0 && far <= 2) return GOLD;
      if (s.jewel === 3 && far === near && far < 4) return COPPER;
    } else if (device === 'rose') {
      const r = Math.hypot(x, y), petals = s.jewel === 3 ? 6 : 8;
      if (r < 1.5) return GOLD;
      if (r > 2.4 && r < 6.6 && Math.abs(Math.cos(petals / 2 * Math.atan2(y, x))) > .5) return r < 3.8 ? COPPER : BONE;
      if (s.jewel === 2 && d === 3) return GOLD;
    } else if (device === 'potent') {
      if (far === 6 && near <= (s.jewel === 3 ? 2 : 3)) return BONE;
      if (near < 2 && far < 6) return !near ? GOLD : BONE;
      if (x === y && x > 2 && x < 6) return s.jewel === 2 ? GOLD : COPPER;
    } else if (device === 'saltire') {
      if (x === y && far < 5) return far === 1 ? s.a : BONE;
      if (d === radius) return BONE;
      if (d < 4 && !near) return s.jewel === 2 ? GOLD : COPPER;
      if (s.jewel === 3 && d === 4) return SHADE;
    } else if (device === 'rays') {
      if (!near || x === y) return far === 1 ? GOLD : BONE;
      if (d === 3 || (s.jewel === 2 && d === 4)) return COPPER;
    } else if (device === 'diamond') {
      if (d === radius) return s.jewel === 1 ? BONE : GOLD;
      if (d === radius - 1 && s.jewel === 3) return COPPER;
      if (!near && far < radius - 1) return BONE;
      if (x === y && far === 1 && s.jewel !== 0) return s.b;
    } else if (device === 'spark') {
      if (!near && far === 2) return COPPER;
      if (x === y && far === 1) return GOLD;
      if (s.jewel === 2 && d === 1) return BONE;
      if (s.jewel === 3 && x === y && far === 2) return SHADE;
    } else if (device === 'cross') {
      if (d === 1) return GOLD;
      if (x === y && far === 2) return COPPER;
      if (s.jewel === 2 && !near && far === 2) return BONE;
      if (s.jewel === 3 && d === 3) return SHADE;
    }
  });
}

// Adam's head at the foot of the flowering vine.
function adam(put, x, y) {
  for (let j = 0; j < 15; j++) for (let i = -18; i <= 18; i++) put(x + i, y + j, BLACK);
  for (const sign of SIGNS) {
    for (let i = -13; i <= 13; i++) {
      const v = y + 7 + Math.round(i * .36);
      put(x + sign * i, v, BONE); put(x + sign * i, v + 1, COPPER);
    }
    for (const dir of SIGNS) for (const [dx, dy] of [[13,3],[14,3],[13,4],[14,5],[14,6],[13,6],[15,4],[15,5]]) {
      put(x + sign * dx, y + 7 + dir * dy, BONE);
    }
  }
  const rows = ['..####','.#####','######','######','#...##','#...##','##.##.','.#####','..####','..#.#.','..#.#.'];
  rows.forEach((row, j) => {
    for (let i = -5; i <= 5; i++) put(x + i, y + j + 1, row[5 - Math.abs(i)] === '#' ? BONE : BLACK);
  });
}

// Pattern, stitches across, corner device, repeat pitches. Coarse hems are three or four CSS pixels per stitch.
const patterns = [
  [plait,    15, 'star',    [29, 32, 34, 37, 40]],
  [fret,      7, 'cross',   [8, 10, 12, 14]],
  [braid,    11, 'diamond', [12, 14, 16, 18]],
  [chain,     9, 'diamond', [10, 12, 14, 16]],
  [vine,     15, 'rose',    [20, 22, 24, 26, 28]],
  [wave,      7, 'diamond', [8, 10, 12, 14]],
  [lattice,  13, 'saltire', [16, 18, 20, 22]],
  [meander,   9, 'rays',    [8, 10, 12, 14]],
  [lozenges, 15, 'potent',  [19, 21, 23, 25]],
  [teeth,     7, 'spark',   [6, 8, 10, 12]],
];

/** Draw the selected round-four trim (1–10) at the canvas's current CSS size. */
export function border(canvas, seed, family) {
  const [work, depth, device, pitches] = patterns[family - 1] ?? patterns[0];
  // Use a finer border on phones so the outer stitches don't crowd the controls.
  const compact = Math.min(canvas.clientWidth, canvas.clientHeight) < 600;
  const scale = (depth === 7 ? 2 : 1) * (compact ? 1 : 2);
  const w = Math.ceil(canvas.clientWidth / scale), h = Math.ceil(canvas.clientHeight / scale);
  canvas.width = w; canvas.height = h;
  if (Math.min(w, h) < 2 * depth) return;
  const pen = canvas.getContext('2d');
  const random = stream(seed ^ 0xa73d);
  const pick = list => list[Math.floor(random() * list.length)];
  const [a, b] = random() < .5 ? [GOLD, COPPER] : [COPPER, GOLD];
  const cadence = pick([[0,1,2,3],[0,1,0,2,3],[0,1,2,1,3,2],[0,0,1,2,2,3],[0,1,2,3,2,1,0]]);
  const offset = Math.floor(random() * cadence.length);
  const style = {
    a, b, pitch: pick(pitches), stride: pick([3, 4, 5]), direction: random() < .5 ? 1 : -1,
    threads: pick([[BONE, a, b], [a, BONE, b], [a, b, BONE], [BONE, BONE, a]]),
    finish: Math.floor(random() * 4), jewel: Math.floor(random() * 4),
    setting: pick(depth === 7 ? [1, 2, 3] : [0, 1, 2, 3]),
    tension: pick([-.25, 0, .18, .35]), fill: i => cadence[(offset + i) % cadence.length],
  };
  const put = (x, y, ink) => { pen.fillStyle = ink; pen.fillRect(x, y, 1, 1); };
  // Work opposite sides together. The seed never advances with the size of the page.
  for (const vertical of [false, true]) {
    const length = (vertical ? h : w) - 2 * depth;
    if (!length) continue;
    work((u, v, ink) => {
      if (u < 0 || u >= length || v < 0 || v >= depth) return;
      if (vertical) { put(v, depth + u, ink); put(w - 1 - v, depth + u, ink); }
      else { put(depth + u, v, ink); put(depth + u, h - 1 - v, ink); }
    }, length, style);
  }
  corner((x, y, ink) => {
    put(x, y, ink); put(w - 1 - x, y, ink); put(x, h - 1 - y, ink); put(w - 1 - x, h - 1 - y, ink);
  }, depth >> 1, device, style);
  if (work === vine && w >= 2 * depth + 39) adam(put, w >> 1, h - depth);
}
