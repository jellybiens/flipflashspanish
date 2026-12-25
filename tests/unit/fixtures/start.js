// Starts the parts of the app that need no page, with a given storage, as a phone would after an update.
// Reads { storage, full } as JSON from standard input and writes what came of it.
import { readFileSync } from 'node:fs';

const { storage = {}, full = false, blocked = false } = JSON.parse(readFileSync(0, 'utf8'));
const kept = new Map(Object.entries(storage));
const guard = (f) => (...a) => { if (blocked) throw new Error('blocked'); return f(...a); };
globalThis.localStorage = {
  getItem: guard((k) => (kept.has(k) ? kept.get(k) : null)),
  setItem: guard((k, v) => { if (full) throw new Error('full'); kept.set(k, String(v)); }),
  removeItem: guard((k) => kept.delete(k)),
};
const at = (f) => import(new URL(`../../../src/${f}`, import.meta.url));
const { WORDS } = await at('services/words.js');
const { settings } = await at('services/settings.js');
const { loadProgress } = await at('features/flashcards/progress.js');
const { chReorder } = await at('features/adventure/rules/upgrades.js');
chReorder();
const loaded = JSON.stringify((await at('features/adventure/save.js')).chData); // before anything asks about it
const stored = Object.fromEntries([...kept].sort());
const { chCurriculum, chLessonStatus } = await at('features/adventure/rules/lessons.js');
const { chTitle } = await at('features/adventure/rules/titles.js');
console.log(JSON.stringify({
  loaded: JSON.parse(loaded),
  open: chCurriculum().order.filter((id) => chLessonStatus(id).state !== 'locked'),
  title: chTitle(),
  settings,
  words: { source: WORDS.source, verbs: WORDS.data.verbs.length, nounVersion: WORDS.data.nounVersion },
  progress: loadProgress(),
  stored,
}));
