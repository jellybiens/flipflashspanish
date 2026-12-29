// One guided lesson for what is new in each world of Adventure, written short; core/learn/guided.js makes the steps.
//   latin   only shown when the Spanish of Latin America is chosen
//   focus   what it is about, for the end of the lesson;  goal  three lines at the start
//   words   [id in the word lists, picture, Spanish example, English example, note]
//   explain { title, text (60 words at most), rows [Spanish, English] }
//   spot    two sentences that differ in one thing: a, b [Spanish, English, the word that differs], ask, options (the
//           first is right), why, not
//   ask     the questions, in the order guided (2), alone (2), check (2):
//           { en, es, not { wrong sentence: why not }, why, hint }      choose the sentence
//           { en, es (lower case, no marks), also, not { wrong word: why not }, why, order, said }   build it from words
//           said: how the sentence is written, when a capital and a full stop are not enough
// Only words and grammar of that world and those before it. *Stars* mark Spanish.
export const LEARN_WORLD_LESSONS = [
  {
    id: 'lesson:present', emoji: '🗣️', title: 'Who does what', sub: 'The present, and *hay*.', focus: 'The present and *hay*',
    goal: ['Say what you do and what others do', 'Say what there is with *hay*', 'Hear who it is about from the end of the verb'],
    words: [
      ['grammar:there is / there are|hay', '👉', 'Hay un gato en la casa.', 'There is a cat in the house.', 'The *h* is silent: it sounds like “eye”.'],
      ['inf:hablar', '💬', 'Hablo español.', 'I speak Spanish.'],
      ['inf:comer', '🍽️', 'El niño come pan.', 'The boy eats bread.'],
      ['inf:vivir', '🏠', 'Vive en una casa.', 'He lives in a house.', '*V* sounds like a soft “b”.'],
      ['grammar:here|aquí', '📍', 'Vivo aquí.', 'I live here.'],
    ],
    explain: { title: 'The ending says who', text: 'Spanish often leaves out “I” or “he”, because the ending of the verb already tells you who is doing it: *hablo* is “I speak”, *habla* is “he or she speaks”. *Hay* is easier. It means “there is” and “there are”, and it never changes.', rows: [['Hablo.', 'I speak.'], ['Come.', 'He or she eats.'], ['Hay un hombre.', 'There is a man.'], ['Hay dos hombres.', 'There are two men.']] },
    spot: { a: ['Hablo español.', 'I speak Spanish.', 'Hablo'], b: ['Habla español.', 'He or she speaks Spanish.', 'Habla'], ask: 'What changes when *-o* becomes *-a*?', options: ['Who is speaking', 'When it happens', 'Which language it is'], why: '*-o* is “I”, *-a* is “he” or “she”.', not: { 'When it happens': 'Both are about now. Only the person changes.', 'Which language it is': 'It is *español* both times.' } },
    ask: [
      { en: 'I speak Spanish.', es: 'Hablo español.', not: { 'Habla español.': '*Habla* is about someone else: he or she speaks.', 'Hablar español.': '*Hablar* is “to speak”. It doesn’t say who.' }, why: 'The ending *-o* means “I”.', hint: 'Look for the ending *-o*.' },
      { en: 'There is a man.', es: 'Hay un hombre.', not: { 'Hablo un hombre.': '*Hablo* means “I speak”.', 'Come un hombre.': '*Come* means “he eats”.' }, why: '*Hay* means “there is”.', hint: 'It is a very short word that starts with a silent *h*.' },
      { en: 'She eats bread.', es: 'Come pan.', not: { 'Como pan.': '*Como* means “I eat”.', 'Comer pan.': '*Comer* is “to eat”. It doesn’t say who.' }, why: '*Come* is “he or she eats”.' },
      { en: 'There are two women.', es: 'hay dos mujeres', not: { una: '*Una* is one. Here there are two.', mujer: '*Mujer* is one woman. After *dos* it is *mujeres*.' }, why: '*Hay* stays the same, for one or for many.', order: 'First *hay*, then how many, then who.' },
      { en: 'He lives here.', es: 'Vive aquí.', not: { 'Vivo aquí.': '*Vivo* means “I live”.', 'Hay aquí.': '*Hay* says that something is there, not that someone lives there.' }, why: '*Vive* is “he or she lives”.' },
      { en: 'I speak Spanish here.', es: 'hablo español aquí', also: ['yo hablo español aquí', 'aquí hablo español'], not: { habla: '*Habla* is he or she. You need the ending for “I”.', hay: '*Hay* means “there is”.' }, why: '*Hablo* says “I” all by itself.', order: 'The verb comes first, then the language, then the place.' },
    ],
  },
  {
    id: 'lesson:stem', emoji: '🌱', title: 'Verbs that change inside', sub: '*Quiero, puedo, duermo*: a new vowel in the middle.', focus: '*quiero, puedo, duermo*',
    goal: ['Meet four verbs you need every day', 'See where the vowel changes', 'Say what you want, can and have'],
    words: [
      ['inf:querer', '🙋', 'Quiero pan.', 'I want bread.'],
      ['inf:poder', '💪', 'Puedo comer.', 'I can eat.', 'The verb after it stays whole: *comer*.'],
      ['inf:dormir', '😴', 'El perro duerme aquí.', 'The dog sleeps here.'],
      ['inf:tener', '🤲', 'Tengo dos camisas.', 'I have two shirts.', 'The form for “I” is special: *tengo*.'],
    ],
    explain: { title: 'A change in the middle', text: 'Some verbs change a vowel in the middle: *querer* becomes *quiero*, and *poder* becomes *puedo*. It happens for “I”, “you”, “he or she” and “they”. With “we” nothing changes: *queremos*. Learn each one as a whole word, with a sentence you would really say.', rows: [['querer → quiero', 'I want'], ['poder → puedo', 'I can'], ['dormir → duermo', 'I sleep'], ['queremos', 'we want (no change)']] },
    spot: { a: ['Quiero dormir.', 'I want to sleep.', 'Quiero'], b: ['Queremos dormir.', 'We want to sleep.', 'Queremos'], ask: 'Why is there no *ie* in the second one?', options: ['With “we” the vowel stays', 'It is a different verb', 'It is a question'], why: '*Querer* keeps its *e* with “we”: *queremos*.', not: { 'It is a different verb': 'Both are *querer*, “to want”.', 'It is a question': 'Neither has question marks.' } },
    ask: [
      { en: 'I want bread.', es: 'Quiero pan.', not: { 'Quieres pan.': '*Quieres* means “you want”.', 'Querer pan.': '*Querer* is “to want”. It doesn’t say who.' }, why: '*Quiero* is “I want”.', hint: 'The *e* becomes *ie*, and “I” ends in *-o*.' },
      { en: 'I can eat.', es: 'Puedo comer.', not: { 'Quiero comer.': '*Quiero* means “I want”.', 'Puedo como.': 'After *puedo* the verb stays whole: *comer*.' }, why: '*Puedo* is “I can”.', hint: 'It comes from *poder*: the *o* becomes *ue*.' },
      { en: 'I sleep here.', es: 'Duermo aquí.', not: { 'Dormir aquí.': '*Dormir* is “to sleep”. It doesn’t say who.', 'Duerme aquí.': '*Duerme* is “he or she sleeps”.' }, why: '*Dormir* becomes *duermo*.' },
      { en: 'Do you want water?', es: 'quieres agua', also: ['tú quieres agua'], not: { quiero: '*Quiero* is “I want”. You are asking someone else.', querer: '*Querer* is “to want”. It doesn’t say who.' }, why: 'A question has the same words. Your voice goes up, and you write *¿ ?*', order: 'The verb first, then what it is about.', said: '¿Quieres agua?' },
      { en: 'He can speak.', es: 'Puede hablar.', not: { 'Puedo hablar.': '*Puedo* means “I can”.', 'Puede habla.': 'After *puede* the verb stays whole: *hablar*.' }, why: '*Puede* is “he or she can”.' },
      { en: 'I have two shirts.', es: 'tengo dos camisas', also: ['yo tengo dos camisas'], not: { tiene: '*Tiene* is “he or she has”.', camisa: 'There are two, so it is *camisas*.' }, why: '*Tener* has a form of its own for “I”: *tengo*.', order: 'First *tengo*, then how many, then what.' },
    ],
  },
  {
    id: 'lesson:vos', latin: true, emoji: '🧉', title: 'Another word for “you”', sub: '*Vos*, beside *tú*.', focus: '*vos*, beside *tú*',
    goal: ['Know *vos* when you hear it', 'See how the ending of its verb differs', 'Tell it from *ustedes*'],
    words: [
      ['inf:hablar', '💬', 'Vos hablás español.', 'You speak Spanish.', 'With *tú* it is *hablas*. With *vos* the end is the loud part, so it gets an accent.'],
      ['inf:querer', '🙋', 'Vos querés pan.', 'You want bread.', 'With *tú* it is *quieres*. With *vos* the vowel stays.'],
      ['inf:tener', '🤲', 'Vos tenés un perro.', 'You have a dog.', 'With *tú* it is *tienes*.'],
      ['inf:ser', '🙂', 'Vos sos mi amigo.', 'You are my friend.', 'With *tú* it is *eres*. *Sos* is a form of its own.'],
    ],
    explain: { title: 'Vos', text: 'In some parts of Latin America, people use *vos* instead of *tú* when speaking informally to one person. Its verb endings can be different. *Ustedes* is still used when speaking to several people. Both *tú* and *vos* are right, so say the one you hear around you.', rows: [['tú hablas · vos hablás', 'you speak'], ['tú comes · vos comés', 'you eat'], ['tú vives · vos vivís', 'you live'], ['ustedes hablan', 'you all speak']] },
    spot: { a: ['Tú quieres agua.', 'You want water.', 'quieres'], b: ['Vos querés agua.', 'You want water.', 'querés'], ask: 'What is different in the second one?', options: ['Only the word for “you” and its verb', 'It is about several people', 'It is about yesterday'], why: 'They mean the same. Which one you hear depends on where you are.', not: { 'It is about several people': 'For several people it is *ustedes quieren*.', 'It is about yesterday': 'Both are about now.' } },
    ask: [
      { en: 'You speak Spanish. (with vos)', es: 'Vos hablás español.', not: { 'Vos hablo español.': '*Hablo* is “I speak”.', 'Vos hablar español.': '*Hablar* is “to speak”. It doesn’t say who.' }, why: 'With *vos*, *-ar* becomes *-ás*.', hint: 'Look for the ending with an accent.' },
      { en: 'You live here. (with vos)', es: 'Vos vivís aquí.', not: { 'Vos vivo aquí.': '*Vivo* is “I live”.', 'Vos viven aquí.': '*Viven* goes with *ustedes* or “they”.' }, why: 'With *vos*, *-ir* becomes *-ís*.', hint: 'The infinitive is *vivir*. Keep the *i*.' },
      { en: 'You all want water.', es: 'Ustedes quieren agua.', not: { 'Vos querés agua.': '*Vos* is always one person.', 'Tú quieres agua.': '*Tú* is always one person.' }, why: 'For several people it is *ustedes*, wherever you are in Latin America.' },
      { en: 'You have a dog. (with vos)', es: 'vos tenés un perro', also: ['tenés un perro'], not: { tiene: '*Tiene* goes with “he”, “she” and *usted*.', tengo: '*Tengo* is “I have”.' }, why: '*Tener* becomes *tenés*: no *ie* in the middle.', order: 'Who first, then the verb, then what.' },
      { en: 'You are my friend. (with vos)', es: 'Vos sos mi amigo.', not: { 'Vos soy mi amigo.': '*Soy* is “I am”.', 'Ustedes son mi amigo.': '*Ustedes son* is about several people.' }, why: '*Sos* goes with *vos*, as *eres* goes with *tú*.' },
      { en: 'Do you want bread?', es: 'querés pan', also: ['quieres pan', 'vos querés pan', 'tú quieres pan'], not: { quiero: '*Quiero* is “I want”. You are asking someone else.', quieren: '*Quieren* is about several people.' }, why: '*¿Querés pan?* and *¿Quieres pan?* ask the same.', order: 'The verb first, then what it is about. With *vos* it is *querés*, with *tú* it is *quieres*.', said: '¿Querés pan?' },
    ],
  },
  {
    id: 'lesson:routines', emoji: '⏰', title: 'Your day, and your plans', sub: '*Me levanto*, and *voy a* …', focus: '*me levanto* and *voy a comer*',
    goal: ['Say what you do every morning', 'Say what you are going to do', 'Tell “me” from “you”'],
    words: [
      ['inf:levantar', '🌅', 'Me levanto temprano.', 'I get up early.', 'Alone it means “to lift”. With *me* you lift yourself: you get up.'],
      ['inf:despertar', '⏰', 'Me despierto temprano.', 'I wake up early.', 'With *me* it is you who wakes up. The *e* becomes *ie*.'],
      ['inf:desayunar', '🥣', 'Voy a desayunar.', 'I’m going to have breakfast.', 'One word for “to have breakfast”.'],
      ['inf:descansar', '🛋️', 'Vas a descansar.', 'You’re going to rest.'],
    ],
    explain: { title: 'Two useful patterns', text: 'When you do something to yourself, a little word goes in front: *me levanto*, *te levantas*. For plans you need three pieces: a form of *ir*, then *a*, then the whole verb. So *voy a comer* is “I’m going to eat”, almost word for word.', rows: [['Me levanto.', 'I get up.'], ['Te levantas.', 'You get up.'], ['Voy a comer.', 'I’m going to eat.'], ['Vas a descansar.', 'You’re going to rest.']] },
    spot: { a: ['Desayuno.', 'I have breakfast.', 'Desayuno'], b: ['Voy a desayunar.', 'I’m going to have breakfast.', 'Voy a desayunar'], ask: 'What is different in the second one?', options: ['It is a plan: it hasn’t happened yet', 'Somebody else has breakfast', 'It says no to breakfast'], why: '*Voy a* … is about something you are going to do.', not: { 'Somebody else has breakfast': 'Both are about “I”: *desayuno*, *voy*.', 'It says no to breakfast': 'For that you would need *no*.' } },
    ask: [
      { en: 'I get up.', es: 'Me levanto.', not: { 'Te levantas.': 'This means “you get up”.', 'Voy a levanto.': 'After *voy a* the verb stays whole, and this sentence isn’t about a plan.' }, why: '*Me* and the ending *-o* both say “I”.', hint: 'Both the little word and the ending are about you.' },
      { en: 'I’m going to eat.', es: 'Voy a comer.', not: { 'Voy comer.': 'The little word *a* is missing.', 'Voy a como.': 'After *voy a* the verb stays whole: *comer*.' }, why: '*Voy*, then *a*, then the whole verb.', hint: 'Three pieces: *voy*, *a*, and the whole verb.' },
      { en: 'You’re going to rest.', es: 'vas a descansar', also: ['tú vas a descansar'], not: { voy: '*Voy* is “I’m going”.', descansas: 'After *vas a* the verb stays whole: *descansar*.' }, why: '*Vas* is “you’re going”.', order: 'First *vas*, then *a*, then the whole verb.' },
      { en: 'I wake up.', es: 'Me despierto.', not: { 'Me levanto.': 'That is getting up, and it comes after waking up.', 'Te despiertas.': 'This means “you wake up”.' }, why: '*Despertar* changes inside: *despierto*.' },
      { en: 'I’m going to study.', es: 'Voy a estudiar.', not: { 'Voy a estudio.': 'After *voy a* the verb stays whole: *estudiar*.', 'Vas a estudiar.': '*Vas* is “you’re going”.' }, why: '*Voy a* and the whole verb: that is all you need for a plan.' },
      { en: 'You get up early.', es: 'te levantas temprano', also: ['tú te levantas temprano'], not: { me: '*Me* is for “I”. For “you” it is *te*.', levanto: '*Levanto* goes with *me*.' }, why: '*Te* goes with the ending *-as*.', order: 'The little word stands right before the verb.' },
    ],
  },
  {
    id: 'lesson:likes', emoji: '❤️', title: 'Saying what you like', sub: '*Me gusta* and *me gustan*.', focus: '*me gusta* and *me gustan*',
    goal: ['Say what you like and what you don’t', 'Know when it is *gustan*', 'Ask a friend what they like'],
    words: [
      ['inf:gustar', '❤️', 'Me gusta el café.', 'I like coffee.', 'Word for word: “coffee pleases me”.'],
      ['inf:pagar', '💶', 'Quiero pagar.', 'I want to pay.'],
      ['inf:pedir', '🙋', 'Voy a pedir una sopa.', 'I’m going to order a soup.', '“To ask for”, and in a restaurant “to order”.'],
      ['noun:dessert|el postre', '🍰', 'Me gustan los postres.', 'I like desserts.'],
    ],
    explain: { title: 'It pleases me', text: 'In Spanish the thing does the pleasing: *me gusta el café* is “coffee pleases me”. So one thing takes *gusta*, and several things take *gustan*. For something you like doing it is always *gusta*. The little word says who likes it: *me* for you, *te* for your friend.', rows: [['Me gusta el pan.', 'I like bread.'], ['Me gustan las manzanas.', 'I like apples.'], ['Te gusta el café.', 'You like coffee.'], ['Me gusta comer.', 'I like eating.']] },
    spot: { a: ['Me gusta la manzana.', 'I like the apple.', 'gusta'], b: ['Me gustan las manzanas.', 'I like the apples.', 'gustan'], ask: 'Why does an *n* appear?', options: ['There are several apples', 'Several people like them', 'It is more polite'], why: 'The verb follows what is liked: *las manzanas* are many.', not: { 'Several people like them': 'It is *me* both times: only you like them.', 'It is more polite': 'It has nothing to do with being polite.' } },
    ask: [
      { en: 'I like coffee.', es: 'Me gusta el café.', not: { 'Me gustan el café.': 'Coffee is one thing, so there is no *n*.', 'Yo gusto el café.': 'The coffee does the pleasing, so “I” becomes *me*.' }, why: 'One thing: *gusta*.', hint: 'Is it one thing or several?' },
      { en: 'I like apples.', es: 'Me gustan las manzanas.', not: { 'Me gusta las manzanas.': 'There are several apples, so it is *gustan*.', 'Te gustan las manzanas.': '*Te* means that your friend likes them.' }, why: 'Several things: *gustan*.', hint: '*Las manzanas* are more than one.' },
      { en: 'You like bread.', es: 'te gusta el pan', not: { me: '*Me* is for what you like yourself. Here it is your friend: *te*.', gustan: 'Bread is one thing, so there is no *n*.' }, why: '*Te* is for the friend you are talking to.', order: 'First who likes it, then *gusta*, then the thing.' },
      { en: 'I like eating.', es: 'Me gusta comer.', not: { 'Me gustan comer.': 'With something you do it is always *gusta*.', 'Me gusta como.': 'The second verb stays whole: *comer*.' }, why: 'Something you do counts as one thing.' },
      { en: 'I like the shirts.', es: 'Me gustan las camisas.', not: { 'Me gusta las camisas.': 'Several shirts need *gustan*.', 'Me gusta la camisa.': 'That is only one shirt.' }, why: '*Las camisas* are several, so *gustan*.' },
      { en: 'I don’t like the soup.', es: 'no me gusta la sopa', not: { gustan: 'The soup is one thing, so there is no *n*.', yo: '“I” becomes *me* here, because the soup does the pleasing.' }, why: '*No* goes right at the front.', order: 'First *no*, then *me gusta*, then the thing.' },
    ],
  },
  {
    id: 'lesson:directions', emoji: '🧭', title: 'Telling a friend what to do', sub: '*Sigue, cruza, sube*: short commands.', focus: 'Commands for a friend',
    goal: ['Give a friend directions', 'Follow directions yourself', 'Tell an instruction from a description'],
    words: [
      ['inf:seguir', '➡️', 'Sigue recto.', 'Go straight on.', 'It means both “to follow” and “to continue”.'],
      ['inf:cruzar', '🚸', 'Cruza la calle.', 'Cross the street.'],
      ['inf:subir', '⬆️', 'Sube aquí.', 'Go up here.', 'Also for getting on a bus.'],
      ['inf:bajar', '⬇️', 'Baja aquí.', 'Go down here.', 'Also for getting off a bus.'],
    ],
    explain: { title: 'Drop the -s', text: 'To tell a friend what to do, take the form for “you” and leave out the *-s* at the end: *cruzas*, “you cross”, becomes *cruza*, “cross!”. That works for most verbs. A few very common ones are shorter, such as *ven*, “come!”, and you learn those one by one.', rows: [['Cruzas la calle.', 'You cross the street.'], ['¡Cruza la calle!', 'Cross the street!'], ['Subes.', 'You go up.'], ['¡Sube!', 'Go up!']] },
    spot: { a: ['Entras aquí.', 'You go in here.', 'Entras'], b: ['¡Entra aquí!', 'Go in here!', 'Entra'], ask: 'What does leaving out the *-s* do here?', options: ['It becomes an instruction', 'It is about the past', 'It is about “I”'], why: 'Without the *-s* you are telling a friend to do it.', not: { 'It is about the past': 'Neither is about the past.', 'It is about “I”': 'For “I” it would be *entro*.' } },
    ask: [
      { en: 'Cross the street!', es: '¡Cruza la calle!', not: { 'Cruzas la calle.': 'This says what your friend does: “you cross the street”.', 'Cruzar la calle.': '*Cruzar* is “to cross”. It doesn’t tell anyone to do it.' }, why: '*Cruzas* without the *-s*.', hint: 'Take *cruzas* and drop the *-s*.' },
      { en: 'Follow this street!', es: '¡Sigue esta calle!', not: { 'Sigues esta calle.': 'This is a description: “you follow this street”.', 'Sigo esta calle.': '*Sigo* is “I follow”.' }, why: '*Sigues* without the *-s*.', hint: 'You are telling a friend, so there is no *-s*.' },
      { en: 'Go in here!', es: 'entra aquí', not: { entras: 'With the *-s* you only say what your friend does.', entro: '*Entro* is “I go in”.' }, why: '*Entras* loses its *-s*.', order: 'First the instruction, then the place.', said: '¡Entra aquí!' },
      { en: 'Go up!', es: '¡Sube!', not: { 'Subes.': 'This says what your friend does: “you go up”.', '¡Baja!': 'That is the other way: “go down!”.' }, why: '*Sube* sends a friend up.' },
      { en: 'Go down here!', es: '¡Baja aquí!', not: { 'Bajas aquí.': 'This is a description, not an instruction.', '¡Sube aquí!': '*Sube* is “go up”.' }, why: '*Baja* sends a friend down.' },
      { en: 'Go on to the bridge!', es: 'sigue hasta el puente', not: { sigues: 'With the *-s* you only say what your friend does.', en: '*En* is “in”. “As far as” is *hasta*.' }, why: '*Hasta* is “as far as”.', order: 'The instruction first, then how far.', said: '¡Sigue hasta el puente!' },
    ],
  },
  {
    id: 'lesson:past', emoji: '⏪', title: 'What happened yesterday', sub: '*Viajé, llovió, fui*: the past.', focus: 'The past: *viajé*, *llovió*, *fui*',
    goal: ['Say what you did', 'Say what the weather did', 'Say where you went'],
    words: [
      ['inf:llover', '🌧️', 'Llovió ayer.', 'It rained yesterday.', 'Only used for “it”: *llueve*, *llovió*.'],
      ['inf:nevar', '❄️', 'Nevó anoche.', 'It snowed last night.'],
      ['inf:viajar', '🧳', 'Viajé a la playa.', 'I travelled to the beach.'],
      ['grammar:yesterday|ayer', '📅', 'Ayer comí pescado.', 'Yesterday I ate fish.'],
    ],
    explain: { title: 'Hear the last letter', text: 'For something that is over, the ending changes, and you say it louder: *viajo* is “I travel”, *viajé* is “I travelled”. Verbs in *-er* and *-ir* take *-í*: *comí*, “I ate”. The verb *ir* goes its own way: *fui* is “I went”. *Fui* can also be “I was”; the rest of the sentence tells you which.', rows: [['viajo → viajé', 'I travel → I travelled'], ['como → comí', 'I eat → I ate'], ['llueve → llovió', 'it rains → it rained'], ['voy → fui', 'I go → I went']] },
    spot: { a: ['Hablo con mi madre.', 'I speak with my mother.', 'Hablo'], b: ['Hablé con mi madre.', 'I spoke with my mother.', 'Hablé'], ask: 'What does *-é* at the end tell you?', options: ['It is over', 'Somebody else is speaking', 'It is a question'], why: '*-é* is “I”, in the past.', not: { 'Somebody else is speaking': 'Both are “I”. For “he” in the past it is *habló*.', 'It is a question': 'There are no question marks.' } },
    ask: [
      { en: 'I travelled.', es: 'Viajé.', not: { 'Viajo.': 'This means “I travel”, now or always.', 'Viajó.': '*-ó* is “he or she travelled”.' }, why: '*-é* is “I”, and it is over.', hint: 'The ending for “I” in the past is *-é*.' },
      { en: 'It rained.', es: 'Llovió.', not: { 'Llueve.': 'This means “it rains” or “it’s raining”.', 'Llover.': '*Llover* is “to rain”.' }, why: '*-ió* tells you it is over.', hint: 'Look for the ending *-ió*.' },
      { en: 'I went to the hotel.', es: 'fui al hotel', also: ['yo fui al hotel'], not: { voy: '*Voy* is “I go” or “I’m going”.', el: '*A* and *el* melt together into *al*.' }, why: '*Fui* is the past of *voy*.', order: 'First *fui*, then where to.' },
      { en: 'It snowed.', es: 'Nevó.', not: { 'Nieva.': 'This means “it snows” or “it’s snowing”.', 'Nevé.': '*-é* is “I”, and you can’t snow yourself!' }, why: '*-ó* is “he, she or it”, in the past.' },
      { en: 'I travelled to the beach.', es: 'Viajé a la playa.', not: { 'Viajo a la playa.': 'This is about now or always.', 'Viajó a la playa.': '*-ó* is about somebody else.' }, why: '*Viajé* is “I travelled”.' },
      { en: 'Yesterday I went to the beach.', es: 'ayer fui a la playa', also: ['fui a la playa ayer', 'ayer yo fui a la playa', 'yo fui a la playa ayer'], not: { voy: '*Voy* is about now. *Ayer* tells you it is over.', anoche: '*Anoche* is “last night”.' }, why: '*Ayer* and *fui* both say that it is over.', order: 'You can start with *ayer*, then say where you went.' },
    ],
  },
  {
    id: 'lesson:story', emoji: '📖', title: 'Telling a story', sub: '*Era, tenía, fui*: two kinds of past.', focus: '*era* and *tenía*, next to *fui*',
    goal: ['Describe how things were', 'Say what happened', 'Know which of the two pasts you need'],
    words: [
      ['inf:recordar', '💭', 'Recuerdo la fiesta.', 'I remember the party.', 'The *o* becomes *ue*.'],
      ['inf:olvidar', '🤷', 'Olvidé el regalo.', 'I forgot the present.'],
      ['inf:celebrar', '🎉', 'Celebramos el cumpleaños.', 'We celebrate the birthday.'],
      ['noun:birthday|el cumpleaños', '🎂', 'Fui a un cumpleaños.', 'I went to a birthday party.', 'One word, always with an *s*.'],
    ],
    explain: { title: 'The scene, and what happened', text: 'A story has a scene and things that happen in it. For the scene, how it was or what somebody had, use *era* and *tenía*. For what happened, once and done, use *fui* or *recordé*. So: the hotel was big (*era*), I had a dog (*tenía*), and I went to the party (*fui*).', rows: [['El hotel era grande.', 'The hotel was big.'], ['Tenía un perro.', 'I had a dog.'], ['Fui a la fiesta.', 'I went to the party.']] },
    spot: { a: ['Mi casa es grande.', 'My house is big.', 'es'], b: ['Mi casa era grande.', 'My house was big.', 'era'], ask: 'What does *era* tell you?', options: ['How the house used to be', 'That the house is big now', 'What happened to the house'], why: '*Era* describes how something was.', not: { 'That the house is big now': 'For now it is *es*.', 'What happened to the house': 'Nothing happens here. It only says how the house was.' } },
    ask: [
      { en: 'The hotel was big.', es: 'El hotel era grande.', not: { 'El hotel es grande.': '*Es* describes it now.', 'El hotel tenía grande.': '*Tenía* is “had”.' }, why: '*Era* describes how it was.', hint: 'You are describing, so you need *era* or *tenía*.' },
      { en: 'I had a dog.', es: 'Tenía un perro.', not: { 'Tengo un perro.': '*Tengo* is “I have”, now.', 'Era un perro.': 'That would mean “it was a dog”!' }, why: '*Tenía* is “had”.', hint: 'It comes from *tener*, “to have”.' },
      { en: 'I went to the party.', es: 'fui a la fiesta', also: ['yo fui a la fiesta'], not: { voy: '*Voy* is about now.', era: '*Era* describes. Here something happened: you went.' }, why: 'It happened once and it is over: *fui*.', order: 'First *fui*, then where to.' },
      { en: 'I remembered.', es: 'Recordé.', not: { 'Recuerdo.': 'This means “I remember”, now.', 'Olvidé.': 'That is the opposite: “I forgot”.' }, why: '*-é* is “I”, in the past. And the *ue* is gone.' },
      { en: 'She had two children.', es: 'Tenía dos hijos.', not: { 'Tiene dos hijos.': '*Tiene* is “she has”, now.', 'Era dos hijos.': '*Era* is “was”, not “had”.' }, why: '*Tenía* is the same for “I” and for “he or she”.' },
      { en: 'My friend was happy.', es: 'mi amigo estaba contento', also: ['mi amiga estaba contenta', 'mi amigo estaba feliz', 'mi amiga estaba feliz'], not: { está: '*Está* is “is”, now.', tenía: '*Tenía* is “had”.' }, why: 'Feelings go with *estar*, so the scene is *estaba*.', order: 'First who, then *estaba*, then how they felt.' },
    ],
  },
  {
    id: 'lesson:pronouns', emoji: '🔁', title: 'Saying it shorter', sub: '*Lo, la, le*, and *he hablado*.', focus: '*lo, la, le* and *he hablado*',
    goal: ['Say “it”, “him” and “her”', 'Say what you have done', 'Put the little words in the right place'],
    words: [
      ['grammar:him / it (m.)|lo', '👨', 'Lo veo.', 'I see him.', 'Also for things with *el*: *el pan*, *lo como*.'],
      ['grammar:her / it (f.)|la', '👩', 'La tengo.', 'I have it.', 'Also for things with *la*: *la llave*, *la tengo*.'],
      ['grammar:to him / to her / to you|le', '🗨️', 'Le hablo.', 'I speak to him.', 'The same for “to him” and “to her”.'],
      ['inf:romper', '💥', 'He roto la silla.', 'I have broken the chair.', '“Broken” is a word of its own: *roto*.'],
    ],
    explain: { title: 'Small words in front', text: '*Lo* and *la* save you from saying a name twice: *lo* for *el* words, *la* for *la* words. *Le* is “to him” or “to her”. They stand in front of the verb. For what you have done, use *he* and a form in *-ado* or *-ido*: *he hablado*, “I have spoken”. The little word still comes first.', rows: [['Lo veo.', 'I see him.'], ['La tengo.', 'I have it.'], ['Le hablo.', 'I speak to her.'], ['He hablado.', 'I have spoken.']] },
    spot: { a: ['Tengo la llave.', 'I have the key.', 'la llave'], b: ['La tengo.', 'I have it.', 'La'], ask: 'Where did the key go?', options: ['*La* stands for it, in front', 'It was lost', 'It is now about “her”'], why: '*La llave* becomes *la*, right before the verb.', not: { 'It was lost': 'You still have it: *tengo*.', 'It is now about “her”': '*La* can be “her”, but here it is the key.' } },
    ask: [
      { en: 'I see him.', es: 'Lo veo.', not: { 'La veo.': '*La* is “her”, or a thing with *la*.', 'Veo lo.': 'The little word stands in front of the verb.' }, why: '*Lo* is “him”. In Spain you will also hear *le veo* for a man, and that is fine too.', hint: 'It stands in front of the verb.' },
      { en: 'I speak to her.', es: 'Le hablo.', not: { 'La hablo.': 'You speak *to* her, so it is *le*.', 'Hablo le.': 'The little word stands in front of the verb.' }, why: '*Le* is “to him” or “to her”.', hint: 'There is “to” in the English.' },
      { en: 'I have spoken.', es: 'He hablado.', not: { 'He hablar.': 'After *he* it is *hablado*, not the whole verb.', 'Ha hablado.': '*Ha* is “he or she has”.' }, why: '*He* is “I have”, and *hablado* is “spoken”.' },
      { en: 'I have it. (the shirt)', es: 'la tengo', also: ['yo la tengo'], not: { lo: 'It is *la camisa*, so *la*.', tener: '*Tener* is “to have”. It doesn’t say who.' }, why: '*La camisa* becomes *la*.', order: 'The little word stands in front of the verb.' },
      { en: 'I have broken it. (the chair)', es: 'La he roto.', not: { 'La he romper.': 'After *he* you need “broken”: *roto*.', 'He la roto.': 'The little word comes before *he*.' }, why: '*La*, then *he*, then *roto*.' },
      { en: 'I have spoken to him.', es: 'le he hablado', also: ['yo le he hablado'], not: { lo: 'You spoke *to* him, so it is *le*.', hablar: 'After *he* it is *hablado*.' }, why: 'The little word first, then the two verbs.', order: 'First *le*, then *he*, then what you have done.' },
    ],
  },
  {
    id: 'lesson:compare', emoji: '⚖️', title: 'Better, bigger, tomorrow', sub: 'Comparing, the future and polite requests.', focus: 'Comparing, the future and polite requests',
    goal: ['Compare two things', 'Say what you will do', 'Ask politely for something'],
    words: [
      ['adjective:better|mejor', '👍', 'Este hotel es mejor.', 'This hotel is better.', 'Never *más bueno* for this.'],
      ['adjective:worse|peor', '👎', 'Esto es peor.', 'This is worse.'],
      ['grammar:more|más', '➕', 'Mi casa es más grande.', 'My house is bigger.', 'With the accent it is “more”.'],
      ['grammar:less|menos', '➖', 'Es menos importante.', 'It is less important.'],
    ],
    explain: { title: 'One word, or one ending', text: 'To compare, put *más* or *menos* in front: *más grande* is “bigger”. For the future you add an ending to the whole verb: *trabajar* becomes *trabajaré*, “I will work”. To be polite to someone you don’t know, say *¿Podría …?*, “Could you …?”, or use a polite command such as *pase*, “come in”.', rows: [['más grande', 'bigger'], ['Trabajaré.', 'I will work.'], ['¿Podría ayudarme?', 'Could you help me?'], ['Pase, por favor.', 'Come in, please.']] },
    spot: { a: ['Estudio mucho.', 'I study a lot.', 'Estudio'], b: ['Estudiaré mucho.', 'I will study a lot.', 'Estudiaré'], ask: 'What does *-é* after the whole verb tell you?', options: ['It is still to come', 'It is over', 'It is about “he”'], why: '*Estudiar* and *-é*: “I will study”.', not: { 'It is over': 'The past is *estudié*, without the *-ar*.', 'It is about “he”': 'For “he” it is *estudiará*.' } },
    ask: [
      { en: 'It is bigger.', es: 'Es más grande.', not: { 'Es menos grande.': '*Menos* is “less”.', 'Es grande más.': '*Más* stands in front of the word it goes with.' }, why: '*Más grande* is “bigger”.', hint: 'Spanish says “more big”.' },
      { en: 'I will work.', es: 'Trabajaré.', not: { 'Trabajo.': 'This means “I work”, now.', 'Trabajé.': 'This means “I worked”. The *-ar* is missing.' }, why: 'The whole verb and *-é*: *trabajaré*.', hint: 'Keep the whole verb and add an ending.' },
      { en: 'This is better.', es: 'esto es mejor', not: { peor: '*Peor* is “worse”.', más: '*Mejor* already means “more good”, so there is no *más*.' }, why: '*Mejor* is “better”, all in one word.', order: 'First *esto*, then *es*, then how it is.' },
      { en: 'Could you help me? (politely)', es: '¿Podría ayudarme?', not: { '¿Puedo ayudarme?': 'This asks if you can help yourself.', '¿Podría ayudarle?': 'This offers help: “could I help you?”.' }, why: '*Podría* is softer than *puede*.' },
      { en: 'I will study tomorrow.', es: 'mañana estudiaré', also: ['estudiaré mañana', 'yo estudiaré mañana', 'mañana yo estudiaré'], not: { estudio: '*Estudio* is “I study”.', ayer: '*Ayer* is “yesterday”.' }, why: '*Mañana* and the ending *-é* go together.', order: 'You can start or finish with *mañana*.' },
      { en: 'Come in, please. (politely)', es: 'Pase, por favor.', not: { 'Pasas, por favor.': 'This only says that somebody comes in.', 'Pasa, por favor.': 'That is for a friend. To someone you don’t know it is *pase*.' }, why: '*Pase* is the polite command.' },
    ],
  },
  {
    id: 'lesson:ideas', emoji: '🌠', title: 'Wishes, doubts and warnings', sub: '*Ojalá venga, no hables, había hablado*.', focus: '*ojalá venga*, *no hables*, *había hablado*',
    goal: ['Say what you hope', 'Tell a friend not to do something', 'Say what had already happened'],
    words: [
      ['grammar:hopefully|ojalá', '🤞', 'Ojalá llueva.', 'Hopefully it will rain.', 'The *j* is a strong “h”.'],
      ['grammar:maybe / perhaps|quizás', '🤔', 'Quizás venga mañana.', 'Perhaps he will come tomorrow.'],
      ['inf:evitar', '🚧', 'Quiero evitar el peligro.', 'I want to avoid the danger.'],
      ['inf:salvar', '🛟', 'Salvó a mi hermano.', 'He saved my brother.'],
    ],
    explain: { title: 'Not a fact, but a wish', text: 'After a wish, a doubt or “don’t!”, the ending swaps: *-a* becomes *-e*, and *-e* becomes *-a*. *Hablas* gives *no hables*, and *comes* gives *no comas*. For what had happened before something else, say *había* and “spoken”: *había hablado*. After *si*, “if”, an everyday condition stays normal: *si puedo*.', rows: [['Ojalá venga.', 'Hopefully he comes.'], ['No hables.', 'Don’t speak.'], ['Había hablado.', 'I had spoken.'], ['Si puedo.', 'If I can.']] },
    spot: { a: ['Hablas con él.', 'You speak with him.', 'Hablas'], b: ['No hables con él.', 'Don’t speak with him.', 'No hables'], ask: 'Why is it *-es* now, and not *-as*?', options: ['It tells a friend not to do it', 'It is about the past', 'Someone else is speaking'], why: 'After “don’t!” the *-a-* becomes *-e-*.', not: { 'It is about the past': 'Nothing has happened yet: you are warning a friend.', 'Someone else is speaking': 'It is still “you”: there is an *-s* at the end.' } },
    ask: [
      { en: 'Don’t speak!', es: '¡No hables!', not: { 'No hablas.': 'This says what your friend does: “you don’t speak”.', '¡No habla!': 'After *no* the command changes: *hables*.' }, why: '*Hablas* becomes *no hables*.', hint: 'The *a* in the ending becomes an *e*.' },
      { en: 'Hopefully he comes.', es: 'Ojalá venga.', not: { 'Ojalá viene.': '*Viene* is a fact. A wish needs *venga*.', 'Ojalá venir.': '*Venir* is “to come”. It doesn’t say who.' }, why: 'It is a wish, so *venga*.', hint: 'It is not a fact yet, but a wish.' },
      { en: 'I had spoken.', es: 'Había hablado.', not: { 'He hablado.': 'This means “I have spoken”.', 'Había hablar.': 'After *había* it is *hablado*.' }, why: '*Había* goes one step further back than *he*.' },
      { en: 'If I can, I will help.', es: 'si puedo ayudaré', also: ['ayudaré si puedo'], not: { pueda: 'After an everyday “if” the verb stays normal: *puedo*.', podré: 'Spanish has no future right after *si*.' }, why: 'After *si* comes the normal present.', order: 'You can start with *si puedo*, or finish with it.', said: 'Si puedo, ayudaré.' },
      { en: 'Don’t eat that!', es: 'no comas eso', not: { comes: 'This says what your friend does. “Don’t!” needs *comas*.', come: 'After *no* the command changes: *comas*.' }, why: '*Comes* becomes *no comas*.', order: 'First *no*, then the verb, then what.', said: '¡No comas eso!' },
      { en: 'Perhaps he is here.', es: 'Quizás esté aquí.', not: { 'Está aquí.': 'This says it for certain: he is here.', 'Quizás era aquí.': '*Era* is about how things were.' }, why: '*Esté* shows your doubt. When you think it is quite likely, *quizás está aquí* is fine too.' },
    ],
  },
];
