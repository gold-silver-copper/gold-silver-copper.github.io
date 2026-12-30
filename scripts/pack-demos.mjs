// One portable, offline HTML file for the design review. No server or account needed.
import { build } from 'esbuild';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
const parts = await build({ entryPoints: ['entries/show.js', 'site.css'], bundle: true, format: 'esm', outdir: 'preview', write: false, loader: { '.woff2': 'dataurl', '.otf': 'dataurl' } });
let html = await readFile('demo.html', 'utf8');
for (const file of parts.outputFiles) {
  if (file.path.endsWith('.css')) html = html.replace('<link rel="stylesheet" href="./site.css">', () => `<style>${file.text}</style>`);
  if (file.path.endsWith('.js')) html = html.replace('<script type="module" src="./entries/show.js"></script>', () => `<script type="module">${file.text.replaceAll(/<\/script/gi, '<\\/script')}</script>`);
}
await mkdir('preview', { recursive: true });
await writeFile('preview/ten.html', html);
