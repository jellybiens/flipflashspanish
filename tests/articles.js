// Nouns with "the", "a", "an" and "some": which article is right, and that the others are not. And "haber": only a helper.
// Run: NODE_PATH=$(npm root -g) node tests/articles.js
const { chromium } = require('playwright');
const URL = 'file://' + require('path').resolve(__dirname, '../index.html');
(async () => {
  let fails = 0;
  const errs = [];
  const ok = (n, c, x) => { if (!c) fails++; console.log(c ? 'PASS' : 'FAIL', n, c ? '' : JSON.stringify(x).slice(0, 1200)); };
  const b = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  const p = await b.newPage();
  p.on('pageerror', (e) => errs.push(e.stack));
  await p.goto(URL);
  await p.evaluate(() => {
    window.NN = CH.itemsFrom('noun', CH_DECKS.nouns.cats(), 'nouns');
    window.question = (it, dir, way) => { const s = CH.createSession([Object.assign({}, it, { dir, way })], NN, {}); return CH.nextQuestion(s); };
    window.right = (q, text) => q.accepted.some((a) => a.join(' ') === text);
  });

  // ---- one by one ----
  const table = [['el perro', 'the', 'the dog', ['a dog', 'dog', 'some dog']], ['el perro', 'a', 'a dog', ['the dog', 'dog', 'an dog']], ['la manzana', 'a', 'an apple', ['a apple', 'the apple']], ['los zapatos', 'the', 'the shoes', ['some shoes', 'shoes']], ['los zapatos', 'a', 'some shoes', ['the shoes', 'a shoes']], ['el agua', 'the', 'the water', ['some water', 'a water']], ['el padre', 'the', 'the father', ['a father']], ['el padre', 'a', 'a father', ['the father']], ['la hora', 'a', 'an hour', ['a hour']], ['la universidad', 'a', 'a university', ['an university']], ['los padres', 'a', 'some parents', ['the parents', 'a parents']], ['los grandes almacenes', 'a', 'a department store', ['some department store']]];
  const r = await p.evaluate((table) => table.map(([es, way, yes, no]) => { const it = NN.find((x) => x.es === es); if (!it) throw new Error('no ' + es); const q = question(it, 'es2en', way), z = question(it, 'en2es', way); return [es, way, q.prompt, right(q, yes), no.filter((x) => right(q, x)), z.prompt === yes || z.prompt, right(z, q.prompt)]; }), table);
  ok('the article of the Spanish noun decides: the, a, an or some', r.every((x) => x[3] && !x[4].length && x[5] === true && x[6]), r);
  ok('un, una, unos', r[1][2] === 'un perro' && r[2][2] === 'una manzana' && r[4][2] === 'unos zapatos' && r[9][2] === 'una universidad', r.map((x) => x[2]));
  const water = await p.evaluate(() => { const it = NN.find((x) => x.es === 'el agua'), seen = new Set(), bad = []; for (let i = 0; i < 60; i++) { const q = question(it, 'es2en', 'some'), z = question(it, 'en2es', 'some'); seen.add(z.prompt); if (q.prompt !== 'agua' || !right(q, 'water') || !right(q, 'some water') || right(q, 'the water') || right(q, 'a water') || !right(z, 'agua') || right(z, 'el agua') || q.note || z.note) bad.push([q.prompt, z.prompt, q.accepted, z.accepted, q.note]); } return { seen: [...seen].sort(), bad: bad.slice(0, 3) }; });
  ok('agua is water or some water, not the water', !water.bad.length && water.seen.join() === 'some water,water', water);

  // ---- all of them ----
  const all = await p.evaluate(() => {
    const bad = [], count = { the: 0, a: 0, some: 0, only: 0 };
    const def = { el: 1, la: 1, los: 1, las: 1 }, ind = { un: 1, una: 1, unos: 1, unas: 1 };
    for (const it of NN) {
      const ways = chWaysOf(it);
      if (!ways.length) { count.only++; continue; }
      for (const way of ways) for (const dir of ['es2en', 'en2es']) {
        const q = question(it, dir, way), E = dir === 'es2en' ? q.accepted.map((x) => x.join(' ')) : chAltsOf(way === 'the' ? it : chInWay(it, way)), S = dir === 'en2es' ? q.accepted.map((x) => x.join(' ')) : [q.prompt];
        count[way]++;
        const no = (why) => bad.push([it.id, way, dir, why, E, S]);
        if (way === 'the' && (E.some((x) => !/^the /.test(x)) || S.some((x) => !def[x.split(' ')[0]]))) no('not definite');
        if (way === 'a' && (E.some((x) => !/^(a|an|some) /.test(x)) || S.some((x) => !ind[x.split(' ')[0]]))) no('not indefinite');
        if (way === 'some' && S.some((x) => def[x.split(' ')[0]] || ind[x.split(' ')[0]])) no('an article too many');
        if (E.some((x) => /^a [aeio]/.test(x) || /^an [^aeiouh]/.test(x) || /^a hour/.test(x))) no('a or an');
        // Spanish: gender and number stay, and "a" is one thing, "some" several
        if (way === 'a') { const s = S[0].split(' ')[0], d = it.es.split(' ')[0]; if (!it.es.includes('/') && S.some((x) => x === chInWay(it, 'a').es) && { un: 'el', una: 'la', unos: 'los', unas: 'las' }[S.find((x) => x === chInWay(it, 'a').es).split(' ')[0]] !== d) no('gender or number'); if (/s$/.test(s) !== /^some /.test(E[0]) && it.es !== 'los grandes almacenes') no('one or several'); }
        // the choice is real: another article is on offer, and it is wrong
        const tiles = q.tiles.map((t) => t.text), arts = tiles.filter((t) => (dir === 'es2en' ? /^(the|a|an|some)$/ : /^(el|la|los|las|un|una|unos|unas)$/).test(t));
        if (arts.length < (way === 'some' ? 1 : 2)) no('no choice of article: ' + tiles);
        const words = q.tiles.filter((t) => t.correct).map((t) => t.text), noun = words[words.length - 1];
        q.tiles.filter((t) => !t.correct && arts.includes(t.text)).forEach((t) => { if (right(q, [t.text, ...words.slice(way === 'some' && words.length === 1 ? 0 : 1)].join(' '))) no('also takes ' + t.text); });
        if (!q.accepted.some((a) => { const have = tiles.slice(); return a.every((w) => have.includes(w) && have.splice(have.indexOf(w), 1)); })) no('cannot be built');
      }
    }
    return { count, nbad: bad.length, bad: bad.slice(0, 5) };
  });
  ok(`${all.count.the} questions with the, ${all.count.a} with a or some, ${all.count.some} without; ${all.count.only} words keep their one form`, all.nbad === 0 && all.count.a > 500 && all.count.some >= 40, all);
  const mix = await p.evaluate(() => {
    chSetDev(true);
    const out = {};
    for (const id of ['words:family', 'words:food', 'cut:1a', 'tb-2', 'wb3:w3']) { const n = { the: 0, other: 0, saved: true }; for (let k = 0; k < 25; k++) { const m = /^wb/.test(id) ? chOpenBoss(chBossById(id)) : chOpenLesson(id), x = m.makeSession(), s = CH.createSession(x.items, x.pool, { fallback: x.fallback }, { mode: m.mode }); while (s.status === 'playing') { const q = CH.nextQuestion(s); if (!q) break; if (chWaysOf(q.item).length) n[q.way === 'the' ? 'the' : 'other']++; if (q.item !== s.items.get(q.id)) n.saved = false; CH._resolve(s, q, true); } } out[id] = n; }
    return out;
  });
  ok('lessons, shortcuts, reviews and bosses mix them, and every answer counts for its word', Object.values(mix).every((n) => n.the > 0 && n.other > 0 && n.saved) && mix['words:family'].other / (mix['words:family'].the + mix['words:family'].other) < 0.55, mix);
  const notes = await p.evaluate(() => { const it = NN.find((x) => x.esAlts.length > 1), q = question(it, 'es2en', 'a'); return [q.note, q.accepted]; });
  ok('the note on gender follows the article', notes[0] && notes[0].key === 'noteBoth' && /^un /.test(notes[0].args[0]) && /^una /.test(notes[0].args[1]), notes);
  const sent = await p.evaluate(() => { const list = Object.keys(CH_SENTENCES).flatMap(chSentences), it = list.find((i) => i.es.toLowerCase() === 'quiero pan' || i.es.toLowerCase() === 'yo quiero pan'), bad = []; list.forEach((i) => i.all.en.forEach((e) => i.all.es.forEach((s) => { const n = (t, re) => (t.toLowerCase().match(re) || []).length; if (n(s, /\bun[oa]?s?\b/g) === 0 && /\ban? (?!lot|little)/i.test(e) && !/\b(ser|es|soy|eres|somos|son|era|sea|será|otr[oa]|medi[oa]|sin|tan|en|qué|cien|mil|como)\b/i.test(s)) bad.push([s, e]); }))); return { some: it && it.all.en, bad: bad.slice(0, 5), nbad: bad.length }; });
  ok('sentences: "quiero pan" is also "I want some bread"', sent.some && sent.some.some((x) => /some bread/.test(x)) && sent.some.some((x) => /want bread/.test(x)), sent);
  ok('sentences: no "a" in English without "un" or "una" in Spanish, apart from jobs, "otro" and the like', sent.nbad === 0, sent);

  // ---- haber ----
  const h = await p.evaluate(() => {
    const out = { taught: [], tiles: 0, compound: {}, ids: [], title: chLesson('verbs:1').obj.en, one: chLessonIds(chLesson('verbs:1')).length, groups: Array.from({ length: 30 }, (_, i) => chGroupRows(i + 1).length), flash: verbs.some((v) => v[0] === 'haber') };
    const alone = /^(haber|hube|hubiste|hubo|hubimos|hubisteis|hubieron|habiendo|habido)$/;
    chCurriculum().order.map(chLesson).forEach((l) => {
      chLessonIds(l).forEach((id) => /:haber(:|$)/.test(id) && out.ids.push(l.id + ' ' + id));
      if (l.kind === 'words') return;
      chLessonLists(l).flat().forEach((it) => {
        if (it.inf === 'haber') out.taught.push([l.id, it.id]);
        if (l.worldN > 4 && Math.random() < 0.7) return;
        ['en2es', 'es2en'].forEach((dir) => { const q = CH.nextQuestion(CH.createSession([Object.assign({}, it, { dir })], [], {})); q.tiles.forEach((t) => { if (alone.test(t.text) || (l.kind === 'verbs' && /^(he|has|ha|hemos|habéis|han)$/.test(t.text) && dir === 'en2es')) out.tiles++ || (out.first = [l.id, q.prompt, t.text]); }); });
      });
    });
    ['perfecto', 'pluscuamperfecto', 'futuro_perfecto', 'condicional_compuesto'].forEach((t) => { out.compound[t] = [['caminar', 0], ['comer', 1], ['terminar', 3], ['salir', 0], ['llegar', 0]].map(([v, i]) => chVerbForms(t, chVerbRows().find((r) => r[0] === v))[i][0]); });
    const bosses = chWorlds().flatMap((w) => ['cp3:' + w.id, 'wb3:' + w.id]).concat(chBossesAvailable().map((x) => x.id));
    out.boss = []; out.perfect = 0;
    bosses.forEach((id) => { const x = chBossById(id); if (x) for (let k = 0; k < 4; k++) chOpenBoss(x).makeSession().items.forEach((i) => { if (i.inf === 'haber') out.boss.push(id); if (/^(perfecto|pluscuamperfecto|futuro_perfecto|condicional_compuesto):/.test(i.id)) out.perfect++; }); });
    return out;
  });
  ok('haber is never asked as a verb of its own: not in a lesson, a shortcut, a review or a boss', !h.taught.length && !h.ids.length && !h.boss.length, h);
  ok('nor offered as a word: no haber, hubo, habiendo; in the present lessons no he, has, ha', h.tiles === 0, h);
  ok('the compound tenses keep it', h.compound.perfecto.join() === 'he caminado,has comido,hemos terminado,he salido,he llegado' && h.compound.pluscuamperfecto[3] === 'había salido' && h.compound.futuro_perfecto[4] === 'habré llegado' && h.compound.condicional_compuesto[1] === 'habrías comido', h.compound);
  ok('and are still asked by the bosses', h.perfect > 0, h.perfect);
  ok('group 1 has four verbs, no other group has changed, none is empty', h.groups[0] === 4 && h.groups.slice(1).every((n) => n === 5) && h.title === 'ser, estar, tener, ir' && h.one === 28, h);
  ok('Flashcards still have it', h.flash);
  const save = await p.evaluate(() => { chSetDev(false); chDoneSet('verbs', 'inf').push('inf:haber'); chDoneSet('verbs', 'presente').push('presente:haber:0'); chData.lessons['verbs:1'] = { done: true, count: 2 }; chData.mastered['verbs:1'] = true; chKnownCache = null; const p = chLessonProgress(chLesson('verbs:1')); return [p.complete, p.mastered, p.total, p.done, chLessonSession(chLesson('verbs:1')).length]; });
  ok('a finished group 1 stays finished, star and all; old answers about haber do no harm', save.join() === 'true,true,28,0,10', save);
  console.log('errors', errs, 'FAILS', fails);
  await b.close();
  process.exitCode = fails || errs.length ? 1 : 0;
})();
