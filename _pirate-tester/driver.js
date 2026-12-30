// Runs inside the game's page (made by build.sh): plays one encounter in one place when the page around it asks.
/* global CH_MEETINGS, chCloseTip, chData, chEl, chExit, chOpenLesson, chScene, chSetArcade, chSetDev, chStart, chState, changeSetting, settings */
{
  const ID = 'pirate-tester', tell = (what) => parent.postMessage({ from: ID, ...what }, '*');
  const css = document.createElement('style');
  css.textContent = '#dev-badge { display: none !important }';
  document.head.append(css);
  const known = { ...CH_MEETINGS }, start = chScene.start, next = chScene.next;
  Object.values(known).forEach((m) => { delete m.never; m.most = 1; });
  let place = 'verbs:5', want = 'hole', busy = false, asked = null;
  chScene.start = (box, o) => start.call(chScene, box, { ...o, world: 'w2', lesson: place, along: 0 });
  chScene.next = (...a) => {
    for (const id in CH_MEETINGS) delete CH_MEETINGS[id];
    CH_MEETINGS[want] = known[want];
    busy = false;
    return next.apply(chScene, a);
  };
  chSetDev(true);
  chSetArcade(true);
  chData.firstDone = true;
  const begin = () => {
    chExit();
    chStart(chOpenLesson(place === 'cp3:w2' ? 'mix:2b' : place));
    chState.session.lives = 3;
    if (!chEl.tip.hidden) chCloseTip();
  };
  const answer = (right) => {
    const s = chState.session, q = s && s.q;
    busy = true;
    s.lives = 3;
    const used = new Set(), free = (w) => q.tiles.find((t) => t.text === w && !used.has(t.id) && used.add(t.id));
    const ids = right ? q.accepted[0].map((w) => free(w).id) : [q.tiles.find((t) => !t.correct && !q.accepted.some((w) => w.includes(t.text))).id];
    document.querySelectorAll('#ch-built button').forEach((b) => b.click());
    ids.forEach((id) => document.querySelector(`#ch-tiles [data-id="${id}"]`)?.click());
    if (s.answerMode === 'build') document.getElementById('ch-check').click();
  };
  addEventListener('message', ({ data }) => {
    if (!data || data.to !== ID) return;
    if (data.type === 'hello') tell({ type: 'ready' });
    if (data.type === 'play') {
      place = data.place;
      want = data.want;
      if (data.who && settings.knight !== data.who) changeSetting('knight', data.who);
      asked = null;
      begin();
    }
    if (data.type === 'answer') asked = data.right;
  });
  // Pressed while the enemy is still coming: the answer waits. When the lesson is over it begins again.
  let ended = 0;
  setInterval(() => {
    const s = chState.session, over = !s || !chEl.end.hidden, state = over ? 'over' : chScene.state();
    if (asked !== null && state === 'wait' && !busy && !chState.locked) { const right = asked; asked = null; answer(right); }
    if (over && !ended) ended = Date.now();
    if (!over) ended = 0;
    if (ended && Date.now() - ended > 3500) { ended = 0; begin(); }
    tell({ type: 'state', state, asked: asked !== null });
  }, 150);
  addEventListener('error', (e) => /ResizeObserver/.test(e.message) || tell({ type: 'error', text: String(e.message).slice(0, 200) }));
  tell({ type: 'ready' });
}
