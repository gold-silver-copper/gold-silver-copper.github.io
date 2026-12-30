// A monogram: M O G Y stand about the cross where the schema has IC XC NI KA.

const MADE = [['Lantern', './lantern/'], ['Gunfight', './gunfight/'], ['ChinaRL', './chinarl/'], ['szczja', './szczja/app/index.html'], ['Ruthenian', './ruthenian/']];
const APART = [['Full embroidery', './embroidery.html'], ['Experiments', './lab.html'], ['Archive', './#archive']];
const links = (all) => all.map(([name, href]) => `<a href="${href}">${name}</a>`).join('');

const BONE = '#e8e2d2', GOLD = '#cfb53b', COPPER = '#b87333';
const again = (row, n) => Array(n).fill(row);
const M = ['##.....##', '###...###', '####.####', '##.###.##', '##..#..##', ...again('##.....##', 6)];
const O = ['..#####..', '.##...##.', ...again('##.....##', 7), '.##...##.', '..#####..'];
const G = ['..#####..', '.##...##.', ...again('##.......', 3), '##..#####', ...again('##.....##', 3), '.##...##.', '..#####..'];
const Y = [...again('##.....##', 2), ...again('.##...##.', 2), '..##.##..', ...again('...###...', 6)];
const LA = [
  '....#.......###.',
  '....#......#...#',
  '....#......#...#',
  '....#......#####',
  '....#......#...#',
  '##..#......#...#',
  '##..#####..#...#',
];
const WIDE = 27, HIGH = 46;

/** The cross: its post, its three bars and its step. Each stitch once, from the top down. */
const CROSS = (() => {
  const cells = new Map(), bar = (x, y, w, h, ink) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) cells.set(`${x + i},${y + j}`, [x + i, y + j, ink]); };
  bar(12, 0, 3, 34, BONE); bar(10, 3, 7, 2, BONE); bar(0, 17, WIDE, 2, BONE);
  for (let x = 10; x < 17; x++) bar(x, 24 + Math.floor((x - 10) / 2), 1, 2, BONE);
  bar(10, 34, 7, 1, COPPER); bar(8, 35, 11, 1, COPPER);
  return [...cells.values()].sort((a, b) => a[1] - b[1] || a[0] - b[0]);
})();

/** One cross-stitch, three pixels each way. */
function stitch(pen, x, y, ink) {
  pen.clearRect(x * 3, y * 3, 3, 3);
  pen.fillStyle = ink;
  pen.fillRect(x * 3 + 1, y * 3 + 1, 1, 1);
  for (const [a, b] of [[0, 0], [2, 0], [0, 2], [2, 2]]) pen.fillRect(x * 3 + a, y * 3 + b, 1, 1);
}
const sew = (pen, rows, x, y, ink) => rows.forEach((row, j) => [...row].forEach((c, i) => { if (c === '#') stitch(pen, x + i, y + j, ink); }));

/** The ground: small crosses set far apart, every other row between those above. */
function ground() {
  const canvas = Object.assign(document.createElement('canvas'), { width: 48, height: 48 }), pen = canvas.getContext('2d');
  for (const [x, y] of [[8, 8], [32, 32]]) {
    pen.fillStyle = '#24201c';
    pen.fillRect(x + 3, y, 1, 9); pen.fillRect(x, y + 3, 7, 1); pen.fillRect(x + 2, y + 1, 3, 1);
    pen.fillStyle = '#33220f';
    pen.fillRect(x + 2, y + 9, 3, 1);
  }
  return `url(${canvas.toDataURL()})`;
}

export function mount(root) {
  root.id = 'mono';
  root.innerHTML = `<style>
    body { padding: 0; background: #050404 ${ground()} 0 0 / 96px 96px; image-rendering: pixelated; }
    #mono { display: grid; grid-template: auto 1fr / 1fr; max-width: 1120px; min-height: 100vh; margin: 0 auto; padding: 22px 32px 74px; color: #b8b0a0; }
    #mono nav { gap: 6px; }
    #mono nav.made { justify-content: flex-end; }
    #mono nav a { padding: 9px 11px; font: 400 13px/1 var(--mono); letter-spacing: 0; text-transform: none; color: #e8e2d2; background: #050404; border: 1px solid #5a554c; box-shadow: none; }
    #mono nav.made a { border-bottom-color: #b87333; }
    #mono nav a:hover { color: #050404; background: #b87333; border-color: #b87333; }
    #mono .page { display: grid; grid-template-columns: 243px minmax(0, 390px); gap: clamp(48px, 10vw, 136px); align-items: center; justify-content: center; }
    #mono canvas { display: block; width: 243px; height: 414px; image-rendering: pixelated; }
    #mono h1 { position: absolute; width: 1px; height: 1px; margin: 0; overflow: hidden; clip-path: inset(50%); }
    #mono .words { padding-left: 26px; border-left: 3px dotted #6b655a; }
    #mono p { margin: 0 0 18px; font: 400 15px/1.75 var(--mono); background: #050404; }
    #mono .first { font: 400 27px/1.35 var(--ustav); color: #e8e2d2; }
    #mono .also { justify-content: flex-start; margin-top: 26px; }
    @media (max-width: 760px) {
      #mono { padding: 14px 16px 70px; }
      #mono nav.made { justify-content: flex-start; }
      #mono nav a { padding: 11px 9px; }
      #mono .page { grid-template-columns: minmax(0, 1fr); gap: 34px; align-content: center; padding: 38px 0 20px; }
      #mono canvas { width: 162px; height: 276px; }
      #mono .words { padding-left: 16px; }
    }
  </style>
  <h1>MOGY.LA</h1>
  <nav class="made" aria-label="Things I made">${links(MADE)}</nav>
  <div class="page">
    <canvas width="${WIDE * 3}" height="${HIGH * 3}" role="img" aria-label="MOGY.LA, sewn about a cross"></canvas>
    <div class="words">
      <p class="first">I write programs the way other people sew.</p>
      <p>One stitch at a time, until there’s a game, a song or a grammar.</p>
      <p>Everything above opens in a browser. I’m glad you’re here.</p>
      <p><span class="gold">gold</span> <span class="silver">silver</span> <span class="copper">copper</span></p>
      <nav class="also" aria-label="Also here">${links(APART)}</nav>
    </div>
  </div>`;

  const pen = root.querySelector('canvas').getContext('2d');
  for (const [x, y, ink] of CROSS) stitch(pen, x, y, ink);
  sew(pen, M, 0, 4, BONE); sew(pen, O, 18, 4, BONE); sew(pen, G, 0, 21, BONE); sew(pen, Y, 18, 21, BONE);
  sew(pen, LA, 6, 39, GOLD);
  // One gold stitch goes down the post, and begins again at the top.
  const post = CROSS.filter(([x]) => x === 13);
  let n = 6;
  const step = () => {
    const [x, y, ink] = post[n];
    stitch(pen, x, y, ink);
    n = (n + 1) % post.length;
    stitch(pen, post[n][0], post[n][1], GOLD);
  };
  step();
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};
  const timer = setInterval(step, 700);
  return () => clearInterval(timer);
}
