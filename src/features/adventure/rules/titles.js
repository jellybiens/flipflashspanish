// Ranks and titles.

import { CH_ECON } from '../curriculum/economy.js';
import { chData } from '../save.js';
import { chCompletedCount } from './lessons.js';
import { chXp } from './wallet.js';

export function chRank(tense) {
  const xp = chXp(tense);
  const ranks = CH_ECON.ranks;
  let i = 0;
  ranks.forEach((r, k) => {
    if (xp >= r.xp) i = k;
  });
  const next = ranks[i + 1] || null;
  return { rank: ranks[i], next, xp, toNext: next ? next.xp - xp : 0, pct: next ? Math.round(((xp - ranks[i].xp) / (next.xp - ranks[i].xp)) * 100) : 100 };
}
export function chTitle() {
  const score = chCompletedCount();
  let at = 0;
  CH_ECON.titles.forEach((x, i) => {
    if (score >= x.min) at = i;
  });
  return CH_ECON.titles[Math.min(CH_ECON.titles.length - 1, Math.max(at, chData.titleFloor | 0))];
}
