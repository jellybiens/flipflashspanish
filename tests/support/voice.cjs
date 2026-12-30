// A Spanish voice for the browser of the tests, which has none: it writes down what it says and takes `window.sayMs` for it.
// window.voices can be changed; window.mute: it never begins.
exports.addVoice = (page, lang = 'es-ES') => page.addInitScript((lang) => {
  let timer = 0, now = null;
  window.said = [];
  window.sayMs = 600;
  window.mute = false;
  window.voices = lang ? [{ lang, localService: true, name: 'v' }] : [{ lang: 'en-GB', localService: true, name: 'e' }];
  const s = {
    speaking: false, pending: false, addEventListener() {}, getVoices: () => window.voices,
    cancel() { clearTimeout(timer); const was = now; now = null; s.speaking = false; if (was && was.onend) was.onend(); },
    speak(u) {
      window.said.push([u.text, u.rate]);
      if (window.mute) return;
      now = u;
      s.speaking = true;
      setTimeout(() => u.onstart && u.onstart(), 0);
      timer = setTimeout(() => { now = null; s.speaking = false; if (u.onend) u.onend(); }, window.sayMs);
    },
  };
  Object.defineProperty(window, 'speechSynthesis', { value: s });
  window.SpeechSynthesisUtterance = function (t) { this.text = t; };
}, lang);
