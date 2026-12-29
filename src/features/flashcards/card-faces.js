// What stands on a card: a word, or the table of a verb.

import { isLatin } from '../../core/region.js';
import { vosCommand, vosPresent } from '../../core/voseo.js';
import { escapeHtml } from '../../shared/dom.js';
import { PERSON_OF } from './deck.js';
import { state } from './state.js';

const COLOR_CYCLE = ['red', 'green', 'blue', 'purple'];
// CSS variables, so the card titles follow the chosen theme.
const ACCENT_COLORS = {
  red: 'var(--accent-red)',
  green: 'var(--accent-green)',
  blue: 'var(--accent-blue)',
  purple: 'var(--accent-purple)',
};

// Colour cycling is derived from a card's position in the deck rather than
// a running counter, so the "next" card can be pre-rendered with its final
// colour already correct.
export function colorForIndex(index) {
  return ACCENT_COLORS[COLOR_CYCLE[index % COLOR_CYCLE.length]];
}

// Reusable irregular-entry marker: a leading "*" flags a value as
// irregular. Works for any vocabulary type's field values.
function parseIrregular(raw) {
  const trimmed = String(raw).trim();
  const irregular = trimmed.startsWith('*');
  return {
    text: irregular ? trimmed.slice(1).trim() : trimmed,
    irregular,
  };
}

function irregularSpan(raw, extraClass = '') {
  const { text, irregular } = parseIrregular(raw);
  const className = [irregular ? 'irregular' : '', extraClass]
    .filter(Boolean)
    .join(' ');
  const srNote = irregular
    ? '<span class="sr-only"> (irregular)</span>'
    : '';
  return `<span class="${className}">${escapeHtml(text)}</span>${srNote}`;
}

// Adjectives and nouns render identically: just the direct translation.
export function renderEnglishSide(card) {
  const word =
    card.type === 'verb' ? card.english.toUpperCase() : card.english;
  return (
    (card.sourceLabel ? `<p class="card-source">${escapeHtml(card.sourceLabel)}</p>` : '') +
    `<p class="card-word">${escapeHtml(word)}</p>` +
    (card.exampleEn ? `<p class="card-example">${escapeHtml(card.exampleEn)}</p>` : '')
  );
}

export function renderSpanishSide(card) {
  if (card.type === 'verb') {
    if (card.mode === 'all') return renderVerbTable(card);
    if (card.mode === 'imperativo') return renderImperativeTable(card);
    if (card.mode === 'presente') return renderPresenteTable(card);
    return renderTenseTable(card);
  }
  // Grammar cards: the example sentence with the taught word highlighted.
  const example = card.exampleEs
    ? `<p class="card-example">${escapeHtml(card.exampleEs).replace(/\*(.+?)\*/g, '<mark class="ex-hl">$1</mark>')}</p>`
    : '';
  return `<p class="card-word">${escapeHtml(card.spanish)}</p>${example}`;
}

function verbCell(pronoun, value, tenseClass = '') {
  return `${escapeHtml(pronoun)} ${irregularSpan(value, tenseClass)}`;
}

// One conjugated cell for the pronoun chosen with the toggle buttons,
// e.g. "ella tuv-o". Forms come straight from verbTenses, which already
// carries any irregular "*" marker and the reflexive me / te / se.
function tenseCell(card, tense, tenseClass) {
  const person = PERSON_OF[state.pronoun];
  return verbCell(state.pronoun, card.tenses[tense][person], tenseClass);
}

// The third row pairs a singular with a plural pronoun. Choosing él,
// ella or usted (or their plurals) sets both columns. yo / tú / nosotros
// have no pair, so the row simply keeps whichever pair it was showing.
export const THIRD_ROW_PRONOUNS = {
  'él': ['él', 'ellos'],
  ella: ['ella', 'ellas'],
  usted: ['usted', 'ustedes'],
  ellos: ['él', 'ellos'],
  ellas: ['ella', 'ellas'],
  ustedes: ['usted', 'ustedes'],
};

// Imperativo persons, in the order the data lists them.
const IMPERATIVE_PERSON_OF = {
  'tú': 0,
  vos: 0,
  'él': 1,
  ella: 1,
  usted: 1,
  nosotros: 2,
  vosotros: 3,
  ellos: 4,
  ellas: 4,
  ustedes: 4,
};

// The Imperativo row of the full table. It carries no pronoun: each cell is
// an exclamation - capitalised and wrapped in ¡ ! - for the pronoun chosen
// with the buttons (yo has no imperative, so it shows the tú forms).
// Verbs with no imperative show dashes.
function capitaliseForm(raw) {
  return String(raw).replace(/^(\*?)(\S)/, (m, star, first) => star + first.toUpperCase());
}

// A tiny title over a cell, naming its tense.
const tag = (name) => `<span class="tense-tag">${name}</span>`;

function imperativeRow(card) {
  const data = card.tenses.imperativo;
  if (!data)
    return `<tr><td>${tag('Imperativo')}<span class="tense-none">&mdash;</span></td><td>${tag('Imperativo negativo')}<span class="tense-none">&mdash;</span></td></tr>`;
  const i = IMPERATIVE_PERSON_OF[state.imperativePronoun], yes = state.imperativePronoun === 'vos' ? vosCommand(card.spanish) : data.afirmativo[i];
  return (
    `<tr><td>${tag('Imperativo')}&iexcl;${irregularSpan(capitaliseForm(yes), 'tense-imperativo')}!</td>` +
    `<td>${tag('Imperativo negativo')}&iexcl;No ${irregularSpan(data.negativo[i], 'tense-imperativo')}!</td></tr>`
  );
}

function renderVerbTable(card) {
  const c = card.conjugations;
  const [singular, plural] = state.thirdPair;
  const row = (left, right) => `<tr><td>${left}</td><td>${right}</td></tr>`;
  const rows = [
    row(verbCell('yo', c.yo), verbCell('nosotros', c.nosotros)),
    row(verbCell('tú', c.tu), isLatin() ? verbCell('vos', vosPresent(card.spanish)) : verbCell('vosotros', c.vosotros)),
    row(verbCell(singular, c.singular3), verbCell(plural, c.plural3)),
    // Past participle on the left with the other past tenses, the
    // "estar + gerund" on the right. The heavier rule sits above this row.
    row(
      tag('Perfecto') + verbCell('haber', c.pastParticiple, 'tense-antepresente'),
      tag('Progresivo') + verbCell('estar', c.gerund, 'tense-progresivo'),
    ),
    // The pronoun-driven rows use the pronoun picked with the buttons.
    row(
      tag('Pretérito') + tenseCell(card, 'preterito', 'tense-preterito'),
      tag('Futuro') + tenseCell(card, 'futuro', 'tense-futuro'),
    ),
    row(
      tag('Imperfecto') + tenseCell(card, 'imperfecto', 'tense-imperfecto'),
      tag('Condicional') + tenseCell(card, 'condicional', 'tense-condicional'),
    ),
  ].join('') + imperativeRow(card);
  // The header names the verb in Spanish - the table below it is entirely
  // Spanish conjugations, so the header stays in Spanish too.
  return `<table class="verb-table"><thead><tr><th colspan="2">${escapeHtml(card.spanish)}</th></tr></thead><tbody>${rows}</tbody></table>`;
}

// Imperativo on its own: pronoun | afirmativo | negativo for tú, él /
// ella / usted (random), nosotros, vosotros and ellos / ellas / ustedes
// (random). There are no column headers; the "no" makes the negative
// column obvious.
function renderImperativeTable(card) {
  const data = card.tenses.imperativo;
  const cls = 'tense-imperativo';
  const plainForm = (raw) =>
    SHOW_STEM_HYPHEN_IN_TENSE_TABLES ? raw : String(raw).replace('-', '');
  const people = [
    ['tú', 0],
    ...(isLatin() ? [['vos', 0]] : []),
    [card.pronounSingular, 1],
    ['nosotros', 2],
    ['vosotros', 3],
    [card.pronounPlural, 4],
  ].filter(([, i]) => i !== 3 || !isLatin());
  const rows = people
    .map(
      ([pronoun, i]) =>
        `<tr><td>${escapeHtml(pronoun)}</td>` +
        `<td>${irregularSpan(plainForm(pronoun === 'vos' ? vosCommand(card.spanish) : data.afirmativo[i]), cls)}</td>` +
        `<td>no ${irregularSpan(plainForm(data.negativo[i]), cls)}</td></tr>`,
    )
    .join('');
  return `<table class="verb-table is-single is-imperative"><colgroup><col class="col-pronoun"><col><col></colgroup><thead><tr><th colspan="3">${escapeHtml(card.spanish)}</th></tr></thead><tbody>${rows}</tbody></table>`;
}

// The single-tense table: the same three-row layout as the top of the
// full table, but every cell is a conjugation of the chosen tense. The
// third row uses the card's random él/ella/usted and ellos/ellas/ustedes.
const SHOW_STEM_HYPHEN_IN_TENSE_TABLES = false;
const TENSE_CLASS = {
  preterito: 'tense-preterito',
  futuro: 'tense-futuro',
  imperfecto: 'tense-imperfecto',
  condicional: 'tense-condicional',
  imperativo: 'tense-imperativo',
};

// Presente on its own: the present-tense forms from the top of the full
// table, with él / ella / usted and ellos / ellas / ustedes each on a row
// of their own instead of sharing one.
function renderPresenteTable(card) {
  const c = card.conjugations;
  const row = (l, lv, r, rv) =>
    `<tr><td>${verbCell(l, lv)}</td><td>${r ? verbCell(r, rv) : ''}</td></tr>`;
  const rows = [
    row('yo', c.yo, 'nosotros', c.nosotros),
    row('tú', c.tu, ...(isLatin() ? ['vos', vosPresent(card.spanish)] : ['vosotros', c.vosotros])),
    row('él', c.singular3, 'ellos', c.plural3),
    row('ella', c.singular3, 'ellas', c.plural3),
    row('usted', c.singular3, 'ustedes', c.plural3),
  ].join('');
  return `<table class="verb-table is-single is-presente"><thead><tr><th colspan="2">${escapeHtml(card.spanish)}</th></tr></thead><tbody>${rows}</tbody></table>`;
}

function renderTenseTable(card) {
  const forms = card.tenses[card.mode];
  const cls = TENSE_CLASS[card.mode];
  const cell = (pronoun, person) => {
    const raw = SHOW_STEM_HYPHEN_IN_TENSE_TABLES
      ? forms[person]
      : String(forms[person]).replace('-', '');
    return verbCell(pronoun, raw, cls);
  };
  const row = (l, lp, r, rp) =>
    `<tr><td>${cell(l, lp)}</td><td>${r ? cell(r, rp) : ''}</td></tr>`;
  const rows = [
    row('yo', 0, 'nosotros', 3),
    row('tú', 1, ...(isLatin() ? ['vos', 1] : ['vosotros', 4])),
    row(card.pronounSingular, 2, card.pronounPlural, 5),
  ].join('');
  return `<table class="verb-table is-single"><thead><tr><th colspan="2">${escapeHtml(card.spanish)}</th></tr></thead><tbody>${rows}</tbody></table>`;
}
