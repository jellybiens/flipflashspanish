// The forms of verbs, and whether they count as regular.
import assert from 'node:assert/strict';
import test from 'node:test';
import { conjugateVerb } from '../../src/core/conjugator.js';
import { chVerbClass } from '../../src/core/verb-class.js';
import { chVerbForms } from '../../src/core/verb-forms.js';
import { verbs } from '../../src/core/words.js';

const row = (inf) => verbs.find((r) => r[0] === inf), forms = (track, inf) => chVerbForms(track, row(inf)).map((f) => f[0]);
const clean = (list) => list.map((f) => f.replace(/[*-]/g, ''));

test('built-in verbs in several tenses', () => {
  assert.deepEqual(forms('presente', 'tener'), ['tengo', 'tienes', 'tiene', 'tenemos', 'tenéis', 'tienen']);
  assert.deepEqual(forms('preterito', 'ir'), ['fui', 'fuiste', 'fue', 'fuimos', 'fuisteis', 'fueron']);
  assert.deepEqual(forms('futuro', 'hacer'), ['haré', 'harás', 'hará', 'haremos', 'haréis', 'harán']);
  assert.equal(forms('perfecto', 'hacer')[0], 'he hecho');
  assert.equal(forms('imperativo_neg', 'hablar')[0], 'no hables');
});

test('every built-in verb has six forms in every simple tense', () => {
  for (const r of verbs) for (const t of ['presente', 'preterito', 'futuro', 'imperfecto', 'condicional']) {
    const f = chVerbForms(t, r);
    assert.equal(f.length, 6, `${r[0]} ${t}`);
    assert.ok(f.every(([x]) => x && !/[*-]/.test(x)), `${r[0]} ${t}: ${f}`);
  }
});

test('a new verb is conjugated by its pattern', () => {
  assert.deepEqual(clean(conjugateVerb('zumbar', 'to buzz').row.slice(2, 8)), ['zumbo', 'zumbas', 'zumba', 'zumbamos', 'zumbáis', 'zumban']);
  assert.equal(clean(conjugateVerb('proteger', 'to protect').row)[2], 'protejo');
  assert.equal(clean(conjugateVerb('empezar', 'to begin').row)[2], 'empiezo');
  assert.equal(clean(conjugateVerb('buscar', 'to look for').tenses.preterito)[0], 'busqué');
  assert.equal(clean(conjugateVerb('construir', 'to build').tenses.preterito)[2], 'construyó');
});

test('regular and irregular', () => {
  assert.equal(chVerbClass('presente', row('hablar')), 'regular');
  assert.equal(chVerbClass('presente', row('ser')), 'irregular');
  assert.equal(chVerbClass('futuro', row('hacer')), 'irregular');
});
