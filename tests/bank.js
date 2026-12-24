// The word bank stays small, and the answer area keeps room for two rows, so nothing moves.   node tests/bank.js
const { chromium } = require('playwright');
const URL = 'file://' + require('path').resolve(__dirname, '../index.html');
(async () => {
  const b = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  let fails = 0;
  const errs = [];
  const ok = (n, c, x) => { if (!c) fails++; console.log(c ? 'PASS' : 'FAIL', n, c ? (typeof x === 'string' ? x : '') : JSON.stringify(x).slice(0, 900)); };
  for (const [w, h] of [[360, 740], [390, 844], [320, 568], [360, 640], [740, 360], [1280, 800]]) {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    p.on('pageerror', (e) => errs.push(e.message));
    await p.goto(URL);
    await p.evaluate(() => { Object.keys(CH_S).filter((k) => /^tip/.test(k)).forEach((k) => (chData.tips[k] = true)); chSetDev(true); });
    if (w === 360 && h === 740) {
      const r = await p.evaluate(() => {
        const out = { n: 0, bad: [], sum: {} };
        for (const m of Object.keys(CH_SENTENCES)) for (const it of chSentences(m)) for (const dir of ['en2es', 'es2en']) {
          const q = CH.nextQuestion(CH.createSession([Object.assign({}, it, { dir })], [], {})), need = q.accepted[0].length, extra = q.tiles.length - need, W = q.tiles.filter((t) => !t.correct).map((t) => t.text.toLowerCase());
          out.n++;
          const k = need > 5 ? 'long' : need > 3 ? 'middle' : 'short';
          (out.sum[k] = out.sum[k] || []).push(extra);
          if (extra < 1 || extra > (need > 3 ? 2 : 3)) out.bad.push([q.prompt, extra]);
          if (W.some((x) => q.accepted[0].map((y) => y.toLowerCase()).includes(x)) || new Set(W).size !== W.length) out.bad.push(['twice', q.prompt, W]);
        }
        for (const k in out.sum) out.sum[k] = +(out.sum[k].reduce((a, x) => a + x, 0) / out.sum[k].length).toFixed(2);
        return out;
      });
      ok(`${r.n} sentences: one or two spare words beside a long answer, never one that is already in it`, !r.bad.length, r.bad.length ? r.bad.slice(0, 6) : JSON.stringify(r.sum));
      const eg = await p.evaluate(() => { const it = chSentences('mix:1a').find((i) => i.es === 'la madre y el padre tienen un hijo'), T = []; for (let k = 0; k < 40; k++) { const q = CH.nextQuestion(CH.createSession([Object.assign({}, it, { dir: 'es2en' })], [], {})); T.push(q.tiles.length); } return [Math.min(...T), Math.max(...T)]; });
      ok('"La madre y el padre tienen un hijo": 8 words and at most 2 more', eg[0] >= 9 && eg[1] <= 10, eg);
    }
    // rows of the answer against where everything stands
    const r = await p.evaluate(() => {
      const bad = [], base = {}, seen = { 1: 0, 2: 0, 3: 0 };
      const at = () => ({ ask: chEl.prompt.getBoundingClientRect().top, built: chEl.built.getBoundingClientRect().top, bank: chEl.tiles.getBoundingClientRect().top, act: document.querySelector('.ch-tile-actions').getBoundingClientRect().top });
      const list = Object.keys(CH_SENTENCES).flatMap(chSentences), forms = chSelItems('presente', chVerbRows().slice(0, 30), chVerbRows().slice(0, 30), []);
      const some = [...Array.from({ length: 50 }, (_, i) => list[(i * 37) % list.length]), ...Array.from({ length: 25 }, (_, i) => forms[(i * 11) % forms.length])];
      for (const it of some) for (const dir of ['en2es', 'es2en']) {
        chStart({ makeSession: () => ({ items: [Object.assign({}, it, { dir })], pool: [], fallback: [] }), title: '', returnTo: 'map' });
        const q = chState.session.q, zero = at();
        if (base.built === undefined) Object.assign(base, zero);
        const tall = chEl.prompt.offsetHeight > parseFloat(getComputedStyle(chEl.prompt).lineHeight) * 2.5; // three lines or more push the answer down
        if (tall ? zero.built < base.built - 1 || Math.abs(zero.act - base.act) > 1 : Math.abs(zero.built - base.built) > 1 || Math.abs(zero.bank - base.bank) > 1 || Math.abs(zero.act - base.act) > 1) bad.push(['another question, another place', q.prompt, zero, base]);
        const h0 = chEl.built.getBoundingClientRect().height;
        for (const w of q.accepted[0]) {
          q.built.push(q.tiles.find((t) => t.text === w && !q.built.includes(t.id)).id);
          chRenderTiles();
          const rows = new Set([...chEl.built.children].map((e) => e.offsetTop)).size, now = at();
          seen[Math.min(3, rows)]++;
          if ((now.built !== zero.built && !(innerHeight < 480 && rows > 2)) || now.act !== zero.act) bad.push(['moved', q.prompt, rows]);
          if (rows <= 2 && (now.bank !== zero.bank || chEl.built.scrollHeight > chEl.built.clientHeight + 1)) bad.push(['two rows should fit', q.prompt, rows, now.bank - zero.bank]);
        }
        const small = [...document.querySelectorAll('button.ch-tile')].find((e) => { const t = e.getBoundingClientRect(); return t.height < 44 || t.width < 44; });
        if (small) bad.push(['too small to tap', small.textContent]);
        if (h0 < 96) bad.push(['no room for two rows', h0]);
        if (chEl.built.textContent.length && !q.built.length) bad.push('placeholder');
      }
      return { seen, bad: bad.slice(0, 5), nbad: bad.length };
    });
    ok(`${w}x${h}: one row or two, everything stays where it is`, !r.nbad && r.seen[1] > 100 && r.seen[2] > 20, r.nbad ? r : JSON.stringify(r.seen));
    await p.close();
  }
  console.log('errors', errs, 'FAILS', fails);
  await b.close();
  process.exitCode = fails || errs.length ? 1 : 0;
})();
