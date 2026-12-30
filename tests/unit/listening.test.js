// Questions that are heard: what sounds the same, what counts, and what the ear has learned.
import assert from 'node:assert/strict';
import test from 'node:test';
import { earRecord, earState, makeHeard, makeRead, soundOf, wordsSaid } from '../../src/core/listening.js';
import { CH } from '../../src/core/session.js';

const same = (a, b, latin) => soundOf(a, latin) === soundOf(b, latin);
const q = (o) => ({ id: 'x', dir: 'en2es', correctText: 'Tú vas a casa', prompt: 'You go home', accepted: [['Tú', 'vas', 'a', 'casa'], ['vas', 'a', 'casa']], tiles: ['Tú', 'vas', 'a', 'casa', 'bas', 'caza', 'ha', 'perro'].map((text, i) => ({ id: i, text, correct: i < 4 })), built: [], asides: ['yo'], note: 'n', answerMode: 'immediate', ...o });

test('words that sound the same have the same sound, by where they are said', () => {
  for (const [a, b] of [['vaca', 'baca'], ['hola', 'ola'], ['valla', 'vaya'], ['tú', 'tu'], ['él', 'el'], ['qué', 'que'], ['hierba', 'ierba'], ['¿Dónde?', 'donde']]) assert.ok(same(a, b, false) && same(a, b, true), `${a} ${b}`);
  for (const [a, b] of [['casa', 'caza'], ['cocer', 'coser'], ['sierra', 'cierra']]) assert.ok(!same(a, b, false) && same(a, b, true), `${a} ${b}`);
  for (const [a, b] of [['hablo', 'habló'], ['pero', 'perro'], ['cama', 'gama'], ['esta', 'está'], ['ano', 'año'], ['chico', 'cico'], ['guerra', 'jerra']]) assert.ok(!same(a, b, true), `${a} ${b}`);
  assert.equal(wordsSaid('¿Dónde está el baño?'), 4);
});

test('heard in Spanish: what was said counts, and nothing that sounds like it is a wrong tile', () => {
  const x = q();
  assert.ok(makeHeard(x, true));
  assert.deepEqual(x.tiles.map((t) => t.text), ['Tú', 'vas', 'a', 'casa', 'perro']);
  assert.deepEqual(x.accepted, [['Tú', 'vas', 'a', 'casa']]);
  assert.equal(x.answerMode, 'build');
  const spain = q();
  makeHeard(spain, false);
  assert.ok(spain.tiles.some((t) => t.text === 'caza'));
});

test('two words of the answer that sound alike may change places', () => {
  const x = q({ correctText: 'Tú y tu perro', accepted: [['Tú', 'y', 'tu', 'perro']], tiles: ['Tú', 'y', 'tu', 'perro', 'gato'].map((text, i) => ({ id: i, text, correct: i < 4 })) });
  assert.ok(makeHeard(x, true));
  assert.deepEqual(x.accepted.map((a) => a.join(' ')), ['Tú y tu perro', 'tu y Tú perro']);
});

test('it can be read instead, with everything it was', () => {
  const x = q(), was = q();
  makeHeard(x, true);
  x.built = [1];
  assert.ok(makeRead(x, 'immediate'));
  assert.deepEqual([x.accepted, x.tiles, x.answerMode, x.built, x.note], [was.accepted, was.tiles, 'immediate', [], 'n']);
  assert.ok(!makeRead(x, 'immediate'));
});

test('a question that no voice can ask stays one to read', () => {
  for (const correctText of ['yo ___ casa', 'el / la casa', 'vas']) { const x = q({ correctText }); assert.equal(makeHeard(x, true), false); assert.equal(x.tiles.length, 8); }
});

test('the ear learns over days, and forgets what went wrong last', () => {
  let r;
  assert.equal(earState(r), 'unseen');
  r = earRecord(r, true, 1); assert.equal(earState(r), 'learning');
  r = earRecord(r, true, 1); r = earRecord(r, true, 1); assert.equal(earState(r), 'familiar', 'one day is not enough');
  r = earRecord(r, true, 2); assert.equal(earState(r), 'familiar');
  r = earRecord(r, true, 3); assert.equal(earState(r), 'mastered');
  assert.equal(earState(earRecord(r, false, 3)), 'learning');
});

test('in a session the hook decides, and the answer is judged as a whole', () => {
  const items = CH.deckItems('nouns').slice(0, 8);
  const s = CH.createSession(items, CH.deckItems('nouns'), { hear: () => 'en2es', heard: (x) => makeHeard(x, false) }, { answerMode: 'immediate' });
  let heard = 0;
  while (s.status === 'playing') {
    const x = CH.nextQuestion(s);
    if (x.hear) {
      heard++;
      assert.equal(x.answerMode, 'build');
      const used = [];
      x.accepted[0].forEach((w) => { const t = x.tiles.find((y) => y.text === w && !used.includes(y.id)); used.push(t.id); CH.place(s, t.id); });
      assert.ok(!x.answered, 'nothing before Check');
      assert.ok(CH.check(s).correct);
    } else CH._resolve(s, x, true);
  }
  assert.ok(heard > 3, heard);
  assert.equal(s.lives, CH.LIVES);
});
