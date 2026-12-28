// The two endless runs beside the boss of a world, once it is beaten: one asks everything the world has taught, the other has no
// questions, only what stands in the way, faster and faster. How far one got is kept in the journey (chData.endless).

import { chName, chs } from '../../../shared/language/text.js';
import { chArcade, chBossDone, chData, chDev } from '../save.js';
import { chWorldById } from './lessons.js';

const ICONS = { ask: '\uD83D\uDCDC', act: '\u2694\uFE0F' };
const chKept = () => (chData.endless && typeof chData.endless === 'object' ? chData.endless : {}); // not in a save before the first run
export const chBestOf = (id) => chKept()[id] | 0;
// They are a part of the arcade lessons, and on trial like those. Developer Mode has everything open.
export const chEndlessOf = (world) => (chArcade() && (chDev() || chBossDone(`wb3:${world}`)) ? ['ask', 'act'].map((kind) => ({ id: `${kind}:${world}`, kind, world, icon: ICONS[kind], name: chs(kind === 'ask' ? 'endlessAsk' : 'endlessAct'), title: `${chs(kind === 'ask' ? 'endlessAsk' : 'endlessAct')}: ${chName(chWorldById(world).name)}`, best: chBestOf(`${kind}:${world}`) })) : []);
export const chEndlessById = (id) => chEndlessOf(id.split(':')[1]).find((e) => e.id === id);
// Says whether it is the furthest so far.
export function chBookEndless(id, score) {
  if (score <= chBestOf(id)) return false;
  chData.endless = { ...chKept(), [id]: score };
  return true;
}
