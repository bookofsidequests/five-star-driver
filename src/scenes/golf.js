// Golf scene: drag back to aim, release to hit. Finishing refills patience.
import { game, go, flip, W, H } from '../engine.js';
import { img } from '../assets.js';
import { sfx, setOn, isOn } from '../audio.js';
import { drawText, drawWrapped } from '../font.js';
import { state, snapshot, MAX_PATIENCE } from '../state.js';
import { hud, soundButton, stars, patienceMeter, panel, textButton, dim, inRect, COL } from '../ui.js';
import { LEVELS, PAR } from '../data/golf.js';

const FY = 48;                 // field top on screen
const TS = 32;
const R = 6;                   // ball radius
const MAX_DRAG = 90, MAX_SPEED = 470;
const MAX_STROKES = 9;
const FRICTION = { f: 1.5, t: 1.5, g: 1.1, r: 3.6, b: 8, o: 1.1, h: 1.5, w: 1.5 };
// circle colliders for objects: radius, bounce, and how far above the sprite base the centre sits
const OBJ = {
  rock: { r: 14, bounce: 0.8, lift: 14 },
  gnome: { r: 10, bounce: 0.8, lift: 16 },
  pudding: { r: 18, bounce: 1.25, lift: 18 },
  sprinkler: { r: 7, bounce: 0.6, lift: 8 },
};
const CONTINUE = { x: 84, y: 330, w: 120, h: 28 };

export const golfScene = {
  enter({ id = 0 } = {}) {
    this.id = id;
    this.lv = LEVELS[id];
    this.tiles = this.lv.rows;
    this.objs = this.lv.objects.map(o => ({ ...o, px: o.x * TS, py: o.y * TS }));
    for (let r = 0; r < 13; r++) for (let c = 0; c < 9; c++) {
      if (this.tiles[r][c] === 't') this.tee = [c * TS + 16, r * TS + 16];
      if (this.tiles[r][c] === 'o') this.hole = [c * TS + 16, r * TS + 16];
    }
    this.ball = { x: this.tee[0], y: this.tee[1], vx: 0, vy: 0, scale: 1 };
    this.last = [...this.tee];
    this.strokes = 0;
    this.drag = null;
    this.mode = 'aim';           // aim, roll, sink, done
    this.msg = 'Drag back to aim. Let go to hit.';
    this.result = null;
    this.t = 0;
  },

  tileAt(px, py) {
    const c = Math.floor(px / TS), r = Math.floor(py / TS);
    if (c < 0 || r < 0 || c > 8 || r > 12) return 'h';
    return this.tiles[r][c];
  },

  // ---------- input ----------
  onDown(x, y) {
    if (inRect({ x: 250, y: 462, w: 34, h: 20 }, x, y)) { setOn(!isOn()); return; }
    if (this.mode === 'done') { if (this.t > 0.8 && inRect(CONTINUE, x, y)) go('map'); return; }
    if (this.mode !== 'aim') return;
    this.drag = { sx: x, sy: y, cx: x, cy: y };
  },
  onMove(x, y) { if (this.drag) { this.drag.cx = x; this.drag.cy = y; } },
  onUp(x, y) {
    if (!this.drag) return;
    const d = this.drag; this.drag = null;
    const dx = d.sx - x, dy = d.sy - y, len = Math.hypot(dx, dy);
    if (len < 12) return;                         // a tap is not a shot
    const power = Math.min(len, MAX_DRAG) / MAX_DRAG;
    this.ball.vx = dx / len * power * MAX_SPEED;
    this.ball.vy = dy / len * power * MAX_SPEED;
    this.last = [this.ball.x, this.ball.y];
    this.strokes++;
    this.mode = 'roll';
    this.msg = '';
    sfx('putt');
  },

  // ---------- physics ----------
  update(dt) {
    this.t += dt;
    if (this.mode === 'roll') {
      const steps = 4;
      for (let i = 0; i < steps && this.mode === 'roll'; i++) this.step(dt / steps);
    } else if (this.mode === 'sink') {
      const b = this.ball;
      b.x += (this.hole[0] - b.x) * Math.min(1, dt * 12); b.y += (this.hole[1] - b.y) * Math.min(1, dt * 12);
      b.scale -= dt * 2.5;
      if (b.scale <= 0) this.finish();
    }
  },

  step(dt) {
    const b = this.ball;
    // move one axis at a time so we can bounce off hedges
    b.x += b.vx * dt;
    if (this.hitsHedge(b.x, b.y)) { b.x -= b.vx * dt; b.vx *= -0.8; sfx('bounce'); }
    b.y += b.vy * dt;
    if (this.hitsHedge(b.x, b.y)) { b.y -= b.vy * dt; b.vy *= -0.8; sfx('bounce'); }

    // bumpers, rocks and gnomes
    for (const o of this.objs) {
      const def = OBJ[o.type], cx = o.px, cy = o.py + 16 - def.lift;
      const dx = b.x - cx, dy = b.y - cy, d = Math.hypot(dx, dy), min = def.r + R;
      if (d < min && d > 0.001) {
        const nx = dx / d, ny = dy / d;
        b.x = cx + nx * min; b.y = cy + ny * min;
        const dot = b.vx * nx + b.vy * ny;
        if (dot < 0) { b.vx -= (1 + def.bounce) * dot * nx; b.vy -= (1 + def.bounce) * dot * ny; sfx('bounce'); }
      }
    }

    const tile = this.tileAt(b.x, b.y);
    if (tile === 'w') return this.splash();
    const speed = Math.hypot(b.vx, b.vy);

    // the hole
    const hd = Math.hypot(b.x - this.hole[0], b.y - this.hole[1]);
    if ((hd < 9 && speed < 300) || (hd < 14 && speed < 70)) { this.mode = 'sink'; sfx('sink'); return; }

    // friction depends on what we are rolling over
    const k = FRICTION[tile] || 1.5;
    const f = Math.exp(-k * dt);
    b.vx *= f; b.vy *= f;
    if (speed < 14) { b.vx = b.vy = 0; this.settle(); }
  },

  hitsHedge(x, y) {
    for (const [ox, oy] of [[-R, 0], [R, 0], [0, -R], [0, R]]) if (this.tileAt(x + ox, y + oy) === 'h') return true;
    return false;
  },

  splash() {
    sfx('splash');
    this.strokes++;
    this.ball.x = this.last[0]; this.ball.y = this.last[1]; this.ball.vx = this.ball.vy = 0;
    this.msg = 'SPLASH! One stroke added. Back to where you hit from.';
    this.settle(true);
  },

  settle(fromSplash) {
    if (this.strokes >= MAX_STROKES) { this.msg = 'Picked up the ball. Time to move on.'; return this.finish(); }
    this.mode = 'aim';
    if (!fromSplash) this.msg = this.tileAt(this.ball.x, this.ball.y) === 'b' ? 'In the bunker. Hit it harder.' : '';
  },

  finish() {
    if (this.mode === 'done') return;
    this.mode = 'done'; this.t = 0;
    this.strokes = Math.min(this.strokes, MAX_STROKES);
    const bonus = this.strokes <= PAR && state.stars < 5;
    if (bonus) state.stars++;
    state.patience = MAX_PATIENCE;
    state.golfUsed.push(this.id);
    state.checkpoint = snapshot();
    this.result = { bonus };
    sfx(this.strokes <= PAR ? 'jingle' : 'star');
  },

  // ---------- drawing ----------
  draw(ctx) {
    const f = flip(0.5);
    ctx.fillStyle = '#241e30'; ctx.fillRect(0, 0, W, H);
    hud(ctx);

    ctx.save(); ctx.translate(0, FY);
    for (let r = 0; r < 13; r++) for (let c = 0; c < 9; c++) {
      const t = this.tiles[r][c];
      const key = { h: 'hedge', f: (r + c) % 2 ? 'fairway_a' : 'fairway_b', r: 'rough', g: 'green', o: 'hole', b: 'bunker', w: 'water_' + f, t: 'tee' }[t];
      ctx.drawImage(img('town/golf/' + key), c * TS, r * TS);
    }
    // sorted sprites: obstacles, flag and ball
    const items = this.objs.map(o => ({ sy: o.py + 16, draw: () => {
      const im = img('town/golf/' + o.type + (o.type === 'sprinkler' ? '_' + f : ''));
      ctx.drawImage(im, Math.round(o.px - im.width / 2), Math.round(o.py + 16 - im.height));
    } }));
    const flag = img('town/golf/flag_' + f);
    items.push({ sy: this.hole[1] + 8, draw: () => ctx.drawImage(flag, Math.round(this.hole[0] - 8), Math.round(this.hole[1] + 4 - flag.height)) });
    const b = this.ball, bi = img('town/golf/ball');
    items.push({ sy: b.y + 1, draw: () => {
      const s = Math.max(0.1, b.scale), w = Math.round(18 * s);
      ctx.drawImage(bi, Math.round(b.x - w / 2), Math.round(b.y - w / 2), w, w);
    } });
    items.sort((a, c) => a.sy - c.sy).forEach(i => i.draw());

    // aim arrow and power dots
    if (this.drag && this.mode === 'aim') {
      const d = this.drag, dx = d.sx - d.cx, dy = d.sy - d.cy, len = Math.hypot(dx, dy);
      if (len > 6) {
        const p = Math.min(len, MAX_DRAG) / MAX_DRAG, ang = Math.atan2(dy, dx);
        ctx.fillStyle = p > 0.85 ? COL.red : COL.cream;
        for (let i = 1; i <= 6; i++) if (i / 6 <= p + 0.1) ctx.fillRect(Math.round(b.x + Math.cos(ang) * i * 10 - 1), Math.round(b.y + Math.sin(ang) * i * 10 - 1), 3, 3);
        ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(ang);
        ctx.drawImage(img('town/golf/aim_arrow'), 14 + p * 54, -10);
        ctx.restore();
      }
    }
    ctx.restore();

    soundButton(ctx, 462);
    // footer
    drawText(ctx, this.lv.name, W / 2, 468, { align: 'center', color: COL.gold });
    drawText(ctx, 'STROKES ' + this.strokes + '   PAR ' + PAR, W / 2, 481, { align: 'center', color: COL.cream });
    if (this.msg) drawWrapped(ctx, this.msg, 10, 495, W - 20, { align: 'center', color: COL.cream });

    if (this.mode === 'done') this.drawDone(ctx);
  },

  drawDone(ctx) {
    dim(ctx, 0.6);
    panel(ctx, 20, 120, W - 40, 260);
    const n = this.strokes;
    const title = n === 1 ? 'HOLE IN ONE!' : n === 2 ? 'BIRDIE!' : n === 3 ? 'PAR!' : n === 4 ? 'BOGEY' : 'KEEP AT IT';
    drawText(ctx, title, W / 2, 146, { align: 'center', scale: 3, color: COL.ink });
    drawText(ctx, 'IN ' + n + ' (PAR ' + PAR + ')', W / 2, 184, { align: 'center', scale: 2, color: COL.ink });
    drawText(ctx, 'PATIENCE REFILLED', W / 2, 220, { align: 'center', color: COL.ink });
    patienceMeter(ctx, 78, 238, state.patience);
    if (this.result.bonus) drawText(ctx, 'BONUS STAR!', W / 2, 282, { align: 'center', scale: 2, color: '#c89828' });
    else if (n <= PAR) drawText(ctx, 'FIVE STARS ALREADY', W / 2, 286, { align: 'center', color: COL.ink });
    else drawText(ctx, 'PAR OR BETTER EARNS A STAR', W / 2, 286, { align: 'center', color: COL.dim });
    textButton(ctx, CONTINUE, 'ON WE GO', { scale: 1 });
  },
};
