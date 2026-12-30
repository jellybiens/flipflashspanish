// What one hears of the pirates, by the move that begins (noises.js): the name of the noise, and how much higher it is than it is written.

const HERO = {
  jump: 'jump', drawsword: 'spikes-up', sheathe: 'spikes-down', slash1: 'sword', slash2: 'sword', slash3: 'sword-heavy', miss: 'sword', parry: 'parry', dodgesword: 'dash', dodge: 'dash', duck: 'dash',
  shot: 'hurt', hurt: 'hurt', hurtsword: 'hurt', blasted: 'hurt', getup: 'rise', upsword: 'rise', sootyup: 'rise', fall: 'fall', edge: 'hurt', climb: 'climb', climbsea: 'climb', grab: 'rope', letgo: 'jump',
  draw: 'bow-draw', bottle: 'whirl', toss: 'whirl', confused: 'stumble', cracker: 'whirl', kick: 'whirl', bitten: 'hurt', robbed: 'stumble', cheer: 'cheer', cheersword: 'cheer', beaten: 'collapse', stumble: 'stumble',
};
const FISH = { hit: 'goblin-hurt', fall: 'goblin-down', collapse: 'goblin-down', laugh: 'goblin-laugh', cheeky: 'goblin-laugh', jump: 'jump', bite: 'wolf-bite', kick: 'kick', lift: 'goblin', swing: 'sword-heavy', blow: 'sword-heavy', charge: 'goblin', trip: 'land', panic: 'goblin-hurt', light: 'fuse' };
const VOICES = { goby: 1.5, lantern: 1.15, bomber: 1.2, fishman: 1, corsair: 0.85, clumsy: 0.65, hammerhead: 0.55, captain: 0.8 };
const OTHERS = {
  captain: { laugh: 'wizard-laugh', draw: 'bow-draw', hatoff: 'goblin-hurt', runbald: 'goblin-hurt' },
  mermaid: { leap: 'splash', sing: 'song', bite: 'wolf-bite', laugh: ['wizard-laugh', 1.8], kicked: 'shriek', dive: 'jump' },
  parrot: { squawk: 'squawk', hover: 'squawk', flap: 'squawk' },
  chest: { open: ['wolf-growl', 1.5], snap: 'snap', chew: ['wolf-bite', 0.9], rattle: 'snap', laugh: ['goblin-laugh', 0.8] },
  cannon: { shiver: 'fuse' },
};
const THINGS = { splash: 'splash', muzzle: 'shot', twang: 'arrow', boom: 'boom', bang: 'boom', smash: 'glass', splat: ['snap', 1.4], puff: 'land', coin: 'coin', ooze: 'potion', 'fly-desert': 'sling', 'fly-mystic': 'spell', 'fly-ki': 'fire', 'fly-diver': 'arrow', 'fly-candy': ['shot', 1.5] };
const pair = (v, up = 1) => (Array.isArray(v) ? v : [v, up]);
export const chHeardOf = (who, move) => {
  if (/(^|-)(man|woman)$/.test(who)) return pair(HERO[move]);
  if (who === 'props') return pair(THINGS[move.replace(/-(man|woman)$/, '')]);
  const own = OTHERS[who];
  return pair((own && own[move]) || (VOICES[who] && FISH[move]), VOICES[who]);
};
