// Which Spanish (Spain or Latin America) and the voice in lessons: the switches in Options, and what they change.  npm test region
const { chromium } = require('playwright');
const URL = require('../support/app.cjs').url;
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 360, height: 740 }, hasTouch: true }), p = await ctx.newPage();
  const errs = [], out = process.argv[2];
  let fails = 0;
  const ok = (n, c, x) => { if (!c) fails++; console.log(c ? 'PASS' : 'FAIL', n, c ? '' : JSON.stringify(x === undefined ? null : x).slice(0, 700)); };
  p.on('pageerror', (e) => errs.push(e.message));
  // a voice that only writes down what it is asked to say
  await p.addInitScript(() => {
    window.said = [];
    const voices = ['es-ES', 'es-MX'].map((lang) => ({ lang, name: lang, localService: true }));
    Object.defineProperty(window, 'speechSynthesis', { value: { getVoices: () => voices, speak: (u) => window.said.push([u.text, u.lang]), cancel() {}, addEventListener() {} } });
    window.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
  });
  await p.goto(URL);
  await p.evaluate(() => {
    chSetDev(true);
    Object.keys(CH_S).filter((k) => /^tip/.test(k)).forEach((k) => (chData.tips[k] = true));
    const all = () => CH.itemsFrom('noun', CH_DECKS.nouns.cats(), 'nouns');
    window.play = (id, dir) => { const it = { ...all().find((i) => i.id === id), dir, way: 'the' }, more = { ...all().find((i) => i.es === 'el libro'), dir }; window.said = []; chStart({ makeSession: () => ({ items: [it, more], pool: all(), fallback: [] }), title: '', returnTo: 'map' }); const s = chState.session; if (s.q.id !== it.id) { s.queue = [it.id, more.id]; s.lastId = null; window.said = []; chAsk(); } return s.q; };
    window.ids = () => all().map((i) => i.id).join();
    window.word = (id) => all().find((i) => i.id === id).es;
  });
  const car = 'noun:car|el coche';
  const look = () => p.evaluate((car) => ({ ids: ids(), car: word(car), juice: word('noun:juice|el jugo'), vos: chVerbRows() && Object.keys(CH_DECKS).length && CH_DECKS.grammar.cats().flatMap((c) => c.words).some((w) => /vosotros/.test(w[1])) }), car);
  const spain = await look();
  ok('Spain to begin with: coche, zumo, vosotros', /coche/.test(spain.car) && /zumo/.test(spain.juice) && spain.vos, { ...spain, ids: 0 });

  // the voice: Spanish tiles as they are placed, not when they are taken back; Spanish questions as they appear
  let r = await p.evaluate((car) => { const q = play(car, 'en2es'), before = said.length, t = q.tiles.find((x) => x.text === 'coche'); chPickTile(t.id); return { before, one: said.slice() }; }, car);
  ok('a Spanish word is said when it is placed', r.before === 0 && r.one.length === 1 && r.one[0].join() === 'coche,es-ES', r);
  await p.evaluate(() => { const s = chState.session; document.querySelector('#ch-built button')?.click(); });
  ok('and not when it is taken back', await p.evaluate(() => !chState.session.q.built.length && said.length === 1), await p.evaluate(() => [chState.session.q.built, said]));
  r = await p.evaluate((car) => { const q = play(car, 'es2en'), first = said.slice(), t = q.tiles.find((x) => x.text === 'car'); chPickTile(t.id); return { first, prompt: q.prompt, now: said.length }; }, car);
  ok('a Spanish question is said when it appears, the English words are not', r.first.length === 1 && r.first[0][0] === r.prompt && r.now === 1, r);
  await p.reload();

  // the switches in Options
  await p.click('#options-button');
  await p.click('#opt-region [data-value=latin]');
  ok('Latin America is chosen, and kept', await p.evaluate(() => document.querySelector('#opt-region [data-value=latin]').getAttribute('aria-checked') === 'true' && JSON.parse(localStorage['spanish-flashcards:settings']).region === 'latin'));
  for (const w of [320, 360, 1280]) {
    await p.setViewportSize({ width: w, height: 740 });
    ok(`Options fits at ${w}`, await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth && [...document.querySelectorAll('#opt-region button, #voice-switch')].every((e) => e.scrollWidth <= e.clientWidth + 1 && e.getBoundingClientRect().height >= 44)));
  }
  await p.setViewportSize({ width: 360, height: 740 });
  if (out) await p.screenshot({ path: `${out}/region-options.png`, fullPage: true });
  await p.click('#voice-switch');
  ok('the voice can be switched off', await p.evaluate(() => document.getElementById('voice-switch').getAttribute('aria-checked') === 'false' && JSON.parse(localStorage['spanish-flashcards:settings']).voice === false));
  await p.evaluate(() => {
    chSetDev(true);
    Object.keys(CH_S).filter((k) => /^tip/.test(k)).forEach((k) => (chData.tips[k] = true));
    const all = () => CH.itemsFrom('noun', CH_DECKS.nouns.cats(), 'nouns');
    window.ids = () => all().map((i) => i.id).join();
    window.word = (id) => all().find((i) => i.id === id).es;
  });
  const latin = await look();
  ok('Latin America: other words, no vosotros, the same saved names', !/coche/.test(latin.car) && /jugo/.test(latin.juice) && !latin.vos && latin.ids === spain.ids, { ...latin, ids: latin.ids === spain.ids });
  // no lesson asks for vosotros there, in any kind of question
  r = await p.evaluate(() => {
    const bad = [], seen = { n: 0 }, V = chVerbRows();
    for (const t of ['presente', 'preterito', 'imperfecto', 'futuro', 'condicional', 'imperativo_aff', 'imperativo_neg']) for (const dir of ['en2es', 'es2en']) {
      for (const it of chSelItems(t, V.slice(0, 5), V, [])) { const q = CH.nextQuestion(CH.createSession([{ ...it, dir }], [], {})); seen.n++; if (/vosotr/i.test([q.prompt, ...q.tiles.map((x) => x.text), ...q.accepted.flat()].join(' '))) bad.push([t, dir, q.prompt]); }
    }
    for (const id of Object.keys(CH_SENTENCES)) for (const it of chSentences(id)) { seen.n++; if (/vosotr|(^| )os |\bcoche\b|\bzumo\b/i.test(it.es)) bad.push([id, it.es]); }
    return { bad: bad.slice(0, 8), n: seen.n };
  });
  ok(`none of ${r.n} questions has vosotros, coche or zumo`, r.n > 700 && !r.bad.length, r);
  // the flash cards: what is on both sides of them, as the learner sees it
  const cards = () => p.evaluate(async () => {
    const out = { n: 0, vos: [], words: [], buttons: 0 };
    const seen = /vosotr|vuestr|(^|\s)os(\s|$)|(á|é|í)is\b/i, spain = /\b(coche|zumo|patata|ordenador|móvil)\b/i;
    for (const c of ['nouns', 'adjectives', 'grammar', 'verbs']) {
      if (c !== 'verbs') for (const card of buildSourceCards.call(null, (state.category = c, state.selectedCategories = VOCAB_KINDS[c].categories().map((x) => x.key), c))) { const text = JSON.stringify({ ...card, id: 0 }); out.n++; if (/vosotr|vuestr/i.test(text)) out.vos.push(text.slice(0, 80)); if (spain.test(text)) out.words.push(text.slice(0, 80)); }
    }
    state.category = 'verbs';
    for (const tense of ['presente', 'preterito', 'futuro']) {
      state.tense = tense; state.language = 'spanish'; startSession();
      for (let i = 0; i < 3; i++) { flipCard(); await new Promise((f) => setTimeout(f, 30)); const text = document.getElementById('session-screen').innerText; out.n++; if (seen.test(text)) out.vos.push(text.slice(0, 160)); throwCard(1); await new Promise((f) => setTimeout(f, 750)); }
    }
    out.buttons = [...document.querySelectorAll('[data-pronouns="vosotros"]')].filter((b) => !b.hidden).length;
    return { ...out, vos: out.vos.slice(0, 5), much: out.vos.length };
  });
  r = await cards();
  ok('flash cards in Latin America: no vosotros and no words of Spain', r.n > 700 && !r.much && !r.words.length && !r.buttons, r);
  // vos: beside tú in the tables, with its own forms in the present and in commands, and those of tú elsewhere
  r = await p.evaluate(() => {
    const out = {}, text = (mode, v) => { Object.assign(state, { category: 'verbs', tense: mode }); const c = buildSourceCards('verbs', mode).find((x) => x.spanish === v); return renderSpanishSide(c).replace(/<span class="sr-only">.*?<\/span>/g, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '); };
    for (const v of ['hablar', 'comer', 'vivir', 'tener', 'poder', 'querer', 'decir', 'venir', 'hacer', 'ir', 'ser', 'sentarse']) out[v] = (/vos (te )?\S+/.exec(text('presente', v)) || [''])[0].slice(4);
    for (const v of ['hablar', 'decir', 'venir', 'hacer', 'poner', 'salir', 'tener', 'ir', 'sentarse']) out['!' + v] = (/vos (\S+) no/.exec(text('imperativo', v)) || [])[1];
    out.past = (/vos \S+/.exec(text('preterito', 'hablar')) || [''])[0];
    const b = document.querySelector('[data-pronouns=vos]'); b.click(); out.all = text('all', 'hablar').replace(/-/g, ''); out.on = b.getAttribute('aria-pressed') + b.textContent.trim();
    const tu = CH.nextQuestion(CH.createSession([{ ...chSelItems('presente', chVerbRows().filter((x) => x[0] === 'querer'), chVerbRows(), []).find((x) => /:1$/.test(x.id)), dir: 'en2es' }], [], {}));
    out.both = ['quieres', 'querés', 'vos querés'].every((w) => CH.isComplete(tu, w.split(' ')));
    return out;
  });
  ok('vos: hablás, comés, sos … and hablá, decí, andá', ['hablás', 'comés', 'vivís', 'tenés', 'podés', 'querés', 'decís', 'venís', 'hacés', 'vas', 'sos', 'te sentás'].join() === Object.values(r).slice(0, 12).join() && ['hablá', 'decí', 'vení', 'hacé', 'poné', 'salí', 'tené', 'andá', 'sentate'].join() === Object.entries(r).filter(([k]) => k[0] === '!').map((x) => x[1]).join(), r);
  ok('vos: the other tenses as with tú, in the big table too, and both are right in a lesson', r.past === 'vos hablaste' && /vos hablás .*vos hablaste.*vos hablarás.*Hablá !.*No hables/.test(r.all) && r.on === 'trueVos' && r.both, r);
  r = await p.evaluate(() => { const at = () => [learnOrder().includes('lesson:vos'), Object.keys(CH_SENTENCES).flatMap((id) => chSentences(id)).filter((i) => /(^|[ ¿])(querés|tenés|podés|vivís|hacés) /.test(i.es + ' ')).length], latin = at(); changeSetting('region', 'spain'); const spain = at(); return { latin, spain, pron: state.pronoun, button: document.querySelectorAll('[data-pronouns=vos]').length }; });
  ok('vos: a lesson and a few sentences in Latin America, none of it in Spain', r.latin[0] && r.latin[1] > 5 && !r.spain[0] && r.spain[1] === 0 && r.pron === 'tú' && r.button === 0, r);
  await p.evaluate(() => { changeSetting('region', 'spain'); });
  r = await cards();
  ok('flash cards in Spain: with vosotros', r.much > 3 && r.words.length > 2 && r.buttons > 0, r);

  // a wrong word is said as well, and the next question waits until the last word has been heard
  await p.evaluate(() => { changeSetting('voice', true); });
  r = await p.evaluate((car) => {
    const all = CH.itemsFrom('noun', CH_DECKS.nouns.cats(), 'nouns'), it = { ...all.find((i) => i.id === car), dir: 'en2es', way: 'the' };
    chStart({ makeSession: () => ({ items: [it], pool: all, fallback: [] }), title: 't', answerMode: 'immediate' });
    const s = chState.session, q = s.q, wrong = q.tiles.find((x) => !q.accepted.some((a) => a.includes(x.text)));
    said = [];
    chPickTile(wrong.id);
    let cut = 0;
    speechSynthesis.speaking = true; speechSynthesis.cancel = () => cut++;
    Speech.lesson('después', true);
    speechSynthesis.speaking = false; speechSynthesis.cancel = () => {};
    return { wrong: wrong.text, said: said.map((x) => x[0]), cut };
  }, car);
  ok('a wrong word is said too, and what comes next does not cut it off', r.said.join() === `${r.wrong},después` && r.cut === 0, r);

  // phones with a way of their own: another name for Spanish, and one that swallows what follows a cancel at once
  r = await p.evaluate(async () => {
    const s = speechSynthesis, voices = [{ lang: 'eng_USA', name: 'e', localService: true }, { lang: 'spa_ESP', name: 's', localService: true }];
    s.getVoices = () => voices;
    said = [];
    const first = Speech.say('uno');
    s.speaking = true; s.cancel = () => (s.speaking = false);
    Speech.say('dos');
    const atOnce = said.length;
    Speech.say('tres');
    await new Promise((f) => setTimeout(f, 120));
    return { first, atOnce, said: said.map((x) => x[0]).join(), lang: said[0][1] };
  });
  ok('a Spanish voice called "spa_ESP" is used, and a word that follows quickly is heard too', r.first && r.atOnce === 1 && r.said === 'uno,tres' && r.lang === 'es-ES', r);
  console.log('errors', errs, 'FAILS', fails);
  await b.close();
  process.exitCode = fails || errs.length ? 1 : 0;
})();
