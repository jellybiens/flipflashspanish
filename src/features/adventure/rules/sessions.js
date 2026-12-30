// Opening a lesson or a boss, and booking what came of it.

import { chName, chs } from '../../../shared/language/text.js';
import { CH_ECON } from '../curriculum/economy.js';
import { chHearing } from '../questions/listening.js';
import { chBossItems, chEndlessItems, chLessonMode, chLessonSession, chWordPool } from '../questions/session.js';
import { chOutfitAfter } from '../arcade/outfits.js';
import { chArcade, chBossDone, chData, chDoneSet, chItemKnown, chKnown, chSave } from '../save.js';
import { chBossIcon, chBossTitle, chNews, chSnapshot } from './bosses.js';
import { chBookEndless, chEndlessById } from './endless.js';
import {
  chCurriculum, chLesson, chLessonDone, chLessonEmoji, chLessonProgress, chLessonStatus, chTeaches, chTenseOfItem,
  chWorldById,
} from './lessons.js';
import { chCutFailed, chCutState } from './shortcuts.js';
import { chAddCoins, chCoins, chXp } from './wallet.js';

// ---- Opening a lesson ----
// Correct answers are saved as they happen, so losing a session never loses learning.
function chVerbRun(saveTo) {
  const run = { xp: {}, fresh: 0, before: null };
  run.reset = () => {
    run.xp = {};
    run.fresh = run.asked = 0;
    run.before = chSnapshot();
  };
  run.onCorrect = (item) => {
    if (/^cut:/.test(saveTo)) return void run.asked++; // a shortcut proves knowledge, but finishes no other lesson
    if (item.cat) { // a word: saved in its category; words earn coins, not tense XP
      if (chItemKnown(item)) return;
      (item.cats || [item.cat]).map((c) => chDoneSet(c[0], c[1])).forEach((list) => list.includes(item.id) || list.push(item.id));
      run.fresh++;
      return chSave();
    }
    const t = item.kind === 'sentence' ? item.tense : item.kind === 'infinitive' ? 'inf' : chTenseOfItem(item.id);
    const isNew = !chItemKnown(item);
    run.xp[t] = (run.xp[t] || 0) + (isNew ? CH_ECON.xp.firstCorrect : CH_ECON.xp.repeat);
    if (isNew) {
      run.fresh++;
      if (item.kind === 'sentence') chDoneSet('sentences', item.mix).push(item.id);
      else {
        chDoneSet('verbs', saveTo).push(item.id);
        chKnown().add(item.id);
      }
      chSave();
    }
  };
  run.bank = (bonus, tenses) => {
    if (bonus) tenses.forEach((t) => (run.xp[t] = (run.xp[t] || 0) + Math.max(1, Math.round(bonus / tenses.length))));
    let sum = 0;
    Object.keys(run.xp).forEach((t) => {
      chData.xp[t] = chXp(t) + run.xp[t];
      sum += run.xp[t];
    });
    run.xp = {};
    return sum;
  };
  return run;
}
export function chOpenLesson(id) {
  const st = chLesson(id) && chLessonStatus(id);
  if (!st || st.state === 'locked') return null;
  const l = st.l;
  const cut = l.kind === 'cut' ? chCutState(id) : null;
  if (cut && cut.price) {
    if (chCoins() < cut.price) return null;
    chAddCoins(-cut.price);
    chSave();
  }
  const run = chVerbRun(l.id);
  let was = st.progress;
  const timed = l.kind === 'time';
  const meta = {
    deck: 'verbs',
    lesson: l.id,
    mode: timed ? 'time' : 'normal',
    seconds: timed ? CH_ECON.timeAttackSeconds : 0,
    answerMode: chLessonMode(l),
    returnTo: 'map',
    tutorial: l.id === chCurriculum().order[0],
    title: `${chLessonEmoji(l)} ${chName(l)}`,
    makeSession: () => {
      run.reset();
      was = chLessonProgress(l);
      const items = chLessonSession(l);
      // a new word is asked again at the end, the other way round. By then the lesson counts, however the rest of it goes.
      return { items, pool: chWordPool(), fallback: [], hearing: chHearing(l), twice: l.kind === 'words' ? items.filter((i) => !chItemKnown(i)).map((i) => i.id) : [] };
    },
    onCorrect: run.onCorrect,
    // From the first mistake on, walking out of a shortcut is a failed try.
    onWrong: cut && !cut.revision ? () => {
      (chData.cuts[id] || (chData.cuts[id] = {})).risk = true;
      chSave();
    } : undefined,
    onLeave: cut && !cut.revision ? () => chData.cuts[id] && chData.cuts[id].risk && chCutFailed(id) : undefined,
    onFinish: (s, won, info) => {
      const result = { xp: 0, coins: 0, keys: [], unlocked: [], bosses: [], notes: [], won };
      let fresh = run.fresh;
      if (cut && !cut.revision) {
        if (won) {
          delete chData.cuts[id];
          l.covers.forEach((x) => chLessonDone(x) || (chData.skipped[x] = true));
          result.notes.push(chs('cutWon'));
        } else {
          chCutFailed(id);
          const now = chCutState(id);
          result.notes.push(now.left ? chs('cutOneLeft') : chs('cutShut', now.price));
        }
      }
      if (won) delete chData.skipped[id]; // played after all
      if (won && !l.optional) chData.last = id; // the road being walked, so the map can suggest where it goes on
      if (won) {
        const rec = chData.lessons[l.id] || (chData.lessons[l.id] = { done: false, count: 0 });
        // where roads meet, the last session is never one of words alone, however many are new
        const count = (rec.count | 0) + 1, wordsOnly = l.kind === 'mix' && was.need > 1 && ![...s.items.values()].some((i) => i.kind === 'sentence');
        rec.count = wordsOnly ? Math.min(count, was.need - 1) : count;
        rec.done = rec.done || rec.count >= was.need;
      }
      // the star: everything in it answered correctly, and a session without a mistake
      if (won && chTeaches(l) && s.wrong === 0 && chLessonProgress(l).complete && chLessonProgress(l).done >= chLessonProgress(l).total) chData.mastered[l.id] = true;
      const p = chLessonProgress(l);
      const newly = p.complete && !was.complete;
      if (newly && cut) fresh = run.asked;
      result.xp = run.bank((newly && l.kind !== 'words' ? CH_ECON.xp.lessonBonus : 0) + run.asked * (newly ? CH_ECON.xp.firstCorrect : CH_ECON.xp.repeat), l.tenses.length ? l.tenses : ['presente']);
      if (won) {
        const base = timed ? CH_ECON.coins.timeAttack : CH_ECON.coins.session;
        result.coins = Math.round(base * (was.complete ? CH_ECON.coins.replayFactor : 1)) + fresh * CH_ECON.coins.perNewCorrect;
        if (timed) result.coins += Math.floor((info.secondsLeft || 0) / 10) * CH_ECON.coins.timeBonusPer10s;
      }
      if (newly) result.coins += CH_ECON.coins.lessonBonus;
      chAddCoins(result.coins);
      if (s.best > (chData.best.verbs || 0)) chData.best.verbs = s.best;
      result.complete = p.complete;
      result.newlyComplete = newly;
      result.progress = p;
      result.mastered = p.mastered && !was.mastered;
      chNews(run.before, result);
      chSave();
      meta.result = result;
    },
  };
  return meta;
}
// An endless run: until the hearts are gone. With questions from all of its world, or with nothing but what stands in the way.
export function chOpenEndless(id) {
  const e = chEndlessById(id);
  if (!e) return null;
  const run = chVerbRun('boss'), more = e.kind === 'ask' ? chEndlessItems(e.world) : null;
  const meta = {
    deck: 'verbs',
    mode: 'endless',
    endless: id,
    world: e.world,
    returnTo: 'map',
    title: `${e.icon} ${e.title}`,
    score: 0,
    record: e.best,
    more,
    makeSession: () => {
      run.reset();
      return { items: more ? more() : [{ id: '-' }], pool: chWordPool(), fallback: [], hearing: more ? chHearing('endless', e.world) : {} };
    },
    onCorrect: (item) => {
      meta.score++;
      run.onCorrect(item);
    },
    // walking out counts as well: what one has got past stays so
    onLeave: () => meta.onFinish(),
    onFinish: () => {
      const first = !e.best, record = chBookEndless(id, meta.score);
      meta.result = { xp: run.bank(0, ['presente']), notes: [], endless: { score: meta.score, best: Math.max(e.best, meta.score), record: record && !first } };
      chSave();
    },
  };
  return meta;
}
export function chOpenBoss(b) {
  const cfg = CH_ECON.boss[b.kind];
  const run = chVerbRun('boss');
  const meta = {
    deck: 'verbs',
    mode: 'boss',
    bossId: b.id,
    seconds: cfg.seconds,
    returnTo: 'map',
    title: `${chBossIcon(b)} ${chBossTitle(b)}`,
    makeSession: () => {
      run.reset();
      return { items: chBossItems(b), pool: chWordPool(), fallback: [], hearing: chHearing('boss', b.world) };
    },
    onCorrect: run.onCorrect,
    onFinish: (s, won, info) => {
      const result = { xp: 0, coins: 0, keys: [], unlocked: [], bosses: [], notes: [], boss: true, won };
      const first = !chBossDone(b.id);
      const f = first ? 1 : CH_ECON.coins.replayFactor;
      const tenses = Object.keys(run.xp);
      result.xp = run.bank(won ? Math.round(cfg.xp * f) : 0, tenses.length ? tenses : ['presente']);
      if (won) {
        result.coins = Math.round(cfg.coins * f) + Math.floor((info.secondsLeft || 0) / 10) * CH_ECON.coins.timeBonusPer10s;
        chAddCoins(result.coins);
        chData.bosses[b.id] = { defeated: true, count: ((chData.bosses[b.id] && chData.bosses[b.id].count) || 0) + 1 };
        if (first && b.kind === 'final') result.notes.push(chs('worldComplete', chName(chWorldById(b.world).name)));
        const outfit = first && b.kind === 'final' && chArcade() && chOutfitAfter(b.world);
        if (outfit) result.notes.push(chs('newOutfit', chName(outfit)));
      }
      if (s.best > (chData.best.verbs || 0)) chData.best.verbs = s.best;
      chNews(run.before, result);
      chSave();
      meta.result = result;
    },
  };
  return meta;
}
