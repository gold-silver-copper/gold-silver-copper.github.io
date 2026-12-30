import { stream } from './seed.js';

// 59x310 Great Schema analav bookmark with deep seeded variation in
// peripheral lozenge panels (cross/star/geometric only), hanging side rails,
// inter-panel dividers, apron emblem, and fringe — preserving exact center
// Great Schema cross, inscriptions, stepped Golgotha, and Adam's skull/crossbones.

const PALETTES = [
  ['#e8e2d2', '#dcba67', '#c5824f', '#69503a'],
  ['#f1e5c9', '#ebc477', '#b5543b', '#633e2a'],
  ['#e8e4dc', '#dab059', '#ac7550', '#645644'],
  ['#fff0cf', '#d7a457', '#c46e42', '#703829'],
];

const LETTERS = [
  [7, 2, 2, 2, 2, 2, 7], [7, 4, 4, 4, 4, 4, 7], [5, 5, 5, 2, 5, 5, 5],
  [5, 5, 5, 7, 5, 5, 5], [5, 5, 7, 7, 7, 5, 5], [5, 5, 6, 4, 6, 5, 5],
  [2, 5, 5, 7, 5, 5, 5],
];

export const SKULL = [
  '....#########....',
  '..#############..',
  '.###############.',
  '.###############.',
  '#################',
  '###....###....###',
  '##.....###.....##',
  '##.....###.....##',
  '.##...##.##...##.',
  '.######...######.',
  '..#####...#####..',
  '....#########....',
  '....#.#.#.#.#....',
  '....#.#.#.#.#....',
];

export function bookmark(ctx, seed) {
  const random = stream(seed ^ 0x693dcc);
  const choose = (list) => list[Math.floor(random() * list.length)];
  const [bone, gold, copper, shade] = choose(PALETTES);

  ctx.clearRect(0, 0, 59, 310);

  const sew = (x, y, ink = bone, w = 1, h = 1) => {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix + w <= 0 || ix >= 59 || iy + h <= 0 || iy >= 310) return;
    ctx.fillStyle = ink;
    ctx.fillRect(ix, iy, w, h);
  };

  const line = (x1, y1, x2, y2, ink = bone) => {
    const n = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1), 1);
    for (let i = 0; i <= n; i++) {
      sew(Math.round(x1 + ((x2 - x1) * i) / n), Math.round(y1 + ((y2 - y1) * i) / n), ink);
    }
  };

  const diamond = (cy, r, ink) => {
    for (let i = -r; i <= r; i++) {
      for (const side of [-1, 1]) sew(29 + i, cy + side * (r - Math.abs(i)), ink);
    }
  };

  const sym4 = (cy, dx, dy, ink) => {
    sew(29 + dx, cy + dy, ink);
    sew(29 - dx, cy + dy, ink);
    sew(29 + dx, cy - dy, ink);
    sew(29 - dx, cy - dy, ink);
  };

  const crosslet = (cx, cy, r, ink, centerInk = ink) => {
    for (let i = -r; i <= r; i++) { sew(cx + i, cy, ink); sew(cx, cy + i, ink); }
    sew(cx, cy, centerInk);
  };

  // ── 1. Hanging Side Rails (x = 1..7 and 51..57, y = 0..271) ───────────────
  function drawRails() {
    const style = choose([
      'chevron', 'braid', 'meander', 'chain',
      'crenellation', 'herringbone', 'crossColumn', 'steppedWave',
    ]);
    const pitch = choose([3, 4, 5]);
    const innerGuard = choose(['bead4', 'pearlAlt', 'dash', 'solid']);
    const outerEdge = choose(['solid', 'picot4', 'picot6', 'gilded']);
    const extraChain = random() < 0.5;
    const invertDir = random() < 0.5;

    for (let y = 0; y < 272; y++) {
      for (const side of [-1, 1]) {
        const put = (off, ink) => sew(29 + side * off, y, ink);

        // Outer selvedge (offset 28)
        if (outerEdge === 'solid') put(28, shade);
        else if (outerEdge === 'picot4') put(28, y % 4 === 0 ? gold : shade);
        else if (outerEdge === 'picot6') put(28, y % 6 === 0 ? bone : (y % 2 ? shade : copper));
        else put(28, y % 3 === 0 ? gold : shade);

        // Inner guard rail (offset 22)
        if (innerGuard === 'bead4') put(22, y % 4 ? shade : gold);
        else if (innerGuard === 'pearlAlt') put(22, y % 4 === 0 ? gold : (y % 4 === 2 ? copper : shade));
        else if (innerGuard === 'dash') { if (y % 3 !== 2) put(22, y % 6 === 0 ? gold : shade); }
        else put(22, shade);

        // Main rail weave inside offsets 23..27
        if (style === 'chevron') {
          const p = Math.abs((y % (2 * pitch)) - pitch);
          const span = Math.round((4 * p) / pitch);
          put(23 + span, p ? copper : bone);
          if (extraChain) put(27 - span, p === pitch ? bone : shade);
          if (p === pitch) put(24, gold);
        } else if (style === 'braid') {
          const per = pitch * 2 + 2;
          const m = y % per;
          const half = per >> 1;
          const a = Math.round((4 * Math.abs(m - half)) / half);
          const b = 4 - a;
          const over = m < half;
          put(23 + a, over ? bone : copper);
          put(23 + b, over ? copper : bone);
          if (a === b || Math.abs(a - b) === 1) put(25, gold);
        } else if (style === 'meander') {
          const per = pitch * 2 + 4;
          const m = y % per;
          if (m === 0) { for (let o = 23; o <= 27; o++) put(o, copper); }
          else if (m < pitch + 1) { put(27, bone); put(24, m === 2 ? gold : shade); }
          else if (m === pitch + 1) { for (let o = 24; o <= 27; o++) put(o, bone); }
          else if (m < per - 1) { put(23, copper); if (m === per - 3) put(26, gold); }
          else { for (let o = 23; o <= 26; o++) put(o, shade); }
        } else if (style === 'chain') {
          const per = 6 + (pitch === 5 ? 2 : 0);
          const m = y % per, half = per >> 1;
          const d = half - Math.abs(m - half);
          const spread = Math.min(2, d);
          put(25 - spread, spread === 0 ? gold : bone);
          put(25 + spread, spread === 0 ? gold : copper);
          if (m === half) put(25, extraChain ? gold : bone);
        } else if (style === 'crenellation') {
          const per = pitch * 2 + 2;
          const m = y % per, half = per >> 1;
          if (m === 0 || m === half) {
            for (let o = 23; o <= 27; o++) put(o, o === 25 ? gold : bone);
          } else if (m < half) {
            put(27, copper); put(24, m % 2 ? shade : gold);
          } else {
            put(23, copper); put(26, m % 2 ? shade : bone);
          }
        } else if (style === 'herringbone') {
          const per = pitch + 1;
          const m = invertDir ? (per - 1 - (y % per)) : (y % per);
          put(25, y % per === 0 ? gold : shade);
          const o = Math.min(2, m);
          if (o > 0) {
            put(25 - o, o === 1 ? bone : copper);
            put(25 + o, o === 1 ? bone : copper);
          }
        } else if (style === 'crossColumn') {
          const per = 8 + (pitch - 3) * 2;
          const m = y % per, mid = per >> 1;
          if (m === mid) {
            for (let o = 23; o <= 27; o++) put(o, o === 25 ? gold : bone);
          } else if (Math.abs(m - mid) <= 2) {
            put(25, bone);
            if (Math.abs(m - mid) === 1 && extraChain) { put(23, shade); put(27, shade); }
          } else if (m === 0) {
            put(25, gold); put(24, copper); put(26, copper);
          } else if (m % 2 === 0) {
            put(25, shade);
          }
        } else {
          // steppedWave
          const per = 8;
          const m = (invertDir ? (per - (y % per)) : y) % per;
          const o1 = 23 + Math.min(4, m < 4 ? m : 7 - m);
          const m2 = (m + 4) % 8;
          const o2 = 23 + Math.min(4, m2 < 4 ? m2 : 7 - m2);
          put(o1, m % 4 === 0 ? gold : bone);
          put(o2, copper);
        }
      }
    }
  }

  // ── 2. Peripheral Lozenge Panels (y = 25, 72, 206, 251; r <= 20) ──────────
  function drawFrame(cy, frameStyle, inset, altGold) {
    const outerInk = altGold ? gold : copper;
    const midInk = altGold ? copper : bone;

    if (frameStyle === 'classicDiamond') {
      diamond(cy, 20, outerInk);
      diamond(cy, 20 - inset, shade);
      diamond(cy, 13, midInk);
      diamond(cy, 9, gold);
    } else if (frameStyle === 'octagonal') {
      for (let dx = -16; dx <= 16; dx++) {
        for (let dy = -16; dy <= 16; dy++) {
          const man = Math.abs(dx) + Math.abs(dy);
          const ch = Math.max(Math.abs(dx), Math.abs(dy));
          if ((ch === 16 && man <= 24) || (man === 24 && ch <= 16)) sew(29 + dx, cy + dy, outerInk);
          else if ((ch === 14 && man <= 21) || (man === 21 && ch <= 14)) sew(29 + dx, cy + dy, shade);
        }
      }
      diamond(cy, 12, bone);
      diamond(cy, 9, gold);
      for (const s of [-1, 1]) { sew(29, cy + s * 19, gold); sew(29 + s * 19, cy, gold); }
    } else if (frameStyle === 'scallopedLozenge') {
      diamond(cy, 19, outerInk);
      diamond(cy, 13, bone);
      diamond(cy, 9, gold);
      for (let i = 2; i <= 16; i += 4) {
        sym4(cy, i, 20 - i, gold);
        sym4(cy, i + 1, 19 - i, copper);
      }
      for (const s of [-1, 1]) {
        sew(29, cy + s * 20, bone);
        sew(29 + s * 20, cy, bone);
      }
    } else if (frameStyle === 'crossFramed') {
      diamond(cy, 20, copper);
      diamond(cy, 16, shade);
      diamond(cy, 12, bone);
      diamond(cy, 9, gold);
      for (const s of [-1, 1]) {
        crosslet(29, cy + s * 17, 2, gold, bone);
        crosslet(29 + s * 17, cy, 2, gold, bone);
      }
    } else if (frameStyle === 'trellisLozenge') {
      diamond(cy, 20, outerInk);
      diamond(cy, 12, bone);
      diamond(cy, 9, gold);
      for (let dy = -18; dy <= 18; dy++) {
        for (let dx = -18; dx <= 18; dx++) {
          const d = Math.abs(dx) + Math.abs(dy);
          if (d >= 14 && d <= 18 && ((dx + dy) & 3) === 0 && ((dx - dy) & 3) === 0) {
            sew(29 + dx, cy + dy, ((dx + dy) & 4) ? gold : shade);
          }
        }
      }
    } else {
      // doubleNotched Byzantine cartouche
      diamond(cy, 20, copper);
      diamond(cy, 18, shade);
      diamond(cy, 13, bone);
      diamond(cy, 9, gold);
      for (let j = 10; j <= 14; j++) {
        sym4(cy, j, 14, shade);
        sym4(cy, 14, j, shade);
      }
      sym4(cy, 12, 12, gold);
      sym4(cy, 10, 10, copper);
    }
  }

  function drawSpandrel(cy, spandrel) {
    if (spandrel === 'cardinalChevrons') {
      for (const s of [-1, 1]) {
        for (let j = -2; j <= 2; j++) sew(29 + s * (16 - Math.abs(j)), cy + j, gold);
        for (let j = -2; j <= 2; j++) sew(29 + j, cy + s * (16 - Math.abs(j)), gold);
      }
    } else if (spandrel === 'cornerCrosslets') {
      for (const sx of [-1, 1]) for (const sy of [-1, 1]) crosslet(29 + sx * 8, cy + sy * 8, 1, gold, bone);
    } else if (spandrel === 'beadedRing') {
      for (let i = -11; i <= 11; i += 2) {
        const dy = 11 - Math.abs(i);
        sew(29 + i, cy + dy, (i & 2) ? gold : copper);
        sew(29 + i, cy - dy, (i & 2) ? gold : copper);
      }
    } else if (spandrel === 'diagonalRays') {
      for (const sx of [-1, 1]) {
        for (const sy of [-1, 1]) {
          line(29 + sx * 6, cy + sy * 6, 29 + sx * 9, cy + sy * 9, copper);
          sew(29 + sx * 10, cy + sy * 10, gold);
        }
      }
    } else if (spandrel === 'steppedCorners') {
      for (let k = 0; k < 3; k++) {
        sym4(cy, 15 - k, k, k === 1 ? bone : gold);
        sym4(cy, k, 15 - k, k === 1 ? bone : gold);
      }
    }
  }

  function drawCore(cy, motif) {
    if (motif === 'orthodoxCross') {
      sew(29, cy - 6, bone, 1, 13);
      sew(24, cy, bone, 11, 1);
      sew(27, cy - 4, bone, 5, 1);
      for (let i = -2; i <= 2; i++) sew(29 + i, cy + 3 + Math.floor(i / 2), gold);
    } else if (motif === 'eightPointRozha') {
      for (let i = -7; i <= 7; i++) { sew(29 + i, cy, bone); sew(29, cy + i, bone); }
      for (let i = -5; i <= 5; i++) { sew(29 + i, cy + i, copper); sew(29 + i, cy - i, copper); }
      diamond(cy, 4, gold);
      diamond(cy, 2, bone);
      sew(29, cy, gold);
      sym4(cy, 4, 2, gold); sym4(cy, 2, 4, gold);
    } else if (motif === 'malteseCross') {
      for (let d = 1; d <= 6; d++) {
        const w = d >= 5 ? 2 : (d >= 3 ? 1 : 0);
        for (let t = -w; t <= w; t++) {
          sew(29 + d, cy + t, d === 6 ? gold : bone);
          sew(29 - d, cy + t, d === 6 ? gold : bone);
          sew(29 + t, cy + d, d === 6 ? gold : bone);
          sew(29 + t, cy - d, d === 6 ? gold : bone);
        }
      }
      sew(29, cy, gold);
      sym4(cy, 4, 4, copper);
      sym4(cy, 5, 5, shade);
    } else if (motif === 'jerusalemCross') {
      crosslet(29, cy, 6, bone, gold);
      for (const s of [-1, 1]) {
        sew(28, cy + s * 6, gold, 3, 1);
        sew(29 + s * 6, cy - 1, gold, 1, 3);
      }
      for (const sx of [-1, 1]) for (const sy of [-1, 1]) crosslet(29 + sx * 4, cy + sy * 4, 1, copper, gold);
    } else if (motif === 'compassStar') {
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        const len = i % 2 === 0 ? 7 : 5;
        line(29, cy, 29 + Math.round(len * Math.cos(a)), cy + Math.round(len * Math.sin(a)), i % 2 ? copper : bone);
      }
      diamond(cy, 3, gold);
      sew(29, cy, bone);
    } else if (motif === 'christogramStar') {
      for (let i = -6; i <= 6; i++) { sew(29 + i, cy, bone); sew(29, cy + i, bone); }
      for (let i = -4; i <= 4; i++) { sew(29 + i, cy + i, gold); sew(29 + i, cy - i, gold); }
      for (const s of [-1, 1]) {
        sew(28, cy + s * 6, copper, 3, 1);
        sew(29 + s * 6, cy - 1, copper, 1, 3);
      }
      diamond(cy, 2, copper);
      sew(29, cy, bone);
    } else if (motif === 'steppedDiamondRose') {
      diamond(cy, 7, copper);
      diamond(cy, 5, bone);
      diamond(cy, 3, gold);
      diamond(cy, 1, bone);
      sew(29, cy, copper);
    } else if (motif === 'squareFretKnot') {
      for (let i = -5; i <= 5; i++) { sew(29 + i, cy - 5, bone); sew(29 + i, cy + 5, bone); sew(29 - 5, cy + i, bone); sew(29 + 5, cy + i, bone); }
      for (let i = -3; i <= 3; i++) { sew(29 + i, cy - 3, copper); sew(29 + i, cy + 3, copper); sew(29 - 3, cy + i, copper); sew(29 + 3, cy + i, copper); }
      for (const s of [-1, 1]) {
        ctx.clearRect(29, cy + s * 5, 1, 1);
        ctx.clearRect(29 + s * 5, cy, 1, 1);
        sew(29, cy + s * 3, gold); sew(29 + s * 3, cy, gold);
      }
      crosslet(29, cy, 1, gold, bone);
    } else if (motif === 'cloverCross') {
      crosslet(29, cy, 5, bone, gold);
      for (const s of [-1, 1]) {
        sew(29 + s * 6, cy, gold); sew(29 + s * 5, cy - 1, copper); sew(29 + s * 5, cy + 1, copper);
        sew(29, cy + s * 6, gold); sew(28, cy + s * 5, copper); sew(30, cy + s * 5, copper);
      }
      sym4(cy, 2, 2, gold);
    } else if (motif === 'latticeSquare') {
      diamond(cy, 7, bone);
      crosslet(29, cy, 6, copper, gold);
      sym4(cy, 2, 2, gold);
      sym4(cy, 3, 1, shade); sym4(cy, 1, 3, shade);
    } else if (motif === 'sunburstWheel') {
      for (let dx = -6; dx <= 6; dx++) {
        for (let dy = -6; dy <= 6; dy++) {
          const r = Math.hypot(dx, dy);
          if (r >= 5.3 && r <= 6.4) sew(29 + dx, cy + dy, copper);
        }
      }
      crosslet(29, cy, 5, bone, gold);
      for (let i = -3; i <= 3; i++) { sew(29 + i, cy + i, gold); sew(29 + i, cy - i, gold); }
      sew(29, cy, bone);
    } else {
      crosslet(29, cy, 6, bone, gold);
      for (const s of [-1, 1]) {
        sew(27, cy + s * 6, gold, 5, 1); sew(27, cy + s * 5, copper); sew(31, cy + s * 5, copper);
        sew(29 + s * 6, cy - 2, gold, 1, 5); sew(29 + s * 5, cy - 2, copper); sew(29 + s * 5, cy + 2, copper);
      }
    }
  }

  const frames = ['classicDiamond', 'octagonal', 'scallopedLozenge', 'crossFramed', 'trellisLozenge', 'doubleNotched'];
  const spandrels = ['cardinalChevrons', 'cornerCrosslets', 'beadedRing', 'diagonalRays', 'steppedCorners', 'cleanOpen'];
  const cores = [
    'orthodoxCross', 'eightPointRozha', 'malteseCross', 'jerusalemCross',
    'compassStar', 'christogramStar', 'steppedDiamondRose', 'squareFretKnot',
    'cloverCross', 'latticeSquare', 'sunburstWheel', 'anchoredCross',
  ];

  const outerCfg = {
    frame: choose(frames),
    spandrel: choose(spandrels),
    core: choose(cores),
    inset: choose([2, 3, 4]),
    altGold: random() < 0.35,
  };
  const innerCfg = {
    frame: random() < 0.55 ? outerCfg.frame : choose(frames),
    spandrel: choose(spandrels),
    core: choose(cores.filter((c) => c !== outerCfg.core)),
    inset: choose([2, 3, 4]),
    altGold: random() < 0.35,
  };

  function drawLozenge(cy, cfg) {
    drawFrame(cy, cfg.frame, cfg.inset, cfg.altGold);
    drawSpandrel(cy, cfg.spandrel);
    drawCore(cy, cfg.core);
  }

  // ── 3. Inter-Panel Transverse Dividers ────────────────────────────────────
  function drawDividers() {
    const divStyle = choose(['none', 'pearlBar', 'threeCrosslets', 'diamondChain', 'chevronGuard']);
    if (divStyle === 'none') return;
    for (const y of [48, 97, 228]) {
      if (divStyle === 'pearlBar') {
        for (let x = 11; x <= 47; x += 2) sew(x, y, x % 4 === 1 ? gold : shade);
      } else if (divStyle === 'threeCrosslets') {
        for (const cx of [15, 29, 43]) crosslet(cx, y, 1, copper, gold);
      } else if (divStyle === 'diamondChain') {
        for (let x = 13; x <= 45; x += 8) {
          sew(x, y - 1, copper); sew(x, y + 1, copper);
          sew(x - 1, y, bone); sew(x + 1, y, bone); sew(x, y, gold);
        }
      } else {
        for (let dx = 4; dx <= 16; dx += 2) {
          const dy = dx % 4 === 0 ? 0 : 1;
          sew(29 - dx, y + dy, dx % 4 === 0 ? gold : copper);
          sew(29 + dx, y + dy, dx % 4 === 0 ? gold : copper);
        }
        sew(29, y, bone);
      }
    }
  }

  // ── 4. Pointed Apron, Hem Binding & Fringe (y = 272..309) ────────────────
  function drawApronAndFringe() {
    const slope = choose([0.68, 0.76, 0.8]);
    const hemY = (x) => 272 + Math.floor((28 - Math.abs(x - 29)) * slope);

    const hemStyle = choose(['doubleGold', 'braidHem', 'beadedHem', 'notchedHem']);
    const fringeStyle = choose([
      'beadedThreads', 'twistedTassels', 'macrameNet', 'scallopedLoops',
      'steppedBells', 'chevronFringe', 'knottedClusters',
    ]);
    const apronMotif = choose(['diamond', 'doubleDiamond', 'miniCross', 'miniStar', 'tripleGems', 'chevronV']);

    if (fringeStyle === 'beadedThreads') {
      for (let x = 1; x <= 29; x += 2) {
        const want = choose([8, 10, 11, 12]);
        for (const u of (x === 29 ? [29] : [x, 58 - x])) {
          const hy = hemY(u);
          const drop = Math.min(want, Math.max(3, 309 - (hy + 3)));
          sew(u, hy + 3, u % 4 === 1 ? shade : copper, 1, drop);
          sew(u, hy + 3 + drop, gold);
        }
      }
    } else if (fringeStyle === 'twistedTassels') {
      for (const base of [3, 9, 15, 21, 29]) {
        const xs = base === 29 ? [29] : [base, 58 - base];
        for (const cx of xs) {
          const hy = hemY(cx);
          const avail = Math.max(4, 309 - (hy + 3));
          const len = Math.min(base === 29 ? 12 : 10, avail);
          sew(cx, hy + 2, gold, 1, 2);
          sew(cx - 1, hy + 4, gold, 3, 1);
          sew(cx - 1, hy + 5, copper, 1, Math.max(1, len - 3));
          sew(cx, hy + 5, bone, 1, Math.max(1, len - 2));
          sew(cx + 1, hy + 5, copper, 1, Math.max(1, len - 3));
          sew(cx, hy + 3 + len, gold);
          sew(cx - 1, hy + 2 + len, shade);
          sew(cx + 1, hy + 2 + len, shade);
        }
      }
    } else if (fringeStyle === 'macrameNet') {
      for (let x = 1; x <= 57; x++) {
        const hy = hemY(x);
        const phase = Math.abs((x - 29) % 6);
        const d1 = phase <= 3 ? phase : 6 - phase;
        const d2 = 3 - d1;
        if (hy + 3 + d1 <= 308) sew(x, hy + 3 + d1, copper);
        if (hy + 3 + d2 <= 308) sew(x, hy + 3 + d2, bone);
        if (phase === 0) {
          const ny = Math.min(306, hy + 6);
          sew(x, ny, gold);
          const tail = Math.min(5, Math.max(1, 309 - ny - 1));
          sew(x, ny + 1, shade, 1, tail);
          sew(x, ny + 1 + tail, gold);
        }
      }
    } else if (fringeStyle === 'scallopedLoops') {
      for (const seg of [1, 7, 13, 19]) {
        for (const start of [seg, 58 - seg - 6]) {
          for (let k = 0; k <= 6; k++) {
            const x = start + k;
            const hy = hemY(x);
            const sag = [0, 2, 4, 5, 4, 2, 0][k];
            const py = Math.min(307, hy + 2 + sag);
            sew(x, py, k === 3 ? gold : (k % 2 ? copper : bone));
            if (k === 3 && py + 2 <= 309) {
              sew(x, py + 1, shade);
              sew(x, py + 2, gold);
            }
          }
        }
      }
      // Symmetric 8px apex arch spanning x = 25..33
      for (let k = 0; k <= 8; k++) {
        const x = 25 + k;
        const hy = hemY(x);
        const sag = [0, 2, 4, 5, 6, 5, 4, 2, 0][k];
        const py = Math.min(306, hy + 2 + sag);
        sew(x, py, k === 4 ? gold : (k % 2 ? copper : bone));
        if (k === 4 && py + 3 <= 309) {
          sew(x, py + 1, bone, 1, 2);
          sew(x, py + 3, gold);
        }
      }
    } else if (fringeStyle === 'steppedBells') {
      for (let x = 1; x <= 29; x += 2) {
        const isLong = ((x - 1) >> 1) % 2 === 0;
        for (const u of (x === 29 ? [29] : [x, 58 - x])) {
          const hy = hemY(u);
          const drop = Math.min(isLong ? 12 : 6, Math.max(3, 309 - (hy + 3)));
          sew(u, hy + 3, isLong ? copper : shade, 1, drop);
          if (isLong && drop >= 6) sew(u, hy + 3 + (drop >> 1), gold);
          sew(u, hy + 3 + drop, isLong ? bone : gold);
        }
      }
    } else if (fringeStyle === 'chevronFringe') {
      for (let x = 1; x <= 29; x += 2) {
        const wave = Math.round(3 * Math.sin(((x - 1) / 28) * Math.PI * 3));
        for (const u of (x === 29 ? [29] : [x, 58 - x])) {
          const hy = hemY(u);
          const drop = Math.min(9 + wave, Math.max(4, 309 - (hy + 3)));
          sew(u, hy + 3, ((x - 1) % 6 === 0) ? bone : copper, 1, drop);
          sew(u, hy + 3 + drop, ((x - 1) % 4 === 0) ? gold : bone);
        }
      }
    } else {
      for (let x = 2; x <= 26; x += 4) {
        for (const cx of [x, 58 - x]) {
          const hy = hemY(cx);
          const avail = Math.max(5, 309 - (hy + 3));
          const kY = hy + 2 + Math.min(4, avail >> 1);
          sew(cx - 1, hy + 2, copper, 1, kY - (hy + 2));
          sew(cx + 1, hy + 2, copper, 1, kY - (hy + 2));
          sew(cx, kY, gold);
          const tail = Math.min(5, Math.max(1, 309 - kY - 2));
          sew(cx - 1, kY + 1, bone, 1, tail);
          sew(cx + 1, kY + 1, shade, 1, tail);
          sew(cx - 1, kY + 1 + tail, gold);
          sew(cx + 1, kY + 1 + tail, gold);
        }
      }
      const ay = hemY(29);
      const ad = Math.min(11, 309 - (ay + 3));
      sew(29, ay + 3, bone, 1, ad);
      sew(29, ay + 3 + ad, gold);
    }

    // Hem binding along the V-edge
    for (let x = 1; x <= 57; x++) {
      const hy = hemY(x);
      if (hemStyle === 'doubleGold') {
        sew(x, hy, gold, 1, 2);
      } else if (hemStyle === 'braidHem') {
        sew(x, hy, x % 2 ? bone : gold);
        sew(x, hy + 1, x % 2 ? copper : shade);
      } else if (hemStyle === 'beadedHem') {
        sew(x, hy, copper);
        sew(x, hy + 1, x % 3 === 0 ? gold : bone);
      } else {
        sew(x, hy, gold);
        sew(x, hy + 1, x % 2 ? copper : gold);
        if (x % 4 === 1) sew(x, hy - 1, bone);
      }
    }

    // Apron emblem nestled above the V-hem
    if (apronMotif === 'diamond') {
      diamond(278, 6, gold);
    } else if (apronMotif === 'doubleDiamond') {
      diamond(278, 6, copper);
      diamond(278, 3, gold);
      sew(29, 278, bone);
    } else if (apronMotif === 'miniCross') {
      crosslet(29, 278, 5, bone, gold);
      for (const sx of [-1, 1]) for (const sy of [-1, 1]) sew(29 + sx * 2, 278 + sy * 2, copper);
    } else if (apronMotif === 'miniStar') {
      crosslet(29, 278, 5, gold, bone);
      for (let i = -3; i <= 3; i++) { sew(29 + i, 278 + i, copper); sew(29 + i, 278 - i, copper); }
      sew(29, 278, bone);
    } else if (apronMotif === 'tripleGems') {
      diamond(278, 4, gold);
      sew(29, 278, bone);
      for (const cx of [19, 39]) crosslet(cx, 276, 2, copper, gold);
    } else {
      for (let dx = -12; dx <= 12; dx++) {
        const y = 274 + Math.floor((12 - Math.abs(dx)) * 0.7);
        sew(29 + dx, y, Math.abs(dx) % 3 === 0 ? gold : bone);
        sew(29 + dx, y - 2, shade);
      }
      crosslet(29, 276, 2, gold, bone);
    }
  }

  // Draw procedural periphery first
  drawRails();
  drawLozenge(25, outerCfg);
  drawLozenge(72, innerCfg);
  drawLozenge(206, innerCfg);
  drawLozenge(251, outerCfg);
  drawDividers();
  drawApronAndFringe();

  // The sacred centre stays fixed across all seeds.
  sew(28, 105, gold, 3, 39); sew(29, 105, bone, 1, 39);
  sew(14, 120, bone, 31, 3); sew(22, 113, bone, 15, 2);
  for (let i = -6; i <= 6; i++) sew(29 + i, 132 + Math.floor(i / 3), bone, 1, 2);
  for (const side of [-1, 1]) line(29 + side * 17, 126, 29 + side * 12, 151, copper);
  sew(12, 123, bone, 1, 5); sew(11, 125, bone, 3, 2); sew(45, 124, copper, 3, 3);
  for (let i = 0; i < 3; i++) sew(25 - i * 5, 144 + i * 4, bone, 9 + i * 10, 2);

  for (const [x, y, i] of [
    [11, 105, 0], [16, 105, 1], [39, 105, 2], [44, 105, 1],
    [12, 131, 3], [17, 131, 4], [39, 131, 5], [44, 131, 6],
  ]) {
    LETTERS[i].forEach((row, j) => {
      for (let k = 0; k < 3; k++) if (row & (4 >> k)) sew(x + k, y + j, bone);
    });
  }

  for (const sign of [-1, 1]) {
    for (let offset = 0; offset < 2; offset++) line(29 - sign * 12, 168 + offset, 29 + sign * 12, 179 + offset, bone);
    for (const y of [168, 179]) {
      sew(29 + sign * 13 - 1, y - 1, bone, 3, 2);
      sew(29 + sign * 12 - 1, y + 1, bone, 3, 2);
    }
  }
  SKULL.forEach((row, j) => [...row].forEach((v, i) => { if (v === '#') sew(21 + i, 155 + j); }));
}
