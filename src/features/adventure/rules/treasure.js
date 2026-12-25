// The treasure at the end of a side trip.

import { CH_ECON } from '../curriculum/economy.js';
import { chBossDone, chData, chDev, chSave } from '../save.js';
import { chLessonDone, chWorlds } from './lessons.js';
import { chAddCoins, chInv } from './wallet.js';

// ---- Treasure at the end of a side trip ----
// It opens when the lesson before it is finished, or the boss it stands behind is beaten.
export function chChest(id) {
  const w = chWorlds().find((q) => q.ends.some((e) => e.id === id)), end = w.ends.find((e) => e.id === id), boss = /^cp3:/.test(end.after);
  const E = CH_ECON.chest, coins = E.coins[w.difficulty - 1];
  const item = E.bonus[id] || (/b$/.test(id) ? E.items[(w.n - 1) % E.items.length] : null);
  return { id, world: w.id, after: end.after, opened: !!chData.chests[id], open: chDev() || (boss ? chBossDone(end.after) : chLessonDone(end.after)), coins, item };
}
export function chOpenChest(id) {
  const c = chChest(id);
  if (!c.open || c.opened) return null;
  chData.chests[id] = true;
  chAddCoins(c.coins);
  if (c.item) chData.inv[c.item] = chInv(c.item) + 1;
  chSave();
  return c;
}
