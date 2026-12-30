// How each kind of step looks and works. draw(step, state, tools) gives the element; state lives as long as the lesson.
//   tools.solve(note)  the question is answered;  tools.miss(note)  a wrong try, with why

import { checkSentence, sentenceAnswers, sentenceTiles, writtenSentence } from '../../core/learn/sentences.js';
import { learnWord } from '../../core/learn/words.js';
import { chShuffle } from '../../core/text.js';
import { escapeHtml } from '../../shared/dom.js';
import { listenButtons, wireListen } from '../../shared/listen.js';
import { chs } from '../../shared/language/text.js';
import { make, rich, speaker } from './parts.js';
import { wordTiles } from './tiles.js';

const PHASES = { guided: 'With a little help', alone: 'On your own', check: 'Short check', practice: '' };
const chip = (step) => (PHASES[step.phase] || step.focus ? `<p class="ln-chip is-${step.phase}">${PHASES[step.phase] || escapeHtml(step.focus)}</p>` : '');
const hintHtml = (step) => (step.hint ? `<details class="ln-hint"><summary>Show a hint</summary><p data-no-i18n>${rich(step.hint)}</p></details>` : '');
const pairs = (rows) => `<ul class="ln-pairs" data-no-i18n>${rows.map(([es, en]) => `<li>${speaker(es)}<span><b lang="es">${escapeHtml(es)}</b><span>${escapeHtml(en)}</span></span></li>`).join('')}</ul>`;

// The buttons of a question: options [{ html, right, why }]. Wrong ones stay crossed out, with why.
function optionList(options, state, tools, lang) {
  const list = make('<div class="ln-options" role="group" aria-label="Answers" data-no-i18n></div>');
  state.order = state.order || chShuffle(options.map((o, i) => i));
  const buttons = state.order.map((i) => {
    const o = options[i], button = make(`<button type="button" class="ln-option" ${lang ? `lang="${lang}"` : ''}>${o.html}</button>`);
    const paint = () => { button.classList.toggle('is-right', state.picked === i); button.classList.toggle('is-wrong', (state.missed || []).includes(i)); button.disabled = state.solved || (state.missed || []).includes(i); };
    button.addEventListener('click', () => {
      if (state.solved) return;
      if (o.right) (state.picked = i), tools.solve(o.why); else (state.missed = [...(state.missed || []), i]), tools.miss(o.why);
      buttons.forEach((b) => b.paint());
    });
    return Object.assign(button, { paint });
  });
  buttons.forEach((b) => b.paint());
  list.append(...buttons);
  return list;
}

export const STEPS = {
  intro: (s) => make(`<section class="ln-step is-intro"><span class="ln-picture" aria-hidden="true">${s.emoji}</span><h2 tabindex="-1" data-no-i18n>${escapeHtml(s.title)}</h2>${s.say ? speaker(s.say) : ''}<p data-no-i18n>${rich(s.text)}</p>${s.list ? `<ul class="ln-list" data-no-i18n>${s.list.map((l) => `<li>${rich(l)}</li>`).join('')}</ul>` : ''}</section>`),

  word(s) {
    const w = learnWord(s.id);
    return make(`<section class="ln-step is-word"><p class="ln-chip">New word</p><div class="ln-word" data-no-i18n><span class="ln-picture" aria-hidden="true">${s.emoji}</span>
      <h2 class="ln-es" lang="es" tabindex="-1">${escapeHtml(w.es)}</h2><p class="ln-en">${escapeHtml(w.en)}</p>
      <div class="ln-says">${speaker(w.es, 'is-big')}${speaker(w.es, 'is-slow')}${s.sounds ? `<span class="ln-sounds">${escapeHtml(s.sounds)}</span>` : ''}</div></div>
      <div class="ln-example" data-no-i18n>${speaker(s.ex[0])}<span><b lang="es">${escapeHtml(s.ex[0])}</b><span>${escapeHtml(s.ex[1])}</span></span></div>${s.note ? `<p class="ln-note" data-no-i18n>${rich(s.note)}</p>` : ''}</section>`);
  },

  note: (s) => make(`<section class="ln-step"><p class="ln-chip">Good to know</p><h2 tabindex="-1" data-no-i18n>${escapeHtml(s.title)}</h2><p data-no-i18n>${rich(s.text)}</p>${pairs(s.rows)}</section>`),

  forms: (s) => make(`<section class="ln-step"><h2 tabindex="-1" data-no-i18n>${escapeHtml(s.title)}</h2><p data-no-i18n>${rich(s.text)}</p><ul class="ln-forms" data-no-i18n>${s.rows.map((r) => (r.shown
    ? `<li class="${r.fresh ? 'is-fresh' : ''}"><span class="ln-who" lang="es">${escapeHtml(r.who)}</span><span class="ln-form" lang="es">${escapeHtml(r.stem)}<em>${escapeHtml(r.end)}</em></span><span class="ln-en">${escapeHtml(r.en)}</span>${speaker(r.stem + r.end)}</li>`
    : `<li class="is-later"><span class="ln-who" lang="es">${escapeHtml(r.who)}</span><span class="ln-form">?</span></li>`)).join('')}</ul></section>`),

  choice(s, state, tools) {
    const step = make(`<section class="ln-step">${chip(s)}${s.emoji ? `<span class="ln-picture" aria-hidden="true">${s.emoji}</span>` : ''}${s.spoken ? '<p class="ln-task">How do you say this in Spanish?</p>' : ''}<h2 class="ln-ask" tabindex="-1" data-no-i18n>${rich(s.ask)}</h2>${s.show ? `<div class="ln-show" data-no-i18n><b lang="es">${escapeHtml(s.show)}</b>${s.show.includes('___') ? '' : speaker(s.show)}</div>` : ''}</section>`);
    step.append(optionList(s.options.map((o, i) => ({ html: s.spoken ? `<b lang="es">${escapeHtml(o)}</b>` : escapeHtml(o), right: i === s.right, why: i === s.right ? s.why : (s.not || {})[o] || 'Not this one. Try again.' })), state, tools));
    if (s.hint) step.append(make(hintHtml(s)));
    return step;
  },

  // two sentences with one difference, and what that difference does
  spot(s, state, tools) {
    const row = ([es, en, word]) => { const [before, after] = es.split(word); return `<li>${speaker(es)}<span><b lang="es">${escapeHtml(before)}<em>${escapeHtml(word)}</em>${escapeHtml(after)}</b><span>${escapeHtml(en)}</span></span></li>`; };
    const step = make(`<section class="ln-step"><p class="ln-chip">Spot the change</p><ul class="ln-pairs is-spot" data-no-i18n>${row(s.a)}${row(s.b)}</ul><h2 class="ln-ask" tabindex="-1" data-no-i18n>${rich(s.ask)}</h2></section>`);
    step.append(optionList(s.options.map((o, i) => ({ html: rich(o), right: i === s.right, why: i === s.right ? s.why : s.not[o] })), state, tools));
    return step;
  },

  build(s, state, tools) {
    const step = make(`<section class="ln-step">${chip(s)}${s.heard ? `<h2 class="ln-task" tabindex="-1" data-no-i18n>${escapeHtml(chs('listenEs'))}</h2><div class="ln-hear" data-no-i18n><div class="ch-hear-row">${listenButtons()}</div><button type="button" class="ch-hear-not">${escapeHtml(chs('cantListen'))}</button></div>` : `<p class="ln-task">Build this sentence in Spanish</p><h2 class="ln-ask" tabindex="-1" data-no-i18n>${escapeHtml(s.en)}</h2>`}<div class="ln-build"></div><div class="ln-actions"><button type="button" class="link-button ln-clear">Clear</button><button type="button" class="link-button ln-answerme" hidden>Show me</button><button type="button" class="primary-button ln-check">Check</button></div></section>`);
    const box = step.querySelector('.ln-build'), check = step.querySelector('.ln-check'), clear = step.querySelector('.ln-clear'), show = step.querySelector('.ln-answerme');
    state.tiles = state.tiles || sentenceTiles(s);
    const paint = () => { check.disabled = !(state.words || []).length || state.solved; clear.disabled = check.disabled; show.hidden = state.solved || (state.tries || 0) < 2; step.querySelector('.ln-actions').hidden = Boolean(state.solved); box.classList.toggle('is-done', Boolean(state.solved)); };
    const tiles = wordTiles(box, state.tiles, state.words || [], (words) => { state.words = words; tools.quiet(); paint(); }, s.heard);
    const solved = (note) => { tools.solve(`<b class="ln-written" lang="es">${escapeHtml(writtenSentence(state.words.join(' '), s))}</b> ${speaker(writtenSentence(state.words.join(' '), s))}${s.heard ? ` <span lang="en">${escapeHtml(s.en)}</span>` : ''}`, note); paint(); };
    check.addEventListener('click', () => {
      const result = checkSentence(s, tiles.words());
      if (result.right) return solved(result.note);
      state.tries = (state.tries || 0) + 1;
      tools.miss(result.note);
      if (result.word) tiles.mark(result.word);
      paint();
    });
    clear.addEventListener('click', () => { tiles.show([]); state.words = []; tools.quiet(); paint(); });
    show.addEventListener('click', () => { state.shown = true; state.words = sentenceAnswers(s)[0]; tiles.show(state.words); solved(s.teach); });
    if (s.hint) step.append(make(hintHtml(s)));
    if (s.heard) {
      const { play } = wireListen(step.querySelector('.ch-hear-row'), { text: () => writtenSentence(s.es, s), failed: tools.read });
      step.querySelector('.ch-hear-not').addEventListener('click', tools.read);
      if (!state.solved) play('fast');
    }
    paint();
    return step;
  },

  scene: (s) => make(`<section class="ln-step"><h2 tabindex="-1" data-no-i18n>${escapeHtml(s.title)}</h2><p>Tap the speaker to hear a line.</p><div class="ln-talk" data-no-i18n>${s.lines.map((l) => bubble(l, s.them, true)).join('')}</div></section>`),

  turn(s, state, tools) {
    const step = make(`<section class="ln-step is-turn">${chip(s)}<h2 class="ln-sr" tabindex="-1">What do you say?</h2><div class="ln-talk" data-no-i18n></div></section>`), talk = step.querySelector('.ln-talk');
    s.before.forEach((turn, i) => {
      if (turn.say) talk.insertAdjacentHTML('beforeend', bubble(['them', ...turn.say], s.them, s.help));
      const chosen = turn.options[tools.chosen(s.n - i)] || turn.options.find((o) => o[2]);
      talk.insertAdjacentHTML('beforeend', bubble(['you', chosen[0], chosen[1]], s.them, s.help));
    });
    if (s.say) talk.insertAdjacentHTML('beforeend', bubble(['them', ...s.say], s.them, s.help));
    if (s.task) step.append(make(`<p class="ln-task" data-no-i18n>${rich(s.task)}</p>`));
    step.append(optionList(s.options.map(([es, en, right, why]) => ({ html: `<b lang="es">${escapeHtml(es)}</b>${s.help ? `<span>${escapeHtml(en)}</span>` : ''}`, right, why: s.help ? why : `*${es}* means “${en}” ${why}` })), state, tools));
    if (!s.help) talk.addEventListener('click', (event) => { const b = event.target.closest('.ln-peek'); if (b) b.replaceWith(make(`<span class="ln-peeked">${escapeHtml(b.dataset.en)}</span>`)); });
    return step;
  },
};

const bubble = ([who, es, en], them, help) =>
  `<div class="ln-bubble is-${who}"><span class="ln-speaker">${who === 'you' ? 'You' : escapeHtml(them)}</span><b lang="es">${escapeHtml(es)}</b>${help ? `<span>${escapeHtml(en)}</span>` : `<button type="button" class="ln-peek" data-en="${escapeHtml(en)}">Show English</button>`}${speaker(es)}</div>`;
