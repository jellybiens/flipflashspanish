// The boss fights of Worlds 1 and 2. The other bosses have the plain screen, and so has one of these when its page can't be shown.
// A fight is a page of its own (_boss-demos/, built into assets/bosses/), shown over the whole screen, with its own sentences and its
// own three hearts. It only says how it ended; what that is worth is decided here, by the same rules as for every boss.

import { Haptics } from '../../../services/haptics.js';
import { settings } from '../../../services/settings.js';
import { chs } from '../../../shared/language/text.js';
import { moved } from '../../../shared/navigation.js';
import { chBody, chOutfit } from '../arcade/outfits.js';
import { chOpenBoss } from '../rules/sessions.js';
import { chArcade, chDev, chFirstSessionDone } from '../save.js';

const FIGHTS = { 'cp3:w1': 'mine', 'wb3:w1': 'dragon', 'cp3:w2': 'skull', 'wb3:w2': 'kraken' };
export const CH_FIGHT_SENTENCES = { 'cp3:w1': 8, 'wb3:w1': 8, 'cp3:w2': 8, 'wb3:w2': 8 };
export const chHasFight = (boss) => !!FIGHTS[boss.id];

let leave = null;
export const chInFight = () => !!leave;
export const chLeaveFight = () => leave && leave();

// Writes a fight down that is over. There are no coins for time that was left. Gives what there is to say about it.
function book(meta, won) {
  chFirstSessionDone();
  meta.onFinish({ best: 0 }, won, { secondsLeft: 0 });
  if (!won) return [];
  Haptics.celebrate();
  const r = meta.result;
  return [`+${r.xp} ${chs('xpEarned')}, +${r.coins} ${chs('coinsEarned')}`, ...r.notes, ...(chDev() ? [chs('devNote')] : [])];
}
// done: called when the fight is left. won: whether it was won in the meantime; shown: false if there was no page to show
export function chBossFight(boss, title, done) {
  chLeaveFight();
  const page = document.createElement('iframe'), box = document.createElement('dialog');
  // the clothes can only be chosen with the arcade lessons; everyone else is the knight, as on the road
  const [who, outfit] = chArcade() ? [chBody(), chOutfit()] : ['man', 'knight'];
  page.src = `assets/bosses/index.html?${new URLSearchParams({ fight: FIGHTS[boss.id], who, outfit, lang: settings.lang, sounds: +settings.sounds, voice: +settings.voice, haptics: +settings.haptics, dev: +chDev() })}`;
  page.title = title;
  page.allow = 'autoplay; vibrate';
  box.className = 'ch-boss-fight';
  box.append(page);
  const start = () => { const meta = chOpenBoss(boss); meta.begin(); return meta; };
  let meta = start(), won = false;
  const heard = (e) => {
    if (e.source !== page.contentWindow) return;
    if (e.data?.bossFight === 'left') return leave();
    if (e.data?.bossFight !== 'over') return;
    won ||= e.data.won;
    page.contentWindow.postMessage({ bossFight: 'paid', lines: book(meta, e.data.won) }, location.origin);
    meta = start(); // for the next go
  };
  const close = (shown) => {
    leave = null;
    window.removeEventListener('message', heard);
    box.remove();
    done({ won, shown });
    moved();
  };
  leave = () => close(true);
  window.addEventListener('message', heard);
  box.addEventListener('cancel', (e) => { e.preventDefault(); chLeaveFight(); }); // Escape
  page.addEventListener('load', () => {
    let there = false;
    try { there = !!page.contentWindow.bossDemo; } catch { /* the browser's own page about a page that is missing */ }
    if (there) page.contentWindow.focus();
    else if (box.isConnected) close(false);
  });
  document.body.append(box);
  box.showModal();
  moved();
}
