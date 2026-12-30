// Developer Mode: everything open, played in a copy that is never saved.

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
const chArcadeSwitch = document.getElementById('arcade-switch');
function chShowArcade() {
  chArcadeSwitch.hidden = !chDev();
  chArcadeSwitch.setAttribute('aria-checked', String(chArcade()));
}
export function chSetArcade(on) {
  chKeepArcade(on);
  chShowArcade();
}
chArcadeSwitch.addEventListener('click', () => chSetArcade(!chArcade()));
