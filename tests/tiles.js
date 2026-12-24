// A word tile has one size everywhere and stays on one line while it travels; questions have one text size.
// Run: NODE_PATH=$(npm root -g) node tests/tiles.js
const { chromium } = require('playwright');
const URL = 'file://' + require('path').resolve(__dirname, '../index.html');
const SAME = ['height', 'width', 'minHeight', 'minWidth', 'maxWidth', 'fontSize', 'fontWeight', 'fontFamily', 'lineHeight', 'letterSpacing', 'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft', 'borderTopWidth', 'borderRightWidth', 'borderBottomWidth', 'borderLeftWidth', 'borderTopLeftRadius', 'textAlign', 'boxSizing', 'whiteSpace', 'justifyContent', 'alignItems'];
(async () => {
  let fails = 0;
  const errors = [];
  const ok = (name, good, info) => { if (!good) fails++; console.log(good ? 'PASS' : 'FAIL', name, info === undefined || good ? '' : JSON.stringify(info).slice(0, 900)); };
  const b = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  for (const [w, h, dpr] of [[320, 568, 2], [360, 740, 3], [393, 851, 2.75], [740, 360, 2], [568, 320, 2], [1280, 800, 1]]) {
    const at = `${w}x${h}:`;
    const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: dpr });
    p.on('pageerror', (e) => errors.push(e.stack));
    await p.goto(URL);
    const r = await p.evaluate(async (SAME) => {
      const wait = (ms) => new Promise((f) => setTimeout(f, ms));
      Object.keys(CH_S).filter((k) => /^tip/.test(k)).forEach((k) => (chData.tips[k] = true));
      chSetDev(true);
      chStart(chOpenLesson('mix:2a'));
      const words = ['a', 'yo', 'and', 'want', 'él', 'está', 'niño', 'enseñándoles', 'electrodomésticos', 'desafortunadamente', '¿Cuándo?', '¡Hola!', "don't", 'will be able to', 'returned/came back', 'opposite/across the street', 'I', 'pingüino'];
      const lines = (e) => { const g = document.createRange(); g.selectNodeContents(e); return new Set([...g.getClientRects()].map((x) => Math.round(x.top))).size; };
      const look = (e) => { const c = getComputedStyle(e), x = e.getBoundingClientRect(); return Object.assign(Object.fromEntries(SAME.map((k) => [k, c[k]])), { rw: Math.round(x.width * 100) / 100, rh: Math.round(x.height * 100) / 100, lines: lines(e) }); };
      const text = (e) => { const g = document.createRange(), x = e.getBoundingClientRect(); g.selectNodeContents(e); const t = g.getBoundingClientRect(); return [t.left - x.left, t.top - x.top, t.width, t.height].map((n) => Math.round(n * 20) / 20); };
      const diff = (a, c) => Object.keys(a).filter((k) => a[k] !== c[k] && !(Math.abs(parseFloat(a[k]) - parseFloat(c[k])) < 0.05)).map((k) => [k, a[k], c[k]]);
      const moved = (a, c) => a.some((n, i) => Math.abs(n - c[i]) > 0.11);
      const bad = [], wide = [];
      let checked = 0;
      for (let k = 0; k < words.length; k += 3) {
        const q = chState.session.q;
        q.built = [];
        q.tiles = words.slice(k, k + 3).concat(['de']).map((t, i) => ({ id: 'z' + i, text: t, correct: i < 3 }));
        chRenderTiles();
        chFitTiles();
        for (const t of q.tiles) {
          chSlide.ms = 240;
          const el = () => document.querySelector(`button.ch-tile[data-id="${t.id}"]`);
          const free = look(el()), inside = text(el());
          if (free.lines > 1) wide.push([t.text, t.wide]);
          // up and down, three times, each flight looked at while it lasts
          for (let n = 0; n < 6; n++) {
            chPickTile && (n % 2 ? chUnpick(t.id) : chPickTile(t.id));
            for (let m = 0; m < 3; m++) {
              const f = [...document.querySelectorAll('.ch-flyer')].find((x) => x.textContent === t.text);
              if (f) { checked++; const d = diff(free, look(f)); if (d.length || moved(text(f), inside)) bad.push([t.text, n % 2 ? 'down' : 'up', d, inside, text(f)]); }
              await wait(12);
            }
            const d = diff(free, look(el()));
            if (d.length || moved(text(el()), inside)) bad.push([t.text, n % 2 ? 'bank' : 'answer', d]);
          }
          chSlide.ms = 20;
          await wait(40);
          chPickTile(t.id);
          const ghost = [...chEl.tiles.querySelectorAll('.is-ghost')].find((x) => x.textContent === t.text), d = diff(free, look(ghost));
          if (d.length) bad.push([t.text, 'mark left behind', d]);
          await wait(40);
          // judged, wrong, crossed out: colours only
          for (const c of ['is-wrong', 'is-out']) { el().classList.add(c); el().disabled = true; const e = diff(free, look(el())); if (e.length) bad.push([t.text, c, e]); el().classList.remove(c); el().disabled = false; }
          chUnpick(t.id);
          await wait(40);
        }
      }
      return { bad: bad.slice(0, 5), nbad: bad.length, checked, wide, room: getComputedStyle(chEl.screen).getPropertyValue('--tile-max') };
    }, SAME);
    ok(`${at} ${r.checked} looks at words in flight: same size, same text, same lines as in both areas`, r.nbad === 0 && r.checked > 100, r);
    ok(`${at} only a word wider than the area breaks`, r.wide.every(([t, x]) => x && t.length > 20) && (h < w && w < 600 ? r.wide.length <= 1 : r.wide.length === 0), [r.wide, r.room]);
    // questions
    const s = await p.evaluate(async () => {
      const size = () => getComputedStyle(chEl.prompt).fontSize, all = ['mix:1a', 'mix:3a', 'mix:5b', 'mix:8a'].flatMap((m) => chSentences(m)).concat(chLessonLists(chLesson('words:family')).flat().slice(0, 6), chLessonLists(chLesson('subj-irr')).flat().slice(0, 20));
      const seen = {}, bad = [], long = [];
      for (const dir of ['en2es', 'es2en']) {
        const list = all.map((i) => { const x = Object.assign({}, i, { dir }), q = CH.nextQuestion(CH.createSession([x], [], {})); return [q.prompt.length, x]; }).sort((a, c) => c[0] - a[0]);
        for (const [n, x] of [...list.slice(0, 12), ...list.slice(Math.floor(list.length / 2), Math.floor(list.length / 2) + 6), ...list.slice(-6)]) {
          chStart(chOpenLesson('mix:2a'));
          const s = chState.session;
          s.items.set(x.id, x); s.queue = [x.id, ...s.queue]; s.lastId = null;
          chAsk();
          seen[size()] = (seen[size()] || 0) + 1;
          long.push(n);
          const m = (tag) => {
            const e = chEl.prompt, box = document.querySelector('.ch-question'), a = e.getBoundingClientRect(), c = chEl.built.getBoundingClientRect(), t = chEl.tiles.getBoundingClientRect(), k = document.querySelector('.ch-tile-actions').getBoundingClientRect(), side = innerWidth > innerHeight && innerHeight <= 480;
            const no = (what) => bad.push([tag, e.textContent, what]);
            if (e.scrollWidth > e.clientWidth + 1 || a.left < -0.5 || a.right > innerWidth + 0.5) no('too wide');
            if (box.scrollHeight > box.clientHeight + 2) no('cut ' + (box.scrollHeight - box.clientHeight));
            if (a.bottom > c.top + 1) no('over the answer');
            if (t.height < 88) no('bank ' + t.height);
            if (!side && (c.bottom > t.top + 1 || t.bottom > k.top + 1)) no('overlap');
            if (k.bottom > innerHeight + 0.5) no('button off screen');
            const notes = [...chEl.marks.children, chEl.badge].filter((x) => x.offsetWidth); if (notes.some((x) => { const r = x.getBoundingClientRect(); return r.top < a.bottom - 1 || r.bottom > c.top + 1; })) no('badge');
          };
          m('empty');
          s.q.built = s.q.accepted[0].map((w, i, l) => s.q.tiles.filter((t) => t.text === w)[l.slice(0, i).filter((y) => y === w).length].id);
          chRenderTiles();
          m('answered');
          chExit();
        }
      }
      return { seen, bad: bad.slice(0, 5), nbad: bad.length, longest: Math.max(...long) };
    });
    ok(`${at} one text size for every question, up to ${s.longest} letters`, Object.keys(s.seen).length === 1 && s.longest > 60, s.seen);
    ok(`${at} long questions wrap: nothing cut, covered or pushed off`, s.nbad === 0, s);
    if (process.argv[2]) await p.screenshot({ path: `${process.argv[2]}/tiles_${w}.png` });
    await p.close();
  }
  await b.close();
  console.log('errors', JSON.stringify(errors.slice(0, 3)), 'FAILS', fails);
  process.exit(fails || errors.length ? 1 : 0);
})();
