// Bosses. Two kinds, and none gives keys. Only the world boss opens something: the way into the next world.

import { CH_PROG } from '../../../data/tense-progression.js';
import { chName, chs } from '../../../shared/language/text.js';
import { chBossDone, chData, chDev } from '../save.js';
import {
  chBehind, chBypassed, chCurriculum, chKeyEarned, chLesson, chLessonDone, chLessonStatus, chWorldById,
  chWorldOpen, chWorlds,
} from './lessons.js';

export function chWorldInfo(w) {
  const done = (id) => chLessonDone(id);
  const requiredDone = w.route.filter(done).length;
  // The checkpoint boss waits at the end of a side trip: an optional encounter about this world so far.
  const after = w.ends.find((e) => e.id === `cp3:${w.id}`).after;
  const mini = { id: `cp3:${w.id}`, kind: 'mini', world: w.id, lessons: w.route.concat(w.side), after, appears: chDev() || !!chData.opened[`cp3:${w.id}`] || done(after), defeated: chBossDone(`cp3:${w.id}`) };
  const reqDone = w.route.every(chBehind); // by either road, or by the shortcuts
  const final = { id: `wb3:${w.id}`, kind: 'final', world: w.id, lessons: w.route, appears: chDev() || reqDone || !!chData.opened[`wb3:${w.id}`], defeated: chBossDone(`wb3:${w.id}`) };
  return { w, unlocked: chWorldOpen(w), required: w.route.length, requiredDone, bypassed: w.route.filter(chBypassed).length, optional: w.side.length, optionalDone: w.side.filter(done).length, mini, final, reqDone, complete: final.defeated };
}
// The world the journey is in: the first open one whose boss still stands, or else the last one.
export const chWorldReached = () => { const open = chWorlds().filter(chWorldOpen); return open.find((w) => !chBossDone(`wb3:${w.id}`)) || open[open.length - 1]; };
export function chBosses() {
  const out = [];
  chWorlds().forEach((w) => {
    const inf = chWorldInfo(w);
    out.push(inf.mini);
    out.push(inf.final);
  });
  return out;
}
export const chBossById = (id) => chBosses().find((b) => b.id === id);
export const chBossesAvailable = () => chBosses().filter((b) => b.appears);
export const chBossTitle = (b) => {
  const w = chWorldById(b.world);
  return `${chs(b.kind === 'mini' ? 'miniBoss' : 'worldBoss')}: ${chName(w.name)}`;
};
export const chBossIcon = (b) => chWorldById(b.world).theme[b.kind];
// What is open right now: used to tell the learner what a session unlocked.
export function chSnapshot() {
  const { order } = chCurriculum();
  return {
    avail: new Set(order.filter((id) => chLessonStatus(id).state !== 'locked' && !chBypassed(id) && chLesson(id).kind !== 'cut')),
    keys: new Set(Object.keys(CH_PROG.keys).filter(chKeyEarned)),
    worlds: new Set(chWorlds().filter(chWorldOpen).map((w) => w.id)),
    bosses: new Set(chBossesAvailable().map((b) => b.id)),
  };
}
export function chNews(before, result) {
  const after = chSnapshot();
  after.keys.forEach((k) => !before.keys.has(k) && result.keys.push(chName(CH_PROG.keys[k])));
  // only what lies ahead: a won world opens everything that was left behind in it, which is no news
  after.avail.forEach((id) => !before.avail.has(id) && !chBossDone(`wb3:${chLesson(id).world}`) && result.unlocked.push(chName(chLesson(id))));
  after.worlds.forEach((id) => !before.worlds.has(id) && result.notes.push(chs('worldOpened', chName(chWorldById(id).name))));
  after.bosses.forEach((id) => !before.bosses.has(id) && result.bosses.push(id));
}
