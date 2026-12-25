// npm run single: the whole app as one page, build/flipflashspanish.html, to open or send without a server.
// Made from the same source as the site. Opened from a disk there is no offline worker and nothing to install.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { build } from 'vite';

const { output } = await build({ mode: 'single', logLevel: 'error', build: { write: false, outDir: '../dist-single', rolldownOptions: { output: { codeSplitting: false } } } });
const file = (end) => output.find((f) => f.fileName.endsWith(end));
const script = file('.js').code, page = file('.html').source, css = file('.css').source;
const picture = (all, name) => `data:image/webp;base64,${readFileSync(name).toString('base64')}`;
const js = script.replace(/assets\/[\w/.-]+\.webp/g, (name) => picture(null, name)).replace(/<\/(script)/gi, '<\\/$1').replace(/<!--/g, '<\\!--');
let html = page
  .replace(/<script type="module"[^>]*src="[^"]*"[^>]*><\/script>/, () => `<script type="module">${js}</script>`)
  .replace(/<link rel="stylesheet"[^>]*href="\.\/app\/[^"]*"[^>]*>/, () => `<style>${css}</style>`)
  .replace(/<link rel="manifest"[^>]*>/, '')
  .replace(/href="(icons\/[\w.-]+)"/g, (all, name) => `href="data:image/png;base64,${readFileSync(name).toString('base64')}"`);
if (/(?:src|href)="\.?\/?app\//.test(html)) throw new Error('something is still outside the page');
mkdirSync('build', { recursive: true });
writeFileSync('build/flipflashspanish.html', html);
console.log(`build/flipflashspanish.html ${Math.round(html.length / 1024)} KB`);
