// Final screen: Merry Christmas certificate with the player's name and star rating.
import { game, go, W, H } from '../engine.js';
import { img } from '../assets.js';
import { sfx, setOn, isOn } from '../audio.js';
import { drawText, drawWrapped } from '../font.js';
import { state, newRun } from '../state.js';
import { textButton, soundButton, inRect, COL } from '../ui.js';
import { houses } from '../data/map.js';
import { unlock } from '../unlock.js';

const CX = 12, CY = 70;                       // certificate position on screen
const STAR_X = [59, 94, 129, 164, 199];       // star slot centres inside the frame
const STAR_Y = 120;
const AGAIN = { x: 84, y: 372, w: 120, h: 30 };
const BONUS = { x: 44, y: 416, w: 200, h: 26 };
const CONFETTI = ['#e0505a', '#f8c838', '#78c850', '#3a9aa8', '#fff8e8'];

export const certificateScene = {
  enter() {
    this.t = 0;
    this.popped = 0;
    unlock();                                   // the bonus course is now available from the title screen
    sfx('fanfare');
    this.down = false;
    this.bits = Array.from({ length: 40 }, (_, i) => ({
      x: (i * 53) % W, y: -((i * 37) % 300), v: 30 + (i * 17) % 40, c: CONFETTI[i % 5], w: 2 + i % 3,
    }));
  },

  onDown(x, y) {
    if (inRect({ x: 250, y: 450, w: 34, h: 20 }, x, y)) { setOn(!isOn()); return; }
    if (inRect(AGAIN, x, y)) this.down = true;
    if (inRect(BONUS, x, y) && this.t > 1) go('golf', { course: true, hole: 0, scores: [] });
  },
  onUp(x, y) {
    if (this.down && inRect(AGAIN, x, y)) {
      newRun({ x: houses[0].door[0], y: houses[0].door[1] });
      go('map');
    }
    this.down = false;
  },

  update(dt) {
    this.t += dt;
    const due = Math.min(state.stars, Math.floor((this.t - 0.6) / 0.35) + 1);
    if (this.t > 0.6 && due > this.popped) { this.popped = due; sfx('star'); }
    for (const b of this.bits) { b.y += b.v * dt; if (b.y > H) b.y = -4; }
  },

  draw(ctx) {
    ctx.fillStyle = '#241e30'; ctx.fillRect(0, 0, W, H);
    for (const b of this.bits) { ctx.fillStyle = b.c; ctx.fillRect(Math.round(b.x), Math.round(b.y), b.w, b.w); }

    ctx.drawImage(img('town/ui/certificate'), CX, CY);
    drawText(ctx, 'MERRY CHRISTMAS', CX + 132, CY + 30, { align: 'center', scale: 2, color: '#b8282e' });
    drawText(ctx, state.name, CX + 132, CY + 70, { align: 'center', scale: 2, color: COL.ink });
    drawText(ctx, 'WAS RATED', CX + 132, CY + 94, { align: 'center', color: COL.ink });

    for (let i = 0; i < 5; i++) {
      const x = CX + STAR_X[i], y = CY + STAR_Y;
      // blank out the printed star first, then draw the earned or empty one
      ctx.fillStyle = '#ffffff'; ctx.fillRect(x - 16, y - 16, 32, 32);
      if (i < state.stars) {
        const age = this.t - (0.6 + i * 0.35);
        if (age < 0) continue;
        const s = age < 0.3 ? 1 + Math.sin(age / 0.3 * Math.PI) * 0.7 : 1;
        const w = Math.round(28 * s);
        ctx.drawImage(img('town/ui/star_full'), Math.round(x - w / 2), Math.round(y - w / 2), w, w);
      } else ctx.drawImage(img('town/ui/star_empty'), x - 14, y - 14);
    }
    drawText(ctx, 'BY THE WHOLE WHANAU', CX + 132, CY + 160, { align: 'center', color: COL.ink });

    const say = state.stars >= 5 ? 'A perfect five star driver!' : state.stars >= 3 ? 'Great drive. Everyone made it to dinner.' : 'Bumpy ride, but everyone ate well.';
    drawWrapped(ctx, say, 20, 286, W - 40, { align: 'center', color: COL.cream });
    drawWrapped(ctx, 'Merry Christmas and thanks for the lifts.', 20, 314, W - 40, { align: 'center', color: COL.gold });
    textButton(ctx, AGAIN, 'PLAY AGAIN', { down: this.down });
    textButton(ctx, BONUS, 'BONUS GOLF UNLOCKED', { color: '#78c850' });
    soundButton(ctx, 450);
  },
};
