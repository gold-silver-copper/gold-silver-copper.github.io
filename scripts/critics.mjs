// Automatic Embroidery Critics for Great Schema motifs & MAP-Elites QD search.
// Scores coverage, balance, symmetry, stitch length, density, bounds, Great Schema
// metal restraint, and Tajima .dst machine-file round-trip validity.

import { encodeDST, decodeDST } from '../dst.js';

const GW = 100, GH = 150; // 4px grid over 400x600 hoop
const DW = 50, DH = 75;   // 8px density grid

export function evaluateTape(tape, { label = 'MOTIF', checkDST = true } = {}) {
  const reasons = [];
  let threaded = 0, jumps = 0, metalCount = 0;
  let maxLen = 0, sumLen = 0, micro = 0;
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  let sumX = 0, sumY = 0, sumW = 0;
  let orientH = 0, orientV = 0;

  const grid = new Uint8Array(GW * GH);
  const dens = new Uint16Array(DW * DH);

  const stamp = (x, y) => {
    const gx = Math.floor(x * 0.25), gy = Math.floor(y * 0.25);
    if (gx >= 0 && gx < GW && gy >= 0 && gy < GH) grid[gy * GW + gx] = 1;
    const dx = Math.floor(x * 0.125), dy = Math.floor(y * 0.125);
    if (dx >= 0 && dx < DW && dy >= 0 && dy < DH) dens[dy * DW + dx]++;
  };

  for (let i = 0; i < tape.length; i++) {
    const s = tape[i];
    const [x0, y0] = s.from, [x1, y1] = s.to;
    if (!Number.isFinite(x0) || !Number.isFinite(y0) || !Number.isFinite(x1) || !Number.isFinite(y1) || !Number.isFinite(s.width)) {
      return { pass: false, score: 0, reasons: ['non-finite'], metrics: {} };
    }
    if (s.width <= 0) { jumps++; continue; }
    threaded++;
    if (s.style >= 2) metalCount++;
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.hypot(dx, dy);
    if (len > maxLen) maxLen = len;
    sumLen += len;
    if (len < 0.5) micro++;
    orientH += Math.abs(dx);
    orientV += Math.abs(dy);

    if (x0 < minX) minX = x0; if (x0 > maxX) maxX = x0;
    if (x1 < minX) minX = x1; if (x1 > maxX) maxX = x1;
    if (y0 < minY) minY = y0; if (y0 > maxY) maxY = y0;
    if (y1 < minY) minY = y1; if (y1 > maxY) maxY = y1;

    const mx = 0.5 * (x0 + x1), my = 0.5 * (y0 + y1);
    const w = Math.max(1, len);
    sumX += mx * w; sumY += my * w; sumW += w;

    const steps = Math.max(1, Math.ceil(len / 3));
    for (let k = 0; k <= steps; k++) {
      const t = k / steps;
      stamp(x0 + dx * t, y0 + dy * t);
    }
  }

  if (threaded < 250) reasons.push(`too-sparse(${threaded})`);
  if (threaded > 9500) reasons.push(`too-many-stitches(${threaded})`);
  if (maxLen > 36.2) reasons.push(`long-float(${maxLen.toFixed(1)})`);
  if (minX < 28 || maxX > 372 || minY < 28 || maxY > 572) {
    reasons.push(`oob(${minX.toFixed(0)}..${maxX.toFixed(0)},${minY.toFixed(0)}..${maxY.toFixed(0)})`);
  }

  // Coverage inside interior box [40..360] x [40..560] -> grid [10..90] x [10..140]
  let covered = 0, boxCells = 0;
  let symMatch = 0, symUnion = 0;
  let rotMatch = 0, rotUnion = 0;
  for (let gy = 10; gy < 140; gy++) {
    const ry = 149 - gy;
    for (let gx = 10; gx < 90; gx++) {
      boxCells++;
      const a = grid[gy * GW + gx];
      if (a) covered++;
      const b = grid[gy * GW + (99 - gx)];
      if (a || b) { symUnion++; if (a && b) symMatch++; }
      const c = grid[ry * GW + (99 - gx)];
      if (a || c) { rotUnion++; if (a && c) rotMatch++; }
    }
  }
  const coverage = covered / boxCells;
  const biSym = symUnion ? symMatch / symUnion : 0;
  const rotSym = rotUnion ? rotMatch / rotUnion : 0;
  const sym = Math.max(biSym, rotSym);

  if (coverage < 0.14) reasons.push(`low-coverage(${coverage.toFixed(3)})`);
  if (coverage > 0.62) reasons.push(`over-coverage(${coverage.toFixed(3)})`);
  if (sym < 0.72) reasons.push(`low-symmetry(${sym.toFixed(2)})`);

  // Center of mass balance
  const comX = sumW ? sumX / sumW : 200;
  const comY = sumW ? sumY / sumW : 300;
  const offX = Math.abs(comX - 200), offY = Math.abs(comY - 300);
  if (offX > 26 || offY > 46) reasons.push(`unbalanced(${offX.toFixed(1)},${offY.toFixed(1)})`);

  // Density (99th percentile & hard cap on occupied cells)
  const occ = [];
  let maxDens = 0;
  for (let i = 0; i < dens.length; i++) {
    if (dens[i] > 0) {
      occ.push(dens[i]);
      if (dens[i] > maxDens) maxDens = dens[i];
    }
  }
  occ.sort((a, b) => a - b);
  const p99Dens = occ.length ? occ[Math.floor(occ.length * 0.99)] : 0;
  if (p99Dens > 55 || maxDens > 120) reasons.push(`over-dense(p99=${p99Dens},max=${maxDens})`);

  // Great Schema metal restraint
  const metalFrac = threaded ? metalCount / threaded : 0;
  if (metalFrac < 0.01) reasons.push(`no-metal(${metalFrac.toFixed(3)})`);
  if (metalFrac > 0.25) reasons.push(`gaudy-metal(${metalFrac.toFixed(3)})`);

  // Orientation anisotropy (0 = horizontal, 0.5 = isotropic, 1 = vertical)
  const anisotropy = (orientH + orientV) > 0 ? orientV / (orientH + orientV) : 0.5;

  // DST round-trip machine-sewability check
  let dstBytes = 0;
  if (checkDST && reasons.length === 0) {
    try {
      const buf = encodeDST(tape, label);
      const dec = decodeDST(buf);
      dstBytes = buf.length;
      if (!dec.eof || dec.header.stitches !== dec.records || dec.header.colors !== dec.colors) {
        reasons.push('dst-header-mismatch');
      }
      if (Math.abs(dec.bounds.maxX) > 500 || Math.abs(dec.bounds.minX) > 500 ||
          Math.abs(dec.bounds.maxY) > 750 || Math.abs(dec.bounds.minY) > 750) {
        reasons.push('dst-hoop-overflow');
      }
    } catch (e) {
      reasons.push(`dst-error(${e.message})`);
    }
  }

  // Composite aesthetic quality score in [0, 1]
  const spanX = Math.max(0, maxX - minX), spanY = Math.max(0, maxY - minY);
  const covScore = Math.exp(-(((coverage - 0.33) / 0.16) ** 2));
  const balScore = Math.max(0, 1 - offX / 30) * Math.max(0, 1 - offY / 50);
  const symScore = Math.max(0, (sym - 0.65) / 0.35);
  const frameScore = Math.min(1, spanX / 240) * Math.min(1, spanY / 360);
  const metalScore = Math.exp(-(((metalFrac - 0.08) / 0.09) ** 2));
  const densScore = Math.max(0, 1 - Math.max(0, p99Dens - 18) / 40);
  const score = 0.25 * covScore + 0.20 * symScore + 0.15 * balScore + 0.20 * frameScore + 0.10 * metalScore + 0.10 * densScore;

  return {
    pass: reasons.length === 0,
    score,
    reasons,
    metrics: {
      threaded, jumps, maxLen, meanLen: threaded ? sumLen / threaded : 0,
      coverage, biSym, rotSym, sym, comX, comY, spanX, spanY,
      p99Dens, maxDens, metalFrac, anisotropy, dstBytes,
    },
  };
}

// Verify the critic suite against 8 deliberately planted bad motifs.
export function verifyCriticsSelfTest() {
  const mk = (from, to, width = 3.5, style = 0) => ({ from, to, width, silk: 0.95, style, beats: 1 });
  const cases = [
    ['empty', [mk([190, 300], [210, 300])], 'too-sparse'],
    ['solid-blob', (() => {
      const t = [];
      for (let y = 50; y <= 550; y += 3) for (let x = 50; x < 350; x += 25) t.push(mk([x, y], [x + 25, y], 3.7, 0));
      for (let i = 0; i < 60; i++) t.push(mk([180, 280 + i], [220, 280 + i], 3.5, 3));
      return t;
    })(), 'over-coverage'],
    ['off-center', (() => {
      const t = [];
      for (let y = 120; y <= 480; y += 3) t.push(mk([260, y], [340, y], 3.5, y % 30 === 0 ? 3 : 0));
      return t;
    })(), 'unbalanced'],
    ['asymmetric', (() => {
      const t = [];
      for (let y = 100; y <= 500; y += 3) {
        t.push(mk([80, y], [190, y], 3.5, y % 30 === 0 ? 3 : 0));
        if (y > 260 && y < 340) t.push(mk([210, y], [320, y], 3.5, 0));
      }
      return t;
    })(), 'low-symmetry'],
    ['oob-clipped', (() => {
      const t = [];
      for (let y = 100; y <= 500; y += 3) t.push(mk([5, y], [395, y], 3.5, y % 30 === 0 ? 3 : 0));
      return t;
    })(), 'oob'],
    ['long-float', (() => {
      const t = [];
      for (let y = 100; y <= 500; y += 4) t.push(mk([120, y], [280, y], 3.5, y % 40 === 0 ? 3 : 0));
      return t;
    })(), 'long-float'],
    ['gaudy-all-gold', (() => {
      const t = [];
      for (let y = 100; y <= 500; y += 3) for (let x = 100; x < 300; x += 20) t.push(mk([x, y], [x + 20, y], 3.5, 3));
      return t;
    })(), 'gaudy-metal'],
    ['over-dense-clump', (() => {
      const t = [];
      for (let y = 120; y <= 480; y += 4) for (let x = 100; x < 300; x += 20) t.push(mk([x, y], [x + 20, y], 3.5, y % 40 === 0 ? 3 : 0));
      for (let k = 0; k < 200; k++) t.push(mk([198, 298], [202, 302], 3.5, 0));
      return t;
    })(), 'over-dense'],
  ];

  const report = [];
  for (const [name, tape, expected] of cases) {
    const res = evaluateTape(tape, { label: name, checkDST: false });
    const caught = !res.pass && res.reasons.some(r => r.startsWith(expected));
    report.push({ name, caught, reasons: res.reasons });
    if (!caught) {
      throw new Error(`Critic self-test FAILED on planted bad motif "${name}": expected "${expected}", got pass=${res.pass} reasons=${res.reasons}`);
    }
  }
  return report;
}
