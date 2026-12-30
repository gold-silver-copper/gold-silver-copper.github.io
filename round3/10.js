// Round 3 / Entry 10: Gilded Page of Black Linen — Illuminated Manuscript Folio
const TOP_LINKS = [
  ['Lantern', './lantern/'], ['Gunfight', './gunfight/'], ['ChinaRL', './chinarl/'],
  ['szczja', './szczja/app/index.html'], ['Ruthenian', './ruthenian/'],
];
const FOOT_LINKS = [
  ['Embroidery', './embroidery.html', 'Full live embroidery'],
  ['Lab', './lab.html', 'Experiments'],
  ['Archive', './#archive', 'Archive'],
];
const el = (t, c, txt) => { const n = document.createElement(t); if (c) n.className = c; if (txt != null) n.textContent = txt; return n; };

export function mount(root) {
  root.textContent = '';
  const style = el('style');
  style.textContent = `
    main { max-width:none !important; margin:0 !important; padding:0 !important; width:100%; min-height:100vh; background:#050404; }
    .r3c { position:relative; min-height:100vh; display:flex; flex-direction:column; align-items:center;
      padding:clamp(14px,3vh,28px) clamp(14px,3vw,28px) 74px; color:#e8e2d2; font-family:var(--mono); isolation:isolate; }
    .r3c-bg { position:fixed; inset:0; width:100vw; height:100vh; image-rendering:pixelated; pointer-events:none; z-index:0; }
    .r3c-page { position:relative; z-index:1; width:min(700px, 100%); flex:1; display:flex; flex-direction:column;
      padding:clamp(14px,2.8vw,28px) clamp(14px,3.2vw,34px);
      background:rgba(7,6,6,.76); border:1px solid #3d3b38; outline:1px solid rgba(207,181,59,.28); outline-offset:4px; }
    .r3c-top { display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:8px 14px;
      padding-bottom:14px; border-bottom:1px solid rgba(207,181,59,.32); }
    .r3c-run { font:700 10px/1 var(--mono); letter-spacing:.22em; text-transform:uppercase; color:#b87333; }
    .r3c-nav, .r3c-foot { display:flex; flex-wrap:wrap; gap:5px; margin:0; }
    .r3c-page a { display:inline-flex; align-items:center; justify-content:center; min-height:30px; padding:5px 9px;
      font:700 11px/1 var(--mono); letter-spacing:.1em; text-transform:uppercase; text-decoration:none;
      color:#e8e2d2; background:#050404; border:1px solid #3d3b38; border-top-color:rgba(207,181,59,.45);
      transition:color .14s, background .14s, border-color .14s; }
    .r3c-page a:hover { color:#050404; background:#cfb53b; border-color:#cfb53b; }
    .r3c-page a:focus-visible { outline:2px solid #cfb53b; outline-offset:2px; }
    .r3c-spread { flex:1; display:grid; grid-template-columns:108px 1fr; gap:clamp(16px,3vw,30px);
      align-items:center; padding:clamp(22px,5vh,48px) 0; }
    .r3c-illum { display:flex; flex-direction:column; align-items:center; gap:14px; }
    .r3c-med { width:81px; height:99px; image-rendering:pixelated; display:block; }
    .r3c-vec { width:26px; height:26px; display:block; }
    .r3c-title { margin:0; font:400 clamp(38px,6.5vw,62px)/.96 var(--ustav); letter-spacing:.08em; color:#e8e2d2; }
    .r3c-title span { color:#cfb53b; }
    .r3c-by { margin:8px 0 18px; font:700 10px/1 var(--mono); letter-spacing:.26em; text-transform:uppercase; color:#786e62; }
    .r3c-by strong { color:#cfb53b; font-weight:700; }
    .r3c-copy { margin:0 0 12px; font:400 13px/1.75 var(--mono); color:#b8b0a0; max-width:46ch; }
    .r3c-note { margin:0; font:400 12px/1.68 var(--mono); color:#786e62; max-width:44ch; }
    .r3c-bottom { display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:10px;
      padding-top:14px; border-top:1px solid rgba(184,115,51,.36); }
    .r3c-colophon { font:400 13px/1 var(--ustav); letter-spacing:.16em; color:#cfb53b; }
    .r3c-foot a { color:#b8b0a0; font-size:10px; border-top-color:#3d3b38; }
    @media (max-width:600px) {
      .r3c { padding:10px 10px 72px; }
      .r3c-page { outline-offset:2px; }
      .r3c-spread { grid-template-columns:1fr; justify-items:start; padding:20px 0; }
      .r3c-illum { flex-direction:row; }
      .r3c-page a { font-size:10px; padding:5px 7px; letter-spacing:.06em; }
    }
    @media (prefers-reduced-motion:reduce) { .r3c-page a { transition:none; } }
  `;

  const wrap = el('div', 'r3c');
  const bg = el('canvas', 'r3c-bg'); bg.setAttribute('aria-hidden', 'true');
  const page = el('article', 'r3c-page'); page.setAttribute('aria-label', 'MOGY.LA black linen folio');

  const top = el('header', 'r3c-top');
  top.append(el('span', 'r3c-run', 'MOGY.LA // BLACK LINEN'));
  const nav = el('nav', 'r3c-nav'); nav.setAttribute('aria-label', 'Projects');
  for (const [label, href] of TOP_LINKS) { const a = el('a', '', label); a.href = href; nav.append(a); }
  top.append(nav);

  const spread = el('div', 'r3c-spread');
  const illum = el('div', 'r3c-illum');
  const med = el('canvas', 'r3c-med'); med.width = 27; med.height = 33; med.setAttribute('aria-hidden', 'true');
  const vec = el('canvas', 'r3c-vec'); vec.width = 52; vec.height = 52; vec.setAttribute('aria-hidden', 'true');
  illum.append(med, vec);

  const text = el('div');
  const title = el('h1', 'r3c-title'); title.setAttribute('aria-label', 'MOGY.LA');
  title.append('MOGY', el('span', '', '.'), 'LA');
  const by = el('p', 'r3c-by'); by.append(el('strong', '', 'gold'), ' · silver · copper');
  text.append(
    title, by,
    el('p', 'r3c-copy',
      'I write games and languages. The first button opens my music studio. Change the code while it plays.'),
    el('p', 'r3c-note',
      'These little crosses are pixels. The embroidery page sews the whole cloth.'),
  );
  spread.append(illum, text);

  const bottom = el('footer', 'r3c-bottom');
  bottom.append(el('span', 'r3c-colophon', 'ІС ХС · НИ КА'));
  const foot = el('nav', 'r3c-foot'); foot.setAttribute('aria-label', 'Embroidery, lab, and archive');
  for (const [label, href, tip] of FOOT_LINKS) { const a = el('a', '', label); a.href = href; a.title = tip; foot.append(a); }
  bottom.append(foot);

  page.append(top, spread, bottom);
  wrap.append(bg, page);
  root.append(style, wrap);

  // Hand-coded 27x33 pixel illuminated Great Schema medallion
  const mCtx = med.getContext('2d');
  const mpx = (x, y, c) => { mCtx.fillStyle = c; mCtx.fillRect(x, y, 1, 1); };
  for (let x = 0; x < 27; x++) { mpx(x, 0, '#cfb53b'); mpx(x, 32, '#cfb53b'); if (x > 1 && x < 25 && (x & 1) === 0) { mpx(x, 2, '#b87333'); mpx(x, 30, '#b87333'); } }
  for (let y = 0; y < 33; y++) { mpx(0, y, '#cfb53b'); mpx(26, y, '#cfb53b'); if (y > 1 && y < 31 && (y & 1) === 0) { mpx(2, y, '#b87333'); mpx(24, y, '#b87333'); } }
  for (let y = 5; y <= 24; y++) mpx(13, y, '#e8e2d2');
  for (let x = 10; x <= 16; x++) mpx(x, 8, '#cfb53b');
  for (let x = 6; x <= 20; x++) mpx(x, 12, '#e8e2d2');
  for (let i = -3; i <= 3; i++) mpx(13 + i, 20 + Math.round(i * 0.45), '#cfb53b');
  for (let r = 0; r < 4; r++) for (let dx = -(3 + r * 2); dx <= 3 + r * 2; dx++) mpx(13 + dx, 24 + r, (r >= 2 && Math.abs(dx) <= r - 1) ? '#050404' : '#b87333');
  mpx(13, 26, '#e8e2d2');
  for (const [sx, sy] of [[8, 7], [18, 7], [8, 16], [18, 16]]) mpx(sx, sy, '#cfb53b');

  // Subtle woven black twill linen + gilded vertical stitch margins
  const bCtx = bg.getContext('2d');
  function drawLinen() {
    const w = Math.max(96, Math.ceil(window.innerWidth / 3));
    const h = Math.max(120, Math.ceil(window.innerHeight / 3));
    bg.width = w; bg.height = h;
    bCtx.fillStyle = '#050404'; bCtx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const d = (x + y) & 3;
      if (d === 0) { bCtx.fillStyle = '#0c0b0a'; bCtx.fillRect(x, y, 1, 1); }
      else if (d === 2 && ((x - y) & 7) === 0) { bCtx.fillStyle = '#110f0d'; bCtx.fillRect(x, y, 1, 1); }
    }
    if (w >= 260) {
      const lx = Math.max(6, Math.floor((w - 246) / 2) - 4), rx = w - 1 - lx;
      for (let y = 6; y < h - 6; y++) {
        if ((y & 1) === 0) { bCtx.fillStyle = '#2c2720'; bCtx.fillRect(lx, y, 1, 1); bCtx.fillRect(rx, y, 1, 1); }
        if (y % 16 === 0) { bCtx.fillStyle = '#cfb53b'; bCtx.fillRect(lx, y, 1, 1); bCtx.fillRect(rx, y, 1, 1); }
        if (y % 16 === 8) { bCtx.fillStyle = '#b87333'; bCtx.fillRect(lx, y, 1, 1); bCtx.fillRect(rx, y, 1, 1); }
      }
    }
  }

  // Tiny passive primitive-vector rotating gold/copper diamond compass
  const vCtx = vec.getContext('2d');
  const rm = window.matchMedia('(prefers-reduced-motion: reduce)');
  let raf = 0, a = 0.5, last = 0;
  function drawVec(ang) {
    vCtx.clearRect(0, 0, 52, 52);
    const quad = (r, rot, col) => {
      vCtx.strokeStyle = col; vCtx.lineWidth = 1.2; vCtx.beginPath();
      for (let i = 0; i <= 4; i++) {
        const th = rot + (i * Math.PI) / 2;
        const x = 26 + Math.cos(th) * r, y = 26 + Math.sin(th) * r;
        if (i === 0) vCtx.moveTo(x, y); else vCtx.lineTo(x, y);
      }
      vCtx.stroke();
    };
    quad(18, ang, 'rgba(207,181,59,0.68)');
    quad(11, -ang * 0.7 + Math.PI / 4, 'rgba(184,115,51,0.62)');
    vCtx.fillStyle = '#e8e2d2'; vCtx.fillRect(25, 25, 2, 2);
  }
  function tick(ts) {
    raf = 0; if (rm.matches) return;
    const dt = last ? Math.min(0.05, (ts - last) / 1000) : 0;
    last = ts; a += dt * 0.35; drawVec(a);
    raf = requestAnimationFrame(tick);
  }
  const onRm = () => { if (rm.matches && raf) { cancelAnimationFrame(raf); raf = 0; } drawVec(a); if (!rm.matches && !raf) { last = 0; raf = requestAnimationFrame(tick); } };

  window.addEventListener('resize', drawLinen);
  rm.addEventListener?.('change', onRm);
  drawLinen(); drawVec(a);
  if (!rm.matches) raf = requestAnimationFrame(tick);

  return () => { if (raf) cancelAnimationFrame(raf); window.removeEventListener('resize', drawLinen); rm.removeEventListener?.('change', onRm); };
}
