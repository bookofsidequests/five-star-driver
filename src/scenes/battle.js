// Battle scene. One engine for every relative and for the three-phase Christmas dinner.
// A "fight" is a list of phases; relatives have one phase, dinner has three.
// Every line they say asks for one move (the gold key word). Right move hits hard, repeats do nothing.
import { game, go, flip, W, H } from '../engine.js';
import { img } from '../assets.js';
import { sfx, blip, seedOf, setOn, isOn } from '../audio.js';
import { drawText, drawWrapped, wrapText } from '../font.js';
import { state, addPatience, snapshot, restoreCheckpoint } from '../state.js';
import { hud, soundButton, stars, patienceMeter, head, panel, inRect, textButton, dim, COL } from '../ui.js';
import { BALANCE as B, MOVES, MOVE_ORDER, WHANAU, KEYS, DINNER } from '../data/whanau.js';

const SND_Y = 482;
const BTN_Y = 366, SLOT = 56;
const SPEECH = { x: 6, y: 256, w: 276, h: 72 };
const rnd = (a) => a[Math.floor(Math.random() * a.length)];
const WRONG_TIP = 'HINT: MATCH YOUR MOVE TO THE GOLD WORD. NO REPEATS IN A ROW.';

/** [text, want, key, ok, who] -> object */
const toLine = (a) => ({ t: a[0], want: a[1] || null, key: a[2] || null, ok: a[3] || '', who: a[4] || null });

/** Turn a relative or the dinner into a list of phases. */
function makeFight(params) {
  if (params.dinner) {
    return {
      dinner: true, name: DINNER.name, backdrop: 'hall',
      phases: DINNER.phases.map(p => ({
        annoy: p.annoy, labels: {}, opener: toLine(p.opener), pool: p.lines.map(toLine),
        miss: ['Nobody is listening!', 'That is not what we needed!', 'Hmm, not quite.'],
      })),
    };
  }
  const p = WHANAU[params.key];
  const isNan = p.special === 'nan';
  return {
    key: p.key, name: p.name, backdrop: 'backyard',
    phases: [{
      annoy: isNan ? 4 : B.annoy, special: p.special, labels: p.labels || {}, miss: p.miss,
      opener: toLine(p.opener), pool: p.lines.map(toLine), barLabel: isNan ? 'STORY' : 'ANNOYED',
    }],
  };
}

export const battleScene = {
  enter(params = {}) {
    this.fight = makeFight(params);
    this.phaseIdx = 0;
    this.state = 'speaking';
    this.overlay = null;
    this.pressed = null; this.pressT = 0;
    this.float = null; this.shake = 0; this.cheer = 0;
    this.msg = ''; this.hintOn = false;
    this.nanStar = false;
    this.firstFight = !this.fight.dinner && state.picked.length === 0;
    this.beginPhase();
  },

  get ph() { return this.fight.phases[this.phaseIdx]; },

  beginPhase() {
    const ph = this.ph;
    this.annoy = ph.annoy; this.turn = 0; this.hintOn = false;
    this.lastMove = null; this.lastLine = null;
    this.msg = this.fight.dinner ? 'Course ' + (this.phaseIdx + 1) + ' of ' + this.fight.phases.length
      : this.firstFight ? 'READ THEIR LINE. PICK THE MOVE THAT FITS THE GOLD WORD.' : '';
    this.speak(ph.opener);
  },

  /** They say a line, and every second turn it costs you some patience. */
  speak(line) {
    this.cur = line; this.shown = 0; this.state = 'speaking'; this.wait = 0;
    if (this.turn % (this.fight.dinner ? B.dinnerDrainEvery : B.drainEvery) === 0) addPatience(-B.drain);
    if (state.patience <= 0) this.loseStar();
  },

  loseStar() {
    state.stars = Math.max(0, state.stars - 1);
    sfx('bad');
    if (state.stars <= 0) { this.state = 'gameover'; return; }
    state.patience = B.lossRefill;
    this.msg = 'PATIENCE RAN OUT! You lose a star.';
    this.flash = 1;
  },

  /** Next line: random, never the same line twice, and never one you could not answer (it would ask for your last move). */
  nextLine() {
    const ph = this.ph;
    if (ph.special === 'nan') { this.speak(ph.pool[this.turn % ph.pool.length]); return; }
    let c = ph.pool.filter(l => l !== this.lastLine && l.want !== this.lastMove);
    if (!c.length) c = ph.pool;
    this.lastLine = rnd(c);
    this.speak(this.lastLine);
  },

  // ---------- input ----------
  onDown(x, y) {
    if (inRect({ x: 250, y: SND_Y, w: 34, h: 20 }, x, y)) { setOn(!isOn()); return; }
    if (this.overlay === 'win') { if (this.winT > 0.8) this.finish(); return; }
    if (this.state === 'gameover') { if (inRect(RETRY, x, y)) { restoreCheckpoint(); go('map'); } return; }
    if (this.state === 'speaking') { this.shown = 999; return; }
    if (this.state === 'resolve') { this.wait = 0; return; }
    if (this.state !== 'choose') return;
    MOVE_ORDER.forEach((m, i) => {
      if (inRect({ x: 4 + i * SLOT, y: BTN_Y - 2, w: SLOT, h: 76 }, x, y)) this.pick(m, i);
    });
  },

  pick(move, i) {
    const ph = this.ph, cur = this.cur;
    this.pressed = i; this.pressT = 0.2;
    let msg, dmg = 0;
    if (move === 'nod') addPatience(B.bonusPatience);
    if (ph.special === 'nan') {
      dmg = move === 'nod' ? 1 : 0;
      msg = move === 'nod' ? 'Nan beams. The story goes on.' : rnd(ph.miss);
      if (move !== 'nod') addPatience(-B.wrongCost);
      if (move === 'nod' && !this.nanStar && state.stars < 5) { this.nanStar = true; state.stars++; msg += ' BONUS STAR!'; sfx('star'); }
    } else if (move === this.lastMove) {
      msg = 'THEY HAVE HEARD THAT ONE. TRY SOMETHING ELSE.';
      addPatience(-B.wrongCost); sfx('bad');
    } else if (move === cur.want) {
      dmg = B.big; msg = cur.ok; sfx('big');
    } else {
      dmg = B.small; msg = rnd(ph.miss); addPatience(-B.wrongCost); sfx('hit');
      this.hintOn = true;
    }
    this.lastMove = move;
    this.annoy = Math.max(0, this.annoy - dmg);
    this.msg = msg;
    this.float = dmg > 0 ? { text: '-' + dmg, t: 0 } : (move === 'nod' ? { text: '+1 PATIENCE', t: 0 } : null);
    this.shake = dmg > 1 ? 0.4 : 0;
    this.state = 'resolve'; this.wait = 1.3;
    this.turn++;
  },

  finishPhase() {
    sfx('star');
    if (this.fight.dinner && this.phaseIdx < this.fight.phases.length - 1) {
      addPatience(2);
      this.phaseIdx++;
      this.beginPhase();
      this.msg = 'Course cleared! On to course ' + (this.phaseIdx + 1) + '.';
      return;
    }
    // win the whole fight: person joins the car
    if (!this.fight.dinner) {
      addPatience(B.winRegen);
      state.picked.push(this.fight.key);
      state.checkpoint = snapshot();
    }
    this.overlay = 'win'; this.winT = 0; this.state = 'win';
    sfx('fanfare');
  },

  finish() { go(this.fight.dinner ? 'certificate' : 'map'); },

  // ---------- update ----------
  update(dt) {
    if (this.pressT > 0) this.pressT -= dt;
    if (this.shake > 0) this.shake -= dt;
    if (this.float) { this.float.t += dt; if (this.float.t > 1) this.float = null; }
    if (this.flash > 0) this.flash -= dt;
    if (this.state === 'speaking') {
      const before = Math.floor(this.shown);
      this.shown += dt * 38;
      const now = Math.floor(this.shown);
      if (now > before && now % 2 === 0 && now <= this.cur.t.length && this.cur.t[now - 1] !== ' ')
        blip(seedOf(this.cur.who || this.fight.key || 'dinner'));
      if (this.shown >= this.cur.t.length + 3) this.state = 'choose';
    } else if (this.state === 'resolve') {
      this.wait -= dt;
      if (this.wait <= 0) {
        if (this.annoy <= 0) this.finishPhase(); else this.nextLine();
      }
    } else if (this.state === 'win') {
      this.winT += dt;
      if (this.winT > 3.2) this.finish();
    }
  },

  // ---------- drawing ----------
  draw(ctx) {
    ctx.fillStyle = '#241e30'; ctx.fillRect(0, 0, W, H);
    // HUD
    hud(ctx);

    // backdrop and character
    ctx.drawImage(img('town/battle/' + this.fight.backdrop), 16, 0, 288, 200, 0, 34, 288, 200);
    const talking = this.state === 'speaking' && Math.floor(game.time * 8) % 2 === 0;
    const cheering = this.state === 'win';
    const sx = this.shake > 0 ? Math.round(Math.sin(this.shake * 60) * 4) : 0;
    const bounce = cheering ? -Math.abs(Math.round(Math.sin(this.winT * 9) * 8)) : 0;
    if (this.fight.dinner) {
      const b = img('town/battle/boss_dinner_' + (talking || cheering ? 1 : 0));
      ctx.drawImage(b, Math.round((W - b.width) / 2) + sx, 232 - b.height + bounce);
    } else {
      const c = img('whanau/' + this.fight.key + '_battle_' + (talking || cheering ? 1 : 0));
      ctx.drawImage(c, 104 + sx, 232 - c.height + bounce);
    }
    // name tag
    const tag = (this.cur && this.cur.who) ? WHANAU[this.cur.who].name : this.fight.name;
    ctx.fillStyle = 'rgba(36,30,48,.75)'; ctx.fillRect(0, 34, 10 + tag.length * 6, 14);
    drawText(ctx, tag, 5, 38, { color: COL.cream });
    // floating damage
    if (this.float) drawText(ctx, this.float.text, W / 2, 130 - this.float.t * 30, { scale: this.float.text.length > 3 ? 1 : 3, align: 'center', color: COL.gold, shadow: COL.ink });

    // annoyance bar
    const ph = this.ph;
    drawText(ctx, ph.barLabel || 'ANNOYED', 6, 240, { color: COL.cream });
    ctx.fillStyle = COL.cream; ctx.fillRect(66, 237, 216, 13);
    ctx.fillStyle = COL.ink; ctx.fillRect(68, 239, 212, 9);
    const frac = ph.special === 'nan' ? 1 - this.annoy / ph.annoy : this.annoy / ph.annoy;
    ctx.fillStyle = ph.special === 'nan' ? COL.teal : COL.red;
    ctx.fillRect(68, 239, Math.round(212 * frac), 9);

    // speech panel
    panel(ctx, SPEECH.x, SPEECH.y, SPEECH.w, SPEECH.h);
    const cur = this.cur, who = cur.who;
    let tx = SPEECH.x + 14;
    if (who) { head(ctx, who, SPEECH.x + 10, SPEECH.y + 24); tx += 28; }
    const lines = wrapText(cur.t, SPEECH.w - 28 - (who ? 28 : 0), 2);
    // the key word is drawn gold so the player can read what this line is asking for
    const ks = cur.key ? cur.t.toLowerCase().indexOf(cur.key.toLowerCase()) : -1, ke = ks + (cur.key ? cur.key.length : 0);
    let off = 0;
    lines.forEach((l, i) => {
      for (let k = 0; k < l.length; k++) {
        const gi = off + k;
        if (gi >= Math.floor(this.shown)) break;
        const hot = ks >= 0 && gi >= ks && gi < ke;
        drawText(ctx, l[k], tx + k * 12, SPEECH.y + 12 + i * 17, { scale: 2, color: hot ? '#c06a00' : COL.ink });
      }
      off += l.length + 1;
    });

    // feedback and hint
    let y = 334;
    if (this.msg) y += drawWrapped(ctx, this.msg, 12, y, W - 24, { color: COL.cream });
    if (this.hintOn && this.state !== 'win') drawWrapped(ctx, WRONG_TIP, 12, y + 2, W - 24, { color: COL.gold });

    // move buttons
    const active = this.state === 'choose';
    MOVE_ORDER.forEach((m, i) => {
      const x = 4 + i * SLOT + (SLOT - 52) / 2, down = this.pressed === i && this.pressT > 0;
      ctx.globalAlpha = active ? 1 : 0.45;
      ctx.drawImage(img('town/ui/btn_' + m + (down ? '_1' : '_0')), x, BTN_Y + (down ? 2 : 0));
      if (m === 'nod') drawText(ctx, '+1', x + 49, BTN_Y + 3, { align: 'right', color: COL.green, shadow: COL.ink });
      if (this.lastMove === m && this.ph.special !== 'nan' && active) {
        ctx.fillStyle = 'rgba(36,30,48,.6)'; ctx.fillRect(x, BTN_Y, 52, 52);
        drawText(ctx, 'USED', x + 26, BTN_Y + 22, { align: 'center', color: COL.cream, shadow: COL.ink });
      }
      const label = ph.labels[m] || MOVES[m].label;
      wrapText(label, SLOT, 1).forEach((l, k) => drawText(ctx, l, 4 + i * SLOT + SLOT / 2, BTN_Y + 58 + k * 9, { align: 'center', color: ph.labels[m] ? COL.gold : COL.cream }));
      ctx.globalAlpha = 1;
    });

    // passengers
    drawText(ctx, 'IN THE CAR', 6, 478, { color: COL.dim });
    state.picked.forEach((k, i) => head(ctx, k, 8 + i * 25, 488));

    soundButton(ctx, SND_Y);
    if (this.flash > 0) { ctx.fillStyle = `rgba(224,80,90,${this.flash * 0.4})`; ctx.fillRect(0, 0, W, H); }
    if (this.overlay === 'win') this.drawWin(ctx);
    if (this.state === 'gameover') this.drawGameOver(ctx);
  },

  drawWin(ctx) {
    dim(ctx, 0.55);
    const t = this.winT;
    panel(ctx, 24, 150, W - 48, 150);
    drawText(ctx, this.fight.dinner ? 'DINNER IS SERVED!' : 'RATED ' + state.stars + ' STARS', W / 2, 172, { align: 'center', scale: 2, color: COL.ink });
    for (let i = 0; i < 5; i++) {
      const pop = Math.min(1, Math.max(0, t * 3 - i * 0.4));
      const base = img('town/ui/star_' + (i < state.stars ? 'full' : 'empty'));
      const s = i < state.stars ? 1 + Math.sin(pop * Math.PI) * 0.6 : 1;
      if (pop > 0) ctx.drawImage(base, Math.round(W / 2 - 70 + i * 28 + 14 - 14 * s), Math.round(204 + 14 - 14 * s), Math.round(28 * s), Math.round(28 * s));
    }
    const who = this.fight.dinner ? 'The whole whanau is happy.' : this.fight.name + ' hops in the car.';
    drawWrapped(ctx, who, 44, 248, W - 88, { color: COL.ink, align: 'center' });
    if (t > 0.8 && Math.floor(t * 3) % 2 === 0) drawText(ctx, 'TAP TO CONTINUE', W / 2, 280, { align: 'center', color: COL.dim });
  },

  drawGameOver(ctx) {
    dim(ctx, 0.8);
    panel(ctx, 24, 150, W - 48, 190);
    drawText(ctx, 'OH NO', W / 2, 172, { align: 'center', scale: 3, color: COL.red });
    drawWrapped(ctx, 'YOUR PASSENGERS RATED YOU 1 STAR', 44, 206, W - 88, { scale: 1, color: COL.ink, align: 'center' });
    drawWrapped(ctx, 'Take a breath and try again from your last pickup.', 44, 232, W - 88, { color: COL.ink, align: 'center' });
    textButton(ctx, RETRY, 'RETRY', { scale: 2 });
  },
};

const RETRY = { x: 84, y: 286, w: 120, h: 30 };

/** The Christmas dinner is the same engine with the dinner phases. */
export const dinnerScene = Object.create(battleScene, {
  enter: { value() { state.checkpoint = snapshot(); battleScene.enter.call(this, { dinner: true }); } },
});
