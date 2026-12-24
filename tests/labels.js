// The label on a question ("Irregular verb", "Stem change", "Spelling change") describes that very form.
// node tests/labels.js
const { chromium } = require('playwright');
const URL = 'file://' + require('path').resolve(__dirname, '../index.html');
// tense: { label: forms }, "-" = no label
const WANT = {
  presente: {
    '-': 'queremos queréis podemos tenemos hacemos dormimos pedís jugamos volvemos sabemos decimos venimos vemos veis dais das conocemos habláis preferimos ponen haces construimos huele:no',
    stem: 'quiero quieres quiere quieren puedo tienes tiene dices dicen viene duermo pide juegan vuelve sigo sigue prefiere huelo huelen construyo incluye',
    irregular: 'soy somos son estoy estás están he hemos tengo hago digo voy vamos veo doy sé pongo vengo salgo conozco traigo caigo oigo oyes',
    spelling: 'envío continúan oímos',
  },
  preterito: {
    '-': 'hablé comimos pediste sentí dormimos buscó llegaste vi vio vimos construí empezó',
    stem: 'pidió pidieron durmió durmieron siguió sintieron murió se:no',
    irregular: 'fui tuve tuvimos hizo hicieron pude pudiste pudieron vine viniste vinieron dije dijeron di dimos supo quisieron puso trajo conduje anduvo estuvo',
    spelling: 'busqué llegué empecé jugué saqué leyó leyeron creyó oíste cayeron construyó',
  },
  imperfecto: { '-': 'hablaba comía quería tenía hacía podíamos', irregular: 'era éramos iba íbamos veía veían' },
  futuro: { '-': 'hablaré seremos', irregular: 'tendré tendremos haremos querrán' },
  condicional: { '-': 'hablaría iríamos', irregular: 'tendría haríamos querrían' },
  perfecto: { '-': 'he hablado|hemos querido', irregular: 'he hecho|hemos visto|han dicho' },
  progresivo: { '-': 'estoy hablando|estamos queriendo:no', stem: 'están diciendo|estás pidiendo' },
  imperativo_aff: { '-': 'habla come queramos volved haced tened salid', stem: 'cierra duerme pida sigamos', irregular: 'sé haz di ten ven pon sal vayan', spelling: 'busque lleguen dé' },
  imperativo_neg: { '-': 'no hables|no volvamos|no entendáis', stem: 'no vuelvas|no duermas|no durmamos', irregular: 'no hagas|no vayamos', spelling: 'no busques|no lleguéis' },
  subjuntivo: { '-': 'hable queramos queráis podamos volváis', stem: 'quiera quieran pueda pidamos durmamos sintáis', irregular: 'tenga hagamos vaya sepáis conozca', spelling: 'busque lleguemos empecemos' },
};
(async () => {
  const b = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  const p = await b.newPage({ viewport: { width: 360, height: 650 } });
  let fails = 0, n = 0;
  const errs = [];
  const ok = (name, c, x) => { if (!c) fails++; console.log(c ? 'PASS' : 'FAIL', name, c ? '' : JSON.stringify(x)); };
  p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(URL);
  for (const [tense, sets] of Object.entries(WANT)) {
    const bad = [];
    for (const [label, list] of Object.entries(sets)) for (const form of list.split(list.includes('|') ? '|' : ' ')) {
      if (form.endsWith(':no')) continue;
      const got = await p.evaluate(([t, f]) => { const out = []; chVerbRows().forEach((r) => chVerbForms(CH_PROG.tenses[t].track, r).forEach((x, i) => x[0] === f && out.push(chFormClass(t, r, i)))); return out; }, [tense, form]);
      n++;
      if (!got.length || !got.includes(label === '-' ? 'regular' : label)) bad.push([form, 'wanted ' + label, got]);
    }
    ok(tense, !bad.length, bad);
  }
  const Q = await p.evaluate(() => {
    const out = {};
    chSetDev(true);
    Object.keys(CH_S).filter((k) => /^tip/.test(k)).forEach((k) => (chData.tips[k] = true));
    for (const i of [0, 1, 2, 3, 4, 5]) {
      const item = chSelItems('presente', [chVerbRows().find((r) => r[0] === 'querer')], chVerbRows(), [])[i];
      chStart({ makeSession: () => ({ items: [item], pool: [], fallback: [] }), title: '', deck: 'verbs', returnTo: 'map' });
      out[item.es] = chEl.badge.hidden ? '' : chEl.badge.textContent.replace(/^\W+/, '');
    }
    return out;
  });
  ok('on screen, querer: quiero is a stem change, queremos and queréis have no label', Q.quiero === 'Stem change' && Q.quieren === 'Stem change' && Q.queremos === '' && Q['queréis'] === '', Q);
  const all = await p.evaluate(() => { let n = 0; const bad = []; for (const t of CH_PROG.order.filter((x) => x !== 'inf')) for (const r of chVerbRows()) { const v = chVerbClass(t, r); chVerbForms(CH_PROG.tenses[t].track, r).forEach((f, i) => { n++; const c = chFormClass(t, r, i); if (!['regular', 'stem', 'spelling', 'irregular'].includes(c)) bad.push([t, f[0], c]); if (v === 'regular' && c !== 'regular') bad.push([t, f[0], v, c]); }); } return { n, bad: bad.slice(0, 8) }; });
  ok(`all ${all.n} forms: a regular verb never gets a label`, !all.bad.length, all.bad);
  // badges: one spacing, no red
  const css = await p.evaluate(() => {
    const gaps = [], show = (tags, w) => { chShowMarks(tags); chEl.badge.hidden = !w; chEl.badge.textContent = w; chFitNotes(); const e = [...chEl.marks.children, chEl.badge].filter((x) => !x.hidden).map((x) => x.getBoundingClientRect()); for (let i = 1; i < e.length; i++) if (Math.abs(e[i].top + e[i].height / 2 - e[i - 1].top - e[i - 1].height / 2) < 3) gaps.push(Math.round((e[i].left - e[i - 1].right) * 10) / 10); else gaps.push('row ' + Math.round((e[i].top - e[i - 1].bottom) * 10) / 10); return e.map((r) => Math.round(r.height)); };
    const h = [], W = '\u26A0\uFE0E Irregular verb';
    for (const f of ['formal', 'informal']) for (const k of ['singular', 'plural']) for (const w of ['', W]) h.push(show([f, k], w));
    h.push(show(['temporary'], W));
    chShowMarks(['formal', 'plural']);
    return { gaps: [...new Set(gaps)], heights: [...new Set(h.flat())], plural: getComputedStyle(chEl.marks.querySelector('.is-plural')).backgroundColor };
  });
  ok('badges: the same gap everywhere, the same height', css.gaps.length === 1 && css.gaps[0] === 6 && css.heights.filter((x) => x === 24).length === 1 && css.heights.length <= 2, css);
  const [r, g, bl] = css.plural.match(/\d+/g).map(Number);
  ok('Plural is green, not red or pink', g > r && g > bl, css.plural);
  await p.setViewportSize({ width: 320, height: 568 });
  const small = await p.evaluate(() => { chEl.prompt.textContent = 'You are'; chShowMarks(['informal', 'plural']); chEl.badge.hidden = false; chEl.badge.textContent = '\u26A0\uFE0E Spelling change'; chFitNotes(); const e = [...chEl.marks.children, chEl.badge].map((x) => x.getBoundingClientRect()); return { rows: [...new Set(e.map((x) => Math.round(x.top)))], gap: Math.round(e[2].top - e[0].bottom), in: e.every((x) => x.left >= 0 && x.right <= 320) }; });
  ok('narrow phone: they wrap onto a second row with the same gap', small.rows.length === 2 && small.gap === 6 && small.in, small);
  console.log('forms checked', n, 'errors', errs, 'FAILS', fails);
  await b.close();
  process.exitCode = fails || errs.length ? 1 : 0;
})();
