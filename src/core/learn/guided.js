// A guided lesson, from the short way it is written in data/learn/world-lessons.js to the steps that are played:
// what it is for, the words, the explanation, one change to spot, and six questions: with help, alone, and to check.

const PHASES = ['guided', 'guided', 'alone', 'alone', 'check', 'check'];

const choice = (q, phase) => ({ type: 'choice', phase, ask: q.en, options: [q.es, ...Object.keys(q.not)], right: 0, why: q.why, not: q.not, hint: q.hint, spoken: true });
const build = (q, phase) => ({ type: 'build', phase, en: q.en, es: q.es, also: q.also, wrong: Object.keys(q.not), not: q.not, order: q.order, teach: q.why, said: q.said, hint: q.hint });
// Sentences to choose from start with a capital or ¿¡; those to build are written as loose words.
const isBuild = (q) => /^\p{Ll}/u.test(q.es);

export function guidedSteps(l) {
  const { spot } = l;
  return [
    { type: 'intro', emoji: l.emoji, title: l.title, text: 'By the end you can:', list: l.goal },
    ...l.words.map(([id, emoji, es, en, note]) => ({ type: 'word', id, emoji, ex: [es, en], note })),
    { type: 'note', ...l.explain },
    { type: 'spot', phase: 'guided', a: spot.a, b: spot.b, ask: spot.ask, options: spot.options, right: 0, why: spot.why, not: spot.not },
    ...l.ask.map((q, i) => (isBuild(q) ? build : choice)(q, PHASES[i])),
  ];
}
