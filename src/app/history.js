// The phone's back button and back gesture.

import { chInFight, chLeaveFight } from '../features/adventure/lessons/boss-fight.js';
import { chExit } from '../features/adventure/lessons/play.js';
import { chClosePanel } from '../features/adventure/map/panel.js';
import { chAskExit } from '../features/adventure/map/panels.js';
import { chOpenMap } from '../features/adventure/map/screen.js';
import { chMapEls } from '../features/adventure/map/state.js';
import { returnToLastMenu } from '../features/flashcards/session.js';
import { state } from '../features/flashcards/state.js';
import { learnBack, learnDepth } from '../features/learn/pages.js';
import { ap, hidePreview } from '../features/settings/verbs/preview.js';
import { el } from '../shared/dom.js';
import { showSetupStep, whenMoved } from '../shared/navigation.js';

// ---- Phone back button / back gesture -----------------------------------
// The browser history mirrors how deep in the app you are (0 = home,
// 1 = Flashcards menu / Adventure map / Learn / Options, 2 = a menu, a map panel or a lesson, 3 = customise verbs /
// cards / results, 4 = a verb preview; Learn: one more for every page on top of its menu),
// so the Android back button and the iPhone edge swipe step back one screen
// instead of leaving. At the main menu they leave the app as usual.
var navReady = false;
var histDepth = 0;
var histIgnore = 0;

// One step back from wherever the menus are: from the first menu of a mode, or Options, to the main menu; from the
// menus of Flashcards to its first one.
function onSetupBack() {
  // Customise verbs goes back to whichever menu opened it (Options, or
  // the verbs menu's Customise card).
  if (!el.stepCustomise.hidden) showSetupStep(state.customiseFrom || el.stepOptions);
  // Adventure: map -> "are you sure?" -> main menu. The shop returns to the map.
  else if (!el.stepChMap.hidden) chAskExit();
  else if (!el.stepChShop.hidden) chOpenMap();
  else if (!el.stepLearnPage.hidden) learnBack();
  else if (!el.stepCategory.hidden || !el.stepLearn.hidden || !el.stepOptions.hidden)
    showSetupStep(el.stepHome);
  else showSetupStep(el.stepCategory);
}
el.setupBackButton.addEventListener('click', onSetupBack);
document.getElementById('ch-map-back').addEventListener('click', () => onSetupBack());

function viewDepth() {
  if (chInFight()) return 2;
  if (!el.challengeScreen.hidden || !el.stepChShop.hidden) return 2;
  if (!el.stepChMap.hidden) return chMapEls.sheet.hidden ? 1 : 2;
  if (!el.completeScreen.hidden || !el.sessionScreen.hidden) return 3;
  if (!el.stepHome.hidden) return 0;
  if (!el.stepLearnPage.hidden) return 1 + learnDepth();
  if (!el.stepCategory.hidden || !el.stepLearn.hidden || !el.stepOptions.hidden) return 1;
  if (!el.stepCustomise.hidden) return (state.customiseFrom === el.stepVerbs ? 3 : 2) + (ap.root.hidden ? 0 : 1);
  return 2;
}
function syncHistory() {
  if (!navReady || histIgnore > 0) return;
  const target = viewDepth();
  while (histDepth < target) history.pushState({ d: ++histDepth }, '');
  if (histDepth > target) {
    const steps = histDepth - target;
    histDepth = target;
    histIgnore++;
    history.go(-steps);
  }
}

whenMoved(syncHistory);
function appBack() {
  if (chInFight()) return chLeaveFight();
  if (!el.challengeScreen.hidden) return chExit();
  if (!el.stepChMap.hidden && !chMapEls.sheet.hidden) return chClosePanel();
  if (!el.completeScreen.hidden || !el.sessionScreen.hidden) returnToLastMenu();
  else if (!el.stepCustomise.hidden && !ap.root.hidden) hidePreview();
  else if (el.stepHome.hidden) onSetupBack();
}
window.addEventListener('popstate', (event) => {
  if (histIgnore > 0) {
    histIgnore--;
    syncHistory();
    return;
  }
  histDepth = (event.state && event.state.d) || 0;
  if (viewDepth() > histDepth) appBack();
  syncHistory();
});
new MutationObserver(syncHistory).observe(ap.root, { attributes: true, attributeFilter: ['hidden'] });
if (window.history && history.replaceState) {
  const startDepth = (history.state && history.state.d) || 0;
  if (startDepth > 0) {
    // Reloaded deep in the history: step back to the first entry.
    histIgnore++;
    history.go(-startDepth);
  }
  history.replaceState({ d: 0 }, '');
  navReady = true;
}
