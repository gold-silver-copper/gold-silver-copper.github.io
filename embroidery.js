import { startIson } from './ison.js';

const url = new URL(location.href);
if (url.searchParams.get('view') !== 'embroidery') {
  // The cloth reads this when it starts. The entry stays the visitor's own, so that they can go back.
  url.searchParams.set('view', 'embroidery');
  history.replaceState(null, '', url);
}
const { startCloth } = await import('./cloth.js?v=14');
startCloth(startIson());

// A plain link until here; from now on the cloth says when it is left.
document.getElementById('stitches').addEventListener('click', (e) => e.preventDefault());

/** To the page they came from, its cloth and all, or to the title page. */
function leave() {
  const from = document.referrer && new URL(document.referrer);
  if (from && from.origin === location.origin && from.pathname === new URL('./', location.href).pathname) history.back();
  else location.replace('./');
}
new MutationObserver(() => { if (!document.body.classList.contains('watching')) leave(); }).observe(document.body, { attributeFilter: ['class'] });
