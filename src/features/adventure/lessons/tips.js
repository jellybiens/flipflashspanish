// Tips on the way, and reminders that can be switched off.

import { chReminderId } from '../../../core/notes.js';
import { changeSetting, settings } from '../../../services/settings.js';
import { escapeHtml } from '../../../shared/dom.js';
import { chs } from '../../../shared/language/text.js';
import { chData, chTipSeen } from '../save.js';
import { chHeardCard, chHush, chWireCard } from './listen.js';
import { chEl, chIsArcade, chState, chTimed } from './state.js';

export const chReminderOff = (note) => settings.remindersOff.includes(chReminderId(note));
export function chTip(id, force) {
  const m = chState.meta;
  if (!m || (!m.tutorial && !force) || chData.tips[id]) return;
  chTipSeen(id);
  if (!chEl.tip.hidden) return void chTipQueue.push(id); // one at a time
  chShowTip(id);
}
// One window for tips and for what there is to learn from an answer; they wait for each other.
export const chTipQueue = []; // ids of tips, or { title, good, own, answer, note }
export function chShowTip(what) {
  const note = typeof what === 'object' ? what : null;
  chEl.tip.innerHTML = note
    ? `<div class="ch-tip-card is-note"><h3 class="${note.good ? 'is-good' : 'is-bad'}">${escapeHtml(note.title)}</h3>${chIsArcade() && note.own ? `<p>${escapeHtml(note.own)}</p>` : ''}${note.heard ? chHeardCard(note.heard) : note.answer ? `<p class="ch-tip-answer">${escapeHtml(note.answer)}</p>` : ''}${note.note ? `<p id="ch-tip-text">${escapeHtml(note.note)}</p>` : ''}<button type="button" class="primary-button" data-tip-close>${escapeHtml(chs('next'))}</button>${note.note ? `<button type="button" class="ch-tip-off" data-tip-off="${note.id}">${escapeHtml(chs('tipOff'))}</button>` : ''}</div>`
    : `<div class="ch-tip-card"><p id="ch-tip-text">${escapeHtml(chs(what === 'tipImmediate' && chIsArcade() ? 'tipWords' : what))}</p><button type="button" class="primary-button" data-tip-close>${escapeHtml(chs('gotIt'))}</button></div>`;
  if (note && note.heard) chWireCard(note.heard);
  chEl.tip.classList.toggle('is-note', !!note);
  chEl.tip.hidden = false;
  chState.tipSince = Date.now();
  chEl.tip.querySelector('.primary-button').focus({ preventScroll: true });
}
// Reminders that were switched off stay off, in every lesson, until they are switched on again in the settings.
// They are a setting, not progress: Developer Mode and "Clear score data" leave them alone.
export function chSetReminder(id) {
  changeSetting('remindersOff', id ? [...new Set(settings.remindersOff.concat(id))] : []);
  for (let i = chTipQueue.length - 1; i >= 0; i--) if (id && chTipQueue[i].id === id) chTipQueue.splice(i, 1);
  chShowReminders();
}
function chShowReminders() {
  document.getElementById('reminders-reset').disabled = !settings.remindersOff.length;
}
chShowReminders();
document.getElementById('reminders-reset').addEventListener('click', () => {
  chSetReminder(null);
  document.getElementById('reminders-status').textContent = 'All reminders are shown again.';
});
export function chCloseTip() {
  if (chEl.tip.hidden) return;
  if (chEl.tip.classList.contains('is-note') && Date.now() - chState.tipSince < 250) return; // a tap that was meant for the answer
  chEl.tip.hidden = true;
  chHush();
  if (chTimed()) chState.deadline += Date.now() - chState.tipSince; // reading a tip costs no time
  if (chTipQueue.length) return chShowTip(chTipQueue.shift());
  const go = chState.waiting;
  chState.waiting = null;
  if (go) go();
}
export function chShutTips() {
  chTipQueue.length = 0;
  chState.waiting = null;
  chEl.tip.hidden = true;
}
