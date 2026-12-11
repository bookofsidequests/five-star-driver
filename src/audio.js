// WebAudio only, no audio files. Everything is off until the player taps a sound toggle.
// Two buses: music (looping chiptune from music.js) and sfx (little beeps and noise).
import { TRACKS, parse } from './music.js';

let ac = null, musicBus = null, sfxBus = null;
let on = false;
let want = null;            // the track the current scene asked for
let cur = null;             // the track that is actually playing
let timer = null;

export function isOn() { return on; }

export function setOn(v) {
  on = v;
  if (on && !ac) {
    try {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      const master = ac.createGain(); master.gain.value = 0.9; master.connect(ac.destination);
      musicBus = ac.createGain(); musicBus.gain.value = 0.5; musicBus.connect(master);
      sfxBus = ac.createGain(); sfxBus.gain.value = 1; sfxBus.connect(master);
    } catch (e) { ac = null; on = false; }
  }
  if (ac && on && ac.state === 'suspended') ac.resume();
  if (on) { startMusic(); tone(660, 0.08, 'square', 0.06, 0, sfxBus); }
  else stopMusic();
}

// Pause everything when the tab is hidden
document.addEventListener('visibilitychange', () => {
  if (!ac) return;
  if (document.hidden) ac.suspend(); else if (on) ac.resume();
});

// ---------- low level ----------
function tone(freq, dur, type = 'square', vol = 0.06, when = 0, bus = sfxBus, slideTo = null) {
  if (!on || !ac) return;
  const t = ac.currentTime + when;
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(bus || sfxBus);
  o.start(t); o.stop(t + dur + 0.03);
}

function noise(dur, vol = 0.08, cutoff = 1800, when = 0) {
  if (!on || !ac) return;
  const t = ac.currentTime + when, n = Math.floor(ac.sampleRate * dur);
  const buf = ac.createBuffer(1, n, ac.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const src = ac.createBufferSource(); src.buffer = buf;
  const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = cutoff;
  const g = ac.createGain(); g.gain.value = vol;
  src.connect(f); f.connect(g); g.connect(sfxBus); src.start(t);
}

const seq = (notes, step = 0.09, type = 'square', vol = 0.06) =>
  notes.forEach((n, i) => tone(n, step * 1.5, type, vol, i * step));

// ---------- sound effects ----------
const SFX = {
  tap:     () => tone(880, 0.05, 'triangle', 0.07),
  select:  () => tone(520, 0.08, 'square', 0.05, 0, sfxBus, 760),
  hit:     () => { noise(0.08, 0.1, 1500); tone(220, 0.1, 'sawtooth', 0.05, 0, sfxBus, 120); },
  big:     () => { seq([523, 659, 784, 1047], 0.06, 'square', 0.05); tone(2093, 0.25, 'sine', 0.04, 0.2); },
  bad:     () => { tone(190, 0.18, 'sawtooth', 0.06, 0, sfxBus, 110); tone(150, 0.2, 'sawtooth', 0.05, 0.12, sfxBus, 80); },
  star:    () => seq([784, 988, 1319, 1568], 0.08, 'triangle', 0.08),
  splash:  () => { noise(0.35, 0.14, 900); tone(500, 0.3, 'sine', 0.05, 0, sfxBus, 120); },
  bounce:  () => tone(340, 0.07, 'triangle', 0.08, 0, sfxBus, 520),
  putt:    () => { noise(0.04, 0.12, 2500); tone(260, 0.09, 'triangle', 0.1, 0, sfxBus, 130); },
  sink:    () => { tone(180, 0.1, 'sine', 0.1, 0, sfxBus, 90); seq([523, 659, 784, 1047, 1319], 0.09, 'square', 0.05); },
  pickup:  () => { tone(330, 0.12, 'square', 0.05); tone(415, 0.16, 'square', 0.05, 0.02); },   // car horn
  jingle:  () => { seq([523, 523, 523, 659, 784, 1047], 0.11, 'square', 0.05); tone(1047, 0.5, 'triangle', 0.07, 0.7); },
  fanfare: () => { seq([523, 659, 784, 1047, 784, 1047, 1319], 0.12, 'square', 0.05); tone(1568, 0.7, 'triangle', 0.07, 0.9); },
};
export function sfx(name, arg) { if (on && SFX[name]) SFX[name](arg); }

/** Tiny "talking" blip, pitched per speaker, played as their line types out. */
export function blip(seed = 0) {
  if (!on) return;
  const base = 260 + (seed % 7) * 38;
  tone(base * (1 + Math.random() * 0.12), 0.045, 'square', 0.03);
}
export function seedOf(str) { let h = 0; for (const c of String(str)) h = (h * 31 + c.charCodeAt(0)) | 0; return Math.abs(h); }

// ---------- music ----------
const SCENE_TRACK = { title: 'drive', map: 'drive', battle: 'battle', dinner: 'battle', golf: 'golf', certificate: 'wish' };

/** Called by the engine on every scene change. */
export function sceneMusic(sceneName) {
  want = SCENE_TRACK[sceneName] || null;
  if (on) startMusic();
}

function startMusic() {
  if (!ac || !on) return;
  if (cur && cur.name === want) return;
  cur = null;
  if (!want) return;
  const t = TRACKS[want], spb = 60 / t.bpm, start = ac.currentTime + 0.12;
  cur = {
    name: want, spb,
    voices: [
      { notes: parse(t.lead), type: 'square', vol: 0.05, i: 0, t: start, len: 0.9 },
      { notes: parse(t.bass), type: 'triangle', vol: 0.09, i: 0, t: start, len: 0.8 },
    ],
  };
  if (!timer) timer = setInterval(pump, 100);
  pump();
}

function stopMusic() { cur = null; if (timer) { clearInterval(timer); timer = null; } }

/** Schedule notes a little ahead of the clock. */
function pump() {
  if (!cur || !ac) return;
  const horizon = ac.currentTime + 0.35;
  for (const v of cur.voices) {
    if (v.t < ac.currentTime - 0.1) v.t = ac.currentTime + 0.05;        // we fell behind (tab was asleep)
    while (v.t < horizon) {
      const n = v.notes[v.i];
      if (n.f) tone(n.f, Math.max(0.05, n.b * cur.spb * v.len), v.type, v.vol, v.t - ac.currentTime, musicBus);
      v.t += n.b * cur.spb;
      v.i = (v.i + 1) % v.notes.length;
    }
  }
}
