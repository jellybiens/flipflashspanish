// Questions that are heard: said by themselves, the two buttons, Check, the way out, clocks that wait, and what is saved.  npm test listening
const { chromium } = require('playwright');
const URL = require('../support/app.cjs').url;
const { addVoice } = require('../support/voice.cjs');
(async () => {
  const b = await chromium.launch(), errs = [];
  let fails = 0;
  const ok = (n, c, x) => { if (!c) fails++; console.log(c ? 'PASS' : 'FAIL', n, c ? '' : JSON.stringify(x)); };
  const open = async (lang, o = {}) => {
    const p = await (await b.newContext({ viewport: { width: 390, height: 800 }, hasTouch: true, ...o })).newPage();
    p.on('pageerror', (e) => errs.push(e.message));
    await addVoice(p, lang);
    await p.goto(URL);
    await p.evaluate(() => {
      Object.keys(CH_S).filter((k) => /^tip/.test(k) && k !== 'tipNoVoice').forEach((k) => (chData.tips[k] = true));
      window.$ = (s) => document.querySelector(s);
      // the next question is heard, whatever chance says
      window.begin = (id, way, arcade) => {
        chSetDev(true); chSetArcade(!!arcade);
        const real = Math.random;
        chStart(chOpenLesson(id));
        const h = chState.session.hooks, hear = h.hear;
        window.next = way;
        h.hear = (item, dir, s) => { if (!hear || s.quiet || (dir && dir !== window.next)) return null; Math.random = () => 0.1; Math.random = real; return window.next; };
        chState.session.quiet = false;
        said.length = 0;
        chAsk();
      };
      window.see = () => { const q = chState.session.q; return { heard: !!q.hear, dir: chEl.dir.textContent, buttons: document.querySelectorAll('#ch-hear .hear-button').length, prompt: chEl.prompt.hidden, check: !chEl.check.hidden, lives: chState.session.lives, on: ($('#ch-hear .is-on') || { dataset: {} }).dataset.hear || '', said: said.length, hearing: chState.hearing, built: q.built.length, answered: q.answered }; };
      window.build = (wrong) => { const q = chState.session.q, u = new Set(); const list = q.accepted[0].slice(); if (wrong) list.pop(); list.forEach((x) => { const t = q.tiles.find((y) => y.text === x && !u.has(y.id)); u.add(t.id); chPickTile(t.id); }); };
    });
    return p;
  };
  const free = (p) => p.waitForFunction(() => !chState.locked, null, { timeout: 25000 });
  const p = await open('es-ES');
  const words = await p.evaluate(() => chCurriculum().order.find((id) => chLesson(id).kind === 'words'));

  // ---- built in Spanish ----
  await p.evaluate((id) => begin(id, 'en2es'), words);
  await p.waitForTimeout(80);
  let r = await p.evaluate(() => ({ ...see(), text: said.at(-1), want: chState.session.q.hear.es, shown: $('#ch-question').innerText }));
  ok('it is said once by itself, and not shown', r.heard && r.buttons === 2 && r.prompt && r.check && r.said === 1 && r.on === 'fast' && r.text[1] === 0.9 && !r.shown.toLowerCase().includes(r.want.toLowerCase()), r);
  await p.click('[data-hear=slow]');
  r = await p.evaluate(() => ({ ...see(), text: said.at(-1) }));
  ok('the turtle takes over, slowly', r.on === 'slow' && r.text[1] === 0.55 && r.said === 2, r);
  await p.click('[data-hear=slow]');
  r = await p.evaluate(() => see());
  ok('the button that speaks stops it', r.on === '' && !r.hearing && r.said === 2, r);
  await p.evaluate(() => { settings.voice = true; build(); });
  r = await p.evaluate(() => see());
  ok('the tiles say nothing, and nothing is judged before Check', r.said === 2 && !r.answered && r.built > 0, r);
  await p.evaluate(() => chCheck());
  r = await p.evaluate(() => ({ ...see(), text: said.at(-1)[0], prompt: chEl.prompt.textContent, saved: Object.values(chData.heard) }));
  ok('right: the sentence is shown, said, and written down for the ear', r.answered && r.said === 3 && r.prompt.toLowerCase() === r.text.toLowerCase() && r.saved.length === 1 && r.saved[0].es[0] === 1 && r.saved[0].es[1] === 1 && !r.saved[0].en, r);

  // ---- built in English; a mistake ----
  await free(p);
  await p.evaluate(() => { const s = chState.session; chState.token++; window.next = 'es2en'; for (let i = 0; i < 9 && !(s.q.hear && s.q.dir === 'es2en'); i++) { CH.skip(s); chAsk(); } window.at = said.length; });
  r = await p.evaluate(() => ({ ...see(), lang: chState.session.q.dir }));
  ok('from hearing to English', r.heard && r.lang === 'es2en' && /English/.test(r.dir), r);
  await p.evaluate(() => { const q = chState.session.q; chPickTile(q.tiles.find((t) => !t.correct && !q.accepted.flat().includes(t.text)).id); chCheck(); });
  await p.waitForFunction(() => !chEl.tip.hidden, null, { timeout: 9000 });
  r = await p.evaluate(() => ({ ...see(), card: chEl.tip.innerText, es: chState.session.q.hear.es, en: chState.session.q.hear.en, n: chEl.tip.querySelectorAll('.hear-button').length }));
  ok('wrong: a heart, the Spanish, the English, and to hear it again', r.lives === 2 && r.n === 2 && r.card.toLowerCase().includes(r.es.toLowerCase()) && r.card.toLowerCase().includes(r.en.toLowerCase()), r);
  await p.click('.ch-tip-card [data-hear=slow]');
  ok('it is said again from there', await p.evaluate(() => said.at(-1)[1] === 0.55 && said.at(-1)[0] === chState.session.q.hear.es));
  await p.waitForTimeout(300); // a window doesn't close on a tap that was meant for the answer
  await p.evaluate(() => chCloseTip());
  await free(p);

  // ---- can't listen now ----
  await p.evaluate((id) => begin(id, 'en2es'), words);
  const before = await p.evaluate(() => { build(); return { id: chState.session.q.id, inv: JSON.stringify(chData.inv), tiles: chState.session.q.tiles.map((t) => t.text) }; });
  await p.click('.ch-hear-not');
  r = await p.evaluate(() => ({ ...see(), id: chState.session.q.id, inv: JSON.stringify(chData.inv), text: chEl.prompt.textContent, count: chState.session.done.size, speaking: speechSynthesis.speaking }));
  ok('the same question to read, for nothing', !r.heard && r.id === before.id && r.lives === 3 && r.inv === before.inv && !r.prompt && r.text && !r.speaking && r.built === 0, [before, r]);
  await p.evaluate(() => { build(); chCheck(); });
  await free(p);
  ok('and nothing more by ear in this session', !(await p.evaluate(() => see())).heard);

  // ---- a voice that doesn't begin ----
  await p.evaluate((id) => { window.mute = true; begin(id, 'en2es'); }, words);
  await p.waitForFunction(() => !chState.session.q.hear, null, { timeout: 9000 });
  r = await p.evaluate(() => ({ ...see(), text: chEl.feedback.textContent }));
  ok('no sound: it is read instead, and says so', r.lives === 3 && !r.hearing && /read/.test(r.text), r);
  await p.evaluate(() => { window.mute = false; });

  // ---- leaving ----
  await p.evaluate((id) => { window.sayMs = 5000; begin(id, 'en2es'); }, words);
  await p.waitForTimeout(60);
  ok('leaving stops the voice', await p.evaluate(() => { const was = speechSynthesis.speaking; chExit(); return was && !speechSynthesis.speaking && !chState.hearing; }));

  // ---- clocks ----
  await p.evaluate(() => { window.sayMs = 1500; begin('ta-fut', 'en2es', true); });
  await p.waitForFunction(() => !chState.locked && chState.session.q.hear, null, { timeout: 15000 });
  const left = () => p.evaluate(() => +document.getElementById('ch-hurry').style.getPropertyValue('--left'));
  await p.click('[data-hear=fast]'); if (!(await p.evaluate(() => chState.hearing))) await p.click('[data-hear=fast]');
  const l0 = await left(); await p.waitForTimeout(900);
  const l1 = await left();
  ok('the bar waits while one listens', Math.abs(l0 - l1) < 0.02, [l0, l1]);
  await p.waitForFunction(() => !chState.hearing); await p.waitForTimeout(700);
  ok('and goes on after it, from where it was', (await left()) < l1 - 0.02, [l1, await left()]);
  ok('there is a Check against the clock too', await p.evaluate(() => !chEl.check.hidden && chState.session.answerMode === 'immediate'));
  await p.evaluate(() => { window.sayMs = 300; build(); chCheck(); });
  await free(p);
  r = await p.evaluate(() => ({ done: chState.session.done.size, lives: chState.session.lives, out: chEl.play.classList.contains('is-out') }));
  ok('the lesson goes on in the arcade', r.done === 1 && r.lives === 3 && !r.out, r);
  await p.evaluate(() => { chExit(); window.sayMs = 1500; begin('ta-fut', 'en2es'); });
  const d0 = await p.evaluate(() => chState.deadline - Date.now()); await p.waitForTimeout(1000);
  const d1 = await p.evaluate(() => chState.deadline - Date.now());
  ok('the one clock of the plain screen waits as well', d0 - d1 < 450, [d0, d1]);
  await p.evaluate(() => chExit());

  // ---- every layout ----
  await Promise.all([[320, 568], [360, 640], [390, 844], [740, 360], [844, 390], [820, 1180]].map(async ([w, h]) => {
    const p = await open('es-ES', { viewport: { width: w, height: h } });
    for (const arcade of [false, true]) {
      await p.evaluate(([id, a]) => { window.sayMs = 200; begin(id, 'en2es', a); }, [words, arcade]);
      await free(p);
      if (process.env.SHOTS) await p.waitForTimeout(500), await p.screenshot({ path: `${process.env.SHOTS}/hear-${w}-${arcade ? 'a' : 'p'}.png` });
      const r = await p.evaluate(() => { const box = (e) => e.getBoundingClientRect(), all = [...document.querySelectorAll('#ch-hear .hear-button, .ch-hear-not')], sign = box($('#ch-question')); return { sizes: all.map((e) => [Math.round(box(e).width), Math.round(box(e).height)]), out: all.filter((e) => { const x = box(e); return x.left < sign.left - 1 || x.right > sign.right + 1 || x.top < sign.top - 1 || x.bottom > sign.bottom + 1 || x.right > innerWidth; }).length, over: document.documentElement.scrollWidth > innerWidth }; });
      ok(`${w}×${h} ${arcade ? 'arcade' : 'plain'}: all of it fits, big enough to tap`, !r.out && !r.over && r.sizes.every(([x, y]) => x >= 44 && y >= 44), r);
      await p.evaluate(() => chExit());
    }
    await p.close();
  }));

  // ---- how often, and who isn't asked ----
  r = await p.evaluate((id) => {
    const count = (id) => { let heard = 0, all = 0, row = 0, two = false; for (let k = 0; k < 40; k++) { const m = chOpenLesson(id).makeSession(), s = CH.createSession(m.items, m.pool, { fallback: m.fallback, ...m.hearing }, {}); while (s.status === 'playing' && CH.nextQuestion(s)) { all++; if (s.q.hear) { heard++; if (row) two = true; row = 1; } else row = 0; CH._resolve(s, s.q, true); } row = 0; } return { heard, all, share: heard / all, two }; };
    chSetDev(true);
    const open = count(id); settings.listening = false;
    const off = count(id); settings.listening = true; chSetDev(false);
    const fresh = count(id); chSetDev(true); window.voices = [{ lang: 'en-GB', localService: true }];
    return { open, off, fresh, none: count(id) };
  }, words);
  ok('about 15 in 100 word questions, never two in a row', r.open.share > 0.08 && r.open.share < 0.22 && !r.open.two, r.open);
  ok('none when switched off, before the first word lesson, or without a voice', !r.off.heard && !r.fresh.heard && !r.none.heard, r);
  await p.evaluate((id) => chStart(chOpenLesson(id)), words);
  ok('without a voice it is said once why', await p.evaluate(() => !chEl.tip.hidden && /Spanish voice/.test(chEl.tip.textContent)));
  await p.evaluate(() => { chCloseTip(); chExit(); });
  ok('and not again', await p.evaluate((id) => { chStart(chOpenLesson(id)); const quiet = chEl.tip.hidden; chExit(); return quiet; }, words));
  ok('the options say it too', await p.evaluate(() => { $('#listening-again').click(); const t = $('#listening-status').textContent, shown = !$('#listening-again').hidden; window.voices = [{ lang: 'es-MX', localService: true }]; $('#listening-again').click(); return /Spanish voice/.test(t) && shown && !$('#listening-status').textContent && $('#listening-again').hidden; }));

  // ---- the other sounds step back while it speaks ----
  const loud = await open('es-ES');
  await loud.evaluate(() => {
    const real = AudioContext.prototype.createGain;
    AudioContext.prototype.createGain = function () { return (window.mix = real.call(this)); };
    window.sayMs = 1500;
  });
  await loud.click('body', { position: { x: 2, y: 2 } });
  const level = () => loud.evaluate(() => Math.round(window.mix.gain.value * 100) / 100);
  await loud.evaluate(() => { settings.sounds = true; Sounds.right(); });
  await loud.waitForTimeout(400);
  const usual = await level();
  await loud.evaluate((id) => { begin(id, 'en2es', true); }, words);
  await loud.waitForTimeout(900);
  const during = [await level(), await loud.evaluate(() => speechSynthesis.speaking)];
  await loud.waitForTimeout(2000);
  const after = await level();
  await loud.evaluate(() => Speech.say('hola'));
  await loud.waitForTimeout(500);
  const tile = [await level(), await loud.evaluate(() => speechSynthesis.speaking)];
  ok('every other sound is low while a question is spoken, and back when it is over; a tile that is read out changes nothing', usual === 1 && during[0] <= 0.25 && during[1] && after > 0.95 && tile[0] > 0.95 && tile[1], { usual, during, after, tile });
  await loud.context().close();

  // ---- Learn ----
  await p.setViewportSize({ width: 360, height: 640 });
  r = await p.evaluate(async () => {
    localStorage.setItem('spanish-flashcards:learn', JSON.stringify({ activities: { 'build:first': { done: true, at: 0 } } }));
    return true;
  });
  await p.reload();
  await p.evaluate(() => { Math.random = () => 0.05; });
  await p.click('[data-mode=learn]');
  await p.evaluate(() => { const c = document.querySelector('#step-learn [data-go="play:build:first"]'), w = c.closest('details'); if (w) w.open = true; c.click(); });
  await p.evaluate(() => { const again = document.querySelector('#step-learn-page .ln-body [data-go="play:build:first"], #step-learn-page .ln-foot [data-go="play:build:first"]'); if (again) again.click(); });
  await p.click('.ln-next');
  r = await p.evaluate(() => ({ n: document.querySelectorAll('.ln-hear .hear-button').length, said: said.length, text: document.querySelector('.ln-body').innerText }));
  ok('Learn: a sentence built before may be heard', r.n === 2 && r.said === 1 && !/coffee/.test(r.text), r);
  if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/hear-learn.png` });
  await p.click('.ln-hear .ch-hear-not');
  ok('Learn: and read instead', await p.evaluate(() => /coffee/.test(document.querySelector('.ln-body').innerText) && !document.querySelector('.ln-hear')));

  console.log('errors', errs, 'FAILS', fails);
  await b.close();
  process.exitCode = fails || errs.length ? 1 : 0;
})();
