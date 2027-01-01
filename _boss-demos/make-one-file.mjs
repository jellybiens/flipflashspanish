// Makes one HTML file of a demo folder: node _boss-demos/make-one-file.mjs _boss-demos <where to>
// For the game: node _boss-demos/make-one-file.mjs _boss-demos assets/bosses   a folder: the page, and the pictures as files beside it, for every outfit
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { rolldown } from 'rolldown';

const [, , folder, to] = process.argv, apart = !to.endsWith('.html');
if (apart) { fs.rmSync(to, { recursive: true, force: true }); fs.mkdirSync(to, { recursive: true }); }
const picture = (dir, file) => { if (apart) { fs.copyFileSync(path.join(dir, file), path.join(to, file)); return `${file}?v=${createHash('sha256').update(fs.readFileSync(path.join(dir, file))).digest('hex').slice(0, 8)}`; } return `data:image/png;base64,${fs.readFileSync(path.join(dir, file)).toString('base64')}`; };
const made = await (await rolldown({ input: path.join(folder, 'game.js') })).generate({ format: 'esm' });
// the heroes from behind go into the page
const from = process.env.HEROES || path.join(folder, '..', '_sprites', 'heroes'), names = apart ? fs.readdirSync(from).filter((f) => /^back-.*\.png$/.test(f)).map((f) => f.slice(5, -4)) : ['knight-man', 'knight-woman', 'pirate-man', 'pirate-woman'];
const heroes = Object.fromEntries(names.map((n) => [n, { data: JSON.parse(fs.readFileSync(path.join(from, `back-${n}.json`), 'utf8')), png: picture(from, `back-${n}.png`) }]));
// the bosses, their crews and their places too
const bosses = path.join(folder, '..', '_sprites', 'bosses'), pictures = Object.fromEntries(fs.readdirSync(bosses).filter((f) => f.endsWith('.png')).map((f) => { const n = f.slice(0, -4), more = path.join(bosses, `${n}.json`); return [n, { data: fs.existsSync(more) ? JSON.parse(fs.readFileSync(more, 'utf8')) : null, png: picture(bosses, f) }]; }));
const code = made.output[0].code.replace(/<\/script/g, '<\\/script');
const page = fs.readFileSync(path.join(folder, 'index.html'), 'utf8').replace('<script type="module" src="game.js"></script>', () => `<script>globalThis.HERO_PICTURES = ${JSON.stringify(heroes)}; globalThis.BOSS_PICTURES = ${JSON.stringify(pictures)};</script>\n<script type="module">\n${code}</script>`);
fs.mkdirSync(path.dirname(to), { recursive: true });
fs.writeFileSync(apart ? path.join(to, 'index.html') : to, page);
console.log(`${page.length >> 10} KB`);
