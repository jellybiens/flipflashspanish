// The lists that the build and the tests depend on.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';

const files = readdirSync('src', { recursive: true }).filter((f) => /\.[jt]s$/.test(f)).map((f) => `src/${f}`);
const source = files.map((f) => readFileSync(f, 'utf8')).join('\n');

test('every name the browser tests ask for exists in the app', () => {
  const names = JSON.parse(readFileSync('tests/support/names.json', 'utf8'));
  const missing = names.filter((n) => !new RegExp(`(?:function|class|const|let|var|,)\\s+${n}\\b|[{,]\\s*(?:\\w+:\\s*)?${n}\\b[^{}=]*\\} =`).test(source));
  assert.deepEqual(missing, []);
});

test('no name is listed for the tests that no test uses', () => {
  const tests = readdirSync('tests/browser').map((f) => readFileSync(`tests/browser/${f}`, 'utf8')).join('\n');
  const names = JSON.parse(readFileSync('tests/support/names.json', 'utf8'));
  assert.deepEqual(names.filter((n) => !new RegExp(`\\b${n}\\b`).test(tests)), []);
});

test('pictures named in the app exist', () => {
  for (const [name] of source.matchAll(/assets\/[\w/.-]+\.(?:webp|png)/g)) assert.ok(readFileSync(name).length > 100, name);
});
