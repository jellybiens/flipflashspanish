// What the word lists need to know beyond the words: plain answers, genders, families of forms, notes.

// ---- Items: one entry per thing that can be asked about ----
// { id, en, es, groups: [category keys], kind }  (en / es are what the learner sees)
// The word lists explain themselves in brackets ("our (f.)") and list meanings with slashes ("of / from").
// Flashcards show them like that. In the adventure an answer is only ever one plain meaning:
//   en    the meaning that is asked, and `alts` every meaning that is right, each on its own
//   tags  who is meant, shown as badges (CH_MARKS). What else there is to say is said after the answer (chLearnNote)
// Saved progress uses the original wording, so the lists themselves stay as they are.
export const CH_PLAIN = {
  'you (informal)': ['you', 'informal', 'singular'],
  'you (formal)': ['you', 'formal', 'singular'],
  'you all (Spain)': ['you', 'informal', 'plural'],
  'you all (formal / Latin America)': ['you', 'formal', 'plural'],
  'yourself (informal)': ['yourself', 'informal', 'singular'],
  'yourselves (Spain)': ['yourselves', 'informal', 'plural'],
  'himself / herself / yourself (formal)': ['himself / herself / yourself'],
  'to them / to you all': ['to them / to you'],
  'my (plural)': ['my'],
  'your (informal)': ['your', 'informal', 'singular'],
  'your (informal, plural)': ['your', 'informal', 'singular'],
  'your (Spain, plural)': ['your', 'informal', 'plural'],
  'his / her / their / your (formal)': ['his / her / their / your'],
  'his / her / their (plural)': ['their / his / her'],
  'yours (informal)': ['yours', 'informal', 'singular'],
  'for / by / through': ['by / through / for'],
  'how are you? (formal)': ['how are you?', 'formal', 'singular'],
  'how are you?': ['how are you?', 'informal', 'singular'],
  'the (m. pl.)': ['the'],
  'the (f. pl.)': ['the'],
  'this (thing)': ['this'],
  'that (thing)': ['that'],
  "what's up? (how are things)": ['how are things?'],
  'so / then': ['so / then'],
  'opposite / across': ['opposite / across the street'],
  'teacher (female)': ['teacher'],
  'friend (female)': ['friend'],
  'neighbor (female)': ['neighbor / neighbour'],
  'coworker (female)': ['coworker / colleague'],
  'there (near you)': ['there'],
  'letter (of the alphabet)': ['letter'],
  'American (US)': ['American'],
  bigote: ['moustache'], // the list has the Spanish word on both sides
  Korea: ['South Korea'],
};
// ---- Nouns and the article ----
// The list says "father" beside "el padre". A question has the article in both languages ("the father", "el
// padre"), or in neither, where English has none: days, colours, a few names.
export const CH_BARE = /^(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday|red|blue|green|yellow|orange|purple|pink|black|white|gray|brown|violet|India|chess|first aid|photography|mechanics|homework|hunger|livestock|breakfast|lunch|dinner)$/;
// Entries of the lists that say too little, or not quite the right thing. See docs/vocabulary.md for the reasons
// and sources. The lists stay as they are: Flashcards and saved progress use them.
//   en    the meaning(s) to ask for, without article
//   es    the forms that are asked in turn;  also  other words that are right, because they are said elsewhere or
//         are the short or the long form;  bare  no article;  asIs  an article in Spanish only
export const CH_NOUN_FIX = {
  // people
  'child|el niño': { en: 'child / boy' },
  'kid|el niño': { en: 'child / boy' },
  'boy|el muchacho': { also: ['el chico', 'el niño'] },
  'girl|la niña': { also: ['la chica', 'la muchacha'] },
  'friend|el amigo': { also: ['la amiga'] },
  'friend (female)|la amiga': { also: ['el amigo'] },
  'children|los hijos': { also: ['los niños'] },
  'siblings|los hermanos': { en: 'siblings / brothers' },
  'husband|el marido': { also: ['el esposo'] },
  'wife|la esposa': { also: ['la mujer'] },
  'people|las personas': { en: 'people' },
  // food
  'orange|la naranja': { the: true }, // the fruit; the colour has no article in English
  'banana|la banana': { also: ['el plátano', 'el banano'] },
  'cake|el pastel': { also: ['la torta', 'la tarta', 'el bizcocho'] },
  'candy|el caramelo': { en: 'candy / sweet', also: ['el dulce'] },
  'French fries|las papas a la francesa': { en: 'French fries / chips', es: ['las papas fritas'], also: ['las patatas fritas', 'las papas a la francesa'] },
  'juice|el jugo': { also: ['el zumo'] },
  'typical dish|la comida tradicional': { es: ['el plato típico'], also: ['la comida típica'] },
  'strawberries and cream|las fresas con crema': { also: ['las fresas con nata', 'las frutillas con crema'] },
  'main courses|los platos principales': { also: ['los principales', 'los segundos', 'los platos fuertes'] },
  // house and clothes
  'furniture|el mueble': { es: ['los muebles'] },
  'headdress|la toca': { es: ['el tocado'] },
  'stairs|la escalera': { also: ['las escaleras'] },
  'rug|la alfombra': { en: 'rug / carpet' },
  'bedroom|el dormitorio': { also: ['el cuarto', 'la recámara'] },
  'living room|la sala': { also: ['el salón', 'la sala de estar'] },
  'corridor|el corredor': { also: ['el pasillo'] },
  'glasses|los anteojos': { also: ['las gafas', 'los lentes'] },
  'pants|el pantalón': { en: 'pants / trousers', also: ['los pantalones'] },
  'sweater|el suéter': { en: 'sweater / jumper', also: ['el jersey', 'el pulóver'] },
  'earring|el zarcillo': { also: ['el pendiente', 'el arete', 'el aro'] },
  'knee socks|los calcetines largos': { en: 'long socks' },
  'high heels|los zapatos de tacón': { also: ['los tacones'] },
  // places and work
  'store|la tienda': { en: 'store / shop' },
  'shoe store|la zapatería': { en: 'shoe store / shoe shop' },
  'prison|la prisión': { also: ['la cárcel'] },
  'block|la cuadra': { also: ['la manzana'] },
  'cinema|el cine': { en: 'cinema / movie theater' },
  'cook|el cocinero': { en: 'cook / chef' },
  'doctor|el doctor': { also: ['la doctora', 'la médica'] },
  'nurse|el enfermero': { also: ['la enfermera'] },
  'waiter|el camarero': { also: ['el mesero', 'el mozo'] },
  'worker|el trabajador': { also: ['el obrero', 'la trabajadora'] },
  'farmer|el granjero': { also: ['el agricultor'] },
  // nature, time, animals
  'fall|el otoño': { en: 'fall / autumn' },
  'land|la tierra': { en: 'land / earth' },
  'ground|el suelo': { en: 'ground / floor' },
  'route|la vía': { es: ['la ruta'] },
  'tour|el paseo': { es: ['el recorrido'], also: ['la visita guiada', 'el tour'] },
  'turn|la vuelta': { en: 'lap / turn' },
  'grove|la floresta': { es: ['la arboleda'] },
  'Moon|la Luna': { es: ['la luna'] },
  'mistake|el error': { en: 'mistake / error' },
  'dawn|el amanecer': { en: 'dawn / sunrise' },
  'dusk|el atardecer': { en: 'dusk / sunset' },
  'afternoon|la tarde': { en: 'afternoon / evening' },
  'deer|el venado': { also: ['el ciervo'] },
  'donkey|el burro': { also: ['el asno'] },
  'pig|el cerdo': { also: ['el puerco', 'el chancho', 'el cochino'] },
  'puppy|el perrito': { also: ['el cachorro'] },
  'poultry|las aves': { es: ['las aves de corral'] },
  'sabertooth|el tigre dientes de sable': { en: 'saber-toothed tiger' },
  'flock|el rebaño': { en: 'flock / herd' },
  // things
  'pot|la vasija': { es: ['la olla'], also: ['la cacerola'] },
  'silverware|los cubiertos': { en: 'silverware / cutlery' },
  'grade / mark|la nota': {},
  'teacher|el profesor': { also: ['el maestro'] },
  'principal|el director': { en: 'principal / headteacher' },
  'letter (of the alphabet)|la letra': {},
  'sentence|la oración': { also: ['la frase'] },
  'eraser|la goma': { also: ['el borrador', 'la goma de borrar'] },
  'pen|el bolígrafo': { also: ['la pluma', 'el boli', 'la lapicera'] },
  'cash register|la registradora': { also: ['la caja registradora', 'la caja'] },
  'car|el coche': { also: ['el auto', 'el automóvil'] },
  'car|el carro': { also: ['el auto', 'el automóvil'] },
  'motorcycle|la motocicleta': { also: ['la moto'] },
  'truck|el camión': { en: 'truck / lorry' },
  'freeway|la autopista': { en: 'freeway / motorway' },
  'parking|el estacionamiento': { en: 'parking lot / car park', also: ['el aparcamiento', 'el parqueadero'] },
  'bicycle|la bicicleta': { also: ['la bici'] },
  'bumper cars|carros chocones': { also: ['los autos chocones', 'los coches de choque'] },
  'cellphone|el móvil': { also: ['el celular', 'el teléfono móvil', 'el teléfono celular'] },
  'computer|la computadora': { also: ['el ordenador', 'el computador'] },
  'radio|el radio': { also: ['la radio'] },
  'video|el video': { also: ['el vídeo'] },
  'internet|el internet': { also: ['internet', 'la internet'] },
  'photo|la foto': { also: ['la fotografía'] },
  'signal|la señal': { en: 'signal / sign' },
  'swimming pool|la piscina': { also: ['la alberca', 'la pileta'] },
  'ball|la pelota': { also: ['el balón'] },
  'yellow card|la amarilla': { also: ['la tarjeta amarilla'] },
  'direct red card|la roja directa': { en: 'straight red card', also: ['la tarjeta roja directa'] },
  'rollerblades|patines en línea': { es: ['los patines en línea'] },
  'fruits and vegetables|frutas y verduras': { es: ['las frutas y verduras'] },
  'buildings and places|edificios y lugares': { es: ['los edificios y lugares'] },
  'work|la obra': { en: 'work of art', es: ['la obra de arte'] },
  'doll|el muñeco': { es: ['la muñeca'], also: ['el muñeco'] },
  'East|el Este': { es: ['el este'], also: ['el oriente'] },
  'India|la India': { also: ['India'], asIs: true },
  'glass|el vidrio': { bare: true }, // the material; "the glass" is el vaso
  'Andes Mountains|Montañas de los Andes': { en: 'Andes Mountains', es: ['la cordillera de los Andes'], also: ['los Andes', 'las montañas de los Andes'] },
  'language|el idioma': { also: ['la lengua'] },
  'position|el puesto': { en: 'position / post' },
  'setting|el escenario': { en: 'stage / setting' },
  'spot|la mancha': { en: 'spot / stain' },
  // everyday life
  'dessert|el postre': { also: ['los postres'] },
  'lunch|el almuerzo': { also: ['la comida'] },
  'fridge|la nevera': { en: 'fridge / refrigerator', also: ['el refrigerador', 'el frigorífico', 'la heladera'] },
  'ceiling|el techo': { en: 'ceiling / roof', also: ['el tejado'] },
  'garden|el jardín': { en: 'garden / yard' },
  'neighbor|el vecino': { en: 'neighbor / neighbour', also: ['la vecina'] },
  'neighbor (female)|la vecina': { also: ['el vecino'] },
  'town|el pueblo': { en: 'town / village' },
  'town square|la plaza': { en: 'town square / plaza' },
  'subway|el metro': { en: 'subway / underground' },
  'ticket|el billete': { also: ['el boleto', 'el pasaje'] },
  'bus stop|la parada': { also: ['la parada de autobús', 'el paradero'] },
  'trip|el viaje': { en: 'trip / journey' },
  'reservation|la reserva': { en: 'reservation / booking', also: ['la reservación'] },
  'vacation|las vacaciones': { en: 'vacation / holiday' },
  'gift|el regalo': { en: 'gift / present' },
  'movie|la película': { en: 'movie / film', also: ['la peli'] },
  'work|el trabajo': { en: 'work / job' },
  'boss|el jefe': { also: ['la jefa'] },
  'coworker|el compañero': { en: 'coworker / colleague', also: ['la compañera', 'el compañero de trabajo'] },
  'coworker (female)|la compañera': { also: ['el compañero', 'la compañera de trabajo'] },
  'driver|el conductor': { also: ['la conductora', 'el chofer', 'el chófer'] },
  'company|la empresa': { also: ['la compañía'] },
  'appointment|la cita': { en: 'appointment / date' },
  'goal|la meta': { also: ['el objetivo'] },
  'history|la historia': { en: 'history / story' },
  // greetings
  'nice to meet you|mucho gusto': { also: ['encantado', 'encantada'] },
  'welcome|bienvenido': { also: ['bienvenida', 'bienvenidos', 'bienvenidas'] },
  'excuse me / sorry|perdón': {},
};
export const CH_WORD_FIX = {
  'tiny / little|pequeñajo': { es: ['diminuto'] },
  'age-old|añoso': { es: ['milenario'] },
  'plastic|plástico': { es: ['de plástico'] },
  'any|cualquiera': { also: ['cualquier'] },
  'protruding|salido': { es: ['saliente'] },
  'bulging|saltado': { es: ['abultado'] },
  'English / British|inglés': { en: 'English' },
  'beautiful|hermoso': { also: ['bonito', 'bello', 'bonita', 'bella'] },
  'quiet|tranquilo': { en: 'calm / quiet' },
  'standing|parado': { also: ['de pie'] },
  'clumsy|patoso': { also: ['torpe'] },
  'friendly|amigable': { also: ['simpático', 'simpática', 'amistoso', 'amistosa'] },
  'American (US)|estadounidense': { also: ['americano', 'americana'] },
  'different|distinto': { also: ['diferente'] },
  'different|diferente': { also: ['distinto'] },
  'available|libre': { en: 'available / free' },
  'global|mundial': { en: 'global / worldwide', also: ['global'] },
  'safe|seguro': { en: 'safe / sure' },
  'there|allí': { also: ['ahí', 'allá'] },
  'there (near you)|ahí': { also: ['allí', 'allá'] },
  'maybe / perhaps|quizás': { also: ['quizá', 'tal vez'] },
  'fat|gordo': {},
  'hot|caliente': {},
};
// ---- What a flashcard says instead of the list ----
// Besides the Spanish above. The card keeps its name (the wording of the list), so nothing learned is lost.
export const CH_CARD_EN = {
  'bigote|el bigote': 'moustache',
  'Korea|Corea del Sur': 'South Korea',
  'fish|el pescado': 'fish (as food)',
  'fish|el pez': 'fish (alive)',
  'work|la obra': 'work of art',
  'turn|la vuelta': 'lap / turn',
  'quiet|tranquilo': 'calm / quiet',
  'English / British|inglés': 'English',
};
// Notes that only mark the grammar of the Spanish word. They are taught after the answer (see chLearnNote).
export const CH_GRAMMAR_NOTE = /^(m|f)\.( sing\.| pl\.)?$/;
// ---- A noun with another article ----
// Besides "el perro, the dog" a noun may be asked as "un perro, a dog", "unos zapatos, some shoes" or, where it
// can't be counted, as "agua, (some) water". The article is part of the question: "the" is only right for el, la,
// los, las; "a" and "an" for un, una; "some" for unos, unas and for what can't be counted.
export const CH_UNCOUNTED = ['el queso', 'la comida', 'la fruta', 'la carne', 'el pan', 'el jugo', 'el zumo', 'la leche', 'la comida tradicional', 'la arena', 'la nieve', 'el agua', 'el hielo', 'el humo', 'el heno', 'la ropa', 'el papel', 'el dinero', 'la música', 'la medicina', 'el equipaje', 'el café', 'el azúcar', 'la sal', 'el pelo', 'la información', 'la ayuda', 'el trabajo'];
// There is only one of it, or it is not a thing one has "a" of.
export const CH_ONLY_THE = ['el este', 'la cordillera de los Andes', 'la gente', 'la mayoría', 'el cuerpo', 'el pecho', 'la barbilla', 'los pies', 'la frente', 'las manos', 'las piernas', 'el cuello', 'la piel', 'la lengua', 'los dedos de los pies', 'la muñeca', 'la espalda', 'los vasos sanguíneos', 'la escalera', 'el pantalón', 'las fresas con crema', 'el aire', 'el cielo', 'el sol', 'la lluvia', 'el suelo', 'la tierra', 'el verano', 'el invierno', 'la primavera', 'el otoño', 'la Luna', 'el pasado', 'el amanecer', 'el atardecer', 'la verdad', 'el miedo', 'el dolor', 'el conocimiento', 'el internet', 'la educación', 'la gramática', 'el vocabulario', 'el Este', 'la India', 'el mundo', 'las montañas de los Andes', 'la policía', 'el habla', 'las fuerzas armadas', 'la escucha', 'la parte superior', 'el fondo', 'el calor', 'el mar', 'la naturaleza', 'el medio ambiente', 'el futuro', 'la sociedad', 'la luz', 'las vacaciones', 'la historia'];
export const CH_A_FOR = { el: 'un', la: 'una', los: 'unos', las: 'unas' };

// ---- Forms of one word ----
// Masculine, feminine and their plurals say the same thing in English. The right one depends on the
// noun, so where a question has no noun every form that fits is right, and only one is offered.
export const CH_KIN = [
  ['el', 'la', 'los', 'las'], ['un', 'una', 'unos', 'unas'], ['este', 'esta', 'estos', 'estas'], ['ese', 'esa', 'esos', 'esas'],
  ['aquel', 'aquella', 'aquellos', 'aquellas'], ['nuestro', 'nuestra', 'nuestros', 'nuestras'], ['vuestro', 'vuestra', 'vuestros', 'vuestras'],
  ['mío', 'mía', 'míos', 'mías'], ['tuyo', 'tuya', 'tuyos', 'tuyas'], ['otro', 'otra', 'otros', 'otras'],
  ['mucho', 'mucha', 'muchos', 'muchas'], ['poco', 'poca', 'pocos', 'pocas'], ['todo', 'toda', 'todos', 'todas'],
  ['', '', 'algunos', 'algunas'], ['', '', 'ambos', 'ambas'], ['', '', 'cuántos', 'cuántas'], ['cuánto', 'cuánta', '', ''],
  ['', '', 'nosotros', 'nosotras'], ['', '', 'vosotros', 'vosotras'], ['', '', 'ellos', 'ellas'],
];
export const CH_WORD_NOTE = { mi: ['noteMany', 'mis', 'mis padres'], tu: ['noteMany', 'tus', 'tus padres'], su: ['noteMany', 'sus', 'sus padres'], mis: ['noteOne', 'mi', 'mi padre'], tus: ['noteOne', 'tu', 'tu padre'], sus: ['noteOne', 'su', 'su padre'], esto: ['noteNoName', 'esto'], eso: ['noteNoName', 'eso'] };
