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
for (const l of LEVELS) {
  if (l.rows.length !== 13 || l.rows.some(r => r.length !== 9)) throw new Error('Bad golf level ' + l.name);
}
