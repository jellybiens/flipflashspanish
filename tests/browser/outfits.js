// What the hero wears: the wardrobe on the map, what opens an outfit, and that it is seen in every world.  npm test outfits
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
      window.card = (id) => document.querySelector(`#ch-wear-outfit [data-value="${id}"]`);
      window.wardrobe = () => { chOpenMap(); document.getElementById('ch-map-clothes').click(); };
      window.seen = (e) => { const c = e.querySelector('canvas'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i]) n++; return n > 1500; };
      // how much of the coat's blue there is, and of the tunic's purple
      window.colours = (c) => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let blue = 0, purple = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3]) { if (d[i + 2] > d[i] + 45 && d[i + 2] > 80 && d[i + 2] < 160 && d[i + 1] < 90) blue++; if (d[i] > 60 && d[i + 2] > d[i + 1] + 35 && d[i] > d[i + 1] + 15) purple++; } return blue > purple ? 'pirate' : 'knight'; };
    });
    return p;
  };
  let p = await open(), r = await p.evaluate(() => {
    const at0 = [chOutfit(), chOutfitOpen(CH_OUTFITS[1])];
    changeSetting('outfit', 'pirate'); const locked = chOutfit();
    chData.bosses['wb3:w1'] = { defeated: true, count: 1 }; const won = chOutfit();
    delete chData.bosses['wb3:w1']; changeSetting('outfit', 'ballgown'); const unknown = chOutfit();
    return { at0, locked, won, unknown };
  });
  ok('the pirate is locked until the first world is won, also by who won it long ago; and nobody wears what is not there', r.at0.join() === 'knight,false' && r.locked === 'knight' && r.won === 'pirate' && r.unknown === 'knight', r);
  await p.context().close();

  p = await open();
  r = await p.evaluate(async () => {
    changeSetting('outfit', 'knight'); chOpenMap(); const button = document.getElementById('ch-map-clothes'), hidden = [button.hidden];
    chSetDev(true); chSetArcade(true); wardrobe(); hidden.push(button.hidden);
    const cards = document.querySelectorAll('#ch-wear-outfit [role="radio"]').length, locked = document.querySelectorAll('.is-locked').length, first = card('knight').getAttribute('aria-checked');
    const seen = {}, all = {};
    for (const o of CH_OUTFITS) { card(o.id).click(); await till(() => [...document.querySelectorAll('.ch-wear-hero')].every(window.seen), 3000); all[o.id] = [...document.querySelectorAll('.ch-wear-hero')].every(window.seen) && !document.querySelector('.is-shadow'); }
    document.querySelector('#ch-wear-body [data-value="woman"]').click(); card('pirate').click();
    const kept = JSON.parse(localStorage.getItem('spanish-flashcards:settings')), on = card('pirate').getAttribute('aria-checked');
    document.querySelector('#ch-wear-body [data-value="man"]').click();
    for (const outfit of CH_OUTFITS.map((o) => o.id)) {
      wardrobe(); card(outfit).click();
      await begin('mix:1a'); await rest(200); seen[`w1 ${outfit}`] = colours(document.querySelector('.ar-knight canvas')); chExit();
      await begin('verbs:5'); seen[`w2 ${outfit}`] = chStage.crew.world.hero; chExit();
    }
    return { hidden, cards, locked, first, kept: [kept.outfit, kept.knight], on, all, seen };
  });
  ok('the shirt on the map is only there with the arcade lessons; in Developer Mode everything is open, seen and kept, and worn in both worlds', r.hidden.join() === 'true,false' && r.cards === 10 && !r.locked && r.first === 'true' && r.kept.join() === 'pirate,woman' && r.on === 'true' && Object.values(r.all).every(Boolean) && r.seen['w1 pirate'] === 'pirate' && r.seen['w1 knight'] === 'knight' && r.seen['w2 pirate'] === 'man' && ['knight', 'caveman', 'candy', 'scifi', 'mystic', 'desert', 'diver', 'snow', 'ki'].every((o) => r.seen[`w2 ${o}`] === `${o}-man`), r);
  // as a player sees it: shadows that can be looked at but not worn, and the message
  r = await p.evaluate(async () => {
    wardrobe(); card('knight').click(); document.querySelector('[data-as-player]').click();
    const locked = document.querySelectorAll('.ch-wear-logo.is-locked').length;
    card('caveman').click(); await till(() => window.seen(document.querySelector('.ch-wear-hero')), 3000);
    const look = { shadows: document.querySelectorAll('.is-shadow').length, seen: window.seen(document.querySelector('.ch-wear-hero')), say: document.getElementById('ch-wear-say').innerText, kept: settings.outfit };
    document.querySelector('[data-look-news]').click(); const news = document.getElementById('ch-sheet').innerText;
    document.querySelector('[data-wear]').click();
    return { locked, look, news, worn: settings.outfit, closed: document.getElementById('ch-sheet').hidden };
  });
  ok('locked: a shadow that breathes and says what opens it, but is not worn; the message lets one put it on', r.locked === 9 && r.look.shadows === 2 && r.look.seen && /World 3/.test(r.look.say) && r.look.kept === 'knight' && /unlocked/.test(r.news) && r.worn === 'caveman' && r.closed, r);
  await p.context().close();
  // what is new, without Developer Mode: once for each world, the last one if there are several
  p = await open();
  r = await p.evaluate(() => {
    const at = () => (chNewOutfit() || {}).id || '-', out = [at()];
    chData.bosses['wb3:w1'] = { defeated: true, count: 1 }; out.push(at()); chTipSeen('outfit:pirate'); out.push(at());
    ['w2', 'w3', 'w4'].forEach((w) => (chData.bosses[`wb3:${w}`] = { defeated: true, count: 1 })); out.push(at()); chOutfitsTold().forEach(chTipSeen); out.push(at());
    return out.join();
  });
  ok('a new outfit is told of once', r === '-,pirate,-,scifi,-', r);
  r = await p.evaluate(() => { const snow = CH_OUTFITS.find((o) => o.id === 'snow'), before = chOutfitOpen(snow); chTipSeen('outfit:snow'); return [before, chOutfitOpen(snow), chOutfitOpen(CH_OUTFITS.find((o) => o.id === 'ki'))].join(); });
  ok('who was told of an outfit keeps it when it moves to a later world', r === 'false,true,false', r);
  await p.context().close();
  p = await open();
  await p.evaluate(() => { chSetDev(true); chSetArcade(true); });
  // standing there: five seconds of breathing, then something else, each time another one
  r = await p.evaluate(() => {
    const bad = [];
    for (const o of CH_OUTFITS) for (const body of ['man', 'woman']) {
      const at = `${o.id} ${body}`, sheet = chHeroSheet(o.id, body), moves = CH_SHEETS[sheet].moves, still = moves.idle.map(([f]) => f), starts = CH_RESTS.map((r) => moves[r].find(([f]) => !still.includes(f))[0]);
      const list = chIdle(sheet), first = list.findIndex(([f]) => starts.includes(f)), before = list.slice(0, first).reduce((t, q) => t + q[1], 0);
      if (before < 5000 || before > 6500 || new Set(list.map(([f]) => f).filter((f) => starts.includes(f))).size < 4) bad.push(`${at} world 1: ${before}`);
      const a = new Actor(chHeroCrew(o.id, body), 0), order = [];
      for (let t = 0; t < 60000; t += 20) { a.t = t; const m = a.seen[0]; if (order[order.length - 1] !== m) order.push(m); if (t < 4900 && m !== 'idle') bad.push(`${at} world 2: ${t}`); if (!a.frame) bad.push(`${at}: no picture at ${t}`); }
      if (new Set(order).size !== 5 || order.some((m, i) => i % 2 === 0 && m !== 'idle')) bad.push(`${at} world 2: ${order}`);
    }
    return bad;
  });
  ok('who stands there breathes for five seconds, then passes the time in four ways, in every outfit and both worlds', !r.length, r);
  // every pose of the first world, as every hero: something is seen, and the feet are where the knight's are
  await p.context().close();
  // what each of them shoots with, at the pirate with the bomb; at the same time as the poses below
  const shots = (async () => {
    const q = await open();
    const flown = await q.evaluate(async () => {
      chSetDev(true); chSetArcade(true); for (const k in CH_MEETINGS) if (k !== 'bomber') delete CH_MEETINGS[k];
      const out = {};
      for (const [outfit, body] of [['ki', 'man'], ['ki', 'woman'], ['desert', 'man'], ['candy', 'woman'], ['mystic', 'man'], ['diver', 'woman'], ['knight', 'man'], ['snow', 'man']]) {
        settings.outfit = outfit; settings.knight = body; await begin('verbs:5');
        const { q: ask } = chState.session, used = new Set(), seen = new Set();
        ask.note = null; ask.accepted[0].map((w) => ask.tiles.find((t) => t.text === w && !used.has(t.id) && used.add(t.id)).id).forEach((t) => document.querySelector(`#ch-tiles [data-id="${t}"]`).click());
        if (chState.session.answerMode === 'build') document.getElementById('ch-check').click();
        await till(() => {
          const now = document.querySelector('.ar-tap.is-now');
          if (now) now.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerId: 1 }));
          chStage.crew.world.things.forEach((t) => /^(fly-|bolt|muzzle)/.test(t.name) && seen.add(t.name));
          return seen.size;
        });
        out[`${outfit}-${body}`] = [...seen].join(); chExit();
      }
      return out;
    });
    await q.context().close();
    return flown;
  })();
  const parts = await Promise.all([0, 1, 2, 3].map(async (part) => { // four pages share the heroes
    const q = await open();
    const res = await q.evaluate(async (part) => {
      chSetDev(true); chSetArcade(true);
      const bad = [], low = [];
      const heroes = CH_OUTFITS.flatMap((o) => ['man', 'woman'].map((body) => [o.id, body])).filter((_, i) => i % 4 === part);
      for (const [outfit, body] of heroes) {
        settings.outfit = outfit; settings.knight = body; await begin('mix:1a');
        for (const pose of CH_POSES) {
          const e = document.querySelector('.ar-knight'); e.chPose(pose); await rest(70);
          const c = e.querySelector('canvas'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i]) n++;
          if (n < 400) bad.push(`${outfit} ${body} ${pose} ${n}`);
          low.push([pose, Math.round(c.getBoundingClientRect().bottom)]);
        }
        chExit();
      }
      return { bad, low, heroes: heroes.length };
    }, part);
    await q.context().close();
    return res;
  }));
  r = await shots;
  ok('each outfit shoots with its own: light, magic, a knife, a sweet, a harpoon; the others with a bolt or a bang', Object.entries(r).every(([who, seen]) => seen === ({ 'knight-man': 'bolt', 'snow-man': 'muzzle' }[who] || `fly-${who}`)), r);
  const low = {};
  parts.flatMap((q) => q.low).forEach(([pose, y]) => (low[pose] ||= []).push(y));
  r = { bad: parts.flatMap((q) => q.bad), heroes: parts.reduce((n, q) => n + q.heroes, 0), apart: Object.entries(low).filter(([, l]) => Math.max(...l) - Math.min(...l) > 14) };
  ok('every pose is there for every hero, on the same ground', !r.bad.length && !r.apart.length && r.heroes === 20, r);

  // the menu, on small screens and in Spanish
  for (const [w, h, lang] of [[320, 568, 'es'], [390, 800, 'en'], [844, 390, 'es']]) {
    p = await open(w, h);
    r = await p.evaluate(async (lang) => {
      changeSetting('lang', lang); applyUiLanguage(); chSetDev(true); chSetArcade(true); wardrobe(); document.querySelector('[data-as-player]').click(); card('scifi').click(); await rest(400);
      const cards = [...document.querySelectorAll('#ch-sheet [role="radio"]')].map((e) => e.getBoundingClientRect());
      return { text: document.getElementById('ch-sheet').innerText.replace(/\s+/g, ' '), over: document.documentElement.scrollWidth - innerWidth, small: cards.filter((c) => c.width < 44 || c.height < 44 || c.right > innerWidth).length };
    }, lang);
    ok(`the menu fits ${w}x${h} in ${lang}`, r.over <= 0 && !r.small && (lang === 'es' ? /Personaje.*Hombre.*Mujer.*Atuendo.*Ciencia ficción.*Mundo 5/ : /Character.*Male.*Female.*Outfit.*Sci-fi.*World 5/).test(r.text), r);
    await p.context().close();
  }
  await b.close();
  console.log('errors', errors, 'FAILS', fails);
  process.exit(fails || errors.length ? 1 : 0);
})().catch((e) => { console.log('FAIL the test itself broke', e.stack); process.exit(1); });
