// Which questions of a session are heard instead of read, and what the ear has learned.

import { LISTENING, chanceOf, makeHeard, soundOf, wordsSaid } from '../../../core/listening.js';
import { isLatin } from '../../../core/region.js';
import { chVerbForms, chVerbRows } from '../../../core/verb-forms.js';
import { chAdjForms } from '../../../core/word-items.js';
import { settings } from '../../../services/settings.js';
import { Speech } from '../../../services/speech.js';
import { chCurriculum, chLesson, chLessonCats, chLessonDone, chLessonIds, chWorldById } from '../rules/lessons.js';
import { chHeardState } from '../rules/listening.js';
import { chData, chDev, chItemKnown } from '../save.js';
import { chWordPool } from './session.js';

const chTokens = (t) => t.toLowerCase().replace(/[¿?¡!.,]/g, '').split(' ').filter(Boolean);
// Words that no lesson asks for by themselves, because they stand in every sentence.
const CH_SMALL = 'el la los las un una unos unas al del yo tú vos él ella usted nosotros nosotras vosotros vosotras ellos ellas ustedes me te se nos os le les y e o u a de no'.split(' ');
// Every word that was answered right at least once, or that a shortcut has covered, in the forms it takes.
function chHeardWords() {
  const out = new Set(CH_SMALL), ids = new Set(), rows = new Map(chVerbRows().map((r) => [r[0], r]));
  const add = (es, forms) => es.forEach((w) => {
    const word = w.toLowerCase().replace(/^(el|la|los|las) /, '');
    chTokens(word).concat(forms ? chAdjForms(word) : [`${word}s`, `${word}es`]).forEach((x) => out.add(x));
  });
  Object.entries(chData.decks).forEach(([deck, d]) => deck !== 'sentences' && Object.values((d && d.done) || {}).forEach((l) => Array.isArray(l) && l.forEach((id) => ids.add(id))));
  Object.keys(chData.skipped).map(chLesson).filter(Boolean).forEach((l) => {
    chLessonIds(l).forEach((id) => ids.add(id));
    if (l.kind === 'words') chLessonCats(l).forEach((c) => c.cat.items.forEach((i) => ids.add(i.id)));
  });
  chWordPool().filter((i) => ids.has(i.id)).forEach((i) => add(i.esAlts || [i.es], i.kind === 'adjective'));
  ids.forEach((id) => {
    const [track, inf, at] = id.split(':'), row = rows.get(inf);
    if (!row) return;
    if (track === 'inf') return void out.add(inf.replace(/^\*/, ''));
    const form = chVerbForms(track, row)[at];
    if (form) chTokens(form[0]).forEach((w) => out.add(w));
  });
  return out;
}

// The kinds of session, as the shares are listed.
const chShareOf = (l) => ({ words: 'words', verbs: 'verbs', mix: 'mix', say: 'mix', cut: 'cut', throwback: 'review', time: 'time' })[l.kind] || 'tenses';
// The first word lesson has been finished, or passed over by a shortcut. Before that there is nothing to listen for.
const chOpenToHear = () => chDev() || chCurriculum().order.some((id) => chLesson(id).kind === 'words' && (chLessonDone(id) || chData.skipped[id]));
// Somebody would be asked to listen, but there is no voice that could speak to them.
export const chNoVoice = () => settings.listening && chOpenToHear() && Speech.spanish() === false;

// The hooks of a session (core/session.js). kind: a lesson, 'endless' or 'boss'; world: its number
export function chHearing(kind, world) {
  const set = LISTENING, share = set.share[typeof kind === 'string' ? kind : chShareOf(kind)], n = kind.worldN || (chWorldById(world) || {}).n || 1;
  if (!share || !settings.listening || !Speech.spanish() || !chOpenToHear()) return {};
  const timed = kind === 'boss' || kind.kind === 'time', most = Math.floor(set.most[Math.min(n, set.most.length) - 1] * (timed ? set.timed : 1));
  const fresh = new Set();
  let words = null, last = false;
  const known = (item) => {
    if (chDev() || chItemKnown(item)) return true;
    if (item.kind !== 'sentence') return false;
    words = words || chHeardWords();
    return chTokens(item.es).every((w) => words.has(w));
  };
  // a word by itself that sounds like another one (botar, votar) can't be told by the ear
  const alone = (item, s) => item.kind === 'sentence' || item.kind === 'conj' || !s.pool.some((p) => p.es !== item.es && soundOf(p.es, isLatin()) === soundOf(item.es, isLatin()));
  return {
    // which way it is asked when it is heard: en2es is built in Spanish, es2en in English
    hear(item, dir, s) {
      const was = last;
      last = false;
      // what is new is heard only when it comes again, after it was answered right; so few can be that they are more often
      const sure = known(item);
      if (!sure) fresh.add(item.id);
      if (was || s.quiet) return null;
      if ((kind === 'boss' && item.kind !== 'sentence') || !(sure || s.done.has(item.id)) || wordsSaid(item.es) > most) return null;
      const ways = ['en2es', 'es2en'].filter((w) => (!dir || w === dir) && (w === 'en2es' || (n >= set.english && alone(item, s))));
      if (!ways.length) return null;
      // so many that the share comes out although no two follow each other; in a review rather what the ear doesn't know yet
      const way = ways[Math.floor(Math.random() * ways.length)], weak = kind.kind === 'throwback' ? { unseen: 1.4, learning: 1.6, familiar: 0.8, mastered: 0.4 }[chHeardState(item.id, way === 'en2es' ? 'es' : 'en')] : 1;
      return Math.random() < (!fresh.has(item.id) ? Math.min(0.9, chanceOf(share) * weak) : set.again) ? way : null;
    },
    heard: (q) => (last = makeHeard(q, isLatin())),
  };
}
