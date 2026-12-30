// The tune of the Kraken, in the way of the first world's set (_audio-studio/compositions): a storm at sea, six in a bar, that one can sing.
import { tune } from '../_audio-studio/compositions/compose.js';

export const KRAKEN_TUNES = [
  tune({ id: 'W2-KRAKEN-01', name: 'What sleeps below', like: 'A shanty in a storm: fiddle over a heavy sea, horns when it rises', m: 3, bpm: 204, form: 'aAbBcCAB', lead: 'fiddle', second: 'horn', chords: 'strum6', strum: 'mandolin', bass: 'ride', low: 'growl', drums: 'ride', echo: 0.12, in: { c: { lead: 'horn', strum: 'organ' } },
    ca: 'Dm Dm C Dm F C A Dm', a: 'Dq Fe Aq Fe | D\'q C\'e Ad | Gq Ee Cq Ee | Fz Es De Ad | C\'q Ae Fq Ae | Gq Ee Ez Fs Ge | Aq Ge Eq C#e | Dd Dd',
    cb: 'Bb F Gm Dm Bb F Gm A', b: 'D\'q Bbe Fq Bbe | C\'q Ae Fd | Bbq Ge Dq Ge | Aq Fe Dd | D\'z E\'s F\'e D\'q Bbe | C\'z Bbs Ae Fq Ae | Gq Ae Bbq D\'e | C#\'d Ad',
    cc: 'Dm Eb Dm A Gm Dm Eb A', c: 'Dd Ad | Gq Ge Ebd | Fq Ee Dd | C#q Ee Ad | Gd D\'d | Aq Ge Fq De | Ebq Ge Bbq Ge | Aq Ge Eq C#e' }),
];
// Skull Island: a duel by moonlight, two in the bar, quick and proud; the horn answers the fiddle.
export const SKULL_TUNES = [
  tune({ id: 'W2-SKULL-01', name: 'The king has no grave', like: 'A sword dance in the minor: quick steps, a proud turn, and an organ out of the vault', m: 4, bpm: 148, form: 'aAbBcAB', lead: 'fiddle', second: 'horn', chords: 'gallop', strum: 'mandolin', bass: 'drive', low: 'growl', drums: 'ride', echo: 0.14, in: { c: { lead: 'horn', strum: 'organ', chords: 'long' } },
    ca: 'Em Em C B7 Em G Am,B7 Em', a: "Eq Ee F#e Gq Bq | Ae Ge F#e Ge Eh | Eq Ge Be C'q Be Ae | Be Ae Ge F#e D#h | Eq Ee F#e Gq Bq | D'e C'e Be Ae Bh | C'e Be Ae Ge F#e Ge Ae F#e | Eq B,q Eh",
    cb: 'G D Em Bm C G Am B7', b: "Bz Bs Be Ae Gq D'q | Az As Ae Ge F#q D'q | Gz Gs Ge F#e Eq Bq | F#h Be Ae F#q | E'z D's C'e Be C'q Gq | D'z C's Be Ae Bq Gq | Ae Be C'e Ae E'q C'q | Bq F#q D#h",
    cc: 'Em F Em B7 Am Em F B7', c: "Eh Bh | Ad Ge Fh | Ge F#e Ee Ge Bh | F#d Ge F#h | C'h Ah | Bd Ae Gh | Aq Ge Fe Ch | D#q F#q Bh" }),
];
