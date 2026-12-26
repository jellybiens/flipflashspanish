// Developer Mode: everything open, played in a copy that is never saved.

import { chForgetMist } from './map/clouds.js';
import { chPlayCopy, chRememberDev } from './save.js';

export function chSetDev(on) {
  if (chPlayCopy(on)) chForgetMist();
  chRememberDev(on);
  document.documentElement.classList.toggle('is-dev', on);
  document.getElementById('dev-badge').hidden = !on;
  document.getElementById('dev-switch').setAttribute('aria-checked', String(on));
}
