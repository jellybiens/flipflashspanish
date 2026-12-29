// The order in which words and verbs are taught, most useful first.

// ---- Word categories, most useful first (everyday Spain Spanish) ----
export const CH_ORDER = {
  nouns: ['greetings', 'family', 'people', 'numbers', 'food', 'body', 'days', 'months', 'home', 'fashion', 'places', 'objects', 'work', 'farming', 'nature', 'travel', 'ideas', 'colours', 'animals', 'time', 'tens', 'kitchen', 'health', 'school', 'money', 'transit', 'tech', 'shapes', 'sports', 'arts', 'games', 'world', 'tools', 'society', 'hundreds', 'faith', 'army', 'other'],
  adjectives: ['basic', 'colours', 'size', 'age', 'looks', 'mood', 'traits', 'things', 'amount', 'compare', 'order', 'temperature', 'taste', 'state', 'place', 'value', 'health', 'shape', 'origin', 'latin'],
  grammar: ['articles', 'subject', 'first', 'questions', 'demonstratives', 'possessives', 'prepositions', 'connectors', 'timeadverbs', 'object', 'reflexive', 'quantities', 'placemanner'],
};
// The one place that decides which verbs a group holds, in every tense: five a line, ten to a row.
// The first four groups are what one can say most with at once: being, having, wanting, and what people can be seen doing.
// After them five verbs belong together: they are what one meeting of the course is about (family, meals, the way, weather …).
// Thirty groups, a hundred and fifty verbs; the ones behind them are not in the adventure.
// How the order was made: docs/verb-order.md.
export const CH_VERB_RANK = [
  'ser', 'estar', 'tener', 'ir', 'haber', 'hacer', 'poder', 'querer', 'comer', 'beber',
  'correr', 'leer', 'escribir', 'hablar', 'vivir', 'caminar', 'mirar', 'escuchar', 'dormir', 'comprar',
  'ver', 'saber', 'decir', 'dar', 'llamar', 'venir', 'salir', 'poner', 'traer', 'llevar',
  'jugar', 'pensar', 'entender', 'preferir', 'encontrar', 'trabajar', 'estudiar', 'descansar', 'cocinar', 'limpiar',
  'terminar', 'acabar', 'quedar', 'desayunar', 'preparar', 'abrir', 'cerrar', 'lavar', 'levantar', 'despertar',
  'gustar', 'pagar', 'vender', 'gastar', 'costar', 'empezar', 'volver', 'pedir', 'deber', 'sentir',
  'usar', 'devolver', 'secar', 'servir', 'conseguir', 'llegar', 'entrar', 'cruzar', 'seguir', 'conducir',
  'buscar', 'preguntar', 'contestar', 'esperar', 'ayudar', 'viajar', 'tomar', 'pasar', 'subir', 'bajar',
  'llover', 'nevar', 'cambiar', 'parar', 'mostrar', 'nadar', 'volar', 'pescar', 'saltar', 'nacer',
  'recordar', 'olvidar', 'conocer', 'perder', 'romper', 'ganar', 'celebrar', 'regalar', 'elegir', 'contar',
  'tocar', 'pintar', 'dibujar', 'bailar', 'cantar', 'doler', 'necesitar', 'mejorar', 'caer', 'morir',
  'arreglar', 'funcionar', 'encender', 'apagar', 'oír', 'guardar', 'cortar', 'meter', 'sacar', 'recoger',
  'decidir', 'intentar', 'ofrecer', 'sugerir', 'explicar', 'vestirse', 'peinarse', 'ducharse', 'bañarse', 'sentarse',
  'casarse', 'preocuparse', 'despedirse', 'parecer', 'compartir', 'descubrir', 'construir', 'destruir', 'aprender', 'enseñar',
  'suceder', 'permitir', 'evitar', 'recibir', 'creer', 'salvar', 'robar', 'escapar', 'crecer', 'visitar',
  // for Flashcards only
  'dejar', 'significar', 'andar', 'cenar', 'enviar', 'mantener', 'probar', 'mover', 'responder', 'repetir',
  'quitar', 'desear', 'tirar', 'amar', 'matar', 'continuar', 'practicar', 'considerar', 'disfrutar', 'aparecer',
  'oler', 'obtener', 'permanecer', 'convertirse', 'girar', 'incluir', 'alcanzar', 'besar', 'informar', 'requerir',
  'sostener', 'establecer', 'almorzar', 'añadir', 'conversar', 'abrazar', 'liderar', 'escalar', 'proveer', 'excluir',
  'cepillar',
];
// Built-in verbs that came later; saved word lists are given them once (services/words.js).
export const NEW_VERBS = [
  'deber', 'lavar', 'acabar', 'cruzar', 'contestar', 'llover', 'nevar', 'celebrar', 'regalar', 'elegir',
  'contar', 'pintar', 'dibujar', 'volar', 'pescar', 'saltar', 'doler', 'mejorar', 'arreglar', 'funcionar',
  'encender', 'apagar', 'guardar', 'meter', 'recoger', 'devolver', 'secar', 'vestirse', 'peinarse', 'ducharse',
  'bañarse', 'sentarse', 'casarse', 'preocuparse', 'despedirse', 'descubrir', 'destruir', 'evitar', 'salvar', 'robar',
  'escapar',
];
