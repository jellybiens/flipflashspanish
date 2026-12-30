// Developer Mode: everything open, played in a copy that is never saved.

import { changeSetting, settings } from '../../services/settings.js';
import { setRadio, wireRadioGroup } from '../../shared/dom.js';
import { CH_OUTFITS, chHeroSheet, chOutfit, chOutfitOpen } from './arcade/outfits.js';
import { chStill } from './arcade/sprites.js';
import { chForgetMist } from './map/clouds.js';
import { chArcade, chDev, chKeepArcade, chPlayCopy, chRememberDev } from './save.js';

export function chSetDev(on) {
  if (chPlayCopy(on)) chForgetMist();
  chRememberDev(on);
  document.documentElement.classList.toggle('is-dev', on);
  document.getElementById('dev-badge').hidden = !on;
  document.getElementById('dev-switch').setAttribute('aria-checked', String(on));
  chShowArcade();
}
// The switch for the arcade lessons is only there while Developer Mode is on.
const chKnights = document.getElementById('opt-knight');
wireRadioGroup(chKnights, (value) => {
  changeSetting('knight', value);
  chShowHero();
});
const chOutfits = document.getElementById('opt-outfit');
wireRadioGroup(chOutfits, (value) => {
  changeSetting('outfit', value);
  chShowHero();
});
// Both as they are: the bodies in the chosen clothes, the clothes on the chosen body. A lesson that is open takes it at the next one.
function chShowHero() {
  const worn = chOutfit(), face = (outfit, body) => chStill(chHeroSheet(outfit, body), 'stand', 62, 94);
  chKnights.querySelectorAll('.option-card').forEach((e) => (e.firstChild.innerHTML = face(worn, e.dataset.value)));
  chOutfits.innerHTML = CH_OUTFITS.map((o) => {
    const open = chOutfitOpen(o);
    return `<button type="button" class="option-card${open ? '' : ' is-locked'}" role="radio" data-value="${o.id}"${open ? '' : ' disabled'}><span class="knight-face" aria-hidden="true">${face(o.id)}</span><span>${o.en}</span><small>${open ? (o.id === worn ? 'Selected' : 'Unlocked') : 'Locked'}</small>${open ? '' : `<small>${o.unlock}</small>`}</button>`;
  }).join('');
  setRadio(chKnights, settings.knight);
  setRadio(chOutfits, worn);
}
const chArcadeSwitch = document.getElementById('arcade-switch');
function chShowArcade() {
  chArcadeSwitch.hidden = !chDev();
  chArcadeSwitch.setAttribute('aria-checked', String(chArcade()));
  chKnights.parentElement.hidden = !chArcade();
  if (!chArcade()) return;
  chShowHero();
}
export function chSetArcade(on) {
  chKeepArcade(on);
  chShowArcade();
}
chArcadeSwitch.addEventListener('click', () => chSetArcade(!chArcade()));
