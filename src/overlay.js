// "How to play" overlay: three short lines, tap to close.
import { game, W, H } from './engine.js';
import { panel, COL, dim } from './ui.js';
import { drawText, drawWrapped } from './font.js';

const LINES = [
  '1. TAP THE MAP TO DRIVE. PARK AT A HOUSE TO PICK UP A RELATIVE.',
  '2. WIN THEM OVER WITH SMALL TALK. EACH ONE HAS A WEAKNESS.',
  '3. KEEP YOUR 5 STARS. GOLF FLAGS REFILL PATIENCE. THEN GO TO DINNER.',
];

export function showHelp() {
  game.overlay = {
    onDown() { game.overlay = null; },
    draw(ctx) {
      dim(ctx, 0.7);
      panel(ctx, 20, 150, W - 40, 200);
      drawText(ctx, 'HOW TO PLAY', W / 2, 170, { align: 'center', scale: 2, color: COL.ink });
      let y = 200;
      for (const l of LINES) y += drawWrapped(ctx, l, 38, y, W - 76, { color: COL.ink }) + 8;
      drawText(ctx, 'TAP TO CLOSE', W / 2, 322, { align: 'center', color: COL.dim });
    },
  };
}
