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
