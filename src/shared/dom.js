// Pieces of the page that several features use, and small helpers for them.

export const el = {
  setupScreen: document.getElementById('setup-screen'),
  sessionScreen: document.getElementById('session-screen'),
  completeScreen: document.getElementById('complete-screen'),
  challengeScreen: document.getElementById('challenge-screen'),
  stepHome: document.getElementById('step-home'),
  stepChMap: document.getElementById('step-ch-map'),
  stepChShop: document.getElementById('step-ch-shop'),
  stepLearn: document.getElementById('step-learn'),
  stepLearnPage: document.getElementById('step-learn-page'),
  stepCategory: document.getElementById('step-category'),
  stepVocab: document.getElementById('step-vocab'),
  categoryGrid: document.getElementById('vv-categories'),
  selectAllButton: document.getElementById('select-all-button'),
  vocabImprove: document.getElementById('vv-improve'),
  vocabKnown: document.getElementById('vv-known'),
  vocabGoButton: document.getElementById('vocab-go-button'),
  languageGoButton: document.getElementById('language-go-button'),
  stepVerbs: document.getElementById('step-verbs'),
  stepOptions: document.getElementById('step-options'),
  stepCustomise: document.getElementById('step-customise'),
  goButton: document.getElementById('go-button'),
  improveCard: document.getElementById('improve-card'),
  knownCard: document.getElementById('known-card'),
  stepLanguage: document.getElementById('step-language'),
  progress: document.getElementById('progress'),
  completeCount: document.getElementById('complete-count'),
  restartButton: document.getElementById('restart-button'),
  replayButton: document.getElementById('replay-button'),
  stackCard: document.getElementById('stack-card'),
  setupBackButton: document.getElementById('setup-back-button'),
  sessionBackButton: document.getElementById('session-back-button'),
  pronounGroup: document.getElementById('pronoun-group'),
  pronounButtons: document.querySelectorAll('#pronoun-group .segmented-btn'),
  confidenceBar: document.getElementById('confidence-bar'),
  barRed: document.getElementById('bar-red'),
  barGreen: document.getElementById('bar-green'),
  confidenceCaption: document.getElementById('confidence-caption'),
  practiceSection: document.getElementById('practice-section'),
  practiceScroll: document.getElementById('practice-scroll'),
  practiceBody: document.getElementById('practice-body'),
  practiceEmpty: document.getElementById('practice-empty'),
};

export function escapeHtml(value) {
  return String(value).replace(
    /[&<>"']/g,
    (ch) =>
      ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
      })[ch],
  );
}

export function selectOption(button, groupSelector) {
  document.querySelectorAll(groupSelector).forEach((btn) => {
    btn.classList.remove('is-selected');
    btn.setAttribute('aria-pressed', 'false');
  });
  button.classList.add('is-selected');
  button.setAttribute('aria-pressed', 'true');
}

// ---- Verbs menu ----------------------------------------------------------
// Three radio-style groups (tense, which words, show first) that only
// record a choice, plus a "Let's go" button that starts the session.

// Selects one card of a radio group: exactly one is ever selected.
export function setRadio(groupEl, value) {
  groupEl.querySelectorAll('[role="radio"]').forEach((radio) => {
    const on = radio.dataset.value === value;
    radio.classList.toggle('is-selected', on);
    radio.setAttribute('aria-checked', String(on));
    radio.tabIndex = on ? 0 : -1; // roving tabindex: Tab lands on the chosen card
  });
}

// Click and arrow-key behaviour shared by the three groups. Space / Enter
// work through the native button click.
export function wireRadioGroup(groupEl, onChange) {
  const choose = (radio, focus) => {
    if (radio.disabled) return;
    onChange(radio.dataset.value);
    if (focus) radio.focus();
  };
  groupEl.addEventListener('click', (event) => {
    const radio = event.target.closest('[role="radio"]');
    if (radio) choose(radio, false);
  });
  groupEl.addEventListener('keydown', (event) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.code];
    if (!step) return;
    const radios = Array.from(groupEl.querySelectorAll('[role="radio"]')).filter(
      (radio) => !radio.disabled,
    );
    const at = radios.indexOf(document.activeElement);
    if (at < 0) return;
    event.preventDefault();
    choose(radios[(at + step + radios.length) % radios.length], true);
  });
}
export const chReduced = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
