# Audio for Flip Flash Spanish: what there is, what is needed, and the plan

Stage 1 of the audio studio. Nothing in the game has been changed for it, and no music has been written.

## 1. What the game has today

| | |
|---|---|
| Music | None |
| Sound effects | 10, all worked out by the app itself (`src/services/sounds.js`), no audio files: right, wrong, three streaks, lesson won, three kinds of lost, treasure (and right rises with the streak) |
| Kept for later | "Tumble", a fall for the character, written down in `docs/sounds.md` |
| Switch | Options has one switch, sounds on or off. No volume, nothing for music |
| Starting the audio | Made at the first sound after a touch; wakes audio that the phone put to sleep; a sound that would come too late is dropped |
| Leaving the app | Nothing needed so far, because every sound is short. Music does need it |
| At the same time | One sound only: a new one cuts off the last. Arcade actions need several |
| Offline | Works, because there are no files |
| Spanish read aloud | The voice of the device (`speech.js`), in Learn only |
| Vibration | Eleven patterns, already placed at the right moments of the arcade actions: the sounds can use the same places |

## 2. What I recommend

1. **One audio engine, not two.** The instruments of `sounds.js` move into a part that both the game and the studio use. The present sounds must stay exactly the same, sample by sample; a test compares them before and after.
2. **Music as notes, not files.** A tune is a short text of notes and instruments, a few kilobytes. The device turns it into sound once, then plays that in a loop, so playing costs next to nothing. The end of the last notes is laid over the beginning, so the loop has no gap.
3. **Three volumes**: all, music, effects, with a limiter so that nothing gets too loud when several sounds meet. A few effects at once, with an upper limit; music goes a little quieter under an important sound.
4. **Music stops** when the app is hidden or a scene is left, and goes quiet while Spanish is read aloud.
5. **Settings**: later one more entry, music, inside the settings that are saved already. The sound switch keeps its meaning. Nothing saved is renamed.
6. **Files are the way out, not the first choice.** The studio can save any tune as WAV. If making the music turns out too slow on a phone, the chosen tunes become compressed files.

Measured in this container, not on a phone: working out one minute of music with 1,024 test notes took about 2 seconds the way the present sounds are made, and 4 to 6 seconds with the browser's own synthesizer. One minute takes about 8 MB of memory while it plays, so only the tune that plays is kept. A phone will be slower, so the work is done beside the page, not in its way, and playing starts as soon as the first part is ready. How long that takes on your phone is the first thing to measure in Stage 2.

## 3. Which music plays where

| Place in the game | Music |
|---|---|
| Map | Overworld of the world one is looking at |
| Lessons, reviews, shortcuts | Adventure tests of that world |
| Time Attack | Adventure tests too: no extra pressure |
| Checkpoint, regional and roaming bosses | Regional boss of that world |
| Boss of a world | World boss |
| Summary | Music fades out for the fanfare |
| Main menu, Options, Flashcards, Learn | No music |
| Worlds 3 to 8 | No music until they get their own |

The list speaks of regional and world bosses. The game has four kinds, so the three smaller ones share the regional music. Bosses are still the plain question screen today, without a dragon or a Kraken to see: their music can already play there, their creature sounds have to wait.

Numbers: M1 to M16 for Medieval, P1 to P16 for Pirate, in the order of your list: overworld 1 to 4, tests 5 to 8, regional boss 9 to 12, world boss 13 to 16. Effects are the name and a number, like SWORD-03. In your example report The Wandering Knight is M4, The Castle Duel M7 and Fire Over the Kingdom M12; in this order they are M5, M9 and M15.

Each world gets two or three short motifs of its own. They return in all its music, darker for its bosses.

## 4. The studio

```
_audio-studio/
  index.html  studio.js  studio.css
  selections.js           favourite, final, needs adjustment, rejected, notes, report
  worlds.js               the list of worlds and categories: a new world is one more entry
  compositions/medieval/  compositions/pirate/
  effects/
src/services/audio/       instruments and engine, shared with the game
```

- Not part of the game: no menu leads to it, and the game does not load it.
- The normal build of the game leaves it out; it gets a build of its own that makes one single file.
- Choices are saved on the device under a name of their own, apart from the progress in the game.
- The report is plain text to copy.

## 5. Every sound

147 interactions: **62 in the game now**, **56 in the arcade lessons** (they work, and are still on trial), **15 planned**, **14 future**. 42 of them were not in your list (marked with +). 9 get no sound of their own, because another one is heard at that moment or silence is better. 10 have a sound already; it stays in the studio as number 01, next to new ones.

That makes 247 sounds with all variations, 200 of them for what exists now. I suggest making those first, and the planned and future ones when their scene is built.

"Now" means that the interaction exists, not that it has a sound.

### Character movement

| Id | What happens | When | Variations | Note |
|---|---|---|---|---|
| STEP | Footsteps, walking on | Arcade | 3 | very soft, changes a little every step |
| RUN | Running (wolves, run-up) | Arcade | 2 |  |
| JUMP | Jump over the gap | Arcade | 3 |  |
| LAND | Landing after a jump or dash | Arcade | 2 |  |
| LAND-HEAVY | Heavy landing | Future | 1 | no heavy fall yet |
| DASH | Dash through the spikes | Arcade | 3 | the list's "rolling or dodging" |
| SLIDE | Sliding | Future | 1 |  |
| CLIMB | Climbing out of the gap | Arcade | 2 |  |
| FALL | Falling into the gap | Arcade | 2 | same moment as "falling into a gap" under hazards |
| STUMBLE | Stumbles | Arcade | 1 | after the slingshot stones |
| HURT | The knight is hurt | Arcade | 3 | when it hits, not when the answer is judged |
| COLLAPSE | Out of hearts, falls down | Arcade | 3 | "Tumble" in docs/sounds.md was kept for this |
| RISE | Gets up again after the correction | Arcade | 2 |  |
| CHEER | Cheers after the last question | Arcade | 2 | leads into the lesson fanfare |
| + KNEEL | Stays down while the correction is read | Arcade | none | silent on purpose: one is reading |

### Weapons and combat

| Id | What happens | When | Variations | Note |
|---|---|---|---|---|
| SWORD-DRAW | Sword drawn | Planned | 1 | at the start of a goblin or wizard |
| SWORD | Sword slash, each cut | Arcade | 3 |  |
| SWORD-HEAVY | Last, heavy blow | Arcade | 3 |  |
| SWORD-HIT | Sword lands | Arcade | 2 | may be one sound with the slash |
| CLASH | Sword on sword | Future | 2 | for the black knight |
| BLOCK | Shield blocks | Arcade | 3 | stones and fire differ, see STONE-SHIELD and FIRE-SHIELD |
| PARRY | Shield sends the arrow back | Arcade | 3 |  |
| BOW-DRAW | Bow drawn and held | Arcade | 2 | once; the long hold is silent |
| ARROW | Arrow shot | Arcade | 3 |  |
| ARROW-FLY | Arrow in the air | Arcade | 1 |  |
| ARROW-HIT | Arrow hits (knight or archer) | Arcade | 2 |  |
| FIRE | Fireball thrown | Arcade | 3 |  |
| FIRE-FLY | Fireball in the air | Arcade | 1 |  |
| FIRE-HIT | Fireball hits the knight | Arcade | 2 |  |
| + FIRE-SHIELD | Fireball bursts on the shield | Arcade | 2 |  |
| MAGIC | Other magic shot | Future | 2 | for the witch |
| BOOM | Explosion | Future | 2 | pirate world |
| ENEMY-HIT | Enemy is hit | Arcade | 3 |  |
| ENEMY-DOWN | Enemy beaten | Arcade | 3 |  |
| + SHIELD-UP | Shield raised (button held) | Arcade | 1 |  |
| + SLING-DRAW | Slingshots drawn and held | Arcade | 1 |  |
| + SLING | Slingshot let go | Arcade | 2 |  |
| + MARCH | Walks on behind the shield | Arcade | 1 |  |
| + SMOKE | The wizard appears out of smoke | Arcade | 2 |  |

### Hazards

| Id | What happens | When | Variations | Note |
|---|---|---|---|---|
| STONE-SHIELD | Stones on the shield | Arcade | 3 |  |
| ROCKS-FALL | Falling rocks | Future | 1 |  |
| STONE-HIT | Stone hits the knight or the ground | Arcade | 2 |  |
| SPIKES-UP | Spikes come up | Arcade | 2 | they go up and down while one waits: only heard while acting |
| SPIKES-DOWN | Spikes go back | Arcade | 1 |  |
| TRAP | Trap goes off | Arcade | 2 | wrong answer at the spikes |
| BLADE | Swinging blade | Future | 2 |  |
| BRIDGE | Bridge breaks | Future | 1 | the bridge was replaced by the wizard |
| CRACK | Ground cracks | Future | 1 |  |
| GAP-FALL | Falls into the gap | Arcade | none | is FALL |
| GATE-OPEN | Gate opens | Future | 1 | locked gate idea |
| GATE-CLOSE | Gate closes | Future | 1 |  |
| RUMBLE | Rumble | Future | 1 | world boss |

### Enemies and creatures

| Id | What happens | When | Variations | Note |
|---|---|---|---|---|
| GOBLIN | Goblin notices the knight | Arcade | 2 | small, middle and big: higher or lower |
| GOBLIN-HIT | Goblin strikes | Arcade | 2 |  |
| GOBLIN-HURT | Goblin hurt | Arcade | 3 |  |
| GOBLIN-DOWN | Goblin beaten | Arcade | 2 |  |
| + GOBLIN-LAUGH | Goblin runs off after winning | Arcade | 1 |  |
| + GANG-RUN | The three little goblins run away | Arcade | 1 |  |
| WOLF-BARK | Wolves bark | Arcade | 2 |  |
| WOLF-GROWL | Wolves heard behind | Arcade | 2 | the moment one looks back |
| WOLF-BITE | Wolves leap | Arcade | 2 |  |
| WOLF-WHIMPER | Wolves fall behind | Arcade | 1 |  |
| + ARCHER-DOWN | Archer hit by the own arrow | Arcade | 1 |  |
| + WIZARD-DOWN | Wizard beaten | Arcade | 2 |  |
| + WIZARD-LAUGH | Wizard wins | Arcade | 1 |  |
| DRAGON | Dragon roars | Planned | 3 | world boss; the dragon on the map stays silent |
| DRAGON-WING | Dragon wings | Planned | 1 |  |
| DRAGON-FIRE | Dragon breathes fire | Planned | 2 |  |
| PIRATE-HIT | Pirate attacks | Planned | 2 |  |
| PIRATE-DOWN | Pirate beaten | Planned | 2 |  |
| SKELETON | Skeleton moves | Planned | 2 |  |
| SKELETON-HIT | Skeleton attacks | Planned | 2 |  |
| SKELETON-DOWN | Skeleton falls apart | Planned | 2 |  |
| CANNON-LOAD | Cannon loaded | Planned | 1 |  |
| CANNON | Cannon fires | Planned | 3 |  |
| CANNON-HIT | Cannonball hits | Planned | 2 |  |
| KRAKEN | Kraken roars | Planned | 3 |  |
| KRAKEN-ARM | Kraken arm moves | Planned | 1 |  |
| KRAKEN-HIT | Kraken arm strikes | Planned | 2 |  |

### Learning

| Id | What happens | When | Variations | Note |
|---|---|---|---|---|
| WORD | Word chosen and placed | Now | 3 | one event in the game: a tap places the word. Heard most of all |
| WORD-BACK | Word taken back | Now | 2 | also Backspace |
| + WORD-MOVE | Word dragged to another place | Now | 1 |  |
| RIGHT | Right answer | Now | 3 | has a sound: rises with the streak |
| WRONG | Wrong answer | Now | 3 | has a sound |
| WORD-RIGHT | Right word, judged word by word | Now | 2 | plain and arcade; also moves the action on |
| WORD-WRONG | Wrong word, judged word by word | Now | 2 | now the same sound as WRONG |
| CHECK | Check pressed | Now | none | silent on purpose: the result is heard at once |
| STREAK | Streak of 5, 10, 15 | Now | 3 | has three sounds |
| HEART-LOST | Heart lost | Now | none | always together with WRONG: one event, one sound |
| HEART-BACK | Heart restored | Now | none | is POTION |
| POTION | Potion used | Now | 2 |  |
| SKIP | Skip scroll used, question skipped | Now | 2 |  |
| SPELL | Elimination spell used | Now | 2 |  |
| + TIME | Time extension used | Now | 2 |  |
| LEARNED | Something new learned | Now | 1 | when a lesson is complete for good, in the summary |
| AGAIN | A missed question comes back | Now | 1 | not marked on screen today: maybe leave out |
| SKIPPED | Question skipped | Now | none | is SKIP |
| NOTE | Explanation or correction opens | Now | 1 |  |
| + NOTE-CLOSE | Explanation closed | Now | 1 |  |
| READY | Action button appears | Arcade | 2 |  |
| + PRESS | Action button pressed | Arcade | 2 |  |
| + TOO-EARLY | Pressed at the wrong moment | Arcade | 1 | soft: it costs nothing |
| + NOW | Slash button lights up | Arcade | 1 |  |
| + ALL-RIGHT | Everything right in one lesson (star) | Now | 2 | not marked with a sound today |
| + CLOCK | Last 15 seconds of a timed challenge | Now | 1 | only bosses and Time Attack; optional |
| + TIMEOUT | Time is up | Now | 1 | now a lost sound |
| + LISTEN | Spanish read aloud in Learn | Now | none | voice of the device; music would go quiet meanwhile |

### Rewards

| Id | What happens | When | Variations | Note |
|---|---|---|---|---|
| COIN | Coin | Now | 3 | coins are only shown in the summary |
| COINS | Many coins | Now | 2 |  |
| XP | Experience | Now | 1 |  |
| LESSON | Lesson won | Now | 3 | has a sound |
| LOST | Lesson lost | Now | 3 | has a sound |
| OPENED | New lesson opened | Now | 2 |  |
| BOSS-WON | Regional or other small boss beaten | Now | 2 | now the lesson fanfare |
| WORLD-WON | World boss beaten | Now | 3 | now the lesson fanfare |
| CHEST | Treasure opened | Now | 3 | has a sound |
| BONUS | Timing bonus | Future | 1 | on hold: needs its own approval |
| PERFECT | Perfect moment | Future | 1 | goes with the timing bonus |
| + KEY | Key earned | Now | 2 |  |
| + WORLD-OPEN | Clouds part over a new world | Now | 2 |  |
| + BOSS-APPEARS | A new boss is waiting | Now | 1 |  |
| + LOST-BOSS | Lost to a small boss | Now | 1 | has a sound |
| + LOST-WORLD | Lost to a world boss | Now | 1 | has a sound |
| + BOUGHT | Bought in the shop | Now | 2 |  |
| + NO-COINS | Not enough coins | Now | 1 |  |
| + PAY-SHORTCUT | Paid for a shortcut | Now | 1 |  |

### Menus and map

| Id | What happens | When | Variations | Note |
|---|---|---|---|---|
| CLICK | Button | Now | 2 |  |
| OPEN | Menu or window opens | Now | 1 |  |
| CLOSE | Menu or window closes | Now | 1 |  |
| PICK | Option chosen | Now | 1 |  |
| TAB | Tab changed | Now | 1 |  |
| OK | Confirmed | Now | 1 |  |
| CANCEL | Cancelled, back | Now | 1 |  |
| ERROR | Not possible | Now | 1 |  |
| NODE | Place on the map chosen | Now | 2 |  |
| + NODE-LOCKED | A place that is still shut | Now | 1 |  |
| + BOSS-NODE | Boss chosen on the map | Now | 1 |  |
| + TRAVEL | Travel to a world, "Go there" | Now | 1 |  |
| + START | Lesson starts | Now | 2 |  |
| + BOSS-START | Boss starts | Now | 2 |  |
| + SWITCH | Switch on or off | Now | 1 |  |
| + CARD-FLIP | Flashcard turned | Now | 1 |  |
| + CARD-RIGHT | Flashcard swiped: known | Now | 1 |  |
| + CARD-LEFT | Flashcard swiped: not known | Now | 1 |  |
| + DECK-DONE | End of a pack of flashcards | Now | 1 |  |
| + LEARN-RIGHT | Right in Learn | Now | none | has a sound: RIGHT |
| + LEARN-WRONG | Wrong in Learn | Now | none | has a sound: WRONG |

## 6. Rules for the effects

- One event, one sound. A wrong answer, its lost heart and its buzz are one event.
- Words are heard hundreds of times: very short, soft, and never twice at exactly the same height.
- While a question waits there is no sound from the scene: no growling, no spikes going up and down. Nobody is rushed.
- Nothing is told by sound alone. The game stays the same with the sound off.

## 7. Stages

| Stage | What | How it is checked |
|---|---|---|
| 1 | This plan | You |
| 2 | Studio with one short test tune and the 10 present sounds | Present sounds unchanged; loops without a gap; choices survive a reload; layout on a phone; speed on your phone |
| 3 | 16 Medieval tunes, then stop | Loudness, loops and harsh tones measured; you listen |
| 4 | 16 Pirate tunes, then stop | the same |
| 5 | Effects for what exists now | Rapid repeats; over every kind of music |
| 6 | Your choices adjusted | the same again |
| 7 | Into the game, only after your yes | All tests of the game, offline, Android |

## 8. What I can't do

I can't hear. I can measure loudness, gaps, harsh tones and whether the notes fit together, but whether a tune is good is yours to judge. Nor can I test on a real phone, with its speaker or with headphones.
