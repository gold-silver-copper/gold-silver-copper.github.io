// A sign for each project, a pair to face each other on the ends of the towel.
// '#' is bone, 'g' gold, 'c' copper.
export const BROAD = 51, DEEP = 28;
const W = 51, H = 28;

const cloth = () => {
  const cells = Array.from({ length: H }, () => Array(W).fill('.'));
  const put = (x, y, ink = '#') => {
    if (x > 0 && y > 0 && x < W - 1 && y < H - 1) cells[y][x] = ink;
  };
  const self = {
    put(ink, ...places) {
      for (const [x, y] of places) put(x, y, ink);
      return self;
    },
    box(x0, y0, x1, y1, ink = '#') {
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) put(x, y, ink);
      return self;
    },
    disc(cx, cy, rx, ry, ink = '#') {
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++)
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) put(x, y, ink);
      return self;
    },
    line(x0, y0, x1, y1, ink = '#', wide = 1, tall = 1) {
      const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1;
      for (let i = 0; i <= n; i++) {
        const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
        self.box(x, y, x + wide - 1, y + tall - 1, ink);
      }
      return self;
    },
    // Lays a drawn pattern on the cloth: ' ' leaves what is there, '.' unpicks it.
    lay(x, y, rows, dye = {}) {
      rows.forEach((row, j) => [...row].forEach((c, i) => c !== ' ' && put(x + i, y + j, dye[c] ?? c)));
      return self;
    },
    rows: () => cells.map(row => row.join('')),
  };
  return self;
};
const flip = rows => rows.map(row => [...row].reverse().join(''));
// A half pattern whose last column is the middle, opened out to its whole.
const whole = rows => rows.map(row => row + [...row].reverse().join('').slice(1));
// Leaves the cloth round a pattern as it was.
const skirt = rows => rows.map(r => r.replace(/^\.+|\.+$/g, bare => ' '.repeat(bare.length)));

// lantern: two joined notes whose heads are lit lanterns; a sound wave between code braces.
const LAMP = whole([
  '.......cc',
  '......cc.',
  '.....cccc',
  '...######',
  '..#######',
  '.######..',
  '.#####..g',
  '######..g',
  '#####..gg',
  '#####.ggg',
  '#####.ggc',
  '#####.gcc',
  '.####..gc',
  '.#####...',
  '..#######',
  '....#####',
]);
const notes = cloth()
  .line(20, 5, 47, 1, '#', 1, 5)
  .box(18, 5, 20, 21).box(45, 2, 47, 18)
  .lay(3, 11, skirt(LAMP)).lay(30, 8, skirt(LAMP)).rows();
const BRACE = [
  '....####', '..######', '..###...', '..###...', '..###...', '..###...', '..###...', '..###...', '..###...',
  '..###...', '..###...', '.###....', '###.....', '###.....', '.###....', '..###...', '..###...', '..###...', '..###...',
  '..###...', '..###...', '..###...', '..###...', '..###...', '..######', '....####',
];
const wave = cloth().lay(1, 1, BRACE).lay(42, 1, flip(BRACE));
[2, 5, 9, 4, 7, 12, 8, 3, 6, 2].forEach((h, i) => {
  const x = 11 + i * 3;
  wave.box(x, 14 - h, x + 1, 13 + h, 'c').box(x, 14 - Math.ceil(h * .7), x + 1, 13 + Math.ceil(h * .7), 'g');
});

// gunfight: two gunmen firing at each other through walls that come apart.
const GUNMAN = [
  '......########...............',
  '......########...............',
  '......cccccccc...............',
  '..################...........',
  '..################...........',
  '......########...............',
  '......#####.##...............',
  '......########...............',
  '.......######................',
  '...######....................',
  '.########.gggg####...........',
  '.########.ggggggg############',
  '.########.ggggggg############',
  '.#########......##...........',
  '.################............',
  '.###.###########.............',
  '.###.########................',
  '.....########................',
  '.....cccccccc................',
  '....##########...............',
  '...#####..#####..............',
  '..#####....#####.............',
  '..####......####.............',
  '..####......####.............',
  '..####......####.............',
  '..######....######...........',
];
const FLASH = [
  '..g....',
  'g..g..g',
  '.gg#gg.',
  '.g####g',
  '.g####g',
  '.gg#gg.',
  'g..g..g',
  '..g....',
];
const duel = (gone, shards) => {
  const c = cloth();
  for (let row = 0; row < 9; row++) for (let i = -1; i < 4; i++) {
    const x = 34 + i * 6 + (row % 2 ? 3 : 0), y = 1 + row * 3;
    for (let k = 0; k < 5; k++) if (x + k > 33 && x + k < 50 && !gone(x + k, y)) c.box(x + k, y, x + k, y + 1, 'c');
  }
  c.lay(1, 1, GUNMAN).lay(30, 9, FLASH);
  for (const [x, y, w] of shards) c.box(x, y, x + w, y + 1, 'c');
  return c.box(40, 12, 43, 13, 'g').box(46, 12, 49, 13, 'g').rows();
};
const hole = (x, y) => ((x - 41) / 9) ** 2 + ((y + .5 - 12.5) / 6) ** 2 < 1;
const breach = (x, y) => y < 9 - (49 - x) * .6 || hole(x, y);

// chinarl: bamboo and a tiger, and beside them the same scene as the game draws it: 竹 虎.
const BAMBOO = [
  'gggg......gggg......',
  'gggg#.....gggg......',
  '....###...gggg......',
  'gggg####..gggg......',
  'gggg#####...........',
  'gggg.####.gggg......',
  'gggg.####.gggg......',
  'gggg.####.gggg#.....',
  'gggg..###.....###...',
  '......###.gggg####..',
  'gggg...##.gggg#####.',
  'gggg....#.gggg.####.',
  'gggg......gggg.####.',
  'gggg#.....gggg.####.',
  '....###...gggg..###.',
  'gggg####........###.',
  'gggg#####.gggg...##.',
  'gggg.####.gggg....#.',
  'gggg.####.gggg......',
  'gggg.####.gggg......',
  'gggg..###...........',
  '......###.gggg......',
  'gggg...##.gggg......',
  'gggg....#.gggg......',
  'gggg......gggg......',
  'gggggggggggggggggggg',
];
const TIGER = whole([
  '...cccc......',
  '..cc##cc..ccc',
  '.cc####cccccc',
  '.cc###cccc...',
  '.ccc#ccccccc.',
  '..ccccccccc..',
  '..cc..ccccccc',
  '.cccc..cccc..',
  '.ccccccccccc.',
  '...cc###ccccc',
  'cc..##..##ccc',
  'cccc#.gg.#ccc',
  'ccccc..gg.ccc',
  '.....cc..cccc',
  'ccc.cccccc###',
  '.ccccccc#####',
  '....ccc###ccc',
  'cccc..#####cc',
  '.cccc######.c',
  '..cc.######..',
  '...cc###.##..',
  '....cc###...#',
  '.....ccc#####',
  '......cccc###',
  '........ccccc',
]);
const ZHU = [
  '....##........##....',
  '....##........##....',
  '...###.......###....',
  '...##........##.....',
  '..########..########',
  '..########..########',
  '.##..##....##..##...',
  '.##..##....##..##...',
  '##...##...##...##...',
  '##...##...##...##...',
  ...Array(12).fill('.....##........##...'),
  '.....##........##...',
  '.....##....##..##...',
  '.....##....######...',
  '.....##.....####....',
];
const HU = [
  '............cc............',
  '............cc............',
  '............ccccccccccc...',
  '............ccccccccccc...',
  '............cc............',
  '..cccccccccccccccccccccccc',
  '..cccccccccccccccccccccccc',
  '..cc........cc..........cc',
  '..cc........cc.........cc.',
  '..cc........cc..ccccc.....',
  '..cc..ccccccccccccccc.....',
  '..cc..ccccccccc...........',
  '..cc........cc.........cc.',
  '..cc........cc.........cc.',
  '..cc........ccccccccccccc.',
  '..cc..........cccccccccc..',
  '..cc......................',
  '..cc.....cccccccccccc.....',
  '..cc.....cccccccccccc.....',
  '..cc.....cc........cc.....',
  '.cc......cc........cc.....',
  '.cc......cc........cc...cc',
  '.cc.....cc.........cc...cc',
  'cc.....ccc.........cc...cc',
  'cc..ccccc..........ccccccc',
  '....ccc.............ccccc.',
];

// szczja: someone speaks; the page answers with a face, and its own arm rewrites it.
const SPEAKER = [
  '.....ccccccc.........',
  '...ccccccccccc.......',
  '..ccccccccccccc......',
  '..cccccccccccccc.....',
  '.ccccccccccccccc.....',
  '.cccccccccc.#####....',
  '.ccccccccc.######....',
  '.cccccccc.###...#....',
  '.cccccccc.###..##....',
  '.cccc..cc.########...',
  '.ccc.##.c.#########..',
  '.ccc.##.#.##########.',
  '.cccc..##.#########..',
  '..ccc.############...',
  '..ccc.#######.ccccc..',
  '...cc.######.ccccccc.',
  '....c.#######........',
  '......#######........',
  '......##########.....',
  '.....###########.....',
  '.....##########......',
  '.....######..........',
  '....#######..........',
  '..g.g.g.g.g.g........',
  '.####c.c.c.c#####....',
  '######c.c.c########..',
];
const speaker = cloth().lay(1, 1, SPEAKER)
  .box(24, 1, 47, 14).box(23, 2, 48, 13)
  .lay(20, 13, ['....######', '...#####..', '..####....', '.##.......'])
  .box(27, 4, 38, 5, '.').box(41, 4, 44, 5, '.').box(27, 7, 32, 8, '.').box(35, 7, 44, 8, '.').box(27, 10, 36, 11, '.')
  .rows();
const page = cloth()
  .box(2, 1, 48, 26).box(1, 2, 49, 25).box(3, 7, 47, 24, '.')
  .box(4, 3, 6, 5, 'c').box(9, 3, 11, 5, 'c').box(14, 3, 16, 5, 'c')
  .disc(9, 12, 4.4, 3.9).disc(22, 12, 4.4, 3.9).box(9, 12, 11, 14, '.').box(22, 12, 24, 14, '.')
  .box(5, 18, 12, 19, 'g').box(15, 18, 24, 19, 'g').box(5, 22, 22, 23, 'g')
  .line(26, 21, 39, 8, 'c', 4, 2).line(39, 8, 40, 7, 'g', 4, 1).line(23, 23, 26, 21, '#', 3, 1)
  .box(39, 11, 47, 18, '.').box(39, 11, 43, 18).box(42, 13, 48, 17).box(44, 12, 45, 18, 'g')
  .box(34, 11, 42, 12).box(32, 14, 42, 15).box(30, 17, 42, 18)
  .put('c', ...[32, 34, 36, 38, 40, 42, 44].flatMap(x => [[x, 22], [x + 1, 23]]))
  .rows();

// ruthenian: an open book with the tree of life growing from it, and the land it speaks of.
const BOOK = whole([
  '...#############.........',
  '.#####################...',
  '.#..########......######.',
  '.########################',
  '.#....####.........#####.',
  '.#######################.',
  '.#..########.......#####.',
  '.#######################.',
  'c.....################...',
  'ccccccccccccccccccccccccc',
]);
const TREE = whole([
  '.....................c.gg',
  '....................ccc.g',
  '.....................c.gg',
  '..#####...............ggg',
  '.##.####...ccc.........g#',
  '###.#####.cgggc..##.....#',
  '...######.cg#gc.####....#',
  '...######.cgggc.##.##...#',
  '....######.ccc.......##.#',
  '....#######.#..###....###',
  '.....#######.#..####...##',
  '......#######.#.##.##...#',
  '.......####.##.#.....##.#',
  '.......#.#...##.#.....###',
  '.......#.#.....######..##',
  '......cc.cc........######',
  '........................#',
]);
const AZ = [
  '.....####.....',
  '....######....',
  '....######....',
  '...###..###...',
  '...###..###...',
  '...###..###...',
  '..###....###..',
  '..###....###..',
  '..##########..',
  '..##########..',
  '.###......###.',
  '.###......###.',
  '#####....#####',
  '#####....#####',
];
const YA = [
  '..############',
  '.#############',
  '####.....###..',
  '###......###..',
  '###......###..',
  '####.....###..',
  '.###########..',
  '..##########..',
  '....###..###..',
  '...###...###..',
  '..###....###..',
  '.###.....###..',
  '#####...######',
  '####....######',
];
const carve = rows => rows.map(row => row.replace(/[.#]/g, c => c === '#' ? '.' : ' '));
const dictionary = cloth()
  .box(5, 1, 19, 1).box(3, 2, 22, 2).box(3, 3, 23, 23).box(31, 1, 45, 1).box(28, 2, 47, 2).box(27, 3, 47, 23)
  .box(24, 5, 26, 24).box(25, 4, 25, 24, '.')
  .lay(6, 4, carve(AZ)).lay(31, 4, carve(YA))
  .box(5, 20, 14, 20, '.').box(16, 20, 21, 20, '.').box(5, 22, 11, 22, '.').box(13, 22, 21, 22, '.')
  .box(29, 20, 34, 20, '.').box(36, 20, 45, 20, '.').box(29, 22, 37, 22, '.').box(39, 22, 45, 22, '.')
  .box(1, 25, 49, 26, 'c').box(23, 25, 27, 26, 'g');
[4, 9, 14, 19].forEach((y, i) => dictionary.box(1, y, 2, y + 3, i % 2 ? 'c' : 'g').box(48, y, 49, y + 3, i % 2 ? 'c' : 'g'));

// embroidery: a hoop with its star half sewn, threaded to the needle; a hoop with its cross done, and the spool.
const hoop = (cx, side) => cloth()
  .disc(cx, 15, 12.2, 11.7, 'c').disc(cx, 15, 11, 10.6, 'g').disc(cx, 15, 9.7, 9.3, '.')
  .box(cx - 1, 1, cx + 1, 4, '.').box(cx - 4, 1, cx - 2, 4).box(cx + 2, 1, cx + 4, 4)
  .box(Math.min(cx, cx + 8 * side), 2, Math.max(cx, cx + 8 * side), 3, 'g').box(cx + 9 * side - 1, 1, cx + 9 * side + 1, 4, 'g');
const sewing = hoop(15, 1);
for (let y = -8; y <= 8; y++) for (let x = -8; x <= 8; x++) {
  const a = Math.min(Math.abs(x), Math.abs(y)), b = Math.max(Math.abs(x), Math.abs(y));
  if (a > 4 || b > a + 4) continue;
  if (x <= 0 ? a !== b || a < 2 : b === a + 4 || a === 4) sewing.put('#', [15 + x, 15 + y]);
}
sewing.box(13, 14, 15, 16, 'g')
  .lay(36, 1, [
    '..###..', '.#####.', '##...##', '##...##', '##...##', '##...##', '##...##', '##...##', '.#####.',
    ...Array(8).fill('.#####.'), ...Array(5).fill('..###..'), '..###..', '...#...', '...#...', '...#...',
  ])
  .line(16, 21, 22, 24, 'g', 2, 2).line(22, 24, 28, 24, 'g', 2, 2).line(28, 24, 32, 20, 'g', 2, 2)
  .line(32, 20, 31, 12, 'g', 2, 2).line(31, 12, 34, 6, 'g', 2, 2).line(34, 6, 40, 5, 'g', 2, 2)
  .line(44, 6, 47, 10, 'g', 2, 2).line(47, 10, 45, 16, 'g', 2, 2).line(45, 16, 47, 21, 'g', 2, 2);
const sewn = hoop(35, -1)
  .box(34, 7, 36, 23).box(32, 9, 38, 10).box(29, 12, 41, 14).line(31, 17, 38, 20, '#', 2, 2)
  .box(2, 3, 18, 5, 'c').box(3, 2, 17, 6, 'c').box(2, 23, 18, 25, 'c').box(3, 22, 17, 26, 'c').box(4, 8, 16, 20, 'g');
for (let x = 4; x <= 16; x++) for (let y = 8; y <= 20; y++) if ((y + (x > 10 ? 1 : 0)) % 3 === 1) sewn.put('.', [x, y]);
sewn.line(17, 19, 21, 24, 'g', 2, 2).line(21, 24, 28, 24, 'g', 2, 2).line(28, 24, 34, 22, 'g', 2, 2);

export const signs = {
  lantern: [notes, wave.rows()],
  gunfight: [duel(hole, [[37, 7, 1], [44, 16, 2]]), flip(duel(breach, [[44, 2, 2], [38, 8, 1], [44, 16, 2]]))],
  chinarl: [cloth().lay(1, 1, BAMBOO).lay(24, 1, TIGER).rows(), cloth().lay(1, 1, ZHU, { '#': 'g' }).lay(24, 1, HU).rows()],
  szczja: [speaker, page],
  ruthenian: [cloth().lay(1, 1, TREE).lay(1, 17, BOOK).rows(), dictionary.rows()],
  embroidery: [sewing.rows(), sewn.rows()],
};
