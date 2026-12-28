// The music of the Medieval world: six tunes for each place, to choose from. All of them know the call of the world, D A G F E: up a
// fifth and back down in steps. Travelling it is whole, in the lessons it is hinted at, the minibosses bend it, the dragon breaks it.
import { tune } from './compose.js';

const T = (place, id, name, like, o) => tune({ id: `${place}-${id}`, name, like, ...o });
// what the learner liked best: a short call that steps down, the answer a third higher, and home again. The tunes 05 and 06 follow it
const TEST = 'Dq Fe Ee Dq A,q | Cq Ee De Cq G,q | A,e B,e Ce De Eq Cq | Dh A,q -q | Fq Ae Ge Fq Dq | Eq Ge Fe Eq Cq | De Ce B,e A,e G,q A,q | Dt -q';
const first = (() => {
  const notes = (text) => { let at = 0; return text.split(' ').map((w) => { const [n, d] = w.split(':'), it = [at, +d, n, 1]; at += +d; return n === '-' ? null : it; }).filter(Boolean); };
  const arp = (...l) => l.map(([a, b, c]) => `${a}:.5 ${b}:.5 ${c}:.5 ${b}:.5 `.repeat(2)).join('').trim();
  const D = ['D4', 'F4', 'A4'], Ch = ['C4', 'E4', 'G4'], A = ['A3', 'C4', 'E4'], G = ['G3', 'B3', 'D4'];
  return {
    id: 'OVERWORLD-05', name: 'The first test tune', like: 'The one from the first studio, note for note', bpm: 112, beats: 32, bars: 8,
    parts: [
      { who: 'flute', o: { w: 'tri', a: 0.025, r: 0.06, vib: [5, 0.006] }, v: 0.3, hold: 0.95, dec: 1.4, list: notes('D5:1 F5:.5 E5:.5 D5:1 A4:1 C5:1 E5:.5 D5:.5 C5:1 G4:1 A4:.5 B4:.5 C5:.5 D5:.5 E5:1 C5:1 D5:2 A4:1 -:1 F5:1 A5:.5 G5:.5 F5:1 D5:1 E5:1 G5:.5 F5:.5 E5:1 C5:1 D5:.5 C5:.5 B4:.5 A4:.5 G4:1 A4:1 D5:3 -:1') },
      { who: 'lute', o: { duty: 0.2, lp: [2200, 700] }, v: 0.1, hold: 2.2, dec: 0.22, list: notes(arp(D, Ch, A, D, D, Ch, G, D)) },
      { who: 'bass', o: { w: 'tri' }, v: 0.24, hold: 1, dec: 0.5, list: notes('D3:2 A2:2 C3:2 G2:2 A2:2 E3:2 D3:2 A2:2 D3:2 F3:2 C3:2 G2:2 G2:2 A2:2 D3:2 D3:2') },
    ],
    hits: Array.from({ length: 8 }, (_, i) => [[0, 'soft-low', 1], [2.5, 'soft-low', 1], [1, 'soft-tick', 1], [3, 'soft-tick', 1]].map(([b, what, v]) => [i * 4 + b, what, v])).flat(),
  };
})();
const OVER = [
  T('OVERWORLD', '01', 'The open road', 'Flute and lute, at an easy walk', { bpm: 104, lead: 'flute', second: 'reed', chords: 'broken', strum: 'lute', bass: 'half', drums: 'walk', echo: 0.2,
    ca: 'Dm G Dm C Dm G Am Dm', a: 'Dq Aq Ge Fe Eq | Gq Be Ae Gq Dq | Fq Ae Ge Fq Dq | Et Cq | Dq Aq Ge Fe Eq | Gq Be C\'e D\'h | C\'e Be Aq Ge Ee Cq | Dw',
    cb: 'F C G Dm Bb C Am Dm', b: 'Ad Ge Fq Aq | Gd Ee Ch | Bd Ae Gq Bq | Ah Fq Dq | D\'d C\'e Bbq Fq | C\'d Be Gq Eq | Ae Be C\'q Be Ae Ge Ee | Dt -q' }),
  T('OVERWORLD', '02', 'Banners in the wind', 'Horns and a march, proud', { bpm: 112, lead: 'horn', second: 'horn', chords: 'long', strum: 'organ', bass: 'walk', drums: 'march', echo: 0.12,
    ca: 'D D G A D Bm G A', a: 'Dh Ah | Ge F#e Ee F#e Dh | Bd Ae Gq Bq | At -q | Dh Ah | Bq Ae F#e D\'h | Bq Aq Gq F#q | Et -q',
    cb: 'G D Em Bm G D Em A', b: 'Bh D\'h | Ad F#e Dh | Ge Ae Bq Gq Eq | F#t -q | Bh D\'h | Ad F#e Aq D\'q | Be Ae Gq Ae Ge Eq | At C#q' }),
  T('OVERWORLD', '03', 'Miller\'s jig', 'Fiddle and whistle, a dance in six', { m: 3, bpm: 116, lead: 'fiddle', second: 'whistle', chords: 'broken', strum: 'lute', bass: 'half', drums: 'jig', echo: 0.1,
    ca: 'Dm Dm C C Dm Dm C Dm', a: 'De Fe Ae De Fe Ae | Ge Fe Ee Dq A,e | Ce Ee Ge Ce Ee Ge | Fe Ee Ce Eq Ce | De Fe Ae De Fe Ae | D\'e C\'e Ae Aq Ge | Ee Fe Ge Fe Ee Ce | Dt',
    cb: 'F C Dm Am Bb F C Dm', b: 'Aq Fe Ae C\'q | Gq Ee Ge C\'q | Aq Fe Ae D\'q | C\'e Be Ae Eq Ee | D\'e C\'e Bbe Fe Ge Bbe | Aq C\'e Ae Fq | Ge Ae Ge Ee Fe Ee | Dh -q' }),
  T('OVERWORLD', '04', 'Morning over the hills', 'Harp and flute, quiet and wide', { bpm: 84, lead: 'whistle', second: 'flute', chords: 'roll', strum: 'harp', bass: 'long', drums: 'none', echo: 0.3,
    ca: 'Dm Bb F C Dm Bb C Dm', a: 'Dh Ah | Gq Fq Dh | Fh C\'h | Bq Gq Eh | Dh Ah | D\'q C\'q Bbh | Aq Gq Eq Gq | Dw',
    cb: 'F C Bb F Gm Dm C Dm', b: 'C\'t Aq | Gt Eq | Bbd Ae Fh | Aw | Bbt D\'q | Ah Fh | Gd Fe Eq Cq | Dw' }),
  // the tune of the very first test, note for note, and then the same one with a middle part and a second voice
  first,
  T('OVERWORLD', '06', 'The long way home', 'The first test tune, grown into a whole song', { bpm: 112, lead: 'flute', second: 'reed', chords: 'broken', strum: 'lute', bass: 'half', drums: 'stroll', drumsAtOnce: true, echo: 0.12,
    ca: 'Dm C Am Dm Dm C G Dm', a: TEST,
    cb: 'F C Dm Am Bb F Gm A', b: 'Aq C\'e Bbe Aq Fq | Gq Bbe Ae Gq Eq | Fq Ae Ge Fq Dq | Eq Ge Fe Eq Cq | De Ee Fe Ge Fq Bbq | Ah C\'q Aq | Bbq Ae Ge Aq Gq | Eq Fe Ee C#q A,q' }),
];
const LESSON = [
  T('LESSON', '01', 'Boots on the path', 'Plucked, light, leaves room to think', { bpm: 96, lead: 'harp', second: 'harp', chords: 'off', strum: 'lute', bass: 'half', drums: 'walk', echo: 0.2,
    ca: 'Dm Dm G G Dm Am C Dm', a: 'De Ae -q Ge Ee -q | Fe De -q A,h | Ge Be -q Ae Fe -q | Dh -h | De Ae -q Ge Ee -q | Ee Ce -q A,h | Ce Ee Ge Ee Dq Cq | Dh -h',
    cb: 'F C G Dm F C Am Dm', b: 'Ah Fq Aq | Gh Eh | Be Ge Dq Gh | Fe Ee Dq -h | Ah C\'q Aq | Gq Eq Ch | Ee Ae Ge Ee Cq Eq | Dh -h' }),
  T('LESSON', '02', 'The scribe\'s candle', 'Soft organ and bell, very calm', { bpm: 78, lead: 'bell', second: 'bell', chords: 'long', strum: 'pad', bass: 'long', drums: 'none', echo: 0.35,
    ca: 'Dm C Bb Am Dm C Bb A', a: 'Dq Aq Gh | Eq Gq Ch | Fq Dq Bb,h | Cq Eq A,h | Dq Aq Gh | Gq C\'q Bh | Bbq Aq Fh | Eh C#h',
    cb: 'F Gm C F Bb Gm Am Dm', b: 'Fh Ah | Bbq Aq Gh | Eh Gh | At -q | D\'h Bbh | Gq Bbq Ah | Eq Aq Gq Eq | Dw' }),
  T('LESSON', '03', 'Round the well', 'A small waltz for lute and flute', { m: 3, bpm: 108, lead: 'flute', second: 'harp', chords: 'waltz', strum: 'lute', bass: 'long', drums: 'waltz', echo: 0.18,
    ca: 'Dm Am Bb F Gm Dm C Dm', a: 'Dq Aq Gq | Eh Cq | Dq Fq Bbq | Ah Fq | Gq Bbq Aq | Fh Dq | Eq Gq Cq | Dt',
    cb: 'F C Dm Bb F C A Dm', b: 'Aq C\'q Aq | Gh Eq | Fq Aq D\'q | Bbh Fq | Aq C\'q Aq | Gq Eq Cq | Eq C#q Eq | Dt' }),
  T('LESSON', '04', 'Whistling squire', 'Cheerful, chip sounds, bouncing', { bpm: 120, lead: 'chip', second: 'chip', chords: 'off', strum: 'lute', bass: 'walk', drums: 'tabor', echo: 0.1,
    ca: 'G C G D G C D G', a: 'De Ge Be Ge Aq Gq | Ee Ge C\'e Ge Eh | De Ge Be Ge Aq Bq | Ah -h | De Ge Be Ge Aq Gq | Ee Ge C\'e Be Aq Gq | F#e Ge Ae F#e Dq F#q | Gt -q',
    cb: 'Em Bm C G Am Em C D', b: 'Bq Ge Ee Gq Bq | Aq F#e De F#h | Ge Ee Cq Eq Gq | Bt -q | C\'q Ae Ee Aq C\'q | Bq Ge Ee Gh | Ee F#e Ge Ae Gq Eq | Ah F#q Dq' }),
  T('LESSON', '05', 'A page at a time', 'In the manner of the first test tune: bright and gentle', { bpm: 100, lead: 'flute', second: 'harp', chords: 'broken', strum: 'lute', bass: 'half', drums: 'stroll', echo: 0.15,
    ca: 'C G Am Em F C Dm G', a: 'Eq Ge Fe Eq Cq | Dq Fe Ee Dq B,q | Cq Ee De Cq A,q | B,e Ce De Ee Dq B,q | Fq Ae Ge Fq Aq | Gq C\'e Be Gq Eq | Fe Ee De Ce Dq Fq | Eq Dq B,q Dq',
    cb: 'Am Em F C Dm Am F G', b: 'Aq C\'e Be Aq Eq | Gq Be Ae Gq Eq | Fq Ae Ge Fq Cq | Eh Gh | Fq Ae Ge Fq Dq | Eq Ge Fe Eq Cq | Ae Ge Fe Ee Dq Cq | Dt -q' }),
  T('LESSON', '06', 'Ink and feather', 'In the manner of the first test tune: a slow turn in three', { m: 3, bpm: 104, lead: 'whistle', second: 'harp', chords: 'broken', strum: 'harp', bass: 'long', drums: 'waltz', echo: 0.2,
    ca: 'Dm C Bb A Dm C A Dm', a: 'Dq Fe Ee Dq | Cq Ee De Cq | Bb,q De Ce Bb,q | A,h C#q | Fq Ae Ge Fq | Eq Ge Fe Eq | C#e De Ee C#e A,q | Dt',
    cb: 'F C Gm Dm Bb F A A', b: 'Aq C\'e Bbe Aq | Gq Bbe Ae Gq | Bbq D\'e C\'e Bbq | Ah Fq | D\'q C\'e Bbe Fq | C\'q Ae Ge Fq | Ee Fe Ge Fe Eq | C#q Ee C#e A,q' }),
];
const SIDE = [
  T('CHECKPOINT', '01', 'Who goes there?', 'Quick and cheeky, a goblin with a grin', { bpm: 138, lead: 'reed', second: 'chip', chords: 'off', strum: 'lute', bass: 'walk', drums: 'tabor', drumsAtOnce: true, echo: 0.08,
    ca: 'Dm Dm Eb Dm Dm Gm A Dm', a: 'De Ae -e Ae Ge Fe Eq | De Fe -e De A,q -q | Ebe Ge Bbe Ge Ebq Gq | Fe Ee De Ce Dh | De Ae -e Ae Ge Fe Eq | Ge Bbe D\'e Bbe Gq Bbq | Ae Ge Fe Ee C#q Eq | Dh -h',
    cb: 'Gm Dm A Dm Gm Dm Eb A', b: 'Bbd Ae Gq Dq | Ad Ge Fq Dq | C#e Ee Ae Ee Gq Eq | Fe Ae D\'q Ah | Bbd Ae Gq Bbq | Ad Fe Dq Fq | Ge Ebe Bb,e Ebe Gq Bbq | Ah C#h' }),
  T('CHECKPOINT', '02', 'Bridge toll', 'Heavy steps, a big troll at a small bridge', { bpm: 116, lead: 'horn', second: 'horn', chords: 'stab', strum: 'organ', bass: 'creep', low: 'growl', drums: 'war', drumsAtOnce: true, echo: 0.1,
    ca: 'Dm Dm Bb A Dm Dm Bb A', a: 'Dd De Fq Dq | Aq G#q Ah | Bbd Ae Fq Dq | Eh C#h | Dd De Fq Aq | D\'q C\'q Ah | Bbq Aq Gq Fq | Et C#q',
    cb: 'Gm Dm A Dm Gm Bb A A', b: 'Gd Ae Bbh | Fd Ge Ah | Ee Fe Eq C#q Eq | Dt -q | Gd Ae Bbq D\'q | D\'q C\'q Bbq Fq | Ae Bbe Aq Gq Eq | C#h Eh' }),
  T('CHECKPOINT', '03', 'Clash at the gate', 'Fast lute and drums, sword against sword', { bpm: 150, lead: 'chip', second: 'reed', chords: 'gallop', strum: 'lute', bass: 'drive', drums: 'drive', drumsAtOnce: true, echo: 0.08,
    ca: 'Dm C Dm Am Dm C Bb A', a: 'De Fe Ae Fe D\'q Aq | Ge Ee Ce Ee Gh | Fe Ae D\'e Ae Fq Aq | Ee Ae C\'e Ae Eh | De Fe Ae Fe D\'q Aq | Ge C\'e E\'q C\'q Gq | Fe Bbe D\'e Bbe Fq Dq | Ee C#e Ee Ae Ah',
    cb: 'F C Gm Dm F C A A', b: 'Ad C\'e Ah | Gd C\'e Gh | Bbe Ae Ge Ae Bbq D\'q | Ah Dh | C\'d Ae Fq Aq | C\'q Gq Eq Gq | Ae C#\'e E\'e C#\'e Aq Gq | Ee Fe Ge Ee C#h' }),
  T('CHECKPOINT', '04', 'Riddle in the reeds', 'Sneaky, on tiptoe, in three', { m: 3, bpm: 126, lead: 'flute', second: 'bell', chords: 'waltz', strum: 'lute', bass: 'creep', drums: 'waltz', drumsAtOnce: true, echo: 0.22,
    ca: 'Dm Eb Dm A Dm Eb A Dm', a: 'De -e Ae -e G#e Ae | Ge -e Ebe -e Bbq | Ae -e Fe -e Dq | Ee C#e A,h | De -e Ae -e G#e Ae | Bbe Ae Ge Fe Ebq | Ee Ge C#e Ee A,q | Dt',
    cb: 'Gm Dm Eb Dm Gm Dm A A', b: 'Bbq Gq Dq | Aq Fq Dq | Gq Ebq Bbq | Ah -q | D\'q Bbq Gq | Fq Aq D\'q | C#\'q Aq Eq | Gh C#q' }),
  T('CHECKPOINT', '05', 'Stand and answer', 'In the manner of the first test tune: quick, teasing', { bpm: 138, lead: 'chip', second: 'reed', chords: 'broken', strum: 'lute', bass: 'walk', drums: 'tabor', drumsAtOnce: true, echo: 0.08,
    ca: 'Dm C Bb A Dm C A Dm', a: 'De De Ae Ge Fe Ee Dq | Ce Ce Ge Fe Ee De Cq | Bb,e Bb,e Fe Ee De Ce Bb,q | A,e C#e Ee Ge Eh | Fe Fe D\'e C\'e Ae Ge Fq | Ee Ee C\'e Be Ge Fe Eq | De Fe Ee De C#e Ee A,q | Dq De De Dh',
    cb: 'F C Gm Dm Bb C A A', b: 'Aq Fe Ae C\'q Ae Fe | Gq Ee Ge C\'q Ge Ee | Bbq Ge Bbe D\'q Bbe Ge | Aq Fe Ae Dh | Fe Fe D\'e C\'e Bbq Fq | Ge Ge E\'e D\'e C\'q Gq | Ae Ge Fe Ee C#q Eq | Ah C#h' }),
  T('CHECKPOINT', '06', 'The goblin\'s bargain', 'In the manner of the first test tune: a hopping jig', { m: 3, bpm: 126, lead: 'fiddle', second: 'chip', chords: 'broken', strum: 'lute', bass: 'half', drums: 'jig', drumsAtOnce: true, echo: 0.1,
    ca: 'Dm C Bb A Dm C A Dm', a: 'De Fe Ae Ge Fe Ee | Ce Ee Ge Fe Ee De | Bb,e De Fe Ee De Ce | A,e C#e Ee Aq -e | Fe Ae D\'e C\'e Be Ae | Ee Ge C\'e Be Ae Ge | Fe Ee De C#e Ee C#e | Dh -q',
    cb: 'Gm Dm C F Gm Dm A A', b: 'Gq Bbe D\'q Bbe | Fq Ae D\'q Ae | Eq Ge C\'q Ge | Ah Fq | Bbe Ae Ge Ae Bbe D\'e | Ae Ge Fe Ge Ae Fe | Ee Fe Ge Fe Ee De | C#q Eq Aq' }),
];
const REGION = [
  T('REGIONAL', '01', 'The captain\'s banner', 'A war march in minor, horns', { bpm: 126, lead: 'horn', second: 'reed', chords: 'stab', strum: 'organ', bass: 'drive', drums: 'march', drumsAtOnce: true, echo: 0.1,
    ca: 'Dm Dm Bb C Dm Gm A Dm', a: 'Dq De De Ah | Ge Fe Ee Fe Dh | Bbq Bbe Bbe D\'h | C\'e Bbe Ae Bbe Gh | Dq De De Ah | Bbe Ae Ge Ae Bbh | Aq C#\'q E\'q C#\'q | D\'h -h',
    cb: 'F C Dm Bb Gm Dm A A', b: 'C\'t Aq | Gt Eq | Fe Ge Aq D\'h | Bbt -q | Bbq Aq Gq Bbq | Ah Dh | Eq Fq Gq Bbq | Ah C#h' }),
  T('REGIONAL', '02', 'Fire on the ramparts', 'Driving and restless, never stops', { bpm: 148, lead: 'lead', second: 'chip', chords: 'pulse', strum: 'lute', bass: 'gallop', low: 'growl', drums: 'drive', drumsAtOnce: true, echo: 0.1,
    ca: 'Dm Dm F G Dm Dm Bb C', a: 'Dq Ad Ge Aq | Fe Ee De Ee Fh | Aq C\'d Ae C\'q | Be Ae Ge Ae Bh | Dq Ad Ge Aq | D\'e C\'e Ae C\'e D\'h | Bbq Fq Bbq D\'q | C\'h Eq Gq',
    cb: 'Bb C Am Dm Bb C A A', b: 'D\'t Bbq | C\'t Gq | Eq Aq C\'q Eq | Dq Fq Ah | D\'t Bbq | C\'q E\'q C\'q Gq | Aq Ae Bbe Aq Gq | Eh C#h' }),
  T('REGIONAL', '03', 'Old stone, old blood', 'Slow and heavy, a giant wakes', { bpm: 92, lead: 'reed', second: 'horn', chords: 'long', strum: 'organ', bass: 'creep', low: 'growl', drums: 'war', drumsAtOnce: true, echo: 0.2,
    ca: 'Dm Eb Dm Eb Dm Bb Eb A', a: 'Dh Ah | Bbq Aq Gq Ebq | Fh Dh | Ge Ebe Bb,q Ebh | Dh Ah | D\'q C\'q Bbq Fq | Gq Bbq Ebh | Eh C#h',
    cb: 'Gm Dm Eb Bb Gm Dm A A', b: 'D\'d C\'e Bbq Gq | Ad Ge Fh | Gq Ebq Bbh | Fq Dq Bbh | D\'d C\'e Bbq D\'q | Aq Fq Dh | C#q Eq Aq Gq | Ew' }),
  T('REGIONAL', '04', 'Tower of thorns', 'Organ runs, a dark castle', { m: 3, bpm: 144, lead: 'chip', second: 'organ', chords: 'broken', strum: 'organ', bass: 'half', drums: 'waltz', drumsAtOnce: true, echo: 0.24,
    ca: 'Dm A Dm Gm Dm Bb A Dm', a: 'Ae D\'e Ae Fe De Fe | Ee Ae C#\'e Ae Ee C#e | De Fe Ae D\'e Aq | Bbe Ge De Ge Bbq | Ae D\'e Ae Fe De Fe | Fe Bbe D\'e Bbe Fe De | Ee Ge Bbe Ge C#q | Dt',
    cb: 'F C Gm Dm Bb F A A', b: 'C\'h Aq | Gh Eq | Bbq D\'q Bbq | Ah Fq | D\'h Bbq | Aq C\'q Aq | Ge Fe Ee Fe Ge Bbe | Aq C#\'q Aq' }),
  T('REGIONAL', '05', 'Shields up', 'In the manner of the first test tune: horns, marching', { bpm: 132, lead: 'horn', second: 'reed', chords: 'broken', strum: 'lute', bass: 'walk', drums: 'march', drumsAtOnce: true, echo: 0.1,
    ca: 'Dm C Bb A Dm C A Dm', a: 'Dq Fe Ee Dq Aq | Cq Ee De Cq Gq | Bb,q De Ce Bb,q Fq | Ah Eh | D\'q C\'e Be Aq Fq | C\'q Be Ae Gq Eq | Aq Ge Fe Ee Fe C#q | Dt -q',
    cb: 'F C Gm Dm Bb F Gm A', b: 'C\'d Ae Fq Aq | Gd Ee Cq Eq | Bbd Ge Dq Gq | Ad Fe Dh | D\'q F\'e E\'e D\'q Bbq | C\'q D\'e C\'e Aq Fq | Bbq Ae Ge Aq Bbq | Aq C#\'q Eh' }),
  T('REGIONAL', '06', 'Lanterns below', 'In the manner of the first test tune: dark, down in the mine', { bpm: 122, lead: 'reed', second: 'horn', chords: 'broken', strum: 'lute', bass: 'drive', low: 'growl', drums: 'war', drumsAtOnce: true, echo: 0.18,
    ca: 'Dm C Bb A Dm C A Dm', a: 'Dq De Ee Fq Dq | Cq Ce De Eq Cq | Bb,q Bb,e Ce Dq Bb,q | A,h C#q Eq | Fq Fe Ge Aq Fq | Eq Ee Fe Gq Eq | C#e De Ee Ge Eq C#q | Dt -q',
    cb: 'Bb F C Dm Gm Dm Eb A', b: 'Fq Bbe Ae Bbq D\'q | C\'q Ae Ge Aq Fq | Gq Ee Fe Gq C\'q | At Fq | Bbq Ae Ge Bbq Gq | Aq Ge Fe Aq Dq | Gq Fe Ebe Gq Bbq | Ah C#h' }),
];
const ROAM = [
  T('ROAMING', '01', 'Something on the road', 'Low, creeping, stops and starts', { bpm: 118, lead: 'reed', second: 'bell', chords: 'stab', strum: 'lute', bass: 'creep', low: 'growl', drums: 'creep', drumsAtOnce: true, echo: 0.2,
    ca: 'Dm Dm Eb Eb Dm Dm Eb A', a: 'De -e Aq G#q Aq | -q Fe Ee Dh | Ebe -e Bbq Aq Bbq | -q Ge Fe Ebh | De -e Aq G#q Aq | D\'q C\'e Ae Fh | Ge Ebe Bb,q Ebq Gq | Eh C#h',
    cb: 'Gm Dm Gm Dm Eb Bb A A', b: 'Dq Gq Bbh | Fq Aq Dh | Dq Gq Bbq D\'q | Ah Fh | Gq Bbq Ebh | Fq Bbq D\'h | C#\'q Aq Gq Eq | C#t -q' }),
  T('ROAMING', '02', 'Wolf hunt', 'A chase through the trees', { bpm: 160, lead: 'fiddle', second: 'reed', chords: 'gallop', strum: 'lute', bass: 'gallop', drums: 'drive', drumsAtOnce: true, echo: 0.08,
    ca: 'Dm Dm C C Bb Bb A A', a: 'De Fe Ae De Fe Ae D\'q | Ae Fe De Fe Ah | Ce Ee Ge Ce Ee Ge C\'q | Ge Ee Ce Ee Gh | De Fe Bbe De Fe Bbe D\'q | Bbe Fe De Fe Bbh | C#e Ee Ae C#e Ee Ae C#\'q | Aq Gq Eq C#q',
    cb: 'Dm F C Gm Dm F A A', b: 'D\'h Ah | C\'h Ah | Gq C\'q Eh | Gq Bbq Dh | D\'h Ah | C\'q Aq Fq Aq | Ee Ge Bbe Ge Ee Ge Bbq | Ah C#h' }),
  T('ROAMING', '03', 'The wanderer', 'Lonely and proud, a duel at dusk', { bpm: 108, lead: 'flute', second: 'fiddle', chords: 'roll', strum: 'lute', bass: 'half', drums: 'tabor', drumsAtOnce: true, echo: 0.25,
    ca: 'Dm Bb C Am Dm Bb Gm A', a: 'Ad Ge Fq Dq | Fd Ee Dh | Ed De Cq Eq | A,w | Ad Ge Fq Aq | D\'d C\'e Bbh | Bbq Aq Gq Bbq | Aq Gq Eq C#q',
    cb: 'F C Bb F Gm Dm Eb A', b: 'C\'h Aq Fq | Eq Gq C\'h | Bbd Ae Bbq D\'q | C\'t -q | D\'q Bbq Gh | Aq Fq Dh | Ebq Gq Bbq Gq | Aq C#\'q Eh' }),
  T('ROAMING', '04', 'Tinker\'s trick', 'A wild fair dance, slightly wrong', { m: 3, bpm: 152, lead: 'chip', second: 'fiddle', chords: 'broken', strum: 'lute', bass: 'half', drums: 'jig', drumsAtOnce: true, echo: 0.1,
    ca: 'Dm Dm Eb Dm Dm Dm Eb A', a: 'De Ee Fe Ae G#e Ae | D\'e Ae Fe Dq Fe | Ebe Ge Bbe Ge Ebe Ge | Fe Ee De A,q -e | De Ee Fe Ae G#e Ae | D\'e C\'e Ae Fe Ge Ae | Bbe Ge Ebe Bbe Ge Ebe | Ee C#e Ee Aq -e',
    cb: 'Gm Dm A Dm Gm Dm Eb A', b: 'Gq Bbe D\'q Bbe | Fq Ae D\'q Ae | Ee Fe Ee C#q Ee | De Fe Ae Dq -e | Gq Bbe D\'q Bbe | Ae Ge Fe Dq Fe | Ebe Fe Ge Bbq Ge | Ae Ge Ee C#q -e' }),
  T('ROAMING', '05', 'Follow the tracks', 'In the manner of the first test tune: a fiddle on the run', { bpm: 150, lead: 'fiddle', second: 'reed', chords: 'broken', strum: 'lute', bass: 'walk', drums: 'drive', drumsAtOnce: true, echo: 0.08,
    ca: 'Dm C Bb A Dm C A Dm', a: 'Dq Fe Ae D\'q Ae Fe | Cq Ee Ge C\'q Ge Ee | Bb,q De Fe Bbq Fe De | Aq Ge Ee C#h | D\'q C\'e Ae Fq Aq | C\'q Be Ge Eq Gq | Ae Ge Fe Ee C#e Ee A,q | Dt -q',
    cb: 'F C Dm Am Bb F Gm A', b: 'C\'q Ae C\'e F\'h | E\'q C\'e Ge C\'h | D\'q Ae Fe Ah | C\'q Ae Ee Ah | D\'q Bbe D\'e F\'h | C\'q Ae Fe Ah | Bbe Ae Ge Ae Bbq D\'q | C#\'q Aq Eh' }),
  T('ROAMING', '06', 'A light between the trees', 'In the manner of the first test tune: slow, wary, harp and whistle', { bpm: 96, lead: 'whistle', second: 'fiddle', chords: 'roll', strum: 'harp', bass: 'half', drums: 'tabor', drumsAtOnce: true, echo: 0.24,
    ca: 'Dm C Bb A Dm G A Dm', a: 'Ah Fe Ge Aq | Gh Ee Fe Gq | Fh De Ee Fq | Et C#q | D\'h Ae Be C\'q | Bh Ge Ae Bq | Ae Ge Fe Ee C#q Eq | Dw',
    cb: 'F C Gm Dm Bb F Gm A', b: 'Cq Fq Aq Gq | Eh Gh | Dq Gq Bbq Aq | Fh Ah | Fq Bbq D\'q C\'q | Ah C\'h | Bbq Aq Gq Fq | Eh C#h' }),
];
const BOSS = [
  T('DRAGON', '01', 'The dragon wakes', 'Heavy drums, horns, danger', { bpm: 140, lead: 'horn', second: 'lead', chords: 'pulse', strum: 'organ', bass: 'drive', low: 'growl', drums: 'war', drumsAtOnce: true, echo: 0.12,
    ca: 'Dm Eb Dm Eb Dm Bb Eb A', a: 'Dh Ah | Bbq Ae Ge Ebh | Dh Ah | Bbe Ae Ge Ae Bbh | D\'h Ah | Bbd Ae Fq Dq | Ebq Gq Bbq Gq | Aq Gq Eq C#q',
    cb: 'Gm Dm Bb F Gm Dm Eb A', b: 'Gd Ae Bbq D\'q | Ad Fe Dh | Fq Bbq D\'q F\'q | C\'t Aq | D\'d C\'e Bbq Gq | Aq D\'q Aq Fq | Ebq Bbq Gq Ebq | Eq Aq C#\'h' }),
  T('DRAGON', '02', 'Wings over the keep', 'Very fast, all or nothing', { bpm: 168, lead: 'lead', second: 'chip', chords: 'gallop', strum: 'lute', bass: 'gallop', low: 'growl', drums: 'drive', drumsAtOnce: true, echo: 0.1,
    ca: 'Dm Dm C C Bb Bb A A', a: 'D\'e Ae Fe Ae D\'q Aq | D\'e E\'e F\'e E\'e D\'h | C\'e Ge Ee Ge C\'q Gq | C\'e D\'e E\'e D\'e C\'h | Bbe Fe De Fe Bbq Fq | Bbe C\'e D\'e C\'e Bbh | Ae Ee C#e Ee Aq Eq | C#\'e E\'e C#\'e Ae Eh',
    cb: 'Dm Am Bb F Gm Dm Eb A', b: 'Fq Ah D\'q | C\'q Ah Eq | Fq Bbh D\'q | C\'t Aq | Bbq Gh Bbq | Aq Fh Aq | Gq Ebh Gq | Eq Aq C#\'q E\'q' }),
  T('DRAGON', '03', 'The last knight', 'The call of the world, sad and brave', { bpm: 132, lead: 'fiddle', second: 'horn', chords: 'broken', strum: 'harp', bass: 'drive', drums: 'march', drumsAtOnce: true, echo: 0.18,
    ca: 'Dm Bb F C Dm Bb Gm A', a: 'Dh Ah | Ge Fe Eq Dh | Aq C\'h Aq | Ge Fe Eq Ch | Dh Ah | D\'e C\'e Bbq Fh | Gq Bbq D\'q Bbq | Ah C#h',
    cb: 'F C Dm Am Bb F Gm A', b: 'C\'d Ae C\'q F\'q | E\'d C\'e Gh | F\'q E\'q D\'q Aq | C\'t -q | D\'d C\'e Bbq D\'q | C\'q Aq Fh | Bbq Aq Gq Bbq | Aq C#\'q E\'h' }),
  T('DRAGON', '04', 'Embers', 'Slow and huge, breath like bellows', { bpm: 96, lead: 'reed', second: 'horn', chords: 'long', strum: 'pad', bass: 'creep', low: 'growl', drums: 'war', drumsAtOnce: true, echo: 0.28,
    ca: 'Dm Dm Eb Eb Gm Gm A A', a: 'Dq Eq Fq Aq | G#h Ah | Ebq Fq Gq Bbq | Ah Bbh | Gq Aq Bbq D\'q | C#\'h D\'h | Eq Fq Gq Bbq | Ah C#h',
    cb: 'Bb F Eb Bb Gm Dm A A', b: 'D\'t Bbq | C\'t Aq | Bbt Gq | Fw | Bbq Aq Gq Dq | Fq Aq D\'h | C#\'q Bbq Aq Gq | Ew' }),
  T('DRAGON', '05', 'Against the fire', 'In the manner of the first test tune: horns, drums, no way back', { bpm: 144, lead: 'horn', second: 'lead', chords: 'broken', strum: 'lute', bass: 'drive', low: 'growl', drums: 'war', drumsAtOnce: true, echo: 0.1,
    ca: 'Dm C Bb A Dm C A Dm', a: 'Dq Fe Ee Dq D\'q | Cq Ee De Cq C\'q | Bb,q De Ce Bb,q Bbq | Aq C#\'q E\'h | F\'q D\'e C\'e D\'q Aq | E\'q C\'e Be C\'q Gq | Ae Ge Fe Ee C#q Eq | Dt -q',
    cb: 'Bb C Dm Dm Bb C A A', b: 'D\'d C\'e Bbq Fq | E\'d D\'e C\'q Gq | F\'q E\'q D\'q Aq | D\'h Ah | D\'q Bbe C\'e D\'q F\'q | E\'q C\'e D\'e E\'q G\'q | F\'e E\'e D\'e C#\'e Aq Eq | Ah C#\'h' }),
  T('DRAGON', '06', 'He who does not kneel', 'In the manner of the first test tune: proud, like a duel', { bpm: 126, lead: 'lead', second: 'horn', chords: 'gallop', strum: 'lute', bass: 'gallop', low: 'growl', drums: 'march', drumsAtOnce: true, echo: 0.12,
    ca: 'Dm C Bb A Dm C A Dm', a: 'Aq D\'e C\'e Aq Fq | Gq C\'e Be Gq Eq | Fq Bbe Ae Fq Dq | Eq Ae Ge Eq C#q | Aq D\'e C\'e Aq D\'q | C\'q E\'e D\'e C\'q Gq | Aq Ge Fe Eq C#q | Dt -q',
    cb: 'Gm Dm Eb Bb Gm Dm Eb A', b: 'Gd Ae Bbq D\'q | Ad Ge Fq Dq | Gd Ae Bbq Ebq | Fh Dh | Bbd C\'e D\'q Gq | Aq D\'q F\'q D\'q | Ebe Fe Ge Ae Bbq Gq | Aq C#\'q E\'h' }),
];
export const MEDIEVAL = [
  { id: 'MUSIC-OVERWORLD', name: 'Travelling over the map', tunes: OVER },
  { id: 'MUSIC-LESSON', name: 'Ordinary lessons', tunes: LESSON },
  { id: 'MUSIC-CHECKPOINT', name: 'Checkpoint miniboss, at the end of a side road', tunes: SIDE },
  { id: 'MUSIC-REGIONAL', name: 'Regional miniboss, after every few verb lessons', tunes: REGION },
  { id: 'MUSIC-ROAMING', name: 'Roaming miniboss, wanders over the map', tunes: ROAM },
  { id: 'MUSIC-DRAGON', name: 'World boss, the dragon', tunes: BOSS },
];
