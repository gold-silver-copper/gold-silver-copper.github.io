// Round 4 / Entry 02: Metal-Inlay Incunabulum — Printer's Leaf with Stepped-Fret Trim & Rushnyk Frieze
const INK = { '#': '#e8e2d2', g: '#dcba67', c: '#c5824f', d: '#6a553d' };
const TREE = [
  '.....g.....','...c.#.c...','..#.###.#..','...c.#.c...','.g..###..g.',
  '#c.#.#.#.c#','..#.###.#..','...c.#.c...','.....#.....','...c.#.c...','..#######..',
];
const BIRD = [
  '......##...','.....#g#c..','....####...','..c.#####..',
  '.c#######..','c##g####...','..#####....','....#.#....','...c...c...',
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
  const fretStep = 8 + (Math.abs(seed) % 3) * 2;
  const goldFirst = rand() > 0.5;
  const starGap = 2 + Math.floor(rand() * 3);

  root.id = 'incunabulum';
  root.innerHTML = `<style>
    body { padding: 0; background: #050404; overflow-x: hidden; }
    #incunabulum { --paper: #eee7d3; --gold: #dcba67; --copper: #c5824f;
      position: relative; max-width: 1060px; margin: 0 auto; min-height: 100svh;
      padding: clamp(24px,4vh,42px) clamp(24px,4vw,48px) 72px;
      display: grid; grid-template-columns: 144px minmax(0,1fr); column-gap: clamp(32px,5.5vw,76px);
      grid-template-rows: auto 1fr auto; color: var(--paper); isolation: isolate; }
    #incunabulum canvas { image-rendering: pixelated; display: block; }
    .r4a-trim { position: fixed; inset: 0; width: 100vw; height: 100vh; pointer-events: none; z-index: 0; }
    #incunabulum > :not(.r4a-trim) { position: relative; z-index: 1; }
    .r4a-spine { grid-area: 1 / 1 / 4 / 2; display: flex; flex-direction: column; align-items: center; gap: 18px; padding-top: 6px; }
    #incunabulum .cloth { width: 138px; height: auto; }
    #incunabulum .knot { width: 40px; height: 40px; }
    .r4a-nav { grid-area: 1 / 2; display: flex; flex-wrap: wrap; align-items: center; gap: 6px; padding-top: 8px; }
    .r4a-nav a { display: inline-flex; align-items: center; justify-content: center; min-height: 30px; padding: 6px 11px;
      font: 700 11px/1 var(--mono); letter-spacing: .12em; text-transform: uppercase; text-decoration: none;
      color: var(--paper); background: rgba(7,6,5,.92); border: 1px solid #493d2d; border-top-color: var(--gold);
      box-shadow: inset 0 1px 0 rgba(238,231,211,.08); transition: background .14s, color .14s, border-color .14s; }
    .r4a-nav a:hover { background: var(--gold); color: #050404; border-color: var(--paper); }
    .r4a-nav a:focus-visible, .r4a-sub a:focus-visible { outline: 2px solid var(--gold); outline-offset: 2px; }
    .r4a-leaf { grid-area: 2 / 2; align-self: center; padding: clamp(28px,5vh,54px) 0 clamp(22px,4vh,40px); min-width: 0; }
    .r4a-leaf h1 { margin: 0; width: min(100%, 490px); }
    #incunabulum .mark { width: 100%; height: auto; }
    .r4a-by { margin: 18px 0 0; font: 700 11px/1 var(--mono); letter-spacing: .22em; text-transform: uppercase; color: #9c9282; }
    .r4a-by .g { color: var(--gold); } .r4a-by .c { color: var(--copper); }
    .r4a-leaf p { margin: 36px 0 0; max-width: 40ch; font: 400 clamp(19px,2.1vw,25px)/1.5 Georgia, 'Times New Roman', serif;
      color: #e3dbc8; text-wrap: pretty; }
    .r4a-leaf p::first-letter { float: left; font: 400 3em/.84 var(--ustav); color: var(--gold); margin: 4px 10px 0 0; }
    .r4a-sign { display: block; margin-top: 24px; font: italic 17px/1.4 Georgia, serif; color: var(--copper); }
    .r4a-sub { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 14px; margin-top: 22px;
      padding-top: 14px; border-top: 1px solid rgba(197,130,79,.36); font: 400 12px/1.4 var(--mono); }
    .r4a-sub a { color: #cfc6b4; text-decoration: none; border-bottom: 1px solid #5c4b37; padding: 3px 2px;
      letter-spacing: .09em; text-transform: uppercase; font-size: 11px; }
    .r4a-sub a:hover { color: #050404; background: var(--gold); border-bottom-color: var(--gold); }
    .r4a-altar { grid-area: 3 / 2; display: flex; align-items: flex-end; justify-content: space-between; gap: 12px;
      padding-top: 10px; border-top: 1px solid rgba(220,186,103,.24); }
    #incunabulum .candle { width: 26px; height: 70px; flex: none; }
    .r4a-rushnyk { flex: 1; min-width: 0; align-self: center; }
    @media (max-width: 720px) {
      #incunabulum { padding: 18px 16px 68px; grid-template-columns: 70px minmax(0,1fr); column-gap: 16px; }
      .r4a-nav { grid-column: 1 / 3; grid-row: 1; padding-top: 0; margin-bottom: 14px; gap: 4px; }
      .r4a-nav a { font-size: 10px; padding: 6px 8px; letter-spacing: .07em; }
      .r4a-spine { grid-area: 2 / 1 / 4 / 2; padding-top: 4px; }
      #incunabulum .cloth { width: 68px; }
      .r4a-leaf { grid-area: 2 / 2; padding: 10px 0 18px; }
      .r4a-leaf p { margin-top: 22px; font-size: 17px; }
      .r4a-altar { grid-area: 3 / 2; gap: 6px; }
      #incunabulum .candle { width: 20px; height: 54px; }
    }
    @media (prefers-reduced-motion: reduce) { .r4a-nav a { transition: none; } }
  </style>
  <canvas class="r4a-trim" aria-hidden="true"></canvas>
  <aside class="r4a-spine" aria-label="Embroidered great-schema bookmark">${kit.cloth()}${kit.knot()}</aside>
  <nav class="r4a-nav" aria-label="Works"><a href="./lantern/">Lantern</a><a href="./gunfight/">Gunfight</a><a href="./chinarl/">ChinaRL</a><a href="./szczja/app/index.html">szczja</a><a href="./ruthenian/">Ruthenian</a></nav>
  <article class="r4a-leaf">
    <h1 aria-label="MOGY.LA">${kit.mark()}</h1>
    <div class="r4a-by"><span class="g">Gold</span> · Silver · <span class="c">Copper</span></div>
    <p>I write programs to play with words, from a dictionary of Ruthenian to a Lisp of my own. When I get tired of words, I make games and teach small pixel looms to stitch.</p>
    <span class="r4a-sign">Thank you for stopping by.</span>
    <nav class="r4a-sub" aria-label="More pages"><a href="./embroidery.html">Embroidery</a><a href="./lab.html">Lab</a><a href="./#archive">Archive</a></nav>
  </article>
  <div class="r4a-altar" aria-hidden="true">${kit.candle()}<canvas class="r4a-rushnyk"></canvas>${kit.candle()}</div>`;

  const trim = root.querySelector('.r4a-trim');
  const rush = root.querySelector('.r4a-rushnyk');
  const tCtx = trim.getContext('2d');
  const rCtx = rush.getContext('2d');

  function drawTrim() {
    const sc = window.innerWidth < 600 ? 3 : 4;
    const w = Math.max(88, Math.ceil(window.innerWidth / sc));
    const h = Math.max(110, Math.ceil(window.innerHeight / sc));
    trim.width = w; trim.height = h;
    tCtx.fillStyle = '#050404'; tCtx.fillRect(0, 0, w, h);
    // Subtle dark wool twill ground
    tCtx.fillStyle = '#0b0a09';
    for (let y = 0; y < h; y += 2) for (let x = y & 3; x < w; x += 4) tCtx.fillRect(x, y, 1, 1);

    const m = w < 140 ? 2 : 4;
    const x0 = m, y0 = m, x1 = w - 1 - m, y1 = h - 1 - m;
    const px = (x, y, c) => { tCtx.fillStyle = c; tCtx.fillRect(x, y, 1, 1); };
    const cA = goldFirst ? '#dcba67' : '#c5824f', cB = goldFirst ? '#c5824f' : '#dcba67';

    // Full-frame inlaid stepped-fret border
    for (let x = x0; x <= x1; x++) {
      px(x, y0, '#3a3025'); px(x, y1, '#3a3025');
      if (x > x0 + 5 && x < x1 - 5) {
        const k = (x - x0) % fretStep;
        if (k === 0) { px(x, y0 + 2, '#e8e2d2'); px(x, y1 - 2, '#e8e2d2'); }
        if (k === 1 || k === fretStep - 1) { px(x, y0 + 1, cA); px(x, y1 - 1, cA); }
        if (k === (fretStep >> 1)) { px(x, y0 + 2, cB); px(x, y1 - 2, cB); px(x, y0 + 3, '#574530'); px(x, y1 - 3, '#574530'); }
      }
    }
    for (let y = y0; y <= y1; y++) {
      px(x0, y, '#3a3025'); px(x1, y, '#3a3025');
      if (y > y0 + 5 && y < y1 - 5) {
        const k = (y - y0) % fretStep;
        if (k === 0) { px(x0 + 2, y, '#e8e2d2'); px(x1 - 2, y, '#e8e2d2'); }
        if (k === 1 || k === fretStep - 1) { px(x0 + 1, y, cA); px(x1 - 1, y, cA); }
        if (k === (fretStep >> 1)) { px(x0 + 2, y, cB); px(x1 - 2, y, cB); px(x0 + 3, y, '#574530'); px(x1 - 3, y, '#574530'); }
      }
    }
    // Forged corner inlay crosses
    for (const [cx, cy] of [[x0 + 3, y0 + 3], [x1 - 3, y0 + 3], [x0 + 3, y1 - 3], [x1 - 3, y1 - 3]]) {
      px(cx, cy, '#e8e2d2');
      px(cx - 1, cy, '#dcba67'); px(cx + 1, cy, '#dcba67'); px(cx, cy - 1, '#dcba67'); px(cx, cy + 1, '#dcba67');
      px(cx - 2, cy - 2, '#c5824f'); px(cx + 2, cy - 2, '#c5824f'); px(cx - 2, cy + 2, '#c5824f'); px(cx + 2, cy + 2, '#c5824f');
    }
  }

  function drawRushnyk() {
    const cell = window.innerWidth < 600 ? 2 : 3;
    const avail = Math.max(36, Math.floor((rush.parentElement.clientWidth - (window.innerWidth < 600 ? 54 : 78)) / cell));
    const cols = Math.min(130, avail), rows = 17, mid = cols >> 1;
    rush.width = cols * cell; rush.height = rows * cell;
    rush.style.width = `${cols * cell}px`; rush.style.height = `${rows * cell}px`;
    rCtx.clearRect(0, 0, rush.width, rush.height);

    // Top & bottom rushnyk stitch hems
    for (let x = 0; x < cols; x++) {
      const w = (x & 3) === 0 ? '#dcba67' : ((x & 1) === 0 ? '#c5824f' : null);
      if (w) { rCtx.fillStyle = w; rCtx.fillRect(x * cell, 0, cell, cell); rCtx.fillRect(x * cell, (rows - 1) * cell, cell, cell); }
    }
    // Central Tree of Life, flanked symmetrically by facing folk birds and 8-point stars
    sew(rCtx, TREE, mid - 5, 3, cell);
    const seq = [[BIRD, 4], [STAR, 4], [BIRD, 4]];
    let at = 8 + starGap;
    for (let i = 0; i < 6; i++) {
      const [spr, sy] = seq[i % seq.length], sw = spr[0].length;
      if (mid + at + sw > cols - 1 || mid - at - sw < 1) break;
      const right = spr === BIRD ? flip(spr) : spr;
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
