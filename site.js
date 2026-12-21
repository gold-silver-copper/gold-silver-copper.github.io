// grift.rs: the tabs and the grift interpreter one of them talks to. The
// embroidered cloth behind them is cloth.js. The Ruthenian tab is a site of
// its own, Slovnik, at ./ruthenian/.

import { startCloth } from './cloth.js?v=9';

const TABS = ['home', 'grift', 'linguistics', 'ratatui'];
// Which cloth each tab hangs. 2 is Slovnik's, at ./ruthenian/.
const CLOTH = { home: 0, grift: 1, linguistics: 3, ratatui: 4 };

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
    setPart(CLOTH[name]);
    if (!opened.has(name)) {
      opened.add(name);
      onFirstOpen[name]?.();
    }
  };

  const fromAddress = () => {
    const name = window.location.hash.slice(1);
    // The Ruthenian tab used to be a panel here; old links follow it.
    if (name === 'ruthenian') {
      window.location.replace('./ruthenian/');
      return;
    }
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

function startRepl(onResult) {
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
      if (data.ok && onResult) onResult(data.text, say);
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

    const drawSilk = (style, gainMul) => {
      const now = context.currentTime;
      const isLinen = style === 1, isMetal = style >= 2, isBullion = style >= 3;
      const src = context.createBufferSource();
      src.buffer = noiseBuf;
      const flt = context.createBiquadFilter();
      flt.type = 'bandpass';
      flt.frequency.setValueAtTime(isMetal ? 4200 : (isLinen ? 1450 : 2450), now);
      flt.Q.value = isMetal ? 4.6 : (isLinen ? 1.15 : 2.6);
      const dur = isLinen ? 0.068 : 0.055;
      const g = context.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime((isMetal ? 0.025 : (isLinen ? 0.020 : 0.022)) * gainMul, now + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      src.connect(flt).connect(g).connect(out);
      src.start(now);
      src.stop(now + dur + 0.006);
      if (isBullion) {
        const ring = context.createOscillator();
        const rg = context.createGain();
        ring.type = 'sine';
        ring.frequency.setValueAtTime(3120 + Math.random() * 240, now);
        rg.gain.setValueAtTime(0.0001, now);
        rg.gain.linearRampToValueAtTime(0.008 * gainMul, now + 0.006);
        rg.gain.exponentialRampToValueAtTime(0.0001, now + 0.048);
        ring.connect(rg).connect(out);
        ring.start(now);
        ring.stop(now + 0.052);
      }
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
      const spd = Math.max(1, info.speed || 1);
      const minGap = Math.max(46, 84 - 11 * Math.log2(spd));
      const spdGain = gainMul / (1 + 0.14 * Math.log2(spd));
      if (now - lastFoley < minGap) {
        prevIdx = n.index;
        prevPhase = n.phase;
        return;
      }
      if (n.index !== prevIdx) {
        if (n.isJump) audio.snip(spdGain);
        else audio.thump(spdGain);
        lastFoley = now;
      } else if (!n.isJump) {
        if (prevPhase < 0.14 && n.phase >= 0.14) {
          audio.thump(spdGain);
          lastFoley = now;
        } else if (prevPhase < 0.58 && n.phase >= 0.58) {
          audio.drawSilk(n.style | 0, spdGain);
          lastFoley = now;
        }
      }
      prevIdx = n.index;
      prevPhase = n.phase;
    },
  };
}

// ═══════════════════════════════════════════════════════════════════════

onFirstOpen.grift = () => startRepl((text, say) => {
  const sewn = setPart.sewSexpr?.(text);
  if (sewn) say('note', `sewn onto the robe (${sewn.stitches.toLocaleString()} stitches) — click Embroidery to watch or download .dst.`);
});
onFirstOpen.ratatui = () => {
  const terminal = document.getElementById('tui');
  terminal.src = terminal.dataset.src;
};

const foley = startIson();
const setPart = startCloth(foley);
startTabs(setPart);

// The old site kept itself in a service worker's cache. This one does not
// need one, so the old worker and its caches go.
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.getRegistrations().then((all) => all.forEach((one) => one.unregister()));
  if ('caches' in window) caches.keys().then((keys) => keys.forEach((key) => caches.delete(key)));
}
