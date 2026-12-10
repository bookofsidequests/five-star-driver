// Small drawing helpers shared by scenes: panels, buttons, stars, patience meter, head icons.
import { img } from './assets.js';
import { drawText, textWidth } from './font.js';
import { MAX_PATIENCE } from './state.js';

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

/** Head icon cropped from a relative's map sprite. */
export function head(ctx, key, x, y) {
  ctx.drawImage(img('whanau/' + key + '_map'), 8, 0, 24, 24, x, y, 24, 24);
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
export function dim(ctx, a = 0.6) { ctx.fillStyle = `rgba(36,30,48,${a})`; ctx.fillRect(0, 0, 288, 512); }

export { drawText, textWidth };
