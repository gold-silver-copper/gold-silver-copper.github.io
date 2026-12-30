// A pattern to sew: draw it in crosses, and take it away as a file that an
// embroidery machine reads.

const LINKS = [['Lantern', './lantern/'], ['Gunfight', './gunfight/'], ['ChinaRL', './chinarl/'], ['szczja', './szczja/app/index.html'], ['Ruthenian', './ruthenian/'], ['Archive', './#archive']];
const NAV = `<header><h1>MOGY.LA</h1><nav aria-label="Projects">${LINKS.map(([name, href]) => `<a href="${href}">${name}</a>`).join('')}</nav></header>`;

// The typeface is GNU Unifont 18.0.02 (SIL OFL 1.1), cut down to what is written here.
const FACE = 'data:font/woff2;base64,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';
const BASE = `
@font-face { font-family: Bits; src: url(${FACE}) format('woff2'); }
body { padding: 0; }
#page { max-width: none; margin: 0; padding: 0 clamp(14px, 4vw, 56px) 72px; font: 16px/24px Bits, var(--mono); letter-spacing: 0; color: #e8e2d2; -webkit-font-smoothing: none; }
#page header { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px 24px; padding: 16px 0; text-align: left; }
#page h1 { margin: 0; font: 32px/32px Bits, var(--mono); color: #e8e2d2; text-shadow: 2px 0 #050404, -2px 0 #050404, 0 2px #050404, 0 -2px #050404, 2px 2px #050404, -2px -2px #050404, 2px -2px #050404, -2px 2px #050404; }
#page nav { display: flex; flex-wrap: wrap; justify-content: flex-start; gap: 6px; margin: 0; }
#page nav a, #page button { display: inline-flex; align-items: center; justify-content: center; min-height: 36px; margin: 0; padding: 0 12px; font: 16px/16px Bits, var(--mono); letter-spacing: 0; text-transform: none; text-decoration: none; color: #e8e2d2; background: rgba(5, 4, 4, .86); border: 1px solid #4a4741; border-radius: 0; box-shadow: none; cursor: pointer; }
#page nav a { border-top-color: #8f7d2b; }
#page nav a:hover, #page button:hover { color: #050404; background: #cfb53b; border-color: #cfb53b; }
#page button[aria-pressed=true] { color: #050404; background: #e8e2d2; border-color: #e8e2d2; }
#page :focus-visible { outline: 2px solid #cfb53b; outline-offset: 2px; }
#page p { margin: 0 0 14px; }
/* Type lies on the cloth with only as much black under it as it needs. */
#page .on { padding: 4px 6px; background: rgba(5, 4, 4, .9); -webkit-box-decoration-break: clone; box-decoration-break: clone; }
#page canvas { display: block; image-rendering: pixelated; }
#page .tools { display: flex; flex-wrap: wrap; gap: 6px; }
#page .unseen { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
@media (max-width: 620px) {
  #page nav { display: grid; grid-template-columns: repeat(3, 1fr); width: 100%; }
  #page nav a { padding: 0 4px; min-height: 40px; }
  #page button { min-height: 40px; }
}`;

/** A line one pixel thick, with no greys in it. */
function line(pen, x0, y0, x1, y1) {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
  for (let i = 0; i <= n; i++) pen.fillRect(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), 1, 1);
}

/** Calls `draw(t)` so many times a second, or once when asked if all is to be still. */
function clock(signal, button, rate, draw) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let moving = !calm.matches, t = 2, last = 0, due = 0, raf = 0;
  const ask = () => { if (!raf && !signal.aborted) raf = requestAnimationFrame(tick); };
  const tick = (now) => {
    raf = 0;
    if (moving && now < due) return ask();
    if (moving) t += Math.min(0.2, (now - last) / 1000);
    last = now; due = now + 1000 / rate - 5;
    draw(t);
    if (moving) ask();
  };
  const set = (on) => { moving = on; button.textContent = on ? 'Hold still' : 'Let it move'; ask(); };
  button.addEventListener('click', () => set(!moving), { signal });
  calm.addEventListener('change', () => set(!calm.matches), { signal });
  signal.addEventListener('abort', () => cancelAnimationFrame(raf));
  set(moving);
  return ask;
}

const N = 24;           // squares each way
const STEP = 12;        // half a square in tenths of a millimetre
const KEPT = 'mogy-pattern';

const CSS = `
#page .bench { width: min(100%, 360px); }
#page .hoop { cursor: crosshair; touch-action: none; margin: 0 0 8px; }
#page .foot { display: flex; align-items: center; gap: 16px; margin-top: 12px; }
#page .foot p { margin: 0; }
@media (min-width: 900px) and (min-height: 560px) {
  #page .bench { margin-top: 2vh; }
  #page .foot { position: absolute; left: calc(clamp(14px, 4vw, 56px) + 392px); top: 190px; display: block; width: 176px; }
  #page .foot p { margin-top: 10px; }
}`;

/** An eight-pointed star, as it is knitted and sewn all over the north and east of Europe. */
const star = () => Uint8Array.from({ length: N * N }, (_, i) => {
  const a = Math.floor(Math.abs(i % N - 11.5)), b = Math.floor(Math.abs(Math.floor(i / N) - 11.5));
  const low = Math.min(a, b), far = Math.max(a, b) - low;
  return (low >= 1 && low <= 5 && far >= 1 && far <= 5) || Math.abs(a - 9) + Math.abs(b - 9) <= 1 ? 1 : 0;
});

/** The path of the needle: along the arms of each cross only, row by row, there and back. */
function needle(cells) {
  const path = [];
  for (let row = N - 1, way = 1; row >= 0; row--) {
    if (!cells.subarray(row * N, row * N + N).includes(1)) continue;
    for (let k = 0; k < N; k++) {
      const col = way > 0 ? k : N - 1 - k;
      if (!cells[row * N + col]) continue;
      const x = (col * 2 + 1 - N) * STEP, y = (N - row * 2 - 1) * STEP, s = STEP * way;
      const [first, ...rest] = [[-s, -STEP], [0, 0], [s, STEP], [0, 0], [-s, STEP], [0, 0], [s, -STEP]].map(([dx, dy]) => [x + dx, y + dy]);
      const at = path[path.length - 1];
      if (!at || at[0] !== first[0] || at[1] !== first[1]) path.push([...first, true]);
      for (const p of rest) path.push([...p, false]);
    }
    way = -way;
  }
  return path;
}

/** Tajima DST: three bytes a move, each axis in balanced ternary, after a header of 512. */
function dst(path) {
  const bits = { x: [[0, 1, 2], [1, 1, 2], [0, 4, 8], [1, 4, 8], [2, 4, 8]], y: [[0, 128, 64], [1, 128, 64], [0, 32, 16], [1, 32, 16], [2, 32, 16]] };
  const out = [], ends = [0, 0, 0, 0];
  let x = 0, y = 0;
  const record = (dx, dy, jump) => {
    const b = [0, 0, jump ? 0x83 : 0x03];
    for (const [axis, v] of [['x', dx], ['y', dy]]) {
      let n = v;
      for (const [at, plus, minus] of bits[axis]) {
        let r = ((n % 3) + 3) % 3;
        if (r === 2) r = -1;
        n = (n - r) / 3;
        if (r) b[at] |= r > 0 ? plus : minus;
      }
    }
    out.push(...b);
  };
  for (const [tx, ty, jump] of path) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(tx - x), Math.abs(ty - y)) / 121));
    for (let i = n; i > 0; i--) {
      const dx = Math.round((tx - x) / i), dy = Math.round((ty - y) / i);
      record(dx, dy, jump); x += dx; y += dy;
      ends[0] = Math.max(ends[0], x); ends[1] = Math.max(ends[1], -x); ends[2] = Math.max(ends[2], y); ends[3] = Math.max(ends[3], -y);
    }
  }
  const count = out.length / 3 + 1, pad = (n, w) => String(n).padStart(w, '0'), signed = (n) => (n < 0 ? '-' : '+') + pad(Math.abs(n), 5);
  out.push(0, 0, 0xF3);
  const head = [`LA:${'MOGY.LA'.padEnd(16)}`, `ST:${pad(count, 7)}`, 'CO:000', ...['+X', '-X', '+Y', '-Y'].map((k, i) => `${k}:${pad(ends[i], 5)}`), `AX:${signed(x)}`, `AY:${signed(y)}`, 'MX:+00000', 'MY:+00000', 'PD:******'].join('\r') + '\r\x1A';
  const file = new Uint8Array(512 + out.length).fill(0x20, 0, 512);
  for (let i = 0; i < head.length; i++) file[i] = head.charCodeAt(i);
  file.set(out, 512);
  return file;
}

function svg(cells) {
  let d = '';
  cells.forEach((on, i) => { if (on) { const x = i % N * 10, y = Math.floor(i / N) * 10; d += `M${x + 1.5} ${y + 1.5}l7 7m0-7l-7 7`; } });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${N * 10} ${N * 10}" width="57.6mm" height="57.6mm"><path d="${d}" fill="none" stroke="#000" stroke-width="2" stroke-linecap="round"/></svg>`;
}

function save(name, type, data) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([data], { type })); a.download = name;
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

export function mount(root) {
  root.id = 'page';
  root.innerHTML = `<style>${BASE}${CSS}</style>${NAV}
    <div class="bench">
      <p><span class="on">Draw something small. Each square is a cross-stitch, and the .dst file is for a real embroidery machine.</span></p>
      <canvas class="hoop" tabindex="0" role="application" aria-label="Pattern, 24 squares by 24. Arrow keys move, Space sews or unpicks."></canvas>
      <div class="tools"><button type="button" data-do="mirror" aria-pressed="true">Mirror</button><button type="button" data-do="undo">Undo</button><button type="button" data-do="clear">Clear</button><button type="button" data-do="star">Star</button></div>
      <div class="tools" style="margin-top:6px"><button type="button" data-do="dst">Save .dst</button><button type="button" data-do="svg">Save .svg</button><button type="button" data-still></button></div>
    </div>
    <div class="foot"><canvas class="swatch" width="88" height="72" style="width:176px;height:144px" aria-hidden="true"></canvas><p><span class="on size"></span></p></div>
    <p class="unseen" aria-live="polite"></p>`;
  const stop = new AbortController(), { signal } = stop, $ = (q) => root.querySelector(q);
  const hoop = $('.hoop'), pen = hoop.getContext('2d'), swatch = $('.swatch').getContext('2d');
  let cells = star(), past = [], mirror = true, at = [11, 11], sewing = null, from = null, side = 15;
  try { const kept = localStorage.getItem(KEPT); if (kept?.length === N * N && /^[01]+$/.test(kept)) cells = Uint8Array.from(kept, Number); } catch { /* Storage may be shut; the pattern is then only on the page. */ }

  function show() {
    const k = Math.max(1, Math.round(devicePixelRatio || 1));
    side = Math.max(11, Math.min(15, Math.floor((root.clientWidth - 28) / N)));
    hoop.width = hoop.height = N * side * k; hoop.style.width = hoop.style.height = `${N * side}px`;
    pen.setTransform(k, 0, 0, k, 0, 0);
    pen.fillStyle = 'rgba(5,4,4,.84)'; pen.fillRect(0, 0, N * side, N * side);
    pen.fillStyle = '#6a655c';
    for (let y = 1; y < N; y++) for (let x = 1; x < N; x++) pen.fillRect(x * side, y * side, x === N / 2 || y === N / 2 ? 2 : 1, x === N / 2 || y === N / 2 ? 2 : 1);
    pen.fillStyle = '#e8e2d2';
    cells.forEach((on, i) => {
      if (!on) return;
      const x = i % N * side, y = Math.floor(i / N) * side;
      for (let j = 2; j < side - 2; j++) { pen.fillRect(x + j, y + j, 2, 2); pen.fillRect(x + side - j - 1, y + j, 2, 2); }
    });
    if (document.activeElement === hoop) { pen.strokeStyle = '#cfb53b'; pen.lineWidth = 2; pen.strokeRect(at[0] * side + 1, at[1] * side + 1, side - 1, side - 1); }
    const all = cells.reduce((n, c) => n + c, 0);
    $('.size').textContent = `${all} crosses, sewn on 58 mm of cloth`;
    root.querySelector('[data-do=undo]').disabled = !past.length;
  }
  function keep() { try { localStorage.setItem(KEPT, cells.join('')); } catch { /* As above. */ } }
  function before() { past.push(cells.slice()); if (past.length > 100) past.shift(); }
  function put(x, y, on) {
    if (x < 0 || y < 0 || x >= N || y >= N) return;
    for (const [a, b] of mirror ? [[x, y], [N - 1 - x, y], [x, N - 1 - y], [N - 1 - x, N - 1 - y]] : [[x, y]]) cells[b * N + a] = on;
  }
  const over = (e) => { const r = hoop.getBoundingClientRect(); return [Math.floor((e.clientX - r.left) / side), Math.floor((e.clientY - r.top) / side)]; };

  // The same pattern as a scrap of cloth, turning.
  const ask = clock(signal, $('[data-still]'), 20, (t) => {
    swatch.clearRect(0, 0, 88, 72);
    const turn = Math.sin(t * 0.45) * 0.75, c = Math.cos(turn), s = Math.sin(turn);
    const place = (u, v) => {
      const x = (u - N / 2) * 2.7, y = (v - N / 2) * 2.3, z = 3.2 * Math.sin(u * 0.36 + v * 0.17 + t * 1.3);
      const X = x * c + z * s, Z = z * c - x * s, f = 150 / (150 - Z);
      return [44 + X * f, 36 + (y + Z * 0.16) * f];
    };
    const go = (a, b) => line(swatch, ...a, ...b);
    swatch.fillStyle = '#050404';
    for (let v = 0; v < N; v++) for (let u = 0; u < N; u++) { const [x, y] = place(u, v); swatch.fillRect(Math.round(x) - 1, Math.round(y) - 1, 5, 5); }
    swatch.fillStyle = '#b87333';
    for (const e of [0, N]) for (let u = 0; u < N; u += 2) { go(place(u, e), place(u + 1, e)); go(place(e, u), place(e, u + 1)); }
    swatch.fillStyle = '#e8e2d2';
    cells.forEach((on, i) => { if (on) { const u = i % N, v = Math.floor(i / N); go(place(u + 0.2, v + 0.2), place(u + 0.8, v + 0.8)); go(place(u + 0.8, v + 0.2), place(u + 0.2, v + 0.8)); } });
  });
  const changed = () => { show(); ask(); };

  hoop.addEventListener('pointerdown', (e) => {
    if (e.button) return;
    hoop.setPointerCapture(e.pointerId); before();
    from = at = over(e).map(n => Math.max(0, Math.min(N - 1, n))); sewing = cells[at[1] * N + at[0]] ? 0 : 1;
    put(...at, sewing); changed();
  }, { signal });
  hoop.addEventListener('pointermove', (e) => {
    if (sewing === null) return;
    const to = over(e), n = Math.max(Math.abs(to[0] - from[0]), Math.abs(to[1] - from[1]));
    if (!n) return;
    for (let i = 1; i <= n; i++) put(Math.round(from[0] + (to[0] - from[0]) * i / n), Math.round(from[1] + (to[1] - from[1]) * i / n), sewing);
    from = to; changed();
  }, { signal });
  for (const name of ['pointerup', 'pointercancel']) hoop.addEventListener(name, () => { if (sewing !== null) keep(); sewing = null; }, { signal });
  hoop.addEventListener('keydown', (e) => {
    const by = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (by) at = at.map((n, i) => Math.max(0, Math.min(N - 1, n + by[i])));
    else if (e.key === ' ' || e.key === 'Enter') { before(); put(...at, cells[at[1] * N + at[0]] ? 0 : 1); keep(); }
    else return;
    e.preventDefault(); changed();
    $('.unseen').textContent = `Row ${at[1] + 1}, column ${at[0] + 1}, ${cells[at[1] * N + at[0]] ? 'sewn' : 'empty'}`;
  }, { signal });
  for (const name of ['focus', 'blur']) hoop.addEventListener(name, show, { signal });
  root.addEventListener('click', (e) => {
    const what = e.target.closest('[data-do]')?.dataset.do;
    if (!what) return;
    if (what === 'mirror') { mirror = !mirror; e.target.setAttribute('aria-pressed', String(mirror)); }
    else if (what === 'dst') save('pattern.dst', 'application/octet-stream', dst(needle(cells)));
    else if (what === 'svg') save('pattern.svg', 'image/svg+xml', svg(cells));
    else {
      if (what === 'undo') cells = past.pop() ?? cells;
      else { before(); cells = what === 'star' ? star() : new Uint8Array(N * N); }
      keep(); changed();
    }
  }, { signal });
  addEventListener('resize', show, { signal });
  show();
  return () => { stop.abort(); root.replaceChildren(); };
}
