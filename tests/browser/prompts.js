// Natural English prompts, and the badges that say who "you" is.  npm test prompts
const { chromium } = require('playwright');
const URL = require('../support/app.cjs').url;
(async () => {
  const b = await chromium.launch({  });
  const p = await b.newPage({ viewport: { width: 360, height: 650 }, hasTouch: true });
  let fails = 0;
  const errs = [];
  const ok = (n, c, x) => { if (!c) fails++; console.log(c ? 'PASS' : 'FAIL', n, c ? '' : JSON.stringify(x)); };
  p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(URL);

  const verbs = await p.evaluate(() => {
    const who = { 'tú': 'informal singular', usted: 'formal singular', vosotros: 'informal plural', vosotras: 'informal plural', ustedes: 'formal plural' };
    const imp = ['informal singular', 'formal singular', '', 'informal plural', 'formal plural'];
    const bad = [], seen = {}; let n = 0;
    for (const t of CH_PROG.order.filter((t) => t !== 'inf')) for (const row of chVerbRows()) for (const it of chSelItems(t, [row], [row], [])) for (let k = 0; k < 4; k++) {
      it.dir = 'en2es';
      const q = CH.nextQuestion(CH.createSession([it], [], {})); n++;
      const marks = q.tags.filter((x) => /formal|singular|plural/.test(x)).join(' '), subj = q.accepted[0].find((w) => CH_SUBJECTS.includes(w));
      const want = t === 'imperativo_aff' ? imp[+it.id.split(':')[2] % 5] : who[subj] || '';
      if (marks !== want) bad.push([it.id, q.prompt, q.tags, subj]);
      if (/\ball\b|\((in)?formal|\(singular|\(plural/i.test(q.prompt) || q.tags.some((x) => / · /.test(x))) bad.push(['wording', q.prompt, q.tags]);
      if (/^You /.test(q.prompt)) seen[marks] = 1;
    }
    return { n, bad: bad.slice(0, 8), nbad: bad.length, seen: Object.keys(seen).sort() };
  });
  ok(`${verbs.n} verb questions: badges match the Spanish, no "all", no bracketed labels`, verbs.nbad === 0 && verbs.seen.length === 4, verbs);

  const words = await p.evaluate(() => {
    const out = { bad: [], you: {}, n: 0 };
    for (const deck of ['nouns', 'adjectives', 'grammar']) for (const cat of chCategories(deck)) {
      const all = CH.itemsFrom(CH_DECKS[deck].kind, CH_DECKS[deck].cats(), CH_DECKS[deck].field);
      for (const item of cat.items) for (const dir of ['en2es', 'es2en']) {
        const it = Object.assign({}, item, { dir }), q = CH.nextQuestion(CH.createSession([it], cat.items, { }, {}, all)); out.n++;
        const text = [q.prompt, ...q.tiles.map((t) => t.text)].join(' ');
        if (/\((in)?formal|\bplural\)|\(Spain|Latin America\)|you all/i.test(text)) out.bad.push(text);
        if (dir === 'es2en' && q.tags.length) out.bad.push('tags on a Spanish prompt ' + text);
        if (dir === 'en2es' && q.prompt === 'you' && cat.key === 'subject') { out.you[q.tags.join(' ')] = q.accepted.map((a) => a.join(' ')).join(); }
      }
    }
    return out;
  });
  ok(`${words.n} word questions: plain English`, words.bad.length === 0, words.bad.slice(0, 6));
  const y = words.you;
  ok('"you" with each pair of badges accepts only its own pronoun', Object.keys(y).length === 4 && !/usted/.test(y['informal singular']) && /^tú/.test(y['informal singular']) && y['formal singular'] === 'usted' && /^vosotros/.test(y['informal plural']) && !/ustedes/.test(y['informal plural']) && y['formal plural'] === 'ustedes', y);
  ok('Flashcards and saved progress keep the original wording', await p.evaluate(() => { const c = chCategories('grammar').find((x) => x.key === 'subject'); return grammarCategories.some((g) => g.words.some((w) => w[0] === 'you all (Spain)')) && c.items.some((i) => i.id === 'grammar:you all (Spain)|vosotros'); }), await p.evaluate(() => chCategories('grammar').find((x) => x.key === 'subject').items.map((i) => i.id)));

  // on screen
  await p.evaluate(() => { Object.keys(CH_S).filter((k) => /^tip/.test(k)).forEach((k) => (chData.tips[k] = true)); chSetDev(true); chStart(chOpenLesson('verbs:1')); });
  const look = {};
  for (const theme of ['classic', 'contrast', 'pirate']) for (const mode of ['light', 'dark']) {
    const r = await p.evaluate(([theme, mode]) => {
      settings.theme = theme; settings.mode = mode; applyAppearance(); chShowMarks(['informal', 'singular']); const a = [...chEl.marks.children]; const f = (e) => { const c = getComputedStyle(e); return [c.backgroundColor, c.color, !!e.querySelector('svg'), e.textContent]; }; const out = a.map(f); chShowMarks(['formal', 'plural']); return out.concat([...chEl.marks.children].map(f));
    }, [theme, mode]);
    look[theme + mode] = JSON.stringify(r.map((x) => x.slice(0, 3)));
    if (theme === 'classic' && mode === 'light') {
      const lum = (c) => { const [r1, g, b1] = c.match(/\d+/g).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r1 + 0.7152 * g + 0.0722 * b1; };
      const ratio = r.map(([x, z]) => { const [l, m] = [lum(x), lum(z)].sort((q, w) => w - q); return +((l + 0.05) / (m + 0.05)).toFixed(1); });
      ok('four colours, each with a picture, a word and readable text', new Set(r.map((x) => x[0])).size === 4 && r.every((x) => x[2] && x[3]) && ratio.every((v) => v >= 4.5), [r, ratio]);
    }
  }
  ok('the same colours in every theme', new Set(Object.values(look)).size === 1, look);
  await p.evaluate(() => { settings.theme = 'classic'; settings.mode = 'light'; applyAppearance(); chShowMarks(['formal', 'plural']); chEl.badge.hidden = false; chEl.badge.textContent = 'x'; });
  const tip = () => p.evaluate(() => (chEl.markTip.hidden ? '' : chEl.markTip.textContent)), at = () => p.evaluate(() => chEl.built.getBoundingClientRect().top);
  const y0 = await at();
  await p.locator('.ch-mark.is-formal').tap(); ok('a tap explains the badge', /^Formal: .*polite/.test(await tip()) && (await at()) === y0, await tip());
  await p.locator('.ch-mark.is-plural').tap(); ok('the next badge replaces it', /^Plural/.test(await tip()), await tip());
  await p.locator('.ch-mark.is-plural').tap(); ok('a second tap closes it', (await tip()) === '');
  await p.locator('.ch-mark.is-plural').tap(); await p.locator('#ch-built').tap(); ok('so does a tap elsewhere', (await tip()) === '');
  ok('the irregular warning stands beside them', await p.evaluate(() => !chEl.badge.hidden && getComputedStyle(chEl.badge).backgroundColor === 'rgb(255, 210, 63)'));
  await p.evaluate(() => { chEl.badge.hidden = false; chEl.badge.dataset.mark = 'irregular'; chEl.badge.textContent = '! Irregular verb'; });
  await p.locator('#ch-badge').tap(); ok('the warning about an irregular verb explains itself too', /^Irregular: .*tengo/s.test(await tip()), await tip()); await p.locator('#ch-badge').tap(); ok('and closes', (await tip()) === '');
  await p.locator('.ch-mark.is-plural').tap(); await p.evaluate(() => { clearTimeout(chState.timer); chAsk(); }); ok('a new question starts without it', (await tip()) === '');
  console.log('errors', errs, 'FAILS', fails);
  await b.close();
  process.exitCode = fails || errs.length ? 1 : 0;
})();
