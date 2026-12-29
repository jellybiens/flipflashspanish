// Learn, tied to the buttons on the page.

import { Speech } from '../../services/speech.js';
import { el } from '../../shared/dom.js';
import { whenShown } from '../../shared/navigation.js';
import { drawMenu, forgetWay, learnAfter, learnBack, openLearn } from './pages.js';
import { wireSpeakers } from './parts.js';
import { whenPlayed } from './player.js';

whenShown(el.stepLearn, () => { Speech.stop(); forgetWay(); drawMenu(); });
whenPlayed(learnAfter);
[el.stepLearn, el.stepLearnPage].forEach((root) => {
  root.addEventListener('click', (event) => { const b = event.target.closest('[data-go]'); if (b) openLearn(b.dataset.go); });
  wireSpeakers(root);
});
document.getElementById('ln-back').addEventListener('click', learnBack);
