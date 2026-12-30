// Every browser test belongs to exactly one group, and GitHub runs every group: else a test could fail without anyone knowing.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';
import { GROUPS } from '../support/groups.js';

test('every browser test is in one group', () => {
  const files = readdirSync('tests/browser').filter((f) => f.endsWith('.js')).map((f) => f.slice(0, -3)).sort();
  assert.deepEqual(Object.values(GROUPS).flat().sort(), files);
});
test('GitHub runs every group', () => {
  const flow = readdirSync('.github/workflows').map((f) => readFileSync(`.github/workflows/${f}`, 'utf8')).join('\n');
  assert.deepEqual(flow.match(/group: \[([^\]]+)\]/)[1].split(',').map((s) => s.trim()).sort(), Object.keys(GROUPS).sort());
});
