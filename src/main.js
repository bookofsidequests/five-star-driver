// Entry point: loads assets, registers scenes, starts the loop.
import { start, register, ctx, W, H } from './engine.js';
import { loadAll } from './assets.js';
import { drawText } from './font.js';
import { titleScene } from './scenes/title.js';
import { mapScene } from './scenes/map.js';
import { battleScene, dinnerScene } from './scenes/battle.js';
import { certificateScene } from './scenes/certificate.js';
import { state, newRun } from './state.js';
import { houses } from './data/map.js';
import { KEYS } from './data/whanau.js';
import { unlock } from './unlock.js';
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
  // Test shortcuts (URL parameters), so nothing needs replaying:
  //   ?bonus       unlock the bonus golf on this device
  //   ?golf=N      jump straight to hole N (1 to 9) of the bonus course
  //   ?dinner      jump to the Christmas dinner with everyone in the car
  //   ?end         jump to the certificate
  const q = new URLSearchParams(location.search);
  let first = 'title', params;
  if (q.has('bonus') || q.has('golf')) unlock();
  if (q.has('golf') || q.has('dinner') || q.has('end')) {
    state.name = state.name || 'Tester';
    newRun({ x: houses[0].door[0], y: houses[0].door[1] });
    if (q.has('golf')) { first = 'golf'; params = { course: true, hole: Math.max(0, Math.min(8, (parseInt(q.get('golf'), 10) || 1) - 1)), scores: [] }; }
    else { state.picked = [...KEYS]; first = q.has('dinner') ? 'dinner' : 'certificate'; }
  }
  start(first, params);
  if (location.search.includes('debug')) Promise.all([import('./engine.js'), import('./state.js')]).then(([e, s]) => { window.fsd = { game: e.game, go: e.go, state: s.state }; });
}).catch(err => {
  ctx.fillStyle = '#241e30'; ctx.fillRect(0, 0, W, H);
  drawText(ctx, 'COULD NOT LOAD. RELOAD?', W / 2, 240, { align: 'center', color: '#e0505a' });
  console.error(err);
});

if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
