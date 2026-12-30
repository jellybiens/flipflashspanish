// The scenery of the arcade lessons, by world. Everything is measured in units of the stage, which are bigger or smaller by
// the screen. The grass begins at 120, wherever that is on the screen; above it is sky, as much as there is room, and
// below it the ground. Each layer is a strip that repeats, and moves at its own speed, the
// nearer the faster: that gives the depth. deep: repeats downwards too. drift: also moves
// by itself, once round in so many seconds. The strips are made by _sprites/make/scenery.py.
// Where the lesson is on the map changes what is there: the places have layers of their own, by _sprites/make/places.py and pirate_places.py.

import { CH_LAYERS, CH_LIVE, CH_PLACES, CH_COASTS } from './sprite-data.js';
import { CH_PIXEL } from './sprites.js';

export const CH_STAGE = { grass: 120, hole: 26, deep: 400 }; // hole: how deep one may go into the ground

const LAYERS = ['sky', 'high', 'clouds', 'peaks', 'hills', 'wood', 'forest', 'soil', 'road', 'roadside'];
const CH_THEMES = {
  medieval: { sky: '#63b4ee', layers: LAYERS, sign: 'assets/arcade/sign-medieval.webp', hung: 'assets/arcade/hung-medieval.webp' },
  pirate: { sky: '#63b4ee', layers: LAYERS, sign: 'assets/arcade/sign-pirate.webp', hung: 'assets/arcade/hung-pirate.webp', all: 'pirate', crew: true }, // all: the place whose layers the whole world has, unless a place has its own; crew: who walks there has a stage of its own (pirate/); sign, hung: the board of the question, and the rope or chain it hangs from (_sprites/make/signs.py)
};
// The lessons by what is near them on the map. A lesson that is not here has the open fields.
const CH_WHERE = {
  village: ['words:subject', 'verbs:1'],
  castle: ['words:articles', 'verbs:2', 'words:basic', 'bonus:castle'],
  river: ['words:people', 'words:family', 'verbs:3'],
  tree: ['words:connectors', 'words:age', 'cut:1a'],
  mountains: ['words:greetings', 'words:numbers', 'verbs:4', 'cut:1b'],
  mine: ['pres-irr', 'cp3:w1', 'bonus:mine'],
  waterfall: ['pres-reg'],
  'dragon-far': ['prog-reg'],
  dragon: ['mix:1b', 'wb3:w1'],
  // the Pirate Archipelago
  beach: ['verbs:5'],
  jetty: ['words:possessives'],
  town: ['pres-stem'],
  lagoon: ['words:relatives', 'words:home'],
  isles: ['cut:2a'],
  lighthouse: ['verbs:6', 'tb-1'],
  cliffs: ['mix:2a', 'words:fashion', 'verbs:7', 'cut:2b'],
  wreck: ['words:colours'],
  ruins: ['words:animals', 'prog-irr'],
  treasure: ['words:size', 'words:demonstratives'],
  skull: ['cp3:w2', 'bonus:skull'],
  kraken: ['mix:2b', 'wb3:w2'],
};
// Where a dragon flies past now and then: how high, how big and how often, in seconds.
const CH_DRAGON = { waterfall: [24, 0.45, 40], 'dragon-far': [14, 0.7, 30], dragon: [6, 1, 24] };
// Some lessons of the pirate world lie on an island. The others are in the open sea: there one is on board a ship, and sees the islands of the place go by
const CH_ASHORE = ['verbs:5', 'words:possessives', 'words:home', 'words:fashion', 'words:demonstratives', 'verbs:7', 'words:colours', 'prog-irr', 'cp3:w2', 'bonus:skull', 'mix:2b', 'wb3:w2']; // (the kraken has a ship of its own)
// What a hole is dug in (pirate/road.js)
const CH_GROUND = { ship: 'deck', kraken: 'night', skull: 'dusk', jetty: 'planks', beach: 'sand', wreck: 'sand', treasure: 'sand' };
const CH_BY_THE_SEA = ['ship', 'kraken', 'jetty']; // the water is right behind the road; elsewhere there are houses, rocks and a beach between, so who leaps into it looks smaller (coast.far)
export const chPlaceOf = (lesson) => Object.keys(CH_WHERE).find((k) => CH_WHERE[k].includes(lesson)) || '';

const chSized = (l) => ({ ...l, w: l.w * CH_PIXEL, h: l.h * CH_PIXEL });
// The other worlds have the scenery of the first until they get their own.
// dark: the sky needs light letters
export function chThemeOf(world, lesson) {
  const { sky, layers, all, crew, sign, hung } = CH_THEMES[{ w1: 'medieval', w2: 'pirate' }[world]] || CH_THEMES.medieval, place = chPlaceOf(lesson), road = crew && !CH_ASHORE.includes(lesson) ? 'ship' : place;
  const own = { ...CH_PLACES[all], ...CH_PLACES[place], ...CH_PLACES[road] };
  return { place, crew, road, sign, hung, ground: CH_GROUND[road] || 'earth', coast: CH_COASTS[road] && { ...CH_COASTS[road], far: CH_BY_THE_SEA.includes(road) ? 0.55 : 0.45 }, sea: road === 'jetty' ? 'road' : 'forest', dark: !!own.air, sky: own.air || sky, layers: layers.map((id) => chSized({ ...CH_LAYERS[id], ...own[id] })), dragon: CH_DRAGON[place] };
}
export const chLayerImage = (l) => `url("${l.src}")`;

// ---- what moves in the scenery ----
// It is all style: pictures side by side, one after the other. Without motion it is the first of them.
function chLively(what, ms, size = CH_PIXEL) {
  const { src, w, h, n } = CH_LIVE[what], e = document.createElement('i');
  e.className = 'ar-live';
  e.style.cssText = `width:${w * size}px;height:${h * size}px;background:url("${src}") 0 0/${w * n * size}px ${h * size}px;--w:${-w * n * size}px;animation:ar-live ${ms * n}ms steps(${n}) infinite`;
  return e;
}
// On a layer, as often as the layer repeats within so many units.
export function chLayerLife(l, wide) {
  return (l.live || []).flatMap(([what, x, y, ms]) => Array.from({ length: Math.ceil(wide / l.w) + 1 }, (_, i) => {
    const e = chLively(what, ms);
    e.style.left = `${x * CH_PIXEL + i * l.w}px`;
    e.style.top = `${y * CH_PIXEL}px`;
    return e;
  }));
}
export function chDragon([y, size, every]) {
  const e = document.createElement('div');
  e.className = 'ar-dragon';
  e.style.cssText = `top:${y}px;animation-duration:${every}s`;
  e.append(chLively('flying', 120, CH_PIXEL * size));
  return e;
}
