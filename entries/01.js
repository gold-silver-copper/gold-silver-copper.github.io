// Satin vectors: one bundle of threads is sewn, unpicked and sewn again into
// four solids, turning in front of the cloth.

const LINKS = [['Lantern', './lantern/'], ['Gunfight', './gunfight/'], ['ChinaRL', './chinarl/'], ['szczja', './szczja/app/index.html'], ['Ruthenian', './ruthenian/'], ['Archive', './#archive']];
const SHAPES = ['Name', 'Knot', 'Cross', 'Cloth'];
const HOLD = [10, 7, 7, 7];
const THREADS = 1680, TRAIL = 150, STEPS = 24, SLOTS = 96;

const CSS = `
body { padding: 0; }
#v1 { max-width: none; min-height: 100vh; min-height: 100svh; margin: 0; padding: 0; display: flex; flex-direction: column; justify-content: space-between; cursor: grab; touch-action: pinch-zoom; user-select: none; -webkit-user-select: none; }
#v1:active { cursor: grabbing; }
#v1 canvas { position: fixed; inset: 0; width: 100%; height: 100%; display: block; }
#v1 h1 { position: absolute; width: 1px; height: 1px; margin: 0; overflow: hidden; clip-path: inset(50%); }
#v1 nav { position: relative; display: grid; grid-template-columns: repeat(6, 1fr); gap: 0; background: rgba(5,4,4,.86); border-bottom: 3px double #b8b0a0; }
#v1 nav a { padding: 17px 6px 15px; font: 700 15px/1.2 var(--mono); letter-spacing: 0; text-transform: none; text-align: center; color: #e8e2d2; background: none; border: 0; border-right: 1px dashed #5a564f; box-shadow: none; }
#v1 nav a:last-child { border-right: 0; }
#v1 nav a:hover, #v1 nav a:focus-visible { color: #050404; background: #e8e2d2; outline: 0; }
#v1 nav a:focus-visible { background: #cfb53b; }
#v1 .deck { position: relative; display: flex; flex-wrap: wrap; align-self: center; margin: 0 150px 10px; background: rgba(5,4,4,.86); }
#v1 .deck button { min-height: 44px; padding: 0 15px; font: 700 14px/1 var(--mono); color: #b8b0a0; background: none; border: 1px dashed #5a564f; margin-left: -1px; border-radius: 0; cursor: pointer; }
#v1 .deck button:hover { color: #fff; }
#v1 .deck button[aria-pressed=true] { color: #050404; background: #cfb53b; border-style: solid; border-color: #cfb53b; }
#v1 .deck button:focus-visible { outline: 3px solid #fff; outline-offset: 2px; z-index: 1; }
@media (max-width: 700px) {
  #v1 nav { grid-template-columns: repeat(3, 1fr); }
  #v1 nav a { padding: 13px 4px; }
  #v1 nav a:nth-child(-n+3) { border-bottom: 1px dashed #5a564f; }
  #v1 nav a:nth-child(3) { border-right: 0; }
  #v1 .deck { align-self: flex-start; margin: 0 10px 70px; }
  #v1 .deck button { padding: 0 10px; }
}`;

// Each letter as the centre lines of its satin columns, one unit high.
const LETTERS = {
  M: [0.84, [[0, 0, 0, 1, 0.42, 0.36, 0.84, 1, 0.84, 0]]],
  O: [0.74, [[0.2, 0, 0.54, 0, 0.74, 0.2, 0.74, 0.8, 0.54, 1, 0.2, 1, 0, 0.8, 0, 0.2, 0.2, 0]]],
  G: [0.74, [[0.74, 0.8, 0.54, 1, 0.2, 1, 0, 0.8, 0, 0.2, 0.2, 0, 0.54, 0, 0.74, 0.2, 0.74, 0.48, 0.42, 0.48]]],
  Y: [0.76, [[0, 1, 0.38, 0.48, 0.76, 1], [0.38, 0.48, 0.38, 0]]],
  '.': [0.06, [[0.03, -0.06, 0.03, 0.12]]],
  L: [0.56, [[0, 1, 0, 0, 0.56, 0]]],
  A: [0.78, [[0, 0, 0.39, 1, 0.78, 0], [0.15, 0.32, 0.63, 0.32]]],
};
const CROSS = [[0, -1, 0, 1], [-0.24, 0.74, 0.24, 0.74], [-0.6, 0.42, 0.6, 0.42], [-0.3, -0.34, 0.3, -0.58]];

const ramp = (r, g, b) => Array.from({ length: STEPS }, (_, i) => {
  const l = i / (STEPS - 1), white = Math.max(0, l - 0.72) * 2.2, m = 0.1 + 1.05 * Math.min(l, 0.86);
  return `rgb(${[r, g, b].map(c => Math.min(255, Math.round(c * m + (255 - c * m) * white))).join()})`;
});
const INKS = [ramp(232, 226, 210), ramp(207, 166, 48), ramp(196, 105, 48), ramp(126, 118, 108)];
const clamp = (x) => Math.max(0, Math.min(1, x));
const ease = (x) => x * x * (3 - 2 * x);

/** Sews columns of satin over centre lines: three threads of six on the face, the rest behind and down the sides. */
function satin(segments, half, deep) {
  const ends = new Float32Array(THREADS * 6), ink = new Uint8Array(THREADS);
  let whole = 0;
  const runs = segments.map(([x0, y0, x1, y1, gold]) => {
    const length = Math.hypot(x1 - x0, y1 - y0), from = whole;
    whole += length + half;
    return { x0, y0, ux: (x1 - x0) / length, uy: (y1 - y0) / length, from, length, gold };
  });
  const rows = THREADS / 6;
  let r = 0;
  for (let row = 0; row < rows; row++) for (let layer = 0; layer < 6; layer++) {
    const at = (row + (layer < 3 ? layer / 3 : 0.5)) / rows * whole;
    r = 0;
    while (r < runs.length - 1 && at >= runs[r + 1].from) r++;
    const s = runs[r], along = at - s.from - half / 2, slant = half * 0.42, nx = -s.uy * half, ny = s.ux * half;
    const p = (side, z, lean) => [s.x0 + s.ux * (along + lean) + nx * side, s.y0 + s.uy * (along + lean) + ny * side, z];
    const pair = layer < 3 ? [p(-1, deep, -slant), p(1, deep, slant)] : layer === 3 ? [p(-1, -deep, slant), p(1, -deep, -slant)]
      : layer === 4 ? [p(-1, deep, -slant), p(-1, -deep, slant)] : [p(1, deep, slant), p(1, -deep, -slant)];
    const i = row * 6 + layer;
    ends.set(pair[0], i * 6); ends.set(pair[1], i * 6 + 3);
    ink[i] = s.gold ? 1 : layer < 3 ? 0 : layer === 3 ? 3 : 2;
  }
  return { ends, ink };
}

function name(stacked, w, h) {
  const segments = [], lines = stacked ? ['MOGY', '.LA'] : ['MOGY.LA'], gap = 0.31;
  const wide = lines.map(l => [...l].reduce((n, c) => n + LETTERS[c][0] + gap, -gap));
  const all = Math.max(...wide) + 0.22, tall = lines.length * 1.42 - 0.2;
  const size = Math.min(w * 0.9 / all, h * 0.72 / tall);
  lines.forEach((line, n) => {
    let x = -wide[n] / 2;
    const y = (lines.length - 1) * 0.71 - n * 1.42 - 0.5;
    for (const c of line) {
      for (const path of LETTERS[c][1]) for (let i = 0; i + 3 < path.length; i += 2) segments.push([(x + path[i]) * size, (y + path[i + 1]) * size, (x + path[i + 2]) * size, (y + path[i + 3]) * size, c === '.']);
      x += LETTERS[c][0] + gap;
    }
  });
  return satin(segments, 0.105 * size, 0.12 * size);
}

function knot(size) {
  const ends = new Float32Array(THREADS * 6), ink = new Uint8Array(THREADS), rows = THREADS / 6;
  const curve = (t) => { const r = 0.68 + 0.27 * Math.cos(3 * t); return [r * Math.cos(2 * t), r * Math.sin(2 * t), 0.3 * Math.sin(3 * t)]; };
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const unit = (a) => { const l = Math.hypot(...a) || 1; return a.map(x => x / l); };
  const ring = (t, turn) => {
    const p = curve(t), q = curve(t + 0.01), along = q.map((x, i) => x - p[i]);
    const b = unit(cross(along, q.map((x, i) => x + p[i]))), n = unit(cross(b, along));
    return p.map((x, i) => (x + 0.125 * (n[i] * Math.cos(turn) + b[i] * Math.sin(turn))) * size);
  };
  for (let row = 0; row < rows; row++) for (let layer = 0; layer < 6; layer++) {
    const t = row / rows * Math.PI * 2, a = layer * Math.PI / 3, i = row * 6 + layer;
    ends.set(ring(t, a), i * 6); ends.set(ring(t + 0.035, a + Math.PI / 3), i * 6 + 3);
    ink[i] = layer < 3 ? 0 : layer < 5 ? 1 : 2;
  }
  return { ends, ink };
}

/** A square of plain weave, every thread a short one that lies over its neighbour. */
function weave(w, h) {
  const ends = new Float32Array(THREADS * 6), ink = new Uint8Array(THREADS), across = 42, down = THREADS / across;
  for (let i = 0; i < THREADS; i++) {
    const c = i % across, r = Math.floor(i / across), over = (c + r) % 2 ? 1 : -1;
    const x = ((c + 0.5) / across - 0.5) * w, y = ((r + 0.5) / down - 0.5) * h, long = over > 0 ? w / across * 0.95 : h / down * 0.95;
    ends.set(over > 0 ? [x - long, y, 3, x + long, y, 3] : [x, y - long, -3, x, y + long, -3], i * 6);
    ink[i] = over > 0 ? 0 : (c % 7 < 2 ? 1 : 2);
  }
  return { ends, ink };
}

export function mount(root) {
  root.id = 'v1';
  root.innerHTML = `<style>${CSS}</style><canvas aria-hidden="true"></canvas><h1>MOGY.LA</h1>
    <nav aria-label="Projects">${LINKS.map(([n, h]) => `<a href="${h}">${n}</a>`).join('')}</nav>
    <div class="deck" role="group" aria-label="Demo">${SHAPES.map((n, i) => `<button type="button" data-shape="${i}" aria-pressed="${i === 0}">${n}</button>`).join('')}<button type="button" data-play>Pause</button></div>`;
  const canvas = root.querySelector('canvas'), pen = canvas.getContext('2d'), play = root.querySelector('[data-play]');
  const stop = new AbortController(), on = (o, e, f, x) => o.addEventListener(e, f, { signal: stop.signal, ...x });
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let playing = !calm.matches, t = 1.1, last = 0, raf = 0, w = 0, h = 0, k = 1, mid = 0, far = 1;
  let shapes = [], from = 0, to = 0, morph = 1, held = 0, chosen = false;
  let ry = -0.42, rx = 0.2, uy = 0, ux = 0, drag = null;
  const P = new Float32Array((THREADS + TRAIL) * 4), shade = new Uint8Array(THREADS + TRAIL), tone = new Uint8Array(THREADS + TRAIL), thick = new Float32Array(THREADS + TRAIL);
  const next = new Int16Array(THREADS + TRAIL), slot = new Int16Array(SLOTS);

  function size() {
    w = innerWidth; h = innerHeight; k = Math.min(2, devicePixelRatio || 1);
    canvas.width = Math.round(w * k); canvas.height = Math.round(h * k);
    const top = root.querySelector('nav').getBoundingClientRect().height, foot = w <= 700 ? 125 : 70, room = Math.max(120, h - top - foot);
    mid = top + room / 2; far = Math.max(w, h) * 1.5;
    const s = Math.min(w * 0.46, room * 0.46);
    const cross = satin(CROSS.map(c => c.map(x => x * s * 0.92)), 0.085 * s, 0.09 * s);
    shapes = [name(w < h * 1.05, w, room), knot(s), cross, weave(Math.min(w * 0.84, room * 1.5), room * 0.72)];
    ask();
  }

  function put(i, ax, ay, az, bx, by, bz, ink, wide, seed) {
    const cy = Math.cos(ry), sy = Math.sin(ry), cx = Math.cos(rx), sx = Math.sin(rx);
    let x = ax * cy + az * sy, z = az * cy - ax * sy, y = ay * cx - z * sx; z = z * cx + ay * sx;
    let X = bx * cy + bz * sy, Z = bz * cy - bx * sy, Y = by * cx - Z * sx; Z = Z * cx + by * sx;
    const s = far / Math.max(far * 0.25, far - z), S = far / Math.max(far * 0.25, far - Z);
    P[i * 4] = w / 2 + x * s; P[i * 4 + 1] = mid - y * s; P[i * 4 + 2] = w / 2 + X * S; P[i * 4 + 3] = mid - Y * S;
    // Silk shines across its length, so a thread is bright when it lies square to the light.
    const dx = X - x, dy = Y - y, dz = Z - z, l = Math.hypot(dx, dy, dz) || 1;
    const lay = Math.sqrt(Math.max(0, 1 - ((dx * 0.36 + dy * 0.62 + dz * 0.7) / l) ** 2));
    const band = Math.exp(-(((x - y * 0.5) / w - (((t * 0.17) % 1.8) - 0.9)) ** 2) * 90);
    const deep = clamp(0.62 + (z + Z) / far * 1.3);
    shade[i] = Math.min(STEPS - 1, Math.floor((0.1 + 0.62 * lay * deep + 0.2 * lay ** 12 + 0.26 * band + 0.05 * seed) * STEPS));
    tone[i] = ink; thick[i] = wide * (s + S) / 2;
    const bin = Math.max(0, Math.min(SLOTS - 1, Math.floor((0.5 + (z + Z) / far * 0.62) * SLOTS)));
    next[i] = slot[bin]; slot[bin] = i;
  }

  function draw() {
    slot.fill(-1);
    const a = shapes[from], b = shapes[to], wideLine = Math.max(1.5, Math.min(w, h * 1.7) / 390);
    for (let i = 0; i < THREADS; i++) {
      const o = i * 6, seed = (i * 0.61803) % 1, e = ease(clamp(morph * 1.7 - 0.7 * ((i / THREADS) * 0.75 + seed * 0.25)));
      const out = Math.sin(Math.PI * e) * h * 0.2, turn = seed * 40, ox = Math.cos(turn) * out, oy = Math.sin(turn) * out, oz = Math.sin(turn * 3) * out;
      const q = [0, 0, 0, 0, 0, 0];
      for (let j = 0; j < 6; j++) q[j] = a.ends[o + j] + (b.ends[o + j] - a.ends[o + j]) * e;
      // The fabric in all of it: a wave goes through, strong in the cloth.
      const amp = h * ((from === 3 ? 1 - e : 0) + (to === 3 ? e : 0)) * 0.05 + h * 0.012;
      q[2] += amp * Math.sin(q[0] * 7 / w + q[1] * 4 / h + t * 1.7); q[5] += amp * Math.sin(q[3] * 7 / w + q[4] * 4 / h + t * 1.7);
      put(i, q[0] + ox, q[1] + oy, q[2] + oz, q[3] + ox * 0.8, q[4] + oy * 0.8, q[5] + oz, e < 0.5 ? a.ink[i] : b.ink[i], wideLine, seed);
    }
    // The needle's own gold thread, round and through the work.
    const loop = (u) => [Math.sin(u * 1.3) * w * 0.43, Math.sin(u * 2.1 + 1) * Math.min(w, h) * 0.33, Math.cos(u * 1.7) * Math.min(w, h) * 0.3];
    for (let i = 0; i < TRAIL; i++) {
      const u = t * 0.62 - i * 0.017;
      put(THREADS + i, ...loop(u), ...loop(u - 0.018), i < 5 ? 0 : 1, i < 5 ? 2.6 + i * 0.25 : 2 * (1 - i / TRAIL) + 0.35, i < 5 ? 5 : 1);
    }
    pen.setTransform(k, 0, 0, k, 0, 0);
    pen.clearRect(0, 0, w, h);
    pen.lineCap = 'round';
    // It hangs before the cloth, and shades it.
    const off = Math.min(w, h) * 0.035;
    pen.beginPath();
    for (let i = 0; i < THREADS + TRAIL; i++) { pen.moveTo(P[i * 4] + off, P[i * 4 + 1] + off * 1.4); pen.lineTo(P[i * 4 + 2] + off, P[i * 4 + 3] + off * 1.4); }
    pen.strokeStyle = 'rgba(2,2,2,.72)'; pen.lineWidth = wideLine * 2.6; pen.stroke();
    for (let bin = 0; bin < SLOTS; bin++) for (let i = slot[bin]; i >= 0; i = next[i]) {
      pen.strokeStyle = INKS[tone[i]][shade[i]]; pen.lineWidth = thick[i];
      pen.beginPath(); pen.moveTo(P[i * 4], P[i * 4 + 1]); pen.lineTo(P[i * 4 + 2], P[i * 4 + 3]); pen.stroke();
    }
  }

  function go(n) {
    if (n === to) return;
    from = to; to = n; morph = playing ? 0 : 1; held = 0;
    if (!playing) aim(1);
    root.querySelectorAll('[data-shape]').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.shape === n)));
    ask();
  }
  function aim(much) {
    const round = Math.PI * 2 * Math.round((ry - uy) / (Math.PI * 2));
    const goal = to === 0 ? -0.42 * Math.cos(t * 0.55 - 0.6) + round : to === 3 ? 0.5 * Math.sin(t * 0.4) + round : playing ? ry - uy + 0.5 : -0.5;
    ry += (goal + uy - ry) * much;
    rx += ((to === 3 ? -0.65 : 0.2 * Math.cos(t * 0.43)) + ux - rx) * much;
  }
  function tick(now) {
    raf = 0;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (playing) {
      t += dt; held += dt; morph = Math.min(1, morph + dt / 2.6);
      if (morph === 1) from = to;
      if (!drag) { uy *= 0.985; ux *= 0.985; }
      if (!chosen && !drag && held > HOLD[to]) go((to + 1) % SHAPES.length);
      aim(1 - Math.exp(-dt * 2.2));
    }
    draw();
    if (playing) ask();
  }
  function ask() { if (!raf && !stop.signal.aborted) raf = requestAnimationFrame(tick); }
  function setPlay(v) { playing = v; play.textContent = v ? 'Pause' : 'Play'; if (!v) { morph = 1; from = to; } ask(); }
  function spin(x, y) { uy += x; ux = Math.max(-1.2, Math.min(1.2, ux + y)); ry += x; rx += y; ask(); }

  on(root, 'click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b === play) setPlay(!playing); else { chosen = true; go(+b.dataset.shape); }
  });
  on(root, 'pointerdown', (e) => { if (!e.target.closest('a,button')) drag = [e.clientX, e.clientY]; });
  on(window, 'pointermove', (e) => { if (drag) { spin((e.clientX - drag[0]) * 0.007, (e.clientY - drag[1]) * 0.005); drag = [e.clientX, e.clientY]; } });
  for (const e of ['pointerup', 'pointercancel', 'blur']) on(window, e, () => { drag = null; });
  on(window, 'keydown', (e) => {
    const by = { ArrowLeft: [-0.16, 0], ArrowRight: [0.16, 0], ArrowUp: [0, -0.12], ArrowDown: [0, 0.12] }[e.key];
    if (by && !e.altKey && !e.ctrlKey && !e.metaKey) { e.preventDefault(); spin(...by); }
  });
  on(window, 'resize', size);
  on(calm, 'change', () => setPlay(!calm.matches));
  setPlay(playing); size();
  return () => { stop.abort(); cancelAnimationFrame(raf); root.replaceChildren(); };
}
