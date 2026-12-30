// mogy.la: the embroidered cloth behind every page. cloth.js stands alone:
// give it a <canvas id="fx"> and it sews. The Embroidery button is used
// where the page has one and done without where it does not, so other pages
// of the site, such as /ruthenian/, hang the same cloth.

const still = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
import { GLYPHS } from './glyphs.js?v=12';
import { chalkBoard } from './chalk.js?v=12';
import { punchGrammar, TRADITION_NAMES } from './grammar.js?v=12';
import { CORPUS } from './corpus.js?v=12';
import { encodeDST } from './dst.js?v=12';

// ═══════════════════════════════════════════════════════════════════════
// The cloth: a stitch planner and a few fragment shaders that embroider an endless great-schema
// robe and light it. The cloth is cut into panels, some of them again into
// halves or quarters; each is sewn with a motif chosen by hashing where it
// is, and what is sewn stays sewn until it has gone out of sight.
// It is black wool twill with white silk laid on it, hanging in
// folds by a candle.
// ═══════════════════════════════════════════════════════════════════════

// What is embroidered in letters: the short words that stand around the
// crosses, and the prayers, in the phrases that are sewn whole between two
// clasps of a band or on a line of a panel of text.
const WORDS = ['ІС', 'ХС', 'НИ', 'КА', 'ЦРЬ', 'СЛВЫ', 'МЛ', 'РБ', 'К', 'Т', 'Г', 'Г А', 'Ф', 'Х', 'П', 'А', 'Ѡ'];
const PRAYERS = [
  ['СВѦТЫЙ БОЖЕ', 'СВѦТЫЙ КРѢПКІЙ', 'СВѦТЫЙ БЕЗСМЕРТНЫЙ', 'ПОМИЛУЙ НАСЪ'],
  ['ГОСПОДИ ІИСУСЕ ХРІСТЕ', 'СЫНЕ БОЖІЙ', 'ПОМИЛУЙ МѦ ГРѢШНАГО'],
  ['КРЕСТУ ТВОЕМУ', 'ПОКЛАНѦЕМСѦ ВЛАДЫКО', 'И СВѦТОЕ ВОСКРЕСЕНІЕ', 'ТВОЕ СЛАВИМЪ'],
  ['ДА ВОСКРЕСНЕТЪ БОГЪ', 'И РАСТОЧАТСѦ ВРАЗИ ЕГО'],
  ['СВѦТЪ СВѦТЪ СВѦТЪ', 'ГОСПОДЬ САВАОѲЪ', 'ИСПОЛНЬ НЕБО И ЗЕМЛѦ', 'СЛАВЫ ТВОЕѦ'],
  ['РАДУЙСѦ ЧЕСТНЫЙ', 'И ЖИВОТВОРѦЩІЙ КРЕСТЕ', 'ПРОГОНѦЙ БѢСЫ', 'СИЛОЮ ТВОЕЮ'],
  // Running Psalter — Psalm 90 (91), Psalm 50 (51), Psalm 26 (27), Psalm 102 (103)
  ['ЖИВЫЙ ВЪ ПОМОЩИ ВЫШНѦГО', 'ВЪ КРОВѢ БОГА НЕБЕСНАГО ВОДВОРИТСѦ', 'РЕЧЕТЪ ГОСПОДЕВИ ЗАСТУПНИКЪ МОЙ ЕСИ', 'И ПРИБѢЖИЩЕ МОЕ БОГЪ МОЙ', 'И УПОВАЮ НА НЕГО'],
  ['ПОМИЛУЙ МѦ БОЖЕ', 'ПО ВЕЛИЦѢЙ МИЛОСТИ ТВОЕЙ', 'И ПО МНОЖЕСТВУ ЩЕДРОТЪ ТВОИХЪ', 'ОЧИСТИ БЕЗЗАКОНІЕ МОЕ', 'СЕРДЦЕ ЧИСТО СОЗИЖДИ ВО МНѢ БОЖЕ'],
  ['ГОСПОДЬ ПРОСВѢЩЕНІЕ МОЕ', 'И СПАСИТЕЛЬ МОЙ', 'КОГО УБОЮСѦ', 'ГОСПОДЬ ЗАЩИТИТЕЛЬ ЖИВОТА МОЕГО'],
  ['БЛАГОСЛОВИ ДУШЕ МОѦ ГОСПОДА', 'И ВСѦ ВНУТРЕННѦѦ МОѦ', 'ИМѦ СВѦТОЕ ЕГО'],
  // Cherubic Hymn, Troparion of the Cross, Phos Hilaron, Paschal Troparion,
  // Psalms 22, 117, 148, Beatitudes, Great Doxology, Heavenly King
  ['ИЖЕ ХЕРУВИМЫ ТАЙНО ОБРАЗУЮЩЕ', 'И ЖИВОТВОРѦЩЕЙ ТРОИЦѢ', 'ТРИСВѦТУЮ ПѢСНЬ ПРИПѢВАЮЩЕ', 'АЛЛИЛУІА АЛЛИЛУІА АЛЛИЛУІА'],
  ['СПАСИ ГОСПОДИ ЛЮДИ ТВОѦ', 'И БЛАГОСЛОВИ ДОСТОѦНІЕ ТВОЕ', 'ПОБѢДЫ ПРАВОСЛАВНЫМЪ ДАРУѦ', 'И ТВОЕ СОХРАНѦѦ КРЕСТОМЪ ТВОИМЪ ЖИТЕЛЬСТВО'],
  ['СВѢТЕ ТИХІЙ СВѦТЫѦ СЛАВЫ', 'БЕЗСМЕРТНАГО ОТЦА НЕБЕСНАГО', 'СВѦТАГО БЛАЖЕННАГО ІИСУСЕ ХРІСТЕ', 'ПОЕМЪ ОТЦА СЫНА И СВѦТАГО ДУХА БОГА'],
  ['ХРІСТОСЪ ВОСКРЕСЕ ИЗЪ МЕРТВЫХЪ', 'СМЕРТІЮ СМЕРТЬ ПОПРАВЪ', 'И СУЩЫМЪ ВО ГРОБѢХЪ', 'ЖИВОТЪ ДАРОВАВЪ'],
  ['ГОСПОДЬ ПАСЕТЪ МѦ И НИЧТОЖЕ МѦ ЛИШИТЪ', 'НА МѢСТѢ ЗЛАЧНѢ ТАМО ВСЕЛИ МѦ', 'НА ВОДѢ ПОКОЙНѢЙ ВОСПИТА МѦ', 'ДУШУ МОЮ ОБРАТИ'],
  ['СЕЙ ДЕНЬ ЕГОЖЕ СОТВОРИ ГОСПОДЬ', 'ВОЗРАДУЕМСѦ И ВОЗВЕСЕЛИМСѦ ВОНЬ', 'БЛАГОСЛОВЕНЪ ГРѦДЫЙ ВО ИМѦ ГОСПОДНЕ', 'БОГЪ ГОСПОДЬ И ѦВИСѦ НАМЪ'],
  ['ХВАЛИТЕ ГОСПОДА СЪ НЕБЕСЪ', 'ХВАЛИТЕ ЕГО ВЪ ВЫШНИХЪ', 'ХВАЛИТЕ ЕГО ВСИ АНГЕЛИ ЕГО', 'ХВАЛИТЕ ЕГО СОЛНЦЕ И ЛУНА'],
  ['БЛАЖЕНИ НИЩІИ ДУХОМЪ', 'ѦКО ТѢХЪ ЕСТЬ ЦАРСТВІЕ НЕБЕСНОЕ', 'БЛАЖЕНИ ЧИСТІИ СЕРДЦЕМЪ', 'ѦКО ТІИ БОГА УЗРѦТЪ'],
  ['СЛАВА ВЪ ВЫШНИХЪ БОГУ', 'И НА ЗЕМЛИ МИРЪ', 'ВЪ ЧЕЛОВѢЦѢХЪ БЛАГОВОЛЕНІЕ', 'ХВАЛИМЪ ТѦ БЛАГОСЛОВИМЪ ТѦ'],
  ['ЦАРЮ НЕБЕСНЫЙ УТѢШИТЕЛЮ', 'ДУШЕ ИСТИНЫ ИЖЕ ВЕЗДѢ СЫЙ', 'И ВСѦ ИСПОЛНѦѦЙ', 'ПРІИДИ И ВСЕЛИСѦ ВЪ НЫ'],
];
let PRAYERS_CUR = PRAYERS;
let SEWN_WORDS = [...WORDS, ...PRAYERS_CUR.flat()];
let PRAYERS_INFO = {
  count: PRAYERS_CUR.length,
  at: PRAYERS_CUR.map((_, i) => WORDS.length + PRAYERS_CUR.slice(0, i).flat().length),
  len: PRAYERS_CUR.map(p => p.length),
};
function applyPrayers(cycles) {
  if (!Array.isArray(cycles) || !cycles.length) return;
  const clean = cycles.map(c => (Array.isArray(c) ? c.map(String).filter(Boolean) : [String(c)])).filter(c => c.length);
  if (!clean.length) return;
  PRAYERS_CUR = clean;
  SEWN_WORDS = [...WORDS, ...PRAYERS_CUR.flat()];
  PRAYERS_INFO = {
    count: PRAYERS_CUR.length,
    at: PRAYERS_CUR.map((_, i) => WORDS.length + PRAYERS_CUR.slice(0, i).flat().length),
    len: PRAYERS_CUR.map(p => p.length),
  };
}

// The eye climbs the cloth this many of its units a second, so the cloth
// goes down the screen. A panel is sewn as it comes into view at the top,
// kept, and forgotten once it has left at the foot.
const SCROLL = 0.052;
// How much of the panel at (x, y) is sewn: from when its foot comes over the
// top of a screen `half` the cloth's units high each way, or from `since`,
// when the cloth was last changed, if that is later. Each starts in its turn.
function sewn(seconds, since, x, y, half) {
  if (still) return 1;
  const turn = ((Math.imul(x, 73856093) ^ Math.imul(y, 19349663)) >>> 0) % 1000 / 1000;
  const entered = (1.5 * y - half) / SCROLL;
  return Math.max(0, Math.min(1, (seconds - entered) / 22 - 0.3 * turn, (seconds - since) / 6.5 - 0.3 * turn));
}
// A panel's hoop takes in the gutter on its left and the one under it, EDGE
// texels of each; a design is chalked with PAD more all round, so what runs
// on into the next panel is sewn up to the hoop's edge and not hemmed there.
const EDGE = 26, PAD = 8;

// More motifs for the hoop, each with its name, how it is worked, and the
// stitches that punch it: emblems of the Church, then the folk embroidery of
// Rus' and the ornament of Byzantium, the Caucasus and Egypt.
const MORE_MOTIFS_A = [
  { name: 'Ichthys Fish', technique: 'tatami satin, split stitch scales & braid',
    punch(s, seed) {
      const { move, run, samples, column, splitStitch, chainStitch, braidRing, bullionRing, knot } = s;
      const tatamiV = (x0, x1, f, silk = 0.95, style = 0) => {
        const rows = Math.ceil(Math.abs(x1 - x0) / 3);
        for (let i = 0; i <= rows; i++) {
          const x = x0 + (x1 - x0) * i / rows, [l, r] = f(i / rows);
          const row = [[x, l]];
          for (let y = l + 8 + (i % 3) * 6; y < r - 4; y += 20) row.push([x, y]);
          row.push([x, r]);
          if (i % 2) row.reverse();
          row.forEach((p, k) => move(p, k || i ? 3.6 : 0, silk, style));
        }
      };
      const rich = (seed & 2048) !== 0;
      braidRing(200, 300, 134, 2);
      // Tail fins, then the lens of the body over their roots.
      const half = u => 50 * Math.pow(Math.sin(Math.PI * Math.pow(u, 0.72)), 0.85);
      for (const sd of [-1, 1]) column([254, 300 + sd * 2], [306, 300 + sd * 42], 4.5, 9, 0.94, 0);
      for (const sd of [-1, 1]) column([176, 300 + sd * 40], [214, 300 + sd * 58], 7, -5, 0.88, 1);
      tatamiV(80, 264, t => [300 - half(t), 300 + half(t)], 0.96, 0);
      // Overlapping scales in shadowed linen.
      for (let c = 0; c < 6; c++) for (let j = -3; j <= 3; j++) {
        const x = 138 + c * 20, y = 300 + j * 17 + (c % 2 ? 8.5 : 0);
        if (Math.abs(y - 300) > half((x - 80) / 184) - 10) continue;
        splitStitch(samples(5, t => { const a = -1.25 + 2.5 * t; return [x + 9 * Math.cos(a), y + 9 * Math.sin(a)]; }), 2.4, 0.5, 1);
      }
      // Gill, eye, and the two crossing arcs of the sign.
      splitStitch(samples(10, t => { const a = -1.1 + 2.2 * t; return [100 + 24 * Math.cos(a), 300 + 34 * Math.sin(a)]; }), 2.8, 0.9, 2);
      bullionRing(104, 312, 5.5, 3);
      knot(104, 312, 3, 0);
      for (const sd of [-1, 1]) {
        const arc = samples(30, t => [80 + 184 * t, 300 + sd * (half(t) + 1)]);
        for (let k = 1; k <= 4; k++) arc.push([264 + 12.5 * k, 300 - sd * 11.5 * k]);
        splitStitch(arc, 3.2, 0.95, rich ? 3 : 2);
      }
      // A small cross above, three waves below.
      column([200, 450], [200, 526], 6, 0, 0.97, 0);
      column([174, 500], [226, 500], 6, 0, 0.97, 0);
      knot(200, 500, 5, 3);
      [[146, 104, 0], [128, 84, 1], [110, 62, 2]].forEach(([y, w, st]) =>
        chainStitch(samples(18, t => [200 - w + 2 * w * t, y + 5 * Math.sin(t * Math.PI * 6)]), 2.8, 0.9, st));
    } },

  { name: 'Anchor with Two Fish', technique: 'satin, curved satin & tambur cable',
    punch(s, seed) {
      const { run, samples, column, curvedSatin, splitStitch, chainStitch, bullionRing, knot, zig } = s;
      // Curved arms and flukes, shank and stock.
      const arms = samples(110, t => { const a = Math.PI * (1.02 + 0.96 * t); return [200 + 104 * Math.cos(a), 236 + 104 * Math.sin(a)]; });
      curvedSatin(arms, 8.5, 8.5, 0.95, 0);
      for (const sd of [-1, 1]) {
        column([200 + sd * 106, 216], [200 + sd * 96, 268], 14, -13, 0.97, 0);
        knot(200 + sd * 96, 272, 4, 2);
      }
      column([200, 128], [200, 456], 8.5, 0, 0.97, 0);
      column([200, 128], [200, 110], 6, -5, 0.97, 0);
      column([138, 426], [262, 426], 6.5, 0, 0.96, 0);
      knot(132, 426, 6, 3);
      knot(268, 426, 6, 3);
      bullionRing(200, 476, 17, 3);
      // The cable fouled about the shank.
      chainStitch(samples(30, t => [200 + 14 * Math.sin(t * Math.PI * 5), 150 + 296 * t]), 2.6, 0.9, 2);
      // Two fish hanging head-up either side.
      for (const sd of [-1, 1]) {
        const cx = 200 + sd * 62, y0 = 262, len = 130;
        const bend = t => sd * 9 * Math.sin(Math.PI * t);
        const half = t => 19 * Math.pow(Math.sin(Math.PI * Math.pow(1 - t, 0.7)), 0.85);
        for (const k of [-1, 1]) column([cx, y0 + 4], [cx + k * 17, y0 - 26], 3, 6, 0.92, 0);
        zig(60, (t, k) => [cx + bend(t) + k * half(t), y0 + len * t], 0.96, 0);
        for (const k of [-1, 1]) splitStitch(samples(16, t => [cx + bend(t) + k * (half(t) + 1), y0 + len * t]), 2.6, 0.9, (seed & 2048) ? 3 : 2);
        for (const ty of [0.3, 0.44, 0.58]) splitStitch(samples(4, t => [cx + bend(ty) + (2 * t - 1) * (half(ty) - 3), y0 + len * ty - 5 * Math.sin(Math.PI * t)]), 2.2, 0.5, 1);
        knot(cx + bend(0.82) + sd * 3, y0 + len * 0.82, 3.2, 3);
      }
    } },

  { name: 'Alpha and Omega', technique: 'satin letters, tambur chains & kanitel',
    punch(s, seed) {
      const { samples, column, curvedSatin, chainStitch, bullion, bullionRing, knot, glory } = s;
      glory(200, 420, 20, 62, 2);
      // The cross on its stepped foot.
      column([146, 106], [254, 106], 9, 0, 0.86, 1);
      column([168, 126], [232, 126], 8, 0, 0.94, 0);
      column([200, 134], [200, 506], 8.5, 0, 0.98, 0);
      column([90, 420], [310, 420], 8, 0, 0.98, 0);
      if (seed & 2048) bullion([200, 150], [200, 396], 3, 3);
      bullionRing(200, 420, 17, 3);
      knot(200, 420, 6.5, 3);
      for (const [x, y] of [[200, 512], [84, 420], [316, 420]]) knot(x, y, 5.5, 3);
      // Letters hung from the arms on chains.
      chainStitch(samples(4, t => [115, 412 - 42 * t]), 2.6, 0.9, 2);
      chainStitch(samples(4, t => [285, 412 - 42 * t]), 2.6, 0.9, 2);
      // Alpha.
      column([66, 236], [115, 368], 8, 0, 0.97, 0);
      column([164, 236], [115, 368], 8, 0, 0.97, 0);
      column([86, 276], [144, 276], 5.5, 0, 0.95, 0);
      column([52, 232], [84, 232], 5, 0, 0.95, 0);
      column([146, 232], [178, 232], 5, 0, 0.95, 0);
      column([98, 370], [132, 370], 4.5, 0, 0.95, 0);
      // Omega.
      const omega = samples(120, t => { const a = (-58 + 296 * t) * Math.PI / 180; return [285 + 54 * Math.cos(a), 304 + 54 * Math.sin(a)]; });
      curvedSatin(omega, 8, 8, 0.97, 0);
      column([298, 246], [344, 246], 6, 0, 0.95, 0);
      column([226, 246], [272, 246], 6, 0, 0.95, 0);
      // Pendant rosettes beneath each letter.
      for (const x of [115, 285]) {
        bullionRing(x, 178, 10, 3);
        knot(x, 178, 4.5, 0);
        for (const [dx, dy] of [[-22, 0], [22, 0], [0, -22], [0, 22]]) knot(x + dx, 178 + dy, 4, dy ? 2 : 0);
      }
    } },

  { name: 'Lamb of God with Banner', technique: 'pearl-knot fleece, satin & kanitel nimbus',
    punch(s, seed) {
      const { run, samples, column, curvedSatin, bullion, bullionRing, chainStitch, knot, zig, ellipse } = s;
      // The hill.
      curvedSatin(samples(110, t => [70 + 260 * t, 112 + 16 * Math.sin(Math.PI * t)]), 6, 6, 0.86, 1);
      chainStitch(samples(16, t => [96 + 208 * t, 96 + 10 * Math.sin(Math.PI * t)]), 2.6, 0.85, 2);
      // Cross-staff and swallow-tailed banner behind the lamb.
      const staff = t => [158 + 84 * t, 150 + 366 * t];
      column(staff(0), staff(1), 3.4, 0, 0.95, 2);
      column([212, 486], [256, 476], 3.4, 0, 0.95, 2);
      knot(...staff(1), 4.5, 3);
      for (const k of [-1, 1]) {
        zig(48, (t, sd) => {
          const w = t < 0.68 ? 14 : 14 - 11 * (t - 0.68) / 0.32;
          return [240 + 98 * t, 436 + k * 14 + 7 * Math.sin(t * 5) + sd * w + (t > 0.68 ? k * 6 * (t - 0.68) / 0.32 : 0)];
        }, 0.95, 0);
      }
      column([266, 422], [266, 458], 3.2, 0, 0.95, 3);
      column([252, 444], [282, 444], 3.2, 0, 0.95, 3);
      // Nimbus, far legs, body, fleece.
      bullionRing(112, 366, 35, 3);
      column([166, 250], [158, 150], 6, -1, 0.8, 1);
      column([262, 244], [276, 150], 6, -1, 0.8, 1);
      column([278, 286], [304, 262], 7, -4, 0.94, 0);
      ellipse(208, 272, 82, 46, 0.04, 0.9, 0);
      column([152, 290], [124, 346], 20, -6, 0.9, 0);
      for (let j = -3; j <= 3; j++) for (let i = -6; i <= 6; i++) {
        const x = 208 + i * 13.5 + (j % 2 ? 6.7 : 0), y = 272 + j * 12.5;
        if (((x - 208) / 80) ** 2 + ((y - 272) / 44) ** 2 > 0.92) continue;
        knot(x, y, 6.2, (i + j * 2 + 60) % 3 === 0 ? 1 : 0);
      }
      for (let i = 0; i < 5; i++) for (let j = -1; j <= 1; j++) knot(154 - 6.6 * i + j * 11.4 * (1 - 0.06 * i), 292 + 12.6 * i + j * 5.9, 6.2, (i + j + 3) % 3 === 0 ? 1 : 0);
      // Near legs: one planted, one raised to hold the staff.
      column([244, 240], [252, 146], 7.5, -1.5, 0.96, 0);
      column([160, 244], [140, 204], 7.5, -1.5, 0.96, 0);
      column([140, 204], [162, 176], 5.5, -1, 0.96, 0);
      for (const [x, y] of [[158, 146], [276, 146], [252, 142], [164, 172]]) knot(x, y, 4.8, 2);
      // Head turned back along the staff.
      column([124, 378], [154, 396], 7, -5, 0.86, 1);
      ellipse(108, 362, 30, 19, -0.32, 0.98, 0);
      knot(106, 370, 3, 3);
      knot(82, 352, 2.8, 2);
      run([[84, 346], [96, 344]], 2.2, 0.4, false, 1);
      if (seed & 2048) bullion([96, 110], [304, 110], 3, 3);
    } },

  { name: 'Crossed Keys of the Kingdom', technique: 'satin wards, kanitel collars & tasselled cord',
    punch(s, seed) {
      const { samples, column, curvedSatin, bullion, chainStitch, knot } = s;
      const key = (sx, style) => {
        const B = [200 - sx * 84, 178], T = [200 + sx * 84, 446];
        const len = Math.hypot(T[0] - B[0], T[1] - B[1]), d = [(T[0] - B[0]) / len, (T[1] - B[1]) / len], n = [sx * d[1], -sx * d[0]];
        const P = (u, v = 0) => [B[0] + d[0] * u + n[0] * v, B[1] + d[1] * u + n[1] * v];
        // Quatrefoil bow.
        curvedSatin(samples(84, t => { const a = 2 * Math.PI * t; return [B[0] + 29 * Math.cos(a), B[1] + 29 * Math.sin(a)]; }), 6.5, 6.5, 0.96, style);
        for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.atan2(d[1], d[0]); knot(B[0] + 14 * Math.cos(a), B[1] + 14 * Math.sin(a), 5.5, i % 2 ? 0 : 2); }
        // Shaft, collars, wards.
        column(P(30), P(len), 6.5, 0, 0.97, style);
        bullion(P(44, -9), P(44, 9), 3.4, 3);
        bullion(P(58, -8), P(58, 8), 2.8, 3);
        column(P(len - 52, 4), P(len - 52, 44), 6, 0, 0.96, style);
        column(P(len - 12, 4), P(len - 12, 44), 6, 0, 0.96, style);
        column(P(len - 58, 40), P(len - 6, 40), 5.5, 0, 0.96, style);
        column(P(len - 32, 4), P(len - 32, 22), 4.5, 0, 0.96, style);
        knot(...P(len + 7), 5.5, 3);
      };
      key(-1, (seed & 2048) ? 2 : 1);
      key(1, 0);
      // Cord bound at the crossing, falling in two tassels.
      bullion([186, 298], [214, 326], 4, 3);
      bullion([214, 298], [186, 326], 4, 3);
      for (const sd of [-1, 1]) {
        chainStitch(samples(16, t => [200 + sd * (34 * Math.sin(Math.PI * 0.9 * t) + 8 * t), 300 - 150 * t]), 2.6, 0.9, 2);
        knot(200 + sd * 18, 144, 5.5, 3);
        column([200 + sd * 19, 138], [200 + sd * 22, 104], 3.5, 5, 0.94, 0);
      }
      // Cross above.
      column([200, 458], [200, 528], 5.5, 0, 0.97, 0);
      column([176, 500], [224, 500], 5.5, 0, 0.97, 0);
      knot(200, 500, 4.5, 3);
    } },

  { name: 'Censer (Kadilo)', technique: 'tatami bowl, tambur chains & split-stitch smoke',
    punch(s, seed) {
      const { move, run, samples, column, couchedBar, splitStitch, chainStitch, bullion, bullionRing, knot, tatami } = s;
      // Curling smoke, sewn first so the chains cross it.
      const wisp = (sd, P0, P1, c, r0, a0, turns, w) => {
        const p2 = [c[0] + r0 * Math.cos(a0), c[1] + r0 * Math.sin(a0)];
        const pts = samples(10, t => [(1 - t) * (1 - t) * P0[0] + 2 * t * (1 - t) * P1[0] + t * t * p2[0], (1 - t) * (1 - t) * P0[1] + 2 * t * (1 - t) * P1[1] + t * t * p2[1]]);
        const n = Math.ceil(turns * 16);
        for (let i = 1; i <= n; i++) { const t = i / n, a = a0 - 2 * Math.PI * turns * t, r = r0 * (1 - 0.86 * t); pts.push([c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)]); }
        const flip = pts.map(([x, y]) => [200 + sd * (x - 200), y]);
        chainStitch(flip, w, 0.82, 1);
        splitStitch(flip, 2.4, 0.95, 0);
      };
      for (const sd of [-1, 1]) {
        wisp(sd, [146, 300], [100, 312], [104, 392], 36, 3.84, 1.7, 3.4);
        wisp(sd, [128, 432], [104, 444], [124, 486], 24, 3.5, 1.5, 2.8);
      }
      // Foot, stem and bowl.
      column([158, 102], [242, 102], 5.5, 0, 0.88, 1);
      column([200, 150], [200, 108], 9, 24, 0.95, 0);
      column([200, 148], [200, 192], 7.5, 0, 0.96, 0);
      bullionRing(200, 168, 11, 3);
      tatami(188, 250, t => { const w = 64 * Math.sqrt(1 - (1 - t) * (1 - t) * 0.92); return [200 - w, 200 + w]; }, 0.95, 0);
      couchedBar([134, 254], [266, 254], 5.5, 0, 3, true);
      for (let i = -2; i <= 2; i++) knot(200 + i * 22, 222 - Math.abs(i) * 3, 4.2, i % 2 ? 2 : 3);
      // Pierced lid with its cross.
      tatami(262, 316, t => { const w = 58 * Math.sqrt(1 - t * t * 0.9); return [200 - w, 200 + w]; }, 0.93, 0);
      for (let i = -2; i <= 2; i++) run([[200 + i * 19, 272], [200 + i * 17, 296 - Math.abs(i) * 5]], 4.4, 0.28, false, 1);
      bullion([176, 318], [224, 318], 3, 3);
      column([200, 320], [200, 366], 4.8, 0, 0.97, 0);
      column([185, 348], [215, 348], 4.2, 0, 0.97, 0);
      // Three chains gathered at the hand-plate and ring.
      for (const sd of [-1, 1]) {
        const chain = t => [200 + sd * (10 + 54 * Math.pow(1 - t, 0.8)), 262 + 234 * t];
        chainStitch(samples(20, chain), 2.7, 0.9, 2);
        for (const t of [0.22, 0.46, 0.7]) knot(...chain(t), 4.6, 3);
      }
      chainStitch(samples(10, t => [200, 372 + 122 * t]), 2.5, 0.9, 2);
      column([176, 500], [224, 500], 5, 0, 0.96, 0);
      bullionRing(200, 522, 10, (seed & 2048) ? 3 : 2);
    } },

  { name: "Bishop's Mitre Crown", technique: 'tatami crown, or nue band, medallions & pearls',
    punch(s, seed) {
      const { move, samples, column, couchedBar, chainStitch, bullion, bullionRing, knot, tatami } = s;
      const y0 = 150, H = 232;
      const W = t => (90 + 62 * t) * Math.sqrt(Math.max(0, 1 - Math.pow(t, 2.6)));
      tatami(y0 + 36, y0 + 36 + H, t => [200 - W(t), 200 + W(t)], 0.92, 0);
      // Brow band of linen with pearls between gold edges.
      tatami(y0, y0 + 36, () => [110, 290], 0.7, 1);
      couchedBar([108, y0 + 2], [292, y0 + 2], 4.5, 0, 3, true);
      bullion([110, y0 + 36], [290, y0 + 36], 3.2, 3);
      for (let i = -5; i <= 5; i++) knot(200 + i * 16.5, y0 + 19, 5, 0);
      // Meridian ribs and a girdle of chain.
      for (const f of [-0.58, 0.58]) chainStitch(samples(22, t => [200 + f * W(t * 0.97), y0 + 38 + H * 0.97 * t]), 2.6, 0.9, 2);
      chainStitch(samples(18, t => [200 - 60 + 120 * t, y0 + 196 + 10 * Math.sin(Math.PI * t)]), 2.4, 0.9, 2);
      // Icon medallions: the cross before, pearled bosses at the temples and above.
      tatami(y0 + 82, y0 + 142, t => { const w = 30 * Math.sqrt(Math.max(0, 1 - (2 * t - 1) ** 2)); return [200 - w, 200 + w]; }, 0.42, 1);
      bullionRing(200, y0 + 112, 31, 3);
      column([200, y0 + 90], [200, y0 + 134], 5.5, 0, 0.98, 0);
      column([182, y0 + 118], [218, y0 + 118], 5.5, 0, 0.98, 0);
      for (const sd of [-1, 1]) {
        bullionRing(200 + sd * 86, y0 + 104, 13, 3);
        knot(200 + sd * 86, y0 + 104, 6, 0);
        for (const [dx, dy] of [[46, 62], [50, 160], [92, 162], [26, 226]]) knot(200 + sd * dx, y0 + dy, 4.6, 2);
      }
      bullionRing(200, y0 + 228, 12, 3);
      knot(200, y0 + 228, 5.5, 0);
      if (seed & 2048) for (const sd of [-1, 1]) bullionRing(200 + sd * 66, y0 + 196, 9, 3);
      // Orb and cross at the summit.
      bullionRing(200, y0 + H + 44, 9, 3);
      column([200, y0 + H + 52], [200, y0 + H + 112], 5.5, 0, 0.98, 0);
      column([178, y0 + H + 90], [222, y0 + H + 90], 5.5, 0, 0.98, 0);
      knot(200, y0 + H + 90, 4.2, 3);
    } },

  { name: 'Trikirion and Dikirion', technique: 'satin tapers, kanitel cups & flame gold',
    punch(s, seed) {
      const { run, samples, column, curvedSatin, bullion, bullionRing, knot, glory, zig } = s;
      const stick = (cx, offs) => {
        const spread = Math.max(...offs), top = 438;
        glory(cx, top + 26, 24, 50, 2);
        // Foot, shaft, knop and cradle.
        column([cx - 30, 100], [cx + 30, 100], 6, 0, 0.86, 1);
        column([cx, 126], [cx, 106], 6, 14, 0.95, 0);
        column([cx, 122], [cx, 262], 6, 0, 0.97, 0);
        bullionRing(cx, 196, 11, 3);
        curvedSatin(samples(Math.ceil(spread * 2.2), t => [cx + (2 * t - 1) * spread, 302 - 42 * Math.pow(Math.sin(Math.PI * t), 0.7)]), 5, 5, 0.95, 0);
        // Ribbon bow about the shaft.
        for (const k of [-1, 1]) {
          column([cx, 240], [cx + k * 28, 254], 2, 6, 0.9, 1);
          column([cx, 240], [cx + k * 15, 208], 3, 2, 0.9, 1);
        }
        knot(cx, 240, 5, 3);
        // Tapers leaning together, with flames.
        for (const o of offs) {
          const tx = cx + o * 0.32;
          column([cx + o, 304], [tx, top], 6, -1, 0.98, 0);
          bullion([cx + o - 10, 302], [cx + o + 10, 302], 3.6, 3);
          zig(16, (t, sd) => [tx + sd * 7.5 * Math.pow(Math.sin(Math.PI * Math.pow(1 - t, 0.6)), 0.9) + 2 * t * t * (o ? Math.sign(o) : 0), top + 6 + 32 * t], 0.98, (seed & 2048) ? 3 : 2);
          knot(tx, top + 15, 3, 0);
        }
      };
      stick(118, [-26, 26]);
      stick(280, [-36, 0, 36]);
      // A small cross and pearls between the two.
      column([200, 330], [200, 398], 5.5, 0, 0.97, 0);
      column([178, 372], [222, 372], 5.5, 0, 0.97, 0);
      knot(200, 372, 4.5, 3);
      for (const y of [300, 276, 254]) knot(200, y, 4.4 - (300 - y) * 0.02, y === 276 ? 3 : 0);
    } },

  { name: 'Gospel Book', technique: 'laid linen cover, kanitel bosses & or nue cross',
    punch(s, seed) {
      const { move, run, samples, column, couchedBar, splitStitch, chainStitch, bullion, bullionRing, knot } = s;
      const tatami = (y0, y1, f, silk = 0.94, style = 0) => {
        const rows = Math.ceil(Math.abs(y1 - y0) / 3.4);
        for (let i = 0; i <= rows; i++) {
          const y = y0 + (y1 - y0) * i / rows, [l, r] = f(i / rows);
          const row = [[l, y]];
          for (let x = l + 8 + (i % 3) * 10; x < r - 4; x += 30) row.push([x, y]);
          row.push([r, y]);
          if (i % 2) row.reverse();
          row.forEach((p, k) => move(p, k || i ? 3.6 : 0, silk, style));
        }
      };
      const L = 86, R = 304, B = 124, T = 476;
      // Page edges peeping below and to the right, then the board.
      for (const d of [5, 10]) run([[L + 8, B - d], [R + d, B - d], [R + d, T - 10]], 3.4, 0.8 - d * 0.02, false, 1);
      tatami(B, T, () => [L, R], 0.56, 1);
      column([L + 9, B + 9], [R - 9, B + 9], 8, 0, 0.96, 0);
      column([L + 9, T - 9], [R - 9, T - 9], 8, 0, 0.96, 0);
      column([L + 9, B + 9], [L + 9, T - 9], 8, 0, 0.96, 0);
      column([R - 9, B + 9], [R - 9, T - 9], 8, 0, 0.96, 0);
      bullion([L - 2, B + 4], [L - 2, T - 4], 4.2, 3);
      // Mandorla and jewelled cross.
      chainStitch(samples(40, t => { const a = 2 * Math.PI * t; return [195 + 62 * Math.cos(a), 300 + 104 * Math.sin(a)]; }), 2.8, 0.92, 2);
      column([195, 220], [195, 384], 10, 0, 0.98, 0);
      column([150, 322], [240, 322], 10, 0, 0.98, 0);
      couchedBar([195, 232], [195, 372], 3.6, 0, 3, true);
      couchedBar([160, 322], [230, 322], 3.2, 0, 3, false);
      for (const [x, y] of [[195, 392], [195, 212], [142, 322], [248, 322]]) knot(x, y, 5.2, 3);
      // Evangelist bosses in the corners, pearls along the borders.
      for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
        const x = 195 + sx * 70, y = 300 + sy * 134;
        bullionRing(x, y, 17, 3);
        knot(x, y, 8, 0);
        splitStitch(samples(8, t => [x - sx * (24 + 30 * t), y - sy * 24 * Math.sin(Math.PI * 0.5 * (1 - t)) + sy * 24]), 2.6, 0.9, 2);
      }
      for (let i = -3; i <= 3; i++) if (i) for (const x of [L + 9, R - 9]) knot(x, 300 + i * 36, 3.6, 2);
      // Two clasps.
      for (const y of [236, 364]) {
        column([R - 22, y], [R + 22, y], 7, 0, 0.97, 0);
        bullion([R + 8, y - 8], [R + 8, y + 8], 3, 3);
        knot(R + 26, y, 5.5, (seed & 2048) ? 3 : 2);
      }
    } },

  { name: 'Ladder of Divine Ascent', technique: 'satin rails, linen monks & gold of heaven',
    punch(s, seed) {
      const { run, samples, column, curvedSatin, chainStitch, bullion, bullionRing, knot } = s;
      const A = [112, 116], d = [0.4037, 0.9149], n = [-0.9149, 0.4037], len = 372;
      const P = (t, v = 0) => [A[0] + d[0] * len * t + n[0] * v, A[1] + d[1] * len * t + n[1] * v];
      // The earth below, the arc of heaven above.
      curvedSatin(samples(90, t => [58 + 210 * t, 92 + 14 * Math.sin(Math.PI * t)]), 6, 6, 0.85, 1);
      const sky = (r, a0, a1) => t => { const a = a0 + (a1 - a0) * t; return [338 + r * Math.cos(a), 538 + r * Math.sin(a)]; };
      curvedSatin(samples(70, sky(84, Math.PI * 1.0, Math.PI * 1.5)), 6, 6, 0.96, 0);
      chainStitch(samples(16, sky(68, Math.PI * 1.0, Math.PI * 1.5)), 2.8, 0.92, 2);
      curvedSatin(samples(46, sky(52, Math.PI * 1.0, Math.PI * 1.5)), 5, 5, 0.9, 1);
      bullionRing(318, 518, 12, 3);
      knot(318, 518, 5.5, 0);
      for (let i = 0; i < 5; i++) {
        const a = Math.PI * (1.08 + 0.085 * i), r1 = i % 2 ? 122 : 136;
        run([[338 + 94 * Math.cos(a), 538 + 94 * Math.sin(a)], [338 + r1 * Math.cos(a), 538 + r1 * Math.sin(a)]], 2.8, 0.9, true, (seed & 2048) ? 3 : 2);
      }
      // Rungs, then rails.
      for (let i = 0; i < 11; i++) column(P(0.05 + 0.09 * i, -26), P(0.05 + 0.09 * i, 26), 3.4, 0, 0.9, 1);
      for (const v of [-27, 27]) {
        column(P(0, v), P(1, v), 5.2, 0, 0.97, 0);
        knot(...P(1.02, v), 4.6, 3);
      }
      // Three monks climbing, the highest already haloed.
      [0.13, 0.4, 0.67].forEach((t, i) => {
        if (i === 2) bullionRing(...P(t + 0.135, 3), 11, 3);
        column(P(t, 1), P(t + 0.105, 3), 11.5, -5, 0.84, 1);
        column(P(t + 0.07, 8), P(t + 0.15, 22), 3, -0.5, 0.95, 0);
        column(P(t + 0.07, -4), P(t + 0.125, -22), 3, -0.5, 0.95, 0);
        knot(...P(t + 0.135, 3), 7, 0);
      });
      // One who looked back, falling.
      column([258, 232], [286, 190], 10, -4.5, 0.66, 1);
      column([270, 206], [300, 214], 2.6, 0, 0.8, 0);
      column([276, 198], [296, 176], 2.6, 0, 0.8, 0);
      knot(292, 180, 6.4, 0);
      // Stars over the wilderness.
      for (const [x, y, r] of [[92, 452, 9], [150, 510, 7], [70, 356, 6], [312, 318, 6], [300, 120, 7]]) {
        run([[x - r, y], [x + r, y]], 2.4, 0.9, false, 2);
        run([[x, y - r], [x, y + r]], 2.4, 0.9, false, 2);
        knot(x, y, 3, 0);
      }
    } },

  { name: 'Ship of the Church (Ark)', technique: 'tatami sail, satin hull & tambur waves',
    punch(s, seed) {
      const { move, run, samples, column, splitStitch, chainStitch, bullion, knot, tatami } = s;
      const rich = (seed & 2048) !== 0;
      // Waves.
      [[150, 138, 0], [128, 116, 1], [106, 90, 0]].forEach(([y, w, st], k) =>
        chainStitch(samples(22, t => [200 - w + 2 * w * t, y + 6 * Math.sin(t * Math.PI * 7 + k * 2)]), 3, 0.9, st));
      // Steering oar, mast, stays.
      column([312, 250], [340, 168], 3, 3, 0.86, 1);
      column([200, 232], [200, 512], 5.5, 0, 0.97, 0);
      for (const sd of [-1, 1]) run([[200, 500], [200 + sd * 124, 268]], 2.4, 0.86, true, 2);
      // Hull: rows widening from keel to sheer, lifted at stem and stern.
      const top = x => 232 + 44 * Math.pow(Math.abs((x - 200) / 130), 3);
      const bot = x => 232 - 58 * Math.pow(Math.max(0, 1 - ((x - 200) / 130) ** 2), 0.62);
      run(samples(119, (t, i) => { const x = 70 + 260 * t; return [x, i % 2 ? top(x) : bot(x)]; }), 3.7, 0.95, false, 0);
      for (const f of [0.36, 0.68]) splitStitch(samples(24, t => { const x = 78 + 244 * t; return [x, bot(x) + (top(x) - bot(x)) * f]; }), 2.4, 0.45, 1);
      chainStitch(samples(26, t => { const x = 72 + 256 * t; return [x, top(x) + 1]; }), 2.8, 0.92, rich ? 3 : 2);
      for (let i = -3; i <= 3; i++) knot(200 + i * 30, 214 + Math.abs(i) * 1.5, 4.4, 2);
      knot(68, 284, 6.5, 3);
      knot(332, 284, 6.5, 3);
      // Sail bellying from the yard, with the cross upon it.
      tatami(286, 448, t => { const w = 62 + 16 * Math.sin(Math.PI * t); return [200 - w, 200 + w]; }, 0.93, 0);
      for (const f of [-0.5, 0.5]) splitStitch(samples(10, t => [200 + f * (62 + 16 * Math.sin(Math.PI * t)), 290 + 154 * t]), 2.2, 0.5, 1);
      column([200, 318], [200, 418], 6, 0, 0.98, 3);
      column([166, 380], [234, 380], 6, 0, 0.98, 3);
      column([130, 452], [270, 452], 4.8, 0, 0.97, 0);
      bullion([188, 452], [212, 452], 4, 3);
      for (const sd of [-1, 1]) {
        knot(200 + sd * 74, 452, 4.2, 2);
        run([[200 + sd * 62, 286], [200 + sd * 96, 250]], 2.4, 0.86, true, 1);
      }
      // Pennant.
      column([204, 508], [246, 498], 6, -5, 0.95, rich ? 3 : 2);
      knot(200, 518, 4.6, 3);
    } },

  { name: 'Three-Domed Church', technique: 'tatami walls, onion domes & kanitel crosses',
    punch(s, seed) {
      const { move, samples, column, splitStitch, chainStitch, bullion, knot, tatami } = s;
      const rich = (seed & 2048) !== 0;
      const bulb = t => (t < 0.3 ? 0.56 + 0.44 * Math.sin(Math.PI * t / 0.6) : 0.035 + 0.965 * (0.5 + 0.5 * Math.cos(Math.PI * (t - 0.3) / 0.7)));
      const onion = (cx, y, R, H) => {
        tatami(y, y + H, t => [cx - R * bulb(t), cx + R * bulb(t)], 0.95, 0);
        for (const f of [-0.5, 0, 0.5]) splitStitch(samples(12, t => [cx + f * R * bulb(t * 0.96), y + H * 0.96 * t]), 2.4, 0.92, rich ? 3 : 2);
        bullion([cx - R * 0.62, y - 1], [cx + R * 0.62, y - 1], 3, 3);
      };
      const cross = (cx, y, k) => {
        column([cx, y], [cx, y + 76 * k], 4.2 * k, 0, 0.98, 0);
        column([cx - 9 * k, y + 62 * k], [cx + 9 * k, y + 62 * k], 3.2 * k, 0, 0.98, 0);
        column([cx - 20 * k, y + 46 * k], [cx + 20 * k, y + 46 * k], 3.8 * k, 0, 0.98, 0);
        column([cx - 12 * k, y + 27 * k], [cx + 12 * k, y + 17 * k], 3.2 * k, 0, 0.98, 0);
        knot(cx, y + 46 * k, 3.4 * k, 3);
      };
      // Ground, nave and tower.
      column([60, 96], [340, 96], 6.5, 0, 0.84, 1);
      tatami(104, 232, () => [72, 328], 0.9, 0);
      tatami(236, 322, () => [160, 240], 0.94, 0);
      column([64, 236], [158, 236], 5, 0, 0.97, 0);
      column([242, 236], [336, 236], 5, 0, 0.97, 0);
      column([152, 326], [248, 326], 5, 0, 0.97, 0);
      for (const cx of [106, 294]) for (let i = -1; i <= 1; i++) chainStitch(samples(6, t => { const a = Math.PI * t; return [cx + i * 30 + 14 * Math.cos(a), 214 + 14 * Math.sin(a)]; }), 2.2, 0.6, 1);
      // Door and windows, worked dark.
      column([200, 106], [200, 162], 15, 0, 0.26, 1);
      chainStitch(samples(16, t => { const a = Math.PI * t; return [200 + 21 * Math.cos(a), 150 + 34 * Math.sin(a) * (0.6 + 0.4 * Math.sin(a))]; }), 2.6, 0.95, 2);
      for (const x of [106, 294]) for (const dx of [-18, 18]) column([x + dx, 132], [x + dx, 182], 5.5, 0, 0.26, 1);
      for (const dx of [-18, 0, 18]) column([200 + dx, 252 + Math.abs(dx) * 0], [200 + dx, 300 - Math.abs(dx) * 0.5], 4.6, 0, 0.26, 1);
      knot(200, 196, 7, 2);
      // Drums, domes, crosses.
      column([200, 330], [200, 358], 17, 0, 0.9, 0);
      for (const dx of [-8, 8]) column([200 + dx, 336], [200 + dx, 352], 2.6, 0, 0.26, 1);
      onion(200, 362, 46, 92);
      cross(200, 448, 1);
      for (const cx of [106, 294]) {
        column([cx, 242], [cx, 270], 13, 0, 0.9, 0);
        column([cx, 248], [cx, 264], 2.6, 0, 0.26, 1);
        onion(cx, 274, 33, 66);
        cross(cx, 334, 0.8);
      }
    } },

  { name: 'Bell with Clapper', technique: 'tatami bronze, or nue lip & kanitel bands',
    punch(s, seed) {
      const { move, samples, column, couchedBar, chainStitch, bullion, bullionRing, knot, tatami } = s;
      const y0 = 184, H = 250;
      const W = t => (46 + 62 * Math.pow(1 - t, 2.3)) * (t > 0.8 ? Math.sqrt(1 - 0.8 * ((t - 0.8) / 0.2) ** 2) : 1);
      // Clapper and rope first, so the lip hangs over them.
      column([200, y0 + 20], [200, 138], 4.5, 2, 0.9, 1);
      bullionRing(200, 124, 11, 3);
      knot(200, 124, 8, 0);
      chainStitch(samples(8, t => [200 + 16 * t * t, 110 - 46 * t]), 2.4, 0.85, 1);
      // Headstock and crown loop.
      column([110, 494], [290, 494], 10, 0, 0.86, 1);
      for (const sd of [-1, 1]) bullion([200 + sd * 70, 482], [200 + sd * 70, 506], 4, 3);
      bullionRing(200, 462, 15, 3);
      // The bell.
      tatami(y0, y0 + H, t => [200 - W(t), 200 + W(t)], 0.94, 0);
      couchedBar([200 - W(0) + 2, y0 + 3], [200 + W(0) - 2, y0 + 3], 5.5, 0, 3, true);
      for (const t of [0.16, 0.2, 0.8]) bullion([200 - W(t) + 5, y0 + H * t], [200 + W(t) - 5, y0 + H * t], 2.6, 3);
      for (let i = -5; i <= 5; i++) knot(200 + i * 14, y0 + 0.1 * H, 3.4, 1);
      // Cast cross on the waist.
      const st = (seed & 2048) ? 3 : 2;
      column([200, y0 + 70], [200, y0 + 182], 5, 0, 0.96, st);
      column([188, y0 + 168], [212, y0 + 168], 3.4, 0, 0.96, st);
      column([176, y0 + 148], [224, y0 + 148], 4.4, 0, 0.96, st);
      column([186, y0 + 104], [214, y0 + 92], 3.8, 0, 0.96, st);
      // The peal.
      for (const sd of [-1, 1]) [[122, 0], [138, 1]].forEach(([r, k]) =>
        chainStitch(samples(8, t => { const a = -0.1 + 0.62 * t + k * 0.04; return [200 + sd * r * Math.cos(a), 196 + r * Math.sin(a) * 1.5]; }), 2.4, 0.88, k ? 1 : 2));
    } },

  { name: 'Star of Bethlehem', technique: 'tapered satin rays, or nue beam & kanitel',
    punch(s, seed) {
      const { run, column, couchedBar, bullion, bullionRing, knot } = s;
      const C = [200, 392];
      // Fine glory between the points.
      for (let i = 0; i < 16; i++) {
        const a = (i + 0.5) * Math.PI / 8, r1 = i % 2 ? 66 : 80;
        run([[C[0] + 30 * Math.cos(a), C[1] + 30 * Math.sin(a)], [C[0] + r1 * Math.cos(a), C[1] + r1 * Math.sin(a)]], 2.6, 0.86, false, 2);
      }
      // The long beam, with two lesser ones beside it.
      for (const sd of [-1, 1]) column(C, [200 + sd * 44, 150], 9, -8.4, 0.86, 1);
      column(C, [200, 84], 17, -16, 0.97, 0);
      couchedBar([200, 356], [200, 128], 3.6, -2.6, 3, true);
      // Eight points: four great, four small.
      for (let i = 0; i < 8; i++) {
        if (i === 6) continue;
        const a = i * Math.PI / 4, L = i % 2 ? 82 : 116;
        column(C, [C[0] + L * Math.cos(a), C[1] + L * Math.sin(a)], i % 2 ? 14 : 17, i % 2 ? -13.2 : -16.2, 0.97, 0);
        if (i % 2 === 0) bullion([C[0] + 26 * Math.cos(a), C[1] + 26 * Math.sin(a)], [C[0] + 84 * Math.cos(a), C[1] + 84 * Math.sin(a)], 2.2, 3);
        else knot(C[0] + (L + 8) * Math.cos(a), C[1] + (L + 8) * Math.sin(a), 3.6, 2);
      }
      bullionRing(200, 392, 24, 3);
      knot(200, 392, 9, (seed & 2048) ? 3 : 0);
      // Lesser stars of the night.
      for (const [x, y, r] of [[92, 250, 12], [308, 268, 10], [126, 142, 10], [282, 128, 12], [72, 500, 8], [328, 506, 8], [78, 366, 6], [322, 398, 6], [306, 196, 5], [100, 190, 5]]) {
        column([x - r, y], [x + r, y], 2.4, 0, 0.94, 0);
        column([x, y - r], [x, y + r], 2.4, 0, 0.94, 0);
        knot(x, y, r > 9 ? 3.6 : 2.8, 2);
      }
    } },

  { name: 'Wheat Sheaf and Grape Cluster', technique: 'satin grain, pearl-spiral grapes & tambur vine',
    punch(s, seed) {
      const { run, samples, column, curvedSatin, chainStitch, splitStitch, bullion, knot, zig, ellipse } = s;
      const pearl = (x, y, r, style = 0, silk = 0.96) => run(samples(Math.ceil(r * 2.1), t => {
        const a = Math.PI * r * 0.62 * t, rr = r * (1 - 0.9 * t);
        return [x + rr * Math.cos(a), y + rr * Math.sin(a)];
      }), 3.3, silk, false, style);
      const rich = (seed & 2048) !== 0;
      // The sheaf: five stalks bound at the waist.
      const K = [140, 232];
      for (const sd of [-1, 1]) curvedSatin(samples(40, t => [K[0] + sd * (6 + 50 * Math.sin(Math.PI * 0.5 * t)), 214 + 86 * t - 30 * t * t]), 4.5, 0.8, 0.82, 1);
      for (let i = -2; i <= 2; i++) {
        const E = [K[0] + i * 20, 352 - Math.abs(i) * 10];
        const L = Math.hypot(E[0] - K[0], E[1] - K[1]), d = [(E[0] - K[0]) / L, (E[1] - K[1]) / L], n = [-d[1], d[0]];
        const foot = [K[0] + i * 19, 98 + Math.abs(i) * 5];
        splitStitch(samples(9, t => [foot[0] + (K[0] - foot[0]) * t, foot[1] + (K[1] - foot[1]) * t]).concat(samples(8, t => [K[0] + (E[0] - K[0]) * t, K[1] + (E[1] - K[1]) * t]).slice(1)), 4.4, 0.93, i % 2 ? 1 : 0);
        const st = i === 0 ? (rich ? 3 : 2) : 0;
        for (let g = 0; g < 7; g++) for (const k of [-1, 1]) {
          const u = 6 + g * 12.5, a = Math.atan2(d[1], d[0]) + k * 0.5;
          ellipse(E[0] + d[0] * u + n[0] * k * 6.5, E[1] + d[1] * u + n[1] * k * 6.5, 9.5, 4.4, a, 0.96, st);
        }
        ellipse(E[0] + d[0] * 94, E[1] + d[1] * 94, 9, 4, Math.atan2(d[1], d[0]), 0.96, st);
        for (const k of [-1, 0, 1]) run([[E[0] + d[0] * 100, E[1] + d[1] * 100], [E[0] + d[0] * 116 + n[0] * k * 7, E[1] + d[1] * 116 + n[1] * k * 7]], 2, 0.85, false, 2);
      }
      bullion([120, 232], [160, 232], 4.4, 3);
      for (const sd of [-1, 1]) column([K[0], 230], [K[0] + sd * 24, 204], 2.5, 3, 0.94, 0);
      // The vine: branch, leaf, tendril.
      curvedSatin(samples(50, t => [222 + 118 * t, 506 - 16 * t + 7 * Math.sin(t * 7)]), 4, 3, 0.86, 1);
      column([280, 496], [280, 440], 3, 0, 0.9, 1);
      for (const [a, l] of [[-0.15, 30], [-0.95, 26], [0.6, 24]]) ellipse(302 + l * 0.6 * Math.cos(a), 468 + l * 0.6 * Math.sin(a), l * 0.62, 9.5, a, 0.94, 0);
      for (const a of [-0.15, -0.95, 0.6]) splitStitch([[296, 468], [296 + 34 * Math.cos(a), 468 + 34 * Math.sin(a)]], 2.2, 0.5, 1);
      chainStitch(samples(22, t => { const a = 5.5 * t * Math.PI, r = 19 * (1 - 0.8 * t); return [244 + r * Math.cos(a + 0.6), 462 + r * Math.sin(a + 0.6)]; }), 2.2, 0.9, 2);
      // The cluster.
      [3, 4, 5, 4, 4, 3, 3, 2, 2, 1].forEach((count, row) => {
        for (let i = 0; i < count; i++) {
          const x = 280 + (i - (count - 1) / 2) * 25 + (row % 3 - 1) * 2, y = 418 - row * 21.5;
          pearl(x, y, 12.5, (row * 3 + i) % 5 === 2 ? 1 : 0, 0.97);
          if ((row + i) % 2) knot(x - 3, y + 3, 2.6, (row + i) % 4 === 1 ? 3 : 2);
        }
      });
    } },

  { name: 'Pomegranate', technique: 'tatami fruit, seeded pearls & satin leaves',
    punch(s, seed) {
      const { move, run, samples, column, chainStitch, splitStitch, knot, zig, tatami } = s;
      const leaf = (a, b, w, style) => {
        const L = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
        zig(Math.ceil(L / 2.2), (t, sd) => { const v = sd * w * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.8)), 0.8); return [a[0] + d[0] * L * t - d[1] * v, a[1] + d[1] * L * t + d[0] * v]; }, 0.94, style);
        splitStitch(samples(Math.ceil(L / 14), t => [a[0] + d[0] * L * t, a[1] + d[1] * L * t]), 2.2, 0.5, 1);
      };
      const cy = 312, R = 102;
      // Stem, leaves and buds.
      column([200, cy - R + 4], [200, 96], 5, 0, 0.9, 1);
      leaf([200, 176], [104, 196], 17, 0);
      leaf([200, 176], [296, 196], 17, 0);
      leaf([200, 134], [128, 100], 13, 1);
      leaf([200, 134], [272, 100], 13, 1);
      for (const sd of [-1, 1]) {
        chainStitch(samples(10, t => [200 + sd * (20 + 60 * t), 152 - 16 * Math.sin(Math.PI * t) - 6 * t]), 2.2, 0.88, 2);
        knot(200 + sd * 84, 146, 6, 3);
      }
      // Crown of the calyx behind the fruit.
      for (let i = -2; i <= 2; i++) {
        column([200 + i * 9, cy + R - 10], [200 + i * 21, cy + R + 44 - Math.abs(i) * 7], 7, -5.5, 0.96, 0);
        knot(200 + i * 22, cy + R + 50 - Math.abs(i) * 7, 3.8, 3);
      }
      // The fruit.
      tatami(cy - R, cy + R, t => { const w = 1.03 * R * Math.sqrt(Math.max(0, 1 - (2 * t - 1) ** 2)); return [200 - w, 200 + w]; }, 0.95, 0);
      for (const f of [-0.72, 0.72]) splitStitch(samples(14, t => { const v = 2 * t - 1; return [200 + f * R * Math.sqrt(1 - v * v * 0.8), cy + v * R * 0.8]; }), 2.4, 0.5, 1);
      // The rent in its side, full of seed.
      const lens = v => 36 * Math.pow(Math.max(0, 1 - v * v), 0.75);
      tatami(cy - 70, cy + 70, t => [200 - lens(2 * t - 1), 200 + lens(2 * t - 1)], 0.3, 1);
      for (let j = -5; j <= 5; j++) for (let i = -3; i <= 3; i++) {
        const x = 200 + i * 11.5 + (j % 2 ? 5.7 : 0), y = cy + j * 11;
        if (Math.abs(x - 200) > lens((y - cy) / 70) - 5) continue;
        knot(x, y, 5.2, (i * 7 + j * 3 + 40) % 3 === 0 ? ((seed & 2048) ? 3 : 2) : ((i + j + 20) % 2 ? 0 : 3));
      }
      for (const sd of [-1, 1]) chainStitch(samples(18, t => [200 + sd * (lens(2 * t - 1) + 2), cy - 70 + 140 * t]), 2.4, 0.95, 0);
      knot(200, cy + R - 2, 6, 2);
    } },

  { name: 'Peacock', technique: 'long-and-short train, kanitel eyes & satin breast',
    punch(s, seed) {
      const { run, samples, column, longShortRibbon, splitStitch, chainStitch, bullionRing, knot, zig, ellipse } = s;
      const F = [200, 214];
      const reach = a => 1 / Math.sqrt((Math.cos(a) / 140) ** 2 + (Math.sin(a) / 266) ** 2);
      // The train: thirteen long plumes, each with its eye.
      for (let i = 0; i < 13; i++) {
        const a = Math.PI * (0.03 + 0.94 * i / 12), L = reach(a) - 10, bow = (i - 6) * 0.012;
        const pts = samples(26, t => { const r = 34 + (L - 44) * t, b = a - bow * t * t * 6; return [F[0] + r * Math.cos(b), F[1] + r * Math.sin(b)]; });
        longShortRibbon(pts, 2.4, 5.2, 3, i % 2 ? 1 : 0);
        const tip = pts[pts.length - 1], e = [tip[0] + 9 * Math.cos(a), tip[1] + 9 * Math.sin(a)];
        ellipse(e[0], e[1], 13, 11, a, 0.96, 0);
        bullionRing(e[0], e[1], 8, i % 2 || (seed & 2048) ? 3 : 2);
        knot(e[0], e[1], 3.6, 0);
      }
      // The shorter plumes between them.
      for (let i = 0; i < 12; i++) {
        const a = Math.PI * (0.03 + 0.94 * (i + 0.5) / 12), L = reach(a) * 0.6;
        splitStitch(samples(8, t => [F[0] + (36 + (L - 36) * t) * Math.cos(a), F[1] + (36 + (L - 36) * t) * Math.sin(a)]), 2.6, 0.86, 1);
        knot(F[0] + (L + 5) * Math.cos(a), F[1] + (L + 5) * Math.sin(a), 6.4, 0);
        knot(F[0] + (L + 5) * Math.cos(a), F[1] + (L + 5) * Math.sin(a), 3, 2);
      }
      // Ground, legs, body, neck and crested head.
      column([146, 104], [254, 104], 6, 0, 0.85, 1);
      for (const sd of [-1, 1]) {
        column([200 + sd * 12, 172], [200 + sd * 15, 112], 3, 0, 0.92, 2);
        for (const k of [-1, 0, 1]) run([[200 + sd * 15, 114], [200 + sd * 15 + k * 11, 108 - Math.abs(k) * -2]], 2.4, 0.9, false, 2);
      }
      ellipse(200, 222, 58, 31, Math.PI / 2, 0.97, 0);
      for (let j = 0; j < 4; j++) for (let i = -1; i <= 1; i++) {
        const x = 200 + i * 17 + (j % 2 ? 8.5 : 0), y = 196 + j * 15;
        if (Math.abs(x - 200) > 24) continue;
        splitStitch(samples(4, t => { const b = Math.PI * (1.1 + 0.8 * t); return [x + 8 * Math.cos(b), y + 8 * Math.sin(b)]; }), 2.2, 0.5, 1);
      }
      column([200, 266], [200, 338], 13, -5, 0.97, 0);
      for (let i = -2; i <= 2; i++) {
        run([[200, 352], [200 + i * 10, 384 - Math.abs(i) * 4]], 2.2, 0.9, false, 2);
        knot(200 + i * 10.5, 388 - Math.abs(i) * 4, 3.4, 3);
      }
      ellipse(200, 346, 13, 11.5, 0, 0.98, 0);
      column([200, 344], [200, 328], 3.6, -3, 0.95, 3);
      for (const sd of [-1, 1]) knot(200 + sd * 6, 349, 2.2, 3);
      chainStitch(samples(8, t => [188 + 24 * t, 280 - 5 * Math.sin(Math.PI * t)]), 2.2, 0.9, 2);
    } },

  { name: 'Phoenix Rising from Flames', technique: 'feathered glad wings, flame satin & nimbus',
    punch(s, seed) {
      const { run, samples, column, curvedSatin, longShortRibbon, splitStitch, bullion, bullionRing, knot } = s;
      const rich = (seed & 2048) !== 0;
      // Wings lifted: seven close-laid feathers a side under a satin shoulder.
      for (const sd of [-1, 1]) {
        for (let f = 0; f < 7; f++) {
          const u = f / 6, a = 0.22 + u * 1.0, L = 122 + 20 * Math.sin(Math.PI * u) - 14 * u;
          const pts = samples(27, t => {
            const b = a + 0.2 * t * t;
            return [200 + sd * (22 + t * L * Math.cos(b)), 312 + t * L * Math.sin(b)];
          });
          longShortRibbon(pts, 3.4, 5.4, 3, f === 3 ? 2 : (f % 2 ? 1 : 0));
        }
        curvedSatin(samples(40, t => { const a = 0.2 + 1.05 * t; return [200 + sd * (20 + 50 * Math.cos(a)), 310 + 50 * Math.sin(a)]; }), 6, 6, 0.96, 0);
        splitStitch(samples(8, t => { const a = 0.2 + 1.05 * t; return [200 + sd * (20 + 58 * Math.cos(a)), 310 + 58 * Math.sin(a)]; }), 2.8, 0.95, 3);
      }
      // Body sinking to a point in the pyre, neck and nimbed head.
      for (const sd of [-1, 1]) column([200 + sd * 8, 262], [200 + sd * 30, 168], 6, -4, 0.9, 1);
      column([200, 186], [200, 338], 3, 14, 0.97, 0);
      for (let j = 0; j < 4; j++) splitStitch(samples(4, t => [200 - 14 + 28 * t + j, 262 + j * 18 - 7 * Math.sin(Math.PI * t)]), 2.2, 0.5, 1);
      bullionRing(196, 420, 28, 3);
      curvedSatin(samples(40, t => [200 + 10 * Math.sin(Math.PI * t) - 4 * t, 332 + 80 * t]), 10, 7, 0.97, 0);
      for (let i = 0; i < 3; i++) {
        column([200, 426], [212 + i * 13, 458 - i * 10], 2.2, 1.6, 0.95, 0);
        knot(213 + i * 14, 463 - i * 10, 3.6, 3);
      }
      run(samples(24, t => { const a = 7 * Math.PI * t, r = 12 * (1 - 0.9 * t); return [196 + r * Math.cos(a), 420 + r * Math.sin(a)]; }), 3.4, 0.98, false, 0);
      column([188, 424], [158, 410], 6.5, -5.6, 0.96, 3);
      knot(194, 425, 2.6, 3);
      // Pyre of sticks and the tongues of flame rising about the bird.
      column([88, 92], [312, 92], 6.5, 0, 0.84, 1);
      column([100, 110], [250, 88], 4, 0, 0.8, 1);
      column([300, 110], [150, 88], 4, 0, 0.8, 1);
      for (let i = 0; i < 9; i++) {
        const bx = 92 + i * 27, u = Math.abs(i - 4) / 4;
        const h = 150 - 44 * u + (i % 2 ? -34 : 0), sw = (i % 2 ? -1 : 1);
        const tongue = k => samples(Math.ceil(h * k / 2.9), t => [bx + (i - 4) * 2.5 * t + sw * 12 * k * Math.sin(t * 4.2) * t, 96 + h * k * t]);
        curvedSatin(tongue(1), 12.5, 0.8, 0.95, i % 2 ? 1 : 0);
        if (i % 2 === 0) splitStitch(tongue(0.55).filter((_, k) => k % 3 === 0), 3.4, 0.96, rich ? 3 : 2);
      }
    } },

  { name: 'Hand of God Blessing', technique: 'satin hand, braided clipeus & gold rays',
    punch(s, seed) {
      const { run, samples, column, couchedBar, splitStitch, braidRing, bullionRing, knot, zig } = s;
      const C = [200, 306];
      // Rays streaming from the clipeus, longest above and below.
      const reach = a => 1 / Math.sqrt((Math.cos(a) / 150) ** 2 + (Math.sin(a) / 238) ** 2);
      for (let i = 0; i < 36; i++) {
        const a = (i + 0.5) * Math.PI / 18, r1 = reach(a) * (i % 2 ? 0.9 : 1);
        const p = r => [C[0] + r * Math.cos(a), C[1] + r * Math.sin(a)];
        if (i % 2) run([p(130), p(r1)], 2.8, 0.9, true, (seed & 2048) ? 3 : 2);
        else column(p(128), p(r1), 4.6, -3.8, 0.95, 0);
      }
      braidRing(200, 306, 116, 2);
      bullionRing(200, 306, 102, 3);
      // Sleeve and cuff rising from below.
      column([196, 206], [196, 240], 36, -6, 0.78, 1);
      couchedBar([162, 244], [230, 244], 6, 0, 3, true);
      // Palm, then the two folded fingers lying on it.
      zig(40, (t, sd) => [197 + sd * (33 + 9 * Math.sin(Math.PI * t * 0.9)) + 3 * t, 250 + 76 * t], 0.93, 0);
      column([176, 322], [170, 346], 8, 0, 0.97, 0);
      column([170, 346], [178, 318], 7.2, -1, 0.88, 0);
      column([158, 314], [150, 334], 7, 0, 0.97, 0);
      column([150, 334], [160, 310], 6.4, -1, 0.88, 0);
      // Index and middle raised together.
      column([196, 324], [192, 416], 8.6, -1.4, 0.98, 0);
      column([216, 322], [222, 404], 8.4, -1.4, 0.98, 0);
      // Thumb laid across to the folded fingers.
      column([240, 268], [238, 296], 10, -1, 0.97, 0);
      column([240, 292], [184, 306], 8.4, -2, 0.98, 0);
      // Creases and nails.
      splitStitch(samples(6, t => [174 + 50 * t, 276 - 10 * Math.sin(Math.PI * t)]), 2.2, 0.45, 1);
      for (const [x, y] of [[192, 410], [222, 398], [188, 306]]) knot(x, y, 2.8, 1);
      // Four pearls at the quarters of the ring.
      for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4; knot(200 + 116 * Math.cos(a), 306 + 116 * Math.sin(a), 6, 0); }
    } },

  { name: 'Sun and Moon of the Crucifixion', technique: 'satin cross, rayed kanitel sun & crescent',
    punch(s, seed) {
      const { run, samples, column, curvedSatin, couchedBar, splitStitch, bullionRing, knot } = s;
      const rich = (seed & 2048) !== 0;
      // Golgotha and the three-barred cross.
      curvedSatin(samples(90, t => [96 + 208 * t, 100 + 30 * Math.sin(Math.PI * t)]), 7, 7, 0.86, 1);
      column([150, 96], [250, 96], 6, 0, 0.8, 1);
      column([200, 122], [200, 508], 9.5, 0, 0.98, 0);
      column([98, 350], [302, 350], 9, 0, 0.98, 0);
      column([166, 430], [234, 430], 6.5, 0, 0.96, 0);
      column([164, 238], [236, 206], 7, 0, 0.96, 0);
      couchedBar([200, 144], [200, 410], 3.2, 0, 3, true);
      for (const [x, y] of [[200, 514], [92, 350], [308, 350]]) knot(x, y, 5, 3);
      // Sun.
      const S = [100, 444];
      for (let i = 0; i < 16; i++) {
        const a = i * Math.PI / 8, p = r => [S[0] + r * Math.cos(a), S[1] + r * Math.sin(a)];
        if (i % 2) column(p(28), p(42), 3.4, -2.6, 0.92, rich ? 3 : 2);
        else column(p(28), p(52), 5, -4.4, 0.96, 0);
      }
      run(samples(40, t => { const a = 9 * Math.PI * t, r = 21 * (1 - 0.9 * t); return [S[0] + r * Math.cos(a), S[1] + r * Math.sin(a)]; }), 3.4, 0.97, false, 0);
      bullionRing(S[0], S[1], 23, 3);
      for (const sd of [-1, 1]) knot(S[0] + sd * 7, S[1] + 5, 2.4, 2);
      splitStitch(samples(5, t => [S[0] - 7 + 14 * t, S[1] - 7 - 3 * Math.sin(Math.PI * t)]), 2, 0.5, 1);
      // Moon: a crescent with her horns turned from the cross.
      const M = [296, 444], rot = 0.5;
      const turn = (x, y) => [M[0] + x * Math.cos(rot) - y * Math.sin(rot), M[1] + x * Math.sin(rot) + y * Math.cos(rot)];
      const a0 = 0.89, b0 = 1.27;
      run(samples(96, (t, i) => {
        const a = a0 + (2 * Math.PI - 2 * a0) * t, b = b0 + (2 * Math.PI - 2 * b0) * t;
        return i % 2 ? turn(40 * Math.cos(a), 40 * Math.sin(a)) : turn(16 + 33 * Math.cos(b), 33 * Math.sin(b));
      }), 3.7, 0.96, false, 0);
      splitStitch(samples(16, t => { const b = b0 + (2 * Math.PI - 2 * b0) * t; return turn(16 + 34 * Math.cos(b), 34 * Math.sin(b)); }), 2.6, 0.92, rich ? 3 : 2);
      knot(...turn(20, 0), 4.2, 2);
      // Darkened stars beneath the arms.
      for (const [x, y, r] of [[122, 276, 11], [278, 276, 11], [92, 196, 8], [308, 196, 8], [142, 176, 5], [258, 176, 5]]) {
        column([x - r, y], [x + r, y], 2.4, 0, 0.94, 0);
        column([x, y - r], [x, y + r], 2.4, 0, 0.94, 0);
        knot(x, y, r > 9 ? 3.4 : 2.6, 2);
      }
    } },

  { name: 'Rooster of St Peter', technique: 'sickle glad tail, satin breast & gold comb',
    punch(s, seed) {
      // Everything is drawn a little right of the hoop's middle, then shifted.
      const ox = -22, sh = p => [p[0] + ox, p[1]], samples = s.samples;
      const run = (path, ...r) => s.run(path.map(sh), ...r);
      const column = (a, b, ...r) => s.column(sh(a), sh(b), ...r);
      const longShortRibbon = (pts, ...r) => s.longShortRibbon(pts.map(sh), ...r);
      const splitStitch = (pts, ...r) => s.splitStitch(pts.map(sh), ...r);
      const bullion = (a, b, ...r) => s.bullion(sh(a), sh(b), ...r);
      const knot = (x, y, ...r) => s.knot(x + ox, y, ...r);
      const zig = (n, f, silk = 0.96, style = 0) => run(samples(n, (t, i) => f(t, i % 2 ? 1 : -1)), 3.7, silk, false, style);
      const oval = (cx, cy, rx, ry, rot = 0, silk = 0.96, style = 0) => {
        const c = Math.cos(rot), d = Math.sin(rot);
        zig(Math.max(4, Math.ceil(rx / 1.1)), (t, sd) => {
          const u = 2 * t - 1, v = sd * ry * Math.sqrt(Math.max(0, 1 - u * u));
          return [cx + rx * u * c - v * d, cy + rx * u * d + v * c];
        }, silk, style);
      };
      const oy = 34, rich = (seed & 2048) !== 0;
      // The pillar of the denial.
      column([150, 92], [250, 92], 7, 0, 0.84, 1);
      column([200, 100], [200, 226], 15, 0, 0.92, 0);
      for (const dx of [-6, 6]) splitStitch(samples(8, t => [200 + dx, 106 + 112 * t]), 2.2, 0.5, 1);
      column([160, 232], [240, 232], 7.5, 0, 0.97, 0);
      bullion([166, 222], [234, 222], 3, 3);
      // Sickle tail.
      for (let k = 0; k < 6; k++) {
        const P0 = [238, 318 + oy], P1 = [262 + 13 * k, 492 + oy - 26 * k], P2 = [342 - 7 * k, 322 + oy - 27 * k];
        const pts = samples(34, t => [(1 - t) * (1 - t) * P0[0] + 2 * t * (1 - t) * P1[0] + t * t * P2[0], (1 - t) * (1 - t) * P0[1] + 2 * t * (1 - t) * P1[1] + t * t * P2[1]]);
        longShortRibbon(pts, 5, 3.2, 4, k === 2 ? 2 : (k % 2 ? 1 : 0));
      }
      // Legs and feet on the capital.
      for (const x of [184, 214]) {
        column([x, 266 + oy], [x - 2, 208 + oy], 4, 0, 0.94, 2);
        for (const [dx, dy] of [[-17, -2], [-9, -6], [13, -3]]) run([[x - 2, 210 + oy], [x - 2 + dx, 206 + oy + dy + 3]], 2.6, 0.9, false, 2);
      }
      // Body, thigh, neck.
      oval(194, 300 + oy, 58, 42, -0.18, 0.95, 0);
      oval(196, 268 + oy, 20, 15, 1.3, 0.9, 1);
      column([166, 316 + oy], [142, 398 + oy], 24, -11, 0.97, 0);
      // Wing coverts and hackles.
      for (let k = 0; k < 4; k++) {
        const pts = samples(20, t => [168 + 78 * t, 318 + oy - k * 12 - 16 * t - 10 * Math.sin(Math.PI * t) * (k ? 1 : 0.4)]);
        longShortRibbon(pts, 5, 3, 3, k === 1 ? 2 : 1);
      }
      for (let k = 0; k < 3; k++) {
        const pts = samples(18, t => [146 + (18 + 16 * k) * t * t, 396 + oy - (74 + 6 * k) * t]);
        longShortRibbon(pts, 3.2, 4.4, 3, k === 1 ? 0 : 1);
      }
      // Comb, head, wattle, beak, eye.
      for (const [x, y, r] of [[127, 424, 6.5], [137, 431, 7.5], [149, 431, 7.5], [159, 424, 6.5]]) knot(x, y + oy, r, rich ? 3 : 2);
      oval(140, 408 + oy, 16, 13.5, 0, 0.98, 0);
      oval(133, 386 + oy, 10, 6, Math.PI / 2, 0.95, 2);
      column([128, 410 + oy], [102, 402 + oy], 5.5, -4.6, 0.96, 3);
      knot(137, 412 + oy, 2.6, 3);
    } },

  { name: 'Scales of the Archangel', technique: 'satin sword-beam, tambur chains & glad wings',
    punch(s, seed) {
      const { move, samples, column, curvedSatin, longShortRibbon, chainStitch, bullion, bullionRing, knot, tatami } = s;
      // Wings spread above the beam.
      for (const sd of [-1, 1]) for (let f = 0; f < 6; f++) {
        const u = f / 5, a = 0.2 + u * 0.8, L = 112 - 30 * u;
        const pts = samples(24, t => [200 + sd * (12 + t * L * Math.cos(a + 0.2 * t)), 462 + t * L * Math.sin(a + 0.2 * t)]);
        longShortRibbon(pts, 3, 5, 3, f === 1 ? 2 : (f % 2 ? 1 : 0));
      }
      // Stepped foot and the sword that is the standard.
      column([138, 98], [262, 98], 8, 0, 0.85, 1);
      column([162, 118], [238, 118], 7, 0, 0.94, 0);
      column([200, 400], [200, 126], 10, -6, 0.97, 0);
      bullion([200, 386], [200, 170], 2.4, 3);
      column([172, 404], [228, 404], 5, 0, 0.97, 0);
      bullion([200, 410], [200, 436], 4.4, 3);
      // Beam.
      const beam = t => [94 + 212 * t, 440 + 12 * Math.sin(Math.PI * t)];
      curvedSatin(samples(96, beam), 5.5, 5.5, 0.97, 0);
      bullionRing(200, 454, 13, 3);
      knot(200, 454, 5.5, 0);
      column([200, 468], [200, 500], 5, -4, 0.96, 0);
      // Pans on their chains.
      for (const sd of [-1, 1]) {
        const x = 200 + sd * 106;
        knot(x, 440, 5.5, 3);
        for (const dx of [-40, 0, 40]) chainStitch(samples(dx ? 13 : 12, t => [x + dx * t, 434 - 166 * t]), 2.3, 0.9, 2);
        tatami(226, 266, t => { const w = 44 * Math.sqrt(Math.max(0, 1 - (1 - t) ** 2)); return [x - w, x + w]; }, 0.95, 0);
        column([x - 46, 268], [x + 46, 268], 3.6, 0, 0.98, 0);
        bullion([x - 30, 252], [x + 30, 252], 2.6, (seed & 2048) ? 3 : 2);
        knot(x, 220, 4.6, 3);
        for (const dx of [-12, 0, 12]) knot(x + dx, 278 + (dx ? 0 : 7), 5, sd < 0 ? 0 : 1);
      }
    } },

  { name: "Martyr's Palm and Sword", technique: 'satin frond, or nue blade & kanitel hilt',
    punch(s, seed) {
      const { samples, column, curvedSatin, couchedBar, chainStitch, bullion, bullionRing, knot } = s;
      // Sword, point down.
      const H = [106, 478], d = [0.455, -0.8905], n = [0.8905, 0.455];
      const Q = (u, v = 0) => [H[0] + d[0] * u + n[0] * v, H[1] + d[1] * u + n[1] * v];
      column(Q(62), Q(408), 11, -9, 0.97, 0);
      couchedBar(Q(76), Q(300), 2.8, -1.2, 3, true);
      column(Q(54, -46), Q(54, 46), 5.2, 0, 0.97, 0);
      knot(...Q(54, -50), 5, 3);
      knot(...Q(54, 50), 5, 3);
      bullion(Q(12), Q(48), 4.6, 3);
      bullionRing(H[0], H[1], 10, 3);
      knot(H[0], H[1], 5, 0);
      // Palm frond crossing it.
      const P0 = [110, 104], P1 = [246, 246], P2 = [294, 486];
      const bez = t => [(1 - t) * (1 - t) * P0[0] + 2 * t * (1 - t) * P1[0] + t * t * P2[0], (1 - t) * (1 - t) * P0[1] + 2 * t * (1 - t) * P1[1] + t * t * P2[1]];
      for (let i = 0; i < 17; i++) {
        const t = 0.16 + 0.82 * i / 16, p = bez(t), q = bez(t + 0.01);
        const a = Math.atan2(q[1] - p[1], q[0] - p[0]), L = 26 + 34 * Math.sin(Math.PI * (0.12 + 0.8 * i / 16));
        for (const k of [-1, 1]) {
          const b = a + k * (1.0 - 0.5 * i / 16);
          column(p, [p[0] + L * Math.cos(b), p[1] + L * Math.sin(b)], 4.4, -3.7, 0.95, (i + (k > 0 ? 1 : 0)) % 4 === 0 ? 1 : 0);
        }
      }
      curvedSatin(samples(180, t => bez(t)), 4.2, 1.6, 0.9, 1);
      column(bez(0.99), [300, 524], 3.6, -3, 0.95, 0);
      // Ribbon at the crossing.
      bullion([186, 288], [214, 316], 4.2, 3);
      for (const sd of [-1, 1]) {
        chainStitch(samples(10, t => [200 + sd * (10 + 34 * t), 296 - 54 * t - sd * 14 * Math.sin(Math.PI * t)]), 2.6, 0.9, 2);
        knot(200 + sd * 46, 240, 4.4, 3);
      }
      // The martyr's crown above, a cross below.
      couchedBar([170, 470], [230, 470], 5.5, 0, 3, true);
      for (let i = -2; i <= 2; i++) {
        column([200 + i * 13, 476], [200 + i * 15, 504 - Math.abs(i % 2) * 8], 4.4, -3.4, 0.96, 0);
        knot(200 + i * 15, 510 - Math.abs(i % 2) * 8, 3.6, i % 2 ? 0 : ((seed & 2048) ? 3 : 2));
      }
      column([200, 104], [200, 168], 5.5, 0, 0.97, 0);
      column([178, 142], [222, 142], 5.5, 0, 0.97, 0);
      knot(200, 142, 4.4, 3);
    } },

  { name: 'Hanging Lampada', technique: 'tatami bowl, volute lugs, tambur chains & flame',
    punch(s, seed) {
      const { move, run, samples, column, curvedSatin, couchedBar, chainStitch, bullion, bullionRing, knot, glory, tatami } = s;
      const rich = (seed & 2048) !== 0;
      glory(200, 380, 22, 52, 2);
      // Canopy and ring.
      bullionRing(200, 528, 8, 3);
      column([200, 518], [200, 500], 4, 12, 0.95, 0);
      column([178, 496], [222, 496], 4, 0, 0.9, 1);
      // Chains: two to the lugs, one down the middle to the glass.
      for (const sd of [-1, 1]) {
        const chain = t => [200 + sd * (14 + 74 * Math.pow(t, 0.85)), 492 - 156 * t];
        chainStitch(samples(16, chain), 2.7, 0.9, 2);
        for (const t of [0.3, 0.62]) { bullionRing(...chain(t), 5.5, 3); knot(...chain(t), 3, 0); }
        curvedSatin(samples(44, t => { const a = sd * (0.2 + 5.2 * t); return [200 + sd * 88 - sd * 15 * Math.cos(a), 318 - 15 * Math.sin(a)]; }), 4.6, 4.6, 0.95, 0);
        run([[200 + sd * 96, 300], [200 + sd * 96, 272]], 2.6, 0.9, true, 2);
        knot(200 + sd * 96, 264, 5.5, 3);
      }
      chainStitch(samples(7, t => [200, 492 - 76 * t]), 2.4, 0.86, 2);
      // Glass and flame.
      tatami(322, 356, t => [200 - 20 - 5 * t, 200 + 20 + 5 * t], 0.5, 1);
      column([172, 358], [228, 358], 2.8, 0, 0.96, 0);
      run(samples(18, (t, i) => [200 + (i % 2 ? 1 : -1) * 9 * Math.pow(Math.sin(Math.PI * Math.pow(1 - t, 0.58)), 0.9), 362 + 40 * t]), 3.7, 0.98, false, rich ? 3 : 2);
      knot(200, 372, 3.4, 0);
      // The bowl.
      const W = t => 14 + 58 * Math.pow(Math.sin(Math.PI * 0.5 * t), 0.62);
      tatami(202, 318, t => [200 - W(t), 200 + W(t)], 0.95, 0);
      couchedBar([128, 320], [272, 320], 6, 0, 3, true);
      bullion([200 - W(0.5) + 4, 260], [200 + W(0.5) - 4, 260], 2.8, 3);
      for (let i = -3; i <= 3; i++) knot(200 + i * 17, 292, 4.4, i % 2 ? 2 : 3);
      column([200, 216], [200, 250], 3.6, 0, 0.6, 1);
      column([188, 238], [212, 238], 3.2, 0, 0.6, 1);
      // Pendant knop and cross.
      column([200, 204], [200, 176], 7, -1, 0.96, 0);
      bullionRing(200, 166, 11, 3);
      knot(200, 166, 5, 0);
      column([200, 154], [200, 134], 7, -5.5, 0.96, 0);
      column([200, 132], [200, 72], 4.8, 0, 0.97, 0);
      column([180, 106], [220, 106], 4.8, 0, 0.97, 0);
      knot(200, 106, 3.6, 3);
    } },
];
const MORE_MOTIFS_B = [
  { name: 'Berehynia', technique: 'counted satin, kanitel hem & pearls',
    punch(s, seed) {
      const { column, bullion, splitStitch, chainStitch, knot, pol, arc, curve, ribbon, leaf, disc } = s;
      const rich = (seed & 2048) !== 0;
      // Roots under the hem.
      leaf([200, 100], [200, 58], 7, 0.9, 1);
      for (const q of [-1, 1]) {
        leaf([200 + q * 26, 100], [200 + q * 58, 62], 6.5, 0.9, 1);
        leaf([200 + q * 52, 104], [200 + q * 100, 84], 6, 0.9, 1);
      }
      // The bell skirt, its sown rhombus and pearled hem.
      column([200, 268], [200, 116], 9, 52, 0.96, 0);
      chainStitch([[200, 246], [176, 190], [200, 134], [224, 190], [200, 246]], 2.8, 0.92, 2);
      knot(200, 190, 6, 3);
      for (const q of [-1, 1]) { knot(200 + q * 34, 140, 4.4, 1); knot(200 + q * 12, 212, 3.6, 1); }
      bullion([144, 108], [256, 108], 4.2, 3);
      for (let i = -3; i <= 3; i++) knot(200 + i * 17, 124, 3.8, rich ? 2 : 0);
      // Waist, bodice and belt.
      column([200, 264], [200, 304], 7, 13, 0.96, 0);
      column([200, 304], [200, 342], 20, -11, 0.96, 0);
      bullion([189, 266], [211, 266], 3.2, 3);
      // Raised arms, each bearing a flowering branch.
      for (const q of [-1, 1]) {
        const X = 200 + q * 104;
        ribbon(curve([[200 + q * 12, 326], [200 + q * 50, 312], [200 + q * 86, 322], [X, 368], [X, 424]]), t => 8.5 - 2.5 * t, 0.96, 0);
        leaf([X, 428], [X, 500], 10, 0.97, 0);
        leaf([X, 430], [X + q * 36, 474], 8, 0.94, 0, q * 5);
        leaf([X, 430], [X - q * 36, 474], 8, 0.94, 0, -q * 5);
        knot(X, 428, 5.4, 3);
        knot(X, 510, 4.4, 2);
        knot(X + q * 40, 482, 3.8, 0);
        knot(X - q * 40, 482, 3.8, 0);
        // Sown diamonds at her sides.
        const dx = 200 + q * 110, dy = 232;
        column([dx, dy - 26], [dx, dy], 1, 16, 0.94, 0);
        column([dx, dy], [dx, dy + 26], 17, -16, 0.94, 0);
        knot(dx, dy, 4.6, 2);
        for (const [u, v] of [[0, 40], [0, -40], [26, 0], [-26, 0]]) knot(dx + u, dy + v, 3.4, 1);
        knot(200 + q * 128, 150, 4.2, 0);
      }
      // Head and the three-rayed crown.
      disc(200, 366, 18, 0.97, 0);
      for (const a of [-0.62, 0, 0.62]) {
        leaf(pol(18, Math.PI / 2 - a, 200, 366), pol(a ? 50 : 60, Math.PI / 2 - a, 200, 366), 6.5, 0.95, 0);
        knot(...pol(a ? 57 : 68, Math.PI / 2 - a, 200, 366), 4, a ? 2 : 3);
      }
      splitStitch(arc(200, 366, 13, Math.PI * 1.15, Math.PI * 1.85, 6), 2.6, 0.9, 2);
    } },
  { name: 'Kalyna (Viburnum) Cluster', technique: 'pearl berries, satin leaves & split stitch',
    punch(s, seed) {
      const { samples, splitStitch, knot, pol, ribbon, leaf, disc } = s;
      const rich = (seed & 2048) !== 0;
      const lobed = (x, y, ang, L) => {
        for (const d of [-0.8, 0.8, 0]) {
          const l = d ? 0.74 * L : L;
          leaf([x, y], [x + l * Math.cos(ang + d), y + l * Math.sin(ang + d)], 0.23 * L, d ? 0.92 : 0.97, 0);
        }
        for (const d of [-0.8, 0, 0.8]) {
          const l = (d ? 0.5 : 0.72) * L;
          splitStitch(samples(5, t => [x + l * t * Math.cos(ang + d), y + l * t * Math.sin(ang + d)]), 2.4, 0.86, 1);
        }
      };
      const berries = (cx, cy, R, r, flip) => {
        const step = 2 * r + 1.2;
        let k = 0;
        for (let j = -5; j <= 5; j++) for (let i = -5; i <= 5; i++) {
          const x = cx + (i + (j & 1) * 0.5) * step, y = cy + j * step * 0.866;
          if (Math.hypot(x - cx, (y - cy) * 1.12) > R - r) continue;
          disc(x, y, r, 0.97, 0);
          k++;
          if ((k + flip) % 3 === 0) knot(x - 1.5, y + 2, r * 0.42, rich ? 3 : 2);
          else knot(x - 1.5, y + 2, r * 0.34, 1);
        }
      };
      // Stem and the stalks of the three umbels.
      ribbon([[200, 60], [196, 140], [203, 240], [200, 340]], 4.6, 0.9, 0);
      for (const q of [-1, 1]) {
        ribbon(samples(10, t => [200 + q * 92 * t, 236 + 86 * Math.sin(Math.PI * 0.62 * t) - 6 * t]), 3, 0.9, 0);
        leaf([198 + q * 2, 82], [200 + q * 60, 62], 9, 0.92, 0, q * 6);
      }
      for (const a of [-0.9, -0.45, 0, 0.45, 0.9]) ribbon([[200, 336], pol(52, Math.PI / 2 + a, 200, 336)], 1.8, 0.86, 1);
      // Three-lobed leaves, veined.
      lobed(192, 132, 2.62, 104);
      lobed(208, 132, 0.52, 104);
      // Berries: one great umbel and two that droop.
      berries(200, 430, 84, 11.5, seed & 3);
      berries(104, 288, 44, 10.5, 1);
      berries(296, 288, 44, 10.5, 2);
      knot(200, 336, 5, 3);
    } },
  { name: 'Oak Leaf and Acorns', technique: 'satin lobes, tambur midrib & couched cups',
    punch(s, seed) {
      const { samples, bullion, splitStitch, chainStitch, knot, ribbon, leaf, oval } = s;
      // The leaf: round lobes in pairs, overlapping into one wavy-edged blade.
      const lobes = [[260, 74, 22], [316, 90, 25], [376, 80, 23], [432, 58, 18]];
      for (const [y, L, w] of lobes) for (const q of [-1, 1]) {
        const a = Math.PI / 2 - q * 1.0;
        oval(200 + q * 4 + 0.5 * L * Math.cos(a), y + 0.5 * L * Math.sin(a), 0.5 * L, w, a, q > 0 ? 0.97 : 0.93, 0);
      }
      oval(200, 496, 42, 21, Math.PI / 2, 0.96, 0);
      ribbon([[200, 232], [200, 476]], t => 19 - 5 * t, 0.97, 0);
      for (const [y, L] of lobes) for (const q of [-1, 1]) {
        const a = Math.PI / 2 - q * 1.0;
        splitStitch(samples(4, t => [200 + (0.85 * L * t) * Math.cos(a), y - 6 + (0.85 * L * t) * Math.sin(a)]), 2.5, 0.8, 1);
      }
      chainStitch(samples(20, t => [200, 232 + 290 * t]), 2.8, 0.92, 2);
      // The twig and its two acorns.
      ribbon([[200, 236], [200, 176]], 4.4, 0.9, 1);
      for (const q of [-1, 1]) {
        ribbon(samples(8, t => [200 + q * 46 * t, 180 - 26 * t * t]), 3.4, 0.9, 1);
        const a = -Math.PI / 2 + q * 0.5, cx = 200 + q * 66, cy = 122;
        const along = (d, o = 0) => [cx + d * Math.cos(a) - o * Math.sin(a), cy + d * Math.sin(a) + o * Math.cos(a)];
        oval(...along(8), 36, 22, a, 0.97, 0);
        knot(...along(47), 3.6, 2);
        // The cup: a couched cap, cross-hatched with pearls.
        oval(...along(-22), 13, 26, a, 0.8, 1);
        for (let i = -2; i <= 2; i++) for (let j = 0; j < 2; j++) knot(...along(-27 + j * 9, i * 9 + j * 4.5 - 2), 3.4, (seed & 2048) ? 3 : 2);
        bullion(along(-10, -24), along(-10, 24), 3, 3);
        splitStitch([along(0, -6), along(26, -8), along(40, -3)], 2.4, 0.8, 1);
        // A small leaf beside each acorn.
        leaf([200 + q * 14, 200], [200 + q * 96, 224], 12, 0.92, 0, q * 8);
        splitStitch(samples(4, t => [200 + q * (22 + 62 * t), 203 + 18 * t]), 2.4, 0.84, 1);
      }
      knot(200, 176, 5, 3);
      knot(200, 62, 4.6, 2);
      for (const q of [-1, 1]) knot(200 + q * 18, 78, 3.6, 0);
    } },
  { name: 'Eight-Point Star (Ruzha)', technique: 'counted satin rhombi & pearls',
    punch(s, seed) {
      const { run, samples, column, bullionRing, splitStitch, knot, pol } = s;
      const star = (cx, cy, a, big) => {
        for (let i = 0; i < 8; i++) {
          const t0 = Math.PI / 8 + i * Math.PI / 4, t1 = t0 + Math.PI / 4;
          const u = [Math.cos(t0), Math.sin(t0)], v = [Math.cos(t1), Math.sin(t1)];
          const mid = [cx + a * (u[0] + v[0]) / 2, cy + a * (u[1] + v[1]) / 2];
          const at = (p, q) => [mid[0] + 0.9 * (cx + a * (p * u[0] + q * v[0]) - mid[0]), mid[1] + 0.9 * (cy + a * (p * u[1] + q * v[1]) - mid[1])];
          const n = Math.ceil(a * 0.64 / 2.2);
          run(samples(4, t => at(1 - t, 1 - t)), 2.6, 0.46, false, 1);
          run(samples(n, (t, k) => at(k % 2 ? 1 : 0, t)), 3.7, i % 2 ? 0.97 : 0.86, false, i % 2 ? 0 : (big ? 1 : 0));
        }
      };
      star(200, 300, 78, true);
      // Gold seams between the rays, a pearl at each valley.
      for (let i = 0; i < 8; i++) {
        const a = Math.PI / 8 + i * Math.PI / 4;
        if (i % 2 === 0 || (seed & 2048)) splitStitch(samples(5, t => pol(8 + 66 * t, a)), 2.2, 0.9, 2);
        knot(...pol(101, a), 5.2, i % 2 ? 0 : 2);
      }
      bullionRing(200, 300, 9, 3);
      knot(200, 300, 4.5, 3);
      // Lesser stars and diamonds above and below.
      for (const q of [-1, 1]) {
        star(200, 300 + q * 196, 26, false);
        knot(200, 300 + q * 196, 3.6, 3);
        for (const p of [-1, 1]) {
          const x = 200 + p * 104, y = 300 + q * 178;
          column([x, y - 28], [x, y], 1, 17, 0.94, 0);
          column([x, y], [x, y + 28], 18, -17, 0.94, 0);
          knot(x, y, 4.6, 2);
          knot(200 + p * 58, 300 + q * 214, 4, 0);
          knot(200 + p * 140, 300 + q * 128, 4, 0);
        }
      }
    } },
  { name: "Ram's Horns (Baranyi Rohy)", technique: 'turning satin, tambur & pearls',
    punch(s, seed) {
      const { samples, column, chainStitch, knot, ribbon, leaf } = s;
      const rich = (seed & 2048) !== 0;
      // Trunk and its buds.
      column([200, 148], [200, 452], 6.5, 0, 0.94, 0);
      for (const v of [-1, 1]) {
        leaf([200, 300 + v * 190], [200, 300 + v * 240], 8, 0.95, 0);
        // The great horns: up from the trunk, out, down and inwards.
        for (const q of [-1, 1]) {
          const cx = 200 + q * 60, cy = 300 + v * 136;
          ribbon(samples(70, t => {
            const r = 60 * (1 - 0.86 * t), a = (q > 0 ? Math.PI : 0) - q * t * 3.3 * Math.PI;
            return [cx + r * Math.cos(a), cy + v * r * Math.sin(a)];
          }), t => 8 - 4 * t, 0.96, 0);
          knot(cx - q * 1, cy + v * 3, 5, rich ? 3 : 2);
          knot(200 + q * 22, 300 + v * 226, 3.8, 0);
        }
        knot(200, 300 + v * 190, 5.2, 3);
      }
      // The rhombus at the heart and the lesser horns at its sides.
      column([200, 232], [200, 300], 1, 47, 0.96, 0);
      column([200, 300], [200, 368], 48, -47, 0.96, 0);
      chainStitch([[200, 344], [170, 300], [200, 256], [230, 300], [200, 344]], 2.6, 0.9, 2);
      knot(200, 300, 7, 3);
      for (const q of [-1, 1]) for (const v of [-1, 1]) {
        const cx = 200 + q * 54, cy = 300 + v * 34;
        ribbon(samples(44, t => {
          const r = 34 * (1 - 0.8 * t), a = -v * Math.PI / 2 + q * v * t * 2.7 * Math.PI;
          return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
        }), t => 6 - 2.6 * t, 0.94, 0);
        knot(cx + q * 2, cy + v * 2, 3.8, 2);
      }
      for (const q of [-1, 1]) { knot(200 + q * 106, 300, 4.4, 0); knot(200 + q * 138, 300, 4.4, 1); }
    } },
  { name: 'Hop Vine (Khmil)', technique: 'stem satin, scale cones & gilt tendrils',
    punch(s, seed) {
      const { samples, splitStitch, knot, spiral, curve, ribbon, leaf, oval } = s;
      const stem = t => [200 + 46 * Math.sin(2.5 * Math.PI * t + 0.3), 64 + 462 * t];
      const lobed = (x, y, ang, L) => {
        for (const d of [-0.85, 0.85, 0]) {
          const l = d ? 0.72 * L : L;
          leaf([x, y], [x + l * Math.cos(ang + d), y + l * Math.sin(ang + d)], 0.24 * L, d ? 0.92 : 0.97, 0);
        }
        splitStitch(samples(5, t => [x + 0.75 * L * t * Math.cos(ang), y + 0.75 * L * t * Math.sin(ang)]), 2.4, 0.86, 1);
      };
      const cone = (x, y, from) => {
        ribbon(curve([from, [(from[0] + x) / 2, Math.max(from[1], y) + 12], [x, y]]), 2.4, 0.9, 0);
        [2, 3, 3, 2, 1].forEach((count, k) => {
          for (let j = 0; j < count; j++) oval(x + (j - (count - 1) / 2) * 13, y - 8 - k * 12.5, 9, 7.5, Math.PI / 2, k % 2 ? 0.9 : 0.97, 0);
        });
        for (const q of [-1, 1]) leaf([x, y], [x + q * 15, y + 9], 4, 0.9, 1);
        knot(x, y - 70, 3.4, 2);
      };
      ribbon(samples(60, stem), 4.4, 0.92, 0);
      // Leaves at the turns of the vine.
      lobed(...stem(0.162), -0.15, 86);
      lobed(...stem(0.562), Math.PI + 0.15, 86);
      lobed(stem(0.93)[0], stem(0.93)[1], 0.1, 56);
      lobed(stem(0.03)[0], stem(0.03)[1], Math.PI - 0.4, 56);
      // Hanging cones.
      cone(126, 268, stem(0.4));
      cone(282, 448, stem(0.78));
      cone(292, 236, stem(0.3));
      cone(112, 452, stem(0.72));
      // Tendrils of metal thread.
      const tendril = (t, q) => {
        const p = stem(t), c = [p[0] + q * 40, p[1] + 16];
        splitStitch([...samples(5, u => [p[0] + q * 22 * u, p[1] + 20 * u * (1.6 - u)]).slice(0, 5),
          ...spiral(c[0], c[1], 18, 3, q > 0 ? Math.PI : 0, (q > 0 ? Math.PI : 0) - q * 3.4 * Math.PI, 26)], 2.6, 0.92, (seed & 2048) ? 3 : 2);
      };
      tendril(0.22, -1);
      tendril(0.62, 1);
      tendril(0.86, -1);
      tendril(0.47, 1);
      knot(...stem(1), 5, 3);
    } },
  { name: 'Sown Field Rhombus', technique: 'counted satin, pearls & kanitel',
    punch(s, seed) {
      const { column, bullionRing, knot, pol, disc } = s;
      const T = [200, 482], R = [322, 300], B = [200, 118], L = [78, 300];
      const mid = (p, q, t = 0.5) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
      // The field's furrows quarter it.
      column(mid(T, R), mid(B, L), 5.5, 0, 0.92, 0);
      column(mid(T, L), mid(B, R), 5.5, 0, 0.92, 0);
      // Its border, the sides running on past the corners.
      for (const [p, q] of [[T, R], [R, B], [B, L], [L, T]]) column(mid(p, q, -0.14), mid(p, q, 1.14), 8.5, 0, 0.97, 0);
      // A seed in every quarter.
      for (const [x, y] of [[200, 391], [200, 209], [139, 300], [261, 300]]) {
        disc(x, y, 14, 0.97, 0);
        bullionRing(x, y, 6.5, (seed & 2048) ? 3 : 2);
        for (let i = 0; i < 4; i++) knot(...pol(26, i * Math.PI / 2, x, y), 3.5, 1);
      }
      knot(200, 300, 7, 3);
      for (const p of [mid(T, R), mid(R, B), mid(B, L), mid(L, T)]) knot(p[0], p[1], 5, 2);
      // Lesser sown diamonds in the corners of the cloth.
      for (const q of [-1, 1]) for (const v of [-1, 1]) {
        const x = 200 + q * 112, y = 300 + v * 188;
        column([x, y - 34], [x, y], 1, 21, 0.94, 0);
        column([x, y], [x, y + 34], 22, -21, 0.94, 0);
        knot(x, y, 5, 2);
        knot(200 + q * 136, 300 + v * 122, 4, 0);
        knot(200 + q * 60, 300 + v * 226, 4, 0);
      }
      for (const v of [-1, 1]) { knot(200, 300 + v * 234, 4.6, 2); }
    } },
  { name: 'Tree of Life in a Vase (Vazon)', technique: 'satin, tambur stems & couched vase',
    punch(s, seed) {
      const { samples, column, bullion, splitStitch, knot, arc, ribbon, leaf, rosette } = s;
      const rich = (seed & 2048) !== 0;
      // Stem and boughs.
      ribbon([[200, 168], [200, 462]], 4.6, 0.92, 0);
      const bough = (y0, X, Y, droop) => {
        for (const q of [-1, 1]) {
          const pts = samples(14, t => [200 + q * X * Math.sin(Math.PI * 0.5 * t), y0 + Y * t - droop * t * t * t]);
          ribbon(pts, 3.2, 0.92, 0);
          const m = pts[7];
          leaf(m, [m[0] + q * 6, m[1] + 36], 8, 0.94, 0, q * 4);
          leaf(m, [m[0] + q * 26, m[1] - 26], 7, 0.9, 0, -q * 4);
        }
      };
      bough(196, 104, 92, 40);
      bough(284, 96, 92, 10);
      bough(372, 62, 84, 0);
      // The vase: foot, belly and collar.
      column([162, 64], [238, 64], 8, 0, 0.92, 0);
      ribbon([[200, 72], [200, 176]], t => 15 + 31 * Math.pow(Math.sin(Math.PI * Math.min(1, t * 1.18)), 0.8) + (t > 0.86 ? 9 : 0), 0.97, 0);
      bullion([160, 128], [240, 128], 4, 3);
      for (let i = -2; i <= 2; i++) knot(200 + i * 15, 108, 3.6, 1);
      splitStitch(samples(8, t => [172 + 56 * t, 150 + 5 * Math.sin(t * Math.PI * 4)]), 2.5, 0.9, 2);
      for (const q of [-1, 1]) splitStitch(arc(200 + q * 44, 148, 15, -Math.PI / 2, Math.PI / 2, 8).map(([x, y]) => [200 + q * 44 + q * (x - 200 - q * 44), y]), 3, 0.9, rich ? 3 : 2);
      // Flowers: drooping bells, open roses, buds and the crown.
      for (const q of [-1, 1]) {
        rosette(200 + q * 106, 240, 30, 6, 0.5, 3);
        rosette(200 + q * 98, 372, 30, 8, 0, 2);
        const b = [200 + q * 62, 456];
        for (const d of [-0.55, 0.55, 0]) leaf(b, [b[0] + 40 * Math.sin(d + q * 0.3), b[1] + 40 * Math.cos(d + q * 0.3)], 7.5, d ? 0.92 : 0.97, 0);
        knot(b[0], b[1], 4.4, 2);
      }
      rosette(200, 498, 38, 8, Math.PI / 8, 3);
    } },
  { name: 'Paired Birds at the Tree', technique: 'satin, long-and-short feathers & gilt beaks',
    punch(s, seed) {
      const { run, samples, splitStitch, longShortRibbon, knot, curve, ribbon, leaf, oval, disc, rosette } = s;
      const rich = (seed & 2048) !== 0;
      // The tree: trunk, mound, leaves and crown.
      oval(200, 66, 70, 9, 0, 0.9, 1);
      oval(200, 82, 40, 8, 0, 0.94, 0);
      ribbon([[200, 84], [200, 478]], t => 6.5 - 2.5 * t, 0.94, 0);
      for (const q of [-1, 1]) {
        for (const [y, L] of [[322, 44], [380, 38], [432, 30]]) leaf([200, y], [200 + q * L * 0.8, y + L * 0.7], L * 0.22, 0.94, 0, q * 4);
        // The perch.
        ribbon(samples(12, t => [200 + q * 138 * t, 132 + 44 * Math.sin(Math.PI * 0.5 * t)]), 3.6, 0.9, 0);
        leaf([200 + q * 134, 176], [200 + q * 144, 134], 7, 0.9, 0, q * 4);
        leaf([200 + q * 60, 152], [200 + q * 74, 112], 7, 0.9, 0, q * 4);
        // A flowering bough above each bird.
        ribbon(samples(12, t => [200 + q * 104 * Math.sin(Math.PI * 0.5 * t), 300 + 128 * t]), 2.8, 0.9, 0);
        rosette(200 + q * 106, 440, 30, 6, 0.5, 3);
        knot(200 + q * 62, 500, 4.2, 0);
      }
      rosette(200, 506, 32, 8, Math.PI / 8, 3);
      // The birds, breast to breast.
      for (const q of [-1, 1]) {
        const P = (u, v) => [200 + q * u, v];
        // Tail: three long feathers.
        longShortRibbon(samples(18, t => P(96 + 46 * t, 216 + 70 * t)), 8, 5, 3, 0);
        leaf(P(96, 214), P(146, 244), 8, 0.92, 0);
        leaf(P(94, 210), P(146, 204), 8, 0.9, 0);
        // Legs on the perch.
        for (const u of [58, 74]) run([P(u, 222), P(u + 3, 176)], 3, 0.9, true, 2);
        // Body, neck and head.
        ribbon([P(104, 212), P(74, 232), P(44, 262)], t => 6 + 21 * Math.pow(Math.sin(Math.PI * (0.08 + 0.84 * t)), 0.7), 0.97, 0);
        ribbon(curve([P(48, 262), P(42, 290), P(36, 306)]), t => 13 - 3 * t, 0.97, 0);
        disc(...P(36, 310), 14.5, 0.97, 0);
        leaf(P(24, 312), P(4, 304), 4.2, 0.92, rich ? 3 : 2);
        run([P(32, 314), P(35, 314)], 2.6, 0.3, false, 1);
        for (let i = 0; i < 3; i++) knot(...P(40 + i * 7, 329 + i * 2 - i * i), 3, 2);
        // The wing, laid over in linen and edged with metal.
        leaf(P(54, 250), P(112, 246), 13, 0.86, 1, -q * 5);
        splitStitch(samples(8, t => P(56 + 54 * t, 262 - 8 * t)), 2.4, 0.92, 2);
        for (let i = 0; i < 3; i++) knot(...P(64 + i * 12, 246), 3, 0);
      }
    } },
  { name: 'Deer (Olen)', technique: 'counted satin, pearls & gilt hooves',
    punch(s, seed) {
      const { run, samples, column, bullion, bullionRing, splitStitch, chainStitch, knot, pol, curve, ribbon, leaf, oval, disc } = s;
      const rich = (seed & 2048) !== 0;
      // The sun the deer carries.
      for (let i = 0; i < 8; i++) leaf(pol(13, i * Math.PI / 4, 112, 446), pol(i % 2 ? 36 : 46, i * Math.PI / 4, 112, 446), 6, i % 2 ? 0.88 : 0.96, 0);
      bullionRing(112, 446, 10, 3);
      knot(112, 446, 4.4, 3);
      // Ground and its grasses.
      chainStitch(samples(20, t => [62 + 276 * t, 112]), 3, 0.9, 1);
      for (let i = 0; i < 6; i++) {
        const x = 78 + i * 48.8;
        column([x, 62], [x, 78], 1, 9, 0.92, 0);
        column([x, 78], [x, 94], 10, -9, 0.92, 0);
        if (i < 5) knot(x + 24.4, 78, 3.6, 2);
      }
      // Far legs, then the near ones, hooved in metal.
      const leg = (pts, far) => {
        ribbon(curve(pts), t => 8.5 - 4 * t, far ? 0.8 : 0.96, far ? 1 : 0);
        const e = pts[pts.length - 1];
        bullion([e[0] - 7, e[1] - 3], [e[0] + 8, e[1] - 3], 3.4, 3);
      };
      leg([[150, 280], [164, 220], [156, 128]], true);
      leg([[246, 280], [262, 220], [276, 128]], true);
      leg([[126, 284], [108, 220], [122, 128]], false);
      leg([[262, 284], [252, 220], [248, 128]], false);
      // Tail, body, neck and head.
      leaf([104, 304], [78, 330], 6, 0.94, 0);
      ribbon(curve([[124, 296], [190, 290], [258, 300]]), t => 25 - 6 * Math.sin(Math.PI * t), 0.97, 0);
      disc(126, 296, 26, 0.96, 0);
      disc(256, 300, 27, 0.96, 0);
      ribbon(curve([[254, 300], [280, 350], [294, 400]]), t => 22 - 11 * t, 0.97, 0);
      oval(310, 404, 25, 11.5, -0.28, 0.97, 0);
      leaf([288, 412], [262, 428], 5.5, 0.92, 0);
      run([[306, 408], [310, 408]], 2.6, 0.3, false, 1);
      knot(333, 398, 3.2, 3);
      // The spotted coat.
      for (let i = 0; i < 5; i++) { knot(136 + i * 27, 304 - (i % 2) * 14, 3.6, rich ? 2 : 1); }
      splitStitch(samples(6, t => [262 + 24 * t, 322 + 70 * t]), 2.4, 0.88, 2);
      // Antlers: two beams, tined.
      const beam = (pts, tines) => {
        ribbon(curve(pts), t => 4.8 - 1.8 * t, 0.96, 0);
        for (const [i, dx, dy] of tines) leaf(pts[i], [pts[i][0] + dx, pts[i][1] + dy], 3.6, 0.94, 0);
      };
      beam([[292, 414], [278, 452], [258, 486], [226, 512], [196, 520]], [[1, 22, 30], [2, 18, 36], [3, 6, 30]]);
      beam([[302, 414], [314, 452], [320, 486], [314, 520], [300, 540]], [[1, 26, 16], [2, 28, 20], [3, 24, 14]]);
      knot(196, 520, 3.4, 2);
      knot(300, 540, 3.4, 2);
    } },
  { name: 'Six-Petal Sun Rosette', details: 'braid ring & pearls',
    shape(s, seed, { band, petal }) {
      const { samples, bullionRing, splitStitch, braidRing, knot, pol, arc, leaf } = s;
      const R = 116;
      band(arc(200, 300, R + 9, 0, 2 * Math.PI, 72), 4.2, 0.92);
      // The compass arcs between the petal tips.
      for (let i = 0; i < 6; i++) {
        const a = Math.PI / 2 + i * Math.PI / 3;
        leaf(pol(R, a), pol(R, a + Math.PI / 3), 11, 0.84, 1, 12);
        knot(...pol(74, a + Math.PI / 6), 5.6, i % 2 ? 2 : 0);
        knot(...pol(48, a + Math.PI / 6), 3.6, 1);
      }
      for (let i = 0; i < 6; i++) petal([200, 300], pol(R, Math.PI / 2 + i * Math.PI / 3), 21, 0.97);
      for (let i = 0; i < 6; i++) splitStitch(samples(6, t => pol(14 + 78 * t, Math.PI / 2 + i * Math.PI / 3)), 2.3, 0.88, (seed & 2048) ? 2 : 1);
      bullionRing(200, 300, 11, 3);
      knot(200, 300, 5, 3);
      braidRing(200, 300, 144, 2);
      // Lesser suns above and below.
      for (const v of [-1, 1]) {
        const y = 300 + v * 204;
        for (let i = 0; i < 6; i++) petal([200, y], pol(38, Math.PI / 2 + i * Math.PI / 3, 200, y), 8, 0.95);
        knot(200, y, 4.6, 3);
        for (const q of [-1, 1]) {
          for (let i = 0; i < 6; i++) petal([200 + q * 96, y - v * 6], pol(24, i * Math.PI / 3, 200 + q * 96, y - v * 6), 5.5, 0.92);
          knot(200 + q * 96, y - v * 6, 3.6, 2);
          knot(200 + q * 50, y + v * 20, 3.6, 0);
          knot(200 + q * 140, y - v * 30, 3.6, 0);
        }
      }
    } },
  { name: 'Poppies', technique: 'satin petals, split-stitch veins & gilt seed heads',
    punch(s, seed) {
      const { samples, splitStitch, knot, glory, pol, ribbon, leaf, oval, disc } = s;
      const rich = (seed & 2048) !== 0;
      // Feathered leaves.
      const pinnate = (x, y, ang, L, q) => {
        for (let k = 0; k < 4; k++) {
          const t = 0.2 + k * 0.22, px = x + L * t * Math.cos(ang), py = y + L * t * Math.sin(ang), l = L * (0.42 - 0.07 * k);
          for (const d of [-1, 1]) leaf([px, py], [px + l * Math.cos(ang + d * 0.95), py + l * Math.sin(ang + d * 0.95)], 5.6, 0.92, 0);
        }
        leaf([x, y], [x + L * 1.12 * Math.cos(ang), y + L * 1.12 * Math.sin(ang)], 7, 0.96, 0, q * 4);
      };
      pinnate(196, 84, 2.5, 96, 1);
      pinnate(204, 84, 0.64, 96, -1);
      // Stems.
      ribbon([[200, 58], [204, 160], [196, 260], [200, 340]], 4.2, 0.92, 0);
      ribbon(samples(12, t => [198 - 92 * Math.sin(Math.PI * 0.5 * t), 150 + 118 * t]), 3.2, 0.92, 0);
      ribbon(samples(16, t => [202 + 98 * Math.sin(Math.PI * 0.55 * t), 190 + 150 * Math.sin(Math.PI * 0.62 * t)]), 3.2, 0.92, 0);
      ribbon([[202, 110], [250, 150], [282, 186]], 3, 0.92, 0);
      // The seed capsule, crowned.
      oval(288, 208, 22, 17, Math.PI / 2, 0.92, 1);
      for (const d of [-9, 0, 9]) splitStitch([[288 + d, 190], [288 + d * 1.2, 208], [288 + d, 224]], 2.2, 0.9, 2);
      oval(288, 232, 20, 5, 0, 0.97, 0);
      for (let i = -2; i <= 2; i++) knot(288 + i * 8.5, 238, 2.8, 3);
      // The nodding bud.
      oval(300, 306, 21, 13, -1.25, 0.96, 0);
      splitStitch([[294, 324], [300, 306], [306, 288]], 2.4, 0.84, 1);
      // A half-open flower in profile.
      for (const d of [-0.62, 0.62, 0]) oval(104 + 30 * Math.sin(d), 276 + 30 * Math.cos(d), 34, 20, Math.PI / 2 - d, d ? 0.9 : 0.97, 0);
      oval(104, 270, 9, 20, Math.PI / 2, 0.84, 1);
      for (let i = -2; i <= 2; i++) knot(104 + i * 11, 322 - Math.abs(i) * 5, 3, 2);
      // The great open poppy.
      const cx = 200, cy = 426;
      for (const k of [0, 2, 4, 1, 3]) {
        const a = Math.PI / 2 + k * 2 * Math.PI / 5;
        oval(...pol(46, a, cx, cy), 42, 38, a, k % 2 ? 0.9 : 0.97, 0);
      }
      for (let i = 0; i < 15; i++) {
        const a = Math.PI / 2 + (Math.floor(i / 3) * 2 * Math.PI / 5) + ((i % 3) - 1) * 0.34;
        splitStitch(samples(4, t => pol(30 + 46 * t, a, cx, cy)), 2.2, 0.8, 1);
      }
      disc(cx, cy, 19, 0.66, 1);
      for (let i = 0; i < 14; i++) knot(...pol(25, i * Math.PI / 7, cx, cy), 3.2, i % 2 || rich ? 2 : 0);
      glory(cx, cy, 3, 15, 3);
      knot(cx, cy, 4.2, 3);
    } },
  { name: 'Periwinkle Wreath (Barvinok)', technique: 'satin leaves, flared petals & pearls',
    punch(s, seed) {
      const { samples, column, bullionRing, splitStitch, knot, pol, ribbon, leaf } = s;
      const E = a => [200 + 118 * Math.cos(a), 300 + 192 * Math.sin(a)];
      const flower = (x, y, r, rot, heart) => {
        for (let i = 0; i < 5; i++) {
          const a = rot + i * 2 * Math.PI / 5;
          column(pol(r * 0.16, a, x, y), pol(r, a, x, y), r * 0.1, r * 0.36, 0.97, 0);
        }
        for (let i = 0; i < 5; i++) splitStitch([pol(r * 0.2, rot + i * 2 * Math.PI / 5, x, y), pol(r * 0.6, rot + i * 2 * Math.PI / 5, x, y)], 2.2, 0.86, 1);
        knot(x, y, Math.max(3.4, r * 0.17), heart);
      };
      // The trailing stem and its paired evergreen leaves.
      ribbon(samples(90, t => E(2 * Math.PI * t)), 2.6, 0.9, 0);
      const N = 36;
      for (let k = 0; k < N; k++) {
        if (k % 6 === 0) continue;
        const a = Math.PI / 2 + 2 * Math.PI * k / N, p = E(a), q = E(a + 0.01);
        const dir = Math.atan2(q[1] - p[1], q[0] - p[0]);
        for (const d of [-1, 1]) leaf(p, [p[0] + 30 * Math.cos(dir + d * 0.75), p[1] + 30 * Math.sin(dir + d * 0.75)], 7.2, d > 0 ? 0.96 : 0.9, 0, d * 3);
      }
      // Six flowers on the wreath, buds between.
      for (let k = 0; k < 6; k++) {
        const a = Math.PI / 2 + k * Math.PI / 3;
        flower(...E(a), 32, a, k % 3 ? 2 : 3);
      }
      // The heart of the wreath: one great flower between two sprigs.
      for (const v of [-1, 1]) {
        ribbon([[200, 300 + v * 60], [200, 300 + v * 118]], 2.6, 0.9, 0);
        leaf([200, 300 + v * 112], [200, 300 + v * 150], 8, 0.95, 0);
        for (const q of [-1, 1]) leaf([200, 300 + v * 92], [200 + q * 30, 300 + v * 120], 7, 0.92, 0, q * v * 3);
        for (const q of [-1, 1]) knot(200 + q * 70, 300 + v * 44, 4, 0);
      }
      for (const q of [-1, 1]) knot(200 + q * 84, 300, 4.4, 2);
      flower(200, 300, 62, Math.PI / 2, 3);
      if (seed & 2048) bullionRing(200, 300, 13, 3);
    } },
  { name: 'Pysanka Egg', technique: 'banded satin, wolf-teeth & couched gold',
    punch(s, seed) {
      const { run, samples, column, knot, pol, ribbon, leaf } = s;
      const hw = y => { const u = (y - 300) / 222; return 145 * Math.sqrt(Math.max(0, 1 - u * u)) * (1 - 0.12 * u); };
      // The shell.
      ribbon(samples(120, t => { const a = 2 * Math.PI * t; return [200 + 145 * Math.cos(a) * (1 - 0.12 * Math.sin(a)), 300 + 222 * Math.sin(a)]; }), 4.6, 0.96, 0);
      // The girdle: a row of sown diamonds.
      for (let i = -2; i <= 2; i++) {
        const x = 200 + i * 50;
        column([x, 266], [x, 300], 1, 19, 0.96, 0);
        column([x, 300], [x, 334], 20, -19, 0.96, 0);
        knot(x, 300, 4.6, i % 2 ? 2 : 3);
        if (i < 2) for (const v of [-1, 1]) knot(x + 26, 300 + v * 22, 3.6, 1);
      }
      // Wolf's teeth above and below, biting away from the girdle.
      for (const v of [-1, 1]) {
        const y0 = 300 + v * 48, y1 = 300 + v * 98, w = Math.min(hw(y0), hw(y1)) - 14, n = 7;
        for (let i = 0; i < n; i++) {
          const x = 200 + (i - (n - 1) / 2) * (2 * w / n);
          column([x, y0], [x, y1], w / n - 1.5, -(w / n - 2.5), i % 2 ? 0.88 : 0.97, 0);
        }
        // The endless wave.
        const y2 = 300 + v * 134, w2 = Math.min(hw(y2 - 16), hw(y2 + 16)) - 14;
        ribbon(samples(60, t => [200 - w2 + 2 * w2 * t, y2 + 12 * Math.sin(t * Math.PI * 8)]), 3.4, 0.95, 0);
        for (let i = 0; i < 8; i++) knot(200 - w2 + 2 * w2 * (i + 0.5) / 8, y2 + (i % 2 ? 6 : -6), 3.2, i % 2 ? 2 : 0);
        // A star at each pole.
        const yp = 300 + v * 186;
        for (let i = 0; i < 8; i++) leaf(pol(5, i * Math.PI / 4, 200, yp), pol(i % 2 ? 19 : 26, i * Math.PI / 4, 200, yp), 4.6, 0.95, 0);
        knot(200, yp, 3.8, 3);
        for (const q of [-1, 1]) knot(200 + q * 44, yp - v * 8, 3.6, 0);
      }
      // Couched bands part the fields.
      for (const y of [252, 348, 190, 410, 144, 458]) {
        const w = hw(y) - 9;
        run([[200 - w, y], [200 + w, y]], 3.4, 0.92, true, Math.abs(y - 300) < 60 ? 3 : (seed & 2048) ? 2 : 1);
        if (Math.abs(y - 300) < 60) run([[200 - hw(y + (y > 300 ? 7 : -7)) + 9, y + (y > 300 ? 7 : -7)], [200 + hw(y + (y > 300 ? 7 : -7)) - 9, y + (y > 300 ? 7 : -7)]], 2.8, 0.9, false, 0);
      }
    } },
  { name: 'Hutsul Cross', technique: 'satin, punched pearls & gilt rays',
    punch(s, seed) {
      const { run, column, bullionRing, ring, knot, glory, pol, disc } = s;
      const rich = (seed & 2048) !== 0;
      const cy = 356;
      // Rays in the angles of the crossing.
      for (let i = 0; i < 4; i++) for (const d of [-0.36, 0, 0.36]) {
        const a = Math.PI / 4 + i * Math.PI / 2 + d;
        run([pol(26, a, 200, cy), pol(d ? 58 : 74, a, 200, cy)], 3.2, 0.9, false, 2);
        if (!d) knot(...pol(82, a, 200, cy), 3.6, 0);
      }
      // The stepped foot.
      column([140, 62], [260, 62], 8, 0, 0.9, 1);
      column([160, 80], [240, 80], 8, 0, 0.95, 0);
      column([200, 88], [200, 118], 30, -18, 0.95, 0);
      // The beams and the lesser bar.
      column([200, 112], [200, 500], 12.5, 0, 0.97, 0);
      column([96, cy], [304, cy], 12.5, 0, 0.97, 0);
      column([144, 206], [256, 206], 9, 0, 0.95, 0);
      // Trefoil lobes at each beam's end.
      for (const [x, y, ux, uy] of [[200, 500, 0, 1], [96, cy, -1, 0], [304, cy, 1, 0]]) {
        for (const [f, o] of [[-6, -19], [-6, 19], [12, 0]]) {
          const px = x + ux * f - uy * o, py = y + uy * f + ux * o;
          disc(px, py, 13.5, 0.97, 0);
          knot(px, py, 4.4, o || rich ? 2 : 3);
        }
      }
      for (const q of [-1, 1]) { disc(200 + q * 62, 206, 12, 0.96, 0); knot(200 + q * 62, 206, 4, 2); }
      // Punched ring-and-dot ornament along the brass.
      for (const y of [150, 178, 240, 272, 304, 412, 444, 474]) knot(200, y, 4, y % 3 ? 2 : 1);
      for (const q of [-1, 1]) for (const d of [44, 72]) knot(200 + q * d, cy, 4, 1);
      // The sun at the crossing.
      disc(200, cy, 24, 0.96, 0);
      bullionRing(200, cy, 17, 3);
      glory(200, cy, 3, 11, 2);
      knot(200, cy, 5, 3);
    } },
  { name: 'Griffin Roundel', technique: 'pearled roundel, satin & long-and-short wings',
    punch(s, seed) {
      const { run, samples, splitStitch, longShortRibbon, knot, pol, arc, curve, ribbon, leaf, oval, disc } = s;
      const rich = (seed & 2048) !== 0;
      const g = (x, y) => [200 + 0.94 * (x - 196), 298 + 0.94 * (y - 296)];
      // The pearled border of a Byzantine silk.
      ribbon(arc(200, 300, 147, 0, 2 * Math.PI, 80), 3.6, 0.95, 0);
      ribbon(arc(200, 300, 121, 0, 2 * Math.PI, 72), 3, 0.92, 0);
      for (let i = 0; i < 28; i++) knot(...pol(134, i * 2 * Math.PI / 28), 5.4, i % 7 === 0 ? 3 : 0);
      // Tail, curling over the back.
      ribbon(curve([g(130, 292), g(104, 296), g(92, 322), g(104, 350), g(128, 356), g(140, 340)]), 3.8, 0.94, 0);
      for (const d of [-0.5, 0, 0.5]) leaf(g(140, 342), g(140 + 22 * Math.sin(d + 0.4), 342 - 24 * Math.cos(d + 0.4)), 4.2, 0.94, 0);
      // Far legs.
      ribbon(curve([g(160, 276), g(170, 240), g(160, 204)]), 6, 0.8, 1);
      ribbon(curve([g(244, 296), g(268, 280), g(292, 290)]), 5.6, 0.8, 1);
      // Wing: long feathers fanned from the shoulder.
      for (let i = 0; i < 6; i++) {
        const a = 1.25 + i * 0.3, L = 92 - i * 7, b = g(224, 316);
        longShortRibbon(samples(14, t => [b[0] + L * t * Math.cos(a + 0.25 * t), b[1] + L * t * Math.sin(a + 0.25 * t)]), 7.5, 2.5, 3, i % 2 ? 1 : 0);
      }
      // Near legs: a lion's behind, an eagle's talons before.
      ribbon(curve([g(146, 280), g(134, 244), g(146, 208)]), t => 9 - 3.5 * t, 0.96, 0);
      oval(...g(154, 204), 11, 5, 0, 0.96, 0);
      ribbon(curve([g(236, 286), g(240, 244), g(236, 208)]), t => 7.5 - 2.5 * t, 0.96, 0);
      for (const d of [-8, 2, 12]) leaf(g(236, 210), g(236 + d, 196), 2.6, 0.92, rich ? 3 : 2);
      // Body, neck and the eagle's head.
      ribbon([g(148, 288), g(194, 290), g(240, 300)], t => 21 - 4 * Math.sin(Math.PI * t), 0.97, 0);
      disc(...g(150, 288), 23, 0.96, 0);
      disc(...g(238, 300), 21, 0.96, 0);
      ribbon(curve([g(240, 308), g(254, 348), g(262, 372)]), t => 16 - 6 * t, 0.97, 0);
      disc(...g(266, 378), 13, 0.97, 0);
      leaf(g(256, 388), g(246, 412), 4.6, 0.94, 0);
      leaf(g(274, 382), g(300, 366), 5.4, 0.94, 3, -5);
      run([g(266, 381), g(269, 381)], 2.6, 0.3, false, 1);
      // Shoulder covert and breast feathers.
      oval(...g(226, 314), 16, 11, 1.2, 0.84, 1);
      for (let i = 0; i < 3; i++) knot(...g(220 + i * 6, 306 + i * 8), 3, 2);
      for (let i = 0; i < 4; i++) splitStitch(arc(...g(250, 330 + i * 11), 6, Math.PI * 1.1, Math.PI * 1.9, 4), 2.2, 0.84, 1);
      knot(...g(150, 290), 4.4, 2);
      // Fleurons above and below the roundel.
      for (const v of [-1, 1]) {
        const y = 300 + v * 176;
        for (const d of [-0.9, 0.9, 0]) leaf([200, y], [200 + 44 * Math.sin(d), y + v * (d ? 30 : 58) * (d ? Math.cos(d) / 0.62 * 0.62 : 1)], d ? 7.5 : 9, 0.95, 0);
        knot(200, y, 5, 3);
        for (const q of [-1, 1]) { knot(200 + q * 64, y + v * 30, 4, 0); knot(200 + q * 104, y + v * 2, 4, 1); }
      }
    } },
  { name: 'Lion Passant', technique: 'satin, split-stitch mane & gilt claws',
    punch(s, seed) {
      const { run, samples, splitStitch, chainStitch, knot, pol, curve, ribbon, leaf, oval, disc } = s;
      const rich = (seed & 2048) !== 0;
      const g = (x, y) => [200 + 1.42 * (x - 198), 316 + 1.42 * (y - 296)];
      const k = 1.42;
      // Ground: an arcade of leaves.
      chainStitch(samples(20, t => [60 + 280 * t, 148]), 3, 0.9, 1);
      for (let i = 0; i < 7; i++) {
        const x = 74 + i * 42;
        leaf([x, 138], [x, 84], 11, i % 2 ? 0.9 : 0.96, 0);
        if (i < 6) knot(x + 21, 96, 4, i % 2 ? 0 : 2);
      }
      for (let i = 0; i < 6; i++) knot(95 + i * 42, 64, 3.6, 1);
      // Tail, curling over the back to a tufted end.
      ribbon(curve([g(130, 292), g(106, 300), g(98, 328), g(116, 350), g(142, 344), g(158, 356), g(160, 376)]), 3.4 * k, 0.94, 0);
      for (const d of [-0.6, 0, 0.6]) leaf(g(160, 374), g(160 + 22 * Math.sin(d), 374 + 22 * Math.cos(d)), 6, 0.95, 0);
      // Far legs.
      ribbon(curve([g(162, 276), g(172, 242), g(164, 206)]), 5.6 * k, 0.8, 1);
      ribbon(curve([g(226, 280), g(222, 244), g(228, 206)]), 5.2 * k, 0.8, 1);
      // Near legs: one hind, and the forepaw raised.
      ribbon(curve([g(144, 282), g(130, 246), g(142, 208)]), t => k * (10 - 4 * t), 0.96, 0);
      oval(...g(150, 204), 15, 6.5, 0, 0.96, 0);
      ribbon(curve([g(244, 292), g(270, 272), g(286, 252)]), t => k * (7 - 2 * t), 0.96, 0);
      oval(...g(291, 248), 12, 7, -0.6, 0.96, 0);
      for (const d of [-6, 0, 6]) knot(g(158, 200)[0] + d * 1.2, g(158, 200)[1] - 1, 2.6, rich ? 3 : 2);
      for (const d of [0, 6, 12]) knot(g(296, 240)[0] + d * 0.6, g(296, 240)[1] + d * 0.7, 2.6, rich ? 3 : 2);
      oval(...g(234, 204), 13, 6, 0, 0.8, 1);
      oval(...g(170, 204), 13, 6, 0, 0.8, 1);
      // Body.
      ribbon(curve([g(148, 290), g(192, 290), g(238, 298)]), t => k * (21 - 5 * Math.sin(Math.PI * t)), 0.97, 0);
      disc(...g(150, 290), 22 * k, 0.96, 0);
      disc(...g(236, 298), 21 * k, 0.96, 0);
      splitStitch(curve([g(160, 276), g(190, 272), g(216, 278)], 4), 2.4, 0.84, 1);
      // The mane, locks radiating round the face.
      const h = g(258, 336);
      for (let i = 0; i < 16; i++) {
        const a = -0.9 + i * 0.34;
        leaf(pol(16, a, h[0], h[1]), pol(i % 2 ? 44 : 50, a, h[0], h[1]), 7, i % 2 ? 0.84 : 0.95, i % 2 ? 1 : 0, 4);
      }
      // The face, turned to the viewer.
      disc(h[0], h[1], 24, 0.97, 0);
      for (const q of [-1, 1]) {
        disc(h[0] + q * 19, h[1] + 20, 7, 0.95, 0);
        run([[h[0] + q * 9 - 2, h[1] + 6], [h[0] + q * 9 + 2, h[1] + 6]], 3, 0.28, false, 1);
        oval(h[0] + q * 7, h[1] - 10, 8, 6, 0, 0.9, 0);
      }
      knot(h[0], h[1] - 4, 3.4, 3);
      run([[h[0] - 5, h[1] - 17], [h[0], h[1] - 20], [h[0] + 5, h[1] - 17]], 2.6, 0.3, false, 1);
      // Stars over the lion's back.
      for (const [x, y, r] of [[104, 476, 26], [200, 508, 30], [296, 476, 26]]) {
        for (let i = 0; i < 8; i++) leaf(pol(5, i * Math.PI / 4, x, y), pol(i % 2 ? r * 0.62 : r, i * Math.PI / 4, x, y), 4.6, 0.95, 0);
        knot(x, y, 4, x === 200 ? 3 : 2);
      }
      for (const q of [-1, 1]) knot(200 + q * 50, 462, 3.6, 0);
    } },
  { name: 'Sirin Bird', technique: 'long-and-short feathers, satin & kanitel halo',
    punch(s, seed) {
      const { run, samples, column, bullion, bullionRing, splitStitch, knot, pol, arc, ribbon, leaf, oval } = s;
      const rich = (seed & 2048) !== 0;
      const by = 318;
      // The tail fan, eyed like a peacock's.
      for (const k of [3, -3, 2, -2, 1, -1, 0]) {
        const a = -Math.PI / 2 + k * 0.36, L = 226 - Math.abs(k) * 24, b = [200, by - 28];
        leaf(b, pol(L, a, b[0], b[1]), 13, k % 2 ? 0.9 : 0.97, 0);
        splitStitch(samples(9, t => pol(30 + (L - 62) * t, a, b[0], b[1])), 2.3, 0.84, 1);
        knot(...pol(L - 24, a, b[0], b[1]), 4.6, k % 2 || rich ? 2 : 3);
      }
      // Wings raised: flight feathers, then coverts.
      for (const q of [-1, 1]) {
        const b = [200 + q * 20, by + 34];
        for (let i = 0; i < 6; i++) {
          const a = 0.02 + i * 0.27, L = 128 - i * 5;
          leaf(b, [b[0] + q * L * Math.cos(a), b[1] + L * Math.sin(a)], 10.5, i % 2 ? 0.88 : 0.97, 0, -q * 9);
          splitStitch(samples(6, t => [b[0] + q * (40 + (L - 60) * t) * Math.cos(a + 0.04), b[1] + (40 + (L - 60) * t) * Math.sin(a + 0.04)]), 2.2, 0.84, 1);
        }
        for (let i = 0; i < 5; i++) {
          const a = 0.15 + i * 0.3;
          leaf(b, [b[0] + q * 52 * Math.cos(a), b[1] + 52 * Math.sin(a)], 7.5, 0.97, 0);
          knot(b[0] + q * 58 * Math.cos(a), b[1] + 58 * Math.sin(a), 3, 2);
        }
      }
      // Body with its scaled breast, and feet on a bough.
      oval(200, by + 2, 44, 33, Math.PI / 2, 0.97, 0);
      for (let r = 0; r < 4; r++) for (let i = 0; i < 4 - (r > 2 ? 1 : 0) + (r % 2); i++) {
        const n = 4 - (r > 2 ? 1 : 0) + (r % 2);
        splitStitch(arc(200 + (i - (n - 1) / 2) * 13, by + 22 - r * 13, 6, Math.PI * 1.1, Math.PI * 1.9, 4), 2.2, 0.82, 1);
      }
      ribbon(samples(14, t => [112 + 176 * t, by - 46 + 6 * Math.sin(Math.PI * t)]), 3.6, 0.9, 1);
      for (const q of [-1, 1]) {
        for (const d of [-7, 0, 7]) run([[200 + q * 16, by - 34], [200 + q * 16 + d, by - 50]], 2.8, 0.92, false, 2);
        leaf([200 + q * 88, by - 46], [200 + q * 118, by - 24], 6, 0.9, 1);
      }
      // Neck, necklace, hair, the maiden's face, crown and halo.
      bullionRing(200, by + 96, 38, 3);
      column([200, by + 40], [200, by + 76], 11, -2, 0.97, 0);
      for (let i = -2; i <= 2; i++) knot(200 + i * 7, by + 52 + Math.abs(i) * 2.5, 2.8, 2);
      for (const q of [-1, 1]) ribbon([[200 + q * 14, by + 112], [200 + q * 25, by + 94], [200 + q * 23, by + 66]], 6.5, 0.84, 1);
      oval(200, by + 96, 23, 19, Math.PI / 2, 0.98, 0);
      for (const q of [-1, 1]) run([[200 + q * 8 - 2.5, by + 100], [200 + q * 8 + 2.5, by + 100]], 2.8, 0.28, false, 1);
      run([[196, by + 85], [204, by + 85]], 2.4, 0.34, false, 1);
      for (const d of [-0.5, 0, 0.5]) {
        leaf(pol(18, Math.PI / 2 - d, 200, by + 100), pol(d ? 38 : 46, Math.PI / 2 - d, 200, by + 100), 5.6, 0.95, 3);
        knot(...pol(d ? 43 : 52, Math.PI / 2 - d, 200, by + 100), 3.2, 0);
      }
      bullion([184, by + 116], [216, by + 116], 3, 3);
    } },
  { name: 'Byzantine Palmette', details: 'volutes & couched calyx',
    shape(s, seed, { band, petal }) {
      const { samples, couchedBar, splitStitch, knot, pol } = s;
      const rich = (seed & 2048) !== 0;
      const b = [200, 204];
      // Fronds, the outer first.
      const lens = [322, 292, 226, 164, 134];
      for (const k of [4, -4, 3, -3, 2, -2, 1, -1, 0]) {
        const a = Math.PI / 2 - k * 0.31, L = lens[Math.abs(k)];
        petal(b, pol(L, a, b[0], b[1]), 14.5 - Math.abs(k), Math.abs(k) % 2 ? 0.9 : 0.97, Math.sign(k) * 3 * Math.abs(k));
        knot(...pol(L + 8, a - Math.sign(k) * 0.03 * Math.abs(k), b[0], b[1]), 3.6, Math.abs(k) % 2 ? 0 : 2);
      }
      splitStitch(samples(14, t => [200, 224 + 250 * t]), 2.6, 0.9, rich ? 3 : 2);
      // Volutes springing from the calyx, and the pendant below.
      petal([200, 190], [200, 56], 14, 0.95);
      splitStitch(samples(6, t => [200, 172 - 96 * t]), 2.4, 0.86, 1);
      for (const q of [-1, 1]) {
        const cx = 200 + q * 70, cy = 134;
        band(samples(60, t => {
          const r = 58 * (1 - 0.84 * t), a = (0.75 - 3.1 * t) * Math.PI;
          return [cx + q * r * Math.cos(a), cy + r * Math.sin(a)];
        }), t => 7.5 - 3.5 * t, 0.96);
        knot(cx, cy, 5, 2);
        petal([200 + q * 118, 84], [200 + q * 146, 58], 6, 0.92);
        knot(200 + q * 112, 66, 3.6, 0);
      }
      couchedBar([156, 198], [244, 198], 7, 0, 3, true);
      for (let i = -2; i <= 2; i++) knot(200 + i * 18, 182, 3.6, 0);
    } },
  { name: 'Acanthus Scroll', details: 'leaflets & gilt rosettes',
    shape(s, seed, { band, petal }) {
      const { samples, bullion, splitStitch, knot, leaf, rosette } = s;
      const rich = (seed & 2048) !== 0;
      // Two counter-turning whorls joined in an S.
      for (const v of [-1, 1]) {
        const cy = 300 + v * 100;
        const at = t => {
          const r = 100 * (0.14 + 0.86 * t), a = -v * Math.PI / 2 - (1 - t) * 3.3 * Math.PI;
          return [200 + r * Math.cos(a), cy + r * Math.sin(a)];
        };
        // Leaflets on the outer edge of the stem, growing with it.
        for (let i = 2; i <= 30; i++) {
          const t = Math.sqrt(i / 31), p = at(t), q = at(t + 0.004);
          const dir = Math.atan2(q[1] - p[1], q[0] - p[0]);
          const L = 20 + 26 * t;
          if (t < 0.9) petal(p, [p[0] + L * Math.cos(dir - 0.78), p[1] + L * Math.sin(dir - 0.78)], 4.5 + 5 * t, i % 2 ? 0.9 : 0.97, 5);
          if (i > 14 && i % 2 && t < 0.97) leaf(p, [p[0] + 15 * Math.cos(dir + 1.1), p[1] + 15 * Math.sin(dir + 1.1)], 4, 0.86, 1);
        }
        band(samples(90, at), t => 2.6 + 3.6 * t, 0.96);
        if (rich) splitStitch(samples(30, t => at(0.3 + 0.7 * t)), 2.2, 0.9, 2);
        rosette(200, cy, 15, 6, 0, 3);
      }
      bullion([188, 300], [212, 300], 4, 3);
      for (const q of [-1, 1]) { knot(200 - q * 128, 300 + q * 40, 4.4, 0); knot(200 - q * 112, 300 + q * 14, 3.6, 2); knot(200 - q * 140, 300 + q * 12, 3.4, 1); }
    } },
  { name: 'Guilloche Interlace Roundel', details: 'pearls & couched bezel',
    shape(s, seed, { band }) {
      const { samples, bullionRing, ring, knot, pol } = s;
      const guilloche = (R, A, n, w, pearl) => {
        const strand = (k, a0, a1, m) => samples(m, t => { const a = a0 + (a1 - a0) * t; return pol(R + A * Math.sin(n * a + k * Math.PI), a); });
        band(strand(0, 0, 2 * Math.PI, 16 * n), w, 0.97);
        band(strand(1, 0, 2 * Math.PI, 16 * n), w, 0.9);
        // Where the first band passes over, lay it again.
        for (let j = 0; j < 2 * n; j += 2) band(strand(0, (j - 0.3) * Math.PI / n, (j + 0.3) * Math.PI / n, 8), w, 0.97);
        for (let j = 0; j < 2 * n; j++) knot(...pol(R, (j + 0.5) * Math.PI / n), pearl, j % 2 ? 0 : 2);
      };
      ring(200, 300, 147, false, 2);
      guilloche(108, 21, 8, 5.6, 6.4);
      guilloche(48, 14, 4, 4.6, 4.6);
      for (let i = 0; i < 8; i++) knot(...pol(76.5, i * Math.PI / 4 + Math.PI / 8), 3.6, 1);
      bullionRing(200, 300, 15, 3);
      knot(200, 300, 6, 3);
      // Looped knots above and below.
      for (const v of [-1, 1]) {
        const y = 300 + v * 196;
        band(samples(48, t => { const a = 2 * Math.PI * t; return [200 + 46 * Math.sin(a), y + 26 * Math.sin(2 * a)]; }), 4.2, 0.95);
        band(samples(10, t => { const a = 2 * Math.PI * (0.94 + 0.12 * t); return [200 + 46 * Math.sin(a), y + 26 * Math.sin(2 * a)]; }), 4.2, 0.95);
        for (const q of [-1, 1]) { knot(200 + q * 24, y, 4.2, 2); knot(200 + q * 78, y - v * 8, 4, 0); knot(200 + q * 118, y - v * 30, 4, 1); }
      }
    } },
  { name: 'Crux Ansata (Coptic)', technique: 'satin, or nue & pearled loop',
    punch(s, seed) {
      const { column, couchedBar, bullion, bullionRing, knot, pol, arc, ribbon, leaf, disc, rosette } = s;
      const rich = (seed & 2048) !== 0;
      // Rosettes under the arms.
      for (const q of [-1, 1]) {
        rosette(200 + q * 96, 232, 30, 8, 0, 2);
        leaf([200 + q * 96, 190], [200 + q * 96, 132], 9, 0.92, 0);
        for (const d of [-1, 1]) leaf([200 + q * 96, 184], [200 + q * 96 + d * 30, 146], 6, 0.9, 0, d * 4);
        knot(200 + q * 96, 118, 3.8, 0);
      }
      // The tau: three flaring arms.
      column([200, 344], [200, 70], 9, 15, 0.97, 0);
      column([200, 338], [72, 338], 9, 14, 0.97, 0);
      column([200, 338], [328, 338], 9, 14, 0.97, 0);
      couchedBar([200, 318], [200, 96], 3.2, 4, 3, true);
      for (const q of [-1, 1]) {
        bullion([200 + q * 34, 338], [200 + q * 112, 338], 3.6, 3);
        for (const d of [-14, 0, 14]) knot(200 + q * 120, 338 + d, 3.4, 0);
      }
      // The loop of life, pearled.
      ribbon(arc(200, 430, 70, -Math.PI / 2, 1.5 * Math.PI, 72), 13.5, 0.97, 0);
      for (let i = 0; i < 14; i++) knot(...pol(70, Math.PI / 2 + i * 2 * Math.PI / 14, 200, 430), 4.2, i % 2 || rich ? 2 : 0);
      // A little cross within it.
      for (let i = 0; i < 4; i++) column(pol(6, i * Math.PI / 2, 200, 430), pol(40, i * Math.PI / 2, 200, 430), 4, 6, 0.96, 0);
      bullionRing(200, 430, 8, 3);
      // The boss where loop meets tau.
      disc(200, 346, 18, 0.96, 0);
      bullionRing(200, 346, 11, 3);
      knot(200, 346, 4.4, 3);
    } },
  { name: 'Borjgali', details: 'braid ring & kanitel',
    shape(s, seed, { band, petal }) {
      const { samples, bullionRing, splitStitch, braidRing, knot, pol, arc, disc } = s;
      const cy = 340;
      // The tree of life the sun stands over.
      band([[200, 56], [200, 186]], 4.4, 0.94);
      for (const q of [-1, 1]) {
        for (const [y, L] of [[76, 62], [112, 50], [146, 36]]) {
          petal([200, y], [200 + q * L, y + L * 0.5], 7.5, 0.94, q * 5);
          knot(200 + q * (L + 8), y + L * 0.5 + 4, 3.4, y === 112 ? 2 : 0);
        }
        knot(200 + q * 100, 66, 3.6, 1);
        knot(200 + q * 128, 150, 3.6, 1);
      }
      petal([200, 150], [200, 190], 7, 0.96);
      // The ring of the heavens.
      band(arc(200, cy, 132, 0, 2 * Math.PI, 76), 3, 0.94);
      braidRing(200, cy, 144, 2);
      // Seven turning rays, each a wing swelling from the hub.
      for (let i = 0; i < 7; i++) {
        const a0 = Math.PI / 2 + i * 2 * Math.PI / 7;
        band(samples(40, t => pol(20 + 104 * t, a0 - 1.25 * Math.pow(t, 1.25), 200, cy)), t => 2.2 + 19 * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.8)), 0.9) * (0.55 + 0.45 * t), 0.97);
        splitStitch(samples(8, t => pol(34 + 76 * t, a0 - 1.25 * Math.pow((14 + 76 * t) / 104, 1.25), 200, cy)), 2.3, 0.86, (seed & 2048) ? 2 : 1);
      }
      disc(200, cy, 19, 0.97, 0);
      bullionRing(200, cy, 13, 3);
      knot(200, cy, 5.2, 3);
      knot(200, 510, 4.4, 2);
      for (const q of [-1, 1]) knot(200 + q * 30, 520, 3.6, 0);
    } },
  { name: 'Quincunx Interlace', technique: 'interlaced satin bands, rosettes & pearls',
    punch(s, seed) {
      const { bullionRing, splitStitch, ring, knot, pol, arc, ribbon, leaf, rosette } = s;
      const rich = (seed & 2048) !== 0;
      const r0 = 84, r1 = 62, dx = 82, dy = 106, d = Math.hypot(dx, dy);
      const band = (cx, cy, r, a0, a1, top) => {
        ribbon(arc(cx, cy, r, a0, a1, Math.max(6, Math.ceil(Math.abs(a1 - a0) * 12))), 7.5, top ? 0.97 : 0.93, 0);
        splitStitch(arc(cx, cy, r, a0, a1, Math.max(4, Math.ceil(Math.abs(a1 - a0) * r / 9))), 2.3, 0.84, 1);
      };
      // Four rings at the corners, the fifth laid over them.
      for (const q of [-1, 1]) for (const v of [-1, 1]) band(200 + q * dx, 300 + v * dy, r1, 0, 2 * Math.PI, false);
      band(200, 300, r0, 0, 2 * Math.PI, true);
      // Under and over: each corner ring comes back over the middle one once.
      const open = Math.acos((d * d + r1 * r1 - r0 * r0) / (2 * d * r1));
      for (const q of [-1, 1]) for (const v of [-1, 1]) {
        const cx = 200 + q * dx, cy = 300 + v * dy, to = Math.atan2(300 - cy, 200 - cx) + q * v * open;
        band(cx, cy, r1, to - 0.3, to + 0.3, false);
        // What each ring holds.
        for (let i = 0; i < 4; i++) leaf(pol(7, i * Math.PI / 2, cx, cy), pol(34, i * Math.PI / 2, cx, cy), 8, 0.95, 0);
        for (let i = 0; i < 4; i++) knot(...pol(26, Math.PI / 4 + i * Math.PI / 2, cx, cy), 3.6, 1);
        knot(cx, cy, 5, rich ? 3 : 2);
      }
      rosette(200, 300, 40, 8, Math.PI / 8, 3);
      bullionRing(200, 300, 11, 3);
      for (let i = 0; i < 8; i++) knot(...pol(58, i * Math.PI / 4), 3.6, i % 2 ? 0 : 2);
      // Pearls in the fields between, fleurons above and below.
      for (const q of [-1, 1]) { knot(200 + q * 112, 300, 5, 2); knot(200 + q * 136, 300, 3.6, 0); }
      for (const v of [-1, 1]) {
        const y = 300 + v * 190;
        knot(200, 300 + v * 122, 5, 2);
        knot(200, 300 + v * 150, 3.6, 0);
        for (const a of [-0.8, 0.8, 0]) leaf([200, y], [200 + 44 * Math.sin(a), y + v * (a ? 28 : 54)], a ? 7 : 9, 0.95, 0);
        knot(200, y, 5, 3);
        for (const q of [-1, 1]) knot(200 + q * 60, y + v * 36, 4, 0);
      }
    } },
];
const MORE_MOTIFS = [...MORE_MOTIFS_A, ...MORE_MOTIFS_B];

// Digitise a liturgical motif in hoop coordinates (400x600 units, y upwards).
// 102 families: 35 cross traditions (0..34), 19 Great Schema & sacred motifs (35..53)
// and the 48 of MORE_MOTIFS (54..101).
// A move without thread is a trim and jump, not a line across the work.
// style: 0 = white silk, 1 = linen, 2 = metallic ore, 3 = couched high-sheen metal.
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
  ...MORE_MOTIFS.map(m => m.name),
];
const PALETTES = [
  { name: 'Great Schema', silk: [1.0, 1.0, 1.0], ore: [1.0, 1.0, 1.0] },
  { name: 'Imperial Gold', silk: [1.02, 0.97, 0.88], ore: [1.28, 1.15, 0.85] },
  { name: 'Athonite Silver', silk: [0.94, 0.98, 1.06], ore: [0.96, 1.02, 1.16] },
  { name: 'Lenten Crimson', silk: [1.0, 0.96, 0.93], ore: [1.25, 0.34, 0.36] },
];

// A band has two coordinates: station i along its spine, and u across it
// from -1 to 1. The fill chooses penetrations in that space, not the outline
// or the thread. Each call to lay starts with a jump.
const BAND_FILLS = [
  { name: 'satin', sew(n, at, lay) {
    lay(Array.from({ length: n + 1 }, (_, i) => at(i, i % 2 ? 1 : -1)));
  } },
  { name: 'fishbone', sew(n, at, lay) {
    // Alternately reach from each edge past the midrib, leaning forward.
    const path = [];
    for (let i = 0; i <= n; i++) {
      const side = i % 2 ? 1 : -1;
      path.push(at(i, side), at(Math.min(n, i + 3), -0.12 * side));
    }
    lay(path);
  } },
  { name: 'long-and-short', sew(n, at, lay, radius) {
    // Run along the grain instead of across it. Stagger the joins on
    // neighbouring lanes, changing direction at each end.
    const lanes = Math.max(1, Math.ceil(2 * radius / 3));
    for (let k = 0; k <= lanes; k++) {
      const u = 2 * k / lanes - 1, path = [at(0, u)];
      for (let i = 1 + k % 4, j = k; i < n; i += j++ % 2 ? 3 : 5) path.push(at(i, u));
      path.push(at(n, u));
      lay(k % 2 ? path.reverse() : path);
    }
  } },
  { name: 'tatami', sew(n, at, lay, radius) {
    // Transverse brickwork with staggered interior tie-downs.
    const step = radius > 12 ? 2 : 1;
    const splits = Math.max(2, Math.ceil(radius / 6.5));
    const path = [];
    for (let i = 0; i <= n; i += step) {
      const shift = ((i % 3) - 1) * 0.22;
      const row = [];
      for (let k = 0; k <= splits; k++) {
        const u = k === 0 ? -1 : k === splits ? 1 : Math.max(-0.92, Math.min(0.92, 2 * k / splits - 1 + shift));
        row.push(at(i, u));
      }
      if ((i / step | 0) % 2) row.reverse();
      path.push(...row);
    }
    lay(path);
  } },
  { name: 'pattern darning', sew(n, at, lay, radius) {
    // Twill-stepped running dashes (nyz) along the grain inside fine selvedges.
    const lanes = Math.max(2, Math.ceil(2 * radius / 3.2));
    for (let k = 0; k <= lanes; k++) {
      const u = 2 * k / lanes - 1;
      if (k === 0 || k === lanes) {
        const rail = [];
        for (let i = 0; i <= n; i += 3) rail.push(at(i, u));
        if (n % 3) rail.push(at(n, u));
        lay(k ? rail.reverse() : rail, 2.8, 0.9);
      } else {
        for (let i = (k * 2) % 6; i < n; i += 6) {
          lay([at(i, u), at(Math.min(n, i + 4), u)], 3.3, 0.96);
        }
      }
    }
  } },
  { name: 'split shading', sew(n, at, lay, radius) {
    // Dense overlapping split-stitch (v raskol) lanes following the contour.
    const lanes = Math.max(2, Math.ceil(2 * radius / 3.2));
    for (let k = 0; k <= lanes; k++) {
      const u = 2 * k / lanes - 1;
      const shade = 0.78 + 0.22 * (1 - Math.abs(u));
      const pts = [];
      for (let i = 0; i <= n; i += 3) pts.push(at(i, u));
      if (n % 3) pts.push(at(n, u));
      if (k % 2) pts.reverse();
      for (let j = 1; j < pts.length; j++) {
        const a = pts[j - 1], b = pts[j];
        lay([a, b], 3.4, shade);
        if (j + 1 < pts.length) lay([[(a[0] + b[0]) * 0.5, (a[1] + b[1]) * 0.5], pts[j + 1]], 3.2, shade * 0.94);
      }
    }
  } },
  { name: 'chain-bordered', sew(n, at, lay, radius) {
    // Satin core framed by twin chain-stitch (tambur) selvedges.
    const core = Array.from({ length: n + 1 }, (_, i) => at(i, i % 2 ? 0.82 : -0.82));
    lay(core, 3.5, 0.94);
    for (const side of [-1, 1]) {
      const rail = [];
      for (let i = 0; i <= n; i += 3) rail.push(at(i, side));
      if (n % 3) rail.push(at(n, side));
      lay(side < 0 ? rail : rail.reverse(), 2.8, 1.0);
    }
  } },
  { name: 'seeded lattice', sew(n, at, lay, radius) {
    // Outline rails with criss-cross trellis ties across the band.
    for (const side of [-1, 1]) {
      const rail = [];
      for (let i = 0; i <= n; i += 2) rail.push(at(i, side));
      if (n % 2) rail.push(at(n, side));
      lay(side < 0 ? rail : rail.reverse(), 2.9, 0.96);
    }
    const stride = Math.max(2, Math.min(5, Math.round(radius * 0.45)));
    const diag1 = [], diag2 = [];
    for (let i = 0; i <= n; i += stride) {
      const s = ((i / stride | 0) % 2) ? 1 : -1;
      diag1.push(at(i, s * 0.92));
      diag2.push(at(i, -s * 0.92));
    }
    lay(diag1, 2.9, 0.92);
    lay(diag2.reverse(), 2.9, 0.88);
  } },
  { name: 'chevron satin', sew(n, at, lay) {
    // Rhythmic V-angled twill satin catching light symmetrically along the center ridge.
    const path = [];
    for (let i = 0; i < n; i++) {
      const a = Math.min(n, i + 1);
      if (i % 2 === 0) path.push(at(i, -1), at(a, 0), at(i, 1));
      else path.push(at(i, 1), at(a, 0), at(i, -1));
    }
    lay(path, 3.6, 0.98);
  } },
  { name: 'herringbone braid', sew(n, at, lay) {
    // Interlocking criss-cross Byzantine plait along the rails.
    const step = Math.max(2, Math.min(4, Math.floor(n / 6) || 2));
    const path = [];
    for (let i = 0; i <= n; i += step) {
      const nxt = Math.min(n, i + step);
      path.push(at(i, -0.95), at(nxt, 0.95), at(Math.max(0, nxt - 1), 0.95), at(Math.min(n, i + 1), -0.95));
    }
    lay(path, 3.3, 0.94);
  } },
  { name: 'byzantine brickwork', sew(n, at, lay, radius) {
    // Staggered masonry-course couching typical of liturgical goldwork bands.
    const lanes = Math.max(2, Math.ceil(2 * radius / 3.6));
    for (let k = 0; k <= lanes; k++) {
      const u = 2 * k / lanes - 1;
      const off = (k & 1) ? 2 : 0;
      const pts = [at(0, u)];
      for (let i = off + 4; i < n; i += 5) pts.push(at(i, u));
      pts.push(at(n, u));
      lay(k % 2 ? pts.reverse() : pts, 3.4, k % 2 ? 0.86 : 1.0);
    }
  } },
  { name: 'wave tatami', sew(n, at, lay, radius) {
    // Sinusoidally undulating shaded tatami that ripples with candle motion.
    const splits = Math.max(2, Math.ceil(radius / 5.5));
    const path = [];
    for (let i = 0; i <= n; i++) {
      const wave = 0.28 * Math.sin(i * 0.55);
      const row = [];
      for (let k = 0; k <= splits; k++) {
        const u = k === 0 ? -1 : k === splits ? 1 : Math.max(-0.9, Math.min(0.9, 2 * k / splits - 1 + wave));
        row.push(at(i, u));
      }
      if (i % 2) row.reverse();
      path.push(...row);
    }
    lay(path, 3.5, 0.96);
  } },
  { name: 'pearl-bordered satin', sew(n, at, lay) {
    // Crisp satin spine framed by beaded stipple rails.
    lay(Array.from({ length: n + 1 }, (_, i) => at(i, i % 2 ? 0.78 : -0.78)), 3.6, 0.96);
    for (const side of [-1, 1]) {
      for (let i = 1; i < n; i += 4) {
        lay([at(i, side * 0.95), at(Math.min(n, i + 1), side * 1.08), at(i, side * 0.95)], 3.2, 1.05);
      }
    }
  } },
  { name: 'counterchange checker', sew(n, at, lay) {
    // Alternating high-sheen and matte woven checkerboard blocks.
    const blk = Math.max(3, Math.min(6, Math.round(n / 6) || 3));
    for (let i = 0; i < n; i += blk) {
      const end = Math.min(n, i + blk);
      const hi = ((i / blk) | 0) % 2;
      const p1 = [], p2 = [];
      for (let j = i; j <= end; j++) {
        p1.push(at(j, j % 2 ? 0 : -1));
        p2.push(at(j, j % 2 ? 1 : 0));
      }
      lay(p1, 3.5, hi ? 1.02 : 0.72);
      lay(p2.reverse(), 3.5, hi ? 0.72 : 1.02);
    }
  } },
  { name: 'open honeycomb', sew(n, at, lay) {
    // Delicate open hexagonal lattice web bounded by twin silk rails.
    for (const side of [-1, 1]) {
      const rail = [];
      for (let i = 0; i <= n; i += 3) rail.push(at(i, side));
      if (n % 3) rail.push(at(n, side));
      lay(side < 0 ? rail : rail.reverse(), 2.8, 0.95);
    }
    const step = 3;
    for (let i = 0; i < n; i += step) {
      const m = Math.min(n, i + 1), e = Math.min(n, i + step);
      const s = ((i / step | 0) % 2) ? 1 : -1;
      lay([at(i, 0), at(m, s * 0.85), at(e, s * 0.85), at(e, 0)], 2.6, 0.92);
    }
  } },
  { name: 'couched parallel', sew(n, at, lay, radius) {
    // Long longitudinal silk strands tied down by periodic transverse couching bars.
    const lanes = Math.max(2, Math.ceil(2 * radius / 3.4));
    for (let k = 0; k <= lanes; k++) {
      const u = 2 * k / lanes - 1;
      const pts = [];
      for (let i = 0; i <= n; i += 4) pts.push(at(i, u));
      if (n % 4) pts.push(at(n, u));
      lay(k % 2 ? pts.reverse() : pts, 3.5, 0.96);
    }
    for (let i = 2; i < n; i += 5) lay([at(i, -1), at(i, 1)], 2.3, 1.0);
  } },
  { name: 'spiral conch', sew(n, at, lay) {
    // Cascading overlapped orbital scroll loops down the ribbon.
    const step = 3;
    const pts = [];
    for (let i = 0; i <= n; i += step) {
      const nxt = Math.min(n, i + step), mid = Math.min(n, i + 1);
      pts.push(at(i, -0.85), at(mid, 0.92), at(nxt, 0.4), at(mid, -0.5));
    }
    lay(pts, 3.2, 0.95);
  } },
  { name: 'feather plume', sew(n, at, lay) {
    // Central rachis spine with alternating outward-swept barbed silk blades.
    const spine = [];
    for (let i = 0; i <= n; i += 3) spine.push(at(i, 0));
    if (n % 3) spine.push(at(n, 0));
    lay(spine, 2.7, 0.90);
    for (let i = 0; i < n; i += 2) {
      const tip = Math.min(n, i + 2);
      lay([at(i, 0), at(tip, 1.0), at(i, 0), at(tip, -1.0)], 3.2, 0.98);
    }
  } },
  { name: 'diagonal twill', sew(n, at, lay) {
    // 45-degree stepped twill satin with alternating lustre.
    const path = [];
    for (let i = 0; i < n; i++) {
      const nxt = Math.min(n, i + 2);
      path.push(at(i, -1), at(nxt, 1));
    }
    lay(path, 3.6, 0.97);
  } },
  { name: 'sunburst fan', sew(n, at, lay) {
    // Paired radiating fan wedges alternating along the ribbon.
    const step = 4;
    for (let i = 0; i < n; i += step) {
      const mid = Math.min(n, i + 2), end = Math.min(n, i + step);
      const s = ((i / step | 0) % 2) ? 1 : -1;
      lay([at(mid, -s), at(i, s), at(mid, -s), at(mid, s), at(mid, -s), at(end, s)], 3.2, 0.98);
    }
  } },
];
const BAND_THREADS = [{ name: 'white silk', style: 0 }, { name: 'linen', style: 1 }];

// The one way to embroider: a tape of needle moves in a hoop 400 wide and
// 600 tall, y upwards, and the stitches every design is punched in.
function stitcher(dressing = null) {
  const tape = [];
  let last = [200, 300];
  const activeFill = dressing?.fill && dressing.fill !== BAND_FILLS[0] ? dressing.fill : null;
  const activeStyle = dressing?.thread ? dressing.thread.style : 0;
  const resolveStyle = (style) => (style === 0 && dressing ? activeStyle : style);
  const resolveFill = (style, fill, maxR) => {
    if (fill) return fill;
    if (style === 0 && activeFill && maxR >= 3.4) return activeFill;
    return BAND_FILLS[0];
  };
  let lastStyle = 0;
  function move(to, width = 0, silk = 1, style = 0) {
    const distance = Math.hypot(to[0] - last[0], to[1] - last[1]);
    if (distance > 0.01) {
      // Physical sewing choreography: smooth satin sweeps, deliberate bullion/pearl
      // coils, and crisp trim pauses when switching thread materials.
      let beats;
      if (!width) {
        beats = (style !== lastStyle ? 3.8 : 1.8) + distance / 22;
      } else {
        const heavy = style === 3 ? 1.32 : style === 4 ? 1.28 : style === 2 ? 1.12 : 1.0;
        const pace = distance > 14 ? 0.88 : distance < 4.2 ? 1.20 : 1.0;
        beats = heavy * pace;
        if (style !== lastStyle) beats += 1.4;
        lastStyle = style;
      }
      tape.push({ from: last, to, width, silk, style, beats });
    }
    last = to;
  }
  // Subdivide running stitches > 36px into realistic <= 14px penetrations while
  // preserving full-width transverse satin passes (<= 30px) in a single throw.
  function run(path, width, silk, bean = false, style = 0) {
    if (!path.length) return;
    move(path[0]);
    for (let i = 1; i < path.length; i++) {
      const target = path[i], start = last;
      const dist = Math.hypot(target[0] - start[0], target[1] - start[1]);
      const steps = width && dist > 36 ? Math.ceil(dist / 14) : 1;
      for (let s = 1; s <= steps; s++) {
        const t = s / steps;
        const point = steps === 1 ? target : [start[0] + (target[0] - start[0]) * t, start[1] + (target[1] - start[1]) * t];
        const prev = last;
        move(point, width, silk, style);
        if (bean) {
          move(prev, width, silk, style);
          move(point, width, silk, style);
        }
      }
    }
  }
  const samples = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n, i));
  // A centre walk to stabilise the wool, then alternating rail penetrations.
  // Split broad columns into staggered tatami rows to avoid long floats.
  function column(a, b, radius, flare = 0, silk = 1, style = 0) {
    const dx = b[0] - a[0], dy = b[1] - a[1], length = Math.hypot(dx, dy);
    if (length < 1e-4) return;
    const st = resolveStyle(style);
    const maxR = Math.max(radius, radius + flare);
    const fill = resolveFill(style, null, maxR);
    if (fill !== BAND_FILLS[0] && maxR <= 28) {
      ribbon([a, b], t => Math.max(0.8, radius + t * flare), silk, st, fill);
      return;
    }
    const point = (t, offset) => [a[0] + t * dx - offset * dy / length, a[1] + t * dy + offset * dx / length];
    const rail = t => radius + t * flare;
    run(samples(Math.ceil(length / 12), t => point(1 - t, 0)), 2.8, 0.46, false, st === 0 ? 1 : st);
    if (radius + flare <= 15) {
      run(samples(Math.ceil(length / 2.2), (t, i) => point(t, (i % 2 ? 1 : -1) * rail(t))), 3.7, silk, false, st);
    } else {
      const rows = Math.ceil(length / 3.2);
      for (let i = 0; i <= rows; i++) {
        const t = i / rows, w = rail(t);
        const row = [point(t, -w)];
        for (let x = -w + 6 + (i % 3) * 6; x < w - 3; x += 18) row.push(point(t, x));
        row.push(point(t, w));
        if (i % 2) row.reverse();
        for (const p of row) move(p, 3.5, silk, st);
      }
    }
  }
  // Curved satin ribbon along an arc (used for Chi-Rho loop & Seraph feathers).
  function curvedSatin(pts, r0, r1, silk = 0.94, style = 0) {
    if (pts.length < 2) return;
    const st = resolveStyle(style);
    const fill = resolveFill(style, null, Math.max(r0, r1));
    if (fill !== BAND_FILLS[0]) {
      ribbon(pts, t => r0 + (r1 - r0) * t, silk, st, fill);
      return;
    }
    run(pts, 2.6, 0.46, false, 1);
    const out = [];
    for (let i = 0; i < pts.length; i++) {
      const p0 = pts[Math.max(0, i - 1)], p1 = pts[Math.min(pts.length - 1, i + 1)];
      const dx = p1[0] - p0[0], dy = p1[1] - p0[1], len = Math.hypot(dx, dy) || 1;
      const t = i / (pts.length - 1), w = r0 + (r1 - r0) * t, s = i % 2 ? 1 : -1;
      out.push([pts[i][0] - s * w * dy / len, pts[i][1] + s * w * dx / len]);
    }
    run(out, 3.7, silk, false, st);
  }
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
  // French knot / pearl spiral (white knots use style 4 for pearlescent nacre sheen).
  function knot(x, y, r, style = 2) {
    const st = style === 0 ? 4 : style;
    const pts = samples(14, t => {
      const a = 4.2 * Math.PI * t, rr = r * (1 - 0.82 * t);
      return [x + rr * Math.cos(a), y + rr * Math.sin(a)];
    });
    run(pts, 3.3, st === 4 ? 1.04 : 0.95, false, st);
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
  // What the later motifs are drawn with. A point at radius r and angle a; an arc; a spiral.
  const pol = (r, a, cx = 200, cy = 300) => [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  const arc = (cx, cy, r, a0, a1, n = 24) => samples(n, t => [cx + r * Math.cos(a0 + (a1 - a0) * t), cy + r * Math.sin(a0 + (a1 - a0) * t)]);
  // A spiral from radius r0 at angle a0 to r1 at a1.
  const spiral = (cx, cy, r0, r1, a0, a1, n = 48) => samples(n, t => {
    const r = r0 + (r1 - r0) * t, a = a0 + (a1 - a0) * t;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  });
  // A smooth curve through the points given.
  const curve = (pts, n = 8) => {
    const out = [], m = pts.length - 1;
    for (let i = 0; i < m; i++) {
      const a = pts[Math.max(0, i - 1)], b = pts[i], c = pts[i + 1], d = pts[Math.min(m, i + 2)];
      for (let k = 0; k < n; k++) {
        const t = k / n, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)));
      }
    }
    out.push(pts[m]);
    return out;
  };
  // Resample a polyline to even needle spacing.
  const dense = (pts, step = 2.2) => {
    const acc = [0];
    for (let i = 1; i < pts.length; i++) acc.push(acc[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const total = acc[acc.length - 1], n = Math.max(2, Math.ceil(total / step)), out = [];
    for (let k = 0, i = 1; k <= n; k++) {
      const d = total * k / n;
      while (i < pts.length - 1 && acc[i] < d) i++;
      const u = (d - acc[i - 1]) / Math.max(1e-6, acc[i] - acc[i - 1]);
      out.push([pts[i - 1][0] + u * (pts[i][0] - pts[i - 1][0]), pts[i - 1][1] + u * (pts[i][1] - pts[i - 1][1])]);
    }
    return out;
  };
  // Resample once; the centre walk and both rails share the same stations.
  const ribbon = (spine, wf, silk = 0.95, style = 0, fill = null) => {
    const pts = dense(spine), n = pts.length - 1;
    const st = resolveStyle(style);
    run(pts.filter((_, i) => i % 4 === 0 || i === n).reverse(), 2.6, 0.46, false, 1);
    let radius = 0;
    const rails = pts.map((_, i) => {
      const p0 = pts[Math.max(0, i - 1)], p1 = pts[Math.min(n, i + 1)];
      const dx = p1[0] - p0[0], dy = p1[1] - p0[1], l = Math.hypot(dx, dy) || 1;
      const w = typeof wf === 'function' ? wf(i / n) : wf;
      radius = Math.max(radius, w);
      return [-w * dy / l, w * dx / l];
    });
    const usedFill = resolveFill(style, fill, radius);
    const at = (i, u) => [pts[i][0] + u * rails[i][0], pts[i][1] + u * rails[i][1]];
    usedFill.sew(n, at, (path, w = 3.7, sk = silk) => run(path, w, sk, false, st), radius);
  };
  // A pointed leaf from a to b, bowed sideways by bend.
  const leaf = (a, b, w, silk = 0.95, style = 0, bend = 0, fill = null) => {
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
    ribbon(samples(12, t => {
      const c = bend * Math.sin(Math.PI * t);
      return [a[0] + dx * t - c * dy / l, a[1] + dy * t + c * dx / l];
    }), t => 0.7 + w * Math.pow(Math.sin(Math.PI * t), 0.75), silk, style, fill);
  };
  const dress = (fill, thread) => ({
    band: (path, width, silk) => ribbon(path, width, silk, thread.style, fill),
    petal: (a, b, width, silk, bend) => leaf(a, b, width, silk, thread.style, bend, fill),
  });
  // Sew Church Slavonic text directly from compiled Monomakh vector glyph outlines.
  const sewText = (text, cx, cy, high, maxWidth = Infinity, style = 0, silk = 1.3, clip = null) => {
    if (typeof GLYPHS === 'undefined' || !text) return;
    const entries = [];
    let totalAdv = 0;
    for (const ch of text) {
      const g = GLYPHS.g[ch];
      const adv = g ? g[0] : 360;
      entries.push({ g, x: totalAdv });
      totalAdv += adv;
    }
    if (!totalAdv) return;
    let sc = high / GLYPHS.cap;
    if (totalAdv * sc > maxWidth) sc = maxWidth / totalAdv;
    const x0 = cx - 0.5 * totalAdv * sc;
    const y0 = cy - 0.5 * GLYPHS.cap * sc;
    const ang = 0.35, ca = Math.cos(ang), sa = Math.sin(ang);
    const gap = 1.45, pitch = 9;
    const inClip = clip ? (px, py) => px >= clip[0] && px <= clip[2] && py >= clip[1] && py <= clip[3] : null;
    for (const { g, x } of entries) {
      if (!g || !g[1].length) continue;
      const gx = x0 + x * sc;
      if (clip && (gx + g[0] * sc < clip[0] - 8 || gx > clip[2] + 8)) continue;
      const polys = [];
      let vMin = Infinity, vMax = -Infinity;
      for (const c of g[1]) {
        const p = new Float32Array(c.length);
        for (let i = 0; i < c.length; i += 2) {
          const px = gx + c[i] * sc, py = y0 + c[i + 1] * sc;
          const u = px * ca + py * sa, v = -px * sa + py * ca;
          p[i] = u; p[i + 1] = v;
          if (v < vMin) vMin = v;
          if (v > vMax) vMax = v;
        }
        polys.push(p);
      }
      let back = false;
      const xs = [];
      for (let v = vMin + gap * 0.5; v < vMax; v += gap) {
        xs.length = 0;
        for (const p of polys) {
          const n = p.length;
          for (let i = 0; i < n; i += 2) {
            const j = (i + 2) % n;
            const v0 = p[i + 1], v1 = p[j + 1];
            if ((v0 <= v && v < v1) || (v1 <= v && v < v0)) {
              xs.push(p[i] + (p[j] - p[i]) * (v - v0) / (v1 - v0));
            }
          }
        }
        if (xs.length < 2) continue;
        xs.sort((a, b) => a - b);
        for (let k = 0; k + 1 < xs.length; k += 2) {
          let a = xs[k], b = xs[k + 1];
          if (b - a < 0.7) { a -= 0.35; b += 0.35; }
          const us = [a];
          for (let u = a + pitch; u < b - 2; u += pitch) us.push(u);
          us.push(b);
          if (back) us.reverse();
          const f0x = us[0] * ca - v * sa, f0y = us[0] * sa + v * ca;
          if (inClip && !inClip(f0x, f0y)) {
            let started = false;
            for (let t = 0; t < us.length; t++) {
              const px = us[t] * ca - v * sa, py = us[t] * sa + v * ca;
              if (!inClip(px, py)) { started = false; continue; }
              if (!started) { move([px, py]); started = true; }
              else move([px, py], 2.0, silk, style);
            }
            continue;
          }
          if (Math.hypot(f0x - last[0], f0y - last[1]) <= 2.2) move([f0x, f0y], 2.0, silk, style);
          else move([f0x, f0y]);
          for (let t = 1; t < us.length; t++) {
            const px = us[t] * ca - v * sa, py = us[t] * sa + v * ca;
            if (inClip && !inClip(px, py)) break;
            move([px, py], 2.0, silk, style);
          }
        }
        back = !back;
      }
    }
  };
  // A satin ellipse, rx along the angle and ry across it.
  const oval = (x, y, rx, ry, ang = 0, silk = 0.95, style = 0) => {
    const c = Math.cos(ang), q = Math.sin(ang);
    ribbon([[x - rx * c, y - rx * q], [x + rx * c, y + rx * q]], t => 0.8 + ry * Math.sqrt(Math.max(0, 1 - (2 * t - 1) ** 2)), silk, style);
  };
  const disc = (x, y, r, silk = 0.95, style = 0) => oval(x, y, r, r, Math.PI / 2, silk, style);
  // Petals about a pearl.
  const rosette = (x, y, r, n = 6, rot = 0, heart = 3) => {
    for (let i = 0; i < n; i++) {
      const a = rot + 2 * Math.PI * i / n;
      oval(x + 0.6 * r * Math.cos(a), y + 0.6 * r * Math.sin(a), 0.4 * r, Math.min(0.3 * r, 1.7 * r / n), a, i % 2 ? 0.9 : 0.97, 0);
    }
    knot(x, y, Math.max(3.5, 0.24 * r), heart);
  };
  // Satin thrown from side to side of a line f gives.
  const zig = (n, f, silk = 0.96, style = 0) => run(samples(n, (t, i) => f(t, i % 2 ? 1 : -1)), 3.7, silk, false, style);
  // A solid ellipse in satin.
  const ellipse = (cx, cy, rx, ry, rot = 0, silk = 0.96, style = 0) => {
    const c = Math.cos(rot), d = Math.sin(rot);
    zig(Math.max(4, Math.ceil(rx / 1.1)), (t, sd) => {
      const u = 2 * t - 1, v = sd * ry * Math.sqrt(Math.max(0, 1 - u * u));
      return [cx + rx * u * c - v * d, cy + rx * u * d + v * c];
    }, silk, style);
  };
  // Tatami between the two edges f gives, row by row up from y0 to y1.
  const tatami = (y0, y1, f, silk = 0.94, style = 0) => {
    const rows = Math.ceil(Math.abs(y1 - y0) / 3);
    for (let i = 0; i <= rows; i++) {
      const y = y0 + (y1 - y0) * i / rows, [l, r] = f(i / rows);
      const row = [[l, y]];
      for (let x = l + 8 + (i % 3) * 6; x < r - 4; x += 20) row.push([x, y]);
      row.push([r, y]);
      if (i % 2) row.reverse();
      row.forEach((p, k) => move(p, k || i ? 3.6 : 0, silk, style));
    }
  };
  // True topological over/under interlace crossing solver (pletenie / Celtic knotwork).
  // Finds all geometric strand intersections, 2-colors crossings by BFS along
  // each strand for strictly alternating over/under parity, carves shadowed
  // tuck gaps in every under-strand, and sews over-bridges cleanly on top.
  const interlace = (rawLoops, width = 7.5, silk = 0.96, style = 0, gap = width * 1.15) => {
    const paths = rawLoops.map(p => dense(p, 4.2)).filter(p => p.length >= 3);
    const arcS = paths.map(pts => {
      const s = [0];
      for (let i = 1; i < pts.length; i++) s.push(s[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
      return s;
    });
    const closed = paths.map(pts => Math.hypot(pts[0][0] - pts.at(-1)[0], pts[0][1] - pts.at(-1)[1]) < 6);
    const crossings = [];
    for (let a = 0; a < paths.length; a++) {
      const pa = paths[a], na = pa.length - 1;
      for (let b = a; b < paths.length; b++) {
        const pb = paths[b], nb = pb.length - 1;
        for (let i = 0; i < na; i++) {
          const [x1, y1] = pa[i], [x2, y2] = pa[i + 1];
          const jStart = a === b ? i + 4 : 0;
          for (let j = jStart; j < nb; j++) {
            if (a === b && closed[a] && i < 3 && j > na - 4) continue;
            const [x3, y3] = pb[j], [x4, y4] = pb[j + 1];
            const denom = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4);
            if (Math.abs(denom) < 1e-6) continue;
            const t = ((x1 - x3) * (y3 - y4) - (y1 - y3) * (x3 - x4)) / denom;
            const u = -((x1 - x2) * (y1 - y3) - (y1 - y2) * (x1 - x3)) / denom;
            if (t >= 0 && t <= 1 && u >= 0 && u <= 1) {
              const sA = arcS[a][i] + t * (arcS[a][i + 1] - arcS[a][i]);
              const sB = arcS[b][j] + u * (arcS[b][j + 1] - arcS[b][j]);
              const near = crossings.some(c =>
                (c.a === a && Math.abs(c.sA - sA) < 5) || (c.b === b && Math.abs(c.sB - sB) < 5));
              if (!near) crossings.push({ a, b, sA, sB, overA: -1 });
            }
          }
        }
      }
    }
    if (!crossings.length) { for (const p of paths) ribbon(p, width, silk, style); return; }
    const onPath = paths.map(() => []);
    crossings.forEach((c, ci) => {
      onPath[c.a].push({ ci, s: c.sA, side: 0 });
      onPath[c.b].push({ ci, s: c.sB, side: 1 });
    });
    for (const list of onPath) list.sort((u, v) => u.s - v.s);
    const adj = crossings.map(() => []);
    for (let p = 0; p < paths.length; p++) {
      const list = onPath[p], m = list.length;
      for (let k = 0; k < m; k++) {
        const nxt = k + 1 < m ? k + 1 : (closed[p] && m > 1 ? 0 : -1);
        if (nxt < 0) continue;
        const u = list[k], v = list[nxt];
        // u and v must have opposite over/under status on strand p.
        const sameRel = u.side === v.side ? 1 : 0; // 1 => overA[v] = 1 - overA[u], 0 => overA[v] = overA[u]
        adj[u.ci].push([v.ci, sameRel]);
        adj[v.ci].push([u.ci, sameRel]);
      }
    }
    for (let ci = 0; ci < crossings.length; ci++) {
      if (crossings[ci].overA >= 0) continue;
      crossings[ci].overA = 1;
      const q = [ci];
      while (q.length) {
        const cur = q.shift(), val = crossings[cur].overA;
        for (const [nb, flip] of adj[cur]) {
          if (crossings[nb].overA < 0) {
            crossings[nb].overA = flip ? 1 - val : val;
            q.push(nb);
          }
        }
      }
    }
    const sampleArc = (pts, ss, a0, a1) => {
      const out = [];
      const L = ss.at(-1);
      const clampS = (v) => Math.max(0, Math.min(L, v));
      const interp = (sv) => {
        sv = clampS(sv);
        let lo = 0, hi = ss.length - 1;
        while (lo + 1 < hi) { const mid = (lo + hi) >> 1; if (ss[mid] <= sv) lo = mid; else hi = mid; }
        const span = ss[lo + 1] - ss[lo] || 1, u = (sv - ss[lo]) / span;
        return [pts[lo][0] + u * (pts[lo + 1][0] - pts[lo][0]), pts[lo][1] + u * (pts[lo + 1][1] - pts[lo][1])];
      };
      const steps = Math.max(3, Math.ceil((a1 - a0) / 3.8));
      for (let k = 0; k <= steps; k++) out.push(interp(a0 + (a1 - a0) * k / steps));
      return out;
    };
    const overBridges = [];
    for (let p = 0; p < paths.length; p++) {
      const L = arcS[p].at(-1), cuts = [];
      for (const item of onPath[p]) {
        const c = crossings[item.ci];
        const isOver = item.side === 0 ? c.overA === 1 : c.overA === 0;
        if (!isOver) {
          const lo = item.s - gap, hi = item.s + gap;
          if (closed[p] && lo < 0) { cuts.push([0, hi], [L + lo, L]); }
          else if (closed[p] && hi > L) { cuts.push([lo, L], [0, hi - L]); }
          else cuts.push([Math.max(0, lo), Math.min(L, hi)]);
        } else {
          const lo = Math.max(0, item.s - gap * 1.2), hi = Math.min(L, item.s + gap * 1.2);
          if (hi - lo > 4) overBridges.push(sampleArc(paths[p], arcS[p], lo, hi));
        }
      }
      cuts.sort((u, v) => u[0] - v[0]);
      const merged = [];
      for (const iv of cuts) {
        if (!merged.length || iv[0] > merged.at(-1)[1]) merged.push([...iv]);
        else merged.at(-1)[1] = Math.max(merged.at(-1)[1], iv[1]);
      }
      let cur = 0;
      for (const [lo, hi] of merged) {
        if (lo - cur > 4.5) {
          const seg = sampleArc(paths[p], arcS[p], cur, lo);
          ribbon(seg, width, silk, style);
          if (seg.length >= 2) run([seg.at(-2), seg.at(-1)], 2.4, 0.52, false, 1);
        }
        cur = Math.max(cur, hi);
      }
      if (L - cur > 4.5) {
        const seg = sampleArc(paths[p], arcS[p], cur, L);
        ribbon(seg, width, silk, style);
      }
    }
    // Sew over-bridges strictly AFTER all under-strands so GPU relief & .dst order match.
    for (const br of overBridges) ribbon(br, width, silk, style);
  };
  return {
    tape, dress, sewText, at: () => last,
    move, run, samples, column, curvedSatin, couchedBar, bullion, bullionRing, splitStitch, chainStitch, longShortRibbon,
    ring, braidRing, knot, glory, volute, interlace,
    pol, arc, spiral, curve, dense, ribbon, leaf, oval, disc, rosette, zig, ellipse, tatami,
  };
}

// Pick a fill and base thread independently of `seed % N_FAM`. Classic satin
// appears oftener (~28%) and white silk ~65%, preserving Great Schema restraint.
function pickDressing(seed, override = null) {
  let fillIdx, threadIdx;
  if (override) {
    fillIdx = override.fill | 0;
    threadIdx = override.thread | 0;
  } else {
    const rFill = chance(seed, 0, 0, 17);
    fillIdx = rFill < 0.28 ? 0 : 1 + Math.floor(((rFill - 0.28) / 0.72) * (BAND_FILLS.length - 1));
    threadIdx = chance(seed, 0, 0, 18) < 0.65 ? 0 : 1;
  }
  return { fill: BAND_FILLS[fillIdx], thread: BAND_THREADS[threadIdx] };
}

// Twelve 6x6 macro-vestment chapters giving the infinite robe large-scale
// regional liturgical coherence (border rhythm, frame style, diaper density,
// and tradition affinity) when zoomed out or gliding at speed.
const ZONE_NAMES = [
  'Analav', 'Polystavrion', 'Vazon', 'Psalter',
  'Novgorod Cathedral', 'Athonite Goldwork', 'Byzantine Girih', 'Seraphic Choir',
  'Kyivan Baroque', 'Caucasus Khachkar', 'Lenten Austerity', 'Galician Ruzha',
];
const ZONE_TRADITIONS = [
  [0, 6, 8, 10],  // 0 Analav
  [0, 1, 5, 9],   // 1 Polystavrion
  [2, 3, 5, 8],   // 2 Vazon
  [6, 11, 0, 4],  // 3 Psalter
  [10, 0, 4, 11], // 4 Novgorod Cathedral
  [0, 1, 4, 10],  // 5 Athonite Goldwork
  [9, 5, 1, 3],   // 6 Byzantine Girih
  [8, 7, 1, 11],  // 7 Seraphic Choir
  [2, 11, 10, 4], // 8 Kyivan Baroque
  [0, 5, 9, 2],   // 9 Caucasus Khachkar
  [0, 6, 3, 11],  // 10 Lenten Austerity
  [3, 2, 5, 9],   // 11 Galician Ruzha
];
function zoneOf(x, y, part) {
  return Math.floor(chance(Math.floor(x / 6), Math.floor(y / 6), part, 53) * ZONE_NAMES.length);
}

// Parse a printed Grift S-expression string into nested JS arrays/strings/numbers.
function parseSexpr(src) {
  const toks = src.match(/"(?:\\.|[^"\\])*"|\(|\)|[^\s()]+/g);
  if (!toks) return null;
  let pos = 0;
  const read = () => {
    if (pos >= toks.length) return null;
    const t = toks[pos++];
    if (t === '(') {
      const list = [];
      while (pos < toks.length && toks[pos] !== ')') list.push(read());
      if (toks[pos] === ')') pos++;
      return list;
    }
    if (t.startsWith('"')) { try { return JSON.parse(t); } catch { return t.slice(1, -1); } }
    const n = Number(t);
    return Number.isFinite(n) && t !== '' ? n : t;
  };
  return read();
}

// Compile a homoiconic Grift embroidery S-expression ("embroidery" (cmd ...) ...)
// into a real stitch tape with full silk/linen/metal shading and Tajima .dst export.
function punchSexpr(expr, x, y, part) {
  if (!Array.isArray(expr) || String(expr[0]).toLowerCase() !== 'embroidery') return null;
  const tools = stitcher();
  const { column, ring, braidRing, leaf, knot, ribbon, interlace, pol, arc, samples, sewText } = tools;
  const num = (v, d) => (typeof v === 'number' && Number.isFinite(v) ? v : d);
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  let cmds = 0;
  for (let i = 1; i < expr.length && i < 64; i++) {
    const item = expr[i];
    if (!Array.isArray(item) || !item.length) continue;
    const op = String(item[0]).toLowerCase();
    const st = clamp(Math.round(num(item.at(-1), 0)), 0, 3);
    if (op === 'cross') {
      const cx = clamp(num(item[1], 200), 60, 340), cy = clamp(num(item[2], 300), 80, 520);
      const len = clamp(num(item[3], 92), 18, 155), w = clamp(num(item[4], 11), 3, 22);
      const s = clamp(Math.round(num(item[5], 0)), 0, 3);
      column([cx, cy - len], [cx, cy + len], w, 0, 0.97, s);
      column([cx - len * 0.78, cy], [cx + len * 0.78, cy], w, 0, 0.97, s);
      knot(cx, cy, Math.max(4, w * 0.55), s >= 2 ? 3 : 2);
      cmds++;
    } else if (op === 'ring') {
      ring(clamp(num(item[1], 200), 50, 350), clamp(num(item[2], 300), 60, 540), clamp(num(item[3], 100), 12, 165), false, clamp(Math.round(num(item[4], 2)), 0, 3));
      cmds++;
    } else if (op === 'braid') {
      braidRing(clamp(num(item[1], 200), 50, 350), clamp(num(item[2], 300), 60, 540), clamp(num(item[3], 115), 24, 165), clamp(Math.round(num(item[4], 2)), 0, 3));
      cmds++;
    } else if (op === 'star') {
      const cx = clamp(num(item[1], 200), 60, 340), cy = clamp(num(item[2], 300), 80, 520);
      const r = clamp(num(item[3], 82), 16, 155), pts = clamp(Math.round(num(item[4], 8)), 3, 16);
      const s = clamp(Math.round(num(item[5], 0)), 0, 3);
      for (let k = 0; k < pts; k++) {
        const a = Math.PI / 2 + k * 2 * Math.PI / pts;
        leaf([cx, cy], [cx + r * Math.cos(a), cy + r * Math.sin(a)], Math.max(5, r * 0.16), 0.96, s);
      }
      knot(cx, cy, 5.5, 3);
      cmds++;
    } else if (op === 'interlace') {
      const cx = clamp(num(item[1], 200), 70, 330), cy = clamp(num(item[2], 300), 90, 510);
      const r = clamp(num(item[3], 76), 24, 130), lobes = clamp(Math.round(num(item[4], 4)), 3, 6);
      const s = clamp(Math.round(num(item[5], 0)), 0, 3);
      const loops = [];
      for (let k = 0; k < lobes; k++) {
        const a = Math.PI / 2 + k * 2 * Math.PI / lobes;
        loops.push(arc(cx + r * 0.56 * Math.cos(a), cy + r * 0.56 * Math.sin(a), r * 0.68, 0, 2 * Math.PI, 44));
      }
      interlace(loops, 7.2, 0.96, s);
      cmds++;
    } else if (op === 'leaf') {
      leaf([clamp(num(item[1], 200), 30, 370), clamp(num(item[2], 240), 40, 560)],
           [clamp(num(item[3], 200), 30, 370), clamp(num(item[4], 360), 40, 560)],
           clamp(num(item[5], 10), 3, 24), 0.96, clamp(Math.round(num(item[6], 0)), 0, 3));
      cmds++;
    } else if (op === 'column') {
      column([clamp(num(item[1], 140), 30, 370), clamp(num(item[2], 300), 40, 560)],
             [clamp(num(item[3], 260), 30, 370), clamp(num(item[4], 300), 40, 560)],
             clamp(num(item[5], 9), 3, 20), 0, 0.96, clamp(Math.round(num(item[6], 0)), 0, 3));
      cmds++;
    } else if (op === 'knot') {
      knot(clamp(num(item[1], 200), 30, 370), clamp(num(item[2], 300), 40, 560), clamp(num(item[3], 6), 2.5, 16), clamp(Math.round(num(item[4], 3)), 0, 3));
      cmds++;
    } else if (op === 'pol') {
      const cx = clamp(num(item[1], 200), 60, 340), cy = clamp(num(item[2], 300), 80, 520);
      const r = clamp(num(item[3], 90), 16, 155), sides = clamp(Math.round(num(item[4], 6)), 3, 12);
      ribbon(samples(sides, t => pol(r, Math.PI / 2 + t * 2 * Math.PI, cx, cy)), 6.5, 0.96, st);
      cmds++;
    } else if (op === 'text' && typeof item[1] === 'string') {
      sewText(item[1].toUpperCase(), clamp(num(item[2], 200), 60, 340), clamp(num(item[3], 455), 70, 540), clamp(num(item[4], 28), 14, 52), 280, clamp(Math.round(num(item[5], 0)), 0, 3), 1.25);
      cmds++;
    }
  }
  if (!cmds) return null;
  const borders = punchBorders(x, y, part, true);
  const design = placed(tools.tape, 0.86, EDGE + 28, EDGE + 42);
  if (borders.length && design.length && !design[0].width) design[0].from = borders.at(-1).to;
  const count = borders.length + design.length;
  const moves = new Float32Array(7 * count), clock = new Float64Array(count + 1);
  const densAcc = new Float32Array(96);
  let i = 0, sewnCount = 0;
  for (const tape of [borders, design]) for (const s of tape) {
    const [x0, y0] = s.from, [x1, y1] = s.to, w = s.width, st = s.style || 0;
    moves.set([x0, y0, x1, y1, w, s.silk, st], i * 7);
    clock[i + 1] = clock[i] + s.beats;
    if (w > 0) {
      sewnCount++;
      const gx = Math.floor(((x0 + x1) * 0.5) / 50), gy = Math.floor(((y0 + y1) * 0.5) / 50);
      if (gx >= 0 && gx < 8 && gy >= 0 && gy < 12) densAcc[gy * 8 + gx] += Math.hypot(x1 - x0, y1 - y0) * w * ((st === 2 || st === 3) ? 1.8 : 1.0);
    }
    i++;
  }
  const density = new Uint8Array(96);
  for (let k = 0; k < 96; k++) density[k] = Math.min(255, Math.round(densAcc[k] / 36));
  return {
    moves, clock, ore: 1, density,
    meta: {
      name: 'Grift Lisp Embroidery',
      technique: `${cmds} homoiconic S-expr forms`,
      layout: 'Custom REPL Panel',
      zone: 'Grift',
      oreName: 'gold',
      stitches: sewnCount,
    },
  };
}

// Fast online worker critic (< 0.4ms): ensures live-synthesized hybrid motifs
// satisfy Great Schema bounds, max float length, stitch count, and metallic restraint.
function fastCritic(tape) {
  let sewn = 0, metal = 0, maxFloat = 0;
  let minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
  for (let i = 0; i < tape.length; i++) {
    const s = tape[i];
    if (!s.width) continue;
    const x0 = s.from[0], y0 = s.from[1], x1 = s.to[0], y1 = s.to[1];
    if (!Number.isFinite(x0) || !Number.isFinite(y0) || !Number.isFinite(x1) || !Number.isFinite(y1)) return false;
    const len = Math.hypot(x1 - x0, y1 - y0);
    if (len > maxFloat) maxFloat = len;
    if (x0 < minX) minX = x0; if (x0 > maxX) maxX = x0;
    if (x1 < minX) minX = x1; if (x1 > maxX) maxX = x1;
    if (y0 < minY) minY = y0; if (y0 > maxY) maxY = y0;
    if (y1 < minY) minY = y1; if (y1 > maxY) maxY = y1;
    sewn++;
    if (s.style === 2 || s.style === 3) metal++;
  }
  return sewn >= 420 && sewn <= 14000 && maxFloat <= 38
      && minX >= 10 && maxX <= 390 && minY >= 14 && maxY <= 586
      && metal / sewn <= 0.44;
}

const HYBRID_SURROUNDS = [
  'braided nimbus', 'pearl aureole', 'kokoshnik arch', 'sanctuary columns',
  'octagonal plaque', 'vesica mandorla', 'scalloped halo', 'girih octagram',
  'siyanie glory', 'laurel wreath',
];

// Live compositional motif synthesizer: fuses an architectural/celestial surround
// with a freshly mutated 12-tradition grammar core + any of 20 historical fills,
// gated live by fastCritic (falling back to punchCorpus if rejected).
function punchHybrid(seed, zone = -1) {
  const allowed = zone >= 0 ? ZONE_TRADITIONS[zone % ZONE_TRADITIONS.length] : [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
  for (let attempt = 0; attempt < 2; attempt++) {
    const s = (seed + attempt * 2654435761) >>> 0;
    const want = allowed[Math.floor(chance(s, zone, attempt, 95) * allowed.length)];
    // Pick a verified corpus parent from that tradition and mutate 1-3 genes + fill live!
    let count = 0;
    for (let i = 0; i < CORPUS.length; i++) if (CORPUS[i][0] === want) count++;
    let pick = Math.floor(chance(s, attempt, 0, 96) * Math.max(1, count));
    let parent = CORPUS[0];
    for (let i = 0; i < CORPUS.length; i++) {
      if (CORPUS[i][0] === want && pick-- === 0) { parent = CORPUS[i]; break; }
    }
    const g = parent.slice();
    g[2] = (g[2] + ((s >>> 2) % 3)) % 3;
    g[4] = (g[4] + ((s >>> 5) % 3)) % 3;
    g[7] = (s >>> 8) % BAND_FILLS.length;
    g[8] = chance(s, attempt, 1, 97) < 0.72 ? 0 : 1;
    g[9] = (s >>> 13) & 1;

    const dressing = { fill: BAND_FILLS[g[7]], thread: BAND_THREADS[g[8]] };
    const coreTools = stitcher(dressing);
    punchGrammar(g, coreTools);

    const surKind = (s >>> 15) % HYBRID_SURROUNDS.length;
    const metal = g[9] ? 3 : 2;
    const outer = stitcher(dressing);
    const { samples, column, ribbon, leaf, knot, ring, braidRing, bullionRing, splitStitch, interlace, pol, arc } = outer;
    const CX = 200, CY = 300, TAU = 2 * Math.PI;
    // Scale core cleanly to 0.78 inside architectural/closed surrounds so zero collisions occur.
    const coreScaled = placed(coreTools.tape, 0.78, CX * 0.22, CY * 0.22);

    if (surKind === 0) {
      braidRing(CX, CY, 150, 2);
      for (const sy of [-1, 1]) knot(CX, CY + sy * 172, 4.4, metal);
    } else if (surKind === 1) {
      ring(CX, CY, 148, false, 2);
      for (let i = 0; i < 16; i++) knot(...pol(156, i * TAU / 16, CX, CY), 3.4, i % 2 ? 0 : metal);
    } else if (surKind === 2) {
      // Kokoshnik ogee sanctuary arch framing the core
      for (const q of [-1, 1]) column([CX + q * 144, 92], [CX + q * 144, 378], 5.6, 0, 0.94, 0);
      ribbon(samples(24, t => {
        const u = (t - 0.5) * 2, au = Math.abs(u);
        return [CX + u * 144, 378 + 112 * Math.pow(1 - au, 0.65) * (1 + 0.22 * Math.sin(Math.PI * (1 - au)))];
      }), 6.4, 0.96, 0);
      column([CX - 152, 86], [CX + 152, 86], 5.2, 0, 0.94, 2);
      knot(CX, 502, 5.0, metal);
    } else if (surKind === 3) {
      // Twin braided columns + top/bottom architraves
      for (const q of [-1, 1]) {
        const x = CX + q * 146;
        column([x, 96], [x, 504], 5.2, 0, 0.94, 0);
        ribbon(samples(26, t => [x + 8 * Math.sin(t * TAU * 4), 106 + t * 388]), 2.4, 0.9, 2);
      }
      column([CX - 154, 92], [CX + 154, 92], 5.0, 0, 0.95, 0);
      column([CX - 154, 508], [CX + 154, 508], 5.0, 0, 0.95, 0);
    } else if (surKind === 4) {
      // Octagonal liturgical plaque
      ribbon(samples(8, t => [CX + 148 * Math.cos(Math.PI / 8 + t * TAU), CY + 216 * Math.sin(Math.PI / 8 + t * TAU)]), 6.0, 0.96, 0);
      ribbon(samples(8, t => [CX + 136 * Math.cos(Math.PI / 8 + t * TAU), CY + 202 * Math.sin(Math.PI / 8 + t * TAU)]), 2.5, 0.9, 2);
    } else if (surKind === 5) {
      // Vesica mandorla halo
      for (const q of [-1, 1]) {
        ribbon(samples(28, t => [CX + q * 144 * Math.sin(Math.PI * t), CY + 224 * Math.cos(Math.PI * t)]), 6.2, 0.96, 0);
        ribbon(samples(24, t => [CX + q * 130 * Math.sin(Math.PI * t), CY + 208 * Math.cos(Math.PI * t)]), 2.4, 0.9, 2);
      }
      for (const sy of [-1, 1]) knot(CX, CY + sy * 230, 4.6, metal);
    } else if (surKind === 6) {
      // Scalloped 12-lobe halo
      ribbon(samples(72, t => {
        const a = t * TAU, r = 144 + 12 * Math.abs(Math.sin(6 * a));
        return [CX + r * Math.cos(a), CY + r * Math.sin(a)];
      }), 5.2, 0.96, 0);
      for (let i = 0; i < 12; i++) knot(...pol(162, (i + 0.5) * TAU / 12, CX, CY), 3.2, i % 2 ? 0 : metal);
    } else if (surKind === 7) {
      // Topological interlaced 8-point Girih star frame around the core
      const sq = (rot) => samples(4, t => pol(156, rot + t * TAU, CX, CY));
      interlace([sq(0), sq(Math.PI / 4)], 5.6, 0.96, 0);
    } else if (surKind === 8) {
      // Radiant siyanie glory beams radiating cleanly outside the core
      for (let i = 0; i < 16; i++) {
        const a = i * TAU / 16;
        const r1 = i % 2 === 0 ? 164 : 148;
        splitStitch(samples(5, t => pol(124 + (r1 - 124) * t, a, CX, CY)), 2.4, 0.92, i % 2 ? 1 : 2);
      }
      bullionRing(CX, CY, 126, metal);
    } else {
      // Twin curving laurel/acanthus wreath framing the core
      for (const q of [-1, 1]) {
        const stem = samples(22, t => [CX + q * 142 * Math.sin(Math.PI * t), CY - 190 + 380 * t]);
        splitStitch(stem, 2.5, 0.92, 2);
        for (let k = 2; k < 20; k += 3) {
          const pt = stem[k];
          leaf(pt, [pt[0] + q * 18, pt[1] + 22], 5.2, 0.95, 0);
          leaf(pt, [pt[0] - q * 16, pt[1] + 20], 4.6, 0.92, 0);
        }
      }
      knot(CX, CY + 204, 5.2, metal);
      knot(CX, CY - 204, 4.8, 0);
    }

    for (const m of coreScaled) outer.tape.push(m);
    if (fastCritic(outer.tape)) {
      outer.tape.name = `${TRADITION_NAMES[g[0]]} in ${HYBRID_SURROUNDS[surKind]}`;
      outer.tape.technique = `${dressing.fill.name} in ${dressing.thread.name}`;
      return outer.tape;
    }
  }
  return punchCorpus(seed, zone);
}

// Punch one of the MAP-Elites curated vestment motifs from the compiled corpus,
// with 65% affinity for the surrounding macro-vestment chapter's traditions.
function punchCorpus(seed, zone = -1) {
  let g;
  if (zone >= 0 && chance(seed, zone, 0, 57) < 0.65) {
    const allowed = ZONE_TRADITIONS[zone];
    const want = allowed[Math.floor(chance(seed, zone, 0, 58) * allowed.length)];
    let count = 0;
    for (let i = 0; i < CORPUS.length; i++) if (CORPUS[i][0] === want) count++;
    let pick = Math.floor(chance(seed, 0, 0, 41) * count);
    for (let i = 0; i < CORPUS.length; i++) {
      if (CORPUS[i][0] === want && pick-- === 0) { g = CORPUS[i]; break; }
    }
  }
  g ??= CORPUS[Math.floor(chance(seed, 0, 0, 41) * CORPUS.length)];
  const dressing = { fill: BAND_FILLS[g[7]], thread: BAND_THREADS[g[8]] };
  const tools = stitcher(dressing);
  punchGrammar(g, tools);
  tools.tape.name = TRADITION_NAMES[g[0]];
  tools.tape.technique = `${dressing.fill.name} in ${dressing.thread.name}`;
  return tools.tape;
}

// Punch one of the families: the crosses and Great Schema motifs below, or one of MORE_MOTIFS.
function punchCross(seed, override = null) {
  const dressing = pickDressing(seed, override);
  const tools = stitcher(dressing);
  const {
    tape, move, run, samples, column, curvedSatin, couchedBar, bullion, bullionRing, splitStitch, chainStitch, longShortRibbon,
    ring, braidRing, knot, glory, volute,
  } = tools;
  const N_FAM = MOTIF_NAMES.length;
  const family = ((seed % N_FAM) + N_FAM) % N_FAM;
  const label = `${dressing.fill.name} in ${dressing.thread.name}`;
  const finish = (technique) => {
    tape.name = MOTIF_NAMES[family];
    tape.technique = dressing.fill === BAND_FILLS[0] && dressing.thread.style === 0 ? technique : `${label}, ${technique}`;
    return tape;
  };
  const more = MORE_MOTIFS[family - (N_FAM - MORE_MOTIFS.length)];
  if (more?.shape) {
    more.shape(tools, seed, tools.dress(dressing.fill, dressing.thread));
    tape.name = MOTIF_NAMES[family];
    tape.technique = `${label}, ${more.details}`;
    return tape;
  }
  if (more) {
    more.punch(tools, seed);
    return finish(more.technique);
  }
  const end = family === 6 ? 2 : (family >= 8 ? 0 : ((seed >>> 4) % 12));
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
    return finish('pletenie braid, tambur & kanitel');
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
    return finish('satin, or nue & kanitel bezel');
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
    return finish('long-and-short glad, tambur vine & pearls');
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
    return finish('or nue firesteels, kanitel & braid');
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
    return finish('kanitel medallion, satin & pearls');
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
    return finish('or nue, kanitel gable & tambur');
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
    return finish('or nue, satin & tambur mandorla');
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
    return finish('kanitel bullion bars & glory');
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
    return finish('openwork lattice, kanitel & scrolls');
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
    return finish('or nue wedges, tambur arcs & kanitel');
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
    return finish('over-under weave, kanitel ties & braid');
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
    return finish('or nue blade, fleury glad & kanitel');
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
    return finish('curved satin star, kanitel & pearls');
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
    return finish('or nue saltire, laurel & kanitel');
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
    return finish('imperial kanitel & v raskol monograms');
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
    return finish('curved satin shields & kanitel ribs');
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
    return finish('swirling glad blades, v raskol & kanitel');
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
    return finish('or nue cross & kanitel Keys of Heaven');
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
    return finish('or nue Tau, kanitel bell & beads');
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
    return finish('tsata crescent, or nue & kanitel');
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
    return finish('enkolpion bezels, kanitel & pearls');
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
    return finish('moline scrolls, tambur & kanitel');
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
    return finish('interlaced triquetra, braid & kanitel');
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
    return finish('or nue, kanitel bullion & glad');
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
    return finish('or nue, tambur chain & kanitel');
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
    return finish('long-and-short glad, v raskol & kanitel');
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
    return finish('kanitel wheel, v raskol eyes & glad wings');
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
    return finish('braided crown, kanitel thorns & nails');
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
    return finish('v raskol cranium, satin bones & kanitel');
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
    return finish('tambur ladder, kanitel & satin');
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
    return finish('or nue chalice, kanitel & siyanie');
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
    return finish('over-under pletenie knot & kanitel');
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
    return finish('almond mandorla, kanitel star & siyanie');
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
    return finish('polystavrion tambur lattice & pearls');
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
    return finish('33 komboskini knots, kanitel & tassel');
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
    return finish('feathered glad wings, kanitel & crowns');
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
    return finish('feathered glad dove, kanitel rays & mandorla');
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
    return finish('scalloped ripida, kanitel & glad wings');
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
    return finish('tambur acanthus, or nue urn & kanitel');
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
    return finish('feathered glad wings, tambur nest & glory');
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
    return finish('or nue stem, kanitel branches & 7 flames');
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
    return finish('complete miniature Great Schema analav');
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
  return finish((family === 8 || family === 9 || richMetal) ? 'couched goldwork & satin' : 'satin & laid cord');
}

// How a chalked piece may be worked, by the number the chalk gives it.
const MODES = [
  'satin & tatami fill', 'chain stitch', 'applique', 'counted cross-stitch', 'or nue goldwork', 'seed pearls', 'bullion coils',
  'blackwork', 'echo quilting', 'long and short shading', 'trellis couching', 'seeding in French knots', 'pattern darning',
  'fishbone stitch', 'spangles', 'basket-stitch goldwork',
];

// Punch the tape for a chalked panel. `chalk` says of every texel how deep
// inside the white silk, the linen and the cord it is (128 at the edge, 32
// to a texel) and how much letter ink it holds; `meta` says which piece of
// the panel it belongs to and how that piece is worked. Each piece is sewn
// as a digitiser would have it: the white with its underlay, fill and edge,
// then the linen, the cord and the letters.
function punchChalk(chalk, meta, words = [], boardTitle = '') {
  const W = 400 + 2 * PAD, H = 600 + 2 * PAD, SATIN = 9.6, DEEP = SATIN - 1.2;
  const s = stitcher();
  const at = (d, x, y) => (x >= 0 && x < W && y >= 0 && y < H ? d[(y | 0) * W + (x | 0)] : 0);

  // How deep inside a channel each texel is, in texels: what the chalk
  // says at the edge, and a chamfer of it further in.
  const N = W * H;
  const depthPool = punchChalk._d ||= [0, 1, 2, 3].map(() => new Float32Array(N));
  const depthLo = [N, N, N, N], depthHi = [-1, -1, -1, -1];
  let depthInit = false;
  const depth = (channel) => {
    if (!depthInit) {
      depthInit = true;
      const [d0, d1, d2, d3] = depthPool;
      d0.fill(0); d1.fill(0); d2.fill(0); d3.fill(0);
      let lo0 = N, hi0 = -1, lo1 = N, hi1 = -1, lo2 = N, hi2 = -1, lo3 = N, hi3 = -1;
      const le = punchChalk._le ??= new Uint8Array(new Uint32Array([1]).buffer)[0] === 1;
      if (le && (chalk.byteOffset & 3) === 0) {
        const u32 = new Uint32Array(chalk.buffer, chalk.byteOffset, N);
        for (let i = 0; i < N; i++) {
          const w = u32[i];
          if ((w & 0x80808080) === 0) continue;
          const v0 = w & 255;
          if (v0 > 127) { if (v0 < 160) d0[i] = (v0 - 127.5) / 32; else { d0[i] = 1e3; if (i < lo0) lo0 = i; hi0 = i; } }
          const v1 = (w >>> 8) & 255;
          if (v1 > 127) { if (v1 < 160) d1[i] = (v1 - 127.5) / 32; else { d1[i] = 1e3; if (i < lo1) lo1 = i; hi1 = i; } }
          const v2 = (w >>> 16) & 255;
          if (v2 > 127) { if (v2 < 160) d2[i] = (v2 - 127.5) / 32; else { d2[i] = 1e3; if (i < lo2) lo2 = i; hi2 = i; } }
          const v3 = w >>> 24;
          if (v3 > 140) { if (v3 < 215) d3[i] = 0.5; else { d3[i] = 1e3; if (i < lo3) lo3 = i; hi3 = i; } }
        }
      } else {
        for (let i = 0, k = 0; i < N; i++, k += 4) {
          const v0 = chalk[k], v1 = chalk[k + 1], v2 = chalk[k + 2], v3 = chalk[k + 3];
          if (v0 > 127) { if (v0 < 160) d0[i] = (v0 - 127.5) / 32; else { d0[i] = 1e3; if (i < lo0) lo0 = i; hi0 = i; } }
          if (v1 > 127) { if (v1 < 160) d1[i] = (v1 - 127.5) / 32; else { d1[i] = 1e3; if (i < lo1) lo1 = i; hi1 = i; } }
          if (v2 > 127) { if (v2 < 160) d2[i] = (v2 - 127.5) / 32; else { d2[i] = 1e3; if (i < lo2) lo2 = i; hi2 = i; } }
          if (v3 > 140) { if (v3 < 215) d3[i] = 0.5; else { d3[i] = 1e3; if (i < lo3) lo3 = i; hi3 = i; } }
        }
      }
      depthLo[0] = lo0; depthHi[0] = hi0; depthLo[1] = lo1; depthHi[1] = hi1;
      depthLo[2] = lo2; depthHi[2] = hi2; depthLo[3] = lo3; depthHi[3] = hi3;
    }
    const d = depthPool[channel], lo = depthLo[channel], hi = depthHi[channel];
    if (lo <= hi) {
      const start = lo > W + 1 ? lo : W + 1, end = hi < N - W - 2 ? hi : N - W - 2;
      for (let i = start; i <= end; i++) {
        let m = d[i];
        if (m > 1) {
          let t = d[i - 1] + 1; if (t < m) m = t;
          t = d[i - W] + 1; if (t < m) m = t;
          t = d[i - W - 1] + 1.414; if (t < m) m = t;
          t = d[i - W + 1] + 1.414; if (t < m) m = t;
          d[i] = m;
        }
      }
      for (let i = end; i >= start; i--) {
        let m = d[i];
        if (m > 1) {
          let t = d[i + 1] + 1; if (t < m) m = t;
          t = d[i + W] + 1; if (t < m) m = t;
          t = d[i + W + 1] + 1.414; if (t < m) m = t;
          t = d[i + W - 1] + 1.414; if (t < m) m = t;
          d[i] = m;
        }
      }
    }
    return d;
  };

  // The curves along which d is `level` deep within a box, the inside on
  // their left: marching squares, joined edge to edge. One that runs off
  // the board is `open`, and is not closed across the shape.
  function contours(d, level, [x0, y0, x1, y1]) {
    const next = new Map();
    for (let j = Math.max(0, y0 - 1); j < Math.min(H - 1, y1 + 1); j++) {
      for (let i = Math.max(0, x0 - 1); i < Math.min(W - 1, x1 + 1); i++) {
        const h = j * W + i;
        const mask = (d[h] > level) | (d[h + 1] > level) << 1 | (d[h + W + 1] > level) << 2 | (d[h + W] > level) << 3;
        if (mask === 0 || mask === 15) continue;
        // The square's sides, going round it: below, right, above, left.
        const sides = [2 * h, 2 * (h + 1) + 1, 2 * (h + W), 2 * h + 1];
        for (let k = 0; k < 4; k++) {
          if (!(mask >> k & 1) || (mask >> (k + 1) % 4 & 1)) continue;
          let m = (k + 1) % 4;
          while ((mask >> m & 1) || !(mask >> (m + 1) % 4 & 1)) m = (m + 1) % 4;
          next.set(sides[k], sides[m]);
        }
      }
    }
    const point = (e) => {
      const h = e >> 1, i = h % W, j = (h - i) / W, a = d[h], b = d[e & 1 ? h + W : h + 1];
      const t = Math.max(0, Math.min(1, (level - a) / (b - a)));
      return e & 1 ? [i + 0.5, j + 0.5 + t] : [i + 0.5 + t, j + 0.5];
    };
    const loops = [], entered = new Set(next.values());
    for (const start of [...[...next.keys()].filter(e => !entered.has(e)), ...next.keys()]) {
      const loop = [];
      let e = start;
      while (next.has(e)) {
        loop.push(point(e));
        const to = next.get(e);
        next.delete(e);
        e = to;
      }
      loop.open = !entered.has(start);
      if (loop.open && loop.length) loop.push(point(e));
      if (loop.length > 2) loops.push(loop);
    }
    return loops;
  }

  // Needle holes every `step` round a loop, each with the way inward.
  function holes(loop, step) {
    const pts = [loop[0]], open = loop.open ? 1 : 0;
    let need = step;
    for (let i = 0; i < loop.length - open; i++) {
      let a = loop[i];
      const b = loop[(i + 1) % loop.length];
      let len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      while (len >= need) {
        a = [a[0] + (b[0] - a[0]) * need / len, a[1] + (b[1] - a[1]) * need / len];
        pts.push(a);
        len -= need;
        need = step;
      }
      need -= len;
    }
    const n = pts.length;
    const holed = pts.map(([x, y], i) => {
      const p = pts[open ? Math.max(0, i - 1) : (i + n - 1) % n], q = pts[open ? Math.min(n - 1, i + 1) : (i + 1) % n];
      const len = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      return { x, y, nx: -(q[1] - p[1]) / len, ny: (q[0] - p[0]) / len };
    });
    // How many holes to go round it and back to the first, or along it if it is open.
    holed.round = n + 1 - open;
    return holed;
  }
  // How far in from a hole the shape keeps deepening, up to cap, and how
  // deep it is there: the middle of a narrow part, or the cap of a broad one.
  function reach(d, { x, y, nx, ny }, cap) {
    let deep = at(d, x, y), far = 0;
    for (let u = 1; u <= cap; u++) {
      const v = at(d, x + nx * u, y + ny * u);
      if (v < deep + 0.3) break;
      deep = v;
      far = u;
    }
    return [far, deep];
  }

  // Parts too narrow for satin: a line of running stitches down each side.
  function hairline(d, box, silk, style) {
    for (const loop of contours(d, 0.35, box)) {
      const pts = holes(loop, 5);
      if (pts.length < 3) {
        const span = (p) => Math.hypot(p[0] - loop[0][0], p[1] - loop[0][1]);
        s.move(loop[0]);
        s.move(loop.reduce((far, p) => (span(p) > span(far) ? p : far)), 2, silk, style);
        continue;
      }
      let sewing = false;
      for (let i = 0; i < pts.round; i++) {
        const p = pts[i % pts.length];
        const deep = reach(d, p, 3)[1];
        if (deep >= 2.4) { sewing = false; continue; }
        const sunk = Math.max(0, deep / 2 - 0.35);
        const to = [p.x + p.nx * sunk, p.y + p.ny * sunk];
        if (sewing) s.move(to, Math.max(1.6, deep), silk, style);
        else s.move(to);
        sewing = true;
      }
    }
  }
  // Satin: the needle goes from the edge to the middle and back, each
  // throw beside the last. `slant` leans the throws, as bullion coils lie.
  function satin(d, box, silk, style, slant = 0) {
    for (const loop of contours(d, 0.35, box)) {
      const pts = holes(loop, 2.2);
      if (pts.length < 4) continue;
      let sewing = false;
      for (let i = 0; i < pts.round; i++) {
        const p = pts[i % pts.length];
        const [far, deep] = reach(d, p, SATIN);
        if (deep < 2.4 || far < 2) { sewing = false; continue; }
        const u = i % 2 ? far : 1, lean = i % 2 ? slant * far : 0;
        const to = [p.x + p.nx * u - p.ny * lean, p.y + p.ny * u + p.nx * lean];
        if (sewing) s.move(to, 3.7, silk, style);
        else s.move(to);
        sewing = true;
      }
    }
  }
  // Chain stitch along the edge, and a second row inside it.
  function chains(d, box, silk, style) {
    for (const level of [2.4, 7.1]) {
      for (const loop of contours(d, level, box)) {
        const pts = holes(loop, 7).map(p => [p.x, p.y]);
        if (pts.length > 2) s.chainStitch(loop.open ? pts : [...pts, pts[0]], 3.0, silk, style);
      }
    }
  }
  // A line of running stitches round the shape, `level` in from its edge.
  function outline(d, level, box, width, silk, style, step = 6) {
    for (const loop of contours(d, level, box)) {
      const pts = holes(loop, step).map(p => [p.x, p.y]);
      s.run(pts.length < 2 ? [pts[0], [pts[0][0] + 1.5, pts[0][1]]] : loop.open ? pts : [...pts, pts[0]], width, silk, false, style);
    }
  }
  // Curvilinear flow-aligned stitching (v raskol / glad' po forme): traces nested
  // SDF iso-contours with staggered overlapping stitches so silk luster sweeps
  // organically around curved petals, wings, haloes, domes and chalices.
  function flowFill(d, box, style = 0, baseSilk = 1.0, maxRings = 16) {
    for (let ring = 0; ring < maxRings; ring++) {
      const lv = 3.2 + ring * 3.8;
      const loops = contours(d, lv, box);
      if (!loops.length) break;
      const sh = Math.max(0.62, Math.min(1.08, baseSilk * (0.72 + 0.32 * Math.min(1, lv / 22))));
      const st = (ring % 4 === 3 && style === 0) ? 1 : style;
      for (const loop of loops) {
        const pts = holes(loop, 8.2).map(p => [p.x, p.y]);
        if (pts.length < 3) continue;
        // Stagger start phase per ring so needle holes interlock like real glad' shading.
        const rot = !loop.open ? (ring * 3) % pts.length : 0;
        const ordered = rot ? [...pts.slice(rot), ...pts.slice(0, rot), pts[rot]] : (loop.open ? pts : [...pts, pts[0]]);
        s.run(ordered, 3.6, sh, false, st);
      }
    }
  }
  // Places `gap` apart in a shape, at least `least` deep in it and each a
  // little out of line, row by row and back.
  function dots(d, least, [x0, y0, x1, y1], gap) {
    const out = [];
    for (let y = y0 + gap / 2, j = 0; y < y1; y += gap * 0.866, j++) {
      const row = [];
      for (let x = x0 + (j % 2 ? gap : gap / 2); x < x1; x += gap) {
        const loose = (v) => 0.3 * gap * ((Math.sin(x * 12.9898 + y * 78.233 + v) * 43758.5453) % 1);
        const at_ = [x + loose(0), y + loose(1)];
        if (at(d, ...at_) > least) row.push(at_);
      }
      out.push(...(j % 2 ? row.reverse() : row));
    }
    return out;
  }
  // Pearls: knots along the edge, none on top of another.
  function pearls(d, level, box, gap, radius, style) {
    const sewn = [];
    for (const loop of contours(d, level, box)) {
      for (const p of holes(loop, gap)) {
        if (sewn.some(q => Math.hypot(q.x - p.x, q.y - p.y) < gap * 0.75)) continue;
        sewn.push(p);
        s.knot(p.x, p.y, radius, style);
      }
    }
  }
  // A fill: rows `gap` apart along `angle`, back and forth, a hole every
  // `pitch` along each, the holes of one row beside the gaps of the last.
  // The thread is carried from one run to the next if that is within `join`.
  // `silk` may be a function of the place, to shade the fill. With `under`,
  // the row is darned: the thread goes `pitch` over the cloth and `under`
  // beneath it, a step on in each row, as in a twill.
  function rows(d, least, [x0, y0, x1, y1], angle, gap, pitch, width, silk, style, join = 2 * gap + 3, under = 0) {
    const dx = Math.cos(angle), dy = Math.sin(angle);
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, half = Math.hypot(x1 - x0, y1 - y0) / 2;
    const hw = (x1 - x0) / 2, hh = (y1 - y0) / 2;
    const vMax = hw * Math.abs(dy) + hh * Math.abs(dx) + 1e-6;
    const isFn = typeof silk === 'function';
    let back = false, joined = false;
    const runs = [];
    for (let v = -half, row = 0; v <= half; v += gap, row++) {
      if (v < -vMax || v > vMax) continue;
      const vDy = v * dy, vDx = v * dx;
      const bx = cx - vDy, by = cy + vDx;
      let uLo = -half, uHi = half;
      if (dx > 1e-12) {
        const t0 = (x0 - bx) / dx, t1 = (x1 - bx) / dx;
        if (t0 > uLo) uLo = t0; if (t1 < uHi) uHi = t1;
      } else if (dx < -1e-12) {
        const t0 = (x1 - bx) / dx, t1 = (x0 - bx) / dx;
        if (t0 > uLo) uLo = t0; if (t1 < uHi) uHi = t1;
      } else if (bx < x0 || bx >= x1) continue;
      if (dy > 1e-12) {
        const t0 = (y0 - by) / dy, t1 = (y1 - by) / dy;
        if (t0 > uLo) uLo = t0; if (t1 < uHi) uHi = t1;
      } else if (dy < -1e-12) {
        const t0 = (y1 - by) / dy, t1 = (y0 - by) / dy;
        if (t0 > uLo) uLo = t0; if (t1 < uHi) uHi = t1;
      } else if (by < y0 || by >= y1) continue;
      if (uLo > uHi + 1) continue;
      runs.length = 0;
      let from = null;
      const k0 = Math.max(0, Math.floor((uLo - 1 + half) * 2));
      const uStop = Math.min(half + 0.5, uHi + 1.5);
      for (let u = -half + k0 * 0.5; u <= uStop; u += 0.5) {
        const x = cx + u * dx - vDy, y = cy + u * dy + vDx;
        const inside = u <= half && x >= x0 && x < x1 && y >= y0 && y < y1 && d[(y | 0) * W + (x | 0)] > least;
        if (inside && from === null) from = u;
        else if (!inside && from !== null) {
          if (u - from >= 1) runs.push(from, u - 0.5);
          from = null;
        }
      }
      if (!runs.length) continue;
      const nRuns = runs.length;
      for (let ri = back ? nRuns - 2 : 0; back ? ri >= 0 : ri < nRuns; ri += back ? -2 : 2) {
        const a = runs[ri], b = runs[ri + 1];
        if (under) {
          const period = pitch + under;
          for (let u = Math.floor((a - row * gap) / period) * period + (row * gap) % period - period; u < b; u += period) {
            const from_ = Math.max(a, u), to = Math.min(b, u + pitch);
            if (to - from_ < 1.5) continue;
            s.move([cx + from_ * dx - vDy, cy + from_ * dy + vDx]);
            const pt = [cx + to * dx - vDy, cy + to * dy + vDx];
            s.move(pt, width, isFn ? silk(pt[0], pt[1]) : silk, style);
          }
          continue;
        }
        const us = [a];
        const phase = (row % 3) * pitch / 3;
        for (let u = Math.ceil((a + 2 - phase) / pitch) * pitch + phase; u < b - 2; u += pitch) us.push(u);
        us.push(b);
        if (back) us.reverse();
        const u0 = us[0], first = [cx + u0 * dx - vDy, cy + u0 * dy + vDx], [lx, ly] = s.at();
        if (joined && Math.hypot(first[0] - lx, first[1] - ly) <= join) s.move(first, width, isFn ? silk(first[0], first[1]) : silk, style);
        else s.move(first);
        for (let k = 1; k < us.length; k++) {
          const uk = us[k], pt = [cx + uk * dx - vDy, cy + uk * dy + vDx];
          s.move(pt, width, isFn ? silk(pt[0], pt[1]) : silk, style);
        }
        joined = true;
      }
      back = !back;
    }
  }
  // Counted cross-stitch: two threads crossed in every square of ten.
  const GRID = (PAD + EDGE + 200) % 10;
  function crosses(channel, { piece, box: [x0, y0, x1, y1] }, style) {
    let back = false;
    // The squares are counted from the middle of the panel.
    const first = (v) => Math.floor((v - GRID) / 10) * 10 + GRID;
    for (let y = first(y0); y < y1; y += 10) {
      const xs = [];
      for (let x = first(x0); x < x1; x += 10) {
        const i = (y + 5) * W + x + 5;
        if (meta[i * 4] >> 4 === piece && chalk[i * 4 + channel] > 127) xs.push(x);
      }
      if (back) xs.reverse();
      if (xs.length) back = !back;
      for (const x of xs) {
        s.move([x + 1.5, y + 1.5]);
        s.move([x + 8.5, y + 8.5], 3.4, 0.95, style);
        s.move([x + 8.5, y + 1.5]);
        s.move([x + 1.5, y + 8.5], 3.4, 0.95, style);
      }
    }
  }

  // The pieces of the board, each with the box it lies in. A piece that
  // comes to the hoop's edge goes on into the padding.
  const pieces = [];
  for (let y = PAD; y < H - PAD; y++) for (let x = PAD; x < W - PAD; x++) {
    const i = (y * W + x) * 4, piece = meta[i] >> 4;
    const p = pieces[piece] ||= {
      piece, mode: meta[i] & 15, lay: meta[i + 1] & 3, metal: meta[i + 1] >> 2, pearls: meta[i + 2] > 0,
      box: [x, y, x + 1, y + 1],
    };
    if (x < p.box[0]) p.box[0] = x;
    if (x >= p.box[2]) p.box[2] = x + 1;
    if (y >= p.box[3]) p.box[3] = y + 1;
  }
  for (const p of pieces) {
    if (!p) continue;
    if (p.box[0] === PAD) p.box[0] = 0;
    if (p.box[1] === PAD) p.box[1] = 0;
    if (p.box[2] === W - PAD) p.box[2] = W;
    if (p.box[3] === H - PAD) p.box[3] = H;
  }
  // The part of a piece a channel has anything in, if any, and the channel
  // there with what belongs to other pieces taken away.
  const within = (d, { piece, box: [x0, y0, x1, y1] }) => {
    const own = new Float32Array(W * H);
    let left = x1, low = y1, right = x0, high = y0;
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      const i = y * W + x;
      if (!d[i] || meta[i * 4] >> 4 !== piece) continue;
      own[i] = d[i];
      if (x < left) left = x;
      if (x >= right) right = x + 1;
      if (y < low) low = y;
      high = y + 1;
    }
    return right > left ? [own, [left, low, right, high]] : [own, null];
  };
  const depths = pieces.some(p => p && p.mode !== 3) ? [0, 1, 2, 3].map(depth) : [];
  const turn = Math.PI / 2;
  for (const p of pieces) {
    if (!p) continue;
    const { mode, metal } = p;
    const angle = 0.39 + 0.785 * p.lay;
    const ore = mode === 4 || mode === 6 || mode === 15;
    if (mode === 3) {
      crosses(0, p, 0);
      crosses(1, p, 1);
      crosses(2, p, metal ? 2 : 1);
      continue;
    }
    const [[white, inWhite], [linen, inLinen], [cord, inCord], [ink, inInk]] = depths.map(d => within(d, p));
    let box = inWhite;
    if (box) {
      hairline(white, box, 1, ore ? 2 : 0);
      if (mode === 1) {
        chains(white, box, 0.92, 0);
      } else if (mode === 7) {
        // Blackwork: a diaper of fine running stitches inside a doubled outline.
        for (const way of [0.5, -0.5]) rows(white, 2.5, box, way * turn, 9, 6, 1.8, 0.95, 0);
        outline(white, 1.2, box, 2.4, 1, 0, 5);
        outline(white, 1.2, box, 2.4, 1, 0, 5);
      } else if (mode === 8) {
        // Echo quilting + curvilinear flow-aligned silk heart.
        for (let n = 0; n < 7; n++) outline(white, 1.2 + 4.4 * n, box, 2.4, 1 - 0.04 * n, 0, 5);
        flowFill(white, box, 0, 0.96, 5);
      } else if (mode === 10) {
        // Trellis couching: threads laid across the shape both ways, and tied where they cross.
        const g = 11, [x0, y0, x1, y1] = box, half = Math.hypot(x1 - x0, y1 - y0) / 2;
        for (const way of [0.5, -0.5]) rows(white, 2, box, way * turn, g, 30, 2.4, 0.9, metal ? 2 : 0);
        for (let a = -half, k = 0; a <= half; a += g, k++) {
          const ties = [];
          for (let b = -half; b <= half; b += g) {
            const x = (x0 + x1) / 2 + (b - a) * Math.SQRT1_2, y = (y0 + y1) / 2 + (a + b) * Math.SQRT1_2;
            if (at(white, x, y) > 3) ties.push([x, y]);
          }
          for (const [x, y] of k % 2 ? ties.reverse() : ties) s.run([[x - 2.6, y], [x + 2.6, y]], 2.2, 1, false, metal ? 0 : 1);
        }
        outline(white, 1.4, box, 3.2, 0.9, metal ? 2 : 0);
      } else if (mode === 11) {
        // Seeding: the shape filled with French knots.
        for (const [x, y] of dots(white, 2.6, box, 7.5)) s.knot(x, y, 2.9, 0);
        outline(white, 1.2, box, 2.4, 0.9, 1, 5);
      } else if (mode === 12) {
        // Pattern darning (nyz): rows of running stitch that step on like a twill.
        rows(white, 1.2, box, 0, 3.3, 10, 3.2, 1, 0, 0, 4);
        outline(white, 1.2, box, 2.2, 0.85, 1, 5);
      } else if (mode === 14) {
        // Spangles: discs of metal, each tied down, inside a laid cord.
        outline(white, 1.6, box, 3.2, 0.9, 2);
        for (const [x, y] of dots(white, 5.5, box, 12)) {
          s.knot(x, y, 4.4, 3);
          s.run([[x - 4.2, y], [x, y]], 1.8, 1, false, 0);
        }
      } else {
        rows(white, 1, box, angle + turn, 16, 14, 2.8, 0.46, 1);
        if (mode === 2) {
          // Applique: a patch of plain weave under a satin edge.
          rows(white, DEEP, box, 0, 4.2, 9, 3.6, 0.78, 0);
          rows(white, DEEP, box, turn, 8.4, 9, 3.0, 0.7, 0);
        } else if (mode === 4) {
          // Or nue: laid gold, tied down with silk.
          rows(white, DEEP, box, angle, 3.3, 22, 3.3, 0.88, 3);
          rows(white, DEEP, box, angle + turn, 10, 30, 2.2, 0.95, 0);
        } else if (mode === 15) {
          // Basket stitch: laid gold, the ties over two cords and under two, like wicker.
          rows(white, DEEP, box, angle, 3.3, 30, 3.3, 0.9, 3);
          rows(white, DEEP, box, angle + turn, 12, 6.6, 2.2, 0.95, 0, 0, 6.6);
        } else if (mode === 9) {
          // Long and short (glad' po forme): curvilinear flow-aligned silk rings
          // following the exact SDF curvature so candlelight sweeps around curves.
          flowFill(white, box, 0, 1.0, 14);
        } else {
          rows(white, DEEP, box, angle, 3.2, 14, 3.5, mode === 6 ? 0.92 : 1, mode === 6 ? 2 : 0);
        }
        if (mode === 5) pearls(white, 2.4, box, 9, 3.6, 0);
        else if (mode === 9) satin(white, box, 0.6, 0);
        // Fishbone leans every throw forward, bullion leans them as coils lie.
        else satin(white, box, ore ? 0.92 : 1, mode === 6 ? 3 : (ore ? 2 : 0), mode === 13 ? 0.9 : (mode === 6 ? 0.45 : 0));
      }
    }
    if ((box = inLinen)) {
      hairline(linen, box, 0.9, 1);
      if (mode === 1) {
        chains(linen, box, 0.88, 1);
      } else {
        rows(linen, DEEP, box, angle, 3.2, 14, 3.5, 0.9, 1);
        satin(linen, box, 0.9, 1);
      }
    }
    if ((box = inCord)) {
      hairline(cord, box, 0.8, metal ? 2 : 1);
      // Laid cord: a ring inside the edge and another inside that.
      for (const level of [1.6, 4.8]) outline(cord, level, box, 3.4, 0.78, metal ? 2 : 1);
      rows(cord, 5.6, box, angle, 3.2, 14, 3.5, 0.78, metal ? 2 : 1);
      if (p.pearls) pearls(cord, 1.2, box, 8, 3, metal ? 3 : 0);
    }
    // Letters are small: a fine thread, close rows, and no thread carried between strokes.
    if ((box = inInk)) rows(ink, 0, box, 0.35, 1.5, 9, 2.0, 1.3, 0, 2.2);
  }
  if (words.length) {
    const clip = [PAD, PAD, W - PAD, H - PAD];
    for (const w of words) {
      const text = SEWN_WORDS[w.row];
      if (text) s.sewText(text, w.x, w.y, w.high, w.maxW, 0, 1.3, clip);
    }
  }
  if (boardTitle) s.tape.name = boardTitle;
  s.tape.technique = MODES[pieces.find(Boolean)?.mode ?? 0];
  s.tape.ore = pieces.reduce((ore, p) => ore || (p ? p.metal : 0), 0);
  return placed(s.tape, 1, -PAD, -PAD);
}

// A tape moved and scaled, as a design is laid out in its hoop.
function placed(tape, scale, dx, dy) {
  const at = ([x, y]) => [x * scale + dx, y * scale + dy];
  for (const s of tape) {
    s.from = at(s.from);
    s.to = at(s.to);
    s.width *= scale;
  }
  return tape;
}

// A number from nothing to one for a place on the cloth and a question about it.
function chance(x, y, part, salt) {
  let h = Math.imul(x | 0, 73856093) ^ Math.imul(y | 0, 19349663) ^ Math.imul(part | 0, 83492791) ^ Math.imul(salt, 0x9e3779b1);
  h = Math.imul(h ^ h >>> 15, 0x85ebca6b);
  h = Math.imul(h ^ h >>> 13, 0xc2b2ae35);
  return ((h ^ h >>> 16) >>> 0) / 4294967296;
}
// How the panel at (x, y) is laid out, for its borders and its design alike.
// Because 6 is a multiple of 2, every 1x2 cartouche and 2x2 monument lies
// wholly inside a single 6x6 macro-vestment zone with identical zone cadence.
function laidOut(x, y, part) {
  let span = 0;
  const bx = Math.floor(x / 2) * 2, by = Math.floor(y / 2) * 2;
  const zone = zoneOf(bx, by, part);
  const z4 = zone % 4;
  const monP = z4 === 1 ? 0.25 : z4 === 2 ? 0.13 : z4 === 3 ? 0.15 : 0.14;
  const lintelP = z4 === 3 ? 0.20 : z4 === 0 ? 0.16 : 0.13;
  const cartP = z4 === 0 ? 0.44 : z4 === 3 ? 0.40 : z4 === 1 ? 0.30 : 0.24;
  const rBlock = chance(bx, by, part, 29);
  if (rBlock < monP) {
    span = 3 + (x !== bx ? 1 : 0) + (y !== by ? 2 : 0);
  } else if (rBlock < monP + lintelP) {
    // Disjoint 2x1 horizontal choir lintel on row `by` (7 = left, 8 = right).
    if (y === by) span = x === bx ? 7 : 8;
  } else if (!(x & 1) && chance(x, by, part, 1) < cartP) {
    span = y === by ? 1 : 2;
  }
  const cut = chance(x, y, part, 2);
  // Subtle checkerboard austerity cadence: odd/even columns balance dense and spare work.
  const motifP = z4 === 2 ? 0.64 : z4 === 1 ? 0.42 : 0.50;
  return { span, cut, zone, motif: !span && (!!(x & 1) || (cut >= 0.42 && chance(x, y, part, 3) < motifP)) };
}

// Which prayer mask to send with this panel, if any. Psalter & Choir zones carry
// continuous running Psalms on ~76% of rows.
function prayerRow(x, y, part) {
  const z = zoneOf(0, y, part);
  if (chance(0, y, part, 4) >= (z === 3 || z === 7 ? 0.76 : 0.55)) return null;
  const i = Math.floor(chance(0, y, part, 6) * PRAYERS_CUR.length), n = PRAYERS_CUR[i].length;
  return WORDS.length + PRAYERS_CUR.slice(0, i).flat().length + ((x % n) + n) % n;
}

// Punch what goes round the panel at (x, y), stitch by stitch: the band
// under it, with a prayer or a frieze between twin cords; the clasp
// (naugol'nik) where band and ribbon cross; the frieze ribbon on its left;
// and its frame. None lies on another, and each repeat of a frieze is whole:
// the pattern is spaced to fit between its clasps.
// With `whole`, every panel is one piece with a frame of its own.
function punchBorders(x, y, part, whole = false) {
  const s = stitcher();
  const { span, cut, motif } = whole ? { span: 0, cut: 1, motif: true } : laidOut(x, y, part);
  const O = EDGE, CX = EDGE + 200, CY = EDGE + 300, FX = 163.2, FY = 261.6;
  const TAU = 2 * Math.PI;
  let ore = 0;
  // Whether a piece has metal in it: none, in its cord, or in all of it.
  const metals = (r, some, all) => {
    if (r >= some) return [0, 1];
    ore ||= 1 + Math.floor(r / some * 3);
    return [r < all ? 2 : 0, 2];
  };

  // A path with a point every `step` along it.
  const along = (pts, step) => {
    const out = [pts[0]];
    let need = step;
    for (let i = 1; i < pts.length; i++) {
      let a = pts[i - 1];
      const b = pts[i];
      let len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      while (len >= need) {
        a = [a[0] + (b[0] - a[0]) * need / len, a[1] + (b[1] - a[1]) * need / len];
        out.push(a);
        len -= need;
        need = step;
      }
      need -= len;
    }
    const end = pts.at(-1), last = out.at(-1);
    if (Math.hypot(end[0] - last[0], end[1] - last[1]) > 0.4) out.push(end);
    return out;
  };
  // Satin along a path, r each side of it.
  const satin = (pts, r, silk = 1, style = 0) => {
    const p = along(pts, 2.2);
    if (p.length > 2) s.curvedSatin(p, r, r, silk, style);
  };
  // A laid cord: a line of back stitches.
  const cord = (pts, style, width = 2.8, silk = 0.8) => s.run(along(pts, 6), width, silk, false, style);
  // A leaf: satin from a to b, w wide at its middle and nothing at its ends.
  const leaf = (a, b, w, silk = 1, style = 0) => {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(4, Math.ceil(len / 2.2));
    const nx = -(b[1] - a[1]) / len, ny = (b[0] - a[0]) / len;
    s.run([b, a], 2.6, 0.46, false, 1);
    s.run(s.samples(n, (t, i) => {
      const o = (i % 2 ? 1 : -1) * Math.max(0.8, w * Math.sin(Math.PI * t));
      return [a[0] + (b[0] - a[0]) * t + nx * o, a[1] + (b[1] - a[1]) * t + ny * o];
    }), 3.6, silk, false, style);
  };
  const arc = (cx, cy, rx, ry, a0, a1, turn = 0) => {
    const n = Math.max(6, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3));
    const c = Math.cos(turn), d = Math.sin(turn);
    return s.samples(n, t => {
      const a = a0 + (a1 - a0) * t, u = rx * Math.cos(a), v = ry * Math.sin(a);
      return [cx + u * c - v * d, cy + u * d + v * c];
    });
  };

  // A frieze from a to b along a line: L(t, u) is the place t along it and
  // u across. k is which of twelve, hw its half width; `main` and `line`
  // are the threads of its body and of its cords. With `continuous`, vines
  // carry their stem and tendrils right to the clasps so adjacent panels
  // weave one unbroken botanical border.
  function frieze(k, L, a, b, hw, main, line, continuous = false) {
    const z = hw / 20;
    const P = (t, u) => L(t, u * z);
    const fit = (p) => { const n = Math.max(1, Math.round((b - a) / p)); return [n, (b - a) / n]; };
    const selvedges = () => { for (const u of [-18.8, 18.8]) cord([P(a, u), P(b, u)], line, 2.6); };
    const pearl = (t, u, r, style = line) => s.knot(...P(t, u), r * Math.min(1, z + 0.08), style === 1 ? 0 : 3);
    if (k === 0) {
      // A chain of diamonds, a pearl in each.
      const [n, p] = fit(48);
      for (const side of [1, -1]) satin(s.samples(2 * n, (t, i) => P(a + (b - a) * t, i % 2 ? side * 14 : 0)), 2.4, 1, main);
      for (let i = 0; i < n; i++) pearl(a + (i + 0.5) * p, 0, 3.8);
    } else if (k === 1 || k === 9) {
      // A braid of two strands (pletenie) or a plait of three (kosa): each
      // goes over one and under the next, so it is sewn a crossing at a time.
      const strands = k === 1 ? 2 : 3, amp = k === 1 ? 10.5 : 12.5, r = k === 1 ? 3.8 : 3.0;
      const [n, p] = fit(k === 1 ? 57 : 66);
      const pieces = strands * 2 * n;
      for (let j = 0; j < pieces; j++) {
        const t0 = a + (b - a) * j / pieces, t1 = a + (b - a) * (j + 1) / pieces;
        const phase = (t) => TAU * (t - a) / p + (k === 1 ? Math.PI / 4 : 0);
        const order = Array.from({ length: strands }, (_, i) => i)
          .sort((i, m) => Math.cos(phase((t0 + t1) / 2) + i * TAU / strands) - Math.cos(phase((t0 + t1) / 2) + m * TAU / strands));
        for (const i of order) {
          const pts = s.samples(Math.ceil((t1 - t0) / 2.2), t => {
            const at = t0 + (t1 - t0) * t;
            return P(at, amp * Math.sin(phase(at) + i * TAU / strands));
          });
          s.curvedSatin(pts, r, r, i === 1 ? 0.9 : 1, i === 1 ? line : main);
        }
      }
    } else if (k === 2) {
      // A Greek key between twin cords.
      const [n, p] = fit(60);
      selvedges();
      for (let i = 0; i < n; i++) {
        const t = a + i * p;
        satin([[i ? -0.2 : 0, -12], [0, -12], [0, 12], [0.76, 12], [0.76, -3.4], [0.3, -3.4], [0.3, 4.6], [0.54, 4.6]]
          .map(([f, u]) => P(t + f * p, u)), 2.3, 1, main);
      }
      satin([P(b - 0.2 * p, -12), P(b, -12)], 2.3, 1, main);
    } else if (k === 3) {
      // A diamond with hooks (romb z hachkamy), pearls within and between.
      const [n, p] = fit(60);
      for (let i = 0; i < n; i++) {
        const t = a + (i + 0.5) * p;
        satin([[0, 16], [16, 0], [0, -16], [-16, 0], [0, 16]].map(([dt, u]) => P(t + dt, u)), 2.4, 1, main);
        for (const st of [1, -1]) for (const su of [1, -1]) {
          satin([[6.4, 9.6], [13.2, 16.4], [19.6, 12.4]].map(([dt, u]) => P(t + st * dt, su * u)), 2.0, 1, main);
        }
        pearl(t, 0, 4.2);
        if (i) pearl(t - p / 2, 0, 3.2);
      }
    } else if (k === 4) {
      // A vine (rinceau): a stem that winds, a leaf at each turn and grapes beside it.
      const [n, p] = fit(74);
      const t0 = continuous ? a - 5 : a, t1 = continuous ? b + 5 : b;
      const stem = (t) => 8.8 * Math.sin(TAU * (t - a) / p);
      s.chainStitch(s.samples(Math.ceil((t1 - t0) / 7), t => P(t0 + (t1 - t0) * t, stem(t0 + (t1 - t0) * t))), 2.4, 0.9, line);
      for (let i = 0; i < 2 * n; i++) {
        const t = a + (i + 0.5) * p / 2, side = i % 2 ? -1 : 1;
        leaf(P(t - 3, side * 9), P(t + 11, side * 18.4), 4.6, 1, main);
        for (const [dt, u] of [[-4, 4.6], [-9, 9], [1, 9.6]]) pearl(t + dt, -side * u, 3.3, main ? line : 1);
      }
      if (continuous) {
        // Fine tendrils reaching to the clasps at both ends to thread panels together.
        leaf(P(a + 2, -2), P(a - 5, -10.5), 2.8, 0.92, main);
        leaf(P(b - 2, 2), P(b + 5, 10.5), 2.8, 0.92, main);
      }
    } else if (k === 5) {
      // Crosses in diamonds (a galloon).
      const [n, p] = fit(56);
      selvedges();
      for (let i = 0; i < n; i++) {
        const t = a + (i + 0.5) * p;
        s.column(P(t - 13.6, 0), P(t + 13.6, 0), 3 * z, 0, 1, main);
        s.column(P(t, -11.2), P(t, 11.2), 3, 0, 1, main);
        cord([[0, 17.2], [p / 2 - 3, 0], [0, -17.2], [3 - p / 2, 0], [0, 17.2]].map(([dt, u]) => P(t + dt, u)), line, 2.6);
      }
    } else if (k === 6) {
      // Scallops (festony) from both edges, a pearl between.
      const [n, p] = fit(48);
      selvedges();
      for (let i = 0; i < n; i++) {
        const t = a + (i + 0.5) * p;
        for (const side of [1, -1]) satin(arc(0, 0, 15.6, 15.6, Math.PI * 0.5 + 0.2, Math.PI * 1.5 - 0.2).map(([u, dt]) => P(t + dt, side * (u + 20.8))), 2.5, 1, main);
        pearl(t, 0, 4);
      }
    } else if (k === 7) {
      // Wolf's teeth (volchiy zub): chevrons, a pearl in each.
      const [n, p] = fit(36);
      selvedges();
      for (let i = 0; i < n; i++) {
        const t = a + (i + 0.5) * p;
        satin([P(t - 10, 15.6), P(t + 8, 0), P(t - 10, -15.6)], 2.5, 1, main);
        pearl(t - 7, 0, 3.2);
      }
    } else if (k === 8) {
      // A chain of links, a fine link through each pair.
      const [n, p] = fit(48);
      cord([P(a, 0), P(b, 0)], line, 2.4);
      for (let i = 0; i < n; i++) satin(arc(0, 0, 10.4, 17.4, 0, TAU).map(([u, dt]) => P(a + (i + 0.5) * p + dt, u)), 2.8, 1, main);
      for (let i = 1; i < n; i++) cord(arc(0, 0, 8, 15.6, 0, TAU).map(([u, dt]) => P(a + i * p + dt, u)), line, 3.2);
    } else if (k === 10) {
      // Heart palmettes, a bud in each.
      const [n, p] = fit(60);
      selvedges();
      for (let i = 0; i < n; i++) {
        const t = a + (i + 0.5) * p;
        for (const side of [1, -1]) satin(arc(8, 2, 7.2, 16, 0, TAU, -0.35).map(([u, dt]) => P(t + dt, side * u)), 2.3, 1, main);
        leaf(P(t - 14, 0), P(t + 5, 0), 4.4 * z, 0.95, main);
        if (i) pearl(t - p / 2, 0, 3.2);
      }
    } else {
      // Battlements (zubatka) facing each other, a boss between.
      const [n, p] = fit(56);
      selvedges();
      for (const side of [1, -1]) {
        const path = [P(a, side * 5.2)];
        for (let i = 0; i < n; i++) {
          const t = a + i * p;
          path.push(P(t + p / 4, side * 5.2), P(t + p / 4, side * 13.6), P(t + 3 * p / 4, side * 13.6), P(t + 3 * p / 4, side * 5.2));
        }
        path.push(P(b, side * 5.2));
        satin(path, 2.5, 1, main);
      }
      for (let i = 0; i < n; i++) pearl(a + (i + 0.5) * p, 0, 3.6);
    }
  }

  // Algebraic Frieze Symmetry Group Engine (F1..F7 x 20 canonical tile atoms x 6 rails = 2,520+ borders).
  // Every tile is strictly period-fitted between clasps so repeats never clip.
  function friezeAlgebra(spec, L, a, b, hw, main, line) {
    const z = hw / 20;
    const P = (t, u) => L(t, u * z);
    const group = spec % 7;
    const atom = Math.floor(spec / 7) % 20;
    const rail = Math.floor(spec / 140) % 6;
    const baseLen = (atom === 6 || atom === 10 || atom === 16) ? 56 : (atom === 0 || atom === 7 || atom === 13) ? 52 : 44;
    const n = Math.max(2, Math.round((b - a) / baseLen));
    const p = (b - a) / n;
    const pearl = (t, u, r, st = line) => s.knot(...P(t, u), r * Math.min(1, z + 0.08), st === 1 ? 0 : 3);

    // 6 rail molding stacks along the outer selvedges
    if (rail === 0) {
      for (const u of [-18.5, 18.5]) cord([P(a, u), P(b, u)], line, 2.5);
    } else if (rail === 1) {
      for (const u of [-18.5, 18.5]) cord([P(a, u), P(b, u)], line, 2.2);
      for (let i = 0; i <= n; i++) for (const u of [-16.5, 16.5]) pearl(a + i * p, u, 2.4, line);
    } else if (rail === 2) {
      for (const u of [-18.2, 18.2]) {
        cord([P(a, u), P(b, u)], main === 2 ? 2 : line, 2.9);
        for (let t = a + 8; t < b - 4; t += 14) s.run([P(t, u - 2.2), P(t, u + 2.2)], 1.9, 0.9, false, main ? 0 : 1);
      }
    } else if (rail === 3) {
      for (const u of [-18.0, 18.0]) s.chainStitch(s.samples(Math.max(8, Math.ceil((b - a) / 8)), t => P(a + (b - a) * t, u)), 2.2, 0.88, line);
    } else if (rail === 4) {
      for (const side of [-1, 1]) {
        const steps = n * 4;
        cord(s.samples(steps, (t, i) => P(a + (b - a) * t, side * (i % 2 ? 19.0 : 14.8))), line, 2.2);
      }
    } else {
      for (const u of [-18.8, 18.8]) cord([P(a, u), P(b, u)], line, 2.7);
      for (const u of [-15.2, 15.2]) cord([P(a, u), P(b, u)], main === 2 ? 0 : 1, 1.8, 0.68);
    }

    // Draw one canonical tile atom inside local (tau in [-0.46, 0.46], v in [-13.5, 13.5]),
    // transformed cleanly by symmetry reflections (st = +/-1, su = +/-1).
    const drawAtom = (tc, st, su) => {
      const Q = (tau, v) => P(tc + st * tau * p, su * v);
      const halfSpan = p * 0.44;
      if (atom === 0) {
        // Acanthus S-volute + leaf
        const pts = s.samples(10, t => Q(-0.40 + 0.80 * t, 9.5 * Math.sin(TAU * t)));
        s.run(pts, 2.8, 0.95, false, main);
        leaf(Q(-0.1, 2), Q(0.28, 12.5), 3.6, 0.95, main);
        pearl(tc + st * 0.24 * p, su * -8.0, 2.5);
      } else if (atom === 1) {
        // Trefoil fleur-de-lis bud
        leaf(Q(0, -11), Q(0, 12), 4.2, 0.96, main);
        leaf(Q(0, -4), Q(-0.28, 8.5), 3.2, 0.92, main);
        leaf(Q(0, -4), Q(0.28, 8.5), 3.2, 0.92, main);
        pearl(tc, su * -11.5, 2.6);
      } else if (atom === 2) {
        // Liturgical crosslet + flanking pearls
        s.column(Q(-0.24, 0), Q(0.24, 0), 2.5, 0, 0.96, main);
        s.column(Q(0, -10.5), Q(0, 10.5), 2.5, 0, 0.96, main);
        pearl(tc + st * 0.34 * p, su * 8.5, 2.3);
        pearl(tc - st * 0.34 * p, su * -8.5, 2.3);
      } else if (atom === 3) {
        // 3-blade palmette fan
        for (const [dt, dv] of [[-0.30, 10], [0, 13], [0.30, 10]]) leaf(Q(0, -10), Q(dt, dv), 3.3, 0.95, main);
        pearl(tc, su * -11, 2.7);
      } else if (atom === 4) {
        // Lotus chalice bloom
        satin([Q(-0.34, 9), Q(-0.16, -6), Q(0.16, -6), Q(0.34, 9)], 2.3, 0.96, main);
        leaf(Q(0, -6), Q(0, 12.5), 3.8, 0.96, main);
        cord([Q(-0.20, -11), Q(0.20, -11)], line, 2.4);
      } else if (atom === 5) {
        // Ruthenian hooked diamond
        satin([Q(0, 12), Q(0.30, 0), Q(0, -12), Q(-0.30, 0), Q(0, 12)], 2.2, 0.96, main);
        s.run([Q(0.16, 6.5), Q(0.36, 11.5), Q(0.42, 7.5)], 2.1, 0.92, false, line);
        s.run([Q(-0.16, -6.5), Q(-0.36, -11.5), Q(-0.42, -7.5)], 2.1, 0.92, false, line);
        pearl(tc, 0, 2.8);
      } else if (atom === 6) {
        // Stepped Greek fret
        satin([Q(-0.44, -9.5), Q(-0.44, 9.5), Q(0.34, 9.5), Q(0.34, -3.5), Q(-0.10, -3.5), Q(-0.10, 3.5), Q(0.12, 3.5)], 2.1, 0.95, main);
      } else if (atom === 7) {
        // Grape cluster + curled tendril
        const pts = s.samples(8, t => Q(-0.36 + 0.72 * t, -4 + 8 * Math.sin(Math.PI * t)));
        s.run(pts, 2.3, 0.9, false, line);
        for (const [dt, dv] of [[-0.10, 6], [0.06, 6], [-0.02, 11]]) pearl(tc + st * dt * p, su * dv, 2.6, main === 2 ? 3 : 0);
        leaf(Q(0.08, -2), Q(0.36, -11), 3.4, 0.94, main);
      } else if (atom === 8) {
        // Pomegranate oval + crown
        satin(arc(0, 0, 7.5, Math.min(13, halfSpan * 0.62), 0, TAU).map(([v, dt]) => P(tc + st * dt, su * v)), 2.2, 0.96, main);
        pearl(tc, 0, 2.8);
        leaf(Q(0.24, 0), Q(0.42, 6), 2.5, 0.92, line);
      } else if (atom === 9) {
        // Nested double chevron
        satin([Q(-0.36, 12), Q(0.12, 0), Q(-0.36, -12)], 2.3, 0.96, main);
        cord([Q(-0.10, 10), Q(0.34, 0), Q(-0.10, -10)], line, 2.2);
      } else if (atom === 10) {
        // Guilloche wave eyelet
        satin(s.samples(12, t => Q(-0.46 + 0.92 * t, 9.5 * Math.sin(Math.PI * t))), 2.5, 0.96, main);
        cord(s.samples(12, t => Q(-0.46 + 0.92 * t, -9.5 * Math.sin(Math.PI * t))), line, 2.2);
        pearl(tc, 0, 3.0);
      } else if (atom === 11) {
        // Feathered wing chevron
        for (let k = 0; k < 3; k++) leaf(Q(-0.32 + k * 0.14, -9 + k * 2), Q(0.08 + k * 0.14, 11 - k * 2), 2.8, 0.95, k === 1 ? line : main);
      } else if (atom === 12) {
        // 8-point starlet
        for (let k = 0; k < 4; k++) {
          const ang = k * Math.PI / 4, r = k % 2 ? 9.5 : 12.5;
          s.run([P(tc - r * Math.cos(ang), -r * Math.sin(ang)), P(tc + r * Math.cos(ang), r * Math.sin(ang))], 2.4, 0.96, false, k % 2 ? line : main);
        }
        pearl(tc, 0, 2.8);
      } else if (atom === 13) {
        // Baroque C-scroll volute
        satin(s.samples(12, t => {
          const ang = -0.3 + t * 3.8;
          const r = 10.5 * (1 - 0.52 * t);
          return Q(-0.08 + (r * Math.cos(ang)) / p, r * Math.sin(ang));
        }), 2.2, 0.95, main);
        pearl(tc + st * 0.30 * p, su * 8.0, 2.4);
      } else if (atom === 14) {
        // Stepped zubatka battlement
        satin([Q(-0.45, -7), Q(-0.22, -7), Q(-0.22, 10), Q(0.22, 10), Q(0.22, -7), Q(0.45, -7)], 2.3, 0.96, main);
        pearl(tc, su * 1.5, 2.7);
      } else if (atom === 15) {
        // Heart-palmette arch
        satin(s.samples(12, t => {
          const a = t * Math.PI;
          return Q(-0.34 + 0.68 * t, -8 + 19 * Math.sin(a));
        }), 2.3, 0.96, main);
        leaf(Q(0, -10), Q(0, 6), 3.5, 0.95, line);
      } else if (atom === 16) {
        // Interlocked Vesica link
        satin(arc(0, 0, 8.5, Math.min(16, halfSpan * 0.85), 0, TAU).map(([v, dt]) => P(tc + st * dt, su * v)), 2.3, 0.96, main);
        cord([Q(-0.46, 0), Q(0.46, 0)], line, 2.1);
      } else if (atom === 17) {
        // Teardrop pearl-pendant
        leaf(Q(0, 12), Q(0, -6), 4.5, 0.96, main);
        pearl(tc, su * -10.5, 3.0);
        cord([Q(-0.36, 12), Q(0.36, 12)], line, 2.2);
      } else if (atom === 18) {
        // Crescent and star
        satin(s.samples(10, t => {
          const a = -1.2 + t * 2.4;
          return Q(-0.10 + (9 * Math.cos(a)) / p, 10 * Math.sin(a));
        }), 2.4, 0.96, main);
        pearl(tc + st * 0.24 * p, 0, 3.0);
      } else {
        // Mini chalice + crosslet
        satin([Q(-0.24, 9), Q(0, 1), Q(0.24, 9)], 2.4, 0.96, main);
        s.column(Q(0, 1), Q(0, -11), 2.3, 0, 0.95, main);
        cord([Q(-0.20, -11), Q(0.20, -11)], line, 2.4);
        pearl(tc, su * 10, 2.6);
      }
    };

    // Apply the chosen Frieze Symmetry Group F1..F7 across all n period cells
    for (let i = 0; i < n; i++) {
      const tc = a + (i + 0.5) * p;
      const alt = i % 2 ? -1 : 1;
      if (group === 0) {
        // F1 (hop): pure translation
        drawAtom(tc, 1, 1);
      } else if (group === 1) {
        // F2 (step): glide reflection
        drawAtom(tc, 1, alt);
      } else if (group === 2) {
        // F3 (jump): horizontal mirror (top + bottom)
        drawAtom(tc, 1, 1);
        if (atom !== 2 && atom !== 5 && atom !== 12 && atom !== 16) drawAtom(tc, 1, -1);
      } else if (group === 3) {
        // F4 (sidle): vertical mirror inside alternating cells
        drawAtom(tc, alt, 1);
      } else if (group === 4) {
        // F5 (spinning hop): 180-degree half-turn alternation
        drawAtom(tc, alt, alt);
      } else if (group === 5) {
        // F6 (spinning jump): bilateral glide + divider pearl
        drawAtom(tc, alt, 1);
        if (i) pearl(tc - p / 2, 0, 2.9);
      } else {
        // F7 (spinning sidle): full cell symmetry + midpoint bead
        drawAtom(tc, 1, alt);
        if (i) {
          pearl(tc - p / 2, 8.5, 2.2);
          pearl(tc - p / 2, -8.5, 2.2);
        }
      }
    }
  }

  // What the frame is trimmed with. Spanning compositions (1x2 cartouches,
  // 2x1 lintels and 2x2 monuments) live in multiple hoops and must agree in
  // trim and metal, so theirs is asked of the anchor corner first.
  const bx = Math.floor(x / 2) * 2, by = Math.floor(y / 2) * 2;
  let trimOre = 0;
  const trimmed = () => {
    const ax = span >= 3 ? bx : x;
    const ay = (span >= 1 && span <= 6) ? by : y;
    const [, line] = metals(chance(ax, ay, part, 12), span ? 0.42 : 0.18, 0);
    trimOre = ore;
    return line;
  };
  let trim = span ? trimmed() : null;

  // The band under the panel, from clasp to clasp. Spanning compositions
  // omit interior horizontal bands across their middle.
  if (span !== 2 && span !== 5 && span !== 6) {
    const a = O + 31, b = 395;
    const style = chance(0, y, part, 4);
    const [main, line] = metals(chance(0, y, part, 5), 0.34, style < 0.55 ? 0 : 0.14);
    for (const u of [-23.2, 23.2]) cord([[a, O + u], [b, O + u]], line);
    const row = prayerRow(x, y, part);
    // A whole phrase between two clasps, the next one after the next clasp:
    // sewn directly from compiled Monomakh vector outlines, never cut.
    if (row !== null) s.sewText(SEWN_WORDS[row], (a + b) / 2, O, 30, b - a - 20, 0, 1.3);
    else {
      const useAlg = chance(0, y, part, 81) < 0.72;
      if (useAlg) {
        const z = zoneOf(0, y, part);
        const spec = Math.floor(chance(0, y, part, 82) * 840) + z * 7;
        friezeAlgebra(spec, (t, u) => [t, O + u], a + 4, b - 4, 16.5, main, line);
      } else {
        const fk = Math.floor(chance(0, y, part, 7) * 12);
        frieze(fk, (t, u) => [t, O + u], a + 4, b - 4, 16.5, main, line, fk === 4);
      }
    }
  }

  // The clasp (naugol'nik) at the crossroads: Dihedral D_n synthesizer (4,800+
  // combinations of order, bezel, radial core, center boss & corner satellites)
  // alongside the 7 classic clasps. Omitted at the interior center of 2x2 icons.
  if (span !== 6) {
    const [main, line] = metals(chance(x, y, part, 8), 0.45, 0.18);
    const at = (u, v) => [O + u, O + v];
    const boss = line === 2 ? 3 : 0;
    const useDihedral = chance(x, y, part, 83) < 0.78;
    if (useDihedral) {
      const orders = [4, 6, 8, 12];
      const n = orders[Math.floor(chance(x, y, part, 84) * 4)];
      const bezel = Math.floor(chance(x, y, part, 85) * 6);
      const core = Math.floor(chance(x, y, part, 86) * 10);
      const centerB = Math.floor(chance(x, y, part, 87) * 5);
      const sat = Math.floor(chance(x, y, part, 88) * 4);
      // 6 outer bezels
      if (bezel === 0) cord([at(-21, -21), at(21, -21), at(21, 21), at(-21, 21), at(-21, -21)], line, 2.9);
      else if (bezel === 1) cord([at(0, 22), at(22, 0), at(0, -22), at(-22, 0), at(0, 22)], line, 2.9);
      else if (bezel === 2) cord(arc(O, O, 19.5, 19.5, 0, TAU), line, 2.9);
      else if (bezel === 3) s.braidRing(O, O, 18.5, line === 2 ? 2 : 1);
      else if (bezel === 4) {
        const oct = s.samples(8, t => at(21 * Math.cos(Math.PI / 8 + t * TAU), 21 * Math.sin(Math.PI / 8 + t * TAU)));
        cord(oct, line, 2.8);
      } else {
        for (let i = 0; i < 4; i++) {
          const a = i * Math.PI / 2;
          cord(arc(O + 9.5 * Math.cos(a), O + 9.5 * Math.sin(a), 11, 11, a - 1.75, a + 1.75), line, 2.7);
        }
      }
      // 10 Dihedral D_n radial cores
      for (let i = 0; i < n; i++) {
        const a = i * TAU / n, ca = Math.cos(a), sa = Math.sin(a);
        const a2 = (i + 0.5) * TAU / n, c2 = Math.cos(a2), s2 = Math.sin(a2);
        if (core === 0) s.column(at(3 * ca, 3 * sa), at(15.5 * ca, 15.5 * sa), 2.5, 0, 0.96, main);
        else if (core === 1) leaf(at(3.5 * ca, 3.5 * sa), at(16.5 * ca, 16.5 * sa), n > 6 ? 2.6 : 4.2, 0.96, main);
        else if (core === 2) s.column(at(2 * ca, 2 * sa), at(16.5 * ca, 16.5 * sa), 4.0, -3.2, 0.96, main);
        else if (core === 3) {
          leaf(at(4 * ca, 4 * sa), at(16 * ca, 16 * sa), 3.4, 0.95, main);
          if (n <= 8) s.knot(...at(12.5 * c2, 12.5 * s2), 2.2, boss);
        } else if (core === 4) {
          s.run([at(4 * ca, 4 * sa), at(14.5 * ca, 14.5 * sa), at(11 * c2, 11 * s2)], 2.3, 0.94, false, i % 2 ? line : main);
        } else if (core === 5) {
          s.column(at(3 * ca, 3 * sa), at(15 * ca, 15 * sa), 1.8, 2.2, 0.96, main);
        } else if (core === 6) {
          satin(arc(O + 8 * ca, O + 8 * sa, 6.2, 6.2, a - 2.0, a + 2.0), 1.9, 0.95, main);
        } else if (core === 7) {
          s.run([at(4 * ca, 4 * sa), at(15.5 * ca, 15.5 * sa)], 2.4, 0.96, false, i % 2 ? line : main);
          s.knot(...at(15.5 * ca, 15.5 * sa), 2.0, i % 2 ? boss : 0);
        } else if (core === 8) {
          s.run([at(6 * ca, 6 * sa), at(15 * c2, 15 * s2), at(6 * Math.cos((i + 1) * TAU / n), 6 * Math.sin((i + 1) * TAU / n))], 2.3, 0.95, false, main);
        } else {
          leaf(at(4 * ca, 4 * sa), at(14.5 * ca, 14.5 * sa), 3.0, 0.94, i % 2 ? line : main);
        }
      }
      // 5 center bosses
      if (centerB === 0) s.knot(O, O, 4.2, boss);
      else if (centerB === 1) s.bullionRing(O, O, 6.2, boss);
      else if (centerB === 2) { s.column(at(-5.5, 0), at(5.5, 0), 2.2, 0, 1, boss); s.column(at(0, -5.5), at(0, 5.5), 2.2, 0, 1, boss); }
      else if (centerB === 3) { s.knot(O, O, 3.2, 0); cord(arc(O, O, 6.5, 6.5, 0, TAU), line, 2.0); }
      else s.knot(O, O, 4.8, 0);
      // 4 corner satellites
      if (sat === 1) { for (const u of [-17.5, 17.5]) for (const v of [-17.5, 17.5]) s.knot(...at(u, v), 2.3, boss); }
      else if (sat === 2) { for (const u of [-1, 1]) for (const v of [-1, 1]) leaf(at(u * 13, v * 13), at(u * 19, v * 19), 2.4, 0.92, main); }
      else if (sat === 3) { for (const u of [-18, 18]) for (const v of [-18, 18]) s.knot(...at(u, v), 2.1, 0); }
    } else {
      cord([at(-21, -21), at(21, -21), at(21, 21), at(-21, 21), at(-21, -21)], line, 3.0);
      const k = Math.floor(chance(x, y, part, 9) * 7);
      const four = (f) => { for (let i = 0; i < 4; i++) f(Math.cos(i * Math.PI / 2), Math.sin(i * Math.PI / 2)); };
      if (k === 0) {
        four((c, d) => leaf(at(4 * c, 4 * d), at(17 * c, 17 * d), 5, 1, main));
        four((c, d) => s.knot(...at(11.5 * (c - d), 11.5 * (c + d)), 2.8, boss));
        s.knot(O, O, 4.2, boss);
      } else if (k === 1) {
        for (const turn of [0, Math.PI / 4]) satin(s.samples(4, (t, i) => at(15.5 * Math.cos(turn + (i + 0.5) * Math.PI / 2), 15.5 * Math.sin(turn + (i + 0.5) * Math.PI / 2))), 2.0, 1, main);
        s.knot(O, O, 4.4, boss);
      } else if (k === 2) {
        cord([at(0, 18), at(18, 0), at(0, -18), at(-18, 0), at(0, 18)], line, 3.0);
        s.column(at(-12.5, 0), at(12.5, 0), 3, 0, 1, main);
        s.column(at(0, -12.5), at(0, 12.5), 3, 0, 1, main);
      } else if (k === 3) {
        for (let q = 0; q < 4; q++) {
          const links = [[15.6, 7.4, main, 1], [7.4, 15.6, line, 0.9]];
          for (const [rx, ry, style, silk] of q % 2 ? links.reverse() : links) {
            satin(arc(O, O, rx, ry, q * Math.PI / 2, (q + 1) * Math.PI / 2), 2.3, silk, style);
          }
        }
      } else if (k === 4) {
        cord(arc(O, O, 14.5, 14.5, 0, TAU), line, 3.2);
        s.column(at(-14, 0), at(14, 0), 3, 0, 1, main);
        s.column(at(0, -14), at(0, 14), 3, 0, 1, main);
        for (const u of [-17, 17]) for (const v of [-17, 17]) s.knot(...at(u, v), 2.4, boss);
      } else if (k === 5) {
        four((c, d) => cord([at(4 * (c - d), 4 * (c + d)), at(12.5 * (c - d), 12.5 * (c + d))], line, 3.0));
        four((c, d) => s.column(at(2 * c, 2 * d), at(18 * c, 18 * d), 4.6, -4, 1, main));
        s.knot(O, O, 3.8, boss);
      } else {
        four((c, d) => satin(arc(O + 8.6 * c, O + 8.6 * d, 7.2, 7.2, Math.atan2(d, c) - 2.2, Math.atan2(d, c) + 2.2), 2.1, 1, main));
        s.knot(O, O, 4, boss);
        for (const u of [-17.5, 17.5]) for (const v of [-17.5, 17.5]) s.knot(...at(u, v), 2.4, boss);
      }
    }
  }

  // The ribbon on the panel's left, from its clasp to the next one up.
  // Omitted across the interior vertical seam of 2x2 monuments (4, 6) and 2x1 lintels (8).
  // Every 6th column can carry a continuous golden liturgical orphrey band;
  // Vazon & Kyivan Baroque zones favour continuous climbing vines.
  if (span !== 4 && span !== 6 && span !== 8) {
    const z = zoneOf(x, y, part);
    const zx = Math.floor(x / 6), zy = Math.floor(y / 6);
    const orphrey = ((x % 6) + 6) % 6 === 0 && chance(zx, zy, part, 59) < 0.72;
    const vineCol = !orphrey && chance(x, zy, part, 31) < (z === 2 || z === 8 ? 0.48 : 0.24);
    let main, line, fk;
    if (orphrey) {
      [main, line] = metals(chance(zx, zy, part, 60) * 0.28, 0.32, 0.08);
      fk = [1, 4, 5, 9][Math.floor(chance(zx, zy, part, 61) * 4)];
      frieze(fk, (t, u) => [O + u, t], O + 33, 593, 20, main, line, true);
    } else if (vineCol) {
      [main, line] = metals(chance(x, zy, part, 32), 0.30, 0.10);
      frieze(4, (t, u) => [O + u, t], O + 33, 593, 20, main, line, true);
    } else if (chance(x, y, part, 89) < 0.70) {
      [main, line] = metals(chance(x, y, part, 10), 0.28, 0.1);
      const spec = Math.floor(chance(x, y, part, 90) * 840) + z * 13;
      friezeAlgebra(spec, (t, u) => [O + u, t], O + 33, 593, 20, main, line);
    } else {
      [main, line] = metals(chance(x, y, part, 10), 0.28, 0.1);
      fk = Math.floor(chance(x, y, part, 11) * 12);
      frieze(fk, (t, u) => [O + u, t], O + 33, 593, 20, main, line, fk === 4);
    }
  }

  // The frame.
  trim ??= trimmed();
  const gem = trim === 2 ? 3 : 0;
  if (span === 7 || span === 8) {
    // One half of a 2x1 horizontal choir lintel: continuous bitten-out outer
    // frame + inner cord + outer corner pearls + top/bottom waist pearls.
    const right = span === 8, sx = right ? 1 : -1;
    const outX = CX + sx * FX, seamX = right ? 0 : 400;
    for (const [inset, sew] of [[0, (p) => satin(p, 3.6)], [9.6, (p) => cord(p, trim, 3.0)]]) {
      const fy = FY - inset, r = 21.6 + inset, lean = Math.asin(inset / r);
      const bH = Math.atan2(Math.sin(lean), -sx * Math.cos(lean));
      const bV = Math.atan2(Math.cos(lean), -sx * Math.sin(lean));
      const tV = Math.atan2(-Math.cos(lean), -sx * Math.sin(lean));
      const tH = Math.atan2(-Math.sin(lean), -sx * Math.cos(lean));
      sew([
        [seamX, CY - fy],
        ...arc(outX, CY - FY, r, r, bH, bV),
        ...arc(outX, CY + FY, r, r, tV, tH),
        [seamX, CY + fy],
      ]);
    }
    for (const sy of [-1, 1]) {
      s.knot(outX - sx * 5.6, CY + sy * (FY - 5.6), 5.2, gem);
      if (right) s.knot(CX - 200, CY + sy * FY, 5.4, gem);
    }
  } else if (span >= 3) {
    // One quadrant of a 2x2 monumental spanning icon: continuous bitten-out
    // outer frame, twin inner cord, corner pearl and midpoint waist pearls.
    const right = span === 4 || span === 6, top = span === 5 || span === 6;
    const sx = right ? 1 : -1, sy = top ? 1 : -1;
    const outX = CX + sx * FX, outY = CY + sy * FY;
    const seamX = right ? 0 : 400, seamY = top ? 0 : 600;
    for (const [inset, sew] of [[0, (p) => satin(p, 3.6)], [9.6, (p) => cord(p, trim, 3.0)]]) {
      const r = 21.6 + inset, lean = Math.asin(inset / r);
      const aVert = Math.atan2(-sy * Math.cos(lean), -sx * Math.sin(lean));
      const aHoriz = Math.atan2(-sy * Math.sin(lean), -sx * Math.cos(lean));
      sew([
        [outX - sx * inset, seamY],
        ...arc(outX, outY, r, r, aVert, aHoriz),
        [seamX, outY - sy * inset],
      ]);
    }
    s.knot(outX - sx * 5.6, outY - sy * 5.6, 5.4, gem);
    if (top) s.knot(outX, CY - 300, 5.6, gem);
    if (right) s.knot(CX - 200, outY, 5.6, gem);
  } else if (span) {
    // A cartouche two panels tall: what of it is in this hoop. Its corners
    // are bitten out, with a pearl in each, and one at each side of its waist.
    const waist = span === 1 ? CY + 300 : CY - 300, sy = span === 1 ? -1 : 1, far = span === 1 ? 600 : 0;
    const end = waist + sy * 561.6;
    for (const [inset, sew] of [[0, (p) => satin(p, 3.6)], [9.6, (p) => cord(p, trim, 3.0)]]) {
      const fx = FX - inset, r = 21.6 + inset, lean = Math.asin(inset / r), q = Math.PI / 2;
      // Along one side, round the end and back along the other.
      sew([
        [CX - fx, far],
        ...arc(CX - FX, end, r, r, -sy * (q - lean), -sy * lean),
        ...arc(CX + FX, end, r, r, Math.PI + sy * lean, Math.PI + sy * (q - lean)),
        [CX + fx, far],
      ]);
    }
    for (const side of [-1, 1]) {
      s.knot(CX + side * (FX - 5.6), end - sy * 5.6, 5.2, gem);
      if (span === 2) s.knot(CX + side * FX, waist, 5.4, gem);
    }
  } else {
    // Architectural Frame Molding Algebra (7 silhouettes x 10 corners x 8 moldings = 560+ frames).
    // A panel that is cut keeps a plain outer rule so interior cords stay clean.
    const split = !motif && cut < 0.42;
    const box = (hx, hy, cx = CX, cy = CY) => [[cx - hx, cy - hy], [cx + hx, cy - hy], [cx + hx, cy + hy], [cx - hx, cy + hy], [cx - hx, cy - hy], [cx - hx + 6, cy - hy]];
    if (split) {
      satin(box(FX, FY), 3.4);
    } else {
      const sil = Math.floor(chance(x, y, part, 91) * 7);
      const corner = Math.floor(chance(x, y, part, 92) * 10);
      const mold = Math.floor(chance(x, y, part, 93) * 8);
      const buildOutline = (hx, hy) => {
        if (sil === 1) {
          // Kokoshnik ogee-arched top
          const top = s.samples(20, t => {
            const u = (t - 0.5) * 2, au = Math.abs(u);
            return [CX + u * hx, CY + hy - 54 + 54 * Math.pow(1 - au, 0.65) * (1 + 0.22 * Math.sin(Math.PI * (1 - au)))];
          });
          return [[CX - hx, CY - hy], [CX + hx, CY - hy], [CX + hx, CY + hy - 54], ...top.slice().reverse(), [CX - hx, CY - hy]];
        }
        if (sil === 2) {
          // Double-ogee mandorla arch (top + bottom)
          const arch = (sy) => s.samples(16, t => {
            const u = (t - 0.5) * 2, au = Math.abs(u);
            return [CX + u * hx, CY + sy * (hy - 46 + 46 * Math.pow(1 - au, 0.68))];
          });
          return [...arch(-1), ...arch(1).reverse(), [CX - hx, CY - hy + 46]];
        }
        if (sil === 3) {
          // Scalloped gothic arcade top
          const top = [];
          for (let k = 0; k < 3; k++) {
            const ax = CX + hx - (k + 0.5) * (2 * hx / 3);
            top.push(...arc(ax, CY + hy - 26, hx / 3, 26, 0, Math.PI));
          }
          return [[CX - hx, CY - hy], [CX + hx, CY - hy], [CX + hx, CY + hy - 26], ...top, [CX - hx, CY - hy]];
        }
        if (sil === 4) {
          // Pinched-waist baroque cartouche
          const side = (sx) => s.samples(16, t => {
            const v = (t - 0.5) * 2;
            const pinch = 1 - 0.08 * Math.exp(-v * v * 9);
            return [CX + sx * hx * pinch, CY + v * hy];
          });
          return [...side(-1), ...side(1).reverse(), [CX - hx, CY - hy]];
        }
        if (sil === 5) {
          // Chamfered octagon
          const c = Math.min(28, hx * 0.18);
          return [[-hx + c, -hy], [hx - c, -hy], [hx, -hy + c], [hx, hy - c], [hx - c, hy], [-hx + c, hy], [-hx, hy - c], [-hx, -hy + c], [-hx + c, -hy]].map(([u, v]) => [CX + u, CY + v]);
        }
        if (sil === 6) {
          // Hexagonal tall lozenge frame
          return [[CX, CY - hy], [CX + hx, CY - hy * 0.64], [CX + hx, CY + hy * 0.64], [CX, CY + hy], [CX - hx, CY + hy * 0.64], [CX - hx, CY - hy * 0.64], [CX, CY - hy]];
        }
        // Rectangular silhouettes with 10 distinct corner profiles
        if (corner === 1) {
          // Bitten-out pearl arcs
          const path = [];
          for (const [sx, sy, a0] of [[-1, -1, 0], [1, -1, Math.PI / 2], [1, 1, Math.PI], [-1, 1, 1.5 * Math.PI]]) {
            path.push(...arc(CX + sx * hx, CY + sy * hy, 20, 20, a0 + Math.PI / 2, a0));
          }
          return [...path, path[0]];
        }
        if (corner === 2) {
          // Chamfered bevel corners
          const c = 24;
          return [[-hx + c, -hy], [hx - c, -hy], [hx, -hy + c], [hx, hy - c], [hx - c, hy], [-hx + c, hy], [-hx, hy - c], [-hx, -hy + c], [-hx + c, -hy]].map(([u, v]) => [CX + u, CY + v]);
        }
        if (corner === 3) {
          // Stepped Greek-indent corners
          const c = 20;
          return [[-hx + c, -hy], [hx - c, -hy], [hx - c, -hy + c], [hx, -hy + c], [hx, hy - c], [hx - c, hy - c], [hx - c, hy], [-hx + c, hy], [-hx + c, hy - c], [-hx, hy - c], [-hx, -hy + c], [-hx + c, -hy + c], [-hx + c, -hy]].map(([u, v]) => [CX + u, CY + v]);
        }
        if (corner === 4) {
          // Trefoil-lobed outer corner arcs
          const path = [];
          for (const [sx, sy, a0] of [[-1, -1, Math.PI], [1, -1, 1.5 * Math.PI], [1, 1, 0], [-1, 1, Math.PI / 2]]) {
            path.push(...arc(CX + sx * (hx - 12), CY + sy * (hy - 12), 13, 13, a0 + Math.PI / 2, a0));
          }
          return [...path, path[0]];
        }
        if (corner === 5) {
          // Double-stepped notched cross corners
          const c = 14;
          return [[-hx + c * 2, -hy], [hx - c * 2, -hy], [hx - c * 2, -hy + c], [hx - c, -hy + c], [hx - c, -hy + c * 2], [hx, -hy + c * 2], [hx, hy - c * 2], [hx - c, hy - c * 2], [hx - c, hy - c], [hx - c * 2, hy - c], [hx - c * 2, hy], [-hx + c * 2, hy], [-hx + c * 2, hy - c], [-hx + c, hy - c], [-hx + c, hy - c * 2], [-hx, hy - c * 2], [-hx, -hy + c * 2], [-hx + c, -hy + c * 2], [-hx + c, -hy + c], [-hx + c * 2, -hy + c], [-hx + c * 2, -hy]].map(([u, v]) => [CX + u, CY + v]);
        }
        return box(hx, hy).slice(0, 5);
      };

      const outer = buildOutline(FX, FY);
      // 8 molding stacks
      if (mold === 0) {
        satin(outer, 3.3);
      } else if (mold === 1) {
        satin(outer, 3.2);
        cord(buildOutline(FX - 8.5, FY - 8.5), trim, 2.7);
      } else if (mold === 2) {
        satin(outer, 2.9);
        for (let v = -FY + 36; v < FY - 14; v += 32) for (const sx of [-1, 1]) s.knot(CX + sx * FX, CY + (sx > 0 ? v : -v), 4.1, gem);
        for (let u = -FX + 34; u < FX - 14; u += 32) for (const sy of [-1, 1]) s.knot(CX + (sy > 0 ? -u : u), CY + sy * FY, 4.1, gem);
      } else if (mold === 3) {
        satin(outer, 2.9);
        s.chainStitch(along(buildOutline(FX - 7.5, FY - 7.5), 8.5), 2.5, 0.9, trim);
      } else if (mold === 4) {
        satin(outer, 3.0, 0.96, trim === 2 ? 2 : 0);
        cord(buildOutline(FX - 7.5, FY - 7.5), trim === 2 ? 0 : 1, 2.4);
      } else if (mold === 5) {
        cord(outer, trim, 3.1);
        const inn = buildOutline(FX - 8.0, FY - 8.0);
        cord(inn, 0, 2.6);
        const pts = along(outer, 16);
        for (let i = 0; i < pts.length; i += 2) s.knot(pts[i][0], pts[i][1], 2.5, i % 4 ? 0 : gem);
      } else if (mold === 6) {
        satin(outer, 3.3);
        const inn = buildOutline(FX - 9.5, FY - 9.5);
        satin(inn, 1.9, 0.9, trim);
      } else {
        satin(outer, 3.2);
        cord(buildOutline(FX - 7.0, FY - 7.0), trim, 2.4);
        cord(buildOutline(FX - 13.0, FY - 13.0), 1, 1.9, 0.72);
      }

      // Corner ornaments for rectangular/cartouche profiles (corners 1, 6, 7, 8, 9)
      if (sil === 0 || sil === 4) {
        if (corner === 1 || corner === 6) {
          for (const sx of [-1, 1]) for (const sy of [-1, 1]) s.knot(CX + sx * (FX - 5.2), CY + sy * (FY - 5.2), 4.7, gem);
        } else if (corner === 7) {
          for (const sx of [-1, 1]) for (const sy of [-1, 1]) s.bullionRing(CX + sx * (FX - 8), CY + sy * (FY - 8), 6.5, gem);
        } else if (corner === 8) {
          for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
            leaf([CX + sx * (FX - 3), CY + sy * (FY - 3)], [CX + sx * (FX - 18), CY + sy * (FY - 18)], 3.8, 0.95, gem === 3 ? 2 : 0);
            s.knot(CX + sx * (FX - 4), CY + sy * (FY - 4), 3.4, gem);
          }
        } else if (corner === 9) {
          for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
            s.knot(CX + sx * (FX - 5), CY + sy * (FY - 5), 4.2, gem);
            s.knot(CX + sx * (FX - 16), CY + sy * (FY - 5), 2.8, 0);
            s.knot(CX + sx * (FX - 5), CY + sy * (FY - 16), 2.8, 0);
          }
        }
      }
      if (sil === 1 || sil === 2) s.knot(CX, CY + FY + 2, 4.6, gem);
    }
    // A fine cord round each piece of a panel that is cut.
    if (split) {
      const hx = cut < 0.2 ? FX / 2 : FX;
      for (const sy of [-1, 1]) for (const sx of cut < 0.2 ? [-sy, sy] : [0]) {
        cord(box(hx - 11.2, FY / 2 - 11.2, CX + sx * FX / 2, CY + sy * FY / 2).slice(0, 5), trim, 3.0);
      }
    }
  }
  // Deterministic Wang-tile edge-port botanical scrolls bridging neighboring panels:
  // shared N/S/E/W edges hash matching socket coordinates & metal styles so meandering
  // acanthus tendrils weave continuously across the tapestry with zero worker sync.
  const bridgeScroll = (x0, y0, dx, dy, sideSign, st) => {
    const nx = -dy * sideSign, ny = dx * sideSign;
    const pts = s.samples(11, t => {
      const curl = Math.sin(Math.PI * t) * 14 + t * t * 10;
      const fwd = t * 24 - Math.max(0, t - 0.65) * 18;
      return [x0 + dx * fwd + nx * curl, y0 + dy * fwd + ny * curl];
    });
    s.run(pts, 2.8, 0.94, false, st);
    const tip = pts.at(-1);
    s.leaf([x0 + dx * 10 + nx * 6, y0 + dy * 10 + ny * 6], [x0 + dx * 22 - nx * 7, y0 + dy * 22 - ny * 7], 4.6, 0.95, st === 2 ? 0 : st);
    s.knot(tip[0], tip[1], 3.1, st === 2 ? 3 : 0);
  };
  // Shared vertical borders: left edge of (x, y) matches right edge of (x - 1, y).
  if (span !== 4 && span !== 6 && span !== 8 && chance(x, y, part, 71) < 0.28) {
    const py = 185 + chance(x, y, part, 72) * 230;
    const st = chance(x, y, part, 75) < 0.4 ? 2 : 0;
    bridgeScroll(2, py, 1, 0, 1, st);
    bridgeScroll(2, py, 1, 0, -1, st === 2 ? 0 : 1);
  }
  if (span !== 3 && span !== 5 && span !== 7 && chance(x + 1, y, part, 71) < 0.28) {
    const py = 185 + chance(x + 1, y, part, 72) * 230;
    const st = chance(x + 1, y, part, 75) < 0.4 ? 2 : 0;
    bridgeScroll(398, py, -1, 0, -1, st);
    bridgeScroll(398, py, -1, 0, 1, st === 2 ? 0 : 1);
  }
  // Shared horizontal borders (skipping prayer rows and vertical interior seams).
  if (span !== 2 && span !== 5 && span !== 6 && prayerRow(x, y, part) === null && chance(x, y, part, 73) < 0.24) {
    const px = 120 + chance(x, y, part, 74) * 160;
    const st = chance(x, y, part, 76) < 0.4 ? 2 : 0;
    bridgeScroll(px, 2, 0, 1, 1, st);
  }
  if (span !== 1 && span !== 3 && span !== 4 && prayerRow(x, y + 1, part) === null && chance(x, y + 1, part, 73) < 0.24) {
    const px = 120 + chance(x, y + 1, part, 74) * 160;
    const st = chance(x, y + 1, part, 76) < 0.4 ? 2 : 0;
    bridgeScroll(px, 598, 0, -1, -1, st);
  }

  s.tape.ore = ore;
  s.tape.trimOre = trimOre;
  return s.tape;
}

// Build a 20x30 occupancy mask (with 1-cell halo padding) from any motif's stitches.
function buildOccupancy(design) {
  const GW = 20, GH = 30;
  const occ = new Uint8Array(GW * GH);
  for (const s of design) {
    if (!s.width) continue;
    const x0 = s.from[0], y0 = s.from[1], x1 = s.to[0], y1 = s.to[1];
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 10));
    for (let k = 0; k <= steps; k++) {
      const t = k / steps;
      const gx = Math.floor((x0 + (x1 - x0) * t) / 20);
      const gy = Math.floor((y0 + (y1 - y0) * t) / 20);
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const ix = gx + dx, iy = gy + dy;
        if (ix >= 0 && ix < GW && iy >= 0 && iy < GH) occ[iy * GW + ix] = 1;
      }
    }
  }
  return occ;
}

// Negative-space botanical & liturgical colonization: 16 collision-free
// symmetric corner ornaments placed strictly into open wool pockets.
function colonizeScrolls(design, occ, seed, zone) {
  const GW = 20, GH = 30;
  const clearBox = (cx, cy, rx, ry) => {
    const i0 = Math.max(3, Math.floor((cx - rx) / 20)), i1 = Math.min(GW - 4, Math.floor((cx + rx) / 20));
    const j0 = Math.max(4, Math.floor((cy - ry) / 20)), j1 = Math.min(GH - 5, Math.floor((cy + ry) / 20));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) if (occ[j * GW + i]) return false;
    return i1 >= i0 && j1 >= j0;
  };
  const topClear = clearBox(108, 488, 22, 26) && clearBox(318, 488, 22, 26);
  const botClear = clearBox(108, 138, 22, 26) && clearBox(318, 138, 22, 26);
  if (!topClear && !botClear) return;
  const extra = stitcher();
  const metal = (seed & 7) < (zone === 2 || zone === 5 || zone === 8 ? 4 : 3);
  const stMain = metal ? 2 : 0;
  const stBud = metal ? 3 : 0;
  const variant = (seed >>> 3) % 16;
  const addCorner = (sx, sy) => {
    const ox = EDGE + 200 + sx * 124, oy = EDGE + 300 + sy * 204;
    const Q = (u, v) => [ox - sx * u, oy - sy * v];
    if (variant === 0) {
      const pts = extra.samples(16, t => { const a = t * 2.55 * Math.PI, r = 24 * (1 - 0.68 * t); return Q(12 + r * Math.cos(a), 12 + r * Math.sin(a)); });
      extra.run(pts, 2.7, 0.92, false, stMain);
      extra.leaf(Q(10, 16), Q(34, 6), 5.0, 0.95, 0, sy * 4);
      extra.leaf(Q(16, 10), Q(6, 36), 5.0, 0.95, 0, -sx * 4);
      extra.knot(pts.at(-1)[0], pts.at(-1)[1], 3.4, stBud);
    } else if (variant === 1) {
      extra.leaf(Q(0, 0), Q(30, 30), 6.2, 0.96, 0);
      extra.leaf(Q(0, 0), Q(34, 10), 4.6, 0.92, stMain, sy * 4);
      extra.leaf(Q(0, 0), Q(10, 34), 4.6, 0.92, stMain, -sx * 4);
      extra.knot(...Q(33, 33), 3.6, stBud);
    } else if (variant === 2) {
      for (let k = 0; k < 3; k++) { const a = (k + 0.5) * (Math.PI / 6); extra.leaf(Q(0, 0), Q(28 * Math.cos(a), 28 * Math.sin(a)), 4.6, 0.95, k === 1 ? stMain : 0); }
      extra.knot(...Q(4, 4), 4.0, stBud);
    } else if (variant === 3) {
      // Cypress / flame sprig
      extra.leaf(Q(4, 4), Q(26, 36), 7.2, 0.96, 0, sx * sy * 5);
      extra.run([Q(4, 4), Q(22, 30)], 2.2, 0.9, false, stMain);
      extra.knot(...Q(28, 38), 3.0, stBud);
    } else if (variant === 4) {
      // Wheat-ear liturgical stalk
      extra.run([Q(4, 4), Q(32, 32)], 2.2, 0.88, false, 1);
      for (let k = 1; k <= 3; k++) {
        extra.leaf(Q(k * 8, k * 8), Q(k * 8 + 10, k * 8 - 3), 3.2, 0.95, 0);
        extra.leaf(Q(k * 8, k * 8), Q(k * 8 - 3, k * 8 + 10), 3.2, 0.95, 0);
      }
      extra.knot(...Q(34, 34), 3.0, stBud);
    } else if (variant === 5) {
      // Grape cluster (6 pearls + tendril)
      extra.run(extra.samples(10, t => Q(4 + 28 * t, 4 + 16 * t + 7 * Math.sin(t * Math.PI * 2))), 2.2, 0.88, false, stMain);
      for (const [u, v] of [[12, 14], [20, 14], [14, 22], [22, 22], [18, 29], [26, 20]]) extra.knot(...Q(u, v), 2.7, 0);
    } else if (variant === 6) {
      // Corner seraph wing-plume
      for (let k = 0; k < 4; k++) { const a = 0.12 + k * 0.44; extra.leaf(Q(4, 4), Q((34 - k * 2) * Math.cos(a), (34 - k * 2) * Math.sin(a)), 4.0, 0.96, k === 1 ? stMain : 0); }
      extra.knot(...Q(14, 14), 3.2, stBud);
    } else if (variant === 7) {
      // Star & crescent corner finial
      const pts = extra.samples(10, t => { const a = -1.1 + t * 2.2; return Q(16 + 11 * Math.cos(a + Math.PI * 0.75), 16 + 11 * Math.sin(a + Math.PI * 0.75)); });
      extra.ribbon(pts, 3.0, 0.96, 0);
      extra.rosette(...Q(24, 24), 9, 4, Math.PI / 4, stBud);
    } else if (variant === 8) {
      // Mini braided corner spandrel
      extra.ribbon(extra.samples(12, t => Q(2 + 30 * t, 30 * (1 - t) + 7 * Math.sin(t * Math.PI * 2))), 2.8, 0.94, 0);
      extra.ribbon(extra.samples(12, t => Q(2 + 30 * t, 30 * (1 - t) - 7 * Math.sin(t * Math.PI * 2))), 2.4, 0.90, stMain);
      extra.knot(...Q(16, 16), 3.3, stBud);
    } else if (variant === 9) {
      // Heraldic fleur-de-lis crest
      extra.leaf(Q(6, 6), Q(32, 32), 5.6, 0.96, 0);
      extra.leaf(Q(12, 12), Q(34, 14), 3.8, 0.94, stMain, sy * 5);
      extra.leaf(Q(12, 12), Q(14, 34), 3.8, 0.94, stMain, -sx * 5);
      extra.column(Q(8, 16), Q(16, 8), 2.5, 0, 0.95, stMain);
    } else if (variant === 10) {
      // Double Baroque C-volute
      for (const flip of [0, 1]) {
        const pts = extra.samples(12, t => { const a = t * 2.2 * Math.PI, r = 13 * (1 - 0.55 * t); return flip ? Q(24 + r * Math.cos(a), 11 + r * Math.sin(a)) : Q(11 + r * Math.cos(a), 24 + r * Math.sin(a)); });
        extra.run(pts, 2.5, 0.93, false, flip ? stMain : 0);
      }
      extra.knot(...Q(8, 8), 3.6, stBud);
    } else if (variant === 11) {
      // Crosslet in quarter-arc spandrel
      extra.ribbon(extra.samples(12, t => Q(30 * Math.cos(t * Math.PI / 2), 30 * Math.sin(t * Math.PI / 2))), 2.6, 0.94, stMain);
      extra.column(Q(8, 14), Q(22, 14), 2.6, 0, 0.96, 0);
      extra.column(Q(15, 7), Q(15, 21), 2.6, 0, 0.96, 0);
    } else if (variant === 12) {
      // Lotus calyx bud
      extra.ribbon([Q(4, 24), Q(14, 14), Q(24, 4)], 3.0, 0.94, stMain);
      extra.leaf(Q(12, 12), Q(32, 32), 6.2, 0.96, 0);
      extra.knot(...Q(14, 14), 3.3, stBud);
    } else if (variant === 13) {
      // Pearl-beaded fan shell (scallop)
      for (let k = 0; k < 5; k++) {
        const a = 0.08 + k * (Math.PI / 2 - 0.16) / 4;
        extra.run([Q(4, 4), Q(26 * Math.cos(a), 26 * Math.sin(a))], 2.4, 0.95, false, k % 2 ? stMain : 0);
        extra.knot(...Q(30 * Math.cos(a), 30 * Math.sin(a)), 2.5, k === 2 ? stBud : 0);
      }
    } else if (variant === 14) {
      // Radiating 5-ray corner sunburst
      for (let k = 0; k < 5; k++) {
        const a = 0.06 + k * (Math.PI / 2 - 0.12) / 4;
        const L = k % 2 === 0 ? 34 : 24;
        extra.leaf(Q(5, 5), Q(L * Math.cos(a), L * Math.sin(a)), 3.2, 0.95, k % 2 ? stMain : 0);
      }
      extra.knot(...Q(6, 6), 3.8, stBud);
    } else {
      // Braided triangular corner gusset
      extra.ribbon([Q(4, 34), Q(34, 4)], 3.2, 0.95, stMain);
      extra.ribbon([Q(4, 22), Q(22, 4)], 2.4, 0.92, 0);
      extra.knot(...Q(10, 10), 3.5, stBud);
    }
  };
  if (topClear) { addCorner(-1, 1); addCorner(1, 1); }
  if (botClear) { addCorner(-1, -1); addCorner(1, -1); }
  for (const m of extra.tape) {
    design.push(m);
    if (m.width > 0) {
      const gx = Math.floor(((m.from[0] + m.to[0]) * 0.5) / 20), gy = Math.floor(((m.from[1] + m.to[1]) * 0.5) / 20);
      if (gx >= 0 && gx < GW && gy >= 0 && gy < GH) occ[gy * GW + gx] = 1;
    }
  }
}

// Tonal micro-diaper background ground: subtle low-contrast linen embroidery
// strictly masked to open wool cells (occ === 0) so foreground icons float cleanly.
function punchDiaper(design, occ, seed) {
  const GW = 20, GH = 30;
  const kind = (seed >>> 7) % 8;
  const bg = stitcher();
  const free = (x, y) => {
    const gx = Math.floor(x / 20), gy = Math.floor(y / 20);
    return gx >= 3 && gx <= GW - 4 && gy >= 4 && gy <= GH - 5 && !occ[gy * GW + gx];
  };
  const silk = 0.40, w = 1.9, st = 1;
  for (let y = 104, row = 0; y <= 504; y += 28, row++) {
    const xOff = (row & 1) ? 14 : 0;
    for (let x = 78 + xOff; x <= 338; x += 28) {
      if (!free(x, y)) continue;
      if (kind === 0) {
        // Polystavrion micro-crosslets
        bg.run([[x - 5, y], [x + 5, y]], w, silk, false, st);
        bg.run([[x, y - 5], [x, y + 5]], w, silk, false, st);
      } else if (kind === 1) {
        // Celestial 4-point starlets
        bg.run([[x - 5, y - 5], [x + 5, y + 5]], w, silk, false, st);
        bg.run([[x - 5, y + 5], [x + 5, y - 5]], w, silk, false, st);
      } else if (kind === 2) {
        // Open diamond trellis cells
        bg.run([[x, y - 7], [x + 7, y], [x, y + 7], [x - 7, y], [x, y - 7]], w, silk * 0.92, false, st);
      } else if (kind === 3) {
        // Hexagonal honeycomb
        const pts = bg.samples(6, t => [x + 7.5 * Math.cos(t * 2 * Math.PI), y + 7.5 * Math.sin(t * 2 * Math.PI)]);
        bg.run(pts, w, silk * 0.9, false, st);
      } else if (kind === 4) {
        // Byzantine ogee fish-scale arcs
        bg.run(bg.samples(6, t => { const a = Math.PI * t; return [x - 8 + 16 * t, y - 3 + 7.5 * Math.sin(a)]; }), w, silk, false, st);
      } else if (kind === 5) {
        // Vertical rain-stitch (v prikrep tonal linen flecks)
        bg.run([[x, y - 6], [x, y + 6]], w, silk, false, st);
      } else if (kind === 6) {
        // Tiny quatrefoil flecks
        bg.run([[x - 4, y], [x, y - 4], [x + 4, y], [x, y + 4], [x - 4, y]], w, silk, false, st);
        bg.run([[x - 2, y], [x + 2, y]], w, silk * 1.15, false, st);
      } else {
        // Diagonal seeded nyz' darning flecks
        bg.run([[x - 5, y - 3], [x + 5, y + 3]], w, silk, false, st);
        bg.run([[x - 5, y + 5], [x + 3, y + 9]], w, silk * 0.85, false, st);
      }
    }
  }
  // Prepend diaper stitches BEFORE motif stitches so foreground always sits on top!
  if (bg.tape.length) design.unshift(...bg.tape);
}

// A tape travels as the vertex buffer itself, plus the clock at each hole.
// Keep jumps: the head follows them, but their quads have no area.
// All design planning — hoop motifs, CPU chalk SDFs, vector lettering and
// borders — runs here inside the worker with zero DOM or WebGL dependencies.
function digitise({ x, y, part, whole = false }) {
  const seed = (Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(part, 83492791)) >>> 0;
  const plan = whole ? { span: 0, cut: 1, zone: zoneOf(x, y, part), motif: true } : laidOut(x, y, part);
  const borders = punchBorders(x, y, part, whole);
  const mPick = chance(x, y, part, 43);
  const design = plan.motif
    ? placed(mPick < 0.36 ? punchHybrid(seed, plan.zone) : (mPick < 0.78 ? punchCorpus(seed, plan.zone) : punchCross(seed)), 0.86, EDGE + 28, EDGE + 42)
    : punchChalk(...chalkBoard(x, y, part, plan, PRAYERS_INFO));
  if (plan.motif && !whole) {
    const occ = buildOccupancy(design);
    if (chance(x, y, part, 79) < (plan.zone === 2 || plan.zone === 8 ? 0.68 : 0.52)) {
      colonizeScrolls(design, occ, seed, plan.zone);
    }
    if (chance(x, y, part, 94) < (plan.zone === 1 || plan.zone === 5 || plan.zone === 6 ? 0.45 : 0.30)) {
      punchDiaper(design, occ, seed);
    }
  }
  if (borders.length && design.length && !design[0].width) design[0].from = borders.at(-1).to;
  const count = borders.length + design.length;
  const moves = new Float32Array(7 * count), clock = new Float64Array(count + 1);
  // Coarse 8x12 stitch-weight grid (96 bytes) feeding real embroidery mass &
  // buckram bending stiffness directly into the live 2D Verlet cloth solver.
  const densAcc = new Float32Array(96);
  let i = 0, sewnCount = 0;
  for (const tape of [borders, design]) for (const s of tape) {
    const [x0, y0] = s.from, [x1, y1] = s.to, w = s.width, st = s.style || 0;
    moves.set([x0, y0, x1, y1, w, s.silk, st], i * 7);
    clock[i + 1] = clock[i] + s.beats;
    if (w > 0) {
      sewnCount++;
      const gx = Math.floor(((x0 + x1) * 0.5) / 50);
      const gy = Math.floor(((y0 + y1) * 0.5) / 50);
      if (gx >= 0 && gx < 8 && gy >= 0 && gy < 12) {
        densAcc[gy * 8 + gx] += Math.hypot(x1 - x0, y1 - y0) * w * ((st === 2 || st === 3) ? 1.8 : 1.0);
      }
    }
    i++;
  }
  const density = new Uint8Array(96);
  for (let k = 0; k < 96; k++) density[k] = Math.min(255, Math.round(densAcc[k] / 36));
  const ax = plan.span >= 3 ? Math.floor(x / 2) * 2 : x;
  const ay = (plan.span >= 1 && plan.span <= 6) ? Math.floor(y / 2) * 2 : y;
  const aSeed = (Math.imul(ax, 73856093) ^ Math.imul(ay, 19349663) ^ Math.imul(part, 83492791)) >>> 0;
  const ore = design.ore || (plan.span ? borders.trimOre : borders.ore) || 1 + ((aSeed >>> 10) % 3);
  const layout = (plan.span === 7 || plan.span === 8) ? '2×1 Choir Lintel'
    : plan.span >= 3 ? '2×2 Monumental Icon'
    : plan.span > 0 ? '1×2 Spanning Cartouche'
    : (!plan.motif && plan.cut < 0.2) ? 'Quartered Panel'
    : (!plan.motif && plan.cut < 0.42) ? 'Halved Panel' : 'Single Panel';
  const name = design.name || ((plan.span === 7 || plan.span === 8) ? 'Choir Sanctuary Lintel'
    : plan.span >= 3 ? 'Monumental Spanning Icon'
    : plan.span > 0 ? 'Great Schema Calvary' : 'Great Schema Chalked Medallion');
  const meta = {
    name,
    technique: design.technique || 'satin & couched cord',
    layout,
    zone: ZONE_NAMES[plan.zone ?? 0],
    oreName: ['gold', 'silver', 'copper'][ore - 1] || 'gold',
    stitches: sewnCount,
  };
  return { moves, clock, ore, density, meta };
}

// Sew only the newly completed moves. Neither the work nor the needle rewinds.
function hoop({ moves, clock }, lay) {
  let next = 0, target = 0;
  return progress => {
    target = Math.max(target, Math.min(1, progress) * clock.at(-1));
    const done = next;
    while (next + 1 < clock.length && clock[next + 1] <= target) next++;
    if (next > done) lay(done, next);
    if (next + 1 === clock.length) return null;
    const phase = (target - clock[next]) / (clock[next + 1] - clock[next]);
    const k = next * 7, width = moves[k + 4];
    const t = width ? Math.max(0, Math.min(1, (phase - 0.18) / 0.44)) : phase;
    const feed = t * t * (3 - 2 * t);
    const x = moves[k], y = moves[k + 1];
    const tip = [x + feed * (moves[k + 2] - x), y + feed * (moves[k + 3] - y)];
    return {
      tip, anchor: width ? [x, y] : tip,
      lift: width ? Math.max(0, Math.sin(Math.PI * phase / 0.8)) : 1,
      style: moves[k + 6], index: next, phase, isJump: !width,
    };
  };
}

// One blend, source + destination * source alpha, in tape order. Separate
// targets let a ply replace direction and material, darken the silk beside
// it, and inherit part of the height beneath it, all in the same draw.
const STITCH_VERTEX = `#version 300 es
in vec4 ends;     // where the thread goes in and comes out
in vec3 thread;   // its width, its silk and its style
flat out vec4 e;
flat out vec3 th;
void main() {
  e = ends;
  th = thread;
  vec2 d = ends.zw - ends.xy;
  float len = length(d);
  if (thread.x <= 0.0 || len < 1e-4) { gl_Position = vec4(2.0, 2.0, 0.0, 1.0); return; }
  d /= len;
  float pad = 0.5 * thread.x + 3.0;
  vec2 p = ends.xy + d * (gl_VertexID % 2 == 0 ? -pad : len + pad) + vec2(-d.y, d.x) * (gl_VertexID < 2 ? -pad : pad);
  // Texel (i, j) has its middle at (i + 0.5, j + 0.5).
  gl_Position = vec4((p + 0.5) / vec2(200.0, 300.0) - 1.0, 0.0, 1.0);
}`;
const STITCH = `#version 300 es
precision highp float;
flat in vec4 e;
flat in vec3 th;
layout(location = 0) out vec4 lies;    // the thread's direction, and linen
layout(location = 1) out vec4 shines;  // how bright the silk is
layout(location = 2) out vec4 rises;   // how high it stands
layout(location = 3) out vec4 ores;    // metal, high sheen (bullion/pearl), and that something is sewn
void main() {
  vec2 q = gl_FragCoord.xy - 0.5 - e.xy;
  vec2 d = e.zw - e.xy;
  float len = length(d);
  d /= len;
  float r = 0.5 * th.x;
  float t = dot(q, d), across = q.y * d.x - q.x * d.y, f = across / r;
  float past = t < 0.0 ? -t : max(t - len, 0.0);
  float crest = 1.0 - f * f - past * past / (r * r);
  if (crest > 0.0) {
    // The thread dives to its holes over a short way; a short stitch dives
    // less far and less deep, and sits on the cloth like a bead.
    float dive = pow(clamp(min(t, len - t) / min(2.6, len * 0.3), clamp(1.0 - len / 8.0, 0.0, 0.6), 1.0), 0.72);
    float isLinen = th.z == 1.0 ? 1.0 : 0.0;
    float isMetal = (th.z >= 1.5 && th.z < 3.5) ? 1.0 : 0.0;
    float isRich = th.z >= 2.5 ? 1.0 : 0.0;
    float lift = pow(crest, mix(0.5, 0.44, isLinen)) * dive;
    float seed = fract(sin(dot(e.xy, vec2(12.9898, 78.233))) * 43758.5453);
    // Distinct physical micro-geometry per material:
    // silk 2-ply Z-twist + parallel filaments, slubbed bast linen,
    // spiral-wrapped goldwork foil with couching tacks, coiled bullion wire,
    // and smooth pearlescent nacre silk beads (style 4).
    float silkPly = (0.85 + 0.15 * sin(1.55 * t + 4.8 * f + seed * 6.283)) * (0.94 + 0.06 * cos(11.0 * f));
    float linenSlub = (0.82 + 0.18 * sin(0.68 * t + 2.1 * sin(1.8 * t + seed * 6.283))) * (0.88 + 0.12 * sin(1.25 * t - 3.6 * f));
    float foilWrap = 0.72 + 0.28 * pow(0.5 + 0.5 * sin(3.4 * t + 5.2 * f), 1.35);
    float tack = len > 8.0 ? 0.90 + 0.10 * smoothstep(0.0, 0.35, abs(fract(t / 7.5 + seed) - 0.5)) : 1.0;
    float bullionCoil = 0.62 + 0.38 * pow(0.5 + 0.5 * sin(5.4 * t + 3.8 * f), 1.55);
    float pearlSmooth = 0.90 + 0.10 * sqrt(max(crest, 0.0));
    float tex = mix(silkPly, linenSlub, isLinen);
    tex = mix(tex, pearlSmooth, isRich * (1.0 - isMetal));
    tex = mix(tex, foilWrap * tack, isMetal * (1.0 - isRich));
    tex = mix(tex, bullionCoil, isMetal * isRich);
    float heightBoost = 1.0 + 0.22 * isRich + 0.06 * isMetal;
    // Pack exact per-stitch cylindrical cross-section normal (f) into shines.g
    // so GROUND renders true analytical 3D thread curvature at zero extra fetches.
    float cyl = 0.5 + 0.48 * clamp(f, -1.0, 1.0) * sqrt(dive);
    lies = vec4((128.0 + 127.0 * d) / 255.0, isLinen, 0.0);
    shines = vec4(min(1.0, th.y * (24.0 + lift * 212.0 * tex) / 255.0), cyl, 0.0, 0.0);
    rises = vec4(min(1.0, (16.0 + 168.0 * lift * heightBoost) / 255.0), 0.0, 0.0, 0.28);
    ores = vec4(isMetal, isRich, 1.0, 0.0);
    return;
  }
  // Beside itself it casts a tight contact shadow, deepest at the needle punctures.
  // Affine fixed-point 0.5*(1-shade) keeps adjacent stitch cylindrical normals unbiased.
  float skirt = min(2.1, r), beside = max(abs(across) - r, 0.0);
  float far = sqrt(beside * beside + past * past);
  if (far >= skirt) discard;
  float shade = 0.48 + 0.52 * far / skirt;
  vec2 q2 = q - (e.zw - e.xy);
  float hole = min(dot(q, q), dot(q2, q2));
  if (hole < 3.6) shade *= 0.62 + 0.38 * sqrt(hole) / 1.9;
  lies = vec4(0.0, 0.0, 0.0, 1.0);
  shines = vec4(0.0, 0.5 * (1.0 - shade), 0.0, shade);
  rises = vec4(0.0, 0.0, 0.0, 1.0);
  ores = vec4(0.0, 0.0, 0.0, 1.0);
}`;
// Nine columns by five rows cover sweeping 0.4x zoom-outs and 32:9 ultrawide
// with room for drift; embroidery() only punches the visible rings.
const COLUMNS = 9, HALF_COL = 4;
const ROWS = 5, HALF_ROW = 2;
const HOOPS = ROWS * COLUMNS;
const sheetUnits = { lies: 1, shines: 2, rises: 3, ores: 4 };
function presser(gl, program) {
  const MIPS = 4;
  const unitList = Object.values(sheetUnits);
  const sheets = unitList.map((unit, i) => {
    const texture = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, texture);
    const kind = i === 1 ? gl.RG8 : (i === 2 ? gl.R8 : gl.RGBA8);
    gl.texStorage3D(gl.TEXTURE_2D_ARRAY, MIPS, kind, 400, 600, HOOPS);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return texture;
  });
  const hoops = [];
  for (let i = 0; i < HOOPS; i++) {
    const frame = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
    sheets.forEach((texture, j) => gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + j, texture, 0, i));
    gl.drawBuffers(sheets.map((_, j) => gl.COLOR_ATTACHMENT0 + j));
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
      gl.deleteFramebuffer(frame);
      for (const hoop of hoops) {
        gl.deleteFramebuffer(hoop.frame);
        gl.deleteBuffer(hoop.buffer);
      }
      for (const sheet of sheets) gl.deleteTexture(sheet);
      return null;
    }
    hoops.push({ frame, buffer: gl.createBuffer() });
  }
  const quad = gl.createVertexArray();
  gl.bindVertexArray(quad);
  for (const at of [0, 1]) {
    gl.enableVertexAttribArray(at);
    gl.vertexAttribDivisor(at, 1);
  }
  gl.bindVertexArray(null);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  let mipsDirty = true, mipTick = 0;
  const press = (index, { moves }) => {
    const { frame, buffer } = hoops[index];
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, moves, gl.STATIC_DRAW);
    gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    mipsDirty = true;
    return (a, b) => {
      gl.viewport(0, 0, 400, 600);
      gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
      gl.useProgram(program);
      gl.bindVertexArray(quad);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 28, a * 28);
      gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 28, a * 28 + 16);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.SRC_ALPHA);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, b - a);
      gl.disable(gl.BLEND);
      gl.bindVertexArray(null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      mipsDirty = true;
      return frame;
    };
  };
  press.flushMips = (force = false) => {
    if (!mipsDirty) return;
    if (!force && ++mipTick < 10) return;
    mipTick = 0;
    mipsDirty = false;
    for (let i = 0; i < sheets.length; i++) {
      gl.activeTexture(gl.TEXTURE0 + unitList[i]);
      gl.bindTexture(gl.TEXTURE_2D_ARRAY, sheets[i]);
      gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
    }
  };
  return press;
}

// One panel in flight. Only the draw loop touches GL; a reply for an old
// tab or row can never paint over the panel that took its place.
function embroidery(press, wake) {
  const slots = [];
  let worker, pending, ear = -1;
  const addresses = new Float32Array(HOOPS * 4), heads = new Float32Array(HOOPS * 4), styles = new Float32Array(HOOPS);
  const stop = () => {
    worker?.terminate();
    worker = pending = null;
  };
  try {
    worker = digitiser();
    worker.onmessage = ({ data }) => {
      if (!worker) return;
      pending.tape = data;
      pending = null;
      wake();
    };
    worker.onerror = worker.onmessageerror = () => {
      if (!worker) return;
      if (pending && slots[pending.index] === pending) slots[pending.index] = null;
      stop();
      wake();
    };
  } catch { stop(); } // Local files or a policy forbidding workers: punch here.

  const sew = (seconds, since, part, aspect, half) => {
    addresses.fill(0);
    styles.fill(0);
    let heard = null, ready = true, started = false;
    const row = Math.floor(seconds * SCROLL / 1.5);
    const rowRadius = Math.min(HALF_ROW, Math.max(1, Math.ceil((half + 0.35) / 1.5)));
    const colRadius = Math.min(HALF_COL, Math.floor(half * aspect + 1.0));
    for (let y = row - rowRadius; y <= row + rowRadius; y++) for (let x = -colRadius; x <= colRadius; x++) {
      const index = ((y % ROWS + ROWS) % ROWS) * COLUMNS + x + HALF_COL;
      const k = index * 4;
      let slot = slots[index];
      if (!slot || slot.x !== x || slot.y !== y || slot.part !== part) {
        if (pending || (started && !still)) { ready = false; continue; }
        const job = { x, y, part };
        slots[index] = slot = { index, x, y, part };
        started = true;
        if (worker) {
          pending = slot;
          try {
            worker.postMessage(job);
          } catch { stop(); }
        }
        if (!worker) slot.tape = digitise(job);
      }
      if (!slot.tape) { ready = false; continue; }
      slot.sew ??= hoop(slot.tape, press(index, slot.tape));
      const prog = slot.replayStart !== undefined
        ? (still ? 1 : Math.max(0, Math.min(1, (seconds - slot.replayStart) / 18)))
        : sewn(seconds, since, x, y, half);
      const needle = slot.sew(prog);
      addresses.set([x, y, needle ? needle.lift : -1, slot.tape.ore], k);
      if (needle) {
        heads.set([...needle.anchor, ...needle.tip], k);
        styles[index] = needle.style + Math.min(0.99, needle.phase);
        if (ear < 0) ear = index;
      }
      if (index === ear) heard = { seed: index, index: needle ? needle.index : 0, finished: !needle, needle };
    }
    if (!heard?.needle) ear = -1;
    return { addresses, heads, styles, heard, ready };
  };
  sew.stop = stop;
  sew.setPrayers = (cycles) => {
    applyPrayers(cycles);
    worker?.postMessage({ kind: 'prayers', cycles });
    slots.length = 0;
  };
  sew.replay = (px, py, part, nowSec) => {
    const plan = laidOut(px, py, part);
    const coords = (plan.span === 7 || plan.span === 8)
      ? (() => { const bx = Math.floor(px / 2) * 2; return [[bx, py], [bx + 1, py]]; })()
      : plan.span >= 3
        ? (() => { const bx = Math.floor(px / 2) * 2, by = Math.floor(py / 2) * 2; return [[bx, by], [bx + 1, by], [bx, by + 1], [bx + 1, by + 1]]; })()
        : plan.span > 0
          ? (() => { const by = Math.floor(py / 2) * 2; return [[px, by], [px, by + 1]]; })()
          : [[px, py]];
    for (const [cx, cy] of coords) {
      if (cx < -HALF_COL || cx > HALF_COL) continue;
      const idx = ((cy % ROWS + ROWS) % ROWS) * COLUMNS + cx + HALF_COL;
      const slot = slots[idx];
      if (slot && slot.x === cx && slot.y === cy && slot.part === part && slot.tape) {
        slot.sew = null;
        slot.replayStart = nowSec;
      }
    }
    return plan.span;
  };
  sew.inject = (px, py, part, tape, nowSec) => {
    if (px < -HALF_COL || px > HALF_COL) return false;
    const idx = ((py % ROWS + ROWS) % ROWS) * COLUMNS + px + HALF_COL;
    slots[idx] = { index: idx, x: px, y: py, part, tape, sew: null, replayStart: nowSec, custom: true };
    return true;
  };
  sew.tapeAt = (px, py, part) => {
    if (px >= -HALF_COL && px <= HALF_COL) {
      const slot = slots[((py % ROWS + ROWS) % ROWS) * COLUMNS + px + HALF_COL];
      if (slot && slot.x === px && slot.y === py && slot.part === part && slot.tape) return slot.tape;
    }
    return null;
  };
  sew.densityAt = (cx, cy) => {
    const u0 = cx + EDGE / 400, v0 = (cy + EDGE / 400) / 1.5;
    const px = Math.floor(u0), py = Math.floor(v0);
    if (px < -HALF_COL || px > HALF_COL) return -1;
    const slot = slots[((py % ROWS + ROWS) % ROWS) * COLUMNS + px + HALF_COL];
    if (!slot || slot.x !== px || slot.y !== py || !slot.tape?.density) return -1;
    const gx = Math.max(0, Math.min(7, Math.floor((u0 - px) * 8)));
    const gy = Math.max(0, Math.min(11, Math.floor((v0 - py) * 12)));
    return slot.tape.density[gy * 8 + gx] / 255;
  };
  sew.metaAt = (px, py, part) => {
    if (px >= -HALF_COL && px <= HALF_COL) {
      const slot = slots[((py % ROWS + ROWS) % ROWS) * COLUMNS + px + HALF_COL];
      if (slot && slot.x === px && slot.y === py && slot.part === part && slot.tape?.meta) return slot.tape.meta;
    }
    return digitise({ x: px, y: py, part }).meta;
  };
  return sew;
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
uniform float probe;       // 1 when the page asks for the known answer
uniform vec4 address[${HOOPS}];  // which panel each hoop is on, its needle's lift and its metal
uniform sampler2D drapeTex;// live 2D Verlet cloth heightfield: (h, dh/dx, dh/dy, strain)

const vec4 KNOWN = vec4(0.25, 0.5, 0.75, 1.0);
uniform vec3 camera; // cloth units per screen height and offset from the drifting centre
const vec2 PANEL = vec2(1.0, 1.5);
const float EDGE = ${EDGE}.0 / 400.0;   // of the gutters, what a panel's hoop takes in on its left and under it
const vec3 GOLD = vec3(0.624, 0.462, 0.043);
const vec3 SILVER = vec3(0.60, 0.61, 0.63);
const vec3 COPPER = vec3(0.48, 0.17, 0.035);

float pix;     // cloth units to a pixel

vec3 oreColor(float id) {
  return id < 1.5 ? GOLD : (id < 2.5 ? SILVER : COPPER);
}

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
// R = height, GB = (dh/dx, dh/dy), A = integrated inextensible horizontal gather u_x.
vec4 drapeData(vec2 p) {
  float stretch = min(1.0, 2.30 * size.y / size.x);
  vec2 duv = clamp(p * vec2(stretch / 2.30, 1.0 / 1.30) + 0.5, 0.002, 0.998);
  vec4 d = textureLod(drapeTex, duv, 0.0);
  d.g *= stretch;
  return d;
}
float drape(vec2 p) {
  return drapeData(p).r;
}
// Where on the cloth the eye looks: true inextensible arc-length horizontal
// gather compresses motifs into deep fold troughs and opens them across crests.
vec2 cloth(vec2 p) {
  vec4 d = drapeData(p);
  vec2 taken = vec2(d.g * d.r * 0.42 + d.a, d.b * d.r * 0.48);
  // Keep the pull within the extra column margin: 0.565 centre +
  // 0.2 drift + 1.55 * 0.08 pull < 0.9 in embroidery().
  taken.x = clamp(taken.x, -0.08, 0.08);
  return (p + taken) * camera.x + camera.yz;
}
// Where this pixel is on the screen, and (c) on the cloth.
vec2 look(out vec2 c) {
  vec2 p = (gl_FragCoord.xy - 0.5 * size) / size.y;
  pix = camera.x / size.y;
  c = cloth(p);
  return p;
}
// Which hoop the machine has on the panel at c, or -1, and where in the hoop c is.
int hoopAt(vec2 c, out vec2 local) {
  vec2 id = floor((c + EDGE) / PANEL);
  local = c + EDGE - id * PANEL;
  int ix = int(id.x);
  if (abs(ix) > ${HALF_COL}) return -1;
  int ry = int(mod(id.y, ${ROWS}.0) + 0.5);
  if (ry >= ${ROWS}) ry -= ${ROWS};
  int i = ry * ${COLUMNS} + ix + ${HALF_COL};
  vec4 a = address[i];
  return a.w > 0.0 && all(equal(id, a.xy)) ? i : -1;
}
`;

const GROUND = `// ── the ground ───────────────────────────────────────────────────────
// Black wool twill with spun-yarn twist & stitch draw-in pucker, overlaid by
// mipmapped LEAN/Toksvig anisotropic thread filtering, 3-step macro parallax
// occlusion, multi-scale cavity AO, 3D cylindrical normals, and 6-material coding.

uniform sampler2DArray lies, shines, rises, ores;
layout(location = 0) out vec4 sewnTone;   // colour (its square root), how much is thread
layout(location = 1) out vec4 sewnLie;    // surface tilt, fibre tangent angle, height
layout(location = 2) out vec4 sewnSheen;  // gloss*0.5 (encodes material), metal id, ambient openness, metallic amount

const float THREADS = 84.0;        // threads side by side to the cloth's unit
const float WEAVE = 96.0;          // yarns of the wool to the cloth's unit

// Linear colours.
const vec3 WOOL = vec3(0.0165, 0.0160, 0.0172);
const vec3 WHITE = vec3(0.77, 0.75, 0.70);
const vec3 LINEN = vec3(0.41, 0.39, 0.36);

void main() {
  vec2 c;
  vec2 p = look(c);
  float fine = clamp(1.75 - THREADS * pix * 2.8, 0.0, 1.0);
  float seen = clamp(1.80 - WEAVE * pix * 2.8, 0.0, 1.0);
  vec4 dd = drapeData(p);
  float strain = clamp(length(dd.gb) * 1.35, 0.0, 1.0);

  // Sample hoop height + mipmapped cavity AO FIRST (with 3-step macro parallax
  // occlusion at 2x-4x zoom) while deferring material fetches until after wool.
  vec2 local;
  int hoop = hoopAt(c, local);
  vec3 uv = vec3(0.0);
  float lod = clamp(log2(max(pix * 400.0, 1.0)), 0.0, 3.0);
  float cover = 0.0, riseC = 0.0, macroRise = 0.0, beside = 0.0;
  vec2 embGrad = vec2(0.0);
  if (hoop >= 0) {
    uv = vec3(local / PANEL, float(hoop));
    // 3-step heightfield parallax occlusion at macro zoom: raised bullion & cords
    // physically protrude above the wool twill as folds billow.
    float pFade = smoothstep(0.0045, 0.0008, pix);
    if (pFade > 0.01) {
      vec2 pStep = (dd.gb * 0.72 + p * 0.22) * (0.015 * pFade) / PANEL;
      float r0 = textureLod(rises, uv, 0.0).r;
      uv.xy = clamp(uv.xy - pStep * (1.0 - r0) * 0.45, 0.002, 0.998);
      float r1 = textureLod(rises, uv, 0.0).r;
      uv.xy = clamp(uv.xy - pStep * (1.0 - r1) * 0.35, 0.002, 0.998);
      float r2 = textureLod(rises, uv, 0.0).r;
      uv.xy = clamp(uv.xy - pStep * (1.0 - r2) * 0.25, 0.002, 0.998);
    }
    riseC = textureLod(rises, uv, lod).r;
    macroRise = textureLod(rises, uv, max(lod, 2.2)).r;
    cover = smoothstep(0.0, 0.12, riseC);
    vec2 by = vec2(1.6 / 400.0, 1.6 / 600.0) * exp2(lod * 0.65);
    float rR = textureLod(rises, uv + vec3(by.x, 0.0, 0.0), lod).r;
    float rL = textureLod(rises, uv - vec3(by.x, 0.0, 0.0), lod).r;
    float rU = textureLod(rises, uv + vec3(0.0, by.y, 0.0), lod).r;
    float rD = textureLod(rises, uv - vec3(0.0, by.y, 0.0), lod).r;
    embGrad = vec2(rR - rL, rU - rD);
    beside = max(max(rR, rL), max(rU, rD));
  }

  // The ground: worsted 2/2 black wool twill with spun-yarn helical twist,
  // strain shear, stitch draw-in pucker, and grazing stray fibres.
  vec2 wPos = c + dd.gb * (0.0028 * strain) - embGrad * (0.0020 * (1.0 - cover));
  vec2 w = wPos * WEAVE;
  vec2 wi = floor(w), wf = fract(w) - 0.5;
  float turn = mod(wi.x + wi.y, 4.0);
  bool warp = turn < 2.0;
  float yarn = warp ? wi.x : wi.y + 57.0;
  float f = warp ? wf.x : wf.y;
  float s = 0.5 * (warp ? turn + wf.y : turn - 2.0 + wf.x) + 0.25;
  float thick = (0.40 + 0.09 * hash(vec2(yarn, 3.0)) + 0.05 * noise(vec2(yarn, 0.37 * (warp ? w.y : w.x)))) * (1.0 - 0.14 * strain);
  float round_ = sqrt(clamp(1.0 - f * f / (thick * thick), 0.0, 1.0));
  float arch = sin(3.14159 * s);
  float crest = round_ * (0.32 + 0.68 * arch);
  float yTwist = 0.85 + 0.15 * sin(14.0 * s + 7.5 * f + yarn * 1.9);
  float fibre = noise(vec2((f + 1.1 * s) * 11.0 + yarn * 7.3, s * 2.5 + yarn));
  float nap = (0.74 + 0.52 * noise(c * vec2(9.0, 14.0)) * noise(c * vec2(47.0, 31.0) + 9.0))
            * (0.93 + 0.14 * noise(vec2(c.x * 2.2, c.y * 28.0)));
  float stray = smoothstep(0.83, 0.97, max(noise(rot(0.6) * c * vec2(1100.0, 70.0)), noise(rot(-0.9) * c * vec2(70.0, 1100.0) + 5.0)));
  vec3 albedo = WOOL * nap * mix(1.0, (0.22 + 0.98 * crest) * yTwist * (0.72 + 0.56 * fibre), seen) * (1.0 + 1.65 * stray * seen);
  vec2 walong = warp ? vec2(0.0, 1.0) : vec2(1.0, 0.0);
  float alongA = warp ? 1.5707963 : 0.0;
  vec2 tilt = ((warp ? vec2(1.0, 0.0) : vec2(0.0, 1.0)) * f * 1.55 - walong * cos(3.14159 * s) * 0.48 * round_) * seen
            + embGrad * (0.65 * (1.0 - cover));
  float gloss = 0.06, height = 0.0, raised = 0.0, ore_ = 0.0, oreId = 0.0;
  // Multi-scale cavity AO: tight beside-thread shadow + mipmapped macro pocket occlusion.
  float open = (1.0 - min(1.0, 1.45 * beside) * (1.0 - cover)) * (1.0 - 0.52 * macroRise * (1.0 - cover));

  // Overlay sewn stitch (material reads deferred here so wool registers stay dead).
  if (cover > 0.0) {
    vec4 l = textureLod(lies, uv, lod);
    vec2 sh = textureLod(shines, uv, lod).rg;
    float shineC = sh.r;
    vec4 o = textureLod(ores, uv, lod);
    vec2 rawDir = l.rg * 255.0 - 128.0;
    // LEAN / Toksvig anisotropic coherence: parallel satin stays crisp at 0.4x,
    // crossed tatami & knots widen smoothly without aliasing shimmer.
    float coherence = clamp(length(rawDir) / 127.0, 0.30, 1.0);
    vec2 axis = normalize(rawDir + 0.001);
    float mw = max(o.b, 1e-4);
    float isLinen = clamp(l.b / mw, 0.0, 1.0);
    float isMetal = step(0.5, o.r / mw);
    float isRich = clamp(o.g / mw, 0.0, 1.0);
    oreId = isMetal * address[hoop].w;

    vec2 side = vec2(-axis.y, axis.x);
    float runC = dot(c, axis) * THREADS;
    float latC = dot(c, side) * THREADS;
    float freq = mix(mix(4.2, 3.1, isLinen), mix(9.5, 13.5, isRich), isMetal);
    float twistPhase = freq * runC + 3.8 * latC;
    float plyMod = 0.5 + 0.5 * sin(twistPhase);
    float filNoise = noise(vec2(latC * 3.5, runC * 0.85));
    float micro = mix(1.0, (0.86 + 0.14 * plyMod) * (0.90 + 0.20 * filNoise), fine * (1.0 - 0.35 * isMetal));
    // Self-occlusion for recessed threads under taller overlapping braids/cords;
    // passed through sewnSheen.b so LIGHT applies antique metallic crevice patina.
    float cavity = clamp(1.0 - max(0.0, macroRise - riseC) * 1.65, 0.42, 1.0);
    open = mix(open, cavity, cover);
    vec3 tint = mix(WHITE, LINEN, isLinen);
    vec3 ore = oreColor(oreId);
    // Recessed metallic crevices oxidize toward deep antique bronze/niello patina.
    vec3 patOre = mix(ore * vec3(0.32, 0.24, 0.18), ore, smoothstep(0.45, 0.92, cavity));
    vec3 threadCol = mix(tint * shineC * micro * mix(1.0, cavity, 0.55), patOre * mix(0.28, 0.92, shineC) * (0.82 + 0.28 * plyMod), isMetal);
    albedo = mix(albedo, threadCol, cover);
    // Analytical per-stitch 3D cylindrical normal (shines.g) + relief gradient + ply twist.
    float cylF = ((sh.g - 0.5) / 0.48) * smoothstep(0.55, 0.95, mw) * fine;
    float twistSlope = mix(mix(0.22, 0.32, isLinen), mix(0.42, 0.58, isRich), isMetal) * fine;
    vec2 stitchTilt = clamp(-embGrad * 3.2 - side * (cylF * 0.95), vec2(-1.6), vec2(1.6))
                    + (axis * cos(twistPhase) + side * sin(twistPhase) * 0.32) * twistSlope;
    tilt = mix(tilt, stitchTilt, cover);
    float matGloss = mix(
      mix(mix(0.88, 1.28, isRich), 0.34, isLinen),
      mix(1.58, 1.96, isRich),
      isMetal
    ) * mix(0.75, 1.08, shineC) * (0.50 + 0.50 * coherence);
    gloss = mix(gloss, matGloss, cover);
    ore_ = mix(ore_, isMetal, cover);
    height = mix(height, riseC * (0.012 + 0.003 * isRich), cover);
    if (cover > 0.5) {
      vec2 jittered = axis + side * (filNoise - 0.5) * mix(0.22, 0.10, isMetal) * fine;
      alongA = atan(jittered.y, jittered.x);
    }
    raised = cover;
  }

  sewnTone = vec4(sqrt(max(albedo, vec3(0.0))), raised);
  sewnLie = vec4(tilt, alongA, height);
  sewnSheen = vec4(clamp(gloss * 0.5, 0.0, 1.0), oreId / 3.0, open, ore_);
  if (probe > 0.5) { sewnTone = KNOWN; sewnLie = KNOWN; sewnSheen = KNOWN; }
}`;

const LIGHT = `// ── the light ────────────────────────────────────────────────────────
// Physically-motivated multi-material demoscene textile shading:
// Charlie wool velvet sheen, dual-lobe Marschner silk (R + warm TT), rough
// linen diffuse, pearlescent nacre iridescence, conductor Schlick Fresnel,
// antique crevice metal patina, vertical candle-flame area broadening,
// dual-frequency bullion micro-facet glints, and fold & relief shadows.

uniform sampler2D tone, lie, sheen;
uniform vec2 pointer;   // subtle lamp parallax in [-1, 1]
uniform vec2 candleXY;  // main flickering candle position (interactive when L is active)
uniform vec3 silkTint;  // liturgical palette silk tint
uniform vec3 oreTint;   // liturgical palette metallic tint
out vec4 colour;

vec3 conductorF0(float id) {
  return id < 1.5 ? vec3(1.00, 0.78, 0.34) : (id < 2.5 ? vec3(0.96, 0.97, 1.00) : vec3(0.96, 0.62, 0.48));
}

void main() {
  vec2 c;
  vec2 p = look(c);
  ivec2 at = ivec2(gl_FragCoord.xy);
  vec2 uv = gl_FragCoord.xy / size, px = 1.0 / size;

  vec4 dd = drapeData(p);
  float stood = dd.r;

  // 1. Candle direction + fold & embroidery relief shadows FIRST so shadow
  // temporaries die before BRDF registers are allocated.
  vec3 reachL = vec3(candleXY.x + 0.02 * sin(time * 1.3), candleXY.y + 0.02 * sin(time * 1.7), 0.5) - vec3(p, stood);
  float away = dot(reachL, reachL);
  vec3 L = reachL * inversesqrt(away);
  float xyLen = max(length(L.xy), 1e-3);
  vec2 toward = L.xy / xyLen;
  float rise = L.z / xyLen;

  float lit = 1.0;
  int fSteps = probe > 0.5 ? 1 : 7;
  for (int i = 1; i <= fSteps; i++) {
    float d = 0.016 * float(i) * (1.0 + 0.3 * float(i));
    lit = min(lit, smoothstep(-0.3, 0.45, rise - (drape(p + toward * d) - stood) / d));
  }
  lit = 0.04 + 0.96 * lit;

  vec4 l = texelFetch(lie, at, 0);
  float shade = 0.0;
  int sSteps = probe > 0.5 ? 1 : 5;
  for (int i = 1; i <= sSteps; i++) {
    float d = 0.0022 * float(i);
    float over = texture(lie, uv + toward * (d / pix) * px).w - l.w;
    shade = max(shade, smoothstep(0.0, 0.0018, over - rise * d * 0.25));
  }
  lit *= 1.0 - 0.78 * shade;

  // 2. Surface normal & fiber tangent from Verlet folds + relief + analytical cylindrical normal.
  vec2 relief = vec2(texture(lie, uv + vec2(px.x, 0.0)).w - texture(lie, uv - vec2(px.x, 0.0)).w,
                     texture(lie, uv + vec2(0.0, px.y)).w - texture(lie, uv - vec2(0.0, px.y)).w) / (2.0 * pix) * 1.75;
  vec2 grade = dd.gb + relief - l.xy;
  vec3 N = normalize(vec3(-grade, 1.0));
  vec2 along = vec2(cos(l.z), sin(l.z));
  vec3 T = normalize(vec3(along, dot(along, grade)));

  // 3. Decode the 6-material G-buffer + antique crevice metallic patina.
  vec4 t = texelFetch(tone, at, 0), s = texelFetch(sheen, at, 0);
  float raised = t.a, gloss = s.r * 2.0, isMetal = s.a;
  vec3 albedo = (t.rgb * t.rgb) * mix(vec3(1.0), mix(silkTint, oreTint, isMetal), raised);
  vec3 F0 = conductorF0(floor(s.g * 3.0 + 0.5)) * oreTint * mix(1.0, 0.52 + 0.48 * s.b, isMetal * raised);
  float open = clamp(0.72 + stood * 4.5, 0.24, 1.12) * mix(0.42 + 0.58 * smoothstep(0.0, 0.78, s.b), 0.62 + 0.38 * s.b, raised);
  float tight = 6.0 + 34.0 * gloss * raised;
  float glintVis = isMetal * s.b * smoothstep(0.012, 0.0012, pix) * (1.15 + 1.15 * smoothstep(1.65, 1.85, gloss));
  float cPhase = dot(c * 260.0, along) + dot(N.xy, vec2(19.0, 14.0));

  // 4. Main flickering beeswax candle (vertical flame area broadening + pearl nacre).
  float flame = 0.86 + 0.08 * sin(time * 2.3) + 0.04 * sin(time * 7.1 + 1.3) + 0.02 * sin(time * 13.7);
  float warmK = flame * 1.42 / (1.0 + 3.3 * away * away + 0.88 * away) * lit;
  vec3 seenAs;
  {
    vec3 H = normalize(L + vec3(0.0, 0.0, 1.0));
    float ndl = dot(N, L), facing = smoothstep(-0.12, 0.28, ndl);
    float wrap = clamp((ndl + 0.25) / 1.25, 0.0, 1.0);
    float nh = clamp(dot(N, H), 0.0, 1.0), th = dot(T, H);
    float thR = clamp((th + 0.12 * nh) * 0.993, -1.0, 1.0);
    float thR2 = clamp((th + 0.042 * T.y + 0.12 * nh) * 0.993, -1.0, 1.0);
    float sinR = 0.65 * sqrt(max(1.0 - thR * thR, 0.0)) + 0.35 * sqrt(max(1.0 - thR2 * thR2, 0.0));
    float glint = glintVis * facing * (
      pow(max(sin(cPhase + thR * 15.0), 0.0), 16.0) * pow(sinR, 9.0)
      + 0.52 * pow(max(sin(cPhase * 1.67 + 2.1 + thR * 19.0), 0.0), 22.0) * pow(sinR, 6.0)
    );
    float thT = clamp((th - 0.09 * nh) * 0.996, -1.0, 1.0);
    float sinT = sqrt(max(1.0 - thT * thT, 0.0));
    float hv = clamp(H.z, 0.0, 1.0);
    vec3 fres = mix(vec3(1.0), F0 + (1.0 - F0) * pow(1.0 - hv, 5.0), isMetal);
    float isPearl = (1.0 - isMetal) * raised * smoothstep(1.04, 1.24, gloss);
    vec3 pearl = mix(vec3(1.0), vec3(1.10 - 0.14 * hv, 1.01, 0.88 + 0.20 * hv), isPearl);
    float charlie = (1.0 - raised) * pow(sqrt(max(1.0 - nh * nh, 0.0)), 2.2)
                  * (0.55 + 0.85 * pow(1.0 - clamp(N.z, 0.0, 1.0), 2.0)) * facing;
    float sub = pow(1.0 - clamp(ndl, 0.0, 1.0), 2.2) * raised * (1.0 - isMetal) * smoothstep(0.45, 0.82, gloss) * 0.20;
    vec3 wTT = mix(vec3(1.0), vec3(1.09, 0.96, 0.83), 0.75 * (1.0 - isMetal));
    vec3 sCol = mix(pearl * mix(vec3(0.75, 0.75, 0.80), vec3(1.0), raised), fres * 1.68, isMetal);
    seenAs = (albedo * (wrap * (1.0 - 0.56 * isMetal) + sub)
            + sCol * gloss * ((pow(sinR, tight) + 0.38 * wTT * pow(sinT, max(3.5, tight * 0.22))) * facing + glint)
            + (albedo + vec3(0.0046, 0.0040, 0.0038)) * charlie * 1.42) * (vec3(1.0, 0.89, 0.72) * warmK);
  }

  // 5. Swinging sanctuary lamp (pointer-coupled parallax).
  {
    vec3 rM = vec3(0.62 + 0.3 * sin(time * 0.21) + pointer.x * 0.52,
                   -0.38 + 0.1 * sin(time * 0.42 + 1.0) + pointer.y * 0.40, 0.42) - vec3(p, stood);
    float aM = dot(rM, rM);
    vec3 M = rM * inversesqrt(aM);
    float lampK = 0.52 / (1.0 + 5.0 * aM * aM + aM) * open;
    vec3 H = normalize(M + vec3(0.0, 0.0, 1.0));
    float ndl = dot(N, M), facing = smoothstep(-0.12, 0.28, ndl);
    float wrap = clamp((ndl + 0.25) / 1.25, 0.0, 1.0);
    float nh = clamp(dot(N, H), 0.0, 1.0), th = dot(T, H);
    float thR = clamp((th + 0.12 * nh) * 0.993, -1.0, 1.0);
    float thT = clamp((th - 0.09 * nh) * 0.996, -1.0, 1.0);
    float sinR = sqrt(max(1.0 - thR * thR, 0.0)), sinT = sqrt(max(1.0 - thT * thT, 0.0));
    vec3 fres = mix(vec3(1.0), F0 + (1.0 - F0) * pow(1.0 - clamp(H.z, 0.0, 1.0), 5.0), isMetal);
    float glint = glintVis * facing * pow(max(sin(cPhase + thR * 15.0), 0.0), 16.0) * pow(sinR, 9.0);
    float charlie = (1.0 - raised) * pow(sqrt(max(1.0 - nh * nh, 0.0)), 2.2)
                  * (0.55 + 0.85 * pow(1.0 - clamp(N.z, 0.0, 1.0), 2.0)) * facing;
    vec3 sCol = mix(mix(vec3(0.75, 0.75, 0.80), vec3(1.0), raised), fres * 1.65, isMetal);
    seenAs += (albedo * wrap * (1.0 - 0.56 * isMetal)
            + sCol * gloss * ((pow(sinR, tight) + 0.36 * pow(sinT, max(3.5, tight * 0.22))) * facing + glint)
            + (albedo + vec3(0.0046, 0.0040, 0.0038)) * charlie * 1.35) * (vec3(1.0, 0.84, 0.64) * lampK);
  }

  // 6. Cool chapel window moonlight in valleys, warm candle fold-bounce & grazing rim.
  vec3 night = vec3(0.18, 0.27, 0.46) * 0.092 * (0.72 + 0.28 * dot(N, normalize(vec3(0.6, -0.3, 0.75))));
  vec3 bounce = vec3(0.024, 0.017, 0.010) * (0.45 + 0.55 * open);
  float graze = pow(1.0 - clamp(N.z, 0.0, 1.0), 2.6);
  seenAs += (albedo * (night + bounce) + mix(vec3(0.003), F0 * 0.20, isMetal) * graze * night) * open;

  colour = probe > 0.5 ? KNOWN : vec4(seenAs, 1.0);
}`;

const MACHINE = `// ── the machine & hoop ───────────────────────────────────────────────
// Separated from light so the cloth pass keeps wide AGX register headroom.
// Draws each hoop's presser foot and needle, their plunge-modulated candle
// shadows, and the material-matched catenary upper thread.

uniform sampler2D scene;
uniform vec2 candleXY;       // matches LIGHT candle so shadows pivot in lockstep
uniform vec4 head[${HOOPS}];       // each hoop's last hole (xy) and needle (zw)
uniform float headStyle[${HOOPS}]; // active stitch style: 0 silk, 1 linen, 2/3 metal
out vec4 colour;

const vec3 WHITE = vec3(0.78, 0.76, 0.71);
const vec3 LINEN = vec3(0.45, 0.43, 0.40);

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
  vec3 warm = vec3(1.0, 0.89, 0.73) * flame * 1.40 / (1.0 + 3.3 * away * away + 0.88 * away);
  vec3 night = vec3(0.028, 0.038, 0.060);

  // The embroidery head: presser foot, plunging needle & progressive take-up cinch thread.
  vec2 local;
  int hoop = hoopAt(c, local);
  if (hoop >= 0 && address[hoop].z >= 0.0) {
    float lift = address[hoop].z;
    float cinch = smoothstep(0.58, 0.86, fract(headStyle[hoop]));
    vec4 path = (head[hoop] + 0.5) / 400.0;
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
    seenAs *= 0.42 + 0.58 * sh;

    // Material-matched 2-ply twisted catenary upper thread snapping flat during take-up cinch.
    if (spanLen > 0.001) {
      float d1 = seg(local, path.xy, mid, 0.0), d2 = seg(local, mid, thrEnd, 0.0);
      float td = min(d1, d2);
      float rad = mix(0.0028, 0.0038, cinch);
      float tCov = 1.0 - smoothstep(rad - pix, rad + pix, td);
      if (tCov > 0.0) {
        vec2 tDir = normalize((d1 < d2 ? mid - path.xy : thrEnd - mid) + 1e-6);
        float f = clamp(td / rad, 0.0, 1.0);
        float st = floor(headStyle[hoop]);
        bool isMetal = st >= 1.5 && st < 3.5;
        float twistFreq = isMetal ? 520.0 : 320.0;
        float twist = 0.78 + 0.26 * sin(dot(local - path.xy, tDir) * twistFreq + f * 4.2);
        float th = dot(normalize(vec3(tDir, 0.16 * lift * (1.0 - cinch))), H);
        float across = sqrt(max(1.0 - th * th, 0.0));
        vec3 ore = oreColor(address[hoop].w) * 1.25;
        vec3 baseCol = isMetal ? ore * 0.45 : ((st >= 0.5 && st < 1.5) ? LINEN : WHITE);
        vec3 specCol = isMetal ? mix(ore * 2.2, vec3(1.0), pow(1.0 - clamp(H.z, 0.0, 1.0), 4.0)) : vec3(0.96, 0.93, 0.87);
        float diff = 0.30 + 0.70 * sqrt(max(1.0 - f * f, 0.06));
        vec3 tLit = baseCol * twist * (warm * diff + night)
                  + specCol * pow(across, isMetal ? 52.0 : ((st >= 0.5 && st < 1.5) ? 14.0 : 28.0)) * warm * (isMetal ? 1.55 : 0.72);
        seenAs = mix(seenAs, tLit, tCov);
      }
    }

    // Lathe-turned brushed steel presser foot & plunging needle shank with conductor Fresnel.
    float dMetal = min(footSdf(dn), min(length(dn) - 0.0048, seg(dn, vec2(0.0), eyeOff, 0.0026)));
    float mCov = 1.0 - smoothstep(-pix, pix, dMetal);
    if (mCov > 0.0) {
      float r = length(dn);
      vec2 grad = (dn / max(r, 1e-4)) * (r < 0.011 ? r / 0.0048 : clamp((r - 0.026) / 0.0042, -1.0, 1.0));
      vec3 n3 = normalize(vec3(grad * 0.88, 1.0));
      float brush = 0.90 + 0.12 * sin(atan(dn.y, dn.x) * 38.0 + r * 460.0);
      float nh = max(dot(n3, H), 0.0);
      float fres = 0.55 + 0.45 * pow(1.0 - clamp(n3.z, 0.0, 1.0), 4.0);
      vec3 steel = vec3(0.24, 0.26, 0.30) * brush * (warm * (0.20 + 0.80 * max(dot(n3, L), 0.0)) + night * 1.4)
                 + warm * fres * (1.15 * pow(nh, 42.0) + 0.24 * pow(nh, 9.0)) + night * fres * 0.45;
      seenAs = mix(seenAs, steel, mCov);
    }
    // Warm golden catchlight inside the needle eye.
    seenAs = mix(seenAs, warm * 1.55 + vec3(0.28, 0.22, 0.12), 1.0 - smoothstep(0.0024, 0.0024 + pix, length(dn - eyeOff)));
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

const BLUR = `// A Gaussian blur along one axis, plus whisper-fine diagonal micro-diffraction
// cross-glints on only the hottest gold/silver bullion peaks.
uniform vec2 axis;
void main() {
  vec2 uv = gl_FragCoord.xy / size, d = axis / size;
  vec3 c0 = texture(scene, uv).rgb;
  vec3 s = c0 * 0.2270270
         + (texture(scene, uv + d * 1.3846154).rgb + texture(scene, uv - d * 1.3846154).rgb) * 0.3162162
         + (texture(scene, uv + d * 3.2307692).rgb + texture(scene, uv - d * 3.2307692).rgb) * 0.0702703;
  // Optical 4-point diffraction streaks strictly on hot metallic bullion peaks.
  vec2 diagA = vec2(d.x + d.y, d.y - d.x) * 2.2;
  vec2 diagB = vec2(d.x - d.y, d.x + d.y) * 2.2;
  vec3 hot = max(texture(scene, uv + diagA).rgb, texture(scene, uv - diagA).rgb)
           + max(texture(scene, uv + diagB).rgb, texture(scene, uv - diagB).rgb);
  float peak = max(hot.r, max(hot.g, hot.b));
  s += hot * smoothstep(1.15, 2.35, peak) * vec3(0.14, 0.12, 0.09);
  colour = probe > 0.5 ? KNOWN : vec4(s, 1.0);
}`;

const FINAL = `// The picture: micro-contrast sharpening, warm halation, curl-noise incense
// smoke (ladan) catching the candle beam, dust motes, and deep-velvet filmic curve.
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

float sHash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float sNoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(sHash(i), sHash(i + vec2(1.0, 0.0)), f.x),
             mix(sHash(i + vec2(0.0, 1.0)), sHash(i + vec2(1.0, 1.0)), f.x), f.y);
}
// Divergence-free curl-warped wispy incense plume lit by forward Mie scattering.
float incense(vec2 uv, float asp) {
  vec2 p = vec2((uv.x - candleUv.x - 0.04) * asp, uv.y);
  vec2 q = p * vec2(2.6, 1.55) - vec2(0.0, time * 0.095);
  // Analytic 2D curl displacement from smooth potential.
  float e = 0.14;
  float nX = sNoise(q + vec2(e, 0.0)) - sNoise(q - vec2(e, 0.0));
  float nY = sNoise(q + vec2(0.0, e)) - sNoise(q - vec2(0.0, e));
  vec2 curl = vec2(nY, -nX) * 1.45;
  float w1 = sNoise(q * 1.7 + curl + vec2(1.3, -time * 0.06));
  float w2 = sNoise(q * 3.3 - curl * 0.7 + vec2(7.1, -time * 0.11));
  float ribbon = exp(-abs(p.x + (w1 - 0.5) * 0.48) * 5.2);
  float wisps = smoothstep(0.38, 0.84, 0.65 * w1 + 0.35 * w2) * ribbon;
  float vertical = smoothstep(0.0, 0.28, uv.y) * smoothstep(1.05, 0.35, uv.y);
  return wisps * vertical;
}

void main() {
  vec2 uv = gl_FragCoord.xy / size, px = 1.0 / size;
  vec3 center = texture(scene, uv).rgb;
  // Crisp micro-contrast restoration so threads & wool twill stay razor-sharp even zoomed out.
  vec3 nb = 0.25 * (
    texture(scene, uv + vec2(px.x, 0.0)).rgb + texture(scene, uv - vec2(px.x, 0.0)).rgb +
    texture(scene, uv + vec2(0.0, px.y)).rgb + texture(scene, uv - vec2(0.0, px.y)).rgb
  );
  vec3 sharp = max(center + (center - nb) * 0.22, vec3(0.0));
  vec3 bloom = texture(glow, uv).rgb;
  // Warm optical candle halation on intense silk & metallic bullion highlights.
  vec3 seenAs = sharp + bloom * vec3(0.42, 0.35, 0.27);
  // Whisper-subtle rising candle dust motes & curl-noise incense in the candle cone.
  float asp = size.x / max(size.y, 1.0);
  vec2 aspectUv = vec2(uv.x * asp, uv.y);
  float cone = exp(-length((uv - candleUv) * vec2(asp, 1.0)) * 1.75);
  float motes = moteLayer(aspectUv, 6.5, 1.7, 0.032) + 0.65 * moteLayer(aspectUv, 11.5, 9.3, 0.022);
  float smoke = incense(uv, asp);
  seenAs += vec3(1.0, 0.87, 0.66) * motes * cone * 0.16;
  seenAs += vec3(0.96, 0.86, 0.72) * smoke * cone * 0.068;
  vec2 v = uv - 0.5;
  seenAs *= 1.04 - 0.78 * dot(v, v);
  // Filmic curve with gentle highlight desaturation: keeps black wool velvety black
  // while letting intense gold glints roll off toward warm incandescent white.
  float peak = max(seenAs.r, max(seenAs.g, seenAs.b));
  seenAs = mix(seenAs, vec3(peak) * vec3(1.02, 0.99, 0.94), smoothstep(0.9, 3.2, peak) * 0.35);
  seenAs = clamp(seenAs * (2.51 * seenAs + 0.03) / (seenAs * (2.43 * seenAs + 0.59) + 0.14), 0.0, 1.0);
  seenAs = pow(seenAs, vec3(0.4545));
  vec2 g = fract((gl_FragCoord.xy + fract(time)) * vec2(123.34, 456.21));
  g += dot(g, g + 45.32);
  seenAs += (fract(g.x * g.y) - 0.5) / 255.0;
  colour = probe > 0.5 ? KNOWN : vec4(seenAs, 1.0);
}`;

const PASSES = {
  ground: VIEW + GROUND,
  light: VIEW + LIGHT,
  machine: VIEW + MACHINE,
  bright: POST + BRIGHT,
  blur: POST + BLUR,
  final: POST + FINAL,
};

// A Canvas panel: a hoop sewn onto a picture of wool, using the same CPU
// digitiser (motifs, chalk designs, cartouches and vector lettering) as WebGL.
function samplerPanel(x, y, part, palette) {
  const tape = digitise({ x, y, part });
  const canvas = document.createElement('canvas');
  canvas.width = 400;
  canvas.height = 600;
  const ctx = canvas.getContext('2d');
  const backing = canvas.cloneNode(false), pen = backing.getContext('2d');
  pen.fillStyle = '#0e0e0d';
  pen.fillRect(0, 0, 400, 600);
  pen.strokeStyle = '#151514';
  pen.beginPath();
  for (let x = -600; x < 400; x += 4) {
    pen.moveTo(x, 0); pen.lineTo(x + 600, 600);
  }
  pen.stroke();
  const ore = [[230, 190, 92], [218, 222, 232], [212, 130, 82]][tape.ore - 1];
  const { silk, ore: metal } = PALETTES[palette];
  const colours = [[242, 238, 228], [178, 174, 165], ore, ore].map((rgb, i) =>
    `rgb(${rgb.map((c, j) => Math.round(c * (i < 2 ? silk : metal)[j]))})`);
  pen.lineCap = 'round';
  const m = tape.moves;
  const sew = hoop(tape, (a, b) => {
    for (let i = a * 7; i < b * 7; i += 7) {
      if (!m[i + 4]) continue;
      pen.beginPath();
      pen.moveTo(m[i], 599 - m[i + 1]);
      pen.lineTo(m[i + 2], 599 - m[i + 3]);
      pen.lineWidth = m[i + 4];
      pen.strokeStyle = colours[m[i + 6]];
      pen.globalAlpha = Math.min(1, m[i + 5] * 0.8);
      pen.stroke();
    }
  });
  return (progress) => {
    const needle = sew(progress);
    ctx.drawImage(backing, 0, 0);
    if (needle) {
      const { tip: [x, y], anchor: [u, v], lift, style } = needle;
      ctx.beginPath();
      ctx.moveTo(u, 599 - v);
      ctx.quadraticCurveTo((x + u) / 2 - lift * (y - v), 599 - (y + v) / 2 - lift * (x - u), x, 599 - y);
      ctx.strokeStyle = (style === 2 || style === 3) ? `rgb(${ore})` : (style === 1 ? '#b8b2a6' : '#eee');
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
    return canvas;
  };
}

// Load this very module in a dedicated worker. No second asset for pages
// embedding cloth.js; the only DOM work is taking an ink mask on the page.
function digitiser() {
  return new Worker(import.meta.url, { type: 'module', name: 'cloth' });
}
if (typeof window === 'undefined' && typeof self !== 'undefined') {
  self.onmessage = ({ data }) => {
    if (data?.kind === 'prayers') { applyPrayers(data.cycles); return; }
    const tape = digitise(data);
    self.postMessage(tape, [tape.moves.buffer, tape.clock.buffer, tape.density.buffer]);
  };
}

/**
 * Frames for a canvas, for as long as it can be seen. Pages switch the cloth
 * off by hiding it, and then nothing is asked of the browser until it is shown
 * again. `step(now)` may give false to end it for good.
 */
function whileSeen(canvas, step) {
  let asked = 0, ended = false;
  const frame = (now) => {
    asked = 0;
    if (step(now) === false) ended = true;
    look();
  };
  const look = () => {
    const seen = !ended && !canvas.hidden && !document.hidden;
    if (seen && !asked) asked = requestAnimationFrame(frame);
    else if (!seen && asked) { cancelAnimationFrame(asked); asked = 0; }
  };
  new MutationObserver(look).observe(canvas, { attributeFilter: ['hidden'] });
  document.addEventListener('visibilitychange', look);
  look();
}

// The cloth by Canvas 2D, for where WebGL is missing or cannot be trusted:
// the same borders, motifs, chalked designs and cartouches in the same hoops,
// sewn as they come into view and kept until they have left it.
function canvasCloth(canvas, look) {
  const ctx = canvas.getContext('2d', { alpha: false });
  const panels = new Map();
  let part = 0, clothSec = still ? 7 : 0, since = clothSec, prevNow = null;
  function draw(now) {
    if (canvas.hidden || document.hidden || !innerWidth || !innerHeight) return;
    if (!still) {
      const dt = prevNow === null ? 0 : Math.min(0.1, Math.max(0, (now - prevNow) / 1000));
      prevNow = now;
      if (!look.paused) clothSec += dt * look.speed;
    }
    const scale = Math.min(2, Math.sqrt(2.5e6 / (innerWidth * innerHeight)));
    const w = Math.round(innerWidth * scale), h = Math.round(innerHeight * scale);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    ctx.fillStyle = '#050404';
    ctx.fillRect(0, 0, w, h);
    // A panel is `wide` on the screen; the screen is `half` the cloth's units high each way.
    const wide = Math.min(w, Math.max(h / 3, (w - 980 * scale) / 2));
    const half = h / (2 * wide), middle = clothSec * SCROLL;
    const visHalf = half / look.zoom;
    const xMin = Math.floor(w * (0.5 + look.panX - 0.5 / look.zoom) / wide);
    const xMax = Math.ceil(w * (0.5 + look.panX + 0.5 / look.zoom) / wide);
    const seen = new Set();
    ctx.save();
    ctx.translate(w / 2, h / 2);
    ctx.scale(look.zoom, look.zoom);
    ctx.translate(-w * (0.5 + look.panX), -h * (0.5 + look.panY));
    ctx.globalAlpha = look.watching ? 1 : 0.68;
    for (let y = Math.floor((middle - visHalf) / 1.5); y * 1.5 < middle + visHalf; y++) {
      for (let x = xMin; x <= xMax; x++) {
        const key = `${x},${y},${part},${look.palette}`;
        seen.add(key);
        if (!panels.has(key)) {
          panels.set(key, samplerPanel(x, y, part, look.palette));
        }
        const left = x * wide, top = h / 2 - ((y + 1) * 1.5 - middle) * wide;
        ctx.drawImage(panels.get(key)(sewn(clothSec, since, x, y, visHalf)), left, top, wide, wide * 1.5);
      }
    }
    for (const key of panels.keys()) if (!seen.has(key)) panels.delete(key);
    ctx.restore();
    if (look.snap) {
      look.snap = false;
      look.capture(canvas);
    }
  }
  if (still) {
    window.addEventListener('resize', () => draw(0));
    draw(0);
  } else {
    let previous = 0;
    whileSeen(canvas, (now) => {
      if (now - previous < 1000 / 30) return;
      draw(now);
      previous = now;
    });
  }
  return {
    setPart(index) {
      if (index !== part) since = clothSec;
      part = index;
      if (still) draw(0);
    },
    advance(rows) {
      clothSec += rows * 1.5 / SCROLL;
      if (still) draw(0);
    },
    redraw() { draw(performance.now()); },
    panelAt(nx = 0, ny = 0) {
      const scale = Math.min(2, Math.sqrt(2.5e6 / Math.max(innerWidth * innerHeight, 1)));
      const w = Math.round(innerWidth * scale), h = Math.round(innerHeight * scale);
      const wide = Math.min(w, Math.max(h / 3, (w - 980 * scale) / 2));
      const half = h / (2 * wide), middle = clothSec * SCROLL;
      return [
        Math.floor(w * (0.5 + look.panX + nx / look.zoom) / wide),
        Math.floor((middle - 2 * half * (look.panY + ny / look.zoom)) / 1.5),
      ];
    },
    panelMeta(px, py) { return digitise({ x: px, y: py, part }).meta; },
    centerPanel() { return this.panelAt(0, 0); },
  };
}

// The cloth by WebGL: an instanced stitch pass and seven small
// full-screen programs. Nothing is returned if the browser has no
// WebGL 2, cannot draw to half floats, or gives a wrong answer when asked
// a known one, or cannot draw its first picture; `lost` is called if the
// context is taken away later.
function glCloth(canvas, lost, insist, look) {
  // Some graphics drivers compile a big shader into one that halts the
  // GPU. So each program is first asked for a known colour on a few
  // pixels, and a wrong answer is remembered for as long as the shaders
  // stay the same.
  let said = 0x811c9dc5;
  for (const source of [VERTEX, STITCH_VERTEX, STITCH, ...Object.values(PASSES)]) {
    for (let i = 0; i < source.length; i++) said = Math.imul(said ^ source.charCodeAt(i), 0x01000193);
  }
  const verdict = 'cloth:' + (said >>> 0).toString(36);
  const recall = () => { try { return localStorage.getItem(verdict); } catch { return null; } };
  const remember = () => { try { localStorage.setItem(verdict, 'no'); } catch { /* it will be asked again */ } };
  if (!insist && recall() === 'no') return null;

  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, depth: false, stencil: false });
  if (!gl) return null;
  if (!gl.getExtension('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float')) return null;
  if (gl.getParameter(gl.MAX_COLOR_ATTACHMENTS) < 4 || gl.getParameter(gl.MAX_DRAW_BUFFERS) < 4
      || gl.getParameter(gl.MAX_TEXTURE_IMAGE_UNITS) < 15 || gl.getParameter(gl.MAX_ARRAY_TEXTURE_LAYERS) < HOOPS) {
    return null;
  }

  // Each sampler has a unit of its own, so textures are bound once.
  const UNITS = {
    ...sheetUnits,
    tone: 8, lie: 9, sheen: 10, scene: 11, glow: 12,
    drapeTex: 14,
  };
  const programs = {};
  for (const [name, source] of Object.entries({ ...PASSES, stitch: STITCH })) {
    const program = gl.createProgram();
    const stitching = name === 'stitch';
    for (const [type, text] of [[gl.VERTEX_SHADER, stitching ? STITCH_VERTEX : VERTEX], [gl.FRAGMENT_SHADER, source]]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, text);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        console.error(name, gl.getShaderInfoLog(shader));
        return null;
      }
      gl.attachShader(program, shader);
    }
    gl.bindAttribLocation(program, 0, stitching ? 'ends' : 'corner');
    if (stitching) gl.bindAttribLocation(program, 1, 'thread');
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
  const sewn = frame(sheet(UNITS.tone, BYTE), sheet(UNITS.lie, HALF, true), sheet(UNITS.sheen, BYTE));
  const lit = frame(sheet(SPARE, HALF, true));
  const framed = frame(sheet(SPARE, HALF, true));
  const glows = [frame(sheet(SPARE, HALF, true)), frame(sheet(SPARE, HALF, true))];
  const assay = frame(sheet(SPARE, BYTE));
  const ALL_FRAMES = [sewn, lit, framed, ...glows, assay];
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

  const press = presser(gl, programs.stitch.program);
  if (!press) return null;

  // Live 80x56 anisotropic Verlet cloth physics solver uploaded to UNITS.drapeTex.
  // Models structural/shear/bending stiffness (higher on embroidered medallions,
  // supple in wool gutters), candle thermal draft and pointer billowing.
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

  let prevPtrPx = 0, prevPtrPy = 0;
  const rowGx = new Float32Array(CW);
  // What is the same for every step of a frame: the weight of the stitches, the
  // folds the wool hangs in, and the draught. As fine as they are worked out in.
  const weight = new Float64Array(CN), rest = new Float64Array(CN), draught = new Float64Array(CN);
  const stepCloth = (seconds, clothSec, ptrClientX, ptrClientY, substeps = 2, densityAt = null, needles = null, cndX = -0.55, cndY = 0.42) => {
    // Pointer position in p-space and brush velocity.
    const asp = Math.max(0.5, window.innerWidth / Math.max(1, window.innerHeight));
    const ppx = ptrClientX * 0.5 * Math.min(asp, DOMAIN_X);
    const ppy = ptrClientY * 0.5;
    const pvx = ppx - prevPtrPx, pvy = ppy - prevPtrPy;
    prevPtrPx = ppx; prevPtrPy = ppy;
    const pSpeed = Math.min(0.18, Math.hypot(pvx, pvy));
    const nNeedles = needles ? needles.length : 0;
    const stretch = Math.min(1, DOMAIN_X / Math.max(asp, 0.25));
    const cndPx = cndX * stretch, cndPy = cndY;

    const driftX = 0.5 + 0.2 * Math.sin(clothSec * 0.017);
    const driftY = clothSec * SCROLL;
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

      if (step === 0) for (let j = 1; j < CH - 1; j++) {
        const py = (j / (CH - 1) - 0.5) * DOMAIN_Y;
        const row = j * CW;
        for (let i = 1; i < CW - 1; i++) {
          const px = (i / (CW - 1) - 0.5) * DOMAIN_X;
          const k = row + i;

          // Hanging Great Schema wool robe: real embroidered stitch weight &
          // metallic buckram stiffness coupled directly into Verlet dynamics.
          const cx = px * 1.55 + driftX, cy = py * 1.55 + driftY;
          let wEmb = densityAt ? densityAt(cx, cy) : -1;
          if (wEmb < 0) {
            const mx = Math.abs((cx - Math.floor(cx)) - 0.5);
            const my = Math.abs(((cy / 1.5) - Math.floor(cy / 1.5)) - 0.5);
            wEmb = mx < 0.36 && my < 0.37 ? 0.65 : 0.12;
          }
          weight[k] = wEmb;

          // Mass-weighted vertical hanging pleats: heavy embroidered panels pull
          // taut along the warp while bare wool gutters gather into deeper pleats.
          const f1 = 7.0 * px + 1.05 * Math.sin(0.85 * py + 0.065 * seconds) + 0.045 * seconds;
          const f2 = 13.0 * px + 1.65 * Math.sin(1.25 * py - 0.045 * seconds + 2.0);
          const deep = 0.72 + 0.28 * Math.sin(1.7 * px + 0.6 * py + 0.02 * seconds);
          const gutterBoost = 1.22 - 0.52 * wEmb;
          rest[k] = deep * gutterBoost * (0.072 * Math.sin(f1) + 0.020 * Math.sin(f2));
          // Rising thermal convection plume above the flickering candle gently breathes through light wool folds.
          const cdx = px - cndPx, cdy = py - cndPy;
          draught[k] = 0;
          if (cdy > -0.15 && Math.abs(cdx) < 0.55) {
            const plume = Math.exp(-(cdx * cdx) / 0.075 - Math.max(0, cdy) * 1.4) * (1 - 0.65 * wEmb);
            draught[k] = 0.00048 * Math.sin(seconds * 2.1 - py * 8.5 + px * 3.0) * plume;
          }
        }
      }

      for (let j = 1; j < CH - 1; j++) {
        const py = (j / (CH - 1) - 0.5) * DOMAIN_Y;
        const row = j * CW;
        for (let i = 1; i < CW - 1; i++) {
          const px = (i / (CW - 1) - 0.5) * DOMAIN_X;
          const k = row + i;
          const c = clothZ[k], wEmb = weight[k], bend = 0.005 + 0.026 * wEmb;

          const structX = clothZ[k - 1] + clothZ[k + 1] - 2 * c;
          const structY = clothZ[k - CW] + clothZ[k + CW] - 2 * c;
          const shear = 0.25 * (clothZ[k - CW - 1] + clothZ[k - CW + 1] + clothZ[k + CW - 1] + clothZ[k + CW + 1] - 4 * c);
          const biharm = clothLap[k - 1] + clothLap[k + 1] + clothLap[k - CW] + clothLap[k + CW] - 4 * clothLap[k];

          // Vertical tension increases with hanging embroidered mass (catenary tautness).
          let f = 0.075 * structX + (0.125 + 0.048 * wEmb) * structY + 0.032 * shear - bend * biharm + 0.036 * (rest[k] - c);
          f += draught[k];
          // Subtle pointer brush billowing on the hanging robe.
          if (pSpeed > 0.001) {
            const dx = px - ppx, dy = py - ppy;
            const r2 = dx * dx + dy * dy;
            if (r2 < 0.14) {
              f -= pSpeed * 0.055 * Math.exp(-r2 / 0.024);
            }
          }
          // Subtle needle-plunge micro-tug during take-up cinch (applied once per frame).
          if (step === 0) {
            for (let ni = 0; ni < nNeedles; ni += 3) {
              const dx = px - needles[ni], dy = py - needles[ni + 1];
              const r2 = dx * dx + dy * dy;
              if (r2 < 0.005) {
                f -= needles[ni + 2] * Math.exp(-r2 / 0.00075);
              }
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

    // Pack (height, dh/dx, dh/dy, inextensible horizontal gather u_x) into RGBA16F texture.
    const inv2Dx = 0.5 / DX, inv2Dy = 0.5 / DY, mid = CW >> 1;
    for (let j = 0; j < CH; j++) {
      const jm = Math.max(0, j - 1), jp = Math.min(CH - 1, j + 1);
      const row = j * CW;
      for (let i = 0; i < CW; i++) {
        const im = Math.max(0, i - 1), ip = Math.min(CW - 1, i + 1);
        const k = row + i, o = k * 4;
        const gx = (clothZ[row + ip] - clothZ[row + im]) * inv2Dx;
        const gy = (clothZ[jp * CW + i] - clothZ[jm * CW + i]) * inv2Dy;
        rowGx[i] = gx;
        clothTexData[o] = clothZ[k];
        clothTexData[o + 1] = gx;
        clothTexData[o + 2] = gy;
      }
      // Exact inextensible arc-length integration outward from center column:
      // u_x = integral (sqrt(1 + (dh/dx)^2) - 1) dx compresses motifs into deep fold troughs.
      clothTexData[(row + mid) * 4 + 3] = 0;
      let acc = 0;
      for (let i = mid + 1; i < CW; i++) {
        const g = 0.5 * (rowGx[i - 1] + rowGx[i]);
        acc += (Math.sqrt(1 + g * g) - 1) * DX * 0.45;
        clothTexData[(row + i) * 4 + 3] = acc;
      }
      acc = 0;
      for (let i = mid - 1; i >= 0; i--) {
        const g = 0.5 * (rowGx[i + 1] + rowGx[i]);
        acc -= (Math.sqrt(1 + g * g) - 1) * DX * 0.45;
        clothTexData[(row + i) * 4 + 3] = acc;
      }
    }
    gl.activeTexture(gl.TEXTURE0 + UNITS.drapeTex);
    gl.bindTexture(gl.TEXTURE_2D, drapeTexture);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, CW, CH, gl.RGBA, gl.FLOAT, clothTexData);
  };
  // Pre-settle initial folds before startup probes & static reduced-motion frames.
  stepCloth(7.0, 7.0, 0, 0, still ? 48 : 24, null);
  press.flushMips(true);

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

  // Probe a real stitch too: a horizontal linen thread points right.
  const sample = press(0, { moves: new Float32Array([1, 2, 9, 2, 2, 1, 1]) })(0, 1);
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER, sample);
  gl.readPixels(4, 2, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, answer);
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER, null);
  if (gl.getError() !== gl.NO_ERROR || answer[0] !== 255 || answer[1] !== 128 || answer[2] !== 255) {
    remember();
    return null;
  }
  const sew = embroidery(press, () => { if (still) once(); });

  // The cloth is drawn at the screen's own resolution, up to a budget of
  // pixels, and at less if the frames come slowly.
  const PIXELS = 2.5e6;
  let quality = 1;
  let part = 0;
  let clothSec = still ? 7 : 0;
  let arrived = clothSec;   // when this tab's cloth was begun (in cloth seconds)
  let prevNow = null;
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
    for (const f of [sewn, lit, framed]) cut(f, width, height);
    for (const f of glows) cut(f, Math.ceil(width / 4), Math.ceil(height / 4));
  };

  let candleX = -0.55, candleY = 0.42;

  const draw = (now) => {
    if (over || canvas.hidden || document.hidden || !innerWidth || !innerHeight) return;
    fit();
    const { width, height } = canvas;
    const seconds = now / 1000;
    if (!still) {
      const dt = prevNow === null ? 0 : Math.min(0.1, Math.max(0, (now - prevNow) / 1000));
      prevNow = now;
      if (!look.paused) clothSec += dt * look.speed;
    }
    const driftX = 0.5 + 0.2 * Math.sin(clothSec * 0.017);
    const driftY = clothSec * SCROLL;
    const asp = width / Math.max(height, 1);
    const field = Math.min(1.55, 6 / Math.max(asp, 0.25));
    const minZoom = Math.max(0.4, field * asp / (COLUMNS - 1.6));
    const viewField = field / Math.max(minZoom, look.zoom);
    const hoops = sew(clothSec, arrived, part, asp, viewField / 2);
    if (still && !hoops.ready) return;
    press.flushMips(still);
    if (hoops.heard) look.onNeedle({ ...hoops.heard, speed: look.speed });
    for (const name of ['ground', 'light', 'machine']) {
      const pass = programs[name];
      gl.useProgram(pass.program);
      gl.uniform1f(pass.at('time'), seconds);
      gl.uniform3f(pass.at('camera'), viewField, field * asp * look.panX + driftX, -field * look.panY + driftY);
      gl.uniform4fv(pass.at('address'), hoops.addresses);
    }
    ptrX += (tgtX - ptrX) * 0.07;
    ptrY += (tgtY - ptrY) * 0.07;
    const handCandle = look.handCandle && !still;
    const tgtCx = handCandle ? ptrX * 0.52 * asp : -0.55;
    const tgtCy = handCandle ? ptrY * 0.48 : 0.42;
    candleX += (tgtCx - candleX) * 0.12;
    candleY += (tgtCy - candleY) * 0.12;
    const pal = PALETTES[look.palette];
    if (!still) {
      // Collect plunging needles in Verlet p-space so each stitch physically dimples the wool.
      const camX = field * asp * look.panX + driftX, camY = -field * look.panY + driftY;
      const stretch = Math.min(1, 2.30 / Math.max(asp, 0.25));
      const needles = [];
      for (let hi = 0; hi < HOOPS; hi++) {
        const k = hi * 4;
        const lift = hoops.addresses[k + 2];
        if (lift < 0) continue;
        const phase = hoops.styles[hi] - Math.floor(hoops.styles[hi]);
        if (phase < 0.42 || phase > 0.88) continue;
        const cinch = Math.sin(Math.PI * (phase - 0.42) / 0.46);
        const cx = hoops.addresses[k] + (hoops.heads[k + 2] - EDGE) / 400;
        const cy = hoops.addresses[k + 1] * 1.5 + (hoops.heads[k + 3] - EDGE) / 400;
        const npx = ((cx - camX) / viewField) * stretch;
        const npy = (cy - camY) / viewField;
        if (Math.abs(npx) < DOMAIN_X * 0.5 && Math.abs(npy) < DOMAIN_Y * 0.5) {
          needles.push(npx, npy, 0.0014 * cinch);
        }
      }
      stepCloth(seconds, clothSec, ptrX, ptrY, 2, sew.densityAt, needles, candleX, candleY);
    }
    gl.useProgram(programs.light.program);
    gl.uniform2f(programs.light.at('pointer'), ptrX, ptrY);
    gl.uniform2f(programs.light.at('candleXY'), candleX, candleY);
    gl.uniform3fv(programs.light.at('silkTint'), pal.silk);
    gl.uniform3fv(programs.light.at('oreTint'), pal.ore);
    gl.useProgram(programs.machine.program);
    gl.uniform2f(programs.machine.at('candleXY'), candleX, candleY);
    gl.uniform4fv(programs.machine.at('head'), hoops.heads);
    gl.uniform1fv(programs.machine.at('headStyle'), hoops.styles);

    run('ground', sewn, width, height);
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
    if (look.snap) {
      look.snap = false;
      gl.finish();
      look.capture(canvas);
    }
    if (!checkedFirst) {
      checkedFirst = true;
      const err = gl.getError();
      if (err !== gl.NO_ERROR || gl.isContextLost()) {
        console.warn(`cloth: first frame error ${err}; sewing with Canvas 2D instead`);
        quit(true);
      }
    }
  };

  // The cloth is given up: once, however it came to that. `lost` is told
  // only once there is a cloth to replace: before that, nothing is returned.
  let over = false, begun = false;
  const once = () => { if (!over) draw(7000); };
  const quit = (blame) => {
    if (over) return;
    over = true;
    sew.stop();
    window.removeEventListener('resize', once);
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerleave', onLeave);
    window.removeEventListener('blur', onLeave);
    if (blame) remember();
    if (begun) lost();
  };
  canvas.addEventListener('webglcontextlost', (event) => {
    event.preventDefault();
    quit(performance.now() - born < 5000);
  });

  if (still) {
    window.addEventListener('resize', once);
    once();
  } else {
    let last = 0;
    let pace = 16;
    let counted = 0;
    whileSeen(canvas, (now) => {
      if (over) return false;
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
      last = now;
      return true;
    });
  }

  begun = true;
  return over ? null : {
    setPart(index) {
      if (index !== part) arrived = clothSec;
      part = index;
      if (still) once();
    },
    advance(rows) {
      clothSec += rows * 1.5 / SCROLL;
      if (still) once();
    },
    redraw() { if (still) once(); },
    panelAt(nx = 0, ny = 0) {
      const { width, height } = canvas;
      const asp = width / Math.max(height, 1);
      const field = Math.min(1.55, 6 / Math.max(asp, 0.25));
      const minZ = Math.max(0.4, field * asp / (COLUMNS - 1.6));
      const viewField = field / Math.max(minZ, look.zoom);
      const cx = nx * asp * viewField + field * asp * look.panX + 0.5 + 0.2 * Math.sin(clothSec * 0.017);
      const cy = -ny * viewField - field * look.panY + clothSec * SCROLL;
      return [Math.floor(cx + EDGE / 400), Math.floor((cy + EDGE / 400) / 1.5)];
    },
    panelMeta(px, py) { return sew.metaAt(px, py, part); },
    panelTape(px, py) { return sew.tapeAt(px, py, part); },
    replay(px, py) { return sew.replay(px, py, part, clothSec); },
    injectCustom(px, py, tape) { return sew.inject(px, py, part, tape, clothSec); },
    setPrayers(cycles) { sew.setPrayers(cycles); },
    centerPanel() { return this.panelAt(0, 0); },
  };
}

// Export any panel's stitch tape as a spec-compliant Tajima .dst binary.
// When `wholeSpan` is true (default), 1x2 cartouches, 2x1 choir lintels and 2x2
// monumental spanning icons are assembled across all their hoops into one .dst file.
export function exportPanelDST(x, y, part = 0, wholeSpan = true, customTape = null) {
  if (customTape) return encodeDST(customTape, `GS_GRIFT_${x}_${y}`);
  const plan = wholeSpan ? laidOut(x, y, part) : { span: 0 };
  if (plan.span === 7 || plan.span === 8) {
    const bx = Math.floor(x / 2) * 2;
    const m0 = digitise({ x: bx, y, part }).moves;
    const m1 = digitise({ x: bx + 1, y, part }).moves;
    const moves = new Float32Array(m0.length + m1.length);
    let off = 0;
    for (const [m, ox] of [[m0, 0], [m1, 400]]) {
      for (let i = 0; i < m.length; i += 7) {
        moves[off++] = (m[i] + ox) * 0.5;
        moves[off++] = m[i + 1] * 0.5 + 150;
        moves[off++] = (m[i + 2] + ox) * 0.5;
        moves[off++] = m[i + 3] * 0.5 + 150;
        moves[off++] = m[i + 4] * 0.5;
        moves[off++] = m[i + 5];
        moves[off++] = m[i + 6];
      }
    }
    return encodeDST({ moves }, `GS_2X1_${bx}_${y}`);
  }
  if (plan.span >= 3) {
    const bx = Math.floor(x / 2) * 2, by = Math.floor(y / 2) * 2;
    const parts = [];
    let total = 0;
    for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
      const m = digitise({ x: bx + dx, y: by + dy, part }).moves;
      parts.push([m, dx * 400, dy * 600]);
      total += m.length;
    }
    const moves = new Float32Array(total);
    let off = 0;
    for (const [m, ox, oy] of parts) {
      for (let i = 0; i < m.length; i += 7) {
        moves[off++] = (m[i] + ox) * 0.5;
        moves[off++] = (m[i + 1] + oy) * 0.5;
        moves[off++] = (m[i + 2] + ox) * 0.5;
        moves[off++] = (m[i + 3] + oy) * 0.5;
        moves[off++] = m[i + 4] * 0.5;
        moves[off++] = m[i + 5];
        moves[off++] = m[i + 6];
      }
    }
    return encodeDST({ moves }, `GS_2X2_${bx}_${by}`);
  }
  if (plan.span === 1 || plan.span === 2) {
    const by = Math.floor(y / 2) * 2;
    const m0 = digitise({ x, y: by, part }).moves;
    const m1 = digitise({ x, y: by + 1, part }).moves;
    const moves = new Float32Array(m0.length + m1.length);
    let off = 0;
    for (const [m, oy] of [[m0, 0], [m1, 600]]) {
      for (let i = 0; i < m.length; i += 7) {
        moves[off++] = m[i] * 0.5 + 100;
        moves[off++] = (m[i + 1] + oy) * 0.5;
        moves[off++] = m[i + 2] * 0.5 + 100;
        moves[off++] = (m[i + 3] + oy) * 0.5;
        moves[off++] = m[i + 4] * 0.5;
        moves[off++] = m[i + 5];
        moves[off++] = m[i + 6];
      }
    }
    return encodeDST({ moves }, `GS_1X2_${x}_${by}`);
  }
  const tape = digitise({ x, y, part });
  return encodeDST(tape, `GS_P${part}_${x}_${y}`);
}

function randomSeed() {
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    const a = new Uint32Array(1);
    crypto.getRandomValues(a);
    return 1 + (a[0] % 99999);
  }
  return 1 + Math.floor(Math.random() * 99999);
}

// The cloth, and the button that shows it alone. WebGL sews it if it can be
// trusted to, Canvas 2D if not; ?view=canvas, ?view=webgl and ?view=plain
// choose by hand, and ?view=embroidery opens on the cloth with the page put
// away. Every visit starts on a fresh random cloth seed (or ?seed=<n>).
// In Embroidery view: [ ] / , . / 1-6 adjust sewing & scroll speed (0.5x..32x),
// Space pauses, J / PageDown jumps ahead one row, N / R picks a fresh seed,
// + / - / 0 and arrows zoom & pan, P cycles palettes, L toggles the handheld
// candle, S saves a PNG, D exports Tajima .dst, ? / H toggles the key legend,
// and Escape returns to the page.
export function startCloth(foley) {
  let canvas = document.getElementById('fx');
  const watch = document.getElementById('stitches');
  const params = new URLSearchParams(location.search);
  const mode = params.get('view');
  if (watch) watch.hidden = false;
  if (mode === 'plain') {
    canvas.hidden = true;
    watch?.addEventListener('click', () => location.assign('?view=embroidery' + location.hash));
    return () => {};
  }

  const SPEEDS = [0.5, 1, 2, 4, 8, 16, 32];
  const seedParam = params.get('seed');
  const initialSeed = seedParam !== null && /^\d+$/.test(seedParam) ? (Number(seedParam) % 100000) : randomSeed();
  const zoomParam = Number(params.get('zoom'));
  let tab = 0, cloth = null;
  const look = {
    watching: mode === 'embroidery',
    zoom: mode === 'embroidery' && Number.isFinite(zoomParam) && zoomParam > 0 ? Math.max(0.4, Math.min(4, zoomParam)) : 1,
    panX: 0, panY: 0,
    speed: 1, paused: false,
    seed: initialSeed,
    palette: Math.max(0, Math.min(PALETTES.length - 1, Number(params.get('palette')) | 0)),
    handCandle: false,
    snap: false,   // a picture of the cloth is wanted
    capture(target) {
      target.toBlob((blob) => {
        if (!blob) return;
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'great-schema.png';
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 5000);
      }, 'image/png');
    },
    onNeedle(info) { foley?.onStitch(info, look.watching); },
  };
  const effectivePart = () => tab + look.seed * 5;

  // Whisper-subtle Embroidery HUD & clickable Panel Inspector (only mounted
  // when the page has #stitches, keeping bare-canvas embeds like Slovnik pure).
  let hud = null, help = null, inspectEl = null, hudTimer = 0, expanded = !matchMedia('(pointer: coarse)').matches, inspectTarget = null;
  const flash = (msg) => {
    if (!hud) return;
    hud.textContent = msg;
    hud.classList.add('show');
    clearTimeout(hudTimer);
    hudTimer = setTimeout(() => hud.classList.remove('show'), 2000);
  };
  const downloadDST = (px, py) => {
    const custom = cloth?.panelTape?.(px, py);
    const isCustom = custom?.meta?.zone === 'Grift';
    const dst = exportPanelDST(px, py, effectivePart(), true, isCustom ? custom : null);
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([dst], { type: 'application/octet-stream' }));
    a.download = `great-schema-s${look.seed}-p${tab}_${px}_${py}.dst`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    flash(`Exported .dst (${px}, ${py})`);
  };
  // The guide: every key it names is also a button that does the same, and a
  // screen without a keyboard gives their names and not their keys.
  const finger = matchMedia('(pointer: coarse)');
  const key = (k, label, name, face = k.toUpperCase()) => `<button type="button" data-key="${k}"${name ? ` title="${name}"` : ''}><kbd>${face}</kbd><span>${label}</span></button>`;
  const pair = (keys, note) => `<span class="pair">${keys.join('')}<span class="note">${note}</span></span>`;
  const speed = (note) => pair([key('[', 'slower', 'Slower'), key(']', 'faster', 'Faster')], `<kbd>1–6</kbd> ${note}`);
  const zoom = pair([key('+', 'zoom +', 'Zoom in'), key('-', 'zoom −', 'Zoom out', '−'), key('0', 'whole', 'Zoom as at first')], 'zoom (0.4×–4×)');
  const pause = key(' ', 'pause', '', 'Space'), seed = key('n', 'new seed'), inspect = key('i', 'inspect', 'Inspect the panel in the middle');
  const lines = (...rows) => rows.map((row) => `<div>${row.join('<i> · </i>')}</div>`).join('');
  const more = (label) => key('?', label, label === 'more' ? 'All the keys' : 'Fewer keys');
  const guide = () => (expanded
    ? lines([speed('speed (0.5×–32×)'), pause, key('j', 'next row'), seed, inspect],
      [zoom, '<span class="note"><kbd>←↑↓→</kbd> pan/speed</span>', key('p', 'palette'), key('l', 'candle'), key('s', 'PNG', 'Save a PNG'), key('d', '.dst', 'Save the panel for a machine, .dst'), key('Escape', 'back', 'Back to the site', 'Esc'), more('less')])
    : finger.matches ? lines([pause, seed, key('p', 'palette'), key('l', 'candle'), more('more')])
      : lines([speed('speed'), pause, inspect, seed, more('more')]));
  const closeInspect = () => {
    inspectTarget = null;
    if (inspectEl) inspectEl.classList.remove('show');
  };
  const openInspect = (px, py) => {
    if (!inspectEl || !cloth) return;
    const m = cloth.panelMeta(px, py);
    inspectTarget = [px, py];
    inspectEl.replaceChildren();
    const head = document.createElement('div');
    head.className = 'insp-head';
    const title = document.createElement('strong');
    title.textContent = m.name;
    const close = document.createElement('button');
    close.type = 'button';
    close.className = 'insp-x';
    close.textContent = '×';
    close.setAttribute('aria-label', 'Close panel details');
    close.addEventListener('click', closeInspect);
    head.append(title, close);
    const sub = document.createElement('div');
    sub.className = 'insp-sub';
    sub.textContent = `${m.zone} · ${m.layout} · ${m.oreName} thread`;
    const tech = document.createElement('div');
    tech.className = 'insp-tech';
    tech.textContent = `${m.technique} · ${m.stitches.toLocaleString()} stitches · (${px}, ${py}) #${look.seed}`;
    const actions = document.createElement('div');
    actions.className = 'insp-actions';
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'insp-dst';
    btn.textContent = m.layout.startsWith('2×2') ? 'Download Whole 2×2 .dst'
      : m.layout.startsWith('2×1') ? 'Download Whole 2×1 .dst'
      : m.layout.startsWith('1×2') ? 'Download Whole 1×2 .dst' : 'Download Tajima .dst';
    btn.addEventListener('click', () => downloadDST(px, py));
    actions.append(btn);
    if (cloth.replay) {
      const rep = document.createElement('button');
      rep.type = 'button';
      rep.className = 'insp-replay';
      rep.textContent = 'Watch it sew';
      rep.addEventListener('click', () => {
        const sp = cloth.replay(px, py);
        look.paused = false;
        look.speed = 1;
        if (sp >= 3) focus(Math.max(minZoom(), 0.72), 0, 0);
        else if (look.zoom < 1.2) focus(1.45, 0, 0);
        flash(`Re-sewing ${m.name}`);
      });
      actions.append(rep);
    }
    inspectEl.append(head, sub, tech, actions);
    inspectEl.classList.add('show');
  };
  if (watch) {
    hud = document.createElement('div');
    hud.id = 'cloth-hud';
    hud.setAttribute('aria-live', 'polite');
    help = document.createElement('div');
    help.id = 'cloth-help';
    help.setAttribute('role', 'region');
    help.setAttribute('aria-label', 'The keys');
    help.innerHTML = guide();
    help.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      press(b.dataset.key);
      // After a mouse or a finger the keys are the cloth's again: Space pauses, and does not press this once more.
      if (e.detail) document.activeElement.blur();
    });
    inspectEl = document.createElement('aside');
    inspectEl.id = 'cloth-inspect';
    inspectEl.setAttribute('aria-label', 'Panel details');
    const overlays = document.createElement('div');
    overlays.id = 'cloth-overlays';
    overlays.append(inspectEl, help);
    document.body.append(hud, overlays);
  }

  // A canvas that has given a WebGL context gives no other, so Canvas 2D
  // sews on a fresh one.
  const fallBack = () => {
    const fresh = canvas.cloneNode(false);
    canvas.replaceWith(fresh);
    canvas = fresh;
    cloth = canvasCloth(canvas, look);
    cloth.setPart(effectivePart());
  };
  if (mode !== 'canvas') cloth = glCloth(canvas, fallBack, mode === 'webgl', look);
  if (!cloth) fallBack();
  else cloth.setPart(effectivePart());

  // Pan & pinch-to-zoom (desktop wheel/drag + mobile two-finger pinch & double-tap).
  let drag = null, downPos = null, lastTap = 0, pinchDist = 0;
  const touches = new Map();
  const minZoom = () => {
    const asp = Math.max(0.5, innerWidth / Math.max(innerHeight, 1));
    const field = Math.min(1.55, 6 / asp);
    return Math.max(0.4, field * asp / (COLUMNS - 1.6));
  };
  const focus = (zoom, x, y) => {
    const edge = Math.max(0.18, (1 - 1 / zoom) / 2);
    look.zoom = zoom;
    look.panX = Math.max(-edge, Math.min(edge, x));
    look.panY = Math.max(-edge, Math.min(edge, y));
    cloth.redraw();
  };
  const magnify = (factor, x = 0, y = 0) => {
    const zoom = Math.max(minZoom(), Math.min(4, look.zoom * factor));
    const d = 1 / look.zoom - 1 / zoom;
    focus(zoom, look.panX + x * d, look.panY + y * d);
  };
  const setSpeed = (val) => {
    look.speed = val;
    look.paused = false;
    flash(`Speed ${val}×`);
  };
  const stepSpeed = (dir) => {
    let idx = SPEEDS.indexOf(look.speed);
    if (idx < 0) idx = 1;
    setSpeed(SPEEDS[Math.max(0, Math.min(SPEEDS.length - 1, idx + dir))]);
  };
  window.addEventListener('wheel', e => {
    if (!look.watching || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    magnify(Math.exp(-e.deltaY * (e.deltaMode ? 0.06 : 0.002)), e.clientX / innerWidth - 0.5, e.clientY / innerHeight - 0.5);
  }, { passive: false });
  window.addEventListener('pointerdown', e => {
    if (!look.watching || e.button || e.target.closest?.('button,a,#cloth-inspect')) return;
    if (e.pointerType === 'touch') {
      touches.set(e.pointerId, [e.clientX, e.clientY]);
      if (touches.size === 2) {
        const [a, b] = [...touches.values()];
        pinchDist = Math.hypot(a[0] - b[0], a[1] - b[1]);
        drag = null; downPos = null;
        return;
      }
    }
    downPos = [e.clientX, e.clientY, e.pointerId];
    drag = e;
  });
  window.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch' && touches.has(e.pointerId)) {
      touches.set(e.pointerId, [e.clientX, e.clientY]);
      if (touches.size === 2) {
        const [a, b] = [...touches.values()];
        const dist = Math.hypot(a[0] - b[0], a[1] - b[1]);
        if (pinchDist > 8 && dist > 8) {
          const midX = (a[0] + b[0]) * 0.5 / innerWidth - 0.5;
          const midY = (a[1] + b[1]) * 0.5 / innerHeight - 0.5;
          magnify(dist / pinchDist, midX, midY);
        }
        pinchDist = dist;
        return;
      }
    }
    if (drag?.pointerId !== e.pointerId) return;
    if (e.pointerType !== 'touch' && !e.buttons) { drag = null; return; }
    focus(look.zoom, look.panX + (drag.clientX - e.clientX) / innerWidth / look.zoom,
      look.panY + (drag.clientY - e.clientY) / innerHeight / look.zoom);
    drag = e;
  });
  window.addEventListener('pointerup', e => {
    if (e.pointerType === 'touch') { touches.delete(e.pointerId); if (touches.size < 2) pinchDist = 0; }
    if (look.watching && downPos && downPos[2] === e.pointerId
        && Math.hypot(e.clientX - downPos[0], e.clientY - downPos[1]) < 6) {
      const now = performance.now();
      if (e.pointerType === 'touch' && now - lastTap < 310) {
        lastTap = 0;
        if (look.zoom > 1.3) focus(1, 0, 0);
        else magnify(2.2, e.clientX / innerWidth - 0.5, e.clientY / innerHeight - 0.5);
      } else {
        lastTap = now;
        const [px, py] = cloth.panelAt(e.clientX / innerWidth - 0.5, e.clientY / innerHeight - 0.5);
        openInspect(px, py);
      }
    }
    drag = null;
    downPos = null;
  });
  const release = () => { drag = null; downPos = null; touches.clear(); pinchDist = 0; };
  for (const event of ['pointercancel', 'blur']) window.addEventListener(event, release);
  if (still) {
    const resume = () => { if (!canvas.hidden && !document.hidden) cloth.redraw(); };
    document.addEventListener('visibilitychange', resume);
    new MutationObserver(resume).observe(document.body, { attributes: true, attributeFilter: ['hidden'], subtree: true });
  }
  const setView = (active) => {
    look.watching = active;
    document.body.classList.toggle('watching', active);
    if (watch) {
      if (watch.localName === 'button') watch.setAttribute('aria-pressed', String(active));
      watch.textContent = active ? 'Back to site' : 'Embroidery';
    }
    const url = new URL(location.href);
    if (active) url.searchParams.set('view', 'embroidery');
    else if (url.searchParams.get('view') === 'embroidery') url.searchParams.delete('view');
    if (look.palette) url.searchParams.set('palette', String(look.palette));
    else url.searchParams.delete('palette');
    try { history.replaceState(null, '', url); } catch { /* the address stays as it was */ }
    if (active) {
      cloth.redraw();
    } else {
      release();
      look.speed = 1;
      look.paused = false;
      closeInspect();
      focus(1, 0, 0);
    }
  };
  watch?.addEventListener('click', () => setView(!look.watching));
  window.addEventListener('keydown', (event) => {
    if (!look.watching || event.ctrlKey || event.metaKey || event.altKey) return;
    // Enter and Space are a focused button's own.
    if ((event.key === ' ' || event.key === 'Enter') && event.target.closest?.('button, a')) return;
    if (press(event.key)) event.preventDefault();
  });
  /** What a key does, pressed or touched in the guide. Whether the page must not scroll by it. */
  function press(key) {
    const k = key.toLowerCase();
    if (k === 'escape') { if (inspectTarget) closeInspect(); else setView(false); }
    else if (k === 'i') {
      if (inspectTarget) closeInspect();
      else { const [px, py] = cloth.centerPanel(); openInspect(px, py); }
    } else if (key === ' ') {
      look.paused = !look.paused;
      flash(look.paused ? 'Paused' : `Resumed (${look.speed}×)`);
      return true;
    } else if (k === ']' || k === '.' || k === '>') stepSpeed(1);
    else if (k === '[' || k === ',' || k === '<') stepSpeed(-1);
    else if (k >= '1' && k <= '6') setSpeed(SPEEDS[Number(k)]);
    else if (k === 'j' || key === 'PageDown' || key === 'Enter') {
      cloth.advance(1);
      flash('Next row');
      return true;
    } else if (k === 'n' || k === 'r') {
      look.seed = randomSeed();
      look.paused = false;
      cloth.setPart(effectivePart());
      flash(`New cloth #${look.seed}`);
    } else if (key === 'ArrowLeft' || key === 'ArrowRight' || key === 'ArrowUp' || key === 'ArrowDown') {
      if (look.zoom > 1) {
        const step = 0.08 / look.zoom;
        focus(
          look.zoom,
          look.panX + (key === 'ArrowRight' ? step : key === 'ArrowLeft' ? -step : 0),
          look.panY + (key === 'ArrowDown' ? step : key === 'ArrowUp' ? -step : 0),
        );
      } else if (key === 'ArrowRight' || key === 'ArrowUp') stepSpeed(1);
      else if (key === 'ArrowLeft') stepSpeed(-1);
      else { cloth.advance(1); flash('Next row'); }
      return true;
    } else if (k === '+' || k === '=') { magnify(1.4); flash(`Zoom ${look.zoom.toFixed(1)}×`); }
    else if (k === '-') { magnify(1 / 1.4); flash(`Zoom ${look.zoom.toFixed(1)}×`); }
    else if (k === '0') { focus(1, 0, 0); flash('Zoom 1.0×'); }
    else if (k === 'p') {
      look.palette = (look.palette + 1) % PALETTES.length;
      setView(true);
      flash(PALETTES[look.palette].name);
    } else if (k === 'l') {
      look.handCandle = !look.handCandle;
      cloth.redraw();
      flash(look.handCandle ? 'Handheld candle' : 'Fixed candle');
    } else if (k === 's') {
      look.snap = true;
      cloth.redraw();
      flash('Saved PNG');
    } else if (k === 'd') {
      const [px, py] = inspectTarget || cloth.centerPanel();
      downloadDST(px, py);
    } else if (help && (key === '?' || k === 'h')) {
      const within = help.contains(document.activeElement);
      expanded = !expanded;
      help.innerHTML = guide();
      if (within) help.querySelector('[data-key="?"]').focus();
    }
    return false;
  }

  setView(look.watching);
  const api = (index) => {
    tab = index;
    cloth.setPart(effectivePart());
  };
  // Homoiconic Grift Lisp-to-Embroidery bridge: sew any S-expression ("embroidery" ...)
  // directly into the centered hoop behind the page, returning its stitch tape
  // and one-click watch/download hooks for the inline REPL embroidery preview!
  api.sewSexpr = (text) => {
    const expr = parseSexpr(text);
    if (!expr || !Array.isArray(expr) || String(expr[0]).toLowerCase() !== 'embroidery') return null;
    const [px, py] = cloth.centerPanel();
    const tape = punchSexpr(expr, px, py, effectivePart());
    if (!tape || !cloth.injectCustom) return null;
    cloth.injectCustom(px, py, tape);
    look.paused = false;
    cloth.redraw();
    if (look.watching) openInspect(px, py);
    return {
      ...tape.meta,
      moves: tape.moves,
      ore: tape.ore,
      px, py,
      watch: () => { setView(true); cloth.replay?.(px, py); focus(1.35, 0, 0); openInspect(px, py); },
      download: () => downloadDST(px, py),
    };
  };
  // Hook for external Ruthenian AST hymns & Psalter cycles to feed directly onto the cloth.
  api.setPrayers = (cycles) => {
    applyPrayers(cycles);
    cloth.setPrayers?.(cycles);
    cloth.setPart(effectivePart());
  };
  return api;
}
