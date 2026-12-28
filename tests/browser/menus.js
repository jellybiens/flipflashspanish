// The main menu: Learn, Flashcards, Adventure and Options, with Developer Mode inside Options.  npm test menus
const { chromium } = require('playwright');
const URL = require('../support/app.cjs').url;
(async () => {
  const b = await chromium.launch({  });
  let fails = 0;
  const errs = [];
  const ok = (n, c, x) => { if (!c) fails++; console.log(c ? 'PASS' : 'FAIL', n, c ? '' : JSON.stringify(x)); };
  const p = await (await b.newContext({ viewport: { width: 390, height: 800 }, hasTouch: true })).newPage();
  p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(URL);
  const at = () => p.evaluate(() => [...document.querySelectorAll('.setup-step')].filter((s) => !s.hidden).map((s) => s.id).join());
  const back = () => p.click('#setup-back-button');
  let r = await p.evaluate(() => [...document.querySelectorAll('#step-home button')].map((e) => (e.querySelector('.mode-title') || e).textContent.trim()));
  ok('Learn, Flashcards, Adventure, Options', r.join() === 'Learn,Flashcards,Adventure,Options', r);
  r = await p.evaluate(() => ({ options: [...document.querySelectorAll('button')].filter((e) => e.textContent.trim() === 'Options').length, dev: document.querySelectorAll('#dev-switch').length, inside: !!document.querySelector('#step-options #dev-switch') }));
  ok('one Options, and Developer Mode inside it', r.options === 1 && r.dev === 1 && r.inside, r);

  // every way in and out, by the button and by the phone's own back
  await p.click('#options-button'); ok('Options opens from the main menu', (await at()) === 'step-options', await at());
  r = await p.evaluate(() => ['open-customise', 'opt-lang', 'opt-region', 'opt-mode', 'opt-theme', 'sound-switch', 'voice-switch', 'haptic-switch', 'reminders-reset', 'clear-scores', 'dev-switch'].filter((id) => { const e = document.getElementById(id); return !e || !document.getElementById('step-options').contains(e) || !e.getBoundingClientRect().height; }));
  ok('with every setting it had', !r.length, r);
  await p.click('#open-customise'); await back(); ok('Customise verbs goes back to Options', (await at()) === 'step-options', await at());
  await back(); ok('Options goes back to the main menu', (await at()) === 'step-home', await at());
  await p.click('#options-button'); await p.click('#open-customise'); await p.waitForTimeout(100);
  await p.goBack(); await p.waitForTimeout(150); const one = await at(); await p.goBack(); await p.waitForTimeout(150);
  ok('so does the phone’s back button', one === 'step-options' && (await at()) === 'step-home', [one, await at()]);
  await p.click('[data-mode=flashcards]'); await p.click('[data-category=verbs]'); await p.click('#verbs-customise-button'); await p.waitForTimeout(100);
  const way = []; for (let i = 0; i < 3; i++) { await p.goBack(); await p.waitForTimeout(150); way.push(await at()); }
  ok('and from Flashcards, Customise goes back the way it came', way.join() === 'step-verbs,step-category,step-home', way);
  ok('Flashcards has no Options of its own', await p.evaluate(() => !document.querySelector('#step-category #options-button')));

  // Developer Mode works as before, and is remembered
  const dev = () => p.evaluate(() => ({ on: document.getElementById('dev-switch').getAttribute('aria-checked'), badge: !document.getElementById('dev-badge').hidden, open: chDev() }));
  await p.click('#options-button'); await p.click('#dev-switch'); r = await dev();
  ok('Developer Mode switches on', r.on === 'true' && r.badge && r.open, r);
  await p.reload(); r = await dev(); ok('and is still on after a restart', r.on === 'true' && r.badge && r.open, r);
  await p.click('#options-button'); await p.click('#dev-switch'); r = await dev(); ok('and off again', r.on === 'false' && !r.badge && !r.open, r);
  // a setting from before is still there
  await p.click('#opt-theme [data-value=mint]'); await p.reload();
  ok('settings are kept', (await p.evaluate(() => document.documentElement.dataset.theme)) === 'mint');
  for (const [w, h] of [[320, 568], [740, 360]]) {
    await p.setViewportSize({ width: w, height: h });
    r = await p.evaluate(() => ({ over: document.documentElement.scrollWidth - innerWidth, cut: [...document.querySelectorAll('#step-home button')].filter((e) => { const q = e.getBoundingClientRect(); return q.left < 0 || q.right > innerWidth || q.top + scrollY < 0; }).length }));
    ok(`${w}x${h}: nothing is cut off`, r.over <= 0 && !r.cut, r);
  }
  console.log('errors', errs, 'FAILS', fails);
  await b.close();
  process.exitCode = fails || errs.length ? 1 : 0;
})();
