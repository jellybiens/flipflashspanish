// Who walks through the arcade lessons: for now a plain knight. Everything outside this file only knows the names of the
// poses, so another character can take over: one drawing of 48 by 56 with the feet at 24, 54, and in arcade.css how each
// part moves in each pose ([data-pose] .k-arm and so on).

export const CH_CHARACTER = { width: 48, height: 56, feet: [24, 54] };
export const CH_POSES = ['idle', 'walk', 'jump', 'fall', 'sunk', 'climb', 'recover', 'stumble', 'cheer', 'attack', 'dodge', 'hurt', 'down', 'lying', 'spent', 'kneel', 'rise', 'guard', 'parry', 'cover', 'march', 'notice'];

const chPart = (name, ...rects) => `<g class="k-${name}">${rects.map(([fill, ...boxes]) => boxes.map((b) => { const [x, y, w, h] = b.split(' '); return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`; }).join('')).join('')}`;
const chKnight = () =>
  '<svg viewBox="0 0 48 56" shape-rendering="crispEdges"><g class="k-all">' +
  chPart('leg k-back', ['#3b4658', '18 34 6 14'], ['#262f3d', '18 47 9 7']) + '</g>' +
  chPart('leg k-front', ['#5c6b82', '25 34 6 14'], ['#8896ab', '26 38 4 4'], ['#333f52', '25 47 9 7']) + '</g>' +
  '<g class="k-torso">' +
  chPart('shield', ['#22365e', '30 21 7 14', '31 35 5 2'], ['#e9c04e', '32 24 3 8']) + '</g>' +
  chPart('chest', ['#2f5fae', '16 19 16 15'], ['#4b80d3', '16 19 12 3'], ['#f2d061', '22 23 5 6'], ['#5a3a22', '16 31 16 3'], ['#e9c04e', '23 31 4 3']) + '</g>' +
  chPart('head', ['#d8373b', '12 2 9 4', '10 5 6 7'], ['#a8202b', '10 10 3 5'], ['#c3ccd9', '16 5 17 14'], ['#eef3f9', '18 6 8 2'], ['#8b98ab', '16 16 17 3', '16 5 2 11'], ['#1c2430', '24 10 9 4'], ['#ffffff', '28 11 2 2']) + '</g>' +
  chPart('arm', ['#8b98ab', '18 20 6 7'], ['#c3ccd9', '18 20 6 3', '19 26 5 6'], ['#6b4a2c', '19 31 5 5']) +
  chPart('sword', ['#5a3a22', '16 32 8 3'], ['#e9c04e', '24 28 3 11'], ['#dfe7f0', '27 32 17 3', '44 33 2 1'], ['#ffffff', '27 32 16 1']) + '</g></g>' +
  '</g></g>' +
  '<g class="k-stars"><rect x="8" y="0" width="3" height="3" fill="#ffe26a"/><rect x="24" y="-4" width="3" height="3" fill="#fff"/><rect x="38" y="1" width="3" height="3" fill="#ffe26a"/></g></svg>';

export function chMakeCharacter(pose = 'idle') {
  const e = document.createElement('div');
  e.className = 'ar-knight';
  e.dataset.pose = pose;
  e.innerHTML = chKnight();
  return e;
}
