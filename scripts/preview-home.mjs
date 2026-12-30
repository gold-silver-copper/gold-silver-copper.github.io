// A local-file preview for visual review. Include only the frontispiece, never the analytics script.
import { build } from 'esbuild';
import { mkdir, readFile, writeFile } from 'node:fs/promises';

const read = name => readFile(name, 'utf8');
const { outputFiles } = await build({
  entryPoints: ['intro.js', 'site.css', 'cloth.js'], bundle: true, format: 'esm', outdir: 'preview',
  write: false, loader: { '.woff2': 'dataurl', '.otf': 'dataurl' },
});
const asset = name => outputFiles.find(file => file.path.endsWith(`/${name}`)).text;
const style = `<style>${asset('site.css')}</style>`;
const script = js => `<script type="module">${js.replaceAll(/<\/script/gi,'<\\/script')}</script>`;
const online = html => html.replaceAll(/href="\.\/(lantern|chinarl|gunfight|ruthenian|szczja)\//g, 'href="https://mogy.la/$1/')
  .replaceAll(/href="#(grift|linguistics|ratatui)"/g, 'href="https://mogy.la/#$1"');
const index = await read('index.html');
const head = index.slice(0,index.indexOf('<body>')).replace(/<link[^>]+>/g,'').replace('</head>',`${style}</head>`);
const home = index.slice(index.indexOf('<section id="home"'),index.indexOf('</section>') + '</section>'.length);
await mkdir('preview',{recursive:true});
await writeFile('preview/index.html', `${head}<body><main>${online(home)}</main>${script(asset('intro.js') + '\nstartIntro(document.querySelector("#home"));')}</body></html>`);
const cloth = await read('embroidery.html');
const ison = await read('ison.js');
const show = (await read('embroidery.js'))
  .replace("import { startIson } from './ison.js';", () => ison)
  .replace("const { startCloth } = await import('./cloth.js?v=14');", () => `const {startCloth}=await import(URL.createObjectURL(new Blob([${JSON.stringify(asset('cloth.js'))}],{type:'text/javascript'})));`)
  .replace("location.replace('./')", "location.replace('./index.html')");
await writeFile('preview/embroidery.html', cloth.replace(/<link[^>]+>/,()=>style).replace(/<script[^>]*><\/script>/,()=>script(show)));
