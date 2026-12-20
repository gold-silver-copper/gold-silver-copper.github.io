// grift.rs: the tabs, the embroidered cloth behind them, and the
// two interpreters (grift, Ruthenian) the tabs talk to.

const TABS = ['home', 'grift', 'ruthenian', 'linguistics', 'ratatui'];
const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ═══════════════════════════════════════════════════════════════════════
// The cloth: one fragment shader that embroiders an endless great-schema
// robe. The cloth is cut into panels; each panel is sewn with a motif chosen
// by hashing where it is and how many times it has been unpicked, so the
// cloth never repeats. It hangs in folds, by candlelight.
// ═══════════════════════════════════════════════════════════════════════

// What is embroidered in letters. The first is the Trisagion, which runs
// along the bands between panels; the rest stand around the crosses.
const SEWN_WORDS = [
  'СВѦТЫЙ БОЖЕ ✠ СВѦТЫЙ КРѢПКІЙ ✠ СВѦТЫЙ БЕЗСМЕРТНЫЙ ✠ ПОМИЛУЙ НАСЪ ✠ ',
  'ІС', 'ХС', 'НИ', 'КА', 'ЦРЬ', 'СЛВЫ', 'МЛ', 'РБ', 'К', 'Т',
];
const ATLAS_WIDTH = 2048;
const ATLAS_ROW = 64;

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
uniform float widths[${SEWN_WORDS.length}];  // of each word, in row heights
out vec4 colour;

const float ROWS = ${SEWN_WORDS.length}.0;
const float ROW_SPAN = ${ATLAS_ROW}.0 / ${ATLAS_WIDTH}.0;
const vec2 PANEL = vec2(1.0, 1.5);

const vec3 WOOL = vec3(0.050, 0.042, 0.040);
const vec3 CINNABAR = vec3(0.769, 0.188, 0.157);
const vec3 BONE = vec3(0.910, 0.886, 0.824);
const vec3 GOLD = vec3(0.812, 0.710, 0.231);

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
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

// A word of the atlas, centred on q's origin, h tall.
float word(int row, vec2 q, float h) {
  vec2 uv = q / h;
  float w = widths[row];
  if (abs(uv.y) > 0.5 || abs(uv.x) > 0.5 * w) return 0.0;
  return textureLod(atlas, vec2((uv.x + 0.5 * w) * ROW_SPAN, (float(row) + 0.5 - uv.y) / ROWS), 0.0).r;
}

// The motifs. Each gives the distance to its red thread, the distance to its
// white thread, and its letters.

// The cross on Golgotha, with the spear, the reed and Adam's skull.
void golgotha(vec2 m, inout float red, inout float bone, inout float ink) {
  red = box(m - vec2(0.0, 0.05), vec2(0.022, 0.42));
  red = min(red, box(m - vec2(0.0, 0.37), vec2(0.07, 0.018)));
  red = min(red, box(m - vec2(0.0, 0.24), vec2(0.2, 0.022)));
  red = min(red, seg(m, vec2(-0.085, -0.09), vec2(0.085, -0.15), 0.02));
  red = min(red, box(m - vec2(0.0, -0.40), vec2(0.10, 0.03)));
  red = min(red, box(m - vec2(0.0, -0.46), vec2(0.17, 0.03)));
  red = min(red, box(m - vec2(0.0, -0.52), vec2(0.24, 0.03)));

  float skull = min(length(m - vec2(0.0, -0.455)) - 0.04, box(m - vec2(0.0, -0.495), vec2(0.022, 0.018)));
  skull = max(skull, -(length(vec2(abs(m.x) - 0.016, m.y + 0.455)) - 0.011));
  bone = skull;
  bone = min(bone, seg(m, vec2(-0.13, -0.36), vec2(-0.27, 0.16), 0.006));
  bone = min(bone, seg(m, vec2(-0.272, 0.165), vec2(-0.284, 0.21), 0.013));
  bone = min(bone, seg(m, vec2(0.13, -0.36), vec2(0.27, 0.16), 0.006));
  bone = min(bone, box(m - vec2(0.276, 0.185), vec2(0.02)));

  ink = max(word(1, m - vec2(-0.3, 0.37), 0.085), word(2, m - vec2(0.3, 0.37), 0.085));
  ink = max(ink, max(word(3, m - vec2(-0.11, 0.07), 0.075), word(4, m - vec2(0.11, 0.07), 0.075)));
  ink = max(ink, max(word(5, m - vec2(-0.2, 0.555), 0.075), word(6, m - vec2(0.21, 0.555), 0.075)));
  ink = max(ink, max(word(7, m - vec2(-0.33, -0.5), 0.07), word(8, m - vec2(0.33, -0.5), 0.07)));
  ink = max(ink, max(word(9, m - vec2(-0.345, 0.13), 0.07), word(10, m - vec2(0.345, 0.13), 0.07)));
}

// A six-winged seraph.
void seraph(vec2 m, inout float red, inout float bone, inout float ink) {
  vec2 p = vec2(abs(m.x), m.y);
  red = ell(rot(0.25) * (p - vec2(0.06, 0.25)), vec2(0.065, 0.2));
  red = min(red, ell(rot(-0.2) * (p - vec2(0.21, 0.04)), vec2(0.19, 0.07)));
  red = min(red, ell(rot(-0.25) * (p - vec2(0.06, -0.24)), vec2(0.065, 0.21)));
  float face = length(m - vec2(0.0, 0.03));
  bone = min(face - 0.065, abs(face - 0.097) - 0.006);
  // Eyes and a mouth, left unsewn.
  bone = max(bone, -(length(vec2(p.x - 0.024, m.y - 0.045)) - 0.009));
  bone = max(bone, -box(m - vec2(0.0, 0.0), vec2(0.016, 0.004)));
}

// The cross in a ring, with ІС ХС НИ КА in its quarters.
void nika(vec2 m, inout float red, inout float bone, inout float ink) {
  red = abs(length(m) - 0.33) - 0.012;
  red = min(red, min(box(m, vec2(0.03, 0.24)), box(m, vec2(0.24, 0.03))));
  vec2 a = abs(m);
  a = a.x > a.y ? a : a.yx;
  red = min(red, box(a - vec2(0.22, 0.0), vec2(0.022, 0.075)));
  vec2 q = abs(m) - vec2(0.31, 0.5);
  bone = min(box(q, vec2(0.008, 0.045)), box(q, vec2(0.045, 0.008)));
  ink = max(word(1, m - vec2(-0.13, 0.13), 0.085), word(2, m - vec2(0.13, 0.13), 0.085));
  ink = max(ink, max(word(3, m - vec2(-0.13, -0.13), 0.085), word(4, m - vec2(0.13, -0.13), 0.085)));
}

// The head of Adam over crossed bones, under a small cross.
void adam(vec2 m, inout float red, inout float bone, inout float ink) {
  float skull = min(length(m - vec2(0.0, 0.1)) - 0.17, box(m - vec2(0.0, -0.07), vec2(0.095, 0.075)));
  skull = max(skull, -(length(vec2(abs(m.x) - 0.07, m.y - 0.08)) - 0.048));
  skull = max(skull, -box(m - vec2(0.0, -0.01), vec2(0.018, 0.03)));
  skull = max(skull, -box(vec2(mod(m.x, 0.045) - 0.0225, m.y + 0.115), vec2(0.004, 0.03)));
  vec2 a = vec2(abs(m.x), m.y);
  float bones = min(seg(m, vec2(-0.27, -0.42), vec2(0.27, -0.2), 0.022), seg(m, vec2(0.27, -0.42), vec2(-0.27, -0.2), 0.022));
  bones = min(bones, min(length(a - vec2(0.27, -0.42)) - 0.036, length(a - vec2(0.27, -0.2)) - 0.036));
  bone = min(skull, bones);
  red = min(box(m - vec2(0.0, 0.47), vec2(0.018, 0.13)), box(m - vec2(0.0, 0.5), vec2(0.075, 0.018)));
  ink = max(word(7, m - vec2(-0.28, 0.45), 0.075), word(8, m - vec2(0.28, 0.45), 0.075));
}

// A field of small crosses and lozenges.
void field(vec2 m, inout float red, inout float bone, inout float ink) {
  vec2 q = mod(m + 0.1, 0.2) - 0.1;
  vec2 i = floor((m + 0.1) / 0.2);
  if (abs(i.x) > 1.5 || abs(i.y) > 2.5) return;
  if (mod(i.x + i.y, 2.0) < 0.5) red = min(box(q, vec2(0.011, 0.06)), box(q, vec2(0.06, 0.011)));
  else bone = abs(q.x) + abs(q.y) - 0.03;
}

// How the cloth hangs.
float fold(vec2 p) {
  return 0.55 * sin(p.x * 5.0 + 0.9 * sin(p.y * 1.3 + time * 0.11) + time * 0.07)
       + 0.30 * sin(p.x * 11.0 - p.y * 1.7 + 1.3 * sin(time * 0.05))
       + 0.15 * sin(p.x * 23.0 + p.y * 3.1 + time * 0.09);
}

float bayer(ivec2 p) {
  const int M[16] = int[16](0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5);
  return (float(M[(p.x & 3) + (p.y & 3) * 4]) + 0.5) / 16.0;
}

void main() {
  vec2 p = (gl_FragCoord.xy - 0.5 * size) / size.y;

  // The folds move the cloth a little and decide how the light falls on it.
  float hang = fold(p);
  float slope = (fold(p + vec2(0.003, 0.0)) - hang) / 0.003;
  float light = clamp(0.85 + 0.075 * slope, 0.3, 1.7);

  // The cloth is drawn slowly upward, so new panels keep coming.
  vec2 c = p * 2.3 + vec2(0.5 + 0.2 * sin(time * 0.017), time * 0.022) + vec2(0.014, 0.005) * hang;
  vec2 id = floor(c / PANEL);
  vec2 m = (fract(c / PANEL) - 0.5) * PANEL;

  // A panel is sewn, stays a while, is unpicked and sewn with something else.
  float age = time / 48.0 + hash(id * 1.7 + 3.1);
  float life = fract(age);
  float grown = smoothstep(0.0, 0.14, life) * (1.0 - smoothstep(0.9, 1.0, life));
  grown = min(grown, clamp(arrival * 3.2 - length(p) * 1.3, 0.0, 1.0));
  float pick = hash(id + floor(age) * vec2(3.1, 7.7) + float(part) * vec2(17.0, 5.0));

  float red = 1e3, bone = 1e3, ink = 0.0;
  if (pick < 0.34) golgotha(m, red, bone, ink);
  else if (pick < 0.52) seraph(m, red, bone, ink);
  else if (pick < 0.72) nika(m, red, bone, ink);
  else if (pick < 0.86) adam(m, red, bone, ink);
  else field(m, red, bone, ink);

  // Stitches go in from the hem up, a few out of turn.
  float turn = 0.6 * (m.y + 0.75) / 1.5 + 0.4 * hash(floor(c * 110.0));
  bool inside = max(abs(m.x) - 0.41, abs(m.y) - 0.645) < 0.0;
  if (!inside || grown <= turn * 0.998 + 0.001) {
    red = 1e3;
    bone = 1e3;
    ink = 0.0;
  }

  // Every panel is framed; chains of lozenges run between the columns.
  red = min(red, abs(box(m, vec2(0.425, 0.66))) - 0.005);
  if (abs(m.y) < 0.655) {
    float across = 0.5 - abs(m.x);
    float along = mod(c.y, 0.12) - 0.06;
    red = min(red, abs(across) + abs(along) - 0.034);
    bone = min(bone, length(vec2(across, abs(along) - 0.06)) - 0.011);
  }

  // The Trisagion runs between the rows.
  float band = m.y > 0.0 ? m.y - 0.75 : m.y + 0.75;
  bone = min(bone, abs(abs(band) - 0.066) - 0.003);
  if (abs(band) < 0.05) {
    float row = floor(c.y / PANEL.y + 0.5);
    float along = mod(c.x / 0.1 + hash(vec2(row, 9.0)) * widths[0], widths[0]);
    ink = max(ink, textureLod(atlas, vec2(along * ROW_SPAN, (0.5 - band / 0.1) / ROWS), 0.0).r);
  }

  // Black wool, then the threads, each laid in its own direction.
  vec3 thread = WOOL * (0.7 + 0.3 * sin((c.x + 2.0 * c.y) * 500.0));
  if (red < 0.0) thread = CINNABAR * (0.72 + 0.28 * sin((c.x + c.y) * 420.0));
  else if (red < 0.007) thread = GOLD * 0.8;
  if (bone < 0.0) thread = BONE * (0.75 + 0.25 * sin((c.x - c.y) * 420.0));
  if (ink > 0.5) thread = BONE * (0.8 + 0.2 * sin(c.y * 600.0));

  // One unsteady candle.
  vec2 v = gl_FragCoord.xy / size - 0.5;
  float candle = 0.80 + 0.10 * sin(time * 2.3) + 0.05 * sin(time * 7.1 + 1.3) + 0.03 * sin(time * 13.7);
  thread *= light * candle * (1.05 - 1.1 * dot(v, v));

  thread = floor(thread * 20.0 + bayer(ivec2(gl_FragCoord.xy))) / 20.0;
  colour = vec4(thread, 1.0);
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
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.uniform1i(uniform('atlas'), 0);
  const write = () => {
    const page = document.createElement('canvas');
    page.width = ATLAS_WIDTH;
    page.height = ATLAS_ROW * SEWN_WORDS.length;
    const pen = page.getContext('2d');
    pen.fillStyle = '#000';
    pen.fillRect(0, 0, page.width, page.height);
    pen.fillStyle = '#fff';
    pen.textBaseline = 'middle';
    const widths = SEWN_WORDS.map((text, row) => {
      let points = 46;
      pen.font = `${points}px Monomakh, serif`;
      const wide = pen.measureText(text).width;
      if (wide > ATLAS_WIDTH - 4) {
        points *= (ATLAS_WIDTH - 4) / wide;
        pen.font = `${points}px Monomakh, serif`;
      }
      pen.fillText(text, 0, (row + 0.5) * ATLAS_ROW);
      return Math.min(pen.measureText(text).width, ATLAS_WIDTH) / ATLAS_ROW;
    });
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, page);
    gl.uniform1fv(at.widths, new Float32Array(widths));
  };
  write();

  const SCALE = 2;
  let part = 0;
  let arrived = -10;

  const fit = () => {
    const width = Math.max(1, Math.floor(window.innerWidth / SCALE));
    const height = Math.max(1, Math.floor(window.innerHeight / SCALE));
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

  if (still) {
    const once = () => draw(7000);
    window.addEventListener('resize', once);
    document.fonts.load('46px Monomakh').then(() => {
      write();
      once();
    });
    once();
    return (index) => {
      part = index;
      once();
    };
  }

  document.fonts.load('46px Monomakh').then(write);
  const frame = (now) => {
    if (!document.hidden) draw(now);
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
