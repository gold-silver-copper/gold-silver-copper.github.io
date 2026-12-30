// The bead engine. Three closed curves assembled from shaded vectorballs.
const TAU = Math.PI * 2;
const { sin, cos } = Math;
const METALS = [
  ['#ffffed', '#fff0ae', '#d28a26', '#46150a', '#ffca6e'],
  ['#fff8dd', '#ff8752', '#b11306', '#330409', '#ff4425'],
  ['#ffffff', '#eee9d4', '#988e85', '#201014', '#bbaea5'],
];

function bead(colors) {
  const tile = document.createElement('canvas');
  tile.width = tile.height = 96;
  const p = tile.getContext('2d');
  const g = p.createRadialGradient(32, 25, 1, 47, 48, 47);
  colors.forEach((color, i) => g.addColorStop([0, .17, .47, .82, 1][i], color));
  p.fillStyle = g;
  p.beginPath();
  p.arc(48, 48, 47, 0, TAU);
  p.fill();
  p.fillStyle = '#fff';
  p.beginPath();
  p.ellipse(29, 24, 11, 6, -.65, 0, TAU);
  p.fill();
  return tile;
}

function ring(ctx, t) {
  ctx.save();
  ctx.rotate(-t * .054);
  ctx.strokeStyle = '#dda555';
  ctx.lineWidth = 2;
  for (const radius of [452, 458, 538]) {
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, TAU);
    ctx.stroke();
  }
  for (let i = 0; i < 180; i++) {
    ctx.rotate(TAU / 180);
    ctx.fillStyle = i % 15 ? '#d9a04a' : '#ff5427';
    ctx.fillRect(-1, 539, 3, i % 5 ? 5 : 15);
  }
  ctx.fillStyle = '#ffe1a0';
  ctx.font = 'bold 26px monospace';
  ctx.textAlign = 'center';
  const text = 'GOLD   +   SILVER   +   COPPER   +   '.repeat(3);
  for (const ch of text) {
    ctx.fillText(ch, 0, -488);
    ctx.rotate(TAU / text.length);
  }
  ctx.restore();
}

export function startIntro(root) {
  const ctx = root.querySelector('canvas').getContext('2d');
  const buttons = [...root.querySelectorAll('.cabinet button:not(#spin)')];
  const spin = root.querySelector('#spin');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const sprites = METALS.map(bead);
  let type = 0, t = .4, tilt = 0, aim = 0, playing = !calm.matches, last = 0, frame;
  let beads = [];
  ctx.translate(560, 560);

  function draw() {
    ctx.clearRect(-560, -560, 1120, 1120);
    ring(ctx, t);
    const angle = .35 * sin(t * .62) + tilt, roll = t * .21 - .32;
    const petals = [3, 5, 8][type], rose = type === 2;
    for (let i = 0; i < beads.length; i++) {
      const u = i * TAU / beads.length, wave = u * petals + t * .47;
      const phi = u * (rose ? 1 : 2) + roll;
      const radius = (rose ? 210 : 240) + (rose ? 143 : 114) * cos(wave);
      const x = radius * cos(phi), y = radius * sin(phi), z = 144 * sin(wave);
      const depth = z * cos(angle) + y * sin(angle), k = 1800 / (1800 - depth);
      const b = beads[i];
      b.x = x * k;
      b.y = (y * cos(angle) - z * sin(angle)) * k;
      b.z = depth;
      b.r = [39, 29, 23][type] * k;
      b.metal = i % 16 === 0 ? 2 : i % 16 < 5 ? 1 : 0;
    }
    beads.sort((a, b) => a.z - b.z);
    for (const { x, y, r, z, metal } of beads) {
      ctx.drawImage(sprites[metal], x - r, y - r, r * 2, r * 2);
      if (z < 0) {
        ctx.fillStyle = `rgba(28,4,0,${Math.min(.64, -z / 380)})`;
        ctx.beginPath();
        ctx.arc(x, y, r * .98, 0, TAU);
        ctx.fill();
      }
    }
  }
  function loop(now) {
    if (now - last >= 24) {
      t += Math.min(60, now - last) * .001;
      last = now;
      tilt += (aim - tilt) * .06;
      draw();
    }
    frame = requestAnimationFrame(loop);
  }
  function sync() {
    cancelAnimationFrame(frame);
    spin.textContent = playing ? 'Hold' : 'Spin';
    if (playing && !root.hidden && !document.hidden && !document.body.classList.contains('watching')) {
      frame = requestAnimationFrame(loop);
    }
  }
  function select(n) {
    type = n;
    beads = Array.from({ length: [192, 320, 512][n] }, () => ({}));
    root.querySelector('.count').textContent = `${beads.length} beads`;
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === type)));
    draw();
  }
  buttons.forEach((button, i) => button.onclick = () => select(i));
  spin.onclick = () => { playing = !playing; sync(); };
  root.onpointermove = e => { aim = (e.clientX / innerWidth - .5) * 1.6; };
  root.onpointerleave = () => { aim = 0; };
  calm.onchange = () => { playing = !calm.matches; sync(); };
  const observer = new MutationObserver(sync);
  observer.observe(root, { attributeFilter: ['hidden'] });
  observer.observe(document.body, { attributeFilter: ['class'] });
  document.addEventListener('visibilitychange', sync);
  select(0);
  sync();
}
