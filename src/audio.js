// Tiny WebAudio beeps. Everything is off until the player taps the sound toggle.
let ac = null;
let on = false;

export function isOn() { return on; }

export function setOn(v) {
  on = v;
  if (on && !ac) {
    try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ac = null; on = false; }
  }
  if (ac && ac.state === 'suspended') ac.resume();
  if (on) beep(660, 0.08);
}

function beep(freq, dur = 0.1, type = 'square', vol = 0.06, delay = 0) {
  if (!on || !ac) return;
  const t = ac.currentTime + delay;
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(ac.destination);
  o.start(t); o.stop(t + dur + 0.02);
}

const seq = (notes, step = 0.1, type = 'square') =>
  notes.forEach((n, i) => beep(n, step * 1.4, type, 0.06, i * step));

const SFX = {
  tap:    () => beep(520, 0.05),
  select: () => beep(740, 0.07),
  hit:    () => seq([300, 220], 0.06, 'sawtooth'),
  big:    () => seq([440, 660, 880], 0.07),
  bad:    () => seq([200, 150], 0.12, 'sawtooth'),
  star:   () => seq([660, 880, 1320], 0.09),
  splash: () => seq([400, 300, 200, 120], 0.06, 'triangle'),
  bounce: () => beep(360, 0.05, 'triangle'),
  sink:   () => seq([523, 659, 784, 1047], 0.09),
  pickup: () => seq([392, 523], 0.09),
  jingle: () => seq([659, 659, 659, 659, 659, 659, 659, 784, 523, 587, 659], 0.16),
};

export function sfx(name) { if (on && SFX[name]) SFX[name](); }
