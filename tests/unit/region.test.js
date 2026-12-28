// Spain or Latin America: other words, other persons, and the same names for what was learned.
import assert from 'node:assert/strict';
import test, { afterEach } from 'node:test';
import { useRegion } from '../../src/core/region.js';
import { verbs } from '../../src/core/words.js';
import { chConjItems } from '../../src/core/verb-items.js';
import { chVerbForms } from '../../src/core/verb-forms.js';
import { CH_DECKS, chAdjForms, chCardWords, grammarHere } from '../../src/core/word-items.js';
import { CH } from '../../src/core/session.js';
import { REGION_WORDS } from '../../src/data/regions.js';
import { CH_CARD_EN, CH_NOUN_FIX, CH_WORD_FIX } from '../../src/data/word-notes.js';

afterEach(() => useRegion('spain'));
const all = () => Object.values(CH_DECKS).flatMap((d) => CH.itemsFrom(d.kind, d.cats(), d.field));

test('every word that is put right or said elsewhere stands in the lists', () => {
  const known = new Set(Object.values(CH_DECKS).flatMap((d) => d.cats().flatMap((c) => c[d.field].map((e) => `${e[0]}|${e[1]}`))));
  [REGION_WORDS, CH_CARD_EN, CH_NOUN_FIX, CH_WORD_FIX].flatMap(Object.keys).forEach((k) => assert.ok(known.has(k), k));
});

test('the words change with the place, their names do not', () => {
  const pick = () => Object.fromEntries(all().map((i) => [i.id, i.es])), spain = pick();
  useRegion('latin');
  const latin = pick();
  assert.equal(spain['noun:juice|el jugo'], 'el zumo');
  assert.equal(latin['noun:juice|el jugo'], 'el jugo');
  assert.equal(latin['noun:car|el coche'], 'el carro');
  const gone = Object.keys(spain).filter((id) => !(id in latin));
  assert.deepEqual(gone, ['grammar:you all (Spain)|vosotros', 'grammar:yourselves (Spain)|os', 'grammar:you all (Spain)|os', 'grammar:your (Spain, plural)|vuestro']);
  assert.ok(Object.keys(latin).every((id) => id in spain));
  assert.deepEqual(chCardWords('grammar', ['you all (formal / Latin America)', 'ustedes']), ['you all', 'ustedes']);
  assert.ok(!grammarHere().some((c) => c.words.some((w) => w.join().toLowerCase().includes('vosotros'))));
});

test('no vosotros in any tense of Latin America, nor a "formal" group', () => {
  const rows = verbs.slice(0, 6), names = new Set(rows.map((r) => r[0]));
  const words = (track) => {
    const peers = verbs.map((r) => ({ row: r[0], src: r, forms: chVerbForms(track, r) }));
    return chConjItems(track, rows, peers, names, [], '').flatMap((i) => Array.from({ length: 12 }, (_, k) => i.build(k % 2 ? 'es2en' : 'en2es')));
  };
  ['presente', 'preterito', 'perfecto', 'subjuntivo', 'imperativo_aff', 'imperativo_neg'].forEach((track) => {
    assert.ok(words(track).some((q) => JSON.stringify(q).includes('vosotros') || track === 'imperativo_aff'), track);
    useRegion('latin');
    const made = words(track);
    assert.ok(!made.some((q) => /vosotr|\bos\b|habéis/.test(JSON.stringify(q))), track);
    assert.ok(!made.some((q) => q.tags.includes('plural') && q.tags.some((t) => /formal/.test(t))), track);
    useRegion('spain');
  });
});

test('adjectives that do not bend, and jóvenes', () => {
  assert.deepEqual(chAdjForms('de pie'), ['de pie', 'de pie', 'de pie', 'de pie']);
  assert.equal(chAdjForms('joven')[2], 'jóvenes');
});
