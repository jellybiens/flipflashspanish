// The tenses in the order they are taught, with the keys that open them.

// =========================================================================
// Curriculum. This is the source of truth for what is taught, in what order, and what each
// lesson needs. The world maps only draw what these tables say.
// =========================================================================
export const CH_PROG = {
  groupSize: 5,
  regionalEvery: 5, // a regional boss appears after this many finished verb groups
  roamingEvery: 3, // a roaming boss appears after this many further finished tenses
  order: ['inf', 'presente', 'progresivo', 'preterito', 'futuro', 'perfecto', 'imperfecto', 'condicional', 'imperativo_aff', 'imperativo_neg', 'subjuntivo', 'pluscuamperfecto', 'futuro_perfecto', 'condicional_compuesto'],
  // kind: 'form' | 'tense' | 'mood'. keys: held before any lesson in this tense opens.
  // finishedBy: the lesson that counts as "this tense is finished" (used by roaming bosses).
  tenses: {
    inf: { en: 'Infinitive', es: 'Infinitivo', kind: 'form', track: 'inf', keys: [], emoji: '\uD83D\uDCD8', hue: 215 },
    presente: { en: 'Present', es: 'Presente', kind: 'tense', track: 'presente', keys: [], emoji: '\u2600\uFE0F', hue: 40 },
    progresivo: { en: 'Progressive', es: 'Progresivo', kind: 'form', track: 'gerundio', keys: ['foundation'], finishedBy: 'prog-reg', emoji: '\uD83C\uDFC3', hue: 175 },
    preterito: { en: 'Preterite', es: 'Pretérito', kind: 'tense', track: 'preterito', keys: ['foundation'], finishedBy: 'pret-mix', emoji: '\u23EA', hue: 25 },
    futuro: { en: 'Future', es: 'Futuro', kind: 'tense', track: 'futuro', keys: ['foundation'], finishedBy: 'fut-mix', emoji: '\uD83D\uDD2E', hue: 270 },
    perfecto: { en: 'Present perfect', es: 'Pretérito perfecto', kind: 'tense', track: 'perfecto', keys: ['past'], finishedBy: 'perf-mix', emoji: '\uD83D\uDCDC', hue: 340 },
    imperfecto: { en: 'Imperfect', es: 'Imperfecto', kind: 'tense', track: 'imperfecto', keys: ['past'], finishedBy: 'cmp-pret-imp', emoji: '\uD83D\uDD70\uFE0F', hue: 95 },
    condicional: { en: 'Conditional', es: 'Condicional', kind: 'mood', track: 'condicional', keys: ['future'], finishedBy: 'cmp-fut-cond', emoji: '\uD83E\uDD14', hue: 300 },
    imperativo_aff: { en: 'Imperative (do it)', es: 'Imperativo afirmativo', kind: 'mood', track: 'imperativo_aff', keys: ['foundation'], finishedBy: 'cmd-mix', emoji: '\uD83D\uDCE3', hue: 5 },
    imperativo_neg: { en: "Imperative (don't)", es: 'Imperativo negativo', kind: 'mood', track: 'imperativo_neg', keys: ['command'], finishedBy: 'neg-irr', emoji: '\uD83D\uDEAB', hue: 235 },
    subjuntivo: { en: 'Present subjunctive', es: 'Presente de subjuntivo', kind: 'mood', track: 'subjuntivo', keys: ['command'], finishedBy: 'subj-mix', emoji: '\uD83D\uDCAD', hue: 320 },
    pluscuamperfecto: { en: 'Past perfect', es: 'Pluscuamperfecto', kind: 'tense', track: 'pluscuamperfecto', keys: ['perfect'], finishedBy: 'plus', emoji: '\uD83D\uDCDA', hue: 15 },
    futuro_perfecto: { en: 'Future perfect', es: 'Futuro perfecto', kind: 'tense', track: 'futuro_perfecto', keys: ['future', 'perfect'], finishedBy: 'futperf', emoji: '\uD83D\uDE80', hue: 255 },
    condicional_compuesto: { en: 'Conditional perfect', es: 'Condicional compuesto', kind: 'mood', track: 'condicional_compuesto', keys: ['perfect', 'conditional'], finishedBy: 'condperf', emoji: '\uD83C\uDF00', hue: 285 },
  },
  // Keys mark learning milestones. Permanent, never spent, never bought, never given by bosses.
  keys: {
    foundation: { en: 'Foundation Key', es: 'Llave de los cimientos', earnedBy: ['verbs:1', 'verbs:2', 'verbs:3', 'verbs:4', 'pres-reg'], how: { en: 'Finish verb groups 1 to 4 and "Present: regular"', es: 'Completa los grupos 1 a 4 y "Presente: regulares"' } },
    past: { en: 'Past Key', es: 'Llave del pasado', earnedBy: ['pret-mix'], how: { en: 'Finish "Preterite: mixed"', es: 'Completa "Pretérito: mezcla"' } },
    future: { en: 'Future Key', es: 'Llave del futuro', earnedBy: ['fut-mix'], how: { en: 'Finish "Future: mixed"', es: 'Completa "Futuro: mezcla"' } },
    perfect: { en: 'Perfect Key', es: 'Llave del perfecto', earnedBy: ['perf-mix'], how: { en: 'Finish "Present perfect: mixed"', es: 'Completa "Pretérito perfecto: mezcla"' } },
    conditional: { en: 'Conditional Key', es: 'Llave del condicional', earnedBy: ['cmp-fut-cond'], how: { en: 'Finish "Future or conditional?"', es: 'Completa "¿Futuro o condicional?"' } },
    command: { en: 'Command Key', es: 'Llave de las órdenes', earnedBy: ['cmd-mix'], how: { en: 'Finish "Imperative: mixed"', es: 'Completa "Imperativo: mezcla"' } },
  },
};
