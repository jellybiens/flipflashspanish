// Makes one HTML file of a demo folder: node _boss-demos/make-one-file.mjs _boss-demos <where to>
import fs from 'node:fs';
import path from 'node:path';
import { rolldown } from 'rolldown';

const [, , folder, to] = process.argv;
const made = await (await rolldown({ input: path.join(folder, 'game.js') })).generate({ format: 'esm' });
const code = made.output[0].code.replace(/<\/script/g, '<\\/script');
const page = fs.readFileSync(path.join(folder, 'index.html'), 'utf8').replace('<script type="module" src="game.js"></script>', () => `<script type="module">\n${code}</script>`);
fs.mkdirSync(path.dirname(to), { recursive: true });
fs.writeFileSync(to, page);
console.log(`${page.length >> 10} KB`);
