# The pirate deck: demo

Test level of the pirate world, apart from the game. The game does not use it yet. Everything is a stand-in, drawn by code; the clothes will come from a design of their own.

- `game.js`: the walk, the sentences, the picture. `meetings.js`: the eleven one meets, each with what happens when right and when wrong.
- The page is laid out like the arcade lessons: one scene, the question in the sky, the words in the hull. Hero and what they meet stand in the middle together (`wide` in `meetings.js`). "Try one" is only for the demo.
- `people.js`: hero, fish folk in three sizes, the duellist, the gunner, mermaid, parrot. One set of joints, and poses for it.
- `moves.js`: what one does oneself after a right answer (jump, grab, fire, parry, throw, kick, hold, tap, slash), as in the medieval lessons: one button where the words were, grey until the moment is there and then green, its hint where "Check" was. A bad moment costs nothing.
- `wave.js`: the great wave, taken off the deck and kept for a boss.
- `clips.js`: the Spanish words, spoken beforehand; see `_boss-demos/README.md`.
- `ship.js`: sky, islands, sea, rail, masts, deck and hull. `sounds.js`: the game's own noises and some for the sea.
- It uses `_boss-demos/pix.js` (shapes to pixel art, dust) and `_boss-demos/make-one-file.mjs`.

No ghosts, skeletons, squid or tentacles here: those are for the bosses. To look at it: any web server from the root of the project, then `/_pirate-demo/`.
