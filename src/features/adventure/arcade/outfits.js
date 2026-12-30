// What the hero of the arcade lessons wears. Every outfit has every move of every world (_sprites/make/heroes.py), for the man and the woman, so it can be worn anywhere.
// What is open is never written down: it follows from the worlds that have been won, so whoever won one before there were outfits has it too.
// It is chosen on the map (map/wardrobe.js). A new one: docs/outfits.md.

import { settings } from '../../../services/settings.js';
import { chBossDone, chData, chDev } from '../save.js';

// world: the one it belongs to, and whose number it says while it is locked; after: the world before that, whose boss opens both
export const CH_OUTFITS = [
  { id: 'knight', en: 'Knight', es: 'Caballero', world: 1 },
  { id: 'pirate', en: 'Pirate', es: 'Pirata', world: 2, after: 'w1' },
  { id: 'caveman', en: 'Caveman', es: 'Cavernícola', world: 3, after: 'w2' },
  { id: 'scifi', en: 'Sci-fi', es: 'Ciencia ficción', world: 5, after: 'w4' },
  { id: 'snow', en: 'Snow', es: 'Nieve', world: 8, after: 'w7' },
];
const won = (o) => !o.after || chBossDone(`wb3:${o.after}`);
// asPlayer: as if there were no Developer Mode, in which everything is open
export const chOutfitOpen = (o, asPlayer) => won(o) || (chDev() && !asPlayer);
// One that is locked, or that is not there any more, is not worn; the choice stays as it was made.
export const chOutfit = () => (CH_OUTFITS.find((o) => o.id === settings.outfit && chOutfitOpen(o)) || CH_OUTFITS[0]).id;
export const chBody = () => (settings.knight === 'woman' ? 'woman' : 'man');

// The outfit that came with a world and that nobody has heard of yet: the last one, if there are several. Never in Developer Mode, where nothing is new.
export const chNewOutfit = () => (chDev() ? null : CH_OUTFITS.filter((o) => o.after && won(o) && !chData.tips[`outfit:${o.id}`]).pop() || null);
export const chOutfitsTold = () => CH_OUTFITS.filter((o) => o.after && won(o)).map((o) => `outfit:${o.id}`);

// The sheets: the first world was drawn with the knight in it and the second with the pirate, and there they are just called man and woman.
const sheet = (at, outfit, body) => (outfit === at ? body : `${outfit}-${body}`);
export const chHeroSheet = (outfit = chOutfit(), body = chBody()) => sheet('knight', outfit, body); // sprite-data.js
export const chHeroCrew = (outfit = chOutfit(), body = chBody()) => sheet('pirate', outfit, body); // pirate/crew-data.js
