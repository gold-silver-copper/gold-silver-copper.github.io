// ── The ison: composable Web Audio drone, Dorian bells & sewing Foley ──
export function startIson() {
  const button = document.getElementById('ison');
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

