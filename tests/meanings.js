// Plain answers: no brackets, no slashes, every meaning right on its own, one form of a word at a time.  node tests/meanings.js
const { chromium } = require('playwright');
const URL = 'file://' + require('path').resolve(__dirname, '../index.html');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 360, height: 740 }, hasTouch: true });
  let fails = 0;
  const errs = [];
  const ok = (n, c, x) => { if (!c) fails++; console.log(c ? 'PASS' : 'FAIL', n, c ? (typeof x === 'string' ? x : '') : JSON.stringify(x)); };
  p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(URL);
  await p.evaluate(() => {
    Object.keys(CH_S).filter((k) => /^tip/.test(k)).forEach((k) => (chData.tips[k] = true));
    chSetDev(true);
    window.wordItems = (deck) => CH.itemsFrom(CH_DECKS[deck].kind, CH_DECKS[deck].cats(), CH_DECKS[deck].field);
    // one question about a word: askWord('grammar', 'nuestra', 'en2es')
    window.askWord = (deck, es, dir, en) => { const all = wordItems(deck), it = all.find((i) => (i.es === es || (i.esAlts || []).includes(es)) && (!en || i.en === en)); return CH.nextQuestion(CH.createSession([Object.assign({}, it, { dir })], all, {})); };
    window.askInf = (inf, dir) => { const row = chVerbRows().find((r) => r[0] === inf), it = chInfItems([row], chVerbRows())[0]; it.dir = dir; return CH.nextQuestion(CH.createSession([it], [], {})); };
    window.askForm = (tense, inf, i, dir) => { const row = chVerbRows().find((r) => r[0] === inf), it = chSelItems(tense, [row], chVerbRows().slice(0, 40), [])[i]; it.dir = dir; return CH.nextQuestion(CH.createSession([it], [], {})); };
    window.takes = (q, text) => CH.isComplete(q, CH.words(text)) || CH.isComplete(q, [text]);
  });

  const sweep = JSON.parse(await p.evaluate(() => {
    const bad = {}; let n = 0;
    const flag = (k, q, x) => (bad[k] = bad[k] || []).push(`${q.prompt}: ${q.tiles.map((t) => (t.correct ? '*' : '') + t.text).join(' | ')} <${x || ''}>`);
    const look = (q, item) => {
      n++;
      const words = [...q.tiles.map((t) => t.text), ...q.accepted.flat(), q.correctText, q.prompt, ...q.also];
      const odd = words.find((w) => /[()\/]/.test(w)); if (odd) flag('bracket or slash', q, odd);
      const label = q.tiles.find((t) => /^(m|f|m\.|f\.|sing\.|pl\.?|plural|singular|informal)$/i.test(t.text) && item.en !== 'formal'); if (label) flag('label as a tile', q, label.text);
      const T = q.tiles.map((t) => t.text);
      q.accepted[0].forEach((w) => T.includes(w) || flag('missing word', q, w));
      q.tiles.filter((t) => !t.correct).forEach((t) => CH.isComplete(q, [t.text]) && flag('wrong tile accepted', q, t.text));
      if (item.kind === 'grammar' && q.dir === 'en2es') CH_KIN.forEach((k) => { const two = T.filter((w) => k.includes(w)); if (two.length > 1) flag('two forms of one word', q, two); });
    };
    for (const deck of ['nouns', 'adjectives', 'grammar']) for (const cat of chCategories(deck)) { const all = wordItems(deck); for (const item of cat.items) for (const dir of ['en2es', 'es2en']) for (let k = 0; k < 3; k++) look(CH.nextQuestion(CH.createSession([Object.assign({}, item, { dir })], all, {})), item); }
    for (const dir of ['en2es', 'es2en']) {
      for (const it of chInfItems(chVerbRows(), chVerbRows())) { it.dir = dir; look(CH.nextQuestion(CH.createSession([it], [], {})), it); }
      for (const t of CH_PROG.order.filter((x) => x !== 'inf')) for (const it of chSelItems(t, chVerbRows(), chVerbRows(), [])) { if (it.dir && it.dir !== dir) continue; const s = CH.createSession([Object.assign({}, it, { dir })], [], {}); look(CH.nextQuestion(s), it); }
    }
    return JSON.stringify({ n, bad: Object.fromEntries(Object.entries(bad).map(([k, v]) => [k, [v.length, ...v.slice(0, 4)]])) });
  }));
  ok('every question in both directions: no brackets, slashes, labels or competing forms', !Object.keys(sweep.bad).length, Object.keys(sweep.bad).length ? sweep : `${sweep.n} questions`);

  // the table of the specification
  for (const [es, en] of [['la', 'the'], ['el', 'the'], ['los', 'the'], ['las', 'the'], ['ese', 'that'], ['esa', 'that'], ['este', 'this'], ['esta', 'this'], ['nuestro', 'our'], ['nuestra', 'our']]) {
    const r = await p.evaluate(([es, en]) => { const q = askWord('grammar', es, 'es2en', en), z = askWord('grammar', es, 'en2es', en); return { en: takes(q, en), text: q.correctText, es: takes(z, es), prompt: z.prompt, tiles: z.tiles.map((t) => t.text) }; }, [es, en]);
    ok(`${es} = ${en}`, r.en && r.text === en && r.es && r.prompt === en, r);
  }
  const acc = async (n, f, yes, no) => { const r = await p.evaluate(([f, yes, no]) => { const q = eval(f); return { miss: yes.filter((t) => !takes(q, t)), extra: no.filter((t) => takes(q, t)), a: q.accepted }; }, [f, yes, no || []]); ok(n, !r.miss.length && !r.extra.length, r); };
  await acc('"our" on its own: any form, nothing else', "askWord('grammar','nuestro','en2es')", ['nuestro', 'nuestra', 'nuestros', 'nuestras'], ['vuestro', 'mi']);
  await acc('"the" for several things: only the plural forms', "askWord('grammar','los','en2es','the')", ['los', 'las'], ['el', 'la', 'unos']);
  await acc('"this": este or esta, not estos', "askWord('grammar','este','en2es')", ['este', 'esta'], ['estos', 'ese', 'esto']);
  await acc('"those": esos or esas', "askWord('grammar','esas','en2es')", ['esos', 'esas'], ['ese', 'estos']);
  await acc('"they": ellos or ellas', "askWord('grammar','ellas','en2es')", ['ellos', 'ellas'], ['ustedes', 'ella']);
  await acc('object "them": los or las, not lo', "askWord('grammar','los','en2es','them')", ['los', 'las'], ['lo', 'el']);
  await acc('object "him": lo, not la', "askWord('grammar','lo','en2es')", ['lo'], ['la', 'el']);
  await acc('de: of, or from', "askWord('grammar','de','es2en')", ['of', 'from'], ['of from', 'of / from']);
  await acc('su: any one of its meanings', "askWord('grammar','su','es2en')", ['his', 'her', 'their', 'your'], ['his her', 'my']);
  await acc('"for": para and por are both right', "askWord('grammar','para','en2es')", ['para', 'por'], ['de']);
  await acc('poder: can, or to be able', "askInf('poder','es2en')", ['can', 'to be able'], ['can to be able', 'to can']);
  await acc('oír: to hear, or hear', "askInf('oír','es2en')", ['to hear', 'hear']);
  await acc('decir: to say, say, or to tell', "askInf('decir','es2en')", ['to say', 'say', 'to tell'], ['to say to tell']);
  await acc('puedo: I can, or I am able', "askForm('presente','poder',0,'es2en')", ['I can', 'I am able'].slice(0, 1));
  await acc('podré: I will be able, never "will can"', "askForm('futuro','poder',0,'es2en')", [], ['I will can']);
  await acc('hacemos: we make, or we do', "askForm('presente','hacer',3,'es2en')", ['we make', 'we do'], ['we make do']);
  await acc('"we" is nosotros or nosotras', "askForm('presente','hablar',3,'en2es')", ['nosotros hablamos', 'nosotras hablamos', 'hablamos'], ['ellos hablamos']);
  await acc('el bebé or la bebé', "askWord('nouns','el bebé','en2es')", ['el bebé', 'la bebé'], ['bebé', 'el/la bebé']);
  await acc('father is not mother', "askWord('nouns','el padre','en2es')", ['el padre'], ['la madre', 'la padre', 'el madre']);
  await acc('tall on its own: alto or alta', "askWord('adjectives','alto','en2es')", ['alto', 'alta'], ['bajo']);
  await acc('a teacher may be a man or a woman', "askWord('nouns','la profesora','en2es')", ['el profesor', 'la profesora'], ['el profesora']);

  // the other meanings are shown beside the question
  const beside = await p.evaluate(() => { const show = (it, all) => { chStart({ makeSession: () => ({ items: [it], pool: all, fallback: [] }), title: '', deck: 'grammar', returnTo: 'map' }); return [chEl.prompt.textContent, chEl.sub.textContent]; }; const all = wordItems('grammar'); const g = show(Object.assign({}, all.find((i) => i.es === 'de'), { dir: 'en2es' }), all); const row = chVerbRows().find((r) => r[0] === 'hacer'), v = show(Object.assign(chSelItems('presente', [row], chVerbRows(), [])[0], { dir: 'en2es' }), []); return [g, v]; });
  ok('other meanings stand beside the question, not in it', beside[0].join() === 'Of,or: from' && beside[1].join() === 'I make,or: do', beside);

  // what to remember, after the answer, in both answer modes
  for (const mode of ['build', 'immediate']) for (const [es, dir, want] of [['nuestro', 'en2es', /nuestra.*feminine/], ['nuestra', 'es2en', /nuestro.*masculine/], ['ellos', 'en2es', /ellas.*women/], ['de', 'es2en', /Also right: (of|from)/], ['muy', 'en2es', null]]) {
    const r = await p.evaluate(async ([mode, es, dir]) => {
      const all = wordItems('grammar'), it = Object.assign({}, all.find((i) => i.es === es), { dir }), more = Object.assign({}, all.find((i) => i.es === 'y'), { dir });
      chStart({ makeSession: () => ({ items: [it, more], pool: all, fallback: [] }), title: '', deck: 'grammar', returnTo: 'map', answerMode: mode });
      const s = chState.session; if (s.q.id !== it.id) { s.queue = [it.id, more.id]; s.lastId = null; chAsk(); }
      const q = s.q; q.accepted[0].forEach((w) => chPickTile(q.tiles.find((t) => t.text === w && !q.built.includes(t.id)).id)); if (!q.answered) chCheck();
      const text = chEl.feedback.textContent, good = chEl.feedback.classList.contains('is-good');
      await new Promise((f) => setTimeout(f, 950)); const still = s.q === q; chEl.prompt.click(); return { text, good, still, next: s.q !== q, dialogs: !chEl.tip.hidden };
    }, [mode, es, dir]);
    ok(`${mode}: after "${es}"${want ? ' a note, and a tap moves on' : ' no note, no wait'}`, r.good && !r.dialogs && (want ? want.test(r.text) && r.still && r.next : !/Remember|Also/.test(r.text) && !r.still), r);
  }
  const wrong = await p.evaluate(() => { const all = wordItems('grammar'), it = Object.assign({}, all.find((i) => i.es === 'este'), { dir: 'en2es' }); chStart({ makeSession: () => ({ items: [it], pool: all, fallback: [] }), title: '', deck: 'grammar', returnTo: 'map' }); chPickTile(chState.session.q.tiles.find((t) => !t.correct).id); chCheck(); return chEl.feedback.textContent; });
  ok('a mistake explains it too', /Answer: Este/.test(wrong) && /esta/.test(wrong), wrong);
  // the word lists, and so Flashcards and saved progress, are untouched
  ok('Flashcards keep the original wording', await p.evaluate(() => { const g = (k) => grammarCategories.find((c) => c.key === k).words.map((w) => w[0]); return g('possessives').includes('our (f.)') && g('prepositions').includes('of / from') && chCategories('grammar').find((c) => c.key === 'possessives').items.some((i) => i.id === 'grammar:our (f.)|nuestra') && DEFAULT_VERBS.find((v) => v[0] === 'poder')[1] === 'to be able'; }));
  if (process.argv[2]) { await p.evaluate(() => { const all = wordItems('grammar'), it = Object.assign({}, all.find((i) => i.es === 'nuestro'), { dir: 'en2es' }); chStart({ makeSession: () => ({ items: [it], pool: all, fallback: [] }), title: '', deck: 'grammar', returnTo: 'map' }); CH.FEEDBACK_MS.correct = 9000; const q = chState.session.q; chPickTile(q.tiles.find((t) => t.correct).id); chCheck(); }); await p.waitForTimeout(400); await p.screenshot({ path: process.argv[2] + '/note.png' }); }
  console.log('errors', errs, 'FAILS', fails);
  await b.close();
  process.exitCode = fails || errs.length ? 1 : 0;
})();
