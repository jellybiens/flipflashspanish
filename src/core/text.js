// Small tools for text and lists.

export const chCap = (s) => (s ? s.replace(/^([\u00bf\u00a1]*)(.)/, (_, mark, c) => mark + c.toUpperCase()) : s);
// Comparison form: lower case, no accents, punctuation or leading article, so
// "La puerta" / "puerta" or "to eat" / "eat" count as the same answer.
export const chNorm = (s) =>
  String(s)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[\u00bf?\u00a1!.,]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^(the|a|an|some|to|el|la|los|las|un|una|unos|unas)\s+/, '');
export const chArticle = (s) => {
  const m = /^(el|un)\s|^(la|una)\s|^(los|unos)\s|^(las|unas)\s/i.exec(s);
  return m ? (m[1] ? 'm' : m[2] ? 'f' : m[3] ? 'mp' : 'fp') : '';
};
export const chShuffle = (list) => {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

export const plain = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
// ---- Word tiles ----
// The answer is built from single words. Tiles = the words of the right answer plus a few
// words taken from the plausible wrong answers (wrong pronoun, wrong ending, wrong article...).
export const chWords = (t) => String(t).replace(/[¿?¡!…,]/g, '').split(/\s+/).filter(Boolean);
export const chOnce = (list) => list.filter((x, i) => list.findIndex((y) => y.toLowerCase() === x.toLowerCase()) === i);
export const chLower = (list) => list.map((w) => w.toLowerCase());
export const chSameWords = (a, b) => a.length === b.length && a.every((w, i) => w === b[i]);
export const chBare = (s) => s.normalize('NFD').replace(/[\u0300\u0301]/g, '').normalize('NFC');
export const chLast = (s) => s.split(' ').pop().toLowerCase();

export const chPick = (list) => list[Math.floor(Math.random() * list.length)];
