// The names under which things are saved on people's phones.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const here = import.meta.dirname, P = 'spanish-flashcards:';

test('the names under which things are saved never change', () => {
  const text = readFileSync(`${here}/../../src/services/storage.js`, 'utf8');
  assert.deepEqual([...text.matchAll(/'(spanish-flashcards:[\w-]+)'/g)].map((m) => m[1]), ['words', 'progress', 'menu', 'settings', 'verb-cache', 'developer-mode', 'challenge', 'challenge-backup-v2', 'challenge-backup-v4', 'challenge-backup-v5'].map((n) => P + n));
  assert.match(readFileSync(`${here}/../../src/index.html`, 'utf8'), /localStorage\.getItem\('spanish-flashcards:settings'\)/);
});
