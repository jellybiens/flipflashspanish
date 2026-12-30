// The settings of the app: colours, language, sound, haptics.

import { useRegion } from '../core/region.js';
import { KEYS, readSaved, writeSaved } from './storage.js';

export const THEMES = [
  { key: 'classic', name: 'Classic', blurb: 'The original soft pastel look.' },
  { key: 'paper', name: 'Paper', blurb: 'Warm cream with low blue light. Less glare for long sessions.' },
  { key: 'calm', name: 'Calm', blurb: 'Cool, muted blue-grey. Low stimulation to help you focus.' },
  { key: 'mint', name: 'Mint', blurb: 'A pale green wash. Restful and easy on the eyes.' },
  { key: 'contrast', name: 'High contrast', blurb: 'Maximum text contrast for the clearest reading.' },
  { key: 'lavender', name: 'Lavender', blurb: 'A pale violet wash. Calm with a touch of colour.' },
  { key: 'apricot', name: 'Apricot', blurb: 'A pale orange wash. Warm and gentle.' },
  { key: 'newsprint', name: 'Newsprint', blurb: 'Greyscale with a serif face, like a newspaper. No colour to distract.' },
  { key: 'rose', name: 'Rose', blurb: 'A pale pink-red wash. Warm and friendly.' },
  { key: 'cvd', name: 'Colour-blind safe', blurb: 'Blue and orange score colours instead of red and green.' },
  { key: 'pop', name: 'Pop art', blurb: 'Comic-book halftone, bold outlines.' },
  { key: 'pirate', name: 'Pirate', blurb: 'Parchment, wood and gold.' },
  { key: 'space', name: 'Space age', blurb: 'Retro sci-fi poster stripes.' },
  { key: 'steampunk', name: 'Steampunk', blurb: 'Brass gears on navy panels.' },
];

export const settings = (() => {
  const saved = readSaved(KEYS.settings) || {};
  return {
    mode: ['light', 'dark', 'system'].includes(saved.mode) ? saved.mode : 'system',
    theme: THEMES.some((th) => th.key === saved.theme) ? saved.theme : 'classic',
    lang: saved.lang === 'es' ? 'es' : 'en',
    haptics: saved.haptics !== false,
    sounds: saved.sounds !== false,
    voice: saved.voice !== false, // says the Spanish words in lessons
    listening: saved.listening !== false, // questions that are heard instead of read
    region: saved.region === 'latin' ? 'latin' : 'spain', // which Spanish
    knight: saved.knight === 'woman' ? 'woman' : 'man', // who walks through the arcade lessons
    outfit: typeof saved.outfit === 'string' ? saved.outfit : 'knight', // and in which clothes (adventure/arcade/outfits.js)
    remindersOff: Array.isArray(saved.remindersOff) ? saved.remindersOff.filter((x) => typeof x === 'string') : [], // see chReminderId
  };
})();

useRegion(settings.region);

export function changeSetting(name, value) {
  settings[name] = value;
  if (name === 'region') useRegion(value);
  writeSaved(KEYS.settings, settings);
}
