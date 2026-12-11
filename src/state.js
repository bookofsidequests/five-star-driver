// Run state lives in memory. Only the player's first name touches localStorage.
export const MAX_PATIENCE = 10;

export const state = {
  name: '',
  stars: 5,
  patience: MAX_PATIENCE,
  picked: [],          // keys of relatives in the car
  golfUsed: [],        // golf stop ids already played
  car: null,           // saved tile {x,y} when the player leaves the map
  checkpoint: null,    // snapshot taken after each win or golf hole
  lowTip: false,       // true once the "find a golf flag" tip has been shown
};

export function loadName() {
  try { return localStorage.getItem('fsd_name') || ''; } catch (e) { return ''; }
}
export function saveName(n) {
  try { localStorage.setItem('fsd_name', n); } catch (e) { /* ignore */ }
}

export function newRun(startTile) {
  Object.assign(state, { stars: 5, patience: MAX_PATIENCE, picked: [], golfUsed: [], lowTip: false, car: { ...startTile } });
  state.checkpoint = snapshot();
}

export function snapshot() {
  return JSON.parse(JSON.stringify({
    stars: state.stars, patience: state.patience, picked: state.picked, golfUsed: state.golfUsed, car: state.car,
  }));
}

/** Retry after zero stars: go back to the last pickup, with a gentler rating. */
export function restoreCheckpoint() {
  Object.assign(state, JSON.parse(JSON.stringify(state.checkpoint)));
  state.stars = Math.max(state.stars, 3);
  state.patience = MAX_PATIENCE;
}

export function addPatience(n) { state.patience = Math.max(0, Math.min(MAX_PATIENCE, state.patience + n)); }
