// Round 4 / Entry 06: Sewn Monastic Linen — Right-Spine Bookmark, Wave-Hem Trim & Rushnyk Towel Band
const INK = { '#': '#e8e2d2', g: '#dcba67', c: '#c5824f' };
const ROOSTER = [
  '.....g.g...','.....####..','....##g##c.','.c..#####..','c#c######..',
  '.c###g###..','..######...','...#####...','....#.#....','...c...c...',
];
const TREE = [
  '....g....','..c.#.c..','.#.###.#.','..c.#.c..','g..###..g',
  'c.#.#.#.c','.#.###.#.','..c.#.c..','....#....','..#####..',
];
const STAR = [
  '....g....','..c.#.c..','.c#.#.#c.','..#g#g#..','g###g###g','..#g#g#..','.c#.#.#c.','..c.#.c..','....g....',
];
const flip = (rows) => rows.map((r) => [...r].reverse().join(''));

function sew(ctx, rows, x0, y0, cell) {
  for (let y = 0; y < rows.length; y++) {
    for (let x = 0; x < rows[y].length; x++) {
      const col = INK[rows[y][x]];
      if (col) { ctx.fillStyle = col; ctx.fillRect((x0 + x) * cell, (y0 + y) * cell, cell, cell); }
    }
  }
}

export function mount(root, kit) {
  const rand = kit?.random ?? (() => 0.5);
  const seed = (kit?.seed ?? 1) | 0;
  const waveLen = 8 + (Math.abs(seed) % 2) * 4;
  const starCenter = rand() > 0.45;
  const stitchGap = 2 + Math.floor(rand() * 3);

  root.id = 'linen';
  root.innerHTML = `<style>
    body { padding: 0; background: #050404; overflow-x: hidden; }
    #linen { --paper: #ede6d2; --gold: #dcba67; --copper: #c5824f;
      position: relative; max-width: 1080px; margin: 0 auto; min-height: 100svh;
      padding: clamp(24px,4vh,42px) clamp(24px,4vw,52px) 72px;
      display: grid; grid-template-columns: minmax(0,1fr) 144px; column-gap: clamp(32px,6vw,84px);
      grid-template-rows: auto auto 1fr; color: var(--paper); isolation: isolate; }
    #linen canvas { image-rendering: pixelated; display: block; }
    .r4b-trim { position: fixed; inset: 0; width: 100vw; height: 100vh; pointer-events: none; z-index: 0; }
    #linen > :not(.r4b-trim) { position: relative; z-index: 1; }
    .r4b-nav { grid-area: 1 / 1; display: flex; flex-wrap: wrap; gap: 8px 12px; padding-top: 6px; }
    .r4b-nav a { display: inline-flex; align-items: center; min-height: 30px; padding: 5px 8px;
      font: 700 11px/1 var(--mono); letter-spacing: .13em; text-transform: uppercase; text-decoration: none;
      color: var(--paper); background: rgba(6,5,5,.78);
      border-top: 1px dotted #584f43; border-bottom: 1px solid #967a48;
      transition: background .14s, color .14s, border-color .14s; }
    .r4b-nav a:hover { background: var(--paper); color: #050404; border-color: var(--paper); }
    .r4b-nav a:focus-visible, .r4b-leaf a:focus-visible { outline: 2px solid var(--gold); outline-offset: 2px; }
    .r4b-band { grid-area: 2 / 1; margin: 22px 0 6px; width: 100%; overflow: hidden; }
    .r4b-rushnyk { max-width: 100%; }
    .r4b-leaf { grid-area: 3 / 1; align-self: center; padding: 20px 0 18px; min-width: 0; }
    .r4b-leaf h1 { margin: 0; width: min(100%, 460px); }
    #linen .mark { width: 100%; height: auto; }
    .r4b-by { margin: 16px 0 0; font: 700 11px/1 var(--mono); letter-spacing: .22em; text-transform: uppercase; color: #9a9080; }
    .r4b-by .g { color: var(--gold); } .r4b-by .c { color: var(--copper); }
    .r4b-leaf p { margin: 32px 0 0; max-width: 40ch; font: 400 clamp(19px,2.1vw,24px)/1.52 Georgia, 'Times New Roman', serif;
      color: #e2dac7; text-wrap: pretty; }
    .r4b-leaf p:first-of-type::first-letter { float: left; font: 400 3em/.84 var(--ustav); color: var(--gold); margin: 4px 10px 0 0; }
    .r4b-leaf .r4b-prose2 { margin-top: 18px; font-size: clamp(16px,1.65vw,19px); color: #c7bfb0; }
    .r4b-leaf a { color: var(--paper); text-decoration: underline dashed var(--copper) 1px; text-underline-offset: 5px; }
    .r4b-leaf a:hover { color: #050404; background: var(--gold); text-decoration: none; }
    .r4b-colophon { display: flex; align-items: center; gap: 14px; margin-top: 28px; }
    #linen .knot { width: 40px; height: 40px; flex: none; }
    .r4b-end { font: italic 17px/1.35 Georgia, serif; color: var(--copper); }
    .r4b-spine { grid-area: 1 / 2 / 4 / 2; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 16px; }
    #linen .cloth { width: 138px; height: auto; }
    .r4b-vigil { display: flex; align-items: flex-end; justify-content: center; gap: 22px; }
    #linen .candle { width: 26px; height: 70px; }
    @media (max-width: 720px) {
      #linen { padding: 18px 14px 68px; grid-template-columns: minmax(0,1fr) 70px; column-gap: 14px; }
      .r4b-nav { grid-column: 1 / 3; grid-row: 1; gap: 4px 7px; padding-top: 0; }
      .r4b-nav a { font-size: 10px; padding: 5px 6px; letter-spacing: .06em; }
      .r4b-band { grid-column: 1 / 3; grid-row: 2; margin: 14px 0 6px; }
      .r4b-leaf { grid-area: 3 / 1; padding: 12px 0; }
      .r4b-leaf p { margin-top: 20px; font-size: 17px; }
      .r4b-spine { grid-area: 3 / 2; justify-content: flex-start; padding-top: 12px; gap: 12px; }
      #linen .cloth { width: 68px; }
      .r4b-vigil { gap: 8px; }
      #linen .candle { width: 20px; height: 54px; }
    }
    @media (prefers-reduced-motion: reduce) { .r4b-nav a { transition: none; } }
  </style>
  <canvas class="r4b-trim" aria-hidden="true"></canvas>
  <nav class="r4b-nav" aria-label="Works"><a href="./lantern/">Lantern</a><a href="./gunfight/">Gunfight</a><a href="./chinarl/">ChinaRL</a><a href="./szczja/app/index.html">szczja</a><a href="./ruthenian/">Ruthenian</a></nav>
  <div class="r4b-band" aria-hidden="true"><canvas class="r4b-rushnyk"></canvas></div>
  <article class="r4b-leaf">
    <h1 aria-label="MOGY.LA">${kit.mark()}</h1>
    <div class="r4b-by"><span class="g">Gold</span> · Silver · <span class="c">Copper</span></div>
    <p>I write programs to play with words, from a dictionary of Ruthenian to a Lisp of my own. When I get tired of words, I make games.</p>
    <p class="r4b-prose2">The cloth on the right is sewn in small pixels; the full loom runs on the <a href="./embroidery.html">embroidery</a> page, alongside a quiet <a href="./lab.html">lab</a> of experiments and the older <a href="./#archive">archive</a>.</p>
    <div class="r4b-colophon">${kit.knot()}<span class="r4b-end">Thank you for stopping by.</span></div>
  </article>
  <aside class="r4b-spine" aria-label="Embroidered great-schema bookmark and vigil candles">
    ${kit.cloth()}
    <div class="r4b-vigil" aria-hidden="true">${kit.candle()}${kit.candle()}</div>
  </aside>`;

  const trim = root.querySelector('.r4b-trim');
  const rush = root.querySelector('.r4b-rushnyk');
  const tCtx = trim.getContext('2d');
  const rCtx = rush.getContext('2d');

  function drawTrim() {
    const sc = window.innerWidth < 600 ? 3 : 4;
    const w = Math.max(88, Math.ceil(window.innerWidth / sc));
    const h = Math.max(110, Math.ceil(window.innerHeight / sc));
    trim.width = w; trim.height = h;
    tCtx.fillStyle = '#050404'; tCtx.fillRect(0, 0, w, h);

    // Fine woven monastic linen grain
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const d = (x + y) & 3;
        if (d === 0) { tCtx.fillStyle = '#0c0b09'; tCtx.fillRect(x, y, 1, 1); }
        else if (d === 2 && ((x - y) & 7) === 0) { tCtx.fillStyle = '#110f0d'; tCtx.fillRect(x, y, 1, 1); }
      }
    }

    const m = w < 140 ? 2 : 4;
    const x0 = m, y0 = m, x1 = w - 1 - m, y1 = h - 1 - m;
    const px = (x, y, c) => { tCtx.fillStyle = c; tCtx.fillRect(x, y, 1, 1); };
    const half = waveLen >> 1;

    // Continuous wave-stitch monastic linen hem on all 4 sides
    for (let x = x0 + 4; x <= x1 - 4; x++) {
      const k = (x - x0) % waveLen;
      const r = k < half ? k : waveLen - k;
      const step = Math.min(2, r);
      px(x, y0 + step, '#6e604b'); px(x, y1 - step, '#6e604b');
      if (k === 0) { px(x, y0 + 2, '#dcba67'); px(x, y1 - 2, '#dcba67'); }
      if (k === half) { px(x, y0, '#c5824f'); px(x, y1, '#c5824f'); }
    }
    for (let y = y0 + 4; y <= y1 - 4; y++) {
      const k = (y - y0) % waveLen;
      const r = k < half ? k : waveLen - k;
      const step = Math.min(2, r);
      px(x0 + step, y, '#6e604b'); px(x1 - step, y, '#6e604b');
      if (k === 0) { px(x0 + 2, y, '#dcba67'); px(x1 - 2, y, '#dcba67'); }
      if (k === half) { px(x0, y, '#c5824f'); px(x1, y, '#c5824f'); }
    }
    // Corner embroidered diamond knots
    for (const [cx, cy] of [[x0 + 2, y0 + 2], [x1 - 2, y0 + 2], [x0 + 2, y1 - 2], [x1 - 2, y1 - 2]]) {
      px(cx, cy, '#dcba67');
      px(cx - 1, cy, '#e8e2d2'); px(cx + 1, cy, '#e8e2d2'); px(cx, cy - 1, '#e8e2d2'); px(cx, cy + 1, '#e8e2d2');
      px(cx - 1, cy - 1, '#c5824f'); px(cx + 1, cy + 1, '#c5824f');
    }
  }

  function drawRushnyk() {
    const cell = window.innerWidth < 600 ? 2 : 3;
    const cols = Math.max(44, Math.min(148, Math.floor(rush.parentElement.clientWidth / cell)));
    const rows = 16, mid = cols >> 1;
    rush.width = cols * cell; rush.height = rows * cell;
    rush.style.width = `${cols * cell}px`; rush.style.height = `${rows * cell}px`;
    rCtx.clearRect(0, 0, rush.width, rush.height);

    // Sawtooth top & bottom towel edges
    for (let x = 0; x < cols; x++) {
      const k = Math.abs(x - mid) % 6, rise = k < 3 ? k : 6 - k;
      rCtx.fillStyle = rise === 0 ? '#dcba67' : '#806a4d';
      rCtx.fillRect(x * cell, (rise > 1 ? 1 : 0) * cell, cell, cell);
      rCtx.fillRect(x * cell, (rows - 1 - (rise > 1 ? 1 : 0)) * cell, cell, cell);
    }
    // Centerpiece: seeded choice of 8-point Star or Tree, flanked by facing crowned birds
    const center = starCenter ? STAR : TREE;
    sew(rCtx, center, mid - (center[0].length >> 1), 3, cell);
    const seq = starCenter ? [[ROOSTER, 3], [TREE, 3], [STAR, 3]] : [[ROOSTER, 3], [STAR, 3], [TREE, 3]];
    let at = (center[0].length >> 1) + stitchGap + 2;
    for (let i = 0; i < 6; i++) {
      const [spr, sy] = seq[i % seq.length], sw = spr[0].length;
      if (mid + at + sw > cols - 1 || mid - at - sw < 1) break;
      const right = spr === ROOSTER ? flip(spr) : spr;
      sew(rCtx, right, mid + at, sy, cell);
      sew(rCtx, spr, mid - at - sw, sy, cell);
      at += sw + 3 + (i % 2);
    }
  }

  const redraw = () => { drawTrim(); drawRushnyk(); };
  redraw();
  window.addEventListener('resize', redraw);
  return () => window.removeEventListener('resize', redraw);
}
