// Verbs that people add themselves: every pattern the conjugator knows, with one example each.
import assert from 'node:assert/strict';
import test from 'node:test';
import { withClitic } from '../../src/core/accents.js';
import { conjugateVerb } from '../../src/core/conjugator.js';
import { DEFAULT_VERBS } from '../../src/data/verbs.js';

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

// yo, él, nosotros | gerund, participle | past yo, él, ellos | future yo | commands tú, usted, nosotros
const FORMS = {
  describir: 'describo describe describimos | describiendo descrito | describí describió describieron | describiré | describe describa describamos',
  descubrir: 'descubro descubre descubrimos | descubriendo descubierto | descubrí descubrió descubrieron | descubriré | descubre descubra descubramos',
  reabrir: 'reabro reabre reabrimos | reabriendo reabierto | reabrí reabrió reabrieron | reabriré | reabre reabra reabramos',
  desenvolver: 'desenvuelvo desenvuelve desenvolvemos | desenvolviendo desenvuelto | desenvolví desenvolvió desenvolvieron | desenvolveré | desenvuelve desenvuelva desenvolvamos',
  disolver: 'disuelvo disuelve disolvemos | disolviendo disuelto | disolví disolvió disolvieron | disolveré | disuelve disuelva disolvamos',
  predecir: 'predigo predice predecimos | prediciendo predicho | predije predijo predijeron | predeciré | predice prediga predigamos',
  bendecir: 'bendigo bendice bendecimos | bendiciendo bendecido | bendije bendijo bendijeron | bendeciré | bendice bendiga bendigamos',
  satisfacer: 'satisfago satisface satisfacemos | satisfaciendo satisfecho | satisfice satisfizo satisficieron | satisfaré | satisfaz satisfaga satisfagamos',
  rehacer: 'rehago rehace rehacemos | rehaciendo rehecho | rehíce rehízo rehicieron | reharé | rehaz rehaga rehagamos',
  descomponer: 'descompongo descompone descomponemos | descomponiendo descompuesto | descompuse descompuso descompusieron | descompondré | descompón descomponga descompongamos',
  valer: 'valgo vale valemos | valiendo valido | valí valió valieron | valdré | vale valga valgamos',
  desandar: 'desando desanda desandamos | desandando desandado | desanduve desanduvo desanduvieron | desandaré | desanda desande desandemos',
  desoír: 'desoigo desoye desoímos | desoyendo desoído | desoí desoyó desoyeron | desoiré | desoye desoiga desoigamos',
  reñir: 'riño riñe reñimos | riñendo reñido | reñí riñó riñeron | reñiré | riñe riña riñamos',
  torcer: 'tuerzo tuerce torcemos | torciendo torcido | torcí torció torcieron | torceré | tuerce tuerza torzamos',
  cocer: 'cuezo cuece cocemos | cociendo cocido | cocí coció cocieron | coceré | cuece cueza cozamos',
  mecer: 'mezo mece mecemos | meciendo mecido | mecí meció mecieron | meceré | mece meza mezamos',
  erguir: 'yergo yergue erguimos | irguiendo erguido | erguí irguió irguieron | erguiré | yergue yerga irgamos',
  errar: 'yerro yerra erramos | errando errado | erré erró erraron | erraré | yerra yerre erremos',
  adquirir: 'adquiero adquiere adquirimos | adquiriendo adquirido | adquirí adquirió adquirieron | adquiriré | adquiere adquiera adquiramos',
  discernir: 'discierno discierne discernimos | discerniendo discernido | discerní discernió discernieron | discerniré | discierne discierna discernamos',
  delinquir: 'delinco delinque delinquimos | delinquiendo delinquido | delinquí delinquió delinquieron | delinquiré | delinque delinca delincamos',
  avergonzar: 'avergüenzo avergüenza avergonzamos | avergonzando avergonzado | avergoncé avergonzó avergonzaron | avergonzaré | avergüenza avergüence avergoncemos',
  prohibir: 'prohíbo prohíbe prohibimos | prohibiendo prohibido | prohibí prohibió prohibieron | prohibiré | prohíbe prohíba prohibamos',
  reunir: 'reúno reúne reunimos | reuniendo reunido | reuní reunió reunieron | reuniré | reúne reúna reunamos',
  aislar: 'aíslo aísla aislamos | aislando aislado | aislé aisló aislaron | aislaré | aísla aísle aislemos',
  desafiar: 'desafío desafía desafiamos | desafiando desafiado | desafié desafió desafiaron | desafiaré | desafía desafíe desafiemos',
  huir: 'huyo huye huimos | huyendo huido | hui huyó huyeron | huiré | huye huya huyamos',
  guiar: 'guío guía guiamos | guiando guiado | guie guio guiaron | guiaré | guía guíe guiemos',
  argüir: 'arguyo arguye argüimos | arguyendo argüido | argüí arguyó arguyeron | argüiré | arguye arguya arguyamos',
  sonreír: 'sonrío sonríe sonreímos | sonriendo sonreído | sonreí sonrió sonrieron | sonreiré | sonríe sonría sonriamos',
  freír: 'frío fríe freímos | friendo frito | freí frio frieron | freiré | fríe fría friamos',
  prever: 'preveo prevé prevemos | previendo previsto | preví previó previeron | preveré | prevé prevea preveamos',
  segregar: 'segrego segrega segregamos | segregando segregado | segregué segregó segregaron | segregaré | segrega segregue segreguemos',
  encerrar: 'encierro encierra encerramos | encerrando encerrado | encerré encerró encerraron | encerraré | encierra encierre encerremos',
};
for (const [verb, forms] of Object.entries(FORMS))
  test(`irregular: ${verb}`, () => {
    const r = row(verb), past = tense(verb, 'preterito'), order = command(verb, 'afirmativo');
    const now = [[r[2], r[4], r[5]], [r[8], r[9]], [past[0], past[2], past[5]], [tense(verb, 'futuro')[0]], order.slice(0, 3)];
    assert.equal(now.map((x) => x.join(' ')).join(' | '), forms);
  });

test('short verbs with a pronoun', () => {
  assert.deepEqual(present('irse'), ['me voy', 'te vas', 'se va', 'nos vamos', 'os vais', 'se van']);
  assert.equal(row('irse')[8], 'yéndose');
  assert.deepEqual(command('irse', 'afirmativo').slice(0, 4), ['vete', 'váyase', 'vámonos', 'idos']);
  assert.equal(present('darse')[0], 'me doy');
  assert.equal(command('actuarse', 'afirmativo')[0], 'actúate');
  assert.equal(command('reírse', 'afirmativo')[3], 'reíos');
});

test('the conjugator agrees with the built-in verbs, which were checked by hand', () => {
  for (const r of DEFAULT_VERBS) assert.deepEqual(row(r[0]).slice(2), r.slice(2).map(clean), r[0]);
});

test('what it does not know, it does not guess', () => {
  for (const v of ['', 'hola', 'ar', 'balbucir', null]) assert.equal(conjugateVerb(v, 'x'), null, String(v));
});
