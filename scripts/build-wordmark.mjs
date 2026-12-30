// The name, cut by wordmark.mjs, as a picture inside site.css: it is there with
// the first paint, and where no script runs.
import { readFile, writeFile } from 'node:fs/promises';
import { crc32, deflateSync } from 'node:zlib';
import { wordmark } from './wordmark.mjs';

const WIDE = 96, HIGH = 19, inks = ['#00000000'], dots = new Uint8Array(WIDE * HIGH);
wordmark({
  fillStyle: '',
  fillRect(x, y, w, h) {
    if (!inks.includes(this.fillStyle)) inks.push(this.fillStyle);
    for (let j = Math.max(0, y); j < Math.min(HIGH, y + h); j++) for (let i = Math.max(0, x); i < Math.min(WIDE, x + w); i++) dots[j * WIDE + i] = inks.indexOf(this.fillStyle);
  },
});
// A PNG of two bits a dot.
const rows = Buffer.alloc((WIDE / 4 + 1) * HIGH);
dots.forEach((ink, i) => { const x = i % WIDE; rows[Math.floor(i / WIDE) * (WIDE / 4 + 1) + 1 + (x >> 2)] |= ink << (6 - 2 * (x & 3)); });
const part = (name, data) => {
  const body = Buffer.concat([Buffer.from(name), data]), out = Buffer.alloc(body.length + 8);
  out.writeUInt32BE(data.length, 0); body.copy(out, 4); out.writeUInt32BE(crc32(body), body.length + 4);
  return out;
};
const head = Buffer.alloc(13);
head.writeUInt32BE(WIDE, 0); head.writeUInt32BE(HIGH, 4); head[8] = 2; head[9] = 3;
const picture = Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), part('IHDR', head), part('PLTE', Buffer.from(inks.map((i) => i.slice(1, 7)).join(''), 'hex')), part('tRNS', Buffer.from([0])), part('IDAT', deflateSync(rows, { level: 9 })), part('IEND', Buffer.alloc(0))]);
const css = await readFile('site.css', 'utf8'), line = /--wordmark: url\([^)]*\);/;
if (!line.test(css)) throw new Error('site.css has no --wordmark');
await writeFile('site.css', css.replace(line, `--wordmark: url(data:image/png;base64,${picture.toString('base64')});`));
console.log(`${picture.length} bytes, ${inks.length - 1} threads`);
