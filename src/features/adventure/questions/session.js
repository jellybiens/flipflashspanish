// Which questions a lesson or a boss asks.

import { CH } from '../../../core/session.js';
import { chShuffle } from '../../../core/text.js';
import { chTaught } from '../../../core/verb-class.js';
import { chVerbRows } from '../../../core/verb-forms.js';
import { chInfItems } from '../../../core/verb-items.js';
import { CH_DECKS } from '../../../core/word-items.js';
import { CH_SENTENCES } from '../../../data/sentences.js';
import { CH_PROG } from '../../../data/tense-progression.js';
import { CH_ECON, CH_SESSION_LONG } from '../curriculum/economy.js';
import { CH_IMMEDIATE } from '../curriculum/worlds.js';
import {
  chBypassed, chCatsOf, chCurriculum, chGroupRows, chLesson, chLessonCats, chLessonDone, chLessonIds, chLessonProgress,
  chLessonSel, chPersonsOf, chTeaches, chWorldById,
} from '../rules/lessons.js';
import { chDev, chItemKnown } from '../save.js';
import { chMetTest } from './met.js';
import { chSentences } from './sentences.js';
import { chAnswerMode } from './word-boards.js';
import { chItemCache, chSelItems } from './words.js';

// A word that stands in two categories of a lesson is asked once and counts for both.
function chWordLists(cats) {
  const by = new Map();
  return cats.map((c) => c.cat.items.map((i) => (by.has(i.id) ? void by.get(i.id).cats.push(i.cat) : (by.set(i.id, Object.assign({}, i, { cats: [i.cat] })), by.get(i.id)))).filter(Boolean));
}
// What everybody has to know from a lesson on (chCore): [infinitives, their Present, words].
export function chCoreLists(l) {
  const key = `core ${l.id}`;
  if (chItemCache[key]) return chItemCache[key];
  const upto = chTaught(chVerbRows().slice(0, l.upto * CH_PROG.groupSize)), rows = l.core.groups.flatMap(chGroupRows);
  return (chItemCache[key] = [chInfItems(rows, upto), chSelItems('presente', rows, upto), chShuffle(chWordLists(chCatsOf(l.core.cats)).flat())]);
}
const chCoreFresh = (l) => (l.core ? [chCoreLists(l)[0], chCoreLists(l)[2]].flat().filter((i) => !chItemKnown(i)) : []);
// One list of questions per part of the lesson, so mixed lessons can balance their parts.
export function chLessonLists(l) {
  if (chItemCache[l.id]) return chItemCache[l.id];
  const upto = chTaught(chVerbRows().slice(0, l.upto * CH_PROG.groupSize));
  let lists;
  if (l.kind === 'verbs') lists = [chInfItems(chGroupRows(l.group), upto), chSelItems('presente', chGroupRows(l.group), upto).filter((i) => chPersonsOf(i.inf).includes(+i.id.split(':')[2]))];
  else if (l.kind === 'cut') lists = chReviewLists(l.covers, () => true);
  else if (l.kind === 'mix' || l.kind === 'say') lists = [chSentences(l.id)];
  else if (l.kind === 'words') {
    lists = chWordLists(chLessonCats(l));
  }
  else {
    const sel = chLessonSel(l);
    lists = sel.map(({ tense, rows, who }) => {
      const mates = sel.filter((x) => x.tense === tense).flatMap((x) => x.rows);
      const rivals = l.kind === 'compare' ? l.tenses.filter((t) => t !== tense) : tense === 'subjuntivo' ? ['presente'] : [];
      const items = chSelItems(tense, rows, mates.length >= 4 ? mates : upto, rivals.map((t) => CH_PROG.tenses[t].track));
      return who ? items.filter((i) => who.includes(+i.id.split(':')[2])) : items;
    });
  }
  return (chItemCache[l.id] = lists);
}
// n questions. Whoever left a road aside is asked first about what the other roads taught; only when that is not
// enough does the rest come in.
function chSample(lists, n, met = chMetTest()) {
  if (!met) return chDraw(lists, n);
  const out = chDraw(lists.map((list) => list.filter(met)), n);
  return out.length < n ? out.concat(chDraw(lists.map((list) => list.filter((i) => !out.includes(i))), n - out.length)) : out;
}
// n questions: takes turns between the parts, uses every verb before repeating one, and
// prefers forms not answered correctly yet.
function chDraw(lists, n) {
  const known = { has: (id) => seenBefore.has(id) };
  const seenBefore = new Set(lists.flat().filter(chItemKnown).map((i) => i.id));
  const queues = lists.map((items) => {
    const byVerb = new Map();
    chShuffle(items).forEach((i) => {
      const k = i.inf || i.id;
      if (!byVerb.has(k)) byVerb.set(k, []);
      byVerb.get(k).push(i);
    });
    const verbs = chShuffle([...byVerb.values()]);
    verbs.forEach((v) => v.sort((a, b) => Number(known.has(a.id)) - Number(known.has(b.id))));
    // verbs with something new to practise come first
    verbs.sort((a, b) => Number(known.has(a[0].id)) - Number(known.has(b[0].id)));
    const q = [];
    for (let k = 0; verbs.some((v) => v[k]); k++) verbs.forEach((v) => v[k] && q.push(v[k]));
    return q;
  });
  const out = [];
  const seen = new Set();
  while (out.length < n && queues.some((q) => q.length))
    queues.forEach((q) => {
      while (q.length) {
        const i = q.shift();
        if (seen.has(i.id)) continue;
        if (out.length < n) {
          seen.add(i.id);
          out.push(i);
        }
        break;
      }
    });
  return out;
}
// Throwbacks, bosses and integrated lessons draw on lessons already finished: one list for each tense, one
// for infinitives and one for words, so every part has its share. `also`: a lesson that counts as finished.
// Of a verb or word lesson only what was answered there: a long lesson is done before everything in it was asked.
function chReviewLists(ids, also) {
  const by = {};
  const met = (l, list) => {
    const known = chDev() || !chTeaches(l) || (also && also(l)) ? [] : list.filter(chItemKnown);
    return known.length ? known : list;
  };
  ids.map(chLesson).filter((l) => l && !['throwback', 'time', 'cut'].includes(l.kind) && (chDev() || chLessonDone(l.id) || (also && also(l)))).forEach((l) => {
    const put = (k, list) => (by[k] = by[k] || []).push(...list);
    if (l.kind === 'verbs') chLessonLists(l).forEach((list, i) => put(l.tenses[i], met(l, list)));
    else if (l.core) chCoreLists(l).forEach((list, i) => put(['inf', 'presente', 'words'][i], met(l, list))), put(l.kind === 'mix' || l.kind === 'say' ? 'sentences' : l.tenses.join('+'), chLessonLists(l).flat());
    else put(l.kind === 'words' ? 'words' : l.kind === 'mix' ? 'sentences' : l.tenses.join('+'), met(l, chLessonLists(l).flat()));
  });
  return Object.values(by);
}
// Everything a learner has met on the way to a lesson.
function chBefore(l) {
  const out = new Set(), walk = (id) => out.has(id) || (out.add(id), chLesson(id).after.forEach(walk));
  l.after.forEach(walk);
  return [...out];
}
// The integrated lesson whose sentences a shortcut asks: the one that follows where the roads meet.
const chCutMix = (l) => chWorldById(l.world).forks.find((f) => f.cut === l.id).then.find((id) => chLesson(id).kind === 'mix');
// Sentences of the integrated lessons that come before a lesson.
const chOldSentences = (l) => chCurriculum().order.filter((id) => chLesson(id).kind === 'mix' && id !== l.id && (chLesson(id).worldN < l.worldN || chBefore(l).includes(id))).flatMap(chSentences).filter((i) => i.level > 1);
// The words that wrong answers may come from.
export const chWordPool = () => ['nouns', 'adjectives', 'grammar'].flatMap((d) => CH.itemsFrom(CH_DECKS[d].kind, CH_DECKS[d].cats(), CH_DECKS[d].field));
export function chLessonSession(l) {
  if (l.kind === 'verbs') {
    // what the verbs mean comes first, then their forms: one of every verb before a second of any
    const [inf, forms] = chLessonLists(l), size = chQuestionCount(l);
    const fresh = (list) => list.filter((i) => !chItemKnown(i));
    return chTopUp([...fresh(inf), ...chSample([fresh(forms)], size)].slice(0, size), [inf, forms], size);
  }
  if (l.kind === 'words') {
    const items = chLessonLists(l).flat(), size = chQuestionCount(l), fresh = items.filter((i) => !chItemKnown(i));
    if (items.length <= size) return fresh.length ? fresh : chSample([items], size);
    // words that a sentence on the road ahead uses come first
    const met = chSentenceWords(), used = (i) => (i.esAlts || []).some((w) => met.has(w.toLowerCase().replace(/^(el|la|los|las) /, '')));
    return chTopUp([...fresh.filter(used), ...fresh.filter((i) => !used(i))].slice(0, size), [items], size);
  }
  if (l.kind === 'mix') {
    // what the learner's road did not teach comes first, and with it forms of its verbs
    const n = CH_ECON.questions.lesson, fresh = chCoreFresh(l);
    if (fresh.length > 4) return chTopUp(fresh.slice(0, n), [chCoreLists(l)[1]], n);
    // mostly its own sentences, and a few from earlier on the way so that nothing is forgotten
    const old = chOldSentences(l), few = old.length ? 5 : 0;
    const own = chSample([chSentences(l.id).filter((i) => i.level < 3)], n - few - fresh.length);
    return fresh.concat(own, chSample([old], n - fresh.length - own.length));
  }
  if (l.kind === 'cut') {
    // half long sentences, half the words and forms of the roads it replaces
    const n = CH_ECON.shortcut.questions, mix = chCutMix(l), hard = chSample([chSentences(mix).filter((i) => i.level === 3 && !i.late)], 9);
    const more = chSample([chSentences(mix).filter((i) => i.level === 2 && !i.late)], 13 - hard.length);
    return hard.concat(more, chSample(chLessonLists(l), n - hard.length - more.length));
  }
  if (l.kind === 'throwback') {
    const { order, lessons } = chCurriculum();
    return chSample(chReviewLists(order.filter((id) => lessons[id].worldN <= l.upToWorld)), CH_ECON.questions.throwback);
  }
  const fresh = chCoreFresh(l);
  return fresh.concat(chSample(chLessonLists(l), (l.kind === 'time' ? CH_ECON.questions.time : CH_ECON.questions.lesson) - fresh.length));
}
// Fills a session up with questions already answered, so that it always has its full length.
const chTopUp = (news, lists, size) => (news.length >= size ? news : news.concat(chSample(lists.map((list) => list.filter((i) => !news.includes(i))), size - news.length)));
let chSentWords = null;
const chSentenceWords = () => chSentWords || (chSentWords = new Set(Object.keys(CH_SENTENCES).flatMap(chSentences).flatMap((i) => i.all.es.join(' ').toLowerCase().replace(/[¿?¡!.,]/g, '').split(' '))));
export const chQuestionCount = (l) =>
  chTeaches(l) ? (chLessonProgress(l).need > 1 ? CH_SESSION_LONG : chLessonProgress(l).total) : l.kind === 'mix' ? CH_ECON.questions.lesson : l.kind === 'cut' ? CH_ECON.shortcut.questions : l.kind === 'throwback' ? CH_ECON.questions.throwback : Math.min(l.kind === 'time' ? CH_ECON.questions.time : CH_ECON.questions.lesson, chLessonIds(l).length);
export const chLessonMode = (l) => (l.kind === 'time' || CH_IMMEDIATE.includes(l.id) || (l.kind === 'words' && l.cats.every((c) => chAnswerMode(c[0], c[1]) === 'immediate')) ? 'immediate' : 'build');
// Everything a world has, in a good order, so many at a time and then all over again.
export function chEndlessItems(world, n = 30) {
  const { order } = chCurriculum(), lists = chReviewLists(order.filter((id) => chLesson(id).world === world), () => true);
  let rest = [];
  return () => {
    if (rest.length < n) rest = chDraw(lists, Infinity);
    return rest.splice(0, n);
  };
}
export function chBossItems(b) {
  const n = CH_ECON.boss[b.kind].questions;
  // whoever came by a shortcut is asked about what the shortcut asked
  return chSample(chReviewLists(b.lessons, (l) => chBypassed(l.id)), n);
}
