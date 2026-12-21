// Canon-constrained Orthodox, Byzantine & Ruthenian vestment motif grammar.
// Each genome is a compact 10-int tuple [T, g0, g1, g2, g3, g4, g5, fill, thread, metal]
// interpreted cleanly onto a stitcher(dressing) tape in hoop coordinates (400x600, y up).

export const TRADITION_NAMES = [
  'Liturgical Cross',
  'Byzantine Roundel',
  'Tree of Life (Vazon)',
  'Ruthenian Geometric Star',
  'Sanctuary Vessel & Cupola',
  'Sacred Knotwork & Wheel',
  'Inscribed Liturgical Seal',
  'Celestial & Angelic Emblem',
  'Six-Winged Seraph Plumes',
  'Byzantine Girih Interlace',
  'Kokoshnik & Panikadilo',
  'Illuminated Vyaz Cartouche',
];

const TAU = 2 * Math.PI;
const CX = 200, CY = 300;

function punchArm(tools, x0, y0, ang, len, w, flare, finial, metal) {
  const { column, leaf, knot, bullionRing, couchedBar, pol } = tools;
  const ca = Math.cos(ang), sa = Math.sin(ang);
  const nx = -sa, ny = ca;
  const pt = (u, v) => [x0 + ca * u + nx * v, y0 + sa * u + ny * v];
  const tip = pt(len, 0);
  column([x0, y0], tip, w, flare, 0.96, 0);
  const tw = w + flare;
  const ms = metal ? 3 : 2;
  if (finial === 1) {
    // Potent cross-bar
    column(pt(len - tw * 0.4, -tw * 2.1), pt(len - tw * 0.4, tw * 2.1), Math.max(4.5, tw * 0.58), 0, 0.96, 0);
  } else if (finial === 2) {
    // Bottony trefoil pearls
    knot(...pt(len + tw * 0.65, 0), Math.max(4.2, tw * 0.65), 0);
    knot(...pt(len - tw * 0.25, tw * 1.15), Math.max(3.8, tw * 0.56), ms);
    knot(...pt(len - tw * 0.25, -tw * 1.15), Math.max(3.8, tw * 0.56), ms);
  } else if (finial === 3) {
    // Fleury trefoil leaves
    leaf(pt(len - 4, 0), pt(len + 26, 0), Math.max(5.5, tw * 0.65), 0.96, 0);
    leaf(pt(len - 8, 0), pt(len + 14, tw * 2.0), Math.max(4.5, tw * 0.5), 0.92, 0, 5);
    leaf(pt(len - 8, 0), pt(len + 14, -tw * 2.0), Math.max(4.5, tw * 0.5), 0.92, 0, -5);
  } else if (finial === 4) {
    // Pommy / pearl boss
    knot(...pt(len + 3, 0), Math.max(5.5, tw * 0.8), ms);
  } else if (finial === 5) {
    // Moline forked tips
    leaf(pt(len - 10, 0), pt(len + 18, tw * 1.9), Math.max(4.2, tw * 0.48), 0.95, 0, 6);
    leaf(pt(len - 10, 0), pt(len + 18, -tw * 1.9), Math.max(4.2, tw * 0.48), 0.95, 0, -6);
    knot(...pt(len - 2, 0), 4.0, ms);
  } else if (finial === 6) {
    // Crosslet bar inset
    column(pt(len - 22, -tw * 1.9), pt(len - 22, tw * 1.9), Math.max(4.5, tw * 0.52), 0, 0.94, 0);
    knot(...pt(len + 4, 0), 3.8, ms);
  } else if (finial === 7) {
    // Euphrosyne medallion bezel
    bullionRing(...tip, Math.max(11, tw * 1.15), ms);
    knot(...tip, 4.6, ms);
  } else if (finial === 0 && metal) {
    // Subtle gilt bar accent near tip
    couchedBar(pt(len - 8, -tw * 0.8), pt(len - 8, tw * 0.8), 2.4, 0, ms, false);
  }
  return tip;
}

// ── Tradition 0: Heraldic & Liturgical Crosses ──────────────────────────────
function grammarCross(g, tools) {
  const [prop, armWIdx, flareIdx, finial, center, base, surround, metal] = [g[1], g[2], g[3], g[4], g[5], g[6], g[1] ^ g[5], g[9]];
  const { samples, column, ribbon, leaf, knot, ring, braidRing, bullionRing, splitStitch, chainStitch, couchedBar, rosette, pol, arc, sewText } = tools;
  const w = [8.5, 11.0, 13.5][armWIdx % 3];
  const flare = [-2.0, 0.0, 5.2][flareIdx % 3];
  const ms = metal ? 3 : 2;
  const equal = prop === 0 || prop === 4;
  const cy = equal ? 300 : (prop === 1 ? 336 : 352);
  const side = equal ? 106 : 96;
  const up = equal ? 106 : 112;
  const down = equal ? 106 : (base > 0 ? 156 : 186);

  // Surround behind cross
  const sur = (g[6] + g[2]) % 6;
  if (sur === 1) {
    braidRing(CX, cy, Math.min(134, side + 26), 2);
  } else if (sur === 2) {
    ring(CX, cy, Math.min(134, side + 24), false, 2);
    for (let i = 0; i < 12; i++) knot(...pol(Math.min(144, side + 32), i * TAU / 12, CX, cy), 3.8, i % 2 ? 0 : ms);
  } else if (sur === 3) {
    // Radiant siyanie glory between arms
    for (let i = 0; i < 4; i++) {
      const a = Math.PI / 4 + i * Math.PI / 2;
      for (const da of [-0.18, 0, 0.18]) {
        const r1 = da === 0 ? 94 : 74;
        splitStitch(samples(7, t => pol(24 + (r1 - 24) * t, a + da, CX, cy)), 2.5, 0.9, da === 0 ? ms : 1);
      }
    }
  } else if (sur === 4) {
    // Four quarter crosslets (Jerusalem / Ocila)
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
      const qx = CX + sx * 64, qy = cy + sy * 64;
      column([qx - 18, qy], [qx + 18, qy], 3.8, 0, 0.9, 1);
      column([qx, qy - 18], [qx, qy + 18], 3.8, 0, 0.9, 1);
      knot(qx, qy, 3.6, ms);
    }
  } else if (sur === 5) {
    // Pointed mandorla or diamond bezel
    const rx = 128, ry = equal ? 138 : 196;
    const pts = samples(56, t => {
      const a = t * TAU;
      return [CX + rx * Math.cos(a) * Math.pow(Math.abs(Math.cos(a)), 0.12), Math.max(66, Math.min(534, cy + ry * Math.sin(a)))];
    });
    chainStitch(pts, 2.7, 0.9, 1);
  }

  // Main cross arms
  if (prop === 4) {
    // Saltire (St. Andrew)
    for (let i = 0; i < 4; i++) punchArm(tools, CX, cy, Math.PI / 4 + i * Math.PI / 2, 114, w, flare, finial, metal);
  } else {
    punchArm(tools, CX, cy, 0, side, w, flare, finial, metal);
    punchArm(tools, CX, cy, Math.PI, side, w, flare, finial, metal);
    punchArm(tools, CX, cy, Math.PI / 2, up, w, flare, finial, metal);
    punchArm(tools, CX, cy, -Math.PI / 2, down, w, flare, base > 0 ? 0 : finial, metal);
  }

  // Extra Orthodox transoms (Patriarchal / Three-barred / Golubets roof)
  if (prop === 2 || prop === 3 || prop === 5) {
    column([CX - 48, cy + 56], [CX + 48, cy + 56], Math.max(5.5, w * 0.68), 0, 0.96, 0);
  }
  if (prop === 3 || prop === 5) {
    column([CX - 42, cy - 82], [CX + 42, cy - 110], Math.max(5.5, w * 0.68), 0, 0.96, 0);
  }
  if (prop === 5) {
    // Northern roofed Golubets gable
    column([CX, cy + up + 24], [CX - 110, cy + up - 38], 8, 0, 0.95, 0);
    column([CX, cy + up + 24], [CX + 110, cy + up - 38], 8, 0, 0.95, 0);
    for (const sx of [-1, 1]) knot(CX + sx * 110, cy + up - 52, 5.2, ms);
    knot(CX, cy + up + 30, 5.5, ms);
  }

  // Base
  const foot = cy - down;
  if (!equal && base === 1) {
    // Golgotha 3-step pedestal
    column([CX - 48, foot - 6], [CX + 48, foot - 6], 9, 0, 0.95, 0);
    column([CX - 82, foot - 26], [CX + 82, foot - 26], 9, 0, 0.94, 0);
    column([CX - 116, foot - 46], [CX + 116, foot - 46], 9, 0, 0.92, 0);
    knot(CX, foot - 26, 4.8, ms);
  } else if (!equal && base === 2) {
    // Tsata crescent cradling the cross
    ribbon(arc(CX, foot + 56, 68, Math.PI * 1.12, Math.PI * 1.88, 36), t => 3 + 9 * Math.sin(Math.PI * t), 0.96, 0);
    knot(CX, foot - 14, 5.2, ms);
  } else if (!equal && base === 3) {
    // Khachkar paired vine volutes springing from foot
    for (const q of [-1, 1]) {
      const cx = CX + q * 54, vy = foot + 12;
      ribbon(samples(48, t => {
        const r = 48 * (1 - 0.82 * t), a = (q > 0 ? Math.PI : 0) - q * t * 2.9 * Math.PI;
        return [cx + r * Math.cos(a), vy + r * Math.sin(a)];
      }), t => 6.2 - 3.0 * t, 0.94, 0);
      knot(cx, vy, 4.5, ms);
    }
    rosette(CX, foot + 4, 15, 6, 0, ms);
  } else if (!equal && base === 4) {
    // Anchor fluke arc
    ribbon(arc(CX, foot + 72, 74, Math.PI * 1.15, Math.PI * 1.85, 34), 6.2, 0.95, 0);
    for (const q of [-1, 1]) leaf([CX + q * 64, foot + 36], [CX + q * 84, foot + 68], 7, 0.96, 0);
    knot(CX, foot - 2, 5.4, ms);
  } else if (!equal && base === 5) {
    // Flowering calyx with flanking leaves
    for (const q of [-1, 1]) {
      leaf([CX, foot + 12], [CX + q * 78, foot + 56], 11, 0.95, 0, q * 12);
      leaf([CX, foot + 4], [CX + q * 62, foot - 26], 9, 0.92, 0, -q * 8);
      knot(CX + q * 84, foot + 58, 4.2, ms);
    }
    couchedBar([CX - 34, foot + 8], [CX + 34, foot + 8], 5, 0, ms, false);
  }

  // Center boss
  if (center === 1) { bullionRing(CX, cy, 20, ms); knot(CX, cy, 6.5, ms); }
  else if (center === 2) { rosette(CX, cy, 22, 8, Math.PI / 8, ms); }
  else if (center === 3) {
    chainStitch([[CX, cy + 28], [CX + 28, cy], [CX, cy - 28], [CX - 28, cy], [CX, cy + 28]], 2.8, 0.94, ms);
    knot(CX, cy, 6, ms);
  } else if (center === 4) {
    braidRing(CX, cy, 24, 2);
    knot(CX, cy, 5.5, ms);
  } else {
    knot(CX, cy, 6.8, ms);
  }

  // Optional Slavonic tetragram in quarters when surround leaves clean room
  if (sur === 0 && prop !== 4) {
    const sets = [['ІС', 'ХС', 'НИ', 'КА'], ['Ф', 'Х', 'Ф', 'П'], ['ЦРЬ', 'СЛВЫ', 'А', 'Ѡ']];
    const [a1, a2, a3, a4] = sets[(g[3] + g[4]) % sets.length];
    sewText(a1, CX - 64, cy + 56, 26, 70, 0, 1.25);
    sewText(a2, CX + 64, cy + 56, 26, 70, 0, 1.25);
    sewText(a3, CX - 64, cy - 56, 26, 70, 0, 1.25);
    sewText(a4, CX + 64, cy - 56, 26, 70, 0, 1.25);
  }
}

// ── Tradition 1: Byzantine Medallions & Interlace Roundels ──────────────────
function grammarRoundel(g, tools) {
  const [symIdx, ringStyle, innerMotif, petalStyle, crownStyle, detailIdx, metal] = [g[1], g[2], g[3], g[4], g[5], g[6], g[9]];
  const { samples, column, ribbon, leaf, oval, disc, knot, ring, braidRing, bullionRing, splitStitch, chainStitch, rosette, pol, arc } = tools;
  const sym = [4, 6, 8, 12][symIdx % 4];
  const R = 104 + (detailIdx % 3) * 11;
  const ms = metal ? 3 : 2;

  // Outer bezel ring
  if (ringStyle === 0) {
    ribbon(arc(CX, CY, R + 8, 0, TAU, 72), 5.2, 0.95, 0);
    braidRing(CX, CY, R + 22, 2);
  } else if (ringStyle === 1) {
    // Guilloche wave bezel
    const n = sym === 12 ? 8 : sym;
    const strand = (k, a0, a1, m) => samples(m, t => {
      const a = a0 + (a1 - a0) * t;
      return pol(R + 4 + 14 * Math.sin(n * a + k * Math.PI), a, CX, CY);
    });
    ribbon(strand(0, 0, TAU, 16 * n), 5.0, 0.96, 0);
    ribbon(strand(1, 0, TAU, 16 * n), 5.0, 0.90, 0);
    for (let j = 0; j < 2 * n; j += 2) ribbon(strand(0, (j - 0.3) * Math.PI / n, (j + 0.3) * Math.PI / n, 8), 5.0, 0.96, 0);
    for (let j = 0; j < 2 * n; j++) knot(...pol(R + 4, (j + 0.5) * Math.PI / n, CX, CY), 4.6, j % 2 ? 0 : ms);
  } else if (ringStyle === 2) {
    // Scalloped arcade bezel
    ribbon(arc(CX, CY, R + 16, 0, TAU, 72), 4.2, 0.94, 0);
    for (let i = 0; i < sym; i++) {
      const a = i * TAU / sym;
      leaf(pol(R + 12, a, CX, CY), pol(R + 12, a + TAU / sym, CX, CY), 8.5, 0.9, 1, 10);
      knot(...pol(R + 24, a + Math.PI / sym, CX, CY), 4.4, i % 2 ? 0 : ms);
    }
  } else {
    ring(CX, CY, R + 18, false, 2);
    ribbon(arc(CX, CY, R + 4, 0, TAU, 68), 4.8, 0.95, 0);
    for (let i = 0; i < sym * 2; i++) knot(...pol(R + 18, i * Math.PI / sym, CX, CY), 3.8, i % 2 ? 0 : ms);
  }

  // Radial petals / spokes
  const rInner = 24;
  for (let i = 0; i < sym; i++) {
    const a = Math.PI / 2 + i * TAU / sym;
    if (petalStyle === 0) {
      leaf(pol(rInner, a, CX, CY), pol(R - 4, a, CX, CY), Math.max(7, 26 - sym * 1.4), 0.96, 0);
    } else if (petalStyle === 1) {
      // Curved turning blades
      ribbon(samples(28, t => pol(rInner + (R - rInner - 4) * t, a - 0.65 * t * t, CX, CY)),
        t => 2.5 + Math.max(6, 18 - sym * 0.9) * Math.sin(Math.PI * t), 0.96, 0);
    } else if (petalStyle === 2) {
      // Flared lancets with central split-stitch rib
      leaf(pol(rInner, a, CX, CY), pol(R - 6, a, CX, CY), Math.max(7.5, 24 - sym * 1.3), 0.96, 0);
      splitStitch(samples(6, t => pol(rInner + 6 + (R - rInner - 20) * t, a, CX, CY)), 2.2, 0.9, i % 2 ? 1 : ms);
    } else {
      // Paired forked chevron petals
      leaf(pol(rInner, a, CX, CY), pol(R - 14, a + 0.14, CX, CY), 7.5, 0.94, 0, 5);
      leaf(pol(rInner, a, CX, CY), pol(R - 14, a - 0.14, CX, CY), 7.5, 0.94, 0, -5);
    }
    knot(...pol(R * 0.68, a + Math.PI / sym, CX, CY), 4.4, i % 2 ? 0 : ms);
  }

  // Inner heart motif
  if (innerMotif === 0) {
    rosette(CX, CY, 34, Math.min(8, sym), 0, ms);
    bullionRing(CX, CY, 13, ms);
  } else if (innerMotif === 1) {
    column([CX - 38, CY], [CX + 38, CY], 7, 0, 0.96, 0);
    column([CX, CY - 38], [CX, CY + 38], 7, 0, 0.96, 0);
    bullionRing(CX, CY, 14, ms);
  } else if (innerMotif === 2) {
    disc(CX, CY, 22, 0.96, 0);
    bullionRing(CX, CY, 16, ms);
    knot(CX, CY, 6, ms);
  } else {
    braidRing(CX, CY, 32, 2);
    rosette(CX, CY, 22, 6, Math.PI / 6, ms);
  }

  // Crown & foot ornaments filling the 400x600 vertical composition
  for (const v of [-1, 1]) {
    const y = CY + v * 194;
    if (crownStyle === 0) {
      // Three-petal fleuron
      leaf([CX, y - v * 20], [CX, y + v * 40], 11, 0.96, 0);
      for (const q of [-1, 1]) {
        leaf([CX, y - v * 16], [CX + q * 54, y + v * 18], 8.5, 0.94, 0, q * 8);
        knot(CX + q * 64, y + v * 20, 4.2, 0);
        knot(CX + q * 102, y - v * 8, 3.8, ms);
      }
      knot(CX, y - v * 18, 5.2, ms);
    } else if (crownStyle === 1) {
      // Looped lemniscate knot
      ribbon(samples(48, t => {
        const a = TAU * t;
        return [CX + 56 * Math.sin(a), y + 24 * Math.sin(2 * a)];
      }), 4.6, 0.95, 0);
      for (const q of [-1, 1]) { knot(CX + q * 28, y, 4.4, ms); knot(CX + q * 88, y - v * 10, 4.0, 0); }
    } else if (crownStyle === 2) {
      // Lesser sun rosettes above and below
      for (let i = 0; i < 6; i++) leaf([CX, y], pol(34, Math.PI / 2 + i * TAU / 6, CX, y), 7.5, 0.95, 0);
      knot(CX, y, 4.8, ms);
      for (const q of [-1, 1]) {
        rosette(CX + q * 88, y - v * 12, 20, 6, 0, ms);
        knot(CX + q * 46, y + v * 14, 3.6, 0);
      }
    } else {
      // Paired arched crescents + central pearl cross
      ribbon(arc(CX, y - v * 28, 62, v > 0 ? 0.25 * Math.PI : 1.25 * Math.PI, v > 0 ? 0.75 * Math.PI : 1.75 * Math.PI, 28), 5.2, 0.95, 0);
      column([CX - 22, y + v * 6], [CX + 22, y + v * 6], 4.5, 0, 0.95, 0);
      column([CX, y - v * 16], [CX, y + v * 28], 4.5, 0, 0.95, 0);
      knot(CX, y + v * 6, 4.5, ms);
    }
  }
}

// ── Tradition 2: Tree of Life & Botanical Scrolls (Vazon / Kalyna) ──────────
function grammarVazon(g, tools) {
  const [vessel, tiersIdx, branchStyle, foliage, crown, flanks, metal] = [g[1], g[2], g[3], g[4], g[5], g[6], g[9]];
  const { samples, column, ribbon, leaf, oval, disc, knot, couchedBar, chainStitch, splitStitch, rosette, pol, arc } = tools;
  const tiers = 2 + (tiersIdx % 3); // 2, 3, or 4 tiers
  const ms = metal ? 3 : 2;

  // Base vessel / mound / calyx (y in 68..166)
  if (vessel === 0) {
    // Classic Ruthenian Vazon urn
    ribbon(samples(28, t => [CX, 74 + 88 * t]), t => 22 + 30 * Math.sin(Math.PI * Math.pow(t, 0.7)), 0.96, 0);
    couchedBar([CX - 40, 162], [CX + 40, 162], 6.0, 0, ms, false);
    couchedBar([CX - 46, 76], [CX + 46, 76], 6.0, 0, ms, false);
    for (const q of [-1, 1]) {
      ribbon(arc(CX + q * 48, 122, 24, 28, q > 0 ? -1.2 : Math.PI - 1.2, q > 0 ? 1.2 : Math.PI + 1.2, 20), 4.6, 0.94, 0);
    }
  } else if (vessel === 1) {
    // Stepped earth mound with root volutes
    column([CX - 86, 82], [CX + 86, 82], 10, 0, 0.94, 0);
    column([CX - 54, 108], [CX + 54, 108], 10, 0, 0.96, 0);
    for (const q of [-1, 1]) {
      leaf([CX, 118], [CX + q * 78, 148], 10, 0.94, 0, q * 10);
      knot(CX + q * 88, 148, 4.4, ms);
    }
    rosette(CX, 108, 16, 6, 0, ms);
  } else if (vessel === 2) {
    // Twin root volutes + couched calyx
    for (const q of [-1, 1]) {
      const cx = CX + q * 58, cy = 114;
      ribbon(samples(48, t => {
        const r = 46 * (1 - 0.82 * t), a = (0.75 - 2.9 * t) * Math.PI;
        return [cx + q * r * Math.cos(a), cy + r * Math.sin(a)];
      }), t => 6.8 - 3.2 * t, 0.96, 0);
      knot(cx, cy, 4.8, ms);
    }
    couchedBar([CX - 44, 154], [CX + 44, 154], 6.5, 0, ms, true);
  } else {
    // Chalice lotus calyx
    ribbon([[CX - 56, 78], [CX + 56, 78]], 6.5, 0.94, 0);
    column([CX, 82], [CX, 146], 9, 0, 0.96, 0);
    for (const q of [-1, 1]) {
      leaf([CX, 134], [CX + q * 66, 178], 13, 0.96, 0, -q * 12);
    }
    knot(CX, 114, 6.2, ms);
  }

  // Central trunk
  const trunkTop = 446;
  column([CX, 158], [CX, trunkTop], 7.5, -2.5, 0.96, 0);
  splitStitch(samples(16, t => [CX, 170 + (trunkTop - 180) * t]), 2.4, 0.9, ms);

  // Branching tiers
  for (let ti = 0; ti < tiers; ti++) {
    const f = (ti + 0.5) / tiers;
    const y0 = 178 + f * 246;
    const span = 124 - Math.abs(f - 0.45) * 56;
    for (const q of [-1, 1]) {
      if (branchStyle === 0) {
        // Sweeping S-scroll boughs
        const spine = samples(24, t => [
          CX + q * span * t,
          y0 + 26 * Math.sin(Math.PI * t) + 22 * t,
        ]);
        ribbon(spine, t => 6.2 - 2.5 * t, 0.95, 0);
      } else if (branchStyle === 1) {
        // Ascending curved boughs
        const spine = samples(22, t => [
          CX + q * span * Math.pow(t, 0.85),
          y0 + 48 * t * t,
        ]);
        ribbon(spine, t => 6.0 - 2.2 * t, 0.95, 0);
      } else if (branchStyle === 2) {
        // Curling ram-horn volute boughs
        const cx = CX + q * (span * 0.72), cy = y0 + 22;
        ribbon(samples(38, t => {
          const r = 38 * (1 - 0.78 * t), a = (q > 0 ? Math.PI : 0) - q * t * 2.5 * Math.PI;
          return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
        }), t => 6.0 - 2.4 * t, 0.95, 0);
        knot(cx, cy, 4.4, ms);
      } else {
        // Chain-stitched tendrils with broad leaves
        const spine = samples(14, t => [CX + q * span * t, y0 + 34 * Math.sin(Math.PI * 0.8 * t)]);
        chainStitch(spine, 2.7, 0.9, 1);
      }

      // Foliage at branch ends & midpoints
      const tipX = CX + q * span, tipY = y0 + 32;
      if (foliage === 0) {
        // Broad twin leaves + central blossom
        leaf([CX + q * span * 0.45, y0 + 18], [CX + q * (span * 0.82), y0 + 54], 11, 0.96, 0, q * 6);
        leaf([CX + q * span * 0.55, y0 + 14], [CX + q * (span * 0.96), y0 - 8], 9.5, 0.92, 0, -q * 6);
        rosette(tipX, tipY, 15, 6, 0, ms);
      } else if (foliage === 1) {
        // Kalyna (viburnum) berry clusters + triple leaves
        leaf([CX + q * span * 0.35, y0 + 14], [CX + q * (span * 0.85), y0 + 48], 10, 0.96, 0, q * 7);
        for (const [dx, dy] of [[0, 0], [10, 8], [-9, 9], [11, -8], [-8, -9], [0, 16]]) {
          knot(tipX - q * 8 + q * dx, tipY + dy, 4.5, (dx === 0 && dy === 0) ? ms : 0);
        }
      } else if (foliage === 2) {
        // Tulips / bell-flowers
        leaf([tipX - q * 16, tipY - 12], [tipX + q * 8, tipY + 26], 9.5, 0.96, 0, q * 6);
        leaf([tipX - q * 16, tipY - 12], [tipX + q * 20, tipY + 14], 8.5, 0.93, 0, -q * 6);
        leaf([tipX - q * 16, tipY - 12], [tipX - q * 2, tipY + 30], 8.5, 0.95, 0);
        knot(tipX + q * 4, tipY + 22, 4.4, ms);
      } else {
        // Acanthus triple fronds
        for (const a of [-0.55, 0, 0.55]) {
          const dir = (q > 0 ? 0.3 : Math.PI - 0.3) + a;
          leaf([tipX - q * 24, tipY - 6], [tipX - q * 24 + 34 * Math.cos(dir), tipY - 6 + 34 * Math.sin(dir)], 7.5, 0.95, 0);
        }
        knot(tipX - q * 24, tipY - 6, 4.6, ms);
      }
    }
    knot(CX, y0, 4.6, ti % 2 ? ms : 0);
  }

  // Crowning finial at summit (y in 450..532)
  if (crown === 0) {
    for (let i = 0; i < 8; i++) leaf([CX, 486], pol(40, i * TAU / 8, CX, 486), 8.5, 0.96, 0);
    knot(CX, 486, 5.5, ms);
  } else if (crown === 1) {
    column([CX, 444], [CX, 528], 6.5, 0, 0.96, 0);
    column([CX - 34, 492], [CX + 34, 492], 6.5, 0, 0.96, 0);
    knot(CX, 492, 5.2, ms);
  } else if (crown === 2) {
    // Palmette fan crown
    for (const k of [-2, -1, 0, 1, 2]) {
      const a = Math.PI / 2 - k * 0.34, L = 76 - Math.abs(k) * 14;
      leaf([CX, 446], pol(L, a, CX, 446), 10 - Math.abs(k), 0.96, 0, Math.sign(k) * 5);
    }
    knot(CX, 446, 5.4, ms);
  } else {
    // Paired stylized heraldic wings/birds at summit
    for (const q of [-1, 1]) {
      leaf([CX + q * 8, 456], [CX + q * 66, 514], 14, 0.96, 0, -q * 12);
      knot(CX + q * 22, 496, 4.4, ms);
    }
    oval(CX, 496, 14, 24, Math.PI / 2, 0.96, 0);
    knot(CX, 496, 5.0, ms);
  }

  // Flanking pearls
  if (flanks > 0) {
    for (const q of [-1, 1]) {
      knot(CX + q * 116, 486, 4.2, 0);
      knot(CX + q * 126, 298, 4.4, ms);
      knot(CX + q * 116, 114, 4.2, 0);
    }
  }
}

// ── Tradition 3: Ruthenian Geometric Stars & Rhombi (Ruzha / Berehynia) ────
function grammarRuzha(g, tools) {
  const [layersIdx, outerForm, hookStyle, coreStyle, crownStyle, detailIdx, metal] = [g[1], g[2], g[3], g[4], g[5], g[6], g[9]];
  const { samples, column, ribbon, leaf, knot, bullionRing, chainStitch, splitStitch, rosette, pol } = tools;
  const ms = metal ? 3 : 2;
  const rx = 112 + (detailIdx % 2) * 14, ry = 136 + (detailIdx % 2) * 18;

  // Outer geometric diamond / star armature
  if (outerForm === 0) {
    // Hooked Ruthenian rhombus (romb z hachkamy)
    const diamond = [[CX, CY + ry], [CX + rx, CY], [CX, CY - ry], [CX - rx, CY], [CX, CY + ry]];
    ribbon(diamond, 7.2, 0.96, 0);
    chainStitch(diamond.map(([x, y]) => [CX + (x - CX) * 0.78, CY + (y - CY) * 0.78]), 2.6, 0.9, 1);
  } else if (outerForm === 1) {
    // Eight-pointed Ruzha star (two interlocking squares / octagram)
    const r = 118;
    for (const rot of [0, Math.PI / 4]) {
      const sq = samples(4, (_, i) => pol(r, rot + (i + 0.5) * Math.PI / 2, CX, CY));
      ribbon(sq, 6.8, 0.96, 0);
    }
    for (let i = 0; i < 8; i++) knot(...pol(r + 12, i * Math.PI / 4, CX, CY), 4.6, i % 2 ? ms : 0);
  } else if (outerForm === 2) {
    // Nested concentric stepped diamonds
    for (const sc of [1.0, 0.68]) {
      const pts = [[CX, CY + ry * sc], [CX + rx * sc, CY], [CX, CY - ry * sc], [CX - rx * sc, CY], [CX, CY + ry * sc]];
      ribbon(pts, 6.6, sc > 0.8 ? 0.96 : 0.92, 0);
    }
  } else {
    // Berehynia hourglass + vertical diamond
    const top = [[CX, CY], [CX - 96, CY + 136], [CX + 96, CY + 136], [CX, CY]];
    const bot = [[CX, CY], [CX - 96, CY - 136], [CX + 96, CY - 136], [CX, CY]];
    ribbon(top, 6.5, 0.96, 0);
    ribbon(bot, 6.5, 0.96, 0);
    ribbon([[CX - 116, CY], [CX, CY + 54], [CX + 116, CY], [CX, CY - 54], [CX - 116, CY]], 5.5, 0.92, 0);
  }

  // Corner hooks / ram's horns / chevrons
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
    const mx = CX + sx * rx * 0.54, my = CY + sy * ry * 0.54;
    if (hookStyle === 0) {
      // Classic Ruthenian hooks protruding from diamond edges
      ribbon([[mx, my], [mx + sx * 36, my + sy * 28], [mx + sx * 18, my + sy * 48]], 5.2, 0.95, 0);
      knot(mx + sx * 16, my + sy * 52, 4.2, ms);
    } else if (hookStyle === 1) {
      // Stepped Ram's Horns spirals
      const cx = CX + sx * 86, cy = CY + sy * 92;
      ribbon(samples(32, t => {
        const r = 34 * (1 - 0.78 * t), a = -sy * Math.PI / 2 + sx * sy * t * 2.4 * Math.PI;
        return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
      }), t => 5.6 - 2.2 * t, 0.94, 0);
      knot(cx, cy, 4.0, ms);
    } else if (hookStyle === 2) {
      // Quarter crosslets
      const qx = CX + sx * 88, qy = CY + sy * 96;
      column([qx - 20, qy], [qx + 20, qy], 4.5, 0, 0.95, 0);
      column([qx, qy - 20], [qx, qy + 20], 4.5, 0, 0.95, 0);
      knot(qx, qy, 4.0, ms);
    } else {
      // Paired pointing leaves
      leaf([mx, my], [mx + sx * 42, my + sy * 34], 9, 0.95, 0);
      knot(mx + sx * 46, my + sy * 38, 4.0, 0);
    }
  }

  // Inner core
  if (coreStyle === 0) {
    // 8-petal Ruzha core
    for (let i = 0; i < 8; i++) leaf([CX, CY], pol(72, i * Math.PI / 4, CX, CY), 11, 0.96, 0);
    bullionRing(CX, CY, 15, ms);
    knot(CX, CY, 6.0, ms);
  } else if (coreStyle === 1) {
    // Sown field (divided rhombus with 4 pearl seeds)
    column([CX, CY - 58], [CX, CY + 58], 6.5, 0, 0.96, 0);
    column([CX - 58, CY], [CX + 58, CY], 6.5, 0, 0.96, 0);
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) knot(CX + sx * 26, CY + sy * 26, 5.2, ms);
    knot(CX, CY, 6.2, ms);
  } else if (coreStyle === 2) {
    // Filled inner diamond with split-stitch diagonals
    column([CX, CY - 62], [CX, CY], 2, 46, 0.96, 0);
    column([CX, CY], [CX, CY + 62], 48, -46, 0.96, 0);
    splitStitch([[CX - 34, CY], [CX, CY + 42], [CX + 34, CY], [CX, CY - 42], [CX - 34, CY]], 2.5, 0.9, ms);
    knot(CX, CY, 6.5, ms);
  } else {
    rosette(CX, CY, 44, 8, Math.PI / 8, ms);
    bullionRing(CX, CY, 18, ms);
  }

  // Crown & foot geometric finials
  for (const v of [-1, 1]) {
    const y = CY + v * 184;
    if (crownStyle === 0) {
      leaf([CX, y - v * 20], [CX, y + v * 46], 11, 0.96, 0);
      for (const q of [-1, 1]) leaf([CX, y - v * 12], [CX + q * 48, y + v * 26], 8, 0.94, 0);
      knot(CX, y - v * 14, 5.0, ms);
    } else if (crownStyle === 1) {
      // Chevron crown
      ribbon([[CX - 68, y - v * 8], [CX, y + v * 36], [CX + 68, y - v * 8]], 6.0, 0.95, 0);
      knot(CX, y + v * 46, 4.8, ms);
      for (const q of [-1, 1]) knot(CX + q * 44, y - v * 10, 4.0, 0);
    } else {
      // Triple stars
      rosette(CX, y + v * 14, 24, 6, 0, ms);
      for (const q of [-1, 1]) rosette(CX + q * 76, y - v * 4, 16, 4, Math.PI / 4, 0);
    }
  }
}

// ── Tradition 4: Sanctuary Vessels & Cupolas ────────────────────────────────
function grammarSanctuary(g, tools) {
  const [arch, orn, halo, base, _a, _b, metal] = [g[1], g[2], g[3], g[4], g[5], g[6], g[9]];
  const { samples, column, ribbon, leaf, oval, disc, knot, couchedBar, bullionRing, braidRing, chainStitch, splitStitch, rosette, pol, arc } = tools;
  const ms = metal ? 3 : 2;

  if (arch === 0) {
    // Hanging Sanctuary Lampada on triple chains
    knot(CX, 520, 6.2, ms);
    for (const q of [-1, 0, 1]) {
      chainStitch(samples(16, t => [CX + q * 72 * t, 514 - 224 * t]), 2.5, 0.9, q === 0 ? 1 : ms);
    }
    // Bowl
    ribbon(samples(28, t => [CX, 168 + 122 * t]), t => 14 + 62 * Math.sin(Math.PI * Math.pow(t, 0.65)), 0.96, 0);
    couchedBar([CX - 76, 290], [CX + 76, 290], 6.5, 0, ms, true);
    // Flame rising from cup
    leaf([CX, 296], [CX, 372], 14, 0.98, 0);
    leaf([CX, 304], [CX, 354], 6.5, 0.96, ms);
    // Volute lugs & bottom finial
    for (const q of [-1, 1]) {
      ribbon(arc(CX + q * 82, 268, 18, 22, 0, TAU, 0), 4.2, 0.94, 0);
      knot(CX + q * 82, 268, 4.4, ms);
    }
    leaf([CX, 162], [CX, 88], 12, 0.95, 0);
    knot(CX, 78, 5.5, ms);
  } else if (arch === 1) {
    // Eucharistic Chalice (Potir) with liturgical Asterisk & rays
    ribbon(samples(26, t => [CX, 286 + 114 * t]), t => 22 + 56 * Math.pow(t, 0.55), 0.96, 0);
    couchedBar([CX - 82, 400], [CX + 82, 400], 6.5, 0, ms, true);
    column([CX, 134], [CX, 286], 11, 0, 0.96, 0);
    disc(CX, 214, 24, 0.96, 0);
    bullionRing(CX, 214, 18, ms);
    column([CX - 54, 126], [CX + 54, 126], 10, 0, 0.95, 0);
    column([CX - 86, 102], [CX + 86, 102], 11, 0, 0.94, 0);
    // Asterisk arch above rim
    ribbon(arc(CX, 400, 74, 0, Math.PI, 36), 4.6, 0.95, 0);
    column([CX, 472], [CX, 526], 5.5, 0, 0.96, 0);
    column([CX - 22, 502], [CX + 22, 502], 5.5, 0, 0.96, 0);
    knot(CX, 474, 5.4, ms);
  } else if (arch === 2) {
    // Three-Domed Orthodox Church / Chapel
    // Base sanctuary body
    column([CX - 92, 106], [CX + 92, 106], 11, 0, 0.94, 0);
    for (const sx of [-78, 0, 78]) column([CX + sx, 114], [CX + sx, 286], 11, 0, 0.96, 0);
    couchedBar([CX - 96, 288], [CX + 96, 288], 6.5, 0, ms, false);
    // Arched central portal
    ribbon(arc(CX, 168, 32, 0, Math.PI, 24), 5.2, 0.95, 0);
    // Three onion cupolas
    const domes = [[CX, 302, 56, 116], [CX - 76, 294, 34, 72], [CX + 76, 294, 34, 72]];
    for (const [dx, dy, rw, rh] of domes) {
      ribbon(samples(26, t => [dx, dy + rh * t]), t => 2 + rw * Math.sin(Math.PI * Math.pow(t, 0.65)) * (1 - 0.35 * t), 0.96, 0);
      const top = dy + rh;
      column([dx, top], [dx, top + 44], 4.5, 0, 0.96, 0);
      column([dx - 16, top + 28], [dx + 16, top + 28], 4.2, 0, 0.96, 0);
      knot(dx, top + 28, 4.0, ms);
    }
  } else {
    // Seven-Branched Altar Menorah (Semisvechnik)
    column([CX, 118], [CX, 412], 9.5, 0, 0.96, 0);
    column([CX - 54, 114], [CX + 54, 114], 10, 0, 0.95, 0);
    column([CX - 86, 92], [CX + 86, 92], 10, 0, 0.94, 0);
    disc(CX, 210, 18, 0.96, 0);
    bullionRing(CX, 210, 14, ms);
    for (const r of [38, 76, 114]) {
      ribbon(arc(CX, 408, r, Math.PI, TAU, 36), 5.8, 0.95, 0);
    }
    couchedBar([CX - 122, 414], [CX + 122, 414], 4.8, 0, ms, false);
    for (let k = -3; k <= 3; k++) {
      const fx = CX + k * 38;
      leaf([fx, 422], [fx, 466], 6.5, 0.98, 0);
      knot(fx, 434, 3.8, ms);
    }
  }

  // Halo / radiant glory ornament
  if (halo === 0) {
    for (let i = 0; i < 8; i++) {
      const a = Math.PI * 0.12 + i * Math.PI * 0.76 / 7;
      splitStitch(samples(6, t => pol(86 + 48 * t, a, CX, 386)), 2.3, 0.9, i % 2 ? 1 : ms);
    }
  } else if (halo === 1) {
    braidRing(CX, 340, 128, 2);
  } else {
    for (const q of [-1, 1]) {
      rosette(CX + q * 108, 464, 18, 6, 0, ms);
      knot(CX + q * 116, 200, 4.4, 0);
    }
  }
  if (orn > 1) {
    for (const q of [-1, 1]) {
      leaf([CX + q * 42, 86], [CX + q * 106, 124], 9.5, 0.94, 0, q * 8);
      knot(CX + q * 112, 128, 4.2, ms);
    }
  }
}

// ── Tradition 5: Caucasian, Celtic & Byzantine Knotwork ─────────────────────
function grammarKnotwork(g, tools) {
  const [fam, bezel, spandrels, centerStyle, _a, _b, metal] = [g[1], g[2], g[3], g[4], g[5], g[6], g[9]];
  const { samples, column, ribbon, interlace, leaf, disc, knot, ring, braidRing, bullionRing, splitStitch, rosette, pol, arc } = tools;
  const ms = metal ? 3 : 2;

  if (fam === 0) {
    // Turning Solar Wheel (Borjgali / Arevakhach, 7 or 8 curved blades)
    const blades = (centerStyle % 2) ? 8 : 7;
    const R = 122;
    for (let i = 0; i < blades; i++) {
      const a0 = Math.PI / 2 + i * TAU / blades;
      ribbon(samples(36, t => pol(20 + (R - 20) * t, a0 - 1.2 * Math.pow(t, 1.22), CX, CY)),
        t => 2.4 + 17 * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.8)), 0.9) * (0.55 + 0.45 * t), 0.96, 0);
      splitStitch(samples(7, t => pol(34 + 68 * t, a0 - 1.2 * Math.pow((14 + 68 * t) / (R - 20), 1.22), CX, CY)), 2.2, 0.88, ms);
    }
    disc(CX, CY, 20, 0.96, 0);
    bullionRing(CX, CY, 14, ms);
    knot(CX, CY, 5.6, ms);
  } else if (fam === 1) {
    // Solomon's Endless Interlaced Knot (true topological alternating over/under weave)
    const makeLoop = (rx, ry, rot, n = 60) => {
      const c = Math.cos(rot), s = Math.sin(rot);
      return samples(n, t => {
        const a = TAU * t, u = rx * Math.cos(a), v = ry * Math.sin(a);
        return [CX + u * c - v * s, CY + u * s + v * c];
      });
    };
    const loops = [
      makeLoop(118, 52, 0),
      makeLoop(52, 118, 0),
      makeLoop(112, 46, Math.PI / 4),
      makeLoop(46, 112, Math.PI / 4),
    ];
    if (interlace) interlace(loops, 8.2, 0.96, 0);
    else for (const lp of loops) ribbon(lp, 8.2, 0.96, 0);
    bullionRing(CX, CY, 18, ms);
    knot(CX, CY, 6.5, ms);
  } else if (fam === 2) {
    // Quincunx Five-Ring Interlace (true topological over/under ring weave)
    const r0 = 76, r1 = 56, dx = 74, dy = 96;
    const loops = [arc(CX, CY, r0, 0, TAU, 56)];
    for (const q of [-1, 1]) for (const v of [-1, 1]) {
      const cx = CX + q * dx, cy = CY + v * dy;
      loops.push(arc(cx, cy, r1, 0, TAU, 48));
      for (let i = 0; i < 4; i++) leaf(pol(6, i * Math.PI / 2, cx, cy), pol(32, i * Math.PI / 2, cx, cy), 7.5, 0.95, 0);
      knot(cx, cy, 4.8, ms);
    }
    if (interlace) interlace(loops, 7.2, 0.95, 0);
    else for (const lp of loops) ribbon(lp, 7.2, 0.95, 0);
    rosette(CX, CY, 36, 8, Math.PI / 8, ms);
    bullionRing(CX, CY, 12, ms);
  } else {
    // Celtic Triquetra / Quatrefoil Endless Knotwork (true over/under interlace)
    const lobes = (centerStyle % 2) ? 4 : 3;
    const loops = [];
    for (let i = 0; i < lobes; i++) {
      const a = Math.PI / 2 + i * TAU / lobes;
      const cx = CX + 54 * Math.cos(a), cy = CY + 54 * Math.sin(a);
      loops.push(arc(cx, cy, 62, 0, TAU, 48));
      knot(cx, cy, 5.0, ms);
    }
    if (interlace) interlace(loops, 7.5, 0.96, 0);
    else for (const lp of loops) ribbon(lp, 7.5, 0.96, 0);
    braidRing(CX, CY, 124, 2);
    bullionRing(CX, CY, 16, ms);
    knot(CX, CY, 6.0, ms);
  }

  // Bezel
  if (fam !== 2) {
    if (bezel === 0) braidRing(CX, CY, 136, 2);
    else if (bezel === 1) {
      ring(CX, CY, 136, false, 2);
      for (let i = 0; i < 16; i++) knot(...pol(136, i * TAU / 16, CX, CY), 3.8, i % 2 ? 0 : ms);
    } else {
      ribbon(arc(CX, CY, 132, 0, TAU, 72), 4.4, 0.94, 0);
    }
  }

  // Upper & lower spandrel ornaments
  for (const v of [-1, 1]) {
    const y = CY + v * 194;
    if (spandrels === 0) {
      for (const a of [-0.72, 0, 0.72]) leaf([CX, y - v * 12], [CX + 46 * Math.sin(a), y + v * (a ? 24 : 52)], a ? 8 : 10, 0.96, 0);
      knot(CX, y - v * 12, 5.0, ms);
    } else if (spandrels === 1) {
      for (const q of [-1, 1]) {
        leaf([CX, y], [CX + q * 72, y + v * 28], 9.5, 0.94, 0, q * 8);
        knot(CX + q * 82, y + v * 30, 4.0, ms);
      }
      rosette(CX, y, 16, 6, 0, ms);
    } else {
      ribbon([[CX - 76, y - v * 4], [CX, y + v * 32], [CX + 76, y - v * 4]], 5.5, 0.94, 0);
      for (const q of [-1, 0, 1]) knot(CX + q * 54, y + v * (q ? -6 : 12), 4.6, q === 0 ? ms : 0);
    }
  }
}

// ── Tradition 6: Inscribed Liturgical Seals & Monograms ─────────────────────
function grammarSeal(g, tools) {
  const [monoIdx, frameStyle, rayStyle, crownStyle, _a, _b, metal] = [g[1], g[2], g[3], g[4], g[5], g[6], g[9]];
  const { samples, column, ribbon, leaf, knot, ring, braidRing, bullionRing, splitStitch, chainStitch, rosette, pol, arc, sewText } = tools;
  const ms = metal ? 3 : 2;

  // Frame
  if (frameStyle === 0) {
    // Pointed Transfiguration Mandorla
    const mand = (rx, ry) => samples(64, t => {
      const a = t * TAU;
      const c = Math.cos(a), s = Math.sin(a);
      return [CX + rx * Math.sign(c) * Math.pow(Math.abs(c), 1.35), CY + ry * s];
    });
    ribbon(mand(128, 206), 6.2, 0.96, 0);
    chainStitch(mand(112, 184), 2.7, 0.9, 1);
    for (const v of [-1, 1]) knot(CX, CY + v * 214, 5.4, ms);
  } else if (frameStyle === 1) {
    // Double-ringed Byzantine imperial seal
    ribbon(arc(CX, CY, 128, 0, TAU, 72), 6.0, 0.96, 0);
    braidRing(CX, CY, 142, 2);
    for (let i = 0; i < 12; i++) knot(...pol(114, i * TAU / 12, CX, CY), 3.8, i % 2 ? 0 : ms);
  } else if (frameStyle === 2) {
    // Quatrefoil cartouche
    const qf = samples(72, t => {
      const a = t * TAU;
      const r = 114 + 26 * Math.abs(Math.cos(2 * a));
      return [CX + r * Math.cos(a), CY + r * 1.18 * Math.sin(a)];
    });
    ribbon(qf, 6.2, 0.96, 0);
    for (let i = 0; i < 4; i++) knot(...pol(118, Math.PI / 4 + i * Math.PI / 2, CX, CY), 5.0, ms);
  } else {
    // Octagonal star-seal
    for (const rot of [0, Math.PI / 4]) {
      const sq = samples(4, (_, i) => pol(124, rot + (i + 0.5) * Math.PI / 2, CX, CY));
      ribbon(sq, 5.8, 0.95, 0);
    }
    for (let i = 0; i < 8; i++) knot(...pol(132, i * Math.PI / 4, CX, CY), 4.4, i % 2 ? ms : 0);
  }

  // Radiant beams behind monogram
  if (rayStyle > 0) {
    const n = rayStyle === 1 ? 8 : 12;
    for (let i = 0; i < n; i++) {
      const a = i * TAU / n + Math.PI / n;
      splitStitch(samples(6, t => pol(74 + 34 * t, a, CX, CY)), 2.2, 0.88, i % 2 ? 1 : ms);
    }
  }

  // Central cross + vector Monomakh liturgical inscription
  const monograms = [
    ['ІС', 'ХС', 'НИ', 'КА'],
    ['ЦРЬ', 'СЛВЫ', 'ІС', 'ХС'],
    ['Ф', 'Х', 'Ф', 'П'],
    ['Т', 'К', 'П', 'Г'],
    ['МЛ', 'РБ', 'Г', 'А'],
    ['А', 'Ѡ', 'НИ', 'КА'],
  ];
  const [w1, w2, w3, w4] = monograms[monoIdx % monograms.length];
  column([CX, CY - 78], [CX, CY + 78], 6.5, 0, 0.96, 0);
  column([CX - 72, CY], [CX + 72, CY], 6.5, 0, 0.96, 0);
  knot(CX, CY, 5.6, ms);
  sewText(w1, CX - 44, CY + 42, 26, 68, 0, 1.3);
  sewText(w2, CX + 44, CY + 42, 26, 68, 0, 1.3);
  sewText(w3, CX - 44, CY - 42, 26, 68, 0, 1.3);
  sewText(w4, CX + 44, CY - 42, 26, 68, 0, 1.3);

  // Crown & foot finials when round/octagonal frame leaves vertical space
  if (frameStyle !== 0) {
    for (const v of [-1, 1]) {
      const y = CY + v * 192;
      if (crownStyle === 0) {
        column([CX, y - v * 18], [CX, y + v * 36], 5.5, 0, 0.96, 0);
        column([CX - 24, y + v * 12], [CX + 24, y + v * 12], 5.5, 0, 0.96, 0);
        knot(CX, y + v * 12, 4.4, ms);
      } else if (crownStyle === 1) {
        leaf([CX, y - v * 16], [CX, y + v * 38], 10, 0.96, 0);
        for (const q of [-1, 1]) leaf([CX, y - v * 12], [CX + q * 48, y + v * 20], 8, 0.94, 0, q * 6);
        knot(CX, y - v * 12, 4.8, ms);
      } else {
        rosette(CX, y + v * 8, 22, 6, 0, ms);
        for (const q of [-1, 1]) knot(CX + q * 64, y - v * 6, 4.2, 0);
      }
    }
  }
}

// ── Tradition 7: Celestial & Angelological Emblems ──────────────────────────
function grammarCelestial(g, tools) {
  const [arch, spanIdx, nimbus, accents, _a, _b, metal] = [g[1], g[2], g[3], g[4], g[5], g[6], g[9]];
  const { samples, column, ribbon, leaf, oval, disc, knot, ring, braidRing, bullionRing, splitStitch, chainStitch, rosette, pol, arc } = tools;
  const ms = metal ? 3 : 2;
  const spread = [0.22, 0.34, 0.44][spanIdx % 3];

  if (arch === 0) {
    // Six-Winged Seraph (Shestikrylyi)
    for (const q of [-1, 1]) {
      // Upper pair crossing above
      leaf([CX + q * 16, CY + 22], [CX + q * (76 + spread * 60), CY + 196], 20, 0.96, 0, -q * 18);
      splitStitch(samples(8, t => [CX + q * (20 + t * (50 + spread * 40)), CY + 36 + t * 144]), 2.3, 0.9, ms);
      // Middle outstretched pair
      leaf([CX + q * 24, CY + 8], [CX + q * 144, CY + 28], 22, 0.97, 0, q * 12);
      splitStitch(samples(8, t => [CX + q * (32 + t * 96), CY + 12 + t * 14]), 2.3, 0.9, 1);
      // Lower veiled pair
      leaf([CX + q * 16, CY - 18], [CX + q * (74 + spread * 55), CY - 196], 20, 0.95, 0, q * 18);
      splitStitch(samples(8, t => [CX + q * (20 + t * (48 + spread * 36)), CY - 32 - t * 144]), 2.3, 0.9, ms);
    }
    disc(CX, CY + 10, 24, 0.92, 1);
    bullionRing(CX, CY + 10, 32, ms);
    for (const q of [-1, 1]) knot(CX + q * 8, CY + 14, 2.8, 1);
  } else if (arch === 1) {
    // Winged Ophanim (Thrones Wheel full of eyes)
    ribbon(arc(CX, CY, 108, 0, TAU, 68), 8.2, 0.96, 0);
    const rotEll = (ang) => {
      const c = Math.cos(ang), s = Math.sin(ang);
      ribbon(samples(56, t => {
        const a = t * TAU, u = 114 * Math.cos(a), v = 56 * Math.sin(a);
        return [CX + u * c - v * s, CY + u * s + v * c];
      }), 5.6, 0.92, 0);
    };
    rotEll(0.56); rotEll(-0.56);
    // Four corner wings
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
      leaf([CX + sx * 68, CY + sy * 68], [CX + sx * 134, CY + sy * 176], 15, 0.95, 0, -sx * sy * 12);
    }
    // Eight eyes around the rim
    for (let i = 0; i < 8; i++) {
      const p = pol(108, i * Math.PI / 4, CX, CY);
      knot(p[0], p[1], 5.2, ms);
    }
    column([CX - 38, CY], [CX + 38, CY], 6.0, 0, 0.96, 0);
    column([CX, CY - 38], [CX, CY + 38], 6.0, 0, 0.96, 0);
    knot(CX, CY, 5.5, ms);
  } else if (arch === 2) {
    // Radiant Star of Bethlehem with trailing comet beams
    const cy = 342;
    for (let i = 0; i < 8; i++) {
      const a = Math.PI / 2 + i * Math.PI / 4;
      const L = i % 2 === 0 ? 124 : 84;
      leaf([CX, cy], pol(L, a, CX, cy), i % 2 === 0 ? 14 : 9, 0.96, 0);
      if (i % 2 === 0) splitStitch(samples(7, t => pol(18 + (L - 28) * t, a, CX, cy)), 2.3, 0.9, ms);
    }
    // Descending beam of light
    leaf([CX, cy - 26], [CX, 72], 16, 0.96, 0);
    for (const q of [-1, 1]) {
      splitStitch(samples(12, t => [CX + q * (18 + 68 * t), cy - 46 - 196 * t]), 2.5, 0.9, ms);
      knot(CX + q * 88, 108, 4.4, 0);
    }
    bullionRing(CX, cy, 20, ms);
    knot(CX, cy, 6.2, ms);
  } else {
    // Sun and Crescent Moon with Starry Aureole
    const sy = 382, my = 186;
    // Radiant Sun above
    for (let i = 0; i < 12; i++) {
      const a = i * TAU / 12;
      leaf(pol(28, a, CX, sy), pol(i % 2 === 0 ? 104 : 78, a, CX, sy), i % 2 === 0 ? 9.5 : 6.5, 0.96, 0);
    }
    disc(CX, sy, 32, 0.96, 0);
    bullionRing(CX, sy, 22, ms);
    knot(CX, sy, 5.5, ms);
    // Crescent Moon below
    ribbon(arc(CX, my + 24, 78, Math.PI * 1.12, Math.PI * 1.88, 40), t => 3 + 13 * Math.sin(Math.PI * t), 0.96, 0);
    rosette(CX, my + 16, 22, 6, 0, ms);
    for (const q of [-1, 1]) {
      rosette(CX + q * 92, 276, 16, 4, Math.PI / 4, 0);
      knot(CX + q * 116, my - 10, 4.2, ms);
    }
  }

  // Optional celestial nimbus & starfield accents
  if (nimbus === 1 && arch !== 3) braidRing(CX, CY, 138, 2);
  else if (nimbus === 2 && arch !== 3) ring(CX, CY, 136, false, 2);
  if (accents > 0) {
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
      knot(CX + sx * 124, CY + sy * 204, 4.2, sx * sy > 0 ? ms : 0);
    }
  }
}

// ── Tradition 8: Six-Winged Seraph & Tetramorph Plumes ──────────────────────
function grammarSeraph(g, tools) {
  const [arch, featherN, ocelli, nimbus, crown, metal] = [g[1] % 3, 4 + (g[2] % 3), g[3] % 3, g[4] % 3, g[5] % 2, g[9]];
  const { samples, column, ribbon, leaf, knot, ring, braidRing, bullionRing, splitStitch, longShortRibbon, pol, arc } = tools;
  const ms = metal ? 3 : 2;
  const plumeFan = (x0, y0, baseAng, spread, len, count, bendSign) => {
    for (let k = 0; k < count; k++) {
      const u = count > 1 ? k / (count - 1) - 0.5 : 0;
      const a = baseAng + u * spread;
      const L = len * (1 - 0.16 * Math.abs(u * 2));
      const root = pol(18 + Math.abs(u) * 14, a, x0, y0);
      const tip = pol(L, a, x0, y0);
      leaf(root, tip, Math.max(5.0, 9.5 - count * 0.5), 0.96, 0, bendSign * (8 + 8 * u));
      splitStitch(samples(7, t => pol(22 + (L - 30) * t, a, x0, y0)), 2.2, 0.9, k === Math.floor(count / 2) ? ms : 1);
      if (ocelli > 0 && (k === Math.floor(count / 2) || (ocelli === 2 && k % 2 === 0))) {
        const ep = pol(L * 0.72, a, x0, y0);
        knot(ep[0], ep[1], 3.2, ms);
      }
    }
  };

  if (arch === 0) {
    // Classic Six-Winged Seraph (Shestikrylyi) with layered feathered plumes
    for (const q of [-1, 1]) {
      plumeFan(CX + q * 14, CY + 24, Math.PI / 2 - q * 0.42, 0.55, 162, featherN, -q);
      plumeFan(CX + q * 22, CY + 6, q > 0 ? 0.10 : Math.PI - 0.10, 0.48, 126, Math.max(3, featherN - 1), q);
      plumeFan(CX + q * 14, CY - 22, -Math.PI / 2 + q * 0.40, 0.52, 162, featherN, q);
    }
    bullionRing(CX, CY + 8, 34, ms);
    ring(CX, CY + 8, 22, false, 0);
    knot(CX, CY + 8, 6.2, ms);
    for (const q of [-1, 1]) knot(CX + q * 10, CY + 12, 2.8, 0);
  } else if (arch === 1) {
    // Outstretched Cherubim Cathedral Wings framing radiant cross & fiery wheel
    for (const q of [-1, 1]) {
      for (let k = 0; k < featherN + 1; k++) {
        const u = k / featherN;
        const p0 = [CX + q * (18 + u * 18), CY - 34 + u * 44];
        const p1 = [CX + q * (134 - u * 36), CY - 10 + u * 168];
        const mid = [CX + q * (96 - u * 16), CY - 30 + u * 124];
        const curvePts = samples(14, t => {
          const it = 1 - t;
          return [it * it * p0[0] + 2 * it * t * mid[0] + t * t * p1[0],
                  it * it * p0[1] + 2 * it * t * mid[1] + t * t * p1[1]];
        });
        longShortRibbon(curvePts, 3.5, 9.5, 3, k % 2 ? 2 : 0);
        if (ocelli > 0 && k % 2 === 1) knot(p1[0] - q * 16, p1[1] - 12, 3.6, ms);
      }
    }
    column([CX, CY - 18], [CX, CY + 132], 8.0, 1.5, 0.96, 0);
    column([CX - 48, CY + 62], [CX + 48, CY + 62], 7.5, 0, 0.96, 0);
    braidRing(CX, CY - 116, 48, 2);
    for (let i = 0; i < 6; i++) {
      const p = pol(48, i * TAU / 6, CX, CY - 116);
      knot(p[0], p[1], 3.4, ms);
    }
    knot(CX, CY + 62, 5.4, ms);
  } else {
    // Cruciform Four-Winged Tetramorph Aureole
    for (let i = 0; i < 4; i++) {
      const a = Math.PI / 4 + i * Math.PI / 2;
      plumeFan(...pol(30, a, CX, CY), a, 0.62, 134, Math.max(3, featherN - 1), i % 2 ? 1 : -1);
    }
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2;
      leaf(pol(32, a, CX, CY), pol(i % 2 ? 156 : 118, a, CX, CY), 12, 0.96, 0);
    }
    braidRing(CX, CY, 44, 2);
    bullionRing(CX, CY, 26, ms);
    knot(CX, CY, 5.8, ms);
  }

  if (nimbus === 1) ring(CX, CY, 138, false, 2);
  else if (nimbus === 2) {
    for (let i = 0; i < 12; i++) knot(...pol(138, i * TAU / 12, CX, CY), 3.6, i % 2 ? 0 : ms);
  }
  if (crown) {
    knot(CX, CY + 206, 5.2, ms);
    knot(CX, CY - 206, 5.2, ms);
  }
}

// ── Tradition 9: Byzantine Girih & Star-Polygon Topological Interlace ───────
function grammarGirih(g, tools) {
  const [arch, rings, center, corner, widthIdx, metal] = [g[1] % 4, g[2] % 3, g[3] % 3, g[4] % 3, g[5] % 2, g[9]];
  const { samples, ribbon, leaf, knot, ring, braidRing, bullionRing, interlace, rosette, pol, arc } = tools;
  const ms = metal ? 3 : 2;
  const w = widthIdx ? 6.8 : 7.8;

  const starPoly = (cx, cy, r, sides, rot, step = 1) => {
    const pts = [];
    for (let k = 0; k <= sides; k++) {
      const a = rot + ((k * step) % sides) * TAU / sides;
      pts.push(pol(r, a, cx, cy));
    }
    return pts;
  };

  if (arch === 0) {
    // 8-Fold Octagram Girih Star (two rotated squares + octagonal star + ring)
    const loops = [
      starPoly(CX, CY, 126, 4, Math.PI / 4),
      starPoly(CX, CY, 126, 4, 0),
      arc(CX, CY, 88, 0, TAU, 48),
    ];
    if (rings > 0) loops.push(arc(CX, CY, 124, 0, TAU, 56));
    interlace(loops, w, 0.96, 0);
  } else if (arch === 1) {
    // 12-Fold Byzantine Dodecagram Rose (3 interlocked rotated squares + ring)
    const loops = [
      starPoly(CX, CY, 126, 4, 0),
      starPoly(CX, CY, 126, 4, Math.PI / 6),
      starPoly(CX, CY, 126, 4, Math.PI / 3),
    ];
    if (rings === 1) loops.push(arc(CX, CY, 74, 0, TAU, 44));
    interlace(loops, 6.2, 0.96, 0);
  } else if (arch === 2) {
    // 10-Fold Decagram Star Strapwork (two interlocked pentagrams + ring)
    const loops = [
      starPoly(CX, CY, 128, 5, Math.PI / 2, 2),
      starPoly(CX, CY, 128, 5, Math.PI / 2 + Math.PI / 5, 2),
    ];
    if (rings > 0) loops.push(arc(CX, CY, 94, 0, TAU, 48));
    interlace(loops, 6.4, 0.96, 0);
  } else {
    // Interlaced Vesica Petals & Lozenge Strapwork
    const loops = [];
    for (let k = 0; k < 4; k++) {
      const a = k * Math.PI / 2;
      const c = Math.cos(a), s = Math.sin(a);
      loops.push(samples(40, t => {
        const th = t * TAU, u = 94 * Math.cos(th), v = 42 * Math.sin(th);
        return [CX + u * c - v * s, CY + u * s + v * c];
      }));
    }
    loops.push(starPoly(CX, CY, 118, 4, 0));
    interlace(loops, 6.4, 0.96, 0);
  }

  // Center jewel
  if (center === 0) {
    bullionRing(CX, CY, 26, ms);
    knot(CX, CY, 6.0, ms);
  } else if (center === 1) {
    rosette(CX, CY, 28, 8, 0, ms);
  } else {
    braidRing(CX, CY, 34, 2);
    knot(CX, CY, 5.2, ms);
  }

  // Upper & lower liturgical extensions to fill the 400x600 panel gracefully
  for (const sy of [-1, 1]) {
    leaf([CX, CY + sy * 134], [CX, CY + sy * 204], 13, 0.96, 0);
    for (const sx of [-1, 1]) {
      leaf([CX + sx * 24, CY + sy * 144], [CX + sx * 86, CY + sy * 192], 10, 0.92, 0, -sx * sy * 10);
      if (corner > 0) knot(CX + sx * 106, CY + sy * 200, 4.4, corner === 2 ? ms : 0);
    }
    knot(CX, CY + sy * 212, 4.6, ms);
  }
}

// ── Tradition 10: Architectural Kokoshnik Iconostasis & Panikadilo ──────────
function grammarKokoshnik(g, tools) {
  const [arch, tiers, center, finial, colStyle, metal] = [g[1] % 3, 2 + (g[2] % 2), g[3] % 3, g[4] % 2, g[5] % 2, g[9]];
  const { samples, column, ribbon, leaf, knot, ring, braidRing, bullionRing, splitStitch, couchedBar, pol, arc, rosette } = tools;
  const ms = metal ? 3 : 2;
  const ogee = (cx, y0, hw, h) => samples(28, t => {
    const u = (t - 0.5) * 2;
    const au = Math.abs(u);
    const y = y0 + h * Math.pow(1 - au, 0.62) * (1 + 0.35 * Math.sin(Math.PI * (1 - au)));
    return [cx + u * hw, y];
  });

  if (arch === 0) {
    // Tiered Kokoshnik Ogee Sanctuary Bay
    for (const q of [-1, 1]) {
      const x = CX + q * 112;
      column([x, 108], [x, 346], 7.5, 0, 0.96, 0);
      if (colStyle) {
        ribbon(samples(28, t => [x + 9 * Math.sin(t * TAU * 3), 116 + t * 222]), 2.8, 0.9, ms);
      }
      column([x - 18, 102], [x + 18, 102], 6.0, 0, 0.95, 0);
      column([x - 16, 352], [x + 16, 352], 6.0, 0, 0.95, ms);
    }
    column([CX - 128, 92], [CX + 128, 92], 6.5, 0, 0.95, 0);
    // Stacked ogee kokoshnik arches
    ribbon(ogee(CX, 352, 114, 96), 7.8, 0.96, 0);
    ribbon(ogee(CX, 344, 96, 78), 3.4, 0.92, ms);
    if (tiers >= 3) {
      for (const q of [-1, 1]) ribbon(ogee(CX + q * 58, 354, 48, 48), 4.6, 0.94, 0);
    }
    // Onion cupola & cross finial
    ribbon(ogee(CX, 444, 34, 46), 6.2, 0.96, 0);
    column([CX, 486], [CX, 534], 4.8, 0, 0.96, ms);
    column([CX - 16, 514], [CX + 16, 514], 4.2, 0, 0.96, ms);
    // Interior sanctuary icon / hanging lamp
    if (center === 0) {
      column([CX, 148], [CX, 316], 9.0, 1.5, 0.96, 0);
      column([CX - 56, 250], [CX + 56, 250], 8.5, 0, 0.96, 0);
      column([CX - 28, 188], [CX + 28, 168], 4.5, 0, 0.94, ms);
      knot(CX, 250, 5.2, ms);
    } else if (center === 1) {
      splitStitch(samples(11, t => [CX, 412 - 136 * t]), 2.6, 0.9, ms);
      ribbon(arc(CX, 252, 46, Math.PI * 1.1, Math.PI * 1.9, 26), 6.5, 0.96, 0);
      leaf([CX, 260], [CX, 318], 13, 0.98, ms);
      for (const q of [-1, 1]) {
        splitStitch(samples(10, t => [CX + q * 44 * t, 384 - 128 * t]), 2.2, 0.88, 1);
        knot(CX + q * 44, 252, 3.6, ms);
      }
      knot(CX, 194, 5.2, ms);
    } else {
      braidRing(CX, 232, 62, 2);
      rosette(CX, 232, 42, 8, 0, ms);
    }
  } else if (arch === 1) {
    // Grand Suspended Panikadilo (Tiered Cathedral Chandelier)
    bullionRing(CX, 486, 20, ms);
    column([CX, 166], [CX, 468], 6.0, 0, 0.96, 0);
    // Upper & lower scalloped tiers
    const tierY = [348, 224], tierW = [82, 126];
    for (let ti = 0; ti < 2; ti++) {
      const ty = tierY[ti], tw = tierW[ti];
      ribbon(samples(28, t => {
        const u = (t - 0.5) * 2;
        return [CX + u * tw, ty + 14 * (u * u - 1)];
      }), 7.2, 0.96, 0);
      couchedBar([CX - tw, ty + 2], [CX + tw, ty + 2], 2.4, 0, ms, false);
      const candles = ti === 0 ? 5 : 7;
      for (let k = 0; k < candles; k++) {
        const u = (k / (candles - 1) - 0.5) * 2;
        const cx = CX + u * (tw - 6), cy = ty + 14 * (u * u - 1);
        column([cx, cy + 6], [cx, cy + 38], 3.8, 0, 0.94, 0);
        leaf([cx, cy + 40], [cx, cy + 60], 4.6, 0.98, k === Math.floor(candles / 2) ? ms : 0);
        knot(cx, cy - 12, 3.4, 0);
      }
      const sy0 = ti === 0 ? 474 : 362;
      for (const q of [-1, 1]) {
        splitStitch(samples(11, t => [CX + q * tw * 0.88 * t, sy0 + (ty + 2 - sy0) * t]), 2.4, 0.9, 1);
      }
    }
    // Lower pendant finial
    leaf([CX, 166], [CX, 102], 14, 0.96, 0);
    knot(CX, 94, 5.6, ms);
  } else {
    // Triple-Cupola Novgorod Cathedral Silhouette
    column([CX - 128, 138], [CX + 128, 138], 7.0, 0, 0.96, 0);
    const domes = [[CX, 344, 48, 72, 138], [CX - 86, 284, 32, 52, 138], [CX + 86, 284, 32, 52, 138]];
    for (const [dx, dy, dw, dh, base] of domes) {
      column([dx - dw * 0.72, base], [dx - dw * 0.72, dy], 5.6, 0, 0.95, 0);
      column([dx + dw * 0.72, base], [dx + dw * 0.72, dy], 5.6, 0, 0.95, 0);
      ribbon(ogee(dx, dy, dw, dh), 6.5, 0.96, 0);
      ribbon(ogee(dx, dy + 4, dw * 0.6, dh * 0.75), 2.8, 0.9, 1);
      column([dx, dy + dh], [dx, dy + dh + 42], 4.2, 0, 0.96, ms);
      column([dx - 13, dy + dh + 26], [dx + 13, dy + dh + 26], 3.8, 0, 0.96, ms);
    }
    ribbon(ogee(CX, 142, 38, 84), 6.0, 0.96, 0);
    knot(CX, 186, 5.2, ms);
    if (finial) {
      for (const q of [-1, 1]) rosette(CX + q * 86, 192, 18, 6, 0, ms);
    }
  }
}

// ── Tradition 11: Illuminated Vyaz Liturgical Monogram Cartouche ────────────
const VYAZ_PAIRS = [
  ['ІС ХС', 'НИ КА'],
  ['СВЯТ', 'СВЯТ'],
  ['СЛАВА', 'БОГУ'],
  ['СПАСИ', 'ІС ХС'],
  ['АЛЛИ', 'ЛУІА'],
  ['АМИНЬ', 'НИ КА'],
];
function grammarVyaz(g, tools) {
  const [wordIdx, frameStyle, crown, divider, corner, metal] = [g[1] % VYAZ_PAIRS.length, g[2] % 3, g[3] % 3, g[4] % 2, g[5] % 2, g[9]];
  const { samples, column, ribbon, leaf, knot, ring, braidRing, bullionRing, couchedBar, rosette, pol, arc, sewText } = tools;
  const ms = metal ? 3 : 2;
  const [topW, botW] = VYAZ_PAIRS[wordIdx];

  // Baroque liturgical cartouche frame
  if (frameStyle === 0) {
    // Tall pointed mandorla / vesica cartouche
    const leftArc = samples(30, t => [CX - 118 * Math.sin(Math.PI * t), CY + 196 * Math.cos(Math.PI * t)]);
    const rightArc = samples(30, t => [CX + 118 * Math.sin(Math.PI * t), CY + 196 * Math.cos(Math.PI * t)]);
    ribbon(leftArc, 7.2, 0.96, 0);
    ribbon(rightArc, 7.2, 0.96, 0);
    ribbon(samples(26, t => [CX - 102 * Math.sin(Math.PI * t), CY + 178 * Math.cos(Math.PI * t)]), 3.0, 0.92, ms);
    ribbon(samples(26, t => [CX + 102 * Math.sin(Math.PI * t), CY + 178 * Math.cos(Math.PI * t)]), 3.0, 0.92, ms);
  } else if (frameStyle === 1) {
    // Lobed quatrefoil tablet
    braidRing(CX, CY, 130, 2);
    ring(CX, CY, 112, false, 0);
    for (const sy of [-1, 1]) {
      ribbon(arc(CX, CY + sy * 134, 56, sy > 0 ? 0.15 : Math.PI + 0.15, sy > 0 ? Math.PI - 0.15 : TAU - 0.15, 24), 6.2, 0.96, 0);
    }
  } else {
    // Octagonal scrolled liturgical plaque
    const pts = samples(8, t => {
      const a = Math.PI / 8 + t * TAU;
      return [CX + 124 * Math.cos(a), CY + 176 * Math.sin(a)];
    });
    ribbon(pts, 7.2, 0.96, 0);
    ribbon(samples(8, t => {
      const a = Math.PI / 8 + t * TAU;
      return [CX + 106 * Math.cos(a), CY + 158 * Math.sin(a)];
    }), 3.0, 0.92, ms);
  }

  // Tall ligatured Church Slavonic inscriptions
  sewText(topW, CX, CY + 54, 48, 178, 0, 1.32);
  sewText(botW, CX, CY - 54, 48, 178, 0, 1.32);

  // Ornamental central divider bar & jewel
  if (divider) {
    couchedBar([CX - 76, CY], [CX + 76, CY], 3.4, 0, ms, true);
    knot(CX, CY, 5.6, ms);
    for (const q of [-1, 1]) knot(CX + q * 82, CY, 3.8, 0);
  } else {
    column([CX - 66, CY], [CX + 66, CY], 4.2, 0, 0.96, 0);
    bullionRing(CX, CY, 15, ms);
    knot(CX, CY, 4.4, ms);
  }

  // Crowning cross / fleur-de-lis above & scroll pedestal below
  if (crown === 0) {
    column([CX, CY + 188], [CX, CY + 234], 4.8, 0, 0.96, ms);
    column([CX - 16, CY + 214], [CX + 16, CY + 214], 4.2, 0, 0.96, ms);
    leaf([CX, CY - 186], [CX, CY - 230], 10, 0.95, 0);
  } else if (crown === 1) {
    rosette(CX, CY + 196, 22, 6, 0, ms);
    rosette(CX, CY - 196, 22, 6, 0, ms);
  } else {
    for (const sy of [-1, 1]) {
      for (const sx of [-1, 1]) leaf([CX, CY + sy * 176], [CX + sx * 52, CY + sy * 214], 9.5, 0.94, 0, -sx * sy * 10);
      knot(CX, CY + sy * 206, 5.2, ms);
    }
  }
  if (corner) {
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
      knot(CX + sx * 106, CY + sy * 176, 4.4, sx * sy > 0 ? ms : 0);
    }
  }
}

export function punchGrammar(genome, tools) {
  const T = genome[0] % TRADITION_NAMES.length;
  if (T === 0) grammarCross(genome, tools);
  else if (T === 1) grammarRoundel(genome, tools);
  else if (T === 2) grammarVazon(genome, tools);
  else if (T === 3) grammarRuzha(genome, tools);
  else if (T === 4) grammarSanctuary(genome, tools);
  else if (T === 5) grammarKnotwork(genome, tools);
  else if (T === 6) grammarSeal(genome, tools);
  else if (T === 7) grammarCelestial(genome, tools);
  else if (T === 8) grammarSeraph(genome, tools);
  else if (T === 9) grammarGirih(genome, tools);
  else if (T === 10) grammarKokoshnik(genome, tools);
  else grammarVyaz(genome, tools);
  tools.tape.name = TRADITION_NAMES[T];
  return tools.tape;
}
