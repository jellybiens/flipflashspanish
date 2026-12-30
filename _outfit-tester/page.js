const $ = (id) => document.getElementById(id), D = window.DATA, img = {};
const NAMES = { 'desert-man': 'Desert, man', 'desert-woman': 'Desert, woman', 'candy-man': 'Candy, man', 'candy-woman': 'Candy, woman', 'mystic-man': 'Mystic, man', 'mystic-woman': 'Mystic, woman', 'diver-man': 'Diver, man', 'diver-woman': 'Diver, woman', 'ki-man': 'Ki, man', 'ki-woman': 'Ki, woman', 'caveman-man': 'Caveman', 'caveman-woman': 'Cavewoman', 'scifi-man': 'Sci-fi, man', 'scifi-woman': 'Sci-fi, woman', 'snow-man': 'Snow, man', 'snow-woman': 'Snow, woman', 'knight-man': 'Knight, man', 'knight-woman': 'Knight, woman', 'pirate-man': 'Pirate, man', 'pirate-woman': 'Pirate, woman', 'drawn-man': 'Knight in the live game, man', 'drawn-woman': 'Knight in the live game, woman', 'live-man': 'Pirate in the live game, man', 'live-woman': 'Pirate in the live game, woman' };
const LISTS = {
  'Standing and moving': { idle: 'Standing', walk: 'Walking', ready: 'Ready', runsword: 'Running', run: 'Running, no sword', jump: 'Jump', 'w1-jump': 'Jump, World 1', 'w1-dash': 'Dash', 'w1-look': 'Look behind', 'w1-march': 'Behind the shield' },
  Fighting: { drawsword: 'Draw sword', sheathe: 'Put it away', slash1: 'Swipe 1', slash2: 'Swipe 2', slash3: 'Heavy swipe', 'w1-one': 'Swipe 1, World 1', 'w1-two': 'Swipe 2, World 1', 'w1-raise': 'Shield up', 'w1-hit': 'Shield hit', 'w1-parry': 'Shield parry', parry: 'Sword parry', draw: 'Draw to shoot', shoot: 'Shoot', holster: 'Put it back', kick: 'Kick', stomp: 'Stomp' },
  'From behind, for the bosses': { 'back:idle': 'Standing', 'back:ready': 'Ready', 'back:run': 'Running', 'back:swipe1': 'Swipe 1', 'back:swipe2': 'Swipe 2', 'back:heavy': 'Heavy swipe', 'back:guard': 'Shield up', 'back:held': 'Shield held', 'back:blocked': 'Shield hit', 'back:parry': 'Parry', 'back:hurt': 'Hurt', 'back:beaten': 'Beaten', 'back:rise': 'Gets up', 'back:jump': 'Jump', 'back:dodge-left': 'Dodge left', 'back:dodge-right': 'Dodge right', 'back:aim': 'Aim', 'back:shoot': 'Shoot', 'back:holster': 'Put it back', 'back:light': 'Light a cannon', 'back:look-left': 'Look left', 'back:cheer': 'Cheer' },
  'Climbing and falling': { fall: 'Falling short', edge: 'Hits the edge', hang: 'Hanging', climb: 'Climb out', climbsea: 'Out of the sea', grab: 'Grab the rope', swing: 'Swing', letgo: 'Let go' },
  'Getting hurt': { hurt: 'Hurt', hurtsword: 'Hurt, with sword', 'w1-hurt': 'Hurt, World 1', lie: 'Lying', getup: 'Gets up', shot: 'Shot', blasted: 'Blown up', bitten: 'Bitten', egged: 'Egg on the head', soaked: 'Wet', beaten: 'Beaten', 'w1-beaten': 'Beaten, World 1' },
  'All the rest': { bottle: 'Throw a bottle', cracker: 'Throw a cracker', robbed: 'Hat is stolen', catch: 'Catches the hat', pickup: 'Picks it up', bare: 'No hat', duck: 'Duck', dodge: 'Dodge', ears: 'Covers ears', love: 'In love', confused: 'Confused', cheer: 'Cheer', cheersword: 'Cheer with sword' },
};
let who = ['desert-man', 'desert-woman'], move = 'runsword', t = 0, last = 0, playing = true, speed = 1, big = true, back = false, bones = false;
Object.keys(D).forEach((k) => { img[k] = new Image(); img[k].src = `img/${k}.webp`; });
['a', 'b'].forEach((id, n) => { $(id).innerHTML = Object.keys(NAMES).map((k) => `<option value="${k}">${NAMES[k]}</option>`).join(''); $(id).value = who[n]; $(id).onchange = (e) => { who[n] = e.target.value; marks(); }; });
// the heroes of the live game have only the moves that are in it: anything else is shown by the rig
const rig = (k) => k.replace('drawn', 'knight').replace('live', 'pirate');
const heroOf = (k) => (move.startsWith('back:') ? `back-${rig(k)}` : D[k].moves[move] ? k : rig(k));
const moveOf = (k) => D[k].moves[move] || D[`drawn-${k.split('-')[1]}`].moves[move];
const source = (k) => (D[k].moves[move] ? k : `drawn-${k.split('-')[1]}`);
function list() {
  $('lists').innerHTML = Object.entries(LISTS).map(([h, l]) => `<h2>${h}</h2><div class="moves">${Object.entries(l).filter(([m]) => D[m.startsWith('back:') ? 'back-pirate-man' : 'pirate-man'].moves[m]).map(([m, n]) => `<button data-m="${m}" aria-pressed="${m === move}">${n}</button>`).join('')}</div>`).join('');
}
$('lists').onclick = (e) => { const b = e.target.closest('[data-m]'); if (!b) return; move = b.dataset.m; t = 0; document.querySelectorAll('[data-m]').forEach((q) => q.setAttribute('aria-pressed', q === b)); };
const toggle = (id, fn) => ($(id).onclick = (e) => { const on = fn(); if (typeof on === 'boolean') e.target.setAttribute('aria-pressed', on); });
const marks = () => document.querySelectorAll('[data-o]').forEach((b) => b.setAttribute('aria-pressed', who[0] === `${b.dataset.o}-man` && who[1] === `${b.dataset.o}-woman`));
$('quick').onclick = (e) => { const o = e.target.dataset.o; if (!o) return; who = [`${o}-man`, `${o}-woman`]; $('a').value = who[0]; $('b').value = who[1]; marks(); };
const step = (d) => { const n = +$('at').max + 1; $('at').value = (+$('at').value + d + n) % n; $('at').oninput({ target: $('at') }); };
$('prev').onclick = () => step(-1); $('next').onclick = () => step(1);
toggle('play', () => { playing = !playing; $('play').textContent = playing ? 'Playing' : 'Stopped'; return playing; });
toggle('speed', () => { speed = { 1: 0.5, 0.5: 0.2, 0.2: 1 }[speed]; $('speed').textContent = `Speed ${speed}×`; });
toggle('size', () => { big = !big; $('size').textContent = big ? 'Large' : 'Size in the game'; });
toggle('turn', () => (back = !back));
toggle('bones', () => (bones = !bones));
$('at').oninput = (e) => { playing = false; $('play').textContent = 'Stopped'; $('play').setAttribute('aria-pressed', false); const m = moveOf(source(heroOf(who[0]))); t = m.ms.slice(0, +e.target.value).reduce((a, b) => a + b, 0) + 1; };
const W = 170, H = 158, X = 85, FOOT = 148;
function draw(now) {
  if (playing) t += Math.min(60, now - last) * speed;
  last = now;
  document.querySelectorAll('.box').forEach((box, n) => {
    const c = box.firstChild, k = source(heroOf(who[n])), S = D[k], m = S.moves[move], all = m.ms.reduce((a, b) => a + b, 0), hold = m.loop ? 0 : 500;
    let u = t % (all + hold), i = 0; while (i < m.ms.length - 1 && u >= m.ms[i]) u -= m.ms[i++];
    if (n === 0) { $('at').max = m.ms.length - 1; if (playing) $('at').value = i; $('say').textContent = `Picture ${i + 1} of ${m.ms.length}, ${m.ms[i]} ms`; const s = `${S.says ? S.says[S.held[m.f[i]]] : ''}`; if ($('held').textContent !== s) $('held').textContent = s; }
    const z = big ? 3 : 1; c.width = W * z; c.height = H * z; box.classList.toggle('small', !big); c.style.width = big ? '' : `${W * 0.7234 * (innerWidth < 500 ? innerWidth / 390 : 1)}px`;
    const p = c.getContext('2d'), f = m.f[i]; p.imageSmoothingEnabled = false; p.scale(z, z); p.translate(X, FOOT); if (back) p.scale(-1, 1);
    const hang = /edge|hang|climb/.test(move) ? -10 : 0; p.translate(hang, 0);
    if (S.frames) { const q = S.frames[f]; if (q) p.drawImage(img[k], q[0], q[1], q[2], q[3], q[4], q[5], q[2], q[3]); } else {
      p.drawImage(img[k], (f % S.cols) * S.w, Math.floor(f / S.cols) * S.h, S.w, S.h, -S.x, -S.foot, S.w, S.h);
      if (bones && S.bones) { const j = S.bones[f], at = (a) => [j[a * 2], j[a * 2 + 1]]; [['#ffe14d', 0, 1], ['#ff5d5d', 0, 2, 3, 4], ['#5dc8ff', 0, 5, 6, 7], ['#ff9b3d', 1, 8, 9], ['#7dff8a', 1, 10, 11]].forEach(([col, ...l]) => { p.strokeStyle = p.fillStyle = col; p.lineWidth = 1; p.beginPath(); l.forEach((a, v) => p[v ? 'lineTo' : 'moveTo'](...at(a))); p.stroke(); l.forEach((a) => p.fillRect(at(a)[0] - 1.5, at(a)[1] - 1.5, 3, 3)); }); }
    }
  });
  requestAnimationFrame(draw);
}
list(); marks(); requestAnimationFrame((n) => { last = n; draw(n); });
