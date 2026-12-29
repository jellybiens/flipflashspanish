# Overnight work, 28 December 2026

What was asked for, what is done, and what I decided without asking. No Retro Diffusion credit is used. Every step is committed and pushed to `main`.

## Jobs

- [x] 0. Everything up to the evening committed and pushed
- [x] 1a. Felled enemies fall apart into grey dust that crumbles into the floor; footsteps quieter
- [x] 1b. Arcade polish: bots play every lesson, what is slow, unfair or broken is mended; endless runs only seen once the boss is beaten
- [x] 2. Medieval music: several versions of each theme to choose from, new NOTE and WORD-MOVE sounds
- [x] 3a. Demo of the dragon: seen from behind the knight, the head moves slowly about, words float on it; right words in the right order are slashes, a wrong one is a miss, and it slaps or breathes fire
- [x] 3b. Demo of the mine: waves of enemies run out, each with a word; the wrong one hits you; with the sentence done one big swipe takes all that are left
- [x] 4. Pirate test levels, plain HTML and CSS, in a demo page of their own: the deck of a ship instead of a road
- [x] 5. Check of the Spanish: a list of mistakes, nothing changed

## Pirate levels, as asked for

- The same knight in swashbuckling clothes (a stand-in now; the design comes from ChatGPT, pixel art after that).
- A hole in the planks to jump; a bigger gap to swing across on a rope.
- Fish people instead of goblins, in three sizes: our own, in the spirit of Davy Jones' crew and the Zoras.
- A stand-off with a swashbuckler with a pistol: right, one draws first; wrong, they shoot first and run off.
- A cannon: a bottle of rum thrown into it blows it up in the face of the one behind it; wrong, the bottle misses.
- A frightening mermaid with teeth who flops on deck and sings: cover the ears, then kick her overboard.
- More of my own that go with it. No ghosts, skeletons, squid or tentacles: those are for the bosses.

## What I decided, and what I would have asked

Felled enemies
- All that are felled turn to dust: goblins, archer, and the wizard too when he is beaten. After a wrong answer he still goes in smoke. Right for him?
- The dust first blew away in the wind; since your message in the night it crumbles down into the floor, in the lessons and in all the demos.
- Footsteps are half as loud as before.

Polish
- The endless runs are hidden until the boss is beaten, in Developer Mode too. So on the map you only see them after beating a boss; the demo page still has buttons for them.
- On the smallest phones three rows of words did not fit and had to be scrolled; words are a little smaller there now.
- Bots played 7 lessons to the end with real moves and some wrong answers: nothing got stuck, no errors. Slowest are the slingshots and the wizard, 3.7 seconds from Check to walking on; a goblin takes 1.4. Should those two be shorter?

Music
- 24 tunes, four for each of six places, all with one shared short call (D A G F E). I can't hear them: I measured loudness, clashing notes and the seam of the loop, but whether they are nice is for you to say.
- Four new versions each of NOTE and WORD-MOVE, in the studio under Sounds. They stay silent in the game until you choose.
- No music is in the game yet. Next step after your choice.

Boss fights
- All of it is drawn by code in the game's colours, no Retro credit. The pictures can be replaced later; the way it plays stays.
- You see the knight from behind, man or woman. Four hearts. A wrong word costs one; the dragon breathes fire and strikes with his claw in turns.
- After a wrong word you go on where you were; words already cut stay cut. After two wrong ones in the same sentence the next word shines. Too kind for a boss?
- No clock. Should the dragon strike by himself when you take too long?
- Mine: five waves of skeleton miners with helmets and pickaxes, then a troll foreman with a hammer for the last three sentences. You named both, so I took both.
- When a boss falls he turns to dust like the others.
- The fights play the new boss tunes ("Other tune" goes to the next), so you can hear them where they belong. The mine uses the four miniboss tunes.
- Sentences are my own easy ones. In the game they would come from the world's lessons.

Pirate deck
- You asked for HTML and CSS; I drew it with code in the same pixel style as the bosses, so you can judge it in the look of the game. No Retro credit.
- Twelve things to meet: hole, small fish folk, rope over the gap, stand-off, rolling barrels, fish corsair, cannon and rum, parrot, mermaid, chest with teeth, hammerhead, great wave. My own ideas are the barrels, the parrot that steals your hat, the chest and the wave. Which stay?
- The hero has a purple tricorn with the two feathers, an open white shirt, a purple waistcoat, a red sash and a cutlass. A stand-in until your design.
- Fish folk turn to dust when felled. The duellist is a person, so he loses his hat and flees overboard instead of dying. The gunner turns black with soot, blinks, and then falls to dust.
- The mermaid: right, you cover your ears and kick her overboard; wrong, hearts in your eyes, you walk up to her and she bites.
- "Show right" and "Show wrong" play the ending of each without a sentence.
- No pirate music yet. Shall I write some when you have chosen the medieval ones?

Spanish
- The list is in `docs/spanish-check.md`. Nothing is changed. Every verb form is right; there are five plain mistakes, most of them small.
- The one a learner can really be taught wrong by: "This fruit is ripe" also accepts *es madura*. Shall I mend the plain mistakes?
- Spain or Latin America? The lists mix them. I would make it Spain, since the app teaches *vosotros*, and keep accepting the other words.
- It is my own knowledge plus an outside verb table. A native speaker should look at parts B and D before much is changed.

## Questions for the morning, in order of weight

1. Which tunes, and which NOTE and WORD-MOVE sounds?
2. Do the boss fights play the way you had in mind? Then I build them into the game, behind Developer Mode.
3. Which of the twelve pirate meetings stay?
4. May I mend the Spanish: the plain mistakes, and the right answers that are not accepted?
5. Spain or Latin America as the first choice for words?
6. Should the dragon strike by himself when you take too long?
7. Should the slingshots and the wizard be shorter?

## Still not right

Measured at the end in about 900 questions for each screen size of the arcade lessons:
- 390×800, an ordinary phone: nothing wrong.
- 360×640: in 12 a long sentence hangs over the knight's head.
- 320×568, the smallest: 27 like that, and in 34 the last row of words has to be scrolled to.
- 740×360, a phone held sideways: 106 with the sentence over the knight, 1 to scroll.
Everything can still be answered. I left it, since it is a choice: smaller words, or a smaller knight there?

## Not tested

- On a real phone: only in a browser on a computer at phone sizes, 390×844 and 360×640.
- By ear: I can't hear the music or the sounds.

## Done

- The evening's work: commit `f7de610`
- Dust, quieter steps, endless runs hidden, small phones
- Audio studio: 24 tunes, 8 new sounds
- Boss fights: dragon and mine
- Dust crumbles into the floor (your message in the night)
- Pirate deck with twelve encounters
- Check of the Spanish: `docs/spanish-check.md`

## The day after: your notes, worked in

- Steps quieter again (step 0.2 to 0.12, run and march 0.3 to 0.2); the dust has no sound any more, anywhere.
- Lessons: the words lie in a dark tray, the answer box stays light.
- Studio: the first test tune is back, note for note (OVERWORLD-05), as a whole song (06), and every place has two new tunes with that kind of melody (05, 06).
- Dragon: red, huge, only head and front feet. Mine: five rows of small trolls, one sentence each, then marks to cut the rest, then the foreman. The knight runs and leaps in for every cut.
- Pirate deck: one screen like the lessons, everything centred; the great wave comes from the right and goes on to the left.

## The round after that

- The Spanish is put right, and Options has Spain or Latin America. *Vosotros* is left out in Latin America, not replaced by *vos*: *vos* means one person, not several, and only some countries say it.
- The lessons, and the boss and pirate demos, say the Spanish words.
- Bosses: the words sit lower, blows bite and leave scars, and after every right sentence there are marks to slash against the clock for extra points. The small trolls stand in a zigzag.

## And the next

- Bosses: every sentence has its time, and what is left of it is for the extra slashes. Too slow, and they strike. Marks to tap are blue and glow. Dust falls behind the knight, wounds stay on the body. Small trolls stand in one line, and who is not cut in time runs off in fear.
- Pirate deck: after a right answer one does it oneself, with the button where the words were, as in the medieval lessons.
- The demos bring their own spoken words. In the game the voice of the phone speaks, now also where it calls Spanish "spa", and when words follow each other quickly.
- Spanish pronouns can be left out in the demos too. The game itself had this right already (4134 answers looked at).
- Flash cards: Latin America has no *vosotros* there either; now there is a test for it.

## Notes on that, worked in

- Voice: wrong words were silent, the last word was cut off by the next question, and the lessons demo missed some clips.
- Bosses: about half the time for a sentence. After a right one the dragon or the foreman (not the small trolls) strikes once more, and one dodges or lifts the shield, then slashes. A wrong word is countered on the spot. The rings of the blue marks are half see-through; small trolls have the red marks of the goblins.
- Dust falls in heaps that go with the shape, in the lessons too.
- Pirate deck: no wave (kept in `wave.js`), room before each fight, one sound for each cut, dust stays where it fell, one runs over the barrels, the hat only leaves with the parrot and always comes back.
- Left as it is, on purpose: a badly timed action costs no heart.

## New music for the first world

- The first 36 tunes are gone. 22 new ones, written after your notes (`_audio-studio/music-notes.md`): the map, three stretches of lessons, miniboss, dragon, a failed test.
- Four new sounds each for moving a word and for a correction that opens.
- In the studio and the boss demo only; no music is in the game yet.
- Bosses, after that: the words of the sentence and one wrong one (two little ones when it is short) on the dragon and the foreman, close together and never over the head; the small trolls keep words that do not belong. The arrows on the dodge button point where one leaps, and the marks come at once after a dodge.
- The fire of the dragon splits on the shield and flies off to the sides; not held off, it covers the knight.
- Not dodged or shielded in time: a heart, and no slashes after it. The small trolls stay behind the knight when they strike.
- Bosses: three hearts, as everywhere; the time is right as it is. Potions from the lessons are to work here too when the bosses go into the game.
- Icons: pixel art in the shop, in the lessons and on the map; a plain arrow for the way back, to suit every world; the list of lands is hidden (`hidden` on `#ch-map-title` in map.html) until it is wanted again.
- Words with several meanings: one on a tile, the others in the window after the answer (es to en only, no clock). Flashcards keep all meanings on the card. Ten new sentence patterns with *hacer* show both meanings in their place ("I make a cake", "I do this with my brother"); homework is only met on a side road, so it is left out).
