// Coins, the bag and experience.

import { CH_ECON } from '../curriculum/economy.js';
import { chData, chSave } from '../save.js';

// ---- Wallet, bag, XP, ranks, titles ----
export const chCoins = () => chData.coins | 0;
export const chInv = (id) => (chData.inv[id] | 0);
export function chAddCoins(n) {
  chData.coins = Math.max(0, chCoins() + Math.round(n));
}
export function chBuy(id) {
  const item = CH_ECON.items[id];
  if (!item || chCoins() < item.price) return false;
  chData.coins -= item.price;
  chData.inv[id] = chInv(id) + 1;
  chSave();
  return true;
}
export function chConsume(id) {
  if (chInv(id) < 1) return false;
  chData.inv[id] = chInv(id) - 1;
  chSave();
  return true;
}
export const chXp = (tense) => chData.xp[tense] | 0;
