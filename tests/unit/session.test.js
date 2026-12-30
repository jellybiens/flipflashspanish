// A session without a screen: questions, answers, hearts, and what counts as right.
import assert from 'node:assert/strict';
import test from 'node:test';
import { CH } from '../../src/core/session.js';
import { chNorm } from '../../src/core/text.js';

const items = CH.deckItems('nouns').slice(0, 6), pool = CH.deckItems('nouns');
const play = () => CH.createSession(items, pool, {}, {});

test('text is compared without accents, marks, capitals or a leading article', () => {
  assert.equal(chNorm('¿El  Niño?'), 'nino');
  assert.equal(chNorm('The dog!'), 'dog');
  assert.equal(chNorm('to go'), 'go');
});

test('a question has the right words among its tiles', () => {
  const s = play();
  for (let i = 0; i < 6 && s.status === 'playing'; i++) {
    const q = CH.nextQuestion(s);
    q.built = q.tiles.filter((t) => t.correct).map((t) => t.id);
    assert.ok(q.built.length > 0 && q.tiles.length > q.built.length, 'right words, and others beside them');
    assert.ok(q.accepted.some((a) => a.join(' ').split(' ').every((w) => q.tiles.some((t) => t.text.toLowerCase().split(' ').includes(w.toLowerCase())))), 'an accepted answer can be built');
    q.built = [];
    CH.skip(s);
  }
});

test('three mistakes end a session', () => {
  const s = play();
  assert.equal(s.lives, CH.LIVES);
  while (s.status === 'playing') {
    const q = CH.nextQuestion(s);
    CH._resolve(s, q, false);
  }
  assert.equal(s.status, 'lost');
  assert.equal(s.lives, 0);
});

test('every question right wins it', () => {
  const s = play();
  let n = 0;
  while (s.status === 'playing' && n++ < 50) CH._resolve(s, CH.nextQuestion(s), true);
  assert.equal(s.status, 'won');
  assert.equal(s.done.size, s.total);
});

test('new words come a second time, after all the others, the other way round and with another meaning if they have one', () => {
  for (let k = 0; k < 40; k++) {
    const list = [...items, ...pool.filter((i) => i.alts && i.alts.length > 1 && items.every((x) => x.id !== i.id)).slice(0, 4)], ids = list.map((i) => i.id);
    const s = CH.createSession(list, pool, {}, { twice: ids }), asked = [];
    assert.equal(s.total, list.length * 2);
    while (s.status === 'playing') {
      const q = CH.nextQuestion(s);
      asked.push(q);
      CH._resolve(s, q, true);
      if (asked.length === list.length) assert.ok(ids.every((id) => s.done.has(id)), 'each was right once by then');
    }
    assert.equal(s.status, 'won');
    assert.equal(s.done.size, s.total);
    asked.slice(0, list.length).forEach((a) => {
      const b = asked.slice(list.length).find((q) => q.id === a.id);
      assert.notEqual(a.dir, b.dir);
      if (a.item.alts && a.item.alts.length > 1 && a.way !== 'some' && b.way !== 'some') assert.notEqual(a.en.replace(/^(the|an?) /, ''), b.en.replace(/^(the|an?) /, ''));
    });
  }
});

test('a word missed the second time comes back until it is right', () => {
  const s = CH.createSession(items, pool, {}, { twice: items.map((i) => i.id) });
  for (let i = 0; i < items.length; i++) CH._resolve(s, CH.nextQuestion(s), true);
  const q = CH.nextQuestion(s);
  CH._resolve(s, q, false);
  assert.ok(s.queue.includes(q.id));
  let n = 0;
  while (s.status === 'playing' && n++ < 50) CH._resolve(s, CH.nextQuestion(s), true);
  assert.equal(s.status, 'won');
  assert.equal(s.done.size, s.total);
});

test('a wrong answer costs no heart when what stands in the way does no harm', () => {
  const s = play();
  s.spared = true;
  CH._resolve(s, CH.nextQuestion(s), false);
  assert.equal(s.lives, CH.LIVES);
  s.spared = false;
  CH._resolve(s, CH.nextQuestion(s), false);
  assert.equal(s.lives, CH.LIVES - 1);
});
