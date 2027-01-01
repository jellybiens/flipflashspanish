// The new boss fights of Worlds 1 and 2, on trial: with the arcade lessons, so only in Developer Mode. Everyone else has the bosses as they were.
// A fight is a page of its own (_boss-demos/, built into assets/bosses/), shown over the whole screen. It has its own sentences and
// its own three hearts, and nothing of it is written down.

import { chBody, chOutfit } from '../arcade/outfits.js';
import { chArcade } from '../save.js';

const FIGHTS = { 'cp3:w1': 'mine', 'wb3:w1': 'dragon', 'cp3:w2': 'skull', 'wb3:w2': 'kraken' };
export const chHasFight = (boss) => chArcade() && !!FIGHTS[boss.id];

let chClose = () => {};
// done: called when the fight is left
export function chBossFight(boss, title, done) {
  chClose();
  const page = document.createElement('iframe'), box = document.createElement('dialog');
  page.src = `assets/bosses/index.html?${new URLSearchParams({ fight: FIGHTS[boss.id], who: chBody(), outfit: chOutfit() })}`;
  page.title = title;
  page.allow = 'autoplay; vibrate';
  box.className = 'ch-boss-fight';
  box.append(page);
  const heard = (e) => e.source === page.contentWindow && e.data?.bossFight === 'left' && chClose();
  chClose = () => {
    chClose = () => {};
    window.removeEventListener('message', heard);
    box.remove();
    done();
  };
  window.addEventListener('message', heard);
  box.addEventListener('cancel', (e) => { e.preventDefault(); chClose(); }); // Escape
  page.addEventListener('load', () => page.contentWindow.focus());
  document.body.append(box);
  box.showModal();
}
