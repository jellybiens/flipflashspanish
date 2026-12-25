// npm run release: builds the site and puts the result at the top of the repository, from where GitHub Pages serves it
// as long as its source is "Deploy from a branch". Also makes the single-page edition.
// npm run release -- --check only looks whether what is there matches the source.
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, readFileSync, readdirSync, rmSync } from 'node:fs';

const run = (...a) => { if (spawnSync('npx', a, { stdio: 'inherit' }).status) process.exit(1); };
run('vite', 'build', '--logLevel', 'warn');
const list = (dir) => ['index.html', 'sw.js', ...(existsSync(`${dir}/app`) ? readdirSync(`${dir}/app`).sort().map((f) => `app/${f}`) : [])];
if (process.argv.includes('--check')) {
  const same = String(list('dist')) === String(list('.')) && list('dist').every((f) => readFileSync(`dist/${f}`).equals(readFileSync(f)));
  console.log(same ? 'the published files match the source' : 'the published files are not from this source: npm run release');
  process.exit(same ? 0 : 1);
}
rmSync('app', { recursive: true, force: true });
list('dist').forEach((f) => cpSync(`dist/${f}`, f));
if (spawnSync('node', ['tools/single-file.js'], { stdio: 'inherit' }).status) process.exit(1);
console.log(`ready to commit: ${list('.').join(', ')}`);
