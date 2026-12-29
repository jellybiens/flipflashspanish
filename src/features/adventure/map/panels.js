// What the panels say: a lesson, a boss, a chest, a key, a gateway, the journey.

import { CH_PROG } from '../../../data/tense-progression.js';
import { settings } from '../../../services/settings.js';
import { escapeHtml } from '../../../shared/dom.js';
import { chName, chs } from '../../../shared/language/text.js';
import { CH_ECON } from '../curriculum/economy.js';
import { chIcon } from '../../../shared/icons.js';
import { chClock } from '../lessons/state.js';
import { chQuestionCount } from '../questions/session.js';
import { chBossById, chBossesAvailable, chBossIcon, chBossTitle, chWorldInfo } from '../rules/bosses.js';
import { chEndlessById } from '../rules/endless.js';
import { chIsMastery, chKeyEarned, chLesson, chLessonStatus, chNeedText, chTeaches, chWorlds } from '../rules/lessons.js';
import { chCutState } from '../rules/shortcuts.js';
import { chChest } from '../rules/treasure.js';
import { chCoins } from '../rules/wallet.js';
import { chAtlas, chRegion } from './atlas.js';
import { chGoTo } from './camera.js';
import { chClosePanel, chOpenPanel, chSpotOf } from './panel.js';
import { chGatewayOpen } from './progress.js';
import { chWorld } from './state.js';

// Leaving the map asks first, so nobody drops out of the adventure by accident.
export function chAskExit() {
  chOpenPanel(`<h3>${escapeHtml(chs('exitTitle'))}</h3><div class="ch-exit"><button type="button" class="primary-button" data-sheet-close>${escapeHtml(chs('exitStay'))}</button><button type="button" class="secondary-button" data-leave>${escapeHtml(chs('exitLeave'))}</button></div>`, null);
}
export function chMapSelect(hit) {
  const d = hit.dataset;
  const spot = chSpotOf(hit);
  if (d.endless) return chOpenPanel(chEndlessPanel(d.endless), spot, hit);
  if (d.node) return chOpenPanel(chLessonPanel(d.node), spot, hit);
  if (d.portal) return chOpenPanel(chPortalPanel(d.portal), spot, hit);
  if (d.key) return chOpenPanel(chKeyPanel(d.key), spot, hit);
  if (d.chest) return chOpenPanel(chChestPanel(d.chest), spot, hit);
  if (d.boss) return chOpenPanel(chBossPanel(chBossById(d.boss)), spot, hit);
}
const chBadge = (cls, key) => `<span class="ch-badge is-${cls}">${escapeHtml(chs(key))}</span>`;
const chNeedList = (needs) => `<ul class="ch-needs">${needs.map((r) => `<li>${escapeHtml(typeof r === 'string' ? r : chNeedText(r))}</li>`).join('')}</ul>`;
const chChips = (list) => `<p class="ch-chips">${list.filter(Boolean).map((t) => `<span data-no-i18n>${escapeHtml(t)}</span>`).join('')}</p>`;
function chLessonPanel(id) {
  const st = chLessonStatus(id), l = st.l, p = st.progress;
  const n = chQuestionCount(l);
  const badge = st.mastered ? chBadge('mastered', 'stMastered') : st.state === 'complete' ? chBadge('complete', 'stComplete') : st.state === 'locked' ? chBadge('locked', 'stLocked') : st.bypassed ? chBadge('optional', 'stBypassed') : chTeaches(l) && (p.done || p.sessions) ? chBadge('available', 'stInProgress') : chBadge('available', 'stAvailable');
  let h = `<h3 data-no-i18n>${escapeHtml(chName(l))}</h3><p class="ch-panel-obj" data-no-i18n>${escapeHtml(chName(l.obj))}</p>`;
  h += `<p class="ch-panel-tags">${badge}${l.kind === 'irregular' ? chBadge('irregular', 'kind_irregular') : `<span class="ch-badge">${escapeHtml(chs('kind_' + l.kind))}</span>`}${l.optional || st.bypassed ? chBadge('optional', 'optionalBoss') : ''}</p>`;
  const time = l.kind === 'time' ? chs('questionsTime', n, chClock(CH_ECON.timeAttackSeconds * 1000)) : chs('about', n);
  if (l.kind === 'cut') h += `<p class="ch-note" data-no-i18n>${escapeHtml(chs('cutCovers', l.covers.map((x) => chName(chLesson(x))).join(', ')))}</p>`;
  if (st.state === 'locked') return h + chChips([chs('diff' + l.difficulty), time]) + chNeedList(l.orCut && chLessonStatus(l.orCut).state === 'available' ? [...st.needs, chs('orCut', chName(chLesson(l.orCut)))] : st.needs);
  const f = p.complete ? CH_ECON.coins.replayFactor : 1;
  const bonus = !p.complete && p.sessions + 1 >= p.need; // paid with the last session of a lesson
  const coins = Math.round((l.kind === 'time' ? CH_ECON.coins.timeAttack : CH_ECON.coins.session) * f) + (bonus ? CH_ECON.coins.lessonBonus : 0);
  const xp = n * (p.complete ? CH_ECON.xp.repeat : CH_ECON.xp.firstCorrect) + (bonus ? CH_ECON.xp.lessonBonus : 0);
  h += chChips([chs('diff' + l.difficulty), p.need > 1 && !p.complete && chs('sessionLabel', p.sessions + 1, p.need), time, l.kind === 'words' ? chs('upToCoins', coins + (p.complete ? 0 : n)) : chs('upTo', xp, coins + (p.complete ? 0 : n))]);
  if (st.bypassed) h += `<p class="ch-note">${escapeHtml(chs('bypassedNote'))}</p>`;
  if (l.kind === 'cut') {
    const c = chCutState(id);
    h += `<p class="ch-note">${escapeHtml(c.passed ? chs('cutHard') : c.revision ? chs('cutFree') : c.price ? chs('cutPrice', c.price, chCoins()) : `${chs('cutHard')} ${chs('cutTries', c.left)}`)}${c.revision ? '' : ' ' + escapeHtml(chs('cutLeave'))}</p>`;
    if (c.price) return h + `<button type="button" class="primary-button ch-go" data-start-lesson="${id}"${chCoins() < c.price ? ' disabled' : ''}>${chIcon('coin')} ${escapeHtml(chs('cutPay', c.price))}</button>`;
  }
  if (chIsMastery(l)) h += `<p class="ch-note">${escapeHtml(chs('masteryLabel', p.done, p.total))}</p>`;
  else if (chTeaches(l) && p.complete && p.done < p.total) h += `<p class="ch-note">${escapeHtml(chs('restLabel', p.done, p.total))}</p>`;
  else if (chTeaches(l) && !p.complete && p.done) h += `<p class="ch-note">${escapeHtml(chs('progressLabel', p.done, p.total))}</p>`;
  return h + `<button type="button" class="primary-button ch-go" data-start-lesson="${id}">${escapeHtml(chs(p.complete ? 'replay' : 'start'))}</button>`;
}
function chEndlessPanel(id) {
  const e = chEndlessById(id);
  return `<h3 data-no-i18n>${e.icon} ${escapeHtml(e.title)}</h3><p class="ch-panel-obj">${escapeHtml(chs(e.kind === 'ask' ? 'endlessAskWhy' : 'endlessActWhy'))}</p><p class="ch-panel-tags">${chBadge('available', 'endlessWord')}${chBadge('optional', 'optionalBoss')}</p>` +
    chChips([`\uD83C\uDFC6 ${chs('endlessBest')}: ${e.best}`]) + `<button type="button" class="primary-button ch-go" data-start-endless="${id}">${escapeHtml(chs(e.best ? 'replay' : 'start'))}</button>`;
}
const chItemName = (id) => (settings.lang === 'es' ? CH_ECON.items[id].es : CH_ECON.items[id].en);
const chChestLoot = (c) => [chs('nCoins', c.coins), c.item && `${chIcon(c.item)} ${chItemName(c.item)}`].filter(Boolean).join(' + ');
export function chChestPanel(id, got) {
  const c = chChest(id);
  const h = `<h3>\uD83D\uDC8E ${escapeHtml(chs(/^bonus:/.test(id) ? id : 'chest'))}</h3><p class="ch-panel-tags">${c.opened ? chBadge('complete', 'chestEmpty') : c.open ? chBadge('available', 'stAvailable') : chBadge('locked', 'stLocked')}${chBadge('optional', 'optionalBoss')}</p>`;
  if (got) return h + `<p class="ch-panel-obj" role="status" data-no-i18n>${chs('chestGot', chChestLoot(c))}</p><button type="button" class="primary-button ch-go" data-sheet-close>${escapeHtml(chs('gotIt'))}</button>`;
  if (c.opened) return h;
  const why = `<p class="ch-panel-obj">${escapeHtml(chs('chestWhy'))}</p>`;
  return h + why + (c.open ? `<button type="button" class="primary-button ch-go" data-open-chest="${id}">${escapeHtml(chs('chestOpen'))}</button>` : chNeedList([/^cp3:/.test(c.after) ? chs('needBoss', chs('miniBoss')) : chs('needGroup', chName(chLesson(c.after)))]));
}
function chKeyPanel(k) {
  const got = chKeyEarned(k), key = CH_PROG.keys[k];
  const opens = CH_PROG.order.filter((t) => CH_PROG.tenses[t].keys.includes(k)).map((t) => chName(CH_PROG.tenses[t]));
  return `<h3 data-no-i18n>\uD83D\uDD11 ${escapeHtml(chName(key))}</h3><p class="ch-panel-tags">${got ? chBadge('complete', 'keyEarned') : chBadge('locked', 'stLocked')}</p>${got ? '' : chNeedList([chName(key.how)])}<p class="ch-note" data-no-i18n>${escapeHtml(chs('keyOpens', opens.join(', ')))}</p>`;
}
// The gateway into a region: what waits there, and what opens it.
function chPortalPanel(id) {
  const R = chRegion(id), T = R.theme;
  const head = `<h3 data-no-i18n>${T.emoji} ${escapeHtml(chName(T))}</h3>`;
  if (!R.w) return head + `<p class="ch-panel-tags">${chBadge('locked', 'plannedLand')}</p><p class="ch-panel-obj">${escapeHtml(chs('plannedWhy'))}</p>`;
  const x = chWorldInfo(R.w), open = chGatewayOpen(R, chWorld.state);
  let h = head + `<p class="ch-panel-tags">${x.complete ? chBadge('mastered', 'worldCompleteShort') : open ? chBadge('available', 'gateOpen') : chBadge('locked', 'stLocked')}</p>`;
  h += `<p class="ch-panel-obj" data-no-i18n>${escapeHtml(chWorldTopics(R.w))}</p>`;
  if (!open) return h + chNeedList([{ type: 'world', world: chWorlds()[R.w.n - 2] }]);
  return h + `<p class="ch-note">${escapeHtml(chs('worldProgress', x.requiredDone, x.required, x.optionalDone, x.optional) + (x.bypassed ? chs('skippedToo', x.bypassed) : ''))}</p><button type="button" class="primary-button ch-go" data-travel="${id}">${escapeHtml(chs('travelOn'))}</button>`;
}
// Every region discovered so far; choosing one moves the camera there.
export function chJourneyPanel() {
  const S = chWorld.state;
  const rows = chAtlas().regions.slice(0, S.shown + 1).map((R) => {
    const x = R.w && S.info[R.id];
    const note = !R.w ? chs('plannedLand') : x.complete ? '\u2605' : chGatewayOpen(R, S) || !R.i ? `${x.requiredDone} / ${x.required}` : '\uD83D\uDD12';
    return `<li><button type="button" class="secondary-button" data-travel="${R.id}"><span data-no-i18n>${R.theme.emoji} ${escapeHtml(chName(R.theme))}</span> <em data-no-i18n>${escapeHtml(note)}</em></button></li>`;
  });
  return `<h3>${escapeHtml(chs('journey'))}</h3><ul class="ch-enc">${rows.join('')}</ul>`;
}
export function chTravel(id) {
  const R = chRegion(id), S = chWorld.state;
  chClosePanel(true);
  const here = R.stops.find((s) => s.id === chWorld.currentId) || R.stops.find((s) => s.type === 'lesson' && S.st[s.id].state === 'available') || R.stops[0];
  chGoTo(here);
}
// "Verb groups 5 to 8. Preterite. Possessives, The house, Size..."
function chWorldTopics(w) {
  const ls = w.route.map(chLesson);
  const ts = [...new Set(ls.filter((l) => l.kind !== 'verbs' && l.kind !== 'compare' && l.tenses.length === 1).map((l) => l.tenses[0]))].filter((t) => t !== 'presente' || w.n === 1);
  return `${chs('worldGroups', w.from, w.to)} ${ts.map((t) => chName(CH_PROG.tenses[t])).join(', ')}. ${ls.filter((l) => l.kind === 'words').map(chName).join(', ')}.`;
}
export function chBossPanel(b) {
  const cfg = CH_ECON.boss[b.kind], opt = b.kind !== 'final';
  const f = b.defeated ? CH_ECON.coins.replayFactor : 1;
  let h = `<h3 data-no-i18n>${chBossIcon(b)} ${escapeHtml(chBossTitle(b))}</h3><p class="ch-panel-obj">${escapeHtml(chs({ mini: 'miniBossWhy', final: 'worldBossWhy', regional: 'regionalWhy', roaming: 'roamingWhy' }[b.kind]))}</p>`;
  h += `<p class="ch-panel-tags">${b.defeated ? chBadge('complete', 'bossDefeated') : b.appears ? chBadge('available', 'bossWaiting') : chBadge('locked', 'stLocked')}<span class="ch-badge">${escapeHtml(chs(opt ? 'optionalBoss' : 'neededForWorld'))}</span></p>`;
  h += chChips([chs('questionsTime', cfg.questions, chClock(cfg.seconds * 1000)), chs('upTo', Math.round(cfg.xp * f), Math.round(cfg.coins * f))]);
  if (b.kind === 'regional') h += `<p class="ch-note" data-no-i18n>${escapeHtml(chs('worldGroups', b.groups[0], b.groups[b.groups.length - 1]))}</p>`;
  if (b.kind === 'roaming') h += `<p class="ch-note" data-no-i18n>${escapeHtml(b.tenses.map((t) => chName(CH_PROG.tenses[t])).join(', '))}</p>`;
  if (!b.appears) return h + chNeedList([b.kind === 'mini' ? chs('needGroup', chName(chLesson(b.after))) : chs('worldBossNeeds')]);
  return h + `<button type="button" class="primary-button ch-go" data-start-boss="${b.id}">${escapeHtml(chs(b.defeated ? 'replay' : 'start'))}</button>`;
}
export function chBoardPanel() {
  const list = chBossesAvailable().sort((a, b) => a.defeated - b.defeated);
  const head = `<h3>${chIcon('skip')} ${escapeHtml(chs('encounters'))}</h3>`;
  if (!list.length) return head + `<p>${escapeHtml(chs('noEncounters'))}</p>`;
  return head + `<ul class="ch-enc">${list.map((b) => `<li><button type="button" class="secondary-button" data-open-boss="${b.id}"><span data-no-i18n>${chBossIcon(b)} ${escapeHtml(chBossTitle(b))}</span> <em>${escapeHtml(chs(b.defeated ? 'bossDefeated' : 'bossWaiting'))}</em></button></li>`).join('')}</ul>`;
}
