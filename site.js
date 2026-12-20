// grift.rs: the tabs, the embroidered cloth behind them, and the
// two interpreters (grift, Ruthenian) the tabs talk to.

const TABS = ['home', 'grift', 'ruthenian', 'linguistics', 'ratatui'];
const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ═══════════════════════════════════════════════════════════════════════
// The cloth: a stitch planner and a fragment shader that embroider an endless great-schema
// robe and light it. The cloth is cut into panels, some of them again into
// halves or quarters; each is sewn with a motif chosen by hashing where it
// is and how many times it has been unpicked, so the cloth never repeats.
// It is black wool twill with white silk laid on it, hanging in
// folds by a candle.
// ═══════════════════════════════════════════════════════════════════════

// What is embroidered in letters. The long ones run along the bands between
// panels and fill the panels of text; the short ones stand around the
// crosses.
const SEWN_WORDS = [
  'СВѦТЫЙ БОЖЕ ✠ СВѦТЫЙ КРѢПКІЙ ✠ СВѦТЫЙ БЕЗСМЕРТНЫЙ ✠ ПОМИЛУЙ НАСЪ ✠ ',
  'ІС', 'ХС', 'НИ', 'КА', 'ЦРЬ', 'СЛВЫ', 'МЛ', 'РБ', 'К', 'Т',
  'ГОСПОДИ ІИСУСЕ ХРІСТЕ ✠ СЫНЕ БОЖІЙ ✠ ПОМИЛУЙ МѦ ГРѢШНАГО ✠ ',
  'КРЕСТУ ТВОЕМУ ПОКЛАНѦЕМСѦ ВЛАДЫКО ✠ И СВѦТОЕ ВОСКРЕСЕНІЕ ТВОЕ СЛАВИМЪ ✠ ',
  'ДА ВОСКРЕСНЕТЪ БОГЪ ✠ И РАСТОЧАТСѦ ВРАЗИ ЕГО ✠ ',
  'СВѦТЪ СВѦТЪ СВѦТЪ ГОСПОДЬ САВАОѲЪ ✠ ИСПОЛНЬ НЕБО И ЗЕМЛѦ СЛАВЫ ТВОЕѦ ✠ ',
  'РАДУЙСѦ ЧЕСТНЫЙ И ЖИВОТВОРѦЩІЙ КРЕСТЕ ✠ ПРОГОНѦЙ БѢСЫ СИЛОЮ ТВОЕЮ ✠ ',
  'Г', 'Г А', 'Ф', 'Х', 'П', 'А', 'Ѡ',
];
// The atlas of words is this many of its row heights wide.
const ATLAS_SPAN = 32;

// Digitise a liturgical motif in hoop coordinates (400x600 units, y upwards).
// 54 families: 35 cross traditions (0..34) + 19 Great Schema & sacred motifs (35..53).
// A move without thread is a trim and jump, not a line across the work.
// style: 0 = white silk, 1 = linen, 2 = metallic ore, 3 = couched high-sheen metal.
const SACRED_START = 35;
const MOTIF_NAMES = [
  'Greek Cross', 'Three-Barred Great Schema Cross', 'Patriarchal Cross', 'Orthodox Slanted-Foot Cross',
  'Anchor Cross', 'Saltire Cross', 'Jerusalem Cross', 'Flowering Cross',
  'Cross of St. Euphrosyne', 'Bolnisi Cross', 'Armenian Khachkar', 'Coptic Pierced Cross',
  'Celtic High Cross', 'Maltese Eight-Pointed Cross', 'Cross of St. Nino (Grapevine)', 'Serbian Ocila Cross',
  'Novgorodian Korsun Cross', 'Russian Roofed Golubets Cross', 'Cross of Lorraine', 'Papal Triple-Barred Cross',
  'Ethiopian Lalibela Cross', 'Canterbury Cross', 'St. Brigid Woven Sunwheel', 'Cross of St. James (Santiago)',
  'Burning Bush (Kupina) Star-Cross',
  'St. Andrew Saltire Wreath', 'Imperial Tetragrammic Cross', 'Cross Pattee Alisee (Shield)',
  'Armenian Eternity Cross (Arevakhach)', 'Cross of St. Peter & Keys', 'Cross of St. Anthony (Tau)',
  'Korsun Cross with Tsata Crescent', 'Kievan Enkolpion Reliquary Cross', 'Moline Fleuronnee Mariner Cross',
  'Celtic Triquetra Trinity Cross',
  'Chi-Rho in Braided Wreath', 'Golgotha with Lance & Reed', 'Six-Winged Seraph',
  'Cherubim Thrones Wheel (Ophanim)', 'Crown of Thorns & Three Nails', "Adam's Skull & Crossed Bones",
  'Instruments of the Passion', 'Eucharistic Chalice (Potir)', "Solomon's Endless Knot",
  'Transfiguration Mandorla', 'Quilted Polystavrion Medallion',
  'Monastic Prayer Rope (Chotki)', 'Double-Headed Byzantine Eagle', 'Descending Holy Spirit Dove',
  'Liturgical Ripida (Hexapterygon)', 'Byzantine Tree of Life', 'Pelican in Her Piety',
  'Seven-Branched Menorah (Semisvechnik)', 'Miniature Great Schema Analav',
];
const ORE_NAMES = ['', 'gold', 'silver', 'copper'];

function punchCross(seed) {
  const tape = [];
  let last = [200, 300];
  function move(to, width = 0, silk = 1, style = 0) {
    const distance = Math.hypot(to[0] - last[0], to[1] - last[1]);
    if (distance > 0.01) tape.push({ from: last, to, width, silk, style, beats: width ? 1 : 2 + distance / 20 });
    last = to;
  }
  function run(path, width, silk, bean = false, style = 0) {
    move(path[0]);
    for (const point of path.slice(1)) {
      const prev = last;
      move(point, width, silk, style);
      if (bean) {
        move(prev, width, silk, style);
        move(point, width, silk, style);
      }
    }
  }
  const samples = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n, i));
  // A centre walk to stabilise the wool, then alternating rail penetrations.
  // Split broad columns into staggered tatami rows to avoid long floats.
  function column(a, b, radius, flare = 0, silk = 1, style = 0) {
    const dx = b[0] - a[0], dy = b[1] - a[1], length = Math.hypot(dx, dy);
    if (length < 1e-4) return;
    const point = (t, offset) => [a[0] + t * dx - offset * dy / length, a[1] + t * dy + offset * dx / length];
    const rail = t => radius + t * flare;
    run(samples(Math.ceil(length / 12), t => point(1 - t, 0)), 2.8, 0.46, false, style === 0 ? 1 : style);
    if (radius + flare <= 15) {
      run(samples(Math.ceil(length / 2.2), (t, i) => point(t, (i % 2 ? 1 : -1) * rail(t))), 3.7, silk, false, style);
    } else {
      const rows = Math.ceil(length / 3.2);
      for (let i = 0; i <= rows; i++) {
        const t = i / rows, w = rail(t);
        const row = [point(t, -w)];
        for (let x = -w + 6 + (i % 3) * 6; x < w - 3; x += 18) row.push(point(t, x));
        row.push(point(t, w));
        if (i % 2) row.reverse();
        for (const p of row) move(p, 3.5, silk, style);
      }
    }
  }
  // Curved satin ribbon along an arc (used for Chi-Rho loop & Seraph feathers).
  function curvedSatin(pts, r0, r1, silk = 0.94, style = 0) {
    if (pts.length < 2) return;
    run(pts, 2.6, 0.46, false, 1);
    const out = [];
    for (let i = 0; i < pts.length; i++) {
      const p0 = pts[Math.max(0, i - 1)], p1 = pts[Math.min(pts.length - 1, i + 1)];
      const dx = p1[0] - p0[0], dy = p1[1] - p0[1], len = Math.hypot(dx, dy) || 1;
      const t = i / (pts.length - 1), w = r0 + (r1 - r0) * t, s = i % 2 ? 1 : -1;
      out.push([pts[i][0] - s * w * dy / len, pts[i][1] + s * w * dx / len]);
    }
    run(out, 3.7, silk, false, style);
  }
  // Couched goldwork (v prikrep): parallel metallic bars tacked by staggered diamond ties.
  // Couched goldwork (v prikrep) & or nue ("shaded gold"): parallel laid metallic cords
  // crossed by silk ties whose spacing varies to sculpt chiaroscuro light and shadow.
  function couchedBar(a, b, radius, flare = 0, style = 3, shaded = false) {
    const dx = b[0] - a[0], dy = b[1] - a[1], length = Math.hypot(dx, dy);
    if (length < 1e-4) return;
    const point = (t, offset) => [a[0] + t * dx - offset * dy / length, a[1] + t * dy + offset * dx / length];
    const rail = t => radius + t * flare;
    const cords = Math.max(3, Math.round(radius / 2.2) * 2 + 1);
    const segs = Math.max(4, Math.ceil(length / 18));
    for (let c = 0; c < cords; c++) {
      const u = cords > 1 ? (2 * c / (cords - 1) - 1) : 0;
      const pts = samples(segs, t => point(c % 2 ? 1 - t : t, u * rail(c % 2 ? 1 - t : t)));
      run(pts, 3.3, 0.88, false, style);
    }
    if (shaded) {
      // Or nue: dense white/linen silk ties at the ends & mid-crest, opening to pure gold between.
      let t = 0.04;
      let idx = 0;
      while (t < 0.96) {
        const shade = 0.5 + 0.5 * Math.cos(Math.PI * 2 * t);
        const w = rail(t);
        const step = (4.2 + 11.0 * (1 - shade)) / length;
        run([point(t, -w * 0.96), point(t, w * 0.96)], 2.3 + 0.7 * shade, 0.94, false, idx % 3 === 0 ? 1 : 0);
        t += Math.max(0.02, step);
        idx++;
      }
      return;
    }
    const ties = Math.max(3, Math.floor(length / 13));
    for (let i = 1; i < ties; i++) {
      const t = i / ties, w = rail(t);
      const off = ((i % 2) - 0.5) * 4.5;
      run([point(t, -w * 0.92), point(t, w * 0.92)], 2.2, 0.95, false, 0);
      if (Math.abs(off) < w) run([point(t - 0.02, off - 3), point(t + 0.02, off + 3)], 2.1, 0.95, false, style);
    }
  }
  // Metallic bullion / purl coils (kanitel'): tightly packed angled metallic wire turns.
  function bullion(a, b, radius = 4.5, style = 3) {
    const dx = b[0] - a[0], dy = b[1] - a[1], length = Math.hypot(dx, dy);
    if (length < 1e-4) return;
    const nx = -dy / length, ny = dx / length, tx = dx / length, ty = dy / length;
    run([a, b], 2.4, 0.45, false, 1);
    const coils = Math.max(4, Math.ceil(length / 3.0));
    for (let i = 0; i <= coils; i++) {
      const t = i / coils;
      const cx = a[0] + t * dx, cy = a[1] + t * dy;
      const slant = radius * 0.36;
      const p0 = [cx - nx * radius - tx * slant, cy - ny * radius - ty * slant];
      const p1 = [cx + nx * radius + tx * slant, cy + ny * radius + ty * slant];
      run(i % 2 ? [p1, p0] : [p0, p1], 3.1, 0.90 + 0.10 * ((i % 2) ? 1 : 0), false, style);
    }
  }
  function bullionRing(x, y, r, style = 3) {
    const coils = Math.max(20, Math.round(2 * Math.PI * r / 4.2));
    for (let i = 0; i < coils; i++) {
      const a = 2 * Math.PI * i / coils;
      const ca = Math.cos(a), sa = Math.sin(a);
      const tx = -sa, ty = ca;
      const cx = x + r * ca, cy = y + r * sa;
      const p0 = [cx - ca * 3.6 - tx * 1.4, cy - sa * 3.6 - ty * 1.4];
      const p1 = [cx + ca * 3.6 + tx * 1.4, cy + sa * 3.6 + ty * 1.4];
      run(i % 2 ? [p1, p0] : [p0, p1], 3.0, 0.94, false, style);
    }
  }
  // Split stitch (v raskol): each stroke pierces back into the middle of the previous ply.
  function splitStitch(pts, width = 3.5, silk = 0.88, style = 1) {
    if (pts.length < 2) return;
    move(pts[0]);
    for (let i = 1; i < pts.length; i++) {
      const p0 = pts[i - 1], p1 = pts[i];
      const mid = [(p0[0] + p1[0]) * 0.5, (p0[1] + p1[1]) * 0.5];
      move(p1, width, silk, style);
      if (i + 1 < pts.length) move(mid);
    }
  }
  // Chain stitch (tambur): interlocking teardrop loops along a curve.
  function chainStitch(pts, r = 3.2, silk = 0.9, style = 0) {
    if (pts.length < 2) return;
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i];
      const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy);
      if (len < 0.5) continue;
      const nx = -dy / len, ny = dx / len;
      const mx = a[0] + dx * 0.58, my = a[1] + dy * 0.58;
      run([a, [mx + nx * r, my + ny * r], b], 2.7, silk, false, style);
      run([b, [mx - nx * r, my - ny * r], a], 2.7, silk * 0.92, false, style);
    }
  }
  // Flow-aligned long-and-short silk shading (glad'): staggered overlapping longitudinal
  // stitches following a smooth curved spine from root to tip.
  function longShortRibbon(pts, r0, r1, lanes = 3, baseStyle = 0) {
    if (pts.length < 3) return;
    const n = pts.length;
    const normals = [];
    for (let i = 0; i < n; i++) {
      const p0 = pts[Math.max(0, i - 1)], p1 = pts[Math.min(n - 1, i + 1)];
      const dx = p1[0] - p0[0], dy = p1[1] - p0[1], len = Math.hypot(dx, dy) || 1;
      normals.push([-dy / len, dx / len]);
    }
    for (let lane = 0; lane < lanes; lane++) {
      const u = lanes > 1 ? (2 * lane / (lanes - 1) - 1) : 0;
      const st = (lane === Math.floor(lanes / 2) && baseStyle === 2) ? 2 : (Math.abs(u) > 0.7 ? 0 : (baseStyle === 1 ? 1 : 0));
      const silk = st === 0 ? 0.96 : 0.86;
      const step = lane % 2 ? 4 : 3;
      const offset = (lane * 2) % step;
      for (let i = offset; i < n - 1; i += step) {
        const j = Math.min(n - 1, i + step + 1);
        const ti = i / (n - 1), tj = j / (n - 1);
        const wi = (r0 + (r1 - r0) * ti) * u, wj = (r0 + (r1 - r0) * tj) * u;
        const a = [pts[i][0] + normals[i][0] * wi, pts[i][1] + normals[i][1] * wi];
        const b = [pts[j][0] + normals[j][0] * wj, pts[j][1] + normals[j][1] * wj];
        run([a, b], 3.5, silk, false, st);
      }
    }
  }
  function ring(x, y, r, bean, style = 0) {
    const n = Math.ceil(2 * Math.PI * r / 10);
    const at = (t, radius) => [x + radius * Math.cos(2 * Math.PI * t), y + radius * Math.sin(2 * Math.PI * t)];
    run(samples(n, t => at(t, r)), bean ? 3 : 6, 0.68, bean, style);
    if (!bean) {
      // Couch the laid cord with short transverse ties.
      for (let i = 0; i < n; i += 2) run([at(i / n, r - 5), at(i / n, r + 5)], 2.6, 1, false, style ? 0 : 2);
    }
  }
  // Interlaced Byzantine 2-strand braid ring (pletenie).
  function braidRing(x, y, r, style = 2) {
    const lobes = Math.max(8, Math.round(r / 7.5)) * 2;
    const n = Math.min(96, lobes * 4);
    for (const phase of [0, Math.PI]) {
      const pts = samples(n, t => {
        const a = 2 * Math.PI * t;
        const rr = r + 4.4 * Math.sin(lobes * a + phase);
        return [x + rr * Math.cos(a), y + rr * Math.sin(a)];
      });
      run(pts, 3.6, 0.85, false, phase ? 0 : style);
    }
  }
  // French knot / pearl spiral.
  function knot(x, y, r, style = 2) {
    const pts = samples(14, t => {
      const a = 4.2 * Math.PI * t, rr = r * (1 - 0.82 * t);
      return [x + rr * Math.cos(a), y + rr * Math.sin(a)];
    });
    run(pts, 3.3, 0.95, false, style);
  }
  // Radiant glory (siyanie) behind the cross crossing.
  function glory(x, y, r0, r1, style = 2) {
    for (let i = 0; i < 12; i++) {
      const a = (i + 0.5) * Math.PI / 6;
      const rr = i % 2 ? r1 : r0 + (r1 - r0) * 0.62;
      run([[x + r0 * Math.cos(a), y + r0 * Math.sin(a)],
           [x + rr * Math.cos(a), y + rr * Math.sin(a)]], 2.8, 0.86, false, style);
    }
  }
  // Smooth turning-rail satin volute scroll.
  function volute(cx, cy, side, r0, turns, style = 0) {
    const at = (t, dr) => [cx + side * (r0 - (r0 + dr) * Math.cos(t)), cy - (r0 + dr) * Math.sin(t)];
    run(samples(24, t => at(turns * t, 0)), 2.8, 0.46, false, 1);
    run(samples(135, (t, i) => at(turns * (1 - t), i % 2 ? 5 : -5)), 3.7, 0.84, false, style);
  }
  // 36 families: 25 cross traditions (0..24) + 11 Great Schema & sacred motifs (25..35).
  const N_FAM = MOTIF_NAMES.length;
  const family = ((seed % N_FAM) + N_FAM) % N_FAM;
  const end = family === 6 ? 2 : (family >= 8 ? 0 : ((seed >> 4) % 12));
  const equal = family === 0 || family === 5 || family === 6 || family === 9 || family === 11;
  const y = equal ? 300 : 366;
  const span = equal ? 116 : 98;
  const richMetal = (seed & 2048) !== 0;

  if (family === 12) {
    // Celtic High Cross: interlaced pletenie ring, recessed armpit bosses & braided shaft.
    const cy = 368;
    braidRing(200, cy, 74, 2);
    column([200, 128], [200, 488], 13, 0, 0.96, 0);
    column([96, cy], [304, cy], 13, 0, 0.96, 0);
    // Braided knotwork spine along the vertical shaft & transom.
    chainStitch(samples(22, t => [200 + 4.5 * Math.sin(t * 22), 146 + 324 * t]), 2.6, 0.92, 2);
    chainStitch(samples(14, t => [110 + 180 * t, cy + 4.5 * Math.sin(t * 14)]), 2.6, 0.92, 2);
    // Stepped stone pedestal base.
    column([142, 114], [258, 114], 12, 0, 0.86, 1);
    column([164, 134], [236, 134], 10, 0, 0.92, 0);
    bullion([168, 134], [232, 134], 3.5, 3);
    // Recessed armpit knot bosses & central bullion medallion.
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) knot(200 + sx * 28, cy + sy * 28, 6.2, 3);
    bullionRing(200, cy, 22, 3);
    knot(200, cy, 7.5, 3);
    tape.name = MOTIF_NAMES[family];
    tape.technique = 'pletenie braid, tambur & kanitel';
    return tape;
  }

  if (family === 13) {
    // Maltese / Hospitaller Eight-Pointed Cross: V-notched flaring arms, or nue ribs & 8 pearl tips.
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI * 0.5;
      const ca = Math.cos(a), sa = Math.sin(a), nx = -sa, ny = ca;
      const pt = (u, v) => [200 + ca * u + nx * v, 300 + sa * u + ny * v];
      for (const s of [-1, 1]) {
        // Two angled lobes meeting at the deep V-notch (u = 94) and flaring to the 8 points (u = 128, v = ±48).
        column(pt(14, s * 5), pt(124, s * 46), 4.5, 11.5, 0.96, 0);
        knot(...pt(128, s * 48), 5.6, 3);
      }
      couchedBar(pt(24, 0), pt(88, 0), 3.4, 5.5, 3, true);
    }
    bullionRing(200, 300, 22, 3);
    knot(200, 300, 7.5, 3);
    ring(200, 300, 142, false, 2);
    tape.name = MOTIF_NAMES[family];
    tape.technique = 'satin, or nue & kanitel bezel';
    return tape;
  }

  if (family === 14) {
    // Georgian Grapevine Cross of St. Nino: gracefully drooping curved arms bound with cord + vines.
    column([200, 118], [200, 488], 10, 0, 0.96, 0);
    for (const s of [-1, 1]) {
      const armPts = samples(36, t => [200 + s * (118 * t), 358 - 34 * Math.sin(Math.PI * 0.55 * t) - 18 * t * t]);
      longShortRibbon(armPts, 9.5, 6.2, 5, 0);
      // Twining Eucharistic grapevine stem & berries descending from the drooping arms.
      const vinePts = samples(18, t => [
        200 + s * (36 + 76 * t + 14 * Math.sin(t * 7.5)),
        342 - 190 * t,
      ]);
      chainStitch(vinePts, 2.4, 0.88, 1);
      for (let g = 0; g < 3; g++) {
        const gx = 200 + s * (64 + g * 24), gy = 276 - g * 46;
        knot(gx, gy, 5.2, 2);
        knot(gx + s * 8, gy - 7, 4.6, 3);
        knot(gx - s * 4, gy - 11, 4.6, 2);
      }
    }
    // Diagonal cord binding at the crossing (St. Nino's hair-bound vine cross).
    bullion([184, 342], [216, 374], 3.8, 3);
    bullion([216, 342], [184, 374], 3.8, 3);
    knot(200, 492, 6, 3);
    tape.name = MOTIF_NAMES[family];
    tape.technique = 'long-and-short glad, tambur vine & pearls';
    return tape;
  }

  if (family === 15) {
    // Serbian / Palaiologan Ocila Cross: flared cross framed by four couched firesteel C-scrolls.
    for (const [dx, dy] of [[0, -124], [0, 124], [-124, 0], [124, 0]]) {
      column([200, 300], [200 + dx, 300 + dy], 8, 14, 0.96, 0);
      couchedBar([200 + dx * 0.2, 300 + dy * 0.2], [200 + dx * 0.88, 300 + dy * 0.88], 3.5, 4.5, 3, true);
    }
    // Four outward-facing Byzantine firesteels (ocila / pyrekbola) in the quarters.
    for (const sx of [-1, 1]) {
      for (const sy of [-1, 1]) {
        const cx = 200 + sx * 76, cy = 300 + sy * 76;
        const arc = samples(24, t => {
          const a = (sx > 0 ? -0.68 : Math.PI - 0.68) + 1.36 * t;
          return [cx + 30 * Math.cos(a), cy + 34 * Math.sin(a)];
        });
        curvedSatin(arc, 5.5, 5.5, 0.94, 2);
        splitStitch(arc, 2.8, 0.96, 3);
        knot(arc[0][0], arc[0][1], 4.8, 3);
        knot(arc[arc.length - 1][0], arc[arc.length - 1][1], 4.8, 3);
      }
    }
    bullionRing(200, 300, 22, 3);
    braidRing(200, 300, 144, 2);
    tape.name = MOTIF_NAMES[family];
    tape.technique = 'or nue firesteels, kanitel & braid';
    return tape;
  }

  if (family === 16) {
    // Novgorodian Korsun Cross: broad concave-flaring arms enclosed in a heavy kanitel bezel.
    braidRing(200, 300, 134, 2);
    bullionRing(200, 300, 120, 3);
    for (const [dx, dy] of [[0, -108], [0, 108], [-108, 0], [108, 0]]) {
      column([200, 300], [200 + dx, 300 + dy], 8, 28, 0.96, 0);
      bullion([200 + dx * 0.22, 300 + dy * 0.22], [200 + dx * 0.86, 300 + dy * 0.86], 4.2, 3);
    }
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
      column([200 + sx * 52, 300 + sy * 52], [200 + sx * 78, 300 + sy * 78], 5.5, -3.5, 0.9, 1);
      knot(200 + sx * 62, 300 + sy * 62, 6.2, 3);
    }
    bullionRing(200, 300, 22, 3);
    knot(200, 300, 8, 3);
    tape.name = MOTIF_NAMES[family];
    tape.technique = 'kanitel medallion, satin & pearls';
    return tape;
  }

  if (family === 17) {
    // Russian Roofed Golubets Cross: northern chapel gable roof sheltering a three-barred cross.
    // Stepped base & 3-barred cross.
    column([132, 114], [268, 114], 9, 0, 0.84, 1);
    column([156, 136], [244, 136], 9, 0, 0.92, 0);
    column([200, 146], [200, 444], 10, 0, 0.98, 0);
    couchedBar([200, 166], [200, 428], 3.2, 0, 3, true);
    column([156, 404], [244, 404], 6.5, 0, 0.94, 0);
    column([118, 344], [282, 344], 9.5, 0, 0.98, 0);
    column([162, 236], [238, 206], 7.5, 0, 0.94, 0);
    // Pitched northern chapel gable roof (krovlya) sheltering the summit.
    column([84, 422], [200, 502], 10, 0, 0.96, 0);
    column([316, 422], [200, 502], 10, 0, 0.96, 0);
    bullion([94, 429], [200, 502], 3.8, 3);
    bullion([306, 429], [200, 502], 3.8, 3);
    chainStitch(samples(14, t => [96 + 104 * t, 410 + 72 * t]), 2.5, 0.88, 1);
    chainStitch(samples(14, t => [304 - 104 * t, 410 + 72 * t]), 2.5, 0.88, 1);
    // Summit finial & hanging metallic eave pendants.
    knot(200, 514, 7.2, 3);
    for (const sx of [-1, 1]) {
      run([[200 + sx * 116, 420], [200 + sx * 116, 384]], 2.8, 0.9, true, 2);
      knot(200 + sx * 116, 376, 5.5, 3);
    }
    tape.name = MOTIF_NAMES[family];
    tape.technique = 'or nue, kanitel gable & tambur';
    return tape;
  }

  if (family === 18) {
    // Cross of Lorraine / Anjou: double balanced crossbars, fleury finials & almond mandorla.
    const mand = samples(44, t => {
      const a = 2 * Math.PI * t;
      return [200 + 112 * Math.sin(a) * Math.abs(Math.sin(a)) ** 0.15, 306 + 196 * Math.cos(a)];
    });
    chainStitch(mand, 2.4, 0.88, 2);
    column([200, 128], [200, 484], 10.5, 0, 0.98, 0);
    couchedBar([200, 146], [200, 466], 3.6, 0, 3, true);
    column([130, 396], [270, 396], 8.5, 0, 0.96, 0);
    couchedBar([142, 396], [258, 396], 3.0, 0, 3, false);
    column([106, 306], [294, 306], 10.5, 0, 0.98, 0);
    couchedBar([120, 306], [280, 306], 3.6, 0, 3, true);
    for (const [fx, fy] of [[200, 492], [200, 120], [122, 396], [278, 396], [98, 306], [302, 306]]) {
      knot(fx, fy, 5.8, 3);
    }
    tape.name = MOTIF_NAMES[family];
    tape.technique = 'or nue, satin & tambur mandorla';
    return tape;
  }

  if (family === 19) {
    // Triple-Barred Papal / Hierarchal Cross: three graduated bars & stepped pedestal.
    glory(200, 344, 22, 92, 2);
    column([132, 114], [268, 114], 9.5, 0, 0.84, 1);
    column([158, 138], [242, 138], 9.5, 0, 0.92, 0);
    column([200, 148], [200, 492], 10, 0, 0.98, 0);
    bullion([200, 166], [200, 476], 3.5, 3);
    const bars = [[446, 56], [386, 86], [318, 116]];
    for (const [by, bw] of bars) {
      column([200 - bw, by], [200 + bw, by], 8.5, 0, 0.96, 0);
      bullion([200 - bw + 10, by], [200 + bw - 10, by], 3.2, 3);
      knot(200 - bw - 8, by, 5.2, 3);
      knot(200 + bw + 8, by, 5.2, 3);
    }
    knot(200, 500, 6.2, 3);
    tape.name = MOTIF_NAMES[family];
    tape.technique = 'kanitel bullion bars & glory';
    return tape;
  }

  if (family === 20) {
    // Ethiopian Lalibela Processional Cross: diamond openwork fretwork + twin lower adam scrolls.
    // Outer diamond frame in satin + kanitel bullion inner edge.
    const verts = [[200, 478], [326, 336], [200, 194], [74, 336]];
    for (let i = 0; i < 4; i++) {
      const a = verts[i], b = verts[(i + 1) % 4];
      column(a, b, 6.5, 0, 0.96, 0);
      bullion(a, b, 2.8, 3);
    }
    // Pierced interior diagonal lattice rungs & central cross.
    for (const d of [-44, 0, 44]) {
      run([[200 + d - 54, 336 + d - 60], [200 + d + 54, 336 + d + 60]], 3.2, 0.86, true, d === 0 ? 2 : 1);
      run([[200 + d - 54, 336 - d + 60], [200 + d + 54, 336 - d - 60]], 3.2, 0.86, true, d === 0 ? 2 : 1);
    }
    column([200, 232], [200, 440], 7.5, 0, 0.98, 0);
    column([112, 336], [288, 336], 7.5, 0, 0.98, 0);
    bullionRing(200, 336, 22, 3);
    // Twelve trefoil finial pearls around the diamond perimeter.
    for (let i = 0; i < 4; i++) {
      const a = verts[i], b = verts[(i + 1) % 4];
      knot(a[0], a[1], 6.4, 3);
      knot((a[0] + b[0]) * 0.5, (a[1] + b[1]) * 0.5, 5.2, 2);
    }
    // Lower processional shaft & twin adam handle-scrolls.
    column([200, 114], [200, 194], 7.5, 0, 0.94, 0);
    for (const s of [-1, 1]) {
      volute(200, 152, s, 38, 3.8, 2);
      knot(200 + s * 46, 128, 5.2, 3);
    }
    tape.name = MOTIF_NAMES[family];
    tape.technique = 'openwork lattice, kanitel & scrolls';
    return tape;
  }

  if (family === 21) {
    // Canterbury Cross: concave-waisted triangular arms, central bullion boss & 4 braided arcs.
    for (let i = 0; i < 4; i++) {
      const a0 = i * Math.PI * 0.5 + 0.34, a1 = (i + 1) * Math.PI * 0.5 - 0.34;
      const arc = samples(16, t => [200 + 82 * Math.cos(a0 + (a1 - a0) * t), 300 + 82 * Math.sin(a0 + (a1 - a0) * t)]);
      chainStitch(arc, 2.8, 0.9, 2);
    }
    for (const [dx, dy] of [[0, -124], [0, 124], [-124, 0], [124, 0]]) {
      column([200, 300], [200 + dx, 300 + dy], 6, 26, 0.96, 0);
      couchedBar([200 + dx * 0.25, 300 + dy * 0.25], [200 + dx * 0.84, 300 + dy * 0.84], 3.2, 7, 3, true);
    }
    bullionRing(200, 300, 26, 3);
    knot(200, 300, 9.5, 3);
    ring(200, 300, 134, false, 1);
    tape.name = MOTIF_NAMES[family];
    tape.technique = 'or nue wedges, tambur arcs & kanitel';
    return tape;
  }

  if (family === 22) {
    // St. Brigid Woven Sunwheel Cross: true over-under woven central square & pinwheel arms.
    // Lay interwoven square bars so Milestone B contact AO sculpts authentic weave depth!
    const offsets = [-22, 0, 22];
    for (const o of offsets) {
      column([162, 300 + o], [238, 300 + o], 6.5, 0, 0.92, o === 0 ? 2 : 0);
    }
    for (const o of offsets) {
      column([200 + o, 262], [200 + o, 338], 6.5, 0, 0.94, o === 0 ? 0 : 1);
    }
    // Over-pass weave crossings to create true alternating basketweave relief.
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        if ((r + c) % 2 === 0) {
          const x = 200 + offsets[c], y0 = 300 + offsets[r];
          column([x - 10, y0], [x + 10, y0], 6.2, 0, 0.98, r === 1 ? 2 : 0);
        }
      }
    }
    // Four offset pinwheel arms radiating tangentially from the woven square + metallic cord ties.
    const arms = [
      [[222, 338], [222, 434], [208, 412], [236, 412]],
      [[178, 262], [178, 166], [164, 188], [192, 188]],
      [[238, 278], [334, 278], [312, 264], [312, 292]],
      [[162, 322], [66, 322], [88, 308], [88, 336]],
    ];
    for (const [a, b, t0, t1] of arms) {
      column(a, b, 10, -2, 0.96, 0);
      bullion(t0, t1, 3.2, 3);
    }
    braidRing(200, 300, 138, 2);
    tape.name = MOTIF_NAMES[family];
    tape.technique = 'over-under weave, kanitel ties & braid';
    return tape;
  }

  if (family === 23) {
    // Cross of St. James (Cruz de Santiago): tapering sword-blade foot, fleury arms & bullion hilt.
    glory(200, 368, 22, 86, 2);
    // Elongated tapering sword blade downward.
    column([200, 368], [200, 118], 13.5, -10.5, 0.98, 0);
    couchedBar([200, 352], [200, 148], 4.2, -3.0, 3, true);
    // Upper arm & side crossguard arms with fleury petals.
    for (const [dx, dy] of [[0, 114], [-104, 0], [104, 0]]) {
      const tip = [200 + dx, 368 + dy];
      const len = Math.hypot(dx, dy);
      const p = (u, v) => [tip[0] + (dx * u - dy * v) / len, tip[1] + (dy * u + dx * v) / len];
      column([200, 368], tip, 10, 2, 0.96, 0);
      bullion(p(-len + 20, 0), p(-12, 0), 3.4, 3);
      column(p(-6, 0), p(18, 0), 6, -4.5, 0.96, 0);
      for (const s of [-1, 1]) {
        const petal = samples(16, t => p(-14 + 24 * t, s * (7 + 16 * Math.sin(Math.PI * t))));
        longShortRibbon(petal, 4.2, 2.8, 3, 0);
      }
      knot(...p(18, 0), 5.2, 3);
    }
    bullionRing(200, 368, 20, 3);
    tape.name = MOTIF_NAMES[family];
    tape.technique = 'or nue blade, fleury glad & kanitel';
    return tape;
  }

  if (family === 24) {
    // Eight-Pointed Burning Bush (Kupina) Star-Cross: interlocking concave Byzantine squares.
    glory(200, 300, 24, 126, 2);
    for (let rotIdx = 0; rotIdx < 2; rotIdx++) {
      const aOff = rotIdx * Math.PI * 0.25;
      const st = rotIdx === 0 ? 0 : 1;
      for (let side = 0; side < 4; side++) {
        const a0 = aOff + side * Math.PI * 0.5;
        const a1 = a0 + Math.PI * 0.5;
        const p0 = [200 + 132 * Math.cos(a0), 300 + 132 * Math.sin(a0)];
        const p1 = [200 + 132 * Math.cos(a1), 300 + 132 * Math.sin(a1)];
        const midA = (a0 + a1) * 0.5;
        const ctrl = [200 + 72 * Math.cos(midA), 300 + 72 * Math.sin(midA)];
        const curve = samples(24, t => {
          const u = 1 - t;
          return [u * u * p0[0] + 2 * u * t * ctrl[0] + t * t * p1[0],
                  u * u * p0[1] + 2 * u * t * ctrl[1] + t * t * p1[1]];
        });
        curvedSatin(curve, 6.2, 6.2, 0.94, st);
        if (rotIdx === 0) splitStitch(curve, 2.8, 0.95, 2);
        knot(p0[0], p0[1], 5.6, 3);
      }
    }
    bullionRing(200, 300, 54, 3);
    column([200, 256], [200, 344], 7.5, 0, 0.98, 0);
    column([156, 300], [244, 300], 7.5, 0, 0.98, 0);
    knot(200, 300, 7, 3);
    tape.name = MOTIF_NAMES[family];
    tape.technique = 'curved satin star, kanitel & pearls';
    return tape;
  }

  if (family === 25) {
    // St. Andrew Saltire Wreath Cross: diagonal or nue X-cross in a braided laurel halo.
    braidRing(200, 300, 128, 2);
    for (let i = 0; i < 16; i++) {
      const a = (i + 0.5) * Math.PI / 8;
      column([200 + 134 * Math.cos(a), 300 + 134 * Math.sin(a)], [200 + 148 * Math.cos(a + 0.14), 300 + 148 * Math.sin(a + 0.14)], 3.8, -1.2, 0.86, i % 2 ? 1 : 0);
    }
    for (const [dx, dy] of [[-102, -102], [102, 102], [-102, 102], [102, -102]]) {
      column([200, 300], [200 + dx, 300 + dy], 10, 4, 0.98, 0);
      couchedBar([200 + dx * 0.2, 300 + dy * 0.2], [200 + dx * 0.85, 300 + dy * 0.85], 3.5, 1.5, 3, true);
      knot(200 + dx * 1.04, 300 + dy * 1.04, 5.5, 3);
    }
    bullionRing(200, 300, 24, 3);
    knot(200, 300, 8, 3);
    for (const [rx, ry] of [[200, 392], [200, 208], [108, 300], [292, 300]]) {
      ring(rx, ry, 14, true, 2);
      knot(rx, ry, 4.5, 3);
    }
    tape.name = MOTIF_NAMES[family];
    tape.technique = 'or nue saltire, laurel & kanitel';
    return tape;
  }

  if (family === 26) {
    // Imperial Tetragrammic Cross (Basileus): flared Greek cross + 4 stylized Byzantine B monograms.
    for (const [dx, dy] of [[0, -126], [0, 126], [-126, 0], [126, 0]]) {
      column([200, 300], [200 + dx, 300 + dy], 8.5, 15, 0.98, 0);
      bullion([200 + dx * 0.22, 300 + dy * 0.22], [200 + dx * 0.88, 300 + dy * 0.88], 3.8, 3);
    }
    // Four Byzantine B (Basileus) monograms in the four quarters.
    for (const sx of [-1, 1]) {
      for (const sy of [-1, 1]) {
        const bx = 200 + sx * 76, by = 300 + sy * 76;
        column([bx - sx * 12, by - 26], [bx - sx * 12, by + 26], 4.2, 0, 0.94, 2);
        for (const ly of [-13, 13]) {
          const arc = samples(14, t => {
            const a = (sx > 0 ? -Math.PI * 0.5 : Math.PI * 0.5) + sx * Math.PI * t;
            return [bx - sx * 10 + 18 * Math.cos(a), by + ly + 13 * Math.sin(a)];
          });
          splitStitch(arc, 3.4, 0.96, 3);
        }
        knot(bx + sx * 14, by, 4.2, 3);
      }
    }
    bullionRing(200, 300, 24, 3);
    braidRing(200, 300, 144, 2);
    tape.name = MOTIF_NAMES[family];
    tape.technique = 'imperial kanitel & v raskol monograms';
    return tape;
  }

  if (family === 27) {
    // Cross Pattee Alisee (Shield Cross): four sweeping convex-rimmed curved satin shields.
    bullionRing(200, 300, 132, 3);
    for (let i = 0; i < 4; i++) {
      const a0 = i * Math.PI * 0.5 - 0.58, a1 = i * Math.PI * 0.5 + 0.58;
      // Fill each shield quadrant with concentric curved satin arcs!
      for (let r = 34; r <= 118; r += 14) {
        const spanA = 0.58 * Math.pow(r / 118, 0.55);
        const arc = samples(Math.max(16, Math.round(r * spanA / 2.4)), t => {
          const a = i * Math.PI * 0.5 - spanA + 2 * spanA * t;
          return [200 + r * Math.cos(a), 300 + r * Math.sin(a)];
        });
        curvedSatin(arc, 5.8, 5.8, 0.96, 0);
      }
      const midA = i * Math.PI * 0.5;
      bullion([200 + 24 * Math.cos(midA), 300 + 24 * Math.sin(midA)], [200 + 114 * Math.cos(midA), 300 + 114 * Math.sin(midA)], 3.8, 3);
      knot(200 + 116 * Math.cos(a0), 300 + 116 * Math.sin(a0), 4.6, 2);
      knot(200 + 116 * Math.cos(a1), 300 + 116 * Math.sin(a1), 4.6, 2);
    }
    bullionRing(200, 300, 24, 3);
    knot(200, 300, 8, 3);
    tape.name = MOTIF_NAMES[family];
    tape.technique = 'curved satin shields & kanitel ribs';
    return tape;
  }

  if (family === 28) {
    // Armenian Eternity Sign (Arevakhach): 8 swirling solar blades about an inner cross.
    braidRing(200, 300, 138, 2);
    for (let i = 0; i < 8; i++) {
      const a0 = i * Math.PI * 0.25;
      const pts = samples(34, t => {
        const r = 34 + 92 * t;
        const a = a0 + 0.88 * Math.pow(t, 1.25);
        return [200 + r * Math.cos(a), 300 + r * Math.sin(a)];
      });
      longShortRibbon(pts, 4.0, 9.5, 5, i % 2 ? 0 : 1);
      splitStitch(pts, 3.0, 0.96, 2);
      knot(pts[pts.length - 1][0], pts[pts.length - 1][1], 4.6, 3);
    }
    bullionRing(200, 300, 34, 3);
    column([200, 276], [200, 324], 6, 0, 0.98, 0);
    column([176, 300], [224, 300], 6, 0, 0.98, 0);
    knot(200, 300, 6.2, 3);
    tape.name = MOTIF_NAMES[family];
    tape.technique = 'swirling glad blades, v raskol & kanitel';
    return tape;
  }

  if (family === 29) {
    // Cross of St. Peter (Inverted Petrine Cross) & Crossed Keys of the Kingdom.
    // Crossed metallic Keys of Heaven behind the inverted cross.
    for (const s of [-1, 1]) {
      const bow = [200 - s * 86, 178], tip = [200 + s * 96, 434];
      bullion(bow, tip, 4.2, s > 0 ? 3 : 2);
      braidRing(bow[0], bow[1], 24, s > 0 ? 3 : 2);
      // Key ward teeth at the top end.
      const wx = 200 + s * 78, wy = 408;
      column([wx, wy], [wx + s * 28, wy - 14], 4.8, 0, 0.96, s > 0 ? 3 : 2);
      column([wx - s * 10, wy - 16], [wx + s * 18, wy - 30], 4.8, 0, 0.96, s > 0 ? 3 : 2);
    }
    // Inverted Petrine cross (transom low at y = 234).
    column([200, 120], [200, 488], 11, 0, 0.98, 0);
    couchedBar([200, 138], [200, 472], 3.8, 0, 3, true);
    column([102, 234], [298, 234], 11, 0, 0.98, 0);
    couchedBar([116, 234], [284, 234], 3.8, 0, 3, true);
    for (const [kx, ky] of [[200, 494], [200, 114], [96, 234], [304, 234]]) knot(kx, ky, 5.8, 3);
    bullionRing(200, 234, 20, 3);
    tape.name = MOTIF_NAMES[family];
    tape.technique = 'or nue cross & kanitel Keys of Heaven';
    return tape;
  }

  if (family === 30) {
    // Cross of St. Anthony (Tau Cross) with Monastic Bell, Prayer Beads & Siyanie.
    glory(200, 392, 24, 108, 2);
    // Bold Tau cross (vertical shaft + wide upper beam).
    column([200, 124], [200, 424], 14, 0, 0.98, 0);
    couchedBar([200, 144], [200, 408], 5.2, 0, 3, true);
    column([82, 424], [318, 424], 14, 0, 0.98, 0);
    couchedBar([96, 424], [304, 424], 5.2, 0, 3, true);
    bullion([82, 438], [318, 438], 3.2, 3);
    for (const sx of [-1, 1]) {
      column([200 + sx * 118, 402], [200 + sx * 118, 446], 6, 0, 0.96, 0);
      knot(200 + sx * 126, 424, 5.8, 3);
    }
    // Hanging monastic bell from the right arm & knotted prayer cord from the left arm.
    chainStitch(samples(10, t => [286, 410 - 64 * t]), 2.4, 0.92, 2);
    column([286, 344], [286, 304], 10, 14, 0.96, 3);
    bullion([262, 304], [310, 304], 3.6, 3);
    knot(286, 294, 5.2, 0);
    for (let i = 0; i < 6; i++) knot(114, 392 - i * 18, 5.2, i % 2 ? 2 : 1);
    knot(114, 282, 6.8, 3);
    tape.name = MOTIF_NAMES[family];
    tape.technique = 'or nue Tau, kanitel bell & beads';
    return tape;
  }

  if (family === 31) {
    // Korsun Cross with Tsata Crescent: Russian domed-church cross rising from a golden crescent.
    glory(200, 344, 22, 118, 2);
    // Upturned metallic tsata crescent cradling the lower shaft.
    const cres = samples(44, t => {
      const a = Math.PI * 1.08 + Math.PI * 0.84 * t;
      return [200 + 108 * Math.cos(a), 278 + 96 * Math.sin(a)];
    });
    curvedSatin(cres, 4.5, 13.5, 0.98, 3);
    splitStitch(cres, 3.2, 0.96, 0);
    knot(cres[0][0], cres[0][1], 5.6, 3);
    knot(cres[cres.length - 1][0], cres[cres.length - 1][1], 5.6, 3);
    // Russian cupola 3-barred cross rising out of the crescent.
    column([200, 142], [200, 492], 10.5, 0, 0.98, 0);
    couchedBar([200, 162], [200, 474], 3.5, 0, 3, true);
    column([154, 442], [246, 442], 7.2, 0, 0.96, 0);
    column([106, 376], [294, 376], 10.5, 0, 0.98, 0);
    couchedBar([120, 376], [280, 376], 3.5, 0, 3, true);
    column([160, 266], [240, 232], 8, 0, 0.94, 0);
    for (const [kx, ky] of [[200, 498], [98, 376], [302, 376], [200, 134]]) {
      bullionRing(kx, ky, 10, 3);
      knot(kx, ky, 4.5, 3);
    }
    tape.name = MOTIF_NAMES[family];
    tape.technique = 'tsata crescent, or nue & kanitel';
    return tape;
  }

  if (family === 32) {
    // Kievan Enkolpion Reliquary Cross: rounded medallion-lobed arms & 5 pearl enamel bosses.
    const cy = 326;
    column([200, 152], [200, 476], 15, 0, 0.96, 0);
    column([92, cy], [308, cy], 15, 0, 0.96, 0);
    // Five circular reliquary medallions (centre + four arm ends) framed in kanitel bullion.
    const meds = [[200, cy, 34], [200, 472, 28], [200, 154, 28], [92, cy, 28], [308, cy, 28]];
    for (const [mx, my, mr] of meds) {
      for (let r = 8; r < mr - 4; r += 8) ring(mx, my, r, true, r < 14 ? 2 : 1);
      bullionRing(mx, my, mr, 3);
      knot(mx, my, 6.2, 3);
    }
    // Reliquary suspension bail loop at the summit.
    bullionRing(200, 514, 14, 3);
    tape.name = MOTIF_NAMES[family];
    tape.technique = 'enkolpion bezels, kanitel & pearls';
    return tape;
  }

  if (family === 33) {
    // Moline Fleuronnee Mariner's Cross: 4 split double-curling anchor-fleur arms.
    for (const [dx, dy] of [[0, -118], [0, 118], [-118, 0], [118, 0]]) {
      const tip = [200 + dx, 300 + dy];
      const len = Math.hypot(dx, dy);
      const p = (u, v) => [tip[0] + (dx * u - dy * v) / len, tip[1] + (dy * u + dx * v) / len];
      column([200, 300], tip, 10, 2, 0.96, 0);
      bullion(p(-len + 20, 0), p(-10, 0), 3.4, 3);
      // Twin recurving moline scrolls at each arm tip.
      for (const s of [-1, 1]) {
        const scroll = samples(22, t => {
          const a = t * 3.1;
          return p(-16 + 24 * Math.sin(a * 0.65), s * (8 + 26 * (1 - Math.cos(a * 0.68))));
        });
        curvedSatin(scroll, 5.5, 3.2, 0.94, 0);
        chainStitch(scroll, 2.2, 0.92, 2);
        knot(...scroll[scroll.length - 1], 4.8, 3);
      }
      knot(...p(18, 0), 5.6, 3);
    }
    bullionRing(200, 300, 24, 3);
    knot(200, 300, 7.5, 3);
    tape.name = MOTIF_NAMES[family];
    tape.technique = 'moline scrolls, tambur & kanitel';
    return tape;
  }

  if (family === 34) {
    // Celtic Triquetra Trinity Cross: 3 interlocking pointed pletenie arcs + upright kanitel cross.
    const tri = (angOff, t0, t1) => samples(30, t => {
      const a = t0 + (t1 - t0) * t;
      const ca = Math.cos(angOff), sa = Math.sin(angOff);
      const lx = 48 + 78 * Math.cos(a), ly = 56 * Math.sin(a);
      return [200 + lx * ca - ly * sa, 300 + lx * sa + ly * ca];
    });
    // Base ring & 3 full interlocking trinity arcs.
    braidRing(200, 300, 92, 2);
    for (let i = 0; i < 3; i++) {
      const ao = i * (2 * Math.PI / 3) + Math.PI * 0.5;
      curvedSatin(tri(ao, -2.15, 2.15), 7.5, 7.5, 0.94, i === 0 ? 0 : 1);
    }
    // Over-strand weave crossings for authentic 3D triquetra interlacing!
    for (let i = 0; i < 3; i++) {
      const ao = i * (2 * Math.PI / 3) + Math.PI * 0.5;
      curvedSatin(tri(ao, -0.45, 0.45), 7.8, 7.8, 0.98, 0);
      const tip = tri(ao, 0, 0)[0];
      knot(tip[0], tip[1], 5.6, 3);
    }
    column([200, 152], [200, 448], 8.5, 0, 0.98, 0);
    column([118, 300], [282, 300], 8.5, 0, 0.98, 0);
    bullion([200, 174], [200, 426], 3.2, 3);
    bullion([138, 300], [262, 300], 3.2, 3);
    knot(200, 300, 7.5, 3);
    tape.name = MOTIF_NAMES[family];
    tape.technique = 'interlaced triquetra, braid & kanitel';
    return tape;
  }

  if (family === 35) {
    // Chi-Rho monogram inside an interlaced Byzantine braided laurel wreath.
    braidRing(200, 300, 124, 2);
    for (let i = 0; i < 16; i++) {
      const a = (i + 0.5) * Math.PI / 8;
      const bx = 200 + 132 * Math.cos(a), by = 300 + 132 * Math.sin(a);
      const tx = 200 + 148 * Math.cos(a + 0.14), ty = 300 + 148 * Math.sin(a + 0.14);
      column([bx, by], [tx, ty], 4.2, -1.5, 0.86, i % 2 ? 1 : 0);
    }
    glory(200, 300, 22, 82, 2);
    // Diagonal Chi arms with or nue shaded goldwork cores.
    column([126, 214], [274, 386], 10, 0, 0.96, 0);
    column([274, 214], [126, 386], 10, 0, 0.96, 0);
    couchedBar([142, 232], [258, 368], 3.4, 0, 3, true);
    couchedBar([258, 232], [142, 368], 3.4, 0, 3, true);
    // Upright Rho staff + flared base + flow-aligned long-and-short curved Rho loop.
    column([200, 194], [200, 412], 10.5, 0, 1, 0);
    column([178, 194], [222, 194], 5.5, 0, 0.94, 0);
    const loopPts = samples(52, t => {
      const a = Math.PI * 0.5 - Math.PI * t;
      return [200 + 44 * Math.cos(a), 368 + 38 * Math.sin(a)];
    });
    longShortRibbon(loopPts, 6.5, 6.5, 5, 0);
    splitStitch(loopPts, 3.2, 0.96, 2);
    knot(200, 416, 6.2, 3);
    // Cardinal laurel pearls & Alpha/Omega bullion side bezels.
    for (const [cx, cy] of [[200, 434], [200, 166], [68, 300], [332, 300]]) knot(cx, cy, 7.2, 3);
    bullionRing(112, 300, 14, 3);
    bullionRing(288, 300, 14, 3);
    tape.name = MOTIF_NAMES[family];
    tape.technique = 'or nue, kanitel bullion & glad';
    return tape;
  }

  if (family === 36) {
    // Golgotha / Calvary: three-stepped base, Adam's skull, 8-pointed cross, Lance & Sponge-reed.
    column([118, 108], [282, 108], 10, 0, 0.82, 1);
    column([142, 132], [258, 132], 10, 0, 0.88, 0);
    column([164, 156], [236, 156], 9.5, 0, 0.94, 0);
    bullion([170, 156], [230, 156], 4.2, 3);
    // Adam's skull (split stitch) & crossed bones tucked at the base of the steps.
    const skullPts = samples(16, t => [200 + 15 * Math.cos(2 * Math.PI * t), 126 + 15 * Math.sin(2 * Math.PI * t)]);
    splitStitch(skullPts, 3.6, 0.88, 1);
    knot(194, 128, 3.2, 0);
    knot(206, 128, 3.2, 0);
    run([[174, 96], [226, 114]], 3.4, 0.84, true, 1);
    run([[226, 96], [174, 114]], 3.4, 0.84, true, 1);
    // Radiant glory behind the crossing.
    glory(200, 372, 22, 84, 2);
    // 8-pointed Great Schema Cross with or nue shaded goldwork cores.
    column([200, 166], [200, 486], 10.5, 0, 1, 0);
    couchedBar([200, 184], [200, 470], 3.8, 0, 3, true);
    column([152, 438], [248, 438], 7.5, 0, 0.96, 0);
    column([106, 372], [294, 372], 10.5, 0, 1, 0);
    couchedBar([118, 372], [282, 372], 3.8, 0, 3, true);
    column([158, 254], [242, 218], 8.5, 0, 0.96, 0);
    for (const [kx, ky] of [[200, 492], [100, 372], [300, 372]]) knot(kx, ky, 6.2, 3);
    // Lance (Kopie) & Sponge-reed (Trost') worked in chain stitch (tambur) + bullion spearhead.
    chainStitch(samples(22, t => [150 - 54 * t, 166 + 230 * t]), 2.6, 0.92, 2);
    bullion([96, 396], [88, 428], 5.2, 3);
    chainStitch(samples(22, t => [250 + 54 * t, 166 + 230 * t]), 2.6, 0.92, 2);
    column([295, 404], [316, 404], 9.0, 0, 0.86, 1);
    knot(306, 420, 4.5, 2);
    tape.name = MOTIF_NAMES[family];
    tape.technique = 'or nue, tambur chain & kanitel';
    return tape;
  }

  if (family === 37) {
    // Six-Winged Seraph: flow-aligned long-and-short silk shading (glad'), split-stitch
    // contour (v raskol) and kanitel bullion halo bezel.
    bullionRing(200, 310, 42, 3);
    column([200, 290], [200, 330], 15, 0, 0.82, 1);
    splitStitch(samples(18, t => [200 + 16 * Math.cos(2 * Math.PI * t), 310 + 21 * Math.sin(2 * Math.PI * t)]), 3.2, 0.9, 0);
    knot(192, 314, 3.2, 0);
    knot(208, 314, 3.2, 0);
    knot(200, 356, 5.5, 3);
    function wingFan(ox, oy, baseAngle, spread, len, side) {
      for (let f = 0; f < 5; f++) {
        const u = f / 4;
        const a = baseAngle + side * (u - 0.5) * spread;
        const fLen = len * (0.76 + 0.28 * Math.sin(Math.PI * (0.18 + 0.72 * u)));
        const curve = side * (0.28 + 0.16 * u);
        const pts = samples(Math.max(36, Math.ceil(fLen / 3.2)), t => {
          const ang = a + curve * t * t;
          const r = t * fLen;
          return [ox + r * Math.cos(ang), oy + r * Math.sin(ang)];
        });
        longShortRibbon(pts, 4.2, 7.6 - u * 1.2, 5, f === 2 ? 2 : (f % 2 ? 0 : 1));
        if (f === 2) splitStitch(pts, 3.1, 0.96, 3);
        const tip = pts[pts.length - 1];
        if (f === 1 || f === 3) knot(tip[0], tip[1], 4.2, 2);
      }
    }
    for (const s of [-1, 1]) {
      wingFan(200 + s * 22, 342, Math.PI * 0.5 - s * 0.24, 0.52, 146, s);
      wingFan(200 + s * 36, 310, (s > 0 ? 0 : Math.PI) + s * 0.08, 0.58, 128, s);
      wingFan(200 + s * 22, 274, -Math.PI * 0.5 + s * 0.22, 0.50, 162, s);
    }
    braidRing(200, 310, 50, 2);
    tape.name = MOTIF_NAMES[family];
    tape.technique = 'long-and-short glad, v raskol & kanitel';
    return tape;
  }

  if (family === 38) {
    // Cherubim Thrones Wheel (Ophanim): interlocking winged flaming rings studded with eyes.
    // Four diagonal feathered glad wings radiating from the wheel.
    for (const sx of [-1, 1]) {
      for (const sy of [-1, 1]) {
        const baseA = Math.atan2(sy, sx);
        for (let f = -1; f <= 1; f++) {
          const a = baseA + f * 0.22;
          const pts = samples(30, t => [200 + (62 + 86 * t) * Math.cos(a + 0.12 * f * t), 300 + (62 + 86 * t) * Math.sin(a + 0.12 * f * t)]);
          longShortRibbon(pts, 4.5, 7.2, 3, f === 0 ? 2 : 0);
        }
      }
    }
    // Two tilted interlocking elliptical gyro-rings.
    for (const tilt of [-0.55, 0.55]) {
      const ct = Math.cos(tilt), st = Math.sin(tilt);
      const pts = samples(44, t => {
        const a = 2 * Math.PI * t;
        const ex = 104 * Math.cos(a), ey = 54 * Math.sin(a);
        return [200 + ex * ct - ey * st, 300 + ex * st + ey * ct];
      });
      chainStitch(pts, 2.5, 0.9, 1);
    }
    // Main wheel rim in kanitel bullion & braided outer ring.
    braidRing(200, 300, 106, 2);
    bullionRing(200, 300, 94, 3);
    // Eight watchful eyes around the wheel rim in split stitch + pearl iris.
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI * 0.25;
      const ex = 200 + 94 * Math.cos(a), ey = 300 + 94 * Math.sin(a);
      const tx = -Math.sin(a), ty = Math.cos(a), nx = Math.cos(a), ny = Math.sin(a);
      const eyeTop = samples(10, t => { const u = t * 2 - 1; return [ex + tx * 11 * u + nx * 6 * (1 - u * u), ey + ty * 11 * u + ny * 6 * (1 - u * u)]; });
      const eyeBot = samples(10, t => { const u = t * 2 - 1; return [ex + tx * 11 * u - nx * 6 * (1 - u * u), ey + ty * 11 * u - ny * 6 * (1 - u * u)]; });
      splitStitch(eyeTop, 2.8, 0.95, 0);
      splitStitch(eyeBot, 2.8, 0.95, 0);
      knot(ex, ey, 3.6, 3);
    }
    column([200, 260], [200, 340], 7.5, 0, 0.98, 0);
    column([160, 300], [240, 300], 7.5, 0, 0.98, 0);
    knot(200, 300, 6.5, 3);
    tape.name = MOTIF_NAMES[family];
    tape.technique = 'kanitel wheel, v raskol eyes & glad wings';
    return tape;
  }

  if (family === 39) {
    // Crown of Thorns & Three Passion Nails.
    braidRing(200, 300, 108, 1);
    braidRing(200, 300, 100, 0);
    // Sharp metallic thorns bristling outward around the twisted crown.
    for (let i = 0; i < 16; i++) {
      const a = i * Math.PI / 8 + 0.12;
      const side = i % 2 ? 1 : -1;
      const p0 = [200 + 104 * Math.cos(a), 300 + 104 * Math.sin(a)];
      const p1 = [200 + 144 * Math.cos(a + side * 0.16), 300 + 144 * Math.sin(a + side * 0.16)];
      bullion(p0, p1, 3.4, 3);
    }
    // Three Passion nails fanning upward from their crossed points.
    const nails = [[[200, 224], [200, 368]], [[200, 224], [150, 356]], [[200, 224], [250, 356]]];
    for (const [tip, head] of nails) {
      column(tip, head, 4.5, 1.5, 0.95, 0);
      bullion(tip, head, 2.4, 3);
      const dx = head[0] - tip[0], dy = head[1] - tip[1], l = Math.hypot(dx, dy);
      const nx = -dy / l, ny = dx / l;
      column([head[0] - nx * 16, head[1] - ny * 16], [head[0] + nx * 16, head[1] + ny * 16], 5.5, 0, 0.98, 2);
    }
    knot(200, 224, 5.5, 3);
    tape.name = MOTIF_NAMES[family];
    tape.technique = 'braided crown, kanitel thorns & nails';
    return tape;
  }

  if (family === 40) {
    // Adam's Skull & Crossed Bones under the Little Cross (МЛ РБ / Г А).
    // Crowning miniature Great Schema cross above the skull.
    column([200, 418], [200, 502], 7.5, 0, 0.98, 0);
    column([164, 472], [236, 472], 7.5, 0, 0.98, 0);
    bullion([200, 428], [200, 492], 2.8, 3);
    knot(200, 472, 5.5, 3);
    // Crossed femurs beneath the skull in satin & linen.
    for (const s of [-1, 1]) {
      const a = [200 - s * 102, 134], b = [200 + s * 102, 226];
      column(a, b, 8.5, 0, 0.88, 1);
      knot(a[0] - s * 6, a[1] - 6, 6.2, 0);
      knot(a[0] + s * 4, a[1] - 9, 6.2, 0);
      knot(b[0] + s * 6, b[1] + 6, 6.2, 0);
      knot(b[0] - s * 4, b[1] + 9, 6.2, 0);
    }
    // Iconographic cranium rendered in flow-aligned split stitch & satin, leaving hollow eye sockets.
    const dome = samples(36, t => {
      const a = -0.35 + (Math.PI + 0.7) * t;
      return [200 + 68 * Math.cos(a), 328 + 64 * Math.sin(a)];
    });
    curvedSatin(dome, 9.5, 9.5, 0.94, 0);
    splitStitch(dome, 3.4, 0.9, 1);
    // Forehead fill above eyes, cheekbones, and toothed jaw.
    column([148, 362], [252, 362], 14, 0, 0.94, 0);
    column([200, 314], [200, 354], 8, 0, 0.92, 0);
    for (const s of [-1, 1]) {
      ring(200 + s * 28, 326, 17, true, 2);
      column([200 + s * 56, 302], [200 + s * 44, 266], 9, 0, 0.9, 1);
    }
    column([164, 262], [236, 262], 9, 0, 0.92, 0);
    for (let tx = -24; tx <= 24; tx += 12) run([[200 + tx, 248], [200 + tx, 272]], 2.6, 0.75, false, 1);
    tape.name = MOTIF_NAMES[family];
    tape.technique = 'v raskol cranium, satin bones & kanitel';
    return tape;
  }

  if (family === 41) {
    // Instruments of the Passion (Arma Christi): Ladder, Hammer, Pincers, Nails & central cross.
    // Diagonal scaling Ladder in tambur chain rails & satin rungs.
    const lA0 = [154, 134], lA1 = [242, 476], lB0 = [206, 122], lB1 = [294, 464];
    chainStitch(samples(22, t => [lA0[0] + (lA1[0] - lA0[0]) * t, lA0[1] + (lA1[1] - lA0[1]) * t]), 2.6, 0.88, 1);
    chainStitch(samples(22, t => [lB0[0] + (lB1[0] - lB0[0]) * t, lB0[1] + (lB1[1] - lB0[1]) * t]), 2.6, 0.88, 1);
    for (let r = 1; r <= 7; r++) {
      const t = r / 8;
      column([lA0[0] + (lA1[0] - lA0[0]) * t, lA0[1] + (lA1[1] - lA0[1]) * t],
             [lB0[0] + (lB1[0] - lB0[0]) * t, lB0[1] + (lB1[1] - lB0[1]) * t], 4.2, 0, 0.92, 0);
    }
    // Central small Passion cross.
    column([142, 260], [142, 434], 8, 0, 0.98, 0);
    column([92, 384], [192, 384], 8, 0, 0.98, 0);
    bullion([142, 278], [142, 416], 2.8, 3);
    // Hammer on the left & Pincers on the right.
    column([92, 162], [114, 304], 5.5, 0, 0.9, 1);
    column([82, 304], [146, 294], 10.5, 0, 0.96, 2);
    column([284, 248], [262, 140], 5, 0, 0.92, 0);
    column([284, 248], [306, 140], 5, 0, 0.92, 0);
    ring(284, 272, 22, true, 2);
    // Three kanitel Passion nails at bottom-left.
    for (const nx of [112, 134, 156]) {
      bullion([nx, 128], [nx, 206], 2.6, 3);
      column([nx - 8, 206], [nx + 8, 206], 3.8, 0, 0.96, 2);
    }
    tape.name = MOTIF_NAMES[family];
    tape.technique = 'tambur ladder, kanitel & satin';
    return tape;
  }

  if (family === 42) {
    // Eucharistic Chalice (Potir) & Liturgical Asterisk radiating siyanie glory.
    glory(200, 412, 24, 108, 2);
    // Liturgical Asterisk (star-cover) arched over the chalice rim.
    for (const s of [-1, 1]) {
      const arch = samples(24, t => {
        const a = Math.PI * t;
        return [200 + s * 68 * Math.cos(a), 366 + 66 * Math.sin(a)];
      });
      splitStitch(arch, 3.4, 0.96, 3);
    }
    knot(200, 438, 7.2, 3);
    // Chalice bowl in satin + or nue shaded goldwork band.
    const rim = samples(32, t => {
      const a = Math.PI + Math.PI * t;
      return [200 + 78 * Math.cos(a), 356 + 74 * Math.sin(a)];
    });
    curvedSatin(rim, 10, 10, 0.96, 0);
    column([124, 356], [276, 356], 8.5, 0, 0.98, 0);
    couchedBar([134, 344], [266, 344], 6.5, 0, 3, true);
    couchedBar([154, 314], [246, 314], 6.0, 0, 3, true);
    bullion([126, 360], [274, 360], 3.4, 3);
    // Knopped stem & stepped liturgical foot.
    column([200, 152], [200, 282], 10, 0, 0.96, 0);
    bullionRing(200, 224, 18, 3);
    knot(200, 224, 7.5, 3);
    column([142, 146], [258, 146], 9.5, 0, 0.94, 0);
    column([122, 126], [278, 126], 10, 0, 0.96, 1);
    bullion([128, 126], [272, 126], 3.4, 3);
    tape.name = MOTIF_NAMES[family];
    tape.technique = 'or nue chalice, kanitel & siyanie';
    return tape;
  }

  if (family === 43) {
    // Solomon's Endless Knot / Byzantine Pletenie Medallion: true over-under interlaced ovals.
    bullionRing(200, 300, 142, 3);
    const oval = (rx, ry, rotA, t0, t1) => samples(24, t => {
      const a = t0 + (t1 - t0) * t;
      const ex = rx * Math.cos(a), ey = ry * Math.sin(a);
      const ca = Math.cos(rotA), sa = Math.sin(rotA);
      return [200 + ex * ca - ey * sa, 300 + ex * sa + ey * ca];
    });
    // Lay under-loops first, then alternating over-arcs so contact AO creates true 3D knot weave!
    for (const [rx, ry, ra, st] of [[120, 52, 0, 0], [52, 120, 0, 1], [116, 48, Math.PI * 0.25, 2], [116, 48, -Math.PI * 0.25, 0]]) {
      curvedSatin(oval(rx, ry, ra, 0, 2 * Math.PI), 7.2, 7.2, 0.92, st);
    }
    // Over-strand weave passes at cardinal & diagonal crossings.
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI * 0.5;
      curvedSatin(oval(120, 52, 0, a - 0.35, a + 0.35), 7.5, 7.5, 0.98, 0);
      curvedSatin(oval(116, 48, Math.PI * 0.25, a + 0.15, a + 0.75), 7.2, 7.2, 0.96, 2);
    }
    bullionRing(200, 300, 24, 3);
    knot(200, 300, 8.5, 3);
    tape.name = MOTIF_NAMES[family];
    tape.technique = 'over-under pletenie knot & kanitel';
    return tape;
  }

  if (family === 44) {
    // Transfiguration Mandorla: pointed almond glory, 8-pointed star & radiant beams.
    glory(200, 300, 24, 134, 2);
    for (const [rx, ry, st, isB] of [[136, 214, 2, true], [116, 186, 0, false]]) {
      const pts = samples(56, t => {
        const a = 2 * Math.PI * t;
        const sa = Math.sin(a);
        return [200 + rx * Math.sign(sa) * Math.pow(Math.abs(sa), 1.35), 300 + ry * Math.cos(a)];
      });
      if (isB) chainStitch(pts, 3.0, 0.92, st);
      else curvedSatin(pts, 6.2, 6.2, 0.96, st);
    }
    // Interlocking 8-pointed star of Tabor light inside the mandorla.
    for (const rotA of [0, Math.PI * 0.25]) {
      const r = 82;
      const pts = samples(4, t => [200 + r * Math.cos(rotA + 2 * Math.PI * t), 300 + r * Math.sin(rotA + 2 * Math.PI * t)]);
      for (let i = 0; i < 4; i++) bullion(pts[i], pts[i + 1], 3.0, rotA ? 2 : 3);
    }
    column([200, 232], [200, 368], 8.5, 0, 0.98, 0);
    column([146, 300], [254, 300], 8.5, 0, 0.98, 0);
    knot(200, 300, 8, 3);
    tape.name = MOTIF_NAMES[family];
    tape.technique = 'almond mandorla, kanitel star & siyanie';
    return tape;
  }

  if (family === 45) {
    // Quilted Polystavrion Medallion: diagonal diamond lattice of crosses & pearls.
    braidRing(200, 300, 142, 2);
    bullionRing(200, 300, 130, 3);
    // Clipped diagonal tambur quilting lines inside radius 124.
    for (let k = -3; k <= 3; k++) {
      const d = k * 42;
      const h = Math.sqrt(Math.max(0, 122 * 122 - d * d));
      if (h > 14) {
        const c45 = Math.SQRT1_2;
        const p0 = [200 + (d - h) * c45, 300 + (d + h) * c45];
        const p1 = [200 + (d + h) * c45, 300 + (d - h) * c45];
        chainStitch(samples(Math.max(4, Math.round(h / 10)), t => [p0[0] + (p1[0] - p0[0]) * t, p0[1] + (p1[1] - p0[1]) * t]), 2.2, 0.86, 1);
        const q0 = [200 + (d - h) * c45, 300 - (d + h) * c45];
        const q1 = [200 + (d + h) * c45, 300 - (d - h) * c45];
        chainStitch(samples(Math.max(4, Math.round(h / 10)), t => [q0[0] + (q1[0] - q0[0]) * t, q0[1] + (q1[1] - q0[1]) * t]), 2.2, 0.86, 1);
      }
    }
    // Alternating miniature satin crosses & gold French-knot pearls in every diamond cell.
    for (let gx = -2; gx <= 2; gx++) {
      for (let gy = -2; gy <= 2; gy++) {
        const cx = 200 + (gx - gy) * 29.7, cy = 300 + (gx + gy) * 29.7;
        if (Math.hypot(cx - 200, cy - 300) > 106) continue;
        if ((gx + gy) % 2 === 0) {
          column([cx - 12, cy], [cx + 12, cy], 3.8, 0, 0.96, 0);
          column([cx, cy - 12], [cx, cy + 12], 3.8, 0, 0.96, 0);
        } else {
          knot(cx, cy, 6.2, 3);
        }
      }
    }
    tape.name = MOTIF_NAMES[family];
    tape.technique = 'polystavrion tambur lattice & pearls';
    return tape;
  }

  if (family === 46) {
    // Monastic Prayer Rope (Chotki / Komboskini): 33 French-knot beads, knotted cross & silk tassel.
    const nBeads = 33;
    const ropePts = samples(nBeads, t => {
      const a = Math.PI * 0.5 + 2 * Math.PI * t;
      return [200 + 114 * Math.cos(a), 348 + 128 * Math.sin(a)];
    });
    chainStitch(ropePts, 2.2, 0.72, 1);
    for (let i = 0; i < nBeads; i++) {
      const [bx, by] = ropePts[i];
      const isDivider = i === 11 || i === 22 || i === 0;
      knot(bx, by, isDivider ? 8.2 : 5.4, isDivider ? 3 : 0);
    }
    // Knotted monastic cross at the bottom of the loop + flowing silk tassel.
    column([200, 152], [200, 218], 8.5, 0, 0.98, 0);
    column([172, 194], [228, 194], 8.5, 0, 0.98, 0);
    bullion([200, 160], [200, 210], 3.0, 3);
    knot(200, 194, 5.8, 3);
    for (let s = -4; s <= 4; s++) {
      const tx = 200 + s * 6.5;
      run([[200 + s * 1.5, 148], [tx, 96 + Math.abs(s) * 2.5]], 2.8, 0.88 - Math.abs(s) * 0.04, false, s === 0 ? 2 : 0);
    }
    bullion([188, 148], [212, 148], 3.6, 3);
    tape.name = MOTIF_NAMES[family];
    tape.technique = '33 komboskini knots, kanitel & tassel';
    return tape;
  }

  if (family === 47) {
    // Double-Headed Byzantine Imperial Eagle (Dvuglavy Oryol): crowned twin heads, feathered wings & shield.
    // Outstretched feathered glad wings left & right.
    for (const s of [-1, 1]) {
      for (let f = 0; f < 6; f++) {
        const u = f / 5;
        const a = (s > 0 ? 0.42 : Math.PI - 0.42) - s * u * 1.15;
        const fLen = 114 - u * 18;
        const pts = samples(30, t => [
          200 + s * 22 + t * fLen * Math.cos(a + s * 0.14 * t),
          318 - u * 16 + t * fLen * Math.sin(a + s * 0.14 * t),
        ]);
        longShortRibbon(pts, 4.4, 7.2 - u * 1.2, 4, f === 1 ? 2 : (f % 2 ? 0 : 1));
        if (f === 1) splitStitch(pts, 2.8, 0.96, 3);
      }
      // Twin arched necks & imperial eagle heads facing outward.
      const neck = samples(20, t => [200 + s * (16 + 34 * Math.sin(Math.PI * 0.65 * t)), 344 + 78 * t]);
      curvedSatin(neck, 7.5, 5.5, 0.96, 0);
      knot(200 + s * 52, 424, 7.5, 0);
      column([200 + s * 56, 424], [200 + s * 74, 418], 4.2, -3.2, 0.96, 3); // beak
      // Imperial crown above each head.
      bullion([200 + s * 36, 442], [200 + s * 62, 442], 3.2, 3);
      knot(200 + s * 49, 452, 4.8, 3);
      // Talons holding orb & cross-scepter.
      column([200 + s * 26, 224], [200 + s * 56, 172], 4.5, 0, 0.92, 2);
      if (s < 0) {
        bullionRing(136, 168, 15, 3);
        column([136, 183], [136, 206], 3.2, 0, 0.96, 3);
      } else {
        bullion([264, 154], [264, 212], 3.0, 3);
        knot(264, 218, 5.2, 3);
      }
    }
    // Sovereign upper Byzantine crown between the twin heads.
    bullionRing(200, 476, 16, 3);
    column([200, 492], [200, 514], 3.8, 0, 0.98, 3);
    column([190, 504], [210, 504], 3.8, 0, 0.98, 3);
    // Feathered imperial tail & central cross breast-shield.
    for (let tf = -2; tf <= 2; tf++) {
      column([200, 232], [200 + tf * 18, 134 + Math.abs(tf) * 10], 5.5, 2.5, 0.92, tf === 0 ? 2 : 1);
    }
    column([200, 244], [200, 344], 26, 0, 0.94, 1);
    bullionRing(200, 296, 30, 3);
    column([200, 272], [200, 320], 6.5, 0, 0.98, 0);
    column([178, 296], [222, 296], 6.5, 0, 0.98, 0);
    tape.name = MOTIF_NAMES[family];
    tape.technique = 'feathered glad wings, kanitel & crowns';
    return tape;
  }

  if (family === 48) {
    // Descending Holy Spirit Dove (Golub') in a pointed mandorla pouring 7 golden rays.
    const mand = samples(52, t => {
      const a = 2 * Math.PI * t, sa = Math.sin(a);
      return [200 + 132 * Math.sign(sa) * Math.pow(Math.abs(sa), 1.35), 308 + 204 * Math.cos(a)];
    });
    chainStitch(mand, 2.6, 0.9, 2);
    // Seven golden rays of grace streaming downward beneath the dove.
    for (let i = -3; i <= 3; i++) {
      const a = -Math.PI * 0.5 + i * 0.21;
      bullion([200 + 26 * Math.cos(a), 268 + 26 * Math.sin(a)],
              [200 + (126 - Math.abs(i) * 14) * Math.cos(a), 268 + (126 - Math.abs(i) * 14) * Math.sin(a)], 2.6, i === 0 ? 3 : 2);
    }
    // Sweeping feathered glad wings left & right.
    for (const s of [-1, 1]) {
      for (let f = 0; f < 4; f++) {
        const u = f / 3;
        const a = (s > 0 ? 0.58 : Math.PI - 0.58) - s * u * 0.72;
        const pts = samples(28, t => [200 + s * 16 + t * (104 - u * 12) * Math.cos(a), 328 + t * (104 - u * 12) * Math.sin(a)]);
        longShortRibbon(pts, 4.5, 6.8, 4, f === 0 ? 0 : (f === 2 ? 2 : 0));
      }
    }
    // Tail fan & descending dove body + cruciform halo.
    for (let t = -2; t <= 2; t++) column([200, 352], [200 + t * 14, 426 - Math.abs(t) * 8], 5.5, 2, 0.94, 0);
    column([200, 272], [200, 366], 18, -4, 0.98, 0);
    bullionRing(200, 266, 24, 3);
    knot(200, 266, 8.5, 0);
    tape.name = MOTIF_NAMES[family];
    tape.technique = 'feathered glad dove, kanitel rays & mandorla';
    return tape;
  }

  if (family === 49) {
    // Liturgical Ripida (Hexapterygon Processional Fan) on a kanitel staff.
    column([200, 96], [200, 236], 6.5, 0, 0.92, 1);
    bullion([200, 108], [200, 234], 3.2, 3);
    bullionRing(200, 214, 14, 3);
    // Scalloped sunburst ripida disc centered at (200, 356).
    const cy = 356;
    glory(200, cy, 42, 128, 2);
    const scal = samples(72, t => {
      const a = 2 * Math.PI * t;
      const r = 112 + 10 * Math.abs(Math.sin(8 * a));
      return [200 + r * Math.cos(a), cy + r * Math.sin(a)];
    });
    curvedSatin(scal, 5.5, 5.5, 0.96, 0);
    bullionRing(200, cy, 96, 3);
    for (let i = 0; i < 16; i++) {
      const a = i * Math.PI / 8;
      knot(200 + 124 * Math.cos(a), cy + 124 * Math.sin(a), 4.6, 3);
    }
    // Inner 6 mini-wings & Seraphic face medallion.
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3 + Math.PI / 6;
      const pts = samples(18, t => [200 + (34 + 54 * t) * Math.cos(a), cy + (34 + 54 * t) * Math.sin(a)]);
      longShortRibbon(pts, 4.5, 8.5, 3, i % 2 ? 0 : 1);
    }
    bullionRing(200, cy, 30, 3);
    column([200, cy - 16], [200, cy + 16], 13, 0, 0.86, 1);
    knot(193, cy + 4, 3, 0);
    knot(207, cy + 4, 3, 0);
    tape.name = MOTIF_NAMES[family];
    tape.technique = 'scalloped ripida, kanitel & glad wings';
    return tape;
  }

  if (family === 50) {
    // Byzantine Tree of Life (Drevo Zhizni): chalice-urn sprouting symmetrical acanthus vines & pomegranates.
    // Stepped chalice urn at base.
    column([156, 126], [244, 126], 9, 0, 0.94, 0);
    column([200, 134], [200, 186], 12, 16, 0.96, 0);
    couchedBar([174, 174], [226, 174], 5, 0, 3, true);
    bullion([168, 190], [232, 190], 3.4, 3);
    // Central trunk rising to a crowning cross.
    column([200, 194], [200, 484], 8, -2, 0.96, 0);
    bullion([200, 208], [200, 442], 2.8, 3);
    column([164, 460], [236, 460], 6.5, 0, 0.98, 0);
    knot(200, 492, 6, 3);
    // Three tiers of symmetrical S-curved acanthus boughs bearing split-stitch pomegranates & blossoms.
    for (const s of [-1, 1]) {
      for (const [y0, spanX, riseY] of [[218, 108, 66], [296, 118, 72], [376, 86, 62]]) {
        const bough = samples(24, t => [
          200 + s * spanX * t,
          y0 + riseY * Math.sin(Math.PI * 0.55 * t) + 14 * Math.sin(Math.PI * 2 * t),
        ]);
        chainStitch(bough, 2.6, 0.92, 1);
        const endPt = bough[bough.length - 1];
        bullionRing(endPt[0], endPt[1], 13, 3);
        knot(endPt[0], endPt[1], 6.5, 2);
        const midPt = bough[Math.floor(bough.length * 0.52)];
        column(midPt, [midPt[0] + s * 16, midPt[1] + 24], 5, -3.5, 0.92, 0);
      }
    }
    tape.name = MOTIF_NAMES[family];
    tape.technique = 'tambur acanthus, or nue urn & kanitel';
    return tape;
  }

  if (family === 51) {
    // Pelican in Her Piety: heraldic monastic pelican perched above a braided nest under a radiant cross.
    glory(200, 434, 18, 68, 2);
    column([200, 392], [200, 488], 7, 0, 0.98, 0);
    column([166, 452], [234, 452], 7, 0, 0.98, 0);
    bullion([200, 404], [200, 476], 2.6, 3);
    // Braided nest at base with three miniature fledglings.
    const nest = samples(28, t => {
      const a = Math.PI + Math.PI * t;
      return [200 + 88 * Math.cos(a), 192 + 46 * Math.sin(a)];
    });
    curvedSatin(nest, 8.5, 8.5, 0.88, 1);
    chainStitch(nest, 3.0, 0.9, 2);
    bullion([114, 192], [286, 192], 3.8, 3);
    for (const fx of [162, 200, 238]) knot(fx, 206, 7.2, 0);
    // Heraldic pelican with spread glad wings & bowed curved neck.
    for (const s of [-1, 1]) {
      for (let f = 0; f < 4; f++) {
        const u = f / 3;
        const a = (s > 0 ? 0.55 : Math.PI - 0.55) - s * u * 0.65;
        const pts = samples(26, t => [200 + s * 18 + t * (96 - u * 10) * Math.cos(a), 278 + t * (96 - u * 10) * Math.sin(a)]);
        longShortRibbon(pts, 4.5, 7.2, 4, f === 1 ? 2 : 0);
      }
    }
    column([200, 234], [200, 314], 22, -4, 0.96, 0);
    const neck = samples(22, t => [200 - 24 * Math.sin(Math.PI * t), 312 + 56 * Math.sin(Math.PI * 0.5 * t) - 24 * t * t]);
    curvedSatin(neck, 7, 5, 0.98, 0);
    knot(186, 338, 6.5, 3);
    tape.name = MOTIF_NAMES[family];
    tape.technique = 'feathered glad wings, tambur nest & glory';
    return tape;
  }

  if (family === 52) {
    // Seven-Branched Altar Menorah (Semisvechnik): stepped foot, 3 golden arcs & 7 glowing flames.
    column([132, 122], [268, 122], 10, 0, 0.92, 1);
    column([156, 146], [244, 146], 9.5, 0, 0.96, 0);
    bullion([160, 146], [240, 146], 3.6, 3);
    // Central shaft & knopped bosses.
    column([200, 154], [200, 386], 9.5, 0, 0.98, 0);
    couchedBar([200, 174], [200, 372], 3.6, 0, 3, true);
    for (const ky of [214, 266, 318]) bullionRing(200, ky, 13, 3);
    // Three concentric golden semicircular candle branches.
    for (const [r, st] of [[44, 3], [84, 2], [124, 3]]) {
      const arc = samples(38, t => {
        const a = Math.PI + Math.PI * t;
        return [200 + r * Math.cos(a), 386 + r * Math.sin(a)];
      });
      curvedSatin(arc, 5.8, 5.8, 0.96, st);
      splitStitch(arc, 2.8, 0.96, 0);
    }
    // Seven candle cups & glowing teardrop flames across the top bar (y = 388..452).
    for (const cx of [76, 116, 156, 200, 244, 284, 324]) {
      bullion([cx - 10, 388], [cx + 10, 388], 3.4, 3);
      column([cx, 396], [cx, 444], 6.5, -5.0, 1.0, 0);
      knot(cx, 416, 4.2, 3);
    }
    tape.name = MOTIF_NAMES[family];
    tape.technique = 'or nue stem, kanitel branches & 7 flames';
    return tape;
  }

  if (family === 53) {
    // Miniature Great Schema Analav Apron: pearl galloon frame, Golgotha, 8-pointed cross, Lance, Reed & Seraph.
    // Rounded-corner liturgical apron frame in kanitel & pearls.
    const framePts = [[84, 116], [316, 116], [316, 486], [84, 486], [84, 116]];
    for (let i = 0; i < 4; i++) {
      bullion(framePts[i], framePts[i + 1], 3.2, 3);
      knot(framePts[i][0], framePts[i][1], 5.6, 3);
    }
    // Stepped Golgotha & Adam's skull at the base.
    column([132, 138], [268, 138], 7.5, 0, 0.86, 1);
    column([154, 158], [246, 158], 7.5, 0, 0.94, 0);
    ring(200, 146, 12, true, 1);
    // 8-pointed Great Schema Cross + siyanie glory.
    glory(200, 344, 18, 68, 2);
    column([200, 166], [200, 412], 8.5, 0, 0.98, 0);
    couchedBar([200, 184], [200, 396], 3.0, 0, 3, true);
    column([162, 384], [238, 384], 6, 0, 0.96, 0);
    column([122, 344], [278, 344], 8.5, 0, 0.98, 0);
    column([166, 244], [234, 218], 6.5, 0, 0.96, 0);
    // Lance & Sponge-reed.
    chainStitch(samples(16, t => [156 - 44 * t, 166 + 196 * t]), 2.2, 0.92, 2);
    chainStitch(samples(16, t => [244 + 44 * t, 166 + 196 * t]), 2.2, 0.92, 2);
    // Crowning miniature Seraph at the top of the apron.
    bullionRing(200, 452, 16, 3);
    for (const s of [-1, 1]) {
      column([200 + s * 16, 454], [200 + s * 68, 464], 6.5, -2.5, 0.94, 0);
      column([200 + s * 14, 444], [200 + s * 56, 424], 5.5, -2.0, 0.88, 1);
    }
    knot(200, 452, 5.2, 0);
    tape.name = MOTIF_NAMES[family];
    tape.technique = 'complete miniature Great Schema analav';
    return tape;
  }

  // Radiant glory or halo ring behind the arms.
  if (family === 9) braidRing(200, y, 128, 3);
  else if (seed & 64) {
    if (richMetal) braidRing(200, y, 76, 2);
    else ring(200, y, 74, false, (seed & 4096) ? 2 : 0);
  } else if (seed & 1024) {
    glory(200, y, 24, equal ? 94 : 84, 2);
  }

  function arm(dx, dy, colStyle = 0) {
    const tip = [200 + dx, y + dy];
    const len = Math.hypot(dx, dy);
    const p = (u, v) => [tip[0] + (dx * u - dy * v) / len, tip[1] + (dy * u + dx * v) / len];
    if (family === 9) {
      // Bolnisi concave-flared arm with or nue shaded goldwork core.
      column([200, y], tip, 6, 23, 0.94, 0);
      couchedBar(p(-len * 0.78, 0), p(-10, 0), 3.4, 6.5, 3, true);
      knot(...p(12, 0), 6.5, 2);
      return;
    }
    if (family === 11) {
      // Coptic openwork pierced lattice arm with kanitel bullion rungs.
      const r0 = 26, r1 = len - 12;
      for (const s of [-1, 1]) column(p(-len + r0, s * 13), p(-12, s * 13), 4.6, 0, 0.9, 0);
      column(p(-12, -17), p(-12, 17), 5.2, 0, 0.92, 0);
      for (let d = r0 + 18; d < r1 - 12; d += 22) bullion(p(-len + d, -10), p(-len + d, 10), 2.8, 3);
      for (const s of [-1, 0, 1]) knot(...p(s ? 4 : 14, s * 17), 5.5, 3);
      return;
    }
    column([200, y], tip, end === 1 ? 7 : 11, end === 1 ? 20 : 0, 1, colStyle);
    if (family === 8) {
      // Euphrosyne kanitel bullion channel + terminal reliquary pearls.
      bullion(p(-len + 18, 0), p(-10, 0), 4.5, 3);
      for (const s of [-1, 0, 1]) knot(...p(s ? -4 : 11, s * 15), 5.8, 3);
      return;
    }
    if (family === 10) {
      // Khachkar bifurcated leaf-curl ends in chain stitch (tambur) + pearl bud.
      for (const s of [-1, 1]) {
        const curl = samples(10, t => {
          const a = t * 2.4;
          return p(-6 + 18 * Math.sin(a * 0.7), s * (9 + 15 * (1 - Math.cos(a * 0.8))));
        });
        chainStitch(curl, 2.7, 0.94, 0);
        knot(...p(11, s * 22), 5.2, 2);
      }
      knot(...p(15, 0), 5.6, 3);
      return;
    }
    if (end === 2) column(p(0, -29), p(0, 29), 7);
    if (end === 3) ring(...tip, 15, false, richMetal ? 2 : 0);
    if (end === 4) for (const s of [-1, 1]) column(p(-10, 0), p(15, s * 20), 6);
    if (end === 5) for (const s of [-1, 0, 1]) ring(...p(s ? -5 : 12, s * 16), 9, true, s ? 0 : 2);
    if (end === 6) column(p(-31, -27), p(-31, 27), 6);
    if (end === 7) {
      column(p(-18, 0), p(0, 0), 2, 13);
      column(p(18, 0), p(0, 0), 2, 13);
    }
    if (end === 8) { // Fleury: central spear point + two curling petals
      column(p(-6, 0), p(18, 0), 6, -4.5, 0.96, 0);
      for (const s of [-1, 1]) column(p(-12, s * 4), p(8, s * 20), 5, -2.5, 0.92, richMetal ? 2 : 0);
    }
    if (end === 9) { // Pommy: bullion pearl orb finial
      bullionRing(...tip, 12, 3);
      knot(...tip, 6.2, 3);
    }
    if (end === 10) { // Swallowtail / notched flare + twin pearls
      for (const s of [-1, 1]) {
        column(p(-22, s * 4), p(12, s * 18), 5.5, 3, 0.94, 0);
        knot(...p(14, s * 19), 4.6, 2);
      }
    }
    if (end === 11) { // Or nue couched channel + trefoil pearl cap
      couchedBar(p(-len + 18, 0), p(-10, 0), 3.4, 0, 3, true);
      for (const s of [-1, 0, 1]) knot(...p(s ? -4 : 11, s * 13), 4.8, 3);
    }
  }

  if (family === 5) {
    for (const dx of [-93, 93]) for (const dy of [-93, 93]) arm(dx, dy);
  } else if (family === 9) {
    for (const [dx, dy] of [[0, -104], [0, 104], [-104, 0], [104, 0]]) arm(dx, dy);
  } else {
    arm(0, equal ? -116 : -232);
    arm(0, equal ? 116 : 128);
    arm(-span, 0);
    arm(span, 0);
  }

  if (family === 1 || family === 2 || family === 8) {
    column([146, 438], [254, 438], 7, 0, 1, 0);
    if (family === 8) {
      couchedBar([154, 438], [246, 438], 3.2, 0, 3);
      knot(138, 438, 5.5, 3);
      knot(262, 438, 5.5, 3);
    }
  }
  if (family === 1 || family === 3) column([155, 261], [245, 225], 8);
  if (family === 4) {
    chainStitch(samples(20, t => [200 - 81 * Math.cos(Math.PI * t), 190 - 63 * Math.sin(Math.PI * t)]), 3.0, 0.9, richMetal ? 2 : 0);
  } else if (family === 7) {
    for (const side of [-1, 1]) {
      volute(200, 192, side, 64, 4.8, 0);
      knot(200 + side * (64 - 64 * Math.cos(4.8)), 192 - 64 * Math.sin(4.8), 7, 2);
    }
  } else if (family === 10) {
    // Khachkar rising twin vine volutes in split stitch & satin.
    for (const side of [-1, 1]) {
      volute(200, 168, side, 54, 4.4, 1);
      knot(200 + side * (54 - 54 * Math.cos(4.4)), 168 - 54 * Math.sin(4.4), 6.5, 3);
    }
    bullionRing(200, y, 28, 3);
  } else if (!equal && (seed & 512)) {
    for (let i = 0; i < 3; i++) column([160 - i * 23, 119 - i * 17], [240 + i * 23, 119 - i * 17], 7, 0, 0.72, i === 0 ? 1 : 0);
  }

  // Centre boss / medallion.
  if (family === 8 || family === 11) {
    bullionRing(200, y, 20, 3);
    knot(200, y, 8.5, 3);
  } else if (seed & 128) {
    ring(200, y, 24, true, richMetal ? 2 : 0);
    if (richMetal) knot(200, y, 6.5, 3);
  }

  // Quarter ornaments, clear of the arms.
  const qSpan = family === 9 ? 62 : 90, qY = family === 9 ? 62 : 76;
  for (const [dx, dy] of [[-qSpan, -qY], [-qSpan, qY], [qSpan, -qY], [qSpan, qY]]) {
    const x = 200 + (family === 5 ? (dx + dy) * 0.75 : dx);
    const v = y + (family === 5 ? (dx - dy) * 0.75 : dy);
    if (family === 9 || family === 11) {
      knot(x, v, 7.5, 2);
    } else if (family !== 6 && (seed & 256)) {
      ring(x, v, 12, true, richMetal ? 2 : 1);
      if (richMetal) knot(x, v, 4.2, 3);
    } else {
      const qStyle = family === 8 ? 2 : 0;
      column([x - 15, v], [x + 15, v], 4, 0, 0.72, qStyle);
      column([x, v - 15], [x, v + 15], 4, 0, 0.72, qStyle);
    }
  }
  tape.name = MOTIF_NAMES[family];
  tape.technique = (family === 8 || family === 9 || richMetal) ? 'couched goldwork & satin' : 'satin & laid cord';
  return tape;
}

// Keep only the exposed ply at each texel.
// pixels: RG tangent, B silk value, A relief.
// matPixels: R linen weight, G metallic weight, B high-sheen boost, A valid weight (255).
// Save both covered texels so unpicking restores every crossing losslessly.
function hoop(seed) {
  const tape = punchCross(seed);
  const duration = tape.reduce((sum, s) => sum + s.beats, 0);
  const pixels = new Uint8ClampedArray(400 * 600 * 4);
  const words = new Uint32Array(pixels.buffer);
  const matPixels = new Uint8ClampedArray(400 * 600 * 4);
  const matWords = new Uint32Array(matPixels.buffer);
  const undo = [];
  let next = 0, elapsed = 0, low = 0, high = 600;
  function lay({ from: [x, y], to: [u, v], width, silk, style }) {
    if (!width) return;
    const length = Math.hypot(u - x, v - y);
    if (length < 1e-4) return;
    const dx = (u - x) / length, dy = (v - y) / length;
    const r = width / 2;
    const pad = r + 2.0;
    const j0 = Math.max(0, Math.floor(Math.min(y, v) - pad)), j1 = Math.min(599, Math.ceil(Math.max(y, v) + pad));
    const i0 = Math.max(0, Math.floor(Math.min(x, u) - pad)), i1 = Math.min(399, Math.ceil(Math.max(x, u) + pad));
    const mR = style === 1 ? 255 : 0;
    const mG = style >= 2 ? 255 : 0;
    const mB = style === 3 ? 255 : 0;
    for (let j = j0; j <= j1; j++) {
      for (let i = i0; i <= i1; i++) {
        const t = (i - x) * dx + (j - y) * dy;
        const fAbs = (j - y) * dx - (i - x) * dy;
        const f = fAbs / r;
        const endD = Math.max(-t, t - length, 0);
        const crest = 1 - f * f - (endD / r) ** 2;
        const index = j * 400 + i, k = index * 4;
        if (crest > 0) {
          undo.push(index, words[index], matWords[index]);
          const dive = Math.min(1, Math.max(0, Math.min(t, length - t) / 2.6));
          const lift = Math.sqrt(crest) * Math.pow(dive, 0.72);
          const ply = 0.87 + 0.13 * Math.sin(1.45 * t + 4.4 * f);
          pixels[k] = 128 + 127 * dx;
          pixels[k + 1] = 128 + 127 * dy;
          pixels[k + 2] = Math.min(255, silk * (26 + lift * (202 * ply)));
          pixels[k + 3] = Math.min(255, 16 + 164 * lift + pixels[k + 3] * 0.28);
          matPixels[k] = mR;
          matPixels[k + 1] = mG;
          matPixels[k + 2] = mB;
          matPixels[k + 3] = 255;
        } else if (pixels[k + 3] > 0) {
          // Cast a soft inter-layer contact shadow skirt onto already-laid threads beneath,
          // deepened right at the needle-entry / exit puncture pits.
          const dist = Math.hypot(Math.max(0, Math.abs(fAbs) - r), endD);
          if (dist < 1.9) {
            undo.push(index, words[index], matWords[index]);
            let ao = 0.54 + 0.46 * (dist / 1.9);
            const hD = Math.min(Math.hypot(i - x, j - y), Math.hypot(i - u, j - v));
            if (hD < 1.8) ao *= 0.68 + 0.32 * (hD / 1.8);
            pixels[k + 2] = Math.round(pixels[k + 2] * ao);
          }
        }
      }
    }
  }
  const step = (progress, upload) => {
    const clamped = Math.max(0, Math.min(1, progress));
    const target = clamped * duration;
    function dirty(s) {
      const pad = Math.ceil((s.width || 0) / 2) + 4;
      low = Math.max(0, Math.min(low, Math.floor(Math.min(s.from[1], s.to[1]) - pad)));
      high = Math.min(600, Math.max(high, Math.ceil(Math.max(s.from[1], s.to[1]) + pad)));
    }
    while (next && elapsed > target) {
      const s = tape[--next];
      dirty(s);
      while (undo.length > s.mark) {
        const savedMat = undo.pop();
        const saved = undo.pop();
        const idx = undo.pop();
        words[idx] = saved;
        matWords[idx] = savedMat;
      }
      elapsed = s.start;
    }
    while (next < tape.length && elapsed + tape[next].beats <= target) {
      const s = tape[next++];
      dirty(s);
      s.start = elapsed;
      s.mark = undo.length;
      lay(s);
      elapsed += s.beats;
    }
    if (high > low) {
      upload(
        low,
        high - low,
        new Uint8Array(pixels.buffer, low * 1600, (high - low) * 1600),
        new Uint8Array(matPixels.buffer, low * 1600, (high - low) * 1600),
      );
    }
    low = 600;
    high = 0;
    const s = tape[next];
    step.status = {
      index: next,
      total: tape.length,
      progress: clamped,
      name: tape.name || 'Great Schema Cross',
      technique: tape.technique || 'satin stitch',
      finished: !s,
    };
    if (!s) return null;
    const phase = (target - elapsed) / s.beats;
    // Feed only with the needle clear; dwell at the new hole for penetration and take-up.
    const t = s.width ? Math.max(0, Math.min(1, (phase - 0.18) / 0.44)) : phase;
    const feed = t * t * (3 - 2 * t);
    const tip = s.from.map((x, i) => x + feed * (s.to[i] - x));
    return {
      tip,
      anchor: s.width ? s.from : tip,
      lift: s.width ? Math.max(0, Math.sin(Math.PI * phase / 0.8)) : 1,
      style: s.style || 0,
      index: next,
      total: tape.length,
      phase,
      isJump: !s.width,
    };
  };
  step.status = { index: 0, total: tape.length, progress: 0, name: tape.name, technique: tape.technique, finished: false };
  return step;
}

// Twelve reusable hoops cover the odd columns around the camera. Slices 0..11
// carry stitch geometry, slices 12..23 carry material weights (linen/metal/sheen).
// The shaders check the world address too: on ultrawide screens they fall back to motifs.
function embroidery(gl) {
  const slots = [];
  const addresses = new Float32Array(12 * 4), heads = new Float32Array(12 * 4), styles = new Float32Array(12);
  gl.activeTexture(gl.TEXTURE1);
  gl.bindTexture(gl.TEXTURE_2D_ARRAY, gl.createTexture());
  gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 1, gl.RGBA8, 400, 600, 24);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  return (seconds, part, watching, aspect, studio) => {
    gl.activeTexture(gl.TEXTURE1);
    addresses.fill(0);
    styles.fill(0);
    let watchInfo = null;
    const row = watching ? 0 : Math.floor(seconds * 0.014 / 1.5);
    for (let y = row - 1; y <= row + 1; y++) for (const x of [-3, -1, 1, 3]) {
      if (watching ? x !== 1 || y !== 0 : Math.abs(x) > 0.775 * aspect + 0.74) continue;
      const index = ((y + 3) % 3) * 4 + ((x + 7) / 2) % 4;
      const k = index * 4;
      const clock = watching ? seconds / 56 : seconds / 64 + (x + 3) * 0.19 + (y + 3) * 0.47;
      const cycle = Math.floor(clock), age = clock - cycle;
      const autoSeed = (Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(part, 83492791) ^ Math.imul(cycle, 2654435761)) >>> 0;
      const seed = (watching && studio && studio.seedOverride !== null) ? studio.seedOverride : autoSeed;
      if (slots[index]?.seed !== seed) slots[index] = { seed, sew: hoop(seed) };
      let progress = still ? 1 : Math.min(1, age / (watching ? 0.8 : 0.56), (1 - age) / 0.08);
      if (watching && studio && studio.manualProgress !== null) progress = studio.manualProgress;
      const needle = slots[index].sew(progress, (start, count, data, matData) => {
        gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, start, index, 400, count, 1, gl.RGBA, gl.UNSIGNED_BYTE, data);
        gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, start, 12 + index, 400, count, 1, gl.RGBA, gl.UNSIGNED_BYTE, matData);
      });
      const ore = (watching && studio && studio.oreOverride) ? studio.oreOverride : (1 + ((seed >>> 10) % 3));
      const showNeedle = needle && (watching && studio && studio.manualProgress !== null ? true : age < 0.92);
      addresses.set([x, y, showNeedle ? needle.lift : -1, ore], k);
      if (needle) {
        heads.set([...needle.anchor, ...needle.tip], k);
        // Pack integer material style (0..3) + fractional stitch phase (0..0.99) for take-up cinch.
        styles[index] = needle.style + Math.min(0.99, Math.max(0, needle.phase || 0));
      }
      if (watching) {
        watchInfo = {
          seed,
          ore,
          needle,
          ...slots[index].sew.status,
        };
      }
    }
    return { addresses, heads, styles, watchInfo };
  };
}

const VERTEX = `#version 300 es
in vec2 corner;
void main() { gl_Position = vec4(corner, 0.0, 1.0); }`;

// What every pass of the cloth knows: the view, the folds, and where on the
// cloth a pixel looks.
const VIEW = `#version 300 es
precision highp float;
precision highp sampler2DArray;
uniform vec2 size;         // of the cloth's picture, in its own pixels
uniform float time;        // seconds
uniform bool watching;     // only the hoop is in view
uniform float probe;       // 1 when the page asks for the known answer
uniform vec3 loupe;        // watching macro loupe: focus xy + zoom (>= 1)
uniform vec4 address[12];  // which panel each hoop is on, and its needle's lift
uniform sampler2D drapeTex;// live 2D Verlet cloth heightfield: (h, dh/dx, dh/dy, strain)

const vec4 KNOWN = vec4(0.25, 0.5, 0.75, 1.0);
const float ZOOM = 1.55;           // cloth units to the screen's height
const vec2 PANEL = vec2(1.0, 1.5);
const float THREADS = 84.0;        // threads side by side to the cloth's unit

float pix;     // cloth units to a pixel

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
float box(vec2 p, vec2 b) {
  vec2 d = abs(p) - b;
  return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0);
}
float seg(vec2 p, vec2 a, vec2 b, float r) {
  vec2 pa = p - a, ba = b - a;
  return length(pa - ba * clamp(dot(pa, ba) / max(dot(ba, ba), 1e-12), 0.0, 1.0)) - r;
}
float ell(vec2 p, vec2 r) {
  return (length(p / r) - 1.0) * min(r.x, r.y);
}
mat2 rot(float a) {
  return mat2(cos(a), -sin(a), sin(a), cos(a));
}

// ── the cloth ────────────────────────────────────────────────────────
// Driven by a live 80x56 anisotropic Verlet cloth solver uploaded to drapeTex:
// R = height, GB = (dh/dx, dh/dy), A = local cloth tension / strain.
vec4 drapeData(vec2 p) {
  vec2 duv = clamp(p * vec2(1.0 / 2.30, 1.0 / 1.30) + 0.5, 0.002, 0.998);
  return textureLod(drapeTex, duv, 0.0);
}
float drape(vec2 p) {
  return drapeData(p).r;
}
// Where on the cloth the eye looks: cloth is measured along its surface, so
// more of it is seen on a slope than on a crest.
vec2 cloth(vec2 p) {
  vec4 d = drapeData(p);
  vec2 taken = d.gb * (d.r * 0.48);
  return (p + taken) * ZOOM + vec2(0.5 + 0.2 * sin(time * 0.017), time * 0.014);
}
// Shared responsive camera scale: gives ?view=embroidery generous breathing room
// around the walnut hoop, brass tension screw and bottom marginalium on every screen.
float viewScale() {
  return watching ? max(1.26, 1.34 * size.y / (size.x * ZOOM)) : 1.0;
}
// Where this pixel is on the screen, and (c) on the cloth.
vec2 look(out vec2 c) {
  vec2 p = (gl_FragCoord.xy - 0.5 * size) / size.y;
  float scale = viewScale();
  float z = watching ? max(loupe.z, 1.0) : 1.0;
  pix = scale * ZOOM / (size.y * z);
  vec2 pz = watching ? (p / z + loupe.xy) : p;
  c = cloth(pz * scale);
  if (watching) c += vec2(1.0 - 0.2 * sin(time * 0.017), 0.75 - time * 0.014);
  return pz;
}
// Which hoop the machine has on the panel at c, or -1.
int hoopAt(vec2 c) {
  vec2 id = floor(c / PANEL);
  int i = int(mod(id.y, 3.0)) * 4 + int(mod(floor(id.x / 2.0), 4.0));
  vec4 a = address[i];
  return a.w > 0.0 && all(equal(id, a.xy)) ? i : -1;
}
`;

// Shared letter atlas helpers for both borders and panel motifs.
const WORDS_GLSL = `
uniform int part;        // the open tab: each has its own cloth
uniform sampler2D atlas; // the words, one to a row
uniform float rowpx;     // the height of an atlas row, in its pixels
uniform float widths[${SEWN_WORDS.length}];  // of each word, in row heights

const float ROWS = ${SEWN_WORDS.length}.0;
const float ROW_SPAN = 1.0 / ${ATLAS_SPAN}.0;

float unit;    // cloth units to a motif's unit

float lod(float h) {
  return max(0.0, log2(max(rowpx * pix / max(h * unit, 1e-5), 1e-5)));
}
// A word of the atlas, centred on q's origin, h tall.
float word(int row, vec2 q, float h) {
  vec2 uv = q / h;
  float w = widths[row];
  if (abs(uv.y) > 0.5 || abs(uv.x) > 0.5 * w) return 0.0;
  return textureLod(atlas, vec2((uv.x + 0.5 * w) * ROW_SPAN, (float(row) + 0.5 - uv.y) / ROWS), lod(h)).r;
}
// Running text along q's x axis, h tall, begun so many row heights in.
float line(int row, vec2 q, float h, float begun) {
  float y = q.y / h;
  if (abs(y) > 0.5) return 0.0;
  float far = mod(q.x / h + begun, max(widths[row], 1e-3));
  return textureLod(atlas, vec2(far * ROW_SPAN, (float(row) + 0.5 - y) / ROWS), lod(h)).r;
}
int prayer(float h) {
  int i = int(floor(h * 6.0));
  if (i <= 0) return 0;
  if (i == 1) return 11;
  if (i == 2) return 12;
  if (i == 3) return 13;
  if (i == 4) return 14;
  return 15;
}
// Deterministic 1x2 vertical cartouche pairing shared by BORDERS and PATTERN:
// 0 = normal 1x1 cell, 1 = bottom half of a 1x2 Calvary cartouche, 2 = top half.
// Restricted to even columns so cartouches never collide with live odd-column hoops.
int spanCell(vec2 id) {
  if (abs(mod(id.x, 2.0)) > 0.5) return 0;
  float py = floor(id.y * 0.5) * 2.0;
  if (hash(vec2(id.x, py) * 1.43 + 17.1 + float(part) * 5.3) > 0.38) return 0;
  return (id.y - py < 0.5) ? 1 : 2;
}
`;

const BORDERS = `// ── the borders ──────────────────────────────────────────────────────
// Frames round every panel and its pieces, rich frieze ribbons between
// columns and rows, corner clasps (naugol'niki) at every intersection, and
// running Slavonic prayers. Kept in its own pass so border ornament never
// competes with panel motifs for GPU registers or uniforms.

layout(location = 0) out vec4 chalkFur;  // primary SDF, secondary SDF, letters, border flags

// Twelve periodic 1D embroidery friezes along t, across u (|u| < 0.056).
// Shared by both vertical column gutters and horizontal row bands.
void frieze(float u, float t, float style, inout float w, inout float l) {
  int k = int(floor(style * 12.0));
  if (k == 0) {
    // Diamond chain with pearls between vertices.
    float y = mod(t, 0.12) - 0.06;
    w = min(w, abs(abs(u) + abs(y) - 0.036) - 0.008);
    l = min(l, min(length(vec2(u, y)) - 0.011, length(vec2(u, abs(y) - 0.06)) - 0.01));
  } else if (k == 1) {
    // True over-under 2-strand Byzantine braid (pletenie).
    float ph = t * 44.0;
    float s1 = 0.025 * sin(ph), c1 = cos(ph);
    float d1 = (abs(u - s1) - 0.011) * 0.65;
    float d2 = (abs(u + s1) - 0.011) * 0.65;
    // Clip the under-strand cleanly at each crossing so the weave reads in relief.
    if (c1 > 0.0) d2 = max(d2, 0.007 - d1);
    else d1 = max(d1, 0.007 - d2);
    w = min(w, d1);
    l = min(l, d2);
  } else if (k == 2) {
    // Byzantine Greek key / meander between twin fine selvedges.
    float cell = mod(t, 0.15) - 0.075;
    float s = cell < 0.0 ? -1.0 : 1.0;
    vec2 p = vec2(u * s, abs(cell) - 0.0375);
    float d = box(p - vec2(0.036, 0.0), vec2(0.007, 0.038));
    d = min(d, box(p - vec2(0.004, 0.031), vec2(0.036, 0.007)));
    d = min(d, box(p - vec2(-0.026, 0.006), vec2(0.007, 0.031)));
    d = min(d, box(p - vec2(-0.006, -0.018), vec2(0.024, 0.007)));
    d = min(d, box(p - vec2(0.011, -0.004), vec2(0.007, 0.016)));
    w = min(w, d);
    l = min(l, abs(abs(u) - 0.052) - 0.004);
  } else if (k == 3) {
    // Ruthenian diamond-with-hooks (romb z hachkamy).
    float y = mod(t, 0.15) - 0.075;
    vec2 a = vec2(abs(u), abs(y));
    float d = abs(a.x + a.y - 0.044) - 0.007;
    d = min(d, seg(a, vec2(0.026, 0.018), vec2(0.044, 0.036), 0.006));
    d = min(d, seg(a, vec2(0.044, 0.036), vec2(0.032, 0.054), 0.0055));
    w = min(w, d);
    l = min(l, min(length(vec2(u, y)) - 0.012, length(vec2(u, abs(y) - 0.075)) - 0.009));
  } else if (k == 4) {
    // Eucharistic rinceau: undulating vine stem with leaves & triple grape berries.
    float ph = t * 34.0;
    float stem = (abs(u - 0.024 * sin(ph)) - 0.006) * 0.7;
    float idx = floor(t / 0.1848);
    float side = mod(idx, 2.0) > 0.5 ? 1.0 : -1.0;
    float y = mod(t, 0.1848) - 0.0924;
    vec2 lp = vec2(u - side * 0.018, y);
    float leaf = ell(rot(side * 0.65) * (lp - vec2(0.0, 0.026)), vec2(0.012, 0.026));
    vec2 gp = vec2(u + side * 0.022, y + 0.018);
    float grape = min(length(gp) - 0.01, min(length(gp - vec2(0.011, 0.013)) - 0.009, length(gp - vec2(-0.011, 0.013)) - 0.009));
    w = min(w, min(leaf, grape));
    l = min(l, stem);
  } else if (k == 5) {
    // Repeated framed Greek cross medallions (liturgical galloon).
    float y = mod(t, 0.14) - 0.07;
    float cross = min(box(vec2(u, y), vec2(0.008, 0.036)), box(vec2(u, y), vec2(0.03, 0.008)));
    w = min(w, cross);
    l = min(l, min(abs(abs(u) - 0.048) - 0.004, abs(abs(u) + abs(y) - 0.046) - 0.004));
  } else if (k == 6) {
    // Byzantine scalloped arcade (festony) with centre pearls.
    float y = mod(t, 0.12) - 0.06;
    float arch = abs(length(vec2(abs(u) - 0.056, y)) - 0.042) - 0.007;
    w = min(w, max(arch, abs(u) - 0.052));
    l = min(l, min(length(vec2(u, y)) - 0.011, abs(abs(u) - 0.052) - 0.004));
  } else if (k == 7) {
    // Wolf's-tooth / herringbone chevron (volchiy zub) with pearls.
    float y = mod(t, 0.09) - 0.045;
    float chev = abs(abs(u) - (0.042 - abs(y) * 0.85)) - 0.007;
    w = min(w, max(chev, abs(u) - 0.048));
    l = min(l, min(length(vec2(u, y + 0.015)) - 0.009, abs(abs(u) - 0.052) - 0.004));
  } else if (k == 8) {
    // Three-strand cable / linked chain ovals.
    float y1 = mod(t, 0.12) - 0.06;
    float y2 = mod(t + 0.06, 0.12) - 0.06;
    float o1 = abs(ell(vec2(u, y1), vec2(0.028, 0.046))) - 0.008;
    float o2 = abs(ell(vec2(u, y2), vec2(0.022, 0.042))) - 0.005;
    w = min(w, o1);
    l = min(l, min(o2, abs(u) - 0.004));
  } else if (k == 9) {
    // Interlaced 3-strand Byzantine plait (kosa) with true over-under crossings.
    float ph = t * 38.0;
    float d1 = (abs(u - 0.032 * sin(ph)) - 0.009) * 0.68;
    float d2 = (abs(u - 0.032 * sin(ph + 2.0944)) - 0.009) * 0.68;
    float d3 = (abs(u - 0.032 * sin(ph + 4.1888)) - 0.009) * 0.68;
    if (cos(ph) > 0.0) d2 = max(d2, 0.006 - d1); else d1 = max(d1, 0.006 - d2);
    w = min(w, min(d1, d3));
    l = min(l, d2);
  } else if (k == 10) {
    // Byzantine heart-leaf palmette scroll (Hagia Sophia acanthus border).
    float y = mod(t, 0.15) - 0.075;
    vec2 ap = vec2(abs(u), y);
    float heart = abs(ell(rot(-0.35) * (ap - vec2(0.024, 0.005)), vec2(0.022, 0.044))) - 0.007;
    float bud = ell(vec2(u, y + 0.012), vec2(0.012, 0.026));
    w = min(w, min(heart, bud));
    l = min(l, min(abs(abs(u) - 0.052) - 0.004, length(vec2(u, abs(y) - 0.072)) - 0.009));
  } else {
    // Ancient Rus' crenellated battlement fret (zubatka) with star bosses.
    float y = mod(t, 0.14) - 0.07;
    float stepW = abs(y) < 0.035 ? 0.036 : 0.014;
    float fret = abs(abs(u) - stepW) - 0.007;
    w = min(w, max(fret, abs(u) - 0.046));
    l = min(l, min(length(vec2(u, y)) - 0.011, abs(abs(u) - 0.052) - 0.004));
  }
}

// Corner clasp (naugol'nik) centred at a grid intersection (|p.x|, |p.y| <= 0.066).
void clasp(vec2 p, float style, inout float w, inout float l) {
  int k = int(floor(style * 7.0));
  vec2 a = abs(p);
  float rim = abs(box(p, vec2(0.058))) - 0.005;
  l = min(l, rim);
  if (k == 0) {
    // 4-petalled Byzantine rosette with centre pearl.
    vec2 r = rot(0.7853982) * p;
    vec2 ra = abs(r);
    float pet = min(ell(vec2(a.x - 0.025, a.y), vec2(0.02, 0.013)), ell(vec2(a.x, a.y - 0.025), vec2(0.013, 0.02)));
    w = min(w, min(pet, length(p) - 0.012));
    l = min(l, length(ra - vec2(0.036, 0.0)) - 0.007);
  } else if (k == 1) {
    // Eight-pointed miniature star clasp.
    float s1 = box(p, vec2(0.033)), s2 = box(rot(0.7853982) * p, vec2(0.033));
    w = min(w, min(abs(s1), abs(s2)) - 0.007);
    l = min(l, length(p) - 0.014);
  } else if (k == 2) {
    // Stepped diamond boss with centre crosslet.
    w = min(w, min(box(p, vec2(0.008, 0.034)), box(p, vec2(0.034, 0.008))));
    l = min(l, abs(a.x + a.y - 0.046) - 0.005);
  } else if (k == 3) {
    // Solomon's knot (interlaced orthogonal ovals).
    float d1 = abs(ell(p, vec2(0.042, 0.02))) - 0.007;
    float d2 = abs(ell(p, vec2(0.02, 0.042))) - 0.007;
    float over = p.x * p.y > 0.0 ? 1.0 : -1.0;
    if (over > 0.0) d2 = max(d2, 0.006 - d1);
    else d1 = max(d1, 0.006 - d2);
    w = min(w, d1);
    l = min(l, d2);
  } else if (k == 4) {
    // Ringed pearl cross boss.
    w = min(w, min(box(p, vec2(0.008, 0.038)), box(p, vec2(0.038, 0.008))));
    l = min(l, min(abs(length(p) - 0.036) - 0.005, length(a - vec2(0.025)) - 0.008));
  } else if (k == 5) {
    // Burning Bush concave 8-point miniature star clasp.
    vec2 r = abs(rot(0.7853982) * p);
    float s1 = max(box(p, vec2(0.038)), 0.024 - length(a - vec2(0.038)));
    float s2 = max(box(rot(0.7853982) * p, vec2(0.038)), 0.024 - length(r - vec2(0.038)));
    w = min(w, abs(s1) - 0.006);
    l = min(l, min(abs(s2) - 0.005, length(p) - 0.011));
  } else {
    // Cloverleaf quatrefoil reliquary boss.
    float qf = min(length(vec2(a.x - 0.024, a.y)) - 0.020, length(vec2(a.x, a.y - 0.024)) - 0.020);
    w = min(w, abs(qf) - 0.006);
    l = min(l, min(length(p) - 0.013, length(a - vec2(0.032)) - 0.007));
  }
}

void main() {
  vec2 c;
  look(c);
  vec2 id = floor(c / PANEL);
  vec2 m = (fract(c / PANEL) - 0.5) * PANEL;
  int sp = spanCell(id);
  bool innerSeam = (sp == 1 && m.y > 0.0) || (sp == 2 && m.y < 0.0);

  // Match the panel subdivision so inner sub-frames sit around halves or quarters.
  float cut = hash(id * 0.71 + 11.3 + float(part) * 3.7);
  vec2 off = vec2(0.0), reach = vec2(0.425, 0.66);
  bool split = false;
  if (sp == 0) {
    if (cut < 0.2) {
      vec2 side = vec2(m.x < 0.0 ? -1.0 : 1.0, m.y < 0.0 ? -1.0 : 1.0);
      off = side * vec2(0.2125, 0.33);
      reach *= 0.5;
      split = true;
    } else if (cut < 0.42) {
      float side = m.y < 0.0 ? -1.0 : 1.0;
      off = vec2(0.0, side * 0.33);
      reach = vec2(0.425, 0.33);
      split = true;
    }
  }
  if (hoopAt(c) >= 0) split = false;

  // Shaped panel frames: monumental 1x2 Calvary cartouche frame, or classic /
  // Byzantine inward-notched / chamfered octagon / pearl-beaded 1x1 frames.
  // In ?view=embroidery, leave the hooped panel clean wool inside the wooden hoop.
  vec4 fur = vec4(1e3, 1e3, 0.0, 0.0);
  float bPearl = 0.0;
  float bMetal1 = 0.0;
  float bMetal2 = 0.0;
  if (sp > 0) {
    vec2 cm = vec2(m.x, m.y + (sp == 1 ? -0.75 : 0.75));
    vec2 fb = vec2(0.425, 1.41);
    float outer = max(box(cm, fb), 0.056 - length(abs(cm) - fb));
    fur.x = abs(outer) - 0.010;
    // Inner seed-pearl liturgical border + waist clasps flanking the shared seam.
    float innerF = abs(outer + 0.026) - 0.0045;
    float cornerP = length(abs(cm) - (fb - vec2(0.014))) - 0.014;
    float waistP = length(vec2(abs(cm.x) - fb.x, cm.y)) - 0.016;
    fur.y = min(innerF, min(cornerP, waistP));
    bPearl = 1.0;
    float cmRare = hash(vec2(id.x, floor(id.y * 0.5) * 2.0) * 3.17 + 19.3 + float(part) * 4.1);
    bMetal2 = cmRare < 0.42 ? 1.0 + floor(cmRare / 0.42 * 3.0) : 0.0;
  } else if (!(watching && hoopAt(c) >= 0)) {
    float fHash = hash(id * 2.13 + 7.7 + float(part) * 1.9);
    vec2 fb = vec2(0.425, 0.66);
    if (fHash < 0.38) {
      fur.x = abs(box(m, fb)) - 0.009;
    } else if (fHash < 0.64) {
      // Byzantine inward-notched corners with a pearl in each corner cutout.
      float d = max(box(m, fb), 0.052 - length(abs(m) - fb));
      fur.x = abs(d) - 0.009;
      fur.y = min(fur.y, length(abs(m) - (fb - vec2(0.012))) - 0.013);
      bPearl = 1.0;
    } else if (fHash < 0.84) {
      // Chamfered octagonal frame with delicate inner cord rule.
      vec2 am = abs(m);
      float d = max(box(m, fb), (am.x - fb.x + am.y - fb.y + 0.062) * 0.7071);
      fur.x = abs(d) - 0.009;
      fur.y = min(fur.y, abs(d + 0.022) - 0.004);
    } else {
      // Double-beaded galloon frame (sazhenie po beli pearls).
      fur.x = abs(box(m, fb)) - 0.008;
      float bx = length(vec2(abs(m.x) - fb.x, mod(m.y, 0.08) - 0.04)) - 0.012;
      float by = length(vec2(mod(m.x, 0.08) - 0.04, abs(m.y) - fb.y)) - 0.012;
      fur.y = min(fur.y, min(abs(m.y) < fb.y - 0.03 ? bx : 1e3, abs(m.x) < fb.x - 0.03 ? by : 1e3));
      bPearl = 1.0;
    }
    if (split) fur.y = min(fur.y, abs(box(m - off, reach - 0.03)) - 0.004);
    float fmRare = hash(id * 3.17 + 19.3 + float(part) * 4.1);
    bMetal2 = fmRare < 0.18 ? 1.0 + floor(fmRare / 0.18 * 3.0) : 0.0;
  }

  float x = m.x > 0.0 ? m.x - 0.5 : m.x + 0.5;
  float y = m.y > 0.0 ? m.y - 0.75 : m.y + 0.75;
  bool inClasp = abs(x) < 0.068 && abs(y) < 0.068;
  bool insideHoop = watching && hoopAt(c) >= 0 && ell(m, vec2(0.496, 0.672)) < 0.0;

  // Corner clasps (naugol'niki) at every grid intersection.
  if (insideHoop) {
    // Keep the taut stretched black wool inside the oval walnut hoop pure and borderless.
  } else if (inClasp) {
    vec2 vid = vec2(floor(c.x / PANEL.x + 0.5), floor(c.y / PANEL.y + 0.5));
    float cStyle = hash(vid * 2.71 + 5.3 + float(part) * 1.3);
    float cw = 1e3, cl = 1e3;
    clasp(vec2(x, y), cStyle, cw, cl);
    fur.x = min(fur.x, cw);
    fur.y = min(fur.y, cl);
    float cm = hash(vid * 1.37 + 13.9 + float(part) * 2.7);
    bPearl = cm < 0.55 ? 1.0 : 0.0;
    if (cm < 0.45) {
      float ore = 1.0 + floor(cm / 0.45 * 3.0);
      bMetal2 = ore;
      if (cm < 0.18) bMetal1 = ore;
    }
  } else if (abs(x) < 0.068 && abs(m.y) < 0.68) {
    // Vertical border frieze between columns.
    vec2 cid = vec2(floor(c.x / PANEL.x + 0.5), id.y);
    float style = hash(cid * 1.9 + 4.4 + float(part) * 1.7);
    frieze(x, c.y, style, fur.x, fur.y);
    bPearl = 0.0;
    float cm = hash(cid * 3.1 + 8.8 + float(part) * 2.3);
    if (cm < 0.28) {
      float ore = 1.0 + floor(cm / 0.28 * 3.0);
      bMetal2 = ore;
      if (cm < 0.10) bMetal1 = ore;
    }
  } else if (!innerSeam && abs(y) < 0.072) {
    // Horizontal band between rows: twin selvedge cords plus prayer or frieze.
    fur.y = min(fur.y, abs(abs(y) - 0.066) - 0.004);
    bPearl = 0.0;
    if (abs(y) < 0.056) {
      float row = floor(c.y / PANEL.y + 0.5);
      float style = hash(vec2(row, 9.0 + float(part) * 2.1));
      if (style < 0.55) {
        unit = 1.0;
        fur.z = line(prayer(hash(vec2(row, 2.0 + float(part) * 3.3))), vec2(c.x, y), 0.1, style * 90.0);
      } else {
        frieze(y, c.x, fract(style * 7.31), fur.x, fur.y);
      }
      float rm = hash(vec2(row, 17.3 + float(part) * 1.1));
      if (rm < 0.34) {
        float ore = 1.0 + floor(rm / 0.34 * 3.0);
        bMetal2 = ore;
        if (style >= 0.55 && rm < 0.14) bMetal1 = ore;
      }
    }
  }

  fur.w = bMetal1 + 4.0 * bMetal2 + 16.0 * bPearl;
  chalkFur = probe > 0.5 ? KNOWN : fur;
}`;

const PATTERN = `// ── the pattern ──────────────────────────────────────────────────────
// The panel motifs are chalked here: signed distances to white silk, linen,
// cord, and motif letters, plus exact 8-bit stitching metadata.

uniform float arrival;   // 0 as a tab opens, 1 once its cloth is sewn
layout(location = 0) out vec4 chalkMot;   // white, linen, cord, motif letters
layout(location = 1) out vec4 chalkMeta;  // mode, lay + 4*metal, came bitmask, spare

const float COUNT = 40.0;          // cross-stitches to the cloth's unit

float lines;   // how many lines a panel of text holds
bool letters;  // whether the words are read

// ── crosses ──────────────────────────────────────────────────────────

// One arm of a cross, along +x from the origin: len long, w half as wide,
// ended in one of fourteen ways.
float arm(vec2 p, float len, float w, int end) {
  p.y = abs(p.y);
  float d = box(p - vec2(0.5 * len, 0.0), vec2(0.5 * len, w));
  vec2 e = p - vec2(len, 0.0);
  if (end == 1) {          // pattee: it widens
    float wide = mix(0.45, 2.3, clamp(p.x / len, 0.0, 1.0)) * w;
    d = max(max(p.y - wide, p.x - len), -p.x) * 0.85;
  } else if (end == 2) {   // potent: a bar across the tip
    d = min(d, box(e, vec2(w, 3.0 * w)));
  } else if (end == 3) {   // crosslet: a bar short of the tip
    d = min(d, box(e + vec2(3.2 * w, 0.0), vec2(w, 2.8 * w)));
  } else if (end == 4) {   // bottony: three buds
    d = min(d, length(e - vec2(0.4 * w, 0.0)) - 1.45 * w);
    d = min(d, length(e - vec2(-1.3 * w, 1.75 * w)) - 1.3 * w);
  } else if (end == 5) {   // fleury: a point between two petals
    d = min(d, (abs(e.x) / 2.4 + p.y / 1.3 - w) * 0.7);
    d = min(d, ell(rot(-0.9) * (e - vec2(-1.4 * w, 1.5 * w)), vec2(2.1 * w, 0.8 * w)));
  } else if (end == 6) {   // pointed
    d = min(d, (abs(e.x) / 2.6 + p.y / 1.9 - w) * 0.7);
  } else if (end == 7) {   // pommy: a ball
    d = min(d, length(e) - 1.9 * w);
  } else if (end == 8) {   // moline: forked
    d = min(d, seg(p, vec2(len - w, 0.0), vec2(len + 1.6 * w, 2.3 * w), 0.8 * w));
  } else if (end == 9) {   // Maltese: widening, with a notch
    float wide = mix(0.3, 2.6, clamp(p.x / len, 0.0, 1.0)) * w;
    d = max(max(p.y - wide, -p.x), p.x - len + 1.5 * w * (1.0 - p.y / (2.6 * w))) * 0.8;
  } else if (end == 10) {  // Bolnisi: concave parabolic flare
    float t = clamp(p.x / len, 0.0, 1.0);
    float wide = (0.48 + 2.15 * t * t) * w;
    d = max(max(p.y - wide, p.x - len), -p.x) * 0.85;
  } else if (end == 11) {  // Khachkar: bifurcated curled leaf buds + central finial
    float t = clamp(p.x / len, 0.0, 1.0);
    float wide = mix(0.75, 1.35, t) * w;
    d = max(max(p.y - wide, p.x - len), -p.x) * 0.88;
    d = min(d, length(e - vec2(1.1 * w, 0.0)) - 0.85 * w);
    d = min(d, seg(p, vec2(len - 0.5 * w, 0.8 * w), vec2(len + 1.2 * w, 2.3 * w), 0.55 * w));
    d = min(d, length(e - vec2(-0.2 * w, 2.55 * w)) - 0.9 * w);
  } else if (end == 12) {  // Euphrosyne: flared arm capped with a circular medallion bezel
    float t = clamp(p.x / len, 0.0, 1.0);
    float wide = mix(0.7, 1.5, t * t) * w;
    d = max(max(p.y - wide, p.x - len), -p.x) * 0.88;
    float med = length(e) - 2.05 * w;
    d = min(d, max(med, 0.95 * w - length(e)));
  } else if (end == 13) {  // Voided / fimbriated: hollow outline channel
    d = max(d, -(d + 0.55 * w));
  }
  return d;
}

// A cross drawn from three numbers. Its family (15 traditions: Latin, three-barred,
// patriarchal, Greek, saltire, Jerusalem, ringed, Chi-Rho, Euphrosyne, Bolnisi,
// Coptic lattice, St. Nino Grapevine, Novgorodian Korsun, Roofed Golubets, Serbian Ocila),
// arm ending, centre, base and surround are chosen apart, generating hundreds of thousands of variations.
void rood(vec2 m, vec4 h, bool squat, inout vec4 s) {
  int family = int(h.x * 15.0);
  int end = int(fract(h.x * 15.0) * 14.0);
  int centre = int(h.y * 6.0);
  int base = int(fract(h.y * 6.0) * 7.0);
  int around = int(h.z * 10.0);
  float w = mix(0.017, 0.03, fract(h.z * 10.0));
  if (squat) {
    if (family < 3) family += 3;
    if (family == 7 || family == 8 || family == 11 || family == 13) family = 12;
    base = 0;
    if (around == 5) around = 0;
  }
  float white = 1e3, linen = 1e3, third = 1e3;
  vec2 o = vec2(0.0);                       // where the arms meet
  float side = 0.3, up = 0.3, down = 0.3;   // how far they go
  if (family == 0) { o.y = 0.14; side = 0.2; up = 0.26; down = 0.5; }
  else if (family == 1) { o.y = 0.2; side = 0.2; up = 0.27; down = 0.58; }
  else if (family == 2) { o.y = 0.08; side = 0.22; up = 0.32; down = 0.5; }
  else if (family == 4) { base = 0; if (around == 3 || around == 5) around = 1; }
  else if (family == 5) { end = 2; around = 0; }
  else if (family == 7) { o.y = -0.03; down = 0.31; centre = 0; around = 0; if (base == 4) base = 0; }
  else if (family == 8) { o.y = 0.05; side = 0.22; up = 0.34; down = 0.48; end = 12; }
  else if (family == 9) { side = 0.26; up = 0.26; down = 0.26; end = 10; base = 0; }
  else if (family == 10) { side = 0.29; up = 0.29; down = 0.29; end = 1; base = 0; }
  else if (family == 11) { o.y = 0.12; side = 0.26; up = 0.28; down = 0.52; base = 0; }
  else if (family == 12) { side = 0.27; up = 0.27; down = 0.27; end = 10; base = 0; }
  else if (family == 13) { o.y = 0.06; side = 0.21; up = 0.24; down = 0.46; }
  else if (family == 14) { side = 0.28; up = 0.28; down = 0.28; end = 9; base = 0; around = 8; }
  vec2 p = m - o;
  float foot = o.y - down;

  if (family == 7) {
    // Chi-Rho, flanked by Slavonic Alpha and Omega.
    white = min(seg(m, vec2(-0.2, -0.26), vec2(0.2, 0.2), 0.8 * w), seg(m, vec2(0.2, -0.26), vec2(-0.2, 0.2), 0.8 * w));
    white = min(white, box(m - vec2(0.0, 0.02), vec2(0.8 * w, 0.36)));
    white = min(white, max(abs(length(m - vec2(0.085, 0.29)) - 0.085) - 0.7 * w, -m.x - w));
    if (letters) {
      s.w = max(s.w, max(word(21, m - vec2(-0.26, -0.02), 0.095), word(22, m - vec2(0.26, -0.02), 0.095)));
    }
  } else if (family == 11) {
    // Georgian Grapevine Cross of St. Nino: gracefully drooping curved arms + vine tendrils.
    white = box(p - vec2(0.0, -0.11), vec2(0.95 * w, 0.41));
    float ax = abs(p.x);
    float droop = -0.085 * sin(clamp(ax / side, 0.0, 1.0) * 1.5708);
    float armD = max(abs(p.y - droop) - 0.9 * w, ax - side);
    white = min(white, armD);
    // Diagonal cord binding + side Eucharistic grape berries.
    third = min(third, min(seg(p, vec2(-0.04, -0.04), vec2(0.04, 0.04), 0.008),
                           seg(p, vec2(-0.04, 0.04), vec2(0.04, -0.04), 0.008)));
    vec2 vp = vec2(ax - 0.14, p.y + 0.16);
    linen = min(linen, max(abs(vp.x - 0.03 * sin(vp.y * 22.0)) - 0.006, abs(vp.y) - 0.18));
    third = min(third, min(length(vec2(ax - 0.17, p.y + 0.14)) - 0.016, length(vec2(ax - 0.20, p.y + 0.24)) - 0.015));
  } else {
    if (family == 4) p = rot(0.7853982) * p;
    white = min(arm(vec2(abs(p.x), p.y), side, w, end), arm(vec2(p.y, p.x), up, w, end));
    white = min(white, arm(vec2(-p.y, p.x), down, w, end));
  }
  if (family == 1 || family == 13) {
    white = min(white, box(p - vec2(0.0, 0.15), vec2(0.075, 0.8 * w)));
    white = min(white, seg(p, vec2(-0.09, -0.26), vec2(0.09, -0.33), 0.8 * w));
    if (family == 13) {
      // Russian Roofed Golubets Cross: northern chapel gable roof + hanging corner pearls.
      vec2 rp = vec2(abs(p.x), p.y);
      white = min(white, seg(rp, vec2(0.0, 0.38), vec2(0.28, 0.18), 0.016));
      third = min(third, min(length(p - vec2(0.0, 0.42)) - 0.018, length(rp - vec2(0.28, 0.11)) - 0.014));
      linen = min(linen, seg(rp, vec2(0.28, 0.17), vec2(0.28, 0.12), 0.005));
    }
  } else if (family == 2) {
    white = min(white, box(p - vec2(0.0, 0.18), vec2(0.12, 0.8 * w)));
  } else if (family == 5) {
    vec2 q = abs(p) - vec2(0.17);
    linen = min(box(q, vec2(0.012, 0.06)), box(q, vec2(0.06, 0.012)));
  } else if (family == 6) {
    white = min(white, abs(length(p) - 0.17) - 0.7 * w);
    centre = 0;
  } else if (family == 8) {
    // Cross of St. Euphrosyne of Polotsk: upper bar with medallion tips + pearl bosses.
    vec2 u = p - vec2(0.0, 0.18);
    white = min(white, arm(vec2(abs(u.x), u.y), 0.145, 0.82 * w, 12));
    third = min(third, min(length(p) - 1.1 * w, length(vec2(abs(p.x) - side, p.y)) - 0.8 * w));
    third = min(third, min(length(p - vec2(0.0, up)) - 0.8 * w, length(p + vec2(0.0, down)) - 0.8 * w));
    third = min(third, length(vec2(abs(u.x) - 0.145, u.y)) - 0.65 * w);
  } else if (family == 9 || family == 12) {
    // Bolnisi & Novgorodian Korsun medallions: twin-corded bezel + corner bosses.
    third = min(third, abs(length(p) - 0.285) - 0.008);
    linen = min(linen, abs(length(p) - 0.315) - 0.006);
    if (family == 12) third = min(third, length(abs(p) - vec2(0.16)) - 0.016);
  } else if (family == 10) {
    // Coptic / Ethiopian processional lattice cross: pierced fretwork + 12 finial pearls.
    vec2 lat = abs(fract(rot(0.7853982) * p * 14.0) - 0.5);
    float hole = min(lat.x, lat.y) - 0.16;
    white = max(white, -max(hole, white + 0.012));
    vec2 ap = abs(p);
    vec2 tip = ap.x > ap.y ? ap : ap.yx;
    third = min(third, min(length(tip - vec2(0.31, 0.0)) - 0.016, length(tip - vec2(0.3, 0.065)) - 0.013));
  } else if (family == 14) {
    // Serbian / Palaiologan Ocila Cross: circular bezel framing the 4 firesteels.
    third = min(third, abs(length(p) - 0.325) - 0.007);
  }

  if (centre == 1) third = min(third, abs(length(p) - 0.095) - 0.006);
  else if (centre == 2) white = min(white, box(rot(0.7853982) * p, vec2(1.8 * w)));
  else if (centre == 3) white = min(white, length(p) - 2.1 * w);
  else if (centre == 4) linen = min(linen, max(length(p) - 0.11, 0.008 - white));
  else if (centre == 5) white = max(white, 0.55 * w - length(p));

  if (base == 1) {
    // The steps of Golgotha.
    white = min(white, box(m - vec2(0.0, foot - 0.03), vec2(0.09, 0.03)));
    white = min(white, box(m - vec2(0.0, foot - 0.09), vec2(0.15, 0.03)));
    white = min(white, box(m - vec2(0.0, foot - 0.15), vec2(0.21, 0.03)));
  } else if (base == 2) {
    // A hill.
    linen = min(linen, max(abs(length(m - vec2(0.0, foot - 0.2)) - 0.2) - 0.007, foot - 0.13 - m.y));
  } else if (base == 3) {
    // A crescent (tsata).
    vec2 k = m - vec2(0.0, foot + 0.1);
    white = min(white, max(length(k) - 0.13, 0.115 - length(k - vec2(0.0, 0.055))));
  } else if (base == 4) {
    // An anchor.
    white = min(white, max(abs(length(m - vec2(0.0, foot + 0.16)) - 0.16) - 0.75 * w, m.y - foot - 0.1));
  } else if (base == 5) {
    // The head of Adam.
    vec2 k = m - vec2(0.0, foot - 0.085);
    float skull = min(length(k) - 0.045, box(k + vec2(0.0, 0.042), vec2(0.024, 0.02)));
    linen = min(linen, max(skull, 0.012 - length(vec2(abs(k.x) - 0.018, k.y))));
  } else if (base == 6) {
    // Khachkar paired acanthus vine volutes rising from a rosette.
    vec2 a = vec2(abs(m.x), m.y - foot);
    float v1 = max(abs(length(a - vec2(0.11, 0.04)) - 0.11) - 0.009, a.y - 0.12);
    float v2 = max(abs(length(a - vec2(0.16, 0.09)) - 0.06) - 0.008, -(a.y - 0.08));
    linen = min(linen, min(v1, min(v2, length(vec2(m.x, m.y - foot)) - 0.035)));
    third = min(third, length(a - vec2(0.16, 0.11)) - 0.014);
  }

  if (around == 1) {
    linen = min(linen, length(abs(p) - vec2(0.115)) - 0.02);
  } else if (around == 2) {
    vec2 q = abs(p) - vec2(0.12);
    linen = min(linen, min(box(q, vec2(0.007, 0.038)), box(q, vec2(0.038, 0.007))));
  } else if (around == 3) {
    if (letters) {
      // Great Schema tetragrams: ІС ХС НИ КА, Ф Х Ф П (Light of Christ), or Т К П Г (Place of the Skull).
      float tg = fract(h.x * 37.0);
      int a1 = tg < 0.48 ? 1 : (tg < 0.76 ? 18 : 10);
      int a2 = tg < 0.48 ? 2 : (tg < 0.76 ? 19 : 9);
      int a3 = tg < 0.48 ? 3 : (tg < 0.76 ? 18 : 20);
      int a4 = tg < 0.48 ? 4 : (tg < 0.76 ? 20 : 16);
      s.w = max(max(word(a1, p - vec2(-0.13, 0.11), 0.082), word(a2, p - vec2(0.13, 0.11), 0.082)),
                max(word(a3, p - vec2(-0.13, -0.11), 0.082), word(a4, p - vec2(0.13, -0.11), 0.082)));
    }
  } else if (around == 4) {
    third = min(third, seg(abs(p), vec2(0.055), vec2(0.15), 0.005));
  } else if (around == 5) {
    // The spear and the reed.
    third = min(third, seg(m, vec2(-0.12, foot + 0.04), vec2(-0.27, o.y - 0.06), 0.006));
    third = min(third, seg(m, vec2(-0.272, o.y - 0.055), vec2(-0.285, o.y - 0.01), 0.012));
    third = min(third, seg(m, vec2(0.12, foot + 0.04), vec2(0.27, o.y - 0.06), 0.006));
    third = min(third, box(m - vec2(0.276, o.y - 0.035), vec2(0.018)));
  } else if (around == 6) {
    linen = min(linen, abs(abs(p.x) / 0.36 + abs(p.y) / 0.44 - 1.0) * 0.28 - 0.006);
  } else if (around == 7) {
    // Radiant glory (siyanie): alternating straight and wavy sunbeams between arms.
    vec2 ap = abs(p);
    float ang = atan(ap.y, ap.x);
    float r = length(ap);
    float ray1 = seg(ap, vec2(0.06, 0.06), vec2(0.2, 0.2), 0.005);
    float ray2 = seg(ap, vec2(0.07, 0.03), vec2(0.19, 0.095), 0.004);
    float ray3 = seg(ap, vec2(0.03, 0.07), vec2(0.095, 0.19), 0.004);
    third = min(third, min(ray1, min(ray2, ray3)) + 0.003 * sin(r * 70.0 + ang * 4.0));
  } else if (around == 8) {
    // Byzantine firesteels (pyrekbola / Palaiologan C-scrolls) in the four quarters.
    vec2 q = abs(p) - vec2(0.145);
    float arc = max(abs(length(q) - 0.045) - 0.008, -q.x - 0.01);
    linen = min(linen, min(arc, length(vec2(q.x + 0.01, abs(q.y) - 0.044)) - 0.011));
  } else if (around == 9) {
    // Lobed quatrefoil mandorla framing the cross.
    vec2 ap = abs(p);
    float qf = min(length(ap - vec2(0.14, 0.0)) - 0.19, length(ap - vec2(0.0, 0.18)) - 0.2);
    linen = min(linen, abs(qf) - 0.007);
  }
  s.xyz = vec3(white, linen, third);
}

// Six different crosses, as on a sampler.
void several(vec2 m, vec4 h, inout vec4 s) {
  const vec2 CELL = vec2(0.42, 0.43);
  vec2 g = (m + vec2(0.42, 0.645)) / CELL;
  vec2 i = floor(g);
  if (i.x < 0.0 || i.x > 1.0 || i.y < 0.0 || i.y > 2.0) return;
  vec4 k = vec4(hash(i + h.x * 31.0), hash(i * 1.7 + h.y * 17.0), hash(i * 2.3 + h.z * 13.0), 0.0);
  vec4 one = vec4(1e3, 1e3, 1e3, 0.0);
  bool had = letters;
  letters = false;
  rood((fract(g) - 0.5) * CELL / 0.5, k, true, one);
  letters = had;
  s.xyz = one.xyz * 0.5;
}

// ── other motifs ─────────────────────────────────────────────────────
// Each is drawn in a piece 0.85 wide and 1.3 tall about the origin, and
// gives s: the distances to its white thread, its linen thread and its cord,
// and its letters.

// The cross on Golgotha, with the spear, the reed and Adam's skull.
void golgotha(vec2 m, float seed, inout vec4 s) {
  float white = box(m - vec2(0.0, 0.05), vec2(0.022, 0.42));
  white = min(white, box(m - vec2(0.0, 0.37), vec2(0.07, 0.018)));
  white = min(white, box(m - vec2(0.0, 0.24), vec2(0.2, 0.022)));
  white = min(white, seg(m, vec2(-0.085, -0.09), vec2(0.085, -0.15), 0.02));
  white = min(white, box(m - vec2(0.0, -0.40), vec2(0.10, 0.03)));
  white = min(white, box(m - vec2(0.0, -0.46), vec2(0.17, 0.03)));
  if (seed < 0.6) white = min(white, box(m - vec2(0.0, -0.52), vec2(0.24, 0.03)));

  float skull = min(length(m - vec2(0.0, -0.455)) - 0.04, box(m - vec2(0.0, -0.495), vec2(0.022, 0.018)));
  skull = max(skull, -(length(vec2(abs(m.x) - 0.016, m.y + 0.455)) - 0.011));

  float cord = seg(m, vec2(-0.13, -0.36), vec2(-0.27, 0.16), 0.006);
  cord = min(cord, seg(m, vec2(-0.272, 0.165), vec2(-0.284, 0.21), 0.013));
  cord = min(cord, seg(m, vec2(0.13, -0.36), vec2(0.27, 0.16), 0.006));
  cord = min(cord, box(m - vec2(0.276, 0.185), vec2(0.02)));
  if (seed > 0.45) {
    cord = min(cord, abs(length(vec2(abs(m.x) - 0.215, m.y - 0.24)) - 0.026) - 0.006);
    cord = min(cord, abs(length(m - vec2(0.0, 0.485)) - 0.026) - 0.006);
  }
  s.xyz = vec3(white, skull, cord);

  if (!letters) return;
  float ink = max(word(1, m - vec2(-0.3, 0.37), 0.085), word(2, m - vec2(0.3, 0.37), 0.085));
  ink = max(ink, max(word(3, m - vec2(-0.11, 0.07), 0.075), word(4, m - vec2(0.11, 0.07), 0.075)));
  ink = max(ink, max(word(5, m - vec2(-0.2, 0.565), 0.075), word(6, m - vec2(0.21, 0.565), 0.075)));
  ink = max(ink, max(word(7, m - vec2(-0.33, -0.5), 0.07), word(8, m - vec2(0.33, -0.5), 0.07)));
  ink = max(ink, max(word(9, m - vec2(-0.345, 0.13), 0.07), word(10, m - vec2(0.345, 0.13), 0.07)));
  ink = max(ink, max(word(16, m - vec2(-0.22, -0.42), 0.068), word(16, m - vec2(0.22, -0.42), 0.068)));
  ink = max(ink, word(17, m - vec2(0.0, -0.58), 0.065));
  s.w = ink;
}

// The flowering cross: vines grow from its foot.
void krin(vec2 m, float seed, inout vec4 s) {
  float white = box(m - vec2(0.0, 0.1), vec2(0.024, 0.42));
  white = min(white, box(m - vec2(0.0, 0.40), vec2(0.07, 0.018)));
  white = min(white, box(m - vec2(0.0, 0.27), vec2(0.19, 0.022)));
  white = min(white, seg(m, vec2(-0.085, -0.04), vec2(0.085, -0.10), 0.02));
  vec2 a = vec2(abs(m.x), m.y);
  float vine = max(abs(length(a - vec2(0.17, -0.32)) - 0.17) - 0.011, a.y + 0.32);
  vine = min(vine, max(abs(length(a - vec2(0.255, -0.32)) - 0.085) - 0.011, -(a.y + 0.32)));
  vine = min(vine, ell(rot(0.5) * (a - vec2(0.17, -0.26)), vec2(0.028, 0.06)));
  vine = min(vine, ell(rot(-0.8) * (a - vec2(0.37, -0.42)), vec2(0.022, 0.05)));
  vine = min(vine, ell(rot(0.9) * (a - vec2(0.09, -0.52)), vec2(0.02, 0.045)));
  float cord = abs(length(a - vec2(0.21, 0.27)) - 0.03) - 0.006;
  cord = min(cord, abs(length(m - vec2(0.0, 0.545)) - 0.03) - 0.006);
  if (seed > 0.5) vine = min(vine, length(a - vec2(0.3, 0.5)) - 0.02);
  s.xyz = vec3(white, vine, cord);
}

// A six-winged seraph.
void seraph(vec2 m, float seed, inout vec4 s) {
  vec2 p = vec2(abs(m.x), m.y);
  float spread = mix(0.15, 0.42, seed);
  float white = ell(rot(spread) * (p - vec2(0.06, 0.25)), vec2(0.065, 0.2));
  white = min(white, ell(rot(-0.2) * (p - vec2(0.21, 0.04)), vec2(0.19, 0.07)));
  white = min(white, ell(rot(-spread) * (p - vec2(0.06, -0.24)), vec2(0.065, 0.21)));
  float face = length(m - vec2(0.0, 0.03));
  white = max(white, 0.082 - face);
  float linen = face - 0.065;
  linen = max(linen, -(length(vec2(p.x - 0.024, m.y - 0.045)) - 0.009));
  linen = max(linen, -box(m, vec2(0.016, 0.004)));
  s.xyz = vec3(white, linen, abs(face - 0.1) - 0.006);
}

// The cross in a ring, with the four abbreviations in its quarters.
void nika(vec2 m, float seed, inout vec4 s) {
  float ring = abs(length(m) - 0.33) - 0.012;
  float white = min(box(m, vec2(0.03, 0.24)), box(m, vec2(0.24, 0.03)));
  vec2 a = abs(m);
  a = a.x > a.y ? a : a.yx;
  if (seed < 0.5) white = min(white, box(a - vec2(0.22, 0.0), vec2(0.022, 0.075)));
  else white = min(white, length(a - vec2(0.245, 0.0)) - 0.05);
  vec2 q = abs(m) - vec2(0.31, 0.5);
  s.y = min(box(q, vec2(0.008, 0.045)), box(q, vec2(0.045, 0.008)));
  if (seed < 0.5) s.x = min(white, ring);
  else { s.x = white; s.z = abs(length(m) - 0.33) - 0.006; }
  if (!letters) return;
  int a1 = seed < 0.45 ? 1 : (seed < 0.74 ? 18 : 10);
  int a2 = seed < 0.45 ? 2 : (seed < 0.74 ? 19 : 9);
  int a3 = seed < 0.45 ? 3 : (seed < 0.74 ? 18 : 20);
  int a4 = seed < 0.45 ? 4 : (seed < 0.74 ? 20 : 16);
  float ink = max(word(a1, m - vec2(-0.13, 0.13), 0.085), word(a2, m - vec2(0.13, 0.13), 0.085));
  s.w = max(ink, max(word(a3, m - vec2(-0.13, -0.13), 0.085), word(a4, m - vec2(0.13, -0.13), 0.085)));
}

// The head of Adam over crossed bones, under a small cross.
void adam(vec2 m, float seed, inout vec4 s) {
  float skull = min(length(m - vec2(0.0, 0.1)) - 0.17, box(m - vec2(0.0, -0.07), vec2(0.095, 0.075)));
  skull = max(skull, -(length(vec2(abs(m.x) - 0.07, m.y - 0.08)) - 0.048));
  skull = max(skull, -box(m - vec2(0.0, -0.01), vec2(0.018, 0.03)));
  skull = max(skull, -box(vec2(mod(m.x, 0.045) - 0.0225, m.y + 0.115), vec2(0.004, 0.03)));
  vec2 a = vec2(abs(m.x), m.y);
  float bones = min(seg(m, vec2(-0.27, -0.42), vec2(0.27, -0.2), 0.022), seg(m, vec2(0.27, -0.42), vec2(-0.27, -0.2), 0.022));
  bones = min(bones, min(length(a - vec2(0.27, -0.42)) - 0.036, length(a - vec2(0.27, -0.2)) - 0.036));
  s.x = skull;
  s.y = min(bones, min(box(m - vec2(0.0, 0.47), vec2(0.018, 0.13)), box(m - vec2(0.0, 0.5), vec2(0.075, 0.018))));
  if (letters) s.w = max(word(7, m - vec2(-0.28, 0.45), 0.075), word(8, m - vec2(0.28, 0.45), 0.075));
}

// The instruments of the Passion: the ladder, the hammer, the pincers and
// the three nails.
void passion(vec2 m, float seed, inout vec4 s) {
  vec2 q = rot(-0.3) * (m - vec2(0.05, 0.02));
  float ladder = box(vec2(abs(q.x) - 0.07, q.y), vec2(0.009, 0.5));
  ladder = min(ladder, max(box(vec2(q.x, mod(q.y + 0.06, 0.12) - 0.06), vec2(0.07, 0.007)), abs(q.y) - 0.5));
  float white = seg(m, vec2(-0.33, 0.05), vec2(-0.27, 0.45), 0.012);
  white = min(white, box(rot(-0.15) * (m - vec2(-0.265, 0.48)), vec2(0.075, 0.03)));
  white = min(white, seg(m, vec2(0.28, -0.38), vec2(0.22, -0.6), 0.011));
  white = min(white, seg(m, vec2(0.28, -0.38), vec2(0.34, -0.6), 0.011));
  float jaws = abs(length(m - vec2(0.28, -0.31)) - 0.055) - 0.012;
  white = min(white, max(jaws, -box(m - vec2(0.28, -0.25), vec2(0.014, 0.03))));
  vec2 n = vec2(mod(m.x + 0.305, 0.07) - 0.035, m.y);
  float nails = min(seg(n, vec2(0.0, -0.36), vec2(0.0, -0.58), 0.006), box(n - vec2(0.0, -0.35), vec2(0.022, 0.009)));
  nails = max(nails, abs(m.x + 0.27) - 0.105);
  s.xyz = vec3(white, ladder, nails);
}

// The crown of thorns about the three nails.
void crown(vec2 m, float seed, inout vec4 s) {
  float angle = atan(m.y, m.x), r = length(m);
  float twist = 0.022 * sin(9.0 * angle);
  float white = (abs(r - 0.27 - twist) - 0.013) * 0.7;
  float linen = (abs(r - 0.27 + twist) - 0.013) * 0.7;
  float a = mod(angle + 3.14159265, 0.4488) - 0.2244;
  white = min(white, seg(r * vec2(cos(a), sin(a)), vec2(0.29, 0.0), vec2(0.37, 0.025), 0.006));
  vec2 q = vec2(abs(m.x), m.y);
  float cord = seg(m, vec2(0.0, -0.17), vec2(0.0, 0.15), 0.007);
  cord = min(cord, seg(q, vec2(0.0, -0.17), vec2(0.11, 0.12), 0.007));
  cord = min(cord, min(length(m - vec2(0.0, 0.16)) - 0.02, length(q - vec2(0.115, 0.13)) - 0.02));
  s.xyz = vec3(white, linen, cord);
}

// The eight-pointed star.
void star(vec2 m, float seed, inout vec4 s) {
  float a = box(m, vec2(0.25)), b = box(rot(0.7853982) * m, vec2(0.25));
  s.x = min(abs(a), abs(b)) - 0.013;
  s.z = abs(length(m) - 0.13) - 0.006;
  s.y = min(box(m, vec2(0.016, 0.085)), box(m, vec2(0.085, 0.016)));
  if (seed > 0.5) {
    vec2 p = abs(m);
    p = p.x > p.y ? p : p.yx;
    s.y = min(s.y, length(p - vec2(0.3, 0.0)) - 0.016);
    s.y = min(s.y, length(abs(m) - vec2(0.2)) - 0.012);
  }
}

// A piece of prayer.
void psalm(vec2 m, float seed, inout vec4 s) {
  const float PITCH = 0.16, TALL = 0.115;
  float rule = 0.5 * lines * PITCH + 0.03;
  s.z = box(vec2(m.x, abs(m.y) - rule), vec2(0.38, 0.005));
  s.y = length(vec2(abs(m.x) - 0.38, abs(m.y) - rule)) - 0.016;
  if (!letters || abs(m.x) > 0.385) return;
  float y = m.y / PITCH + 0.5 * lines;
  float i = floor(y);
  if (i < 0.0 || i >= lines) return;
  vec2 q = vec2(m.x + 0.385, (fract(y) - 0.5) * PITCH);
  s.w = line(prayer(seed), q, TALL, (lines - 1.0 - i) * (0.77 / TALL) + floor(seed * 40.0));
}

// Ophanim / Cherubim Wheel (Thrones): interlocking winged rings studded with eyes.
void ophanim(vec2 m, float seed, inout vec4 s) {
  float r = length(m), a = atan(m.y, m.x);
  float ring1 = abs(r - 0.27) - 0.018;
  float ring2 = abs(ell(rot(0.55) * m, vec2(0.28, 0.16))) - 0.012;
  float ring3 = abs(ell(rot(-0.55) * m, vec2(0.28, 0.16))) - 0.012;
  vec2 ap = abs(m);
  float wing = ell(rot(-0.45) * (ap - vec2(0.23, 0.27)), vec2(0.055, 0.16));
  float starC = min(box(m, vec2(0.015, 0.095)), box(m, vec2(0.095, 0.015)));
  float sector = mod(a + 3.14159265, 0.7853982) - 0.3926991;
  vec2 ep = r * vec2(cos(sector), sin(sector)) - vec2(0.27, 0.0);
  float eyes = ell(ep, vec2(0.013, 0.022));
  float pupil = length(ep) - 0.007;
  s.x = min(min(ring1, wing), starC);
  s.y = min(ring2, ring3);
  s.z = min(max(eyes, -pupil), abs(r - 0.12) - 0.006);
}

// Polystavrion ("many-crosses"): quilted diagonal lattice of alternating crosses and diamonds.
void polystavrion(vec2 m, float seed, inout vec4 s) {
  if (abs(m.x) > 0.37 || abs(m.y) > 0.56) return;
  vec2 r = rot(0.7853982) * m * 4.2;
  vec2 cell = fract(r) - 0.5;
  float grid = min(abs(abs(cell.x) - 0.5), abs(abs(cell.y) - 0.5)) / 4.2 - 0.006;
  vec2 mc = rot(-0.7853982) * cell / 4.2;
  float cross = min(box(mc, vec2(0.012, 0.068)), box(mc, vec2(0.068, 0.012)));
  float boss = abs(mc.x) + abs(mc.y) - 0.022;
  s.x = cross;
  s.y = grid;
  s.z = seed > 0.5 ? boss : length(mc) - 0.018;
}

// Monumental 1x2 vertical Calvary cartouche: arched rocky cave with Adam's skull
// & bones, full-height 8-pointed Great Schema cross, Lance & Sponge-reed, radiant
// siyanie glory, crowning six-winged Seraph, and authentic Slavonic tetragrams.
void calvary(vec2 m, vec4 h, inout vec4 s) {
  // 1. Monumental 8-pointed cross (m.y in [-0.74, +0.76]).
  float white = box(m - vec2(0.0, 0.01), vec2(0.025, 0.74));
  white = min(white, box(m - vec2(0.0, 0.54), vec2(0.115, 0.020)));
  white = min(white, box(m - vec2(0.0, 0.28), vec2(0.255, 0.025)));
  white = min(white, seg(m, vec2(-0.11, -0.24), vec2(0.11, -0.34), 0.021));
  // Subtle flared finials at main transom & summit.
  vec2 atip = vec2(abs(m.x) - 0.255, m.y - 0.28);
  white = min(white, min(length(atip) - 0.032, length(m - vec2(0.0, 0.75)) - 0.032));

  // 2. Stepped Golgotha pedestal & rocky cave at the base (m.y in [-1.20, -0.72]).
  white = min(white, box(m - vec2(0.0, -0.76), vec2(0.115, 0.036)));
  white = min(white, box(m - vec2(0.0, -0.84), vec2(0.195, 0.036)));
  white = min(white, box(m - vec2(0.0, -0.92), vec2(0.275, 0.036)));
  float rock = max(box(m - vec2(0.0, -1.07), vec2(0.325, 0.125)), 0.118 - length(m - vec2(0.0, -1.115)));
  white = min(white, rock);
  // Cave arch rim.
  float caveArch = max(abs(length(m - vec2(0.0, -1.115)) - 0.118) - 0.008, -1.18 - m.y);

  // 3. Adam's skull & crossed bones nested inside the dark cave.
  vec2 sk = m - vec2(0.0, -1.075);
  float skull = min(length(sk) - 0.044, box(sk + vec2(0.0, 0.040), vec2(0.024, 0.018)));
  skull = max(skull, -(length(vec2(abs(sk.x) - 0.017, sk.y + 0.002)) - 0.011));
  float bones = min(seg(m, vec2(-0.075, -1.165), vec2(0.075, -1.125), 0.008),
                    seg(m, vec2(0.075, -1.165), vec2(-0.075, -1.125), 0.008));
  float linen = min(min(skull, bones), caveArch);

  // 4. Lance (Kopie), Sponge-reed (Trost'), radiant siyanie glory & pearl halo.
  float cord = seg(m, vec2(-0.145, -0.72), vec2(-0.305, 0.44), 0.0075);
  cord = min(cord, seg(m, vec2(-0.307, 0.445), vec2(-0.324, 0.515), 0.016));
  cord = min(cord, seg(m, vec2(0.145, -0.72), vec2(0.305, 0.44), 0.0075));
  cord = min(cord, box(m - vec2(0.312, 0.475), vec2(0.022, 0.026)));
  vec2 cp = abs(m - vec2(0.0, 0.28));
  cord = min(cord, abs(length(cp) - 0.145) - 0.007);
  cord = min(cord, min(seg(cp, vec2(0.06, 0.06), vec2(0.20, 0.20), 0.0055),
                       min(seg(cp, vec2(0.07, 0.03), vec2(0.19, 0.095), 0.0045),
                           seg(cp, vec2(0.03, 0.07), vec2(0.095, 0.19), 0.0045))));

  // 5. Crowning six-winged Seraph at the arched summit.
  vec4 ser = vec4(1e3, 1e3, 1e3, 0.0);
  if (m.y > 0.78) {
    seraph((m - vec2(0.0, 1.07)) / 0.56, h.x, ser);
    ser.xyz *= 0.56;
  }
  s.xyz = vec3(min(white, ser.x), min(linen, ser.y), min(cord, ser.z));

  if (!letters) return;
  float ink = max(word(5, m - vec2(-0.26, 1.08), 0.074), word(6, m - vec2(0.26, 1.08), 0.074));
  ink = max(ink, max(word(1, m - vec2(-0.27, 0.54), 0.082), word(2, m - vec2(0.27, 0.54), 0.082)));
  ink = max(ink, max(word(9, m - vec2(-0.35, 0.20), 0.070), word(10, m - vec2(0.35, 0.20), 0.070)));
  ink = max(ink, max(word(3, m - vec2(-0.125, 0.07), 0.076), word(4, m - vec2(0.125, 0.07), 0.076)));
  // Lower quarters: authentic Great Schema tetragram (Ф Х Ф П or Т К П Г).
  bool lightChrist = h.y < 0.52;
  ink = max(ink, max(word(lightChrist ? 18 : 10, m - vec2(-0.24, -0.14), 0.076),
                     word(lightChrist ? 19 : 9,  m - vec2(0.24, -0.14), 0.076)));
  ink = max(ink, max(word(lightChrist ? 18 : 20, m - vec2(-0.24, -0.52), 0.076),
                     word(lightChrist ? 20 : 16, m - vec2(0.24, -0.52), 0.076)));
  ink = max(ink, max(word(7, m - vec2(-0.33, -0.84), 0.068), word(8, m - vec2(0.33, -0.84), 0.068)));
  ink = max(ink, max(word(16, m - vec2(-0.22, -0.99), 0.066), word(16, m - vec2(0.22, -0.99), 0.066)));
  ink = max(ink, word(17, m - vec2(0.0, -1.27), 0.066));
  s.w = ink;
}

// Burning Bush (Kupina) eight-pointed concave star framing an inner cross.
void kupina(vec2 m, float seed, inout vec4 s) {
  vec2 a = abs(m);
  vec2 r = abs(rot(0.7853982) * m);
  float sq1 = max(box(m, vec2(0.28)), 0.19 - length(a - vec2(0.28)));
  float sq2 = max(box(rot(0.7853982) * m, vec2(0.28)), 0.19 - length(r - vec2(0.28)));
  float white = min(abs(sq1) - 0.012, min(box(m, vec2(0.018, 0.105)), box(m, vec2(0.105, 0.018))));
  float linen = abs(sq2) - 0.012;
  float cord = min(abs(length(m) - 0.145) - 0.007, min(length(a - vec2(0.28)) - 0.016, length(r - vec2(0.28)) - 0.016));
  s.xyz = vec3(white, linen, cord);
}

// Eucharistic Chalice (Potir) crowned by the liturgical Asterisk & siyanie rays.
void chalice(vec2 m, float seed, inout vec4 s) {
  float bowl = max(length(m - vec2(0.0, 0.16)) - 0.19, m.y - 0.16);
  float rim = box(m - vec2(0.0, 0.16), vec2(0.195, 0.016));
  float stem = box(m - vec2(0.0, -0.18), vec2(0.025, 0.18));
  float knop = length(m - vec2(0.0, -0.15)) - 0.052;
  float foot = min(box(m - vec2(0.0, -0.37), vec2(0.13, 0.026)), box(m - vec2(0.0, -0.43), vec2(0.19, 0.028)));
  float white = min(min(bowl, rim), min(stem, min(knop, foot)));
  float arch = max(abs(length(m - vec2(0.0, 0.16)) - 0.17) - 0.008, 0.16 - m.y);
  vec2 ap = abs(m - vec2(0.0, 0.28));
  float rays = min(seg(ap, vec2(0.06, 0.06), vec2(0.21, 0.21), 0.005),
                   min(seg(ap, vec2(0.08, 0.03), vec2(0.22, 0.09), 0.004), seg(ap, vec2(0.03, 0.08), vec2(0.09, 0.22), 0.004)));
  float cord = min(arch, min(rays, min(length(m - vec2(0.0, 0.34)) - 0.018, abs(knop) - 0.006)));
  float linen = min(box(m - vec2(0.0, 0.08), vec2(0.15, 0.014)), abs(length(m - vec2(0.0, -0.15)) - 0.065) - 0.005);
  s.xyz = vec3(white, linen, cord);
}

// Solomon's Endless Knot / Byzantine strapwork medallion with over-under crossings.
void solomon(vec2 m, float seed, inout vec4 s) {
  float d1 = abs(ell(m, vec2(0.29, 0.125))) - 0.018;
  float d2 = abs(ell(m, vec2(0.125, 0.29))) - 0.018;
  if (m.x * m.y > 0.0) d2 = max(d2, 0.012 - d1);
  else d1 = max(d1, 0.012 - d2);
  vec2 r = rot(0.7853982) * m;
  float d3 = abs(ell(r, vec2(0.28, 0.11))) - 0.013;
  float d4 = abs(ell(r, vec2(0.11, 0.28))) - 0.013;
  if (r.x * r.y > 0.0) d4 = max(d4, 0.010 - d3);
  else d3 = max(d3, 0.010 - d4);
  float cord = min(abs(length(m) - 0.33) - 0.008, length(m) - 0.022);
  s.xyz = vec3(min(d1, d3), min(d2, d4), cord);
}

// Transfiguration Mandorla: pointed almond glory, interlocking star & siyanie rays.
void mandorla(vec2 m, float seed, inout vec4 s) {
  vec2 a = abs(m);
  float outer = abs(length(a + vec2(0.32, 0.0)) - 0.62) - 0.013;
  float innerM = abs(length(a + vec2(0.28, 0.0)) - 0.52) - 0.009;
  float s1 = abs(box(m, vec2(0.16))) - 0.010;
  float s2 = abs(box(rot(0.7853982) * m, vec2(0.16))) - 0.010;
  float cross = min(box(m, vec2(0.018, 0.13)), box(m, vec2(0.13, 0.018)));
  float rays = min(seg(a, vec2(0.05, 0.05), vec2(0.22, 0.28), 0.005), seg(a, vec2(0.03, 0.08), vec2(0.11, 0.36), 0.004));
  s.xyz = vec3(min(outer, cross), min(innerM, s1), min(s2, rays));
}

// Seven-Branched Altar Menorah (Semisvechnik) with 7 glowing teardrop flames.
void semisvechnik(vec2 m, float seed, inout vec4 s) {
  float stem = box(m - vec2(0.0, -0.05), vec2(0.020, 0.34));
  float foot = min(box(m - vec2(0.0, -0.37), vec2(0.12, 0.026)), box(m - vec2(0.0, -0.43), vec2(0.19, 0.026)));
  vec2 q = m - vec2(0.0, 0.22);
  float r = length(q);
  float arcs = min(abs(r - 0.11), min(abs(r - 0.20), abs(r - 0.29))) - 0.013;
  arcs = max(arcs, q.y);
  float cups = max(abs(m.y - 0.23) - 0.016, abs(mod(m.x + 0.045, 0.09) - 0.045) - 0.022);
  cups = max(cups, abs(m.x) - 0.31);
  float white = min(min(stem, foot), min(arcs, cups));
  vec2 fp = vec2(mod(m.x + 0.045, 0.09) - 0.045, m.y - 0.31);
  float flames = max(ell(fp, vec2(0.016, 0.036)), abs(m.x) - 0.31);
  float linen = min(length(m - vec2(0.0, -0.14)) - 0.036, box(m - vec2(0.0, 0.23), vec2(0.30, 0.007)));
  s.xyz = vec3(white, linen, flames);
}

// Descending Holy Spirit Dove (Golub') in a pointed mandorla pouring radiant beams.
void dove(vec2 m, float seed, inout vec4 s) {
  vec2 a = abs(m);
  float wing = ell(rot(0.32) * (vec2(a.x, m.y) - vec2(0.16, 0.11)), vec2(0.18, 0.065));
  float body = ell(m - vec2(0.0, 0.02), vec2(0.062, 0.15));
  float tail = max(abs(m.x) - 0.085 * clamp((m.y - 0.12) / 0.16, 0.2, 1.0), abs(m.y - 0.21) - 0.08);
  float white = min(min(wing, body), tail);
  float mand = abs(length(a + vec2(0.32, 0.0)) - 0.62) - 0.010;
  float halo = abs(length(m - vec2(0.0, -0.14)) - 0.055) - 0.006;
  float rays = min(seg(vec2(a.x, m.y), vec2(0.02, -0.18), vec2(0.16, -0.44), 0.006),
                   seg(vec2(a.x, m.y), vec2(0.0, -0.19), vec2(0.0, -0.48), 0.007));
  s.xyz = vec3(white, mand, min(halo, rays));
}

// Armenian Eternity Sign (Arevakhach): 8 swirling curved solar blades about a cross.
void arevakhach(vec2 m, float seed, inout vec4 s) {
  float r = length(m), a = atan(m.y, m.x);
  float swirl = sin(8.0 * a - 14.0 * r);
  float ring = abs(r - 0.22) - 0.11;
  float blades = max(ring, -swirl * 0.032 - 0.008);
  float white = min(blades, min(box(m, vec2(0.016, 0.085)), box(m, vec2(0.085, 0.016))));
  float linen = abs(r - 0.34) - 0.008;
  float cord = min(abs(r - 0.105) - 0.006, abs(r - 0.365) - 0.005);
  s.xyz = vec3(white, linen, cord);
}

void motif(int kind, vec2 m, vec4 h, bool squat, inout vec4 s) {
  if (kind == 0) golgotha(m, h.x, s);
  else if (kind == 1) krin(m, h.x, s);
  else if (kind == 2) seraph(m, h.x, s);
  else if (kind == 3) nika(m, h.x, s);
  else if (kind == 4) adam(m, h.x, s);
  else if (kind == 5) passion(m, h.x, s);
  else if (kind == 6) crown(m, h.x, s);
  else if (kind == 7) star(m, h.x, s);
  else if (kind == 8) psalm(m, h.x, s);
  else if (kind == 9) several(m, h, s);
  else if (kind == 11) ophanim(m, h.x, s);
  else if (kind == 12) polystavrion(m, h.x, s);
  else if (kind == 13) kupina(m, h.x, s);
  else if (kind == 14) chalice(m, h.x, s);
  else if (kind == 15) solomon(m, h.x, s);
  else if (kind == 16) mandorla(m, h.x, s);
  else if (kind == 17) semisvechnik(m, h.x, s);
  else if (kind == 18) dove(m, h.x, s);
  else if (kind == 19) arevakhach(m, h.x, s);
  else rood(m, h, squat, s);
}

// ── the machine ──────────────────────────────────────────────────────
// It works a piece in passes: underlay, fill, satin, then the linen thread
// and the cord. In a pass it goes back and forth in rows across the piece.

// Whether the pass that climbs a piece along phi between t0 and t1 of the
// work has come to q; the piece reaches reach each way from its middle, and
// tau of it is sewn.
bool reached(float tau, vec2 q, vec2 reach, float phi, float t0, float t1) {
  if (tau >= t1) return true;
  if (tau <= t0) return false;
  vec2 e = vec2(cos(phi), sin(phi)), r = vec2(-e.y, e.x);
  float se = 2.0 * (abs(e.x) * reach.x + abs(e.y) * reach.y);
  float sr = 2.0 * (abs(r.x) * reach.x + abs(r.y) * reach.y);
  float rows = max(1.0, floor(se * THREADS / 4.0));
  float at = (tau - t0) / (t1 - t0) * rows;
  float row = floor(at), within = fract(at);
  bool back = mod(row, 2.0) > 0.5;
  if (back) within = 1.0 - within;
  float mine = floor((dot(q, e) / se + 0.5) * rows);
  if (mine != row) return mine < row;
  float x = dot(q, r) / sr + 0.5;
  return back ? x > within : x < within;
}

// ── the design ───────────────────────────────────────────────────────
// What is to be sewn at this pixel. fur is what every panel has: frames,
// borders, the bands of prayer. mot is the piece's motif. Each holds the
// distances to white thread, linen thread and cord, and the letters.
// Everything a piece needs after its motif is settled before the motif is
// drawn, so little has to be remembered across it.

void main() {
  vec2 c;
  vec2 p = look(c);
  float reveal = clamp(arrival * 3.2 - length(p) * 1.3, 0.0, 1.0);
  vec2 id = floor(c / PANEL);
  vec2 m = (fract(c / PANEL) - 0.5) * PANEL;
  int sp = spanCell(id);
  vec2 spanId = sp > 0 ? vec2(id.x, floor(id.y * 0.5) * 2.0) : id;

  // How the panel is worked: 0 satin & fill, 1 chain/split outline (tambur/v raskol),
  // 2 applique, 3 cross-stitch, 4 or nue shaded goldwork, 5 seed-pearl couching
  // (sazhenie po beli), 6 metallic bullion coils (kanitel').
  float how = hash(spanId * 1.37 + 21.7 + float(part) * 2.9);
  int mode = how < 0.32 ? 0 : (how < 0.44 ? 1 : (how < 0.56 ? 2 : (how < 0.67 ? 3 : (how < 0.79 ? 4 : (how < 0.90 ? 5 : 6)))));
  if (sp > 0 && (mode == 1 || mode == 3)) mode = how < 0.58 ? 0 : 5;
  vec2 ms = mode == 3 ? (floor(m * COUNT) + 0.5) / COUNT : m;

  // A panel is a monumental 1x2 cartouche, one whole piece, two halves, or four quarters.
  float cut = hash(id * 0.71 + 11.3 + float(part) * 3.7);
  vec2 off = vec2(0.0), reach = vec2(0.425, 0.66), sid = spanId * 4.0;
  float k = 1.0;
  bool wide = false;
  if (sp > 0) {
    off = vec2(0.0, sp == 1 ? 0.75 : -0.75);
    reach = vec2(0.425, 1.41);
  } else if (cut < 0.2) {
    vec2 side = vec2(ms.x < 0.0 ? -1.0 : 1.0, ms.y < 0.0 ? -1.0 : 1.0);
    off = side * vec2(0.2125, 0.33);
    reach *= 0.5;
    k = 2.0;
    sid += side + 0.37;
  } else if (cut < 0.42) {
    float side = ms.y < 0.0 ? -1.0 : 1.0;
    off = vec2(0.0, side * 0.33);
    reach = vec2(0.425, 0.33);
    wide = true;
    sid += vec2(0.5, side) + 0.11;
  }
  // The machine has its own hoop on some panels, and sews them whole.
  bool worked = hoopAt(c) >= 0;
  if (worked) { k = 1.0; wide = false; }
  vec2 q = ms - off;

  // A piece is sewn, kept a while, unpicked and sewn with something else.
  float age = time / 64.0 + hash(sid * 1.7 + 3.1);
  float life = fract(age);
  float tau = clamp(min(min(life / 0.42, (1.0 - life) / 0.07), reveal), 0.0, 1.0);
  vec2 key = sid + floor(age) * vec2(3.1, 7.7) + float(part) * vec2(17.0, 5.0);
  float rare = hash(key * 2.3 + 1.7);
  float metal = rare < 0.18 || mode == 4 || mode == 6 ? 1.0 + floor(fract(rare * 7.3) * 3.0) : 0.0;   // 1 gold, 2 silver, 3 copper
  float lay = floor(hash(key * 0.77 + 9.1) * 4.0);                     // which way its fill is laid
  float angle = 0.39 + 0.785 * lay;

  // Which passes have come to this place.
  bool under = false, fill, edge;
  if (mode == 1 || mode == 3) {
    fill = reached(tau, q, reach, 1.5708, 0.0, 0.75);
    edge = fill;
  } else {
    under = reached(tau, q, reach, angle, 0.0, 0.1);
    fill = reached(tau, q, reach, angle + 1.5708, 0.1, 0.5);
    edge = reached(tau, q, reach, 1.5708, 0.5, 0.75);
  }
  bool linen = reached(tau, q, reach, 0.0, 0.75, 0.88);
  bool third = reached(tau, q, reach, 1.5708, 0.88, 1.0);
  float came = float(under) + 2.0 * float(fill) + 4.0 * float(edge) + 8.0 * float(linen) + 16.0 * float(third);

  vec4 mot = vec4(1e3, 1e3, 1e3, 0.0);
  if (!worked && max(abs(q.x) - reach.x, abs(q.y) - reach.y) < -0.02 / k) {
    float pick = hash(key);
    int kind;
    float f = 1.0;
    lines = 7.0;
    if (wide) {
      lines = 3.0;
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
      kind = pick < 0.33 ? 10 : pick < 0.39 ? 9 : pick < 0.43 ? 0 : pick < 0.47 ? 1 : pick < 0.51 ? 2
           : pick < 0.55 ? 3 : pick < 0.59 ? 4 : pick < 0.63 ? 5 : pick < 0.67 ? 6 : pick < 0.71 ? 7
           : pick < 0.75 ? 11 : pick < 0.78 ? 12 : pick < 0.81 ? 13 : pick < 0.84 ? 14 : pick < 0.87 ? 15
           : pick < 0.90 ? 16 : pick < 0.93 ? 17 : pick < 0.96 ? 18 : pick < 0.985 ? 19 : 8;
      if (k > 1.0 && (kind == 8 || kind == 9 || kind == 12 || kind == 14 || kind == 16 || kind == 17)) kind = 10;
    }
    if (mode == 3 && kind == 8) kind = 10;
    unit = f / k;
    // Now and then the white and the linen change places.
    bool swap = kind != 0 && kind != 4 && kind != 8 && hash(key + 2.2) < 0.15;
    // Each counted stitch is two threads crossed.
    vec2 cell = fract(m * COUNT);
    float cross = mode == 3 ? (min(abs(cell.x - cell.y), abs(cell.x + cell.y - 1.0)) * 0.7071 - 0.2) / COUNT : 1e3;
    vec4 h = vec4(hash(key * 1.31 + 5.5), hash(key * 0.63 + 2.9), hash(key * 1.93 + 7.1), 0.0);
    vec4 g = vec4(1e3, 1e3, 1e3, 0.0);
    letters = linen;
    if (sp > 0) {
      unit = 1.0;
      calvary(q, h, g);
    } else {
      motif(kind, q / unit, h, wide, g);
      g.xyz *= unit;
      if (swap) g.xy = g.yx;
      if (cross < 1e2) {
        g.xyz = mix(vec3(1e3), vec3(cross), step(g.xyz, vec3(0.0)));
        g.w = 0.0;
      }
    }
    mot = g;
  }

  float pearlThird = (hash(key * 1.9 + 11.3) < 0.42 || mode == 5) ? 1.0 : 0.0;
  chalkMot = vec4(mot.xyz, linen ? mot.w : 0.0);
  chalkMeta = vec4(float(mode) / 255.0, (lay + 4.0 * metal) / 255.0, came / 255.0, pearlThird / 255.0);
  if (probe > 0.5) { chalkMot = KNOWN; chalkMeta = KNOWN; }
}`;

// Shared stitch helpers used by both ground (wool + borders) and stitch (motifs + hoop).
const THREAD_GLSL = `
const float SATIN = 0.024;

// Linear colours.
const vec3 WOOL = vec3(0.0175, 0.0170, 0.0180);
const vec3 WHITE = vec3(0.76, 0.74, 0.69);
const vec3 LINEN = vec3(0.42, 0.41, 0.39);
const vec3 GOLD = vec3(0.624, 0.462, 0.043);
const vec3 SILVER = vec3(0.60, 0.61, 0.63);
const vec3 COPPER = vec3(0.48, 0.17, 0.035);

float fine;    // how well single threads can be seen, 0 to 1
float inner;   // 1 where a shape is wide enough to have a fill inside its satin edge, else 0
float lay;     // which way a fill is laid, 0 to 3

// The surface being built up at this pixel.
vec2 cc;
vec3 albedo;
vec2 tilt;
float alongA, gloss, height, raised, ore_, oreId, fgAlpha;

float layAngle() {
  return 0.39 + 0.785 * lay;
}

// Lays one thread on the surface. dir is the way it runs and side the way
// across it; v counts threads across, so its whole part says which thread
// this is and the rest where across it; run is how far along it, in its
// own widths; sunk is how far it has dived toward a needle hole; high is
// how far it stands above the wool.
void thread(float cover, vec3 tint, vec2 dir, vec2 side, float v, float run, float sunk, float high, float sheen, float metal) {
  if (cover <= 0.0) return;
  float id = floor(v), f = v - id - 0.5;
  float crest = 1.0 - 4.0 * f * f;
  // No two stitches are alike: each has its own tension and its own slant.
  float own = hash(vec2(id, 3.7));
  // Two plies, twisted, each of many filaments.
  float ply = 0.5 + 0.5 * sin(6.2832 * (0.8 * run + 1.3 * f));
  float filament = noise(vec2(f * 10.0 + id * 13.0, run * 0.5));
  float kept = mix(0.88, (0.18 + 0.82 * crest) * (0.8 + 0.2 * ply) * (0.86 + 0.28 * filament) * (0.9 + 0.2 * own) * (1.0 - 0.6 * sunk), fine);
  float is = step(0.5, metal);
  vec3 ore = metal < 1.5 ? GOLD : (metal < 2.5 ? SILVER : COPPER);
  albedo = mix(albedo, mix(tint, ore * 0.55, is) * kept, cover);
  tilt = mix(tilt, (side * f * 1.8 + dir * (ply - 0.5) * 0.3) * fine, cover);
  ore_ = mix(ore_, is, cover);
  oreId = mix(oreId, metal, is * step(0.01, cover));
  gloss = mix(gloss, mix(sheen, 1.7, is), cover);
  height = mix(height, high * (1.0 - 0.8 * sunk), cover);
  if (cover > 0.5) {
    vec2 a = dir + side * (own - 0.5) * 0.3 * fine;
    alongA = atan(a.y, a.x);
  }
  fgAlpha = mix(fgAlpha, 1.0, cover);
  raised = max(raised, cover);
}

// Works a shape whose edge is d away (less than nothing inside it) and
// faces n. Single thread() exit keeps Mesa AGX register pressure well below 104.
void embroider(float d, vec2 n, vec3 tint, float metal, int mode, bool filled, bool edged, bool under) {
  float cover = 1.0 - smoothstep(-pix, pix, d);
  if (cover <= 0.0) return;
  vec2 t = vec2(-n.y, n.x);
  float depth = max(-d, 0.0);
  float hw = 0.5 / THREADS;
  vec2 tDir = t, tSide = n;
  float tV = 0.5, tRun = 0.0, tSunk = 0.0, tHigh = 0.005, tSheen = 0.45, tintK = 1.0, tMetal = metal;
  bool layIt = false;

  if (mode == 5 && (depth < SATIN || inner < 0.5)) {
    // Seed-pearl couching (sazhenie po beli): spherical river pearls mapped cleanly
    // through the single-exit thread() path so AGX register pressure stays low.
    if (edged) {
      float run = dot(cc, t) * THREADS;
      vec2 dp = vec2((fract(run / 2.35) - 0.5) * 2.0, clamp((depth - 0.0085) / 0.009, -1.0, 1.0));
      float pr = length(dp);
      if (pr < 0.95) {
        vec2 rad = dp / max(pr, 1e-4);
        tSide = t * rad.x + n * rad.y;
        tDir = vec2(-tSide.y, tSide.x);
        tV = 0.5 + 0.48 * pr;
        tRun = 0.0;
        tSunk = 0.55 * pr * pr;
        tHigh = 0.0088;
        tSheen = 1.45;
        tintK = 1.12;
      } else {
        tDir = t; tSide = n;
        tV = 0.5 + 0.499 * max(0.0, 1.0 - depth / hw);
        tRun = run; tSunk = 0.52; tHigh = 0.0038; tSheen = 0.38; tintK = 0.82;
      }
      layIt = true;
    }
  } else if (mode == 6 && (depth < SATIN || inner < 0.5)) {
    // Metallic bullion / purl coils (kanitel'): tight tilted helical wire turns.
    if (edged) {
      tDir = normalize(n * 0.91 + t * 0.41);
      tSide = vec2(-tDir.y, tDir.x);
      tV = dot(cc, tSide) * THREADS * 1.45;
      tRun = depth * THREADS * 1.2;
      float groove = abs(fract(tV) - 0.5) * 2.0;
      tSunk = max(groove * groove * 0.72, 1.0 - smoothstep(0.0, 0.0035, depth));
      tHigh = 0.0078;
      tSheen = 1.65;
      tMetal = max(metal, 1.0);
      layIt = true;
    }
  } else if (mode == 3) {
    if (edged) {
      tV = 0.5 + 0.499 * max(0.0, 1.0 - depth / hw);
      tRun = dot(cc, t) * THREADS;
      layIt = true;
    }
  } else if (mode == 1) {
    // Chain & split stitch (tambur / v raskol): interlocking teardrop loops along outlines.
    if (edged) {
      float v = depth / (2.0 * hw);
      float e = pix * THREADS;
      float run = dot(cc, t) * THREADS;
      float g = fract(run / 3.6 + 0.5 * floor(v)) - 0.5;
      float loop = abs(abs(fract(v) - 0.5) * 2.0 - 0.52 * (0.5 + g));
      cover *= 1.0 - smoothstep(2.0 - e, 2.0 + e, v);
      tDir = t; tSide = -n; tV = v; tRun = run;
      tSunk = max(smoothstep(0.36, 0.5, abs(g)), smoothstep(0.28, 0.56, loop) * 0.65);
      tHigh = 0.0046;
      layIt = true;
    }
  } else {
    float a = layAngle();
    vec2 dir = vec2(cos(a), sin(a)), across = vec2(-dir.y, dir.x);
    if (depth < SATIN || inner < 0.5) {
      if (edged) {
        tDir = n; tSide = t; tV = dot(cc, t) * THREADS; tRun = depth * THREADS;
        tSunk = max(1.0 - smoothstep(0.0, 0.004, depth), inner * smoothstep(SATIN - 0.005, SATIN, depth));
        tHigh = 0.006; tSheen = 0.5;
        layIt = true;
      }
    } else if (filled) {
      if (mode == 2) {
        vec2 w = cc * THREADS * 1.25, wi = floor(w), wf = fract(w) - 0.5;
        bool warp = mod(wi.x + wi.y, 2.0) < 1.0;
        tintK = 0.9;
        tDir = warp ? vec2(0.0, 1.0) : vec2(1.0, 0.0);
        tSide = warp ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
        tV = warp ? w.x : w.y; tRun = warp ? w.y : w.x;
        tSunk = 0.6 * smoothstep(0.25, 0.5, abs(warp ? wf.y : wf.x));
        tHigh = 0.003; tSheen = 0.06; tMetal = 0.0;
      } else if (mode == 4) {
        // Or nue ("shaded gold") couching: parallel laid metallic cords crossed by
        // variable-density white silk tie-downs sculpting chiaroscuro shading.
        float v = dot(cc, across) * THREADS, row = floor(v);
        float run = dot(cc, dir) * THREADS;
        float veil = 0.5 + 0.5 * sin(dot(cc, dir) * 9.5 + dot(cc, across) * 6.5);
        float dia = max(abs(fract((run + row * 1.5) / 7.5) - 0.5), abs(fract((run - row * 1.5) / 7.5) - 0.5));
        float tie = smoothstep(0.42 - 0.24 * veil, 0.49 - 0.20 * veil, dia);
        bool silkTie = tie > 0.5;
        tDir = silkTie ? across : dir;
        tSide = silkTie ? dir : across;
        tV = silkTie ? run : v;
        tRun = silkTie ? v : run;
        tSunk = silkTie ? 0.25 : 0.72 * tie;
        tHigh = silkTie ? 0.0062 : 0.0052;
        tSheen = silkTie ? 0.55 : 0.75;
        tMetal = silkTie ? 0.0 : metal;
      } else {
        float v = dot(cc, across) * THREADS, row = floor(v);
        float run = dot(cc, dir) * THREADS;
        float g = fract(run / 7.0 + mod(row, 3.0) / 3.0) - 0.5;
        tDir = dir; tSide = across; tV = v; tRun = run;
        tSunk = smoothstep(0.38, 0.5, abs(g));
        tHigh = 0.0045;
      }
      layIt = true;
    }
    if (!layIt && under) {
      float f = (fract(dot(cc, dir) * THREADS / 3.5) - 0.5) * 3.5;
      cover *= 1.0 - smoothstep(0.45, 0.55, abs(f));
      tintK = 0.85;
      tDir = across; tSide = dir;
      tV = clamp(f, -0.5, 0.499) + 0.5;
      tRun = dot(cc, across) * THREADS;
      tSunk = 0.0; tHigh = 0.002; tSheen = 0.4;
      layIt = true;
    }
  }
  if (layIt) thread(cover, tint * tintK, tDir, tSide, tV, tRun, tSunk, tHigh, tSheen, tMetal);
}

void sewLetters(float ink, float metal) {
  ink = smoothstep(0.3, 0.6, ink);
  if (ink <= 0.0) return;
  vec2 dir = vec2(cos(0.35), sin(0.35)), across = vec2(-dir.y, dir.x);
  float v = dot(cc, across) * THREADS, run = dot(cc, dir) * THREADS;
  float g = fract(run / 4.0 + mod(floor(v), 3.0) / 3.0) - 0.5;
  thread(ink, WHITE, dir, across, v, run, smoothstep(0.36, 0.5, abs(g)), 0.004, 0.45, metal);
}
`;

const GROUND = `// ── the ground & borders ─────────────────────────────────────────────
// Black wool twill (with subtle pucker & draw-in beside dense stitches),
// plus the frames, borders, clasps and running prayers sewn on it.

uniform sampler2D chalk0, chalk1;
layout(location = 0) out vec4 sewnTone;   // colour (its square root), how much is thread
layout(location = 1) out vec4 sewnLie;    // the surface's own tilt, the fibre's angle, height
layout(location = 2) out vec4 sewnSheen;  // gloss, metal id, nearest-thread AO, metallic amount

const float WEAVE = 96.0;          // yarns of the wool to the cloth's unit

void facing2(vec2 here, vec2 left, vec2 right, vec2 down, vec2 up, out vec2 nx, out vec2 ny) {
  vec2 a = right - here, b = here - left;
  nx = mix(a, b, step(abs(a), abs(b)));
  a = up - here;
  b = here - down;
  ny = mix(a, b, step(abs(a), abs(b)));
  vec2 r = inversesqrt(nx * nx + ny * ny + 1e-18);
  nx *= r;
  ny *= r;
}

void main() {
  vec2 c;
  vec2 p = look(c);
  cc = c;
  fine = clamp(1.7 - THREADS * pix * 3.0, 0.0, 1.0);
  inner = 0.0;
  lay = 0.0;
  ivec2 at = ivec2(gl_FragCoord.xy);
  float scale = viewScale();
  vec4 dd = drapeData(p * scale);
  float strain = dd.a;

  // Sample border & motif distance fields first so the wool twill draws in
  // and puckers gently around dense embroidery edges.
  vec4 fur = texelFetch(chalk0, at, 0);
  vec2 fnx, fny;
  facing2(fur.xy, texelFetchOffset(chalk0, at, 0, ivec2(-1, 0)).xy, texelFetchOffset(chalk0, at, 0, ivec2(1, 0)).xy,
          texelFetchOffset(chalk0, at, 0, ivec2(0, -1)).xy, texelFetchOffset(chalk0, at, 0, ivec2(0, 1)).xy, fnx, fny);
  vec2 m0 = texelFetch(chalk1, at, 0).xy;
  vec2 mR = texelFetchOffset(chalk1, at, 0, ivec2(1, 0)).xy;
  vec2 mU = texelFetchOffset(chalk1, at, 0, ivec2(0, 1)).xy;
  float dMot = min(m0.x, m0.y);
  float nearB = min(fur.x, fur.y);
  float nearEmb = min(nearB, dMot);
  vec2 gMot = vec2(min(mR.x, mR.y) - dMot, min(mU.x, mU.y) - dMot);
  vec2 gEmb = dMot < nearB
    ? gMot * inversesqrt(dot(gMot, gMot) + 1e-12)
    : (fur.x < fur.y ? vec2(fnx.x, fny.x) : vec2(fnx.y, fny.y));
  float pull = nearEmb > 0.0 ? exp(-nearEmb * 95.0) * smoothstep(0.0, 0.0025, nearEmb) : 0.0;

  // The ground: black wool in a two-and-two twill, gently drawn toward stitch edges
  // and subtly sheared/opened by local cloth strain (needle dimples & tight creases).
  vec2 wc = c - gEmb * (0.0022 * pull) + dd.gb * (0.0028 * strain);
  vec2 w = wc * WEAVE;
  vec2 wi = floor(w), wf = fract(w) - 0.5;
  float turn = mod(wi.x + wi.y, 4.0);
  bool warp = turn < 2.0;
  float seen = clamp(1.7 - WEAVE * pix * 3.0, 0.0, 1.0);
  float yarn = warp ? wi.x : wi.y + 57.0;
  float f = warp ? wf.x : wf.y;
  float s = 0.5 * (warp ? turn + wf.y : turn - 2.0 + wf.x) + 0.25;
  float thick = (0.40 + 0.09 * hash(vec2(yarn, 3.0)) + 0.05 * noise(vec2(yarn, 0.37 * (warp ? w.y : w.x)))) * (1.0 - 0.14 * strain);
  float round_ = sqrt(clamp(1.0 - f * f / (thick * thick), 0.0, 1.0));
  float arch = sin(3.14159 * s);
  float crest = round_ * (0.35 + 0.65 * arch);
  float fibre = noise(vec2((f + 1.1 * s) * 11.0 + yarn * 7.3, s * 2.5 + yarn));
  float nap = 0.75 + 0.5 * noise(c * vec2(9.0, 14.0)) * noise(c * vec2(47.0, 31.0) + 9.0);
  float stray = smoothstep(0.84, 0.97, max(noise(rot(0.6) * c * vec2(1100.0, 70.0)), noise(rot(-0.9) * c * vec2(70.0, 1100.0) + 5.0)));
  albedo = WOOL * nap * mix(1.0, (0.25 + 0.95 * crest) * (0.7 + 0.6 * fibre), seen) * (1.0 + 1.5 * stray * seen);
  vec2 walong = warp ? vec2(0.0, 1.0) : vec2(1.0, 0.0);
  alongA = warp ? 1.5707963 : 0.0;
  float puckU = clamp(nearEmb / 0.022, 0.0, 1.0);
  float puckEnv = nearEmb > 0.0 ? exp(-nearEmb * 65.0) * seen : 0.0;
  tilt = ((warp ? vec2(1.0, 0.0) : vec2(0.0, 1.0)) * f * 1.5 - walong * cos(3.14159 * s) * 0.45 * round_) * seen
       + gEmb * (0.19 * cos(puckU * 3.14159) * puckEnv);
  gloss = 0.05;
  height = 0.0012 * sin(puckU * 3.14159) * puckEnv;
  raised = 0.0;
  ore_ = 0.0;
  oreId = 0.0;

  float bFlags = floor(fur.w + 0.5);
  float bMetal1 = mod(bFlags, 4.0);
  float bMetal2 = mod(floor(bFlags / 4.0), 4.0);
  bool bPearl = floor(bFlags / 16.0) >= 0.5;
  embroider(fur.x, vec2(fnx.x, fny.x), WHITE, bMetal1, 0, true, true, true);
  embroider(fur.y, vec2(fnx.y, fny.y), LINEN, bMetal2, bPearl ? 5 : 3, true, true, true);
  sewLetters(fur.z, 0.0);

  sewnTone = vec4(sqrt(albedo), raised);
  sewnLie = vec4(tilt, alongA, height);
  sewnSheen = vec4(gloss * 0.5, oreId / 3.0, clamp(nearB / 0.016, 0.0, 1.0), ore_);
  if (probe > 0.5) { sewnTone = KNOWN; sewnLie = KNOWN; sewnSheen = KNOWN; }
}`;

const STITCH = `// ── the panel stitching ──────────────────────────────────────────────
// Layers each panel's motif, its letters, and any live needle-sewn hoop
// onto the wool-and-border ground.

uniform sampler2D baseTone, baseLie, baseSheen, chalk1, chalk2;
uniform sampler2DArray work;   // what each hoop's needle has laid so far
layout(location = 0) out vec4 sewnTone;   // colour (its square root), how much is thread
layout(location = 1) out vec4 sewnLie;    // the surface's own tilt, the fibre's angle, height
layout(location = 2) out vec4 sewnSheen;  // gloss, metal id, nearest-thread AO, metallic amount

vec2 facing1(float here, float left, float right, float down, float up) {
  float a = right - here, b = here - left;
  float nx = abs(a) < abs(b) ? b : a;
  a = up - here;
  b = here - down;
  float ny = abs(a) < abs(b) ? b : a;
  return vec2(nx, ny) * inversesqrt(nx * nx + ny * ny + 1e-18);
}

void main() {
  look(cc);
  fine = clamp(1.7 - THREADS * pix * 3.0, 0.0, 1.0);
  ivec2 at = ivec2(gl_FragCoord.xy);

  // Accumulate motif/hoop layers premultiplied, then composite once over ground at the end.
  // Keeping baseTone/baseLie/baseSheen out of the motif branches cuts AGX GPRs by ~35.
  albedo = vec3(0.0);
  tilt = vec2(0.0);
  alongA = 0.0;
  gloss = 0.0;
  height = 0.0;
  raised = 0.0;
  ore_ = 0.0;
  oreId = 0.0;
  fgAlpha = 0.0;
  float near = 1e3;

  // A panel is either sewn live by a hoop, or drawn from the chalked motif.
  int hoop = hoopAt(cc);
  if (hoop >= 0) {
    vec3 uv = vec3(fract(cc / PANEL), float(hoop));
    vec4 ply = textureLod(work, uv, 0.0);
    vec4 mat = textureLod(work, vec3(uv.xy, uv.z + 12.0), 0.0);
    vec2 axis = normalize(ply.rg * 255.0 - 128.0 + 0.001);
    float cover = smoothstep(0.0, 0.12, ply.a);
    float mw = max(mat.a, 1e-4);
    vec3 tint = mix(WHITE, LINEN, clamp(mat.r / mw, 0.0, 1.0));
    float ore = step(0.5, mat.g / mw) * address[hoop].w;
    float sheen = ply.b * mix(0.65, 0.9, clamp(mat.b / mw, 0.0, 1.0));
    thread(cover, tint * ply.b, axis, vec2(-axis.y, axis.x), 0.5, 0.0, 0.0, ply.a * 0.011, sheen, ore);
    if (ore > 0.5) albedo *= mix(0.38, 1.15, ply.b);
  } else {
    vec4 meta = floor(texelFetch(chalk2, at, 0) * 255.0 + 0.5);
    int mode = int(meta.r);
    lay = mod(meta.g, 4.0);
    float metal = mod(floor(meta.g / 4.0), 4.0);
    float came = meta.b;
    bool under = mod(came, 2.0) >= 1.0;
    bool fill = mod(came, 4.0) >= 2.0;
    bool edge = mod(came, 8.0) >= 4.0;
    bool linen = mod(came, 16.0) >= 8.0;
    bool third = came >= 16.0;
    bool pearlThird = meta.a >= 0.5;

    vec4 mot = texelFetch(chalk1, at, 0);
    if ((mode == 0 || mode == 2 || mode == 5 || mode == 6) && -mot.x >= SATIN ? fill : edge) near = min(near, mot.x);
    if (linen) near = min(near, mot.y);
    if (third) near = min(near, mot.z);

    bool over = linen && mot.y < pix && (mot.y < 0.0 || mot.x > pix);
    float dm = over ? mot.y : mot.x;
    if (dm < pix) {
      float l1 = over ? texelFetchOffset(chalk1, at, 0, ivec2(-1, 0)).y : texelFetchOffset(chalk1, at, 0, ivec2(-1, 0)).x;
      float r1 = over ? texelFetchOffset(chalk1, at, 0, ivec2(1, 0)).y  : texelFetchOffset(chalk1, at, 0, ivec2(1, 0)).x;
      float d1 = over ? texelFetchOffset(chalk1, at, 0, ivec2(0, -1)).y : texelFetchOffset(chalk1, at, 0, ivec2(0, -1)).x;
      float u1 = over ? texelFetchOffset(chalk1, at, 0, ivec2(0, 1)).y  : texelFetchOffset(chalk1, at, 0, ivec2(0, 1)).x;
      vec2 nm = facing1(dm, l1, r1, d1, u1);
      vec4 deep = texture(chalk1, (gl_FragCoord.xy - nm * (SATIN + 0.018 + dm) / pix) / size);
      inner = step((over ? deep.y : deep.x), -SATIN - 0.012);
      embroider(dm, nm, over ? LINEN : WHITE, (mode == 4 || mode == 6) && !over ? metal : 0.0,
                over && (mode == 2 || mode == 4 || mode == 5 || mode == 6) ? 0 : mode, over || fill, over || edge, !over && under);
    }
    if (third && mot.z < pix) {
      inner = 0.0;
      vec2 nz = facing1(mot.z, texelFetchOffset(chalk1, at, 0, ivec2(-1, 0)).z, texelFetchOffset(chalk1, at, 0, ivec2(1, 0)).z,
                        texelFetchOffset(chalk1, at, 0, ivec2(0, -1)).z, texelFetchOffset(chalk1, at, 0, ivec2(0, 1)).z);
      embroider(mot.z, nz, LINEN, metal, pearlThird ? 5 : 3, true, true, false);
    }
    sewLetters(mot.w, 0.0);
  }

  // Exact associative Porter-Duff over onto the wool-and-border ground.
  vec4 bt = texelFetch(baseTone, at, 0), bl = texelFetch(baseLie, at, 0), bs = texelFetch(baseSheen, at, 0);
  float keep = 1.0 - fgAlpha;
  albedo += (bt.rgb * bt.rgb) * keep;
  tilt += bl.xy * keep;
  alongA = fgAlpha > 0.5 ? alongA : bl.z;
  height += bl.w * keep;
  gloss += (bs.r * 2.0) * keep;
  ore_ += bs.a * keep;
  oreId = oreId > 0.5 ? oreId : floor(bs.g * 3.0 + 0.5);
  near = min(bs.b * 0.016, near);
  raised = max(bt.a, raised);

  sewnTone = vec4(sqrt(albedo), raised);
  sewnLie = vec4(tilt, alongA, height);
  sewnSheen = vec4(gloss * 0.5, oreId / 3.0, clamp(near / 0.016, 0.0, 1.0), ore_);
  if (probe > 0.5) { sewnTone = KNOWN; sewnLie = KNOWN; sewnSheen = KNOWN; }
}`;

const LIGHT = `// ── the light ────────────────────────────────────────────────────────
// The sewn cloth is hung in folds by a candle and a swinging lamp.

uniform sampler2D tone, lie, sheen;
uniform vec2 pointer;   // subtle lamp parallax in [-1, 1]
uniform vec2 candleXY;  // main flickering candle position (interactive when L is active)
uniform vec3 silkTint;  // liturgical palette silk tint
uniform vec3 oreTint;   // liturgical palette metallic tint
out vec4 colour;

const vec3 GOLD = vec3(0.624, 0.462, 0.043);
const vec3 SILVER = vec3(0.60, 0.61, 0.63);
const vec3 COPPER = vec3(0.48, 0.17, 0.035);

void main() {
  vec2 c;
  vec2 p = look(c);
  ivec2 at = ivec2(gl_FragCoord.xy);
  vec2 uv = gl_FragCoord.xy / size, px = 1.0 / size;

  // How the cloth hangs here (sampled directly from the live 2D Verlet heightfield).
  float scale = viewScale();
  vec4 dd = drapeData(p * scale);
  float stood = dd.r;
  vec2 fall = dd.gb * scale;

  // The candle (defaults to upper-left; carries interactively across the robe when L is toggled).
  float flame = 0.86 + 0.08 * sin(time * 2.3) + 0.04 * sin(time * 7.1 + 1.3) + 0.02 * sin(time * 13.7);
  vec3 candle = vec3(candleXY.x + 0.02 * sin(time * 1.3), candleXY.y + 0.02 * sin(time * 1.7), 0.5);
  vec3 P = vec3(p, stood);
  vec3 reachL = candle - P;
  float away = dot(reachL, reachL);
  vec3 L = reachL * inversesqrt(away);
  vec2 toward = L.xy / max(length(L.xy), 1e-3);
  float rise = L.z / max(length(L.xy), 1e-3);

  // What was sewn here.
  vec4 t = texelFetch(tone, at, 0), l = texelFetch(lie, at, 0), s = texelFetch(sheen, at, 0);
  vec3 albedo = (t.rgb * t.rgb) * mix(vec3(1.0), mix(silkTint, oreTint, s.a), t.a);
  float raised = t.a, height = l.w;
  vec2 along = vec2(cos(l.z), sin(l.z));
  float gloss = s.r * 2.0;
  float metal = floor(s.g * 3.0 + 0.5);
  float here = s.b * 0.016;
  float tight = 6.0 + 30.0 * raised + 34.0 * s.a;
  float fuzz = 1.0 - 0.8 * raised - 0.2 * s.a;
  vec3 ore = (metal < 1.5 ? GOLD : (metal < 2.5 ? SILVER : COPPER)) * oreTint;
  vec3 glint = mix(mix(vec3(0.6, 0.6, 0.65), vec3(1.0), raised), ore * 1.6, s.a);

  // The surface: folds, the relief of the embroidery, and each thread.
  vec2 relief = vec2(texture(lie, uv + vec2(px.x, 0.0)).w - texture(lie, uv - vec2(px.x, 0.0)).w,
                     texture(lie, uv + vec2(0.0, px.y)).w - texture(lie, uv - vec2(0.0, px.y)).w) / (2.0 * pix) * 1.6;
  vec2 grade = fall + relief - l.xy;
  vec3 N = normalize(vec3(-grade, 1.0));
  vec3 T = normalize(vec3(along, dot(along, grade)));

  // Shadow: of the folds on each other, softer the farther the fold that
  // casts it, and of the embroidery on what lies beyond it from the candle.
  // Non-constant loop counts keep Mesa AGX from unrolling all 12 texture loads in parallel.
  float lit = 1.0;
  int fSteps = probe > 0.5 ? 1 : 7;
  for (int i = 1; i <= fSteps; i++) {
    float d = 0.016 * float(i) * (1.0 + 0.3 * float(i));
    lit = min(lit, smoothstep(-0.3, 0.45, rise - (drape((p + toward * d) * scale) - stood) / d));
  }
  lit = 0.04 + 0.96 * lit;
  float shade = 0.0;
  int sSteps = probe > 0.5 ? 1 : 5;
  for (int i = 1; i <= sSteps; i++) {
    float d = 0.0024 * float(i);
    float over = texture(lie, uv + toward * (d / pix) * px).w - height;
    shade = max(shade, smoothstep(0.0, 0.002, over - rise * d * 0.25));
  }
  lit *= 1.0 - 0.75 * shade;
  // Less of the room is seen from the bottom of a fold, or from beside a
  // raised stitch.
  float open = clamp(0.72 + stood * 4.5, 0.25, 1.1);
  open *= mix(1.0, 0.5 + 0.5 * smoothstep(0.0, 0.012, here), 1.0 - raised);

  // Light: a candle, which is nearly all of it; a little of the night
  // from the window opposite; and what the room gives back.
  vec3 V = vec3(0.0, 0.0, 1.0);
  vec3 H = normalize(L + V);
  float turned = dot(N, L);
  float wrap = clamp((turned + 0.25) / 1.25, 0.0, 1.0);
  vec3 warm = vec3(1.0, 0.89, 0.74) * flame * 1.35 / (1.0 + 3.4 * away * away + 0.9 * away);
  // Dual-lobe Marschner silk sheen: primary specular shifted along the twisted 2-ply
  // helix (R), warm internal transmitted lobe (TT), plus metallic micro-facet coil glint.
  vec3 TR = normalize(T + N * 0.11);
  vec3 TT = normalize(T - N * 0.08);
  float thR = dot(TR, H), thT = dot(TT, H);
  float across = sqrt(max(1.0 - thR * thR, 0.0));
  float acrossT = sqrt(max(1.0 - thT * thT, 0.0));
  float facingL = smoothstep(-0.1, 0.3, turned);
  float sparkle = s.a * pow(max(sin(dot(c * 240.0, along) + dot(N.xy, vec2(18.0, 13.0)) + thR * 14.0), 0.0), 14.0)
                * pow(across, 10.0) * facingL * 1.45;
  float shine = (pow(across, tight) + 0.38 * pow(acrossT, tight * 0.22)) * facingL + sparkle;
  float subEdge = pow(1.0 - clamp(turned, 0.0, 1.0), 2.4) * raised * (1.0 - s.a) * 0.16;
  // Wool has no shine, but its nap glows where the light grazes it.
  float graze = pow(1.0 - clamp(N.z, 0.0, 1.0), 2.0) + 0.5 * pow(1.0 - clamp(turned, 0.0, 1.0), 4.0) * facingL;
  // The lamp, swinging slowly on its chain (and gently following pointer tilt): its light crosses the silk.
  vec3 reachM = vec3(0.62 + 0.3 * sin(time * 0.21) + pointer.x * 0.52,
                     -0.38 + 0.1 * sin(time * 0.42 + 1.0) + pointer.y * 0.40, 0.42) - P;
  float awayM = dot(reachM, reachM);
  vec3 M = reachM * inversesqrt(awayM);
  vec3 lamp = vec3(1.0, 0.84, 0.66) * 0.5 / (1.0 + 5.0 * awayM * awayM + awayM) * open;
  float turnedM = dot(N, M);
  vec3 HM = normalize(M + V);
  float tmR = dot(TR, HM), tmT = dot(TT, HM);
  float acrossM = sqrt(max(1.0 - tmR * tmR, 0.0));
  float acrossMT = sqrt(max(1.0 - tmT * tmT, 0.0));
  float sparkleM = s.a * pow(max(sin(dot(c * 240.0, along) + dot(N.xy, vec2(18.0, 13.0)) + tmR * 14.0), 0.0), 14.0)
                 * pow(acrossM, 10.0) * smoothstep(-0.1, 0.3, turnedM) * 1.45;
  float shineM = (pow(acrossM, tight) + 0.38 * pow(acrossMT, tight * 0.22)) * smoothstep(-0.1, 0.3, turnedM) + sparkleM;
  vec3 night = vec3(0.20, 0.27, 0.42) * 0.085 * (0.75 + 0.25 * dot(N, normalize(vec3(0.6, -0.3, 0.75))));
  vec3 dusk = vec3(0.016, 0.014, 0.015);

  vec3 seenAs = albedo * (warm * (wrap + subEdge) * lit + lamp * clamp((turnedM + 0.25) / 1.25, 0.0, 1.0) + (night + dusk) * open)
              + glint * gloss * (shine * warm * lit + shineM * lamp + 0.3 * shine * night * open)
              + (albedo + 0.003) * fuzz * graze * (warm * lit + lamp + night * open) * 1.3;

  colour = probe > 0.5 ? KNOWN : vec4(seenAs, 1.0);
}`;

const MACHINE = `// ── the machine & hoop ───────────────────────────────────────────────
// Separated from light so the cloth pass keeps wide AGX register headroom.
// Draws the presser foot, needle, plunge-modulated candle shadows,
// material-matched catenary upper thread, and the turned walnut embroidery
// hoop with brass tension screw in ?view=embroidery.

uniform sampler2D scene;
uniform vec2 candleXY;       // matches LIGHT candle so shadows pivot in lockstep
uniform vec4 head[12];       // each hoop's last hole (xy) and needle (zw)
uniform float headStyle[12]; // active stitch style: 0 silk, 1 linen, 2/3 metal
out vec4 colour;

const vec3 WHITE = vec3(0.78, 0.76, 0.71);
const vec3 LINEN = vec3(0.46, 0.44, 0.41);
const vec3 GOLD = vec3(0.72, 0.54, 0.08);
const vec3 SILVER = vec3(0.66, 0.67, 0.70);
const vec3 COPPER = vec3(0.56, 0.22, 0.06);
const vec3 BRASS = vec3(0.64, 0.46, 0.14);

float footSdf(vec2 d) {
  float r = length(d);
  float ring = abs(r - 0.026) - 0.0042;
  return max(ring, min(0.009 - abs(d.x), -0.014 - d.y));
}

void main() {
  vec2 c;
  vec2 p = look(c);
  vec3 seenAs = texelFetch(scene, ivec2(gl_FragCoord.xy), 0).rgb;

  // Match the cloth candle so shadows and metallic glints agree exactly.
  float flame = 0.86 + 0.08 * sin(time * 2.3) + 0.04 * sin(time * 7.1 + 1.3) + 0.02 * sin(time * 13.7);
  vec3 reachL = vec3(candleXY.x + 0.02 * sin(time * 1.3), candleXY.y + 0.02 * sin(time * 1.7), 0.5) - vec3(p, drape(p));
  float away = dot(reachL, reachL);
  vec3 L = reachL * inversesqrt(away);
  vec2 toward = L.xy * inversesqrt(max(dot(L.xy, L.xy), 1e-6));
  vec3 H = normalize(L + vec3(0.0, 0.0, 1.0));
  vec3 warm = vec3(1.0, 0.89, 0.74) * flame * 1.35 / (1.0 + 3.4 * away * away + 0.9 * away);
  vec3 night = vec3(0.028, 0.038, 0.059);

  // 1. The embroidery head: presser foot, plunging needle & progressive take-up cinch thread.
  int hoop = hoopAt(c);
  if (hoop >= 0 && address[hoop].z >= 0.0) {
    float lift = address[hoop].z;
    float cinch = smoothstep(0.58, 0.86, fract(headStyle[hoop]));
    vec4 path = (head[hoop] + 0.5) / 400.0;
    vec2 local = fract(c / PANEL) * PANEL;
    vec2 dn = local - path.zw;
    vec2 eyeOff = vec2(0.0, 0.017 * lift);
    vec2 eyePos = path.zw + eyeOff;
    vec2 thrEnd = mix(eyePos, path.zw, cinch);
    vec2 span = thrEnd - path.xy;
    float spanLen = length(span);
    float bow = (spanLen * lift * 0.34 + 0.004 * lift) * (1.0 - cinch);
    vec2 mid = mix(path.xy, thrEnd, 0.52)
             + (spanLen > 1e-4 ? vec2(-span.y, span.x) / spanLen : vec2(0.0, 1.0)) * bow;

    // Dynamic candle-cast shadows: sharpen as needle plunges and thread cinches flush onto wool.
    float hFoot = 0.007 + lift * 0.006;
    float sh = smoothstep(-0.001, 0.0028 + hFoot * 0.45, footSdf(dn + toward * hFoot));
    sh = min(sh, smoothstep(0.0, 0.0022 + lift * 0.0038, seg(dn, vec2(0.0), -toward * (0.005 + lift * 0.026), 0.0024)));
    if (spanLen > 0.001) {
      float loft = 1.0 - cinch * 0.88;
      vec2 sMid = mid - toward * ((0.005 + lift * 0.016) * loft);
      vec2 sEnd = thrEnd - toward * ((0.004 + lift * 0.022) * loft);
      float td = min(seg(local, path.xy, sMid, 0.0), seg(local, sMid, sEnd, 0.0));
      sh = min(sh, smoothstep(0.0018, 0.0042 + lift * 0.0045 * loft, td));
    }
    seenAs *= 0.44 + 0.56 * sh;

    // Material-matched catenary upper thread snapping smoothly flat during take-up cinch.
    if (spanLen > 0.001) {
      float d1 = seg(local, path.xy, mid, 0.0), d2 = seg(local, mid, thrEnd, 0.0);
      float td = min(d1, d2);
      float rad = mix(0.0028, 0.0038, cinch);
      float tCov = 1.0 - smoothstep(rad - pix, rad + pix, td);
      if (tCov > 0.0) {
        vec2 tDir = normalize((d1 < d2 ? mid - path.xy : thrEnd - mid) + 1e-6);
        float f = clamp(td / rad, 0.0, 1.0);
        float twist = 0.82 + 0.22 * sin(dot(local - path.xy, tDir) * 320.0 + f * 3.8);
        float th = dot(normalize(vec3(tDir, 0.15 * lift * (1.0 - cinch))), H);
        float across = sqrt(max(1.0 - th * th, 0.0));
        float st = floor(headStyle[hoop]);
        float oreId = address[hoop].w;
        vec3 ore = oreId < 1.5 ? GOLD : (oreId < 2.5 ? SILVER : COPPER);
        bool isMetal = st >= 1.5;
        vec3 baseCol = isMetal ? ore * 0.58 : (st >= 0.5 ? LINEN : WHITE);
        vec3 specCol = isMetal ? ore * 2.1 : vec3(0.95, 0.92, 0.86);
        float diff = 0.35 + 0.65 * sqrt(max(1.0 - f * f, 0.08));
        vec3 tLit = baseCol * twist * (warm * diff + night)
                  + specCol * pow(across, isMetal ? 46.0 : (st >= 0.5 ? 14.0 : 26.0)) * warm * (isMetal ? 1.35 : 0.65);
        seenAs = mix(seenAs, tLit, tCov);
      }
    }

    // Brushed steel presser foot & plunging needle shank.
    float dMetal = min(footSdf(dn), min(length(dn) - 0.0048, seg(dn, vec2(0.0), eyeOff, 0.0026)));
    float mCov = 1.0 - smoothstep(-pix, pix, dMetal);
    if (mCov > 0.0) {
      float r = length(dn);
      vec2 grad = (dn / max(r, 1e-4)) * (r < 0.011 ? r / 0.0048 : clamp((r - 0.026) / 0.0042, -1.0, 1.0));
      vec3 n3 = normalize(vec3(grad * 0.85, 1.0));
      float brush = 0.94 + 0.08 * sin(atan(dn.y, dn.x) * 32.0 + r * 420.0);
      float nh = max(dot(n3, H), 0.0);
      vec3 steel = vec3(0.28, 0.29, 0.33) * brush * (warm * (0.24 + 0.76 * max(dot(n3, L), 0.0)) + night)
                 + warm * (0.95 * pow(nh, 34.0) + 0.22 * pow(nh, 8.0)) + 0.018;
      seenAs = mix(seenAs, steel, mCov);
    }
    seenAs = mix(seenAs, warm * 1.45 + vec3(0.25), 1.0 - smoothstep(0.0026, 0.0026 + pix, length(dn - eyeOff)));
  }

  // 2. Turned walnut/ebony oval embroidery hoop with brass tension screw in ?view=embroidery.
  if (watching) {
    vec2 hq = p * viewScale() * ZOOM;
    vec2 radIn = vec2(0.492, 0.668), radOut = vec2(0.546, 0.722);
    float dIn = ell(hq, radIn), dOut = ell(hq, radOut);
    vec2 topP = hq - vec2(0.0, radOut.y + 0.020);
    float ears = box(vec2(abs(topP.x) - 0.026, topP.y), vec2(0.015, 0.022)) - 0.004;
    float slit = box(hq - vec2(0.0, radOut.y - 0.008), vec2(0.0045, 0.045));
    float ringWood = max(dOut, -dIn);
    float wood = max(min(ringWood, ears), -slit);

    float rod = box(topP - vec2(0.006, 0.002), vec2(0.068, 0.0065)) - 0.0015;
    float nut = box(topP - vec2(0.076, 0.002), vec2(0.013, 0.018)) - 0.003;
    float brass = min(rod, min(nut, box(topP - vec2(-0.047, 0.002), vec2(0.006, 0.014)) - 0.002));

    // Gently dim the outer robe outside the hoop so the taut central cloth glows.
    seenAs *= mix(1.0, 0.52, smoothstep(-0.004, 0.014, dOut));

    // Cast candle shadow of the raised wooden hoop & screw onto the cloth.
    vec2 shHq = hq + toward * 0.026;
    float shHoop = min(max(ell(shHq, radOut), -ell(shHq, radIn)),
                       box(shHq - vec2(0.006, radOut.y + 0.022), vec2(0.078, 0.018)));
    seenAs *= 0.36 + 0.64 * smoothstep(-0.006, 0.024, shHoop);

    // Wood hoop shading: inner ring, separation groove, outer beveled walnut ring & carved ears.
    float woodCov = 1.0 - smoothstep(-pix, pix, wood);
    if (woodCov > 0.0) {
      bool isEar = ears < ringWood;
      float u = clamp(dIn / 0.054, 0.0, 1.0);
      float seam = isEar ? 1.0 : 1.0 - 0.72 * exp(-pow((u - 0.25) / 0.038, 2.0));
      float ang = atan(hq.y, hq.x);
      float grain = 0.78 + 0.22 * sin(u * 48.0 + 3.4 * noise(vec2(ang * 14.0, u * 18.0)))
                  * (0.85 + 0.25 * noise(vec2(ang * 55.0, u * 35.0)));
      vec3 walnut = mix(vec3(0.042, 0.024, 0.013), vec3(0.105, 0.060, 0.032), grain) * seam;
      vec2 wxy;
      if (isEar) {
        wxy = clamp(vec2((abs(topP.x) - 0.026) * sign(topP.x) / 0.019, topP.y / 0.026), -1.0, 1.0) * 0.75;
      } else {
        float bevel = clamp(u < 0.25 ? (u - 0.125) / 0.125 : (u - 0.63) / 0.37, -1.0, 1.0);
        wxy = normalize(hq / (radIn * radIn) + 1e-6) * bevel * 0.85;
      }
      vec3 wn = normalize(vec3(wxy, sqrt(max(1.0 - dot(wxy, wxy) * 0.75, 0.15))));
      seenAs = mix(seenAs, walnut * (warm * (0.2 + 0.8 * max(dot(wn, L), 0.0)) + night)
                 + warm * pow(max(dot(wn, H), 0.0), 28.0) * 0.28 * seam, woodCov);
    }

    // Threaded brass tension screw & knurled thumb-nut.
    float brassCov = 1.0 - smoothstep(-pix, pix, brass);
    if (brassCov > 0.0) {
      float isNut = step(nut, rod + 0.0005);
      float pat = mix(0.78 + 0.22 * sin(topP.x * 520.0), 0.82 + 0.18 * sin(topP.y * 460.0), isNut);
      float cy = clamp((topP.y - 0.002) / (isNut > 0.5 ? 0.018 : 0.007), -1.0, 1.0);
      vec3 bn = normalize(vec3(0.12 * sin(topP.x * 520.0) * (1.0 - isNut), cy * 0.85, sqrt(max(1.0 - cy * cy * 0.7, 0.15))));
      seenAs = mix(seenAs, BRASS * pat * (warm * (0.22 + 0.78 * max(dot(bn, L), 0.0)) + night)
                 + BRASS * 1.9 * pow(max(dot(bn, H), 0.0), 42.0) * warm, brassCov);
    }
  }

  colour = probe > 0.5 ? KNOWN : vec4(seenAs, 1.0);
}`;

// The passes after the light only look at pictures.
const POST = `#version 300 es
precision highp float;
uniform vec2 size;       // of what is being drawn, in pixels
uniform float probe;
uniform sampler2D scene;
out vec4 colour;
const vec4 KNOWN = vec4(0.25, 0.5, 0.75, 1.0);
`;

const BRIGHT = `// What is bright enough to glow, at a quarter of the size.
void main() {
  vec2 uv = gl_FragCoord.xy / size, px = 1.0 / size;
  vec3 s = 0.25 * (texture(scene, uv + px * vec2(-0.25, -0.25)).rgb + texture(scene, uv + px * vec2(0.25, -0.25)).rgb
                 + texture(scene, uv + px * vec2(-0.25, 0.25)).rgb + texture(scene, uv + px * vec2(0.25, 0.25)).rgb);
  s *= smoothstep(0.5, 1.5, max(s.r, max(s.g, s.b)));
  colour = probe > 0.5 ? KNOWN : vec4(s, 1.0);
}`;

const BLUR = `// A Gaussian blur along one axis, five reads for nine taps.
uniform vec2 axis;
void main() {
  vec2 uv = gl_FragCoord.xy / size, d = axis / size;
  vec3 s = texture(scene, uv).rgb * 0.2270270
         + (texture(scene, uv + d * 1.3846154).rgb + texture(scene, uv - d * 1.3846154).rgb) * 0.3162162
         + (texture(scene, uv + d * 3.2307692).rgb + texture(scene, uv - d * 3.2307692).rgb) * 0.0702703;
  colour = probe > 0.5 ? KNOWN : vec4(s, 1.0);
}`;

const FINAL = `// The picture: the glow added, whisper-subtle candle dust motes, the corners
// darkened, and the light fitted to the screen.
uniform sampler2D glow;
uniform float time;
uniform vec2 candleUv;

float moteLayer(vec2 uv, float scale, float seed, float speed) {
  vec2 p = uv * scale + vec2(-0.014, -speed) * time;
  p.x += 0.22 * sin(p.y * 1.4 + time * 0.35 + seed);
  vec2 id = floor(p), f = fract(p) - 0.5;
  vec2 h = fract(sin(vec2(dot(id, vec2(127.1, 311.7)) + seed, dot(id, vec2(269.5, 183.3)) + seed)) * 43758.5453);
  if (h.x < 0.91) return 0.0;
  vec2 pos = (h - 0.5) * 0.62;
  float r = length(f - pos);
  float twinkle = 0.45 + 0.55 * sin(time * (1.1 + h.y * 1.9) + h.x * 60.0);
  return smoothstep(0.085, 0.012, r) * twinkle;
}

void main() {
  vec2 uv = gl_FragCoord.xy / size;
  vec3 seenAs = texture(scene, uv).rgb + 0.35 * texture(glow, uv).rgb;
  // Whisper-subtle rising candle dust motes in the warm candle light cone.
  vec2 aspectUv = vec2(uv.x * (size.x / max(size.y, 1.0)), uv.y);
  float cone = exp(-length(uv - candleUv) * 2.15);
  float motes = moteLayer(aspectUv, 6.5, 1.7, 0.032) + 0.65 * moteLayer(aspectUv, 11.5, 9.3, 0.022);
  seenAs += vec3(1.0, 0.87, 0.66) * motes * cone * 0.16;
  vec2 v = uv - 0.5;
  seenAs *= 1.04 - 0.8 * dot(v, v);
  // A film's curve: a toe that keeps black wool black, a shoulder that
  // lets the candle on silk burn out gently.
  seenAs = clamp(seenAs * (2.51 * seenAs + 0.03) / (seenAs * (2.43 * seenAs + 0.59) + 0.14), 0.0, 1.0);
  seenAs = pow(seenAs, vec3(0.4545));
  vec2 g = fract((gl_FragCoord.xy + fract(time)) * vec2(123.34, 456.21));
  g += dot(g, g + 45.32);
  seenAs += (fract(g.x * g.y) - 0.5) / 255.0;
  colour = probe > 0.5 ? KNOWN : vec4(seenAs, 1.0);
}`;

const PASSES = {
  borders: VIEW + WORDS_GLSL + BORDERS,
  pattern: VIEW + WORDS_GLSL + PATTERN,
  ground: VIEW + THREAD_GLSL + GROUND,
  stitch: VIEW + THREAD_GLSL + STITCH,
  light: VIEW + LIGHT,
  machine: VIEW + MACHINE,
  bright: POST + BRIGHT,
  blur: POST + BLUR,
  final: POST + FINAL,
};

// Each Canvas panel keeps its own reversible stitch tape and wool backing.
function samplerPanel(seed) {
  const canvas = document.createElement('canvas');
  canvas.width = 400;
  canvas.height = 600;
  const ctx = canvas.getContext('2d');
  const cloth = ctx.createImageData(400, 600);
  const ORES = [[230, 190, 92], [218, 222, 232], [212, 130, 82]];
  let lastKey = '', sew, ore = ORES[0];
  function upload(row, count, data, matData) {
    for (let i = 0; i < data.length; i += 4) {
      const x = (i / 4) % 400, y = row + Math.floor(i / 1600);
      if (y < 0 || y >= 600) continue;
      const k = ((599 - y) * 400 + x) * 4;
      const wool = 14 + ((x + y) % 4 < 2 ? 7 : 0);
      if (data[i + 3]) {
        const lum = Math.min(1, (data[i + 2] + data[i + 3] * 0.16) / 255);
        const c = matData && matData[i + 1] > 127 ? ore : (matData && matData[i] > 127 ? [178, 174, 165] : [242, 238, 228]);
        cloth.data[k] = c[0] * lum;
        cloth.data[k + 1] = c[1] * lum;
        cloth.data[k + 2] = c[2] * lum;
      } else {
        cloth.data[k] = wool;
        cloth.data[k + 1] = wool;
        cloth.data[k + 2] = wool * 0.96;
      }
      cloth.data[k + 3] = 255;
    }
  }
  return (clock, override) => {
    const cyc = Math.floor(clock);
    const curSeed = override && override.seedOverride !== null ? override.seedOverride : ((seed ^ Math.imul(cyc, 2654435761)) >>> 0);
    const oreId = override && override.oreOverride ? override.oreOverride : (1 + ((curSeed >>> 10) % 3));
    const key = `${curSeed}:${oreId}`;
    if (lastKey !== key) {
      lastKey = key;
      ore = ORES[oreId - 1];
      sew = hoop(curSeed);
    }
    const age = clock - cyc;
    const progress = override && override.manualProgress !== null
      ? override.manualProgress
      : (still ? 1 : Math.min(1, age / 0.8, (1 - age) / 0.08));
    const needle = sew(progress, upload);
    ctx.putImageData(cloth, 0, 0);
    if (needle && (override && override.manualProgress !== null ? true : age < 0.8)) {
      const { tip: [x, y], anchor: [u, v], lift, style } = needle;
      ctx.beginPath();
      ctx.moveTo(u, 599 - v);
      ctx.quadraticCurveTo((x + u) / 2 - lift * (y - v), 599 - (y + v) / 2 - lift * (x - u), x, 599 - y);
      ctx.strokeStyle = style >= 2 ? `rgb(${ore[0]},${ore[1]},${ore[2]})` : (style === 1 ? '#b8b2a6' : '#eee');
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, 599 - y, 10, 0, 2 * Math.PI);
      ctx.strokeStyle = '#aaa';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.fillStyle = '#fff';
      ctx.fillRect(x - 2, 597 - y, 4, 4);
    }
    if (override && override.onStatus) {
      override.onStatus({ seed: curSeed, ore: oreId, needle, ...sew.status });
    }
    return canvas;
  };
}

// The cloth by Canvas 2D, for where WebGL is missing or cannot be trusted:
// three hoops of the same stitch tape, tiled behind the page.
function canvasCloth(canvas, studio) {
  const ctx = canvas.getContext('2d', { alpha: false });
  const panels = [73856093, 19349663, 83492791].map(samplerPanel);
  const start = performance.now();
  let opened = start, part = 0, watching = false, clockSec = 0, lastNow = start;
  function draw(now) {
    const dt = Math.min(0.25, Math.max(0, (now - lastNow) / 1000));
    lastNow = now;
    if (!(watching && studio && studio.paused)) clockSec += dt;
    const scale = Math.min(2, Math.sqrt(2.5e6 / (innerWidth * innerHeight)));
    const w = Math.round(innerWidth * scale), h = Math.round(innerHeight * scale);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    ctx.fillStyle = '#050404';
    ctx.fillRect(0, 0, w, h);
    if (watching) {
      const zoom = studio ? [1, 1.75, 2.8][studio.loupeStep || 0] : 1;
      const baseH = Math.min(h * 0.80, w * 1.35);
      const width = (baseH / 1.5) * zoom;
      const panPx = studio && studio.loupeStep ? -studio.panX * h * zoom : 0;
      const panPy = studio && studio.loupeStep ? studio.panY * h * zoom : 0;
      const tile = panels[0](clockSec / 56, studio);
      ctx.drawImage(tile, (w - width) / 2 + panPx, (h - width * 1.5) / 2 + panPy, width, width * 1.5);
      if (studio && studio.saveRequested) {
        studio.saveRequested = false;
        studio.capture?.(canvas);
      }
      return;
    }
    const clock = (now - start) / 56000 + part * 5;
    const tiles = panels.map((panel, i) => panel(clock + 0.82 - i * 0.26));
    const width = Math.min(w, Math.max(h / 3, (w - 980 * scale) / 2));
    const height = width * 1.5;
    ctx.globalAlpha = 0.68;
    for (let col = 0; col * width < w; col++) {
      for (let row = 0; row * height < h; row++) {
        const x = col * width, y = row * height;
        ctx.drawImage(tiles[(col + row) % tiles.length], x, y, width, height);
        ctx.strokeStyle = '#918e85';
        ctx.setLineDash([4, 2]);
        ctx.strokeRect(x + 6, y + 6, width - 12, height - 12);
      }
    }
    ctx.globalAlpha = 1;
  }
  if (still) window.addEventListener('resize', () => draw(start));
  else {
    let previous = start;
    function frame(now) {
      if (now - previous >= 1000 / 30) {
        draw(now);
        previous = now;
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
  return {
    setPart(index) {
      part = index;
      if (still) draw(start);
    },
    setWatching(active) {
      watching = active;
      opened = performance.now();
      clockSec = 0;
      lastNow = opened;
      draw(opened);
    },
    redraw() { draw(performance.now()); },
  };
}

// The cloth by WebGL: nine small programs, each drawing a full screen from
// what the one before left. Nothing is returned if the browser has no
// WebGL 2, cannot draw to half floats, or gives a wrong answer when asked
// a known one; `lost` is called if the context is taken away later.
function glCloth(canvas, lost, insist, studio) {
  // Some graphics drivers compile a big shader into one that halts the
  // GPU. So each program is first asked for a known colour on a few
  // pixels, and a wrong answer is remembered for as long as the shaders
  // stay the same.
  let said = 0x811c9dc5;
  for (const source of Object.values(PASSES)) {
    for (let i = 0; i < source.length; i++) said = Math.imul(said ^ source.charCodeAt(i), 0x01000193);
  }
  const verdict = 'cloth:' + (said >>> 0).toString(36);
  const recall = () => { try { return localStorage.getItem(verdict); } catch { return null; } };
  const remember = () => { try { localStorage.setItem(verdict, 'no'); } catch { /* it will be asked again */ } };
  if (!insist && recall() === 'no') return null;

  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, depth: false, stencil: false });
  if (!gl) return null;
  if (!gl.getExtension('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float')) return null;
  if (gl.getParameter(gl.MAX_COLOR_ATTACHMENTS) < 3 || gl.getParameter(gl.MAX_DRAW_BUFFERS) < 3
      || gl.getParameter(gl.MAX_TEXTURE_IMAGE_UNITS) < 15 || gl.getParameter(gl.MAX_ARRAY_TEXTURE_LAYERS) < 24) {
    return null;
  }

  // Each sampler has a unit of its own, so textures are bound once.
  const UNITS = {
    atlas: 0, work: 1, chalk0: 2, chalk1: 3, chalk2: 4,
    baseTone: 5, baseLie: 6, baseSheen: 7,
    tone: 8, lie: 9, sheen: 10, scene: 11, glow: 12,
    drapeTex: 14,
  };
  const programs = {};
  for (const [name, source] of Object.entries(PASSES)) {
    const program = gl.createProgram();
    for (const [type, text] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, source]]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, text);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        console.error(name, gl.getShaderInfoLog(shader));
        return null;
      }
      gl.attachShader(program, shader);
    }
    gl.bindAttribLocation(program, 0, 'corner');
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error(name, gl.getProgramInfoLog(program));
      return null;
    }
    gl.useProgram(program);
    for (const [sampler, unit] of Object.entries(UNITS)) gl.uniform1i(gl.getUniformLocation(program, sampler), unit);
    const found = {};
    programs[name] = {
      program,
      at: uniform => (uniform in found ? found[uniform] : (found[uniform] = gl.getUniformLocation(program, uniform))),
    };
  }

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  // What the programs draw on. A sheet is a texture on its unit; a frame
  // is some sheets drawn to together.
  const HALF = [gl.RGBA16F, gl.HALF_FLOAT], BYTE = [gl.RGBA8, gl.UNSIGNED_BYTE];
  const sheet = (unit, kind, smooth) => {
    const texture = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, smooth ? gl.LINEAR : gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, smooth ? gl.LINEAR : gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return { texture, unit, kind };
  };
  const frame = (...sheets) => {
    const buffer = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, buffer);
    sheets.forEach((s, i) => gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, s.texture, 0));
    gl.drawBuffers(sheets.map((_, i) => gl.COLOR_ATTACHMENT0 + i));
    return { buffer, sheets, width: 0, height: 0 };
  };
  const cut = (f, width, height) => {
    if (f.width === width && f.height === height) return;
    f.width = width;
    f.height = height;
    for (const s of f.sheets) {
      gl.activeTexture(gl.TEXTURE0 + s.unit);
      gl.bindTexture(gl.TEXTURE_2D, s.texture);
      gl.texImage2D(gl.TEXTURE_2D, 0, s.kind[0], width, height, 0, gl.RGBA, s.kind[1], null);
    }
  };
  // The glow goes back and forth between two small sheets, so they share
  // a spare unit and are bound as they are read.
  const SPARE = 13;
  const borders = frame(sheet(UNITS.chalk0, HALF));
  const chalk = frame(sheet(UNITS.chalk1, HALF), sheet(UNITS.chalk2, BYTE));
  const base = frame(sheet(UNITS.baseTone, BYTE), sheet(UNITS.baseLie, HALF), sheet(UNITS.baseSheen, BYTE));
  const sewn = frame(sheet(UNITS.tone, BYTE), sheet(UNITS.lie, HALF, true), sheet(UNITS.sheen, BYTE));
  const lit = frame(sheet(SPARE, HALF, true));
  const framed = frame(sheet(SPARE, HALF, true));
  const glows = [frame(sheet(SPARE, HALF, true)), frame(sheet(SPARE, HALF, true))];
  const assay = frame(sheet(SPARE, BYTE));
  const ALL_FRAMES = [borders, chalk, base, sewn, lit, framed, ...glows, assay];
  for (const f of ALL_FRAMES) {
    cut(f, 4, 4);
    gl.bindFramebuffer(gl.FRAMEBUFFER, f.buffer);
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
      console.warn('cloth: incomplete framebuffer; sewing with Canvas 2D instead');
      return null;
    }
  }
  // Bind valid textures to scene and glow units before probing so no shader samples unbound targets.
  gl.activeTexture(gl.TEXTURE0 + UNITS.scene);
  gl.bindTexture(gl.TEXTURE_2D, lit.sheets[0].texture);
  gl.activeTexture(gl.TEXTURE0 + UNITS.glow);
  gl.bindTexture(gl.TEXTURE_2D, glows[0].sheets[0].texture);

  const run = (name, target, width, height, scene) => {
    const pass = programs[name];
    gl.useProgram(pass.program);
    gl.bindFramebuffer(gl.FRAMEBUFFER, target ? target.buffer : null);
    gl.viewport(0, 0, width, height);
    gl.uniform2f(pass.at('size'), width, height);
    if (scene) {
      gl.activeTexture(gl.TEXTURE0 + UNITS.scene);
      gl.bindTexture(gl.TEXTURE_2D, scene.sheets[0].texture);
    }
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    return pass;
  };

  const sew = embroidery(gl);

  // Live 80x56 anisotropic Verlet cloth physics solver uploaded to UNITS.drapeTex.
  // Models structural/shear/bending stiffness (higher on embroidered medallions,
  // supple in wool gutters), candle thermal draft, pointer billowing, and in
  // ?view=embroidery an oval hoop Dirichlet clamp with needle-plunge elastic dimples.
  const CW = 80, CH = 56, CN = CW * CH;
  const DOMAIN_X = 2.30, DOMAIN_Y = 1.30;
  const DX = DOMAIN_X / (CW - 1), DY = DOMAIN_Y / (CH - 1);
  const clothZ = new Float32Array(CN);
  const clothPrev = new Float32Array(CN);
  const clothNext = new Float32Array(CN);
  const clothLap = new Float32Array(CN);
  const clothTexData = new Float32Array(CN * 4);
  const drapeTexture = gl.createTexture();
  gl.activeTexture(gl.TEXTURE0 + UNITS.drapeTex);
  gl.bindTexture(gl.TEXTURE_2D, drapeTexture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, CW, CH, 0, gl.RGBA, gl.FLOAT, clothTexData);

  let prevPtrPx = 0, prevPtrPy = 0, prevWatchingSim = false;
  const stepCloth = (seconds, watching, needleInfo, ptrClientX, ptrClientY, substeps = 2) => {
    // Pointer position in p-space and brush velocity.
    const asp = Math.max(0.5, window.innerWidth / Math.max(1, window.innerHeight));
    const ppx = ptrClientX * 0.5 * asp;
    const ppy = ptrClientY * 0.5;
    const pvx = ppx - prevPtrPx, pvy = ppy - prevPtrPy;
    prevPtrPx = ppx; prevPtrPy = ppy;
    const pSpeed = Math.min(0.18, Math.hypot(pvx, pvy));

    // When switching watching mode, softly settle interior heights.
    if (watching !== prevWatchingSim) {
      prevWatchingSim = watching;
      if (watching) {
        for (let j = 0; j < CH; j++) {
          const py = (j / (CH - 1) - 0.5) * DOMAIN_Y;
          for (let i = 0; i < CW; i++) {
            const px = (i / (CW - 1) - 0.5) * DOMAIN_X;
            if (Math.hypot(px / 0.355, py / 0.468) < 1.0) {
              const idx = j * CW + i;
              clothZ[idx] *= 0.15;
              clothPrev[idx] = clothZ[idx];
            }
          }
        }
      }
    }

    // Active needle position in p-space for elastic drumhead dimple & take-up tug.
    let nPx = 0, nPy = 0, nForce = 0;
    if (watching && needleInfo && !needleInfo.isJump) {
      nPx = (needleInfo.tip[0] / 400 - 0.5) / 1.55;
      nPy = (needleInfo.tip[1] / 400 - 0.75) / 1.55;
      const ph = needleInfo.phase;
      if (ph >= 0.06 && ph <= 0.28) {
        nForce = -0.0046 * Math.sin(Math.PI * (ph - 0.06) / 0.22);
      } else if (ph >= 0.58 && ph <= 0.82) {
        nForce = 0.0022 * Math.sin(Math.PI * (ph - 0.58) / 0.24);
      }
    }

    const driftX = 0.5 + 0.2 * Math.sin(seconds * 0.017);
    const driftY = seconds * 0.014;
    for (let step = 0; step < substeps; step++) {
      // Precompute Laplacian for bending resistance (biharmonic term).
      for (let j = 1; j < CH - 1; j++) {
        const row = j * CW;
        for (let i = 1; i < CW - 1; i++) {
          const k = row + i;
          const c = clothZ[k];
          clothLap[k] = (clothZ[k - 1] + clothZ[k + 1] - 2 * c) + 0.85 * (clothZ[k - CW] + clothZ[k + CW] - 2 * c);
        }
      }

      for (let j = 1; j < CH - 1; j++) {
        const py = (j / (CH - 1) - 0.5) * DOMAIN_Y;
        const row = j * CW;
        for (let i = 1; i < CW - 1; i++) {
          const px = (i / (CW - 1) - 0.5) * DOMAIN_X;
          const k = row + i;
          const c = clothZ[k];

          // Oval turned walnut hoop clamping in ?view=embroidery (matches radIn/radOut / ZOOM).
          if (watching) {
            const er = Math.hypot(px / 0.3174, py / 0.4310);
            if (er >= 0.96 && er <= 1.13) {
              clothNext[k] = 0;
              continue;
            }
            if (er < 0.96) {
              // Drum-tight stretched embroidery wool inside the oval hoop.
              const lap = (clothZ[k - 1] + clothZ[k + 1] + clothZ[k - CW] + clothZ[k + CW] - 4 * c);
              const shear = 0.25 * (clothZ[k - CW - 1] + clothZ[k - CW + 1] + clothZ[k + CW - 1] + clothZ[k + CW + 1] - 4 * c);
              let f = 0.19 * lap + 0.05 * shear - 0.045 * c;
              if (nForce !== 0) {
                const dx = px - nPx, dy = py - nPy;
                const r2 = dx * dx + dy * dy;
                if (r2 < 0.012) f += nForce * Math.exp(-r2 / 0.0014);
              }
              const next = c + (c - clothPrev[k]) * 0.86 + f;
              clothNext[k] = Math.max(-0.045, Math.min(0.045, next));
              continue;
            }
          }

          // Hanging Great Schema wool robe: anisotropic warp/weft tension,
          // shear, spatial embroidery bending stiffness, and slow candle draft.
          const cx = px * 1.55 + driftX, cy = py * 1.55 + driftY;
          const mx = Math.abs((cx - Math.floor(cx)) - 0.5);
          const my = Math.abs(((cy / 1.5) - Math.floor(cy / 1.5)) - 0.5);
          const inMedallion = mx < 0.36 && my < 0.37;
          const bend = inMedallion ? 0.022 : 0.006;

          const f1 = 7.0 * px + 1.1 * Math.sin(0.9 * py + 0.07 * seconds) + 0.05 * seconds;
          const f2 = 13.0 * px + 1.7 * Math.sin(1.3 * py - 0.05 * seconds + 2.0);
          const deep = 0.72 + 0.28 * Math.sin(1.7 * px + 0.6 * py + 0.02 * seconds);
          const gutterBoost = inMedallion ? 0.78 : 1.16;
          const zRest = deep * gutterBoost * (0.072 * Math.sin(f1) + 0.021 * Math.sin(f2));

          const structX = clothZ[k - 1] + clothZ[k + 1] - 2 * c;
          const structY = clothZ[k - CW] + clothZ[k + CW] - 2 * c;
          const shear = 0.25 * (clothZ[k - CW - 1] + clothZ[k - CW + 1] + clothZ[k + CW - 1] + clothZ[k + CW + 1] - 4 * c);
          const biharm = clothLap[k - 1] + clothLap[k + 1] + clothLap[k - CW] + clothLap[k + CW] - 4 * clothLap[k];

          let f = 0.075 * structX + 0.125 * structY + 0.032 * shear - bend * biharm + 0.036 * (zRest - c);
          // Subtle pointer brush billowing on the hanging robe.
          if (!watching && pSpeed > 0.001) {
            const dx = px - ppx, dy = py - ppy;
            const r2 = dx * dx + dy * dy;
            if (r2 < 0.14) {
              f -= pSpeed * 0.055 * Math.exp(-r2 / 0.024);
            }
          }
          const next = c + (c - clothPrev[k]) * 0.945 + f;
          clothNext[k] = Math.max(-0.13, Math.min(0.13, next));
        }
      }
      // Copy boundary edges cleanly so folds continue smoothly off-screen.
      for (let i = 0; i < CW; i++) {
        clothNext[i] = clothNext[CW + i];
        clothNext[(CH - 1) * CW + i] = clothNext[(CH - 2) * CW + i];
      }
      for (let j = 0; j < CH; j++) {
        clothNext[j * CW] = clothNext[j * CW + 1];
        clothNext[j * CW + CW - 1] = clothNext[j * CW + CW - 2];
      }
      clothPrev.set(clothZ);
      clothZ.set(clothNext);
    }

    // Pack (height, dh/dx, dh/dy, strain) into RGBA16F texture.
    const inv2Dx = 0.5 / DX, inv2Dy = 0.5 / DY;
    for (let j = 0; j < CH; j++) {
      const jm = Math.max(0, j - 1), jp = Math.min(CH - 1, j + 1);
      const row = j * CW;
      for (let i = 0; i < CW; i++) {
        const im = Math.max(0, i - 1), ip = Math.min(CW - 1, i + 1);
        const k = row + i, o = k * 4;
        const h = clothZ[k];
        const gx = (clothZ[row + ip] - clothZ[row + im]) * inv2Dx;
        const gy = (clothZ[jp * CW + i] - clothZ[jm * CW + i]) * inv2Dy;
        const lap = Math.abs(clothZ[row + im] + clothZ[row + ip] + clothZ[jm * CW + i] + clothZ[jp * CW + i] - 4 * h);
        const strain = Math.min(1, Math.hypot(gx, gy) * 0.55 + lap * 22.0);
        clothTexData[o] = h;
        clothTexData[o + 1] = gx;
        clothTexData[o + 2] = gy;
        clothTexData[o + 3] = strain;
      }
    }
    gl.activeTexture(gl.TEXTURE0 + UNITS.drapeTex);
    gl.bindTexture(gl.TEXTURE_2D, drapeTexture);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, CW, CH, gl.RGBA, gl.FLOAT, clothTexData);
  };
  // Pre-settle initial folds before startup probes & static reduced-motion frames.
  stepCloth(7.0, false, null, 0, 0, 24);

  // The words are written with the page's Church Slavonic face onto a
  // canvas, one to a row, and both borders and pattern read them from there.
  // Built before probing so the atlas sampler is valid during the self-test.
  const atlasWidth = Math.min(4096, gl.getParameter(gl.MAX_TEXTURE_SIZE));
  const atlasRow = atlasWidth / ATLAS_SPAN;
  const atlas = gl.createTexture();
  const write = () => {
    const page = document.createElement('canvas');
    page.width = atlasWidth;
    page.height = atlasRow * SEWN_WORDS.length;
    const pen = page.getContext('2d');
    pen.fillStyle = '#000';
    pen.fillRect(0, 0, page.width, page.height);
    pen.fillStyle = '#fff';
    pen.textBaseline = 'middle';
    const widths = SEWN_WORDS.map((text, row) => {
      let points = atlasRow * 0.72;
      pen.font = `${points}px Monomakh, serif`;
      const wide = pen.measureText(text).width;
      if (wide > atlasWidth - 4) {
        points *= (atlasWidth - 4) / wide;
        pen.font = `${points}px Monomakh, serif`;
      }
      pen.fillText(text, 0, (row + 0.5) * atlasRow);
      return Math.min(pen.measureText(text).width, atlasWidth) / atlasRow;
    });
    gl.activeTexture(gl.TEXTURE0 + UNITS.atlas);
    gl.bindTexture(gl.TEXTURE_2D, atlas);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, page);
    gl.generateMipmap(gl.TEXTURE_2D);
    const wArr = new Float32Array(widths);
    for (const name of ['borders', 'pattern']) {
      gl.useProgram(programs[name].program);
      gl.uniform1f(programs[name].at('rowpx'), atlasRow);
      gl.uniform1fv(programs[name].at('widths'), wArr);
    }
  };
  write();

  // The known answer: run every pass on valid 4x4 targets before drawing at screen size.
  gl.useProgram(programs.blur.program);
  gl.uniform2f(programs.blur.at('axis'), 1, 0);
  const answer = new Uint8Array(4);
  for (const name of Object.keys(PASSES)) {
    gl.useProgram(programs[name].program);
    gl.uniform1f(programs[name].at('probe'), 1);
    gl.bindFramebuffer(gl.FRAMEBUFFER, assay.buffer);
    gl.clearColor(0, 0, 0, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    run(name, assay, 4, 4);
    gl.readPixels(1, 1, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, answer);
    gl.uniform1f(programs[name].at('probe'), 0);
    const right = Math.abs(answer[0] - 64) < 3 && Math.abs(answer[1] - 128) < 3 && Math.abs(answer[2] - 191) < 3;
    if (!right || gl.getError() !== gl.NO_ERROR || gl.isContextLost()) {
      console.warn(`cloth: the ${name} pass answered ${[...answer]}; sewing with Canvas 2D instead`);
      remember();
      return null;
    }
  }

  // The cloth is drawn at the screen's own resolution, up to a budget of
  // pixels, and at less if the frames come slowly.
  const PIXELS = 2.5e6;
  let quality = 1;
  let part = 0;
  let arrived = -10;
  let started = null;   // when the hoop was brought into view, or null
  let watchClock = 0;
  let lastDraw = performance.now();
  let loupeX = 0, loupeY = 0, loupeZ = 1;
  let checkedFirst = false;
  let ptrX = 0, ptrY = 0, tgtX = 0, tgtY = 0;
  const born = performance.now();

  const onMove = (e) => {
    tgtX = Math.max(-1, Math.min(1, (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1));
    tgtY = Math.max(-1, Math.min(1, 1 - (e.clientY / Math.max(window.innerHeight, 1)) * 2));
  };
  const onLeave = () => { tgtX = 0; tgtY = 0; };
  if (!still) {
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerleave', onLeave, { passive: true });
    window.addEventListener('blur', onLeave);
  }

  const fit = () => {
    const dense = Math.min(window.devicePixelRatio || 1, 2);
    const wide = window.innerWidth * dense;
    const tall = window.innerHeight * dense;
    const k = Math.min(1, Math.sqrt(PIXELS / (wide * tall))) * quality;
    const width = Math.max(1, Math.round(wide * k));
    const height = Math.max(1, Math.round(tall * k));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    for (const f of [borders, chalk, base, sewn, lit, framed]) cut(f, width, height);
    for (const f of glows) cut(f, Math.ceil(width / 4), Math.ceil(height / 4));
  };

  // Liturgical vestment palettes cycled with P: Great Schema, Imperial Goldwork, Athonite Silver, Lenten Crimson.
  const PALETTES = [
    { name: 'Great Schema', silk: [1.0, 1.0, 1.0], ore: [1.0, 1.0, 1.0] },
    { name: 'Imperial Gold', silk: [1.02, 0.97, 0.88], ore: [1.28, 1.15, 0.85] },
    { name: 'Athonite Silver', silk: [0.94, 0.98, 1.06], ore: [0.96, 1.02, 1.16] },
    { name: 'Lenten Crimson', silk: [1.0, 0.96, 0.93], ore: [1.25, 0.34, 0.36] },
  ];
  let candleX = -0.55, candleY = 0.42;

  const draw = (now) => {
    if (over) return;
    fit();
    const { width, height } = canvas;
    const dt = Math.min(0.25, Math.max(0, (now - lastDraw) / 1000));
    lastDraw = now;
    const seconds = now / 1000;
    const watching = started !== null;
    const speed = watching && studio ? (studio.speed || 1) : 1;
    if (watching && !(studio && studio.paused)) watchClock += dt * speed;
    const hoops = sew(watching ? watchClock : seconds, part, watching, width / height, studio);
    if (watching && hoops.watchInfo && studio && studio.onStatus) studio.onStatus(hoops.watchInfo);

    // Multi-step macro loupe (1x -> 1.8x -> 3.0x) with free panning or live needle tracking.
    const LOUPE_ZOOMS = [1.0, 1.8, 3.0];
    const stepIdx = watching && studio ? (studio.loupeStep || 0) : 0;
    const tgtZ = LOUPE_ZOOMS[stepIdx];
    let tgtLx = 0, tgtLy = 0;
    if (stepIdx > 0) {
      if (studio.manualPan) {
        tgtLx = studio.panX;
        tgtLy = studio.panY;
      } else if (hoops.watchInfo?.needle?.tip) {
        const [tx, ty] = hoops.watchInfo.needle.tip;
        const scale = Math.max(1.26, 1.34 * height / (width * 1.55));
        tgtLx = Math.max(-0.34, Math.min(0.34, (tx / 400 - 0.5) / (1.55 * scale)));
        tgtLy = Math.max(-0.44, Math.min(0.44, (ty / 400 - 0.75) / (1.55 * scale)));
        studio.panX = tgtLx;
        studio.panY = tgtLy;
      }
    }
    const kL = still ? 1 : (studio && studio.manualPan ? 0.28 : 0.1);
    loupeZ += (tgtZ - loupeZ) * kL;
    loupeX += (tgtLx - loupeX) * kL;
    loupeY += (tgtLy - loupeY) * kL;

    for (const name of ['borders', 'pattern', 'ground', 'stitch', 'light', 'machine']) {
      const pass = programs[name];
      gl.useProgram(pass.program);
      gl.uniform1f(pass.at('time'), seconds);
      gl.uniform1i(pass.at('watching'), watching);
      gl.uniform3f(pass.at('loupe'), loupeX, loupeY, loupeZ);
      gl.uniform4fv(pass.at('address'), hoops.addresses);
    }
    gl.useProgram(programs.borders.program);
    gl.uniform1i(programs.borders.at('part'), part);
    gl.useProgram(programs.pattern.program);
    gl.uniform1i(programs.pattern.at('part'), part);
    gl.uniform1f(programs.pattern.at('arrival'), Math.min(1, (seconds - arrived) / 2.4));
    ptrX += (tgtX - ptrX) * 0.07;
    ptrY += (tgtY - ptrY) * 0.07;
    const asp = width / Math.max(height, 1);
    const handCandle = studio && studio.handCandle && !still;
    const tgtCx = handCandle ? ptrX * 0.52 * asp : -0.55;
    const tgtCy = handCandle ? ptrY * 0.48 : 0.42;
    candleX += (tgtCx - candleX) * 0.12;
    candleY += (tgtCy - candleY) * 0.12;
    const pal = PALETTES[(studio ? studio.palette : 0) % PALETTES.length];
    stepCloth(seconds, watching, hoops.watchInfo?.needle || null, still ? 0 : ptrX, still ? 0 : ptrY, still ? 8 : 2);
    gl.useProgram(programs.light.program);
    gl.uniform2f(programs.light.at('pointer'), ptrX, ptrY);
    gl.uniform2f(programs.light.at('candleXY'), candleX, candleY);
    gl.uniform3fv(programs.light.at('silkTint'), pal.silk);
    gl.uniform3fv(programs.light.at('oreTint'), pal.ore);
    gl.useProgram(programs.machine.program);
    gl.uniform2f(programs.machine.at('candleXY'), candleX, candleY);
    gl.uniform4fv(programs.machine.at('head'), hoops.heads);
    gl.uniform1fv(programs.machine.at('headStyle'), hoops.styles);

    run('borders', borders, width, height);
    run('pattern', chalk, width, height);
    run('ground', base, width, height);
    run('stitch', sewn, width, height);
    run('light', lit, width, height);
    run('machine', framed, width, height, lit);
    const [a, b] = glows;
    run('bright', a, a.width, a.height, framed);
    for (const reach of [1, 2]) {
      gl.useProgram(programs.blur.program);
      gl.uniform2f(programs.blur.at('axis'), reach, 0);
      run('blur', b, b.width, b.height, a);
      gl.uniform2f(programs.blur.at('axis'), 0, reach);
      run('blur', a, a.width, a.height, b);
    }
    gl.activeTexture(gl.TEXTURE0 + UNITS.glow);
    gl.bindTexture(gl.TEXTURE_2D, a.sheets[0].texture);
    gl.useProgram(programs.final.program);
    gl.uniform1f(programs.final.at('time'), seconds);
    gl.uniform2f(programs.final.at('candleUv'), 0.5 + candleX / Math.max(asp, 0.5), 0.5 + candleY);
    run('final', null, width, height, framed);
    if (studio && studio.saveRequested) {
      studio.saveRequested = false;
      gl.finish();
      studio.capture?.(canvas);
    }
    if (!checkedFirst) {
      checkedFirst = true;
      const err = gl.getError();
      if (err !== gl.NO_ERROR || gl.isContextLost()) {
        console.warn(`cloth: first frame error ${err}; sewing with Canvas 2D instead`);
        over = true;
        remember();
        lost();
      }
    }
  };

  let over = false;
  const once = () => { if (!over) draw(7000); };
  canvas.addEventListener('webglcontextlost', (event) => {
    event.preventDefault();
    if (over) return;
    over = true;
    window.removeEventListener('resize', once);
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerleave', onLeave);
    window.removeEventListener('blur', onLeave);
    if (performance.now() - born < 5000) remember();
    lost();
  });

  const face = `${Math.round(atlasRow * 0.72)}px Monomakh`;
  if (still) {
    window.addEventListener('resize', once);
    document.fonts.load(face).then(() => {
      if (over) return;
      write();
      once();
    });
    once();
  } else {
    document.fonts.load(face).then(() => { if (!over) write(); });
    let last = 0;
    let pace = 16;
    let counted = 0;
    const next = (now) => {
      if (over) return;
      if (!document.hidden) {
        const took = now - last;
        if (took < 250) {
          pace = pace * 0.9 + took * 0.1;
          counted += 1;
          if (counted > 30 && pace > 30 && quality > 0.4) {
            quality *= 0.8;
            counted = 0;
            pace = 16;
          }
        }
        draw(now);
      }
      last = now;
      requestAnimationFrame(next);
    };
    requestAnimationFrame(next);
  }

  return {
    setPart(index) {
      part = index;
      arrived = performance.now() / 1000;
      if (still) once();
    },
    setWatching(active) {
      started = active ? performance.now() / 1000 : null;
      watchClock = 0;
      lastDraw = performance.now();
      if (!active) { loupeX = 0; loupeY = 0; loupeZ = 1; }
      if (still) once();
    },
    resetClock() { watchClock = 0; lastDraw = performance.now(); if (still) once(); },
    redraw() { if (still) once(); },
  };
}

// The cloth and the button that brings the hoop into view. WebGL sews it
// if it can be trusted to, Canvas 2D if not; ?view=canvas, ?view=webgl and
// ?view=plain choose by hand, and ?view=embroidery opens on the hoop.
function startDemo(foley) {
  let canvas = document.getElementById('fx');
  const watch = document.getElementById('stitches');
  const motifBtn = document.getElementById('motif-toggle');
  const drawer = document.getElementById('motif-drawer');
  const drawerClose = document.getElementById('drawer-close');
  const motifList = document.getElementById('motif-list');
  const marg = document.getElementById('marginalium');
  const margTitle = marg?.querySelector('.m-title');
  const scrubber = document.getElementById('scrubber');
  const scrubFill = scrubber?.querySelector('.scrub-fill');
  const scrubBead = scrubber?.querySelector('.scrub-bead');
  const params = new URLSearchParams(location.search);
  const mode = params.get('view');
  const parseSeed = (raw) => {
    if (!raw) return null;
    const n = /^\d+$/.test(raw) ? Number(raw) : parseInt(raw, 36);
    return Number.isFinite(n) && n >= 0 ? (n >>> 0) : null;
  };
  watch.hidden = false;
  if (mode === 'plain') {
    canvas.hidden = true;
    watch.addEventListener('click', () => location.assign('?view=embroidery' + location.hash));
    return () => {};
  }

  let part = 0, watching = mode === 'embroidery', cloth = null;
  let lastInfo = null, quietTimer = null;

  const wakeMarginalium = () => {
    if (!marg) return;
    marg.classList.remove('quiet');
    clearTimeout(quietTimer);
    quietTimer = setTimeout(() => marg.classList.add('quiet'), 5000);
  };

  const syncUrl = () => {
    if (!watching) return;
    const url = new URL(location.href);
    url.searchParams.set('view', 'embroidery');
    if (studio.seedOverride !== null) url.searchParams.set('seed', String(studio.seedOverride));
    else url.searchParams.delete('seed');
    try { history.replaceState(null, '', url); } catch { /* ignore */ }
  };

  const setDrawer = (open) => {
    if (!drawer) return;
    drawer.hidden = !open;
    motifBtn?.setAttribute('aria-expanded', String(open));
  };

  const highlightMotif = (seed) => {
    if (!motifList) return;
    const fam = ((seed % MOTIF_NAMES.length) + MOTIF_NAMES.length) % MOTIF_NAMES.length;
    for (const btn of motifList.querySelectorAll('.motif-item')) {
      btn.classList.toggle('active', Number(btn.dataset.family) === fam);
    }
  };

  const selectFamily = (fam, randomBits = false) => {
    const N = MOTIF_NAMES.length;
    const salt = randomBits ? Math.floor(Math.random() * 65536) : 0;
    studio.seedOverride = ((salt * N + fam) >>> 0);
    studio.manualProgress = null;
    studio.paused = false;
    cloth?.resetClock?.();
    syncUrl();
    highlightMotif(studio.seedOverride);
    wakeMarginalium();
  };

  // Populate collapsible motif index dynamically from MOTIF_NAMES.
  if (motifList) {
    const addGroup = (label, indices) => {
      const h = document.createElement('div');
      h.className = 'motif-group';
      h.textContent = label;
      motifList.append(h);
      for (const i of indices) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'motif-item';
        b.dataset.family = String(i);
        b.textContent = MOTIF_NAMES[i];
        b.addEventListener('click', () => {
          selectFamily(i, false);
          if (window.innerWidth < 860) setDrawer(false);
        });
        motifList.append(b);
      }
    };
    const sacredStart = typeof SACRED_START === 'number' ? SACRED_START : 12;
    addGroup('Cross Traditions', Array.from({ length: sacredStart }, (_, i) => i));
    addGroup('Great Schema & Sacred Motifs', Array.from({ length: MOTIF_NAMES.length - sacredStart }, (_, i) => sacredStart + i));
  }

  const LOUPE_LABELS = ['', 'loupe 1.8×', 'loupe 3.0×'];
  const SPEEDS = [0.25, 0.5, 1, 2, 4, 8];
  const PALETTE_NAMES = ['', 'Imperial Gold', 'Athonite Silver', 'Lenten Crimson'];
  let speedIdx = 2;
  const parseUnit = (raw) => {
    if (raw === null || raw === '') return null;
    const n = Number(raw);
    return Number.isFinite(n) ? Math.max(0, Math.min(1, n)) : null;
  };
  const initProgress = parseUnit(params.get('p'));
  const initPalette = Math.max(0, Math.min(3, Number(params.get('palette')) | 0));
  const studio = {
    seedOverride: parseSeed(params.get('seed')),
    oreOverride: 0,
    palette: initPalette,
    handCandle: false,
    speed: 1,
    paused: initProgress !== null,
    manualProgress: initProgress,
    loupeStep: 0,
    manualPan: false,
    panX: 0,
    panY: 0,
    saveRequested: false,
    capture(target) {
      const seedTag = lastInfo ? lastInfo.seed.toString(36) : 'robe';
      target.toBlob((blob) => {
        if (!blob) return;
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `great-schema-${seedTag}.png`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 5000);
      }, 'image/png');
    },
    onStatus(info) {
      const seedChanged = !lastInfo || lastInfo.seed !== info.seed;
      lastInfo = info;
      if (watching) {
        if (seedChanged) highlightMotif(info.seed);
        if (margTitle) {
          const ore = ORE_NAMES[info.ore] || 'gold';
          const tags = [];
          if (studio.paused || studio.manualProgress !== null) tags.push('paused');
          else if (studio.speed !== 1) tags.push(`${studio.speed}×`);
          if (studio.palette) tags.push(PALETTE_NAMES[studio.palette]);
          if (studio.handCandle) tags.push('handheld candle');
          if (studio.loupeStep) tags.push(LOUPE_LABELS[studio.loupeStep]);
          const extra = tags.length ? ` · ${tags.join(' · ')}` : '';
          margTitle.textContent = `${info.name} · ${info.technique} (${ore}) · ${info.index.toLocaleString()} / ${info.total.toLocaleString()}${extra}`;
        }
        const pct = `${(info.progress * 100).toFixed(2)}%`;
        if (scrubFill) scrubFill.style.width = pct;
        if (scrubBead) scrubBead.style.left = pct;
        scrubber?.setAttribute('aria-valuenow', String(Math.round(info.progress * 100)));
      }
      foley?.onStitch(info, watching);
    },
  };

  // A canvas that has given a WebGL context gives no other, so Canvas 2D
  // sews on a fresh one.
  const fallBack = () => {
    const fresh = canvas.cloneNode(false);
    canvas.replaceWith(fresh);
    canvas = fresh;
    cloth = canvasCloth(canvas, studio);
    cloth.setPart(part);
    cloth.setWatching(watching);
  };
  if (mode !== 'canvas') cloth = glCloth(canvas, fallBack, mode === 'webgl', studio);
  if (!cloth) fallBack();

  const scrubTo = (p) => {
    studio.manualProgress = Math.max(0, Math.min(1, p));
    studio.paused = true;
    wakeMarginalium();
    cloth.redraw?.();
  };
  const scrubBy = (delta) => {
    const cur = studio.manualProgress !== null ? studio.manualProgress : (lastInfo ? lastInfo.progress : 0);
    scrubTo(cur + delta);
  };
  const resetView = () => {
    studio.loupeStep = 0;
    studio.manualPan = false;
    studio.panX = 0;
    studio.panY = 0;
    document.body.classList.remove('zoomed', 'panning');
    wakeMarginalium();
    cloth.redraw?.();
  };

  // Silk-thread hairline scrubber bar click/drag.
  if (scrubber) {
    let scrubbingBar = false;
    const atBar = (clientX) => {
      const r = scrubber.getBoundingClientRect();
      return (clientX - r.left) / Math.max(1, r.width);
    };
    scrubber.addEventListener('pointerdown', (e) => {
      if (!watching) return;
      scrubbingBar = true;
      scrubber.setPointerCapture?.(e.pointerId);
      scrubTo(atBar(e.clientX));
    });
    scrubber.addEventListener('pointermove', (e) => {
      if (scrubbingBar && watching) scrubTo(atBar(e.clientX));
    });
    scrubber.addEventListener('pointerup', () => { scrubbingBar = false; });
    scrubber.addEventListener('pointercancel', () => { scrubbingBar = false; });
  }

  // Canvas drag: scrub stitch tape at 1x, or freely pan when zoomed in / holding Shift.
  let dragMode = null, dragX = 0, dragY = 0;
  window.addEventListener('pointerdown', (e) => {
    if (!watching || e.target !== canvas || e.button !== 0) return;
    dragX = e.clientX;
    dragY = e.clientY;
    if (studio.loupeStep > 0 || e.shiftKey) {
      dragMode = 'pan';
      studio.manualPan = true;
      document.body.classList.add('panning');
    } else {
      dragMode = 'scrub';
      if (studio.manualProgress === null) studio.manualProgress = lastInfo ? lastInfo.progress : 0;
      studio.paused = true;
    }
    wakeMarginalium();
  });
  window.addEventListener('pointermove', (e) => {
    if (!dragMode || !watching) return;
    const dx = e.clientX - dragX, dy = e.clientY - dragY;
    dragX = e.clientX; dragY = e.clientY;
    if (dragMode === 'pan') {
      const z = [1.0, 1.8, 3.0][studio.loupeStep] || 1.0;
      const inv = 1 / (Math.max(200, window.innerHeight) * z);
      studio.panX = Math.max(-0.38, Math.min(0.38, studio.panX - dx * inv));
      studio.panY = Math.max(-0.48, Math.min(0.48, studio.panY + dy * inv));
      cloth.redraw?.();
    } else {
      scrubBy(dx / Math.max(360, window.innerWidth * 0.65));
    }
  });
  window.addEventListener('pointerup', () => { dragMode = null; document.body.classList.remove('panning'); });
  window.addEventListener('pointercancel', () => { dragMode = null; document.body.classList.remove('panning'); });
  canvas.addEventListener('dblclick', () => { if (watching) resetView(); });
  window.addEventListener('wheel', (e) => {
    if (!watching || (drawer && !drawer.hidden && drawer.contains(e.target))) return;
    e.preventDefault();
    scrubBy(-e.deltaY * 0.00035);
  }, { passive: false });

  motifBtn?.addEventListener('click', () => setDrawer(drawer?.hidden));
  drawerClose?.addEventListener('click', () => setDrawer(false));

  const setView = (active) => {
    watching = active;
    document.body.classList.toggle('watching', active);
    watch.setAttribute('aria-pressed', String(active));
    watch.textContent = active ? 'Back to site' : 'Embroidery';
    if (motifBtn) motifBtn.hidden = !active;
    if (marg) marg.hidden = !active;
    if (!active) {
      setDrawer(false);
      studio.paused = false;
      studio.manualProgress = null;
      studio.loupeStep = 0;
      studio.manualPan = false;
      studio.panX = 0;
      studio.panY = 0;
      document.body.classList.remove('zoomed', 'panning');
      clearTimeout(quietTimer);
    } else {
      wakeMarginalium();
    }
    cloth.setWatching(active);
  };
  watch.addEventListener('click', () => setView(!watching));

  window.addEventListener('keydown', (event) => {
    if (!watching) return;
    const k = event.key;
    if (k === 'Escape') {
      if (drawer && !drawer.hidden) setDrawer(false);
      else setView(false);
    } else if (k === ' ') {
      event.preventDefault();
      if (studio.paused || studio.manualProgress !== null) {
        studio.paused = false;
        studio.manualProgress = null;
      } else {
        studio.paused = true;
        studio.manualProgress = lastInfo ? lastInfo.progress : 0;
      }
      wakeMarginalium();
      cloth.redraw?.();
    } else if (k === 'ArrowRight') {
      event.preventDefault();
      scrubBy(event.shiftKey ? 0.05 : 0.012);
    } else if (k === 'ArrowLeft') {
      event.preventDefault();
      scrubBy(event.shiftKey ? -0.05 : -0.012);
    } else if (k === 'n' || k === 'N') {
      const N = MOTIF_NAMES.length;
      const base = studio.seedOverride !== null ? studio.seedOverride : (lastInfo ? lastInfo.seed : 0);
      const nextFam = (((base % N) + N) % N + 1) % N;
      selectFamily(nextFam, true);
    } else if (k === 'r' || k === 'R') {
      const N = MOTIF_NAMES.length;
      const cur = studio.seedOverride !== null ? studio.seedOverride : (lastInfo ? lastInfo.seed : 0);
      const curFam = ((cur % N) + N) % N;
      selectFamily(curFam, true);
    } else if (k === 'g' || k === 'G') {
      setDrawer(drawer?.hidden);
      wakeMarginalium();
    } else if (k === 'm' || k === 'M') {
      const curOre = studio.oreOverride || (lastInfo ? lastInfo.ore : 1);
      studio.oreOverride = (curOre % 3) + 1;
      wakeMarginalium();
      cloth.redraw?.();
    } else if (k === 'p' || k === 'P') {
      studio.palette = (studio.palette + 1) % 4;
      wakeMarginalium();
      cloth.redraw?.();
    } else if (k === 'l' || k === 'L') {
      studio.handCandle = !studio.handCandle;
      wakeMarginalium();
      cloth.redraw?.();
    } else if (k === '[') {
      speedIdx = Math.max(0, speedIdx - 1);
      studio.speed = SPEEDS[speedIdx];
      wakeMarginalium();
    } else if (k === ']') {
      speedIdx = Math.min(SPEEDS.length - 1, speedIdx + 1);
      studio.speed = SPEEDS[speedIdx];
      wakeMarginalium();
    } else if (k === 'z' || k === 'Z') {
      studio.loupeStep = (studio.loupeStep + 1) % 3;
      if (studio.loupeStep === 0) studio.manualPan = false;
      document.body.classList.toggle('zoomed', studio.loupeStep > 0);
      wakeMarginalium();
      cloth.redraw?.();
    } else if (k === '0') {
      resetView();
    } else if (k === 's' || k === 'S') {
      studio.saveRequested = true;
      wakeMarginalium();
      cloth.redraw?.();
    }
  });

  setView(watching);
  return (index) => {
    part = index;
    cloth.setPart(index);
  };
}

// ═══════════════════════════════════════════════════════════════════════
// Tabs. The address's fragment says which one is open.
// ═══════════════════════════════════════════════════════════════════════

const opened = new Set();
const onFirstOpen = {};

function startTabs(setPart) {
  const links = [...document.querySelectorAll('nav a[data-tab]')];

  const show = (name) => {
    for (const tab of TABS) {
      const panel = document.getElementById(tab);
      panel.hidden = tab !== name;
      panel.classList.remove('enter');
    }
    const panel = document.getElementById(name);
    void panel.offsetWidth; // so the arrival plays again
    panel.classList.add('enter');
    for (const link of links) {
      if (link.dataset.tab === name) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    }
    setPart(TABS.indexOf(name));
    if (!opened.has(name)) {
      opened.add(name);
      onFirstOpen[name]?.();
    }
  };

  const fromAddress = () => {
    const name = window.location.hash.slice(1);
    show(TABS.includes(name) ? name : 'home');
  };
  window.addEventListener('hashchange', () => {
    fromAddress();
    window.scrollTo(0, 0);
  });
  fromAddress();
}

// ═══════════════════════════════════════════════════════════════════════
// The grift REPL. The interpreter runs in a worker; one that does not answer
// in time is ended and replaced, which is the only way to stop it.
// ═══════════════════════════════════════════════════════════════════════

function startRepl() {
  const PATIENCE = 5000;
  const log = document.getElementById('repl-log');
  const form = document.getElementById('repl-form');
  const input = document.getElementById('repl-input');
  const history = [];
  let place = 0;
  let worker = null;
  let asked = 0;
  let waiting = null; // { id, timer } of the evaluation in progress
  const queue = [];

  const say = (kind, text) => {
    const line = document.createElement('div');
    line.className = kind;
    line.textContent = text;
    log.append(line);
    log.scrollTop = log.scrollHeight;
  };

  const next = () => {
    if (waiting || queue.length === 0 || !worker) return;
    const source = queue.shift();
    const id = ++asked;
    const timer = setTimeout(() => {
      say('err', `interrupted: no answer in ${PATIENCE / 1000} s. The session starts again; its definitions are gone.`);
      worker.terminate();
      waiting = null;
      queue.length = 0;
      begin();
    }, PATIENCE);
    waiting = { id, timer };
    worker.postMessage({ id, source });
  };

  const begin = () => {
    worker = new Worker('./grift-worker.js', { type: 'module' });
    worker.onmessage = ({ data }) => {
      if (data.ready) {
        say('note', 'grift 7.0.0 is ready.');
        return;
      }
      if (data.fatal) {
        say('err', `grift could not start: ${data.fatal}`);
        return;
      }
      if (!waiting || data.id !== waiting.id) return;
      clearTimeout(waiting.timer);
      waiting = null;
      say(data.ok ? 'out' : 'err', data.text);
      next();
    };
    worker.onerror = (event) => say('err', `grift could not start: ${event.message || 'the worker failed'}`);
    next();
  };

  const evaluate = (source) => {
    const text = source.trim();
    if (!text) return;
    if (history[history.length - 1] !== text) history.push(text);
    place = history.length;
    say('in', text);
    queue.push(text);
    next();
  };

  const grow = () => {
    input.rows = Math.min(8, Math.max(1, input.value.split('\n').length));
  };

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    evaluate(input.value);
    input.value = '';
    grow();
  });
  input.addEventListener('input', grow);
  input.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      form.requestSubmit();
    } else if (event.key === 'ArrowUp' && !input.value.includes('\n') && place > 0) {
      event.preventDefault();
      input.value = history[--place];
    } else if (event.key === 'ArrowDown' && !input.value.includes('\n') && place < history.length) {
      event.preventDefault();
      place += 1;
      input.value = history[place] ?? '';
    }
  });
  document.getElementById('repl-examples').addEventListener('click', (event) => {
    if (event.target instanceof HTMLButtonElement) evaluate(event.target.textContent);
  });

  begin();
}

// ═══════════════════════════════════════════════════════════════════════
// Ruthenian: the tables are ruthenian-core's answers.
// ═══════════════════════════════════════════════════════════════════════

const CASES = ['nominative', 'vocative', 'accusative', 'genitive', 'ablative', 'dative', 'instrumental', 'locative'];
const NUMBERS = ['singular', 'dual', 'plural'];
const PERSONS = ['first', 'second', 'third'];

// Fills a table of rows × the three numbers, marking the cells that changed.
function fillTable(table, rows, forms, extra = []) {
  const old = [...table.querySelectorAll('td')].map((cell) => cell.textContent);
  table.replaceChildren();
  const head = table.createTHead().insertRow();
  head.append(document.createElement('th'));
  for (const number of NUMBERS) {
    const th = document.createElement('th');
    th.textContent = number;
    head.append(th);
  }
  const body = table.createTBody();
  let n = 0;
  const cell = (row, text, span = 1) => {
    const td = row.insertCell();
    td.textContent = text;
    td.colSpan = span;
    if (old.length && old[n] !== text) td.classList.add('changed');
    n += 1;
  };
  rows.forEach((name, r) => {
    const row = body.insertRow();
    const th = document.createElement('th');
    th.textContent = name;
    row.append(th);
    for (let c = 0; c < NUMBERS.length; c++) cell(row, forms[r * NUMBERS.length + c]);
  });
  for (const [name, text] of extra) {
    const row = body.insertRow();
    const th = document.createElement('th');
    th.textContent = name;
    row.append(th);
    cell(row, text, NUMBERS.length);
  }
}

async function startRuthenian() {
  const noun = document.getElementById('noun-input');
  const verb = document.getElementById('verb-input');
  const number = document.getElementById('numeral-input');
  const cyrillic = document.getElementById('cyrillic-input');
  let ruthenian;
  try {
    ruthenian = await import('./pkg/ruthenian_live.js');
    await ruthenian.default();
  } catch (error) {
    document.getElementById('numeral-output').textContent = `ruthenian-core could not start: ${error}`;
    return;
  }

  const decline = () =>
    fillTable(document.getElementById('noun-table'), CASES, ruthenian.noun_forms(noun.value.trim()));
  const conjugate = () => {
    const forms = ruthenian.verb_forms(verb.value.trim());
    const present = PERSONS.length * NUMBERS.length;
    fillTable(document.getElementById('verb-table'), PERSONS, forms.slice(0, present), [
      ['infinitive', forms[present]],
      ['imperative', forms[present + 1]],
      ['l-participle', forms[present + 2]],
    ]);
  };
  const count = () => {
    const value = Math.floor(Number(number.value));
    document.getElementById('numeral-output').textContent =
      Number.isFinite(value) && value >= 0 && value <= 4294967295 ? ruthenian.numeral_word(value) : '';
  };
  const write = () => {
    document.getElementById('latin-output').textContent = ruthenian.to_latin(cyrillic.value);
  };

  noun.addEventListener('input', decline);
  verb.addEventListener('input', conjugate);
  number.addEventListener('input', count);
  cyrillic.addEventListener('input', write);
  for (const chips of document.querySelectorAll('#ruthenian .chips[data-for]')) {
    chips.addEventListener('click', (event) => {
      if (!(event.target instanceof HTMLButtonElement)) return;
      const input = document.getElementById(chips.dataset.for);
      input.value = event.target.textContent;
      input.dispatchEvent(new Event('input'));
    });
  }
  decline();
  conjugate();
  count();
  write();
}

// ═══════════════════════════════════════════════════════════════════════
// The ison: a held drone under slow bells, as under a chant.
// ═══════════════════════════════════════════════════════════════════════

function startIson() {
  const button = document.getElementById('ison');
  let audio = null;
  let bells = null;

  const build = () => {
    const context = new AudioContext();
    const out = context.createGain();
    out.gain.value = 0;
    out.connect(context.destination);

    // The drone: D and its fifth, each a pair of saws a few cents apart.
    const mellow = context.createBiquadFilter();
    mellow.type = 'lowpass';
    mellow.frequency.value = 420;
    mellow.Q.value = 0.7;
    const drone = context.createGain();
    drone.gain.value = 0.11;
    mellow.connect(drone).connect(out);
    for (const [pitch, cents] of [[73.42, -6], [73.42, 7], [110.0, -4], [146.83, 5]]) {
      const saw = context.createOscillator();
      saw.type = 'sawtooth';
      saw.frequency.value = pitch;
      saw.detune.value = cents;
      saw.connect(mellow);
      saw.start();
    }
    const breath = context.createOscillator();
    const depth = context.createGain();
    breath.frequency.value = 0.07;
    depth.gain.value = 140;
    breath.connect(depth).connect(mellow.frequency);
    breath.start();

    // The bells ring into an echo.
    const echo = context.createDelay(1.5);
    echo.delayTime.value = 0.62;
    const again = context.createGain();
    again.gain.value = 0.42;
    echo.connect(again).connect(echo);
    echo.connect(out);

    const SCALE = [293.66, 329.63, 349.23, 392.0, 440.0, 523.25, 587.33]; // D dorian without its sixth
    let step = 0;
    const strike = () => {
      step = Math.max(0, Math.min(SCALE.length - 1, step + Math.floor(Math.random() * 5) - 2));
      const now = context.currentTime;
      for (const [ratio, loud, lasts] of [[1, 0.09, 3.2], [2.76, 0.03, 1.4], [5.4, 0.012, 0.6]]) {
        const tone = context.createOscillator();
        const swell = context.createGain();
        tone.frequency.value = SCALE[step] * ratio;
        swell.gain.setValueAtTime(loud, now);
        swell.gain.exponentialRampToValueAtTime(0.0001, now + lasts);
        tone.connect(swell);
        swell.connect(out);
        swell.connect(echo);
        tone.start(now);
        tone.stop(now + lasts);
      }
    };
    // Precomputed short white-noise buffer for subtle mechanical sewing Foley.
    const noiseBuf = context.createBuffer(1, Math.floor(context.sampleRate * 0.12), context.sampleRate);
    const ch = noiseBuf.getChannelData(0);
    for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1;

    const thump = (gainMul) => {
      const now = context.currentTime;
      const osc = context.createOscillator();
      const g = context.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(118, now);
      osc.frequency.exponentialRampToValueAtTime(52, now + 0.032);
      g.gain.setValueAtTime(0.055 * gainMul, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.038);
      osc.connect(g).connect(out);
      osc.start(now);
      osc.stop(now + 0.04);
    };

    const drawSilk = (metallic, gainMul) => {
      const now = context.currentTime;
      const src = context.createBufferSource();
      src.buffer = noiseBuf;
      const flt = context.createBiquadFilter();
      flt.type = 'bandpass';
      flt.frequency.setValueAtTime(metallic ? 4100 : 2300, now);
      flt.Q.value = metallic ? 4.2 : 2.2;
      const g = context.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime((metallic ? 0.026 : 0.022) * gainMul, now + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);
      src.connect(flt).connect(g).connect(out);
      src.start(now);
      src.stop(now + 0.06);
    };

    const snip = (gainMul) => {
      const now = context.currentTime;
      const src = context.createBufferSource();
      src.buffer = noiseBuf;
      const flt = context.createBiquadFilter();
      flt.type = 'highpass';
      flt.frequency.value = 6400;
      const g = context.createGain();
      g.gain.setValueAtTime(0.042 * gainMul, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.018);
      src.connect(flt).connect(g).connect(out);
      src.start(now);
      src.stop(now + 0.022);
    };

    return { context, out, strike, thump, drawSilk, snip };
  };

  let active = false;
  button.addEventListener('click', () => {
    const on = button.getAttribute('aria-pressed') !== 'true';
    active = on;
    button.setAttribute('aria-pressed', String(on));
    if (on) {
      audio ??= build();
      audio.context.resume();
      audio.out.gain.setTargetAtTime(0.6, audio.context.currentTime, 0.8);
      audio.strike();
      bells = setInterval(audio.strike, 2600);
    } else if (audio) {
      clearInterval(bells);
      audio.out.gain.setTargetAtTime(0, audio.context.currentTime, 0.3);
    }
  });

  // Procedural mechanical sewing Foley coupled to the active hoop's stitch phase.
  let prevIdx = -1, prevPhase = 0, prevFinished = false, prevSeed = -1, lastFoley = 0;
  return {
    onStitch(info, isWatching) {
      if (!active || !audio || audio.context.state !== 'running') return;
      const now = performance.now();
      const gainMul = isWatching ? 1.0 : 0.25;
      if (info.seed !== prevSeed) {
        prevSeed = info.seed;
        prevIdx = info.index;
        prevPhase = info.needle ? info.needle.phase : 0;
        prevFinished = info.finished;
        return;
      }
      if (info.finished && !prevFinished) {
        prevFinished = true;
        audio.strike();
        return;
      }
      prevFinished = info.finished;
      const n = info.needle;
      if (!n) return;
      if (now - lastFoley < 55) {
        prevIdx = n.index;
        prevPhase = n.phase;
        return;
      }
      if (n.index !== prevIdx) {
        if (n.isJump) audio.snip(gainMul);
        else audio.thump(gainMul);
        lastFoley = now;
      } else if (!n.isJump) {
        if (prevPhase < 0.14 && n.phase >= 0.14) {
          audio.thump(gainMul);
          lastFoley = now;
        } else if (prevPhase < 0.58 && n.phase >= 0.58) {
          audio.drawSilk(n.style >= 2, gainMul);
          lastFoley = now;
        }
      }
      prevIdx = n.index;
      prevPhase = n.phase;
    },
  };
}

// ═══════════════════════════════════════════════════════════════════════

onFirstOpen.grift = startRepl;
onFirstOpen.ruthenian = startRuthenian;
onFirstOpen.ratatui = () => {
  const terminal = document.getElementById('tui');
  terminal.src = terminal.dataset.src;
};

const foley = startIson();
const setPart = startDemo(foley);
startTabs(setPart);

// The old site kept itself in a service worker's cache. This one does not
// need one, so the old worker and its caches go.
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.getRegistrations().then((all) => all.forEach((one) => one.unregister()));
  if ('caches' in window) caches.keys().then((keys) => keys.forEach((key) => caches.delete(key)));
}
