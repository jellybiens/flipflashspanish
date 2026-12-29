# The course check (December 2026)

Four invented learners walked all ten worlds, 48 times altogether, with the game's real lessons, bosses and coins.
`tests/course/play.mjs` is one journey, `tests/course/report.mjs` measures many, `tests/course/ledger.mjs` writes
[vocabulary.md](vocabulary.md) and [verbs.md](verbs.md).

**What this can and can't tell.** How often somebody is wrong was given beforehand, and how long an answer takes is an
estimate. So the check finds what is out of balance and what is missing. It can't say whether a real person enjoys it.

| learner | new words wrong | known words wrong | new grammar wrong | road |
|---|---|---|---|---|
| A beginner | 30 % | 10 % | 25 % | turns, with side trips |
| B good with words | 20 % | 8 % | 40 % | words |
| C good with grammar | 35 % | 12 % | 15 % | verbs |
| D struggling | 45 % | 20 % | 45 % | the shorter one |

Each learner: Spain and Latin America, first road words and verbs, three seeds (1, 2, 3).

## First results, before anything was corrected

| | minutes | right at once | sessions lost | target | |
|---|---|---|---|---|---|
| word lessons | 1.1 | 72 % | 46 % | 4–8 min, under 20 % | short; lost too often |
| verb lessons | 1.6 | 69 % | 62 % | 4–7 min | short; lost too often |
| meetings (`mix`) | 4.8 | 76 % | 85 % | 8–14 min, under 25 % | **lost far too often** |
| checkpoint bosses | 2.1 | 82 % | 52 % at the first try | 70 % won | 10 % ran out of time, the struggling learner 34 % |
| world bosses | 2.9 | 81 % | 70 % at the first try | 70 % won | 3 % ran out of time |
| time attacks | 1.6 | 89 % | 96 % | – | `ta-perf` and `ta-all` can't be done in 100 s at this speed |

English to Spanish is 50 % everywhere. Tiles: 7 in the middle, more than 12 in 2 % of the meetings. Coins allow
potions from the first world on. Nobody is ever locked out: only being lost again and again stops the struggling learner.

### Why so many sessions are lost
Three hearts are three mistakes. In a lesson of twenty questions the third mistake ends it, so the chance to get through is:

| wrong answers | 20 questions, 3 hearts | 20 questions, 5 hearts | 10 questions, 3 hearts |
|---|---|---|---|
| 3 % | 97 % | 100 % | 100 % |
| 5 % | 91 % | 99 % | 98 % |
| 7 % | 80 % | 98 % | 95 % |
| 10 % | 62 % | 91 % | 89 % |
| 15 % | 34 % | 71 % | 74 % |
| 20 % | 15 % | 46 % | 56 % |

Being right 65–90 % of the time and losing fewer than one session in five can't both be had with twenty questions and
three hearts. Hearts and lengths were not to be changed, so this is for the owner to decide.

### What else stands out
- **Words are taught once and then rest.** A word lesson asks each new word once (often ten new ones in a row, 18 at most), and the next time
  is usually far more than 15 questions later. 223 of the 510 words on the roads stood in no sentence at all.
- Twelve verbs that are taught stood in no sentence: pensar, acabar, gastar, seguir, conducir, romper, morir, decidir, intentar, ofrecer, sugerir, construir.
- No sentence is answered right three times in one session. 70 sentences came up in three lessons in a row, each in six journeys of 48 at most.
- Every verb of one road is taught to everybody at a meeting. No verb of the old list is missing: 150 before, 191 now, none twice.

## What was corrected
All 48 journeys were played again afterwards.

| | before | after |
|---|---|---|
| words of the roads in no sentence | 223 | 47 (23 of them from World 1, mostly greetings and numbers) |
| taught verbs in no sentence | 12 | 0 |
| words never met again in a journey | 487 | 386 |
| words met in three lessons or more | 388 | 425 |
| sentences in three lessons in a row | 70, up to 6 journeys | 50, up to 4 journeys |
| sessions lost | – | much the same: that comes from hearts and lengths, see above |

124 new sentence patterns in Worlds 2 to 10, each with words that had already been taught. Every authored sentence was read; these were changed:

| before | now | why |
|---|---|---|
| I was at home when my family lived here | I was always at home when I lived here | meant nothing |
| My sister has improved and is better | My sister has slept and is better | said the same twice |
| ¿Comes la cena en casa después de clase? | ¿Comes en casa después de clase? | *comer la cena* is not what people say |
| My brother told me a lot (me contaba) | My brother used to tell me a lot | *contaba* is a habit |
| preguntar por la calle | preguntar por el puente, por el aeropuerto | could also mean “ask in the street” |
| ¿Te peinaste hoy? | ¿Te peinaste anoche? | in Spain “hoy” wants *te has peinado* |
| didn't, can't | did not / didn’t, cannot / can’t | the long form counts as right too |

## What is covered, and by what
| | |
|---|---|
| every world boss | in all 48 journeys |
| every checkpoint boss | in 48 journeys, World 1 in 18 and World 2 in 30 (where the road taken leads past it) |
| both roads at every fork | 18 to 30 journeys each |
| every shortcut, won and lost | `tests/browser/roads.js`, `sentences.js` |
| leaving a lesson and coming back, saves, older saves | `sessions.js`, `journey.js`, `tests/unit/saves.test.js` |
| opening again without a network | `offline.js` |
| Spain and Latin America, with the same saved names | `region.js` |

## Spain and Latin America
No sentence needs *coger*, and none in Latin America has *vosotros*, *coche*, *zumo* or *nevera*. ¿Adónde?, ¿a dónde? and ¿dónde vas? are all
right, and so are *sigue recto* and *sigue derecho*. Nothing is left open that a test could find; a native speaker of each side has not read it.

## Only reported
- **World 1** is locked. *aquel*, greetings, and numbers over ten hardly come back later.
- **Learners who struggle** (D) lose nine of ten meetings at the first try, and run out of time at 37 % of checkpoint bosses (target: 20 %).
- **World 10** takes a beginner about 175 minutes, World 2 to 7 about 110. No world takes more than twice the usual time.
- **Time attacks** `ta-perf` and `ta-all`: 12 questions in 100 s is less than 8.4 s each. Whether that is possible needs a real thumb.
- Verb and word lessons are over in one to two minutes, below the target of four.
