const query = new URLSearchParams(location.search);
const selector = document.querySelector('#lab select');
const selected = [...selector.options].find(o => o.value === query.get('toy')) || selector.options[0];
selector.value = selected.value;
document.title = `${selected.label} · MOGY.LA`;
selector.addEventListener('change', () => {
  query.set('toy', selector.value);
  location.search = query.toString();
});
const url = window.review ? URL.createObjectURL(new Blob([window.review[selected.value]], { type: 'text/javascript' })) : `./round2/${selected.value}.js`;
const { mount } = await import(url);
await mount(document.querySelector('main'));
if (window.review) {
  for (const a of document.querySelectorAll('main a[href^="./"]')) a.href = new URL(a.getAttribute('href'), 'https://mogy.la/');
}
document.body.dataset.ready = selected.value;
