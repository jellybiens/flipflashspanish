// The music of the Medieval world: four tunes for each place, to choose from. All of them know the call of the world, D A G F E: up a
// fifth and back down in steps. Travelling it is whole, in the lessons it is hinted at, the minibosses bend it, the dragon breaks it.
import { tune } from './compose.js';

const T = (place, id, name, like, o) => tune({ id: `${place}-${id}`, name, like, ...o });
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
];
export const MEDIEVAL = [
  { id: 'MUSIC-OVERWORLD', name: 'Travelling over the map', tunes: OVER },
  { id: 'MUSIC-LESSON', name: 'Ordinary lessons', tunes: LESSON },
  { id: 'MUSIC-CHECKPOINT', name: 'Checkpoint miniboss, at the end of a side road', tunes: SIDE },
  { id: 'MUSIC-REGIONAL', name: 'Regional miniboss, after every few verb lessons', tunes: REGION },
  { id: 'MUSIC-ROAMING', name: 'Roaming miniboss, wanders over the map', tunes: ROAM },
  { id: 'MUSIC-DRAGON', name: 'World boss, the dragon', tunes: BOSS },
];
