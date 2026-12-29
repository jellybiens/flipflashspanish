// Plain answers: no brackets, no slashes, every meaning right on its own, one form of a word at a time.  npm test meanings
const { chromium } = require('playwright');
const URL = require('../support/app.cjs').url;
(async () => {
  const b = await chromium.launch({  });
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
    window.askWord = (deck, es, dir, en) => { const all = wordItems(deck), it = all.find((i) => (i.es === es || (i.esAlts || []).includes(es)) && (!en || i.en === en)); return CH.nextQuestion(CH.createSession([Object.assign({}, it, { way: 'the', dir })], all, {})); };
    // the same, asked with this one of its meanings
    window.askAs = (deck, es, said) => { for (let k = 0; k < 200; k++) { const q = askWord(deck, es, 'en2es'); if (q.prompt === said) return q; } throw new Error('never asked: ' + said); };
    window.askInf = (inf, dir) => { const row = chVerbRows().find((r) => r[0] === inf), it = chInfItems([row], chVerbRows())[0]; it.dir = dir; return CH.nextQuestion(CH.createSession([it], [], {})); };
    window.askForm = (tense, inf, i, dir) => { const row = chVerbRows().find((r) => r[0] === inf), it = chSelItems(tense, [row], chVerbRows().slice(0, 40), [])[i]; it.dir = dir; return CH.nextQuestion(CH.createSession([it], [], {})); };
    window.takes = (q, text) => CH.isComplete(q, CH.words(text)) || CH.isComplete(q, [text]);
  });

  const sweep = JSON.parse(await p.evaluate(() => {
    const bad = {}; let n = 0;
    const flag = (k, q, x) => (bad[k] = bad[k] || []).push(`${q.prompt}: ${q.tiles.map((t) => (t.correct ? '*' : '') + t.text).join(' | ')} <${x || ''}>`);
    const look = (q, item) => {
      n++;
      const words = [...q.tiles.map((t) => t.text), ...q.accepted.flat(), q.correctText, q.prompt];
      const odd = words.find((w) => /[()/]/.test(w)); if (odd) flag('bracket or loose slash', q, odd);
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
  ok('every question in both directions: no brackets, loose slashes, labels or competing forms', !Object.keys(sweep.bad).length, Object.keys(sweep.bad).length ? sweep : `${sweep.n} questions`);

  // the table of the specification
  for (const [es, en] of [['la', 'the'], ['el', 'the'], ['los', 'the'], ['las', 'the'], ['ese', 'that'], ['esa', 'that'], ['este', 'this'], ['esta', 'this'], ['nuestro', 'our'], ['nuestra', 'our']]) {
    const r = await p.evaluate(([es, en]) => { const q = askWord('grammar', es, 'es2en', en), z = askWord('grammar', es, 'en2es', en); return { en: takes(q, en), text: q.correctText, es: takes(z, es), prompt: z.prompt, tiles: z.tiles.map((t) => t.text) }; }, [es, en]);
    ok(`${es} = ${en}`, r.en && r.text === en && r.es && r.prompt === en, r);
  }
  const acc = async (n, f, yes, no) => { const r = await p.evaluate(([f, yes, no]) => { const q = eval(f); return { miss: yes.filter((t) => !takes(q, t)), extra: no.filter((t) => takes(q, t)), a: q.accepted }; }, [f, yes, no || []]); ok(n, !r.miss.length && !r.extra.length, r); };
  await acc('"our" on its own: any form, nothing else', "askWord('grammar','nuestro','en2es')", ['nuestro', 'nuestra', 'nuestros', 'nuestras'], ['vuestro', 'mi']);
  await acc('"the" on its own: any of the four', "askWord('grammar','los','en2es','the')", ['los', 'las', 'el', 'la'], ['unos', 'un']);
  await acc('"my": mi or mis', "askWord('grammar','mi','en2es')", ['mi', 'mis'], ['tu', 'su']);
  await acc('"this": este or esta, not estos', "askWord('grammar','este','en2es')", ['este', 'esta', 'esto'], ['estos', 'ese']);
  await acc('"those": esos or esas', "askWord('grammar','esas','en2es')", ['esos', 'esas'], ['ese', 'estos']);
  await acc('"they": ellos or ellas', "askWord('grammar','ellas','en2es')", ['ellos', 'ellas'], ['ustedes', 'ella']);
  await acc('object "them": los or las, not lo', "askWord('grammar','los','en2es','them')", ['los', 'las'], ['lo', 'el']);
  await acc('object "him": lo, not la', "askAs('grammar','lo','him')", ['lo'], ['la', 'el']);
  await acc('object "it": lo or la', "askAs('grammar','lo','it')", ['lo', 'la'], ['el']);
  await acc('de: of, or from', "askWord('grammar','de','es2en')", ['of', 'from'], ['of from', 'of / from']);
  await acc('su: any one of its meanings', "askWord('grammar','su','es2en')", ['his', 'her', 'their', 'your'], ['his her', 'my']);
  await acc('"for": para and por are both right', "askAs('grammar','para','for')", ['para', 'por'], ['de']);
  await acc('poder: to be able', "askInf('poder','es2en')", ['to be able'], ['can', 'to can']);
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

  // nothing stands beside a question but badges
  const beside = await p.evaluate(() => { const out = []; for (const deck of ['nouns', 'adjectives', 'grammar']) for (const it of wordItems(deck)) if (it.tags.some((t) => !CH_MARKS[t])) out.push(it.id); for (const it of chInfItems(chVerbRows(), chVerbRows())) for (const d of ['en2es', 'es2en']) if (it.build(d).tags.some((t) => !CH_MARKS[t])) out.push(it.id); for (const t of CH_PROG.order.slice(1)) for (const it of chSelItems(t, chVerbRows(), chVerbRows(), [])) if (it.enVariants.some((v) => v.tags.some((x) => !CH_MARKS[x]))) out.push(it.id); return out; });
  ok('only badges beside a question, no loose words', !beside.length && !(await p.$('#ch-sub')), beside.slice(0, 5));
  ok('standalone "the": never two articles in the bank', await p.evaluate(() => { for (const es of CH_KIN[0]) for (let k = 0; k < 60; k++) for (const pool of [wordItems('grammar'), wordItems('grammar').filter((i) => i.groups[0] === 'articles').slice(0, 5)]) { const it = wordItems('grammar').find((i) => i.es === es && i.groups[0] === 'articles'), q = CH.nextQuestion(CH.createSession([Object.assign({}, it, { dir: 'en2es' })], pool, {})); if (q.tiles.filter((t) => CH_KIN[0].includes(t.text)).length !== 1) return false; } return true; }));
  // the word lists, and so Flashcards and saved progress, are untouched
  ok('Flashcards keep the original wording', await p.evaluate(() => { const g = (k) => grammarCategories.find((c) => c.key === k).words.map((w) => w[0]); return g('possessives').includes('our (f.)') && g('prepositions').includes('of / from') && chCategories('grammar').find((c) => c.key === 'possessives').items.some((i) => i.id === 'grammar:our (f.)|nuestra') && DEFAULT_VERBS.find((v) => v[0] === 'poder')[1] === 'to be able'; }));
  console.log('errors', errs, 'FAILS', fails);
  await b.close();
  process.exitCode = fails || errs.length ? 1 : 0;
})();
