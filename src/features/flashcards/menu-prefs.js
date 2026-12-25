// The choices made in the menus, remembered for next time.

import { KEYS, readSaved, writeSaved } from '../../services/storage.js';
import { VERB_DECK_IDS } from './progress.js';
import { choose, state } from './state.js';
import { isVocabKind, VOCAB_KINDS } from './word-decks.js';

function loadMenuPrefs() {
  const prefs = readSaved(KEYS.menu);
  return prefs && typeof prefs === 'object' ? prefs : {};
}
export function saveMenuPrefs() {
  if (!state.category) return;
  const prefs = loadMenuPrefs();
  const mine = {
    practiceMode: state.practiceMode,
    language: state.language,
  };
  if (state.category === 'verbs') {
    mine.tense = state.tense;
    mine.regularity = state.regularity;
  } else if (isVocabKind(state.category)) {
    mine.selectedCategories = state.selectedCategories;
  }
  prefs[state.category] = mine;
  writeSaved(KEYS.menu, prefs);
}
// Puts the remembered choices (checked for validity) into state.
export function applyMenuPrefs(category) {
  const saved = loadMenuPrefs()[category] || {};
  const pick = (value, allowed, fallback) => (allowed.includes(value) ? value : fallback);
  choose({
    practiceMode: pick(saved.practiceMode, ['all', 'practice', 'known'], 'all'),
    language: pick(saved.language, ['english', 'spanish', 'mix'], 'spanish'),
    regularity: 'both',
    selectedCategories: [],
  });
  if (category === 'verbs') {
    choose({ tense: pick(saved.tense, Object.keys(VERB_DECK_IDS), 'all'), regularity: pick(saved.regularity, ['regular', 'both', 'irregular'], 'both') });
  } else if (isVocabKind(category)) {
    const valid = new Set(VOCAB_KINDS[category].categories().map((c) => c.key));
    choose({ selectedCategories: (Array.isArray(saved.selectedCategories) ? saved.selectedCategories : []).filter(
      (key) => valid.has(key),
    ) });
  }
}
