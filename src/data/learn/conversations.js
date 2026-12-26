// Conversations. To add one, copy the café: first it is read, then its expressions are explained, then it is played
// twice, with English beside it and without.
//   scene   [who, Spanish, English]: 'them' or 'you'
//   turns   say [Spanish, English] what the other says, or task (what to do now);  options [Spanish, English, right?, why]
export const LEARN_CONVERSATIONS = [
  {
    id: 'talk:cafe', emoji: '☕', title: 'Ordering at a café', sub: 'Order, answer the waiter and pay.', mins: 5, them: 'Waiter',
    intro: 'You walk into a café in Madrid. First read how it goes. Then it’s your turn, and after a while the English goes away.',
    scene: [
      ['them', '¡Hola, buenos días! ¿Qué desea?', 'Hello, good morning! What would you like?'],
      ['you', 'Buenos días. Quisiera un café con leche, por favor.', 'Good morning. I would like a coffee with milk, please.'],
      ['them', 'Muy bien. ¿Algo más?', 'Very good. Anything else?'],
      ['you', 'Sí, una tostada con queso.', 'Yes, toast with cheese.'],
      ['them', 'Aquí tiene.', 'Here you are.'],
      ['you', 'Gracias. ¿Cuánto es?', 'Thank you. How much is it?'],
      ['them', 'Son cinco euros.', 'That’s five euros.'],
      ['you', 'Aquí tiene. ¡Adiós!', 'Here you are. Goodbye!'],
    ],
    useful: {
      title: 'Useful expressions', text: 'You will hear these four in almost every café and shop.',
      rows: [['¿Qué desea?', 'What would you like?'], ['¿Algo más?', 'Anything else?'], ['Aquí tiene.', 'Here you are. (polite)'], ['¿Cuánto es?', 'How much is it?']],
    },
    quiz: [
      { ask: 'The waiter says this. What do they want to know?', show: '¿Algo más?', options: ['If you want anything else', 'How much it costs', 'How you are'], right: 0, why: '*Algo* is “something”, *más* is “more”.' },
      { ask: 'You hand over the money. What do you say?', options: ['Aquí tiene.', '¿Qué desea?', '¿Algo más?'], right: 0, why: '*Aquí tiene* works for anything you hand to someone.', not: { '¿Qué desea?': 'That is the waiter’s question: “What would you like?”', '¿Algo más?': 'That is the waiter’s question: “Anything else?”' } },
    ],
    rounds: [
      {
        help: true,
        turns: [
          { say: ['¡Buenos días! ¿Qué desea?', 'Good morning! What would you like?'], options: [['Quisiera un café con leche, por favor.', 'I would like a coffee with milk, please.', true, 'A polite order.'], ['Son cinco euros.', 'That’s five euros.', false, 'That is what the waiter says when you pay.'], ['Muy bien, ¿y tú?', 'Very well, and you?', false, 'That answers “How are you?”, but they asked what you would like.']] },
          { say: ['Muy bien. ¿Algo más?', 'Very good. Anything else?'], options: [['Sí, una tostada, por favor.', 'Yes, a piece of toast, please.', true, 'So you add one more thing to your order. “No, thank you” would have been fine too.'], ['No, gracias. Nada más.', 'No, thank you. Nothing else.', true, '*Nada más* means “nothing else”. Ordering something would have been fine too.'], ['Me llamo Ana.', 'My name is Ana.', false, 'They didn’t ask your name, but if you want anything else.']] },
          { say: ['Aquí tiene.', 'Here you are.'], options: [['Muchas gracias.', 'Thank you very much.', true, 'You got something, so you say thank you.'], ['De nada.', 'You’re welcome.', false, '*De nada* is the answer to “thank you”. It is the waiter’s turn to say that.'], ['¿Qué desea?', 'What would you like?', false, 'That is the waiter’s question.']] },
          { task: 'You have finished. Find out what you have to pay.', options: [['¿Cuánto es?', 'How much is it?', true, 'Short and clear.'], ['La cuenta, por favor.', 'The bill, please.', true, 'This is what you say when you sit at a table.'], ['¿Cómo estás?', 'How are you?', false, 'Friendly, but it won’t get you the price.']] },
          { say: ['Son cinco euros.', 'That’s five euros.'], options: [['Aquí tiene. ¡Adiós!', 'Here you are. Goodbye!', true, 'You pay and say goodbye.'], ['Sí, con leche.', 'Yes, with milk.', false, 'That answers a question about your coffee.'], ['Mucho gusto.', 'Nice to meet you.', false, 'That is for when you hear someone’s name.']] },
        ],
      },
      {
        help: false,
        turns: [
          { say: ['¡Buenas tardes! ¿Qué desea?', 'Good afternoon! What would you like?'], options: [['Buenas tardes. Un té, por favor.', 'Good afternoon. A tea, please.', true, 'You greet them and order. *Por favor* makes it polite.'], ['Buenas tardes. Aquí tiene.', 'Good afternoon. Here you are.', false, '*Aquí tiene* is for handing something over.'], ['Son dos euros.', 'That’s two euros.', false, 'That is a price.']] },
          { say: ['¿Con leche?', 'With milk?'], options: [['Sí, con leche.', 'Yes, with milk.', true, '*Con* means “with”.'], ['No, sin leche, gracias.', 'No, without milk, thank you.', true, '*Sin* means “without”.'], ['Me llamo Leche.', 'My name is Milk.', false, 'A funny name! They asked if you want milk in it.']] },
          { say: ['¿Algo más?', 'Anything else?'], options: [['Sí, un jugo de naranja.', 'Yes, an orange juice.', true, 'So you add one more thing to your order.'], ['No, nada más, gracias.', 'No, nothing else, thank you.', true, '*Nada más* closes your order.'], ['Mucho gusto.', 'Nice to meet you.', false, 'They asked if you want anything else.']] },
          { say: ['Aquí tiene.', 'Here you are.'], options: [['Gracias.', 'Thank you.', true, 'Always right when you get something.'], ['Por favor.', 'Please.', false, '*Por favor* goes with a request. Now you have it, say thank you.'], ['¿Algo más?', 'Anything else?', false, 'That is the waiter’s question.']] },
          { task: 'You want to pay.', options: [['La cuenta, por favor.', 'The bill, please.', true, '*La cuenta* is the bill.'], ['¿Cuánto es?', 'How much is it?', true, 'They will tell you the price.'], ['¿Qué desea?', 'What would you like?', false, 'That is the waiter’s question.']] },
          { say: ['Son cuatro euros.', 'That’s four euros.'], options: [['Aquí tiene. ¡Hasta luego!', 'Here you are. See you later!', true, '*Hasta luego* is a friendly goodbye, even to someone you don’t know.'], ['De nada.', 'You’re welcome.', false, 'Nobody said thank you yet.'], ['Muy bien, ¿y tú?', 'Very well, and you?', false, 'They told you the price.']] },
        ],
      },
    ],
  },
];
// shown as "coming soon"
export const LEARN_CONVERSATIONS_SOON = [['🛍️', 'Shopping'], ['🤝', 'Meeting someone'], ['🧭', 'Asking for directions'], ['🍽️', 'Ordering food'], ['🚆', 'Travelling'], ['📛', 'Introducing yourself']];
