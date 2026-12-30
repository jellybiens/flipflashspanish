// What the hero wears: the choice in Options, what opens it, and that it is seen in every world.  npm test outfits
const { chromium } = require('playwright');
const URL = require('../support/app.cjs').url;
(async () => {
  let fails = 0;
  const errors = [];
  const ok = (name, good, info) => { if (!good) fails++; console.log(good ? 'PASS' : 'FAIL', name, good ? '' : JSON.stringify(info).slice(0, 900)); };
  const b = await chromium.launch({});
  const open = async (width = 390, height = 800) => {
    const p = await (await b.newContext({ viewport: { width, height } })).newPage();
    p.on('pageerror', (e) => errors.push(e.stack));
    await p.goto(URL);
    await p.evaluate(() => {
      window.rest = (ms) => new Promise((f) => setTimeout(f, ms));
      window.till = async (f, ms = 15000) => { const t0 = performance.now(); while (!f() && performance.now() - t0 < ms) await rest(15); return !!f(); };
      window.begin = async (lesson) => { chOpenMap(); chStart(chOpenLesson(lesson)); if (!chEl.tip.hidden) chCloseTip(); await till(() => chScene.state() === 'wait'); };
      window.card = (id) => document.querySelector(`#opt-outfit [data-value="${id}"]`);
      // how much of the coat's blue there is, and of the tunic's purple
      window.colours = (c) => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let blue = 0, purple = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3]) { if (d[i + 2] > d[i] + 45 && d[i + 2] > 80 && d[i + 2] < 160 && d[i + 1] < 90) blue++; if (d[i] > 60 && d[i + 2] > d[i + 1] + 35 && d[i] > d[i + 1] + 15) purple++; } return blue > purple ? 'pirate' : 'knight'; };
    });
    return p;
  };
  let p = await open(), r = await p.evaluate(() => {
    const at0 = [chOutfit(), chOutfitOpen(CH_OUTFITS[1])];
    changeSetting('outfit', 'pirate'); const locked = chOutfit();
    chData.bosses['wb3:w1'] = { defeated: true, count: 1 }; const won = chOutfit();
    delete chData.bosses['wb3:w1']; changeSetting('outfit', 'caveman'); const unknown = chOutfit();
    return { at0, locked, won, unknown };
  });
  ok('the pirate is locked until the first world is won, also by who won it long ago; and nobody wears what is not there', r.at0.join() === 'knight,false' && r.locked === 'knight' && r.won === 'pirate' && r.unknown === 'knight', r);
  await p.context().close();

  p = await open();
  r = await p.evaluate(async () => {
    changeSetting('outfit', 'knight'); chSetDev(true); chSetArcade(true); document.getElementById('options-button').click();
    const cards = document.querySelectorAll('#opt-outfit .option-card').length, first = card('knight').getAttribute('aria-checked');
    card('pirate').click();
    const kept = JSON.parse(localStorage.getItem('spanish-flashcards:settings')).outfit, on = card('pirate').getAttribute('aria-checked'), body = document.querySelector('#opt-knight .ar-still').style.background.includes('pirate-man');
    const seen = {};
    for (const outfit of ['pirate', 'knight']) {
      card(outfit).click();
      await begin('mix:1a'); await rest(200); seen[`w1 ${outfit}`] = colours(document.querySelector('.ar-knight canvas')); chExit();
      await begin('verbs:5'); seen[`w2 ${outfit}`] = chStage.crew.world.hero; chExit();
    }
    return { cards, first, kept, on, body, seen };
  });
  ok('chosen in Options, kept, and worn in both worlds', r.cards === 2 && r.first === 'true' && r.kept === 'pirate' && r.on === 'true' && r.body && r.seen['w1 pirate'] === 'pirate' && r.seen['w1 knight'] === 'knight' && r.seen['w2 pirate'] === 'man' && r.seen['w2 knight'] === 'knight-man', r);
  // every pose of the first world, as every hero: something is seen, and the feet are where the knight's are
  r = await p.evaluate(async () => {
    const bad = [], low = {};
    for (const outfit of ['knight', 'pirate']) for (const body of ['man', 'woman']) {
      settings.outfit = outfit; settings.knight = body; await begin('mix:1a');
      for (const pose of CH_POSES) {
        const e = document.querySelector('.ar-knight'); e.chPose(pose); await rest(70);
        const c = e.querySelector('canvas'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i]) n++;
        if (n < 400) bad.push(`${outfit} ${body} ${pose} ${n}`);
        (low[pose] ||= []).push(Math.round(c.getBoundingClientRect().bottom));
      }
      chExit();
    }
    return { bad, apart: Object.entries(low).filter(([, l]) => Math.max(...l) - Math.min(...l) > 14) };
  });
  ok('every pose is there for every hero, on the same ground', !r.bad.length && !r.apart.length, r);
  await p.context().close();

  // the menu, on small screens and in Spanish
  for (const [w, h, lang] of [[320, 568, 'es'], [390, 800, 'en'], [844, 390, 'es']]) {
    p = await open(w, h);
    r = await p.evaluate(async (lang) => {
      changeSetting('lang', lang); applyUiLanguage(); chSetDev(true); chSetArcade(true); document.getElementById('options-button').click(); await rest(200);
      const cards = [...document.querySelectorAll('#knight-pick .option-card')].map((e) => e.getBoundingClientRect());
      return { text: document.getElementById('knight-pick').innerText.replace(/\s+/g, ' '), over: document.documentElement.scrollWidth - innerWidth, small: cards.filter((c) => c.width < 100 || c.right > innerWidth).length };
    }, lang);
    ok(`the menu fits ${w}x${h} in ${lang}`, r.over <= 0 && !r.small && (lang === 'es' ? /Personaje.*Cuerpo.*Traje.*Caballero.*Pirata/ : /Character.*Body.*Outfit.*Knight.*Pirate/).test(r.text), r);
    await p.context().close();
  }
  await b.close();
  console.log('errors', errors, 'FAILS', fails);
  process.exit(fails || errors.length ? 1 : 0);
})().catch((e) => { console.log('FAIL the test itself broke', e.stack); process.exit(1); });
