// The guided lessons. A lesson is a list of steps; how each kind is shown is in features/learn/steps.js.
//   word    a new word: id (from the word lists), emoji, sounds (how to say it), ex [Spanish, English], note
//   note    something to understand: title, text, rows [Spanish, English]
//   choice  ask, show (Spanish, large), options, right (its place in options), why, not { option: why not }, hint
//   build   a sentence to build, see sentences.js
// *Stars* mark Spanish inside an English text. phase: 'guided' (with a hint), 'alone', 'check' (these count)
export const LEARN_LESSONS = [
  {
    id: 'lesson:hello', emoji: '👋', title: 'Hello and goodbye', sub: 'Greet someone, say your name and ask how they are.', mins: 4,
    words: ['noun:hello / hi|hola', 'noun:good morning|buenos días', 'noun:good afternoon|buenas tardes', 'noun:how are you?|¿cómo estás?', 'noun:I\'m fine|estoy bien', 'noun:my name is…|me llamo…', 'noun:nice to meet you|mucho gusto', 'noun:goodbye|adiós'],
    steps: [
      { type: 'intro', emoji: '👋', title: 'Hello and goodbye', text: 'By the end you can greet someone, say who you are and say goodbye.', list: ['Meet eight useful words and phrases', 'Practise with help, then without', 'Finish with a short check'] },
      { type: 'word', id: 'noun:hello / hi|hola', emoji: '👋', sounds: 'OH-la', ex: ['¡Hola, Ana!', 'Hello, Ana!'], note: 'The letter *h* is silent in Spanish.' },
      { type: 'word', id: 'noun:good morning|buenos días', emoji: '🌅', sounds: 'BWEH-nos DEE-as', ex: ['Buenos días, señora.', 'Good morning, madam.'], note: 'Used until about midday.' },
      { type: 'word', id: 'noun:good afternoon|buenas tardes', emoji: '🌇', sounds: 'BWEH-nas TAR-des', ex: ['Buenas tardes a todos.', 'Good afternoon, everyone.'], note: 'Used from midday until it gets dark. It is *buenas* here, because *tarde* is feminine.' },
      { type: 'choice', phase: 'guided', ask: 'It is nine in the morning. How do you greet someone?', options: ['Buenos días', 'Buenas tardes'], right: 0, why: '*Buenos días* is for the morning.', not: { 'Buenas tardes': '*Buenas tardes* is for the afternoon.' }, hint: '*Días* means “days”: the start of the day.' },
      { type: 'word', id: 'noun:how are you?|¿cómo estás?', emoji: '💬', sounds: 'KOH-mo es-TAS', ex: ['Hola, ¿cómo estás?', 'Hi, how are you?'], note: 'A question starts with an upside-down question mark: *¿*' },
      { type: 'word', id: 'noun:I\'m fine|estoy bien', emoji: '🙂', sounds: 'es-TOY byen', ex: ['Estoy bien, gracias.', 'I’m fine, thank you.'] },
      { type: 'note', title: 'Who is it about?', text: 'You saw *estás* in the question and *estoy* in the answer. They are the same verb. The ending tells you who it is about, so Spanish doesn’t need a word for “I” or “you”.', rows: [['estoy', 'I am'], ['estás', 'you are']] },
      { type: 'word', id: 'noun:my name is…|me llamo…', emoji: '📛', sounds: 'meh YA-mo', ex: ['Me llamo Ana.', 'My name is Ana.'], note: '*Ll* sounds like the “y” in “yes”. Word for word it means “I call myself”.' },
      { type: 'word', id: 'noun:nice to meet you|mucho gusto', emoji: '🤝', sounds: 'MOO-cho GOOS-to', ex: ['Mucho gusto, Ana.', 'Nice to meet you, Ana.'] },
      { type: 'word', id: 'noun:goodbye|adiós', emoji: '🚪', sounds: 'ah-DYOS', ex: ['Adiós, hasta mañana.', 'Goodbye, see you tomorrow.'] },
      { type: 'choice', phase: 'guided', ask: 'Someone asks *¿Cómo estás?* What do you answer?', options: ['Estoy bien, gracias.', 'Me llamo Ana.', 'Adiós.'], right: 0, why: 'They asked how you are: “I’m fine, thank you.”', not: { 'Me llamo Ana.': 'That tells them your name.', 'Adiós.': 'That says goodbye.' }, hint: 'Look for the word that means “I am”.' },
      { type: 'build', phase: 'alone', en: 'Hi, how are you?', es: 'hola cómo estás', wrong: ['estoy', 'adiós'], verb: ['estar', 1], order: 'First the greeting, then the question: *Hola, ¿cómo estás?*', teach: '*Estás* is the form for “you”.' },
      { type: 'choice', phase: 'alone', ask: 'You have just heard someone’s name. What do you say?', options: ['Mucho gusto', 'Buenos días', 'Adiós'], right: 0, why: '*Mucho gusto* means “nice to meet you”.', not: { 'Buenos días': 'That greets someone in the morning.', 'Adiós': 'Too soon to leave!' } },
      { type: 'choice', phase: 'check', ask: 'What does it mean?', show: 'Me llamo Luis.', options: ['My name is Luis.', 'I’m fine, Luis.', 'Goodbye, Luis.'], right: 0, why: '*Me llamo* introduces your name.' },
      { type: 'choice', phase: 'check', ask: 'How do you say “good afternoon”?', options: ['Buenas tardes', 'Buenos días', 'Mucho gusto'], right: 0, why: '*Tarde* is the afternoon.' },
      { type: 'build', phase: 'check', en: 'I’m fine, thank you.', es: 'estoy bien gracias', wrong: ['estás', 'hola'], verb: ['estar', 0], order: 'Say how you are first, then say thank you.', teach: '*Estoy* is the form for “I”.' },
    ],
  },
  {
    id: 'lesson:cafe', emoji: '☕', title: 'At the café', sub: 'Name food and drinks, and order politely.', mins: 5,
    words: ['learn:coffee|el café', 'learn:tea|el té', 'learn:toast|la tostada', 'noun:juice|el jugo', 'learn:I would like|quisiera', 'noun:please|por favor', 'learn:bill / check|la cuenta'],
    next: 'talk:cafe',
    steps: [
      { type: 'intro', emoji: '☕', title: 'At the café', text: 'By the end you can order something to eat and drink, and ask for the bill.', list: ['Learn four things to order', 'Find out when to say *un* or *una*', 'Order politely, first with help and then without'] },
      { type: 'word', id: 'learn:coffee|el café', emoji: '☕', sounds: 'ka-FEH', ex: ['Un café con leche, por favor.', 'A coffee with milk, please.'], note: 'The accent on *é* shows which part to stress.' },
      { type: 'word', id: 'learn:tea|el té', emoji: '🍵', sounds: 'teh', ex: ['¿Quieres un té?', 'Do you want a tea?'], note: 'The accent matters: without it, *te* means “you”.' },
      { type: 'word', id: 'noun:juice|el jugo', emoji: '🧃', sounds: 'HOO-go', ex: ['Un jugo de naranja.', 'An orange juice.'], note: '*J* sounds like a strong “h”. In Spain people say *el zumo*.' },
      { type: 'word', id: 'learn:toast|la tostada', emoji: '🍞', sounds: 'tos-TA-da', ex: ['Una tostada con queso.', 'Toast with cheese.'], note: 'In Mexico a *tostada* is a crisp tortilla with a topping.' },
      { type: 'choice', phase: 'guided', ask: 'Which one is the toast?', options: ['la tostada', 'el té', 'el jugo'], right: 0, why: '*La tostada* is toast.', not: { 'el té': '*El té* is tea.', 'el jugo': '*El jugo* is juice.' }, hint: 'It looks a lot like the English word.' },
      { type: 'note', title: 'Un or una?', text: 'Every Spanish noun is masculine or feminine. The little word in front of it follows along. With *el* you say *un*, with *la* you say *una*.', rows: [['el café → un café', 'the coffee → a coffee'], ['la tostada → una tostada', 'the toast → a piece of toast']] },
      { type: 'choice', phase: 'guided', ask: 'Fill the gap.', show: '___ tostada', options: ['una', 'un'], right: 0, why: 'It is *la tostada*, so *una tostada*.', not: { un: '*Un* goes with *el* words, such as *el café*.' }, hint: 'It is *la* tostada.' },
      { type: 'word', id: 'learn:I would like|quisiera', emoji: '🙋', sounds: 'kee-SYEH-ra', ex: ['Quisiera un café.', 'I would like a coffee.'], note: 'It comes from *querer*, “to want”. *Quiero* means “I want”; *quisiera* is softer, so it is a polite way to order.' },
      { type: 'word', id: 'noun:please|por favor', emoji: '🙏', sounds: 'por fa-BOR', ex: ['Un té, por favor.', 'A tea, please.'] },
      { type: 'build', phase: 'guided', en: 'I would like a coffee, please.', es: 'quisiera un café por favor', wrong: ['una', 'el'], noun: 'el café', hint: 'Start with *quisiera*. It is *el* café, so “a” is *un*.', order: 'What you want comes first, *por favor* at the end.', teach: '*El café*, so *un café*.' },
      { type: 'word', id: 'learn:bill / check|la cuenta', emoji: '🧾', sounds: 'KWEN-ta', ex: ['La cuenta, por favor.', 'The bill, please.'], note: 'In a café you ask for it; it rarely comes by itself.' },
      { type: 'choice', phase: 'alone', ask: 'You are ready to pay. What do you say?', options: ['La cuenta, por favor.', 'Un jugo, por favor.', 'Quisiera una tostada.'], right: 0, why: '*La cuenta* is the bill.', not: { 'Un jugo, por favor.': 'That orders a juice.', 'Quisiera una tostada.': 'That orders toast.' } },
      { type: 'choice', phase: 'alone', ask: 'What did this person order?', show: 'Quisiera un té, por favor.', options: ['A tea', 'A coffee', 'A juice'], right: 0, why: '*Un té* is a tea.' },
      { type: 'build', phase: 'alone', en: 'I would like a piece of toast.', es: 'quisiera una tostada', wrong: ['un', 'cuenta'], noun: 'la tostada', order: 'First *quisiera*, then what you want.', teach: '*La tostada*, so *una tostada*.' },
      { type: 'choice', phase: 'check', ask: 'How do you say “the juice”?', options: ['el jugo', 'la jugo', 'el té'], right: 0, why: '*Jugo* is masculine: *el jugo*.' },
      { type: 'choice', phase: 'check', ask: 'Which is the polite way to order?', options: ['Quisiera un café, por favor.', 'La cuenta un café.', 'Café una.'], right: 0, why: '*Quisiera* … *por favor*: “I would like … please”.' },
      { type: 'build', phase: 'check', en: 'A tea and a piece of toast, please.', es: 'un té y una tostada por favor', also: ['una tostada y un té por favor'], wrong: ['el', 'jugo'], noun: 'el té', order: 'Join the two things with *y* (“and”), with *por favor* at the end. *Un* goes with *té*, *una* with *tostada*.', teach: '*Un té*, but *una tostada*.' },
      { type: 'choice', phase: 'check', ask: 'What does it mean?', show: 'La cuenta, por favor.', options: ['The bill, please.', 'A coffee, please.', 'Thank you, goodbye.'], right: 0, why: '*La cuenta* is the bill.' },
    ],
  },
];
