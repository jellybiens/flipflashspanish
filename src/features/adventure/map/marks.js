// The places on the map: lessons, bosses, chests, gateways.

import { CH_PROG } from '../../../data/tense-progression.js';
import { escapeHtml } from '../../../shared/dom.js';
import { chName, chs } from '../../../shared/language/text.js';
import { CH_ICONS } from '../../../shared/icon-data.js';
import { chBossIcon, chBossTitle } from '../rules/bosses.js';
import { chLesson, chLessonEmoji, chTeaches } from '../rules/lessons.js';
import { chCutState } from '../rules/shortcuts.js';
import { chChest } from '../rules/treasure.js';
import { chDev } from '../save.js';
import { chN } from './geometry.js';
import { chArtOf } from './world-pictures.js';

// ---- Drawing ----
// Labels wrap onto two lines so neighbours never collide.
function chLabel(name, y, cls) {
  const words = name.split(' ');
  let lines = [name];
  if (name.length > 13 && words.length > 1) {
    let best = 1e9;
    for (let i = 1; i < words.length; i++) {
      const a = words.slice(0, i).join(' '), b = words.slice(i).join(' ');
      if (Math.max(a.length, b.length) < best) (best = Math.max(a.length, b.length)), (lines = [a, b]);
    }
  }
  return lines.map((t, i) => `<text class="${cls || 'ch-node-label'}" y="${y + i * 23}" text-anchor="middle" data-no-i18n>${escapeHtml(t)}</text>`).join('');
}
export const chHereFlag = (y) => `<g class="ch-here" transform="translate(0 ${y})"><g class="ch-here-in"><path d="M-46 -48H46A10 10 0 0 1 56 -38V-22A10 10 0 0 1 46 -12H10L0 0L-10 -12H-46A10 10 0 0 1 -56 -22V-38A10 10 0 0 1 -46 -48Z"/><text y="-23" text-anchor="middle">${escapeHtml(chs('start'))}</text></g></g>`;
// On the busy ground of a painted world the places are a little bigger.
export const chBig = (R) => (chArtOf(R) ? 1.25 : 1);
export function chLessonMark(R, s, S) {
  const w = R.w, x = S.st[s.id], l = x.l, pr = x.progress, r = 38, big = chBig(R);
  const last = l.tenses[l.tenses.length - 1];
  const hue = last ? CH_PROG.tenses[last].hue : l.kind === 'words' ? { nouns: 200, adjectives: 145, grammar: 265 }[l.cats[0][0]] : l.kind === 'mix' ? 345 : l.kind === 'cut' ? 8 : 50;
  const part = chTeaches(l) && !pr.complete && (pr.done > 0 || pr.sessions) ? Math.max(pr.sessions / pr.need, pr.done / pr.total) : 0;
  const C = 2 * Math.PI * (r + 7);
  const state = x.mastered ? 'mastered' : x.state, shut = l.kind === 'cut' && state === 'available' && chCutState(l.id).price > 0;
  const icon = chLessonEmoji(l);
  const glyph = state === 'mastered' ? '\u2605' : state === 'complete' ? '\u2713' : state === 'locked' ? '\uD83D\uDD12' : shut ? '' : icon;
  const word = chs(x.bypassed && state === 'available' ? 'stBypassed' : state === 'mastered' ? 'stMastered' : state === 'complete' ? 'stComplete' : state === 'locked' ? 'stLocked' : part ? 'stInProgress' : 'stAvailable');
  const isNext = s.id === S.next;
  // locked lessons further along the road stay a mystery: no name until the learner gets closer
  const ahead = Math.min(99, ...w.route.filter((id) => S.st[id].state === 'available').map((id) => chLesson(id).step));
  const near = chDev() || x.state !== 'locked' || l.step <= ahead + 3;
  return `<g class="ch-node is-${state}${s.optional ? ' is-optional' : ''}${s.cut ? ' is-cut' : ''}${x.bypassed ? ' is-bypassed' : ''}${isNext ? ' is-next' : ''}" style="--h:${hue}" data-node="${s.id}" tabindex="0" role="button" aria-label="${escapeHtml((near ? chName(l) + ', ' : '') + word + (s.optional ? ', ' + chs('optionalWord') : ''))}" transform="translate(${chN(s.x)} ${chN(s.y)})"><g class="ch-grow"><g transform="scale(${big})"><ellipse cx="0" cy="${r - 2}" rx="${r}" ry="11" fill="#0003"/><circle class="ch-node-pulse" r="${r + 5}"/><circle class="ch-node-hit" r="56"/><circle class="ch-node-dot" r="${r}"/>${part ? `<circle class="ch-ring" r="${r + 7}" stroke-dasharray="${chN(C * part)} ${chN(C)}" transform="rotate(-90)"/>` : ''}<text class="ch-node-text" y="11" text-anchor="middle">${glyph}</text>${shut && !glyph ? `<image href="${CH_ICONS.coin}" x="-20" y="-20" width="40" height="40" style="image-rendering:pixelated"/>` : ''}${l.kind === 'irregular' && state !== 'locked' ? '<g transform="translate(29 -29)"><circle r="13" fill="#ffd23f" stroke="#fff" stroke-width="3"/><text y="6" text-anchor="middle" class="ch-irr-mark">!</text></g>' : ''}</g></g>${near ? chLabel(chName(l), r * big + 28) : ''}${isNext ? chHereFlag(-50 * big) : ''}</g>`;
}
// The endless runs beside the boss of a world.
export const chEndlessMark = (R, e, p) => `<g class="ch-node is-available is-optional" style="--h:${e.kind === 'ask' ? 215 : 348}" data-endless="${e.id}" tabindex="0" role="button" aria-label="${escapeHtml(e.title)}" transform="translate(${chN(p.x)} ${chN(p.y)})"><g class="ch-grow"><g transform="scale(${chBig(R)})"><ellipse cx="0" cy="36" rx="38" ry="11" fill="#0003"/><circle class="ch-node-hit" r="56"/><circle class="ch-node-dot" r="38"/><text class="ch-node-text" y="11" text-anchor="middle">${e.icon}</text><g transform="translate(29 -29)"><circle r="14" fill="#ffd23f" stroke="#fff" stroke-width="3"/><text y="6" text-anchor="middle" class="ch-irr-mark">\u221E</text></g></g></g>${chLabel(e.name, 38 * chBig(R) + 28)}</g>`;
export function chChestMark(s) {
  const c = chChest(s.id), state = c.opened ? 'is-opened' : c.open ? 'is-ready' : 'is-locked';
  const lid = c.opened ? '<path d="M-34 -14L-28 -44Q0 -58 28 -44L34 -14Z" fill="#7d5230"/><path d="M-30 -12H30V2H-30Z" fill="#3b2614"/>' : '<path d="M-34 -8V-20Q-34 -42 0 -42Q34 -42 34 -20V-8Z" fill="#b9793f"/><path d="M-34 -14H34V-8H-34Z" fill="#7d5230"/>';
  return `<g class="ch-chest ${state}" data-chest="${s.id}" tabindex="0" role="button" aria-label="${escapeHtml(chs('chest') + ', ' + chs(c.opened ? 'chestEmpty' : c.open ? 'stAvailable' : 'stLocked'))}" transform="translate(${chN(s.x)} ${chN(s.y)})"><g class="ch-grow"><g><ellipse cy="26" rx="42" ry="10" fill="#0003"/><circle class="ch-node-pulse" r="50"/><circle class="ch-node-hit" r="56"/>${lid}<rect x="-34" y="-8" width="68" height="34" rx="4" fill="#a9693a"/><path d="M-34 -8H34M-22 -8V26M22 -8V26" stroke="#ffd23f" stroke-width="5" fill="none"/>${c.opened ? '' : '<rect x="-8" y="-14" width="16" height="18" rx="3" fill="#ffd23f"/><circle cy="-5" r="3" fill="#7d5230"/>'}</g></g>${c.opened ? '<g class="ch-chest-tick"><circle cx="30" cy="22" r="14" fill="#5d666d" stroke="#fff" stroke-width="3"/><path d="M23.500 22.500l4.500 4.500 8.500-9.500" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></g>' : ''}${chLabel(chs(c.opened ? 'chestEmpty' : 'chest'), 52)}</g>`;
}
// In a painted world the chests, and the buildings that hold a bonus, are part of what moves on the picture (sprites.js).
// Here is only what can be tapped, the name of a chest, and a small sign: shut, waiting, or taken.
//   the box that can be tapped, as x, y, width, height, and where the sign is (and its size); all from the spot of the place
const CH_TREASURE = {
  chest: [[-68, -68, 136, 136], [42, -42, 0.75]],
  'bonus:castle': [[-170, -262, 340, 300], [-140, -150]],
  'bonus:mine': [[-95, -120, 190, 150], [0, -128]],
  'bonus:skull': [[-85, -85, 170, 170], [0, 0, 1.2]],
};
export function chTreasureMark(s) {
  const c = chChest(s.id), bonus = s.id.startsWith('bonus:'), state = c.opened ? 'is-opened' : c.open ? 'is-ready' : 'is-locked';
  const [[x, y, w, h], [dx, dy, size = 1]] = CH_TREASURE[bonus ? s.id : 'chest'];
  // a chest that waits shows it by itself, with a ring round it; the sign is for a building
  const sign = !bonus && c.open && !c.opened ? '<circle class="ch-node-pulse" r="60"/>' : `<g transform="translate(${dx} ${dy}) scale(${size})"><g class="ch-grow"><circle class="ch-node-pulse" r="31"/><circle class="ch-treasure-dot" r="26"/><text class="ch-treasure-icon" y="9" text-anchor="middle">${c.opened ? '\u2713' : c.open ? '\uD83C\uDF81' : '\uD83D\uDD12'}</text></g></g>`;
  return `<g class="ch-treasure ${state}" data-chest="${s.id}" tabindex="0" role="button" aria-label="${escapeHtml(chs(bonus ? s.id : 'chest') + ', ' + chs(c.opened ? 'chestEmpty' : c.open ? 'stAvailable' : 'stLocked'))}" transform="translate(${chN(s.x)} ${chN(s.y)})"><rect class="ch-node-hit" x="${x}" y="${y}" width="${w}" height="${h}" rx="40"/>${sign}${bonus ? '' : chLabel(chs(c.opened ? 'chestEmpty' : 'chest'), 66)}</g>`;
}
export function chBossMark(b, p, R, S) {
  const state = b.defeated ? 'is-defeated' : b.appears ? 'is-ready' : 'is-locked';
  const next = b.id === S.nextBoss;
  return `<g class="ch-boss ${state}${b.kind === 'final' ? ' is-final' : ''}${next ? ' is-next' : ''}" data-boss="${b.id}" tabindex="0" role="button" aria-label="${escapeHtml(chBossTitle(b) + ', ' + chs(b.defeated ? 'bossDefeated' : b.appears ? 'bossWaiting' : 'stLocked'))}" transform="translate(${chN(p.x)} ${chN(p.y)})"><g class="ch-grow"><ellipse cy="${R - 4}" rx="${R}" ry="13" fill="#0003"/><g class="${b.kind === 'roaming' ? 'ch-roamer-bob' : ''}"><circle class="ch-node-pulse" r="${R + 6}"/><circle class="ch-boss-dot" r="${R}"/><text class="ch-boss-icon" y="${R * 0.36}" text-anchor="middle" style="font-size:${R}px">${chBossIcon(b)}</text>${b.defeated ? `<text x="${R * 0.66}" y="${-R * 0.55}" text-anchor="middle" class="ch-flag">\uD83D\uDEA9</text>` : b.appears ? '' : `<text x="${R * 0.7}" y="${R * 0.8}" text-anchor="middle" class="ch-flag">\uD83D\uDD12</text>`}</g></g>${chLabel(chs(b.kind === 'mini' ? 'miniBoss' : b.kind === 'final' ? 'worldBoss' : b.kind === 'regional' ? 'regionalBoss' : 'crossBoss'), R + 28)}${next ? chHereFlag(-R - 12) : ''}</g>`;
}
// The landmark at the entrance to a region: pillars in its own style and its name across the top.
export function chGateway(R, p, open) {
  const [stone, trim] = R.theme.arch;
  const name = chName(R.theme);
  const wd = Math.max(250, name.length * 14 + 50);
  return `<g class="ch-gateway${open ? ' is-open' : ''}" data-portal="${R.id}" tabindex="0" role="button" aria-label="${escapeHtml(chs('wayTo', name) + ', ' + chs(open ? 'gateOpen' : 'stLocked'))}" transform="translate(${chN(p.x)} ${chN(p.y)})"><ellipse cx="0" cy="34" rx="128" ry="16" fill="#0002"/><path d="M-116 34V-96H-62V34ZM62 34V-96H116V34Z" fill="${stone}"/><path d="M-76 34V-96H-62V34ZM102 34V-96H116V34Z" fill="#0002"/><path d="M-124 34H-54V20H-124ZM54 34H124V20H54ZM-124 -84H-54V-98H-124ZM54 -84H124V-98H54Z" fill="${trim}"/><path d="M-124 -96A124 92 0 0 1 124 -96H62A62 46 0 0 0 -62 -96Z" fill="${stone}"/><path d="M-124 -96A124 92 0 0 1 124 -96H112A112 81 0 0 0 -112 -96Z" fill="${trim}"/>${open ? '' : '<path d="M-42 34V-118M-21 34V-134M0 34V-140M21 34V-134M42 34V-118M-62 -20H62M-62 -76H62" stroke="#4d5560" stroke-width="7" fill="none"/>'}<circle cy="-186" r="34" fill="#fffaf0" stroke="${trim}" stroke-width="6"/><text y="-173" text-anchor="middle" class="ch-gateway-icon">${open ? R.theme.emoji : '\uD83D\uDD12'}</text><rect x="${-wd / 2}" y="-152" width="${wd}" height="44" rx="10" fill="${trim}"/><rect x="${-wd / 2 + 5}" y="-147" width="${wd - 10}" height="34" rx="7" fill="#fff6dc"/><text y="-122" text-anchor="middle" class="ch-sign-t" data-no-i18n>${escapeHtml(name)}</text></g>`;
}
