// Preloader: loads every PNG listed in assetlist.js once.
import FILES from './assetlist.js';
const store = {};

/** Get a loaded image by key, e.g. img('town/tiles/grass_a') or img('vehicles/car_right_0'). */
export function img(key) {
  const i = store[key];
  if (!i) throw new Error('Missing asset: ' + key);
  return i;
}

export async function loadAll(onProgress) {
  const files = FILES;
  let done = 0;
  await Promise.all(files.map(f => new Promise(resolve => {
    const im = new Image();
    im.onload = im.onerror = () => { done++; onProgress && onProgress(done / files.length); resolve(); };
    im.src = f;                       // relative path, works under /five-star-driver/
    store[f.replace(/^assets\//, '').replace(/\.png$/, '')] = im;
  })));
}
