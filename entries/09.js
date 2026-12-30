// Three lamps: the name stands on the cloth as walls, and the lamps that go
// round it are all that shows the embroidery. Large pixels, true shadows.

const LINKS = [['Lantern', './lantern/'], ['Gunfight', './gunfight/'], ['ChinaRL', './chinarl/'], ['szczja', './szczja/app/index.html'], ['Ruthenian', './ruthenian/'], ['Archive', './#archive']];
const LAMPS = [
  { name: 'Gold', light: [255, 176, 46] },
  { name: 'Silver', light: [120, 190, 255] },
  { name: 'Copper', light: [255, 74, 38] },
];
const RAYS = 2048, LEVELS = 6;
/** Each pixel's rank among the sixteen round it. */
const RANK = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(n => (n + 0.5) / 16);
/** The way each ray goes, evenly round a diamond, so that no pixel needs an arctangent. */
const WAYS = Float32Array.from({ length: RAYS * 2 }, (_, n) => {
  const a = ((n >> 1) + 0.5) / RAYS * 4, x = a < 2 ? 1 - a : a - 3, y = (1 - Math.abs(x)) * (a < 2 ? 1 : -1);
  return (n & 1 ? y : x) / Math.hypot(x, y);
});

const CSS = `
body { padding: 0; }
#v9 { max-width: none; min-height: 100vh; min-height: 100svh; margin: 0; padding: 0; display: flex; flex-direction: column; justify-content: space-between; cursor: crosshair; touch-action: pinch-zoom; user-select: none; -webkit-user-select: none; }
#v9 canvas { position: fixed; left: 0; top: 0; display: block; image-rendering: pixelated; }
#v9 h1 { position: absolute; width: 1px; height: 1px; margin: 0; overflow: hidden; clip-path: inset(50%); }
#v9 nav { position: relative; display: flex; flex-wrap: wrap; justify-content: center; gap: 0 clamp(8px, 2.6vw, 44px); padding: 12px 12px 10px; }
#v9 nav a { padding: 11px 10px 9px; font: 400 25px/1 var(--ustav); letter-spacing: 0; text-transform: none; color: #f3ead5; background: #050404; border: 0; box-shadow: none; }
#v9 nav a:hover { color: #050404; background: #ffb02e; }
#v9 nav a:focus-visible { color: #050404; background: #fff; outline: 4px solid #ffb02e; outline-offset: 0; }
#v9 .deck { position: relative; align-self: center; display: flex; margin: 0 150px 10px; background: #050404; }
#v9 .deck button { min-height: 44px; padding: 0 13px; font: 700 14px/1 var(--mono); color: #9a9184; background: none; border: 0; border-radius: 0; cursor: pointer; }
#v9 .deck button[data-lamp]::before { content: ''; display: inline-block; width: 12px; height: 12px; margin-right: 8px; vertical-align: -1px; box-shadow: inset 0 0 0 3px var(--lamp); }
#v9 .deck button[aria-pressed=true] { color: #f3ead5; }
#v9 .deck button[aria-pressed=true]::before { background: var(--lamp); }
#v9 .deck button:hover { color: #fff; background: #26211c; }
#v9 .deck button:focus-visible { outline: 3px solid #fff; outline-offset: 0; }
@media (max-width: 700px) {
  #v9 nav { display: grid; grid-template-columns: repeat(3, 1fr); gap: 4px; padding: 8px; }
  #v9 nav a { font-size: 21px; padding: 12px 2px 10px; text-align: center; }
  #v9 .deck { align-self: flex-start; margin: 0 8px 70px; }
  #v9 .deck button { padding: 0 8px; font-size: 13px; }
  #v9 .deck button[data-lamp]::before { margin-right: 6px; }
}`;

export function mount(root) {
  root.id = 'v9';
  root.innerHTML = `<style>${CSS}</style><canvas aria-hidden="true"></canvas><h1>MOGY.LA</h1>
    <nav aria-label="Projects">${LINKS.map(([n, h]) => `<a href="${h}">${n}</a>`).join('')}</nav>
    <div class="deck" role="group" aria-label="Lamps">${LAMPS.map((l, i) => `<button type="button" data-lamp="${i}" aria-pressed="true" style="--lamp:rgb(${l.light})">${l.name}</button>`).join('')}<button type="button" data-play>Pause</button></div>`;
  const canvas = root.querySelector('canvas'), pen = canvas.getContext('2d'), play = root.querySelector('[data-play]');
  const stop = new AbortController(), on = (o, e, f) => o.addEventListener(e, f, { signal: stop.signal });
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let playing = !calm.matches, t = 3.2, last = 0, raf = 0, dot = 4, w = 0, h = 0, mid = 0, reach = 1, deep = 5;
  let kind = new Uint8Array(0), picture = null, glyphs = [], held = null, let_go = 0;
  const lamps = LAMPS.map(l => ({ ...l, on: true, power: 1, x: 0, y: 0, hits: new Float32Array(RAYS) }));

  /** The letters as masks, on as many lines as makes them largest. */
  function cut(high, top) {
    const c = document.createElement('canvas'), p = c.getContext('2d', { willReadFrequently: true });
    const font = (n) => `400 ${n}px Monomakh, "JetBrains Mono", serif`;
    p.font = font(200);
    const box = {};
    for (const ch of 'MOGY.LA') { const m = p.measureText(ch); box[ch] = { l: m.actualBoundingBoxLeft / 200, w: (m.actualBoundingBoxLeft + m.actualBoundingBoxRight) / 200, a: m.actualBoundingBoxAscent / 200, d: m.actualBoundingBoxDescent / 200 }; }
    const cap = Math.max(...Object.values(box).map(b => b.a)), gap = 0.055, lead = cap + 0.17;
    let best = null;
    for (const lines of [['MOGY.LA'], ['MOGY', '.LA'], ['MO', 'GY', '.LA']]) {
      const wide = lines.map(l => [...l].reduce((n, ch) => n + box[ch].w + gap, -gap));
      const size = Math.floor(Math.min(w * 0.92 / Math.max(...wide), high * 0.9 / (lines.length * lead)));
      if (!best || size > best.size) best = { lines, wide, size };
    }
    const { lines, wide, size } = best;
    deep = Math.max(3, Math.round(size * 0.055));
    glyphs = [];
    lines.forEach((line, n) => {
      let x = (w - wide[n] * size) / 2;
      const foot = top + high / 2 + (n - (lines.length - 1) / 2) * lead * size + cap * size / 2;
      for (const ch of line) {
        const b = box[ch], gw = Math.ceil(b.w * size) + 2, gh = Math.ceil((b.a + b.d) * size) + 2;
        c.width = gw; c.height = gh;
        p.font = font(size); p.fillStyle = '#fff'; p.fillText(ch, 1 + b.l * size, 1 + b.a * size);
        const data = p.getImageData(0, 0, gw, gh).data, mask = new Uint8Array(gw * gh);
        for (let i = 0; i < mask.length; i++) mask[i] = data[i * 4 + 3] > 115 ? 1 : 0;
        glyphs.push({ x: Math.round(x), y: Math.round(foot - b.a * size), w: gw, h: gh, mask });
        x += (b.w + gap) * size;
      }
    });
  }

  function size() {
    const W = innerWidth, H = innerHeight;
    // One small picture, enlarged by a whole number.
    dot = W <= 700 ? 2 : Math.max(3, Math.ceil(Math.sqrt(W * H / 95000)));
    w = Math.ceil(W / dot); h = Math.ceil(H / dot);
    canvas.width = w; canvas.height = h; canvas.style.width = `${w * dot}px`; canvas.style.height = `${h * dot}px`;
    kind = new Uint8Array(w * h); picture = pen.createImageData(w, h);
    const top = root.querySelector('nav').getBoundingClientRect().height / dot, foot = (W <= 700 ? 125 : 70) / dot, high = Math.max(40, h - top - foot);
    mid = top + high / 2; reach = Math.max(w * 0.62, h * 0.55);
    cut(high, top);
    ask();
  }

  function stand() {
    kind.fill(0);
    glyphs.forEach((g, n) => {
      const y0 = g.y + Math.round(Math.sin(t * 1.15 - n * 0.62) * h * 0.017);
      // The side that faces down the page first, then the top over it.
      for (let pass = 2; pass > 0; pass--) for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) {
        if (!g.mask[y * g.w + x]) continue;
        const X = g.x + x, Y = y0 + y;
        if (X < 0 || X >= w) continue;
        if (pass === 1) { if (Y >= 0 && Y < h) kind[Y * w + X] = 1; }
        else if (!g.mask[(y + 1) * g.w + x]) for (let d = 1; d <= deep; d++) if (Y + d >= 0 && Y + d < h && !kind[(Y + d) * w + X]) kind[(Y + d) * w + X] = 2;
      }
    });
  }

  /** How far each ray of a lamp gets. One that starts inside a wall gets out of it first. */
  function look(lamp) {
    for (let r = 0; r < RAYS; r++) {
      const dx = WAYS[r * 2], dy = WAYS[r * 2 + 1];
      let free = false, d = 0;
      for (; d < reach; d++) {
        const x = Math.floor(lamp.x + dx * d), y = Math.floor(lamp.y + dy * d);
        if (x < 0 || y < 0 || x >= w || y >= h) { if (free || d > 40) { d = reach; break; } continue; }
        const wall = kind[y * w + x] > 0;
        if (wall && free) break;
        if (!wall) free = true;
      }
      lamp.hits[r] = d + 1.5;
    }
  }

  function place(dt) {
    lamps.forEach((l, i) => {
      const a = t * (0.36 + i * 0.07) + i * 2.15 + 0.5;
      let x = w * (0.5 + 0.44 * Math.cos(a)), y = mid + h * (0.29 + 0.03 * i) * Math.sin(a * (i === 1 ? 2 : 1) + i);
      if (i === 0 && held) [x, y] = held;
      const much = playing ? 1 - Math.exp(-dt * (i === 0 && held ? 14 : 3)) : 1;
      l.x += (x - l.x) * much; l.y += (y - l.y) * much;
      l.power += ((l.on ? 1 : 0) - l.power) * (playing ? 1 - Math.exp(-dt * 6) : 1);
    });
  }

  function draw() {
    stand();
    const lit = lamps.filter(l => l.power > 0.01);
    lit.forEach(look);
    const px = picture.data, far = reach * reach;
    for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
      const what = kind[i], rank = RANK[(y & 3) * 4 + (x & 3)];
      let r = 0, g = 0, b = 0, sum = 0;
      for (const l of lit) {
        const dx = x + 0.5 - l.x, dy = y + 0.5 - l.y, d2 = dx * dx + dy * dy;
        if (d2 >= far) continue;
        let f = 1 - d2 / far; f *= f * l.power;
        if (what !== 1) {
          const s = Math.abs(dx) + Math.abs(dy) || 1, p = dx / s, a = dy >= 0 ? 1 - p : 3 + p;
          if (Math.sqrt(d2) > l.hits[Math.min(RAYS - 1, Math.floor(a * RAYS / 4))] + (what === 2 ? deep : 0)) continue;
          if (what === 2 && dy > 0) f *= 0.2;
        }
        // Light in steps, each breaking up into the next.
        f = Math.floor(f * LEVELS + rank) / LEVELS;
        sum += f; r += f * l.light[0]; g += f * l.light[1]; b += f * l.light[2];
      }
      const o = i * 4;
      if (what === 1) {
        // The tops are bone, and take a little of whatever colour is near.
        px[o] = Math.min(255, 104 + r * 0.62); px[o + 1] = Math.min(255, 99 + g * 0.6); px[o + 2] = Math.min(255, 90 + b * 0.56); px[o + 3] = 255;
      } else if (what === 2) {
        px[o] = Math.min(255, 24 + r * 0.7); px[o + 1] = Math.min(255, 17 + g * 0.62); px[o + 2] = Math.min(255, 15 + b * 0.62); px[o + 3] = 255;
      } else {
        // Dark covers the cloth; light uncovers it, and hangs in the air a little.
        const cover = 0.9 * (1 - Math.min(1, sum * 1.5)), haze = Math.min(0.34, sum * 0.23), alpha = cover + haze * (1 - cover);
        const much = alpha > 0 && sum > 0 ? haze * (1 - cover) / alpha / sum : 0;
        px[o] = Math.min(255, 4 + r * much); px[o + 1] = Math.min(255, 3 + g * much); px[o + 2] = Math.min(255, 7 + b * much); px[o + 3] = alpha * 255;
      }
    }
    pen.putImageData(picture, 0, 0);
    for (const l of lit) {
      const x = Math.floor(l.x), y = Math.floor(l.y);
      pen.globalAlpha = l.power;
      pen.fillStyle = `rgb(${l.light})`;
      pen.fillRect(x - 7, y, 15, 1); pen.fillRect(x, y - 7, 1, 15); pen.fillRect(x - 3, y - 2, 7, 5); pen.fillRect(x - 2, y - 3, 5, 7);
      pen.fillStyle = '#fffbe8'; pen.fillRect(x - 1, y - 2, 3, 5); pen.fillRect(x - 2, y - 1, 5, 3);
    }
    pen.globalAlpha = 1;
  }

  function tick(now) {
    raf = 0;
    // Thirty pictures a second are enough for pixels this large.
    if (playing && now - last < 30) return ask();
    const dt = Math.min(0.06, (now - last) / 1000); last = now;
    if (playing) { t += dt; if (held && let_go && now > let_go) { held = null; let_go = 0; } }
    place(dt); draw();
    if (playing) ask();
  }
  function ask() { if (!raf && !stop.signal.aborted) raf = requestAnimationFrame(tick); }
  function setPlay(v) { playing = v; play.textContent = v ? 'Pause' : 'Play'; ask(); }
  function hold(x, y) { held = [Math.max(0, Math.min(w - 1, x)), Math.max(0, Math.min(h - 1, y))]; let_go = performance.now() + 4000; ask(); }

  on(root, 'click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b === play) return setPlay(!playing);
    const l = lamps[+b.dataset.lamp];
    l.on = !l.on; b.setAttribute('aria-pressed', String(l.on)); ask();
  });
  const carry = (e) => { if (!e.target.closest?.('a,button')) hold(e.clientX / dot, e.clientY / dot); };
  on(root, 'pointermove', carry); on(root, 'pointerdown', carry);
  on(window, 'keydown', (e) => {
    const by = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (!by || e.altKey || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    const [x, y] = held ?? [lamps[0].x, lamps[0].y];
    hold(x + by[0] * w * 0.03, y + by[1] * w * 0.03);
  });
  on(window, 'resize', size);
  on(calm, 'change', () => setPlay(!calm.matches));
  size();
  const was = playing; playing = false; place(0); setPlay(was);
  document.fonts?.load('400 100px Monomakh', 'MOGY.LA').then(() => { if (!stop.signal.aborted) size(); }, () => {});
  return () => { stop.abort(); cancelAnimationFrame(raf); root.replaceChildren(); };
}
