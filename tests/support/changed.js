// npm run test:changed            the tests for what changed since the last commit
// npm run test:changed origin/main   ... since another one
// npm run test:changed -- --list  only says which tests, and why
//
// A changed function calls for the tests that reach it (tests/support/reach.json). A changed table calls for the
// functions that use it. A comment or a space calls for nothing. Three things are always played when the app changed:
// the unit tests, and a short round through the app and its updates. The full set still runs on GitHub after a push.
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { Parser, tokenizer } from 'acorn';
import { GROUPS } from './groups.js';

const ROUND = ['first', 'flashcards', 'offline', 'update', 'single'];
// where a function that nearly everything runs through is looked at most closely
const HOME = [[/adventure\/map\//, 'world'], [/adventure\/lessons\//, 'lesson'], [/flashcards\/|settings\/|learn\/|services\/(haptics|sounds|speech)/, 'cards'], [/adventure\/(rules|curriculum)\//, 'world'], [/adventure\/questions\/|core\/|data\//, 'words'], [/shared\/|app\//, 'cards']];
const COMMON = 9; // reached by more tests than this: only those of its own group
// what is not code
const STYLES = [[/adventure\/map\/|shop/, ['map', 'camera', 'medieval']], [/adventure\/lessons\//, ['layout', 'bank', 'tiles', 'notes', 'timed']], [/features\/learn\//, ['learn', 'menus']], [/flashcards\/|settings\//, ['flashcards', 'haptics', 'reminders']], [/styles\/|src\/index\.html|app\//, ['layout', 'camera', 'flashcards', 'reminders']]];
const OPTIONS = { ecmaVersion: 'latest', sourceType: 'module' };

// A file as its top-level pieces: name -> { text without comments and spaces, the words in it, fn }.
export function pieces(code) {
  const out = new Map(), imports = new Map();
  const put = (name, node, fn) => {
    const tokens = [...tokenizer(code.slice(node.start, node.end), OPTIONS)].map((t) => ({ kind: t.type.label, value: String(t.value ?? t.type.label) }));
    const piece = { text: tokens.map((t) => t.value).join(' '), words: new Set(tokens.filter((t) => t.kind === 'name').map((t) => t.value)), fn };
    if (name) return void out.set(name, piece);
    out.set(`#${piece.text.slice(0, 80)}`, piece); // a statement that runs at the start, such as addEventListener
  };
  const isFn = (n) => !!n && /Function/.test(n.type);
  Parser.parse(code, OPTIONS).body.forEach((b) => {
    if (b.type === 'ImportDeclaration') return b.specifiers.forEach((s) => imports.set(s.local.name, b.source.value));
    const d = b.type === 'ExportNamedDeclaration' && b.declaration ? b.declaration : b;
    if (d.type === 'FunctionDeclaration') return put(d.id.name, d, true);
    if (d.type === 'VariableDeclaration') return d.declarations.forEach((v) => put(v.id.name || code.slice(v.id.start, v.id.end), v, isFn(v.init)));
    const e = d.type === 'ExpressionStatement' && d.expression;
    if (e && e.type === 'AssignmentExpression' && e.left.type === 'MemberExpression' && isFn(e.right)) return put(`${e.left.object.name}.${e.left.property.name}`, d, true);
    put('', d, false);
  });
  return { out, imports };
}

// changes: [{ file, before, after }] (text, or null when the file was not there); files: { path: text } as they are now.
export function affected(changes, files, reach, groups) {
  const tests = new Map(), alone = [], seen = new Set(), only = new Set(); // only: files where nothing but comments and spaces changed
  const say = (list, why) => list.forEach((t) => tests.has(t) || tests.set(t, why));
  const all = Object.fromEntries(Object.entries(files).map(([f, code]) => [f, pieces(code)]));
  const short = (file) => file.replace(/^src\//, '');
  const homeOf = (file) => (HOME.find(([re]) => re.test(file)) || [null, 'cards'])[1];

  // who uses a piece: in its own file, and where it is imported
  function users(file, name) {
    const word = name.split('.').pop(), found = [];
    Object.entries(all).forEach(([f, { out, imports }]) => {
      const root = name.includes('.') ? name.split('.')[0] : name;
      const from = imports.get(root), here = f === file || (from && from.startsWith('.') && (join(dirname(f), from) === file || name.includes('.')));
      if (here) out.forEach((piece, other) => piece.words.has(word) && !(f === file && other === name) && found.push([f, other, piece]));
    });
    return found;
  }
  function follow(file, name, piece, why) {
    const id = `${short(file)}#${name}`;
    if (seen.has(id)) return true;
    seen.add(id);
    const hit = piece.fn && reach[id];
    if (hit) {
      const home = hit.length > COMMON ? hit.filter((t) => groups[homeOf(file)].includes(t)) : hit;
      say(home.length ? home : hit.slice(0, 3), why);
      return true;
    }
    // a table, or a function that is new or never reached: whoever uses it
    return users(file, name).map(([f, n, p]) => follow(f, n, p, why)).some(Boolean);
  }

  changes.forEach(({ file, before, after }) => {
    const own = /^tests\/browser\/(\w+)\.js$/.exec(file);
    if (own) return after && say([own[1]], `${own[1]} itself changed`);
    if (/\.(css|html)$/.test(file) && file.startsWith('src/')) return STYLES.filter(([re], i, l) => re.test(file) && l.findIndex(([x]) => x.test(file)) === i).forEach(([, t]) => say(t, file));
    if (/^assets\//.test(file)) return say(['medieval', 'offline'], file);
    if (/painter/.test(file)) return say(['map', 'medieval', 'lands'], file);
    if (!/^src\/.*\.[jt]s$/.test(file) || file === 'src/sw.js') return;
    const was = before ? pieces(before).out : new Map(), now = after ? (all[file] || pieces(after)).out : new Map();
    const same = (name) => was.has(name) && now.has(name) && was.get(name).text === now.get(name).text;
    const names = new Set([...was.keys(), ...now.keys()]);
    if ([...names].every(same)) only.add(file);
    names.forEach((name) => {
      const a = was.get(name), b = now.get(name);
      if (same(name)) return;
      const label = name[0] === '#' ? `${short(file)}: ${name.slice(1, 50)}` : `${name} (${short(file)})`;
      if (!name.startsWith('#')) return void (follow(file, name, b || a, label) || alone.push(label));
      (b || a).words.forEach((w) => { // what a starting statement sets in motion
        if (now.has(w)) follow(file, w, now.get(w), label);
        const from = all[file] && all[file].imports.get(w), f = from && from.startsWith('.') && join(dirname(file), from);
        if (f && all[f] && all[f].out.has(w) && all[f].out.get(w).fn) follow(f, w, all[f].out.get(w), label);
      });
    });
  });
  const app = changes.some(({ file }) => !only.has(file) && /^(src|assets|icons)\/|^(vite\.config\.js|manifest\.json|package-lock\.json)$/.test(file));
  if (app) say(ROUND, 'the short round');
  return { tests, alone, app };
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2), only = args.includes('--list'), base = args.find((a) => !a.startsWith('--')) || 'HEAD';
  const git = (...a) => execFileSync('git', a, { encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'ignore'] });
  const names = [...new Set([...git('diff', '--name-only', '--no-renames', base).split('\n'), ...git('ls-files', '--others', '--exclude-standard').split('\n')])].filter(Boolean);
  const show = (f) => { try { return git('show', `${base}:${f}`); } catch { return null; } };
  const code = (f) => /\.(js|ts|css|html)$/.test(f);
  const changes = names.map((file) => ({ file, before: code(file) ? show(file) : null, after: existsSync(file) ? (code(file) ? readFileSync(file, 'utf8') : '') : null }));
  const files = Object.fromEntries(readdirSync('src', { recursive: true }).map((f) => `src/${f.replaceAll('\\', '/')}`).filter((f) => /\.js$/.test(f) && !/sw\.js$|\.worker\.js$/.test(f)).map((f) => [f, readFileSync(f, 'utf8')]));
  const { tests, alone, app } = affected(changes, files, JSON.parse(readFileSync('tests/support/reach.json', 'utf8')), GROUPS);
  const total = readdirSync('tests/browser').filter((f) => f.endsWith('.js')).length;
  const why = new Map();
  tests.forEach((w, t) => why.set(w, [...(why.get(w) || []), t]));
  console.log(names.length ? `${names.length} files changed since ${base}: ${tests.size} of ${total} browser tests` : 'nothing has changed');
  why.forEach((t, w) => console.log(`  ${t.join(', ')}  <- ${w}`));
  if (alone.length) console.log(`  only the unit tests look at: ${alone.join(', ')}`);
  if (!only && names.length) {
    const run = (...a) => spawnSync(a[0], a.slice(1), { stdio: 'inherit' }).status;
    if (run('npm', 'run', '-s', 'lint') || run('npm', 'run', '-s', 'types') || run('node', '--test', '--test-reporter=dot', 'tests/unit/**/*.test.js')) process.exit(1);
    console.log(`\n${app || tests.size ? '' : 'no browser tests needed'}`);
    if (tests.size) process.exitCode = run('node', 'tests/support/run.js', ...tests.keys());
  }
}
