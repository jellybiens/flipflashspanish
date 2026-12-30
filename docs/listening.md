# Listening questions

Some questions are spoken instead of written. Two kinds:

- **es**: hear Spanish, build the same Spanish sentence. From World 1.
- **en**: hear Spanish, build what it means in English. From World 2.

They stand in for a question; a lesson never gets longer. How often is in `LISTENING` in `src/core/listening.js` (word lessons 15 in 100, verbs, tenses,
shortcuts and Time Attack 20, mixed sentences and endless 25, reviews 30, bosses 15, Learn practice 20), with the most words that are said at once.

## When a question can be heard

`questions/listening.js` decides, `core/session.js` asks it through the hook `hear`. Never two in a row; never before the first word lesson is done; only what
was answered right before or passed over by a shortcut (for a sentence: every word of it); a boss only asks sentences; not longer than the world allows;
a single word that sounds like another one is never asked in English. A new word can be heard when it comes a second time in its own lesson, after it was answered right (`again`: half of them). In a review what the ear doesn't know yet comes more often.

`makeHeard` turns the question into a heard one: exactly what was said counts, wrong tiles that sound like it are taken away (*baca* for *vaca*;
in Latin America *caza* for *casa*), and two words of the answer that sound alike may change places. If nothing useful is left it stays a question to read.

## On the screen

`lessons/listen.js`; the two buttons are in `shared/listen.js` and Learn uses the same ones. It is said once by itself (0.9), the turtle is slow (0.55), both as often as one
likes. The button that speaks stops it, the other one takes over. The tiles are silent, whatever the setting for reading aloud. There is always a Check, also where a tap counts
at once otherwise. After the answer the sentence is shown and said; after a mistake with its meaning and the buttons.

**Can’t listen now** shows the same question to read. It costs nothing, and no more are spoken in that session. The same happens by itself when the voice doesn't begin within four seconds.

Every clock waits while something is said: the bar of a question (`hurry.js`) and the one clock for the whole of the plain Time Attack and the plain bosses.

## Voice

`Speech.hear` in `services/speech.js`: one at a time, and always an end, also on phones that never report one. `Speech.spanish()`: true, false, or null when the phone hasn't named its voices.
Without a Spanish voice there are no listening questions, which is said once. The switch is under Options, Accessibility.

## What is saved

`chData.heard` = `{ id: { es: record, en: record } }`, apart from what was learned by reading (`rules/listening.js`). A record is
`[tries, right, last day, days with a right answer, wrong ones in a row, day of the last right one]`. From it: unseen, learning, familiar, mastered (right on three days).

Tests: `tests/unit/listening.test.js`, `tests/browser/listening.js` with a make-believe voice (`tests/support/voice.cjs`). How it sounds can only be heard on a real phone.
