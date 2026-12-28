# The audio studio

A page of its own to listen to sounds for the game, choose between them and ask for others. The medieval music is waiting for a choice.
It is not a part of the game: nothing in the game loads it. The first choice of each sound was copied into the arcade lessons (`src/features/adventure/arcade/noises.js`). The folder begins with `_` so that the website leaves it out.

- To open it: serve this folder with any web server and open `index.html`. It needs no build.
- `effects/medieval-tests.js`: 68 moments of the medieval Adventure tests, 167 sounds. A version keeps its number for good; a new one goes to the end.
- `compositions/medieval.js`: the music of the Medieval world, 36 tunes for six places; 05 and 06 of each follow the tune of the first test; `compose.js` makes a band of a melody and its chords.
- `effects/encounters.js`: whole encounters to listen to. `worlds.js`: the worlds and the music that is planned.
- `instruments/`: how sounds and music are worked out. `audio-engine.js`: playing them. `selections.js`: the choices and the report.
- `game/sounds.js` is a copy of `src/services/sounds.js`, for the sounds the game has already. Copy it again when that one changes.
- `plan.md`: what the game has, every sound it needs, and the stages.

Decided since the plan: the smaller bosses are called minibosses, and checkpoint, regional and roaming ones get music of their own, six
tunes each to choose from. Only the medieval tests get sounds for now; bosses and the Pirate world come later. The game has no music yet.
