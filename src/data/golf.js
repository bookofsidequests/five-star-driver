// Three golf holes, 9 x 13 tiles each. Par 3 on every hole.
// Tiles: h hedge (solid), f fairway, r rough, g green, o hole, b bunker, w water, t tee
// Objects: x, y are tile coordinates (centre of the tile when whole numbers + 0.5).
export const PAR = 3;
export const LEVELS = [
  {
    name: 'Daffodil Drive',
    rows: [
      'hhhhhhhhh',
      'hrgggggrh',
      'hrggoggrh',
      'hrfffffrh',
      'hrfffffrh',
      'hrfbbbfrh',
      'hrfffffrh',
      'hrfffffrh',
      'hrfffffrh',
      'hrfffffrh',
      'hrfffffrh',
      'hrfftffrh',
      'hhhhhhhhh',
    ],
    objects: [
      { type: 'rock', x: 5.5, y: 8.5 },
      { type: 'gnome', x: 2.5, y: 3.5 },
      { type: 'sprinkler', x: 1.5, y: 10.5 },
      { type: 'sprinkler', x: 7.5, y: 6.5 },
    ],
  },
  {
    name: 'Avon Crossing',
    rows: [
      'hhhhhhhhh',
      'hrrgggrrh',
      'hrggoggrh',
      'hrrgggrrh',
      'hrfffffrh',
      'hwwwwwffh',
      'hwwwwwffh',
      'hrfffffrh',
      'hrfbfffrh',
      'hrfffffrh',
      'hrfffffrh',
      'hrfftffrh',
      'hhhhhhhhh',
    ],
    objects: [
      { type: 'pudding', x: 2.5, y: 9.5 },
      { type: 'gnome', x: 6.5, y: 4.5 },
      { type: 'sprinkler', x: 7.5, y: 10.5 },
    ],
  },
  {
    name: 'Pudding Pinball',
    rows: [
      'hhhhhhhhh',
      'hrgggggrh',
      'hrgggoggh',
      'hrffhffrh',
      'hrffhffrh',
      'hrfffffrh',
      'hrwwwwfrh',
      'hrfffffrh',
      'hrffbffrh',
      'hrfffffrh',
      'hrfffffrh',
      'hrfftffrh',
      'hhhhhhhhh',
    ],
    objects: [
      { type: 'pudding', x: 6.5, y: 5.5 },
      { type: 'pudding', x: 2.5, y: 7.5 },
      { type: 'rock', x: 6.5, y: 9.5 },
      { type: 'gnome', x: 2.5, y: 10.5 },
      { type: 'sprinkler', x: 7.5, y: 3.5 },
    ],
  },
];

// ---- Bonus course: Hagley Open (unlocks after the certificate). Holes can be taller than the screen. ----
const BONUS = [
  {
    name: 'Cathedral Dogleg', par: 4,
    rows: [
      'hhhhhhhhh', 'hrgggggrh', 'hrggggogh', 'hrgggggrh', 'hrfffffrh',
      'hhhhhfffh', 'hhhhhfffh', 'hhhhhfffh', 'hhhhhfffh', 'hhhhhfffh', 'hhhhhfffh',
      'hrfffffrh', 'hrfffffrh', 'hrfbbffrh', 'hrfffffrh', 'hrfffffrh', 'hrtffffrh', 'hhhhhhhhh',
    ],
    objects: [{ type: 'gnome', x: 5.5, y: 8.5 }, { type: 'sprinkler', x: 1.5, y: 14.5 }],
  },
  {
    name: 'Punt Pond', par: 3,
    rows: [
      'hhhhhhhhh', 'hrgggggrh', 'hrggoggrh', 'hrgggggrh', 'hrfffffrh',
      'hrfwwwfrh', 'hrfwwwfrh', 'hrfwwwfrh', 'hrfffffrh', 'hrfffffrh',
      'hrfbfbfrh', 'hrfffffrh', 'hrfftffrh', 'hhhhhhhhh',
    ],
    objects: [{ type: 'rock', x: 1.5, y: 8.5 }, { type: 'sprinkler', x: 7.5, y: 11.5 }],
  },
  {
    name: 'Gnome Garden', par: 4,
    rows: [
      'hhhhhhhhh', 'hrgggggrh', 'hrggoggrh', 'hrgggggrh', 'hrfffffrh', 'hrfffffrh', 'hrfffffrh',
      'hrfffffrh', 'hrfffffrh', 'hrfffffrh', 'hrfffffrh', 'hrfbfbfrh', 'hrfffffrh', 'hrfftffrh', 'hhhhhhhhh',
    ],
    objects: [
      { type: 'gnome', x: 2.5, y: 5.5 }, { type: 'gnome', x: 5.5, y: 7.5 }, { type: 'gnome', x: 3.5, y: 9.5 },
      { type: 'rock', x: 4.5, y: 5.5 }, { type: 'rock', x: 6.5, y: 10.5 }, { type: 'sprinkler', x: 1.5, y: 12.5 },
    ],
  },
  {
    name: 'Pudding Run', par: 4,
    rows: [
      'hhhhhhhhh', 'hrgggggrh', 'hrgoggggh', 'hrgggggrh', 'hrfffffrh', 'hrffwwfrh', 'hrffwwfrh',
      'hrfffffrh', 'hrfffffrh', 'hrfffffrh', 'hrfffffrh', 'hrfbbfffh', 'hrfffffrh', 'hrfffffrh',
      'hrfffffrh', 'hrfffffrh', 'hrfftffrh', 'hhhhhhhhh',
    ],
    objects: [
      { type: 'pudding', x: 3.5, y: 7.5 }, { type: 'pudding', x: 6.5, y: 9.5 },
      { type: 'pudding', x: 2.5, y: 11.5 }, { type: 'pudding', x: 5.5, y: 13.5 }, { type: 'sprinkler', x: 7.5, y: 15.5 },
    ],
  },
  {
    name: 'Sumner Sands', par: 5,
    rows: [
      'hhhhhhhhh', 'hrgggggrh', 'hrggoggrh', 'hrgggggrh', 'hrfffffrh', 'hrffbbfrh', 'hrfffffrh', 'hrfffffrh',
      'hhhffffrh', 'hhhfffffh', 'hrfffffrh', 'hrbbffrrh', 'hrbbfffrh', 'hrfffffrh', 'hrfffbbrh', 'hrfffbbrh',
      'hrfffffrh', 'hrfffffrh', 'hrffffwwh', 'hrfffffrh', 'hrfftffrh', 'hhhhhhhhh',
    ],
    objects: [{ type: 'rock', x: 3.5, y: 14.5 }, { type: 'gnome', x: 5.5, y: 6.5 }, { type: 'sprinkler', x: 1.5, y: 18.5 }],
  },
  {
    name: 'The Big Finish', par: 5,
    rows: [
      'hhhhhhhhh', 'hrgggggrh', 'hrgggogrh', 'hrgggggrh', 'hrfhhhfrh', 'hrfhhhfrh', 'hrfffffrh', 'hwwwfffrh',
      'hwwwfffrh', 'hrfffffrh', 'hrfffffrh', 'hrffbbfrh', 'hrfffffrh', 'hrfffwwwh', 'hrfffwwwh', 'hrfffffrh',
      'hrfffffrh', 'hrfbfffrh', 'hrfffffrh', 'hrfffffrh', 'hrfftffrh', 'hhhhhhhhh',
    ],
    objects: [
      { type: 'pudding', x: 3.5, y: 10.5 }, { type: 'pudding', x: 5.5, y: 17.5 },
      { type: 'gnome', x: 2.5, y: 15.5 }, { type: 'gnome', x: 6.5, y: 6.5 }, { type: 'rock', x: 4.5, y: 12.5 },
    ],
  },
];
for (const l of LEVELS) l.par = PAR;
export const COURSE = [...LEVELS, ...BONUS];
for (const l of COURSE) {
  if (l.rows.some(r => r.length !== 9)) throw new Error('Bad golf level width: ' + l.name);
  if (!l.rows.some(r => r.includes('t')) || !l.rows.some(r => r.includes('o'))) throw new Error('Golf level needs a tee and a hole: ' + l.name);
}
