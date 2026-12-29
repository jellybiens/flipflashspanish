// Which words are known and which need practice, for every deck, as saved on the device.

import { adjectiveCategories, nounCategories } from '../../core/words.js';
import { KEYS, readSaved, writeSaved } from '../../services/storage.js';
import { WORDS } from '../../services/words.js';

// Each verb tense keeps its own independent history. "all" is the full
// table with every tense and keeps the original id.
export const VERB_DECK_IDS = {
  all: 'spanish-verbs',
  presente: 'spanish-verbs-presente',
  preterito: 'spanish-verbs-preterito',
  futuro: 'spanish-verbs-futuro',
  imperfecto: 'spanish-verbs-imperfecto',
  condicional: 'spanish-verbs-condicional',
  imperativo: 'spanish-verbs-imperativo',
};

function emptyProgress() {
  return { version: 1, decks: {} };
}

export function loadProgress() {
  const data = readSaved(KEYS.progress);
  // storage blocked or corrupt: carry on without history
  return data && typeof data === 'object' && typeof data.decks === 'object' ? data : emptyProgress();
}

export const saveProgress = (data) => writeSaved(KEYS.progress, data); // full or unavailable: practice still works, just unsaved

// After the noun categories were reorganised: a word that was already
// confident in any old category starts out confident in every category it
// newly landed in; everything else keeps its old results.
function migrateVocabProgress(previous, categories, field, prefix, deckPrefix) {
  const progress = loadProgress();
  const deckOf = (key) => `${deckPrefix}:${key}`;
  const idOf = (e) => `${prefix}${e[0]}|${e[1]}`;
  const known = new Set();
  previous.forEach((c) => {
    const d = progress.decks[deckOf(c.key)];
    if (d && Array.isArray(d.confident)) d.confident.forEach((id) => known.add(id));
  });
  // A word that only Learn had, until the lists got it too.
  const own = progress.decks['spanish-learn:words'];
  const learnt = new Set((own && Array.isArray(own.confident) ? own.confident : []).map((id) => id.split('|')[1]));
  categories.forEach((c) => c[field].forEach((e) => learnt.has(e[1]) && known.add(idOf(e))));
  if (!known.size) return;
  // A word whose Spanish was corrected keeps its confidence.
  const idsNow = new Set(categories.flatMap((c) => c[field].map(idOf)));
  const renamed = new Map();
  previous.forEach((c) =>
    c[field].forEach((e) => {
      if (!idsNow.has(idOf(e)) && known.has(idOf(e))) renamed.set(e[0], true);
    }),
  );
  categories.forEach((c) =>
    c[field].forEach((e) => {
      if (renamed.has(e[0])) known.add(idOf(e));
    }),
  );
  categories.forEach((c) => {
    const before = new Set(
      (previous.find((o) => o.key === c.key) || { [field]: [] })[field].map(idOf),
    );
    const valid = Array.from(new Set(c[field].map(idOf)));
    const seeded = valid.filter((id) => !before.has(id) && known.has(id));
    const deck = progress.decks[deckOf(c.key)];
    if (!deck && !seeded.length) return;
    const target = deck || (progress.decks[deckOf(c.key)] = {});
    const sure = new Set([...(Array.isArray(target.confident) ? target.confident : []), ...seeded]);
    target.confident = valid.filter((id) => sure.has(id));
    target.needsPractice = valid.filter((id) => !sure.has(id));
    target.updatedAt = new Date().toISOString();
  });
  saveProgress(progress);
}
if (WORDS.previousNouns)
  migrateVocabProgress(WORDS.previousNouns, nounCategories, 'nouns', 'noun:', 'spanish-nouns');
if (WORDS.previousAdjectives)
  migrateVocabProgress(WORDS.previousAdjectives, adjectiveCategories, 'adjectives', 'adjective:', 'spanish-adjectives');
