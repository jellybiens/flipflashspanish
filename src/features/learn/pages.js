// The screens of Learn around the lessons: its menu with the ten worlds, and words by topic.

import { learnActivity, learnOrder, learnTopic, worldItems } from '../../core/learn/steps.js';
import { learnWord } from '../../core/learn/words.js';
import { LEARN_COURSE } from '../../data/learn/course.js';
import { el, escapeHtml } from '../../shared/dom.js';
import { moved, showSetupStep } from '../../shared/navigation.js';
import { card, make, rich } from './parts.js';
import { progressBar, show, startActivity } from './player.js';
import { activityState, doneCount, isDone, isStarted, nextActivity, topicSeen, visitTopic } from './progress.js';
import { STEPS } from './steps.js';

const KINDS = { lesson: 'Lesson', build: 'Sentences', talk: 'Conversation', topic: 'Words', verb: 'Verb' };

function mark(id) {
  if (isDone(id)) { const { right, of } = activityState(id); return `<span class="ln-mark is-done">✓ ${of ? `${right} / ${of}` : 'Done'}</span>`; }
  return isStarted(id) ? '<span class="ln-mark is-started">Started</span>' : `<span class="ln-mark">${learnActivity(id).mins} min</span>`;
}
const activityCard = (id) => { const a = learnActivity(id); return card({ go: a.kind === 'topic' ? `topic:${a.key}` : `play:${id}`, emoji: a.emoji, title: a.title, sub: a.sub, kind: KINDS[a.kind], mark: mark(id) }); };

// ---- The menu ----
// Which world the learner has reached in Adventure (app/learn-and-adventure.js knows).
let reached = () => 'w1';
export const whereInAdventure = (fn) => (reached = fn);

const opened = new Map(); // what was opened or closed by hand, until the app is closed
function worldHtml(world, i, here) {
  const items = worldItems(world), done = items.filter(isDone).length, all = items.length, mine = world.id === here;
  return `<details class="ln-world${mine ? ' is-here' : ''}" data-world="${world.id}"${opened.has(world.id) ? (opened.get(world.id) ? ' open' : '') : mine ? ' open' : ''}><summary><span class="ln-emoji" aria-hidden="true">${world.emoji}</span><span class="ln-text"><span class="ln-kicker"><span>World ${i + 1}</span>${mine ? '<b class="ln-here">You are here</b>' : ''}</span><span class="ln-title">${escapeHtml(world.title)}</span><span class="ln-sub">${escapeHtml(world.sub)}</span></span><span class="ln-mark${done === all ? ' is-done' : ''}">${done} / ${all}</span></summary><div class="ln-cards">${items.map(activityCard).join('')}</div></details>`;
}
const isIn = (world, id) => world.items.includes(id);

export function drawMenu() {
  const here = reached(), worlds = LEARN_COURSE.filter((w) => w.items.length), next = nextActivity(here), done = doneCount(), all = learnOrder().length, a = next && learnActivity(next), go = a && (a.kind === 'topic' ? `topic:${a.key}` : `play:${next}`);
  el.stepLearn.innerHTML = `<h2>Learn</h2>
    <section class="ln-today">${a
    ? `<p class="ln-today-label"><span>${isStarted(next) ? 'Carry on with' : done ? 'Up next' : 'Start here'}</span> · <span>World ${LEARN_COURSE.findIndex((w) => isIn(w, next)) + 1}</span></p><div class="ln-today-row"><span class="ln-emoji" aria-hidden="true">${a.emoji}</span><span class="ln-text"><span class="ln-title">${escapeHtml(a.title)}</span><span class="ln-sub">${rich(a.sub)}</span></span></div><button type="button" class="primary-button" data-go="${escapeHtml(go)}">${isStarted(next) ? 'Continue' : 'Start'}</button>`
    : '<p class="ln-today-label">You have done everything that is here so far!</p>'}
      <div class="ln-bar" role="progressbar" aria-label="Course progress" aria-valuemin="0" aria-valuemax="${all}" aria-valuenow="${done}"><i style="width:${(done / all) * 100}%"></i></div><p class="ln-sub">${done} of ${all} done</p></section>
    <p class="ln-why">The same ten worlds as in Adventure. Every world is open: pick what you need.</p>
    <div class="ln-worlds">${worlds.map((w) => worldHtml(w, LEARN_COURSE.indexOf(w), here)).join('')}</div>`;
  el.stepLearn.querySelectorAll('.ln-world').forEach((d) => d.querySelector('summary').addEventListener('click', () => opened.set(d.dataset.world, !d.open)));
}

// ---- Pages, one on top of the other ----
let stack = [];
const PAGES = {
  topic(key) {
    const t = learnTopic(key), seen = topicSeen(key);
    return `<h2 tabindex="-1">${escapeHtml(t.title)}</h2><p>${seen.length ? `${seen.length} of ${t.words.length} opened` : 'Tap a picture to open the word.'}</p><div class="ln-words" data-no-i18n>${t.words.map(([id, emoji], i) => `<button type="button" class="ln-wordcard${seen.includes(id) ? ' is-seen' : ''}" data-go="word:${key}:${i}"><span aria-hidden="true">${emoji}</span><b lang="es">${escapeHtml(learnWord(id).es)}</b><span class="ln-sub">${escapeHtml(learnWord(id).en)}</span></button>`).join('')}</div>`;
  },
};
const footButton = (text, cls, go) => { const b = make(`<button type="button" class="${cls}" data-go="${escapeHtml(go)}"></button>`); b.textContent = text; return b; };

function draw() {
  const [name, ...rest] = stack[stack.length - 1].split(':'), arg = rest.join(':');
  if (name === 'play') return startActivity(arg);
  progressBar(0, 0);
  if (name === 'word') {
    const [key, n] = arg.split(':'), t = learnTopic(key), at = Number(n), [id, emoji, es, en, note] = t.words[at];
    visitTopic(key, id);
    progressBar(at + 1, t.words.length);
    const body = STEPS.word({ id, emoji, ex: [es, en], note });
    body.querySelector('.ln-chip').textContent = t.title;
    const prev = footButton('Previous', 'secondary-button ln-prev', `instead:word:${key}:${at - 1}`), last = at === t.words.length - 1;
    prev.disabled = !at;
    return show(body, [prev, last ? footButton('All words', 'primary-button ln-next', 'back') : footButton('Next', 'primary-button ln-next', `instead:word:${key}:${at + 1}`)]);
  }
  if (name === 'topic') visitTopic(arg);
  const foot = name === 'topic' ? [footButton('Quick practice', 'primary-button', `play:topic:${arg}`), ...(isDone(`topic:${arg}`) ? [footButton('Revise with flashcards', 'secondary-button ln-revise', `revise:topic:${arg}`)] : [])] : [];
  show(make(`<section class="ln-step is-page">${PAGES[name](arg)}</section>`), foot);
}

let onRevise = () => {};
export const whenReviseTopic = (fn) => (onRevise = fn);

// Learn opened from Adventure: the way back to exactly where that was. Without one, to the map.
let way = null, onAdventure = () => {};
export const whenOnToAdventure = (fn) => (onAdventure = fn);
export function openLearnFrom(id, back) {
  stack = [];
  way = back;
  openLearn(`play:${id}`);
}
function backToAdventure() {
  const to = way || onAdventure;
  way = null;
  stack = [];
  to();
}
export const forgetWay = () => (way = null);

export function openLearn(to) {
  if (to === 'back') return learnBack();
  if (to.startsWith('revise:')) return onRevise(to.slice(7));
  if (to.startsWith('instead:')) stack[stack.length - 1] = to.slice(8);
  else stack.push(to);
  if (el.stepLearnPage.hidden) showSetupStep(el.stepLearnPage);
  draw();
  moved();
}

// One page back; from the first one to the menu of Learn, or to Adventure if that is where it was opened.
export function learnBack() {
  stack.pop();
  if (stack.length) draw();
  else if (way) return backToAdventure();
  else showSetupStep(el.stepLearn);
  moved();
}
export const learnDepth = () => stack.length;

// After a lesson: 'adventure', 'again', another one by its id, or home to the menu of Learn.
export function learnAfter(id, played) {
  if (id === 'adventure') return backToAdventure();
  stack = [];
  if (!id) return showSetupStep(el.stepLearn);
  if (id === 'again') return openLearn(`play:${played}`);
  openLearn(id.startsWith('topic:') ? id : `play:${id}`);
}
