# Check of the Spanish, 28 December 2026

A list of what I found, and what became of it. **Put right on the same day:** everything under A and C, B, the *zumo* in Madrid, and
the word lists under D. The lists themselves (`src/data/nouns.js`, `adjectives.js`) keep their wording, because saved progress hangs
on it; the better word stands beside it in `src/data/word-notes.js`, and Flashcards now uses that too. E became a setting: Options →
Which Spanish, with the words of each side in `src/data/regions.js`. The line numbers below are those from before.

## What was looked at

| What | How much | Result |
|---|---|---|
| Sentence patterns of the Adventure | all 280 patterns of the 16 lessons read by hand; they make 981 sentences, of which I read one or two of nearly every pattern as the app writes them | 1 wrong answer accepted, 6 unnatural |
| Verb forms | 5,370 forms compared with an outside table, all commands and -ando / -iendo forms read by hand | no mistakes |
| Word lists | every noun, adjective, verb meaning and grammar word | 3 plain mistakes, the rest are choices |
| Learn | all lessons, sentences, topics and the café conversation | 1 thing to put right |
| Notes after an answer, demos (dragon, mine, pirates) | all | no mistakes |

The outside table is broken for *pasar* and *suceder*; I checked those two myself. All the rest is my own knowledge of
Spanish, not that of a native speaker. For the points under C and D it is worth asking one.

"Cards" below means that only Flashcards shows it: the Adventure already puts it right (`src/data/word-notes.js`).

## A. Plain mistakes

1. **bigote** has the Spanish word on both sides. Should be *moustache*. Cards. `nouns.js:355`
2. **Korea = Corea del Sur** says South Korea. Should be *South Korea*. Cards. `nouns.js:614`
3. **to be (temporal)** for *estar*: "temporal" is not the English word; it would be *temporary*. And that rule itself misleads:
   *Madrid está en España* is not temporary. Better: *to be (how or where)*, with *ser* as *to be (what or who)*. Cards. `verbs.js:45`, `verbs.js:33`
4. **This fruit is ripe** also accepts *es madura*. Ripe is only *está madura*; *es madura* means mature. `sentences.js:205`
5. **jóvenes** loses its accent: the app makes *jovenes*, the plural of *joven*. No sentence uses it now, so I found no place
   where a player sees it, but it will show as soon as one does. `core/word-items.js:89`. In the same place *cualquiera* becomes *cualquieras* (should be *cualesquiera*, which nobody needs).

## B. Understandable, but a Spanish speaker would say it differently

6. **We had two dogs**: *tuvimos dos perros*. For having pets it is *teníamos*, and that is not accepted. `sentences.js:90`
7. **The boy had a dog and the girl had a cat**: *tuvo*. Same: *tenía*, not accepted. `sentences.js:99`
   Both stand in a lesson on the preterite. I would replace them with something that happens once, such as *compramos dos perros*.
8. **I wanted to see the lions but I could not**: *quise ver … no pude*. Right, but it sounds like "I tried to"; *quería ver* is more usual and not accepted. `sentences.js:98`
9. **I have tried to use that bicycle but I could not**: *he intentado … pero no pude* mixes two tenses. *No he podido* should count too. `sentences.js:180`
10. **We will have finished on Friday**: English and Spanish both want "by Friday", *para el viernes*. `sentences.js:301`
11. **The bakery does not open on Sunday**: for every Sunday it is *los domingos*. *El domingo* is right for this Sunday only. `sentences.js:183`
12. **Nadie sabe.** Usually *Nadie lo sabe.* `grammar.js:197`
13. **Yo también quiero** = "I want it too": there is no "it" in the Spanish. *I want some too* fits better. `grammar.js:182`
14. **la Luna** with a capital, while *el sol* has a small letter. In ordinary sentences it is *la luna*. `nouns.js:232`, `sentences.js:108`, `:115`
15. **el Este**: a direction takes a small letter, *el este*. `nouns.js:612`

## C. Right answers that are not accepted

16. *suficiente* beside *bastante* for "enough". `sentences.js:262`, `:267`
17. *fuera* beside *afuera* for "outside"; *fuera* is the usual word in Spain. `sentences.js:251`
18. *a una ambulancia* beside *a la ambulancia* (small). `sentences.js:228`
19. *teníamos*, *tenía*, *quería*, *no he podido*: see 6 to 9.

## D. Word lists: another word would fit better

| In the list | What it really says | Better | Where |
|---|---|---|---|
| typical dish = la comida tradicional | traditional food | el plato típico | Cards, `nouns.js:283` |
| pot = la vasija | vessel | la olla | Cards, `:307` |
| furniture = el mueble | one piece of furniture | los muebles | Cards, `:391` |
| route = la vía | road, track | la ruta | Cards, `:441`, `:599` |
| tour = el paseo | walk, stroll | el recorrido, la visita guiada | Cards, `:602` |
| poultry = las aves | birds | las aves de corral | Cards, `:193` |
| doll = el muñeco | male doll, puppet | la muñeca (the Adventure accepts it) | `:564` |
| work = la obra | work of art | la obra de arte | Cards, `:550` |
| Andes Mountains = Montañas de los Andes | not the usual name | la cordillera de los Andes, los Andes | `:615` |
| fish = el pescado, under Animals | fish on a plate | keep *el pez* here, *el pescado* under Food | `:173` |
| grove = la floresta | rare word | la arboleda | `:249` |
| headdress = la toca | a nun's cap | el tocado | `:345` |
| earring = el zarcillo | only in some countries | el pendiente (Spain), el arete (Latin America) | `:339` |
| turn = la vuelta | a turn round, a lap | say "lap / turn", or *el turno* for whose turn it is | `:951` |
| quiet = tranquilo | calm | callado, silencioso | Cards, `adjectives.js:95` |
| plastic = plástico | right, but things are *de plástico* | de plástico | `adjectives.js:133` |
| any = cualquiera | before a noun it is *cualquier* | add *cualquier* | `adjectives.js:154` |
| **protruding = salido** | in Spain also slang for "horny" | saliente | `adjectives.js:279` |
| bulging = saltado | mostly of eyes | abultado | `adjectives.js:280` |
| standing = parado | in Spain: stopped, out of work | de pie | `adjectives.js:282` |
| English / British = inglés | English only | British is *británico* | `adjectives.js:328` |
| age-old = añoso, tiny = pequeñajo | rare; childish | antiguo, diminuto | `adjectives.js:42`, `:52` |
| to like = gustar | *yo gusto* is "people like me" | to please / to be liked | Cards, `verbs.js:467` |
| to report = informar | to inform | to inform / to report | `verbs.js:852` |
| to set = establecer | to establish | to establish / to set up | `verbs.js:1347` |
| to wake up = despertar | to wake someone; yourself is *despertarse* | say so in brackets | `verbs.js:611` |

Without an article, where all the others have one: *patines en línea*, *carros chocones*, *frutas y verduras*, *edificios y lugares*.

## E. Spain and Latin America mixed

The app teaches *vosotros*, *coche*, *camarero*, *móvil* and *patoso* (Spain) beside *jugo*, *anteojos*, *estacionamiento*, *computadora*,
*el video*, *el radio*, *carros chocones* and *zarcillo* (Latin America). None is wrong, and the Adventure accepts both.

It is out of place once: the café conversation in Learn is **in Madrid**, with euros, and has you order *un jugo de naranja*.
There everyone says *un zumo de naranja*. `learn/conversations.js`, second round

## Verb forms that are right but hardly exist

Commands of *poder* and *significar* ("be able!", "mean!") are shown in Flashcards. Nobody says them.
In the preterite *conocer*, *saber* and *querer* change meaning: *conocí* is "I met", *supe* "I found out", *quise* "I tried to". A note after the answer would help.
