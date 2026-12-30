// Hold one thread seed across layouts. A bookmark can pin both the layout and the seed.
const packed = window.review;
const id = n => String((n + 9) % 10 + 1).padStart(2, '0');
const stage = document.querySelector('#stage');
const [prev, next, pin] = document.querySelectorAll('#switch a');
const style = packed ? `<style>${packed.css}</style>` : '<link rel="stylesheet" href="./site.css">';
const urls = new Map();
const fresh = () => crypto.getRandomValues(new Uint32Array(1))[0];
let seed = Number(new URLSearchParams(location.search).get('seed')) >>> 0 || fresh();
function source(name) {
  if (!urls.has(name)) urls.set(name, packed ? URL.createObjectURL(new Blob([packed.entries[name]], {type:'text/javascript'})) : `./round4/${name}.js`);
  return urls.get(name);
}
function change() {
  const index = Math.max(1, Math.min(10, parseInt(location.hash.slice(1), 10) || 1));
  const name = id(index);
  prev.href = '#' + id(index - 1);
  next.href = '#' + id(index + 1);
  pin.href = `?seed=${seed}#${name}`;
  pin.textContent = seed.toString(16).toUpperCase().padStart(8,'0');
  document.querySelector('#switch span').textContent = `${name} / 10`;
  document.title = `MOGY.LA · IV · ${name}`;
  stage.srcdoc = `<!doctype html><html lang="en"><head><meta charset="utf-8">
    <base target="_top">${style}</head>
    <body><main></main><script type="module">
    import { mount } from '${source(name)}';
    import { createKit } from '${source('kit')}';
    const kit = createKit(${seed}), root = document.querySelector('main');
    await mount(root, kit);
    kit.draw(root);
    for (const link of document.querySelectorAll('a[href^="./"]')) {
      const path = link.getAttribute('href');
      if (['./embroidery.html','./lab.html'].includes(path)) link.href = path + '?from=${name}&seed=${seed}';
      else if (${!!packed}) link.href = new URL(path,'https://mogy.la/');
    }
    document.body.dataset.seed = '${seed}';
    document.body.dataset.ready = '${name}';
    <\/script></body></html>`;
}
addEventListener('hashchange', change);
document.querySelector('#switch button').onclick = () => { seed=fresh(); change(); };
change();
