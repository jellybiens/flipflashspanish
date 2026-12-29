// From the course as it is written (data/learn) to the steps that are played.

import { LEARN_CONVERSATIONS } from '../../data/learn/conversations.js';
import { LEARN_COURSE } from '../../data/learn/course.js';
import { LEARN_LESSONS } from '../../data/learn/lessons.js';
import { LEARN_SENTENCES } from '../../data/learn/sentences.js';
import { LEARN_TOPICS } from '../../data/learn/topics.js';
import { LEARN_VERBS } from '../../data/learn/verb-lessons.js';
import { LEARN_WORLD_LESSONS } from '../../data/learn/world-lessons.js';
import { isLatin } from '../region.js';
import { chShuffle } from '../text.js';
import { guidedSteps } from './guided.js';
import { verbLesson } from './verb-lesson.js';
import { learnWord } from './words.js';

function conversationSteps(c) {
  const rounds = c.rounds || [{ help: true, turns: c.turns }, { help: false, turns: c.turns }];
  const scene = c.scene || c.turns.flatMap((t) => [['them', ...t.say], ['you', ...t.options.find((o) => o[2]).slice(0, 2)]]);
  const turns = rounds.flatMap((round, r) => round.turns.map((turn, n) => ({ type: 'turn', phase: round.help ? 'guided' : 'check', them: c.them, help: round.help, round: r, n, before: round.turns.slice(0, n), ...turn })));
  const second = turns.findIndex((t) => t.round === 1);
  return [
    { type: 'intro', emoji: c.emoji, title: c.title, text: c.intro },
    { type: 'scene', title: 'Read along', them: c.them, lines: scene },
    { type: 'note', ...c.useful },
    ...c.quiz.map((q) => ({ type: 'choice', phase: 'guided', ...q })),
    { type: 'intro', emoji: '🗣️', title: 'Your turn', text: 'Choose what you say. The English is still there to help you. Sometimes more than one answer is fine.' },
    ...turns.slice(0, second),
    { type: 'intro', emoji: '💪', title: 'Now without the English', text: `${c.again} If you get stuck, tap “Show English”.` },
    ...turns.slice(second),
  ];
}

const sentenceSteps = (set) => [{ type: 'intro', emoji: set.emoji, title: set.title, text: set.intro }, ...set.items.map((s) => ({ type: 'build', phase: 'practice', ...s }))];

// A few questions about the words of a topic: which word belongs to this picture?
function topicSteps(topic) {
  const words = topic.words.map(([id, emoji]) => ({ emoji, ...learnWord(id) })).filter((w) => w.id);
  return chShuffle(words).slice(0, 5).map((w) => {
    const others = chShuffle(words.filter((o) => o.id !== w.id)).slice(0, 2);
    return { type: 'choice', phase: 'check', emoji: w.emoji, ask: `How do you say “${w.en.split(' / ')[0]}”?`, options: [w.es, ...others.map((o) => o.es)], right: 0, why: `*${w.es}* is “${w.en}”.`, not: Object.fromEntries(others.map((o) => [o.es, `*${o.es}* is “${o.en}”.`])) };
  });
}

// Everything that can be played: { id, kind, title, sub, emoji, mins, words, steps() }
export const LEARN_ACTIVITIES = [
  ...LEARN_LESSONS.map((l) => ({ ...l, kind: 'lesson', steps: () => l.steps })),
  ...LEARN_WORLD_LESSONS.map((l) => ({ ...l, kind: 'lesson', mins: 5, words: l.words.map((w) => w[0]), steps: () => guidedSteps(l) })),
  ...LEARN_SENTENCES.map((s) => ({ ...s, kind: 'build', steps: () => sentenceSteps(s) })),
  ...LEARN_CONVERSATIONS.map((c) => ({ ...c, kind: 'talk', steps: () => conversationSteps(c) })),
  ...LEARN_VERBS.map((v) => ({ ...v, kind: 'verb', words: [`inf:${v.inf}`], steps: () => verbLesson(v) })),
  ...LEARN_TOPICS.map((t) => ({ id: `topic:${t.key}`, key: t.key, kind: 'topic', emoji: t.emoji, title: t.title, sub: `${t.words.length} words with pictures and examples.`, mins: 3, words: t.words.map((w) => w[0]), steps: () => topicSteps(t) })),
];
export const learnActivity = (id) => LEARN_ACTIVITIES.find((a) => a.id === id);
export const learnTopic = (key) => LEARN_TOPICS.find((t) => t.key === key);
// what there is to do, in the order of the course
export const worldItems = (world) => world.items.filter((id) => isLatin() || !('latin' in learnActivity(id))); // *vos* is only for Latin America
export const learnOrder = () => LEARN_COURSE.flatMap(worldItems);

export const isQuestion = (step) => ['choice', 'build', 'turn', 'spot'].includes(step.type);
// The questions that count for the result: those of the check, or all of them when that is only two.
export function countingSteps(steps) {
  const check = steps.filter((s) => isQuestion(s) && s.phase === 'check');
  return check.length > 2 ? check : steps.filter(isQuestion);
}
