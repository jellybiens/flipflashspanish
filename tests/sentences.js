// The sentence library: agreement, vocabulary already met, tiles, accepted answers, and which lessons ask what.
// node tests/sentences.js [file]   with a file name, every sentence is written there to be read through
const { chromium } = require('playwright');
const URL = 'file://' + require('path').resolve(__dirname, '../index.html');
// Little words a learner meets in sentences before (or without) their own lesson.
const LITTLE = 'no a al de del en con muy me te por favor afuera ella él quisiera'.split(' ');
(async () => {
  const b = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  const p = await b.newPage({ viewport: { width: 360, height: 740 }, hasTouch: true });
  let fails = 0;
  const errs = [];
  const ok = (n, c, x) => { if (!c) fails++; console.log(c ? 'PASS' : 'FAIL', n, c ? (typeof x === 'string' ? x : '') : JSON.stringify(x)); };
  p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(URL);
  await p.evaluate(() => { Object.keys(CH_S).filter((k) => /^tip/.test(k)).forEach((k) => (chData.tips[k] = true)); chSetDev(true); });
  if (process.argv[2]) require('fs').writeFileSync(process.argv[2], await p.evaluate(() => Object.keys(CH_SENTENCES).map((m) => `## ${m}\n` + chSentences(m).map((i) => `${i.level} ${i.all.en.join(' / ')} = ${i.all.es.join(' / ')}`).join('\n')).join('\n\n')));

  const all = JSON.parse(await p.evaluate((LITTLE) => {
    const bad = {}, sizes = []; let n = 0;
    const flag = (k, x) => (bad[k] = bad[k] || []).push(x);
    const strip = (t) => t.toLowerCase().replace(/[¿?¡!.,]/g, '').split(' ').filter(Boolean);
    const { lessons } = chCurriculum(), ids = new Set();
    // article and noun: gender from the word lists
    const gender = {}; DEFAULT_NOUN_CATEGORIES.forEach((c) => c.nouns.forEach((e) => { const m = /^(el|la|los|las) (\S+)$/.exec(e[1]); if (m) (gender[m[2]] = gender[m[2]] || new Set()).add(m[1][0] === 'l' && m[1] !== 'los' ? 'f' : 'm'); }));
    CH_FEM_EL.forEach((w) => (gender[w] = new Set(['f'])));
    const DETS = { un: 'm', una: 'f', el: 'm', la: 'f', este: 'm', esta: 'f', ese: 'm', esa: 'f', aquel: 'm', aquella: 'f', nuestro: 'm', nuestra: 'f', otro: 'm', otra: 'f' };
    for (const mix of Object.keys(CH_SENTENCES)) {
      const list = chSentences(mix), l = lessons[mix], past = chWorlds().filter((w) => w.n < l.worldN).flatMap((w) => w.route), before = new Set([...past, ...chBefore(l)]), forCut = new Set([...past, ...chBefore(lessons[chWorldById(l.world).forks.find((f) => f.then.includes(mix)).cut]), ...chWorldById(l.world).forks.find((f) => f.then.includes(mix)).lanes.flat()]);
      const knows = (set) => {
        const words = new Set(LITTLE), upto = Math.max(...[...set].map((i) => lessons[i].group || 0));
        set.forEach((i) => { const x = lessons[i]; if (x.kind === 'words') chLessonCats(x).forEach((c) => c.cat.items.forEach((w) => (w.esAlts || [w.es]).forEach((es) => { strip(es).forEach((t) => { words.add(t); words.add(chPluralEs(t)); }); chKin(w).forEach((k) => words.add(k[0])); if (w.kind === 'adjective') chAdjForms(w.es).forEach((f) => words.add(f)); }))); });
        ['niño', 'niños', 'hermano', 'y', 'e'].forEach((w) => words.add(w)); [['mi', 'mis'], ['tu', 'tus'], ['su', 'sus']].forEach(([a, c]) => words.has(a) && words.add(c));
        CH_DETS.concat(CH_KIN).forEach((k) => k.some((w) => w && words.has(w)) && k.forEach((w) => w && words.add(w)));
        const tracks = new Set(['presente']); set.forEach((i) => lessons[i].tenses.forEach((t) => t !== 'inf' && tracks.add(CH_PROG.tenses[t].track)));
        const strong = [...set];
        chVerbRows().slice(0, upto * 5).forEach((row) => { words.add(row[0]); tracks.forEach((t) => chVerbForms(t, row).forEach((f) => strip(f[0]).forEach((w) => words.add(w)))); });
        return words;
      };
      const W = knows(before), C = knows(forCut);
      for (const it of list) {
        n++; if (ids.has(it.id)) flag('same id twice', it.id); ids.add(it.id);
        const missing = [...new Set(it.all.es.flatMap(strip))].filter((w) => !W.has(w) && !(w === 'se' && it.all.es.some((e) => !/\bse\b/.test(e)))); if (missing.length) flag('word not met yet', `${mix}: ${it.es} <${missing}>`);
        if (it.level > 1 && !it.late) { const m2 = strip(it.es).filter((w) => !C.has(w)); if (m2.length) flag('not taught on the roads the shortcut replaces', `${mix}: ${it.es} <${m2}>`); }
        if (/[{}\[\]()<>|_]|undefined|null|  /.test(it.all.es.concat(it.all.en).join('#'))) flag('leftover signs', it.es + ' / ' + it.en);
        if (/\b(a|de) el\b/.test(it.all.es.join(' # '))) flag('a el / de el', it.es);
        if (/\ba [aeio]/i.test(it.all.en.join(' # ')) || /\ban [^aeiou]/i.test(it.all.en.join(' # '))) flag('a / an', it.en);
        strip(it.es).forEach((w, i, t) => { const g = gender[t[i + 1]]; if (DETS[w] && g && !g.has(DETS[w]) && !(CH_FEM_EL.includes(t[i + 1]) && /^(el|un)$/.test(w))) flag('article and noun', it.es); });
        // each adjective agrees with its noun (checked again from the slots)
        for (const dir of it.dir ? [it.dir] : ['en2es', 'es2en']) for (let k = 0; k < 3; k++) {
          const q = CH.nextQuestion(CH.createSession([Object.assign({}, it, { dir })], [], {})), T = q.tiles.map((x) => x.text), wrong = q.tiles.filter((x) => !x.correct).map((x) => x.text);
          sizes.push(T.length);
          const bag = T.slice(); q.accepted[0].forEach((w) => { const i = bag.indexOf(w); if (i < 0) flag('tile missing', `${it.es} <${w}>`); else bag.splice(i, 1); });
          if (wrong.length < (q.accepted[0].length > 5 ? 1 : 2)) flag('too few wrong tiles', `${dir} ${q.prompt}: ${T.join(' | ')}`);
          if (wrong.length > (q.accepted[0].length > 3 ? 2 : 3)) flag('too many wrong tiles', q.prompt);
          if (new Set(wrong.map((w) => w.toLowerCase())).size !== wrong.length) flag('wrong tile twice', q.prompt);
          if (T.some((w) => /[¿?¡!.,\/()]/.test(w))) flag('signs on a tile', T.join(' | '));
          if (wrong.some((w) => q.accepted.some((a) => a.map((x) => x.toLowerCase()).includes(w.toLowerCase())))) flag('a wrong tile is a right word', q.prompt);
          if (dir === 'en2es' && /\byou\b|\byour\b/i.test(it.en) && !it.you && !/^(Her|His|Thank)/.test(it.en)) flag('who is "you"?', it.en);
          if (it.you && dir === 'en2es' && !q.tags.length) flag('no badge', it.en);
          // one word swapped for a wrong tile is never accepted
          q.accepted[0].forEach((w, i) => wrong.forEach((x) => { const a = q.accepted[0].slice(); a[i] = x; if (CH.isComplete(q, a)) flag('swap accepted', a.join(' ')); }));
        }
      }
    }
    sizes.sort((a, c) => a - c);
    return JSON.stringify({ n, max: sizes[sizes.length - 1], mid: sizes[sizes.length >> 1], bad: Object.fromEntries(Object.entries(bad).map(([k, v]) => [k, [v.length, ...[...new Set(v)].slice(0, 12)]])) });
  }, LITTLE));
  ok('every sentence: agreement, words already met, tiles and answers', !Object.keys(all.bad).length, Object.keys(all.bad).length ? all : `${all.n} sentences, ${all.mid} tiles in the middle, ${all.max} at most`);

  // what counts as right
  const says = async (n, part, dir, yes, no) => { const r = await p.evaluate(([part, dir, yes, no]) => { const it = Object.keys(CH_SENTENCES).flatMap(chSentences).find((i) => i.es === part || i.en === part); if (!it) return 'not found ' + part; const q = CH.nextQuestion(CH.createSession([Object.assign({}, it, { dir })], [], {})), t = (x) => CH.isComplete(q, CH.words(x)); return { miss: yes.filter((x) => !t(x)), extra: no.filter(t) }; }, [part, dir, yes, no]); ok(n, r.miss && !r.miss.length && !r.extra.length, r); };
  await says('the subject may be left out, not replaced', 'I have a brother', 'en2es', ['tengo un hermano', 'yo tengo un hermano'], ['tengo una hermano', 'un hermano', 'él tengo un hermano', 'tiene un hermano']);
  await says('they: ellos, ellas or neither', 'They have a son', 'en2es', ['ellos tienen un hijo', 'ellas tienen un hijo', 'tienen un hijo'], ['ellos tiene un hijo']);
  await says('the adjective goes after the noun', 'I live in a big house', 'en2es', ['vivo en una casa grande'], ['vivo en una grande casa', 'vivo en una casa grandes']);
  await says('the adjective agrees', 'The girl is fast', 'en2es', ['la niña es rápida'], ['la niña es rápido', 'el niña es rápida']);
  await says('su: his, her, their or your', 'su casa es pequeña', 'es2en', ['her house is small', 'his house is small', 'their house is small', 'your house is small'], ['my house is small']);
  await says('today may stand first or last', 'Today I have been at the park', 'en2es', ['hoy he estado en el parque', 'he estado en el parque hoy', 'he estado hoy en el parque'], ['he hoy estado en el parque']);
  await says('nunca: before the verb, or after it with no', 'I have never run in the park', 'en2es', ['nunca he corrido en el parque', 'no he corrido nunca en el parque'], ['he corrido nunca en el parque']);
  await says('gustar goes with the thing', 'I like trains', 'en2es', ['me gustan los trenes'], ['me gusta los trenes', 'yo gusto los trenes']);
  await says('no article before a job', 'My father is a doctor', 'en2es', ['mi padre es doctor'], ['mi padre es un']);
  await says('it agrees with the thing', 'Where is the shirt? I do not see it', 'en2es', ['dónde está la camisa no la veo'], ['dónde está la camisa no lo veo']);
  await says('two people: the pronoun of the second may go too', 'She said that she would not drive because she was tired', 'en2es', ['ella dijo que no conduciría porque estaba cansada', 'dijo que no conduciría porque estaba cansada'], ['ella dijo que no conduciría porque estaba cansado']);
  await says('English: with or without "that", do not or don\u2019t', 'sé que ganaste pero no sé cómo', 'es2en', ['I know that you won but I do not know how', 'I know you won but I don\u2019t know how'], ['I know that you won but I know how']);

  // what the lessons ask
  const mix = await p.evaluate(() => { const out = {}; for (const id of Object.keys(CH_SENTENCES)) { const x = chLessonSession(chLesson(id)); out[id] = [x.length, x.filter((i) => i.kind === 'sentence').length, x.filter((i) => i.mix !== id).length, new Set(x.map((i) => i.inf)).size, Math.max(...x.map((i) => i.level))]; } return out; });
  ok('integrated lessons: 20 sentences, from the second on 5 of them from earlier', Object.entries(mix).every(([id, v]) => v[0] === 20 && v[1] === 20 && v[2] === (id === 'mix:1a' ? 0 : 5) && v[3] >= 11), mix);
  const back = await p.evaluate(() => { const w = new Set(); for (let k = 0; k < 12; k++) chLessonSession(chLesson('mix:5b')).filter((i) => i.mix !== 'mix:5b').forEach((i) => w.add(i.mix[4])); return [...w].sort().join(''); });
  ok('they go back to earlier worlds', back.length >= 4, back);
  const cut = await p.evaluate(() => { const out = {}; for (const w of chWorlds()) for (const f of w.forks) { const x = chLessonSession(chLesson(f.cut)), s = x.filter((i) => i.kind === 'sentence'), len = (l) => l.reduce((a, i) => a + i.es.split(' ').length, 0) / l.length; out[f.cut] = [x.length, s.length, s.filter((i) => i.level === 3).length, s.some((i) => i.late || i.level < 2), x.filter((i) => i.cat).length, x.filter((i) => i.kind === 'conj').length, len(s) > len(chSentences(chCutMix(chLesson(f.cut))).filter((i) => i.level === 1))]; } return out; });
  ok('shortcuts: 25 questions, half long sentences, half words and forms of the roads they replace', Object.values(cut).every((v) => v[0] === 25 && v[1] >= 12 && v[2] >= 7 && !v[3] && v[4] > 0 && v[5] > 0 && v[6]), cut);
  const boss = await p.evaluate(() => { const x = chBossItems(chBossById('wb3:w3')); return x.filter((i) => i.kind === 'sentence').length; });
  ok('world bosses ask sentences too', boss >= 2, boss);

  // played on the screen in both directions and answer modes; every sentence is saved once and pays XP in its tense
  for (const mode of ['build', 'immediate']) for (const dir of ['en2es', 'es2en']) {
    const r = await p.evaluate(async ([mode, dir]) => {
      CH.FEEDBACK_MS.correct = 1; const m = chOpenLesson('mix:3b'), make = m.makeSession, xp = JSON.stringify(chData.xp); m.makeSession = () => { const x = make(); x.items = x.items.map((i) => Object.assign({}, i, { dir })); return x; }; m.answerMode = mode; chStart(m); const s = chState.session; s.answerMode = mode; s.q.answerMode = mode; let wide = 0;
      for (let i = 0; i < 4000 && s.status === 'playing'; i++) { if (!chState.locked && !s.q.answered) { const t = document.getElementById('ch-tiles'); if (t.scrollWidth > t.clientWidth + 1) wide++; s.q.accepted[0].forEach((w) => chPickTile(s.q.tiles.find((x) => x.text === w && !s.q.built.includes(x.id)).id)); if (!s.q.answered) chCheck(); } await new Promise((f) => setTimeout(f, 1)); if (chState.next) chState.next.go(); }
      return { won: s.status, wrong: s.wrong, wide, xp: xp !== JSON.stringify(chData.xp) };
    }, [mode, dir]);
    ok(`${mode}, ${dir}: a whole integrated lesson`, r.won === 'won' && !r.wrong && !r.wide && r.xp, r);
  }
  const note = await p.evaluate(() => { const L = chSentences('mix:2a').filter((i) => /una casa/.test(i.es)).slice(0, 3).map((i) => Object.assign({}, i, { dir: 'en2es' })); const s = CH.createSession(L, [], {}); const k = []; for (let i = 0; i < 3; i++) { const q = CH.nextQuestion(s); k.push(q.note && q.note.key); CH._resolve(s, q, true); } return [k, chs(k.find(Boolean))]; });
  ok('a rule is explained once per lesson', note[0].filter(Boolean).length === 1 && /after the noun/.test(note[1]), note);
  const punct = await p.evaluate(() => { const it = Object.assign({}, chSentences('mix:3b')[0], { dir: 'es2en' }); chStart({ makeSession: () => ({ items: [it], pool: [], fallback: [] }), title: '', deck: 'verbs', returnTo: 'map' }); return chEl.prompt.textContent; });
  ok('questions keep their signs', punct === '¿Quién es ella?', punct);
  console.log('errors', errs, 'FAILS', fails);
  await b.close();
  process.exitCode = fails || errs.length ? 1 : 0;
})();
