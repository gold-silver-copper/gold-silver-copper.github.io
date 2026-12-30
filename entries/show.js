import { startCloth } from '../cloth.js';

const id = n => String((n + 9) % 10 + 1).padStart(2, '0');
const params = new URLSearchParams(location.search);
if (location.protocol === 'file:' && !params.has('view')) {
  const url = new URL(location.href);
  url.searchParams.set('view', 'canvas');
  location.replace(url.href);
}
const index = Math.max(1, Math.min(10, parseInt(params.get('demo'), 10) || 1));
const change = n => {
  const url = new URL(location.href);
  url.searchParams.set('demo', id(n));
  return url.href;
};
const controls = document.querySelector('#switch');
for (const direction of [-1, 1]) {
  const link = document.createElement('a');
  link.href = change(index + direction);
  link.ariaLabel = direction === -1 ? 'Previous design' : 'Next design';
  link.textContent = direction === -1 ? '◀' : '▶';
  controls.append(link);
  if (direction === -1) controls.append(`${id(index)} / 10`);
}
document.title = `MOGY.LA · ${id(index)}`;
const root = document.querySelector('main');
const { mount } = await import(`./${id(index)}.js`);
await mount(root);
startCloth();
if (location.protocol === 'file:') {
  for (const a of root.querySelectorAll('a[href^="./"]')) a.href = new URL(a.getAttribute('href'), 'https://mogy.la/');
}
document.body.dataset.ready = 'true';
