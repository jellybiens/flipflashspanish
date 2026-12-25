// Colours: light or dark, and the theme.

import { changeSetting, settings, THEMES } from '../../services/settings.js';
import { setRadio, wireRadioGroup } from '../../shared/dom.js';

const darkQuery = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

function currentScheme() {
  const dark = settings.mode === 'dark' || (settings.mode === 'system' && darkQuery && darkQuery.matches);
  return dark ? 'dark' : 'light';
}

function applyAppearance() {
  const root = document.documentElement;
  root.setAttribute('data-scheme', currentScheme());
  root.setAttribute('data-theme', settings.theme);
  document.querySelectorAll('.theme-swatch').forEach((sw) => sw.setAttribute('data-scheme', currentScheme()));
}
if (darkQuery) {
  const onChange = () => {
    if (settings.mode === 'system') applyAppearance();
  };
  if (darkQuery.addEventListener) darkQuery.addEventListener('change', onChange);
  else if (darkQuery.addListener) darkQuery.addListener(onChange);
}

// The themes are a 2 x 5 grid of radio cards: swatch over name.
function renderThemeGrid() {
  document.getElementById('opt-theme').innerHTML = THEMES.map(
    (th) =>
      `<button type="button" class="option-card theme-card" role="radio" aria-checked="false" tabindex="-1" data-value="${th.key}" title="${th.blurb}">` +
      `<span class="theme-swatch" data-theme="${th.key}" data-scheme="${currentScheme()}" aria-hidden="true">` +
      `<i class="sw-card"></i><i class="sw-good"></i><i class="sw-bad"></i><i class="sw-hl"></i><i class="sw-acc"></i></span>` +
      `<span class="theme-text"><span class="theme-name">${th.name}</span><span class="theme-blurb">${th.blurb}</span></span></button>`,
  ).join('');
}
renderThemeGrid();
applyAppearance();
wireRadioGroup(document.getElementById('opt-mode'), (value) => {
  changeSetting('mode', value);
  applyAppearance();
  setRadio(document.getElementById('opt-mode'), value);
});
wireRadioGroup(document.getElementById('opt-theme'), (value) => {
  changeSetting('theme', value);
  applyAppearance();
  setRadio(document.getElementById('opt-theme'), value);
});
