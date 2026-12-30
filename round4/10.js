// Round 4 / Entry 10: Austere Dark Folk Asymmetry — Taper-Crowned Spine, Sawtooth Trim & Swallow Rushnyk
const INK = { '#': '#e8e2d2', g: '#dcba67', c: '#c5824f' };
const PINE = [
  '....g....','...###...','..c#g#c..','...###...','..#####..',
  '.c##g##c.','.#######.','c###g###c','....#....','..c.#.c..','..#####..',
];
const SWALLOW = [
  '.......##..','......#g#c.','....#####..','..#######..',
  'c###g###...','.c#####....','c...##.....','....c.c....',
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
  const toothSpan = 6 + (Math.abs(seed) % 3) * 2;
  const swapAccent = rand() > 0.5;
  const birdStride = 2 + Math.floor(rand() * 3);

  root.id = 'folk';
  root.innerHTML = `<style>
    body { padding: 0; background: #050404; overflow-x: hidden; }
    #folk { --paper: #eee7d3; --gold: #dcba67; --copper: #c5824f;
      position: relative; max-width: 1120px; margin: 0 auto; min-height: 100svh;
      padding: clamp(22px,3.8vh,38px) clamp(22px,4vw,48px) 72px;
      display: grid; grid-template-columns: 176px minmax(0,1fr); column-gap: clamp(32px,6vw,86px);
      grid-template-rows: auto 1fr; color: var(--paper); isolation: isolate; }
    #folk canvas { image-rendering: pixelated; display: block; }
    .r4c-trim { position: fixed; inset: 0; width: 100vw; height: 100vh; pointer-events: none; z-index: 0; }
    #folk > :not(.r4c-trim) { position: relative; z-index: 1; }
    .r4c-head { grid-area: 1 / 1 / 2 / 3; display: flex; flex-wrap: wrap; align-items: center;
      justify-content: space-between; gap: 10px 18px; padding-bottom: 16px;
      border-bottom: 1px solid rgba(197,130,79,.4); margin-bottom: clamp(22px,4.5vh,48px); }
    .r4c-nav, .r4c-etc { display: flex; flex-wrap: wrap; gap: 6px; margin: 0; }
    .r4c-nav a { display: inline-flex; align-items: center; justify-content: center; min-height: 30px; padding: 6px 10px;
      font: 700 11px/1 var(--mono); letter-spacing: .11em; text-transform: uppercase; text-decoration: none;
      color: var(--paper); background: #070606; border: 1px solid #3a3631; border-left: 2px solid var(--copper);
      transition: background .14s, color .14s, border-color .14s; }
    .r4c-nav a:hover { background: var(--paper); color: #050404; border-color: var(--paper); }
    .r4c-etc a { display: inline-flex; align-items: center; min-height: 28px; padding: 4px 8px;
      font: 400 11px/1 var(--mono); letter-spacing: .12em; text-transform: uppercase; text-decoration: none;
      color: #b8afa0; border: 1px solid #2e2a25; background: rgba(5,4,4,.84);
      transition: background .14s, color .14s, border-color .14s; }
    .r4c-etc a:hover { background: var(--gold); color: #050404; border-color: var(--gold); }
    .r4c-head a:focus-visible { outline: 2px solid var(--gold); outline-offset: 2px; }
    .r4c-pillar { grid-area: 2 / 1; display: flex; flex-direction: column; align-items: center; gap: 16px; align-self: start; }
    .r4c-crown { display: flex; align-items: flex-end; justify-content: center; gap: 12px; }
    #folk .candle { width: 26px; height: 70px; }
    #folk .knot { width: 40px; height: 40px; margin-bottom: 4px; }
    #folk .cloth { width: 138px; height: auto; }
    .r4c-leaf { grid-area: 2 / 2; align-self: center; padding: 8px 0 12px; min-width: 0; }
    .r4c-leaf h1 { margin: 0; width: min(100%, 510px); }
    #folk .mark { width: 100%; height: auto; }
    .r4c-by { margin: 18px 0 0; font: 700 11px/1 var(--mono); letter-spacing: .24em; text-transform: uppercase; color: #8c8274; }
    .r4c-by .g { color: var(--gold); } .r4c-by .c { color: var(--copper); }
    .r4c-leaf p { margin: 38px 0 0; max-width: 39ch; font: 400 clamp(20px,2.2vw,26px)/1.5 Georgia, 'Times New Roman', serif;
      color: #e4dcc9; text-wrap: pretty; }
    .r4c-leaf p::first-letter { float: left; font: 400 3em/.84 var(--ustav); color: var(--copper); margin: 4px 10px 0 0; }
    .r4c-end { display: block; margin-top: 26px; font: italic 17px/1.4 Georgia, serif; color: var(--gold); }
    .r4c-tail { margin-top: clamp(28px,5vh,46px); padding-top: 14px; border-top: 1px solid rgba(220,186,103,.24); max-width: 540px; overflow: hidden; }
    .r4c-rushnyk { max-width: 100%; }
    @media (max-width: 740px) {
      #folk { padding: 16px 14px 68px; grid-template-columns: 74px minmax(0,1fr); column-gap: 14px; }
      .r4c-head { padding-bottom: 12px; margin-bottom: 16px; gap: 8px; }
      .r4c-nav a, .r4c-etc a { font-size: 10px; padding: 5px 7px; letter-spacing: .06em; }
      .r4c-pillar { gap: 10px; }
      .r4c-crown { flex-wrap: wrap; gap: 4px 6px; justify-content: center; }
      #folk .candle { width: 18px; height: 48px; }
      #folk .knot { width: 32px; height: 32px; order: -1; margin: 0 18px 2px; }
      #folk .cloth { width: 70px; }
      .r4c-leaf { align-self: start; padding-top: 2px; }
      .r4c-leaf p { margin-top: 22px; font-size: 17px; }
      .r4c-end { margin-top: 18px; font-size: 15px; }
      .r4c-tail { margin-top: 22px; }
    }
    @media (prefers-reduced-motion: reduce) { .r4c-head a { transition: none; } }
  </style>
  <canvas class="r4c-trim" aria-hidden="true"></canvas>
  <header class="r4c-head">
    <nav class="r4c-nav" aria-label="Works"><a href="./lantern/">Lantern</a><a href="./gunfight/">Gunfight</a><a href="./chinarl/">ChinaRL</a><a href="./szczja/app/index.html">szczja</a><a href="./ruthenian/">Ruthenian</a></nav>
    <nav class="r4c-etc" aria-label="More pages"><a href="./embroidery.html">Embroidery</a><a href="./lab.html">Lab</a><a href="./#archive">Archive</a></nav>
  </header>
  <aside class="r4c-pillar" aria-label="Vigil candles, trefoil knot, and great-schema cloth">
    <div class="r4c-crown" aria-hidden="true">${kit.candle()}${kit.knot()}${kit.candle()}</div>
    ${kit.cloth()}
  </aside>
  <article class="r4c-leaf">
    <h1 aria-label="MOGY.LA">${kit.mark()}</h1>
    <div class="r4c-by"><span class="g">Gold</span> · Silver · <span class="c">Copper</span></div>
    <p>I write programs to play with words, from a dictionary of Ruthenian to a Lisp of my own. When I get tired of words, I make games.</p>
    <span class="r4c-end">Thank you for stopping by.</span>
    <div class="r4c-tail" aria-hidden="true"><canvas class="r4c-rushnyk"></canvas></div>
  </article>`;

  const trim = root.querySelector('.r4c-trim');
  const rush = root.querySelector('.r4c-rushnyk');
  const tCtx = trim.getContext('2d');
  const rCtx = rush.getContext('2d');

  function drawTrim() {
    const sc = window.innerWidth < 600 ? 3 : 4;
    const w = Math.max(88, Math.ceil(window.innerWidth / sc));
    const h = Math.max(110, Math.ceil(window.innerHeight / sc));
    trim.width = w; trim.height = h;
    tCtx.fillStyle = '#050404'; tCtx.fillRect(0, 0, w, h);

    const m = w < 140 ? 2 : 4;
    const x0 = m, y0 = m, x1 = w - 1 - m, y1 = h - 1 - m;
    const px = (x, y, c) => { tCtx.fillStyle = c; tCtx.fillRect(x, y, 1, 1); };
    const c1 = swapAccent ? '#dcba67' : '#c5824f', c2 = swapAccent ? '#c5824f' : '#dcba67';

    // Austere dark folk sawtooth & diamond woodcut border
    for (let x = x0 + 4; x <= x1 - 4; x++) {
      const k = (x - x0) % toothSpan;
      if ((x & 1) === 0) { px(x, y0, '#443b30'); px(x, y1, '#443b30'); }
      if (k === 0) { px(x, y0 + 1, c1); px(x, y0 + 2, '#e8e2d2'); px(x, y1 - 1, c1); px(x, y1 - 2, '#e8e2d2'); }
      if (k === 1 || k === toothSpan - 1) { px(x, y0 + 1, '#7c6952'); px(x, y1 - 1, '#7c6952'); }
      if (k === (toothSpan >> 1)) { px(x, y0 + 2, c2); px(x, y1 - 2, c2); }
    }
    for (let y = y0 + 4; y <= y1 - 4; y++) {
      const k = (y - y0) % toothSpan;
      if ((y & 1) === 0) { px(x0, y, '#443b30'); px(x1, y, '#443b30'); }
      if (k === 0) { px(x0 + 1, y, c1); px(x0 + 2, y, '#e8e2d2'); px(x1 - 1, y, c1); px(x1 - 2, y, '#e8e2d2'); }
      if (k === 1 || k === toothSpan - 1) { px(x0 + 1, y, '#7c6952'); px(x1 - 1, y, '#7c6952'); }
      if (k === (toothSpan >> 1)) { px(x0 + 2, y, c2); px(x1 - 2, y, c2); }
    }
    // Four stark corner stars
    for (const [cx, cy] of [[x0 + 2, y0 + 2], [x1 - 2, y0 + 2], [x0 + 2, y1 - 2], [x1 - 2, y1 - 2]]) {
      px(cx, cy, '#e8e2d2');
      px(cx - 1, cy - 1, '#dcba67'); px(cx + 1, cy - 1, '#dcba67'); px(cx - 1, cy + 1, '#dcba67'); px(cx + 1, cy + 1, '#dcba67');
      px(cx - 2, cy, '#c5824f'); px(cx + 2, cy, '#c5824f'); px(cx, cy - 2, '#c5824f'); px(cx, cy + 2, '#c5824f');
    }
  }

  function drawRushnyk() {
    const cell = window.innerWidth < 600 ? 2 : 3;
    const cols = Math.max(46, Math.min(132, Math.floor(rush.parentElement.clientWidth / cell)));
    const rows = 16, mid = cols >> 1;
    rush.width = cols * cell; rush.height = rows * cell;
    rush.style.width = `${cols * cell}px`; rush.style.height = `${rows * cell}px`;
    rCtx.clearRect(0, 0, rush.width, rush.height);

    // Subtle geometric stitch rail top & foot
    for (let x = 0; x < cols; x++) {
      if ((x & 1) === 0) {
        rCtx.fillStyle = (x % 6 === 0) ? '#dcba67' : '#61503c';
        rCtx.fillRect(x * cell, 0, cell, cell);
        rCtx.fillRect(x * cell, (rows - 1) * cell, cell, cell);
      }
    }
    // Stylized pine sapling center flanked by facing folk swallows & 8-point stars
    sew(rCtx, PINE, mid - 4, 2, cell);
    const seq = [[SWALLOW, 4], [STAR, 3], [PINE, 2]];
    let at = 7 + birdStride;
    for (let i = 0; i < 6; i++) {
      const [spr, sy] = seq[i % seq.length], sw = spr[0].length;
      if (mid + at + sw > cols - 1 || mid - at - sw < 1) break;
      const right = spr === SWALLOW ? flip(spr) : spr;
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
