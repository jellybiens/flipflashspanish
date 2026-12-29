// What was started and finished in Learn, as saved on the device. Only this file changes it.
//   activities  { id: { started, at, tries, done, right, of } }  at: the step to go on with; right, of: the best result;
//               tries { step: right the first time? }, of this time through
//   topics      { key: { seen: [word ids] } }             being there means it was visited

import { LEARN_ACTIVITIES, learnActivity, learnOrder, learnTopic, worldItems } from '../../core/learn/steps.js';
import { LEARN_COURSE } from '../../data/learn/course.js';
import { KEYS, readSaved, writeSaved } from '../../services/storage.js';

const isObject = (x) => Boolean(x) && typeof x === 'object' && !Array.isArray(x);
const saved = readSaved(KEYS.learn);
const progress = { version: 1, ...(isObject(saved) ? saved : {}) };
['activities', 'topics'].forEach((part) => { if (!isObject(progress[part])) progress[part] = {}; });

const save = () => writeSaved(KEYS.learn, progress);
const entry = (id) => (isObject(progress.activities[id]) ? progress.activities[id] : (progress.activities[id] = {}));

export const activityState = (id) => ({ ...(isObject(progress.activities[id]) ? progress.activities[id] : {}) });

export function reachStep(id, at) {
  Object.assign(entry(id), { started: true, at });
  save();
}

// How a question went at the first try. Later tries, also after coming back to the lesson, change nothing.
export function noteTry(id, at, right) {
  const e = entry(id);
  if (!isObject(e.tries)) e.tries = {};
  if (!(at in e.tries)) e.tries[at] = right;
  save();
}
export function startOver(id) {
  delete entry(id).tries;
  save();
}

export function finishActivity(id, right, of) {
  const e = entry(id), better = !e.of || right / of >= e.right / e.of;
  Object.assign(e, { started: true, done: true, at: 0 }, better ? { right, of } : {});
  delete e.tries;
  save();
}

const seenIn = (key) => { const t = progress.topics[key]; return isObject(t) && Array.isArray(t.seen) ? t.seen : []; };
export const topicSeen = (key) => seenIn(key).slice();

export function visitTopic(key, wordId) {
  const seen = seenIn(key);
  if (wordId && !seen.includes(wordId)) seen.push(wordId);
  progress.topics[key] = { ...progress.topics[key], seen };
  save();
}

// A topic is done when all of its words were opened, or its questions were answered.
export function isDone(id) {
  const a = learnActivity(id);
  if (activityState(id).done === true) return true;
  return a.kind === 'topic' && learnTopic(a.key).words.every(([w]) => seenIn(a.key).includes(w));
}
export const isStarted = (id) => { const a = learnActivity(id); return !isDone(id) && (activityState(id).at > 0 || (a.kind === 'topic' && seenIn(a.key).length > 0)); };

// What to do next: in the world that was reached in Adventure, or else the first thing that was left out.
export function nextActivity(world) {
  const here = LEARN_COURSE.find((w) => w.id === world);
  return [...(here ? worldItems(here) : []), ...learnOrder()].find((id) => !isDone(id)) || null;
}
export const doneCount = () => learnOrder().filter(isDone).length;

// The words of everything that is finished, for revision with Flashcards.
export const learnedWords = () => LEARN_ACTIVITIES.filter((a) => a.words && isDone(a.id)).map((a) => ({ id: a.id, title: a.title, words: a.words }));
