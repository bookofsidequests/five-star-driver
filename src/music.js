// Chiptune tracks, written as text. Each note is NAME:BEATS ("E4:1", "F#4:0.5"), R is a rest.
// Carols are public domain. The battle tune is original.
const JINGLE_LEAD = `
E4:1 E4:1 E4:2  E4:1 E4:1 E4:2  E4:1 G4:1 C4:1.5 D4:0.5  E4:4
F4:1 F4:1 F4:1.5 F4:0.5  F4:1 E4:1 E4:1 E4:0.5 E4:0.5  E4:1 D4:1 D4:1 E4:1  D4:2 G4:2`;
const JINGLE_BASS = `
C3:1 G3:1 C3:1 G3:1  C3:1 G3:1 C3:1 G3:1  C3:1 G3:1 C3:1 G3:1  C3:1 G3:1 C3:1 G3:1
F3:1 C4:1 F3:1 C4:1  F3:1 C4:1 F3:1 C4:1  C3:1 G3:1 C3:1 G3:1  G3:1 D4:1 G3:1 D4:1`;

const WISH_LEAD = `
D4:1  G4:1 G4:0.5 A4:0.5 G4:0.5 F#4:0.5  E4:1 E4:1 E4:1  A4:1 A4:0.5 B4:0.5 A4:0.5 G4:0.5
F#4:1 D4:1 D4:1  B4:1 B4:0.5 C5:0.5 B4:0.5 A4:0.5  G4:1 E4:1 D4:0.5 D4:0.5  E4:1 A4:1 F#4:1  G4:3`;
const WISH_BASS = `
R:1  G3:1 D4:2  C3:1 G3:2  D3:1 A3:2
D3:1 A3:2  G3:1 D4:2  C3:1 G3:2  D3:1 A3:2  G3:1 D4:2`;

const SILENT_LEAD = `
G4:1.5 A4:0.5 G4:1 E4:3  G4:1.5 A4:0.5 G4:1 E4:3  D5:2 D5:1 B4:3  C5:2 C5:1 G4:3
A4:2 A4:1 C5:1.5 B4:0.5 A4:1  G4:1.5 A4:0.5 G4:1 E4:3  A4:2 A4:1 C5:1.5 B4:0.5 A4:1  G4:1.5 A4:0.5 G4:1 E4:3
D5:2 D5:1 F5:1.5 D5:0.5 B4:1  C5:3 E5:3  C5:1.5 G4:1.5 E4:1.5 G4:1 F4:0.5  D4:2 C4:4`;
const SILENT_BASS = `
C3:3 G3:3  C3:3 G3:3  G3:3 G3:3  C3:3 C3:3
F3:3 C3:3  C3:3 G3:3  F3:3 C3:3  C3:3 G3:3
G3:3 G3:3  C3:3 C3:3  F3:3 G3:3  C3:6`;

const BATTLE_LEAD = `
A4:0.5 C5:0.5 E5:1 D5:0.5 C5:0.5 B4:1  A4:0.5 C5:0.5 E5:1 G5:1 E5:1
F5:0.5 E5:0.5 D5:1 C5:0.5 D5:0.5 E5:1  D5:1 B4:1 A4:2
A4:0.5 C5:0.5 E5:1 D5:0.5 C5:0.5 B4:1  C5:0.5 E5:0.5 G5:1 E5:1 C5:1
D5:1 F5:1 E5:1 D5:0.5 C5:0.5  B4:1 G#4:1 A4:2`;
const BATTLE_BASS = `
A2:1 A3:1 A2:1 A3:1  A2:1 A3:1 C3:1 C4:1  F2:1 F3:1 F2:1 F3:1  E2:1 E3:1 E2:1 E3:1
A2:1 A3:1 A2:1 A3:1  C3:1 C4:1 C3:1 C4:1  D3:1 D4:1 F2:1 F3:1  E2:1 E3:1 A2:2`;

// bpm, voices: [notes, wave, volume]
export const TRACKS = {
  drive:   { bpm: 138, lead: JINGLE_LEAD + WISH_LEAD, bass: JINGLE_BASS + WISH_BASS },
  golf:    { bpm: 104, lead: SILENT_LEAD, bass: SILENT_BASS },
  battle:  { bpm: 148, lead: BATTLE_LEAD, bass: BATTLE_BASS },
  wish:    { bpm: 150, lead: WISH_LEAD, bass: WISH_BASS },
};

const SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
export function freq(name) {
  const m = /^([A-G])(#|b)?(\d)$/.exec(name);
  if (!m) throw new Error('Bad note ' + name);
  const semi = SEMI[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (+m[3] + 1) * 12;
  return 440 * Math.pow(2, (semi - 69) / 12);
}
export function parse(text) {
  return text.trim().split(/\s+/).map(tok => {
    const [n, b] = tok.split(':');
    return { f: n === 'R' ? 0 : freq(n), b: parseFloat(b) };
  });
}
export const beats = (notes) => notes.reduce((a, n) => a + n.b, 0);
