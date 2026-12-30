// A question that is heard: its sign, what it says, and the way out for who can't listen now.

import { CH } from '../../../core/session.js';
import { makeRead } from '../../../core/listening.js';
import { chCap } from '../../../core/text.js';
import { Speech } from '../../../services/speech.js';
import { escapeHtml } from '../../../shared/dom.js';
import { chs } from '../../../shared/language/text.js';
import { listenButtons, wireListen } from '../../../shared/listen.js';
import { chBookHeard } from '../rules/listening.js';
import { chEl, chState } from './state.js';

const TELL_MS = 7000; // so long the next question waits at most for the sentence that is read out after an answer
let toRead = () => {}; // shows the question as one that is read (play.js)
export const chWhenRead = (fn) => (toRead = fn);
const quick = () => CH.FEEDBACK_MS.correct <= 100; // tests that play whole lessons
const clock = (on) => (chState.hearing = on);

export function chHush() {
  Speech.stop();
  clock(false);
}
export function chShowHeard(q) {
  const { hear } = q;
  chEl.question.classList.toggle('is-heard', !!hear);
  chEl.hear.hidden = !hear;
  chEl.hear.innerHTML = '';
  chEl.prompt.hidden = !!hear;
  if (!hear) return;
  chEl.dir.textContent = chs(hear.in === 'es' ? 'listenEs' : 'listenEn');
  chEl.built.dataset.heard = chEl.dir.textContent;
  chEl.prompt.textContent = '';
  chEl.marks.hidden = chEl.badge.hidden = true;
  chEl.hear.innerHTML = `<div class="ch-hear-row">${listenButtons()}</div><button type="button" class="ch-hear-not">${escapeHtml(chs('cantListen'))}</button>`;
  const here = () => chState.session && chState.session.q === q && !q.answered && q.hear;
  const { play } = wireListen(chEl.hear, { text: () => hear.es, began: () => clock(true), over: () => clock(false), failed: () => here() && chReadInstead(chs('readInstead')) });
  chEl.hear.querySelector('.ch-hear-not').onclick = () => here() && chReadInstead('');
  if (quick()) return;
  play('fast');
}
// It costs nothing, and in this session nothing more is asked by ear.
function chReadInstead(why) {
  const s = chState.session;
  chHush();
  s.quiet = true;
  if (makeRead(s.q, s.answerMode)) toRead(why);
}
// The answer has been judged: it is written down for the ear, shown, and read out. The next question waits for it (chToldHeard).
let told = Promise.resolve();
export const chToldHeard = () => told;
export function chTellHeard(res) {
  const { hear } = res.q;
  told = Promise.resolve();
  if (!hear) return;
  chHush();
  chBookHeard(res.q, res.correct);
  chEl.prompt.hidden = false;
  chEl.prompt.lang = 'es';
  chEl.prompt.textContent = chCap(hear.es);
  chEl.hear.hidden = true;
  chEl.question.classList.remove('is-heard');
  if (quick()) return;
  clock(true);
  const mine = (told = new Promise((done) => {
    const over = () => { if (told === mine) clock(false); done(); };
    setTimeout(over, TELL_MS);
    Speech.hear(hear.es, { end: over });
  }));
}
// For the window after a wrong answer: what was said, what it means, and the buttons to hear it again.
export const chHeardCard = (q) => `<p class="ch-tip-answer">${escapeHtml(chs('heardAs'))}: <span lang="es" data-no-i18n>${escapeHtml(chCap(q.hear.es))}</span></p><p>${escapeHtml(chs('meansThat'))}: <span lang="en" data-no-i18n>${escapeHtml(chCap(q.hear.en))}</span></p><div class="ch-hear-row" data-heard>${listenButtons()}</div>`;
export function chWireCard(q) {
  const row = chEl.tip.querySelector('[data-heard]');
  if (row) wireListen(row, { text: () => q.hear.es });
}
