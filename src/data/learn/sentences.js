// Sentences to build from word tiles.
//   es      the answer, without capitals and marks;  also: other ways to say it that are just as right
//   wrong   the words that stand between the right ones
//   verb    [infinitive, person] of the conjugated verb: 0 yo, 1 tú, 2 él / ella, 3 nosotros, 4 vosotros, 5 ellos
//   inf     a second verb, which stays in the infinitive;  noun: with its article;  adj: as it stands in the word list
//   order   said when the words are right but not their order;  teach: said when it is right
// From verb, inf, noun and adj the app explains a wrong word by itself (core/learn/sentences.js).
export const LEARN_SENTENCES = [
  {
    id: 'build:first', emoji: '🧱', title: 'First sentences', sub: 'Who does it? Verb endings, infinitives and “a”.', mins: 4,
    intro: 'Tap the words in the right order. The English sentence tells you who does it, and in Spanish the verb shows that with its ending.',
    items: [
      { en: 'I want a coffee.', es: 'quiero un café', also: ['yo quiero un café'], wrong: ['quiere', 'una'], verb: ['querer', 0], noun: 'el café', focus: 'Verb endings', order: 'The order is the same as in English: verb first, then what you want.', teach: '*Quiero* already says “I”, so *yo* is not needed. *Café* is masculine, so *un*.' },
      { en: 'We eat bread.', es: 'comemos pan', also: ['nosotros comemos pan'], wrong: ['comen', 'como'], verb: ['comer', 3], focus: 'Verb endings', order: 'The verb comes first, then what you eat.', teach: 'The ending *-emos* means “we”.' },
      { en: 'She drinks milk.', es: 'ella bebe leche', also: ['bebe leche'], wrong: ['bebo', 'beben'], verb: ['beber', 2], focus: 'Verb endings', order: 'As in English: who, the verb, then what she drinks.', teach: '*Bebe* can be “he” or “she”. *Ella* makes clear who it is.' },
      { en: 'I want to eat.', es: 'quiero comer', also: ['yo quiero comer'], wrong: ['como', 'quiere'], verb: ['querer', 0], inf: 'comer', focus: 'Infinitives', order: 'The verb with the ending comes first, then the infinitive.', teach: 'Only the first verb gets an ending. The second stays *comer*, “to eat”.' },
      { en: 'I can speak Spanish.', es: 'puedo hablar español', also: ['yo puedo hablar español'], wrong: ['hablo', 'puede'], verb: ['poder', 0], inf: 'hablar', focus: 'Infinitives', order: 'First “can”, then “speak”, then “Spanish”, as in English.', teach: 'After *puedo* the next verb stays in the infinitive: *hablar*.' },
      { en: 'I don’t eat meat.', es: 'no como carne', also: ['yo no como carne'], wrong: ['come', 'nada'], verb: ['comer', 0], focus: 'Word order', order: '*No* stands right before the verb: *no como*.', teach: 'Spanish needs no word for “don’t”: put *no* before the verb.' },
    ],
  },
  {
    id: 'build:describe', emoji: '🎨', title: 'Describing things', sub: 'Make articles and adjectives match the noun.', mins: 4,
    intro: 'In Spanish the words around a noun change with it: masculine or feminine, one or many. Watch the endings.',
    items: [
      { en: 'The house is small.', es: 'la casa es pequeña', wrong: ['pequeño', 'el'], verb: ['ser', 2], noun: 'la casa', adj: 'pequeño', focus: 'Adjectives', order: 'As in English: the house, is, small.', teach: '*Casa* is feminine, so *la* and *pequeña*.' },
      { en: 'The houses are small.', es: 'las casas son pequeñas', wrong: ['pequeña', 'es', 'la'], verb: ['ser', 5], noun: 'la casa', many: true, adj: 'pequeño', focus: 'More than one', order: 'As in English: the houses, are, small.', teach: 'With more than one house, every word changes: *las*, *casas*, *son*, *pequeñas*.' },
      { en: 'I want a cold drink.', es: 'quiero una bebida fría', also: ['yo quiero una bebida fría'], wrong: ['frío', 'un'], verb: ['querer', 0], noun: 'la bebida', adj: 'frío', focus: 'Adjectives', order: 'Most adjectives come after the noun: “a drink cold”.', teach: '*Bebida* is feminine, so *una* and *fría*. The adjective comes after the noun.' },
      { en: 'I want a hot coffee.', es: 'quiero un café caliente', also: ['yo quiero un café caliente'], wrong: ['una', 'quieres'], verb: ['querer', 0], noun: 'el café', adj: 'caliente', focus: 'Word order', order: 'Most adjectives come after the noun: “a coffee hot”.', teach: 'Adjectives that end in *-e* are the same for masculine and feminine: *caliente*.' },
      { en: 'We have a big table.', es: 'tenemos una mesa grande', also: ['nosotros tenemos una mesa grande'], wrong: ['tienen', 'un'], verb: ['tener', 3], noun: 'la mesa', adj: 'grande', focus: 'All together', order: 'Verb first, then the noun, and the adjective after it.', teach: '*-emos* means “we”, *mesa* is feminine, and *grande* comes after it.' },
      { en: 'The children are tired.', es: 'los niños están cansados', wrong: ['cansado', 'está', 'el'], verb: ['estar', 5], noun: 'el niño', many: true, adj: 'cansado', focus: 'All together', order: 'As in English: the children, are, tired.', teach: 'How someone feels goes with *estar*. *Niños* is plural, so *están* and *cansados*.' },
    ],
  },
];
