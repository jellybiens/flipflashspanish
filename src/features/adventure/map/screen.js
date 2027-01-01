// The map as a screen: drawing it, opening it, and what its buttons do.

import { Haptics } from '../../../services/haptics.js';
import { Sounds } from '../../../services/sounds.js';
import { chReduced, el, escapeHtml } from '../../../shared/dom.js';
import { chs } from '../../../shared/language/text.js';
import { showSetupStep } from '../../../shared/navigation.js';
import { chIcon } from '../../../shared/icons.js';
import { chOpenLearn, chWelcome, chWelcomeId } from '../learn-offer.js';
import { chBossFight, chHasFight } from '../lessons/boss-fight.js';
import { chStart, chWhenLeft } from '../lessons/play.js';
import { chBossById, chBosses, chBossesAvailable, chBossTitle, chWorldInfo, chWorldReached } from '../rules/bosses.js';
import {
  chCurriculum, chLeft, chLesson, chLessonProgress, chLessonStatus, chWorlds,
} from '../rules/lessons.js';
import { chOpenBoss, chOpenEndless, chOpenLesson } from '../rules/sessions.js';
import { chOpenChest } from '../rules/treasure.js';
import { chCoins } from '../rules/wallet.js';
import { chNewOutfit } from '../arcade/outfits.js';
import { chArcade, chData, chGreeted, chTipSeen } from '../save.js';
import { chAtlas, chGeo, chProps } from './atlas.js';
import { chApplyView, chGoTo, chRecentre } from './camera.js';
import { chClouds, chLiftMist } from './clouds.js';
import { chDrawLand, chLoadArt, chMistOver } from './land.js';
import { chWhenWhole } from './loading.js';
import { chHereFlag } from './marks.js';
import { chClosePanel, chLeaveMap, chOpenPanel, chPanelSpot } from './panel.js';
import { chBoardPanel, chBossPanel, chChestPanel, chJourneyPanel, chLessonPanel, chTravel } from './panels.js';
import { chPaintRegion, chPlaceEndless } from './places.js';
import { chShowClothes, chTellOutfit } from './wardrobe.js';
import { chLife } from './sprites.js';
import { chDiscovered, chMapEls, chMapView, chRect, chWorld } from './state.js';
import { chArtOf } from './world-pictures.js';

// Works out the state of everything once, then draws the land; regions fill in as they are seen.
function renderChMap() {
  const A = chAtlas();
  const { order, lessons } = chCurriculum();
  const S = { st: {}, bosses: {}, info: {}, ...chDiscovered() };
  order.forEach((id) => (S.st[id] = chLessonStatus(id)));
  chBosses().forEach((b) => (S.bosses[b.id] = b));
  chWorlds().forEach((w) => (S.info[w.id] = chWorldInfo(w)));
  // where to go next: an open lesson, or else the boss that is waiting
  // the first world that isn't won yet; lessons left behind in a finished world are extra practice
  const ahead = order.filter((id) => !lessons[id].optional && S.st[id].state === 'available' && !S.st[id].bypassed && !S.info[lessons[id].world].complete);
  // the furthest of them; of two as far, the one after the lesson played last. Never back to a road that was left aside.
  const on = ahead.filter((id) => !chLeft(id)), far = (id) => lessons[id].step + (lessons[id].after.includes(chData.last) ? 0.5 : 0);
  S.next = on.filter((id) => lessons[id].world === lessons[on[0]].world).reduce((a, id) => (a && far(a) >= far(id) ? a : id), null);
  const waiting = Object.values(S.bosses).find((b) => b.kind === 'final' && b.appears && !b.defeated);
  const lastOpen = chWorlds().filter((w) => S.info[w.id].unlocked).pop();
  chWorld.currentId = S.next || (waiting ? waiting.id : `wb3:${lastOpen.id}`);
  S.nextBoss = S.next ? null : waiting ? waiting.id : null;
  chWorld.state = S;
  chWorld.spots = Object.assign({}, A.at);
  chWorld.current = A.at[chWorld.currentId];
  A.regions.forEach((R) => R.exit && (chWorld.spots['to:' + A.regions[R.i + 1].id] = R.exit));
  chPlaceEndless(S);
  S.mist = S.open < A.regions.length - 1 ? A.regions[S.open].y0 : null; // the gateway the mist hangs behind
  const top = S.mist === null ? A.top + 200 : S.mist - chMistOver(A.regions[S.shown]).full - 150;
  const painted = chArtOf(A.regions[0]); // a painted first world reaches further down than its first lesson
  chWorld.bounds = { x0: A.x0 - 300, x1: A.x1 + 300, y0: top, y1: painted ? painted.foot[0] - 300 : 40 };
  chDrawLand();
  chMapEls.world.innerHTML =
    // from the top of the map down, so nearer things stand in front
    A.regions.slice(0, S.shown + 1).reverse().map((R) => `<g data-region="${R.id}"></g>`).join('');
  chClouds.set(S);
  const names = [{ x: chWorld.current.x, y: chWorld.current.y, svg: `<g class="ch-here-top">${chHereFlag(-6)}</g>` }];
  chMapEls.names.innerHTML = names.map((n) => n.svg).join('');
  chWorld.names = names.map((n, i) => ({ x: n.x, y: n.y, el: chMapEls.names.children[i] }));
  chWorld.grow = undefined;
  chWorld.drawn = {};
  chWorld.here = null;
  chWorld.far = chWorld.tiny = undefined;
  chClosePanel(true);
  const encN = chBossesAvailable().filter((b) => !b.defeated).length;
  const set = (id, text, label) => {
    const b = document.getElementById(id);
    if (text !== null) b.innerHTML = text;
    b.setAttribute('aria-label', label);
    b.title = label;
  };
  set('ch-map-enc', `${chIcon('skip')} ${encN}`, `${chs('encounters')} (${encN})`);
  set('ch-map-shop', `${chIcon('coin')} ${chCoins()}`, chs('shopProfile'));
  chShowClothes();
  set('ch-zoom-in', null, chs('zoomIn'));
  set('ch-zoom-out', null, chs('zoomOut'));
  set('ch-zoom-me', null, chs('toActive'));
  set('ch-map-back', chIcon('back'), chs('exitLeave'));
  chMapEls.title.title = chs('journey');
}
// The regions further off are put in place while nothing else is happening, so zooming out meets them ready.
function chPaintRest() {
  const state = chWorld.state;
  const next = () => {
    const R = chWorld.state === state && !chMapEls.step.hidden && chAtlas().regions.find((x) => x.i <= state.shown && !chWorld.drawn[x.id]);
    if (!R) return;
    chPaintRegion(R);
    setTimeout(next, 60);
  };
  setTimeout(next, 700);
}
function chGreet() {
  if (!chData.greet || el.stepChMap.hidden || !chMapEls.sheet.hidden) return;
  chGreeted();
  chOpenPanel(`<h3>${escapeHtml(chs('greetTitle'))}</h3><p class="ch-panel-obj">${escapeHtml(chs('greetKept', chCoins()))}</p><p class="ch-note">${escapeHtml(chs('greetNew'))}</p><button type="button" class="primary-button ch-go" data-sheet-close>${escapeHtml(chs('gotIt'))}</button>`, null);
}
// The first time in a new world (the first one has its own beginning): what there is to wear now; the next time, what Learn has about it. The map stays usable.
function chWelcomeIn() {
  const w = chWorldReached();
  if (w.n === 1 || el.stepChMap.hidden || !chMapEls.sheet.hidden) return;
  const outfit = chArcade() && chNewOutfit(); // as long as those lessons are only in Developer Mode nobody hears of it
  if (outfit) return chTellOutfit(outfit);
  const html = chWelcome(w.id, !w.route.some((id) => chLessonProgress(chLesson(id)).sessions));
  if (!html) return;
  chTipSeen(chWelcomeId(w.id));
  chOpenPanel(html, null);
}
// from: the lesson or boss the learner comes back from; the camera glides on to what is next.
// keep: stay exactly where the camera was (coming back from the shop).
// The camera belongs to the learner. The first time the map opens it shows where to go on; after that it stays
// where it was left, whatever has been finished or opened meanwhile. The button with the target, "Go there" and
// the like are the only things that move it, and a new world that opens.
export function chOpenMap(from) {
  const stay = chWorld.placed;
  renderChMap();
  showSetupStep(el.stepChMap);
  chMapEls.scene.classList.remove('is-arriving');
  const v = chMapView, r = chRect(), opened = chLiftMist([-v.x / v.k, -v.y / v.k, (r.width - v.x) / v.k, (r.height - v.y) / v.k]);
  chPaintRest();
  chWorld.placed = true;
  if (stay) chApplyView();
  else chRecentre({ instant: true });
  chWhenWhole(() => {
    if (!stay && !chReduced()) chMapEls.scene.classList.add('is-arriving');
    if (chData.greet && !from) setTimeout(chGreet, chReduced() ? 0 : 700);
    else setTimeout(chWelcomeIn, !stay || !opened || chReduced() ? 700 : 3600);
  });
  if (!stay || !opened) return;
  // up to the new world, between the clouds that part; but not if the learner has moved the map meanwhile
  const at = `${v.x} ${v.y} ${v.k}`;
  setTimeout(() => { if (`${v.x} ${v.y} ${v.k}` === at && !chMapEls.step.hidden) chGoTo(chWorld.current, { ms: 2600 }); }, chReduced() ? 0 : 700);
}

chWhenLeft(chOpenMap);
// While the main menu is open and nothing else happens, the map is worked out piece by piece, so that
// Adventure opens without a wait.
export function chWarmUp() {
  const shown = () => chAtlas().regions.slice(0, chDiscovered().shown + 1);
  const jobs = [chLoadArt, () => chAtlas(), ...chCurriculum().order.map((id) => () => chLessonProgress(chLesson(id))), () => chLife.set(chAtlas().regions.slice(0, chDiscovered().open + 1)), () => jobs.unshift(...shown().flatMap((R) => [() => chGeo(R), () => chArtOf(R) || chProps(R)]))];
  const idle = window.requestIdleCallback || ((f) => setTimeout(() => f({ timeRemaining: () => 4 }), 60));
  const next = (d) => {
    while (jobs.length) {
      jobs.shift()();
      if (d.timeRemaining() < 3) return void idle(next);
    }
  };
  setTimeout(() => idle(next), 500);
}
function chLeaveAdventure() {
  showSetupStep(el.stepHome);
}
chMapEls.sheet.addEventListener('click', (e) => {
  const hit = (sel) => e.target.closest(sel);
  let b;
  if (hit('[data-sheet-close]')) return chClosePanel();
  if (hit('[data-leave]')) {
    chClosePanel(true);
    return chLeaveAdventure();
  }
  if ((b = hit('[data-learn]'))) {
    const lesson = chPanelSpot && chPanelSpot.type === 'lesson' && chPanelSpot.id;
    chLeaveMap();
    return chOpenLearn(b.dataset.learn, () => {
      chOpenMap();
      if (lesson) chOpenPanel(chLessonPanel(lesson), chWorld.spots[lesson], chMapEls.world.querySelector(`[data-node="${lesson}"]`));
    });
  }
  if ((b = hit('[data-start-lesson]'))) {
    const meta = chOpenLesson(b.dataset.startLesson);
    if (meta) (chLeaveMap(), chStart(meta));
  } else if ((b = hit('[data-start-endless]'))) {
    const meta = chOpenEndless(b.dataset.startEndless);
    if (meta) (chLeaveMap(), chStart(meta));
  } else if ((b = hit('[data-start-boss]'))) {
    const boss = chBossById(b.dataset.startBoss);
    if (boss && boss.appears && chHasFight(boss)) (chClosePanel(), chBossFight(boss, chBossTitle(boss), ({ won, shown }) => {
      if (!shown) return (chLeaveMap(), chStart(chOpenBoss(boss)));
      if (won) chOpenMap(boss.id);
      chMapEls.world.querySelector(`[data-boss="${boss.id}"]`)?.focus({ preventScroll: true });
    }));
    else if (boss && boss.appears) (chLeaveMap(), chStart(chOpenBoss(boss)));
  } else if ((b = hit('[data-open-boss]'))) chOpenPanel(chBossPanel(chBossById(b.dataset.openBoss)), chWorld.spots[b.dataset.openBoss] || null, chMapEls.world.querySelector(`[data-boss="${b.dataset.openBoss}"]`));
  else if ((b = hit('[data-open-chest]'))) {
    const c = chOpenChest(b.dataset.openChest);
    if (!c) return;
    Haptics.celebrate();
    Sounds.treasure();
    const view = Object.assign({}, chMapView), spot = chPanelSpot;
    renderChMap();
    Object.assign(chMapView, view);
    chApplyView();
    chOpenPanel(chChestPanel(c.id, true), spot);
  } else if ((b = hit('[data-travel]'))) chTravel(b.dataset.travel);
});
document.getElementById('ch-map-enc').addEventListener('click', () => chOpenPanel(chBoardPanel(), null));
chMapEls.title.addEventListener('click', () => chOpenPanel(chJourneyPanel(), null));
