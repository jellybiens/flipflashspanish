// Settings: the switches, and clearing the scores.

import './appearance.js';
import './verbs/index.js';
import { Haptics } from '../../services/haptics.js';
import { changeSetting, settings } from '../../services/settings.js';
import { Sounds } from '../../services/sounds.js';
import { Speech } from '../../services/speech.js';
import { KEYS, removeSaved } from '../../services/storage.js';
import { el, setRadio, wireRadioGroup } from '../../shared/dom.js';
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
const voiceSwitch = document.getElementById('voice-switch');
voiceSwitch.setAttribute('aria-checked', String(Speech.supported && settings.voice));
if (!Speech.supported) {
  voiceSwitch.disabled = true;
  document.getElementById('voice-sub').textContent = 'This device or browser cannot speak.';
}
voiceSwitch.addEventListener('click', () => {
  changeSetting('voice', !settings.voice);
  voiceSwitch.setAttribute('aria-checked', String(settings.voice));
  if (settings.voice) Speech.lesson('¡Hola!');
  else Speech.stop();
});
// ---- Questions that are heard ----
const listeningSwitch = document.getElementById('listening-switch'), listeningAgain = document.getElementById('listening-again');
function showListening() {
  const can = Speech.spanish();
  listeningSwitch.setAttribute('aria-checked', String(settings.listening));
  document.getElementById('listening-status').textContent = can ? '' : can === null ? 'No voice has been found on this device yet.' : 'Listening questions need a Spanish voice installed on your device. You can continue playing normally without them.';
  listeningAgain.hidden = !!can;
}
whenShown(el.stepOptions, showListening);
showListening();
listeningSwitch.addEventListener('click', () => {
  changeSetting('listening', !settings.listening);
  showListening();
});
listeningAgain.addEventListener('click', () => {
  showListening();
  if (Speech.spanish()) Speech.say('¡Hola!');
});
// ---- Spain or Latin America ----
const region = document.getElementById('opt-region');
function showRegion() {
  setRadio(region, settings.region);
  document.getElementById('region-status').textContent = settings.region === 'latin' ? 'Words like “carro” and “jugo”. “Ustedes” for a group, and “vos” beside “tú”.' : 'Words like “coche” and “zumo”, and “vosotros” for a group of friends.';
}
showRegion();
wireRadioGroup(region, (value) => {
  changeSetting('region', value);
  showRegion();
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
