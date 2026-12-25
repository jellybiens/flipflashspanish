// What a learner has not met yet because it is taught on a road that was left aside (chLeft).

import { chVerbForms } from '../../../core/verb-forms.js';
import { chAdjForms } from '../../../core/word-items.js';
import { CH_PROG } from '../../../data/tense-progression.js';
import { chCurriculum, chGroupRows, chLeft, chLesson, chLessonCats, chLessonIds, chPassed } from '../rules/lessons.js';
import { chItemKnown } from '../save.js';

const chWords = (t) => t.toLowerCase().replace(/[¿?¡!.,]/g, '').split(' ').filter(Boolean);
// The words of a word lesson, in all their forms, without the article.
const chLessonWords = (l) => chLessonCats(l).flatMap((c) => c.cat.items.flatMap((i) => (i.esAlts || [i.es]).flatMap((es) => {
  const bare = es.toLowerCase().replace(/^(el|la|los|las) /, '');
  return chWords(bare).concat(c.deck === 'adjectives' ? chAdjForms(bare) : [`${bare}s`, `${bare}es`]);
})));
// Says of a question whether everything in it was met. Null when no road was left aside: then everything was.
export function chMetTest() {
  const left = chCurriculum().order.filter(chLeft).map(chLesson);
  if (!left.length) return null;
  const passed = chCurriculum().order.filter(chPassed).map(chLesson);
  const verbs = new Set(left.filter((l) => l.group).flatMap((l) => chGroupRows(l.group).map((r) => r[0])));
  const forms = new Set(left.filter((l) => !l.group).flatMap(chLessonIds)); // irregular tenses and the like
  passed.filter((l) => !l.group).flatMap(chLessonIds).forEach((id) => forms.delete(id));
  const words = new Set(left.filter((l) => l.kind === 'words').flatMap(chLessonWords));
  passed.filter((l) => l.kind === 'words').flatMap(chLessonWords).forEach((w) => words.delete(w));
  const tracks = Object.values(CH_PROG.tenses).map((t) => t.track).filter((t) => t !== 'inf');
  left.filter((l) => l.group).flatMap((l) => chGroupRows(l.group)).forEach((row) => {
    words.add(row[0]);
    tracks.forEach((t) => chVerbForms(t, row).forEach((f) => !f[0].includes(' ') && words.add(f[0])));
  });
  return (i) => chItemKnown(i) || (i.kind === 'sentence' ? !chWords(i.es).some((w) => words.has(w)) : i.cat ? true : !verbs.has(i.inf) && !forms.has(i.id));
}
