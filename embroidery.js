import { startIson } from './ison.js';
import { startCloth } from './cloth.js?v=12';

const url = new URL(location.href);
if (url.searchParams.get('view') !== 'embroidery') {
  url.searchParams.set('view', 'embroidery');
  location.replace(url.href);
} else {
  startCloth(startIson());
  const back = new MutationObserver(() => {
    if (!document.body.classList.contains('watching')) location.replace('./');
  });
  back.observe(document.body, { attributeFilter: ['class'] });
}
