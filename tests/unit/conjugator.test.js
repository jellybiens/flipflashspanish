// Verbs that people add themselves: every pattern the conjugator knows, with one example each.
import assert from 'node:assert/strict';
import test from 'node:test';
import { withClitic } from '../../src/core/accents.js';
import { conjugateVerb } from '../../src/core/conjugator.js';

const clean = (f) => f.replace(/[*-]/g, '');
const present = (v) => conjugateVerb(v, 'x').row.slice(2, 8).map(clean), row = (v) => conjugateVerb(v, 'x').row.map(clean);
const tense = (v, t) => conjugateVerb(v, 'x').tenses[t].map(clean), command = (v, side) => conjugateVerb(v, 'x').tenses.imperativo[side].map(clean);

test('stems that change', () => {
  assert.deepEqual(present('tropezar'), ['tropiezo', 'tropiezas', 'tropieza', 'tropezamos', 'tropezáis', 'tropiezan']);
  assert.deepEqual(present('colgar'), ['cuelgo', 'cuelgas', 'cuelga', 'colgamos', 'colgáis', 'cuelgan']);
  assert.equal(present('oler')[0], 'huelo');
  assert.equal(tense('competir', 'preterito')[2], 'compitió');
  assert.equal(row('dormir')[8], 'durmiendo');
});

test('spelling that keeps the sound', () => {
  assert.equal(tense('colgar', 'preterito')[0], 'colgué');
  assert.equal(tense('averiguar', 'preterito')[0], 'averigüé');
  assert.equal(command('cruzar', 'negativo')[0], 'cruces');
  assert.equal(present('dirigir')[0], 'dirijo');
  assert.equal(present('distinguir')[0], 'distingo');
  assert.equal(present('vencer')[0], 'venzo');
  assert.equal(present('traducir')[0], 'traduzco');
  assert.equal(tense('traducir', 'preterito')[5], 'tradujeron');
  assert.equal(present('enviar')[0], 'envío');
  assert.equal(tense('destruir', 'preterito')[2], 'destruyó');
});

test('verbs made from irregular ones', () => {
  assert.equal(present('mantener')[0], 'mantengo');
  assert.equal(command('mantener', 'afirmativo')[0], 'mantén');
  assert.equal(row('componer')[9], 'compuesto');
  assert.equal(tense('contraer', 'preterito')[5], 'contrajeron');
});

test('reflexive verbs, with accents where the stress asks for them', () => {
  assert.equal(present('levantarse')[0], 'me levanto');
  assert.equal(command('levantarse', 'afirmativo')[0], 'levántate');
  assert.equal(command('levantarse', 'afirmativo')[2], 'levantémonos');
  assert.equal(command('convertirse', 'afirmativo')[3], 'convertíos');
  assert.equal(row('caerse')[8], 'cayéndose');
  assert.equal(withClitic('da', 'me'), 'dame');
});

test('what it does not know, it does not guess', () => {
  for (const v of ['', 'hola', 'ar', 'sonreír', 'prever', null]) assert.equal(conjugateVerb(v, 'x'), null, String(v));
});
