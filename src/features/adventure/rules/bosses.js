// Bosses. Four kinds, and none gives keys. Only the world boss opens something: the way into the next world.

import { chHash } from '../../../core/random.js';
import { CH_PROG } from '../../../data/tense-progression.js';
import { chName, chs } from '../../../shared/language/text.js';
import { chBossDone, chData, chDev } from '../save.js';
import {
  chBehind, chBypassed, chCurriculum, chGroupCount, chKeyEarned, chLesson, chLessonDone, chLessonStatus, chWorldById,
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
const chTensesDone = () => CH_PROG.order.filter((t) => CH_PROG.tenses[t].finishedBy && chLessonDone(CH_PROG.tenses[t].finishedBy));
export function chBosses() {
  const out = [];
  const { order, lessons } = chCurriculum();
  chWorlds().forEach((w) => {
    const inf = chWorldInfo(w);
    out.push(inf.mini);
    out.push(inf.final);
  });
  const every = CH_PROG.regionalEvery;
  for (let k = 1; k * every <= chGroupCount(); k++) {
    const groups = Array.from({ length: every }, (_, i) => (k - 1) * every + 1 + i);
    const ls = groups.map((g) => `verbs:${g}`);
    const id = `rg3:${k}`;
    out.push({ id, kind: 'regional', k, groups, world: lessons[ls[ls.length - 1]].world, near: ls[ls.length - 1], lessons: ls, appears: chDev() || ls.every(chLessonDone), defeated: chBossDone(id) });
  }
  const done = chDev() ? CH_PROG.order.filter((t) => CH_PROG.tenses[t].finishedBy) : chTensesDone();
  const total = CH_PROG.order.filter((t) => CH_PROG.tenses[t].finishedBy).length;
  const open = chWorlds().filter(chWorldOpen);
  for (let m = 1; m * CH_PROG.roamingEvery <= total; m++) {
    const id = `rm3:${m}`;
    const appears = done.length >= m * CH_PROG.roamingEvery;
    if (!appears) continue;
    const tenses = done.slice(0, m * CH_PROG.roamingEvery);
    // it wanders: its world and spot change as the learner finishes more lessons
    const seed = chHash(id + ':' + order.filter(chLessonDone).length);
    out.push({ id, kind: 'roaming', m, tenses: ['presente'].concat(tenses), world: open[seed % open.length].id, seed, lessons: order.filter((i) => !lessons[i].optional && lessons[i].tenses.length && lessons[i].tenses.every((t) => t === 'presente' || tenses.includes(t))), appears: true, defeated: chBossDone(id) });
  }
  return out;
}
export const chBossById = (id) => chBosses().find((b) => b.id === id);
export const chBossesAvailable = () => chBosses().filter((b) => b.appears);
export const chBossTitle = (b) => {
  const w = chWorldById(b.world);
  if (b.kind === 'mini') return `${chs('miniBoss')}: ${chName(w.name)}`;
  if (b.kind === 'final') return `${chs('worldBoss')}: ${chName(w.name)}`;
  return b.kind === 'regional' ? `${chs('regionalBoss')} ${b.k}` : `${chs('crossBoss')} ${b.m}`;
};
export const chBossIcon = (b) => (b.kind === 'mini' ? chWorldById(b.world).theme.mini : b.kind === 'final' ? chWorldById(b.world).theme.final : b.kind === 'regional' ? '\uD83D\uDEE1\uFE0F' : '\uD83D\uDC09');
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
