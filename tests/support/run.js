// npm test                 every browser test
// npm test map roads       only these
// npm test flashcards      a group (see groups.js) or a test, by name
// npm test map -- folder   what follows -- goes to the test, such as a folder for pictures
// RETRY=1 plays a failed test a second time, and only what fails twice counts (used on GitHub).
// Speed depends on the machine: with SPEED=warn, checks about speed are reported but don't fail the run.
import { spawnSync } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { GROUPS } from './groups.js';

const args = process.argv.slice(2), cut = args.indexOf('--');
const all = readdirSync('tests/browser').filter((f) => f.endsWith('.js')).map((f) => f.slice(0, -3));
const asked = (cut < 0 ? args : args.slice(0, cut)).filter((a) => a !== '--no-build'), extra = cut < 0 ? [] : args.slice(cut + 1);
const list = asked.length ? [...new Set(asked.flatMap((a) => GROUPS[a] || [a]))] : all;
const unknown = list.filter((t) => !all.includes(t));
if (unknown.length) throw new Error(`No such test: ${unknown.join(', ')}`);

if (!args.includes('--no-build')) {
  const b = spawnSync('npx', ['vite', 'build', '--mode', 'test', '--logLevel', 'error'], { stdio: 'inherit' });
  if (b.status) process.exit(b.status);
}
let bad = 0;
// what failed, and which of it is only about speed where that doesn't count
const fails = (r) => `${r.stdout}${r.stderr}`.split('\n').filter((l) => l.startsWith('FAIL'));
const slowOnes = (list) => (process.env.SPEED === 'warn' ? list.filter((l) => /\bms\b|speed|smooth|frames?/i.test(l)) : []);
const onlySlow = (r) => fails(r).length > 0 && slowOnes(fails(r)).length === fails(r).length;
for (const t of list) {
  const t0 = Date.now(), run = () => spawnSync('node', [`tests/browser/${t}.js`, ...extra], { encoding: 'utf8', timeout: 15 * 60e3 });
  let r = run();
  if (r.status && process.env.RETRY && !onlySlow(r)) { // words are drawn at random: what fails only once is told, but doesn't stop a release
    console.log(`     ${t} failed once: ${(r.stdout.split('\n').filter((l) => l.startsWith('FAIL')).join(' | ') || r.stderr).slice(0, 600)}`);
    r = run();
  }
  const lines = `${r.stdout}${r.stderr}`.split('\n'), failed = fails(r), slow = slowOnes(failed);
  const ok = r.status === 0 || onlySlow(r);
  if (!ok) bad++;
  console.log(`${ok ? (slow.length ? 'slow' : 'ok  ') : 'FAIL'} ${t.padEnd(12)} ${String(lines.filter((l) => l.startsWith('PASS')).length).padStart(4)} passed  ${Math.round((Date.now() - t0) / 1000)}s`);
  if (failed.length) console.log(failed.map((l) => `     ${l.slice(0, 400)}`).join('\n'));
  else if (!ok) console.log(lines.slice(-12).map((l) => `     ${l.slice(0, 300)}`).join('\n'));
}
console.log(bad ? `${bad} of ${list.length} failed` : `all ${list.length} passed`);
process.exitCode = bad ? 1 : 0;
