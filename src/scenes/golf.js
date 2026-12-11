// Golf scene: drag back to aim, release to hit. Finishing refills patience.
// Course mode (the bonus Hagley Open) plays nine holes in a row with a scorecard and changes nothing in the main game.
import { game, go, flip, W, H } from '../engine.js';
import { img } from '../assets.js';
import { sfx, setOn, isOn } from '../audio.js';
import { drawText, drawWrapped } from '../font.js';
import { state, snapshot, MAX_PATIENCE } from '../state.js';
import { hud, soundButton, stars, patienceMeter, panel, textButton, dim, inRect, COL } from '../ui.js';
import { LEVELS, COURSE, PAR } from '../data/golf.js';
import { loadBest, saveBest } from '../unlock.js';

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
const VIEW_H = 416;            // visible field height
const CARD_BTN = { x: 84, y: 372, w: 120, h: 28 };
const CARD_MENU = { x: 84, y: 408, w: 120, h: 24 };

export const golfScene = {
  enter({ id = 0, course = false, hole = 0, scores = [] } = {}) {
    this.course = course;
    this.hole_i = hole;
    this.scores = scores;
    this.id = id;
    this.lv = course ? COURSE[hole] : LEVELS[id];
    this.par = this.lv.par || PAR;
    this.tiles = this.lv.rows;
    this.R = this.tiles.length;
    this.objs = this.lv.objects.map(o => ({ ...o, px: o.x * TS, py: o.y * TS }));
    for (let r = 0; r < this.R; r++) for (let c = 0; c < 9; c++) {
      if (this.tiles[r][c] === 't') this.tee = [c * TS + 16, r * TS + 16];
      if (this.tiles[r][c] === 'o') this.hole = [c * TS + 16, r * TS + 16];
    }
    this.ball = { x: this.tee[0], y: this.tee[1], vx: 0, vy: 0, scale: 1 };
    this.last = [...this.tee];
    this.strokes = 0;
    this.drag = null;
    this.mode = 'aim';           // aim, roll, sink, done, card
    this.msg = 'Drag back to aim. Let go to hit.';
    this.result = null;
    this.t = 0;
    // camera: tall holes scroll. Start by looking at the flag, then swing back to the ball.
    this.preview = this.R * TS > VIEW_H ? 1.6 : 0;
    this.camY = this.camTarget();
    this.best = course ? loadBest() : null;
  },

  camTarget() {
    const max = Math.max(0, this.R * TS - VIEW_H);
    const focus = this.preview > 0 ? this.hole[1] : this.ball.y;
    return Math.max(0, Math.min(max, focus - VIEW_H / 2));
  },

  tileAt(px, py) {
    const c = Math.floor(px / TS), r = Math.floor(py / TS);
    if (c < 0 || r < 0 || c > 8 || r >= this.R) return 'h';
    return this.tiles[r][c];
  },

  // ---------- input ----------
  onDown(x, y) {
    if (inRect({ x: 250, y: 462, w: 34, h: 20 }, x, y)) { setOn(!isOn()); return; }
    if (this.mode === 'card') {
      if (inRect(CARD_BTN, x, y)) go('golf', { course: true, hole: 0, scores: [] });
      else if (inRect(CARD_MENU, x, y)) go('title');
      return;
    }
    if (this.mode === 'done') {
      if (this.t > 0.8 && inRect(this.course ? { ...CONTINUE, y: 280 } : CONTINUE, x, y)) {
        if (!this.course) go('map');
        else if (this.hole_i < COURSE.length - 1) go('golf', { course: true, hole: this.hole_i + 1, scores: this.scores });
        else { this.mode = 'card'; this.t = 0; sfx('fanfare'); }
      }
      return;
    }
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
    if (this.preview > 0) this.preview -= dt;
    this.camY += (this.camTarget() - this.camY) * Math.min(1, dt * 5);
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
    if (this.course) {
      this.scores = [...this.scores, this.strokes];
      this.result = {};
      sfx(this.strokes <= this.par ? 'jingle' : 'star');
      if (this.hole_i === COURSE.length - 1) {
        const total = this.scores.reduce((a, b) => a + b, 0);
        this.newBest = !this.best || total < this.best;
        if (this.newBest) saveBest(total);
      }
      return;
    }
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
    if (this.course) this.drawCourseHeader(ctx); else hud(ctx);

    ctx.save();
    ctx.beginPath(); ctx.rect(0, FY, W, VIEW_H); ctx.clip();
    ctx.translate(0, FY - Math.round(this.camY));
    for (let r = 0; r < this.R; r++) for (let c = 0; c < 9; c++) {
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
    drawText(ctx, 'STROKES ' + this.strokes + '   PAR ' + this.par, W / 2, 481, { align: 'center', color: COL.cream });
    if (this.msg) drawWrapped(ctx, this.msg, 10, 495, W - 20, { align: 'center', color: COL.cream });

    if (this.mode === 'done') this.drawDone(ctx);
    if (this.mode === 'card') this.drawCard(ctx);
  },

  drawCourseHeader(ctx) {
    drawText(ctx, 'HAGLEY OPEN', 6, 6, { color: COL.gold, scale: 2 });
    drawText(ctx, 'HOLE ' + (this.hole_i + 1) + ' OF ' + COURSE.length, 6, 26, { color: COL.cream });
    const total = this.scores.reduce((a, b) => a + b, 0), par = COURSE.slice(0, this.scores.length).reduce((a, l) => a + l.par, 0);
    const d = total - par;
    drawText(ctx, this.scores.length ? 'SCORE ' + (d > 0 ? '+' : '') + d : 'SCORE E', W - 6, 14, { align: 'right', color: d < 0 ? COL.green : d > 0 ? COL.cream : COL.gold, scale: 2 });
  },

  drawCard(ctx) {
    dim(ctx, 0.85);
    panel(ctx, 8, 70, W - 16, 380);
    drawText(ctx, 'SCORECARD', W / 2, 92, { align: 'center', scale: 2, color: COL.ink });
    const labels = [['HOLE', 130], ['PAR', 148], ['YOU', 166]];
    labels.forEach(([t, y]) => drawText(ctx, t, 18, y, { color: COL.ink }));
    COURSE.forEach((l, i) => {
      const x = 56 + i * 23, n = this.scores[i], d = n - l.par;
      drawText(ctx, String(i + 1), x, 130, { color: COL.ink });
      drawText(ctx, String(l.par), x, 148, { color: COL.dim });
      drawText(ctx, String(n), x, 166, { color: d < 0 ? '#2a8a2a' : d > 0 ? '#b8282e' : COL.ink });
    });
    const total = this.scores.reduce((a, b) => a + b, 0), par = COURSE.reduce((a, l) => a + l.par, 0), diff = total - par;
    drawText(ctx, 'TOTAL ' + total + '   PAR ' + par, W / 2, 196, { align: 'center', scale: 2, color: COL.ink });
    drawText(ctx, diff === 0 ? 'LEVEL PAR' : Math.abs(diff) + (diff < 0 ? ' UNDER PAR' : ' OVER PAR'), W / 2, 224, { align: 'center', scale: 2, color: diff <= 0 ? '#2a8a2a' : '#b8282e' });
    const say = diff <= -3 ? 'Champion of Hagley Park!' : diff <= 0 ? 'Par or better. Absolute legend.' : diff <= 6 ? 'A lovely round. Sunscreen and a pavlova.' : 'Good sport. Hagley will have you back.';
    drawWrapped(ctx, say, 28, 256, W - 56, { align: 'center', color: COL.ink });
    drawText(ctx, this.newBest ? 'NEW BEST!' : 'BEST ' + this.best, W / 2, 300, { align: 'center', scale: 2, color: this.newBest ? '#c89828' : COL.dim });
    textButton(ctx, CARD_BTN, 'PLAY AGAIN', {});
    textButton(ctx, CARD_MENU, 'MENU', { color: COL.cream });
  },

  drawDone(ctx) {
    dim(ctx, 0.6);
    if (this.course) {
      panel(ctx, 20, 150, W - 40, 190);
      const n = this.strokes, d = n - this.par;
      const title = n === 1 ? 'HOLE IN ONE!' : d <= -2 ? 'EAGLE!' : d === -1 ? 'BIRDIE!' : d === 0 ? 'PAR!' : d === 1 ? 'BOGEY' : 'KEEP AT IT';
      drawText(ctx, title, W / 2, 176, { align: 'center', scale: 3, color: COL.ink });
      drawText(ctx, 'IN ' + n + ' (PAR ' + this.par + ')', W / 2, 214, { align: 'center', scale: 2, color: COL.ink });
      drawText(ctx, this.hole_i < COURSE.length - 1 ? 'NEXT UP: ' + COURSE[this.hole_i + 1].name : 'THAT WAS THE LAST HOLE', W / 2, 250, { align: 'center', color: COL.dim });
      textButton(ctx, { ...CONTINUE, y: 280 }, this.hole_i < COURSE.length - 1 ? 'NEXT HOLE' : 'SCORECARD', { scale: 1 });
      return;
    }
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
