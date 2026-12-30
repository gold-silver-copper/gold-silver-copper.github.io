// The pixel leaf. Every drawing has its own stream so resizing never rerolls the page.
import { stream } from './needlework/seed.js';
import { twill } from './needlework/twill.js';
import { wordmark } from './needlework/wordmark.js';
import { border } from './needlework/borders.js?v=2';
import { bookmark } from './needlework/bookmark.js?v=2';
import { weaveTowel, WIDE } from './needlework/towel.js?v=3';

function taper(ctx, random) {
  const wax = ['#ebc575', '#dbaf66', '#ecd6a0', '#d79551'][Math.floor(random() * 4)];
  const height = 15 + Math.floor(random() * 5);
  const drips = [2 + Math.floor(random()*6), 3 + Math.floor(random()*7)];
  const interval = 150 + Math.floor(random() * 120);
  const phase = Math.floor(random() * 8);
  function ink(x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  }
  const y = 28 - height;
  ink(5, y, 3, height, '#ab7136');
  ink(5, y, 2, height, wax);
  ink(5, y, 1, height - 3, '#fff1c9');
  ink(4, y + 1, 1, drips[0], wax);
  ink(8, y + 1, 1, drips[1], '#b9783b');
  ink(2, 28, 9, 1, '#f4d58a');
  ink(3, 29, 7, 1, '#945f39');
  ink(5, 30, 3, 3, '#c88f49');
  ink(4, 32, 5, 1, '#cf944e');
  ink(1, 34, 11, 1, '#805431');
  return time => {
    const lean = [0,0,1,0,-1,0,0,1][(phase + Math.floor(time / interval)) % 8];
    ctx.clearRect(0, 0, 13, y);
    if (time === null) { ink(6, y - 3, 1, 3, '#5a4030'); return; }
    ink(6, y - 4, 1, 4, '#8c5935');
    ink(6 + lean, y - (lean ? 8 : 9), 1, 4, '#d98338');
    ink(5, y - 6, 3, 4, '#efaf48');
    ink(4, y - 5, 5, 2, '#dc863e');
    ink(6, y - 6, 1, 3, '#fff7cd');
  };
}

function trefoil(ctx, random) {
  const phase = random() * Math.PI * 2, direction = random() < .5 ? 1 : -1;
  const width = 4 + random() * 2.4, speed = .0007 + random() * .0004;
  return time => {
    ctx.clearRect(0, 0, 40, 40);
    for (let i = 0; i < 240; i++) {
      const u = 2 * Math.PI * i / 240;
      const a = 2 * u + phase + direction * time * .00025;
      const twist = 3 * u + time * speed;
      const r = 11 + width * Math.cos(twist);
      ctx.fillStyle = Math.sin(twist) > 0 ? '#e8e2d2' : '#dcba67';
      ctx.fillRect(Math.round(19.5 + r * Math.cos(a)), Math.round(19.5 + r * Math.sin(a)), 1, 1);
    }
  };
}

/**
 * Each name sews its own sign on the towel, for as long as it is pointed at or
 * has the focus. Left alone, the page goes through them once by itself, the
 * name of each lit, since a finger cannot point without pressing.
 */
function startSigns(root, sew, calm) {
  const names = [...root.querySelectorAll('#apps a')], WAIT = 3200, HOLD = 3800;
  /** Which sign is on the towel, none for the flowers; and the name a mouse is over. */
  let at = -1, pointed = null, touring = false, timer;
  const later = (f, ms) => { clearTimeout(timer); timer = setTimeout(f, ms); };
  const show = (i, lit = false) => {
    at = i;
    names.forEach((a, k) => a.classList.toggle('lit', lit && k === i));
    sew(names[i]?.dataset.sign, calm.matches);
  };
  /** The one that is asked for, if any is. */
  const held = () => names.indexOf(pointed ?? names.find((a) => a.matches(':focus-visible')));
  const rest = () => { clearTimeout(timer); touring = false; show(held()); };
  const hold = (i, lit) => { clearTimeout(timer); touring = false; show(i, lit); };
  const tour = () => {
    if (root.hidden || document.hidden) { later(tour, WAIT); return; }
    if (at + 1 === names.length) { rest(); return; }
    show(at + 1, true);
    later(tour, HOLD);
  };
  names.forEach((a, i) => {
    // A touch may leave a hover behind it and never say that it went.
    a.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'touch') pointed = a; hold(i); });
    a.addEventListener('pointerleave', () => { if (pointed === a) pointed = null; later(rest, 260); });
    a.addEventListener('focus', () => { if (a.matches(':focus-visible')) hold(i); });
    a.addEventListener('blur', () => later(rest, 260));
  });
  // A touch of the towel itself turns to the next sign, and after the last to the flowers.
  root.querySelector('.towel').addEventListener('click', () => {
    hold(at + 1 < names.length ? at + 1 : -1, true);
    later(rest, HOLD * 2);
  });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && touring) rest(); });
  addEventListener('pageshow', (e) => { if (e.persisted) { pointed = null; rest(); } });
  calm.addEventListener('change', () => { if (touring) rest(); else show(at, Boolean(names[at]?.classList.contains('lit'))); });
  if (held() >= 0) rest();
  else if (!calm.matches) { touring = true; later(tour, WAIT); }
}

export function startIntro(root) {
  const params = new URLSearchParams(location.search);
  const seed = /^\d+$/.test(params.get('seed')) ? Number(params.get('seed')) >>> 0 : crypto.getRandomValues(new Uint32Array(1))[0];
  const family = /^(?:[1-9]|10)$/.test(params.get('trim')) ? Number(params.get('trim')) : 1 + Math.floor(stream(seed)() * 10);
  const canvas = selector => root.querySelector(selector);
  const trim = canvas('.trim canvas');
  const towel = canvas('.towel');
  const { sew, size } = weaveTowel(towel, seed);
  wordmark(canvas('.mark').getContext('2d'));
  bookmark(canvas('.cloth').getContext('2d'), seed);
  root.style.setProperty('--twill', twill(seed));
  root.dataset.trim = family;
  root.dataset.seed = seed;
  canvas('.knot').href = `?seed=${seed}&trim=${family}`;
  const resize = new ResizeObserver(() => {
    if (trim.clientWidth && trim.clientHeight) border(trim, seed, family);
  });
  resize.observe(trim);
  // Whole stitches in whole pixels of the screen, as near as they come to the width the page gives.
  const count = () => {
    towel.style.width = '';
    const room = towel.clientWidth, fine = devicePixelRatio || 1;
    if (!room) return;
    let cell = Math.max(2, Math.round(room * fine / WIDE));
    if (cell > 2 && cell * WIDE / fine > room + 10) cell--;
    size(cell);
    towel.style.width = `${cell * WIDE / fine}px`;
  };
  addEventListener('resize', count);
  // Zoom, or a move to another screen, may change its pixels and not the page's size.
  const watch = () => matchMedia(`(resolution: ${devicePixelRatio}dppx)`).addEventListener('change', () => { count(); watch(); }, { once: true });
  watch();
  new MutationObserver(count).observe(root, { attributeFilter: ['hidden'] });
  count();

  // Still if the visitor's settings say so, or if they have put the candles out, which is remembered.
  const asked = matchMedia('(prefers-reduced-motion: reduce)'), KEPT = 'mogy-still', tapers = [...root.querySelectorAll('.taper')];
  const calm = new class extends EventTarget {
    out = false;
    get matches() { return this.out || asked.matches; }
  }();
  try { calm.out = localStorage.getItem(KEPT) === '1'; } catch { /* Nothing is kept then. */ }
  const label = () => {
    tapers[0].setAttribute('aria-pressed', String(calm.out));
    for (const t of tapers) t.title = calm.out ? 'Light the candles' : 'Put out the candles';
  };
  const turned = () => { label(); calm.dispatchEvent(new Event('change')); };
  label();
  asked.addEventListener('change', turned);
  for (const t of tapers) t.addEventListener('click', () => {
    calm.out = !calm.out;
    try { localStorage.setItem(KEPT, calm.out ? '1' : '0'); } catch { /* As above. */ }
    turned();
  });
  startSigns(root, sew, calm);
  const random = stream(seed ^ 0x12e5);
  const draw = [...root.querySelectorAll('.candle')].map(el => taper(el.getContext('2d'), random));
  draw.push(trefoil(canvas('.knot canvas').getContext('2d'), random));
  const knot = draw.pop();
  let timer;
  function paint() {
    const time = calm.matches ? 0 : performance.now();
    for (const flame of draw) flame(calm.out ? null : time);
    knot(time);
  }
  function sync() {
    clearInterval(timer);
    if (root.hidden || document.hidden) return;
    paint();
    if (!calm.matches) timer = setInterval(paint, 90);
  }
  new MutationObserver(sync).observe(root, {attributeFilter: ['hidden']});
  document.addEventListener('visibilitychange', sync);
  calm.addEventListener('change', sync);
  sync();
}
