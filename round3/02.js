// Round 3 / Entry 02: Restrained Needlework Borders — Monastic Broadsheet
const TOP_LINKS = [
  ['Lantern', './lantern/'], ['Gunfight', './gunfight/'], ['ChinaRL', './chinarl/'],
  ['szczja', './szczja/app/index.html'], ['Ruthenian', './ruthenian/'],
];
const FOOT_LINKS = [
  ['Embroidery', './embroidery.html'], ['Lab', './lab.html'], ['Archive', './#archive'],
];

// 15x19 handcoded 1-bit pixel Great Schema cross on stepped Golgotha
const CROSS_15 = [
  0x0100, 0x0100, 0x07c0, 0x0100, 0x0100, 0x3ff8, 0x0100, 0x0100, 0x0100,
  0x0100, 0x0380, 0x01c0, 0x0100, 0x0100, 0x07c0, 0x0fe0, 0x1ff0, 0x3ff8, 0x7ffc,
];

const el = (t, c, txt) => { const n = document.createElement(t); if (c) n.className = c; if (txt != null) n.textContent = txt; return n; };

export function mount(root) {
  root.textContent = '';
  const style = el('style');
  style.textContent = `
    main { max-width:none !important; margin:0 !important; padding:0 !important; width:100%; min-height:100vh; background:#050404; }
    .r3a { position:relative; min-height:100vh; display:flex; flex-direction:column; align-items:center;
      padding:clamp(22px,4.2vh,40px) clamp(18px,4vw,44px) 72px; color:var(--bone); font-family:var(--mono); isolation:isolate; }
    .r3a-bg { position:fixed; inset:0; width:100vw; height:100vh; image-rendering:pixelated; pointer-events:none; z-index:0; }
    .r3a-nav, .r3a-sheet { position:relative; z-index:1; width:min(640px, 100%); }
    .r3a-nav { display:flex; flex-wrap:wrap; justify-content:center; gap:6px; margin-bottom:clamp(26px,6vh,58px); }
    .r3a-nav a, .r3a-foot a { display:inline-flex; align-items:center; justify-content:center; min-height:30px; padding:6px 10px;
      font:700 11px/1 var(--mono); letter-spacing:.11em; text-transform:uppercase; text-decoration:none;
      color:var(--bone); background:rgba(5,4,4,.88); border:1px solid #3d3b38; border-top-color:rgba(207,181,59,.48);
      transition:color .14s, background .14s, border-color .14s; }
    .r3a-nav a:hover, .r3a-foot a:hover { color:#050404; background:#cfb53b; border-color:#e8e2d2; }
    .r3a-nav a:focus-visible, .r3a-foot a:focus-visible { outline:2px solid #cfb53b; outline-offset:2px; }
    .r3a-sheet { flex:1; display:flex; flex-direction:column; align-items:center; justify-content:center; text-align:center; }
    .r3a-emblem { width:60px; height:76px; image-rendering:pixelated; display:block; margin-bottom:16px; }
    .r3a-title { margin:0; font:400 clamp(38px,7vw,66px)/1 var(--ustav); letter-spacing:.09em; color:#e8e2d2; }
    .r3a-title span { color:#cfb53b; }
    .r3a-metals { margin:8px 0 22px; font:700 11px/1 var(--mono); letter-spacing:.28em; text-transform:uppercase; color:#786e62; }
    .r3a-metals .g { color:#cfb53b; } .r3a-metals .s { color:#e8e2d2; } .r3a-metals .c { color:#b87333; }
    .r3a-copy { max-width:46ch; margin:0 0 12px; font:400 13px/1.75 var(--mono); color:#b8b0a0; }
    .r3a-sub { max-width:44ch; margin:0; font:400 12px/1.65 var(--mono); color:#786e62; }
    .r3a-rule { width:min(240px, 60%); height:1px; margin:26px 0 18px;
      background:repeating-linear-gradient(90deg, #b87333 0 3px, transparent 3px 7px); }
    .r3a-foot { display:flex; flex-wrap:wrap; justify-content:center; gap:6px; }
    .r3a-foot a { color:#b8b0a0; border-top-color:#3d3b38; font-size:10px; padding:5px 9px; }
    @media (max-width:520px) {
      .r3a { padding:20px 16px 70px; }
      .r3a-nav a { font-size:10px; padding:6px 8px; letter-spacing:.07em; }
    }
    @media (prefers-reduced-motion:reduce) { .r3a-nav a, .r3a-foot a { transition:none; } }
  `;

  const wrap = el('div', 'r3a');
  const bg = el('canvas', 'r3a-bg'); bg.setAttribute('aria-hidden', 'true');

  const nav = el('nav', 'r3a-nav');
  nav.setAttribute('aria-label', 'Projects');
  for (const [label, href] of TOP_LINKS) { const a = el('a', '', label); a.href = href; nav.append(a); }

  const sheet = el('section', 'r3a-sheet');
  sheet.setAttribute('aria-label', 'MOGY.LA introduction');
  const emb = el('canvas', 'r3a-emblem');
  emb.width = 15; emb.height = 19; emb.setAttribute('aria-hidden', 'true');

  const title = el('h1', 'r3a-title');
  title.setAttribute('aria-label', 'MOGY.LA');
  title.append('MOGY', el('span', '', '.'), 'LA');
  const metals = el('p', 'r3a-metals');
  metals.append(el('span', 'g', 'gold'), ' · ', el('span', 's', 'silver'), ' · ', el('span', 'c', 'copper'));

  const copy = el('p', 'r3a-copy',
    'I make tools for playing music, exploring old words and getting lost in imaginary places.');
  const sub = el('p', 'r3a-sub',
    'Pick a button above to try one.');

  const foot = el('nav', 'r3a-foot');
  foot.setAttribute('aria-label', 'More pages');
  for (const [label, href] of FOOT_LINKS) { const a = el('a', '', label); a.href = href; foot.append(a); }

  sheet.append(emb, title, metals, copy, sub, el('div', 'r3a-rule'), foot);
  wrap.append(bg, nav, sheet);
  root.append(style, wrap);

  // Draw crisp 15x19 pixel Great Schema cross emblem
  const eCtx = emb.getContext('2d');
  for (let y = 0; y < 19; y++) {
    for (let x = 0; x < 15; x++) {
      if ((CROSS_15[y] >> (14 - x)) & 1) {
        eCtx.fillStyle = y >= 14 ? '#b87333' : (y === 2 || y === 5 || y === 10 || y === 11 ? '#cfb53b' : '#e8e2d2');
        eCtx.fillRect(x, y, 1, 1);
      }
    }
  }

  // Hand-coded low-res pixel needlework border on subtle black wool twill
  const bCtx = bg.getContext('2d');
  const rm = window.matchMedia('(prefers-reduced-motion: reduce)');
  let bw = 1, bh = 1, glint = 0, timer = 0;

  function px(x, y, c) { bCtx.fillStyle = c; bCtx.fillRect(x, y, 1, 1); }

  function drawBorder() {
    bCtx.fillStyle = '#050404';
    bCtx.fillRect(0, 0, bw, bh);

    // Subtle 4x4 diagonal black wool twill weave
    bCtx.fillStyle = '#0c0b0a';
    for (let y = 0; y < bh; y += 2) {
      for (let x = (y & 3); x < bw; x += 4) bCtx.fillRect(x, y, 1, 1);
    }

    const m = bw < 140 ? 2 : 5;
    const x0 = m, y0 = m, x1 = bw - 1 - m, y1 = bh - 1 - m;
    if (x1 - x0 < 24 || y1 - y0 < 24) return;

    // Outer & inner running stitch rails
    for (let x = x0; x <= x1; x++) {
      if ((x & 1) === 0) { px(x, y0, '#3d3b38'); px(x, y1, '#3d3b38'); }
      const phase = (x - x0) % 8;
      if (x > x0 + 5 && x < x1 - 5) {
        if (phase === 0) { px(x, y0 + 2, '#cfb53b'); px(x, y1 - 2, '#cfb53b'); }
        if (phase === 4) { px(x, y0 + 2, '#e8e2d2'); px(x, y1 - 2, '#e8e2d2'); }
        if (phase === 3 || phase === 5) { px(x, y0 + 3, '#b87333'); px(x, y1 - 3, '#b87333'); }
      }
    }
    for (let y = y0; y <= y1; y++) {
      if ((y & 1) === 0) { px(x0, y, '#3d3b38'); px(x1, y, '#3d3b38'); }
      const phase = (y - y0) % 8;
      if (y > y0 + 5 && y < y1 - 5) {
        if (phase === 0) { px(x0 + 2, y, '#cfb53b'); px(x1 - 2, y, '#cfb53b'); }
        if (phase === 4) { px(x0 + 2, y, '#e8e2d2'); px(x1 - 2, y, '#e8e2d2'); }
        if (phase === 3 || phase === 5) { px(x0 + 3, y, '#b87333'); px(x1 - 3, y, '#b87333'); }
      }
    }

    // Four small stitched gold corner crosses
    for (const [cx, cy] of [[x0 + 3, y0 + 3], [x1 - 3, y0 + 3], [x0 + 3, y1 - 3], [x1 - 3, y1 - 3]]) {
      px(cx, cy, '#e8e2d2');
      px(cx - 1, cy, '#cfb53b'); px(cx + 1, cy, '#cfb53b');
      px(cx, cy - 1, '#cfb53b'); px(cx, cy + 1, '#cfb53b');
    }

    // Single quiet passive needle glint walking along top stitch border
    const span = Math.max(1, x1 - x0 - 12);
    const gx = x0 + 6 + (glint % span);
    px(gx, y0 + 2, '#e8e2d2');
    px(gx, y0 + 1, '#cfb53b');
  }

  function resize() {
    const scale = window.innerWidth < 520 ? 3 : 4;
    bw = Math.max(80, Math.ceil(window.innerWidth / scale));
    bh = Math.max(100, Math.ceil(window.innerHeight / scale));
    bg.width = bw; bg.height = bh;
    drawBorder();
  }

  function startAnim() {
    if (timer || rm.matches) return;
    timer = window.setInterval(() => { glint = (glint + 1) % 4096; drawBorder(); }, 320);
  }
  const onRm = () => { if (rm.matches && timer) { clearInterval(timer); timer = 0; } drawBorder(); if (!rm.matches) startAnim(); };

  window.addEventListener('resize', resize);
  rm.addEventListener?.('change', onRm);
  resize();
  startAnim();

  return () => {
    if (timer) clearInterval(timer);
    window.removeEventListener('resize', resize);
    rm.removeEventListener?.('change', onRm);
  };
}
