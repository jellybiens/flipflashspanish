// Older saves: carrying progress over to a changed curriculum (docs/adventure.md).

import { chUseVerbOrder } from '../../../core/verb-forms.js';
import { CH_PROG } from '../../../data/tense-progression.js';
import { CH_VERB_RANK, CH_VERB_RANK_V5 } from '../../../data/verb-order.js';
import { CH_ECON } from '../curriculum/economy.js';
import { CH_OLD_WORLDS } from '../curriculum/worlds.js';
import { chCategories, chCatProgress } from '../questions/word-boards.js';
import { chForgetItems } from '../questions/words.js';
import { chBossDone, chData, chKnown, chSave } from '../save.js';
import {
  chBehind, chCurriculum, chForgetLessons, chGroupRows, chLesson, chLessonDone, chLessonProgress, chPassed, chWorldById, chWorlds,
} from './lessons.js';

// ---- Carrying progress over to the road that divides (saved data version 4 -> 5) ----
// Nothing is taken away and nothing is made up:
//  - every correct answer, XP, coin, key, item and beaten boss stays as it is;
//  - "Infinitives 3" and "Present 3" are now "Infinitives and Present 3", complete only if both were;
//  - word categories were saved per category, so their lessons know what was done;
//  - lessons, worlds and bosses that were open stay open (chData.opened), even where the new road would
//    ask for something first. New lessons start as not done.
function chCarryOver() {
  const go = chData.carryOver, keep = chData.keepOpen;
  delete chData.carryOver;
  delete chData.keepOpen;
  if (!go) return;
  const known = chKnown(), did = {}, opened = chData.opened;
  const done = (id) => {
    if (id in did) return did[id];
    const m = /^(inf|presente):(\d+)$/.exec(id);
    return (did[id] = m ? chGroupRows(+m[2]).every((r) => (m[1] === 'inf' ? known.has(`inf:${r[0]}`) : [0, 1, 2, 3, 4, 5].every((i) => known.has(`presente:${r[0]}:${i}`)))) : !!chLesson(id) && chLessonProgress(chLesson(id)).complete);
  };
  const oldKey = (k) => (k === 'foundation' ? ['inf:1', 'presente:1', 'inf:2', 'presente:2', 'inf:3', 'presente:3', 'inf:4', 'presente:4', 'pres-reg'] : CH_PROG.keys[k].earnedBy).every(done);
  const keysOk = (id) => (chLesson(id) ? chLesson(id).tenses : []).flatMap((t) => CH_PROG.tenses[t].keys).every(oldKey);
  const nowId = (id) => id.replace(/^(inf|presente):/, 'verbs:');
  const routes = CH_OLD_WORLDS.map((o) => o.route.flatMap((t) => (/^g\d/.test(t) ? [`inf:${t.slice(1)}`, `presente:${t.slice(1)}`] : [t])));
  let count = 0;
  CH_OLD_WORLDS.forEach((o, i) => {
    const w = chWorldById(o.id), route = routes[i].filter((t) => t !== 'CP'), cp = routes[i].indexOf('CP');
    if (keep && i && routes[i - 1].filter((t) => t !== 'CP').every(done)) chData.openToGroup = Math.max(chData.openToGroup | 0, w.from);
    const open = !i || (chData.openToGroup | 0) >= w.from || chBossDone(`wb3:${CH_OLD_WORLDS[i - 1].id}`);
    const list = route.map((id, k) => [id, k ? route[k - 1] : null]).concat(o.side);
    list.forEach(([id, after]) => {
      if (done(id)) count++;
      if (done(id) || ((after ? done(after) : open) && keysOk(id))) opened[nowId(id)] = true;
    });
    const mini = cp < 0 || chBossDone(`cp3:${o.id}`);
    if (cp >= 0 && open && routes[i].slice(0, cp).every(done)) opened[`cp3:${o.id}`] = true;
    if (open && mini && route.every(done)) opened[`wb3:${o.id}`] = true;
  });
  chWorlds().flatMap((w) => w.route).filter((id) => /^verbs:/.test(id)).forEach((id) => {
    if (chData.mastered[id.replace('verbs', 'inf')] && chData.mastered[id.replace('verbs', 'presente')]) chData.mastered[id] = true;
  });
  // The title counted finished lessons and word categories; it never goes down.
  ['nouns', 'adjectives', 'grammar'].forEach((d) => chCategories(d).forEach((c) => chCatProgress(d, c).complete && count++));
  chData.titleFloor = Math.max(chData.titleFloor | 0, CH_ECON.titles.filter((x) => count >= x.min).length - 1);
  if (count || chData.coins || known.size) chData.greet = true; // the map explains itself once (chGreet)
  chSave();
}
// ---- Another order in the second world (saved data version 6 -> 7) ----
// Some of its lessons moved to another road or side trip. What was open stays open, and nobody is sent back: who was
// past the first meeting point has the lesson that now lies before it as one that was passed by.
const CH_WAS_AFTER = { 'verbs:7': 'mix:2a', 'pret-mix': 'words:demonstratives', 'tb-1': 'pret-reg', 'pres-stem': 'verbs:7' };
function chReroute() {
  const go = chData.reroute;
  delete chData.reroute;
  if (!go) return;
  Object.entries(CH_WAS_AFTER).forEach(([id, before]) => { if (chPassed(before) && !chLessonDone(id)) chData.opened[id] = true; });
  if (chPassed('mix:2a') && !chBehind('verbs:7')) chData.skipped['verbs:7'] = true;
  chSave();
}
// ---- A new verb order (saved data version 5 -> 6) ----
// Answers are saved per verb, so none of them moves. What was finished under the old order is worked out
// with the old order and written down, so every lesson, star, key and open road stays as it was; half-done
// lessons keep the sessions already played. Then the new order takes over.
export function chReorder() {
  const go = chData.reorder;
  delete chData.reorder;
  const use = (rank) => {
    chUseVerbOrder(rank);
    chForgetLessons();
    chForgetItems();
  };
  if (go) use(CH_VERB_RANK_V5);
  chCarryOver();
  if (!go) return chReroute();
  chCurriculum().order.forEach((id) => {
    const l = chLesson(id), p = chLessonProgress(l), rec = chData.lessons[id];
    if (p.mastered) chData.mastered[id] = true;
    if (p.complete) {
      if (!rec || !rec.done) chData.lessons[id] = { done: true, count: Math.max(p.need, (rec && rec.count) | 0) };
    } else if (p.need > 1) {
      const played = Math.min(p.need - 1, Math.floor(p.done / Math.ceil(p.total / p.need)));
      if (played) chData.lessons[id] = { done: false, count: played };
    }
  });
  use(CH_VERB_RANK);
  chReroute();
  chSave();
}
