# Five Star Driver

A tiny 8-bit Christmas game for phones. You are the family's five star driver. Drive around town, pick up nine relatives, win each of them over with small talk, then get everyone to Christmas dinner.

## How to play

1. Tap the map to drive. Park outside a house (look for the bouncing arrow) to pick someone up.
2. Each relative has one weakness. Try moves until the hint shows up, then keep using the right one. Run out of patience and you lose a star.
3. Golf flags in the park refill your patience. Finish a hole in par or better for a bonus star. After everyone is aboard, drive to the dinner hall.

## Run locally

```
python3 -m http.server
```

Then open http://localhost:8000/ (use a phone sized window, or your phone on the same network).

## Hosting

Plain static files, no build step. It is served with GitHub Pages straight from the repo root, at `https://bookofsidequests.github.io/five-star-driver/`.

## Notes

- Pixel art lives in `assets/` and is used as drawn (integer scaling only).
- Tuning numbers (damage, patience, costs) are in `src/data/whanau.js`.
- The player's first name is only kept in memory and in `localStorage` on their own device.
- Design decisions and deviations are listed in `NOTES.md`.
