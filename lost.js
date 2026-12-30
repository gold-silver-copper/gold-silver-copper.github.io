// The page for an address that leads nowhere: 404, with Adam's skull and
// crossed bones for the nought, in a trim of its own on every visit.
import { SKULL } from './needlework/bookmark.js?v=2';
import { border } from './needlework/borders.js?v=2';
import { twill } from './needlework/twill.js';

const BONE = '#e8e2d2', GOLD = '#dcba67', COPPER = '#c5824f';
const seed = crypto.getRandomValues(new Uint32Array(1))[0], root = document.getElementById('lost');
root.style.setProperty('--twill', twill(seed));

const pen = root.querySelector('.none').getContext('2d');
const box = (ink, x, y, w = 1, h = 1) => { pen.fillStyle = ink; pen.fillRect(x, y, w, h); };
const stroke = (ink, x, y, X, Y, w = 1, h = 1) => {
  const n = Math.max(Math.abs(X - x), Math.abs(Y - y), 1);
  for (let i = 0; i <= n; i++) box(ink, Math.round(x + (X - x) * i / n), Math.round(y + (Y - y) * i / n), w, h);
};
/** A four cut like the capitals of the name: a broad nib, its stem ending in a point. */
function four(x, ink) {
  stroke(ink, x + 12, 1, x, 19, 3, 2);
  box(ink, x, 19, 23, 3); stroke(ink, x - 1, 22, x + 2, 19, 2); stroke(ink, x + 20, 21, x + 23, 18, 2);
  box(ink, x + 13, 9, 4, 20); stroke(ink, x + 12, 11, x + 17, 6, 2);
  stroke(ink, x + 11, 30, x + 15, 28, 2, 2); stroke(ink, x + 15, 28, x + 19, 31, 2);
}
four(1, GOLD);
four(53, BONE);
SKULL.forEach((row, y) => [...row].forEach((c, x) => { if (c === '#') box(BONE, 30 + x, 3 + y); }));
for (const way of [1, -1]) {
  stroke(way > 0 ? BONE : COPPER, 38 - way * 8, 20, 38 + way * 8, 29, 2, 2);
  for (const [x, y] of [[-8, 20], [8, 29]]) { box(BONE, 37 + way * x, y - 1, 2, 2); box(BONE, 37 + way * x + way * Math.sign(x), y + 1, 2, 2); }
}

const trim = root.querySelector('.trim canvas');
new ResizeObserver(() => { if (trim.clientWidth) border(trim, seed, 1 + seed % 10); }).observe(trim);
