// The same bundled module starts the cloth on the page and in its digitiser worker.
import { build } from 'esbuild';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
const load = name => readFile(name, 'utf8');
const { outputFiles } = await build({ entryPoints: ['cloth.js', 'site.css'], bundle: true, format: 'esm', outdir: 'preview', write: false, loader: { '.woff2': 'dataurl', '.otf': 'dataurl' } });
const css = outputFiles.find(file => file.path.endsWith('.css')).text;
const cloth = outputFiles.find(file => file.path.endsWith('.js')).text;
const entries = {};
for (let i = 1; i <= 10; i++) {
  const id = String(i).padStart(2, '0');
  entries[id] = await load(`round2/${id}.js`);
}
const js = `window.review=${JSON.stringify({css,cloth,entries})};\n${await load('entries/show.js')}`;
const html = (await load('demo.html'))
  .replace('<link rel="stylesheet" href="./site.css">', () => `<style>${css}</style>`)
  .replace('<script type="module" src="./entries/show.js"></script>', () => `<script type="module">${js.replaceAll(/<\/script/gi, '<\\/script')}</script>`);
await mkdir('preview', { recursive: true });
const licence = await load('round2/OFL.txt');
await writeFile('preview/round-two.html', html + `\n<!--\n${licence}\n-->`);
await writeFile('preview/OFL.txt', licence);
