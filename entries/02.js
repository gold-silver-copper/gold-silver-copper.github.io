// Entry 02: COPPERBAR RELIQUARY — Amiga Raster Loom
// Handcoded ES module (zero imports, zero external assets).

const NAV_LINKS = [
  { label: 'Lantern', href: './lantern/' },
  { label: 'Gunfight', href: './gunfight/' },
  { label: 'ChinaRL', href: './chinarl/' },
  { label: 'szczja', href: './szczja/app/index.html' },
  { label: 'Ruthenian', href: './ruthenian/' },
  { label: 'Archive', href: './#archive' },
];

const ALLOYS = [
  {
    id: 'trinity',
    label: 'TRINITY',
    bars: [
      ['#2d2107', '#9c7d20', '#cfb53b', '#f4ebd0', '#8d6c1a'],
      ['#222120', '#888278', '#d6d0c4', '#ffffff', '#6d6860'],
      ['#2b1607', '#8b4d1d', '#b87333', '#f2cfad', '#703b14'],
    ],
    wire: 'rgba(207, 181, 59, 0.42)',
    bobA: '#cfb53b',
    bobB: '#d6d0c4',
    bobC: '#b87333',
    scrollHi: '#f4ebd0',
    scrollMid: '#cfb53b',
    spark: '#e8e2d2',
  },
  {
    id: 'gold',
    label: 'GOLD',
    bars: [
      ['#241a04', '#8b6d16', '#cfb53b', '#fff4cc', '#6d530e'],
      ['#1e1504', '#a08228', '#dfc558', '#fff8de', '#7c6216'],
      ['#2a1d06', '#785a12', '#b9992d', '#f0dfa0', '#58410a'],
    ],
    wire: 'rgba(223, 197, 88, 0.45)',
    bobA: '#fff0b0',
    bobB: '#cfb53b',
    bobC: '#9b7b1e',
    scrollHi: '#fff4cc',
    scrollMid: '#cfb53b',
    spark: '#ffd86b',
  },
  {
    id: 'silver',
    label: 'SILVER',
    bars: [
      ['#171615', '#76726b', '#d6d0c4', '#ffffff', '#656059'],
      ['#1c1b19', '#8a857c', '#e8e2d2', '#ffffff', '#757068'],
      ['#131211', '#64605a', '#b8b0a0', '#f4efe2', '#4f4b45'],
    ],
    wire: 'rgba(214, 208, 196, 0.44)',
    bobA: '#ffffff',
    bobB: '#d6d0c4',
    bobC: '#8b857b',
    scrollHi: '#ffffff',
    scrollMid: '#d6d0c4',
    spark: '#e8e2d2',
  },
  {
    id: 'copper',
    label: 'COPPER',
    bars: [
      ['#231105', '#7d4418', '#b87333', '#f7d5b2', '#5f310f'],
      ['#2a1407', '#945220', '#cc8340', '#fbe1c6', '#6e3912'],
      ['#1b0d04', '#683813', '#9e5d24', '#e5b98e', '#4c260a'],
    ],
    wire: 'rgba(184, 115, 51, 0.48)',
    bobA: '#f7d5b2',
    bobB: '#b87333',
    bobC: '#7b4317',
    scrollHi: '#f7d5b2',
    scrollMid: '#cc8340',
    spark: '#e7a974',
  },
];

const MODES = [
  { id: 'vectors', label: 'VECTORS' },
  { id: 'plasma', label: 'PLASMA RING' },
  { id: 'bobs', label: 'STITCH-BOBS' },
];

const SCROLL_TEXT =
  '   ╬   MOGY.LA   ◈   GOLD · SILVER · COPPER   ╬   ІС ХС НИ КА   ◈   REALTIME RASTER LOOM   ╬   BLACK WOOL TWILL & WHITE SILK   ◈   HANDCODED DEMOSCENE SHELL   ╬   [M] MODE · [A] ALLOY · [V] VEIL · [SPACE] FREEZE   ';

// 4x4 ordered Bayer rank (0..1) inspired by ChinaRL's bitwise rank()
function bayer4(x, y) {
  const qx = x & 3;
  const qy = y & 3;
  const a = qx ^ qy;
  return ((((a & 1) << 3) | ((qy & 1) << 2) | (a & 2) | ((qy & 2) >> 1)) + 0.5) / 16;
}

// Build a star-octahedron (stella octangula) + equatorial cross ring for the 3D cage
function buildReliquaryMesh() {
  const verts = [];
  const edges = [];

  // Two dual tetrahedra
  const s = 0.92;
  const t1 = [
    [s, s, s],
    [s, -s, -s],
    [-s, s, -s],
    [-s, -s, s],
  ];
  const t2 = [
    [-s, -s, -s],
    [-s, s, s],
    [s, -s, s],
    [s, s, -s],
  ];
  for (const p of t1) verts.push({ x: p[0], y: p[1], z: p[2], kind: 0 });
  for (const p of t2) verts.push({ x: p[0], y: p[1], z: p[2], kind: 1 });

  const tetEdges = [
    [0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3],
  ];
  for (const [a, b] of tetEdges) edges.push([a, b, 0]);
  for (const [a, b] of tetEdges) edges.push([a + 4, b + 4, 1]);

  // Outer 12-point liturgical ring
  const ringBase = verts.length;
  const ringN = 12;
  for (let i = 0; i < ringN; i++) {
    const a = (i / ringN) * Math.PI * 2;
    const r = i % 3 === 0 ? 1.48 : 1.32;
    verts.push({ x: Math.cos(a) * r, y: Math.sin(a) * r, z: 0, kind: 2 });
    edges.push([ringBase + i, ringBase + ((i + 1) % ringN), 2]);
  }

  return { verts, edges };
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

export function mount(root) {
  root.textContent = '';

  const style = document.createElement('style');
  style.textContent = `
    main {
      max-width: none !important;
      margin: 0 !important;
      padding: 0 !important;
      width: 100%;
      min-height: 100vh;
      position: relative;
      overflow-x: hidden;
      background: transparent;
    }
    .m02-shell {
      position: relative;
      min-height: 100vh;
      width: 100%;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      color: var(--ash);
      font-family: var(--mono);
      isolation: isolate;
    }
    .m02-canvas {
      position: fixed;
      inset: 0;
      width: 100vw;
      height: 100vh;
      pointer-events: none;
      z-index: 0;
    }
    .m02-veil {
      position: fixed;
      inset: 0;
      pointer-events: none;
      z-index: 0;
      background:
        radial-gradient(ellipse 56% 52% at 50% 48%,
          rgba(5, 4, 4, 0) 0%,
          rgba(5, 4, 4, 0.14) 55%,
          rgba(5, 4, 4, 0.68) 100%);
      transition: opacity 0.35s ease;
    }
    .m02-shell[data-veil='raw'] .m02-veil {
      opacity: 0;
    }

    /* Top copper-framed header */
    .m02-top {
      position: relative;
      z-index: 2;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 10px 16px;
      padding: 12px clamp(12px, 2.6vw, 28px);
      background: linear-gradient(180deg, rgba(5, 4, 4, 0.9) 0%, rgba(5, 4, 4, 0.52) 78%, rgba(5, 4, 4, 0) 100%);
      border-bottom: 1px solid rgba(207, 181, 59, 0.24);
    }
    .m02-brand {
      display: flex;
      align-items: baseline;
      gap: 12px;
      min-width: 0;
    }
    .m02-mark {
      margin: 0;
      font: 400 clamp(26px, 3.2vw, 38px) / 1 var(--ustav);
      letter-spacing: 0.08em;
      color: var(--bone);
      text-shadow: 2px 2px 0 var(--black), 0 0 18px rgba(207, 181, 59, 0.28);
      white-space: nowrap;
    }
    .m02-mark .m02-dot {
      color: var(--gold);
    }
    .m02-sub {
      font: 700 10px / 1 var(--mono);
      letter-spacing: 0.24em;
      text-transform: uppercase;
      color: var(--dust);
      white-space: nowrap;
    }
    .m02-sub .g { color: var(--gold); }
    .m02-sub .s { color: var(--silver); }
    .m02-sub .c { color: var(--copper); }

    .m02-nav {
      display: flex;
      flex-wrap: wrap;
      justify-content: flex-end;
      gap: 6px;
      margin: 0;
    }
    .m02-nav a {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-height: 34px;
      padding: 7px 11px;
      font: 700 12px / 1 var(--mono);
      letter-spacing: 0.11em;
      text-transform: uppercase;
      text-decoration: none;
      color: var(--bone);
      background: rgba(8, 7, 7, 0.84);
      border: 1px solid var(--iron);
      border-top-color: rgba(207, 181, 59, 0.45);
      box-shadow: inset 0 1px 0 rgba(232, 226, 210, 0.1), 0 2px 10px rgba(0, 0, 0, 0.65);
      transition: border-color 0.15s ease, color 0.15s ease, background 0.15s ease, transform 0.15s ease;
    }
    .m02-nav a:hover {
      color: var(--black);
      background: var(--gold);
      border-color: var(--bone);
      transform: translateY(-1px);
    }
    .m02-nav a:focus-visible {
      outline: 2px solid var(--gold);
      outline-offset: 2px;
      color: var(--bone);
      border-color: var(--gold);
      background: rgba(20, 17, 12, 0.95);
    }

    /* Open central embroidery viewport & floating reliquary title */
    .m02-center {
      position: relative;
      z-index: 1;
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: flex-start;
      padding: clamp(18px, 4.5vh, 46px) 16px clamp(130px, 20vh, 175px);
      pointer-events: none;
    }
    .m02-frame {
      position: relative;
      width: min(760px, 100%);
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      padding: 16px 20px;
    }
    .m02-corner {
      position: absolute;
      width: 18px;
      height: 18px;
      border-color: rgba(207, 181, 59, 0.55);
      border-style: solid;
      border-width: 0;
    }
    .m02-corner.tl { top: 0; left: 0; border-top-width: 1px; border-left-width: 1px; }
    .m02-corner.tr { top: 0; right: 0; border-top-width: 1px; border-right-width: 1px; }
    .m02-corner.bl { bottom: 0; left: 0; border-bottom-width: 1px; border-left-width: 1px; }
    .m02-corner.br { bottom: 0; right: 0; border-bottom-width: 1px; border-right-width: 1px; }

    .m02-kicker {
      font: 700 11px / 1.2 var(--mono);
      letter-spacing: 0.28em;
      text-transform: uppercase;
      color: var(--gold);
      background: rgba(5, 4, 4, 0.72);
      border: 1px solid rgba(207, 181, 59, 0.35);
      padding: 4px 10px;
      margin-bottom: 10px;
    }
    .m02-hero {
      margin: 0;
      font: 400 clamp(46px, 9.5vw, 104px) / 0.94 var(--ustav);
      letter-spacing: 0.08em;
      color: var(--bone);
      text-shadow:
        0 2px 0 var(--black),
        4px 4px 0 var(--black),
        0 0 28px rgba(5, 4, 4, 0.95),
        0 0 42px rgba(207, 181, 59, 0.22);
    }
    .m02-hero .m02-dot {
      color: var(--gold);
    }
    .m02-tagline {
      margin: 10px 0 0;
      font: 400 clamp(11px, 1.5vw, 13px) / 1.45 var(--mono);
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: var(--silver);
      text-shadow: 0 1px 0 var(--black), 0 0 14px rgba(5, 4, 4, 0.95);
    }

    /* Bottom-left hardware demo control deck (leaves bottom-right clear for Embroidery toggle) */
    .m02-deck {
      position: fixed;
      left: 14px;
      bottom: 14px;
      z-index: 3;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 6px;
      max-width: calc(100vw - 164px);
      padding: 7px 9px;
      background: rgba(7, 6, 6, 0.86);
      border: 1px solid var(--iron);
      border-left: 3px solid var(--gold);
      box-shadow: 0 8px 28px rgba(0, 0, 0, 0.72);
      backdrop-filter: blur(4px);
    }
    .m02-btn {
      font: 700 11px / 1 var(--mono);
      letter-spacing: 0.09em;
      text-transform: uppercase;
      color: var(--bone);
      background: rgba(16, 15, 14, 0.92);
      border: 1px solid var(--iron);
      padding: 7px 9px;
      min-height: 30px;
      cursor: pointer;
      transition: border-color 0.14s ease, color 0.14s ease, background 0.14s ease;
    }
    .m02-btn:hover {
      border-color: var(--gold);
      color: var(--gold);
    }
    .m02-btn[aria-pressed='true'] {
      border-color: var(--gold);
      color: var(--black);
      background: var(--gold);
    }
    .m02-btn:focus-visible {
      outline: 2px solid var(--gold);
      outline-offset: 2px;
    }
    .m02-stat {
      font: 400 11px / 1 var(--mono);
      letter-spacing: 0.08em;
      color: var(--dust);
      padding: 0 4px;
      white-space: nowrap;
    }
    .m02-stat strong {
      color: var(--silver);
      font-weight: 700;
    }

    @media (max-width: 720px) {
      .m02-top {
        flex-direction: column;
        align-items: stretch;
        gap: 8px;
        padding: 10px 10px 8px;
      }
      .m02-brand {
        justify-content: space-between;
      }
      .m02-nav {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 5px;
      }
      .m02-nav a {
        padding: 7px 4px;
        font-size: 11px;
        letter-spacing: 0.06em;
      }
      .m02-deck {
        left: 10px;
        bottom: 56px;
        max-width: calc(100vw - 20px);
        padding: 6px 7px;
      }
      .m02-stat {
        display: none;
      }
    }

    @media (max-width: 400px) {
      .m02-sub {
        display: none;
      }
      .m02-frame {
        padding: 12px 10px;
      }
      .m02-btn {
        font-size: 10px;
        padding: 6px 7px;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .m02-veil, .m02-nav a, .m02-btn {
        transition: none;
      }
    }
  `;

  const shell = el('div', 'm02-shell');
  shell.dataset.veil = 'soft';

  const canvas = document.createElement('canvas');
  canvas.className = 'm02-canvas';
  canvas.setAttribute('aria-hidden', 'true');

  const veil = el('div', 'm02-veil');
  veil.setAttribute('aria-hidden', 'true');

  // Top Header + Required 6 Links
  const top = el('header', 'm02-top');
  const brand = el('div', 'm02-brand');
  const mark = el('div', 'm02-mark');
  mark.append('MOGY', el('span', 'm02-dot', '.'), 'LA');
  const sub = el('div', 'm02-sub');
  sub.append(
    el('span', 'g', 'GOLD'),
    ' · ',
    el('span', 's', 'SILVER'),
    ' · ',
    el('span', 'c', 'COPPER'),
  );
  brand.append(mark, sub);

  const nav = el('nav', 'm02-nav');
  nav.setAttribute('aria-label', 'Primary sections');
  for (const item of NAV_LINKS) {
    const a = el('a', '', item.label);
    a.href = item.href;
    nav.append(a);
  }
  top.append(brand, nav);

  // Open Center Reliquary Crest
  const center = el('section', 'm02-center');
  center.setAttribute('aria-label', 'MOGY.LA realtime copperbar demoscene');
  const frame = el('div', 'm02-frame');
  frame.append(
    el('span', 'm02-corner tl'),
    el('span', 'm02-corner tr'),
    el('span', 'm02-corner bl'),
    el('span', 'm02-corner br'),
  );
  const kicker = el('div', 'm02-kicker', '╬ COPPERBAR RELIQUARY // 60HZ RASTER LOOM ╬');
  const hero = el('h1', 'm02-hero');
  hero.setAttribute('aria-label', 'MOGY.LA');
  hero.append('MOGY', el('span', 'm02-dot', '.'), 'LA');
  const tagline = el('p', 'm02-tagline', 'GREAT SCHEMA TWILL · REALTIME VECTOR & COPPER DEMO');
  frame.append(kicker, hero, tagline);
  center.append(frame);

  // Bottom-left Interactive Deck
  const deck = el('div', 'm02-deck');
  deck.setAttribute('role', 'region');
  deck.setAttribute('aria-label', 'Demoscene controls');

  const btnMode = el('button', 'm02-btn', 'MODE: VECTORS');
  btnMode.type = 'button';
  const btnAlloy = el('button', 'm02-btn', 'ALLOY: TRINITY');
  btnAlloy.type = 'button';
  const btnVeil = el('button', 'm02-btn', 'VEIL: SOFT');
  btnVeil.type = 'button';
  btnVeil.setAttribute('aria-pressed', 'false');
  const btnPlay = el('button', 'm02-btn', 'FREEZE');
  btnPlay.type = 'button';
  btnPlay.setAttribute('aria-pressed', 'false');
  const btnStep = el('button', 'm02-btn', 'STEP');
  btnStep.type = 'button';

  const stat = el('span', 'm02-stat');
  const statVal = el('strong', '', '00.0');
  stat.append('PHASE ', statVal, ' RAD');

  deck.append(btnMode, btnAlloy, btnVeil, btnPlay, btnStep, stat);

  shell.append(canvas, veil, top, center, deck);
  root.append(style, shell);

  // Realtime Demoscene Engine
  const ctx = canvas.getContext('2d');
  const mesh = buildReliquaryMesh();
  const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

  const state = {
    modeIdx: 0,
    alloyIdx: 0,
    veilRaw: false,
    paused: reducedQuery.matches,
    t: 2.85, // Composed hero timestamp for static/initial frame
    lastTs: 0,
    w: 1,
    h: 1,
    dpr: 1,
    pointerX: 0,
    pointerY: 0,
    targetX: 0,
    targetY: 0,
    sparks: [],
    raf: 0,
  };

  function syncButtons() {
    btnMode.textContent = `MODE: ${MODES[state.modeIdx].label}`;
    btnAlloy.textContent = `ALLOY: ${ALLOYS[state.alloyIdx].label}`;
    btnVeil.textContent = state.veilRaw ? 'VEIL: RAW CLOTH' : 'VEIL: SOFT';
    btnVeil.setAttribute('aria-pressed', String(state.veilRaw));
    shell.dataset.veil = state.veilRaw ? 'raw' : 'soft';
    btnPlay.textContent = state.paused ? 'RUN' : 'FREEZE';
    btnPlay.setAttribute('aria-pressed', String(state.paused));
  }

  function resize() {
    state.w = Math.max(320, window.innerWidth);
    state.h = Math.max(400, window.innerHeight);
    state.dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(state.w * state.dpr);
    canvas.height = Math.round(state.h * state.dpr);
    ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
    renderFrame(state.t, 0);
  }

  function drawCopperBar(y, barH, stops, alpha) {
    const grad = ctx.createLinearGradient(0, y - barH * 0.5, 0, y + barH * 0.5);
    grad.addColorStop(0.0, 'rgba(5, 4, 4, 0)');
    grad.addColorStop(0.14, stops[0]);
    grad.addColorStop(0.36, stops[1]);
    grad.addColorStop(0.50, stops[3]);
    grad.addColorStop(0.64, stops[2]);
    grad.addColorStop(0.86, stops[4]);
    grad.addColorStop(1.0, 'rgba(5, 4, 4, 0)');
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = grad;
    ctx.fillRect(0, y - barH * 0.5, state.w, barH);
    ctx.restore();
  }

  function drawMetallicBob(x, y, r, color, depthAlpha) {
    if (r < 1.2) return;
    const g = ctx.createRadialGradient(x - r * 0.32, y - r * 0.32, r * 0.08, x, y, r);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.32, color);
    g.addColorStop(0.82, '#1b1409');
    g.addColorStop(1, 'rgba(5, 4, 4, 0)');
    ctx.save();
    ctx.globalAlpha = depthAlpha;
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawVectorsMode(t, alloy, cx, cy, radius) {
    const ax = t * 0.48 + state.pointerY * 0.55;
    const ay = t * 0.63 + state.pointerX * 0.7;
    const az = t * 0.24;

    const ca = Math.cos(ax), sa = Math.sin(ax);
    const cb = Math.cos(ay), sb = Math.sin(ay);
    const cc = Math.cos(az), sc = Math.sin(az);

    const projected = mesh.verts.map((v) => {
      // Rotate Y -> X -> Z
      const x1 = v.x * cb + v.z * sb;
      const z1 = -v.x * sb + v.z * cb;
      const y2 = v.y * ca - z1 * sa;
      const z2 = v.y * sa + z1 * ca;
      const x3 = x1 * cc - y2 * sc;
      const y3 = x1 * sc + y2 * cc;

      const persp = 3.2 / (3.8 - z2);
      return {
        sx: cx + x3 * radius * persp,
        sy: cy + y3 * radius * persp,
        z: z2,
        scale: persp,
        kind: v.kind,
      };
    });

    // Wireframe lattice (open center keeps #fx embroidery clearly visible!)
    ctx.save();
    ctx.lineCap = 'round';
    for (const [a, b, kind] of mesh.edges) {
      const pa = projected[a];
      const pb = projected[b];
      const zAvg = (pa.z + pb.z) * 0.5;
      const alpha = Math.max(0.14, Math.min(0.72, 0.34 + zAvg * 0.24));
      ctx.strokeStyle = kind === 0 ? alloy.bobA : kind === 1 ? alloy.bobB : alloy.bobC;
      ctx.globalAlpha = alpha * 0.62;
      ctx.lineWidth = kind === 2 ? 1.4 : 1.15;
      ctx.beginPath();
      ctx.moveTo(pa.sx, pa.sy);
      ctx.lineTo(pb.sx, pb.sy);
      ctx.stroke();
    }
    ctx.restore();

    // Depth-sorted metallic vectorbobs on vertices
    const sorted = projected.slice().sort((a, b) => a.z - b.z);
    for (const p of sorted) {
      const bobR = (p.kind === 2 ? 5.2 : 7.8) * p.scale * (radius / 180);
      const col = p.kind === 0 ? alloy.bobA : p.kind === 1 ? alloy.bobB : alloy.bobC;
      const alpha = Math.max(0.35, Math.min(0.95, 0.65 + p.z * 0.22));
      drawMetallicBob(p.sx, p.sy, Math.max(3, bobR), col, alpha);
    }
  }

  function drawPlasmaRingMode(t, alloy, cx, cy, radius) {
    // Ordered Bayer-dithered interference ring around the open central cloth oculus
    const step = state.w < 600 ? 11 : 13;
    const innerR = radius * 0.64;
    const outerR = radius * 1.34;
    const cols = [alloy.bobC, alloy.bobB, alloy.bobA];

    ctx.save();
    for (let y = Math.floor((cy - outerR) / step) * step; y <= cy + outerR; y += step) {
      for (let x = Math.floor((cx - outerR) / step) * step; x <= cx + outerR; x += step) {
        const dx = x - cx;
        const dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d < innerR || d > outerR) continue;
        const ang = Math.atan2(dy, dx);
        const ringEnv = Math.sin(((d - innerR) / (outerR - innerR)) * Math.PI);
        const wave =
          0.5 +
          0.25 * Math.sin(ang * 6 + t * 1.4) +
          0.25 * Math.cos(d * 0.045 - t * 1.9 + state.pointerX * 2.0);
        const val = ringEnv * wave;
        const rank = bayer4((x / step) | 0, (y / step) | 0);
        if (val > rank * 0.88) {
          const ci = val > 0.72 ? 2 : val > 0.45 ? 1 : 0;
          ctx.fillStyle = cols[ci];
          ctx.globalAlpha = 0.25 + val * 0.65;
          const sz = val > 0.68 ? 5 : 3.5;
          ctx.fillRect(x - sz * 0.5, y - sz * 0.5, sz, sz);
        }
      }
    }
    ctx.restore();
  }

  function drawStitchBobsMode(t, alloy, cx, cy, radius) {
    // 44 classic Amiga shaded sine-bobs weaving an open double-crown perimeter
    const count = 44;
    const rx = Math.min(state.w * 0.36, radius * 1.45);
    const ry = Math.min(state.h * 0.22, radius * 0.88);
    const cols = [alloy.bobA, alloy.bobB, alloy.bobC];

    const list = [];
    for (let i = 0; i < count; i++) {
      const u = (i / count) * Math.PI * 2;
      const phase = u + t * 0.55;
      const bx = cx + Math.sin(phase) * rx + Math.cos(phase * 3 - t * 0.7) * (rx * 0.18);
      const by = cy + Math.cos(phase * 2) * ry * 0.58 + Math.sin(phase + t * 0.4) * (ry * 0.44);
      const bz = Math.cos(phase * 3 + t * 0.9);
      list.push({ x: bx, y: by, z: bz, c: cols[i % 3] });
    }
    list.sort((a, b) => a.z - b.z);
    for (const b of list) {
      const r = 6.5 + (b.z + 1) * 4.5;
      drawMetallicBob(b.x, b.y, r, b.c, 0.42 + (b.z + 1) * 0.26);
    }
  }

  function drawSineScroller(t, alloy, dt) {
    const mobile = state.w < 640;
    const fontSize = mobile ? 20 : 28;
    const baseY = state.h - (mobile ? 128 : 96);
    const charW = fontSize * 0.72;
    const totalW = SCROLL_TEXT.length * charW;
    const scrollPx = (t * (mobile ? 56 : 74)) % totalW;

    // Subtle dark stitched ribbon behind scroller for razor legibility without hiding cloth
    const ribbonH = fontSize * 2.15;
    const rGrad = ctx.createLinearGradient(0, baseY - ribbonH * 0.5, 0, baseY + ribbonH * 0.5);
    rGrad.addColorStop(0, 'rgba(5, 4, 4, 0)');
    rGrad.addColorStop(0.5, 'rgba(5, 4, 4, 0.62)');
    rGrad.addColorStop(1, 'rgba(5, 4, 4, 0)');
    ctx.fillStyle = rGrad;
    ctx.fillRect(0, baseY - ribbonH * 0.5, state.w, ribbonH);

    ctx.save();
    ctx.font = `400 ${fontSize}px 'Monomakh', 'JetBrains Mono', serif`;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';

    const amp = mobile ? 7 : 12;
    const visibleCount = Math.ceil(state.w / charW) + 3;
    const startIdx = Math.floor(scrollPx / charW);

    for (let i = -1; i < visibleCount; i++) {
      const idx = ((startIdx + i) % SCROLL_TEXT.length + SCROLL_TEXT.length) % SCROLL_TEXT.length;
      const ch = SCROLL_TEXT[idx];
      if (ch === ' ') continue;

      const x = i * charW - (scrollPx % charW);
      const wave = Math.sin(x * 0.011 + t * 2.1);
      const y = baseY + wave * amp;

      // Edge fade
      const edge = Math.min(x / 72, (state.w - x) / 72, 1);
      if (edge <= 0.02) continue;

      // Lantern-inspired crest luminescence
      const crest = Math.max(0, wave);
      ctx.globalAlpha = edge * (0.72 + crest * 0.28);
      ctx.fillStyle = '#050404';
      ctx.fillText(ch, x + 2, y + 2);
      ctx.fillStyle = crest > 0.68 ? alloy.scrollHi : alloy.scrollMid;
      ctx.fillText(ch, x, y);

      // Gentle occasional crest spark (capped, smooth)
      if (!state.paused && dt > 0 && crest > 0.96 && state.sparks.length < 36 && Math.random() < 0.06) {
        state.sparks.push({
          x,
          y: y - fontSize * 0.35,
          vx: (Math.random() - 0.5) * 18,
          vy: -14 - Math.random() * 22,
          life: 1,
        });
      }
    }

    // Update & render sparks
    for (let i = state.sparks.length - 1; i >= 0; i--) {
      const sp = state.sparks[i];
      if (!state.paused && dt > 0) {
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        sp.life -= dt * 1.15;
      }
      if (sp.life <= 0) {
        state.sparks.splice(i, 1);
        continue;
      }
      ctx.globalAlpha = sp.life * 0.8;
      ctx.fillStyle = alloy.spark;
      ctx.fillRect(sp.x - 1.2, sp.y - 1.2, 2.4, 2.4);
    }
    ctx.restore();
  }

  function renderFrame(t, dt) {
    ctx.clearRect(0, 0, state.w, state.h);
    const alloy = ALLOYS[state.alloyIdx];
    const mobile = state.w < 640;

    // 1. Upper & lower Amiga copper raster bars (framing the open center cloth!)
    const topBandY = mobile ? 142 : 96;
    const botBandY = state.h - (mobile ? 128 : 96);
    for (let i = 0; i < 3; i++) {
      const stops = alloy.bars[i % alloy.bars.length];
      const yTop = topBandY + Math.sin(t * 0.95 + i * 1.15) * (mobile ? 11 : 18);
      drawCopperBar(yTop, mobile ? 12 : 16, stops, 0.36);

      const yBot = botBandY + Math.cos(t * 0.82 + i * 1.3) * (mobile ? 14 : 22);
      drawCopperBar(yBot, mobile ? 13 : 18, stops, 0.42);
    }

    // 2. Center open-stage 3D / Plasma / Stitch-Bobs sculpture around the embroidery hoop
    const cx = state.w * 0.5 + state.pointerX * 18;
    const cy = state.h * (mobile ? 0.53 : 0.54) + state.pointerY * 14;
    const radius = Math.min(state.w, state.h) * (mobile ? 0.28 : 0.24);

    const modeId = MODES[state.modeIdx].id;
    if (modeId === 'vectors') {
      drawVectorsMode(t, alloy, cx, cy, radius);
    } else if (modeId === 'plasma') {
      drawPlasmaRingMode(t, alloy, cx, cy, radius);
    } else {
      drawStitchBobsMode(t, alloy, cx, cy, radius);
    }

    // 3. Lower sine-wave ustav scroller
    drawSineScroller(t, alloy, dt);

    statVal.textContent = (t % 99.9).toFixed(1).padStart(4, '0');
  }

  function loop(ts) {
    state.raf = 0;
    if (state.paused) return;
    if (!state.lastTs) state.lastTs = ts;
    const dt = Math.min(0.05, (ts - state.lastTs) / 1000);
    state.lastTs = ts;
    state.t += dt;
    state.pointerX += (state.targetX - state.pointerX) * Math.min(1, dt * 4);
    state.pointerY += (state.targetY - state.pointerY) * Math.min(1, dt * 4);
    renderFrame(state.t, dt);
    state.raf = requestAnimationFrame(loop);
  }

  function startLoop() {
    if (state.paused || state.raf) return;
    state.lastTs = 0;
    state.raf = requestAnimationFrame(loop);
  }

  function stopLoop() {
    if (state.raf) {
      cancelAnimationFrame(state.raf);
      state.raf = 0;
    }
  }

  // Controls
  btnMode.addEventListener('click', () => {
    state.modeIdx = (state.modeIdx + 1) % MODES.length;
    syncButtons();
    renderFrame(state.t, 0);
  });
  btnAlloy.addEventListener('click', () => {
    state.alloyIdx = (state.alloyIdx + 1) % ALLOYS.length;
    syncButtons();
    renderFrame(state.t, 0);
  });
  btnVeil.addEventListener('click', () => {
    state.veilRaw = !state.veilRaw;
    syncButtons();
  });
  btnPlay.addEventListener('click', () => {
    state.paused = !state.paused;
    syncButtons();
    if (state.paused) stopLoop();
    else startLoop();
  });
  btnStep.addEventListener('click', () => {
    state.paused = true;
    stopLoop();
    state.t += 0.35;
    syncButtons();
    renderFrame(state.t, 0);
  });

  const onPointerMove = (e) => {
    state.targetX = (e.clientX / Math.max(1, state.w)) * 2 - 1;
    state.targetY = (e.clientY / Math.max(1, state.h)) * 2 - 1;
    if (state.paused) {
      state.pointerX = state.targetX * 0.6;
      state.pointerY = state.targetY * 0.6;
      renderFrame(state.t, 0);
    }
  };

  const onKeyDown = (e) => {
    if (document.body.classList.contains('watching')) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
    const k = e.key.toLowerCase();
    if (k === 'm') {
      state.modeIdx = (state.modeIdx + 1) % MODES.length;
      syncButtons();
      renderFrame(state.t, 0);
    } else if (k === 'a') {
      state.alloyIdx = (state.alloyIdx + 1) % ALLOYS.length;
      syncButtons();
      renderFrame(state.t, 0);
    } else if (k === 'v') {
      state.veilRaw = !state.veilRaw;
      syncButtons();
    } else if (e.key === ' ' && document.activeElement?.tagName !== 'BUTTON' && document.activeElement?.tagName !== 'A') {
      e.preventDefault();
      state.paused = !state.paused;
      syncButtons();
      if (state.paused) stopLoop();
      else startLoop();
    } else if (k === '.') {
      state.paused = true;
      stopLoop();
      state.t += 0.35;
      syncButtons();
      renderFrame(state.t, 0);
    }
  };

  const onReducedChange = (e) => {
    state.paused = e.matches;
    syncButtons();
    if (state.paused) {
      stopLoop();
      renderFrame(state.t, 0);
    } else {
      startLoop();
    }
  };

  window.addEventListener('resize', resize);
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('keydown', onKeyDown);
  reducedQuery.addEventListener?.('change', onReducedChange);

  syncButtons();
  resize();
  if (!state.paused) startLoop();

  return () => {
    stopLoop();
    window.removeEventListener('resize', resize);
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('keydown', onKeyDown);
    reducedQuery.removeEventListener?.('change', onReducedChange);
  };
}
