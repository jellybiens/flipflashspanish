// The music of the first world, the second set: written after the notes on the first one, which is gone (it is in the history of the
// repository, up to 15f05b6). What was liked: tunes in a minor key that one can sing, a phrase and its answer, plucked strings under
// them; horns for the road; fast and driving only for the bosses. Every tune has three parts, those for a failed test two. Nothing of the old tunes is used again.
import { tune } from './compose.js';

const T = (place, id, name, like, o) => tune({ id: `${place}-${id}`, name, like, ...o });

// ---- over the map: the lilt of Greensleeves, six in a bar, long-short, with a dotted turn; and two that walk
const OVER = [
  T('W1-OVERWORLD', '01', 'The lady of the green wood', 'Closest to Greensleeves: the same rocking lilt, flute over lute', { m: 3, bpm: 104, form: 'aAbBcA', lead: 'flute', second: 'reed', chords: 'lilt', strum: 'lute', bass: 'lilt', drums: 'lilt', echo: 0.16, in: { c: { lead: 'whistle', strum: 'harp', drums: 'none' } },
    ca: 'Dm C Dm Am Dm C Dm,A Dm', a: '~Aq Fe Dz Es Fe | Gq Ee Cq Ge | Aq D\'e C\'z Bs Ae | Eq Ae Eq Ge | ~Aq Fe Dz Es Fe | Gq Ee Cq Ee | Fz Es De C#z Ds Ee | Dd Dq Ce',
    cb: 'Bb F C Dm Bb F Gm A', b: 'D\'d D\'z C\'s Bbe | Aq Ce Fz Gs Ae | Gq C\'e Gz Fs Ee | Fd Dq Ee | Fz Gs Ae Bbq D\'e | C\'z Bbs Ae Fq Ae | Bbz As Ge Dz Es Fe | Eq C#e Eq Ge',
    cc: 'Dm Am Bb F Gm Dm A A', c: 'Ad Fd | Eq Ce A,d | Dz Es Fe Bbq Ae | Ad Cq Fe | Gz As Bbe D\'q Bbe | Aq Fe Dz Es Fe | Ez Fs Ge Eq C#e | A,q C#e Eq Ge' }),
  T('W1-OVERWORLD', '02', 'Over the hills by evening', 'The same lilt, wide and dreamy: whistle and harp', { m: 3, bpm: 100, up: 2, form: 'aAbBcBA', lead: 'whistle', second: 'flute', chords: 'lilt', strum: 'harp', bass: 'lilt', drums: 'none', echo: 0.24, in: { b: { drums: 'lilt' }, c: { lead: 'fiddle', drums: 'lilt' } },
    ca: 'Dm F C Dm Dm F G,Am Dm', a: 'Dq Ee Fq Ge | ~Aq C\'e Aq Fe | Gz Fs Ee Cq Ee | Dd A,d | Dq Ee Fq Ge | ~Aq C\'e D\'q C\'e | Bz As Ge Az Gs Ee | Dd Dd',
    cb: 'Dm C Bb F Dm C Am Dm', b: 'D\'q D\'e D\'z E\'s F\'e | E\'q C\'e Gq C\'e | D\'z C\'s Bbe Fq Bbe | Ad Fq Ae | D\'q D\'e D\'z E\'s F\'e | E\'z D\'s C\'e Gq Ee | Az Bs C\'e Ez Fs Ge | Fq Ee Dd',
    cc: 'Bb C Dm Dm Bb C A A', c: 'Fd Bbq Ae | Gd C\'q Be | Az Gs Fe Ez Fs Ge | Ad Dd | Fq Bbe D\'q Bbe | Gq C\'e E\'q C\'e | C#\'q Ae Eq Ae | C#\'z Bs Ae Gz Fs Ee' }),
  T('W1-OVERWORLD', '03', 'The king\'s high road', 'Setting out: horns at a proud walk, with the dotted step of the old songs', { bpm: 108, form: 'aAbBcA', lead: 'horn', second: 'reed', chords: 'broken', strum: 'lute', bass: 'half', drums: 'walk', echo: 0.14, in: { b: { drums: 'march' }, c: { lead: 'flute', strum: 'harp' } },
    ca: 'Dm C Dm A Dm C Gm,A Dm', a: 'Dd Ee Fq Aq | Gd Fe Eq Cq | Dd Ee Fe Ge Aq | Ed C#e A,h | Dd Ee Fq Aq | C\'d Be Gq Eq | Bbq Ae Ge Ee Fe Ge C#e | Dt A,q',
    cb: 'F C Dm Bb F C Gm A', b: 'C\'h Ad Fe | Ge Ae Gq Eh | Fe Ge Aq D\'h | D\'e C\'e Bbq Fh | C\'h Ad Fe | Ge Ae C\'e Ae Gq Eq | Bbd Ae Gq Dq | Eq C#q A,h',
    cc: 'Dm Am Bb F Gm Dm A A', c: 'Ah Dq Fq | Eh Cq A,q | Dq Fq Bbd Ae | At Fq | Gd Ae Bbq D\'q | Aq Fq Dh | Ee Fe Gq Fe Ee C#q | Ah C#q Eq' }),
  T('W1-OVERWORLD', '04', 'A song for the road', 'A minstrel on foot: flute, then fiddle, over a picked lute', { bpm: 106, form: 'aAbAcB', lead: 'flute', second: 'reed', chords: 'broken', strum: 'lute', bass: 'half', drums: 'stroll', echo: 0.14, in: { c: { lead: 'fiddle', drums: 'dance' } },
    ca: 'Dm C Bb F Dm C Am Dm', a: 'Aq Fe Ge ~Aq Dq | Gq Ee Fe ~Gq Cq | Fd Ge Fq Dq | Cd De Fq Aq | D\'q C\'e Ae Fq Aq | Gq Ae Ge Eq Cq | Ed De Cq Eq | Dt -q',
    cb: 'Gm F C Dm Gm F A A', b: 'Bbe C\'e D\'q Bbq Gq | Ae Bbe C\'q Aq Fq | Gd Ae Gq Eq | Fe Ee De Ee Fq Aq | Bbe C\'e D\'q Gq Bbq | Aq C\'e Ae Fh | Ee Fe Ge Ae Gq Eq | C#q Eq Ah',
    cc: 'Bb F Gm Dm Bb F Gm A', c: 'D\'h Bbq C\'e D\'e | C\'h Ah | Bbh Gq Ae Bbe | At -q | D\'h F\'q E\'e D\'e | C\'q Aq Fh | Gq Ae Bbe Aq Gq | Eh C#h' }),
];
// ---- the first lessons: the village, the castle, the river. Sunny, in major, bouncing
const MEADOW = [
  T('W1-MEADOW', '01', 'Market morning', 'Whistled and bouncing, all in good spirits', { bpm: 116, form: 'aAbAcB', lead: 'whistle', second: 'chip', chords: 'off', strum: 'mandolin', bass: 'walk', drums: 'dance', echo: 0.1, in: { b: { lead: 'chip' } },
    ca: 'G C G D G C D G', a: 'Gq Be De Bq Ae Ge | Eq Ge Ce Eh | De Ee Ge Ae Bq D\'q | Bq Ae Be Ah | Gq Be De Bq Ae Be | C\'e Be Ae Ge Eh | F#e Ge Ae Be C\'q F#q | Gt -q',
    cb: 'Em D C G Em D C D', b: 'Eq Ge F#e Eq Bq | Ad F#e Dh | Ee F#e Ge Ae Gq Eq | Dt -q | Eq Ge F#e Eq Bq | D\'q C\'e Be Ah | Ge Ae Ge Ee Cq Eq | F#q Aq Dh',
    cc: 'C G Am Em C G Am D', c: 'C\'d Be Gq Eq | Bd Ae Gq Dq | Aq C\'e Be Aq Eq | Gh Eh | C\'d D\'e E\'q C\'q | Bq Gq D\'h | C\'e Be Ae Ge Eq Aq | Ah F#q Dq' }),
  T('W1-MEADOW', '02', 'The miller\'s daughter', 'A light country dance in six', { m: 3, bpm: 116, form: 'aAbAcA', lead: 'flute', second: 'mandolin', chords: 'strum6', strum: 'mandolin', bass: 'lilt', drums: 'jig', echo: 0.1, in: { b: { lead: 'fiddle' } },
    ca: 'D G D A D Em A D', a: 'F#q Ae Dq F#e | Gq Be Aq Ge | F#e Ge Ae Dq F#e | Ed -q Ae | ~F#q Ae D\'q Ae | Bq Ge Eq Ge | Ae Ge F#e Ee F#e C#e | Dd -d',
    cb: 'Bm F#m G D Bm F#m G A', b: 'Bq D\'e Bq F#e | Aq F#e C#q F#e | Be Ae Ge Dq Ge | F#d Ad | D\'q C#\'e Bq F#e | Aq C#\'e Aq F#e | Ge Ae Be D\'q Be | Aq Ee C#q Ee',
    cc: 'G D Em A G D Em A', c: 'Bd Gq Be | Ad F#q De | Gq F#e Ee F#e Ge | Ad Ed | Be C#\'e D\'e Bq Ge | Aq F#e Dq F#e | Ee F#e Ge Be Ae Ge | Eq C#e A,q -e' }),
  T('W1-MEADOW', '03', 'Geese on the green', 'Easy and kind, a guitar takes the tune: most room to think', { bpm: 100, form: 'aAbAcB', lead: 'guitar', second: 'harp', chords: 'off', strum: 'harp', bass: 'half', drums: 'stroll', echo: 0.18, in: { c: { lead: 'flute' } },
    ca: 'F Bb F C F Bb C F', a: 'Cq Fe Ge Aq Fq | Bbq Ae Ge Fh | Ae Bbe C\'q Aq Fq | Gt Cq | Cq Fe Ge Aq C\'q | D\'q C\'e Bbe Fq Dq | Ee Fe Ge Ae Bbq Eq | Ft -q',
    cb: 'Dm Am Bb F Gm Dm Bb C', b: 'Ad Ge Fq Dq | Ed Fe Eq Cq | Fe Ge Fe Ee Dq Bbq | Ah Fh | Bbd Ae Gq Dq | De Ee Fe Ge Ah | Dq Fe Ge Bbq Aq | Gh Eq Cq',
    cc: 'Bb F Gm C Bb F Gm C', c: 'D\'q Bbq D\'e C\'e Bbq | C\'q Aq Fh | Bbe Ae Ge Ae Bbq D\'q | C\'h Gh | D\'q F\'q D\'e C\'e Bbq | Aq C\'q Fq Aq | Ge Ae Bbe Ae Gq Dq | Eq Gq Ch' }),
];
// ---- the middle: the old tree and the mountains. Minor, brave, on the move
const WOOD = [
  T('W1-WOOD', '01', 'Under the old oak', 'Brave and a little sad: fiddle over harp', { bpm: 112, form: 'aAbAcB', lead: 'fiddle', second: 'flute', chords: 'broken', strum: 'harp', bass: 'half', drums: 'walk', echo: 0.18, in: { c: { lead: 'horn' } },
    ca: 'Dm Dm C Am Bb F C Dm', a: 'Dd Ee Fq Aq | Ae Ge Fe Ee Dh | Ed Fe Gq C\'q | Be Ae Ge Ae Eh | Fd Ge Bbq Fq | Aq C\'q Ah | Ge Fe Ee Fe Gq Eq | Dt -q',
    cb: 'F C Dm Am F C G Dm', b: 'C\'h Aq C\'q | C\'q Ge Ae Gh | Aq Fe Ge Ah | Eq Ce De Eh | Aq C\'e D\'e C\'q Aq | Gq Ee Ge C\'h | Bq Ae Ge Dq Gq | Ft Eq',
    cc: 'Gm Dm Gm Dm Bb F Gm A', c: 'Dq Gq Bbh | Ae Ge Fq Dh | Dq Bbq Gq D\'q | Ah Fh | D\'d C\'e Bbq Fq | C\'d Bbe Aq Fq | Bbq Ae Ge Dq Gq | Eq Gq Eq C#q' }),
  T('W1-WOOD', '02', 'Rain on the leaves', 'A slow turn in three, harp and flute, very light', { m: 3, bpm: 112, up: -5, form: 'aAbBcA', lead: 'flute', second: 'harp', chords: 'broken', strum: 'harp', bass: 'long', drums: 'none', echo: 0.24, in: { b: { drums: 'waltz' }, c: { lead: 'whistle', drums: 'waltz' } },
    ca: 'Am F G Em Am F G Am', a: 'Aq C\'q E\'q | C\'q Be Ae Fq | Bq D\'q Bq | Gt | Aq C\'q E\'q | F\'h C\'q | D\'q C\'e Be Gq | At',
    cb: 'C G Am Em F C Dm E', b: 'Gq C\'q E\'q | D\'h Bq | C\'q Be Ae Eq | Gh Eq | Aq C\'q Fq | Eq Gq C\'q | D\'q C\'e Be Aq | G#h Bq',
    cc: 'F G C Am Dm Am E E', c: 'Ah C\'q | Bh D\'q | C\'e D\'e E\'q C\'q | At | Fq Aq D\'q | C\'q Aq Eq | Bq G#q Eq | G#q Bq D\'q' }),
  T('W1-WOOD', '03', 'Up to the pass', 'Climbing: a reed calls, a horn answers', { bpm: 118, form: 'aAbAcB', lead: 'reed', second: 'horn', chords: 'broken', strum: 'lute', bass: 'walk', drums: 'tabor', echo: 0.16, in: { b: { lead: 'horn', second: 'reed', drums: 'march' } },
    ca: 'Dm F C Dm Dm F G Dm', a: 'Ae De Fe Ae D\'q C\'q | Aq Fq Ch | Ge Ce Ee Ge C\'q Gq | Ft De Ee | Ae De Fe Ae D\'q C\'q | Ae C\'e F\'q C\'h | Be Ae Ge Ae Bq Gq | Dt -q',
    cb: 'Bb F C Dm Bb F Am Dm', b: 'D\'d C\'e Bbh | C\'d Bbe Ah | Gq Ee Ge C\'q E\'q | D\'h Ah | F\'d E\'e D\'q Bbq | C\'q Ae Fe Ah | Ee Ge Aq C\'q Eq | Dt -q',
    cc: 'Gm Dm Am Dm Gm F C A', c: 'Bbq Gq Dh | Aq Fq Dh | C\'q Aq Ee Ge Aq | Ft -q | Bbq Gq D\'h | C\'q Aq Fq Aq | Ge Ae Ge Ee Cq Eq | C#q Eq Ah' }),
];
// ---- the last ones: the mine, the waterfall, the dragon's mountain. Darker, still room to think
const PEAK = [
  T('W1-PEAK', '01', 'Lanterns in the deep', 'Dark and careful, down in the mine', { bpm: 104, form: 'aAbAcB', lead: 'reed', second: 'horn', chords: 'broken', strum: 'lute', bass: 'half', drums: 'creep', echo: 0.24, in: { c: { lead: 'bell', chords: 'roll', strum: 'harp', drums: 'none' } },
    ca: 'Dm Eb Dm A Dm Gm A Dm', a: 'Dq Fe Ee Dq Aq | Gq Bbe Ae Gh | Fq Ae Ge Fq Dq | Eh C#h | Dq Fe Ee Dq Aq | Bbq Ge Ae Bbq D\'q | Ae Bbe Ge Ee C#q Eq | Dt -q',
    cb: 'Bb F Gm Dm Bb F Eb A', b: 'Dq Fq Bbh | Ae Ge Fq Ch | Dq Gq Bbe Ae Gq | Ah -q Aq | D\'q Bbq Fh | C\'q Aq Fq Aq | Gq Ebe Fe Gq Bbq | Ah C#h',
    cc: 'Dm C Bb A Dm C Bb A', c: 'D\'h Ah | C\'h Gh | Bbq Ae Ge Fq Dq | Eq Fe Ee C#h | Fe Ge Aq D\'h | Ee Ge C\'q Gh | Fe Ge Bbq Aq Fq | Eq C#q A,h' }),
  T('W1-PEAK', '02', 'Smoke on the ridge', 'The dragon is near: a fiddle over far-off drums', { bpm: 116, form: 'aAbAcB', lead: 'fiddle', second: 'horn', chords: 'broken', strum: 'lute', bass: 'walk', drums: 'walk', echo: 0.18, in: { b: { drums: 'march' }, c: { lead: 'horn' } },
    ca: 'Dm Bb Gm A Dm Bb A Dm', a: 'Ah De Ee Fq | Fe Ge Bbq Fh | Gd Ae Bbq Gq | Aq Gq Eh | Ah D\'q C\'q | Bbd Ae Fq Dq | C#q Ee Ge Fq Eq | Dt -q',
    cb: 'F C Gm Dm F C A A', b: 'C\'q Ae Fe C\'h | E\'q C\'e Ge C\'h | D\'q Bbe Ge D\'h | Aq Fe De Ah | C\'q Ae Fe F\'h | E\'q C\'e Ge E\'h | C#\'q Ae Ee Ge Fe Eq | Ah C#h',
    cc: 'Gm Dm Eb Bb Gm Dm A A', c: 'Bbh Gq Bbq | Ah Fh | Gq Ebq Bbq Gq | Ft -q | D\'h Bbq D\'q | Aq D\'q Ah | Eq Fe Ge Aq Gq | Eh C#q Eq' }),
  T('W1-PEAK', '03', 'Behind the falling water', 'A secret place: bell and whistle, rocking in six', { m: 3, bpm: 104, form: 'aAbBcA', lead: 'whistle', second: 'bell', chords: 'lilt', strum: 'harp', bass: 'lilt', drums: 'lilt', echo: 0.26, in: { c: { lead: 'reed' } },
    ca: 'Dm Am Bb F Gm Dm A Dm', a: 'Aq De Fq Ae | C\'q Ae Ed | Dq Fe Bbq Ae | Ad Cq Fe | Bbq Ge Dq Ge | Aq Fe Dq Fe | Eq Fe Gz Fs Ee | Dd -d',
    cb: 'Bb C Dm Dm Bb C A A', b: 'D\'q Bbe Fq Bbe | E\'q C\'e Gq C\'e | F\'q D\'e Aq D\'e | D\'d Ad | D\'q Bbe Fq Bbe | C\'q Ge Eq Ge | Aq C#e Eq Ae | Gz Fs Ee C#d',
    cc: 'Gm C F Bb Gm A Dm Dm', c: 'Gq Ae Bbq Ge | Eq Fe Gq C\'e | Aq Ge Fq Ce | Dq Ee Fd | Gz As Bbe D\'q Bbe | C#\'q Ae Eq Ge | Fz Es De Aq Fe | Dd -d' }),
];
// ---- the miniboss: against the clock, never standing still
const MINI = [
  T('W1-MINIBOSS', '01', 'Hammer and lantern', 'A chase through the mine, fast strings and drums', { bpm: 148, form: 'aAbBcA', lead: 'lead', second: 'chip', chords: 'gallop', strum: 'lute', bass: 'gallop', low: 'growl', drums: 'drive', echo: 0.08, in: { b: { lead: 'fiddle' } },
    ca: 'Dm Dm C C Dm Dm Bb A', a: 'De De Ae De Ge Ae C\'q | D\'e Ae Fe Ge Dh | Ce Ce Ge Ce Fe Ge Bbq | C\'e Ge Ee Fe Ch | De De Ae De Ge Ae C\'q | F\'e E\'e D\'e Ae Fq Dq | Bbe Fe De Fe Bbq D\'q | C#\'e Ae Ee Ae C#h',
    cb: 'F C Gm Dm F C A A', b: 'C\'d Ae F\'h | E\'d C\'e Gh | D\'d Bbe Gq Bbq | Ah D\'h | C\'d F\'e C\'q Aq | C\'e D\'e E\'q C\'q Gq | Ae Bbe Ae Ge Ee Ge Aq | C#\'q Aq Eh',
    cc: 'Bb C Dm Dm Bb C A A', c: 'De Fe Bbe Fe D\'q Bbq | Ee Ge C\'e Ge E\'q C\'q | F\'q D\'e E\'e F\'q D\'q | Ah -q Aq | Bbe D\'e F\'e D\'e Bbq Fq | C\'e E\'e G\'e E\'e C\'q Gq | Ae C#\'e E\'e C#\'e Aq Eq | Gq Eq C#q A,q' }),
  T('W1-MINIBOSS', '02', 'Ninety heartbeats', 'A wild dance against the clock: the fiddle never rests', { m: 3, bpm: 200, form: 'aAbBcCA', lead: 'fiddle', second: 'reed', chords: 'strum6', strum: 'mandolin', bass: 'ride', drums: 'ride', echo: 0.06, in: { c: { lead: 'lead', low: 'growl' } },
    ca: 'Dm Dm Gm A Dm Dm A Dm', a: 'De Ee Fe Aq Fe | De Ee Fe Ad | Ge Ae Bbe D\'q Bbe | Ae Ge Ee C#d | De Ee Fe Aq Fe | D\'e C\'e Ae Fq Ae | Ge Fe Ee C#e De Ee | Dd -d',
    cb: 'F C Bb A F C Gm A', b: 'C\'q Ae Fe Ge Ae | Gq Ee Ce Ee Ge | Fq De Bb,e De Fe | Ee Fe Ee C#d | C\'q Ae F\'q C\'e | E\'q C\'e Gq C\'e | Bbe Ae Ge D\'e C\'e Bbe | Aq C#\'e E\'d',
    cc: 'Dm C Bb A Dm C Bb A', c: 'D\'d Aq D\'e | C\'d Gq C\'e | Bbd Fq Bbe | Ae Bbe Ae Ge Fe Ee | F\'d D\'q F\'e | E\'d C\'q E\'e | D\'e C\'e Bbe Ae Ge Fe | Ee Fe Ge Ee C#e A,e' }),
  T('W1-MINIBOSS', '03', 'The foreman\'s temper', 'Heavy boots, an ogre who is cross: horns and stamping', { bpm: 134, form: 'aAbBcA', lead: 'horn', second: 'reed', chords: 'stab', strum: 'organ', bass: 'drive', low: 'growl', drums: 'war', echo: 0.1, in: { b: { lead: 'lead', second: 'horn', chords: 'pulse', strum: 'lute', drums: 'drive' } },
    ca: 'Dm Eb Dm A Dm Gm A Dm', a: 'Dq De De Fq Dq | Gq Ge Fe Ebh | De De Fe Ae D\'q Aq | Ae G#e Ae Ge Eq C#q | Dq De De Fq Aq | Bbq Ae Ge D\'h | C#\'e Bbe Ae Ge Ee Ge C#q | Dt -q',
    cb: 'Bb F Gm Dm Bb F Gm A', b: 'F\'d D\'e Bbh | C\'d Ae Fh | Bbe D\'e Bbe Ge Dq Gq | Fq Aq Dh | D\'d F\'e D\'q Bbq | C\'q Ae C\'e F\'h | D\'q Bbe Ae Gq Bbq | Aq Eq C#h',
    cc: 'Dm Eb Dm Eb Gm Gm A A', c: 'Dq Aq G#q Aq | Bbh Gh | Fe Ee Dq Aq Dq | Ebe Fe Ge Bbe Gh | Gq D\'q C#\'q D\'q | Bbe C\'e Bbe Ae Gq D\'q | C#\'q Ae C#\'e E\'h | Ae Ge Fe Ee C#q Eq' }),
];
// ---- the dragon: all or nothing
const DRAGON = [
  T('W1-DRAGON', '01', 'Scales of iron', 'Full gallop, one long breath in the middle, then faster than ever', { bpm: 158, form: 'aAbBcAB', lead: 'lead', second: 'chip', chords: 'gallop', strum: 'lute', bass: 'gallop', low: 'growl', drums: 'drive', echo: 0.1, in: { c: { lead: 'horn', second: 'horn', chords: 'long', strum: 'organ', bass: 'drive', drums: 'war' } },
    ca: 'Dm C Bb A Dm F Gm A', a: 'D\'d Ae Fq Aq | C\'d Ge Eq Gq | Bbe Ae Bbe D\'e Bbq Fq | Ae Bbe Ae Ge Eh | D\'d Ae D\'q F\'q | C\'e D\'e C\'e Ae Fq C\'q | Bbe D\'e G\'q D\'q Bbq | C#\'q E\'q Ah',
    cb: 'Bb C Dm Dm Bb C A A', b: 'F\'h D\'q Bbq | E\'h C\'q Gq | F\'q E\'e D\'e Aq D\'q | At -q | D\'q F\'h D\'q | E\'q G\'h E\'q | C#\'e D\'e E\'e C#\'e Aq Eq | Ah C#\'h',
    cc: 'Dm Bb Gm A Dm Bb Gm A', c: 'Dh Fq Aq | Bbh Fh | Gd Ae Bbq D\'q | C#\'h Ah | D\'q Aq Fq Aq | Bbq D\'q F\'h | D\'q Bbq Gq Bbq | Aq C#\'q E\'h' }),
  T('W1-DRAGON', '02', 'The sky on fire', 'Great wings, six in a bar: horns and organ, huge', { m: 3, bpm: 208, form: 'aAbBcCAB', lead: 'horn', second: 'lead', chords: 'strum6', strum: 'organ', bass: 'ride', low: 'growl', drums: 'ride', echo: 0.12, in: { c: { lead: 'lead', second: 'chip', strum: 'lute' } },
    ca: 'Dm Bb C Dm Dm Bb C Dm', a: 'Dq Ae Ad | Bbq Ae Fd | Gq Ae Gq Ee | Ft | Dq Ae D\'d | D\'q C\'e Bbq Ae | Gq C\'e Eq Ge | Dt',
    cb: 'F C Gm Dm F C A A', b: 'C\'d F\'q C\'e | E\'d C\'d | D\'q Bbe Gq Bbe | Ad Dd | C\'d F\'q E\'e | G\'q E\'e C\'d | C#\'q Ae Eq Ae | C#\'q D\'e E\'d',
    cc: 'Gm Dm Eb Dm Gm Dm Eb A', c: 'Ge Ae Bbe D\'e Bbe Ge | Fe Ae D\'e F\'e D\'e Ae | Ge Bbe Eb\'e Bbe Ge Ebe | De Fe Ae D\'d | Bbe D\'e G\'e D\'e Bbe Ge | F\'e D\'e Ae Fe Ae D\'e | Eb\'e Bbe Ge Ebe Ge Bbe | Ae C#\'e E\'e Ad' }),
  T('W1-DRAGON', '03', 'One knight, one sword', 'Heroic: fear in the first part, courage in the second', { bpm: 146, form: 'aAbBcAB', lead: 'fiddle', second: 'horn', chords: 'pulse', strum: 'lute', bass: 'drive', low: 'growl', drums: 'drive', echo: 0.1, in: { b: { lead: 'horn', second: 'lead', drums: 'march' }, c: { lead: 'lead' } },
    ca: 'Dm Dm Bb C Dm Dm Gm A', a: 'Ad De Fe Ge Aq | D\'h Aq Fq | Bbd Ae Fe Ge Bbq | C\'h Gh | Ad De Fe Ge Aq | D\'q E\'q F\'h | D\'e C\'e Bbe Ae Gq Bbq | Aq Gq Eq C#q',
    cb: 'F C Dm Bb F C A A', b: 'F\'d C\'e Aq C\'q | E\'d C\'e Gh | D\'e E\'e F\'q D\'q Aq | Bbq D\'q Fh | F\'d C\'e Aq F\'q | G\'q E\'q C\'q Gq | Ae Bbe Ae Ge Fe Ee C#q | Aq C#\'q Eh',
    cc: 'Bb F Gm Dm Bb F Eb A', c: 'Fq Bbq D\'h | C\'q Aq Fh | Gq Bbe Ae Gq Dq | Fq Aq Dh | D\'q C\'e D\'e F\'h | C\'q Ae C\'e F\'h | Eb\'q D\'e C\'e Bbq Gq | Aq E\'q C#\'h' }),
];
// ---- a test that was not passed: sad for a moment, and kind
const FAILED = [
  T('W1-FAILED', '01', 'The candle burns low', 'Bell and soft strings, very calm', { bpm: 78, form: 'aB', lead: 'bell', second: 'bell', chords: 'long', strum: 'pad', bass: 'long', echo: 0.34,
    ca: 'Dm C Bb A Gm Dm A Dm', a: 'Aq Fq Dh | Gq Eq Ch | Fe Ge Fq Dq Bb,q | Eh C#h | Bbq Aq Gh | Aq Fq Dh | Eq Fe Ee C#q A,q | Dw',
    cb: 'F C Bb F Gm Dm Bb C', b: 'Fq Aq C\'h | Gq C\'q Eh | Dq Fq Bbq Aq | At -q | Bbd Ae Gq Dq | Fd Ee Dh | Fq Bbq D\'q Bbq | C\'h Gh' }),
  T('W1-FAILED', '02', 'The long walk back', 'A lonely whistle and a harp', { m: 3, bpm: 88, form: 'abA', lead: 'whistle', second: 'fiddle', chords: 'broken', strum: 'harp', bass: 'long', echo: 0.28,
    ca: 'Dm Am Bb F Gm Dm A Dm', a: 'Ah Fq | Eh Cq | Fd Ee Dq | Ch -q | Gq Aq Bbq | Ah Fq | Eq Gq C#q | Dt',
    cb: 'F C Dm Bb F C A A', b: 'Cq Fq Aq | Gh Eq | Dq Aq Fq | Dq Fq Bbq | Aq Gq Fq | Eq Gq C\'q | Bbq Aq Gq | Eq C#q -q' }),
  T('W1-FAILED', '03', 'Up you get, squire', 'Begins in sorrow, ends in the sun: try again', { bpm: 88, form: 'aB', lead: 'guitar', second: 'flute', chords: 'roll', strum: 'harp', bass: 'half', echo: 0.24, in: { b: { lead: 'flute', second: 'guitar' } },
    ca: 'Dm Gm C F Bb Gm A D', a: 'Dq Aq Fh | Gq D\'q Bbh | Cq Gq Ee Fe Gq | Ah Ch | Fq Bbq Ae Ge Fq | Gq Bbq Dh | Eq Ae Ge Fe Ee C#q | Dh F#h',
    cb: 'G D Em A G D A D', b: 'Bq D\'q Bh | Aq F#q Dh | Gq Be Ae Gq Eq | Ah C#h | Bq D\'q Gq Bq | Aq D\'q F#h | Ge F#e Eq C#q Eq | Dw' }),
];
export const MEDIEVAL = [
  { id: 'MUSIC-W1-OVERWORLD', name: 'Travelling over the map', tunes: OVER },
  { id: 'MUSIC-W1-MEADOW', name: 'First lessons: village, castle and river', tunes: MEADOW },
  { id: 'MUSIC-W1-WOOD', name: 'Middle lessons: the old tree and the mountains', tunes: WOOD },
  { id: 'MUSIC-W1-PEAK', name: 'Last lessons: the mine, the waterfall and the dragon\'s mountain', tunes: PEAK },
  { id: 'MUSIC-W1-MINIBOSS', name: 'Miniboss, against the clock', tunes: MINI },
  { id: 'MUSIC-W1-DRAGON', name: 'World boss, the dragon', tunes: DRAGON },
  { id: 'MUSIC-W1-FAILED', name: 'A test not passed', tunes: FAILED },
];
