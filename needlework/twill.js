// The black wool behind the title page: a weave of its own for each seed.
import { stream } from './seed.js';

export function twill(seed) {
  const random = stream(seed ^ 0x17d4);
  const cloth = document.createElement('canvas');
  cloth.width = cloth.height = 96;
  const pen = cloth.getContext('2d');
  const step = 2 + Math.floor(random() * 3);
  const repeat = [4, 6, 8, 12][Math.floor(random() * 4)];
  const slant = random() < .5 ? 1 : -1;
  const herringbone = random() < .4;
  const light = ['#0f0d0c', '#100f0d', '#0c0b0a'][Math.floor(random() * 3)];
  pen.fillStyle = '#050404';
  pen.fillRect(0, 0, 96, 96);
  for (let j = 0; j * step < 96; j++) {
    for (let i = 0; i * step < 96; i++) {
      const warp = herringbone ? Math.abs(i % 8 - 4) : i;
      const face = (warp + slant * j) % repeat === 0;
      pen.fillStyle = face ? light : random() < .3 ? '#080706' : '#060505';
      pen.fillRect(i * step, j * step, step, step);
      if (face) {
        pen.fillStyle = '#191512';
        pen.fillRect(i * step, j * step, 1, 1);
      }
    }
  }
  return `url(${cloth.toDataURL()})`;
}
