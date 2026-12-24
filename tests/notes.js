// What there is to learn from an answer comes in a window that waits; never against the clock. Badges and their words.
// node tests/notes.js [folder for pictures]
const { chromium } = require('playwright');
const URL = 'file://' + require('path').resolve(__dirname, '../index.html');
(async () => {
  const b = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  const p = await b.newPage({ viewport: { width: 360, height: 740 }, hasTouch: true });
  let fails = 0;
  const errs = [];
  const ok = (n, c, x) => { if (!c) fails++; console.log(c ? 'PASS' : 'FAIL', n, c ? '' : JSON.stringify(x)); };
  p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(URL);
  await p.evaluate(() => {
    Object.keys(CH_S).filter((k) => /^tip/.test(k)).forEach((k) => (chData.tips[k] = true));
    chSetDev(true);
    window.play = (es, dir, meta, wrong) => {
      const all = ['grammar', 'nouns'].flatMap((d) => CH.itemsFrom(CH_DECKS[d].kind, CH_DECKS[d].cats(), CH_DECKS[d].field)), pick = (x) => Object.assign({}, all.find((i) => i.es === x || (i.esAlts || []).includes(x)), { dir });
      const it = pick(es), more = pick('y');
      chStart(Object.assign({ makeSession: () => ({ items: [it, more], pool: all, fallback: [] }), title: '', returnTo: 'map' }, meta));
      const s = chState.session;
      if (s.q.id !== it.id) { s.queue = [it.id, more.id]; s.lastId = null; chAsk(); }
      window.asked = s.q;
      const q = s.q;
      if (wrong) chPickTile(q.tiles.find((t) => !t.correct).id);
      else q.accepted[0].forEach((w) => chPickTile(q.tiles.find((t) => t.text === w && !q.built.includes(t.id)).id));
      if (!q.answered) chCheck();
    };
    window.now = () => ({ open: !chEl.tip.hidden, note: chEl.tip.classList.contains('is-note') && !chEl.tip.hidden, title: (chEl.tip.querySelector('h3') || {}).textContent, text: (document.getElementById('ch-tip-text') || {}).textContent, answer: (chEl.tip.querySelector('.ch-tip-answer') || {}).textContent, button: (chEl.tip.querySelector('button') || {}).textContent, same: chState.session.q === window.asked, streak: chState.session.streak, done: chState.session.done.size, bar: chEl.count.textContent, focus: document.activeElement === chEl.tip.querySelector('button') });
  });
  for (const mode of ['build', 'immediate']) for (const [es, dir, want] of [['nuestro', 'en2es', /nuestra.*feminine/], ['nuestra', 'es2en', /nuestro.*masculine/], ['ellos', 'en2es', /ellas.*women/], ['ellas', 'es2en', /ellos.*mixed/], ['mis', 'en2es', /mi.*one person/], ['el', 'en2es', /los libros/], ['bebé', 'en2es', /(el|un) bebé.*(la|una) bebé/]]) {
    const word = es === 'bebé' ? 'la bebé' : es;
    await p.evaluate(([es, dir, mode]) => play(es, dir, { answerMode: mode }), [word, dir, mode]);
    const at0 = await p.evaluate(() => now());
    await p.waitForTimeout(700);
    const at1 = await p.evaluate(() => now());
    await p.waitForTimeout(3200);
    const at2 = await p.evaluate(() => now());
    await p.touchscreen.tap(180, 120); // beside the window
    const at3 = await p.evaluate(() => now());
    await p.click('[data-tip-close]');
    const at4 = await p.evaluate(() => now());
    ok(`${mode}, "${es}": cheered first, then explained, and it waits for Continue`, !at0.open && at0.streak === 1 && at0.bar === '1 / 2' && at1.note && want.test(at1.text) && at1.button === 'Continue' && at1.focus && at2.note && at2.same && at3.note && !at4.open && !at4.same, [at0, at1, at2, at3, at4]);
  }
  await p.evaluate(() => play('muy', 'en2es', {}));
  await p.waitForTimeout(950);
  let r = await p.evaluate(() => now());
  ok('nothing to explain: no window, straight on', !r.open && !r.same, r);
  await p.evaluate(() => play('este', 'en2es', {}, true));
  await p.waitForTimeout(950);
  r = await p.evaluate(() => now());
  ok('after a mistake it also gives the answer', r.note && r.title === 'Not quite.' && /Este/.test(r.answer) && /esta/.test(r.text), r);
  if (process.argv[2]) await p.screenshot({ path: process.argv[2] + '/note-wrong.png' });
  await p.keyboard.press('Escape');
  ok('Escape closes it and the next question comes', await p.evaluate(() => !now().open && !now().same));
  await p.evaluate(() => play('nuestro', 'en2es', {}));
  await p.waitForTimeout(950);
  if (process.argv[2]) await p.screenshot({ path: process.argv[2] + '/note.png' });
  await p.keyboard.press('Enter');
  ok('Enter presses Continue', await p.evaluate(() => !now().open && !now().same));
  // leaving while it is open, or before it comes
  await p.evaluate(() => { play('nuestro', 'en2es', {}); chExit(); });
  await p.waitForTimeout(800);
  ok('no window after leaving', await p.evaluate(() => chEl.tip.hidden));
  // against the clock
  for (const mode of ['time', 'boss']) {
    await p.evaluate((mode) => play('nuestro', 'en2es', { mode, seconds: 60 }), mode);
    const left = await p.evaluate(() => chState.deadline);
    await p.waitForTimeout(900);
    r = await p.evaluate(() => Object.assign(now(), { deadline: chState.deadline }));
    ok(`${mode}: no window, no pause, on to the next question`, !r.open && !r.same && r.deadline === left, r);
  }
  // never twice the same thing
  const twice = await p.evaluate(() => { const s = {}; return [chOnceNote(s, { key: 'noteFem', args: ['alta'] }), chOnceNote(s, { key: 'noteFem', args: ['alta'] }), chOnceNote(s, { key: 'noteFem', args: ['otra'] }), chOnceNote(s, { key: 'noteThe', args: [], once: true }), chOnceNote(s, { key: 'noteThe', args: [], once: true })].map(Boolean).join(); });
  ok('the same thing is explained once per session', twice === 'true,false,true,true,false', twice);

  // ---- the Auxiliary badge ----
  const aux = await p.evaluate(() => {
    const tags = (t, inf) => { const row = chVerbRows().find((x) => x[0] === inf); return chSelItems(t, [row], chVerbRows(), []).every((it) => ['en2es', 'es2en'].every((d) => it.build(d).tags.includes('auxiliary'))); };
    const any = (t, inf) => { const row = chVerbRows().find((x) => x[0] === inf); return chSelItems(t, [row], chVerbRows(), []).some((it) => ['en2es', 'es2en'].some((d) => it.build(d).tags.includes('auxiliary'))); };
    const sent = Object.keys(CH_SENTENCES).flatMap(chSentences).filter((i) => i.tense === 'presente').some((i) => i.build('en2es').tags.includes('auxiliary'));
    return { haber: tags('perfecto', 'hacer') && tags('condicional_compuesto', 'ver'), perfect: tags('perfecto', 'comer') && tags('pluscuamperfecto', 'ir'), tener: any('presente', 'tener') || any('perfecto', 'tener') !== true, hacer: any('presente', 'hacer') || any('preterito', 'hacer'), sent };
  });
  ok('Auxiliary: with the perfect tenses, not with tener or a plain "has"', aux.haber && aux.perfect && !aux.tener && !aux.hacer && !aux.sent, aux);
  for (const [w, h] of [[360, 740], [320, 568], [740, 360]]) {
    await p.setViewportSize({ width: w, height: h });
    await p.evaluate(() => { const row = chVerbRows().find((x) => x[0] === 'comer'), it = Object.assign(chSelItems('perfecto', [row], chVerbRows(), [])[4], { dir: 'en2es' }); chStart({ makeSession: () => ({ items: [it], pool: [], fallback: [] }), title: '', returnTo: 'map' }); });
    await p.click('.ch-mark.is-auxiliary');
    const t = await p.evaluate(() => { const r = chEl.markTip.getBoundingClientRect(), a = chEl.built.getBoundingClientRect(), m = document.querySelector('.ch-mark.is-auxiliary').getBoundingClientRect(), c = getComputedStyle(document.querySelector('.ch-mark.is-auxiliary')).backgroundColor; return { text: chEl.markTip.textContent, clear: r.bottom <= a.top + 1 || r.right <= a.left || r.left >= a.right, badge: r.bottom <= m.top + 1, inside: r.top >= 0 && r.left >= 0 && r.right <= innerWidth, r: [r.top, r.bottom, a.top], c, label: document.querySelector('.ch-mark.is-auxiliary').textContent }; });
    ok(`${w}x${h}: its explanation opens above it and leaves the answer free`, t.label === 'Auxiliary' && /he has done/.test(t.text) && t.clear && t.badge && t.inside, t);
    if (process.argv[2] && w === 360) await p.screenshot({ path: process.argv[2] + '/aux.png' });
    await p.click('#ch-dir', { force: true }).catch(() => p.keyboard.press('Escape'));
    ok(`${w}x${h}: a tap elsewhere closes it`, await p.evaluate(() => chEl.markTip.hidden || (document.body.click(), chEl.markTip.hidden)));
  }
  console.log('errors', errs, 'FAILS', fails);
  await b.close();
  process.exitCode = fails || errs.length ? 1 : 0;
})();
