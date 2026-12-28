// The Spanish words of the demos, spoken beforehand, so that they are heard on every phone, also where a page may not use the
// phone's own voice. clips: { word: a short mp3 as base64 }, made by make-voice.sh.
let ctx = null, until = 0, now = [];
const ready = new Map();
export function speaker(clips) {
  const key = (text) => text.toLowerCase().replace(/[¿?¡!.,…]/g, '').trim();
  const load = (k) => { if (!ready.has(k)) ready.set(k, ctx.decodeAudioData(Uint8Array.from(atob(clips[k]), (c) => c.charCodeAt(0)).buffer)); return ready.get(k); };
  let turn = 0;
  // after: when what is being said now is over, instead of cutting it short. A sentence without a clip is said word by word.
  function say(text, after = false) {
    const whole = key(text), list = clips[whole] ? [whole] : whole.split(/\s+/).filter((k) => clips[k]);
    if (!list.length) { say.missed.push(whole); return false; }
    ctx ||= new (globalThis.AudioContext || globalThis.webkitAudioContext)();
    if (ctx.state !== 'running') ctx.resume();
    const mine = after ? turn : ++turn;
    Promise.all(list.map(load)).then((sounds) => {
      if (turn !== mine) return; // another word has been touched meanwhile
      if (!after) say.hush();
      let at = Math.max(ctx.currentTime, until + (after ? 0.12 : 0));
      sounds.forEach((sound) => {
        const from = ctx.createBufferSource(), loud = ctx.createGain();
        from.buffer = sound; loud.gain.value = 1.6;
        from.connect(loud).connect(ctx.destination);
        from.start(at);
        at = until = at + sound.duration;
        now.push(from);
      });
      say.said.push(whole);
    }, () => list.forEach((k) => ready.delete(k)));
    return true;
  }
  say.hush = () => { now.forEach((from) => { try { from.stop(); } catch { /* it is over already */ } }); now = []; until = 0; };
  Object.assign(say, { said: [], missed: [] }); // for the checks
  return say;
}
