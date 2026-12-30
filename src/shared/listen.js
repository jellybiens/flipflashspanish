// The two buttons that say something: at the usual speed and slowly. The one that is speaking shows a square and stops it.

import { Haptics } from '../services/haptics.js';
import { Speech } from '../services/speech.js';
import { escapeHtml } from './dom.js';
import { chIcon } from './icons.js';
import { chs } from './language/text.js';

const NAMES = { fast: ['speaker', 'hearIt'], slow: ['turtle', 'hearSlow'] };
export const listenButtons = () => Object.entries(NAMES).map(([how, [icon, name]]) => `<button type="button" class="hear-button" data-hear="${how}" aria-label="${escapeHtml(chs(name))}">${chIcon(icon)}<span class="hear-stop" hidden>${chIcon('stop')}</span></button>`).join('');

// root: where the buttons are. text(): what is said. began(), over(), failed(): of every time it is said.
export function wireListen(root, { text, began = () => {}, over = () => {}, failed = () => {} }) {
  let on = null;
  const show = (how) => {
    on = how;
    root.querySelectorAll('[data-hear]').forEach((b) => {
      const mine = b.dataset.hear === how;
      b.classList.toggle('is-on', mine);
      b.querySelector('.hear-stop').hidden = !mine;
      b.setAttribute('aria-label', chs(mine ? 'hearStop' : NAMES[b.dataset.hear][1]));
    });
  };
  const play = (how) => {
    Speech.stop(); // which ends what was being said
    show(how);
    began();
    const mine = () => on === how;
    Speech.hear(text(), { slow: how === 'slow', end: () => { if (mine()) show(null); over(); }, fail: () => { show(null); over(); failed(); } });
  };
  root.onclick = (e) => {
    const b = e.target.closest('[data-hear]');
    if (!b) return;
    Haptics.select();
    if (on === b.dataset.hear) Speech.stop();
    else play(b.dataset.hear);
  };
  return { play };
}
// A page that is away says nothing, and does not begin again by itself.
document.addEventListener('visibilitychange', () => document.hidden && Speech.stop());
