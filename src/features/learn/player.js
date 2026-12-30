// Plays an activity: one step at a time, with Back and Next, and the result at the end.

import { countingSteps, isQuestion, learnActivity, learnOrder } from '../../core/learn/steps.js';
import { withHeard } from '../../core/learn/heard.js';
import { learnWord } from '../../core/learn/words.js';
import { Haptics } from '../../services/haptics.js';
import { settings } from '../../services/settings.js';
import { Sounds } from '../../services/sounds.js';
import { Speech } from '../../services/speech.js';
import { escapeHtml } from '../../shared/dom.js';
import { make, rich } from './parts.js';
import { activityState, finishActivity, isDone, noteTry, reachStep, startOver } from './progress.js';
import { STEPS } from './steps.js';

const page = { body: document.getElementById('ln-body'), foot: document.getElementById('ln-foot'), bar: document.getElementById('ln-bar'), count: document.getElementById('ln-count') };
let play = null; // { id, steps, states, at }

export function progressBar(at, of) {
  page.bar.hidden = page.count.hidden = !of;
  if (!of) return;
  page.bar.firstElementChild.style.width = `${(at / of) * 100}%`;
  page.bar.setAttribute('aria-valuemax', String(of));
  page.bar.setAttribute('aria-valuenow', String(at));
  page.count.textContent = `${at} / ${of}`;
}

export function show(body, foot, focus) {
  page.body.replaceChildren(body);
  page.foot.replaceChildren(...foot);
  page.foot.hidden = !foot.length;
  window.scrollTo(0, 0);
  const to = focus || body.querySelector('h2');
  if (to) to.focus({ preventScroll: true });
}

export function startActivity(id) {
  const known = isDone(id) && settings.listening && Speech.spanish(), all = learnActivity(id).steps(), steps = known ? withHeard(id, all) : all, { at = 0, done } = activityState(id);
  play = { id, steps, states: steps.map(() => ({})), at: !done && at > 0 && at < steps.length ? at : 0 };
  if (!play.at) startOver(id);
  showStep();
}

const button = (text, cls, onClick) => { const b = make(`<button type="button" class="${cls}"></button>`); b.textContent = text; b.addEventListener('click', onClick); return b; };

function go(by) {
  play.at += by;
  if (play.at >= play.steps.length) return finish();
  showStep();
}

function showStep() {
  const { id, steps, states, at } = play, step = steps[at], state = states[at];
  Speech.stop();
  reachStep(id, at);
  progressBar(at + 1, steps.length);
  const note = make('<div class="ln-feedback" role="status" aria-live="polite" data-no-i18n></div>');
  const next = button(at === steps.length - 1 ? 'Finish' : 'Next', 'primary-button ln-next', () => go(1));
  const back = button('Previous', 'secondary-button ln-prev', () => go(-1));
  back.disabled = at === 0;
  const tell = (kind, html) => { note.className = `ln-feedback ${kind}`; note.innerHTML = html; };
  // the answer and why it is right; before: what comes first, already as HTML
  const right = (before, why) => { state.said = [before, why]; tell('is-right', `<strong>Right!</strong> ${before ? `${before}<p>${rich(why || '')}</p>` : rich(why || '')}`); };
  const tools = {
    solve(a, b) {
      state.solved = true;
      noteTry(id, at, !state.shown);
      if (b === undefined) right('', a); else right(a, b);
      next.disabled = false;
      Sounds.right();
      Haptics.success();
      next.focus({ preventScroll: true });
    },
    miss(why) {
      noteTry(id, at, false);
      tell('is-wrong', `<strong>Not quite.</strong> ${rich(why)}`);
      Sounds.wrong();
      Haptics.error();
    },
    quiet: () => tell('', ''),
    read() { steps[at] = step.read; states[at] = {}; showStep(); }, // it can't be listened to now
    chosen: (ago) => states[at - ago].picked, // in a conversation: what was answered that many turns ago
  };
  next.disabled = isQuestion(step) && !state.solved;
  const drawn = STEPS[step.type](step, state, tools);
  if (state.solved) right(...state.said);
  show(drawn, [note, back, next]);
  // a long conversation: what was said last at the top, the answers under it
  if (step.type === 'turn') drawn.querySelector('.ln-talk').lastElementChild.scrollIntoView({ block: 'start' });
}

let onRevise = () => {}, onLeave = () => {};
export const whenRevise = (fn) => (onRevise = fn);
export const whenPlayed = (fn) => (onLeave = fn);
// the one after it in the course that is still to do
const after = (id) => { const all = learnOrder(), at = all.indexOf(id); return [...all.slice(at + 1), ...all.slice(0, at)].find((x) => !isDone(x)) || null; };

function finish() {
  const { id, steps } = play, a = learnActivity(id), counted = countingSteps(steps);
  const { tries = {} } = activityState(id), right = counted.filter((s) => tries[steps.indexOf(s)] === true).length;
  finishActivity(id, right, counted.length);
  Speech.stop();
  Sounds.lesson();
  Haptics.complete();
  progressBar(steps.length, steps.length);
  const words = (a.words || []).map(learnWord).filter(Boolean), then = after(id), next = then && then !== id && learnActivity(then);
  const praise = counted.length && right === counted.length ? 'Everything right the first time. Very good!' : right * 2 >= counted.length ? 'Well done. A second round makes it stick.' : 'You got to the end, and that is what counts. Try it again tomorrow.';
  const body = make(`<section class="ln-step is-intro ln-finish"><span class="ln-picture" aria-hidden="true">🎉</span><h2 tabindex="-1">Lesson complete!</h2><p data-no-i18n>${escapeHtml(a.title)}</p>${a.focus ? `<p class="ln-focus"><span>You practised:</span> <b data-no-i18n>${rich(a.focus)}</b></p>` : ''}<p class="ln-score">${right} of ${counted.length} right the first time</p><p class="ln-praise">${praise}</p>${words.length ? `<h3>You can now revise these</h3><ul class="ln-chips" data-no-i18n>${words.map((w) => `<li><b lang="es">${escapeHtml(w.es)}</b> <span>${escapeHtml(w.en)}</span></li>`).join('')}</ul>` : ''}</section>`);
  const foot = [button('Continue to Adventure', 'primary-button ln-onward', () => onLeave('adventure', id)), button('Practise again', 'secondary-button ln-again', () => onLeave('again', id))];
  if (words.length) foot.push(button('Revise with flashcards', 'secondary-button ln-revise', () => onRevise(id)));
  if (next) { const b = button('', 'secondary-button ln-after', () => onLeave(next.id, id)); b.innerHTML = `<span>Next:</span> <span data-no-i18n>${escapeHtml(next.title)}</span>`; foot.push(b); }
  foot.push(button('Back to Learn', 'link-button ln-home', () => onLeave(null, id)));
  show(body, foot);
}
