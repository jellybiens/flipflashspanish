// The wardrobe: the shirt at the top of the map. A man or a woman, and what they wear in the arcade lessons. Whatever is locked can be looked at, as a shadow.

import { changeSetting } from '../../../services/settings.js';
import { escapeHtml, setRadio, wireRadioGroup } from '../../../shared/dom.js';
import { chIcon } from '../../../shared/icons.js';
import { chName, chs } from '../../../shared/language/text.js';
import { CH_OUTFITS, chBody, chHeroSheet, chOutfit, chOutfitOpen, chOutfitsTold } from '../arcade/outfits.js';
import { chFigure, chIdle } from '../arcade/sprites.js';
import { chArcade, chDev, chTipSeen } from '../save.js';
import { chClosePanel, chOpenPanel } from './panel.js';
import { chMapEls } from './state.js';

const button = document.getElementById('ch-map-clothes');
let asPlayer = false; // Developer Mode looks at it as somebody without it
let shown = 'knight'; // which outfit is seen: the one that is worn, or a locked one

const byId = (id) => CH_OUTFITS.find((o) => o.id === id);
const inSheet = (sel) => chMapEls.sheet.querySelector(sel);
// The hero, as in the lessons when there is nothing to do
function stand(place, outfit, body) {
  const f = chFigure(chHeroSheet(outfit, body));
  f.play([], { then: chIdle(f.sheet), still: 0 });
  const feet = document.createElement('i');
  feet.append(f.e);
  place.replaceChildren(feet);
}
export function chShowClothes() {
  button.hidden = !chArcade(); // the hero is only seen in those lessons
  button.innerHTML = chIcon('clothes');
  button.setAttribute('aria-label', chs('wardrobe'));
  button.title = chs('wardrobe');
}
function show(outfit) {
  shown = outfit;
  const o = byId(outfit), open = chOutfitOpen(o, asPlayer);
  setRadio(inSheet('#ch-wear-body'), chBody());
  setRadio(inSheet('#ch-wear-outfit'), outfit);
  chMapEls.sheet.querySelectorAll('.ch-wear-hero').forEach((e) => {
    e.classList.toggle('is-shadow', !open);
    stand(e, outfit, e.closest('[data-value]').dataset.value);
  });
  inSheet('#ch-wear-say').innerHTML = `<b>${escapeHtml(chName(o))}</b>${open ? '' : `<br>${escapeHtml(chs('outfitLocked', o.world))}`}`;
  const look = inSheet('[data-look-news]');
  if (look) look.hidden = open;
}
export function chOpenWardrobe() {
  const body = (id) => `<button type="button" class="option-card" role="radio" data-value="${id}"><span class="ch-wear-hero" aria-hidden="true"></span><span>${escapeHtml(chs(id === 'man' ? 'male' : 'female'))}</span></button>`;
  const outfit = (o) => {
    const open = chOutfitOpen(o, asPlayer), name = open ? chName(o) : `${chName(o)}, ${chs('stLocked')}`;
    return `<button type="button" class="ch-wear-logo${open ? '' : ' is-locked'}" role="radio" data-value="${o.id}" aria-label="${escapeHtml(name)}" title="${escapeHtml(name)}">${chIcon(`outfit-${o.id}`)}${open ? '' : '<i aria-hidden="true">\uD83D\uDD12</i>'}</button>`;
  };
  const dev = chDev() ? `<p class="ch-wear-dev"><button type="button" class="link-button" data-as-player>${escapeHtml(chs(asPlayer ? 'wearAll' : 'wearPlayer'))}</button> <button type="button" class="link-button" data-look-news hidden>${escapeHtml(chs('wearNews'))}</button></p>` : '';
  chOpenPanel(`<h3>${escapeHtml(chs('character'))}</h3><div class="ch-wear-body" id="ch-wear-body" role="radiogroup" aria-label="${escapeHtml(chs('character'))}">${body('man')}${body('woman')}</div>
    <h4 id="ch-wear-head">${escapeHtml(chs('outfit'))}</h4><div class="ch-wear-row" id="ch-wear-outfit" role="radiogroup" aria-labelledby="ch-wear-head">${CH_OUTFITS.map(outfit).join('')}</div>
    <p class="ch-wear-say" id="ch-wear-say" role="status" data-no-i18n></p>${dev}`, null);
  wireRadioGroup(inSheet('#ch-wear-body'), (value) => {
    changeSetting('knight', value);
    show(shown);
  });
  wireRadioGroup(inSheet('#ch-wear-outfit'), (value) => {
    if (chOutfitOpen(byId(value), asPlayer)) changeSetting('outfit', value);
    show(value);
  });
  const worn = byId(chOutfit());
  show(chOutfitOpen(worn, asPlayer) ? worn.id : 'knight');
  inSheet('#ch-wear-body .is-selected').focus({ preventScroll: true });
}
// On the way into a new world: there is something new to wear.
export function chTellOutfit(o) {
  chOpenPanel(`<h3>${escapeHtml(chs('outfitNew'))}</h3><span class="ch-wear-hero is-new" aria-hidden="true"></span><p class="ch-wear-say" data-no-i18n><b>${escapeHtml(chName(o))}</b><br>${escapeHtml(chs('outfitWhere'))}</p>
    <div class="ch-exit"><button type="button" class="primary-button" data-wear="${o.id}">${escapeHtml(chs('outfitWear'))}</button><button type="button" class="secondary-button" data-sheet-close>${escapeHtml(chs('outfitLater'))}</button></div>`, null);
  stand(inSheet('.ch-wear-hero'), o.id, chBody());
  if (!chDev()) chOutfitsTold().forEach(chTipSeen);
}
button.addEventListener('click', () => {
  asPlayer = false;
  chOpenWardrobe();
});
chMapEls.sheet.addEventListener('click', (e) => {
  const wear = e.target.closest('[data-wear]');
  if (wear) {
    changeSetting('outfit', wear.dataset.wear);
    chClosePanel();
  } else if (e.target.closest('[data-as-player]')) {
    asPlayer = !asPlayer;
    chOpenWardrobe();
  } else if (e.target.closest('[data-look-news]')) chTellOutfit(byId(shown));
});
