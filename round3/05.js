// A letter between the two sewn ends of a towel: birds, a tree in a pot and
// eight-pointed stars, in cross-stitch on black.

const MADE = [['Lantern', './lantern/'], ['Gunfight', './gunfight/'], ['ChinaRL', './chinarl/'], ['szczja', './szczja/app/index.html'], ['Ruthenian', './ruthenian/']];
const links = (all) => all.map(([name, href]) => `<a href="${href}">${name}</a>`).join('');

const INK = { '#': '#e8e2d2', g: '#cfb53b', c: '#b87333' };
const CELL = 4; // pixels to a stitch
const flip = (rows) => rows.map(row => [...row].reverse().join(''));

const BIRD = [
  '...........##..',
  '..........####.',
  '..........#.###',
  '#.........####.',
  '##.......####..',
  '###.....#####..',
  '.####..######..',
  '..##########...',
  '...#ggggg###...',
  '....#ggg###....',
  '.....#####.....',
  '......c.c......',
  '.....cc.cc.....',
];
// The left half of the tree, with its stem.
const TREE = [
  '.........g',
  '........gg',
  '.........g',
  '......#..#',
  '.....##..#',
  '......##.#',
  '..g....###',
  '.ggg.....#',
  '..g.##...#',
  '..#..##..#',
  '...#..##.#',
  '....#..###',
  '.....#...#',
  '......#..#',
  '.......#.#',
  '........##',
  '.........#',
  '.....ccccc',
  '......cccc',
  '......cccc',
  '.......ccc',
  '.....ccccc',
].map(row => row + [...row].reverse().slice(1).join(''));
const STAR = Array.from({ length: 13 }, (_, y) => Array.from({ length: 13 }, (_, x) => {
  const a = Math.abs(x - 6), b = Math.abs(y - 6), low = Math.min(a, b), far = Math.max(a, b) - low;
  return a + b === 0 ? 'g' : low > 0 && low < 4 && far > 0 && far < 4 ? '#' : '.';
}).join(''));
// The small cross of the schema, on its step.
const CROSS = ['...#...', '..###..', '...#...', '#######', '...#...', '...#...', '.##....', '...##..', '...#...', '...#...', '.ccccc.', 'ccccccc'];

function stitch(pen, x, y, ink) {
  pen.fillStyle = ink;
  for (const [a, b] of [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]]) pen.fillRect(x * CELL + a, y * CELL + b, 1, 1);
}
function sew(pen, rows, x, y) {
  rows.forEach((row, j) => [...row].forEach((c, i) => { if (c !== '.') stitch(pen, x + i, y + j, INK[c]); }));
}
/** A canvas as wide as the page, one stitch to every four pixels, counted from its middle. */
function towel(canvas, high) {
  const wide = Math.floor(document.documentElement.clientWidth / CELL) | 1;
  canvas.width = wide * CELL; canvas.height = high * CELL;
  canvas.style.width = `${wide * CELL}px`; canvas.style.height = `${high * CELL}px`;
  return { pen: canvas.getContext('2d'), wide, middle: wide >> 1 };
}
/** A hem: a wave of stitches with a knot in every hollow. */
function hem(pen, wide, middle, y, up) {
  for (let x = 0; x < wide; x++) {
    const k = Math.abs(x - middle) % 8, rise = k < 4 ? k : 8 - k;
    stitch(pen, x, y + (up ? 4 - rise : rise), INK['#']);
    if (k === 4) stitch(pen, x, y + (up ? 3 : 1), INK.g);
  }
}

export function mount(root) {
  root.id = 'letter';
  root.innerHTML = `<style>
    body { padding: 0; overflow-x: hidden; background: #050404; }
    #letter { display: flex; flex-direction: column; max-width: none; min-height: 100vh; margin: 0; padding: 0 0 62px; color: #cbc3b3; }
    #letter nav { justify-content: flex-start; gap: 6px; padding: 18px clamp(16px, 6vw, 88px); }
    #letter nav a { padding: 9px 11px; font: 400 13px/1 var(--mono); letter-spacing: 0; text-transform: none; color: #e8e2d2; background: none; border: 1px dashed #6b655a; box-shadow: none; }
    #letter nav a:hover { color: #050404; background: #cfb53b; border-color: #cfb53b; }
    #letter canvas { display: block; flex: none; align-self: center; image-rendering: pixelated; }
    #letter article { width: min(100%, 660px); margin: auto; padding: 34px 22px; font: 400 21px/1.55 var(--ustav); }
    #letter h1 { margin: 0 0 20px; font: 400 34px/1.1 var(--ustav); letter-spacing: .02em; color: #e8e2d2; }
    #letter p { margin: 0 0 16px; }
    #letter article a { color: #e8e2d2; text-decoration: underline dashed #b87333 1px; text-underline-offset: 5px; }
    #letter article a:hover { color: #050404; background: #cfb53b; }
    #letter .by { margin: 26px 0 0; text-align: right; }
    @media (max-width: 600px) { #letter nav { padding: 14px 16px; } #letter nav a { padding: 11px 9px; } #letter article { font-size: 19px; padding-block: 28px; } }
  </style>
  <nav aria-label="Things I made">${links(MADE)}</nav>
  <canvas class="head" aria-hidden="true"></canvas>
  <article>
    <h1>MOGY.LA</h1>
    <p>Greetings! I am glad you have found my website.</p>
    <p>I like to make things out of code and out of words. Some of them are games, some of them sing, and one is a language with its own dictionary. They all open in your browser, from the buttons at the top.</p>
    <p>The borders here are pixels. On the <a href="./embroidery.html">embroidery page</a>, the computer works them one stitch at a time. There are also my <a href="./lab.html">experiments</a>, and an <a href="./#archive">archive</a> of what was here before.</p>
    <p>Thank you, and have a nice day.</p>
    <p class="by"><span class="gold">gold</span> <span class="silver">silver</span> <span class="copper">copper</span></p>
  </article>
  <canvas class="foot" aria-hidden="true"></canvas>`;

  let eye = null, shut = false, seen = 0;
  function draw() {
    if (seen === document.documentElement.clientWidth) return;
    seen = document.documentElement.clientWidth;
    const head = towel(root.querySelector('.head'), 36), foot = towel(root.querySelector('.foot'), 5);
    hem(head.pen, head.wide, head.middle, 0, false); hem(head.pen, head.wide, head.middle, 31, true);
    sew(head.pen, TREE, head.middle - 9, 7);
    // From the tree outwards, the same on either side, for as long as there is cloth.
    const row = [[BIRD, 16], [CROSS, 17], [STAR, 12], [BIRD, 16], [TREE, 7]];
    for (let at = 13, n = 0; ; n++) {
      const [rows, y] = row[n % row.length], long = rows[0].length;
      if (at + long > head.middle) break;
      // The first bird looks at the tree in the middle, the second at the next one. A cross is never turned.
      const [right, left] = rows === CROSS ? [rows, rows] : n % row.length === 3 ? [rows, flip(rows)] : [flip(rows), rows];
      sew(head.pen, right, head.middle + at, y); sew(head.pen, left, head.middle - at - long + 1, y);
      at += long + 4;
    }
    hem(foot.pen, foot.wide, foot.middle, 0, true);
    eye = { pen: head.pen, x: head.middle - 13 - 15 + 1 + 11, y: 18 };
  }
  draw();
  addEventListener('resize', draw);
  // One bird blinks.
  let timer = 0;
  const blink = () => {
    shut = !shut;
    if (shut) stitch(eye.pen, eye.x, eye.y, INK['#']); else eye.pen.clearRect(eye.x * CELL, eye.y * CELL, CELL, CELL);
    timer = setTimeout(blink, shut ? 170 : 5200);
  };
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) timer = setTimeout(blink, 3000);
  return () => { clearTimeout(timer); removeEventListener('resize', draw); };
}
