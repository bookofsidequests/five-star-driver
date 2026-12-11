// Title screen: car on the road, name box, Start, sound toggle and How to play.
import { game, go, flip, W, H } from '../engine.js';
import { img } from '../assets.js';
import { drawText } from '../font.js';
import { state, newRun, loadName, saveName } from '../state.js';
import { sfx, isOn, setOn } from '../audio.js';
import { textButton, inRect, COL } from '../ui.js';
import { houses } from '../data/map.js';
import { showHelp } from '../overlay.js';
import { VERSION } from '../version.js';
import { isUnlocked } from '../unlock.js';

const input = document.getElementById('nameInput');
const START = { x: 84, y: 346, w: 120, h: 30 };
const BONUS = { x: 44, y: 388, w: 200, h: 26 };
const SOUND = { x: 44, y: 428, w: 90, h: 24 };
const HELP = { x: 154, y: 428, w: 90, h: 24 };

export const titleScene = {
  fullHeight: true,
  enter() {
    input.hidden = false;
    input.value = state.name || loadName();
    this.down = null;
    this.warn = 0;
    this.bonus = isUnlocked();
    this.carX = -60;
  },
  exit() { input.hidden = true; },

  begin() {
    const name = input.value.trim().replace(/[^\p{L}\p{N} '-]/gu, '').slice(0, 12);
    if (!name) { this.warn = 1.5; input.focus(); sfx('bad'); return; }
    state.name = name;
    saveName(name);
    input.blur();
    input.hidden = true;
    newRun({ x: houses[0].door[0], y: houses[0].door[1] });
    sfx('pickup');
    go('map');
  },

  onDown(x, y) {
    input.blur();                                  // close the phone keyboard when tapping the canvas
    for (const [r, id] of [[START, 'start'], [SOUND, 'sound'], [HELP, 'help'], ...(this.bonus ? [[BONUS, 'bonus']] : [])]) {
      if (inRect(r, x, y)) { this.down = id; sfx('tap'); return; }
    }
    this.down = null;
  },
  onUp(x, y) {
    const id = this.down; this.down = null;
    if (id === 'start' && inRect(START, x, y)) this.begin();
    if (id === 'sound' && inRect(SOUND, x, y)) setOn(!isOn());
    if (id === 'help' && inRect(HELP, x, y)) { input.blur(); showHelp(); }
    if (id === 'bonus' && inRect(BONUS, x, y)) { input.blur(); input.hidden = true; sfx('pickup'); go('golf', { course: true, hole: 0, scores: [] }); }
  },

  update(dt) {
    this.carX += 70 * dt;
    if (this.carX > W + 60) this.carX = -60;
    if (this.warn > 0) this.warn -= dt;
  },

  draw(ctx) {
    input.style.visibility = game.overlay ? 'hidden' : 'visible';
    // sky, hills, grass, road
    ctx.fillStyle = '#9cd4f0'; ctx.fillRect(0, 0, W, H);
    ctx.drawImage(img('town/backdrops/port_hills'), -48, 140);
    for (let y = 236; y < H; y += 32) for (let x = 0; x < W; x += 32)
      ctx.drawImage(img('town/tiles/' + (y === 236 ? 'road_10' : ((x + y) / 32) % 2 ? 'grass_a' : 'grass_b')), x, y);
    // car
    ctx.drawImage(img('vehicles/car_right_' + flip(0.15)), Math.round(this.carX - 32), 236 + 16 + 16 - 48);

    // title
    drawText(ctx, 'FIVE STAR', W / 2, 36, { align: 'center', scale: 4, color: COL.gold, shadow: COL.ink });
    drawText(ctx, 'DRIVER', W / 2, 78, { align: 'center', scale: 5, color: COL.cream, shadow: COL.ink });
    for (let i = 0; i < 5; i++) ctx.drawImage(img('town/ui/star_full'), 74 + i * 28 - (i ? 0 : 0), 124 + Math.round(Math.sin(game.time * 4 + i) * 2));
    drawText(ctx, 'A CHRISTMAS GIFT GAME', W / 2, 168, { align: 'center', color: COL.ink });

    // name prompt (the HTML input sits at y=300)
    const warn = this.warn > 0 && Math.floor(this.warn * 6) % 2 === 0;
    drawText(ctx, warn ? 'TYPE YOUR NAME FIRST' : 'WHAT SHOULD THE PASSENGERS CALL YOU?', W / 2, 284, { align: 'center', color: warn ? COL.red : COL.ink, shadow: warn ? null : '#fff8e8' });

    textButton(ctx, START, 'START', { down: this.down === 'start', scale: 2 });
    if (this.bonus) textButton(ctx, BONUS, 'BONUS GOLF: HAGLEY OPEN', { down: this.down === 'bonus', color: '#78c850' });
    textButton(ctx, SOUND, isOn() ? 'SOUND ON' : 'SOUND OFF', { down: this.down === 'sound', color: COL.cream });
    textButton(ctx, HELP, 'HOW TO PLAY', { down: this.down === 'help', color: COL.cream });
    drawText(ctx, 'V' + VERSION, W - 6, H - 12, { align: 'right', color: COL.cream, shadow: COL.ink });
    if (!isOn() && Math.floor(game.time * 2) % 2 === 0) drawText(ctx, 'TAP SOUND ON FOR MUSIC', W / 2, 462, { align: 'center', color: COL.ink, shadow: COL.cream });
    drawText(ctx, 'ONE FINGER. TAP TO PLAY.', W / 2, 482, { align: 'center', color: COL.cream, shadow: COL.ink });
  },
};

// Enter key starts the game too (desktop bonus)
input.addEventListener('keydown', e => { if (e.key === 'Enter' && game.scene === titleScene) titleScene.begin(); });
