// The main menu, and the buttons that lead from one feature to another.

import { chSetDev } from '../features/adventure/developer-mode.js';
import { chOpenMap } from '../features/adventure/map/screen.js';
import { chDev, chWasDev } from '../features/adventure/save.js';
import { choose } from '../features/flashcards/state.js';
import { changeSetting } from '../services/settings.js';
import { el, wireRadioGroup } from '../shared/dom.js';
import { applyUiLanguage } from '../shared/language/interface.js';
import { showSetupStep } from '../shared/navigation.js';

document.querySelectorAll('#step-home .mode-card').forEach((btn) =>
  btn.addEventListener('click', () => {
    const mode = btn.dataset.mode;
    if (mode === 'challenge') return chOpenMap(); // Adventure is one journey, so it opens on the map
    showSetupStep(mode === 'learn' ? el.stepLearn : el.stepCategory);
  }),
);

// ---- Wiring ----
document.getElementById('options-button').addEventListener('click', () => showSetupStep(el.stepOptions));
document.getElementById('open-customise').addEventListener('click', () => {
  choose({ customiseFrom: el.stepOptions });
  showSetupStep(el.stepCustomise);
});
document.getElementById('verbs-customise-button').addEventListener('click', () => {
  choose({ customiseFrom: el.stepVerbs });
  showSetupStep(el.stepCustomise);
});
document.querySelectorAll('#vm-tense [role="radio"]').forEach((radio) => {
  if (!radio.dataset.label) radio.dataset.label = radio.textContent.trim();
});
wireRadioGroup(document.getElementById('opt-lang'), (value) => {
  changeSetting('lang', value);
  applyUiLanguage();
});
document.getElementById('dev-switch').addEventListener('click', () => chSetDev(!chDev()));
if (chWasDev()) chSetDev(true);
applyUiLanguage();
