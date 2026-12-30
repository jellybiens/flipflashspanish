# Sounds

Every sound is worked out in the app (`src/services/sounds.js`); there are no audio files. All of them follow the switch
in Settings. Checked by `tests/browser/sounds.js`.

| Name | When | Length |
|---|---|---|
| `right` | a right answer, a little higher each time in a row | 0.4 s |
| `wrong` | a wrong answer | 0.3 s |
| `streak5`, `streak10`, `streak15` | every fifth right answer in a row | 0.5 to 1.3 s |
| `lesson` | a session is won, or an activity in Learn is finished | 2.2 s |
| `fail` | a lesson, shortcut, review or Time Attack is lost ("Half-step march") | 0.95 s |
| `failBoss` | lost to a checkpoint boss ("Goodnight") | 1.75 s |
| `failWorld` | lost to the boss of a world ("Curtain") | 1.9 s |
| `treasure` | a chest opens | 1.45 s |

While a listening question is spoken (`Speech.hear`), everything else drops to a fifth (`Sounds.hushed`), and comes back when the voice is done.
Tiles that are read aloud on a tap change nothing.

The arcade lessons have 56 noises of their own: `src/features/adventure/arcade/noises.js`, see `arcade.md`.

## Spanish read aloud

Learn reads Spanish aloud with the voice of the device itself (`src/services/speech.js`), only when a speaker is tapped.
It does not follow the switch for sounds. A device without a Spanish voice says so on the screen.

## Kept for later: "Tumble"

For the character that is planned: it has lost all its hearts. Nine notes tumble down the stairs, then two bumps. After
it, `failBoss` or `failWorld` can follow when a boss did it. Not in the app yet. As a recipe for `recipes`:

```js
tumble: [59535, 1.24, false, (b) => {
  [1046.5, 784, 880, 659.3, 698.5, 523.3, 587.3, 440, 392].forEach((f, i) => b.arcade(i * 0.085, f, 0.62, 0.08, 0.09));
  [[0.84, 165], [1.02, 131]].forEach(([at, f]) => {
    b.bump(at, f);
    b.drum(at, 0.6);
  });
}],
// and its instrument, for `band`: a thud that starts high and settles on f
bump: (at, f) => {
  let ph = 0;
  add(at, 0.24, (t) => {
    ph += (TAU * f * Math.pow(1.5, 1 - Math.min(1, t / 0.05))) / RATE;
    let x = 0;
    for (let h = 1; h < 14; h++) x += (Math.sin(h * ph) / h) * Math.exp(-h / 3);
    return 0.55 * x * Math.exp(-t / 0.1) * Math.min(1, t / 0.006) * Math.min(1, (0.24 - t) / 0.04);
  });
},
```
