// What Learn teaches: every word exists, every question has its answer, and the explanations are right.
import assert from 'node:assert/strict';
import test from 'node:test';
import { checkSentence, sentenceAnswers, sentenceTiles } from '../../src/core/learn/sentences.js';
import { countingSteps, isQuestion, LEARN_ACTIVITIES, LEARN_ORDER, learnActivity } from '../../src/core/learn/steps.js';
import { verbEndings, verbLesson } from '../../src/core/learn/verb-lesson.js';
import { adjectiveFor, learnWord, verbRow } from '../../src/core/learn/words.js';
import { chVerbForms } from '../../src/core/verb-forms.js';
import { adjectiveCategories, grammarCategories, nounCategories } from '../../src/core/words.js';
import { LEARN_COURSE } from '../../src/data/learn/course.js';
import { LEARN_SENTENCES } from '../../src/data/learn/sentences.js';
import { LEARN_TOPICS } from '../../src/data/learn/topics.js';
import { LEARN_WORDS } from '../../src/data/learn/words.js';

const all = LEARN_ACTIVITIES.map((a) => [a, a.steps()]);
const builds = all.flatMap(([a, steps]) => steps.filter((s) => s.type === 'build').map((s) => [a.id, s]));

test('every word that is taught is in the word lists', () => {
  all.forEach(([a, steps]) => [...(a.words || []), ...steps.filter((s) => s.type === 'word').map((s) => s.id)].forEach((id) => assert.ok(learnWord(id), `${a.id}: ${id}`)));
  LEARN_TOPICS.forEach((t) => t.words.forEach(([id, emoji, es, en]) => assert.ok(learnWord(id) && emoji && es && en, id)));
});

test('its own words are in no other list, so no card comes twice', () => {
  const others = new Set([...nounCategories.flatMap((c) => c.nouns), ...adjectiveCategories.flatMap((c) => c.adjectives), ...grammarCategories.flatMap((c) => c.words)].map((e) => e[1]));
  LEARN_WORDS.forEach(([, es]) => assert.ok(!others.has(es), es));
});

test('the course has nine sections, and everything in it exists', () => {
  assert.equal(LEARN_COURSE.length, 9);
  assert.deepEqual([...LEARN_ORDER].sort(), LEARN_ACTIVITIES.map((a) => a.id).sort());
  LEARN_COURSE.flatMap((s) => s.items).forEach((i) => assert.ok(typeof i === 'string' ? learnActivity(i) : i.soon, JSON.stringify(i)));
  assert.equal(new Set(LEARN_ACTIVITIES.map((a) => a.id)).size, LEARN_ACTIVITIES.length);
});

test('every question can be answered, and says why', () => {
  all.forEach(([a, steps]) => {
    assert.ok(countingSteps(steps).length > 2, a.id);
    steps.filter(isQuestion).forEach((s) => {
      if (s.type === 'choice') assert.ok(s.options[s.right] && s.why && new Set(s.options).size === s.options.length && Object.keys(s.not || {}).every((o) => s.options.includes(o) && o !== s.options[s.right]), `${a.id}: ${s.ask}`);
      if (s.type === 'turn') assert.ok(s.options.some((o) => o[2]) && s.options.some((o) => !o[2]) && s.options.every((o) => o[0] && o[1] && o[3]) && (s.say || s.task), `${a.id}: ${s.n}`);
    });
  });
});

test('lessons teach a word before they ask for it', () => {
  all.filter(([a]) => a.kind === 'lesson').forEach(([a, steps]) => {
    assert.ok(steps.findIndex((s) => s.type === 'word') < steps.findIndex(isQuestion), a.id);
    (a.words || []).forEach((id) => assert.ok(steps.some((s) => s.type === 'word' && s.id === id), `${a.id}: ${id} is never introduced`));
  });
});

test('sentences: the right answers count, and every wrong word is explained', () => {
  builds.forEach(([id, s]) => {
    const tiles = sentenceTiles(s);
    sentenceAnswers(s).forEach((a) => {
      assert.ok(checkSentence(s, a).right, `${id}: ${a.join(' ')}`);
      const left = tiles.slice();
      a.forEach((w) => { const at = left.indexOf(w); assert.ok(at >= 0, `${id}: no tile "${w}"`); left.splice(at, 1); });
      assert.ok(!checkSentence(s, a.slice().reverse()).right);
      assert.ok(!checkSentence(s, a.slice(1)).right || sentenceAnswers(s).some((o) => o.join() === a.slice(1).join()));
    });
    s.wrong.forEach((w) => sentenceAnswers(s)[0].forEach((_, i) => { const a = sentenceAnswers(s)[0].slice(); a[i] = w; const r = checkSentence(s, a); assert.ok(!r.right && r.note.length > 10, `${id}: ${a.join(' ')}`); }));
  });
});

test('sentences: verbs and adjectives agree with the conjugations and rules of the app', () => {
  builds.forEach(([id, s]) => {
    const words = s.es.split(' ');
    if (s.verb) assert.ok(words.includes(chVerbForms('presente', verbRow(s.verb[0]))[s.verb[1]][0]), `${id}: ${s.es}`);
    if (s.inf) assert.ok(words.includes(s.inf) && verbRow(s.inf), s.es);
    if (s.adj) assert.ok(words.includes(adjectiveFor(s.adj, s.noun, s.many)), s.es);
  });
  assert.equal(LEARN_SENTENCES.flatMap((x) => x.items).length, 12);
});

test('what is said about a wrong word', () => {
  const [first, describe] = LEARN_SENTENCES.map((x) => x.items), note = (s, text) => checkSentence(s, text.split(' ')).note;
  assert.match(note(first[0], 'quiere un café'), /“he, she or it”.*“I”.*\*quiero\*/);
  assert.match(note(first[0], 'quiero una café'), /masculine.*\*un\*/);
  assert.match(note(first[3], 'quiero como'), /infinitive.*\*comer\*/);
  assert.match(note(describe[0], 'la casa es pequeño'), /feminine.*\*pequeña\*/);
  assert.match(note(describe[2], 'quiero una fría bebida'), /another order.*after the noun/);
  assert.match(note(first[1], 'comemos'), /one word is still missing/);
});

test('a verb lesson comes from the conjugations, so another verb is only another entry', () => {
  assert.deepEqual(verbEndings('hablar', 'presente').map((p) => p.join('-')), ['habl-o', 'habl-as', 'habl-a', 'habl-amos', 'habl-áis', 'habl-an']);
  const steps = verbLesson({ inf: 'comer', tense: 'presente', emoji: '', object: ['pan', 'bread'], english: ['I eat', 'you eat', 'she eats', 'we eat', 'you all eat', 'they eat'], alike: ['beber'] });
  const tables = steps.filter((s) => s.type === 'forms').map((s) => s.rows.filter((r) => r.shown).length);
  assert.deepEqual(tables, [1, 2, 3, 5, 6]);
  assert.ok(steps.filter((s) => s.type === 'build').every((s) => checkSentence(s, s.es.split(' ')).right));
  assert.match(JSON.stringify(steps), /comemos/);
});
