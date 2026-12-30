# Boss fights: demos

Three fights to try out, apart from the game. The game does not use them yet.

- `fire.js`: the breath of the dragon; on the shield it splits to the sides, else it closes over the knight.
- `game.js`: the rules, the words, what happens when. `sentences.js`: the sentences.
- `pix.js`: draws ordinary shapes and turns them into pixel art, and the dust. `knight.js`, `dragon.js`, `mine.js`: the figures. All of these are drawn by code.
- The dragon is as red as the one on the map, and so near that only its head and front feet are to be seen. The mine sends five rows of small trolls: each row is one sentence, only the nearest shows its words, and who is left over gets a mark to cut. Each row stands in one line; the words go over the head of one and at the feet of the next, so that none hides another. The boss grows or shrinks to the room below the sentence.
- The dragon and the foreman show the words of the sentence close together, and one that does not belong, or two little ones when the sentence is short. The small trolls have some more, as somebody has to be left over.
- Every right word leaves a scratch on the boss that stays, and it is worth 10 points. After a right sentence marks appear for a few seconds: each one cut in time is 25 points and a deep wound, all of them 25 more. Missed ones cost nothing. In the end horns are broken, wings torn and one eye half shut; the foreman's helmet cracks.
- The Spanish words are spoken from clips made beforehand (`clips.js`, played by `voice.js`), so they are heard also where a page may not use the voice of the phone. `make-voice.sh` makes them from a list of words, with SVOX Pico (Apache licence).
- The bar is the time for a sentence. When it runs out the enemy strikes, and it fills up again. What is left when the sentence is right is the time for the extra slashes, and the more there is, the more marks there are. Small trolls that are not cut in time run away in fear.
- The dragon and the foreman answer a right sentence with one more blow, and there is a button to get out of its way (`dodges` in `game.js`): shield up against fire, dodge the arm that comes; the arrows point where the knight leaps. Who has dodged strikes back at once, from where he stands. The small trolls do not strike back. Not in time costs a heart, and there is no striking back; the sentence counts all the same. A wrong word is countered on the spot.
- What is felled comes down in heaps that go with its shape: `chHeaps` in `src/features/adventure/arcade/dust.js`, used by the game too.
- A pronoun that Spanish leaves out (*ella es*, *es*) may be left out here too.
- **The Kraken** (`kraken-fight.js`, drawn by `kraken.js`): the ship is seen from behind the hero, over the whole width of the screen. Eight sentences; four arms hold up to two words each, a right one is cut off with the piece of arm that held it, a wrong one lashes out. With more than eight words the others wait and come up where one was cut; the word that is next is always there or on its way. After a right sentence it slams an arm on the deck (sentences 1 to 3), spits ink (4 to 6, the hero ducks behind a cannon) or grabs (7 and 8). A lamp lights up at a cannon with every sentence, and after the third, sixth and eighth all three are fired one after another: the camera goes with the hero, and no time runs. The cannons take nothing extra off its health; they show how worn it is, and the ship too. Its head cannot be hit with the sword and never looks as if it could.
- `hero.js`: the heroes of the game from behind (`_sprites/heroes/back-*.png`), so any outfit works there. `sea-battle.js`: its tune.
- `skeleton.js`: the skeleton of the first version, kept for the pirate world.
- `sounds.js`: the game's own noises, a few new ones, and the tunes of the audio studio.
- `make-one-file.mjs`: makes one HTML file of it, for the artifact.

To look at it: any web server from the root of the project, then `/_boss-demos/`.
