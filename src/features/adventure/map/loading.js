// The screen before the map is there: nobody sees it come together piece by piece.

import { chIcon } from '../../../shared/icons.js';
import { chReduced } from '../../../shared/dom.js';
import { chs } from '../../../shared/language/text.js';
import { chLife } from './sprites.js';
import { chMapEls } from './state.js';
import { chArt } from './tiles.js';
import { chArtState } from './world-pictures.js';

// ms: how long it stays at least, that it does not flash; how long at most, on a bad line or without one: then the map opens
// with what there is and the rest follows; how long it takes to fade (as in map.css)
export const CH_LOADING = { least: 500, most: 15000, fade: 260 };
let whole = false, wait = 0; // the map has been seen whole; after that it stays, whatever is painted anew
const cover = document.getElementById('ch-map-loading');

// How much is there, 0 to 1: the pictures of the open worlds, what moves in them, and the squares of land on the screen
function chLoadedPart() {
  const lands = Object.values(chArtState), life = chLife.loaded(), tiles = chArt.loaded();
  const there = lands.filter((s) => s !== 'loading').length * 4 + life.there + (lands.includes('loading') ? 0 : tiles.there);
  return there / (lands.length * 4 + life.all + tiles.all);
}
// Covers the map until it is whole, then goes on. Closed before that, it covers it again the next time.
export function chWhenWhole(then) {
  clearTimeout(wait);
  if (whole) return then();
  const t0 = performance.now();
  let most = 0;
  cover.innerHTML = `<div class="ch-loading-icons">${['outfit-knight', 'outfit-pirate', 'outfit-caveman'].map(chIcon).join('')}</div><p>${chs('mapLoading')}</p><div class="ch-loading-bar"><i></i></div>`;
  cover.hidden = false;
  cover.classList.remove('is-done');
  chMapEls.vp.classList.add('is-loading');
  const look = () => {
    if (chMapEls.step.hidden) return;
    const ms = performance.now() - t0, part = chLoadedPart();
    most = Math.max(most, part); // it never goes back
    /** @type {HTMLElement} */ (cover.querySelector('.ch-loading-bar i')).style.width = `${Math.round(most * 100)}%`;
    if ((part < 1 || ms < CH_LOADING.least) && ms < CH_LOADING.most) return void (wait = setTimeout(look, 50));
    whole = true;
    chMapEls.vp.classList.remove('is-loading');
    cover.classList.add('is-done');
    wait = setTimeout(() => (cover.hidden = true), chReduced() ? 0 : CH_LOADING.fade);
    then();
  };
  look();
}
