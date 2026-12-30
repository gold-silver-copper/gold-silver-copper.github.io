// Round 2 / Entry 02: Great Schema Key + Passive Mini Plasma-Ring & Pixel Emblems
const LINKS = [
  ['Lantern', './lantern/'], ['Gunfight', './gunfight/'], ['ChinaRL', './chinarl/'],
  ['szczja', './szczja/app/index.html'], ['Ruthenian', './ruthenian/'], ['Archive', './#archive'],
];

// Authentic monograms sewn into cloth.js with 16x16 1-bit pixel stitch diagrams
const KEY = [
  ['ІС ХС', 'Jesus Christ', 'Upper arms of the three-barred schema cross.',
    [0x0180,0x0180,0x0ff0,0x0180,0x0180,0x3ffc,0x0180,0x0180,0x0180,0x0180,0x07e0,0x0180,0x0180,0x0ff0,0x3ffc,0x0000]],
  ['ЦРЬ СЛВЫ', 'King of Glory', 'Titulus inscribed above the upper bar.',
    [0x0000,0x0180,0x1998,0x3ffc,0x2db4,0x2424,0x3ffc,0x1ff8,0x0ff0,0x0180,0x07e0,0x0180,0x0180,0x0ff0,0x0000,0x0000]],
  ['НИ КА', 'Conquers', 'Paired beneath the main crossbar on every panel.',
    [0x0000,0x0180,0x03c0,0x07e0,0x0db0,0x1998,0x318c,0x7ffe,0x318c,0x1998,0x0db0,0x07e0,0x03c0,0x0180,0x0000,0x0000]],
  ['К · Т', 'The spear and the reed', 'Diagonals flanking the vertical shaft of the cross.',
    [0x0000,0x0180,0x4182,0x2184,0x1ff8,0x0990,0x05a0,0x03c0,0x05a0,0x0990,0x1188,0x2184,0x4182,0x0ff0,0x0000,0x0000]],
  ['МЛ РБ', 'Place of the skull became paradise', 'Stitched at the base of the stepped Golgotha mound.',
    [0x0000,0x0180,0x07e0,0x0180,0x0180,0x0180,0x03c0,0x0ff0,0x1ff8,0x3c3c,0x781e,0x7db6,0x7ff6,0xffff,0x0000,0x0000]],
  ['Г Г', 'Mount Golgotha', 'The stepped hill supporting the schema cross.',
    [0x0000,0x0000,0x0180,0x07e0,0x0180,0x0180,0x03c0,0x07e0,0x0ff0,0x1ff8,0x3ffc,0x7ffe,0xffff,0xffff,0x0000,0x0000]],
  ['Г А', 'The head of Adam', 'Enclosed inside the dark cave beneath Golgotha.',
    [0x0000,0x0000,0x07e0,0x1ff8,0x3ffc,0x3ffc,0x366c,0x366c,0x3ffc,0x1db8,0x0ff0,0x05a0,0x07e0,0x0000,0x0000,0x0000]],
];

const B4 = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5].map((v) => (v + 0.5) / 16);
const el = (t, c, txt) => { const n = document.createElement(t); if (c) n.className = c; if (txt != null) n.textContent = txt; return n; };

export function mount(root) {
  root.textContent = '';
  const style = el('style');
  style.textContent = `
    main { max-width:none !important; margin:0 !important; padding:0 !important; width:100%; min-height:100vh; background:transparent; }
    .r2a { min-height:100vh; display:flex; flex-direction:column; justify-content:space-between; padding-bottom:68px; color:var(--ash); font-family:var(--mono); }
    .r2a-bar { display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:8px 14px;
      padding:10px clamp(12px,2.4vw,24px); background:rgba(5,4,4,.8); border-bottom:1px solid rgba(207,181,59,.24); }
    .r2a-id { display:flex; align-items:center; gap:10px; }
    .r2a-sig { width:34px; height:34px; image-rendering:pixelated; display:block; flex:none; }
    .r2a-mark { margin:0; font:400 clamp(22px,2.6vw,30px)/1 var(--ustav); letter-spacing:.08em; color:var(--bone); }
    .r2a-mark span { color:var(--gold); }
    .r2a-sub { font:700 9px/1 var(--mono); letter-spacing:.2em; color:var(--dust); text-transform:uppercase; margin-top:2px; }
    .r2a-nav { display:flex; flex-wrap:wrap; gap:5px; margin:0; }
    .r2a-nav a { display:inline-flex; align-items:center; justify-content:center; min-height:32px; padding:6px 10px;
      font:700 11px/1 var(--mono); letter-spacing:.11em; text-transform:uppercase; text-decoration:none;
      color:var(--bone); background:rgba(8,7,7,.86); border:1px solid var(--iron); border-top-color:rgba(207,181,59,.45);
      box-shadow:inset 0 1px 0 rgba(232,226,210,.08); transition:color .14s, background .14s, border-color .14s; }
    .r2a-nav a:hover { color:var(--black); background:var(--gold); border-color:var(--bone); }
    .r2a-nav a:focus-visible, .r2a button:focus-visible { outline:2px solid var(--gold); outline-offset:2px; }
    .r2a-body { padding:clamp(16px,3.2vh,32px) clamp(12px,2.4vw,24px) 0; display:flex; align-items:flex-start; }
    .r2a-plate { width:min(388px, 100%); background:rgba(6,5,5,.84); border:1px solid var(--iron); border-top:2px solid var(--gold);
      padding:14px 15px; box-shadow:0 10px 28px rgba(0,0,0,.55); }
    .r2a-head { display:flex; align-items:center; justify-content:space-between; gap:8px; margin-bottom:8px; }
    .r2a-kicker { font:700 10px/1 var(--mono); letter-spacing:.18em; text-transform:uppercase; color:var(--gold); }
    .r2a-min { font:700 10px/1 var(--mono); letter-spacing:.1em; text-transform:uppercase; color:var(--dust);
      background:transparent; border:1px solid var(--iron); padding:4px 7px; cursor:pointer; }
    .r2a-min:hover { color:var(--bone); border-color:var(--gold); }
    .r2a-lead { margin:0 0 12px; font:400 12px/1.55 var(--mono); color:var(--ash); }
    .r2a-chips { display:flex; flex-wrap:wrap; gap:5px; margin-bottom:12px; }
    .r2a-chip { font:400 13px/1 var(--ustav); letter-spacing:.04em; color:var(--bone); background:rgba(14,13,12,.92);
      border:1px solid var(--iron); padding:6px 8px; cursor:pointer; }
    .r2a-chip:hover { border-color:var(--bone); }
    .r2a-chip[aria-pressed='true'] { color:var(--black); background:var(--gold); border-color:var(--gold); font-weight:700; }
    .r2a-detail { display:grid; grid-template-columns:64px 1fr; gap:12px; align-items:center;
      padding-top:11px; border-top:1px solid rgba(61,59,56,.75); }
    .r2a-px { width:64px; height:64px; image-rendering:pixelated; background:rgba(12,11,10,.9); border:1px solid var(--iron); display:block; }
    .r2a-term { font:400 18px/1.15 var(--ustav); color:var(--bone); }
    .r2a-gloss { font:700 12px/1.35 var(--mono); color:var(--gold); margin:2px 0 3px; }
    .r2a-note { font:400 11px/1.45 var(--mono); color:var(--dust); margin:0; }
    .r2a-plate[data-collapsed='1'] .r2a-fold { display:none; }
    .r2a-plate[data-collapsed='1'] { width:auto; padding:8px 10px; }
    .r2a-plate[data-collapsed='1'] .r2a-head { margin-bottom:0; }
    @media (max-width:680px) {
      .r2a-bar { flex-direction:column; align-items:stretch; padding:8px 10px; }
      .r2a-nav { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:4px; }
      .r2a-nav a { font-size:10px; padding:6px 4px; letter-spacing:.05em; }
    }
    @media (prefers-reduced-motion:reduce) { .r2a-nav a { transition:none; } }
  `;

  const wrap = el('div', 'r2a');
  const bar = el('header', 'r2a-bar');
  const id = el('div', 'r2a-id');
  const sig = el('canvas', 'r2a-sig');
  sig.width = 22; sig.height = 22; sig.setAttribute('aria-hidden', 'true');
  const idText = el('div');
  const mark = el('h1', 'r2a-mark');
  mark.setAttribute('aria-label', 'MOGY.LA');
  mark.append('MOGY', el('span', '', '.'), 'LA');
  idText.append(mark, el('div', 'r2a-sub', 'gold · silver · copper'));
  id.append(sig, idText);

  const nav = el('nav', 'r2a-nav');
  nav.setAttribute('aria-label', 'Projects and archive');
  for (const [label, href] of LINKS) {
    const a = el('a', '', label); a.href = href; nav.append(a);
  }
  bar.append(id, nav);

  const body = el('div', 'r2a-body');
  const plate = el('section', 'r2a-plate');
  plate.setAttribute('aria-label', 'Great Schema stitch key');
  const head = el('div', 'r2a-head');
  head.append(el('span', 'r2a-kicker', '╬ SCHEMA KEY // LIVE CLOTH'));
  const btnMin = el('button', 'r2a-min', 'HIDE');
  btnMin.type = 'button'; btnMin.setAttribute('aria-expanded', 'true');
  head.append(btnMin);

  const fold = el('div', 'r2a-fold');
  fold.append(el('p', 'r2a-lead',
    'Code, languages, pixel engines, and the black-twill robe sewn live behind this page. Select any inscription to inspect its stitch motif.'));

  const chips = el('div', 'r2a-chips');
  const chipBtns = KEY.map((item, i) => {
    const b = el('button', 'r2a-chip', item[0]);
    b.type = 'button';
    b.setAttribute('aria-pressed', String(i === 0));
    chips.append(b);
    return b;
  });

  const detail = el('div', 'r2a-detail');
  const px = el('canvas', 'r2a-px');
  px.width = 16; px.height = 16; px.setAttribute('aria-hidden', 'true');
  const info = el('div');
  const dTerm = el('div', 'r2a-term');
  const dGloss = el('div', 'r2a-gloss');
  const dNote = el('p', 'r2a-note');
  info.append(dTerm, dGloss, dNote);
  detail.append(px, info);

  fold.append(chips, detail);
  plate.append(head, fold);
  body.append(plate);
  wrap.append(bar, body);
  root.append(style, wrap);

  // Render crisp 16x16 pixel-art stitch diagram for the selected monogram
  const pCtx = px.getContext('2d');
  let active = 0;
  function select(idx) {
    active = idx;
    const [term, gloss, note, rows] = KEY[idx];
    dTerm.textContent = term; dGloss.textContent = gloss; dNote.textContent = note;
    chipBtns.forEach((b, i) => b.setAttribute('aria-pressed', String(i === idx)));
    pCtx.clearRect(0, 0, 16, 16);
    for (let y = 0; y < 16; y++) {
      const bits = rows[y];
      for (let x = 0; x < 16; x++) {
        if ((bits >> (15 - x)) & 1) {
          const edge = y < 4 || y > 12;
          pCtx.fillStyle = edge ? '#cfb53b' : ((x + y) & 1 ? '#e8e2d2' : '#d6d0c4');
          pCtx.fillRect(x, y, 1, 1);
        } else if (((x + y) & 3) === 0) {
          pCtx.fillStyle = 'rgba(61,59,56,0.35)';
          pCtx.fillRect(x, y, 1, 1);
        }
      }
    }
  }
  chipBtns.forEach((b, i) => b.addEventListener('click', () => select(i)));

  btnMin.addEventListener('click', () => {
    const collapsed = plate.dataset.collapsed === '1';
    plate.dataset.collapsed = collapsed ? '0' : '1';
    btnMin.textContent = collapsed ? 'HIDE' : 'KEY';
    btnMin.setAttribute('aria-expanded', String(collapsed));
  });

  // Passive accent: delicate 22x22 Bayer-dithered mini plasma-ring sigil beside MOGY.LA
  const sCtx = sig.getContext('2d');
  const sImg = sCtx.createImageData(22, 22);
  const rm = window.matchMedia('(prefers-reduced-motion: reduce)');
  let raf = 0, t = 1.4, last = 0;

  function drawSigil(time) {
    const d = sImg.data;
    for (let y = 0; y < 22; y++) {
      for (let x = 0; x < 22; x++) {
        const i = (y * 22 + x) << 2;
        const dx = x - 10.5, dy = y - 10.5;
        const r = Math.hypot(dx, dy);
        if (r < 4.8 || r > 10.2) { d[i + 3] = 0; continue; }
        const a = Math.atan2(dy, dx);
        const env = Math.sin(((r - 4.8) / 5.4) * Math.PI);
        const w = 0.52 + 0.24 * Math.sin(a * 4 + time * 1.1) + 0.24 * Math.cos(r * 0.9 - time * 1.4);
        const v = env * w;
        const rank = B4[((y & 3) << 2) | (x & 3)];
        if (v < rank * 0.85) { d[i + 3] = 0; continue; }
        const hi = v > 0.68;
        d[i] = hi ? 232 : 207; d[i + 1] = hi ? 226 : 181; d[i + 2] = hi ? 210 : 59; d[i + 3] = hi ? 240 : 190;
      }
    }
    sCtx.putImageData(sImg, 0, 0);
  }

  function tick(ts) {
    raf = 0;
    if (rm.matches) return;
    const dt = last ? Math.min(0.05, (ts - last) / 1000) : 0;
    last = ts; t += dt;
    drawSigil(t);
    raf = requestAnimationFrame(tick);
  }
  const onRm = () => { if (rm.matches && raf) { cancelAnimationFrame(raf); raf = 0; } drawSigil(t); if (!rm.matches && !raf) { last = 0; raf = requestAnimationFrame(tick); } };
  rm.addEventListener?.('change', onRm);

  select(0);
  drawSigil(t);
  if (!rm.matches) raf = requestAnimationFrame(tick);

  return () => { if (raf) cancelAnimationFrame(raf); rm.removeEventListener?.('change', onRm); };
}
