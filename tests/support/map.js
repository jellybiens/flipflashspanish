// npm run test:map: plays every browser test on a build that notes which functions run, and writes down which test
// reaches which code, in tests/support/reach.json. npm run test:changed picks its tests from that.
// npm run test:map roads   renews only what is known about that test.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const FILE = 'tests/support/reach.json', dir = mkdtempSync(join(tmpdir(), 'reach-'));
const all = readdirSync('tests/browser').filter((f) => f.endsWith('.js')).map((f) => f.slice(0, -3));
const asked = process.argv.slice(2), list = asked.length ? asked : all;
if (spawnSync('npx', ['vite', 'build', '--mode', 'reach', '--logLevel', 'error'], { stdio: 'inherit' }).status) process.exit(1);

const old = existsSync(FILE) ? JSON.parse(readFileSync(FILE, 'utf8')) : {}, reached = {};
Object.entries(old).forEach(([id, tests]) => tests.filter((t) => all.includes(t) && !list.includes(t)).forEach((t) => (reached[id] = reached[id] || []).push(t)));
for (const t of list) {
  const r = spawnSync('node', [`tests/browser/${t}.js`], { encoding: 'utf8', timeout: 20 * 60e3, env: { ...process.env, APP_DIR: 'dist-reach', REACH: dir } });
  const ids = existsSync(join(dir, `${t}.json`)) ? JSON.parse(readFileSync(join(dir, `${t}.json`), 'utf8')) : [];
  ids.forEach((id) => (reached[id] = reached[id] || []).push(t));
  console.log(`${t.padEnd(12)} reaches ${ids.length} functions${r.status ? '  (a check failed: this build is slower)' : ''}`);
}
rmSync(dir, { recursive: true, force: true });
const text = Object.keys(reached).sort().map((id) => `${JSON.stringify(id)}:${JSON.stringify(reached[id].sort())}`).join(',\n');
writeFileSync(FILE, `{\n${text}\n}\n`);
