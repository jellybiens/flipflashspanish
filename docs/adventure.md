# How the adventure is put together

Everything below lives in `src/features/adventure/`: the tables in `curriculum/`, what is open or earned in `rules/`, the questions in `questions/`. The curriculum graph decides what is open, required, rewarded or bypassed. The map
only draws it.

## Lessons

| Kind | Id | Teaches | Done when |
|---|---|---|---|
| Verbs | `verbs:5` | five verbs: meaning and Present, 35 questions | two sessions of ten questions are won |
| Words | `words:family` | one or two word lists | its sessions are won: one up to 20 words, two sessions of ten up to 40, three above |
| Tenses | `pret-reg`, `cmp-pret-imp`... | a tense, or the difference between two | one session is won |
| Integrated | `mix:3a` | 20 sentences, 5 of them from earlier | one session is won |
| Shortcut | `cut:3a` | 13 long sentences, 12 words and forms, all from the roads beside it | one session is won |
| Review, Time Attack | `tb-2`, `ta-fut` | optional | one session is won |

A verb or word lesson is also done as soon as everything in it was right once. Its star needs that, and a session
without a mistake. Sessions won are counted in `chData.lessons[id].count` (`chLessonProgress`, `chSessionsNeeded`); a
lost session doesn't count, but its right answers are kept. A session asks what is new first: the meanings of the five
verbs, then one form of every verb before a second of any; for words, those that a sentence on the road uses. What is
left when the lesson is done comes first when it is played again. Bosses and reviews only ask what has been shown.

Which five verbs a group holds is decided in one place, `CH_VERB_RANK`; see [verb-order.md](verb-order.md).

"haber" is only a helper (`CH_HELPER_VERB`): it is met inside the compound tenses ("he comido", "había salido"), never
asked, offered or counted as a verb of its own. It keeps its place in the list, so group 1 has four verbs (28
questions, still two sessions) and no other group has changed. Flashcards still have it.

Nouns come with their article, and the article counts: "el perro" is only "the dog", "un perro" only "a dog", "unos
zapatos" "some shoes". Two questions in five use the second way (`chWaysOf`, `chInWay`). What can't be counted is asked
as "agua": "water" or "some water" (`CH_UNCOUNTED`). Some nouns only make sense with "the" (`CH_ONLY_THE`). All of it
is one word for the saved progress. Another article is always among the tiles, so the choice is a real one.

`CH_WORLD_DEFS` holds the graph: `intro` (the way in), two `forks` (`lanes`, then the places where they meet) and `offs`
(side trips, which may end at a treasure `chest:3a` or the checkpoint boss `cp3:w3`).
The first world also has two bonuses, `bonus:castle` and `bonus:mine`, and the second has `bonus:skull`; they follow the rules of a treasure.

## What opens what

- A lesson opens when the lesson before it is **passed**: done, or bypassed by a shortcut. **Where two roads meet, one of
  them is enough**, whichever it is.
- **A finished lesson also opens the lessons that lead into it** (`back` in `chLessonNeeds`). So a road that was left aside can be
  walked from both ends: whoever finished "Actions and colours" can go back to "Connectors" and "First adjectives", and from there on down.
- The lessons of the other road are then **left aside** (`chLeft`): worth their full reward, counted as not done. Nothing waits for them: not the world boss, not a key gate further on.
- "Start" stands at the furthest open lesson of the road (`S.next`), never at one that was left aside.
- Questions after a meeting point ask first about what the learner's own road taught (`questions/met.js`). Only when that is
  not enough does the rest come in. "Imperative: mixed", say, has nothing else to ask of someone who took the words road.
- **Where roads meet, the lesson first teaches what everybody needs** (`core`, made with `chCore`): a verb group and a few words. Whatever the
  learner doesn't know yet is asked first, so its first session may be words and verbs, and its sentences the second. Nothing essential may stand on
  one road only. `tests/browser/sentences.js` checks that each road alone leads to at least twelve sentences.
- A word lesson can take part of a word list (`'nouns.food:el pan,la leche'`); the rest stays in Flashcards.
- Passing a shortcut marks the unfinished lessons beside it in `chData.skipped`. They are open and optional, count as not
  done, and give nothing until they are played. A key gate opens for whoever came by shortcut, the key itself is only
  earned by its lessons.
- The world boss waits when the end of the road is passed, by either road at each fork. It opens the next world, and everything left
  behind in its own.

## Shortcuts: tries and price

Kept per shortcut in `chData.cuts[id].fails`; numbers in `CH_ECON.shortcut`.

1. Two tries are free.
2. After two failures in a row a try costs 30, 45 or 60 coins, by the difficulty of the world. Passing ends this.
   Finishing lessons beside it does not.
3. Once the road beyond is open the long way round, the shortcut is free revision and failures no longer count.

Leaving, or closing the app, after the first mistake counts as a failure. Answers inside a shortcut are not credited to
the lessons beside it.

## Sentences

`CH_SENTENCES` lists every pattern with the words that may fill it. `tests/browser/sentences.js` checks agreement, and that a
sentence only uses what was taught before its lesson (and, for shortcuts, on the roads it replaces). To read them all:
`npm test sentences -- all.txt`.

## The ten worlds

| World | Verbs | What it adds |
|---|---|---|
| 1 Medieval Kingdom | groups 1 to 4 | who and what, actions, *hay*, food, numbers |
| 2 Pirate Archipelago | 5 to 7 | home, relatives, clothes, size; stem changes |
| 3 Prehistoric Wilderness | 8 to 10 | days, times of day, questions, meals, daily life; *voy a*, *me gusta* |
| 4 Steampunk Empire | 11 to 13 | restaurant, food, shops, money |
| 5 Sci-Fi Frontier | 14 to 16 | places, the way, transport; commands to *tú* |
| 6 Enchanted Forest | 17, 18 | the first past (*hablé*, *fui*), weather, seasons, travel, nature |
| 7 Desert Kingdom | 19 to 21 | irregular past and imperfect, months, story words, party, mood |
| 8 Underwater World | 22 to 24 | the perfect (*he hablado*), body, health, things that break |
| 9 Ancient Civilisations | 25 to 27 | future, conditional, *usted* commands, work, school, plans |
| 10 Cosmic Realm | 28 to 30 | past perfect, subjunctive, *no hagas*, society and ideas |

The exact lists are in `curriculum/lessons.js` and `curriculum/worlds.js`. The first world stays as it is. `say:` lessons (`CH_SAY_LESSONS`) practise
one way of speaking with sentences: *me lo da*, *me gusta*, *más que*, *si*.

Every meeting has its own sentences, at least 25, seven of them long for the shortcut. A lesson with too few fills up with sentences from before it.

## Saved data, version 9

`spanish-flashcards:challenge`. The ten worlds share no road with the eight there were, so an older save starts the journey anew.
It keeps coins, items and the tips already read; the map says so once (`greet`). The save as it was is kept in
`spanish-flashcards:challenge-backup-v8`. All of it is in `save.js`, and `tests/unit/saves.test.js` checks it with saves of every version.
