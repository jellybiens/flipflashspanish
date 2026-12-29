# The order of the verbs

The app has 191 verbs. The adventure teaches 150 of them; the other 41 are in Flashcards. This is about the order in which the adventure teaches
them: 30 groups of five. One list decides it, `CH_VERB_RANK` in `src/data/verb-order.js`. Group 7 is the same five verbs in every
tense, and mixed lessons, shortcuts, reviews and bosses draw on the groups already taught.

## How the order was made

1. **How often is each verb said?** For every verb, all its forms in the app (all tenses and persons) were counted in
   a public word count of Spanish film and television subtitles [1]. Subtitles come close to everyday speech: a
   subtitle-based count predicts how quickly people recognise words better than counts from books and newspapers [2].
2. **Forms that are mostly another word were left out**, or they would lift the wrong verbs: "como" (like, as) for
   comer, "para" (for) for parar, "nada" (nothing) for nadar, "entre" for entrar, "trabajo" for trabajar, "viaje" for
   viajar, and others like them. Of "mira" and "oye", often mere exclamations, a third was counted. A form of two verbs
   ("fue") counted half for each.
3. **What do beginners need?** Verbs in the A1 vocabulary list of a Spanish course that follows the usual levels [3] were moved
   up by a factor of about 2.8 in frequency, verbs in its A2 list [4] by about 1.6. That brings forward daily life (beber, cenar,
   bailar, nadar) that film dialogue rarely mentions.
4. **What films exaggerate** was put down: matar and amar (in Spain "querer" does most of that work), by a factor of 3.
5. **Sentences only use verbs already taught.** The integrated lessons have fixed sentences, so a verb in one of them
   can't come later than its lesson. Where rank and sentence disagreed, the verb went as late as the sentence allows.
   That moved these up by two groups or more: encontrar, conocer, escribir, perder, caer, estudiar, decidir, preferir, enseñar, mostrar, visitar, nadar, descansar, cocinar, desayunar.

The result was compared with two published rankings: the best-known frequency dictionary [5] and a recent list of the
top 100 from the same kind of data [6]. All three agree on the first
eight (ser, estar, haber, tener, ir, hacer, poder, decir) and on saber, querer and ver close behind.

## haber

"haber" stands in group 1 of the list but is not asked there: it is only met as the helper of the compound tenses. It
keeps its place so that the other groups stay as they are.

## Limits

- The counts are of forms, not of meanings, and subtitles are partly translations from English.
- The adventure theme played no part, except through the sentences in step 5.

## Order in use (since saved data version 9)

The ten-world course needs verbs in the order in which people talk about their day: the house, meals, shops, the way, then what happened.
So 41 verbs were added (`NEW_VERBS`), and those that beginners need least moved behind the thirtieth group.
The first four groups are those of the first world, which stays as it is.

| Group | Verbs |
|---|---|
| 1 | ser, estar, tener, ir, haber |
| 2 | hacer, poder, querer, comer, beber |
| 3 | correr, leer, escribir, hablar, vivir |
| 4 | caminar, mirar, escuchar, dormir, comprar |
| 5 | ver, saber, decir, dar, llamar |
| 6 | venir, salir, poner, traer, llevar |
| 7 | jugar, pensar, entender, preferir, encontrar |
| 8 | trabajar, estudiar, descansar, cocinar, limpiar |
| 9 | terminar, acabar, quedar, desayunar, preparar |
| 10 | abrir, cerrar, lavar, levantar, despertar |
| 11 | gustar, pagar, vender, gastar, costar |
| 12 | empezar, volver, pedir, deber, sentir |
| 13 | usar, devolver, secar, servir, conseguir |
| 14 | llegar, entrar, cruzar, seguir, conducir |
| 15 | buscar, preguntar, contestar, esperar, ayudar |
| 16 | viajar, tomar, pasar, subir, bajar |
| 17 | llover, nevar, cambiar, parar, mostrar |
| 18 | nadar, volar, pescar, saltar, nacer |
| 19 | recordar, olvidar, conocer, perder, romper |
| 20 | ganar, celebrar, regalar, elegir, contar |
| 21 | tocar, pintar, dibujar, bailar, cantar |
| 22 | doler, necesitar, mejorar, caer, morir |
| 23 | arreglar, funcionar, encender, apagar, oír |
| 24 | guardar, cortar, meter, sacar, recoger |
| 25 | decidir, intentar, ofrecer, sugerir, explicar |
| 26 | vestirse, peinarse, ducharse, bañarse, sentarse |
| 27 | casarse, preocuparse, despedirse, parecer, compartir |
| 28 | descubrir, construir, destruir, aprender, enseñar |
| 29 | suceder, permitir, evitar, recibir, creer |
| 30 | salvar, robar, escapar, crecer, visitar |

Only in Flashcards: dejar, significar, andar, cenar, enviar, mantener, probar, mover, responder, repetir, quitar, desear, tirar, amar, matar, continuar, practicar, considerar, disfrutar, aparecer, oler, obtener, permanecer, convertirse, girar, incluir, alcanzar, besar, informar, requerir, sostener, establecer, almorzar, añadir, conversar, abrazar, liderar, escalar, proveer, excluir, cepillar.

## Order of saved data versions 6 and 7

The rest of this page (moves and reasons) is about this order, made as told above.

| Group | Verbs |
|---|---|
| 1 | ser, estar, tener, ir, haber |
| 2 | hacer, saber, poder, ver, decir |
| 3 | creer, hablar, querer, venir, llamar |
| 4 | sentir, volver, necesitar, pasar, llegar |
| 5 | salir, entender, vivir, dar, escuchar |
| 6 | dejar, trabajar, pensar, encontrar, conocer |
| 7 | esperar, tomar, seguir, entrar, empezar |
| 8 | mirar, gustar, llevar, escribir, perder |
| 9 | parecer, comer, terminar, oír, cambiar |
| 10 | buscar, jugar, quedar, pagar, poner |
| 11 | abrir, leer, correr, beber, morir |
| 12 | recordar, cerrar, comprar, ganar, caer |
| 13 | pedir, traer, vender, aprender, preguntar |
| 14 | usar, conseguir, intentar, ayudar, estudiar |
| 15 | bailar, significar, dormir, cantar, tocar |
| 16 | andar, recibir, subir, olvidar, decidir |
| 17 | levantar, cenar, enviar, preparar, sacar |
| 18 | suceder, costar, preferir, enseñar, mostrar |
| 19 | bajar, mantener, caminar, viajar, probar |
| 20 | parar, mover, limpiar, responder, visitar |
| 21 | repetir, quitar, cortar, despertar, romper |
| 22 | compartir, conducir, nadar, descansar, cocinar |
| 23 | permitir, crecer, servir, desear, tirar |
| 24 | amar, matar, continuar, practicar, desayunar |
| 25 | explicar, considerar, disfrutar, aparecer, oler |
| 26 | obtener, nacer, ofrecer, construir, sugerir |
| 27 | permanecer, convertirse, girar, incluir, alcanzar |
| 28 | besar, informar, gastar, requerir, sostener |
| 29 | establecer, almorzar, añadir, conversar, abrazar |
| 30 | liderar, escalar, proveer, excluir, cepillar |

## Original order

| Group | Verbs |
|---|---|
| 1 | ser, estar, haber, tener, hacer |
| 2 | poder, decir, ir, ver, dar |
| 3 | saber, querer, llegar, pasar, poner |
| 4 | parecer, creer, hablar, llevar, dejar |
| 5 | seguir, encontrar, llamar, venir, pensar |
| 6 | salir, volver, tomar, conocer, vivir |
| 7 | sentir, mirar, empezar, esperar, buscar |
| 8 | entrar, trabajar, escribir, perder, entender |
| 9 | pedir, recibir, recordar, terminar, permitir |
| 10 | aparecer, conseguir, servir, sacar, necesitar |
| 11 | mantener, leer, caer, cambiar, abrir |
| 12 | considerar, oír, convertirse, ganar, traer |
| 13 | morir, explicar, preguntar, tocar, estudiar |
| 14 | alcanzar, nacer, correr, pagar, ayudar |
| 15 | gustar, jugar, escuchar, ofrecer, levantar |
| 16 | intentar, usar, decidir, repetir, olvidar |
| 17 | comer, mostrar, enseñar, aprender, cortar |
| 18 | beber, cerrar, continuar, preferir, significar |
| 19 | responder, viajar, comprar, visitar, caminar |
| 20 | bailar, cantar, practicar, preparar, limpiar |
| 21 | compartir, descansar, dormir, andar, cocinar |
| 22 | romper, nadar, conducir, costar, oler |
| 23 | probar, abrazar, besar, desayunar, cenar |
| 24 | despertar, cepillar, disfrutar, desear, quedar |
| 25 | bajar, subir, girar, liderar, mover |
| 26 | escalar, conversar, informar, sugerir, obtener |
| 27 | sostener, proveer, crecer, construir, requerir |
| 28 | parar, matar, enviar, amar, incluir |
| 29 | excluir, establecer, añadir, quitar, gastar |
| 30 | vender, suceder, permanecer, tirar, almorzar |

## Large moves

31 verbs stay in their group. These move by eight groups or more. "Said" is the count in the subtitles, in
thousands, after step 2.

### Earlier

| Verb | From group | To group | Said | Beginner list |
|---|---|---|---|---|
| vender | 30 | 13 | 65k | A1 |
| quedar | 24 | 10 | 231k | A2 |
| suceder | 30 | 18 | 91k |  |
| enviar | 28 | 17 | 70k | A2 |
| escuchar | 15 | 5 | 265k | A1 |
| subir | 25 | 16 | 77k | A2 |
| quitar | 29 | 21 | 41k | A2 |
| parar | 28 | 20 | 79k |  |
| comer | 17 | 9 | 161k | A1 |

### Later

| Verb | From group | To group | Said | Beginner list |
|---|---|---|---|---|
| aparecer | 10 | 25 | 39k |  |
| convertirse | 12 | 27 | 23k |  |
| permitir | 9 | 23 | 60k |  |
| servir | 10 | 23 | 56k |  |
| considerar | 12 | 25 | 40k |  |
| alcanzar | 14 | 27 | 20k |  |
| explicar | 13 | 25 | 40k |  |
| nacer | 14 | 26 | 22k | A2 |
| ofrecer | 15 | 26 | 31k |  |
| mantener | 11 | 19 | 87k |  |

## Reasons for the main decisions

- **ir, hacer, saber, poder, ver, decir** stay in the first two groups: with ser, estar, tener and haber they carry
  ordinary conversation.
- **necesitar, gustar, comer, jugar, quedar, comprar, dormir** came late although beginners need them early.
  They are said far more often than most of the verbs that stood before them.
- **permitir, aparecer, considerar, alcanzar, ofrecer** came early although they are more at home in written and
  formal Spanish.
- **matar** would be in the first half by count alone. Outside films it is no beginner's verb.
- **Irregular verbs** were not moved for being irregular: the most frequent ones are irregular, and the lessons on
  regular forms pick the regular verbs out of the groups taught so far.

## Saved progress

An older journey starts anew with the ten worlds; see [adventure.md](adventure.md).

## Sources

1. Hermit Dave, *FrequencyWords*, Spanish, from OpenSubtitles 2018 (CC BY-SA 4.0): https://github.com/hermitdave/FrequencyWords
2. Cuetos, Glez-Nosti, Barbón, Brysbaert, *SUBTLEX-ESP: Spanish word frequencies based on film subtitles*, Psicológica 32 (2011): https://www.uv.es/revispsi/articulos2.11/1CUETOS.pdf
3. Universidad Complutense de Madrid, *Léxico A1 (Iniciación)*: https://www.ucm.es/data/cont/media/www/pag-41464/a1_lexico.pdf
4. Universidad Complutense de Madrid, *Léxico A2*: https://www.ucm.es/data/cont/media/www/pag-41464/a2_lexico.pdf
5. Davies and Davies, *A Frequency Dictionary of Spanish: Core Vocabulary for Learners*, Routledge 2018 (seen through published extracts of its first 25 verbs)
6. Mindomax, *Most Common Spanish Verbs: The Top 100, Ranked*: https://www.mindomax.com/most-common-spanish-verbs
