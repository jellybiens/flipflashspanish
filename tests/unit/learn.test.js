// What Learn teaches: every word exists, every question has its answer, and the explanations are right.
import assert from 'node:assert/strict';
import test from 'node:test';
import { checkSentence, sentenceAnswers, sentenceTiles } from '../../src/core/learn/sentences.js';
import { useRegion } from '../../src/core/region.js';
import { countingSteps, isQuestion, LEARN_ACTIVITIES, learnOrder } from '../../src/core/learn/steps.js';
import { verbEndings, verbLesson } from '../../src/core/learn/verb-lesson.js';
import { adjectiveFor, learnWord, verbRow } from '../../src/core/learn/words.js';
import { chVerbForms } from '../../src/core/verb-forms.js';
import { adjectiveCategories, grammarCategories, nounCategories } from '../../src/core/words.js';
import { LEARN_COURSE } from '../../src/data/learn/course.js';
import { LEARN_SENTENCES } from '../../src/data/learn/sentences.js';
import { LEARN_TOPICS } from '../../src/data/learn/topics.js';
import { LEARN_WORLD_LESSONS } from '../../src/data/learn/world-lessons.js';
import { CH_WORLD_DEFS } from '../../src/features/adventure/curriculum/worlds.js';
import { CH_THEMES } from '../../src/features/adventure/map/world-themes.js';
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

test('the course has the ten worlds of Adventure, and everything in it exists, once', () => {
  assert.deepEqual(LEARN_COURSE.map((w) => w.title), CH_WORLD_DEFS.map((w) => CH_THEMES[w.theme].en));
  assert.deepEqual(LEARN_COURSE.map((w) => w.emoji), CH_WORLD_DEFS.map((w) => CH_THEMES[w.theme].emoji));
  assert.deepEqual(learnOrder().sort(), LEARN_ACTIVITIES.filter((a) => !a.latin).map((a) => a.id).sort());
  useRegion('latin');
  assert.deepEqual(learnOrder().sort(), LEARN_ACTIVITIES.map((a) => a.id).sort()); // with the lesson about *vos*
  useRegion('spain');
  LEARN_COURSE.forEach((w) => { if (w.guide) assert.ok(w.items.includes(w.guide) && w.before.length, w.id); });
});

test('Adventure offers a lesson where its world first asks for it', () => {
  LEARN_COURSE.forEach((w, i) => { const d = CH_WORLD_DEFS[i], here = [...d.intro, ...d.forks.flatMap((f) => [...f.lanes.flat(), ...f.then])]; (w.before || []).forEach((id) => assert.ok(here.includes(id), `${w.id}: ${id}`)); });
});

test('the lessons of the worlds are short, and explain every answer', () => {
  LEARN_WORLD_LESSONS.forEach((l) => {
    assert.ok(l.words.length >= 4 && l.words.length <= 8, `${l.id}: words`);
    assert.equal(l.ask.length, 6, l.id);
    assert.ok(l.explain.text.replaceAll('*', '').split(/\s+/).length <= 60, `${l.id}: ${l.explain.text.split(/\s+/).length} words`);
    assert.ok(l.goal.length === 3 && l.focus && l.explain.rows.length >= 3, l.id);
    const { spot } = l;
    assert.ok(spot.a[0].includes(spot.a[2]) && spot.b[0].includes(spot.b[2]) && spot.options.length === 3 && spot.options.slice(1).every((o) => spot.not[o]), l.id);
    l.ask.forEach((q, i) => {
      assert.ok(q.why && Object.keys(q.not).length === 2 && Object.values(q.not).every((n) => n.length > 15), `${l.id}: ${q.en}`);
      if (i < 2) assert.ok(q.hint, `${l.id}: ${q.en} has no hint`);
      if (/^\p{Ll}/u.test(q.es)) assert.ok(q.order && !/[.,¿?¡!]/.test(q.es) && Object.keys(q.not).every((w) => !q.es.split(' ').includes(w)), `${l.id}: ${q.es}`);
      else assert.ok(!(q.es in q.not) && /[.!?]$/.test(q.es), `${l.id}: ${q.es}`);
    });
  });
});

test('every question can be answered, and says why', () => {
  all.forEach(([a, steps]) => {
    assert.ok(countingSteps(steps).length > 2, a.id);
    steps.filter(isQuestion).forEach((s) => {
      if (['choice', 'spot'].includes(s.type)) assert.ok(s.options[s.right] && s.why && new Set(s.options).size === s.options.length && Object.keys(s.not || {}).every((o) => s.options.includes(o) && o !== s.options[s.right]), `${a.id}: ${s.ask}`);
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
      const back = a.slice().reverse();
      assert.ok(!checkSentence(s, back).right || sentenceAnswers(s).some((o) => o.join() === back.join()));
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
