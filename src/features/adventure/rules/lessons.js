// What a lesson needs, how far it is, and what is open.

import { personInUse, whenRegionChanges } from '../../../core/region.js';
import { chTaught, chVerbFits } from '../../../core/verb-class.js';
import { chVerbRows } from '../../../core/verb-forms.js';
import { CH_IT_ONLY, CH_THIRD_ONLY } from '../../../data/english-verbs.js';
import { CH_PROG } from '../../../data/tense-progression.js';
import { chName, chs } from '../../../shared/language/text.js';
import { CH_SESSION_MAX } from '../curriculum/economy.js';
import { CH_CUT_LESSONS, CH_LESSON_DEFS, CH_MIX_LESSONS, CH_SAY_LESSONS, CH_WORD_LESSONS } from '../curriculum/lessons.js';
import { CH_WORLD_DEFS } from '../curriculum/worlds.js';
import { CH_THEMES } from '../map/world-themes.js';
import { chCategories, chCatProgress } from '../questions/word-boards.js';
import { chBossDone, chData, chDev, chKnown } from '../save.js';

// ---- Lessons, built once from the tables above ----
export const chGroupCount = () => Math.min(CH_PROG.groups, Math.ceil(chVerbRows().length / CH_PROG.groupSize));
export const chGroupRows = (g) => chTaught(chVerbRows().slice((g - 1) * CH_PROG.groupSize, g * CH_PROG.groupSize));
let chCurCache = null;
export function chCurriculum() {
  if (chCurCache) return chCurCache;
  const lessons = {};
  const order = [];
  // Verb groups met by the time a lesson opens: its own, or the most of what comes before it.
  const reach = (ids) => Math.max(0, ...ids.map((id) => lessons[id].upto));
  const worlds = CH_WORLD_DEFS.map((d, wi) => {
    const before = reach(order); // a world may begin without verbs of its own
    const w = { id: d.id, n: wi + 1, difficulty: d.difficulty, theme: CH_THEMES[d.theme], name: CH_THEMES[d.theme], route: [], side: [], cuts: [], ends: [], forks: [], from: 0, to: 0 };
    const add = (id, after, optional) => {
      const m = /^verbs:(\d+)$/.exec(id);
      const l = Object.assign({ id }, m ? chVerbLesson(Number(m[1])) : CH_WORD_LESSONS[id] || CH_MIX_LESSONS[id] || CH_CUT_LESSONS[id] || CH_SAY_LESSONS[id] || CH_LESSON_DEFS[id]);
      l.tenses = l.tenses || [...new Set(l.sel.map((x) => x[0]))];
      Object.assign(l, { world: w.id, worldN: w.n, difficulty: d.difficulty, after, optional: !!optional, upto: Math.max(1, before, l.group || 0, ...(l.core ? l.core.groups : []), reach(after)) });
      if (l.group) {
        w.from = w.from || l.group;
        w.to = Math.max(w.to, l.group);
      }
      lessons[id] = l;
      order.push(id);
      l.step = 1 + Math.max(0, ...after.map((a) => lessons[a].step));
      (l.kind === 'cut' ? w.cuts : optional ? w.side : w.route).push(id);
      return id;
    };
    let last = null;
    const next = (id) => (last = add(id, last ? [last] : []));
    d.intro.forEach(next);
    d.forks.forEach((f, k) => {
      const from = last;
      const ends = f.lanes.map((lane) => lane.reduce((a, id) => add(id, [a]), from));
      const covers = f.lanes.flat(), id = `cut:${w.n}${'ab'[k]}`;
      add(f.then[0], ends);
      // the shortcut knows every verb its roads would have taught
      Object.assign(lessons[add(id, [from], true)], { covers, beyond: f.then[0], upto: reach(ends), obj: { en: 'Everything these roads teach, in one go', es: 'Todo lo que enseñan estos caminos, de una vez' } });
      covers.forEach((x) => (lessons[x].cut = id));
      // beside: the last lessons of the other roads. Whoever finished one of those is past this lesson.
      f.lanes.forEach((lane, i) => lane.forEach((x) => (lessons[x].beside = ends.filter((_, j) => j !== i))));
      lessons[f.then[0]].orCut = id;
      w.forks.push({ from, lanes: f.lanes, cut: id, then: f.then });
      last = f.then[0];
      f.then.slice(1).forEach(next);
    });
    w.offs = /** @type {[string, string[]][]} */ (d.offs).map(([from, ids]) => {
      ids.forEach((id, k) => {
        const prev = k ? ids[k - 1] : from;
        if (/^(chest|cp3|bonus):/.test(id)) w.ends.push({ id, after: prev });
        else add(id, [prev], true);
      });
      return { from, ids };
    });
    return w;
  });
  order.forEach((id) => (lessons[id].next = []));
  order.forEach((id) => lessons[id].after.forEach((a) => lessons[a].next.push(id)));
  chCurCache = { lessons, order, worlds };
  return chCurCache;
}
// How far along the road of its world a lesson is: 0 the first, 1 the last before the boss.
export function chHowFar(id) {
  const { lessons, worlds } = chCurriculum(), l = lessons[id], w = l && worlds.find((x) => x.id === l.world);
  return w ? Math.min(1, (l.step - 1) / Math.max(1, Math.max(...w.route.map((x) => lessons[x].step)) - 1)) : 1;
}
function chVerbLesson(g) {
  const sub = chGroupRows(g).map((r) => r[0]).join(', ');
  return { kind: 'verbs', group: g, tenses: ['inf', 'presente'], sel: [], en: `Infinitives and Present ${g}`, es: `Infinitivos y presente ${g}`, obj: { en: sub, es: sub } };
}
export const chLesson = (id) => chCurriculum().lessons[id];
export const chWorlds = () => chCurriculum().worlds;
export const chWorldById = (id) => chWorlds().find((w) => w.id === id);
export const chIsMastery = (l) => l.sel.length > 0 && l.kind !== 'time'; // mastery = every form known
export const chTeaches = (l) => l.kind === 'verbs' || l.kind === 'words'; // done once everything in it has been answered correctly
export const chLessonEmoji = (l) => l.emoji || (l.kind === 'time' ? '\u23F1\uFE0F' : l.kind === 'throwback' ? '\uD83D\uDD01' : l.kind === 'compare' ? '\u2696\uFE0F' : l.kind === 'verbs' ? '\uD83D\uDCAC' : CH_PROG.tenses[l.tenses[l.tenses.length - 1]].emoji);
// Only "it" and "they" make natural questions with these verbs, and "gustar" is best learned in sentences.
export const chPersonsOf = (inf) => (inf === 'gustar' ? [] : CH_IT_ONLY.includes(inf) ? [2] : CH_THIRD_ONLY.includes(inf) ? [2, 5] : [0, 1, 2, 3, 4, 5].filter((i) => personInUse(i)));
export const chCatsOf = (cats) => cats.map(([deck, key, only, but]) => {
  const cat = chCategories(deck).find((c) => c.key === key);
  return { deck, cat: cat && only ? { ...cat, items: cat.items.filter((i) => only.includes(i.id.split('|')[1]) !== !!but) } : cat };
}).filter((c) => c.cat && c.cat.items.length);
export const chLessonCats = (l) => chCatsOf(l.cats);

// The verbs of a lesson, per tense, and who is asked for, if not everybody: [{ tense, rows, who }]
const chSelCache = {};
export function chLessonSel(l) {
  if (chSelCache[l.id]) return chSelCache[l.id];
  const rows = chTaught(chVerbRows().slice(0, l.upto * CH_PROG.groupSize));
  return (chSelCache[l.id] = l.sel.map(([tense, sel, who]) => ({ tense, who, rows: rows.filter((r) => chVerbFits(tense, sel, r)) })));
}
const chFormCount = (tense) => (/^imperativo/.test(tense) ? 5 : 6);
// Ids of every question a lesson can ask (cheap: builds no questions).
const chIdsCache = {};
export function chLessonIds(l) {
  if (chIdsCache[l.id]) return chIdsCache[l.id];
  const ids = new Set();
  const track = (t) => CH_PROG.tenses[t].track;
  if (l.kind === 'verbs') chGroupRows(l.group).forEach((r) => (ids.add(`inf:${r[0]}`), chPersonsOf(r[0]).forEach((i) => ids.add(`presente:${r[0]}:${i}`))));
  else if (!['throwback', 'cut', 'mix', 'say', 'words'].includes(l.kind)) chLessonSel(l).forEach(({ tense, rows, who }) => rows.forEach((r) => { for (let i = 0; i < chFormCount(tense); i++) if ((!who || who.includes(i)) && personInUse(i, chFormCount(tense) === 5)) ids.add(`${track(tense)}:${r[0]}:${i}`); }));
  return (chIdsCache[l.id] = [...ids]);
}
export const chTenseOfItem = (id) => {
  const t = id.split(':')[0];
  return t === 'gerundio' ? 'progresivo' : t;
};
// A lesson is complete after its number of finished sessions, or as soon as everything in it is known.
// Most lessons take one session. Verb and word lessons with more than twenty questions take two (one of
// them three), of ten questions each; what is left over comes first when the lesson is played again.
// An integrated lesson with words and verbs of its own takes two: those first, then the sentences.
const chSessionsNeeded = (l, total) => (chTeaches(l) ? Math.max(1, Math.ceil(total / CH_SESSION_MAX)) : l.core && l.kind === 'mix' ? 2 : 1);
export function chLessonProgress(l) {
  if (l.kind === 'words') {
    const parts = chLessonCats(l).map((c) => chCatProgress(c.deck, c.cat));
    const done = parts.reduce((a, x) => a + x.done, 0), total = parts.reduce((a, x) => a + x.total, 0);
    const rec = chData.lessons[l.id], need = chSessionsNeeded(l, total), complete = (done >= total || !!(rec && rec.done)) && !chBypassed(l.id);
    return { done, total, need, sessions: complete ? need : Math.min(need - 1, (rec && rec.count) | 0), complete, mastered: complete && !!chData.mastered[l.id] };
  }
  const ids = chLessonIds(l);
  const known = chKnown();
  const n = ids.filter((i) => known.has(i)).length;
  const all = ids.length > 0 && n >= ids.length;
  const rec = chData.lessons[l.id];
  const need = chSessionsNeeded(l, ids.length), sessions = Math.min(need - 1, (rec && rec.count) | 0);
  const complete = !!(rec && rec.done) || (all && l.kind === 'verbs') || (all && chIsMastery(l) && l.tenses[0] !== 'presente'); // Present forms are already covered by the verb groups, so those lessons must be played
  if (chBypassed(l.id)) return { done: n, total: ids.length, need, sessions, complete: false, mastered: false };
  return { done: n, total: ids.length, need, sessions: complete ? need : sessions, complete, mastered: complete && (!!chData.mastered[l.id] || (all && chIsMastery(l))) };
}
export const chLessonDone = (id) => !!chLesson(id) && chLessonProgress(chLesson(id)).complete;
// A shortcut opens the road beyond it. The lessons beside it that were not done are then marked as bypassed
// (chData.skipped): open, optional and never complete until they are played themselves, so nothing is
// paid out for them before that.
export const chBypassed = (id) => !!chData.skipped[id];
export const chPassed = (id) => chLessonDone(id) || chBypassed(id);
// Where the road divides one of the roads is enough. The lessons of the other are then left aside: open, worth as much
// as ever, and never needed to go on.
export const chLeft = (id) => !chPassed(id) && (chLesson(id).beside || []).some(chPassed);
export const chBehind = (id) => chPassed(id) || chLeft(id);
export const chKeyEarned = (key) => CH_PROG.keys[key].earnedBy.every(chLessonDone);
export const chKeyOpens = (key) => CH_PROG.keys[key].earnedBy.every(chBehind); // the gate also opens for whoever came by a shortcut or by another road
export function chWorldOpen(w) {
  if (chDev() || w.n === 1) return true;
  return chBossDone(`wb3:${chWorlds()[w.n - 2].id}`);
}
// What a lesson needs, as data.
function chLessonNeeds(l) {
  const w = chWorldById(l.world);
  const req = [];
  if (chData.opened[l.id] || chBossDone(`wb3:${w.id}`)) return req; // open before, or in a world already won
  if (!chWorldOpen(w)) req.push({ type: 'world', world: chWorlds()[w.n - 2] });
  if (l.after.length) req.push({ type: 'lesson', ids: l.after, back: l.next }); // any one of them: where roads meet, each leads on
  if (w.n > 1) [...new Set(l.tenses.flatMap((t) => CH_PROG.tenses[t].keys))].forEach((key) => req.push({ type: 'key', key })); // no doors in the first world (see gateFor)
  return req;
}
// A lesson can be reached from both sides: once the one before it is passed, or, on a road that was left aside, once one
// that follows it is done.
const chReqMet = (r) => chDev() || (r.type === 'lesson' ? r.ids.some(chPassed) || r.back.some(chLessonDone) : r.type === 'key' ? chKeyOpens(r.key) : false);
export function chLessonStatus(id) {
  const l = chLesson(id);
  const progress = chLessonProgress(l);
  const needs = progress.complete ? [] : chLessonNeeds(l).filter((r) => !chReqMet(r));
  const state = progress.complete ? 'complete' : needs.length ? 'locked' : 'available';
  return { l, state, needs, progress, mastered: progress.mastered, bypassed: chBypassed(id) };
}
export function chCompletedCount() {
  return chCurriculum().order.filter(chLessonDone).length;
}
export function chNeedText(r) {
  if (r.type === 'key') return `\uD83D\uDD11 ${chName(CH_PROG.keys[r.key])}: ${chName(CH_PROG.keys[r.key].how)}.`;
  if (r.type === 'world') return chs('needWorld', chName(r.world.name));
  return chs(r.ids.length > 1 ? 'needEither' : 'needGroup', ...r.ids.map((id) => chName(chLesson(id))));
}

whenRegionChanges(chForgetLessons);
// After the order of the verbs has changed, everything worked out from it starts again.
export function chForgetLessons() {
  chCurCache = null;
  [chSelCache, chIdsCache].forEach((c) => Object.keys(c).forEach((k) => delete c[k]));
}
