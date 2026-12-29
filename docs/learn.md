# Learn

Learn is for new Spanish, Flashcards for revision, Adventure for putting it to use. It has the same ten worlds as
Adventure, all of them open. Nothing can be lost in Learn, and Adventure never waits for it.

## Where things are

| Place | What is in it |
|---|---|
| `src/data/learn/` | What is taught, as tables: `lessons`, `sentences`, `conversations`, `topics`, `verb-lessons`, `world-lessons`, `course`, and `words` (the few words no other list has) |
| `src/core/learn/` | The rules: every activity as a list of steps, checking a sentence and saying what is wrong, the steps of a verb lesson |
| `src/features/learn/` | The screens: `pages` (menu with the worlds, topics), `player` (plays the steps), `steps` (how each kind looks), `tiles`, `progress` |
| `src/app/revision.js` | The way from Learn to Flashcards |
| `src/app/learn-and-adventure.js` | The way between Learn and Adventure |

All activities are lists of steps, played by the same player. Verb forms come from `core/verb-forms.js`, words from the
lists of the app, by the same names Flashcards uses.

## Adding to it

- **A lesson**: an entry in `lessons.js`. Introduce every word with a `word` step before a question asks for it.
- **The lesson of a world**: an entry in `world-lessons.js`, written short; `core/learn/guided.js` makes the steps: words, an
  explanation of 60 words at most, a change to spot, and six questions.
- **Sentences**: an entry in `sentences.js`. `wrong` are the words that don't belong; `verb`, `noun`, `adj` and `inf` say
  what the sentence is about, and the explanations of mistakes follow from that.
- **A conversation**: an entry in `conversations.js`. The first round has English beside it, the second doesn't.
- **A topic**: an entry in `topics.js`, with words that are in the lists already.
- **A verb**: an entry in `verb-lessons.js`; its forms are worked out. The verb must be in the list of verbs. The way it is
  told is meant for regular verbs.

Then put its id in `course.js`, in the world it belongs to. `npm run test:unit` finds words that don't exist, questions
without an answer, forms that disagree with the conjugations, and mistakes nobody explains. Text between stars (`*hola*`)
is Spanish. **Never rename an id**: it is in people's saves.

## Between Learn and Adventure

`course.js` says for every world which lesson explains what is new in it (`guide`), and which lessons of Adventure first
ask for it (`before`). Adventure offers it in three places, never in the way: under the description of those lessons, the
first time in a new world, and after losing the same thing twice in a row (once in a world, until the app is closed).
The arrow back, the phone's back button and "Continue to Adventure" return to exactly where Adventure was left.

## What is saved

Under `spanish-flashcards:learn`: which activities were started and finished, the step to go on with, the best result, and
which words of a topic were opened. Nothing else in the app is changed by it.

## Revision

Words of finished activities show up in Flashcards under "From Learn", and a lesson offers its own words when it ends. They
are the same cards as in the other decks, so their history is shared and nothing comes twice. Only the words of
`data/learn/words.js` have a deck of their own, `spanish-learn:words`. Those five (café, té, tostada, la cuenta, quisiera)
are not in the common lists on purpose: words added there would change the lessons of Adventure.
