// The order in which words and verbs are taught, most useful first.

// ---- Word categories, most useful first (everyday Spain Spanish) ----
export const CH_ORDER = {
  nouns: ['greetings', 'family', 'people', 'numbers', 'food', 'body', 'days', 'months', 'home', 'fashion', 'places', 'objects', 'work', 'farming', 'nature', 'travel', 'ideas', 'colours', 'animals', 'time', 'tens', 'kitchen', 'health', 'school', 'money', 'transit', 'tech', 'shapes', 'sports', 'arts', 'games', 'world', 'tools', 'society', 'hundreds', 'faith', 'army', 'other'],
  adjectives: ['basic', 'size', 'age', 'looks', 'mood', 'traits', 'things', 'amount', 'compare', 'order', 'temperature', 'taste', 'state', 'place', 'value', 'health', 'shape', 'origin', 'latin'],
  grammar: ['articles', 'subject', 'questions', 'demonstratives', 'possessives', 'prepositions', 'connectors', 'timeadverbs', 'object', 'reflexive', 'quantities', 'placemanner'],
};
// The one place that decides which verbs a group holds, in every tense: five a line, ten to a row.
// By how often each verb is said (film and television subtitles), with everyday beginner verbs moved up.
// How the order was made: docs/verb-order.md.
export const CH_VERB_RANK = [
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
export const CH_VERB_RANK_V5 = ['ser', 'estar', 'haber', 'tener', 'hacer', 'poder', 'decir', 'ir', 'ver', 'dar', 'saber', 'querer', 'llegar', 'pasar', 'poner', 'parecer', 'creer', 'hablar', 'llevar', 'dejar', 'seguir', 'encontrar', 'llamar', 'venir', 'pensar', 'salir', 'volver', 'tomar', 'conocer', 'vivir', 'sentir', 'mirar', 'empezar', 'esperar', 'buscar', 'entrar', 'trabajar', 'escribir', 'perder', 'entender', 'pedir', 'recibir', 'recordar', 'terminar', 'permitir', 'aparecer', 'conseguir', 'servir', 'sacar', 'necesitar', 'mantener', 'leer', 'caer', 'cambiar', 'abrir', 'considerar', 'oír', 'convertirse', 'ganar', 'traer', 'morir', 'explicar', 'preguntar', 'tocar', 'estudiar', 'alcanzar', 'nacer', 'correr', 'pagar', 'ayudar', 'gustar', 'jugar', 'escuchar', 'ofrecer', 'levantar', 'intentar', 'usar', 'decidir', 'repetir', 'olvidar', 'comer', 'mostrar', 'enseñar', 'aprender', 'cortar', 'beber', 'vivir', 'cerrar', 'continuar', 'preferir', 'significar', 'responder', 'viajar', 'comprar', 'visitar', 'caminar', 'bailar', 'cantar', 'practicar', 'preparar', 'limpiar', 'compartir', 'descansar', 'dormir', 'andar', 'cocinar', 'romper'];
