// Who stands in the way in the pirate world, as data; what happens is in scenes.js. The words mean the same as in challenges.js.
//   scene   which scene it is; still: who stands for it in the summary, and what they do there
//   first   how far away the nearest of them begins, reach: how far away the last one still has to be seen
//   middle  a fight at close quarters: how far from the character the middle of it is, which is then the middle of the picture
//   behind  so much room there has to be behind the character, who dodges
//   only    the roads (themes.js) where it comes: the mermaid needs the sea right beside her
//   zoom    0: the camera does not come nearer, because one runs or jumps a long way
//   aims    shoots or throws: these alone come in a Time Attack
//   spares  does no harm: a wrong answer costs no heart (later it should come only now and then)

import { CH_SIGNS } from '../challenges.js';
import { chCrewStill } from './crew.js';

const still = (who, move, at) => ({ picture: () => chCrewStill(who, move, 36, 32, at) });
export const CH_MEETINGS = {
  hole: { name: ['a hole in the ground', 'un agujero en el suelo'], action: ['¡Salta!', 'Jump'], first: 100, reach: 166, zoom: 0, picture: () => chHoleStill },
  small: { most: 0.05, name: ['three cheeky fish', 'tres peces descarados'], action: ['¡Ataca!', 'Attack'], first: 17, reach: 164, middle: 44, ...still('goby', 'idle') },
  fishman: { most: 0.2, name: ['a fish-man', 'un hombre pez'], action: ['¡Ataca!', 'Attack'], first: 40, reach: 96, middle: 34, ...still('fishman', 'idle') },
  barrels: { most: 0.3, name: ['rolling barrels', 'barriles rodantes'], action: ['¡Ataca!', 'Attack'], first: 95, reach: 250, zoom: 0, ...still('props', 'barrel') },
  parrot: { most: 0.3, never: ['skull', 'kraken'], name: ['a thieving parrot', 'un loro ladrón'], action: ['¡Toma!', 'Here you go'], first: 130, reach: 172, ...still('parrot', 'sit') },
  chest: { most: 0.45, name: ['a chest with teeth', 'un cofre con dientes'], action: ['¡Písalo!', 'Stamp on it'], first: 50, reach: 160, middle: 44, ...still('chest', 'gape') },
  clumsy: { most: 0.45, name: ['a clumsy hammerhead', 'un tiburón martillo torpe'], action: ['¡Ataca!', 'Attack'], first: 80, reach: 176, spares: true, ...still('clumsy', 'idle') },
  rope: { most: 0.5, name: ['a gap with a rope', 'un hueco con una cuerda'], action: ['¡Agárrate!', 'Hold on'], first: 70, reach: 190, zoom: 0, picture: () => chRopeStill },
  middle: { most: 0.55, name: ['a fish corsair', 'un corsario pez'], action: ['¡Ataca!', 'Attack'], first: 45, reach: 126, middle: 38, ...still('corsair', 'idle') },
  bomber: { aims: true, most: 0.65, name: ['a bomb fish', 'un pez bombardero'], action: ['¡Dispara!', 'Fire'], first: 125, reach: 212, ...still('bomber', 'fuse') },
  cannon: { aims: true, most: 0.75, never: ['jetty'], name: ['a cannon', 'un cañón'], action: ['¡Lánzala!', 'Throw it'], first: 66, reach: 214, ...still('cannon', 'idle') },
  mermaid: { most: 0.8, only: ['ship', 'kraken', 'jetty'], name: ['a wicked mermaid', 'una sirena malvada'], action: ['¡Toma patada!', 'Take that kick'], first: 80, reach: 232, ...still('mermaid', 'sing') },
  big: { most: 0.95, name: ['a hammerhead', 'un tiburón martillo'], action: ['¡Ataca!', 'Attack'], first: 40, reach: 184, behind: 70, ...still('hammerhead', 'idle') },
  duel: { aims: true, most: 1, name: ['the pirate captain', 'el capitán pirata'], action: ['¡Dispara!', 'Fire'], first: 110, reach: 236, ...still('captain', 'idle') },
};
Object.entries(CH_MEETINGS).forEach(([id, m]) => Object.assign(m, { scene: id, size: [44, 60], room: 40, sign: CH_SIGNS.cut, call: 'tapNow' }));

// two that are no figure: drawn in squares
const sign = (...rects) => `<svg viewBox="0 0 18 16" width="36" height="32" shape-rendering="crispEdges" aria-hidden="true">${rects.map(([x, y, w, h, f]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"/>`).join('')}</svg>`;
const chHoleStill = sign([0, 5, 18, 11, '#94683c'], [0, 5, 18, 2, '#dcb878'], [5, 5, 8, 11, '#1c0f0c'], [4, 7, 1, 9, '#3a2114'], [13, 6, 1, 10, '#3a2114']);
const chRopeStill = sign([2, 0, 14, 2, '#8a5a34'], [8, 2, 2, 9, '#b88a50'], [8, 4, 2, 1, '#8a5c30'], [8, 7, 2, 1, '#8a5c30'], [7, 11, 4, 3, '#d8ac68']);
