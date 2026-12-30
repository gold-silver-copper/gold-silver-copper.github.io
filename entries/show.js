// Only the selected foreground is running. The detailed cloth and the lab are separate documents.
const packed = window.review;
const id = n => String((n + 9) % 10 + 1).padStart(2, '0');
const stage = document.querySelector('#stage');
const [prev, next] = document.querySelectorAll('#switch a');
const style = packed ? `<style>${packed.css}</style>` : '<link rel="stylesheet" href="./site.css">';
const urls = new Map();
function change() {
  const index = Math.max(1, Math.min(10, parseInt(location.hash.slice(1), 10) || 1));
  const name = id(index);
  prev.href = '#' + id(index - 1);
  next.href = '#' + id(index + 1);
  document.querySelector('#switch span').textContent = `${name} / 10`;
  document.title = `MOGY.LA · III · ${name}`;
  if (!urls.has(name)) urls.set(name, packed ? URL.createObjectURL(new Blob([packed.entries[name]], {type:'text/javascript'})) : `./round3/${name}.js`);
  stage.srcdoc = `<!doctype html><html lang="en"><head><meta charset="utf-8">
    <base target="_top">${style}</head>
    <body><main></main><script type="module">
    import { mount } from '${urls.get(name)}';
    await mount(document.querySelector('main'));
    for (const link of document.querySelectorAll('a[href^="./"]')) {
      const path = link.getAttribute('href');
      if (['./embroidery.html','./lab.html'].includes(path)) link.href = path + '?from=${name}';
      else if (${!!packed}) link.href = new URL(path,'https://mogy.la/');
    }
    document.body.dataset.ready = '${name}';
    <\/script></body></html>`;
}
addEventListener('hashchange', change);
change();
