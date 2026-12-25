// Chance that gives the same result every time for the same words, for scenery and bosses.

export const chHash = (s) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  h ^= h >>> 15;
  return h >>> 0;
};
export const chRnd = (s, i) => (chHash(s + ':' + i) % 10007) / 10007;
