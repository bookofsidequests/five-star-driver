# Build notes

## Layer status
- Layer 1: done. Skeleton, scaling canvas, preloader, title with name box, town map with camera, tap to drive with BFS pathfinding, tap marker, destination arrows.

## Decisions
- `src/assetlist.js` is generated from the `assets/` folder because `manifest_all.json` only has filename patterns for some sprites.
- Houses always face south, so each one sits just north of a road and its door tile is the road tile below it.
- The Bridge of Remembrance sprite faces the viewer, so it spans a north-south road.
