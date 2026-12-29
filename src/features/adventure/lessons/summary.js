// The summary after a session: how it went, what it brought, and where to go next.

import { CH } from '../../../core/session.js';
import { chCap } from '../../../core/text.js';
import { settings } from '../../../services/settings.js';
import { escapeHtml } from '../../../shared/dom.js';
import { tr } from '../../../shared/language/interface.js';
import { chs } from '../../../shared/language/text.js';
import { chMakeCharacter } from '../arcade/character.js';
import { chIcon } from '../../../shared/icons.js';
import { chAfterLosing } from '../learn-offer.js';
import { chLesson } from '../rules/lessons.js';
import { chCutState } from '../rules/shortcuts.js';
import { chCoins } from '../rules/wallet.js';
import { chData, chDev, chTipSeen } from '../save.js';
import { chClock, chEl, chState } from './state.js';

function chStat(label, value) {
  return `<div class="ch-stat"><span class="ch-stat-value">${value}</span><span class="ch-stat-label">${label}</span></div>`;
}
const CH_SENDOFF = {
  won: [['\u00a1V\u00e1monos!', 'Let\u2019s go!'], ['\u00a1A por m\u00e1s!', 'On to the next one!'], ['\u00a1A la aventura!', 'Off on an adventure!'], ['\u00a1All\u00e1 vamos!', 'Here we go!']],
};
// After a lost session: the same one again, on the terms the map would give (a shortcut may cost coins by now),
// or back to the map.
function chRetryButtons(meta) {
  const l = meta.lesson && chLesson(meta.lesson), price = l && l.kind === 'cut' ? chCutState(l.id).price : 0;
  return `<button type="button" class="primary-button" data-act="retry"${chCoins() < price ? ' disabled' : ''}>${escapeHtml(chs('retry'))}${price ? `<small>${chIcon('coin')} ${price}</small>` : ''}</button><button type="button" class="secondary-button" data-act="exit">${escapeHtml(chs('return'))}</button>`;
}

function chRewards(r) {
  const line = (label, value, half) => `<p class="ch-reward${half ? ' is-half' : ''}"><span>${label}</span><strong>${value}</strong></p>`;
  const rewards = [];
  if (r.xp) rewards.push(line(chs('xpEarned'), `+${r.xp}`, r.coins));
  if (r.coins) rewards.push(line(chs('coinsEarned'), `${chIcon('coin')} +${r.coins}`, r.xp));
  if (r.keys && r.keys.length) rewards.push(line(`\uD83D\uDD11 ${chs('keysEarned')}`, escapeHtml(r.keys.join(', '))));
  if (r.unlocked && r.unlocked.length) rewards.push(line(chs('newlyUnlocked'), escapeHtml(r.unlocked.slice(0, 4).join(', ') + (r.unlocked.length > 4 ? ` +${r.unlocked.length - 4}` : ''))));
  if (r.bosses && r.bosses.length) rewards.push(line(`\uD83C\uDFF0 ${chs('newEncounter')}`, r.bosses.length));
  return rewards;
}

function chSummaryNotes(meta, r, won, boss) {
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
  return notes;
}

// Of an arcade lesson: the character as they came out of it, what they got past, and what was too much.
const chHero = (won) => `<div class="ar-end${won ? '' : ' is-down'}"></div>`;
function chTale(s, tale, won) {
  const es = settings.lang === 'es' ? 1 : 0, right = !won && s.q && s.q.correctText;
  return (won || !tale.felledBy ? '' : `<p class="ch-note ar-felled">${escapeHtml(chs('felledBy', tale.felledBy[es]))}</p>`) +
    (right ? `<p class="ch-note ar-right">${escapeHtml(chs('correctAnswer'))}: <strong>${escapeHtml(chCap(right))}</strong></p>` : '') +
    (tale.beaten.length ? `<div class="ar-beaten" role="group" aria-label="${escapeHtml(chs('gotPast'))}">${tale.beaten.map((b) => `<span class="ar-past" role="img" aria-label="${escapeHtml(b.name[es])}: ${b.n}">${b.picture}<b>\u00d7${b.n}</b></span>`).join('')}</div>` : '');
}

// end: { won, timeout, boss, timed, left, elapsed, tale }. tale: of an arcade lesson
export function chShowSummary(s, meta, { won, timeout, boss, timed, left, elapsed, tale }) {
  const r = meta.result || {}, rewards = chRewards(r), notes = chSummaryNotes(meta, r, won, boss);
  const run = r.endless;
  const heading = run ? chs(run.record ? 'endlessRecord' : 'endlessOver') : boss ? (won ? chs('bossVictory') : timeout ? chs('timeUp') : chs('bossDefeat')) : won ? 'Session complete!' : timeout ? chs('timeUp') : 'Game over';
  const icon = boss ? (won ? '\uD83C\uDFC6' : timeout ? '\u231B' : '\uD83D\uDC80') : won ? '\uD83C\uDF89' : timeout ? '\u231B' : '\uD83D\uDC94';
  const stats = run ? [chStat(chs('endlessScore'), run.score), chStat(chs('endlessBest'), run.best), chStat(tr('Best streak'), s.best)] : [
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
    `<div class="ch-end-body"><div class="ch-end-head"><div class="ch-end-icon" aria-hidden="true">${tale ? chHero(won) : icon}</div>` +
    `<h2 data-no-i18n>${escapeHtml(heading === 'Session complete!' || heading === 'Game over' ? tr(heading) : heading)}</h2>` +
    `<p class="ch-where" data-no-i18n>${escapeHtml(meta.title || '')}</p>` +
    (won || timeout || run ? '' : `<p class="ch-note">${escapeHtml(tr('You ran out of lives. Your earlier progress is safe.'))}</p>`) +
    `</div><div class="ch-end-info">` +
    (tale ? `<div data-no-i18n>${chTale(s, tale, won)}</div>` : '') +
    `<div class="ch-stats${run ? ' is-run' : ''}" data-no-i18n>${stats.join('')}</div>` +
    (rewards.length ? `<div class="ch-rewards">${rewards.join('')}</div>` : '') +
    notes.map((t) => `<p class="ch-note">${escapeHtml(tr(t))}</p>`).join('') +
    (run ? '' : chAfterLosing(meta.lesson || meta.bossId || '', meta.bossId ? meta.bossId.split(':')[1] : (chLesson(meta.lesson) || {}).world, won)) +
    `</div></div><div class="ch-end-actions" data-no-i18n>` +
    (won
      ? `<button type="button" class="primary-button" data-act="exit" aria-label="${escapeHtml(`${es} ${chs('backToMap')}`)}"><span lang="es">${escapeHtml(es)}</span>${settings.lang === 'es' ? '' : `<small>${escapeHtml(en)}</small>`}</button>`
      : chRetryButtons(meta)) +
    `</div>`;
  if (tale) chEl.end.querySelector('.ar-end').append(chMakeCharacter(won ? 'cheer' : 'collapse'));
}
