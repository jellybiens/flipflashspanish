// The language of menus and buttons. The page is written in English; this puts it in Spanish as it changes.
// Words that are being practised stay as they are (data-no-i18n).

import { settings } from '../../services/settings.js';
import { setRadio } from '../dom.js';
import { fitMenuText } from '../menu-fit.js';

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
  'Back': 'Atr\u00e1s',
  'Back to main menu': 'Volver al men\u00fa principal',
  'Add new verbs': 'A\u00f1adir verbos nuevos',
  'Add verb': 'A\u00f1adir verbo',
  'Adjectives': 'Adjetivos',
  'App language': 'Idioma de la app',
  'Appearance': 'Apariencia',
  'Haptic feedback': 'Respuesta h\u00e1ptica',
  'Sound': 'Sonido',
  'Sounds for answers and fanfares': 'Sonidos de respuestas y fanfarrias',
  'Which Spanish': 'Qué español',
  'Spain': 'España',
  'Words like “carro” and “jugo”. “Ustedes” for a group, no “vosotros”.': 'Palabras como «carro» y «jugo». «Ustedes» para un grupo, sin «vosotros».',
  'Words like “coche” and “zumo”, and “vosotros” for a group of friends.': 'Palabras como «coche» y «zumo», y «vosotros» para un grupo de amigos.',
  'Voice': 'Voz',
  'Say the Spanish in lessons': 'Decir el español en las lecciones',
  'Each Spanish word as you place it, and Spanish sentences when they appear.': 'Cada palabra al colocarla y las frases en español cuando aparecen.',
  'This device or browser cannot speak.': 'Este dispositivo o navegador no puede hablar.',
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
  'Start another session': 'Empezar otra sesi\u00f3n',
  'Tap the card to flip \u00b7 swipe left to practise more, right if you know it':
    'Toca la tarjeta para girarla \u00b7 desliza a la izquierda para practicar m\u00e1s, a la derecha si te la sabes',
  'Theme': 'Tema',
  'Verbs': 'Verbos',
  'Verbs to add': 'Verbos para a\u00f1adir',
  'Flashcards': 'Tarjetas',
  'Adventure': 'Aventura',
  'Developer Mode': 'Modo desarrollador',
  'Arcade lessons': 'Lecciones arcade',
  'Your knight': 'Tu caballero',
  'Man': 'Hombre',
  'Woman': 'Mujer',
  'On trial: play lessons as a small game. Not for bosses and Time Attacks.': 'De prueba: las lecciones como un pequeño juego. No en jefes ni contrarreloj.',
  'See and test the whole adventure. Adventure progress is not saved while it is on.': 'Mira y prueba toda la aventura. El progreso de la aventura no se guarda mientras está activado.',
  'Learn': 'Aprender',
  'Choose a mode': 'Elige un modo',
  'Coming soon': 'Pr\u00f3ximamente',
  'Practise remembering Spanish words using traditional flip cards.': 'Practica recordando palabras en espa\u00f1ol con tarjetas tradicionales.',
  'Test your knowledge, complete levels and unlock new vocabulary.': 'Pon a prueba lo que sabes, completa niveles y desbloquea vocabulario nuevo.',
  'Discover new Spanish step by step, with short guided lessons.': 'Descubre espa\u00f1ol nuevo paso a paso, con lecciones guiadas y cortas.',
  'Testing': 'Pruebas',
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
  // Learn: its menus and buttons. What a lesson says stays in English.
  'Lesson progress': 'Progreso de la lección',
  'Course progress': 'Progreso del curso',
  'Guided lessons': 'Lecciones guiadas',
  'New words and grammar, step by step.': 'Palabras y gramática nuevas, paso a paso.',
  'Build a sentence': 'Construye una frase',
  'Put words in order and see why it works.': 'Ordena las palabras y mira por qué funciona.',
  'Everyday conversations': 'Conversaciones cotidianas',
  'Practise what to say in real situations.': 'Practica qué decir en situaciones reales.',
  'Discover words': 'Descubre palabras',
  'Words by topic, with pictures.': 'Palabras por temas, con imágenes.',
  'See how a verb changes, a little at a time.': 'Mira cómo cambia un verbo, poco a poco.',
  'The whole course': 'Todo el curso',
  'Everything there is, and what comes next.': 'Todo lo que hay y lo que viene después.',
  'Each lesson teaches first and asks later.': 'Cada lección primero enseña y luego pregunta.',
  'Every answer comes with the reason why.': 'Cada respuesta viene con su porqué.',
  'First with English beside it, then without.': 'Primero con el inglés al lado, luego sin él.',
  'Open a word to hear it and see it in a sentence.': 'Abre una palabra para oírla y verla en una frase.',
  'A few forms at a time, then practice.': 'Unas pocas formas cada vez y luego práctica.',
  'Work through it from top to bottom, or pick what you need.': 'Síguelo de arriba abajo o elige lo que necesites.',
  'Tap a picture to open the word.': 'Toca una imagen para abrir la palabra.',
  'Started': 'Empezada',
  'Start': 'Empezar',
  'Start here': 'Empieza aquí',
  'Carry on with': 'Sigue con',
  'Up next': 'A continuación',
  'You have done everything that is here so far!': '¡Has hecho todo lo que hay por ahora!',
  'Previous': 'Anterior',
  'Next': 'Siguiente',
  'Next:': 'Siguiente:',
  'Finish': 'Terminar',
  'All words': 'Todas las palabras',
  'Quick practice': 'Práctica rápida',
  'Revise with flashcards': 'Repasar con tarjetas',
  'Back to Learn': 'Volver a Aprender',
  'Lesson complete!': '¡Lección completada!',
  'You can now revise these': 'Ya puedes repasar estas',
  'With a little help': 'Con un poco de ayuda',
  'On your own': 'Sin ayuda',
  'Short check': 'Comprobación corta',
  'New word': 'Palabra nueva',
  'Good to know': 'Conviene saber',
  'Show a hint': 'Mostrar una pista',
  'Show me': 'Mostrar',
  'Check': 'Comprobar',
  'Build this sentence in Spanish': 'Construye esta frase en español',
  'Your sentence': 'Tu frase',
  'Words': 'Palabras',
  'Answers': 'Respuestas',
  'Tap the speaker to hear a line.': 'Toca el altavoz para oír una línea.',
  'What do you say?': '¿Qué dices?',
  'Hello and goodbye': 'Hola y adiós',
  'At the café': 'En el café',
  'First sentences': 'Primeras frases',
  'Describing things': 'Describir cosas',
  'Ordering at a café': 'Pedir en un café',
  'Food and drink': 'Comida y bebida',
  'Family and people': 'Familia y personas',
  'Home and everyday life': 'Hogar y vida cotidiana',
  'Foundations': 'Bases',
  'Everyday life': 'Vida cotidiana',
  'Essential verbs': 'Verbos esenciales',
  'Building sentences': 'Construir frases',
  'Getting around': 'Moverse',
  'Talking about yourself': 'Hablar de ti',
  'Talking about the past': 'Hablar del pasado',
  'Talking about the future': 'Hablar del futuro',
  'Real conversations': 'Conversaciones reales',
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
  'First Words': 'Primeras palabras', 'Subject Pronouns': 'Pronombres sujeto', 'Reflexive Pronouns': 'Pronombres reflexivos',
  'Object Pronouns': 'Pronombres objeto', 'Prepositions': 'Preposiciones', 'Possessives': 'Posesivos',
  'This & That': 'Este y ese', 'Question Words': 'Preguntas', 'Connectors': 'Conectores',
  'Time Adverbs': 'Adverbios de tiempo', 'Place & Manner': 'Lugar y modo', 'Quantities': 'Cantidades',
  'Articles': 'Art\u00edculos',
};
/** @type {[RegExp, (m: any) => string][]} */
const UI_ES_PATTERNS = [
  [/^Star earned: (\d+) \/ (\d+)$/, (m) => `Estrella conseguida: ${m[1]} / ${m[2]}`],
  [/^Stage (\d+)$/, (m) => `Etapa ${m[1]}`],
  [/^Stage (\d+) unlocked!$/, (m) => `\u00a1Etapa ${m[1]} desbloqueada!`],
  [/^Level (\d+)$/, (m) => `Nivel ${m[1]}`],
  [/^Level (\d+) unlocked!$/, (m) => `\u00a1Nivel ${m[1]} desbloqueado!`],
  [/^Category progress: (\d+) \/ (\d+) questions answered correctly\.$/, (m) => `Progreso de la categor\u00eda: ${m[1]} / ${m[2]} preguntas correctas.`],
  [/^Confident \((\d+)\)$/, (m) => `Seguras (${m[1]})`],
  [/^Improve \((\d+)\)$/, (m) => `Mejorar (${m[1]})`],
  [/^From Learn \((\d+)\)$/, (m) => `De Aprender (${m[1]})`],
  [/^(\d+) of (\d+) done$/, (m) => `${m[1]} de ${m[2]} hechas`],
  [/^(\d+) of (\d+) opened$/, (m) => `${m[1]} de ${m[2]} abiertas`],
  [/^(\d+) of (\d+) right the first time$/, (m) => `${m[1]} de ${m[2]} bien a la primera`],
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
// Existing interface strings (translated by the page-wide dictionary) used in generated text.
export const tr = (s) => (settings.lang === 'es' && (UI_ES[s] || uiTranslate(s))) || s;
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
export function applyUiLanguage() {
  document.documentElement.setAttribute('data-ui-lang', settings.lang);
  uiWalk(document.body);
  document.title = settings.lang === 'es' ? 'Tarjetas de espa\u00f1ol' : 'Spanish Flashcards';
  setRadio(document.getElementById('opt-lang'), settings.lang);
  fitMenuText();
}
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
