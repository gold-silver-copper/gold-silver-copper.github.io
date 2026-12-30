// A leaf that opens like a pair of doors: the bookmark hangs in the middle
// between two candles, and a rushnyk lies over it as it would over an icon.

const BONE = '#e8e2d2', GOLD = '#dcba67', COPPER = '#c5824f', SHADE = '#69503a', BLACK = '#050404';
const INK = { '#': BONE, g: GOLD, c: COPPER };
const links = (all) => all.map(([name, href]) => `<a href="${href}">${name}</a>`).join('');
const MADE = links([['Lantern', './lantern/'], ['Gunfight', './gunfight/'], ['ChinaRL', './chinarl/'], ['szczja', './szczja/app/index.html'], ['Ruthenian', './ruthenian/']]);
const APART = links([['Embroidery', './embroidery.html'], ['Lab', './lab.html'], ['Archive', './#archive']]);

// The folk pieces, or half of each: a bird, a tree in its pot, a tulip and a star.
const flip = (rows) => rows.map(row => [...row].reverse().join(''));
const whole = (rows) => rows.map(row => row + [...row].reverse().slice(1).join(''));
const BIRD = ['...........##..', '..........####.', '..........#.###', '#.........####.', '##.......####..', '###.....#####..', '.####..######..', '..##########...', '...#ggggg###...', '....#ggg###....', '.....#####.....', '......c.c......', '.....cc.cc.....'];
const TREE = whole(['.........g', '........gg', '.........g', '......#..#', '.....##..#', '......##.#', '..g....###', '.ggg.....#', '..g.##...#', '..#..##..#', '...#..##.#', '....#..###', '.....#...#', '......#..#', '.......#.#', '........##', '.........#', '.....ccccc', '......cccc', '......cccc', '.......ccc', '.....ccccc']);
const TULIP = whole(['.....gg', '#...#gg', '##..##g', '###.##g', '.######', '..#####', '...###c', '....##c', '......c', '..cc..c', '.cccc.c', '...cccc', '......c']);
const STAR = Array.from({ length: 13 }, (_, y) => Array.from({ length: 13 }, (_, x) => {
  const a = Math.abs(x - 6), b = Math.abs(y - 6), low = Math.min(a, b), far = Math.max(a, b) - low;
  return a + b === 0 ? 'g' : low > 0 && low < 4 && far > 0 && far < 4 ? '#' : '.';
}).join(''));

/** Cloth for counted stitches, `CELL` pixels to each. */
const CELL = 4;
function linen(canvas, wide, high) {
  canvas.width = wide * CELL; canvas.height = high * CELL;
  canvas.style.width = `${wide * CELL}px`; canvas.style.height = `${high * CELL}px`;
  const pen = canvas.getContext('2d');
  const stitch = (x, y, ink = BONE) => {
    if (x < 0 || y < 0 || x >= wide || y >= high) return;
    pen.fillStyle = ink;
    for (const [a, b] of [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]]) pen.fillRect(x * CELL + a, y * CELL + b, 1, 1);
  };
  const sew = (rows, x, y) => rows.forEach((row, j) => [...row].forEach((c, i) => { if (c !== '.') stitch(x + i, y + j, INK[c]); }));
  /** A wave with a knot in every hollow, counted from the middle. */
  const hem = (from, to, y, up) => {
    const middle = (from + to) >> 1;
    for (let x = from; x <= to; x++) {
      const k = Math.abs(x - middle) % 8, rise = k < 4 ? k : 8 - k;
      stitch(x, y + (up ? 4 - rise : rise));
      if (k === 4) stitch(x, y + (up ? 3 : 1), GOLD);
    }
  };
  return { stitch, sew, hem };
}

/**
 * Sews a border round `holder`, two pixels to a stitch, and again when its size changes.
 * `side(put, length)` works one side and `corner(put)` one corner: `put(u, v, ink)` counts
 * v inwards from the outer edge.
 */
function border(holder, deep, side, corner, last) {
  const canvas = holder.querySelector('canvas'), pen = canvas.getContext('2d');
  const draw = () => {
    const w = Math.floor(holder.clientWidth / 2), h = Math.floor(holder.clientHeight / 2);
    if (w < deep * 3 || h < deep * 3 || (canvas.width === w && canvas.height === h)) return;
    canvas.width = w; canvas.height = h; canvas.style.width = `${w * 2}px`; canvas.style.height = `${h * 2}px`;
    const put = (x, y, ink) => { pen.fillStyle = ink; pen.fillRect(x, y, 1, 1); };
    side((u, v, ink) => put(deep + u, v, ink), w - 2 * deep);
    side((u, v, ink) => put(deep + u, h - 1 - v, ink), w - 2 * deep);
    side((u, v, ink) => put(v, deep + u, ink), h - 2 * deep);
    side((u, v, ink) => put(w - 1 - v, deep + u, ink), h - 2 * deep);
    for (const right of [false, true]) for (const low of [false, true]) corner((x, y, ink) => put(right ? w - 1 - x : x, low ? h - 1 - y : y, ink));
    last?.(put, w, h);
  };
  const watch = new ResizeObserver(draw);
  watch.observe(holder); draw();
  return () => watch.disconnect();
}

/** A plait of three cords. Each goes over one and under the next. */
function plait(put, length, inks) {
  const turns = Math.max(1, Math.round(length / 34));
  for (let u = 0; u < length; u++) {
    const cords = [0, 1, 2].map(k => { const a = (u + 0.5) / length * turns * 2 * Math.PI + k * 2 * Math.PI / 3; return { k, v: Math.round(7 + 4 * Math.sin(a)), z: Math.sin(2 * a) }; }).sort((a, b) => a.z - b.z);
    for (const { k, v } of cords) {
      for (const d of [-2, 2]) put(u, v + d, BLACK);
      for (const d of [-1, 0, 1]) put(u, v + d, d === 1 ? SHADE : inks[k]);
      if ((u + k) % 3 === 0) put(u, v, BLACK);
    }
    for (const v of [0, 14]) put(u, v, u % 4 === 3 ? BLACK : SHADE);
  }
}
function boss(put) {
  for (let y = 0; y < 15; y++) for (let x = 0; x < 15; x++) {
    const edge = Math.max(Math.abs(x - 7), Math.abs(y - 7));
    if (edge === 7) put(x, y, GOLD);
    else if (edge < 7 && 'g#'.includes(STAR[y - 1][x - 1])) put(x, y, x === 7 && y === 7 ? GOLD : BONE);
  }
}

/** The rushnyk: two ends that hang down and, where there is room for both, the folds between them. */
function rushnyk(canvas, room, crown) {
  const both = room >= 604, end = 57, wide = both ? 151 : end, { stitch, sew, hem } = linen(canvas, wide, 50);
  for (const left of both ? [0, wide - end] : [0]) {
    for (let y = 0; y < 38; y++) for (const x of [0, end - 1]) stitch(left + x, y, y % 4 === 3 ? GOLD : BONE);
    for (let x = 2; x < end - 2; x++) if (x % 2 === 0) { stitch(left + x, 1, COPPER); stitch(left + x, 4, COPPER); }
    sew(TREE, left + 19, 13); sew(BIRD, left + 2, 22); sew(flip(BIRD), left + 40, 22);
    sew(crown, left + 3, 7); sew(crown, left + 41, 7);
    hem(left, left + end - 1, 37, true);
    for (let x = 0; x < end; x += 2) for (let y = 43; y < 47 + (x % 8 === 4 ? 2 : 0); y++) stitch(left + x, y, x % 8 === 4 ? GOLD : COPPER);
  }
  if (both) for (let x = end; x < wide - end; x++) {
    const sag = Math.round(5 * Math.sin((x - end + 0.5) / (wide - 2 * end) * Math.PI));
    [BONE, COPPER, null, BONE, null, COPPER, BONE].forEach((ink, k) => { if (ink && (ink === BONE || x % 2)) stitch(x, k * 1.5 + sag | 0, ink); });
    if ((x - end) % 6 === 0) stitch(x, 12 + sag, GOLD);
  }
}

export function mount(root, kit) {
  root.id = 'leaf';
  root.innerHTML = `<style>
    body { padding: 0; background: #050404; }
    #leaf { position: relative; max-width: none; min-height: 100vh; min-height: 100svh; margin: 0; color: #e2dac7; }
    #leaf canvas { display: block; image-rendering: pixelated; }
    #leaf .trim { position: absolute; inset: 10px 10px 54px; pointer-events: none; }
    #leaf h1 { margin: 0; }
    #leaf .mark { width: 100%; height: auto; }
    #leaf .candle { width: 26px; height: 70px; flex: none; }
    #leaf .knot { width: 40px; height: 40px; flex: none; }
    #leaf .author { margin: 16px 0 0; font: 700 12px/1.4 var(--mono); letter-spacing: .1em; }
    #leaf .author i { font-style: normal; color: #dcba67; } #leaf .author i:last-child { color: #c5824f; }
    #leaf p { margin: 0; font: 400 clamp(20px, 1.7vw, 25px)/1.5 Georgia, 'Times New Roman', serif; text-wrap: pretty; }
    #leaf a:focus-visible { outline: 2px solid #dcba67; outline-offset: 3px; }
    #leaf { display: grid; grid-template: auto 1fr / minmax(0, 1fr) auto minmax(0, 1fr); gap: 26px clamp(26px, 4vw, 62px); padding: 62px clamp(58px, 7vw, 112px) 106px; }
    #leaf .made { grid-column: 1 / -1; gap: 12px; }
    /* A button cut from the same grid: its corners are one pixel short. */
    #leaf nav a { margin: 2px; padding: 8px 12px; font: 400 14px/1 var(--mono); letter-spacing: 0; text-transform: none; color: #e8e2d2; background: #050404; border: 0; box-shadow: 0 -2px #69503a, 0 2px #69503a, -2px 0 #69503a, 2px 0 #69503a; }
    #leaf nav a:hover { color: #050404; background: #dcba67; box-shadow: 0 -2px #dcba67, 0 2px #dcba67, -2px 0 #dcba67, 2px 0 #dcba67; }
    #leaf .towel { grid-area: 2 / 1 / 3 / 4; justify-self: center; align-self: start; }
    #leaf .middle { grid-area: 2 / 2; display: flex; align-items: flex-end; align-self: start; gap: 20px; padding-top: 80px; }
    #leaf .cloth { width: clamp(84px, 11.6vh, 112px); height: auto; }
    #leaf .name { grid-area: 2 / 1; width: min(100%, 420px); justify-self: end; padding-top: 262px; text-align: right; }
    #leaf .words { grid-area: 2 / 3; width: min(100%, 420px); padding-top: 252px; }
    #leaf .apart { justify-content: flex-end; gap: 10px; margin-top: 34px; }
    #leaf .knot { margin-top: 28px; }
    @media (max-width: 900px) {
      #leaf { grid-template: auto auto auto 1fr / 64px minmax(0, 1fr); gap: 18px 16px; padding: 50px 46px 98px; }
      #leaf .made { justify-content: center; gap: 6px; } #leaf nav a { padding: 11px 8px; font-size: 13px; }
      #leaf .towel { grid-area: 2 / 1 / 3 / 3; }
      #leaf .middle { grid-area: 3 / 1 / 5 / 2; flex-wrap: wrap; gap: 14px 12px; width: 64px; padding-top: 6px; }
      #leaf .cloth { order: -1; width: 64px; }
      #leaf .name { grid-area: 3 / 2; justify-self: start; padding-top: 6px; text-align: left; } #leaf .author { font-size: 10px; letter-spacing: 0; }
      #leaf .words { grid-area: 4 / 2; padding: 0; } #leaf p { font-size: 18px; }
      #leaf .apart { justify-content: flex-start; gap: 6px; margin-top: 18px; }
    }
    @media (max-width: 480px) { #leaf { padding-inline: 44px; } #leaf .trim { inset: 5px 5px 54px; } #leaf nav a { padding-inline: 6px; } }
  </style>
  <div class="trim" aria-hidden="true"><canvas></canvas></div>
  <nav class="made" aria-label="Things I made">${MADE}</nav>
  <canvas class="towel" aria-hidden="true"></canvas>
  <div class="name"><h1 aria-label="MOGY.LA">${kit.mark()}</h1><div class="author"><i>Gold</i> · Silver · <i>Copper</i></div><nav class="apart" aria-label="Also here">${APART}</nav></div>
  <div class="middle">${kit.candle()}${kit.cloth()}${kit.candle()}</div>
  <div class="words"><p>I write programs to play with words, from a dictionary of Ruthenian to a Lisp of my own. When I get tired of words, I make games.</p>${kit.knot()}</div>`;
  const inks = [[BONE, GOLD, COPPER], [GOLD, COPPER, BONE], [BONE, COPPER, GOLD], [BONE, BONE, GOLD]][Math.floor(kit.random() * 4)];
  const crown = kit.random() < 0.5 ? STAR : TULIP, towel = root.querySelector('.towel');
  const hang = () => rushnyk(towel, innerWidth > 900 ? 604 : 0, crown);
  hang(); addEventListener('resize', hang);
  const unpick = border(root.querySelector('.trim'), 15, (put, length) => plait(put, length, inks), boss);
  return () => { unpick(); removeEventListener('resize', hang); };
}
