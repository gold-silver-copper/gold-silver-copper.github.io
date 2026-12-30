const query = new URLSearchParams(location.search);
const selector = document.querySelector('#lab select');
const selected = [...selector.options].find(o => o.value === query.get('toy')) || selector.options[0];
selector.value = selected.value;
document.title = `${selected.label} · MOGY.LA`;
selector.addEventListener('change', () => {
  query.set('toy', selector.value);
  location.search = query.toString();
});
const { mount } = await import(`./lab/${selected.value}.js`);
await mount(document.querySelector('main'));
document.body.dataset.ready = selected.value;
