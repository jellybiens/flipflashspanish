// Playing a session: from question to answer to the summary.

import { CH } from '../../../core/session.js';
import { chCap } from '../../../core/text.js';
import { Haptics } from '../../../services/haptics.js';
import { settings } from '../../../services/settings.js';
import { Sounds } from '../../../services/sounds.js';
import { escapeHtml } from '../../../shared/dom.js';
import { tr } from '../../../shared/language/interface.js';
import { chs } from '../../../shared/language/text.js';
import { showScreen } from '../../../shared/navigation.js';
import { CH_ECON } from '../curriculum/economy.js';
import { chBossById } from '../rules/bosses.js';
import { chLesson } from '../rules/lessons.js';
import { chOpenBoss, chOpenLesson } from '../rules/sessions.js';
import { chCutState } from '../rules/shortcuts.js';
import { chCoins, chConsume, chInv } from '../rules/wallet.js';
import { chData, chDev, chFirstSessionDone, chTipSeen } from '../save.js';
import { chFeedbackFor, chHoldMs, chNoteText, chShowNote } from './feedback.js';
import { chCelebrate, chHushCheer, chRenderHud, chRenderItems } from './hud.js';
import { chFitNotes, chShowMarks } from './marks.js';
import { chBoss, chClock, chEl, chState, chTimed } from './state.js';
import { chFitTiles, chRefuse, chRenderTiles, chSlideTiles } from './tiles.js';
import { chShutTips, chTip } from './tips.js';

function chTick() {
  const s = chState.session;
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
  Sounds.prepare();
  const made = meta.makeSession();
  chState.session = CH.createSession(made.items, made.pool, { fallback: made.fallback, onCorrect: meta.onCorrect, onWrong: meta.onWrong }, { mode: meta.mode || 'normal', answerMode: chTimed() ? 'immediate' : meta.answerMode || 'build' });
  chState.startedAt = Date.now();
  chEl.instruction.hidden = chData.firstDone;
  if (chTimed()) {
    chState.deadline = Date.now() + meta.seconds * 1000;
    chState.tick = setInterval(chTick, 250);
  }
  chEl.end.hidden = true;
  chEl.play.hidden = false;
  showScreen('challenge');
  chRenderHud();
  chAsk();
  if (meta.tutorial) chTip('tipAnswer');
  if (chState.session.answerMode === 'immediate') chTip(chState.session.mode === 'time' ? 'tipTime' : 'tipImmediate', true);
}
function chAsk() {
  const s = chState.session;
  const q = CH.nextQuestion(s);
  if (!q) return chFinish();
  chState.locked = false;
  chEl.feedback.textContent = '';
  chEl.feedback.className = 'ch-feedback';
  chEl.dir.textContent = q.label || (q.dir === 'en2es' ? 'Translate to Spanish' : 'Translate to English');
  chEl.prompt.textContent = chCap(q.prompt);
  chShowMarks(q.tags || []);
  const cls = q.cls && q.cls !== 'regular' ? q.cls : '';
  chEl.badge.hidden = !cls;
  chEl.badge.textContent = cls ? '\u26A0\uFE0E ' + chs('cls_' + cls) : '';
  chEl.prompt.lang = q.dir === 'en2es' ? 'en' : 'es';
  chFitNotes();
  chEl.instruction.textContent = chs(s.mode === 'time' ? 'instrTime' : q.answerMode === 'immediate' ? 'instrImmediate' : 'instrBuild');
  chEl.built.classList.remove('is-correct', 'is-wrong');
  chEl.check.hidden = q.answerMode === 'immediate';
  chEl.built.setAttribute('aria-label', chs('answerHere'));
  chEl.built.lang = q.dir === 'en2es' ? 'es' : 'en';
  chEl.tiles.lang = chEl.built.lang;
  chEl.tiles.scrollTop = 0;
  chRenderTiles();
  chFitTiles();
  chRenderItems();
  // Drop focus on a new question so a stray key press can't re-trigger the last button.
  if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
}
function chMoveOn() {
  const s = chState.session;
  clearTimeout(chState.timer);
  chState.waiting = null;
  if (s.status === 'playing') chAsk();
  else chFinish();
}
// A question has just been judged (whole answer in Build and Check, last tile in Immediate Feedback).
function chAfterResult(res) {
  const s = chState.session;
  chState.locked = true;
  chRenderTiles();
  chFeedbackFor(res);
  chRenderHud();
  // one buzz for the whole result; "late" lost its heart earlier, when the wrong word was tapped
  if (res.correct) {
    Haptics.success();
    if (s.status === 'won') Sounds.lesson(); // the last answer: only the fanfare, and it plays on into the summary
    else Sounds.correct(s.streak);
  } else if (res.late) Haptics.select();
  else {
    Haptics.warning();
    Sounds.wrong();
  }
  if (res.milestone && s.status === 'playing') chCelebrate(res.milestone); // after the last question the summary comes, and says the best streak itself
  if (s.status === 'won') chShutTips(); // nothing stands between the last answer and the summary
  else if (!res.correct && !res.late) chTip('tipLives');
  else if (s.done.size === 3) chTip('tipProgress');
  if (s.streak === 3 && s.status !== 'won') chTip('tipStreak');
  const token = chState.token;
  clearTimeout(chState.timer);
  const go = () => token === chState.token && chState.session === s && chMoveOn(); // not if the session was left or restarted
  const read = chNoteText(res) && CH.FEEDBACK_MS.correct > 100; // (tests that play whole lessons turn the waiting off)
  const wait = () => {
    if (token !== chState.token || chState.session !== s) return;
    if (read) chShowNote(res);
    if (chEl.tip.hidden) go();
    else chState.waiting = go; // the next question comes when the window is closed
  };
  chState.timer = setTimeout(wait, read ? (res.milestone ? 1500 : 550) : chHoldMs(res));
}
export function chPickTile(id) {
  if (chState.locked) return;
  const s = chState.session;
  const res = CH.place(s, id);
  if (!res) return;
  chHushCheer();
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
      chRenderTiles();
      const token = chState.token;
      clearTimeout(chState.timer);
      chState.timer = setTimeout(() => token === chState.token && chFinish(), 1100);
    }
    return;
  }
  if (res.complete) return chAfterResult(res.result);
  Haptics.select();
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
  if (CH.unplace(chState.session, id)) chEdited();
}
export function chCheck() {
  if (chState.locked) return;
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
  else if (id === 'time' && chTimed()) {
    chState.deadline += CH_ECON.items.time.seconds * 1000;
    ok = true;
  }
  if (!ok) return;
  chConsume(id);
  Haptics.confirm();
  const it = CH_ECON.items[id];
  chEl.feedback.textContent = chs('used', settings.lang === 'es' ? it.es : it.en);
  chEl.feedback.className = 'ch-feedback is-good';
  if (id === 'skip') {
    chRenderHud();
    if (s.status === 'playing') chAsk();
    else chFinish(true);
    return;
  }
  if (id === 'elimination') chRenderTiles();
  chRenderHud();
}
function chStat(label, value) {
  return `<div class="ch-stat"><span class="ch-stat-value">${value}</span><span class="ch-stat-label">${label}</span></div>`;
}
const CH_SENDOFF = {
  won: [['\u00a1V\u00e1monos!', 'Let\u2019s go!'], ['\u00a1A por m\u00e1s!', 'On to the next one!'], ['\u00a1A la aventura!', 'Off on an adventure!'], ['\u00a1All\u00e1 vamos!', 'Here we go!']],
};
function chFinish(skipped) {
  chHushCheer(true);
  chSlideTiles(null); // no word is left flying over the summary
  chFirstSessionDone();
  chShutTips();
  const s = chState.session;
  const meta = chState.meta;
  chState.locked = true;
  clearTimeout(chState.timer);
  clearInterval(chState.tick);
  chEl.play.hidden = true;
  chEl.end.hidden = false;
  const boss = chBoss();
  const won = s.status === 'won';
  const timeout = s.status === 'timeout';
  const elapsed = Math.round((Date.now() - chState.startedAt) / 1000);
  const timed = chTimed();
  const left = timed ? Math.max(0, Math.round((chState.deadline - Date.now()) / 1000)) : 0;
  if (meta.onFinish) meta.onFinish(s, won, { timeout, secondsLeft: left, secondsTaken: elapsed }); // saves progress before the summary reads it
  const r = meta.result || {};
  // Out of hearts stays silent here: the last wrong answer has just buzzed.
  if (won) {
    (boss || (r.keys && r.keys.length) ? Haptics.celebrate : Haptics.complete)();
    if (skipped) Sounds.lesson(); // otherwise the last answer started it
  } else {
    if (timeout) Haptics.warning();
    Sounds.fail(meta.bossId && (chBossById(meta.bossId) || { kind: 'gone' }).kind);
  }
  const line = (label, value, half) => `<p class="ch-reward${half ? ' is-half' : ''}"><span>${label}</span><strong>${value}</strong></p>`;
  const rewards = [];
  if (r.xp) rewards.push(line(chs('xpEarned'), `+${r.xp}`, r.coins));
  if (r.coins) rewards.push(line(chs('coinsEarned'), `\uD83E\uDE99 +${r.coins}`, r.xp));
  if (r.keys && r.keys.length) rewards.push(line(`\uD83D\uDD11 ${chs('keysEarned')}`, escapeHtml(r.keys.join(', '))));
  if (r.unlocked && r.unlocked.length) rewards.push(line(chs('newlyUnlocked'), escapeHtml(r.unlocked.slice(0, 4).join(', ') + (r.unlocked.length > 4 ? ` +${r.unlocked.length - 4}` : ''))));
  if (r.bosses && r.bosses.length) rewards.push(line(`\uD83C\uDFF0 ${chs('newEncounter')}`, r.bosses.length));
  const notes = chDev() ? [chs('devNote')] : [];
  if (!boss && r.progress) {
    if (r.newlyComplete) notes.push(chs('groupComplete'));
    else if (won && !r.complete) notes.push(chs('groupProgress', r.progress.sessions, r.progress.need));
    if (r.mastered) notes.push(chs('mastered'));
  }
  (r.notes || []).forEach((n) => notes.push(n));
  if (meta.tutorial && won && !chData.tips.tipGroups) {
    chTipSeen('tipGroups');
    notes.push(chs('tipGroups'));
  }
  const heading = boss ? (won ? chs('bossVictory') : timeout ? chs('timeUp') : chs('bossDefeat')) : won ? 'Session complete!' : timeout ? chs('timeUp') : 'Game over';
  const icon = boss ? (won ? '\uD83C\uDFC6' : timeout ? '\u231B' : '\uD83D\uDC80') : won ? '\uD83C\uDF89' : timeout ? '\u231B' : '\uD83D\uDC94';
  const stats = [
    chStat(chs('statRight'), `${s.done.size}/${s.total}`),
    chStat(chs('statWrong'), s.wrong),
    chStat(tr('Best streak'), s.best),
    timed ? chStat(won ? chs('timeLeft') : chs('timeTaken'), chClock((won ? left : elapsed) * 1000)) : chStat(chs('statHearts'), `${s.lives}/${CH.LIVES}`),
  ];
  // Won: one way on, back to the map: a Spanish send-off, a different one each time. Lost: Retry and Return.
  const lines = CH_SENDOFF.won;
  const at = (chState.sendoff = (chState.sendoff === undefined ? Math.floor(Math.random() * 12) : chState.sendoff + 1) % 12) % lines.length;
  const [es, en] = lines[at];
  chEl.end.innerHTML =
    `<div class="ch-end-body"><div class="ch-end-head"><div class="ch-end-icon" aria-hidden="true">${icon}</div>` +
    `<h2 data-no-i18n>${escapeHtml(heading === 'Session complete!' || heading === 'Game over' ? tr(heading) : heading)}</h2>` +
    `<p class="ch-where" data-no-i18n>${escapeHtml(meta.title || '')}</p>` +
    (won || timeout ? '' : `<p class="ch-note">${escapeHtml(tr('You ran out of lives. Your earlier progress is safe.'))}</p>`) +
    `</div><div class="ch-end-info"><div class="ch-stats" data-no-i18n>${stats.join('')}</div>` +
    (rewards.length ? `<div class="ch-rewards">${rewards.join('')}</div>` : '') +
    notes.map((t) => `<p class="ch-note">${escapeHtml(tr(t))}</p>`).join('') +
    `</div></div><div class="ch-end-actions" data-no-i18n>` +
    (won
      ? `<button type="button" class="primary-button" data-act="exit" aria-label="${escapeHtml(`${es} ${chs('backToMap')}`)}"><span lang="es">${escapeHtml(es)}</span>${settings.lang === 'es' ? '' : `<small>${escapeHtml(en)}</small>`}</button>`
      : chRetryButtons(meta)) +
    `</div>`;
  chEl.end.querySelector('button:not(:disabled)').focus({ preventScroll: true });
}
// After a lost session: the same one again, on the terms the map would give (a shortcut may cost coins by now),
// or back to the map.
function chRetryButtons(meta) {
  const l = meta.lesson && chLesson(meta.lesson), price = l && l.kind === 'cut' ? chCutState(l.id).price : 0;
  return `<button type="button" class="primary-button" data-act="retry"${chCoins() < price ? ' disabled' : ''}>${escapeHtml(chs('retry'))}${price ? `<small>\uD83E\uDE99 ${price}</small>` : ''}</button><button type="button" class="secondary-button" data-act="exit">${escapeHtml(chs('return'))}</button>`;
}
export function chRetry() {
  const m = chState.meta, boss = m.bossId && chBossById(m.bossId);
  const again = m.lesson ? chOpenLesson(m.lesson) : boss ? chOpenBoss(boss) : m;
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
  if (chState.session && chState.session.status === 'playing' && chState.meta && chState.meta.onLeave) chState.meta.onLeave();
  chState.session = null;
  showScreen('setup');
  chAfterLesson(chState.meta && (chState.meta.lesson || chState.meta.bossId));
}
