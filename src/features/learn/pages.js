// The screens of Learn around the lessons: its menu, the lists, the course, and words by topic.

import { LEARN_ACTIVITIES, LEARN_ORDER, learnActivity, learnTopic } from '../../core/learn/steps.js';
import { learnWord } from '../../core/learn/words.js';
import { LEARN_CONVERSATIONS_SOON } from '../../data/learn/conversations.js';
import { LEARN_COURSE } from '../../data/learn/course.js';
import { LEARN_VERBS_SOON } from '../../data/learn/verb-lessons.js';
import { el, escapeHtml } from '../../shared/dom.js';
import { moved, showSetupStep } from '../../shared/navigation.js';
import { card, make } from './parts.js';
import { progressBar, show, startActivity } from './player.js';
import { activityState, doneCount, isDone, isStarted, nextActivity, topicSeen, visitTopic } from './progress.js';
import { STEPS } from './steps.js';

const MODES = [
  { go: 'list:lesson', emoji: '📖', title: 'Guided lessons', sub: 'New words and grammar, step by step.' },
  { go: 'list:build', emoji: '🧱', title: 'Build a sentence', sub: 'Put words in order and see why it works.' },
  { go: 'list:talk', emoji: '💬', title: 'Everyday conversations', sub: 'Practise what to say in real situations.' },
  { go: 'list:topic', emoji: '🖼️', title: 'Discover words', sub: 'Words by topic, with pictures.' },
  { go: 'list:verb', emoji: '🔑', title: 'Verbs', sub: 'See how a verb changes, a little at a time.' },
  { go: 'course', emoji: '🗺️', title: 'The whole course', sub: 'Everything there is, and what comes next.' },
];
const INTRO = {
  lesson: 'Each lesson teaches first and asks later.', build: 'Every answer comes with the reason why.',
  talk: 'First with English beside it, then without.', topic: 'Open a word to hear it and see it in a sentence.',
  verb: 'A few forms at a time, then practice.',
};
const soon = '<span class="ln-mark is-soon">Coming soon</span>';

function mark(id) {
  if (isDone(id)) { const { right, of } = activityState(id); return `<span class="ln-mark is-done">✓ ${of ? `${right} / ${of}` : 'Done'}</span>`; }
  return isStarted(id) ? '<span class="ln-mark is-started">Started</span>' : `<span class="ln-mark">${learnActivity(id).mins} min</span>`;
}
const activityCard = (id) => { const a = learnActivity(id); return card({ go: a.kind === 'topic' ? `topic:${a.key}` : `play:${id}`, emoji: a.emoji, title: a.title, sub: a.sub, mark: mark(id) }); };
const soonCard = ([emoji, title]) => card({ emoji, title, mark: soon, off: true });

// ---- The menu ----
export function drawMenu() {
  const next = nextActivity(), done = doneCount(), a = next && learnActivity(next), go = a && (a.kind === 'topic' ? `topic:${a.key}` : `play:${next}`);
  el.stepLearn.innerHTML = `<h2>Learn</h2>
    <section class="ln-today">${a
    ? `<p class="ln-today-label">${isStarted(next) ? 'Carry on with' : done ? 'Up next' : 'Start here'}</p><div class="ln-today-row"><span class="ln-emoji" aria-hidden="true">${a.emoji}</span><span class="ln-text"><span class="ln-title">${escapeHtml(a.title)}</span><span class="ln-sub">${escapeHtml(a.sub)}</span></span></div><button type="button" class="primary-button" data-go="${escapeHtml(go)}">${isStarted(next) ? 'Continue' : 'Start'}</button>`
    : '<p class="ln-today-label">You have done everything that is here so far!</p>'}
      <div class="ln-bar" role="progressbar" aria-label="Course progress" aria-valuemin="0" aria-valuemax="${LEARN_ORDER.length}" aria-valuenow="${done}"><i style="width:${(done / LEARN_ORDER.length) * 100}%"></i></div><p class="ln-sub">${done} of ${LEARN_ORDER.length} done</p></section>
    <div class="ln-grid">${MODES.map(card).join('')}</div>`;
}

// ---- Pages, one on top of the other ----
let stack = [];
const PAGES = {
  list(kind) {
    const mode = MODES.find((m) => m.go === `list:${kind}`);
    const extra = kind === 'talk' ? LEARN_CONVERSATIONS_SOON.map(soonCard) : kind === 'verb' ? LEARN_VERBS_SOON.map((v) => card({ emoji: '🔒', title: v, sub: learnWord(`inf:${v}`).en, mark: soon, off: true })) : [];
    return `<h2 tabindex="-1">${mode.title}</h2><p>${INTRO[kind]}</p><div class="ln-cards">${LEARN_ACTIVITIES.filter((a) => a.kind === kind).map((a) => activityCard(a.id)).join('')}${extra.join('')}</div>`;
  },
  course() {
    return `<h2 tabindex="-1">The whole course</h2><p>Work through it from top to bottom, or pick what you need.</p><ol class="ln-course">${LEARN_COURSE.map((s, i) => {
      const ids = s.items.filter((x) => typeof x === 'string'), done = ids.filter(isDone).length;
      return `<li class="ln-section${ids.length ? '' : ' is-later'}"><div class="ln-section-head"><span class="ln-emoji" aria-hidden="true">${s.emoji}</span><span class="ln-text"><h3>${i + 1}. <span>${escapeHtml(s.title)}</span></h3><span class="ln-sub">${escapeHtml(s.sub)}</span></span>${ids.length ? `<span class="ln-mark${done === ids.length ? ' is-done' : ''}">${done} / ${ids.length}</span>` : soon}</div>
        <div class="ln-cards">${s.items.map((x) => (typeof x === 'string' ? activityCard(x) : `<p class="ln-soon"><span data-no-i18n>${escapeHtml(x.soon)}</span>${soon}</p>`)).join('')}</div></li>`;
    }).join('')}</ol>`;
  },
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

export function openLearn(to) {
  if (to === 'back') return learnBack();
  if (to.startsWith('revise:')) return onRevise(to.slice(7));
  if (to.startsWith('instead:')) stack[stack.length - 1] = to.slice(8);
  else stack.push(to);
  if (el.stepLearnPage.hidden) showSetupStep(el.stepLearnPage);
  draw();
  moved();
}

// One page back; from the first one to the menu of Learn.
export function learnBack() {
  stack.pop();
  if (stack.length) draw();
  else showSetupStep(el.stepLearn);
  moved();
}
export const learnDepth = () => stack.length;

// After a lesson: on to another one, or home to the menu of Learn.
export function learnAfter(id) {
  stack = [];
  if (!id) return showSetupStep(el.stepLearn);
  openLearn(id.startsWith('topic:') ? id : `play:${id}`);
}
