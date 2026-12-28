// The Spanish words of the demos, spoken beforehand, so that they are heard on every phone, also where a page may not use the
// phone's own voice. clips: { word: a short mp3 as base64 }, made by make-voice.sh.
let ctx = null, last = null;
const ready = new Map();
export function speaker(clips) {
  const key = (text) => text.toLowerCase().replace(/[¿?¡!.,…]/g, '').trim();
  return function say(text) {
    const k = key(text), data = clips[k];
    if (!data) return false;
    ctx ||= new (globalThis.AudioContext || globalThis.webkitAudioContext)();
    if (ctx.state !== 'running') ctx.resume();
    if (!ready.has(k)) ready.set(k, ctx.decodeAudioData(Uint8Array.from(atob(data), (c) => c.charCodeAt(0)).buffer));
    const mine = (last = {});
    ready.get(k).then((sound) => {
      if (last !== mine) return; // another word has been touched meanwhile
      if (say.now) try { say.now.stop(); } catch { /* it is over already */ }
      const from = (say.now = ctx.createBufferSource()), loud = ctx.createGain();
      from.buffer = sound; loud.gain.value = 1.6;
      from.connect(loud).connect(ctx.destination);
      from.start();
      (say.said ||= []).push(k); // for the checks
    }, () => ready.delete(k));
    return true;
  };
}
