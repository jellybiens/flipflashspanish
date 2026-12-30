// What is on people's phones must keep working. fixtures/old-saves.json holds saves of the Adventure of every version.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const here = import.meta.dirname, P = 'spanish-flashcards:';
const start = (input) => {
  const r = spawnSync(process.execPath, [`${here}/fixtures/start.js`], { input: JSON.stringify(input), encoding: 'utf8', maxBuffer: 1 << 28 });
  assert.equal(r.status, 0, r.stderr);
  return JSON.parse(r.stdout);
};
const undated = (text) => text.replace(/"updatedAt":"[^"]*"/g, '"updatedAt":""');

// The ten worlds share no road with the eight there were, so an older journey starts anew, with its coins and items.
for (const old of JSON.parse(readFileSync(`${here}/fixtures/old-saves.json`, 'utf8')))
  test(`Adventure save: ${old.name}`, () => {
    let was = null;
    try { was = JSON.parse(old.saved); } catch { /* cut off */ }
    const now = start({ storage: { [`${P}challenge`]: old.saved } });
    assert.deepEqual(now.open, ['words:subject'], 'the journey begins again');
    assert.equal(now.loaded.version, 9);
    assert.equal(now.loaded.coins, Math.max(0, (was && was.coins) || 0), 'the coins stay');
    assert.deepEqual(now.loaded.inv, (was && was.inv) || {}, 'the items stay');
    assert.deepEqual(now.loaded.tips, (was && was.tips) || {}, 'tips that were read stay away');
    assert.equal(!!now.loaded.greet, !!old.saved, 'and the map says so once');
    assert.equal(now.stored[`${P}challenge-backup-v8`], old.saved || undefined, 'the old save is kept as it was');
  });

test('a journey through the ten worlds goes on where it was', () => {
  const lessons = Object.fromEntries(['words:subject', 'verbs:1', 'words:articles'].map((id) => [id, { done: true, count: 2 }]));
  const saved = JSON.stringify({ version: 9, firstDone: true, coins: 70, inv: { potion: 1 }, lessons, bosses: {} });
  const now = start({ storage: { [`${P}challenge`]: saved } });
  assert.ok(['words:family', 'verbs:2', 'cut:1a'].every((id) => now.open.includes(id)));
  assert.deepEqual([now.loaded.coins, now.loaded.greet, now.stored[`${P}challenge-backup-v8`]], [70, undefined, undefined]);
});

test('the names under which things are saved never change', () => {
  const text = readFileSync(`${here}/../../src/services/storage.js`, 'utf8');
  assert.deepEqual([...text.matchAll(/'(spanish-flashcards:[\w-]+)'/g)].map((m) => m[1]), ['words', 'progress', 'menu', 'settings', 'verb-cache', 'developer-mode', 'learn', 'challenge', 'challenge-backup-v2', 'challenge-backup-v4', 'challenge-backup-v5', 'challenge-backup-v6', 'challenge-backup-v8'].map((n) => P + n));
  assert.match(readFileSync(`${here}/../../src/index.html`, 'utf8'), /localStorage\.getItem\('spanish-flashcards:settings'\)/);
});

test('settings are kept, and odd ones are ignored', () => {
  const mine = { mode: 'dark', theme: 'pirate', lang: 'es', haptics: false, sounds: false, voice: false, listening: false, region: 'latin', knight: 'woman', outfit: 'knight', remindersOff: ['gender-forms'] };
  assert.deepEqual(start({ storage: { [`${P}settings`]: JSON.stringify(mine) } }).settings, mine);
  assert.deepEqual(start({ storage: { [`${P}settings`]: '{"mode":"pink","theme":7,"lang":"fr","knight":"dragon","remindersOff":[3]}' } }).settings, { mode: 'system', theme: 'classic', lang: 'en', haptics: true, sounds: true, voice: true, listening: true, region: 'spain', knight: 'man', outfit: 'knight', remindersOff: [] });
});

test('own verbs and removed verbs stay as they were', () => {
  const first = JSON.parse(start({}).stored[`${P}words`]);
  const mine = ['zumbar', 'to buzz', 'zumbo', 'zumbas', 'zumba', 'zumbamos', 'zumbáis', 'zumban', 'zumbando', 'zumbado'];
  first.verbs = [...first.verbs.filter((r) => r[0] !== 'nacer'), mine];
  const now = start({ storage: { [`${P}words`]: JSON.stringify(first) } });
  assert.equal(now.words.source, 'storage');
  assert.deepEqual(JSON.parse(now.stored[`${P}words`]).verbs.at(-1), mine);
  assert.ok(!JSON.parse(now.stored[`${P}words`]).verbs.some((r) => r[0] === 'nacer'));
});

test('wrong forms of verbs that people added are written again, once, and nothing else changes', () => {
  const was = JSON.parse(start({}).stored[`${P}words`]);
  const forms = (last) => ['describo', 'describes', 'describe', 'describimos', 'describís', 'describen', 'describiendo', last];
  const past = ['describ-í', 'describ-iste', 'describ-ió', 'describ-imos', 'describ-isteis', 'describ-ieron'];
  const right = JSON.parse(JSON.stringify(was.verbs.find((r) => r[0] === 'hablar')));
  was.verbs.push(['describir', 'to portray', ...forms('*desscrito')], ['zumbar', 'to buzz', ...right.slice(2).map((f) => f.replace('habl', 'zumb'))]);
  was.verbTenses.describir = { preterito: past, futuro: past, imperfecto: past, condicional: past, imperativo: { afirmativo: [], negativo: [] } };
  was.removedVerbs = [{ row: ['inscribir', 'to enrol', ...forms('*insscrito')], tenses: null }];
  const progress = JSON.stringify({ version: 1, decks: { 'spanish-verbs': { confident: ['describir'], needsPractice: [] } } });
  const once = start({ storage: { [`${P}words`]: JSON.stringify(was), [`${P}progress`]: progress } }), now = JSON.parse(once.stored[`${P}words`]);
  assert.deepEqual(now.verbs.at(-2), ['describir', 'to portray', ...forms('*descrito')]);
  assert.equal(now.verbTenses.describir.futuro[0], 'describir-é');
  assert.equal(now.removedVerbs[0].row[9], '*inscrito');
  assert.equal(now.removedVerbs[0].row[1], 'to enrol');
  assert.deepEqual(now.verbs.slice(0, -2), was.verbs.slice(0, -2), 'built-in verbs');
  assert.equal(once.stored[`${P}progress`], progress);
  assert.equal(start({ storage: once.stored }).stored[`${P}words`], once.stored[`${P}words`], 'nothing left to correct');
});

test('wrong meanings that verbs came with are put right, once; other wordings and scores stay', () => {
  const was = JSON.parse(start({}).stored[`${P}words`]), row = (data, es) => data.verbs.find((r) => r[0] === es);
  assert.deepEqual(['llamar', 'conocer', 'tirar'].map((es) => row(was, es)[1]), ['to call', 'to know / to meet', 'to throw / to pull']);
  const right = JSON.parse(JSON.stringify(was));
  row(was, 'llamar')[1] = 'to be called';
  row(was, 'conocer')[1] = 'to be acquainted with'; // somebody's own
  right.verbs.find((r) => r[0] === 'conocer')[1] = 'to be acquainted with';
  was.verbs = was.verbs.filter((r) => r[0] !== 'tirar');
  right.verbs = right.verbs.filter((r) => r[0] !== 'tirar');
  was.removedVerbs = [{ row: ['tirar', 'to pull'], tenses: null }];
  right.removedVerbs = [{ row: ['tirar', 'to throw / to pull'], tenses: null }];
  const progress = JSON.stringify({ version: 1, decks: { 'spanish-verbs': { confident: ['llamar'], needsPractice: ['conocer'] } } });
  const once = start({ storage: { [`${P}words`]: JSON.stringify(was), [`${P}progress`]: progress } });
  assert.deepEqual(JSON.parse(once.stored[`${P}words`]), right);
  assert.equal(once.stored[`${P}progress`], progress);
  assert.equal(start({ storage: once.stored }).stored[`${P}words`], once.stored[`${P}words`], 'nothing left to correct');
});

test('new word categories take the place of older ones, and known words stay known', () => {
  const was = JSON.parse(start({}).stored[`${P}words`]);
  const word = was.nounCategories[0].nouns[0], id = `noun:${word[0]}|${word[1]}`;
  was.nounVersion = 1;
  was.nounCategories = [{ key: 'old', title: 'Old', emoji: 'x', nouns: [word] }];
  const progress = { version: 1, decks: { 'spanish-nouns:old': { confident: [id], needsPractice: [] } } };
  const now = start({ storage: { [`${P}words`]: JSON.stringify(was), [`${P}progress`]: JSON.stringify(progress) } });
  assert.equal(now.words.nounVersion, 4);
  assert.ok(Object.entries(now.progress.decks).some(([k, d]) => k !== 'spanish-nouns:old' && d.confident.includes(id)), undated(JSON.stringify(now.progress)));
});

test('a full or blocked storage never stops the app', () => {
  for (const trouble of [{ full: true }, { blocked: true }]) {
    const now = start(trouble);
    assert.equal(now.words.source, 'built-in');
    assert.ok(now.open.length >= 1);
  }
});
