# Five Star Driver asset pack

All pixel art is drawn in code, 2x Stardew density (map tile = 32x32), transparent PNGs with binary alpha, one shared palette, 1px dark outlines.
Sprites are anchored bottom-centre unless a note says otherwise. Frame suffixes `_0` and `_1` are animation frames (swap about every 500ms).
Auto-tile names use a bitmask: N=1, E=2, S=4, W=8.

Folders:
- `vehicles/` : teal hatchback, 4 directions x 2 frames, 64x48.
- `whanau/` : 9 relatives. `{key}_battle_{0,1}.png` 80x112 (idle, talking) and `{key}_map.png` 40x60. Keys: uncle, mil, cuzzie, nan, dad, auntie, niece, koro, nephew.
- `town/tiles/` : ground tiles, roads, river, bridges, paving, sand, sea.
- `town/landmarks/` : cathedral, cardboard cathedral, Bridge of Remembrance arch, Arts Centre, Chalice, Cave Rock, Re:START containers, tram, punt.
- `town/houses/` : 10 villas and the dinner hall, 2 frames each.
- `town/trees/`, `town/props/` : pohutukawa, willow, oak, poplar, cabbage tree, Christmas tree, lamps, bench, bin, presents.
- `town/golf/` : golf tiles and obstacles.
- `town/ui/` : stars, move buttons, patience meter, markers, panels, certificate frame.
- `town/battle/` : backyard and hall backdrops (320x200) and the Christmas dinner boss (2 frames).
- `town/backdrops/` : Port Hills strip (384x96).
- `manifest_all.json` : every asset with size, file path and notes.
