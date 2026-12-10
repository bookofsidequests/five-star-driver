// The town. Built in code from short helpers so the layout is easy to tweak.
// Tile coordinates are (x, y) with 32px tiles. Map is 40 x 30 tiles.
export const TS = 32;
export const MAP_W = 40;
export const MAP_H = 30;
export const HILLS_ROWS = 3;       // rows 0..2 sit behind the Port Hills backdrop

// Ground codes: . grass, d daffodils, p paving, s sand, h shore, w sea, S hills (blocked)
//               # road, = tram avenue, ~ river, B bridge
const g = Array.from({ length: MAP_H }, (_, y) => Array(MAP_W).fill(y < HILLS_ROWS ? 'S' : '.'));
const rect = (x0, y0, x1, y1, ch) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) g[y][x] = ch; };

// Sumner at the east edge
rect(33, 3, 35, 29, 's'); rect(36, 3, 36, 29, 'h'); rect(37, 3, 39, 29, 'w');
// Hagley Park (west) and Cathedral Square (centre)
rect(3, 7, 8, 26, 'd');
rect(10, 7, 15, 12, 'p');

// Roads: four east-west streets and five north-south streets
const ROW_AVENUE = 6;
for (const y of [6, 13, 20, 27]) rect(2, y, 32, y, y === ROW_AVENUE ? '=' : '#');
for (const x of [2, 9, 16, 27, 32]) rect(x, 6, x, 27, '#');

// The Avon: winds through the middle. Bridges appear where roads cross it.
const RIVER = [[21, 3], [21, 10], [26, 10], [26, 16], [22, 16], [22, 29]];
for (let i = 0; i < RIVER.length - 1; i++) {
  const [ax, ay] = RIVER[i], [bx, by] = RIVER[i + 1];
  for (let y = Math.min(ay, by); y <= Math.max(ay, by); y++)
    for (let x = Math.min(ax, bx); x <= Math.max(ax, bx); x++)
      g[y][x] = (g[y][x] === '#' || g[y][x] === '=') ? 'B' : '~';
}

export const grid = g;
export const ch = (x, y) => (x < 0 || y < 0 || x >= MAP_W || y >= MAP_H) ? null : g[y][x];
export const isRoad = (x, y) => { const c = ch(x, y); return c === '#' || c === '=' || c === 'B'; };
const isRiver = (x, y) => { const c = ch(x, y); return c === '~' || c === 'B'; };

/** Name of the tile image for a ground cell at a given animation frame (0 or 1). */
export function tileKey(x, y, frame) {
  const c = g[y][x];
  const h = (x * 7 + y * 13 + x * y) % 11;            // cheap hash for grass variety
  const base = 'town/tiles/';
  const mask = (f) => (f(x, y - 1) ? 1 : 0) | (f(x + 1, y) ? 2 : 0) | (f(x, y + 1) ? 4 : 0) | (f(x - 1, y) ? 8 : 0);
  switch (c) {
    case 'S': case '.': return base + (h === 0 ? 'grass_flowers' : h % 2 ? 'grass_a' : 'grass_b');
    case 'd': return base + (h < 5 ? 'grass_daffodils' : h % 2 ? 'grass_a' : 'grass_b');
    case 'p': return base + ((x + y) % 2 ? 'paving_a' : 'paving_b');
    case 's': return base + ((x + y) % 2 ? 'sand_a' : 'sand_b');
    case 'h': return base + 'shore_' + frame;
    case 'w': return base + 'sea_' + frame;
    case '=': {
      if (isRoad(x, y - 1) || isRoad(x, y + 1)) return base + 'road_' + mask(isRoad);
      return base + 'road_tram_ew';
    }
    case '#': return base + 'road_' + (mask(isRoad) || 5);
    case 'B': return base + ((isRoad(x - 1, y) && isRoad(x + 1, y) && !isRiver(x - 1, y)) ? 'bridge_ew_' : 'bridge_ns_') + frame;
    case '~': {
      let m = mask(isRiver);
      if (y === HILLS_ROWS) m |= 1;                   // flows in from behind the hills
      if (y === MAP_H - 1) m |= 4;                    // and out of the bottom edge
      return base + 'river_' + (m || 5) + '_' + frame;
    }
  }
  return base + 'grass_a';
}

// ---- Houses: door tile is the road tile just below the house ----
export const HOMEKEY = 'home';
export const houses = [
  { key: 'home', door: [5, 6] },
  { key: 'uncle', door: [12, 6] },
  { key: 'mil', door: [25, 6] },
  { key: 'cuzzie', door: [19, 13] },
  { key: 'nan', door: [29, 13] },
  { key: 'dad', door: [19, 20] },
  { key: 'auntie', door: [25, 20] },
  { key: 'niece', door: [29, 27] },
  { key: 'koro', door: [19, 27] },
  { key: 'nephew', door: [25, 27] },
];
export const dinner = { door: [12, 27] };

// Hagley Park golf stops: flag stands just above the road tile used as the door
export const golfStops = [
  { id: 0, door: [6, 13] },
  { id: 1, door: [6, 20] },
  { id: 2, door: [6, 27] },
];

// ---- Scenery. (ax, ay): sprite is bottom-centre anchored at the bottom of tile row ay.
// Fractional ax is fine, the sprite centre sits at (ax + 0.5) * 32.
export const landmarks = [
  { img: 'town/landmarks/cathedral', ax: 12.5, ay: 11 },
  { img: 'town/landmarks/chalice', ax: 10, ay: 11 },
  { img: 'town/landmarks/cardboard_cathedral', ax: 12.5, ay: 18 },
  { img: 'town/landmarks/arts_centre', ax: 19, ay: 16 },
  { img: 'town/landmarks/restart_containers', ax: 29, ay: 23 },
  { img: 'town/landmarks/cave_rock', ax: 34, ay: 21 },
  { img: 'town/landmarks/bridge_of_remembrance', ax: 27, ay: 9, over: true },   // drawn over the car
];
export const trees = [
  ['pohutukawa', 8, 5], ['cabbage_tree', 15, 5], ['pohutukawa', 18, 5], ['oak', 29, 5], ['poplar', 31, 5],
  ['oak', 4, 10], ['willow', 8, 9], ['poplar', 3, 12], ['poplar', 8, 12],
  ['oak', 4, 17], ['poplar', 8, 17], ['willow', 7, 18],
  ['oak', 4, 24], ['poplar', 8, 24], ['oak', 7, 23],
  ['willow', 23, 9], ['cabbage_tree', 29, 18], ['oak', 30, 17],
  ['pohutukawa', 24, 24], ['cabbage_tree', 14, 22], ['pohutukawa', 11, 22],
  ['cabbage_tree', 34, 8], ['cabbage_tree', 34, 14], ['pohutukawa', 34, 28],
  ['poplar', 0, 9], ['poplar', 1, 16], ['poplar', 0, 23], ['poplar', 1, 5], ['poplar', 38, 4],
];
export const props = [
  ['street_lamp', 10, 12], ['street_lamp', 15, 12], ['street_lamp', 17, 5], ['street_lamp', 1, 12],
  ['street_lamp', 28, 12], ['street_lamp', 22, 19], ['street_lamp', 17, 19], ['street_lamp', 30, 19],
  ['christmas_tree', 15, 7], ['christmas_tree', 31, 12], ['christmas_tree', 31, 19], ['christmas_tree', 17, 26],
  ['bench', 12, 12], ['bench', 14, 12], ['bench', 23, 15], ['bench', 5, 9], ['bench', 5, 16],
  ['bin', 24, 15], ['bin', 16.5, 12], ['bin', 12, 21],
  ['present_0', 11, 29], ['present_1', 13, 29], ['present_2', 20, 29], ['present_3', 29, 29], ['present_1', 5, 29],
  ['present_0', 25, 15],
];
