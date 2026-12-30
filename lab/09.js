// Twenty characters to read, a thousand two hundred years old. Point at one.

const LINKS = [['Lantern', './lantern/'], ['Gunfight', './gunfight/'], ['ChinaRL', './chinarl/'], ['szczja', './szczja/app/index.html'], ['Ruthenian', './ruthenian/'], ['Archive', './#archive']];
const NAV = `<header><h1>MOGY.LA</h1><nav aria-label="Projects">${LINKS.map(([name, href]) => `<a href="${href}">${name}</a>`).join('')}</nav></header>`;

// The typeface is GNU Unifont 18.0.02 (SIL OFL 1.1), cut down to what is written here.
const FACE = 'data:font/woff2;base64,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';
const BASE = `
@font-face { font-family: Bits; src: url(${FACE}) format('woff2'); }
body { padding: 0; }
#page { max-width: none; margin: 0; padding: 0 clamp(14px, 4vw, 56px) 72px; font: 16px/24px Bits, var(--mono); letter-spacing: 0; color: #e8e2d2; -webkit-font-smoothing: none; }
#page header { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px 24px; padding: 16px 0; text-align: left; }
#page h1 { margin: 0; font: 32px/32px Bits, var(--mono); color: #e8e2d2; text-shadow: 2px 0 #050404, -2px 0 #050404, 0 2px #050404, 0 -2px #050404, 2px 2px #050404, -2px -2px #050404, 2px -2px #050404, -2px 2px #050404; }
#page nav { display: flex; flex-wrap: wrap; justify-content: flex-start; gap: 6px; margin: 0; }
#page nav a, #page button { display: inline-flex; align-items: center; justify-content: center; min-height: 36px; margin: 0; padding: 0 12px; font: 16px/16px Bits, var(--mono); letter-spacing: 0; text-transform: none; text-decoration: none; color: #e8e2d2; background: rgba(5, 4, 4, .86); border: 1px solid #4a4741; border-radius: 0; box-shadow: none; cursor: pointer; }
#page nav a { border-top-color: #8f7d2b; }
#page nav a:hover, #page button:hover { color: #050404; background: #cfb53b; border-color: #cfb53b; }
#page button[aria-pressed=true] { color: #050404; background: #e8e2d2; border-color: #e8e2d2; }
#page :focus-visible { outline: 2px solid #cfb53b; outline-offset: 2px; }
#page p { margin: 0 0 14px; }
/* Type lies on the cloth with only as much black under it as it needs. */
#page .on { padding: 4px 6px; background: rgba(5, 4, 4, .9); -webkit-box-decoration-break: clone; box-decoration-break: clone; }
#page canvas { display: block; image-rendering: pixelated; }
#page .tools { display: flex; flex-wrap: wrap; gap: 6px; }
#page .unseen { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
@media (max-width: 620px) {
  #page nav { display: grid; grid-template-columns: repeat(3, 1fr); width: 100%; }
  #page nav a { padding: 0 4px; min-height: 40px; }
  #page button { min-height: 40px; }
}`;

/** A line one pixel thick, with no greys in it. */
function line(pen, x0, y0, x1, y1) {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
  for (let i = 0; i <= n; i++) pen.fillRect(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), 1, 1);
}

/** Calls `draw(t)` so many times a second, or once when asked if all is to be still. */
function clock(signal, button, rate, draw) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let moving = !calm.matches, t = 2, last = 0, due = 0, raf = 0;
  const ask = () => { if (!raf && !signal.aborted) raf = requestAnimationFrame(tick); };
  const tick = (now) => {
    raf = 0;
    if (moving && now < due) return ask();
    if (moving) t += Math.min(0.2, (now - last) / 1000);
    last = now; due = now + 1000 / rate - 5;
    draw(t);
    if (moving) ask();
  };
  const set = (on) => { moving = on; button.textContent = on ? 'Hold still' : 'Let it move'; ask(); };
  button.addEventListener('click', () => set(!moving), { signal });
  calm.addEventListener('change', () => set(!calm.matches), { signal });
  signal.addEventListener('abort', () => cancelAnimationFrame(raf));
  set(moving);
  return ask;
}

// Liu Zongyuan's River Snow as it is in ChinaRL's library.js; what each
// character means is from CC-CEDICT, shortened.
const WORDS = [
  ['千', 'qiān', 'thousand'], ['山', 'shān', 'mountain; hill'], ['鸟', 'niǎo', 'bird'], ['飞', 'fēi', 'to fly'], ['绝', 'jué', 'to cut short; to disappear; to vanish'],
  ['万', 'wàn', 'ten thousand; a great number'], ['径', 'jìng', 'footpath; track'], ['人', 'rén', 'person; people'], ['踪', 'zōng', 'footprint; trace; tracks'], ['灭', 'miè', 'to go out, of a fire; to extinguish'],
  ['孤', 'gū', 'lone; lonely'], ['舟', 'zhōu', 'boat'], ['蓑', 'suō', 'rain coat made of straw'], ['笠', 'lì', 'bamboo rain hat'], ['翁', 'wēng', 'elderly man'],
  ['独', 'dú', 'alone; single; only'], ['钓', 'diào', 'to fish with a hook and line'], ['寒', 'hán', 'cold'], ['江', 'jiāng', 'river'], ['雪', 'xuě', 'snow'],
];
const ENGLISH = [
  'From a thousand mountains the birds are gone;', 'on ten thousand paths, not one footprint.',
  'In a lone boat, an old man in straw cape and bamboo hat', 'fishes alone, in the cold river snow.',
];
// Eighteen pixels to a character: sixteen of its own and one round it.
const CELL = 18, WIDE = CELL * 4, HIGH = CELL * 5;

const CSS = `
#page .leaf { width: 288px; margin: 1vh auto 0; }
#page .poem { position: relative; display: grid; grid-template-rows: repeat(5, 72px); grid-template-columns: repeat(4, 72px); grid-auto-flow: column; direction: rtl; margin: 0 0 12px; }
#page .poem canvas { position: absolute; inset: 0; width: 288px; height: 360px; pointer-events: none; }
#page .poem button { width: 72px; height: 72px; min-height: 0; padding: 4px; font: 64px/64px Bits, serif; color: #e8e2d2; background: none; border: 0; text-shadow: 4px 0 #050404, -4px 0 #050404, 0 4px #050404, 0 -4px #050404, 4px 4px #050404, -4px -4px #050404, 4px -4px #050404, -4px 4px #050404; }
#page .poem button:hover { background: none; color: #fff; }
#page .poem button[aria-pressed=true] { background: none; color: #cfb53b; }
#page .poem button:focus-visible { outline-offset: -2px; }
#page .word { min-height: 72px; margin: 0; }
#page .word b { font-weight: 400; color: #cfb53b; }
#page .line { min-height: 48px; }
#page .boat { width: 144px; height: 64px; }
#page .from { width: 288px; margin-top: 14px; }
#page .from .on { color: #b8b0a0; }
@media (min-width: 900px) {
  #page .leaf { display: grid; grid-template-columns: 232px 288px; column-gap: 28px; width: 548px; margin: 3vh 3vw 0 auto; }
  #page .poem { grid-column: 2; grid-row: 1 / 5; }
  #page .said { grid-column: 1; grid-row: 1; }
  #page .boat { grid-column: 1; grid-row: 3; align-self: end; justify-self: end; }
  #page .from { grid-column: 2; }
}`;

export function mount(root) {
  root.id = 'page';
  root.innerHTML = `<style>${BASE}${CSS}</style>${NAV}
    <article class="leaf">
      <div class="poem" role="group" aria-label="River Snow, a poem of four lines. Each character is a button." lang="zh-Hans">${WORDS.map(([c, p], i) => `<button type="button" data-n="${i}" aria-pressed="false" aria-label="${c}, ${p}" tabindex="${i ? -1 : 0}">${c}</button>`).join('')}<canvas width="${WIDE}" height="${HIGH}" aria-hidden="true"></canvas></div>
      <div class="said" aria-live="polite"><p class="word"><span class="on"></span></p><p class="line"><span class="on"></span></p></div>
      <canvas class="boat" width="72" height="32" aria-hidden="true"></canvas>
      <div class="from"><p><span class="on">River Snow, by Liu Zongyuan. Read down, from the right. It is one of the poems in ChinaRL.</span></p>
      <p><span class="on">Meanings shortened from <a href="https://cc-cedict.org/">CC-CEDICT</a>, <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a></span></p><button type="button" data-still></button></div>
    </article>`;
  const stop = new AbortController(), { signal } = stop, $ = (q) => root.querySelector(q);
  const keys = [...root.querySelectorAll('[data-n]')], sky = $('.poem canvas').getContext('2d'), boat = $('.boat').getContext('2d');
  let kept = 19;

  function tell(n) {
    const [c, p, means] = WORDS[n], gold = document.createElement('b');
    gold.textContent = `${c} ${p}`;
    $('.word .on').replaceChildren(gold, ` ${means}`);
    $('.line .on').textContent = ENGLISH[Math.floor(n / 5)];
  }
  function choose(n) {
    kept = n;
    keys.forEach((b, i) => { b.setAttribute('aria-pressed', String(i === n)); b.tabIndex = i === n ? 0 : -1; });
    tell(n);
  }

  // Snow of the characters' own pixels. It lies where there is ink to lie on.
  const ink = new Uint8Array(WIDE * HIGH);
  function look() {
    const pen = Object.assign(document.createElement('canvas'), { width: 16, height: 16 }).getContext('2d', { willReadFrequently: true });
    pen.font = '16px Bits'; pen.fillStyle = '#fff';
    WORDS.forEach(([c], n) => {
      pen.clearRect(0, 0, 16, 16); pen.fillText(c, 0, 14);
      const { data } = pen.getImageData(0, 0, 16, 16), left = (3 - Math.floor(n / 5)) * CELL + 1, top = n % 5 * CELL + 1;
      for (let i = 0; i < 256; i++) ink[(top + (i >> 4)) * WIDE + left + (i & 15)] = data[i * 4 + 3] > 127 ? 1 : 0;
    });
  }
  const flakes = Array.from({ length: 22 }, (_, i) => ({ x: (i * 29 + 7) % WIDE, y: (i * 37) % HIGH, lies: 0 }));
  let then = 0;
  const ask = clock(signal, $('[data-still]'), 12, (t) => {
    const falls = t - then > 0; then = t;
    sky.clearRect(0, 0, WIDE, HIGH);
    flakes.forEach((f, i) => {
      if (falls && f.lies > 0) { if (--f.lies === 0) { f.y = -1 - i; f.x = Math.floor(Math.random() * WIDE); } }
      else if (falls && (Math.floor(t * 12) + i) % (2 + i % 2) === 0) {
        if (f.y >= 0 && ink[(f.y + 1) * WIDE + f.x] && !ink[f.y * WIDE + f.x] && (f.x + f.y + i) % 3 === 0) f.lies = 70 + i * 5;
        else {
          f.y++;
          if (Math.sin(t * 0.7 + i * 2) > 0.8) f.x = (f.x + (i % 2 ? 1 : WIDE - 1)) % WIDE;
          if (f.y >= HIGH) { f.y = -1 - i; f.x = Math.floor(Math.random() * WIDE); }
        }
      }
      // White on the bare cloth, and gone behind a stroke.
      if (f.y >= 0 && !ink[f.y * WIDE + f.x]) { sky.fillStyle = f.lies ? '#fff' : '#d6d0c4'; sky.fillRect(f.x, f.y, 1, 1); }
    });
    // The boat, in a dozen lines.
    const rock = Math.round(Math.sin(t * 0.9) * 0.8), dip = Math.round(Math.sin(t * 1.4));
    boat.clearRect(0, 0, 72, 32);
    const shape = (dx, dy) => {
      for (const [a, b, c, d] of [[30, 22, 34, 26], [34, 26, 58, 26], [58, 26, 64, 21], [30, 22, 64, 21], [44, 21, 46, 14], [51, 21, 49, 14], [46, 14, 49, 14], [42, 13, 53, 13], [42, 13, 47, 9], [53, 13, 48, 9], [45, 17, 20, 5]]) line(boat, a + dx, b + dy + rock, c + dx, d + dy + rock);
      line(boat, 20 + dx, 5 + dy + rock, 20 + dx, 27 + dy + dip);
    };
    boat.fillStyle = '#050404'; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) shape(dx, dy);
    boat.fillStyle = '#e8e2d2'; shape(0, 0);
    for (let i = 0; i < 7; i++) { const x = 8 + i * 9 + Math.round(Math.sin(t * 0.6 + i) * 2); boat.fillStyle = '#050404'; boat.fillRect(x - 1, 28 + i % 2, 7, 3); boat.fillStyle = '#b8b0a0'; boat.fillRect(x, 29 + i % 2, 5, 1); }
  });

  root.addEventListener('click', (e) => { const b = e.target.closest('[data-n]'); if (b) choose(Number(b.dataset.n)); }, { signal });
  for (const b of keys) b.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') tell(Number(b.dataset.n)); }, { signal });
  $('.poem').addEventListener('pointerleave', () => tell(kept), { signal });
  $('.poem').addEventListener('keydown', (e) => {
    const by = { ArrowDown: 1, ArrowUp: -1, ArrowLeft: 5, ArrowRight: -5 }[e.key], n = kept + by;
    if (!by || e.altKey || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    if (WORDS[n]) { choose(n); keys[n].focus(); }
  }, { signal });
  choose(19);
  document.fonts.load('16px Bits', '雪').then(() => { if (!signal.aborted) { look(); ask(); } }, () => {});
  return () => { stop.abort(); root.replaceChildren(); };
}
