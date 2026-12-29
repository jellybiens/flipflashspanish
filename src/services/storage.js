// The only place that touches the storage of the device. Nothing here throws: when storage is full, blocked or broken,
// reading gives null and writing gives false, and the app carries on with what it has.

// Never rename these: they hold the progress of everyone who uses the app.
// The settings are also read by the small script in src/index.html, which sets the colours before anything is shown.
export const KEYS = {
  words: 'spanish-flashcards:words',
  progress: 'spanish-flashcards:progress',
  menu: 'spanish-flashcards:menu',
  settings: 'spanish-flashcards:settings',
  verbCache: 'spanish-flashcards:verb-cache',
  developerMode: 'spanish-flashcards:developer-mode',
  learn: 'spanish-flashcards:learn',
  adventure: 'spanish-flashcards:challenge',
  // copies of older saves; only the last is still written
  adventureBackup2: 'spanish-flashcards:challenge-backup-v2',
  adventureBackup4: 'spanish-flashcards:challenge-backup-v4',
  adventureBackup5: 'spanish-flashcards:challenge-backup-v5',
  adventureBackup6: 'spanish-flashcards:challenge-backup-v6',
  adventureBackup8: 'spanish-flashcards:challenge-backup-v8',
};

// The text as it was saved, or null.
export function readText(key) {
  try {
    return localStorage.getItem(key);
  } catch (error) {
    return null;
  }
}

// What was saved, or null when there is nothing or it can't be read.
export function readSaved(key) {
  try {
    return JSON.parse(readText(key));
  } catch (error) {
    return null;
  }
}

export function writeText(key, text) {
  try {
    localStorage.setItem(key, text);
    return true;
  } catch (error) {
    return false;
  }
}

export const writeSaved = (key, value) => writeText(key, JSON.stringify(value));

// A copy of an old save, made once and never written over.
export const backUp = (key, text) => (readText(key) ? true : writeText(key, text));

export function removeSaved(key) {
  try {
    localStorage.removeItem(key);
  } catch (error) {}
}
