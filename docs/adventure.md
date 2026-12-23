# How the adventure is put together

Everything below lives in `index.html`. The curriculum graph decides what is open, required, rewarded or bypassed. The map
only draws it.

## Lessons

| Kind | Id | Teaches | Done when |
|---|---|---|---|
| Verbs | `verbs:5` | five verbs: meaning and Present, 35 questions in two sessions | every question was right once |
| Words | `words:family` | one or two word lists | every word was right once |
| Tenses | `pret-reg`, `cmp-pret-imp`... | a tense, or the difference between two | one session is won |
| Integrated | `mix:3a` | 20 sentences, 5 of them from earlier | one session is won |
| Shortcut | `cut:3a` | 13 long sentences, 12 words and forms, all from the roads beside it | one session is won |
| Review, Time Attack | `tb-2`, `ta-fut` | optional | one session is won |

`CH_WORLD_DEFS` holds the graph: `intro` (the way in), two `forks` (`lanes`, then the places where they meet) and `offs`
(side trips, which may end at a treasure `chest:3a` or the checkpoint boss `cp3:w3`).

## What opens what

- A lesson opens when the lessons before it are **passed**: done, or bypassed by a shortcut. Where two roads meet, both.
- Passing a shortcut marks the unfinished lessons beside it in `chData.skipped`. They are open and optional, count as not
  done, and give nothing until they are played. A key gate opens for whoever came by shortcut, the key itself is only
  earned by its lessons.
- The world boss waits when every required lesson of the world is passed. It opens the next world, and everything left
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

`CH_SENTENCES` lists every pattern with the words that may fill it. `tests/sentences.js` checks agreement, and that a
sentence only uses what was taught before its lesson (and, for shortcuts, on the roads it replaces). To read them all:
`node tests/sentences.js all.txt`.

## Saved data, version 5

`spanish-flashcards:challenge`. The change from version 4 happens once, in `chCarryOver`; the old save is kept in
`spanish-flashcards:challenge-backup-v4`.

| Before | Now |
|---|---|
| `Infinitives 3` and `Present 3` both finished | `Infinitives and Present 3` finished |
| only one of them finished | open, every answer kept, not finished |
| any other lesson | the same lesson, same state |
| a word category, whole or in part | its word lesson, as far as it was done |
| a world, lesson or boss that was open | still open (`chData.opened`) |
| XP, coins, keys, items, streaks, beaten bosses, title | unchanged |

New lessons start as not done. The map continues in the first world whose boss is not beaten yet, and explains the change
once. In worlds that are already won the new lessons are extra practice.
