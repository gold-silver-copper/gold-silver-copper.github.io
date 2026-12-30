// The pixel leaf. Every drawing has its own stream so resizing never rerolls the page.
import { stream } from './needlework/seed.js';
import { wordmark } from './needlework/wordmark.js';
import { border } from './needlework/borders.js';
import { bookmark } from './needlework/bookmark.js';
import { weaveTowel } from './needlework/towel.js';

function twill(seed) {
  const random = stream(seed ^ 0x17d4);
  const cloth = document.createElement('canvas');
  cloth.width = cloth.height = 96;
  const pen = cloth.getContext('2d');
  const step = 2 + Math.floor(random() * 3);
  const repeat = [4, 6, 8, 12][Math.floor(random() * 4)];
  const slant = random() < .5 ? 1 : -1;
  const herringbone = random() < .4;
  const light = ['#0f0d0c', '#100f0d', '#0c0b0a'][Math.floor(random() * 3)];
  pen.fillStyle = '#050404';
  pen.fillRect(0, 0, 96, 96);
  for (let j = 0; j * step < 96; j++) {
    for (let i = 0; i * step < 96; i++) {
      const warp = herringbone ? Math.abs(i % 8 - 4) : i;
      const face = (warp + slant * j) % repeat === 0;
      pen.fillStyle = face ? light : random() < .3 ? '#080706' : '#060505';
      pen.fillRect(i * step, j * step, step, step);
      if (face) {
        pen.fillStyle = '#191512';
        pen.fillRect(i * step, j * step, 1, 1);
      }
    }
  }
  return `url(${cloth.toDataURL()})`;
}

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

export function startIntro(root) {
  const params = new URLSearchParams(location.search);
  const seed = /^\d+$/.test(params.get('seed')) ? Number(params.get('seed')) >>> 0 : crypto.getRandomValues(new Uint32Array(1))[0];
  const family = /^(?:[1-9]|10)$/.test(params.get('trim')) ? Number(params.get('trim')) : 1 + Math.floor(stream(seed)() * 10);
  const canvas = selector => root.querySelector(selector);
  const trim = canvas('.trim canvas');
  const towel = canvas('.towel');
  const paired = matchMedia('(min-width: 901px)');
  const weave = () => weaveTowel(towel, seed, paired.matches);
  paired.addEventListener('change', weave);
  weave();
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

  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const random = stream(seed ^ 0x12e5);
  const draw = [...root.querySelectorAll('.candle')].map(el => taper(el.getContext('2d'), random));
  draw.push(trefoil(canvas('.knot canvas').getContext('2d'), random));
  let timer;
  function paint() {
    const time = calm.matches ? 0 : performance.now();
    for (const frame of draw) frame(time);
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
