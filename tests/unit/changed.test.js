// Which tests a change calls for (npm run test:changed).
import assert from 'node:assert/strict';
import test from 'node:test';
import { affected } from '../support/changed.js';

const groups = { cards: ['flashcards'], words: ['words', 'answers'], lesson: ['play'], world: ['map', 'roads'] };
const files = {
  'src/data/fruit.js': "export const FRUIT = ['pera'];\nexport const NUTS = ['nuez'];",
  'src/core/eat.js': "import { FRUIT } from '../data/fruit.js';\nexport const first = () => FRUIT[0];\nexport function other() { return 1; }\nfunction fresh() { return other(); }",
  'src/features/adventure/map/go.js': "import { first } from '../../../core/eat.js';\nexport function go() { return first(); }\nexport function everywhere() { return 2; }\nwindow.addEventListener('resize', go);",
};
const reach = { 'core/eat.js#first': ['words'], 'core/eat.js#other': ['answers'], 'features/adventure/map/go.js#go': ['roads'], 'features/adventure/map/go.js#everywhere': ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'map'] };
const change = (file, from, to) => ({ file, before: files[file].replace(to, from), after: files[file] });
const pick = (...changes) => [...affected(changes, files, reach, groups).tests].filter(([, why]) => why !== 'the short round').map(([t]) => t).sort();

test('a function calls for the tests that reach it', () => assert.deepEqual(pick(change('src/core/eat.js', 'return 0;', 'return 1;')), ['answers']));
test('a table calls for the functions that use it, and only that table', () => {
  assert.deepEqual(pick(change('src/data/fruit.js', "['uva']", "['pera']")), ['words']);
  assert.deepEqual(pick(change('src/data/fruit.js', "['almendra']", "['nuez']")), []);
});
test('comments, spaces and documents call for nothing', () => {
  assert.deepEqual(pick({ file: 'src/core/eat.js', before: `// a note\n${files['src/core/eat.js'].replaceAll('\n', '\n\n')}`, after: files['src/core/eat.js'] }), []);
  assert.equal(affected([{ file: 'src/core/eat.js', before: files['src/core/eat.js'], after: files['src/core/eat.js'] }], files, reach, groups).tests.size, 0);
  assert.equal(affected([{ file: 'docs/map.md', before: 'a', after: 'b' }], files, reach, groups).tests.size, 0);
});
test('what nearly every test runs through is looked at by its own group', () => assert.deepEqual(pick(change('src/features/adventure/map/go.js', 'return 3;', 'return 2;')), ['map']));
test('a listener calls for what it sets in motion', () => assert.deepEqual(pick(change('src/features/adventure/map/go.js', "'scroll'", "'resize'")), ['roads']));
test('a changed test is played itself', () => assert.deepEqual(pick({ file: 'tests/browser/roads.js', before: 'a', after: 'b' }), ['roads']));
test('what no test reaches is said, and the short round is always played', () => {
  const { alone, tests } = affected([change('src/data/fruit.js', "['almendra']", "['nuez']")], files, reach, groups);
  assert.deepEqual(alone, ['NUTS (data/fruit.js)']);
  assert.ok(tests.has('update') && tests.has('first'));
});
