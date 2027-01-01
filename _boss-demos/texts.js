// What the fights say besides the sentences, in the language of the app. Without a translation the English is shown.
const ES = {
  'The dragon': 'El dragón', 'The old mine': 'La vieja mina', 'The Kraken': 'El Kraken', 'Skull Island': 'Isla Calavera',
  'The ogre comes out himself!': '¡Sale el ogro en persona!', 'Something stirs in the dark…': 'Algo se mueve en la oscuridad…',
  'Their king comes for you!': '¡Su rey viene a por ti!', 'The gate begins to glow…': 'La puerta empieza a brillar…',
  'The sea goes quiet…': 'El mar se queda en calma…', 'He has seen you!': '¡Te ha visto!', 'He goes for his pistol!': '¡Va a por su pistola!',
  'Too slow!': '¡Muy lento!', 'Miss!': '¡Fallo!', 'Too early!': '¡Muy pronto!', 'Shield up!': '¡Escudo!', 'Take cover!': '¡Cúbrete!', 'Dodge!': '¡Esquiva!',
  'Parry!': '¡Para!', 'Riposte!': '¡Contraataca!', 'Slash!': '¡Corta!', 'Again!': '¡Otra vez!', 'Quick!': '¡Rápido!', 'Disarmed!': '¡Desarmado!',
  'Now the rest!': '¡Ahora los demás!', 'They run!': '¡Huyen!', 'All cannons!': '¡Todos los cañones!', 'Fire!': '¡Fuego!', 'Slash here': 'Corta aquí',
  '%0: %1 of %2 left': '%0: quedan %1 de %2', 'You have %0 of %1 hearts': 'Tienes %0 de %1 corazones',
  'The dragon is dust': 'El dragón es polvo', 'The mine is quiet again': 'La mina vuelve a estar en calma', 'Skull Island is free': 'Isla Calavera es libre',
  'The sea is calm again': 'El mar vuelve a estar en calma', 'The Kraken holds the sea': 'El Kraken domina el mar', 'You are down': 'Has caído',
  '1 wrong word': '1 palabra equivocada', '%0 wrong words': '%0 palabras equivocadas', 'not one wrong word': 'ni una palabra equivocada',
  ', 1 time too slow': ', 1 vez demasiado lento', ', %0 times too slow': ', %0 veces demasiado lento', '%0 sentences': '%0 frases',
  '%0 points, with %1 of %2 extra slashes.': '%0 puntos, con %1 de %2 cortes extra.', '%0 of %1 sentences done.': '%0 de %1 frases hechas.',
  'The word that was next: %0.': 'La palabra que seguía: %0.',
  Sounds: 'Sonidos', Music: 'Música', Voice: 'Voz', 'Other tune': 'Otra música', Again: 'Otra vez', 'Back to the map': 'Volver al mapa',
  'Leave the fight': 'Salir de la pelea', Points: 'Puntos',
};
let spanish = false;
export const inSpanish = () => (spanish = true);
export const t = (text, ...parts) => ((spanish && ES[text]) || text).replace(/%(\d)/g, (_, i) => parts[i]);
