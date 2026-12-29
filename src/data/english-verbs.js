// English verb forms and meanings that no rule can give.

// ---- English prompts for conjugation questions ("She has", "We will speak") ----
// Built from the English meaning stored with each verb; only the first meaning is used.
export const CH_EN_IRREG = {
  be: ['was', 'been'], have: ['had', 'had'], do: ['did', 'done'], go: ['went', 'gone'], make: ['made', 'made'], say: ['said', 'said'],
  see: ['saw', 'seen'], give: ['gave', 'given'], take: ['took', 'taken'], know: ['knew', 'known'], think: ['thought', 'thought'],
  come: ['came', 'come'], find: ['found', 'found'], bring: ['brought', 'brought'], hold: ['held', 'held'], keep: ['kept', 'kept'],
  get: ['got', 'got'], set: ['set', 'set'], put: ['put', 'put'], leave: ['left', 'left'], win: ['won', 'won'], lose: ['lost', 'lost'],
  send: ['sent', 'sent'], build: ['built', 'built'], buy: ['bought', 'bought'], pay: ['paid', 'paid'], feel: ['felt', 'felt'],
  begin: ['began', 'begun'], grow: ['grew', 'grown'], fall: ['fell', 'fallen'], hear: ['heard', 'heard'], read: ['read', 'read'],
  write: ['wrote', 'written'], run: ['ran', 'run'], swim: ['swam', 'swum'], drive: ['drove', 'driven'], sleep: ['slept', 'slept'],
  wake: ['woke', 'woken'], eat: ['ate', 'eaten'], drink: ['drank', 'drunk'], sing: ['sang', 'sung'], speak: ['spoke', 'spoken'],
  break: ['broke', 'broken'], mean: ['meant', 'meant'], meet: ['met', 'met'], lead: ['led', 'led'], spend: ['spent', 'spent'],
  sell: ['sold', 'sold'], tell: ['told', 'told'], throw: ['threw', 'thrown'], understand: ['understood', 'understood'], teach: ['taught', 'taught'], forget: ['forgot', 'forgotten'],
  let: ['let', 'let'], cut: ['cut', 'cut'], become: ['became', 'become'], wear: ['wore', 'worn'], show: ['showed', 'shown'], cost: ['cost', 'cost'],
  learn: ['learned', 'learned'], die: ['died', 'died'], hug: ['hugged', 'hugged'], stop: ['stopped', 'stopped'],
  choose: ['chose', 'chosen'], draw: ['drew', 'drawn'], fly: ['flew', 'flown'], hurt: ['hurt', 'hurt'], sit: ['sat', 'sat'], steal: ['stole', 'stolen'],
  spin: ['spun', 'spun'], prefer: ['preferred', 'preferred'], travel: ['travelled', 'travelled'],
};
export const CH_EN_DOUBLE = ['spin', 'sit', 'run', 'swim', 'put', 'cut', 'set', 'get', 'win', 'begin', 'forget', 'hug', 'stop', 'prefer', 'travel', 'let'];
// Meanings for the adventure where the list gives too few, or one that doesn't fit every form.
// Used only while the verb still has the meaning it came with, so the learner's own wording wins.
// One meaning is asked at a time. The first two take turns, further ones are only told after the answer.
export const CH_VERB_MEANING = {
  hacer: ['to make / to do', 'to do / to make'],
  poder: ['to be able', 'can / to be able to'],
  decir: ['to say', 'to say / to tell'],
  deber: ['to have to / must', 'to have to'],
  dejar: ['to leave', 'to leave / to let'],
  mirar: ['to watch', 'to look at / to watch'],
  ganar: ['to win', 'to win / to earn'],
  probar: ['to taste', 'to try / to taste'],
  quedar: ['to remain / stay / arrange', 'to stay / to remain / to arrange'],
};
// Meanings the list came with that were wrong. Lists saved on phones still have them: see services/words.js.
export const WRONG_VERB_MEANINGS = { llamar: 'to be called', conocer: 'to meet up', tirar: 'to pull', ser: 'to be (always)', estar: 'to be (temporal)', informar: 'to report', establecer: 'to set' };
// Verbs that make unnatural questions in a given tense ("I am knowing", "Be able!").
export const CH_THIRD_ONLY = ['gustar', 'costar', 'suceder', 'significar', 'llover', 'nevar', 'doler', 'funcionar'];
export const CH_IT_ONLY = ['llover', 'nevar']; // and with these not even "they"
