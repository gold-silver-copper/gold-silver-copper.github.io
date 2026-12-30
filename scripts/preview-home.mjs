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
const online = html => html.replaceAll(/href="\.\/(lantern|chinarl|gunfight|ruthenian|szczja)\//g, 'href="https://mogy.la/$1/').replaceAll('href="#archive"', 'href="https://mogy.la/#archive"');
const index = await read('index.html');
const head = index.slice(0,index.indexOf('<body>')).replace(/<link[^>]+>/g,'').replace('</head>',`${style}</head>`);
const home = index.slice(index.indexOf('<section id="home"'),index.indexOf('<section id="archive"'));
await mkdir('preview',{recursive:true});
await writeFile('preview/index.html', `${head}<body><main>${online(home)}</main>${script(asset('intro.js') + '\nstartIntro(document.querySelector("#home"));')}</body></html>`);
const cloth = await read('embroidery.html');
const ison = await read('ison.js');
const show = (await read('embroidery.js'))
  .replace("import { startIson } from './ison.js';", () => ison)
  .replace("import { startCloth } from './cloth.js?v=12';", () => `const {startCloth}=await import(URL.createObjectURL(new Blob([${JSON.stringify(asset('cloth.js'))}],{type:'text/javascript'})));`)
  .replace("location.replace('./')", "location.replace('./index.html')");
await writeFile('preview/embroidery.html', cloth.replace(/<link[^>]+>/,()=>style).replace(/<script[^>]*><\/script>/,()=>script(show)));
const entries = {};
for (let n=1;n<=10;n++) {
  const id=String(n).padStart(2,'0');
  entries[id]=await read(`lab/${id}.js`);
}
const lab = (await read('lab.html')).replace('href="./"','href="./index.html"');
const run = (await read('lab.js')).replace('`./lab/${selected.value}.js`',()=>`URL.createObjectURL(new Blob([${JSON.stringify(entries)}[selected.value]],{type:'text/javascript'}))`) + `
  for(const a of document.querySelectorAll('main a[href^="./"]')) a.href=new URL(a.getAttribute('href'),'https://mogy.la/');`;
await writeFile('preview/lab.html', lab.replace(/<link[^>]+>/,()=>style).replace(/<script[^>]*><\/script>/,()=>script(run)));
await writeFile('preview/OFL.txt',await read('lab/OFL.txt'));
