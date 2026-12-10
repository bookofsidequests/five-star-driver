// Entry point: loads assets, registers scenes, starts the loop.
import { start, register, ctx, W, H } from './engine.js';
import { loadAll } from './assets.js';
import { drawText } from './font.js';
import { titleScene } from './scenes/title.js';
import { mapScene } from './scenes/map.js';
import { battleScene, dinnerScene } from './scenes/battle.js';
import { certificateScene } from './scenes/certificate.js';
import { golfScene } from './scenes/golf.js';

function loading(p) {
  ctx.fillStyle = '#241e30'; ctx.fillRect(0, 0, W, H);
  drawText(ctx, 'FIVE STAR DRIVER', W / 2, 220, { align: 'center', scale: 2, color: '#f8c838' });
  ctx.fillStyle = '#fff8e8'; ctx.fillRect(44, 262, 200, 10);
  ctx.fillStyle = '#241e30'; ctx.fillRect(46, 264, 196, 6);
  ctx.fillStyle = '#78c850'; ctx.fillRect(46, 264, Math.round(196 * p), 6);
  drawText(ctx, 'LOADING', W / 2, 284, { align: 'center', color: '#8a8298' });
}

loading(0);
loadAll(loading).then(() => {
  register('title', titleScene);
  register('map', mapScene);
  register('battle', battleScene);
  register('golf', golfScene);
  register('dinner', dinnerScene);
  register('certificate', certificateScene);
  start('title');
  if (location.search.includes('debug')) Promise.all([import('./engine.js'), import('./state.js')]).then(([e, s]) => { window.fsd = { game: e.game, go: e.go, state: s.state }; });
}).catch(err => {
  ctx.fillStyle = '#241e30'; ctx.fillRect(0, 0, W, H);
  drawText(ctx, 'COULD NOT LOAD. RELOAD?', W / 2, 240, { align: 'center', color: '#e0505a' });
  console.error(err);
});

if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
