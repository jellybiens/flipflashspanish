// Every word and verb of the course: where it is taught, and which sentences use it.
//   node tests/course/ledger.mjs <report.json> <folder for the .md files>
import { readFileSync, writeFileSync } from 'node:fs';
Object.assign(globalThis, { localStorage: { getItem: () => null, setItem() {}, removeItem() {} }, window: globalThis, document: { documentElement: {}, addEventListener() {} } });
const from = (f) => import(`../../src/${f}`);
const { useRegion } = await from('core/region.js');
const { CH } = await from('core/session.js');
const { chVerbForms, chVerbRows } = await from('core/verb-forms.js');
const { chAdjForms, CH_DECKS } = await from('core/word-items.js');
const { chCurriculum, chLessonCats, chGroupRows } = await from('features/adventure/rules/lessons.js');
const { chSentences } = await from('features/adventure/questions/sentences.js');
const { CH_SENTENCES } = await from('data/sentences.js');
const [report, folder] = process.argv.slice(2), sim = JSON.parse(readFileSync(report, 'utf8'));

const items = () => ['nouns', 'adjectives', 'grammar'].flatMap((d) => CH.itemsFrom(CH_DECKS[d].kind, CH_DECKS[d].cats(), CH_DECKS[d].field).map((i) => ({ ...i, deck: d })));
useRegion('latin');
const latin = new Map(items().map((i) => [i.id, i.es]));
useRegion('spain');
const { lessons, order } = chCurriculum(), at = Object.fromEntries(order.map((id, n) => [id, n]));
const bare = (es) => es.toLowerCase().replace(/^(el|la|los|las) /, '').replace(/[¿?¡!]/g, '');
const forms = (i) => (i.esAlts || [i.es]).map(bare).flatMap((w) => (i.deck === 'adjectives' ? chAdjForms(w) : i.deck === 'nouns' ? [w, `${w}s`, `${w}es`, w.replace(/z$/, 'ces'), w.replace(/ón$/, 'ones').replace(/án$/, 'anes').replace(/és$/, 'eses')] : [w]));
const sentences = Object.keys(CH_SENTENCES).flatMap((mix) => chSentences(mix).map((s) => ({ mix, n: at[mix], id: s.id, text: ` ${s.es.toLowerCase().replace(/[¿?¡!.,]/g, '').replace(/(^| )al /g, '$1a el ').replace(/(^| )del /g, '$1de el ')} ` })));
const uses = (list) => { const f = [...new Set(list)].filter(Boolean).map((w) => ` ${w} `); return sentences.filter((s) => f.some((w) => s.text.includes(w))); };
const lane = (id) => { const l = lessons[id]; return l.optional ? 'side trip' : l.beside ? (/^verbs/.test(id) || l.beside.some((b) => /^words/.test(b)) ? 'verbs road' : 'words road') : 'everybody'; };

const taught = new Map(), core = new Map();
for (const id of order) {
  const l = lessons[id];
  if (l.kind === 'words') chLessonCats(l).forEach((c) => c.cat.items.forEach((i) => taught.set(i.id, [...(taught.get(i.id) || []), id])));
  if (l.core) for (const [deck, key, only, but] of l.core.cats) items().filter((i) => i.deck === deck && i.groups.includes(key) && (!only || only.includes(i.id.split('|')[1]) !== !!but)).forEach((i) => core.set(i.id, id));
}
const esc = (t) => String(t).replace(/\|/g, '/');
const rows = items().map((i) => {
  const where = [...new Set(taught.get(i.id) || [])], u = uses(forms(i)), first = where[0], later = first ? u.filter((s) => s.n > at[first]) : [], w = sim.words[i.id];
  return { i, where, first, u, later, core: core.get(i.id), w };
});
const must = rows.filter((r) => r.first && r.where.some((x) => !lessons[x].optional));
const say = (r) => `| ${esc(r.i.esAlts ? r.i.esAlts.join(', ') : r.i.es)} | ${esc(r.i.en)} | ${latin.get(r.i.id) !== r.i.es ? esc(latin.get(r.i.id) || '–') : ''} | ${r.where.map((x) => `${lessons[x].worldN} · ${x.replace('words:', '')} (${lane(x)})`).join('; ') || 'flashcards only'}${r.core ? `; for all in ${r.core}` : ''} | ${r.u.length} | ${r.w ? r.w.met : 0} | ${r.w ? r.w.bosses : 0} | ${r.w ? r.w.last : ''} |`;
writeFileSync(`${folder}/vocabulary.md`, `# Every word of the course

Made by \`tests/course/ledger.mjs\`. *Sentences*: how many authored sentences use the word. *Met*, *in bosses* and *last*: the middle
one of the simulated journeys that met it. The word lists of Flashcards hold every one of these words.

${rows.length} words, ${rows.filter((r) => r.first).length} of them taught in Adventure (${must.length} on a road, the others on side trips).

| Spanish | English | Latin America | world · lesson (road) | sentences | met | in bosses | last |
|---|---|---|---|---|---|---|---|
${rows.sort((a, b) => (at[a.first] ?? 999) - (at[b.first] ?? 999)).map(say).join('\n')}
`);
const verbRows = chVerbRows().map((v) => {
  const id = order.find((x) => lessons[x].kind === 'verbs' && chGroupRows(lessons[x].group).includes(v));
  const f = ['presente', 'preterito', 'imperfecto', 'futuro', 'condicional', 'subjuntivo', 'imperativo_aff', 'participio'].flatMap((t) => chVerbForms(t, v).map(([x]) => x)).concat(v[0], v[0].replace(/se$/, ''), v[8]);
  const u = uses(f), c = id && order.find((x) => lessons[x].core && lessons[x].core.groups.includes(lessons[id].group));
  return { v, id, u, core: c, w: sim.words[`inf:${v[0]}`] };
});
writeFileSync(`${folder}/verbs.md`, `# Every verb of the course

Made by \`tests/course/ledger.mjs\`. ${verbRows.length} verbs, ${verbRows.filter((r) => r.id).length} of them taught in Adventure; the others are in Flashcards.

| verb | English | world · lesson | for whoever took the other road | sentences | met | in bosses |
|---|---|---|---|---|---|---|
${verbRows.map((r) => `| ${r.v[0]} | ${esc(r.v[1])} | ${r.id ? `${lessons[r.id].worldN} · ${r.id} (${lane(r.id)})` : 'flashcards only'} | ${r.id && lessons[r.id].beside ? r.core || 'not taught' : ''} | ${r.u.length} | ${r.w ? r.w.met : 0} | ${r.w ? r.w.bosses : 0} |`).join('\n')}
`);
const idle = must.filter((r) => !r.later.length && !r.u.length);
console.log(JSON.stringify({ words: rows.length, taught: rows.filter((r) => r.first).length, onRoad: must.length, idle: idle.length, once: must.filter((r) => r.u.length && new Set(r.u.map((s) => s.mix)).size < 2).length, untaught: rows.filter((r) => !r.first).length, twice: rows.filter((r) => r.where.filter((x) => !lessons[x].optional).length > 1).map((r) => r.i.es + ':' + r.where) }));
for (const n of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]) console.log(n, idle.filter((r) => lessons[r.first].worldN === n).map((r) => `${r.i.es}(${r.first.replace('words:', '')}${r.core ? '*' : ''})`).join(', '));
console.log('verbs without a sentence', verbRows.filter((r) => r.id && !r.u.length).map((r) => `${r.v[0]}(${r.id})`).join(', '));
console.log('not for everybody', verbRows.filter((r) => r.id && lessons[r.id].beside && !r.core).map((r) => `${r.v[0]}(${r.id})`).join(', '));
