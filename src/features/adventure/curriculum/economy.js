// Coins, experience, items, titles and the length of a session.

// Rewards, prices, lengths, timers. All balance numbers are here.
export const CH_ECON = {
  questions: { lesson: 20, throwback: 10, time: 12 }, // verb and word lessons ask everything they teach, up to 20 at a time
  timeAttackSeconds: 100,
  // A shortcut: two tries for nothing, then a try costs coins (by the difficulty of the world).
  shortcut: { questions: 25, freeTries: 2, price: [30, 45, 60] },
  // Treasure at the end of a side trip, once each: coins (by difficulty) and, for the second of a world, an item.
  chest: { coins: [40, 50, 60], items: ['potion', 'elimination', 'skip', 'time'], bonus: { 'bonus:castle': 'skip', 'bonus:mine': 'elimination', 'bonus:skull': 'time' } },
  xp: { firstCorrect: 10, repeat: 2, lessonBonus: 50 },
  coins: { session: 10, perNewCorrect: 1, lessonBonus: 25, timeAttack: 40, timeBonusPer10s: 2, replayFactor: 0.25 },
  boss: {
    mini: { questions: 15, seconds: 180, xp: 80, coins: 120 },
    final: { questions: 20, seconds: 240, xp: 150, coins: 250 },
    regional: { questions: 15, seconds: 180, xp: 60, coins: 100 },
    roaming: { questions: 20, seconds: 240, xp: 90, coins: 150 },
  },
  ranks: [
    { xp: 0, en: 'Beginner', es: 'Principiante' },
    { xp: 200, en: 'Apprentice', es: 'Aprendiz' },
    { xp: 600, en: 'Adept', es: 'Experto' },
    { xp: 1400, en: 'Expert', es: 'Especialista' },
    { xp: 3000, en: 'Master', es: 'Maestro' },
  ],
  // Overall titles count finished lessons.
  titles: [
    { min: 0, en: 'Traveller', es: 'Viajero' },
    { min: 5, en: 'Explorer', es: 'Explorador' },
    { min: 20, en: 'Adventurer', es: 'Aventurero' },
    { min: 50, en: 'Veteran', es: 'Veterano' },
    { min: 100, en: 'Hero', es: 'Héroe' },
    { min: 150, en: 'Legend', es: 'Leyenda' },
  ],
  items: {
    potion: { price: 30, icon: '\uD83E\uDDEA', en: 'Health potion', es: 'Poción de salud', descEn: 'Restores one life (never above three).', descEs: 'Recupera una vida (nunca más de tres).' },
    elimination: { price: 40, icon: '\uD83E\uDE84', en: 'Elimination spell', es: 'Hechizo de eliminación', descEn: 'Removes two wrong tiles from the current question.', descEs: 'Elimina dos fichas incorrectas de la pregunta actual.' },
    skip: { price: 25, icon: '\uD83D\uDCDC', en: 'Skip scroll', es: 'Pergamino de salto', descEn: 'Skips the current question. It does not count as answered correctly.', descEs: 'Salta la pregunta actual. No cuenta como acertada.' },
    time: { price: 35, icon: '\u231B', en: 'Time extension', es: 'Prórroga de tiempo', seconds: 20, descEn: 'Adds 20 seconds in a timed challenge.', descEs: 'Añade 20 segundos en un desafío con reloj.' },
  },
};
export const CH_ITEM_ORDER = ['potion', 'elimination', 'skip', 'time'];
export const CH_SESSION_MAX = 20; // a lesson with more questions than this takes several sessions
export const CH_SESSION_LONG = 10; // ... of ten questions each
