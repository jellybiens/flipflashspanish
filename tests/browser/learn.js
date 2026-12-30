// Learn: its menu of ten worlds, all kinds of activity played to the end, what is saved, and revision with Flashcards.  npm test learn
const { chromium } = require('playwright');
const { serve } = require('../support/app.cjs');
(async () => {
  const { url } = serve({ worker: true });
  const b = await chromium.launch({  });
  let fails = 0;
  const errs = [];
  const ok = (n, c, x) => { if (!c) fails++; console.log(c ? 'PASS' : 'FAIL', n, c ? '' : JSON.stringify(x)); };
  const open = async (o = {}) => {
    const p = await (await b.newContext({ viewport: { width: 390, height: 800 }, hasTouch: true, ...o })).newPage();
    p.on('pageerror', (e) => errs.push(e.message));
    // a device with a Spanish voice, that writes down what it says
    await p.addInitScript((voices) => { window.said = []; Object.defineProperty(window, 'speechSynthesis', { value: { speaking: false, pending: false, cancel() {}, getVoices: () => voices, speak: (u) => window.said.push([u.text, u.lang, u.rate]) } }); window.SpeechSynthesisUtterance = function (t) { this.text = t; }; }, o.voices || [{ lang: 'en-GB', localService: true }, { lang: 'es-MX', localService: false }, { lang: 'es-ES', localService: true }]);
    await p.goto(url);
    return p;
  };
  const p = await open();
  const saved = (key) => p.evaluate((k) => JSON.parse(localStorage.getItem(`spanish-flashcards:${k}`)), key);
  const go = async (to) => { await p.evaluate((to) => { const b = document.querySelector(`#step-learn:not([hidden]) .ln-world [data-go="${to}"]`), w = b && b.closest('details'); if (w && !w.open) w.querySelector('summary').click(); }, to); await p.click(`.setup-step:not([hidden]) :is(.ln-world, .ln-body, .ln-foot) [data-go="${to}"]`); }, next = () => p.click('.ln-next'), title = () => p.evaluate(() => (document.querySelector('.setup-step:not([hidden]) h2') || {}).textContent);
  // plays what is open; slip: the first question gets a wrong answer first. Gives what it met on the way.
  const play = (slip) => p.evaluate(async (slip) => {
    const seen = { steps: 0, wrong: '', notes: 0, peeks: 0, english: 0, locked: true, chips: new Set() }, $ = (s) => document.querySelector(`#step-learn-page ${s}`), wait = () => new Promise((r) => setTimeout(r, 5));
    for (let i = 0; i < 60 && !$('.ln-finish'); i++) {
      const { id, at } = Object.entries(JSON.parse(localStorage.getItem('spanish-flashcards:learn')).activities).map(([id, a]) => ({ id, at: a.at })).find((a) => a.id === window.playing), step = learnSteps(id)[at], note = () => $('.ln-feedback').textContent;
      seen.steps++;
      document.querySelectorAll('.ln-body .ln-chip').forEach((c) => seen.chips.add(c.textContent));
      if (['choice', 'turn', 'build', 'spot'].includes(step.type) && !(i === 0 && !$('.ln-next').disabled)) { // the first one may be answered already
        if (!$('.ln-next').disabled) seen.locked = false;
        if (step.type === 'build') {
          const put = (words) => { while ($('.ln-answer .ln-tile')) $('.ln-answer .ln-tile').click(); words.forEach((w) => [...document.querySelectorAll('.ln-bank .ln-tile')].find((t) => t.textContent === w).click()); $('.ln-check').click(); };
          if (slip) { put(step.wrong.slice(0, 1)); seen.wrong = note(); slip = false; }
          put(step.es.split(' '));
        } else {
          const right = step.type === 'turn' ? step.options.filter((o) => o[2]).map((o) => o[0]) : [step.options[step.right].replaceAll('*', '')], all = [...document.querySelectorAll('.ln-option')], text = (e) => (step.type === 'turn' ? e.querySelector('b') : e).textContent;
          if (step.type === 'turn') { if (all[0].querySelector('span')) seen.english++; if ($('.ln-peek')) { seen.peeks++; $('.ln-peek').click(); } }
          if (slip) { all.find((e) => !right.includes(text(e))).click(); seen.wrong = note(); slip = false; }
          all.find((e) => right.includes(text(e))).click();
        }
        if (/^Right!.{5}/.test(note())) seen.notes++;
      }
      await wait(); $('.ln-next').click(); await wait();
    }
    return { ...seen, chips: [...seen.chips], done: !!$('.ln-finish'), score: ($('.ln-score') || {}).textContent };
  }, slip);
  await p.evaluate(() => { const steps = {}; window.learnSteps = (id) => steps[id] || (steps[id] = learnActivity(id).steps()); });
  const playing = (id) => p.evaluate((id) => (window.playing = id), id);
  const before = await p.evaluate(() => ['challenge', 'progress', 'words', 'settings'].map((k) => localStorage.getItem(`spanish-flashcards:${k}`)));

  // ---- the menu ----
  await p.click('[data-mode=learn]');
  let r = await p.evaluate(() => ({ worlds: [...document.querySelectorAll('.ln-world')].map((d) => [d.dataset.world, d.open]), here: document.querySelector('.ln-here').closest('.ln-world').dataset.world, start: document.querySelector('.ln-today .ln-title').textContent, done: document.querySelector('.ln-today p.ln-sub').textContent, soon: /coming soon/i.test(document.querySelector('#step-learn').textContent) }));
  const all = await p.evaluate(() => learnOrder().length);
  ok('ten worlds, the one you are in is open, and where to start', r.worlds.length === 10 && r.worlds.every(([id, open]) => open === (id === 'w1')) && r.here === 'w1' && r.start === 'Hello and goodbye' && r.done === `0 of ${all} done` && !r.soon, r);
  await p.click('[data-world=w4] summary'); r = await p.evaluate(() => [document.querySelector('[data-world=w4]').open, [...document.querySelectorAll('[data-world=w4] .ln-kicker')].map((e) => e.textContent)]);
  ok('any world can be opened, and says what is in it', r[0] && ['Lesson', 'Words', 'Conversation'].every((k) => r[1].includes(k)), r);

  // ---- A guided lessons ----
  await go('play:lesson:cafe'); await next();
  r = await p.evaluate(() => ({ es: document.querySelector('.ln-es').textContent, en: document.querySelector('.ln-word .ln-en').textContent, ex: document.querySelector('.ln-example b').textContent, note: !!document.querySelector('.ln-note'), size: parseFloat(getComputedStyle(document.querySelector('.ln-es')).fontSize) }));
  ok('a new word: Spanish, large, with English, an example and a note', r.es === 'el café' && r.en === 'coffee' && /café con leche/.test(r.ex) && r.note && r.size >= 32, r);
  await p.click('.ln-says .is-big'); await p.click('.ln-says .is-slow'); await p.click('.ln-example .ln-say');
  r = await p.evaluate(() => said); ok('it is read aloud by the Spanish voice of the device, also slowly', r.length === 3 && r[0][0] === 'el café' && r.every((s) => s[1] === 'es-ES') && r[1][2] < r[0][2], r);
  await next(); await p.click('.ln-prev'); ok('Previous goes a step back', (await title()) === 'el café', await title());
  await next(); await next(); await p.click('#ln-back'); await p.reload();
  r = await saved('learn'); ok('a lesson that was started is remembered', r.activities['lesson:cafe'].started && r.activities['lesson:cafe'].at === 3 && !r.activities['lesson:cafe'].done, r);
  await p.evaluate(() => { const steps = {}; window.learnSteps = (id) => steps[id] || (steps[id] = learnActivity(id).steps()); });
  await p.click('[data-mode=learn]'); await go('play:lesson:cafe');
  ok('and goes on where it was left', (await p.innerText('#ln-count')) === '4 / 19', await p.innerText('#ln-count'));
  await playing('lesson:cafe'); r = await play(true);
  ok('guided, then alone, then a check; the way on opens with the right answer; every answer says why', r.done && r.locked && r.notes === 10 && ['With a little help', 'On your own', 'Short check'].every((c) => r.chips.includes(c)) && /Not quite/.test(r.wrong) && r.score === '4 of 4 right the first time', r);
  r = await saved('learn'); ok('and it is done', r.activities['lesson:cafe'].done && r.activities['lesson:cafe'].of === 4, r);

  // ---- revision with Flashcards ----
  await p.click('.ln-revise'); await p.waitForTimeout(200);
  r = await p.evaluate(() => ({ shown: !el.sessionScreen.hidden, ids: state.deck.map((c) => c.id).sort(), decks: state.deck.find((c) => c.id === 'noun:juice|el jugo').deckIds }));
  ok('its words are cards, the ones Flashcards has already and the new ones', r.shown && r.ids.length === 7 && new Set(r.ids).size === 7 && r.ids.includes('noun:coffee|el café') && r.decks.includes('spanish-nouns:food'), r);
  await p.evaluate(async () => { const n = state.deck.length; for (let i = 0; i < n; i++) { flipCard(); await new Promise((f) => setTimeout(f, 30)); throwCard(1); await new Promise((f) => setTimeout(f, 750)); } });
  r = await saved('progress'); ok('what you know is kept in the same places as always', r.decks['spanish-nouns:food'].confident.includes('noun:juice|el jugo') && r.decks['spanish-nouns:food'].confident.includes('noun:coffee|el café') && r.decks['spanish-learn:words'].confident.length === 3, r);
  await p.click('#restart-button'); ok('and afterwards you are back in Learn', (await title()) === 'Lesson complete!', await title());
  await p.click('.ln-revise'); await p.waitForTimeout(150); await p.goBack(); await p.waitForTimeout(150); ok('also with the phone’s back button', (await title()) === 'Lesson complete!', await title());
  r = await p.innerText('.ln-after'); await p.click('.ln-after'); ok('the lesson leads on to the next one', /First sentences/.test(r) && (await title()) === 'First sentences', r); await p.click('#ln-back'); await go('play:talk:cafe');

  // ---- C conversations ----
  await playing('talk:cafe'); r = await play(true);
  ok('a conversation: first with English, then without, with a way to look', r.done && r.locked && r.english === 5 && r.peeks === 6 && /Not quite/.test(r.wrong), r);
  await p.click('.ln-home');

  // ---- B sentences ----
  await go('play:build:first'); await next();
  const tap = (w) => p.click(`.ln-bank .ln-tile:text-is("${w}")`), answer = () => p.evaluate(() => [...document.querySelectorAll('.ln-answer .ln-tile')].map((t) => t.textContent).join(' '));
  await tap('café'); await tap('quiere'); await tap('un'); await p.click('.ln-answer .ln-tile:text-is("quiere")'); r = [await answer()]; await tap('quiero'); r.push(await answer());
  ok('words can be placed, taken back and changed', r.join('|') === 'café un|café un quiero', r);
  await p.click('.ln-check'); r = await p.innerText('.ln-feedback'); ok('the right words in the wrong order: it says so', /another order/.test(r), r);
  { const box = async (w) => (await p.locator(`.ln-answer .ln-tile:text-is("${w}")`).boundingBox()); const f = await box('quiero'), t = await box('café'); await p.mouse.move(f.x + f.width / 2, f.y + f.height / 2); await p.mouse.down(); await p.mouse.move(t.x + 30, t.y + 20, { steps: 6 }); await p.mouse.move(t.x + 4, t.y + 20, { steps: 4 }); await p.mouse.up(); }
  r = await answer(); ok('a word can be dragged to another place', r === 'quiero café un', r);
  await p.focus('.ln-answer .ln-tile:text-is("un")'); await p.keyboard.press('ArrowLeft'); r = await answer(); ok('or moved with the arrow keys', r === 'quiero un café', r);
  await p.click('.ln-check'); r = await p.innerText('.ln-feedback'); ok('right, with the reason', /Right!/.test(r) && /Quiero un café\./.test(r) && /yo/.test(r), r);
  await p.click('.ln-next'); for (let i = 0; i < 2; i++) { await tap('pan'); await p.click('.ln-check'); await p.click('.ln-clear'); } ok('after two tries it can be shown', await p.isVisible('.ln-answerme'));
  await p.click('.ln-answerme'); ok('and is then filled in', (await answer()) === 'comemos pan' && !(await p.isDisabled('.ln-next')), await answer());
  await playing('build:first'); r = await play(); ok('a set of sentences ends with a result that is honest', r.done && r.score === '4 of 6 right the first time', r);
  await p.click('.ln-home'); await go('play:build:describe'); await playing('build:describe'); r = await play(true); ok('the second set too', r.done && /doesn’t belong|feminine/.test(r.wrong), r);
  await p.click('.ln-home');

  // ---- E verbs ----
  await go('play:verb:hablar'); const tables = [];
  for (let i = 0; i < 4; i++) { await next(); tables.push(await p.locator('.ln-forms li:not(.is-later)').count()); }
  ok('the forms of a verb come one by one', tables.join() === '0,1,2,3', tables);
  r = await p.innerText('.ln-forms li.is-fresh'); ok('with the ending marked', /habla/.test(r.replace(/\s/g, '')) && (await p.locator('.ln-forms em').last().innerText()) === 'a', r);
  await playing('verb:hablar'); r = await play(true); ok('and are practised to the end', r.done && r.locked && r.score === '4 of 4 right the first time', r);
  await p.click('.ln-revise'); await p.waitForTimeout(150); r = await p.evaluate(() => state.deck.map((c) => [c.id, c.type, c.deckId])); ok('the verb is a card in its own deck', JSON.stringify(r) === '[["hablar","verb","spanish-verbs-presente"]]', r);
  await p.click('#session-back-button'); await p.click('.ln-home');

  // ---- D words by topic ----
  await go('topic:home');
  ok('visiting a topic is remembered', Array.isArray((await saved('learn')).topics.home.seen));
  await go('word:home:0'); r = await p.innerText('.ln-body'); ok('a word has a picture, its meaning and a sentence', /🏠/.test(r) && /la casa/.test(r) && /house/.test(r) && /Mi casa es pequeña/.test(r), r);
  for (let i = 0; i < 8; i++) await next();
  r = await p.evaluate(() => ({ seen: document.querySelectorAll('.is-seen').length, revise: !!document.querySelector('.ln-revise') })); ok('after the last one all are ticked, and can be revised', r.seen === 8 && r.revise, r);
  await p.click('.ln-revise'); await p.waitForTimeout(150); r = await p.evaluate(() => state.deck.length); ok('as eight cards', r === 8, r); await p.click('#session-back-button');
  await go('play:topic:home'); await playing('topic:home'); await p.evaluate(() => { window.learnSteps = () => new Proxy([], { get: () => { const ask = document.querySelector('.ln-ask').textContent.match(/“(.*)”/)[1], w = learnActivity('topic:home').words.map(learnWord).find((x) => x.en === ask); return { type: 'choice', options: [w.es], right: 0 }; } }); });
  r = await play(true); ok('quick practice with pictures', r.done && r.steps === 5, r);
  await p.click('.ln-home');

  const guides = await p.evaluate(() => LEARN_COURSE.filter((w) => w.guide).length);
  // ---- F there and back ----
  await p.evaluate(() => showSetupStep(el.stepHome)); await p.click('[data-mode=challenge]'); await p.waitForTimeout(300);
  const where = () => p.evaluate(() => ({ map: !el.stepChMap.hidden, learn: !el.stepLearnPage.hidden, panel: document.querySelector('#ch-sheet:not([hidden]) h3')?.textContent, lost: !el.challengeScreen.hidden && !document.querySelector('#ch-end').hidden && document.querySelector('#ch-end h2').textContent, title: document.querySelector('.setup-step:not([hidden]) h2')?.textContent }));
  await p.evaluate(() => { chData.lessons = Object.fromEntries(chCurriculum().order.filter((id) => ['w1', 'w2'].includes(chLesson(id).world)).map((id) => [id, { sessions: 9 }])); chData.bosses = { 'wb3:w1': { defeated: true }, 'wb3:w2': { defeated: true } }; chOpenMap(); }); await p.waitForFunction(() => !document.querySelector('.ch-map-vp.is-loading')); await p.waitForSelector('#ch-sheet h3', { timeout: 6000 }).catch(() => {});
  r = await where(); ok('the first time in a new world: what Learn has about it', r.map && r.panel === 'New here?', r);
  await p.click('#ch-sheet [data-learn]'); r = await where(); ok('it opens the lesson of that world', r.learn && r.title === 'Your day, and your plans', r);
  await p.click('#ln-back'); await p.waitForTimeout(200); r = await where(); ok('and back is back to the map', r.map && !r.panel, r);
  await p.evaluate(() => chOpenMap()); await p.waitForTimeout(900); r = await where(); ok('it is only said once', !r.panel, r);
  await p.evaluate(() => { chData.lessons['verbs:8'] = chData.lessons['words:days'] = { sessions: 9 }; chOpenMap(); chOpenPanel(chLessonPanel('go-inf'), chWorld.spots['go-inf']); }); await p.waitForTimeout(200); r = await where(); const at = r.panel;
  await p.click('#ch-sheet .ch-learn button'); await p.waitForTimeout(100); r = [await where()]; await p.goBack(); await p.waitForTimeout(300); r.push(await where()); ok('before something new too, and back to the same panel, also with the phone’s back button', r[0].learn && r[1].map && r[1].panel === at, [at, ...r]);
  const lose = () => p.evaluate(async () => { const s = chState.session; s.lives = 1; s.status = 'lost'; chFinish(); }); const offer = () => p.locator('#ch-end [data-learn]').count();
  await p.evaluate(() => { chOpenMap(); chOpenPanel(chLessonPanel('verbs:8'), chWorld.spots['verbs:8']); }); await p.click('#ch-sheet [data-start-lesson]'); await lose(); r = [await offer()]; await p.click('[data-act=retry]'); await lose(); r.push(await offer());
  await p.click('#ch-end [data-learn]'); await p.waitForTimeout(100); r.push(await where()); await p.click('#ln-back'); await p.waitForTimeout(100); r.push(await where()); await p.click('[data-act=retry]'); await lose(); r.push(await offer());
  ok('after losing twice it offers the lesson, once, and comes back to the same summary', r[0] === 0 && r[1] === 1 && r[2].learn && r[3].lost === 'Game over' && r[4] === 0, r);
  await p.click('[data-act=exit]'); await p.evaluate(() => { localStorage.removeItem('spanish-flashcards:challenge'); }); await p.reload();
  await p.evaluate(() => { const steps = {}; window.learnSteps = (id) => steps[id] || (steps[id] = learnActivity(id).steps()); }); await p.click('[data-mode=learn]');

  { const seen = []; for (const id of await p.evaluate(() => learnOrder().filter((x) => x.startsWith('talk:') && x !== 'talk:cafe'))) { await go(`play:${id}`); await p.evaluate(() => { const steps = {}; window.learnSteps = (id) => steps[id] || (steps[id] = learnActivity(id).steps()); }); await playing(id); r = await play(true); seen.push([id, r.done, r.locked, r.english, r.peeks]); await p.click('.ln-home'); }
    ok('the conversations of the worlds: with English, then without', seen.length === 5 && seen.every((x) => x[1] && x[2] && x[3] === 4 && x[4] === 4), seen); }
  // ---- G the lessons of the worlds ----
  await go('play:lesson:present'); await p.evaluate(() => { reachStep('lesson:present', 7); startActivity('lesson:present'); }); r = await p.evaluate(() => [...document.querySelectorAll('.is-spot em')].map((e) => e.textContent)); ok('spot the change: two sentences, and what differs is marked', r.join() === 'Hablo,Habla', r); await p.click('#ln-back');
  { const seen = []; for (const id of await p.evaluate(() => LEARN_COURSE.map((w) => w.guide).filter(Boolean))) { await go(`play:${id}`); await p.evaluate(() => { const steps = {}; window.learnSteps = (id) => steps[id] || (steps[id] = learnActivity(id).steps()); }); await playing(id); r = await play(true); seen.push([id, r.done, r.locked, r.score, /Not quite\..{12}/.test(r.wrong), await p.locator('.ln-focus').count()]); await p.click('.ln-home'); }
    ok('the lesson of every world can be played to the end', seen.length && seen.every((x) => x[1] && x[2] && x[3] === '6 of 7 right the first time' && x[4] && x[5]), seen); }
  ok('and is then not offered in Adventure any more', await p.evaluate(() => !chLearnFirst('go-inf', false)));

  await go('play:lesson:hello'); await p.evaluate(() => { window.learnSteps = (id) => learnActivity(id).steps(); }); await playing('lesson:hello'); r = await play(); ok('a lesson starts from the course', r.done, r);
  r = await p.locator('.ln-foot .ln-onward').count(); ok('and leads on to Adventure', r === 1); await p.click('.ln-home'); await go('topic:food'); await go('word:food:2'); await p.waitForTimeout(100); const way = [];
  for (let i = 0; i < 3; i++) { await p.goBack(); await p.waitForTimeout(120); way.push(await p.evaluate(() => (el.stepHome.hidden ? document.querySelector('.setup-step:not([hidden]) h2').textContent : 'home'))); }
  ok('the phone’s back button goes back page by page', way.join() === 'Food and drink,Learn,home', way);

  await p.goto(url); await p.click('[data-mode=learn]'); await go('play:lesson:hello');
  // a lesson that is done starts at the beginning again, without the old answers
  r = [await p.innerText('#ln-count'), (await saved('learn')).activities['lesson:hello'].tries]; ok('a finished lesson starts afresh', r[0] === '1 / 17' && !r[1], r);
  r = await p.evaluate(() => { const d = JSON.parse(localStorage.getItem('spanish-flashcards:learn')); const id = 'lesson:hello', s = learnActivity(id).steps(); delete d.activities[id].done; d.activities[id].at = s.length - 1; d.activities[id].tries = Object.fromEntries(s.map((x, i) => [i, true])); localStorage.setItem('spanish-flashcards:learn', JSON.stringify(d)); return s[s.length - 1].es; });
  await p.reload(); await p.click('[data-mode=learn]'); await go('play:lesson:hello'); for (const w of r.split(' ')) await tap(w); await p.click('.ln-check'); await next();
  r = await p.innerText('.ln-score'); ok('a lesson finished in two sittings keeps its score', r === '3 of 3 right the first time', r);

  // ---- saved, and nothing else touched ----
  await p.goto(url); await p.click('[data-mode=learn]'); r = await p.innerText('.ln-today p.ln-sub'); ok('progress survives a restart', r === `${7 + guides + 5} of ${all} done`, r);
  const words = await p.evaluate(() => new Set(learnedWords().flatMap((l) => l.words)).size);
  await p.click('#setup-back-button'); await p.click('[data-mode=flashcards]'); r = await p.innerText('#learned-card'); ok('Flashcards has a card with all learned words, each once', r === `From Learn (${words})`, r);
  await p.click('#learned-card'); await p.click('[data-language=spanish]'); await p.click('#language-go-button'); r = await p.evaluate(() => state.deck.length); ok('that starts them all', r === words, r);
  await p.click('#session-back-button'); await p.click('#setup-back-button'); await p.click('#setup-back-button');
  const after = await p.evaluate(() => ['challenge', 'progress', 'words', 'settings'].map((k) => localStorage.getItem(`spanish-flashcards:${k}`)));
  ok('the adventure, the word lists and the settings are as they were', after[0] === before[0] && after[2] === before[2] && after[3] === before[3], [after[0] === before[0], after[2] === before[2], after[3] === before[3]]);
  // no network
  await p.evaluate(() => navigator.serviceWorker.ready); await p.waitForTimeout(400); await p.reload(); await p.context().setOffline(true); await p.reload();
  await p.click('[data-mode=learn]'); await go('play:lesson:cafe'); await next(); ok('it works without a network', (await title()) === 'el café', await title());
  await p.context().close();

  // no Spanish voice; a broken save; Spanish menus; small and wide screens
  { const q = await open({ voices: [{ lang: 'en-GB', localService: true }] }); await q.evaluate(() => localStorage.setItem('spanish-flashcards:learn', '{"activities":[],"topics":{"food":7}}')); await q.reload(); await q.click('[data-mode=learn]'); await q.click('[data-world=w4] summary'); await q.click('[data-go="topic:food"]'); await q.click('[data-go="word:food:0"]'); await q.click('.ln-says .is-big');
    ok('a broken save does no harm, and without a Spanish voice it says so', /no Spanish voice/.test(await q.innerText('.ln-body'))); await q.context().close(); }
  for (const [w, h, dark] of [[320, 568, true], [390, 800], [740, 360], [1280, 800]]) {
    const q = await open({ viewport: { width: w, height: h }, colorScheme: dark ? 'dark' : 'light' }), bad = [];
    const look = async (n) => { const x = await q.evaluate(() => { const vw = innerWidth, out = []; if (document.documentElement.scrollWidth > vw) out.push('wide'); document.querySelectorAll('.setup-step:not([hidden]) :is(button, h2, h3, p, b, li)').forEach((e) => { const r = e.getBoundingClientRect(); if (r.width && r.height && !e.closest('.ln-sr') && !e.matches('.ln-sr') && (r.left < -1 || r.right > vw + 1 || (e.matches('button:not(.link-button):not(.ln-peek):not(.ln-tile)') && r.height < 36))) out.push(e.className || e.tagName); }); const f = document.querySelector('#ln-foot'); if (f.offsetHeight && f.getBoundingClientRect().bottom > innerHeight + 1) out.push('foot'); return out; }); if (x.length) bad.push([n, x.slice(0, 3)]); };
    await q.click('[data-mode=learn]'); await look('menu');
    for (const id of (await q.evaluate(() => LEARN_COURSE.map((w) => w.guide).filter(Boolean))).concat('lesson:cafe', 'build:describe', 'talk:cafe', 'verb:hablar')) {
      const n = await q.evaluate((id) => learnActivity(id).steps().length, id);
      for (let i = 0; i < n; i++) { await q.evaluate(([id, i]) => { reachStep(id, i); startActivity(id); }, [id, i]); await look(`${id} ${i}`); }
      await q.evaluate(() => showSetupStep(el.stepLearn));
    }
    await q.evaluate(() => document.querySelectorAll('.ln-world:not([open]) summary').forEach((s) => s.click())); await look('all worlds open'); await q.click('[data-go="topic:people"]'); await look('topic');
    ok(`${w}x${h}: everything fits, on every step`, !bad.length, bad.slice(0, 5));
    if (w === 390) { await q.evaluate(() => { changeSetting('lang', 'es'); applyUiLanguage(); }); await q.click('#ln-back'); const t = await q.innerText('#step-learn'); ok('the menus are in Spanish when the app is', /Aprender/i.test(t) && /Los mismos diez mundos/.test(t) && /Estás aquí/.test(t) && !/World \d|Start here/.test(t), t); }
    await q.context().close();
  }
  console.log('errors', errs, 'FAILS', fails);
  await b.close();
  process.exitCode = fails || errs.length ? 1 : 0;
})();
