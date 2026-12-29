// Where Spain and Latin America say it differently. The word lists stay as they are, because saved progress is kept by
// their wording; what is shown and asked comes from here.

// 'English|word of the list': [in Spain, in Latin America]. An empty place: as the list has it.
export const REGION_WORDS = {
  'juice|el jugo': ['el zumo', ''],
  'cake|el pastel': ['la tarta', ''],
  'banana|la banana': ['el plátano', ''],
  'French fries|las papas a la francesa': ['las patatas fritas', 'las papas fritas'],
  'strawberries and cream|las fresas con crema': ['las fresas con nata', ''],
  'glasses|los anteojos': ['las gafas', ''],
  'sweater|el suéter': ['el jersey', ''],
  'earring|el zarcillo': ['el pendiente', 'el arete'],
  'living room|la sala': ['el salón', ''],
  'corridor|el corredor': ['el pasillo', ''],
  'bedspread|el cubrecama': ['la colcha', ''],
  'car|el coche': ['', 'el carro'],
  'car|el carro': ['el automóvil', 'el auto'], // the list has "car" twice
  'bus|el ómnibus': ['el bus', 'el bus'],
  'van|la furgoneta': ['', 'la camioneta'],
  'rails|los rieles': ['los raíles', ''],
  'parking|el estacionamiento': ['el aparcamiento', ''],
  'bumper cars|carros chocones': ['los coches de choque', 'los carros chocones'],
  'block|la cuadra': ['la manzana', ''],
  'deer|el venado': ['el ciervo', ''],
  'waiter|el camarero': ['', 'el mesero'],
  'cellphone|el móvil': ['', 'el celular'],
  'computer|la computadora': ['el ordenador', ''],
  'radio|el radio': ['la radio', ''],
  'video|el video': ['el vídeo', ''],
  'ticket|el billete': ['', 'el boleto'],
  'fridge|la nevera': ['', 'el refrigerador'],
  'bedroom|el dormitorio': ['la habitación', 'la habitación'],
  'doctor|el doctor': ['el médico', 'el médico'],
  'homework|la tarea': ['los deberes', ''],
  'eraser|la goma': ['', 'el borrador'],
  'subject|la asignatura': ['', 'la materia'],
  'clumsy|patoso': ['', 'torpe'],
  'standing|parado': ['de pie', ''],
  'inside|adentro': ['dentro', ''],
  'outside|afuera': ['fuera', ''],
};
// Nobody in Latin America says these; "ustedes" does their work.
export const ONLY_SPAIN = ['vosotros', 'os', 'vuestro'];
// The English side of a card where the list speaks of one of the two.
export const LATIN_ENGLISH = { 'you all (formal / Latin America)': 'you all' };
// Words in the example on a card.
export const LATIN_EXAMPLES = [['*Nuestro* coche', '*Nuestro* carro']];
