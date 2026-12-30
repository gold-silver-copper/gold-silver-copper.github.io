// Entry 06: BAYER RAY-LANTERN — Mode 13h Integer Pixel Cloister
// Handcoded ES module (zero imports, zero external assets).

const NAV_LINKS = [
  { label: 'Lantern', href: './lantern/' },
  { label: 'Gunfight', href: './gunfight/' },
  { label: 'ChinaRL', href: './chinarl/' },
  { label: 'szczja', href: './szczja/app/index.html' },
  { label: 'Ruthenian', href: './ruthenian/' },
  { label: 'Archive', href: './#archive' },
];

const SCENES = [
  { id: 'cloister', label: 'CLOISTER' },
  { id: 'tunnel', label: 'TUNNEL' },
  { id: 'metaballs', label: 'METABALLS' },
];

// Lamp palettes directly inspired by Gunfight's LAMPS (warm / cool / red) + mogy.la metals
const LAMPS = [
  {
    id: 'candle',
    label: 'CANDLE',
    rgb: [232, 194, 98],
    hi: [248, 236, 206],
    mid: [184, 115, 51],
    lo: [36, 27, 19],
    accent: '#cfb53b',
  },
  {
    id: 'moon',
    label: 'MOON',
    rgb: [196, 218, 236],
    hi: [238, 244, 248],
    mid: [122, 146, 168],
    lo: [20, 25, 34],
    accent: '#d6d0c4',
  },
  {
    id: 'ruby',
    label: 'RUBY',
    rgb: [228, 124, 92],
    hi: [248, 214, 186],
    mid: [164, 72, 48],
    lo: [34, 16, 15],
    accent: '#d47c5c',
  },
];

const PIXEL_SCALES = [4, 3, 6];

// Precomputed 4x4 ordered Bayer matrix matching ChinaRL's bitwise rank(vec2 at)
const BAYER16 = new Float32Array(16);
for (let y = 0; y < 4; y++) {
  for (let x = 0; x < 4; x++) {
    const a = x ^ y;
    const rank = ((a & 1) << 3) | ((y & 1) << 2) | (a & 2) | ((y & 2) >> 1);
    BAYER16[(y << 2) | x] = (rank + 0.5) / 16;
  }
}

// Fast 2D hash & smooth value noise for ChinaRL-inspired drifting cloud shadows
function hash2(ix, iy) {
  let n = Math.imul(ix, 374761393) + Math.imul(iy, 668265263);
  n = (n ^ (n >>> 13)) >>> 0;
  n = Math.imul(n, 1274126177) >>> 0;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function noise2(x, y) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const sx = fx * fx * (3 - 2 * fx);
  const sy = fy * fy * (3 - 2 * fy);
  const n00 = hash2(ix, iy);
  const n10 = hash2(ix + 1, iy);
  const n01 = hash2(ix, iy + 1);
  const n11 = hash2(ix + 1, iy + 1);
  const nx0 = n00 + (n10 - n00) * sx;
  const nx1 = n01 + (n11 - n01) * sx;
  return nx0 + (nx1 - nx0) * sy;
}

function fmtSpace(n) {
  return String(Math.round(n)).padStart(4, '0');
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

// Ray-circle intersection distance (returns t > 0 or Infinity)
function rayCircle(ox, oy, dx, dy, cx, cy, r) {
  const fx = ox - cx;
  const fy = oy - cy;
  const b = fx * dx + fy * dy;
  const c = fx * fx + fy * fy - r * r;
  if (c <= 0) return 0.001;
  if (b > 0) return Infinity;
  const disc = b * b - c;
  if (disc < 0) return Infinity;
  return -b - Math.sqrt(disc);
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
    .m06-shell {
      position: relative;
      min-height: 100vh;
      width: 100%;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      color: var(--bone);
      font-family: var(--mono);
      isolation: isolate;
    }
    .m06-canvas {
      position: fixed;
      inset: 0;
      width: 100vw;
      height: 100vh;
      image-rendering: pixelated;
      image-rendering: crisp-edges;
      pointer-events: none;
      z-index: 0;
    }

    /* Sharp DOS Mode 13h top bar */
    .m06-header {
      position: relative;
      z-index: 2;
      display: grid;
      grid-template-columns: auto 1fr;
      align-items: stretch;
      gap: 0;
      background: rgba(5, 4, 4, 0.9);
      border-bottom: 2px solid var(--iron);
      box-shadow: 0 4px 0 rgba(5, 4, 4, 0.7);
    }
    .m06-id {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 8px 16px;
      border-right: 1px solid var(--iron);
      background: rgba(14, 13, 12, 0.94);
    }
    .m06-title {
      margin: 0;
      font: 400 clamp(24px, 3vw, 34px) / 1 var(--ustav);
      letter-spacing: 0.08em;
      color: var(--bone);
      white-space: nowrap;
    }
    .m06-title .m06-dot {
      color: var(--gold);
    }
    .m06-spec {
      font: 700 10px / 1.35 var(--mono);
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: var(--dust);
      border-left: 1px solid var(--iron);
      padding-left: 10px;
      white-space: nowrap;
    }
    .m06-spec strong {
      color: var(--gold);
      display: block;
    }

    .m06-nav {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: flex-end;
      gap: 4px;
      padding: 7px 12px;
      margin: 0;
    }
    .m06-nav a {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-height: 34px;
      padding: 6px 11px;
      font: 700 12px / 1 var(--mono);
      letter-spacing: 0.1em;
      text-transform: uppercase;
      text-decoration: none;
      color: var(--bone);
      background: var(--soot);
      border: 1px solid var(--iron);
      box-shadow: 2px 2px 0 var(--black);
      transition: background 0.12s ease, color 0.12s ease, border-color 0.12s ease;
    }
    .m06-nav a:hover {
      color: var(--black);
      background: var(--bone);
      border-color: var(--bone);
    }
    .m06-nav a:focus-visible {
      outline: 2px solid var(--gold);
      outline-offset: 2px;
      color: var(--gold);
      border-color: var(--gold);
    }

    /* Editorial asymmetric side badge over the shadowed border (keeps oculus wide open!) */
    .m06-stage-labels {
      position: relative;
      z-index: 1;
      flex: 1;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      padding: 18px clamp(12px, 2.5vw, 28px) 84px;
      pointer-events: none;
    }
    .m06-corner-badge {
      align-self: flex-start;
      max-width: 260px;
      padding: 10px 12px;
      background: rgba(5, 4, 4, 0.78);
      border: 1px solid var(--iron);
      border-left: 3px solid var(--gold);
    }
    .m06-corner-badge .m06-kicker {
      font: 700 10px / 1.2 var(--mono);
      letter-spacing: 0.2em;
      text-transform: uppercase;
      color: var(--gold);
      margin-bottom: 4px;
    }
    .m06-corner-badge .m06-big {
      margin: 0;
      font: 400 clamp(30px, 4.2vw, 48px) / 0.96 var(--ustav);
      letter-spacing: 0.06em;
      color: var(--bone);
      text-shadow: 2px 2px 0 var(--black);
    }
    .m06-corner-badge .m06-note {
      margin: 6px 0 0;
      font: 400 11px / 1.45 var(--mono);
      color: var(--ash);
    }

    .m06-coords {
      position: fixed;
      top: 66px;
      right: 14px;
      z-index: 2;
      padding: 6px 9px;
      background: rgba(5, 4, 4, 0.8);
      border: 1px solid var(--iron);
      font: 700 11px / 1.4 var(--mono);
      letter-spacing: 0.1em;
      color: var(--ash);
      pointer-events: none;
      text-align: right;
    }
    .m06-coords span {
      color: var(--gold);
    }

    /* Bottom-left instrument rail (clears bottom-right Embroidery button) */
    .m06-panel {
      position: fixed;
      left: 14px;
      bottom: 14px;
      z-index: 3;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 5px;
      max-width: calc(100vw - 168px);
      padding: 6px 8px;
      background: rgba(5, 4, 4, 0.9);
      border: 1px solid var(--iron);
      box-shadow: 3px 3px 0 var(--black);
    }
    .m06-btn {
      font: 700 11px / 1 var(--mono);
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--bone);
      background: var(--soot);
      border: 1px solid var(--iron);
      padding: 7px 9px;
      min-height: 30px;
      cursor: pointer;
    }
    .m06-btn:hover {
      color: var(--black);
      background: var(--gold);
      border-color: var(--gold);
    }
    .m06-btn[aria-pressed='true'] {
      color: var(--black);
      background: var(--bone);
      border-color: var(--bone);
    }
    .m06-btn:focus-visible {
      outline: 2px solid var(--gold);
      outline-offset: 2px;
    }
    .m06-sep {
      width: 1px;
      height: 18px;
      background: var(--iron);
      margin: 0 2px;
    }

    @media (max-width: 780px) {
      .m06-header {
        grid-template-columns: 1fr;
      }
      .m06-id {
        border-right: none;
        border-bottom: 1px solid var(--iron);
        justify-content: space-between;
        padding: 8px 10px;
      }
      .m06-nav {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        padding: 6px 8px;
        gap: 5px;
      }
      .m06-nav a {
        padding: 7px 4px;
        font-size: 11px;
        letter-spacing: 0.05em;
      }
      .m06-coords {
        display: none;
      }
      .m06-corner-badge {
        max-width: none;
        padding: 8px 10px;
      }
      .m06-corner-badge .m06-note {
        display: none;
      }
      .m06-panel {
        left: 10px;
        bottom: 56px;
        max-width: calc(100vw - 20px);
        padding: 5px 6px;
      }
      .m06-sep {
        display: none;
      }
    }

    @media (max-width: 400px) {
      .m06-spec {
        display: none;
      }
      .m06-btn {
        font-size: 10px;
        padding: 6px 7px;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .m06-nav a, .m06-btn {
        transition: none;
      }
    }
  `;

  const shell = el('div', 'm06-shell');
  const canvas = document.createElement('canvas');
  canvas.className = 'm06-canvas';
  canvas.setAttribute('aria-hidden', 'true');

  // Header
  const header = el('header', 'm06-header');
  const idBox = el('div', 'm06-id');
  const title = el('h1', 'm06-title');
  title.setAttribute('aria-label', 'MOGY.LA');
  title.append('MOGY', el('span', 'm06-dot', '.'), 'LA');
  const spec = el('div', 'm06-spec');
  const specRes = el('strong', '', '320×180 · 4×');
  spec.append(specRes, '4×4 BAYER · 128 RAYS');
  idBox.append(title, spec);

  const nav = el('nav', 'm06-nav');
  nav.setAttribute('aria-label', 'Primary sections');
  for (const item of NAV_LINKS) {
    const a = el('a', '', item.label);
    a.href = item.href;
    nav.append(a);
  }
  header.append(idBox, nav);

  // Corner editorial badge (leaves open center cloth completely visible)
  const stageLabels = el('section', 'm06-stage-labels');
  stageLabels.setAttribute('aria-label', 'Mode 13h ray-lantern viewport');
  const badge = el('div', 'm06-corner-badge');
  badge.append(
    el('div', 'm06-kicker', '╬ MODE 13H // RAY-LANTERN'),
    el('div', 'm06-big', 'ІС · ХС'),
    el('p', 'm06-note', 'Move pointer to steer the candle across 2.5D pillars around the open silk cloth.'),
  );
  stageLabels.append(badge);

  const coords = el('div', 'm06-coords');
  coords.setAttribute('aria-hidden', 'true');
  const coordXY = el('span', '', 'X 0160 · Y 0090');
  const coordMode = el('div', '', 'CLOISTER · CANDLE');
  coords.append(coordXY, coordMode);

  // Bottom-left instrument controls
  const panel = el('div', 'm06-panel');
  panel.setAttribute('role', 'region');
  panel.setAttribute('aria-label', 'Pixel engine controls');

  const btnScene = el('button', 'm06-btn', 'SCENE: CLOISTER');
  btnScene.type = 'button';
  const btnLamp = el('button', 'm06-btn', 'LAMP: CANDLE');
  btnLamp.type = 'button';
  const btnScale = el('button', 'm06-btn', 'PIXEL: 4×');
  btnScale.type = 'button';
  const btnOculus = el('button', 'm06-btn', 'OCULUS: WIDE');
  btnOculus.type = 'button';
  btnOculus.setAttribute('aria-pressed', 'false');
  const btnPlay = el('button', 'm06-btn', 'HOLD');
  btnPlay.type = 'button';
  btnPlay.setAttribute('aria-pressed', 'false');
  const btnStep = el('button', 'm06-btn', 'STEP');
  btnStep.type = 'button';

  panel.append(
    btnScene,
    btnLamp,
    btnScale,
    btnOculus,
    el('span', 'm06-sep'),
    btnPlay,
    btnStep,
  );

  shell.append(canvas, header, stageLabels, coords, panel);
  root.append(style, shell);

  const ctx = canvas.getContext('2d');
  const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

  const state = {
    sceneIdx: 0,
    lampIdx: 0,
    scaleIdx: 0,
    tightOculus: false,
    paused: reducedQuery.matches,
    t: 4.2,
    lastTs: 0,
    bufW: 320,
    bufH: 180,
    imgData: null,
    pointerActive: false,
    px: 0.34,
    py: 0.42,
    lx: 0.34,
    ly: 0.42,
    pillars: [],
    rayDists: new Float32Array(128),
    raf: 0,
  };

  function buildPillars() {
    // 8 Byzantine cloister pillars arranged in a ring around the open embroidery oculus
    const list = [];
    const n = 8;
    const w = state.bufW;
    const h = state.bufH;
    const cx = w * 0.5;
    const cy = h * 0.54;
    const rx = Math.min(w, h) * (state.tightOculus ? 0.31 : 0.38);
    const ry = Math.min(w, h) * (state.tightOculus ? 0.27 : 0.34);
    const pr = Math.max(4, Math.min(w, h) * 0.042);

    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + Math.PI / 8;
      list.push({
        x: cx + Math.cos(a) * rx,
        y: cy + Math.sin(a) * ry,
        r: pr,
      });
    }
    state.pillars = list;
  }

  function resize() {
    const vw = Math.max(320, window.innerWidth);
    const vh = Math.max(400, window.innerHeight);
    let scale = PIXEL_SCALES[state.scaleIdx];
    // Cap internal buffer width so low-res integer pixels stay crisp and fast on 4K displays
    while (vw / scale > 360) scale += 1;
    state.bufW = Math.max(96, Math.floor(vw / scale));
    state.bufH = Math.max(96, Math.floor(vh / scale));
    canvas.width = state.bufW;
    canvas.height = state.bufH;
    state.imgData = ctx.createImageData(state.bufW, state.bufH);
    specRes.textContent = `${state.bufW}×${state.bufH} · ${PIXEL_SCALES[state.scaleIdx]}×`;
    buildPillars();
    renderFrame(state.t);
  }

  function syncUI() {
    btnScene.textContent = `SCENE: ${SCENES[state.sceneIdx].label}`;
    btnLamp.textContent = `LAMP: ${LAMPS[state.lampIdx].label}`;
    btnScale.textContent = `PIXEL: ${PIXEL_SCALES[state.scaleIdx]}×`;
    btnOculus.textContent = state.tightOculus ? 'OCULUS: TIGHT' : 'OCULUS: WIDE';
    btnOculus.setAttribute('aria-pressed', String(state.tightOculus));
    btnPlay.textContent = state.paused ? 'RUN' : 'HOLD';
    btnPlay.setAttribute('aria-pressed', String(state.paused));
    coordMode.textContent = `${SCENES[state.sceneIdx].label} · ${LAMPS[state.lampIdx].label}`;
  }

  function castRays(lx, ly) {
    const rays = 128;
    const pillars = state.pillars;
    for (let i = 0; i < rays; i++) {
      const ang = (i / rays) * Math.PI * 2;
      const dx = Math.cos(ang);
      const dy = Math.sin(ang);
      let best = 9999;
      for (let p = 0; p < pillars.length; p++) {
        const pil = pillars[p];
        const hit = rayCircle(lx, ly, dx, dy, pil.x, pil.y, pil.r);
        if (hit < best) best = hit;
      }
      state.rayDists[i] = best;
    }
  }

  function writePixel(data, idx, r, g, b, a) {
    data[idx] = r;
    data[idx + 1] = g;
    data[idx + 2] = b;
    data[idx + 3] = a;
  }

  function renderCloister(t, lamp) {
    const w = state.bufW;
    const h = state.bufH;
    const data = state.imgData.data;
    const cx = w * 0.5;
    const cy = h * 0.54;
    const minDim = Math.min(w, h);
    const oculusR = minDim * (state.tightOculus ? 0.24 : 0.31);
    const featherW = Math.max(10, minDim * 0.085);

    const lx = state.lx * w;
    const ly = state.ly * h;
    castRays(lx, ly);

    const pillars = state.pillars;
    const pCount = pillars.length;
    const [lr, lg, lb] = lamp.rgb;
    const [hr, hg, hb] = lamp.hi;
    const [mr, mg, mb] = lamp.mid;
    const [dr, dg, db] = lamp.lo;
    const invTwoPi = 128 / (Math.PI * 2);
    const maxDist = minDim * 0.92;

    for (let y = 0; y < h; y++) {
      const dyC = y - cy;
      const by = (y & 3) << 2;
      for (let x = 0; x < w; x++) {
        const idx = (y * w + x) << 2;
        const dxC = x - cx;
        const distC = Math.hypot(dxC, dyC);
        const rank = BAYER16[by | (x & 3)];

        // Open central embroidery oculus with Bayer-dithered feathered rim
        if (distC < oculusR) {
          // Subtle compass crosshair ticks on the rim edge
          writePixel(data, idx, 0, 0, 0, 0);
          continue;
        }
        let alphaFrac = 1;
        if (distC < oculusR + featherW) {
          alphaFrac = (distC - oculusR) / featherW;
          if (alphaFrac < rank) {
            writePixel(data, idx, 0, 0, 0, 0);
            continue;
          }
        }

        // Check 2.5D leaning pillar cap (Gunfight HIGH parallax projection!)
        let pillarHit = 0; // 0 = floor, 1 = shaft, 2 = brass cap
        for (let p = 0; p < pCount; p++) {
          const pil = pillars[p];
          const leanX = pil.x + (pil.x - cx) * 0.14;
          const leanY = pil.y + (pil.y - cy) * 0.14;
          const dCap = Math.hypot(x - leanX, y - leanY);
          if (dCap < pil.r * 0.96) {
            pillarHit = 2;
            break;
          }
          const dBase = Math.hypot(x - pil.x, y - pil.y);
          if (dBase < pil.r) {
            pillarHit = 1;
            break;
          }
        }

        // Ray-cast visibility & shadow from handheld lamp
        const dxL = x - lx;
        const dyL = y - ly;
        const distL = Math.hypot(dxL, dyL);
        let ang = Math.atan2(dyL, dxL);
        if (ang < 0) ang += Math.PI * 2;
        const rayIdx = Math.min(127, Math.floor(ang * invTwoPi));
        const shadowLit = distL <= state.rayDists[rayIdx] + 2.2 ? 1.0 : 0.24;

        // ChinaRL-inspired drifting cloud shadow modulation
        const cloud = noise2((x + t * 5.2) * 0.032, (y + t * 2.1) * 0.032);
        const cloudMul = 0.78 + 0.22 * cloud;

        // 6-step Bayer quantized illumination
        const falloff = Math.max(0, 1 - distL / maxDist);
        let lum = (0.1 + falloff * falloff * 1.15) * shadowLit * cloudMul;

        // Stone tile grout + brass oculus ring
        const tileEdge = ((x & 15) === 0 || (y & 15) === 0) ? 0.76 : 1.0;
        const isRim = distC < oculusR + featherW + 3.2;
        if (pillarHit === 2) {
          lum = Math.min(1, lum * 1.25 + 0.25);
        } else if (pillarHit === 1) {
          lum *= 0.68;
        } else if (isRim) {
          lum = Math.min(1, lum * 1.35 + 0.2);
        } else {
          lum *= tileEdge;
        }

        // Ordered 4x4 Bayer quantization into 6 crisp steps
        const step = Math.max(0, Math.min(5, Math.floor(lum * 5 + rank)));
        const f = step / 5;

        let r, g, b;
        if (pillarHit === 2 || isRim) {
          r = mr + (hr - mr) * f;
          g = mg + (hg - mg) * f;
          b = mb + (hb - mb) * f;
        } else if (f > 0.62) {
          const u = (f - 0.62) / 0.38;
          r = lr + (hr - lr) * u;
          g = lg + (hg - lg) * u;
          b = lb + (hb - lb) * u;
        } else {
          const u = f / 0.62;
          r = dr + (mr - dr) * u;
          g = dg + (mg - dg) * u;
          b = db + (mb - db) * u;
        }

        // Keep outer floor semi-translucent in deep shadow so faint cloth folds whisper through
        const alpha = pillarHit > 0 || isRim ? 245 : Math.round(168 + f * 72);
        writePixel(data, idx, r | 0, g | 0, b | 0, alpha);
      }
    }
  }

  function renderTunnel(t, lamp) {
    // Classic 1995 Mode 13h polar warp tunnel with Bayer-dithered open embroidery center portal
    const w = state.bufW;
    const h = state.bufH;
    const data = state.imgData.data;
    const cx = w * 0.5 + (state.lx - 0.5) * w * 0.18;
    const cy = h * 0.54 + (state.ly - 0.5) * h * 0.16;
    const minDim = Math.min(w, h);
    const portalR = minDim * (state.tightOculus ? 0.2 : 0.28);
    const featherW = Math.max(8, minDim * 0.08);

    const [lr, lg, lb] = lamp.rgb;
    const [hr, hg, hb] = lamp.hi;
    const [mr, mg, mb] = lamp.mid;
    const [dr, dg, db] = lamp.lo;

    for (let y = 0; y < h; y++) {
      const dy = y - cy;
      const by = (y & 3) << 2;
      for (let x = 0; x < w; x++) {
        const idx = (y * w + x) << 2;
        const dx = x - cx;
        const dist = Math.hypot(dx, dy);
        const rank = BAYER16[by | (x & 3)];

        if (dist < portalR) {
          writePixel(data, idx, 0, 0, 0, 0);
          continue;
        }
        if (dist < portalR + featherW) {
          const frac = (dist - portalR) / featherW;
          if (frac < rank) {
            writePixel(data, idx, 0, 0, 0, 0);
            continue;
          }
        }

        const ang = Math.atan2(dy, dx);
        const u = (minDim * 1.15) / (dist + 6) + t * 0.85;
        const v = (ang / Math.PI) * 6 + t * 0.22;

        // Byzantine woven cross-check texture
        const cu = Math.floor(u * 2);
        const cv = Math.floor(v * 2);
        const checker = ((cu ^ cv) & 1) === 0 ? 1.0 : 0.42;
        const stripe = Math.abs(Math.sin(u * Math.PI * 2)) < 0.14 ? 1.25 : 1.0;

        // Depth shading brightens toward the outer cloister walls
        const depth = Math.min(1, (dist - portalR) / (minDim * 0.48));
        const lum = Math.min(1, depth * checker * stripe);
        const step = Math.max(0, Math.min(5, Math.floor(lum * 5 + rank)));
        const f = step / 5;

        let r, g, b;
        if (f > 0.65) {
          const s = (f - 0.65) / 0.35;
          r = lr + (hr - lr) * s;
          g = lg + (hg - lg) * s;
          b = lb + (hb - lb) * s;
        } else {
          const s = f / 0.65;
          r = dr + (mr - dr) * s;
          g = dg + (mg - dg) * s;
          b = db + (mb - db) * s;
        }

        const alpha = Math.round(145 + f * 95);
        writePixel(data, idx, r | 0, g | 0, b | 0, alpha);
      }
    }
  }

  function renderMetaballs(t, lamp) {
    // 1994 demoscene Bayer-dithered liquid-metal metaballs framing the open #fx embroidery
    const w = state.bufW;
    const h = state.bufH;
    const data = state.imgData.data;
    const minDim = Math.min(w, h);
    const cx = w * 0.5;
    const cy = h * 0.54;
    const orbit = minDim * (state.tightOculus ? 0.28 : 0.36);

    const balls = [];
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + t * (i % 2 === 0 ? 0.42 : -0.35);
      const rad = orbit * (0.88 + 0.18 * Math.sin(t * 0.7 + i * 1.4));
      balls.push({
        x: cx + Math.cos(a) * rad,
        y: cy + Math.sin(a) * rad * 0.82,
        r2: (minDim * (0.095 + (i % 3) * 0.018)) ** 2,
      });
    }
    // Interactive pointer ball
    balls.push({
      x: state.lx * w,
      y: state.ly * h,
      r2: (minDim * 0.1) ** 2,
    });

    const [lr, lg, lb] = lamp.rgb;
    const [hr, hg, hb] = lamp.hi;
    const [mr, mg, mb] = lamp.mid;
    const [dr, dg, db] = lamp.lo;

    for (let y = 0; y < h; y++) {
      const by = (y & 3) << 2;
      for (let x = 0; x < w; x++) {
        const idx = (y * w + x) << 2;
        let field = 0;
        for (let i = 0; i < balls.length; i++) {
          const b = balls[i];
          const dx = x - b.x;
          const dy = y - b.y;
          field += b.r2 / (dx * dx + dy * dy + 12);
        }

        const rank = BAYER16[by | (x & 3)];
        if (field < 0.42) {
          // Open sky over #fx embroidery
          writePixel(data, idx, 0, 0, 0, 0);
          continue;
        }
        // Hollow molten metallic contours: rim is bright dithered metal, inner core peeks through to silk!
        if (field > 1.72 && field < 2.45) {
          const inner = (field - 1.72) / 0.73;
          if (inner > rank) {
            writePixel(data, idx, 0, 0, 0, 0);
            continue;
          }
        }

        const norm = Math.min(1, (field - 0.42) / 1.35);
        if (norm < rank * 0.65) {
          writePixel(data, idx, 0, 0, 0, 0);
          continue;
        }

        const step = Math.max(0, Math.min(5, Math.floor(norm * 5 + rank)));
        const f = step / 5;
        let r, g, b;
        if (f > 0.65) {
          const u = (f - 0.65) / 0.35;
          r = lr + (hr - lr) * u;
          g = lg + (hg - lg) * u;
          b = lb + (hb - lb) * u;
        } else {
          const u = f / 0.65;
          r = dr + (mr - dr) * u;
          g = dg + (mg - dg) * u;
          b = db + (mb - db) * u;
        }

        writePixel(data, idx, r | 0, g | 0, b | 0, 224);
      }
    }
  }

  function renderFrame(t) {
    if (!state.imgData) return;
    const lamp = LAMPS[state.lampIdx];
    const sceneId = SCENES[state.sceneIdx].id;

    // Gentle autonomous candle orbit when user hasn't moved the pointer recently
    if (!state.pointerActive) {
      const orbitR = state.tightOculus ? 0.3 : 0.36;
      state.px = 0.5 + Math.cos(t * 0.42) * orbitR;
      state.py = 0.54 + Math.sin(t * 0.54) * (orbitR * 0.78);
    }
    state.lx += (state.px - state.lx) * 0.14;
    state.ly += (state.py - state.ly) * 0.14;

    if (sceneId === 'cloister') {
      renderCloister(t, lamp);
    } else if (sceneId === 'tunnel') {
      renderTunnel(t, lamp);
    } else {
      renderMetaballs(t, lamp);
    }

    ctx.putImageData(state.imgData, 0, 0);

    // Draw crisp 3x3 pixel candle glyph in cloister mode
    if (sceneId === 'cloister') {
      const cx = Math.round(state.lx * state.bufW);
      const cy = Math.round(state.ly * state.bufH);
      ctx.fillStyle = '#fff6d6';
      ctx.fillRect(cx - 1, cy - 1, 3, 3);
      ctx.fillStyle = lamp.accent;
      ctx.fillRect(cx, cy - 2, 1, 5);
      ctx.fillRect(cx - 2, cy, 5, 1);
    }

    coordXY.textContent = `X ${fmtSpace(state.lx * state.bufW)} · Y ${fmtSpace(state.ly * state.bufH)}`;
  }

  function loop(ts) {
    state.raf = 0;
    if (state.paused) return;
    if (!state.lastTs) state.lastTs = ts;
    const dt = Math.min(0.05, (ts - state.lastTs) / 1000);
    state.lastTs = ts;
    state.t += dt;
    renderFrame(state.t);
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
  btnScene.addEventListener('click', () => {
    state.sceneIdx = (state.sceneIdx + 1) % SCENES.length;
    syncUI();
    renderFrame(state.t);
  });
  btnLamp.addEventListener('click', () => {
    state.lampIdx = (state.lampIdx + 1) % LAMPS.length;
    syncUI();
    renderFrame(state.t);
  });
  btnScale.addEventListener('click', () => {
    state.scaleIdx = (state.scaleIdx + 1) % PIXEL_SCALES.length;
    syncUI();
    resize();
  });
  btnOculus.addEventListener('click', () => {
    state.tightOculus = !state.tightOculus;
    syncUI();
    buildPillars();
    renderFrame(state.t);
  });
  btnPlay.addEventListener('click', () => {
    state.paused = !state.paused;
    syncUI();
    if (state.paused) stopLoop();
    else startLoop();
  });
  btnStep.addEventListener('click', () => {
    state.paused = true;
    stopLoop();
    state.pointerActive = false;
    state.t += 0.45;
    syncUI();
    renderFrame(state.t);
  });

  const onPointerMove = (e) => {
    state.pointerActive = true;
    state.px = Math.max(0.04, Math.min(0.96, e.clientX / Math.max(1, window.innerWidth)));
    state.py = Math.max(0.08, Math.min(0.94, e.clientY / Math.max(1, window.innerHeight)));
    if (state.paused) {
      state.lx = state.px;
      state.ly = state.py;
      renderFrame(state.t);
    }
  };

  const onKeyDown = (e) => {
    if (document.body.classList.contains('watching')) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
    const k = e.key.toLowerCase();
    if (k === 's') {
      state.sceneIdx = (state.sceneIdx + 1) % SCENES.length;
      syncUI();
      renderFrame(state.t);
    } else if (k === 'l') {
      state.lampIdx = (state.lampIdx + 1) % LAMPS.length;
      syncUI();
      renderFrame(state.t);
    } else if (k === 'x') {
      state.scaleIdx = (state.scaleIdx + 1) % PIXEL_SCALES.length;
      syncUI();
      resize();
    } else if (k === 'o') {
      state.tightOculus = !state.tightOculus;
      syncUI();
      buildPillars();
      renderFrame(state.t);
    } else if (e.key === ' ' && document.activeElement?.tagName !== 'BUTTON' && document.activeElement?.tagName !== 'A') {
      e.preventDefault();
      state.paused = !state.paused;
      syncUI();
      if (state.paused) stopLoop();
      else startLoop();
    } else if (k === '.') {
      state.paused = true;
      stopLoop();
      state.pointerActive = false;
      state.t += 0.45;
      syncUI();
      renderFrame(state.t);
    }
  };

  const onReducedChange = (e) => {
    state.paused = e.matches;
    syncUI();
    if (state.paused) {
      stopLoop();
      renderFrame(state.t);
    } else {
      startLoop();
    }
  };

  window.addEventListener('resize', resize);
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('keydown', onKeyDown);
  reducedQuery.addEventListener?.('change', onReducedChange);

  syncUI();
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
