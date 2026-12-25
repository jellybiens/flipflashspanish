// Persons, pronouns and the helper verbs that go with them.

export const CH_PERSONS = ['yo (I)', 't\u00fa (you, informal)', '\u00e9l / ella / usted (he / she / you, formal)', 'nosotros / nosotras (we)', 'vosotros / vosotras (you all, informal)', 'ellos / ellas / ustedes (they / you all, formal)'];
export const CH_IMP_PERSONS = ['t\u00fa (you, informal)', 'usted (you, formal)', 'nosotros / nosotras (let\u2019s)', 'vosotros / vosotras (you all, informal)', 'ustedes (you all, formal)'];
export const chForm = (f) => String(f).replace(/^\*/, '').replace(/-/g, '');
export const CH_IMP_PRONOUNS = [['t\u00fa'], ['usted'], ['nosotros', 'nosotras'], ['vosotros', 'vosotras'], ['ustedes']];
const CH_HABER = ['he', 'has', 'ha', 'hemos', 'habéis', 'han'];
export const CH_AUX = {
  perfecto: CH_HABER,
  pluscuamperfecto: ['había', 'habías', 'había', 'habíamos', 'habíais', 'habían'],
  futuro_perfecto: ['habré', 'habrás', 'habrá', 'habremos', 'habréis', 'habrán'],
  condicional_compuesto: ['habría', 'habrías', 'habría', 'habríamos', 'habríais', 'habrían'],
};
export const CH_REFLEX = ['me', 'te', 'se', 'nos', 'os', 'se'];
export const CH_ESTAR = ['estoy', 'estás', 'está', 'estamos', 'estáis', 'están'];
export const CH_IR = ['voy', 'vas', 'va', 'vamos', 'vais', 'van'];
// ---- Spanish answers by their parts ----
// Spanish verbs show who is acting, so the subject pronoun is optional. Everything else has to
// stay. An answer is described by its parts, never by counting words:
//   lead    words that belong to another clause and must stay ("Ana quiere que")
//   subject the optional subject pronoun (yo, t\u00fa, ella, ustedes...), or '' if there is none
//   verb    all that belongs to the verb and must stay: "no", reflexive and object pronouns
//           (me, te, se, lo...), haber or estar, the participle or gerund, and the verb form
//   after   true if the subject may also follow the verb ("no hables t\u00fa")
// Returns the full answer and the other constructions that are just as right.
export const CH_SUBJECTS = ['yo', 't\u00fa', '\u00e9l', 'ella', 'usted', 'nosotros', 'nosotras', 'vosotros', 'vosotras', 'ellos', 'ellas', 'ustedes'];
// Commands: t\u00fa, usted, nosotros, vosotros, ustedes.
export const CH_IMP_PERSON = [1, 2, 3, 4, 5];
