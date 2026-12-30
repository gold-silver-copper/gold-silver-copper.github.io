// A title page: a sewn frame, the small cross of the great schema with its
// two candles, a name and a few words.

const MADE = [['Lantern', './lantern/'], ['Gunfight', './gunfight/'], ['ChinaRL', './chinarl/'], ['szczja', './szczja/app/index.html'], ['Ruthenian', './ruthenian/']];
const APART = [['Full embroidery', './embroidery.html'], ['Experiments', './lab.html'], ['Archive', './#archive']];
const links = (all) => all.map(([name, href]) => `<a href="${href}">${name}</a>`).join('');

const INK = { '#': '#e8e2d2', a: '#8f887b', g: '#cfb53b', c: '#b87333', t: '#0d0c0b' };
const even = (row) => row + [...row].reverse().join('');
const odd = (row) => row + [...row].reverse().slice(1).join('');
const down = (rows) => [...rows, ...rows.slice(0, -1).reverse()];
const turned = (rows) => [...rows[0]].map((_, x) => rows.map(row => row[x]).join(''));

// Half of what is sewn, or a quarter: the rest is its reflection.
const BAND = down([
  '########',
  '........',
  'c......#',
  '......#.',
  '#....#.#',
  '.#..#.#g',
  '..##.#gg',
].map(even));
const CORNER = down([
  '#######',
  '#......',
  '#.c...#',
  '#....#.',
  '#...#.g',
  '#..#.gg',
  '#.#.ggg',
].map(odd));
const TWILL = ['t...', '...t', '..t.', '.t..'];

const LETTERS = {
  І: ['###', '.#.', '.#.', '.#.', '.#.', '.#.', '###'],
  С: ['.###.', '#...#', '#....', '#....', '#....', '#...#', '.###.'],
  Х: ['#...#', '#...#', '.#.#.', '..#..', '.#.#.', '#...#', '#...#'],
  Н: ['#...#', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
  И: ['#...#', '#...#', '#..##', '#.#.#', '##..#', '#...#', '#...#'],
  К: ['#...#', '#..#.', '#.#..', '##...', '#.#..', '#..#.', '#...#'],
  А: ['..#..', '.#.#.', '#...#', '#...#', '#####', '#...#', '#...#'],
};
const SKULL = ['..#####..', '.#######.', '#########', '#..###..#', '#..###..#', '####.####', '.#######.', '..#.#.#..', '..#.#.#..'];
const FLAMES = [['.g.', '.g.', 'g#g', '.g.'], ['...', '.g.', 'g#g', '.g.']];

function sew(pen, rows, x, y, ink) {
  rows.forEach((row, j) => [...row].forEach((c, i) => {
    if (c === '.') return;
    pen.fillStyle = ink ?? INK[c]; pen.fillRect(x + i, y + j, 1, 1);
  }));
}
function cloth(rows) {
  const canvas = Object.assign(document.createElement('canvas'), { width: rows[0].length, height: rows.length });
  sew(canvas.getContext('2d'), rows, 0, 0);
  return `url(${canvas.toDataURL()})`;
}

/** The cross on its hill, with the spear, the reed and the head of Adam. */
function cross(pen) {
  const bar = (ink, x, y, w, h) => { pen.fillStyle = ink; pen.fillRect(x, y, w, h); };
  const thread = (ink, x0, y0, x1, y1, thick = 1) => {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= n; i++) bar(ink, Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), 1, thick);
  };
  thread(INK.a, 27, 69, 20, 34); thread(INK.a, 47, 69, 54, 34);
  sew(pen, ['..#..', '..#..', '.###.', '.###.', '..#..'], 18, 29, INK['#']);
  sew(pen, ['.###.', '#####', '#####', '#####', '.###.'], 52, 29, INK.c);
  bar(INK['#'], 36, 4, 3, 66); bar(INK['#'], 30, 11, 15, 3); bar(INK['#'], 16, 23, 43, 3);
  thread(INK['#'], 28, 49, 46, 54, 3);
  // A line of couched gold down the middle of the satin.
  for (let y = 6; y < 68; y += 3) bar(INK.g, 37, y, 1, 1);
  for (let x = 18; x < 58; x += 3) bar(INK.g, x, 24, 1, 1);
  const hill = [[26, 70], [18, 75], [10, 80]];
  hill.forEach(([x, y], i) => {
    const to = i ? hill[i - 1][0] : 37, foot = i < 2 ? hill[i + 1][1] : 86;
    bar(INK.c, x, y, to - x + 1, 1); bar(INK.c, 74 - to, y, to - x + 1, 1);
    bar(INK.c, x, y, 1, foot - y); bar(INK.c, 74 - x, y, 1, foot - y);
  });
  bar(INK.c, 10, 86, 55, 1);
  sew(pen, SKULL, 33, 74);
  for (const [text, x, y] of [['ІС', 3, 12], ['ХС', 61, 12], ['НИ', 2, 42], ['КА', 62, 42]]) {
    let at = x;
    for (const c of text) { sew(pen, LETTERS[c], at, y, INK.g); at += LETTERS[c][0].length + 1; }
    if (y === 12) bar(INK.g, x, y - 3, at - x - 1, 1);
  }
  for (const x of [4, 70]) { bar(INK['#'], x, 77, 1, 9); bar(INK.c, x - 1, 86, 3, 1); }
}

export function mount(root) {
  root.id = 'title';
  root.innerHTML = `<style>
    body { padding: 0; background: #050404 ${cloth(TWILL)} 0 0 / 8px 8px; image-rendering: pixelated; }
    #title { position: relative; display: flex; flex-direction: column; align-items: center; justify-content: center; max-width: none; min-height: 100vh; margin: 0; padding: 60px 48px 108px; text-align: center; color: #b8b0a0; }
    #title .frame { position: absolute; inset: 14px 14px 62px; pointer-events: none; }
    #title .frame i { position: absolute; image-rendering: pixelated; }
    #title .n, #title .s { left: 26px; right: 26px; height: 26px; background: ${cloth(BAND)} center / 32px 26px repeat-x; }
    #title .w, #title .e { top: 26px; bottom: 26px; width: 26px; background: ${cloth(turned(BAND))} center / 26px 32px repeat-y; }
    #title .n { top: 0; } #title .s { bottom: 0; } #title .w { left: 0; } #title .e { right: 0; }
    #title .k { width: 26px; height: 26px; background: ${cloth(CORNER)} 0 0 / 26px 26px; }
    #title nav { gap: 6px; }
    #title nav a { padding: 9px 11px; font: 400 13px/1 var(--mono); letter-spacing: 0; text-transform: none; color: #e8e2d2; background: #050404; border: 1px solid #5a554c; box-shadow: none; }
    #title nav a:hover { color: #050404; background: #e8e2d2; }
    #title canvas { width: 150px; height: 180px; margin: 40px 0 22px; image-rendering: pixelated; }
    #title h1 { margin: 0; font: 400 46px/1 var(--ustav); letter-spacing: .04em; color: #e8e2d2; }
    #title .metals { margin: 10px 0 24px; font: 400 14px/1.4 var(--mono); letter-spacing: 0; text-shadow: none; }
    #title .words { max-width: 27em; margin: 0 0 28px; font: 400 15px/1.7 var(--mono); }
    @media (max-width: 600px) { #title { padding: 54px 42px 104px; } #title .frame { inset: 6px 6px 60px; } #title nav a { padding: 11px 9px; } #title canvas { margin-top: 30px; } }
  </style>
  <div class="frame" aria-hidden="true"><i class="n"></i><i class="s"></i><i class="w"></i><i class="e"></i><i class="k" style="left:0;top:0"></i><i class="k" style="right:0;top:0"></i><i class="k" style="left:0;bottom:0"></i><i class="k" style="right:0;bottom:0"></i></div>
  <nav aria-label="Things I made">${links(MADE)}</nav>
  <canvas width="75" height="90" aria-hidden="true"></canvas>
  <h1>MOGY.LA</h1>
  <p class="metals"><span class="gold">gold</span> <span class="silver">silver</span> <span class="copper">copper</span></p>
  <p class="words">I am glad you have found my website. I write games, music, languages and tools. The ones above run in your browser. Thank you, and have a nice day.</p>
  <nav aria-label="Also here">${links(APART)}</nav>`;

  const pen = root.querySelector('canvas').getContext('2d');
  cross(pen);
  // Only the two flames move, and not together.
  let n = 0;
  const burn = () => {
    pen.clearRect(3, 73, 3, 4); pen.clearRect(69, 73, 3, 4);
    sew(pen, FLAMES[n % 5 === 3 ? 1 : 0], 3, 73); sew(pen, FLAMES[n % 7 === 5 ? 1 : 0], 69, 73);
    n++;
  };
  burn();
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};
  const timer = setInterval(burn, 420);
  return () => clearInterval(timer);
}
