// The bonus course unlocks after the certificate. Stored on the player's own device only (no personal info).
const get = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const set = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* ignore */ } };

export const isUnlocked = () => get('fsd_bonus') === '1';
export const unlock = () => set('fsd_bonus', '1');
export const loadBest = () => { const n = parseInt(get('fsd_best'), 10); return n > 0 ? n : null; };
export const saveBest = (n) => set('fsd_best', String(n));
