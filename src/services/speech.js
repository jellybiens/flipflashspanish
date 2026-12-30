// Spanish read aloud by the voice of the device. Nothing is sent or loaded: a voice that is on the device itself goes
// first, so it also works offline.

import { isLatin } from '../core/region.js';
import { settings } from './settings.js';
import { Sounds } from './sounds.js';

const synth = typeof speechSynthesis === 'undefined' ? null : speechSynthesis;
let now = null, soon = 0; // now: some browsers forget what is being said unless somebody holds on to it

function spanishVoice() {
  const voices = synth.getVoices().filter((v) => /^(es|spa)([-_]|$)/i.test(v.lang)); // some phones say "spa_ESP"
  const near = (v) => /^(es|spa)[-_]ES/i.test(v.lang) !== isLatin(); // Spain has one voice of its own, the others are all from America
  return voices.find((v) => v.localService && near(v)) || voices.find((v) => v.localService) || voices.find(near) || voices[0];
}

// One recording that somebody waits for: a question that is heard. Some phones never say that they have begun or are done, so it is looked at too.
const LOOK = 250, START = 4000, LONGEST = 30000; // ms
let waited = null;
function settle(how) {
  if (!waited) return;
  const w = waited;
  waited = null;
  clearInterval(w.look);
  Sounds.hushed(false);
  if (how === 'fail') w.fail();
  else w.end();
}
export const Speech = {
  supported: !!synth,
  // whether there is a voice that speaks Spanish. null: there is no telling (some phones name their voices late, or never)
  spanish: () => (!synth ? false : synth.getVoices().length ? !!spanishVoice() : null),
  // start(), then end() or fail(), whatever happens. All other sounds are low while it speaks. Only one at a time: another one, or stop(), ends it.
  hear(text, { slow = false, start = () => {}, end = () => {}, fail = end } = {}) {
    this.stop();
    if (!this.say(text, slow)) return void fail();
    const said = now, since = Date.now(), mine = (waited = { end, fail, look: 0 });
    let begun = 0, quiet = 0;
    const begin = () => { if (waited === mine && !begun) { begun = Date.now(); Sounds.hushed(true); start(); } };
    said.onstart = begin;
    said.onend = () => waited === mine && settle('end');
    said.onerror = () => waited === mine && settle(begun ? 'end' : 'fail');
    mine.look = setInterval(() => {
      if (synth.speaking) begin();
      quiet = synth.speaking || synth.pending ? 0 : quiet + 1;
      if (begun ? quiet > 1 || Date.now() - begun > LONGEST : Date.now() - since > START) settle(begun ? 'end' : 'fail');
    }, LOOK);
  },
  // after: when what is being said now is over, instead of cutting it short. Gives false when this device can't say it
  say(text, slow = false, after = false) {
    if (!synth) return false;
    const voice = spanishVoice();
    if (!voice && synth.getVoices().length) return false; // voices, but none that speaks Spanish
    const busy = !after && (synth.speaking || synth.pending);
    if (!after) this.stop();
    const said = new SpeechSynthesisUtterance(text.replace(/ →/g, ',').replace(/___|…/g, ' ').replace(/^el\/la /, 'el '));
    said.lang = voice && /^es/i.test(voice.lang) ? voice.lang.replace('_', '-') : isLatin() ? 'es-MX' : 'es-ES'; // some phones only name their voices later
    if (voice) said.voice = voice;
    said.rate = slow ? 0.55 : 0.9;
    now = said;
    // Android swallows what comes in the same breath as a cancel
    if (busy) soon = setTimeout(() => synth.speak(now), 60);
    else synth.speak(said);
    if (synth.paused) synth.resume();
    return true;
  },
  // In a lesson: only for those who want it.
  lesson(text, after) {
    if (settings.voice) this.say(text, false, after);
  },
  stop() {
    clearTimeout(soon);
    if (synth && (synth.speaking || synth.pending)) synth.cancel();
    settle('end');
  },
};
if (synth) synth.getVoices(); // the first call only makes the browser look for them
