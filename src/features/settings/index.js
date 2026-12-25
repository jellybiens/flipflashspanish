// Settings: the switches, and clearing the scores.

import './appearance.js';
import './verbs/index.js';
import { Haptics } from '../../services/haptics.js';
import { changeSetting, settings } from '../../services/settings.js';
import { Sounds } from '../../services/sounds.js';
import { KEYS, removeSaved } from '../../services/storage.js';
import { el, setRadio } from '../../shared/dom.js';
import { whenShown } from '../../shared/navigation.js';

function syncOptionsMenu() {
  setRadio(document.getElementById('opt-mode'), settings.mode);
  setRadio(document.getElementById('opt-theme'), settings.theme);
  disarmClearScores();
  document.getElementById('clear-status').textContent = '';
}

whenShown(el.stepOptions, syncOptionsMenu);

// ---- Clear score data (two taps, so it can't happen by accident) ----
let clearTimer = null;
function disarmClearScores() {
  const btn = document.getElementById('clear-scores');
  btn.classList.remove('is-armed');
  btn.textContent = 'Clear score data';
  clearTimeout(clearTimer);
}
function onClearScores() {
  const btn = document.getElementById('clear-scores');
  const status = document.getElementById('clear-status');
  if (!btn.classList.contains('is-armed')) {
    btn.classList.add('is-armed');
    btn.textContent = 'Tap again to erase all scores';
    status.textContent = '';
    clearTimeout(clearTimer);
    clearTimer = setTimeout(disarmClearScores, 5000);
    return;
  }
  removeSaved(KEYS.progress);
  disarmClearScores();
  status.textContent = 'Score data cleared. Every word is back to not yet practised.';
}
const soundSwitch = document.getElementById('sound-switch');
soundSwitch.setAttribute('aria-checked', String(settings.sounds));
soundSwitch.addEventListener('click', () => {
  changeSetting('sounds', !settings.sounds);
  soundSwitch.setAttribute('aria-checked', String(settings.sounds));
  Sounds.right(); // a sample when switched on; silent when switched off
});
const hapticSwitch = document.getElementById('haptic-switch');
hapticSwitch.setAttribute('aria-checked', String(Haptics.supported && settings.haptics));
if (!Haptics.supported) {
  hapticSwitch.disabled = true;
  document.getElementById('haptic-sub').textContent = 'This device or browser cannot vibrate.';
}
hapticSwitch.addEventListener('click', () => {
  changeSetting('haptics', !settings.haptics);
  hapticSwitch.setAttribute('aria-checked', String(settings.haptics));
  Haptics.success(); // a sample when switched on; silent when switched off
});
document.getElementById('clear-scores').addEventListener('click', onClearScores);
