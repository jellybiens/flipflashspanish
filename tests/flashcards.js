// Flashcards stay as they are: decks, wording, sessions, scores, and nothing shared with the adventure.  node tests/flashcards.js [another index.html to compare with]
const { chromium } = require('playwright');
const path = require('path');
const URL = 'file://' + path.resolve(__dirname, '../index.html');
(async () => {
  const b = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  let fails = 0;
  const errs = [];
  const ok = (n, c, x) => { if (!c) fails++; console.log(c ? 'PASS' : 'FAIL', n, c ? (typeof x === 'string' ? x : '') : JSON.stringify(x)); };
  const open = async (u) => { const p = await (await b.newContext({ viewport: { width: 390, height: 800 }, hasTouch: true })).newPage(); p.on('pageerror', (e) => errs.push(e.message)); await p.goto(u); return p; };
  const decks = (p) => p.evaluate(() => { const out = {}; for (const c of ['nouns', 'adjectives', 'grammar']) { state.category = c; state.selectedCategories = VOCAB_KINDS[c].categories().map((x) => x.key); out[c] = buildSourceCards(c).map((x) => { const { id, spanish, english, es, en } = x; return JSON.stringify(x); }); } for (const t of ['all', 'presente', 'preterito', 'futuro', 'imperativo']) out['verbs ' + t] = buildSourceCards('verbs', t).map((x) => JSON.stringify(x)); return out; });
  const p = await open(URL), mine = await decks(p);
  ok('every deck has its cards', mine.nouns.length > 500 && mine.adjectives.length > 150 && mine.grammar.length > 100 && mine['verbs all'].length === 150, Object.entries(mine).map(([k, v]) => `${k} ${v.length}`).join(', '));
  if (process.argv[2]) { const q = await open('file://' + path.resolve(process.argv[2])), old = await decks(q); const diff = Object.keys(old).filter((k) => JSON.stringify(old[k]) !== JSON.stringify(mine[k])); ok('the same cards as in the other version', !diff.length, diff); }
  // a whole session on the screen: grammar, a few cards each way
  await p.evaluate(() => localStorage.clear()); await p.reload();
  await p.click('#step-home [data-mode=flashcards]'); await p.waitForTimeout(150);
  ok('the menu still offers verbs, nouns, adjectives, grammar and everything', (await p.locator('#step-category .option-card').count()) >= 5, await p.locator('#step-category .option-card').count());
  await p.locator('#step-category .option-card', { hasText: /Grammar/ }).first().click(); await p.waitForTimeout(200);
  const r = await p.evaluate(async () => {
    const before = localStorage.getItem('spanish-flashcards:challenge'); state.selectedCategories = ['possessives']; state.language = state.language || 'mixed'; startSession(); const n = state.deck.length, words = state.deck.map((c) => JSON.stringify(c)).join(' ');
    for (let i = 0; i < n; i++) { flipCard(); await new Promise((f) => setTimeout(f, 30)); throwCard(i % 3 ? 1 : -1); await new Promise((f) => setTimeout(f, 750)); }
    return { n, brackets: /our \(f\.\)/.test(words), done: !el.completeScreen.hidden, good: state.confident.length, bad: state.inconfident.length, saved: Object.keys(loadProgress().decks), same: before === localStorage.getItem('spanish-flashcards:challenge') };
  });
  ok('a session runs to its end with the original wording', r.n === 11 && r.brackets && r.done && r.good + r.bad === 11, r);
  ok('its scores are saved, and the adventure is untouched', r.saved.some((k) => /possessives/.test(k)) && r.same, r);
  console.log('errors', errs, 'FAILS', fails);
  await b.close();
  process.exitCode = fails || errs.length ? 1 : 0;
})();
