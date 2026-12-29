// Translations: one meaning at a time, articles on both sides or on neither, verbs that must not meet, "can" and
// "could", words said differently elsewhere, questions said like statements.   npm test words
const { chromium } = require('playwright');
const URL = require('../support/app.cjs').url;
(async () => {
  const b = await chromium.launch({  });
  const p = await b.newPage({ viewport: { width: 360, height: 740 } });
  let fails = 0;
  const errs = [];
  const ok = (n, c, x) => { if (!c) fails++; console.log(c ? 'PASS' : 'FAIL', n, c ? '' : JSON.stringify(x).slice(0, 900)); };
  p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(URL);
  const sweep = await p.evaluate(() => {
    chSetDev(true);
    Object.keys(CH_S).filter((k) => /^tip/.test(k)).forEach((k) => (chData.tips[k] = true));
    const all = (d) => CH.itemsFrom(CH_DECKS[d].kind, CH_DECKS[d].cats(), CH_DECKS[d].field);
    window.ask = (it, dir, pool = []) => CH.nextQuestion(CH.createSession([Object.assign({}, it, { dir })], pool, {}));
    window.word = (deck, es, dir) => ask(Object.assign({}, all(deck).find((i) => i.es === es || i.id.endsWith(`|${es}`) || i.esAlso.includes(es) || i.esAlts.includes(es)), { way: 'the' }), dir, all(deck));
    window.verb = (inf, dir) => { const V = chVerbRows(); return ask(chInfItems([V.find((r) => r[0] === inf)], V)[0], dir); };
    window.form = (t, inf, i, dir) => { const V = chVerbRows(); return ask(chSelItems(t, [V.find((r) => r[0] === inf)], V, [])[i], dir); };
    window.takes = (q, text) => CH.isComplete(q, CH.words(text));
    window.bank = (q) => q.tiles.map((t) => t.text);
    const bad = {}, flag = (k, x) => (bad[k] = bad[k] || []).push(x);
    const EN = /^(the|a|an|some)\b/i, ES = /^(el|la|los|las|un|una|unos|unas|al|del)\b/i;
    const verbsIn = (t) => t.toLowerCase().split(' ').flatMap((w) => [...chFamilyOf(w)]);
    let n = 0, meet = 0;
    const look = (q, item) => {
      n++;
      const T = bank(q), fams = T.map((t) => new Set(verbsIn(t)));
      for (const [x, y] of CH_RIVALS) {
        const only = (v, o) => T.filter((t, i) => fams[i].has(v) && !fams[i].has(o));
        if (only(x, y).length || only(y, x).length) meet++;
        if (only(x, y).length && only(y, x).length) flag(`${x} beside ${y}`, [q.prompt, T.join(' | ')]);
      }
      const left = T.slice();
      q.accepted[0].forEach((w) => (left.includes(w) ? left.splice(left.indexOf(w), 1) : flag('the answer cannot be built', [q.prompt, w])));
      if ([q.prompt, q.correctText, ...T, ...q.accepted.flat()].some((t) => /\//.test(t)) || T.some((t) => t.length > 26)) flag('a slash, or too long', [q.prompt, T]);
      if (T.some((t) => /[¿?¡!…,()]/.test(t))) flag('punctuation on a tile', T);
      if (item.kind !== 'sentence' && (T.some((t) => /\bable$/.test(t) && t !== 'to be able') || (/\bable$/.test(q.prompt) && q.prompt !== 'to be able'))) flag('"is able"', [q.prompt, T]);
      if (item.kind === 'noun' && q.prompt !== 'India' && q.correctText !== 'India') {
        const [en, es] = q.dir === 'en2es' ? [q.prompt, q.correctText] : [q.correctText, q.prompt];
        if (EN.test(en) !== ES.test(es) && !(q.way === 'some' && !ES.test(es))) flag('an article on one side only', [en, es]);
      }
    };
    for (const d of ['nouns', 'adjectives', 'grammar']) for (const c of chCategories(d)) for (const it of c.items) for (const dir of ['en2es', 'es2en']) for (let k = 0; k < 2; k++) look(ask(it, dir, all(d)), it);
    for (const dir of ['en2es', 'es2en']) {
      for (let k = 0; k < 6; k++) for (const it of chInfItems(chVerbRows(), chVerbRows())) look(ask(it, dir), it);
      for (const t of CH_PROG.order.slice(1)) for (const it of chSelItems(t, chVerbRows().filter((r) => t === 'presente' || chVerbFits(t, 'all', r)), chVerbRows(), [])) look(ask(it, dir), it);
      for (const m of Object.keys(CH_SENTENCES)) for (const it of chSentences(m)) look(ask(it, dir), it);
    }
    return { n, meet, bad: Object.fromEntries(Object.entries(bad).map(([k, v]) => [k, [v.length, ...v.slice(0, 4)]])) };
  });
  ok(`${sweep.n} questions, both ways: articles match, never a slash, no "is able", no ser beside estar, no saber beside conocer`, !Object.keys(sweep.bad).length && sweep.meet > 500, sweep);

  const t = async (name, code) => { const r = await p.evaluate(code); ok(name, r === true, r); };
  const many = (code) => p.evaluate(`(() => { const out = {}; for (let k = 0; k < 60; k++) { const q = ${code}; const key = q.dir === 'en2es' ? q.prompt : q.correctText; out[key] = [q.accepted.map((a) => a.join(' ')).sort().join(), q.note && q.note.key + ':' + q.note.args.flat().join('+')]; } return out; })()`);
  const one = async (name, code, want) => { const r = await many(code); ok(name, JSON.stringify(Object.entries(r).sort()) === JSON.stringify(Object.entries(want).sort()), r); };
  await one('decir: say or tell, one tile at a time; both are right, and the other is told', "verb('decir', 'es2en')", { 'to say': ['say,tell,to say,to tell', 'noteMeans:decir+to tell'], 'to tell': ['say,tell,to say,to tell', 'noteMeans:decir+to say'] });
  await one('from English one meaning, and nothing about the other', "verb('decir', 'en2es')", { 'to say': ['decir', null], 'to tell': ['decir', null] });
  await one('hacer in a form: does or makes', "form('presente', 'hacer', 3, 'es2en')", { 'we do': ['we do,we make', 'noteMeans:hacer+to make'], 'we make': ['we do,we make', 'noteMeans:hacer+to do'] });
  await one('and asked for: I did, I made', "form('preterito', 'hacer', 0, 'en2es')", { 'I did': ['hice,yo hice', null], 'I made': ['hice,yo hice', null] });
  await one('salir and dejar both leave, so English asks for what only one of them is', "verb('salir', 'en2es')", { 'to go out': ['salir', null] });
  await one('dejar: to let', "verb('dejar', 'en2es')", { 'to let': ['dejar', null] });
  await one('three meanings: two take turns, the third is only told', "verb('subir', 'es2en')", { 'to go up': ['climb,go up,to climb,to go up,to upload,upload', 'noteMeans:subir+to climb+to upload'], 'to climb': ['climb,go up,to climb,to go up,to upload,upload', 'noteMeans:subir+to go up+to upload'] });
  await one('words too: the test, the quiz', "word('nouns', 'la prueba', 'es2en')", { 'the test': ['the quiz,the test', 'noteMeans:la prueba+the quiz'], 'the quiz': ['the quiz,the test', 'noteMeans:la prueba+the test'] });
  await t('"from" is de and desde', () => { for (let k = 0; k < 60; k++) { const q = word('grammar', 'de', 'en2es'); if (q.prompt === 'from') return (takes(q, 'de') && takes(q, 'desde')) || q.accepted; } return 'never asked'; });
  await t('told once in a session, whichever meaning came first', () => { const V = chVerbRows(), its = chSelItems('presente', [V.find((r) => r[0] === 'hacer')], V, []).map((i) => Object.assign({}, i, { dir: 'es2en' })), s = CH.createSession(its, [], {}); let n = 0; while (s.status === 'playing') { const q = CH.nextQuestion(s); if (!q) break; if (q.note) n++; CH._resolve(s, q, true); } return n === 1 || n; });
  await t('poder: can, could, will be able to; the infinitive is one tile', () => {
    const want = { presente: 'You can', preterito: 'You could', imperfecto: 'You could', futuro: 'You will be able to', condicional: 'You would be able to' };
    const got = Object.keys(want).map((k) => [k, form(k, 'poder', 1, 'en2es').prompt]), q = verb('poder', 'es2en'), c = form('condicional', 'poder', 0, 'es2en');
    return (got.every(([k, v]) => v === want[k]) && q.accepted[0].join('+') === 'to be able' && bank(q).includes('to be able') && !bank(q).includes('able') && takes(c, 'I could')) || [got, bank(q), c.accepted];
  });
  await t('articles: the father = el padre, both ways', () => { const a = word('nouns', 'el padre', 'en2es'), z = word('nouns', 'el padre', 'es2en'); return (a.prompt === 'the father' && takes(a, 'el padre') && !takes(a, 'padre') && bank(a).includes('el') && takes(z, 'the father') && !takes(z, 'father') && bank(z).includes('the')) || [a.accepted, z.accepted]; });
  await t('no article where English has none: Monday, red', () => { const a = word('nouns', 'lunes', 'en2es'), z = word('nouns', 'rojo', 'es2en'); return (a.prompt === 'Monday' && takes(a, 'lunes') && takes(a, 'el lunes') && !a.note && z.correctText === 'red') || [a.accepted, a.note, z.correctText]; });
  for (const [es, more] of [['los platos principales', ['los principales']], ['las patatas fritas', ['las papas fritas', 'las papas a la francesa']], ['el jugo', ['el zumo']], ['la computadora', ['el ordenador']], ['el doctor', ['el médico', 'la doctora']]])
    ok(`"${es}": ${more.join(', ')} count too`, await p.evaluate(([es, more]) => { const q = word('nouns', es, 'en2es'); return more.every((m) => takes(q, m)) && takes(q, es) && !!q.note; }, [es, more]));
  const statement = await p.evaluate(async () => {
    const it = Object.assign({}, chSentences('mix:1a').find((i) => /madre o/.test(i.es)), { dir: 'es2en' }), other = Object.assign({}, chSentences('mix:1a')[0], { dir: 'es2en' }), out = [];
    for (const mode of [undefined, 'time']) for (const text of ['are you the mother or the sister', 'you are the mother or the sister', 'you the are mother or the sister']) {
      if (mode && /^you the/.test(text)) continue;
      chStart({ makeSession: () => ({ items: [it, other], pool: [], fallback: [] }), title: '', returnTo: 'map', mode, seconds: 90 });
      const s = chState.session; if (s.q.id !== it.id) { s.queue = [it.id, other.id]; s.lastId = null; chAsk(); }
      const q = s.q;
      text.split(' ').forEach((w) => { const x = q.tiles.find((t) => t.text === w && !q.built.includes(t.id)); x && chPickTile(x.id); });
      if (!q.answered) chCheck();
      await new Promise((f) => setTimeout(f, 700));
      out.push([mode || 'build', text, s.done.has(it.id), s.lives, s.streak, chEl.tip.hidden ? '' : document.getElementById('ch-tip-text').textContent]);
    }
    return out;
  });
  ok('"You are the mother or the sister?" counts, and the usual form is shown', statement[0][2] && !statement[0][5] && statement[1][2] && statement[1][3] === 3 && statement[1][4] === 1 && /usually formed as: Are you the mother/.test(statement[1][5]), statement);
  ok('a jumbled one does not', !statement[2][2] && statement[2][3] === 2, statement[2]);
  ok('in Time Attack it counts without a word', statement[4][2] && statement[4][3] === 3 && !statement[4][5], statement[4]);
  await t('every yes-or-no question knows its other form', () => { const out = Object.keys(CH_SENTENCES).flatMap(chSentences).filter((i) => /^(Are|Is|Do|Does|Did|Have|Has|Would|Will|Can) .*\?$/.test(i.en) && !ask(i, 'es2en').asides.length).map((i) => i.en); return !out.length || out; });
  console.log('errors', errs, 'FAILS', fails);
  await b.close();
  process.exitCode = fails || errs.length ? 1 : 0;
})();
