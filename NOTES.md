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
- Battles are line-reading puzzles, not one button each. Every line they say asks for one move, and the key word is shown in gold ("tired" or "kettle" means cuppa, "starving" means kai, "quiet" means radio, rants mean change subject, stories and "watch this" mean nod). Right move: 7 damage and a happy reply. Wrong move: 1 damage, a grumpy reply and 1 patience. Repeating your last move does nothing and costs 1 patience. The next line is never one that asks for the move you just used.
- Patience is one shared pool (not per fight), so golf refills matter. All numbers are in `src/data/whanau.js` under `BALANCE`. They drain 1 on their opener and every second turn, each win gives back 2. Perfect play takes 4 turns and keeps patience full, button mashing takes 10 to 19 turns and loses stars.
- Nan cannot be beaten. Her bar is "STORY": only Nod And Smile moves it (4 nods), and the first nod gives a bonus star if you are under 5.
- Dinner has three courses of 18 annoyance (3 right answers each). Different relatives chime in with their own tagged lines, so all five moves come up.
- The canvas width is fixed at 288 and the height stretches from 512 to 640 to match the phone, with an exact fit scale. The map and title use the full height, battle, golf and certificate are centred.
- Game over restores the state from the last pickup or golf hole, with at least 3 stars and full patience. Losing at dinner restarts at the dinner hall door.
- Golf: drag can start anywhere (not only on the ball), the shot goes opposite to the drag. After 9 strokes the ball is picked up.
- Fonts: built in 5x7 bitmap font, upper case only (all text is shown in capitals).
- Pointer events only, no keyboard needed (Enter in the name box starts the game).

## Layer 6 (polish)
- Sound is off until toggled. WebAudio only, no audio files. There is a toggle on every screen (big on the title, small in the corner elsewhere). Music is in `src/music.js` as text (NAME:BEATS), played by a lookahead scheduler in `src/audio.js`: Jingle Bells then We Wish You A Merry Christmas on the title and map, Silent Night for golf, an original loop for battles and dinner, We Wish You A Merry Christmas on the certificate. The carols are public domain. Dialogue plays a pitched blip per speaker as the line types out.
- Fades between scenes, loading bar, How to play overlay (title and map), web manifest with icons (car sprite at integer scale on the dark background), favicon, mobile meta tags, no pull to refresh or double tap zoom.
- `sw.js` is a network first service worker so the game reopens offline after one visit.
- Release steps: bump `VERSION` in `src/version.js` and `CACHE` in `sw.js` together.
- Add `?debug` to the URL to expose `window.fsd` (game, state) for testing.

## Bonus golf (v0.5.0)
- Reaching the certificate sets `fsd_bonus` in localStorage (see `src/unlock.js`, no personal data). The title screen then shows "Bonus golf: Hagley Open" and the certificate screen has a button for it.
- Hagley Open is 9 holes (the 3 map holes plus 6 new ones in `src/data/golf.js`, pars 3 to 5, up to 22 rows tall). Tall holes scroll: the camera shows the flag for 1.6 seconds, then follows the ball.
- Course mode ends with a scorecard and keeps a best score on the device. It never touches stars or patience in the main game.
- A bot search (500 random shots per state) finds a way into the hole on all nine, the hardest in 4 shots.

## Test shortcuts
Add these to the game URL (they only affect the device you open them on):
- `?bonus` unlocks the bonus golf (button appears on the title screen).
- `?golf=N` jumps to hole N (1 to 9) of the Hagley Open, e.g. `?golf=9`. After a hole, Next Hole carries on from there.
- `?dinner` jumps to the Christmas dinner with all nine relatives in the car.
- `?end` jumps to the certificate (which also unlocks the bonus golf).
- `?debug` exposes `window.fsd` (game, state, go) in the browser console.
