// What the hero of the arcade lessons wears. Every outfit has every move of every world (_sprites/make/heroes.py), for the man and the woman, so it can be worn anywhere.
// What is open is never written down: it follows from the worlds that have been won, so whoever won one before there were outfits has it too.
// A new one: docs/outfits.md.

import { settings } from '../../../services/settings.js';
import { chBossDone, chDev } from '../save.js';

// after: the world whose boss has to be beaten. unlock: what it says while it is locked
export const CH_OUTFITS = [
  { id: 'knight', en: 'Knight', es: 'Caballero' },
  { id: 'pirate', en: 'Pirate', es: 'Pirata', after: 'w1', unlock: 'Complete World 1 to unlock.' },
];
export const chOutfitOpen = (o) => !o.after || chDev() || chBossDone(`wb3:${o.after}`);
// One that is locked, or that is not there any more, is not worn; the choice stays as it was made.
export const chOutfit = () => (CH_OUTFITS.find((o) => o.id === settings.outfit && chOutfitOpen(o)) || CH_OUTFITS[0]).id;
export const chBody = () => (settings.knight === 'woman' ? 'woman' : 'man');
export const chOutfitAfter = (world) => CH_OUTFITS.find((o) => o.after === world);

// The sheets: the first world was drawn with the knight in it and the second with the pirate, and there they are just called man and woman.
const sheet = (at, outfit, body) => (outfit === at ? body : `${outfit}-${body}`);
export const chHeroSheet = (outfit = chOutfit(), body = chBody()) => sheet('knight', outfit, body); // sprite-data.js
export const chHeroCrew = (outfit = chOutfit(), body = chBody()) => sheet('pirate', outfit, body); // pirate/crew-data.js
