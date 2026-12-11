// Shared engine: canvas, scene switching with fades, pointer input, canvas scaling.
import { img } from './assets.js';
import { sceneMusic } from './audio.js';

// Width is fixed. Height stretches (512 to 640) to match the phone, so the map fills tall screens.
export const W = 288, BASE_H = 512;
export let H = 512;
export const canvas = document.getElementById('game');
export const ctx = canvas.getContext('2d');
ctx.imageSmoothingEnabled = false;

export const game = {
  time: 0,
  scenes: {},
  scene: null,
  sceneName: '',
  fade: 0,                 // 0 clear, 1 black
  fadeDir: 0,              // -1 fading in, +1 fading out
  pending: null,
};

export function register(name, scene) { game.scenes[name] = scene; }

/** Switch scene with a quick fade. */
export function go(name, params) {
  if (game.pending) return;
  game.pending = { name, params };
  game.fadeDir = 1;
}

function applySwitch() {
  const { name, params } = game.pending;
  game.pending = null;
  game.scene && game.scene.exit && game.scene.exit();
  game.sceneName = name;
  game.scene = game.scenes[name];
  sceneMusic(name);
  game.scene.enter && game.scene.enter(params || {});
  game.fadeDir = -1;
}

// ---- Pointer input, converted to canvas pixels ----
// Scenes laid out for 288x512 are centred when the canvas is taller. Scenes with fullHeight use all of it.
const offY = () => (game.scene && !game.scene.fullHeight) ? (H - BASE_H) >> 1 : 0;
function toCanvas(e) {
  const r = canvas.getBoundingClientRect();
  return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height - offY()];
}
const busy = () => game.fadeDir !== 0 || game.pending;

canvas.addEventListener('pointerdown', e => {
  e.preventDefault();
  try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
  if (!game.scene) return;
  const [x, y] = toCanvas(e);
  if (game.overlay) { game.overlay.onDown(x, y); return; }
  if (busy()) return;
  game.scene.onDown && game.scene.onDown(x, y);
});
canvas.addEventListener('pointermove', e => {
  if (busy() || !game.scene || game.overlay) return;
  const [x, y] = toCanvas(e);
  game.scene.onMove && game.scene.onMove(x, y);
});
const up = e => {
  if (!game.scene || game.overlay) return;
  const [x, y] = toCanvas(e);
  game.scene.onUp && game.scene.onUp(x, y);
};
canvas.addEventListener('pointerup', up);
canvas.addEventListener('pointercancel', up);
canvas.addEventListener('contextmenu', e => e.preventDefault());

// ---- Scaling: fill the window. Height adapts to the screen shape, scale is an exact fit. ----
const stage = document.getElementById('stage');
export function resize() {
  const aspect = window.innerWidth / window.innerHeight;
  const h = Math.max(BASE_H, Math.min(640, Math.round(W / aspect / 2) * 2));
  if (h !== H) { H = h; canvas.height = H; ctx.imageSmoothingEnabled = false; }
  const s = Math.min(window.innerWidth / W, window.innerHeight / H);
  stage.style.width = W * s + 'px';
  stage.style.height = H * s + 'px';
  stage.style.setProperty('--s', s);
}
window.addEventListener('resize', resize);
window.addEventListener('orientationchange', resize);
resize();

// ---- Main loop ----
export function start(firstScene, params) {
  go(firstScene, params);
  game.fadeDir = 1; game.fade = 1;       // first switch happens straight away
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    game.time += dt;
    // fades
    if (game.fadeDir !== 0) {
      game.fade += game.fadeDir * dt / 0.22;
      if (game.fadeDir > 0 && game.fade >= 1) { game.fade = 1; if (game.pending) applySwitch(); else game.fadeDir = 0; }
      else if (game.fadeDir < 0 && game.fade <= 0) { game.fade = 0; game.fadeDir = 0; }
    }
    if (game.scene) {
      game.scene.update && game.scene.update(dt);
      ctx.imageSmoothingEnabled = false;
      ctx.fillStyle = '#241e30'; ctx.fillRect(0, 0, W, H);
      ctx.save(); ctx.translate(0, offY());
      game.scene.draw(ctx);
      ctx.restore();
    }
    if (game.overlay) game.overlay.draw(ctx);
    if (game.fade > 0) {
      ctx.fillStyle = `rgba(36,30,48,${Math.min(1, game.fade)})`;
      ctx.fillRect(0, 0, W, H);
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

/** Half-second animation frame index (0 or 1). */
export const flip = (period = 0.5) => Math.floor(game.time / period) % 2;

export function draw(key, x, y) { ctx.drawImage(img(key), Math.round(x), Math.round(y)); }
