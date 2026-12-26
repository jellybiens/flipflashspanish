// Spanish read aloud by the voice of the device. Nothing is sent or loaded: a voice that is on the device itself goes
// first, so it also works offline.

const synth = typeof speechSynthesis === 'undefined' ? null : speechSynthesis;

function spanishVoice() {
  const voices = synth.getVoices().filter((v) => /^es([-_]|$)/i.test(v.lang));
  return voices.find((v) => v.localService && /^es[-_]ES/i.test(v.lang)) || voices.find((v) => v.localService) || voices[0];
}

export const Speech = {
  supported: !!synth,
  // false when this device can't say it
  say(text, slow = false) {
    if (!synth) return false;
    const voice = spanishVoice();
    if (!voice && synth.getVoices().length) return false; // voices, but none that speaks Spanish
    if (synth.speaking || synth.pending) synth.cancel();
    const said = new SpeechSynthesisUtterance(text.replace(/ →/g, ',').replace(/___|…/g, ' ').replace(/^el\/la /, 'el '));
    said.lang = voice ? voice.lang.replace('_', '-') : 'es-ES'; // some phones only name their voices later
    if (voice) said.voice = voice;
    said.rate = slow ? 0.55 : 0.9;
    synth.speak(said);
    return true;
  },
  stop() {
    if (synth && (synth.speaking || synth.pending)) synth.cancel();
  },
};
if (synth) synth.getVoices(); // the first call only makes the browser look for them
