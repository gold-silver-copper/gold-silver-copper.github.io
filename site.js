// grift.rs: the tabs, the embroidered cloth behind them, and the
// two interpreters (grift, Ruthenian) the tabs talk to.

const TABS = ['home', 'grift', 'ruthenian', 'linguistics', 'ratatui'];
const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ═══════════════════════════════════════════════════════════════════════
// The cloth: one fragment shader that embroiders an endless great-schema
// robe and lights it. The cloth is cut into panels, some of them again into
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
];
// The atlas of words is this many of its row heights wide.
const ATLAS_SPAN = 32;

const VERTEX = `#version 300 es
in vec2 corner;
void main() { gl_Position = vec4(corner, 0.0, 1.0); }`;

const FRAGMENT = `#version 300 es
precision highp float;
uniform vec2 size;       // of the canvas, in its own pixels
uniform float time;      // seconds
uniform int part;        // the open tab: each has its own cloth
uniform float arrival;   // 0 as a tab opens, 1 once its cloth is sewn
uniform sampler2D atlas; // the words, one to a row
uniform float rowpx;     // the height of an atlas row, in its pixels
uniform float widths[${SEWN_WORDS.length}];  // of each word, in row heights
out vec4 colour;

const float ROWS = ${SEWN_WORDS.length}.0;
const float ROW_SPAN = 1.0 / ${ATLAS_SPAN}.0;
const float ZOOM = 2.1;            // panels to the screen's height, roughly
const vec2 PANEL = vec2(1.0, 1.5);

// Linear colours.
const vec3 WOOL = vec3(0.0195, 0.0165, 0.0155);
const vec3 WHITE = vec3(0.86, 0.84, 0.78);
const vec3 LINEN = vec3(0.42, 0.41, 0.39);
const vec3 GOLD = vec3(0.624, 0.462, 0.043);
const vec3 SILVER = vec3(0.60, 0.61, 0.63);
const vec3 COPPER = vec3(0.48, 0.17, 0.035);

float pix;     // cloth units to a pixel
float unit;    // cloth units to a motif's unit
float lines;   // how many lines a panel of text holds
bool letters;  // whether this pass reads the words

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
  return length(pa - ba * clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0)) - r;
}
float ell(vec2 p, vec2 r) {
  return (length(p / r) - 1.0) * min(r.x, r.y);
}
mat2 rot(float a) {
  return mat2(cos(a), -sin(a), sin(a), cos(a));
}

// ── letters ──────────────────────────────────────────────────────────

float lod(float h) {
  return max(0.0, log2(rowpx * pix / (h * unit)));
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
  float along = mod(q.x / h + begun, widths[row]);
  return textureLod(atlas, vec2(along * ROW_SPAN, (float(row) + 0.5 - y) / ROWS), lod(h)).r;
}
int prayer(float h) {
  return h < 0.34 ? 0 : (h < 0.67 ? 11 : 12);
}

// ── motifs ───────────────────────────────────────────────────────────
// Each is drawn in a panel 0.85 wide and 1.3 tall about the origin, and
// gives s: the distances to its white, linen and third thread, and its letters.

// The cross on Golgotha, with the spear, the reed and Adam's skull.
void golgotha(vec2 m, float seed, inout vec4 s) {
  float red = box(m - vec2(0.0, 0.05), vec2(0.022, 0.42));
  red = min(red, box(m - vec2(0.0, 0.37), vec2(0.07, 0.018)));
  red = min(red, box(m - vec2(0.0, 0.24), vec2(0.2, 0.022)));
  red = min(red, seg(m, vec2(-0.085, -0.09), vec2(0.085, -0.15), 0.02));
  red = min(red, box(m - vec2(0.0, -0.40), vec2(0.10, 0.03)));
  red = min(red, box(m - vec2(0.0, -0.46), vec2(0.17, 0.03)));
  if (seed < 0.6) red = min(red, box(m - vec2(0.0, -0.52), vec2(0.24, 0.03)));

  float skull = min(length(m - vec2(0.0, -0.455)) - 0.04, box(m - vec2(0.0, -0.495), vec2(0.022, 0.018)));
  skull = max(skull, -(length(vec2(abs(m.x) - 0.016, m.y + 0.455)) - 0.011));

  float gold = seg(m, vec2(-0.13, -0.36), vec2(-0.27, 0.16), 0.006);
  gold = min(gold, seg(m, vec2(-0.272, 0.165), vec2(-0.284, 0.21), 0.013));
  gold = min(gold, seg(m, vec2(0.13, -0.36), vec2(0.27, 0.16), 0.006));
  gold = min(gold, box(m - vec2(0.276, 0.185), vec2(0.02)));
  if (seed > 0.45) {
    gold = min(gold, length(vec2(abs(m.x) - 0.215, m.y - 0.24)) - 0.026);
    gold = min(gold, length(m - vec2(0.0, 0.485)) - 0.026);
  }
  s.xyz = vec3(red, skull, gold);

  if (!letters) return;
  float ink = max(word(1, m - vec2(-0.3, 0.37), 0.085), word(2, m - vec2(0.3, 0.37), 0.085));
  ink = max(ink, max(word(3, m - vec2(-0.11, 0.07), 0.075), word(4, m - vec2(0.11, 0.07), 0.075)));
  ink = max(ink, max(word(5, m - vec2(-0.2, 0.565), 0.075), word(6, m - vec2(0.21, 0.565), 0.075)));
  ink = max(ink, max(word(7, m - vec2(-0.33, -0.5), 0.07), word(8, m - vec2(0.33, -0.5), 0.07)));
  ink = max(ink, max(word(9, m - vec2(-0.345, 0.13), 0.07), word(10, m - vec2(0.345, 0.13), 0.07)));
  s.w = ink;
}

// The flowering cross: vines grow from its foot.
void krin(vec2 m, float seed, inout vec4 s) {
  float red = box(m - vec2(0.0, 0.1), vec2(0.024, 0.42));
  red = min(red, box(m - vec2(0.0, 0.40), vec2(0.07, 0.018)));
  red = min(red, box(m - vec2(0.0, 0.27), vec2(0.19, 0.022)));
  red = min(red, seg(m, vec2(-0.085, -0.04), vec2(0.085, -0.10), 0.02));
  vec2 a = vec2(abs(m.x), m.y);
  float vine = max(abs(length(a - vec2(0.17, -0.32)) - 0.17) - 0.011, a.y + 0.32);
  vine = min(vine, max(abs(length(a - vec2(0.255, -0.32)) - 0.085) - 0.011, -(a.y + 0.32)));
  float gold = ell(rot(0.5) * (a - vec2(0.17, -0.26)), vec2(0.028, 0.06));
  gold = min(gold, ell(rot(-0.8) * (a - vec2(0.37, -0.42)), vec2(0.022, 0.05)));
  gold = min(gold, ell(rot(0.9) * (a - vec2(0.09, -0.52)), vec2(0.02, 0.045)));
  gold = min(gold, length(a - vec2(0.21, 0.27)) - 0.03);
  gold = min(gold, length(m - vec2(0.0, 0.545)) - 0.03);
  if (seed > 0.5) vine = min(vine, length(a - vec2(0.3, 0.5)) - 0.02);
  s.xyz = vec3(red, vine, gold);
}

// A six-winged seraph.
void seraph(vec2 m, float seed, inout vec4 s) {
  vec2 p = vec2(abs(m.x), m.y);
  float spread = mix(0.15, 0.42, seed);
  float red = ell(rot(spread) * (p - vec2(0.06, 0.25)), vec2(0.065, 0.2));
  red = min(red, ell(rot(-0.2) * (p - vec2(0.21, 0.04)), vec2(0.19, 0.07)));
  red = min(red, ell(rot(-spread) * (p - vec2(0.06, -0.24)), vec2(0.065, 0.21)));
  float face = length(m - vec2(0.0, 0.03));
  red = max(red, 0.082 - face);
  float bone = face - 0.065;
  bone = max(bone, -(length(vec2(p.x - 0.024, m.y - 0.045)) - 0.009));
  bone = max(bone, -box(m, vec2(0.016, 0.004)));
  s.xyz = vec3(red, bone, abs(face - 0.1) - 0.007);
}

// The cross in a ring, with ІС ХС НИ КА in its quarters.
void nika(vec2 m, float seed, inout vec4 s) {
  float ring = abs(length(m) - 0.33) - 0.012;
  float red = min(box(m, vec2(0.03, 0.24)), box(m, vec2(0.24, 0.03)));
  vec2 a = abs(m);
  a = a.x > a.y ? a : a.yx;
  if (seed < 0.5) red = min(red, box(a - vec2(0.22, 0.0), vec2(0.022, 0.075)));
  else red = min(red, length(a - vec2(0.245, 0.0)) - 0.05);
  vec2 q = abs(m) - vec2(0.31, 0.5);
  s.y = min(box(q, vec2(0.008, 0.045)), box(q, vec2(0.045, 0.008)));
  if (seed < 0.5) s.x = min(red, ring);
  else { s.x = red; s.z = ring; }
  if (!letters) return;
  float ink = max(word(1, m - vec2(-0.13, 0.13), 0.085), word(2, m - vec2(0.13, 0.13), 0.085));
  s.w = max(ink, max(word(3, m - vec2(-0.13, -0.13), 0.085), word(4, m - vec2(0.13, -0.13), 0.085)));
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
  s.y = min(skull, bones);
  s.x = min(box(m - vec2(0.0, 0.47), vec2(0.018, 0.13)), box(m - vec2(0.0, 0.5), vec2(0.075, 0.018)));
  if (letters) s.w = max(word(7, m - vec2(-0.28, 0.45), 0.075), word(8, m - vec2(0.28, 0.45), 0.075));
}

// The instruments of the Passion: the ladder, the hammer, the pincers and
// the three nails.
void passion(vec2 m, float seed, inout vec4 s) {
  vec2 q = rot(-0.3) * (m - vec2(0.05, 0.02));
  float ladder = box(vec2(abs(q.x) - 0.07, q.y), vec2(0.009, 0.5));
  ladder = min(ladder, max(box(vec2(q.x, mod(q.y + 0.06, 0.12) - 0.06), vec2(0.07, 0.007)), abs(q.y) - 0.5));
  float red = seg(m, vec2(-0.33, 0.05), vec2(-0.27, 0.45), 0.012);
  red = min(red, box(rot(-0.15) * (m - vec2(-0.265, 0.48)), vec2(0.075, 0.03)));
  red = min(red, seg(m, vec2(0.28, -0.38), vec2(0.22, -0.6), 0.011));
  red = min(red, seg(m, vec2(0.28, -0.38), vec2(0.34, -0.6), 0.011));
  float jaws = abs(length(m - vec2(0.28, -0.31)) - 0.055) - 0.012;
  red = min(red, max(jaws, -box(m - vec2(0.28, -0.25), vec2(0.014, 0.03))));
  vec2 n = vec2(mod(m.x + 0.305, 0.07) - 0.035, m.y);
  float nails = min(seg(n, vec2(0.0, -0.36), vec2(0.0, -0.58), 0.006), box(n - vec2(0.0, -0.35), vec2(0.022, 0.009)));
  nails = max(nails, abs(m.x + 0.27) - 0.105);
  s.xyz = vec3(red, ladder, nails);
}

// The crown of thorns about the three nails.
void crown(vec2 m, float seed, inout vec4 s) {
  float angle = atan(m.y, m.x), r = length(m);
  float twist = 0.022 * sin(9.0 * angle);
  float red = (abs(r - 0.27 - twist) - 0.013) * 0.7;
  float bone = (abs(r - 0.27 + twist) - 0.013) * 0.7;
  float a = mod(angle + 3.14159265, 0.4488) - 0.2244;
  red = min(red, seg(r * vec2(cos(a), sin(a)), vec2(0.29, 0.0), vec2(0.37, 0.025), 0.005));
  vec2 q = vec2(abs(m.x), m.y);
  float gold = seg(m, vec2(0.0, -0.17), vec2(0.0, 0.15), 0.008);
  gold = min(gold, seg(q, vec2(0.0, -0.17), vec2(0.11, 0.12), 0.008));
  gold = min(gold, min(length(m - vec2(0.0, 0.16)) - 0.02, length(q - vec2(0.115, 0.13)) - 0.02));
  s.xyz = vec3(red, bone, gold);
}

// The eight-pointed star.
void star(vec2 m, float seed, inout vec4 s) {
  float a = box(m, vec2(0.25)), b = box(rot(0.7853982) * m, vec2(0.25));
  s.x = min(abs(a), abs(b)) - 0.011;
  s.z = abs(length(m) - 0.13) - 0.008;
  s.y = min(box(m, vec2(0.016, 0.085)), box(m, vec2(0.085, 0.016)));
  if (seed > 0.5) {
    vec2 p = abs(m);
    p = p.x > p.y ? p : p.yx;
    s.y = min(s.y, length(p - vec2(0.3, 0.0)) - 0.016);
    s.y = min(s.y, length(abs(m) - vec2(0.2)) - 0.012);
  }
}

// A panel of prayer.
void psalm(vec2 m, float seed, inout vec4 s) {
  const float PITCH = 0.16, TALL = 0.115;
  float rule = 0.5 * lines * PITCH + 0.03;
  s.z = box(vec2(m.x, abs(m.y) - rule), vec2(0.38, 0.004));
  s.x = length(vec2(abs(m.x) - 0.38, abs(m.y) - rule)) - 0.014;
  if (!letters || abs(m.x) > 0.385) return;
  float y = m.y / PITCH + 0.5 * lines;
  float i = floor(y);
  if (i < 0.0 || i >= lines) return;
  vec2 q = vec2(m.x + 0.385, (fract(y) - 0.5) * PITCH);
  s.w = line(prayer(seed), q, TALL, (lines - 1.0 - i) * (0.77 / TALL) + floor(seed * 40.0));
}

// A field of small crosses.
void field(vec2 m, float seed, inout vec4 s) {
  if (seed < 0.5) {
    vec2 q = mod(m + 0.1, 0.2) - 0.1;
    vec2 i = floor((m + 0.1) / 0.2);
    if (abs(i.x) > 1.5 || abs(i.y) > 2.5) return;
    if (mod(i.x + i.y, 2.0) < 0.5) s.x = min(box(q, vec2(0.011, 0.06)), box(q, vec2(0.06, 0.011)));
    else s.y = abs(q.x) + abs(q.y) - 0.03;
    return;
  }
  // A lattice with a cross in every lozenge.
  const float CELL = 0.27;
  vec2 d = vec2(m.x + m.y * 0.667, m.x - m.y * 0.667);
  vec2 q = mod(d + 0.5 * CELL, CELL) - 0.5 * CELL;
  vec2 c = mod(d, CELL) - 0.5 * CELL;
  vec2 o = vec2((c.x + c.y) * 0.5, (c.x - c.y) * 0.75);
  float within = box(m, vec2(0.395, 0.625));
  s.y = max((min(abs(q.x), abs(q.y)) - 0.004) * 0.8, within);
  s.x = max(min(box(o, vec2(0.009, 0.04)), box(o, vec2(0.04, 0.009))), within);
}

void motif(int kind, vec2 m, float seed, inout vec4 s) {
  if (kind == 0) golgotha(m, seed, s);
  else if (kind == 1) krin(m, seed, s);
  else if (kind == 2) seraph(m, seed, s);
  else if (kind == 3) nika(m, seed, s);
  else if (kind == 4) adam(m, seed, s);
  else if (kind == 5) passion(m, seed, s);
  else if (kind == 6) crown(m, seed, s);
  else if (kind == 7) star(m, seed, s);
  else if (kind == 8) psalm(m, seed, s);
  else field(m, seed, s);
}

// ── the embroidery ───────────────────────────────────────────────────
// Everything sewn at c: the distances to the white thread, the linen thread
// and the third thread, and the letters. lay says which way a panel's silk
// is laid, metal whether its third thread is metal.

vec4 sew(vec2 c, float reveal, out float lay, out float metal) {
  vec4 s = vec4(1e3, 1e3, 1e3, 0.0);
  vec2 id = floor(c / PANEL);
  vec2 m = (fract(c / PANEL) - 0.5) * PANEL;

  // A panel is whole, or two halves, or four quarters.
  float cut = hash(id * 0.71 + 11.3 + float(part) * 3.7);
  vec2 q = m, sid = id * 4.0, reach = vec2(0.425, 0.66);
  float k = 1.0;
  bool wide = false;
  if (cut < 0.2) {
    vec2 side = vec2(m.x < 0.0 ? -1.0 : 1.0, m.y < 0.0 ? -1.0 : 1.0);
    q = (m - side * vec2(0.2125, 0.33)) * 2.0;
    k = 2.0;
    sid += side + 0.37;
  } else if (cut < 0.42) {
    float side = m.y < 0.0 ? -1.0 : 1.0;
    q = m - vec2(0.0, side * 0.33);
    wide = true;
    reach = vec2(0.425, 0.33);
    sid += vec2(0.5, side) + 0.11;
  }

  // It is sewn, stays a while, is unpicked and sewn with something else.
  float age = time / 44.0 + hash(sid * 1.7 + 3.1);
  float life = fract(age);
  float grown = min(smoothstep(0.0, 0.14, life) * (1.0 - smoothstep(0.9, 1.0, life)), reveal);
  vec2 key = sid + floor(age) * vec2(3.1, 7.7) + float(part) * vec2(17.0, 5.0);
  float pick = hash(key), seed = hash(key * 1.31 + 5.5);
  lay = hash(key * 0.77 + 9.1);
  // One panel in seven has its small third thread in metal: 1 gold, 2
  // silver, 3 copper. In the others it is plain linen.
  float rare = hash(key * 2.3 + 1.7);
  metal = rare < 0.14 ? 1.0 + floor(rare / 0.14 * 3.0) : 0.0;

  // Stitches go in from the hem up, a few out of turn.
  float turn = 0.6 * (0.5 + 0.5 * q.y / reach.y) + 0.4 * hash(floor(c * 110.0));
  if (max(abs(q.x) - reach.x, abs(q.y) - reach.y) < -0.02 && grown > turn * 0.998 + 0.001) {
    int kind;
    float f = 1.0;
    lines = 7.0;
    if (wide) {
      lines = 3.0;
      if (pick < 0.22) { kind = 3; f = 0.85; }
      else if (pick < 0.42) { kind = 7; f = 0.8; }
      else if (pick < 0.6) { kind = 6; f = 0.78; }
      else if (pick < 0.75) { kind = 2; f = 0.62; }
      else kind = 8;
    } else {
      kind = pick < 0.16 ? 0 : pick < 0.28 ? 1 : pick < 0.40 ? 2 : pick < 0.50 ? 3 : pick < 0.58 ? 4
           : pick < 0.68 ? 5 : pick < 0.76 ? 6 : pick < 0.84 ? 7 : pick < 0.92 ? 8 : 9;
      if (k > 1.0 && kind == 8) kind = 9;
    }
    unit = f / k;
    vec4 g = vec4(1e3, 1e3, 1e3, 0.0);
    motif(kind, q / f, seed, g);
    g.xyz *= unit;
    // Now and then the red and the white change places.
    if (kind != 0 && kind != 4 && kind != 8 && hash(key + 2.2) < 0.2) g.xy = g.yx;
    s = g;
  }

  // Frames: one round every panel, another round each half or quarter.
  s.x = min(s.x, abs(box(m, vec2(0.425, 0.66))) - 0.005);
  if (k > 1.0 || wide) s.x = min(s.x, (abs(box(q, reach - 0.03 * k)) - 0.004 * k) / k);

  // Between the columns runs a border, a different one for each panel.
  if (abs(m.y) < 0.655) {
    float x = m.x > 0.0 ? m.x - 0.5 : m.x + 0.5;
    float style = hash(vec2(floor(c.x / PANEL.x + 0.5), id.y) * 1.9 + 4.4);
    if (style < 0.28) {
      float y = mod(c.y, 0.12) - 0.06;
      s.x = min(s.x, abs(x) + abs(y) - 0.034);
      s.y = min(s.y, length(vec2(x, abs(y) - 0.06)) - 0.011);
    } else if (style < 0.48) {
      float wave = 0.03 * sin(c.y * 52.0);
      s.x = min(s.x, (abs(x - wave) - 0.009) * 0.6);
      s.y = min(s.y, (abs(x + wave) - 0.009) * 0.6);
    } else if (style < 0.68) {
      float y = mod(c.y, 0.14) - 0.07;
      s.x = min(s.x, min(box(vec2(x, y), vec2(0.008, 0.04)), box(vec2(x, y), vec2(0.03, 0.008))));
      s.y = min(s.y, abs(abs(x) - 0.056) - 0.003);
    } else if (style < 0.85) {
      float zig = (abs(fract(c.y / 0.1) - 0.5) - 0.25) * 0.16;
      s.x = min(s.x, (abs(x - zig) - 0.008) * 0.6);
      s.y = min(s.y, length(vec2(abs(x) - 0.045, mod(c.y, 0.1) - 0.05)) - 0.008);
    } else {
      s.y = min(s.y, abs(x) - 0.004);
      s.y = min(s.y, length(vec2(x, mod(c.y, 0.08) - 0.04)) - 0.014);
    }
  }

  // Between the rows runs a prayer, or a wave.
  float y = m.y > 0.0 ? m.y - 0.75 : m.y + 0.75;
  s.y = min(s.y, abs(abs(y) - 0.066) - 0.003);
  if (abs(y) < 0.055) {
    float row = floor(c.y / PANEL.y + 0.5);
    float style = hash(vec2(row, 9.0));
    if (style < 0.72) {
      if (letters) {
        unit = 1.0;
        s.w = max(s.w, line(prayer(hash(vec2(row, 2.0))), vec2(c.x, y), 0.1, style * 90.0));
      }
    } else {
      s.x = min(s.x, (abs(y - 0.028 * sin(c.x * 40.0)) - 0.008) * 0.6);
      s.y = min(s.y, length(vec2(mod(c.x, 0.157) - 0.0785, y)) - 0.01);
    }
  }
  return s;
}

// ── the cloth ────────────────────────────────────────────────────────

// The three folds' phases, and how far the cloth stands out from them.
vec3 folds(vec2 p) {
  return vec3(7.0 * p.x + 1.1 * sin(0.9 * p.y + 0.07 * time) + 0.05 * time,
              13.0 * p.x + 1.7 * sin(1.3 * p.y - 0.05 * time + 2.0),
              29.0 * p.x + 2.3 * sin(0.7 * p.y + 0.03 * time) + 1.5 * p.y);
}
float drape(vec2 p) {
  vec3 f = folds(p);
  float deep = 0.7 + 0.3 * sin(1.7 * p.x + 0.6 * p.y + 0.02 * time);
  return deep * (0.075 * sin(f.x) + 0.03 * sin(f.y)) + 0.011 * sin(f.z);
}
// Where on the cloth the eye looks: cloth is measured along its surface, so
// more of it is seen on a slope than on a crest.
vec2 cloth(vec2 p) {
  vec3 f = folds(p);
  float taken = 0.0098 * sin(2.0 * f.x) + 0.0029 * sin(2.0 * f.y) + 0.0009 * sin(2.0 * f.z);
  return vec2(p.x + taken, p.y) * ZOOM + vec2(0.5 + 0.2 * sin(time * 0.017), time * 0.02);
}

// Thread laid side by side at an angle, so many to the unit, in stitches so
// many threads long. Gives how each thread tilts the surface and how much
// light it keeps; along is the way it runs.
vec3 laid(vec2 c, float angle, float count, float len, out vec2 along) {
  along = vec2(cos(angle), sin(angle));
  vec2 across = vec2(-along.y, along.x);
  float v = dot(c, across) * count;
  float row = floor(v);
  float f = fract(v) - 0.5;
  float g = fract(dot(c, along) * count / len + hash(vec2(row, 3.0)) * 9.0) - 0.5;
  float seen = clamp(1.7 - count * pix * 3.0, 0.0, 1.0);
  float kept = (0.6 + 0.4 * smoothstep(0.5, 0.38, abs(g))) * (0.88 + 0.24 * hash(vec2(row, 7.0))) * (1.0 - 1.2 * f * f);
  return vec3((across * f * 1.5 + along * g * 0.55) * seen, mix(0.85, kept, seen));
}

float dome(float d, float w) {
  float r = clamp(-d / w, 0.0, 1.0);
  return r * (2.0 - r);
}

void main() {
  vec2 p = (gl_FragCoord.xy - 0.5 * size) / size.y;
  pix = ZOOM / size.y;

  // How the cloth hangs here.
  float stood = drape(p);
  const float E = 0.003;
  vec2 fall = vec2(drape(p + vec2(E, 0.0)) - stood, drape(p + vec2(0.0, E)) - stood) / E;
  vec2 c = cloth(p);

  // The candle.
  float flame = 0.86 + 0.08 * sin(time * 2.3) + 0.04 * sin(time * 7.1 + 1.3) + 0.02 * sin(time * 13.7);
  vec3 candle = vec3(-0.55 + 0.02 * sin(time * 1.3), 0.42 + 0.02 * sin(time * 1.7), 0.5);
  vec3 P = vec3(p, stood);
  vec3 reachL = candle - P;
  float away = dot(reachL, reachL);
  vec3 L = reachL * inversesqrt(away);
  vec2 toward = L.xy / max(length(L.xy), 1e-3);
  float rise = L.z / max(length(L.xy), 1e-3);

  // What is sewn here, and what is sewn a little toward the candle, which
  // shades this.
  float reveal = clamp(arrival * 3.2 - length(p) * 1.3, 0.0, 1.0);
  float lay, metal, unused;
  letters = true;
  vec4 s = sew(c, reveal, lay, metal);
  letters = false;
  vec4 t = sew(c + toward * 0.008, reveal, unused, unused);

  float aa = pix;
  float cr = smoothstep(aa, -aa, s.x);
  float cg = smoothstep(aa, -aa, s.z);
  float cb = smoothstep(aa, -aa, s.y);
  float ci = smoothstep(0.3, 0.6, s.w);
  float raised = max(max(cr, cg), max(cb, ci));

  // The ground: black wool in a twill.
  vec2 w = c * 96.0;
  vec2 wi = floor(w), wf = fract(w) - 0.5;
  bool warp = mod(wi.x + wi.y, 4.0) < 2.0;
  float seen = clamp(1.7 - 96.0 * pix * 3.0, 0.0, 1.0);
  vec2 tilt = (warp ? vec2(wf.x, 0.0) : vec2(0.0, wf.y)) * 1.2 * seen;
  vec2 along = warp ? vec2(0.0, 1.0) : vec2(1.0, 0.0);
  float under = warp ? abs(wf.y) : abs(wf.x);
  float nap = 0.7 + 0.6 * noise(c * vec2(240.0, 80.0));
  vec3 albedo = WOOL * nap * (1.0 - 0.5 * seen * smoothstep(0.3, 0.5, under));
  vec3 glint = vec3(0.6, 0.6, 0.65);
  float gloss = 0.04, tight = 5.0, fuzz = 1.0, height = 0.0;

  // Silk laid over it.
  vec2 way;
  vec3 th;
  float a = lay < 0.5 ? 0.785 : -0.785;
  th = laid(c, a, 150.0, 7.0, way);
  albedo = mix(albedo, WHITE * th.z, cr);
  tilt = mix(tilt, th.xy, cr);
  glint = mix(glint, vec3(1.0), cr);
  gloss = mix(gloss, 0.5, cr);
  tight = mix(tight, 36.0, cr);
  fuzz = mix(fuzz, 0.2, cr);
  height = mix(height, 0.003 + 0.004 * dome(s.x, 0.02), cr);
  if (cr > 0.5) along = way;

  th = laid(c, 1.25, 190.0, 2.5, way);
  float is = step(0.5, metal);
  vec3 ore = metal < 1.5 ? GOLD : (metal < 2.5 ? SILVER : COPPER);
  albedo = mix(albedo, mix(LINEN, ore * 0.55, is) * th.z, cg);
  tilt = mix(tilt, th.xy, cg);
  glint = mix(glint, mix(vec3(1.0), ore * 1.6, is), cg);
  gloss = mix(gloss, mix(0.3, 1.7, is), cg);
  tight = mix(tight, mix(36.0, 70.0, is), cg);
  fuzz = mix(fuzz, 0.2 - 0.2 * is, cg);
  height = mix(height, 0.0045 + 0.003 * dome(s.z, 0.0035), cg);
  if (cg > 0.5) along = way;

  th = laid(c, -a, 150.0, 7.0, way);
  albedo = mix(albedo, LINEN * th.z, cb);
  tilt = mix(tilt, th.xy, cb);
  glint = mix(glint, vec3(1.0), cb);
  gloss = mix(gloss, 0.4, cb);
  tight = mix(tight, 36.0, cb);
  fuzz = mix(fuzz, 0.2, cb);
  height = mix(height, 0.003 + 0.004 * dome(s.y, 0.02), cb);
  if (cb > 0.5) along = way;

  th = laid(c, 0.35, 170.0, 4.0, way);
  albedo = mix(albedo, WHITE * th.z, ci);
  tilt = mix(tilt, th.xy, ci);
  glint = mix(glint, vec3(1.0), ci);
  gloss = mix(gloss, 0.4, ci);
  tight = mix(tight, 36.0, ci);
  fuzz = mix(fuzz, 0.2, ci);
  height = mix(height, 0.0035, ci);
  if (ci > 0.5) along = way;

  // The surface: folds, the relief of the embroidery, and each thread.
  vec2 relief = vec2(dFdx(height), dFdy(height)) / pix * 1.6;
  vec2 grade = fall + relief - tilt;
  vec3 N = normalize(vec3(-grade, 1.0));
  vec3 T = normalize(vec3(along, dot(along, grade)));

  // Shadow: of the folds on each other, and of the embroidery on the wool.
  float lit = 1.0;
  for (int i = 1; i <= 6; i++) {
    float d = 0.022 * float(i) * (1.0 + 0.25 * float(i));
    lit = min(lit, 1.0 - smoothstep(0.0, 0.035, drape(p + toward * d) - stood - rise * d));
  }
  lit = 0.1 + 0.9 * lit;
  float shade = (1.0 - raised) * (1.0 - smoothstep(-0.002, 0.004, min(min(t.x, t.y), t.z)));
  lit *= 1.0 - 0.6 * shade;
  float open = clamp(0.78 + stood * 3.5, 0.35, 1.1);
  open *= mix(1.0, 0.6 + 0.4 * smoothstep(0.0, 0.012, min(min(s.x, s.y), s.z)), 1.0 - raised);

  // Light.
  vec3 H = normalize(L + vec3(0.0, 0.0, 1.0));
  float facing = dot(N, L);
  float wrap = clamp((facing + 0.3) / 1.3, 0.0, 1.0);
  vec3 warm = vec3(1.0, 0.93, 0.84) * flame * 3.2 / (1.0 + 2.4 * away);
  float th2 = dot(T, H);
  float shine = pow(max(1.0 - th2 * th2, 0.0), tight) * smoothstep(-0.1, 0.3, facing);
  float rim = pow(1.0 - clamp(N.z, 0.0, 1.0), 2.0);
  vec3 L2 = normalize(vec3(0.8, -0.45, 0.7) - P);
  vec3 cool = vec3(0.22, 0.27, 0.4) * 0.3 * clamp(0.5 + 0.5 * dot(N, L2), 0.0, 1.0);
  vec3 dusk = vec3(0.05, 0.045, 0.05);

  vec3 seenAs = albedo * (warm * wrap * lit + (cool + dusk) * open)
              + glint * gloss * shine * warm * lit
              + (albedo + 0.012) * fuzz * rim * (warm * lit + cool) * 1.5;

  vec2 v = gl_FragCoord.xy / size - 0.5;
  seenAs *= 1.05 - 0.9 * dot(v, v);
  seenAs = seenAs / (1.0 + seenAs);
  seenAs = pow(seenAs, vec3(0.4545));
  seenAs += (hash(gl_FragCoord.xy + fract(time)) - 0.5) / 255.0;
  colour = vec4(seenAs, 1.0);
}`;

function startDemo() {
  const canvas = document.getElementById('fx');
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false });
  if (!gl) return () => {};

  const compile = (type, source) => {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      console.error(gl.getShaderInfoLog(shader));
      return null;
    }
    return shader;
  };
  const vertex = compile(gl.VERTEX_SHADER, VERTEX);
  const fragment = compile(gl.FRAGMENT_SHADER, FRAGMENT);
  if (!vertex || !fragment) return () => {};
  const program = gl.createProgram();
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.error(gl.getProgramInfoLog(program));
    return () => {};
  }
  gl.useProgram(program);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const corner = gl.getAttribLocation(program, 'corner');
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);

  const uniform = (name) => gl.getUniformLocation(program, name);
  const at = {
    size: uniform('size'),
    time: uniform('time'),
    part: uniform('part'),
    arrival: uniform('arrival'),
    widths: uniform('widths'),
  };

  // The words are written with the page's Church Slavonic face onto a
  // canvas, one to a row, and the shader reads them from there.
  const atlasWidth = Math.min(4096, gl.getParameter(gl.MAX_TEXTURE_SIZE));
  const atlasRow = atlasWidth / ATLAS_SPAN;
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.uniform1i(uniform('atlas'), 0);
  gl.uniform1f(uniform('rowpx'), atlasRow);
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
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, page);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.uniform1fv(at.widths, new Float32Array(widths));
  };
  write();

  // The cloth is drawn at the screen's own resolution, up to a budget of
  // pixels, and at less if the frames come slowly.
  const PIXELS = 2.5e6;
  let quality = 1;
  let part = 0;
  let arrived = -10;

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
      gl.viewport(0, 0, width, height);
    }
  };

  const draw = (now) => {
    fit();
    const seconds = now / 1000;
    gl.uniform2f(at.size, canvas.width, canvas.height);
    gl.uniform1f(at.time, seconds);
    gl.uniform1i(at.part, part);
    gl.uniform1f(at.arrival, Math.min(1, (seconds - arrived) / 2.4));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  const face = `${Math.round(atlasRow * 0.72)}px Monomakh`;
  if (still) {
    const once = () => draw(7000);
    window.addEventListener('resize', once);
    document.fonts.load(face).then(() => {
      write();
      once();
    });
    once();
    return (index) => {
      part = index;
      once();
    };
  }

  document.fonts.load(face).then(write);
  let last = 0;
  let pace = 16;
  let counted = 0;
  const frame = (now) => {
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
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);

  return (index) => {
    part = index;
    arrived = performance.now() / 1000;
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
    return { context, out, strike };
  };

  button.addEventListener('click', () => {
    const on = button.getAttribute('aria-pressed') !== 'true';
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
}

// ═══════════════════════════════════════════════════════════════════════

onFirstOpen.grift = startRepl;
onFirstOpen.ruthenian = startRuthenian;
onFirstOpen.ratatui = () => {
  const terminal = document.getElementById('tui');
  terminal.src = terminal.dataset.src;
};

const setPart = startDemo();
startTabs(setPart);
startIson();

// The old site kept itself in a service worker's cache. This one does not
// need one, so the old worker and its caches go.
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.getRegistrations().then((all) => all.forEach((one) => one.unregister()));
  if ('caches' in window) caches.keys().then((keys) => keys.forEach((key) => caches.delete(key)));
}
