// The tune of the Kraken, in the way of the first world's set (_audio-studio/compositions): a storm at sea, six in a bar, that one can sing.
import { tune } from '../_audio-studio/compositions/compose.js';

export const KRAKEN_TUNES = [
  tune({ id: 'W2-KRAKEN-01', name: 'What sleeps below', like: 'A shanty in a storm: fiddle over a heavy sea, horns when it rises', m: 3, bpm: 204, form: 'aAbBcCAB', lead: 'fiddle', second: 'horn', chords: 'strum6', strum: 'mandolin', bass: 'ride', low: 'growl', drums: 'ride', echo: 0.12, in: { c: { lead: 'horn', strum: 'organ' } },
    ca: 'Dm Dm C Dm F C A Dm', a: 'Dq Fe Aq Fe | D\'q C\'e Ad | Gq Ee Cq Ee | Fz Es De Ad | C\'q Ae Fq Ae | Gq Ee Ez Fs Ge | Aq Ge Eq C#e | Dd Dd',
    cb: 'Bb F Gm Dm Bb F Gm A', b: 'D\'q Bbe Fq Bbe | C\'q Ae Fd | Bbq Ge Dq Ge | Aq Fe Dd | D\'z E\'s F\'e D\'q Bbe | C\'z Bbs Ae Fq Ae | Gq Ae Bbq D\'e | C#\'d Ad',
    cc: 'Dm Eb Dm A Gm Dm Eb A', c: 'Dd Ad | Gq Ge Ebd | Fq Ee Dd | C#q Ee Ad | Gd D\'d | Aq Ge Fq De | Ebq Ge Bbq Ge | Aq Ge Eq C#e' }),
];
