// grift.rs: the tabs, the demo behind them, the scroller under them, and the
// two interpreters (grift, Ruthenian) the tabs talk to.

const TABS = ['home', 'grift', 'ruthenian', 'linguistics', 'ratatui'];
const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ═══════════════════════════════════════════════════════════════════════
// The demo: one fragment shader, one part per tab, drawn at a third of the
// screen and dithered to the palette.
// ═══════════════════════════════════════════════════════════════════════

const VERTEX = `#version 300 es
in vec2 corner;
void main() { gl_Position = vec4(corner, 0.0, 1.0); }`;

const FRAGMENT = `#version 300 es
precision highp float;
uniform vec2 size;      // of the canvas, in its own pixels
uniform float time;     // seconds
uniform int part;       // the tab's part
uniform int before;     // the part it replaces
uniform float arrival;  // 0 as a part arrives, 1 once it has
uniform float bars;     // the copper bars' height from the top, in pixels
out vec4 colour;

const vec3 BLACK = vec3(0.020, 0.016, 0.016);
const vec3 OXBLOOD = vec3(0.345, 0.110, 0.094);
const vec3 CINNABAR = vec3(0.769, 0.188, 0.157);
const vec3 BONE = vec3(0.910, 0.886, 0.824);
const vec3 GOLD = vec3(0.812, 0.710, 0.231);
const vec3 SILVER = vec3(0.839, 0.816, 0.769);
const vec3 COPPER = vec3(0.722, 0.451, 0.200);

// Cross-stitch: the XOR texture folded into mirrored tiles, which makes
// nested lozenges.
float stitch(ivec2 p) {
  const int TILE = 12;
  ivec2 q = abs(((p % (2 * TILE)) + 2 * TILE) % (2 * TILE) - TILE);
  if ((q.x + q.y) % 6 == 0) return 1.0;
  if ((q.x ^ q.y) % 7 == 0) return 0.4;
  return 0.0;
}

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

// Each part gives (light, gold): how bright the thread is and how gilded.
vec2 tunnel(vec2 p) {
  float r = length(p) + 1e-4;
  float a = atan(p.y, p.x) / 3.14159265;
  vec2 uv = vec2(a * 36.0 + sin(time * 0.21) * 9.0, 7.0 / r + time * 5.0);
  float fog = smoothstep(0.03, 0.75, r);
  float candle = 0.78 + 0.14 * sin(time * 2.3) + 0.08 * sin(time * 7.1 + 1.3);
  return vec2(stitch(ivec2(floor(uv))) * fog * candle, 0.0);
}

vec2 rotozoom(vec2 p) {
  float a = time * 0.23;
  float zoom = 34.0 + 20.0 * sin(time * 0.37);
  vec2 q = mat2(cos(a), -sin(a), sin(a), cos(a)) * p * zoom + vec2(time * 3.0, 0.0);
  ivec2 i = ivec2(floor(q));
  int x = (i.x ^ i.y) & 31;
  float light = float(x) / 31.0;
  return vec2(light * light * 0.8, x == 0 ? 1.0 : 0.0);
}

vec2 ribbon(vec2 p) {
  // Embroidered bands that sway, each sliding the other way.
  float band = floor(p.y * 2.6 + 0.5);
  float inside = smoothstep(0.42, 0.36, abs(fract(p.y * 2.6 + 0.5) - 0.5));
  float way = mod(band, 2.0) * 2.0 - 1.0;
  vec2 q = vec2(p.x * 46.0 + way * time * 4.0 + sin(p.y * 5.0 + time) * 2.5, p.y * 46.0);
  float edge = smoothstep(0.40, 0.36, abs(abs(fract(p.y * 2.6 + 0.5) - 0.5) - 0.39) * 8.0);
  return vec2(max(stitch(ivec2(floor(q))) * inside * 0.85, edge * 0.5), 0.0);
}

vec2 moire(vec2 p) {
  // Two sets of rings that pass through each other, as two sounds do.
  vec2 a = 0.45 * vec2(sin(time * 0.31), cos(time * 0.23));
  vec2 b = 0.45 * vec2(cos(time * 0.19 + 2.0), sin(time * 0.29 + 1.0));
  float ra = step(0.5, fract(length(p - a) * 9.0 - time * 0.25));
  float rb = step(0.5, fract(length(p - b) * 9.0 - time * 0.25));
  float beat = abs(ra - rb);
  return vec2(beat * 0.5 + 0.06, beat * step(0.97, fract(length(p - a) * 4.5)));
}

vec2 stars(vec2 p) {
  float light = 0.0;
  for (int layer = 1; layer <= 3; layer++) {
    float depth = float(layer);
    vec2 q = p * (18.0 * depth) + vec2(time * (3.5 / depth), depth * 17.0);
    vec2 cell = floor(q);
    float star = step(0.985, hash(cell + depth));
    float twinkle = 0.6 + 0.4 * sin(time * 3.0 + hash(cell) * 40.0);
    light = max(light, star * twinkle / depth);
  }
  return vec2(light, step(0.9, light));
}

vec2 play(int which, vec2 p) {
  if (which == 0) return tunnel(p);
  if (which == 1) return rotozoom(p);
  if (which == 2) return ribbon(p);
  if (which == 3) return moire(p);
  return stars(p);
}

float bayer(ivec2 p) {
  const int M[16] = int[16](0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5);
  return (float(M[(p.x & 3) + (p.y & 3) * 4]) + 0.5) / 16.0;
}

void main() {
  ivec2 pixel = ivec2(gl_FragCoord.xy);
  vec2 p = (gl_FragCoord.xy - 0.5 * size) / size.y;

  // A part arrives as a venetian blind over the one before.
  vec2 lit = play(part, p);
  if (arrival < 1.0) {
    float slat = fract(gl_FragCoord.y / 12.0);
    if (slat > arrival) lit = play(before, p);
    lit.x += (1.0 - arrival) * 0.25;
  }

  // Dither the light to a handful of steps, then thread it with the palette.
  float light = clamp(lit.x * 0.9, 0.0, 1.0);
  light = floor(light * 5.0 + bayer(pixel)) / 5.0;
  vec3 thread = light < 0.5
    ? mix(BLACK, OXBLOOD, light * 2.0)
    : mix(OXBLOOD, CINNABAR, light * 2.0 - 1.0);
  if (light > 0.95) thread = mix(CINNABAR, BONE, 0.35);
  thread = mix(thread, GOLD * (0.4 + 0.6 * light), lit.y * 0.8);

  // Vignette, so the text in the middle sits on the dark.
  vec2 v = gl_FragCoord.xy / size - 0.5;
  thread *= 1.0 - 0.9 * dot(v, v);

  // Copper bars, in gold, silver and copper.
  float fromTop = size.y - gl_FragCoord.y;
  for (int i = 0; i < 3; i++) {
    float centre = bars + sin(time * 1.7 + float(i) * 0.85) * bars * 0.42;
    float d = abs(fromTop - centre) / 4.5;
    if (d < 1.0) {
      vec3 metal = i == 0 ? COPPER : (i == 1 ? SILVER : GOLD);
      float shine = 1.0 - d * d;
      shine = floor(shine * 4.0 + bayer(pixel)) / 4.0;
      thread = mix(BLACK, metal, shine);
    }
  }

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
    before: uniform('before'),
    arrival: uniform('arrival'),
    bars: uniform('bars'),
  };

  const SCALE = 3;
  let part = 0;
  let before = 0;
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
    // The bars ride behind the title, and scroll away with it.
    const logo = document.querySelector('.logo').getBoundingClientRect();
    gl.uniform2f(at.size, canvas.width, canvas.height);
    gl.uniform1f(at.time, seconds);
    gl.uniform1i(at.part, part);
    gl.uniform1i(at.before, before);
    gl.uniform1f(at.arrival, Math.min(1, (seconds - arrived) / 0.7));
    gl.uniform1f(at.bars, (logo.top + logo.height / 2) / SCALE);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  if (still) {
    const once = () => draw(20000);
    window.addEventListener('resize', once);
    window.addEventListener('scroll', once, { passive: true });
    once();
    return (index) => {
      before = part = index;
      once();
    };
  }

  const frame = (now) => {
    if (!document.hidden) draw(now);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);

  return (index) => {
    if (index === part) return;
    before = part;
    part = index;
    arrived = performance.now() / 1000;
  };
}

// ═══════════════════════════════════════════════════════════════════════
// The scroller: a line of text on a sine wave.
// ═══════════════════════════════════════════════════════════════════════

const SCROLLER =
  'grift.rs  ✠  gold · silver · copper  ✠  Господи Іисусе Христе, Сыне Божій, помилуй мя грѣшнаго  ✠  ' +
  'rust · lisp · terminals · slavic tongues  ✠  greets to ratatui · ratzilla · tachyonfx · kaikki · wiktionary · john shutt  ✠  ' +
  'no cookies, no trackers, no frameworks: a shader, a sine table and two interpreters  ✠  ';

function startScroller() {
  const canvas = document.getElementById('scroller');
  const pen = canvas.getContext('2d');
  const letters = [...SCROLLER];
  const INK = ['#e8e2d2', '#e8e2d2', '#cfb53b', '#b87333', '#c43028', '#b87333', '#cfb53b'];
  let widths = [];
  let total = 0;
  let scale = 1;

  const fit = () => {
    scale = window.devicePixelRatio || 1;
    const box = canvas.getBoundingClientRect();
    canvas.width = Math.round(box.width * scale);
    canvas.height = Math.round(box.height * scale);
    pen.font = `${28 * scale}px Monomakh, 'JetBrains Mono', serif`;
    pen.textBaseline = 'middle';
    widths = letters.map((letter) => pen.measureText(letter).width + 2 * scale);
    total = widths.reduce((sum, width) => sum + width, 0);
  };

  const draw = (now) => {
    const seconds = now / 1000;
    pen.clearRect(0, 0, canvas.width, canvas.height);
    if (total === 0) return;
    const middle = canvas.height * 0.58;
    const swing = still ? 0 : canvas.height * 0.16;
    let x = -((seconds * 90 * scale) % total);
    if (still) x = 12 * scale;
    for (let lap = 0; x < canvas.width && lap < 4; lap++) {
      for (let i = 0; i < letters.length && x < canvas.width; i++) {
        const width = widths[i];
        if (x + width > 0) {
          const phase = x / (70 * scale) + seconds * 2.6;
          const y = middle + Math.sin(phase) * swing;
          pen.fillStyle = '#050404';
          pen.fillText(letters[i], x + 2 * scale, y + 2 * scale);
          pen.fillStyle = letters[i] === '✠' ? '#c43028' : INK[Math.floor(phase * 0.5) & 7] || '#e8e2d2';
          pen.fillText(letters[i], x, y);
        }
        x += width;
      }
      if (still) break;
    }
  };

  fit();
  window.addEventListener('resize', fit);
  document.fonts.ready.then(fit);

  if (still) {
    document.fonts.ready.then(() => draw(0));
    window.addEventListener('resize', () => draw(0));
    return;
  }
  const frame = (now) => {
    if (!document.hidden) draw(now);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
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
startScroller();
startTabs(setPart);
startIson();

// The old site kept itself in a service worker's cache. This one does not
// need one, so the old worker and its caches go.
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.getRegistrations().then((all) => all.forEach((one) => one.unregister()));
  if ('caches' in window) caches.keys().then((keys) => keys.forEach((key) => caches.delete(key)));
}
