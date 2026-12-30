// What stands in the way in the arcade lessons: where on the road it is at home.
import assert from 'node:assert/strict';
import test from 'node:test';
import { chNextChallenge } from '../../src/features/adventure/arcade/mix.js';

const N = 6000;
const walk = (where) => {
  const count = {}, list = [];
  let recent = [];
  for (let i = 0; i < N; i++) {
    const { id, def } = chNextChallenge({ hard: (i % 10) / 9, ...where, recent });
    recent = [id, ...recent].slice(0, 3);
    list.push(id);
    count[def.key] = (count[def.key] || 0) + 1 / N;
  }
  return { list, of: (key) => count[key] || 0 };
};
const start = walk({ along: 0, place: 'village' }), middle = walk({ along: 0.5 }), end = walk({ along: 1 }), long = walk({ along: 0, many: 40 });

test('little ones near the start, the middle ones half way, the big ones and the wizards near the boss', () => {
  for (const key of ['goblin:small', 'slingers']) assert.ok(start.of(key) > 0.2 && start.of(key) > 3 * end.of(key), key);
  for (const key of ['goblin:middle', 'archer', 'wolves']) assert.ok(middle.of(key) > 1.4 * start.of(key) && middle.of(key) > 1.4 * end.of(key), key);
  for (const key of ['goblin:big', 'wizard']) assert.ok(end.of(key) > 0.2 && end.of(key) > 4 * start.of(key), key);
});
test('a rare guest still comes, and more often in a long lesson', () => {
  for (const key of ['goblin:big', 'wizard', 'archer']) {
    assert.ok(start.of(key) > 0.002, key);
  }
  for (const key of ['goblin:big', 'wizard']) assert.ok(long.of(key) > 1.6 * start.of(key), key);
  assert.ok(end.of('goblin:small') > 0.002);
});
test('no wolves and no spikes in the village, no wolves at the castle', () => {
  assert.equal(start.of('wolves') + start.of('trap'), 0);
  const castle = walk({ along: 0.2, place: 'castle' });
  assert.equal(castle.of('wolves'), 0);
  assert.ok(castle.of('trap') > 0);
});
test('never the same twice in a row', () => {
  for (const { list } of [start, middle, end, long]) assert.ok(list.every((id, i) => id !== list[i - 1]));
});
test('a longer sentence brings a bigger goblin', () => {
  const mean = (hard) => { const w = walk({ along: 0.5, hard }); return (w.of('goblin:middle') + 2 * w.of('goblin:big')) / (w.of('goblin:small') + w.of('goblin:middle') + w.of('goblin:big')); };
  assert.ok(mean(1) > mean(0) + 0.1);
});
test('the mermaid only comes where the sea is right beside the road', () => {
  const from = { mermaid: { most: 0.8, only: ['ship'] }, fish: { most: 0.5 } };
  const met = (road) => Array.from({ length: 400 }, () => chNextChallenge({ from, road, along: 0.8 }).id).includes('mermaid');
  assert.ok(met('ship') && !met('beach'));
});

test('in a Time Attack only those come who shoot or throw, in both worlds', () => {
  const met = (from, world) => new Set(Array.from({ length: 300 }, (_, i) => chNextChallenge({ from, world, aims: true, along: (i % 10) / 9 }).id));
  assert.deepEqual([...met(undefined, 'w1')].sort(), ['archer', 'slingers', 'wizard']);
  assert.ok([...met({ a: { most: 0.1 }, b: { most: 0.9, aims: true } }, 'w2')].join() === 'b');
});
