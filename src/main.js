import { chPainter } from './features/adventure/map/painter.js';
import PainterWorker from './features/adventure/map/painter.worker.js?worker&inline';

// =========================================================================
// Vocabulary data
// =========================================================================
// Add more entries to any of these arrays at any time - the rendering
// system below does not need to change.

// Adjectives are grouped into named categories (short titles, at most two
// words, so they fit the multi-select menu). `key` is the stable id used to
// save progress ("spanish-adjectives:<key>"), so keep it when renaming a
// title. Each adjective entry within a category is [English, Spanish].
const DEFAULT_ADJECTIVE_CATEGORIES = [
  {
    emoji: '📚',
    title: 'Basic',
    key: 'basic',
    adjectives: [
      ['great', 'genial'],
      ['good', 'bueno'],
      ['bad', 'malo'],
      ['fast', 'rápido'],
      ['slow', 'lento'],
      ['easy', 'fácil'],
      ['difficult', 'difícil'],
      ['important', 'importante'],
      ['possible', 'posible'],
      ['true', 'verdadero'],
      ['false', 'falso'],
      ['better', 'mejor'],
      ['worse', 'peor'],
    ],
  },
  {
    emoji: '🎂',
    title: 'Age',
    key: 'age',
    adjectives: [
      ['young', 'joven'],
      ['younger', 'menor'],
      ['older', 'mayor'],
      ['old', 'viejo'],
      ['new', 'nuevo'],
      ['ancient', 'antiguo'],
      ['age-old', 'añoso'],
    ],
  },
  {
    emoji: '📏',
    title: 'Size',
    key: 'size',
    adjectives: [
      ['big', 'grande'],
      ['small', 'pequeño'],
      ['tiny / little', 'pequeñajo'],
      ['tall', 'alto'],
      ['short', 'bajo'],
      ['long', 'largo'],
      ['short', 'corto'],
      ['huge', 'enorme'],
      ['wide', 'ancho'],
      ['narrow', 'estrecho'],
      ['thick', 'grueso'],
      ['thin', 'delgado'],
    ],
  },
  {
    emoji: '💇',
    title: 'Looks',
    key: 'looks',
    adjectives: [
      ['blond', 'rubio'],
      ['red-haired', 'pelirrojo'],
      ['gray-haired', 'canoso'],
      ['bald', 'calvo'],
      ['curly', 'rizado'],
      ['straight', 'lacio'],
      ['fat', 'gordo'],
      ['thin', 'delgado'],
      ['beautiful', 'hermoso'],
      ['ugly', 'feo'],
    ],
  },
  {
    emoji: '😊',
    title: 'Mood',
    key: 'mood',
    adjectives: [
      ['happy', 'feliz'],
      ['happy', 'contento'],
      ['sad', 'triste'],
      ['proud', 'orgulloso'],
      ['ashamed', 'avergonzado'],
      ['tired', 'cansado'],
      ['in love', 'enamorado'],
      ['alone', 'solo'],
      ['smiling', 'sonriente'],
      ['quiet', 'tranquilo'],
    ],
  },
  {
    emoji: '🏥',
    title: 'Health',
    key: 'health',
    adjectives: [
      ['sick', 'enfermo'],
      ['healthy', 'sano'],
      ['tired', 'cansado'],
      ['weak', 'débil'],
      ['drunk', 'borracho'],
      ['awake', 'despierto'],
      ['asleep', 'dormido'],
    ],
  },
  {
    emoji: '🧠',
    title: 'Traits',
    key: 'traits',
    adjectives: [
      ['friendly', 'amigable'],
      ['clumsy', 'patoso'],
      ['strong', 'fuerte'],
      ['elegant', 'elegante'],
      ['dangerous', 'peligroso'],
      ['formal', 'formal'],
    ],
  },
  {
    emoji: '⚙️',
    title: 'Qualities',
    key: 'things',
    adjectives: [
      ['electric', 'eléctrico'],
      ['mechanical', 'mecánico'],
      ['hygienic', 'higiénico'],
      ['plastic', 'plástico'],
      ['convertible', 'convertible'],
      ['spatial', 'espacial'],
      ['simple', 'sencillo'],
      ['standard', 'estándar'],
      ['typical', 'típico'],
      ['real', 'real'],
      ['final', 'final'],
      ['clear', 'claro'],
      ['dark', 'oscuro'],
    ],
  },
  {
    emoji: '↔️',
    title: 'Compare',
    key: 'compare',
    adjectives: [
      ['same', 'mismo'],
      ['different', 'distinto'],
      ['equal', 'igual'],
      ['similar', 'parecido'],
      ['any', 'cualquiera'],
    ],
  },
  {
    emoji: '🥇',
    title: 'Order',
    key: 'order',
    adjectives: [
      ['first', 'primero'],
      ['second', 'segundo'],
      ['third', 'tercero'],
      ['fourth', 'cuarto'],
      ['fifth', 'quinto'],
      ['sixth', 'sexto'],
      ['seventh', 'séptimo'],
      ['eighth', 'octavo'],
      ['ninth', 'noveno'],
      ['tenth', 'décimo'],
      ['last', 'último'],
    ],
  },
  {
    emoji: '🧮',
    title: 'Amount',
    key: 'amount',
    adjectives: [
      ['few', 'poco'],
      ['many', 'mucho'],
      ['several', 'varios'],
      ['all', 'todo'],
      ['double', 'doble'],
      ['half', 'medio'],
      ['whole', 'entero'],
    ],
  },
  {
    emoji: '💰',
    title: 'Money',
    key: 'value',
    adjectives: [
      ['cheap', 'barato'],
      ['expensive', 'caro'],
      ['free', 'gratis'],
      ['rich', 'rico'],
      ['poor', 'pobre'],
    ],
  },
  {
    emoji: '🌡️',
    title: 'Hot & Cold',
    key: 'temperature',
    adjectives: [
      ['hot', 'caliente'],
      ['cold', 'frío'],
      ['frozen', 'congelado'],
      ['warm', 'templado'],
      ['cool', 'fresco'],
    ],
  },
  {
    emoji: '🍎',
    title: 'Taste',
    key: 'taste',
    adjectives: [
      ['sour', 'ácido'],
      ['spicy', 'picante'],
      ['ripe', 'maduro'],
      ['rotten', 'podrido'],
      ['rich / delicious', 'rico'],
      ['sweet', 'dulce'],
      ['salty', 'salado'],
      ['bitter', 'amargo'],
      ['tasty', 'sabroso'],
    ],
  },
  {
    emoji: '🔷',
    title: 'Shape',
    key: 'shape',
    adjectives: [
      ['round', 'redondo'],
      ['rectangular', 'rectangular'],
      ['straight', 'recto'],
      ['square', 'cuadrado'],
      ['triangular', 'triangular'],
      ['flat', 'plano'],
      ['curved', 'curvo'],
    ],
  },
  {
    emoji: '🧭',
    title: 'Position',
    key: 'place',
    adjectives: [
      ['left', 'izquierdo'],
      ['right', 'derecho'],
      ['interior', 'interior'],
      ['exterior', 'exterior'],
      ['front', 'delantero'],
      ['back', 'trasero'],
      ['upper', 'superior'],
      ['lower', 'inferior'],
      ['central', 'central'],
    ],
  },
  {
    emoji: '🧹',
    title: 'State',
    key: 'state',
    adjectives: [
      ['open', 'abierto'],
      ['closed', 'cerrado'],
      ['full', 'lleno'],
      ['empty', 'vacío'],
      ['broken', 'roto'],
      ['fallen', 'caído'],
      ['stretched', 'estirado'],
      ['written', 'escrito'],
      ['folded', 'doblado'],
      ['divided', 'dividido'],
      ['surrounded', 'rodeado'],
      ['separated', 'separado'],
      ['trapped', 'atrapado'],
      ['colored', 'coloreado'],
      ['spread out', 'extendido'],
      ['protruding', 'salido'],
      ['bulging', 'saltado'],
      ['lying down', 'acostado'],
      ['standing', 'parado'],
      ['seated', 'sentado'],
    ],
  },
  {
    emoji: '🌎',
    title: 'Latin America',
    key: 'latin',
    adjectives: [
      ['Latin American', 'latinoamericano'],
      ['Mexican', 'mexicano'],
      ['Argentine', 'argentino'],
      ['Brazilian', 'brasileño'],
      ['Colombian', 'colombiano'],
      ['Cuban', 'cubano'],
      ['Peruvian', 'peruano'],
      ['Chilean', 'chileno'],
      ['Venezuelan', 'venezolano'],
      ['Puerto Rican', 'puertorriqueño'],
      ['Dominican', 'dominicano'],
      ['Salvadoran', 'salvadoreño'],
      ['Guatemalan', 'guatemalteco'],
      ['Ecuadorian', 'ecuatoriano'],
      ['Bolivian', 'boliviano'],
      ['Paraguayan', 'paraguayo'],
      ['Uruguayan', 'uruguayo'],
      ['Honduran', 'hondureño'],
      ['Nicaraguan', 'nicaragüense'],
      ['Costa Rican', 'costarricense'],
      ['Panamanian', 'panameño'],
    ],
  },
  {
    emoji: '🌍',
    title: 'World',
    key: 'origin',
    adjectives: [
      ['European', 'europeo'],
      ['Asian', 'asiático'],
      ['Russian', 'ruso'],
      ['Hindu', 'hindú'],
      ['Spanish', 'español'],
      ['American (US)', 'estadounidense'],
      ['French', 'francés'],
      ['German', 'alemán'],
      ['Italian', 'italiano'],
      ['English / British', 'inglés'],
      ['Chinese', 'chino'],
      ['Japanese', 'japonés'],
      ['Portuguese', 'portugués'],
      ['African', 'africano'],
      ['Canadian', 'canadiense'],
      ['Irish', 'irlandés'],
      ['Arab', 'árabe'],
      ['Greek', 'griego'],
      ['Korean', 'coreano'],
      ['Indian', 'indio'],
      ['Australian', 'australiano'],
      ['Turkish', 'turco'],
      ['Swedish', 'sueco'],
      ['Polish', 'polaco'],
    ],
  },
];

// Flattened view of every adjective across every category - this is
// what the top-level "All" vocabulary option and the
// adjective-category step's own "All" option both draw from.

// Nouns are grouped into named categories (short titles, at most two words,
// so they fit the multi-select menu). `key` is the stable id used to save
// progress ("spanish-nouns:<key>"), so keep it when renaming a title (that is
// why "Geography" and "Military" still carry the keys "world" and "army").
// Each noun entry within a category is [English, Spanish].
const DEFAULT_NOUN_CATEGORIES = [
  {
    emoji: '👨‍👩‍👧',
    title: 'Family',
    key: 'family',
    nouns: [
      ['adult', 'el adulto'],
      ['baby', 'el/la bebé'],
      ['boy', 'el muchacho'],
      ['child', 'el niño'],
      ['children', 'los hijos'],
      ['daughter', 'la hija'],
      ['father', 'el padre'],
      ['family', 'la familia'],
      ['girl', 'la niña'],
      ['husband', 'el marido'],
      ['mother', 'la madre'],
      ['parents', 'los padres'],
      ['sister', 'la hermana'],
      ['siblings', 'los hermanos'],
      ['son', 'el hijo'],
      ['stepbrother', 'el hermanastro'],
      ['wife', 'la esposa'],
      ['couple', 'la pareja'],
    ],
  },
  {
    emoji: '👥',
    title: 'People',
    key: 'people',
    nouns: [
      ['adult', 'el adulto'],
      ['baby', 'el/la bebé'],
      ['boy', 'el muchacho'],
      ['child', 'el niño'],
      ['girl', 'la niña'],
      ['kid', 'el niño'],
      ['man', 'el hombre'],
      ['woman', 'la mujer'],
      ['person', 'la persona'],
      ['people', 'las personas'],
      ['people', 'la gente'],
      ['crowd', 'la multitud'],
      ['group', 'el grupo'],
      ['couple', 'la pareja'],
      ['majority', 'la mayoría'],
    ],
  },
  {
    emoji: '👋',
    title: 'Greetings',
    key: 'greetings',
    nouns: [
      ['hello / hi', 'hola'],
      ['good morning', 'buenos días'],
      ['good afternoon', 'buenas tardes'],
      ['good evening', 'buenas noches'],
      ['good night', 'buenas noches'],
      ['how are you?', '¿cómo estás?'],
      ['how are you? (formal)', '¿cómo está usted?'],
      ['what\'s up?', '¿qué pasa?'],
      ['what\'s up? (how are things)', '¿qué tal?'],
      ['I\'m fine', 'estoy bien'],
      ['very well, thanks', 'muy bien, gracias'],
      ['and you?', '¿y tú?'],
      ['so-so', 'más o menos'],
      ['nice to meet you', 'mucho gusto'],
      ['what\'s your name?', '¿cómo te llamas?'],
      ['my name is…', 'me llamo…'],
      ['goodbye', 'adiós'],
      ['see you later', 'hasta luego'],
      ['see you tomorrow', 'hasta mañana'],
      ['see you soon', 'hasta pronto'],
      ['see you', 'nos vemos'],
      ['take care', 'cuídate'],
      ['have a nice day', 'que tengas un buen día'],
      ['welcome', 'bienvenido'],
      ['please', 'por favor'],
      ['thank you', 'gracias'],
      ['you\'re welcome', 'de nada'],
      ['excuse me / sorry', 'perdón'],
    ],
  },
  {
    emoji: '👩‍⚕️',
    title: 'Work',
    key: 'work',
    nouns: [
      ['baker', 'el panadero'],
      ['ballerina', 'la bailarina'],
      ['carpenter', 'el carpintero'],
      ['cook', 'el cocinero'],
      ['cowboy', 'el vaquero'],
      ['dancer', 'el bailarín'],
      ['doctor', 'el doctor'],
      ['farmer', 'el granjero'],
      ['fisherman', 'el pescador'],
      ['nurse', 'el enfermero'],
      ['sailor', 'el marinero'],
      ['singer', 'el/la cantante'],
      ['student', 'el/la estudiante'],
      ['waiter', 'el camarero'],
      ['rider', 'el/la jinete'],
      ['skater', 'el patinador'],
      ['swimmer', 'el nadador'],
      ['cyclist', 'el/la ciclista'],
      ['astronaut', 'el/la astronauta'],
      ['worker', 'el trabajador'],
    ],
  },
  {
    emoji: '🎨',
    title: 'Colours',
    key: 'colours',
    nouns: [
      ['color', 'el color'],
      ['red', 'el rojo'],
      ['blue', 'el azul'],
      ['green', 'el verde'],
      ['yellow', 'el amarillo'],
      ['orange', 'el naranja'],
      ['purple', 'el púrpura'],
      ['pink', 'el rosa'],
      ['black', 'el negro'],
      ['white', 'el blanco'],
      ['gray', 'el gris'],
      ['brown', 'el marrón'],
      ['violet', 'el violeta'],
    ],
  },
  {
    emoji: '🏺',
    title: 'Shapes',
    key: 'shapes',
    nouns: [
      ['circle', 'el círculo'],
      ['square', 'el cuadrado'],
      ['rectangle', 'el rectángulo'],
      ['triangle', 'el triángulo'],
      ['side', 'el lado'],
      ['center', 'el centro'],
    ],
  },
  {
    emoji: '🐶',
    title: 'Animals',
    key: 'animals',
    nouns: [
      ['animal', 'el animal'],
      ['bird', 'el ave'],
      ['bird', 'el pájaro'],
      ['bear', 'el oso'],
      ['calf', 'el ternero'],
      ['camel', 'el camello'],
      ['cat', 'el gato'],
      ['cow', 'la vaca'],
      ['deer', 'el venado'],
      ['dog', 'el perro'],
      ['donkey', 'el burro'],
      ['duck', 'el pato'],
      ['elephant', 'el elefante'],
      ['fish', 'el pescado'],
      ['fish', 'el pez'],
      ['flock', 'el rebaño'],
      ['giraffe', 'la jirafa'],
      ['goat', 'la cabra'],
      ['goose', 'el ganso'],
      ['horse', 'el caballo'],
      ['kangaroo', 'el canguro'],
      ['leopard', 'el leopardo'],
      ['lion', 'el león'],
      ['llama', 'la llama'],
      ['pig', 'el cerdo'],
      ['pony', 'el poni'],
      ['puppy', 'el perrito'],
      ['rabbit', 'el conejo'],
      ['sheep', 'la oveja'],
      ['swan', 'el cisne'],
      ['tiger', 'el tigre'],
      ['bull', 'el toro'],
      ['livestock', 'el ganado'],
      ['poultry', 'las aves'],
      ['sabertooth', 'el tigre dientes de sable'],
      ['snout', 'el hocico'],
    ],
  },
  {
    emoji: '🌳',
    title: 'Nature',
    key: 'nature',
    nouns: [
      ['air', 'el aire'],
      ['bush', 'el arbusto'],
      ['cloud', 'la nube'],
      ['flower', 'la flor'],
      ['forest', 'el bosque'],
      ['grass', 'la hierba'],
      ['leaf', 'la hoja'],
      ['mountain', 'la montaña'],
      ['plant', 'la planta'],
      ['river', 'el río'],
      ['sand', 'la arena'],
      ['sky', 'el cielo'],
      ['snow', 'la nieve'],
      ['sun', 'el sol'],
      ['tree', 'el árbol'],
      ['valley', 'el valle'],
      ['water', 'el agua'],
      ['fire', 'el fuego'],
      ['flame', 'la llama'],
      ['ice', 'el hielo'],
      ['rain', 'la lluvia'],
      ['smoke', 'el humo'],
      ['ground', 'el suelo'],
      ['land', 'la tierra'],
      ['summer', 'el verano'],
      ['winter', 'el invierno'],
      ['spring', 'la primavera'],
      ['fall', 'el otoño'],
      ['season', 'la estación'],
      ['Moon', 'la Luna'],
      ['planet', 'el planeta'],
      ['comet', 'el cometa'],
    ],
  },
  {
    emoji: '🌾',
    title: 'Farming',
    key: 'farming',
    nouns: [
      ['ranch', 'el rancho'],
      ['farmer', 'el granjero'],
      ['cowboy', 'el vaquero'],
      ['tractor', 'el tractor'],
      ['rake', 'el rastrillo'],
      ['shovel', 'la pala'],
      ['hay', 'el heno'],
      ['grove', 'la floresta'],
      ['herb', 'la hierba'],
      ['flock', 'el rebaño'],
      ['livestock', 'el ganado'],
      ['barn', 'el granero'],
      ['ditch', 'la zanja'],
    ],
  },
  {
    emoji: '🍎',
    title: 'Food',
    key: 'food',
    nouns: [
      ['apple', 'la manzana'],
      ['banana', 'la banana'],
      ['carrot', 'la zanahoria'],
      ['cheese', 'el queso'],
      ['food', 'la comida'],
      ['fruit', 'la fruta'],
      ['grape', 'la uva'],
      ['ice cream', 'el helado'],
      ['meat', 'la carne'],
      ['orange', 'la naranja'],
      ['pear', 'la pera'],
      ['pizza', 'la pizza'],
      ['tomato', 'el tomate'],
      ['bread', 'el pan'],
      ['cake', 'el pastel'],
      ['candy', 'el caramelo'],
      ['drink', 'la bebida'],
      ['egg', 'el huevo'],
      ['French fries', 'las papas a la francesa'],
      ['juice', 'el jugo'],
      ['milk', 'la leche'],
      ['typical dish', 'la comida tradicional'],
      ['strawberries and cream', 'las fresas con crema'],
      ['fruits and vegetables', 'frutas y verduras'],
      ['main courses', 'los platos principales'],
    ],
  },
  {
    emoji: '🍽️',
    title: 'Kitchen',
    key: 'kitchen',
    nouns: [
      ['plate', 'el plato'],
      ['cup', 'la taza'],
      ['glass', 'el vaso'],
      ['fork', 'el tenedor'],
      ['knife', 'el cuchillo'],
      ['silverware', 'los cubiertos'],
      ['tray', 'la bandeja'],
      ['table', 'la mesa'],
      ['dining room', 'el comedor'],
      ['kitchen', 'la cocina'],
      ['restaurant', 'el restaurante'],
      ['bakery', 'la panadería'],
      ['supermarket', 'el supermercado'],
      ['pot', 'la vasija'],
    ],
  },
  {
    emoji: '👕',
    title: 'Fashion',
    key: 'fashion',
    nouns: [
      ['blouse', 'la blusa'],
      ['boot', 'la bota'],
      ['cap', 'la gorra'],
      ['clothing', 'la ropa'],
      ['dress', 'el vestido'],
      ['garment', 'la prenda'],
      ['glasses', 'los anteojos'],
      ['gloves', 'los guantes'],
      ['hat', 'el sombrero'],
      ['jeans', 'los jeans'],
      ['jeans', 'los vaqueros'],
      ['jacket', 'la chaqueta'],
      ['pants', 'el pantalón'],
      ['scarf', 'la bufanda'],
      ['shirt', 'la camisa'],
      ['shoe', 'el zapato'],
      ['shoes', 'los zapatos'],
      ['skirt', 'la falda'],
      ['sock', 'el calcetín'],
      ['sweater', 'el suéter'],
      ['tie', 'la corbata'],
      ['T-shirt', 'la camiseta'],
      ['uniform', 'el uniforme'],
      ['high heels', 'los zapatos de tacón'],
      ['earring', 'el zarcillo'],
      ['stocking', 'la media'],
      ['knee socks', 'los calcetines largos'],
      ['pocket', 'el bolsillo'],
      ['wardrobe', 'el ropero'],
      ['wardrobe', 'el armario'],
      ['headdress', 'la toca'],
    ],
  },
  {
    emoji: '🧍',
    title: 'Body',
    key: 'body',
    nouns: [
      ['arm', 'el brazo'],
      ['beard', 'la barba'],
      ['bigote', 'el bigote'],
      ['blood vessels', 'los vasos sanguíneos'],
      ['body', 'el cuerpo'],
      ['chest', 'el pecho'],
      ['chin', 'la barbilla'],
      ['ear', 'la oreja'],
      ['elbow', 'el codo'],
      ['eye', 'el ojo'],
      ['face', 'la cara'],
      ['feet', 'los pies'],
      ['foot', 'el pie'],
      ['forehead', 'la frente'],
      ['hand', 'la mano'],
      ['hands', 'las manos'],
      ['head', 'la cabeza'],
      ['knee', 'la rodilla'],
      ['legs', 'las piernas'],
      ['neck', 'el cuello'],
      ['nose', 'la nariz'],
      ['skin', 'la piel'],
      ['tongue', 'la lengua'],
      ['toes', 'los dedos de los pies'],
      ['wrist', 'la muñeca'],
      ['back', 'la espalda'],
    ],
  },
  {
    emoji: '🏠',
    title: 'Home',
    key: 'home',
    nouns: [
      ['bed', 'la cama'],
      ['bedspread', 'el cubrecama'],
      ['chair', 'la silla'],
      ['desk', 'el escritorio'],
      ['door', 'la puerta'],
      ['furniture', 'el mueble'],
      ['house', 'la casa'],
      ['mat', 'la esterilla'],
      ['rug', 'la alfombra'],
      ['shelf', 'el estante'],
      ['stairs', 'la escalera'],
      ['step', 'el escalón'],
      ['table', 'la mesa'],
      ['wall', 'la pared'],
      ['window', 'la ventana'],
      ['bathroom', 'el baño'],
      ['bedroom', 'el dormitorio'],
      ['living room', 'la sala'],
      ['dining room', 'el comedor'],
      ['corridor', 'el corredor'],
      ['key', 'la llave'],
      ['lamp', 'la lámpara'],
      ['broom', 'la escoba'],
      ['rocking chair', 'la mecedora'],
      ['wardrobe', 'el armario'],
    ],
  },
  {
    emoji: '🚗',
    title: 'Transit',
    key: 'transit',
    nouns: [
      ['airplane', 'el avión'],
      ['bicycle', 'la bicicleta'],
      ['boat', 'el barco'],
      ['boat', 'la barca'],
      ['bus', 'el autobús'],
      ['bus', 'el ómnibus'],
      ['car', 'el coche'],
      ['car', 'el carro'],
      ['carriage', 'el carruaje'],
      ['canoe', 'la canoa'],
      ['motorcycle', 'la motocicleta'],
      ['plane', 'el avión'],
      ['train', 'el tren'],
      ['tram', 'el tranvía'],
      ['truck', 'el camión'],
      ['van', 'la furgoneta'],
      ['tow truck', 'la grúa'],
      ['light aircraft', 'la avioneta'],
      ['submarine', 'el submarino'],
      ['wheel', 'la rueda'],
      ['freeway', 'la autopista'],
      ['road', 'la carretera'],
      ['street', 'la calle'],
      ['route', 'la vía'],
      ['railroad', 'el ferrocarril'],
      ['rails', 'los rieles'],
      ['parking', 'el estacionamiento'],
      ['gas station', 'la gasolinera'],
      ['streetcar', 'el tranvía'],
      ['bumper cars', 'carros chocones'],
    ],
  },
  {
    emoji: '🏙️',
    title: 'Places',
    key: 'places',
    nouns: [
      ['city', 'la ciudad'],
      ['country', 'el país'],
      ['school', 'la escuela'],
      ['hospital', 'el hospital'],
      ['university', 'la universidad'],
      ['library', 'la biblioteca'],
      ['pharmacy', 'la farmacia'],
      ['restaurant', 'el restaurante'],
      ['store', 'la tienda'],
      ['shoe store', 'la zapatería'],
      ['department store', 'los grandes almacenes'],
      ['supermarket', 'el supermercado'],
      ['bakery', 'la panadería'],
      ['cinema', 'el cine'],
      ['church', 'la iglesia'],
      ['mosque', 'la mezquita'],
      ['synagogue', 'la sinagoga'],
      ['temple', 'el templo'],
      ['prison', 'la prisión'],
      ['factory', 'la fábrica'],
      ['castle', 'el castillo'],
      ['park', 'el parque'],
      ['camp', 'el campamento'],
      ['bridge', 'el puente'],
      ['center', 'el centro'],
      ['alley', 'el callejón'],
      ['block', 'la cuadra'],
      ['corridor', 'el corredor'],
      ['buildings and places', 'edificios y lugares'],
      ['building', 'el edificio'],
    ],
  },
  {
    emoji: '🛍️',
    title: 'Money',
    key: 'money',
    nouns: [
      ['change purse', 'el monedero'],
      ['coin', 'la moneda'],
      ['money', 'el dinero'],
      ['price', 'el precio'],
      ['receipt', 'el recibo'],
      ['cash register', 'la registradora'],
      ['amount', 'la cantidad'],
      ['store', 'la tienda'],
      ['shoe store', 'la zapatería'],
      ['department store', 'los grandes almacenes'],
      ['supermarket', 'el supermercado'],
      ['bakery', 'la panadería'],
    ],
  },
  {
    emoji: '📱',
    title: 'Tech',
    key: 'tech',
    nouns: [
      ['camera', 'la cámara'],
      ['cellphone', 'el móvil'],
      ['contact', 'el contacto'],
      ['microphone', 'el micrófono'],
      ['newspaper', 'el periódico'],
      ['photo', 'la foto'],
      ['photography', 'la fotografía'],
      ['radio', 'el radio'],
      ['signal', 'la señal'],
      ['telephone', 'el teléfono'],
      ['television', 'la televisión'],
      ['television', 'el televisor'],
      ['video', 'el video'],
      ['internet', 'el internet'],
      ['computer', 'la computadora'],
    ],
  },
  {
    emoji: '🎵',
    title: 'Arts',
    key: 'arts',
    nouns: [
      ['drum', 'el tambor'],
      ['flute', 'la flauta'],
      ['guitar', 'la guitarra'],
      ['music', 'la música'],
      ['piano', 'el piano'],
      ['violin', 'el violín'],
      ['choir', 'el coro'],
      ['drawing', 'el dibujo'],
      ['painting', 'la pintura'],
      ['statue', 'la estatua'],
      ['musical', 'el musical'],
      ['chess', 'el ajedrez'],
      ['ballerina', 'la bailarina'],
      ['dancer', 'el bailarín'],
      ['parade', 'el desfile'],
      ['instrument', 'el instrumento'],
      ['singer', 'el/la cantante'],
      ['work', 'la obra'],
    ],
  },
  {
    emoji: '🧸',
    title: 'Games',
    key: 'games',
    nouns: [
      ['game', 'el juego'],
      ['chess', 'el ajedrez'],
      ['ball', 'la pelota'],
      ['balls', 'las pelotas'],
      ['marble', 'la canica'],
      ['marbles', 'las canicas'],
      ['doll', 'el muñeco'],
    ],
  },
  {
    emoji: '⚽',
    title: 'Sports',
    key: 'sports',
    nouns: [
      ['ball', 'la bola'],
      ['game', 'el juego'],
      ['race', 'la carrera'],
      ['swimming pool', 'la piscina'],
      ['rollerblades', 'patines en línea'],
      ['bicycle', 'la bicicleta'],
      ['cyclist', 'el/la ciclista'],
      ['skater', 'el patinador'],
      ['swimmer', 'el nadador'],
      ['rider', 'el/la jinete'],
      ['parachute', 'el paracaídas'],
      ['diver', 'el buzo'],
      ['yellow card', 'la amarilla'],
      ['direct red card', 'la roja directa'],
      ['ball', 'la pelota'],
    ],
  },
  {
    emoji: '🧳',
    title: 'Travel',
    key: 'travel',
    nouns: [
      ['luggage', 'el equipaje'],
      ['bag', 'la bolsa'],
      ['suitcase', 'la maleta'],
      ['passport', 'el pasaporte'],
      ['map', 'el mapa'],
      ['route', 'la vía'],
      ['camp', 'el campamento'],
      ['hotel', 'el hotel'],
      ['tour', 'el paseo'],
    ],
  },
  {
    emoji: '🌎',
    title: 'Geography',
    key: 'world',
    nouns: [
      ['country', 'el país'],
      ['continent', 'el continente'],
      ['East', 'el Este'],
      ['India', 'la India'],
      ['Korea', 'Corea del Sur'],
      ['Andes Mountains', 'Montañas de los Andes'],
      ['mountain', 'la montaña'],
      ['river', 'el río'],
      ['island', 'la isla'],
      ['city', 'la ciudad'],
      ['land', 'la tierra'],
      ['world', 'el mundo'],
    ],
  },
  {
    emoji: '🕐',
    title: 'Time',
    key: 'time',
    nouns: [
      ['day', 'el día'],
      ['night', 'la noche'],
      ['moment', 'el momento'],
      ['past', 'el pasado'],
      ['summer', 'el verano'],
      ['winter', 'el invierno'],
      ['spring', 'la primavera'],
      ['fall', 'el otoño'],
      ['season', 'la estación'],
      ['era', 'la era'],
      ['dawn', 'el amanecer'],
      ['dusk', 'el atardecer'],
      ['week', 'la semana'],
      ['month', 'el mes'],
      ['year', 'el año'],
      ['hour', 'la hora'],
      ['minute', 'el minuto'],
      ['morning', 'la mañana'],
      ['afternoon', 'la tarde'],
    ],
  },
  {
    emoji: '📅',
    title: 'Days',
    key: 'days',
    nouns: [
      ['Monday', 'el lunes'],
      ['Tuesday', 'el martes'],
      ['Wednesday', 'el miércoles'],
      ['Thursday', 'el jueves'],
      ['Friday', 'el viernes'],
      ['Saturday', 'el sábado'],
      ['Sunday', 'el domingo'],
    ],
  },
  {
    emoji: '🗓️',
    title: 'Months',
    key: 'months',
    nouns: [
      ['January', 'enero'],
      ['February', 'febrero'],
      ['March', 'marzo'],
      ['April', 'abril'],
      ['May', 'mayo'],
      ['June', 'junio'],
      ['July', 'julio'],
      ['August', 'agosto'],
      ['September', 'septiembre'],
      ['October', 'octubre'],
      ['November', 'noviembre'],
      ['December', 'diciembre'],
    ],
  },
  {
    emoji: '🔢',
    title: 'Numbers',
    key: 'numbers',
    nouns: [
      ['zero', 'cero'],
      ['one', 'uno'],
      ['two', 'dos'],
      ['three', 'tres'],
      ['four', 'cuatro'],
      ['five', 'cinco'],
      ['six', 'seis'],
      ['seven', 'siete'],
      ['eight', 'ocho'],
      ['nine', 'nueve'],
      ['ten', 'diez'],
      ['eleven', 'once'],
      ['twelve', 'doce'],
      ['thirteen', 'trece'],
      ['fourteen', 'catorce'],
      ['fifteen', 'quince'],
      ['sixteen', 'dieciséis'],
      ['seventeen', 'diecisiete'],
      ['eighteen', 'dieciocho'],
      ['nineteen', 'diecinueve'],
      ['twenty', 'veinte'],
    ],
  },
  {
    emoji: '🔟',
    title: 'Tens',
    key: 'tens',
    nouns: [
      ['ten', 'diez'],
      ['twenty', 'veinte'],
      ['thirty', 'treinta'],
      ['forty', 'cuarenta'],
      ['fifty', 'cincuenta'],
      ['sixty', 'sesenta'],
      ['seventy', 'setenta'],
      ['eighty', 'ochenta'],
      ['ninety', 'noventa'],
      ['one hundred', 'cien'],
    ],
  },
  {
    emoji: '💯',
    title: 'Hundreds',
    key: 'hundreds',
    nouns: [
      ['one hundred', 'cien'],
      ['two hundred', 'doscientos'],
      ['three hundred', 'trescientos'],
      ['four hundred', 'cuatrocientos'],
      ['five hundred', 'quinientos'],
      ['six hundred', 'seiscientos'],
      ['seven hundred', 'setecientos'],
      ['eight hundred', 'ochocientos'],
      ['nine hundred', 'novecientos'],
      ['one thousand', 'mil'],
    ],
  },
  {
    emoji: '💭',
    title: 'Ideas',
    key: 'ideas',
    nouns: [
      ['memory', 'el recuerdo'],
      ['truth', 'la verdad'],
      ['fact', 'el hecho'],
      ['fear', 'el miedo'],
      ['hunger', 'el hambre'],
      ['pain', 'el dolor'],
      ['knowledge', 'el conocimiento'],
      ['mistake', 'el error'],
    ],
  },
  {
    emoji: '🎓',
    title: 'Education',
    key: 'school',
    nouns: [
      ['word', 'la palabra'],
      ['noun', 'el sustantivo'],
      ['preposition', 'la preposición'],
      ['student', 'el/la estudiante'],
      ['school', 'la escuela'],
      ['university', 'la universidad'],
      ['notebook', 'el cuaderno'],
      ['book', 'el libro'],
      ['teacher', 'el profesor'],
      ['teacher (female)', 'la profesora'],
      ['classroom', 'el aula'],
      ['lesson', 'la lección'],
      ['homework', 'la tarea'],
      ['exam', 'el examen'],
      ['grade / mark', 'la nota'],
      ['desk', 'el pupitre'],
      ['blackboard', 'la pizarra'],
      ['pencil', 'el lápiz'],
      ['pen', 'el bolígrafo'],
      ['eraser', 'la goma'],
      ['backpack', 'la mochila'],
      ['subject', 'la asignatura'],
      ['course', 'el curso'],
      ['degree', 'el título'],
      ['timetable', 'el horario'],
      ['class', 'la clase'],
      ['textbook', 'el libro de texto'],
      ['dictionary', 'el diccionario'],
      ['page', 'la página'],
      ['question', 'la pregunta'],
      ['answer', 'la respuesta'],
      ['exercise', 'el ejercicio'],
      ['test / quiz', 'la prueba'],
      ['diploma', 'el diploma'],
      ['scholarship', 'la beca'],
      ['education', 'la educación'],
      ['knowledge', 'el conocimiento'],
      ['mistake', 'el error'],
      ['principal', 'el director'],
      ['faculty / college', 'la facultad'],
      ['grammar', 'la gramática'],
      ['vocabulary', 'el vocabulario'],
      ['sentence', 'la oración'],
      ['letter (of the alphabet)', 'la letra'],
      ['paragraph', 'el párrafo'],
      ['university student', 'el universitario'],
    ],
  },
  {
    emoji: '🏥',
    title: 'Health',
    key: 'health',
    nouns: [
      ['doctor', 'el doctor'],
      ['nurse', 'el enfermero'],
      ['hospital', 'el hospital'],
      ['pharmacy', 'la farmacia'],
      ['medicine', 'la medicina'],
      ['first aid', 'los primeros auxilios'],
      ['blood vessels', 'los vasos sanguíneos'],
      ['pain', 'el dolor'],
      ['ambulance', 'la ambulancia'],
      ['bandage', 'la venda'],
    ],
  },
  {
    emoji: '🔧',
    title: 'Tools',
    key: 'tools',
    nouns: [
      ['machine', 'la máquina'],
      ['tool', 'la herramienta'],
      ['tractor', 'el tractor'],
      ['rake', 'el rastrillo'],
      ['shovel', 'la pala'],
      ['broom', 'la escoba'],
      ['hammer', 'el martillo'],
      ['rope', 'la cuerda'],
      ['gear', 'el engranaje'],
      ['mechanics', 'la mecánica'],
    ],
  },
  {
    emoji: '🪖',
    title: 'Military',
    key: 'army',
    nouns: [
      ['armed services', 'las fuerzas armadas'],
      ['machine gun', 'la ametralladora'],
      ['arsenal', 'el arsenal'],
      ['helmet', 'el casco'],
      ['medal', 'la medalla'],
      ['flag', 'la bandera'],
      ['cross', 'la cruz'],
    ],
  },
  {
    emoji: '🏛️',
    title: 'Faith',
    key: 'faith',
    nouns: [
      ['God', 'Dios'],
      ['church', 'la iglesia'],
      ['mosque', 'la mezquita'],
      ['synagogue', 'la sinagoga'],
      ['temple', 'el templo'],
      ['Hindu', 'el/la hindú'],
      ['funeral', 'el funeral'],
      ['cross', 'la cruz'],
    ],
  },
  {
    emoji: '🧺',
    title: 'Objects',
    key: 'objects',
    nouns: [
      ['candle', 'la vela'],
      ['glass', 'el vidrio'],
      ['glass', 'el vaso'],
      ['umbrella', 'el paraguas'],
      ['towel', 'la toalla'],
      ['key', 'la llave'],
      ['needle', 'la aguja'],
      ['rope', 'la cuerda'],
      ['disc', 'el disco'],
      ['balloon', 'el globo'],
      ['feather', 'la pluma'],
      ['stick', 'el palo'],
      ['pole', 'el poste'],
      ['basket', 'la cesta'],
      ['tray', 'la bandeja'],
      ['bag', 'la bolsa'],
      ['bottle', 'la botella'],
      ['box', 'la caja'],
      ['paper', 'el papel'],
      ['package', 'el paquete'],
    ],
  },
  {
    emoji: '👑',
    title: 'Society',
    key: 'society',
    nouns: [
      ['king', 'el rey'],
      ['kingdom', 'el reino'],
      ['prince', 'el príncipe'],
      ['queen', 'la reina'],
      ['government', 'el gobierno'],
      ['police', 'la policía'],
      ['university', 'la universidad'],
      ['language', 'el idioma'],
      ['speech', 'el habla'],
    ],
  },
  {
    emoji: '🎒',
    title: 'Other',
    key: 'other',
    nouns: [
      ['bunch', 'el manojo'],
      ['bunch', 'el racimo'],
      ['heap', 'el montón'],
      ['ton', 'la tonelada'],
      ['block', 'la cuadra'],
      ['drop', 'la gota'],
      ['descent', 'la bajada'],
      ['position', 'el puesto'],
      ['figure', 'la figura'],
      ['pair', 'el par'],
      ['roll', 'el rollo'],
      ['charge', 'el cargo'],
      ['notice', 'el aviso'],
      ['sound', 'el sonido'],
      ['thing', 'la cosa'],
      ['things', 'las cosas'],
      ['type', 'el tipo'],
      ['name', 'el nombre'],
      ['number', 'el número'],
      ['listening', 'la escucha'],
      ['top', 'la parte superior'],
      ['bottom', 'el fondo'],
      ['back', 'la espalda'],
      ['cover', 'la cubierta'],
      ['period', 'el período'],
      ['majority', 'la mayoría'],
      ['part', 'la parte'],
      ['turn', 'la vuelta'],
      ['spot', 'la mancha'],
      ['line', 'la línea'],
      ['setting', 'el escenario'],
      ['piece', 'la pieza'],
    ],
  },
];

// Flattened view of every noun across every category - this is what
// the top-level "All" vocabulary option and the noun-category step's
// own "All" option both draw from.

// Verbs: 10 values per entry, in this order:
// [0] Spanish infinitive   [1] English translation
// [2] yo   [3] tú   [4] él / ella / usted (identical forms)
// [5] nosotros   [6] vosotros   [7] ellos / ellas / ustedes (identical forms)
// [8] present participle (used after "estar")
// [9] past participle (used after "haber")
//
// Transcribed from the supplied printable conjugation flashcards. A "*"
// prefix marks a value as irregular (stem change, spelling change, or a
// fully irregular root/participle) so it renders with a highlight.
// The other tenses live in `verbTenses`, further down.
const DEFAULT_VERBS = [
  [
    'haber',
    'to have (past tense)',
    '*he',
    '*has',
    '*ha',
    '*hemos',
    'habéis',
    '*han',
    'habiendo',
    'habido',
  ],
  [
    'ser',
    'to be (always)',
    '*soy',
    '*eres',
    '*es',
    '*somos',
    '*sois',
    '*son',
    'siendo',
    'sido',
  ],
  [
    'estar',
    'to be (temporal)',
    '*estoy',
    '*estás',
    '*está',
    'estamos',
    'estáis',
    '*están',
    'estando',
    'estado',
  ],
  [
    'ir',
    'to go',
    '*voy',
    '*vas',
    '*va',
    '*vamos',
    '*vais',
    '*van',
    '*yendo',
    'ido',
  ],
  [
    'venir',
    'to come',
    '*vengo',
    '*vienes',
    '*viene',
    'venimos',
    'venís',
    '*vienen',
    '*viniendo',
    'venido',
  ],
  [
    'dejar',
    'to leave',
    'dejo',
    'dejas',
    'deja',
    'dejamos',
    'dejáis',
    'dejan',
    'dejando',
    'dejado',
  ],
  [
    'tener',
    'to have',
    '*tengo',
    '*tienes',
    '*tiene',
    'tenemos',
    'tenéis',
    '*tienen',
    'teniendo',
    'tenido',
  ],
  [
    'vivir',
    'to live',
    'vivo',
    'vives',
    'vive',
    'vivimos',
    'vivís',
    'viven',
    'viviendo',
    'vivido',
  ],
  [
    'beber',
    'to drink',
    'bebo',
    'bebes',
    'bebe',
    'bebemos',
    'bebéis',
    'beben',
    'bebiendo',
    'bebido',
  ],
  [
    'comer',
    'to eat',
    'como',
    'comes',
    'come',
    'comemos',
    'coméis',
    'comen',
    'comiendo',
    'comido',
  ],
  [
    'poder',
    'to be able',
    '*puedo',
    '*puedes',
    '*puede',
    'podemos',
    'podéis',
    '*pueden',
    '*pudiendo',
    'podido',
  ],
  [
    'llamar',
    'to be called',
    'llamo',
    'llamas',
    'llama',
    'llamamos',
    'llamáis',
    'llaman',
    'llamando',
    'llamado',
  ],
  [
    'hacer',
    'to make / to do',
    '*hago',
    'haces',
    'hace',
    'hacemos',
    'hacéis',
    'hacen',
    'haciendo',
    '*hecho',
  ],
  [
    'andar',
    'to walk',
    'ando',
    'andas',
    'anda',
    'andamos',
    'andáis',
    'andan',
    'andando',
    'andado',
  ],
  [
    'correr',
    'to run',
    'corro',
    'corres',
    'corre',
    'corremos',
    'corréis',
    'corren',
    'corriendo',
    'corrido',
  ],
  [
    'decir',
    'to say',
    '*digo',
    '*dices',
    '*dice',
    'decimos',
    'decís',
    '*dicen',
    '*diciendo',
    '*dicho',
  ],
  [
    'saber',
    'to know',
    '*sé',
    'sabes',
    'sabe',
    'sabemos',
    'sabéis',
    'saben',
    'sabiendo',
    'sabido',
  ],
  [
    'pensar',
    'to think',
    '*pienso',
    '*piensas',
    '*piensa',
    'pensamos',
    'pensáis',
    '*piensan',
    'pensando',
    'pensado',
  ],

  [
    'dar',
    'to give',
    '*doy',
    'das',
    'da',
    'damos',
    'dais',
    'dan',
    'dando',
    'dado',
  ],
  [
    'tomar',
    'to take',
    'tomo',
    'tomas',
    'toma',
    'tomamos',
    'tomáis',
    'toman',
    'tomando',
    'tomado',
  ],
  [
    'querer',
    'to want',
    '*quiero',
    '*quieres',
    '*quiere',
    'queremos',
    'queréis',
    '*quieren',
    'queriendo',
    'querido',
  ],
  [
    'usar',
    'to use',
    'uso',
    'usas',
    'usa',
    'usamos',
    'usáis',
    'usan',
    'usando',
    'usado',
  ],
  [
    'nadar',
    'to swim',
    'nado',
    'nadas',
    'nada',
    'nadamos',
    'nadáis',
    'nadan',
    'nadando',
    'nadado',
  ],
  [
    'leer',
    'to read',
    'leo',
    'lees',
    'lee',
    'leemos',
    'leéis',
    'leen',
    '*leyendo',
    '*leído',
  ],
  [
    'escribir',
    'to write',
    'escribo',
    'escribes',
    'escribe',
    'escribimos',
    'escribís',
    'escriben',
    'escribiendo',
    '*escrito',
  ],
  [
    'trabajar',
    'to work',
    'trabajo',
    'trabajas',
    'trabaja',
    'trabajamos',
    'trabajáis',
    'trabajan',
    'trabajando',
    'trabajado',
  ],
  [
    'conducir',
    'to drive',
    '*conduzco',
    'conduces',
    'conduce',
    'conducimos',
    'conducís',
    'conducen',
    'conduciendo',
    'conducido',
  ],
  [
    'cocinar',
    'to cook',
    'cocino',
    'cocinas',
    'cocina',
    'cocinamos',
    'cocináis',
    'cocinan',
    'cocinando',
    'cocinado',
  ],
  [
    'dormir',
    'to sleep',
    '*duermo',
    '*duermes',
    '*duerme',
    'dormimos',
    'dormís',
    '*duermen',
    '*durmiendo',
    'dormido',
  ],
  [
    'hablar',
    'to speak',
    'hablo',
    'hablas',
    'habla',
    'hablamos',
    'habláis',
    'hablan',
    'hablando',
    'hablado',
  ],
  [
    'ver',
    'to see',
    'veo',
    'ves',
    've',
    'vemos',
    'veis',
    'ven',
    'viendo',
    '*visto',
  ],
  [
    'oír',
    'to hear',
    '*oigo',
    '*oyes',
    '*oye',
    'oímos',
    'oís',
    '*oyen',
    '*oyendo',
    '*oído',
  ],
  [
    'escuchar',
    'to listen',
    'escucho',
    'escuchas',
    'escucha',
    'escuchamos',
    'escucháis',
    'escuchan',
    'escuchando',
    'escuchado',
  ],
  [
    'mirar',
    'to watch',
    'miro',
    'miras',
    'mira',
    'miramos',
    'miráis',
    'miran',
    'mirando',
    'mirado',
  ],
  [
    'jugar',
    'to play',
    '*juego',
    '*juegas',
    '*juega',
    'jugamos',
    'jugáis',
    '*juegan',
    'jugando',
    'jugado',
  ],
  [
    'sacar',
    'to take out',
    'saco',
    'sacas',
    'saca',
    'sacamos',
    'sacáis',
    'sacan',
    'sacando',
    'sacado',
  ],

  [
    'sentir',
    'to feel',
    '*siento',
    '*sientes',
    '*siente',
    'sentimos',
    'sentís',
    '*sienten',
    '*sintiendo',
    'sentido',
  ],
  [
    'gustar',
    'to like',
    'gusto',
    'gustas',
    'gusta',
    'gustamos',
    'gustáis',
    'gustan',
    'gustando',
    'gustado',
  ],
  [
    'llevar',
    'to wear / to carry',
    'llevo',
    'llevas',
    'lleva',
    'llevamos',
    'lleváis',
    'llevan',
    'llevando',
    'llevado',
  ],
  [
    'comprar',
    'to buy',
    'compro',
    'compras',
    'compra',
    'compramos',
    'compráis',
    'compran',
    'comprando',
    'comprado',
  ],
  [
    'conocer',
    'to meet up',
    '*conozco',
    'conoces',
    'conoce',
    'conocemos',
    'conocéis',
    'conocen',
    'conociendo',
    'conocido',
  ],
  [
    'costar',
    'to cost',
    '*cuesto',
    '*cuestas',
    '*cuesta',
    'costamos',
    'costáis',
    '*cuestan',
    'costando',
    'costado',
  ],
  [
    'visitar',
    'to visit',
    'visito',
    'visitas',
    'visita',
    'visitamos',
    'visitáis',
    'visitan',
    'visitando',
    'visitado',
  ],
  [
    'oler',
    'to smell',
    '*huelo',
    '*hueles',
    '*huele',
    'olemos',
    'oléis',
    '*huelen',
    'oliendo',
    'olido',
  ],
  [
    'probar',
    'to taste',
    '*pruebo',
    '*pruebas',
    '*prueba',
    'probamos',
    'probáis',
    '*prueban',
    'probando',
    'probado',
  ],
  [
    'abrazar',
    'to hug',
    'abrazo',
    'abrazas',
    'abraza',
    'abrazamos',
    'abrazáis',
    'abrazan',
    'abrazando',
    'abrazado',
  ],
  [
    'besar',
    'to kiss',
    'beso',
    'besas',
    'besa',
    'besamos',
    'besáis',
    'besan',
    'besando',
    'besado',
  ],
  [
    'desayunar',
    'to have breakfast',
    'desayuno',
    'desayunas',
    'desayuna',
    'desayunamos',
    'desayunáis',
    'desayunan',
    'desayunando',
    'desayunado',
  ],
  [
    'cenar',
    'to have dinner',
    'ceno',
    'cenas',
    'cena',
    'cenamos',
    'cenáis',
    'cenan',
    'cenando',
    'cenado',
  ],
  [
    'despertar',
    'to wake up',
    '*despierto',
    '*despiertas',
    '*despierta',
    'despertamos',
    'despertáis',
    '*despiertan',
    'despertando',
    'despertado',
  ],
  [
    'cepillar',
    'to brush',
    'cepillo',
    'cepillas',
    'cepilla',
    'cepillamos',
    'cepilláis',
    'cepillan',
    'cepillando',
    'cepillado',
  ],
  [
    'disfrutar',
    'to enjoy',
    'disfruto',
    'disfrutas',
    'disfruta',
    'disfrutamos',
    'disfrutáis',
    'disfrutan',
    'disfrutando',
    'disfrutado',
  ],
  [
    'intentar',
    'to try',
    'intento',
    'intentas',
    'intenta',
    'intentamos',
    'intentáis',
    'intentan',
    'intentando',
    'intentado',
  ],
  [
    'desear',
    'to wish',
    'deseo',
    'deseas',
    'desea',
    'deseamos',
    'deseáis',
    'desean',
    'deseando',
    'deseado',
  ],

  [
    'esperar',
    'to wait / to hope',
    'espero',
    'esperas',
    'espera',
    'esperamos',
    'esperáis',
    'esperan',
    'esperando',
    'esperado',
  ],
  [
    'quedar',
    'to remain / stay / arrange',
    'quedo',
    'quedas',
    'queda',
    'quedamos',
    'quedáis',
    'quedan',
    'quedando',
    'quedado',
  ],
  [
    'llegar',
    'to arrive',
    'llego',
    'llegas',
    'llega',
    'llegamos',
    'llegáis',
    'llegan',
    'llegando',
    'llegado',
  ],
  [
    'bajar',
    'to go down / descend',
    'bajo',
    'bajas',
    'baja',
    'bajamos',
    'bajáis',
    'bajan',
    'bajando',
    'bajado',
  ],
  [
    'subir',
    'to go up / climb / upload',
    'subo',
    'subes',
    'sube',
    'subimos',
    'subís',
    'suben',
    'subiendo',
    'subido',
  ],
  [
    'girar',
    'to turn / spin',
    'giro',
    'giras',
    'gira',
    'giramos',
    'giráis',
    'giran',
    'girando',
    'girado',
  ],
  [
    'seguir',
    'to follow / continue',
    '*sigo',
    '*sigues',
    '*sigue',
    'seguimos',
    'seguís',
    '*siguen',
    '*siguiendo',
    'seguido',
  ],
  [
    'liderar',
    'to lead',
    'lidero',
    'lideras',
    'lidera',
    'lideramos',
    'lideráis',
    'lideran',
    'liderando',
    'liderado',
  ],
  [
    'mover',
    'to move',
    '*muevo',
    '*mueves',
    '*mueve',
    'movemos',
    'movéis',
    '*mueven',
    'moviendo',
    'movido',
  ],
  [
    'escalar',
    'to climb',
    'escalo',
    'escalas',
    'escala',
    'escalamos',
    'escaláis',
    'escalan',
    'escalando',
    'escalado',
  ],
  [
    'caer',
    'to fall',
    '*caigo',
    'caes',
    'cae',
    'caemos',
    'caéis',
    'caen',
    '*cayendo',
    '*caído',
  ],
  [
    'alcanzar',
    'to reach',
    'alcanzo',
    'alcanzas',
    'alcanza',
    'alcanzamos',
    'alcanzáis',
    'alcanzan',
    'alcanzando',
    'alcanzado',
  ],
  [
    'preguntar',
    'to ask',
    'pregunto',
    'preguntas',
    'pregunta',
    'preguntamos',
    'preguntáis',
    'preguntan',
    'preguntando',
    'preguntado',
  ],
  [
    'conversar',
    'to converse',
    'converso',
    'conversas',
    'conversa',
    'conversamos',
    'conversáis',
    'conversan',
    'conversando',
    'conversado',
  ],
  [
    'mostrar',
    'to show',
    '*muestro',
    '*muestras',
    '*muestra',
    'mostramos',
    'mostráis',
    '*muestran',
    'mostrando',
    'mostrado',
  ],
  [
    'informar',
    'to report',
    'informo',
    'informas',
    'informa',
    'informamos',
    'informáis',
    'informan',
    'informando',
    'informado',
  ],
  [
    'sugerir',
    'to suggest',
    '*sugiero',
    '*sugieres',
    '*sugiere',
    'sugerimos',
    'sugerís',
    '*sugieren',
    '*sugiriendo',
    'sugerido',
  ],

  [
    'encontrar',
    'to find',
    '*encuentro',
    '*encuentras',
    '*encuentra',
    'encontramos',
    'encontráis',
    '*encuentran',
    'encontrando',
    'encontrado',
  ],
  [
    'parecer',
    'to seem',
    '*parezco',
    'pareces',
    'parece',
    'parecemos',
    'parecéis',
    'parecen',
    'pareciendo',
    'parecido',
  ],
  [
    'creer',
    'to believe',
    'creo',
    'crees',
    'cree',
    'creemos',
    'creéis',
    'creen',
    '*creyendo',
    '*creído',
  ],
  [
    'considerar',
    'to consider',
    'considero',
    'consideras',
    'considera',
    'consideramos',
    'consideráis',
    'consideran',
    'considerando',
    'considerado',
  ],
  [
    'entender',
    'to understand',
    '*entiendo',
    '*entiendes',
    '*entiende',
    'entendemos',
    'entendéis',
    '*entienden',
    'entendiendo',
    'entendido',
  ],
  [
    'recordar',
    'to remember',
    '*recuerdo',
    '*recuerdas',
    '*recuerda',
    'recordamos',
    'recordáis',
    '*recuerdan',
    'recordando',
    'recordado',
  ],
  [
    'aparecer',
    'to appear',
    '*aparezco',
    'apareces',
    'aparece',
    'aparecemos',
    'aparecéis',
    'aparecen',
    'apareciendo',
    'aparecido',
  ],
  [
    'obtener',
    'to get',
    '*obtengo',
    '*obtienes',
    '*obtiene',
    'obtenemos',
    'obtenéis',
    '*obtienen',
    'obteniendo',
    'obtenido',
  ],
  [
    'mantener',
    'to keep',
    '*mantengo',
    '*mantienes',
    '*mantiene',
    'mantenemos',
    'mantenéis',
    '*mantienen',
    'manteniendo',
    'mantenido',
  ],
  [
    'sostener',
    'to hold',
    '*sostengo',
    '*sostienes',
    '*sostiene',
    'sostenemos',
    'sostenéis',
    '*sostienen',
    'sosteniendo',
    'sostenido',
  ],
  [
    'traer',
    'to bring',
    '*traigo',
    'traes',
    'trae',
    'traemos',
    'traéis',
    'traen',
    '*trayendo',
    '*traído',
  ],
  [
    'proveer',
    'to provide',
    'proveo',
    'provees',
    'provee',
    'proveemos',
    'proveéis',
    'proveen',
    '*proveyendo',
    '*proveído',
  ],
  [
    'ofrecer',
    'to offer',
    '*ofrezco',
    'ofreces',
    'ofrece',
    'ofrecemos',
    'ofrecéis',
    'ofrecen',
    'ofreciendo',
    'ofrecido',
  ],
  [
    'convertirse',
    'to become',
    '*me convierto',
    '*te conviertes',
    '*se convierte',
    'nos convertimos',
    'os convertís',
    '*se convierten',
    '*convirtiéndose',
    'convertido',
  ],
  [
    'empezar',
    'to begin',
    '*empiezo',
    '*empiezas',
    '*empieza',
    'empezamos',
    'empezáis',
    '*empiezan',
    'empezando',
    'empezado',
  ],
  [
    'cambiar',
    'to change',
    'cambio',
    'cambias',
    'cambia',
    'cambiamos',
    'cambiáis',
    'cambian',
    'cambiando',
    'cambiado',
  ],
  [
    'crecer',
    'to grow',
    '*crezco',
    'creces',
    'crece',
    'crecemos',
    'crecéis',
    'crecen',
    'creciendo',
    'crecido',
  ],
  [
    'construir',
    'to build',
    '*construyo',
    '*construyes',
    '*construye',
    'construimos',
    'construís',
    '*construyen',
    '*construyendo',
    'construido',
  ],

  [
    'levantar',
    'to raise',
    'levanto',
    'levantas',
    'levanta',
    'levantamos',
    'levantáis',
    'levantan',
    'levantando',
    'levantado',
  ],
  [
    'necesitar',
    'to need',
    'necesito',
    'necesitas',
    'necesita',
    'necesitamos',
    'necesitáis',
    'necesitan',
    'necesitando',
    'necesitado',
  ],
  [
    'ayudar',
    'to help',
    'ayudo',
    'ayudas',
    'ayuda',
    'ayudamos',
    'ayudáis',
    'ayudan',
    'ayudando',
    'ayudado',
  ],
  [
    'permitir',
    'to allow',
    'permito',
    'permites',
    'permite',
    'permitimos',
    'permitís',
    'permiten',
    'permitiendo',
    'permitido',
  ],
  [
    'requerir',
    'to require',
    '*requiero',
    '*requieres',
    '*requiere',
    'requerimos',
    'requerís',
    '*requieren',
    '*requiriendo',
    'requerido',
  ],
  [
    'decidir',
    'to decide',
    'decido',
    'decides',
    'decide',
    'decidimos',
    'decidís',
    'deciden',
    'decidiendo',
    'decidido',
  ],
  [
    'poner',
    'to put',
    '*pongo',
    'pones',
    'pone',
    'ponemos',
    'ponéis',
    'ponen',
    'poniendo',
    '*puesto',
  ],
  [
    'parar',
    'to stop',
    'paro',
    'paras',
    'para',
    'paramos',
    'paráis',
    'paran',
    'parando',
    'parado',
  ],
  [
    'cortar',
    'to cut',
    'corto',
    'cortas',
    'corta',
    'cortamos',
    'cortáis',
    'cortan',
    'cortando',
    'cortado',
  ],
  [
    'matar',
    'to kill',
    'mato',
    'matas',
    'mata',
    'matamos',
    'matáis',
    'matan',
    'matando',
    'matado',
  ],
  [
    'morir',
    'to die',
    '*muero',
    '*mueres',
    '*muere',
    'morimos',
    'morís',
    '*mueren',
    '*muriendo',
    '*muerto',
  ],
  [
    'enviar',
    'to send',
    '*envío',
    '*envías',
    '*envía',
    'enviamos',
    'enviáis',
    '*envían',
    'enviando',
    'enviado',
  ],
  [
    'recibir',
    'to receive',
    'recibo',
    'recibes',
    'recibe',
    'recibimos',
    'recibís',
    'reciben',
    'recibiendo',
    'recibido',
  ],
  [
    'aprender',
    'to learn',
    'aprendo',
    'aprendes',
    'aprende',
    'aprendemos',
    'aprendéis',
    'aprenden',
    'aprendiendo',
    'aprendido',
  ],
  [
    'enseñar',
    'to teach',
    'enseño',
    'enseñas',
    'enseña',
    'enseñamos',
    'enseñáis',
    'enseñan',
    'enseñando',
    'enseñado',
  ],
  [
    'significar',
    'to mean',
    'significo',
    'significas',
    'significa',
    'significamos',
    'significáis',
    'significan',
    'significando',
    'significado',
  ],
  [
    'amar',
    'to love',
    'amo',
    'amas',
    'ama',
    'amamos',
    'amáis',
    'aman',
    'amando',
    'amado',
  ],
  [
    'pagar',
    'to pay',
    'pago',
    'pagas',
    'paga',
    'pagamos',
    'pagáis',
    'pagan',
    'pagando',
    'pagado',
  ],

  [
    'incluir',
    'to include',
    '*incluyo',
    '*incluyes',
    '*incluye',
    'incluimos',
    'incluís',
    '*incluyen',
    '*incluyendo',
    'incluido',
  ],
  [
    'excluir',
    'to exclude',
    '*excluyo',
    '*excluyes',
    '*excluye',
    'excluimos',
    'excluís',
    '*excluyen',
    '*excluyendo',
    'excluido',
  ],
  [
    'continuar',
    'to continue',
    '*continúo',
    '*continúas',
    '*continúa',
    'continuamos',
    'continuáis',
    '*continúan',
    'continuando',
    'continuado',
  ],
  [
    'establecer',
    'to set',
    '*establezco',
    'estableces',
    'establece',
    'establecemos',
    'establecéis',
    'establecen',
    'estableciendo',
    'establecido',
  ],
  [
    'añadir',
    'to add',
    'añado',
    'añades',
    'añade',
    'añadimos',
    'añadís',
    'añaden',
    'añadiendo',
    'añadido',
  ],
  [
    'quitar',
    'to remove',
    'quito',
    'quitas',
    'quita',
    'quitamos',
    'quitáis',
    'quitan',
    'quitando',
    'quitado',
  ],
  [
    'gastar',
    'to spend',
    'gasto',
    'gastas',
    'gasta',
    'gastamos',
    'gastáis',
    'gastan',
    'gastando',
    'gastado',
  ],
  [
    'abrir',
    'to open',
    'abro',
    'abres',
    'abre',
    'abrimos',
    'abrís',
    'abren',
    'abriendo',
    '*abierto',
  ],
  [
    'cerrar',
    'to close',
    '*cierro',
    '*cierras',
    '*cierra',
    'cerramos',
    'cerráis',
    '*cierran',
    'cerrando',
    'cerrado',
  ],
  [
    'ganar',
    'to win',
    'gano',
    'ganas',
    'gana',
    'ganamos',
    'ganáis',
    'ganan',
    'ganando',
    'ganado',
  ],
  [
    'perder',
    'to lose',
    '*pierdo',
    '*pierdes',
    '*pierde',
    'perdemos',
    'perdéis',
    '*pierden',
    'perdiendo',
    'perdido',
  ],
  [
    'servir',
    'to serve',
    '*sirvo',
    '*sirves',
    '*sirve',
    'servimos',
    'servís',
    '*sirven',
    '*sirviendo',
    'servido',
  ],
  [
    'pasar',
    'to pass',
    'paso',
    'pasas',
    'pasa',
    'pasamos',
    'pasáis',
    'pasan',
    'pasando',
    'pasado',
  ],
  [
    'vender',
    'to sell',
    'vendo',
    'vendes',
    'vende',
    'vendemos',
    'vendéis',
    'venden',
    'vendiendo',
    'vendido',
  ],
  [
    'suceder',
    'to happen',
    'sucedo',
    'sucedes',
    'sucede',
    'sucedemos',
    'sucedéis',
    'suceden',
    'sucediendo',
    'sucedido',
  ],
  [
    'permanecer',
    'to remain',
    '*permanezco',
    'permaneces',
    'permanece',
    'permanecemos',
    'permanecéis',
    'permanecen',
    'permaneciendo',
    'permanecido',
  ],
  [
    'tirar',
    'to pull',
    'tiro',
    'tiras',
    'tira',
    'tiramos',
    'tiráis',
    'tiran',
    'tirando',
    'tirado',
  ],
  [
    'nacer',
    'to be born',
    '*nazco',
    'naces',
    'nace',
    'nacemos',
    'nacéis',
    'nacen',
    'naciendo',
    'nacido',
  ],
  [
    'pedir',
    'to order / ask for',
    '*pido',
    '*pides',
    '*pide',
    'pedimos',
    'pedís',
    '*piden',
    '*pidiendo',
    'pedido',
  ],
  [
    'almorzar',
    'to have lunch',
    '*almuerzo',
    '*almuerzas',
    '*almuerza',
    'almorzamos',
    'almorzáis',
    '*almuerzan',
    'almorzando',
    'almorzado',
  ],
  [
    'salir',
    'to leave / go out',
    '*salgo',
    'sales',
    'sale',
    'salimos',
    'salís',
    'salen',
    'saliendo',
    'salido',
  ],
  [
    'volver',
    'to return / come back',
    '*vuelvo',
    '*vuelves',
    '*vuelve',
    'volvemos',
    'volvéis',
    '*vuelven',
    'volviendo',
    '*vuelto',
  ],
  [
    'buscar',
    'to look for / search',
    'busco',
    'buscas',
    'busca',
    'buscamos',
    'buscáis',
    'buscan',
    'buscando',
    'buscado',
  ],
  [
    'estudiar',
    'to study',
    'estudio',
    'estudias',
    'estudia',
    'estudiamos',
    'estudiáis',
    'estudian',
    'estudiando',
    'estudiado',
  ],
  [
    'caminar',
    'to walk',
    'camino',
    'caminas',
    'camina',
    'caminamos',
    'camináis',
    'caminan',
    'caminando',
    'caminado',
  ],
  [
    'bailar',
    'to dance',
    'bailo',
    'bailas',
    'baila',
    'bailamos',
    'bailáis',
    'bailan',
    'bailando',
    'bailado',
  ],
  [
    'cantar',
    'to sing',
    'canto',
    'cantas',
    'canta',
    'cantamos',
    'cantáis',
    'cantan',
    'cantando',
    'cantado',
  ],
  [
    'preferir',
    'to prefer',
    '*prefiero',
    '*prefieres',
    '*prefiere',
    'preferimos',
    'preferís',
    '*prefieren',
    '*prefiriendo',
    'preferido',
  ],
  [
    'olvidar',
    'to forget',
    'olvido',
    'olvidas',
    'olvida',
    'olvidamos',
    'olvidáis',
    'olvidan',
    'olvidando',
    'olvidado',
  ],
  [
    'terminar',
    'to finish / end',
    'termino',
    'terminas',
    'termina',
    'terminamos',
    'termináis',
    'terminan',
    'terminando',
    'terminado',
  ],
  [
    'entrar',
    'to enter / go in',
    'entro',
    'entras',
    'entra',
    'entramos',
    'entráis',
    'entran',
    'entrando',
    'entrado',
  ],
  [
    'responder',
    'to answer / respond',
    'respondo',
    'respondes',
    'responde',
    'respondemos',
    'respondéis',
    'responden',
    'respondiendo',
    'respondido',
  ],
  [
    'tocar',
    'to touch / play (an instrument)',
    'toco',
    'tocas',
    'toca',
    'tocamos',
    'tocáis',
    'tocan',
    'tocando',
    'tocado',
  ],
  [
    'practicar',
    'to practice',
    'practico',
    'practicas',
    'practica',
    'practicamos',
    'practicáis',
    'practican',
    'practicando',
    'practicado',
  ],
  [
    'preparar',
    'to prepare',
    'preparo',
    'preparas',
    'prepara',
    'preparamos',
    'preparáis',
    'preparan',
    'preparando',
    'preparado',
  ],
  [
    'limpiar',
    'to clean',
    'limpio',
    'limpias',
    'limpia',
    'limpiamos',
    'limpiáis',
    'limpian',
    'limpiando',
    'limpiado',
  ],
  [
    'viajar',
    'to travel',
    'viajo',
    'viajas',
    'viaja',
    'viajamos',
    'viajáis',
    'viajan',
    'viajando',
    'viajado',
  ],
  [
    'compartir',
    'to share',
    'comparto',
    'compartes',
    'comparte',
    'compartimos',
    'compartís',
    'comparten',
    'compartiendo',
    'compartido',
  ],
  [
    'explicar',
    'to explain',
    'explico',
    'explicas',
    'explica',
    'explicamos',
    'explicáis',
    'explican',
    'explicando',
    'explicado',
  ],
  [
    'conseguir',
    'to get / achieve',
    '*consigo',
    '*consigues',
    '*consigue',
    'conseguimos',
    'conseguís',
    '*consiguen',
    '*consiguiendo',
    'conseguido',
  ],
  [
    'repetir',
    'to repeat',
    '*repito',
    '*repites',
    '*repite',
    'repetimos',
    'repetís',
    '*repiten',
    '*repitiendo',
    'repetido',
  ],
  [
    'descansar',
    'to rest',
    'descanso',
    'descansas',
    'descansa',
    'descansamos',
    'descansáis',
    'descansan',
    'descansando',
    'descansado',
  ],
  [
    'romper',
    'to break',
    'rompo',
    'rompes',
    'rompe',
    'rompemos',
    'rompéis',
    'rompen',
    'rompiendo',
    '*roto',
  ],
];

// Full conjugations for the four simple past/future tenses, keyed by
// infinitive. Each list has six forms, in this order:
//   [0] yo   [1] tú   [2] él / ella / usted   [3] nosotros
//   [4] vosotros   [5] ellos / ellas / ustedes
// A hyphen splits the stem from the ending (the "All" table shows it,
// the single-tense tables hide it), and a leading "*" marks an irregular
// form, which is highlighted in yellow. Reflexive verbs carry their me / te /
// se / nos / os / se. To add a verb, add its row to `verbs` above and an entry here.
//
// `imperativo` is different: two lists of five forms, [tú, él/ella/usted,
// nosotros, vosotros, ellos/ellas/ustedes], affirmative and negative. The
// negative forms are stored without the leading "no ". Verbs with no
// sensible imperative (haber, suceder, gustar, costar, parecer) have no
// `imperativo` entry and are left out of the Imperativo deck.
const DEFAULT_VERB_TENSES = {
  haber: {
    preterito: ['*hub-e', '*hub-iste', '*hub-o', '*hub-imos', '*hub-isteis', '*hub-ieron'],
    futuro: ['*habr-é', '*habr-ás', '*habr-á', '*habr-emos', '*habr-éis', '*habr-án'],
    imperfecto: ['hab-ía', 'hab-ías', 'hab-ía', 'hab-íamos', 'hab-íais', 'hab-ían'],
    condicional: ['*habr-ía', '*habr-ías', '*habr-ía', '*habr-íamos', '*habr-íais', '*habr-ían'],
  },
  ser: {
    preterito: ['*fu-i', '*fu-iste', '*fu-e', '*fu-imos', '*fu-isteis', '*fu-eron'],
    futuro: ['ser-é', 'ser-ás', 'ser-á', 'ser-emos', 'ser-éis', 'ser-án'],
    imperfecto: ['*er-a', '*er-as', '*er-a', '*ér-amos', '*er-ais', '*er-an'],
    condicional: ['ser-ía', 'ser-ías', 'ser-ía', 'ser-íamos', 'ser-íais', 'ser-ían'],
    imperativo: {
      afirmativo: ['*sé', '*se-a', '*se-amos', 'se-d', '*se-an'],
      negativo: ['*se-as', '*se-a', '*se-amos', '*se-áis', '*se-an'],
    },
  },
  estar: {
    preterito: ['*estuv-e', '*estuv-iste', '*estuv-o', '*estuv-imos', '*estuv-isteis', '*estuv-ieron'],
    futuro: ['estar-é', 'estar-ás', 'estar-á', 'estar-emos', 'estar-éis', 'estar-án'],
    imperfecto: ['est-aba', 'est-abas', 'est-aba', 'est-ábamos', 'est-abais', 'est-aban'],
    condicional: ['estar-ía', 'estar-ías', 'estar-ía', 'estar-íamos', 'estar-íais', 'estar-ían'],
    imperativo: {
      afirmativo: ['*est-á', 'est-é', 'est-emos', 'esta-d', 'est-én'],
      negativo: ['est-és', 'est-é', 'est-emos', 'est-éis', 'est-én'],
    },
  },
  ir: {
    preterito: ['*fu-i', '*fu-iste', '*fu-e', '*fu-imos', '*fu-isteis', '*fu-eron'],
    futuro: ['ir-é', 'ir-ás', 'ir-á', 'ir-emos', 'ir-éis', 'ir-án'],
    imperfecto: ['*ib-a', '*ib-as', '*ib-a', '*íb-amos', '*ib-ais', '*ib-an'],
    condicional: ['ir-ía', 'ir-ías', 'ir-ía', 'ir-íamos', 'ir-íais', 'ir-ían'],
    imperativo: {
      afirmativo: ['*ve', '*vay-a', '*vamos', 'i-d', '*vay-an'],
      negativo: ['*vay-as', '*vay-a', '*vay-amos', '*vay-áis', '*vay-an'],
    },
  },
  venir: {
    preterito: ['*vin-e', '*vin-iste', '*vin-o', '*vin-imos', '*vin-isteis', '*vin-ieron'],
    futuro: ['*vendr-é', '*vendr-ás', '*vendr-á', '*vendr-emos', '*vendr-éis', '*vendr-án'],
    imperfecto: ['ven-ía', 'ven-ías', 'ven-ía', 'ven-íamos', 'ven-íais', 'ven-ían'],
    condicional: ['*vendr-ía', '*vendr-ías', '*vendr-ía', '*vendr-íamos', '*vendr-íais', '*vendr-ían'],
    imperativo: {
      afirmativo: ['*ven', '*veng-a', '*veng-amos', 'veni-d', '*veng-an'],
      negativo: ['*veng-as', '*veng-a', '*veng-amos', '*veng-áis', '*veng-an'],
    },
  },
  dejar: {
    preterito: ['dej-é', 'dej-aste', 'dej-ó', 'dej-amos', 'dej-asteis', 'dej-aron'],
    futuro: ['dejar-é', 'dejar-ás', 'dejar-á', 'dejar-emos', 'dejar-éis', 'dejar-án'],
    imperfecto: ['dej-aba', 'dej-abas', 'dej-aba', 'dej-ábamos', 'dej-abais', 'dej-aban'],
    condicional: ['dejar-ía', 'dejar-ías', 'dejar-ía', 'dejar-íamos', 'dejar-íais', 'dejar-ían'],
    imperativo: {
      afirmativo: ['dej-a', 'dej-e', 'dej-emos', 'deja-d', 'dej-en'],
      negativo: ['dej-es', 'dej-e', 'dej-emos', 'dej-éis', 'dej-en'],
    },
  },
  tener: {
    preterito: ['*tuv-e', '*tuv-iste', '*tuv-o', '*tuv-imos', '*tuv-isteis', '*tuv-ieron'],
    futuro: ['*tendr-é', '*tendr-ás', '*tendr-á', '*tendr-emos', '*tendr-éis', '*tendr-án'],
    imperfecto: ['ten-ía', 'ten-ías', 'ten-ía', 'ten-íamos', 'ten-íais', 'ten-ían'],
    condicional: ['*tendr-ía', '*tendr-ías', '*tendr-ía', '*tendr-íamos', '*tendr-íais', '*tendr-ían'],
    imperativo: {
      afirmativo: ['*ten', '*teng-a', '*teng-amos', 'tene-d', '*teng-an'],
      negativo: ['*teng-as', '*teng-a', '*teng-amos', '*teng-áis', '*teng-an'],
    },
  },
  vivir: {
    preterito: ['viv-í', 'viv-iste', 'viv-ió', 'viv-imos', 'viv-isteis', 'viv-ieron'],
    futuro: ['vivir-é', 'vivir-ás', 'vivir-á', 'vivir-emos', 'vivir-éis', 'vivir-án'],
    imperfecto: ['viv-ía', 'viv-ías', 'viv-ía', 'viv-íamos', 'viv-íais', 'viv-ían'],
    condicional: ['vivir-ía', 'vivir-ías', 'vivir-ía', 'vivir-íamos', 'vivir-íais', 'vivir-ían'],
    imperativo: {
      afirmativo: ['viv-e', 'viv-a', 'viv-amos', 'vivi-d', 'viv-an'],
      negativo: ['viv-as', 'viv-a', 'viv-amos', 'viv-áis', 'viv-an'],
    },
  },
  beber: {
    preterito: ['beb-í', 'beb-iste', 'beb-ió', 'beb-imos', 'beb-isteis', 'beb-ieron'],
    futuro: ['beber-é', 'beber-ás', 'beber-á', 'beber-emos', 'beber-éis', 'beber-án'],
    imperfecto: ['beb-ía', 'beb-ías', 'beb-ía', 'beb-íamos', 'beb-íais', 'beb-ían'],
    condicional: ['beber-ía', 'beber-ías', 'beber-ía', 'beber-íamos', 'beber-íais', 'beber-ían'],
    imperativo: {
      afirmativo: ['beb-e', 'beb-a', 'beb-amos', 'bebe-d', 'beb-an'],
      negativo: ['beb-as', 'beb-a', 'beb-amos', 'beb-áis', 'beb-an'],
    },
  },
  comer: {
    preterito: ['com-í', 'com-iste', 'com-ió', 'com-imos', 'com-isteis', 'com-ieron'],
    futuro: ['comer-é', 'comer-ás', 'comer-á', 'comer-emos', 'comer-éis', 'comer-án'],
    imperfecto: ['com-ía', 'com-ías', 'com-ía', 'com-íamos', 'com-íais', 'com-ían'],
    condicional: ['comer-ía', 'comer-ías', 'comer-ía', 'comer-íamos', 'comer-íais', 'comer-ían'],
    imperativo: {
      afirmativo: ['com-e', 'com-a', 'com-amos', 'come-d', 'com-an'],
      negativo: ['com-as', 'com-a', 'com-amos', 'com-áis', 'com-an'],
    },
  },
  poder: {
    preterito: ['*pud-e', '*pud-iste', '*pud-o', '*pud-imos', '*pud-isteis', '*pud-ieron'],
    futuro: ['*podr-é', '*podr-ás', '*podr-á', '*podr-emos', '*podr-éis', '*podr-án'],
    imperfecto: ['pod-ía', 'pod-ías', 'pod-ía', 'pod-íamos', 'pod-íais', 'pod-ían'],
    condicional: ['*podr-ía', '*podr-ías', '*podr-ía', '*podr-íamos', '*podr-íais', '*podr-ían'],
    imperativo: {
      afirmativo: ['*pued-e', '*pued-a', 'pod-amos', 'pode-d', '*pued-an'],
      negativo: ['*pued-as', '*pued-a', 'pod-amos', 'pod-áis', '*pued-an'],
    },
  },
  llamar: {
    preterito: ['llam-é', 'llam-aste', 'llam-ó', 'llam-amos', 'llam-asteis', 'llam-aron'],
    futuro: ['llamar-é', 'llamar-ás', 'llamar-á', 'llamar-emos', 'llamar-éis', 'llamar-án'],
    imperfecto: ['llam-aba', 'llam-abas', 'llam-aba', 'llam-ábamos', 'llam-abais', 'llam-aban'],
    condicional: ['llamar-ía', 'llamar-ías', 'llamar-ía', 'llamar-íamos', 'llamar-íais', 'llamar-ían'],
    imperativo: {
      afirmativo: ['llam-a', 'llam-e', 'llam-emos', 'llama-d', 'llam-en'],
      negativo: ['llam-es', 'llam-e', 'llam-emos', 'llam-éis', 'llam-en'],
    },
  },
  hacer: {
    preterito: ['*hic-e', '*hic-iste', '*hiz-o', '*hic-imos', '*hic-isteis', '*hic-ieron'],
    futuro: ['*har-é', '*har-ás', '*har-á', '*har-emos', '*har-éis', '*har-án'],
    imperfecto: ['hac-ía', 'hac-ías', 'hac-ía', 'hac-íamos', 'hac-íais', 'hac-ían'],
    condicional: ['*har-ía', '*har-ías', '*har-ía', '*har-íamos', '*har-íais', '*har-ían'],
    imperativo: {
      afirmativo: ['*haz', '*hag-a', '*hag-amos', 'hace-d', '*hag-an'],
      negativo: ['*hag-as', '*hag-a', '*hag-amos', '*hag-áis', '*hag-an'],
    },
  },
  andar: {
    preterito: ['*anduv-e', '*anduv-iste', '*anduv-o', '*anduv-imos', '*anduv-isteis', '*anduv-ieron'],
    futuro: ['andar-é', 'andar-ás', 'andar-á', 'andar-emos', 'andar-éis', 'andar-án'],
    imperfecto: ['and-aba', 'and-abas', 'and-aba', 'and-ábamos', 'and-abais', 'and-aban'],
    condicional: ['andar-ía', 'andar-ías', 'andar-ía', 'andar-íamos', 'andar-íais', 'andar-ían'],
    imperativo: {
      afirmativo: ['and-a', 'and-e', 'and-emos', 'anda-d', 'and-en'],
      negativo: ['and-es', 'and-e', 'and-emos', 'and-éis', 'and-en'],
    },
  },
  correr: {
    preterito: ['corr-í', 'corr-iste', 'corr-ió', 'corr-imos', 'corr-isteis', 'corr-ieron'],
    futuro: ['correr-é', 'correr-ás', 'correr-á', 'correr-emos', 'correr-éis', 'correr-án'],
    imperfecto: ['corr-ía', 'corr-ías', 'corr-ía', 'corr-íamos', 'corr-íais', 'corr-ían'],
    condicional: ['correr-ía', 'correr-ías', 'correr-ía', 'correr-íamos', 'correr-íais', 'correr-ían'],
    imperativo: {
      afirmativo: ['corr-e', 'corr-a', 'corr-amos', 'corre-d', 'corr-an'],
      negativo: ['corr-as', 'corr-a', 'corr-amos', 'corr-áis', 'corr-an'],
    },
  },
  decir: {
    preterito: ['*dij-e', '*dij-iste', '*dij-o', '*dij-imos', '*dij-isteis', '*dij-eron'],
    futuro: ['*dir-é', '*dir-ás', '*dir-á', '*dir-emos', '*dir-éis', '*dir-án'],
    imperfecto: ['dec-ía', 'dec-ías', 'dec-ía', 'dec-íamos', 'dec-íais', 'dec-ían'],
    condicional: ['*dir-ía', '*dir-ías', '*dir-ía', '*dir-íamos', '*dir-íais', '*dir-ían'],
    imperativo: {
      afirmativo: ['*di', '*dig-a', '*dig-amos', 'deci-d', '*dig-an'],
      negativo: ['*dig-as', '*dig-a', '*dig-amos', '*dig-áis', '*dig-an'],
    },
  },
  saber: {
    preterito: ['*sup-e', '*sup-iste', '*sup-o', '*sup-imos', '*sup-isteis', '*sup-ieron'],
    futuro: ['*sabr-é', '*sabr-ás', '*sabr-á', '*sabr-emos', '*sabr-éis', '*sabr-án'],
    imperfecto: ['sab-ía', 'sab-ías', 'sab-ía', 'sab-íamos', 'sab-íais', 'sab-ían'],
    condicional: ['*sabr-ía', '*sabr-ías', '*sabr-ía', '*sabr-íamos', '*sabr-íais', '*sabr-ían'],
    imperativo: {
      afirmativo: ['sab-e', '*sep-a', '*sep-amos', 'sabe-d', '*sep-an'],
      negativo: ['*sep-as', '*sep-a', '*sep-amos', '*sep-áis', '*sep-an'],
    },
  },
  pensar: {
    preterito: ['pens-é', 'pens-aste', 'pens-ó', 'pens-amos', 'pens-asteis', 'pens-aron'],
    futuro: ['pensar-é', 'pensar-ás', 'pensar-á', 'pensar-emos', 'pensar-éis', 'pensar-án'],
    imperfecto: ['pens-aba', 'pens-abas', 'pens-aba', 'pens-ábamos', 'pens-abais', 'pens-aban'],
    condicional: ['pensar-ía', 'pensar-ías', 'pensar-ía', 'pensar-íamos', 'pensar-íais', 'pensar-ían'],
    imperativo: {
      afirmativo: ['*piens-a', '*piens-e', 'pens-emos', 'pensa-d', '*piens-en'],
      negativo: ['*piens-es', '*piens-e', 'pens-emos', 'pens-éis', '*piens-en'],
    },
  },
  dar: {
    preterito: ['*d-i', '*d-iste', '*d-io', '*d-imos', '*d-isteis', '*d-ieron'],
    futuro: ['dar-é', 'dar-ás', 'dar-á', 'dar-emos', 'dar-éis', 'dar-án'],
    imperfecto: ['d-aba', 'd-abas', 'd-aba', 'd-ábamos', 'd-abais', 'd-aban'],
    condicional: ['dar-ía', 'dar-ías', 'dar-ía', 'dar-íamos', 'dar-íais', 'dar-ían'],
    imperativo: {
      afirmativo: ['d-a', 'd-é', 'd-emos', 'da-d', 'd-en'],
      negativo: ['d-es', 'd-é', 'd-emos', 'd-eis', 'd-en'],
    },
  },
  tomar: {
    preterito: ['tom-é', 'tom-aste', 'tom-ó', 'tom-amos', 'tom-asteis', 'tom-aron'],
    futuro: ['tomar-é', 'tomar-ás', 'tomar-á', 'tomar-emos', 'tomar-éis', 'tomar-án'],
    imperfecto: ['tom-aba', 'tom-abas', 'tom-aba', 'tom-ábamos', 'tom-abais', 'tom-aban'],
    condicional: ['tomar-ía', 'tomar-ías', 'tomar-ía', 'tomar-íamos', 'tomar-íais', 'tomar-ían'],
    imperativo: {
      afirmativo: ['tom-a', 'tom-e', 'tom-emos', 'toma-d', 'tom-en'],
      negativo: ['tom-es', 'tom-e', 'tom-emos', 'tom-éis', 'tom-en'],
    },
  },
  querer: {
    preterito: ['*quis-e', '*quis-iste', '*quis-o', '*quis-imos', '*quis-isteis', '*quis-ieron'],
    futuro: ['*querr-é', '*querr-ás', '*querr-á', '*querr-emos', '*querr-éis', '*querr-án'],
    imperfecto: ['quer-ía', 'quer-ías', 'quer-ía', 'quer-íamos', 'quer-íais', 'quer-ían'],
    condicional: ['*querr-ía', '*querr-ías', '*querr-ía', '*querr-íamos', '*querr-íais', '*querr-ían'],
    imperativo: {
      afirmativo: ['*quier-e', '*quier-a', 'quer-amos', 'quere-d', '*quier-an'],
      negativo: ['*quier-as', '*quier-a', 'quer-amos', 'quer-áis', '*quier-an'],
    },
  },
  usar: {
    preterito: ['us-é', 'us-aste', 'us-ó', 'us-amos', 'us-asteis', 'us-aron'],
    futuro: ['usar-é', 'usar-ás', 'usar-á', 'usar-emos', 'usar-éis', 'usar-án'],
    imperfecto: ['us-aba', 'us-abas', 'us-aba', 'us-ábamos', 'us-abais', 'us-aban'],
    condicional: ['usar-ía', 'usar-ías', 'usar-ía', 'usar-íamos', 'usar-íais', 'usar-ían'],
    imperativo: {
      afirmativo: ['us-a', 'us-e', 'us-emos', 'usa-d', 'us-en'],
      negativo: ['us-es', 'us-e', 'us-emos', 'us-éis', 'us-en'],
    },
  },
  nadar: {
    preterito: ['nad-é', 'nad-aste', 'nad-ó', 'nad-amos', 'nad-asteis', 'nad-aron'],
    futuro: ['nadar-é', 'nadar-ás', 'nadar-á', 'nadar-emos', 'nadar-éis', 'nadar-án'],
    imperfecto: ['nad-aba', 'nad-abas', 'nad-aba', 'nad-ábamos', 'nad-abais', 'nad-aban'],
    condicional: ['nadar-ía', 'nadar-ías', 'nadar-ía', 'nadar-íamos', 'nadar-íais', 'nadar-ían'],
    imperativo: {
      afirmativo: ['nad-a', 'nad-e', 'nad-emos', 'nada-d', 'nad-en'],
      negativo: ['nad-es', 'nad-e', 'nad-emos', 'nad-éis', 'nad-en'],
    },
  },
  leer: {
    preterito: ['le-í', 'le-íste', '*le-yó', 'le-ímos', 'le-ísteis', '*le-yeron'],
    futuro: ['leer-é', 'leer-ás', 'leer-á', 'leer-emos', 'leer-éis', 'leer-án'],
    imperfecto: ['le-ía', 'le-ías', 'le-ía', 'le-íamos', 'le-íais', 'le-ían'],
    condicional: ['leer-ía', 'leer-ías', 'leer-ía', 'leer-íamos', 'leer-íais', 'leer-ían'],
    imperativo: {
      afirmativo: ['le-e', 'le-a', 'le-amos', 'lee-d', 'le-an'],
      negativo: ['le-as', 'le-a', 'le-amos', 'le-áis', 'le-an'],
    },
  },
  escribir: {
    preterito: ['escrib-í', 'escrib-iste', 'escrib-ió', 'escrib-imos', 'escrib-isteis', 'escrib-ieron'],
    futuro: ['escribir-é', 'escribir-ás', 'escribir-á', 'escribir-emos', 'escribir-éis', 'escribir-án'],
    imperfecto: ['escrib-ía', 'escrib-ías', 'escrib-ía', 'escrib-íamos', 'escrib-íais', 'escrib-ían'],
    condicional: ['escribir-ía', 'escribir-ías', 'escribir-ía', 'escribir-íamos', 'escribir-íais', 'escribir-ían'],
    imperativo: {
      afirmativo: ['escrib-e', 'escrib-a', 'escrib-amos', 'escribi-d', 'escrib-an'],
      negativo: ['escrib-as', 'escrib-a', 'escrib-amos', 'escrib-áis', 'escrib-an'],
    },
  },
  trabajar: {
    preterito: ['trabaj-é', 'trabaj-aste', 'trabaj-ó', 'trabaj-amos', 'trabaj-asteis', 'trabaj-aron'],
    futuro: ['trabajar-é', 'trabajar-ás', 'trabajar-á', 'trabajar-emos', 'trabajar-éis', 'trabajar-án'],
    imperfecto: ['trabaj-aba', 'trabaj-abas', 'trabaj-aba', 'trabaj-ábamos', 'trabaj-abais', 'trabaj-aban'],
    condicional: ['trabajar-ía', 'trabajar-ías', 'trabajar-ía', 'trabajar-íamos', 'trabajar-íais', 'trabajar-ían'],
    imperativo: {
      afirmativo: ['trabaj-a', 'trabaj-e', 'trabaj-emos', 'trabaja-d', 'trabaj-en'],
      negativo: ['trabaj-es', 'trabaj-e', 'trabaj-emos', 'trabaj-éis', 'trabaj-en'],
    },
  },
  conducir: {
    preterito: ['*conduj-e', '*conduj-iste', '*conduj-o', '*conduj-imos', '*conduj-isteis', '*conduj-eron'],
    futuro: ['conducir-é', 'conducir-ás', 'conducir-á', 'conducir-emos', 'conducir-éis', 'conducir-án'],
    imperfecto: ['conduc-ía', 'conduc-ías', 'conduc-ía', 'conduc-íamos', 'conduc-íais', 'conduc-ían'],
    condicional: ['conducir-ía', 'conducir-ías', 'conducir-ía', 'conducir-íamos', 'conducir-íais', 'conducir-ían'],
    imperativo: {
      afirmativo: ['conduc-e', '*conduzc-a', '*conduzc-amos', 'conduci-d', '*conduzc-an'],
      negativo: ['*conduzc-as', '*conduzc-a', '*conduzc-amos', '*conduzc-áis', '*conduzc-an'],
    },
  },
  cocinar: {
    preterito: ['cocin-é', 'cocin-aste', 'cocin-ó', 'cocin-amos', 'cocin-asteis', 'cocin-aron'],
    futuro: ['cocinar-é', 'cocinar-ás', 'cocinar-á', 'cocinar-emos', 'cocinar-éis', 'cocinar-án'],
    imperfecto: ['cocin-aba', 'cocin-abas', 'cocin-aba', 'cocin-ábamos', 'cocin-abais', 'cocin-aban'],
    condicional: ['cocinar-ía', 'cocinar-ías', 'cocinar-ía', 'cocinar-íamos', 'cocinar-íais', 'cocinar-ían'],
    imperativo: {
      afirmativo: ['cocin-a', 'cocin-e', 'cocin-emos', 'cocina-d', 'cocin-en'],
      negativo: ['cocin-es', 'cocin-e', 'cocin-emos', 'cocin-éis', 'cocin-en'],
    },
  },
  dormir: {
    preterito: ['dorm-í', 'dorm-iste', '*durm-ió', 'dorm-imos', 'dorm-isteis', '*durm-ieron'],
    futuro: ['dormir-é', 'dormir-ás', 'dormir-á', 'dormir-emos', 'dormir-éis', 'dormir-án'],
    imperfecto: ['dorm-ía', 'dorm-ías', 'dorm-ía', 'dorm-íamos', 'dorm-íais', 'dorm-ían'],
    condicional: ['dormir-ía', 'dormir-ías', 'dormir-ía', 'dormir-íamos', 'dormir-íais', 'dormir-ían'],
    imperativo: {
      afirmativo: ['*duerm-e', '*duerm-a', '*durm-amos', 'dormi-d', '*duerm-an'],
      negativo: ['*duerm-as', '*duerm-a', '*durm-amos', '*durm-áis', '*duerm-an'],
    },
  },
  hablar: {
    preterito: ['habl-é', 'habl-aste', 'habl-ó', 'habl-amos', 'habl-asteis', 'habl-aron'],
    futuro: ['hablar-é', 'hablar-ás', 'hablar-á', 'hablar-emos', 'hablar-éis', 'hablar-án'],
    imperfecto: ['habl-aba', 'habl-abas', 'habl-aba', 'habl-ábamos', 'habl-abais', 'habl-aban'],
    condicional: ['hablar-ía', 'hablar-ías', 'hablar-ía', 'hablar-íamos', 'hablar-íais', 'hablar-ían'],
    imperativo: {
      afirmativo: ['habl-a', 'habl-e', 'habl-emos', 'habla-d', 'habl-en'],
      negativo: ['habl-es', 'habl-e', 'habl-emos', 'habl-éis', 'habl-en'],
    },
  },
  ver: {
    preterito: ['*v-i', 'v-iste', 'v-io', 'v-imos', 'v-isteis', 'v-ieron'],
    futuro: ['ver-é', 'ver-ás', 'ver-á', 'ver-emos', 'ver-éis', 'ver-án'],
    imperfecto: ['*ve-ía', '*ve-ías', '*ve-ía', '*ve-íamos', '*ve-íais', '*ve-ían'],
    condicional: ['ver-ía', 'ver-ías', 'ver-ía', 'ver-íamos', 'ver-íais', 'ver-ían'],
    imperativo: {
      afirmativo: ['v-e', '*ve-a', '*ve-amos', 've-d', '*ve-an'],
      negativo: ['*ve-as', '*ve-a', '*ve-amos', '*ve-áis', '*ve-an'],
    },
  },
  'oír': {
    preterito: ['o-í', 'o-íste', '*o-yó', 'o-ímos', 'o-ísteis', '*o-yeron'],
    futuro: ['oir-é', 'oir-ás', 'oir-á', 'oir-emos', 'oir-éis', 'oir-án'],
    imperfecto: ['o-ía', 'o-ías', 'o-ía', 'o-íamos', 'o-íais', 'o-ían'],
    condicional: ['oir-ía', 'oir-ías', 'oir-ía', 'oir-íamos', 'oir-íais', 'oir-ían'],
    imperativo: {
      afirmativo: ['*oy-e', '*oig-a', '*oig-amos', 'oí-d', '*oig-an'],
      negativo: ['*oig-as', '*oig-a', '*oig-amos', '*oig-áis', '*oig-an'],
    },
  },
  escuchar: {
    preterito: ['escuch-é', 'escuch-aste', 'escuch-ó', 'escuch-amos', 'escuch-asteis', 'escuch-aron'],
    futuro: ['escuchar-é', 'escuchar-ás', 'escuchar-á', 'escuchar-emos', 'escuchar-éis', 'escuchar-án'],
    imperfecto: ['escuch-aba', 'escuch-abas', 'escuch-aba', 'escuch-ábamos', 'escuch-abais', 'escuch-aban'],
    condicional: ['escuchar-ía', 'escuchar-ías', 'escuchar-ía', 'escuchar-íamos', 'escuchar-íais', 'escuchar-ían'],
    imperativo: {
      afirmativo: ['escuch-a', 'escuch-e', 'escuch-emos', 'escucha-d', 'escuch-en'],
      negativo: ['escuch-es', 'escuch-e', 'escuch-emos', 'escuch-éis', 'escuch-en'],
    },
  },
  mirar: {
    preterito: ['mir-é', 'mir-aste', 'mir-ó', 'mir-amos', 'mir-asteis', 'mir-aron'],
    futuro: ['mirar-é', 'mirar-ás', 'mirar-á', 'mirar-emos', 'mirar-éis', 'mirar-án'],
    imperfecto: ['mir-aba', 'mir-abas', 'mir-aba', 'mir-ábamos', 'mir-abais', 'mir-aban'],
    condicional: ['mirar-ía', 'mirar-ías', 'mirar-ía', 'mirar-íamos', 'mirar-íais', 'mirar-ían'],
    imperativo: {
      afirmativo: ['mir-a', 'mir-e', 'mir-emos', 'mira-d', 'mir-en'],
      negativo: ['mir-es', 'mir-e', 'mir-emos', 'mir-éis', 'mir-en'],
    },
  },
  jugar: {
    preterito: ['*jugu-é', 'jug-aste', 'jug-ó', 'jug-amos', 'jug-asteis', 'jug-aron'],
    futuro: ['jugar-é', 'jugar-ás', 'jugar-á', 'jugar-emos', 'jugar-éis', 'jugar-án'],
    imperfecto: ['jug-aba', 'jug-abas', 'jug-aba', 'jug-ábamos', 'jug-abais', 'jug-aban'],
    condicional: ['jugar-ía', 'jugar-ías', 'jugar-ía', 'jugar-íamos', 'jugar-íais', 'jugar-ían'],
    imperativo: {
      afirmativo: ['*jueg-a', '*juegu-e', '*jugu-emos', 'juga-d', '*juegu-en'],
      negativo: ['*juegu-es', '*juegu-e', '*jugu-emos', '*jugu-éis', '*juegu-en'],
    },
  },
  sacar: {
    preterito: ['*saqu-é', 'sac-aste', 'sac-ó', 'sac-amos', 'sac-asteis', 'sac-aron'],
    futuro: ['sacar-é', 'sacar-ás', 'sacar-á', 'sacar-emos', 'sacar-éis', 'sacar-án'],
    imperfecto: ['sac-aba', 'sac-abas', 'sac-aba', 'sac-ábamos', 'sac-abais', 'sac-aban'],
    condicional: ['sacar-ía', 'sacar-ías', 'sacar-ía', 'sacar-íamos', 'sacar-íais', 'sacar-ían'],
    imperativo: {
      afirmativo: ['sac-a', '*saqu-e', '*saqu-emos', 'saca-d', '*saqu-en'],
      negativo: ['*saqu-es', '*saqu-e', '*saqu-emos', '*saqu-éis', '*saqu-en'],
    },
  },
  sentir: {
    preterito: ['sent-í', 'sent-iste', '*sint-ió', 'sent-imos', 'sent-isteis', '*sint-ieron'],
    futuro: ['sentir-é', 'sentir-ás', 'sentir-á', 'sentir-emos', 'sentir-éis', 'sentir-án'],
    imperfecto: ['sent-ía', 'sent-ías', 'sent-ía', 'sent-íamos', 'sent-íais', 'sent-ían'],
    condicional: ['sentir-ía', 'sentir-ías', 'sentir-ía', 'sentir-íamos', 'sentir-íais', 'sentir-ían'],
    imperativo: {
      afirmativo: ['*sient-e', '*sient-a', '*sint-amos', 'senti-d', '*sient-an'],
      negativo: ['*sient-as', '*sient-a', '*sint-amos', '*sint-áis', '*sient-an'],
    },
  },
  gustar: {
    preterito: ['gust-é', 'gust-aste', 'gust-ó', 'gust-amos', 'gust-asteis', 'gust-aron'],
    futuro: ['gustar-é', 'gustar-ás', 'gustar-á', 'gustar-emos', 'gustar-éis', 'gustar-án'],
    imperfecto: ['gust-aba', 'gust-abas', 'gust-aba', 'gust-ábamos', 'gust-abais', 'gust-aban'],
    condicional: ['gustar-ía', 'gustar-ías', 'gustar-ía', 'gustar-íamos', 'gustar-íais', 'gustar-ían'],
  },
  llevar: {
    preterito: ['llev-é', 'llev-aste', 'llev-ó', 'llev-amos', 'llev-asteis', 'llev-aron'],
    futuro: ['llevar-é', 'llevar-ás', 'llevar-á', 'llevar-emos', 'llevar-éis', 'llevar-án'],
    imperfecto: ['llev-aba', 'llev-abas', 'llev-aba', 'llev-ábamos', 'llev-abais', 'llev-aban'],
    condicional: ['llevar-ía', 'llevar-ías', 'llevar-ía', 'llevar-íamos', 'llevar-íais', 'llevar-ían'],
    imperativo: {
      afirmativo: ['llev-a', 'llev-e', 'llev-emos', 'lleva-d', 'llev-en'],
      negativo: ['llev-es', 'llev-e', 'llev-emos', 'llev-éis', 'llev-en'],
    },
  },
  comprar: {
    preterito: ['compr-é', 'compr-aste', 'compr-ó', 'compr-amos', 'compr-asteis', 'compr-aron'],
    futuro: ['comprar-é', 'comprar-ás', 'comprar-á', 'comprar-emos', 'comprar-éis', 'comprar-án'],
    imperfecto: ['compr-aba', 'compr-abas', 'compr-aba', 'compr-ábamos', 'compr-abais', 'compr-aban'],
    condicional: ['comprar-ía', 'comprar-ías', 'comprar-ía', 'comprar-íamos', 'comprar-íais', 'comprar-ían'],
    imperativo: {
      afirmativo: ['compr-a', 'compr-e', 'compr-emos', 'compra-d', 'compr-en'],
      negativo: ['compr-es', 'compr-e', 'compr-emos', 'compr-éis', 'compr-en'],
    },
  },
  conocer: {
    preterito: ['conoc-í', 'conoc-iste', 'conoc-ió', 'conoc-imos', 'conoc-isteis', 'conoc-ieron'],
    futuro: ['conocer-é', 'conocer-ás', 'conocer-á', 'conocer-emos', 'conocer-éis', 'conocer-án'],
    imperfecto: ['conoc-ía', 'conoc-ías', 'conoc-ía', 'conoc-íamos', 'conoc-íais', 'conoc-ían'],
    condicional: ['conocer-ía', 'conocer-ías', 'conocer-ía', 'conocer-íamos', 'conocer-íais', 'conocer-ían'],
    imperativo: {
      afirmativo: ['conoc-e', '*conozc-a', '*conozc-amos', 'conoce-d', '*conozc-an'],
      negativo: ['*conozc-as', '*conozc-a', '*conozc-amos', '*conozc-áis', '*conozc-an'],
    },
  },
  costar: {
    preterito: ['cost-é', 'cost-aste', 'cost-ó', 'cost-amos', 'cost-asteis', 'cost-aron'],
    futuro: ['costar-é', 'costar-ás', 'costar-á', 'costar-emos', 'costar-éis', 'costar-án'],
    imperfecto: ['cost-aba', 'cost-abas', 'cost-aba', 'cost-ábamos', 'cost-abais', 'cost-aban'],
    condicional: ['costar-ía', 'costar-ías', 'costar-ía', 'costar-íamos', 'costar-íais', 'costar-ían'],
  },
  visitar: {
    preterito: ['visit-é', 'visit-aste', 'visit-ó', 'visit-amos', 'visit-asteis', 'visit-aron'],
    futuro: ['visitar-é', 'visitar-ás', 'visitar-á', 'visitar-emos', 'visitar-éis', 'visitar-án'],
    imperfecto: ['visit-aba', 'visit-abas', 'visit-aba', 'visit-ábamos', 'visit-abais', 'visit-aban'],
    condicional: ['visitar-ía', 'visitar-ías', 'visitar-ía', 'visitar-íamos', 'visitar-íais', 'visitar-ían'],
    imperativo: {
      afirmativo: ['visit-a', 'visit-e', 'visit-emos', 'visita-d', 'visit-en'],
      negativo: ['visit-es', 'visit-e', 'visit-emos', 'visit-éis', 'visit-en'],
    },
  },
  oler: {
    preterito: ['ol-í', 'ol-iste', 'ol-ió', 'ol-imos', 'ol-isteis', 'ol-ieron'],
    futuro: ['oler-é', 'oler-ás', 'oler-á', 'oler-emos', 'oler-éis', 'oler-án'],
    imperfecto: ['ol-ía', 'ol-ías', 'ol-ía', 'ol-íamos', 'ol-íais', 'ol-ían'],
    condicional: ['oler-ía', 'oler-ías', 'oler-ía', 'oler-íamos', 'oler-íais', 'oler-ían'],
    imperativo: {
      afirmativo: ['*huel-e', '*huel-a', 'ol-amos', 'ole-d', '*huel-an'],
      negativo: ['*huel-as', '*huel-a', 'ol-amos', 'ol-áis', '*huel-an'],
    },
  },
  probar: {
    preterito: ['prob-é', 'prob-aste', 'prob-ó', 'prob-amos', 'prob-asteis', 'prob-aron'],
    futuro: ['probar-é', 'probar-ás', 'probar-á', 'probar-emos', 'probar-éis', 'probar-án'],
    imperfecto: ['prob-aba', 'prob-abas', 'prob-aba', 'prob-ábamos', 'prob-abais', 'prob-aban'],
    condicional: ['probar-ía', 'probar-ías', 'probar-ía', 'probar-íamos', 'probar-íais', 'probar-ían'],
    imperativo: {
      afirmativo: ['*prueb-a', '*prueb-e', 'prob-emos', 'proba-d', '*prueb-en'],
      negativo: ['*prueb-es', '*prueb-e', 'prob-emos', 'prob-éis', '*prueb-en'],
    },
  },
  abrazar: {
    preterito: ['*abrac-é', 'abraz-aste', 'abraz-ó', 'abraz-amos', 'abraz-asteis', 'abraz-aron'],
    futuro: ['abrazar-é', 'abrazar-ás', 'abrazar-á', 'abrazar-emos', 'abrazar-éis', 'abrazar-án'],
    imperfecto: ['abraz-aba', 'abraz-abas', 'abraz-aba', 'abraz-ábamos', 'abraz-abais', 'abraz-aban'],
    condicional: ['abrazar-ía', 'abrazar-ías', 'abrazar-ía', 'abrazar-íamos', 'abrazar-íais', 'abrazar-ían'],
    imperativo: {
      afirmativo: ['abraz-a', '*abrac-e', '*abrac-emos', 'abraza-d', '*abrac-en'],
      negativo: ['*abrac-es', '*abrac-e', '*abrac-emos', '*abrac-éis', '*abrac-en'],
    },
  },
  besar: {
    preterito: ['bes-é', 'bes-aste', 'bes-ó', 'bes-amos', 'bes-asteis', 'bes-aron'],
    futuro: ['besar-é', 'besar-ás', 'besar-á', 'besar-emos', 'besar-éis', 'besar-án'],
    imperfecto: ['bes-aba', 'bes-abas', 'bes-aba', 'bes-ábamos', 'bes-abais', 'bes-aban'],
    condicional: ['besar-ía', 'besar-ías', 'besar-ía', 'besar-íamos', 'besar-íais', 'besar-ían'],
    imperativo: {
      afirmativo: ['bes-a', 'bes-e', 'bes-emos', 'besa-d', 'bes-en'],
      negativo: ['bes-es', 'bes-e', 'bes-emos', 'bes-éis', 'bes-en'],
    },
  },
  desayunar: {
    preterito: ['desayun-é', 'desayun-aste', 'desayun-ó', 'desayun-amos', 'desayun-asteis', 'desayun-aron'],
    futuro: ['desayunar-é', 'desayunar-ás', 'desayunar-á', 'desayunar-emos', 'desayunar-éis', 'desayunar-án'],
    imperfecto: ['desayun-aba', 'desayun-abas', 'desayun-aba', 'desayun-ábamos', 'desayun-abais', 'desayun-aban'],
    condicional: ['desayunar-ía', 'desayunar-ías', 'desayunar-ía', 'desayunar-íamos', 'desayunar-íais', 'desayunar-ían'],
    imperativo: {
      afirmativo: ['desayun-a', 'desayun-e', 'desayun-emos', 'desayuna-d', 'desayun-en'],
      negativo: ['desayun-es', 'desayun-e', 'desayun-emos', 'desayun-éis', 'desayun-en'],
    },
  },
  cenar: {
    preterito: ['cen-é', 'cen-aste', 'cen-ó', 'cen-amos', 'cen-asteis', 'cen-aron'],
    futuro: ['cenar-é', 'cenar-ás', 'cenar-á', 'cenar-emos', 'cenar-éis', 'cenar-án'],
    imperfecto: ['cen-aba', 'cen-abas', 'cen-aba', 'cen-ábamos', 'cen-abais', 'cen-aban'],
    condicional: ['cenar-ía', 'cenar-ías', 'cenar-ía', 'cenar-íamos', 'cenar-íais', 'cenar-ían'],
    imperativo: {
      afirmativo: ['cen-a', 'cen-e', 'cen-emos', 'cena-d', 'cen-en'],
      negativo: ['cen-es', 'cen-e', 'cen-emos', 'cen-éis', 'cen-en'],
    },
  },
  despertar: {
    preterito: ['despert-é', 'despert-aste', 'despert-ó', 'despert-amos', 'despert-asteis', 'despert-aron'],
    futuro: ['despertar-é', 'despertar-ás', 'despertar-á', 'despertar-emos', 'despertar-éis', 'despertar-án'],
    imperfecto: ['despert-aba', 'despert-abas', 'despert-aba', 'despert-ábamos', 'despert-abais', 'despert-aban'],
    condicional: ['despertar-ía', 'despertar-ías', 'despertar-ía', 'despertar-íamos', 'despertar-íais', 'despertar-ían'],
    imperativo: {
      afirmativo: ['*despiert-a', '*despiert-e', 'despert-emos', 'desperta-d', '*despiert-en'],
      negativo: ['*despiert-es', '*despiert-e', 'despert-emos', 'despert-éis', '*despiert-en'],
    },
  },
  cepillar: {
    preterito: ['cepill-é', 'cepill-aste', 'cepill-ó', 'cepill-amos', 'cepill-asteis', 'cepill-aron'],
    futuro: ['cepillar-é', 'cepillar-ás', 'cepillar-á', 'cepillar-emos', 'cepillar-éis', 'cepillar-án'],
    imperfecto: ['cepill-aba', 'cepill-abas', 'cepill-aba', 'cepill-ábamos', 'cepill-abais', 'cepill-aban'],
    condicional: ['cepillar-ía', 'cepillar-ías', 'cepillar-ía', 'cepillar-íamos', 'cepillar-íais', 'cepillar-ían'],
    imperativo: {
      afirmativo: ['cepill-a', 'cepill-e', 'cepill-emos', 'cepilla-d', 'cepill-en'],
      negativo: ['cepill-es', 'cepill-e', 'cepill-emos', 'cepill-éis', 'cepill-en'],
    },
  },
  disfrutar: {
    preterito: ['disfrut-é', 'disfrut-aste', 'disfrut-ó', 'disfrut-amos', 'disfrut-asteis', 'disfrut-aron'],
    futuro: ['disfrutar-é', 'disfrutar-ás', 'disfrutar-á', 'disfrutar-emos', 'disfrutar-éis', 'disfrutar-án'],
    imperfecto: ['disfrut-aba', 'disfrut-abas', 'disfrut-aba', 'disfrut-ábamos', 'disfrut-abais', 'disfrut-aban'],
    condicional: ['disfrutar-ía', 'disfrutar-ías', 'disfrutar-ía', 'disfrutar-íamos', 'disfrutar-íais', 'disfrutar-ían'],
    imperativo: {
      afirmativo: ['disfrut-a', 'disfrut-e', 'disfrut-emos', 'disfruta-d', 'disfrut-en'],
      negativo: ['disfrut-es', 'disfrut-e', 'disfrut-emos', 'disfrut-éis', 'disfrut-en'],
    },
  },
  intentar: {
    preterito: ['intent-é', 'intent-aste', 'intent-ó', 'intent-amos', 'intent-asteis', 'intent-aron'],
    futuro: ['intentar-é', 'intentar-ás', 'intentar-á', 'intentar-emos', 'intentar-éis', 'intentar-án'],
    imperfecto: ['intent-aba', 'intent-abas', 'intent-aba', 'intent-ábamos', 'intent-abais', 'intent-aban'],
    condicional: ['intentar-ía', 'intentar-ías', 'intentar-ía', 'intentar-íamos', 'intentar-íais', 'intentar-ían'],
    imperativo: {
      afirmativo: ['intent-a', 'intent-e', 'intent-emos', 'intenta-d', 'intent-en'],
      negativo: ['intent-es', 'intent-e', 'intent-emos', 'intent-éis', 'intent-en'],
    },
  },
  desear: {
    preterito: ['dese-é', 'dese-aste', 'dese-ó', 'dese-amos', 'dese-asteis', 'dese-aron'],
    futuro: ['desear-é', 'desear-ás', 'desear-á', 'desear-emos', 'desear-éis', 'desear-án'],
    imperfecto: ['dese-aba', 'dese-abas', 'dese-aba', 'dese-ábamos', 'dese-abais', 'dese-aban'],
    condicional: ['desear-ía', 'desear-ías', 'desear-ía', 'desear-íamos', 'desear-íais', 'desear-ían'],
    imperativo: {
      afirmativo: ['dese-a', 'dese-e', 'dese-emos', 'desea-d', 'dese-en'],
      negativo: ['dese-es', 'dese-e', 'dese-emos', 'dese-éis', 'dese-en'],
    },
  },
  esperar: {
    preterito: ['esper-é', 'esper-aste', 'esper-ó', 'esper-amos', 'esper-asteis', 'esper-aron'],
    futuro: ['esperar-é', 'esperar-ás', 'esperar-á', 'esperar-emos', 'esperar-éis', 'esperar-án'],
    imperfecto: ['esper-aba', 'esper-abas', 'esper-aba', 'esper-ábamos', 'esper-abais', 'esper-aban'],
    condicional: ['esperar-ía', 'esperar-ías', 'esperar-ía', 'esperar-íamos', 'esperar-íais', 'esperar-ían'],
    imperativo: {
      afirmativo: ['esper-a', 'esper-e', 'esper-emos', 'espera-d', 'esper-en'],
      negativo: ['esper-es', 'esper-e', 'esper-emos', 'esper-éis', 'esper-en'],
    },
  },
  quedar: {
    preterito: ['qued-é', 'qued-aste', 'qued-ó', 'qued-amos', 'qued-asteis', 'qued-aron'],
    futuro: ['quedar-é', 'quedar-ás', 'quedar-á', 'quedar-emos', 'quedar-éis', 'quedar-án'],
    imperfecto: ['qued-aba', 'qued-abas', 'qued-aba', 'qued-ábamos', 'qued-abais', 'qued-aban'],
    condicional: ['quedar-ía', 'quedar-ías', 'quedar-ía', 'quedar-íamos', 'quedar-íais', 'quedar-ían'],
    imperativo: {
      afirmativo: ['qued-a', 'qued-e', 'qued-emos', 'queda-d', 'qued-en'],
      negativo: ['qued-es', 'qued-e', 'qued-emos', 'qued-éis', 'qued-en'],
    },
  },
  llegar: {
    preterito: ['*llegu-é', 'lleg-aste', 'lleg-ó', 'lleg-amos', 'lleg-asteis', 'lleg-aron'],
    futuro: ['llegar-é', 'llegar-ás', 'llegar-á', 'llegar-emos', 'llegar-éis', 'llegar-án'],
    imperfecto: ['lleg-aba', 'lleg-abas', 'lleg-aba', 'lleg-ábamos', 'lleg-abais', 'lleg-aban'],
    condicional: ['llegar-ía', 'llegar-ías', 'llegar-ía', 'llegar-íamos', 'llegar-íais', 'llegar-ían'],
    imperativo: {
      afirmativo: ['lleg-a', '*llegu-e', '*llegu-emos', 'llega-d', '*llegu-en'],
      negativo: ['*llegu-es', '*llegu-e', '*llegu-emos', '*llegu-éis', '*llegu-en'],
    },
  },
  bajar: {
    preterito: ['baj-é', 'baj-aste', 'baj-ó', 'baj-amos', 'baj-asteis', 'baj-aron'],
    futuro: ['bajar-é', 'bajar-ás', 'bajar-á', 'bajar-emos', 'bajar-éis', 'bajar-án'],
    imperfecto: ['baj-aba', 'baj-abas', 'baj-aba', 'baj-ábamos', 'baj-abais', 'baj-aban'],
    condicional: ['bajar-ía', 'bajar-ías', 'bajar-ía', 'bajar-íamos', 'bajar-íais', 'bajar-ían'],
    imperativo: {
      afirmativo: ['baj-a', 'baj-e', 'baj-emos', 'baja-d', 'baj-en'],
      negativo: ['baj-es', 'baj-e', 'baj-emos', 'baj-éis', 'baj-en'],
    },
  },
  subir: {
    preterito: ['sub-í', 'sub-iste', 'sub-ió', 'sub-imos', 'sub-isteis', 'sub-ieron'],
    futuro: ['subir-é', 'subir-ás', 'subir-á', 'subir-emos', 'subir-éis', 'subir-án'],
    imperfecto: ['sub-ía', 'sub-ías', 'sub-ía', 'sub-íamos', 'sub-íais', 'sub-ían'],
    condicional: ['subir-ía', 'subir-ías', 'subir-ía', 'subir-íamos', 'subir-íais', 'subir-ían'],
    imperativo: {
      afirmativo: ['sub-e', 'sub-a', 'sub-amos', 'subi-d', 'sub-an'],
      negativo: ['sub-as', 'sub-a', 'sub-amos', 'sub-áis', 'sub-an'],
    },
  },
  girar: {
    preterito: ['gir-é', 'gir-aste', 'gir-ó', 'gir-amos', 'gir-asteis', 'gir-aron'],
    futuro: ['girar-é', 'girar-ás', 'girar-á', 'girar-emos', 'girar-éis', 'girar-án'],
    imperfecto: ['gir-aba', 'gir-abas', 'gir-aba', 'gir-ábamos', 'gir-abais', 'gir-aban'],
    condicional: ['girar-ía', 'girar-ías', 'girar-ía', 'girar-íamos', 'girar-íais', 'girar-ían'],
    imperativo: {
      afirmativo: ['gir-a', 'gir-e', 'gir-emos', 'gira-d', 'gir-en'],
      negativo: ['gir-es', 'gir-e', 'gir-emos', 'gir-éis', 'gir-en'],
    },
  },
  seguir: {
    preterito: ['segu-í', 'segu-iste', '*sigu-ió', 'segu-imos', 'segu-isteis', '*sigu-ieron'],
    futuro: ['seguir-é', 'seguir-ás', 'seguir-á', 'seguir-emos', 'seguir-éis', 'seguir-án'],
    imperfecto: ['segu-ía', 'segu-ías', 'segu-ía', 'segu-íamos', 'segu-íais', 'segu-ían'],
    condicional: ['seguir-ía', 'seguir-ías', 'seguir-ía', 'seguir-íamos', 'seguir-íais', 'seguir-ían'],
    imperativo: {
      afirmativo: ['*sigu-e', '*sig-a', '*sig-amos', 'segui-d', '*sig-an'],
      negativo: ['*sig-as', '*sig-a', '*sig-amos', '*sig-áis', '*sig-an'],
    },
  },
  liderar: {
    preterito: ['lider-é', 'lider-aste', 'lider-ó', 'lider-amos', 'lider-asteis', 'lider-aron'],
    futuro: ['liderar-é', 'liderar-ás', 'liderar-á', 'liderar-emos', 'liderar-éis', 'liderar-án'],
    imperfecto: ['lider-aba', 'lider-abas', 'lider-aba', 'lider-ábamos', 'lider-abais', 'lider-aban'],
    condicional: ['liderar-ía', 'liderar-ías', 'liderar-ía', 'liderar-íamos', 'liderar-íais', 'liderar-ían'],
    imperativo: {
      afirmativo: ['lider-a', 'lider-e', 'lider-emos', 'lidera-d', 'lider-en'],
      negativo: ['lider-es', 'lider-e', 'lider-emos', 'lider-éis', 'lider-en'],
    },
  },
  mover: {
    preterito: ['mov-í', 'mov-iste', 'mov-ió', 'mov-imos', 'mov-isteis', 'mov-ieron'],
    futuro: ['mover-é', 'mover-ás', 'mover-á', 'mover-emos', 'mover-éis', 'mover-án'],
    imperfecto: ['mov-ía', 'mov-ías', 'mov-ía', 'mov-íamos', 'mov-íais', 'mov-ían'],
    condicional: ['mover-ía', 'mover-ías', 'mover-ía', 'mover-íamos', 'mover-íais', 'mover-ían'],
    imperativo: {
      afirmativo: ['*muev-e', '*muev-a', 'mov-amos', 'move-d', '*muev-an'],
      negativo: ['*muev-as', '*muev-a', 'mov-amos', 'mov-áis', '*muev-an'],
    },
  },
  escalar: {
    preterito: ['escal-é', 'escal-aste', 'escal-ó', 'escal-amos', 'escal-asteis', 'escal-aron'],
    futuro: ['escalar-é', 'escalar-ás', 'escalar-á', 'escalar-emos', 'escalar-éis', 'escalar-án'],
    imperfecto: ['escal-aba', 'escal-abas', 'escal-aba', 'escal-ábamos', 'escal-abais', 'escal-aban'],
    condicional: ['escalar-ía', 'escalar-ías', 'escalar-ía', 'escalar-íamos', 'escalar-íais', 'escalar-ían'],
    imperativo: {
      afirmativo: ['escal-a', 'escal-e', 'escal-emos', 'escala-d', 'escal-en'],
      negativo: ['escal-es', 'escal-e', 'escal-emos', 'escal-éis', 'escal-en'],
    },
  },
  caer: {
    preterito: ['ca-í', 'ca-íste', '*ca-yó', 'ca-ímos', 'ca-ísteis', '*ca-yeron'],
    futuro: ['caer-é', 'caer-ás', 'caer-á', 'caer-emos', 'caer-éis', 'caer-án'],
    imperfecto: ['ca-ía', 'ca-ías', 'ca-ía', 'ca-íamos', 'ca-íais', 'ca-ían'],
    condicional: ['caer-ía', 'caer-ías', 'caer-ía', 'caer-íamos', 'caer-íais', 'caer-ían'],
    imperativo: {
      afirmativo: ['ca-e', '*caig-a', '*caig-amos', 'cae-d', '*caig-an'],
      negativo: ['*caig-as', '*caig-a', '*caig-amos', '*caig-áis', '*caig-an'],
    },
  },
  alcanzar: {
    preterito: ['*alcanc-é', 'alcanz-aste', 'alcanz-ó', 'alcanz-amos', 'alcanz-asteis', 'alcanz-aron'],
    futuro: ['alcanzar-é', 'alcanzar-ás', 'alcanzar-á', 'alcanzar-emos', 'alcanzar-éis', 'alcanzar-án'],
    imperfecto: ['alcanz-aba', 'alcanz-abas', 'alcanz-aba', 'alcanz-ábamos', 'alcanz-abais', 'alcanz-aban'],
    condicional: ['alcanzar-ía', 'alcanzar-ías', 'alcanzar-ía', 'alcanzar-íamos', 'alcanzar-íais', 'alcanzar-ían'],
    imperativo: {
      afirmativo: ['alcanz-a', '*alcanc-e', '*alcanc-emos', 'alcanza-d', '*alcanc-en'],
      negativo: ['*alcanc-es', '*alcanc-e', '*alcanc-emos', '*alcanc-éis', '*alcanc-en'],
    },
  },
  preguntar: {
    preterito: ['pregunt-é', 'pregunt-aste', 'pregunt-ó', 'pregunt-amos', 'pregunt-asteis', 'pregunt-aron'],
    futuro: ['preguntar-é', 'preguntar-ás', 'preguntar-á', 'preguntar-emos', 'preguntar-éis', 'preguntar-án'],
    imperfecto: ['pregunt-aba', 'pregunt-abas', 'pregunt-aba', 'pregunt-ábamos', 'pregunt-abais', 'pregunt-aban'],
    condicional: ['preguntar-ía', 'preguntar-ías', 'preguntar-ía', 'preguntar-íamos', 'preguntar-íais', 'preguntar-ían'],
    imperativo: {
      afirmativo: ['pregunt-a', 'pregunt-e', 'pregunt-emos', 'pregunta-d', 'pregunt-en'],
      negativo: ['pregunt-es', 'pregunt-e', 'pregunt-emos', 'pregunt-éis', 'pregunt-en'],
    },
  },
  conversar: {
    preterito: ['convers-é', 'convers-aste', 'convers-ó', 'convers-amos', 'convers-asteis', 'convers-aron'],
    futuro: ['conversar-é', 'conversar-ás', 'conversar-á', 'conversar-emos', 'conversar-éis', 'conversar-án'],
    imperfecto: ['convers-aba', 'convers-abas', 'convers-aba', 'convers-ábamos', 'convers-abais', 'convers-aban'],
    condicional: ['conversar-ía', 'conversar-ías', 'conversar-ía', 'conversar-íamos', 'conversar-íais', 'conversar-ían'],
    imperativo: {
      afirmativo: ['convers-a', 'convers-e', 'convers-emos', 'conversa-d', 'convers-en'],
      negativo: ['convers-es', 'convers-e', 'convers-emos', 'convers-éis', 'convers-en'],
    },
  },
  mostrar: {
    preterito: ['mostr-é', 'mostr-aste', 'mostr-ó', 'mostr-amos', 'mostr-asteis', 'mostr-aron'],
    futuro: ['mostrar-é', 'mostrar-ás', 'mostrar-á', 'mostrar-emos', 'mostrar-éis', 'mostrar-án'],
    imperfecto: ['mostr-aba', 'mostr-abas', 'mostr-aba', 'mostr-ábamos', 'mostr-abais', 'mostr-aban'],
    condicional: ['mostrar-ía', 'mostrar-ías', 'mostrar-ía', 'mostrar-íamos', 'mostrar-íais', 'mostrar-ían'],
    imperativo: {
      afirmativo: ['*muestr-a', '*muestr-e', 'mostr-emos', 'mostra-d', '*muestr-en'],
      negativo: ['*muestr-es', '*muestr-e', 'mostr-emos', 'mostr-éis', '*muestr-en'],
    },
  },
  informar: {
    preterito: ['inform-é', 'inform-aste', 'inform-ó', 'inform-amos', 'inform-asteis', 'inform-aron'],
    futuro: ['informar-é', 'informar-ás', 'informar-á', 'informar-emos', 'informar-éis', 'informar-án'],
    imperfecto: ['inform-aba', 'inform-abas', 'inform-aba', 'inform-ábamos', 'inform-abais', 'inform-aban'],
    condicional: ['informar-ía', 'informar-ías', 'informar-ía', 'informar-íamos', 'informar-íais', 'informar-ían'],
    imperativo: {
      afirmativo: ['inform-a', 'inform-e', 'inform-emos', 'informa-d', 'inform-en'],
      negativo: ['inform-es', 'inform-e', 'inform-emos', 'inform-éis', 'inform-en'],
    },
  },
  sugerir: {
    preterito: ['suger-í', 'suger-iste', '*sugir-ió', 'suger-imos', 'suger-isteis', '*sugir-ieron'],
    futuro: ['sugerir-é', 'sugerir-ás', 'sugerir-á', 'sugerir-emos', 'sugerir-éis', 'sugerir-án'],
    imperfecto: ['suger-ía', 'suger-ías', 'suger-ía', 'suger-íamos', 'suger-íais', 'suger-ían'],
    condicional: ['sugerir-ía', 'sugerir-ías', 'sugerir-ía', 'sugerir-íamos', 'sugerir-íais', 'sugerir-ían'],
    imperativo: {
      afirmativo: ['*sugier-e', '*sugier-a', '*sugir-amos', 'sugeri-d', '*sugier-an'],
      negativo: ['*sugier-as', '*sugier-a', '*sugir-amos', '*sugir-áis', '*sugier-an'],
    },
  },
  encontrar: {
    preterito: ['encontr-é', 'encontr-aste', 'encontr-ó', 'encontr-amos', 'encontr-asteis', 'encontr-aron'],
    futuro: ['encontrar-é', 'encontrar-ás', 'encontrar-á', 'encontrar-emos', 'encontrar-éis', 'encontrar-án'],
    imperfecto: ['encontr-aba', 'encontr-abas', 'encontr-aba', 'encontr-ábamos', 'encontr-abais', 'encontr-aban'],
    condicional: ['encontrar-ía', 'encontrar-ías', 'encontrar-ía', 'encontrar-íamos', 'encontrar-íais', 'encontrar-ían'],
    imperativo: {
      afirmativo: ['*encuentr-a', '*encuentr-e', 'encontr-emos', 'encontra-d', '*encuentr-en'],
      negativo: ['*encuentr-es', '*encuentr-e', 'encontr-emos', 'encontr-éis', '*encuentr-en'],
    },
  },
  parecer: {
    preterito: ['parec-í', 'parec-iste', 'parec-ió', 'parec-imos', 'parec-isteis', 'parec-ieron'],
    futuro: ['parecer-é', 'parecer-ás', 'parecer-á', 'parecer-emos', 'parecer-éis', 'parecer-án'],
    imperfecto: ['parec-ía', 'parec-ías', 'parec-ía', 'parec-íamos', 'parec-íais', 'parec-ían'],
    condicional: ['parecer-ía', 'parecer-ías', 'parecer-ía', 'parecer-íamos', 'parecer-íais', 'parecer-ían'],
  },
  creer: {
    preterito: ['cre-í', 'cre-íste', '*cre-yó', 'cre-ímos', 'cre-ísteis', '*cre-yeron'],
    futuro: ['creer-é', 'creer-ás', 'creer-á', 'creer-emos', 'creer-éis', 'creer-án'],
    imperfecto: ['cre-ía', 'cre-ías', 'cre-ía', 'cre-íamos', 'cre-íais', 'cre-ían'],
    condicional: ['creer-ía', 'creer-ías', 'creer-ía', 'creer-íamos', 'creer-íais', 'creer-ían'],
    imperativo: {
      afirmativo: ['cre-e', 'cre-a', 'cre-amos', 'cree-d', 'cre-an'],
      negativo: ['cre-as', 'cre-a', 'cre-amos', 'cre-áis', 'cre-an'],
    },
  },
  considerar: {
    preterito: ['consider-é', 'consider-aste', 'consider-ó', 'consider-amos', 'consider-asteis', 'consider-aron'],
    futuro: ['considerar-é', 'considerar-ás', 'considerar-á', 'considerar-emos', 'considerar-éis', 'considerar-án'],
    imperfecto: ['consider-aba', 'consider-abas', 'consider-aba', 'consider-ábamos', 'consider-abais', 'consider-aban'],
    condicional: ['considerar-ía', 'considerar-ías', 'considerar-ía', 'considerar-íamos', 'considerar-íais', 'considerar-ían'],
    imperativo: {
      afirmativo: ['consider-a', 'consider-e', 'consider-emos', 'considera-d', 'consider-en'],
      negativo: ['consider-es', 'consider-e', 'consider-emos', 'consider-éis', 'consider-en'],
    },
  },
  entender: {
    preterito: ['entend-í', 'entend-iste', 'entend-ió', 'entend-imos', 'entend-isteis', 'entend-ieron'],
    futuro: ['entender-é', 'entender-ás', 'entender-á', 'entender-emos', 'entender-éis', 'entender-án'],
    imperfecto: ['entend-ía', 'entend-ías', 'entend-ía', 'entend-íamos', 'entend-íais', 'entend-ían'],
    condicional: ['entender-ía', 'entender-ías', 'entender-ía', 'entender-íamos', 'entender-íais', 'entender-ían'],
    imperativo: {
      afirmativo: ['*entiend-e', '*entiend-a', 'entend-amos', 'entende-d', '*entiend-an'],
      negativo: ['*entiend-as', '*entiend-a', 'entend-amos', 'entend-áis', '*entiend-an'],
    },
  },
  recordar: {
    preterito: ['record-é', 'record-aste', 'record-ó', 'record-amos', 'record-asteis', 'record-aron'],
    futuro: ['recordar-é', 'recordar-ás', 'recordar-á', 'recordar-emos', 'recordar-éis', 'recordar-án'],
    imperfecto: ['record-aba', 'record-abas', 'record-aba', 'record-ábamos', 'record-abais', 'record-aban'],
    condicional: ['recordar-ía', 'recordar-ías', 'recordar-ía', 'recordar-íamos', 'recordar-íais', 'recordar-ían'],
    imperativo: {
      afirmativo: ['*recuerd-a', '*recuerd-e', 'record-emos', 'recorda-d', '*recuerd-en'],
      negativo: ['*recuerd-es', '*recuerd-e', 'record-emos', 'record-éis', '*recuerd-en'],
    },
  },
  aparecer: {
    preterito: ['aparec-í', 'aparec-iste', 'aparec-ió', 'aparec-imos', 'aparec-isteis', 'aparec-ieron'],
    futuro: ['aparecer-é', 'aparecer-ás', 'aparecer-á', 'aparecer-emos', 'aparecer-éis', 'aparecer-án'],
    imperfecto: ['aparec-ía', 'aparec-ías', 'aparec-ía', 'aparec-íamos', 'aparec-íais', 'aparec-ían'],
    condicional: ['aparecer-ía', 'aparecer-ías', 'aparecer-ía', 'aparecer-íamos', 'aparecer-íais', 'aparecer-ían'],
    imperativo: {
      afirmativo: ['aparec-e', '*aparezc-a', '*aparezc-amos', 'aparece-d', '*aparezc-an'],
      negativo: ['*aparezc-as', '*aparezc-a', '*aparezc-amos', '*aparezc-áis', '*aparezc-an'],
    },
  },
  obtener: {
    preterito: ['*obtuv-e', '*obtuv-iste', '*obtuv-o', '*obtuv-imos', '*obtuv-isteis', '*obtuv-ieron'],
    futuro: ['*obtendr-é', '*obtendr-ás', '*obtendr-á', '*obtendr-emos', '*obtendr-éis', '*obtendr-án'],
    imperfecto: ['obten-ía', 'obten-ías', 'obten-ía', 'obten-íamos', 'obten-íais', 'obten-ían'],
    condicional: ['*obtendr-ía', '*obtendr-ías', '*obtendr-ía', '*obtendr-íamos', '*obtendr-íais', '*obtendr-ían'],
    imperativo: {
      afirmativo: ['*obtén', '*obteng-a', '*obteng-amos', 'obtene-d', '*obteng-an'],
      negativo: ['*obteng-as', '*obteng-a', '*obteng-amos', '*obteng-áis', '*obteng-an'],
    },
  },
  mantener: {
    preterito: ['*mantuv-e', '*mantuv-iste', '*mantuv-o', '*mantuv-imos', '*mantuv-isteis', '*mantuv-ieron'],
    futuro: ['*mantendr-é', '*mantendr-ás', '*mantendr-á', '*mantendr-emos', '*mantendr-éis', '*mantendr-án'],
    imperfecto: ['manten-ía', 'manten-ías', 'manten-ía', 'manten-íamos', 'manten-íais', 'manten-ían'],
    condicional: ['*mantendr-ía', '*mantendr-ías', '*mantendr-ía', '*mantendr-íamos', '*mantendr-íais', '*mantendr-ían'],
    imperativo: {
      afirmativo: ['*mantén', '*manteng-a', '*manteng-amos', 'mantene-d', '*manteng-an'],
      negativo: ['*manteng-as', '*manteng-a', '*manteng-amos', '*manteng-áis', '*manteng-an'],
    },
  },
  sostener: {
    preterito: ['*sostuv-e', '*sostuv-iste', '*sostuv-o', '*sostuv-imos', '*sostuv-isteis', '*sostuv-ieron'],
    futuro: ['*sostendr-é', '*sostendr-ás', '*sostendr-á', '*sostendr-emos', '*sostendr-éis', '*sostendr-án'],
    imperfecto: ['sosten-ía', 'sosten-ías', 'sosten-ía', 'sosten-íamos', 'sosten-íais', 'sosten-ían'],
    condicional: ['*sostendr-ía', '*sostendr-ías', '*sostendr-ía', '*sostendr-íamos', '*sostendr-íais', '*sostendr-ían'],
    imperativo: {
      afirmativo: ['*sostén', '*sosteng-a', '*sosteng-amos', 'sostene-d', '*sosteng-an'],
      negativo: ['*sosteng-as', '*sosteng-a', '*sosteng-amos', '*sosteng-áis', '*sosteng-an'],
    },
  },
  traer: {
    preterito: ['*traj-e', '*traj-iste', '*traj-o', '*traj-imos', '*traj-isteis', '*traj-eron'],
    futuro: ['traer-é', 'traer-ás', 'traer-á', 'traer-emos', 'traer-éis', 'traer-án'],
    imperfecto: ['tra-ía', 'tra-ías', 'tra-ía', 'tra-íamos', 'tra-íais', 'tra-ían'],
    condicional: ['traer-ía', 'traer-ías', 'traer-ía', 'traer-íamos', 'traer-íais', 'traer-ían'],
    imperativo: {
      afirmativo: ['tra-e', '*traig-a', '*traig-amos', 'trae-d', '*traig-an'],
      negativo: ['*traig-as', '*traig-a', '*traig-amos', '*traig-áis', '*traig-an'],
    },
  },
  proveer: {
    preterito: ['prove-í', 'prove-íste', '*prove-yó', 'prove-ímos', 'prove-ísteis', '*prove-yeron'],
    futuro: ['proveer-é', 'proveer-ás', 'proveer-á', 'proveer-emos', 'proveer-éis', 'proveer-án'],
    imperfecto: ['prove-ía', 'prove-ías', 'prove-ía', 'prove-íamos', 'prove-íais', 'prove-ían'],
    condicional: ['proveer-ía', 'proveer-ías', 'proveer-ía', 'proveer-íamos', 'proveer-íais', 'proveer-ían'],
    imperativo: {
      afirmativo: ['prove-e', 'prove-a', 'prove-amos', 'provee-d', 'prove-an'],
      negativo: ['prove-as', 'prove-a', 'prove-amos', 'prove-áis', 'prove-an'],
    },
  },
  ofrecer: {
    preterito: ['ofrec-í', 'ofrec-iste', 'ofrec-ió', 'ofrec-imos', 'ofrec-isteis', 'ofrec-ieron'],
    futuro: ['ofrecer-é', 'ofrecer-ás', 'ofrecer-á', 'ofrecer-emos', 'ofrecer-éis', 'ofrecer-án'],
    imperfecto: ['ofrec-ía', 'ofrec-ías', 'ofrec-ía', 'ofrec-íamos', 'ofrec-íais', 'ofrec-ían'],
    condicional: ['ofrecer-ía', 'ofrecer-ías', 'ofrecer-ía', 'ofrecer-íamos', 'ofrecer-íais', 'ofrecer-ían'],
    imperativo: {
      afirmativo: ['ofrec-e', '*ofrezc-a', '*ofrezc-amos', 'ofrece-d', '*ofrezc-an'],
      negativo: ['*ofrezc-as', '*ofrezc-a', '*ofrezc-amos', '*ofrezc-áis', '*ofrezc-an'],
    },
  },
  convertirse: {
    preterito: ['me convert-í', 'te convert-iste', '*se convirt-ió', 'nos convert-imos', 'os convert-isteis', '*se convirt-ieron'],
    futuro: ['me convertir-é', 'te convertir-ás', 'se convertir-á', 'nos convertir-emos', 'os convertir-éis', 'se convertir-án'],
    imperfecto: ['me convert-ía', 'te convert-ías', 'se convert-ía', 'nos convert-íamos', 'os convert-íais', 'se convert-ían'],
    condicional: ['me convertir-ía', 'te convertir-ías', 'se convertir-ía', 'nos convertir-íamos', 'os convertir-íais', 'se convertir-ían'],
    imperativo: {
      afirmativo: ['*conviértete', '*conviértase', '*convirtámonos', 'convertíos', '*conviértanse'],
      negativo: ['*te conviert-as', '*se conviert-a', '*nos convirt-amos', '*os convirt-áis', '*se conviert-an'],
    },
  },
  empezar: {
    preterito: ['*empec-é', 'empez-aste', 'empez-ó', 'empez-amos', 'empez-asteis', 'empez-aron'],
    futuro: ['empezar-é', 'empezar-ás', 'empezar-á', 'empezar-emos', 'empezar-éis', 'empezar-án'],
    imperfecto: ['empez-aba', 'empez-abas', 'empez-aba', 'empez-ábamos', 'empez-abais', 'empez-aban'],
    condicional: ['empezar-ía', 'empezar-ías', 'empezar-ía', 'empezar-íamos', 'empezar-íais', 'empezar-ían'],
    imperativo: {
      afirmativo: ['*empiez-a', '*empiec-e', '*empec-emos', 'empeza-d', '*empiec-en'],
      negativo: ['*empiec-es', '*empiec-e', '*empec-emos', '*empec-éis', '*empiec-en'],
    },
  },
  cambiar: {
    preterito: ['cambi-é', 'cambi-aste', 'cambi-ó', 'cambi-amos', 'cambi-asteis', 'cambi-aron'],
    futuro: ['cambiar-é', 'cambiar-ás', 'cambiar-á', 'cambiar-emos', 'cambiar-éis', 'cambiar-án'],
    imperfecto: ['cambi-aba', 'cambi-abas', 'cambi-aba', 'cambi-ábamos', 'cambi-abais', 'cambi-aban'],
    condicional: ['cambiar-ía', 'cambiar-ías', 'cambiar-ía', 'cambiar-íamos', 'cambiar-íais', 'cambiar-ían'],
    imperativo: {
      afirmativo: ['cambi-a', 'cambi-e', 'cambi-emos', 'cambia-d', 'cambi-en'],
      negativo: ['cambi-es', 'cambi-e', 'cambi-emos', 'cambi-éis', 'cambi-en'],
    },
  },
  crecer: {
    preterito: ['crec-í', 'crec-iste', 'crec-ió', 'crec-imos', 'crec-isteis', 'crec-ieron'],
    futuro: ['crecer-é', 'crecer-ás', 'crecer-á', 'crecer-emos', 'crecer-éis', 'crecer-án'],
    imperfecto: ['crec-ía', 'crec-ías', 'crec-ía', 'crec-íamos', 'crec-íais', 'crec-ían'],
    condicional: ['crecer-ía', 'crecer-ías', 'crecer-ía', 'crecer-íamos', 'crecer-íais', 'crecer-ían'],
    imperativo: {
      afirmativo: ['crec-e', '*crezc-a', '*crezc-amos', 'crece-d', '*crezc-an'],
      negativo: ['*crezc-as', '*crezc-a', '*crezc-amos', '*crezc-áis', '*crezc-an'],
    },
  },
  construir: {
    preterito: ['constru-í', 'constru-iste', '*constru-yó', 'constru-imos', 'constru-isteis', '*constru-yeron'],
    futuro: ['construir-é', 'construir-ás', 'construir-á', 'construir-emos', 'construir-éis', 'construir-án'],
    imperfecto: ['constru-ía', 'constru-ías', 'constru-ía', 'constru-íamos', 'constru-íais', 'constru-ían'],
    condicional: ['construir-ía', 'construir-ías', 'construir-ía', 'construir-íamos', 'construir-íais', 'construir-ían'],
    imperativo: {
      afirmativo: ['*construy-e', '*construy-a', '*construy-amos', 'construi-d', '*construy-an'],
      negativo: ['*construy-as', '*construy-a', '*construy-amos', '*construy-áis', '*construy-an'],
    },
  },
  levantar: {
    preterito: ['levant-é', 'levant-aste', 'levant-ó', 'levant-amos', 'levant-asteis', 'levant-aron'],
    futuro: ['levantar-é', 'levantar-ás', 'levantar-á', 'levantar-emos', 'levantar-éis', 'levantar-án'],
    imperfecto: ['levant-aba', 'levant-abas', 'levant-aba', 'levant-ábamos', 'levant-abais', 'levant-aban'],
    condicional: ['levantar-ía', 'levantar-ías', 'levantar-ía', 'levantar-íamos', 'levantar-íais', 'levantar-ían'],
    imperativo: {
      afirmativo: ['levant-a', 'levant-e', 'levant-emos', 'levanta-d', 'levant-en'],
      negativo: ['levant-es', 'levant-e', 'levant-emos', 'levant-éis', 'levant-en'],
    },
  },
  necesitar: {
    preterito: ['necesit-é', 'necesit-aste', 'necesit-ó', 'necesit-amos', 'necesit-asteis', 'necesit-aron'],
    futuro: ['necesitar-é', 'necesitar-ás', 'necesitar-á', 'necesitar-emos', 'necesitar-éis', 'necesitar-án'],
    imperfecto: ['necesit-aba', 'necesit-abas', 'necesit-aba', 'necesit-ábamos', 'necesit-abais', 'necesit-aban'],
    condicional: ['necesitar-ía', 'necesitar-ías', 'necesitar-ía', 'necesitar-íamos', 'necesitar-íais', 'necesitar-ían'],
    imperativo: {
      afirmativo: ['necesit-a', 'necesit-e', 'necesit-emos', 'necesita-d', 'necesit-en'],
      negativo: ['necesit-es', 'necesit-e', 'necesit-emos', 'necesit-éis', 'necesit-en'],
    },
  },
  ayudar: {
    preterito: ['ayud-é', 'ayud-aste', 'ayud-ó', 'ayud-amos', 'ayud-asteis', 'ayud-aron'],
    futuro: ['ayudar-é', 'ayudar-ás', 'ayudar-á', 'ayudar-emos', 'ayudar-éis', 'ayudar-án'],
    imperfecto: ['ayud-aba', 'ayud-abas', 'ayud-aba', 'ayud-ábamos', 'ayud-abais', 'ayud-aban'],
    condicional: ['ayudar-ía', 'ayudar-ías', 'ayudar-ía', 'ayudar-íamos', 'ayudar-íais', 'ayudar-ían'],
    imperativo: {
      afirmativo: ['ayud-a', 'ayud-e', 'ayud-emos', 'ayuda-d', 'ayud-en'],
      negativo: ['ayud-es', 'ayud-e', 'ayud-emos', 'ayud-éis', 'ayud-en'],
    },
  },
  permitir: {
    preterito: ['permit-í', 'permit-iste', 'permit-ió', 'permit-imos', 'permit-isteis', 'permit-ieron'],
    futuro: ['permitir-é', 'permitir-ás', 'permitir-á', 'permitir-emos', 'permitir-éis', 'permitir-án'],
    imperfecto: ['permit-ía', 'permit-ías', 'permit-ía', 'permit-íamos', 'permit-íais', 'permit-ían'],
    condicional: ['permitir-ía', 'permitir-ías', 'permitir-ía', 'permitir-íamos', 'permitir-íais', 'permitir-ían'],
    imperativo: {
      afirmativo: ['permit-e', 'permit-a', 'permit-amos', 'permiti-d', 'permit-an'],
      negativo: ['permit-as', 'permit-a', 'permit-amos', 'permit-áis', 'permit-an'],
    },
  },
  requerir: {
    preterito: ['requer-í', 'requer-iste', '*requir-ió', 'requer-imos', 'requer-isteis', '*requir-ieron'],
    futuro: ['requerir-é', 'requerir-ás', 'requerir-á', 'requerir-emos', 'requerir-éis', 'requerir-án'],
    imperfecto: ['requer-ía', 'requer-ías', 'requer-ía', 'requer-íamos', 'requer-íais', 'requer-ían'],
    condicional: ['requerir-ía', 'requerir-ías', 'requerir-ía', 'requerir-íamos', 'requerir-íais', 'requerir-ían'],
    imperativo: {
      afirmativo: ['*requier-e', '*requier-a', '*requir-amos', 'requeri-d', '*requier-an'],
      negativo: ['*requier-as', '*requier-a', '*requir-amos', '*requir-áis', '*requier-an'],
    },
  },
  decidir: {
    preterito: ['decid-í', 'decid-iste', 'decid-ió', 'decid-imos', 'decid-isteis', 'decid-ieron'],
    futuro: ['decidir-é', 'decidir-ás', 'decidir-á', 'decidir-emos', 'decidir-éis', 'decidir-án'],
    imperfecto: ['decid-ía', 'decid-ías', 'decid-ía', 'decid-íamos', 'decid-íais', 'decid-ían'],
    condicional: ['decidir-ía', 'decidir-ías', 'decidir-ía', 'decidir-íamos', 'decidir-íais', 'decidir-ían'],
    imperativo: {
      afirmativo: ['decid-e', 'decid-a', 'decid-amos', 'decidi-d', 'decid-an'],
      negativo: ['decid-as', 'decid-a', 'decid-amos', 'decid-áis', 'decid-an'],
    },
  },
  poner: {
    preterito: ['*pus-e', '*pus-iste', '*pus-o', '*pus-imos', '*pus-isteis', '*pus-ieron'],
    futuro: ['*pondr-é', '*pondr-ás', '*pondr-á', '*pondr-emos', '*pondr-éis', '*pondr-án'],
    imperfecto: ['pon-ía', 'pon-ías', 'pon-ía', 'pon-íamos', 'pon-íais', 'pon-ían'],
    condicional: ['*pondr-ía', '*pondr-ías', '*pondr-ía', '*pondr-íamos', '*pondr-íais', '*pondr-ían'],
    imperativo: {
      afirmativo: ['*pon', '*pong-a', '*pong-amos', 'pone-d', '*pong-an'],
      negativo: ['*pong-as', '*pong-a', '*pong-amos', '*pong-áis', '*pong-an'],
    },
  },
  parar: {
    preterito: ['par-é', 'par-aste', 'par-ó', 'par-amos', 'par-asteis', 'par-aron'],
    futuro: ['parar-é', 'parar-ás', 'parar-á', 'parar-emos', 'parar-éis', 'parar-án'],
    imperfecto: ['par-aba', 'par-abas', 'par-aba', 'par-ábamos', 'par-abais', 'par-aban'],
    condicional: ['parar-ía', 'parar-ías', 'parar-ía', 'parar-íamos', 'parar-íais', 'parar-ían'],
    imperativo: {
      afirmativo: ['par-a', 'par-e', 'par-emos', 'para-d', 'par-en'],
      negativo: ['par-es', 'par-e', 'par-emos', 'par-éis', 'par-en'],
    },
  },
  cortar: {
    preterito: ['cort-é', 'cort-aste', 'cort-ó', 'cort-amos', 'cort-asteis', 'cort-aron'],
    futuro: ['cortar-é', 'cortar-ás', 'cortar-á', 'cortar-emos', 'cortar-éis', 'cortar-án'],
    imperfecto: ['cort-aba', 'cort-abas', 'cort-aba', 'cort-ábamos', 'cort-abais', 'cort-aban'],
    condicional: ['cortar-ía', 'cortar-ías', 'cortar-ía', 'cortar-íamos', 'cortar-íais', 'cortar-ían'],
    imperativo: {
      afirmativo: ['cort-a', 'cort-e', 'cort-emos', 'corta-d', 'cort-en'],
      negativo: ['cort-es', 'cort-e', 'cort-emos', 'cort-éis', 'cort-en'],
    },
  },
  matar: {
    preterito: ['mat-é', 'mat-aste', 'mat-ó', 'mat-amos', 'mat-asteis', 'mat-aron'],
    futuro: ['matar-é', 'matar-ás', 'matar-á', 'matar-emos', 'matar-éis', 'matar-án'],
    imperfecto: ['mat-aba', 'mat-abas', 'mat-aba', 'mat-ábamos', 'mat-abais', 'mat-aban'],
    condicional: ['matar-ía', 'matar-ías', 'matar-ía', 'matar-íamos', 'matar-íais', 'matar-ían'],
    imperativo: {
      afirmativo: ['mat-a', 'mat-e', 'mat-emos', 'mata-d', 'mat-en'],
      negativo: ['mat-es', 'mat-e', 'mat-emos', 'mat-éis', 'mat-en'],
    },
  },
  morir: {
    preterito: ['mor-í', 'mor-iste', '*mur-ió', 'mor-imos', 'mor-isteis', '*mur-ieron'],
    futuro: ['morir-é', 'morir-ás', 'morir-á', 'morir-emos', 'morir-éis', 'morir-án'],
    imperfecto: ['mor-ía', 'mor-ías', 'mor-ía', 'mor-íamos', 'mor-íais', 'mor-ían'],
    condicional: ['morir-ía', 'morir-ías', 'morir-ía', 'morir-íamos', 'morir-íais', 'morir-ían'],
    imperativo: {
      afirmativo: ['*muer-e', '*muer-a', '*mur-amos', 'mori-d', '*muer-an'],
      negativo: ['*muer-as', '*muer-a', '*mur-amos', '*mur-áis', '*muer-an'],
    },
  },
  enviar: {
    preterito: ['envi-é', 'envi-aste', 'envi-ó', 'envi-amos', 'envi-asteis', 'envi-aron'],
    futuro: ['enviar-é', 'enviar-ás', 'enviar-á', 'enviar-emos', 'enviar-éis', 'enviar-án'],
    imperfecto: ['envi-aba', 'envi-abas', 'envi-aba', 'envi-ábamos', 'envi-abais', 'envi-aban'],
    condicional: ['enviar-ía', 'enviar-ías', 'enviar-ía', 'enviar-íamos', 'enviar-íais', 'enviar-ían'],
    imperativo: {
      afirmativo: ['*enví-a', '*enví-e', 'envi-emos', 'envia-d', '*enví-en'],
      negativo: ['*enví-es', '*enví-e', 'envi-emos', 'envi-éis', '*enví-en'],
    },
  },
  recibir: {
    preterito: ['recib-í', 'recib-iste', 'recib-ió', 'recib-imos', 'recib-isteis', 'recib-ieron'],
    futuro: ['recibir-é', 'recibir-ás', 'recibir-á', 'recibir-emos', 'recibir-éis', 'recibir-án'],
    imperfecto: ['recib-ía', 'recib-ías', 'recib-ía', 'recib-íamos', 'recib-íais', 'recib-ían'],
    condicional: ['recibir-ía', 'recibir-ías', 'recibir-ía', 'recibir-íamos', 'recibir-íais', 'recibir-ían'],
    imperativo: {
      afirmativo: ['recib-e', 'recib-a', 'recib-amos', 'recibi-d', 'recib-an'],
      negativo: ['recib-as', 'recib-a', 'recib-amos', 'recib-áis', 'recib-an'],
    },
  },
  aprender: {
    preterito: ['aprend-í', 'aprend-iste', 'aprend-ió', 'aprend-imos', 'aprend-isteis', 'aprend-ieron'],
    futuro: ['aprender-é', 'aprender-ás', 'aprender-á', 'aprender-emos', 'aprender-éis', 'aprender-án'],
    imperfecto: ['aprend-ía', 'aprend-ías', 'aprend-ía', 'aprend-íamos', 'aprend-íais', 'aprend-ían'],
    condicional: ['aprender-ía', 'aprender-ías', 'aprender-ía', 'aprender-íamos', 'aprender-íais', 'aprender-ían'],
    imperativo: {
      afirmativo: ['aprend-e', 'aprend-a', 'aprend-amos', 'aprende-d', 'aprend-an'],
      negativo: ['aprend-as', 'aprend-a', 'aprend-amos', 'aprend-áis', 'aprend-an'],
    },
  },
  'enseñar': {
    preterito: ['enseñ-é', 'enseñ-aste', 'enseñ-ó', 'enseñ-amos', 'enseñ-asteis', 'enseñ-aron'],
    futuro: ['enseñar-é', 'enseñar-ás', 'enseñar-á', 'enseñar-emos', 'enseñar-éis', 'enseñar-án'],
    imperfecto: ['enseñ-aba', 'enseñ-abas', 'enseñ-aba', 'enseñ-ábamos', 'enseñ-abais', 'enseñ-aban'],
    condicional: ['enseñar-ía', 'enseñar-ías', 'enseñar-ía', 'enseñar-íamos', 'enseñar-íais', 'enseñar-ían'],
    imperativo: {
      afirmativo: ['enseñ-a', 'enseñ-e', 'enseñ-emos', 'enseña-d', 'enseñ-en'],
      negativo: ['enseñ-es', 'enseñ-e', 'enseñ-emos', 'enseñ-éis', 'enseñ-en'],
    },
  },
  significar: {
    preterito: ['*signifiqu-é', 'signific-aste', 'signific-ó', 'signific-amos', 'signific-asteis', 'signific-aron'],
    futuro: ['significar-é', 'significar-ás', 'significar-á', 'significar-emos', 'significar-éis', 'significar-án'],
    imperfecto: ['signific-aba', 'signific-abas', 'signific-aba', 'signific-ábamos', 'signific-abais', 'signific-aban'],
    condicional: ['significar-ía', 'significar-ías', 'significar-ía', 'significar-íamos', 'significar-íais', 'significar-ían'],
    imperativo: {
      afirmativo: ['signific-a', '*signifiqu-e', '*signifiqu-emos', 'significa-d', '*signifiqu-en'],
      negativo: ['*signifiqu-es', '*signifiqu-e', '*signifiqu-emos', '*signifiqu-éis', '*signifiqu-en'],
    },
  },
  amar: {
    preterito: ['am-é', 'am-aste', 'am-ó', 'am-amos', 'am-asteis', 'am-aron'],
    futuro: ['amar-é', 'amar-ás', 'amar-á', 'amar-emos', 'amar-éis', 'amar-án'],
    imperfecto: ['am-aba', 'am-abas', 'am-aba', 'am-ábamos', 'am-abais', 'am-aban'],
    condicional: ['amar-ía', 'amar-ías', 'amar-ía', 'amar-íamos', 'amar-íais', 'amar-ían'],
    imperativo: {
      afirmativo: ['am-a', 'am-e', 'am-emos', 'ama-d', 'am-en'],
      negativo: ['am-es', 'am-e', 'am-emos', 'am-éis', 'am-en'],
    },
  },
  pagar: {
    preterito: ['*pagu-é', 'pag-aste', 'pag-ó', 'pag-amos', 'pag-asteis', 'pag-aron'],
    futuro: ['pagar-é', 'pagar-ás', 'pagar-á', 'pagar-emos', 'pagar-éis', 'pagar-án'],
    imperfecto: ['pag-aba', 'pag-abas', 'pag-aba', 'pag-ábamos', 'pag-abais', 'pag-aban'],
    condicional: ['pagar-ía', 'pagar-ías', 'pagar-ía', 'pagar-íamos', 'pagar-íais', 'pagar-ían'],
    imperativo: {
      afirmativo: ['pag-a', '*pagu-e', '*pagu-emos', 'paga-d', '*pagu-en'],
      negativo: ['*pagu-es', '*pagu-e', '*pagu-emos', '*pagu-éis', '*pagu-en'],
    },
  },
  incluir: {
    preterito: ['inclu-í', 'inclu-iste', '*inclu-yó', 'inclu-imos', 'inclu-isteis', '*inclu-yeron'],
    futuro: ['incluir-é', 'incluir-ás', 'incluir-á', 'incluir-emos', 'incluir-éis', 'incluir-án'],
    imperfecto: ['inclu-ía', 'inclu-ías', 'inclu-ía', 'inclu-íamos', 'inclu-íais', 'inclu-ían'],
    condicional: ['incluir-ía', 'incluir-ías', 'incluir-ía', 'incluir-íamos', 'incluir-íais', 'incluir-ían'],
    imperativo: {
      afirmativo: ['*incluy-e', '*incluy-a', '*incluy-amos', 'inclui-d', '*incluy-an'],
      negativo: ['*incluy-as', '*incluy-a', '*incluy-amos', '*incluy-áis', '*incluy-an'],
    },
  },
  excluir: {
    preterito: ['exclu-í', 'exclu-iste', '*exclu-yó', 'exclu-imos', 'exclu-isteis', '*exclu-yeron'],
    futuro: ['excluir-é', 'excluir-ás', 'excluir-á', 'excluir-emos', 'excluir-éis', 'excluir-án'],
    imperfecto: ['exclu-ía', 'exclu-ías', 'exclu-ía', 'exclu-íamos', 'exclu-íais', 'exclu-ían'],
    condicional: ['excluir-ía', 'excluir-ías', 'excluir-ía', 'excluir-íamos', 'excluir-íais', 'excluir-ían'],
    imperativo: {
      afirmativo: ['*excluy-e', '*excluy-a', '*excluy-amos', 'exclui-d', '*excluy-an'],
      negativo: ['*excluy-as', '*excluy-a', '*excluy-amos', '*excluy-áis', '*excluy-an'],
    },
  },
  continuar: {
    preterito: ['continu-é', 'continu-aste', 'continu-ó', 'continu-amos', 'continu-asteis', 'continu-aron'],
    futuro: ['continuar-é', 'continuar-ás', 'continuar-á', 'continuar-emos', 'continuar-éis', 'continuar-án'],
    imperfecto: ['continu-aba', 'continu-abas', 'continu-aba', 'continu-ábamos', 'continu-abais', 'continu-aban'],
    condicional: ['continuar-ía', 'continuar-ías', 'continuar-ía', 'continuar-íamos', 'continuar-íais', 'continuar-ían'],
    imperativo: {
      afirmativo: ['*continú-a', '*continú-e', 'continu-emos', 'continua-d', '*continú-en'],
      negativo: ['*continú-es', '*continú-e', 'continu-emos', 'continu-éis', '*continú-en'],
    },
  },
  establecer: {
    preterito: ['establec-í', 'establec-iste', 'establec-ió', 'establec-imos', 'establec-isteis', 'establec-ieron'],
    futuro: ['establecer-é', 'establecer-ás', 'establecer-á', 'establecer-emos', 'establecer-éis', 'establecer-án'],
    imperfecto: ['establec-ía', 'establec-ías', 'establec-ía', 'establec-íamos', 'establec-íais', 'establec-ían'],
    condicional: ['establecer-ía', 'establecer-ías', 'establecer-ía', 'establecer-íamos', 'establecer-íais', 'establecer-ían'],
    imperativo: {
      afirmativo: ['establec-e', '*establezc-a', '*establezc-amos', 'establece-d', '*establezc-an'],
      negativo: ['*establezc-as', '*establezc-a', '*establezc-amos', '*establezc-áis', '*establezc-an'],
    },
  },
  'añadir': {
    preterito: ['añad-í', 'añad-iste', 'añad-ió', 'añad-imos', 'añad-isteis', 'añad-ieron'],
    futuro: ['añadir-é', 'añadir-ás', 'añadir-á', 'añadir-emos', 'añadir-éis', 'añadir-án'],
    imperfecto: ['añad-ía', 'añad-ías', 'añad-ía', 'añad-íamos', 'añad-íais', 'añad-ían'],
    condicional: ['añadir-ía', 'añadir-ías', 'añadir-ía', 'añadir-íamos', 'añadir-íais', 'añadir-ían'],
    imperativo: {
      afirmativo: ['añad-e', 'añad-a', 'añad-amos', 'añadi-d', 'añad-an'],
      negativo: ['añad-as', 'añad-a', 'añad-amos', 'añad-áis', 'añad-an'],
    },
  },
  quitar: {
    preterito: ['quit-é', 'quit-aste', 'quit-ó', 'quit-amos', 'quit-asteis', 'quit-aron'],
    futuro: ['quitar-é', 'quitar-ás', 'quitar-á', 'quitar-emos', 'quitar-éis', 'quitar-án'],
    imperfecto: ['quit-aba', 'quit-abas', 'quit-aba', 'quit-ábamos', 'quit-abais', 'quit-aban'],
    condicional: ['quitar-ía', 'quitar-ías', 'quitar-ía', 'quitar-íamos', 'quitar-íais', 'quitar-ían'],
    imperativo: {
      afirmativo: ['quit-a', 'quit-e', 'quit-emos', 'quita-d', 'quit-en'],
      negativo: ['quit-es', 'quit-e', 'quit-emos', 'quit-éis', 'quit-en'],
    },
  },
  gastar: {
    preterito: ['gast-é', 'gast-aste', 'gast-ó', 'gast-amos', 'gast-asteis', 'gast-aron'],
    futuro: ['gastar-é', 'gastar-ás', 'gastar-á', 'gastar-emos', 'gastar-éis', 'gastar-án'],
    imperfecto: ['gast-aba', 'gast-abas', 'gast-aba', 'gast-ábamos', 'gast-abais', 'gast-aban'],
    condicional: ['gastar-ía', 'gastar-ías', 'gastar-ía', 'gastar-íamos', 'gastar-íais', 'gastar-ían'],
    imperativo: {
      afirmativo: ['gast-a', 'gast-e', 'gast-emos', 'gasta-d', 'gast-en'],
      negativo: ['gast-es', 'gast-e', 'gast-emos', 'gast-éis', 'gast-en'],
    },
  },
  abrir: {
    preterito: ['abr-í', 'abr-iste', 'abr-ió', 'abr-imos', 'abr-isteis', 'abr-ieron'],
    futuro: ['abrir-é', 'abrir-ás', 'abrir-á', 'abrir-emos', 'abrir-éis', 'abrir-án'],
    imperfecto: ['abr-ía', 'abr-ías', 'abr-ía', 'abr-íamos', 'abr-íais', 'abr-ían'],
    condicional: ['abrir-ía', 'abrir-ías', 'abrir-ía', 'abrir-íamos', 'abrir-íais', 'abrir-ían'],
    imperativo: {
      afirmativo: ['abr-e', 'abr-a', 'abr-amos', 'abri-d', 'abr-an'],
      negativo: ['abr-as', 'abr-a', 'abr-amos', 'abr-áis', 'abr-an'],
    },
  },
  cerrar: {
    preterito: ['cerr-é', 'cerr-aste', 'cerr-ó', 'cerr-amos', 'cerr-asteis', 'cerr-aron'],
    futuro: ['cerrar-é', 'cerrar-ás', 'cerrar-á', 'cerrar-emos', 'cerrar-éis', 'cerrar-án'],
    imperfecto: ['cerr-aba', 'cerr-abas', 'cerr-aba', 'cerr-ábamos', 'cerr-abais', 'cerr-aban'],
    condicional: ['cerrar-ía', 'cerrar-ías', 'cerrar-ía', 'cerrar-íamos', 'cerrar-íais', 'cerrar-ían'],
    imperativo: {
      afirmativo: ['*cierr-a', '*cierr-e', 'cerr-emos', 'cerra-d', '*cierr-en'],
      negativo: ['*cierr-es', '*cierr-e', 'cerr-emos', 'cerr-éis', '*cierr-en'],
    },
  },
  ganar: {
    preterito: ['gan-é', 'gan-aste', 'gan-ó', 'gan-amos', 'gan-asteis', 'gan-aron'],
    futuro: ['ganar-é', 'ganar-ás', 'ganar-á', 'ganar-emos', 'ganar-éis', 'ganar-án'],
    imperfecto: ['gan-aba', 'gan-abas', 'gan-aba', 'gan-ábamos', 'gan-abais', 'gan-aban'],
    condicional: ['ganar-ía', 'ganar-ías', 'ganar-ía', 'ganar-íamos', 'ganar-íais', 'ganar-ían'],
    imperativo: {
      afirmativo: ['gan-a', 'gan-e', 'gan-emos', 'gana-d', 'gan-en'],
      negativo: ['gan-es', 'gan-e', 'gan-emos', 'gan-éis', 'gan-en'],
    },
  },
  perder: {
    preterito: ['perd-í', 'perd-iste', 'perd-ió', 'perd-imos', 'perd-isteis', 'perd-ieron'],
    futuro: ['perder-é', 'perder-ás', 'perder-á', 'perder-emos', 'perder-éis', 'perder-án'],
    imperfecto: ['perd-ía', 'perd-ías', 'perd-ía', 'perd-íamos', 'perd-íais', 'perd-ían'],
    condicional: ['perder-ía', 'perder-ías', 'perder-ía', 'perder-íamos', 'perder-íais', 'perder-ían'],
    imperativo: {
      afirmativo: ['*pierd-e', '*pierd-a', 'perd-amos', 'perde-d', '*pierd-an'],
      negativo: ['*pierd-as', '*pierd-a', 'perd-amos', 'perd-áis', '*pierd-an'],
    },
  },
  servir: {
    preterito: ['serv-í', 'serv-iste', '*sirv-ió', 'serv-imos', 'serv-isteis', '*sirv-ieron'],
    futuro: ['servir-é', 'servir-ás', 'servir-á', 'servir-emos', 'servir-éis', 'servir-án'],
    imperfecto: ['serv-ía', 'serv-ías', 'serv-ía', 'serv-íamos', 'serv-íais', 'serv-ían'],
    condicional: ['servir-ía', 'servir-ías', 'servir-ía', 'servir-íamos', 'servir-íais', 'servir-ían'],
    imperativo: {
      afirmativo: ['*sirv-e', '*sirv-a', '*sirv-amos', 'servi-d', '*sirv-an'],
      negativo: ['*sirv-as', '*sirv-a', '*sirv-amos', '*sirv-áis', '*sirv-an'],
    },
  },
  pasar: {
    preterito: ['pas-é', 'pas-aste', 'pas-ó', 'pas-amos', 'pas-asteis', 'pas-aron'],
    futuro: ['pasar-é', 'pasar-ás', 'pasar-á', 'pasar-emos', 'pasar-éis', 'pasar-án'],
    imperfecto: ['pas-aba', 'pas-abas', 'pas-aba', 'pas-ábamos', 'pas-abais', 'pas-aban'],
    condicional: ['pasar-ía', 'pasar-ías', 'pasar-ía', 'pasar-íamos', 'pasar-íais', 'pasar-ían'],
    imperativo: {
      afirmativo: ['pas-a', 'pas-e', 'pas-emos', 'pasa-d', 'pas-en'],
      negativo: ['pas-es', 'pas-e', 'pas-emos', 'pas-éis', 'pas-en'],
    },
  },
  vender: {
    preterito: ['vend-í', 'vend-iste', 'vend-ió', 'vend-imos', 'vend-isteis', 'vend-ieron'],
    futuro: ['vender-é', 'vender-ás', 'vender-á', 'vender-emos', 'vender-éis', 'vender-án'],
    imperfecto: ['vend-ía', 'vend-ías', 'vend-ía', 'vend-íamos', 'vend-íais', 'vend-ían'],
    condicional: ['vender-ía', 'vender-ías', 'vender-ía', 'vender-íamos', 'vender-íais', 'vender-ían'],
    imperativo: {
      afirmativo: ['vend-e', 'vend-a', 'vend-amos', 'vende-d', 'vend-an'],
      negativo: ['vend-as', 'vend-a', 'vend-amos', 'vend-áis', 'vend-an'],
    },
  },
  suceder: {
    preterito: ['suced-í', 'suced-iste', 'suced-ió', 'suced-imos', 'suced-isteis', 'suced-ieron'],
    futuro: ['suceder-é', 'suceder-ás', 'suceder-á', 'suceder-emos', 'suceder-éis', 'suceder-án'],
    imperfecto: ['suced-ía', 'suced-ías', 'suced-ía', 'suced-íamos', 'suced-íais', 'suced-ían'],
    condicional: ['suceder-ía', 'suceder-ías', 'suceder-ía', 'suceder-íamos', 'suceder-íais', 'suceder-ían'],
  },
  permanecer: {
    preterito: ['permanec-í', 'permanec-iste', 'permanec-ió', 'permanec-imos', 'permanec-isteis', 'permanec-ieron'],
    futuro: ['permanecer-é', 'permanecer-ás', 'permanecer-á', 'permanecer-emos', 'permanecer-éis', 'permanecer-án'],
    imperfecto: ['permanec-ía', 'permanec-ías', 'permanec-ía', 'permanec-íamos', 'permanec-íais', 'permanec-ían'],
    condicional: ['permanecer-ía', 'permanecer-ías', 'permanecer-ía', 'permanecer-íamos', 'permanecer-íais', 'permanecer-ían'],
    imperativo: {
      afirmativo: ['permanec-e', '*permanezc-a', '*permanezc-amos', 'permanece-d', '*permanezc-an'],
      negativo: ['*permanezc-as', '*permanezc-a', '*permanezc-amos', '*permanezc-áis', '*permanezc-an'],
    },
  },
  tirar: {
    preterito: ['tir-é', 'tir-aste', 'tir-ó', 'tir-amos', 'tir-asteis', 'tir-aron'],
    futuro: ['tirar-é', 'tirar-ás', 'tirar-á', 'tirar-emos', 'tirar-éis', 'tirar-án'],
    imperfecto: ['tir-aba', 'tir-abas', 'tir-aba', 'tir-ábamos', 'tir-abais', 'tir-aban'],
    condicional: ['tirar-ía', 'tirar-ías', 'tirar-ía', 'tirar-íamos', 'tirar-íais', 'tirar-ían'],
    imperativo: {
      afirmativo: ['tir-a', 'tir-e', 'tir-emos', 'tira-d', 'tir-en'],
      negativo: ['tir-es', 'tir-e', 'tir-emos', 'tir-éis', 'tir-en'],
    },
  },
  nacer: {
    preterito: ['nac-í', 'nac-iste', 'nac-ió', 'nac-imos', 'nac-isteis', 'nac-ieron'],
    futuro: ['nacer-é', 'nacer-ás', 'nacer-á', 'nacer-emos', 'nacer-éis', 'nacer-án'],
    imperfecto: ['nac-ía', 'nac-ías', 'nac-ía', 'nac-íamos', 'nac-íais', 'nac-ían'],
    condicional: ['nacer-ía', 'nacer-ías', 'nacer-ía', 'nacer-íamos', 'nacer-íais', 'nacer-ían'],
    imperativo: {
      afirmativo: ['nac-e', '*nazc-a', '*nazc-amos', 'nace-d', '*nazc-an'],
      negativo: ['*nazc-as', '*nazc-a', '*nazc-amos', '*nazc-áis', '*nazc-an'],
    },
  },
  pedir: {
    preterito: ['ped-í', 'ped-iste', '*pid-ió', 'ped-imos', 'ped-isteis', '*pid-ieron'],
    futuro: ['pedir-é', 'pedir-ás', 'pedir-á', 'pedir-emos', 'pedir-éis', 'pedir-án'],
    imperfecto: ['ped-ía', 'ped-ías', 'ped-ía', 'ped-íamos', 'ped-íais', 'ped-ían'],
    condicional: ['pedir-ía', 'pedir-ías', 'pedir-ía', 'pedir-íamos', 'pedir-íais', 'pedir-ían'],
    imperativo: {
      afirmativo: ['*pid-e', '*pid-a', '*pid-amos', 'pedi-d', '*pid-an'],
      negativo: ['*pid-as', '*pid-a', '*pid-amos', '*pid-áis', '*pid-an'],
    },
  },
  almorzar: {
    preterito: ['*almorc-é', 'almorz-aste', 'almorz-ó', 'almorz-amos', 'almorz-asteis', 'almorz-aron'],
    futuro: ['almorzar-é', 'almorzar-ás', 'almorzar-á', 'almorzar-emos', 'almorzar-éis', 'almorzar-án'],
    imperfecto: ['almorz-aba', 'almorz-abas', 'almorz-aba', 'almorz-ábamos', 'almorz-abais', 'almorz-aban'],
    condicional: ['almorzar-ía', 'almorzar-ías', 'almorzar-ía', 'almorzar-íamos', 'almorzar-íais', 'almorzar-ían'],
    imperativo: {
      afirmativo: ['*almuerz-a', '*almuerc-e', '*almorc-emos', 'almorza-d', '*almuerc-en'],
      negativo: ['*almuerc-es', '*almuerc-e', '*almorc-emos', '*almorc-éis', '*almuerc-en'],
    },
  },
  salir: {
    preterito: ['sal-í', 'sal-iste', 'sal-ió', 'sal-imos', 'sal-isteis', 'sal-ieron'],
    futuro: ['*saldr-é', '*saldr-ás', '*saldr-á', '*saldr-emos', '*saldr-éis', '*saldr-án'],
    imperfecto: ['sal-ía', 'sal-ías', 'sal-ía', 'sal-íamos', 'sal-íais', 'sal-ían'],
    condicional: ['*saldr-ía', '*saldr-ías', '*saldr-ía', '*saldr-íamos', '*saldr-íais', '*saldr-ían'],
    imperativo: {
      afirmativo: ['*sal', '*salg-a', '*salg-amos', 'sali-d', '*salg-an'],
      negativo: ['*salg-as', '*salg-a', '*salg-amos', '*salg-áis', '*salg-an'],
    },
  },
  volver: {
    preterito: ['volv-í', 'volv-iste', 'volv-ió', 'volv-imos', 'volv-isteis', 'volv-ieron'],
    futuro: ['volver-é', 'volver-ás', 'volver-á', 'volver-emos', 'volver-éis', 'volver-án'],
    imperfecto: ['volv-ía', 'volv-ías', 'volv-ía', 'volv-íamos', 'volv-íais', 'volv-ían'],
    condicional: ['volver-ía', 'volver-ías', 'volver-ía', 'volver-íamos', 'volver-íais', 'volver-ían'],
    imperativo: {
      afirmativo: ['*vuelv-e', '*vuelv-a', 'volv-amos', 'volve-d', '*vuelv-an'],
      negativo: ['*vuelv-as', '*vuelv-a', 'volv-amos', 'volv-áis', '*vuelv-an'],
    },
  },
  buscar: {
    preterito: ['*busqu-é', 'busc-aste', 'busc-ó', 'busc-amos', 'busc-asteis', 'busc-aron'],
    futuro: ['buscar-é', 'buscar-ás', 'buscar-á', 'buscar-emos', 'buscar-éis', 'buscar-án'],
    imperfecto: ['busc-aba', 'busc-abas', 'busc-aba', 'busc-ábamos', 'busc-abais', 'busc-aban'],
    condicional: ['buscar-ía', 'buscar-ías', 'buscar-ía', 'buscar-íamos', 'buscar-íais', 'buscar-ían'],
    imperativo: {
      afirmativo: ['busc-a', '*busqu-e', '*busqu-emos', 'busca-d', '*busqu-en'],
      negativo: ['*busqu-es', '*busqu-e', '*busqu-emos', '*busqu-éis', '*busqu-en'],
    },
  },
  estudiar: {
    preterito: ['estudi-é', 'estudi-aste', 'estudi-ó', 'estudi-amos', 'estudi-asteis', 'estudi-aron'],
    futuro: ['estudiar-é', 'estudiar-ás', 'estudiar-á', 'estudiar-emos', 'estudiar-éis', 'estudiar-án'],
    imperfecto: ['estudi-aba', 'estudi-abas', 'estudi-aba', 'estudi-ábamos', 'estudi-abais', 'estudi-aban'],
    condicional: ['estudiar-ía', 'estudiar-ías', 'estudiar-ía', 'estudiar-íamos', 'estudiar-íais', 'estudiar-ían'],
    imperativo: {
      afirmativo: ['estudi-a', 'estudi-e', 'estudi-emos', 'estudia-d', 'estudi-en'],
      negativo: ['estudi-es', 'estudi-e', 'estudi-emos', 'estudi-éis', 'estudi-en'],
    },
  },
  caminar: {
    preterito: ['camin-é', 'camin-aste', 'camin-ó', 'camin-amos', 'camin-asteis', 'camin-aron'],
    futuro: ['caminar-é', 'caminar-ás', 'caminar-á', 'caminar-emos', 'caminar-éis', 'caminar-án'],
    imperfecto: ['camin-aba', 'camin-abas', 'camin-aba', 'camin-ábamos', 'camin-abais', 'camin-aban'],
    condicional: ['caminar-ía', 'caminar-ías', 'caminar-ía', 'caminar-íamos', 'caminar-íais', 'caminar-ían'],
    imperativo: {
      afirmativo: ['camin-a', 'camin-e', 'camin-emos', 'camina-d', 'camin-en'],
      negativo: ['camin-es', 'camin-e', 'camin-emos', 'camin-éis', 'camin-en'],
    },
  },
  bailar: {
    preterito: ['bail-é', 'bail-aste', 'bail-ó', 'bail-amos', 'bail-asteis', 'bail-aron'],
    futuro: ['bailar-é', 'bailar-ás', 'bailar-á', 'bailar-emos', 'bailar-éis', 'bailar-án'],
    imperfecto: ['bail-aba', 'bail-abas', 'bail-aba', 'bail-ábamos', 'bail-abais', 'bail-aban'],
    condicional: ['bailar-ía', 'bailar-ías', 'bailar-ía', 'bailar-íamos', 'bailar-íais', 'bailar-ían'],
    imperativo: {
      afirmativo: ['bail-a', 'bail-e', 'bail-emos', 'baila-d', 'bail-en'],
      negativo: ['bail-es', 'bail-e', 'bail-emos', 'bail-éis', 'bail-en'],
    },
  },
  descansar: {
    preterito: ['descans-é', 'descans-aste', 'descans-ó', 'descans-amos', 'descans-asteis', 'descans-aron'],
    futuro: ['descansar-é', 'descansar-ás', 'descansar-á', 'descansar-emos', 'descansar-éis', 'descansar-án'],
    imperfecto: ['descans-aba', 'descans-abas', 'descans-aba', 'descans-ábamos', 'descans-abais', 'descans-aban'],
    condicional: ['descansar-ía', 'descansar-ías', 'descansar-ía', 'descansar-íamos', 'descansar-íais', 'descansar-ían'],
    imperativo: {
      afirmativo: ['descans-a', 'descans-e', 'descans-emos', 'descansa-d', 'descans-en'],
      negativo: ['descans-es', 'descans-e', 'descans-emos', 'descans-éis', 'descans-en'],
    },
  },
  romper: {
    preterito: ['romp-í', 'romp-iste', 'romp-ió', 'romp-imos', 'romp-isteis', 'romp-ieron'],
    futuro: ['romper-é', 'romper-ás', 'romper-á', 'romper-emos', 'romper-éis', 'romper-án'],
    imperfecto: ['romp-ía', 'romp-ías', 'romp-ía', 'romp-íamos', 'romp-íais', 'romp-ían'],
    condicional: ['romper-ía', 'romper-ías', 'romper-ía', 'romper-íamos', 'romper-íais', 'romper-ían'],
    imperativo: {
      afirmativo: ['romp-e', 'romp-a', 'romp-amos', 'rompe-d', 'romp-an'],
      negativo: ['romp-as', 'romp-a', 'romp-amos', 'romp-áis', 'romp-an'],
    },
  },
  cantar: {
    preterito: ['cant-é', 'cant-aste', 'cant-ó', 'cant-amos', 'cant-asteis', 'cant-aron'],
    futuro: ['cantar-é', 'cantar-ás', 'cantar-á', 'cantar-emos', 'cantar-éis', 'cantar-án'],
    imperfecto: ['cant-aba', 'cant-abas', 'cant-aba', 'cant-ábamos', 'cant-abais', 'cant-aban'],
    condicional: ['cantar-ía', 'cantar-ías', 'cantar-ía', 'cantar-íamos', 'cantar-íais', 'cantar-ían'],
    imperativo: {
      afirmativo: ['cant-a', 'cant-e', 'cant-emos', 'canta-d', 'cant-en'],
      negativo: ['cant-es', 'cant-e', 'cant-emos', 'cant-éis', 'cant-en'],
    },
  },
  preferir: {
    preterito: ['prefer-í', 'prefer-iste', '*prefir-ió', 'prefer-imos', 'prefer-isteis', '*prefir-ieron'],
    futuro: ['preferir-é', 'preferir-ás', 'preferir-á', 'preferir-emos', 'preferir-éis', 'preferir-án'],
    imperfecto: ['prefer-ía', 'prefer-ías', 'prefer-ía', 'prefer-íamos', 'prefer-íais', 'prefer-ían'],
    condicional: ['preferir-ía', 'preferir-ías', 'preferir-ía', 'preferir-íamos', 'preferir-íais', 'preferir-ían'],
    imperativo: {
      afirmativo: ['*prefier-e', '*prefier-a', '*prefir-amos', 'preferi-d', '*prefier-an'],
      negativo: ['*prefier-as', '*prefier-a', '*prefir-amos', '*prefir-áis', '*prefier-an'],
    },
  },
  olvidar: {
    preterito: ['olvid-é', 'olvid-aste', 'olvid-ó', 'olvid-amos', 'olvid-asteis', 'olvid-aron'],
    futuro: ['olvidar-é', 'olvidar-ás', 'olvidar-á', 'olvidar-emos', 'olvidar-éis', 'olvidar-án'],
    imperfecto: ['olvid-aba', 'olvid-abas', 'olvid-aba', 'olvid-ábamos', 'olvid-abais', 'olvid-aban'],
    condicional: ['olvidar-ía', 'olvidar-ías', 'olvidar-ía', 'olvidar-íamos', 'olvidar-íais', 'olvidar-ían'],
    imperativo: {
      afirmativo: ['olvid-a', 'olvid-e', 'olvid-emos', 'olvida-d', 'olvid-en'],
      negativo: ['olvid-es', 'olvid-e', 'olvid-emos', 'olvid-éis', 'olvid-en'],
    },
  },
  terminar: {
    preterito: ['termin-é', 'termin-aste', 'termin-ó', 'termin-amos', 'termin-asteis', 'termin-aron'],
    futuro: ['terminar-é', 'terminar-ás', 'terminar-á', 'terminar-emos', 'terminar-éis', 'terminar-án'],
    imperfecto: ['termin-aba', 'termin-abas', 'termin-aba', 'termin-ábamos', 'termin-abais', 'termin-aban'],
    condicional: ['terminar-ía', 'terminar-ías', 'terminar-ía', 'terminar-íamos', 'terminar-íais', 'terminar-ían'],
    imperativo: {
      afirmativo: ['termin-a', 'termin-e', 'termin-emos', 'termina-d', 'termin-en'],
      negativo: ['termin-es', 'termin-e', 'termin-emos', 'termin-éis', 'termin-en'],
    },
  },
  entrar: {
    preterito: ['entr-é', 'entr-aste', 'entr-ó', 'entr-amos', 'entr-asteis', 'entr-aron'],
    futuro: ['entrar-é', 'entrar-ás', 'entrar-á', 'entrar-emos', 'entrar-éis', 'entrar-án'],
    imperfecto: ['entr-aba', 'entr-abas', 'entr-aba', 'entr-ábamos', 'entr-abais', 'entr-aban'],
    condicional: ['entrar-ía', 'entrar-ías', 'entrar-ía', 'entrar-íamos', 'entrar-íais', 'entrar-ían'],
    imperativo: {
      afirmativo: ['entr-a', 'entr-e', 'entr-emos', 'entra-d', 'entr-en'],
      negativo: ['entr-es', 'entr-e', 'entr-emos', 'entr-éis', 'entr-en'],
    },
  },
  responder: {
    preterito: ['respond-í', 'respond-iste', 'respond-ió', 'respond-imos', 'respond-isteis', 'respond-ieron'],
    futuro: ['responder-é', 'responder-ás', 'responder-á', 'responder-emos', 'responder-éis', 'responder-án'],
    imperfecto: ['respond-ía', 'respond-ías', 'respond-ía', 'respond-íamos', 'respond-íais', 'respond-ían'],
    condicional: ['responder-ía', 'responder-ías', 'responder-ía', 'responder-íamos', 'responder-íais', 'responder-ían'],
    imperativo: {
      afirmativo: ['respond-e', 'respond-a', 'respond-amos', 'responde-d', 'respond-an'],
      negativo: ['respond-as', 'respond-a', 'respond-amos', 'respond-áis', 'respond-an'],
    },
  },
  tocar: {
    preterito: ['*toqu-é', 'toc-aste', 'toc-ó', 'toc-amos', 'toc-asteis', 'toc-aron'],
    futuro: ['tocar-é', 'tocar-ás', 'tocar-á', 'tocar-emos', 'tocar-éis', 'tocar-án'],
    imperfecto: ['toc-aba', 'toc-abas', 'toc-aba', 'toc-ábamos', 'toc-abais', 'toc-aban'],
    condicional: ['tocar-ía', 'tocar-ías', 'tocar-ía', 'tocar-íamos', 'tocar-íais', 'tocar-ían'],
    imperativo: {
      afirmativo: ['toc-a', '*toqu-e', '*toqu-emos', 'toca-d', '*toqu-en'],
      negativo: ['*toqu-es', '*toqu-e', '*toqu-emos', '*toqu-éis', '*toqu-en'],
    },
  },
  practicar: {
    preterito: ['*practiqu-é', 'practic-aste', 'practic-ó', 'practic-amos', 'practic-asteis', 'practic-aron'],
    futuro: ['practicar-é', 'practicar-ás', 'practicar-á', 'practicar-emos', 'practicar-éis', 'practicar-án'],
    imperfecto: ['practic-aba', 'practic-abas', 'practic-aba', 'practic-ábamos', 'practic-abais', 'practic-aban'],
    condicional: ['practicar-ía', 'practicar-ías', 'practicar-ía', 'practicar-íamos', 'practicar-íais', 'practicar-ían'],
    imperativo: {
      afirmativo: ['practic-a', '*practiqu-e', '*practiqu-emos', 'practica-d', '*practiqu-en'],
      negativo: ['*practiqu-es', '*practiqu-e', '*practiqu-emos', '*practiqu-éis', '*practiqu-en'],
    },
  },
  preparar: {
    preterito: ['prepar-é', 'prepar-aste', 'prepar-ó', 'prepar-amos', 'prepar-asteis', 'prepar-aron'],
    futuro: ['preparar-é', 'preparar-ás', 'preparar-á', 'preparar-emos', 'preparar-éis', 'preparar-án'],
    imperfecto: ['prepar-aba', 'prepar-abas', 'prepar-aba', 'prepar-ábamos', 'prepar-abais', 'prepar-aban'],
    condicional: ['preparar-ía', 'preparar-ías', 'preparar-ía', 'preparar-íamos', 'preparar-íais', 'preparar-ían'],
    imperativo: {
      afirmativo: ['prepar-a', 'prepar-e', 'prepar-emos', 'prepara-d', 'prepar-en'],
      negativo: ['prepar-es', 'prepar-e', 'prepar-emos', 'prepar-éis', 'prepar-en'],
    },
  },
  limpiar: {
    preterito: ['limpi-é', 'limpi-aste', 'limpi-ó', 'limpi-amos', 'limpi-asteis', 'limpi-aron'],
    futuro: ['limpiar-é', 'limpiar-ás', 'limpiar-á', 'limpiar-emos', 'limpiar-éis', 'limpiar-án'],
    imperfecto: ['limpi-aba', 'limpi-abas', 'limpi-aba', 'limpi-ábamos', 'limpi-abais', 'limpi-aban'],
    condicional: ['limpiar-ía', 'limpiar-ías', 'limpiar-ía', 'limpiar-íamos', 'limpiar-íais', 'limpiar-ían'],
    imperativo: {
      afirmativo: ['limpi-a', 'limpi-e', 'limpi-emos', 'limpia-d', 'limpi-en'],
      negativo: ['limpi-es', 'limpi-e', 'limpi-emos', 'limpi-éis', 'limpi-en'],
    },
  },
  viajar: {
    preterito: ['viaj-é', 'viaj-aste', 'viaj-ó', 'viaj-amos', 'viaj-asteis', 'viaj-aron'],
    futuro: ['viajar-é', 'viajar-ás', 'viajar-á', 'viajar-emos', 'viajar-éis', 'viajar-án'],
    imperfecto: ['viaj-aba', 'viaj-abas', 'viaj-aba', 'viaj-ábamos', 'viaj-abais', 'viaj-aban'],
    condicional: ['viajar-ía', 'viajar-ías', 'viajar-ía', 'viajar-íamos', 'viajar-íais', 'viajar-ían'],
    imperativo: {
      afirmativo: ['viaj-a', 'viaj-e', 'viaj-emos', 'viaja-d', 'viaj-en'],
      negativo: ['viaj-es', 'viaj-e', 'viaj-emos', 'viaj-éis', 'viaj-en'],
    },
  },
  compartir: {
    preterito: ['compart-í', 'compart-iste', 'compart-ió', 'compart-imos', 'compart-isteis', 'compart-ieron'],
    futuro: ['compartir-é', 'compartir-ás', 'compartir-á', 'compartir-emos', 'compartir-éis', 'compartir-án'],
    imperfecto: ['compart-ía', 'compart-ías', 'compart-ía', 'compart-íamos', 'compart-íais', 'compart-ían'],
    condicional: ['compartir-ía', 'compartir-ías', 'compartir-ía', 'compartir-íamos', 'compartir-íais', 'compartir-ían'],
    imperativo: {
      afirmativo: ['compart-e', 'compart-a', 'compart-amos', 'comparti-d', 'compart-an'],
      negativo: ['compart-as', 'compart-a', 'compart-amos', 'compart-áis', 'compart-an'],
    },
  },
  explicar: {
    preterito: ['*expliqu-é', 'explic-aste', 'explic-ó', 'explic-amos', 'explic-asteis', 'explic-aron'],
    futuro: ['explicar-é', 'explicar-ás', 'explicar-á', 'explicar-emos', 'explicar-éis', 'explicar-án'],
    imperfecto: ['explic-aba', 'explic-abas', 'explic-aba', 'explic-ábamos', 'explic-abais', 'explic-aban'],
    condicional: ['explicar-ía', 'explicar-ías', 'explicar-ía', 'explicar-íamos', 'explicar-íais', 'explicar-ían'],
    imperativo: {
      afirmativo: ['explic-a', '*expliqu-e', '*expliqu-emos', 'explica-d', '*expliqu-en'],
      negativo: ['*expliqu-es', '*expliqu-e', '*expliqu-emos', '*expliqu-éis', '*expliqu-en'],
    },
  },
  conseguir: {
    preterito: ['consegu-í', 'consegu-iste', '*consigu-ió', 'consegu-imos', 'consegu-isteis', '*consigu-ieron'],
    futuro: ['conseguir-é', 'conseguir-ás', 'conseguir-á', 'conseguir-emos', 'conseguir-éis', 'conseguir-án'],
    imperfecto: ['consegu-ía', 'consegu-ías', 'consegu-ía', 'consegu-íamos', 'consegu-íais', 'consegu-ían'],
    condicional: ['conseguir-ía', 'conseguir-ías', 'conseguir-ía', 'conseguir-íamos', 'conseguir-íais', 'conseguir-ían'],
    imperativo: {
      afirmativo: ['*consigu-e', '*consig-a', '*consig-amos', 'consegui-d', '*consig-an'],
      negativo: ['*consig-as', '*consig-a', '*consig-amos', '*consig-áis', '*consig-an'],
    },
  },
  repetir: {
    preterito: ['repet-í', 'repet-iste', '*repit-ió', 'repet-imos', 'repet-isteis', '*repit-ieron'],
    futuro: ['repetir-é', 'repetir-ás', 'repetir-á', 'repetir-emos', 'repetir-éis', 'repetir-án'],
    imperfecto: ['repet-ía', 'repet-ías', 'repet-ía', 'repet-íamos', 'repet-íais', 'repet-ían'],
    condicional: ['repetir-ía', 'repetir-ías', 'repetir-ía', 'repetir-íamos', 'repetir-íais', 'repetir-ían'],
    imperativo: {
      afirmativo: ['*repit-e', '*repit-a', '*repit-amos', 'repeti-d', '*repit-an'],
      negativo: ['*repit-as', '*repit-a', '*repit-amos', '*repit-áis', '*repit-an'],
    },
  },
};

// =========================================================================
// Where the words come from
// =========================================================================
// The words live in localStorage and are read from there on every load.
// The DEFAULT_* data above is only a fallback: when nothing usable is saved
// (first visit, cleared storage, or damaged data) it is copied into
// localStorage so later loads - and any edits made to the saved copy - use
// the stored words.
const WORDS_STORAGE_KEY = 'spanish-flashcards:words';

const isPair = (w) => Array.isArray(w) && w.length === 2 && w.every((s) => typeof s === 'string');
const isCategoryList = (list, field) =>
  Array.isArray(list) &&
  list.length > 0 &&
  list.every(
    (c) =>
      c &&
      typeof c.key === 'string' &&
      typeof c.title === 'string' &&
      typeof c.emoji === 'string' &&
      Array.isArray(c[field]) &&
      c[field].every(isPair),
  );

// Is this saved object complete enough to run the app on?
function wordDataIsValid(data) {
  if (!data || typeof data !== 'object') return false;
  const { verbs: v, verbTenses: vt, nounCategories: nc, adjectiveCategories: ac } = data;
  return (
    Array.isArray(v) &&
    v.length > 0 &&
    v.every((r) => Array.isArray(r) && r.length === 10 && r.every((s) => typeof s === 'string')) &&
    vt &&
    typeof vt === 'object' &&
    isCategoryList(nc, 'nouns') &&
    isCategoryList(ac, 'adjectives')
  );
}

// Grammar words: [english, spanish, Spanish example (target word between *stars*), English example].
const DEFAULT_GRAMMAR_CATEGORIES = [
  {
    emoji: '🙋',
    title: 'Subject Pronouns',
    key: 'subject',
    words: [
      ['I', 'yo', '*Yo* hablo español.', 'I speak Spanish.'],
      ['you (informal)', 'tú', '¿*Tú* tienes hambre?', 'Are you hungry?'],
      ['you (formal)', 'usted', '¿*Usted* es el doctor?', 'Are you the doctor?'],
      ['he', 'él', '*Él* trabaja hoy.', 'He works today.'],
      ['she', 'ella', '*Ella* canta muy bien.', 'She sings very well.'],
      ['we', 'nosotros', '*Nosotros* vivimos aquí.', 'We live here.'],
      ['you all (Spain)', 'vosotros', '¿*Vosotros* venís mañana?', 'Are you all coming tomorrow?'],
      ['they (m.)', 'ellos', '*Ellos* juegan al fútbol.', 'They play football.'],
      ['they (f.)', 'ellas', '*Ellas* estudian mucho.', 'They study a lot.'],
      ['you all (formal / Latin America)', 'ustedes', '¿*Ustedes* quieren café?', 'Do you all want coffee?'],
    ],
  },
  {
    emoji: '🔁',
    title: 'Reflexive Pronouns',
    key: 'reflexive',
    words: [
      ['myself', 'me', 'Yo *me* lavo las manos.', 'I wash my hands.'],
      ['yourself (informal)', 'te', 'Tú *te* levantas temprano.', 'You get up early.'],
      ['himself / herself / yourself (formal)', 'se', 'Ella *se* peina.', 'She combs her hair.'],
      ['ourselves', 'nos', 'Nosotros *nos* vestimos.', 'We get dressed.'],
      ['yourselves (Spain)', 'os', 'Vosotros *os* sentáis aquí.', 'You all sit here.'],
      ['themselves', 'se', 'Ellos *se* duchan.', 'They take a shower.'],
    ],
  },
  {
    emoji: '🎯',
    title: 'Object Pronouns',
    key: 'object',
    words: [
      ['me', 'me', 'Ella *me* ve.', 'She sees me.'],
      ['you (informal)', 'te', 'Yo *te* llamo.', 'I call you.'],
      ['him / it (m.)', 'lo', 'Yo *lo* veo.', 'I see him.'],
      ['her / it (f.)', 'la', 'Yo *la* conozco.', 'I know her.'],
      ['us', 'nos', 'Ellos *nos* esperan.', 'They wait for us.'],
      ['you all (Spain)', 'os', 'Yo *os* escucho.', 'I listen to you all.'],
      ['them (m.)', 'los', 'Yo *los* compro.', 'I buy them.'],
      ['them (f.)', 'las', 'Yo *las* tengo.', 'I have them.'],
      ['to him / to her / to you', 'le', 'Yo *le* doy el libro.', 'I give him the book.'],
      ['to them / to you all', 'les', 'Yo *les* hablo.', 'I talk to them.'],
    ],
  },
  {
    emoji: '📍',
    title: 'Prepositions',
    key: 'prepositions',
    words: [
      ['to / at', 'a', 'Voy *a* la escuela.', 'I go to school.'],
      ['of / from', 'de', 'Es el libro *de* Ana.', 'It is Ana\'s book.'],
      ['in / on', 'en', 'Está *en* la mesa.', 'It is on the table.'],
      ['with', 'con', 'Café *con* leche.', 'Coffee with milk.'],
      ['without', 'sin', 'Té *sin* azúcar.', 'Tea without sugar.'],
      ['for / in order to', 'para', 'Es un regalo *para* ti.', 'It is a gift for you.'],
      ['for / by / through', 'por', 'Gracias *por* todo.', 'Thank you for everything.'],
      ['on top of / about', 'sobre', 'El libro está *sobre* la mesa.', 'The book is on the table.'],
      ['between', 'entre', 'Estoy *entre* dos amigos.', 'I am between two friends.'],
      ['until', 'hasta', 'Trabajo *hasta* las cinco.', 'I work until five.'],
      ['since / from', 'desde', 'Espero *desde* las ocho.', 'I have been waiting since eight.'],
      ['toward', 'hacia', 'Camino *hacia* el parque.', 'I walk toward the park.'],
      ['under', 'debajo de', 'El perro está *debajo de* la mesa.', 'The dog is under the table.'],
      ['before', 'antes de', 'Como *antes de* salir.', 'I eat before leaving.'],
      ['after', 'después de', 'Estudio *después de* cenar.', 'I study after dinner.'],
    ],
  },
  {
    emoji: '👜',
    title: 'Possessives',
    key: 'possessives',
    words: [
      ['my', 'mi', 'Esta es *mi* casa.', 'This is my house.'],
      ['my (plural)', 'mis', 'Estos son *mis* amigos.', 'These are my friends.'],
      ['your (informal)', 'tu', '¿Dónde está *tu* libro?', 'Where is your book?'],
      ['your (informal, plural)', 'tus', '¿Dónde están *tus* llaves?', 'Where are your keys?'],
      ['his / her / their / your (formal)', 'su', 'Ella ama a *su* perro.', 'She loves her dog.'],
      ['his / her / their (plural)', 'sus', '*Sus* hijos son altos.', 'Her children are tall.'],
      ['our (m.)', 'nuestro', '*Nuestro* coche es rojo.', 'Our car is red.'],
      ['our (f.)', 'nuestra', '*Nuestra* casa es grande.', 'Our house is big.'],
      ['your (Spain, plural)', 'vuestro', '¿Dónde está *vuestro* profesor?', 'Where is your teacher?'],
      ['mine', 'mío', 'Ese libro es *mío*.', 'That book is mine.'],
      ['yours (informal)', 'tuyo', '¿Es *tuyo* este bolso?', 'Is this bag yours?'],
    ],
  },
  {
    emoji: '👉',
    title: 'This & That',
    key: 'demonstratives',
    words: [
      ['this (m.)', 'este', '*Este* libro es nuevo.', 'This book is new.'],
      ['this (f.)', 'esta', '*Esta* casa es grande.', 'This house is big.'],
      ['these (m.)', 'estos', '*Estos* zapatos son caros.', 'These shoes are expensive.'],
      ['these (f.)', 'estas', '*Estas* flores son bonitas.', 'These flowers are pretty.'],
      ['that (m.)', 'ese', '*Ese* chico es mi hermano.', 'That boy is my brother.'],
      ['that (f.)', 'esa', '*Esa* mujer es doctora.', 'That woman is a doctor.'],
      ['those (m.)', 'esos', '*Esos* niños juegan.', 'Those children are playing.'],
      ['those (f.)', 'esas', '*Esas* sillas son nuevas.', 'Those chairs are new.'],
      ['that over there (m.)', 'aquel', '*Aquel* edificio es antiguo.', 'That building over there is old.'],
      ['that over there (f.)', 'aquella', '*Aquella* montaña es alta.', 'That mountain over there is tall.'],
      ['this (thing)', 'esto', '¿Qué es *esto*?', 'What is this?'],
      ['that (thing)', 'eso', '*Eso* es verdad.', 'That is true.'],
    ],
  },
  {
    emoji: '❓',
    title: 'Question Words',
    key: 'questions',
    words: [
      ['what', 'qué', '¿*Qué* quieres?', 'What do you want?'],
      ['who', 'quién', '¿*Quién* es ella?', 'Who is she?'],
      ['when', 'cuándo', '¿*Cuándo* llegas?', 'When do you arrive?'],
      ['where', 'dónde', '¿*Dónde* vives?', 'Where do you live?'],
      ['where to', 'adónde', '¿*Adónde* vas?', 'Where are you going?'],
      ['how', 'cómo', '¿*Cómo* estás?', 'How are you?'],
      ['why', 'por qué', '¿*Por qué* lloras?', 'Why are you crying?'],
      ['how much', 'cuánto', '¿*Cuánto* cuesta?', 'How much does it cost?'],
      ['how many', 'cuántos', '¿*Cuántos* años tienes?', 'How old are you?'],
      ['which', 'cuál', '¿*Cuál* prefieres?', 'Which one do you prefer?'],
    ],
  },
  {
    emoji: '🔗',
    title: 'Connectors',
    key: 'connectors',
    words: [
      ['and', 'y', 'Pan *y* queso.', 'Bread and cheese.'],
      ['or', 'o', '¿Té *o* café?', 'Tea or coffee?'],
      ['but', 'pero', 'Quiero ir, *pero* estoy cansado.', 'I want to go, but I am tired.'],
      ['because', 'porque', 'Como *porque* tengo hambre.', 'I eat because I am hungry.'],
      ['if', 'si', '*Si* llueve, me quedo.', 'If it rains, I stay.'],
      ['when', 'cuando', 'Canto *cuando* estoy feliz.', 'I sing when I am happy.'],
      ['although', 'aunque', '*Aunque* llueve, salgo.', 'Although it rains, I go out.'],
      ['so / then', 'entonces', '*Entonces*, vamos.', 'So, let\'s go.'],
      ['that is why', 'por eso', 'Estoy enfermo, *por eso* no voy.', 'I am ill, that is why I am not going.'],
      ['that / which', 'que', 'Creo *que* sí.', 'I think so.'],
      ['while', 'mientras', 'Leo *mientras* como.', 'I read while I eat.'],
      ['neither / nor', 'ni', 'No como carne *ni* pescado.', 'I eat neither meat nor fish.'],
    ],
  },
  {
    emoji: '⏰',
    title: 'Time Adverbs',
    key: 'timeadverbs',
    words: [
      ['today', 'hoy', '*Hoy* hace sol.', 'Today it is sunny.'],
      ['yesterday', 'ayer', '*Ayer* llovió.', 'Yesterday it rained.'],
      ['tomorrow', 'mañana', 'Te veo *mañana*.', 'I will see you tomorrow.'],
      ['now', 'ahora', '*Ahora* estoy ocupado.', 'Now I am busy.'],
      ['always', 'siempre', '*Siempre* llego a tiempo.', 'I always arrive on time.'],
      ['never', 'nunca', '*Nunca* fumo.', 'I never smoke.'],
      ['sometimes', 'a veces', '*A veces* camino al trabajo.', 'Sometimes I walk to work.'],
      ['already', 'ya', '*Ya* terminé.', 'I already finished.'],
      ['still / yet', 'todavía', '*Todavía* tengo hambre.', 'I am still hungry.'],
      ['soon', 'pronto', 'Llego *pronto*.', 'I will arrive soon.'],
    ],
  },
  {
    emoji: '🧭',
    title: 'Place & Manner',
    key: 'placemanner',
    words: [
      ['here', 'aquí', 'Vivo *aquí*.', 'I live here.'],
      ['there', 'allí', 'El banco está *allí*.', 'The bank is over there.'],
      ['near', 'cerca', 'Mi casa está *cerca*.', 'My house is near.'],
      ['far', 'lejos', 'La playa está *lejos*.', 'The beach is far.'],
      ['above', 'encima', 'El pájaro está *encima* del árbol.', 'The bird is above the tree.'],
      ['below', 'debajo', 'Los zapatos están *debajo*.', 'The shoes are below.'],
      ['inside', 'adentro', 'Los niños están *adentro*.', 'The children are inside.'],
      ['outside', 'afuera', 'Hace frío *afuera*.', 'It is cold outside.'],
      ['opposite / across', 'enfrente', 'El banco está *enfrente*.', 'The bank is across the street.'],
      ['well', 'bien', 'Hablas *bien*.', 'You speak well.'],
      ['badly', 'mal', 'Duermo *mal*.', 'I sleep badly.'],
      ['quickly', 'rápido', 'Él corre *rápido*.', 'He runs fast.'],
      ['slowly', 'despacio', 'Habla *despacio*, por favor.', 'Speak slowly, please.'],
      ['also / too', 'también', 'Yo *también* quiero.', 'I want it too.'],
      ['very', 'muy', 'Es *muy* alto.', 'He is very tall.'],
    ],
  },
  {
    emoji: '⚖️',
    title: 'Quantities',
    key: 'quantities',
    words: [
      ['a lot', 'mucho', 'Tengo *mucho* trabajo.', 'I have a lot of work.'],
      ['little / few', 'poco', 'Tengo *poco* tiempo.', 'I have little time.'],
      ['all / everything', 'todo', '*Todo* está listo.', 'Everything is ready.'],
      ['nothing', 'nada', 'No quiero *nada*.', 'I do not want anything.'],
      ['something', 'algo', 'Quiero *algo* de beber.', 'I want something to drink.'],
      ['someone', 'alguien', '*Alguien* llama a la puerta.', 'Someone is knocking at the door.'],
      ['no one', 'nadie', '*Nadie* sabe.', 'No one knows.'],
      ['more', 'más', 'Quiero *más* agua.', 'I want more water.'],
      ['less', 'menos', 'Tengo *menos* dinero.', 'I have less money.'],
      ['some', 'algunos', '*Algunos* amigos vienen.', 'Some friends are coming.'],
      ['each / every', 'cada', '*Cada* día estudio.', 'I study every day.'],
      ['enough', 'bastante', 'Tengo *bastante* comida.', 'I have enough food.'],
      ['both', 'ambos', '*Ambos* son médicos.', 'Both are doctors.'],
      ['another / other', 'otro', 'Quiero *otro* café.', 'I want another coffee.'],
    ],
  },
  {
    emoji: '📰',
    title: 'Articles',
    key: 'articles',
    words: [
      ['the (m. sing.)', 'el', '*El* perro ladra.', 'The dog barks.'],
      ['the (f. sing.)', 'la', '*La* casa es azul.', 'The house is blue.'],
      ['the (m. pl.)', 'los', '*Los* niños juegan.', 'The children play.'],
      ['the (f. pl.)', 'las', '*Las* flores son rojas.', 'The flowers are red.'],
      ['a (m.)', 'un', 'Tengo *un* gato.', 'I have a cat.'],
      ['a (f.)', 'una', 'Quiero *una* manzana.', 'I want an apple.'],
      ['some (m.)', 'unos', 'Compro *unos* libros.', 'I buy some books.'],
      ['some (f.)', 'unas', 'Veo *unas* flores.', 'I see some flowers.'],
      ['to the', 'al', 'Voy *al* parque.', 'I go to the park.'],
      ['of the / from the', 'del', 'Es el libro *del* profesor.', 'It is the teacher\'s book.'],
    ],
  },
];

const NOUN_DATA_VERSION = 3; // bump when DEFAULT_NOUN_CATEGORIES is reorganised
const ADJECTIVE_DATA_VERSION = 2; // same for DEFAULT_ADJECTIVE_CATEGORIES

function loadWordData() {
  try {
    const saved = JSON.parse(localStorage.getItem(WORDS_STORAGE_KEY));
    if (wordDataIsValid(saved)) {
      // Newer built-in noun / adjective categories replace the saved copy (they can't be edited in the app yet).
      const stale = {};
      if ((saved.nounVersion || 1) < NOUN_DATA_VERSION) {
        stale.previousNouns = saved.nounCategories;
        saved.nounCategories = DEFAULT_NOUN_CATEGORIES;
        saved.nounVersion = NOUN_DATA_VERSION;
      }
      if ((saved.adjectiveVersion || 1) < ADJECTIVE_DATA_VERSION) {
        stale.previousAdjectives = saved.adjectiveCategories;
        saved.adjectiveCategories = DEFAULT_ADJECTIVE_CATEGORIES;
        saved.adjectiveVersion = ADJECTIVE_DATA_VERSION;
      }
      if (Object.keys(stale).length) {
        try {
          localStorage.setItem(WORDS_STORAGE_KEY, JSON.stringify(saved));
        } catch (error) {
          /* storage full: the new words still load for this visit */
        }
        return { data: saved, source: 'storage', ...stale };
      }
      return { data: saved, source: 'storage' };
    }
  } catch (error) {
    /* missing, unreadable or storage blocked: use the built-in words */
  }
  const data = {
    version: 1,
    nounVersion: NOUN_DATA_VERSION,
    adjectiveVersion: ADJECTIVE_DATA_VERSION,
    verbs: DEFAULT_VERBS,
    verbTenses: DEFAULT_VERB_TENSES,
    nounCategories: DEFAULT_NOUN_CATEGORIES,
    adjectiveCategories: DEFAULT_ADJECTIVE_CATEGORIES,
  };
  try {
    localStorage.setItem(WORDS_STORAGE_KEY, JSON.stringify(data));
  } catch (error) {
    /* private mode / storage full: the app still runs from the built-in words */
  }
  return { data, source: 'built-in' };
}

const WORDS = loadWordData();
if (!Array.isArray(WORDS.data.removedVerbs)) WORDS.data.removedVerbs = [];
const verbs = WORDS.data.verbs;
const verbTenses = WORDS.data.verbTenses;
const nounCategories = WORDS.data.nounCategories;
const adjectiveCategories = WORDS.data.adjectiveCategories;
// Flattened views of every noun / adjective across the categories.
const nouns = nounCategories.flatMap((category) => category.nouns);
const adjectives = adjectiveCategories.flatMap((category) => category.adjectives);
const grammarCategories = DEFAULT_GRAMMAR_CATEGORIES;

// =========================================================================
// Application state
// =========================================================================

const state = {
  category: null,
  selectedCategories: [], // category keys ticked in the nouns / adjectives menu
  language: null,
  deck: [],
  index: 0,
  activeIndex: 0, // which of state.slots is currently on top / interactive
  busy: false,
  sessionId: 0, // bumped by every startSession(), to ignore stale timers
  tense: 'all', // verbs only: 'all' | 'preterito' | 'futuro' | 'imperfecto' | 'condicional' | 'imperativo'
  pronoun: 'yo', // chosen with the pronoun toggle buttons (the "Everything" tense only)
  thirdPair: ['él', 'ellos'], // the pronouns showing in the shared third-person row
  imperativePronoun: 'tú', // the pronoun the Imperativo row is showing
  practiceMode: 'all', // 'all' | 'practice' | 'known'
  regularity: 'both', // 'regular' | 'both' | 'irregular' (verbs only)
  confident: [], // cards swiped right this session
  inconfident: [], // cards swiped left this session
};

const COLOR_CYCLE = ['red', 'green', 'blue', 'purple'];
// CSS variables, so the card titles follow the chosen theme.
const ACCENT_COLORS = {
  red: 'var(--accent-red)',
  green: 'var(--accent-green)',
  blue: 'var(--accent-blue)',
  purple: 'var(--accent-purple)',
};

// Colour cycling is derived from a card's position in the deck rather than
// a running counter, so the "next" card can be pre-rendered with its final
// colour already correct.
function colorForIndex(index) {
  return ACCENT_COLORS[COLOR_CYCLE[index % COLOR_CYCLE.length]];
}

function makeSlot(rootEl) {
  return {
    root: rootEl,
    inner: rootEl.querySelector('.flip-card-inner'),
    front: rootEl.querySelector('.card-front'),
    back: rootEl.querySelector('.card-back'),
  };
}

const el = {
  setupScreen: document.getElementById('setup-screen'),
  sessionScreen: document.getElementById('session-screen'),
  completeScreen: document.getElementById('complete-screen'),
  challengeScreen: document.getElementById('challenge-screen'),
  stepHome: document.getElementById('step-home'),
  stepChMap: document.getElementById('step-ch-map'),
  stepChShop: document.getElementById('step-ch-shop'),
  stepLearn: document.getElementById('step-learn'),
  stepCategory: document.getElementById('step-category'),
  stepVocab: document.getElementById('step-vocab'),
  categoryGrid: document.getElementById('vv-categories'),
  selectAllButton: document.getElementById('select-all-button'),
  vocabImprove: document.getElementById('vv-improve'),
  vocabKnown: document.getElementById('vv-known'),
  vocabGoButton: document.getElementById('vocab-go-button'),
  languageGoButton: document.getElementById('language-go-button'),
  stepVerbs: document.getElementById('step-verbs'),
  stepOptions: document.getElementById('step-options'),
  stepCustomise: document.getElementById('step-customise'),
  goButton: document.getElementById('go-button'),
  improveCard: document.getElementById('improve-card'),
  knownCard: document.getElementById('known-card'),
  stepLanguage: document.getElementById('step-language'),
  progress: document.getElementById('progress'),
  completeCount: document.getElementById('complete-count'),
  restartButton: document.getElementById('restart-button'),
  replayButton: document.getElementById('replay-button'),
  stackCard: document.getElementById('stack-card'),
  setupBackButton: document.getElementById('setup-back-button'),
  sessionBackButton: document.getElementById('session-back-button'),
  pronounGroup: document.getElementById('pronoun-group'),
  pronounButtons: document.querySelectorAll('#pronoun-group .segmented-btn'),
  confidenceBar: document.getElementById('confidence-bar'),
  barRed: document.getElementById('bar-red'),
  barGreen: document.getElementById('bar-green'),
  confidenceCaption: document.getElementById('confidence-caption'),
  practiceSection: document.getElementById('practice-section'),
  practiceScroll: document.getElementById('practice-scroll'),
  practiceBody: document.getElementById('practice-body'),
  practiceEmpty: document.getElementById('practice-empty'),
};

// Two physical card elements that swap the "active" (top, interactive) and
// "next" (underneath, already rendered) roles - see promoteNextToActive().
state.slots = [
  makeSlot(document.getElementById('card-a')),
  makeSlot(document.getElementById('card-b')),
];

function activeSlot() {
  return state.slots[state.activeIndex];
}
function nextSlot() {
  return state.slots[1 - state.activeIndex];
}

// =========================================================================
// Practice history (localStorage)
// =========================================================================
// One JSON document holds an independent history per vocabulary deck, so
// other decks can be added later without touching the verb history:
//
//   {
//     "version": 1,
//     "decks": {
//       "spanish-verbs": {
//         "needsPractice": ["hablar", "tener", ...],
//         "confident": ["comer", ...],
//         "updatedAt": "2026-12-17T10:00:00.000Z"
//       }
//     }
//   }
//
// A card's id is stable (for verbs, the infinitive). Every verb tense is
// its own deck ("spanish-verbs-futuro" ...), and so is every noun and
// adjective category ("spanish-nouns:colours", "spanish-adjectives:size").
// Each deck keeps the words whose LAST result was a swipe left
// (needsPractice) and a swipe right (confident), so a category card can
// show how its words stand.

const STORAGE_KEY = 'spanish-flashcards:progress';
// Each verb tense keeps its own independent history. "all" is the full
// table with every tense and keeps the original id.
const VERB_DECK_IDS = {
  all: 'spanish-verbs',
  presente: 'spanish-verbs-presente',
  preterito: 'spanish-verbs-preterito',
  futuro: 'spanish-verbs-futuro',
  imperfecto: 'spanish-verbs-imperfecto',
  condicional: 'spanish-verbs-condicional',
  imperativo: 'spanish-verbs-imperativo',
};

function emptyProgress() {
  return { version: 1, decks: {} };
}

function loadProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyProgress();
    const data = JSON.parse(raw);
    if (!data || typeof data !== 'object' || typeof data.decks !== 'object')
      return emptyProgress();
    return data;
  } catch (error) {
    return emptyProgress(); // storage blocked or corrupt: carry on without history
  }
}

function saveProgress(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (error) {
    /* storage full or unavailable - practice still works, just unsaved */
  }
}


// After the noun categories were reorganised: a word that was already
// confident in any old category starts out confident in every category it
// newly landed in; everything else keeps its old results.
function migrateVocabProgress(previous, categories, field, prefix, deckPrefix) {
  const progress = loadProgress();
  const deckOf = (key) => `${deckPrefix}:${key}`;
  const idOf = (e) => `${prefix}${e[0]}|${e[1]}`;
  const known = new Set();
  previous.forEach((c) => {
    const d = progress.decks[deckOf(c.key)];
    if (d && Array.isArray(d.confident)) d.confident.forEach((id) => known.add(id));
  });
  if (!known.size) return;
  // A word whose Spanish was corrected keeps its confidence.
  const idsNow = new Set(categories.flatMap((c) => c[field].map(idOf)));
  const renamed = new Map();
  previous.forEach((c) =>
    c[field].forEach((e) => {
      if (!idsNow.has(idOf(e)) && known.has(idOf(e))) renamed.set(e[0], true);
    }),
  );
  categories.forEach((c) =>
    c[field].forEach((e) => {
      if (renamed.has(e[0])) known.add(idOf(e));
    }),
  );
  categories.forEach((c) => {
    const before = new Set(
      (previous.find((o) => o.key === c.key) || { [field]: [] })[field].map(idOf),
    );
    const valid = Array.from(new Set(c[field].map(idOf)));
    const seeded = valid.filter((id) => !before.has(id) && known.has(id));
    const deck = progress.decks[deckOf(c.key)];
    if (!deck && !seeded.length) return;
    const target = deck || (progress.decks[deckOf(c.key)] = {});
    const sure = new Set([...(Array.isArray(target.confident) ? target.confident : []), ...seeded]);
    target.confident = valid.filter((id) => sure.has(id));
    target.needsPractice = valid.filter((id) => !sure.has(id));
    target.updatedAt = new Date().toISOString();
  });
  saveProgress(progress);
}
if (WORDS.previousNouns)
  migrateVocabProgress(WORDS.previousNouns, nounCategories, 'nouns', 'noun:', 'spanish-nouns');
if (WORDS.previousAdjectives)
  migrateVocabProgress(WORDS.previousAdjectives, adjectiveCategories, 'adjectives', 'adjective:', 'spanish-adjectives');

// Which word ids belong to a deck (used to seed it and to measure progress).
function deckValidIds(deckId) {
  if (deckId.startsWith('spanish-verbs')) {
    const imperative = deckId === VERB_DECK_IDS.imperativo;
    return Array.from(
      new Set(
        verbs
          .filter((entry) => !imperative || (verbTenses[entry[0]] && verbTenses[entry[0]].imperativo))
          .map((entry) => entry[0]),
      ),
    );
  }
  const match = /^spanish-(nouns|adjectives|grammar):(.+)$/.exec(deckId);
  if (!match) return [];
  const kind = match[1];
  const category = VOCAB_KINDS[kind].categories().find((c) => c.key === match[2]);
  if (!category) return [];
  return Array.from(new Set(VOCAB_KINDS[kind].items(category).map((e) => vocabCardId(kind, e))));
}

// A word counts as "needs practice" until it has been swiped right: one
// that has never been swiped (or was added to the data later) is in the
// practice list too. Progress is measured against every word in the deck.
function deckStats(deckId, progress = loadProgress()) {
  const valid = deckValidIds(deckId);
  const deck = progress.decks[deckId];
  const sure = new Set(deck && Array.isArray(deck.confident) ? deck.confident : []);
  const confident = valid.filter((id) => sure.has(id)).length;
  return {
    total: valid.length,
    confident,
    needs: valid.length - confident,
    practised: Boolean(deck), // false until the first swipe in this deck
  };
}

// Words swiped right (correct) the last time they came up.
function deckKnownIds(deckId, progress = loadProgress()) {
  const deck = progress.decks[deckId];
  const sure = new Set(deck && Array.isArray(deck.confident) ? deck.confident : []);
  return new Set(deckValidIds(deckId).filter((id) => sure.has(id)));
}

function deckNeedsIds(deckId, progress = loadProgress()) {
  const deck = progress.decks[deckId];
  const sure = new Set(deck && Array.isArray(deck.confident) ? deck.confident : []);
  return new Set(deckValidIds(deckId).filter((id) => !sure.has(id)));
}

// A verb is irregular in a deck if any of that deck's forms carry the
// irregular "*" marker: for "Everything" any form in any tense, for a single
// tense just that tense's forms.
const isStarred = (form) => typeof form === 'string' && form.startsWith('*');
function verbIsIrregular(infinitive, tense) {
  const tenses = verbTenses[infinitive];
  const inTense = (key) => {
    const data = tenses && tenses[key];
    if (!data) return false;
    return key === 'imperativo'
      ? data.afirmativo.some(isStarred) || data.negativo.some(isStarred)
      : data.some(isStarred);
  };
  const inPresent = verbs.some((row) => row[0] === infinitive && row.slice(2).some(isStarred));
  if (tense === 'presente') return inPresent;
  if (tense !== 'all') return inTense(tense);
  return inPresent || ['preterito', 'futuro', 'imperfecto', 'condicional', 'imperativo'].some(inTense);
}

// Does a verb pass the Regular / Both / Irregular choice?
function verbMatchesRegularity(infinitive, tense, regularity) {
  if (regularity === 'both') return true;
  return verbIsIrregular(infinitive, tense) === (regularity === 'irregular');
}

// The menus remember what was last chosen, so they open as they were left.
const MENU_PREFS_KEY = 'spanish-flashcards:menu';
function loadMenuPrefs() {
  try {
    const prefs = JSON.parse(localStorage.getItem(MENU_PREFS_KEY));
    return prefs && typeof prefs === 'object' ? prefs : {};
  } catch (error) {
    return {};
  }
}
function saveMenuPrefs() {
  if (!state.category) return;
  const prefs = loadMenuPrefs();
  const mine = {
    practiceMode: state.practiceMode,
    language: state.language,
  };
  if (state.category === 'verbs') {
    mine.tense = state.tense;
    mine.regularity = state.regularity;
  } else if (isVocabKind(state.category)) {
    mine.selectedCategories = state.selectedCategories;
  }
  prefs[state.category] = mine;
  try {
    localStorage.setItem(MENU_PREFS_KEY, JSON.stringify(prefs));
  } catch (error) {
    /* private mode / storage full: the menu just opens with defaults */
  }
}
// Puts the remembered choices (checked for validity) into state.
function applyMenuPrefs(category) {
  const saved = loadMenuPrefs()[category] || {};
  const pick = (value, allowed, fallback) => (allowed.includes(value) ? value : fallback);
  state.practiceMode = pick(saved.practiceMode, ['all', 'practice', 'known'], 'all');
  state.language = pick(saved.language, ['english', 'spanish', 'mix'], 'spanish');
  state.regularity = 'both';
  state.selectedCategories = [];
  if (category === 'verbs') {
    state.tense = pick(saved.tense, Object.keys(VERB_DECK_IDS), 'all');
    state.regularity = pick(saved.regularity, ['regular', 'both', 'irregular'], 'both');
  } else if (isVocabKind(category)) {
    const valid = new Set(VOCAB_KINDS[category].categories().map((c) => c.key));
    state.selectedCategories = (Array.isArray(saved.selectedCategories) ? saved.selectedCategories : []).filter(
      (key) => valid.has(key),
    );
  }
}

// Swipe right marks a word confident (it leaves the practice list), swipe
// left puts it back. The first swipe in a deck seeds needsPractice with
// every word in the deck, so words not yet swiped are in it from the start;
// it is rebuilt on every swipe, so words added to the data later join it.
function recordResult(card, confident) {
  const deckIds = card.deckIds || (card.deckId ? [card.deckId] : []);
  if (!deckIds.length) return;
  const data = loadProgress();
  // A word that lives in several selected categories is saved to each.
  new Set(deckIds).forEach((deckId) => {
    const deck = data.decks[deckId] || (data.decks[deckId] = {});
    const valid = deckValidIds(deckId);
    const sure = new Set(Array.isArray(deck.confident) ? deck.confident : []);
    if (confident) sure.add(card.id);
    else sure.delete(card.id);
    deck.confident = valid.filter((id) => sure.has(id));
    deck.needsPractice = valid.filter((id) => !sure.has(id));
    deck.updatedAt = new Date().toISOString();
  });
  saveProgress(data);
}

function getVerbPracticeIds(deckId) {
  return Array.from(deckNeedsIds(deckId));
}

// Markup for the small "5 / 9" count over a bar: green for the words that
// were correct on the last run (left), grey for everything else (wrong or
// not swiped yet).
function statBarHtml(stats) {
  const { total, confident } = stats;
  const label = `${confident} of ${total} correct on the last run`;
  return (
    `<span class="cat-stat">` +
    `<span class="stat-count" aria-hidden="true">${confident} / ${total}</span>` +
    `<span class="cat-bar" role="img" aria-label="${escapeHtml(label)}">` +
    (confident && total
      ? `<span class="cat-seg is-green" style="width:${(confident / total) * 100}%"></span>`
      : '') +
    `</span></span>`
  );
}

// =========================================================================
// Setup / session creation
// =========================================================================

function selectOption(button, groupSelector) {
  document.querySelectorAll(groupSelector).forEach((btn) => {
    btn.classList.remove('is-selected');
    btn.setAttribute('aria-pressed', 'false');
  });
  button.classList.add('is-selected');
  button.setAttribute('aria-pressed', 'true');
}

const SETUP_STEPS = [
  el.stepHome,
  el.stepChMap,
  el.stepChShop,
  el.stepLearn,
  el.stepCategory,
  el.stepVerbs,
  el.stepVocab,
  el.stepLanguage,
  el.stepOptions,
  el.stepCustomise,
];

// Shows exactly one setup step, hiding the rest, focuses its first
// option, and shows/hides the back button (nothing to go back to from
// the very first step). Every setup-step transition - forward or via
// the back button - goes through this one place.
function showSetupStep(stepEl) {
  SETUP_STEPS.forEach((step) => {
    step.hidden = step !== stepEl;
  });
  el.setupBackButton.hidden = stepEl === el.stepHome;
  if (stepEl === el.stepVerbs) syncVerbsMenu();
  if (stepEl === el.stepVocab) renderCategoryGrid(state.category);
  if (stepEl === el.stepOptions) syncOptionsMenu();
  if (stepEl === el.stepCustomise) openCustomise();
  const firstOption =
    stepEl.querySelector('.option-card.is-selected') ||
    stepEl.querySelector('.option-card') ||
    stepEl.querySelector('.mode-card') ||
    stepEl.querySelector('.cv-sort');
  if (firstOption && stepEl !== el.stepCustomise) firstOption.focus();
  syncHistory();
}

function onCategorySelect(event) {
  const button = event.currentTarget;
  state.category = button.dataset.category;
  applyMenuPrefs(state.category);

  // Verbs and the nouns / adjectives each get a one-page menu of radio /
  // checkbox cards plus a "Let's go" button; "Everything" just asks what
  // to show first.
  if (state.category === 'verbs') {
    showSetupStep(el.stepVerbs);
  } else if (isVocabKind(state.category)) {
    showSetupStep(el.stepVocab);
  } else {
    // Everything: pre-select the language chosen last time.
    document.querySelectorAll('#step-language .option-card').forEach((card) => {
      const on = card.dataset.language === state.language;
      card.classList.toggle('is-selected', on);
      card.setAttribute('aria-pressed', String(on));
    });
    el.languageGoButton.disabled = !state.language;
    showSetupStep(el.stepLanguage);
  }
}

// ---- Verbs menu ----------------------------------------------------------
// Three radio-style groups (tense, which words, show first) that only
// record a choice, plus a "Let's go" button that starts the session.

// Selects one card of a radio group: exactly one is ever selected.
function setRadio(groupEl, value) {
  groupEl.querySelectorAll('[role="radio"]').forEach((radio) => {
    const on = radio.dataset.value === value;
    radio.classList.toggle('is-selected', on);
    radio.setAttribute('aria-checked', String(on));
    radio.tabIndex = on ? 0 : -1; // roving tabindex: Tab lands on the chosen card
  });
}

// Click and arrow-key behaviour shared by the three groups. Space / Enter
// work through the native button click.
function wireRadioGroup(groupEl, onChange) {
  const choose = (radio, focus) => {
    if (radio.disabled) return;
    onChange(radio.dataset.value);
    if (focus) radio.focus();
  };
  groupEl.addEventListener('click', (event) => {
    const radio = event.target.closest('[role="radio"]');
    if (radio) choose(radio, false);
  });
  groupEl.addEventListener('keydown', (event) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.code];
    if (!step) return;
    const radios = Array.from(groupEl.querySelectorAll('[role="radio"]')).filter(
      (radio) => !radio.disabled,
    );
    const at = radios.indexOf(document.activeElement);
    if (at < 0) return;
    event.preventDefault();
    choose(radios[(at + step + radios.length) % radios.length], true);
  });
}

// "Improve (N)": N is how many verbs are saved for the chosen tense, so
// the label follows the tense selection. Disabled while there are none.
// mode: 'all' | 'practice' (not yet known) | 'known'.
function verbIdsInScope(mode) {
  const deckId = VERB_DECK_IDS[state.tense];
  const ids =
    mode === 'practice'
      ? getVerbPracticeIds(deckId)
      : mode === 'known'
        ? Array.from(deckKnownIds(deckId))
        : deckValidIds(deckId);
  return ids.filter((id) => verbMatchesRegularity(id, state.tense, state.regularity));
}

function updateImproveCard() {
  const count = verbIdsInScope('practice').length;
  el.improveCard.textContent = `Improve (${count})`;
  el.improveCard.disabled = count === 0;
  el.improveCard.title =
    count === 0 ? 'Every verb here was correct last time' : '';
  if (count === 0 && state.practiceMode === 'practice') state.practiceMode = 'all';
  const known = verbIdsInScope('known').length;
  el.knownCard.textContent = `Confident (${known})`;
  el.knownCard.disabled = known === 0;
  el.knownCard.title = known === 0 ? 'No verbs marked as confident yet' : '';
  if (known === 0 && state.practiceMode === 'known') state.practiceMode = 'all';
}

// Makes the three groups show whatever state holds (used on entering the
// menu, and when coming back to it after a session).
function renderTenseCards() {
  const progress = loadProgress();
  document.querySelectorAll('#vm-tense [role="radio"]').forEach((radio) => {
    if (!radio.dataset.label) radio.dataset.label = radio.textContent.trim();
    const label = `<span class="tense-label">${escapeHtml(radio.dataset.label)}</span>`;
    const deckId = VERB_DECK_IDS[radio.dataset.value];
    radio.innerHTML = deckId ? label + statBarHtml(deckStats(deckId, progress)) : label;
  });
}

function syncVerbsMenu() {
  renderTenseCards();
  updateImproveCard();
  setRadio(document.getElementById('vm-tense'), state.tense);
  setRadio(document.getElementById('vm-words'), state.practiceMode);
  setRadio(document.getElementById('vm-regularity'), state.regularity);
  setRadio(document.getElementById('vm-language'), state.language || 'spanish');
  el.goButton.disabled = verbIdsInScope(state.practiceMode).length === 0;
}

function onLanguageSelect(event) {
  const button = event.currentTarget;
  selectOption(button, '#step-language .option-card');
  state.language = button.dataset.language;
  el.languageGoButton.disabled = false;
}

// Steps backward exactly one step from wherever the setup flow
// currently is - the language step goes back to whichever category
// step preceded it (or straight to the top-level step, for
// verbs/adjectives-less paths), and either category step goes back to
// the top-level step.
function onSetupBack() {
  // Customise verbs goes back to whichever menu opened it (Options, or
  // the verbs menu's Customise card).
  if (!el.stepCustomise.hidden) showSetupStep(state.customiseFrom || el.stepOptions);
  // Adventure: map -> "are you sure?" -> main menu. The shop returns to the map.
  else if (!el.stepChMap.hidden) chAskExit();
  else if (!el.stepChShop.hidden) chOpenMap();
  else if (!el.stepCategory.hidden || !el.stepLearn.hidden)
    showSetupStep(el.stepHome);
  else showSetupStep(el.stepCategory);
}

function resetSetupSelections() {
  document.querySelectorAll('.option-card.is-selected').forEach((btn) => {
    btn.classList.remove('is-selected');
    btn.setAttribute('aria-pressed', 'false');
  });
  state.selectedCategories = [];
  state.tense = 'all';
  state.practiceMode = 'all';
  showSetupStep(el.stepCategory);
}

// ---- Nouns / adjectives ---------------------------------------------------
const VOCAB_KINDS = {
  nouns: {
    categories: () => nounCategories,
    items: (category) => category.nouns,
    idPrefix: 'noun:',
    deckPrefix: 'spanish-nouns',
    type: 'noun',
    label: 'Nouns',
  },
  adjectives: {
    categories: () => adjectiveCategories,
    items: (category) => category.adjectives,
    idPrefix: 'adjective:',
    deckPrefix: 'spanish-adjectives',
    type: 'adjective',
    label: 'Adjectives',
  },
  grammar: {
    categories: () => grammarCategories,
    items: (category) => category.words,
    idPrefix: 'grammar:',
    deckPrefix: 'spanish-grammar',
    type: 'grammar',
    label: 'Grammar',
  },
};
function isVocabKind(kind) {
  return Boolean(VOCAB_KINDS[kind]);
}

function vocabDeckId(kind, category) {
  return `${VOCAB_KINDS[kind].deckPrefix}:${category.key}`;
}

function vocabCardId(kind, entry) {
  return `${VOCAB_KINDS[kind].idPrefix}${entry[0]}|${entry[1]}`;
}

// Cards for the chosen categories (keys === null means every category).
// A word that sits in several chosen categories appears once, but is
// remembered against each of them (deckIds).
function vocabCards(kind, keys) {
  const cfg = VOCAB_KINDS[kind];
  const byId = new Map();
  cfg.categories().forEach((category) => {
    if (keys && !keys.includes(category.key)) return;
    cfg.items(category).forEach((entry) => {
      const id = vocabCardId(kind, entry);
      const deckId = vocabDeckId(kind, category);
      if (byId.has(id)) {
        byId.get(id).deckIds.push(deckId);
        byId.get(id).titles.push(category.title);
      }
      else
        byId.set(id, {
          type: cfg.type,
          id,
          english: entry[0],
          spanish: entry[1],
          exampleEs: entry[2],
          exampleEn: entry[3],
          categoryKey: category.key,
          kindLabel: cfg.label,
          titles: [category.title],
          deckIds: [deckId],
        });
    });
  });
  return Array.from(byId.values());
}

function vocabCategoryStats(kind, category, progress) {
  return deckStats(vocabDeckId(kind, category), progress);
}

// Words (by id) that need practice in any of the chosen categories - every
// word not yet confident, including ones never swiped.
function vocabPracticeIds(kind, keys) {
  const progress = loadProgress();
  const wanted = new Set();
  VOCAB_KINDS[kind].categories().forEach((category) => {
    if (!keys.includes(category.key)) return;
    deckNeedsIds(vocabDeckId(kind, category), progress).forEach((id) => wanted.add(id));
  });
  return wanted;
}

function vocabKnownIds(kind, keys) {
  const progress = loadProgress();
  const wanted = new Set();
  VOCAB_KINDS[kind].categories().forEach((category) => {
    if (!keys.includes(category.key)) return;
    deckKnownIds(vocabDeckId(kind, category), progress).forEach((id) => wanted.add(id));
  });
  return wanted;
}

// Draws the category cards: title, emoji below it, and a thin bar showing
// how the last results for that category split between needs-practice
// (red) and confident (green). Greyed out until there is something saved.
function renderCategoryGrid(kind) {
  const progress = loadProgress();
  el.categoryGrid.innerHTML = '';
  el.categoryGrid.dataset.kind = kind;
  VOCAB_KINDS[kind].categories().forEach((category) => {
    const stats = vocabCategoryStats(kind, category, progress);
    const label = `${stats.confident} of ${stats.total} correct on the last run`;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'option-card cat-card';
    button.setAttribute('role', 'checkbox');
    button.setAttribute('aria-checked', 'false');
    button.dataset.key = category.key;
    button.title = `${category.title}: ${label}`;
    button.innerHTML =
      `<span class="cat-title">${escapeHtml(category.title)}</span>` +
      `<span class="cat-emoji" aria-hidden="true">${category.emoji}</span>` +
      statBarHtml(stats);
    el.categoryGrid.appendChild(button);
  });
  syncVocabMenu();
  fitCategoryTitles();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitCategoryTitles);
}

// Every card label in a menu shares one size: the normal size, or the
// largest one at which the longest label still fits its card.
function fitMenuText() {
  document.querySelectorAll('.setup-step').forEach((step) => {
    if (step.hidden) return;
    step.style.removeProperty('--menu-font');
    const labels = step.querySelectorAll('.option-card:not(.option-link), .cat-title');
    if (!labels.length) return;
    let size = parseFloat(getComputedStyle(labels[0]).fontSize);
    const overflows = () =>
      Array.from(labels).some((l) => l.scrollWidth > l.clientWidth + 0.5);
    while (overflows() && size > 10) {
      size -= 0.25;
      step.style.setProperty('--menu-font', `${size}px`);
    }
  });
}
function fitCategoryTitles() { fitMenuText(); }

// Makes the nouns / adjectives menu show whatever state holds.
function syncVocabMenu() {
  const kind = state.category;
  if (!VOCAB_KINDS[kind]) return;
  const chosen = new Set(state.selectedCategories);
  el.categoryGrid.querySelectorAll('.cat-card').forEach((card) => {
    const on = chosen.has(card.dataset.key);
    card.classList.toggle('is-selected', on);
    card.setAttribute('aria-checked', String(on));
  });
  const everyKey = VOCAB_KINDS[kind].categories().map((c) => c.key);
  el.selectAllButton.textContent =
    chosen.size === everyKey.length ? 'Deselect all' : 'Select all';

  // "Improve (N)" counts the words to practise in the chosen categories.
  const count = vocabPracticeIds(kind, state.selectedCategories).size;
  el.vocabImprove.textContent = `Improve (${count})`;
  el.vocabImprove.disabled = count === 0;
  el.vocabImprove.title =
    count === 0 ? 'Every word here was correct last time' : '';
  if (count === 0 && state.practiceMode === 'practice') state.practiceMode = 'all';
  const known = vocabKnownIds(kind, state.selectedCategories).size;
  el.vocabKnown.textContent = `Confident (${known})`;
  el.vocabKnown.disabled = known === 0;
  el.vocabKnown.title = known === 0 ? 'No words marked as confident yet' : '';
  if (known === 0 && state.practiceMode === 'known') state.practiceMode = 'all';
  setRadio(document.getElementById('vv-words'), state.practiceMode);
  setRadio(document.getElementById('vv-language'), state.language || 'spanish');
  el.vocabGoButton.disabled = chosen.size === 0;
}

function toggleCategory(key) {
  const chosen = new Set(state.selectedCategories);
  if (chosen.has(key)) chosen.delete(key);
  else chosen.add(key);
  state.selectedCategories = Array.from(chosen);
  saveMenuPrefs();
  syncVocabMenu();
}

function toggleSelectAll() {
  const everyKey = VOCAB_KINDS[state.category].categories().map((c) => c.key);
  state.selectedCategories =
    state.selectedCategories.length === everyKey.length ? [] : everyKey;
  saveMenuPrefs();
  syncVocabMenu();
}

function startSession() {
  // Everything uses the plain Presente table for verbs, not the all-tenses one.
  const tense = state.category === 'verbs' ? state.tense : state.category === 'all' ? 'presente' : 'all';
  let sourceCards = buildSourceCards(state.category, tense);
  if (state.category === 'verbs' && state.regularity !== 'both') {
    const kept = sourceCards.filter((card) => verbMatchesRegularity(card.id, tense, state.regularity));
    if (kept.length) sourceCards = kept;
  }
  saveMenuPrefs();
  // "Improve" mode: only the words last marked as needing practice (for
  // verbs, in this tense; for nouns / adjectives, in the chosen
  // categories), one card per word.
  const improving =
    state.practiceMode !== 'all' &&
    (state.category === 'verbs' || isVocabKind(state.category));
  if (improving) {
    const wanted =
      state.category === 'verbs'
        ? new Set(verbIdsInScope(state.practiceMode))
        : state.practiceMode === 'known'
          ? vocabKnownIds(state.category, state.selectedCategories)
          : vocabPracticeIds(state.category, state.selectedCategories);
    const seen = new Set();
    const filtered = sourceCards.filter((card) => {
      if (!wanted.has(card.id) || seen.has(card.id)) return false;
      seen.add(card.id);
      return true;
    });
    if (filtered.length) sourceCards = filtered;
  }
  const shuffled = shuffleDeck(sourceCards);
  state.deck = assignStartSides(shuffled, state.language);
  state.index = 0;
  state.activeIndex = 0;
  state.busy = false;
  state.confident = [];
  state.inconfident = [];
  state.sessionId++;

  // The pronoun toggles only matter for the full ("All") verb table; the
  // single-tense tables pick their own pronouns at random.
  const hasPronounTables = state.deck.some(
    (card) => card.type === 'verb' && card.mode === 'all',
  );
  el.pronounGroup.hidden = !hasPronounTables;
  el.sessionScreen.classList.toggle('has-pronouns', hasPronounTables);
  syncPronounButtons();

  showScreen('session');

  // Instantly settle both physical cards before loading content into them,
  // so nothing appears to animate in from a stale position.
  state.slots.forEach((slot) => {
    slot.root.classList.add('no-anim');
    slot.root.classList.remove(
      'flying',
      'snap-back',
      'dragging',
      'is-next',
    );
    slot.root.style.transform = '';
    slot.root.style.opacity = '1';
    setGlow(slot.root, 0, 0);
  });

  const active = activeSlot();
  applyCardToSlot(
    active,
    state.deck[state.index],
    colorForIndex(state.index),
  );
  active.root.setAttribute('tabindex', '0');
  active.root.setAttribute('aria-hidden', 'false');
  updateProgressAndAria();
  renderNextPreview();

  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      state.slots.forEach((slot) =>
        slot.root.classList.remove('no-anim'),
      );
    }),
  );

  active.root.focus();
}

// =========================================================================
// Deck generation
// =========================================================================

// Fisher-Yates shuffle. Returns a new array; never mutates the source.
function shuffleDeck(source) {
  const deck = source.slice();
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}



// 0 yo, 1 tú, 2 él/ella/usted, 3 nosotros, 4 vosotros, 5 ellos/ellas/ustedes
// - the order of every six-form list in verbTenses.
const PERSON_OF = {
  yo: 0,
  'tú': 1,
  'él': 2,
  ella: 2,
  usted: 2,
  nosotros: 3,
  vosotros: 4,
  ellos: 5,
  ellas: 5,
  ustedes: 5,
};

// mode is 'all' (the full table with every tense and the pronoun toggles)
// or one of the single tenses: 'preterito' | 'futuro' | 'imperfecto' |
// 'condicional'. Each mode is its own practice deck.
function toVerbCard(entry, mode = 'all') {
  const [
    spanish,
    english,
    yo,
    tu,
    singular3, // shared by él / ella / usted
    nosotros,
    vosotros,
    plural3, // shared by ellos / ellas / ustedes
    gerund,
    pastParticiple,
  ] = entry;
  return {
    type: 'verb',
    id: spanish, // the infinitive is the stable id used in practice history
    mode,
    deckId: VERB_DECK_IDS[mode],
    english,
    spanish,
    conjugations: { yo, tu, singular3, nosotros, vosotros, plural3, gerund, pastParticiple },
    tenses: verbTenses[spanish],
  };
}

// Converts the selected vocabulary category into the unified card model
// shared by the swipe/deck system, regardless of card type.
function buildSourceCards(category, tense = 'all') {
  let cards = [];
  if (category === 'verbs' || category === 'all') {
    // Only verbs that have an imperative make an Imperativo deck.
    const list =
      tense === 'imperativo'
        ? verbs.filter((entry) => verbTenses[entry[0]] && verbTenses[entry[0]].imperativo)
        : verbs;
    cards = cards.concat(list.map((entry) => toVerbCard(entry, tense)));
  }
  const verbLabel = `Verbs \u00b7 ${tense.charAt(0).toUpperCase()}${tense.slice(1)}`;
  const keys = category === 'all' ? null : state.selectedCategories;
  if (category === 'nouns' || category === 'all') cards = cards.concat(vocabCards('nouns', keys));
  if (category === 'adjectives' || category === 'all')
    cards = cards.concat(vocabCards('adjectives', keys));
  if (category === 'grammar' || category === 'all') cards = cards.concat(vocabCards('grammar', keys));
  // Everything: each card says which deck it comes from.
  if (category === 'all') {
    cards.forEach((card) => {
      card.sourceLabel =
        card.type === 'verb' ? verbLabel : `${card.kindLabel} \u00b7 ${card.titles.join(', ')}`;
    });
  }
  return cards;
}

const SINGULAR_3RD = ['él', 'ella', 'usted'];
const PLURAL_3RD = ['ellos', 'ellas', 'ustedes'];

function pickRandom(list) {
  return list[Math.floor(Math.random() * list.length)];
}

// Runs every time a deck is built (including "Restart same deck") and
// decides which side of each card faces up first. In the single-tense
// modes it also picks the random él/ella/usted and ellos/ellas/ustedes
// for the shared third-person row, stored on the card so flipping back
// and forth never changes them. (The "All" table takes its pronoun from
// the toggle buttons instead.)
function assignStartSides(cards, language) {
  return cards.map((card) => {
    let startSide;
    if (language === 'spanish') startSide = 'spanish';
    else if (language === 'english') startSide = 'english';
    else startSide = Math.random() < 0.5 ? 'spanish' : 'english'; // "mix" - decided per card
    const extra = { startSide };
    if (card.type === 'verb' && card.mode !== 'all') {
      extra.pronounSingular = pickRandom(SINGULAR_3RD);
      extra.pronounPlural = pickRandom(PLURAL_3RD);
    }
    return Object.assign({}, card, extra);
  });
}

// =========================================================================
// Card rendering
// =========================================================================

function escapeHtml(value) {
  return String(value).replace(
    /[&<>"']/g,
    (ch) =>
      ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
      })[ch],
  );
}

// Reusable irregular-entry marker: a leading "*" flags a value as
// irregular. Works for any vocabulary type's field values.
function parseIrregular(raw) {
  const trimmed = String(raw).trim();
  const irregular = trimmed.startsWith('*');
  return {
    text: irregular ? trimmed.slice(1).trim() : trimmed,
    irregular,
  };
}

function irregularSpan(raw, extraClass = '') {
  const { text, irregular } = parseIrregular(raw);
  const className = [irregular ? 'irregular' : '', extraClass]
    .filter(Boolean)
    .join(' ');
  const srNote = irregular
    ? '<span class="sr-only"> (irregular)</span>'
    : '';
  return `<span class="${className}">${escapeHtml(text)}</span>${srNote}`;
}

// Adjectives and nouns render identically: just the direct translation.
function renderEnglishSide(card) {
  const word =
    card.type === 'verb' ? card.english.toUpperCase() : card.english;
  return (
    (card.sourceLabel ? `<p class="card-source">${escapeHtml(card.sourceLabel)}</p>` : '') +
    `<p class="card-word">${escapeHtml(word)}</p>` +
    (card.exampleEn ? `<p class="card-example">${escapeHtml(card.exampleEn)}</p>` : '')
  );
}

function renderSpanishSide(card) {
  if (card.type === 'verb') {
    if (card.mode === 'all') return renderVerbTable(card);
    if (card.mode === 'imperativo') return renderImperativeTable(card);
    if (card.mode === 'presente') return renderPresenteTable(card);
    return renderTenseTable(card);
  }
  // Grammar cards: the example sentence with the taught word highlighted.
  const example = card.exampleEs
    ? `<p class="card-example">${escapeHtml(card.exampleEs).replace(/\*(.+?)\*/g, '<mark class="ex-hl">$1</mark>')}</p>`
    : '';
  return `<p class="card-word">${escapeHtml(card.spanish)}</p>${example}`;
}

function verbCell(pronoun, value, tenseClass = '') {
  return `${escapeHtml(pronoun)} ${irregularSpan(value, tenseClass)}`;
}

// One conjugated cell for the pronoun chosen with the toggle buttons,
// e.g. "ella tuv-o". Forms come straight from verbTenses, which already
// carries any irregular "*" marker and the reflexive me / te / se.
function tenseCell(card, tense, tenseClass) {
  const person = PERSON_OF[state.pronoun];
  return verbCell(state.pronoun, card.tenses[tense][person], tenseClass);
}

// The third row pairs a singular with a plural pronoun. Choosing él,
// ella or usted (or their plurals) sets both columns. yo / tú / nosotros
// have no pair, so the row simply keeps whichever pair it was showing.
const THIRD_ROW_PRONOUNS = {
  'él': ['él', 'ellos'],
  ella: ['ella', 'ellas'],
  usted: ['usted', 'ustedes'],
  ellos: ['él', 'ellos'],
  ellas: ['ella', 'ellas'],
  ustedes: ['usted', 'ustedes'],
};

// Imperativo persons, in the order the data lists them.
const IMPERATIVE_PERSON_OF = {
  'tú': 0,
  'él': 1,
  ella: 1,
  usted: 1,
  nosotros: 2,
  vosotros: 3,
  ellos: 4,
  ellas: 4,
  ustedes: 4,
};

// The Imperativo row of the full table. It carries no pronoun: each cell is
// an exclamation - capitalised and wrapped in ¡ ! - for the pronoun chosen
// with the buttons (yo has no imperative, so it shows the tú forms).
// Verbs with no imperative show dashes.
function capitaliseForm(raw) {
  return String(raw).replace(/^(\*?)(\S)/, (m, star, first) => star + first.toUpperCase());
}

// A tiny title over a cell, naming its tense.
const tag = (name) => `<span class="tense-tag">${name}</span>`;

function imperativeRow(card) {
  const data = card.tenses.imperativo;
  if (!data)
    return `<tr><td>${tag('Imperativo')}<span class="tense-none">&mdash;</span></td><td>${tag('Imperativo negativo')}<span class="tense-none">&mdash;</span></td></tr>`;
  const i = IMPERATIVE_PERSON_OF[state.imperativePronoun];
  return (
    `<tr><td>${tag('Imperativo')}&iexcl;${irregularSpan(capitaliseForm(data.afirmativo[i]), 'tense-imperativo')}!</td>` +
    `<td>${tag('Imperativo negativo')}&iexcl;No ${irregularSpan(data.negativo[i], 'tense-imperativo')}!</td></tr>`
  );
}

function renderVerbTable(card) {
  const c = card.conjugations;
  const [singular, plural] = state.thirdPair;
  const row = (left, right) => `<tr><td>${left}</td><td>${right}</td></tr>`;
  const rows = [
    row(verbCell('yo', c.yo), verbCell('nosotros', c.nosotros)),
    row(verbCell('tú', c.tu), verbCell('vosotros', c.vosotros)),
    row(verbCell(singular, c.singular3), verbCell(plural, c.plural3)),
    // Past participle on the left with the other past tenses, the
    // "estar + gerund" on the right. The heavier rule sits above this row.
    row(
      tag('Perfecto') + verbCell('haber', c.pastParticiple, 'tense-antepresente'),
      tag('Progresivo') + verbCell('estar', c.gerund, 'tense-progresivo'),
    ),
    // The pronoun-driven rows use the pronoun picked with the buttons.
    row(
      tag('Pretérito') + tenseCell(card, 'preterito', 'tense-preterito'),
      tag('Futuro') + tenseCell(card, 'futuro', 'tense-futuro'),
    ),
    row(
      tag('Imperfecto') + tenseCell(card, 'imperfecto', 'tense-imperfecto'),
      tag('Condicional') + tenseCell(card, 'condicional', 'tense-condicional'),
    ),
  ].join('') + imperativeRow(card);
  // The header names the verb in Spanish - the table below it is entirely
  // Spanish conjugations, so the header stays in Spanish too.
  return `<table class="verb-table"><thead><tr><th colspan="2">${escapeHtml(card.spanish)}</th></tr></thead><tbody>${rows}</tbody></table>`;
}

// Imperativo on its own: pronoun | afirmativo | negativo for tú, él /
// ella / usted (random), nosotros, vosotros and ellos / ellas / ustedes
// (random). There are no column headers; the "no" makes the negative
// column obvious.
function renderImperativeTable(card) {
  const data = card.tenses.imperativo;
  const cls = 'tense-imperativo';
  const plainForm = (raw) =>
    SHOW_STEM_HYPHEN_IN_TENSE_TABLES ? raw : String(raw).replace('-', '');
  const people = [
    ['tú', 0],
    [card.pronounSingular, 1],
    ['nosotros', 2],
    ['vosotros', 3],
    [card.pronounPlural, 4],
  ];
  const rows = people
    .map(
      ([pronoun, i]) =>
        `<tr><td>${escapeHtml(pronoun)}</td>` +
        `<td>${irregularSpan(plainForm(data.afirmativo[i]), cls)}</td>` +
        `<td>no ${irregularSpan(plainForm(data.negativo[i]), cls)}</td></tr>`,
    )
    .join('');
  return `<table class="verb-table is-single is-imperative"><colgroup><col class="col-pronoun"><col><col></colgroup><thead><tr><th colspan="3">${escapeHtml(card.spanish)}</th></tr></thead><tbody>${rows}</tbody></table>`;
}

// The single-tense table: the same three-row layout as the top of the
// full table, but every cell is a conjugation of the chosen tense. The
// third row uses the card's random él/ella/usted and ellos/ellas/ustedes.
const SHOW_STEM_HYPHEN_IN_TENSE_TABLES = false;
const TENSE_CLASS = {
  preterito: 'tense-preterito',
  futuro: 'tense-futuro',
  imperfecto: 'tense-imperfecto',
  condicional: 'tense-condicional',
  imperativo: 'tense-imperativo',
};

// Presente on its own: the present-tense forms from the top of the full
// table, with él / ella / usted and ellos / ellas / ustedes each on a row
// of their own instead of sharing one.
function renderPresenteTable(card) {
  const c = card.conjugations;
  const row = (l, lv, r, rv) =>
    `<tr><td>${verbCell(l, lv)}</td><td>${verbCell(r, rv)}</td></tr>`;
  const rows = [
    row('yo', c.yo, 'nosotros', c.nosotros),
    row('tú', c.tu, 'vosotros', c.vosotros),
    row('él', c.singular3, 'ellos', c.plural3),
    row('ella', c.singular3, 'ellas', c.plural3),
    row('usted', c.singular3, 'ustedes', c.plural3),
  ].join('');
  return `<table class="verb-table is-single is-presente"><thead><tr><th colspan="2">${escapeHtml(card.spanish)}</th></tr></thead><tbody>${rows}</tbody></table>`;
}

function renderTenseTable(card) {
  const forms = card.tenses[card.mode];
  const cls = TENSE_CLASS[card.mode];
  const cell = (pronoun, person) => {
    const raw = SHOW_STEM_HYPHEN_IN_TENSE_TABLES
      ? forms[person]
      : String(forms[person]).replace('-', '');
    return verbCell(pronoun, raw, cls);
  };
  const row = (l, lp, r, rp) =>
    `<tr><td>${cell(l, lp)}</td><td>${cell(r, rp)}</td></tr>`;
  const rows = [
    row('yo', 0, 'nosotros', 3),
    row('tú', 1, 'vosotros', 4),
    row(card.pronounSingular, 2, card.pronounPlural, 5),
  ].join('');
  return `<table class="verb-table is-single"><thead><tr><th colspan="2">${escapeHtml(card.spanish)}</th></tr></thead><tbody>${rows}</tbody></table>`;
}

// Re-renders the Spanish side of the visible and upcoming verb cards
// after the pronoun changes, without touching which side is facing up.
function refreshVerbTables() {
  [
    [activeSlot(), state.deck[state.index]],
    [nextSlot(), state.deck[state.index + 1]],
  ].forEach(([slot, card]) => {
    if (!card || card.type !== 'verb' || card.mode !== 'all') return;
    const target = card.startSide === 'spanish' ? slot.front : slot.back;
    target.innerHTML = renderSpanishSide(card);
  });
}

// The pronoun buttons. Yo, Tú, Nosotros and Vosotros are plain buttons. The
// two grouped buttons (él / ella / usted, and ellos / ellas / ustedes) fade
// between their three pronouns all the time, chosen or not. Tapping one
// picks the pronoun showing at that moment; if that is already the pronoun
// on the card nothing changes. A button is highlighted while the chosen
// pronoun is any of its three.
const PRONOUN_CYCLE_MS = 2000;
const pronounCycle = new Map(); // button -> { index, paused }
let pronounPhase = 0; // 0, 1, 2: él / ella / usted, and ellos / ellas / ustedes, move in step
const pronounHeld = new Set(); // buttons the pointer / keyboard is on

function buttonPronouns(btn) {
  return btn.dataset.pronouns.split(' ');
}

function showPronounLabel(btn, index) {
  btn.querySelectorAll('.pl').forEach((label, i) => label.classList.toggle('is-current', i === index));
  const cycle = pronounCycle.get(btn);
  if (cycle) cycle.index = index;
  const list = buttonPronouns(btn);
  if (list.length > 1)
    btn.setAttribute('aria-label', `${list.join(' / ')}. Tap to choose ${list[index]}.`);
}

function syncPronounButtons() {
  el.pronounButtons.forEach((btn) =>
    btn.setAttribute('aria-pressed', String(buttonPronouns(btn).includes(state.pronoun))),
  );
}

function onPronounButton(btn) {
  const list = buttonPronouns(btn);
  const cycle = pronounCycle.get(btn);
  setPronoun(list[Math.min(cycle ? cycle.index : 0, list.length - 1)]); // no-op if already chosen
}

function startPronounCycle() {
  el.pronounButtons.forEach((btn) => pronounCycle.set(btn, { index: 0, paused: false }));
  setInterval(() => {
    if (el.pronounGroup.hidden || document.hidden || pronounHeld.size > 0) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    pronounPhase = (pronounPhase + 1) % 3;
    el.pronounButtons.forEach((btn) => {
      const list = buttonPronouns(btn);
      if (list.length < 2) return;
      showPronounLabel(btn, pronounPhase % list.length);
    });
  }, PRONOUN_CYCLE_MS);
}

function setPronoun(pronoun) {
  // Single choice, and the active button can't be switched off: choosing
  // it again does nothing, so one pronoun is always selected.
  if (pronoun === state.pronoun) return;
  state.pronoun = pronoun;
  // yo / tú / nosotros leave the third-person row as it was. The
  // Imperativo row has no "yo", so yo shows the tú forms.
  if (THIRD_ROW_PRONOUNS[pronoun]) state.thirdPair = THIRD_ROW_PRONOUNS[pronoun];
  state.imperativePronoun = pronoun === 'yo' ? 'tú' : pronoun;
  syncPronounButtons();
  refreshVerbTables();
}

function applyCardToSlot(slot, card, colorHex) {
  slot.inner.style.setProperty('--word-color', colorHex);
  const frontIsSpanish = card.startSide === 'spanish';
  slot.front.innerHTML = frontIsSpanish
    ? renderSpanishSide(card)
    : renderEnglishSide(card);
  slot.back.innerHTML = frontIsSpanish
    ? renderEnglishSide(card)
    : renderSpanishSide(card);
  slot.inner.classList.remove('is-flipped');
}

function updateProgressAndAria() {
  const card = state.deck[state.index];
  el.progress.textContent = `Card ${state.index + 1} of ${state.deck.length}`;
  const frontIsSpanish = card.startSide === 'spanish';
  activeSlot().root.setAttribute(
    'aria-label',
    `Flashcard ${state.index + 1} of ${state.deck.length}. Showing the ${frontIsSpanish ? 'Spanish' : 'English'} side. Press space or click to flip, an arrow key or a swipe to continue.`,
  );
}

// Renders the upcoming card into the "next" slot, already sitting in the
// stack position underneath the active card, so its content is visible the
// instant the active card starts moving rather than popping in afterwards.
function renderNextPreview() {
  const slot = nextSlot();
  const nextCard = state.deck[state.index + 1];

  slot.root.classList.add('no-anim');
  slot.root.classList.remove('flying', 'snap-back', 'dragging');
  slot.root.style.transform = '';
  // Clear rather than hard-set opacity, so the CSS class below (not a
  // leftover inline style from a throw) decides how visible this slot is.
  slot.root.style.opacity = '';
  setGlow(slot.root, 0, 0);
  slot.root.setAttribute('tabindex', '-1');
  slot.root.setAttribute('aria-hidden', 'true');

  if (nextCard) {
    slot.root.classList.remove('is-empty');
    slot.root.classList.add('is-next');
    applyCardToSlot(slot, nextCard, colorForIndex(state.index + 1));
  } else {
    // No card left after the active one - hide this slot entirely
    // instead of showing an empty card shape underneath it.
    slot.root.classList.remove('is-next');
    slot.root.classList.add('is-empty');
    slot.front.innerHTML = '';
    slot.back.innerHTML = '';
  }

  // The furthest-back decorative card implies "there's more beyond the
  // next one" - hide it once that's no longer true.
  el.stackCard.classList.toggle('is-empty', !nextCard);

  requestAnimationFrame(() =>
    requestAnimationFrame(() => slot.root.classList.remove('no-anim')),
  );
}

// =========================================================================
// Flip interaction
// =========================================================================

function flipCard() {
  if (state.busy) return;
  // Toggle straight off the DOM class rather than a separately tracked
  // boolean - a stale boolean (e.g. left over "flipped" from the
  // previous card, which never gets un-set on advance) is what used to
  // make the first flip after a swipe silently no-op.
  activeSlot().inner.classList.toggle('is-flipped');
}

// =========================================================================
// Swipe interaction
// =========================================================================

let drag = null; // { id, startX, startY, dx, dy, moved, lastX, lastTime, velocityX }
const TAP_TOLERANCE = 8; // px of total movement below which a release counts as a tap
const FLICK_VELOCITY = 0.5; // px/ms (~500px/s) - a quick flick counts as a swipe even if it barely moved

// Swipe feedback glow: --glow-l (red, left edge) and --glow-r (green,
// right edge) are 0..1 opacities read by the .swipe-glow elements.
function setGlow(cardEl, left, right) {
  cardEl.style.setProperty('--glow-l', String(left));
  cardEl.style.setProperty('--glow-r', String(right));
}

function getSwipeThreshold() {
  const rect = activeSlot().root.getBoundingClientRect();
  return Math.max(70, rect.width * 0.22);
}

function onPointerDown(event) {
  if (state.busy) return;
  if (event.currentTarget !== activeSlot().root) return; // the "next" card ignores pointer input via CSS too
  if (event.pointerType === 'mouse' && event.button !== 0) return;
  const cardEl = event.currentTarget;
  const now = performance.now();
  drag = {
    id: event.pointerId,
    startX: event.clientX,
    startY: event.clientY,
    dx: 0,
    dy: 0,
    moved: false,
    lastX: event.clientX,
    lastTime: now,
    velocityX: 0,
  };
  cardEl.classList.add('dragging');
  cardEl.classList.remove('snap-back', 'flying');
  if (cardEl.setPointerCapture) cardEl.setPointerCapture(event.pointerId);
}

function onPointerMove(event) {
  if (!drag || event.pointerId !== drag.id) return;
  drag.dx = event.clientX - drag.startX;
  drag.dy = event.clientY - drag.startY;
  if (
    !drag.moved &&
    Math.abs(drag.dx) + Math.abs(drag.dy) > TAP_TOLERANCE
  )
    drag.moved = true;

  // Velocity from the most recent sample (not the whole gesture) so a
  // slow start followed by a quick flick at release is still measured
  // as fast - mobile swipes are usually short, quick flicks rather than
  // long deliberate drags.
  const now = performance.now();
  const dt = now - drag.lastTime;
  if (dt > 0) {
    drag.velocityX = (event.clientX - drag.lastX) / dt;
    drag.lastX = event.clientX;
    drag.lastTime = now;
  }

  // Rotation grows naturally with horizontal distance, clamped so it never
  // flips upside down. Vertical movement is heavily damped so it can never
  // accidentally trigger a swipe on its own.
  const rotate = Math.max(-22, Math.min(22, drag.dx / 12));
  const dampedY = drag.dy * 0.15;
  activeSlot().root.style.transform = `translate(${drag.dx}px, ${dampedY}px) rotate(${rotate}deg)`;

  // The glow strengthens as the swipe approaches the point of no return.
  const strength = Math.min(1, Math.abs(drag.dx) / getSwipeThreshold());
  setGlow(activeSlot().root, drag.dx < 0 ? strength : 0, drag.dx > 0 ? strength : 0);
}

function onPointerUp(event) {
  if (!drag || event.pointerId !== drag.id) return;
  const finished = drag;
  drag = null;
  activeSlot().root.classList.remove('dragging');

  if (!finished.moved) {
    activeSlot().root.style.transform = '';
    flipCard();
    return;
  }

  // A deliberate drag past the distance threshold, or a quick flick
  // that was still moving fast when released (even if it only covered
  // a short distance), both count as a swipe.
  const isFlick = Math.abs(finished.velocityX) > FLICK_VELOCITY;
  if (Math.abs(finished.dx) > getSwipeThreshold() || isFlick) {
    const direction =
      finished.dx !== 0
        ? Math.sign(finished.dx)
        : Math.sign(finished.velocityX) || 1;
    throwCard(direction);
  } else {
    snapBack();
  }
}

function onPointerCancel(event) {
  if (!drag || event.pointerId !== drag.id) return;
  drag = null;
  snapBack();
}

function snapBack() {
  const cardEl = activeSlot().root;
  cardEl.classList.remove('dragging');
  cardEl.classList.add('snap-back');
  cardEl.style.transform = '';
  setGlow(cardEl, 0, 0);
  // Only the card's own transform transition counts - transitionend
  // also bubbles up from the swipe-glow children, which finish sooner.
  const handler = (event) => {
    if (event.target !== cardEl) return;
    cardEl.classList.remove('snap-back');
    cardEl.removeEventListener('transitionend', handler);
  };
  cardEl.addEventListener('transitionend', handler);
}

function throwCard(direction) {
  if (state.busy) return;
  state.busy = true;
  Haptics.confirm();
  const cardEl = activeSlot().root;

  // Left = needs more practice, right = confident. Recorded once per
  // card, and saved straight away so progress survives closing the tab.
  const card = state.deck[state.index];
  const confident = direction > 0;
  (confident ? state.confident : state.inconfident).push(card);
  recordResult(card, confident);
  setGlow(cardEl, confident ? 0 : 1, confident ? 1 : 0);

  cardEl.classList.remove('dragging', 'snap-back');
  cardEl.classList.add('flying');
  const flyX = direction * (window.innerWidth * 0.9 + 200);
  cardEl.style.transform = `translate(${flyX}px, -40px) rotate(${direction * 30}deg)`;
  cardEl.style.opacity = '0';

  // Advance when the card's own fly-off transition ends. A fallback timer
  // covers the case where no transition runs at all (for example a swipe
  // in the first frames after a deck loads, or a backgrounded tab), which
  // would otherwise leave the app waiting forever. The session id stops
  // either path from touching a newer session started in the meantime.
  const sessionId = state.sessionId;
  let finished = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    clearTimeout(fallback);
    cardEl.removeEventListener('transitionend', handler);
    if (sessionId === state.sessionId) advanceCard();
  };
  const handler = (event) => {
    if (event.target === cardEl) finish(); // ignore the swipe-glow's own transition
  };
  const fallback = setTimeout(finish, 650);
  cardEl.addEventListener('transitionend', handler);
}

function advanceCard() {
  state.index++;
  if (state.index >= state.deck.length) {
    showCompletion();
    return;
  }
  promoteNextToActive();
  state.busy = false;
}

// The "next" card is already sitting underneath with its real content
// loaded (see renderNextPreview), so becoming active is just removing the
// stacked styling and letting it animate forward into place. The card that
// just flew off resets instantly into the (now) "next" slot and is loaded
// with the following card so the same trick works again.
function promoteNextToActive() {
  state.activeIndex = 1 - state.activeIndex;
  const promoted = activeSlot();

  promoted.root.classList.remove(
    'is-next',
    'flying',
    'snap-back',
    'dragging',
  );
  promoted.root.style.transform = '';
  promoted.root.style.opacity = '1';
  promoted.root.setAttribute('tabindex', '0');
  promoted.root.setAttribute('aria-hidden', 'false');
  promoted.root.focus();

  updateProgressAndAria();
  renderNextPreview();
}

// =========================================================================
// Keyboard controls
// =========================================================================

function isSessionActive() {
  return !el.sessionScreen.hidden;
}

document.addEventListener('keydown', (event) => {
  if (!isSessionActive()) return; // never interferes with the setup screen
  // While a pronoun button has focus, its own keys (Space/Enter to
  // choose it, arrows to move along the group) must not flip or swipe.
  if (event.target.closest && event.target.closest('#pronoun-group')) return;

  if (event.code === 'Space' || event.code === 'Enter') {
    event.preventDefault();
    flipCard();
  } else if (event.code === 'ArrowLeft') {
    event.preventDefault();
    throwCard(-1);
  } else if (event.code === 'ArrowRight') {
    event.preventDefault();
    throwCard(1);
  }
});

// =========================================================================
// Completion
// =========================================================================

function showCompletion() {
  const confidentCount = state.confident.length;
  const practiceCount = state.inconfident.length;
  const total = confidentCount + practiceCount;
  el.completeCount.textContent = `${total} ${total === 1 ? 'card' : 'cards'} practised`;

  const confidentPct = total ? Math.round((confidentCount / total) * 100) : 0;
  const practicePct = 100 - confidentPct;
  el.confidenceBar.setAttribute(
    'aria-label',
    `${confidentPct}% confident, ${practicePct}% need more practice`,
  );
  el.confidenceCaption.innerHTML =
    `<span class="is-green">${confidentPct}% confident (${confidentCount})</span>` +
    `<span class="is-red">${practicePct}% need practice (${practiceCount})</span>`;

  // Grow the bar from zero each time the summary appears.
  el.barRed.style.width = '0%';
  el.barGreen.style.width = '0%';
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      el.barRed.style.width = `${total ? (practiceCount / total) * 100 : 0}%`;
      el.barGreen.style.width = `${total ? (confidentCount / total) * 100 : 0}%`;
    }),
  );

  const needsPractice = state.inconfident
    .slice()
    .sort((a, b) => a.spanish.localeCompare(b.spanish, 'es'));
  el.practiceBody.innerHTML = needsPractice
    .map(
      (card) =>
        `<tr><td>${escapeHtml(card.english)}</td><td>${escapeHtml(card.spanish)}</td></tr>`,
    )
    .join('');
  el.practiceSection.hidden = needsPractice.length === 0;
  el.practiceEmpty.hidden = needsPractice.length !== 0;
  el.practiceScroll.scrollTop = 0;

  showScreen('complete');
}

// "Start another session" goes back to the last menu used to start a deck
// (the verbs menu, or the show-first menu for other categories), keeping
// the choices made, so a second round - or switching to "Improve" - is
// one tap away.
function returnToLastMenu() {
  state.deck = [];
  state.index = 0;
  state.activeIndex = 0;
  state.busy = false;
  state.sessionId++;
  showScreen('setup');
  // Showing the verbs menu also refreshes its "Improve (N)" count.
  if (state.category === 'verbs') showSetupStep(el.stepVerbs);
  else if (isVocabKind(state.category))
    showSetupStep(el.stepVocab);
  else showSetupStep(el.stepLanguage);
}

function restartToSetup() {
  state.category = null;
  state.language = null;
  state.deck = [];
  state.index = 0;
  state.activeIndex = 0;
  state.busy = false;
  state.sessionId++; // a swipe still in flight must not advance anything
  resetSetupSelections();
  showScreen('setup');
}

// "Restart same deck" - category, selected categories, tense and
// language are untouched by showCompletion(), so re-running
// startSession() reshuffles and replays the exact same vocabulary
// selection without going anywhere near the setup screen.
function restartSameDeck() {
  startSession();
}

function showScreen(name) {
  el.setupScreen.hidden = name !== 'setup';
  el.sessionScreen.hidden = name !== 'session';
  el.completeScreen.hidden = name !== 'complete';
  el.challengeScreen.hidden = name !== 'challenge';
  syncHistory();
}


// =========================================================================
// Options: appearance, theme, score reset, and Customise verbs
// =========================================================================
const SETTINGS_KEY = 'spanish-flashcards:settings';
const THEMES = [
  { key: 'classic', name: 'Classic', blurb: 'The original soft pastel look.' },
  { key: 'paper', name: 'Paper', blurb: 'Warm cream with low blue light. Less glare for long sessions.' },
  { key: 'calm', name: 'Calm', blurb: 'Cool, muted blue-grey. Low stimulation to help you focus.' },
  { key: 'mint', name: 'Mint', blurb: 'A pale green wash. Restful and easy on the eyes.' },
  { key: 'contrast', name: 'High contrast', blurb: 'Maximum text contrast for the clearest reading.' },
  { key: 'lavender', name: 'Lavender', blurb: 'A pale violet wash. Calm with a touch of colour.' },
  { key: 'apricot', name: 'Apricot', blurb: 'A pale orange wash. Warm and gentle.' },
  { key: 'newsprint', name: 'Newsprint', blurb: 'Greyscale with a serif face, like a newspaper. No colour to distract.' },
  { key: 'rose', name: 'Rose', blurb: 'A pale pink-red wash. Warm and friendly.' },
  { key: 'cvd', name: 'Colour-blind safe', blurb: 'Blue and orange score colours instead of red and green.' },
  { key: 'pop', name: 'Pop art', blurb: 'Comic-book halftone, bold outlines.' },
  { key: 'pirate', name: 'Pirate', blurb: 'Parchment, wood and gold.' },
  { key: 'space', name: 'Space age', blurb: 'Retro sci-fi poster stripes.' },
  { key: 'steampunk', name: 'Steampunk', blurb: 'Brass gears on navy panels.' },
];
const darkQuery = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

const settings = (() => {
  let saved = {};
  try {
    saved = JSON.parse(localStorage.getItem(SETTINGS_KEY)) || {};
  } catch (error) {}
  return {
    mode: ['light', 'dark', 'system'].includes(saved.mode) ? saved.mode : 'system',
    theme: THEMES.some((th) => th.key === saved.theme) ? saved.theme : 'classic',
    lang: saved.lang === 'es' ? 'es' : 'en',
    haptics: saved.haptics !== false,
    sounds: saved.sounds !== false,
    remindersOff: Array.isArray(saved.remindersOff) ? saved.remindersOff.filter((x) => typeof x === 'string') : [], // see chReminderId
  };
})();

function saveSettings() {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch (error) {}
}

// ---- Haptic feedback ----
// The only place that drives the motor. Buttons, menus and screens stay silent: a buzz marks something
// that happened, once, and the rarer it is the stronger it feels. docs/haptics.md lists every use.
const Haptics = (() => {
  const supported = typeof navigator.vibrate === 'function';
  const play = (pattern) => () => {
    if (!supported || !settings.haptics) return;
    try {
      navigator.vibrate(pattern);
    } catch (error) {} // feedback must never get in the way of the game
  };
  return {
    supported,
    // light
    select: play(12), // a word chosen, taken back or moved
    confirm: play(20), // a card swiped, an item bought or used
    // medium
    success: play([15, 50, 25]), // a right answer
    error: play(35), // refused, nothing lost
    warning: play(70), // a heart lost, or out of time
    // strong
    complete: play([25, 60, 55]), // a lesson finished
    celebrate: play([35, 60, 35, 60, 90]), // a boss beaten (and the world it opens) or a key earned
  };
})();

// ---- Sounds ----
// Every sound is worked out here as samples, so there are no files to load and they play offline.
const Sounds = (() => {
  const RATE = 44100, TAU = Math.PI * 2;
  const pitch = (n) => 440 * Math.pow(2, ({ C: -9, D: -7, E: -5, F: -4, G: -2, A: 0, B: 2 }[n[0]] - (n[1] === 'b' ? 1 : 0)) / 12 + (+n.slice(-1) - 4)); // C5, Eb4
  // The instruments, writing into `out`. at and dur are in seconds, v is how loud.
  const band = (out) => {
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;
    const add = (at, dur, fn) => {
      const from = Math.round(at * RATE), n = Math.min(out.length - from, Math.round(dur * RATE));
      for (let i = 0; i < n; i++) out[from + i] += fn(i / RATE);
    };
    const hiss = (at, dur, v, hz, fade) => {
      const a = Math.exp((-TAU * hz) / RATE);
      let low = 0;
      add(at, dur, (t) => {
        const x = rnd();
        low = a * low + (1 - a) * x;
        return v * (x - low) * Math.exp(-t / fade) * Math.min(1, t / 0.001);
      });
    };
    const b = {
      buzzer: (at, dur, f, v) =>
        add(at, dur, (t) => {
          let x = 0;
          for (let h = 1; h < 14; h++) x += (Math.sin(h * TAU * f * (t + 1 / RATE)) / h) * Math.exp(-h / 4);
          return v * x * Math.min(1, t / 0.012) * Math.min(1, (dur - t) / 0.05);
        }),
      arcade: (at, f, v, dur, ring = dur * 1.6, end = 0.012) =>
        add(at, dur, (t) => {
          let x = 0;
          for (let h = 1; h < 12 && h * f < 14000; h += 2) x += (Math.sin(h * TAU * f * (t + 1 / RATE)) / h) * Math.exp(-h / 7);
          return v * 0.5 * x * Math.min(1, t / 0.003) * Math.exp(-t / ring) * Math.min(1, (dur - t) / end);
        }),
      // one voice whose pitch follows hz(t); `soft`: the higher, the brighter
      voice: (at, dur, hz, v, soft, a, r, fade) => {
        let ph = 0;
        add(at, dur, (t) => {
          const f0 = hz(t);
          ph += (TAU * f0) / RATE;
          let x = 0;
          for (let h = 1; h < 14 && h * f0 < 12000; h += 2) x += (Math.sin(h * ph) / h) * Math.exp(-h / soft);
          return v * x * Math.exp(-t / fade) * Math.min(1, t / a) * Math.min(1, (dur - t) / r);
        });
      },
      // a small bell, for treasure
      bell: (at, f, v, ring) => add(at, ring * 4, (t) => v * (Math.sin(TAU * f * t) + 0.35 * Math.sin(TAU * f * 2.756 * t) * Math.exp(-t / (ring * 0.35))) * Math.min(1, t / 0.002) * Math.exp(-t / ring)),
      shaker: (at, v) => hiss(at, 0.07, v * 0.16, 6000, 0.018),
      drum: (at, v) => {
        let ph = 0;
        add(at, 0.25, (t) => {
          ph += (TAU * (150 + 170 * Math.exp(-t / 0.02))) / RATE;
          return v * 0.6 * Math.sin(ph) * Math.exp(-t / 0.06);
        });
        hiss(at, 0.05, v * 0.12, 1500, 0.012);
      },
      // "beat/length:C5+E5 ..." with `beat` seconds to the beat
      tune: (beat, v, notes) =>
        notes.split(' ').forEach((w) => {
          const [when, names] = w.split(':'), [at, dur] = when.split('/'), all = names.split('+');
          all.forEach((n) => b.arcade(at * beat, pitch(n), v / Math.sqrt(all.length), dur * beat));
        }),
      hits: (what, beat, v, beats) => beats.split(' ').forEach((at) => b[what](at * beat, v)),
    };
    return b;
  };
  // A little room round the fanfares.
  const room = (x) => {
    const wet = new Float32Array(x.length);
    [[1557, 0.62], [1867, 0.6], [2205, 0.57]].forEach(([d, g]) => {
      const c = new Float32Array(x.length);
      for (let i = 0; i < x.length; i++) {
        c[i] = x[i] + (i >= d ? g * c[i - d] : 0);
        if (i >= d) wet[i] += c[i - d] / 3;
      }
    });
    for (let i = 0; i < x.length; i++) x[i] += 0.13 * wet[i];
  };
  // [length in samples, loudness, fanfare?, the notes]
  const recipes = {
    // three quick notes stepping up, dying away like a marimba's
    right: [19812, 0.92284, false, (b) => [392, 493.9, 587.3].forEach((f, i) => b.arcade(i * 0.075, f, 0.6 + i * 0.12, i < 2 ? 0.1 : 0.3, i < 2 ? 0.07 : 0.11, 0.015))],
    wrong: [13651, 0.97695, false, (b) => {
      b.buzzer(0, 0.1, 185, 0.5);
      b.buzzer(0.14, 0.17, 165, 0.5);
    }],
    // five, ten and fifteen right answers in a row, a little grander each time
    streak5: [23337, 0.93192, true, (b) => b.tune(0.07, 0.6, '0/.9:C5 1/.9:G5 2/.9:E5 3/2.6:C6')],
    streak10: [40829, 0.93812, true, (b) => b.tune(0.07, 0.65, '0/.9:C5 1/.9:E5 2/.9:G5 3/1.4:C6 4.6/.9:D5 5.6/.9:G5 6.6/.9:B5 7.6/3:D6+G5')],
    streak15: [58790, 0.90431, true, (b) => {
      b.tune(0.07, 0.7, '0/.9:C5 1/.9:E5 2/.9:G5 3/1.4:C6 4.6/.9:D5 5.6/.9:G5 6.6/.9:B5 7.6/1.4:D6 9.2/.6:E5 9.8/.6:G5 10.4/.6:C6 11/.6:E6 11.6/1:G6+C6 12.8/3.4:C5+E6+C7');
      b.hits('shaker', 0.07, 0.9, '0 1 2 3 4.6 5.6 6.6 7.6 9.2 10.4 11.6 12.8');
    }],
    lesson: [95918, 0.84357, true, (b) => {
      b.tune(0.075, 0.7, '0/.9:C5 1/.9:E5 2/.9:G5 3/.9:C6 4/1.5:E6 6/.9:D5 7/.9:F5 8/.9:A5 9/.9:D6 10/1.5:F6 12/.9:G5 13/.9:B5 14/.9:D6 15/.9:G6 16/1.4:E6+C6 18/.9:E6+C6 19.2/.9:E6+C6 20.4/6:C5+G5+E6+C7');
      b.hits('shaker', 0.075, 0.9, '0 2 4 6 8 10 12 14 16 18 19.2 20.4');
      b.hits('drum', 0.075, 0.5, '0 4 6 10 12 16 18 19.2 20.4');
    }],
    // a lost lesson: four even steps in two voices, each half a step lower, then a low chord with a drum
    fail: [41895, 0.835, true, (b) => {
      ['E4+G4', 'Eb4+Gb4', 'D4+F4', 'Db4+E4', 'A3+C4+E4'].forEach((names, i) => {
        const all = names.split('+'), last = i === 4;
        all.forEach((n) => b.arcade(i * 0.1, pitch(n), 0.75 / Math.sqrt(all.length), last ? 0.5 : 0.085, last ? 0.3 : 0.11, last ? 0.06 : 0.02));
      });
      b.voice(0.4, 0.48, () => pitch('A2'), 0.34, 3, 0.008, 0.1, 0.336);
      [[0, 0.5], [0.2, 0.5], [0.4, 0.8]].forEach(([at, v]) => b.drum(at, v));
    }],
    // beaten by a boss: a short sad tune, soft and slow
    failBoss: [77175, 1.26, false, (b) => {
      [[0, 659.3, 0.2], [0.2, 523.3, 0.2], [0.4, 440, 0.34], [0.8, 493.9, 0.2], [1, 415.3, 0.7]].forEach(([at, f, d]) => b.arcade(at, f, 0.5, d, d * 1.5, 0.04));
      [[0, 220, 0.38], [0.4, 174.6, 0.38], [0.8, 164.8, 0.85]].forEach(([at, f, d]) => b.voice(at, d, () => f, 0.3, 2, 0.015, 0.12, d * 1.3));
    }],
    // beaten by the boss of a world: a slow march down in two voices, with a drum
    failWorld: [83790, 0.85, false, (b) => {
      [[0, 440, 523.3], [0.24, 392, 493.9], [0.48, 349.2, 440], [0.72, 329.6, 392], [0.98, 293.7, 349.2], [1.22, 220, 329.6]].forEach(([at, low, high], i) => {
        const d = i < 5 ? 0.2 : 0.62;
        [low, high].forEach((f) => b.arcade(at, f, 0.42, d, d * 1.6, 0.03));
        if (i % 2 === 0 || i === 5) b.drum(at, 0.6);
      });
      b.voice(1.22, 0.62, () => 110, 0.32, 3, 0.01, 0.2, 9);
    }],
    // a chest opens: a run up a scale of its own, little bells above it, and a chord to rest on
    treasure: [63945, 0.92, true, (b) => {
      b.tune(0.062, 0.6, '0/.9:F5 1/.9:A5 2/.9:B5 3/.9:C6 4/.9:E6 5/.9:G6 6.6/1.5:A6+D6 8.4/1.5:B6+E6 10.4/7:C7+G6+E6+C6');
      [[0.5, 'E7'], [2.5, 'G7'], [4.5, 'B7'], [10.4, 'G7'], [11.6, 'C8'], [12.8, 'E8']].forEach(([at, n]) => b.bell(at * 0.062, pitch(n), 0.16, 0.12));
      b.hits('shaker', 0.062, 0.7, '0 2 4 6.6 8.4 10.4');
    }],
  };
  const made = {};
  const samples = (name) => {
    if (made[name]) return made[name];
    const [length, gain, fanfare, write] = recipes[name];
    const out = new Float32Array(length);
    write(band(out));
    if (fanfare) room(out);
    for (let i = 0; i < length; i++) out[i] *= gain * Math.min(1, (length - i) / (RATE * (fanfare ? 0.05 : 0.02)));
    return (made[name] = out);
  };
  const buffers = {};
  let ctx = null, playing = null, until = 0, later = 0; // until: when a lesson's fanfare is over
  const start = (name, level) => {
    if (!buffers[name]) {
      const data = samples(name);
      buffers[name] = ctx.createBuffer(1, data.length, RATE);
      buffers[name].getChannelData(0).set(data);
    }
    clearTimeout(later);
    if (playing) playing.stop(); // a new result cuts off the last one
    until = name === 'lesson' ? Date.now() + (recipes[name][0] / RATE) * 1000 : 0;
    playing = ctx.createBufferSource();
    playing.buffer = buffers[name];
    playing.playbackRate.value = Math.pow(2, level / 12); // the same sound, `level` semitones higher
    playing.connect(ctx.destination);
    playing.start();
  };
  const play = (name, level = 0) => {
    if (!settings.sounds) return;
    try {
      if (!ctx) {
        if (navigator.audioSession) navigator.audioSession.type = 'ambient'; // iPhone: mix with music, obey the silent switch
        ctx = new (window.AudioContext || window.webkitAudioContext)();
      }
      if (ctx.state === 'running') return start(name, level);
      const asked = Date.now();
      // the phone put audio to sleep: wake it, but never play a result long after it happened
      ctx.resume().then(() => settings.sounds && Date.now() - asked < 400 && start(name, level)).catch(() => {});
    } catch (error) {} // sound must never get in the way of the game
  };
  return {
    samples,
    // Pitch follows the streak: every right answer in a row sounds a little higher than the last, by about a third
    // of a semitone, up to half an octave after twenty. Every fifth is a fanfare, at the height the streak has
    // reached, and the climb goes on after it. A wrong answer empties the streak, so it starts again at the bottom.
    correct(streak) {
      const level = Math.min(6, (Math.max(1, streak) - 1) * 0.3);
      if (streak && streak % 5 === 0) play('streak' + Math.min(streak, 15), level); // 20 repeats the grandest, higher
      else play('right', level);
    },
    right: () => play('right'),
    wrong: () => play('wrong'),
    lesson: () => play('lesson'), // in place of the last answer's sound
    // The summary of a session that was lost: against the boss of a world, any other boss, or in a lesson.
    fail: (boss) => play(boss === 'final' ? 'failWorld' : boss ? 'failBoss' : 'fail'),
    // Something was opened and holds a reward: once, however much is in it. It waits for a fanfare to end.
    treasure() {
      clearTimeout(later);
      const wait = until - Date.now();
      if (wait > 0 && playing) later = setTimeout(() => play('treasure'), wait);
      else play('treasure');
    },
    // Works the sounds out one at a time while a lesson opens, so the first one isn't late.
    prepare() {
      const todo = settings.sounds ? Object.keys(recipes).filter((name) => !made[name]) : [];
      const next = () => {
        const name = todo.shift();
        if (!name) return;
        samples(name);
        setTimeout(next, 40);
      };
      if (todo.length) setTimeout(next, 300);
    },
  };
})();

function currentScheme() {
  const dark = settings.mode === 'dark' || (settings.mode === 'system' && darkQuery && darkQuery.matches);
  return dark ? 'dark' : 'light';
}

function applyAppearance() {
  const root = document.documentElement;
  root.setAttribute('data-scheme', currentScheme());
  root.setAttribute('data-theme', settings.theme);
  document.querySelectorAll('.theme-swatch').forEach((sw) => sw.setAttribute('data-scheme', currentScheme()));
}
if (darkQuery) {
  const onChange = () => {
    if (settings.mode === 'system') applyAppearance();
  };
  if (darkQuery.addEventListener) darkQuery.addEventListener('change', onChange);
  else if (darkQuery.addListener) darkQuery.addListener(onChange);
}

// The themes are a 2 x 5 grid of radio cards: swatch over name.
function renderThemeGrid() {
  document.getElementById('opt-theme').innerHTML = THEMES.map(
    (th) =>
      `<button type="button" class="option-card theme-card" role="radio" aria-checked="false" tabindex="-1" data-value="${th.key}" title="${th.blurb}">` +
      `<span class="theme-swatch" data-theme="${th.key}" data-scheme="${currentScheme()}" aria-hidden="true">` +
      `<i class="sw-card"></i><i class="sw-good"></i><i class="sw-bad"></i><i class="sw-hl"></i><i class="sw-acc"></i></span>` +
      `<span class="theme-text"><span class="theme-name">${th.name}</span><span class="theme-blurb">${th.blurb}</span></span></button>`,
  ).join('');
}

function syncOptionsMenu() {
  setRadio(document.getElementById('opt-mode'), settings.mode);
  setRadio(document.getElementById('opt-theme'), settings.theme);
  disarmClearScores();
  document.getElementById('clear-status').textContent = '';
}

// ---- Clear score data (two taps, so it can't happen by accident) ----
let clearTimer = null;
function disarmClearScores() {
  const btn = document.getElementById('clear-scores');
  btn.classList.remove('is-armed');
  btn.textContent = 'Clear score data';
  clearTimeout(clearTimer);
}
function onClearScores() {
  const btn = document.getElementById('clear-scores');
  const status = document.getElementById('clear-status');
  if (!btn.classList.contains('is-armed')) {
    btn.classList.add('is-armed');
    btn.textContent = 'Tap again to erase all scores';
    status.textContent = '';
    clearTimeout(clearTimer);
    clearTimer = setTimeout(disarmClearScores, 5000);
    return;
  }
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (error) {}
  disarmClearScores();
  status.textContent = 'Score data cleared. Every word is back to not yet practised.';
}

// ---- Verb conjugator (runs inside the page, no network) ----
/* Spanish verb conjugation engine (in-page, no network).
 *
 * conjugateVerb('pensar') -> { row, tenses, notes, level }
 *   row    : the 10 strings used by the app (inf, English '', yo, tú, él, nosotros,
 *            vosotros, ellos, gerund, participle), irregular forms prefixed '*'
 *   tenses : { preterito, futuro, imperfecto, condicional, imperativo:{afirmativo,negativo} }
 *            forms written 'stem-ending'; irregular ones prefixed '*'
 *   level  : 'verified'  - one of the fully described irregular verbs / patterns
 *            'pattern'   - matched a stem-change / spelling-change pattern
 *            'regular'   - no irregularity known: treated as regular (needs a human check)
 */
(function (root) {
  'use strict';

  var VOWELS = 'aeiouáéíóúü';
  var STRIP = { á: 'a', é: 'e', í: 'i', ó: 'o', ú: 'u' };
  function strip(s) {
    return String(s).replace(/[áéíóú]/g, function (c) {
      return STRIP[c];
    });
  }
  function isVowel(c) {
    return !!c && VOWELS.indexOf(c) >= 0;
  }
  var ACCENT_OF = { a: 'á', e: 'é', i: 'í', o: 'ó', u: 'ú' };

  // ---------------------------------------------------------------- stress
  // Splits a word into vowel nuclei so a written accent can be moved when a
  // pronoun is attached (conviértete, convirtámonos, convirtiéndose...).
  function nuclei(word) {
    var res = [];
    var i = 0;
    while (i < word.length) {
      var c = word[i];
      var silentU = c === 'u' && i > 0 && (word[i - 1] === 'q' || (word[i - 1] === 'g' && 'eiéí'.indexOf(word[i + 1]) >= 0));
      if (isVowel(c) && !silentU) {
        var start = i;
        var j = i + 1;
        while (j < word.length && isVowel(word[j])) {
          var a = word[j - 1];
          var b = word[j];
          var weakA = 'iuü'.indexOf(a) >= 0;
          var weakB = 'iuü'.indexOf(b) >= 0;
          if (weakA || weakB) j++;
          else break;
        }
        res.push({ s: start, e: j });
        i = j;
      } else i++;
    }
    return res;
  }
  function stressedIndex(word) {
    var ns = nuclei(word);
    if (!ns.length) return -1;
    for (var k = 0; k < ns.length; k++) {
      var seg = word.slice(ns[k].s, ns[k].e);
      if (/[áéíóú]/.test(seg)) return k;
    }
    var last = word[word.length - 1];
    var open = isVowel(last) || last === 'n' || last === 's';
    if (ns.length === 1) return 0;
    return open ? ns.length - 2 : ns.length - 1;
  }
  function accentNucleus(word, ns, k) {
    var seg = word.slice(ns.s, ns.e);
    var strip1 = strip(seg);
    var pos = -1;
    var m = strip1.search(/[aeo]/);
    if (m >= 0) pos = m;
    else {
      pos = strip1.length > 1 ? strip1.length - 1 : 0; // iu / ui -> second
    }
    var ch = strip1[pos];
    var newSeg = seg.slice(0, pos) + (ACCENT_OF[ch] || ch) + seg.slice(pos + 1);
    return word.slice(0, ns.s) + newSeg + word.slice(ns.e);
  }
  function unaccent(word) {
    return strip(word.replace(/ü/g, 'ü')).replace(/ü/g, 'ü');
  }
  // Re-writes the accents of `word` so that it keeps the stress it had in
  // `original` (index of the stressed nucleus), following the written-accent rules.
  function reaccent(word, stressK) {
    var plainWord = word.replace(/[áéíóú]/g, function (c) {
      return STRIP[c];
    });
    var ns = nuclei(plainWord);
    if (!ns.length) return word;
    var n = ns.length;
    var last = plainWord[plainWord.length - 1];
    var open = isVowel(last) || last === 'n' || last === 's';
    var need;
    if (n === 1) need = false;
    else if (open) need = stressK !== n - 2;
    else need = stressK !== n - 1;
    var seg = plainWord.slice(ns[stressK].s, ns[stressK].e);
    if (!need && seg.length === 1 && 'iu'.indexOf(seg) >= 0) {
      // stressed weak vowel next to another vowel (hiatus) always carries the accent
      var prev = plainWord[ns[stressK].s - 1];
      var next = plainWord[ns[stressK].e];
      if (isVowel(prev) || isVowel(next)) need = true;
    }
    return need ? accentNucleus(plainWord, ns[stressK]) : plainWord;
  }
  function withClitic(word, clitic) {
    var k = stressedIndex(word);
    return reaccent(word + clitic, k);
  }

  // ------------------------------------------------------------- endings
  var PRES = {
    ar: ['o', 'as', 'a', 'amos', 'áis', 'an'],
    er: ['o', 'es', 'e', 'emos', 'éis', 'en'],
    ir: ['o', 'es', 'e', 'imos', 'ís', 'en'],
  };
  var PRET = {
    ar: ['é', 'aste', 'ó', 'amos', 'asteis', 'aron'],
    er: ['í', 'iste', 'ió', 'imos', 'isteis', 'ieron'],
    ir: ['í', 'iste', 'ió', 'imos', 'isteis', 'ieron'],
  };
  var PRET_STRONG = ['e', 'iste', 'o', 'imos', 'isteis', 'ieron'];
  var IMPF = {
    ar: ['aba', 'abas', 'aba', 'ábamos', 'abais', 'aban'],
    er: ['ía', 'ías', 'ía', 'íamos', 'íais', 'ían'],
    ir: ['ía', 'ías', 'ía', 'íamos', 'íais', 'ían'],
  };
  var FUT = ['é', 'ás', 'á', 'emos', 'éis', 'án'];
  var COND = ['ía', 'ías', 'ía', 'íamos', 'íais', 'ían'];
  var SUBJ = {
    ar: ['e', 'es', 'e', 'emos', 'éis', 'en'],
    er: ['a', 'as', 'a', 'amos', 'áis', 'an'],
    ir: ['a', 'as', 'a', 'amos', 'áis', 'an'],
  };

  // ---------------------------------------------------------------- lexicon
  function words(s) {
    return s.split(/\s+/).filter(Boolean);
  }
  var E_IE = words(
    'pensar empezar comenzar cerrar despertar sentar recomendar negar perder entender querer defender encender atender tender extender ascender descender verter nevar temblar tropezar confesar calentar regar sembrar merendar mentar acertar apretar atravesar gobernar helar fregar quebrar segregar plegar cegar manifestar serrar enterrar asentar alentar arrendar errar heder hender trasegar denegar renegar replegar desplegar entenderse reventar sosegar escarmentar concertar desconcertar despertarse sentarse cerrarse empezarse atentar aterrar aferrar ahogar'
  ).filter(function (w) {
    return w !== 'ahogar' && w !== 'aterrar' && w !== 'aferrar' && w !== 'atentar' && w !== 'entenderse' && w !== 'despertarse' && w !== 'sentarse' && w !== 'cerrarse' && w !== 'empezarse';
  });
  var E_IE_IR = words('discernir adquirir inquirir concernir');
  var I_IE = words('adquirir inquirir');
  var O_UE = words(
    'contar costar encontrar mostrar demostrar probar aprobar comprobar recordar volar soñar almorzar colgar rogar forzar esforzar reforzar mover promover conmover remover volver devolver envolver revolver resolver absolver disolver doler morder oler soler llover torcer cocer acordar acostar apostar renovar sonar tronar volcar descontar recontar desencontrar consolar poblar repoblar degollar engrosar trocar tostar renovar avergonzar rodar mostrar moler remolar holgar poder dormir morir acordarse acostarse recostar encontrarse regoldar'
  ).filter(function (w) {
    return ['poder', 'acordarse', 'acostarse', 'encontrarse', 'regoldar', 'remolar'].indexOf(w) < 0;
  });
  var U_UE = ['jugar'];
  var E_I = words(
    'pedir servir repetir seguir conseguir perseguir proseguir elegir reelegir corregir vestir medir competir impedir despedir derretir regir teñir gemir concebir rendir reñir ceñir colegir embestir expedir desvestir henchir revestir travestir freír'
  ).filter(function (w) {
    return w !== 'freír';
  });
  var IRREGULAR_BASES_ORDER = ['tener', 'venir', 'poner', 'hacer', 'traer', 'caer', 'salir', 'valer'];
  var PREFIXES = words(
    'a abs ad con contra de des dis en entre ex im in inter ob per pre pro re retro sobre sos sub subs super trans man com pos anti bien mal equi su o sus predis'
  );

  // fully described irregular verbs (taken from the app's hand-checked data)
  var LITERAL = {};
  var SPEC = {
    tener: { yo: 'tengo', change: 'e>ie', pret: 'tuv', fut: 'tendr', tu: 'ten' },
    venir: { yo: 'vengo', change: 'e>ie', pret: 'vin', fut: 'vendr', tu: 'ven' },
    poner: { yo: 'pongo', pret: 'pus', fut: 'pondr', tu: 'pon', part: 'puesto' },
    hacer: { yo: 'hago', pret: 'hic', pret3: 'hiz', fut: 'har', tu: 'haz', part: 'hecho' },
    traer: { yo: 'traigo', pret: 'traj', ger: 'trayendo', part: 'traído' },
    caer: { yo: 'caigo', ger: 'cayendo', part: 'caído' },
    salir: { yo: 'salgo', fut: 'saldr', tu: 'sal' },
    valer: { yo: 'valgo', fut: 'valdr', tu: 'val' },
  };
  var OWN = {
    decir: { yo: 'digo', change: 'e>i', pret: 'dij', fut: 'dir', tu: 'di', part: 'dicho', ger: 'diciendo' },
    saber: { yo: 'sé', pret: 'sup', fut: 'sabr', subj: 'sep' },
    poder: { change: 'o>ue', pret: 'pud', fut: 'podr', ger: 'pudiendo' },
    querer: { change: 'e>ie', pret: 'quis', fut: 'querr' },
    caber: { yo: 'quepo', pret: 'cup', fut: 'cabr', subj: 'quep' },
    andar: { pret: 'anduv' },
    oír: { yo: 'oigo', strong: 'oy', ger: 'oyendo', part: 'oído' },
    morir: { change: 'o>ue', part: 'muerto' },
    abrir: { part: 'abierto' },
    cubrir: { part: 'cubierto' },
    escribir: { part: 'escrito' },
    romper: { part: 'roto' },
    volver: { change: 'o>ue', part: 'vuelto' },
    resolver: { change: 'o>ue', part: 'resuelto' },
    freír: { part: 'frito' },
  };
  var ACCENT_IAR = words('enviar confiar guiar variar esquiar fiar criar ampliar enfriar vaciar liar rociar espiar resfriar desviar telegrafiar fotografiar');
  var ACCENT_UAR = words('continuar actuar graduar situar efectuar evaluar acentuar insinuar puntuar valuar habituar exceptuar fluctuar atenuar');

  // ----------------------------------------------------------------- helpers
  function swapLast(root, from, to) {
    var i = root.lastIndexOf(from);
    if (i < 0) return root;
    return root.slice(0, i) + to + root.slice(i + from.length);
  }
  // apply an e>ie style change to the last matching vowel of the root
  function changeStem(root, kind) {
    if (kind === 'e>ie') return swapLast(root, 'e', 'ie');
    if (kind === 'i>ie') return swapLast(root, 'i', 'ie');
    if (kind === 'e>i') return swapLast(root, 'e', 'i');
    if (kind === 'o>ue') {
      var i = root.lastIndexOf('o');
      if (i < 0) return root;
      var rep = i === 0 ? 'hue' : 'ue';
      return root.slice(0, i) + rep + root.slice(i + 1);
    }
    if (kind === 'u>ue') return swapLast(root, 'u', 'ue');
    if (kind === 'o>u') return swapLast(root, 'o', 'u');
    if (kind === 'e>i3') return swapLast(root, 'e', 'i');
    return root;
  }
  // spelling changes needed so the sound stays the same before the next letter
  function ortho(stem, type, next) {
    var soft = 'eiéí'.indexOf(next) >= 0;
    var hard = 'oaóá'.indexOf(next) >= 0;
    if (type === 'ar' && soft) {
      if (/c$/.test(stem)) return stem.slice(0, -1) + 'qu';
      if (/g$/.test(stem)) return stem + 'u';
      if (/z$/.test(stem)) return stem.slice(0, -1) + 'c';
      if (/gu$/.test(stem) && stem.__guar) return stem.slice(0, -1) + 'ü';
    }
    return stem;
  }

  function parse(inf) {
    var reflexive = false;
    var base = inf;
    if (/(ar|er|ir|ír)se$/.test(inf)) {
      reflexive = true;
      base = inf.slice(0, -2);
    }
    var m = /^(.*?)(ar|er|ir|ír)$/.exec(base);
    if (!m || !m[1]) return null;
    var type = strip(m[2]);
    return { inf: inf, base: base, reflexive: reflexive, type: type, accentedIr: m[2] === 'ír', root: m[1] };
  }

  // find irregular spec (own or derived from a base verb by prefix)
  function findSpec(base) {
    if (OWN[base]) return { spec: OWN[base], prefix: '', baseName: base };
    if (SPEC[base]) return { spec: SPEC[base], prefix: '', baseName: base };
    for (var i = 0; i < IRREGULAR_BASES_ORDER.length; i++) {
      var b = IRREGULAR_BASES_ORDER[i];
      if (base.length > b.length && base.slice(-b.length) === b) {
        var pre = base.slice(0, -b.length);
        if (PREFIXES.indexOf(pre) >= 0) return { spec: SPEC[b], prefix: pre, baseName: b };
      }
    }
    var derived = [['escribir', 'scribir'], ['cubrir', 'cubrir'], ['abrir', 'abrir'], ['volver', 'volver'], ['poner', 'poner']];
    for (var k = 0; k < derived.length; k++) {
      var d = derived[k];
      var pat = d[0];
      if (pat === 'escribir' && /scribir$/.test(base) && base !== 'escribir') return { spec: OWN.escribir, prefix: '', baseName: 'escribir' };
      if (pat === 'cubrir' && /cubrir$/.test(base) && base !== 'cubrir') return { spec: OWN.cubrir, prefix: '', baseName: 'cubrir' };
      if (pat === 'abrir' && /abrir$/.test(base) && base !== 'abrir') return { spec: OWN.abrir, prefix: '', baseName: 'abrir' };
      if (pat === 'volver' && /volver$/.test(base) && base !== 'volver') return { spec: OWN.volver, prefix: '', baseName: 'volver' };
    }
    return null;
  }

  function stemChangeOf(base, root, type) {
    if (E_IE.indexOf(base) >= 0 || E_IE_IR.indexOf(base) >= 0) return 'e>ie';
    if (I_IE.indexOf(base) >= 0) return 'i>ie';
    if (O_UE.indexOf(base) >= 0) return 'o>ue';
    if (U_UE.indexOf(base) >= 0) return 'u>ue';
    if (E_I.indexOf(base) >= 0) return 'e>i';
    if (type === 'ir' && /(ent|ert|er)$/.test(root) && !/^(hervir)$/.test(base)) {
      // sentir, mentir, convertir, preferir, sugerir, requerir ...
      if (/(entir|ertir|erir)$/.test(base)) return 'e>ie';
    }
    if (type === 'ir' && base === 'hervir') return 'e>ie';
    return null;
  }

  // ------------------------------------------------------------------ main
  function conjugateVerb(infinitive, english, options) {
    options = options || {};
    var inf = String(infinitive || '').trim().toLowerCase();
    var p = parse(inf);
    if (!p) return null;
    var notes = [];
    var base = p.base;
    var type = p.type;
    var rootStr = p.root;
    var level = 'regular';

    if (/eír$/.test(base) || /^(pre|en|re)ver$/.test(base) || /^(ir|ser|ver|haber|estar|dar)(se)?$/.test(inf) && !LITERAL[base]) return null;
    if (LITERAL[base]) {
      return finish(inf, english, literalConj(base, p), [], 'verified', p);
    }

    var found = findSpec(base);
    var spec = found ? found.spec : {};
    var prefix = found ? found.prefix : '';
    if (found) level = 'verified';
    var change = spec.change || stemChangeOf(base, rootStr, type);
    if (change && !found) level = 'pattern';
    if (level === 'regular' && (/(c|g|z|gu)$/.test(rootStr) && type !== 'ir' || /(c|g|gu)$/.test(rootStr) && (type === 'er' || type === 'ir') || /(ñ|ll)$/.test(rootStr) || /u$/.test(rootStr) && type === 'ir' || /[aeo]$/.test(rootStr) && (type === 'er' || type === 'ir') || ACCENT_IAR.indexOf(base) >= 0 || ACCENT_UAR.indexOf(base) >= 0)) level = 'pattern';
    if (/decir$/.test(base) && base !== 'decir') notes.push('Derived from decir: the future and imperative can differ - please check.');

    // ---- spelling environment
    var endsCar = type === 'ar' && /c$/.test(rootStr);
    var endsGar = type === 'ar' && /g$/.test(rootStr);
    var endsZar = type === 'ar' && /z$/.test(rootStr);
    var endsGuar = type === 'ar' && /gu$/.test(rootStr);
    var endsGer = (type === 'er' || type === 'ir') && /g$/.test(rootStr);
    var endsGuir = type === 'ir' && /gu$/.test(rootStr);
    var endsCer = (type === 'er' || type === 'ir') && /c$/.test(rootStr);
    var endsUir = type === 'ir' && /u$/.test(rootStr) && !/[gq]u$/.test(rootStr);
    var vowelRoot = (type === 'er' || type === 'ir') && /[aeo]$/.test(rootStr) && !p.accentedIr || (p.accentedIr && /[aeo]$/.test(rootStr));
    if (base === 'reír' || base === 'oír') vowelRoot = true;
    var endsNLl = (type === 'er' || type === 'ir') && /(ñ|ll)$/.test(rootStr);
    var accentVerb = ACCENT_IAR.indexOf(base) >= 0 || ACCENT_UAR.indexOf(base) >= 0;
    var ucir = type === 'ir' && /duc$/.test(rootStr);

    // ---- stems
    var strong = rootStr; // stem for yo/tú/él/ellos
    if (change) strong = changeStem(rootStr, change);
    if (spec.strong) strong = spec.strong;
    if (accentVerb) strong = rootStr.slice(0, -1) + ACCENT_OF[rootStr.slice(-1)];
    if (endsUir) strong = rootStr + 'y';
    if (prefix && spec.change) strong = changeStem(rootStr, spec.change);

    // yo form
    var yoStem = null; // stem used for yo (and subjunctive) when irregular
    var yoForm = null;
    if (spec.yo) yoForm = prefix + spec.yo;
    else if (endsCer) {
      var beforeC = rootStr.slice(-2, -1);
      if (isVowel(beforeC) || ucir) yoStem = rootStr.slice(0, -1) + 'zc';
      else yoStem = rootStr.slice(0, -1) + 'z';
      if (['hacer'].indexOf(base) >= 0) yoStem = null;
    } else if (endsGer) yoStem = rootStr.slice(0, -1) + 'j';
    else if (endsGuir) yoStem = rootStr.slice(0, -2) + 'g';
    if (change && !yoForm && !yoStem) yoStem = strong; // the stem change shows in yo
    if (change && !yoForm && yoStem && yoStem === strong && endsCer) {
      // cocer / torcer: o>ue + c>z
      yoStem = changeStem(rootStr, change);
      yoStem = yoStem.slice(0, -1) + 'z';
    }
    if (change && !yoForm && endsGuir) yoStem = changeStem(rootStr, change).slice(0, -2) + 'g';
    if (change && !yoForm && endsGer) yoStem = changeStem(rootStr, change).slice(0, -1) + 'j';
    if (change && !yoForm && endsCar) yoStem = changeStem(rootStr, change);
    if (!yoForm && yoStem == null) yoStem = strong;
    if (!yoForm) {
      if (spec.change || change) {
        // yo takes the stem change (almost always)
      }
      yoForm = yoStem + 'o';
      if (endsUir) yoForm = rootStr + 'yo';
    }

    // ---- present row
    var presEnd = PRES[type];
    var regRoot = rootStr;
    function regPres(i) {
      return regRoot + presEnd[i];
    }
    var present = [];
    present[0] = yoForm;
    var strongIdx = [1, 2, 5];
    strongIdx.forEach(function (i) {
      present[i] = strong + presEnd[i];
    });
    if (spec.strong === 'oy') {
      present[1] = 'oyes';
      present[2] = 'oye';
      present[5] = 'oyen';
    }
    present[3] = regRoot + presEnd[3];
    present[4] = regRoot + presEnd[4];
    if (vowelRoot && type === 'ir') {
      present[3] = regRoot + 'ímos';
      present[4] = regRoot + 'ís';
    }

    // gerund / participle
    var gerund;
    var weak3 = rootStr; // stem for 3rd person preterite (-ir stem changers) and gerund
    if (type === 'ir' && change) {
      if (change === 'e>ie' || change === 'e>i') weak3 = changeStem(rootStr, 'e>i');
      else if (change === 'o>ue') weak3 = changeStem(rootStr, 'o>u');
      else if (change === 'i>ie') weak3 = rootStr;
    }
    if (found && prefix && spec.change && type === 'ir') weak3 = changeStem(rootStr, 'e>i');
    var gerStem = weak3;
    if (spec.ger) gerund = prefix + spec.ger;
    else if (vowelRoot || endsUir) gerund = (endsUir ? rootStr : rootStr) + 'yendo';
    else if (endsNLl) gerund = rootStr + 'endo';
    else gerund = gerStem + (type === 'ar' ? 'ando' : 'iendo');
    if (base === 'ir') gerund = 'yendo';
    var participle;
    if (spec.part) participle = prefix + spec.part;
    else if (base === 'decir') participle = 'dicho';
    else if (type === 'ar') participle = rootStr + 'ado';
    else if (vowelRoot) participle = rootStr + 'ído';
    else participle = rootStr + 'ido';
    if (/(scribir)$/.test(base) && base !== 'escribir') participle = rootStr.slice(0, -4) + 'scrito';
    if (/cubrir$/.test(base) && base !== 'cubrir') participle = rootStr.slice(0, -5) + 'cubierto';
    if (/abrir$/.test(base) && base !== 'abrir') participle = rootStr.slice(0, -4) + 'abierto';

    // ---- subjunctive stems (also give the imperatives)
    var yoSub = null;
    if (/o$/.test(yoForm) && !/^(sé|doy|voy|estoy|soy)$/.test(yoForm)) yoSub = yoForm.slice(0, -1);
    if (spec.subj) yoSub = spec.subj;
    var subjStrong;
    var subjWeak;
    if (spec.subj) {
      subjStrong = subjWeak = spec.subj;
    } else if (spec.yo || (yoStem && yoStem !== strong && !change) || endsCer || endsGer || endsGuir) {
      // go-verbs and spelling changes: yo's stem everywhere
      subjStrong = yoSub;
      subjWeak = yoSub;
      if (change && endsCer) {
        subjStrong = yoSub;
        subjWeak = yoSub;
      }
      if (spec.yo && change) {
        subjStrong = yoSub;
        subjWeak = yoSub;
      }
    } else {
      subjStrong = endsUir ? rootStr + 'y' : strong;
      subjWeak = endsUir ? rootStr + 'y' : rootStr;
      if (type === 'ir' && change) subjWeak = weak3;
      if (change === 'e>i') subjWeak = strong;
    }
    if (accentVerb) {
      subjStrong = strong;
      subjWeak = rootStr;
    }
    if (change && !spec.subj && !spec.yo && !(endsCer || endsGer || endsGuir)) {
      subjStrong = strong;
      if (type === 'ir') subjWeak = change === 'e>i' ? strong : weak3;
      else subjWeak = rootStr;
    }
    if (change && !spec.subj && (endsCer || endsGer || endsGuir)) {
      // e.g. seguir (e>i + gu>g), elegir, corregir, torcer, cocer, volver-types
      subjStrong = yoSub;
      subjWeak = type === 'ir' && change === 'e>i' ? yoSub : subjWeak === undefined ? rootStr : yoSub;
      if (!(change === 'e>i')) {
        // cocer / torcer: nosotros uses the plain root
        subjWeak = undefined;
        var plainWeak = rootStr;
        var ssn = SUBJ[type];
        subjWeak = ortho2(plainWeak, type, ssn[3][0]);
      }
    }
    function ortho2(stem, tp, next) {
      var hard = 'aoáó'.indexOf(next) >= 0;
      var soft = 'eié'.indexOf(next) >= 0;
      if (tp === 'ar' && soft) {
        if (/c$/.test(stem)) return stem.slice(0, -1) + 'qu';
        if (/gu$/.test(stem)) return stem.slice(0, -1) + 'ü';
        if (/g$/.test(stem)) return stem + 'u';
        if (/z$/.test(stem)) return stem.slice(0, -1) + 'c';
      }
      if ((tp === 'er' || tp === 'ir') && hard) {
        if (/g$/.test(stem)) return stem.slice(0, -1) + 'j';
        if (/gu$/.test(stem) && tp === 'ir') return stem.slice(0, -2) + 'g';
        if (/c$/.test(stem)) {
          var before = stem.slice(-2, -1);
          return stem.slice(0, -1) + (isVowel(before) ? 'zc' : 'z');
        }
      }
      return stem;
    }
    function subjForm(i) {
      var sub = SUBJ[type][i];
      var st = i === 3 || i === 4 ? subjWeak : subjStrong;
      if (spec.subjFull) return spec.subjFull[i];
      if (type === 'ar') st = ortho2(st, 'ar', sub[0]);
      return { stem: st, end: sub };
    }
    // For -er/-ir verbs with a yo-derived stem the stem already has its spelling change.

    // ---- preterite
    var pret = [];
    var pretEnd = PRET[type];
    var regPretStem = rootStr;
    var starFlags = [];
    for (var i = 0; i < 6; i++) {
      var st;
      var en;
      if (spec.pret || ucir) {
        var ps = spec.pret ? prefix + spec.pret : rootStr.slice(0, -1) + 'j'; // conduc- -> conduj-
        if (ucir) ps = rootStr.slice(0, -1) + 'j';
        st = ps;
        if (spec.pret3 && i === 2) st = prefix + spec.pret3;
        en = PRET_STRONG[i];
        if (/j$/.test(ps) && i === 5) en = 'eron';
        if (spec.pret3 && i === 2) en = 'o';
      } else if (vowelRoot && (i === 2 || i === 5)) {
        st = rootStr;
        en = i === 2 ? 'yó' : 'yeron';
      } else if (endsUir && (i === 2 || i === 5)) {
        st = rootStr;
        en = i === 2 ? 'yó' : 'yeron';
      } else if (vowelRoot) {
        st = rootStr;
        en = ['í', 'íste', '', 'ímos', 'ísteis', ''][i];
        if (type === 'er' && false) en = pretEnd[i];
      } else if (type !== 'ar' && (i === 2 || i === 5) && change && type === 'ir') {
        st = weak3;
        en = pretEnd[i];
      } else if (endsNLl && (i === 2 || i === 5)) {
        st = rootStr;
        en = i === 2 ? 'ó' : 'eron';
      } else {
        st = rootStr;
        en = pretEnd[i];
        if (i === 0 && type === 'ar') {
          st = ortho2(rootStr, 'ar', 'é');
        }
      }
      pret.push({ stem: st, end: en, regStem: rootStr, regEnd: pretEnd[i] });
    }
    if (endsUir) {
      pret[0].end = 'í';
    }

    // ---- imperfect
    var impfEnd = IMPF[type];
    var impf = impfEnd.map(function (e) {
      return { stem: rootStr, end: e, regStem: rootStr, regEnd: e };
    });

    // ---- future / conditional
    var infPlain = strip(base);
    var futStem = spec.fut ? prefix + spec.fut : infPlain;
    var fut = FUT.map(function (e) {
      return { stem: futStem, end: e, regStem: infPlain, regEnd: e };
    });
    var cond = COND.map(function (e) {
      return { stem: futStem, end: e, regStem: infPlain, regEnd: e };
    });

    // ---- imperatives
    var impAff = [];
    var impNeg = [];
    var tuForm = null;
    if (spec.tu) {
      var short = spec.tu;
      tuForm = prefix + short;
      if (prefix && /^(ten|ven|pon)$/.test(short)) tuForm = prefix + ACCENT_OF[short[1]] + short.slice(2);
      if (prefix && /^(ten|ven|pon)$/.test(short)) tuForm = prefix + short[0] + ACCENT_OF[short[1]] + short.slice(2);
    }
    var tuPart = { stem: strong, end: type === 'ar' ? 'a' : 'e', regStem: rootStr, regEnd: type === 'ar' ? 'a' : 'e' };
    var subjList = [];
    for (var s = 0; s < 6; s++) subjList.push(subjForm(s));
    function fromSubj(idx, regIdx) {
      var f = subjList[idx];
      return { stem: f.stem, end: f.end, regStem: rootStr, regEnd: SUBJ[type][idx] };
    }
    impAff.push(tuForm ? { plain: tuForm, star: true } : tuPart);
    impAff.push(fromSubj(2));
    impAff.push(fromSubj(3));
    impAff.push({ vos: true });
    impAff.push(fromSubj(5));
    impNeg.push(fromSubj(1));
    impNeg.push(fromSubj(2));
    impNeg.push(fromSubj(3));
    impNeg.push(fromSubj(4));
    impNeg.push(fromSubj(5));

    // ---- build output strings
    function fmt(part) {
      if (part.plain != null) return (part.star ? '*' : '') + part.plain;
      var star = strip(part.stem) !== strip(part.regStem) || strip(part.end) !== strip(part.regEnd) || (accentVerb && part.stem !== part.regStem);
      return (star ? '*' : '') + part.stem + '-' + part.end;
    }
    var reflexivePron = ['me', 'te', 'se', 'nos', 'os', 'se'];
    function pron(i, s) {
      if (!p.reflexive) return s;
      if (s[0] === '*') return '*' + reflexivePron[i] + ' ' + s.slice(1);
      return reflexivePron[i] + ' ' + s;
    }

    // present row strings with irregular stars
    function starPres(i) {
      var f = present[i];
      var reg = regPres(i);
      var irregular = f !== reg && strip(f) !== strip(reg);
      if (accentVerb && f !== reg && strip(f) === strip(reg)) irregular = true;
      if (i === 3 || i === 4) irregular = f !== reg && strip(f) !== strip(reg);
      return (irregular ? '*' : '') + f;
    }
    var row = [inf, english || ''];
    var presOut = [];
    for (var pi = 0; pi < 6; pi++) {
      var s0 = starPres(pi);
      presOut.push(s0);
    }
    // order in row: yo, tú, él, nosotros, vosotros, ellos
    var rowForms = [0, 1, 2, 3, 4, 5].map(function (k) {
      return pron(k, presOut[k]);
    });
    var regGer = type === 'ar' ? rootStr + 'ando' : rootStr + 'iendo';
    var gerOut = (gerund !== regGer ? '*' : '') + gerund;
    var regPart = type === 'ar' ? rootStr + 'ado' : rootStr + 'ido';
    var partOut = (participle !== regPart ? '*' : '') + participle;
    if (p.reflexive) {
      var g = withClitic(gerund, 'se');
      gerOut = (gerund !== regGer ? '*' : '') + g;
    }
    row = row.concat(rowForms, [gerOut, partOut]);

    function tenseList(list) {
      return list.map(function (part, i) {
        return pron(i, fmt(part));
      });
    }
    var tenses = {
      preterito: tenseList(pret),
      futuro: tenseList(fut),
      imperfecto: tenseList(impf),
      condicional: tenseList(cond),
    };
    // imperatives
    var afirm = [];
    var neg = [];
    var infNoR = strip(base).slice(0, -1);
    impAff.forEach(function (part, i) {
      if (part.vos) {
        var vos = base.slice(0, -1) + '-d';
        if (p.reflexive) {
          // convertid + os -> convertíos; levantad + os -> levantaos
          vos = type === 'ir' ? rootStr + 'íos' : base.slice(0, -1) + 'os';
          if (base === 'ir') vos = 'idos';
        }
        afirm.push(vos);
        return;
      }
      var txt = fmt(part);
      if (p.reflexive) {
        var star = txt[0] === '*';
        var plainTxt = (star ? txt.slice(1) : txt).replace('-', '');
        var cl = ['te', 'se', 'nos', 'os', 'se'][i];
        if (i === 2) plainTxt = plainTxt.replace(/s$/, '');
        txt = (star ? '*' : '') + withClitic(plainTxt, cl);
      }
      afirm.push(txt);
    });
    impNeg.forEach(function (part, i) {
      var txt = fmt(part);
      var cl = ['te', 'se', 'nos', 'os', 'se'][i];
      if (p.reflexive) {
        if (txt[0] === '*') txt = '*' + cl + ' ' + txt.slice(1);
        else txt = cl + ' ' + txt;
      }
      neg.push(txt);
    });
    tenses.imperativo = { afirmativo: afirm, negativo: neg };

    if (level === 'regular') notes.push('No irregularity known for this verb - treated as regular. Please check the forms.');
    if (p.reflexive) notes.push('Reflexive verb: pronouns added.');
    return { row: row, tenses: tenses, notes: notes, level: level, reflexive: p.reflexive };
  }

  function finish(inf, english, conj, notes, level, p) {
    var row = [inf, english || ''].concat(conj.row);
    return { row: row, tenses: conj.tenses, notes: notes, level: level, reflexive: p.reflexive };
  }
  function literalConj(base) {
    return LITERAL[base];
  }

  function setLiteral(map) {
    Object.keys(map).forEach(function (k) {
      LITERAL[k] = map[k];
    });
  }

  var api = { conjugateVerb: conjugateVerb, setLiteral: setLiteral, strip: strip, _stress: { stressedIndex: stressedIndex, reaccent: reaccent, withClitic: withClitic } };
  root.SpanishConjugator = api;
})(typeof window !== 'undefined' ? window : this);
window.SpanishConjugator.setLiteral({"haber": {"row": ["*he", "*has", "*ha", "*hemos", "habéis", "*han", "habiendo", "habido"], "tenses": {"preterito": ["*hub-e", "*hub-iste", "*hub-o", "*hub-imos", "*hub-isteis", "*hub-ieron"], "futuro": ["*habr-é", "*habr-ás", "*habr-á", "*habr-emos", "*habr-éis", "*habr-án"], "imperfecto": ["hab-ía", "hab-ías", "hab-ía", "hab-íamos", "hab-íais", "hab-ían"], "condicional": ["*habr-ía", "*habr-ías", "*habr-ía", "*habr-íamos", "*habr-íais", "*habr-ían"]}}, "ser": {"row": ["*soy", "*eres", "*es", "*somos", "*sois", "*son", "siendo", "sido"], "tenses": {"preterito": ["*fu-i", "*fu-iste", "*fu-e", "*fu-imos", "*fu-isteis", "*fu-eron"], "futuro": ["ser-é", "ser-ás", "ser-á", "ser-emos", "ser-éis", "ser-án"], "imperfecto": ["*er-a", "*er-as", "*er-a", "*ér-amos", "*er-ais", "*er-an"], "condicional": ["ser-ía", "ser-ías", "ser-ía", "ser-íamos", "ser-íais", "ser-ían"], "imperativo": {"afirmativo": ["*sé", "*se-a", "*se-amos", "se-d", "*se-an"], "negativo": ["*se-as", "*se-a", "*se-amos", "*se-áis", "*se-an"]}}}, "estar": {"row": ["*estoy", "*estás", "*está", "estamos", "estáis", "*están", "estando", "estado"], "tenses": {"preterito": ["*estuv-e", "*estuv-iste", "*estuv-o", "*estuv-imos", "*estuv-isteis", "*estuv-ieron"], "futuro": ["estar-é", "estar-ás", "estar-á", "estar-emos", "estar-éis", "estar-án"], "imperfecto": ["est-aba", "est-abas", "est-aba", "est-ábamos", "est-abais", "est-aban"], "condicional": ["estar-ía", "estar-ías", "estar-ía", "estar-íamos", "estar-íais", "estar-ían"], "imperativo": {"afirmativo": ["*est-á", "est-é", "est-emos", "esta-d", "est-én"], "negativo": ["est-és", "est-é", "est-emos", "est-éis", "est-én"]}}}, "ir": {"row": ["*voy", "*vas", "*va", "*vamos", "*vais", "*van", "*yendo", "ido"], "tenses": {"preterito": ["*fu-i", "*fu-iste", "*fu-e", "*fu-imos", "*fu-isteis", "*fu-eron"], "futuro": ["ir-é", "ir-ás", "ir-á", "ir-emos", "ir-éis", "ir-án"], "imperfecto": ["*ib-a", "*ib-as", "*ib-a", "*íb-amos", "*ib-ais", "*ib-an"], "condicional": ["ir-ía", "ir-ías", "ir-ía", "ir-íamos", "ir-íais", "ir-ían"], "imperativo": {"afirmativo": ["*ve", "*vay-a", "*vamos", "i-d", "*vay-an"], "negativo": ["*vay-as", "*vay-a", "*vay-amos", "*vay-áis", "*vay-an"]}}}, "dar": {"row": ["*doy", "das", "da", "damos", "dais", "dan", "dando", "dado"], "tenses": {"preterito": ["*d-i", "*d-iste", "*d-io", "*d-imos", "*d-isteis", "*d-ieron"], "futuro": ["dar-é", "dar-ás", "dar-á", "dar-emos", "dar-éis", "dar-án"], "imperfecto": ["d-aba", "d-abas", "d-aba", "d-ábamos", "d-abais", "d-aban"], "condicional": ["dar-ía", "dar-ías", "dar-ía", "dar-íamos", "dar-íais", "dar-ían"], "imperativo": {"afirmativo": ["d-a", "d-é", "d-emos", "da-d", "d-en"], "negativo": ["d-es", "d-é", "d-emos", "d-eis", "d-en"]}}}, "ver": {"row": ["veo", "ves", "ve", "vemos", "veis", "ven", "viendo", "*visto"], "tenses": {"preterito": ["*v-i", "v-iste", "v-io", "v-imos", "v-isteis", "v-ieron"], "futuro": ["ver-é", "ver-ás", "ver-á", "ver-emos", "ver-éis", "ver-án"], "imperfecto": ["*ve-ía", "*ve-ías", "*ve-ía", "*ve-íamos", "*ve-íais", "*ve-ían"], "condicional": ["ver-ía", "ver-ías", "ver-ía", "ver-íamos", "ver-íais", "ver-ían"], "imperativo": {"afirmativo": ["v-e", "*ve-a", "*ve-amos", "ve-d", "*ve-an"], "negativo": ["*ve-as", "*ve-a", "*ve-amos", "*ve-áis", "*ve-an"]}}}});

// ---- Customise verbs ----
const cv = {
  rows: document.getElementById('cv-rows'),
  count: document.getElementById('cv-count'),
  sort: 'english',
  dir: 'asc',
  onlyCustom: false,
  armed: null,
};
// Verbs that shipped with the app; anything else was added by the user.
const BUILTIN_VERBS = new Set(DEFAULT_VERBS.map((r) => r[0]));
const isCustomVerb = (inf) => !BUILTIN_VERBS.has(inf);
const CUSTOM_ICON =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20l1-4L16.5 4.5a2 2 0 0 1 2.8 0l.2.2a2 2 0 0 1 0 2.8L8 19z"/><path d="M14.5 6.5l3 3"/></svg>';
const ac = {
  root: document.getElementById('ac'),
  input: document.getElementById('ac-input'),
  list: document.getElementById('ac-list'),
  clear: document.getElementById('ac-clear'),
  active: -1,
  open: false,
  shown: [],
};

function persistWords() {
  try {
    localStorage.setItem(WORDS_STORAGE_KEY, JSON.stringify(WORDS.data));
  } catch (error) {}
}

// Takes a verb out of the app (its row and all its conjugations are kept in
// removedVerbs so it can be added back later).
function removeVerb(infinitive) {
  const rows = verbs.filter((row) => row[0] === infinitive);
  if (!rows.length) return;
  const removed = WORDS.data.removedVerbs.filter((r) => r.row[0] !== infinitive);
  removed.push({ row: rows[0], tenses: verbTenses[infinitive] || null });
  WORDS.data.removedVerbs = removed;
  for (let i = verbs.length - 1; i >= 0; i--) if (verbs[i][0] === infinitive) verbs.splice(i, 1);
  delete verbTenses[infinitive];
  persistWords();
}

// Adds a verb with everything that goes with it: the ten present-tense /
// participle values and the full set of tenses and imperatives. This is the
// one place new verbs enter the app - a lookup service can call it later.
function addVerb(row, tenses) {
  if (!Array.isArray(row) || row.length !== 10) return false;
  for (let i = verbs.length - 1; i >= 0; i--) if (verbs[i][0] === row[0]) verbs.splice(i, 1);
  verbs.push(row);
  if (tenses) verbTenses[row[0]] = tenses;
  WORDS.data.removedVerbs = WORDS.data.removedVerbs.filter((r) => r.row[0] !== row[0]);
  persistWords();
  return true;
}

const plain = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const englishKey = (row) => plain(row[1]).replace(/^to\s+/, '');
function sortedVerbs() {
  let list = verbs.slice();
  if (cv.onlyCustom) list = list.filter((r) => isCustomVerb(r[0]));
  if (cv.sort === 'spanish') list.sort((a, b) => a[0].localeCompare(b[0], 'es'));
  else list.sort((a, b) => englishKey(a).localeCompare(englishKey(b), 'en'));
  if (cv.dir === 'desc') list.reverse();
  return list;
}

function updateCvCount() {
  const mine = verbs.filter((r) => isCustomVerb(r[0])).length;
  cv.count.textContent = cv.onlyCustom ? `${mine} added by you` : `${verbs.length} verbs`;
}

function disarmRemove() {
  if (cv.armed) {
    cv.armed.classList.remove('is-armed');
    cv.armed.setAttribute('aria-label', cv.armed.dataset.label);
  }
  cv.armed = null;
}

function renderCvRows(flashInfinitive) {
  disarmRemove();
  cv.rows.innerHTML = sortedVerbs()
    .map(
      (row) =>
        `<li class="cv-row" data-inf="${escapeHtml(row[0])}"><div class="cv-row-in">` +
        (isCustomVerb(row[0]) ? `<span class="cv-custom" title="Added by you" role="img" aria-label="Added by you">${CUSTOM_ICON}</span>` : '<span></span>') +
        `<span class="cv-en">${escapeHtml(row[1])}</span><span class="cv-es">${escapeHtml(row[0])}</span>` +
        `<button type="button" class="rm-btn" data-label="Remove ${escapeHtml(row[0])}" aria-label="Remove ${escapeHtml(row[0])}"></button></div></li>`,
    )
    .join('');
  if (!cv.rows.innerHTML && cv.onlyCustom) {
    cv.rows.innerHTML = '<li class="cv-empty">You haven\u2019t added any verbs yet.</li>';
  }
  document.querySelectorAll('.cv-sort').forEach((b) => {
    const on = b.dataset.sort === cv.sort;
    b.setAttribute('aria-pressed', String(on));
    if (on) b.dataset.dir = cv.dir;
    else delete b.dataset.dir;
    b.setAttribute('aria-label', `${b.dataset.sort === 'english' ? 'English' : 'Spanish'}${on ? (cv.dir === 'asc' ? ', A to Z' : ', Z to A') : ''}`);
  });
  updateCvCount();
  if (flashInfinitive) {
    const li = Array.from(cv.rows.children).find((r) => r.dataset.inf === flashInfinitive);
    if (li) {
      li.classList.add('is-new');
      li.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }
  }
}

// First tap arms the minus (it turns into a red cross); the second removes
// the verb: the row slides left and the rows below close up.
function onRowButton(btn) {
  const li = btn.closest('.cv-row');
  if (cv.armed !== btn) {
    disarmRemove();
    cv.armed = btn;
    btn.classList.add('is-armed');
    btn.setAttribute('aria-label', `Confirm: remove ${li.dataset.inf}`);
    return;
  }
  cv.armed = null;
  removeVerb(li.dataset.inf);
  updateCvCount();
  syncAcVisibility();
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) {
    li.remove();
    return;
  }
  li.style.maxHeight = li.offsetHeight + 'px';
  li.classList.add('is-leaving');
  setTimeout(() => {
    li.classList.add('is-collapsing');
    setTimeout(() => li.remove(), 230);
  }, 260);
}

// ---- Add verbs: local first, then Wiktionary / MyMemory ----
// Typing searches (1) verbs you removed and verbs you looked up before,
// then (2) after a short pause, two free web services: MyMemory turns an
// English word into Spanish verbs, Wiktionary lists Spanish verbs starting
// with what you typed. Picking one builds every tense with the conjugator
// built into this page, shows a preview, and adds it once you confirm.
const VERB_CACHE_KEY = 'spanish-flashcards:verb-cache';
const VERB_CACHE_MAX = 300;
const INFINITIVE_RE = /^[a-zñáéíóúü]+(ar|er|ir|ír)(se)?$/;
const SEARCH_DELAY = 700;
const verbCache = (function () {
  try {
    const d = JSON.parse(localStorage.getItem(VERB_CACHE_KEY));
    if (d && Array.isArray(d.entries))
      return d.entries.filter((e) => e && typeof e.es === 'string' && typeof e.en === 'string').slice(0, VERB_CACHE_MAX);
  } catch (error) {}
  return [];
})();
function cacheVerb(es, en) {
  const i = verbCache.findIndex((e) => e.es === es);
  if (i >= 0) verbCache.splice(i, 1);
  verbCache.unshift({ es, en });
  verbCache.length = Math.min(verbCache.length, VERB_CACHE_MAX);
  try {
    localStorage.setItem(VERB_CACHE_KEY, JSON.stringify({ v: 1, entries: verbCache }));
  } catch (error) {}
}
const haveVerb = (es) => verbs.some((r) => r[0] === es);
const searchState = { timer: null, ctrl: null, token: 0, remote: [], status: '', memo: new Map() };
// English meanings for Spanish results (filled in after the search).
const meaningMemo = new Map();
verbCache.forEach((e) => meaningMemo.set(e.es, e.en));

function normQuery(raw) {
  return plain(raw.trim()).replace(/^to\s+/, '');
}
// Local candidates, English matches ahead of Spanish ones.
function localCandidates(q) {
  const seen = new Set();
  const pool = [];
  WORDS.data.removedVerbs.forEach((r) => pool.push({ es: r.row[0], en: r.row[1], kind: 'removed' }));
  verbCache.forEach((e) => pool.push({ es: e.es, en: e.en, kind: 'cache' }));
  const out = [];
  pool.forEach((c) => {
    if (seen.has(c.es) || haveVerb(c.es)) return;
    seen.add(c.es);
    const en = plain(c.en).replace(/^to\s+/, '');
    const es = plain(c.es);
    let rank = -1;
    if (en.startsWith(q)) rank = 0;
    else if (en.includes(q)) rank = 1;
    else if (es.startsWith(q)) rank = 2;
    else if (es.includes(q)) rank = 3;
    if (rank >= 0) out.push({ item: c, rank });
  });
  out.sort((a, b) => a.rank - b.rank || a.item.es.localeCompare(b.item.es, 'es'));
  return out.map((o) => o.item);
}
function acMatches() {
  const q = normQuery(ac.input.value);
  if (!q) return [];
  const list = localCandidates(q);
  const seen = new Set(list.map((c) => c.es));
  const addRemote = (kind) =>
    searchState.remote.forEach((c) => {
      // a result only appears once it has both its Spanish and its English
      if (c.kind === kind && (kind !== 'api-es' || meaningMemo.get(c.es)) && !seen.has(c.es) && !haveVerb(c.es) && !WORDS.data.removedVerbs.some((r) => r.row[0] === c.es)) {
        seen.add(c.es);
        list.push(kind === 'api-es' ? Object.assign({}, c, { en: meaningMemo.get(c.es) }) : c);
      }
    });
  addRemote('api-en');
  addRemote('api-es');
  const typedInf = ac.input.value.trim().toLowerCase();
  const settled = searchState.status === '' || searchState.status === 'offline';
  if (settled && !list.length && INFINITIVE_RE.test(typedInf) && !haveVerb(typedInf)) {
    list.push({ es: typedInf, en: '', kind: 'typed' });
  }
  return list;
}

// -- web lookups (each can fail; the page carries on with what it has) --
async function fetchJson(url, ctrl) {
  const res = await fetch(url, { signal: ctrl.signal });
  if (!res.ok) throw new Error('HTTP ' + res.status);
  return res.json();
}
async function translateToSpanish(word, ctrl) {
  const phrase = 'to ' + word;
  const d = await fetchJson('https://api.mymemory.translated.net/get?langpair=en|es&q=' + encodeURIComponent(phrase), ctrl);
  const raw = [];
  if (d && d.responseData && d.responseData.translatedText) raw.push(d.responseData.translatedText);
  ((d && d.matches) || []).slice(0, 3).forEach((m) => m && m.translation && raw.push(m.translation));
  const out = [];
  raw.forEach((t) => {
    const w = String(t).trim().toLowerCase().replace(/[.!?¡¿]+$/g, '');
    if (INFINITIVE_RE.test(w) && !out.some((o) => o.es === w)) out.push({ es: w, en: phrase, kind: 'api-en' });
  });
  return out;
}
// English side: Datamuse lists English verbs that start with what was typed
// (sub -> subtract, subscribe...), then each is translated to Spanish.
async function lookupEnglish(q, ctrl) {
  let words = [];
  let expanded = false;
  if (/^[a-z]{2,}$/.test(q)) {
    try {
      const d = await fetchJson('https://api.datamuse.com/words?md=p&max=40&sp=' + encodeURIComponent(q + '*'), ctrl);
      words = (d || []).filter((x) => x && /^[a-z]+$/.test(x.word || '') && (x.tags || []).indexOf('v') >= 0).map((x) => x.word);
      expanded = true;
    } catch (error) {}
  }
  if (words.indexOf(q) < 0) words.unshift(q);
  words = words.slice(0, 5);
  const results = await Promise.allSettled(words.map((w) => translateToSpanish(w, ctrl)));
  if (results.every((r) => r.status === 'rejected')) throw new Error('translate failed');
  const out = [];
  results.forEach((r) => r.status === 'fulfilled' && r.value.forEach((c) => !out.some((o) => o.es === c.es) && out.push(c)));
  return out;
}
async function lookupSpanish(q, ctrl) {
  const url =
    'https://en.wiktionary.org/w/api.php?action=query&list=search&format=json&origin=*&srnamespace=0&srlimit=30&srsearch=' +
    encodeURIComponent('incategory:"Spanish verbs" ' + q + '*');
  const d = await fetchJson(url, ctrl);
  const hits = (d && d.query && d.query.search) || [];
  const out = [];
  hits.forEach((h) => {
    const w = String(h.title || '').toLowerCase();
    if (INFINITIVE_RE.test(w) && plain(w).startsWith(q) && !out.some((o) => o.es === w)) out.push({ es: w, en: '', kind: 'api-es' });
  });
  return out;
}
async function lookupMeaning(es) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 6000);
  try {
    try {
      const d = await fetchJson('https://en.wiktionary.org/api/rest_v1/page/definition/' + encodeURIComponent(es), ctrl);
      const entries = (d && d.es) || [];
      const verb = entries.find((e) => /verb/i.test(e.partOfSpeech || '')) || entries[0];
      const def = verb && verb.definitions && verb.definitions[0] && verb.definitions[0].definition;
      if (def) {
        let t = String(def).replace(/<[^>]*>/g, '').replace(/&[a-z#0-9]+;/g, ' ').trim();
        t = t.split(/[;:(]/)[0].trim().replace(/,.*$/, '').trim();
        if (t && t.length <= 40) return /^to\s/i.test(t) ? t.toLowerCase() : 'to ' + t.toLowerCase();
      }
    } catch (error) {}
    const d2 = await fetchJson('https://api.mymemory.translated.net/get?langpair=es|en&q=' + encodeURIComponent(es), ctrl);
    const t2 = d2 && d2.responseData && d2.responseData.translatedText;
    if (t2) {
      const w = String(t2).trim().toLowerCase().replace(/[.!?]+$/g, '');
      if (w && w.length <= 40) return /^to\s/.test(w) ? w : 'to ' + w;
    }
  } catch (error) {
  } finally {
    clearTimeout(timer);
  }
  return '';
}
function scheduleSearch() {
  clearTimeout(searchState.timer);
  if (searchState.ctrl) searchState.ctrl.abort();
  searchState.ctrl = null;
  const q = normQuery(ac.input.value);
  searchState.remote = [];
  searchState.status = '';
  if (q.length < 2) return;
  // Eight local matches are plenty: no need to ask the web.
  if (localCandidates(q).length >= 8) return;
  if (searchState.memo.has(q)) {
    searchState.remote = searchState.memo.get(q);
    return;
  }
  searchState.timer = setTimeout(() => runSearch(q), SEARCH_DELAY);
  searchState.status = 'pending';
}
async function runSearch(q) {
  const ctrl = new AbortController();
  searchState.ctrl = ctrl;
  const token = ++searchState.token;
  searchState.status = 'searching';
  acRender();
  const timer = setTimeout(() => ctrl.abort(), 8000);
  const results = await Promise.allSettled([lookupEnglish(q, ctrl), lookupSpanish(q, ctrl)]);
  clearTimeout(timer);
  if (token !== searchState.token) return;
  const merged = [];
  results.forEach((r) => r.status === 'fulfilled' && merged.push(...r.value));
  const failed = results.every((r) => r.status === 'rejected');
  // Nothing is shown until everything is ready: Spanish results wait for
  // their English meanings so each row appears complete.
  if (!failed) await fillMeanings(merged.filter((c) => c.kind === 'api-es' && !haveVerb(c.es)), ctrl);
  if (token !== searchState.token || normQuery(ac.input.value) !== q) return;
  searchState.remote = merged;
  searchState.status = failed ? 'offline' : '';
  if (!failed) searchState.memo.set(q, merged);
  acRender();
}
// Looks up English meanings for Spanish results, a few at a time.
async function fillMeanings(items, ctrl) {
  const todo = items.filter((c) => !meaningMemo.has(c.es)).slice(0, 12);
  for (let i = 0; i < todo.length; i += 4) {
    if (ctrl.signal.aborted) return;
    await Promise.all(
      todo.slice(i, i + 4).map(async (c) => {
        meaningMemo.set(c.es, (await lookupMeaning(c.es)) || '');
      }),
    );
  }
}

// Verbs already in the list that match what was typed in full.
function alreadyAdded() {
  const q = normQuery(ac.input.value);
  if (q.length < 2) return [];
  return verbs
    .filter((r) => {
      if (plain(r[0]) === q) return true;
      return r[1].split(/[\/,]/).some((m) => plain(m.trim()).replace(/^to\s+/, '') === q);
    })
    .slice(0, 3);
}
function acRender() {
  ac.shown = acMatches();
  const en = (c) => {
    return c.en ? escapeHtml(c.en) : '';
  };
  const rows = ac.shown
    .map(
      (c, i) =>
        `<li class="ac-option${i === ac.active ? ' is-active' : ''}" role="option" id="ac-opt-${i}" aria-selected="${i === ac.active}" data-i="${i}">` +
        `<span></span><span class="en">${en(c)}</span><span class="es">${escapeHtml(c.es)}${c.kind === 'typed' ? '<small>use this verb</small>' : ''}</span><span></span></li>`,
    )
    .join('');
  const done = ac.shown.length
    ? ''
    : alreadyAdded()
        .map(
          (r) =>
            `<li class="ac-option is-done" role="option" aria-disabled="true" aria-selected="false"><span></span><span class="en">${escapeHtml(r[1])}</span><span class="es">${escapeHtml(r[0])}<small>already added</small></span><span></span></li>`,
        )
        .join('');
  let note = '';
  const st = searchState.status;
  if (st === 'pending' || st === 'searching') note = 'Searching\u2026';
  else if (st === 'offline') note = 'Couldn\u2019t reach the search services. Type a verb in full to use it.';
  else if (!ac.shown.length && !done) note = 'No matching verbs';
  ac.list.innerHTML = rows + done + (note ? `<li class="ac-empty" role="presentation">${note}</li>` : '');
  ac.input.setAttribute('aria-activedescendant', ac.active >= 0 ? `ac-opt-${ac.active}` : '');
  ac.clear.hidden = !ac.input.value;
}
function acOpen() {
  ac.open = true;
  ac.root.classList.add('is-open');
  ac.list.hidden = false;
  ac.input.setAttribute('aria-expanded', 'true');
  acRender();
}
function acClose() {
  ac.open = false;
  ac.active = -1;
  ac.root.classList.remove('is-open');
  ac.list.hidden = true;
  ac.input.setAttribute('aria-expanded', 'false');
  ac.input.setAttribute('aria-activedescendant', '');
}
function syncAcVisibility() {}
function acMove(step) {
  const n = ac.shown.length;
  if (!n) return;
  if (!ac.open) acOpen();
  ac.active = ac.active < 0 ? (step > 0 ? 0 : n - 1) : (ac.active + step + n) % n;
  acRender();
  const opt = document.getElementById(`ac-opt-${ac.active}`);
  if (opt) opt.scrollIntoView({ block: 'nearest' });
}

// -- preview before adding --
const ap = {
  root: document.getElementById('ac-preview'),
  es: document.getElementById('ap-es'),
  level: document.getElementById('ap-level'),
  en: document.getElementById('ap-en'),
  notes: document.getElementById('ap-notes'),
  forms: document.getElementById('ap-forms'),
  add: document.getElementById('ap-add'),
  cancel: document.getElementById('ap-cancel'),
  current: null,
  edited: false,
};
const formHtml = (s) => {
  const star = s[0] === '*';
  const t = escapeHtml((star ? s.slice(1) : s).replace(/-/g, ''));
  return star ? `<span class="irregular">${t}</span>` : t;
};
function hidePreview() {
  ap.root.hidden = true;
  ap.current = null;
}
function showPreview(c, saved) {
  // A verb that was in the list before (built in, or added earlier) shows
  // its own saved forms; anything new is built by the conjugator.
  const built = window.SpanishConjugator && window.SpanishConjugator.conjugateVerb(c.es, saved ? saved.row[1] : c.en);
  const conj = saved
    ? { row: saved.row, tenses: saved.tenses || (built && built.tenses), notes: [], level: 'saved' }
    : built;
  if (saved && !conj.tenses) {
    ac.list.innerHTML = '<li class="ac-empty" role="presentation">That verb can\u2019t be shown right now.</li>';
    ac.list.hidden = false;
    return;
  }
  if (!conj) {
    ac.list.innerHTML = '<li class="ac-empty" role="presentation">That verb can\u2019t be built automatically.</li>';
    ac.list.hidden = false;
    return;
  }
  ap.current = { es: c.es, conj, saved: saved || null };
  ap.edited = false;
  ap.es.textContent = c.es;
  const known = saved ? saved.row[1] : c.en || meaningMemo.get(c.es) || '';
  c = Object.assign({}, c, { en: known });
  ap.en.value = known;
  ap.level.textContent =
    conj.level === 'saved' ? 'saved earlier' : conj.level === 'regular' ? 'treated as regular' : conj.level === 'pattern' ? 'pattern-based' : 'known irregular';
  ap.level.dataset.level = conj.level;
  ap.notes.textContent = conj.notes.join(' ');
  const r = conj.row;
  const t = conj.tenses;
  const line = (label, arr) => `<div class="ap-line"><b>${label}</b><span>${arr.map(formHtml).join(' \u00b7 ')}</span></div>`;
  ap.forms.innerHTML =
    line('Present', r.slice(2, 8)) +
    line('Gerund / participle', r.slice(8, 10)) +
    line('Pretérito', t.preterito) +
    line('Imperfecto', t.imperfecto) +
    line('Futuro', t.futuro) +
    line('Condicional', t.condicional) +
    (t.imperativo ? line('Imperativo +', t.imperativo.afirmativo) + line('Imperativo \u2212', t.imperativo.negativo) : '');
  ap.root.hidden = false;
  acClose();
  if (!c.en && !saved) {
    ap.en.placeholder = 'Looking up the meaning\u2026';
    lookupMeaning(c.es).then((m) => {
      if (ap.current && ap.current.es === c.es && !ap.edited && !ap.en.value) ap.en.value = m;
      if (ap.current && ap.current.es === c.es) ap.en.placeholder = 'e.g. to break';
    });
  } else ap.en.placeholder = 'e.g. to break';
  ap.en.focus();
}
function confirmAdd() {
  if (!ap.current) return;
  let en = ap.en.value.trim();
  if (!en) {
    ap.en.focus();
    ap.en.classList.add('is-invalid');
    return;
  }
  if (!/^to\s/i.test(en)) en = 'to ' + en;
  const { es, conj } = ap.current;
  const row = conj.row.slice();
  row[1] = en;
  const tenses = conj.tenses;
  addVerb(row, tenses);
  cacheVerb(es, en);
  hidePreview();
  ac.input.value = '';
  ac.clear.hidden = true;
  scheduleSearch();
  acClose();
  renderCvRows(es);
}
ap.en.addEventListener('input', () => {
  ap.edited = true;
  ap.en.classList.remove('is-invalid');
});
ap.en.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    confirmAdd();
  } else if (e.key === 'Escape') {
    hidePreview();
    ac.input.focus();
  }
});
ap.add.addEventListener('click', confirmAdd);
ap.cancel.addEventListener('click', () => {
  hidePreview();
  ac.input.focus();
});

function acChoose(i) {
  const c = ac.shown[i];
  if (!c) return;
  const entry = c.kind === 'removed' ? WORDS.data.removedVerbs.find((r) => r.row[0] === c.es) : null;
  showPreview(c, entry);
}

ac.input.addEventListener('input', () => {
  ac.active = -1;
  hidePreview();
  scheduleSearch();
  if (!ac.input.value.trim()) {
    acClose();
    ac.clear.hidden = true;
    return;
  }
  if (!ac.open) acOpen();
  else acRender();
});
ac.input.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowDown') {
    e.preventDefault();
    acMove(1);
  } else if (e.key === 'ArrowUp') {
    e.preventDefault();
    acMove(-1);
  } else if (e.key === 'Home' && ac.open) {
    e.preventDefault();
    ac.active = 0;
    acRender();
  } else if (e.key === 'End' && ac.open) {
    e.preventDefault();
    ac.active = ac.shown.length - 1;
    acRender();
  } else if (e.key === 'Enter') {
    if (ac.open && ac.active >= 0) {
      e.preventDefault();
      acChoose(ac.active);
    } else if (ac.open && ac.shown.length === 1) {
      e.preventDefault();
      acChoose(0);
    }
  } else if (e.key === 'Escape') {
    if (ac.open) {
      e.preventDefault();
      e.stopPropagation();
      acClose();
    } else if (ac.input.value) {
      ac.input.value = '';
      scheduleSearch();
      acRender();
      ac.clear.hidden = true;
    }
  }
});
ac.input.addEventListener('blur', () => acClose());
ac.input.addEventListener('focus', () => {
  if (ac.input.value.trim()) acOpen();
});
// mousedown (not click) so the input keeps focus and the popup stays open
ac.list.addEventListener('mousedown', (e) => {
  e.preventDefault();
  const opt = e.target.closest('.ac-option:not(.is-done)');
  if (opt) acChoose(Number(opt.dataset.i));
});
ac.list.addEventListener('mousemove', (e) => {
  const opt = e.target.closest('.ac-option:not(.is-done)');
  if (opt && Number(opt.dataset.i) !== ac.active) {
    ac.active = Number(opt.dataset.i);
    ac.list.querySelectorAll('.ac-option').forEach((o) => o.classList.toggle('is-active', o === opt));
  }
});
ac.clear.addEventListener('mousedown', (e) => e.preventDefault());
ac.clear.addEventListener('click', () => {
  ac.input.value = '';
  ac.active = -1;
  hidePreview();
  scheduleSearch();
  acClose();
  ac.clear.hidden = true;
  ac.input.focus();
});

function openCustomise() {
  cv.sort = cv.sort || 'english';
  ac.input.value = '';
  hidePreview();
  scheduleSearch();
  acClose();
  renderCvRows();
  window.scrollTo(0, 0);
}

// ---- Wiring ----
document.getElementById('options-button').addEventListener('click', () => showSetupStep(el.stepOptions));
document.getElementById('open-customise').addEventListener('click', () => {
  state.customiseFrom = el.stepOptions;
  showSetupStep(el.stepCustomise);
});
document.getElementById('verbs-customise-button').addEventListener('click', () => {
  state.customiseFrom = el.stepVerbs;
  showSetupStep(el.stepCustomise);
});
renderThemeGrid();
applyAppearance();
wireRadioGroup(document.getElementById('opt-mode'), (value) => {
  settings.mode = value;
  saveSettings();
  applyAppearance();
  setRadio(document.getElementById('opt-mode'), value);
});
wireRadioGroup(document.getElementById('opt-theme'), (value) => {
  settings.theme = value;
  saveSettings();
  applyAppearance();
  setRadio(document.getElementById('opt-theme'), value);
});
const soundSwitch = document.getElementById('sound-switch');
soundSwitch.setAttribute('aria-checked', String(settings.sounds));
soundSwitch.addEventListener('click', () => {
  settings.sounds = !settings.sounds;
  saveSettings();
  soundSwitch.setAttribute('aria-checked', String(settings.sounds));
  Sounds.right(); // a sample when switched on; silent when switched off
});
const hapticSwitch = document.getElementById('haptic-switch');
hapticSwitch.setAttribute('aria-checked', String(Haptics.supported && settings.haptics));
if (!Haptics.supported) {
  hapticSwitch.disabled = true;
  document.getElementById('haptic-sub').textContent = 'This device or browser cannot vibrate.';
}
hapticSwitch.addEventListener('click', () => {
  settings.haptics = !settings.haptics;
  saveSettings();
  hapticSwitch.setAttribute('aria-checked', String(settings.haptics));
  Haptics.success(); // a sample when switched on; silent when switched off
});
document.getElementById('clear-scores').addEventListener('click', onClearScores);
cv.rows.addEventListener('click', (e) => {
  const btn = e.target.closest('.rm-btn');
  if (btn) {
    e.stopPropagation();
    onRowButton(btn);
  }
});
document.querySelectorAll('.cv-sort').forEach((b) =>
  b.addEventListener('click', () => {
    // a second tap on the active column reverses the order
    if (cv.sort === b.dataset.sort) cv.dir = cv.dir === 'asc' ? 'desc' : 'asc';
    else {
      cv.sort = b.dataset.sort;
      cv.dir = 'asc';
    }
    renderCvRows();
  }),
);
document.getElementById('cv-only-custom').addEventListener('change', (e) => {
  cv.onlyCustom = e.target.checked;
  renderCvRows();
});
// Tapping anywhere else (or Escape) puts an armed minus back.
document.addEventListener('click', (e) => {
  if (cv.armed && !e.target.closest('.rm-btn')) disarmRemove();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') disarmRemove();
});

// =========================================================================
// Wire everything up
// =========================================================================

document.querySelectorAll('#step-home .mode-card').forEach((btn) =>
  btn.addEventListener('click', () => {
    const mode = btn.dataset.mode;
    if (mode === 'challenge') return chOpenMap(); // Adventure is one journey, so it opens on the map
    showSetupStep(mode === 'learn' ? el.stepLearn : el.stepCategory);
  }),
);
document
  .querySelectorAll('#step-category .option-card')
  .forEach((btn) => btn.addEventListener('click', onCategorySelect));
wireRadioGroup(document.getElementById('vm-tense'), (value) => {
  state.tense = value;
  syncVerbsMenu(); // the Improve (N) total follows the tense
  saveMenuPrefs();
});
wireRadioGroup(document.getElementById('vm-words'), (value) => {
  state.practiceMode = value;
  setRadio(document.getElementById('vm-words'), value);
  saveMenuPrefs();
});
wireRadioGroup(document.getElementById('vm-regularity'), (value) => {
  state.regularity = value;
  syncVerbsMenu(); // Improve (N) follows Regular / Both / Irregular too
  saveMenuPrefs();
});
wireRadioGroup(document.getElementById('vm-language'), (value) => {
  state.language = value;
  setRadio(document.getElementById('vm-language'), value);
  saveMenuPrefs();
});
el.goButton.addEventListener('click', startSession);

// Nouns / adjectives menu
el.categoryGrid.addEventListener('click', (event) => {
  const card = event.target.closest('.cat-card');
  if (card) toggleCategory(card.dataset.key);
});
el.selectAllButton.addEventListener('click', toggleSelectAll);
window.addEventListener('resize', fitMenuText);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitMenuText);
let fitQueued = false;
new MutationObserver(() => {
  if (fitQueued) return;
  fitQueued = true;
  requestAnimationFrame(() => { fitQueued = false; fitMenuText(); });
}).observe(document.querySelector('.setup-step').parentNode, {
  attributes: true, attributeFilter: ['hidden'], subtree: true, childList: true, characterData: true,
});
wireRadioGroup(document.getElementById('vv-words'), (value) => {
  state.practiceMode = value;
  setRadio(document.getElementById('vv-words'), value);
  saveMenuPrefs();
});
wireRadioGroup(document.getElementById('vv-language'), (value) => {
  state.language = value;
  setRadio(document.getElementById('vv-language'), value);
  saveMenuPrefs();
});
el.vocabGoButton.addEventListener('click', startSession);
el.languageGoButton.addEventListener('click', startSession);
document
  .querySelectorAll('#step-language .option-card')
  .forEach((btn) => btn.addEventListener('click', onLanguageSelect));

state.slots.forEach((slot) => {
  slot.root.addEventListener('pointerdown', onPointerDown);
  slot.root.addEventListener('pointermove', onPointerMove);
  slot.root.addEventListener('pointerup', onPointerUp);
  slot.root.addEventListener('pointercancel', onPointerCancel);
});

startPronounCycle();
el.pronounButtons.forEach((btn) => {
  // Hold the labels still while the pointer or keyboard is on a button, so
  // what you tap is what you see.
  const hold = (on) => () => {
    // Freeze all the paired buttons together so they never fall out of step.
    if (on) pronounHeld.add(btn);
    else pronounHeld.delete(btn);
  };
  btn.addEventListener('pointerenter', (e) => {
    if (e.pointerType === 'mouse') hold(true)();
  });
  btn.addEventListener('pointerleave', (e) => {
    if (e.pointerType === 'mouse') hold(false)();
  });
  btn.addEventListener('focus', () => {
    if (btn.matches(':focus-visible')) hold(true)();
  });
  btn.addEventListener('blur', hold(false));
  btn.addEventListener('click', (event) => {
    onPronounButton(btn);
    // Mouse/touch users go straight back to swiping; keyboard users
    // (click detail 0) keep their place in the toggle group.
    if (event.detail !== 0 && isSessionActive()) activeSlot().root.focus();
  });
  btn.addEventListener('keydown', (event) => {
    if (event.code !== 'ArrowLeft' && event.code !== 'ArrowRight') return;
    event.preventDefault();
    // Left / right follow what is on screen (the one-row layout reorders the buttons).
    const pos = (b) => {
      const r = b.getBoundingClientRect();
      return Math.round(r.top / 10) * 100000 + r.left;
    };
    const buttons = Array.from(el.pronounButtons).sort((x, y) => pos(x) - pos(y));
    const step = event.code === 'ArrowRight' ? 1 : -1;
    const next = buttons[(buttons.indexOf(btn) + step + buttons.length) % buttons.length];
    next.focus();
  });
});

el.restartButton.addEventListener('click', returnToLastMenu);
el.replayButton.addEventListener('click', restartSameDeck);
el.setupBackButton.addEventListener('click', onSetupBack);
// From the flip cards, "back" returns to the menu the session was started
// from (choices kept); returnToLastMenu() also cancels any in-flight swipe
// and resets the deck.
el.sessionBackButton.addEventListener('click', returnToLastMenu);

// Offline / installable app support (needs https or localhost).
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}

// ---- Phone back button / back gesture -----------------------------------
// The browser history mirrors how deep in the app you are (0 = home,
// 1 = Flashcards menu / Adventure map / Learn, 2 = a menu, a map panel or a lesson, 3 = customise verbs /
// cards / results, 4 = a verb preview),
// so the Android back button and the iPhone edge swipe step back one screen
// instead of leaving. At the main menu they leave the app as usual.
var navReady = false;
var histDepth = 0;
var histIgnore = 0;

// =========================================================================
// Challenge mode: multiple-choice sessions
// =========================================================================
// The engine part (items, questions, distractors, queue, lives, streaks) has
// no DOM code, so it is easy to test. The screen part follows it.
var CH = {
  LIVES: 3,
  MILESTONES: [5, 10, 15, 20],
  FEEDBACK_MS: { correct: 750, wrong: 2600 },
};

CH.cap = (s) => (s ? s.replace(/^([\u00bf\u00a1]*)(.)/, (_, mark, c) => mark + c.toUpperCase()) : s);
// Comparison form: lower case, no accents, punctuation or leading article, so
// "La puerta" / "puerta" or "to eat" / "eat" count as the same answer.
CH.norm = (s) =>
  String(s)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[\u00bf?\u00a1!.,]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^(the|a|an|some|to|el|la|los|las|un|una|unos|unas)\s+/, '');
CH.article = (s) => {
  const m = /^(el|un)\s|^(la|una)\s|^(los|unos)\s|^(las|unas)\s/i.exec(s);
  return m ? (m[1] ? 'm' : m[2] ? 'f' : m[3] ? 'mp' : 'fp') : '';
};
CH.shuffle = (list) => {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

// ---- Items: one entry per thing that can be asked about ----
// { id, en, es, groups: [category keys], kind }  (en / es are what the learner sees)
// The word lists explain themselves in brackets ("our (f.)") and list meanings with slashes ("of / from").
// Flashcards show them like that. In the adventure an answer is only ever one plain meaning:
//   en    the meaning that is asked, and `alts` every meaning that is right, each on its own
//   tags  who is meant, shown as badges (CH_MARKS). What else there is to say is said after the answer (chLearnNote)
// Saved progress uses the original wording, so the lists themselves stay as they are.
const CH_PLAIN = {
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
  'letter (of the alphabet)': ['letter'],
  'American (US)': ['American'],
  bigote: ['moustache'], // the list has the Spanish word on both sides
  Korea: ['South Korea'],
};
// ---- Nouns and the article ----
// The list says "father" beside "el padre". A question has the article in both languages ("the father", "el
// padre"), or in neither, where English has none: days, colours, a few names.
const CH_BARE = /^(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday|red|blue|green|yellow|orange|purple|pink|black|white|gray|brown|violet|India|chess|first aid|photography|mechanics|homework|hunger|livestock)$/;
// Entries of the lists that say too little, or not quite the right thing. See docs/vocabulary.md for the reasons
// and sources. The lists stay as they are: Flashcards and saved progress use them.
//   en    the meaning(s) to ask for, without article
//   es    the forms that are asked in turn;  also  other words that are right, because they are said elsewhere or
//         are the short or the long form;  bare  no article;  asIs  an article in Spanish only
const CH_NOUN_FIX = {
  // people
  'child|el niño': { en: 'child / boy' },
  'kid|el niño': { en: 'child / boy' },
  'boy|el muchacho': { also: ['el chico', 'el niño'] },
  'girl|la niña': { also: ['la chica', 'la muchacha'] },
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
  'typical dish|la comida tradicional': { en: 'traditional food', also: ['la comida típica'] },
  'strawberries and cream|las fresas con crema': { also: ['las fresas con nata', 'las frutillas con crema'] },
  'main courses|los platos principales': { also: ['los principales', 'los segundos', 'los platos fuertes'] },
  // house and clothes
  'furniture|el mueble': { en: 'piece of furniture' },
  'stairs|la escalera': { also: ['las escaleras'] },
  'rug|la alfombra': { en: 'rug / carpet' },
  'bedroom|el dormitorio': { also: ['la habitación', 'el cuarto', 'la recámara'] },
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
  'doctor|el doctor': { also: ['el médico', 'la doctora', 'la médica'] },
  'nurse|el enfermero': { also: ['la enfermera'] },
  'waiter|el camarero': { also: ['el mesero', 'el mozo'] },
  'worker|el trabajador': { also: ['el obrero', 'la trabajadora'] },
  'farmer|el granjero': { also: ['el agricultor'] },
  // nature, time, animals
  'fall|el otoño': { en: 'fall / autumn' },
  'land|la tierra': { en: 'land / earth' },
  'ground|el suelo': { en: 'ground / floor' },
  'route|la vía': { en: 'road / track' },
  'tour|el paseo': { en: 'walk / stroll' },
  'mistake|el error': { en: 'mistake / error' },
  'dawn|el amanecer': { en: 'dawn / sunrise' },
  'dusk|el atardecer': { en: 'dusk / sunset' },
  'afternoon|la tarde': { en: 'afternoon / evening' },
  'deer|el venado': { also: ['el ciervo'] },
  'donkey|el burro': { also: ['el asno'] },
  'pig|el cerdo': { also: ['el puerco', 'el chancho', 'el cochino'] },
  'puppy|el perrito': { also: ['el cachorro'] },
  'poultry|las aves': { en: 'birds', also: ['los pájaros'] },
  'sabertooth|el tigre dientes de sable': { en: 'saber-toothed tiger' },
  'flock|el rebaño': { en: 'flock / herd' },
  // things
  'pot|la vasija': { en: 'vessel / pot' },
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
  'bumper cars|carros chocones': { also: ['autos chocones', 'coches de choque'] },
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
  'rollerblades|patines en línea': { also: ['los patines en línea'] },
  'work|la obra': { en: 'work of art', also: ['la obra de arte'] },
  'doll|el muñeco': { also: ['la muñeca'] },
  'East|el Este': { also: ['el Oriente'] },
  'India|la India': { also: ['India'], asIs: true },
  'glass|el vidrio': { bare: true }, // the material; "the glass" is el vaso
  'Andes Mountains|Montañas de los Andes': { en: 'Andes Mountains', es: ['las montañas de los Andes'], also: ['los Andes'] },
  'language|el idioma': { also: ['la lengua'] },
  'position|el puesto': { en: 'position / post' },
  'setting|el escenario': { en: 'stage / setting' },
  'spot|la mancha': { en: 'spot / stain' },
  // greetings
  'nice to meet you|mucho gusto': { also: ['encantado', 'encantada'] },
  'welcome|bienvenido': { also: ['bienvenida', 'bienvenidos', 'bienvenidas'] },
  'excuse me / sorry|perdón': {},
};
const CH_WORD_FIX = {
  'tiny / little|pequeñajo': {},
  'beautiful|hermoso': { also: ['bonito', 'bello', 'bonita', 'bella'] },
  'quiet|tranquilo': { en: 'calm / quiet' },
  'standing|parado': { also: ['de pie'] },
  'clumsy|patoso': { also: ['torpe'] },
  'friendly|amigable': { also: ['simpático', 'simpática', 'amistoso', 'amistosa'] },
  'American (US)|estadounidense': { also: ['americano', 'americana'] },
  'fat|gordo': {},
  'hot|caliente': {},
};
// Notes that only mark the grammar of the Spanish word. They are taught after the answer (see chLearnNote).
const CH_GRAMMAR_NOTE = /^(m|f)\.( sing\.| pl\.)?$/;
const chOnce = (list) => list.filter((x, i) => list.findIndex((y) => y.toLowerCase() === x.toLowerCase()) === i);
const chMeaningsOf = (text) => chOnce(text.split(' / ').map((x) => x.trim()).filter(Boolean));
CH.plain = (en) => {
  let text, tags;
  if (Object.prototype.hasOwnProperty.call(CH_PLAIN, en)) [text, ...tags] = CH_PLAIN[en];
  else {
    tags = [];
    text = en.replace(/\s*\(([^)]*)\)/g, (_, note) => (CH_GRAMMAR_NOTE.test(note) || tags.push(note), '')).trim();
  }
  const alts = chMeaningsOf(text);
  return { en: alts[0], alts, tags };
};
// One word of a list as the adventure asks it: both languages with an article, or both without.
function chWordItem(id, kind, [en, es], groups) {
  const fix = (kind === 'noun' && CH_NOUN_FIX[`${en}|${es}`]) || (kind !== 'noun' && CH_WORD_FIX[`${en}|${es}`]) || {};
  const p = CH.plain(fix.en || en);
  let forms = fix.es || chBothArticles(es);
  let silent = []; // right as well, but not worth a word: "el lunes" for "Monday"
  if (kind === 'noun' && !fix.asIs && /^(el|la|los|las) /.test(forms[0])) {
    if ((CH_BARE.test(p.en) && !fix.the) || fix.bare) (silent = forms), (forms = chOnce(forms.map((x) => x.replace(/^(el|la|los|las) /, ''))));
    else p.alts = p.alts.map((x) => `the ${x}`);
    p.en = p.alts[0];
  }
  return Object.assign({ id, es: forms[0], esAlts: forms, esAlso: (fix.also || []).concat(silent), silent, groups, kind }, p, { both: chTogether(p.alts) });
}
// "el/la bebé" is two answers: "el bebé" and "la bebé".
const chBothArticles = (es) => (/^el\/la /.test(es) ? ['el', 'la'].map((a) => es.replace('el/la', a)) : [es]);
// ---- A noun with another article ----
// Besides "el perro, the dog" a noun may be asked as "un perro, a dog", "unos zapatos, some shoes" or, where it
// can't be counted, as "agua, (some) water". The article is part of the question: "the" is only right for el, la,
// los, las; "a" and "an" for un, una; "some" for unos, unas and for what can't be counted.
const CH_UNCOUNTED = ['el queso', 'la comida', 'la fruta', 'la carne', 'el pan', 'el jugo', 'la leche', 'la comida tradicional', 'la arena', 'la nieve', 'el agua', 'el hielo', 'el humo', 'el heno', 'la ropa', 'el papel', 'el dinero', 'la música', 'la medicina', 'el equipaje'];
// There is only one of it, or it is not a thing one has "a" of.
const CH_ONLY_THE = ['la gente', 'la mayoría', 'el cuerpo', 'el pecho', 'la barbilla', 'los pies', 'la frente', 'las manos', 'las piernas', 'el cuello', 'la piel', 'la lengua', 'los dedos de los pies', 'la muñeca', 'la espalda', 'los vasos sanguíneos', 'la escalera', 'el pantalón', 'las fresas con crema', 'el aire', 'el cielo', 'el sol', 'la lluvia', 'el suelo', 'la tierra', 'el verano', 'el invierno', 'la primavera', 'el otoño', 'la Luna', 'el pasado', 'el amanecer', 'el atardecer', 'la verdad', 'el miedo', 'el dolor', 'el conocimiento', 'el internet', 'la educación', 'la gramática', 'el vocabulario', 'el Este', 'la India', 'el mundo', 'las montañas de los Andes', 'la policía', 'el habla', 'las fuerzas armadas', 'la escucha', 'la parte superior', 'el fondo'];
const CH_A_FOR = { el: 'un', la: 'una', los: 'unos', las: 'unas' };
const chAn = (w) => (/^(?:hour|honest|heir)/i.test(w) || (/^[aeiou]/i.test(w) && !/^(?:uni(?!n|m)|use|euro|one\b)/i.test(w)) ? 'an' : 'a');
// The ways to ask an item: 'the', and perhaps 'a' or 'some' (an uncounted noun).
function chWaysOf(p) {
  if (p.kind !== 'noun' || !p.alts || !p.alts.every((x) => /^the /.test(x)) || !p.esAlts.every((x) => /^(el|la|los|las) /.test(x)) || CH_ONLY_THE.includes(p.es)) return [];
  return ['the', chUncounted(p) ? 'some' : 'a'];
}
const chUncounted = (p) => CH_UNCOUNTED.includes(p.es) || p.alts[0] === 'the grass'; // "la hierba" is also a herb
const chWayCache = new WeakMap();
function chInWay(p, way) {
  if (way === 'the' || !chWaysOf(p).includes(way)) return p;
  const made = chWayCache.get(p);
  if (made) return made;
  const many = /^l[oa]s /.test(p.es) && p.es !== 'los grandes almacenes', bare = p.alts.map((x) => x.slice(4));
  const put = (es) => es.replace(/^(el|la|los|las) /, (_, a) => (way === 'some' ? '' : CH_A_FOR[a] + ' '));
  const out = Object.assign({}, p, { way, es: put(p.es), esAlts: p.esAlts.map(put), esAlso: (p.esAlso || []).map(put), alts: way === 'some' ? bare.flatMap((x) => [x, `some ${x}`]) : bare.map((x) => `${many ? 'some' : chAn(x)} ${x}`) });
  out.en = out.alts[0];
  out.both = way === 'some' || new Set(out.alts.map((x) => x.split(' ')[0])).size > 1 ? out.en : chTogether(out.alts);
  chWayCache.set(p, out);
  return out;
}
// "water" or "some water", in turn; each is right for the other.
function chSomeOf(p) {
  const it = chInWay(p, 'some'), alts = Math.random() < 0.5 ? it.alts : it.alts.slice().reverse();
  return Object.assign({}, it, { alts, en: alts[0], both: alts[0] });
}
// The article that would be wrong here, so that the choice between "the" and "a" is a real one.
function chOtherArticle(p, way, side) {
  const def = /^(el|la|los|las) /.exec(p.es);
  if (side === 'es') return way === 'the' ? CH_A_FOR[def[1]] : def[1];
  return way !== 'the' ? 'the' : chUncounted(p) || (def[1].length === 3 && p.es !== 'los grandes almacenes') ? 'some' : chAn(p.alts[0].slice(4));
}
const chAltsOf = (p) => p.alts || chMeaningsOf(p.en);
// Two meanings as one: "to say/tell", "the test/quiz", "of/from the". What they share is said once. Of three
// or more, or when it would get long, only the first.
function chTogether(alts) {
  if (alts.length !== 2) return alts[0];
  const [a, b] = alts.map((x) => x.split(' '));
  let i = 0, j = 0;
  while (i < Math.min(a.length, b.length) - 1 && a[i] === b[i]) i++;
  while (j < Math.min(a.length, b.length) - 1 - i && a[a.length - 1 - j] === b[b.length - 1 - j]) j++;
  const mid = (w) => w.slice(i, w.length - j).join(' '), out = [...a.slice(0, i), `${mid(a)}/${mid(b)}`, ...a.slice(a.length - j)].join(' ');
  return out.length > 26 ? alts[0] : out;
}
// The same as tiles: the two meanings are one of them, whatever is around them stands alone.
function chTogetherTiles(p) {
  const alts = chAltsOf(p), text = p.both || alts[0];
  if (alts.length !== 2 || text === alts[0]) return CH.words(text);
  const at = text.indexOf('/'), [a, b] = alts.map((x) => x.split(' '));
  let i = 0, j = 0;
  while (i < Math.min(a.length, b.length) - 1 && a[i] === b[i]) i++;
  while (j < Math.min(a.length, b.length) - 1 - i && a[a.length - 1 - j] === b[b.length - 1 - j]) j++;
  return at < 0 ? CH.words(text) : [...a.slice(0, i), `${a.slice(i, a.length - j).join(' ')}/${b.slice(i, b.length - j).join(' ')}`, ...a.slice(a.length - j)];
}

// ---- Forms of one word ----
// Masculine, feminine and their plurals say the same thing in English. The right one depends on the
// noun, so where a question has no noun every form that fits is right, and only one is offered.
const CH_KIN = [
  ['el', 'la', 'los', 'las'], ['un', 'una', 'unos', 'unas'], ['este', 'esta', 'estos', 'estas'], ['ese', 'esa', 'esos', 'esas'],
  ['aquel', 'aquella', 'aquellos', 'aquellas'], ['nuestro', 'nuestra', 'nuestros', 'nuestras'], ['vuestro', 'vuestra', 'vuestros', 'vuestras'],
  ['mío', 'mía', 'míos', 'mías'], ['tuyo', 'tuya', 'tuyos', 'tuyas'], ['otro', 'otra', 'otros', 'otras'],
  ['mucho', 'mucha', 'muchos', 'muchas'], ['poco', 'poca', 'pocos', 'pocas'], ['todo', 'toda', 'todos', 'todas'],
  ['', '', 'algunos', 'algunas'], ['', '', 'ambos', 'ambas'], ['', '', 'cuántos', 'cuántas'], ['cuánto', 'cuánta', '', ''],
  ['', '', 'nosotros', 'nosotras'], ['', '', 'vosotros', 'vosotras'], ['', '', 'ellos', 'ellas'],
];
// An adjective in its four forms: alto, alta, altos, altas; grande, grande, grandes, grandes.
function chAdjForms(es) {
  if (es === 'gratis') return [es, es, es, es];
  if (es === 'varios') return [es, 'varias', es, 'varias'];
  const plural = (w) => (/[aeiouáéó]$/.test(w) ? w + 's' : /z$/.test(w) ? w.slice(0, -1) + 'ces' : chBareEnd(w) + 'es');
  let f = es;
  if (/o$/.test(es)) f = es.slice(0, -1) + 'a';
  else if (/[áéíó][sn]$/.test(es)) f = chBareEnd(es) + 'a'; // inglés, alemán
  else if (es === 'español') f = 'española';
  return [es, f, plural(es), plural(f)];
}
// inglés -> ingles-, alemán -> aleman-: the accent goes once a syllable is added. "fácil" keeps its own.
const chBareEnd = (w) => (/[áéíó][sn]$/.test(w) ? w.slice(0, -2) + { á: 'a', é: 'e', í: 'i', ó: 'o' }[w.slice(-2, -1)] + w.slice(-1) : w);
// The other forms of an item's Spanish that are just as right, as [text, 'm' | 'f'].
const chKinCache = new Map();
function chKin(p) {
  if (!p.es || !['grammar', 'adjective'].includes(p.kind)) return [];
  if (chKinCache.has(p.id)) return chKinCache.get(p.id);
  let set = p.kind === 'adjective' ? chAdjForms(p.es) : CH_KIN.find((k) => k.includes(p.es)) || [p.es];
  // "la" and "los" are articles here, but also object pronouns ("her", "them"), which stay in their number.
  if (p.groups && p.groups[0] === 'object') set = ['los', 'las'].includes(p.es) ? ['', '', 'los', 'las'] : [p.es];
  const at = set.indexOf(p.es);
  if (set.length === 4 && set.every(Boolean) && CH_KIN[0].includes(p.es)) return set.filter((w) => w !== p.es).map((w) => [w, 'm']); // "the" is any of the four
  const many = /^(these|those)\b/.test(p.en) || at > 1;
  const one = /^(a|this|that)\b/.test(p.en);
  const out = set.map((w, i) => [w, i % 2 ? 'f' : 'm', i > 1]).filter(([w, , pl], i) => w && i !== at && w !== p.es && (many ? pl : one ? !pl : true));
  const list = out.filter(([w], i) => out.findIndex((o) => o[0] === w) === i);
  chKinCache.set(p.id, list);
  return list;
}
const chSameKin = (a, b) => a.es !== b.es && CH_KIN.some((k) => k.includes(a.es) && k.includes(b.es));

// Whether `p` is also a right answer to the question `item`. English to Spanish: it has the meaning that
// is asked, for the same person. Spanish to English: the same Spanish word.
const chSameTags = (a, b) => (a.tags || []).join() === (b.tags || []).join();
const chShare = (a, b) => chAltsOf(a).some((x) => chAltsOf(b).some((y) => CH.norm(x) === CH.norm(y)));
CH.alsoRight = (p, item, side) =>
  side === 'es' ? chSameTags(p, item) && chAltsOf(p).some((x) => CH.norm(x) === CH.norm(item.en)) : p.es.toLowerCase() === item.es.toLowerCase();

// What the learner is asked: the same English with different badges is a different question.
CH.asked = (p, side) => CH.norm(p[side]) + (side === 'en' && p.tags && p.tags.length ? '|' + p.tags.join() : '');
CH.itemsFrom = (kind, categories, listField) => {
  const byId = new Map();
  categories.forEach((c) =>
    c[listField].forEach((entry) => {
      const id = `${kind}:${entry[0]}|${entry[1]}`;
      if (!byId.has(id)) byId.set(id, chWordItem(id, kind, entry, [c.key]));
      else byId.get(id).groups.push(c.key);
    }),
  );
  return Array.from(byId.values());
};
CH.infinitiveItems = () =>
  verbs.map((row) => ({ id: `inf:${row[0]}`, en: row[1], es: row[0].replace(/^\*/, ''), groups: ['verbs'], kind: 'infinitive' }));
CH.deckItems = (deck) =>
  deck === 'nouns'
    ? CH.itemsFrom('noun', nounCategories, 'nouns')
    : deck === 'adjectives'
      ? CH.itemsFrom('adjective', adjectiveCategories, 'adjectives')
      : deck === 'grammar'
        ? CH.itemsFrom('grammar', grammarCategories, 'words')
        : CH.infinitiveItems();

// ---- Distractors ----
// Three wrong answers that are the same sort of word, can't also be right,
// and don't repeat each other. `side` is the language of the answers.
CH.distractors = (item, side, pool, fallback) => {
  const prompt = side === 'es' ? 'en' : 'es';
  const promptNorm = CH.asked(item, prompt);
  // Every answer that would be right for this prompt (several words can share a translation).
  const valid = new Set([item[side], ...(side === 'en' ? chAltsOf(item) : [...(item.esAlts || []), ...(item.esAlso || []), ...chKin(item).map((k) => k[0])])].map(CH.norm));
  pool.concat(fallback || []).forEach((p) => {
    if (CH.asked(p, prompt) === promptNorm || CH.alsoRight(p, item, side)) valid.add(CH.norm(p[side]));
  });
  const mine = CH.article(item[side]);
  const rank = (p) => {
    let score = Math.random();
    if (p.groups && item.groups && p.groups.some((g) => item.groups.includes(g))) score += 3;
    if (p.kind === item.kind) score += 2;
    if (side === 'es' && CH.article(p[side]) === mine) score += 6; // the article shouldn't give it away
    if (side === 'en' && /^to /.test(p[side]) === /^to /.test(item[side])) score += 1;
    if (Math.abs(p[side].length - item[side].length) <= 3) score += 1;
    return score;
  };
  // A word for "you" is never offered beside another word for "you", and a subject pronoun only beside
  // those of the same number (see chMayStandBeside).
  const isYou = (p) => !!p.tags && p.tags.some((t) => t === 'informal' || t === 'formal');
  const beside = chWho(item.es) && chMayStandBeside(item.es);
  // Nor a word that shares a meaning with it (de and desde are both "from"), nor another form of it
  // (nuestro, nuestra), nor two forms of one word.
  const clash = (p) => chShare(p, item) || chSameKin(p, item) || chosen.some((c) => chSameKin(c, p));
  const fair = (p) => !(isYou(item) && isYou(p)) && !(beside && chWho(p.es) && !beside.some((w) => w.word === p.es));
  const chosen = [];
  const used = new Set(valid);
  const take = (list, strict) => {
    list
      .filter((p) => p.id !== item.id && fair(p))
      .map((p) => [rank(p), p])
      .sort((a, b) => b[0] - a[0])
      .forEach(([, p]) => {
        if (chosen.length >= 3) return;
        const n = CH.norm(p[side]);
        if (strict && (valid.has(n) || CH.asked(p, prompt) === promptNorm)) return;
        if (used.has(n) || !n || (strict && clash(p)) || chSameKin(p, item) || chosen.some((c) => chSameKin(c, p))) return;
        used.add(n);
        chosen.push(p);
      });
  };
  take(pool, true);
  if (chosen.length < 3) take(fallback || [], true);
  if (chosen.length < 3) take(pool.concat(fallback || []), false); // last resort: still four distinct options
  return chosen;
};

// ---- A session ----
CH.createSession = (items, pool, hooks, opts) => {
  const s = {
    items: new Map(items.map((i) => [i.id, i])),
    pool,
    fallback: hooks && hooks.fallback ? hooks.fallback : [],
    hooks: hooks || {},
    queue: CH.shuffle(items.map((i) => i.id)),
    total: items.length,
    done: new Set(),
    lives: CH.LIVES,
    streak: 0,
    best: 0,
    wrong: 0,
    dirs: { en2es: 0, es2en: 0 },
    mode: (opts && opts.mode) || 'normal',
    answerMode: (opts && opts.answerMode) || 'build', // 'build' = Build and Check, 'immediate' = Immediate Feedback
    combo: 0,
    bestCombo: 0,
    listeners: hooks && hooks.listener ? [hooks.listener] : [],
    skipped: 0,
    status: items.length ? 'playing' : 'won',
    q: null,
    lastId: null,
  };
  return s;
};
// Roughly even English->Spanish / Spanish->English over a session, still unpredictable.
CH.pickDirection = (s) => {
  const diff = s.dirs.en2es - s.dirs.es2en;
  if (diff >= 2) return 'es2en';
  if (diff <= -2) return 'en2es';
  return Math.random() < 0.5 ? 'en2es' : 'es2en';
};
CH.nextQuestion = (s) => {
  if (s.status !== 'playing') return null;
  if (!s.queue.length) {
    s.status = 'won';
    return null;
  }
  // Never the same question twice in a row (unless it's the only one left).
  let at = 0;
  if (s.queue.length > 1 && s.queue[0] === s.lastId) at = 1;
  const id = s.queue[at];
  const own = s.items.get(id);
  // a noun comes with "the" or, two times in five, with "a" or "some"; the words around it follow
  const ways = chWaysOf(own), way = own.way || (ways.length > 1 && Math.random() < 0.4 ? ways[1] : 'the');
  const item = way === 'some' ? chSomeOf(own) : chInWay(own, way), inWay = (list) => (way === 'the' ? list : (list || []).map((p) => chInWay(p, chWaysOf(p)[1] || 'the')));
  const pool = inWay(s.pool), fallback = inWay(s.fallback);
  const dir = own.dir || CH.pickDirection(s);
  const side = dir === 'en2es' ? 'es' : 'en';
  const prompt = dir === 'en2es' ? 'en' : 'es';
  // Conjugation questions bring their own wrong answers (tiers, best first); exact
  // spelling matters there, so accents are not folded away when removing duplicates.
  let wrongTexts;
  let built = null;
  if (item.build) {
    built = item.build(dir);
    wrongTexts = built.wrong;
  } else if (item.wrongTiers) {
    const seen = new Set([item[side].toLowerCase()]);
    wrongTexts = [];
    // One from each tier first, so the options mix instead of coming from one list.
    const tiers = item.wrongTiers.map((tier) => CH.shuffle(tier));
    for (let k = 0; wrongTexts.length < 3 && k < 60; k++)
      tiers.forEach((tier) => {
        while (wrongTexts.length < 3 && tier.length) {
          const t = tier.shift();
          if (!seen.has(t.toLowerCase())) {
            seen.add(t.toLowerCase());
            wrongTexts.push(t);
            break;
          }
        }
      });
  } else wrongTexts = CH.distractors(item, side, pool, fallback).map((p) => (side === 'en' ? chTogetherTiles(p) : p.es));
  const flat = (t) => (Array.isArray(t) ? t.join(' ') : t);
  // A word with several meanings asks for one of them and accepts the others.
  const right = side === 'en' ? (item.wrongTiers ? [item.en] : chAltsOf(item)) : item.esAlts || [item.es];
  const both = !built && side === 'en' && !item.wrongTiers ? chTogetherTiles(item) : null; // two meanings share a tile
  const correctText = built ? flat(built.correct) : both ? both.join(' ') : chPick(right);
  const options = CH.shuffle([{ text: correctText, correct: true }, ...wrongTexts.map((t) => ({ text: flat(t), correct: false }))]);
  s.dirs[dir]++;
  // Other translations that are also right for this prompt (several words can share one meaning).
  const variants = [];
  if (!built && !item.wrongTiers) {
    const pn = CH.asked(item, prompt);
    pool.concat(fallback || []).forEach((p) => {
      const bare = (x) => !/^(el|la|los|las|un|una|unos|unas) /.test(x.es); // "the glass" is "el vaso", not "vidrio"
      if (p.id !== item.id && p[side] && p[prompt] && (way === 'the' || p.way === way) && !(item.kind === 'noun' && p.kind === 'noun' && bare(p) !== bare(item)) && (CH.asked(p, prompt) === pn || CH.alsoRight(p, item, side))) variants.push(...(side === 'en' ? chAltsOf(p) : p.esAlts || [p.es]));
    });
    variants.push(...right, ...(side === 'es' ? chKin(item).map((k) => k[0]).concat(item.esAlso || []) : []));
  }
  if (built && built.variants) variants.push(...built.variants);
  const tileSet = CH.makeTiles(built ? built.correct : both || correctText, wrongTexts, variants, built ? built.must : ways.length ? [chOtherArticle(own, way, side)] : null, built || {});
  s.q = {
    id,
    item: own,
    way,
    dir,
    label: item.label || '',
    prompt: built ? built.prompt : item.enVariants && dir === 'en2es' ? item.enVariants[0].main : dir === 'es2en' && item.esAlts ? chPick(item.esAlts) : prompt === 'en' && item.both ? item.both : item[prompt],
    asides: tileSet.asides,
    tags: (built ? built.tags : item.enVariants ? item.enVariants[0].tags : dir === 'en2es' && item.tags) || [],
    options,
    correctIndex: options.findIndex((o) => o.correct),
    tiles: tileSet.tiles,
    accepted: tileSet.accepted,
    correctText: (built && built.show) || correctText,
    note: chOnceNote(s, built ? built.note || null : chLearnNote(item, dir, correctText, variants, s)),
    cls: item.cls || '',
    built: [],
    missed: false,
    misses: 0,
    answerMode: s.answerMode,
    answered: false,
  };
  return s.q;
};
// ---- Word tiles ----
// The answer is built from single words. Tiles = the words of the right answer plus a few
// words taken from the plausible wrong answers (wrong pronoun, wrong ending, wrong article...).
CH.words = (t) => String(t).replace(/[¿?¡!…,]/g, '').split(/\s+/).filter(Boolean);
const CH_PRONOUN_TILES = new Set(['yo', 't\u00fa', '\u00e9l', 'ella', 'usted', 'nosotros', 'nosotras', 'vosotros', 'vosotras', 'ellos', 'ellas', 'ustedes', 'me', 'te', 'se', 'nos', 'os', 'i', 'you', 'he', 'she', 'we', 'they', 'him', 'her', 'us', 'them']);
CH.isPronoun = (w) => CH_PRONOUN_TILES.has(w.toLowerCase());
CH.MAX_PRONOUNS = 3;
// opt.whole  an answer is one tile, however many words it has ("to look for")
// opt.verbs  a verb question: few pronouns, so that the choice is mostly between verb forms
// opt.more   further wrong answers, used only for tiles
// An answer may also come as a list of tiles, when some hold several words (['we', 'looked for']).
// Two verbs that a question can't tell apart are never both on offer, in any form. This is a rule for every
// word bank: whatever a question suggests as a wrong word goes through chRivalOf first.
const CH_RIVALS = [['ser', 'estar'], ['saber', 'conocer']];
let chFamilies = null; // every form of these verbs: 'era' -> Set { 'ser' }
function chFamilyOf(word) {
  if (!chFamilies) {
    chFamilies = new Map();
    const put = (w, inf) => w && chFamilies.set(w, (chFamilies.get(w) || new Set()).add(inf));
    CH_RIVALS.flat().forEach((inf) => {
      const row = DEFAULT_VERBS.find((r) => r[0] === inf), t = DEFAULT_VERB_TENSES[inf] || {};
      row.forEach((c, i) => i !== 1 && put(chForm(c).toLowerCase(), inf));
      JSON.stringify(t).match(/"([^"]+)"(?!:)/g).forEach((c) => put(chForm(c.slice(1, -1)).toLowerCase(), inf));
    });
  }
  return chFamilies.get(word) || new Set();
}
// The words an answer rules out: the forms of a rival of any verb in it. A form that both share is no rival.
function chRivalOf(answers) {
  const mine = new Set(answers.flat().flatMap((t) => t.toLowerCase().split(' ')).flatMap((w) => [...chFamilyOf(w)]));
  const out = new Set(CH_RIVALS.flatMap((pair) => pair.filter((v) => !mine.has(v) && pair.some((o) => o !== v && mine.has(o)))));
  return (tile) => out.size > 0 && tile.toLowerCase().split(' ').some((w) => [...chFamilyOf(w)].some((v) => out.has(v)));
}
CH.makeTiles = (correct, wrongs, variants, must, opt = {}) => {
  const split = (t) => (Array.isArray(t) ? t : opt.whole ? [String(t).trim()].filter(Boolean) : CH.words(t));
  const words = split(correct);
  const accepted = [words];
  const seenAns = new Set([words.join(' ').toLowerCase()]);
  (variants || []).forEach((v) => {
    const w = split(v);
    const k = w.join(' ').toLowerCase();
    if (w.length && !seenAns.has(k)) {
      seenAns.add(k);
      accepted.push(w);
    }
  });
  const forbidden = new Set();
  accepted.forEach((a) => a.forEach((w) => forbidden.add(w.toLowerCase())));
  const rival = chRivalOf(accepted), tried = [];
  // Nor may two of the wrong words be rivals of each other.
  const fits = (w) => !rival(w) && !chRivalOf(tried)(w) && (chFamilyOf(w.toLowerCase()).size && tried.push([w]), true);
  // One new word from each wrong answer first, so the tiles mix mistakes instead of repeating one.
  const cand = [];
  const seen = new Set();
  const perWrong = [...(must || []), ...CH.shuffle(wrongs || []), ...(opt.more || [])].map((w) => CH.shuffle(split(w)));
  for (let round = 0; round < 4; round++)
    perWrong.forEach((ws) => {
      while (ws.length) {
        const w = ws.shift();
        const k = w.toLowerCase();
        if (forbidden.has(k) || seen.has(k) || !fits(w)) continue;
        seen.add(k);
        cand.push(w);
        break;
      }
    });
  const n = words.length;
  let wrong;
  if (opt.whole) wrong = cand;
  else if (opt.verbs) {
    // The bank says who may stand beside the answer. Every pronoun offered brings its own form, then
    // come the forms a lesson insists on, then other verbs for the same person. Always more forms
    // than pronouns, and never more than three pronouns unless the answer itself needs them.
    const fresh = (list) => {
      const have = new Set(forbidden);
      return list.flat().filter((w) => !have.has(w.toLowerCase()) && fits(w) && have.add(w.toLowerCase()));
    };
    const bank = opt.bank;
    const isForm = (w) => !CH.isPronoun(w);
    let prons = words.filter(CH.isPronoun).length;
    const need = [];
    // The first lessons know few verbs: a pronoun joins only while the forms still outnumber them.
    const stock = words.filter(isForm).length + fresh([...(must || []), ...bank.fill].map(split)).filter(isForm).length;
    bank.prons.forEach((c) => {
      const own = fresh([[c.word], split(c.form)]).filter((w) => !need.includes(w));
      const extra = own.filter(CH.isPronoun).length; // a reflexive form brings "te" as well as "t\u00fa"
      if (!extra || prons + extra > CH.MAX_PRONOUNS || prons + extra >= stock) return;
      prons += extra;
      need.push(...own);
    });
    const musts = fresh([need, ...(must || []).map(split)]).slice(0, need.length + 2);
    const short = prons + 1 - words.filter(isForm).length; // wrong forms needed to outnumber the pronouns
    const target = Math.max(musts.filter(isForm).length + 1, short, 3 + Math.floor(Math.random() * 2));
    // The rest are verb forms only: they come from the same people, so a stray pronoun would add nothing.
    const rest = fresh([musts, ...bank.fill.map(split)]).slice(musts.length).filter(isForm);
    wrong = musts.concat(rest.slice(0, target - musts.filter(isForm).length));
  } else wrong = cand.slice(0, n === 1 ? 3 : n < 4 ? 2 + (Math.random() < 0.5 ? 1 : 0) : n < 6 ? 2 : 1 + (Math.random() < 0.6 ? 1 : 0)); // a long answer is hard enough by its words and their order
  const base = words.map((w) => ({ text: w, correct: true })).concat(wrong.map((w) => ({ text: w, correct: false })));
  let tiles = CH.shuffle(base);
  for (let tries = 0; tries < 6 && n > 1 && tiles.slice(0, n).every((t, i) => t.text === words[i]); tries++) tiles = CH.shuffle(base);
  tiles.forEach((t, i) => (t.id = 't' + i));
  return { tiles, accepted, asides: (opt.asides || []).map((a) => ({ words: split(a.words), note: a.note })) };
};
// ---- What to remember, said after the answer ----
// Shown in a window that waits to be closed (chShowNote), and never against the clock.
// Returns { key, args } (see CH_S) or null: another meaning that is right as well, or the form that goes
// with the other gender. For adjectives only once per session; the rule is the same for all of them.
// Never the same thing twice in a session; a rule (`once`) only one time, whatever word it comes with.
function chOnceNote(s, note) {
  if (!note) return null;
  const id = note.once ? note.key : note.key + JSON.stringify(note.args);
  s.noted = s.noted || new Set();
  return s.noted.has(id) ? null : (s.noted.add(id), note);
}
// One name for each thing that is explained, for "Don't show this reminder again": it stands for the point that is
// made, not for the word or the wording. These names are stored in the settings, so they never change.
const CH_REMINDERS = { noteFem: 'gender-forms', noteMasc: 'gender-forms', noteWomen: 'gender-groups', noteMixed: 'gender-groups', noteBoth: 'gender-article', noteMany: 'number-forms', noteOne: 'number-forms', noteThe: 'articles-the', noteNoName: 'neuter-forms', noteAlso: 'other-translations', say_asQuestion: 'question-form' };
const chReminderId = (note) => CH_REMINDERS[note.key] || note.key.replace(/^say_/, 'rule-');
const chReminderOff = (note) => settings.remindersOff.includes(chReminderId(note));
const CH_WORD_NOTE = { mi: ['noteMany', 'mis', 'mis padres'], tu: ['noteMany', 'tus', 'tus padres'], su: ['noteMany', 'sus', 'sus padres'], mis: ['noteOne', 'mi', 'mi padre'], tus: ['noteOne', 'tu', 'tu padre'], sus: ['noteOne', 'su', 'su padre'], esto: ['noteNoName', 'esto'], eso: ['noteNoName', 'eso'] };
function chLearnNote(item, dir, given, variants, s) {
  if (item.kind === 'grammar') {
    if (item.groups[0] === 'articles' && CH_KIN[0].includes(item.es)) return { key: 'noteThe', args: [], once: true };
    const [key, ...args] = (['possessives', 'demonstratives'].includes(item.groups[0]) && CH_WORD_NOTE[item.es]) || [];
    if (key) return { key, args };
    const kin = chKin(item), set = CH_KIN.find((k) => k.includes(item.es));
    if (kin.length && set) {
      const at = set.indexOf(item.es), other = set[at % 2 ? at - 1 : at + 1];
      if (!other) return null;
      if (/^(ell|nosotr|vosotr)/.test(item.es)) return { key: at % 2 ? 'noteMixed' : 'noteWomen', args: [other] };
      return { key: at % 2 ? 'noteMasc' : 'noteFem', args: [other] };
    }
  }
  if (item.kind === 'adjective') {
    const fem = chAdjForms(item.es)[1];
    if (s.adjNoted || fem === item.es) return null;
    s.adjNoted = true;
    return { key: 'noteFem', args: [fem] };
  }
  if (item.esAlts && item.esAlts.length > 1 && /^(el .*\|la|un .*\|una) /.test(item.esAlts.join('|'))) return { key: 'noteBoth', args: item.esAlts };
  if (item.way === 'some') return null; // "water" and "some water" are the same thing
  if (dir === 'es2en') {
    // two meanings stand in the answer itself; more than two are told
    const alts = chAltsOf(item), more = alts.length > 2 || item.both === alts[0] ? alts.filter((x) => x !== given) : [];
    return more.length ? { key: 'noteAlso', args: [more.slice(0, 3)] } : null;
  }
  // another word with the same meaning ("el pez", "el pescado"), first the one used elsewhere ("el zumo")
  const more = chOnce((item.esAlts || []).concat(item.esAlso || [], variants)).filter((x) => x.toLowerCase() !== given.toLowerCase() && !(item.silent || []).includes(x));
  return more.length ? { key: 'noteAlso', args: [more.slice(0, 2)] } : null;
}
CH.emit = (s, name, data) => (s.listeners || []).forEach((fn) => fn(name, data || {}, s));
CH.listen = (s, fn) => s.listeners.push(fn);
const chLower = (list) => list.map((w) => w.toLowerCase());
const chSameWords = (a, b) => a.length === b.length && a.every((w, i) => w === b[i]);
CH.builtWords = (q) => q.built.map((id) => q.tiles.find((t) => t.id === id).text);
// The answer so far can still become one of the accepted answers.
CH.onTrack = (q, words) => {
  const w = chLower(words);
  return q.accepted.some((a) => {
    const l = chLower(a);
    return w.length <= l.length && chSameWords(w, l.slice(0, w.length));
  });
};
CH.isComplete = (q, words) => q.accepted.some((a) => chSameWords(chLower(words), chLower(a)));
// Marks a question finished and updates lives, streak and the queue. correct = no mistakes.
CH._resolve = (s, q, correct, late) => {
  if (q.answered) return null; // never score a question twice
  q.answered = true;
  s.lastId = q.id;
  const at = s.queue.indexOf(q.id);
  if (at >= 0) s.queue.splice(at, 1);
  const result = { correct, late: !!late, correctIndex: q.correctIndex, correctText: q.correctText, milestone: 0, q };
  // right, but there is a better way to say it
  const aside = correct && (q.asides || []).find((a) => chSameWords(chLower(CH.builtWords(q)), chLower(a.words)));
  if (aside) q.note = aside.note;
  if (correct) {
    s.done.add(q.id);
    s.streak++;
    s.best = Math.max(s.best, s.streak);
    if (CH.MILESTONES.includes(s.streak)) result.milestone = s.streak;
    if (s.hooks.onCorrect) s.hooks.onCorrect(q.item, s);
    CH.emit(s, 'answerCorrect', { q, streak: s.streak });
    if (result.milestone) CH.emit(s, 'streak', { streak: s.streak });
    if (!s.queue.length) s.status = 'won';
  } else {
    if (!late) {
      s.wrong++;
      s.streak = 0;
      s.lives--;
      if (s.hooks.onWrong) s.hooks.onWrong(q.item, s);
      CH.emit(s, 'answerWrong', { q });
      CH.emit(s, 'lifeLost', { lives: s.lives });
      CH.emit(s, 'comboBreak', { combo: 0 });
      if (s.lives <= 0) s.status = 'lost';
    }
    s.queue.push(q.id); // asked again later
  }
  CH.emit(s, 'questionDone', { q, correct });
  if (s.status !== 'playing') CH.emit(s, 'challengeDone', { status: s.status });
  result.status = s.status;
  return result;
};
// Four-option form (kept for the old tests): the tap on option `index`.
CH.answer = (s, index) => {
  const q = s.q;
  if (!q || q.answered || s.status !== 'playing' || index < 0 || index >= q.options.length || q.options[index].removed) return null;
  const r = CH._resolve(s, q, index === q.correctIndex);
  return r;
};
// Pick a tile. Build and Check: it moves into the answer, and only CH.check judges the answer.
// Immediate Feedback: the tile is judged now.
CH.place = (s, tid) => {
  const q = s.q;
  if (!q || q.answered || s.status !== 'playing') return null;
  const tile = q.tiles.find((t) => t.id === tid);
  if (!tile || tile.removed || tile.out || q.built.includes(tid)) return null;
  if (s.answerMode !== 'immediate') {
    q.built.push(tid);
    return { placed: true };
  }
  const next = CH.builtWords(q).concat(tile.text);
  if (CH.onTrack(q, next)) {
    q.built.push(tid);
    s.combo++;
    s.bestCombo = Math.max(s.bestCombo, s.combo);
    CH.emit(s, 'tileCorrect', { tile, combo: s.combo });
    const res = { placed: true, hit: true, combo: s.combo };
    if (CH.isComplete(q, next)) {
      res.complete = true;
      res.result = CH._resolve(s, q, !q.missed, q.missed);
    }
    return res;
  }
  // A miss: it breaks the combo, and the tile goes back to the bank.
  // Against the clock the question can still be answered right and doesn't come back; a word that no right
  // answer has room for is crossed out, one that belongs further on stays. In a Time Attack the lost seconds
  // are the only price; a boss, and a lesson without a clock, also take a heart.
  const clock = s.mode === 'time' || s.mode === 'boss', price = s.mode !== 'time';
  if (clock) tile.out = !CH.isNeeded(q, tile);
  else q.missed = true;
  q.misses++;
  s.wrong++;
  s.combo = 0;
  if (price) {
    s.streak = 0;
    s.lives--;
  }
  CH.emit(s, 'tileWrong', { tile });
  if (price) CH.emit(s, 'lifeLost', { lives: s.lives });
  CH.emit(s, 'comboBreak', { combo: 0 });
  if (s.hooks.onWrong && q.misses === 1) s.hooks.onWrong(q.item, s);
  if (s.lives <= 0) {
    s.status = 'lost';
    q.answered = true;
    CH.emit(s, 'challengeDone', { status: 'lost' });
  }
  return { placed: false, hit: false, miss: true, out: !!tile.out, later: clock && !tile.out, tile, status: s.status };
};
// Whether some right answer needs this tile. All of them are looked at, whatever has been placed so far, because
// words can be taken back; of a word that stands on several tiles as many are kept as an answer uses.
CH.isNeeded = (q, tile) => {
  const w = tile.text.toLowerCase(), most = Math.max(...q.accepted.map((a) => a.filter((x) => x.toLowerCase() === w).length));
  return q.tiles.filter((t) => !t.out && !t.removed && t.text.toLowerCase() === w).length <= most;
};
// Take a tile back out of the answer. Never gives a lost life back.
CH.unplace = (s, tid) => {
  const q = s.q;
  if (!q || q.answered || s.status !== 'playing') return false;
  const at = q.built.indexOf(tid);
  if (at < 0) return false;
  q.built.splice(at, 1);
  return true;
};
// Move a placed tile to another position (Build and Check only).
CH.move = (s, tid, to) => {
  const q = s.q;
  if (!q || q.answered || s.status !== 'playing' || s.answerMode === 'immediate') return false;
  const at = q.built.indexOf(tid);
  const end = Math.max(0, Math.min(q.built.length - 1, to));
  if (at < 0 || at === end) return false;
  q.built.splice(at, 1);
  q.built.splice(end, 0, tid);
  return true;
};
CH.undo = (s) => {
  const q = s.q;
  return q && q.built.length ? CH.unplace(s, q.built[q.built.length - 1]) : false;
};
// Build and Check: judge the whole answer.
CH.check = (s) => {
  const q = s.q;
  if (!q || q.answered || s.status !== 'playing' || s.answerMode === 'immediate' || !q.built.length) return null;
  return CH._resolve(s, q, CH.isComplete(q, CH.builtWords(q)));
};
// Shop items. None of them can remove the correct answer or count as a correct answer.
CH.eliminate = (s) => {
  const q = s.q;
  if (!q || q.answered || q.eliminated || s.status !== 'playing') return false;
  // Remove up to two tiles that are not part of the answer (and are not placed).
  const wrong = q.tiles.filter((t) => !t.correct && !t.removed && !t.out && !q.built.includes(t.id));
  if (!wrong.length) return false;
  CH.shuffle(wrong).slice(0, 2).forEach((t) => (t.removed = true));
  q.eliminated = true;
  return true;
};
CH.skip = (s) => {
  const q = s.q;
  if (!q || q.answered || s.status !== 'playing') return false;
  q.answered = true;
  s.lastId = q.id;
  const at = s.queue.indexOf(q.id);
  if (at >= 0) s.queue.splice(at, 1);
  s.skipped++;
  if (s.mode === 'boss') s.total--; // a boss encounter simply drops the question
  else s.queue.push(q.id); // otherwise it comes back later, still unanswered
  if (!s.queue.length) s.status = 'won';
  return true;
};
CH.heal = (s) => {
  if (s.status !== 'playing' || s.lives >= CH.LIVES) return false;
  s.lives++;
  return true;
};



// ---- Bilingual text for the Challenge UI: chs('key', ...args) ----
const CH_S = {
  tipOff: ['Don\u2019t show this reminder again', 'No volver a mostrar este aviso'],
  gotIt: ['Got it', 'Entendido'],
  instrBuild: ['Tap the words in order, then press Check.', 'Toca las palabras en orden y pulsa Comprobar.'],
  instrImmediate: ['Tap the next word. A wrong one costs a heart.', 'Palabra a palabra: cada error cuesta un corazón.'],
  instrTime: ['Tap the next word. A wrong one only costs time.', 'Palabra a palabra: un error solo cuesta tiempo.'],
  answerHere: ['Your answer', 'Tu respuesta'], // for screen readers only
  retry: ['Retry', 'Reintentar'],
  return: ['Return', 'Volver'],
  checkAnswer: ['Check', 'Comprobar'],
  wrongAnswer: ['Not quite.', 'Casi.'],
  correctAnswer: ['Answer', 'Respuesta'],
  notThat: ['Not that word', 'Esa palabra no'],
  notInIt: ['Not in this answer', 'No está en esta respuesta'],
  notYet: ['Not yet: that word comes later', 'Todavía no: esa palabra va después'],
  lateDone: ['Finished, but you missed a word. This question will come back.', 'Terminada, pero fallaste una palabra. Esta pregunta volverá.'],
  tipImmediate: ['New: Immediate Feedback. Every tile is judged as soon as you tap it. A wrong tile costs a heart, but right tiles stay in place. Undo never gives a heart back.', 'Nuevo: respuesta inmediata. Cada ficha se juzga al tocarla. Una ficha incorrecta cuesta un corazón, pero las correctas se quedan. Deshacer nunca devuelve un corazón.'],
  tipTime: ['Time Attack: every word is judged as you tap it. A word that isn’t in the answer is crossed out; one that comes later goes back and stays. Mistakes only cost time.', 'Contrarreloj: cada palabra se juzga al tocarla. Si no está en la respuesta, se tacha; si va después, vuelve y sigue disponible. Los errores solo cuestan tiempo.'],
  tipAnswer: ['Build the answer word by word. Tap a word to add it, tap it again to take it back, or drag it to change the order. Then press Check. A wrong answer costs a heart. Little words like yo or ella are optional in Spanish. On a keyboard, 1 to 9 pick the words in order and Enter checks.', 'Forma la respuesta palabra por palabra. Toca una palabra para añadirla, tócala otra vez para quitarla o arrástrala para cambiar el orden. Luego pulsa Comprobar. Una respuesta incorrecta cuesta un corazón. Palabras como yo o ella son opcionales en español. Con teclado, 1 a 9 eligen las palabras en orden e Intro comprueba.'],
  tipLives: ['A wrong answer costs a heart. Lose all three and the session ends, but progress you already earned is kept. Missed questions come back later.', 'Una respuesta incorrecta cuesta un corazón. Si pierdes los tres, la sesión termina, pero el progreso ganado se conserva. Las preguntas falladas vuelven más tarde.'],
  tipProgress: ['The bar shows how many different questions you have answered correctly. It never goes backwards.', 'La barra muestra cuántas preguntas distintas has acertado. Nunca retrocede.'],
  tipStreak: ['Answer correctly in a row to build a streak. Long streaks bring a celebration!', 'Acierta seguidas para formar una racha. ¡Las rachas largas traen una celebración!'],
  tipGroups: ['A verb lesson teaches five verbs: what they mean and their Present. Word and grammar lessons stand along the same road, and integrated lessons bring everything together. Finish verb groups 1 to 4 and "Present: regular" to earn the Foundation Key, which opens other tenses.', 'Una lección de verbos enseña cinco verbos: qué significan y su presente. Las lecciones de palabras y gramática están en el mismo camino, y las integradas lo juntan todo. Completa los grupos de verbos 1 a 4 y "Presente: regulares" para ganar la Llave de los cimientos, que abre otros tiempos.'],
  streak5: ['5 in a row! Nice streak!', '¡5 seguidas! ¡Buena racha!'],
  streak10: ['10 in a row! You are on fire!', '¡10 seguidas! ¡Estás en racha!'],
  streak15: ['15 in a row! Unstoppable!', '¡15 seguidas! ¡Imparable!'],
  streak20: ['20 in a row! Legendary!', '¡20 seguidas! ¡Legendario!'],
  xpEarned: ['XP', 'XP'],
  coinsEarned: ['Coins', 'Monedas'],
  mark_informal: ['Informal', 'Informal'],
  mark_formal: ['Formal', 'Formal'],
  mark_singular: ['Singular', 'Singular'],
  mark_plural: ['Plural', 'Plural'],
  mark_auxiliary: ['Auxiliary', 'Auxiliar'],
  mark_finished: ['Finished', 'Terminado'],
  why_informal: ['Informal: you know them well, like a friend or family.', 'Informal: alguien de confianza, como un amigo o la familia.'],
  why_formal: ['Formal: you are being polite, as with a stranger or an older person.', 'Formal: hablas con respeto, como a un desconocido o a una persona mayor.'],
  why_singular: ['Singular: you are talking to one person.', 'Singular: hablas con una sola persona.'],
  why_plural: ['Plural: you are talking to more than one person.', 'Plural: hablas con varias personas.'],
  why_auxiliary: ['An auxiliary verb helps another verb form a tense.\nFor example: he has done, he has gone, she has eaten.', 'Un verbo auxiliar ayuda a otro verbo a formar un tiempo.\nPor ejemplo: ha hecho, ha ido, ha comido.'],
  why_finished: ['Finished: it happened and it is over, so it is not “used to”.', 'Terminado: ocurrió y se acabó, no era una costumbre.'],
  // rules that a sentence shows, said once per lesson
  say_serEstar: ['“Ser” says what someone or something is: “soy doctor”, “es grande”. “Estar” says where it is or how it is right now: “estoy en casa”, “está cansada”.', '«Ser» dice qué o cómo es alguien: «soy doctor», «es grande». «Estar» dice dónde o cómo está ahora: «estoy en casa», «está cansada».'],
  say_saberConocer: ['“Saber” is to know a fact or how to do something: “sé nadar”. “Conocer” is to know a person or a place: “conozco a Ana”.', '«Saber» es tener un dato o una habilidad: «sé nadar». «Conocer» es para personas y lugares: «conozco a Ana».'],
  say_asQuestion: [(q) => `Your answer works, but remember that questions are usually formed as: ${q}`, (q) => `Tu respuesta vale, pero lo normal en inglés es: ${q}`],
  say_personalA: ['Spanish puts “a” before a person you see, call or help: “veo a la niña”.', 'Delante de una persona se pone «a»: «veo a la niña».'],
  say_adjAfter: ['Most adjectives stand after the noun and agree with it: “una casa pequeña”.', 'Casi todos los adjetivos van detrás del sustantivo y concuerdan: «una casa pequeña».'],
  say_gustar: ['“Me gusta” means that something pleases me, so the verb goes with the thing: “me gustan los trenes”.', '«Me gusta» concuerda con la cosa: «me gustan los trenes».'],
  say_gustaria: ['“Me gustaría” is the polite “I would like”.', '«Me gustaría» es una forma amable de pedir o desear.'],
  say_onDay: ['“On Monday” is “el lunes”: with “el”, and without “en”.', 'Se dice «el lunes», con «el» y sin «en».'],
  say_job: ['No article before a job: “mi padre es doctor”.', 'Delante de una profesión no hay artículo: «mi padre es doctor».'],
  say_estarNow: ['How someone feels, or what state a thing is in, takes “estar”: “está cansada”, “está abierta”.', 'Para un estado se usa «estar»: «está cansada», «está abierta».'],
  say_feel: ['“Me siento” is “I feel”: “me” says that it is about myself.', '«Me siento» viene de «sentirse»: «me» indica que hablo de mí.'],
  say_bodyThe: ['For parts of the body Spanish says “the”: “abrió los ojos”.', 'Con las partes del cuerpo se usa el artículo: «abrió los ojos».'],
  say_comoEs: ['“¿Cómo es?” asks what someone is like; “¿cómo está?” asks how they are.', '«¿Cómo es?» pregunta por la persona; «¿cómo está?», por su estado.'],
  say_itThem: ['“It” and “them” stand before the verb and agree with the thing: “la camisa, no la veo”.', '«Lo», «la», «los» y «las» van delante del verbo: «la camisa, no la veo».'],
  say_doubleNeg: ['“Nunca” and “nada” go before the verb alone, or after it together with “no”: “no quiero nada”.', '«Nunca» y «nada» van solos delante del verbo, o detrás con «no»: «no quiero nada».'],
  say_quieroQue: ['After “quiero que” the verb goes into the subjunctive: “quiero que abras”.', 'Después de «quiero que» va el subjuntivo: «quiero que abras».'],
  say_miedo: ['Spanish “has” fear: “tengo miedo”.', 'Se dice «tener miedo»: «tengo miedo».'],
  say_smallLetter: ['Nationalities take a small letter in Spanish: “español”.', 'Las nacionalidades se escriben con minúscula: «español».'],
  say_most: ['“The biggest” is “la más grande”, and “in the world” is “del mundo”.', '«La más grande del mundo»: con «de», no con «en».'],
  // what to remember, after an answer
  noteFem: [(w) => `Remember: it can also be “${w}”, for something feminine.`, (w) => `Recuerda: también puede ser «${w}», para algo femenino.`],
  noteMasc: [(w) => `Remember: it can also be “${w}”, for something masculine.`, (w) => `Recuerda: también puede ser «${w}», para algo masculino.`],
  noteWomen: [(w) => `Remember: it is “${w}” when they are all women or girls.`, (w) => `Recuerda: es «${w}» si todas son mujeres o chicas.`],
  noteMixed: [(w) => `Remember: it is “${w}” for men or a mixed group.`, (w) => `Recuerda: es «${w}» para hombres o un grupo mixto.`],
  noteBoth: [(m, f) => `“${m}” for a man or boy, “${f}” for a woman or girl.`, (m, f) => `«${m}» para un hombre o chico, «${f}» para una mujer o chica.`],
  noteThe: ['“The” is “el” or “la” for one thing, and “los” or “las” for several: el libro, la casa, los libros, las casas.', '«The» es «el» o «la» para una cosa, y «los» o «las» para varias: el libro, la casa, los libros, las casas.'],
  noteMany: [(w, x) => `Remember: it is “${w}” with several people or things, as in “${x}”.`, (w, x) => `Recuerda: es «${w}» con varias personas o cosas, como «${x}».`],
  noteOne: [(w, x) => `Remember: it is “${w}” with one person or thing, as in “${x}”.`, (w, x) => `Recuerda: es «${w}» con una sola persona o cosa, como «${x}».`],
  noteNoName: [(w) => `“${w}” stands for something you can’t or don’t name. Before a noun it changes with the noun.`, (w) => `«${w}» se usa para algo que no se nombra. Delante de un sustantivo cambia con él.`],
  next: ['Continue', 'Continuar'],
  noteAlso: [(l) => `Also right: ${l.join(', ')}.`, (l) => `También vale: ${l.join(', ')}.`],
  statRight: ['Right', 'Aciertos'],
  statWrong: ['Mistakes', 'Fallos'],
  statHearts: ['Hearts left', 'Vidas'],
  keysEarned: ['Keys earned', 'Llaves ganadas'],
  newlyUnlocked: ['Newly unlocked', 'Recién desbloqueado'],
  newEncounter: ['New encounter', 'Nuevo encuentro'],
  groupComplete: ['Lesson complete!', '¡Lección completada!'],
  groupProgress: [(a, b) => `Session ${a} of ${b} done. Play it again to finish the lesson.`, (a, b) => `Sesión ${a} de ${b} hecha. Juega otra vez para terminar la lección.`],
  backToMap: ['Back to the world map', 'Volver al mapa del mundo'],
  replay: ['Replay', 'Repetir'],
  bossVictory: ['Boss defeated!', '¡Jefe derrotado!'],
  bossDefeat: ['Boss challenge failed', 'Desafío de jefe fallido'],
  timeUp: ["Time's up!", '¡Se acabó el tiempo!'],
  timeLeft: ['Time left', 'Tiempo restante'],
  timeTaken: ['Time taken', 'Tiempo empleado'],
  bossReward: ['Boss reward', 'Recompensa del jefe'],
  mastered: ['Mastered!', '¡Dominada!'],
  // map and sheet
  mapTitle: ['World map', 'Mapa del mundo'],
  encounters: ['Encounters', 'Encuentros'],
  shopProfile: ['Shop & profile', 'Tienda y perfil'],
  zoomIn: ['Zoom in', 'Acercar'],
  zoomOut: ['Zoom out', 'Alejar'],
  fitMap: ['Show whole map', 'Ver todo el mapa'],
  start: ['Start', 'Empezar'],
  close: ['Close', 'Cerrar'],
  stLocked: ['Locked', 'Bloqueado'],
  stAvailable: ['Available', 'Disponible'],
  stComplete: ['Completed', 'Completado'],
  stMastered: ['Mastered', 'Dominado'],
  stInProgress: ['In progress', 'En curso'],
  sessionLabel: [(a, b) => `Session ${a} of ${b}`, (a, b) => `Sesión ${a} de ${b}`],
  restLabel: [(a, b) => `${a} / ${b} questions answered correctly. Play again to meet the rest.`, (a, b) => `${a} / ${b} preguntas acertadas. Juega otra vez para ver las demás.`],
  progressLabel: [(a, b) => `${a} / ${b} questions answered correctly`, (a, b) => `${a} / ${b} preguntas acertadas`],
  needsTitle: ['To unlock this you need:', 'Para desbloquear esto necesitas:'],
  needKey: [(k, g, list) => `the ${k} ${g}: complete ${list}.`, (k, g, list) => `la ${k} ${g}: completa ${list}.`],
  needGroup: [(n) => `Finish "${n}" first.`, (n) => `Completa antes "${n}".`],
  needXp: [(t, n) => `${n} ${t} XP (you can't buy this).`, (t, n) => `${n} XP de ${t} (no se puede comprar).`],
  rewardsLine: [(xp, c) => `Rewards: up to ${xp} XP and ${c} coins`, (xp, c) => `Recompensas: hasta ${xp} XP y ${c} monedas`],
  questionsLine: [(n) => `${n} questions`, (n) => `${n} preguntas`],
  worldCompleteShort: ['World complete', 'Mundo completado'],
  worldComplete: [(n) => `World complete: ${n}!`, (n) => `¡Mundo completado: ${n}!`],
  areaLabel: [(n) => `Area ${n}`, (n) => `Zona ${n}`],
  requiredWord: ['required', 'obligatorios'],
  optionalWord: ['optional', 'opcionales'],
  requiredRoute: ['Required route', 'Ruta obligatoria'],
  optionalRoute: ['Optional side challenge', 'Desafío opcional'],
  miniBoss: ['Checkpoint boss', 'Jefe de control'],
  worldBoss: ['World boss', 'Jefe del mundo'],
  worldGroups: [(a, b) => `Verb groups ${a} to ${b}.`, (a, b) => `Grupos de verbos ${a} a ${b}.`],
  worldProgress: [(a, b, c, d) => `Required lessons: ${a} / ${b}. Optional: ${c} / ${d}.`, (a, b, c, d) => `Lecciones obligatorias: ${a} / ${b}. Opcionales: ${c} / ${d}.`],
  keyEarned: ['Key earned', 'Llave ganada'],
  keyOpens: [(list) => `Opens: ${list}.`, (list) => `Abre: ${list}.`],
  keyNote: ['Keys are earned by finishing groups. They are permanent and cannot be bought.', 'Las llaves se ganan completando grupos. Son permanentes y no se pueden comprar.'],
  miniBossWhy: ['Asks about the lessons you have finished in this world. A side trip: you don\u2019t have to face it.', 'Pregunta por las lecciones que has terminado en este mundo. Es una excursión: no hace falta enfrentarse a él.'],
  worldBossWhy: ['Mixes every required lesson of this world. Beat it to open the way into the next one.', 'Mezcla todas las lecciones obligatorias de este mundo. Véncelo para abrir el camino al siguiente.'],
  worldBossNeeds: ['Reach the end of the road: finish the lessons here, or pass the shortcuts.', 'Llega al final del camino: completa las lecciones de aquí o supera los atajos.'],
  gateLocked: ['Gate locked', 'Puerta cerrada'],
  gateOpen: ['Gate open', 'Puerta abierta'],
  startHere: ['Start here', 'Empieza aquí'],
  hubName: ['Starting Kingdom', 'Reino inicial'],
  hubTip: ['Finish Infinitive 1 + Present 1 for the Foundation Key', 'Completa Infinitivo 1 + Presente 1 para la Llave Fundamental'],
  toActive: ['Go to my current lesson', 'Ir a mi lección actual'],
  regionalBoss: ['Regional boss', 'Jefe regional'],
  crossBoss: ['Roaming boss', 'Jefe errante'],
  bossNotYet: [(t, a, b) => `The ${t} regional boss appears when you complete groups ${a} to ${b}.`, (t, a, b) => `El jefe regional de ${t} aparece al completar los grupos ${a} a ${b}.`],
  bossDefeated: ['Defeated', 'Derrotado'],
  bossWaiting: ['Waiting for you', 'Te espera'],
  bossRules: [(n, s, lives) => `Answer ${n} questions before the time runs out (${s} seconds). You have ${lives} lives. Missed questions come back. Optional: use items from your bag.`, (n, s, lives) => `Responde ${n} preguntas antes de que se acabe el tiempo (${s} segundos). Tienes ${lives} vidas. Las preguntas falladas vuelven. Opcional: usa objetos de tu bolsa.`],
  bossWhyRegional: [(t, a, b) => `It appeared because you completed ${t} groups ${a} to ${b}. It only asks about those five groups.`, (t, a, b) => `Ha aparecido porque completaste los grupos ${a} a ${b} de ${t}. Solo pregunta sobre esos cinco grupos.`],
  bossWhyCross: [(g, n) => `It appeared because you completed Group ${g} in ${n} extra tenses. It mixes every tense you have finished for that group.`, (g, n) => `Ha aparecido porque completaste el grupo ${g} en ${n} tiempos extra. Mezcla todos los tiempos que has terminado de ese grupo.`],
  bossVerbs: ['Verbs tested', 'Verbos evaluados'],
  bossTenses: ['Tenses included', 'Tiempos incluidos'],
  noEncounters: ['No encounters yet. Finish five verb groups for a regional boss, or three tenses for a roaming boss.', 'Aún no hay encuentros. Completa cinco grupos de verbos para un jefe regional, o tres tiempos para un jefe errante.'],
  group: ['Group', 'Grupo'],
  devNote: ['Developer Mode: this was a test run. Nothing is saved.', 'Modo desarrollador: esto era una prueba. No se guarda nada.'],
  needWorld: [(n) => `Defeat the world boss of ${n}.`, (n) => `Vence al jefe del mundo de ${n}.`],
  worldOpened: [(n) => `New world open: ${n}!`, (n) => `¡Nuevo mundo abierto: ${n}!`],
  cls_irregular: ['Irregular verb', 'Verbo irregular'],
  cls_stem: ['Stem change', 'Cambio de raíz'],
  cls_spelling: ['Spelling change', 'Cambio ortográfico'],
  kind_verbs: ['New verbs', 'Verbos nuevos'],
  kind_words: ['New words', 'Palabras nuevas'],
  kind_mix: ['Integrated lesson', 'Lección integrada'],
  kind_cut: ['Shortcut', 'Atajo'],
  stBypassed: ['Bypassed', 'Saltada'],
  bypassedNote: ['You passed this by a shortcut. It still counts as not done, and its rewards are waiting.', 'La saltaste con un atajo. Sigue sin contar como hecha y sus recompensas te esperan.'],
  cutCovers: [(l) => `Leads past: ${l}.`, (l) => `Evita: ${l}.`],
  cutHard: ['Hard, with long questions. Passing it opens the road ahead; the lessons beside it stay there for you.', 'Difícil, con preguntas largas. Si lo superas se abre el camino; las lecciones de al lado te esperan.'],
  cutTries: [(n) => (n > 1 ? `${n} free tries. After two failures in a row a try costs coins.` : 'One free try left. After that a try costs coins.'), (n) => (n > 1 ? `${n} intentos gratis. Tras dos fallos seguidos, cada intento cuesta monedas.` : 'Queda un intento gratis. Después, cada intento cuesta monedas.')],
  cutLeave: ['Leaving after a mistake counts as a failure.', 'Salir después de un error cuenta como fallo.'],
  cutPay: [(n) => `Try for ${n} coins`, (n) => `Intentar por ${n} monedas`],
  cutPrice: [(n, have) => `Two failures in a row: a try now costs ${n} coins (you have ${have}). Walking the roads around it is always free.`, (n, have) => `Dos fallos seguidos: ahora un intento cuesta ${n} monedas (tienes ${have}). Ir por los otros caminos siempre es gratis.`],
  cutFree: ['The road beyond is already open, so this is free revision.', 'El camino de más allá ya está abierto: es repaso gratis.'],
  cutWon: ['Shortcut passed: the road ahead is open. The lessons beside it are still there, with their rewards.', '¡Atajo superado! El camino sigue abierto. Las lecciones de al lado siguen ahí, con sus recompensas.'],
  cutOneLeft: ['One more try is free.', 'Te queda un intento gratis.'],
  cutShut: [(n) => `Two failures in a row: another try costs ${n} coins. The roads around it are free.`, (n) => `Dos fallos seguidos: otro intento cuesta ${n} monedas. Los otros caminos son gratis.`],
  orCut: [(n) => `Or pass the shortcut "${n}".`, (n) => `O supera el atajo "${n}".`],
  greetTitle: ['The adventure has grown!', '¡La aventura ha crecido!'],
  greetKept: [(n, c, w) => `Everything you earned is still here: ${n} finished lessons, ${c} coins, and your XP, keys and items. You go on in ${w}.`, (n, c, w) => `Todo lo que ganaste sigue aquí: ${n} lecciones completadas, ${c} monedas, y tus XP, llaves y objetos. Sigues en ${w}.`],
  greetNew: ['New: nouns, adjectives and grammar stand along the same road. Where it divides, both roads lead on, and the shortcut between them is a hard test that lets you pass sooner.', 'Nuevo: sustantivos, adjetivos y gramática están en el mismo camino. Donde se divide, los dos caminos siguen adelante, y el atajo entre ellos es una prueba difícil para pasar antes.'],
  chest: ['Treasure', 'Tesoro'],
  chestWhy: ['A reward for exploring. It can be opened once.', 'Un premio por explorar. Solo se abre una vez.'],
  chestOpen: ['Open it', 'Ábrelo'],
  chestEmpty: ['Opened', 'Abierto'],
  chestGot: [(l) => `You found ${l}!`, (l) => `¡Has encontrado ${l}!`],
  nCoins: [(n) => `${n} coins`, (n) => `${n} monedas`],
  skippedToo: [(n) => ` ${n} passed by shortcut.`, (n) => ` ${n} saltadas con atajo.`],
  kind_regular: ['Regular forms', 'Formas regulares'],
  kind_irregular: ['Irregular forms', 'Formas irregulares'],
  kind_mixed: ['Regular and irregular', 'Regulares e irregulares'],
  kind_compare: ['Comparison', 'Comparación'],
  kind_throwback: ['Throwback review', 'Repaso'],
  kind_time: ['Time Attack', 'Contrarreloj'],
  diff1: ['Beginner', 'Principiante'],
  diff2: ['Intermediate', 'Intermedio'],
  diff3: ['Advanced', 'Avanzado'],
  about: [(n) => `About ${n} questions`, (n) => `Unas ${n} preguntas`],
  questionsTime: [(n, t) => `${n} questions in ${t}`, (n, t) => `${n} preguntas en ${t}`],
  masteryLabel: [(a, b) => `Mastery: ${a} / ${b} forms`, (a, b) => `Dominio: ${a} / ${b} formas`],
  upToCoins: [(c) => `Up to ${c} coins`, (c) => `Hasta ${c} monedas`],
  upTo: [(xp, c) => `Up to ${xp} XP and ${c} coins`, (xp, c) => `Hasta ${xp} XP y ${c} monedas`],
  regionalWhy: ['A review of these five verb groups, in every tense you have finished.', 'Un repaso de estos cinco grupos de verbos, en todos los tiempos que has terminado.'],
  roamingWhy: ['Mixes the tenses you have finished. It moves around as you play.', 'Mezcla los tiempos que has terminado. Se mueve mientras juegas.'],
  regionalNeeds: [(a, b) => `Finish verb groups ${a} to ${b}.`, (a, b) => `Completa los grupos de verbos ${a} a ${b}.`],
  optionalBoss: ['Optional', 'Opcional'],
  neededForWorld: ['Opens the way ahead', 'Abre el camino'],
  exitTitle: ['Are you sure you want to exit Adventure Mode?', '¿Seguro que quieres salir del modo Aventura?'],
  exitStay: ['Continue Adventure', 'Seguir la aventura'],
  exitLeave: ['Exit Adventure', 'Salir de la aventura'],
  journey: ['Your journey', 'Tu viaje'],
  wayTo: [(n) => `Way into ${n}`, (n) => `Entrada a ${n}`],
  travelOn: ['Go there', 'Ir allí'],
  plannedLand: ['Future land', 'Tierra futura'],
  plannedWhy: ['This part of the world is still being built. New lessons will appear here later.', 'Esta parte del mundo aún está en construcción. Más adelante habrá lecciones nuevas aquí.'],
  exitWord: ['Exit', 'Salir'],
  // shop / profile
  shopTitle: ['Shop & profile', 'Tienda y perfil'],
  yourTitle: ['Your title', 'Tu título'],
  coinsLabel: ['Coins', 'Monedas'],
  keysLabel: ['Keys', 'Llaves'],
  tenseRanks: ['Tense ranks', 'Rangos por tiempo'],
  bag: ['Bag', 'Bolsa'],
  buy: ['Buy', 'Comprar'],
  owned: [(n) => `Owned: ${n}`, (n) => `Tienes: ${n}`],
  cantAfford: ['Not enough coins', 'Monedas insuficientes'],
  bought: [(n) => `Bought: ${n}`, (n) => `Comprado: ${n}`],
  itemsOptional: ['Items are optional. You can always progress without buying anything.', 'Los objetos son opcionales. Siempre puedes avanzar sin comprar nada.'],
  used: [(n) => `Used: ${n}`, (n) => `Usado: ${n}`],
  xpTo: [(n, r) => `${n} XP to ${r}`, (n, r) => `${n} XP para ${r}`],
  maxRank: ['Top rank', 'Rango máximo'],
  verbsDone: [(a, b) => `${a} / ${b} lessons`, (a, b) => `${a} / ${b} lecciones`],
};
const chs = (key, ...a) => {
  const e = CH_S[key];
  if (!e) return key;
  const v = e[settings.lang === 'es' ? 1 : 0];
  return typeof v === 'function' ? v(...a) : v;
};
const chName = (o) => (settings.lang === 'es' ? o.es : o.en);

// ---- Challenge screen ----
const chEl = {
  screen: document.getElementById('challenge-screen'),
  back: document.getElementById('ch-back'),
  lives: document.getElementById('ch-lives'),
  streak: document.getElementById('ch-streak'),
  coins: document.getElementById('ch-coins'),
  timer: document.getElementById('ch-timer'),
  items: document.getElementById('ch-items'),
  tip: document.getElementById('ch-tip'),
  fill: document.getElementById('ch-bar-fill'),
  bar: document.getElementById('ch-bar'),
  count: document.getElementById('ch-count'),
  dir: document.getElementById('ch-dir'),
  prompt: document.getElementById('ch-prompt'),
  marks: document.getElementById('ch-marks'),
  markTip: document.getElementById('ch-mark-tip'),
  badge: document.getElementById('ch-badge'),
  instruction: document.getElementById('ch-instruction'),
  built: document.getElementById('ch-built'),
  tiles: document.getElementById('ch-tiles'),
  check: document.getElementById('ch-check'),
  feedback: document.getElementById('ch-feedback'),
  play: document.getElementById('ch-play'),
  end: document.getElementById('ch-end'),
};
const chState = { session: null, meta: null, token: 0, timer: null, tick: null, deadline: 0, startedAt: 0, locked: true };
const CH_HEART =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 2.6 5 6 5c2 0 3.4 1.1 4 2.2h4c.6-1.1 2-2.2 4-2.2 3.4 0 5.1 3.4 3.6 6.8C19.5 16.4 12 21 12 21z"/></svg>';
const CH_PRAISE = ['Correct!', 'Great!', 'Nice one!', 'Spot on!'];
const chBoss = () => !!(chState.meta && chState.meta.mode === 'boss');
const chTimed = () => !!(chState.meta && (chState.meta.mode === 'boss' || chState.meta.mode === 'time'));

// meta: { title, mode, seconds, returnTo, tutorial, makeSession() -> {items, pool, fallback},
//         onCorrect(item), onFinish(session, won, info), result }
function chStart(meta) {
  clearTimeout(chState.timer);
  clearInterval(chState.tick);
  chState.token++;
  chShutTips();
  chState.meta = meta;
  meta.result = null;
  Sounds.prepare();
  const made = meta.makeSession();
  chState.session = CH.createSession(made.items, made.pool, { fallback: made.fallback, onCorrect: meta.onCorrect, onWrong: meta.onWrong }, { mode: meta.mode || 'normal', answerMode: chTimed() ? 'immediate' : meta.answerMode || 'build' });
  chState.startedAt = Date.now();
  chEl.instruction.hidden = chData.firstDone;
  if (chTimed()) {
    chState.deadline = Date.now() + meta.seconds * 1000;
    chState.tick = setInterval(chTick, 250);
  }
  chEl.end.hidden = true;
  chEl.play.hidden = false;
  showScreen('challenge');
  chRenderHud();
  chAsk();
  if (meta.tutorial) chTip('tipAnswer');
  if (chState.session.answerMode === 'immediate') chTip(chState.session.mode === 'time' ? 'tipTime' : 'tipImmediate', true);
}
const chClock = (ms) => {
  const t = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
};
function chTick() {
  const s = chState.session;
  if (!s || s.status !== 'playing' || !chEl.tip.hidden) return;
  const left = chState.deadline - Date.now();
  chEl.timer.textContent = `\u23F1 ${chClock(left)}`;
  chEl.timer.classList.toggle('is-low', left <= 15000);
  if (left <= 0) {
    s.status = 'timeout';
    chState.locked = true;
    chFinish();
  }
}
function chRenderHud() {
  const s = chState.session;
  chEl.lives.innerHTML = Array.from({ length: CH.LIVES }, (_, i) =>
    `<span class="ch-heart${i < s.lives ? '' : ' is-lost'}">${CH_HEART}</span>`,
  ).join('');
  chEl.lives.hidden = s.mode === 'time'; // mistakes cost time there, not hearts
  chEl.lives.setAttribute('aria-label', `${s.lives} / ${CH.LIVES}`);
  chEl.streak.textContent = `\uD83D\uDD25 ${s.streak}` + (s.answerMode === 'immediate' ? ` \u00b7 \u26A1 ${s.combo}` : '');
  chEl.streak.classList.toggle('is-hot', s.streak >= 5);
  chEl.coins.textContent = `\uD83E\uDE99 ${chCoins()}`;
  const timed = chTimed();
  chEl.timer.hidden = !timed;
  if (timed) chEl.timer.textContent = `\u23F1 ${chClock(chState.deadline - Date.now())}`;
  const pct = s.total ? (s.done.size / s.total) * 100 : 0;
  chEl.fill.style.width = `${pct}%`;
  chEl.bar.setAttribute('aria-valuenow', String(Math.round(pct)));
  chEl.count.textContent = `${s.done.size} / ${s.total}`;
  chRenderItems();
}
function chRenderItems() {
  const s = chState.session;
  const q = s && s.q;
  const live = s && s.status === 'playing' && !chState.locked;
  chEl.items.innerHTML = CH_ITEM_ORDER.filter((id) => (id !== 'time' || chTimed()) && (id !== 'potion' || s.mode !== 'time'))
    .map((id) => {
      const it = CH_ECON.items[id];
      const n = chInv(id);
      let ok = live && n > 0;
      if (id === 'potion') ok = ok && s.lives < CH.LIVES;
      if (id === 'elimination') ok = ok && q && !q.eliminated && !q.answered;
      if (id === 'skip') ok = ok && q && !q.answered;
      const name = settings.lang === 'es' ? it.es : it.en;
      const desc = settings.lang === 'es' ? it.descEs : it.descEn;
      return `<button type="button" class="ch-item" data-item="${id}" title="${escapeHtml(name + ': ' + desc)}" aria-label="${escapeHtml(name)} (${n})"${ok ? '' : ' disabled'}><span class="ch-item-icon" aria-hidden="true">${it.icon}</span><span class="ch-item-count">${n}</span></button>`;
    })
    .join('');
}
function chTip(id, force) {
  const m = chState.meta;
  if (!m || (!m.tutorial && !force) || chData.tips[id]) return;
  chData.tips[id] = true;
  chSave();
  if (!chEl.tip.hidden) return void chTipQueue.push(id); // one at a time
  chShowTip(id);
}
// One window for tips and for what there is to learn from an answer; they wait for each other.
const chTipQueue = []; // ids of tips, or { title, good, note }
function chShowTip(what) {
  const note = what.note ? what : null;
  chEl.tip.innerHTML = note
    ? `<div class="ch-tip-card is-note"><h3 class="${note.good ? 'is-good' : 'is-bad'}">${escapeHtml(note.title)}</h3>${note.answer ? `<p class="ch-tip-answer">${escapeHtml(note.answer)}</p>` : ''}<p id="ch-tip-text">${escapeHtml(note.note)}</p><button type="button" class="primary-button" data-tip-close>${escapeHtml(chs('next'))}</button><button type="button" class="ch-tip-off" data-tip-off="${note.id}">${escapeHtml(chs('tipOff'))}</button></div>`
    : `<div class="ch-tip-card"><p id="ch-tip-text">${escapeHtml(chs(what))}</p><button type="button" class="primary-button" data-tip-close>${escapeHtml(chs('gotIt'))}</button></div>`;
  chEl.tip.classList.toggle('is-note', !!note);
  chEl.tip.hidden = false;
  chState.tipSince = Date.now();
  chEl.tip.querySelector('button').focus({ preventScroll: true });
}
// Reminders that were switched off stay off, in every lesson, until they are switched on again in the settings.
// They are a setting, not progress: Developer Mode and "Clear score data" leave them alone.
function chSetReminder(id) {
  settings.remindersOff = id ? [...new Set(settings.remindersOff.concat(id))] : [];
  for (let i = chTipQueue.length - 1; i >= 0; i--) if (id && chTipQueue[i].id === id) chTipQueue.splice(i, 1);
  saveSettings();
  chShowReminders();
}
function chShowReminders() {
  document.getElementById('reminders-reset').disabled = !settings.remindersOff.length;
}
chShowReminders();
document.getElementById('reminders-reset').addEventListener('click', () => {
  chSetReminder(null);
  document.getElementById('reminders-status').textContent = 'All reminders are shown again.';
});
function chCloseTip() {
  if (chEl.tip.hidden) return;
  if (chEl.tip.classList.contains('is-note') && Date.now() - chState.tipSince < 250) return; // a tap that was meant for the answer
  chEl.tip.hidden = true;
  if (chTimed()) chState.deadline += Date.now() - chState.tipSince; // reading a tip costs no time
  if (chTipQueue.length) return chShowTip(chTipQueue.shift());
  const go = chState.waiting;
  chState.waiting = null;
  if (go) go();
}
function chShutTips() {
  chTipQueue.length = 0;
  chState.waiting = null;
  chEl.tip.hidden = true;
}
// ---- Who is being spoken to: four badges, with the same colour and picture everywhere ----
const CH_FACE = '<circle cx="10" cy="10" r="7.6"/><path d="M6.4 11.6c.8 1.9 2.1 2.8 3.6 2.8s2.8-.9 3.6-2.8"/><path d="M7.4 7.6v.9M12.6 7.6v.9"/>';
const CH_TIE = '<circle cx="10" cy="5.4" r="3.1"/><path d="M3.4 18v-1.6c0-3 2.6-4.9 6.6-4.9s6.6 1.9 6.6 4.9V18"/><path d="M10 13.4l-2.5-1.5v3zM10 13.4l2.5-1.5v3z" fill="currentColor"/>';
const CH_ONE = '<circle cx="10" cy="6.2" r="3.4"/><path d="M3.6 17.600c0-3.4 2.7-5.6 6.4-5.600s6.4 2.2 6.4 5.6"/>';
const CH_MANY = '<circle cx="12" cy="6.4" r="2.9"/><path d="M6.2 17c0-3 2.4-5 5.8-5s5.8 2 5.8 5"/><circle cx="4.6" cy="6.2" r="2.1"/><circle cx="19.4" cy="6.2" r="2.1"/><path d="M.9 14.600c.1-2 1.3-3.4 3.2-3.800M23.1 14.600c-.1-2-1.3-3.4-3.2-3.8"/>';
const CH_MARKS = {
  informal: { icon: CH_FACE, box: '0 0 20 20' },
  formal: { icon: CH_TIE, box: '0 0 20 20' },
  singular: { icon: CH_ONE, box: '0 0 20 20' },
  plural: { icon: CH_MANY, box: '0 0 24 20' },
  auxiliary: { icon: '<path d="M8.300 11.700l3.400-3.400"/><path d="M9 6l2-2a3.500 3.500 0 0 1 5 5l-2 2M11 14l-2 2a3.500 3.500 0 0 1-5-5l2-2"/>', box: '0 0 20 20' }, // a link: it holds on to another verb
  finished: { icon: '<circle cx="10" cy="10" r="7.400"/><path d="M6.600 10.300l2.400 2.400 4.500-5"/>', box: '0 0 20 20' },
};
const chMark = (k) => `<button type="button" class="ch-mark is-${k}" data-mark="${k}" aria-describedby="ch-mark-tip"><svg viewBox="${CH_MARKS[k].box}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${CH_MARKS[k].icon}</svg><span>${escapeHtml(chs('mark_' + k))}</span></button>`;
// Badges are all there is beside a question: no loose words.
function chShowMarks(tags) {
  const marks = chOnce(tags.filter((t) => CH_MARKS[t]));
  chEl.marks.innerHTML = marks.map(chMark).join('');
  chEl.marks.hidden = !marks.length;
  chHideMarkTip();
}
// A long question with more than one row of notes on a narrow phone: the badges drop their words and keep
// their colour and picture, so the answer moves down as little as possible.
function chFitNotes() {
  const ask = chEl.marks.parentNode.parentNode;
  ask.classList.remove('is-tight');
  // four lines or more: the reminder of what to do makes room for the words
  chEl.play.classList.toggle('has-long-ask', chEl.prompt.offsetHeight > parseFloat(getComputedStyle(chEl.prompt).lineHeight) * 3.5);
  const rows = new Set([...chEl.marks.children, chEl.badge].filter((e) => e.offsetWidth).map((e) => Math.round(e.getBoundingClientRect().top / 8))).size;
  if (!chEl.marks.hidden && rows > 1 && ask.offsetHeight > parseFloat(getComputedStyle(ask).minHeight) + 1) ask.classList.add('is-tight');
}
function chHideMarkTip() {
  chEl.markTip.hidden = true;
}
// Tap a badge to read what it means; any other tap closes it.
document.addEventListener('click', (e) => {
  const b = e.target.closest && e.target.closest('.ch-mark');
  const same = b && !chEl.markTip.hidden && chEl.markTip.dataset.mark === b.dataset.mark;
  if (!b || same) return chHideMarkTip();
  chEl.markTip.dataset.mark = b.dataset.mark;
  chEl.markTip.textContent = chs('why_' + b.dataset.mark);
  // above the badges, over the question: the answer and the words stay in sight
  const ask = chEl.marks.parentNode.parentNode;
  chEl.markTip.style.bottom = `${Math.max(0, ask.getBoundingClientRect().bottom - b.getBoundingClientRect().top + 6)}px`;
  chEl.markTip.hidden = false;
});
function chAsk() {
  const s = chState.session;
  const q = CH.nextQuestion(s);
  if (!q) return chFinish();
  chState.locked = false;
  chEl.feedback.textContent = '';
  chEl.feedback.className = 'ch-feedback';
  chEl.dir.textContent = q.label || (q.dir === 'en2es' ? 'Translate to Spanish' : 'Translate to English');
  chEl.prompt.textContent = CH.cap(q.prompt);
  chShowMarks(q.tags || []);
  const cls = q.cls && q.cls !== 'regular' ? q.cls : '';
  chEl.badge.hidden = !cls;
  chEl.badge.textContent = cls ? '\u26A0\uFE0E ' + chs('cls_' + cls) : '';
  chEl.prompt.lang = q.dir === 'en2es' ? 'en' : 'es';
  chFitNotes();
  chEl.instruction.textContent = chs(s.mode === 'time' ? 'instrTime' : q.answerMode === 'immediate' ? 'instrImmediate' : 'instrBuild');
  chEl.built.classList.remove('is-correct', 'is-wrong');
  chEl.check.hidden = q.answerMode === 'immediate';
  chEl.built.setAttribute('aria-label', chs('answerHere'));
  chEl.built.lang = q.dir === 'en2es' ? 'es' : 'en';
  chEl.tiles.lang = chEl.built.lang;
  chEl.tiles.scrollTop = 0;
  chRenderTiles();
  chFitTiles();
  chRenderItems();
  // Drop focus on a new question so a stray key press can't re-trigger the last button.
  if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
}
// Shows the answer built so far and the tiles still available.
function chRenderTiles() {
  const s = chState.session;
  const q = s && s.q;
  if (!q) return;
  const before = chSlide.q === q && !chReduced() ? chTileSpots() : null;
  const wide = (t) => (t.wide ? ' is-wide' : '');
  const tile = (t, cls, extra) => `<button type="button" class="ch-tile ${cls}${wide(t)}" data-id="${t.id}"${extra || ''} data-no-i18n>${escapeHtml(t.text)}</button>`;
  chEl.built.innerHTML = q.built.length
    ? q.built.map((id) => tile(q.tiles.find((t) => t.id === id), 'is-placed', chState.locked ? ' disabled' : '')).join('')
    : '';
  let n = 0;
  chEl.tiles.innerHTML = q.tiles
    .map((t) => {
      if (t.removed) return `<span class="ch-tile is-removed" aria-hidden="true"></span>`;
      if (q.built.includes(t.id)) return `<span class="ch-tile is-ghost${wide(t)}" aria-hidden="true">${escapeHtml(t.text)}</span>`;
      if (t.out) return tile(t, 'is-out', ` disabled aria-label="${escapeHtml(t.text)}: ${escapeHtml(chs('notInIt'))}"`);
      n++;
      return tile(t, '', `${chState.locked ? ' disabled' : ''} data-n="${n}"`); // data-n: keys 1 to 9 pick the tiles in order
    })
    .join('');
  const empty = !q.built.length;
  chEl.check.textContent = chs('checkAnswer');
  chEl.check.disabled = chState.locked || empty;
  chRenderItems();
  // a long answer scrolls inside its own box: keep the newest word in view
  chEl.built.scrollTop = chEl.built.scrollHeight;
  chMoreBelow();
  chSlideTiles(before);
  chSlide.q = q;
}
// Words stay on one line. Only a word that is wider than the narrower of the two areas ("opposite/across the
// street" on a small phone held sideways) may break, between its words and in the same way in both.
function chFitTiles() {
  const q = chState.session && chState.session.q;
  if (!q) return;
  const inner = (e) => { const c = getComputedStyle(e); return e.clientWidth - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight); };
  const max = Math.floor(Math.min(inner(chEl.built), inner(chEl.tiles))), was = q.tiles.map((t) => !!t.wide).join();
  chEl.screen.style.setProperty('--tile-max', `${max}px`);
  const probe = document.createElement('span');
  probe.className = 'ch-tile';
  probe.style.cssText = 'position:absolute;visibility:hidden;max-width:none';
  chEl.screen.appendChild(probe);
  q.tiles.forEach((t) => {
    probe.textContent = t.text;
    t.wide = probe.offsetWidth > max;
  });
  probe.remove();
  if (q.tiles.map((t) => !!t.wide).join() !== was) chRenderTiles();
}
// Words slide between the tiles and the answer. A word that changes area travels as a copy above
// both (each area scrolls, so it would be cut off inside them); its neighbours close the gap.
const chSlide = { q: null, flying: new Map(), ms: 240, ease: 'cubic-bezier(0.25, 0.8, 0.35, 1)' };
function chTileSpots() {
  const spots = new Map();
  [chEl.built, chEl.tiles].forEach((area) =>
    area.querySelectorAll('button.ch-tile').forEach((b) => {
      const copy = chSlide.flying.get(b.dataset.id); // still on its way: carry on from there
      spots.set(b.dataset.id, { area, flying: !!copy, r: (copy || b).getBoundingClientRect() });
    }),
  );
  return spots;
}
function chSlideTiles(before) {
  chSlide.flying.forEach((copy) => copy.remove());
  chSlide.flying.clear();
  if (!before) return;
  const moves = [];
  [chEl.built, chEl.tiles].forEach((area) =>
    area.querySelectorAll('button.ch-tile').forEach((b) => {
      const from = before.get(b.dataset.id);
      if (from) moves.push({ b, area, from, to: b.getBoundingClientRect(), box: area.getBoundingClientRect() });
    }),
  );
  moves.forEach(({ b, area, from, to, box }) => {
    const timing = { duration: chSlide.ms, easing: chSlide.ease };
    if (from.area === area && !from.flying) {
      const dx = from.r.left - to.left, dy = from.r.top - to.top;
      if (Math.hypot(dx, dy) > 1) b.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], timing);
      return;
    }
    // a place that is scrolled out of sight is entered at the edge of its area
    const top = Math.max(box.top, Math.min(box.bottom - to.height, to.top));
    const copy = document.createElement('span');
    copy.className = `${b.className} ch-flyer`;
    copy.setAttribute('aria-hidden', 'true');
    copy.textContent = b.textContent;
    copy.style.cssText = `left:${to.left}px;top:${top}px;width:${to.width}px;height:${to.height}px`;
    chEl.screen.appendChild(copy);
    chSlide.flying.set(b.dataset.id, copy);
    b.style.opacity = '0'; // invisible but still there to tap
    const land = () => {
      if (chSlide.flying.get(b.dataset.id) !== copy) return;
      copy.remove();
      chSlide.flying.delete(b.dataset.id);
      b.style.opacity = '';
    };
    copy.animate([{ transform: `translate(${from.r.left - to.left}px, ${from.r.top - top}px)` }, { transform: 'none' }], timing).onfinish = land;
  });
}
// Against the clock a wrong word goes up, shakes, and comes back: crossed out if the answer has no place for it,
// as it was if it belongs further on. The next word can be tapped meanwhile.
function chRefuse(id) {
  const from = chEl.tiles.querySelector(`[data-id="${id}"]`).getBoundingClientRect(), box = chEl.built.getBoundingClientRect(), last = chEl.built.querySelector('.ch-tile:last-of-type');
  const l = last && last.getBoundingClientRect(), row = l && l.right + 6 + from.width > box.right - 8;
  const x = !l || row ? box.left + 8 : l.right + 6, y = Math.min(box.bottom - from.height - 4, !l ? box.top + 8 : row ? l.bottom + 6 : l.top);
  chRenderTiles();
  const b = chEl.tiles.querySelector(`[data-id="${id}"]`);
  if (chReduced()) {
    b.classList.add('is-wrong');
    return void setTimeout(() => b.classList.remove('is-wrong'), 450);
  }
  const copy = document.createElement('span'), at = (dx) => `translate(${x - from.left + dx}px, ${y - from.top}px)`;
  copy.className = `${b.className.replace('is-out', '')} is-wrong ch-flyer`;
  copy.setAttribute('aria-hidden', 'true');
  copy.textContent = b.textContent;
  copy.style.cssText = `left:${from.left}px;top:${from.top}px;width:${from.width}px;height:${from.height}px;animation:none`;
  chEl.screen.appendChild(copy);
  const old = chSlide.flying.get(id);
  if (old) old.remove();
  chSlide.flying.set(id, copy);
  b.style.opacity = '0';
  copy.animate([{ transform: 'none' }, { transform: at(0), offset: 0.3 }, { transform: at(-5), offset: 0.4 }, { transform: at(5), offset: 0.5 }, { transform: at(-4), offset: 0.6 }, { transform: at(0), offset: 0.68 }, { transform: 'none' }], { duration: 560, easing: 'ease-out' }).onfinish = () => {
    if (chSlide.flying.get(id) !== copy) return;
    copy.remove();
    chSlide.flying.delete(id);
    b.style.opacity = '';
  };
}
// Shows a soft edge while there are more tiles below.
function chMoreBelow() {
  const t = chEl.tiles;
  t.classList.toggle('has-more', t.scrollTop + t.clientHeight < t.scrollHeight - 4);
}
function chFeedbackFor(res) {
  if (res.correct) {
    chEl.feedback.textContent = CH_PRAISE[Math.floor(Math.random() * CH_PRAISE.length)];
    chEl.feedback.className = 'ch-feedback is-good';
    chEl.built.classList.add('is-correct');
  } else if (res.late) {
    chEl.feedback.textContent = chs('lateDone');
    chEl.feedback.className = 'ch-feedback is-bad';
    chEl.built.classList.add('is-wrong');
  } else {
    chEl.feedback.textContent = `${chs('wrongAnswer')} ${chs('correctAnswer')}: ${CH.cap(res.correctText)}`;
    chEl.feedback.className = 'ch-feedback is-bad';
    chEl.built.classList.add('is-wrong');
  }
}
// What there is to learn from this answer. Against the clock nothing is explained.
// Nor after the last right answer, which leads straight to the summary, or once the learner has asked not to.
const chNoteText = (res) => (res.q && res.q.note && !res.late && !chTimed() && chState.session.status !== 'won' && !chReminderOff(res.q.note) ? chs(res.q.note.key, ...res.q.note.args) : '');
const chHoldMs = (res) => (res.correct ? CH.FEEDBACK_MS.correct : res.late ? 1500 : CH.FEEDBACK_MS.wrong);
// The explanation comes in a window, once the answer has been seen and cheered. The next question waits for it.
function chShowNote(res) {
  chHushCheer();
  const card = { id: chReminderId(res.q.note), note: chNoteText(res), good: res.correct, title: res.correct ? chEl.feedback.textContent : chs('wrongAnswer'), answer: res.correct ? '' : `${chs('correctAnswer')}: ${CH.cap(res.correctText)}` };
  if (chEl.tip.hidden) chShowTip(card);
  else chTipQueue.push(card);
}
function chMoveOn() {
  const s = chState.session;
  clearTimeout(chState.timer);
  chState.waiting = null;
  if (s.status === 'playing') chAsk();
  else chFinish();
}
// A question has just been judged (whole answer in Build and Check, last tile in Immediate Feedback).
function chAfterResult(res) {
  const s = chState.session;
  chState.locked = true;
  chRenderTiles();
  chFeedbackFor(res);
  chRenderHud();
  // one buzz for the whole result; "late" lost its heart earlier, when the wrong word was tapped
  if (res.correct) {
    Haptics.success();
    if (s.status === 'won') Sounds.lesson(); // the last answer: only the fanfare, and it plays on into the summary
    else Sounds.correct(s.streak);
  } else if (res.late) Haptics.select();
  else {
    Haptics.warning();
    Sounds.wrong();
  }
  if (res.milestone && s.status === 'playing') chCelebrate(res.milestone); // after the last question the summary comes, and says the best streak itself
  if (s.status === 'won') chShutTips(); // nothing stands between the last answer and the summary
  else if (!res.correct && !res.late) chTip('tipLives');
  else if (s.done.size === 3) chTip('tipProgress');
  if (s.streak === 3 && s.status !== 'won') chTip('tipStreak');
  const token = chState.token;
  clearTimeout(chState.timer);
  const go = () => token === chState.token && chState.session === s && chMoveOn(); // not if the session was left or restarted
  const read = chNoteText(res) && CH.FEEDBACK_MS.correct > 100; // (tests that play whole lessons turn the waiting off)
  const wait = () => {
    if (token !== chState.token || chState.session !== s) return;
    if (read) chShowNote(res);
    if (chEl.tip.hidden) go();
    else chState.waiting = go; // the next question comes when the window is closed
  };
  chState.timer = setTimeout(wait, read ? (res.milestone ? 1500 : 550) : chHoldMs(res));
}
function chPickTile(id) {
  if (chState.locked) return;
  const s = chState.session;
  const res = CH.place(s, id);
  if (!res) return;
  chHushCheer();
  if (res.miss) {
    Haptics.warning();
    Sounds.wrong();
    chRenderHud();
    chEl.feedback.textContent = chs(res.out ? 'notInIt' : res.later ? 'notYet' : 'notThat');
    chEl.feedback.className = 'ch-feedback is-bad';
    const b = chEl.tiles.querySelector(`[data-id="${id}"]`);
    if (b && chTimed() && s.status === 'playing') chRefuse(id);
    else if (b) {
      b.classList.add('is-wrong');
      setTimeout(() => b.classList.remove('is-wrong'), 450);
    }
    if (s.status === 'lost') {
      chState.locked = true;
      chRenderTiles();
      const token = chState.token;
      clearTimeout(chState.timer);
      chState.timer = setTimeout(() => token === chState.token && chFinish(), 1100);
    }
    return;
  }
  if (res.complete) return chAfterResult(res.result);
  Haptics.select();
  chEl.feedback.textContent = '';
  chRenderTiles();
  chRenderHud();
}
// After taking back or moving a tile.
function chEdited() {
  Haptics.select();
  chEl.feedback.textContent = '';
  chRenderTiles();
}
function chUnpick(id) {
  if (chState.locked) return;
  if (CH.unplace(chState.session, id)) chEdited();
}
function chCheck() {
  if (chState.locked) return;
  const res = CH.check(chState.session);
  if (res) chAfterResult(res);
}
// Shop items during a question. None of them can touch the correct answer or award mastery.
function chUseItem(id) {
  const s = chState.session;
  if (!s || chState.locked || s.status !== 'playing' || chInv(id) < 1) return;
  let ok = false;
  if (id === 'potion') ok = CH.heal(s);
  else if (id === 'elimination') ok = CH.eliminate(s);
  else if (id === 'skip') ok = CH.skip(s);
  else if (id === 'time' && chTimed()) {
    chState.deadline += CH_ECON.items.time.seconds * 1000;
    ok = true;
  }
  if (!ok) return;
  chConsume(id);
  Haptics.confirm();
  const it = CH_ECON.items[id];
  chEl.feedback.textContent = chs('used', settings.lang === 'es' ? it.es : it.en);
  chEl.feedback.className = 'ch-feedback is-good';
  if (id === 'skip') {
    chRenderHud();
    if (s.status === 'playing') chAsk();
    else chFinish(true);
    return;
  }
  if (id === 'elimination') chRenderTiles();
  chRenderHud();
}
// Streaks are cheered inside the answer area: the question, its badges, the words and the button stay free.
// The message goes by itself, or at once when the next word is tapped.
function chCelebrate(streak) {
  chHushCheer(true);
  const r = chEl.built.getBoundingClientRect(), layer = document.createElement('div');
  layer.className = 'ch-celebrate';
  layer.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`;
  if (!chReduced()) {
    const hues = [0, 35, 55, 130, 200, 270, 320];
    for (let i = 0; i < 26; i++) {
      const p = document.createElement('span'), a = Math.random() * Math.PI * 2;
      p.className = 'ch-piece';
      p.setAttribute('aria-hidden', 'true');
      p.style.cssText = `--dx:${Math.round(Math.cos(a) * r.width * (0.2 + Math.random() * 0.35))}px;--dy:${Math.round(Math.sin(a) * r.height * (0.2 + Math.random() * 0.4))}px;--rot:${Math.round(Math.random() * 720 - 360)}deg;--d:${(Math.random() * 0.15).toFixed(2)}s;background:hsl(${hues[i % hues.length]} 85% 58%)`;
      layer.appendChild(p);
    }
  }
  const msg = document.createElement('div');
  msg.className = 'ch-toast';
  msg.setAttribute('role', 'status');
  msg.textContent = chs('streak' + streak);
  layer.appendChild(msg);
  chEl.screen.appendChild(layer);
  layer.timer = setTimeout(() => chHushCheer(), 2600);
}
function chHushCheer(now) {
  chEl.screen.querySelectorAll('.ch-celebrate').forEach((layer) => {
    clearTimeout(layer.timer);
    if (now || chReduced()) return layer.remove();
    layer.classList.add('is-leaving'); // fades while the word slides in
    setTimeout(() => layer.remove(), 200);
  });
}
function chStat(label, value) {
  return `<div class="ch-stat"><span class="ch-stat-value">${value}</span><span class="ch-stat-label">${label}</span></div>`;
}
const CH_SENDOFF = {
  won: [['\u00a1V\u00e1monos!', 'Let\u2019s go!'], ['\u00a1A por m\u00e1s!', 'On to the next one!'], ['\u00a1A la aventura!', 'Off on an adventure!'], ['\u00a1All\u00e1 vamos!', 'Here we go!']],
};
function chFinish(skipped) {
  chHushCheer(true);
  chSlideTiles(null); // no word is left flying over the summary
  chData.firstDone = true;
  chSave();
  chShutTips();
  const s = chState.session;
  const meta = chState.meta;
  chState.locked = true;
  clearTimeout(chState.timer);
  clearInterval(chState.tick);
  chEl.play.hidden = true;
  chEl.end.hidden = false;
  const boss = chBoss();
  const won = s.status === 'won';
  const timeout = s.status === 'timeout';
  const elapsed = Math.round((Date.now() - chState.startedAt) / 1000);
  const timed = chTimed();
  const left = timed ? Math.max(0, Math.round((chState.deadline - Date.now()) / 1000)) : 0;
  if (meta.onFinish) meta.onFinish(s, won, { timeout, secondsLeft: left, secondsTaken: elapsed }); // saves progress before the summary reads it
  const r = meta.result || {};
  // Out of hearts stays silent here: the last wrong answer has just buzzed.
  if (won) {
    (boss || (r.keys && r.keys.length) ? Haptics.celebrate : Haptics.complete)();
    if (skipped) Sounds.lesson(); // otherwise the last answer started it
  } else {
    if (timeout) Haptics.warning();
    Sounds.fail(meta.bossId && (chBossById(meta.bossId) || { kind: 'gone' }).kind);
  }
  const line = (label, value, half) => `<p class="ch-reward${half ? ' is-half' : ''}"><span>${label}</span><strong>${value}</strong></p>`;
  const rewards = [];
  if (r.xp) rewards.push(line(chs('xpEarned'), `+${r.xp}`, r.coins));
  if (r.coins) rewards.push(line(chs('coinsEarned'), `\uD83E\uDE99 +${r.coins}`, r.xp));
  if (r.keys && r.keys.length) rewards.push(line(`\uD83D\uDD11 ${chs('keysEarned')}`, escapeHtml(r.keys.join(', '))));
  if (r.unlocked && r.unlocked.length) rewards.push(line(chs('newlyUnlocked'), escapeHtml(r.unlocked.slice(0, 4).join(', ') + (r.unlocked.length > 4 ? ` +${r.unlocked.length - 4}` : ''))));
  if (r.bosses && r.bosses.length) rewards.push(line(`\uD83C\uDFF0 ${chs('newEncounter')}`, r.bosses.length));
  const notes = chDev() ? [chs('devNote')] : [];
  if (!boss && r.progress) {
    if (r.newlyComplete) notes.push(chs('groupComplete'));
    else if (won && !r.complete) notes.push(chs('groupProgress', r.progress.sessions, r.progress.need));
    if (r.mastered) notes.push(chs('mastered'));
  }
  (r.notes || []).forEach((n) => notes.push(n));
  if (meta.tutorial && won && !chData.tips.tipGroups) {
    chData.tips.tipGroups = true;
    chSave();
    notes.push(chs('tipGroups'));
  }
  const heading = boss ? (won ? chs('bossVictory') : timeout ? chs('timeUp') : chs('bossDefeat')) : won ? 'Session complete!' : timeout ? chs('timeUp') : 'Game over';
  const icon = boss ? (won ? '\uD83C\uDFC6' : timeout ? '\u231B' : '\uD83D\uDC80') : won ? '\uD83C\uDF89' : timeout ? '\u231B' : '\uD83D\uDC94';
  const stats = [
    chStat(chs('statRight'), `${s.done.size}/${s.total}`),
    chStat(chs('statWrong'), s.wrong),
    chStat(tr('Best streak'), s.best),
    timed ? chStat(won ? chs('timeLeft') : chs('timeTaken'), chClock((won ? left : elapsed) * 1000)) : chStat(chs('statHearts'), `${s.lives}/${CH.LIVES}`),
  ];
  // Won: one way on, back to the map: a Spanish send-off, a different one each time. Lost: Retry and Return.
  const lines = CH_SENDOFF.won;
  const at = (chState.sendoff = (chState.sendoff === undefined ? Math.floor(Math.random() * 12) : chState.sendoff + 1) % 12) % lines.length;
  const [es, en] = lines[at];
  chEl.end.innerHTML =
    `<div class="ch-end-body"><div class="ch-end-head"><div class="ch-end-icon" aria-hidden="true">${icon}</div>` +
    `<h2 data-no-i18n>${escapeHtml(heading === 'Session complete!' || heading === 'Game over' ? tr(heading) : heading)}</h2>` +
    `<p class="ch-where" data-no-i18n>${escapeHtml(meta.title || '')}</p>` +
    (won || timeout ? '' : `<p class="ch-note">${escapeHtml(tr('You ran out of lives. Your earlier progress is safe.'))}</p>`) +
    `</div><div class="ch-end-info"><div class="ch-stats" data-no-i18n>${stats.join('')}</div>` +
    (rewards.length ? `<div class="ch-rewards">${rewards.join('')}</div>` : '') +
    notes.map((t) => `<p class="ch-note">${escapeHtml(tr(t))}</p>`).join('') +
    `</div></div><div class="ch-end-actions" data-no-i18n>` +
    (won
      ? `<button type="button" class="primary-button" data-act="exit" aria-label="${escapeHtml(`${es} ${chs('backToMap')}`)}"><span lang="es">${escapeHtml(es)}</span>${settings.lang === 'es' ? '' : `<small>${escapeHtml(en)}</small>`}</button>`
      : chRetryButtons(meta)) +
    `</div>`;
  chEl.end.querySelector('button:not(:disabled)').focus({ preventScroll: true });
}
// After a lost session: the same one again, on the terms the map would give (a shortcut may cost coins by now),
// or back to the map.
function chRetryButtons(meta) {
  const l = meta.lesson && chLesson(meta.lesson), price = l && l.kind === 'cut' ? chCutState(l.id).price : 0;
  return `<button type="button" class="primary-button" data-act="retry"${chCoins() < price ? ' disabled' : ''}>${escapeHtml(chs('retry'))}${price ? `<small>\uD83E\uDE99 ${price}</small>` : ''}</button><button type="button" class="secondary-button" data-act="exit">${escapeHtml(chs('return'))}</button>`;
}
function chRetry() {
  const m = chState.meta, boss = m.bossId && chBossById(m.bossId);
  const again = m.lesson ? chOpenLesson(m.lesson) : boss ? chOpenBoss(boss) : m;
  if (again) chStart(again);
  else chExit();
}
// Existing interface strings (translated by the page-wide dictionary) used in generated text.
const tr = (s) => (settings.lang === 'es' && typeof UI_ES !== 'undefined' && UI_ES[s]) || (settings.lang === 'es' && typeof uiTranslate === 'function' && uiTranslate(s)) || s;
function chExit() {
  chHushCheer(true);
  chShutTips();
  clearTimeout(chState.timer);
  clearInterval(chState.tick);
  chState.token++;
  chState.locked = true;
  if (chState.session && chState.session.status === 'playing' && chState.meta && chState.meta.onLeave) chState.meta.onLeave();
  chState.session = null;
  showScreen('setup');
  chOpenMap(chState.meta && (chState.meta.lesson || chState.meta.bossId));
}
chEl.back.addEventListener('click', chExit);
chEl.tiles.addEventListener('click', (e) => {
  const b = e.target.closest('button.ch-tile');
  if (b && !b.disabled) chPickTile(b.dataset.id);
});
// Placed tiles: tap to take back, drag sideways to reorder, or use the arrow keys.
const chDrag = { id: null, el: null, x: 0, y: 0, on: false, justDragged: false };
chEl.built.addEventListener('pointerdown', (e) => {
  const b = e.target.closest('button.ch-tile');
  chDrag.justDragged = false;
  if (!b || b.disabled || chState.session.answerMode === 'immediate') return;
  Object.assign(chDrag, { id: b.dataset.id, el: b, x: e.clientX, y: e.clientY, on: false });
});
window.addEventListener('pointermove', (e) => {
  if (!chDrag.id) return;
  const dx = e.clientX - chDrag.x, dy = e.clientY - chDrag.y;
  if (!chDrag.on && Math.hypot(dx, dy) < 8) return;
  chDrag.on = true;
  chDrag.el.classList.add('is-dragging');
  chDrag.el.style.transform = `translate(${dx}px, ${dy}px)`;
});
const chDrop = (e) => {
  const d = chDrag;
  if (!d.id) return;
  const { id, on } = d;
  d.id = null;
  if (!on) return;
  d.justDragged = true;
  d.el.classList.remove('is-dragging');
  if (e.type === 'pointerup' && !chState.locked) {
    // how many other tiles come before the drop point, reading row by row
    const to = [...chEl.built.querySelectorAll('button.ch-tile')].filter((b) => {
      if (b.dataset.id === id) return false;
      const r = b.getBoundingClientRect();
      return r.bottom < e.clientY || (r.top <= e.clientY && r.left + r.width / 2 < e.clientX);
    }).length;
    if (CH.move(chState.session, id, to)) return chEdited();
  }
  chRenderTiles();
};
window.addEventListener('pointerup', chDrop);
window.addEventListener('pointercancel', chDrop);
chEl.built.addEventListener('click', (e) => {
  if (chDrag.justDragged) return (chDrag.justDragged = false);
  const b = e.target.closest('button.ch-tile');
  if (b && !b.disabled) chUnpick(b.dataset.id);
});
chEl.built.addEventListener('keydown', (e) => {
  const b = e.target.closest('button.ch-tile');
  if (!b || !/^Arrow(Left|Right)$/.test(e.key)) return;
  e.preventDefault();
  const id = b.dataset.id;
  if (CH.move(chState.session, id, chState.session.q.built.indexOf(id) + (e.key === 'ArrowLeft' ? -1 : 1))) {
    chEdited();
    const moved = chEl.built.querySelector(`button[data-id="${id}"]:not(:disabled)`);
    if (moved) moved.focus();
  }
});
chEl.check.addEventListener('click', chCheck);
chEl.tiles.addEventListener('scroll', chMoreBelow, { passive: true });
window.addEventListener('resize', () => {
  if (chEl.play.hidden || chEl.screen.hidden) return;
  chFitNotes();
  chFitTiles();
  chMoreBelow();
});
chEl.items.addEventListener('click', (e) => {
  const b = e.target.closest('.ch-item');
  if (b && !b.disabled) chUseItem(b.dataset.item);
});
chEl.tip.addEventListener('click', (e) => {
  const off = e.target.closest('[data-tip-off]');
  if (off) {
    if (Date.now() - chState.tipSince < 250) return;
    chSetReminder(off.dataset.tipOff);
    return chCloseTip();
  }
  if (e.target.closest('[data-tip-close]') || (e.target === chEl.tip && !chEl.tip.classList.contains('is-note'))) chCloseTip(); // an explanation waits for its button
});
chEl.end.addEventListener('click', (e) => {
  const b = e.target.closest('button[data-act]');
  if (b && !b.disabled) (b.dataset.act === 'retry' ? chRetry : chExit)();
});
document.addEventListener('keydown', (e) => {
  if (chEl.screen.hidden || chEl.play.hidden || e.ctrlKey || e.metaKey || e.altKey) return;
  if (!chEl.tip.hidden) {
    if (e.key === 'Escape') chCloseTip();
    return;
  }
  if (e.key === 'Escape' && !chEl.markTip.hidden) return chHideMarkTip();
  if (/^[1-9]$/.test(e.key)) {
    const b = chEl.tiles.querySelector(`button[data-n="${e.key}"]`);
    if (b && !b.disabled) {
      e.preventDefault();
      chPickTile(b.dataset.id);
    }
  } else if (e.key === 'Backspace' && !chState.locked) {
    e.preventDefault();
    if (CH.undo(chState.session)) chEdited();
  } else if (e.key === 'Enter' && !chEl.check.hidden && !chEl.check.disabled && document.activeElement === document.body) {
    e.preventDefault();
    chCheck();
  }
});

// ---- Word categories, most useful first (everyday Spain Spanish) ----
const CH_ORDER = {
  nouns: ['greetings', 'family', 'people', 'numbers', 'food', 'body', 'days', 'months', 'home', 'fashion', 'places', 'objects', 'work', 'farming', 'nature', 'travel', 'ideas', 'colours', 'animals', 'time', 'tens', 'kitchen', 'health', 'school', 'money', 'transit', 'tech', 'shapes', 'sports', 'arts', 'games', 'world', 'tools', 'society', 'hundreds', 'faith', 'army', 'other'],
  adjectives: ['basic', 'size', 'age', 'looks', 'mood', 'traits', 'things', 'amount', 'compare', 'order', 'temperature', 'taste', 'state', 'place', 'value', 'health', 'shape', 'origin', 'latin'],
  grammar: ['articles', 'subject', 'questions', 'demonstratives', 'possessives', 'prepositions', 'connectors', 'timeadverbs', 'object', 'reflexive', 'quantities', 'placemanner'],
};
const CH_DECKS = {
  nouns: { cats: () => nounCategories, field: 'nouns', kind: 'noun' },
  adjectives: { cats: () => adjectiveCategories, field: 'adjectives', kind: 'adjective' },
  grammar: { cats: () => grammarCategories, field: 'words', kind: 'grammar' },
};


// ---- Verbs: frequency order, English prompts, conjugation questions ----
const CH_VERB_GROUP = 5;
// The one place that decides which verbs a group holds, in every tense: five a line, ten to a row.
// By how often each verb is said (film and television subtitles), with everyday beginner verbs moved up.
// How the order was made: docs/verb-order.md.
const CH_VERB_RANK = [
  'ser', 'estar', 'tener', 'ir', 'haber', 'hacer', 'saber', 'poder', 'ver', 'decir',
  'creer', 'hablar', 'querer', 'venir', 'llamar', 'sentir', 'volver', 'necesitar', 'pasar', 'llegar',
  'salir', 'entender', 'vivir', 'dar', 'escuchar', 'dejar', 'trabajar', 'pensar', 'encontrar', 'conocer',
  'esperar', 'tomar', 'seguir', 'entrar', 'empezar', 'mirar', 'gustar', 'llevar', 'escribir', 'perder',
  'parecer', 'comer', 'terminar', 'oír', 'cambiar', 'buscar', 'jugar', 'quedar', 'pagar', 'poner',
  'abrir', 'leer', 'correr', 'beber', 'morir', 'recordar', 'cerrar', 'comprar', 'ganar', 'caer',
  'pedir', 'traer', 'vender', 'aprender', 'preguntar', 'usar', 'conseguir', 'intentar', 'ayudar', 'estudiar',
  'bailar', 'significar', 'dormir', 'cantar', 'tocar', 'andar', 'recibir', 'subir', 'olvidar', 'decidir',
  'levantar', 'cenar', 'enviar', 'preparar', 'sacar', 'suceder', 'costar', 'preferir', 'enseñar', 'mostrar',
  'bajar', 'mantener', 'caminar', 'viajar', 'probar', 'parar', 'mover', 'limpiar', 'responder', 'visitar',
  'repetir', 'quitar', 'cortar', 'despertar', 'romper', 'compartir', 'conducir', 'nadar', 'descansar', 'cocinar',
  'permitir', 'crecer', 'servir', 'desear', 'tirar', 'amar', 'matar', 'continuar', 'practicar', 'desayunar',
  'explicar', 'considerar', 'disfrutar', 'aparecer', 'oler', 'obtener', 'nacer', 'ofrecer', 'construir', 'sugerir',
  'permanecer', 'convertirse', 'girar', 'incluir', 'alcanzar', 'besar', 'informar', 'gastar', 'requerir', 'sostener',
  'establecer', 'almorzar', 'añadir', 'conversar', 'abrazar', 'liderar', 'escalar', 'proveer', 'excluir', 'cepillar',
];
// The order up to saved data version 5; only used to read older progress (chReorder).
const CH_VERB_RANK_V5 = ['ser', 'estar', 'haber', 'tener', 'hacer', 'poder', 'decir', 'ir', 'ver', 'dar', 'saber', 'querer', 'llegar', 'pasar', 'poner', 'parecer', 'creer', 'hablar', 'llevar', 'dejar', 'seguir', 'encontrar', 'llamar', 'venir', 'pensar', 'salir', 'volver', 'tomar', 'conocer', 'vivir', 'sentir', 'mirar', 'empezar', 'esperar', 'buscar', 'entrar', 'trabajar', 'escribir', 'perder', 'entender', 'pedir', 'recibir', 'recordar', 'terminar', 'permitir', 'aparecer', 'conseguir', 'servir', 'sacar', 'necesitar', 'mantener', 'leer', 'caer', 'cambiar', 'abrir', 'considerar', 'oír', 'convertirse', 'ganar', 'traer', 'morir', 'explicar', 'preguntar', 'tocar', 'estudiar', 'alcanzar', 'nacer', 'correr', 'pagar', 'ayudar', 'gustar', 'jugar', 'escuchar', 'ofrecer', 'levantar', 'intentar', 'usar', 'decidir', 'repetir', 'olvidar', 'comer', 'mostrar', 'enseñar', 'aprender', 'cortar', 'beber', 'vivir', 'cerrar', 'continuar', 'preferir', 'significar', 'responder', 'viajar', 'comprar', 'visitar', 'caminar', 'bailar', 'cantar', 'practicar', 'preparar', 'limpiar', 'compartir', 'descansar', 'dormir', 'andar', 'cocinar', 'romper'];
let chVerbOrder = CH_VERB_RANK;
const CH_PERSONS = ['yo (I)', 't\u00fa (you, informal)', '\u00e9l / ella / usted (he / she / you, formal)', 'nosotros / nosotras (we)', 'vosotros / vosotras (you all, informal)', 'ellos / ellas / ustedes (they / you all, formal)'];
const CH_IMP_PERSONS = ['t\u00fa (you, informal)', 'usted (you, formal)', 'nosotros / nosotras (let\u2019s)', 'vosotros / vosotras (you all, informal)', 'ustedes (you all, formal)'];
const chForm = (f) => String(f).replace(/^\*/, '').replace(/-/g, '');


// ---- English prompts for conjugation questions ("She has", "We will speak") ----
// Built from the English meaning stored with each verb; only the first meaning is used.
const CH_EN_IRREG = {
  be: ['was', 'been'], have: ['had', 'had'], do: ['did', 'done'], go: ['went', 'gone'], make: ['made', 'made'], say: ['said', 'said'],
  see: ['saw', 'seen'], give: ['gave', 'given'], take: ['took', 'taken'], know: ['knew', 'known'], think: ['thought', 'thought'],
  come: ['came', 'come'], find: ['found', 'found'], bring: ['brought', 'brought'], hold: ['held', 'held'], keep: ['kept', 'kept'],
  get: ['got', 'got'], set: ['set', 'set'], put: ['put', 'put'], leave: ['left', 'left'], win: ['won', 'won'], lose: ['lost', 'lost'],
  send: ['sent', 'sent'], build: ['built', 'built'], buy: ['bought', 'bought'], pay: ['paid', 'paid'], feel: ['felt', 'felt'],
  begin: ['began', 'begun'], grow: ['grew', 'grown'], fall: ['fell', 'fallen'], hear: ['heard', 'heard'], read: ['read', 'read'],
  write: ['wrote', 'written'], run: ['ran', 'run'], swim: ['swam', 'swum'], drive: ['drove', 'driven'], sleep: ['slept', 'slept'],
  wake: ['woke', 'woken'], eat: ['ate', 'eaten'], drink: ['drank', 'drunk'], sing: ['sang', 'sung'], speak: ['spoke', 'spoken'],
  break: ['broke', 'broken'], mean: ['meant', 'meant'], meet: ['met', 'met'], lead: ['led', 'led'], spend: ['spent', 'spent'],
  sell: ['sold', 'sold'], tell: ['told', 'told'], throw: ['threw', 'thrown'], understand: ['understood', 'understood'], teach: ['taught', 'taught'], forget: ['forgot', 'forgotten'],
  let: ['let', 'let'], cut: ['cut', 'cut'], become: ['became', 'become'], wear: ['wore', 'worn'], show: ['showed', 'shown'], cost: ['cost', 'cost'],
  learn: ['learned', 'learned'], die: ['died', 'died'], hug: ['hugged', 'hugged'], stop: ['stopped', 'stopped'],
  spin: ['spun', 'spun'], prefer: ['preferred', 'preferred'], travel: ['travelled', 'travelled'],
};
const CH_EN_DOUBLE = ['spin', 'run', 'swim', 'put', 'cut', 'set', 'get', 'win', 'begin', 'forget', 'hug', 'stop', 'prefer', 'travel', 'let'];
// Meanings for the adventure where the list gives too few, or one that doesn't fit every form.
// Used only while the verb still has the meaning it came with, so the learner's own wording wins.
// Two meanings are asked and answered together ("to do/make"); of three or more only the first is.
const CH_VERB_MEANING = {
  hacer: ['to make / to do', 'to do / to make'],
  poder: ['to be able', 'can / to be able to'],
  decir: ['to say', 'to say / to tell'],
  llamar: ['to be called', 'to call'],
  conocer: ['to meet up', 'to know / to meet'],
  dejar: ['to leave', 'to leave / to let'],
  mirar: ['to watch', 'to look at / to watch'],
  ganar: ['to win', 'to win / to earn'],
  probar: ['to taste', 'to try / to taste'],
  quedar: ['to remain / stay / arrange', 'to stay / to remain / to arrange'],
  tirar: ['to pull', 'to throw / to pull'],
};
const chMeaning = (row) => {
  const m = CH_VERB_MEANING[row[0]];
  return m && m[0] === row[1] ? m[1] : row[1];
};
function chEnParts(row) {
  const gloss = chMeaning(row);
  const qualMatch = /\(([^)]*)\)/.exec(gloss);
  let qual = qualMatch ? qualMatch[1] : '';
  if (row[0] === 'haber') qual = 'auxiliary';
  if (row[0] === 'gustar') qual = 'gustar';
  // Every meaning is kept ("to make / to do"): one entry per meaning.
  let alts = gloss
    .replace(/\(.*?\)/g, '')
    .trim()
    .split(' / ')
    .map((a) => a.replace(/^to /, '').trim().replace(/\s+/g, ' '))
    .filter(Boolean)
    .map((phrase) => {
      const words = phrase.split(' ');
      return { head: words[0], rest: words.slice(1).join(' ') };
    });
  // "can" is said wherever English has it (I can, I could); elsewhere "be able to" (I will be able to).
  alts.forEach((a) => (a.modal = a.head === 'can'));
  if (row[0] === 'gustar') alts = [{ head: 'please', rest: '', modal: false }];
  return { alts, qual };
}
function chEnForm(head, kind) {
  if (head === 'can') return kind === '3' ? 'can' : 'could';
  const irr = CH_EN_IRREG[head];
  if (kind === 'past') return irr ? irr[0] : /e$/.test(head) ? head + 'd' : /[^aeiou]y$/.test(head) ? head.slice(0, -1) + 'ied' : head + 'ed';
  if (kind === 'pp') return irr ? irr[1] : chEnForm(head, 'past');
  if (kind === 'ger') {
    if (head === 'be') return 'being';
    if (/ie$/.test(head)) return head.slice(0, -2) + 'ying';
    if (CH_EN_DOUBLE.includes(head)) return head + head.slice(-1) + 'ing';
    if (/[^eo]e$/.test(head)) return head.slice(0, -1) + 'ing';
    return head + 'ing';
  }
  // third person singular
  if (head === 'be') return 'is';
  if (head === 'have') return 'has';
  if (head === 'go') return 'goes';
  if (head === 'do') return 'does';
  if (/(s|sh|ch|x|z)$/.test(head)) return head + 'es';
  if (/[^aeiou]y$/.test(head)) return head.slice(0, -1) + 'ies';
  return head + 's';
}
// [English subject, agreement, tags, Spanish pronouns that fit]. English says "you" for all four;
// the tags, shown as badges, say which one is meant.
const CH_EN_SUBJECTS = [
  [['I', 'I', [], ['yo']]],
  [['you', 'pl', ['informal', 'singular'], ['t\u00fa']]],
  [['he', '3', [], ['\u00e9l']], ['she', '3', [], ['ella']], ['you', 'pl', ['formal', 'singular'], ['usted']]],
  [['we', 'pl', [], ['nosotros', 'nosotras']]],
  [['you', 'pl', ['informal', 'plural'], ['vosotros', 'vosotras']]],
  [['they', 'pl', [], ['ellos', 'ellas']], ['you', 'pl', ['formal', 'plural'], ['ustedes']]],
];
const CH_EN_OBJECT = { I: 'me', you: 'you', he: 'him', she: 'her', we: 'us', they: 'them', it: 'it' };
const CH_EN_IMP_TAG = [['informal', 'singular'], ['formal', 'singular'], [], ['informal', 'plural'], ['formal', 'plural']];
// How a tense is said in English: the words before the verb, the form of the verb, and whether it is
// an infinitive ("used" + "to speak"). `agree`: 'I', '3' (he, she) or 'pl' (you, we, they).
function chEnSaid(track, subj, agree) {
  const be = agree === 'I' ? 'am' : agree === '3' ? 'is' : 'are';
  const as = (kind) => (h) => chEnForm(h, kind);
  switch (track) {
    case 'presente': return { pre: [subj], verb: (h) => (h === 'be' ? be : agree === '3' ? chEnForm(h, '3') : h) };
    case 'preterito': return { pre: [subj], verb: (h) => (h === 'be' ? (agree === 'pl' ? 'were' : 'was') : chEnForm(h, 'past')) };
    case 'futuro': return { pre: [subj, 'will'] };
    case 'condicional': return { pre: [subj, 'would'] };
    case 'perfecto': return { pre: [subj, agree === '3' ? 'has' : 'have'], verb: as('pp') };
    case 'pluscuamperfecto': return { pre: [subj, 'had'], verb: as('pp') };
    case 'futuro_perfecto': return { pre: [subj, 'will', 'have'], verb: as('pp') };
    case 'condicional_compuesto': return { pre: [subj, 'would', 'have'], verb: as('pp') };
    case 'gerundio': return { pre: [subj, be], verb: as('ger') };
    case 'proximo': return { pre: [subj, be, 'going'], to: true };
    case 'subjuntivo': return { pre: ['Ana', 'wants', CH_EN_OBJECT[subj]], to: true };
    case 'participio': return { pre: [], verb: as('pp') };
    default: return { pre: [subj, 'used'], to: true }; // imperfecto
  }
}
// One entry per way of saying the form in English. Several when the same Spanish form serves several
// pronouns ("He has" / "She has" / "You have").
//   main   the sentence, with both meanings of the verb if it has two ("I do/make")
//   tiles  the same as word tiles, then each meaning alone: ['I', 'do/make'], ['I', 'do'], ['I', 'make'].
//          The verb and what belongs to it is one tile ("looks for", "to speak").
//   who    the tile that says who ("I", "me"), if there is one
function chEnglish(track, row, index) {
  const parts = chEnParts(row), qual = parts.qual;
  const modal = ['presente', 'preterito', 'imperfecto'].includes(track), able = parts.alts.some((a) => a.modal);
  const alts = able ? parts.alts.filter((a) => a.modal === modal) : parts.alts;
  const q = qual === 'auxiliary' || CH_AUX[track] ? 'auxiliary' : ''; // other notes in the list are for the learner's own use, not for a question
  const entry = ({ pre, verb = (h) => h, to }, tags, pron, end = '') => {
    if (able && track === 'imperfecto') (pre = pre.slice(0, -1)), (to = false), (verb = () => 'could'); // "I could", not "I used to can"
    const each = chOnce(alts.map((a) => [verb(a.head), a.rest].filter(Boolean).join(' ')));
    const said = [chTogether(each), ...(each.length > 1 ? each : [])]; // as it is asked and answered; then every meaning alone, which is right too
    const main = [...pre, (to ? 'to ' : '') + said[0]].join(' ');
    return { main: main.charAt(0).toUpperCase() + main.slice(1) + end, tags: [...tags, q].filter(Boolean), pron, tiles: said.map((v) => [...pre, (to ? 'to ' : '') + v]) };
  };
  if (track === 'participio') return [entry(chEnSaid(track), [], [])];
  if (track === 'imperativo_aff' || track === 'imperativo_neg') {
    const neg = track === 'imperativo_neg';
    const pre = index === 2 ? (neg ? ['let\u2019s', 'not'] : ['let\u2019s']) : neg ? ['don\u2019t'] : [];
    return [entry({ pre }, CH_EN_IMP_TAG[index], [], '!')];
  }
  const whom = CH_THIRD_ONLY.includes(row[0]) ? { 2: [['it', '3', [], []]], 5: [['they', 'pl', [], []]] }[index] : null; // "cuesta": it costs, no pronoun in Spanish
  return (whom || CH_EN_SUBJECTS[index]).map(([subj, agree, tag, pron]) => {
    const said = chEnSaid(track, subj, agree);
    return Object.assign(entry(said, tag, pron), { who: track === 'subjuntivo' ? said.pre[2] : subj });
  });
}
function chVerbRows() {
  const rank = new Map();
  chVerbOrder.forEach((v, i) => rank.has(v) || rank.set(v, i));
  return verbs
    .map((r, i) => [r, rank.has(r[0]) ? rank.get(r[0]) : 1000 + i])
    .sort((a, b) => a[1] - b[1])
    .map((x) => x[0]);
}
// Meanings of a verb: "to make / to do" -> ['to make', 'to do']; a bracketed note becomes a small tag.
function chGloss(row) {
  const gloss = chMeaning(row);
  const note = /\(([^)]*)\)/.exec(gloss);
  const alts = gloss.replace(/\(.*?\)/g, '').split(' / ').map((a) => a.trim().replace(/\s+/g, ' ')).filter((a) => a && a !== 'can').map((a) => (/^to /.test(a) ? a : `to ${a}`)).map((a) => (a === 'to be able to' ? 'to be able' : a));
  return { alts, tag: row[0] === 'haber' ? 'auxiliary' : '' };
}
// Two verbs that share an English meaning can never be each other's wrong answer.
const chGlossCache = {};
const chMeanings = (row) => chGlossCache[row[0]] || (chGlossCache[row[0]] = new Set(chGloss(row).alts));
const chSameMeaning = (a, b) => [...chMeanings(a)].some((m) => chMeanings(b).has(m));
// Verbs that English doesn't tell apart. They never stand side by side (CH_RIVALS); what sets them apart is
// explained once, after an answer.
const chVerbNote = (inf) => (/^(ser|estar)$/.test(inf) ? { key: 'say_serEstar', args: [], once: true } : /^(saber|conocer)$/.test(inf) ? { key: 'say_saberConocer', args: [], once: true } : null);
// `upto`: every verb met so far (wrong answers come from these).
function chInfItems(rows, upto) {
  return rows.map((r) => {
    const { alts, tag } = chGloss(r);
    const both = chTogether(alts);
    const item = { id: `inf:${r[0]}`, inf: r[0], en: alts[0], alts, both, es: r[0], groups: ['verbs'], kind: 'infinitive' };
    if (upto)
      item.build = (dir) => {
        const others = CH.shuffle(upto.filter((o) => o[0] !== r[0] && !chSameMeaning(o, r))).slice(0, 3);
        if (dir === 'en2es') return { prompt: both, note: chVerbNote(r[0]), tags: [tag].filter(Boolean), correct: r[0], wrong: others.map((o) => o[0]) };
        // Each infinitive is one tile, with both its meanings ("to do/make"). Beside the other infinitives stand
        // another form of this verb ("sees", "seeing") and a pronoun.
        const [head, ...rest] = alts[0].replace(/^to /, '').split(' ');
        const form = r[0] === 'poder' ? 'can' : [chEnForm(head, chPick(['3', 'ger', 'past'])), ...rest].join(' ');
        const alone = alts.concat(alts.map((x) => x.replace(/^to /, ''))).filter((x) => x !== both);
        return { whole: true, prompt: r[0], tags: [tag].filter(Boolean), correct: both, variants: alone, note: chVerbNote(r[0]) || (alts.length > 2 ? { key: 'noteAlso', args: [alts.slice(1)] } : null), wrong: others.map((o) => chTogether(chGloss(o).alts)), more: [form, chPick(['I', 'you', 'he', 'she', 'we', 'they'])] };
      };
    return item;
  });
}
// Every form of a verb in a track, as [text, person label] pairs.
function chVerbForms(track, row) {
  const t = verbTenses[row[0]];
  if (track === 'presente') return row.slice(2, 8).map((f, i) => [chForm(f), CH_PERSONS[i]]);
  if (track === 'participio') return [[chForm(row[9]), 'past participle']];
  // Compound / periphrastic tenses: one form per person, as the words after the pronoun.
  // Reflexive verbs put their pronoun first: "me he convertido", "me estoy convirtiendo".
  const rx = (i) => (/se$/.test(row[0]) ? CH_REFLEX[i] + ' ' : '');
  if (CH_AUX[track]) return CH_AUX[track].map((h, i) => [`${rx(i)}${h} ${chForm(row[9])}`, CH_PERSONS[i]]);
  if (track === 'gerundio') {
    const ger = /se$/.test(row[0]) ? chForm(row[8]).replace(/se$/, '').replace('\u00e9ndo', 'endo').replace('\u00e1ndo', 'ando') : chForm(row[8]);
    return CH_ESTAR.map((h, i) => [`${rx(i)}${h} ${ger}`, CH_PERSONS[i]]);
  }
  // Present subjunctive: the same forms as the negative imperative (no hables -> que hables);
  // yo is always the same as \u00e9l / ella / usted.
  if (track === 'subjuntivo') {
    if (!t || !t.imperativo || !t.imperativo.negativo) return [];
    const n = t.imperativo.negativo.map(chForm);
    return [n[1].replace(/^se /, 'me '), n[0], n[1], n[2], n[3], n[4]].map((f, i) => [f, CH_PERSONS[i]]);
  }
  if (track === 'proximo') return CH_IR.map((h, i) => [`${h} a ${row[0]}`, CH_PERSONS[i]]);
  if (track === 'imperativo_aff' || track === 'imperativo_neg') {
    const mood = track === 'imperativo_aff' ? 'afirmativo' : 'negativo';
    if (!t || !t.imperativo || !t.imperativo[mood]) return [];
    return t.imperativo[mood].map((f, i) => [(mood === 'negativo' ? 'no ' : '') + chForm(f), CH_IMP_PERSONS[i]]);
  }
  if (!t || !t[track]) return [];
  return t[track].map((f, i) => [chForm(f), CH_PERSONS[i]]);
}
const CH_PRONOUNS = [['yo'], ['t\u00fa'], ['\u00e9l', 'ella', 'usted'], ['nosotros', 'nosotras'], ['vosotros', 'vosotras'], ['ellos', 'ellas', 'ustedes']];
const CH_IMP_PRONOUNS = [['t\u00fa'], ['usted'], ['nosotros', 'nosotras'], ['vosotros', 'vosotras'], ['ustedes']];
const CH_HABER = ['he', 'has', 'ha', 'hemos', 'habéis', 'han'];
const CH_AUX = {
  perfecto: CH_HABER,
  pluscuamperfecto: ['había', 'habías', 'había', 'habíamos', 'habíais', 'habían'],
  futuro_perfecto: ['habré', 'habrás', 'habrá', 'habremos', 'habréis', 'habrán'],
  condicional_compuesto: ['habría', 'habrías', 'habría', 'habríamos', 'habríais', 'habrían'],
};
const CH_REFLEX = ['me', 'te', 'se', 'nos', 'os', 'se'];
const CH_ESTAR = ['estoy', 'estás', 'está', 'estamos', 'estáis', 'están'];
const CH_IR = ['voy', 'vas', 'va', 'vamos', 'vais', 'van'];
const chPick = (list) => list[Math.floor(Math.random() * list.length)];
// ---- Spanish answers by their parts ----
// Spanish verbs show who is acting, so the subject pronoun is optional. Everything else has to
// stay. An answer is described by its parts, never by counting words:
//   lead    words that belong to another clause and must stay ("Ana quiere que")
//   subject the optional subject pronoun (yo, t\u00fa, ella, ustedes...), or '' if there is none
//   verb    all that belongs to the verb and must stay: "no", reflexive and object pronouns
//           (me, te, se, lo...), haber or estar, the participle or gerund, and the verb form
//   after   true if the subject may also follow the verb ("no hables t\u00fa")
// Returns the full answer and the other constructions that are just as right.
const CH_SUBJECTS = ['yo', 't\u00fa', '\u00e9l', 'ella', 'usted', 'nosotros', 'nosotras', 'vosotros', 'vosotras', 'ellos', 'ellas', 'ustedes'];
function chClause({ lead, subject, verb, after }) {
  const join = (...parts) => parts.filter(Boolean).join(' ');
  const variants = [];
  // Only a real subject pronoun is optional: a reflexive or object pronoun, or a name, never is.
  if (subject && CH_SUBJECTS.includes(subject)) {
    variants.push(join(lead, verb));
    if (after) variants.push(join(lead, verb, subject));
  }
  return { correct: join(lead, subject, verb), variants };
}
// ---- Who may be offered beside the answer ----
// person: place in the conjugation; many: plural; you: a way of saying "you".
const CH_WHO = [
  ['yo', 0], ['t\u00fa', 1, 'you'], ['\u00e9l', 2], ['ella', 2], ['usted', 2, 'you'],
  ['nosotros', 3], ['nosotras', 3], ['vosotros', 4, 'you'], ['vosotras', 4, 'you'], ['ellos', 5], ['ellas', 5], ['ustedes', 5, 'you'],
].map(([word, person, you]) => ({ word, person, many: person > 2, you: !!you }));
const chWho = (word) => CH_WHO.find((w) => w.word === word);
// The question is about the verb, so a wrong pronoun must be clearly wrong:
//  - the same number as the answer: no "ellos" beside "ella";
//  - if the answer is a "you", no other "you", and nobody who shares a form with another "you"
//    (beside "t\u00fa" stands "yo", not "\u00e9l", because habla is also what usted takes);
//  - never a word that would be right as well (nosotros / nosotras, ellos / ellas).
function chMayStandBeside(word) {
  const me = chWho(word);
  if (!me) return [];
  const rivalYou = me.you ? CH_WHO.filter((w) => w.you && w.person !== me.person).map((w) => w.person) : [];
  return CH_WHO.filter((w) => w.many === me.many && w.word !== word && !(me.you && w.you) && !rivalYou.includes(w.person) && !(w.person === me.person && w.person !== 2 && w.you === me.you));
}
// One or two of them, different people, at most one "you" among them.
function chCompany(word, usable) {
  const out = [];
  const want = Math.random() < 0.5 ? 1 : 2;
  CH.shuffle(chMayStandBeside(word).filter((w) => usable(w))).forEach((w) => {
    if (out.length < want && !out.some((o) => o.person === w.person || (o.you && w.you))) out.push(w);
  });
  return out;
}
// Tenses English can swap when it translates: "he hablado" may be "I spoke", "hablo" "I am speaking".
const CH_EN_BLUR = { presente: ['gerundio', 'proximo', 'futuro'], imperfecto: ['preterito', 'gerundio'], perfecto: ['preterito'] };
// Commands: t\u00fa, usted, nosotros, vosotros, ustedes.
const CH_IMP_PERSON = [1, 2, 3, 4, 5];
// `allowed`: the infinitives of this group and every group before it. Wrong answers only
// ever use those verbs, so nothing the learner has not met yet shows up as an option.
// `rivals`: other tenses whose form of the same verb must appear among the wrong tiles.
function chConjItems(track, rows, peerForms, allowed, rivals, tense) {
  const out = [];
  const commands = track === 'imperativo_aff' || track === 'imperativo_neg';
  const personTrack = !commands && track !== 'participio';
  const lead = track === 'subjuntivo' ? 'Ana quiere que' : '';
  rows.forEach((row) => {
    const forms = chVerbForms(track, row);
    forms.forEach(([text], i) => {
      const variants = chEnglish(track, row, i);
      // "I spoke" can be either past in Spanish, so a comparison says which one is meant.
      if (track === 'preterito' && (rivals || []).includes('imperfecto')) variants.forEach((v) => v.tags.push('finished'));
      const item = { id: `${track}:${row[0]}:${i}`, en: variants[0].main, enVariants: variants, inf: row[0], es: text, dir: track === 'participio' ? 'en2es' : undefined, label: '', kind: 'conj', groups: [track], cls: tense ? chFormClass(tense, row, i) : '' };
      const peers = () => CH.shuffle(peerForms).filter((e) => allowed.has(e.row));
      const others = () => peers().filter((e) => e.row !== row[0] && !chSameMeaning(e.src, row));
      // Spanish to English: the same form the other way round, answered with English tiles.
      const toEnglish = (v) => {
        const pron = chPick(v.pron) || '';
        const prompt = commands ? `\u00a1${CH.cap(text)}!` : chClause({ lead, subject: pron, verb: text }).correct;
        const rest = (e) => (e.who ? e.tiles[0].filter((w) => w !== e.who) : e.tiles[0]);
        const same = (tr, src) => chEnglish(tr, src, i).find((e) => e.who === v.who) || chEnglish(tr, src, i)[0];
        // People of the same number, each with the form that goes with them ("she" with "speaks").
        const company = [];
        const want = Math.random() < 0.5 ? 1 : 2;
        if (pron) CH.shuffle(CH_WHO.filter((w) => w.many === chWho(pron).many && forms[w.person])).forEach((w) => {
          const e = chEnglish(track, row, w.person).find((x) => x.pron.includes(w.word));
          if (!e) return;
          if (company.length < want && e.who !== v.who && !company.some((c) => c.word === e.who)) company.push({ word: e.who, form: rest(e) });
        });
        // Another tense only where English keeps them apart: "hablaba" can also be "I spoke".
        // And "hablamos" is "we speak" as well as "we spoke", so "speak" may not be among its tiles.
        const alsoPresent = track === 'preterito' && text === chForm(row[2 + i]);
        const must = (rivals || []).filter((tr) => !alsoPresent && !(CH_EN_BLUR[track] || []).includes(tr) && (chVerbForms(tr, row)[i] || [text])[0] !== text).map((tr) => rest(same(tr, row)));
        // "fui" is "I was" and "I went": what another verb with this very form would mean is no wrong answer.
        const fair = new Set(peerForms.filter((e) => e.row !== row[0] && e.forms[i] && e.forms[i][0] === text).flatMap((e) => same(track, e.src).tiles.map((ts) => ts[ts.length - 1])));
        const fill = others().filter((e) => e.forms[i]).map((e) => rest(same(track, e.src))).filter((ts) => !fair.has(ts[ts.length - 1]));
        if (commands) {
          const { head, rest: tail } = chEnParts(row).alts.filter((a) => !a.modal)[0];
          fill.splice(1, 0, ...CH.shuffle(['3', 'ger']).map((k) => [[chEnForm(head, k), tail].filter(Boolean).join(' ')]));
        }
        const wrong = [...company.map((c) => [c.word, ...c.form]), ...must, ...fill];
        return { verbs: true, prompt, tags: v.tags.filter((t) => CH_MARKS[t]), correct: v.tiles[0], variants: v.tiles.slice(1).concat(row[0] === 'poder' && track === 'condicional' ? [[v.who, 'could']] : []), note: chVerbNote(row[0]), must, wrong: wrong.slice(0, 3), bank: { prons: company, fill } };
      };
      if (personTrack || commands) {
        item.build = (dir) => {
          const v = chPick(variants);
          if (dir === 'es2en') return toEnglish(v);
          const who = commands ? CH_IMP_PERSON[i] : i;
          const place = (person) => (commands ? person - 1 : person); // where a person's form is in `forms`
          const pron = track === 'imperativo_aff' ? '' : chPick(commands ? CH_IMP_PRONOUNS[i] : v.pron);
          // "no" and any reflexive pronoun are part of the verb, so they always stay.
          const { correct, variants: also } = chClause({ lead, subject: pron, verb: text, after: commands });
          // "we" is nosotros or nosotras: the other one is right too, though it is never offered beside it
          if (pron) (commands ? CH_IMP_PRONOUNS[i] : v.pron).filter((x) => x !== pron).forEach((x) => also.push(chClause({ lead, subject: x, verb: text }).correct));
          const company = pron ? chCompany(pron, (w) => forms[place(w.person)] && (!commands || CH_IMP_PRONOUNS[place(w.person)].includes(w.word))) : [];
          const prons = company.map((w) => ({ word: w.word, form: forms[place(w.person)][0] }));
          // the same verb, the same person, in another tense
          const must = (rivals || []).map((tr) => chVerbForms(tr, row)[i]).filter((f) => f && f[0] !== text).map((f) => f[0]);
          // other verbs: mostly for this very person, one for someone else on offer
          const o = others().filter((e) => e.forms[i]);
          const fill = o.map((e) => e.forms[i][0]);
          const guest = company.find((w) => w.person !== who);
          if (guest && o.length > 2) fill.splice(1, 0, o[2].forms[place(guest.person)][0]);
          // A command has few forms that aren't another "you", so its own infinitive and Present join in.
          if (commands && !/se$/.test(row[0])) {
            const present = who === 2 ? '' : chForm(row[2 + who]);
            const taken = peerForms.some((e) => e.forms.some((f, j) => j !== i && f[0] === present)); // "ven" is another command
            fill.splice(1, 0, ...CH.shuffle([row[0], taken ? '' : present].filter(Boolean)));
          }
          const say = (p, f) => [p, f].filter(Boolean).join(' ');
          const wrong = [...prons.map((c) => say(c.word, c.form)), ...must.map((f) => say(pron, f)), ...fill.map((f) => say(pron, f))].filter((x) => x !== correct);
          return { verbs: true, prompt: v.main, note: chVerbNote(row[0]), tags: v.tags, correct, variants: also, must, wrong: wrong.slice(0, 3), bank: { prons, fill } };
        };
      } else {
        // Bare past participle ("Spoken" -> hablado): wrong answers are participles of the
        // verbs seen so far, plus this verb's other forms.
        const peerTexts = others().map((e) => e.forms[0][0]);
        item.wrongTiers = [peerTexts, [chForm(row[8]), row[0]]];
      }
      out.push(item);
    });
  });
  return out;
}


// =========================================================================
// Curriculum. This is the source of truth for what is taught, in what order, and what each
// lesson needs. The world maps only draw what these tables say.
// =========================================================================
const CH_PROG = {
  groupSize: 5,
  regionalEvery: 5, // a regional boss appears after this many finished verb groups
  roamingEvery: 3, // a roaming boss appears after this many further finished tenses
  order: ['inf', 'presente', 'progresivo', 'preterito', 'futuro', 'perfecto', 'imperfecto', 'condicional', 'imperativo_aff', 'imperativo_neg', 'subjuntivo', 'pluscuamperfecto', 'futuro_perfecto', 'condicional_compuesto'],
  // kind: 'form' | 'tense' | 'mood'. keys: held before any lesson in this tense opens.
  // finishedBy: the lesson that counts as "this tense is finished" (used by roaming bosses).
  tenses: {
    inf: { en: 'Infinitive', es: 'Infinitivo', kind: 'form', track: 'inf', keys: [], emoji: '\uD83D\uDCD8', hue: 215 },
    presente: { en: 'Present', es: 'Presente', kind: 'tense', track: 'presente', keys: [], emoji: '\u2600\uFE0F', hue: 40 },
    progresivo: { en: 'Progressive', es: 'Progresivo', kind: 'form', track: 'gerundio', keys: ['foundation'], finishedBy: 'prog-reg', emoji: '\uD83C\uDFC3', hue: 175 },
    preterito: { en: 'Preterite', es: 'Pretérito', kind: 'tense', track: 'preterito', keys: ['foundation'], finishedBy: 'pret-mix', emoji: '\u23EA', hue: 25 },
    futuro: { en: 'Future', es: 'Futuro', kind: 'tense', track: 'futuro', keys: ['foundation'], finishedBy: 'fut-mix', emoji: '\uD83D\uDD2E', hue: 270 },
    perfecto: { en: 'Present perfect', es: 'Pretérito perfecto', kind: 'tense', track: 'perfecto', keys: ['past'], finishedBy: 'perf-mix', emoji: '\uD83D\uDCDC', hue: 340 },
    imperfecto: { en: 'Imperfect', es: 'Imperfecto', kind: 'tense', track: 'imperfecto', keys: ['past'], finishedBy: 'cmp-pret-imp', emoji: '\uD83D\uDD70\uFE0F', hue: 95 },
    condicional: { en: 'Conditional', es: 'Condicional', kind: 'mood', track: 'condicional', keys: ['future'], finishedBy: 'cmp-fut-cond', emoji: '\uD83E\uDD14', hue: 300 },
    imperativo_aff: { en: 'Imperative (do it)', es: 'Imperativo afirmativo', kind: 'mood', track: 'imperativo_aff', keys: ['foundation'], finishedBy: 'cmd-mix', emoji: '\uD83D\uDCE3', hue: 5 },
    imperativo_neg: { en: "Imperative (don't)", es: 'Imperativo negativo', kind: 'mood', track: 'imperativo_neg', keys: ['command'], finishedBy: 'neg-irr', emoji: '\uD83D\uDEAB', hue: 235 },
    subjuntivo: { en: 'Present subjunctive', es: 'Presente de subjuntivo', kind: 'mood', track: 'subjuntivo', keys: ['command'], finishedBy: 'subj-mix', emoji: '\uD83D\uDCAD', hue: 320 },
    pluscuamperfecto: { en: 'Past perfect', es: 'Pluscuamperfecto', kind: 'tense', track: 'pluscuamperfecto', keys: ['perfect'], finishedBy: 'plus', emoji: '\uD83D\uDCDA', hue: 15 },
    futuro_perfecto: { en: 'Future perfect', es: 'Futuro perfecto', kind: 'tense', track: 'futuro_perfecto', keys: ['future', 'perfect'], finishedBy: 'futperf', emoji: '\uD83D\uDE80', hue: 255 },
    condicional_compuesto: { en: 'Conditional perfect', es: 'Condicional compuesto', kind: 'mood', track: 'condicional_compuesto', keys: ['perfect', 'conditional'], finishedBy: 'condperf', emoji: '\uD83C\uDF00', hue: 285 },
  },
  // Keys mark learning milestones. Permanent, never spent, never bought, never given by bosses.
  keys: {
    foundation: { en: 'Foundation Key', es: 'Llave de los cimientos', earnedBy: ['verbs:1', 'verbs:2', 'verbs:3', 'verbs:4', 'pres-reg'], how: { en: 'Finish verb groups 1 to 4 and "Present: regular"', es: 'Completa los grupos 1 a 4 y "Presente: regulares"' } },
    past: { en: 'Past Key', es: 'Llave del pasado', earnedBy: ['pret-mix'], how: { en: 'Finish "Preterite: mixed"', es: 'Completa "Pretérito: mezcla"' } },
    future: { en: 'Future Key', es: 'Llave del futuro', earnedBy: ['fut-mix'], how: { en: 'Finish "Future: mixed"', es: 'Completa "Futuro: mezcla"' } },
    perfect: { en: 'Perfect Key', es: 'Llave del perfecto', earnedBy: ['perf-mix'], how: { en: 'Finish "Present perfect: mixed"', es: 'Completa "Pretérito perfecto: mezcla"' } },
    conditional: { en: 'Conditional Key', es: 'Llave del condicional', earnedBy: ['cmp-fut-cond'], how: { en: 'Finish "Future or conditional?"', es: 'Completa "¿Futuro o condicional?"' } },
    command: { en: 'Command Key', es: 'Llave de las órdenes', earnedBy: ['cmd-mix'], how: { en: 'Finish "Imperative: mixed"', es: 'Completa "Imperativo: mezcla"' } },
  },
};
// "haber" is a helper: it is met inside the compound tenses ("he comido", see CH_AUX) and never asked, offered or
// counted as a verb of its own. It keeps its place in CH_VERB_RANK, so no other verb changes its group.
const CH_HELPER_VERB = 'haber';
const chTaught = (rows) => rows.filter((r) => r[0] !== CH_HELPER_VERB);
// Verbs that make unnatural questions in a given tense ("I am knowing", "Be able!").
const CH_THIRD_ONLY = ['gustar', 'costar', 'suceder', 'significar'];
const CH_SKIP = {
  progresivo: ['ser', 'estar', 'tener', 'poder', 'saber', 'querer', 'parecer', 'creer', 'conocer', 'necesitar', 'preferir', 'entender', 'desear', 'requerir'],
  imperativo_aff: ['poder', 'querer', 'necesitar', 'nacer', 'caer', 'perder', 'preferir', 'desear', 'parecer', 'morir', 'requerir'],
  imperativo_neg: ['poder', 'querer', 'necesitar', 'nacer', 'preferir', 'desear', 'parecer', 'requerir'],
  subjuntivo: ['nacer'],
};
// Lessons that are not "one verb group". sel: which verbs, per tense.
//   cls: 'regular' | 'irregular' (anything not regular) | 'stem' | 'soft' | 'strong' | 'short' | list of verbs
// kind: regular | irregular | mixed | compare | throwback | time
const chL = (kind, en, es, objEn, objEs, sel, more) => Object.assign({ kind, en, es, obj: { en: objEn, es: objEs }, sel }, more || {});
const CH_LESSON_DEFS = {
  'pres-reg': chL('regular', 'Present: regular', 'Presente: regulares', 'The -ar, -er and -ir endings', 'Las terminaciones -ar, -er, -ir', [['presente', 'regular']]),
  'pres-irr': chL('irregular', 'Present: irregular', 'Presente: irregulares', 'Extra practice with soy, tengo, voy', 'Más práctica con soy, tengo, voy', [['presente', 'irregular']]),
  'pres-stem': chL('irregular', 'Present: stem changes', 'Presente: cambios de raíz', 'quiero but queremos', 'quiero, pero queremos', [['presente', 'stem']]),
  'prog-reg': chL('regular', 'Progressive', 'Progresivo', 'estar + -ando / -iendo', 'estar + -ando / -iendo', [['progresivo', 'regular']]),
  'prog-irr': chL('irregular', 'Irregular gerunds', 'Gerundios irregulares', 'diciendo, siguiendo, yendo', 'diciendo, siguiendo, yendo', [['progresivo', 'irregular']]),
  'pret-reg': chL('regular', 'Preterite: regular', 'Pretérito: regulares', 'hablé, viví: finished actions', 'hablé, viví: acciones terminadas', [['preterito', 'regular']]),
  'pret-irr1': chL('irregular', 'Preterite: ser, ir, dar, ver', 'Pretérito: ser, ir, dar, ver', 'fui, di, vi', 'fui, di, vi', [['preterito', ['ser', 'ir', 'dar', 'ver']]]),
  'pret-irr2': chL('irregular', 'Preterite: strong stems', 'Pretérito: raíces fuertes', 'tuve, hice, pude, dije', 'tuve, hice, pude, dije', [['preterito', 'strong']]),
  'pret-mix': chL('mixed', 'Preterite: mixed', 'Pretérito: mezcla', 'Regular and irregular together', 'Regulares e irregulares juntos', [['preterito', 'regular'], ['preterito', 'strong'], ['preterito', ['ser', 'ir', 'dar', 'ver']]]),
  'pret-soft': chL('irregular', 'Preterite: small changes', 'Pretérito: pequeños cambios', 'llegué, busqué, pidió, leyó', 'llegué, busqué, pidió, leyó', [['preterito', 'soft']]),
  'fut-reg': chL('regular', 'Future: regular', 'Futuro: regulares', 'Infinitive + -é, -ás, -á', 'Infinitivo + -é, -ás, -á', [['futuro', 'regular']]),
  'fut-irr': chL('irregular', 'Future: irregular', 'Futuro: irregulares', 'tendré, haré, podré', 'tendré, haré, podré', [['futuro', 'irregular']]),
  'fut-mix': chL('mixed', 'Future: mixed', 'Futuro: mezcla', 'Regular and irregular together', 'Regulares e irregulares juntos', [['futuro', 'regular'], ['futuro', 'irregular']]),
  'cmp-pret-fut': chL('compare', 'Preterite or future?', '¿Pretérito o futuro?', 'I spoke, I will speak', 'hablé, hablaré', [['preterito', 'all'], ['futuro', 'all']]),
  'perf-reg': chL('regular', 'Present perfect: regular', 'Pretérito perfecto: regulares', 'he hablado, has comido', 'he hablado, has comido', [['perfecto', 'regular']]),
  'perf-irr': chL('irregular', 'Present perfect: irregular', 'Pretérito perfecto: irregulares', 'hecho, dicho, visto, leído', 'hecho, dicho, visto, leído', [['perfecto', 'irregular']]),
  'perf-mix': chL('mixed', 'Present perfect: mixed', 'Pretérito perfecto: mezcla', 'All participles together', 'Todos los participios juntos', [['perfecto', 'regular'], ['perfecto', 'irregular']]),
  'cmp-pret-perf': chL('compare', 'Preterite or perfect?', '¿Pretérito o perfecto?', 'I ate, I have eaten', 'comí, he comido', [['preterito', 'all'], ['perfecto', 'all']]),
  'imp-reg': chL('regular', 'Imperfect: regular', 'Imperfecto: regulares', 'hablaba, comía: used to', 'hablaba, comía: hábitos', [['imperfecto', 'regular']]),
  'imp-irr': chL('irregular', 'Imperfect: ser, ir, ver', 'Imperfecto: ser, ir, ver', 'era, iba, veía: the only three', 'era, iba, veía: los únicos tres', [['imperfecto', 'irregular']]),
  'cmp-pret-imp': chL('compare', 'Preterite or imperfect?', '¿Pretérito o imperfecto?', 'Finished action or past habit', 'Acción terminada o hábito', [['preterito', 'event'], ['imperfecto', 'event']]),
  'cond-reg': chL('regular', 'Conditional: regular', 'Condicional: regulares', 'Infinitive + -ía: would', 'Infinitivo + -ía', [['condicional', 'regular']]),
  'cond-irr': chL('irregular', 'Conditional: irregular', 'Condicional: irregulares', 'Same stems as the future: tendría', 'Las raíces del futuro: tendría', [['condicional', 'irregular']]),
  'cmp-fut-cond': chL('compare', 'Future or conditional?', '¿Futuro o condicional?', 'will or would', 'hablaré o hablaría', [['futuro', 'all'], ['condicional', 'all']]),
  'cmd-reg': chL('regular', 'Imperative: regular', 'Imperativo: regulares', 'habla, come, vivid', 'habla, come, vivid', [['imperativo_aff', 'regular']]),
  'cmd-irr': chL('irregular', 'Imperative: irregular', 'Imperativo: irregulares', 'haz, di, ve, pon, sal, ten, ven', 'haz, di, ve, pon, sal, ten, ven', [['imperativo_aff', 'short'], ['imperativo_aff', 'irregular']]),
  'cmd-mix': chL('mixed', 'Imperative: mixed', 'Imperativo: mezcla', 'Regular and irregular together', 'Regulares e irregulares juntos', [['imperativo_aff', 'regular'], ['imperativo_aff', 'irregular']]),
  'neg-reg': chL('regular', 'Negative imperative: regular', 'Imperativo negativo: regulares', 'no hables, no comas', 'no hables, no comas', [['imperativo_neg', 'regular']]),
  'neg-irr': chL('irregular', 'Negative imperative: irregular', 'Imperativo negativo: irregulares', 'no digas, no vayas', 'no digas, no vayas', [['imperativo_neg', 'irregular']]),
  'subj-reg': chL('regular', 'Subjunctive: regular', 'Subjuntivo: regulares', 'Ana quiere que yo hable', 'Ana quiere que yo hable', [['subjuntivo', 'regular']]),
  'subj-irr': chL('irregular', 'Subjunctive: irregular', 'Subjuntivo: irregulares', 'tenga, sea, vaya', 'tenga, sea, vaya', [['subjuntivo', 'irregular']]),
  'subj-mix': chL('mixed', 'Subjunctive: mixed', 'Subjuntivo: mezcla', 'Regular and irregular together', 'Regulares e irregulares juntos', [['subjuntivo', 'regular'], ['subjuntivo', 'irregular']]),
  plus: chL('mixed', 'Past perfect', 'Pluscuamperfecto', 'había hablado: had spoken', 'había hablado', [['pluscuamperfecto', 'all']]),
  futperf: chL('mixed', 'Future perfect', 'Futuro perfecto', 'habré hablado: will have spoken', 'habré hablado', [['futuro_perfecto', 'all']]),
  condperf: chL('mixed', 'Conditional perfect', 'Condicional compuesto', 'habría hablado: would have spoken', 'habría hablado', [['condicional_compuesto', 'all']]),
  'all-mix': chL('mixed', 'All tenses', 'Todos los tiempos', 'Everything you have learned', 'Todo lo que has aprendido', ['presente', 'progresivo', 'preterito', 'futuro', 'perfecto', 'imperfecto', 'condicional', 'imperativo_aff', 'imperativo_neg', 'subjuntivo', 'pluscuamperfecto', 'futuro_perfecto', 'condicional_compuesto'].map((t) => [t, 'all'])),
  'ta-pret': chL('time', 'Time Attack: preterite', 'Contrarreloj: pretérito', 'Beat the clock', 'Gana al reloj', [['preterito', 'all']]),
  'ta-fut': chL('time', 'Time Attack: future', 'Contrarreloj: futuro', 'Beat the clock', 'Gana al reloj', [['futuro', 'all']]),
  'ta-perf': chL('time', 'Time Attack: perfect', 'Contrarreloj: perfecto', 'Beat the clock', 'Gana al reloj', [['perfecto', 'all']]),
  'ta-past': chL('time', 'Time Attack: past tenses', 'Contrarreloj: pasados', 'Beat the clock', 'Gana al reloj', [['preterito', 'all'], ['perfecto', 'all'], ['imperfecto', 'all']]),
  'ta-cmd': chL('time', 'Time Attack: imperatives', 'Contrarreloj: imperativos', 'Beat the clock', 'Gana al reloj', [['imperativo_aff', 'all'], ['imperativo_neg', 'all']]),
  'ta-all': chL('time', 'Time Attack: all tenses', 'Contrarreloj: todos los tiempos', 'Beat the clock', 'Gana al reloj', ['presente', 'preterito', 'futuro', 'perfecto', 'imperfecto', 'condicional', 'subjuntivo', 'pluscuamperfecto'].map((t) => [t, 'all'])),
};
for (let n = 1; n <= 7; n++)
  CH_LESSON_DEFS[`tb-${n}`] = chL('throwback', n === 1 ? 'Throwback: World 1' : `Throwback: Worlds 1\u2013${n}`, n === 1 ? 'Repaso: mundo 1' : `Repaso: mundos 1\u2013${n}`, '10 quick questions from earlier', '10 preguntas rápidas de antes', [], { upToWorld: n });
// Lessons that teach words. cats: the word lists they cover, as [deck, category].
const chW = (emoji, en, es, objEn, objEs, ...cats) => ({ kind: 'words', emoji, en, es, obj: { en: objEn, es: objEs }, cats: cats.map((c) => c.split('.')), tenses: [], sel: [] });
const CH_WORD_LESSONS = {
  'words:subject': chW('\uD83D\uDE4B', 'Subject pronouns', 'Pronombres personales', 'yo, tú, ella, nosotros', 'yo, tú, ella, nosotros', 'grammar.subject'),
  'words:articles': chW('\uD83D\uDCF0', 'Articles', 'Artículos', 'el, la, un, una', 'el, la, un, una', 'grammar.articles'),
  'words:family': chW('\uD83D\uDC68\u200D\uD83D\uDC69\u200D\uD83D\uDC67', 'Family', 'La familia', 'el padre, la hermana', 'el padre, la hermana', 'nouns.family'),
  'words:greetings': chW('\uD83D\uDC4B', 'Greetings', 'Saludos', 'hola, gracias, por favor', 'hola, gracias, por favor', 'nouns.greetings'),
  'words:basic': chW('\uD83D\uDCDA', 'First adjectives', 'Primeros adjetivos', 'bueno, fácil, importante', 'bueno, fácil, importante', 'adjectives.basic'),
  'words:food': chW('\uD83C\uDF4E', 'Food', 'La comida', 'el pan, la manzana', 'el pan, la manzana', 'nouns.food'),
  'words:connectors': chW('\uD83D\uDD17', 'Connectors', 'Conectores', 'y, o, pero, porque', 'y, o, pero, porque', 'grammar.connectors'),
  'words:numbers': chW('\uD83D\uDD22', 'Numbers to 20', 'Números hasta 20', 'uno, dos, tres', 'uno, dos, tres', 'nouns.numbers'),
  'words:people': chW('\uD83D\uDC65', 'People', 'La gente', 'el hombre, la persona', 'el hombre, la persona', 'nouns.people'),
  'words:age': chW('\uD83C\uDF82', 'Young and old', 'La edad', 'joven, viejo, nuevo', 'joven, viejo, nuevo', 'adjectives.age'),
  'words:possessives': chW('\uD83D\uDC5C', 'Possessives', 'Posesivos', 'mi, tu, su, nuestro', 'mi, tu, su, nuestro', 'grammar.possessives'),
  'words:home': chW('\uD83C\uDFE0', 'The house', 'La casa', 'la puerta, la cama', 'la puerta, la cama', 'nouns.home'),
  'words:size': chW('\uD83D\uDCCF', 'Size', 'El tamaño', 'grande, pequeño, alto', 'grande, pequeño, alto', 'adjectives.size'),
  'words:animals': chW('\uD83D\uDC36', 'Animals', 'Los animales', 'el perro, el caballo', 'el perro, el caballo', 'nouns.animals'),
  'words:demonstratives': chW('\uD83D\uDC49', 'This and that', 'Este y ese', 'este, esa, aquel', 'este, esa, aquel', 'grammar.demonstratives'),
  'words:colours': chW('\uD83C\uDFA8', 'Colours and shapes', 'Colores y formas', 'el rojo, el círculo', 'el rojo, el círculo', 'nouns.colours', 'nouns.shapes'),
  'words:prepositions': chW('\uD83D\uDCCD', 'Prepositions', 'Preposiciones', 'en, con, para, debajo de', 'en, con, para, debajo de', 'grammar.prepositions'),
  'words:nature': chW('\uD83C\uDF33', 'Nature', 'La naturaleza', 'el bosque, la lluvia', 'el bosque, la lluvia', 'nouns.nature'),
  'words:looks': chW('\uD83D\uDC87', 'Looks', 'El aspecto', 'rubio, delgado, hermoso', 'rubio, delgado, hermoso', 'adjectives.looks'),
  'words:body': chW('\uD83E\uDDCD', 'The body', 'El cuerpo', 'la mano, la cabeza', 'la mano, la cabeza', 'nouns.body'),
  'words:questions': chW('\u2753', 'Question words', 'Palabras para preguntar', 'qué, quién, dónde', 'qué, quién, dónde', 'grammar.questions'),
  'words:farming': chW('\uD83C\uDF3E', 'On the farm', 'En la granja', 'el granero, el heno', 'el granero, el heno', 'nouns.farming'),
  'words:tens': chW('\uD83D\uDCAF', 'Bigger numbers', 'Números grandes', 'treinta, cien, mil', 'treinta, cien, mil', 'nouns.tens', 'nouns.hundreds'),
  'words:days': chW('\uD83D\uDCC5', 'Days of the week', 'Días de la semana', 'el lunes, el martes', 'el lunes, el martes', 'nouns.days'),
  'words:places': chW('\uD83C\uDFD9\uFE0F', 'Places in town', 'Lugares de la ciudad', 'la tienda, el parque', 'la tienda, el parque', 'nouns.places'),
  'words:timeadverbs': chW('\u23F0', 'When?', '¿Cuándo?', 'hoy, siempre, ahora', 'hoy, siempre, ahora', 'grammar.timeadverbs'),
  'words:work': chW('\uD83D\uDC69\u200D\u2695\uFE0F', 'Jobs', 'Los trabajos', 'el camarero, el doctor', 'el camarero, el doctor', 'nouns.work'),
  'words:transit': chW('\uD83D\uDE97', 'Transport', 'El transporte', 'el tren, la calle', 'el tren, la calle', 'nouns.transit'),
  'words:tech': chW('\uD83D\uDD27', 'Machines and tools', 'Máquinas y herramientas', 'el teléfono, el martillo', 'el teléfono, el martillo', 'nouns.tech', 'nouns.tools'),
  'words:months': chW('\uD83D\uDDD3\uFE0F', 'Months and time', 'Los meses y el tiempo', 'enero, la semana', 'enero, la semana', 'nouns.months', 'nouns.time'),
  'words:object': chW('\uD83C\uDFAF', 'Object pronouns', 'Pronombres de objeto', 'me, te, lo, la', 'me, te, lo, la', 'grammar.object'),
  'words:fashion': chW('\uD83D\uDC55', 'Clothes', 'La ropa', 'la camisa, los zapatos', 'la camisa, los zapatos', 'nouns.fashion'),
  'words:mood': chW('\uD83D\uDE0A', 'Feelings', 'Los sentimientos', 'feliz, triste, cansado', 'feliz, triste, cansado', 'adjectives.mood'),
  'words:kitchen': chW('\uD83C\uDF7D\uFE0F', 'The kitchen', 'La cocina', 'el plato, la mesa', 'el plato, la mesa', 'nouns.kitchen'),
  'words:taste': chW('\uD83C\uDF36\uFE0F', 'Taste', 'El sabor', 'dulce, salado, picante', 'dulce, salado, picante', 'adjectives.taste'),
  'words:school': chW('\uD83C\uDF93', 'At school', 'En la escuela', 'el libro, la clase', 'el libro, la clase', 'nouns.school'),
  'words:things': chW('\u2699\uFE0F', 'What it is like', 'Cómo es', 'claro, sencillo, real', 'claro, sencillo, real', 'adjectives.things'),
  'words:reflexive': chW('\uD83D\uDD01', 'Reflexive pronouns', 'Pronombres reflexivos', 'me, te, se, nos', 'me, te, se, nos', 'grammar.reflexive'),
  'words:health': chW('\uD83C\uDFE5', 'Health', 'La salud', 'el dolor, enfermo', 'el dolor, enfermo', 'nouns.health', 'adjectives.health'),
  'words:traits': chW('\uD83E\uDDE0', 'Character', 'El carácter', 'fuerte, amigable', 'fuerte, amigable', 'adjectives.traits'),
  'words:travel': chW('\uD83E\uDDF3', 'Travel', 'Los viajes', 'la maleta, el mapa', 'la maleta, el mapa', 'nouns.travel'),
  'words:placemanner': chW('\uD83E\uDDED', 'Here, there and how', 'Aquí, allí y cómo', 'aquí, cerca, bien, muy', 'aquí, cerca, bien, muy', 'grammar.placemanner'),
  'words:arts': chW('\uD83C\uDFB5', 'Music and art', 'Música y arte', 'la guitarra, el dibujo', 'la guitarra, el dibujo', 'nouns.arts'),
  'words:sports': chW('\u26BD', 'Games and sports', 'Juegos y deportes', 'la pelota, la piscina', 'la pelota, la piscina', 'nouns.games', 'nouns.sports'),
  'words:quantities': chW('\u2696\uFE0F', 'How much?', '¿Cuánto?', 'mucho, nada, algo', 'mucho, nada, algo', 'grammar.quantities'),
  'words:money': chW('\uD83D\uDCB0', 'Money', 'El dinero', 'el precio, barato, caro', 'el precio, barato, caro', 'nouns.money', 'adjectives.value'),
  'words:temperature': chW('\uD83C\uDF21\uFE0F', 'Hot and cold', 'Frío y calor', 'caliente, frío', 'caliente, frío', 'adjectives.temperature'),
  'words:objects': chW('\uD83E\uDDFA', 'Everyday things', 'Objetos', 'la caja, la botella', 'la caja, la botella', 'nouns.objects'),
  'words:compare': chW('\u2194\uFE0F', 'Same or different', 'Igual o distinto', 'mismo, distinto', 'mismo, distinto', 'adjectives.compare'),
  'words:order': chW('\uD83E\uDD47', 'First, second, all', 'Primero, segundo, todo', 'primero, último, varios', 'primero, último, varios', 'adjectives.order', 'adjectives.amount'),
  'words:position': chW('\uD83D\uDD37', 'Shape and position', 'Forma y posición', 'redondo, izquierdo', 'redondo, izquierdo', 'adjectives.shape', 'adjectives.place'),
  'words:ideas': chW('\uD83D\uDCAD', 'Ideas', 'Las ideas', 'la verdad, el miedo', 'la verdad, el miedo', 'nouns.ideas'),
  'words:society': chW('\uD83D\uDC51', 'Society', 'La sociedad', 'el rey, el idioma', 'el rey, el idioma', 'nouns.society'),
  'words:state': chW('\uD83E\uDDF9', 'What state is it in?', '¿En qué estado está?', 'abierto, roto, sentado', 'abierto, roto, sentado', 'adjectives.state'),
  'words:world': chW('\uD83C\uDF0E', 'Geography', 'Geografía', 'el país, la isla', 'el país, la isla', 'nouns.world'),
  'words:origin': chW('\uD83C\uDF0D', 'Nationalities', 'Nacionalidades', 'español, inglés', 'español, inglés', 'adjectives.origin'),
  'words:army': chW('\uD83C\uDFDB\uFE0F', 'Faith and army', 'Fe y ejército', 'la iglesia, la bandera', 'la iglesia, la bandera', 'nouns.faith', 'nouns.army'),
  'words:latin': chW('\uD83D\uDC83', 'Latin America', 'América Latina', 'mexicano, cubano', 'mexicano, cubano', 'adjectives.latin'),
  'words:other': chW('\uD83C\uDF92', 'Odds and ends', 'Cajón de sastre', 'la cosa, el nombre', 'la cosa, el nombre', 'nouns.other'),
};
// Integrated lessons: words, verbs and grammar met so far, together.
const chMix = (emoji, en, es, objEn, objEs) => ({ kind: 'mix', emoji, en, es, obj: { en: objEn, es: objEs }, tenses: [], sel: [] });
const CH_MIX_LESSONS = {
  'mix:1a': chMix('\uD83C\uDFE1', 'My family', 'Mi familia', 'I have a brother', 'Tengo un hermano'),
  'mix:1b': chMix('\uD83E\uDD57', 'Something to eat', 'Algo de comer', 'I want bread and cheese', 'Quiero pan y queso'),
  'mix:2a': chMix('\uD83D\uDECB\uFE0F', 'At my house', 'En mi casa', 'Our house is big', 'Nuestra casa es grande'),
  'mix:2b': chMix('\uD83D\uDC34', 'Animal stories', 'Historias de animales', 'That dog went out', 'Ese perro salió'),
  'mix:3a': chMix('\uD83C\uDFDE\uFE0F', 'Out in nature', 'En la naturaleza', 'We will be in the forest', 'Estaremos en el bosque'),
  'mix:3b': chMix('\uD83D\uDD75\uFE0F', 'Who is that?', '¿Quién es?', 'What does she look like?', '¿Cómo es ella?'),
  'mix:4a': chMix('\uD83C\uDF03', 'In the city', 'En la ciudad', 'I have been in the park today', 'Hoy he estado en el parque'),
  'mix:4b': chMix('\uD83D\uDCBC', 'The working week', 'La semana laboral', 'The doctor arrived on Monday', 'El doctor llegó el lunes'),
  'mix:5a': chMix('\uD83E\uDDE5', 'Getting dressed', 'Vestirse', 'She used to wear a red dress', 'Llevaba un vestido rojo'),
  'mix:5b': chMix('\uD83D\uDC69\u200D\uD83C\uDF73', 'Dinner is ready', 'La cena está lista', 'I was cooking, and he arrived', 'Yo cocinaba y él llegó'),
  'mix:6a': chMix('\uD83E\uDE7A', 'How do you feel?', '¿Cómo te sientes?', 'I would rest', 'Yo descansaría'),
  'mix:6b': chMix('\uD83D\uDDFA\uFE0F', 'On a trip', 'De viaje', 'Bring the suitcase', 'Trae la maleta'),
  'mix:7a': chMix('\uD83E\uDE99', 'Money matters', 'Cosas de dinero', 'Do not spend so much', 'No gastes tanto'),
  'mix:7b': chMix('\uD83D\uDCE6', 'I want you to…', 'Quiero que…', 'I want you to open the box', 'Quiero que abras la caja'),
  'mix:8a': chMix('\uD83D\uDCA1', 'Big ideas', 'Grandes ideas', 'The king had told the truth', 'El rey había dicho la verdad'),
  'mix:8b': chMix('\uD83C\uDF0D', 'Around the world', 'Por el mundo', 'We would have travelled more', 'Habríamos viajado más'),
};
// Shortcuts: one hard lesson that mixes everything the roads beside it teach. The name is the place it runs
// through; what it covers comes from the graph.
const chCut = (en, es) => ({ kind: 'cut', emoji: '\u23E9', en, es, tenses: [], sel: [] });
const CH_CUT_LESSONS = {
  'cut:1a': chCut('Woodcutter\u2019s path', 'Sendero del leñador'), 'cut:1b': chCut('Mountain pass', 'Paso de montaña'),
  'cut:2a': chCut('Stepping stones', 'Paso de piedras'), 'cut:2b': chCut('The black reef', 'El arrecife negro'),
  'cut:3a': chCut('Lava crossing', 'Cruce de lava'), 'cut:3b': chCut('Mammoth trail', 'Senda de los mamuts'),
  'cut:4a': chCut('Cable car', 'Teleférico'), 'cut:4b': chCut('Service tunnel', 'Túnel de servicio'),
  'cut:5a': chCut('Crystal bridge', 'Puente de cristal'), 'cut:5b': chCut('The airlock', 'La esclusa'),
  'cut:6a': chCut('Fairy ring', 'Círculo de hadas'), 'cut:6b': chCut('Hollow trunk', 'Tronco hueco'),
  'cut:7a': chCut('Caravan trail', 'Ruta de caravanas'), 'cut:7b': chCut('Over the dunes', 'Por las dunas'),
  'cut:8a': chCut('The current', 'La corriente'), 'cut:8b': chCut('Shipwreck passage', 'Paso del naufragio'),
};
// =========================================================================
// Sentences. Every pattern here is written and checked by hand; nothing is put together freely.
// =========================================================================
// [level, English, Spanish, slots, options]
//   level   1 and 2 are asked in the integrated lesson, 2 and 3 in the shortcut beside it
//   slots   'N=la casa|el baño; A=grande' every N with every A;  'N,M=el pan,el queso|la fruta,la leche'
//           only these pairs. A value is a word from the word lists, or "Spanish:English".
//   {N}     the word alone;  {Ns} its plural;  {un N} {el N} {mi N} {este N}... with the right form before it
//   {A~N}   an adjective in the form that goes with N ({A~Ns} plural, {A~f} feminine, {A~mp} masculine plural)
//   {el:N}  only the word that goes with N ("el", "la"), as in "la misma casa" or "lo veo"
//   (a|b)   either is right, the first is the one that is taught;  [yo] may be left out;  <ella> may be left
//           out too, but is shown, because the verb alone could be someone else
//   options t: tense, you: 'i' or 'f' (who "you" is), note: what to remember afterwards, late: uses the
//           lesson that stands after the two roads meet, so it is not for the shortcut
//           said: the same question with the words of a statement. That is English too, so it counts, but the
//           usual form is pointed out
// A list instead of a text gives whole other ways to say it.
const CH_SENTENCES = {
  'mix:1a': [
    [1, 'I have a {N}', '[yo] tengo {un N}', 'N=el padre|la madre|el hermano|la hermana|el hijo|la hija'],
    [1, 'She has a {N}', '<ella> tiene {un N}', 'N=el hijo|la hija|el hermano|la hermana|el marido'],
    [1, 'He has a {N}', '<él> tiene {un N}', 'N=el hijo|la hija|el hermano|la hermana|la esposa'],
    [1, 'We have a {N}', '[(nosotros|nosotras)] tenemos {un N}', 'N=el hijo|la hija|la familia'],
    [1, 'They have a {N}', '<(ellos|ellas)> tienen {un N}', 'N=el hijo|la hija'],
    [1, 'You have a {N}', '[tú] tienes {un N}', 'N=el hermano|la hermana|la familia', { you: 'i' }],
    [1, 'I am the {N}', '[yo] soy {el N}', 'N=el padre|la madre|el hermano|la hermana|el hijo|la hija'],
    [1, 'She is the {N}', '<ella> es {el N}', 'N=la madre|la hermana|la hija|la esposa'],
    [1, 'The {N} is {A}', '{el N} es {A~N}', 'N=el padre|la madre|el niño|la niña; A=bueno|rápido|importante'],
    [2, 'The {N} are {A}', '{el N} son {A~N}', 'N=los padres|los hermanos|los hijos; A=bueno|rápido|importante'],
    [2, 'I have a {N} and a {M}', '[yo] tengo {un N} y {un M}', 'N,M=el hermano,la hermana|el hijo,la hija|la hija,el hijo|la hermana,el hermano'],
    [2, 'The {N} sees the {M}', '{el N} ve a {el M}', 'N,M=la madre,el niño|el padre,la hija|la niña,el padre|el niño,la madre', { note: 'personalA' }],
    [2, 'I can see the {N}', '[yo] puedo ver a {el N}', 'N=la niña|el niño|los padres|la familia', { note: 'personalA' }],
    [2, 'Are you the {N} or the {M}?', '¿[tú] eres {el N} o {el M}?', 'N,M=la madre,la hermana|el padre,el hermano|la hija,la esposa', { said: 'You are the {N} or the {M}?', you: 'i' }],
    [2, 'It is {A} but it is {B}', 'es {A} pero es {B}', 'A,B=difícil,importante|fácil,importante|difícil,posible'],
    [2, 'They say <that> it is {A}', '<(ellos|ellas)> dicen que es {A}', 'A=falso|fácil|importante|posible'],
    [3, 'I have a {N} but I do not have a {M}', '[yo] tengo {un N} pero no tengo ({un M}|{M})', 'N,M=el hermano,la hermana|la hija,el hijo|la hermana,el hermano'],
    [3, 'The {N} and the {M} have a {K}', '{el N} y {el M} tienen {un K}', 'N,M,K=el marido,la esposa,la hija|la madre,el padre,el hijo|la esposa,el marido,el hijo'],
    [3, 'We can go because it is {A}', '[(nosotros|nosotras)] podemos ir porque es {A}', 'A=fácil|importante|posible'],
    [3, 'The {N} is {A} but the {M} is {B}', '{el N} es {A~N} pero {el M} es {B~M}', 'N,A,M,B=el niño,rápido,la niña,lento|la madre,bueno,el hijo,malo|el hermano,lento,la hermana,rápido'],
    [3, 'The {N} says <that> the {M} is {A}', '{el N} dice que {el M} es {A~M}', 'N,M,A=la madre,el hijo,bueno|el padre,la hija,importante|la hermana,el marido,malo'],
    [3, 'They have a {N} and we have a {M}', '<(ellos|ellas)> tienen {un N} y <(nosotros|nosotras)> tenemos {un M}', 'N,M=el hijo,la hija|la hija,el hijo'],
  ],
  'mix:1b': [
    [1, 'I want a {N}', '[yo] quiero {un N}', 'N=la manzana|la naranja|la pera|el tomate|el huevo|el pastel|el helado'],
    [1, 'I want [some] {N}', '[yo] quiero {N}', 'N=el queso|el pan|la carne|la leche|la fruta'],
    [1, 'Do you want [some] {N}?', '¿[tú] quieres {N}?', 'N=el queso|el pan|la leche|la fruta|el pastel', { said: 'You want [some] {N}?', you: 'i' }],
    [1, 'I want {Q} {Ns}', '[yo] quiero {Q} {Ns}', 'Q=dos|tres|cuatro|seis; N=la manzana|el huevo|el tomate'],
    [2, 'I want [some] {N} and [some] {M}', '[yo] quiero {N} y {M}', 'N,M=el pan,el queso|la fruta,la leche|la carne,el pan|el queso,la fruta'],
    [2, 'She wants a {N} and a {M}', '<ella> quiere {un N} y {un M}', 'N,M=la manzana,la naranja|el tomate,el huevo|la pera,el helado'],
    [2, 'Good afternoon, I want a {N}, please', 'buenas tardes, [yo] quiero {un N}, por favor', 'N=la pizza|el helado|la manzana'],
    [2, 'Hello, I am the {N}', 'hola, [yo] soy {el N}', 'N=la hermana|el padre|la madre|el hermano'],
    [2, 'I believe <that> it is {A}', '[yo] creo que es {A}', 'A=importante|falso|difícil|posible'],
    [2, 'The {N} (speaks|talks|is speaking|is talking) with the {M}', '{el N} habla con {el M}', 'N,M=la madre,el niño|el padre,la hija|la hermana,la familia'],
    [2, 'He (does not|doesn’t) want {N}', '<él> no quiere {N}', 'N=la carne|la leche|el queso|la fruta'],
    [2, 'Thank you, but I (do not|don’t) want {N}', 'gracias, pero [yo] no quiero {N}', 'N=el pastel|el pan|la carne'],
    [1, 'I am (speaking|talking) with the {N}', '[yo] estoy hablando con {el N}', 'N=la madre|el padre|la familia', { late: true, t: 'progresivo' }],
    [2, 'They are arriving', '<(ellos|ellas)> están llegando', '', { late: true, t: 'progresivo' }],
    [3, 'I (do not|don’t) want {N} but I want [some] {M}', '[yo] no quiero {N} pero quiero {M}', 'N,M=el pastel,la fruta|la leche,el jugo|la carne,el queso'],
    [3, 'The girl wants [some] {N} but the (boy|child) wants [some] {M}', 'la niña quiere {N} pero el niño quiere {M}', 'N,M=la leche,el jugo|la fruta,el pastel|el pan,el queso'],
    [3, 'I know <that> you want a {N}', '[yo] sé que [tú] quieres {un N}', 'N=la manzana|el helado|la pizza', { you: 'i' }],
    [3, 'We want to (speak|talk) with the {N}', '[(nosotros|nosotras)] queremos hablar con {el N}', 'N=la madre|los padres|la familia|el hermano'],
    [3, 'She believes <that> the {N} has {Q} {Ms}', '<ella> cree que {el N} tiene {Q} {Ms}', 'N,Q,M=la familia,tres,la pizza|el niño,cinco,el caramelo|la madre,dos,el pastel'],
    [3, 'We want {Q} {Ns} and {P} {Ms}, please', '[(nosotros|nosotras)] queremos {Q} {Ns} y {P} {Ms}, por favor', 'Q,N,P,M=dos,la manzana,tres,la pera|cuatro,el huevo,dos,el tomate|tres,la naranja,dos,el helado'],
  ],
  'mix:2a': [
    [1, 'Our {N} is {A}', '{nuestro N} es {A~N}', 'N=la casa|el baño|el dormitorio|la sala; A=grande|pequeño|enorme'],
    [1, 'My {N} is {A}', '{mi N} es {A~N}', 'N=la cama|la silla|la mesa|el escritorio; A=grande|pequeño'],
    [1, 'I live in a {A} {N}', '[yo] vivo en {un N} {A~N}', 'N=la casa; A=grande|pequeño|enorme', { note: 'adjAfter' }],
    [1, '(Her|His|Their|Your) {N} is {A}', '{su N} es {A~N}', 'N=la casa|el comedor|el baño; A=pequeño|grande'],
    [2, 'I found the {N} in the {M}', '[yo] encontré {el N} en {el M}', 'N,M=la llave,la sala|la silla,el dormitorio|la escoba,el baño|la lámpara,el comedor', { t: 'preterito' }],
    [2, 'We went to your house', '[(nosotros|nosotras)] fuimos a tu casa', '', { t: 'preterito', you: 'i' }],
    [2, 'He went to the {N}', '<él> fue a {el N}', 'N=el baño|el dormitorio|la sala|el comedor', { t: 'preterito' }],
    [2, 'She saw my {N}', '<ella> vio {mi N}', 'N=la casa|la alfombra|el escritorio|la lámpara', { t: 'preterito' }],
    [2, 'They live in our house', '<(ellos|ellas)> viven en nuestra casa'],
    [2, 'Is your {N} {A}?', ['¿{tu N} es {A~N}?', '¿es {A~N} {tu N}?'], 'N=la casa|el dormitorio|la cama; A=grande|pequeño', { said: 'Your {N} is {A}?', you: 'i' }],
    [2, 'My parents live in a {A} {N}', 'mis padres viven en {un N} {A~N}', 'N=la casa; A=grande|pequeño|enorme', { note: 'adjAfter' }],
    [2, 'I met your {N}', '[yo] conocí a {tu N}', 'N=la hermana|el hermano|los padres|la familia', { t: 'preterito', you: 'i', note: 'personalA' }],
    [3, 'I saw the {N} but I did not see the {M}', '[yo] vi {el N} pero no vi {el M}', 'N,M=la cama,la mesa|la llave,la puerta|la lámpara,la silla', { t: 'preterito' }],
    [3, 'My {N} is {A} but your {N} is {B}', '{mi N} es {A~N} pero {tu N} es {B~N}', 'N,A,B=la casa,pequeño,grande|la cama,corto,largo|la mesa,bajo:low,alto:high', { you: 'i' }],
    [3, 'Our house has a {A} {M}', 'nuestra casa tiene {un M} {A~M}', 'M,A=la sala,grande|la puerta,ancho|la escalera:staircase,estrecho|el baño,enorme', { note: 'adjAfter' }],
    [3, 'I (think|believe) <that> (his|her|their) family lives in a {A} {N}', '[yo] (creo|pienso) que su familia vive en {un N} {A~N}', 'N=la casa; A=grande|pequeño|enorme'],
    [3, 'I (went out|left) but my {N} (came back|returned) to the house', '[yo] salí pero {mi N} volvió a (la casa|casa)', 'N=la hermana|el hermano|la madre|el marido', { t: 'preterito' }],
    [3, 'They went to our house and saw my {N}', '<(ellos|ellas)> fueron a nuestra casa y vieron {mi N}', 'N=el escritorio|la cama|la alfombra', { t: 'preterito' }],
  ],
  'mix:2b': [
    [1, 'This {N} is {A}', '{este N} es {A~N}', 'N=el perro|el gato|el caballo|la vaca|la oveja; A=grande|pequeño|rápido'],
    [1, 'That {N} is {A}', '{ese N} es {A~N}', 'N,A=el oso,enorme|la jirafa,alto|el elefante,grande|el conejo,rápido|el pato,pequeño'],
    [1, 'These {Ns} are {A}', '{este Ns} son {A~Ns}', 'N=el perro|el gato|la vaca|la oveja; A=pequeño|rápido|grande'],
    [1, 'That {N} (went out|left)', '{ese N} salió', 'N=el perro|el gato|el caballo|la cabra', { t: 'preterito' }],
    [2, 'The {N} (entered|came into|went into) the {M}', '{el N} entró (en|a) {el M}', 'N,M=el perro,la casa|el gato,el dormitorio|el pájaro,la sala', { t: 'preterito' }],
    [2, 'We had two {Ns}', '[(nosotros|nosotras)] tuvimos dos {Ns}', 'N=el perro|el gato|el caballo|la vaca', { t: 'preterito' }],
    [2, 'My sister lost (her|his|their) {N}', 'mi hermana perdió <a> {su N}', 'N=el perro|el gato|el pájaro', { t: 'preterito' }],
    [2, 'He saw those {Ns}', '<él> vio [a] {ese Ns}', 'N=el caballo|la vaca|el pájaro|la cabra', { t: 'preterito' }],
    [2, 'I did not see that {N}', '[yo] no vi [a] {ese N}', 'N=el perro|el gato|el oso|la vaca', { t: 'preterito' }],
    [2, 'That {N} over there is {A}', '{aquel N} es {A~N}', 'N,A=el caballo,enorme|la oveja,pequeño|el león,grande|la jirafa,alto'],
    [2, 'They waited for the {N}', '<(ellos|ellas)> esperaron a {el N}', 'N=la hermana|el hermano|los padres', { t: 'preterito', note: 'personalA' }],
    [3, 'This {N} is {A} but that {M} is {B}', '{este N} es {A~N} pero {ese M} es {B~M}', 'N,A,M,B=el perro,pequeño,el caballo,grande|la vaca,lento,la cabra,rápido|el gato,rápido,la oveja,lento'],
    [3, 'The {N} (came into|entered) the house and we (went out|left)', '{el N} entró (en|a) la casa y <(nosotros|nosotras)> salimos', 'N=el perro|el gato|la cabra|el oso', { t: 'preterito' }],
    [3, 'I wanted to see the {Ns} but I (could not|was not able to)', '[yo] quise ver [a] {el Ns} pero no pude', 'N=el león|el tigre|el elefante|la jirafa', { t: 'preterito' }],
    [3, 'The (boy|child) had a {N} and the girl had a {M}', 'el niño tuvo {un N} y la niña tuvo {un M}', 'N,M=el perro,el gato|el conejo,el pato|la cabra,la oveja', { t: 'preterito' }],
    [3, 'We wrote to our parents because we saw a {N}', '[(nosotros|nosotras)] escribimos a nuestros padres porque vimos [a] {un N}', 'N=el oso|el tigre|el león', { t: 'preterito' }],
    [3, 'Those {Ns} did not (enter|come in) because the {M} came', '{ese Ns} no entraron porque ({el M} vino|vino {el M})', 'N,M=el gato,el perro|la oveja,el oso|el pájaro,el gato', { t: 'preterito' }],
  ],
  'mix:3a': [
    [1, 'We will be in the {N}', '[(nosotros|nosotras)] estaremos en {el N}', 'N=el bosque|la montaña:mountains|el valle|la casa', { t: 'futuro' }],
    [1, 'I will go to the {N}', '[yo] iré a {el N}', 'N=el río|el bosque|la montaña:mountains|el valle', { t: 'futuro' }],
    [1, 'The {N} is between the {M} and the {K}', '{el N} está entre {el M} y {el K}', 'N,M,K=la casa,el río,el bosque|el perro,el árbol,la casa|el valle,el río,la montaña'],
    [1, 'The {N} is (under|below|underneath) the {M}', '{el N} está debajo de {el M}', 'N,M=el perro,el árbol|el gato,la mesa|la llave,la cama|la oveja,el arbusto'],
    [1, 'You will see the {N}', '[tú] verás {el N}', 'N=la Luna|el río|el sol|la nieve', { t: 'futuro', you: 'i' }],
    [2, 'They will come with the {N}', '<(ellos|ellas)> vendrán con {el N}', 'N=el perro|la madre|los hijos|la familia', { t: 'futuro' }],
    [2, 'I will not (go out|leave) without my {N}', '[yo] no saldré sin {mi N}', 'N=el perro|la hermana|la familia|el marido', { t: 'futuro' }],
    [2, 'The {N} is {A} and {B}', '{el N} es {A~N} y {B~N}', 'N,A,B=el bosque,hermoso,enorme|la montaña,alto:high,hermoso|el río,largo,ancho|la flor,pequeño,hermoso'],
    [2, 'The {N} is on the {M}', '{el N} está (en|sobre) {el M}', 'N,M=el gato,la silla|el pájaro,la mesa|la nieve,el suelo|la hoja,el suelo'],
    [2, ['After the rain we will go to the {N}', 'We will go to the {N} after the rain'], ['después de la lluvia [(nosotros|nosotras)] iremos a {el N}', '[(nosotros|nosotras)] iremos a {el N} después de la lluvia'], 'N=el río|el bosque|el valle', { t: 'futuro' }],
    [2, 'The {N} is for my {M}', '{el N} es para {mi M}', 'N,M=la flor,la madre|la planta,la hermana|el agua,el perro|la manzana,el hijo'],
    [3, 'We will be able to see the {N} from the {M}', '[(nosotros|nosotras)] podremos ver {el N} desde {el M}', 'N,M=el valle,la montaña|la Luna,el bosque|el río,la casa', { t: 'futuro' }],
    [3, 'If it is possible, we will go to the {N} with the children', 'si es posible, [(nosotros|nosotras)] iremos a {el N} con los (niños|hijos)', 'N=el río|el bosque|la montaña:mountains', { t: 'futuro' }],
    [3, 'The {A} {T} is between the {N} and the {M}', '{el T} {A~T} está entre {el N} y {el M}', 'T,A,N,M=el árbol,alto,la casa,el río|la casa,hermoso,el bosque,el valle|la planta,enorme,la puerta,la ventana', { note: 'adjAfter' }],
    [3, 'She will not come because she will be in the {N} with (her|his|their) {M}', '<ella> no vendrá porque estará en {el N} con {su M}', 'N,M=la montaña:mountains,la familia|el bosque,el perro|la casa,el hijo', { t: 'futuro' }],
    [3, 'I will put the {N} under the {M} before (leaving|going out)', '[yo] pondré {el N} debajo de {el M} antes de salir', 'N,M=la planta,la ventana|la escoba,la escalera|la llave,la alfombra', { t: 'futuro' }],
    [3, 'He will not be able to go to the {N} without his {M}', '<él> no podrá ir a {el N} sin {su M}', 'N,M=el bosque,el perro|la montaña:mountains,el padre|el río,la hermana', { t: 'futuro' }],
  ],
  'mix:3b': [
    [1, 'Who is she?', '¿quién es ella?'],
    [1, 'Who is he?', '¿quién es él?'],
    [1, '(What is she like?|What does she look like?)', '¿cómo es ella?', '', { note: 'comoEs' }],
    [1, 'Where is your {N}?', '¿dónde está {tu N}?', 'N=la hermana|el perro|la casa|la familia', { you: 'i' }],
    [1, 'What do you want?', '¿qué quieres [tú]?', '', { you: 'i' }],
    [1, 'When will you (come back|return)?', '¿cuándo volverás [tú]?', '', { you: 'i', t: 'futuro' }],
    [1, 'How many {Ns} do you have?', '¿{cuánto Ns} tienes [tú]?', 'N=la hermana|la hija|el perro|el gato', { you: 'i' }],
    [1, 'How many {N} do you have?', '¿{cuánto N} tienes [tú]?', 'N=los hermanos|los hijos', { you: 'i' }],
    [1, 'Who won?', '¿quién ganó?', '', { t: 'preterito' }],
    [2, 'What do you have in your hand?', '¿qué tienes en (la|tu) mano?', '', { you: 'i', note: 'bodyThe' }],
    [2, 'She has {A} {Ns}', '<ella> tiene [{el:Ns}] {Ns} {A~Ns}', 'N=el ojo|la mano|la oreja; A=grande|pequeño', { note: 'adjAfter' }],
    [2, 'Why did you (go out|leave)?', '¿por qué saliste [tú]?', '', { you: 'i', t: 'preterito' }],
    [2, 'Which is your {N}?', '¿cuál es {tu N}?', 'N=la casa|el perro|la llave|el dormitorio', { you: 'i' }],
    [2, 'He opened (his|the) eyes', '<él> abrió los ojos', '', { t: 'preterito', note: 'bodyThe' }],
    [2, 'What did you read?', '¿qué leíste [tú]?', '', { you: 'i', t: 'preterito' }],
    [2, 'The {N} fell from the {M}', '{el N} (cayó|se cayó) de {el M}', 'N,M=el niño,la cama|el gato,el árbol|la hoja,el árbol', { t: 'preterito' }],
    [2, '(Her|His|Their|Your) {Ns} are {A}', '{su Ns} son {A~Ns}', 'N=la mano|el ojo|la oreja; A=pequeño|grande'],
    [3, 'Who is the {A} {N} with the {B} {Ms}?', '¿quién es {el N} {A~N} con {el Ms} {B~Ms}?', 'N,A,M,B=el niño,alto,la mano,grande|la niña,rubio,el ojo,grande|la niña,delgado,la mano,pequeño', { note: 'adjAfter' }],
    [3, '(Why don’t you|Why do you not) want to read with your {N}?', '¿por qué no quieres [tú] leer con {tu N}?', 'N=la madre|el hijo|la hermana|el padre', { you: 'i' }],
    [3, 'I (do not|don’t) know where my {N} is', '[yo] no sé dónde está {mi N}', 'N=la llave|el perro|la hermana|el gato'],
    [3, 'She (does not|doesn’t) remember who opened the {N}', '<ella> no recuerda quién abrió {el N}', 'N=la puerta|la ventana|el armario', { t: 'preterito' }],
    [3, 'What will you do if the {N} (does not|doesn’t) come?', '¿qué harás [tú] si {el N} no viene?', 'N=la familia|el hermano|la madre', { you: 'i', t: 'futuro' }],
    [3, 'I know <that> you won but I (do not|don’t) know how', '[yo] sé que [tú] ganaste pero no sé cómo', '', { you: 'i', t: 'preterito' }],
    [3, 'How many children do you have and where do they live?', '¿cuántos hijos tienes [tú] y dónde viven [(ellos|ellas)]?', '', { you: 'i' }],
  ],
  'mix:4a': [
    [1, 'I have been (in|at|to) the {N}', '[yo] he estado en {el N}', 'N=el parque|la ciudad|el hospital|la biblioteca|el cine', { t: 'perfecto' }],
    [1, 'She has (gone out|left)', '<ella> ha salido', '', { t: 'perfecto' }],
    [1, 'We have paid', '[(nosotros|nosotras)] hemos pagado', '', { t: 'perfecto' }],
    [1, 'Where is the {N}?', '¿dónde está {el N}?', 'N=la farmacia|la biblioteca|el supermercado|el hospital|el restaurante'],
    [1, 'I always go to the {N}', ['[yo] siempre voy a {el N}', '[yo] voy siempre a {el N}'], 'N=el parque|la biblioteca|el cine'],
    [2, ['Today I have been (at|in|to) the {N}', 'I have been (at|in|to) the {N} today'], ['hoy [yo] he estado en {el N}', '[yo] he estado hoy en {el N}', '[yo] he estado en {el N} hoy'], 'N=el parque|la escuela|el hospital|la tienda', { t: 'perfecto' }],
    [2, 'They have seen the {N} and the {M}', '<(ellos|ellas)> han visto {el N} y {el M}', 'N,M=el castillo,la iglesia|el puente,el parque|la universidad,la biblioteca', { t: 'perfecto' }],
    [2, 'I have never run in the {N}', ['[yo] nunca he corrido en {el N}', '[yo] no he corrido nunca en {el N}'], 'N=el parque|la ciudad', { t: 'perfecto', note: 'doubleNeg' }],
    [2, ['Yesterday we went to the {N}', 'We went to the {N} yesterday'], ['ayer [(nosotros|nosotras)] fuimos a {el N}', '[(nosotros|nosotras)] fuimos ayer a {el N}', '[(nosotros|nosotras)] fuimos a {el N} ayer'], 'N=la ciudad|el cine|el castillo', { t: 'preterito' }],
    [2, 'We have not opened the {N}', '[(nosotros|nosotras)] no hemos abierto {el N}', 'N=la tienda|la puerta|el restaurante|la ventana', { t: 'perfecto' }],
    [2, 'Have you seen my {N}?', '¿[tú] has visto [a] {mi N}?', 'N=la llave|el perro|la escoba', { said: 'You have seen my {N}?', t: 'perfecto', you: 'i' }],
    [2, ['Now I am (at|in) the {N}', 'I am (at|in) the {N} now'], ['ahora [yo] estoy en {el N}', '[yo] estoy ahora en {el N}', '[yo] estoy en {el N} ahora'], 'N=la tienda|la escuela|la iglesia'],
    [3, 'He has already paid but he has not (gone out|left) yet', '<él> ya ha pagado pero [él] (todavía no ha salido|no ha salido todavía)', '', { t: 'perfecto' }],
    [3, 'I have helped my {N} in the {M}', '[yo] he ayudado a {mi N} en {el M}', 'N,M=el padre,la tienda|la madre,el restaurante|la hermana,la biblioteca', { t: 'perfecto', note: 'personalA' }],
    [3, 'Sometimes we go to the {N} and sometimes to the {M}', 'a veces [(nosotros|nosotras)] vamos a {el N} y a veces a {el M}', 'N,M=el cine,el parque|la biblioteca,la universidad|la iglesia,el castillo'],
    [3, 'We have said <that> the {N} is between the {M} and the {K}', '[(nosotros|nosotras)] hemos dicho que {el N} está entre {el M} y {el K}', 'N,M,K=la farmacia,el hospital,el parque|la escuela,la iglesia,el cine|la tienda,el puente,la fábrica', { t: 'perfecto' }],
    [3, ['Today she has not studied because she has been (at|in) the {N}', 'She has not studied today because she has been (at|in) the {N}'], ['hoy <ella> no ha estudiado porque ha estado en {el N}', '<ella> no ha estudiado hoy porque ha estado en {el N}'], 'N=el hospital|el cine|el supermercado', { t: 'perfecto' }],
    [3, ['What have you done today (at|in) the {N}?', 'What have you done (at|in) the {N} today?'], ['¿qué has hecho [tú] hoy en {el N}?', '¿qué has hecho [tú] en {el N} hoy?'], 'N=la escuela|el parque|la biblioteca', { t: 'perfecto', you: 'i' }],
  ],
  'mix:4b': [
    [1, 'The {N} arrived on {D}', ['{el N} llegó {el D}', '{el D} llegó {el N}', '{el D} {el N} llegó'], 'N=el doctor|el camarero|el granjero|el carpintero; D=el lunes|el martes|el viernes', { t: 'preterito', note: 'onDay' }],
    [1, 'I go by {N}', '[yo] voy en {N}', 'N=el tren|el autobús|el coche|el barco|la bicicleta'],
    [1, 'I like the {N}', 'me gusta {el N}', 'N=el tren|el coche|la ciudad|el parque', { note: 'gustar' }],
    [1, 'I like {Ns}', 'me gustan {el Ns}', 'N=el barco|el caballo|el avión|el tren', { note: 'gustar' }],
    [2, 'The {N} has worked since {D}', '{el N} ha trabajado desde {el D}', 'N=el panadero|el enfermero|el pescador; D=el lunes|el miércoles|el jueves', { t: 'perfecto' }],
    [2, 'My {N} is a {M}', '{mi N} es {M}', 'N,M=el hermano,el carpintero|el padre,el doctor|el marido,el panadero|el hijo,el camarero', { note: 'job' }],
    [2, ['On {D} I will go to the city by {N}', 'I will go to the city by {N} on {D}'], ['{el D} [yo] iré a la ciudad en {N}', '[yo] iré a la ciudad en {N} {el D}', '[yo] iré {el D} a la ciudad en {N}'], 'D=el sábado|el domingo; N=el tren|el autobús|la bicicleta', { t: 'futuro', note: 'onDay' }],
    [2, 'They have decided to work on {D}', '<(ellos|ellas)> han decidido trabajar {el D}', 'D=el sábado|el domingo|el lunes', { t: 'perfecto', note: 'onDay' }],
    [2, 'I forgot the {N} (on|in) the {M}', '[yo] olvidé {el N} en {el M}', 'N,M=la llave,el autobús|la comida,el tren|la lámpara,el barco', { t: 'preterito' }],
    [2, 'Do you like this {N}?', '¿te gusta {este N}?', 'N=el coche|la ciudad|el barco|la bicicleta', { said: 'You like this {N}?', you: 'i', note: 'gustar' }],
    [3, 'On {D} the {N} worked but on {E} he did not work', '{el D} {el N} trabajó pero {el E} [él] no trabajó', 'D,N,E=el lunes,el camarero,el martes|el viernes,el panadero,el domingo|el jueves,el granjero,el sábado', { t: 'preterito', note: 'onDay' }],
    [3, 'I have tried to use that {N} but I (could not|was not able to)', '[yo] he intentado usar {ese N} pero no pude', 'N=la bicicleta|el coche|el barco', { t: 'perfecto' }],
    [3, 'My brother has gone to the city by {N} with (his|her|their) {M}', 'mi hermano ha ido a la ciudad en {N} con {su M}', 'N,M=el coche,la familia|el tren,el hijo|el autobús,la esposa', { t: 'perfecto' }],
    [3, 'I always forget where the {N} is', '[yo] siempre olvido dónde está {el N}', 'N=el coche|la bicicleta|la gasolinera|el estacionamiento:car park'],
    [3, 'The {N} says <that> the {M} (does not|doesn’t) open on {D}', '{el N} dice que {el M} no abre {el D}', 'N,M,D=el camarero,el restaurante,el lunes|el panadero,la panadería,el domingo|el doctor,la farmacia,el sábado', { note: 'onDay' }],
  ],
  'mix:5a': [
    [1, 'She (used to wear|was wearing|wore) a {A} {N}', '<ella> llevaba {un N} {A~N}', 'N,A=el vestido,largo|la falda,corto|el sombrero,enorme|la camisa,hermoso', { t: 'imperfecto', note: 'adjAfter' }],
    [1, 'I (am wearing|wear) a {N}', '[yo] llevo {un N}', 'N=el sombrero|la chaqueta|el uniforme|la corbata'],
    [1, 'He was {A}', '<él> estaba {A}', 'A=cansado|contento|triste|solo', { t: 'imperfecto', note: 'estarNow' }],
    [1, 'She was {A}', '<ella> estaba {A~f}', 'A=cansado|contento|triste|orgulloso', { t: 'imperfecto', note: 'estarNow' }],
    [2, 'Where is the {N}? I (do not see it|cannot see it)', '¿dónde está {el N}? [Yo] (No|no) {lo:N} veo', 'N=el sombrero|la camisa|la bufanda|el vestido', { note: 'itThem' }],
    [2, 'Where are the {N}? I (do not see them|cannot see them)', '¿dónde están {el N}? [Yo] (No|no) {lo:N} veo', 'N=los guantes|los zapatos|los anteojos', { note: 'itThem' }],
    [2, 'The children were {A}', 'los (niños|hijos) estaban {A~mp}', 'A=cansado|contento|triste', { t: 'imperfecto', note: 'estarNow' }],
    [2, 'The {Ns} were in the wardrobe', '{el Ns} estaban en el (armario|ropero)', 'N=el zapato|la bota|la camisa|el calcetín', { t: 'imperfecto' }],
    [2, 'She showed me (her|his|their) {N}', '<ella> me (mostró|enseñó) {su N}', 'N=el vestido|la chaqueta|los zapatos', { t: 'preterito' }],
    [2, 'I prefer these {N}', '[yo] prefiero {este N}', 'N=los zapatos|los guantes|los anteojos'],
    [2, 'He gave me a {N}', '<él> me dio {un N}', 'N=la chaqueta|el sombrero|la camiseta|la bufanda', { t: 'preterito' }],
    [3, 'When I was a child, I (used to live|lived) in {W}', 'cuando [yo] era (niño|niña), [yo] vivía en {W}', 'W=la ciudad:the city|la montaña:the mountains|una casa enorme:a huge house', { t: 'imperfecto' }],
    [3, 'When we lived in the city, we (used to wear|wore) a uniform', 'cuando [(nosotros|nosotras)] vivíamos en la ciudad, [(nosotros|nosotras)] llevábamos (un uniforme|uniforme)', '', { t: 'imperfecto' }],
    [3, 'She was {A} because she had a {B} {N}', '<ella> estaba {A~f} porque [ella] tenía {un N} {B~N}', 'A,N,B=contento,el vestido,hermoso|triste,la falda,feo|orgulloso,el sombrero,enorme', { t: 'imperfecto', note: 'adjAfter' }],
    [3, 'My father (used to teach|taught) in that school and I (used to help|helped) him', 'mi padre enseñaba en esa escuela y [yo] (lo|le) ayudaba', '', { t: 'imperfecto' }],
    [3, 'My mother (used to work|worked) in that {N} and I (used to help|helped) her', 'mi madre trabajaba en {ese N} y [yo] (la|le) ayudaba', 'N=la tienda|el restaurante|el hospital', { t: 'imperfecto' }],
    [3, 'They were eating when I opened the {N}', '<(ellos|ellas)> (comían|estaban comiendo) cuando [yo] abrí {el N}', 'N=la puerta|la ventana|el armario', { t: 'imperfecto' }],
  ],
  'mix:5b': [
    [1, 'This {N} is {A}', '{este N} (está|es) {A~N}', 'N,A=el pastel,dulce|la fruta,maduro|el queso,salado|la manzana,ácido|la comida,picante'],
    [1, 'We (used to buy|were buying|bought) {N} in that {M}', '[(nosotros|nosotras)] comprábamos {N} en {ese M}', 'N,M=el pan,la panadería|la carne,el supermercado|la fruta,la tienda', { t: 'imperfecto' }],
    [1, 'The {N} is on the table', '{el N} está (en|sobre) la mesa', 'N=el plato|la taza|el cuchillo|el vaso|el tenedor'],
    [1, 'I was preparing the food', '[yo] (preparaba|estaba preparando) la comida', '', { t: 'imperfecto' }],
    [1, 'My {N} (used to sing|was singing|sang) in the kitchen', '{mi N} cantaba en la cocina', 'N=la madre|el padre|la hermana|el hermano', { t: 'imperfecto' }],
    [2, 'I was preparing the food and he arrived', '<yo> (preparaba|estaba preparando) la comida y él llegó', '', { t: 'imperfecto' }],
    [2, 'She cleaned the {N} and I cleaned the {M}', '<ella> limpió {el N} y yo limpié {el M}', 'N,M=el plato,el vaso|la mesa,el suelo:floor|el tenedor,el cuchillo', { t: 'preterito' }],
    [2, 'Do you prefer {A} or {B} food?', '¿[tú] prefieres (la comida|comida) {A~f} o {B~f}?', 'A,B=dulce,salado|picante,dulce', { said: 'You prefer {A} or {B} food?', you: 'i', note: 'adjAfter' }],
    [2, 'I visited my {N} and we danced', '[yo] visité a {mi N} y [(nosotros|nosotras)] bailamos', 'N=la hermana|los padres|la familia', { t: 'preterito', note: 'personalA' }],
    [2, 'They bought {Q} {Ns} and a {M}', '<(ellos|ellas)> compraron {Q} {Ns} y {un M}', 'Q,N,M=dos,la taza,el plato|seis,el huevo,el pastel|tres,el vaso,la bandeja', { t: 'preterito' }],
    [3, 'While my father was preparing the {N}, we were cleaning the {M}', 'mientras mi padre (preparaba|estaba preparando) {el N}, [(nosotros|nosotras)] (limpiábamos|estábamos limpiando) {el M}', 'N,M=la comida,la cocina|la carne,la mesa|el pastel,el comedor', { t: 'imperfecto' }],
    [3, 'The {N} was {A} but I ate it', '{el N} estaba {A~N} pero [yo] ({lo:N}|me {lo:N}) comí', 'N,A=la carne,salado|la fruta,ácido|la comida,picante', { t: 'imperfecto', note: 'itThem' }],
    [3, 'When I was small, my mother (used to buy|bought) me {N}', 'cuando [yo] era (pequeño|pequeña), mi madre me compraba {N}', 'N=el helado|la fruta|el pastel', { t: 'imperfecto' }],
    [3, 'They travelled by {N} and visited {Q} {Ms}', '<(ellos|ellas)> viajaron en {N} y visitaron {Q} {Ms}', 'N,Q,M=el tren,tres,la ciudad|el coche,dos,el castillo|el autobús,cuatro,el parque', { t: 'preterito' }],
    [3, 'I did not answer because I was eating', '[yo] no respondí porque (estaba comiendo|comía)', '', { t: 'imperfecto' }],
  ],
  'mix:6a': [
    [1, 'I would {W}', '[yo] {W}', 'W=descansaría:rest|dormiría:sleep|cocinaría:cook|nadaría:swim', { t: 'condicional' }],
    [1, 'I would like to {W}', '(me gustaría|quisiera) {W}', 'W=descansar:rest|dormir:sleep|nadar:swim|cocinar:cook|viajar:travel', { t: 'condicional', note: 'gustaria' }],
    [1, 'She is {A}', '<ella> está {A~f}', 'A=enfermo|débil|cansado|despierto', { note: 'estarNow' }],
    [1, 'My {N} is {A}', '{mi N} es {A~N}', 'N=la hermana|el hermano|la madre; A=fuerte|elegante|amigable'],
    [2, 'I would help you but I am {A}', '[yo] te ayudaría pero estoy ({A}|{A~f})', 'A=enfermo|cansado', { t: 'condicional', you: 'i' }],
    [2, 'He would not drive because he is {A}', '<él> no conduciría porque está {A}', 'A=cansado|enfermo|borracho', { t: 'condicional', note: 'estarNow' }],
    [2, 'We would call the {N}', '[(nosotros|nosotras)] llamaríamos a {el N}', 'N=el doctor|el hospital|la ambulancia', { t: 'condicional' }],
    [2, 'How do you feel?', '¿cómo te sientes [tú]?', '', { you: 'i', note: 'feel' }],
    [2, 'I feel {A}', '[yo] me siento ({A}|{A~f})', 'A=débil|fuerte|enfermo|cansado', { note: 'feel' }],
    [2, 'The {N} would come to the house', '{el N} vendría a (la casa|casa)', 'N=el doctor|el enfermero|la familia', { t: 'condicional' }],
    [3, 'I would sleep but my {N} is awake', '[yo] dormiría pero {mi N} está {A~N}', 'N,A=el hijo,despierto|la hija,despierto|el perro,despierto', { t: 'condicional' }],
    [3, 'She said <that> she would not drive because she was {A}', '<ella> dijo que [ella] no conduciría porque estaba {A~f}', 'A=cansado|enfermo|débil', { t: 'condicional' }],
    [3, 'The {N} says <that> the {M} (would be able to|could) swim', '{el N} dice que {el M} podría nadar', 'N,M=el doctor,la niña|el enfermero,el niño|la madre,el hermano', { t: 'condicional' }],
    [3, 'I feel {A} but I would not go to the hospital', '[yo] me siento ({A}|{A~f}) pero no iría a el hospital', 'A=débil|enfermo|cansado', { t: 'condicional', note: 'feel' }],
    [3, 'They would share the food with that {A} family', '<(ellos|ellas)> compartirían la comida con esa familia {A~f}', 'A=amigable|elegante|feliz', { t: 'condicional', note: 'adjAfter' }],
    [3, 'Would you swim in that {A} river?', '¿[tú] nadarías en ese río {A}?', 'A=peligroso|enorme|ancho', { said: 'You would swim in that {A} river?', t: 'condicional', you: 'i', note: 'adjAfter' }],
  ],
  'mix:6b': [
    [1, 'Bring the {N}!', '¡trae {el N}!', 'N=la maleta|el pasaporte|el mapa|la bolsa', { you: 'i', t: 'imperativo_aff' }],
    [1, 'Come here!', '¡ven aquí!', '', { you: 'i', t: 'imperativo_aff' }],
    [1, '(Look at|Watch) the {N}!', '¡mira {el N}!', 'N=el mapa|el río|la montaña|el hotel', { you: 'i', t: 'imperativo_aff' }],
    [1, 'The {N} is {W}', '{el N} está {W}', 'N=el hotel|el campamento|el río; W=cerca:near|lejos:far'],
    [1, 'Open the {N}!', '¡abre {el N}!', 'N=la maleta|la puerta|la ventana|la bolsa', { you: 'i', t: 'imperativo_aff' }],
    [1, 'He speaks very {W}', '<él> habla muy {W}', 'W=bien:well|mal:badly|despacio:slowly|rápido:quickly'],
    [2, 'Put the {N} in the {M}!', '¡pon {el N} en {el M}!', 'N,M=el mapa,la bolsa|el pasaporte,la maleta|la ropa:clothes,el armario|la maleta,el coche', { you: 'i', t: 'imperativo_aff' }],
    [2, 'Wait here, please!', '¡espera [tú] aquí, por favor!', '', { you: 'i', t: 'imperativo_aff' }],
    [2, 'Wait here, please!', '¡espere [usted] aquí, por favor!', '', { you: 'f', t: 'imperativo_aff' }],
    [2, 'The {N} is very {A}', '{el N} es muy {A~N}', 'N,A=la maleta,grande|el hotel,elegante|el campamento,pequeño|el mapa,grande'],
    [2, ['I also want to go there', 'I want to go there too'], ['[yo] también quiero ir allí', '[yo] quiero ir allí también'], ''],
    [2, 'Go to the {N} and wait outside!', '¡ve a {el N} y espera afuera!', 'N=el hotel|la tienda|el coche', { you: 'i', t: 'imperativo_aff' }],
    [2, 'Come with us to the {N}!', '¡ven con (nosotros|nosotras) a {el N}!', 'N=el hotel|el castillo|la ciudad', { you: 'i', t: 'imperativo_aff' }],
    [3, 'Take out your {N} and put the {M} here!', '¡saca {tu N} y pon {el M} aquí!', 'N,M=el pasaporte,la maleta|el mapa,la bolsa', { you: 'i', t: 'imperativo_aff' }],
    [3, '(Go out|Leave) quickly because the {N} is already here!', '¡sal rápido porque {el N} ya está aquí!', 'N=el tren|el autobús|el barco', { you: 'i', t: 'imperativo_aff' }],
    [3, 'They had breakfast (at|in) the {N} and had dinner very far from here', '<(ellos|ellas)> desayunaron en {el N} y cenaron muy lejos de aquí', 'N=el hotel|el campamento', { t: 'preterito' }],
    [3, 'Speak slowly, please, because I (do not|don’t) understand well!', '¡habla despacio, por favor, porque [yo] no entiendo bien!', '', { you: 'i', t: 'imperativo_aff' }],
  ],
  'mix:7a': [
    [1, '(Don’t|Do not) move the {N}!', '¡no muevas {el N}!', 'N=la mesa|la silla|el coche|la cama', { you: 'i', t: 'imperativo_neg' }],
    [1, '(Don’t|Do not) speak!', '¡no hables [tú]!', '', { you: 'i', t: 'imperativo_neg' }],
    [1, '(Don’t|Do not) open the {N}!', '¡no abras {el N}!', 'N=la puerta|la ventana|la maleta', { you: 'i', t: 'imperativo_neg' }],
    [1, 'I have {W} money', '[yo] tengo {W} dinero', 'W=poco:little|mucho:a lot of|bastante:enough|más:more|menos:less'],
    [1, 'The {N} is {A}', '{el N} está {A~N}', 'N,A=la comida,frío|el agua,caliente|la carne,congelado|el pan,caliente', { note: 'estarNow' }],
    [1, 'This {N} is {A}', '{este N} es {A~N}', 'N=el coche|la tienda|el restaurante|la camisa; A=caro|barato'],
    [2, '(Don’t|Do not) pay more!', '¡no pagues [tú] más!', '', { you: 'i', t: 'imperativo_neg' }],
    [2, '(Don’t|Do not) buy that {N}, it is very {A}!', '¡no compres {ese N}, es muy {A~N}!', 'N,A=el coche,caro|la camisa,feo|la chaqueta,caro|el sombrero,feo', { you: 'i', t: 'imperativo_neg' }],
    [2, 'We (do not|don’t) have enough money', '[(nosotros|nosotras)] no tenemos bastante dinero'],
    [2, 'Someone has found my {N}', 'alguien ha encontrado {mi N}', 'N=el monedero|el dinero|el recibo|la moneda', { t: 'perfecto' }],
    [2, '(Nobody|No one) knows the price', 'nadie sabe el precio'],
    [2, 'I (do not|don’t) want anything', '[yo] no quiero nada', '', { note: 'doubleNeg' }],
    [2, 'Everything is {A} in this {N}', 'todo (es|está) {A} en {este N}', 'A,N=caro,la ciudad|barato,la tienda|caro,el restaurante'],
    [2, 'This {N} is more expensive', '{este N} es más {A~N}', 'N,A=el coche,caro|la chaqueta,caro|el hotel,caro'],
    [3, '(Don’t|Do not) go to that {N} because everything is {A}!', '¡no vayas a {ese N} porque todo es {A}!', 'N,A=la tienda,caro|el restaurante,malo|el supermercado,caro', { you: 'i', t: 'imperativo_neg' }],
    [3, '(Don’t|Do not) give (him|her) more money!', '¡no le des más dinero!', '', { you: 'i', t: 'imperativo_neg' }],
    [3, 'The price has gone up and I have less money', 'el precio ha subido y [yo] tengo menos dinero', '', { t: 'perfecto' }],
    [3, 'I paid a lot of money for some {N}', '[yo] pagué mucho dinero por {un N}', 'N=los zapatos|los guantes|los anteojos', { t: 'preterito' }],
    [3, 'Someone has paid but (nobody|no one) has the receipt', 'alguien ha pagado pero nadie tiene el recibo', '', { t: 'perfecto' }],
  ],
  'mix:7b': [
    [1, 'I want you to open the {N}', '[yo] quiero que [tú] abras {el N}', 'N=la caja|la botella|el paquete|la bolsa', { you: 'i', t: 'subjuntivo', note: 'quieroQue' }],
    [1, 'I want you to come', '[yo] quiero que [tú] vengas', '', { you: 'i', t: 'subjuntivo', note: 'quieroQue' }],
    [1, 'She wants me to {W}', '<ella> quiere que [yo] {W}', 'W=lea:read|estudie:study|descanse:rest|cocine:cook|conduzca:drive', { t: 'subjuntivo', note: 'quieroQue' }],
    [1, 'It is the same {N}', 'es {el:N} {A~N} {N}', 'N,A=la caja,mismo|el globo,mismo|la llave,mismo|la botella,mismo'],
    [2, 'My {N} wants us to eat with them', '{mi N} quiere que [(nosotros|nosotras)] comamos con (ellos|ellas)', 'N=la madre|la hermana|el padre', { t: 'subjuntivo', note: 'quieroQue' }],
    [2, 'I hope <that> you are well', '[yo] espero que [tú] estés bien', '', { you: 'i', t: 'subjuntivo' }],
    [2, 'We want the {N} to bring the {M}', '[(nosotros|nosotras)] queremos que {el N} traiga {el M}', 'N,M=el camarero,la botella|el niño,la vela|la niña,el papel', { t: 'subjuntivo', note: 'quieroQue' }],
    [2, 'I (do not|don’t) want you to break the {N}', '[yo] no quiero que [tú] rompas {el N}', 'N=el vaso|la botella|la vela|el globo', { you: 'i', t: 'subjuntivo', note: 'quieroQue' }],
    [2, 'These two {Ns} are {A}', '{este:Ns} dos {Ns} son {A~Ns}', 'N=la caja|la toalla|la botella|la llave; A=igual:the same|distinto|parecido'],
    [2, '(It is important that you|It is important for you to) {W}', 'es importante que [tú] {W}', 'W=estudies:study|descanses:rest|escuches:listen|comas:eat', { you: 'i', t: 'subjuntivo' }],
    [3, 'I want you to put the {N} in the {M}', '[yo] quiero que [tú] pongas {el N} en {el M}', 'N,M=la toalla,el baño|el papel,la caja|la botella,la bolsa', { you: 'i', t: 'subjuntivo', note: 'quieroQue' }],
    [3, 'My parents want us to go to the same {N}', 'mis padres quieren que [(nosotros|nosotras)] vayamos a {el:N} {A~N} {N}', 'N,A=la escuela,mismo|la universidad,mismo|el restaurante,mismo', { t: 'subjuntivo', note: 'quieroQue' }],
    [3, 'He (does not|doesn’t) want me to know the price', '<él> no quiere que [yo] sepa el precio', '', { t: 'subjuntivo', note: 'quieroQue' }],
    [3, 'It is possible that the {N} is in the other {M}', 'es posible que {el N} esté en {el:M} {otro:M} {M}', 'N,M=la llave,la caja|el paraguas,la bolsa|la aguja,la cesta', { t: 'subjuntivo' }],
    [3, 'She wants (her|his|their) children to (grow up|grow) in a {A} {N}', '<ella> quiere que sus hijos crezcan en {un N} {A~N}', 'N,A=la casa,grande|la ciudad,pequeño|la casa,hermoso', { t: 'subjuntivo', note: 'quieroQue' }],
  ],
  'mix:8a': [
    [1, 'The {N} had (told|said) the truth', '{el N} había dicho la verdad', 'N=el rey|la reina|el príncipe|el gobierno', { t: 'pluscuamperfecto' }],
    [1, 'I had closed the {N}', '[yo] había cerrado {el N}', 'N=la puerta|la ventana|la tienda', { t: 'pluscuamperfecto' }],
    [1, 'The {N} was {A}', '{el N} estaba {A~N}', 'N,A=la puerta,abierto|la ventana,roto|la caja,vacío|la tienda,cerrado|el vaso,lleno', { t: 'imperfecto', note: 'estarNow' }],
    [1, 'It was a mistake', 'fue un error', '', { t: 'preterito' }],
    [2, 'We will have finished on {D}', '[(nosotros|nosotras)] habremos terminado {el D}', 'D=el viernes|el lunes', { t: 'futuro_perfecto', note: 'onDay' }],
    [2, 'They had spent the money', '<(ellos|ellas)> habían gastado el dinero', '', { t: 'pluscuamperfecto' }],
    [2, 'The king had sent the {N}', 'el rey había enviado {el N}', 'N=la caja|el paquete|el dinero', { t: 'pluscuamperfecto' }],
    [2, 'I was afraid of the {N}', '[yo] tenía miedo (de|a) {el N}', 'N=el oso|el tigre|el fuego', { t: 'imperfecto', note: 'miedo' }],
    [2, 'The queen had never loved the king', ['la reina nunca había amado a el rey', 'la reina no había amado nunca a el rey'], '', { t: 'pluscuamperfecto', note: 'personalA' }],
    [2, 'The prince will have learned the language', 'el príncipe habrá aprendido el idioma', '', { t: 'futuro_perfecto' }],
    [3, 'When I arrived, the {N} was {A} and they had (gone out|left)', 'cuando [yo] llegué, {el N} estaba {A~N} y <(ellos|ellas)> habían salido', 'N,A=la puerta,abierto|la casa,vacío|la ventana,roto', { t: 'pluscuamperfecto' }],
    [3, 'The government had said <that> it was a mistake', 'el gobierno había dicho que era un error', '', { t: 'pluscuamperfecto' }],
    [3, 'The prince will have learned the language of our kingdom', 'el príncipe habrá aprendido el idioma de nuestro reino', '', { t: 'futuro_perfecto' }],
    [3, 'The police found the {N} because someone had (told|said) the truth', 'la policía encontró {el N} porque alguien había dicho la verdad', 'N=el dinero|la caja|el coche', { t: 'pluscuamperfecto' }],
    [3, 'We will have spent more money than the {N}', '[(nosotros|nosotras)] habremos gastado más dinero que {el N}', 'N=el rey|la reina|el gobierno', { t: 'futuro_perfecto' }],
  ],
  'mix:8b': [
    [1, 'I would have {W}', '[yo] habría {W}', 'W=viajado:travelled|venido:come|dormido:slept|pagado:paid', { t: 'condicional_compuesto' }],
    [1, 'My {N} is {A}', '{mi N} es {A~N}', 'N=la esposa|el marido|la madre|el padre; A=español|inglés|italiano|alemán|francés', { note: 'smallLetter' }],
    [1, 'The island is {A}', 'la isla es {A~f}', 'A=pequeño|hermoso|enorme'],
    [2, 'We would have travelled more', '[(nosotros|nosotras)] habríamos viajado más', '', { t: 'condicional_compuesto' }],
    [2, 'They would have sold the {N}', '<(ellos|ellas)> habrían vendido {el N}', 'N=la casa|el coche|el barco|la isla', { t: 'condicional_compuesto' }],
    [2, 'I have visited {Q} {Ns}', '[yo] he visitado {Q} {Ns}', 'Q=dos|cinco|diez|veinte; N=el país|la isla', { t: 'perfecto' }],
    [2, 'The {N} of this {M} is {A}', '{el N} de {este M} es {A~N}', 'N,M,A=el rey,el país,español|la comida,la ciudad,italiano|la reina,la isla,inglés', { note: 'smallLetter' }],
    [2, 'It is the {W} in the world', 'es {W} de el mundo', 'W=la ciudad más grande:biggest city|el río más largo:longest river|la montaña más alta:highest mountain', { note: 'most' }],
    [2, 'We would have had lunch in the {A} restaurant', '[(nosotros|nosotras)] habríamos almorzado en el restaurante {A}', 'A=italiano|chino|japonés|francés', { t: 'condicional_compuesto', note: 'adjAfter' }],
    [3, 'She would have liked to live on an island', '[a ella] le habría gustado vivir en una isla', '', { t: 'condicional_compuesto', note: 'gustar', dir: 'en2es' }],
    [3, 'The {N} would have stayed but they had sold the {M}', '{el N} (habría permanecido|se habría quedado) pero <(ellos|ellas)> habían vendido {el M}', 'N,M=el rey,el barco|la reina,la casa|el príncipe,la isla', { t: 'condicional_compuesto' }],
    [3, 'We would have gone to the {N} but it was very {A}', '[(nosotros|nosotras)] habríamos ido a {el N} pero era muy {A~N}', 'N,A=la isla,caro|la montaña:mountains,peligroso|el hotel,caro', { t: 'condicional_compuesto' }],
    [3, 'What would have happened without the {N}?', '¿qué habría (sucedido|pasado) sin {el N}?', 'N=el rey|la policía|el mapa|el dinero', { t: 'condicional_compuesto' }],
    [3, 'I want you to learn the language of this {N}', '[yo] quiero que [tú] aprendas el idioma de {este N}', 'N=el país|la isla|la ciudad', { you: 'i', t: 'subjuntivo', note: 'quieroQue' }],
    [3, 'He had travelled by {N} but he would have preferred a {M}', '<él> había viajado en {N} pero [él] habría preferido {un M}', 'N,M=el tren,el coche|el barco,el avión|el autobús,la bicicleta', { t: 'condicional_compuesto' }],
  ],
};
// Worlds, in order. This is the graph of the adventure; the map draws it.
//   intro  the first lessons, one after another
//   forks  where the road divides: `lanes` are separate roads through different country and both lead on,
//          `then` is what follows where they meet again. Between them runs the shortcut (cut:1a, cut:1b).
//   offs   optional side trips: [lesson they start from, the places along the way]. They may end at a
//          treasure (chest:1a) or an optional boss (cp3:w1).
// 'verbs:5' = the fifth group of five verbs (what they mean, and their Present).
const CH_WORLD_DEFS = [
  { id: 'w1', theme: 'medieval', difficulty: 1, intro: ['words:subject', 'verbs:1', 'words:articles'],
    forks: [
      { lanes: [['words:family', 'words:connectors'], ['verbs:2', 'words:basic']], then: ['mix:1a'] },
      { lanes: [['words:food', 'words:greetings', 'words:numbers'], ['verbs:3', 'verbs:4', 'pres-reg']], then: ['prog-reg', 'mix:1b'] },
    ],
    offs: [['words:family', ['words:people', 'chest:1a']], ['verbs:4', ['pres-irr', 'cp3:w1']], ['words:food', ['words:age', 'chest:1b']]] },
  { id: 'w2', theme: 'pirate', difficulty: 1, intro: ['verbs:5', 'words:possessives', 'pret-reg'],
    forks: [
      { lanes: [['words:home', 'words:size'], ['verbs:6', 'pret-irr1']], then: ['mix:2a'] },
      { lanes: [['words:animals', 'words:demonstratives'], ['verbs:7', 'pret-irr2', 'verbs:8']], then: ['pret-mix', 'mix:2b'] },
    ],
    offs: [['words:home', ['words:colours', 'chest:2a']], ['pret-reg', ['tb-1', 'cp3:w2']], ['verbs:7', ['pres-stem', 'prog-irr', 'chest:2b']]] },
  { id: 'w3', theme: 'prehistoric', difficulty: 2, intro: ['verbs:9', 'words:prepositions', 'fut-reg'],
    forks: [
      { lanes: [['words:nature', 'words:looks'], ['verbs:10', 'fut-irr']], then: ['mix:3a'] },
      { lanes: [['words:body', 'words:questions'], ['verbs:11', 'pret-soft', 'verbs:12']], then: ['fut-mix', 'mix:3b'] },
    ],
    offs: [['words:nature', ['words:farming', 'chest:3a']], ['fut-reg', ['tb-2', 'cp3:w3']], ['pret-soft', ['cmp-pret-fut', 'ta-pret', 'chest:3b']], ['words:body', ['words:tens']]] },
  { id: 'w4', theme: 'steampunk', difficulty: 2, intro: ['verbs:13', 'words:days', 'perf-reg'],
    forks: [
      { lanes: [['words:places', 'words:timeadverbs'], ['verbs:14', 'perf-irr']], then: ['mix:4a'] },
      { lanes: [['words:work', 'words:transit'], ['verbs:15', 'perf-mix', 'verbs:16']], then: ['cmp-pret-perf', 'mix:4b'] },
    ],
    offs: [['words:places', ['words:tech', 'chest:4a']], ['perf-reg', ['tb-3', 'cp3:w4']], ['verbs:15', ['ta-fut', 'chest:4b']], ['words:work', ['words:months']]] },
  { id: 'w5', theme: 'scifi', difficulty: 2, intro: ['verbs:17', 'words:object', 'imp-reg'],
    forks: [
      { lanes: [['words:fashion', 'words:mood'], ['verbs:18', 'imp-irr']], then: ['mix:5a'] },
      { lanes: [['words:kitchen', 'words:taste'], ['verbs:19', 'verbs:20']], then: ['cmp-pret-imp', 'mix:5b'] },
    ],
    offs: [['words:fashion', ['words:school', 'chest:5a']], ['imp-reg', ['tb-4', 'cp3:w5']], ['verbs:19', ['ta-perf', 'chest:5b']], ['words:kitchen', ['words:things']]] },
  { id: 'w6', theme: 'forest', difficulty: 3, intro: ['verbs:21', 'words:reflexive', 'cond-reg'],
    forks: [
      { lanes: [['words:health', 'words:traits'], ['verbs:22', 'cond-irr', 'cmp-fut-cond']], then: ['mix:6a'] },
      { lanes: [['words:travel', 'words:placemanner'], ['verbs:23', 'cmd-reg', 'cmd-irr', 'verbs:24']], then: ['cmd-mix', 'mix:6b'] },
    ],
    offs: [['words:health', ['words:arts', 'chest:6a']], ['cond-reg', ['tb-5', 'cp3:w6']], ['verbs:23', ['ta-past', 'chest:6b']], ['words:travel', ['words:sports']]] },
  { id: 'w7', theme: 'desert', difficulty: 3, intro: ['verbs:25', 'words:quantities', 'neg-reg'],
    forks: [
      { lanes: [['words:money', 'words:temperature'], ['neg-irr', 'verbs:26']], then: ['mix:7a'] },
      { lanes: [['words:objects', 'words:compare'], ['subj-reg', 'subj-irr', 'verbs:27']], then: ['subj-mix', 'mix:7b'] },
    ],
    offs: [['words:money', ['words:order', 'chest:7a']], ['neg-reg', ['tb-6', 'cp3:w7']], ['subj-reg', ['ta-cmd', 'chest:7b']], ['words:objects', ['words:position']]] },
  { id: 'w8', theme: 'sea', difficulty: 3, intro: ['verbs:28', 'plus', 'words:ideas'],
    forks: [
      { lanes: [['words:society', 'words:state'], ['verbs:29', 'futperf']], then: ['mix:8a'] },
      { lanes: [['words:world', 'words:origin'], ['verbs:30', 'condperf']], then: ['all-mix', 'mix:8b'] },
    ],
    offs: [['words:society', ['words:army', 'chest:8a']], ['plus', ['tb-7', 'cp3:w8']], ['verbs:30', ['ta-all', 'chest:8b']], ['words:world', ['words:latin', 'words:other']]] },
];
// The road as it was up to version 4 of the saved data. Only used once, to carry progress over.
const CH_OLD_WORLDS = [
  { id: 'w1', theme: 'medieval', route: ['g1', 'g2', 'g3', 'g4', 'pres-reg', 'prog-reg'], side: [['pres-irr', 'presente:4']] },
  { id: 'w2', theme: 'pirate', route: ['g5', 'g6', 'pret-reg', 'g7', 'pret-irr1', 'CP', 'pret-irr2', 'g8', 'pret-mix'], side: [['tb-1', 'presente:5'], ['pres-stem', 'presente:7'], ['prog-irr', 'pret-irr2']] },
  { id: 'w3', theme: 'prehistoric', route: ['g9', 'fut-reg', 'g10', 'fut-irr', 'CP', 'g11', 'pret-soft', 'g12', 'fut-mix'], side: [['tb-2', 'presente:9'], ['cmp-pret-fut', 'fut-irr'], ['ta-pret', 'pret-soft']] },
  { id: 'w4', theme: 'steampunk', route: ['g13', 'perf-reg', 'g14', 'perf-irr', 'CP', 'g15', 'perf-mix', 'g16', 'cmp-pret-perf'], side: [['tb-3', 'presente:13'], ['ta-fut', 'presente:15']] },
  { id: 'w5', theme: 'scifi', route: ['g17', 'g18', 'imp-reg', 'CP', 'g19', 'imp-irr', 'g20', 'cmp-pret-imp'], side: [['tb-4', 'presente:17'], ['ta-perf', 'presente:19']] },
  { id: 'w6', theme: 'forest', route: ['g21', 'cond-reg', 'cond-irr', 'g22', 'cmp-fut-cond', 'CP', 'g23', 'cmd-reg', 'cmd-irr', 'g24', 'cmd-mix'], side: [['tb-5', 'presente:21'], ['ta-past', 'presente:23']] },
  { id: 'w7', theme: 'desert', route: ['g25', 'neg-reg', 'neg-irr', 'CP', 'g26', 'subj-reg', 'subj-irr', 'g27', 'subj-mix'], side: [['tb-6', 'presente:25'], ['ta-cmd', 'presente:26']] },
  { id: 'w8', theme: 'sea', route: ['g28', 'plus', 'g29', 'CP', 'futperf', 'g30', 'condperf', 'all-mix'], side: [['tb-7', 'presente:28'], ['ta-all', 'futperf']] },
];
// Lessons that use Immediate Feedback although they are not timed (advanced mixed practice).
const CH_IMMEDIATE = ['cmp-fut-cond', 'cmd-mix', 'subj-mix', 'all-mix'];

// Rewards, prices, lengths, timers. All balance numbers are here.
const CH_ECON = {
  questions: { lesson: 20, throwback: 10, time: 12 }, // verb and word lessons ask everything they teach, up to 20 at a time
  timeAttackSeconds: 100,
  // A shortcut: two tries for nothing, then a try costs coins (by the difficulty of the world).
  shortcut: { questions: 25, freeTries: 2, price: [30, 45, 60] },
  // Treasure at the end of a side trip, once each: coins (by difficulty) and, for the second of a world, an item.
  chest: { coins: [40, 50, 60], items: ['potion', 'elimination', 'skip', 'time'] },
  xp: { firstCorrect: 10, repeat: 2, lessonBonus: 50 },
  coins: { session: 10, perNewCorrect: 1, lessonBonus: 25, timeAttack: 40, timeBonusPer10s: 2, replayFactor: 0.25 },
  boss: {
    mini: { questions: 15, seconds: 180, xp: 80, coins: 120 },
    final: { questions: 20, seconds: 240, xp: 150, coins: 250 },
    regional: { questions: 15, seconds: 180, xp: 60, coins: 100 },
    roaming: { questions: 20, seconds: 240, xp: 90, coins: 150 },
  },
  ranks: [
    { xp: 0, en: 'Beginner', es: 'Principiante' },
    { xp: 200, en: 'Apprentice', es: 'Aprendiz' },
    { xp: 600, en: 'Adept', es: 'Experto' },
    { xp: 1400, en: 'Expert', es: 'Especialista' },
    { xp: 3000, en: 'Master', es: 'Maestro' },
  ],
  // Overall titles count finished lessons.
  titles: [
    { min: 0, en: 'Traveller', es: 'Viajero' },
    { min: 5, en: 'Explorer', es: 'Explorador' },
    { min: 20, en: 'Adventurer', es: 'Aventurero' },
    { min: 50, en: 'Veteran', es: 'Veterano' },
    { min: 100, en: 'Hero', es: 'Héroe' },
    { min: 150, en: 'Legend', es: 'Leyenda' },
  ],
  items: {
    potion: { price: 30, icon: '\uD83E\uDDEA', en: 'Health potion', es: 'Poción de salud', descEn: 'Restores one life (never above three).', descEs: 'Recupera una vida (nunca más de tres).' },
    elimination: { price: 40, icon: '\uD83E\uDE84', en: 'Elimination spell', es: 'Hechizo de eliminación', descEn: 'Removes two wrong tiles from the current question.', descEs: 'Elimina dos fichas incorrectas de la pregunta actual.' },
    skip: { price: 25, icon: '\uD83D\uDCDC', en: 'Skip scroll', es: 'Pergamino de salto', descEn: 'Skips the current question. It does not count as answered correctly.', descEs: 'Salta la pregunta actual. No cuenta como acertada.' },
    time: { price: 35, icon: '\u231B', en: 'Time extension', es: 'Prórroga de tiempo', seconds: 20, descEn: 'Adds 20 seconds in a timed challenge.', descEs: 'Añade 20 segundos en un desafío con reloj.' },
  },
};
const CH_ITEM_ORDER = ['potion', 'elimination', 'skip', 'time'];

// ---- Saved Challenge data (own key, versioned; never touches Flashcards data) ----
const CH_STORE = 'spanish-flashcards:challenge';
const CH_BACKUP = 'spanish-flashcards:challenge-backup-v2';
const CH_VERSION = 6;
const CH_BACKUP_5 = 'spanish-flashcards:challenge-backup-v4';
const CH_BACKUP_6 = 'spanish-flashcards:challenge-backup-v5';
const CH_SESSION_MAX = 20; // a lesson with more questions than this takes several sessions
const CH_SESSION_LONG = 10; // ... of ten questions each
function chLoad() {
  let data = null;
  let raw = null;
  try {
    raw = localStorage.getItem(CH_STORE);
    data = JSON.parse(raw);
  } catch (e) {}
  if (!data || typeof data !== 'object' || Array.isArray(data)) data = {};
  const obj = (k) => {
    if (!data[k] || typeof data[k] !== 'object' || Array.isArray(data[k])) data[k] = {};
  };
  ['decks', 'best', 'keys', 'xp', 'inv', 'bosses', 'mastered', 'tips', 'lessons', 'opened', 'cuts', 'chests', 'skipped'].forEach(obj);
  // A shortcut left after a mistake, or cut off by closing the app, counts as a failed try.
  Object.values(data.cuts).forEach((c) => c && c.risk && ((c.fails = (c.fails | 0) + 1), delete c.risk));
  Object.keys(data.decks).forEach((k) => (!data.decks[k] || typeof data.decks[k] !== 'object') && delete data.decks[k]);
  // What to do with the words is written on the screen until the first session has been finished (chFinish).
  if (typeof data.firstDone !== 'boolean') data.firstDone = [data.lessons, data.bosses].some((x) => Object.keys(x).length > 0) || Object.values(data.decks).some((d) => d && d.done && Object.values(d.done).some((l) => Array.isArray(l) && l.length > 0));
  if (typeof data.coins !== 'number' || !isFinite(data.coins) || data.coins < 0) data.coins = 0;
  // 1 -> 2: stars are gone, the gerund branch is "progresivo".
  if (!(data.version >= 2)) {
    const v = data.decks.verbs;
    if (v && v.done && typeof v.done === 'object')
      Object.keys(v.done).forEach((k) => {
        if (/^gerundio:/.test(k)) {
          v.done[k.replace('gerundio:', 'progresivo:')] = v.done[k];
          delete v.done[k];
        }
      });
  }
  // 2 -> 3: the group-by-tense grid became a curriculum of lessons. Infinitive and Present
  // groups keep their ids, so they carry over as they are. Answers in other tenses stay stored
  // per verb and person and count as known forms. The old data is kept in a backup key.
  if (!(data.version >= 3)) {
    const done = (data.decks.verbs && data.decks.verbs.done) || {};
    const len = (k) => (Array.isArray(done[k]) ? done[k].length : 0);
    if (Object.keys(done).length || data.coins > 0) {
      try {
        if (raw && !localStorage.getItem(CH_BACKUP)) localStorage.setItem(CH_BACKUP, raw);
      } catch (e) {}
    }
    // Verb groups that were open before stay reachable: open every world up to that group.
    let reach = 1;
    if (len('inf:1') >= 5 && len('presente:1') >= 30) {
      reach = 5;
      while (reach < 30 && len(`inf:${reach}`) >= 5) reach++;
    }
    data.openToGroup = reach;
    const old = Object.keys(done).filter((k) => len(k) >= (/^inf:/.test(k) ? 5 : 25)).length;
    const mins = [0, 5, 20, 60, 150, 300];
    data.titleFloor = mins.filter((m) => old >= m).length - 1;
  }
  Object.keys(data.decks).forEach((d) => {
    if (data.decks[d] && typeof data.decks[d] === 'object') delete data.decks[d].stars;
  });
  // 3 -> 4: a world now opens when the boss before it is beaten, not when the lessons are done.
  // Worlds that were already open stay open (worked out in chCarryOver, once lessons exist).
  if (!(data.version >= 4)) data.keepOpen = true;
  // 4 -> 5: verbs, words and grammar became one road that divides. See chCarryOver.
  if (!(data.version >= 5) && raw) {
    data.carryOver = true;
    try {
      if (!localStorage.getItem(CH_BACKUP_5)) localStorage.setItem(CH_BACKUP_5, raw);
    } catch (e) {}
  }
  // 5 -> 6: the verbs stand in a new order, and long lessons are done in sessions of ten. See chReorder.
  if (!(data.version >= 6) && raw) {
    data.reorder = true;
    try {
      if (!localStorage.getItem(CH_BACKUP_6)) localStorage.setItem(CH_BACKUP_6, raw);
    } catch (e) {}
  }
  data.version = CH_VERSION;
  return data;
}
let chData = chLoad();
// ---- Developer Mode ----
// While it is on, the game runs on a throwaway copy of the progress (chData) and nothing is
// written to storage. The real progress waits untouched in chReal and is put back when it ends.
const CH_DEV_KEY = 'spanish-flashcards:developer-mode';
let chReal = null;
const chDev = () => chReal !== null;
function chSetDev(on) {
  if (on !== chDev()) {
    if (on) {
      chReal = chData;
      chData = JSON.parse(JSON.stringify(chData));
    } else {
      chData = chReal;
      chReal = null;
    }
    chKnownCache = null;
    chMistAt = null;
  }
  try {
    if (on) localStorage.setItem(CH_DEV_KEY, '1');
    else localStorage.removeItem(CH_DEV_KEY);
  } catch (e) {}
  document.documentElement.classList.toggle('is-dev', on);
  document.getElementById('dev-badge').hidden = !on;
  document.getElementById('dev-switch').setAttribute('aria-checked', String(on));
}
function chSave() {
  if (chDev()) return; // Developer Mode never saves
  try {
    localStorage.setItem(CH_STORE, JSON.stringify(chData));
  } catch (e) {}
}
function chDoneSet(deck, key) {
  const d = chData.decks[deck] || (chData.decks[deck] = {});
  if (!d.done || typeof d.done !== 'object') d.done = {};
  if (!Array.isArray(d.done[key])) d.done[key] = [];
  return d.done[key];
}
// Every verb form answered correctly at least once, in any lesson. Words are counted per category.
let chKnownCache = null;
function chKnown() {
  if (!chKnownCache) {
    const done = (chData.decks.verbs && chData.decks.verbs.done) || {};
    chKnownCache = new Set();
    Object.keys(done).forEach((k) => Array.isArray(done[k]) && done[k].forEach((id) => chKnownCache.add(id)));
  }
  return chKnownCache;
}

const chItemKnown = (i) => (i.cat ? (i.cats || [i.cat]).every((c) => chDoneSet(c[0], c[1]).includes(i.id)) : i.kind === 'sentence' ? chDoneSet('sentences', i.mix).includes(i.id) : chKnown().has(i.id));

// ---- Wallet, bag, XP, ranks, titles ----
const chCoins = () => chData.coins | 0;
const chInv = (id) => (chData.inv[id] | 0);
function chAddCoins(n) {
  chData.coins = Math.max(0, chCoins() + Math.round(n));
}
function chBuy(id) {
  const item = CH_ECON.items[id];
  if (!item || chCoins() < item.price) return false;
  chData.coins -= item.price;
  chData.inv[id] = chInv(id) + 1;
  chSave();
  return true;
}
function chConsume(id) {
  if (chInv(id) < 1) return false;
  chData.inv[id] = chInv(id) - 1;
  chSave();
  return true;
}
const chXp = (tense) => chData.xp[tense] | 0;
function chRank(tense) {
  const xp = chXp(tense);
  const ranks = CH_ECON.ranks;
  let i = 0;
  ranks.forEach((r, k) => {
    if (xp >= r.xp) i = k;
  });
  const next = ranks[i + 1] || null;
  return { rank: ranks[i], next, xp, toNext: next ? next.xp - xp : 0, pct: next ? Math.round(((xp - ranks[i].xp) / (next.xp - ranks[i].xp)) * 100) : 100 };
}
function chTitle() {
  const score = chCompletedCount();
  let at = 0;
  CH_ECON.titles.forEach((x, i) => {
    if (score >= x.min) at = i;
  });
  return CH_ECON.titles[Math.min(CH_ECON.titles.length - 1, Math.max(at, chData.titleFloor | 0))];
}

// ---- Regular or not? Worked out from the conjugation data itself, tense by tense ----
const CH_ENDINGS = {
  presente: { ar: ['o', 'as', 'a', 'amos', 'áis', 'an'], er: ['o', 'es', 'e', 'emos', 'éis', 'en'], ir: ['o', 'es', 'e', 'imos', 'ís', 'en'] },
  preterito: { ar: ['é', 'aste', 'ó', 'amos', 'asteis', 'aron'], er: ['í', 'iste', 'ió', 'imos', 'isteis', 'ieron'], ir: ['í', 'iste', 'ió', 'imos', 'isteis', 'ieron'] },
  imperfecto: { ar: ['aba', 'abas', 'aba', 'ábamos', 'abais', 'aban'], er: ['ía', 'ías', 'ía', 'íamos', 'íais', 'ían'], ir: ['ía', 'ías', 'ía', 'íamos', 'íais', 'ían'] },
  imperativo_aff: { ar: ['a', 'e', 'emos', 'ad', 'en'], er: ['e', 'a', 'amos', 'ed', 'an'], ir: ['e', 'a', 'amos', 'id', 'an'] },
  imperativo_neg: { ar: ['es', 'e', 'emos', 'éis', 'en'], er: ['as', 'a', 'amos', 'áis', 'an'], ir: ['as', 'a', 'amos', 'áis', 'an'] },
  futuro: ['é', 'ás', 'á', 'emos', 'éis', 'án'],
  condicional: ['ía', 'ías', 'ía', 'íamos', 'íais', 'ían'],
};
const chBare = (s) => s.normalize('NFD').replace(/[\u0300\u0301]/g, '').normalize('NFC');
const chLast = (s) => s.split(' ').pop().toLowerCase();
const chClassCache = {};
// 'regular' | 'stem' | 'spelling' | 'irregular', plus '!' variants used by lesson filters.
function chVerbClass(tense, row) {
  const key = `${tense}:${row[0]}`;
  if (chClassCache[key]) return chClassCache[key];
  const base = row[0].replace(/se$/, '');
  const end = chBare(base).slice(-2);
  const st = base.slice(0, -2);
  const forms = chVerbForms(CH_PROG.tenses[tense].track, row).map((f) => chLast(f[0]));
  const same = (exp) => forms.map((f, i) => f === exp[i]);
  let c = 'irregular';
  if (['perfecto', 'pluscuamperfecto', 'futuro_perfecto', 'condicional_compuesto'].includes(tense)) {
    const exp = st + (end === 'ar' ? 'ado' : 'ido');
    c = forms[0] === exp ? 'regular' : chBare(forms[0]) === exp ? 'spelling' : 'irregular';
  } else if (tense === 'progresivo') {
    const exp = st + (end === 'ar' ? 'ando' : 'iendo');
    c = forms[0] === exp ? 'regular' : /yendo$/.test(forms[0]) ? 'spelling' : 'stem';
  } else if (tense === 'futuro' || tense === 'condicional') {
    c = same(CH_ENDINGS[tense].map((e) => chBare(base) + e)).every(Boolean) ? 'regular' : 'irregular';
  } else if (tense === 'subjuntivo') c = chVerbClass('imperativo_neg', row);
  else {
    const exp = CH_ENDINGS[tense][end].map((e) => st + e);
    const ok = same(exp);
    const loose = forms.map((f, i) => chBare(f) === chBare(exp[i]));
    if (row[0].endsWith('se') && tense === 'imperativo_aff') c = 'stem';
    else if (ok.every(Boolean)) c = 'regular';
    else if (tense === 'presente') c = loose[3] && loose[4] && !loose[2] ? 'stem' : loose.every(Boolean) ? 'spelling' : 'irregular';
    else if (tense === 'preterito') {
      if (['ser', 'ir', 'dar', 'ver'].includes(row[0]) || !/[éí]$/.test(forms[0])) c = 'irregular';
      else c = ok.slice(1).every(Boolean) || /yó$/.test(forms[2]) ? 'spelling' : 'stem';
    } else if (tense === 'imperfecto') c = 'irregular';
    else {
      // Imperatives follow the Present, unless they have a short form of their own (haz, di, ve...).
      const p = chVerbClass('presente', row);
      c = chShortImperative(row) ? 'irregular' : p === 'stem' ? 'stem' : p === 'regular' ? 'spelling' : p;
    }
  }
  return (chClassCache[key] = c);
}
// The same question for one form: is "queremos" itself changed? The form is compared with what the
// regular pattern gives for that tense and person, so quiero is a stem change and queremos is not.
// chVerbClass above still decides which verbs a lesson uses; this decides the label on a question.
const CH_VOWEL_CHANGES = [['e', 'ie'], ['e', 'i'], ['o', 'ue'], ['o', 'u'], ['u', 'ue'], ['i', 'ie']];
const chChangedStems = (st) => CH_VOWEL_CHANGES.map(([a, b]) => {
  const m = /[aeiou](?=[^aeiou]*$)/.exec(st.replace(/([gq])u$/, '$1_')); // the last vowel, not the u of "gu" / "qu"
  return m && m[0] === a ? st.slice(0, m.index) + b + st.slice(m.index + 1) : null;
}).filter(Boolean);
// Spelling that keeps the sound: busc- + é = busqué, sigu- + o = sigo.
function chRespell(st, end, ending) {
  const front = /^[eéií]/.test(ending);
  if (end === 'ar') return front ? st.replace(/c$/, 'qu').replace(/z$/, 'c').replace(/gu$/, 'g\u00fc').replace(/g$/, 'gu') : st;
  return front ? st : st.replace(/gu$/, 'g').replace(/qu$/, 'c').replace(/g$/, (x, at) => (/gu$/.test(st) ? x : 'j')).replace(/([lnr])c$/, '$1z');
}
function chFormClass(tense, row, i) {
  if (['perfecto', 'pluscuamperfecto', 'futuro_perfecto', 'condicional_compuesto', 'progresivo', 'futuro', 'condicional'].includes(tense)) return chVerbClass(tense, row); // one stem or participle for every person
  const forms = chVerbForms(CH_PROG.tenses[tense].track, row);
  if (!forms[i]) return 'regular';
  if (tense === 'imperativo_aff' && i === 0 && chShortImperative(row)) return 'irregular'; // s\u00e9, haz, di, ve...
  const reflexive = /se$/.test(row[0]);
  const base = row[0].replace(/se$/, ''), end = chBare(base).slice(-2), st = base.slice(0, -2);
  const at = tense === 'subjuntivo' ? [1, 0, 1, 2, 3, 4][i] : i;
  const ending = CH_ENDINGS[tense === 'subjuntivo' ? 'imperativo_neg' : tense][end][at];
  let form = chLast(forms[i][0]);
  if (reflexive && tense === 'imperativo_aff') {
    // take the pronoun off the end: convi\u00e9rte-te, convirt\u00e1mo(s)-nos, convert\u00ed(d)-os
    form = chBare([form.replace(/te$/, ''), form.replace(/se$/, ''), form.replace(/nos$/, 's'), form.replace(/os$/, 'd'), form.replace(/se$/, '')][i]);
  }
  const plain = (x) => (reflexive && tense === 'imperativo_aff' ? chBare(x) : x);
  const is = (x) => form === plain(x + ending);
  if (is(st)) return 'regular';
  if (chBare(form) === chBare(st + ending)) {
    // Only an accent differs. One-syllable forms just drop it (dais, vio); after a vowel or in the stem
    // it keeps the sound (le\u00edste, env\u00edo); an ending stressed out of turn is irregular (est\u00e1s).
    if (!/[\u00e1\u00e9\u00ed\u00f3\u00fa]/.test(form)) return 'regular';
    if ((form.match(/[aeiou\u00e1\u00e9\u00ed\u00f3\u00fa]/g) || []).length === 1) return 'spelling'; // d\u00e9
    const stressedEnding = form.slice(0, st.length) === st;
    return stressedEnding && !/[aeiou]$/.test(st) ? 'irregular' : 'spelling';
  }
  // pude, vine, dije: a new stem with its own endings, irregular in every person
  if (tense === 'preterito' && !/[\u00e9\u00ed]$/.test(chLast(forms[0][0]))) return 'irregular';
  const changed = chChangedStems(st).map((x) => x.replace(/^ue/, 'hue')); // oler: huelo
  if (is(chRespell(st, end, ending))) return 'spelling';
  if (/^i[\u00f3e]/.test(ending) && form === st + 'y' + ending.slice(1)) return 'spelling'; // ley\u00f3, creyeron
  const near = (x) => chBare(form) === chBare(x + ending);
  if (changed.some((x) => near(x) || near(chRespell(x, end, ending)))) return 'stem';
  if (/u$/.test(st) && end === 'ir' && near(st + 'y')) return 'stem'; // construir: construyo
  return 'irregular';
}
// A "tú" command that is not simply the él/ella form of the Present: haz, di, ve, pon, sal, sé, ten, ven.
function chShortImperative(row) {
  const f = chVerbForms('imperativo_aff', row)[0];
  return !!f && !row[0].endsWith('se') && chBare(chLast(f[0])) !== chBare(chLast(chForm(row[4])));
}
const CH_STATE_VERBS = ['ser', 'estar', 'haber', 'tener', 'poder', 'saber', 'querer', 'creer', 'conocer', 'parecer', 'necesitar', 'entender', 'preferir', 'sentir', 'pensar', 'considerar', 'desear', 'amar'];
function chVerbFits(tense, sel, row) {
  const inf = row[0];
  if (inf === CH_HELPER_VERB || CH_THIRD_ONLY.includes(inf) || (CH_SKIP[tense] || []).includes(inf)) return false;
  if (!chVerbForms(CH_PROG.tenses[tense].track, row).length) return false;
  if (sel === 'all') return true;
  if (Array.isArray(sel)) return sel.includes(inf);
  if (sel === 'event') return !CH_STATE_VERBS.includes(inf); // states translate the same way in both pasts
  const c = chVerbClass(tense, row);
  if (sel === 'strong') return c === 'irregular' && !['ser', 'ir', 'dar', 'ver'].includes(inf);
  if (sel === 'soft') return c === 'stem' || c === 'spelling';
  if (sel === 'short') return chShortImperative(row);
  if (sel === 'irregular') return c !== 'regular';
  return c === sel;
}

// ---- Lessons, built once from the tables above ----
const chGroupCount = () => Math.ceil(chVerbRows().length / CH_PROG.groupSize);
const chGroupRows = (g) => chTaught(chVerbRows().slice((g - 1) * CH_PROG.groupSize, g * CH_PROG.groupSize));
let chCurCache = null;
function chCurriculum() {
  if (chCurCache) return chCurCache;
  const lessons = {};
  const order = [];
  // Verb groups met by the time a lesson opens: its own, or the most of what comes before it.
  const reach = (ids) => Math.max(0, ...ids.map((id) => lessons[id].upto));
  const worlds = CH_WORLD_DEFS.map((d, wi) => {
    const w = { id: d.id, n: wi + 1, difficulty: d.difficulty, theme: CH_THEMES[d.theme], name: CH_THEMES[d.theme], route: [], side: [], cuts: [], ends: [], forks: [], from: 0, to: 0 };
    const add = (id, after, optional) => {
      const m = /^verbs:(\d+)$/.exec(id);
      const l = Object.assign({ id }, m ? chVerbLesson(Number(m[1])) : CH_WORD_LESSONS[id] || CH_MIX_LESSONS[id] || CH_CUT_LESSONS[id] || CH_LESSON_DEFS[id]);
      l.tenses = l.tenses || [...new Set(l.sel.map((x) => x[0]))];
      Object.assign(l, { world: w.id, worldN: w.n, difficulty: d.difficulty, after, optional: !!optional, upto: Math.max(1, l.group || 0, reach(after)) });
      if (l.group) {
        w.from = w.from || l.group;
        w.to = Math.max(w.to, l.group);
      }
      lessons[id] = l;
      order.push(id);
      l.step = 1 + Math.max(0, ...after.map((a) => lessons[a].step));
      (l.kind === 'cut' ? w.cuts : optional ? w.side : w.route).push(id);
      return id;
    };
    let last = null;
    const next = (id) => (last = add(id, last ? [last] : []));
    d.intro.forEach(next);
    d.forks.forEach((f, k) => {
      const from = last;
      const ends = f.lanes.map((lane) => lane.reduce((a, id) => add(id, [a]), from));
      const covers = f.lanes.flat(), id = `cut:${w.n}${'ab'[k]}`;
      add(f.then[0], ends);
      // the shortcut knows every verb its roads would have taught
      Object.assign(lessons[add(id, [from], true)], { covers, beyond: f.then[0], upto: reach(ends), obj: { en: 'Everything these roads teach, in one go', es: 'Todo lo que enseñan estos caminos, de una vez' } });
      covers.forEach((x) => (lessons[x].cut = id));
      lessons[f.then[0]].orCut = id;
      w.forks.push({ from, lanes: f.lanes, cut: id, then: f.then });
      last = f.then[0];
      f.then.slice(1).forEach(next);
    });
    w.offs = d.offs.map(([from, ids]) => {
      ids.forEach((id, k) => {
        const prev = k ? ids[k - 1] : from;
        if (/^(chest|cp3):/.test(id)) w.ends.push({ id, after: prev });
        else add(id, [prev], true);
      });
      return { from, ids };
    });
    return w;
  });
  chCurCache = { lessons, order, worlds };
  return chCurCache;
}
function chVerbLesson(g) {
  const sub = chGroupRows(g).map((r) => r[0]).join(', ');
  return { kind: 'verbs', group: g, tenses: ['inf', 'presente'], sel: [], en: `Infinitives and Present ${g}`, es: `Infinitivos y presente ${g}`, obj: { en: sub, es: sub } };
}
const chLesson = (id) => chCurriculum().lessons[id];
const chWorlds = () => chCurriculum().worlds;
const chWorldById = (id) => chWorlds().find((w) => w.id === id);
const chIsMastery = (l) => l.sel.length > 0 && l.kind !== 'time'; // mastery = every form known
const chTeaches = (l) => l.kind === 'verbs' || l.kind === 'words'; // done once everything in it has been answered correctly
const chLessonEmoji = (l) => l.emoji || (l.kind === 'time' ? '\u23F1\uFE0F' : l.kind === 'throwback' ? '\uD83D\uDD01' : l.kind === 'compare' ? '\u2696\uFE0F' : l.kind === 'verbs' ? '\uD83D\uDCAC' : CH_PROG.tenses[l.tenses[l.tenses.length - 1]].emoji);
// Only "it" and "they" make natural questions with these verbs, and "gustar" is best learned in sentences.
const chPersonsOf = (inf) => (inf === 'gustar' ? [] : CH_THIRD_ONLY.includes(inf) ? [2, 5] : [0, 1, 2, 3, 4, 5]);
const chLessonCats = (l) => l.cats.map(([deck, key]) => ({ deck, cat: chCategories(deck).find((c) => c.key === key) })).filter((c) => c.cat && c.cat.items.length);

// The verbs of a lesson, per tense: [{ tense, rows }]
const chSelCache = {};
function chLessonSel(l) {
  if (chSelCache[l.id]) return chSelCache[l.id];
  const rows = chTaught(chVerbRows().slice(0, l.upto * CH_PROG.groupSize));
  return (chSelCache[l.id] = l.sel.map(([tense, sel]) => ({ tense, rows: rows.filter((r) => chVerbFits(tense, sel, r)) })));
}
const chFormCount = (tense) => (/^imperativo/.test(tense) ? 5 : 6);
// Ids of every question a lesson can ask (cheap: builds no questions).
const chIdsCache = {};
function chLessonIds(l) {
  if (chIdsCache[l.id]) return chIdsCache[l.id];
  const ids = new Set();
  const track = (t) => CH_PROG.tenses[t].track;
  if (l.kind === 'verbs') chGroupRows(l.group).forEach((r) => (ids.add(`inf:${r[0]}`), chPersonsOf(r[0]).forEach((i) => ids.add(`presente:${r[0]}:${i}`))));
  else if (!['throwback', 'cut', 'mix', 'words'].includes(l.kind)) chLessonSel(l).forEach(({ tense, rows }) => rows.forEach((r) => { for (let i = 0; i < chFormCount(tense); i++) ids.add(`${track(tense)}:${r[0]}:${i}`); }));
  return (chIdsCache[l.id] = [...ids]);
}
const chTenseOfItem = (id) => {
  const t = id.split(':')[0];
  return t === 'gerundio' ? 'progresivo' : t;
};
// A lesson is complete after its number of finished sessions, or as soon as everything in it is known.
// Most lessons take one session. Verb and word lessons with more than twenty questions take two (one of
// them three), of ten questions each; what is left over comes first when the lesson is played again.
const chSessionsNeeded = (l, total) => (chTeaches(l) ? Math.max(1, Math.ceil(total / CH_SESSION_MAX)) : 1);
function chLessonProgress(l) {
  if (l.kind === 'words') {
    const parts = chLessonCats(l).map((c) => chCatProgress(c.deck, c.cat));
    const done = parts.reduce((a, x) => a + x.done, 0), total = parts.reduce((a, x) => a + x.total, 0);
    const rec = chData.lessons[l.id], need = chSessionsNeeded(l, total), complete = (done >= total || !!(rec && rec.done)) && !chBypassed(l.id);
    return { done, total, need, sessions: complete ? need : Math.min(need - 1, (rec && rec.count) | 0), complete, mastered: complete && !!chData.mastered[l.id] };
  }
  const ids = chLessonIds(l);
  const known = chKnown();
  const n = ids.filter((i) => known.has(i)).length;
  const all = ids.length > 0 && n >= ids.length;
  const rec = chData.lessons[l.id];
  const need = chSessionsNeeded(l, ids.length), sessions = Math.min(need - 1, (rec && rec.count) | 0);
  const complete = !!(rec && rec.done) || (all && l.kind === 'verbs') || (all && chIsMastery(l) && l.tenses[0] !== 'presente'); // Present forms are already covered by the verb groups, so those lessons must be played
  if (chBypassed(l.id)) return { done: n, total: ids.length, need, sessions, complete: false, mastered: false };
  return { done: n, total: ids.length, need, sessions: complete ? need : sessions, complete, mastered: complete && (!!chData.mastered[l.id] || (all && chIsMastery(l))) };
}
const chLessonDone = (id) => !!chLesson(id) && chLessonProgress(chLesson(id)).complete;
// A shortcut opens the road beyond it. The lessons beside it that were not done are then marked as bypassed
// (chData.skipped): open, optional and never complete until they are played themselves, so nothing is
// paid out for them before that.
const chBypassed = (id) => !!chData.skipped[id];
const chPassed = (id) => chLessonDone(id) || chBypassed(id);
const chKeyEarned = (key) => CH_PROG.keys[key].earnedBy.every(chLessonDone);
const chKeyOpens = (key) => CH_PROG.keys[key].earnedBy.every(chPassed); // the gate also opens for whoever came by a shortcut
function chWorldOpen(w) {
  if (chDev() || w.n === 1 || (chData.openToGroup | 0) >= w.from) return true;
  return chBossDone(`wb3:${chWorlds()[w.n - 2].id}`);
}
// ---- Carrying progress over to the road that divides (saved data version 4 -> 5) ----
// Nothing is taken away and nothing is made up:
//  - every correct answer, XP, coin, key, item and beaten boss stays as it is;
//  - "Infinitives 3" and "Present 3" are now "Infinitives and Present 3", complete only if both were;
//  - word categories were saved per category, so their lessons know what was done;
//  - lessons, worlds and bosses that were open stay open (chData.opened), even where the new road would
//    ask for something first. New lessons start as not done.
function chCarryOver() {
  const go = chData.carryOver, keep = chData.keepOpen;
  delete chData.carryOver;
  delete chData.keepOpen;
  if (!go) return;
  const known = chKnown(), did = {}, opened = chData.opened;
  const done = (id) => {
    if (id in did) return did[id];
    const m = /^(inf|presente):(\d+)$/.exec(id);
    return (did[id] = m ? chGroupRows(+m[2]).every((r) => (m[1] === 'inf' ? known.has(`inf:${r[0]}`) : [0, 1, 2, 3, 4, 5].every((i) => known.has(`presente:${r[0]}:${i}`)))) : !!chLesson(id) && chLessonProgress(chLesson(id)).complete);
  };
  const oldKey = (k) => (k === 'foundation' ? ['inf:1', 'presente:1', 'inf:2', 'presente:2', 'inf:3', 'presente:3', 'inf:4', 'presente:4', 'pres-reg'] : CH_PROG.keys[k].earnedBy).every(done);
  const keysOk = (id) => (chLesson(id) ? chLesson(id).tenses : []).flatMap((t) => CH_PROG.tenses[t].keys).every(oldKey);
  const nowId = (id) => id.replace(/^(inf|presente):/, 'verbs:');
  const routes = CH_OLD_WORLDS.map((o) => o.route.flatMap((t) => (/^g\d/.test(t) ? [`inf:${t.slice(1)}`, `presente:${t.slice(1)}`] : [t])));
  let count = 0;
  CH_OLD_WORLDS.forEach((o, i) => {
    const w = chWorldById(o.id), route = routes[i].filter((t) => t !== 'CP'), cp = routes[i].indexOf('CP');
    if (keep && i && routes[i - 1].filter((t) => t !== 'CP').every(done)) chData.openToGroup = Math.max(chData.openToGroup | 0, w.from);
    const open = !i || (chData.openToGroup | 0) >= w.from || chBossDone(`wb3:${CH_OLD_WORLDS[i - 1].id}`);
    const list = route.map((id, k) => [id, k ? route[k - 1] : null]).concat(o.side);
    list.forEach(([id, after]) => {
      if (done(id)) count++;
      if (done(id) || ((after ? done(after) : open) && keysOk(id))) opened[nowId(id)] = true;
    });
    const mini = cp < 0 || chBossDone(`cp3:${o.id}`);
    if (cp >= 0 && open && routes[i].slice(0, cp).every(done)) opened[`cp3:${o.id}`] = true;
    if (open && mini && route.every(done)) opened[`wb3:${o.id}`] = true;
  });
  chWorlds().flatMap((w) => w.route).filter((id) => /^verbs:/.test(id)).forEach((id) => {
    if (chData.mastered[id.replace('verbs', 'inf')] && chData.mastered[id.replace('verbs', 'presente')]) chData.mastered[id] = true;
  });
  // The title counted finished lessons and word categories; it never goes down.
  ['nouns', 'adjectives', 'grammar'].forEach((d) => chCategories(d).forEach((c) => chCatProgress(d, c).complete && count++));
  chData.titleFloor = Math.max(chData.titleFloor | 0, CH_ECON.titles.filter((x) => count >= x.min).length - 1);
  if (count || chData.coins || known.size) chData.greet = true; // the map explains itself once (chGreet)
  chSave();
}
// ---- A new verb order (saved data version 5 -> 6) ----
// Answers are saved per verb, so none of them moves. What was finished under the old order is worked out
// with the old order and written down, so every lesson, star, key and open road stays as it was; half-done
// lessons keep the sessions already played. Then the new order takes over.
function chReorder() {
  const go = chData.reorder;
  delete chData.reorder;
  const use = (rank) => {
    chVerbOrder = rank;
    chCurCache = null;
    [chSelCache, chIdsCache, chItemCache].forEach((c) => Object.keys(c).forEach((k) => delete c[k]));
  };
  if (go) use(CH_VERB_RANK_V5);
  chCarryOver();
  if (!go) return;
  chCurriculum().order.forEach((id) => {
    const l = chLesson(id), p = chLessonProgress(l), rec = chData.lessons[id];
    if (p.mastered) chData.mastered[id] = true;
    if (p.complete) {
      if (!rec || !rec.done) chData.lessons[id] = { done: true, count: Math.max(p.need, (rec && rec.count) | 0) };
    } else if (p.need > 1) {
      const played = Math.min(p.need - 1, Math.floor(p.done / Math.ceil(p.total / p.need)));
      if (played) chData.lessons[id] = { done: false, count: played };
    }
  });
  use(CH_VERB_RANK);
  chSave();
}
// What a lesson needs, as data.
function chLessonNeeds(l) {
  const w = chWorldById(l.world);
  const req = [];
  if (chData.opened[l.id] || chBossDone(`wb3:${w.id}`)) return req; // open before, or in a world already won
  if (!chWorldOpen(w)) req.push({ type: 'world', world: chWorlds()[w.n - 2] });
  l.after.forEach((id) => req.push({ type: 'lesson', id }));
  if (w.n > 1) [...new Set(l.tenses.flatMap((t) => CH_PROG.tenses[t].keys))].forEach((key) => req.push({ type: 'key', key })); // no doors in the first world (see gateFor)
  return req;
}
const chReqMet = (r) => chDev() || (r.type === 'lesson' ? chPassed(r.id) : r.type === 'key' ? chKeyOpens(r.key) : false);
function chLessonStatus(id) {
  const l = chLesson(id);
  const progress = chLessonProgress(l);
  const needs = progress.complete ? [] : chLessonNeeds(l).filter((r) => !chReqMet(r));
  const state = progress.complete ? 'complete' : needs.length ? 'locked' : 'available';
  return { l, state, needs, progress, mastered: progress.mastered, bypassed: chBypassed(id) };
}
// ---- Shortcuts: who may try, and what it costs ----
// Two tries are free. After two failures in a row a try costs coins, whatever else has been learned
// meanwhile. Once the road beyond is open by the long way, the shortcut is free for revision.
function chCutState(id) {
  const l = chLesson(id), c = chData.cuts[id] || {}, fails = c.fails | 0, free = CH_ECON.shortcut.freeTries;
  const passed = chLessonDone(id), around = !passed && chLessonStatus(l.beyond).state !== 'locked';
  const revision = passed || around || chDev();
  return { fails, passed, revision, left: Math.max(0, free - fails), price: revision || fails < free ? 0 : CH_ECON.shortcut.price[l.difficulty - 1] };
}
function chCutFailed(id) {
  const c = chData.cuts[id] || (chData.cuts[id] = {});
  c.fails = (c.fails | 0) + 1;
  delete c.risk;
  chSave();
}

// ---- Treasure at the end of a side trip ----
function chChest(id) {
  const w = chWorlds()[parseInt(id.split(':')[1], 10) - 1], end = w.ends.find((e) => e.id === id);
  const E = CH_ECON.chest, coins = E.coins[w.difficulty - 1];
  const item = /b$/.test(id) ? E.items[(w.n - 1) % E.items.length] : null;
  return { id, world: w.id, after: end.after, opened: !!chData.chests[id], open: chDev() || chLessonDone(end.after), coins, item };
}
function chOpenChest(id) {
  const c = chChest(id);
  if (!c.open || c.opened) return null;
  chData.chests[id] = true;
  chAddCoins(c.coins);
  if (c.item) chData.inv[c.item] = chInv(c.item) + 1;
  chSave();
  return c;
}
function chNeedText(r) {
  if (r.type === 'key') return `\uD83D\uDD11 ${chName(CH_PROG.keys[r.key])}: ${chName(CH_PROG.keys[r.key].how)}.`;
  if (r.type === 'world') return chs('needWorld', chName(r.world.name));
  return chs('needGroup', chName(chLesson(r.id)));
}
function chCompletedCount() {
  return chCurriculum().order.filter(chLessonDone).length;
}
// The next required lesson that is open and unfinished, in curriculum order.

// ---- Questions for a lesson ----
const chItemCache = {};
const chPeerCache = {};
const chPeers = (tr) => chPeerCache[tr] || (chPeerCache[tr] = chVerbRows().map((r) => ({ row: r[0], src: r, forms: chVerbForms(tr, r) })));
// Wrong tiles come from verbs already met; in a grammar lesson, only from that lesson's verbs,
// so an irregular form never turns up before it has been taught.
function chSelItems(tense, rows, allowedRows, rivals) {
  const track = CH_PROG.tenses[tense].track;
  return chConjItems(track, rows, chPeers(track), new Set(allowedRows.map((r) => r[0])), rivals, tense);
}
// Words a sentence may need that are not in the lists, or that say more than the list does.
const CH_WORD_EXTRA = { 'el hermano': 'brother', 'el niño': 'boy / child', 'los niños': 'children', 'los hermanos': 'siblings / brothers', 'los hijos': 'children / sons' };
const CH_FEM_EL = ['agua', 'ave', 'aula', 'hambre', 'habla']; // feminine, but "el agua"
const CH_PLURAL_ES = { país: 'países', autobús: 'autobuses', paraguas: 'paraguas', examen: 'exámenes', joven: 'jóvenes' };
const CH_PLURAL_EN = { child: 'children', person: 'people', foot: 'feet', wife: 'wives', knife: 'knives', sheep: 'sheep', tomato: 'tomatoes', potato: 'potatoes' };
const chPluralEn = (w) => CH_PLURAL_EN[w] || (/(s|x|ch|sh)$/.test(w) ? w + 'es' : /[^aeiou]y$/.test(w) ? w.slice(0, -1) + 'ies' : /f$/.test(w) ? w.slice(0, -1) + 'ves' : w + 's');
const CH_DETS = [['cuánto', 'cuánta', 'cuántos', 'cuántas']].concat(CH_KIN, [['mi', 'mi', 'mis', 'mis'], ['tu', 'tu', 'tus', 'tus'], ['su', 'su', 'sus', 'sus'], ['lo', 'la', 'los', 'las']]);
const CH_YOU_TAGS = { i: ['informal', 'singular'], f: ['formal', 'singular'] };
// A word for a slot: { es, en: [meanings], f: feminine, many: plural by itself, adj }
let chLexCache = null;
function chLex(word) {
  if (!chLexCache) {
    chLexCache = new Map();
    const add = (es, en, adj) => {
      if (chLexCache.has(es)) return;
      const m = /^(el|la|los|las) (.+)$/.exec(es), w = m ? m[2] : es;
      chLexCache.set(es, { es: w, en: CH.plain(en).alts, f: !!m && (m[1] === 'la' || m[1] === 'las' || CH_FEM_EL.includes(w)), many: !!m && m[1].length === 3, adj, noun: !!m });
    };
    Object.keys(CH_WORD_EXTRA).forEach((es) => add(es, CH_WORD_EXTRA[es]));
    // the lists as they came with the app, so a sentence never depends on what someone has edited
    DEFAULT_NOUN_CATEGORIES.forEach((c) => c.nouns.forEach((e) => add(e[1], e[0])));
    DEFAULT_ADJECTIVE_CATEGORIES.forEach((c) => c.adjectives.forEach((e) => add(e[1], e[0], true)));
  }
  const at = word.indexOf(':');
  if (at < 0) return chLexCache.get(word) || null;
  const known = chLexCache.get(word.slice(0, at)); // "la cocina:kitchen", "frío:cold"
  return Object.assign({ f: false, many: false, noun: false, plain: !known }, known, { es: known ? known.es : word.slice(0, at), en: [word.slice(at + 1)] });
}
const chPluralEs = (w) => CH_PLURAL_ES[w] || chAdjForms(w)[2];
const chDetFor = (det, x, many) => (CH_DETS.find((k) => k.includes(det)) || [])[(x.f ? 1 : 0) + (many || x.many ? 2 : 0)];
// "N,M=a,b|c,d; Q=x|y" -> every combination, as { N, M, Q }
function chSlotRows(text) {
  return (text || '').split(';').map((t) => t.trim()).filter(Boolean).reduce((rows, group) => {
    const [names, values] = group.split('='), keys = names.split(',');
    const list = values.split('|').map((v) => Object.fromEntries(v.split(',').map((x, i) => [keys[i], x])));
    return rows.flatMap((r) => list.map((v) => Object.assign({}, r, v)));
  }, [{}]);
}
// Fills the slots of a Spanish or an English text.
function chFill(text, row, es) {
  return text.replace(/\{([^}]+)\}/g, (_, tok) => {
    let m;
    if ((m = /^(\p{L}+):(\p{Lu})(s?)$/u.exec(tok))) return chDetFor(m[1], chLex(row[m[2]]), !!m[3]);
    if ((m = /^(\p{Lu})~(\p{Lu}|f|mp|fp)(s?)$/u.exec(tok))) {
      const forms = chAdjForms(chLex(row[m[1]]).es);
      if (m[2].length > 1 || m[2] === 'f') return forms[{ f: 1, mp: 2, fp: 3 }[m[2]]];
      const x = chLex(row[m[2]]);
      return forms[(x.f ? 1 : 0) + (m[3] || x.many ? 2 : 0)];
    }
    m = /^(?:(\p{L}+) )?(\p{Lu})(s?)$/u.exec(tok);
    // W stands for words as they are: "la ciudad:the city"
    const x = m[2] === 'W' ? { es: row.W.split(':')[0], en: [row.W.split(':')[1]] } : chLex(row[m[2]]), many = !!m[3];
    if (!es) {
      const all = x.en.map((w) => (many && !x.many ? chPluralEn(w) : w));
      return all.length > 1 ? `(${all.join('|')})` : all[0]; // each meaning is right
    }
    const w = many && !x.many ? chPluralEs(x.es) : x.es;
    if (!m[1]) return w;
    let det = chDetFor(m[1], x, many);
    if (CH_FEM_EL.includes(x.es) && !many && (det === 'la' || det === 'una')) det = det === 'la' ? 'el' : 'un';
    return `${det} ${w}`;
  });
}
// Every way to read a text with (a|b), [left out] and <shown, may be left out>. The first is the one to teach.
function chReadings(text) {
  const m = /\(([^()]*)\)/.exec(text);
  if (m) return m[1].split('|').flatMap((o) => chReadings(text.slice(0, m.index) + o + text.slice(m.index + m[0].length)));
  const o = /\[([^[\]]*)\]|<([^<>]*)>/.exec(text);
  if (!o) return [text];
  const put = (w) => chReadings(text.slice(0, o.index) + w + text.slice(o.index + o[0].length));
  return o[1] !== undefined ? put('').concat(put(o[1])) : put(o[2]).concat(put(''));
}
const chTidyEs = (t) => t.replace(/\s+/g, ' ').replace(/\s+([?!.,])/g, '$1').replace(/([¿¡])\s+/g, '$1').trim()
  .replace(/(^|\s)a el(?=\s)/g, '$1al').replace(/(^|\s)de el(?=\s)/g, '$1del')
  .replace(/(^|\s)y(?= h?i(?!e))/gi, '$1e').replace(/(^|\s)o(?= h?o)/gi, '$1u');
const chTidyEn = (t) => t.replace(/\s+/g, ' ').replace(/\s+([?!.,])/g, '$1').trim().replace(/\ba(?= (?:[aeio]|u(?!ni))(?!ne\b))/gi, (x) => (x === 'A' ? 'An' : 'an'));
// The tiles of a sentence: its words, without punctuation, small letters except names.
const CH_NAMES = /^(I|Luna|Moon|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday|Spanish|English|Italian|German|French|Chinese|Japanese)$/;
const chTilesOf = (t) => t.split(/(?<=[?!.]) /).flatMap((part) => part.replace(/[¿?¡!.,]/g, '').split(' ').filter(Boolean).map((w, i) => (i || CH_NAMES.test(w) ? w : w.charAt(0).toLowerCase() + w.slice(1))));
// Which verb a word belongs to, to offer its other forms: "tengo" -> [{ inf, track, i }]
let chFormIndex = null;
const CH_SENT_TRACKS = ['presente', 'preterito', 'imperfecto', 'futuro', 'condicional', 'subjuntivo', 'imperativo_aff'];
function chVerbOf(word) {
  if (!chFormIndex) {
    chFormIndex = new Map();
    CH_SENT_TRACKS.forEach((track) => chPeers(track).forEach((p) => p.forms.forEach((f, i) => {
      if (f[0].includes(' ')) return;
      if (!chFormIndex.has(f[0])) chFormIndex.set(f[0], []);
      chFormIndex.get(f[0]).push({ p, track, i });
    })));
  }
  return chFormIndex.get(word) || [];
}
const CH_EN_SWAP = { have: ['has'], has: ['have'], is: ['are'], are: ['is'], am: ['is'], was: ['is'], were: ['was'], will: ['would'], would: ['will'], had: ['have'], my: ['your'], your: ['my'], our: ['your'], his: ['my'], her: ['my'], their: ['my'], this: ['those'], that: ['these'], these: ['that'], those: ['this'], in: ['with'], on: ['with'], with: ['without'], without: ['with'], and: ['or'], or: ['and'], but: ['or'], because: ['but'], a: ['the'], an: ['the'], i: ['she'], he: ['we'], she: ['they'], we: ['I'], they: ['he'], me: ['them'], him: ['us'], us: ['me'], it: ['me'], them: ['me'], who: ['where'], where: ['who'], when: ['why'], what: ['who'], to: ['for'], from: ['to'], not: ['never'], very: ['more'], want: ['wants'], wants: ['want'], go: ['goes'], went: ['goes'], see: ['sees'], sees: ['see'], do: ['does'], does: ['do'], says: ['say'], saw: ['sees'], there: ['here'], here: ['there'] };
const CH_EN_VERBISH = /^(have|has|is|are|am|was|were|will|would|had|wants?|goe?s?|went|sees?|saw|do|does|says)$/i;
// Wrong words for a sentence, the most telling first (only one or two are used): the other gender or number, another person of the verb, another word of the
// same kind. Words that would also be right are taken out by CH.makeTiles.
function chSentenceWrong(tiles, row, es, you) {
  const out = [], lex = Object.keys(row).filter((k) => k !== 'W').map((k) => chLex(row[k])).filter(Boolean);
  const others = (x) => [...chLexCache.values()].filter((o) => o.adj === x.adj && o.noun === x.noun && !lex.some((l) => l.es === o.es || l.en.some((e) => o.en.includes(e))) && !/ /.test(o.es + o.en[0]));
  const near = lex.filter((x) => !x.plain).map((x) => {
    // from the same word list, so it fits the picture
    const cat = DEFAULT_NOUN_CATEGORIES.map((c) => c.nouns).concat(DEFAULT_ADJECTIVE_CATEGORIES.map((c) => c.adjectives)).find((l) => l.some((e) => e[1].replace(/^(el|la|los|las) /, '') === x.es));
    const pool = others(x).filter((o) => cat && cat.some((e) => e[1].replace(/^(el|la|los|las) /, '') === o.es));
    return pool.length ? chPick(pool) : null;
  }).filter(Boolean);
  const has = tiles.map((w) => w.toLowerCase()), fresh = (list) => chOnce(list).filter((w) => w && !has.includes(w.toLowerCase()));
  if (!es) {
    // first another form of the verb, then a word from the same list, then little words
    const verbs = [], small = [];
    tiles.forEach((w) => (CH_EN_SWAP[w.toLowerCase()] || []).forEach((x) => (CH_EN_VERBISH.test(w) ? verbs : small).push(x)));
    return fresh([...CH.shuffle(verbs).slice(0, 1), ...CH.shuffle([...near.map((o) => o.en[0]).slice(0, 1), ...CH.shuffle(small).slice(0, 1)]), ...CH.shuffle(small.concat(verbs)), ...CH.shuffle(['I', 'we', 'they', 'he'])]);
  }
  const forms = [];
  tiles.forEach((w) => {
    const low = w.toLowerCase(), kin = CH_DETS.find((k) => k.includes(low));
    if (kin && !['lo', 'su', 'sus'].includes(low)) {
      const at = kin.indexOf(low), flip = kin[at % 2 ? at - 1 : at + 1], many = kin[(at + 2) % 4];
      if (flip && flip !== low) out.push(flip);
      else if (many && many !== low) out.push(many);
    }
    const adj = lex.find((x) => x.adj && chAdjForms(x.es).includes(low));
    if (adj) {
      const f = chAdjForms(adj.es), at = f.indexOf(low);
      out.push(f[at % 2 ? at - 1 : at + 1] !== low ? f[at % 2 ? at - 1 : at + 1] : f[(at + 2) % 4]);
    }
    const v = chVerbOf(low)[0];
    if (v && !kin) {
      // another person; beside a "you" never the form of another "you"
      const people = [0, 1, 2, 3, 4, 5].filter((i) => i !== v.i && v.p.forms[i] && v.p.forms[i][0] !== low && !v.p.forms[i][0].includes(' ') && (!you || ![1, 2, 4, 5].includes(i)) && i !== 4);
      if (people.length) forms.push(v.p.forms[chPick(people)][0]);
    }
  });
  // first another person of the verb, then the wrong gender or number, or a word from the same list
  const best = fresh([...CH.shuffle(forms).slice(0, 1), ...CH.shuffle([...CH.shuffle(out).slice(0, 1), ...near.map((o) => o.es).slice(0, 1)]), ...forms, ...out, ...near.map((o) => o.es)]);
  // a short sentence: its verb in the infinitive, and little words it doesn't need
  return best.length > 3 ? best : fresh([...best, ...tiles.map((w) => chVerbOf(w.toLowerCase())[0]).filter((v) => v && v.p.row !== CH_HELPER_VERB).slice(0, 1).map((v) => v.p.row), ...CH.shuffle(['un', 'de', 'y']).slice(0, 2)]);
}
// All sentences of an integrated lesson, once each.
const chSentCache = {};
function chSentences(mix) {
  if (chSentCache[mix]) return chSentCache[mix];
  const out = [];
  (CH_SENTENCES[mix] || []).forEach(([level, en, es, slots, opt], n) => {
    const o = opt || {}, list = (t) => (Array.isArray(t) ? t : [t]);
    chSlotRows(slots).forEach((row) => {
      const read = (t, lang) => chOnce(list(t).flatMap((x) => chReadings(chFill(x, row, lang))).map((x) => (lang ? chTidyEs(x) : chTidyEn(x))));
      const E = read(en, false), S = read(es, true), tags = o.you ? CH_YOU_TAGS[o.you] : [];
      const item = { id: `s:${mix.slice(4)}:${S[0].toLowerCase().replace(/[¿?¡!.,]/g, '').replace(/ /g, '_')}${o.you === 'f' ? ':f' : ''}`, inf: `${mix}/${n}`, kind: 'sentence', mix, level, late: !!o.late, tense: o.t || 'presente', en: E[0], es: S[0], all: { en: E, es: S }, row, you: o.you, dir: o.dir, groups: [] };
      item.build = (dir) => {
        const toEs = dir === 'en2es', text = toEs ? S : E, first = chTilesOf(text[0]);
        // "you" in English: the Spanish shows who is meant; "su" is his, her, their or your
        const said = !toEs && o.said ? read(o.said, false).map((t) => ({ words: chTilesOf(t), note: { key: 'say_asQuestion', args: [E[0]] } })) : [];
        return { prompt: toEs ? E[0] : S[0], tags: toEs ? tags : [], correct: first, show: text[0], asides: said, variants: text.slice(1).map(chTilesOf).concat(said.map((a) => a.words)), must: chSentenceWrong(first, row, toEs, o.you).map((w) => [w]), wrong: [], note: o.note ? { key: 'say_' + o.note, args: [], once: true } : null };
      };
      out.push(item);
    });
  });
  return (chSentCache[mix] = out);
}
// One list of questions per part of the lesson, so mixed lessons can balance their parts.
function chLessonLists(l) {
  if (chItemCache[l.id]) return chItemCache[l.id];
  const upto = chTaught(chVerbRows().slice(0, l.upto * CH_PROG.groupSize));
  let lists;
  if (l.kind === 'verbs') lists = [chInfItems(chGroupRows(l.group), upto), chSelItems('presente', chGroupRows(l.group), upto).filter((i) => chPersonsOf(i.inf).includes(+i.id.split(':')[2]))];
  else if (l.kind === 'cut') lists = chReviewLists(l.covers, () => true);
  else if (l.kind === 'mix') lists = [chSentences(l.id)];
  else if (l.kind === 'words') {
    // a word that stands in both categories of a lesson is asked once and counts for both
    const by = new Map();
    lists = chLessonCats(l).map((c) => c.cat.items.map((i) => (by.has(i.id) ? void by.get(i.id).cats.push(i.cat) : (by.set(i.id, Object.assign({}, i, { cats: [i.cat] })), by.get(i.id)))).filter(Boolean));
  }
  else {
    const sel = chLessonSel(l);
    lists = sel.map(({ tense, rows }) => {
      const mates = sel.filter((x) => x.tense === tense).flatMap((x) => x.rows);
      const rivals = l.kind === 'compare' ? l.tenses.filter((t) => t !== tense) : tense === 'subjuntivo' ? ['presente'] : [];
      return chSelItems(tense, rows, mates.length >= 4 ? mates : upto, rivals.map((t) => CH_PROG.tenses[t].track));
    });
  }
  return (chItemCache[l.id] = lists);
}
// n questions: takes turns between the parts, uses every verb before repeating one, and
// prefers forms not answered correctly yet.
function chSample(lists, n) {
  const known = { has: (id) => seenBefore.has(id) };
  const seenBefore = new Set(lists.flat().filter(chItemKnown).map((i) => i.id));
  const queues = lists.map((items) => {
    const byVerb = new Map();
    CH.shuffle(items).forEach((i) => {
      const k = i.inf || i.id;
      if (!byVerb.has(k)) byVerb.set(k, []);
      byVerb.get(k).push(i);
    });
    const verbs = CH.shuffle([...byVerb.values()]);
    verbs.forEach((v) => v.sort((a, b) => known.has(a.id) - known.has(b.id)));
    // verbs with something new to practise come first
    verbs.sort((a, b) => known.has(a[0].id) - known.has(b[0].id));
    const q = [];
    for (let k = 0; verbs.some((v) => v[k]); k++) verbs.forEach((v) => v[k] && q.push(v[k]));
    return q;
  });
  const out = [];
  const seen = new Set();
  while (out.length < n && queues.some((q) => q.length))
    queues.forEach((q) => {
      while (q.length) {
        const i = q.shift();
        if (seen.has(i.id)) continue;
        if (out.length < n) {
          seen.add(i.id);
          out.push(i);
        }
        break;
      }
    });
  return out;
}
// Throwbacks, bosses and integrated lessons draw on lessons already finished: one list for each tense, one
// for infinitives and one for words, so every part has its share. `also`: a lesson that counts as finished.
// Of a verb or word lesson only what was answered there: a long lesson is done before everything in it was asked.
function chReviewLists(ids, also) {
  const by = {};
  const met = (l, list) => {
    const known = chDev() || !chTeaches(l) || (also && also(l)) ? [] : list.filter(chItemKnown);
    return known.length ? known : list;
  };
  ids.map(chLesson).filter((l) => l && !['throwback', 'time', 'cut'].includes(l.kind) && (chDev() || chLessonDone(l.id) || (also && also(l)))).forEach((l) => {
    const put = (k, list) => (by[k] = by[k] || []).push(...list);
    if (l.kind === 'verbs') chLessonLists(l).forEach((list, i) => put(l.tenses[i], met(l, list)));
    else put(l.kind === 'words' ? 'words' : l.kind === 'mix' ? 'sentences' : l.tenses.join('+'), met(l, chLessonLists(l).flat()));
  });
  return Object.values(by);
}
// Everything a learner has met on the way to a lesson.
function chBefore(l) {
  const out = new Set(), walk = (id) => out.has(id) || (out.add(id), chLesson(id).after.forEach(walk));
  l.after.forEach(walk);
  return [...out];
}
// The integrated lesson whose sentences a shortcut asks: the one that follows where the roads meet.
const chCutMix = (l) => chWorldById(l.world).forks.find((f) => f.cut === l.id).then.find((id) => chLesson(id).kind === 'mix');
// Sentences of the integrated lessons that come before a lesson.
const chOldSentences = (l) => chCurriculum().order.filter((id) => chLesson(id).kind === 'mix' && id !== l.id && (chLesson(id).worldN < l.worldN || chBefore(l).includes(id))).flatMap(chSentences).filter((i) => i.level > 1);
// The words that wrong answers may come from.
const chWordPool = () => ['nouns', 'adjectives', 'grammar'].flatMap((d) => CH.itemsFrom(CH_DECKS[d].kind, CH_DECKS[d].cats(), CH_DECKS[d].field));
function chLessonSession(l) {
  if (l.kind === 'verbs') {
    // what the verbs mean comes first, then their forms: one of every verb before a second of any
    const [inf, forms] = chLessonLists(l), size = chQuestionCount(l);
    const fresh = (list) => list.filter((i) => !chItemKnown(i));
    return chTopUp([...fresh(inf), ...chSample([fresh(forms)], size)].slice(0, size), [inf, forms], size);
  }
  if (l.kind === 'words') {
    const items = chLessonLists(l).flat(), size = chQuestionCount(l), fresh = items.filter((i) => !chItemKnown(i));
    if (items.length <= size) return fresh.length ? fresh : chSample([items], size);
    // words that a sentence on the road ahead uses come first
    const met = chSentenceWords(), used = (i) => (i.esAlts || []).some((w) => met.has(w.toLowerCase().replace(/^(el|la|los|las) /, '')));
    return chTopUp([...fresh.filter(used), ...fresh.filter((i) => !used(i))].slice(0, size), [items], size);
  }
  if (l.kind === 'mix') {
    // mostly its own sentences, and a few from earlier on the way so that nothing is forgotten
    const n = CH_ECON.questions.lesson, old = chOldSentences(l), few = old.length ? 5 : 0;
    return chSample([chSentences(l.id).filter((i) => i.level < 3)], n - few).concat(chSample([old], few));
  }
  if (l.kind === 'cut') {
    // half long sentences, half the words and forms of the roads it replaces
    const n = CH_ECON.shortcut.questions, mix = chCutMix(l), hard = chSample([chSentences(mix).filter((i) => i.level === 3 && !i.late)], 9);
    const more = chSample([chSentences(mix).filter((i) => i.level === 2 && !i.late)], 13 - hard.length);
    return hard.concat(more, chSample(chLessonLists(l), n - hard.length - more.length));
  }
  if (l.kind === 'throwback') {
    const { order, lessons } = chCurriculum();
    return chSample(chReviewLists(order.filter((id) => lessons[id].worldN <= l.upToWorld)), CH_ECON.questions.throwback);
  }
  return chSample(chLessonLists(l), l.kind === 'time' ? CH_ECON.questions.time : CH_ECON.questions.lesson);
}
// Fills a session up with questions already answered, so that it always has its full length.
const chTopUp = (news, lists, size) => (news.length >= size ? news : news.concat(chSample(lists.map((list) => list.filter((i) => !news.includes(i))), size - news.length)));
let chSentWords = null;
const chSentenceWords = () => chSentWords || (chSentWords = new Set(Object.keys(CH_SENTENCES).flatMap(chSentences).flatMap((i) => i.all.es.join(' ').toLowerCase().replace(/[¿?¡!.,]/g, '').split(' '))));
const chQuestionCount = (l) =>
  chTeaches(l) ? (chLessonProgress(l).need > 1 ? CH_SESSION_LONG : chLessonProgress(l).total) : l.kind === 'mix' ? CH_ECON.questions.lesson : l.kind === 'cut' ? CH_ECON.shortcut.questions : l.kind === 'throwback' ? CH_ECON.questions.throwback : Math.min(l.kind === 'time' ? CH_ECON.questions.time : CH_ECON.questions.lesson, chLessonIds(l).length);
const chLessonMode = (l) => (l.kind === 'time' || CH_IMMEDIATE.includes(l.id) || (l.kind === 'words' && l.cats.every((c) => chAnswerMode(c[0], c[1]) === 'immediate')) ? 'immediate' : 'build');

// ---- Bosses. Four kinds; none gives keys. Only the world boss opens something: the way into the next world. ----
const chBossDone = (id) => !!(chData.bosses[id] && chData.bosses[id].defeated);
function chWorldInfo(w) {
  const done = (id) => chLessonDone(id);
  const requiredDone = w.route.filter(done).length;
  // The checkpoint boss waits at the end of a side trip: an optional encounter about this world so far.
  const after = w.ends.find((e) => e.id === `cp3:${w.id}`).after;
  const mini = { id: `cp3:${w.id}`, kind: 'mini', world: w.id, lessons: w.route.concat(w.side), after, appears: chDev() || !!chData.opened[`cp3:${w.id}`] || done(after), defeated: chBossDone(`cp3:${w.id}`) };
  const reqDone = w.route.every(chPassed); // by the roads or by the shortcuts
  const final = { id: `wb3:${w.id}`, kind: 'final', world: w.id, lessons: w.route, appears: chDev() || reqDone || !!chData.opened[`wb3:${w.id}`], defeated: chBossDone(`wb3:${w.id}`) };
  return { w, unlocked: chWorldOpen(w), required: w.route.length, requiredDone, bypassed: w.route.filter(chBypassed).length, optional: w.side.length, optionalDone: w.side.filter(done).length, mini, final, reqDone, complete: final.defeated };
}
const chWorldsDone = () => chWorlds().filter((w) => chWorldInfo(w).complete).length;
const chTensesDone = () => CH_PROG.order.filter((t) => CH_PROG.tenses[t].finishedBy && chLessonDone(CH_PROG.tenses[t].finishedBy));
function chBosses() {
  const out = [];
  const { order, lessons } = chCurriculum();
  chWorlds().forEach((w) => {
    const inf = chWorldInfo(w);
    out.push(inf.mini);
    out.push(inf.final);
  });
  const every = CH_PROG.regionalEvery;
  for (let k = 1; k * every <= chGroupCount(); k++) {
    const groups = Array.from({ length: every }, (_, i) => (k - 1) * every + 1 + i);
    const ls = groups.map((g) => `verbs:${g}`);
    const id = `rg3:${k}`;
    out.push({ id, kind: 'regional', k, groups, world: lessons[ls[ls.length - 1]].world, near: ls[ls.length - 1], lessons: ls, appears: chDev() || ls.every(chLessonDone), defeated: chBossDone(id) });
  }
  const done = chDev() ? CH_PROG.order.filter((t) => CH_PROG.tenses[t].finishedBy) : chTensesDone();
  const total = CH_PROG.order.filter((t) => CH_PROG.tenses[t].finishedBy).length;
  const open = chWorlds().filter(chWorldOpen);
  for (let m = 1; m * CH_PROG.roamingEvery <= total; m++) {
    const id = `rm3:${m}`;
    const appears = done.length >= m * CH_PROG.roamingEvery;
    if (!appears) continue;
    const tenses = done.slice(0, m * CH_PROG.roamingEvery);
    // it wanders: its world and spot change as the learner finishes more lessons
    const seed = chHash(id + ':' + order.filter(chLessonDone).length);
    out.push({ id, kind: 'roaming', m, tenses: ['presente'].concat(tenses), world: open[seed % open.length].id, seed, lessons: order.filter((i) => !lessons[i].optional && lessons[i].tenses.length && lessons[i].tenses.every((t) => t === 'presente' || tenses.includes(t))), appears: true, defeated: chBossDone(id) });
  }
  return out;
}
const chBossById = (id) => chBosses().find((b) => b.id === id);
const chBossesAvailable = () => chBosses().filter((b) => b.appears);
const chBossTitle = (b) => {
  const w = chWorldById(b.world);
  if (b.kind === 'mini') return `${chs('miniBoss')}: ${chName(w.name)}`;
  if (b.kind === 'final') return `${chs('worldBoss')}: ${chName(w.name)}`;
  return b.kind === 'regional' ? `${chs('regionalBoss')} ${b.k}` : `${chs('crossBoss')} ${b.m}`;
};
const chBossIcon = (b) => (b.kind === 'mini' ? chWorldById(b.world).theme.mini : b.kind === 'final' ? chWorldById(b.world).theme.final : b.kind === 'regional' ? '\uD83D\uDEE1\uFE0F' : '\uD83D\uDC09');
function chBossItems(b) {
  const n = CH_ECON.boss[b.kind].questions;
  // whoever came by a shortcut is asked about what the shortcut asked
  if (b.kind !== 'regional') return chSample(chReviewLists(b.lessons, (l) => chBypassed(l.id)), n);
  // Regional: these five groups, in every tense whose lessons are finished.
  const verbs = new Set(b.groups.flatMap((g) => chGroupRows(g).map((r) => r[0])));
  const all = chReviewLists(chCurriculum().order.filter((i) => !chLesson(i).optional));
  return chSample(all.map((list) => list.filter((i) => verbs.has(i.inf))).filter((x) => x.length), n);
}
// What is open right now: used to tell the learner what a session unlocked.
function chSnapshot() {
  const { order } = chCurriculum();
  return {
    avail: new Set(order.filter((id) => chLessonStatus(id).state !== 'locked' && !chBypassed(id) && chLesson(id).kind !== 'cut')),
    keys: new Set(Object.keys(CH_PROG.keys).filter(chKeyEarned)),
    worlds: new Set(chWorlds().filter(chWorldOpen).map((w) => w.id)),
    bosses: new Set(chBossesAvailable().map((b) => b.id)),
  };
}
function chNews(before, result) {
  const after = chSnapshot();
  after.keys.forEach((k) => !before.keys.has(k) && result.keys.push(chName(CH_PROG.keys[k])));
  // only what lies ahead: a won world opens everything that was left behind in it, which is no news
  after.avail.forEach((id) => !before.avail.has(id) && !chBossDone(`wb3:${chLesson(id).world}`) && result.unlocked.push(chName(chLesson(id))));
  after.worlds.forEach((id) => !before.worlds.has(id) && result.notes.push(chs('worldOpened', chName(chWorldById(id).name))));
  after.bosses.forEach((id) => !before.bosses.has(id) && result.bosses.push(id));
}

// ---- Words (nouns, adjectives, grammar), by category. Progress is saved per category. ----
const chCatCache = {};
const chCategories = (deck) => chCatCache[deck] || (chCatCache[deck] = chReadCategories(deck));
function chReadCategories(deck) {
  const cfg = CH_DECKS[deck];
  const cats = cfg.cats();
  const rank = (c) => {
    const i = CH_ORDER[deck].indexOf(c.key);
    return i < 0 ? 1000 : i;
  };
  const sorted = cats.map((c, i) => [c, i]).sort((a, b) => rank(a[0]) - rank(b[0]) || a[1] - b[1]).map((x) => x[0]);
  return sorted.map((c) => {
    const seen = new Set();
    const items = [];
    c[cfg.field].forEach((e) => {
      const id = `${cfg.kind}:${e[0]}|${e[1]}`;
      if (seen.has(id)) return;
      seen.add(id);
      items.push(Object.assign(chWordItem(id, cfg.kind, e, [c.key]), { cat: [deck, c.key] }));
    });
    return { key: c.key, title: c.title, emoji: c.emoji, items };
  });
}
function chCatProgress(deck, cat) {
  const done = new Set(chDoneSet(deck, cat.key));
  const n = cat.items.filter((i) => done.has(i.id)).length;
  return { done: n, total: cat.items.length, complete: cat.items.length > 0 && n >= cat.items.length };
}
// Answer mode for word categories. Verb lessons set their own (see CH_IMMEDIATE).
const CH_MODES = { wordImmediateFrom: 28 }; // the less common categories, from the 29th on
function chAnswerMode(deck, key) {
  const at = chCategories(deck).findIndex((c) => c.key === key);
  return at >= 0 && at >= CH_MODES.wordImmediateFrom ? 'immediate' : 'build';
}
// ---- Opening a lesson ----
// Correct answers are saved as they happen, so losing a session never loses learning.
function chVerbRun(saveTo) {
  const run = { xp: {}, fresh: 0, before: null };
  run.reset = () => {
    run.xp = {};
    run.fresh = run.asked = 0;
    run.before = chSnapshot();
  };
  run.onCorrect = (item) => {
    if (/^cut:/.test(saveTo)) return void run.asked++; // a shortcut proves knowledge, but finishes no other lesson
    if (item.cat) { // a word: saved in its category; words earn coins, not tense XP
      if (chItemKnown(item)) return;
      (item.cats || [item.cat]).map((c) => chDoneSet(c[0], c[1])).forEach((list) => list.includes(item.id) || list.push(item.id));
      run.fresh++;
      return chSave();
    }
    const t = item.kind === 'sentence' ? item.tense : item.kind === 'infinitive' ? 'inf' : chTenseOfItem(item.id);
    const isNew = !chItemKnown(item);
    run.xp[t] = (run.xp[t] || 0) + (isNew ? CH_ECON.xp.firstCorrect : CH_ECON.xp.repeat);
    if (isNew) {
      run.fresh++;
      if (item.kind === 'sentence') chDoneSet('sentences', item.mix).push(item.id);
      else {
        chDoneSet('verbs', saveTo).push(item.id);
        chKnown().add(item.id);
      }
      chSave();
    }
  };
  run.bank = (bonus, tenses) => {
    if (bonus) tenses.forEach((t) => (run.xp[t] = (run.xp[t] || 0) + Math.max(1, Math.round(bonus / tenses.length))));
    let sum = 0;
    Object.keys(run.xp).forEach((t) => {
      chData.xp[t] = chXp(t) + run.xp[t];
      sum += run.xp[t];
    });
    run.xp = {};
    return sum;
  };
  return run;
}
function chOpenLesson(id) {
  const st = chLesson(id) && chLessonStatus(id);
  if (!st || st.state === 'locked') return null;
  const l = st.l;
  const cut = l.kind === 'cut' ? chCutState(id) : null;
  if (cut && cut.price) {
    if (chCoins() < cut.price) return null;
    chAddCoins(-cut.price);
    chSave();
  }
  const run = chVerbRun(l.id);
  let was = st.progress;
  const timed = l.kind === 'time';
  const meta = {
    deck: 'verbs',
    lesson: l.id,
    mode: timed ? 'time' : 'normal',
    seconds: timed ? CH_ECON.timeAttackSeconds : 0,
    answerMode: chLessonMode(l),
    returnTo: 'map',
    tutorial: l.id === chCurriculum().order[0],
    title: `${chLessonEmoji(l)} ${chName(l)}`,
    makeSession: () => {
      run.reset();
      was = chLessonProgress(l);
      return { items: chLessonSession(l), pool: chWordPool(), fallback: [] };
    },
    onCorrect: run.onCorrect,
    // From the first mistake on, walking out of a shortcut is a failed try.
    onWrong: cut && !cut.revision ? () => {
      (chData.cuts[id] || (chData.cuts[id] = {})).risk = true;
      chSave();
    } : undefined,
    onLeave: cut && !cut.revision ? () => chData.cuts[id] && chData.cuts[id].risk && chCutFailed(id) : undefined,
    onFinish: (s, won, info) => {
      const result = { xp: 0, coins: 0, keys: [], unlocked: [], bosses: [], notes: [], won };
      let fresh = run.fresh;
      if (cut && !cut.revision) {
        if (won) {
          delete chData.cuts[id];
          l.covers.forEach((x) => chLessonDone(x) || (chData.skipped[x] = true));
          result.notes.push(chs('cutWon'));
        } else {
          chCutFailed(id);
          const now = chCutState(id);
          result.notes.push(now.left ? chs('cutOneLeft') : chs('cutShut', now.price));
        }
      }
      if (won) delete chData.skipped[id]; // played after all
      if (won && !l.optional) chData.last = id; // the road being walked, so the map can suggest where it goes on
      if (won) {
        const rec = chData.lessons[l.id] || (chData.lessons[l.id] = { done: false, count: 0 });
        rec.count = (rec.count | 0) + 1;
        rec.done = rec.done || rec.count >= was.need;
      }
      // the star: everything in it answered correctly, and a session without a mistake
      if (won && chTeaches(l) && s.wrong === 0 && chLessonProgress(l).complete && chLessonProgress(l).done >= chLessonProgress(l).total) chData.mastered[l.id] = true;
      const p = chLessonProgress(l);
      const newly = p.complete && !was.complete;
      if (newly && cut) fresh = run.asked;
      result.xp = run.bank((newly && l.kind !== 'words' ? CH_ECON.xp.lessonBonus : 0) + run.asked * (newly ? CH_ECON.xp.firstCorrect : CH_ECON.xp.repeat), l.tenses.length ? l.tenses : ['presente']);
      if (won) {
        const base = timed ? CH_ECON.coins.timeAttack : CH_ECON.coins.session;
        result.coins = Math.round(base * (was.complete ? CH_ECON.coins.replayFactor : 1)) + fresh * CH_ECON.coins.perNewCorrect;
        if (timed) result.coins += Math.floor((info.secondsLeft || 0) / 10) * CH_ECON.coins.timeBonusPer10s;
      }
      if (newly) result.coins += CH_ECON.coins.lessonBonus;
      chAddCoins(result.coins);
      if (s.best > (chData.best.verbs || 0)) chData.best.verbs = s.best;
      result.complete = p.complete;
      result.newlyComplete = newly;
      result.progress = p;
      result.mastered = p.mastered && !was.mastered;
      chNews(run.before, result);
      chSave();
      meta.result = result;
    },
  };
  return meta;
}
function chOpenBoss(b) {
  const cfg = CH_ECON.boss[b.kind];
  const run = chVerbRun('boss');
  const meta = {
    deck: 'verbs',
    mode: 'boss',
    bossId: b.id,
    seconds: cfg.seconds,
    returnTo: 'map',
    title: `${chBossIcon(b)} ${chBossTitle(b)}`,
    makeSession: () => {
      run.reset();
      return { items: chBossItems(b), pool: chWordPool(), fallback: [] };
    },
    onCorrect: run.onCorrect,
    onFinish: (s, won, info) => {
      const result = { xp: 0, coins: 0, keys: [], unlocked: [], bosses: [], notes: [], boss: true, won };
      const first = !chBossDone(b.id);
      const f = first ? 1 : CH_ECON.coins.replayFactor;
      const tenses = Object.keys(run.xp);
      result.xp = run.bank(won ? Math.round(cfg.xp * f) : 0, tenses.length ? tenses : ['presente']);
      if (won) {
        result.coins = Math.round(cfg.coins * f) + Math.floor((info.secondsLeft || 0) / 10) * CH_ECON.coins.timeBonusPer10s;
        chAddCoins(result.coins);
        chData.bosses[b.id] = { defeated: true, count: ((chData.bosses[b.id] && chData.bosses[b.id].count) || 0) + 1 };
        if (first && b.kind === 'final') result.notes.push(chs('worldComplete', chName(chWorldById(b.world).name)));
      }
      if (s.best > (chData.best.verbs || 0)) chData.best.verbs = s.best;
      chNews(run.before, result);
      chSave();
      meta.result = result;
    },
  };
  return meta;
}

// ---- Adventure worlds: settings and drawing. Nothing here decides what is open or finished. ----
// flank: what stands beside the gateway into this land; areas: the names of its three areas.
const CH_THEMES = {
  medieval: { en: 'Medieval Kingdom', es: 'Reino medieval', emoji: '\uD83C\uDFF0', hue: 120, path: '#ead9ae', edge: '#a98d58', arch: ['#c5c2ba', '#5b78b5'], flank: ['tower', 'tower'], big: ['mountain', 'castle', 'tower'], mini: '\uD83D\uDDE1\uFE0F', final: '\uD83D\uDC32', areas: [['The Village Green', 'La aldea'], ['The Royal Forest', 'El bosque real'], ['Dragon Keep', 'Fortaleza del dragón']] },
  pirate: { en: 'Pirate Archipelago', es: 'Archipiélago pirata', emoji: '\uD83C\uDFF4\u200D\u2620\uFE0F', hue: 190, path: '#fff3cf', edge: '#b08a4a', arch: ['#a9743f', '#6d4a26'], flank: ['lighthouse', 'palm', 'palm', 'barrel', 'crate', 'palm'], big: ['ship', 'tower', 'mountain'], mini: '\uD83E\uDD9C', final: '\uD83D\uDC19', areas: [['The Harbour', 'El puerto'], ['Treasure Cove', 'Cala del tesoro'], ['The Cursed Fortress', 'La fortaleza maldita']] },
  prehistoric: { en: 'Prehistoric Wilderness', es: 'Naturaleza prehistórica', emoji: '\uD83E\uDD96', hue: 85, path: '#e4d1a2', edge: '#8d7443', arch: ['#ece3cd', '#9c8a62'], flank: ['bigtree', 'bigtree', 'bigfern', 'bigfern', 'fern', 'fern'], big: ['volcano', 'mountain'], mini: '\uD83E\uDDA3', final: '\uD83E\uDD96', areas: [['Fern Valley', 'Valle de helechos'], ['Volcano Ridge', 'Cresta del volcán'], ['Mammoth Plains', 'Llanuras de mamuts']] },
  steampunk: { en: 'Steampunk Empire', es: 'Imperio steampunk', emoji: '\u2699\uFE0F', hue: 28, path: '#f0e2c4', edge: '#7a5a34', arch: ['#b27a35', '#5e3a22'], flank: ['mountain', 'mountain', 'factory', 'airship'], big: ['factory', 'airship', 'tower'], mini: '\uD83D\uDE82', final: '\uD83E\uDD16', areas: [['Gear Town', 'Ciudad engranaje'], ['Airship Docks', 'Muelles de dirigibles'], ['Clockwork Citadel', 'Ciudadela mecánica']] },
  scifi: { en: 'Sci-Fi Frontier', es: 'Frontera espacial', emoji: '\uD83D\uDE80', hue: 265, path: '#e2dcff', edge: '#5d4f95', arch: ['#dfe6f5', '#5d4f95'], flank: ['mesa', 'mesa', 'rocket', 'dome'], big: ['dome', 'rocket', 'mountain'], mini: '\uD83D\uDEF0\uFE0F', final: '\uD83D\uDC7D', areas: [['Landing Site', 'Zona de aterrizaje'], ['Crystal Plain', 'Llanura de cristal'], ['Star Station', 'Estación estelar']] },
  forest: { en: 'Enchanted Forest', es: 'Bosque encantado', emoji: '\uD83E\uDDDA', hue: 150, path: '#efe3bd', edge: '#7c6a45', arch: ['#7d5230', '#39804e'], flank: ['bigtree', 'bigtree', 'pine', 'pine', 'bigtree', 'bigtree'], big: ['bigtree', 'mountain'], mini: '\uD83E\uDD89', final: '\uD83E\uDD84', areas: [['Mushroom Glade', 'Claro de setas'], ['Fairy Hollow', 'Valle de las hadas'], ['The Elder Tree', 'El árbol anciano']] },
  desert: { en: 'Desert Kingdom', es: 'Reino del desierto', emoji: '\uD83C\uDFDC\uFE0F', hue: 42, path: '#fff0c9', edge: '#b5853f', arch: ['#dcb168', '#a8742f'], flank: ['mesa', 'mesa', 'ruin', 'pyramid'], big: ['pyramid', 'ruin'], mini: '\uD83E\uDD82', final: '\uD83D\uDC0D', areas: [['The Oasis', 'El oasis'], ['Sand Bazaar', 'Bazar de arena'], ['Sun Pyramid', 'Pirámide del sol']] },
  ancient: { en: 'Ancient Civilisations', es: 'Civilizaciones antiguas', emoji: '\uD83C\uDFDB\uFE0F', hue: 18, path: '#f2ead2', edge: '#8f8460', arch: ['#e2dccd', '#b0a588'], flank: ['ruin', 'ruin', 'pyramid', 'mountain'], big: ['pyramid', 'ruin', 'mountain'] },
  cosmic: { en: 'Cosmic Realm', es: 'Reino cósmico', emoji: '\uD83C\uDF0C', hue: 290, path: '#d9d4ff', edge: '#2d2960', arch: ['#8c7bff', '#ffd23f'], flank: ['planet', 'planet', 'crystal', 'crystal'], big: ['planet', 'rocket'] },
  sea: { en: 'Underwater World', es: 'Mundo submarino', emoji: '\uD83D\uDC20', hue: 200, path: '#f3e6bf', edge: '#3f7189', arch: ['#ef9aa3', '#2f6f9c'], flank: ['palm', 'lighthouse', 'boat', 'palm', 'dune', 'dune'], big: ['ruin', 'ship'], mini: '\uD83E\uDD80', final: '\uD83E\uDD88', areas: [['Coral Gardens', 'Jardines de coral'], ['Kelp Forest', 'Bosque de algas'], ['Sunken Palace', 'Palacio hundido']] },
};
// ---- The lands ----
// Every world has a shape of its own, planned by hand. Only looks: the curriculum decides what is taught where
// and what follows what; a place it has and this plan doesn't is put on the road by itself (chAtlas).
//
// Everything is written as x, n, x, n ...: x from the middle of the land, n northward from its entrance.
//   signs           where the names of the three areas are written
//   tall            how far it is to the next gateway;  ox: how far the land lies to the right
//   at              where each place is;  via: bends in the road between two places ('in', 'boss', 'out' too)
//   square          up to this height the roads are streets with corners
//   sea             the water (or space) round it, from south to north;  shoal: shallow water along the coast
//   shore, cliff, drop   the beach, and the edge of the land: its colours and height
//   L, R            the left and right coast, from south to north. Lands that follow each other are one continent;
//                   start and end say where a continent begins and ends.  isles: more land, as closed shapes
//   split           the two lines, west to east, where one area ends and the next begins
//   areas           ground, patch: colours;  bag: small scenery and how often;  big: large scenery;
//                   full: how much of the ground is used
//   forms           lake { p, c, isles }   river { p, w, c }    high { p, h, top, side } high ground with cliffs
//                   wood { p, g, bag, floor } closely planted   ridge { p, s, k } a range along a line
//                   zone { p, c, bag }     other country        rail, line { p, c, w }   dent { x, n, r } a crater
//                   gear { x, n, r }       a cogwheel in the ground
//   set             landmarks: [symbol, x, n, size];  adrift: what floats in the sea
//   gate            the building behind the boss; the road runs through it
//   deck            what bridges are made of: [side, floor, planks];  stones: shortcuts cross water on these
const CH_LANDS = {
  // The river valley: a village by the sea, a castle in a lake with a forest beside it, and a pass into the mountains.
  w1: {
    signs: [[-180, 220], [340, 800], [180, 1470]],
    tall: 3040, ox: 0, start: true, end: true, sea: ['#7cc3de', '#6fb8d6', '#62b4cd'], shoal: '#bfe6ee', shore: '#efe0b0', cliff: ['#b98f5f', '#94704a'], drop: 26,
    at: { 'words:subject': [-80, 60], 'verbs:1': [-275, 216], 'words:articles': [-34, 458], 'words:family': [-384, 583], 'words:connectors': [-533, 794], 'verbs:2': [302, 435], 'words:basic': [622, 817], 'cut:1a': [-49, 833], 'mix:1a': [-10, 1176], 'words:people': [-533, 443], 'chest:1a': [-728, 435],
      'words:food': [-306, 1324], 'words:greetings': [-556, 1433], 'words:numbers': [-673, 1698], 'verbs:3': [403, 1293], 'verbs:4': [154, 1511], 'pres-reg': [427, 1730], 'cut:1b': [-150, 1574], 'prog-reg': [21, 1971], 'mix:1b': [-190, 2104], 'wb3:w1': [13, 2330], 'pres-irr': [341, 1488], 'cp3:w1': [887, 1566], 'words:age': [-525, 1199], 'chest:1b': [-743, 1199] },
    via: { 'in>words:subject': [-70, -60], 'words:articles>words:family': [-140, 690], 'verbs:2>words:basic': [610, 790], 'words:basic>mix:1a': [600, 1240, 330, 1340], 'words:connectors>mix:1a': [-420, 1200, -170, 1240], 'words:numbers>prog-reg': [-500, 2090, -170, 2110], 'pres-reg>prog-reg': [420, 2080] },
    L: [0, -330, -330, -300, -640, -190, -740, 0, -600, 110, -560, 180, -690, 280, -980, 330, -1180, 510, -1340, 640, -1270, 800, -1100, 900, -1130, 1080, -1250, 1230, -1060, 1360, -870, 1430, -760, 1540, -880, 1660, -1080, 1740, -1190, 2000, -980, 2230, -1100, 2480, -900, 2740, -560, 2880, -300, 3060, 20, 3200],
    R: [330, -270, 560, -110, 800, 60, 1010, 10, 1110, 120, 970, 240, 730, 270, 700, 400, 900, 480, 1190, 640, 1450, 750, 1490, 900, 1290, 1010, 1060, 1130, 1100, 1300, 1010, 1520, 1200, 1740, 1280, 2050, 1060, 2240, 1200, 2450, 960, 2700, 560, 2860, 310, 3060],
    isles: [[-980, 60, 95], [-1120, -60, 45], [1290, 420, 80], [1400, 330, 40], [-1130, 1560, 60], [-1300, 1500, 85], [1330, 1420, 70]],
    split: [[-1700, 380, -900, 430, -480, 540, -150, 620, 60, 740, 260, 620, 500, 540, 900, 500, 1700, 480], [-1700, 1520, -900, 1500, -560, 1470, -200, 1400, 200, 1420, 560, 1330, 900, 1440, 1700, 1460]],
    areas: [
      { ground: '#abd48e', patch: '#9bcb7d', full: 0.42, bag: { tree: 3, bush: 4, flowers: 5, hay: 2 }, big: ['greens', 'tree'], often: 0.1 },
      { ground: '#93c67d', patch: '#84b970', full: 0.45, bag: { tree: 5, pine: 3, bush: 3, flowers: 3, log: 1, deer: 0.5 }, big: ['bigtree'], often: 0.08 },
      { ground: '#b5ad9b', patch: '#a69d8b', full: 0.42, bag: { rock: 6, crag: 3, deadtree: 4, bone: 1, bush: 1 }, big: ['crag'], often: 0.14 },
    ],
    forms: [
      { is: 'river', p: [980, 1590, 900, 1420, 760, 1250, 620, 1160, 500, 1050], w: 44, c: '#6fb8d6' },
      { is: 'river', p: [260, 900, 120, 740, -30, 650, -170, 600, -270, 470, -400, 350, -540, 270, -760, 170], w: 54, c: '#6fb8d6' },
      { is: 'lake', p: [230, 890, 330, 830, 470, 850, 550, 960, 530, 1100, 430, 1200, 290, 1180, 200, 1050], c: '#6fb8d6', isles: [[310, 960, 400, 930, 465, 1000, 420, 1080, 320, 1070]] },
      { is: 'wood', p: [-930, 500, -640, 500, -470, 640, -250, 640, -120, 880, 0, 880, 170, 1000, 190, 1220, 20, 1260, -160, 1380, -340, 1400, -600, 1470, -820, 1330, -1000, 1180, -1110, 800], g: 58, bag: { pine: 8, tree: 6, bigtree: 0.5 }, floor: '#6f9f5d' },
      { is: 'wood', p: [830, 580, 1040, 680, 1140, 940, 980, 1110, 830, 1060, 800, 800], g: 62, bag: { tree: 6, pine: 2 }, floor: '#7fae69' },
      { is: 'high', p: [-290, 2330, -20, 2230, 330, 2310, 430, 2600, 330, 2790, 60, 2860, -280, 2790, -400, 2600], h: 54, top: '#c4bcab', side: '#8d8474' },
      { is: 'ridge', p: [-1010, 1700, -1010, 2080, -860, 2420, -560, 2700], s: ['mountain'], k: [1, 1.45] },
      { is: 'ridge', p: [-360, 1720, -330, 1990], s: ['mountain'], k: [0.85, 1.05] },
      { is: 'ridge', p: [90, 1500, 70, 1740, 60, 1950], s: ['mountain'], k: [0.66, 0.8] },
      { is: 'ridge', p: [1040, 1720, 860, 1960, 900, 2260, 740, 2560, 500, 2760], s: ['mountain'], k: [0.95, 1.5] },
    ],
    set: [['well', 70, 440, 1.1], ['cottage', 180, 330, 1.2], ['cottage', 250, 450, 1.15], ['house', 170, 540, 1.1], ['stall', 130, 420], ['cottage', -330, 330, 1.2], ['house', -60, 80, 1.1], ['cottage', -190, 160, 1.1], ['windmill', -470, 230, 1.2], ['windmill', 520, 380, 1.25], ['field', 420, 210, 1.2], ['field', 590, 130, 1], ['greens', 250, 60, 1.2], ['field', -430, 40, 1.1], ['fence', 330, 300], ['hay', 380, 330, 1.1], ['hay', 520, 240], ['pier', 150, -300, 1.2], ['boat', 280, -370, 1.2], ['boat', -880, 210, 1.1], ['castle', 390, 965, 0.8], ['boat', 480, 1130, 0.6], ['deer', -330, 1120, 1.1], ['hut', -120, 1030, 1.1], ['log', 130, 1080, 1.2], ['deer', 700, 800, 1.1], ['tower', 1010, 860, 0.9], ['lighthouse', 1370, 870, 1.1], ['cottage', 940, 120, 1.1], ['windmill', -1180, 660, 1.1], ['log', -420, 880, 1.1], ['nest', -190, 2620, 1.2], ['fire', -30, 2640, 1.2], ['fire', 210, 2640, 1.2], ['bone', 260, 2470, 1.3], ['crag', -300, 2560, 1.3], ['crag', 350, 2650, 1.3], ['nest', 640, 2100, 1.1], ['tower', -700, 2160, 0.9]],
    adrift: { boat: 3, searock: 1 }, gate: ['keep', 1.12], deck: ['#8d8474', '#cfc8b8', '#b0a898'],
  },
  // A true archipelago: a crescent harbour, a broken ring of islands round a lagoon, a tentacle of land and the claw of the fortress.
  w2: {
    signs: [[-425, 385], [-170, 850], [-345, 1742]],
    tall: 3370, ox: 50, sea: ['#58bcd3', '#55c0d6', '#3f87a0'], shoal: '#a6e4e6', shore: '#f3e2ab', cliff: ['#c79f66', '#9d7747'], drop: 18, rough: 11,
    at: { 'verbs:5': [-60, 400], 'words:possessives': [330, 560], 'pret-reg': [200, 880], 'words:home': [-290, 1130], 'words:size': [-380, 1430], 'verbs:6': [350, 1290], 'pret-irr1': [420, 1560], 'cut:2a': [20, 1310], 'mix:2a': [40, 1740], 'words:colours': [-570, 1010], 'chest:2a': [-830, 1080], 'tb-1': [480, 1050], 'cp3:w2': [730, 980],
      'words:animals': [-280, 1950], 'words:demonstratives': [-480, 2210], 'verbs:7': [400, 1850], 'pret-irr2': [650, 2070], 'verbs:8': [430, 2320], 'cut:2b': [60, 2080], 'pret-mix': [-60, 2470], 'mix:2b': [230, 2650], 'wb3:w2': [0, 2930], 'pres-stem': [700, 1730], 'prog-irr': [960, 1850], 'chest:2b': [1020, 2110] },
    via: { 'in>verbs:5': [30, 150], 'verbs:5>words:possessives': [150, 380], 'words:possessives>pret-reg': [370, 730], 'verbs:8>pret-mix': [200, 2470], 'words:demonstratives>pret-mix': [-330, 2400], 'mix:2b>wb3:w2': [240, 2850] },
    isles: [[-210, 350, -50, 280, 190, 280, 420, 390, 500, 580, 470, 780, 350, 970, 170, 1010, 60, 930, 80, 800, 210, 740, 230, 620, 170, 530, 20, 500, -160, 490], [390, 1010, 500, 960, 650, 900, 810, 900, 850, 1010, 720, 1090, 540, 1140, 400, 1130],
      [-190, 1040, -170, 1150, -220, 1280, -270, 1400, -260, 1520, -350, 1590, -490, 1550, -510, 1400, -450, 1230, -410, 1080, -320, 1010], [240, 1220, 350, 1170, 460, 1210, 530, 1340, 550, 1530, 490, 1670, 350, 1680, 290, 1580, 340, 1440, 270, 1350], [-60, 1310, 0, 1240, 90, 1270, 100, 1350, 20, 1390], [-110, 1710, -40, 1640, 90, 1630, 190, 1700, 180, 1810, 60, 1860, -80, 1830],
      [-690, 960, -560, 910, -460, 990, -510, 1100, -700, 1160, -860, 1190, -960, 1100, -890, 990, -780, 1000], [-180, 1890, -180, 2010, -300, 2090, -380, 2170, -390, 2300, -500, 2330, -610, 2240, -550, 2090, -430, 2000, -390, 1880, -280, 1840], [300, 1820, 380, 1750, 520, 1780, 640, 1900, 760, 1990, 780, 2130, 670, 2260, 550, 2390, 410, 2430, 320, 2350, 370, 2240, 490, 2180, 540, 2090, 500, 2000, 400, 1950, 310, 1920],
      [600, 1700, 700, 1630, 860, 1700, 1030, 1770, 1110, 1940, 1130, 2140, 1020, 2210, 910, 2110, 900, 1960, 800, 1830, 670, 1810], [-10, 2090, 50, 2010, 130, 2050, 130, 2130, 50, 2160], [-190, 2460, -100, 2370, 30, 2390, 60, 2490, -40, 2560, -150, 2550],
      [110, 2580, 220, 2540, 340, 2600, 400, 2780, 350, 3000, 200, 3130, -60, 3160, -300, 3070, -410, 2890, -400, 2710, -310, 2600, -220, 2640, -260, 2770, -190, 2850, -80, 2810, 40, 2830, 120, 2760], [-560, 410, -420, 440, -290, 400, -300, 330, -430, 300, -560, 340], [-290, 870, -170, 890, -50, 860, -50, 790, -170, 770, -290, 800], [-470, 1760, -340, 1790, -220, 1750, -220, 1680, -340, 1660, -470, 1690], [950, 460, 95], [1090, 380, 45], [-870, 1770, 95], [-1010, 1840, 50], [-830, 2600, 80], [890, 2690, 85], [1030, 2600, 45], [-1020, 640, 70], [1060, 1420, 75], [-1100, 2240, 90], [-1180, 1330, 60]],
    split: [[-1700, 720, -700, 700, -170, 740, -20, 780, 60, 1060, 260, 1100, 700, 860, 1700, 840], [-1700, 1680, -600, 1660, -230, 1670, -180, 1880, 40, 1900, 300, 2280, 1700, 2260]],
    areas: [
      { ground: '#c3d790', patch: '#b4cb80', full: 0.6, bag: { barrel: 3, crate: 5, palm: 3, hut: 1 }, big: ['hut'], often: 0.08 },
      { ground: '#a9d07f', patch: '#9ac471', full: 0.85, bag: { palm: 9, bush: 3, rock: 1, shell: 1 }, big: ['palm'], often: 0.05 },
      { ground: '#a5a58c', patch: '#96967e', full: 0.75, bag: { rock: 5, deadtree: 4, cannon: 1, bone: 1 }, big: ['deadtree'], often: 0.05 },
    ],
    forms: [],
    set: [['tavern', 70, 330, 1.05], ['tavern', 220, 440, 1], ['hut', 440, 480, 1.05], ['hut', 400, 830, 1], ['lighthouse', -170, 440, 1.05], ['crate', 260, 520], ['barrel', 300, 680, 1.1], ['stall', 420, 690, 1], ['pier', 70, 590, 1.2], ['ship', -90, 640, 1.15], ['pier', 40, 720, 1.1], ['boat', -260, 560, 1], ['ship', -330, 700, 1], ['boat', 620, 660, 1.1], ['lighthouse', 800, 1010, 1],
      ['xmark', -720, 1080, 1.3], ['gold', -900, 1050, 1.1], ['palm', -650, 1010, 1.2], ['wreck', -60, 1480, 1], ['searock', 130, 1450, 0.8], ['boat', -90, 1190, 0.9], ['palm', -430, 1320, 1.2], ['palm', 480, 1400, 1.2], ['wreck', 760, 1340, 1.2], ['ship', -760, 1420, 1.1], ['hut', -300, 1540, 0.9], ['wreck', -640, 1750, 1], ['gold', 1060, 1960, 1.1],
      ['searock', -60, 2010, 1], ['searock', 170, 1980, 1.1], ['searock', -40, 2190, 0.9], ['searock', 200, 2150, 1], ['searock', 180, 2300, 0.9], ['searock', -170, 2280, 0.8], ['tentacle', -150, 2720, 1.3], ['tentacle', -30, 2690, 1.1], ['tentacle', -540, 2860, 1.7], ['tentacle', 540, 2880, 1.7], ['tentacle', 590, 2560, 1.2], ['tentacle', -400, 3170, 1.4], ['wreck', -650, 2520, 1.4], ['wreck', 760, 2430, 1.2], ['tower', -350, 2790, 0.8], ['cannon', -170, 2920, 1.3], ['cannon', 170, 2960, 1.3], ['searock', 470, 3090, 1.4], ['searock', -560, 3060, 1.2]],
    adrift: { searock: 3, boat: 3, ship: 1 }, gate: ['fort', 1.3], stones: true,
  },
  // A green valley with a winding river, the road round the rim of a crater, and wide plains with a waterhole.
  w3: {
    signs: [[-160, 500], [110, 990], [-140, 1940]],
    tall: 3350, ox: -50, start: true, sea: ['#62b9cf', '#6cb3c2', '#7cc0d4'], shoal: '#b7e3e6', shore: '#eedfa9', cliff: ['#a98558', '#836340'], drop: 30,
    at: { 'verbs:9': [-260, 390], 'words:prepositions': [-480, 640], 'fut-reg': [-110, 800], 'words:nature': [-430, 1040], 'words:looks': [-510, 1390], 'verbs:10': [390, 1040], 'fut-irr': [510, 1390], 'cut:3a': [0, 1300], 'mix:3a': [40, 1770], 'words:farming': [-700, 960], 'chest:3a': [-920, 1070], 'tb-2': [170, 690], 'cp3:w3': [430, 610],
      'words:body': [-420, 1920], 'words:questions': [-680, 2200], 'verbs:11': [340, 1930], 'pret-soft': [640, 2060], 'verbs:12': [700, 2320], 'cut:3b': [30, 2130], 'fut-mix': [330, 2560], 'mix:3b': [-20, 2690], 'wb3:w3': [-60, 2930], 'cmp-pret-fut': [890, 2010], 'ta-pret': [1120, 2130], 'chest:3b': [980, 2330], 'words:tens': [-690, 1880] },
    via: { 'in>verbs:9': [20, 180], 'words:looks>mix:3a': [-380, 1640], 'fut-irr>mix:3a': [400, 1640], 'fut-reg>verbs:10': [160, 860], 'words:questions>fut-mix': [-560, 2440, -240, 2520, 60, 2440], 'words:tens>words:questions': [-830, 2050], 'verbs:12>fut-mix': [560, 2490] },
    L: [60, -190, -300, -160, -620, -30, -900, 180, -990, 420, -830, 660, -980, 850, -1140, 1080, -1020, 1330, -1180, 1480, -1350, 1690, -1310, 1890, -1200, 1880, -1130, 1730, -950, 1740, -980, 1960, -1080, 2130, -900, 2330, -1000, 2560, -800, 2790, -720, 3050, -650, 3270],
    R: [380, -150, 650, 40, 560, 230, 780, 420, 950, 640, 860, 860, 810, 1000, 920, 1180, 1100, 1350, 950, 1580, 1080, 1800, 1260, 1950, 1460, 2070, 1420, 2230, 1210, 2250, 1080, 2420, 1020, 2640, 780, 2860, 650, 3080, 670, 3270],
    isles: [[-1150, 640, 70], [-1270, 760, 45], [1200, 940, 90], [1330, 1060, 50], [-1330, 1240, 70], [1310, 2560, 80]],
    split: [[-1700, 900, -900, 890, -500, 860, -120, 900, 250, 870, 700, 780, 1700, 760], [-1700, 1980, -1190, 1960, -1070, 1700, -900, 1660, -400, 1700, 0, 1680, 500, 1720, 900, 1680, 1700, 1660]],
    areas: [
      { ground: '#9ccc70', patch: '#8cc05f', full: 0.8, bag: { fern: 7, bigfern: 3, bush: 4, palm: 2, flowers: 1 }, big: ['bigfern', 'bigtree'], often: 0.13 },
      { ground: '#8d7c74', patch: '#7c6c64', full: 0.5, bag: { basalt: 6, rock: 4, vent: 2, deadtree: 2 }, big: ['basalt'], often: 0.15 },
      { ground: '#d9c778', patch: '#cdbb69', full: 0.6, bag: { grass: 11, rock: 1, bone: 1, bush: 1 }, big: ['mammoth', 'grass', 'ribs'], often: 0.08 },
    ],
    forms: [
      { is: 'river', p: [-740, 520, -640, 420, -540, 290, -320, 210, -90, 250, 60, 370, 210, 420, 380, 330, 640, 230], w: 56, c: '#62b9cf' },
      { is: 'lake', p: [-860, 430, -740, 400, -640, 490, -690, 600, -810, 610], c: '#62b9cf' },
      { is: 'wood', p: [100, 560, 330, 480, 640, 460, 800, 620, 760, 800, 520, 820, 300, 760, 260, 600], g: 66, bag: { bigfern: 4, fern: 5, bigtree: 0.7, palm: 2 }, floor: '#7db455' },
      { is: 'high', p: [-330, 1300, -290, 1480, -150, 1590, 40, 1610, 220, 1560, 320, 1420, 330, 1260, 240, 1110, 80, 1030, -110, 1030, -260, 1130], h: 60, top: '#75645d', side: '#4e413c' },
      { is: 'lake', p: [-230, 1300, -190, 1440, -70, 1510, 80, 1510, 200, 1430, 235, 1290, 170, 1160, 30, 1110, -110, 1130, -200, 1200], c: '#f0662f', lava: true, isles: [[-75, 1300, -20, 1220, 70, 1240, 85, 1320, 10, 1380]] },
      { is: 'river', p: [180, 1440, 330, 1570, 560, 1610, 780, 1540, 1000, 1600], w: 46, c: '#f0662f', lava: true },
      { is: 'lake', p: [-400, 2200, -330, 2070, -200, 2030, -100, 2130, -130, 2270, -270, 2340, -390, 2300], c: '#7cc0d4' },
      { is: 'river', p: [-230, 2320, -300, 2420, -420, 2540, -640, 2560, -1000, 2600], w: 40, c: '#7cc0d4' },
    ],
    set: [['longneck', -560, 470, 1.2], ['longneck', 420, 220, 1.1], ['longneck', -120, 560, 1.05], ['nest', -330, 570, 1.1], ['bigtree', -760, 260, 1.1], ['bigtree', 210, 180, 1], ['bigfern', -90, 90, 1.2], ['bigfern', -480, 120, 1.2], ['volcano', -800, 1330, 1.5], ['volcano', -720, 1570, 1], ['volcano', 780, 1310, 1.5], ['volcano', 690, 1100, 0.9], ['vent', -640, 1180, 1.2], ['vent', 330, 960, 1.1], ['vent', -200, 1700, 1.1], ['lavapool', 700, 1480, 0.8],
      ['mammoth', -240, 1980, 0.95], ['mammoth', -470, 2270, 1.05], ['mammoth', 250, 2010, 0.95], ['mammoth', 270, 2230, 1.2], ['mammoth', 480, 2270, 0.95], ['mammoth', 860, 1860, 0.85], ['mammoth', 1290, 2150, 1.1], ['mammoth', -780, 2380, 1.1], ['mammoth', 620, 2700, 1.2], ['mammoth', 470, 2790, 0.8], ['volcano', -1230, 1700, 0.8], ['ribs', -260, 2790, 1.2], ['ribs', 150, 2850, 1.2], ['ribs', -320, 2950, 1.3], ['ribs', 210, 2990, 1.3], ['nest', 330, 2720, 1.2], ['bone', -230, 2680, 1.3], ['ribs', 390, 2930, 1.4], ['ribs', -520, 2830, 1.4]],
    adrift: { searock: 2 }, gate: ['skull', 2.1], deck: ['#6d4526', '#b98652', '#94683b'],
  },
  // A town laid out in squares, docks reaching into the sea like the teeth of a comb, and a cogwheel as big as a hill.
  w4: {
    signs: [[140, 220], [-120, 980], [180, 1780]],
    tall: 3390, ox: 40, sea: ['#93b8b4', '#86a9a6', '#8fa39b'], shoal: '#b9d2cb', shore: '#c9b48c', cliff: ['#8a6a48', '#694c31'], drop: 32, square: 1560, rough: 6,
    at: { 'verbs:13': [0, 370], 'words:days': [-320, 640], 'perf-reg': [40, 790], 'words:places': [-380, 1000], 'words:timeadverbs': [-380, 1270], 'verbs:14': [380, 990], 'perf-irr': [560, 1260], 'cut:4a': [40, 1140], 'mix:4a': [40, 1550], 'words:tech': [-650, 1000], 'chest:4a': [-880, 1040], 'tb-3': [310, 640], 'cp3:w4': [580, 640],
      'words:work': [-370, 1780], 'words:transit': [-560, 2110], 'verbs:15': [410, 1750], 'perf-mix': [590, 2030], 'verbs:16': [500, 2350], 'cut:4b': [20, 2100], 'cmp-pret-perf': [20, 2580], 'mix:4b': [300, 2720], 'wb3:w4': [0, 2950], 'ta-fut': [670, 1720], 'chest:4b': [890, 1830], 'words:months': [-660, 1760] },
    via: { 'verbs:13>words:days': [0, 510, -320, 510], 'words:days>perf-reg': [-320, 790], 'perf-reg>words:places': [40, 890, -380, 890], 'words:timeadverbs>mix:4a': [-380, 1440, 40, 1440], 'perf-reg>verbs:14': [40, 890, 380, 890], 'verbs:14>perf-irr': [380, 1080, 560, 1080], 'perf-irr>mix:4a': [560, 1440, 40, 1440], 'words:transit>cmp-pret-perf': [-420, 2410, -200, 2550], 'verbs:16>cmp-pret-perf': [260, 2540] },
    L: [-720, 150, -870, 360, -800, 620, -940, 820, -1080, 1040, -990, 1300, -1100, 1500, -940, 1720, -1050, 1950, -880, 2200, -980, 2450, -800, 2700, -640, 2950, -640, 3260],
    R: [640, 120, 780, 300, 910, 500, 880, 700, 760, 820, 1000, 860, 1020, 950, 770, 980, 760, 1070, 1030, 1100, 1040, 1190, 790, 1220, 780, 1310, 1050, 1340, 1050, 1430, 820, 1470, 960, 1650, 1080, 1900, 980, 2150, 1060, 2400, 860, 2650, 700, 2880, 640, 3230],
    isles: [[-1200, 1270, 75], [-1310, 1180, 45], [1240, 780, 60], [1280, 1640, 85], [-1200, 2420, 70]],
    split: [[-1700, 860, -700, 850, 0, 860, 400, 800, 900, 760, 1700, 740], [-1700, 1580, -600, 1600, 0, 1640, 700, 1580, 1700, 1600]],
    areas: [
      { ground: '#d6c19c', patch: '#c9b28a', full: 0.4, bag: { lamp: 4, gear: 1, barrel: 2, crate: 1, bush: 2 }, big: ['townhouse'], often: 0.1 },
      { ground: '#b9c0a0', patch: '#aab190', full: 0.4, bag: { crate: 4, barrel: 3, lamp: 3 }, big: ['crane', 'mast'], often: 0.1 },
      { ground: '#bca78c', patch: '#ad9779', full: 0.5, bag: { gear: 5, pipes: 4, lamp: 2, barrel: 1 }, big: ['cog', 'factory'], often: 0.16 },
    ],
    forms: [
      { is: 'wood', p: [-250, 340, -90, 340, -90, 450, -250, 450], g: 62, bag: { townhouse: 4, house: 1 }, floor: '#c0a67c', hard: true }, { is: 'wood', p: [100, 310, 440, 310, 440, 490, 100, 490], g: 64, bag: { townhouse: 5, house: 1 }, floor: '#c0a67c', hard: true }, { is: 'wood', p: [-230, 570, -60, 570, -60, 700, -230, 700], g: 62, bag: { townhouse: 4, house: 1 }, floor: '#c0a67c', hard: true }, { is: 'wood', p: [-640, 480, -420, 480, -420, 760, -640, 760], g: 64, bag: { townhouse: 5, house: 1 }, floor: '#c0a67c', hard: true },
      { is: 'river', p: [230, 1150, 480, 1150, 900, 1150], w: 58, c: '#86a9a6', hard: true },
      { is: 'river', p: [-150, 1150, -260, 1150, -260, 1350, -620, 1350, -1060, 1350], w: 46, c: '#86a9a6', hard: true },
      { is: 'lake', p: [-170, 1000, 250, 1000, 250, 1290, -170, 1290], c: '#86a9a6', hard: true, isles: [[-45, 1090, 125, 1090, 125, 1190, -45, 1190]] },
      { is: 'gear', x: 20, n: 2090, r: 330 },
      { is: 'high', p: [-300, 2830, -170, 2700, 90, 2700, 230, 2830, 230, 3010, 90, 3120, -170, 3120, -300, 3010], h: 46, top: '#cdb795', side: '#7a5a34', hard: true },
      { is: 'rail', p: [-1050, 480, -780, 400, -500, 260, -180, 210, 220, 210, 560, 300, 720, 480, 730, 700, 640, 860, 640, 1030] },
    ],
    set: [['clocktower', 170, 620, 0.95], ['fountain', -140, 510, 0.8], ['factory', 540, 480, 1.1], ['factory', -720, 330, 1.1], ['lamp', 60, 470, 1.1], ['lamp', -380, 860, 1], ['airship', 480, 160, 1],
      ['crane', 690, 930, 0.9], ['crane', 700, 1330, 0.9], ['ship', 910, 1020, 0.9], ['ship', 920, 1270, 0.95], ['boat', 1130, 1130, 1], ['ship', 1160, 1420, 0.9], ['crate', 900, 900, 1.1], ['crate', 930, 1140, 1.1], ['barrel', 960, 1380, 1.1], ['crate', 860, 1370, 1.2], ['mast', -600, 1230, 1.2], ['airship', -720, 1200, 1.2], ['mast', 260, 1390, 1], ['airship', 370, 1360, 1.1], ['airship', -200, 1420, 0.9], ['factory', -720, 1560, 1.1], ['boat', -90, 1230, 0.8], ['boat', 190, 1060, 0.8],
      ['factory', -800, 1960, 1.2], ['factory', 830, 2130, 1.2], ['cog', -760, 2280, 1.4], ['cog', 800, 2380, 1.5], ['pipes', -270, 2420, 1.1], ['clocktower', -250, 2860, 0.95], ['clocktower', 200, 2880, 0.95], ['cog', -460, 2790, 1.6], ['cog', 480, 2900, 1.6], ['pipes', 160, 3060, 1.1], ['factory', -540, 3010, 1.2], ['airship', 660, 2620, 1.2]],
    adrift: { boat: 2, ship: 1 }, gate: ['citadel', 1.12], deck: ['#50565f', '#9aa0a6', '#747b83'],
  },
  // Land that floats in space: a road round a crater, a canyon without a floor, and a station on an island of its own.
  w5: {
    signs: [[260, 230], [620, 990], [-330, 1940]],
    tall: 3310, ox: -40, end: true, sea: ['#4a4a80', '#2f2b5e', '#38356b'], shoal: '#7f78c4', shore: '#cfc8e2', cliff: ['#7468a3', '#4d4380'], drop: 74, space: true,
    at: { 'verbs:17': [180, 380], 'words:object': [450, 600], 'imp-reg': [260, 860], 'words:fashion': [-190, 1180], 'words:mood': [-430, 1430], 'verbs:18': [510, 1130], 'imp-irr': [500, 1420], 'cut:5a': [220, 1180], 'mix:5a': [-230, 1670], 'words:school': [-470, 1110], 'chest:5a': [-740, 1180], 'tb-4': [560, 880], 'cp3:w5': [810, 850],
      'words:kitchen': [-520, 1840], 'words:taste': [-460, 2110], 'verbs:19': [70, 1790], 'verbs:20': [390, 1950], 'cut:5b': [-150, 1970], 'cmp-pret-imp': [40, 2430], 'mix:5b': [310, 2620], 'wb3:w5': [0, 2860], 'ta-perf': [340, 1710], 'chest:5b': [610, 1740], 'words:things': [-790, 1800] },
    via: { 'in>verbs:17': [20, 170], 'imp-reg>words:fashion': [40, 960], 'imp-irr>mix:5a': [330, 1580, 40, 1630], 'words:taste>cmp-pret-imp': [-300, 2300], 'verbs:20>cmp-pret-imp': [300, 2220], 'words:things>words:taste': [-760, 2010] },
    L: [-780, 260, -990, 430, -900, 680, -1090, 860, -1190, 1130, -1000, 1350, -1090, 1600, -980, 1850],
    R: [690, 100, 870, 270, 1020, 500, 930, 740, 1060, 980, 900, 1220, 780, 1400, 880, 1600, 900, 1800, 740, 1980, 540, 2080, 380, 2070, 170, 1900, 20, 2010, -120, 2090, -250, 2100, -330, 2220, -480, 2240, -640, 2130, -800, 2020],
    isles: [[-140, 2400, 0, 2320, 190, 2330, 410, 2450, 510, 2640, 440, 2860, 270, 3010, 0, 3060, -270, 3010, -430, 2830, -390, 2610, -270, 2470], [-800, 2480, 120], [900, 2310, 110], [820, 2860, 105], [-780, 2940, 90], [-1010, 2700, 55], [1080, 2560, 60], [640, 2300, 45], [-620, 2620, 45], [1160, 1700, 70], [-1250, 1500, 60], [1240, 700, 80], [-1210, 560, 55]],
    split: [[-1700, 880, -600, 860, 0, 960, 260, 960, 600, 960, 1700, 1000], [-1700, 1700, -600, 1660, -200, 1740, 200, 1640, 600, 1600, 1700, 1600]],
    areas: [
      { ground: '#bdb5cc', patch: '#afa6c0', full: 0.42, bag: { crater: 5, rock: 4, antenna: 2, rover: 0.6 }, big: ['crater', 'dome'], often: 0.1 },
      { ground: '#9685cd', patch: '#8776bf', full: 0.5, bag: { crystal: 7, cluster: 2, rock: 2 }, big: ['cluster'], often: 0.12 },
      { ground: '#98a1c1', patch: '#8993b5', full: 0.45, bag: { plate: 2, antenna: 3, solar: 4, rover: 1 }, big: ['plate', 'dome', 'dish', 'solar'], often: 0.22 },
    ],
    forms: [
      { is: 'dent', x: 60, n: 650, r: 215, c: ['#a79dbb', '#8b80a6', '#756a93'] },
      { is: 'river', p: [-1200, 990, -800, 900, -480, 920, -230, 990, -40, 1090, 90, 1270, 230, 1470, 420, 1560, 640, 1510, 860, 1420], w: 88, c: '#2f2b5e', void: true },
      { is: 'wood', p: [-1000, 1010, -780, 990, -620, 1300, -640, 1560, -900, 1580, -1050, 1200], g: 74, bag: { crystal: 6, cluster: 5 }, floor: '#7c69bd' },
      { is: 'wood', p: [620, 1000, 860, 960, 960, 1060, 800, 1280, 650, 1300], g: 74, bag: { crystal: 6, cluster: 5 }, floor: '#7c69bd' },
      { is: 'wood', p: [-100, 1270, 20, 1330, 150, 1520, 60, 1570, -120, 1540, -230, 1400], g: 70, bag: { crystal: 6, cluster: 3 }, floor: '#7c69bd' },
      { is: 'high', p: [-240, 2790, -120, 2700, 120, 2700, 240, 2790, 240, 2920, 120, 3000, -120, 3000, -240, 2920], h: 34, top: '#c3cbe0', side: '#5d678c', hard: true },
    ],
    set: [['rocket', 60, 640, 1.05], ['pad', -330, 420, 1.2], ['rocket', -330, 414, 1.1], ['pad', -560, 620, 1.1], ['rocket', -560, 614, 0.85], ['rover', 300, 740, 1], ['dome', -250, 700, 1.1], ['dome', -380, 800, 0.9], ['antenna', 620, 460, 1.3], ['dish', 760, 560, 1.1], ['rover', -120, 330, 1.1], ['crater', 560, 280, 1.4], ['crater', -650, 330, 1.3],
      ['glow', -600, 1240, 0.9], ['cluster', 380, 1290, 1.2], ['cluster', -320, 1300, 1], ['glow', 700, 1160, 0.8], ['cluster', 640, 1290, 1.7], ['cluster', -820, 1330, 1.9], ['cluster', -60, 1440, 1.3], ['crystal', -790, 2480, 1.7], ['cluster', 900, 2310, 1.2], ['dish', 820, 2860, 1.1], ['antenna', -780, 2930, 1.3],
      ['dish', 230, 1830, 1], ['solar', -300, 1880, 1], ['solar', 620, 1900, 1.1], ['dome', -680, 2010, 1], ['ufo', -300, 2620, 1.2], ['ufo', 520, 2400, 1.1], ['ufo', -560, 2720, 1.2], ['plate', -130, 2560, 1.1], ['dome', -330, 2850, 1.1], ['dish', 350, 2830, 1.1], ['solar', 330, 2480, 1], ['planet', -900, 2210, 1.3], ['planet', 1120, 1960, 1.1], ['rocket', 600, 3050, 0.9]],
    adrift: { star: 9, planet: 0.25 }, gate: ['station', 1.1], deck: ['#3f9fb5', '#a8f1f6', '#7fe0ea'],
  },
  // A curling path between toadstools, a lake in the shape of a heart, and a tree whose roots are hills.
  w6: {
    signs: [[-260, 240], [420, 860], [180, 1920]],
    tall: 3480, ox: 50, start: true, sea: ['#6fb7c9', '#7cc6cf', '#6bb3b6'], shoal: '#b5e3dc', shore: '#dfe3b4', cliff: ['#8d7650', '#6c5838'], drop: 30,
    at: { 'verbs:21': [-240, 390], 'words:reflexive': [-440, 660], 'cond-reg': [0, 810], 'words:health': [-350, 1040], 'words:traits': [-470, 1360], 'verbs:22': [380, 1010], 'cond-irr': [580, 1260], 'cmp-fut-cond': [430, 1570], 'cut:6a': [30, 1230], 'mix:6a': [20, 1690], 'words:arts': [-630, 980], 'chest:6a': [-870, 1040], 'tb-5': [290, 690], 'cp3:w6': [550, 650],
      'words:travel': [-320, 1890], 'words:placemanner': [-540, 2170], 'verbs:23': [380, 1850], 'cmd-reg': [650, 2030], 'cmd-irr': [390, 2240], 'verbs:24': [620, 2460], 'cut:6b': [30, 2100], 'cmd-mix': [60, 2630], 'mix:6b': [-230, 2800], 'wb3:w6': [40, 3040], 'ta-past': [670, 1760], 'chest:6b': [920, 1750], 'words:sports': [-610, 1870] },
    via: { 'in>verbs:21': [60, 180], 'words:reflexive>cond-reg': [-330, 850, -170, 720], 'verbs:24>cmd-mix': [380, 2620], 'words:placemanner>cmd-mix': [-440, 2420, -180, 2540], 'words:traits>mix:6a': [-330, 1620] },
    L: [40, -170, -340, -140, -660, 0, -890, 220, -800, 480, -1010, 700, -1130, 960, -970, 1180, -1200, 1340, -1050, 1500, -790, 1600, -1000, 1770, -1260, 1960, -1110, 2200, -1210, 2440, -950, 2700, -780, 2950, -660, 3370],
    R: [420, -120, 710, 70, 910, 300, 790, 520, 900, 760, 1050, 1000, 910, 1220, 1080, 1420, 900, 1560, 1130, 1680, 1260, 1880, 1020, 2060, 1190, 2300, 980, 2560, 860, 2800, 680, 3050, 640, 3350],
    isles: [[1200, 600, 80], [1300, 720, 45], [-1220, 1680, 75], [1250, 1560, 60], [-1300, 760, 70], [1320, 2500, 80]],
    split: [[-1700, 860, -700, 830, -200, 910, 100, 920, 400, 860, 1700, 840], [-1700, 1660, -700, 1640, -200, 1720, 100, 1770, 500, 1690, 1700, 1640]],
    areas: [
      { ground: '#a8d197', patch: '#98c688', full: 0.6, bag: { mushroom: 8, flowers: 4, fern: 2, tree: 2, bush: 2 }, big: ['toadhouse', 'mushroom'], often: 0.1 },
      { ground: '#b3dcc4', patch: '#a4d1b6', full: 0.55, bag: { flowers: 9, lantern: 2, bush: 2, mushroom: 1, star: 1 }, big: ['ring'], often: 0.05 },
      { ground: '#7db38a', patch: '#6ea57c', full: 0.4, bag: { pine: 4, fern: 4, menhir: 1, lantern: 1, flowers: 1 }, big: ['menhir'], often: 0.1 },
    ],
    forms: [
      { is: 'lake', p: [30, 970, 200, 1080, 325, 1230, 330, 1380, 220, 1480, 100, 1460, 30, 1370, -50, 1470, -180, 1490, -290, 1390, -270, 1230, -140, 1080], c: '#79c9dc', isles: [[-65, 1230, -15, 1155, 85, 1160, 120, 1240, 60, 1305, -25, 1300]] },
      { is: 'river', p: [315, 1370, 470, 1410, 700, 1390, 1020, 1330], w: 42, c: '#7cc6cf' },
      { is: 'wood', p: [300, 420, 620, 330, 790, 440, 760, 560, 440, 560, 240, 560], g: 66, bag: { mushroom: 7, tree: 2, fern: 1 }, floor: '#8fbf7f' },
      { is: 'wood', p: [-780, 200, -560, 130, -460, 330, -560, 520, -730, 500], g: 64, bag: { mushroom: 4, tree: 5 }, floor: '#8fbf7f' },
      { is: 'wood', p: [-1050, 1800, -760, 1720, -480, 1730, -140, 1810, -120, 2100, -260, 2400, -420, 2560, -620, 2780, -880, 2600, -1010, 2300, -960, 2080], g: 60, bag: { pine: 7, tree: 6, bigtree: 0.6 }, floor: '#4f8462' },
      { is: 'wood', p: [160, 1850, 300, 1780, 560, 1890, 880, 1880, 960, 2100, 980, 2400, 820, 2680, 640, 2820, 470, 2700, 240, 2540, 130, 2300], g: 60, bag: { pine: 7, tree: 6, bigtree: 0.6 }, floor: '#4f8462' },
      { is: 'line', p: [10, 3150, -170, 3090, -330, 2990, -560, 2990, -720, 2880], c: ['#5e3f27', '#82593a'], w: 46 }, { is: 'line', p: [70, 3150, 260, 3080, 400, 2940, 620, 2940, 760, 2840], c: ['#5e3f27', '#82593a'], w: 46 }, { is: 'line', p: [0, 3170, -260, 3210, -470, 3170, -600, 3230], c: ['#5e3f27', '#82593a'], w: 34 }, { is: 'line', p: [80, 3170, 330, 3220, 520, 3170], c: ['#5e3f27', '#82593a'], w: 34 },
    ],
    set: [['toadhouse', -40, 470, 1.35], ['toadhouse', -560, 640, 1], ['toadhouse', 170, 510, 1.1], ['ring', -260, 740, 0.75], ['mushroom', -120, 290, 1.8], ['mushroom', 180, 330, 2], ['mushroom', -380, 260, 2], ['toadhouse', 430, 230, 1.2], ['lantern', -340, 510, 1.2], ['ring', 90, 1240, 0.5],
      ['lily', -150, 1300, 0.6], ['lily', 210, 1330, 0.6], ['lily', -110, 1410, 0.5], ['lily', 170, 1180, 0.45], ['toadhouse', -700, 1250, 1], ['lantern', -430, 1200, 1.3], ['lantern', 470, 1140, 1.3], ['toadhouse', 780, 1130, 1], ['ring', -760, 1480, 1], ['ring', 760, 1560, 1], ['lantern', 230, 1580, 1.2],
      ['menhir', -140, 1960, 1.2], ['menhir', 160, 2010, 1.2], ['log', 120, 2160, 1.3], ['menhir', -130, 3010, 1.4], ['menhir', 210, 3010, 1.4], ['menhir', -190, 2900, 1.2], ['menhir', 250, 2890, 1.3], ['flowers', 150, 2960, 1.3], ['flowers', -60, 2920, 1.3], ['lantern', 290, 2740, 1.4], ['ring', 480, 3060, 1], ['lantern', -390, 2880, 1.4]],
    adrift: { boat: 1, searock: 2 }, gate: ['elder', 1.05], deck: ['#6d4526', '#b98652', '#94683b'],
  },
  // Dunes and oases, a town in the bend of a green river, and a maze of table mountains before the pyramid.
  w7: {
    signs: [[280, 230], [460, 830], [-320, 1850]],
    tall: 3190, ox: -50, end: true, sea: ['#66bfc9', '#5dbccb', '#66c1d0'], shoal: '#b5e8e4', shore: '#f8e8b8', cliff: ['#c08a4a', '#976835'], drop: 34,
    at: { 'verbs:25': [220, 380], 'words:quantities': [-190, 540], 'neg-reg': [160, 780], 'words:money': [-290, 1060], 'words:temperature': [-520, 1320], 'neg-irr': [480, 1060], 'verbs:26': [370, 1390], 'cut:7a': [110, 1190], 'mix:7a': [-260, 1640], 'words:order': [-570, 960], 'chest:7a': [-820, 1010], 'tb-6': [440, 700], 'cp3:w7': [710, 690],
      'words:objects': [-560, 1830], 'words:compare': [-500, 2150], 'subj-reg': [70, 1720], 'subj-irr': [420, 1890], 'verbs:27': [440, 2190], 'cut:7b': [0, 2020], 'subj-mix': [330, 2400], 'mix:7b': [-60, 2540], 'wb3:w7': [0, 2780], 'ta-cmd': [340, 1680], 'chest:7b': [620, 1710], 'words:position': [-830, 1800] },
    via: { 'in>verbs:25': [-60, 170], 'verbs:25>words:quantities': [60, 520], 'words:quantities>neg-reg': [-80, 720], 'words:compare>subj-mix': [-340, 2380, -60, 2340], 'words:position>words:compare': [-780, 2020] },
    L: [-700, 100, -960, 250, -1020, 450, -770, 590, -560, 690, -720, 800, -1040, 860, -1160, 1060, -1000, 1280, -1240, 1470, -1330, 1640, -1190, 1740, -1040, 1770, -1150, 2050, -1030, 2330, -900, 2540, -620, 2760, -480, 3000, -260, 3230, 20, 3330],
    R: [680, 80, 980, 190, 1130, 380, 1000, 560, 890, 640, 900, 800, 1040, 880, 1200, 1040, 1020, 1240, 900, 1400, 1080, 1550, 1310, 1650, 1290, 1800, 1010, 1860, 1080, 2070, 930, 2300, 820, 2560, 580, 2800, 440, 3030, 280, 3240],
    isles: [[1320, 560, 85], [1240, 730, 40], [-1280, 1240, 65], [-1220, 640, 80], [1260, 1360, 55], [-1240, 2320, 80]],
    split: [[-1700, 840, -600, 830, 0, 860, 500, 800, 1700, 780], [-1700, 1600, -600, 1560, -260, 1720, 100, 1610, 600, 1610, 1700, 1700]],
    areas: [
      { ground: '#edd49a', patch: '#e4c887', full: 0.38, bag: { cactus: 4, rock: 2, dune: 3, bush: 1 }, big: ['dune'], often: 0.2 },
      { ground: '#eccb8d', patch: '#e2bf7c', full: 0.4, bag: { palm: 4, pots: 3, tent: 2, cactus: 1 }, big: ['camel', 'adobe'], often: 0.12 },
      { ground: '#e7b56f', patch: '#dba75d', full: 0.36, bag: { cactus: 3, rock: 4, bone: 1, dune: 2 }, big: ['dune', 'ruin'], often: 0.14 },
    ],
    forms: [
      { is: 'river', p: [1080, 900, 800, 930, 560, 890, 330, 930, 60, 940, -100, 1060, -140, 1250, -70, 1410, 90, 1500, 330, 1540, 580, 1510, 760, 1580, 850, 1720], w: 54, c: '#5dbccb', bank: '#a9c96f' },
      { is: 'lake', p: [-620, 310, -500, 260, -390, 330, -430, 440, -560, 450], c: '#5dbccb', bank: '#a9c96f' },
      { is: 'lake', p: [480, 300, 600, 260, 670, 350, 590, 430, 490, 400], c: '#5dbccb', bank: '#a9c96f' },
      { is: 'wood', p: [-60, 1020, 60, 990, 340, 990, 380, 1130, 280, 1290, 160, 1410, 20, 1390, -60, 1260], g: 68, bag: { adobe: 6, bazaar: 4, pots: 1 }, floor: '#d9b06a' },
      { is: 'high', p: [-360, 1890, -230, 1860, -170, 1990, -230, 2130, -350, 2060], h: 58, top: '#efc685', side: '#b5793c' },
      { is: 'high', p: [130, 1880, 250, 1860, 290, 2030, 250, 2200, 120, 2170, 100, 2020], h: 58, top: '#efc685', side: '#b5793c' },
      { is: 'high', p: [620, 1960, 790, 1900, 900, 2020, 860, 2200, 700, 2290, 590, 2160], h: 74, top: '#efc685', side: '#b5793c' },
      { is: 'high', p: [-960, 2060, -800, 2080, -700, 2230, -780, 2420, -900, 2360], h: 74, top: '#efc685', side: '#b5793c' },
      { is: 'high', p: [-560, 2420, -420, 2470, -330, 2590, -420, 2690, -600, 2620], h: 58, top: '#efc685', side: '#b5793c' },
    ],
    set: [['palm', -640, 380, 1.3], ['palm', -370, 400, 1.3], ['palm', -500, 230, 1.2], ['camel', -330, 330, 1.1], ['tent', -300, 240, 1.2], ['tent', 60, 270, 1.1], ['palm', 700, 420, 1.3], ['palm', 470, 230, 1.2], ['camel', 340, 480, 1], ['dune', -440, 640, 1.3], ['dune', 480, 560, 1.2], ['dune', -20, 640, 1.1], ['ruin', -880, 420, 1], ['ruin', 960, 380, 1.1], ['pyramid', -1140, 1560, 0.8],
      ['camel', -340, 1280, 1], ['palm', 600, 950, 1.2], ['palm', 700, 980, 1.1], ['palm', -200, 1170, 1.1], ['palm', 520, 1450, 1.2], ['palm', 640, 1440, 1.1], ['boat', 660, 912, 0.9], ['tent', -700, 1240, 1.1], ['tent', -760, 1330, 1], ['camel', -660, 1160, 1.1], ['bazaar', 620, 1200, 1.2], ['adobe', 720, 1220, 1.2], ['adobe', 800, 1330, 1.1],
      ['obelisk', -170, 2690, 1.2], ['obelisk', 170, 2690, 1.2], ['serpent', -290, 2740, 1.15], ['serpent', 300, 2780, 1.15], ['pyramid', 560, 2620, 1.25], ['pyramid', 740, 2540, 0.8], ['obelisk', 1200, 1740, 1.3], ['camel', 1060, 1680, 1.1], ['palm', 1080, 1040, 1.3], ['tent', 1100, 960, 1.2], ['pots', 130, 2860, 1.2], ['skull', 640, 1820, 0.5]],
    adrift: { boat: 2, ship: 0.6 }, gate: ['sunpyramid', 1], deck: ['#a8742f', '#e2bd77', '#c99b48'],
  },
  // The sea floor: a reef that drops away on all sides, a forest of kelp with a current through it, and trenches before the palace.
  w8: {
    signs: [[-250, 280], [260, 1120], [-270, 1830]],
    tall: 3230, ox: 30, start: true, end: true, under: true, sea: ['#4fa3bd', '#2f7391', '#234f78'], shoal: '#7cc6d2', shore: '#f0dfb0', cliff: ['#5a8fa0', '#3a6d84'], drop: 58,
    at: { 'verbs:28': [-130, 450], plus: [270, 610], 'words:ideas': [60, 870], 'words:society': [-270, 1090], 'words:state': [-570, 1290], 'verbs:29': [70, 1140], futperf: [0, 1400], 'cut:8a': [560, 1260], 'mix:8a': [-170, 1640], 'words:army': [-540, 990], 'chest:8a': [-790, 1070], 'tb-7': [540, 520], 'cp3:w8': [760, 650],
      'words:world': [-460, 1800], 'words:origin': [-540, 2110], 'verbs:30': [170, 1790], condperf: [450, 2010], 'cut:8b': [-30, 2040], 'all-mix': [-230, 2390], 'mix:8b': [170, 2510], 'wb3:w8': [0, 2780], 'ta-all': [450, 1730], 'chest:8b': [690, 1760], 'words:latin': [-750, 1770], 'words:other': [-900, 1990] },
    via: { 'in>verbs:28': [20, 200], 'words:state>mix:8a': [-460, 1520], 'words:ideas>cut:8a': [330, 980], 'cut:8a>mix:8a': [430, 1530, 160, 1640], 'condperf>all-mix': [360, 2270, 60, 2350], 'words:society>words:state': [-430, 1130], 'words:other>words:origin': [-720, 2160] },
    L: [0, 130, -300, 170, -570, 330, -720, 560, -660, 780, -900, 900, -1190, 990, -1280, 1180, -1090, 1270, -900, 1400, -1010, 1620, -1280, 1750, -1310, 1960, -1060, 2150, -800, 2330, -700, 2600, -480, 2850, -220, 3020],
    R: [320, 160, 640, 310, 880, 480, 1080, 620, 1110, 800, 910, 860, 740, 930, 800, 1080, 890, 1290, 760, 1490, 720, 1580, 900, 1680, 840, 1900, 690, 2110, 630, 2350, 640, 2620, 460, 2860, 200, 3030, 0, 3060],
    isles: [[-940, 420, 95], [-1090, 530, 50], [1120, 1240, 90], [1230, 1360, 45], [930, 2410, 90], [-960, 2600, 90], [-1110, 2480, 50], [1080, 2200, 50]],
    split: [[-1700, 860, -700, 880, 0, 950, 400, 930, 1700, 900], [-1700, 1640, -700, 1600, -200, 1690, 200, 1630, 1700, 1600]],
    areas: [
      { ground: '#9ad6da', patch: '#88cad1', full: 0.7, bag: { coral: 7, fan: 5, brain: 4, shell: 2, fish: 2 }, big: ['brain', 'fan', 'coral'], often: 0.12 },
      { ground: '#5fa9a4', patch: '#529b97', full: 0.45, bag: { weed: 6, rock: 2, fish: 2, shell: 1 }, big: ['kelp'], often: 0.12 },
      { ground: '#5a8db3', patch: '#4d7fa6', full: 0.5, bag: { column: 3, rock: 3, weed: 3, coral: 1, anchor: 1 }, big: ['ruin', 'column'], often: 0.14 },
    ],
    forms: [
      { is: 'wood', p: [-900, 960, -700, 900, -420, 890, -160, 960, -90, 1180, -120, 1440, -300, 1560, -640, 1570, -830, 1420, -920, 1160], g: 62, bag: { kelp: 9, weed: 3 }, floor: '#458a80' },
      { is: 'wood', p: [180, 1060, 360, 1080, 460, 1220, 440, 1420, 300, 1530, 110, 1530, 90, 1260], g: 62, bag: { kelp: 9, weed: 3 }, floor: '#458a80' },
      { is: 'river', p: [-560, 760, -260, 800, 60, 830, 330, 960, 530, 1120, 570, 1300, 450, 1510, 160, 1630, 420, 1700, 900, 1660], w: 60, c: '#a5e2e4', current: true },
      { is: 'lake', p: [-350, 1930, -240, 1860, -180, 1980, -190, 2180, -270, 2270, -350, 2140], c: '#17385c', void: true },
      { is: 'lake', p: [140, 1960, 240, 1930, 300, 2060, 250, 2230, 150, 2200, 110, 2080], c: '#17385c', void: true },
      { is: 'lake', p: [-690, 2250, -600, 2260, -500, 2370, -450, 2530, -550, 2590, -640, 2460], c: '#17385c', void: true },
      { is: 'high', p: [-330, 2720, -190, 2620, 80, 2620, 250, 2700, 310, 2820, 220, 2960, 0, 3000, -240, 2950, -350, 2840], h: 44, top: '#7fb0cb', side: '#3d678c' },
    ],
    set: [['brain', 60, 480, 1.5], ['fan', 120, 580, 1.6], ['coral', -300, 420, 1.8], ['fan', -400, 560, 1.7], ['brain', -480, 680, 1.8], ['coral', 420, 640, 1.8], ['fan', 440, 780, 1.6], ['coral', -150, 680, 1.9], ['fish', -60, 580, 1.2], ['fish', -120, 770, 1.1], ['anchor', 620, 380, 1.4], ['brain', 720, 480, 1.5], ['fan', 250, 300, 1.5], ['coral', -520, 420, 1.6], ['jelly', 1090, 700, 1.6], ['jelly', -960, 700, 1.6],
      ['jelly', -340, 1290, 1.3], ['jelly', 220, 1190, 1.2], ['fish', -430, 1220, 1.2], ['fish', 190, 1400, 1.1], ['jelly', 820, 1420, 1.5], ['anchor', -720, 1650, 1.3],
      ['wreck', 40, 2150, 0.95], ['wreck', -720, 1950, 1.1], ['column', -120, 1880, 1.1], ['column', 300, 1890, 1.1], ['ruin', 560, 2200, 1], ['gold', 90, 2130, 1], ['column', -160, 2800, 1.5], ['column', 160, 2800, 1.5], ['column', -250, 2740, 1.3], ['column', 220, 2720, 1.2], ['gold', 230, 2860, 1.2], ['jelly', -480, 2720, 1.5], ['ruin', -520, 2690, 1.1], ['wreck', 500, 2720, 1.1], ['jelly', 760, 2620, 1.4], ['fish', 860, 2100, 1.4], ['fish', 930, 2140, 1.1]],
    adrift: { fish: 4, jelly: 3 }, gate: ['palace', 1.15], deck: ['#3f7189', '#cfe0dc', '#9fbfc2'],
  },
  ancient: {
    tall: 1500, ox: 0, start: true, sea: ['#62b4cd', '#6fb8d6', '#6fa9d6'], shoal: '#bfe6ee', shore: '#efe0b0', cliff: ['#a98f68', '#85704f'], drop: 30, at: {},
    L: [0, -150, -420, -100, -820, 140, -1010, 480, -880, 820, -1060, 1160, -900, 1430], R: [440, -90, 780, 160, 940, 460, 1100, 800, 960, 1140, 1020, 1430], isles: [], split: [], forms: [], set: [], adrift: { boat: 2, searock: 1 },
    areas: [{ ground: '#c9cf9c', patch: '#bbc28b', full: 0.5, bag: { ruin: 3, pine: 3, rock: 3, bush: 3, tree: 2 }, big: ['pyramid', 'ruin', 'mountain'], often: 0.14 }],
  },
  cosmic: {
    tall: 2100, ox: 0, end: true, sea: ['#4a4a80', '#2b2754', '#2b2754'], shoal: '#7f78c4', shore: '#8d84c9', cliff: ['#3d3777', '#2a2558'], drop: 74, space: true, at: {},
    L: [-1080, 200, -900, 520, -1020, 860, -760, 1180, -400, 1420, 0, 1560], R: [900, 180, 1060, 500, 860, 840, 960, 1100, 700, 1380, 380, 1480], isles: [], split: [], forms: [], set: [], adrift: { star: 9 },
    areas: [{ ground: '#4b4585', patch: '#5a5399', full: 0.5, bag: { crystal: 4, crater: 4, star: 6 }, big: ['planet', 'rocket'], often: 0.1 }],
  },
};
// How much room a landmark needs to each side.
const CH_WIDE = { field: 105, fountain: 46, greens: 105, oasis: 128, pad: 84, longneck: 95, mammoth: 72, wreck: 92, ship: 82, castle: 90, mountain: 122, volcano: 118, pyramid: 108, lavapool: 70, lily: 80, glow: 62, airship: 88, tavern: 58, factory: 56, clocktower: 56, serpent: 84, ribs: 62, plate: 62, ufo: 64, dome: 52, crag: 52, townhouse: 30, cottage: 42, adobe: 48, toadhouse: 64, searock: 56, pier: 62, cluster: 48, ring: 56, dune: 64, fence: 48, cog: 48, camel: 50, bazaar: 42, bigfern: 60, bigtree: 80, ruin: 66, planet: 84, pipes: 54, crane: 60, mast: 38, solar: 50, dish: 46, boat: 38, ruined: 60 };
// Drawn once, used everywhere. Every symbol stands on (0,0).
const CH_SYMBOLS = {
  tree: '<ellipse cx="4" cy="0" rx="26" ry="7" fill="#0002"/><rect x="-5" y="-26" width="10" height="27" rx="3" fill="#8a5a33"/><circle cx="-14" cy="-40" r="18" fill="#4f9a4a"/><circle cx="14" cy="-40" r="18" fill="#478f43"/><circle cx="0" cy="-56" r="21" fill="#5dab55"/>',
  bigtree: '<ellipse cx="6" cy="0" rx="62" ry="13" fill="#0002"/><path d="M-16 0C-12-40-14-60-10-80H12C14-60 14-40 22 0Z" fill="#7d5230"/><circle cx="-42" cy="-98" r="40" fill="#3f8a55"/><circle cx="42" cy="-98" r="40" fill="#39804e"/><circle cx="0" cy="-134" r="50" fill="#52a368"/><circle cx="-24" cy="-120" r="5" fill="#ffe48a"/><circle cx="30" cy="-110" r="5" fill="#ffe48a"/><circle cx="6" cy="-150" r="5" fill="#ffe48a"/>',
  pine: '<ellipse cx="4" cy="0" rx="22" ry="6" fill="#0002"/><rect x="-4" y="-14" width="8" height="15" fill="#7d5230"/><path d="M-24-12H24L0-46Z" fill="#2f7a4d"/><path d="M-19-32H19L0-62Z" fill="#378857"/><path d="M-13-50H13L0-78Z" fill="#429663"/>',
  bush: '<circle cx="-11" cy="-9" r="11" fill="#5a9f4e"/><circle cx="10" cy="-9" r="12" fill="#519346"/><circle cx="0" cy="-15" r="12" fill="#68ad5a"/>',
  rock: '<path d="M-22 0L-16-16L-2-24L14-18L23 0Z" fill="#9b9c9d"/><path d="M-2-24L14-18L23 0H4Z" fill="#83868a"/>',
  house: '<ellipse cx="4" cy="1" rx="36" ry="7" fill="#0002"/><rect x="-24" y="-28" width="48" height="29" fill="#f6e7c8"/><path d="M-31-26L0-54L31-26Z" fill="#c25a44"/><rect x="-6" y="-17" width="12" height="18" fill="#7d5230"/><rect x="11" y="-20" width="9" height="9" fill="#8fc4dd"/>',
  hut: '<rect x="-20" y="-22" width="40" height="23" fill="#c79a5d"/><path d="M-30-20L0-50L30-20Z" fill="#a97c3f"/><rect x="-6" y="-15" width="12" height="16" fill="#6d4a26"/>',
  tent: '<path d="M-32 0L0-46L32 0Z" fill="#d9634d"/><path d="M-10 0L0-46L10 0Z" fill="#fff2d0"/>',
  tower: '<ellipse cx="4" cy="0" rx="32" ry="8" fill="#0002"/><rect x="-20" y="-92" width="40" height="93" fill="#c5c2ba"/><rect x="4" y="-92" width="16" height="93" fill="#aeaba4"/><path d="M-26-90V-108H-15V-100H-5V-108H5V-100H15V-108H26V-90Z" fill="#b8b5ad"/><rect x="-6" y="-70" width="10" height="16" rx="5" fill="#54606b"/><rect x="-8" y="-24" width="16" height="25" rx="8" fill="#6d4a26"/>',
  castle: '<ellipse cx="4" cy="0" rx="84" ry="14" fill="#0002"/><rect x="-54" y="-64" width="108" height="65" fill="#cfcbc2"/><rect x="-76" y="-96" width="32" height="97" fill="#bdb9b0"/><rect x="44" y="-96" width="32" height="97" fill="#b1ada4"/><path d="M-82-94L-60-128L-38-94Z" fill="#5b78b5"/><path d="M38-94L60-128L82-94Z" fill="#4f6ba7"/><rect x="-20" y="-100" width="40" height="50" fill="#d8d4cb"/><path d="M-26-98L0-140L26-98Z" fill="#6684c2"/><path d="M-14 1V-26A14 14 0 0 1 14-26V1Z" fill="#6d4a26"/><path d="M0-140V-160L18-153L0-147Z" fill="#d9534f"/>',
  mountain: '<path d="M-120 0L-34-128L4-78L40-150L128 0Z" fill="#8f979c"/><path d="M40-150L128 0H46L20-70Z" fill="#7c858b"/><path d="M-34-128L-54-98L-38-104L-28-92L-14-102Z" fill="#fff"/><path d="M40-150L20-112L36-120L48-106L64-110Z" fill="#fff"/>',
  volcano: '<path d="M-118 0L-30-126H34L122 0Z" fill="#7c5a4c"/><path d="M34-126L122 0H40L14-60Z" fill="#6b4b3f"/><path d="M-30-126H34L24-98L10-112L2-70L-12-108L-20-96Z" fill="#f2683a"/><circle cx="-6" cy="-150" r="18" fill="#b9b2ad"/><circle cx="20" cy="-172" r="24" fill="#cbc5c0"/>',
  palm: '<ellipse cx="6" cy="0" rx="20" ry="5" fill="#0002"/><path d="M-4 0C2-24 2-40 8-60L14-58C10-38 10-22 6 0Z" fill="#a9773f"/><path d="M10-60C-6-80-26-76-34-60C-20-66-6-64 10-60Z" fill="#4c9f56"/><path d="M10-60C26-82 46-76 52-60C38-66 24-64 10-60Z" fill="#43924d"/><path d="M10-60C-8-62-22-50-24-36C-12-48 0-54 10-60Z" fill="#5bb066"/><path d="M10-60C28-60 40-50 42-36C30-48 20-54 10-60Z" fill="#54a65f"/>',
  barrel: '<rect x="-12" y="-28" width="24" height="29" rx="6" fill="#a06a37"/><rect x="-13" y="-23" width="26" height="4" fill="#6c6c6c"/><rect x="-13" y="-9" width="26" height="4" fill="#6c6c6c"/>',
  ship: '<path d="M-70-22H76L54 6H-48Z" fill="#8a5a33"/><path d="M-70-22H76L70-14H-64Z" fill="#a9743f"/><rect x="-3" y="-124" width="6" height="104" fill="#6d4a26"/><path d="M-46-108H46C38-84 38-62 46-40H-46C-38-62-38-84-46-108Z" fill="#fff6e0"/><path d="M3-140L30-131L3-122Z" fill="#33343a"/>',
  fern: '<path d="M0 0C-4-20-18-32-34-34C-22-22-12-12 0 0Z" fill="#4f9448"/><path d="M0 0C4-20 18-32 34-34C22-22 12-12 0 0Z" fill="#478a41"/><path d="M0 0C-9-22-7-40 0-54C7-40 9-22 0 0Z" fill="#62aa57"/>',
  bone: '<g transform="rotate(-20)"><rect x="-20" y="-12" width="40" height="8" rx="4" fill="#f6efdf"/><circle cx="-21" cy="-13" r="6" fill="#f6efdf"/><circle cx="-21" cy="-3" r="6" fill="#f6efdf"/><circle cx="21" cy="-13" r="6" fill="#f6efdf"/><circle cx="21" cy="-3" r="6" fill="#f6efdf"/></g>',
  gear: '<circle cx="0" cy="-20" r="17" fill="none" stroke="#a9742f" stroke-width="9" stroke-dasharray="8 5.35"/><circle cx="0" cy="-20" r="14" fill="#c98e43"/><circle cx="0" cy="-20" r="5" fill="#6b4a20"/>',
  factory: '<ellipse cx="4" cy="1" rx="50" ry="8" fill="#0002"/><rect x="24" y="-84" width="13" height="60" fill="#8d4b38"/><circle cx="31" cy="-96" r="10" fill="#d8d3cc"/><circle cx="44" cy="-110" r="14" fill="#e3dfd9"/><path d="M-42 1V-40L-18-54V-40L6-54V-40L42-40V1Z" fill="#b56a4c"/><rect x="-32" y="-26" width="14" height="12" fill="#ffd87a"/><rect x="-8" y="-26" width="14" height="12" fill="#ffd87a"/><rect x="18" y="-22" width="14" height="23" fill="#5e3a22"/>',
  airship: '<ellipse cx="0" cy="-104" rx="76" ry="30" fill="#c98e43"/><path d="M-76-104A76 30 0 0 0 76-104Z" fill="#b27a35"/><path d="M66-104L98-124V-84Z" fill="#8d4b38"/><path d="M-26-76L-20-58M26-76L20-58" stroke="#5e3a22" stroke-width="3"/><path d="M-30-60H30L22-42H-22Z" fill="#7d5230"/><ellipse cx="0" cy="0" rx="50" ry="8" fill="#0002"/>',
  crystal: '<path d="M-6 0L-16-30L-6-54L6-30L4 0Z" fill="#7fe7f0"/><path d="M4 0L6-22L16-38L24-20L16 0Z" fill="#5bcbdc"/><path d="M-6-54L6-30L4 0H-2Z" fill="#a9f4f8"/>',
  crater: '<ellipse cx="0" cy="-6" rx="34" ry="13" fill="#7f70ae"/><ellipse cx="0" cy="-4" rx="25" ry="8" fill="#66589a"/>',
  dome: '<ellipse cx="4" cy="0" rx="48" ry="9" fill="#0002"/><path d="M-42-4A42 42 0 0 1 42-4Z" fill="#cfe9ff"/><path d="M8-45A42 42 0 0 1 42-4H14Z" fill="#a8d3f2"/><rect x="-46" y="-8" width="92" height="9" rx="4" fill="#747d92"/><rect x="-9" y="-20" width="18" height="14" fill="#5a6378"/>',
  antenna: '<path d="M-14 0L0-54L14 0" stroke="#6d7690" stroke-width="5" fill="none"/><path d="M-22-60A24 24 0 0 0 16-38Z" fill="#dfe6f5"/><circle cx="6" cy="-64" r="5" fill="#ff7b7b"/>',
  rocket: '<ellipse cx="2" cy="0" rx="40" ry="9" fill="#0002"/><path d="M-20-18L-40 2H-16ZM20-18L40 2H16Z" fill="#d9534f"/><path d="M-20-6C-26-60-16-104 0-130C16-104 26-60 20-6Z" fill="#f3f5fa"/><path d="M0-130C16-104 26-60 20-6H6C10-60 8-104 0-130Z" fill="#d5dbe8"/><circle cx="0" cy="-74" r="11" fill="#58a9d8" stroke="#747d92" stroke-width="4"/>',
  mushroom: '<rect x="-7" y="-22" width="14" height="23" rx="6" fill="#fbf1dc"/><path d="M-28-20A28 24 0 0 1 28-20Z" fill="#d5504a"/><circle cx="-11" cy="-30" r="4.500" fill="#fff"/><circle cx="7" cy="-35" r="5" fill="#fff"/><circle cx="17" cy="-25" r="3.500" fill="#fff"/>',
  cactus: '<ellipse cx="4" cy="0" rx="20" ry="5" fill="#0002"/><rect x="-8" y="-56" width="16" height="57" rx="8" fill="#4f9a5c"/><path d="M-8-22H-20V-40" stroke="#4f9a5c" stroke-width="11" stroke-linecap="round" fill="none"/><path d="M8-30H20V-46" stroke="#468e53" stroke-width="11" stroke-linecap="round" fill="none"/>',
  dune: '<path d="M-60 0C-36-6-22-26 2-26C28-26 34-4 64 0Z" fill="#dcb168"/><path d="M2-26C28-26 34-4 64 0H22C16-10 12-20 2-26Z" fill="#cfa056"/>',
  pyramid: '<path d="M-104 0L0-124L110 0Z" fill="#e3b862"/><path d="M0-124L110 0H26Z" fill="#c99b48"/><path d="M-78-31H92M-52-62H60M-26-93H32" stroke="#b88a3b" stroke-width="2"/>',
  ruin: '<rect x="-64" y="-8" width="128" height="9" fill="#cfc8b8"/><rect x="-54" y="-70" width="16" height="62" fill="#e2dccd"/><rect x="-20" y="-70" width="16" height="62" fill="#e2dccd"/><rect x="14" y="-42" width="16" height="34" fill="#d5cebd"/><rect x="42" y="-56" width="14" height="48" fill="#d5cebd"/><rect x="-62" y="-82" width="66" height="13" fill="#cfc8b8"/>',
  mesa: '<ellipse cx="4" cy="0" rx="112" ry="13" fill="#0002"/><path d="M-104 0L-82-70H-66L-58-112H44L54-66H74L100 0Z" fill="#c9824c"/><path d="M44-112L54-66H74L100 0H40L22-112Z" fill="#ad6b3a"/><path d="M-90-44H88M-62-92H48" stroke="#9c5d31" stroke-width="5"/>',
  lighthouse: '<ellipse cx="4" cy="0" rx="42" ry="9" fill="#0002"/><path d="M-24 0L-15-112H15L24 0Z" fill="#fff"/><path d="M-22-26L-20-50H20L22-26ZM-18-74L-16-98H16L18-74Z" fill="#d9534f"/><rect x="-20" y="-118" width="40" height="8" fill="#54606b"/><rect x="-12" y="-138" width="24" height="20" fill="#ffe48a"/><path d="M-17-138L0-156L17-138Z" fill="#d9534f"/>',
  planet: '<circle cx="0" cy="-70" r="46" fill="#ff9d7a"/><path d="M-46-70A46 46 0 0 0 46-70Z" fill="#e57f66"/><ellipse cx="0" cy="-70" rx="82" ry="17" fill="none" stroke="#ffe0a3" stroke-width="9" transform="rotate(-14 0 -70)"/><path d="M-45-76A46 46 0 0 1 45-76Z" fill="#ff9d7a"/>',
  star: '<path d="M0-30L4-14L20-10L4-6L0 10L-4-6L-20-10L-4-14Z" fill="#fff3b0"/>',
  coral: '<path d="M0 0V-26M0-14L-16-34M0-20L16-40M-16-34V-46M16-40V-52M0-26L-4-48" stroke="#ef7f8c" stroke-width="8" stroke-linecap="round" fill="none"/>',
  weed: '<path d="M-10 0C-20-18 0-28-10-48M2 0C12-22-8-36 4-64M14 0C22-14 8-24 16-40" stroke="#2f8f6b" stroke-width="7" stroke-linecap="round" fill="none"/>',
  shell: '<path d="M0 0L-22-14A22 20 0 0 1 22-14Z" fill="#ffd3b8"/><path d="M0 0L-10-31M0 0V-34M0 0L10-31" stroke="#e8a27f" stroke-width="3"/>',
  fountain: '<ellipse cx="0" cy="-4" rx="50" ry="18" fill="#a7a49c"/><ellipse cx="0" cy="-8" rx="41" ry="13" fill="#7cc6e4"/><rect x="-6" y="-46" width="12" height="38" fill="#bdb9b0"/><ellipse cx="0" cy="-46" rx="20" ry="7" fill="#a7a49c"/><path d="M0-66C-14-60-16-48-16-46M0-66C14-60 16-48 16-46" stroke="#cdeefa" stroke-width="4" fill="none"/>',
  // medieval
  cottage: '<ellipse cx="4" cy="1" rx="40" ry="8" fill="#0002"/><rect x="-28" y="-26" width="56" height="27" fill="#f3e3c0"/><path d="M-28-26H28M-10-26V1M10-26V1" stroke="#8a5a33" stroke-width="4"/><path d="M-38-22L-22-52H22L38-22Z" fill="#d6b25e"/><path d="M4-52H22L38-22H14Z" fill="#c29c4a"/><rect x="-6" y="-16" width="12" height="17" fill="#6d4a26"/><rect x="14" y="-60" width="8" height="16" fill="#a7a49c"/>',
  windmill: '<ellipse cx="4" cy="1" rx="34" ry="8" fill="#0002"/><path d="M-22 1L-14-70H14L22 1Z" fill="#f0e6d2"/><path d="M4-70H14L22 1H8Z" fill="#dccfb4"/><path d="M-18-68L0-90L18-68Z" fill="#b4553f"/><rect x="-6" y="-20" width="12" height="21" rx="6" fill="#7d5230"/><g transform="rotate(18 0 -70)"><path d="M0-70V-128M0-70V-12M0-70H-58M0-70H58" stroke="#7d5230" stroke-width="4"/><path d="M2-126H16V-80H2ZM-2-14H-16V-60H-2ZM-56-68V-54H-10V-68ZM56-72V-86H10V-72Z" fill="#fff6e0" stroke="#b9a88a" stroke-width="2"/></g><circle cx="0" cy="-70" r="5" fill="#5e3a22"/>',
  well: '<ellipse cx="0" cy="-3" rx="24" ry="10" fill="#8f8c84"/><ellipse cx="0" cy="-14" rx="24" ry="10" fill="#b8b5ad"/><ellipse cx="0" cy="-14" rx="16" ry="6" fill="#4f86a3"/><path d="M-20-14V-48M20-14V-48" stroke="#7d5230" stroke-width="5"/><path d="M-30-44L0-64L30-44Z" fill="#b4553f"/>',
  field: '<path d="M-92 14L-58-46H78L98 14Z" fill="#cfb45c"/><path d="M-74 14L-44-46M-50 14L-24-46M-26 14L-6-46M-2 14L14-46M22 14L34-46M46 14L54-46M72 14L72-46" stroke="#b1953f" stroke-width="7"/>',
  greens: '<path d="M-92 14L-58-46H78L98 14Z" fill="#8a6a44"/><path d="M-74 14L-44-46M-50 14L-24-46M-26 14L-6-46M-2 14L14-46M22 14L34-46M46 14L54-46M72 14L72-46" stroke="#5fa34f" stroke-width="9" stroke-dasharray="5 6"/>',
  fence: '<path d="M-44-18H44M-44-8H44" stroke="#a9773f" stroke-width="5"/><path d="M-40 1V-26M-14 1V-26M14 1V-26M40 1V-26" stroke="#8a5a33" stroke-width="7" stroke-linecap="round"/>',
  hay: '<ellipse cx="3" cy="0" rx="24" ry="6" fill="#0002"/><path d="M-22 0C-24-22-10-38 0-38C10-38 24-22 22 0Z" fill="#e2bf5f"/><path d="M-12-8L-8-26M2-6V-30M12-8L10-24" stroke="#c39f42" stroke-width="3"/>',
  stall: '<ellipse cx="3" cy="1" rx="32" ry="6" fill="#0002"/><rect x="-26" y="-16" width="52" height="17" fill="#a9773f"/><path d="M-24-16V-40M24-16V-40" stroke="#7d5230" stroke-width="4"/><path d="M-32-36L-24-54H24L32-36Z" fill="#d9634d"/><path d="M-19-54H-7L-10-36H-24ZM7-54H19L24-36H10Z" fill="#fff2d0"/><circle cx="-14" cy="-19" r="5" fill="#e88b3a"/><circle cx="-3" cy="-19" r="5" fill="#6fae53"/><circle cx="9" cy="-19" r="5" fill="#d9534f"/>',
  deer: '<ellipse cx="2" cy="0" rx="22" ry="5" fill="#0002"/><path d="M-14-2V-18M-6-2V-18M8-2V-18M15-2V-18" stroke="#8a5a33" stroke-width="4"/><ellipse cx="0" cy="-22" rx="19" ry="9" fill="#b47c46"/><path d="M12-24L20-42L30-40L22-20Z" fill="#b47c46"/><ellipse cx="27" cy="-42" rx="8" ry="5" fill="#a56e3b"/><path d="M22-46L16-60M19-54L25-62M26-46L30-60M28-54L36-58" stroke="#7d5230" stroke-width="2.500" fill="none"/>',
  log: '<path d="M-26-14H22V-1H-26Z" fill="#8a5a33"/><circle cx="22" cy="-7.500" r="7" fill="#d9b27c"/><circle cx="22" cy="-7.500" r="3" fill="#b98652"/><path d="M-18-14C-14-22-8-22-6-14Z" fill="#6da45f"/>',
  deadtree: '<ellipse cx="3" cy="0" rx="18" ry="5" fill="#0002"/><path d="M-3 0L-2-60M-2-30L-20-50M-2-38L18-58M-20-50L-30-52M-20-50L-20-66M18-58L16-74M18-58L32-62M-2-60L-8-78" stroke="#5b4a3f" stroke-width="7" stroke-linecap="round" fill="none"/>',
  crag: '<ellipse cx="4" cy="0" rx="52" ry="9" fill="#0002"/><path d="M-50 0L-36-52L-24-40L-8-104L10-66L24-86L48 0Z" fill="#8b867e"/><path d="M-8-104L10-66L4 0H-14Z" fill="#a09a90"/><path d="M24-86L48 0H18Z" fill="#6f6a63"/>',
  keep: '<ellipse cx="4" cy="2" rx="118" ry="16" fill="#0003"/><path d="M-112 2L-96-34H98L114 2Z" fill="#6f6a63"/><rect x="-62" y="-104" width="124" height="80" fill="#59555c"/><rect x="-92" y="-138" width="38" height="112" fill="#4d4950"/><rect x="54" y="-138" width="38" height="112" fill="#454148"/><path d="M-100-136L-73-184L-46-136ZM46-136L73-184L100-136Z" fill="#8e2f35"/><rect x="-24" y="-158" width="48" height="70" fill="#666168"/><path d="M-32-156L0-212L32-156Z" fill="#a8383f"/><path d="M-62-104V-114H-48V-104H-34V-114H-24M24-114H34V-104H48V-114H62V-104" fill="none" stroke="#59555c" stroke-width="8"/><path d="M-20-24V-58A20 20 0 0 1 20-58V-24Z" fill="#2c2a30"/><path d="M-12-24V-56M0-24V-60M12-24V-56" stroke="#7a757d" stroke-width="3"/><circle cx="-73" cy="-104" r="7" fill="#ffb347"/><circle cx="73" cy="-104" r="7" fill="#ffb347"/><circle cx="0" cy="-124" r="8" fill="#ffb347"/><path d="M0-212V-234L24-226L0-218Z" fill="#ffd23f"/>',
  fire: '<ellipse cx="0" cy="-2" rx="16" ry="5" fill="#4d4950"/><path d="M-12-6H12L8 0H-8Z" fill="#5b5660"/><path d="M-11-6C-16-22-3-24-4-42C8-32 16-20 11-6Z" fill="#f2683a"/><path d="M-5-6C-7-16 0-18 1-28C7-20 9-12 5-6Z" fill="#ffd23f"/>',
  nest: '<ellipse cx="0" cy="-5" rx="34" ry="13" fill="#7d5a38"/><ellipse cx="0" cy="-9" rx="25" ry="8" fill="#5e4229"/><ellipse cx="-10" cy="-15" rx="8" ry="11" fill="#f3e6c8"/><ellipse cx="6" cy="-17" rx="9" ry="12" fill="#d8ecc6"/><path d="M3-22L7-16L3-11" stroke="#8aa574" stroke-width="2" fill="none"/>',
  // pirate
  pier: '<path d="M-56-6H56V8H-56Z" fill="#a9743f"/><path d="M-44-6V8M-32-6V8M-20-6V8M-8-6V8M4-6V8M16-6V8M28-6V8M40-6V8" stroke="#7d5230" stroke-width="3"/><path d="M-50-14V16M-18-14V16M18-14V16M50-14V16" stroke="#6d4a26" stroke-width="7" stroke-linecap="round"/>',
  crate: '<rect x="-15" y="-28" width="30" height="29" fill="#b98652"/><path d="M-15-28H15V1H-15ZM-15-28L15 1M15-28L-15 1" fill="none" stroke="#7d5230" stroke-width="4"/>',
  tavern: '<ellipse cx="4" cy="1" rx="52" ry="9" fill="#0002"/><rect x="-42" y="-34" width="84" height="35" fill="#d9b27c"/><rect x="-46" y="-66" width="92" height="34" fill="#f0dfb9"/><path d="M-46-32H46M-24-66V-32M0-66V-32M24-66V-32" stroke="#7d5230" stroke-width="4"/><path d="M-56-62L-34-96H34L56-62Z" fill="#8d4b38"/><rect x="-10" y="-24" width="20" height="25" fill="#5e3a22"/><rect x="18" y="-24" width="14" height="13" fill="#ffd87a"/><rect x="-32" y="-24" width="14" height="13" fill="#ffd87a"/><path d="M42-30H62V-26" stroke="#5e3a22" stroke-width="3" fill="none"/><rect x="52" y="-26" width="18" height="13" rx="2" fill="#5fae7a"/>',
  boat: '<path d="M-34-12H34L24 2H-24Z" fill="#a9743f"/><path d="M-34-12H34L30-7H-30Z" fill="#c9925a"/><path d="M-10-10L14-26" stroke="#7d5230" stroke-width="4" stroke-linecap="round"/>',
  wreck: '<path d="M-78 4C-60-8 40 10 84 0L70 16H-60Z" fill="#dff3f7" opacity="0.7"/><g transform="rotate(-14)"><path d="M-66-30H40L62-10L34 6H-44Z" fill="#6d4a2e"/><path d="M-66-30H40L46-24H-60Z" fill="#8a6240"/><path d="M-30-6A9 9 0 0 1-12-6ZM8-10A8 8 0 0 1 24-10Z" fill="#2e2118"/><path d="M-20-30L-28-96M20-30V-62" stroke="#5b3d24" stroke-width="7"/><path d="M-27-88L12-78L-2-58L4-48L-24-44Z" fill="#e8ddc4"/></g>',
  xmark: '<path d="M-20-18L18 4M18-18L-20 4" stroke="#c9403a" stroke-width="9" stroke-linecap="round"/>',
  gold: '<ellipse cx="0" cy="-3" rx="30" ry="8" fill="#e0a92b"/><path d="M-26-5C-16-24 14-26 26-5Z" fill="#ffd23f"/><circle cx="-8" cy="-14" r="3.500" fill="#fff3b0"/><circle cx="9" cy="-11" r="4" fill="#d9534f"/><circle cx="-17" cy="-6" r="3" fill="#58a9d8"/>',
  searock: '<path d="M-52 4C-30-6 34-6 56 4L44 12H-40Z" fill="#dff3f7" opacity="0.65"/><path d="M-42 2L-30-34L-18-22L-4-66L10-34L22-48L44 2Z" fill="#5c6670"/><path d="M-4-66L10-34L6 2H-10Z" fill="#76828c"/>',
  tentacle: '<ellipse cx="0" cy="2" rx="28" ry="8" fill="#cfe9ee" opacity="0.6"/><path d="M-12 2C-16-34-32-44-22-72C-14-94 14-94 16-74C17-62 4-60 2-68" stroke="#b5476b" stroke-width="17" stroke-linecap="round" fill="none"/><path d="M-6-4C-9-34-24-48-15-70" stroke="#f0a9bd" stroke-width="6" stroke-dasharray="1 11" stroke-linecap="round" fill="none"/>',
  fort: '<ellipse cx="4" cy="2" rx="112" ry="15" fill="#0003"/><path d="M-106 2V-70H-92V-58H-78V-70H-64V-46L-48-52L-38-34H40V-66H54V-54H68V-66H82V-54H96V2Z" fill="#7d8583"/><path d="M40-66H54V-54H68V-66H82V-54H96V2H40Z" fill="#6b7371"/><rect x="-96" y="-122" width="40" height="54" fill="#8a9290"/><path d="M-102-120V-136H-90V-126H-82V-136H-70V-126H-62V-136H-50V-120Z" fill="#737b79"/><path d="M-22 2V-22A20 20 0 0 1 18-22V2Z" fill="#2b3234"/><path d="M-76-136V-178" stroke="#4d3a28" stroke-width="5"/><path d="M-76-178H-34L-44-164L-34-150H-76Z" fill="#26282d"/><circle cx="-58" cy="-166" r="6" fill="#fff"/><path d="M-66-156L-50-162M-50-156L-66-162" stroke="#fff" stroke-width="3"/><path d="M52-20L60-44M74-10L70-34" stroke="#4f5755" stroke-width="4"/>',
  cannon: '<path d="M-20-18L22-26V-12L-20-6Z" fill="#33383d"/><circle cx="-12" cy="-6" r="9" fill="#7d5230"/><circle cx="-12" cy="-6" r="3" fill="#33383d"/><circle cx="14" cy="-3" r="4" fill="#33383d"/>',
  // prehistoric
  longneck: '<ellipse cx="4" cy="2" rx="76" ry="11" fill="#0002"/><path d="M-30 0V-34M-14 0V-34M16 0V-34M32 0V-34" stroke="#5c8f5b" stroke-width="13" stroke-linecap="round"/><path d="M-92-18C-70-34-52-54-24-58C2-64 28-60 42-48C54-70 54-110 72-128C82-136 98-132 102-124L84-118C76-104 72-66 58-40C48-24 10-24-22-28C-50-32-70-20-92-18Z" fill="#74aa6c"/><path d="M-30-48C-6-56 22-52 36-42" stroke="#5c8f5b" stroke-width="5" stroke-dasharray="1 12" stroke-linecap="round" fill="none"/><circle cx="88" cy="-126" r="2.500" fill="#26382a"/>',
  bigfern: '<ellipse cx="0" cy="0" rx="34" ry="8" fill="#0002"/><path d="M0 0C-10-34-34-52-62-50C-42-34-22-20 0 0ZM0 0C10-34 34-52 62-50C42-34 22-20 0 0Z" fill="#3f8a45"/><path d="M0 0C-18-38-28-64-20-88C-2-64 4-34 0 0ZM0 0C18-38 28-64 20-88C2-64-4-34 0 0Z" fill="#57a552"/><path d="M0 0C-9-46-7-78 0-104C7-78 9-46 0 0Z" fill="#74bf62"/>',
  lavapool: '<ellipse cx="0" cy="0" rx="66" ry="24" fill="#5b463d"/><ellipse cx="0" cy="0" rx="54" ry="17" fill="#e8562f"/><ellipse cx="-8" cy="-2" rx="32" ry="8" fill="#ffb03a"/><circle cx="26" cy="4" r="5" fill="#ffd97a"/>',
  vent: '<ellipse cx="2" cy="0" rx="34" ry="7" fill="#0002"/><path d="M-32 0L-10-34H10L32 0Z" fill="#6b574d"/><path d="M-10-34H10L4-20L-2-28Z" fill="#f2683a"/><circle cx="-3" cy="-48" r="9" fill="#b9b2ad" opacity="0.8"/><circle cx="8" cy="-64" r="13" fill="#cbc5c0" opacity="0.7"/>',
  basalt: '<path d="M-26 0V-22L-16-28L-6-22V0Z" fill="#5f534d"/><path d="M-8 0V-38L4-45L16-38V0Z" fill="#75675f"/><path d="M14 0V-18L22-23L30-18V0Z" fill="#54483f"/><path d="M-8-38L4-45L16-38L4-32Z" fill="#8d7e74"/>',
  mammoth: '<ellipse cx="2" cy="2" rx="62" ry="10" fill="#0002"/><path d="M-34 0V-28M-16 0V-28M14 0V-28M30 0V-28" stroke="#6e4527" stroke-width="15" stroke-linecap="round"/><path d="M-54-14C-62-52-40-80-6-78C8-94 44-94 52-66C56-50 52-38 46-30C20-18-30-12-54-14Z" fill="#8a5a36"/><path d="M-50-18L-44-30L-36-16L-26-30L-18-15L-6-30L2-16L12-30L20-18" stroke="#6e4527" stroke-width="6" fill="none" stroke-linejoin="round"/><path d="M48-56C66-46 62-18 56-6C52-2 48-4 50-10C54-26 50-34 42-38Z" fill="#7c4f2e"/><path d="M44-34C54-14 74-14 82-34" stroke="#fff6e0" stroke-width="7" stroke-linecap="round" fill="none"/><circle cx="36" cy="-60" r="3.500" fill="#2e1d10"/><path d="M14-70C6-58 8-42 20-40C28-50 26-64 14-70Z" fill="#6e4527"/>',
  grass: '<path d="M-14 0C-16-14-22-20-26-24M-6 0C-6-18-10-28-12-36M2 0C2-18 4-28 8-38M10 0C12-14 18-20 24-26" stroke="#b39a45" stroke-width="5" stroke-linecap="round" fill="none"/>',
  ribs: '<path d="M-60 0C-64-34-50-50-34-52M-34 0C-40-44-24-62-8-62M-6 0C-14-46 4-64 18-60M22 0C16-36 30-52 44-46" stroke="#f3ead4" stroke-width="8" stroke-linecap="round" fill="none"/><path d="M-40-52C-10-72 26-70 52-44" stroke="#e2d6b8" stroke-width="9" stroke-linecap="round" fill="none"/>',
  skull: '<ellipse cx="4" cy="1" rx="54" ry="9" fill="#0002"/><path d="M-52-6C-58-46-28-66 6-62C34-60 58-44 60-26L56-10L38-14L34-4L22-12L16-2L4-12L-4-2L-16-12Z" fill="#f1e7cf"/><circle cx="-14" cy="-36" r="11" fill="#5b4a3f"/><circle cx="38" cy="-36" r="4" fill="#5b4a3f"/><path d="M-22 0H44L36-6H-14Z" fill="#dccfae"/>',
  // steampunk
  townhouse: '<ellipse cx="4" cy="1" rx="34" ry="7" fill="#0002"/><rect x="-26" y="-78" width="52" height="79" fill="#a65f47"/><path d="M-26-78V-90L0-108L26-90V-78Z" fill="#5e3a22"/><rect x="12" y="-120" width="9" height="28" fill="#7d4535"/><path d="M-18-68H-6V-52H-18ZM6-68H18V-52H6ZM-18-42H-6V-26H-18ZM6-42H18V-26H6Z" fill="#ffd87a"/><rect x="-7" y="-20" width="14" height="21" fill="#4d3324"/><path d="M-26-46H26" stroke="#c98e43" stroke-width="3"/>',
  lamp: '<path d="M0 0V-52" stroke="#4d3a28" stroke-width="5"/><rect x="-8" y="-68" width="16" height="18" rx="3" fill="#ffe48a" stroke="#4d3a28" stroke-width="3"/><path d="M-10-68L0-78L10-68Z" fill="#4d3a28"/>',
  clocktower: '<ellipse cx="4" cy="2" rx="62" ry="12" fill="#0003"/><path d="M-52 2V-20H54V2Z" fill="#6b4a2c"/><rect x="-36" y="-150" width="72" height="132" fill="#a9743f"/><rect x="6" y="-150" width="30" height="132" fill="#92612f"/><circle cx="0" cy="-112" r="27" fill="#fff6dc" stroke="#d9a441" stroke-width="7"/><path d="M0-112V-130M0-112L12-104" stroke="#4d3324" stroke-width="5" stroke-linecap="round"/><path d="M-46-148H46L30-168H-30Z" fill="#6b4a2c"/><path d="M-22-168L0-212L22-168Z" fill="#d9a441"/><circle cx="-18" cy="-52" r="13" fill="none" stroke="#d9a441" stroke-width="7" stroke-dasharray="6 4.200"/><circle cx="14" cy="-44" r="17" fill="none" stroke="#e3b95c" stroke-width="7" stroke-dasharray="7 4.900"/>',
  citadel: '<ellipse cx="4" cy="3" rx="130" ry="17" fill="#0003"/><path d="M-126 3V-52H126V3Z" fill="#7a5836"/><path d="M-126-52H126V-40H-126Z" fill="#d9a441"/><rect x="-104" y="-112" width="50" height="62" fill="#a9743f"/><rect x="54" y="-112" width="50" height="62" fill="#92612f"/><path d="M-110-110L-79-144L-48-110ZM48-110L79-144L110-110Z" fill="#5e3a22"/><path d="M-44-52V-132A44 44 0 0 1 44-132V-52Z" fill="#b98346"/><circle cx="0" cy="-116" r="29" fill="none" stroke="#5e3a22" stroke-width="13" stroke-dasharray="13 9.800"/><circle cx="0" cy="-116" r="21" fill="#d9a441"/><circle cx="0" cy="-116" r="8" fill="#5e3a22"/><path d="M-20 3V-20A20 20 0 0 1 20-20V3Z" fill="#33231a"/><path d="M-90-112V-168M-68-112V-156M72-112V-162" stroke="#7d4535" stroke-width="11"/><circle cx="-92" cy="-182" r="14" fill="#e3dfd9" opacity="0.85"/><circle cx="-66" cy="-170" r="11" fill="#d8d3cc" opacity="0.85"/><circle cx="74" cy="-178" r="14" fill="#e3dfd9" opacity="0.85"/>',
  crane: '<ellipse cx="0" cy="1" rx="26" ry="6" fill="#0002"/><path d="M-14 0L-4-112H6L16 0M-11-28H13M-9-56H10M-6-84H8" stroke="#8d6a3a" stroke-width="6" fill="none"/><path d="M-34-112H78" stroke="#8d6a3a" stroke-width="8"/><path d="M0-132L-30-112M0-132L70-112" stroke="#6d4a26" stroke-width="3"/><path d="M66-110V-70" stroke="#33383d" stroke-width="3"/><rect x="54" y="-70" width="24" height="20" fill="#b98652" stroke="#7d5230" stroke-width="3"/>',
  mast: '<ellipse cx="4" cy="1" rx="36" ry="8" fill="#0002"/><path d="M-20 0L-9-120H9L20 0M-17-36H17M-13-76H13M-17-36L13-76M17-36L-13-76" stroke="#7a5836" stroke-width="6" fill="none"/><rect x="-34" y="-128" width="68" height="11" fill="#a9743f"/><path d="M-32-128V-142M-11-142V-128M11-142V-128M32-128V-142M-32-142H32" stroke="#7a5836" stroke-width="3"/><path d="M0-142V-168L22-160L0-152Z" fill="#c9503f"/>',
  pipes: '<path d="M-50-4H-18V-34H14V-14H50" stroke="#8d6a3a" stroke-width="15" fill="none" stroke-linejoin="round"/><path d="M-50-7H-21V-37H17V-17H50" stroke="#d9a441" stroke-width="4" fill="none" stroke-linejoin="round"/><circle cx="-2" cy="-48" r="9" fill="none" stroke="#c9503f" stroke-width="5"/><path d="M-2-39V-34" stroke="#5e3a22" stroke-width="5"/>',
  cog: '<circle cx="0" cy="-8" r="38" fill="none" stroke="#9a7440" stroke-width="16" stroke-dasharray="15 9.500" opacity="0.75"/><circle cx="0" cy="-8" r="33" fill="#b28a50" opacity="0.8"/><circle cx="0" cy="-8" r="12" fill="#8d6a3a" opacity="0.8"/>',
  // sci-fi
  pad: '<ellipse cx="0" cy="0" rx="78" ry="30" fill="#6b7288"/><ellipse cx="0" cy="-5" rx="78" ry="30" fill="#8b93aa"/><ellipse cx="0" cy="-5" rx="58" ry="21" fill="none" stroke="#ffd23f" stroke-width="5" stroke-dasharray="16 11"/><path d="M-14-13V3M14-13V3M-14-5H14" stroke="#f3f5fa" stroke-width="6"/>',
  rover: '<ellipse cx="0" cy="1" rx="36" ry="7" fill="#0002"/><rect x="-30" y="-28" width="52" height="17" rx="5" fill="#eef1f8"/><rect x="-8" y="-42" width="26" height="16" rx="6" fill="#7fc4e8"/><path d="M-22-28V-46M-28-48L-14-44" stroke="#6d7690" stroke-width="4"/><circle cx="-20" cy="-8" r="9" fill="#4a5168"/><circle cx="2" cy="-8" r="9" fill="#4a5168"/><circle cx="22" cy="-8" r="9" fill="#4a5168"/>',
  dish: '<ellipse cx="3" cy="1" rx="32" ry="7" fill="#0002"/><path d="M-14 0L0-34L14 0Z" fill="#7a8298"/><path d="M-44-64A48 48 0 0 0 28-14Z" fill="#eef1f8"/><path d="M-44-64A48 48 0 0 0 28-14C2-20-28-42-44-64Z" fill="#c9d0e0"/><path d="M-8-39L22-68" stroke="#7a8298" stroke-width="4"/><circle cx="24" cy="-70" r="6" fill="#ff7b7b"/>',
  solar: '<path d="M0 0V-16" stroke="#6d7690" stroke-width="6"/><path d="M-46-10L-32-46H50L36-10Z" fill="#2f5fa8"/><path d="M-39-28H43M-18-46L-32-10M4-46L-6-10M27-46L16-10" stroke="#a9c8ee" stroke-width="3"/>',
  ufo: '<ellipse cx="0" cy="0" rx="46" ry="9" fill="#0002"/><path d="M-28-62L-46-4H46L28-62Z" fill="#b9ffcf" opacity="0.4"/><path d="M-26-84A26 26 0 0 1 26-84Z" fill="#b9f0ff"/><ellipse cx="0" cy="-78" rx="62" ry="17" fill="#8b93aa"/><ellipse cx="0" cy="-83" rx="62" ry="14" fill="#b4bccf"/><circle cx="-36" cy="-78" r="5" fill="#ffd23f"/><circle cx="-12" cy="-73" r="5" fill="#ff7b7b"/><circle cx="12" cy="-73" r="5" fill="#ffd23f"/><circle cx="36" cy="-78" r="5" fill="#ff7b7b"/>',
  glow: '<ellipse cx="0" cy="0" rx="58" ry="21" fill="#5b4a93"/><ellipse cx="0" cy="0" rx="48" ry="15" fill="#4fd8c4"/><ellipse cx="-8" cy="-2" rx="27" ry="7" fill="#b6fff0"/>',
  cluster: '<ellipse cx="2" cy="0" rx="46" ry="9" fill="#0002"/><path d="M-34 0L-46-42L-34-66L-20-40L-20 0Z" fill="#c79bf2"/><path d="M-16 0L-24-66L-6-112L14-62L10 0Z" fill="#8fe9f2"/><path d="M-6-112L14-62L10 0H0Z" fill="#5bcbdc"/><path d="M12 0L16-46L32-74L46-40L36 0Z" fill="#e7a6ea"/><path d="M32-74L46-40L36 0H28Z" fill="#c67fd0"/>',
  station: '<ellipse cx="4" cy="3" rx="136" ry="18" fill="#0003"/><path d="M-132 3L-116-22H118L134 3Z" fill="#5d6680"/><path d="M-116-22H118V-16H-116Z" fill="#63e0c8"/><path d="M-96-22A42 42 0 0 1-12-22ZM12-22A42 42 0 0 1 96-22Z" fill="#dbe9fb"/><path d="M-54-64A42 42 0 0 1-12-22H-40ZM54-64A42 42 0 0 1 96-22H68Z" fill="#b5cdec"/><rect x="-24" y="-128" width="48" height="108" fill="#eef1f8"/><rect x="4" y="-128" width="20" height="108" fill="#c9d0e0"/><path d="M-60-132A60 18 0 0 0 60-132A60 26 0 0 0-60-132Z" fill="#8b93aa"/><path d="M-34-144A34 30 0 0 1 34-144Z" fill="#7fc4e8"/><path d="M0-174V-206" stroke="#8b93aa" stroke-width="5"/><circle cx="0" cy="-208" r="6" fill="#ff7b7b"/><path d="M-14-20V-44H14V-20Z" fill="#4a5168"/><path d="M-16-104H16M-16-84H16M-16-64H16" stroke="#58a9d8" stroke-width="7"/>',
  plate: '<path d="M-60 14L-44-24H60L46 14Z" fill="#9aa3bd"/><path d="M-60 14L-44-24H60L46 14ZM-8 14L8-24M-52-5H53" fill="none" stroke="#7a84a3" stroke-width="4"/>',
  // enchanted forest
  toadhouse: '<ellipse cx="4" cy="1" rx="44" ry="9" fill="#0002"/><path d="M-24 1C-28-24-22-46-16-54H18C24-46 30-24 26 1Z" fill="#fbf1dc"/><path d="M-62-44A62 54 0 0 1 64-44C40-34-38-34-62-44Z" fill="#c9478f"/><circle cx="-26" cy="-66" r="9" fill="#fff"/><circle cx="8" cy="-80" r="10" fill="#fff"/><circle cx="38" cy="-58" r="7" fill="#fff"/><path d="M-9 1V-18A10 10 0 0 1 11-18V1Z" fill="#7d5230"/><circle cx="-14" cy="-32" r="5" fill="#ffe48a"/><circle cx="17" cy="-32" r="5" fill="#ffe48a"/>',
  ring: '<ellipse cx="0" cy="0" rx="52" ry="20" fill="none" stroke="#d6f0b5" stroke-width="5" opacity="0.8"/><g fill="#fff6e6"><circle cx="-50" cy="-5" r="7"/><circle cx="-30" cy="-19" r="6"/><circle cx="0" cy="-25" r="6"/><circle cx="30" cy="-19" r="6"/><circle cx="50" cy="-5" r="7"/><circle cx="30" cy="11" r="8"/><circle cx="-30" cy="11" r="8"/><circle cx="0" cy="17" r="8"/></g><g fill="#e0605a"><circle cx="-50" cy="-8" r="5"/><circle cx="50" cy="-8" r="5"/><circle cx="0" cy="13" r="6"/><circle cx="0" cy="-27" r="4"/></g>',
  flowers: '<path d="M-22 0V-13M-8 0V-20M8 0V-14M22 0V-18" stroke="#4f9a4a" stroke-width="3"/><circle cx="-22" cy="-16" r="6" fill="#f48fb1"/><circle cx="-8" cy="-23" r="6" fill="#ffd23f"/><circle cx="8" cy="-17" r="6" fill="#b98cf0"/><circle cx="22" cy="-21" r="6" fill="#ff8a65"/>',
  lily: '<ellipse cx="0" cy="0" rx="78" ry="29" fill="#d9eec4"/><ellipse cx="0" cy="0" rx="68" ry="23" fill="#79cfe0"/><ellipse cx="-26" cy="4" rx="15" ry="6" fill="#4f9f62"/><ellipse cx="18" cy="-7" rx="17" ry="6" fill="#5bae6d"/><ellipse cx="34" cy="8" rx="12" ry="5" fill="#4f9f62"/><circle cx="18" cy="-11" r="6" fill="#ffb7d2"/><circle cx="-26" cy="1" r="5" fill="#fff"/>',
  lantern: '<path d="M0 0V-56C0-66 20-66 20-56V-50" stroke="#7d5230" stroke-width="5" fill="none"/><circle cx="20" cy="-38" r="16" fill="#fff3b0" opacity="0.5"/><rect x="13" y="-50" width="14" height="19" rx="5" fill="#ffe07a" stroke="#7d5230" stroke-width="2.500"/>',
  menhir: '<ellipse cx="3" cy="0" rx="22" ry="6" fill="#0002"/><path d="M-17 0L-13-56C-8-68 10-66 14-52L18 0Z" fill="#a6aea6"/><path d="M4-64C10-62 14-56 14-52L18 0H8Z" fill="#8b948c"/><path d="M-8-42L0-34L-8-26M0-34H7" stroke="#8fe3d6" stroke-width="3" fill="none"/>',
  elder: '<ellipse cx="6" cy="4" rx="140" ry="20" fill="#0003"/><path d="M-84 6C-50-8-38-50-40-110L-18-150H30L48-108C44-52 58-10 94 6C62 2 46-4 34-16C30-4 22 2 12 6C6-4-2-10-10-12C-14-2-22 4-34 6C-40-2-44-6-50-8C-58 0-70 4-84 6Z" fill="#7d5230"/><path d="M6-150H30L48-108C44-52 58-10 94 6C62 2 46-4 34-16C22-60 22-110 6-150Z" fill="#6a4427"/><circle cx="-92" cy="-150" r="66" fill="#3f8a55"/><circle cx="96" cy="-152" r="68" fill="#39804e"/><circle cx="-44" cy="-206" r="70" fill="#4c9a62"/><circle cx="52" cy="-210" r="74" fill="#459159"/><circle cx="4" cy="-170" r="70" fill="#5bab70"/><path d="M-18 2V-32A19 19 0 0 1 20-32V-4Z" fill="#33231a"/><circle cx="1" cy="-26" r="9" fill="#ffe07a"/><g fill="#fff3b0"><circle cx="-104" cy="-160" r="6"/><circle cx="-60" cy="-218" r="7"/><circle cx="0" cy="-190" r="7"/><circle cx="58" cy="-240" r="6"/><circle cx="110" cy="-164" r="7"/><circle cx="-30" cy="-140" r="5"/><circle cx="44" cy="-150" r="6"/></g>',
  // desert
  oasis: '<ellipse cx="0" cy="0" rx="120" ry="44" fill="#a5c878"/><ellipse cx="0" cy="0" rx="92" ry="31" fill="#f3e2ab"/><ellipse cx="0" cy="0" rx="82" ry="25" fill="#5cc0cf"/><ellipse cx="-16" cy="-6" rx="42" ry="8" fill="#a6e4ea"/>',
  adobe: '<ellipse cx="4" cy="1" rx="46" ry="8" fill="#0002"/><rect x="-38" y="-46" width="50" height="47" fill="#e0b173"/><rect x="8" y="-70" width="34" height="71" fill="#d09c5c"/><path d="M-42-46H16V-52H-42ZM4-70H46V-77H4Z" fill="#b98346"/><path d="M-20 1V-20A9 9 0 0 1-2-20V1Z" fill="#7d5230"/><rect x="19" y="-56" width="11" height="14" rx="5" fill="#7d5230"/><rect x="19" y="-32" width="11" height="14" rx="5" fill="#7d5230"/><circle cx="-26" cy="-34" r="4" fill="#7d5230"/>',
  bazaar: '<ellipse cx="3" cy="1" rx="38" ry="7" fill="#0002"/><path d="M-30 0V-34M30 0V-34" stroke="#7d5230" stroke-width="5"/><path d="M-40-32C-28-58 28-58 40-32C30-26 20-26 13-32C6-26-6-26-13-32C-20-26-30-26-40-32Z" fill="#7a4fa3"/><path d="M-13-32C-10-46-6-51 0-52C6-51 10-46 13-32C6-26-6-26-13-32Z" fill="#ffd23f"/><rect x="-24" y="-14" width="48" height="15" fill="#b98652"/><circle cx="-14" cy="-17" r="6" fill="#d9534f"/><circle cx="0" cy="-17" r="6" fill="#4fa3a8"/><circle cx="14" cy="-17" r="6" fill="#e88b3a"/>',
  camel: '<ellipse cx="2" cy="1" rx="40" ry="7" fill="#0002"/><path d="M-20 0V-28M-9 0V-28M13 0V-28M23 0V-28" stroke="#b47c46" stroke-width="6" stroke-linecap="round"/><path d="M-32-24C-32-42-22-44-17-56C-11-66-5-54 1-48C7-62 15-66 19-54C22-46 28-42 32-36C38-46 34-62 44-70L58-66L50-58C48-44 44-26 32-22C10-18-20-18-32-24Z" fill="#cf9a5b"/><path d="M-12-52H8L4-34H-10Z" fill="#c9403a"/>',
  pots: '<ellipse cx="0" cy="0" rx="28" ry="6" fill="#0002"/><path d="M-22 0C-32-14-26-26-18-28V-34H-8V-28C0-26 4-14-4 0Z" fill="#c26a45"/><path d="M4 0C-2-10 2-18 8-20V-25H16V-20C22-18 26-10 20 0Z" fill="#d98a55"/><path d="M-27-17H1" stroke="#f2d9b0" stroke-width="3"/>',
  obelisk: '<ellipse cx="4" cy="1" rx="26" ry="7" fill="#0002"/><path d="M-20 1V-10H20V1Z" fill="#c99b48"/><path d="M-12-10L-9-104L0-122L9-104L12-10Z" fill="#e9c884"/><path d="M0-122L9-104L12-10H3Z" fill="#cfa056"/><path d="M-5-88H4M-5-72H5M-6-56H4M-6-40H6" stroke="#9c6f2e" stroke-width="3"/>',
  serpent: '<ellipse cx="4" cy="2" rx="78" ry="13" fill="#0003"/><path d="M-68-8C-58-38-20-38-10-14C-2 8 40 6 52-14C62-34 46-60 26-74C10-86 12-116 38-122" stroke="#b98a35" stroke-width="29" stroke-linecap="round" fill="none"/><path d="M-68-12C-58-42-20-42-10-18C-2 4 40 2 50-16C58-34 44-60 24-76C10-88 12-116 38-124" stroke="#e3b862" stroke-width="13" stroke-dasharray="17 9" fill="none"/><path d="M22-142C36-152 66-142 72-124C60-112 34-108 24-116Z" fill="#d2a24a"/><circle cx="50" cy="-130" r="4.500" fill="#c9403a"/><path d="M72-124L90-118M84-120L92-126" stroke="#c9403a" stroke-width="4"/>',
  sunpyramid: '<ellipse cx="6" cy="3" rx="178" ry="20" fill="#0003"/><path d="M-170 3L-148-34H154L178 3Z" fill="#d9a653"/><path d="M-130-34L-108-72H114L138-34Z" fill="#e3b862"/><path d="M-90-72L-68-110H74L98-72Z" fill="#d9a653"/><path d="M-50-110L-32-140H38L58-110Z" fill="#e3b862"/><path d="M60 3L46-34H154L178 3ZM52-34L40-72H114L138-34ZM44-72L32-110H74L98-72ZM28-110L20-140H38L58-110Z" fill="#c08c3c"/><path d="M-22 3L-14-140H18L26 3Z" fill="#f2d594"/><path d="M-20-14H24M-19-34H23M-18-54H22M-17-74H21M-16-94H20M-15-114H19" stroke="#c99b48" stroke-width="4"/><circle cx="2" cy="-170" r="25" fill="#ffd23f"/><path d="M2-202V-214M2-138V-128M-30-170H-42M34-170H46M-21-193L-29-201M25-193L33-201M-21-147L-29-139M25-147L33-139" stroke="#ffb03a" stroke-width="7" stroke-linecap="round"/>',
  // underwater
  fan: '<path d="M0 0C-4-22-34-30-30-58C-26-74-8-66 0-78C8-66 28-74 32-56C34-30 4-22 0 0Z" fill="#c06bd0"/><path d="M0 0V-62M0-22L-19-46M0-22L20-46M0-40L-9-60M0-40L10-60" stroke="#8e459f" stroke-width="4" stroke-linecap="round"/>',
  brain: '<ellipse cx="2" cy="0" rx="38" ry="7" fill="#0002"/><path d="M-36 0A36 34 0 0 1 36 0Z" fill="#ffb45e"/><path d="M-26-4C-24-18-14-14-12-24M-8-2C-8-14 6-12 4-26M12-2C12-14 24-10 22-20" stroke="#df8a35" stroke-width="4" stroke-linecap="round" fill="none"/>',
  fish: '<path d="M-20-40C-8-54 14-54 24-40C14-26-8-26-20-40Z" fill="#ffb03a"/><path d="M-16-40L-34-52V-28Z" fill="#f28a3a"/><path d="M0-50V-30" stroke="#fff" stroke-width="5"/><circle cx="14" cy="-42" r="2.500" fill="#33343a"/>',
  kelp: '<path d="M0 0C-16-26 14-46 0-76C-12-100 12-116 2-142" stroke="#1f7a55" stroke-width="8" stroke-linecap="round" fill="none"/><path d="M-4-22C-24-22-30-34-32-44C-16-44-6-36-4-22ZM6-46C24-46 32-58 34-68C18-68 8-60 6-46ZM-4-78C-22-80-28-90-30-100C-14-100-6-92-4-78ZM4-104C20-106 26-116 28-126C14-124 6-116 4-104Z" fill="#2f9a6a"/>',
  jelly: '<path d="M-20-58A20 22 0 0 1 20-58C14-52 8-58 0-53C-8-58-14-52-20-58Z" fill="#f3b6e2" opacity="0.92"/><path d="M-13-54C-18-38-8-32-13-16M0-52C-5-36 5-28 0-10M13-54C18-38 8-32 13-16" stroke="#e08fc9" stroke-width="4" stroke-linecap="round" fill="none"/>',
  anchor: '<path d="M0-58V-6M-14-44H14M-30-22C-26-2-12 0 0 0C12 0 26-2 30-22" stroke="#54606b" stroke-width="8" stroke-linecap="round" fill="none"/><circle cx="0" cy="-66" r="8" fill="none" stroke="#54606b" stroke-width="6"/>',
  column: '<ellipse cx="3" cy="1" rx="24" ry="6" fill="#0002"/><rect x="-18" y="-8" width="36" height="9" fill="#b9cfd3"/><path d="M-12-8V-62L-4-70L4-60L12-66V-8Z" fill="#dbe9ea"/><path d="M3-8V-60L12-66V-8Z" fill="#bcd3d7"/><path d="M-6-8V-60" stroke="#bcd3d7" stroke-width="3"/>',
  palace: '<ellipse cx="4" cy="3" rx="138" ry="18" fill="#0003"/><path d="M-134 3V-18H138V3Z" fill="#a9c3c9"/><path d="M-118-18V-34H122V-18Z" fill="#c4d9dd"/><path d="M-104-34V-112H-86V-34ZM-62-34V-112H-44V-34ZM44-34V-112H62V-34ZM88-34V-74L96-84L106-70V-34Z" fill="#e4f0f1"/><path d="M-114-112H72V-126H-114Z" fill="#c4d9dd"/><path d="M-110-126L-20-176L68-126Z" fill="#9fbcc4"/><path d="M-84-130L-20-164L42-130Z" fill="#c4d9dd"/><path d="M-26-34V-78A24 24 0 0 1 22-78V-34Z" fill="#2f5870"/><circle cx="-20" cy="-144" r="9" fill="#ffd23f"/><path d="M-104-34C-116-52-96-60-108-80M62-34C74-50 56-62 66-84M106-34C116-46 104-56 112-68" stroke="#2f8f6b" stroke-width="6" stroke-linecap="round" fill="none"/>',
};
const chHash = (s) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  h ^= h >>> 15;
  return h >>> 0;
};
const chRnd = (s, i) => (chHash(s + ':' + i) % 10007) / 10007;
// A tree, a rock, a house: a symbol, where it stands, and the box it stays inside.
const chProp = ({ sym, x, y, k, flip }) => ({ sym, m: [flip ? -k : k, 0, 0, k, Math.round(x), Math.round(y)], x0: x - 185 * k, x1: x + 185 * k, y0: y - 290 * k, y1: y + 50 * k });
// Smooth curve through points, as one piece per step so each piece can show its own state.
function chCurve(pts) {
  const out = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
    out.push([p1, { x: p1.x + (p2.x - p0.x) / 6, y: p1.y + (p2.y - p0.y) / 6 }, { x: p2.x - (p3.x - p1.x) / 6, y: p2.y - (p3.y - p1.y) / 6 }, p2]);
  }
  return out;
}
const chN = (n) => n.toFixed(1);
// A stretch: a start, and three points for each piece of the curve.
const chSeg = (p) => {
  let d = `M${chN(p[0].x)} ${chN(p[0].y)}`;
  for (let i = 1; i < p.length; i += 3) d += `C${chN(p[i].x)} ${chN(p[i].y)} ${chN(p[i + 1].x)} ${chN(p[i + 1].y)} ${chN(p[i + 2].x)} ${chN(p[i + 2].y)}`;
  return d;
};
const chAt = (p, at) => {
  const n = (p.length - 1) / 3, i = Math.min(n - 1, Math.floor(at * n)), t = at * n - i, u = 1 - t, [a, b, c, d] = p.slice(i * 3, i * 3 + 4);
  const f = (k) => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k];
  return { x: f('x'), y: f('y') };
};
// A soft, irregular patch of ground.
function chBlob(cx, cy, r, seed, ry) {
  const n = 14, pts = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const w = 0.82 + 0.36 * chRnd(seed, i);
    pts.push({ x: cx + Math.cos(a) * r * w, y: cy + Math.sin(a) * (ry || r) * w });
  }
  const loop = [pts[n - 1], ...pts, pts[0], pts[1]];
  return chCurve(loop).slice(1, n + 1).map((s, i) => (i ? chSeg(s).replace(/^M[^C]*/, '') : chSeg(s))).join('') + 'Z';
}

chReorder();

// ---- One continuous map. Every world is a region on the same coordinate system. ----
// Positions are worked out from the lesson list; nothing here decides what is open or finished.
// The journey starts at the bottom (y = 0) and climbs, so y gets smaller on the way.
// far: names of lands replace names of lessons. pick: closer than this, a tap chooses a place; further
// out it flies down there. land: the width of the land with the clouds on both sides. foot: where the
// clouds close the land at the bottom.
const CH_MAP = { far: 0.34, pick: 0.2, land: 4300, foot: 1750 };
// Worlds with a painted picture instead of drawn land. Everything about the picture is said here, in the map's own
// coordinates; how it was made and how to change it is in docs/medieval.md.
//   src, w, h      the picture and its size in picture pixels        x, y, s   its corner, and map units per pixel
//   sea            the sea round it, from south to north             foot      where the clouds close it at the bottom
//   north          where its land ends and the sea begins            signs     where the names of the areas stand
//   rest           open spots where a wandering boss can stand
//   sprites        what moves on it: src, a strip of frames side by side; w, h of one frame and s, map units per pixel;
//                  at, the spot it stands on, which is the point foot of the frame (0 to 1 across and down); show, the
//                  frames in order with how long each stays, in ms; still, the one for reduced motion; from, the zoom
//                  below which it keeps still. A later one stands in front.
//   routes         where its painted paths run between the places, as x, y, x, y …; only for the arrows, the
//                  curriculum alone says which roads there are. An empty one has nothing to show.
const CH_ART = {
  w1: {
    src: 'assets/maps/medieval/base.webp', w: 460, h: 568, x: -1288.5, y: -3047.4, s: 7.8,
    sea: ['#1a47ab', '#1a47ab', '#2468b4'], foot: [1190, 1760], north: -2788,
    signs: [[100, 931], [225, -606], [646, -1893]],
    routes: {
      'words:articles>words:family': [466, -208, 399, -220, 330, -224, 261, -224, 193, -233, 136, -268, 116, -333],
      'words:family>words:connectors': [116, -333, 85, -391, 44, -441, -1, -487, -33, -544],
      'words:connectors>mix:1a': [-33, -544, -29, -615, -17, -685, 29, -740, 90, -777, 156, -805, 224, -825, 293, -846, 362, -864, 429, -888, 490, -926],
      'words:articles>verbs:2': [466, -208, 532, -192, 599, -186, 667, -183, 734, -187, 802, -185],
      'verbs:2>words:basic': [802, -185, 864, -213, 928, -238, 988, -272, 1042, -315, 1085, -368, 1113, -430, 1118, -499, 1122, -567],
      'words:basic>mix:1a': [1122, -567, 1108, -638, 1078, -704, 1031, -760, 976, -808, 915, -847, 850, -880, 780, -902, 708, -912, 635, -918, 563, -923, 490, -926],
      'words:articles>cut:1a': [466, -208, 466, -283, 466, -358, 466, -434, 464, -509, 451, -583],
      'cut:1a>mix:1a': [451, -583, 446, -652, 450, -721, 461, -790, 470, -859, 490, -926],
      'mix:1a>words:food': [490, -926, 432, -959, 371, -985, 314, -1020, 256, -1052, 193, -1074],
      'words:food>words:greetings': [194, -1074, 134, -1107, 69, -1128, 5, -1153, -56, -1183],
      'words:greetings>words:numbers': [-56, -1183, -115, -1235, -162, -1297, -184, -1372, -173, -1448],
      'words:numbers>prog-reg': [-173, -1448, -160, -1516, -129, -1576, -77, -1621, -18, -1656, 43, -1687, 110, -1702, 178, -1709, 247, -1713, 315, -1714, 384, -1714, 453, -1715, 521, -1721],
      'mix:1a>verbs:3': [490, -926, 564, -913, 639, -917, 713, -927, 783, -954, 848, -992, 903, -1043],
      'verbs:3>verbs:4': [903, -1043, 856, -1089, 802, -1128, 754, -1174, 707, -1221, 654, -1261],
      'verbs:4>pres-reg': [654, -1261, 709, -1305, 767, -1346, 829, -1380, 886, -1422, 927, -1480],
      'pres-reg>prog-reg': [927, -1480, 897, -1545, 851, -1599, 793, -1641, 732, -1679, 662, -1696, 592, -1709, 521, -1721],
      'mix:1a>cut:1b': [490, -926, 444, -981, 418, -1047, 390, -1114, 367, -1182, 353, -1252, 349, -1324],
      'cut:1b>prog-reg': [350, -1324, 358, -1396, 382, -1465, 414, -1531, 451, -1593, 490, -1656, 521, -1721],
      'words:family>words:people': [116, -333, 75, -278, 25, -231, -33, -193],
      'words:people>chest:1a': [-33, -193, -96, -173, -163, -171, -228, -185],
      'verbs:4>pres-irr': [654, -1261, 713, -1235, 777, -1231, 841, -1238],
      'pres-irr>cp3:w1': [841, -1238, 912, -1232, 983, -1230, 1054, -1231, 1125, -1235, 1196, -1239, 1267, -1247, 1334, -1268, 1387, -1316],
      'words:food>words:age': [194, -1074, 141, -1039, 89, -1004, 33, -973, -25, -949],
      'words:age>chest:1b': [-25, -949, -98, -949, -171, -946, -243, -949],
      'start>words:subject': [466, 931, 459, 860, 442, 791, 409, 729, 371, 668, 343, 604, 339, 533, 341, 462, 362, 394, 387, 328, 404, 259, 420, 190],
      'words:subject>verbs:1': [420, 190, 371, 150, 321, 112, 270, 77, 225, 34],
      'verbs:1>words:articles': [225, 34, 271, -17, 323, -62, 378, -103, 425, -154, 466, -208],
      'prog-reg>mix:1b': [521, -1721, 455, -1731, 392, -1752, 346, -1798, 311, -1854],
      'mix:1b>wb3:w1': [310, -1854, 357, -1915, 418, -1961, 468, -2018, 513, -2080],
      'wb3:w1>pass': [],
    },
    sprites: [],
    rest: [[794, 151], [1286, -1082], [1286, -154], [131, -1823], [1090, -333], [1223, -1246]],
  },
};
// A picture that can't be had (no network on the first visit) leaves the drawn land in its place.
const chArtState = {};
const chArtOf = (R) => (R && CH_ART[R.id] && chArtState[R.id] !== 'failed' ? CH_ART[R.id] : null);
// The stretch of road between two places as it is painted, or as it is planned.
const chRoute = (R, e) => {
  const p = ((chArtOf(R) || {}).routes || {})[`${e.a.id || e.a.type}>${e.b.id || e.b.type}`];
  return p ? (p.length < 4 ? null : (e.painted = e.painted || chCurve(Array.from({ length: p.length / 2 }, (_, i) => ({ x: p[i * 2], y: p[i * 2 + 1] }))).flatMap((s, i) => (i ? s.slice(1) : s)))) : e.seg;
};
function chLoadArt() {
  Object.keys(CH_ART).forEach((id) => {
    if (chArtState[id]) return;
    chArtState[id] = 'loading';
    const img = new Image();
    img.onload = () =>
      (window.createImageBitmap ? createImageBitmap(img) : Promise.resolve(img)).then((b) => {
        chArtState[id] = 'ready';
        chArt.picture(id, b);
      }, img.onerror);
    img.onerror = () => {
      chArtState[id] = 'failed';
      if (chWorld.state) chDrawLand();
    };
    img.src = CH_ART[id].src;
  });
}
// Land that is planned but has no lessons yet. It stands beyond the last world.
const CH_PLANNED = ['ancient', 'cosmic'];
// ---- Shapes of the land ----
// x, n, x, n ... from a plan, as points of the map
const chPts = (R, list) => Array.from({ length: list.length / 2 }, (_, i) => ({ x: R.cx + list[i * 2], y: R.org - list[i * 2 + 1] }));
// The same line, but a little uneven, the way a shore or a stream is.
function chWander(pts, amp, seed, closed) {
  const all = closed ? [pts[pts.length - 1], ...pts, pts[0], pts[1]] : pts;
  const segs = closed ? chCurve(all).slice(1, pts.length + 1) : chCurve(all), out = [];
  segs.forEach((s, i) => {
    const n = Math.max(1, Math.round(Math.hypot(s[3].x - s[0].x, s[3].y - s[0].y) / 80));
    for (let k = 0; k < n; k++) {
      const p = k ? chAt(s, k / n) : s[0], a = k ? amp : amp * 0.4;
      out.push({ x: p.x + (chRnd(seed + 'x', i * 20 + k) - 0.5) * 2 * a, y: p.y + (chRnd(seed + 'y', i * 20 + k) - 0.5) * 2 * a });
    }
  });
  return closed ? out : out.concat(pts[pts.length - 1]);
}
const chLoop = (pts) => chCurve([pts[pts.length - 1], ...pts, pts[0], pts[1]]).slice(1, pts.length + 1);
const chBoxOf = (pts, m) => ({ x0: Math.min(...pts.map((p) => p.x)) - m, x1: Math.max(...pts.map((p) => p.x)) + m, y0: Math.min(...pts.map((p) => p.y)) - m, y1: Math.max(...pts.map((p) => p.y)) + m });
// A closed shape: its outline to draw, and to ask whether a point lies in it.
function chShape(pts, amp, seed, hard) {
  const edge = hard ? pts : chWander(pts, amp, seed, true), segs = hard ? null : chLoop(edge);
  const d = hard ? `M${pts.map((p) => `${chN(p.x)} ${chN(p.y)}`).join('L')}Z` : chRoad(segs) + 'Z', path = new Path2D(d), box = chBoxOf(edge, 0);
  return { d, edge, segs, box, has: (x, y) => x > box.x0 && x < box.x1 && y > box.y0 && y < box.y1 && chPen.isPointInPath(path, x, y) };
}
const chPen = document.createElement('canvas').getContext('2d');
// Points on a grid, to ask quickly whether one is near.
function chNearby() {
  const cells = new Map(), C = 90;
  let far = 0;
  return {
    add(x, y, r) {
      const k = Math.floor(x / C) * 4096 + Math.floor(y / C), list = cells.get(k);
      list ? list.push(x, y, r) : cells.set(k, [x, y, r]);
      if (r > far) far = r;
    },
    line(pts, r, closed) {
      pts.forEach((p, i) => {
        const q = pts[i + 1] || (closed ? pts[0] : p), n = Math.max(1, Math.round(Math.hypot(q.x - p.x, q.y - p.y) / 36));
        for (let k = 0; k < n; k++) this.add(p.x + ((q.x - p.x) * k) / n, p.y + ((q.y - p.y) * k) / n, r);
      });
    },
    hit(x, y, pad) {
      const m = pad + far;
      for (let i = Math.floor((x - m) / C); i <= Math.floor((x + m) / C); i++)
        for (let j = Math.floor((y - m) / C); j <= Math.floor((y + m) / C); j++) {
          const c = cells.get(i * 4096 + j);
          if (c) for (let k = 0; k < c.length; k += 3) if (Math.hypot(c[k] - x, c[k + 1] - y) < c[k + 2] + pad) return true;
        }
      return false;
    },
  };
}
// Streets: straight, with rounded corners.
function chStreets(pts) {
  const out = [pts[0]], to = (b) => { const a = out[out.length - 1]; out.push({ x: a.x + (b.x - a.x) / 3, y: a.y + (b.y - a.y) / 3 }, { x: a.x + ((b.x - a.x) * 2) / 3, y: a.y + ((b.y - a.y) * 2) / 3 }, b); };
  pts.slice(1).forEach((p, i) => {
    const next = pts[i + 2], prev = pts[i];
    if (!next) return to(p);
    const cut = (q) => { const l = Math.hypot(q.x - p.x, q.y - p.y), r = Math.min(34, l / 2) / l; return { x: p.x + (q.x - p.x) * r, y: p.y + (q.y - p.y) * r }; };
    to(cut(prev));
    out.push(p, p, cut(next));
  });
  return out;
}

let chAtlasCache = null;
// One place on the map: { type, id, x, y }. One stretch of road: { a, b, kind, seg }.
//   road  the main road    lane  a road of a fork    cut  a shortcut    trip  a side trip    back  its way back
// Which roads there are comes from the curriculum alone; the plan of a land (CH_LANDS) says where they run.
function chAtlas() {
  if (chAtlasCache) return chAtlasCache;
  const regions = chWorlds().map((w) => ({ id: w.id, w, theme: w.theme })).concat(CH_PLANNED.map((k) => ({ id: k, w: null, theme: CH_THEMES[k] })));
  const at = {};
  const seenKeys = new Set();
  const pieces = [[]]; // the main road between forks; each piece is one smooth curve
  // bends between two places, from the plan
  const bends = (a, b) => { const R = b.type === 'pass' ? a.R : b.R; return chPts(R, (R.land.via || {})[`${a.id || 'in'}>${b.id || 'out'}`] || []); };
  const streets = (a, b) => b.R.land.square && a.y <= b.R.y1 && b.y >= b.R.org - b.R.land.square;
  const way = (list) => {
    const pts = [], at = [];
    list.forEach((s, i) => {
      if (i) pts.push(...bends(list[i - 1], s));
      at.push(pts.length);
      pts.push(s);
    });
    const segs = chCurve(pts);
    return list.slice(1).map((b, i) => (streets(list[i], b) ? chStreets(pts.slice(at[i], at[i + 1] + 1)) : segs.slice(at[i], at[i + 1]).flatMap((s, j) => (j ? s.slice(1) : s))));
  };
  const smooth = (R, kind, list) => way(list).forEach((seg, i) => R.edges.push({ a: list[i], b: list[i + 1], kind, seg }));
  let y = 1100;
  // 1. where the places are and where the roads go, from the bottom up
  regions.forEach((R, ri) => {
    const land = (R.land = CH_LANDS[R.id]);
    Object.assign(R, { i: ri, ox: land.ox, cx: land.ox + 500, y1: y, org: ri ? y : 250, stops: [], sides: [], edges: [] });
    R.y0 = y = R.org - land.tall;
    let n = 0, last = { x: 0, n: 205 };
    const gateFor = (id) => {
      // a key gate stands before the first lesson that needs a key not needed before
      const keys = [...new Set(chLesson(id).tenses.flatMap((t) => CH_PROG.tenses[t].keys))].filter((k) => !seenKeys.has(k));
      keys.forEach((k) => seenKeys.add(k));
      // The first world has none: both its roads lead through everything the Foundation Key asks for, so a door
      // where they meet could never be shut in front of anyone who gets there. The key is still earned.
      return ri ? keys[keys.length - 1] || null : null;
    };
    const put = (type, id, more) => {
      const p = land.at[id] || [last.x + (last.x > 0 ? -150 : 150), last.n + 190]; // not in the plan: a little further on
      last = { x: p[0], n: p[1] };
      const s = Object.assign({ type, id, x: R.cx + p[0], y: R.org - p[1], R }, more);
      if (id) at[id] = s;
      return s;
    };
    const trunk = (s) => (R.stops.push(s), pieces[pieces.length - 1].push(s), s);
    const lesson = (id) => {
      const gate = n ? gateFor(id) : null;
      n++;
      return trunk(put('lesson', id, { gate: n > 1 ? gate : null }));
    };
    if (!ri) pieces[0].push({ type: 'start', x: R.cx + 70, y: R.org + 345, R });
    if (R.w) {
      const forks = R.w.forks;
      R.w.route.slice(0, R.w.route.indexOf(forks[0].lanes[0][0])).forEach((id) => lesson(id));
      forks.forEach((f, k) => {
        const from = at[f.from], start = last;
        const roads = f.lanes.map((lane, j) => ((last = start), lane.map((id) => {
          const s = put('lesson', id, { gate: gateFor(id), lane: j, fork: k });
          R.stops.push(s);
          return s;
        })));
        const cut = put('lesson', f.cut, { cut: true });
        R.sides.push(cut);
        pieces.push([]);
        const join = trunk(put('lesson', f.then[0], { gate: gateFor(f.then[0]) }));
        n++;
        roads.forEach((road) => smooth(R, 'lane', [from, ...road, join]));
        smooth(R, 'cut', [from, cut, join]);
        f.then.slice(1).forEach((id) => lesson(id));
      });
      trunk(put('boss', `wb3:${R.id}`));
      R.w.offs.forEach(({ from, ids }) => {
        last = { x: (at[from].x - R.cx) * 1.6, n: R.org - at[from].y - 190 };
        const chain = [at[from]].concat(ids.map((id) => put(/^chest:/.test(id) ? 'chest' : /^cp3:/.test(id) ? 'boss' : 'lesson', id, { optional: true }))), end = chain[chain.length - 1];
        R.sides.push(...chain.slice(1));
        smooth(R, 'trip', chain);
        // a trip without a destination of its own comes back to the road further on
        if (end.type !== 'lesson') return;
        const on = R.edges.find((e) => e.a === at[from] && (e.kind === 'lane' || e.kind === 'road'));
        if (on) smooth(R, 'back', [end, on.b]);
      });
    } else for (let k = 0; 410 + k * 420 < 1400; k++) trunk(Object.assign(put('way', null), { x: R.cx + 110 * Math.sin(k * 1.3), y: R.org - 410 - k * 420 }));
    R.exit = null;
    // the way into the next region, with its gateway in the middle
    if (ri < regions.length - 1) pieces[pieces.length - 1].push((R.exit = { type: 'pass', x: (R.ox + CH_LANDS[regions[ri + 1].id].ox) / 2 + 500, y: R.y0, R }));
    R.entry = ri ? regions[ri - 1].exit : null;
    // where one area ends and the next begins
    const cuts = land.split.map((l) => chPts(R, l));
    R.areaAt = (x, py) => cuts.filter((l) => {
      let i = 1;
      while (i < l.length - 1 && l[i].x < x) i++;
      return py < l[i - 1].y + ((l[i].y - l[i - 1].y) * Math.min(1, Math.max(0, (x - l[i - 1].x) / (l[i].x - l[i - 1].x))));
    }).length;
    R.areas = (R.w ? land.signs : []).map(([x, n], k) => ({ x: R.cx + x, y: R.org - n, n: k + 1, name: { en: R.theme.areas[k][0], es: R.theme.areas[k][1] } }));
  });
  // the stretch from a gateway belongs to the land it leads into
  pieces.forEach((list) => way(list).forEach((seg, i) => (list[i].type === 'pass' ? list[i + 1] : list[i]).R.edges.push({ a: list[i], b: list[i + 1], kind: 'road', seg })));
  regions.forEach((R) => (R.road = R.edges.flatMap((e) => chAlong(e))));
  return (chAtlasCache = { regions, at, top: regions[regions.length - 1].y0, x0: Math.min(...regions.map((R) => R.ox)), x1: Math.max(...regions.map((R) => R.ox)) + 1000 });
}
// Points along a stretch of road, about as far apart as asked.
function chAlong(e, gap = 34) {
  let l = 0;
  e.seg.forEach((p, i) => i && (l += Math.hypot(p.x - e.seg[i - 1].x, p.y - e.seg[i - 1].y)));
  const n = Math.max(4, Math.round(l / gap));
  return Array.from({ length: n + 1 }, (_, i) => chAt(e.seg, i / n));
}
// The continent a land belongs to: the coasts of all its lands as one outline.
function chContinent(R) {
  const all = chAtlas().regions;
  let a = R.i, b = R.i;
  if (!R.land.L) return null;
  while (!all[a].land.start) a--;
  while (!all[b].land.end) b++;
  if (all[a].coast) return all[a].coast;
  const list = all.slice(a, b + 1), pts = list.flatMap((q) => chPts(q, q.land.L)).concat(list.flatMap((q) => chPts(q, q.land.R)).reverse());
  return (all[a].coast = Object.assign(chShape(pts, 15, 'coast' + a), { lands: list }));
}
// The shapes of one land, worked out when it is first drawn: islands, lakes, rivers, woods, high ground; and
// what is dry (dry), what is a lake or a river (water), and where the edges run (edge).
function chGeo(R) {
  if (R.geo) return R.geo;
  const land = R.land, coast = chContinent(R), edge = chNearby(), flow = chNearby();
  // an islet is written as its middle and its size
  const islet = ([x, n, r], i) => Array.from({ length: 9 }, (_, k) => { const t = (k / 9) * Math.PI * 2, w = r * (0.72 + chRnd(R.id + 'islet' + i, k) * 0.55); return { x: R.cx + x + Math.cos(t) * w * 1.15, y: R.org - n + Math.sin(t) * w * 0.85 }; });
  const isles = land.isles.map((p, i) => chShape(p.length === 3 ? islet(p, i) : chPts(R, p), p.length === 3 ? 4 : land.rough || 10, R.id + 'i' + i));
  const forms = land.forms.map((f, i) => {
    const g = Object.assign({}, f), seed = R.id + 'f' + i;
    if (f.p) g.pts = chPts(R, f.p);
    if (/lake|high|wood|zone/.test(f.is)) Object.assign(g, chShape(g.pts, f.is === 'lake' ? 7 : 12, seed, f.hard));
    if (/river|line|rail|ridge/.test(f.is)) (g.line = f.hard || f.is === 'rail' ? g.pts : chWander(g.pts, f.is === 'river' ? 11 : 6, seed)), (g.segs = f.hard ? null : chCurve(g.line)), (g.d = f.hard ? chSeg(chStreets(g.pts)) : chRoad(g.segs));
    if (f.is === 'lake') g.isles = (f.isles || []).map((p, k) => chShape(chPts(R, p), 5, seed + 'i' + k));
    return g;
  });
  const lakes = forms.filter((f) => f.is === 'lake');
  const inside = (p) => p.y < R.y1 + 400 && p.y > R.y0 - 400;
  if (coast) coast.edge.forEach((p, i) => { const q = coast.edge[(i + 1) % coast.edge.length]; if (inside(p)) edge.line([p, q], 0); });
  isles.forEach((s) => edge.line(s.edge, 0, true));
  forms.forEach((f) => {
    if (f.is === 'lake') edge.line(f.edge, 4, true), f.isles.forEach((s) => edge.line(s.edge, 0, true));
    if (f.is === 'river' && !f.current) [edge, flow].forEach((x) => (f.hard ? x.line(f.pts, f.w / 2) : f.segs.forEach((s) => x.line([0, 0.25, 0.5, 0.75, 1].map((t) => chAt(s, t)), f.w / 2))));
    if (f.is === 'high') edge.line(f.edge.map((p) => ({ x: p.x, y: p.y + f.h / 2 })), f.h * 0.4, true);
    if (f.is === 'rail') f.segs.forEach((s) => edge.line([0, 0.33, 0.66].map((t) => chAt(s, t)), 20));
    if (f.is === 'line') f.segs.forEach((s) => edge.line([0, 0.33, 0.66].map((t) => chAt(s, t)), f.w / 2));
    if (f.is === 'gear') for (let r = 40; r < f.r + 20; r += 45) for (let a = 0; a < 6.28; a += 40 / r) edge.add(R.cx + f.x + Math.cos(a) * r, R.org - f.n + Math.sin(a) * r, 24);
    if (f.is === 'dent') for (let r = 20; r < f.r; r += 45) for (let a = 0; a < 6.28; a += 40 / r) edge.add(R.cx + f.x + Math.cos(a) * r, R.org - f.n + Math.sin(a) * r * 0.72, 20);
  });
  return (R.geo = {
    coast, isles, forms, edge,
    dry: (x, y) => (!!coast && coast.has(x, y) && !(chArtOf(R) && y < chArtOf(R).north)) || isles.some((s) => s.has(x, y)),
    water: (x, y) => lakes.some((f) => f.has(x, y) && !f.isles.some((s) => s.has(x, y))) || flow.hit(x, y, 0),
  });
}
const chNextTo = (R, y) => { const all = chAtlas().regions; return [R, ...(R.y1 - y < 700 && all[R.i - 1] ? [all[R.i - 1]] : []), ...(y - R.y0 < 700 && all[R.i + 1] ? [all[R.i + 1]] : [])]; };
const chAtSea = (R, x, y) => !chNextTo(R, y).some((q) => chGeo(q).dry(x, y)); // also: in space
const chIsWet = (R, x, y) => chAtSea(R, x, y) || chNextTo(R, y).some((q) => chGeo(q).water(x, y));
const chIsSea = (R) => !R.land.L;
// The country at a point: its area.
const chCountry = (R, x, y) => R.land.areas[Math.min(R.land.areas.length - 1, R.areaAt(x, y))];
// While the main menu is open and nothing else happens, the map is worked out piece by piece, so that
// Adventure opens without a wait.
function chWarmUp() {
  const shown = () => chAtlas().regions.slice(0, chDiscovered().shown + 1);
  const jobs = [chLoadArt, () => chAtlas(), ...chCurriculum().order.map((id) => () => chLessonProgress(chLesson(id))), () => jobs.unshift(...shown().flatMap((R) => [() => chGeo(R), () => chArtOf(R) || chProps(R)]))];
  const idle = window.requestIdleCallback || ((f) => setTimeout(() => f({ timeRemaining: () => 4 }), 60));
  const next = (d) => {
    while (jobs.length) {
      jobs.shift()();
      if (d.timeRemaining() < 3) return void idle(next);
    }
  };
  setTimeout(() => idle(next), 500);
}
const chRegion = (id) => chAtlas().regions.find((R) => R.id === id);
const chRegionAt = (y) => chAtlas().regions.find((R) => y >= R.y0 && y < R.y1) || (y >= 0 ? chAtlas().regions[0] : chAtlas().regions[chAtlas().regions.length - 1]);
// How near the neighbouring region is at height y: 0 inside a region, rising to a half at the gateway.
const CH_BLEND = 430;
function chNeighbour(R, regions, y) {
  const up = regions[R.i + 1], down = regions[R.i - 1];
  if (up && y - R.y0 < CH_BLEND) return { to: up, mix: 0.5 * (1 - (y - R.y0) / CH_BLEND) };
  if (down && R.y1 - y < CH_BLEND) return { to: down, mix: 0.5 * (1 - (R.y1 - y) / CH_BLEND) };
  return { to: R, mix: 0 };
}
// Scenery, from large to small: landmarks where the plan wants them, ranges along their lines, woods closely
// planted, small things here and there in patches, and what floats round the land. Everything keeps clear of
// roads, places, signs and shores.
// It is worked out when a region is first drawn, so a new player's map opens without the far worlds.
const chProps = (R) => R.props || (R.props = chScatter(R, chAtlas().regions));
function chScatter(R, regions) {
  const land = R.land, geo = chGeo(R), cx = R.cx, up = regions[R.i + 1];
  const spots = R.stops.filter((s) => s.id).concat(R.sides), gates = [R.entry, R.exit].filter(Boolean), last = R.stops[R.stops.length - 1];
  const road = chNearby(), out = [], big = [];
  R.road.concat(R.i ? regions[R.i - 1].road.filter((q) => q.y < R.y1 + 300) : [], up ? up.road.filter((q) => q.y > R.y0 - 300) : []).forEach((q) => road.add(q.x, q.y, 0));
  // clear of roads, of places with their names, of the names of areas and gateways; tall: how much stands above the ground
  const free = (px, py, need, tall) =>
    !road.hit(px, py - 4, need + 24) && (tall < 60 || !road.hit(px, py - tall * 0.55, need * 0.55 + 12)) &&
    !spots.some((q) => Math.abs(q.x - px) < need + 60 && py > q.y - 48 && py < q.y + 90 + tall) &&
    !R.areas.some((a) => Math.abs(a.x - px) < need + 114 && py > a.y - 40 && py < a.y + 62 + tall) &&
    !gates.some((g) => Math.abs(g.x - px) < need + 150 && py > g.y - 170 && py < g.y + 60 + tall);
  const size = (sym) => CH_WIDE[sym] || 30, high = (sym, k) => (size(sym) > 60 || /bigtree|tower|keep|mast|crane|factory/.test(sym) ? 100 : 40) * k;
  const put = (sym, px, py, k, need, more) => (out.push(Object.assign({ sym, x: px, y: py, k, need, flip: false }, more)), out[out.length - 1]);
  const apart = (px, py, need, list) => !list.some((o) => Math.abs(o.x - px) < o.need + need && Math.abs(o.y - py) < (o.need + need) * 0.62);
  // tall landmarks on both sides of the gateway form a natural pass into the next region
  if (R.exit)
    up.theme.flank.forEach((sym, k) => {
      const side = k % 2 ? 1 : -1, row = Math.floor(k / 2), x = R.exit.x + side * (285 + row * 170), y = R.exit.y + 40 + row * 30;
      if (!chAtSea(R, x, y) && !chAtSea(R, x + side * 70, y + 20) && !road.hit(x, y, 70)) big.push(put(sym, x, y, 1.15 - row * 0.1, size(sym)));
    });
  // the building behind the boss: the road runs through its gate
  if (land.gate) {
    const [sym, k] = land.gate, e = R.edges.find((x) => x.a === last), y = last.y - 112;
    const q = (e && chAlong(e, 6).find((p) => p.y <= y)) || last;
    big.push(put(sym, q.x, y, k, size(sym) + 45));
  }
  // landmarks, as close to where they are wanted as there is room
  land.set.forEach(([sym, x, n, k = 1], i) => {
    const wx = cx + x, wy = R.org - n, need = size(sym) * k * 0.62, wet = chIsWet(R, wx, wy);
    for (let ring = 0; ring < 7; ring++)
      for (let j = 0; j < (ring ? 10 : 1); j++) {
        const t = (j / 10) * Math.PI * 2, px = wx + Math.cos(t) * ring * 24, py = wy + Math.sin(t) * ring * 20;
        if (!free(px, py, need, high(sym, k)) || !apart(px, py, need * 0.75, big) || chIsWet(R, px, py) !== wet) continue;
        return big.push(put(sym, px, py, k, need, { set: i }));
      }
  });
  let i = 0;
  const rnd = (c) => chRnd(R.id + c, i);
  const draw = (bag, c) => {
    const all = Object.entries(bag), sum = all.reduce((n, x) => n + x[1], 0);
    let v = rnd(c) * sum;
    return (all.find((x) => (v -= x[1]) < 0) || all[0])[0];
  };
  const turn = (sym) => ({ flip: !CH_ONE_WAY.test(sym) && rnd('f') < 0.5 });
  // ranges
  geo.forms.filter((f) => f.is === 'ridge').forEach((f) => {
    const pts = f.segs.flatMap((s) => [0, 0.2, 0.4, 0.6, 0.8].map((t) => chAt(s, t)));
    let walked = 1e9;
    pts.forEach((p, n) => {
      if (n) walked += Math.hypot(p.x - pts[n - 1].x, p.y - pts[n - 1].y);
      const t = n / pts.length, k = f.k[0] + (f.k[1] - f.k[0]) * Math.sin(Math.PI * t);
      if (walked < 138 * k) return;
      walked = 0;
      [[0, 0, 1], [-95, 46, 0.62], [92, 58, 0.55]].forEach(([dx, dy, m]) => {
        i++;
        const sym = f.s[i % f.s.length], z = k * m * (0.9 + rnd('z') * 0.2), x = p.x + (dx + (rnd('x') - 0.5) * 40) * k, y = p.y + (dy + (rnd('y') - 0.5) * 24) * k, need = size(sym) * z * 0.5;
        if (chIsWet(R, x, y) || geo.edge.hit(x, y, need * 0.9) || !free(x, y, need * 1.2, 130 * z) || !apart(x, y, need * 0.4, big.filter((o) => !o.range))) return;
        big.push(put(sym, x, y, z, need, { range: true, flip: rnd('f') < 0.5 }));
      });
    });
  });
  // woods, towns, fields of crystal: closely planted
  const woods = geo.forms.filter((f) => f.is === 'wood');
  woods.forEach((f) => {
    for (let y = f.box.y0, row = 0; y < f.box.y1; y += f.g * 0.72, row++)
      for (let x = f.box.x0 + (row % 2 ? f.g / 2 : 0); x < f.box.x1; x += f.g) {
        i++;
        const j = f.hard ? 0.1 : 0.5, px = x + (rnd('x') - 0.5) * f.g * j, py = y + (rnd('y') - 0.5) * f.g * j;
        if (!f.has(px, py) || chAtSea(R, px, py)) continue;
        const sym = draw(f.bag, 's'), k = 0.88 + rnd('z') * 0.3, need = Math.min(26, size(sym) * 0.5);
        if (geo.edge.hit(px, py, need * 0.7) || !free(px, py, need, /bigtree|kelp|house|cluster/.test(sym) ? 118 : 72) || !apart(px, py, need, big)) continue;
        put(sym, px, py, k, need, Object.assign({ wood: true }, turn(sym)));
      }
  });
  // small things, thick in some places and thin in others
  const thick = (x, y) => {
    const S = 330, a = Math.floor(x / S), b = Math.floor(y / S), u = x / S - a, v = y / S - b, q = (m, n) => chRnd('thick' + R.id, m * 97 + n + 5000), s = (t) => t * t * (3 - 2 * t);
    return (q(a, b) * (1 - s(u)) + q(a + 1, b) * s(u)) * (1 - s(v)) + (q(a, b + 1) * (1 - s(u)) + q(a + 1, b + 1) * s(u)) * s(v);
  };
  const sparse = big.slice();
  for (let G = 86, y = R.y0; y < Math.min(R.y1, R.org + 420); y += G)
    for (let x = cx - 1400; x < cx + 1400; x += G) {
      i++;
      const px = x + rnd('x') * G * 0.9, py = y + rnd('y') * G * 0.9;
      // beyond the last shore the next continent has begun
      const other = geo.dry(px, py) ? null : py < R.org - 1000 ? up : regions[R.i - 1];
      const a = other ? other.land.areas[other === up ? 0 : other.land.areas.length - 1] : chCountry(R, px, py), t = thick(px, py);
      if (rnd('p') > a.full * (t > 0.56 ? 1.7 : t > 0.42 ? 0.8 : 0.22)) continue;
      if (chIsWet(R, px, py) || woods.some((f) => f.has(px, py))) continue;
      const large = rnd('b') < a.often, sym = large ? a.big[Math.floor(rnd('s') * a.big.length)] : draw(a.bag, 's');
      const k = (large ? 0.95 : 0.85) + rnd('z') * 0.35, need = size(sym) * k * (large ? 0.75 : 0.6);
      if (geo.edge.hit(px, py, need + 6) || !free(px, py, need, high(sym, k)) || !apart(px, py, need, sparse)) continue;
      sparse.push(put(sym, px, py, k, need, turn(sym)));
    }
  // round the land
  const space = land.space;
  for (let G = space ? 130 : 215, y = R.y0 + 60; y < Math.min(R.y1, R.org + 700); y += G)
    for (let x = cx - 1550; x < cx + 1550; x += G) {
      i++;
      const px = x + rnd('x') * G * 0.8, py = y + rnd('y') * G * 0.8, sym = draw(land.adrift, 's'), k = 0.75 + rnd('z') * 0.4, need = size(sym) * k;
      if (rnd('p') > (space ? 0.5 : 0.34) || !chAtSea(R, px, py) || chNextTo(R, py).some((q) => chGeo(q).edge.hit(px, py, need + (space ? 90 : 46))) || !free(px, py, need, 60) || !apart(px, py, need, big)) continue;
      big.push(put(sym, px, py, k, need, { sea: true, flip: rnd('f') < 0.5 && sym !== 'ship' }));
    }
  return out.sort((a, b) => a.y - b.y);
}
// Lettering, clocks and light from the right: these are never turned round.
const CH_ONE_WAY = /house|castle|tower|ship|factory|lighthouse|cottage|tavern|windmill|keep|fort|citadel|station|palace|pyramid|elder|adobe|solar|mast|crane|pad/;

// ---- The land as a picture ----
// Everything that is only there to be looked at (ground, rivers, roads, trees, shores) is written as
// simple SVG shapes, but drawn once onto image tiles instead of living in the page as thousands of
// elements. A worker paints the tiles, so the map never waits for them, and moving or zooming only
// moves finished pictures. Tiles exist in several sizes, each twice the last. The one just above the
// size on screen is used; the smallest covers the whole journey and shows until a sharper one is
// ready. Places, bosses, gates and names stay real elements on top. Measurements: docs/map.md.

// The painter. It runs in the worker (and in the page where workers can't draw), so it may use
// nothing from outside itself.

const chArt = (() => {
  const TILE = 512; // px
  const PAD = 1; // px of picture beyond each edge: neighbours overlap, so no seam shows at any zoom
  const X0 = -2300, X1 = 3300; // the drawn width; beyond it is only cloud
  const KEEP = 76; // sharp tiles kept at once, 1 MB each
  const PER_FRAME = 2; // finished tiles taken in per frame
  const here = chPainter((px) => Object.assign(document.createElement('canvas'), { width: px, height: px }));

  // ---- From SVG text to shapes the painter knows ----
  const num = (e, k, d = 0) => (e.hasAttribute(k) ? parseFloat(e.getAttribute(k)) : d);
  const oval = (x, y, rx, ry) => `M${x - rx} ${y}a${rx} ${ry} 0 1 0 ${rx * 2} 0a${rx} ${ry} 0 1 0 ${-rx * 2} 0Z`;
  const outline = {
    path: (e) => e.getAttribute('d'),
    circle: (e) => oval(num(e, 'cx'), num(e, 'cy'), num(e, 'r'), num(e, 'r')),
    ellipse: (e) => oval(num(e, 'cx'), num(e, 'cy'), num(e, 'rx'), num(e, 'ry')),
    rect(e) {
      const x = num(e, 'x'), y = num(e, 'y'), w = num(e, 'width'), h = num(e, 'height'), q = Math.min(num(e, 'rx'), w / 2, h / 2);
      return q ? `M${x + q} ${y}h${w - 2 * q}a${q} ${q} 0 0 1 ${q} ${q}v${h - 2 * q}a${q} ${q} 0 0 1 ${-q} ${q}h${2 * q - w}a${q} ${q} 0 0 1 ${-q} ${-q}v${2 * q - h}a${q} ${q} 0 0 1 ${q} ${-q}Z` : `M${x} ${y}h${w}v${h}h${-w}Z`;
    },
  };
  const matrix = (t) => {
    let m = new DOMMatrix();
    t.replace(/(\w+)\(([^)]*)\)/g, (_, f, v) => {
      const [a, b] = v.trim().split(/[\s,]+/).map(Number);
      m = f === 'translate' ? m.translate(a, b || 0) : f === 'scale' ? m.scale(a, b === undefined ? a : b) : m.rotate(a);
    });
    return m;
  };
  // the few classes painted parts use
  const line = (stroke, w, opacity, more) => Object.assign({ fill: 'none', stroke, 'stroke-width': w, 'stroke-linecap': 'round', opacity }, more);
  const LOOK = {
    'ch-walked': line('#f0a92e', 14, 1),
    'ch-arrow': line('#6d5a35', 4, 0.55, { 'stroke-linejoin': 'round' }),
    'ch-arrow is-done': line('#fff', 4, 0.95, { 'stroke-linejoin': 'round' }),
    'ch-lane': line('#6d5a35', 9, 0.6, { 'stroke-dasharray': '1 17' }),
    'ch-lane is-open': line('#fff', 9, 1, { 'stroke-dasharray': '1 17' }),
    'ch-cutroad': line('#efe2c4', 14, 0.7, { 'stroke-dasharray': '15 20' }),
    'ch-cutroad is-open': line('#fff', 14, 1, { 'stroke-dasharray': '15 20' }),
  };
  const shapes = (e, up, out) => {
    const look = LOOK[e.getAttribute('class')] || {}, up1 = e.parentNode && e.parentNode.localName === 'g' ? e.parentNode : null, get = (k, d) => e.getAttribute(k) || (up1 && up1.getAttribute(k)) || look[k] || d;
    const t = e.getAttribute('transform'), m = t ? (up || new DOMMatrix()).multiply(matrix(t)) : up;
    if (e.localName === 'g') [...e.children].forEach((c) => shapes(c, m, out));
    else {
      const paint = (v) => (v && v !== 'none' ? v : '');
      out.push({ d: outline[e.localName](e), m: m && [m.a, m.b, m.c, m.d, m.e, m.f], fill: paint(get('fill', '#000')), stroke: paint(get('stroke')), w: Number(get('stroke-width', 1)), cap: get('stroke-linecap', 'butt'), join: get('stroke-linejoin', 'miter'), dash: get('stroke-dasharray', '').split(/[\s,]+/).filter(Boolean).map(Number), a: Number(get('opacity', 1)), line: num(e, 'stroke-opacity', 1) });
    }
    return out;
  };
  // Many pieces are read in one go: a list of SVG texts gives a list of lists of shapes.
  const read = (list) => [...new DOMParser().parseFromString(`<svg xmlns="http://www.w3.org/2000/svg">${list.map((svg) => `<g>${svg}</g>`).join('')}</svg>`, 'image/svg+xml').documentElement.children].map((g) => shapes(g, null, []));
  let symbols = null;
  const allSymbols = () => {
    if (!symbols) {
      const names = Object.keys(CH_SYMBOLS), ops = read(names.map((k) => CH_SYMBOLS[k]));
      symbols = Object.fromEntries(names.map((k, i) => [k, ops[i]]));
    }
    return symbols;
  };

  // ---- The worker ----
  let worker = null, busy = 0, version = 0;
  try {
    if (window.Worker && window.OffscreenCanvas && window.ImageBitmapRenderingContext && new OffscreenCanvas(1, 1).getContext('2d')) {
      worker = new PainterWorker();
      worker.onmessage = ({ data }) => {
        busy--;
        if (data.version === version) arrived.push(data);
        else data.b.close();
        soon();
      };
      // blocked or broken: paint in the page instead
      worker.onerror = () => {
        worker = null;
        busy = 0;
        asked.clear();
        arrived.length = 0;
        soon();
      };
    }
  } catch (error) {
    worker = null;
  }

  // ---- Tiles ----
  let world = null, made = '', base = 0, reach = [0, 0], clock = 0, due = 0, floor = [], size = 1, dense = 1;
  let sizeAt = 0; // when the view came to need this size
  let lastK = 0, outAt = -1e9; // when it last zoomed out
  const tiles = new Map(), asked = new Set(), arrived = [];
  const id = (z, c, y) => `${z}:${c}:${y}`;
  const span = (z) => TILE / (base * Math.pow(2, z)); // world units a tile covers
  function add(key, c) {
    const [z, col, row] = key.split(':').map(Number), u = span(z), pad = (PAD * u) / TILE;
    c.style.cssText = `left:${X0 + col * u - pad}px;top:${row * u - pad}px;width:${u + 2 * pad}px;height:${u + 2 * pad}px;z-index:${z}`;
    tiles.set(key, { c, z, used: clock });
    chMapEls.art.appendChild(c);
  }
  const drop = (key) => {
    tiles.get(key).c.remove();
    tiles.delete(key);
  };
  function ask(key) {
    const [z, col, row] = key.split(':').map(Number), u = span(z), pad = (PAD * u) / TILE;
    const tile = { px: TILE + 2 * PAD, x: X0 + col * u - pad, y: row * u - pad, s: TILE / u, k: TILE / u / dense };
    if (!worker) return add(key, here.bake(tile));
    asked.add(key);
    busy++;
    worker.postMessage({ key, version, tile });
  }
  // The tiles a view needs, nearest the middle first.
  function needed(z, v, w, h) {
    const u = span(z), last = Math.ceil((X1 - X0) / u) - 1, out = [];
    const c0 = Math.max(0, Math.floor((-v.x / v.k - X0) / u)), c1 = Math.min(last, Math.floor(((w - v.x) / v.k - X0) / u));
    const r0 = Math.floor(-v.y / v.k / u), r1 = Math.floor((h - v.y) / v.k / u), mc = (c0 + c1) / 2, mr = (r0 + r1) / 2;
    for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) out.push([id(z, c, r), Math.hypot(c - mc, r - mr)]);
    return out.sort((a, b) => a[1] - b[1]).map((t) => t[0]);
  }
  // Sizes follow the screen: size 1 is exactly the overview. All start again when its width changes.
  function measure(d) {
    const now = (chMinK() * d) / 2;
    if (Math.abs(now - base) < 1e-6) return;
    base = now;
    dense = d;
    version++;
    asked.clear();
    arrived.splice(0).forEach((a) => a.b.close());
    [...tiles.keys()].forEach(drop);
    floor = [];
    const u = span(0);
    for (let r = Math.floor(reach[0] / u); r <= Math.floor(reach[1] / u); r++) for (let c = 0; c * u < X1 - X0; c++) floor.push(id(0, c, r));
  }
  const soon = () => {
    if (!due)
      due = requestAnimationFrame(() => {
        due = 0;
        show(chMapView);
      });
  };
  function show(v) {
    const rect = chRect(), w = rect.width || innerWidth, h = rect.height || innerHeight, d = Math.min(3, window.devicePixelRatio || 1);
    if (!world) return;
    measure(d);
    clock++;
    arrived.splice(0, PER_FRAME).forEach(({ key, b }) => {
      const c = document.createElement('canvas');
      c.width = c.height = TILE + 2 * PAD;
      c.getContext('bitmaprenderer').transferFromImageBitmap(b);
      asked.delete(key);
      add(key, c);
    });
    const z = Math.max(1, Math.ceil(Math.log2((v.k * d) / base) - 0.08)), t0 = performance.now();
    if (z !== size) (size = z), (sizeAt = t0);
    if (v.k < lastK * 0.9999) outAt = t0;
    lastK = v.k;
    const now = needed(size, v, w, h), open = now.filter((k) => !tiles.has(k));
    now.forEach((k) => tiles.has(k) && (tiles.get(k).used = clock));
    // Until the sharp ones are all there, whatever else covers the view stays; then only they and the
    // floor are left for the browser to move.
    tiles.forEach((t) => {
      const on = t.z === 0 || t.z === size || (open.length > 0 && (t.z === 1 || !t.c.hidden));
      if (t.c.hidden === on) t.c.hidden = !on;
    });
    // In order: the coarse floor under this view, its sharp tiles, the rest of the floor, and the overview
    // round here, so that zooming out finds it ready. Because it is, no sizes in between are painted
    // while zooming out, nor any that is only passed through.
    const racing = tiles.size > 0 && (t0 - sizeAt < 80 || t0 - outAt < 90);
    const over = { k: chMinK(), x: 0, y: h / 2 - ((h / 2 - v.y) / v.k) * chMinK() };
    over.x = w / 2 - 500 * over.k;
    const list = [needed(0, v, w, h).filter((k) => floor.includes(k)), racing ? [] : open, floor, racing || open.length ? [] : needed(1, over, w * 0.99, h)];
    const todo = [...new Set(list.flat())].filter((k) => !tiles.has(k) && !asked.has(k));
    if (worker) while (busy < 3 && todo.length) ask(todo.shift());
    else if (todo.length) {
      do ask(todo.shift());
      while (todo.length && performance.now() - t0 < 6);
    }
    if (racing || arrived.length || (!worker && todo.length)) soon();
    if (tiles.size > KEEP + floor.length) [...tiles].filter(([, t]) => t.z && t.used < clock).sort((a, b) => (a[1].z === 1) - (b[1].z === 1) || a[1].used - b[1].used).slice(0, tiles.size - KEEP - floor.length).forEach(([k]) => drop(k));
  }
  return {
    // The picture of a painted world has arrived: what is shown of it is painted again.
    picture(id, b) {
      here.picture(id, b);
      if (worker) {
        try {
          worker.postMessage({ pic: id, b });
        } catch (error) {
          worker = null; // it may not leave the page (a file opened from disk): paint here
          busy = 0;
        }
      }
      base = 0;
      soon();
    },
    // what: gives the layers to paint. key: changes when the picture does (progress, land discovered).
    set(key, what, y0, y1) {
      if (key === made) return;
      made = key;
      world = { layers: what(), symbols: allSymbols() };
      here.set(world);
      if (worker) worker.postMessage({ world });
      reach = [y0, y1];
      base = 0; // the next frame starts afresh
    },
    show,
    // Parts written as { svg, x0, x1, y0, y1 } get their shapes.
    ready(parts) {
      const written = parts.filter((p) => p.svg), ops = read(written.map((p) => p.svg));
      written.forEach((p, i) => {
        p.ops = ops[i];
        delete p.svg;
      });
      return parts;
    },
    items: (g, list) => (allSymbols(), here.set(world), here.items(g, list)),
    clouds: here.clouds,
    stats: () => ({ worker: !!worker, tiles: tiles.size, floor: floor.length, mb: Math.round((tiles.size * Math.pow(TILE + 2 * PAD, 2) * 4) / 1048576), size, shown: [...tiles.values()].filter((t) => !t.c.hidden).length, open: base ? needed(size, chMapView, chRect().width, chRect().height).filter((k) => !tiles.has(k)).length : world ? 1 : 0 }),
  };
})();

// ---- What moves in a painted world ----
// One clock for all of it: it sleeps until the next picture is due, and stops while nothing that moves can be seen
// (another screen, far away, out of view, the app in the background, reduced motion).
const chLife = (() => {
  let list = [], timer = 0;
  const awake = () => !document.hidden && !chMapEls.step.hidden && !chReduced();
  const frame = (q, n) => {
    if (q.n === n) return;
    q.n = n;
    q.el.style.backgroundPositionX = `${-n * q.w * q.s}px`;
  };
  function tick() {
    clearTimeout(timer);
    timer = 0;
    const run = awake() ? list.filter((q) => q.on && chMapView.k >= q.from) : [], now = performance.now();
    let next = Infinity;
    run.forEach((q) => {
      let t = (now + q.phase) % q.long, i = 0;
      while (t >= q.show[i][1]) t -= q.show[i++][1];
      frame(q, q.show[i][0]);
      next = Math.min(next, q.show[i][1] - t);
    });
    if (next < Infinity) timer = setTimeout(tick, next + 4);
  }
  document.addEventListener('visibilitychange', tick);
  return {
    tick,
    state: () => ({ all: list.length, on: list.filter((q) => q.on).length, running: !!timer, frames: list.map((q) => q.n) }),
    // the ones on the lands that can be seen
    set(regions) {
      const want = regions.flatMap((R) => ((chArtOf(R) || {}).sprites || []));
      if (want.length === list.length && want.every((w, i) => w.id === list[i].id)) return;
      chMapEls.life.innerHTML = '';
      list = want.map((w, i) => {
        const el = document.createElement('div'), W = w.w * w.s, H = w.h * w.s, x = w.at[0] - w.foot[0] * W, y = w.at[1] - w.foot[1] * H, frames = Math.max(w.still, ...w.show.map((q) => q[0])) + 1;
        el.className = 'ch-sprite';
        el.dataset.sprite = w.id;
        el.style.cssText = `left:${chN(x)}px;top:${chN(y)}px;width:${chN(W)}px;height:${chN(H)}px;background-image:url("${w.src}");background-size:${chN(W * frames)}px ${chN(H)}px`;
        chMapEls.life.appendChild(el);
        const long = w.show.reduce((n, q) => n + q[1], 0), q = Object.assign({}, w, { el, x, y, W, H, long, on: true, n: -1, phase: (i * 0.37 * long) % long }); // they don't move in step
        frame(q, w.still);
        return q;
      });
    },
    // called with every movement of the map: only what is in view is there at all
    view(left, top, right, bottom) {
      let woken = false;
      list.forEach((q) => {
        const on = q.x < right && q.x + q.W > left && q.y < bottom && q.y + q.H > top;
        if (on !== q.on) (q.on = on), (q.el.hidden = !on);
        woken = woken || (on && chMapView.k >= q.from);
      });
      if (woken && !timer) tick();
    },
  };
})();

// ---- Camera ----
const chWorld = { bounds: { x0: 0, y0: 0, x1: 1000, y1: 1000 }, anim: 0, current: null, currentId: null, spots: {}, before: null, state: null, drawn: {}, here: null };
const chMapEls = {
  step: document.getElementById('step-ch-map'),
  vp: document.getElementById('ch-map-vp'),
  scene: document.getElementById('ch-map-scene'),
  art: document.getElementById('ch-map-art'),
  life: document.getElementById('ch-map-life'),
  svg: document.getElementById('ch-map-svg'),
  veil: document.getElementById('ch-map-veil'),
  names: document.getElementById('ch-map-names'),
  world: document.getElementById('ch-map-world'),
  sheet: document.getElementById('ch-sheet'),
  title: document.getElementById('ch-map-title'),
};
const chMapView = { k: 1, x: 0, y: 0 };
const chReduced = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
// The size of the map window. Asking the browser makes it lay out the page again, so it is asked once
// and again only when the window changes or the map was hidden.
let chRectKnown = null;
const chRect = () => (chRectKnown && chRectKnown.width ? chRectKnown : (chRectKnown = chMapEls.vp.getBoundingClientRect()));
window.addEventListener('resize', () => (chRectKnown = null));
if (window.ResizeObserver) new ResizeObserver(() => (chRectKnown = null)).observe(chMapEls.vp);
const chWide = () => chRect().width >= 720;
// The overview is the furthest the map zooms out: the whole width of the land with its clouds. Everything
// is still drawn at that size. Up and down, the journey is longer than the screen, so it is dragged.
const chMinK = () => Math.min(0.26, chRect().width / CH_MAP.land);
const chClampK = (k) => Math.min(2.2, Math.max(chMinK(), k));
// Keeps the middle of the screen between lo and hi, and the screen itself inside the edges of the
// land while it fits there; if it doesn't, the land is centred.
function chHold(pos, size, k, lo, hi, edgeLo, edgeHi) {
  const half = size / 2 / k, min = Math.max(lo, edgeLo + half), max = Math.min(hi, edgeHi - half);
  const mid = min > max ? (edgeLo + edgeHi) / 2 : Math.min(max, Math.max(min, (size / 2 - pos) / k));
  return size / 2 - mid * k;
}
const chHoldX = (pos, size, k) => chHold(pos, size, k, chWorld.bounds.x0, chWorld.bounds.x1, 500 - CH_MAP.land / 2, 500 + CH_MAP.land / 2);
const chHoldY = (pos, size, k) => chHold(pos, size, k, chWorld.bounds.y0, chWorld.bounds.y1, chWorld.bounds.y0 - 500, CH_MAP.foot);
// Keeps the land under the screen, then moves the drawing. Regions are drawn the first time they
// come into view, and scenery far off screen is not painted.
function chApplyView() {
  const r = chRect(), v = chMapView;
  // The one place every zoom passes through: never further out than the overview (turning the phone
  // changes what that is), never closer than 2.2.
  const k = chClampK(v.k);
  if (k !== v.k) {
    v.x = r.width / 2 - ((r.width / 2 - v.x) / v.k) * k;
    v.y = r.height / 2 - ((r.height / 2 - v.y) / v.k) * k;
    v.k = k;
  }
  v.x = chHoldX(v.x, r.width, v.k);
  v.y = chHoldY(v.y, r.height, v.k);
  document.getElementById('ch-zoom-out').classList.toggle('is-limit', v.k <= chMinK() * 1.001);
  const g = chMapEls.world;
  chMapEls.art.style.transform = chMapEls.life.style.transform = chMapEls.svg.style.transform = chMapEls.veil.style.transform = `translate(${v.x.toFixed(2)}px, ${v.y.toFixed(2)}px) scale(${v.k.toFixed(5)})`;
  chArt.show(v);
  const far = v.k < CH_MAP.far;
  if (far !== chWorld.far) [g, chMapEls.names].forEach((e) => e.classList.toggle('is-far', (chWorld.far = far)));
  if (far) {
    // Names and the flag live on the screen, not on the land, so they keep their size by themselves.
    // The name of a long land stays in view while any good part of the land is.
    chWorld.names.forEach((n) => {
      let y = n.y * v.k + v.y;
      if (n.from !== undefined) y = Math.max(n.from * v.k + v.y, Math.min(n.to * v.k + v.y, Math.max(120, Math.min(r.height - 70, y))));
      n.el.setAttribute('transform', `translate(${(n.x * v.k + v.x).toFixed(1)} ${y.toFixed(1)})`);
    });
  }
  // Places grow a little when far away, in a few steps, so most frames change nothing inside the drawing.
  const grow = Math.round(Math.min(2, Math.max(1, 0.17 / v.k)) * 4) - 4; // 0 to 4 quarters bigger
  if (grow !== chWorld.grow) g.dataset.grow = chWorld.grow = grow;
  const top = -v.y / v.k, bottom = (r.height - v.y) / v.k;
  chLife.view(-v.x / v.k, top, (r.width - v.x) / v.k, bottom);
  if (chWorld.state)
    chAtlas().regions.forEach((R) => {
      if (R.i > chWorld.state.shown) return;
      // a region is put in place the first time it comes near, and left out of the drawing while it is far
      const near = R.y1 > top - 300 && R.y0 < bottom + 300;
      if (near && !chWorld.drawn[R.id]) chPaintRegion(R);
      const g = chWorld.drawn[R.id];
      if (g && g.near !== near) g.el.style.display = (g.near = near) ? '' : 'none';
    });
  const here = chRegionAt((top + bottom) / 2);
  if (chWorld.state && here && here.id !== chWorld.here) {
    chWorld.here = here.id;
    chMapEls.title.textContent = `${here.theme.emoji} ${chName(here.theme)}\u00a0\u25BE`;
  }
}
// Moves a world point to a place on screen (ax, ay: 0..1), smoothly unless motion is reduced.
function chCentreOn(p, k, opt) {
  const o = Object.assign({ ax: 0.5, ay: 0.5, instant: false, ms: 520 }, opt || {});
  const r = chRect();
  const nk = chClampK(k || chMapView.k);
  const to = { k: nk, x: r.width * o.ax - p.x * nk, y: r.height * o.ay - p.y * nk };
  cancelAnimationFrame(chWorld.anim);
  if (o.instant || chReduced()) {
    Object.assign(chMapView, to);
    return chApplyView();
  }
  // glide in map units, so a change of zoom does not swing the view sideways
  const v = chMapView;
  const mid = (q) => ({ x: (r.width / 2 - q.x) / q.k, y: (r.height / 2 - q.y) / q.k });
  const s = { k: v.k }, a = mid(v), z = mid(to), t0 = performance.now();
  const step = (now) => {
    const u = Math.min(1, Math.max(0, (now - t0) / o.ms)), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
    v.k = s.k * Math.pow(nk / s.k, e);
    v.x = r.width / 2 - (a.x + (z.x - a.x) * e) * v.k;
    v.y = r.height / 2 - (a.y + (z.y - a.y) * e) * v.k;
    chApplyView();
    if (u < 1) chWorld.anim = requestAnimationFrame(step);
  };
  chWorld.anim = requestAnimationFrame(step);
}
const chHomeK = () => Math.max(0.62, Math.min(1.05, chRect().width / 640));
// Fingers and wheels report more often than the screen draws: the view moves at once, and is shown
// with the next frame.
let chViewDue = 0;
function chShowSoon() {
  if (!chViewDue)
    chViewDue = requestAnimationFrame(() => {
      chViewDue = 0;
      chApplyView();
    });
}
// Zooms round a point on the screen, which stays where it is.
function chZoomTo(cx, cy, k) {
  const nk = chClampK(k), f = nk / chMapView.k;
  chMapView.x = cx - (cx - chMapView.x) * f;
  chMapView.y = cy - (cy - chMapView.y) * f;
  chMapView.k = nk;
}
function chZoomAt(cx, cy, factor) {
  cancelAnimationFrame(chWorld.anim);
  chZoomTo(cx, cy, chMapView.k * factor);
  chApplyView();
}
function chGlideZoom(cx, cy, k, ms) {
  cancelAnimationFrame(chWorld.anim);
  const from = chMapView.k, to = chClampK(k), t0 = performance.now();
  const step = (now) => {
    const u = chReduced() ? 1 : Math.min(1, Math.max(0, (now - t0) / ms));
    chZoomTo(cx, cy, from * Math.pow(to / from, 1 - Math.pow(1 - u, 3)));
    chApplyView();
    if (u < 1) chWorld.anim = requestAnimationFrame(step);
  };
  chWorld.anim = requestAnimationFrame(step);
}
// How far apart the closest and the furthest view are, as a factor.
const chZoomRange = () => 2.2 / chMinK();
const chRecentre = (opt) => chCentreOn(chWorld.current, chHomeK(), Object.assign({ ay: 0.62 }, opt));
// Longer trips take a little longer, up to two seconds.
const chTripMs = (a, b) => Math.min(2000, 500 + Math.hypot(a.x - b.x, a.y - b.y) * 0.9);
const chMiddle = () => {
  const r = chRect(), v = chMapView;
  return { x: (r.width / 2 - v.x) / v.k, y: (r.height / 2 - v.y) / v.k };
};
function chGoTo(p, opt) {
  chCentreOn(p, chHomeK(), Object.assign({ ay: 0.62, ms: chTripMs(chMiddle(), p) }, opt));
}
// Discovery: everything up to the furthest open world, plus the entrance of the one after it.
// Beyond that the land is under mist. Returns indexes into chAtlas().regions.
function chDiscovered() {
  const all = chAtlas().regions;
  if (chDev()) return { open: all.length - 1, shown: all.length - 1 };
  const open = Math.max(...chWorlds().filter(chWorldOpen).map((w) => w.n - 1));
  return { open, shown: Math.min(all.length - 1, open + 1) };
}
const CH_MIST = { from: 520, full: 1750 }; // how far past the gateway the mist begins and closes
// Has the land painted, unless it is painted just so already.
function chDrawLand() {
  const A = chAtlas(), S = chWorld.state;
  chLife.set(A.regions.slice(0, S.shown + 1));
  chLoadArt();
  // The picture depends on how far the learner is: walked roads, open side paths, land discovered.
  const at = (x) => (x.state || '-')[0];
  const key = JSON.stringify([S.shown, S.open, A.regions.map((R) => (chArtOf(R) ? 1 : 0)).join(''), chCurriculum().order.map((id) => at(S.st[id])).join(''), Object.values(S.bosses).map((b) => (b.defeated ? 'd' : b.appears ? 'a' : '-')).join(''), A.regions.map((R) => (R.w && S.info[R.id].unlocked ? 1 : 0)).join(''), Object.keys(chData.chests).join()]);
  chArt.set(key, () => chArtLayers(S), chWorld.bounds.y0 - 900, 1900);
}
// Works out the state of everything once, then draws the land; regions fill in as they are seen.
function renderChMap() {
  const A = chAtlas();
  const { order, lessons } = chCurriculum();
  const S = { st: {}, bosses: {}, info: {}, ...chDiscovered() };
  order.forEach((id) => (S.st[id] = chLessonStatus(id)));
  chBosses().forEach((b) => (S.bosses[b.id] = b));
  chWorlds().forEach((w) => (S.info[w.id] = chWorldInfo(w)));
  // where to go next: an open lesson, or else the boss that is waiting
  // the first world that isn't won yet; lessons left behind in a finished world are extra practice
  const ahead = order.filter((id) => !lessons[id].optional && S.st[id].state === 'available' && !S.st[id].bypassed && !S.info[lessons[id].world].complete);
  S.next = ahead.find((id) => lessons[id].after.includes(chData.last)) || ahead[0] || null; // on along the same road, if there is one
  const waiting = Object.values(S.bosses).find((b) => b.kind === 'final' && b.appears && !b.defeated);
  const lastOpen = chWorlds().filter((w) => S.info[w.id].unlocked).pop();
  chWorld.currentId = S.next || (waiting ? waiting.id : `wb3:${lastOpen.id}`);
  S.nextBoss = S.next ? null : waiting ? waiting.id : null;
  chWorld.state = S;
  chWorld.spots = Object.assign({}, A.at);
  chWorld.current = A.at[chWorld.currentId];
  A.regions.forEach((R) => R.exit && (chWorld.spots['to:' + A.regions[R.i + 1].id] = R.exit));
  chPlaceBosses(S);
  S.mist = S.open < A.regions.length - 1 ? A.regions[S.open].y0 : null; // the gateway the mist hangs behind
  const top = S.mist === null ? A.top + 200 : S.mist - CH_MIST.full - 150;
  const painted = chArtOf(A.regions[0]); // a painted first world reaches further down than its first lesson
  chWorld.bounds = { x0: A.x0 - 300, x1: A.x1 + 300, y0: top, y1: painted ? painted.foot[0] - 300 : 40 };
  chDrawLand();
  chMapEls.world.innerHTML =
    // from the top of the map down, so nearer things stand in front
    A.regions.slice(0, S.shown + 1).reverse().map((R) => `<g data-region="${R.id}"></g>`).join('');
  chVeil(S);
  const names = A.regions.slice(0, S.shown + 1).map((R) => ({
    x: R.ox + 500,
    y: R.i > S.open ? R.stops[0].y - 330 : (R.stops[0].y + R.stops[R.stops.length - 1].y) / 2,
    ...(R.w && R.i <= S.open ? { from: R.stops[R.stops.length - 1].y + 200, to: R.stops[0].y - 100 } : {}),
    svg: `<g class="ch-region-name"><text y="-4" text-anchor="middle" data-no-i18n>${R.theme.emoji} ${escapeHtml(chName(R.theme))}</text><text class="ch-region-sub" y="16" text-anchor="middle" data-no-i18n>${R.w ? `${S.info[R.id].requiredDone} / ${S.info[R.id].required}` : escapeHtml(chs('plannedLand'))}</text></g>`,
  }));
  names.push({ x: chWorld.current.x, y: chWorld.current.y, svg: `<g class="ch-here-top">${chHereFlag(-6)}</g>` });
  chMapEls.names.innerHTML = names.map((n) => n.svg).join('');
  chWorld.names = names.map((n, i) => ({ x: n.x, y: n.y, from: n.from, to: n.to, el: chMapEls.names.children[i] }));
  chWorld.grow = undefined;
  chWorld.drawn = {};
  chWorld.here = null;
  chWorld.far = chWorld.tiny = undefined;
  chClosePanel(true);
  const encN = chBossesAvailable().filter((b) => !b.defeated).length;
  const set = (id, text, label) => {
    const b = document.getElementById(id);
    if (text !== null) b.textContent = text;
    b.setAttribute('aria-label', label);
    b.title = label;
  };
  set('ch-map-enc', `\uD83D\uDCDC ${encN}`, `${chs('encounters')} (${encN})`);
  set('ch-map-shop', `\uD83E\uDE99 ${chCoins()}`, chs('shopProfile'));
  set('ch-zoom-in', null, chs('zoomIn'));
  set('ch-zoom-out', null, chs('zoomOut'));
  set('ch-zoom-me', null, chs('toActive'));
  set('ch-map-back', `\u2190 ${chs('exitWord')}`, chs('exitLeave'));
  chMapEls.title.title = chs('journey');
}
// Mist over undiscovered land: it thickens past the next gateway, with clouds along its edge and
// the outlines of what lies further on.
// The mist hangs in front of the places, so it has its own few pieces: a fade, a solid part, the
// outlines and three rows of drifting clouds. The browser moves them without redrawing.
function chVeil(S) {
  if (chMapEls.veil.dataset.at === String(S.mist)) return; // unchanged since the last visit
  chMapEls.veil.dataset.at = S.mist;
  chMapEls.veil.innerHTML = '';
  if (S.mist === null) return;
  const A = chAtlas(), y0 = S.mist - CH_MIST.from, y1 = S.mist - CH_MIST.full, cx = A.regions[S.shown].ox + 500;
  const mist = document.createElement('div');
  mist.className = 'ch-mist';
  const box = (tag, cls, x, y, w, h) => {
    const e = document.createElement(tag);
    e.className = cls;
    e.style.cssText = `left:${x}px;top:${chN(y)}px;width:${w}px;height:${chN(h)}px`;
    mist.appendChild(e);
    return e;
  };
  const sheet = (cls, x, y, w, h, q) => {
    const c = box('canvas', cls, x, y, w, h), g = c.getContext('2d');
    c.width = Math.round(w * q);
    c.height = Math.round(h * q);
    g.setTransform(q, 0, 0, q, -x * q, -y * q);
    return g;
  };
  box('div', 'ch-mist-fade', -5500, y1, 12000, y0 - y1);
  box('div', 'ch-mist-full', -5500, y1 - 6000, 12000, 6001);
  const later = A.regions[Math.min(A.regions.length - 1, S.shown + 1)].theme;
  const shapes = [-3, -2, -1, 0, 1, 2, 3].map((i) => {
    const big = (i % 2 ? later : A.regions[S.shown].theme).big;
    return chProp({ sym: big[(i + 4) % big.length], x: cx + i * 330 + chRnd('sl', i + 4) * 120, y: y1 + 210 + chRnd('sm', i + 4) * 240, k: 1.7 + chRnd('sn', i + 4) * 0.9 });
  });
  const o = sheet('ch-outline', cx - 1500, y1 - 360, 3000, 900, 0.8);
  chArt.items(o, shapes);
  o.setTransform(1, 0, 0, 1, 0, 0);
  o.globalCompositeOperation = 'source-in';
  o.fillStyle = 'rgba(87, 97, 103, 0.16)';
  o.fillRect(0, 0, 4000, 2000);
  [0, 1, 2].forEach((lane) => {
    const g = sheet(`ch-drift ch-drift-${lane}`, cx - 2600, y1 - 250, 5400, y0 - y1 + 400, 0.45);
    const list = [];
    for (let i = -8; i <= 8; i++) list.push([cx + i * 270 + chRnd('cl' + lane, i + 9) * 170, y0 + (y1 - y0) * (0.12 + lane * 0.27 + chRnd('cm' + lane, i + 9) * 0.16), 0.9 + chRnd('cn' + lane, i + 9) * 0.9, [0.55, 0.75, 0.95][lane]]);
    chArt.clouds(g, list);
  });
  chMapEls.veil.appendChild(mist);
}
// When a new world opens, the mist rolls back from where it was.
let chMistAt = null;
function chLiftMist() {
  const S = chWorld.state, was = chMistAt, m = chMapEls.veil.querySelector('.ch-mist');
  chMistAt = S.mist;
  if (was === null || S.mist === null || S.mist >= was || !m || chReduced()) return;
  m.style.transform = `translateY(${chN(was - S.mist)}px)`;
  void m.getBoundingClientRect();
  m.style.transition = 'transform 2.6s ease-in-out';
  m.style.transform = '';
}
// The land ends in mist on both sides, along an uneven edge that follows the journey.
function chShores() {
  const A = chAtlas(), out = [];
  const mid = (y) => {
    const R = chRegionAt(y), n = chNeighbour(R, A.regions, y);
    return 500 + R.ox * (1 - n.mix) + n.to.ox * n.mix;
  };
  [[-1, 0], [1, 0], [-1, 1], [1, 1], [-1, 2], [1, 2]].forEach(([side, layer]) => {
    const pts = [];
    for (let y = 3120; y > A.top - 3000; y -= 260) {
      const wob = Math.sin(y / 610 + side) * 170 + Math.sin(y / 233 + layer + side * 2) * 90 + (chRnd('sh' + side, Math.round(y / 260)) - 0.5) * 220;
      pts.push({ x: mid(y) + side * (1560 + layer * 190 + wob), y });
    }
    // the same curve in stretches, so a tile only draws the part it shows
    const curve = chCurve(pts);
    // (the first land in one stretch: where two meet, a line would show on its dark sea)
    for (let n = 0, size = 24; n < curve.length; n += size, size = 6) {
      const part = curve.slice(n, n + size), from = part[0][0], to = part[part.length - 1][3];
      out.push({ x0: -9e4, x1: 9e4, y0: to.y - 60, y1: from.y + 60, svg: `<path d="${chRoad(part)}V${chN(to.y - 0.5)}H${side * 40000}V${chN(from.y + 0.5)}H${chN(from.x)}Z" fill="#e4ecf1" opacity="${[0.45, 0.6, 1][layer]}"/>` });
    }
  });
  // Below the start and above the last land the ground fades out under a bank of clouds, like the sides.
  const bank = (id, from, to) => {
    const up = to < from, clouds = [];
    for (let row = 0; row < 3; row++)
      for (let i = -9; i <= 9; i++) clouds.push([500 + i * 250 + chRnd(id + row, i + 10) * 170, from + (to - from) * (0.3 + row * 0.3 + chRnd(id + 'y' + row, i + 10) * 0.14), 1 + chRnd(id + 'k' + row, i + 10) * 0.8, [0.6, 0.8, 0.95][row]]);
    return { y0: Math.min(from, to) - (up ? 9e4 : 200), y1: Math.max(from, to) + (up ? 200 : 9e4), bank: { from, to, clouds } };
  };
  return [{ y0: -9e4, y1: 9e4, items: chArt.ready(out) }, bank('foot', ...((chArtOf(A.regions[0]) || {}).foot || [1050, 1650])), bank('head', A.top + 500, A.top - 100)];
}
// The whole picture, back to front: the sea, the shapes of the land with their coasts, the regions from the top
// of the map down, the clouds at the sides.
const chOp = (d, o) => Object.assign({ d, m: null, fill: '', stroke: '', w: 1, cap: 'round', join: 'round', dash: [], a: 1, line: 1 }, o);
const chDown = (dy, dx = 0) => [1, 0, 0, 1, dx, dy];
function chArtLayers(S) {
  const A = chAtlas(), all = A.regions.slice(0, Math.min(A.regions.length, S.shown + 2)), o = [];
  const add = (box, ops, clip) => o.push(Object.assign({}, box, { ops: [].concat(ops) }, clip ? { clip } : {}));
  // colours that change from land to land, as one gradient
  const grad = (lands, colour) => {
    const from = lands[0].y1 + 700, to = lands[lands.length - 1].y0 - 700, stops = [];
    lands.forEach((R) => colour(R).forEach(([y, c]) => stops.push([Math.min(1, Math.max(0, (from - y) / (from - to))), c])));
    return { from, to, stops };
  };
  const both = (R, c) => [[R.y1 - 130, c], [R.y0 + 130, c]];
  const sea = grad(A.regions, (R) => { const c = (chArtOf(R) || R.land).sea; return [[R.y1 - 200, c[0]], [(R.y1 + R.y0) / 2, c[1]], [R.y0 + 200, c[2]]]; });
  const wide = { x0: -9e4, x1: 9e4 };
  // the sea itself: deeper places, waves, stars
  all.forEach((R) => {
    const rnd = (c, i) => chRnd(R.id + c, i), tall = Math.min(R.y1, R.org + 900) - R.y0;
    for (let i = 0; i < tall / 170; i++) {
      const x = R.cx - 1700 + rnd('dx', i) * 3400, y = R.y0 + rnd('dy', i) * tall, w = 180 + rnd('dw', i) * 260, h = w * 0.5;
      add({ x0: x - w * 1.3, x1: x + w * 1.3, y0: y - h * 1.3, y1: y + h * 1.3 }, chOp(chBlob(x, y, w, R.id + 'd' + i, h), { fill: i % 2 ? '#ffffff' : '#0a2a44', a: 0.07 }));
    }
    const n = Math.round(tall / (R.land.space ? 12 : 22));
    for (let i = 0; i < n; i++) {
      const x = R.cx - 1650 + rnd('wx', i) * 3300, y = R.y0 + rnd('wy', i) * tall, r = 1.5 + rnd('wr', i) * 3.5;
      if (chArtOf(R)) add({ x0: x - 40, x1: x + 60, y0: y - 6, y1: y + 6 }, chOp(`M${Math.round(x)} ${Math.round(y)}h${12 + 12 * Math.round(r)}`, { stroke: '#0a63c4', w: 6, cap: 'butt', a: 0.7 }));
      else if (R.land.space) add({ x0: x - 6, x1: x + 6, y0: y - 6, y1: y + 6 }, chOp(`M${chN(x - r)} ${chN(y)}a${chN(r)} ${chN(r)} 0 1 0 ${chN(r * 2)} 0a${chN(r)} ${chN(r)} 0 1 0 ${chN(-r * 2)} 0Z`, { fill: '#fff', a: 0.35 + rnd('wa', i) * 0.6 }));
      else add({ x0: x - 6, x1: x + 54, y0: y - 12, y1: y + 12 }, chOp(`M${chN(x)} ${chN(y)}q12 -9 24 0t24 0`, { stroke: '#fff', w: 4, a: R.land.under ? 0.2 : 0.5 }));
    }
  });
  // every piece of land: continents once, islands one by one; a painted world brings its own
  const masses = [], drawn = all.filter((R) => !chArtOf(R));
  drawn.forEach((R) => {
    const geo = chGeo(R);
    if (geo.coast && !masses.some((m) => m.shape === geo.coast)) masses.push({ shape: geo.coast, lands: geo.coast.lands });
    geo.isles.forEach((shape) => masses.push({ shape, lands: [R], ground: chCountry(R, (shape.box.x0 + shape.box.x1) / 2, (shape.box.y0 + shape.box.y1) / 2).ground }));
  });
  // a coast is drawn in stretches, so a tile only draws its own
  const coast = (m, ops, wide, clip) => {
    const step = m.lands.length > 1 || m.shape.segs.length > 60 ? 9 : 99; // an island in one piece
    for (let i = 0; i < m.shape.segs.length; i += step) {
      const part = m.shape.segs.slice(i, i + step);
      add(chBoxOf(part.flat(), wide), ops.map((x) => chOp(chRoad(part) + (step === 99 ? 'Z' : ''), x)), clip);
    }
  };
  const tint = (m, k) => (m.lands.length > 1 ? grad(m.lands, (R) => both(R, [].concat(R.land[k]).pop())) : [].concat(m.lands[0].land[k]).pop());
  masses.filter((m) => m.lands.length > 1 || m.shape === chGeo(m.lands[0]).coast).forEach((m) => coast(m, [{ stroke: tint(m, 'shoal'), w: 190, a: 0.3, cap: 'butt' }, { stroke: tint(m, 'shoal'), w: 110, a: 0.55, cap: 'butt' }], 100));
  // round the islands of a land it is one shape, so that it doesn't grow darker where two of them are close
  drawn.forEach((R) => {
    const isles = chGeo(R).isles, d = isles.map((s) => s.d).join('');
    if (d) add(chBoxOf(isles.flatMap((s) => s.edge), 100), [[190, 0.3], [110, 0.55]].map(([w, a]) => chOp(d, { stroke: R.land.shoal, w, a })));
  });
  masses.forEach((m) => !m.lands[0].land.space && coast(m, [{ stroke: '#fff', w: 26, a: 0.75, m: chDown(6) }], 24));
  masses.forEach((m) => {
    const drop = Math.max(...m.lands.map((R) => R.land.drop)), box = Object.assign({}, m.shape.box, { y1: m.shape.box.y1 + drop + 4 }), low = tint(m, 'cliff'), mid = m.lands.length > 1 ? grad(m.lands, (R) => both(R, R.land.cliff[0])) : m.lands[0].land.cliff[0];
    add(box, [chOp(m.shape.d, { fill: low, m: chDown(drop) }), chOp(m.shape.d, { fill: low, m: chDown(drop * 0.72) }), chOp(m.shape.d, { fill: mid, m: chDown(drop * 0.5) }), chOp(m.shape.d, { fill: mid, m: chDown(drop * 0.25) }), chOp(m.shape.d, { fill: m.ground || grad(m.lands, (R) => both(R, R.land.areas[0].ground)) })]);
  });
  // the areas of each land, from south to north, with soft uneven borders
  const clipOf = (R) => { const g = chGeo(R); return (g.coast ? g.coast.d : '') + g.isles.map((s) => s.d).join(''); };
  drawn.forEach((R) => {
    const land = R.land, clip = clipOf(R), next = R.exit && !land.end ? A.regions[R.i + 1].land : null, top = R.y0 - (next ? 320 : 700);
    land.split.forEach((l, k) => {
      const line = chCurve(chWander(chPts(R, l), 20, R.id + 's' + k)), a = land.areas[k + 1], d = chRoad(line), end = line[line.length - 1][3];
      const fill = k === land.split.length - 1 && next && next.L ? { from: R.y0 + 420, to: R.y0 - 260, stops: [[0, a.ground], [1, next.areas[0].ground]] } : a.ground;
      const box = chBoxOf(line.flat(), 80);
      add(box, [chOp(d, { stroke: a.ground, w: 130, a: 0.3 }), chOp(d, { stroke: a.ground, w: 66, a: 0.4 })], clip);
      add(Object.assign({}, box, { y0: top }), chOp(`${d}L${chN(end.x)} ${chN(top)}L${chN(line[0][0].x)} ${chN(top)}Z`, { fill }), clip);
    });
  });
  // beaches lie on top, along the inside of the coast
  masses.forEach((m) => coast(m, [{ stroke: tint(m, 'shore'), w: m.lands[0].land.L ? 46 : 62 }, { stroke: '#fff', w: 7, a: 0.45 }], 36, m.shape.d));
  return [{ y0: -9e4, y1: 9e4, ground: sea }, { y0: -9e4, y1: 9e4, items: o }, ...A.regions.slice(0, S.shown + 1).reverse().map((R) => ({ y0: R.y0 - 700, y1: R.y1 + 700 + (chArtOf(R) ? 700 : 0), items: chRegionArt(R, S) })), ...chShores()];
}
// from: the lesson or boss the learner comes back from; the camera glides on to what is next.
// keep: stay exactly where the camera was (coming back from the shop).
// The camera belongs to the learner. The first time the map opens it shows where to go on; after that it stays
// where it was left, whatever has been finished or opened meanwhile. The button with the target, "Go there" and
// the like are the only things that move it.
function chOpenMap(from) {
  const stay = chWorld.placed;
  renderChMap();
  showSetupStep(el.stepChMap);
  chMapEls.scene.classList.remove('is-arriving');
  void chMapEls.scene.getBoundingClientRect();
  if (!stay && !chReduced()) chMapEls.scene.classList.add('is-arriving');
  chLiftMist();
  chPaintRest();
  if (chData.greet && !from) setTimeout(chGreet, chReduced() ? 0 : 700);
  chWorld.placed = true;
  if (stay) chApplyView();
  else chRecentre({ instant: true });
}
function chGreet() {
  if (!chData.greet || el.stepChMap.hidden || !chMapEls.sheet.hidden) return;
  delete chData.greet;
  chSave();
  const n = chCurriculum().order.filter(chLessonDone).length, here = chWorldById((chLesson(chWorld.currentId) || chBossById(chWorld.currentId)).world);
  chOpenPanel(`<h3>${escapeHtml(chs('greetTitle'))}</h3><p class="ch-panel-obj">${escapeHtml(chs('greetKept', n, chCoins(), chName(here.name)))}</p><p class="ch-note">${escapeHtml(chs('greetNew'))}</p><button type="button" class="primary-button ch-go" data-sheet-close>${escapeHtml(chs('gotIt'))}</button>`, null);
}

// ---- Drawing ----
// Labels wrap onto two lines so neighbours never collide.
function chLabel(name, y, cls) {
  const words = name.split(' ');
  let lines = [name];
  if (name.length > 13 && words.length > 1) {
    let best = 1e9;
    for (let i = 1; i < words.length; i++) {
      const a = words.slice(0, i).join(' '), b = words.slice(i).join(' ');
      if (Math.max(a.length, b.length) < best) (best = Math.max(a.length, b.length)), (lines = [a, b]);
    }
  }
  return lines.map((t, i) => `<text class="${cls || 'ch-node-label'}" y="${y + i * 23}" text-anchor="middle" data-no-i18n>${escapeHtml(t)}</text>`).join('');
}
const chHereFlag = (y) => `<g class="ch-here" transform="translate(0 ${y})"><g class="ch-here-in"><path d="M-46 -48H46A10 10 0 0 1 56 -38V-22A10 10 0 0 1 46 -12H10L0 0L-10 -12H-46A10 10 0 0 1 -56 -22V-38A10 10 0 0 1 -46 -48Z"/><text y="-23" text-anchor="middle">${escapeHtml(chs('start'))}</text></g></g>`;
// Regional and roaming bosses take free ground: regional near the lesson that called them,
// roaming wherever they have wandered to.
function chPlaceBosses(S) {
  const taken = {};
  Object.values(S.bosses).forEach((b) => {
    if (!b.appears || (b.kind !== 'regional' && b.kind !== 'roaming')) return;
    const R = chRegion(b.world);
    const t = (taken[R.id] = taken[R.id] || R.stops.concat(R.sides, R.areas, R.road.filter((_, i) => i % 2)));
    const last = R.stops[R.stops.length - 1], cur = chWorld.current;
    const nearY = b.kind === 'regional' ? chAtlas().at[b.near].y : (cur.y < R.y1 && cur.y >= R.y0 ? cur.y - 60 : (R.stops[0].y + last.y) / 2);
    const seed = b.kind === 'regional' ? b.id : b.id + b.seed;
    let best = null;
    const spots = ((chArtOf(R) || {}).rest || []).map(([x, y]) => ({ x, y })); // a painted world has a few open spots
    for (let i = 0; i < (spots.length || 40); i++) {
      const p = spots.length ? Object.assign(spots[(i + chHash(seed)) % spots.length], { room: 0 }) : { x: R.ox - 60 + chRnd(seed, i) * 1120, y: nearY + (chRnd(seed, i + 50) - 0.5) * 620 };
      const room = Math.min(170, ...t.map((s) => Math.hypot(s.x - p.x, s.y - p.y))) - (!spots.length && (chIsWet(R, p.x, p.y) || chGeo(R).edge.hit(p.x, p.y, 50)) ? 40 : 0); // on dry land, if there is any
      if (p.y < R.stops[0].y && p.y > last.y + 120 && (!best || room > best.room)) best = Object.assign(p, { room });
    }
    best = best || { x: R.ox - 60, y: nearY };
    t.push(best);
    chWorld.spots[b.id] = best;
  });
}
// On the busy ground of a painted world the places are a little bigger.
const chBig = (R) => (chArtOf(R) ? 1.25 : 1);
const chRoad = (segs) => segs.map((s, i) => (i ? chSeg(s).replace(/^M[^C]*/, '') : chSeg(s))).join('');
function chLessonMark(R, s, S) {
  const w = R.w, x = S.st[s.id], l = x.l, pr = x.progress, r = 38, big = chBig(R);
  const last = l.tenses[l.tenses.length - 1];
  const hue = last ? CH_PROG.tenses[last].hue : l.kind === 'words' ? { nouns: 200, adjectives: 145, grammar: 265 }[l.cats[0][0]] : l.kind === 'mix' ? 345 : l.kind === 'cut' ? 8 : 50;
  const part = chTeaches(l) && !pr.complete && (pr.done > 0 || pr.sessions) ? Math.max(pr.sessions / pr.need, pr.done / pr.total) : 0;
  const C = 2 * Math.PI * (r + 7);
  const state = x.mastered ? 'mastered' : x.state, shut = l.kind === 'cut' && state === 'available' && chCutState(l.id).price > 0;
  const icon = chLessonEmoji(l);
  const glyph = state === 'mastered' ? '\u2605' : state === 'complete' ? '\u2713' : state === 'locked' ? '\uD83D\uDD12' : shut ? '\uD83E\uDE99' : icon;
  const word = chs(x.bypassed && state === 'available' ? 'stBypassed' : state === 'mastered' ? 'stMastered' : state === 'complete' ? 'stComplete' : state === 'locked' ? 'stLocked' : part ? 'stInProgress' : 'stAvailable');
  const isNext = s.id === S.next;
  // locked lessons further along the road stay a mystery: no name until the learner gets closer
  const ahead = Math.min(99, ...w.route.filter((id) => S.st[id].state === 'available').map((id) => chLesson(id).step));
  const near = chDev() || x.state !== 'locked' || l.step <= ahead + 3;
  return `<g class="ch-node is-${state}${s.optional ? ' is-optional' : ''}${s.cut ? ' is-cut' : ''}${x.bypassed ? ' is-bypassed' : ''}${isNext ? ' is-next' : ''}" style="--h:${hue}" data-node="${s.id}" tabindex="0" role="button" aria-label="${escapeHtml((near ? chName(l) + ', ' : '') + word + (s.optional ? ', ' + chs('optionalWord') : ''))}" transform="translate(${chN(s.x)} ${chN(s.y)})"><g class="ch-grow"><g transform="scale(${big})"><ellipse cx="0" cy="${r - 2}" rx="${r}" ry="11" fill="#0003"/><circle class="ch-node-pulse" r="${r + 5}"/><circle class="ch-node-hit" r="56"/><circle class="ch-node-dot" r="${r}"/>${part ? `<circle class="ch-ring" r="${r + 7}" stroke-dasharray="${chN(C * part)} ${chN(C)}" transform="rotate(-90)"/>` : ''}<text class="ch-node-text" y="11" text-anchor="middle">${glyph}</text>${l.kind === 'irregular' && state !== 'locked' ? '<g transform="translate(29 -29)"><circle r="13" fill="#ffd23f" stroke="#fff" stroke-width="3"/><text y="6" text-anchor="middle" class="ch-irr-mark">!</text></g>' : ''}</g></g>${near ? chLabel(chName(l), r * big + 28) : ''}${isNext ? chHereFlag(-50 * big) : ''}</g>`;
}
function chChestMark(s, big = 1) {
  const c = chChest(s.id), state = c.opened ? 'is-opened' : c.open ? 'is-ready' : 'is-locked';
  const lid = c.opened ? '<path d="M-34 -14L-28 -44Q0 -58 28 -44L34 -14Z" fill="#7d5230"/><path d="M-30 -12H30V2H-30Z" fill="#3b2614"/>' : '<path d="M-34 -8V-20Q-34 -42 0 -42Q34 -42 34 -20V-8Z" fill="#b9793f"/><path d="M-34 -14H34V-8H-34Z" fill="#7d5230"/>';
  return `<g class="ch-chest ${state}" data-chest="${s.id}" tabindex="0" role="button" aria-label="${escapeHtml(chs('chest') + ', ' + chs(c.opened ? 'chestEmpty' : c.open ? 'stAvailable' : 'stLocked'))}" transform="translate(${chN(s.x)} ${chN(s.y)})"><g class="ch-grow"><g transform="scale(${big})"><ellipse cy="26" rx="42" ry="10" fill="#0003"/><circle class="ch-node-pulse" r="50"/><circle class="ch-node-hit" r="56"/>${lid}<rect x="-34" y="-8" width="68" height="34" rx="4" fill="#a9693a"/><path d="M-34 -8H34M-22 -8V26M22 -8V26" stroke="#ffd23f" stroke-width="5" fill="none"/>${c.opened ? '' : '<rect x="-8" y="-14" width="16" height="18" rx="3" fill="#ffd23f"/><circle cy="-5" r="3" fill="#7d5230"/>'}</g></g>${c.opened ? '<g class="ch-chest-tick"><circle cx="30" cy="22" r="14" fill="#5d666d" stroke="#fff" stroke-width="3"/><path d="M23.500 22.500l4.500 4.500 8.500-9.500" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></g>' : ''}${chLabel(chs(c.opened ? 'chestEmpty' : 'chest'), 52 * big)}</g>`;
}
function chBossMark(b, p, R, S) {
  const state = b.defeated ? 'is-defeated' : b.appears ? 'is-ready' : 'is-locked';
  const next = b.id === S.nextBoss;
  return `<g class="ch-boss ${state}${b.kind === 'final' ? ' is-final' : ''}${next ? ' is-next' : ''}" data-boss="${b.id}" tabindex="0" role="button" aria-label="${escapeHtml(chBossTitle(b) + ', ' + chs(b.defeated ? 'bossDefeated' : b.appears ? 'bossWaiting' : 'stLocked'))}" transform="translate(${chN(p.x)} ${chN(p.y)})"><g class="ch-grow"><ellipse cy="${R - 4}" rx="${R}" ry="13" fill="#0003"/><g class="${b.kind === 'roaming' ? 'ch-roamer-bob' : ''}"><circle class="ch-node-pulse" r="${R + 6}"/><circle class="ch-boss-dot" r="${R}"/><text class="ch-boss-icon" y="${R * 0.36}" text-anchor="middle" style="font-size:${R}px">${chBossIcon(b)}</text>${b.defeated ? `<text x="${R * 0.66}" y="${-R * 0.55}" text-anchor="middle" class="ch-flag">\uD83D\uDEA9</text>` : b.appears ? '' : `<text x="${R * 0.7}" y="${R * 0.8}" text-anchor="middle" class="ch-flag">\uD83D\uDD12</text>`}</g></g>${chLabel(chs(b.kind === 'mini' ? 'miniBoss' : b.kind === 'final' ? 'worldBoss' : b.kind === 'regional' ? 'regionalBoss' : 'crossBoss'), R + 28)}${next ? chHereFlag(-R - 12) : ''}</g>`;
}
// The landmark at the entrance to a region: pillars in its own style and its name across the top.
function chGateway(R, p, open) {
  const [stone, trim] = R.theme.arch;
  const name = chName(R.theme);
  const wd = Math.max(250, name.length * 14 + 50);
  return `<g class="ch-gateway${open ? ' is-open' : ''}" data-portal="${R.id}" tabindex="0" role="button" aria-label="${escapeHtml(chs('wayTo', name) + ', ' + chs(open ? 'gateOpen' : 'stLocked'))}" transform="translate(${chN(p.x)} ${chN(p.y)})"><ellipse cx="0" cy="34" rx="128" ry="16" fill="#0002"/><path d="M-116 34V-96H-62V34ZM62 34V-96H116V34Z" fill="${stone}"/><path d="M-76 34V-96H-62V34ZM102 34V-96H116V34Z" fill="#0002"/><path d="M-124 34H-54V20H-124ZM54 34H124V20H54ZM-124 -84H-54V-98H-124ZM54 -84H124V-98H54Z" fill="${trim}"/><path d="M-124 -96A124 92 0 0 1 124 -96H62A62 46 0 0 0 -62 -96Z" fill="${stone}"/><path d="M-124 -96A124 92 0 0 1 124 -96H112A112 81 0 0 0 -112 -96Z" fill="${trim}"/>${open ? '' : '<path d="M-42 34V-118M-21 34V-134M0 34V-140M21 34V-134M42 34V-118M-62 -20H62M-62 -76H62" stroke="#4d5560" stroke-width="7" fill="none"/>'}<circle cy="-186" r="34" fill="#fffaf0" stroke="${trim}" stroke-width="6"/><text y="-173" text-anchor="middle" class="ch-gateway-icon">${open ? R.theme.emoji : '\uD83D\uDD12'}</text><rect x="${-wd / 2}" y="-152" width="${wd}" height="44" rx="10" fill="${trim}"/><rect x="${-wd / 2 + 5}" y="-147" width="${wd - 10}" height="34" rx="7" fill="#fff6dc"/><text y="-122" text-anchor="middle" class="ch-sign-t" data-no-i18n>${escapeHtml(name)}</text></g>`;
}
// Water, cliffs, woods and what else the plan of a land has, as shapes for the picture.
function chFormArt(R, f, add) {
  const land = R.land, geo = chGeo(R), dry = [geo.coast ? geo.coast.d : '', ...geo.isles.map((s) => s.d)].join('');
  const lines = (ops, wide, clip) => {
    add(chBoxOf(f.segs ? f.segs.flat() : f.pts, wide), ops.map((x) => chOp(f.d, x)), clip);
  };
  const under = (p) => chCountry(R, p.x, p.y);
  if (f.is === 'wood' || f.is === 'zone') add(chBoxOf(f.edge, 30), [chOp(f.d, { stroke: f.floor || f.c, w: 44, a: 0.35 }), chOp(f.d, { fill: f.floor || f.c, a: 0.92 })], dry);
  if (f.is === 'river') {
    if (f.current) lines([{ stroke: f.c, w: f.w + 34, a: 0.3 }, { stroke: f.c, w: f.w, a: 0.5 }, { stroke: '#fff', w: 7, a: 0.7, dash: [60, 70] }], f.w);
    else if (f.lava) lines([{ stroke: '#4a3d38', w: f.w + 26 }, { stroke: f.c, w: f.w }, { stroke: '#ffb53f', w: f.w * 0.36, dash: [60, 52] }], f.w, dry);
    else if (f.void) lines([{ stroke: land.shore, w: f.w + 14 }, { stroke: land.cliff[0], w: f.w }], f.w, dry), lines([{ stroke: land.cliff[1], w: f.w - 10, m: chDown(5) }, { stroke: f.c, w: f.w - 34, m: chDown(14) }], f.w, dry);
    else lines([...(f.bank ? [{ stroke: f.bank, w: f.w + 120, a: 0.45 }, { stroke: f.bank, w: f.w + 78 }] : []), { stroke: f.bank ? '#7fa552' : land.shore, w: f.w + 16 }, { stroke: '#00000022', w: f.w + 2 }, { stroke: f.c, w: f.w - 2, m: chDown(4) }, { stroke: '#fff', w: 5, a: 0.4, dash: [34, 66] }], f.w + 60, dry);
  }
  if (f.is === 'lake') {
    const box = chBoxOf(f.edge, 70), inner = f.lava ? '#4a3d38' : f.void ? land.cliff[0] : f.bank ? '#7fa552' : '#a8895c';
    add(box, [...(f.bank ? [chOp(f.d, { stroke: f.bank, w: 110, a: 0.45 }), chOp(f.d, { stroke: f.bank, w: 70 })] : []), chOp(f.d, { stroke: f.lava ? '#5b4c46' : land.shore, w: f.void ? 12 : 22 }), chOp(f.d, { fill: inner })]);
    add(box, [chOp(f.d, { fill: f.c, m: chDown(f.void ? 24 : 12) }), ...(f.void ? [] : [chOp(f.d, { stroke: f.lava ? '#ffb53f' : '#fff', w: 7, a: f.lava ? 0.8 : 0.45, m: chDown(14) })])], f.d);
    if (!f.void)
      for (let i = 0; i < 40; i++) {
        const x = f.box.x0 + chRnd(R.id + f.x + 'l', i) * (f.box.x1 - f.box.x0), y = f.box.y0 + chRnd(R.id + 'm', i) * (f.box.y1 - f.box.y0);
        if (![[-26, 0], [60, 0], [0, -34], [0, 12]].every(([dx, dy]) => f.has(x + dx, y + dy)) || f.isles.some((s) => s.has(x, y) || s.has(x + 40, y))) continue;
        add({ x0: x - 40, x1: x + 60, y0: y - 30, y1: y + 30 }, f.lava ? chOp(chBlob(x, y, 24, R.id + i, 10), { fill: '#ffb53f' }) : chOp(`M${chN(x)} ${chN(y)}q10 -8 20 0t20 0`, { stroke: '#fff', w: 4, a: 0.55 }));
      }
    f.isles.forEach((s) => {
      const g = f.lava ? '#75645d' : under({ x: (s.box.x0 + s.box.x1) / 2, y: (s.box.y0 + s.box.y1) / 2 }).ground;
      add(chBoxOf(s.edge, 34), [chOp(s.d, { stroke: f.lava ? '#ffb53f' : land.shoal, w: 26, a: 0.6 }), chOp(s.d, { fill: f.lava ? '#3f3430' : land.cliff[1], m: chDown(14) }), chOp(s.d, { fill: g }), chOp(s.d, { stroke: f.lava ? '#5b4c46' : land.shore, w: 9 })]);
    });
  }
  if (f.is === 'high') {
    const face = [], n = f.edge.length;
    f.edge.forEach((p, i) => {
      const q = f.edge[(i + 1) % n], m = Math.max(1, Math.round(Math.hypot(q.x - p.x, q.y - p.y) / 21));
      for (let k = 0; k < m; k++) {
        const x = p.x + ((q.x - p.x) * k) / m, y = p.y + ((q.y - p.y) * k) / m;
        if (!f.has(x, y + 9) && f.has(x, y - 9)) face.push(`M${chN(x)} ${chN(y + 6)}V${chN(y + f.h * (0.55 + 0.4 * chRnd(R.id + 'k', i * 9 + k)))}`);
      }
    });
    add(Object.assign(chBoxOf(f.edge, 14), { y1: f.box.y1 + f.h + 30 }), [chOp(f.d, { fill: '#000', a: 0.12, m: chDown(f.h + 14, 10) }), ...[1, 0.75, 0.5, 0.25].map((t) => chOp(f.d, { fill: f.side, m: chDown(f.h * t) })), ...(face.length ? [chOp(face.join(''), { stroke: '#000', w: 4, a: 0.16 })] : []), chOp(f.d, { fill: f.top }), chOp(f.d, { stroke: '#fff', w: 5, a: 0.4 })]);
  }
  if (f.is === 'gear') {
    const x = R.cx + f.x, y = R.org - f.n, pt = (r, a) => `${chN(x + Math.cos(a) * r)} ${chN(y + Math.sin(a) * r)}`, T = 12, teeth = [];
    for (let i = 0; i < T; i++) [[0.86, -0.3], [1, -0.17], [1, 0.17], [0.86, 0.3]].forEach(([r, a]) => teeth.push(pt(f.r * r, ((i + a) / T) * Math.PI * 2)));
    const ring = (r) => `M${chN(x - r)} ${chN(y)}a${chN(r)} ${chN(r)} 0 1 0 ${chN(r * 2)} 0a${chN(r)} ${chN(r)} 0 1 0 ${chN(-r * 2)} 0Z`, body = `M${teeth.join('L')}Z`;
    const holes = [0, 1, 2, 3, 4, 5].map((i) => { const a = (i + 0.5) * (Math.PI / 3), q = (r, da) => pt(f.r * r, a + da); return `M${q(0.36, -0.3)}L${q(0.66, -0.4)}A${chN(f.r * 0.66)} ${chN(f.r * 0.66)} 0 0 1 ${q(0.66, 0.4)}L${q(0.36, 0.3)}Z`; }).join('');
    add({ x0: x - f.r - 20, x1: x + f.r + 20, y0: y - f.r - 20, y1: y + f.r + 60 }, [chOp(body, { fill: '#000', a: 0.14, m: chDown(48, 10) }), chOp(body, { fill: '#6b4a2c', m: chDown(34) }), chOp(body, { fill: '#7d5733', m: chDown(17) }), chOp(body, { fill: '#c08a4b' }), chOp(ring(f.r * 0.8), { fill: '#cf9c5b' }), chOp(holes, { fill: '#7d5733' }), chOp(holes, { fill: '#a58d70', m: chDown(9), a: 0.9 }), chOp(ring(f.r * 0.27), { fill: '#a9742f' }), chOp(ring(f.r * 0.2), { fill: '#e0b173' })]);
  }
  if (f.is === 'dent') {
    const x = R.cx + f.x, y = R.org - f.n, oval = (r, dy) => `M${chN(x - r)} ${chN(y + dy)}a${chN(r)} ${chN(r * 0.72)} 0 1 0 ${chN(r * 2)} 0a${chN(r)} ${chN(r * 0.72)} 0 1 0 ${chN(-r * 2)} 0Z`;
    add({ x0: x - f.r - 10, x1: x + f.r + 10, y0: y - f.r, y1: y + f.r }, [chOp(oval(f.r, 0), { fill: land.shore }), chOp(oval(f.r * 0.9, 4), { fill: f.c[2] }), chOp(oval(f.r * 0.84, 14), { fill: f.c[1] }), chOp(oval(f.r * 0.62, 24), { fill: f.c[0] })]);
  }
  if (f.is === 'line') lines([{ stroke: '#000', w: f.w, a: 0.15, m: chDown(12, 5) }, { stroke: f.c[0], w: f.w }, { stroke: f.c[1], w: f.w * 0.6, m: chDown(-f.w * 0.12) }], f.w + 20);
}
const chPlaceKnown = (R, S, q) => q.type === 'pass' || q.type === 'way' || q.type === 'start' || (q.type === 'lesson' ? chLessonShown(R, q.id, S) : chIsOpenLand(R, S));
const chWalkedTo = (R, S, q) => (q.type === 'start' ? true : q.type === 'lesson' ? S.st[q.id].state === 'complete' : q.type === 'boss' ? S.bosses[q.id].defeated : q.type === 'pass' ? chGatewayOpen(R, S) && !!R.w : false);

// ---- The routes of a painted world ----
// Its paths are part of the picture, so nothing is laid over them but small arrows in the direction of travel. They
// all have one shape; their colour tells the road (gold), a shortcut (blue) and a side trip (orange) apart, and how
// far the learner is:  open  lit    done  a quiet white    shut  dim
const CH_ARROWS = {
  look: {
    road: { open: ['#ffe04a', '#4d2a06'], done: ['#fffdf4', '#8a7348'] },
    cut: { open: ['#6fe6ff', '#0a3350'], done: ['#d3e9ee', '#4f6f7c'] },
    trip: { open: ['#ff9d1f', '#5c2604'], done: ['#f0dcb8', '#7a6846'] },
    shut: ['#8d8776', '#5d5645'],
  },
  // Every arrow has one spot, gap map units after the last. Further out only every second or fourth is left, and it
  // is bigger, so none moves or turns while zooming. size: half its height; k0, k1: for which sizes on screen;
  // grow: how much bigger the places are drawn then (see chApplyView)
  gap: 84,
  sizes: [{ size: 24, every: 4, grow: 1.75, k0: 0, k1: 0.15 }, { size: 18, every: 2, grow: 1.25, k0: 0.15, k1: 0.3 }, { size: 13, every: 1, grow: 1, k0: 0.3, k1: 99 }],
  // where another road runs this close another way, an arrow could be taken for that road's: there is none
  apart: 78,
};
// How far the learner is on a stretch of road.
function chRouteState(R, S, e) {
  const b = e.b, done = chWalkedTo(R, S, e.a) && (b.type === 'chest' ? chChest(b.id).opened : chWalkedTo(R, S, b));
  if (e.kind === 'cut') return (e.a.cut ? chWalkedTo(R, S, e.a) : chWalkedTo(R, S, b)) ? 'done' : !e.a.cut && S.st[b.id].state !== 'locked' ? 'open' : 'shut';
  if (done) return 'done';
  return (b.type === 'lesson' ? S.st[b.id].state !== 'locked' : b.type === 'chest' ? chChest(b.id).open : b.type === 'boss' ? S.bosses[b.id].appears : false) ? 'open' : 'shut';
}
// A stretch as close points, and how far along each of them is.
const chPaced = (seg) => {
  const pts = chAlong({ seg }, 8), run = [0];
  pts.forEach((p, i) => i && run.push(run[i - 1] + Math.hypot(p.x - pts[i - 1].x, p.y - pts[i - 1].y)));
  return { pts, run };
};
// Places and their names keep their room. grow: how much bigger the places are drawn (names are gone then).
const chArrowFree = (R, p, room, grow) =>
  !R.stops.concat(R.sides).some((q) => q.id && (Math.hypot(q.x - p.x, q.y - p.y) < (q.id.startsWith('wb') ? 78 : 56) * grow + room || (grow === 1 && Math.abs(q.x - p.x) < 66 + room && p.y > q.y && p.y < q.y + 104 + room)));
// The spots of the arrows on each road, worked out once: x, y and the way they point.
function chArrowSpots(R) {
  if (R.arrowSpots) return R.arrowSpots;
  const roads = R.edges.map((e) => ({ e, seg: chRoute(R, e) })).filter((q) => q.seg).map((q) => Object.assign(q, q.seg.line || (q.seg.line = chPaced(q.seg))));
  const way = (pts, i) => { const a = pts[Math.max(0, i - 3)], b = pts[Math.min(pts.length - 1, i + 3)]; return Math.atan2(b.y - a.y, b.x - a.x); };
  const near = (p, a, q, d = CH_ARROWS.apart) => q.pts.some((c, i) => Math.hypot(c.x - p.x, c.y - p.y) < d && Math.cos(way(q.pts, i) - a) < 0.8);
  return (R.arrowSpots = new Map(roads.map((q) => {
    const long = q.run[q.run.length - 1], n = Math.max(1, Math.round(long / CH_ARROWS.gap)), list = [];
    for (let i = 0; i < n; i++) {
      const at = q.run.findIndex((l) => l >= ((i + 0.5) * long) / n), p = q.pts[at], a = way(q.pts, at);
      if (!roads.some((o) => o !== q && near(p, a, o))) list.push({ x: p.x, y: p.y, a });
    }
    // a short road between two places still gets one, where there is most room
    if (!list.some((p) => chArrowFree(R, p, 13, 1))) {
      const room = (p) => Math.min(...R.stops.concat(R.sides).filter((o) => o.id).map((o) => Math.hypot(o.x - p.x, o.y - p.y) - (Math.abs(o.x - p.x) < 80 && p.y > o.y && p.y < o.y + 118 ? 60 : 0)));
      const clear = (p, d) => !roads.some((o) => o !== q && near(p, p.a, o, d));
      const best = q.pts.map((p, i) => ({ x: p.x, y: p.y, a: way(q.pts, i) })).map((p) => [room(p), p]).map(([r, p]) => [r, p, r < 38 ? r - 1000 : r + (clear(p, 36) ? 400 : 0) + (clear(p, 64) ? 60 : 0)]).sort((a, b) => b[2] - a[2])[0];
      list.splice(0, list.length, Object.assign(best[1], { sole: best[0] >= 38 }));
    }
    return [q.e, list];
  })));
}
function chArrows(R, S) {
  const out = [], order = { road: 0, lane: 0, cut: 1, trip: 2, back: 2 }, spots = chArrowSpots(R);
  const edges = R.edges.filter((e) => spots.has(e) && chPlaceKnown(R, S, e.a) && chPlaceKnown(R, S, e.b)).sort((a, b) => order[a.kind] - order[b.kind]);
  // from nearby outwards: what is seen from afar are some of the arrows seen from nearby
  const nearby = new Map();
  [...CH_ARROWS.sizes].reverse().forEach(({ size, every, grow, k0, k1 }) => {
    const taken = [], first = every === 1;
    edges.forEach((e) => {
      const kind = e.kind === 'cut' ? 'cut' : e.kind === 'trip' || e.kind === 'back' ? 'trip' : 'road', state = chRouteState(R, S, e);
      const [fill, edge] = state === 'shut' ? CH_ARROWS.look.shut : CH_ARROWS.look[kind][state];
      const all = (first ? spots : nearby).get(e).filter((p) => (p.sole && first) || chArrowFree(R, p, size, grow)), mid = all.length >> 1, d = [], kept = [];
      all.filter((_, i) => (i - mid) % every === 0).forEach((p) => {
        if (taken.some((q) => Math.hypot(q.x - p.x, q.y - p.y) < size * 3.4)) return;
        taken.push(p);
        kept.push(p);
        const c = Math.cos(p.a) * size, s = Math.sin(p.a) * size, at = (x, y) => `${chN(p.x + x * c - y * s)} ${chN(p.y + x * s + y * c)}`;
        d.push(`M${at(-0.5, -0.85)}L${at(0.5, 0)}L${at(-0.5, 0.85)}`);
      });
      if (first) nearby.set(e, kept);
      if (!d.length) return;
      const lit = state === 'open', ops = [chOp(d.join(''), { stroke: edge, w: size * 0.95, a: lit ? 0.9 : 0.5 }), chOp(d.join(''), { stroke: fill, w: size * 0.5, a: lit ? 1 : 0.9 })];
      out.push(Object.assign(chBoxOf(all, size * 2), { ops, k0, k1, road: `${e.a.id || e.a.type}>${e.b.id || e.b.type}`, kind, state, n: d.length }));
    });
  });
  return out;
}
// A painted world: its picture, and the arrows on its paths.
function chPictureArt(R, S) {
  const art = chArtOf(R), w = art.w * art.s, h = art.h * art.s;
  return [{ pic: R.id, x: art.x, y: art.y, w, h, x0: art.x, x1: art.x + w, y0: art.y, y1: art.y + h }, ...chArrows(R, S)];
}
// What a region looks like, as parts for the picture. Each says where it lies, so a tile draws only its own.
function chRegionArt(R, S) {
  if (chArtOf(R)) return chPictureArt(R, S);
  const land = R.land, geo = chGeo(R), th = R.theme, o = [], props = chProps(R);
  const part = (svg, y0, y1, x0 = -9e4, x1 = 9e4) => o.push({ y0, y1, x0, x1, svg });
  const add = (box, ops, clip) => o.push({ x0: box.x0, x1: box.x1, y0: box.y0, y1: box.y1, ops: [].concat(ops), ...(clip ? { clip } : {}) });
  // patches of ground, only where they lie wholly on land
  for (let i = 0; i < (R.y1 - R.y0) / 48; i++) {
    const x = R.cx - 1050 + chRnd(R.id + 'g', i) * 2100, y = R.y0 + chRnd(R.id + 'gy', i) * (Math.min(R.y1, R.org + 250) - R.y0), w = 70 + chRnd(R.id + 'h', i) * 120, h = w * (0.45 + chRnd(R.id + 'j', i) * 0.25), k = R.areaAt(x, y);
    if ([[0, 0], [w, 0], [-w, 0], [0, h], [0, -h], [w * 0.7, h * 0.7], [-w * 0.7, h * 0.7], [w * 0.7, -h * 0.7], [-w * 0.7, -h * 0.7]].every(([dx, dy]) => R.areaAt(x + dx * 1.15, y + dy * 1.15) === k && !chAtSea(R, x + dx * 1.3, y + dy * 1.3)))
      add({ x0: x - w * 1.4, x1: x + w * 1.4, y0: y - h * 1.4, y1: y + h * 1.4 }, chOp(chBlob(x, y, w, R.id + 'b' + i, h), { fill: land.areas[Math.min(k, land.areas.length - 1)].patch, a: 0.75 }));
  }
  const flat = (f) => f.is === 'wood' || f.is === 'zone';
  geo.forms.filter(flat).concat(geo.forms.filter((f) => !flat(f) && f.is !== 'rail')).forEach((f) => chFormArt(R, f, add));
  // roads: the trips first, then the shortcuts, the roads of the forks and the main road on top
  const box = (seg, m) => chBoxOf(seg, m);
  const known = (q) => chPlaceKnown(R, S, q), walked = (q) => chWalkedTo(R, S, q);
  const seen = R.edges.filter((e) => known(e.a) && known(e.b));
  const draw = (e, svg, m) => { const b = box(e.seg, m); part(svg, b.y0, b.y1, b.x0, b.x1); };
  // where a road runs over water, over lava or over nothing at all, it needs a bridge
  const spans = (e) => {
    if (e.spans) return e.spans;
    const pts = chAlong(e, 13), wet = pts.map((p) => chIsWet(R, p.x, p.y)), out = [];
    wet.forEach((w, i) => {
      if (!w || wet[i - 1]) return;
      let j = i;
      while (wet[j + 1]) j++;
      const from = Math.max(0, i - 2), last = out[out.length - 1];
      if (last && last.j >= from - 2) last.j = Math.min(pts.length - 1, j + 2);
      else out.push({ i: from, j: Math.min(pts.length - 1, j + 2) });
    });
    return (e.spans = out.map(({ i, j }) => pts.slice(i, j + 1)));
  };
  const deck = land.deck || ['#6d4a26', '#c1935e', '#94683b'];
  const bridge = (e, w) => spans(e).forEach((pts) => {
    const d = `M${pts.map((p) => `${chN(p.x)} ${chN(p.y)}`).join('L')}`, flat = { cap: 'butt' };
    add(chBoxOf(pts, 50), [chOp(d, { stroke: '#000', w, a: 0.16, m: chDown(16, 5), ...flat }), chOp(d, { stroke: deck[0], w: w + 12, ...flat }), chOp(d, { stroke: deck[1], w, ...flat }), chOp(d, { stroke: deck[2], w, dash: [3.5, 12], ...flat })]);
  });
  const trips = seen.filter((e) => e.kind === 'trip' || e.kind === 'back'), cuts = seen.filter((e) => e.kind === 'cut'), main = seen.filter((e) => e.kind === 'road' || e.kind === 'lane');
  trips.forEach((e) => {
    const open = e.b.type === 'lesson' ? S.st[e.b.id].state !== 'locked' : e.b.type === 'chest' ? chChest(e.b.id).open : S.bosses[e.b.id].appears;
    draw(e, `<path class="ch-lane${(e.kind === 'back' ? walked(e.a) : open) ? ' is-open' : ''}" d="${chSeg(e.seg)}"/>`, 16);
  });
  cuts.forEach((e) => {
    const open = e.a.cut ? walked(e.a) : S.st[e.b.id].state !== 'locked', d = chSeg(e.seg);
    if (land.stones) return draw(e, `<path d="${d}" fill="none" stroke="#7d8a92" stroke-width="40" stroke-linecap="round" stroke-dasharray="0.1 50"/><path d="${d}" fill="none" stroke="${open ? '#f4f1e6' : '#b9c2c5'}" stroke-width="30" stroke-linecap="round" stroke-dasharray="0.1 50"/>`, 30); // stones in the water
    draw(e, `<path d="${d}" fill="none" stroke="${th.edge}" stroke-width="25" stroke-linecap="round" stroke-opacity="0.75"/>`, 26);
    bridge(e, 26);
    draw(e, `<path class="ch-cutroad${open ? ' is-open' : ''}" d="${d}"/>`, 26);
  });
  const line = (e, stroke, w) => draw(e, `<path d="${chSeg(e.seg)}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`, 30);
  main.forEach((e) => line(e, th.edge, 42));
  main.forEach((e) => line(e, th.path, 32));
  main.forEach((e) => bridge(e, 38));
  main.forEach((e) => {
    const done = walked(e.a), n = Math.max(2, Math.round(chAlong(e).length / 5));
    if (done) draw(e, `<path d="${chSeg(e.seg)}" class="ch-walked"/>`, 20);
    for (let i = 1; i <= n; i++) {
      const t = i / (n + 1), a = chAt(e.seg, t), b = chAt(e.seg, Math.min(1, t + 0.02));
      part(`<path class="ch-arrow${done ? ' is-done' : ''}" d="M-6 -8L6 0L-6 8" transform="translate(${chN(a.x)} ${chN(a.y)}) rotate(${((Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI).toFixed(0)})"/>`, a.y - 14, a.y + 14, a.x - 14, a.x + 14);
    }
  });
  // a railway runs over the roads it crosses
  geo.forms.filter((f) => f.is === 'rail').forEach((f) => part(`<path d="${f.d}" fill="none" stroke="#a8916c" stroke-width="44" opacity="0.8"/><path d="${f.d}" fill="none" stroke="#6b4a2c" stroke-width="38" stroke-dasharray="9 15"/><path d="${f.d}" fill="none" stroke="#50565f" stroke-width="25"/><path d="${f.d}" fill="none" stroke="#b9a27c" stroke-width="15"/><path d="${f.d}" fill="none" stroke="#6b4a2c" stroke-width="15" stroke-dasharray="9 15"/>`, chBoxOf(f.pts, 60).y0, chBoxOf(f.pts, 60).y1));
  // scenery
  props.forEach((p) => o.push(chProp(p)));
  return chArt.ready(o);
}
// The parts of a region that can be touched or that carry words: names of areas, gates, places, bosses, gateways.
function chPaintRegion(R) {
  const S = chWorld.state, A = chAtlas();
  const next = A.regions[R.i + 1];
  const known = (id) => S.st[id] && chLessonShown(R, id, S), open = chIsOpenLand(R, S);
  const o = [];
  // names of the areas, lettered on the open ground kept free for them; seen from nearby (see .ch-area)
  R.areas.filter((a) => chAreaShown(R, a, S)).forEach((area) => {
    const sign = ((chArtOf(R) || {}).signs || [])[area.n - 1], a = sign ? Object.assign({}, area, { x: sign[0], y: sign[1] }) : area;
    const w = chName(a.name).split(' '), cut = w.map((_, i) => i).slice(1).sort((i, j) => Math.abs(w.slice(0, i).join(' ').length - w.slice(i).join(' ').length) - Math.abs(w.slice(0, j).join(' ').length - w.slice(j).join(' ').length))[0];
    const lines = cut ? [w.slice(0, cut).join(' '), w.slice(cut).join(' ')] : [w.join(' ')];
    o.push(`<g class="ch-area" transform="translate(${a.x} ${chN(a.y + (lines.length > 1 ? 4 : 20))})">${lines.map((t, i) => `<text y="${i * 34}" text-anchor="middle" data-no-i18n>${escapeHtml(t)}</text>`).join('')}</g>`);
  });
  // key gates
  R.edges.filter((e) => e.b.gate && (e.kind === 'road' || e.kind === 'lane')).forEach((e) => {
    const k = e.b.gate;
    if (!known(e.b.id) || (chWorld.spots['key:' + k] && chWorld.spots['key:' + k].for !== e.b.id)) return;
    const p = Object.assign(chAt(e.seg, 0.42), { for: e.b.id }), got = chKeyHeld(k);
    chWorld.spots['key:' + k] = p;
    o.push(`<g class="ch-gate${got ? ' is-open' : ''}" data-key="${k}" tabindex="0" role="button" aria-label="${escapeHtml(chName(CH_PROG.keys[k]) + ': ' + chs(got ? 'gateOpen' : 'gateLocked'))}" transform="translate(${chN(p.x)} ${chN(p.y)})"><path d="M-34 20V-22A34 30 0 0 1 34-22V20H22V-16A22 20 0 0 0-22-16V20Z" fill="#b8b5ad" stroke="#77746c" stroke-width="3"/>${got ? '' : '<path d="M-14 20V-28M0 20V-34M14 20V-28M-21-2H21" stroke="#4d5560" stroke-width="5"/>'}<text y="-34" text-anchor="middle" class="ch-gate-icon">${got ? '\uD83D\uDD11' : '\uD83D\uDD12'}</text></g>`);
  });
  R.sides.concat(R.stops).filter((s) => s.type === 'lesson' && known(s.id)).forEach((s) => o.push(chLessonMark(R, s, S)));
  if (open) R.sides.filter((s) => s.type === 'chest').forEach((s) => o.push(chChestMark(s, chBig(R))));
  // bosses
  Object.values(S.bosses).filter((b) => b.world === R.id).forEach((b) => {
    const main = b.kind === 'mini' || b.kind === 'final';
    if (main ? !chBossShown(R, b, S) : !b.appears) return;
    o.push(chBossMark(b, chWorld.spots[b.id], (b.kind === 'final' ? 66 : b.kind === 'mini' ? 46 : 40) * (b.kind === 'final' ? 1 : chBig(R)), S));
  });
  // the gateway out of this region
  if (next && chIsOpenLand(R, S)) o.push(chGateway(next, R.exit, chGatewayOpen(next, S)));
  const g = chMapEls.world.querySelector(`[data-region="${R.id}"]`);
  g.innerHTML = o.join('');
  chWorld.drawn[R.id] = { el: g, near: true };
}
// The regions further off are put in place while nothing else is happening, so zooming out meets them ready.
function chPaintRest() {
  const state = chWorld.state;
  const next = () => {
    const R = chWorld.state === state && !chMapEls.step.hidden && chAtlas().regions.find((x) => x.i <= state.shown && !chWorld.drawn[x.id]);
    if (!R) return;
    chPaintRegion(R);
    setTimeout(next, 60);
  };
  setTimeout(next, 700);
}
// In a world that is not open yet only the first two lessons can be made out.
const chIsOpenLand = (R, S) => R.i <= S.open;
const chLessonShown = (R, id, S) => chIsOpenLand(R, S) || R.w.route.indexOf(id) >= 0 && R.w.route.indexOf(id) < 2;
const chAreaShown = (R, a, S) => chIsOpenLand(R, S) || a.n === 1;
const chBossShown = (R, b, S) => chIsOpenLand(R, S);
const chKeyHeld = (k) => chDev() || chKeyOpens(k);
const chGatewayOpen = (R, S) => !!R.w && S.info[R.id].unlocked;

// Let go while moving and the map glides on a little. Speeds in px per ms, times in ms.
//   look  the last moments of the drag that count      rest  held still for this long: no glide
//   slow  a drag this slow stops where it is           fast  nothing glides faster than this
//   fade  the speed drops to a third in this time, so the furthest glide is about fast x fade px
const CH_GLIDE = { look: 90, rest: 50, slow: 0.15, fast: 1.4, fade: 140 };
function chGlide(vx, vy) {
  const speed = Math.hypot(vx, vy), go = Math.min(CH_GLIDE.fast, speed) - CH_GLIDE.slow;
  cancelAnimationFrame(chWorld.anim);
  if (go <= 0 || chReduced()) return;
  // what is still to go, in px; every frame takes its share by the time that has passed, whatever the frame rate
  let x = (vx / speed) * go * CH_GLIDE.fade, y = (vy / speed) * go * CH_GLIDE.fade, then = performance.now();
  const step = (now) => {
    if (chMapEls.step.hidden) return;
    const share = 1 - Math.exp(-Math.min(50, Math.max(0, now - then)) / CH_GLIDE.fade), v = chMapView; // after a hitch it goes on, it doesn't jump
    then = now;
    const wantX = v.x + x * share, wantY = v.y + y * share;
    x -= x * share;
    y -= y * share;
    v.x = wantX;
    v.y = wantY;
    chApplyView();
    // the edge of the land stops it, and only in that direction
    if (Math.abs(v.x - wantX) > 0.01) x = 0;
    if (Math.abs(v.y - wantY) > 0.01) y = 0;
    if (Math.hypot(x, y) > 0.5) chWorld.anim = requestAnimationFrame(step);
  };
  chWorld.anim = requestAnimationFrame(step);
}

const CH_HITS = '[data-node],[data-boss],[data-chest],[data-key],[data-portal]';
// One finger drags the map, two pinch it, the wheel and buttons zoom. A short press is a tap.
//   double tap              zooms in by a third of the whole range, round the place that was tapped
//   double tap and hold     sliding down zooms in and sliding up zooms out, as in other map apps
(function chMapInput() {
  const vp = chMapEls.vp;
  const pts = new Map();
  let moved = 0;
  let pinch = 0;
  // A tap waits a moment before it acts, as in any map app: a second one close by makes it a double
  // tap, and a drag cancels it, so moving around never opens a place by accident.
  const DOUBLE_MS = 280;
  let last = null;
  let waiting = 0;
  let trail = []; // where the dragging finger was in the last moments: [time, x, y]
  const spotAt = (x, y) => {
    const r = vp.getBoundingClientRect();
    return { x: (x - r.left - chMapView.x) / chMapView.k, y: (y - r.top - chMapView.y) / chMapView.k };
  };
  // Down to the part of the land that was tapped.
  const flyTo = (p) => {
    const R = chRegionAt(p.y);
    chCentreOn({ x: Math.max(R.ox - 100, Math.min(R.ox + 1100, p.x)), y: p.y }, chHomeK(), { ms: 900 });
  };
  const tap = (x, y) => {
    const t = document.elementFromPoint(x, y);
    const hit = t && t.closest && t.closest(CH_HITS);
    if (hit && chMapView.k >= CH_MAP.pick) chMapSelect(hit);
    else if (!chMapEls.sheet.hidden) chClosePanel();
    else if (chMapView.k < CH_MAP.far) flyTo(spotAt(x, y));
  };
  // The second press of a double tap. Until it moves or is let go it can still be either gesture.
  const SLIDE = 6; // px before a held press starts to zoom
  const QUICK_MS = 300; // let go sooner than this, without moving, it is an ordinary double tap
  let second = null;
  const near = (e) => last && performance.now() - last.t < DOUBLE_MS && Math.hypot(e.clientX - last.x, e.clientY - last.y) < 40;
  const slideZoom = (y) => {
    if (!second.zooming && Math.abs(y - second.y) < SLIDE) return;
    if (!second.zooming) Object.assign(second, { zooming: true, y, k: chMapView.k });
    // two thirds of the screen run through every zoom there is
    const k = second.k * Math.exp(((y - second.y) * Math.log(chZoomRange())) / (chRect().height * 0.66));
    chZoomTo(second.cx, second.cy, k);
    if (chMapView.k !== k) Object.assign(second, { y, k: chMapView.k }); // at a limit: turning back answers at once
    chShowSoon();
  };
  vp.addEventListener('pointerdown', (e) => {
    if (e.target.closest('.ch-map-ui')) return;
    cancelAnimationFrame(chWorld.anim); // also stops a glide at once
    trail = [];
    const again = !pts.size && near(e);
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    vp.setPointerCapture(e.pointerId);
    moved = 0;
    pinch = 0;
    second = null;
    if (again) {
      clearTimeout(waiting);
      last = null;
      chClosePanel(true);
      const r = vp.getBoundingClientRect();
      second = { t: performance.now(), y: e.clientY, cx: e.clientX - r.left, cy: e.clientY - r.top, zooming: false };
    }
  });
  vp.addEventListener('pointermove', (e) => {
    const p = pts.get(e.pointerId);
    if (!p) return;
    const dx = e.clientX - p.x;
    const dy = e.clientY - p.y;
    p.x = e.clientX;
    p.y = e.clientY;
    if (second && pts.size === 1) return slideZoom(e.clientY); // never pans
    moved += Math.abs(dx) + Math.abs(dy);
    if (moved >= 8) clearTimeout(waiting);
    if (pts.size === 1) {
      chMapView.x += dx;
      chMapView.y += dy;
      trail.push([e.timeStamp, e.clientX, e.clientY]);
      while (e.timeStamp - trail[0][0] > CH_GLIDE.look) trail.shift();
      chShowSoon();
    } else if (pts.size === 2) {
      trail = []; // a pinch never throws the map
      const [a, b] = [...pts.values()];
      const dist = Math.hypot(a.x - b.x, a.y - b.y);
      if (pinch) {
        const r = vp.getBoundingClientRect();
        chZoomTo((a.x + b.x) / 2 - r.left, (a.y + b.y) / 2 - r.top, chMapView.k * (dist / pinch));
        chShowSoon();
      }
      pinch = dist;
    }
  });
  const end = (e) => {
    const had = pts.has(e.pointerId), lifted = e.type === 'pointerup';
    const wasTap = had && pts.size === 1 && moved < 8 && lifted;
    pts.delete(e.pointerId);
    pinch = 0;
    if (!had) return;
    if (second) {
      const { zooming, t, cx, cy } = second;
      second = null;
      moved = 99; // what is left of this press is never a tap
      if (lifted && !zooming && !pts.size && performance.now() - t < QUICK_MS) chGlideZoom(cx, cy, chMapView.k * Math.cbrt(chZoomRange()), 380);
      return;
    }
    if (wasTap) {
      const { clientX: x, clientY: y } = e;
      clearTimeout(waiting);
      last = { t: performance.now(), x, y };
      waiting = setTimeout(() => tap(x, y), DOUBLE_MS);
    } else if (lifted && !pts.size && moved >= 8 && trail.length > 1) {
      // How fast the finger was going when it let go, not how far it had come. Held still first: no glide.
      const [t0, x0, y0] = trail[0], [t1, x1, y1] = trail[trail.length - 1];
      if (e.timeStamp - t1 < CH_GLIDE.rest && t1 > t0) chGlide((x1 - x0) / Math.max(16, t1 - t0), (y1 - y0) / Math.max(16, t1 - t0));
    }
    trail = [];
  };
  vp.addEventListener('pointerup', end);
  vp.addEventListener('pointercancel', end);
  vp.addEventListener(
    'wheel',
    (e) => {
      if (e.target.closest('.ch-map-ui')) return;
      e.preventDefault();
      const r = vp.getBoundingClientRect();
      cancelAnimationFrame(chWorld.anim);
      chZoomTo(e.clientX - r.left, e.clientY - r.top, chMapView.k * (e.deltaY < 0 ? 1.12 : 1 / 1.12));
      chShowSoon();
    },
    { passive: false },
  );
  vp.addEventListener('keydown', (e) => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.closest) {
      const hit = e.target.closest(CH_HITS);
      if (hit) {
        e.preventDefault();
        chMapSelect(hit);
      }
    }
  });
  const centre = () => {
    const r = vp.getBoundingClientRect();
    return [r.width / 2, r.height / 2];
  };
  document.getElementById('ch-zoom-in').addEventListener('click', () => chZoomAt(...centre(), 1.3));
  document.getElementById('ch-zoom-out').addEventListener('click', () => chZoomAt(...centre(), 1 / 1.3));
  document.getElementById('ch-zoom-me').addEventListener('click', () => {
    chClosePanel(true);
    chRecentre();
  });
  // Keyboard: moving focus to a place brings it into view; Escape closes the panel.
  chMapEls.svg.addEventListener('focusin', (e) => {
    vp.scrollTop = vp.scrollLeft = 0;
    const hit = e.target.closest(CH_HITS);
    if (!hit || !hit.matches(':focus-visible') || pts.size || !chMapEls.sheet.hidden) return;
    const p = chSpotOf(hit);
    if (p) chCentreOn(p);
  });
  chMapEls.step.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !chMapEls.sheet.hidden) {
      e.preventDefault();
      chClosePanel();
    }
  });
  window.addEventListener('resize', () => {
    if (chMapEls.step.hidden) return;
    chApplyView();
    if (!chMapEls.sheet.hidden) chPlacePanel();
  });
})();

// ---- Panel inside the map: what a place is, and the button that starts it ----
const chSpotOf = (hit) => {
  const d = hit.dataset;
  return chWorld.spots[d.node || d.boss || d.chest || (d.portal ? 'to:' + d.portal : '') || (d.key ? 'key:' + d.key : '')] || null;
};
let chPanelSpot = null;
function chOpenPanel(html, spot, hit) {
  const wasOpen = !chMapEls.sheet.hidden;
  if (!wasOpen) chWorld.before = Object.assign({}, chMapView); // the view to go back to on close
  chMapEls.world.querySelectorAll('.is-selected').forEach((n) => n.classList.remove('is-selected'));
  if (hit) hit.classList.add('is-selected');
  chMapEls.sheet.innerHTML = `<button type="button" class="ch-panel-x" data-sheet-close aria-label="${escapeHtml(chs('close'))}">\u00d7</button>${html}`;
  chMapEls.sheet.hidden = false;
  chMapEls.step.classList.add('has-panel');
  chPanelSpot = spot;
  chPlacePanel();
  syncHistory();
  const go = chMapEls.sheet.querySelector('.primary-button') || chMapEls.sheet.querySelector('button');
  go.focus({ preventScroll: true });
}
// Wide screens: beside the place. Phones: a compact card at the bottom. The zoom stays as it is, and the map only
// moves as far as it must to keep the place in sight.
function chPlacePanel() {
  const sh = chMapEls.sheet, r = chRect(), wide = chWide(), p = chPanelSpot, v = chMapView;
  sh.classList.toggle('is-side', wide && !!p);
  sh.style.left = sh.style.top = '';
  if (!p) return;
  const into = (x, lo, hi) => Math.max(lo, Math.min(Math.max(lo, hi), x)), half = 60 * Math.min(1.2, v.k);
  const at = { x: p.x * v.k + v.x, y: p.y * v.k + v.y }; // where the place is on the screen now
  const move = (x, y) => (Math.hypot(x - at.x, y - at.y) > 1 ? chCentreOn(p, v.k, { ax: x / r.width, ay: y / r.height, ms: 320 }) : 0);
  if (!wide) return move(into(at.x, 50, r.width - 50), into(at.y, 80 + half, r.height - sh.offsetHeight - half - 34));
  const w = sh.offsetWidth, h = sh.offsetHeight, gap = 20 + (p.type === 'pass' ? 115 : 62) * v.k; // gateways are wider than lessons
  // the camera stops at the edge of the land, so work out where the place really ends up
  const x = chHoldX(into(at.x, 80, r.width - 80) - p.x * v.k, r.width, v.k) + p.x * v.k, y = chHoldY(into(at.y, 90 + half, r.height - half - 40) - p.y * v.k, r.height, v.k) + p.y * v.k;
  move(x, y);
  sh.style.left = `${x + gap + w <= r.width - 10 ? x + gap : Math.max(12, x - gap - w)}px`;
  sh.style.top = `${Math.max(72, Math.min(r.height - h - 16, y - h / 2))}px`;
}
// Into a lesson: the map waits as it was before the panel moved it.
function chLeaveMap() {
  cancelAnimationFrame(chWorld.anim);
  if (chWorld.before) Object.assign(chMapView, chWorld.before);
  chClosePanel(true);
}
// still: close without moving the camera
function chClosePanel(still) {
  if (chMapEls.sheet.hidden) return;
  chMapEls.sheet.hidden = true;
  chMapEls.step.classList.remove('has-panel');
  chMapEls.world.querySelectorAll('.is-selected').forEach((n) => n.classList.remove('is-selected'));
  const v = chWorld.before;
  chWorld.before = chPanelSpot = null;
  if (v && !still) {
    const r = chRect();
    chCentreOn({ x: (r.width / 2 - v.x) / v.k, y: (r.height / 2 - v.y) / v.k }, v.k);
  }
  syncHistory();
}
// Leaving the map asks first, so nobody drops out of the adventure by accident.
function chAskExit() {
  chOpenPanel(`<h3>${escapeHtml(chs('exitTitle'))}</h3><div class="ch-exit"><button type="button" class="primary-button" data-sheet-close>${escapeHtml(chs('exitStay'))}</button><button type="button" class="secondary-button" data-leave>${escapeHtml(chs('exitLeave'))}</button></div>`, null);
}
function chLeaveAdventure() {
  showSetupStep(el.stepHome);
}
function chMapSelect(hit) {
  const d = hit.dataset;
  const spot = chSpotOf(hit);
  if (d.node) return chOpenPanel(chLessonPanel(d.node), spot, hit);
  if (d.portal) return chOpenPanel(chPortalPanel(d.portal), spot, hit);
  if (d.key) return chOpenPanel(chKeyPanel(d.key), spot, hit);
  if (d.chest) return chOpenPanel(chChestPanel(d.chest), spot, hit);
  if (d.boss) return chOpenPanel(chBossPanel(chBossById(d.boss)), spot, hit);
}
const chBadge = (cls, key) => `<span class="ch-badge is-${cls}">${escapeHtml(chs(key))}</span>`;
const chNeedList = (needs) => `<ul class="ch-needs">${needs.map((r) => `<li>${escapeHtml(typeof r === 'string' ? r : chNeedText(r))}</li>`).join('')}</ul>`;
const chChips = (list) => `<p class="ch-chips">${list.filter(Boolean).map((t) => `<span data-no-i18n>${escapeHtml(t)}</span>`).join('')}</p>`;
function chLessonPanel(id) {
  const st = chLessonStatus(id), l = st.l, p = st.progress;
  const n = chQuestionCount(l);
  const badge = st.mastered ? chBadge('mastered', 'stMastered') : st.state === 'complete' ? chBadge('complete', 'stComplete') : st.state === 'locked' ? chBadge('locked', 'stLocked') : st.bypassed ? chBadge('optional', 'stBypassed') : chTeaches(l) && (p.done || p.sessions) ? chBadge('available', 'stInProgress') : chBadge('available', 'stAvailable');
  let h = `<h3 data-no-i18n>${escapeHtml(chName(l))}</h3><p class="ch-panel-obj" data-no-i18n>${escapeHtml(chName(l.obj))}</p>`;
  h += `<p class="ch-panel-tags">${badge}${l.kind === 'irregular' ? chBadge('irregular', 'kind_irregular') : `<span class="ch-badge">${escapeHtml(chs('kind_' + l.kind))}</span>`}${l.optional || st.bypassed ? chBadge('optional', 'optionalBoss') : ''}</p>`;
  const time = l.kind === 'time' ? chs('questionsTime', n, chClock(CH_ECON.timeAttackSeconds * 1000)) : chs('about', n);
  if (l.kind === 'cut') h += `<p class="ch-note" data-no-i18n>${escapeHtml(chs('cutCovers', l.covers.map((x) => chName(chLesson(x))).join(', ')))}</p>`;
  if (st.state === 'locked') return h + chChips([chs('diff' + l.difficulty), time]) + chNeedList(l.orCut && chLessonStatus(l.orCut).state === 'available' ? [...st.needs, chs('orCut', chName(chLesson(l.orCut)))] : st.needs);
  const f = p.complete ? CH_ECON.coins.replayFactor : 1;
  const bonus = !p.complete && p.sessions + 1 >= p.need; // paid with the last session of a lesson
  const coins = Math.round((l.kind === 'time' ? CH_ECON.coins.timeAttack : CH_ECON.coins.session) * f) + (bonus ? CH_ECON.coins.lessonBonus : 0);
  const xp = n * (p.complete ? CH_ECON.xp.repeat : CH_ECON.xp.firstCorrect) + (bonus ? CH_ECON.xp.lessonBonus : 0);
  h += chChips([chs('diff' + l.difficulty), p.need > 1 && !p.complete && chs('sessionLabel', p.sessions + 1, p.need), time, l.kind === 'words' ? chs('upToCoins', coins + (p.complete ? 0 : n)) : chs('upTo', xp, coins + (p.complete ? 0 : n))]);
  if (st.bypassed) h += `<p class="ch-note">${escapeHtml(chs('bypassedNote'))}</p>`;
  if (l.kind === 'cut') {
    const c = chCutState(id);
    h += `<p class="ch-note">${escapeHtml(c.passed ? chs('cutHard') : c.revision ? chs('cutFree') : c.price ? chs('cutPrice', c.price, chCoins()) : `${chs('cutHard')} ${chs('cutTries', c.left)}`)}${c.revision ? '' : ' ' + escapeHtml(chs('cutLeave'))}</p>`;
    if (c.price) return h + `<button type="button" class="primary-button ch-go" data-start-lesson="${id}"${chCoins() < c.price ? ' disabled' : ''}>\uD83E\uDE99 ${escapeHtml(chs('cutPay', c.price))}</button>`;
  }
  if (chIsMastery(l)) h += `<p class="ch-note">${escapeHtml(chs('masteryLabel', p.done, p.total))}</p>`;
  else if (chTeaches(l) && p.complete && p.done < p.total) h += `<p class="ch-note">${escapeHtml(chs('restLabel', p.done, p.total))}</p>`;
  else if (chTeaches(l) && !p.complete && p.done) h += `<p class="ch-note">${escapeHtml(chs('progressLabel', p.done, p.total))}</p>`;
  return h + `<button type="button" class="primary-button ch-go" data-start-lesson="${id}">${escapeHtml(chs(p.complete ? 'replay' : 'start'))}</button>`;
}
const chItemName = (id) => (settings.lang === 'es' ? CH_ECON.items[id].es : CH_ECON.items[id].en);
const chChestLoot = (c) => [chs('nCoins', c.coins), c.item && `${CH_ECON.items[c.item].icon} ${chItemName(c.item)}`].filter(Boolean).join(' + ');
function chChestPanel(id, got) {
  const c = chChest(id);
  const h = `<h3>\uD83D\uDC8E ${escapeHtml(chs('chest'))}</h3><p class="ch-panel-tags">${c.opened ? chBadge('complete', 'chestEmpty') : c.open ? chBadge('available', 'stAvailable') : chBadge('locked', 'stLocked')}${chBadge('optional', 'optionalBoss')}</p>`;
  if (got) return h + `<p class="ch-panel-obj" role="status" data-no-i18n>${escapeHtml(chs('chestGot', chChestLoot(c)))}</p><button type="button" class="primary-button ch-go" data-sheet-close>${escapeHtml(chs('gotIt'))}</button>`;
  if (c.opened) return h;
  const why = `<p class="ch-panel-obj">${escapeHtml(chs('chestWhy'))}</p>`;
  return h + why + (c.open ? `<button type="button" class="primary-button ch-go" data-open-chest="${id}">${escapeHtml(chs('chestOpen'))}</button>` : chNeedList([chs('needGroup', chName(chLesson(c.after)))]));
}
function chKeyPanel(k) {
  const got = chKeyEarned(k), key = CH_PROG.keys[k];
  const opens = CH_PROG.order.filter((t) => CH_PROG.tenses[t].keys.includes(k)).map((t) => chName(CH_PROG.tenses[t]));
  return `<h3 data-no-i18n>\uD83D\uDD11 ${escapeHtml(chName(key))}</h3><p class="ch-panel-tags">${got ? chBadge('complete', 'keyEarned') : chBadge('locked', 'stLocked')}</p>${got ? '' : chNeedList([chName(key.how)])}<p class="ch-note" data-no-i18n>${escapeHtml(chs('keyOpens', opens.join(', ')))}</p>`;
}
// The gateway into a region: what waits there, and what opens it.
function chPortalPanel(id) {
  const R = chRegion(id), T = R.theme;
  const head = `<h3 data-no-i18n>${T.emoji} ${escapeHtml(chName(T))}</h3>`;
  if (!R.w) return head + `<p class="ch-panel-tags">${chBadge('locked', 'plannedLand')}</p><p class="ch-panel-obj">${escapeHtml(chs('plannedWhy'))}</p>`;
  const x = chWorldInfo(R.w), open = chGatewayOpen(R, chWorld.state);
  let h = head + `<p class="ch-panel-tags">${x.complete ? chBadge('mastered', 'worldCompleteShort') : open ? chBadge('available', 'gateOpen') : chBadge('locked', 'stLocked')}</p>`;
  h += `<p class="ch-panel-obj" data-no-i18n>${escapeHtml(chWorldTopics(R.w))}</p>`;
  if (!open) return h + chNeedList([{ type: 'world', world: chWorlds()[R.w.n - 2] }]);
  return h + `<p class="ch-note">${escapeHtml(chs('worldProgress', x.requiredDone, x.required, x.optionalDone, x.optional) + (x.bypassed ? chs('skippedToo', x.bypassed) : ''))}</p><button type="button" class="primary-button ch-go" data-travel="${id}">${escapeHtml(chs('travelOn'))}</button>`;
}
// Every region discovered so far; choosing one moves the camera there.
function chJourneyPanel() {
  const S = chWorld.state;
  const rows = chAtlas().regions.slice(0, S.shown + 1).map((R) => {
    const x = R.w && S.info[R.id];
    const note = !R.w ? chs('plannedLand') : x.complete ? '\u2605' : chGatewayOpen(R, S) || !R.i ? `${x.requiredDone} / ${x.required}` : '\uD83D\uDD12';
    return `<li><button type="button" class="secondary-button" data-travel="${R.id}"><span data-no-i18n>${R.theme.emoji} ${escapeHtml(chName(R.theme))}</span> <em data-no-i18n>${escapeHtml(note)}</em></button></li>`;
  });
  return `<h3>${escapeHtml(chs('journey'))}</h3><ul class="ch-enc">${rows.join('')}</ul>`;
}
function chTravel(id) {
  const R = chRegion(id), S = chWorld.state;
  chClosePanel(true);
  const here = R.stops.find((s) => s.id === chWorld.currentId) || R.stops.find((s) => s.type === 'lesson' && S.st[s.id].state === 'available') || R.stops[0];
  chGoTo(here);
}
// "Verb groups 5 to 8. Preterite. Possessives, The house, Size..."
function chWorldTopics(w) {
  const ls = w.route.map(chLesson);
  const ts = [...new Set(ls.filter((l) => l.kind !== 'verbs' && l.kind !== 'compare' && l.tenses.length === 1).map((l) => l.tenses[0]))].filter((t) => t !== 'presente' || w.n === 1);
  return `${chs('worldGroups', w.from, w.to)} ${ts.map((t) => chName(CH_PROG.tenses[t])).join(', ')}. ${ls.filter((l) => l.kind === 'words').map(chName).join(', ')}.`;
}
function chBossPanel(b) {
  const cfg = CH_ECON.boss[b.kind], opt = b.kind !== 'final';
  const f = b.defeated ? CH_ECON.coins.replayFactor : 1;
  let h = `<h3 data-no-i18n>${chBossIcon(b)} ${escapeHtml(chBossTitle(b))}</h3><p class="ch-panel-obj">${escapeHtml(chs({ mini: 'miniBossWhy', final: 'worldBossWhy', regional: 'regionalWhy', roaming: 'roamingWhy' }[b.kind]))}</p>`;
  h += `<p class="ch-panel-tags">${b.defeated ? chBadge('complete', 'bossDefeated') : b.appears ? chBadge('available', 'bossWaiting') : chBadge('locked', 'stLocked')}<span class="ch-badge">${escapeHtml(chs(opt ? 'optionalBoss' : 'neededForWorld'))}</span></p>`;
  h += chChips([chs('questionsTime', cfg.questions, chClock(cfg.seconds * 1000)), chs('upTo', Math.round(cfg.xp * f), Math.round(cfg.coins * f))]);
  if (b.kind === 'regional') h += `<p class="ch-note" data-no-i18n>${escapeHtml(chs('worldGroups', b.groups[0], b.groups[b.groups.length - 1]))}</p>`;
  if (b.kind === 'roaming') h += `<p class="ch-note" data-no-i18n>${escapeHtml(b.tenses.map((t) => chName(CH_PROG.tenses[t])).join(', '))}</p>`;
  if (!b.appears) return h + chNeedList([b.kind === 'mini' ? chs('needGroup', chName(chLesson(b.after))) : chs('worldBossNeeds')]);
  return h + `<button type="button" class="primary-button ch-go" data-start-boss="${b.id}">${escapeHtml(chs(b.defeated ? 'replay' : 'start'))}</button>`;
}
function chBoardPanel() {
  const list = chBossesAvailable().sort((a, b) => a.defeated - b.defeated);
  const head = `<h3>\uD83D\uDCDC ${escapeHtml(chs('encounters'))}</h3>`;
  if (!list.length) return head + `<p>${escapeHtml(chs('noEncounters'))}</p>`;
  return head + `<ul class="ch-enc">${list.map((b) => `<li><button type="button" class="secondary-button" data-open-boss="${b.id}"><span data-no-i18n>${chBossIcon(b)} ${escapeHtml(chBossTitle(b))}</span> <em>${escapeHtml(chs(b.defeated ? 'bossDefeated' : 'bossWaiting'))}</em></button></li>`).join('')}</ul>`;
}
chMapEls.sheet.addEventListener('click', (e) => {
  const hit = (sel) => e.target.closest(sel);
  let b;
  if (hit('[data-sheet-close]')) return chClosePanel();
  if (hit('[data-leave]')) {
    chClosePanel(true);
    return chLeaveAdventure();
  }
  if ((b = hit('[data-start-lesson]'))) {
    const meta = chOpenLesson(b.dataset.startLesson);
    if (meta) (chLeaveMap(), chStart(meta));
  } else if ((b = hit('[data-start-boss]'))) {
    const boss = chBossById(b.dataset.startBoss);
    if (boss && boss.appears) (chLeaveMap(), chStart(chOpenBoss(boss)));
  } else if ((b = hit('[data-open-boss]'))) chOpenPanel(chBossPanel(chBossById(b.dataset.openBoss)), chWorld.spots[b.dataset.openBoss] || null, chMapEls.world.querySelector(`[data-boss="${b.dataset.openBoss}"]`));
  else if ((b = hit('[data-open-chest]'))) {
    const c = chOpenChest(b.dataset.openChest);
    if (!c) return;
    Haptics.celebrate();
    Sounds.treasure();
    const view = Object.assign({}, chMapView), spot = chPanelSpot;
    renderChMap();
    Object.assign(chMapView, view);
    chApplyView();
    chOpenPanel(chChestPanel(c.id, true), spot);
  } else if ((b = hit('[data-travel]'))) chTravel(b.dataset.travel);
});
document.getElementById('ch-map-enc').addEventListener('click', () => chOpenPanel(chBoardPanel(), null));
chMapEls.title.addEventListener('click', () => chOpenPanel(chJourneyPanel(), null));

// ---- Shop and profile ----
let chShopMsg = '';
function renderChShop() {
  const title = chTitle();
  const keys = Object.keys(CH_PROG.keys).filter(chKeyEarned);
  const ranks = CH_PROG.order
    .map((t) => {
      const r = chRank(t);
      const cfg = CH_PROG.tenses[t];
      return `<li style="--h:${cfg.hue}"><span class="ch-rank-name" data-no-i18n>${cfg.emoji} ${escapeHtml(chName(cfg))}</span><span class="ch-rank-badge" data-no-i18n>${escapeHtml(chName(r.rank))}</span><span class="ch-rank-bar"><span style="width:${r.pct}%"></span></span><span class="ch-rank-xp" data-no-i18n>${r.xp} XP${r.next ? ' \u00b7 ' + escapeHtml(chs('xpTo', r.toNext, chName(r.next))) : ' \u00b7 ' + escapeHtml(chs('maxRank'))}</span></li>`;
    })
    .join('');
  const shop = CH_ITEM_ORDER.map((id) => {
    const it = CH_ECON.items[id];
    const name = settings.lang === 'es' ? it.es : it.en;
    return `<li class="ch-shop-item"><span class="ch-shop-icon" aria-hidden="true">${it.icon}</span><span class="ch-shop-text"><strong data-no-i18n>${escapeHtml(name)}</strong><small data-no-i18n>${escapeHtml(settings.lang === 'es' ? it.descEs : it.descEn)}</small><small data-no-i18n>${escapeHtml(chs('owned', chInv(id)))}</small></span><button type="button" class="secondary-button" data-buy="${id}"${chCoins() < it.price ? ' disabled' : ''}>\uD83E\uDE99 ${it.price} \u00b7 ${escapeHtml(chs('buy'))}</button></li>`;
  }).join('');
  document.getElementById('ch-shop-title').textContent = chs('shopTitle');
  document.getElementById('ch-shop-body').innerHTML =
    `<div class="ch-profile"><div class="ch-stat"><span class="ch-stat-value" data-no-i18n>${escapeHtml(chName(title))}</span><span class="ch-stat-label">${escapeHtml(chs('yourTitle'))}</span></div>` +
    `<div class="ch-stat"><span class="ch-stat-value" data-no-i18n>\uD83E\uDE99 ${chCoins()}</span><span class="ch-stat-label">${escapeHtml(chs('coinsLabel'))}</span></div>` +
    `<div class="ch-stat"><span class="ch-stat-value" data-no-i18n>\uD83D\uDD11 ${keys.length} / ${Object.keys(CH_PROG.keys).length}</span><span class="ch-stat-label">${escapeHtml(chs('keysLabel'))}</span></div></div>` +
    `<p class="ch-note">${escapeHtml(chs('itemsOptional'))}</p><p class="ch-shop-msg" role="status" data-no-i18n>${escapeHtml(chShopMsg)}</p>` +
    `<h3>${escapeHtml(chs('bag'))}</h3><ul class="ch-shop">${shop}</ul><h3>${escapeHtml(chs('tenseRanks'))}</h3><ul class="ch-ranks">${ranks}</ul>`;
}
function chShowShop() {
  chShopMsg = '';
  renderChShop();
  showSetupStep(el.stepChShop);
}
document.getElementById('ch-shop-body').addEventListener('click', (e) => {
  const b = e.target.closest('[data-buy]');
  if (!b || b.disabled) return;
  const it = CH_ECON.items[b.dataset.buy];
  const bought = chBuy(b.dataset.buy);
  (bought ? Haptics.confirm : Haptics.error)();
  chShopMsg = bought ? chs('bought', settings.lang === 'es' ? it.es : it.en) : chs('cantAfford');
  renderChShop();
});
document.getElementById('ch-map-shop').addEventListener('click', chShowShop);
document.getElementById('ch-map-back').addEventListener('click', () => onSetupBack());

chWarmUp();

function viewDepth() {
  if (!el.challengeScreen.hidden || !el.stepChShop.hidden) return 2;
  if (!el.stepChMap.hidden) return chMapEls.sheet.hidden ? 1 : 2;
  if (!el.completeScreen.hidden || !el.sessionScreen.hidden) return 3;
  if (!el.stepHome.hidden) return 0;
  if (!el.stepCategory.hidden || !el.stepLearn.hidden) return 1;
  if (!el.stepCustomise.hidden) return ap.root.hidden ? 3 : 4;
  return 2;
}
function syncHistory() {
  if (!navReady || histIgnore > 0) return;
  const target = viewDepth();
  while (histDepth < target) history.pushState({ d: ++histDepth }, '');
  if (histDepth > target) {
    const steps = histDepth - target;
    histDepth = target;
    histIgnore++;
    history.go(-steps);
  }
}
function appBack() {
  if (!el.challengeScreen.hidden) return chExit();
  if (!el.stepChMap.hidden && !chMapEls.sheet.hidden) return chClosePanel();
  if (!el.completeScreen.hidden || !el.sessionScreen.hidden) returnToLastMenu();
  else if (!el.stepCustomise.hidden && !ap.root.hidden) hidePreview();
  else if (el.stepHome.hidden) onSetupBack();
}
window.addEventListener('popstate', (event) => {
  if (histIgnore > 0) {
    histIgnore--;
    syncHistory();
    return;
  }
  histDepth = (event.state && event.state.d) || 0;
  if (viewDepth() > histDepth) appBack();
  syncHistory();
});
new MutationObserver(syncHistory).observe(ap.root, { attributes: true, attributeFilter: ['hidden'] });
if (window.history && history.replaceState) {
  const startDepth = (history.state && history.state.d) || 0;
  if (startDepth > 0) {
    // Reloaded deep in the history: step back to the first entry.
    histIgnore++;
    history.go(-startDepth);
  }
  history.replaceState({ d: 0 }, '');
  navReady = true;
}

// ---- App language (menus and buttons only; practice cards stay as they are) ----
// Spanish interface text is applied over the English page: every text
// node and aria-label / title / placeholder is looked up here and swapped,
// the English kept so switching back restores it exactly.
const UI_ES = {
  'Complete every group in the previous stage to unlock this one.': 'Completa todos los grupos de la etapa anterior para desbloquear esta.',
  'Past participle': 'Participio',
  'Gerund': 'Gerundio',
  'Group complete!': '\u00a1Grupo completado!',
  'Category complete!': '¡Categoría completada!',
  'Complete every category in the previous level to unlock this one.': 'Completa todas las categorías del nivel anterior para desbloquear este.',
  'Back to pathway': 'Volver al camino',
  'Translate to Spanish': 'Traduce al español',
  'Translate to English': 'Traduce al inglés',
  'Correct!': '¡Correcto!',
  'Great!': '¡Genial!',
  'Nice one!': '¡Bien hecho!',
  'Spot on!': '¡Exacto!',
  'Not quite': 'Casi',
  'Session complete!': '¡Sesión completada!',
  'Game over': 'Fin del juego',
  'You ran out of lives. Your earlier progress is safe.': 'Te quedaste sin vidas. Tu progreso anterior está a salvo.',
  'Best streak': 'Mejor racha',
  'Continue': 'Continuar',
  'Replay': 'Repetir',
  'Restart session': 'Reiniciar sesión',
  'Session progress': 'Progreso de la sesión',
  'Level pathways are on their way. Meanwhile, try a quick round.': 'Los caminos de niveles están en camino. Mientras tanto, prueba una ronda rápida.',
  '\u2190 Back': '\u2190 Atr\u00e1s',
  'Back to main menu': 'Volver al men\u00fa principal',
  'Add new verbs': 'A\u00f1adir verbos nuevos',
  'Add verb': 'A\u00f1adir verbo',
  'Adjectives': 'Adjetivos',
  'App language': 'Idioma de la app',
  'Appearance': 'Apariencia',
  'Haptic feedback': 'Respuesta h\u00e1ptica',
  'Sound': 'Sonido',
  'Sounds for answers and fanfares': 'Sonidos de respuestas y fanfarrias',
  'Reminders in lessons': 'Avisos en las lecciones',
  'Explanations after an answer, such as another gender or translation. Your progress is not affected.': 'Explicaciones tras una respuesta, como otro género u otra traducción. Tu progreso no cambia.',
  'Show hidden reminders again': 'Volver a mostrar los avisos ocultos',
  'All reminders are shown again.': 'Se vuelven a mostrar todos los avisos.',
  'They follow your media volume.': 'Siguen el volumen multimedia.',
  'Vibrate on words and results': 'Vibrar con palabras y resultados',
  'A light touch for words, stronger for answers and wins.': 'Suave con las palabras, m\u00e1s fuerte con las respuestas y los logros.',
  'This device or browser cannot vibrate.': 'Este dispositivo o navegador no puede vibrar.',
  'Both': 'Ambos',
  'Cancel': 'Cancelar',
  'Check the conjugations': 'Revisa las conjugaciones',
  'Clear': 'Borrar',
  'Clear score data': 'Borrar puntuaciones',
  'Customise': 'Personalizar',
  'Customise verbs': 'Personalizar verbos',
  'Dark': 'Oscuro',
  'Light': 'Claro',
  'System': 'Sistema',
  'Data': 'Datos',
  'Deselect all': 'Deseleccionar todo',
  'English': 'Ingl\u00e9s',
  'Spanish': 'Espa\u00f1ol',
  'Mixture': 'Mixto',
  'Everything': 'Todo',
  'Flashcard': 'Tarjeta',
  'Grammar': 'Gram\u00e1tica',
  'Great work - you were confident with every word.': 'Buen trabajo: dominaste todas las palabras.',
  "Let's go": 'Vamos',
  'Meaning': 'Significado',
  'Nouns': 'Sustantivos',
  'Only verbs I added': 'Solo los verbos que a\u00f1ad\u00ed',
  'Options': 'Opciones',
  'Pronoun for the conjugation rows': 'Pronombre para las filas de conjugaci\u00f3n',
  'Restart same deck': 'Repetir el mismo mazo',
  'Select all': 'Seleccionar todo',
  'Session complete!': '\u00a1Sesi\u00f3n completada!',
  'Start another session': 'Empezar otra sesi\u00f3n',
  'Tap the card to flip \u00b7 swipe left to practise more, right if you know it':
    'Toca la tarjeta para girarla \u00b7 desliza a la izquierda para practicar m\u00e1s, a la derecha si te la sabes',
  'Theme': 'Tema',
  'Verbs': 'Verbos',
  'Verbs to add': 'Verbos para a\u00f1adir',
  'Flashcards': 'Tarjetas',
  'Adventure': 'Aventura',
  'Developer Mode': 'Modo desarrollador',
  'See and test the whole adventure. Adventure progress is not saved while it is on.': 'Mira y prueba toda la aventura. El progreso de la aventura no se guarda mientras está activado.',
  'Learn': 'Aprender',
  'Choose a mode': 'Elige un modo',
  'Coming soon': 'Pr\u00f3ximamente',
  'Practise remembering Spanish words using traditional flip cards.': 'Practica recordando palabras en espa\u00f1ol con tarjetas tradicionales.',
  'Test your knowledge, complete levels and unlock new vocabulary.': 'Pon a prueba lo que sabes, completa niveles y desbloquea vocabulario nuevo.',
  'A guided way to understand and learn Spanish.': 'Una forma guiada de entender y aprender espa\u00f1ol.',
  'Level pathways and multiple-choice questions are on their way.': 'Los itinerarios de niveles y las preguntas de opci\u00f3n m\u00faltiple llegar\u00e1n pronto.',
  'Guided lessons are on their way.': 'Las lecciones guiadas llegar\u00e1n pronto.',
  'What do you want to practice?': '\u00bfQu\u00e9 quieres practicar?',
  'Which categories?': '\u00bfQu\u00e9 categor\u00edas?',
  'Which face up?': '\u00bfQu\u00e9 cara hacia arriba?',
  'Which tense do you want to practice?': '\u00bfQu\u00e9 tiempo quieres practicar?',
  'Which verbs?': '\u00bfQu\u00e9 verbos?',
  'Which words?': '\u00bfQu\u00e9 palabras?',
  'Words to practise': 'Palabras para practicar',
  'e.g. to break': 'p. ej. to break',
  'Every verb here was correct last time': 'Todos los verbos de aqu\u00ed salieron bien la \u00faltima vez',
  'Every word here was correct last time': 'Todas las palabras de aqu\u00ed salieron bien la \u00faltima vez',
  'No verbs marked as confident yet': 'A\u00fan no hay verbos marcados como seguros',
  'No words marked as confident yet': 'A\u00fan no hay palabras marcadas como seguras',
  'Tap again to erase all scores': 'Toca otra vez para borrar todas las puntuaciones',
  'Score data cleared. Every word is back to not yet practised.':
    'Puntuaciones borradas. Todas las palabras vuelven a estar sin practicar.',
  'You haven\u2019t added any verbs yet.': 'A\u00fan no has a\u00f1adido ning\u00fan verbo.',
  'Searching\u2026': 'Buscando\u2026',
  'Couldn\u2019t reach the search services. Type a verb in full to use it.':
    'No se pudo acceder a los servicios de b\u00fasqueda. Escribe el verbo completo para usarlo.',
  'No matching verbs': 'No hay verbos que coincidan',
  'That verb can\u2019t be shown right now.': 'Ese verbo no se puede mostrar ahora.',
  'That verb can\u2019t be built automatically.': 'Ese verbo no se puede crear autom\u00e1ticamente.',
  'use this verb': 'usar este verbo',
  'already added': 'ya a\u00f1adido',
  'saved earlier': 'guardado antes',
  'treated as regular': 'tratado como regular',
  'pattern-based': 'seg\u00fan el patr\u00f3n',
  'known irregular': 'irregular conocido',
  'Looking up the meaning\u2026': 'Buscando el significado\u2026',
  'Present': 'Presente',
  'Gerund / participle': 'Gerundio / participio',
  'English, A to Z': 'Ingl\u00e9s, de la A a la Z',
  'English, Z to A': 'Ingl\u00e9s, de la Z a la A',
  'Spanish, A to Z': 'Espa\u00f1ol, de la A a la Z',
  'Spanish, Z to A': 'Espa\u00f1ol, de la Z a la A',
  'No irregularity known for this verb - treated as regular. Please check the forms.':
    'No se conoce ninguna irregularidad en este verbo: se trata como regular. Revisa las formas.',
  'Reflexive verb: pronouns added.': 'Verbo reflexivo: se a\u00f1adieron los pronombres.',
  'Derived from decir: the future and imperative can differ - please check.':
    'Derivado de decir: el futuro y el imperativo pueden diferir; rev\u00edsalo.',
  // themes
  'Classic': 'Cl\u00e1sico', 'Paper': 'Papel', 'Calm': 'Calma', 'Mint': 'Menta',
  'High contrast': 'Alto contraste', 'Lavender': 'Lavanda', 'Apricot': 'Albaricoque',
  'Newsprint': 'Papel prensa', 'Rose': 'Rosa', 'Colour-blind safe': 'Apto para daltonismo',
  'Pop art': 'Pop art', 'Pirate': 'Pirata', 'Space age': 'Era espacial', 'Steampunk': 'Steampunk',
  'The original soft pastel look.': 'El aspecto pastel suave original.',
  'Warm cream with low blue light. Less glare for long sessions.': 'Crema c\u00e1lida con poca luz azul. Menos deslumbramiento en sesiones largas.',
  'Cool, muted blue-grey. Low stimulation to help you focus.': 'Gris azulado fresco y apagado. Poco est\u00edmulo para concentrarte.',
  'A pale green wash. Restful and easy on the eyes.': 'Un tono verde p\u00e1lido. Relajante y suave para la vista.',
  'Maximum text contrast for the clearest reading.': 'M\u00e1ximo contraste del texto para leer con claridad.',
  'A pale violet wash. Calm with a touch of colour.': 'Un tono violeta p\u00e1lido. Tranquilo, con un toque de color.',
  'A pale orange wash. Warm and gentle.': 'Un tono naranja p\u00e1lido. C\u00e1lido y suave.',
  'Greyscale with a serif face, like a newspaper. No colour to distract.': 'Escala de grises con letra serif, como un peri\u00f3dico. Sin color que distraiga.',
  'A pale pink-red wash. Warm and friendly.': 'Un tono rosa rojizo p\u00e1lido. C\u00e1lido y amable.',
  'Blue and orange score colours instead of red and green.': 'Colores azul y naranja para las puntuaciones en lugar de rojo y verde.',
  'Comic-book halftone, bold outlines.': 'Tramas de c\u00f3mic y contornos gruesos.',
  'Parchment, wood and gold.': 'Pergamino, madera y oro.',
  'Retro sci-fi poster stripes.': 'Rayas de p\u00f3ster retro de ciencia ficci\u00f3n.',
  'Brass gears on navy panels.': 'Engranajes de lat\u00f3n sobre paneles azul marino.',
  // category titles
  'Family': 'Familia', 'People': 'Personas', 'Greetings': 'Saludos', 'Work': 'Trabajo', 'Colours': 'Colores',
  'Shapes': 'Formas', 'Animals': 'Animales', 'Nature': 'Naturaleza', 'Farming': 'Granja', 'Food': 'Comida',
  'Kitchen': 'Cocina', 'Fashion': 'Moda', 'Body': 'Cuerpo', 'Home': 'Hogar', 'Transit': 'Transporte',
  'Places': 'Lugares', 'Money': 'Dinero', 'Tech': 'Tecnolog\u00eda', 'Arts': 'Artes', 'Games': 'Juegos',
  'Sports': 'Deportes', 'Travel': 'Viajes', 'Geography': 'Geograf\u00eda', 'Time': 'Tiempo', 'Days': 'D\u00edas',
  'Months': 'Meses', 'Numbers': 'N\u00fameros', 'Tens': 'Decenas', 'Hundreds': 'Centenas', 'Ideas': 'Ideas',
  'Education': 'Educaci\u00f3n', 'Health': 'Salud', 'Tools': 'Herramientas', 'Military': 'Militar', 'Faith': 'Fe',
  'Objects': 'Objetos', 'Society': 'Sociedad', 'Other': 'Otros',
  'Basic': 'B\u00e1sicos', 'Age': 'Edad', 'Size': 'Tama\u00f1o', 'Looks': 'Aspecto', 'Mood': '\u00c1nimo',
  'Traits': 'Car\u00e1cter', 'Qualities': 'Cualidades', 'Compare': 'Comparar', 'Order': 'Orden', 'Amount': 'Cantidad',
  'Hot & Cold': 'Fr\u00edo y calor', 'Taste': 'Sabor', 'Shape': 'Forma', 'Position': 'Posici\u00f3n', 'State': 'Estado',
  'Latin America': 'Am\u00e9rica Latina', 'World': 'Mundo',
  'Subject Pronouns': 'Pronombres sujeto', 'Reflexive Pronouns': 'Pronombres reflexivos',
  'Object Pronouns': 'Pronombres objeto', 'Prepositions': 'Preposiciones', 'Possessives': 'Posesivos',
  'This & That': 'Este y ese', 'Question Words': 'Preguntas', 'Connectors': 'Conectores',
  'Time Adverbs': 'Adverbios de tiempo', 'Place & Manner': 'Lugar y modo', 'Quantities': 'Cantidades',
  'Articles': 'Art\u00edculos',
};
const UI_ES_PATTERNS = [
  [/^Star earned: (\d+) \/ (\d+)$/, (m) => `Estrella conseguida: ${m[1]} / ${m[2]}`],
  [/^Stage (\d+)$/, (m) => `Etapa ${m[1]}`],
  [/^Stage (\d+) unlocked!$/, (m) => `\u00a1Etapa ${m[1]} desbloqueada!`],
  [/^Level (\d+)$/, (m) => `Nivel ${m[1]}`],
  [/^Level (\d+) unlocked!$/, (m) => `\u00a1Nivel ${m[1]} desbloqueado!`],
  [/^Category progress: (\d+) \/ (\d+) questions answered correctly\.$/, (m) => `Progreso de la categor\u00eda: ${m[1]} / ${m[2]} preguntas correctas.`],
  [/^Confident \((\d+)\)$/, (m) => `Seguras (${m[1]})`],
  [/^Improve \((\d+)\)$/, (m) => `Mejorar (${m[1]})`],
  [/^Card (\d+) of (\d+)$/, (m) => `Tarjeta ${m[1]} de ${m[2]}`],
  [/^(\d+) added by you$/, (m) => `${m[1]} a\u00f1adidos por ti`],
  [/^(\d+) verbs$/, (m) => `${m[1]} verbos`],
  [/^(\d+) cards? practised$/, (m) => `${m[1]} ${m[1] === '1' ? 'tarjeta practicada' : 'tarjetas practicadas'}`],
  [/^(\d+)% confident, (\d+)% need more practice$/, (m) => `${m[1]}% seguras, ${m[2]}% necesitan m\u00e1s pr\u00e1ctica`],
  [/^(\d+)% confident \((\d+)\)$/, (m) => `${m[1]}% seguras (${m[2]})`],
  [/^(\d+)% need practice \((\d+)\)$/, (m) => `${m[1]}% necesitan pr\u00e1ctica (${m[2]})`],
  [/^(\d+) of (\d+) correct on the last run$/, (m) => `${m[1]} de ${m[2]} correctas la \u00faltima vez`],
  [/^(.+): (\d+) of (\d+) correct on the last run$/, (m) => `${UI_ES[m[1]] || m[1]}: ${m[2]} de ${m[3]} correctas la \u00faltima vez`],
  [/^Remove (.+)$/, (m) => `Quitar ${m[1]}`],
  [/^Confirm: remove (.+)$/, (m) => `Confirmar: quitar ${m[1]}`],
  [
    /^Flashcard (\d+) of (\d+)\. Showing the (Spanish|English) side\. Press space or click to flip, an arrow key or a swipe to continue\.$/,
    (m) => `Tarjeta ${m[1]} de ${m[2]}. Mostrando la cara en ${m[3] === 'Spanish' ? 'espa\u00f1ol' : 'ingl\u00e9s'}. Pulsa espacio o haz clic para girar; usa una flecha o desliza para continuar.`,
  ],
];
// Practice content is never translated.
const UI_SKIP = '[data-no-i18n], .card-face, .verb-table, #practice-body, .cv-list li:not(.cv-empty), .ac-option .en, .ac-option .es, script, style, textarea';
const UI_ATTRS = ['aria-label', 'title', 'placeholder'];
function uiTranslate(text) {
  const parts = /^(\s*)([\s\S]*?)(\s*)$/.exec(text);
  const core = parts[2].replace(/\s+/g, ' ');
  if (!core) return null;
  let out = Object.prototype.hasOwnProperty.call(UI_ES, core) ? UI_ES[core] : null;
  if (out === null) {
    for (const [re, fn] of UI_ES_PATTERNS) {
      const m = re.exec(core);
      if (m) {
        out = fn(m);
        break;
      }
    }
  }
  return out === null ? null : parts[1] + out + parts[3];
}
function uiText(node) {
  if (node.__es !== undefined && node.data === node.__es) {
    if (settings.lang !== 'es') {
      node.data = node.__en;
      node.__es = undefined;
    }
    return;
  }
  if (settings.lang !== 'es') return;
  const parent = node.parentElement;
  if (!parent || parent.closest(UI_SKIP)) return;
  const out = uiTranslate(node.data);
  if (out !== null && out !== node.data) {
    node.__en = node.data;
    node.__es = out;
    node.data = out;
  }
}
function uiAttr(elem, name) {
  const store = elem.__i18n || (elem.__i18n = {});
  const cur = elem.getAttribute(name);
  if (cur === null) return;
  const rec = store[name];
  if (rec && cur === rec.es) {
    if (settings.lang !== 'es') {
      elem.setAttribute(name, rec.en);
      delete store[name];
    }
    return;
  }
  if (settings.lang !== 'es' || elem.closest(UI_SKIP)) return;
  const out = uiTranslate(cur);
  if (out !== null && out !== cur) {
    store[name] = { en: cur, es: out };
    elem.setAttribute(name, out);
  }
}
function uiWalk(root) {
  if (root.nodeType === 3) return uiText(root);
  if (root.nodeType !== 1) return;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  nodes.forEach(uiText);
  const els = root.querySelectorAll('[aria-label], [title], [placeholder]');
  [root, ...els].forEach((e) => UI_ATTRS.forEach((a) => e.hasAttribute && e.hasAttribute(a) && uiAttr(e, a)));
  // Elements whose translated attribute must be restored even when it has just been removed.
}
function applyUiLanguage() {
  document.documentElement.setAttribute('data-ui-lang', settings.lang);
  uiWalk(document.body);
  document.title = settings.lang === 'es' ? 'Tarjetas de espa\u00f1ol' : 'Spanish Flashcards';
  setRadio(document.getElementById('opt-lang'), settings.lang);
  if (typeof fitMenuText === 'function') fitMenuText();
}
document.querySelectorAll('#vm-tense [role="radio"]').forEach((radio) => {
  if (!radio.dataset.label) radio.dataset.label = radio.textContent.trim();
});
new MutationObserver((records) => {
  records.forEach((r) => {
    if (r.type === 'childList') r.addedNodes.forEach(uiWalk);
    else if (r.type === 'characterData') uiText(r.target);
    else if (r.type === 'attributes') uiAttr(r.target, r.attributeName);
  });
}).observe(document.body, {
  childList: true,
  subtree: true,
  characterData: true,
  attributes: true,
  attributeFilter: UI_ATTRS,
});
wireRadioGroup(document.getElementById('opt-lang'), (value) => {
  settings.lang = value;
  saveSettings();
  applyUiLanguage();
});
document.getElementById('dev-switch').addEventListener('click', () => chSetDev(!chDev()));
try {
  if (localStorage.getItem(CH_DEV_KEY) === '1') chSetDev(true);
} catch (e) {}
applyUiLanguage();
