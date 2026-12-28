// Developer Mode: everything open, played in a copy that is never saved.

import { changeSetting, settings } from '../../services/settings.js';
import { setRadio, wireRadioGroup } from '../../shared/dom.js';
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
  setRadio(chKnights, value);
});
const chArcadeSwitch = document.getElementById('arcade-switch');
function chShowArcade() {
  chArcadeSwitch.hidden = !chDev();
  chArcadeSwitch.setAttribute('aria-checked', String(chArcade()));
  chKnights.parentElement.hidden = !chArcade();
  if (!chArcade()) return;
  chKnights.querySelectorAll('.option-card').forEach((e) => (e.firstChild.innerHTML ||= chStill(e.dataset.value, 'stand', 62, 94)));
  setRadio(chKnights, settings.knight);
}
export function chSetArcade(on) {
  chKeepArcade(on);
  chShowArcade();
}
chArcadeSwitch.addEventListener('click', () => chSetArcade(!chArcade()));
