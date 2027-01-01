import { createHash } from 'node:crypto';
import { cpSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig } from 'vite';

const root = import.meta.dirname;
// Files that are used as they are. They stay at the top of the repository, where the live site also finds them.
const STATIC = ['manifest.json', 'icons', 'assets'];

// Every picture gets a mark of what is in it: beach.webp?v=1a2b3c4d. When it changes its address does too, and so does the name of
// the script: otherwise a phone goes on showing the picture that it kept from the version before.
function dated() {
  const mark = (all, f) => {
    try { return `${f}?v=${createHash('sha256').update(readFileSync(resolve(root, f))).digest('hex').slice(0, 8)}`; } catch { return all; }
  };
  return { name: 'dated', apply: 'build', renderChunk: (code) => ({ code: code.replace(/(assets\/[\w./-]+\.webp)(?![\w?])/g, mark), map: null }) };
}

// Copies the static files, and writes sw.js with the names of everything the app needs without a network.
function installable() {
  return {
    name: 'installable',
    apply: 'build',
    writeBundle({ dir }, bundle) {
      STATIC.forEach((f) => cpSync(resolve(root, f), resolve(dir, f), { recursive: true }));
      const built = Object.keys(bundle).filter((f) => f !== 'index.html');
      const art = readdirSync(resolve(root, 'assets'), { recursive: true, withFileTypes: true })
        .filter((f) => f.isFile())
        .map((f) => resolve(f.parentPath, f.name).slice(root.length + 1).replaceAll('\\', '/'))
        .map((f) => Object.values(bundle).map((b) => b.code && b.code.includes(`${f}?v=`) && f + b.code.split(f)[1].slice(0, 11)).find(Boolean)) // only what the app shows
        .filter((f) => f && !/(caveman|candy|scifi|mystic|desert|diver|snow|ki)-(wo)?man/.test(f)) // big, and few wear them: kept when they are first seen
        .concat([...readFileSync(resolve(root, 'assets/bosses/index.html'), 'utf8').matchAll(/"([\w-]+\.png\?v=\w{8})"/g)].map((m) => `assets/bosses/${m[1]}`).filter((f) => !/back-(?!knight-man)/.test(f)))
        .sort();
      const shell = ['./', 'index.html', 'manifest.json', 'icons/icon-192.png', 'icons/icon-512.png', 'assets/bosses/index.html', ...built.sort()];
      const hash = createHash('sha256').update(readFileSync(resolve(dir, 'index.html')));
      [...shell.slice(2), ...art].forEach((f) => hash.update(f).update(readFileSync(resolve(dir, f.split('?')[0]))));
      const sw = readFileSync(resolve(root, 'src/sw.js'), 'utf8');
      hash.update(sw);
      writeFileSync(
        resolve(dir, 'sw.js'),
        sw.replace("'__VERSION__'", `'${hash.digest('hex').slice(0, 10)}'`).replace("['__SHELL__']", JSON.stringify(shell)).replace("['__ART__']", JSON.stringify(art)),
      );
    },
  };
}

// Puts the screens of the features into the page: <!-- include features/settings/options.html -->
function screens() {
  return {
    name: 'screens',
    transformIndexHtml: {
      order: 'pre',
      handler: (page) => page.replace(/^( *)<!-- include (\S+) -->$/gm, (all, indent, file) =>
        readFileSync(resolve(root, 'src', file), 'utf8').trimEnd().replace(/^(?=.)/gm, indent)),
    },
    configureServer: (server) => { server.watcher.on('change', (f) => f.endsWith('.html') && server.ws.send({ type: 'full-reload' })); },
  };
}

// Only for the tests (vite build --mode test): the names in tests/support/names.json can be reached from outside.
function testNames() {
  const names = new Set(JSON.parse(readFileSync(resolve(root, 'tests/support/names.json'), 'utf8')));
  return {
    name: 'test-names',
    enforce: 'post',
    transform(code, id) {
      if (!id.startsWith(resolve(root, 'src')) || !/\.[jt]s$/.test(id)) return null;
      const out = [];
      const add = (name, set) => names.has(name) && out.push(`Object.defineProperty(globalThis, '${name}', { configurable: true, get: () => ${name}${set ? `, set: (v) => { ${name} = v; }` : ''} });`);
      this.parse(code).body.forEach((b) => {
        const d = b.type === 'ExportNamedDeclaration' && b.declaration ? b.declaration : b;
        if (d.type === 'FunctionDeclaration' || d.type === 'ClassDeclaration') add(d.id.name);
        if (d.type === 'VariableDeclaration') d.declarations.forEach((v) => (v.id.type === 'ObjectPattern' ? v.id.properties.forEach((p) => add(p.value.name)) : add(v.id.name, d.kind !== 'const')));
      });
      return out.length ? { code: `${code}\n${out.join('\n')}`, map: null } : null;
    },
  };
}

// Only for npm run test:map (vite build --mode reach): every function says that it ran, so that we know which test
// reaches which code. What runs while the app starts doesn't count: every test would claim it.
function reach() {
  const NOTE = `(() => {
    const seen = new Set(), post = fetch.bind(globalThis);
    let live = false, wait = [];
    addEventListener('load', () => setTimeout(() => (live = true)));
    globalThis.__reach = (id) => {
      if (!live || seen.has(id)) return;
      seen.add(id);
      if (wait.push(id) === 1) queueMicrotask(() => { post('/__reach', { method: 'POST', body: JSON.stringify(wait), keepalive: true }).catch(() => {}); wait = []; });
    };
  })();`;
  return {
    name: 'reach',
    enforce: 'post',
    transformIndexHtml: () => [{ tag: 'script', children: NOTE, injectTo: 'head-prepend' }],
    transform(code, id) {
      const file = id.slice(resolve(root, 'src').length + 1);
      if (!id.startsWith(resolve(root, 'src')) || !/\.[jt]s$/.test(id) || /painter/.test(id)) return null;
      const put = [];
      const note = (name, f) => {
        const say = `__reach(${JSON.stringify(`${file}#${name}`)})`;
        if (f.body.type === 'BlockStatement') put.push([f.body.start + 1, `${say};`]);
        else put.push([f.body.start, `(${say}, `], [f.body.end, ')']);
      };
      const isFn = (n) => n && /Function/.test(n.type);
      this.parse(code).body.forEach((b) => {
        const d = b.type === 'ExportNamedDeclaration' && b.declaration ? b.declaration : b;
        if (d.type === 'FunctionDeclaration') note(d.id.name, d);
        if (d.type === 'VariableDeclaration') d.declarations.forEach((v) => isFn(v.init) && note(v.id.name, v.init));
        const e = d.type === 'ExpressionStatement' && d.expression;
        if (e && e.type === 'AssignmentExpression' && e.left.type === 'MemberExpression' && isFn(e.right)) note(`${e.left.object.name}.${e.left.property.name}`, e.right);
      });
      put.sort((x, y) => y[0] - x[0]).forEach(([at, text]) => (code = code.slice(0, at) + text + code.slice(at)));
      return { code: code.replace(/^chWarmUp\(\);$/m, ''), map: null }; // it works ahead on everything, whatever the test is about
    },
  };
}

export default defineConfig(({ mode }) => ({
  root: 'src',
  base: './',
  publicDir: false,
  plugins: [screens(), dated(), installable(), mode === 'reach' && reach(), (mode === 'test' || mode === 'reach') && testNames()],
  server: { fs: { allow: [root] } },
  build: {
    outDir: mode === 'test' ? '../dist-test' : mode === 'reach' ? '../dist-reach' : '../dist',
    emptyOutDir: true,
    assetsDir: 'app',
    target: 'es2022',
    modulePreload: { polyfill: false },
    reportCompressedSize: false,
    chunkSizeWarningLimit: 900,
  },
}));
