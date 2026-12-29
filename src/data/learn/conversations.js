// Conversations. To add one, copy the café: first it is read, then its expressions are explained, then it is played
// twice, with English beside it and without. The later ones only have `turns`: what is read along are their right answers,
// and both rounds ask the same.
//   again   what is said before the round without English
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
    again: 'It is afternoon and you are back at the café.',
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
          { say: ['¿Algo más?', 'Anything else?'], options: [['Sí, un zumo de naranja.', 'Yes, an orange juice.', true, 'So you add one more thing to your order.'], ['No, nada más, gracias.', 'No, nothing else, thank you.', true, '*Nada más* closes your order.'], ['Mucho gusto.', 'Nice to meet you.', false, 'They asked if you want anything else.']] },
          { say: ['Aquí tiene.', 'Here you are.'], options: [['Gracias.', 'Thank you.', true, 'Always right when you get something.'], ['Por favor.', 'Please.', false, '*Por favor* goes with a request. Now you have it, say thank you.'], ['¿Algo más?', 'Anything else?', false, 'That is the waiter’s question.']] },
          { task: 'You want to pay.', options: [['La cuenta, por favor.', 'The bill, please.', true, '*La cuenta* is the bill.'], ['¿Cuánto es?', 'How much is it?', true, 'They will tell you the price.'], ['¿Qué desea?', 'What would you like?', false, 'That is the waiter’s question.']] },
          { say: ['Son cuatro euros.', 'That’s four euros.'], options: [['Aquí tiene. ¡Hasta luego!', 'Here you are. See you later!', true, '*Hasta luego* is a friendly goodbye, even to someone you don’t know.'], ['De nada.', 'You’re welcome.', false, 'Nobody said thank you yet.'], ['Muy bien, ¿y tú?', 'Very well, and you?', false, 'They told you the price.']] },
        ],
      },
    ],
  },
  {
    id: 'talk:restaurant', emoji: '🍽️', title: 'At the restaurant', sub: 'Order food and pay politely.', mins: 5, them: 'Waiter',
    intro: 'You sit down at a table, and the waiter comes over. The waiter is polite and says *quiere* and *le*, not *quieres* and *te*.',
    again: 'It is the next evening, at the same table.',
    useful: { title: 'Useful expressions', text: 'With these you get through a whole meal.', rows: [['¿Algo más?', 'Anything else?'], ['La cuenta, por favor.', 'The bill, please.'], ['¿Le gusta?', 'Do you like it? (polite)']] },
    quiz: [{ ask: 'The waiter asks this. What do they want to know?', show: '¿Le gusta la sopa?', options: ['If you like the soup', 'If you want to pay', 'How much soup you want'], right: 0, why: '*Le* is the polite “you” here: “does the soup please you?”', not: { 'If you want to pay': 'That would be about *la cuenta*.', 'How much soup you want': 'For that you would hear *cuánta*.' } }],
    turns: [
      { say: ['Buenas noches. ¿Qué quiere comer?', 'Good evening. What do you want to eat?'], task: 'You would like chicken with rice.', options: [['Quiero pollo con arroz, por favor.', 'I want chicken with rice, please.', true, 'With *por favor* it is polite.'], ['Quiero agua, por favor.', 'I want water, please.', false, 'That is a drink, and they asked about food.'], ['Quiero pagar, por favor.', 'I want to pay, please.', false, 'You haven’t eaten yet!']] },
      { say: ['Muy bien. ¿Le gusta la ensalada?', 'Very good. Do you like salad?'], task: 'You do like it.', options: [['Sí, me gusta mucho.', 'Yes, I like it a lot.', true, 'One salad, so *gusta*.'], ['Sí, me gustan mucho.', 'Yes, I like them a lot.', false, 'The salad is one thing, so there is no *n*.'], ['No, no me gusta.', 'No, I don’t like it.', false, 'You do like it.']] },
      { say: ['¿Quiere algo más?', 'Do you want anything else?'], task: 'You have had enough.', options: [['No, gracias. Nada más.', 'No, thank you. Nothing else.', true, '*Nada más* is “nothing else”.'], ['Sí, por favor.', 'Yes, please.', false, 'Then they will wait to hear what else you want.'], ['No, no quiero pagar.', 'No, I don’t want to pay.', false, 'Nobody has asked you to pay yet.']] },
      { say: ['¿Quiere la cuenta?', 'Would you like the bill?'], task: 'You are ready to go.', options: [['Sí, la cuenta, por favor.', 'Yes, the bill, please.', true, 'So you can pay.'], ['No, gracias. Quiero un postre.', 'No, thank you. I want a dessert.', false, 'Then you would stay a little longer.'], ['Sí, el menú, por favor.', 'Yes, the menu, please.', false, '*El menú* is what you read before you order.']] },
    ],
  },
  {
    id: 'talk:directions', emoji: '🗺️', title: 'Asking for directions', sub: 'Find the museum, and understand the way.', mins: 5, them: 'Neighbour',
    intro: 'You are in a town you don’t know, and you are looking for the museum. Somebody your own age is happy to help.',
    again: 'You have lost your way again. Ask once more.',
    useful: { title: 'Useful expressions', text: 'These help you to ask, and to follow the answer.', rows: [['¿Dónde está el museo?', 'Where is the museum?'], ['Sigue recto.', 'Go straight on.'], ['¿Y después?', 'And then?'], ['Está cerca.', 'It is close.']] },
    quiz: [{ ask: 'What should you do?', show: 'Cruza el puente.', options: ['Cross the bridge', 'Look for the bridge', 'Go under the bridge'], right: 0, why: '*Cruza* tells a friend to cross.', not: { 'Look for the bridge': 'That would be *busca*.', 'Go under the bridge': 'That would be *pasa debajo del puente*.' } }],
    turns: [
      { say: ['Hola. ¿Qué buscas?', 'Hi. What are you looking for?'], options: [['Busco el museo.', 'I’m looking for the museum.', true, 'So they know where you want to go.'], ['Busco el banco.', 'I’m looking for the bank.', false, 'That is another place. You want the museum.'], ['Estoy en el museo.', 'I’m in the museum.', false, 'Then you wouldn’t need to ask.']] },
      { say: ['Está cerca. Sigue recto.', 'It’s close. Go straight on.'], task: 'Ask what comes next.', options: [['Gracias. ¿Y después?', 'Thank you. And then?', true, 'Short and friendly.'], ['No quiero seguir.', 'I don’t want to go on.', false, 'That doesn’t ask for the rest of the way.'], ['¿Y el banco?', 'And the bank?', false, 'You are looking for the museum, not the bank.']] },
      { say: ['Después, cruza el puente.', 'Then cross the bridge.'], task: 'Check that you have understood.', options: [['¿Cruzo el puente?', 'I cross the bridge?', true, 'Saying it again is a good way to be sure.'], ['¿Cruzo la plaza?', 'I cross the square?', false, 'They said *el puente*, the bridge.'], ['¿Busco el puente?', 'I look for the bridge?', false, 'They said *cruza*, “cross”.']] },
      { say: ['Sí. El museo está en la plaza.', 'Yes. The museum is in the square.'], task: 'Now you know the way.', options: [['¡Muchas gracias!', 'Thank you very much!', true, 'And off you go.'], ['De nada.', 'You’re welcome.', false, 'That is for them to say, when you thank them.'], ['¿Dónde está el cine?', 'Where is the cinema?', false, 'That is another place.']] },
    ],
  },
  {
    id: 'talk:doctor', emoji: '🩺', title: 'At the doctor’s', sub: 'Say what hurts, and understand the advice.', mins: 5, them: 'Doctor',
    intro: 'You don’t feel well, so you go to the doctor. The doctor is polite: *le duele*, *se siente*, *ha descansado*.',
    again: 'A week later you are back, with the same trouble.',
    useful: { title: 'Useful expressions', text: 'What hurts does the hurting, just as with *me gusta*.', rows: [['Me duele la cabeza.', 'My head hurts.'], ['Me duelen los pies.', 'My feet hurt.'], ['Me siento mal.', 'I feel unwell.'], ['No he dormido bien.', 'I haven’t slept well.']] },
    quiz: [{ ask: 'What is the matter?', show: 'Me duele el estómago.', options: ['A stomach ache', 'A headache', 'A sore foot'], right: 0, why: '*El estómago* is the stomach.', not: { 'A headache': 'The head is *la cabeza*.', 'A sore foot': 'The foot is *el pie*.' } }],
    turns: [
      { say: ['Buenos días. ¿Qué le duele?', 'Good morning. What hurts?'], task: 'You have a headache.', options: [['Me duele la cabeza.', 'My head hurts.', true, '*Me* says that it is yours, so it is *la cabeza* and not *mi cabeza*.'], ['Me duele el pie.', 'My foot hurts.', false, 'That is another problem.'], ['Le duele la cabeza.', 'Your head hurts.', false, '*Le* is about the doctor, or somebody else.']] },
      { say: ['¿Cómo se siente?', 'How do you feel?'], task: 'Not well at all.', options: [['Me siento mal.', 'I feel unwell.', true, '*Mal* is the opposite of *bien*.'], ['Me siento muy bien.', 'I feel very well.', false, 'Then you wouldn’t need a doctor.'], ['Me siento en la silla.', 'I sit down on the chair.', false, 'It looks the same, but this is about sitting down.']] },
      { say: ['¿Ha dormido bien?', 'Have you slept well?'], task: 'You have been awake all night.', options: [['No, no he dormido bien.', 'No, I haven’t slept well.', true, 'The first *no* answers, the second goes with the verb.'], ['Sí, he dormido bien.', 'Yes, I have slept well.', false, 'You have been awake all night.'], ['No, no ha dormido bien.', 'No, he hasn’t slept well.', false, '*Ha* is about somebody else. For “I” it is *he*.']] },
      { say: ['Necesita descansar y beber agua.', 'You need to rest and drink water.'], task: 'Good advice. You will follow it.', options: [['Gracias. Voy a descansar.', 'Thank you. I’m going to rest.', true, '*Voy a* … says that you are going to do it.'], ['No, no quiero descansar.', 'No, I don’t want to rest.', false, 'You want to follow the advice.'], ['Gracias. He descansado.', 'Thank you. I have rested.', false, 'That is over already. You still have to do it.']] },
    ],
  },
  {
    id: 'talk:plans', emoji: '📆', title: 'Making plans', sub: 'Talk about tomorrow, and help a friend.', mins: 5, them: 'Friend',
    intro: 'You meet a friend after class, and you talk about tomorrow.',
    again: 'The same friend calls you in the evening.',
    useful: { title: 'Useful expressions', text: 'Four short ways to answer a friend.', rows: [['Me gustaría.', 'I would like to.'], ['Sí, claro.', 'Yes, of course.'], ['Nos vemos mañana.', 'See you tomorrow.'], ['¿Podrías ayudarme?', 'Could you help me? (to a friend)']] },
    quiz: [{ ask: 'What is your friend asking?', show: '¿Podrías ayudarme?', options: ['For your help', 'If you need help', 'If you helped yesterday'], right: 0, why: '*Podrías* is “could you”, and *-me* is “me”.', not: { 'If you need help': 'Then it would be about you: *¿necesitas ayuda?*', 'If you helped yesterday': 'Nothing here is about the past.' } }],
    turns: [
      { say: ['¿Qué harás mañana?', 'What will you do tomorrow?'], task: 'You have work to do.', options: [['Trabajaré.', 'I will work.', true, 'The whole verb and *-é*: it is still to come.'], ['Trabajé.', 'I worked.', false, 'That is over already, and they asked about tomorrow.'], ['Trabajará.', 'He will work.', false, '*-á* is about somebody else.']] },
      { say: ['¿Quieres estudiar conmigo después?', 'Do you want to study with me afterwards?'], task: 'You think that is a good idea.', options: [['Sí, me gustaría.', 'Yes, I would like to.', true, 'Friendly, and a little softer than *quiero*.'], ['No me gusta estudiar.', 'I don’t like studying.', false, 'You think it is a good idea.'], ['Sí, me gustó.', 'Yes, I liked it.', false, 'That is about something you have already done.']] },
      { say: ['¿Podrías ayudarme con la tarea?', 'Could you help me with the homework?'], task: 'You are happy to help.', options: [['Sí, claro.', 'Yes, of course.', true, '*Claro* is “clear”, and in an answer “of course”.'], ['No puedo ayudarte.', 'I can’t help you.', false, 'You are happy to help.'], ['Sí, ayúdame.', 'Yes, help me.', false, 'Now you are the one asking for help.']] },
      { say: ['¡Gracias! ¿Nos vemos mañana?', 'Thank you! Shall we meet tomorrow?'], options: [['Sí, nos vemos mañana.', 'Yes, see you tomorrow.', true, '*Nos vemos* is “we see each other”.'], ['Sí, nos vimos ayer.', 'Yes, we saw each other yesterday.', false, '*Vimos* and *ayer* are about the past.'], ['No, mañana es martes.', 'No, tomorrow is Tuesday.', false, 'That doesn’t say if you will be there.']] },
    ],
  },
  {
    id: 'talk:emergency', emoji: '🚨', title: 'An emergency', sub: 'Ask for help, and say what matters.', mins: 5, them: 'Police',
    intro: 'You see smoke coming out of a house, and you call the police. Stay calm and answer in short sentences.',
    again: 'The line went dead. You call again.',
    useful: { title: 'Useful expressions', text: 'Short sentences that everybody understands.', rows: [['¡Ayuda!', 'Help!'], ['Hay fuego.', 'There is a fire.'], ['No entres.', 'Don’t go in.'], ['¿Hay alguien?', 'Is anyone there?']] },
    quiz: [{ ask: 'What are you told?', show: '¡No entres en la casa!', options: ['Not to go into the house', 'To go into the house', 'To leave the house'], right: 0, why: '*No* and *entres*: a warning.', not: { 'To go into the house': 'There is a *no* in front.', 'To leave the house': 'That would be *sal de la casa*.' } }],
    turns: [
      { say: ['Policía. ¿Qué pasa?', 'Police. What is happening?'], task: 'A house is on fire.', options: [['Hay fuego en una casa. Necesitamos ayuda.', 'There is a fire in a house. We need help.', true, 'What it is, where it is, and what you need.'], ['No necesitamos ayuda.', 'We don’t need help.', false, 'You do need help.'], ['Había fuego en una casa.', 'There was a fire in a house.', false, '*Había* sounds as if it were over.']] },
      { say: ['¿Hay alguien en la casa?', 'Is there anyone in the house?'], task: 'You don’t know for certain.', options: [['Quizás haya alguien.', 'Perhaps there is someone.', true, '*Haya* shows that you aren’t sure.'], ['No hay nadie.', 'There is nobody.', false, 'You can’t be certain of that.'], ['Ojalá haya alguien.', 'Hopefully there is someone.', false, 'You hope that there isn’t!']] },
      { say: ['Es peligroso. No entres.', 'It’s dangerous. Don’t go in.'], task: 'You do as they say.', options: [['Está bien, no entraré.', 'All right, I won’t go in.', true, '*Entraré* is “I will go in”, and *no* turns it round.'], ['Sí, entraré.', 'Yes, I will go in.', false, 'That is just what you mustn’t do.'], ['Está bien, no entres.', 'All right, don’t go in.', false, 'That tells the police not to go in.']] },
      { say: ['¿Puedes esperar en la calle?', 'Can you wait in the street?'], task: 'You will stay until they come.', options: [['Sí, esperaré aquí.', 'Yes, I will wait here.', true, 'Now they know where to find you.'], ['No, quiero ir a casa.', 'No, I want to go home.', false, 'You will stay until they come.'], ['Sí, esperé aquí.', 'Yes, I waited here.', false, '*Esperé* is the past. You still have to wait.']] },
    ],
  },
];
