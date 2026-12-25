// The treasure at the end of a side trip.

import { CH_ECON } from '../curriculum/economy.js';
import { chData, chDev, chSave } from '../save.js';
import { chLessonDone, chWorlds } from './lessons.js';
import { chAddCoins, chInv } from './wallet.js';

// ---- Treasure at the end of a side trip ----
export function chChest(id) {
  const w = chWorlds()[parseInt(id.split(':')[1], 10) - 1], end = w.ends.find((e) => e.id === id);
  const E = CH_ECON.chest, coins = E.coins[w.difficulty - 1];
  const item = /b$/.test(id) ? E.items[(w.n - 1) % E.items.length] : null;
  return { id, world: w.id, after: end.after, opened: !!chData.chests[id], open: chDev() || chLessonDone(end.after), coins, item };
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
