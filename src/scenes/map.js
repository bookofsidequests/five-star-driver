// Map scene: top-down town, tap to drive, pick up relatives, golf stops, dinner hall.
import { game, go, flip, W, H } from '../engine.js';
import { img } from '../assets.js';
import { sfx, isOn, setOn } from '../audio.js';
import { drawText, textWidth, drawWrapped } from '../font.js';
import { state, snapshot, MAX_PATIENCE } from '../state.js';
import { hud, stars, patienceMeter, head, panel, inRect, COL, dim } from '../ui.js';
import { WHANAU, KEYS, BALANCE } from '../data/whanau.js';
import { addPatience } from '../state.js';
import * as M from '../data/map.js';
import { showHelp } from '../overlay.js';

const { TS, MAP_W, MAP_H } = M;
const WORLD_W = MAP_W * TS, WORLD_H = MAP_H * TS;
const CAR_SPEED = 130;
const SKY = '#9cd4f0';
const ANIMATED = new Set(['street_lamp', 'christmas_tree']);
const SOUND_BTN = { x: 232, y: 36, w: 26, h: 22 };
const HELP_BTN = { x: 260, y: 36, w: 24, h: 22 };

const center = (t) => [(t[0] + 0.5) * TS, (t[1] + 0.5) * TS];

// ---- static scenery, built once ----
let statics = null;
function buildStatics() {
  const list = [];
  for (const l of M.landmarks) list.push({ key: l.img, cx: (l.ax + 0.5) * TS, by: (l.ay + 1) * TS, over: l.over });
  for (const [t, ax, ay] of M.trees) list.push({ key: 'town/trees/' + t, cx: (ax + 0.5) * TS, by: (ay + 1) * TS });
  for (const [t, ax, ay] of M.props) list.push({ key: 'town/props/' + t, cx: (ax + 0.5) * TS, by: (ay + 1) * TS, anim: ANIMATED.has(t) });
  for (const h of M.houses) list.push({ key: 'town/houses/house_' + h.key, cx: (h.door[0] + 0.5) * TS, by: h.door[1] * TS, anim: true, house: h });
  list.push({ key: 'town/houses/dinner_hall', cx: (M.dinner.door[0] + 0.5) * TS, by: M.dinner.door[1] * TS, anim: true, dinner: true });
  M.golfStops.forEach(s => list.push({ key: 'town/golf/flag', cx: (s.door[0] + 0.5) * TS, by: s.door[1] * TS - 2, anim: true, golf: s }));
  return list;
}

// All drivable tiles, used to snap taps to the nearest road
const roadTiles = [];
for (let y = 0; y < MAP_H; y++) for (let x = 0; x < MAP_W; x++) if (M.isRoad(x, y)) roadTiles.push([x, y]);

/** Breadth first search over road tiles. Returns tile list from a to b (inclusive) or null. */
function bfs(a, b) {
  const key = (t) => t[1] * MAP_W + t[0];
  const prev = new Map([[key(a), null]]);
  const q = [a];
  while (q.length) {
    const c = q.shift();
    if (c[0] === b[0] && c[1] === b[1]) {
      const out = [];
      for (let t = c; t; t = prev.get(key(t))) out.unshift(t);
      return out;
    }
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const n = [c[0] + dx, c[1] + dy];
      if (M.isRoad(n[0], n[1]) && !prev.has(key(n))) { prev.set(key(n), c); q.push(n); }
    }
  }
  return null;
}

export const mapScene = {
  fullHeight: true,
  enter(params = {}) {
    if (!statics) statics = buildStatics();
    const start = state.car || { x: M.houses[0].door[0], y: M.houses[0].door[1] };
    const [px, py] = center([start.x, start.y]);
    this.car = { x: px, y: py, tx: start.x, ty: start.y, path: [], dir: 'right', moving: false };
    this.marker = null;
    this.pickup = null;
    this.toast = null;
    this.hintT = 6;
    this.driveT = 0;
    this.cam = { x: 0, y: 0 };
    this.follow(true);
    if (params.toast) this.say(params.toast);
  },

  say(text, t = 2.5) { this.toast = { text, t }; },

  follow() {
    this.cam.x = Math.max(0, Math.min(WORLD_W - W, this.car.x - W / 2));
    this.cam.y = Math.max(0, Math.min(WORLD_H - H, this.car.y - H / 2 - 30));
  },

  // ---------- input ----------
  onDown(x, y) {
    if (this.pickup) return;
    if (inRect(SOUND_BTN, x, y)) { setOn(!isOn()); return; }
    if (inRect(HELP_BTN, x, y)) { showHelp(); return; }
    sfx('tap');
    const wx = x + this.cam.x, wy = y + this.cam.y;
    this.marker = { x: wx, y: wy, t: 0 };
    let target = null;
    // tapping a house, the dinner hall or a golf flag aims for its door
    for (const s of [...statics].reverse()) {
      if (!(s.house || s.dinner || s.golf)) continue;
      const im = img(s.key + (s.anim ? '_0' : ''));
      if (wx >= s.cx - im.width / 2 && wx <= s.cx + im.width / 2 && wy >= s.by - im.height && wy <= s.by) {
        target = (s.house ? s.house.door : s.dinner ? M.dinner.door : s.golf.door).slice();
        break;
      }
    }
    if (!target) {
      const tx = Math.floor(wx / TS), ty = Math.floor(wy / TS);
      if (M.isRoad(tx, ty)) target = [tx, ty];
      else {
        let best = 1e9;
        for (const t of roadTiles) {
          const c = center(t), d = (c[0] - wx) ** 2 + (c[1] - wy) ** 2;
          if (d < best) { best = d; target = t; }
        }
      }
    }
    this.driveTo(target);
  },

  driveTo(target) {
    const car = this.car;
    const from = car.path.length ? car.path[0] : [car.tx, car.ty];   // finish the tile we are heading for
    const route = bfs(from, target);
    if (!route) return;
    car.path = car.path.length ? route : route.slice(1);
    if (car.path.length === 0) this.arrive();     // already there (e.g. tapping your own door)
  },

  // ---------- arriving somewhere ----------
  arrive() {
    const t = [this.car.tx, this.car.ty];
    const at = (d) => d[0] === t[0] && d[1] === t[1];
    state.car = { x: t[0], y: t[1] };
    const house = M.houses.find(h => h.key !== 'home' && at(h.door));
    if (house && !state.picked.includes(house.key)) return this.startPickup(house);
    const stop = M.golfStops.find(s => at(s.door));
    if (stop && !state.golfUsed.includes(stop.id)) { sfx('pickup'); return go('golf', { id: stop.id }); }
    if (at(M.dinner.door)) {
      if (state.picked.length >= KEYS.length) { sfx('pickup'); return go('dinner'); }
      this.say('Dinner is not ready. Pick up all ' + KEYS.length + ' whanau first.', 3);
    }
  },

  startPickup(house) {
    const [cx] = center(house.door);
    this.pickup = { key: house.key, x: cx - 34, y: house.door[1] * TS + 2, t: 0 };
    sfx('pickup');
  },

  // ---------- update ----------
  update(dt) {
    const car = this.car;
    if (this.marker) { this.marker.t += dt; if (this.marker.t > 0.9) this.marker = null; }
    if (this.toast) { this.toast.t -= dt; if (this.toast.t <= 0) this.toast = null; }
    if (this.hintT > 0) this.hintT -= dt;

    // first time patience drops below half, point the player at the golf flags
    if (!state.lowTip && state.patience < MAX_PATIENCE / 2 && !this.pickup) {
      state.lowTip = true;
      this.say('Patience is below half! Drive to a golf flag in the park to recharge it.', 6);
    }

    // patience slowly runs out while you drive, so golf flags are worth a detour
    if (car.moving && state.patience > 0) {
      this.driveT += dt;
      if (this.driveT >= BALANCE.driveDrainSecs) {
        this.driveT = 0; addPatience(-1);
        if (state.patience <= 3) this.say('Patience is low! Park at a golf flag to refill it.', 3);
      }
    }

    if (car.path.length) {
      const [gx, gy] = center(car.path[0]);
      const dx = gx - car.x, dy = gy - car.y, d = Math.hypot(dx, dy);
      const step = CAR_SPEED * dt;
      car.moving = true;
      if (d > 0.001) car.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
      if (d <= step) {
        car.x = gx; car.y = gy;
        [car.tx, car.ty] = car.path.shift();
        if (!car.path.length) { car.moving = false; this.arrive(); }
      } else { car.x += dx / d * step; car.y += dy / d * step; }
    }

    if (this.pickup) {
      const p = this.pickup;
      p.t += dt;
      const tx = car.x - 8, ty = car.y + 14;
      const dx = tx - p.x, dy = ty - p.y, d = Math.hypot(dx, dy);
      if (d < 3) { if (!p.done) { p.done = true; go('battle', { key: p.key }); } }
      else { const st = Math.min(d, 44 * dt); p.x += dx / d * st; p.y += dy / d * st; }
    }
    this.follow();
  },

  // ---------- drawing ----------
  draw(ctx) {
    const cam = this.cam, cx = Math.round(cam.x), cy = Math.round(cam.y);
    const f = flip(0.5);
    ctx.fillStyle = SKY; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.translate(-cx, -cy);

    // ground tiles
    const x0 = Math.max(0, Math.floor(cx / TS)), x1 = Math.min(MAP_W - 1, Math.floor((cx + W) / TS));
    const y0 = Math.max(M.HILLS_ROWS, Math.floor(cy / TS)), y1 = Math.min(MAP_H - 1, Math.floor((cy + H) / TS));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) ctx.drawImage(img(M.tileKey(x, y, f)), x * TS, y * TS);
    // Port Hills backdrop, tiled along the top
    const hills = img('town/backdrops/port_hills');
    if (cy < 96) for (let x = 0; x < WORLD_W; x += hills.width) if (x + hills.width > cx && x < cx + W) ctx.drawImage(hills, x, 0);

    // sorted objects
    const items = [];
    for (const s of statics) {
      const im = img(s.key + (s.anim ? '_' + f : ''));
      if (s.cx + im.width / 2 < cx || s.cx - im.width / 2 > cx + W || s.by < cy || s.by - im.height > cy + H) continue;
      items.push({ sy: s.over ? 99999 : s.by, draw: () => ctx.drawImage(im, Math.round(s.cx - im.width / 2), Math.round(s.by - im.height)) });
    }
    // tram slides along the avenue, punt drifts on the river
    const trX = ((game.time * 36) % (WORLD_W + 200)) - 100;
    const tram = img('town/landmarks/tram_' + f), ty = 6 * TS + 26;
    items.push({ sy: ty, draw: () => ctx.drawImage(tram, Math.round(trX - tram.width / 2), ty - tram.height) });
    const pX = 23.6 * TS + Math.sin(game.time * 0.5) * 30, pY = 10 * TS + 24, punt = img('town/landmarks/punt_' + f);
    items.push({ sy: pY, draw: () => ctx.drawImage(punt, Math.round(pX - punt.width / 2), pY - punt.height) });

    // car
    const car = this.car, cf = car.moving ? flip(0.12) : 0, carIm = img(`vehicles/car_${car.dir}_${cf}`);
    items.push({ sy: car.y + 16, draw: () => ctx.drawImage(carIm, Math.round(car.x - 32), Math.round(car.y + 16 - 48)) });
    // relative walking to the car
    if (this.pickup) {
      const p = this.pickup, pi = img('whanau/' + p.key + '_map'), bob = Math.round(Math.sin(p.t * 14));
      items.push({ sy: p.y, draw: () => ctx.drawImage(pi, Math.round(p.x - 20), Math.round(p.y - 60 + bob)) });
    }
    items.sort((a, b) => a.sy - b.sy).forEach(i => i.draw());

    // destination arrows
    const bob = Math.round(Math.sin(game.time * 5) * 3), af = flip(0.35);
    const arrow = (cxp, top) => ctx.drawImage(img('town/ui/destination_arrow_' + af), Math.round(cxp - 16), Math.round(top - 40 + bob));
    for (const h of M.houses) if (h.key !== 'home' && !state.picked.includes(h.key)) arrow((h.door[0] + 0.5) * TS, h.door[1] * TS - 84);
    for (const s of M.golfStops) if (!state.golfUsed.includes(s.id)) arrow((s.door[0] + 0.5) * TS, s.door[1] * TS - 76);
    if (state.picked.length >= KEYS.length) arrow((M.dinner.door[0] + 0.5) * TS, M.dinner.door[1] * TS - 100);

    // tap marker
    if (this.marker) ctx.drawImage(img('town/ui/tap_marker_' + (Math.floor(this.marker.t * 6) % 2)), Math.round(this.marker.x - 20), Math.round(this.marker.y - 20));
    ctx.restore();

    this.drawHud(ctx);
  },

  drawHud(ctx) {
    ctx.fillStyle = 'rgba(36,30,48,.72)'; ctx.fillRect(0, 0, W, 62);
    hud(ctx);
    // passengers
    KEYS.forEach((k, i) => { if (state.picked.includes(k)) head(ctx, k, 4 + i * 25, 36); else { ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(4 + i * 25 + 4, 36 + 4, 16, 16); } });
    // sound and help buttons
    for (const [r, label] of [[SOUND_BTN, isOn() ? 'SFX' : 'MUTE'], [HELP_BTN, '?']]) {
      ctx.fillStyle = COL.cream; ctx.fillRect(r.x, r.y, r.w, r.h);
      ctx.fillStyle = COL.ink; ctx.fillRect(r.x + 2, r.y + 2, r.w - 4, r.h - 4);
      drawText(ctx, label, r.x + r.w / 2, r.y + 8, { align: 'center', color: label === 'MUTE' ? COL.dim : COL.cream });
    }
    // bottom message
    const left = KEYS.length - state.picked.length;
    let msg = null;
    if (this.toast) msg = this.toast.text;
    else if (this.hintT > 0) msg = 'Tap anywhere to drive. Park at a house to pick up.';
    else msg = left > 0 ? left + ' left to pick up. Golf flags refill patience.' : 'All aboard! Drive to the dinner hall.';
    const lines = wrapLines(msg);
    const h = lines.length * 10 + 12;
    ctx.fillStyle = 'rgba(36,30,48,.82)'; ctx.fillRect(8, H - h - 8, W - 16, h);
    lines.forEach((l, i) => drawText(ctx, l, W / 2, H - h - 2 + i * 10, { align: 'center' }));
  },
};

function wrapLines(msg) {
  const out = []; let cur = '';
  for (const w of msg.split(' ')) {
    if (textWidth(cur ? cur + ' ' + w : w) > W - 32 && cur) { out.push(cur); cur = w; } else cur = cur ? cur + ' ' + w : w;
  }
  if (cur) out.push(cur);
  return out;
}
