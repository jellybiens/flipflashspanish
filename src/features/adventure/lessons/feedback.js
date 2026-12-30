// What is said after an answer, and for how long.

import { chReminderId } from '../../../core/notes.js';
import { CH } from '../../../core/session.js';
import { chCap } from '../../../core/text.js';
import { chs } from '../../../shared/language/text.js';
import { CH_PRAISE, chHushCheer } from './hud.js';
import { chEl, chHurried, chIsArcade, chState, chTimed } from './state.js';
import { chReminderOff, chShowTip, chTipQueue } from './tips.js';

export function chFeedbackFor(res) {
  const { hear } = res.q;
  if (res.correct) {
    chEl.feedback.textContent = CH_PRAISE[Math.floor(Math.random() * CH_PRAISE.length)] + (hear ? ` ${chCap(hear.es)}` : '');
    chEl.feedback.className = 'ch-feedback is-good';
    chEl.built.classList.add('is-correct');
  } else if (res.late) {
    chEl.feedback.textContent = chs('lateDone');
    chEl.feedback.className = 'ch-feedback is-bad';
    chEl.built.classList.add('is-wrong');
  } else {
    // in the arcade lessons a window says the rest (after the last heart the summary does)
    chEl.feedback.textContent = res.slow ? chs('tooSlow') : chIsArcade() && chState.session.status === 'playing' ? chs('wrongAnswer') : `${chs('wrongAnswer')} ${chs('correctAnswer')}: ${hear ? `${chCap(hear.es)} = ${chCap(hear.en)}` : chCap(res.correctText)}`;
    chEl.feedback.className = 'ch-feedback is-bad';
    chEl.built.classList.add('is-wrong');
  }
}
// What there is to learn from this answer. Against the clock nothing is explained.
// Nor after the last right answer, which leads straight to the summary, or once the learner has asked not to.
export const chNoteText = (res) => (res.q && res.q.note && !res.late && !chTimed() && !chHurried() && chState.session.status !== 'won' && !chReminderOff(res.q.note) ? chs(res.q.note.key, ...res.q.note.args) : '');
export const chHoldMs = (res) => (res.correct ? CH.FEEDBACK_MS.correct : res.late ? 1500 : CH.FEEDBACK_MS.wrong);
// The explanation comes in a window (in the arcade lessons after every wrong answer, also when there is no more to say than
// the right one), once the answer has been seen and cheered. The next question waits for it.
export function chShowNote(res) {
  chHushCheer();
  const note = chNoteText(res), q = res.q, own = !res.correct && q.built && q.built.map((id) => q.tiles.find((t) => t.id === id).text).join(' ');
  const card = { id: note && chReminderId(q.note), note, own: own ? `${chs('yourAnswer')}: ${chCap(own)}` : '', good: res.correct, title: res.correct ? chEl.feedback.textContent : chs(res.slow ? 'tooSlow' : 'wrongAnswer'), heard: q.hear && !res.correct ? q : null, answer: res.correct ? '' : `${chs('correctAnswer')}: ${chCap(res.correctText)}` };
  if (chEl.tip.hidden) chShowTip(card);
  else chTipQueue.push(card);
}
