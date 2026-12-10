# Build notes

## Layer status
- Layer 1: done. Skeleton, scaling canvas, preloader, title with name box, town map with camera, tap to drive with BFS pathfinding, tap marker, destination arrows.
- Layer 2: done. Data driven battle screen, patience meter, stars, move buttons, speech panel, pickup walk to the car.
- Layer 3: done. All nine relatives, Nan special rule, star loss, game over and retry, "Rated N stars" flourish.
- Layer 4: done. Three golf holes, drag to aim, hazards, par bonus star, patience refill.
- Layer 5: done. Dinner hall, three phase Christmas dinner, certificate with name and stars, play again.
- Layer 6: see the bottom of this file.

## Decisions and deviations
- `src/assetlist.js` is generated from the `assets/` folder because `manifest_all.json` only has filename patterns for some sprites. Regenerate it if art is added.
- Houses always face south, so each one sits just north of a road and its door tile is the road tile below it. Parking on a door tile (end of a drive) starts the pickup, driving through does not.
- The Bridge of Remembrance sprite faces the viewer, so it spans a north-south road, drawn over the car so the car passes under it.
- Patience is one shared pool (not per fight), so golf refills matter. Numbers are in `src/data/whanau.js` under `BALANCE` and `MOVES`:
  - Move costs are 1, 1, 0, 1, 1 (subject, cuppa, nod, kai, radio). Nod And Smile restores 1.
  - A relative only drains patience on their opener and every second line (`drainEvery`), otherwise 4 to 6 turns would burn far more than the pool can pay for.
  - Each win gives back 4 patience. Losing a star refills to 5.
  - A fight with one wrong guess then three weakness hits takes 4 turns. Random button mashing takes 6 to 10.
- Weakness hits do 6 damage, everything else 2 (Nod And Smile 1). Annoyance starts at 20.
- Nan cannot be beaten. Her bar is "STORY": only Nod And Smile moves it (4 nods), and the first nod gives a bonus star if you are under 5.
- Koro's weakness is Nod And Smile (button text "Ask About The Fishing"). Nephew and Cuzzie use Pass The Kai (text "Offer To Swap Cards", "Promise Maccas Later"). Dad uses Turn Up The Radio (text "Groan Loudly").
- Game over restores the state from the last pickup or golf hole, with at least 3 stars and full patience. Losing at dinner restarts at the dinner hall door.
- Golf: drag can start anywhere (not only on the ball), the shot goes opposite to the drag. After 9 strokes the ball is picked up.
- Fonts: built in 5x7 bitmap font, upper case only (all text is shown in capitals).
- Pointer events only, no keyboard needed (Enter in the name box starts the game).

## Layer 6 (polish)
- Sound is off until toggled (title screen or map HUD). WebAudio beeps only, no audio files. The toggle is not on the battle or golf screens, the choice carries over.
- Fades between scenes, loading bar, How to play overlay (title and map), web manifest with icons (car sprite at integer scale on the dark background), favicon, mobile meta tags, no pull to refresh or double tap zoom.
- `sw.js` is a network first service worker so the game reopens offline after one visit.
- Add `?debug` to the URL to expose `window.fsd` (game, state) for testing.
