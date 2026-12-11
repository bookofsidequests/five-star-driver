// Small drawing helpers shared by scenes: panels, buttons, stars, patience meter, head icons.
import { img } from './assets.js';
import { H, game } from './engine.js';
import { drawText, textWidth } from './font.js';
import { MAX_PATIENCE, state } from './state.js';
import { isOn } from './audio.js';

export const COL = { ink: '#241e30', cream: '#fff8e8', gold: '#f8c838', red: '#e0505a', green: '#78c850', teal: '#3a9aa8', dim: '#8a8298' };

export const inRect = (r, x, y) => x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h;

/** 9-slice panel from panel_9slice.png (48x48, 14px corners). */
export function panel(ctx, x, y, w, h) {
  const im = img('town/ui/panel_9slice'), c = 14, s = 48, m = s - 2 * c;
  const d = (sx, sy, sw, sh, dx, dy, dw, dh) => ctx.drawImage(im, sx, sy, sw, sh, dx, dy, dw, dh);
  d(0, 0, c, c, x, y, c, c); d(s - c, 0, c, c, x + w - c, y, c, c);
  d(0, s - c, c, c, x, y + h - c, c, c); d(s - c, s - c, c, c, x + w - c, y + h - c, c, c);
  d(c, 0, m, c, x + c, y, w - 2 * c, c); d(c, s - c, m, c, x + c, y + h - c, w - 2 * c, c);
  d(0, c, c, m, x, y + c, c, h - 2 * c); d(s - c, c, c, m, x + w - c, y + c, c, h - 2 * c);
  d(c, c, m, m, x + c, y + c, w - 2 * c, h - 2 * c);
}

/** Row of 5 stars. `pop` (0..1) animates the last star changed. */
export function stars(ctx, x, y, n, max = 5, gap = 0) {
  for (let i = 0; i < max; i++) ctx.drawImage(img(i < n ? 'town/ui/star_full' : 'town/ui/star_empty'), x + i * (28 + gap), y);
}

/** Patience meter frame with 10 segments. */
export function patienceMeter(ctx, x, y, value) {
  ctx.drawImage(img('town/ui/patience_meter'), x, y);
  for (let i = 0; i < MAX_PATIENCE; i++)
    ctx.drawImage(img(i < value ? 'town/ui/patience_seg_full' : 'town/ui/patience_seg_empty'), x + 17 + i * 11, y + 5);
}

// Head icons are cropped from the map sprites. The crop box is found once per sprite:
// it starts at the top-most opaque row and is centred on the head.
const headBox = {};
function findHead(key) {
  const im = img('whanau/' + key + '_map');
  const c = document.createElement('canvas'); c.width = im.width; c.height = im.height;
  const g = c.getContext('2d'); g.drawImage(im, 0, 0);
  const d = g.getImageData(0, 0, c.width, c.height).data;
  let top = 0;
  outer: for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4 + 3] > 0) { top = y; break outer; }
  let minX = c.width, maxX = 0;
  for (let y = top; y < top + 8; y++) for (let x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4 + 3] > 0) { minX = Math.min(minX, x); maxX = Math.max(maxX, x); }
  const cx = Math.round((minX + maxX) / 2);
  return { sx: Math.max(0, Math.min(c.width - 24, cx - 12)), sy: Math.max(0, top - 1) };
}

/** 24x24 head icon of a relative. */
export function head(ctx, key, x, y) {
  const b = headBox[key] || (headBox[key] = findHead(key));
  ctx.drawImage(img('whanau/' + key + '_map'), b.sx, b.sy, 24, 24, x, y, 24, 24);
}

/** Chunky pixel button with a text label. */
export function textButton(ctx, r, label, opts = {}) {
  const { down = false, color = COL.gold, text = COL.ink } = opts;
  ctx.fillStyle = COL.ink; ctx.fillRect(r.x - 2, r.y - 2, r.w + 4, r.h + 6);
  ctx.fillStyle = down ? '#c89828' : color; ctx.fillRect(r.x, r.y + (down ? 3 : 0), r.w, r.h);
  ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(r.x, r.y + (down ? 3 : 0), r.w, 2);
  drawText(ctx, label, r.x + r.w / 2, r.y + (r.h - 7 * (opts.scale || 1)) / 2 + (down ? 3 : 0), { align: 'center', color: text, scale: opts.scale || 1 });
}

/** Dim the screen behind an overlay. */
export function dim(ctx, a = 0.6) { ctx.fillStyle = `rgba(36,30,48,${a})`; ctx.fillRect(0, -64, 288, H + 128); }

export { drawText, textWidth };

/** Stars and patience meter. Identical on every screen, and the meter flashes when patience is low. */
export function hud(ctx) {
  stars(ctx, 2, 2, state.stars);
  patienceMeter(ctx, 152, 3, state.patience);
  if (state.patience <= 3 && Math.floor(game.time * 3) % 2 === 0) {
    ctx.strokeStyle = COL.red; ctx.lineWidth = 2;
    ctx.strokeRect(151, 2, 134, 30);
  }
}

/** Small sound toggle for scenes that have no room for the big one. Returns the hit rectangle. */
export function soundButton(ctx, y) {
  const r = { x: 250, y, w: 34, h: 20 };
  ctx.fillStyle = COL.cream; ctx.fillRect(r.x, r.y, r.w, r.h);
  ctx.fillStyle = COL.ink; ctx.fillRect(r.x + 2, r.y + 2, r.w - 4, r.h - 4);
  drawText(ctx, isOn() ? 'SND' : 'MUTE', r.x + r.w / 2, r.y + 7, { align: 'center', color: isOn() ? COL.cream : COL.dim });
  return r;
}
