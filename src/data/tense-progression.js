// The tenses in the order they are taught, with the keys that open them.

// =========================================================================
// Curriculum. This is the source of truth for what is taught, in what order, and what each
// lesson needs. The world maps only draw what these tables say.
// =========================================================================
export const CH_PROG = {
  groupSize: 5,
  groups: 30, // the verbs after them are for Flashcards only
  order: ['inf', 'presente', 'progresivo', 'proximo', 'imperativo_aff', 'preterito', 'imperfecto', 'perfecto', 'futuro', 'condicional', 'pluscuamperfecto', 'subjuntivo', 'imperativo_neg', 'futuro_perfecto', 'condicional_compuesto'],
  // kind: 'form' | 'tense' | 'mood'. keys: held before any lesson in this tense opens.
  tenses: {
    inf: { en: 'Infinitive', es: 'Infinitivo', kind: 'form', track: 'inf', keys: [], emoji: '\uD83D\uDCD8', hue: 215 },
    presente: { en: 'Present', es: 'Presente', kind: 'tense', track: 'presente', keys: [], emoji: '\u2600\uFE0F', hue: 40 },
    progresivo: { en: 'Progressive', es: 'Progresivo', kind: 'form', track: 'gerundio', keys: ['foundation'], emoji: '\uD83C\uDFC3', hue: 175 },
    proximo: { en: 'Going to…', es: 'Ir a + infinitivo', kind: 'form', track: 'proximo', keys: ['foundation'], emoji: '\uD83D\uDC49', hue: 190 },
    preterito: { en: 'Preterite', es: 'Pretérito', kind: 'tense', track: 'preterito', keys: ['foundation'], emoji: '\u23EA', hue: 25 },
    futuro: { en: 'Future', es: 'Futuro', kind: 'tense', track: 'futuro', keys: ['foundation'], emoji: '\uD83D\uDD2E', hue: 270 },
    perfecto: { en: 'Present perfect', es: 'Pretérito perfecto', kind: 'tense', track: 'perfecto', keys: ['past'], emoji: '\uD83D\uDCDC', hue: 340 },
    imperfecto: { en: 'Imperfect', es: 'Imperfecto', kind: 'tense', track: 'imperfecto', keys: ['past'], emoji: '\uD83D\uDD70\uFE0F', hue: 95 },
    condicional: { en: 'Conditional', es: 'Condicional', kind: 'mood', track: 'condicional', keys: ['future'], emoji: '\uD83E\uDD14', hue: 300 },
    imperativo_aff: { en: 'Imperative (do it)', es: 'Imperativo afirmativo', kind: 'mood', track: 'imperativo_aff', keys: ['foundation'], emoji: '\uD83D\uDCE3', hue: 5 },
    imperativo_neg: { en: "Imperative (don't)", es: 'Imperativo negativo', kind: 'mood', track: 'imperativo_neg', keys: ['command'], emoji: '\uD83D\uDEAB', hue: 235 },
    subjuntivo: { en: 'Present subjunctive', es: 'Presente de subjuntivo', kind: 'mood', track: 'subjuntivo', keys: ['command'], emoji: '\uD83D\uDCAD', hue: 320 },
    pluscuamperfecto: { en: 'Past perfect', es: 'Pluscuamperfecto', kind: 'tense', track: 'pluscuamperfecto', keys: ['perfect'], emoji: '\uD83D\uDCDA', hue: 15 },
    futuro_perfecto: { en: 'Future perfect', es: 'Futuro perfecto', kind: 'tense', track: 'futuro_perfecto', keys: ['future', 'perfect'], emoji: '\uD83D\uDE80', hue: 255 },
    condicional_compuesto: { en: 'Conditional perfect', es: 'Condicional compuesto', kind: 'mood', track: 'condicional_compuesto', keys: ['perfect', 'conditional'], emoji: '\uD83C\uDF00', hue: 285 },
  },
  // Keys mark learning milestones. Permanent, never spent, never bought, never given by bosses.
  keys: {
    foundation: { en: 'Foundation Key', es: 'Llave de los cimientos', earnedBy: ['verbs:1', 'verbs:2', 'verbs:3', 'verbs:4', 'pres-reg'], how: { en: 'Finish verb groups 1 to 4 and "Present: regular"', es: 'Completa los grupos 1 a 4 y "Presente: regulares"' } },
    command: { en: 'Command Key', es: 'Llave de las órdenes', earnedBy: ['cmd-tu'], how: { en: 'Finish "Tell a friend"', es: 'Completa "Díselo a un amigo"' } },
    past: { en: 'Past Key', es: 'Llave del pasado', earnedBy: ['pret-reg', 'pret-serir'], how: { en: 'Finish "What happened?" and "ser and ir in the past"', es: 'Completa "¿Qué pasó?" y "ser e ir en el pasado"' } },
    perfect: { en: 'Perfect Key', es: 'Llave del perfecto', earnedBy: ['perf'], how: { en: 'Finish "What have you done?"', es: 'Completa "¿Qué has hecho?"' } },
    future: { en: 'Future Key', es: 'Llave del futuro', earnedBy: ['fut'], how: { en: 'Finish "What will happen?"', es: 'Completa "¿Qué pasará?"' } },
    conditional: { en: 'Conditional Key', es: 'Llave del condicional', earnedBy: ['cond'], how: { en: 'Finish "What would you do?"', es: 'Completa "¿Qué harías?"' } },
  },
};
