// grift.rs: tabs, interactive analav, executable Grift WASM REPL, and ison
// audio + sewing Foley. The embroidered cloth behind them is cloth.js.
// The Ruthenian tab is a site of its own, Slovnik, at ./ruthenian/.

import { startCloth } from './cloth.js?v=12';

const TABS = ['home', 'grift', 'linguistics', 'ratatui'];
const CLOTH = { home: 0, grift: 1, linguistics: 3, ratatui: 4 };
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const opened = new Set();
const onFirstOpen = {};

// ── Tabs (hash-routed, ViewTransition-enhanced, zero forced reflow) ────
function startTabs(setPart) {
  const links = $$('nav a[data-tab]');
  const apply = (name) => {
    for (const tab of TABS) {
      const el = document.getElementById(tab);
      el.hidden = tab !== name;
      el.classList.toggle('enter', tab === name);
    }
    for (const link of links) {
      if (link.dataset.tab === name) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    }
    setPart(CLOTH[name]);
    if (!opened.has(name)) { opened.add(name); onFirstOpen[name]?.(); }
  };
  const show = (name) => {
    if (document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      document.startViewTransition(() => apply(name));
    } else apply(name);
  };
  const fromAddress = () => {
    const raw = location.hash.slice(1);
    const name = raw.split('?')[0];
    if (name === 'ruthenian') { location.replace('./ruthenian/'); return; }
    show(TABS.includes(name) ? name : 'home');
  };
  addEventListener('hashchange', () => { fromAddress(); scrollTo(0, 0); });
  fromAddress();
}

// ── Interactive Home Analav cross <-> legend cross-highlighting ────────
function wireAnalav() {
  const home = document.getElementById('home');
  if (!home) return;
  let active = null;
  const set = (key) => {
    if (key === active) return;
    active = key;
    for (const el of $$('[data-m]', home)) el.classList.toggle('lit', !!key && el.dataset.m === key);
  };
  home.addEventListener('pointerover', (e) => { const m = e.target.closest?.('[data-m]'); if (m) set(m.dataset.m); });
  home.addEventListener('pointerout', (e) => { if (e.target.closest?.('[data-m]') && !e.relatedTarget?.closest?.('[data-m]')) set(null); });
  home.addEventListener('click', (e) => { const m = e.target.closest?.('[data-m]'); if (m) set(active === m.dataset.m ? null : m.dataset.m); });
}

// ── S-expression syntax coloring (pure DOM nodes, zero innerHTML) ──────
const LISP_TOK = /(;[^\n]*)|("(?:\\.|[^"\\])*")|(\#\[[^\]]*\]|\#ignore|\#inert|\#[tf]\b)|(-?\d+(?:\.\d+)?(?=\s|[()[\]]|$))|([()])|([^\s()";]+)/g;
function colorLisp(text) {
  const frag = document.createDocumentFragment();
  let last = 0;
  for (const m of text.matchAll(LISP_TOK)) {
    if (m.index > last) frag.append(text.slice(last, m.index));
    const span = document.createElement('span');
    span.textContent = m[0];
    span.className = m[1] ? 'cm' : m[2] ? 'st' : (m[3] || m[4]) ? 'nu' : m[5] ? 'pn'
      : (/[!?]$/.test(m[6]) || m[6] === 'built-in-names') ? 'op' : 'sy';
    frag.append(span);
    last = m.index + m[0].length;
  }
  if (last < text.length) frag.append(text.slice(last));
  return frag;
}

function parenDepth(src) {
  let d = 0, inStr = false;
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (inStr) { if (c === '\\') i++; else if (c === '"') inStr = false; }
    else if (c === ';') break;
    else if (c === '"') inStr = true;
    else if (c === '(') d++;
    else if (c === ')') d--;
  }
  return d;
}

// ── Grift WASM REPL + live clickable documentation notebook ────────────
function startRepl(onResult) {
  const PATIENCE = 5000, STORE = 'grift-repl-history';
  const log = $('#repl-log'), form = $('#repl-form'), input = $('#repl-input');
  let history = [];
  try { history = JSON.parse(localStorage.getItem(STORE) || '[]').slice(-60); } catch {}
  let place = history.length, worker = null, asked = 0, waiting = null;
  const queue = [];

  const say = (kind, text) => {
    const line = document.createElement('div');
    line.className = kind;
    if (kind === 'in' || kind === 'out') line.append(colorLisp(text));
    else line.textContent = text;
    if (kind === 'out') {
      line.title = 'Click to copy output';
      line.addEventListener('click', () => navigator.clipboard?.writeText(text).then(() => {
        line.classList.add('copied'); setTimeout(() => line.classList.remove('copied'), 900);
      }));
    }
    log.append(line);
    log.scrollTop = log.scrollHeight;
  };

  const next = () => {
    if (waiting || !queue.length || !worker) return;
    const source = queue.shift(), id = ++asked;
    waitingSource = source;
    const timer = setTimeout(() => {
      say('err', `interrupted: no answer in ${PATIENCE / 1000} s. Session restarted.`);
      worker.terminate(); waiting = null; queue.length = 0; begin();
    }, PATIENCE);
    waiting = { id, timer };
    worker.postMessage({ id, source });
  };

  const begin = () => {
    worker = new Worker('./grift-worker.js', { type: 'module' });
    worker.onmessage = ({ data }) => {
      if (data.ready) { say('note', 'grift 7.0.0 is ready.'); return; }
      if (data.fatal) { say('err', `grift could not start: ${data.fatal}`); return; }
      if (!waiting || data.id !== waiting.id) return;
      clearTimeout(waiting.timer); waiting = null;
      say(data.ok ? 'out' : 'err', data.text);
      if (data.ok && onResult) onResult(data.text, say, waitingSource);
      next();
    };
    worker.onerror = (e) => say('err', `grift could not start: ${e.message || 'the worker failed'}`);
    next();
  };

  let waitingSource = '';
  const evaluate = (source) => {
    const text = source.trim();
    if (!text) return;
    if (history.at(-1) !== text) {
      history.push(text);
      if (history.length > 60) history.shift();
      try { localStorage.setItem(STORE, JSON.stringify(history)); } catch {}
    }
    place = history.length;
    say('in', text);
    queue.push(text);
    next();
  };

  const grow = () => { input.rows = Math.min(8, Math.max(1, input.value.split('\n').length)); };
  form.addEventListener('submit', (e) => { e.preventDefault(); evaluate(input.value); input.value = ''; grow(); });
  input.addEventListener('input', grow);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey && parenDepth(input.value) <= 0) {
      e.preventDefault(); form.requestSubmit();
    } else if (e.key === 'ArrowUp' && !input.value.includes('\n') && place > 0) {
      e.preventDefault(); input.value = history[--place];
    } else if (e.key === 'ArrowDown' && !input.value.includes('\n') && place < history.length) {
      e.preventDefault(); input.value = history[++place] ?? '';
    }
  });
  $('#repl-examples').addEventListener('click', (e) => {
    if (e.target instanceof HTMLButtonElement) evaluate(e.target.textContent);
  });

  // Turn every code line in #grift's <pre class="runnable"> into a syntax-colored live button.
  for (const code of $$('#grift pre.runnable code')) {
    const lines = code.textContent.split('\n');
    code.textContent = '';
    for (const raw of lines) {
      if (!raw.trim()) { code.append('\n'); continue; }
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'run-line';
      btn.append(colorLisp(raw));
      const expr = raw.replace(/\s*;.*$/, '').trim();
      btn.addEventListener('click', () => { evaluate(expr); log.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); });
      code.append(btn, '\n');
    }
  }

  begin();
  // Support shareable ?expr=... or #grift?expr=... links.
  const q = new URLSearchParams(location.search).get('expr')
         || new URLSearchParams(location.hash.split('?')[1] || '').get('expr');
  if (q) evaluate(q);
}

// ── Click-to-copy on static code blocks (#linguistics) ─────────────────
function wireCopyBlocks() {
  for (const pre of $$('#linguistics pre')) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'copy-btn';
    btn.textContent = 'copy';
    btn.addEventListener('click', () => {
      const txt = pre.querySelector('code')?.textContent || '';
      navigator.clipboard?.writeText(txt).then(() => {
        btn.textContent = 'copied'; setTimeout(() => { btn.textContent = 'copy'; }, 1200);
      });
    });
    pre.append(btn);
  }
}

// ── The ison: composable Web Audio drone, Dorian bells & sewing Foley ──
function startIson() {
  const button = $('#ison');
  let audio = null, bells = null, active = false;

  const build = () => {
    const ctx = new AudioContext();
    const out = ctx.createGain();
    out.gain.value = 0;
    out.connect(ctx.destination);

    // Composable envelope primitives eliminating repeated Web Audio boilerplate.
    const tone = (freq, peak, dur, dest = out, type = 'sine', endFreq = 0) => {
      const now = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
      o.type = type;
      o.frequency.setValueAtTime(freq, now);
      if (endFreq) o.frequency.exponentialRampToValueAtTime(endFreq, now + dur * 0.85);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(peak, now + Math.min(0.012, dur * 0.15));
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      o.connect(g).connect(dest);
      o.start(now); o.stop(now + dur + 0.01);
    };
    const noiseBuf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.12), ctx.sampleRate);
    for (let i = 0, ch = noiseBuf.getChannelData(0); i < ch.length; i++) ch[i] = Math.random() * 2 - 1;
    const burst = (freq, q, ftype, peak, dur) => {
      const now = ctx.currentTime, src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      src.buffer = noiseBuf; f.type = ftype; f.frequency.setValueAtTime(freq, now); f.Q.value = q;
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(peak, now + Math.min(0.012, dur * 0.25));
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      src.connect(f).connect(g).connect(out);
      src.start(now); src.stop(now + dur + 0.008);
    };

    // Held drone: D and its fifth, each a detuned pair of saws with slow breathing LFO.
    const mellow = ctx.createBiquadFilter();
    mellow.type = 'lowpass'; mellow.frequency.value = 420; mellow.Q.value = 0.7;
    const drone = ctx.createGain(); drone.gain.value = 0.11;
    mellow.connect(drone).connect(out);
    for (const [pitch, cents] of [[73.42, -6], [73.42, 7], [110.0, -4], [146.83, 5]]) {
      const saw = ctx.createOscillator();
      saw.type = 'sawtooth'; saw.frequency.value = pitch; saw.detune.value = cents;
      saw.connect(mellow); saw.start();
    }
    const breath = ctx.createOscillator(), depth = ctx.createGain();
    breath.frequency.value = 0.07; depth.gain.value = 140;
    breath.connect(depth).connect(mellow.frequency); breath.start();

    // Dorian sanctuary bells into a warm feedback echo.
    const echo = ctx.createDelay(1.5), again = ctx.createGain();
    echo.delayTime.value = 0.62; again.gain.value = 0.42;
    echo.connect(again).connect(echo); echo.connect(out);
    const bellBus = ctx.createGain(); bellBus.connect(out); bellBus.connect(echo);
    const SCALE = [293.66, 329.63, 349.23, 392.0, 440.0, 523.25, 587.33];
    let step = 0;
    const strike = () => {
      step = Math.max(0, Math.min(SCALE.length - 1, step + Math.floor(Math.random() * 5) - 2));
      for (const [ratio, loud, lasts] of [[1, 0.085, 3.4], [1.5, 0.014, 2.2], [2.76, 0.028, 1.4], [5.4, 0.011, 0.6]]) {
        tone(SCALE[step] * ratio, loud, lasts, bellBus);
      }
    };
    const thump = (g) => tone(118, 0.055 * g, 0.038, out, 'sine', 52);
    const snip = (g) => burst(6400, 0.7, 'highpass', 0.042 * g, 0.018);
    const drawSilk = (style, g) => {
      const isLinen = style === 1, isMetal = style === 2 || style === 3, isBullion = style === 3;
      burst(isMetal ? 4200 : isLinen ? 1450 : 2450, isMetal ? 4.6 : isLinen ? 1.15 : 2.6, 'bandpass',
        (isMetal ? 0.025 : isLinen ? 0.020 : 0.022) * g, isLinen ? 0.068 : 0.055);
      if (isBullion) tone(3120 + Math.random() * 240, 0.008 * g, 0.048);
    };
    return { ctx, out, strike, thump, drawSilk, snip };
  };

  const setRunning = (on) => {
    if (on) {
      audio ??= build();
      audio.ctx.resume();
      audio.out.gain.setTargetAtTime(0.6, audio.ctx.currentTime, 0.8);
      audio.strike();
      clearInterval(bells);
      bells = setInterval(audio.strike, 2600);
    } else if (audio) {
      clearInterval(bells);
      audio.out.gain.setTargetAtTime(0, audio.ctx.currentTime, 0.25);
    }
  };
  button.addEventListener('click', () => {
    active = button.getAttribute('aria-pressed') !== 'true';
    button.setAttribute('aria-pressed', String(active));
    setRunning(active);
  });
  // Duck cleanly when switching browser tabs instead of playing in the background.
  document.addEventListener('visibilitychange', () => { if (active) setRunning(!document.hidden); });

  let prevIdx = -1, prevPhase = 0, prevFinished = false, prevSeed = -1, lastFoley = 0;
  return {
    onStitch(info, isWatching) {
      if (!active || document.hidden || !audio || audio.ctx.state !== 'running') return;
      const now = performance.now(), gainMul = isWatching ? 1.0 : 0.25;
      if (info.seed !== prevSeed) {
        prevSeed = info.seed; prevIdx = info.index; prevPhase = info.needle?.phase || 0; prevFinished = info.finished; return;
      }
      if (info.finished && !prevFinished) { prevFinished = true; audio.strike(); return; }
      prevFinished = info.finished;
      const n = info.needle;
      if (!n) return;
      const spd = Math.max(1, info.speed || 1);
      const minGap = Math.max(46, 84 - 11 * Math.log2(spd));
      const spdGain = gainMul / (1 + 0.14 * Math.log2(spd));
      if (now - lastFoley >= minGap) {
        if (n.index !== prevIdx) { (n.isJump ? audio.snip : audio.thump)(spdGain); lastFoley = now; }
        else if (!n.isJump && prevPhase < 0.14 && n.phase >= 0.14) { audio.thump(spdGain); lastFoley = now; }
        else if (!n.isJump && prevPhase < 0.58 && n.phase >= 0.58) { audio.drawSilk(n.style | 0, spdGain); lastFoley = now; }
      }
      prevIdx = n.index; prevPhase = n.phase;
    },
  };
}

// ── Inline stitched mini-preview card for Grift ("embroidery" ...) ─────
function renderStitchCard(sewn, expr) {
  const card = document.createElement('div');
  card.className = 'sew-card';
  const cv = document.createElement('canvas');
  cv.width = 160; cv.height = 240;
  cv.className = 'sew-preview';
  const ctx = cv.getContext('2d');
  ctx.fillStyle = '#090808';
  ctx.fillRect(0, 0, 160, 240);
  const oreCol = ['#e0ba58', '#d4d8df', '#d47c4a'][(sewn.ore || 1) - 1] || '#e0ba58';
  const m = sewn.moves;
  ctx.lineCap = 'round';
  for (let i = 0; i < m.length; i += 7) {
    const w = m[i + 4];
    if (w <= 0) continue;
    const st = m[i + 6];
    ctx.strokeStyle = (st === 2 || st === 3) ? oreCol : st === 1 ? '#9d9588' : '#ece6d8';
    ctx.lineWidth = Math.max(0.7, w * 0.40);
    ctx.beginPath();
    ctx.moveTo(m[i] * 0.4, 240 - m[i + 1] * 0.4);
    ctx.lineTo(m[i + 2] * 0.4, 240 - m[i + 3] * 0.4);
    ctx.stroke();
  }
  const info = document.createElement('div');
  info.className = 'sew-info';
  const title = document.createElement('div');
  title.className = 'sew-meta';
  title.textContent = `Sewn onto the live robe — ${sewn.stitches.toLocaleString()} stitches (${sewn.technique})`;
  const acts = document.createElement('div');
  acts.className = 'sew-acts';
  const mk = (label, fn) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = label; b.addEventListener('click', fn); return b; };
  acts.append(
    mk('Watch on robe', () => sewn.watch()),
    mk('Download .dst', () => sewn.download()),
    mk('Copy share link', (e) => {
      const url = `${location.origin}${location.pathname}#grift?expr=${encodeURIComponent(expr)}`;
      navigator.clipboard?.writeText(url).then(() => {
        e.target.textContent = 'Copied link';
        setTimeout(() => { e.target.textContent = 'Copy share link'; }, 1200);
      });
    }),
  );
  info.append(title, acts);
  card.append(cv, info);
  const log = $('#repl-log');
  log.append(card);
  log.scrollTop = log.scrollHeight;
}

// ── Ruthenian AST localization & live Slovnik morphology gloss bridge ──
function createLangBridge(setPart) {
  const slots = new Map();
  for (const el of $$('[data-t]')) slots.set(el.dataset.t, el.textContent);
  const bundles = new Map();
  let current = 'en', toggleBtn = null;

  const pop = document.createElement('div');
  pop.id = 'gloss-pop';
  document.body.append(pop);
  const hidePop = () => pop.classList.remove('show');
  document.addEventListener('pointerdown', (e) => { if (!e.target.closest?.('.ast-w,#gloss-pop')) hidePop(); });

  const showPop = (el) => {
    const d = el.dataset;
    pop.textContent = '';
    const head = document.createElement('strong');
    head.textContent = d.lemma ? `${el.textContent} ← ${d.lemma}` : el.textContent;
    pop.append(head);
    if (d.pos || d.morph) {
      const m = document.createElement('div');
      m.className = 'gp-m';
      m.textContent = [d.pos, d.morph].filter(Boolean).join(' · ');
      pop.append(m);
    }
    if (d.gloss) {
      const g = document.createElement('div');
      g.className = 'gp-g';
      g.textContent = d.gloss;
      pop.append(g);
    }
    if (d.slug) {
      const a = document.createElement('a');
      a.href = `./ruthenian/#/slovo/${encodeURIComponent(d.slug)}`;
      a.textContent = d.slug === d.lemma ? 'Open in Slovnik →' : `${d.slug} in Slovnik →`;
      pop.append(a);
    }
    const r = el.getBoundingClientRect();
    pop.style.left = `${Math.max(10, Math.min(innerWidth - 260, r.left))}px`;
    pop.style.top = `${Math.max(10, Math.min(innerHeight - pop.offsetHeight - 10, r.bottom + 6))}px`;
    pop.classList.add('show');
  };

  document.addEventListener('pointerover', (e) => { const w = e.target.closest?.('.ast-w'); if (w) showPop(w); });
  document.addEventListener('click', (e) => { const w = e.target.closest?.('.ast-w'); if (w) showPop(w); });

  const renderLang = (code) => {
    current = code;
    hidePop();
    const b = bundles.get(code);
    for (const [key, fallback] of slots) {
      const el = $(`[data-t="${key}"]`);
      if (!el) continue;
      const val = b?.blocks?.[key];
      if (!val) { el.textContent = fallback; continue; }
      if (typeof val === 'string') { el.textContent = val; continue; }
      el.textContent = '';
      for (const tok of val) {
        if (typeof tok === 'string') { el.append(tok); continue; }
        const sp = document.createElement('span');
        sp.className = 'ast-w';
        sp.textContent = tok.s ?? tok.surface ?? '';
        if (tok.lemma) sp.dataset.lemma = tok.lemma;
        if (tok.pos) sp.dataset.pos = tok.pos;
        if (tok.morph) sp.dataset.morph = tok.morph;
        if (tok.gloss) sp.dataset.gloss = tok.gloss;
        if (tok.slug) sp.dataset.slug = tok.slug;
        el.append(sp, tok.sep ?? ' ');
      }
    }
    if (b?.prayers) setPart.setPrayers?.(b.prayers);
    if (toggleBtn) toggleBtn.textContent = current === 'en' ? (b?.label || 'Ruthenian') : 'English';
  };

  const api = {
    load(bundle) {
      if (!bundle?.lang) return;
      bundles.set(bundle.lang, bundle);
      if (bundle.default) renderLang(bundle.lang);
    },
    setLang: renderLang,
    setPrayers: (cycles) => setPart.setPrayers?.(cycles),
  };

  // Lazy-wired live slovnik_wasm.wasm cycle: English -> Rusinskyj (S1) -> Русински (S1a) -> English.
  let wasmMod = null, wasmClient = null, modeIdx = 0;
  const MODES = [
    { code: 'en', btn: 'Русински' },
    { code: 'qru', btn: 'Кириллица', script: 'Latin' },
    { code: 'qru-cyrl', btn: 'English', script: 'Cyrillic' },
  ];
  const getWasm = async () => {
    if (!wasmMod) wasmMod = await import('./ruthenian-site.js?v=943cad7fef93');
    if (!wasmClient) wasmClient = wasmMod.createSlovnikWasm();
    return { mod: wasmMod, wasm: wasmClient };
  };
  const langBtn = $('#lang-btn');
  const applyMode = async (idx) => {
    modeIdx = idx % MODES.length;
    const m = MODES[modeIdx];
    if (m.code === 'en') {
      renderLang('en');
      if (langBtn) { langBtn.textContent = m.btn; langBtn.removeAttribute('aria-pressed'); }
      return;
    }
    if (langBtn) { langBtn.textContent = '…'; langBtn.disabled = true; }
    try {
      if (!bundles.has(m.code)) {
        const { mod, wasm } = await getWasm();
        const b = await mod.buildRuthenianBundle(wasm, { script: m.script });
        bundles.set(m.code, b);
      }
      renderLang(m.code);
      if (langBtn) { langBtn.textContent = m.btn; langBtn.setAttribute('aria-pressed', 'true'); }
    } catch (e) {
      modeIdx = 0;
      if (langBtn) { langBtn.textContent = 'Русински'; langBtn.title = `WASM unavailable: ${e.message}`; }
    } finally {
      if (langBtn) langBtn.disabled = false;
    }
  };
  langBtn?.addEventListener('click', () => applyMode(modeIdx + 1));
  const initLang = new URLSearchParams(location.search).get('lang');
  if (initLang === 'qru') applyMode(1);
  else if (initLang === 'qru-cyrl') applyMode(2);

  wirePlayground(setPart);

  // Live ruthenian-ast Showcase loader inside #linguistics.
  const astBtn = $('#ast-load'), astList = $('#ast-list');
  astBtn?.addEventListener('click', async () => {
    astBtn.disabled = true;
    astBtn.textContent = 'Loading WASM…';
    try {
      const { mod, wasm } = await getWasm();
      const texts = await mod.readerTexts(wasm);
      astList.textContent = '';
      for (const it of texts) {
        const row = document.createElement('div');
        row.className = 'ast-item';
        const head = document.createElement('div');
        head.className = 'ast-head';
        const strong = document.createElement('strong');
        strong.textContent = it.title;
        const sub = document.createElement('span');
        sub.className = 'dim';
        sub.textContent = it.subtitle;
        const sewBtn = document.createElement('button');
        sewBtn.type = 'button';
        sewBtn.textContent = 'Sew onto cloth';
        sewBtn.addEventListener('click', () => {
          setPart.setPrayers?.([it.verses.map(v => mod.sewable(v.cyrillic))]);
          sewBtn.textContent = 'Sewing!';
          setTimeout(() => { sewBtn.textContent = 'Sew onto cloth'; }, 1400);
        });
        head.append(strong, sub, sewBtn);
        for (const v of it.verses) {
          const plain = document.createElement('div');
          plain.className = 'ast-plain';
          if (v.ref) plain.append(`${v.ref} `);
          for (const t of v.tokens) {
            const sp = document.createElement('span');
            sp.className = 'ast-w';
            sp.textContent = t.surface;
            sp.dataset.lemma = t.lemma;
            sp.dataset.pos = t.pos;
            sp.dataset.morph = [t.case, t.number, t.gender, t.role ? `role:${t.role}` : null].filter(Boolean).join(' · ');
            sp.dataset.gloss = `ast: ${t.ast_path}`;
            sp.dataset.slug = t.lemma;
            plain.append(sp, ' ');
          }
          const cyr = document.createElement('div');
          cyr.className = 'ast-cyr';
          cyr.textContent = v.cyrillic;
          row.append(plain, cyr);
        }
        row.prepend(head);
        astList.append(row);
      }
      astBtn.textContent = `Loaded (${texts.length} AST texts)`;
    } catch (e) {
      astBtn.disabled = false;
      astBtn.textContent = `Error: ${e.message}`;
    }
  });

  return api;
}

// ── Boot ───────────────────────────────────────────────────────────────
onFirstOpen.home = wireAnalav;
onFirstOpen.grift = () => startRepl((text, _say, expr) => {
  const sewn = setPart.sewSexpr?.(text);
  if (sewn) renderStitchCard(sewn, expr);
});
onFirstOpen.linguistics = wireCopyBlocks;
onFirstOpen.ratatui = () => { const t = $('#tui'); t.src = t.dataset.src; };

// Assign logo wave phase once via CSS variable instead of 7 nth-child rules.
$$('.logo span').forEach((s, i) => s.style.setProperty('--i', i));

const foley = startIson();
const setPart = startCloth(foley);
window.griftLang = createLangBridge(setPart);
startTabs(setPart);

// Unregister legacy service worker and caches from the old site.
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.getRegistrations().then((all) => all.forEach((one) => one.unregister()));
  if ('caches' in window) caches.keys().then((keys) => keys.forEach((key) => caches.delete(key)));
}

function wirePlayground(setPart) {
  const form = $('#language-lab'), input = $('#lab-source'), out = $('#lab-output');
  let worker, timer;
  const reset = () => {
    clearTimeout(timer);
    worker?.terminate();
    worker = null;
    out.replaceChildren();
  };
  const add = (parent, tag, text, cls = '') => {
    const el = document.createElement(tag);
    el.className = cls;
    el.textContent = text;
    parent.append(el);
    return el;
  };
  const button = (parent, text, action) => {
    const b = add(parent, 'button', text);
    b.type = 'button';
    b.onclick = action;
    return b;
  };
  const trySource = source => { input.value = source; form.requestSubmit(); };
  const render = d => {
    out.replaceChildren();
    if (d.error) { out.textContent = d.error; return; }
    if (d.readings) {
      if (!d.readings.length) out.textContent = 'No verified reading. Try a shorter sentence.';
      for (const r of d.readings) {
        const row = add(out, 'div', '', 'ast-bar');
        button(row, r.tree, () => trySource(r.tree)).className = 'tree';
        add(row, 'span', r.english);
      }
      return;
    }
    const line = add(out, 'div', '', 'ast-item ast-plain');
    const show = tokens => {
      line.replaceChildren();
      for (const t of tokens) {
        if (typeof t === 'string') { line.append(t); continue; }
        const word = add(line, 'span', t.s, 'ast-w');
        for (const k of ['lemma', 'pos', 'morph', 'gloss', 'slug']) if (t[k]) word.dataset[k] = t[k];
      }
    };
    show(d.latin);
    const actions = add(out, 'div', '', 'ast-bar');
    const toggle = button(actions, 'Кириллица', () => {
      const latin = toggle.textContent === 'Latin';
      show(latin ? d.latin : d.cyrillic);
      toggle.textContent = latin ? 'Кириллица' : 'Latin';
    });
    button(actions, 'Read back', () => trySource(d.text));
    if (d.inscription && setPart.setPrayers) {
      const sew = button(actions, 'Sew onto cloth', () => {
        setPart.setPrayers([[d.inscription]]);
        sew.textContent = 'Sent to cloth';
      });
    }
    const row = add(out, 'div', '', 'ast-bar');
    button(row, d.tree, () => trySource(d.tree)).className = 'tree';
    add(row, 'span', d.literal, 'dim');
    const details = add(out, 'details', '', 'ast-item');
    add(details, 'summary', `Grammar · ${d.why.length} decisions · ${d.open.length} open choices`);
    for (const r of d.why) add(details, 'div', `${r.node} → ${r.left.join(' / ')} · ${r.because}`);
    for (const o of d.open) add(details, 'div', `${o.node} → ${o.taken} · also ${o.others.map(([name, text]) => `${name}: ${text}`).join('; ')}`);
  };
  for (const b of $$('[data-example]', form)) b.onclick = () => trySource(b.dataset.example);
  input.oninput = reset;
  form.onsubmit = e => {
    e.preventDefault();
    reset();
    const source = input.value.trim();
    if (!source) return;
    out.textContent = 'Reading…';
    const fail = () => { reset(); out.textContent = 'Engine unavailable or timed out. Try a shorter expression.'; };
    worker = new Worker(`./ruthenian-worker.js${new URL(import.meta.url).search}`, { type: 'module' });
    timer = setTimeout(fail, 30000);
    worker.onerror = fail;
    worker.onmessage = ({ data }) => { reset(); render(data); };
    worker.postMessage(source);
  };
}
