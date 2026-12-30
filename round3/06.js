// Round 3 / Entry 06: Sparse Pixel Cross & Star Field — Nocturnal Asymmetric Atelier
const TOP_LINKS = [
  ['Lantern', './lantern/'], ['Gunfight', './gunfight/'], ['ChinaRL', './chinarl/'],
  ['szczja', './szczja/app/index.html'], ['Ruthenian', './ruthenian/'],
];
const SIDE_LINKS = [
  ['Embroidery', './embroidery.html'], ['Lab', './lab.html'], ['Archive', './#archive'],
];

const el = (t, c, txt) => { const n = document.createElement(t); if (c) n.className = c; if (txt != null) n.textContent = txt; return n; };

function hash(n) {
  let x = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b) >>> 0;
  x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35) >>> 0;
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
}

export function mount(root) {
  root.textContent = '';
  const style = el('style');
  style.textContent = `
    main { max-width:none !important; margin:0 !important; padding:0 !important; width:100%; min-height:100vh; background:#050404; }
    .r3b { position:relative; min-height:100vh; display:flex; flex-direction:column; justify-content:space-between;
      padding:clamp(14px,2.4vh,22px) clamp(14px,3.6vw,44px) 74px; color:#e8e2d2; font-family:var(--mono); isolation:isolate; }
    .r3b-bg { position:fixed; inset:0; width:100vw; height:100vh; image-rendering:pixelated; pointer-events:none; z-index:0; }
    .r3b-top { position:relative; z-index:1; display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:10px 18px; }
    .r3b-nav, .r3b-extra { display:flex; flex-wrap:wrap; gap:5px; margin:0; }
    .r3b-top a { display:inline-flex; align-items:center; justify-content:center; min-height:30px; padding:6px 10px;
      font:700 11px/1 var(--mono); letter-spacing:.1em; text-transform:uppercase; text-decoration:none;
      color:#e8e2d2; background:rgba(5,4,4,.84); border:1px solid #3d3b38;
      transition:color .14s, background .14s, border-color .14s; }
    .r3b-extra a { color:#b8b0a0; border-color:rgba(184,115,51,.55); font-size:10px; padding:5px 9px; }
    .r3b-top a:hover { color:#050404; background:#e8e2d2; border-color:#e8e2d2; }
    .r3b-extra a:hover { color:#050404; background:#cfb53b; border-color:#cfb53b; }
    .r3b-top a:focus-visible { outline:2px solid #cfb53b; outline-offset:2px; }
    .r3b-main { position:relative; z-index:1; max-width:460px; margin:auto 0; padding:clamp(28px,6vh,64px) 0 12px; }
    .r3b-kicker { margin:0 0 10px; font:700 10px/1 var(--mono); letter-spacing:.26em; text-transform:uppercase; color:#b87333; }
    .r3b-title { margin:0; font:400 clamp(44px,8vw,78px)/.95 var(--ustav); letter-spacing:.07em; color:#e8e2d2; }
    .r3b-title span { color:#cfb53b; }
    .r3b-rule { width:72px; height:1px; background:#cfb53b; margin:18px 0 20px; }
    .r3b-copy { margin:0 0 14px; font:400 13px/1.75 var(--mono); color:#b8b0a0; }
    .r3b-note { margin:0 0 22px; font:400 12px/1.7 var(--mono); color:#786e62; }
    .r3b-inscr { margin:0; font:400 15px/1.2 var(--ustav); letter-spacing:.2em; color:#cfb53b; }
    @media (max-width:640px) {
      .r3b { padding:12px 14px 72px; }
      .r3b-top a { font-size:10px; padding:5px 8px; letter-spacing:.06em; }
    }
    @media (prefers-reduced-motion:reduce) { .r3b-top a { transition:none; } }
  `;

  const wrap = el('div', 'r3b');
  const bg = el('canvas', 'r3b-bg'); bg.setAttribute('aria-hidden', 'true');

  const top = el('header', 'r3b-top');
  const nav = el('nav', 'r3b-nav');
  nav.setAttribute('aria-label', 'Projects');
  for (const [label, href] of TOP_LINKS) { const a = el('a', '', label); a.href = href; nav.append(a); }

  const extra = el('nav', 'r3b-extra');
  extra.setAttribute('aria-label', 'Embroidery, experiments, and archive');
  for (const [label, href] of SIDE_LINKS) { const a = el('a', '', label); a.href = href; extra.append(a); }
  top.append(nav, extra);

  const mainCol = el('section', 'r3b-main');
  mainCol.setAttribute('aria-label', 'MOGY.LA personal page');
  const title = el('h1', 'r3b-title');
  title.setAttribute('aria-label', 'MOGY.LA');
  title.append('MOGY', el('span', '', '.'), 'LA');

  mainCol.append(
    el('p', 'r3b-kicker', 'gold · silver · copper'),
    title,
    el('div', 'r3b-rule'),
    el('p', 'r3b-copy',
      'I make games, musical instruments and languages. The buttons above open them in your browser.'),
    el('p', 'r3b-note',
      'For the full cloth and a closer look at the stitches, visit Embroidery.'),
    el('p', 'r3b-inscr', 'ІС ХС · НИ КА · ЦРЬ СЛВЫ'),
  );

  wrap.append(bg, top, mainCol);
  root.append(style, wrap);

  const ctx = bg.getContext('2d');
  const rm = window.matchMedia('(prefers-reduced-motion: reduce)');
  let bw = 1, bh = 1, step = 0, timer = 0;

  function px(x, y, c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }

  function drawStar(x, y, bright, color) {
    px(x, y, bright ? '#e8e2d2' : color);
    if (bright) {
      px(x - 1, y, color); px(x + 1, y, color);
      px(x, y - 1, color); px(x, y + 1, color);
    }
  }

  function drawSchemaCross(cx, cy) {
    // Tall, quiet pixel-art Great Schema three-barred cross on Golgotha with spear & reed
    for (let dy = -22; dy <= 16; dy++) px(cx, cy + dy, '#e8e2d2');
    // Titulus (top bar)
    for (let dx = -4; dx <= 4; dx++) px(cx + dx, cy - 17, '#cfb53b');
    // Main crossbar with copper end-caps
    for (let dx = -12; dx <= 12; dx++) px(cx + dx, cy - 10, '#e8e2d2');
    px(cx - 13, cy - 10, '#cfb53b'); px(cx + 13, cy - 10, '#cfb53b');
    // Slanted lower footrest
    for (let i = -4; i <= 4; i++) px(cx + i, cy + 5 + Math.round(i * 0.45), '#cfb53b');
    // Diagonal spear & reed flanking the shaft
    for (let i = 3; i <= 15; i++) {
      const ox = Math.round(i * 0.65);
      px(cx - ox, cy - 15 + i * 2 - 2, '#b87333');
      px(cx + ox, cy - 15 + i * 2 - 2, '#b87333');
    }
    // Stepped Golgotha hill + dark inner cave
    for (let row = 0; row < 6; row++) {
      const half = 5 + row * 2;
      for (let dx = -half; dx <= half; dx++) {
        const cave = row >= 2 && Math.abs(dx) <= row - 1;
        px(cx + dx, cy + 16 + row, cave ? '#050404' : (row === 0 || Math.abs(dx) === half ? '#cfb53b' : '#b87333'));
      }
    }
    // Tiny bone skull dot inside cave & four stitch stars in the quadrants
    px(cx, cy + 20, '#e8e2d2');
    drawStar(cx - 8, cy - 15, false, '#cfb53b');
    drawStar(cx + 8, cy - 15, false, '#cfb53b');
    drawStar(cx - 9, cy - 4, false, '#786e62');
    drawStar(cx + 9, cy - 4, false, '#786e62');
  }

  function draw() {
    ctx.fillStyle = '#050404';
    ctx.fillRect(0, 0, bw, bh);

    // Sparse stitched star field across the black cloth
    const count = Math.min(68, Math.max(24, Math.floor((bw * bh) / 560)));
    for (let i = 0; i < count; i++) {
      const sx = Math.floor(hash(i * 3 + 1) * (bw - 6)) + 3;
      const sy = Math.floor(hash(i * 3 + 2) * (bh - 8)) + 4;
      const col = i % 5 === 0 ? '#cfb53b' : (i % 3 === 0 ? '#b87333' : '#5e5850');
      const twinkle = i < 6 && ((step + i) % 6 === 0);
      drawStar(sx, sy, twinkle || (i % 13 === 0), col);
    }

    // Place Great Schema pixel cross in quiet right field (or upper-right on narrow mobile)
    const cx = bw < 130 ? Math.floor(bw * 0.78) : Math.floor(bw * 0.74);
    const cy = bw < 130 ? Math.floor(bh * 0.34) : Math.floor(bh * 0.52);
    drawSchemaCross(cx, cy);
  }

  function resize() {
    const scale = window.innerWidth < 520 ? 3 : 4;
    bw = Math.max(90, Math.ceil(window.innerWidth / scale));
    bh = Math.max(110, Math.ceil(window.innerHeight / scale));
    bg.width = bw; bg.height = bh;
    draw();
  }

  function startAnim() {
    if (timer || rm.matches) return;
    timer = window.setInterval(() => { step = (step + 1) % 60; draw(); }, 950);
  }
  const onRm = () => { if (rm.matches && timer) { clearInterval(timer); timer = 0; } draw(); if (!rm.matches) startAnim(); };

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
