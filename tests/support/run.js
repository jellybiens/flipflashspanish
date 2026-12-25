// npm test                 every browser test
// npm test map roads       only these
// npm test flashcards      a group (see GROUPS) or a test, by name
// npm test map -- folder   what follows -- goes to the test, such as a folder for pictures
// RETRY=1 plays a failed test a second time, and only what fails twice counts (used on GitHub).
// Speed depends on the machine: with SPEED=warn, checks about speed are reported but don't fail the run.
import { spawnSync } from 'node:child_process';
import { readdirSync } from 'node:fs';

const GROUPS = {
  cards: ['flashcards', 'haptics', 'sounds'],
  words: ['answers', 'articles', 'meanings', 'words', 'sentences', 'prompts', 'labels', 'directions'],
  lesson: ['play', 'tiles', 'bank', 'layout', 'notes', 'reminders', 'retry', 'sessions', 'timed', 'first'],
  world: ['map', 'camera', 'glide', 'lands', 'medieval', 'roads', 'journey'],
  pwa: ['offline', 'update', 'single'],
};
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
for (const t of list) {
  const t0 = Date.now(), run = () => spawnSync('node', [`tests/browser/${t}.js`, ...extra], { encoding: 'utf8', timeout: 15 * 60e3 });
  let r = run();
  if (r.status && process.env.RETRY) { // words are drawn at random: what fails only once is told, but doesn't stop a release
    console.log(`     ${t} failed once: ${(r.stdout.split('\n').filter((l) => l.startsWith('FAIL')).join(' | ') || r.stderr).slice(0, 600)}`);
    r = run();
  }
  const lines = `${r.stdout}${r.stderr}`.split('\n'), failed = lines.filter((l) => l.startsWith('FAIL'));
  const slow = process.env.SPEED === 'warn' ? failed.filter((l) => /\bms\b|speed|smooth|frames?/i.test(l)) : [];
  const ok = r.status === 0 || (failed.length > 0 && slow.length === failed.length);
  if (!ok) bad++;
  console.log(`${ok ? (slow.length ? 'slow' : 'ok  ') : 'FAIL'} ${t.padEnd(12)} ${String(lines.filter((l) => l.startsWith('PASS')).length).padStart(4)} passed  ${Math.round((Date.now() - t0) / 1000)}s`);
  if (failed.length) console.log(failed.map((l) => `     ${l.slice(0, 400)}`).join('\n'));
  else if (!ok) console.log(lines.slice(-12).map((l) => `     ${l.slice(0, 300)}`).join('\n'));
}
console.log(bad ? `${bad} of ${list.length} failed` : `all ${list.length} passed`);
process.exitCode = bad ? 1 : 0;
