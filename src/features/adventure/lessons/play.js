// Playing a session: from question to answer to the summary.

import { CH } from '../../../core/session.js';
import { chCap } from '../../../core/text.js';
import { Haptics } from '../../../services/haptics.js';
import { settings } from '../../../services/settings.js';
import { Sounds } from '../../../services/sounds.js';
import { Speech } from '../../../services/speech.js';
import { chReduced } from '../../../shared/dom.js';
import { chs } from '../../../shared/language/text.js';
import { showScreen } from '../../../shared/navigation.js';
import { chHear } from '../arcade/noises.js';
import { chScene } from '../arcade/scene.js';
import { CH_ECON } from '../curriculum/economy.js';
import { chBossById } from '../rules/bosses.js';
import { chHowFar, chLesson } from '../rules/lessons.js';
import { chOpenBoss, chOpenEndless, chOpenLesson } from '../rules/sessions.js';
import { chNoVoice } from '../questions/listening.js';
import { chConsume, chInv } from '../rules/wallet.js';
import { chData, chFirstSessionDone } from '../save.js';
import { chFight } from './endless.js';
import { chFeedbackFor, chHoldMs, chNoteText, chShowNote } from './feedback.js';
import { chCelebrate, chHushCheer, chRenderHud, chRenderItems } from './hud.js';
import { chFitNotes, chShowMarks } from './marks.js';
import { chHurryKeep, chHurryNext, chHurryRefill, chHurrySaved, chHurryStart, chHurryStop } from './hurry.js';
import { chHush, chShowHeard, chTellHeard, chToldHeard, chWhenRead } from './listen.js';
import { chBoss, chClock, chEl, chHurried, chIsArcade, chState, chTimed } from './state.js';
import { chShowSummary } from './summary.js';
import { chFitTiles, chRefuse, chRenderTiles, chSlideTiles } from './tiles.js';
import { chShutTips, chTip } from './tips.js';

let chTicked = 0;
function chTick() {
  const s = chState.session, now = Date.now();
  if (chState.hearing && chEl.tip.hidden) chState.deadline += now - chTicked; // listening costs no time
  chTicked = now;
  if (!s || s.status !== 'playing' || !chEl.tip.hidden) return;
  const left = chState.deadline - Date.now();
  chEl.timer.textContent = `\u23F1 ${chClock(left)}`;
  chEl.timer.classList.toggle('is-low', left <= 15000);
  if (left <= 0) {
    s.status = 'timeout';
    chState.locked = true;
    chFinish();
  }
}

// meta: { title, mode, seconds, returnTo, tutorial, makeSession() -> {items, pool, fallback},
//         onCorrect(item), onFinish(session, won, info), result }
export function chStart(meta) {
  clearTimeout(chState.timer);
  clearInterval(chState.tick);
  chState.token++;
  chShutTips();
  chState.meta = meta;
  meta.result = null;
  chUnpress();
  chState.ended = null;
  Sounds.prepare();
  const made = meta.makeSession();
  chState.session = CH.createSession(made.items, made.pool, { fallback: made.fallback, onCorrect: meta.onCorrect, onWrong: meta.onWrong, ...(made.hearing || {}) }, { mode: chHurried() ? 'normal' : meta.mode || 'normal', answerMode: chTimed() || chHurried() ? 'immediate' : meta.answerMode || 'build', twice: made.twice });
  chState.startedAt = Date.now();
  chEl.instruction.hidden = chData.firstDone;
  if (chTimed()) {
    chState.deadline = Date.now() + meta.seconds * 1000;
    chTicked = Date.now();
    chState.tick = setInterval(chTick, 250);
  }
  chHurryStop();
  if (chHurried()) chHurryStart(chTooSlow);
  chEl.end.hidden = true;
  chEl.play.hidden = false;
  const { world } = chLesson(meta.lesson) || meta, place = meta.endless ? `wb3:${world}` : meta.lesson, fights = !!meta.endless && !meta.more;
  chEl.screen.classList.toggle('is-arcade', chIsArcade());
  const look = chIsArcade() && chScene.look(world, place);
  chEl.screen.classList.toggle('is-evening', !!look.dark);
  chEl.question.style.borderImageSource = look ? `url("${look.sign}")` : '';
  chEl.question.style.setProperty('--hung', look ? `url("${new URL(look.hung, document.baseURI)}")` : 'none');
  chEl.play.classList.remove('is-out');
  chEl.screen.classList.toggle('is-fight', fights);
  if (chIsArcade()) chScene.start(chEl.scene, { world, lesson: place, along: chHowFar(meta.lesson), many: meta.endless ? 40 : chState.session.total, press: chPress, act: chAct, ground: chEl.ground, layer: chEl.act, pad: chEl.tiles, words: chState.session.answerMode === 'immediate', aims: chHurried() });
  else chScene.stop();
  showScreen('challenge');
  chRenderHud();
  if (fights) return void chFightOn();
  chAsk();
  if (meta.tutorial) chTip('tipAnswer');
  if (chNoVoice()) chTip('tipNoVoice', true);
  if (chState.session.answerMode === 'immediate') chTip(chHurried() ? 'tipHurry' : chState.session.mode === 'time' ? 'tipTime' : 'tipImmediate', true);
}
// The endless run without questions.
async function chFightOn() {
  const token = chState.token, here = () => token === chState.token && !!chState.session;
  [chEl.prompt, chEl.dir, chEl.built, chEl.tiles, chEl.feedback].forEach((e) => (e.textContent = ''));
  chEl.marks.hidden = chEl.badge.hidden = chEl.check.hidden = true;
  await chFight(chState.meta, here);
  if (here()) chFinish();
}
// other: only the question is another one (a skipped one); what stands in the way stays. again: this very question, to be read now.
function chAsk(other, again) {
  chHush();
  const s = chState.session, { more } = chState.meta;
  if (more && s.status === 'playing' && s.queue.length < 3) CH.addItems(s, more());
  const q = again || CH.nextQuestion(s);
  if (!q) return chFinish();
  chState.locked = false;
  chComeBack(other);
  chEl.feedback.textContent = '';
  chEl.feedback.className = 'ch-feedback';
  chEl.dir.textContent = q.label || (q.dir === 'en2es' ? 'Translate to Spanish' : 'Translate to English');
  chEl.prompt.textContent = chCap(q.prompt);
  chShowMarks(q.tags || []);
  const cls = q.cls && q.cls !== 'regular' ? q.cls : '';
  chEl.badge.hidden = !cls;
  chEl.badge.dataset.mark = cls;
  chEl.badge.textContent = cls ? '\u26A0\uFE0E ' + chs('cls_' + cls) : '';
  chEl.prompt.lang = q.dir === 'en2es' ? 'en' : 'es';
  if (q.dir === 'es2en' && !q.hear) Speech.lesson(q.prompt, true); // after the last word of the question before
  chShowHeard(q);
  chFitNotes();
  chEl.instruction.textContent = chs(q.answerMode === 'immediate' ? (s.mode === 'time' ? 'instrTime' : 'instrImmediate') : 'instrBuild');
  chEl.built.classList.remove('is-correct', 'is-wrong');
  chEl.check.hidden = q.answerMode === 'immediate';
  chEl.built.setAttribute('aria-label', chs('answerHere'));
  chEl.built.lang = q.dir === 'en2es' ? 'es' : 'en';
  chEl.tiles.lang = chEl.built.lang;
  chEl.tiles.scrollTop = 0;
  chRenderTiles();
  chFitTiles();
  if (chHurried()) chHurryNext(q);
  chRenderItems();
  if (!other && !again) chScene.next(chHardness());
  // Drop focus on a new question so a stray key press can't re-trigger the last button.
  if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
}
// The boxes are there while one reads and answers; what follows has the whole screen (chPlayOut), and with the next question they are back. Every world has that from here.
// Right after they have come nobody can tap a word: that tap was meant for the action.
const COMING_MS = 320;
function chComeBack(other) {
  const { play, question, built, tiles, items } = chEl;
  play.classList.remove('is-out');
  if (!chScene.on() || chReduced()) return;
  if (other) return void [chEl.prompt, built, tiles].forEach((e) => e.animate([{ opacity: 0 }, {}], 260));
  play.classList.add('is-coming');
  clearTimeout(chState.coming);
  chState.coming = setTimeout(() => play.classList.remove('is-coming'), COMING_MS);
  question.animate([{ opacity: 0, transform: 'translateY(-40px)' }, { transform: 'translateY(4px)', offset: 0.75 }, {}], { duration: 340, easing: 'ease-out' });
  [built, tiles, items].forEach((e) => e.animate([{ opacity: 0 }, {}], 260));
}
function chMoveOn() {
  const s = chState.session;
  clearTimeout(chState.timer);
  chState.waiting = null;
  if (s.status === 'playing') chAsk();
  else chFinish();
}
// The time of this question is up: whoever is aiming shoots.
function chTooSlow() {
  const s = chState.session;
  if (chState.locked || !s.q || s.q.answered) return;
  chSpare();
  chAfterResult({ ...CH._resolve(s, s.q, false), slow: true });
}
// A question has just been judged (whole answer in Build and Check, last tile in Immediate Feedback).
function chAfterResult(res) {
  const s = chState.session;
  chState.locked = true;
  if (res.correct && chHurried()) chHurryKeep();
  chTellHeard(res);
  chRenderTiles();
  chFeedbackFor(res);
  chRenderHud();
  if (s.status !== 'playing') chRecord();
  // one buzz for the whole result; "late" lost its heart earlier, when the wrong word was tapped
  if (res.correct) {
    Haptics.success();
    if (s.status === 'won' && !chScene.on()) Sounds.lesson(); // the last answer: only the fanfare, and it plays on into the summary
    else Sounds.correct(s.streak);
  } else if (res.late) Haptics.select();
  else {
    Haptics.warning();
    Sounds.wrong();
  }
  if (res.milestone && s.status === 'playing') chCelebrate(res.milestone); // after the last question the summary comes, and says the best streak itself
  if (s.status === 'won') chShutTips(); // nothing stands between the last answer and the summary
  const tips = s.status === 'won' ? [] : [!res.correct && !res.late ? !s.spared && 'tipLives' : s.done.size === 3 && 'tipProgress', s.streak === 3 && 'tipStreak'].filter(Boolean);
  const token = chState.token;
  clearTimeout(chState.timer);
  if (chScene.on()) return void chPlayOut(res, tips); // they come when the scene is over
  tips.forEach((id) => chTip(id));
  const go = () => token === chState.token && chState.session === s && chMoveOn(); // not if the session was left or restarted
  const read = (chNoteText(res) || (res.q.hear && !res.correct && !chTimed())) && s.status !== 'lost' && CH.FEEDBACK_MS.correct > 100; // (tests that play whole lessons turn the waiting off)
  const wait = () => {
    if (token !== chState.token || chState.session !== s) return;
    if (read) chShowNote(res);
    if (chEl.tip.hidden) go();
    else chState.waiting = go; // the next question comes when the window is closed
  };
  chState.timer = setTimeout(() => (res.correct || !res.q.hear ? chToldHeard() : Promise.resolve()).then(wait), read ? (res.milestone ? 1500 : 550) : chHoldMs(res));
}
// Where this question stands among those of the lesson, by its length: 0 the shortest, 1 the longest.
function chHardness() {
  const s = chState.session, long = (i) => `${i.es || ''}${i.en || ''}`.length, mine = s.items.get(s.q.id);
  if (!mine || s.items.size < 2) return 0.5;
  return [...s.items.values()].filter((i) => long(i) < long(mine)).length / (s.items.size - 1);
}
// The button as Continue. A press right after it has changed was meant for what it said before.
const PRESS_GUARD = 250;
function chPress() {
  const b = chEl.check;
  chUnpress();
  b.textContent = chs('goOn');
  b.hidden = b.disabled = false;
  const since = performance.now();
  return new Promise((done) => (chState.press = () => {
    if (performance.now() - since < PRESS_GUARD) return;
    chUnpress();
    b.disabled = true;
    Haptics.select();
    done();
  }));
}
// The learner's move is up in the scene: its hint stands where the button was. Enter does what a finger would (fire).
function chAct(move) {
  if (!move) return chUnpress();
  const { hint, fire } = move;
  const since = performance.now();
  chEl.check.hidden = true;
  chEl.check.parentElement.dataset.hint = chs(hint);
  chState.press = () => performance.now() - since >= PRESS_GUARD && fire();
}
function chUnpress() {
  chState.press = null;
  if (!chEl.check.parentElement.dataset.hint) return;
  delete chEl.check.parentElement.dataset.hint;
  chEl.check.hidden = !!chState.session && chState.session.answerMode === 'immediate';
  chEl.check.disabled = true;
}
// The arcade lessons: the scene shows what has been decided, and the next question comes when it is done.
async function chPlayOut(res, tips = []) {
  const s = chState.session, token = chState.token, here = () => token === chState.token && chState.session === s;
  const quick = CH.FEEDBACK_MS.correct <= 100, note = !quick && !res.cut && chNoteText(res); // quick: tests that play whole lessons; cut: the last heart went in the middle of a sentence, and as in the plain lessons nothing is explained
  const closed = () => new Promise((f) => (chEl.tip.hidden ? f() : (chState.waiting = f)));
  const explain = () => {
    if (here()) chShowNote(res);
    return closed();
  };
  const lost = s.status === 'lost';
  if (!quick && !res.late) chEl.play.classList.add('is-out');
  chEl.play.classList.toggle('is-told', !!res.q.hear);
  if (res.correct && res.q.hear && s.answerMode === 'immediate') chScene.word(0, quick); // there every word is a part of the action: here they all come at once
  await chScene.result(res, { quick, lost, note: !!note, explain: !res.correct && !res.late && !lost ? explain : null });
  if (!here()) return;
  chUnpress(); // also when the scene has broken off
  if (!chScene.on() && !quick) await new Promise((f) => setTimeout(f, chHoldMs(res))); // the scene is gone: as without one
  if (!here()) return;
  if (lost) await chScene.end(false, quick);
  if (!here()) return;
  tips.forEach((id) => chTip(id));
  if (note && (res.correct || lost)) await explain();
  else await closed();
  if (!here()) return;
  if (res.correct) await chToldHeard();
  if (!here()) return;
  if (!lost && s.status === 'won') await chScene.end(true, quick);
  if (here()) chMoveOn();
}
// Some of those who stand in the way do no harm: then a wrong answer costs no heart.
const chSpare = () => (chState.session.spared = chScene.on() && chScene.spares());
export function chPickTile(id) {
  if (chState.locked) return;
  const s = chState.session;
  chSpare();
  const res = CH.place(s, id);
  if (!res) return;
  chHushCheer();
  if ((res.placed || res.miss) && s.q.dir === 'en2es' && !s.q.hear) Speech.lesson(s.q.tiles.find((t) => t.id === id).text);
  // in the arcade lessons a wrong word is the end of it, and every right one is a part of the action
  const ended = res.miss && chScene.on() && CH.endMissed(s, id);
  if (ended) return chAfterResult(ended);
  if (res.hit && chScene.on()) chScene.word(CH.wordsLeft(s.q), CH.FEEDBACK_MS.correct <= 100);
  if (res.miss) {
    Haptics.warning();
    Sounds.wrong();
    chRenderHud();
    chEl.feedback.textContent = chs(res.out ? 'notInIt' : res.later ? 'notYet' : 'notThat');
    chEl.feedback.className = 'ch-feedback is-bad';
    const b = chEl.tiles.querySelector(`[data-id="${id}"]`);
    if (b && chTimed() && s.status === 'playing') chRefuse(id);
    else if (b) {
      b.classList.add('is-wrong');
      setTimeout(() => b.classList.remove('is-wrong'), 450);
    }
    if (s.status === 'lost') {
      chState.locked = true;
      chRecord();
      chRenderTiles();
      const token = chState.token;
      clearTimeout(chState.timer);
      if (chScene.on()) return void chPlayOut({ correct: false, cut: true, q: s.q });
      chState.timer = setTimeout(() => token === chState.token && chFinish(), 1100);
    }
    return;
  }
  if (res.complete) return chAfterResult(res.result);
  Haptics.select();
  if (chScene.on()) chHear(res.hit ? 'word-right' : 'word');
  chEl.feedback.textContent = '';
  chRenderTiles();
  chRenderHud();
}
// After taking back or moving a tile.
export function chEdited() {
  Haptics.select();
  chEl.feedback.textContent = '';
  chRenderTiles();
}
export function chUnpick(id) {
  if (chState.locked) return;
  if (!CH.unplace(chState.session, id)) return;
  if (chScene.on()) chHear('word-back');
  chEdited();
}
export function chCheck() {
  if (chState.press) return chState.press();
  if (chState.locked) return;
  chSpare();
  const res = CH.check(chState.session);
  if (res) chAfterResult(res);
}
// Shop items during a question. None of them can touch the correct answer or award mastery.
export function chUseItem(id) {
  const s = chState.session;
  if (!s || chState.locked || s.status !== 'playing' || chInv(id) < 1) return;
  let ok = false;
  if (id === 'potion') ok = CH.heal(s);
  else if (id === 'elimination') ok = CH.eliminate(s);
  else if (id === 'skip') ok = CH.skip(s);
  else if (id === 'time' && chHurried()) ok = chHurryRefill();
  else if (id === 'time' && chTimed()) {
    chState.deadline += CH_ECON.items.time.seconds * 1000;
    ok = true;
  }
  if (!ok) return;
  chConsume(id);
  Haptics.confirm();
  if (chScene.on()) chHear({ potion: 'potion', elimination: 'spell', skip: 'skip' }[id]);
  const it = CH_ECON.items[id];
  chEl.feedback.textContent = chs('used', settings.lang === 'es' ? it.es : it.en);
  chEl.feedback.className = 'ch-feedback is-good';
  if (id === 'skip') {
    chRenderHud();
    if (s.status === 'playing') chAsk(true);
    else chFinish(true);
    return;
  }
  if (id === 'elimination') chRenderTiles();
  chRenderHud();
}
// Writes down how the session ended: completion, coins, XP. At the last answer, before anything is shown of it, so that
// leaving meanwhile loses nothing. Only once for a session, however often it is asked for.
function chRecord() {
  if (chState.ended) return chState.ended;
  const s = chState.session, timed = chTimed(), now = Date.now();
  chState.ended = {
    won: s.status === 'won', timeout: s.status === 'timeout', boss: chBoss(), timed,
    left: timed ? Math.max(0, Math.round((chState.deadline - now) / 1000)) : chHurried() ? chHurrySaved() : 0,
    elapsed: Math.round((now - chState.startedAt) / 1000),
  };
  chFirstSessionDone();
  const { won, timeout, left, elapsed } = chState.ended, meta = chState.meta;
  if (meta.onFinish) meta.onFinish(s, won, { timeout, secondsLeft: left, secondsTaken: elapsed });
  return chState.ended;
}
// Shows the summary of a session that has ended.
function chFinish(skipped) {
  chHush();
  const end = chRecord(), { won, timeout, boss } = end;
  chHushCheer(true);
  chSlideTiles(null); // no word is left flying over the summary
  chShutTips();
  const s = chState.session;
  const meta = chState.meta;
  const arcade = chScene.on(), tale = arcade && chScene.tale();
  chState.locked = true;
  clearTimeout(chState.timer);
  clearInterval(chState.tick);
  chHurryStop();
  chScene.stop();
  chEl.play.hidden = true;
  chEl.end.hidden = false;
  const r = meta.result || {};
  // Out of hearts stays silent here: the last wrong answer has just buzzed.
  if (won) {
    (boss || (r.keys && r.keys.length) ? Haptics.celebrate : Haptics.complete)();
    if (skipped || arcade) Sounds.lesson(); // otherwise the last answer started it
  } else {
    if (timeout) Haptics.warning();
    if (r.endless && r.endless.record) Sounds.lesson();
    else Sounds.fail(meta.bossId && (chBossById(meta.bossId) || { kind: 'gone' }).kind);
  }
  chShowSummary(s, meta, { ...end, tale });
  chEl.end.querySelector('button:not(:disabled)').focus({ preventScroll: true });
}
// It can't be heard, or the learner can't listen now: the same question to read, for nothing.
chWhenRead((why) => {
  chAsk(true, chState.session.q);
  chEl.feedback.textContent = why;
});
export function chRetry() {
  const m = chState.meta, boss = m.bossId && chBossById(m.bossId);
  const again = m.lesson ? chOpenLesson(m.lesson) : m.endless ? chOpenEndless(m.endless) : boss ? chOpenBoss(boss) : m;
  if (again) chStart(again);
  else chExit();
}

// Where to go when a session is left: the map says so (map/screen.js).
let chAfterLesson = () => {};

export const chWhenLeft = (fn) => (chAfterLesson = fn);
export function chExit() {
  chHushCheer(true);
  chShutTips();
  clearTimeout(chState.timer);
  clearInterval(chState.tick);
  chState.token++;
  chState.locked = true;
  chScene.stop();
  chUnpress();
  if (chState.session && chState.session.status === 'playing' && chState.meta && chState.meta.onLeave) chState.meta.onLeave();
  chState.session = null;
  showScreen('setup');
  chHush();
  chAfterLesson(chState.meta && (chState.meta.lesson || chState.meta.bossId || chState.meta.endless));
}
