# Translations in the adventure

The word lists (`verbs`, `nounCategories`, ...) are shared with Flashcards, and saved progress uses their exact wording,
so they stay as they are. The adventure reads them through `chWordItem`, `chGloss` and `chEnParts`, which apply the rules
below. `node tests/words.js` checks every word, verb form and sentence in both directions.

## Rules

- **Two meanings** are asked and answered as one: "You do/make", "to say/tell". The two are a single tile. Each meaning
  alone is right as well. Of **three or more** the first is used and the others are told after the answer.
- In a **sentence** there is never a slash: the meaning that fits is written out.
- **Articles**: `father | el padre` in the list becomes "the father" and "el padre". Days, colours, India and a few others
  have no article in English; they are asked without one in both languages, and "el lunes" counts for "Monday".
- **"The" on its own**: one of el, la, los, las is offered, all four count.
- **ser / estar** and **saber / conocer** never stand in the same word bank, in any form (`CH_RIVALS`). `CH.makeTiles`
  applies this to every question; a pair added to the list is kept apart everywhere.
- **poder**: can (present), could (both pasts), will be able to, would be able to. The infinitive is the tile "to be able".
- **Questions said like statements** ("You are the mother or the sister?") are written beside their pattern as `said`.
  They count, and the usual form is pointed out, except against the clock.

## Corrected or widened meanings

`CH_NOUN_FIX` and `CH_WORD_FIX` hold them all: what is asked (`en`, `es`) and what counts as well (`also`).

| In the list | In the adventure | Why |
|---|---|---|
| French fries, las papas a la francesa | las papas fritas; also las patatas fritas, las papas a la francesa | The first is usual in most of Latin America, the second in Spain, the third in Mexico and Colombia |
| main courses, los platos principales | also los principales, los segundos, los platos fuertes | Short forms used on a menu |
| typical dish, la comida tradicional | the traditional food | It is not one dish |
| furniture, el mueble | the piece of furniture | El mueble is one piece |
| tour, el paseo | the walk/stroll | A paseo is a walk or outing |
| poultry, las aves | the birds | What the words say |
| pot, la vasija | the vessel/pot | A cooking pot is una olla |
| work, la obra | the work of art | Work as in a job is el trabajo |
| knee socks, los calcetines largos | the long socks | What the words say |
| route, la vía | the road/track | A route is la ruta |
| glass, el vidrio | glass (no article) | The material; "the glass" is el vaso |
| juice, computer, cellphone, car, glasses, earring... | the word from the list; the words used elsewhere count too | el zumo, el ordenador, el celular, el auto, las gafas, el pendiente or arete |
| fall, truck, pants, freeway, parking... | fall/autumn, truck/lorry, pants/trousers... | American and British English |

Checked where in doubt: [RAE, zarcillo](https://dle.rae.es/zarcillo),
[RAE, aro](https://www.rae.es/diccionario-estudiante/aro),
[Linguno, arete / aro / pendiente / zarcillo](https://www.linguno.com/wordComparison/esp/arete-aro-pendiente-zarcillo/),
[Inklingo, French fries by country](https://www.inklingo.app/spanish/how-to-say/how-to-say-french-fries-in-spanish),
[SpanishDict, platos principales](https://www.spanishdict.com/compare/platos%20principales/barato). The rest is general
knowledge of the language, not looked up word by word.
