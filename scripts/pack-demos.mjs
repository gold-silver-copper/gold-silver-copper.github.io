// Each review page is self-contained, so it can be opened directly from disk.
import { build } from 'esbuild';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
const load = name => readFile(name, 'utf8');
const { outputFiles } = await build({entryPoints:['cloth.js','site.css'],bundle:true,format:'esm',outdir:'preview',write:false,loader:{'.woff2':'dataurl','.otf':'dataurl'}});
const css = outputFiles.find(file=>file.path.endsWith('.css')).text;
const cloth = outputFiles.find(file=>file.path.endsWith('.js')).text;
async function entries(dir) {
  const all = {};
  for (let i=1;i<=10;i++) {
    const id = String(i).padStart(2,'0');
    all[id] = await load(`${dir}/${id}.js`);
  }
  return all;
}
async function pack(source, dest, js) {
  const html = (await load(source))
    .replace('<link rel="stylesheet" href="./site.css">', () => `<style>${css}</style>`)
    .replace(/<script type="module" src="[^"]+"><\/script>/, () => `<script type="module">${js.replaceAll(/<\/script/gi,'<\\/script')}</script>`);
  await writeFile(`preview/${dest}`, html);
}
await mkdir('preview', {recursive:true});
const home = `const originParams = new URLSearchParams(location.search); const home = './round-four.html?seed='+(originParams.get('seed')||'')+'#'+(originParams.get('from') || '01');`;
await pack('demo.html','round-four.html',`window.review=${JSON.stringify({css,entries:{...await entries('round4'),kit:await load('round4/kit.js')}})};\n${await load('entries/show.js')}`);
await pack('lab.html','lab.html',`${home}\ndocument.querySelector('#lab a').href=home;\nwindow.review=${JSON.stringify(await entries('round2'))};\n${await load('lab.js')}`);
// A blob module keeps import.meta.url usable by the cloth's original digitiser worker.
const loadIson = await load("ison.js");
const show = (await load('embroidery.js'))
  .replace("import { startIson } from './ison.js';",()=>loadIson)
  .replace("import { startCloth } from './cloth.js?v=12';",()=>`const {startCloth}=await import(URL.createObjectURL(new Blob([${JSON.stringify(cloth)}],{type:'text/javascript'})));`)
  .replace("location.replace('./')",'location.replace(home)');
await pack('embroidery.html','embroidery.html',`${home}\n${show}`);
await writeFile('preview/OFL.txt',await load('round2/OFL.txt'));
