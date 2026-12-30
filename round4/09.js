// A leaf laid out like a corner with a table in it: candles stand on the
// rushnyk, and the bookmark hangs beside them from the border.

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

/** Lozenges in counted steps, with a tooth of copper in every gap. */
function lozenges(put, length, kinds) {
  const count = Math.max(1, Math.round(length / 21) | 1), long = length / count;
  for (let u = 0; u < length; u++) for (const v of [0, 16]) put(u, v, u % 2 ? SHADE : BONE);
  for (let i = 0; i <= count; i++) {
    const gap = Math.round(i * long);
    for (let v = 0; v < 4; v++) for (let d = v - 3; d <= 3 - v; d++) if (gap + d >= 0 && gap + d < length) { put(gap + d, v + 2, COPPER); put(gap + d, 14 - v, COPPER); }
    if (gap > 0 && gap < length) put(gap, 8, GOLD);
    if (i === count) break;
    const middle = Math.round((i + 0.5) * long - 0.5), kind = kinds[Math.min(i, count - 1 - i) % kinds.length];
    for (let dv = -6; dv <= 6; dv++) for (let du = -8; du <= 8; du++) {
      const a = Math.abs(du), b = Math.abs(dv), r = a + b;
      let ink = r === 6 ? BONE : r === 8 && b < 6 && a > 2 ? SHADE : null;
      if (r < 6) {
        if (kind === 0) ink = a === 0 || b === 0 ? r < 4 ? GOLD : null : null;
        else if (kind === 1) ink = r === 4 ? COPPER : r < 2 ? GOLD : null;
        else ink = a === b && a < 3 ? BONE : r === 4 ? GOLD : null;
      }
      if (ink) put(middle + du, 8 + dv, ink);
    }
  }
}
function potent(put) {
  for (let y = 0; y < 17; y++) for (let x = 0; x < 17; x++) {
    const a = Math.abs(x - 8), b = Math.abs(y - 8), far = Math.max(a, b), near = Math.min(a, b);
    if (far === 8) put(x, y, (x + y) % 2 ? SHADE : BONE);
    else if ((near < 2 && far < 6) || (far === 6 && near < 4)) put(x, y, near === 0 && far < 6 ? GOLD : BONE);
    else if (a === b && a > 2 && a < 6) put(x, y, COPPER);
  }
}

/** The rushnyk along the table: from its middle outwards the same on both sides, then points and tassels. */
function table(canvas, room, row) {
  const wide = (Math.floor(room / CELL) - 1) | 1, mid = wide >> 1, { stitch, sew, hem } = linen(canvas, wide, 46);
  hem(0, wide - 1, 0, false); hem(0, wide - 1, 31, true);
  sew(TREE, mid - 9, 7);
  for (let at = 13, n = 0; ; n++) {
    const piece = row[n % row.length], long = piece[0].length, y = 29 - piece.length;
    if (at + long > mid) break;
    // A bird looks at the tree that is nearest to it.
    const [right, left] = piece === BIRD && n % row.length > row.length / 2 ? [piece, flip(piece)] : [flip(piece), piece];
    sew(right, mid + at, y); sew(left, mid - at - long + 1, y);
    at += long + 4;
  }
  for (let x = 0; x < wide; x++) {
    const k = Math.abs(x - mid) % 16, d = Math.min(k, 16 - k);
    if (d < 6) { stitch(x, 42 - d, d ? COPPER : GOLD); if (d < 3) stitch(x, 39 - d, BONE); }
    if (d === 0) { stitch(x, 43, GOLD); stitch(x, 44, COPPER); stitch(x, 45, COPPER); }
    else if (d === 8) for (let y = 37; y < 42; y++) stitch(x, y, y === 37 ? GOLD : SHADE);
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
    #leaf { --side: clamp(66px, 8vw, 132px); display: grid; grid-template: auto 1fr auto auto / minmax(0, 1fr) auto; column-gap: clamp(36px, 8vw, 130px); padding: 66px var(--side) 90px; }
    /* One narrow strip, cut into five by the thread. */
    #leaf .made { justify-self: start; justify-content: flex-start; gap: 0; border: solid #69503a; border-width: 1px 0; }
    #leaf nav a { padding: 10px 15px; font: 400 14px/1 var(--mono); letter-spacing: 0; text-transform: none; color: #e8e2d2; background: none; border: 0; box-shadow: none; }
    #leaf .made a + a { border-left: 1px dotted #987a49; }
    #leaf nav a:hover { color: #050404; background: #e8e2d2; }
    #leaf article { grid-area: 2 / 1; align-self: center; padding: 30px 0; }
    #leaf h1 { width: min(100%, 620px); }
    #leaf p { max-width: 31em; margin-top: 34px; }
    #leaf .cloth { grid-area: 1 / 2 / 4 / 3; align-self: start; width: clamp(80px, 11.4vh, 118px); height: auto; margin-top: -20px; }
    #leaf .shelf { grid-area: 3 / 1; display: flex; align-items: flex-end; gap: 26px; }
    #leaf .shelf nav { align-items: center; justify-content: flex-start; gap: 0 6px; padding-bottom: 14px; }
    #leaf .shelf nav a { padding-inline: 10px; color: #dcba67; } #leaf .shelf nav a:hover { color: #050404; background: #dcba67; }
    #leaf .towel { grid-area: 4 / 1 / 5 / 3; display: flex; justify-content: center; min-width: 0; margin-inline: calc(48px - var(--side)); overflow: hidden; }
    @media (max-width: 760px) {
      #leaf { --side: 54px; grid-template: auto auto auto auto / minmax(0, 1fr) 64px; column-gap: 16px; padding-top: 58px; }
      #leaf .made { grid-area: 1 / 1 / 2 / 3; justify-self: center; justify-content: center; margin-bottom: 22px; } #leaf nav a { padding: 12px 8px; font-size: 13px; }
      #leaf .cloth { grid-area: 2 / 2; width: 64px; margin: 0; }
      #leaf article { padding: 0 0 24px; align-self: start; } #leaf p { margin-top: 20px; font-size: 18px; line-height: 1.45; } #leaf .author { font-size: 10px; letter-spacing: 0; }
      #leaf .shelf { grid-area: 3 / 1 / 4 / 3; justify-content: space-between; gap: 4px; } #leaf .shelf nav { justify-content: center; gap: 0; } #leaf .shelf nav a { padding-inline: 5px; }
    }
    @media (max-width: 480px) { #leaf { --side: 49px; } #leaf .trim { inset: 5px 5px 54px; } #leaf .towel { margin-inline: calc(41px - var(--side)); } }
  </style>
  <div class="trim" aria-hidden="true"><canvas></canvas></div>
  <nav class="made" aria-label="Things I made">${MADE}</nav>
  ${kit.cloth()}
  <article><h1 aria-label="MOGY.LA">${kit.mark()}</h1><div class="author"><i>Gold</i> · Silver · <i>Copper</i></div>
    <p>I write programs to play with words, from a dictionary of Ruthenian to a Lisp of my own. When I get tired of words, I make games.</p></article>
  <div class="shelf">${kit.candle()}<nav aria-label="Also here">${kit.knot()}${APART}</nav>${kit.candle()}</div>
  <div class="towel" aria-hidden="true"><canvas></canvas></div>`;
  const row = [[BIRD, STAR, TULIP, BIRD, TREE], [BIRD, TULIP, STAR, BIRD, TREE], [BIRD, STAR, STAR, BIRD, TREE]][Math.floor(kit.random() * 3)];
  const kinds = [[0, 1, 2], [1, 0, 1, 2], [2, 0], [0, 0, 1]][Math.floor(kit.random() * 4)];
  const towel = root.querySelector('.towel');
  let laid = 0;
  const lay = () => { if (towel.clientWidth !== laid) { laid = towel.clientWidth; table(towel.firstElementChild, laid, row); } };
  const watch = new ResizeObserver(lay);
  watch.observe(towel); lay();
  const unpick = border(root.querySelector('.trim'), 17, (put, length) => lozenges(put, length, kinds), potent);
  return () => { unpick(); watch.disconnect(); };
}
