// Questions that are heard: what sounds the same, and how a question that is read becomes one that is listened to.

// How many of the questions that can be heard are heard (features/adventure/questions/listening.js, core/learn/heard.js), never two in a row.
export const LISTENING = {
  share: { words: 0.15, verbs: 0.2, tenses: 0.2, mix: 0.25, cut: 0.2, review: 0.3, time: 0.2, endless: 0.25, boss: 0.15, learn: 0.2 },
  most: [5, 7, 7, 9, 9, 9, 11, 11, 14, 14], // words that are said at once, by the world
  english: 2, // from this world on one also builds in English what was said
  again: 0.5, // a new word that comes a second time in its lesson
  timed: 0.7, // against the clock they are that much shorter
};
// The chance for each question that comes out at this share although none follows another.
export const chanceOf = (share) => share / (1 - share);

const ONE_BEAT = /^[^aeiouáéíóúü]*[aeiouáéíóúü]{1,2}[^aeiouáéíóúü]*$/; // sí and si, él and el, más and mas: only the eye tells them apart
const ASKING = { qué: 'que', quién: 'quien', quiénes: 'quienes', cómo: 'como', cuándo: 'cuando', dónde: 'donde', cuál: 'cual', cuáles: 'cuales', cuánto: 'cuanto', cuánta: 'cuanta', cuántos: 'cuantos', cuántas: 'cuantas', adónde: 'adonde', sólo: 'solo' };
const bare = (w) => w.replace(/[áéíóú]/g, (c) => 'aeiou'['áéíóú'.indexOf(c)]);

// A Spanish word as one hears it: two that give the same are told apart by spelling alone. The stress stays (hablo, habló).
// B and V are one sound everywhere, H is none, LL is Y for most; in Latin America Z and soft C are S.
export function soundOf(word, latin) {
  let w = word.toLowerCase().replace(/[¿?¡!.,;:…"“”]/g, '');
  w = ASKING[w] || (ONE_BEAT.test(w) ? bare(w) : w);
  const soft = latin ? 's' : 'θ';
  return w.replace(/ch/g, 'č').replace(/h/g, '').replace(/v/g, 'b').replace(/ll/g, 'y').replace(/y$/, 'i')
    .replace(/qu(?=[eéií])/g, 'k').replace(/c(?=[eéií])/g, soft).replace(/z/g, soft).replace(/c/g, 'k')
    .replace(/g(?=[eéií])/g, 'j').replace(/gu(?=[eéií])/g, 'g').replace(/ü/g, 'u').replace(/x/g, 'ks');
}
export const soundsLike = (a, b, latin) => a.length === b.length && a.every((w, i) => soundOf(w, latin) === soundOf(b[i], latin));

// How many words are said.
export const wordsSaid = (text) => text.replace(/[¿?¡!.,;:…]/g, '').split(/\s+/).filter(Boolean).length;

// q: a question as it is read (session.js). In Spanish one builds exactly what was said; in English everything counts that counts
// when it is read. Gives false, and leaves q alone, when it can't be asked fairly.
export function makeHeard(q, latin) {
  const spanish = q.dir === 'en2es', text = spanish ? q.correctText : q.prompt;
  if (!text || /→|___|…|\//.test(text)) return false;
  const was = { accepted: q.accepted, tiles: q.tiles, asides: q.asides, note: q.note };
  if (spanish) {
    const said = q.accepted[0], right = q.tiles.filter((t) => t.correct);
    if (!soundsLike(text.split(/\s+/), said.flatMap((w) => w.split(' ')), latin)) return false; // the tiles have to be what is said
    const taken = right.map((t) => soundOf(t.text, latin));
    q.tiles = q.tiles.filter((t) => {
      if (t.correct) return true;
      const sound = soundOf(t.text, latin);
      return !taken.includes(sound) && taken.push(sound);
    });
    if (q.tiles.length === right.length) {
      q.tiles = was.tiles;
      return false;
    }
    // where two words of the answer sound alike (tú, tu) either may stand in either place
    let ways = [[]];
    said.forEach((w) => {
      const same = [...new Set(right.map((t) => t.text).filter((x) => soundOf(x, latin) === soundOf(w, latin)))];
      ways = ways.flatMap((way) => same.map((x) => [...way, x])).slice(0, 64);
    });
    q.accepted = [said, ...ways.filter((way) => way.join(' ') !== said.join(' ') && way.every((w) => way.filter((x) => x === w).length <= right.filter((t) => t.text === w).length))];
    q.asides = [];
    q.note = null;
  }
  q.hear = { in: spanish ? 'es' : 'en', es: text, en: spanish ? q.prompt : q.correctText, was };
  q.answerMode = 'build'; // a slip of the finger is no answer: there is always a Check
  return true;
}
// The same question to read. Nothing is lost by it.
export function makeRead(q, answerMode) {
  if (!q.hear || q.answered) return false;
  Object.assign(q, q.hear.was, { hear: null, answerMode, built: [] });
  return true;
}

// ---- What the ear knows, apart from what the eye knows ----
// A record is [tries, right, day of the last one, days with a right one, wrong ones in a row].
export const EAR = ['unseen', 'learning', 'familiar', 'mastered'];
export function earRecord(old, right, day) {
  const [tries, good, last, days, wrong] = old || [0, 0, 0, 0, 0], fresh = !(old && old[5] === day);
  return [tries + 1, good + (right ? 1 : 0), Math.max(day, last), days + (right && fresh ? 1 : 0), right ? 0 : wrong + 1, right ? day : (old && old[5]) || 0];
}
export const earState = (r) => (!r || !r[0] ? 'unseen' : r[4] || r[1] < 2 ? 'learning' : r[3] < 3 ? 'familiar' : 'mastered');
