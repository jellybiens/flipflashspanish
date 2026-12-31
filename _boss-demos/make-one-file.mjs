// Makes one HTML file of a demo folder: node _boss-demos/make-one-file.mjs _boss-demos <where to>
import fs from 'node:fs';
import path from 'node:path';
import { rolldown } from 'rolldown';

const [, , folder, to] = process.argv;
const made = await (await rolldown({ input: path.join(folder, 'game.js') })).generate({ format: 'esm' });
// the heroes from behind go into the page
const from = process.env.HEROES || path.join(folder, '..', '_sprites', 'heroes'), names = ['knight-man', 'knight-woman', 'pirate-man', 'pirate-woman'];
const heroes = Object.fromEntries(names.map((n) => [n, { data: JSON.parse(fs.readFileSync(path.join(from, `back-${n}.json`), 'utf8')), png: `data:image/png;base64,${fs.readFileSync(path.join(from, `back-${n}.png`)).toString('base64')}` }]));
// the bosses, their crews and their places too
const bosses = path.join(folder, '..', '_sprites', 'bosses'), pictures = Object.fromEntries(fs.readdirSync(bosses).filter((f) => f.endsWith('.png')).map((f) => { const n = f.slice(0, -4), more = path.join(bosses, `${n}.json`); return [n, { data: fs.existsSync(more) ? JSON.parse(fs.readFileSync(more, 'utf8')) : null, png: `data:image/png;base64,${fs.readFileSync(path.join(bosses, f)).toString('base64')}` }]; }));
const code = made.output[0].code.replace(/<\/script/g, '<\\/script');
const page = fs.readFileSync(path.join(folder, 'index.html'), 'utf8').replace('<script type="module" src="game.js"></script>', () => `<script>globalThis.HERO_PICTURES = ${JSON.stringify(heroes)}; globalThis.BOSS_PICTURES = ${JSON.stringify(pictures)};</script>\n<script type="module">\n${code}</script>`);
fs.mkdirSync(path.dirname(to), { recursive: true });
fs.writeFileSync(to, page);
console.log(`${page.length >> 10} KB`);
