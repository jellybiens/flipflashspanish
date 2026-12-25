// What is said after an answer, and for how long.

import { chReminderId } from '../../../core/notes.js';
import { CH } from '../../../core/session.js';
import { chCap } from '../../../core/text.js';
import { chs } from '../../../shared/language/text.js';
import { CH_PRAISE, chHushCheer } from './hud.js';
import { chEl, chState, chTimed } from './state.js';
import { chReminderOff, chShowTip, chTipQueue } from './tips.js';

export function chFeedbackFor(res) {
  if (res.correct) {
    chEl.feedback.textContent = CH_PRAISE[Math.floor(Math.random() * CH_PRAISE.length)];
    chEl.feedback.className = 'ch-feedback is-good';
    chEl.built.classList.add('is-correct');
  } else if (res.late) {
    chEl.feedback.textContent = chs('lateDone');
    chEl.feedback.className = 'ch-feedback is-bad';
    chEl.built.classList.add('is-wrong');
  } else {
    chEl.feedback.textContent = `${chs('wrongAnswer')} ${chs('correctAnswer')}: ${chCap(res.correctText)}`;
    chEl.feedback.className = 'ch-feedback is-bad';
    chEl.built.classList.add('is-wrong');
  }
}
// What there is to learn from this answer. Against the clock nothing is explained.
// Nor after the last right answer, which leads straight to the summary, or once the learner has asked not to.
export const chNoteText = (res) => (res.q && res.q.note && !res.late && !chTimed() && chState.session.status !== 'won' && !chReminderOff(res.q.note) ? chs(res.q.note.key, ...res.q.note.args) : '');
export const chHoldMs = (res) => (res.correct ? CH.FEEDBACK_MS.correct : res.late ? 1500 : CH.FEEDBACK_MS.wrong);
// The explanation comes in a window, once the answer has been seen and cheered. The next question waits for it.
export function chShowNote(res) {
  chHushCheer();
  const card = { id: chReminderId(res.q.note), note: chNoteText(res), good: res.correct, title: res.correct ? chEl.feedback.textContent : chs('wrongAnswer'), answer: res.correct ? '' : `${chs('correctAnswer')}: ${chCap(res.correctText)}` };
  if (chEl.tip.hidden) chShowTip(card);
  else chTipQueue.push(card);
}
