// Hearts, streak, coins, clock and items; and the cheer for a good run.

import { CH } from '../../../core/session.js';
import { settings } from '../../../services/settings.js';
import { chReduced, escapeHtml } from '../../../shared/dom.js';
import { chs } from '../../../shared/language/text.js';
import { CH_ECON, CH_ITEM_ORDER } from '../curriculum/economy.js';
import { chIcon } from '../../../shared/icons.js';
import { chCoins, chInv } from '../rules/wallet.js';
import { chIsArcade, chClock, chEl, chHurried, chState, chTimed } from './state.js';

export const CH_PRAISE = ['Correct!', 'Great!', 'Nice one!', 'Spot on!'];
export function chRenderHud() {
  const s = chState.session;
  chEl.lives.innerHTML = Array.from({ length: CH.LIVES }, (_, i) =>
    `<span class="ch-heart${i < s.lives ? '' : ' is-lost'}">${chIcon(i < s.lives ? 'heart' : 'heart-lost')}</span>`,
  ).join('');
  chEl.lives.hidden = s.mode === 'time'; // mistakes cost time there, not hearts
  chEl.lives.setAttribute('aria-label', `${s.lives} / ${CH.LIVES}`);
  chEl.streak.innerHTML = `${chIcon('flame')} ${s.streak}` + (s.answerMode === 'immediate' ? ` \u00b7 \u26A1 ${s.combo}` : '');
  chEl.streak.classList.toggle('is-hot', s.streak >= 5);
  chEl.coins.innerHTML = `${chIcon('coin')} ${chCoins()}`;
  chEl.screen.style.setProperty('--digits', String(String(chCoins()).length)); // the arcade bar keeps this much room for them
  const timed = chTimed();
  chEl.timer.hidden = !timed;
  if (timed) chEl.timer.textContent = `\u23F1 ${chClock(chState.deadline - Date.now())}`;
  const { endless, score, record } = chState.meta || {};
  const pct = endless ? Math.min(100, (score / Math.max(1, record, score)) * 100) : s.total ? (s.done.size / s.total) * 100 : 0;
  chEl.fill.style.width = `${pct}%`;
  chEl.bar.setAttribute('aria-valuenow', String(Math.round(pct)));
  chEl.count.textContent = endless ? `${score} \u00b7 \uD83C\uDFC6 ${Math.max(record, score)}` : `${s.done.size} / ${s.total}`; // how far, and the furthest so far
  chRenderItems();
}
export function chRenderItems() {
  const s = chState.session;
  const q = s && s.q;
  if (chState.meta && chState.meta.endless) return void (chEl.items.innerHTML = ''); // there everyone has the same chances
  const live = s && s.status === 'playing' && !chState.locked;
  chEl.items.innerHTML = CH_ITEM_ORDER.filter((id) => (id !== 'time' || chTimed() || chHurried()) && (id !== 'potion' || s.mode !== 'time')) // also what one has none of, so that it has its place in every world
    .map((id) => {
      const it = CH_ECON.items[id];
      const n = chInv(id);
      let ok = live && n > 0;
      if (id === 'potion') ok = ok && s.lives < CH.LIVES;
      if (id === 'elimination') ok = ok && q && !q.eliminated && !q.answered;
      if (id === 'skip') ok = ok && q && !q.answered;
      const name = settings.lang === 'es' ? it.es : it.en;
      const desc = settings.lang === 'es' ? it.descEs : it.descEn;
      return `<button type="button" class="ch-item" data-item="${id}" title="${escapeHtml(name + ': ' + desc)}" aria-label="${escapeHtml(name)} (${n})"${ok ? '' : ' disabled'}><span class="ch-item-icon" aria-hidden="true">${chIcon(id)}</span><span class="ch-item-count">${n}</span></button>`;
    })
    .join('');
}
// Streaks are cheered inside the answer area: the question, its badges, the words and the button stay free.
// The message goes by itself, or at once when the next word is tapped.
export function chCelebrate(streak) {
  chHushCheer(true);
  const r = chEl.built.getBoundingClientRect(), layer = document.createElement('div');
  layer.className = 'ch-celebrate';
  // in the arcade lessons it is the scene that goes on there: a little higher, where the question ends
  const top = chIsArcade() ? Math.min(r.top, chEl.question.getBoundingClientRect().bottom) - r.height / 2 : r.top;
  layer.style.cssText = `left:${r.left}px;top:${top}px;width:${r.width}px;height:${r.height}px`;
  if (!chReduced()) {
    const hues = [0, 35, 55, 130, 200, 270, 320];
    for (let i = 0; i < 26; i++) {
      const p = document.createElement('span'), a = Math.random() * Math.PI * 2;
      p.className = 'ch-piece';
      p.setAttribute('aria-hidden', 'true');
      p.style.cssText = `--dx:${Math.round(Math.cos(a) * r.width * (0.2 + Math.random() * 0.35))}px;--dy:${Math.round(Math.sin(a) * r.height * (0.2 + Math.random() * 0.4))}px;--rot:${Math.round(Math.random() * 720 - 360)}deg;--d:${(Math.random() * 0.15).toFixed(2)}s;background:hsl(${hues[i % hues.length]} 85% 58%)`;
      layer.appendChild(p);
    }
  }
  const msg = document.createElement('div');
  msg.className = 'ch-toast';
  msg.setAttribute('role', 'status');
  msg.textContent = chs('streak' + streak);
  layer.appendChild(msg);
  chEl.screen.appendChild(layer);
  layer.timer = setTimeout(() => chHushCheer(), 2600);
}
export function chHushCheer(now) {
  chEl.screen.querySelectorAll('.ch-celebrate').forEach((layer) => {
    clearTimeout(layer.timer);
    if (now || chReduced()) return layer.remove();
    layer.classList.add('is-leaving'); // fades while the word slides in
    setTimeout(() => layer.remove(), 200);
  });
}
