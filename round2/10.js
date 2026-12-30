// Round 2 / Entry 10: 11x11 Pixel-Stitch Bitmask Loom + Passive Vector Lissajous
const LINKS = [
  ['Lantern', './lantern/'], ['Gunfight', './gunfight/'], ['ChinaRL', './chinarl/'],
  ['szczja', './szczja/app/index.html'], ['Ruthenian', './ruthenian/'], ['Archive', './#archive'],
];

const STAMPS = {
  CROSS: [0x020,0x070,0x020,0x1f8,0x020,0x020,0x020,0x070,0x0a8,0x1fc,0x3fe],
  STAR:  [0x020,0x020,0x124,0x0a8,0x070,0x7ff,0x070,0x0a8,0x124,0x020,0x020],
  KNOT:  [0x0e0,0x110,0x208,0x444,0x4a4,0x514,0x4a4,0x444,0x208,0x110,0x0e0],
  CLEAR: [0,0,0,0,0,0,0,0,0,0,0],
};

const THREADS = [
  ['GOLD', '#cfb53b', '#f2e4b0'],
  ['SILV', '#d6d0c4', '#ffffff'],
  ['COPP', '#b87333', '#f2cfb0'],
];

const el = (t, c, txt) => { const n = document.createElement(t); if (c) n.className = c; if (txt != null) n.textContent = txt; return n; };

export function mount(root) {
  root.textContent = '';
  const style = el('style');
  style.textContent = `
    main { max-width:none !important; margin:0 !important; padding:0 !important; width:100%; min-height:100vh; background:transparent; }
    .r2c { min-height:100vh; display:flex; flex-direction:column; padding-bottom:68px; color:var(--ash); font-family:var(--mono); }
    .r2c-bar { display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:8px 14px;
      padding:10px clamp(12px,2.4vw,24px); background:rgba(5,4,4,.8); border-bottom:1px solid rgba(207,181,59,.24); }
    .r2c-id { display:flex; align-items:center; gap:10px; }
    .r2c-vec { width:34px; height:34px; display:block; flex:none; }
    .r2c-mark { margin:0; font:400 clamp(22px,2.6vw,30px)/1 var(--ustav); letter-spacing:.08em; color:var(--bone); }
    .r2c-mark span { color:var(--gold); }
    .r2c-nav { display:flex; flex-wrap:wrap; gap:5px; margin:0; }
    .r2c-nav a { display:inline-flex; align-items:center; justify-content:center; min-height:32px; padding:6px 10px;
      font:700 11px/1 var(--mono); letter-spacing:.11em; text-transform:uppercase; text-decoration:none;
      color:var(--bone); background:rgba(8,7,7,.86); border:1px solid var(--iron); border-top-color:rgba(207,181,59,.45);
      box-shadow:inset 0 1px 0 rgba(232,226,210,.08); transition:color .14s, background .14s, border-color .14s; }
    .r2c-nav a:hover { color:var(--black); background:var(--gold); border-color:var(--bone); }
    .r2c-nav a:focus-visible, .r2c button:focus-visible { outline:2px solid var(--gold); outline-offset:2px; }
    .r2c-body { padding:clamp(16px,3.2vh,32px) clamp(12px,2.4vw,24px) 0; display:flex; align-items:flex-start; }
    .r2c-loom { width:min(324px, 100%); background:rgba(6,5,5,.85); border:1px solid var(--iron); border-left:2px solid var(--gold);
      padding:12px 13px; box-shadow:0 10px 28px rgba(0,0,0,.55); }
    .r2c-head { display:flex; align-items:center; justify-content:space-between; gap:8px; margin-bottom:9px; }
    .r2c-kicker { font:700 10px/1 var(--mono); letter-spacing:.16em; text-transform:uppercase; color:var(--gold); }
    .r2c-btn { font:700 10px/1 var(--mono); letter-spacing:.08em; text-transform:uppercase; color:var(--bone);
      background:rgba(14,13,12,.92); border:1px solid var(--iron); padding:5px 7px; cursor:pointer; }
    .r2c-btn:hover { color:var(--black); background:var(--gold); border-color:var(--gold); }
    .r2c-btn[aria-pressed='true'] { color:var(--black); background:var(--bone); border-color:var(--bone); }
    .r2c-mid { display:grid; grid-template-columns:132px 1fr; gap:11px; align-items:start; }
    .r2c-grid { width:132px; height:132px; image-rendering:pixelated; background:#090808; border:1px solid var(--iron);
      cursor:crosshair; touch-action:none; display:block; }
    .r2c-tools { display:flex; flex-wrap:wrap; gap:4px; }
    .r2c-note { margin:8px 0 0; font:400 10px/1.45 var(--mono); color:var(--dust); }
    .r2c-hex { margin:9px 0 0; padding:7px 8px; background:rgba(12,11,10,.92); border:1px solid rgba(61,59,56,.75);
      font:400 10px/1.45 var(--mono); color:var(--silver); word-break:break-word; }
    .r2c-loom[data-collapsed='1'] .r2c-fold { display:none; }
    .r2c-loom[data-collapsed='1'] { width:auto; padding:8px 10px; }
    .r2c-loom[data-collapsed='1'] .r2c-head { margin-bottom:0; }
    @media (max-width:680px) {
      .r2c-bar { flex-direction:column; align-items:stretch; padding:8px 10px; }
      .r2c-nav { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:4px; }
      .r2c-nav a { font-size:10px; padding:6px 4px; letter-spacing:.05em; }
    }
    @media (prefers-reduced-motion:reduce) { .r2c-nav a { transition:none; } }
  `;

  const wrap = el('div', 'r2c');
  const bar = el('header', 'r2c-bar');
  const id = el('div', 'r2c-id');
  const vec = el('canvas', 'r2c-vec');
  vec.width = 68; vec.height = 68; vec.setAttribute('aria-hidden', 'true');
  const mark = el('h1', 'r2c-mark');
  mark.setAttribute('aria-label', 'MOGY.LA');
  mark.append('MOGY', el('span', '', '.'), 'LA');
  id.append(vec, mark);

  const nav = el('nav', 'r2c-nav');
  nav.setAttribute('aria-label', 'Projects and archive');
  for (const [label, href] of LINKS) { const a = el('a', '', label); a.href = href; nav.append(a); }
  bar.append(id, nav);

  const body = el('div', 'r2c-body');
  const loom = el('section', 'r2c-loom');
  loom.setAttribute('aria-label', '11 by 11 pixel stitch bitmask loom');
  const head = el('div', 'r2c-head');
  head.append(el('span', 'r2c-kicker', '╬ 11×11 STITCH BITMASK'));
  const btnMin = el('button', 'r2c-btn', 'HIDE');
  btnMin.type = 'button'; btnMin.setAttribute('aria-expanded', 'true');
  head.append(btnMin);

  const fold = el('div', 'r2c-fold');
  const mid = el('div', 'r2c-mid');
  const grid = el('canvas', 'r2c-grid');
  grid.width = 11; grid.height = 11;
  grid.setAttribute('role', 'img');
  grid.setAttribute('aria-label', 'Interactive 11 by 11 pixel stitch canvas');

  const side = el('div');
  const tools = el('div', 'r2c-tools');
  const btnSym = el('button', 'r2c-btn', '4× SYM');
  btnSym.type = 'button'; btnSym.setAttribute('aria-pressed', 'true');
  const btnThread = el('button', 'r2c-btn', 'GOLD');
  btnThread.type = 'button';
  const btnCopy = el('button', 'r2c-btn', 'COPY HEX');
  btnCopy.type = 'button';
  tools.append(btnSym, btnThread, btnCopy);
  for (const name of Object.keys(STAMPS)) {
    const b = el('button', 'r2c-btn', name); b.type = 'button';
    b.addEventListener('click', () => { rows = STAMPS[name].slice(); drawGrid(); });
    tools.append(b);
  }
  side.append(tools, el('p', 'r2c-note', 'Click or drag cells to draft a 1-bit sprite or cross-stitch glyph.'));
  mid.append(grid, side);

  const hexOut = el('div', 'r2c-hex');
  fold.append(mid, hexOut);
  loom.append(head, fold);
  body.append(loom);
  wrap.append(bar, body);
  root.append(style, wrap);

  let rows = STAMPS.CROSS.slice();
  let sym = true, threadIdx = 0, painting = null;
  const gCtx = grid.getContext('2d');

  function drawGrid() {
    const [, col, hi] = THREADS[threadIdx];
    gCtx.clearRect(0, 0, 11, 11);
    for (let y = 0; y < 11; y++) {
      for (let x = 0; x < 11; x++) {
        if ((rows[y] >> (10 - x)) & 1) {
          gCtx.fillStyle = (x === 5 || y === 5) ? hi : col;
          gCtx.fillRect(x, y, 1, 1);
        } else if (((x + y) & 1) === 0) {
          gCtx.fillStyle = 'rgba(61,59,56,0.28)';
          gCtx.fillRect(x, y, 1, 1);
        }
      }
    }
    hexOut.textContent = rows.map((r) => '0x' + r.toString(16).toUpperCase().padStart(3, '0')).join(' ');
  }

  function cellAt(e) {
    const rect = grid.getBoundingClientRect();
    const x = Math.floor(((e.clientX - rect.left) / rect.width) * 11);
    const y = Math.floor(((e.clientY - rect.top) / rect.height) * 11);
    return (x >= 0 && x < 11 && y >= 0 && y < 11) ? [x, y] : null;
  }

  function setBit(x, y, val) {
    const pts = sym ? [[x, y], [10 - x, y], [x, 10 - y], [10 - x, 10 - y]] : [[x, y]];
    for (const [px, py] of pts) {
      const bit = 1 << (10 - px);
      rows[py] = val ? (rows[py] | bit) : (rows[py] & ~bit);
    }
    drawGrid();
  }

  grid.addEventListener('pointerdown', (e) => {
    const pos = cellAt(e); if (!pos) return;
    grid.setPointerCapture?.(e.pointerId);
    const cur = (rows[pos[1]] >> (10 - pos[0])) & 1;
    painting = cur ? 0 : 1;
    setBit(pos[0], pos[1], painting);
  });
  grid.addEventListener('pointermove', (e) => {
    if (painting === null) return;
    const pos = cellAt(e); if (pos) setBit(pos[0], pos[1], painting);
  });
  const endPaint = () => { painting = null; };
  grid.addEventListener('pointerup', endPaint);
  grid.addEventListener('pointercancel', endPaint);

  btnSym.addEventListener('click', () => {
    sym = !sym; btnSym.textContent = sym ? '4× SYM' : '1× FREE';
    btnSym.setAttribute('aria-pressed', String(sym));
  });
  btnThread.addEventListener('click', () => {
    threadIdx = (threadIdx + 1) % THREADS.length;
    btnThread.textContent = THREADS[threadIdx][0];
    drawGrid();
  });
  btnCopy.addEventListener('click', () => {
    navigator.clipboard?.writeText(hexOut.textContent).catch(() => {});
    btnCopy.textContent = 'COPIED';
    setTimeout(() => { btnCopy.textContent = 'COPY HEX'; }, 1200);
  });
  btnMin.addEventListener('click', () => {
    const c = loom.dataset.collapsed === '1';
    loom.dataset.collapsed = c ? '0' : '1';
    btnMin.textContent = c ? 'HIDE' : 'LOOM';
    btnMin.setAttribute('aria-expanded', String(c));
  });

  // Passive accent: delicate primitive-vector 3:2 Lissajous stitch compass beside MOGY.LA
  const vCtx = vec.getContext('2d');
  const rm = window.matchMedia('(prefers-reduced-motion: reduce)');
  let raf = 0, t = 1.1, last = 0;

  function drawCompass(time) {
    vCtx.clearRect(0, 0, 68, 68);
    vCtx.strokeStyle = 'rgba(214,208,196,0.34)'; vCtx.lineWidth = 1;
    vCtx.beginPath();
    for (let i = 0; i <= 72; i++) {
      const u = (i / 72) * Math.PI * 2;
      const x = 34 + Math.sin(u * 3 + time * 0.4) * 23;
      const y = 34 + Math.sin(u * 2) * 23;
      if (i === 0) vCtx.moveTo(x, y); else vCtx.lineTo(x, y);
    }
    vCtx.stroke();
    const hx = 34 + Math.sin(time * 2.1 + time * 0.4) * 23;
    const hy = 34 + Math.sin(time * 1.4) * 23;
    vCtx.fillStyle = '#cfb53b';
    vCtx.fillRect(hx - 2, hy - 2, 4, 4);
  }

  function tick(ts) {
    raf = 0; if (rm.matches) return;
    const dt = last ? Math.min(0.05, (ts - last) / 1000) : 0;
    last = ts; t += dt;
    drawCompass(t);
    raf = requestAnimationFrame(tick);
  }
  const onRm = () => { if (rm.matches && raf) { cancelAnimationFrame(raf); raf = 0; } drawCompass(t); if (!rm.matches && !raf) { last = 0; raf = requestAnimationFrame(tick); } };
  rm.addEventListener?.('change', onRm);

  drawGrid();
  drawCompass(t);
  if (!rm.matches) raf = requestAnimationFrame(tick);

  return () => { if (raf) cancelAnimationFrame(raf); rm.removeEventListener?.('change', onRm); };
}
