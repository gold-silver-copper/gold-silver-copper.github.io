// A leaf with the bookmark on one side and, on the other, a rushnyk whose tree
// grows as tall as the page. A vine goes round them both.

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

/** A vine: one stem from corner to corner, and in each of its bends a flower, a berry or a leaf. */
function vine(put, length, kinds) {
  // An odd number of bends, so that a side is the same from either end.
  const bends = Math.max(1, Math.round(length / 24) | 1), long = length / bends;
  for (let u = 0; u < length; u++) {
    const v = Math.round(7 + 3.4 * Math.sin(u / long * Math.PI));
    put(u, v, BONE); put(u, v + 1, SHADE);
    for (const edge of [0, 14]) if (u % 3 !== 2) put(u, edge, SHADE);
  }
  for (let i = 0; i < bends; i++) {
    const middle = Math.round((i + 0.5) * long - 0.5), out = i % 2 ? -1 : 1, kind = kinds[Math.min(i, bends - 1 - i) % kinds.length];
    const at = (du, dv, ink) => { for (const s of du ? [-1, 1] : [1]) put(middle + s * du, 7 - out * dv, ink); };
    if (kind === 0) { at(0, 5, GOLD); at(0, 1, GOLD); at(1, 3, BONE); at(2, 3, GOLD); at(1, 4, BONE); at(1, 2, BONE); at(0, 4, BONE); at(0, 2, BONE); at(0, 3, COPPER); at(0, 0, SHADE); at(0, -1, SHADE); }
    else if (kind === 1) { for (const [du, dv] of [[0, 5], [0, 4], [1, 4], [2, 2], [2, 3], [3, 2]]) at(du, dv, COPPER); at(0, 2, GOLD); at(0, 1, SHADE); at(1, 1, SHADE); at(0, 0, SHADE); at(0, -1, SHADE); }
    else { for (let k = 0; k < 5; k++) { at(k, 5 - k, k % 2 ? GOLD : BONE); if (k < 3) at(k, 3 - k, COPPER); } at(0, 0, SHADE); at(0, -1, SHADE); }
    // Two small leaves on the far side of the bend.
    at(4, -5, COPPER); at(5, -4, COPPER); at(5, -5, COPPER);
  }
}
function rose(put) {
  for (let y = 0; y < 15; y++) for (let x = 0; x < 15; x++) {
    const a = Math.abs(x - 7), b = Math.abs(y - 7), r = Math.hypot(a, b), petal = Math.abs(Math.sin(4 * Math.atan2(b, a) + Math.PI / 2));
    if (r < 1.5) put(x, y, GOLD);
    else if (r > 2.4 && r < 6.6 && petal > 0.5) put(x, y, r < 3.8 ? COPPER : BONE);
    else if (a === 7 && b === 7) put(x, y, GOLD);
  }
}
/** Adam's head and his crossed bones, in the middle of the foot. */
function adam(put, w, h) {
  const x = w >> 1, y = h - 15, dot = (dx, dy, ink) => put(x + dx, y + dy, ink);
  for (let dy = 0; dy < 15; dy++) for (let dx = -19; dx <= 19; dx++) dot(dx, dy, BLACK);
  for (const s of [-1, 1]) {
    for (let i = -12; i <= 12; i++) for (const d of [0, 1]) dot(s * i, 7 + Math.round(i * 0.36) + d, d ? COPPER : BONE);
    for (const e of [-1, 1]) for (const [dx, dy] of [[13, 3], [14, 3], [13, 4], [14, 5], [14, 6], [13, 6], [15, 4], [15, 5]]) dot(s * e * dx, 7 + e * dy, BONE);
  }
  const skull = whole(['..####', '.#####', '######', '######', '#...##', '#...##', '##.##.', '.#####', '..####', '..#.#.', '..#.#.']);
  skull.forEach((row, dy) => [...row].forEach((c, i) => {
    const dx = i - 5;
    if (c === '#') { dot(dx, dy + 1, BONE); for (const [a, b] of [[-1, 0], [1, 0], [0, 1], [0, -1]]) if ((skull[dy + b]?.[i + a] ?? 'x') === 'x') dot(dx + a, dy + 1 + b, BLACK); }
    else dot(dx, dy + 1, BLACK);
  }));
}

/** The tree of life: a pot, a stem, and on every pair of boughs two birds, two stars or two tulips. */
function tree(canvas, high, kinds) {
  const wide = 57, mid = 28, { stitch, sew, hem } = linen(canvas, wide, high), foot = high - 14;
  hem(0, wide - 1, 0, false); hem(0, wide - 1, high - 5, true);
  for (let y = 6; y < high - 6; y++) for (const x of [0, wide - 1]) if (y % 4 !== 3) stitch(x, y, y % 4 === 1 ? GOLD : COPPER);
  [6, 4, 4, 3, 5].forEach((half, k) => { for (let x = -half; x <= half; x++) stitch(mid + x, foot + k, k === 1 && x % 2 ? GOLD : COPPER); });
  sew(STAR, mid - 6, 7);
  for (let y = 20; y < foot; y++) { stitch(mid, y); if (y % 5 === 2) for (const s of [-1, 1]) { stitch(mid + s, y, COPPER); stitch(mid + 2 * s, y - 1, COPPER); } }
  const boughs = Math.max(1, Math.floor((foot - 21) / 22)), apart = Math.floor((foot - 21) / boughs);
  for (let n = 0; n < boughs; n++) {
    const y = foot - 2 - n * apart, piece = [BIRD, STAR, TULIP][kinds[n % 3]];
    for (const s of [-1, 1]) {
      for (let i = 1; i <= 23; i++) stitch(mid + s * i, y - Math.round(7 * Math.sin(Math.min(1, i / 16) * Math.PI / 2)), i > 20 ? GOLD : BONE);
      const long = piece[0].length, near = piece === BIRD ? 8 : 10;
      sew(piece === BIRD && s > 0 ? flip(piece) : piece, s > 0 ? mid + near : mid - near - long + 1, y - 20);
    }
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
    #leaf { display: grid; grid-template: auto 1fr auto / auto minmax(0, 1fr) 228px; column-gap: clamp(34px, 5vw, 84px); padding: 60px clamp(58px, 6vw, 96px) 104px; }
    #leaf .cloth { grid-area: 1 / 1 / 4 / 2; width: clamp(96px, 14.6vh, 138px); height: auto; }
    #leaf .made { justify-content: flex-start; gap: 4px 22px; }
    /* A link is a hem: a row of stitches with the word over it. */
    #leaf nav a { padding: 8px 1px 9px; font: 400 18px/1 var(--ustav); letter-spacing: .01em; text-transform: none; color: #e8e2d2; background: repeating-linear-gradient(90deg, #c5824f 0 4px, transparent 4px 6px) 0 100% / 100% 2px no-repeat; border: 0; box-shadow: none; }
    #leaf nav a:hover { color: #dcba67; background-image: linear-gradient(#dcba67, #dcba67); }
    #leaf article { grid-area: 2 / 2; align-self: center; padding: 34px 0; }
    #leaf h1 { max-width: 520px; }
    #leaf p { max-width: 30em; margin-top: 40px; }
    #leaf p::first-letter { float: left; margin: 5px 9px 0 0; font: 400 3.05em/.84 var(--ustav); color: #dcba67; }
    #leaf .foot { grid-area: 3 / 2; display: flex; align-items: flex-end; justify-content: space-between; gap: 16px; }
    #leaf .foot nav { gap: 4px 20px; align-items: center; }
    #leaf .towel { grid-area: 1 / 3 / 4 / 4; position: relative; min-height: 344px; }
    #leaf .towel canvas { position: absolute; top: 0; left: 0; }
    @media (max-width: 980px) {
      #leaf { grid-template: auto auto auto auto / auto minmax(0, 1fr); column-gap: 18px; padding: 52px 50px 100px; }
      #leaf .made { grid-area: 1 / 1 / 2 / 3; justify-content: center; gap: 4px 16px; margin-bottom: 20px; }
      #leaf nav a { padding-block: 11px; font-size: 17px; }
      #leaf .cloth { grid-area: 2 / 1; width: 64px; }
      #leaf article { padding: 0; align-self: start; } #leaf p { margin-top: 22px; font-size: 18px; line-height: 1.45; } #leaf .author { font-size: 10px; letter-spacing: 0; }
      #leaf .foot { grid-area: 3 / 1 / 4 / 3; margin: 26px 0 22px; }
      #leaf .towel { grid-area: 4 / 1 / 5 / 3; width: 228px; height: 344px; justify-self: center; }
    }
    @media (max-width: 480px) { #leaf { padding-inline: 44px; } #leaf .trim { inset: 5px 5px 54px; } #leaf .foot { gap: 6px; } #leaf .foot nav { gap: 2px 12px; } }
  </style>
  <div class="trim" aria-hidden="true"><canvas></canvas></div>
  ${kit.cloth()}
  <nav class="made" aria-label="Things I made">${MADE}</nav>
  <article><h1 aria-label="MOGY.LA">${kit.mark()}</h1><div class="author"><i>Gold</i> · Silver · <i>Copper</i></div>
    <p>I write programs to play with words, from a dictionary of Ruthenian to a Lisp of my own. When I get tired of words, I make games. I am glad you have found my page.</p></article>
  <div class="foot">${kit.candle()}<nav aria-label="Also here">${kit.knot()}${APART}</nav>${kit.candle()}</div>
  <div class="towel" aria-hidden="true"><canvas></canvas></div>`;
  const deal = () => { const all = [0, 1, 2]; for (let i = 2; i > 0; i--) { const j = Math.floor(kit.random() * (i + 1)); [all[i], all[j]] = [all[j], all[i]]; } return all; };
  const kinds = deal(), perched = deal(), towel = root.querySelector('.towel');
  let tall = 0;
  const grow = () => { const high = Math.floor(towel.clientHeight / CELL); if (high !== tall && high > 60) { tall = high; tree(towel.firstElementChild, high, perched); } };
  const watch = new ResizeObserver(grow);
  watch.observe(towel); grow();
  const unpick = border(root.querySelector('.trim'), 15, (put, length) => vine(put, length, kinds), rose, adam);
  return () => { unpick(); watch.disconnect(); };
}
