// The raster loom: copper bars are the weft, two-ply twisters are the warp,
// and the name is cross-stitched where they meet.

const LINKS = [['Lantern', './lantern/'], ['Gunfight', './gunfight/'], ['ChinaRL', './chinarl/'], ['szczja', './szczja/app/index.html'], ['Ruthenian', './ruthenian/'], ['Archive', './#archive']];
// A draft says where the weft goes over: at bar j, warp i.
const DRAFTS = {
  Plain: (j, i) => (i + j) % 2 === 0,
  Twill: (j, i) => (i + j) % 4 < 2,
  Satin: (j, i) => (i + j * 2) % 5 !== 0,
};
const BITS = {
  M: ['1100011', '1110111', '1111111', '1101011', '1100011', '1100011', '1100011'],
  O: ['011110', '110011', '110011', '110011', '110011', '110011', '011110'],
  G: ['011110', '110011', '110000', '110111', '110011', '110011', '011110'],
  Y: ['110011', '110011', '110011', '011110', '001100', '001100', '001100'],
  '.': ['00', '00', '00', '00', '00', '11', '11'],
  L: ['11000', '11000', '11000', '11000', '11000', '11111', '11111'],
  A: ['011110', '110011', '110011', '111111', '110011', '110011', '110011'],
};
const SAY = 'MOGY.LA  +++  WOVEN LINE BY LINE WHILE YOU WATCH  +++  PULL THE WARP WITH YOUR HAND  +++  CHANGE THE DRAFT BELOW  +++  GOLD  SILVER  COPPER  +++  GREETINGS TO EVERYONE WHO EVER RACED THE BEAM  +++  ';

const CSS = `
body { padding: 0; }
#v5 { max-width: none; min-height: 100vh; min-height: 100svh; margin: 0; padding: 0; display: flex; flex-direction: column; justify-content: space-between; touch-action: pinch-zoom; user-select: none; -webkit-user-select: none; }
#v5 canvas { position: fixed; inset: 0; width: 100%; height: 100%; display: block; }
#v5 h1 { position: absolute; width: 1px; height: 1px; margin: 0; overflow: hidden; clip-path: inset(50%); }
#v5 nav { position: relative; display: flex; flex-wrap: nowrap; gap: 0; margin: 0; background: #b5121f; border-bottom: 4px solid #f4ead2; }
#v5 nav a { flex: 1 1 auto; padding: 15px 8px 13px; font: 700 17px/1.1 var(--mono); letter-spacing: -.02em; text-transform: none; text-align: center; color: #fff6e2; background: none; border: 0; box-shadow: none; }
#v5 nav a:hover { background: #f4ead2; color: #8f0b16; }
#v5 nav a:focus-visible { background: #050404; color: #fff; outline: 3px solid #ffd35a; outline-offset: -3px; }
#v5 .deck { position: relative; align-self: center; display: flex; gap: 4px; margin: 0 150px 10px; }
#v5 .deck button { min-height: 44px; padding: 0 14px; font: 700 15px/1 var(--mono); color: #f4ead2; background: #160506; border: 0; border-bottom: 4px solid #6d1118; border-radius: 0; cursor: pointer; }
#v5 .deck button:hover { background: #3a0b10; }
#v5 .deck button[aria-pressed=true] { color: #160506; background: #f4ead2; border-color: #b5121f; }
#v5 .deck button:focus-visible { outline: 3px solid #ffd35a; outline-offset: 2px; }
@media (max-width: 700px) {
  #v5 nav { display: grid; grid-template-columns: repeat(3, 1fr); }
  #v5 nav a { font-size: 15px; padding: 14px 4px 13px; }
  #v5 .deck { align-self: flex-start; margin: 0 10px 70px; }
  #v5 .deck button { padding: 0 11px; font-size: 14px; }
}`;

const mix = (a, b, t) => a.map((x, i) => Math.round(x + (b[i] - x) * t));
const css = (c) => `rgb(${c.join()})`;
const INK = [8, 4, 4], RED = [206, 24, 40], WINE = [104, 8, 20], BONE = [250, 240, 216], GOLD = [240, 178, 44], COPPER = [190, 88, 38];
/** The rasters that run through the letters: a closed ring of colours. */
const RING = (() => {
  const stops = [WINE, RED, RED, GOLD, BONE, BONE, GOLD, COPPER], out = [];
  for (let i = 0; i < 48; i++) { const u = i / 48 * stops.length, n = Math.floor(u); out.push(mix(stops[n], stops[(n + 1) % stops.length], u - n)); }
  return out;
})();
const YARN = [RED, BONE, GOLD].map(c => Array.from({ length: 12 }, (_, i) => { const l = i / 11; return css(l < 0.7 ? mix(INK, c, 0.18 + l * 1.17) : mix(c, [255, 255, 255], (l - 0.7) * 1.3)); }));

export function mount(root) {
  root.id = 'v5';
  root.innerHTML = `<style>${CSS}</style><canvas aria-hidden="true"></canvas><h1>MOGY.LA</h1>
    <nav aria-label="Projects">${LINKS.map(([n, h]) => `<a href="${h}">${n}</a>`).join('')}</nav>
    <div class="deck" role="group" aria-label="Weave">${Object.keys(DRAFTS).map((n, i) => `<button type="button" data-draft="${n}" aria-pressed="${i === 0}">${n}</button>`).join('')}<button type="button" data-play>Pause</button></div>`;
  const canvas = root.querySelector('canvas'), pen = canvas.getContext('2d'), play = root.querySelector('[data-play]');
  const stop = new AbortController(), on = (o, e, f) => o.addEventListener(e, f, { signal: stop.signal });
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let playing = !calm.matches, t = 2.4, last = 0, raf = 0, draft = DRAFTS.Plain;
  let w = 0, h = 0, k = 1, top = 0, foot = 0, small = false, warps = 9, stitch = 8, cells = [], letters = [], bars = [], atlas = null, letterStep = 12;
  let pull = 0, wanted = 0, hand = [0, 0];

  function sheet(wide, high) {
    const c = document.createElement('canvas');
    c.width = Math.ceil(wide * k); c.height = Math.ceil(high * k);
    const p = c.getContext('2d'); p.scale(k, k);
    return [c, p];
  }
  /** One bar of weft: a copper gradient, twisted like cord. It repeats every 24 across. */
  function bar(colour, high) {
    const [c, p] = sheet(w + 48, high), g = p.createLinearGradient(0, 0, 0, high);
    g.addColorStop(0, '#050202'); g.addColorStop(0.08, css(mix(INK, colour, 0.3))); g.addColorStop(0.42, css(colour));
    g.addColorStop(0.52, css(mix(colour, [255, 255, 255], 0.75))); g.addColorStop(0.62, css(colour)); g.addColorStop(0.92, css(mix(INK, colour, 0.25))); g.addColorStop(1, '#050202');
    p.fillStyle = g; p.fillRect(0, 0, w + 48, high);
    p.strokeStyle = 'rgba(5,2,2,.42)'; p.lineWidth = 2;
    p.beginPath();
    for (let x = -48; x < w + 96; x += 8) { p.moveTo(x, high); p.bezierCurveTo(x + 5, high * 0.6, x + 11, high * 0.4, x + 16, 0); }
    p.stroke();
    return { c, high };
  }

  function size() {
    w = innerWidth; h = innerHeight; k = Math.min(2, devicePixelRatio || 1); small = w <= 700;
    canvas.width = Math.round(w * k); canvas.height = Math.round(h * k);
    top = root.querySelector('nav').getBoundingClientRect().height;
    foot = small ? 190 : 150;
    const lines = w < h * 1.05 ? ['MOGY', '.LA'] : ['MOGY.LA'];
    const wide = lines.map(l => [...l].reduce((n, c) => n + BITS[c][0].length + 1, -1));
    const room = Math.max(100, h - top - foot);
    // Whole stitches of whole pixels: two to a bit across, three down.
    stitch = Math.max(3, Math.floor(Math.min(w * 0.93 / Math.max(...wide) / 2, room * 0.86 / (lines.length * 24))));
    cells = []; letters = [];
    lines.forEach((line, n) => {
      let x = Math.round((w - wide[n] * 2 * stitch) / 2);
      const y = Math.round(top + room / 2 + (n - lines.length / 2) * 24 * stitch + 1.5 * stitch);
      for (const c of line) {
        const long = BITS[c][0].length * 2 * stitch;
        letters.push({ x, y, wide: long, high: 21 * stitch });
        BITS[c].forEach((row, r) => [...row].forEach((bit, col) => {
          if (bit === '1') for (let a = 0; a < 2; a++) for (let b = 0; b < 3; b++) cells.push([x + (col * 2 + a) * stitch, y + (r * 3 + b) * stitch]);
        }));
        x += long + 2 * stitch;
      }
    });
    const [c, p] = sheet(RING.length * stitch, stitch);
    RING.forEach((colour, i) => {
      const x = i * stitch, m = stitch * 0.2;
      p.fillStyle = css(mix(INK, colour, 0.36)); p.fillRect(x, 0, stitch, stitch);
      p.save(); p.beginPath(); p.rect(x, 0, stitch, stitch); p.clip();
      const leg = (x0, y0, x1, y1, lit) => {
        p.lineCap = 'round';
        p.lineWidth = stitch * 0.42; p.strokeStyle = css(mix(INK, colour, 0.2)); p.beginPath(); p.moveTo(x0, y0); p.lineTo(x1, y1); p.stroke();
        p.lineWidth = stitch * 0.31; p.strokeStyle = css(lit ? mix(colour, [255, 255, 255], 0.18) : mix(INK, colour, 0.82)); p.beginPath(); p.moveTo(x0, y0); p.lineTo(x1, y1); p.stroke();
      };
      leg(x + m, m, x + stitch - m, stitch - m, false); leg(x + m, stitch - m, x + stitch - m, m, true);
      p.restore();
    });
    atlas = c;
    const high = small ? 15 : 27;
    bars = [RED, GOLD, BONE, RED, COPPER, BONE, RED].slice(0, small ? 6 : 7).map(c2 => bar(c2, high));
    warps = small ? 6 : Math.max(9, Math.round(w / 130));
    pen.font = `700 ${small ? 22 : 30}px "JetBrains Mono", monospace`;
    letterStep = pen.measureText('M').width;
    ask();
  }

  const warpX = (i, y) => {
    const home = (i + 0.5) / warps * w, d = hand[0] - home, near = Math.exp(-((y - hand[1]) ** 2) / (h * h * 0.045) - d * d / (w * w * 0.05));
    return home + Math.sin(y * 0.007 + t * 0.8 + i * 0.75) * (small ? 9 : 24) + pull * near * d * 0.82;
  };
  const barY = (j) => top + (h - top) * (0.5 + 0.43 * Math.sin(t * 0.38 + j * 0.86) * Math.cos(t * 0.13 + j * 0.21));
  function weft(j, x, y, wide) {
    const { c, high } = bars[j], shift = ((t * (j % 2 ? 26 : -26)) % 24 + 24) % 24;
    const a = Math.max(0, x), b = Math.min(w, x + wide);
    if (b > a) pen.drawImage(c, (a + shift) * k, 0, (b - a) * k, c.height, a, y - high / 2, b - a, high);
  }

  function draw() {
    pen.setTransform(k, 0, 0, k, 0, 0);
    pen.clearRect(0, 0, w, h);
    const ys = bars.map((_, j) => barY(j)), thick = small ? 4.5 : 8, step = small ? 4 : 6;
    pen.fillStyle = 'rgba(3,1,1,.5)';
    ys.forEach((y, j) => pen.fillRect(0, y + 4, w, bars[j].high * 0.75));
    ys.forEach((y, j) => weft(j, 0, y, w));
    // The warp: two strands turning about each other, the far one drawn first.
    for (let i = 0; i < warps; i++) {
      for (let y = top; y < h; y += step) {
        const x = warpX(i, y), a = y * (small ? 0.075 : 0.05) - t * 1.7 + i, z = Math.sin(a), side = Math.cos(a) * thick * 0.72;
        pen.fillStyle = 'rgba(3,1,1,.55)'; pen.fillRect(x - thick * 0.5, y, thick * 2.2, step);
        for (const s of z > 0 ? [-1, 1] : [1, -1]) {
          const tone = Math.max(0, Math.min(11, Math.floor(5.5 + 5.4 * z * s))), yarn = YARN[(i + (s > 0 ? 0 : 1)) % 3];
          pen.fillStyle = yarn[tone >> 1]; pen.fillRect(x + side * s - thick * 0.68, y, thick * 1.36, step + 0.5);
          pen.fillStyle = yarn[tone]; pen.fillRect(x + side * s - thick * 0.36, y, thick * 0.6, step + 0.5);
        }
      }
      ys.forEach((y, j) => { if (draft(j, i)) weft(j, warpX(i, y) - thick * 2, y, thick * 4.2); });
    }
    // The name, every row of stitches a column's height out of step with the last.
    const lift = (x) => Math.sin(t * 1.25 + x * 5.2 / w) * stitch * (small ? 1.1 : 1.7), turn = t * 6;
    pen.fillStyle = 'rgba(3,1,1,.8)';
    for (const [x, y] of cells) pen.fillRect(x + stitch * 0.55, y + lift(x) + stitch * 0.8, stitch + 1, stitch + 1);
    for (const [x, y] of cells) {
      const n = ((Math.floor(y / stitch * 1.35 + x / stitch * 0.16 - turn) % RING.length) + RING.length) % RING.length;
      pen.drawImage(atlas, n * stitch * k, 0, stitch * k, stitch * k, x, y + lift(x), stitch, stitch);
    }
    // Two of the bars go through the name, over one letter and under the next.
    letters.forEach((l, i) => {
      for (const j of [1, 4]) if (l.wide > 5 * stitch && ys[j] > l.y - stitch * 3 && ys[j] < l.y + l.high + stitch * 3 && draft(j, i)) weft(j, l.x - stitch, ys[j], l.wide + 2 * stitch);
    });
    // The scroller.
    const size_ = small ? 22 : 30, base = h - (small ? 158 : 104), gone = t * (small ? 62 : 105), first = Math.floor(gone / letterStep);
    pen.font = `700 ${size_}px "JetBrains Mono", monospace`; pen.textBaseline = 'middle'; pen.lineJoin = 'round'; pen.lineWidth = 7; pen.strokeStyle = '#080303';
    for (let i = 0; i <= Math.ceil(w / letterStep) + 1; i++) {
      const c = SAY[(first + i) % SAY.length], x = i * letterStep - gone % letterStep;
      if (c === ' ') continue;
      const y = base + Math.sin(x * 0.011 + t * 2) * (small ? 11 : 17);
      pen.strokeText(c, x, y);
      pen.fillStyle = css(mix(RING[(first + i) % RING.length], BONE, 0.55)); pen.fillText(c, x, y);
    }
  }

  function tick(now) {
    raf = 0;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (playing) { t += dt; pull += (wanted - pull) * (1 - Math.exp(-dt * (wanted ? 9 : 3))); } else pull = wanted;
    draw();
    if (playing) ask();
  }
  function ask() { if (!raf && !stop.signal.aborted) raf = requestAnimationFrame(tick); }
  function setPlay(v) { playing = v; play.textContent = v ? 'Pause' : 'Play'; ask(); }

  on(root, 'click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b === play) return setPlay(!playing);
    draft = DRAFTS[b.dataset.draft];
    root.querySelectorAll('[data-draft]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    ask();
  });
  const touch = (e) => { if (e.target.closest?.('a,button')) { wanted = 0; } else { hand = [e.clientX, e.clientY]; wanted = 1; } if (!calm.matches || playing || e.type === 'pointerdown') ask(); };
  on(root, 'pointermove', touch); on(root, 'pointerdown', touch);
  on(root, 'pointerleave', () => { wanted = 0; ask(); });
  on(window, 'pointerup', (e) => { if (e.pointerType !== 'mouse') { wanted = 0; ask(); } });
  on(window, 'pointercancel', () => { wanted = 0; ask(); });
  on(window, 'resize', size);
  on(calm, 'change', () => setPlay(!calm.matches));
  setPlay(playing); size();
  document.fonts?.load('700 30px "JetBrains Mono"').then(() => { if (!stop.signal.aborted) size(); }, () => {});
  return () => { stop.abort(); cancelAnimationFrame(raf); root.replaceChildren(); };
}
