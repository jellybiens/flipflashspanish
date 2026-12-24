// Questions in both directions: Spanish to English as well as English to Spanish.  node tests/directions.js [screenshot folder]
const { chromium } = require('playwright');
const URL = 'file://' + require('path').resolve(__dirname, '../index.html');
const shots = process.argv[2];
(async () => {
  const b = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  const p = await b.newPage({ viewport: { width: 360, height: 650 }, hasTouch: true });
  let fails = 0;
  const errs = [];
  const ok = (n, c, x) => { if (!c) fails++; console.log(c ? 'PASS' : 'FAIL', n, c ? (typeof x === 'string' ? x : '') : JSON.stringify(x)); };
  p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(URL);
  await p.evaluate(() => { Object.keys(CH_S).filter((k) => /^tip/.test(k)).forEach((k) => (chData.tips[k] = true)); });

  const all = JSON.parse(await p.evaluate(() => {
    const bad = {}, h = {}; let n = 0, max = 0;
    const EN = { I: 0, he: 0, she: 0, me: 0, him: 0, her: 0, we: 1, they: 1, us: 1, them: 1 }; // "you" is both
    const GO = { I: 'I', me: 'I', he: 'he', him: 'he', she: 'she', her: 'she', we: 'we', us: 'we', they: 'they', them: 'they', you: 'you' }, person = { I: 0, you: 1, he: 2, she: 2, we: 3, they: 5 };
    const flag = (k, q, x) => (bad[k] = bad[k] || []).push(`${q.prompt}: ${q.tiles.map((t) => (t.correct ? '*' : '') + t.text).join(' | ')} <${x}>`);
    for (const t of CH_PROG.order.filter((x) => x !== 'inf')) {
      const track = CH_PROG.tenses[t].track, rows = chVerbRows().filter((r) => chVerbForms(track, r).length);
      const spanish = new Set(rows.flatMap((r) => chVerbForms(track, r).flatMap((f) => f[0].toLowerCase().split(' '))).concat(CH_SUBJECTS, ['ana quiere que']));
      const english = new Set(rows.flatMap((r) => [0, 1, 2, 3, 4, 5].flatMap((i) => (chVerbForms(track, r)[i] ? chEnglish(track, r, i).flatMap((v) => v.tiles.flat().map((x) => x.toLowerCase())) : []))));
      rows.forEach((r) => chEnParts(r).alts.forEach((a) => english.add([chEnForm(a.head, '3'), a.rest].filter(Boolean).join(' '))));
      for (const upto of [5, 20, rows.length]) for (const it of chSelItems(t, rows.slice(0, upto), rows.slice(0, upto), [])) {
        it.dir = 'es2en';
        const q = CH.nextQuestion(CH.createSession([it], [], {})); n++;
        const T = q.tiles.map((x) => x.text), W = q.tiles.filter((x) => !x.correct).map((x) => x.text), i = +it.id.split(':')[2], row = rows.find((r) => r[0] === it.inf);
        max = Math.max(max, T.length);
        if (!q.prompt.toLowerCase().includes(it.es.toLowerCase())) flag('prompt', q, it.es);
        const alien = T.find((x) => spanish.has(x.toLowerCase()) && !english.has(x.toLowerCase()) && !/^(come|vote)s?$/.test(x)); if (alien) flag('Spanish tile', q, alien);
        if (T.some((x) => x === 'to' || /^(for|up|out|off|down)$/.test(x))) flag('loose word', q, '');
        if (new Set(W.map((x) => x.toLowerCase())).size !== W.length || W.some((x) => q.accepted[0].includes(x))) flag('repeat', q, '');
        // each meaning alone, and the two together ("do/make")
        const alts = it.inf === 'poder' ? 1 + (track === 'condicional') : new Set(chEnParts(row).alts.map((a) => a.head + ' ' + a.rest)).size, want = alts === 1 || it.inf === 'poder' ? alts : alts === 2 ? 3 : alts;
        if (q.accepted.length !== want && !(alts > 1 && q.accepted.length === want - 1)) flag('accepted', q, q.accepted.length + '/' + want);
        q.accepted[0].forEach((w) => T.includes(w) || flag('missing', q, w));
        W.forEach((w) => CH.isComplete(q, [w]) && flag('wrong tile accepted', q, w));
        const prons = T.filter((x) => GO[x]), P = prons.length; h[P] = (h[P] || 0) + 1;
        if (P > 3 || P >= T.length - P) flag('balance', q, P);
        const cmd = /^imperativo/.test(track), many = (cmd ? i + 1 : i) > 2;
        for (const w of W.filter((x) => GO[x])) {
          if (w in EN && !!EN[w] !== many) flag('other number', q, w);
          if (track !== 'subjuntivo') { const v = chEnglish(track, row, w === 'you' ? (many ? 4 : 1) : person[w]).find((x) => x.who === w); if (!v.tiles.some((ts) => ts.filter((x) => x !== w).every((x) => T.includes(x)))) flag('pronoun without its form', q, w); }
        }
        if (/^you|^t\u00fa|usted|vosotr/i.test(q.prompt) && !q.tags.includes('informal') && !q.tags.includes('formal')) flag('badges', q, q.tags.join());
      }
    }
    return JSON.stringify({ n, max, h, nbad: Object.values(bad).flat().length, bad: Object.fromEntries(Object.entries(bad).map(([k, v]) => [k, [v.length, v[0], v[v.length >> 1]]])) });
  }));
  ok('Spanish to English, every form', all.nbad === 0, all.nbad ? all : `${all.n} questions, up to ${all.max} tiles, pronouns ${JSON.stringify(all.h)}`);

  // nothing else on the table is a fair translation
  const twins = await p.evaluate(() => {
    const bad = []; let n = 0;
    chSetDev(true);
    for (const id of ['cmp-pret-fut', 'cmp-pret-perf', 'cmp-pret-imp', 'cmp-fut-cond', 'subj-mix']) for (let k = 0; k < 6; k++) for (const it of chLessonLists(chLesson(id)).flat()) {
      it.dir = 'es2en'; const q = CH.nextQuestion(CH.createSession([it], [], {})), T = q.tiles.map((x) => x.text); n++; delete it.dir;
      const [track, inf, i] = it.id.split(':'), row = chVerbRows().find((r) => r[0] === inf), who = q.accepted[0].find((w) => /^(I|you|he|she|we|they)$/.test(w));
      for (const tr of track === 'subjuntivo' ? [] : ['presente', 'preterito', 'perfecto', 'gerundio', 'imperfecto', 'futuro']) {
        const same = tr !== track && (chVerbForms(tr, row)[i] || [])[0] === it.es, blur = (CH_EN_BLUR[track] || []).includes(tr);
        if (!same && !blur) continue;
        const v = chEnglish(tr, row, +i).find((x) => x.who === who);
        if (v && v.tiles.some((ts) => ts.every((w) => T.includes(w)) && !CH.isComplete(q, ts) && !ts.every((w) => q.accepted[0].includes(w)))) bad.push([it.es, tr, T.join(' | ')]);
      }
    }
    return { n, bad: bad.slice(0, 5), nbad: bad.length };
  });
  ok('comparison lessons: no second fair translation can be built', twins.nbad === 0, twins.nbad ? twins : `${twins.n} questions`);

  const homo = await p.evaluate(() => {
    const bad = [], words = new Set(); let n = 0;
    for (const t of CH_PROG.order.filter((x) => x !== 'inf')) { const track = CH_PROG.tenses[t].track, rows = chVerbRows().filter((r) => chVerbForms(track, r).length); rows.forEach((r) => chVerbForms(track, r).forEach((f, i) => { const twins = rows.filter((x) => x[0] !== r[0] && (chVerbForms(track, x)[i] || [])[0] === f[0]); if (!twins.length) return; words.add(f[0]); for (let k = 0; k < 60; k++) { const it = chSelItems(t, [r], rows, [])[i]; it.dir = 'es2en'; const q = CH.nextQuestion(CH.createSession([it], [], {})), T = q.tiles.map((x) => x.text); n++; twins.forEach((x) => chEnglish(track, x, i).forEach((v) => v.tiles.forEach((ts) => ts.every((w) => T.includes(w)) && !CH.isComplete(q, ts) && bad.push([f[0], ts.join(' '), T.join(' | ')])))); } })); }
    return { n, words: [...words].join(' '), bad: bad.slice(0, 4), nbad: bad.length };
  });
  ok('forms shared by two verbs: the other meaning is never a wrong option', homo.nbad === 0 && /fui/.test(homo.words), homo.nbad ? homo : homo.words);

  // every kind of lesson mixes the two
  const mix = await p.evaluate(() => {
    const out = {}, odd = [];
    const run = (name, meta) => { if (!meta) return; const m = meta.makeSession(), s = CH.createSession(m.items, m.pool, {}); s.fallback = m.fallback; const d = { en2es: 0, es2en: 0 }; while (s.status === 'playing') { const q = CH.nextQuestion(s); if (!q) break; d[q.dir]++; CH._resolve(s, q, true); } const k = name.split(':')[0]; out[k] = out[k] || { en2es: 0, es2en: 0 }; out[k].en2es += d.en2es; out[k].es2en += d.es2en; if (Math.abs(d.en2es - d.es2en) > 2) odd.push([name, d]); };
    chCurriculum().order.forEach((id) => run((chLesson(id).kind) + ':' + id, chOpenLesson(id)));
    chBossesAvailable().forEach((x) => run('boss ' + x.kind + ':' + x.id, chOpenBoss(x)));
    return { out, odd: odd.slice(0, 5) };
  });
  ok('every lesson and boss is close to half and half', !mix.odd.length && Object.values(mix.out).every((d) => d.es2en > 0 && d.en2es > 0), mix.odd.length ? mix : Object.entries(mix.out).map(([k, d]) => `${k} ${d.en2es}/${d.es2en}`).join(', '));

  // on screen, in both answer modes
  for (const mode of ['build', 'immediate']) for (const dir of ['es2en', 'en2es']) {
    const r = await p.evaluate(async ([mode, dir]) => {
      chSetDev(true); CH.FEEDBACK_MS.correct = 1; const out = { n: 0 };
      const meta = chOpenLesson('verbs:4'), make = meta.makeSession; meta.makeSession = () => { const m = make(); m.items = m.items.map((i) => Object.assign({}, i, { dir })); return m; }; meta.answerMode = mode;
      chStart(meta); const s = chState.session; s.answerMode = mode; s.q.answerMode = mode;
      out.label = chEl.dir.textContent; out.lang = [chEl.prompt.lang, chEl.tiles.lang];
      for (let i = 0; i < 3000 && s.status === 'playing'; i++) { if (!chState.locked && !s.q.answered) { out.n++; s.q.accepted[0].forEach((w) => chPickTile(s.q.tiles.find((t) => t.text === w && !s.q.built.includes(t.id)).id)); if (!s.q.answered) chCheck(); } await new Promise((f) => setTimeout(f, 1)); }
      return Object.assign(out, { won: s.status === 'won', wrong: s.wrong, saved: chDoneSet('verbs', 'presente').length >= 0 });
    }, [mode, dir]);
    ok(`${mode}, ${dir}: a whole lesson, right labels and languages`, r.won && r.wrong === 0 && r.n === 10 && r.label === (dir === 'es2en' ? 'Translate to English' : 'Translate to Spanish') && r.lang.join() === (dir === 'es2en' ? 'es,en' : 'en,es'), r);
  }
  // a wrong answer shows the English solution
  const w = await p.evaluate(() => { const row = chVerbRows().find((r) => r[0] === 'hacer'), it = Object.assign({}, chSelItems('presente', [row], chVerbRows().slice(0, 20), [])[3], { dir: 'es2en' }); chStart({ makeSession: () => ({ items: [it], pool: [], fallback: [] }), title: '', deck: 'verbs', returnTo: 'map' }); const q = chState.session.q; chPickTile(q.tiles.find((t) => !t.correct).id); chCheck(); return [q.prompt, chEl.feedback.textContent]; });
  ok('a mistake shows the English answer', /Answer: We (make|do)\b/.test(w[1]), w);
  await p.evaluate(() => document.querySelectorAll('.ch-celebrate').forEach((e) => e.remove()));
  if (shots) for (const [i, [t, v, k]] of [['presente', 'ser', 3], ['progresivo', 'buscar', 5], ['subjuntivo', 'venir', 4], ['imperativo_aff', 'decir', 0]].entries()) { await p.evaluate(([t, v, k]) => { const row = chVerbRows().find((r) => r[0] === v), it = Object.assign({}, chSelItems(t, [row], chVerbRows().slice(0, 40), [])[k], { dir: 'es2en' }); chStart({ makeSession: () => ({ items: [it], pool: [], fallback: [] }), title: '', deck: 'verbs', returnTo: 'map' }); }, [t, v, k]); await p.waitForTimeout(100); await p.screenshot({ path: `${shots}/dir_${i}.png` }); }
  console.log('errors', errs, 'FAILS', fails);
  await b.close();
  process.exitCode = fails || errs.length ? 1 : 0;
})();
