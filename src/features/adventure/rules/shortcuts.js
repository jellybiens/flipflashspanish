// Shortcuts: who may try, and what it costs.

import { CH_ECON } from '../curriculum/economy.js';
import { chData, chDev, chSave } from '../save.js';
import { chLesson, chLessonDone, chLessonStatus } from './lessons.js';

// ---- Shortcuts: who may try, and what it costs ----
// Two tries are free. After two failures in a row a try costs coins, whatever else has been learned
// meanwhile. Once the road beyond is open by the long way, the shortcut is free for revision.
export function chCutState(id) {
  const l = chLesson(id), c = chData.cuts[id] || {}, fails = c.fails | 0, free = CH_ECON.shortcut.freeTries;
  const passed = chLessonDone(id), around = !passed && chLessonStatus(l.beyond).state !== 'locked';
  const revision = passed || around || chDev();
  return { fails, passed, revision, left: Math.max(0, free - fails), price: revision || fails < free ? 0 : CH_ECON.shortcut.price[l.difficulty - 1] };
}
export function chCutFailed(id) {
  const c = chData.cuts[id] || (chData.cuts[id] = {});
  c.fails = (c.fails | 0) + 1;
  delete c.risk;
  chSave();
}
