// CPU shape & signed-distance evaluator for Great Schema panels, 1x2 Calvary
// cartouches and 2x2 monumental icons. Replaces the CHALK WebGL pass and its
// GPU readPixels stall, running inside the worker and feeding both WebGL and
// Canvas 2D with identical boards.

const PAD = 8;
const W = 400 + 2 * PAD;
const H = 600 + 2 * PAD;
const COUNT = 40;
const PANEL_FB = [0.408, 0.654];
const CARTOUCHE_FB = [0.408, 1.404];
const LINTEL_FB = [0.908, 0.654];
const MONUMENT_FB = [0.908, 1.404];

// Exact GLSL-matching primitives.
const fract = (x) => x - Math.floor(x);
const clamp = (x, lo, hi) => (x < lo ? lo : x > hi ? hi : x);
const mix = (a, b, t) => a + (b - a) * t;
const mod = (a, b) => a - b * Math.floor(a / b);
const hypot = (x, y) => Math.sqrt(x * x + y * y);

function hash2(x, y) {
  let px = fract(x * 123.34), py = fract(y * 456.21);
  const d = px * (px + 45.32) + py * (py + 45.32);
  px += d; py += d;
  return fract(px * py);
}

function box(px, py, bx, by) {
  const dx = Math.abs(px) - bx, dy = Math.abs(py) - by;
  const ox = dx > 0 ? dx : 0, oy = dy > 0 ? dy : 0;
  return hypot(ox, oy) + Math.min(Math.max(dx, dy), 0);
}

function seg(px, py, ax, ay, bx, by, r) {
  const pax = px - ax, pay = py - ay;
  const bax = bx - ax, bay = by - ay;
  const den = bax * bax + bay * bay;
  const h = clamp((pax * bax + pay * bay) / (den > 1e-12 ? den : 1e-12), 0, 1);
  return hypot(pax - bax * h, pay - bay * h) - r;
}

function ell(px, py, rx, ry) {
  return (hypot(px / rx, py / ry) - 1) * Math.min(rx, ry);
}

// One arm of a cross along +x from the origin, ended in one of 14 ways.
function arm(px, py, len, w, end) {
  py = Math.abs(py);
  let d = box(px - 0.5 * len, py, 0.5 * len, w);
  const ex = px - len;
  if (end === 1) {
    const wide = mix(0.45, 2.3, clamp(px / len, 0, 1)) * w;
    d = Math.max(Math.max(py - wide, px - len), -px) * 0.85;
  } else if (end === 2) {
    d = Math.min(d, box(ex, py, w, 3 * w));
  } else if (end === 3) {
    d = Math.min(d, box(ex + 3.2 * w, py, w, 2.8 * w));
  } else if (end === 4) {
    d = Math.min(d, hypot(ex - 0.4 * w, py) - 1.45 * w);
    d = Math.min(d, hypot(ex + 1.3 * w, py - 1.75 * w) - 1.3 * w);
  } else if (end === 5) {
    d = Math.min(d, (Math.abs(ex) / 2.4 + py / 1.3 - w) * 0.7);
    const rx = ex + 1.4 * w, ry = py - 1.5 * w;
    const c = Math.cos(-0.9), s = Math.sin(-0.9);
    d = Math.min(d, ell(c * rx + s * ry, -s * rx + c * ry, 2.1 * w, 0.8 * w));
  } else if (end === 6) {
    d = Math.min(d, (Math.abs(ex) / 2.6 + py / 1.9 - w) * 0.7);
  } else if (end === 7) {
    d = Math.min(d, hypot(ex, py) - 1.9 * w);
  } else if (end === 8) {
    d = Math.min(d, seg(px, py, len - w, 0, len + 1.6 * w, 2.3 * w, 0.8 * w));
  } else if (end === 9) {
    const wide = mix(0.3, 2.6, clamp(px / len, 0, 1)) * w;
    d = Math.max(Math.max(py - wide, -px), px - len + 1.5 * w * (1 - py / (2.6 * w))) * 0.8;
  } else if (end === 10) {
    const t = clamp(px / len, 0, 1);
    const wide = (0.48 + 2.15 * t * t) * w;
    d = Math.max(Math.max(py - wide, px - len), -px) * 0.85;
  } else if (end === 11) {
    const t = clamp(px / len, 0, 1);
    const wide = mix(0.75, 1.35, t) * w;
    d = Math.max(Math.max(py - wide, px - len), -px) * 0.88;
    d = Math.min(d, hypot(ex - 1.1 * w, py) - 0.85 * w);
    d = Math.min(d, seg(px, py, len - 0.5 * w, 0.8 * w, len + 1.2 * w, 2.3 * w, 0.55 * w));
    d = Math.min(d, hypot(ex + 0.2 * w, py - 2.55 * w) - 0.9 * w);
  } else if (end === 12) {
    const t = clamp(px / len, 0, 1);
    const wide = mix(0.7, 1.5, t * t) * w;
    d = Math.max(Math.max(py - wide, px - len), -px) * 0.88;
    const r = hypot(ex, py);
    d = Math.min(d, Math.max(r - 2.05 * w, 0.95 * w - r));
  } else if (end === 13) {
    d = Math.max(d, -(d + 0.55 * w));
  }
  return d;
}

const SQRT1_2 = Math.SQRT1_2;

// Precompute rood parameters once per piece.
function makeRood(hx, hy, hz, squat) {
  let family = Math.floor(hx * 15);
  let end = Math.floor(fract(hx * 15) * 14);
  let centre = Math.floor(hy * 6);
  let base = Math.floor(fract(hy * 6) * 7);
  let around = Math.floor(hz * 10);
  const w = mix(0.017, 0.03, fract(hz * 10));
  if (squat) {
    if (family < 3) family += 3;
    if (family === 7 || family === 8 || family === 11 || family === 13) family = 12;
    base = 0;
    if (around === 5) around = 0;
  }
  let oy = 0, side = 0.3, up = 0.3, down = 0.3;
  if (family === 0) { oy = 0.14; side = 0.2; up = 0.26; down = 0.5; }
  else if (family === 1) { oy = 0.2; side = 0.2; up = 0.27; down = 0.58; }
  else if (family === 2) { oy = 0.08; side = 0.22; up = 0.32; down = 0.5; }
  else if (family === 4) { base = 0; if (around === 3 || around === 5) around = 1; }
  else if (family === 5) { end = 2; around = 0; }
  else if (family === 7) { oy = -0.03; down = 0.31; centre = 0; around = 0; if (base === 4) base = 0; }
  else if (family === 8) { oy = 0.05; side = 0.22; up = 0.34; down = 0.48; end = 12; }
  else if (family === 9) { side = 0.26; up = 0.26; down = 0.26; end = 10; base = 0; }
  else if (family === 10) { side = 0.29; up = 0.29; down = 0.29; end = 1; base = 0; }
  else if (family === 11) { oy = 0.12; side = 0.26; up = 0.28; down = 0.52; base = 0; }
  else if (family === 12) { side = 0.27; up = 0.27; down = 0.27; end = 10; base = 0; }
  else if (family === 13) { oy = 0.06; side = 0.21; up = 0.24; down = 0.46; }
  else if (family === 14) { side = 0.28; up = 0.28; down = 0.28; end = 9; base = 0; around = 8; }
  const foot = oy - down;
  const tg = fract(hx * 37);

  const evalFn = (mx, my, out) => {
    let white = 1e3, linen = 1e3, third = 1e3;
    let px = mx, py = my - oy;
    if (family === 7) {
      white = Math.min(seg(mx, my, -0.2, -0.26, 0.2, 0.2, 0.8 * w), seg(mx, my, 0.2, -0.26, -0.2, 0.2, 0.8 * w));
      white = Math.min(white, box(mx, my - 0.02, 0.8 * w, 0.36));
      white = Math.min(white, Math.max(Math.abs(hypot(mx - 0.085, my - 0.29) - 0.085) - 0.7 * w, -mx - w));
    } else if (family === 11) {
      white = box(px, py + 0.11, 0.95 * w, 0.41);
      const ax = Math.abs(px);
      const droop = -0.085 * Math.sin(clamp(ax / side, 0, 1) * 1.5708);
      white = Math.min(white, Math.max(Math.abs(py - droop) - 0.9 * w, ax - side));
      third = Math.min(third, Math.min(seg(px, py, -0.04, -0.04, 0.04, 0.04, 0.008),
                                       seg(px, py, -0.04, 0.04, 0.04, -0.04, 0.008)));
      const vpx = ax - 0.14, vpy = py + 0.16;
      linen = Math.min(linen, Math.max(Math.abs(vpx - 0.03 * Math.sin(vpy * 22)) - 0.006, Math.abs(vpy) - 0.18));
      third = Math.min(third, Math.min(hypot(ax - 0.17, py + 0.14) - 0.016, hypot(ax - 0.20, py + 0.24) - 0.015));
    } else {
      if (family === 4) {
        const tx = SQRT1_2 * (px + py), ty = SQRT1_2 * (-px + py);
        px = tx; py = ty;
      }
      white = Math.min(arm(Math.abs(px), py, side, w, end), arm(py, px, up, w, end));
      white = Math.min(white, arm(-py, px, down, w, end));
    }
    if (family === 1 || family === 13) {
      white = Math.min(white, box(px, py - 0.15, 0.075, 0.8 * w));
      white = Math.min(white, seg(px, py, -0.09, -0.26, 0.09, -0.33, 0.8 * w));
      if (family === 13) {
        const rx = Math.abs(px);
        white = Math.min(white, seg(rx, py, 0, 0.38, 0.28, 0.18, 0.016));
        third = Math.min(third, Math.min(hypot(px, py - 0.42) - 0.018, hypot(rx - 0.28, py - 0.11) - 0.014));
        linen = Math.min(linen, seg(rx, py, 0.28, 0.17, 0.28, 0.12, 0.005));
      }
    } else if (family === 2) {
      white = Math.min(white, box(px, py - 0.18, 0.12, 0.8 * w));
    } else if (family === 5) {
      const qx = Math.abs(px) - 0.17, qy = Math.abs(py) - 0.17;
      linen = Math.min(box(qx, qy, 0.012, 0.06), box(qx, qy, 0.06, 0.012));
    } else if (family === 6) {
      white = Math.min(white, Math.abs(hypot(px, py) - 0.17) - 0.7 * w);
    } else if (family === 8) {
      const uy = py - 0.18;
      white = Math.min(white, arm(Math.abs(px), uy, 0.145, 0.82 * w, 12));
      third = Math.min(third, Math.min(hypot(px, py) - 1.1 * w, hypot(Math.abs(px) - side, py) - 0.8 * w));
      third = Math.min(third, Math.min(hypot(px, py - up) - 0.8 * w, hypot(px, py + down) - 0.8 * w));
      third = Math.min(third, hypot(Math.abs(px) - 0.145, uy) - 0.65 * w);
    } else if (family === 9 || family === 12) {
      const r = hypot(px, py);
      third = Math.min(third, Math.abs(r - 0.285) - 0.008);
      linen = Math.min(linen, Math.abs(r - 0.315) - 0.006);
      if (family === 12) third = Math.min(third, hypot(Math.abs(px) - 0.16, Math.abs(py) - 0.16) - 0.016);
    } else if (family === 10) {
      const rx = SQRT1_2 * (px + py) * 14, ry = SQRT1_2 * (-px + py) * 14;
      const hole = Math.min(Math.abs(fract(rx) - 0.5), Math.abs(fract(ry) - 0.5)) - 0.16;
      white = Math.max(white, -Math.max(hole, white + 0.012));
      const apx = Math.abs(px), apy = Math.abs(py);
      const tx = apx > apy ? apx : apy, ty = apx > apy ? apy : apx;
      third = Math.min(third, Math.min(hypot(tx - 0.31, ty) - 0.016, hypot(tx - 0.3, ty - 0.065) - 0.013));
    } else if (family === 14) {
      third = Math.min(third, Math.abs(hypot(px, py) - 0.325) - 0.007);
    }

    if (family !== 6) {
      if (centre === 1) third = Math.min(third, Math.abs(hypot(px, py) - 0.095) - 0.006);
      else if (centre === 2) white = Math.min(white, box(SQRT1_2 * (px + py), SQRT1_2 * (-px + py), 1.8 * w, 1.8 * w));
      else if (centre === 3) white = Math.min(white, hypot(px, py) - 2.1 * w);
      else if (centre === 4) linen = Math.min(linen, Math.max(hypot(px, py) - 0.11, 0.008 - white));
      else if (centre === 5) white = Math.max(white, 0.55 * w - hypot(px, py));
    }

    if (base === 1) {
      white = Math.min(white, box(mx, my - (foot - 0.03), 0.09, 0.03));
      white = Math.min(white, box(mx, my - (foot - 0.09), 0.15, 0.03));
      white = Math.min(white, box(mx, my - (foot - 0.15), 0.21, 0.03));
    } else if (base === 2) {
      linen = Math.min(linen, Math.max(Math.abs(hypot(mx, my - (foot - 0.2)) - 0.2) - 0.007, foot - 0.13 - my));
    } else if (base === 3) {
      const ky = my - (foot + 0.1);
      white = Math.min(white, Math.max(hypot(mx, ky) - 0.13, 0.115 - hypot(mx, ky - 0.055)));
    } else if (base === 4) {
      white = Math.min(white, Math.max(Math.abs(hypot(mx, my - (foot + 0.16)) - 0.16) - 0.75 * w, my - foot - 0.1));
    } else if (base === 5) {
      const ky = my - (foot - 0.085);
      const skull = Math.min(hypot(mx, ky) - 0.045, box(mx, ky + 0.042, 0.024, 0.02));
      linen = Math.min(linen, Math.max(skull, 0.012 - hypot(Math.abs(mx) - 0.018, ky)));
    } else if (base === 6) {
      const ax = Math.abs(mx), ay = my - foot;
      const v1 = Math.max(Math.abs(hypot(ax - 0.11, ay - 0.04) - 0.11) - 0.009, ay - 0.12);
      const v2 = Math.max(Math.abs(hypot(ax - 0.16, ay - 0.09) - 0.06) - 0.008, -(ay - 0.08));
      linen = Math.min(linen, Math.min(v1, Math.min(v2, hypot(mx, ay) - 0.035)));
      third = Math.min(third, hypot(ax - 0.16, ay - 0.11) - 0.014);
    }

    if (around === 1) {
      linen = Math.min(linen, hypot(Math.abs(px) - 0.115, Math.abs(py) - 0.115) - 0.02);
    } else if (around === 2) {
      const qx = Math.abs(px) - 0.12, qy = Math.abs(py) - 0.12;
      linen = Math.min(linen, Math.min(box(qx, qy, 0.007, 0.038), box(qx, qy, 0.038, 0.007)));
    } else if (around === 4) {
      third = Math.min(third, seg(Math.abs(px), Math.abs(py), 0.055, 0.055, 0.15, 0.15, 0.005));
    } else if (around === 5) {
      third = Math.min(third, seg(mx, my, -0.12, foot + 0.04, -0.27, oy - 0.06, 0.006));
      third = Math.min(third, seg(mx, my, -0.272, oy - 0.055, -0.285, oy - 0.01, 0.012));
      third = Math.min(third, seg(mx, my, 0.12, foot + 0.04, 0.27, oy - 0.06, 0.006));
      third = Math.min(third, box(mx - 0.276, my - (oy - 0.035), 0.018, 0.018));
    } else if (around === 6) {
      linen = Math.min(linen, Math.abs(Math.abs(px) / 0.36 + Math.abs(py) / 0.44 - 1) * 0.28 - 0.006);
    } else if (around === 7) {
      const apx = Math.abs(px), apy = Math.abs(py);
      const r = hypot(apx, apy), ang = Math.atan2(apy, apx);
      const r1 = seg(apx, apy, 0.06, 0.06, 0.2, 0.2, 0.005);
      const r2 = seg(apx, apy, 0.07, 0.03, 0.19, 0.095, 0.004);
      const r3 = seg(apx, apy, 0.03, 0.07, 0.095, 0.19, 0.004);
      third = Math.min(third, Math.min(r1, Math.min(r2, r3)) + 0.003 * Math.sin(r * 70 + ang * 4));
    } else if (around === 8) {
      const qx = Math.abs(px) - 0.145, qy = Math.abs(py) - 0.145;
      const arc = Math.max(Math.abs(hypot(qx, qy) - 0.045) - 0.008, -qx - 0.01);
      linen = Math.min(linen, Math.min(arc, hypot(qx + 0.01, Math.abs(qy) - 0.044) - 0.011));
    } else if (around === 9) {
      const apx = Math.abs(px), apy = Math.abs(py);
      const qf = Math.min(hypot(apx - 0.14, apy) - 0.19, hypot(apx, apy - 0.18) - 0.2);
      linen = Math.min(linen, Math.abs(qf) - 0.007);
    }
    out[0] = white; out[1] = linen; out[2] = third;
  };

  const words = [];
  if (family === 7) {
    words.push([15, -0.26, -0.02, 0.095], [16, 0.26, -0.02, 0.095]);
  } else if (around === 3) {
    const a1 = tg < 0.48 ? 0 : (tg < 0.76 ? 12 : 9);
    const a2 = tg < 0.48 ? 1 : (tg < 0.76 ? 13 : 8);
    const a3 = tg < 0.48 ? 2 : (tg < 0.76 ? 12 : 14);
    const a4 = tg < 0.48 ? 3 : (tg < 0.76 ? 14 : 10);
    words.push([a1, -0.13, oy + 0.11, 0.082], [a2, 0.13, oy + 0.11, 0.082],
               [a3, -0.13, oy - 0.11, 0.082], [a4, 0.13, oy - 0.11, 0.082]);
  }
  return { evalFn, words };
}

function makeSeraph(seed) {
  const spread = mix(0.15, 0.42, seed);
  const cs = Math.cos(spread), ss = Math.sin(spread);
  const cm = Math.cos(-0.2), sm = Math.sin(-0.2);
  return (mx, my, out) => {
    const px = Math.abs(mx);
    const x1 = px - 0.06, y1 = my - 0.25;
    let white = ell(cs * x1 + ss * y1, -ss * x1 + cs * y1, 0.065, 0.2);
    const x2 = px - 0.21, y2 = my - 0.04;
    white = Math.min(white, ell(cm * x2 + sm * y2, -sm * x2 + cm * y2, 0.19, 0.07));
    const x3 = px - 0.06, y3 = my + 0.24;
    white = Math.min(white, ell(cs * x3 - ss * y3, ss * x3 + cs * y3, 0.065, 0.21));
    const face = hypot(mx, my - 0.03);
    white = Math.max(white, 0.082 - face);
    let linen = face - 0.065;
    linen = Math.max(linen, -(hypot(px - 0.024, my - 0.045) - 0.009));
    linen = Math.max(linen, -box(mx, my, 0.016, 0.004));
    out[0] = white; out[1] = linen; out[2] = Math.abs(face - 0.1) - 0.006;
  };
}

function makeMotif(kind, hx, hy, hz, squat, lines, prayersInfo) {
  const words = [];
  let evalFn;

  if (kind === 0) {
    // Golgotha
    evalFn = (mx, my, out) => {
      let white = box(mx, my - 0.05, 0.022, 0.42);
      white = Math.min(white, box(mx, my - 0.37, 0.07, 0.018));
      white = Math.min(white, box(mx, my - 0.24, 0.2, 0.022));
      white = Math.min(white, seg(mx, my, -0.085, -0.09, 0.085, -0.15, 0.02));
      white = Math.min(white, box(mx, my + 0.40, 0.10, 0.03));
      white = Math.min(white, box(mx, my + 0.46, 0.17, 0.03));
      if (hx < 0.6) white = Math.min(white, box(mx, my + 0.52, 0.24, 0.03));
      let skull = Math.min(hypot(mx, my + 0.455) - 0.04, box(mx, my + 0.495, 0.022, 0.018));
      skull = Math.max(skull, -(hypot(Math.abs(mx) - 0.016, my + 0.455) - 0.011));
      let cord = seg(mx, my, -0.13, -0.36, -0.27, 0.16, 0.006);
      cord = Math.min(cord, seg(mx, my, -0.272, 0.165, -0.284, 0.21, 0.013));
      cord = Math.min(cord, seg(mx, my, 0.13, -0.36, 0.27, 0.16, 0.006));
      cord = Math.min(cord, box(mx - 0.276, my - 0.185, 0.02, 0.02));
      if (hx > 0.45) {
        cord = Math.min(cord, Math.abs(hypot(Math.abs(mx) - 0.215, my - 0.24) - 0.026) - 0.006);
        cord = Math.min(cord, Math.abs(hypot(mx, my - 0.485) - 0.026) - 0.006);
      }
      out[0] = white; out[1] = skull; out[2] = cord;
    };
    words.push(
      [0, -0.3, 0.37, 0.085], [1, 0.3, 0.37, 0.085],
      [2, -0.11, 0.07, 0.075], [3, 0.11, 0.07, 0.075],
      [4, -0.2, 0.565, 0.075], [5, 0.21, 0.565, 0.075],
      [6, -0.33, -0.5, 0.07], [7, 0.33, -0.5, 0.07],
      [8, -0.345, 0.13, 0.07], [9, 0.345, 0.13, 0.07],
      [10, -0.22, -0.42, 0.068], [10, 0.22, -0.42, 0.068],
      [11, 0, -0.58, 0.065],
    );
  } else if (kind === 1) {
    // Krin (flowering cross)
    const c1 = Math.cos(0.5), s1 = Math.sin(0.5);
    const c2 = Math.cos(-0.8), s2 = Math.sin(-0.8);
    const c3 = Math.cos(0.9), s3 = Math.sin(0.9);
    evalFn = (mx, my, out) => {
      let white = box(mx, my - 0.1, 0.024, 0.42);
      white = Math.min(white, box(mx, my - 0.40, 0.07, 0.018));
      white = Math.min(white, box(mx, my - 0.27, 0.19, 0.022));
      white = Math.min(white, seg(mx, my, -0.085, -0.04, 0.085, -0.10, 0.02));
      const ax = Math.abs(mx);
      let vine = Math.max(Math.abs(hypot(ax - 0.17, my + 0.32) - 0.17) - 0.011, my + 0.32);
      vine = Math.min(vine, Math.max(Math.abs(hypot(ax - 0.255, my + 0.32) - 0.085) - 0.011, -(my + 0.32)));
      let rx = ax - 0.17, ry = my + 0.26;
      vine = Math.min(vine, ell(c1 * rx + s1 * ry, -s1 * rx + c1 * ry, 0.028, 0.06));
      rx = ax - 0.37; ry = my + 0.42;
      vine = Math.min(vine, ell(c2 * rx + s2 * ry, -s2 * rx + c2 * ry, 0.022, 0.05));
      rx = ax - 0.09; ry = my + 0.52;
      vine = Math.min(vine, ell(c3 * rx + s3 * ry, -s3 * rx + c3 * ry, 0.02, 0.045));
      let cord = Math.abs(hypot(ax - 0.21, my - 0.27) - 0.03) - 0.006;
      cord = Math.min(cord, Math.abs(hypot(mx, my - 0.545) - 0.03) - 0.006);
      if (hx > 0.5) vine = Math.min(vine, hypot(ax - 0.3, my - 0.5) - 0.02);
      out[0] = white; out[1] = vine; out[2] = cord;
    };
  } else if (kind === 2) {
    evalFn = makeSeraph(hx);
  } else if (kind === 3) {
    // Nika
    evalFn = (mx, my, out) => {
      const r = hypot(mx, my);
      const ring = Math.abs(r - 0.33) - 0.012;
      let white = Math.min(box(mx, my, 0.03, 0.24), box(mx, my, 0.24, 0.03));
      const amx = Math.abs(mx), amy = Math.abs(my);
      const ax = amx > amy ? amx : amy, ay = amx > amy ? amy : amx;
      if (hx < 0.5) white = Math.min(white, box(ax - 0.22, ay, 0.022, 0.075));
      else white = Math.min(white, hypot(ax - 0.245, ay) - 0.05);
      const qx = amx - 0.31, qy = amy - 0.5;
      out[1] = Math.min(box(qx, qy, 0.008, 0.045), box(qx, qy, 0.045, 0.008));
      if (hx < 0.5) { out[0] = Math.min(white, ring); out[2] = 1e3; }
      else { out[0] = white; out[2] = Math.abs(r - 0.33) - 0.006; }
    };
    const a1 = hx < 0.45 ? 0 : (hx < 0.74 ? 12 : 9);
    const a2 = hx < 0.45 ? 1 : (hx < 0.74 ? 13 : 8);
    const a3 = hx < 0.45 ? 2 : (hx < 0.74 ? 12 : 14);
    const a4 = hx < 0.45 ? 3 : (hx < 0.74 ? 14 : 10);
    words.push([a1, -0.13, 0.13, 0.085], [a2, 0.13, 0.13, 0.085],
               [a3, -0.13, -0.13, 0.085], [a4, 0.13, -0.13, 0.085]);
  } else if (kind === 4) {
    // Adam's skull & crossed bones
    evalFn = (mx, my, out) => {
      let skull = Math.min(hypot(mx, my - 0.1) - 0.17, box(mx, my + 0.07, 0.095, 0.075));
      skull = Math.max(skull, -(hypot(Math.abs(mx) - 0.07, my - 0.08) - 0.048));
      skull = Math.max(skull, -box(mx, my + 0.01, 0.018, 0.03));
      skull = Math.max(skull, -box(mod(mx, 0.045) - 0.0225, my + 0.115, 0.004, 0.03));
      const ax = Math.abs(mx);
      let bones = Math.min(seg(mx, my, -0.27, -0.42, 0.27, -0.2, 0.022), seg(mx, my, 0.27, -0.42, -0.27, -0.2, 0.022));
      bones = Math.min(bones, Math.min(hypot(ax - 0.27, my + 0.42) - 0.036, hypot(ax - 0.27, my + 0.2) - 0.036));
      out[0] = skull;
      out[1] = Math.min(bones, Math.min(box(mx, my - 0.47, 0.018, 0.13), box(mx, my - 0.5, 0.075, 0.018)));
      out[2] = 1e3;
    };
    words.push([6, -0.28, 0.45, 0.075], [7, 0.28, 0.45, 0.075]);
  } else if (kind === 5) {
    // Instruments of the Passion
    const c1 = Math.cos(-0.3), s1 = Math.sin(-0.3);
    const c2 = Math.cos(-0.15), s2 = Math.sin(-0.15);
    evalFn = (mx, my, out) => {
      const dx = mx - 0.05, dy = my - 0.02;
      const qx = c1 * dx + s1 * dy, qy = -s1 * dx + c1 * dy;
      let ladder = box(Math.abs(qx) - 0.07, qy, 0.009, 0.5);
      ladder = Math.min(ladder, Math.max(box(qx, mod(qy + 0.06, 0.12) - 0.06, 0.07, 0.007), Math.abs(qy) - 0.5));
      let white = seg(mx, my, -0.33, 0.05, -0.27, 0.45, 0.012);
      const hx2 = mx + 0.265, hy2 = my - 0.48;
      white = Math.min(white, box(c2 * hx2 + s2 * hy2, -s2 * hx2 + c2 * hy2, 0.075, 0.03));
      white = Math.min(white, seg(mx, my, 0.28, -0.38, 0.22, -0.6, 0.011));
      white = Math.min(white, seg(mx, my, 0.28, -0.38, 0.34, -0.6, 0.011));
      const jaws = Math.abs(hypot(mx - 0.28, my + 0.31) - 0.055) - 0.012;
      white = Math.min(white, Math.max(jaws, -box(mx - 0.28, my + 0.25, 0.014, 0.03)));
      const nx = mod(mx + 0.305, 0.07) - 0.035;
      let nails = Math.min(seg(nx, my, 0, -0.36, 0, -0.58, 0.006), box(nx, my + 0.35, 0.022, 0.009));
      nails = Math.max(nails, Math.abs(mx + 0.27) - 0.105);
      out[0] = white; out[1] = ladder; out[2] = nails;
    };
  } else if (kind === 6) {
    // Crown of thorns
    evalFn = (mx, my, out) => {
      const angle = Math.atan2(my, mx), r = hypot(mx, my);
      const twist = 0.022 * Math.sin(9 * angle);
      let white = (Math.abs(r - 0.27 - twist) - 0.013) * 0.7;
      const linen = (Math.abs(r - 0.27 + twist) - 0.013) * 0.7;
      const a = mod(angle + Math.PI, 0.4488) - 0.2244;
      white = Math.min(white, seg(r * Math.cos(a), r * Math.sin(a), 0.29, 0, 0.37, 0.025, 0.006));
      const qx = Math.abs(mx);
      let cord = seg(mx, my, 0, -0.17, 0, 0.15, 0.007);
      cord = Math.min(cord, seg(qx, my, 0, -0.17, 0.11, 0.12, 0.007));
      cord = Math.min(cord, Math.min(hypot(mx, my - 0.16) - 0.02, hypot(qx - 0.115, my - 0.13) - 0.02));
      out[0] = white; out[1] = linen; out[2] = cord;
    };
  } else if (kind === 7) {
    // Eight-pointed star
    evalFn = (mx, my, out) => {
      const a = box(mx, my, 0.25, 0.25);
      const b = box(SQRT1_2 * (mx + my), SQRT1_2 * (-mx + my), 0.25, 0.25);
      out[0] = Math.min(Math.abs(a), Math.abs(b)) - 0.013;
      out[2] = Math.abs(hypot(mx, my) - 0.13) - 0.006;
      let y = Math.min(box(mx, my, 0.016, 0.085), box(mx, my, 0.085, 0.016));
      if (hx > 0.5) {
        const amx = Math.abs(mx), amy = Math.abs(my);
        const px = amx > amy ? amx : amy, py = amx > amy ? amy : amx;
        y = Math.min(y, hypot(px - 0.3, py) - 0.016);
        y = Math.min(y, hypot(amx - 0.2, amy - 0.2) - 0.012);
      }
      out[1] = y;
    };
  } else if (kind === 8) {
    // Psalm / prayer panel
    const PITCH = 0.16, TALL = 0.115;
    const rule = 0.5 * lines * PITCH + 0.03;
    evalFn = (mx, my, out) => {
      out[0] = 1e3;
      out[1] = hypot(Math.abs(mx) - 0.38, Math.abs(my) - rule) - 0.016;
      out[2] = box(mx, Math.abs(my) - rule, 0.38, 0.005);
    };
    const pIdx = clamp(Math.floor(hx * prayersInfo.count), 0, prayersInfo.count - 1);
    const pAt = prayersInfo.at[pIdx], pLen = prayersInfo.len[pIdx];
    const startLine = Math.floor(hx * 40);
    for (let i = 0; i < lines; i++) {
      const row = pAt + (((lines - 1 - i + startLine) % pLen) + pLen) % pLen;
      const wy = (i + 0.5 - 0.5 * lines) * PITCH;
      words.push([row, 0, wy, TALL, 0.74]);
    }
  } else if (kind === 9) {
    // Several: six small crosses on a sampler
    const subs = [];
    for (let j = 0; j < 3; j++) for (let i = 0; i < 2; i++) {
      subs.push(makeRood(
        hash2(i + hx * 31, j + hx * 31),
        hash2(i * 1.7 + hy * 17, j * 1.7 + hy * 17),
        hash2(i * 2.3 + hz * 13, j * 2.3 + hz * 13),
        true,
      ).evalFn);
    }
    evalFn = (mx, my, out) => {
      const gx = (mx + 0.42) / 0.42, gy = (my + 0.645) / 0.43;
      const ix = Math.floor(gx), iy = Math.floor(gy);
      if (ix < 0 || ix > 1 || iy < 0 || iy > 2) { out[0] = out[1] = out[2] = 1e3; return; }
      subs[iy * 2 + ix]((gx - ix - 0.5) * 0.84, (gy - iy - 0.5) * 0.86, out);
      out[0] *= 0.5; out[1] *= 0.5; out[2] *= 0.5;
    };
  } else if (kind === 11) {
    // Ophanim
    const c1 = Math.cos(0.55), s1 = Math.sin(0.55);
    const cw = Math.cos(-0.45), sw = Math.sin(-0.45);
    evalFn = (mx, my, out) => {
      const r = hypot(mx, my), a = Math.atan2(my, mx);
      const ring1 = Math.abs(r - 0.27) - 0.018;
      const ring2 = Math.abs(ell(c1 * mx + s1 * my, -s1 * mx + c1 * my, 0.28, 0.16)) - 0.012;
      const ring3 = Math.abs(ell(c1 * mx - s1 * my, s1 * mx + c1 * my, 0.28, 0.16)) - 0.012;
      const wx = Math.abs(mx) - 0.23, wy = Math.abs(my) - 0.27;
      const wing = ell(cw * wx + sw * wy, -sw * wx + cw * wy, 0.055, 0.16);
      const starC = Math.min(box(mx, my, 0.015, 0.095), box(mx, my, 0.095, 0.015));
      const sector = mod(a + Math.PI, 0.7853982) - 0.3926991;
      const epx = r * Math.cos(sector) - 0.27, epy = r * Math.sin(sector);
      const eyes = ell(epx, epy, 0.013, 0.022);
      const pupil = hypot(epx, epy) - 0.007;
      out[0] = Math.min(Math.min(ring1, wing), starC);
      out[1] = Math.min(ring2, ring3);
      out[2] = Math.min(Math.max(eyes, -pupil), Math.abs(r - 0.12) - 0.006);
    };
  } else if (kind === 12) {
    // Polystavrion
    evalFn = (mx, my, out) => {
      const bound = box(mx, my, 0.36, 0.55);
      const rx = SQRT1_2 * (mx + my) * 4.2, ry = SQRT1_2 * (-mx + my) * 4.2;
      const cx = fract(rx) - 0.5, cy = fract(ry) - 0.5;
      const grid = Math.min(Math.abs(Math.abs(cx) - 0.5), Math.abs(Math.abs(cy) - 0.5)) / 4.2 - 0.006;
      const mcx = SQRT1_2 * (cx - cy) / 4.2, mcy = SQRT1_2 * (cx + cy) / 4.2;
      const cross = Math.min(box(mcx, mcy, 0.012, 0.068), box(mcx, mcy, 0.068, 0.012));
      const boss = Math.abs(mcx) + Math.abs(mcy) - 0.022;
      out[0] = Math.max(cross, bound);
      out[1] = Math.max(grid, bound);
      out[2] = Math.max(hx > 0.5 ? boss : hypot(mcx, mcy) - 0.018, bound);
    };
  } else if (kind === 13) {
    // Kupina (Burning Bush)
    evalFn = (mx, my, out) => {
      const ax = Math.abs(mx), ay = Math.abs(my);
      const rx = Math.abs(SQRT1_2 * (mx + my)), ry = Math.abs(SQRT1_2 * (-mx + my));
      const sq1 = Math.max(box(mx, my, 0.28, 0.28), 0.19 - hypot(ax - 0.28, ay - 0.28));
      const sq2 = Math.max(box(rx, ry, 0.28, 0.28), 0.19 - hypot(rx - 0.28, ry - 0.28));
      out[0] = Math.min(Math.abs(sq1) - 0.012, Math.min(box(mx, my, 0.018, 0.105), box(mx, my, 0.105, 0.018)));
      out[1] = Math.abs(sq2) - 0.012;
      out[2] = Math.min(Math.abs(hypot(mx, my) - 0.145) - 0.007,
                        Math.min(hypot(ax - 0.28, ay - 0.28) - 0.016, hypot(rx - 0.28, ry - 0.28) - 0.016));
    };
  } else if (kind === 14) {
    // Chalice (Potir)
    evalFn = (mx, my, out) => {
      const bowl = Math.max(hypot(mx, my - 0.16) - 0.19, my - 0.16);
      const rim = box(mx, my - 0.16, 0.195, 0.016);
      const stem = box(mx, my + 0.18, 0.025, 0.18);
      const knop = hypot(mx, my + 0.15) - 0.052;
      const foot = Math.min(box(mx, my + 0.37, 0.13, 0.026), box(mx, my + 0.43, 0.19, 0.028));
      const white = Math.min(Math.min(bowl, rim), Math.min(stem, Math.min(knop, foot)));
      const arch = Math.max(Math.abs(hypot(mx, my - 0.16) - 0.17) - 0.008, 0.16 - my);
      const apx = Math.abs(mx), apy = Math.abs(my - 0.28);
      const rays = Math.min(seg(apx, apy, 0.06, 0.06, 0.21, 0.21, 0.005),
                            Math.min(seg(apx, apy, 0.08, 0.03, 0.22, 0.09, 0.004), seg(apx, apy, 0.03, 0.08, 0.09, 0.22, 0.004)));
      const cord = Math.min(arch, Math.min(rays, Math.min(hypot(mx, my - 0.34) - 0.018, Math.abs(knop) - 0.006)));
      const linen = Math.min(box(mx, my - 0.08, 0.15, 0.014), Math.abs(hypot(mx, my + 0.15) - 0.065) - 0.005);
      out[0] = white; out[1] = linen; out[2] = cord;
    };
  } else if (kind === 15) {
    // Solomon's knot
    evalFn = (mx, my, out) => {
      let d1 = Math.abs(ell(mx, my, 0.29, 0.125)) - 0.018;
      let d2 = Math.abs(ell(mx, my, 0.125, 0.29)) - 0.018;
      if (mx * my > 0) d2 = Math.max(d2, 0.012 - d1);
      else d1 = Math.max(d1, 0.012 - d2);
      const rx = SQRT1_2 * (mx + my), ry = SQRT1_2 * (-mx + my);
      let d3 = Math.abs(ell(rx, ry, 0.28, 0.11)) - 0.013;
      let d4 = Math.abs(ell(rx, ry, 0.11, 0.28)) - 0.013;
      if (rx * ry > 0) d4 = Math.max(d4, 0.010 - d3);
      else d3 = Math.max(d3, 0.010 - d4);
      const r = hypot(mx, my);
      out[0] = Math.min(d1, d3); out[1] = Math.min(d2, d4);
      out[2] = Math.min(Math.abs(r - 0.33) - 0.008, r - 0.022);
    };
  } else if (kind === 16) {
    // Transfiguration Mandorla
    evalFn = (mx, my, out) => {
      const ax = Math.abs(mx), ay = Math.abs(my);
      const outer = Math.abs(hypot(ax + 0.32, ay) - 0.62) - 0.013;
      const innerM = Math.abs(hypot(ax + 0.28, ay) - 0.52) - 0.009;
      const s1 = Math.abs(box(mx, my, 0.16, 0.16)) - 0.010;
      const s2 = Math.abs(box(SQRT1_2 * (mx + my), SQRT1_2 * (-mx + my), 0.16, 0.16)) - 0.010;
      const cross = Math.min(box(mx, my, 0.018, 0.13), box(mx, my, 0.13, 0.018));
      const rays = Math.min(seg(ax, ay, 0.05, 0.05, 0.22, 0.28, 0.005), seg(ax, ay, 0.03, 0.08, 0.11, 0.36, 0.004));
      out[0] = Math.min(outer, cross); out[1] = Math.min(innerM, s1); out[2] = Math.min(s2, rays);
    };
  } else if (kind === 17) {
    // Semisvechnik
    evalFn = (mx, my, out) => {
      const stem = box(mx, my + 0.05, 0.020, 0.34);
      const foot = Math.min(box(mx, my + 0.37, 0.12, 0.026), box(mx, my + 0.43, 0.19, 0.026));
      const qy = my - 0.22;
      const r = hypot(mx, qy);
      let arcs = Math.min(Math.abs(r - 0.09), Math.min(Math.abs(r - 0.18), Math.abs(r - 0.27))) - 0.013;
      arcs = Math.max(arcs, qy);
      const fx = mod(mx + 0.045, 0.09) - 0.045;
      let cups = Math.max(Math.abs(my - 0.23) - 0.016, Math.abs(fx) - 0.022);
      cups = Math.max(cups, Math.abs(mx) - 0.295);
      const flames = Math.max(ell(fx, my - 0.31, 0.016, 0.036), Math.abs(mx) - 0.295);
      const linen = Math.min(hypot(mx, my + 0.14) - 0.036, box(mx, my - 0.23, 0.285, 0.007));
      out[0] = Math.min(Math.min(stem, foot), Math.min(arcs, cups));
      out[1] = linen; out[2] = flames;
    };
  } else if (kind === 18) {
    // Dove
    const cw = Math.cos(0.32), sw = Math.sin(0.32);
    evalFn = (mx, my, out) => {
      const ax = Math.abs(mx), ay = Math.abs(my);
      const wx = ax - 0.16, wy = my - 0.11;
      const wing = ell(cw * wx + sw * wy, -sw * wx + cw * wy, 0.18, 0.065);
      const body = ell(mx, my - 0.02, 0.062, 0.15);
      const tail = Math.max(Math.abs(mx) - 0.085 * clamp((my - 0.12) / 0.16, 0.2, 1), Math.abs(my - 0.21) - 0.08);
      const mand = Math.abs(hypot(ax + 0.32, ay) - 0.62) - 0.010;
      const halo = Math.abs(hypot(mx, my + 0.14) - 0.055) - 0.006;
      const rays = Math.min(seg(ax, my, 0.02, -0.18, 0.16, -0.44, 0.006),
                            seg(ax, my, 0, -0.19, 0, -0.48, 0.007));
      out[0] = Math.min(Math.min(wing, body), tail);
      out[1] = mand; out[2] = Math.min(halo, rays);
    };
  } else if (kind === 19) {
    // Arevakhach
    evalFn = (mx, my, out) => {
      const r = hypot(mx, my), a = Math.atan2(my, mx);
      const swirl = Math.sin(8 * a - 14 * r);
      const ring = Math.abs(r - 0.22) - 0.11;
      const blades = Math.max(ring, -swirl * 0.032 - 0.008);
      out[0] = Math.min(blades, Math.min(box(mx, my, 0.016, 0.085), box(mx, my, 0.085, 0.016)));
      out[1] = Math.abs(r - 0.34) - 0.008;
      out[2] = Math.min(Math.abs(r - 0.105) - 0.006, Math.abs(r - 0.365) - 0.005);
    };
  } else if (kind === 20) {
    // Parametric Dihedral Kaleidoscope SDF Synthesizer:
    // (order n in {4,6,8,12}) x (14 arm finials) x (5 core primitives) x (4 aureoles) = 1,120+ chalk motifs!
    const orders = [4, 6, 8, 12];
    const n = orders[Math.floor(hx * 4)];
    const end = Math.floor(hy * 14);
    const core = Math.floor(hz * 5);
    const aureole = Math.floor(fract(hx * 17.3 + hy * 9.7) * 4);
    const sec = (2 * Math.PI) / n;
    evalFn = (mx, my, out) => {
      const r = hypot(mx, my);
      let a = Math.atan2(my, mx);
      a = Math.abs(mod(a + 0.5 * sec, sec) - 0.5 * sec);
      const px = r * Math.cos(a), py = r * Math.sin(a);
      const len = n <= 6 ? 0.32 : 0.30;
      const aw = n <= 4 ? 0.024 : (n <= 6 ? 0.018 : 0.013);
      let white = arm(px, py, len, aw, end);
      if (core === 0) white = Math.min(white, r - 0.065);
      else if (core === 1) white = Math.min(white, Math.abs(r - 0.11) - 0.016);
      else if (core === 2) white = Math.min(white, Math.abs(px - 0.16) - 0.014);
      else if (core === 3) white = Math.min(white, ell(px - 0.17, py, 0.095, 0.042));
      else white = Math.min(white, Math.max(Math.abs(r - 0.20) - 0.020, py - 0.06));
      let linen = Math.abs(r - 0.365) - 0.009;
      if (aureole === 1) linen = Math.min(linen, hypot(px - 0.25, py - 0.08) - 0.024);
      else if (aureole === 2) linen = Math.min(linen, Math.abs(px - 0.31) - 0.008);
      else if (aureole === 3) linen = Math.min(linen, Math.abs(r - 0.24) - 0.008);
      let cord = Math.min(Math.abs(r - 0.09) - 0.006, hypot(px - 0.35, py) - 0.020);
      if (aureole === 0 || aureole === 3) cord = Math.min(cord, Math.abs(r - 0.39) - 0.006);
      out[0] = white; out[1] = linen; out[2] = cord;
    };
  } else {
    return makeRood(hx, hy, hz, squat);
  }
  return { evalFn, words };
}

function makeCalvary(hx, hy) {
  const cKind = Math.floor(hx * 4);
  if (cKind === 1) {
    // Tall 1x2 Tree of Life (Vazon) Pillar sprouting from a Eucharistic Chalice
    const evalFn = (mx, my, out) => {
      const ax = Math.abs(mx);
      // Ornate chalice base
      let white = Math.min(
        box(mx, my + 1.12, 0.22, 0.032),
        box(mx, my + 0.96, 0.042, 0.16),
        Math.max(ell(mx, my + 0.66, 0.24, 0.20), my + 0.62)
      );
      // Tall fluted trunk + 3 symmetrical pairs of scrolling branches & buds
      white = Math.min(white, box(mx, my - 0.14, 0.028, 0.66));
      let linen = Math.abs(hypot(mx, my + 0.96) - 0.068) - 0.012;
      let cord = Math.abs(hypot(mx, my + 0.72) - 0.14) - 0.009;
      for (const [by, bw, bh] of [[-0.24, 0.27, 0.20], [0.22, 0.29, 0.22], [0.68, 0.23, 0.18]]) {
        white = Math.min(white, seg(ax, my, 0.02, by, bw, by + bh, 0.020));
        white = Math.min(white, ell(ax - bw, my - (by + bh + 0.03), 0.062, 0.045));
        linen = Math.min(linen, seg(ax, my, 0.04, by + 0.04, bw * 0.76, by + bh * 0.55, 0.012));
        cord = Math.min(cord, hypot(ax - bw, my - (by + bh + 0.03)) - 0.024);
      }
      // Crowning flowering cross at apex
      white = Math.min(white, box(mx, my - 1.04, 0.024, 0.20), box(mx, my - 1.06, 0.16, 0.024));
      cord = Math.min(cord, Math.abs(hypot(mx, my - 1.06) - 0.11) - 0.008);
      out[0] = white; out[1] = linen; out[2] = cord;
    };
    const words = [[0, -0.24, 1.18, 0.074], [1, 0.24, 1.18, 0.074], [2, -0.24, -1.24, 0.070], [3, 0.24, -1.24, 0.070]];
    return { evalFn, words, title: 'Tree of Life Pillar' };
  }
  if (cKind === 2) {
    // Tall 1x2 Seven-Branch Sanctuary Candelabrum (Semisvechnik)
    const evalFn = (mx, my, out) => {
      const ax = Math.abs(mx);
      let white = Math.min(box(mx, my + 1.14, 0.25, 0.036), box(mx, my + 1.06, 0.16, 0.036), box(mx, my - 0.04, 0.026, 0.96));
      let linen = Math.abs(hypot(mx, my + 0.60) - 0.075) - 0.012;
      let cord = Math.abs(hypot(mx, my - 0.05) - 0.070) - 0.010;
      for (let k = 1; k <= 3; k++) {
        const bx = k * 0.105, yLow = -0.35 + k * 0.22, yTop = 0.72 - k * 0.08;
        white = Math.min(white, seg(ax, my, 0.02, yLow, bx, yLow + 0.14, 0.017));
        white = Math.min(white, seg(ax, my, bx, yLow + 0.14, bx, yTop, 0.017));
        white = Math.min(white, box(ax - bx, my - yTop, 0.034, 0.018));
        // Taper & flame
        linen = Math.min(linen, box(ax - bx, my - (yTop + 0.08), 0.015, 0.065));
        cord = Math.min(cord, ell(ax - bx, my - (yTop + 0.19), 0.022, 0.045));
      }
      // Central crown candle + radiant nimbus
      linen = Math.min(linen, box(mx, my - 0.96, 0.018, 0.075));
      cord = Math.min(cord, ell(mx, my - 1.09, 0.028, 0.056), Math.abs(hypot(mx, my - 1.06) - 0.14) - 0.008);
      out[0] = white; out[1] = linen; out[2] = cord;
    };
    const words = [[12, -0.25, 1.20, 0.072], [13, 0.25, 1.20, 0.072], [15, -0.26, -0.82, 0.078], [16, 0.26, -0.82, 0.078]];
    return { evalFn, words, title: 'Seven-Branch Semisvechnik' };
  }
  if (cKind === 3) {
    // Tall 1x2 Cathedral Belfry & Kokoshnik Cupola Tower
    const evalFn = (mx, my, out) => {
      const ax = Math.abs(mx);
      // Base portal + twin pillars + 3 tiered kokoshnik ogee gables
      let white = Math.min(
        box(mx, my + 1.14, 0.30, 0.04),
        box(ax - 0.24, my + 0.44, 0.026, 0.68),
        box(mx, my - 0.24, 0.28, 0.028),
        box(ax - 0.18, my - 0.44, 0.024, 0.22)
      );
      // Hanging sanctuary bell inside belfry arch
      white = Math.min(white, Math.max(ell(mx, my + 0.38, 0.11, 0.16), my + 0.34), box(mx, my + 0.28, 0.125, 0.022));
      let linen = Math.abs(ell(mx, my + 0.64, 0.19, 0.22)) - 0.014;
      linen = Math.min(linen, hypot(mx, my + 0.20) - 0.024);
      // Onion cupola + tall crowning cross
      const dome = Math.max(ell(mx, my - 0.72, 0.18, 0.22), -(my - 0.56));
      white = Math.min(white, dome, box(mx, my - 1.08, 0.022, 0.20), box(mx, my - 1.12, 0.12, 0.022));
      let cord = Math.min(Math.abs(ell(mx, my - 0.72, 0.12, 0.22)) - 0.008, Math.abs(hypot(mx, my - 0.24) - 0.09) - 0.008);
      cord = Math.min(cord, hypot(ax - 0.24, my - 0.26) - 0.032, Math.abs(hypot(mx, my - 1.12) - 0.11) - 0.008);
      out[0] = white; out[1] = linen; out[2] = cord;
    };
    const words = [[4, -0.22, 1.24, 0.068], [5, 0.22, 1.24, 0.068], [0, -0.20, -0.84, 0.074], [1, 0.20, -0.84, 0.074]];
    return { evalFn, words, title: 'Cathedral Belfry Tower' };
  }
  const seraphEval = makeSeraph(hx);
  const serOut = [1e3, 1e3, 1e3];
  const evalFn = (mx, my, out) => {
    let white = box(mx, my - 0.01, 0.025, 0.74);
    white = Math.min(white, box(mx, my - 0.54, 0.115, 0.020));
    white = Math.min(white, box(mx, my - 0.28, 0.255, 0.025));
    white = Math.min(white, seg(mx, my, -0.11, -0.24, 0.11, -0.34, 0.021));
    white = Math.min(white, Math.min(hypot(Math.abs(mx) - 0.255, my - 0.28) - 0.032, hypot(mx, my - 0.75) - 0.032));
    white = Math.min(white, box(mx, my + 0.76, 0.115, 0.036));
    white = Math.min(white, box(mx, my + 0.84, 0.195, 0.036));
    white = Math.min(white, box(mx, my + 0.92, 0.275, 0.036));
    const rock = Math.max(box(mx, my + 1.07, 0.325, 0.125), 0.118 - hypot(mx, my + 1.115));
    white = Math.min(white, rock);
    const caveArch = Math.max(Math.abs(hypot(mx, my + 1.115) - 0.118) - 0.008, -1.18 - my);
    const sky = my + 1.075;
    let skull = Math.min(hypot(mx, sky) - 0.044, box(mx, sky + 0.040, 0.024, 0.018));
    skull = Math.max(skull, -(hypot(Math.abs(mx) - 0.017, sky + 0.002) - 0.011));
    const bones = Math.min(seg(mx, my, -0.075, -1.165, 0.075, -1.125, 0.008),
                           seg(mx, my, 0.075, -1.165, -0.075, -1.125, 0.008));
    let linen = Math.min(Math.min(skull, bones), caveArch);
    let cord = seg(mx, my, -0.145, -0.72, -0.305, 0.44, 0.0075);
    cord = Math.min(cord, seg(mx, my, -0.307, 0.445, -0.324, 0.515, 0.016));
    cord = Math.min(cord, seg(mx, my, 0.145, -0.72, 0.305, 0.44, 0.0075));
    cord = Math.min(cord, box(mx - 0.312, my - 0.475, 0.022, 0.026));
    const cpx = Math.abs(mx), cpy = Math.abs(my - 0.28);
    cord = Math.min(cord, Math.abs(hypot(cpx, cpy) - 0.145) - 0.007);
    cord = Math.min(cord, Math.min(seg(cpx, cpy, 0.06, 0.06, 0.20, 0.20, 0.0055),
                                   Math.min(seg(cpx, cpy, 0.07, 0.03, 0.19, 0.095, 0.0045),
                                            seg(cpx, cpy, 0.03, 0.07, 0.095, 0.19, 0.0045))));
    if (my > 0.78) {
      seraphEval(mx / 0.56, (my - 1.07) / 0.56, serOut);
      white = Math.min(white, serOut[0] * 0.56);
      linen = Math.min(linen, serOut[1] * 0.56);
      cord = Math.min(cord, serOut[2] * 0.56);
    }
    out[0] = white; out[1] = linen; out[2] = cord;
  };
  const lc = hy < 0.52;
  const words = [
    [4, -0.26, 1.08, 0.074], [5, 0.26, 1.08, 0.074],
    [0, -0.27, 0.54, 0.082], [1, 0.27, 0.54, 0.082],
    [8, -0.35, 0.20, 0.070], [9, 0.35, 0.20, 0.070],
    [2, -0.125, 0.07, 0.076], [3, 0.125, 0.07, 0.076],
    [lc ? 12 : 9, -0.24, -0.14, 0.076], [lc ? 13 : 8, 0.24, -0.14, 0.076],
    [lc ? 12 : 14, -0.24, -0.52, 0.076], [lc ? 14 : 10, 0.24, -0.52, 0.076],
    [6, -0.33, -0.84, 0.068], [7, 0.33, -0.84, 0.068],
    [10, -0.22, -0.99, 0.066], [10, 0.22, -0.99, 0.066],
    [11, 0, -1.27, 0.066],
  ];
  return { evalFn, words, title: 'Great Schema Golgotha Calvary' };
}

// Horizontal 2x1 Choir & Sanctuary Lintels spanning two side-by-side panels
// seamlessly (m in [-0.91..0.91] x [-0.65..0.65]).
function makeLintel(hx, hy, hz, prayersInfo) {
  const kind = Math.floor(hx * 3);
  const seraphEval = makeSeraph(hy);
  const tmp = [1e3, 1e3, 1e3];

  if (kind === 0) {
    // 1. Cherubic Choir Lintel: central inscribed plaque flanked by twin Seraphim.
    const evalFn = (mx, my, out) => {
      const ax = Math.abs(mx);
      // Central stepped liturgical cartouche plaque
      let white = Math.abs(box(mx, my, 0.36, 0.42)) - 0.018;
      white = Math.min(white, box(mx, my - 0.46, 0.020, 0.10), box(mx, my - 0.49, 0.08, 0.020));
      let linen = Math.abs(box(mx, my, 0.30, 0.36)) - 0.010;
      let cord = Math.min(
        hypot(ax - 0.36, Math.abs(my) - 0.42) - 0.028,
        Math.abs(box(mx, my, 0.84, 0.56)) - 0.010
      );
      // Twin outstretched Six-Winged Seraphim left & right
      const sx = ax - 0.60;
      if (Math.abs(sx) < 0.28) {
        seraphEval(sx / 0.58, my / 0.58, tmp);
        white = Math.min(white, tmp[0] * 0.58);
        linen = Math.min(linen, tmp[1] * 0.58);
        cord = Math.min(cord, tmp[2] * 0.58);
      }
      out[0] = white; out[1] = linen; out[2] = cord;
    };
    const pIdx = prayersInfo ? Math.floor(hz * prayersInfo.count) : 0;
    const pAt = prayersInfo ? prayersInfo.at[pIdx] : 17;
    const pLen = prayersInfo ? prayersInfo.len[pIdx] : 2;
    const words = [
      [pAt, 0, 0.14, 0.068, 0.56],
      [pAt + (1 % pLen), 0, -0.14, 0.068, 0.56],
      [0, -0.60, 0.44, 0.072], [1, 0.60, 0.44, 0.072],
    ];
    return { evalFn, words, title: 'Cherubic Choir Lintel' };
  }

  if (kind === 1) {
    // 2. Twin-Medallion Trisagion Lintel: central radiant cross-mandorla + twin side roundels.
    const evalFn = (mx, my, out) => {
      const ax = Math.abs(mx), ay = Math.abs(my);
      const r0 = hypot(mx, my);
      // Central cross inside braided mandorla
      let white = Math.min(box(mx, my, 0.032, 0.34), box(mx, my, 0.28, 0.032));
      white = Math.min(white, Math.abs(r0 - 0.38) - 0.020);
      // Twin flanking roundels with 8-point rosettes
      const dx = ax - 0.58, r1 = hypot(dx, my);
      white = Math.min(white, Math.abs(r1 - 0.24) - 0.018);
      const rot = Math.min(box(dx, my, 0.020, 0.16), box(dx, my, 0.16, 0.020));
      white = Math.min(white, rot);
      let linen = Math.min(
        Math.abs(r0 - 0.44) - 0.012,
        Math.abs(r1 - 0.18) - 0.010,
        seg(ax, ay, 0.36, 0.16, 0.46, 0.42, 0.012)
      );
      let cord = Math.min(
        Math.abs(r0 - 0.24) - 0.008,
        hypot(dx, ay - 0.36) - 0.032,
        hypot(ax - 0.36, my) - 0.030,
        Math.abs(r1 - 0.28) - 0.008
      );
      out[0] = white; out[1] = linen; out[2] = cord;
    };
    const words = [
      [4, -0.58, 0.44, 0.074], [5, 0.58, 0.44, 0.074],
      [0, -0.18, 0.18, 0.082], [1, 0.18, 0.18, 0.082],
      [2, -0.18, -0.18, 0.082], [3, 0.18, -0.18, 0.082],
      [15, -0.58, -0.44, 0.078], [16, 0.58, -0.44, 0.078],
    ];
    return { evalFn, words, title: 'Twin-Medallion Trisagion Lintel' };
  }

  // 3. Paschal Braided Arcade Lintel: triple sanctuary ogee arches with central cross & twin chalices.
  const evalFn = (mx, my, out) => {
    const ax = Math.abs(mx);
    // Horizontal architrave + 4 sanctuary columns + triple ogee arches
    let white = Math.min(
      box(mx, my + 0.46, 0.82, 0.030),
      box(ax - 0.76, my + 0.04, 0.026, 0.42),
      box(ax - 0.26, my + 0.04, 0.024, 0.42)
    );
    // Central arch + flanking arches
    const archC = Math.max(Math.abs(ell(mx, my - 0.18, 0.26, 0.30)) - 0.020, -(my - 0.16));
    const archS = Math.max(Math.abs(ell(ax - 0.51, my - 0.14, 0.25, 0.26)) - 0.018, -(my - 0.12));
    white = Math.min(white, archC, archS);
    // Central flowering cross + flanking sanctuary chalices
    white = Math.min(white, box(mx, my + 0.06, 0.024, 0.26), box(mx, my - 0.04, 0.16, 0.024));
    const cx = ax - 0.51;
    white = Math.min(white,
      box(cx, my + 0.34, 0.09, 0.018),
      box(cx, my + 0.24, 0.022, 0.10),
      Math.max(ell(cx, my + 0.08, 0.11, 0.10), my + 0.06)
    );
    let linen = Math.min(
      Math.abs(ell(mx, my - 0.18, 0.21, 0.24)) - 0.010,
      Math.abs(ell(cx, my - 0.14, 0.20, 0.20)) - 0.010
    );
    let cord = Math.min(
      hypot(mx, my - 0.48) - 0.034,
      hypot(cx, my - 0.40) - 0.028,
      hypot(cx, my + 0.02) - 0.032,
      Math.abs(hypot(mx, my - 0.04) - 0.12) - 0.008
    );
    out[0] = white; out[1] = linen; out[2] = cord;
  };
  const words = [
    [0, -0.14, 0.24, 0.070], [1, 0.14, 0.24, 0.070],
    [15, -0.51, 0.22, 0.074], [16, 0.51, 0.22, 0.074],
  ];
  return { evalFn, words, title: 'Paschal Sanctuary Arcade Lintel' };
}

// Stage 3+: Monumental 2x2 icons spanning 4 panels seamlessly (6 grand families).
function makeMonument(hx, hy, hz) {
  const kind = Math.floor(hx * 6);
  const seraphEval = makeSeraph(hy);
  const tmp = [1e3, 1e3, 1e3];

  if (kind === 0) {
    // 1. Grand Great-Schema Calvary & Four Corner Seraphim.
    const evalFn = (mx, my, out) => {
      let white = box(mx, my - 0.02, 0.044, 0.96);
      white = Math.min(white, box(mx, my - 0.66, 0.22, 0.032));
      white = Math.min(white, box(mx, my - 0.28, 0.48, 0.042));
      white = Math.min(white, seg(mx, my, -0.22, -0.30, 0.22, -0.46, 0.034));
      // Medallion finials on cross arms
      white = Math.min(white, hypot(Math.abs(mx) - 0.49, my - 0.28) - 0.056);
      white = Math.min(white, hypot(mx, my - 0.98) - 0.056);
      // Grand stepped Golgotha & cave
      white = Math.min(white, box(mx, my + 0.90, 0.24, 0.05));
      white = Math.min(white, box(mx, my + 1.00, 0.38, 0.05));
      white = Math.min(white, box(mx, my + 1.10, 0.54, 0.05));
      const rock = Math.max(box(mx, my + 1.24, 0.62, 0.11), 0.16 - hypot(mx, my + 1.26));
      white = Math.min(white, rock);
      let linen = Math.max(Math.abs(hypot(mx, my + 1.26) - 0.16) - 0.012, -1.34 - my);
      // Adam's skull inside the cave
      const sky = my + 1.22;
      let skull = Math.min(hypot(mx, sky) - 0.055, box(mx, sky + 0.048, 0.03, 0.022));
      skull = Math.max(skull, -(hypot(Math.abs(mx) - 0.022, sky) - 0.014));
      linen = Math.min(linen, skull);
      // Grand spear & sponge-reed + radiant mandorla around crossing
      let cord = seg(mx, my, -0.26, -0.84, -0.58, 0.56, 0.012);
      cord = Math.min(cord, seg(mx, my, -0.584, 0.57, -0.61, 0.68, 0.025));
      cord = Math.min(cord, seg(mx, my, 0.26, -0.84, 0.58, 0.56, 0.012));
      cord = Math.min(cord, box(mx - 0.59, my - 0.61, 0.034, 0.042));
      const cpx = Math.abs(mx), cpy = Math.abs(my - 0.28);
      const cr = hypot(cpx, cpy);
      cord = Math.min(cord, Math.abs(cr - 0.28) - 0.012);
      linen = Math.min(linen, Math.abs(cr - 0.34) - 0.009);
      cord = Math.min(cord, Math.min(seg(cpx, cpy, 0.10, 0.10, 0.36, 0.36, 0.008),
                                     Math.min(seg(cpx, cpy, 0.12, 0.05, 0.34, 0.17, 0.006),
                                              seg(cpx, cpy, 0.05, 0.12, 0.17, 0.34, 0.006))));
      // Four Seraphim in the four corners of the 2x2 field
      const sx = Math.abs(mx) - 0.56, sy = Math.abs(my) - 0.94;
      if (Math.abs(sx) < 0.34 && Math.abs(sy) < 0.42) {
        seraphEval(sx / 0.62, sy / 0.62, tmp);
        white = Math.min(white, tmp[0] * 0.62);
        linen = Math.min(linen, tmp[1] * 0.62);
        cord = Math.min(cord, tmp[2] * 0.62);
      }
      out[0] = white; out[1] = linen; out[2] = cord;
    };
    const words = [
      [4, -0.34, 1.18, 0.105], [5, 0.34, 1.18, 0.105],
      [0, -0.44, 0.64, 0.115], [1, 0.44, 0.64, 0.115],
      [2, -0.22, 0.04, 0.105], [3, 0.22, 0.04, 0.105],
      [12, -0.42, -0.22, 0.10], [13, 0.42, -0.22, 0.10],
      [12, -0.42, -0.58, 0.10], [14, 0.42, -0.58, 0.10],
      [6, -0.66, -1.04, 0.095], [7, 0.66, -1.04, 0.095],
      [11, 0, -1.36, 0.088],
    ];
    return { evalFn, words, title: 'Grand Calvary & Four Seraphim' };
  }

  if (kind === 1) {
    // 2. Grand Burning Bush (Kupina) Star-Mandorla & Interlaced Rings.
    const evalFn = (mx, my, out) => {
      const ax = Math.abs(mx), ay = Math.abs(my);
      const rx = Math.abs(SQRT1_2 * (mx + my)), ry = Math.abs(SQRT1_2 * (-mx + my));
      const r = hypot(mx, my);
      // Giant double concave 8-point star
      const sq1 = Math.max(box(mx, my, 0.66, 0.66), 0.44 - hypot(ax - 0.66, ay - 0.66));
      const sq2 = Math.max(box(rx, ry, 0.66, 0.66), 0.44 - hypot(rx - 0.66, ry - 0.66));
      let white = Math.min(Math.abs(sq1) - 0.022, Math.abs(r - 0.72) - 0.018);
      // Central flowering Greek cross
      white = Math.min(white, Math.min(box(mx, my, 0.036, 0.28), box(mx, my, 0.28, 0.036)));
      white = Math.min(white, hypot(ax - 0.28, ay) - 0.048, hypot(ax, ay - 0.28) - 0.048);
      let linen = Math.min(Math.abs(sq2) - 0.022, Math.abs(r - 0.78) - 0.012);
      // Inner mandorla rings + 8 corner medallions
      let cord = Math.min(Math.abs(r - 0.36) - 0.012, Math.abs(r - 0.56) - 0.010);
      cord = Math.min(cord, hypot(ax - 0.66, ay - 0.66) - 0.034, hypot(rx - 0.66, ry - 0.66) - 0.034);
      // Upper and lower trefoil arch medallions filling the tall 2x2 height
      const uy = ay - 1.04;
      const arch = Math.abs(hypot(mx, uy) - 0.22) - 0.016;
      const archCross = Math.min(box(mx, uy, 0.022, 0.13), box(mx, uy, 0.13, 0.022));
      white = Math.min(white, archCross);
      linen = Math.min(linen, arch);
      cord = Math.min(cord, Math.abs(hypot(ax - 0.48, ay - 1.02) - 0.11) - 0.010);
      white = Math.min(white, hypot(ax - 0.48, ay - 1.02) - 0.042);
      out[0] = white; out[1] = linen; out[2] = cord;
    };
    const words = [
      [0, -0.20, 0.20, 0.105], [1, 0.20, 0.20, 0.105],
      [2, -0.20, -0.20, 0.105], [3, 0.20, -0.20, 0.105],
      [15, -0.58, 0, 0.12], [16, 0.58, 0, 0.12],
      [4, -0.26, 1.30, 0.095], [5, 0.26, 1.30, 0.095],
    ];
    return { evalFn, words, title: 'Grand Burning Bush Mandorla' };
  }

  if (kind === 2) {
    // 3. Grand Quincunx Interlace Medallion & Chi-Rho Seal.
    const evalFn = (mx, my, out) => {
      const ax = Math.abs(mx), ay = Math.abs(my);
      const r0 = hypot(mx, my);
      let dC = Math.abs(r0 - 0.44) - 0.028;
      const dx = ax - 0.46, dy = ay - 0.66;
      const r1 = hypot(dx, dy);
      let dQ = Math.abs(r1 - 0.34) - 0.024;
      if (mx * my > 0) dQ = Math.max(dQ, 0.018 - dC);
      else dC = Math.max(dC, 0.018 - dQ);
      let chi = Math.min(seg(mx, my, -0.20, -0.24, 0.20, 0.24, 0.024), seg(mx, my, 0.20, -0.24, -0.20, 0.24, 0.024));
      chi = Math.min(chi, box(mx, my, 0.024, 0.32));
      chi = Math.min(chi, Math.max(Math.abs(hypot(mx - 0.09, my - 0.24) - 0.09) - 0.022, -mx - 0.02));
      const qCross = Math.min(box(dx, dy, 0.022, 0.18), box(dx, dy, 0.18, 0.022));
      const white = Math.min(Math.min(dC, chi), qCross);
      const linen = Math.min(dQ, Math.abs(r1 - 0.26) - 0.010);
      let cord = Math.min(Math.abs(r0 - 0.50) - 0.010, Math.abs(hypot(mx, ay - 1.16) - 0.12) - 0.012);
      cord = Math.min(cord, hypot(ax - 0.72, my) - 0.045, hypot(mx, ay - 1.16) - 0.045);
      out[0] = white; out[1] = linen; out[2] = cord;
    };
    const words = [
      [15, -0.26, 0, 0.11], [16, 0.26, 0, 0.11],
      [0, -0.46, 1.12, 0.095], [1, 0.46, 1.12, 0.095],
      [2, -0.46, -1.12, 0.095], [3, 0.46, -1.12, 0.095],
    ];
    return { evalFn, words, title: 'Grand Quincunx & Chi-Rho Seal' };
  }

  if (kind === 3) {
    // 4. Grand Twelve-Fold Cathedral Rose Window & Corner Tetramorph Medallions.
    const evalFn = (mx, my, out) => {
      const ax = Math.abs(mx), ay = Math.abs(my);
      const r = hypot(mx, my);
      const sec = Math.PI / 6;
      const a = Math.abs(mod(Math.atan2(my, mx) + 0.5 * sec, sec) - 0.5 * sec);
      const px = r * Math.cos(a), py = r * Math.sin(a);
      // 12 radial spokes + outer trefoil petal arches + inner cross
      let white = Math.min(Math.abs(r - 0.74) - 0.024, Math.abs(r - 0.34) - 0.018);
      white = Math.min(white, seg(px, py, 0.12, 0, 0.74, 0, 0.016));
      white = Math.min(white, Math.abs(hypot(px - 0.56, py) - 0.12) - 0.014);
      white = Math.min(white, Math.min(box(mx, my, 0.028, 0.24), box(mx, my, 0.24, 0.028)));
      let linen = Math.min(Math.abs(r - 0.80) - 0.012, Math.abs(r - 0.54) - 0.010);
      // Upper/lower cathedral spire medallions
      const cy = ay - 1.08;
      linen = Math.min(linen, Math.abs(hypot(mx, cy) - 0.20) - 0.016);
      white = Math.min(white, Math.min(box(mx, cy, 0.020, 0.12), box(mx, cy, 0.12, 0.020)));
      let cord = Math.min(hypot(px - 0.56, py) - 0.036, Math.abs(hypot(ax - 0.54, ay - 1.04) - 0.13) - 0.012);
      cord = Math.min(cord, hypot(ax - 0.54, ay - 1.04) - 0.042, Math.abs(r - 0.14) - 0.010);
      out[0] = white; out[1] = linen; out[2] = cord;
    };
    const words = [
      [0, -0.54, 1.04, 0.090], [1, 0.54, 1.04, 0.090],
      [2, -0.54, -1.04, 0.090], [3, 0.54, -1.04, 0.090],
      [15, -0.22, 0.22, 0.095], [16, 0.22, 0.22, 0.095],
    ];
    return { evalFn, words, title: 'Twelve-Fold Cathedral Rose Window' };
  }

  if (kind === 4) {
    // 5. Grand Kokoshnik Iconostasis Facade & Suspended Panikadilo Chandelier.
    const evalFn = (mx, my, out) => {
      const ax = Math.abs(mx);
      // Twin sanctuary columns + architrave + triple onion cupolas
      let white = Math.min(
        box(mx, my + 1.20, 0.78, 0.045),
        box(ax - 0.68, my + 0.16, 0.042, 1.02),
        box(mx, my - 0.42, 0.76, 0.036)
      );
      // Central ogee dome + flanking domes + cross finials
      for (const [dx, dy, dw, dh] of [[0, 0.76, 0.30, 0.34], [0.50, 0.60, 0.19, 0.22]]) {
        const px = dx === 0 ? mx : ax - dx;
        white = Math.min(white, Math.max(ell(px, my - dy, dw, dh), -(my - (dy - dh * 0.55))));
        white = Math.min(white, box(px, my - (dy + dh + 0.12), 0.022, 0.15), box(px, my - (dy + dh + 0.16), 0.10, 0.022));
      }
      // Grand suspended panikadilo chandelier inside the sanctuary bay
      white = Math.min(white, box(mx, my + 0.18, 0.024, 0.54), box(mx, my + 0.18, 0.44, 0.028), box(mx, my - 0.12, 0.30, 0.024));
      let linen = Math.min(
        seg(ax, my, 0, 0.42, 0.42, -0.16, 0.012),
        seg(ax, my, 0, 0.20, 0.28, 0.12, 0.012),
        Math.abs(ell(mx, my + 0.68, 0.42, 0.46)) - 0.016
      );
      let cord = Math.min(
        hypot(mx, my + 0.80) - 0.055,
        Math.abs(hypot(mx, my + 0.18) - 0.12) - 0.010,
        hypot(ax - 0.40, my + 0.08) - 0.038,
        hypot(ax - 0.20, my + 0.08) - 0.034
      );
      out[0] = white; out[1] = linen; out[2] = cord;
    };
    const words = [
      [0, -0.36, -0.68, 0.105], [1, 0.36, -0.68, 0.105],
      [4, -0.44, 1.18, 0.095], [5, 0.44, 1.18, 0.095],
    ];
    return { evalFn, words, title: 'Grand Kokoshnik Iconostasis' };
  }

  // 6. Grand Tree of Jesse & Radiant Pantocrator Cross.
  const evalFn = (mx, my, out) => {
    const ax = Math.abs(mx);
    // Chalice root & trunk
    let white = Math.min(
      box(mx, my + 1.20, 0.34, 0.042),
      box(mx, my + 1.00, 0.06, 0.18),
      Math.max(ell(mx, my + 0.72, 0.34, 0.24), my + 0.68),
      box(mx, my - 0.12, 0.036, 0.78)
    );
    let linen = Math.abs(hypot(mx, my + 0.76) - 0.20) - 0.012;
    let cord = Math.abs(hypot(mx, my + 1.00) - 0.09) - 0.010;
    // 3 flourishing tiers of scrolling acanthus branches + medallion fruits
    for (const [by, bx, bh, mr] of [[-0.28, 0.56, 0.24, 0.15], [0.24, 0.60, 0.24, 0.15], [0.74, 0.46, 0.20, 0.13]]) {
      white = Math.min(white, seg(ax, my, 0.03, by, bx, by + bh, 0.024));
      linen = Math.min(linen, Math.abs(hypot(ax - bx, my - (by + bh)) - mr) - 0.016);
      white = Math.min(white, box(ax - bx, my - (by + bh), 0.018, mr * 0.58), box(ax - bx, my - (by + bh), mr * 0.58, 0.018));
      cord = Math.min(cord, hypot(ax - bx * 0.52, my - (by + bh * 0.45)) - 0.036);
    }
    // Crowning radiant cross at the tree's summit
    white = Math.min(white, box(mx, my - 1.06, 0.032, 0.24), box(mx, my - 1.08, 0.22, 0.032));
    cord = Math.min(cord, Math.abs(hypot(mx, my - 1.08) - 0.18) - 0.012);
    out[0] = white; out[1] = linen; out[2] = cord;
  };
  const words = [
    [0, -0.34, 1.18, 0.105], [1, 0.34, 1.18, 0.105],
    [2, -0.52, -1.04, 0.095], [3, 0.52, -1.04, 0.095],
  ];
  return { evalFn, words, title: 'Grand Tree of Jesse' };
}

// Compute the full chalk + meta buffers + vector word placements for one panel
// on the CPU using Lipschitz-exact 2x2 coarse-to-fine SDF evaluation.
// Returns [chalkUint8, metaUint8, wordsList].
export function chalkBoard(x, y, part, plan, prayersInfo) {
  const chalk = new Uint8Array(W * H * 4);
  const meta = new Uint8Array(W * H * 4);
  const wordsOut = [];

  const sp = plan.span | 0;
  let spanIdX = x, spanIdY = y;
  if (sp === 1 || sp === 2) spanIdY = Math.floor(y / 2) * 2;
  else if (sp === 7 || sp === 8) spanIdX = Math.floor(x / 2) * 2;
  else if (sp >= 3) {
    spanIdX = Math.floor(x / 2) * 2;
    spanIdY = Math.floor(y / 2) * 2;
  }

  // How the panel is worked: one of 16 MODES, the plain ones oftener.
  const how = hash2(spanIdX * 1.37 + 21.7 + part * 2.9, spanIdY * 1.37 + 21.7 + part * 2.9);
  let mode = how < 0.16 ? 0 : (how < 0.23 ? 1 : (how < 0.29 ? 2 : (how < 0.36 ? 3 : (how < 0.43 ? 4 : (how < 0.49 ? 5 : (how < 0.55 ? 6
           : Math.min(15, 7 + Math.floor((how - 0.55) / 0.05))))))));
  if (sp > 0 && (mode === 1 || mode === 3)) mode = how < 0.3 ? 0 : 5;

  // Build the 1..4 pieces in this panel.
  const cut = plan.cut;
  const pieceSpecs = [];
  if (sp === 1 || sp === 2) {
    pieceSpecs.push({
      piece: 0, offX: 0, offY: sp === 1 ? 0.75 : -0.75,
      reachX: CARTOUCHE_FB[0], reachY: CARTOUCHE_FB[1],
      k: 1, wide: false, sidX: spanIdX * 4, sidY: spanIdY * 4,
      i0: 0, j0: 0, i1: W, j1: H,
    });
  } else if (sp === 7 || sp === 8) {
    pieceSpecs.push({
      piece: 0, offX: sp === 8 ? -0.5 : 0.5, offY: 0,
      reachX: LINTEL_FB[0], reachY: LINTEL_FB[1],
      k: 1, wide: true, sidX: spanIdX * 4, sidY: spanIdY * 4,
      i0: 0, j0: 0, i1: W, j1: H,
    });
  } else if (sp >= 3) {
    const right = sp === 4 || sp === 6;
    const top = sp === 5 || sp === 6;
    pieceSpecs.push({
      piece: 0, offX: right ? -0.5 : 0.5, offY: top ? -0.75 : 0.75,
      reachX: MONUMENT_FB[0], reachY: MONUMENT_FB[1],
      k: 1, wide: false, sidX: spanIdX * 4, sidY: spanIdY * 4,
      i0: 0, j0: 0, i1: W, j1: H,
    });
  } else if (cut < 0.2) {
    // Four quarters split around m = (0, 0) -> (i = 233.5, j = 333.5)
    for (const sy of [-1, 1]) for (const sx of [-1, 1]) {
      const piece = 1 + (sx > 0 ? 1 : 0) + 2 * (sy > 0 ? 1 : 0);
      pieceSpecs.push({
        piece,
        offX: sx * PANEL_FB[0] * 0.5, offY: sy * PANEL_FB[1] * 0.5,
        reachX: PANEL_FB[0] * 0.5, reachY: PANEL_FB[1] * 0.5,
        k: 2, wide: false,
        sidX: spanIdX * 4 + sx + 0.37, sidY: spanIdY * 4 + sy + 0.37,
        i0: sx < 0 ? 0 : 234, i1: sx < 0 ? 234 : W,
        j0: sy < 0 ? 0 : 334, j1: sy < 0 ? 334 : H,
      });
    }
  } else if (cut < 0.42) {
    // Two horizontal halves
    for (const sy of [-1, 1]) {
      const piece = 1 + (sy > 0 ? 1 : 0);
      pieceSpecs.push({
        piece,
        offX: 0, offY: sy * PANEL_FB[1] * 0.5,
        reachX: PANEL_FB[0], reachY: PANEL_FB[1] * 0.5,
        k: 1, wide: true,
        sidX: spanIdX * 4 + 0.5 + 0.11, sidY: spanIdY * 4 + sy + 0.11,
        i0: 0, i1: W,
        j0: sy < 0 ? 0 : 334, j1: sy < 0 ? 334 : H,
      });
    }
  } else {
    pieceSpecs.push({
      piece: 0, offX: 0, offY: 0,
      reachX: PANEL_FB[0], reachY: PANEL_FB[1],
      k: 1, wide: false, sidX: spanIdX * 4, sidY: spanIdY * 4,
      i0: 0, j0: 0, i1: W, j1: H,
    });
  }

  const out = [1e3, 1e3, 1e3];
  const encodeByte = (d) => {
    const v = 0.5 - d * 50;
    return v <= 0 ? 0 : v >= 1 ? 255 : Math.round(v * 255);
  };
  const counted = mode === 3;

  let boardTitle = '';
  for (const ps of pieceSpecs) {
    const keyX = ps.sidX + part * 17, keyY = ps.sidY + part * 5;
    const rare = hash2(keyX * 2.3 + 1.7, keyY * 2.3 + 1.7);
    const metal = (rare < 0.18 || mode === 4 || mode === 6 || mode === 10 || mode === 14 || mode === 15)
      ? 1 + Math.floor(fract(rare * 7.3) * 3) : 0;
    const lay = Math.floor(hash2(keyX * 0.77 + 9.1, keyY * 0.77 + 9.1) * 4);
    const pearls = (hash2(keyX * 1.9 + 11.3, keyY * 1.9 + 11.3) < 0.42 || mode === 5) ? 255 : 0;

    const meta0 = mode + 16 * ps.piece;
    const meta1 = lay + 4 * metal;

    // Fill meta across this piece's region.
    for (let j = ps.j0; j < ps.j1; j++) {
      let idx = (j * W + ps.i0) * 4;
      for (let i = ps.i0; i < ps.i1; i++, idx += 4) {
        meta[idx] = meta0;
        meta[idx + 1] = meta1;
        meta[idx + 2] = pearls;
        meta[idx + 3] = 255;
      }
    }

    const pick = hash2(keyX, keyY);
    let kind, f = 1, lines = 7;
    if (ps.wide) {
      lines = 3;
      if (pick < 0.34) { kind = 10; f = 0.78; }
      else if (pick < 0.43) { kind = 3; f = 0.85; }
      else if (pick < 0.51) { kind = 7; f = 0.8; }
      else if (pick < 0.59) { kind = 6; f = 0.78; }
      else if (pick < 0.67) { kind = 11; f = 0.72; }
      else if (pick < 0.75) { kind = 13; f = 0.76; }
      else if (pick < 0.82) { kind = 15; f = 0.78; }
      else if (pick < 0.89) { kind = 19; f = 0.76; }
      else if (pick < 0.94) { kind = 2; f = 0.62; }
      else kind = 8;
    } else {
      kind = pick < 0.24 ? 10 : pick < 0.36 ? 20 : pick < 0.41 ? 9 : pick < 0.45 ? 0 : pick < 0.49 ? 1 : pick < 0.53 ? 2
           : pick < 0.56 ? 3 : pick < 0.60 ? 4 : pick < 0.64 ? 5 : pick < 0.68 ? 6 : pick < 0.72 ? 7
           : pick < 0.76 ? 11 : pick < 0.79 ? 12 : pick < 0.82 ? 13 : pick < 0.85 ? 14 : pick < 0.88 ? 15
           : pick < 0.91 ? 16 : pick < 0.94 ? 17 : pick < 0.965 ? 18 : pick < 0.985 ? 19 : 8;
      if (ps.k > 1 && (kind === 8 || kind === 9 || kind === 12 || kind === 14 || kind === 16 || kind === 17)) kind = 10;
    }
    if (counted && kind === 8) kind = 10;

    let unit = sp > 0 ? 1 : f / ps.k;
    const swap = sp === 0 && kind !== 0 && kind !== 4 && kind !== 8 && hash2(keyX + 2.2, keyY + 2.2) < 0.15;
    const hx = hash2(keyX * 1.31 + 5.5, keyY * 1.31 + 5.5);
    const hy = hash2(keyX * 0.63 + 2.9, keyY * 0.63 + 2.9);
    const hz = hash2(keyX * 1.93 + 7.1, keyY * 1.93 + 7.1);

    const built = (sp === 7 || sp === 8)
      ? makeLintel(hx, hy, hz, prayersInfo)
      : sp >= 3
        ? makeMonument(hx, hy, hz)
        : sp > 0
          ? makeCalvary(hx, hy)
          : makeMotif(kind, hx, hy, hz, ps.wide, lines, prayersInfo);

    if (built.title) boardTitle = built.title;
    const { evalFn, words } = built;

    // Collect vector word placements in board coordinates (skip for counted cross-stitch).
    if (!counted && words.length) {
      for (const wSpec of words) {
        const [row, wx, wy, wh, maxW] = wSpec;
        const bx = 233.5 + (ps.offX + wx * unit) * 400;
        const by = 333.5 + (ps.offY + wy * unit) * 400;
        const high = wh * unit * 400;
        const capW = maxW ? maxW * unit * 400 : high * 6;
        if (bx >= -120 && bx <= W + 120 && by >= -80 && by <= H + 80) {
          wordsOut.push({ row, x: bx, y: by, high, maxW: capW });
        }
      }
    }

    // Active pixel bounding box for this piece inside the reach margin.
    const margin = 0.02 / ps.k;
    const rxLim = ps.reachX - margin, ryLim = ps.reachY - margin;
    const xStart = Math.max(ps.i0, Math.floor(233.5 + (ps.offX - rxLim) * 400));
    const xEnd = Math.min(ps.i1, Math.ceil(233.5 + (ps.offX + rxLim) * 400));
    const yStart = Math.max(ps.j0, Math.floor(333.5 + (ps.offY - ryLim) * 400));
    const yEnd = Math.min(ps.j1, Math.ceil(333.5 + (ps.offY + ryLim) * 400));
    if (xStart >= xEnd || yStart >= yEnd) continue;

    const invUnit = 1 / unit;
    const evalAt = (i, j) => {
      let mx = (i - 233.5) / 400, my = (j - 333.5) / 400;
      if (counted) {
        mx = (Math.floor(mx * COUNT) + 0.5) / COUNT;
        my = (Math.floor(my * COUNT) + 0.5) / COUNT;
      }
      const qx = mx - ps.offX, qy = my - ps.offY;
      if (Math.abs(qx) >= rxLim || Math.abs(qy) >= ryLim) {
        out[0] = out[1] = out[2] = 1e3;
        return;
      }
      evalFn(qx * invUnit, qy * invUnit, out);
      if (sp === 0) {
        out[0] *= unit; out[1] *= unit; out[2] *= unit;
        if (swap) { const t = out[0]; out[0] = out[1]; out[1] = t; }
      }
    };

    const writePix = (i, j) => {
      const idx = (j * W + i) * 4;
      chalk[idx] = encodeByte(out[0]);
      chalk[idx + 1] = encodeByte(out[1]);
      chalk[idx + 2] = encodeByte(out[2]);
    };

    // Lipschitz-exact 4x4 coarse-to-fine SDF evaluation.
    // A 4x4 block's max distance from its nearest corner is 2*sqrt(2)/400 = 0.00707;
    // with margin 0.022 (> 3x that bound + 0.01 half-band), any block whose 4 corners
    // all lie strictly outside (> 0.022) or strictly deep inside (< -0.022) has constant
    // 0 or 255 across all 16 pixels, while boundary blocks evaluate every pixel exact.
    if (counted) {
      // Counted cross-stitch (mode 3) only samples 10px cell centers in punchChalk,
      // and every pixel inside a 10x10 square shares identical quantized coordinates.
      const GRID = (PAD + 26 + 200) % 10;
      const first = (v) => Math.floor((v - GRID) / 10) * 10 + GRID;
      for (let j = first(yStart); j < yEnd; j += 10) {
        const cy = j + 5;
        if (cy < yStart || cy >= yEnd) continue;
        for (let i = first(xStart); i < xEnd; i += 10) {
          const cx = i + 5;
          if (cx < xStart || cx >= xEnd) continue;
          evalAt(cx, cy);
          writePix(cx, cy);
        }
      }
      continue;
    }
    const bw = xEnd - xStart, bh = yEnd - yStart;
    const cw = (bw >> 2) + 2, ch = (bh >> 2) + 2;
    const cBuf = new Float32Array(cw * ch * 3);
    for (let cj = 0; cj < ch; cj++) {
      const j = Math.min(yEnd - 1, yStart + (cj << 2));
      for (let ci = 0; ci < cw; ci++) {
        const i = Math.min(xEnd - 1, xStart + (ci << 2));
        evalAt(i, j);
        const o = (cj * cw + ci) * 3;
        cBuf[o] = out[0]; cBuf[o + 1] = out[1]; cBuf[o + 2] = out[2];
        writePix(i, j);
      }
    }

    const THRESH = 0.022;
    for (let cj = 0; cj < ch - 1; cj++) {
      const j0 = yStart + (cj << 2);
      if (j0 >= yEnd) break;
      const jLim = Math.min(yEnd, j0 + 4);
      for (let ci = 0; ci < cw - 1; ci++) {
        const i0 = xStart + (ci << 2);
        if (i0 >= xEnd) break;
        const iLim = Math.min(xEnd, i0 + 4);
        const o00 = (cj * cw + ci) * 3;
        const o10 = o00 + 3;
        const o01 = o00 + cw * 3;
        const o11 = o01 + 3;

        let needExact = false;
        let b0 = 0, b1 = 0, b2 = 0;
        for (let c = 0; c < 3; c++) {
          const v00 = cBuf[o00 + c], v10 = cBuf[o10 + c], v01 = cBuf[o01 + c], v11 = cBuf[o11 + c];
          const mn = Math.min(v00, v10, v01, v11);
          const mx = Math.max(v00, v10, v01, v11);
          if (mn > THRESH) {
            if (c === 0) b0 = 0; else if (c === 1) b1 = 0; else b2 = 0;
          } else if (mx < -THRESH) {
            if (c === 0) b0 = 255; else if (c === 1) b1 = 255; else b2 = 255;
          } else {
            needExact = true;
            break;
          }
        }
        if (!needExact) {
          if (b0 || b1 || b2) {
            for (let j = j0; j < jLim; j++) {
              let p = (j * W + i0) * 4;
              for (let i = i0; i < iLim; i++, p += 4) {
                chalk[p] = b0; chalk[p + 1] = b1; chalk[p + 2] = b2;
              }
            }
          }
        } else {
          for (let j = j0; j < jLim; j++) {
            for (let i = i0; i < iLim; i++) {
              if (i === i0 && j === j0) continue;
              evalAt(i, j);
              writePix(i, j);
            }
          }
        }
      }
    }
  }

  return [chalk, meta, wordsOut, boardTitle];
}
