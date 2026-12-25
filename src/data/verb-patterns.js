// How Spanish verbs change: endings, the verbs that change their stem, and the irregular ones with what is special about them.

// ---- Endings: yo, tú, él, nosotros, vosotros, ellos ----
export const PRES = {
  ar: ['o', 'as', 'a', 'amos', 'áis', 'an'],
  er: ['o', 'es', 'e', 'emos', 'éis', 'en'],
  ir: ['o', 'es', 'e', 'imos', 'ís', 'en'],
};
export const PRET = {
  ar: ['é', 'aste', 'ó', 'amos', 'asteis', 'aron'],
  er: ['í', 'iste', 'ió', 'imos', 'isteis', 'ieron'],
  ir: ['í', 'iste', 'ió', 'imos', 'isteis', 'ieron'],
};
export const PRET_STRONG = ['e', 'iste', 'o', 'imos', 'isteis', 'ieron'];
export const IMPF = {
  ar: ['aba', 'abas', 'aba', 'ábamos', 'abais', 'aban'],
  er: ['ía', 'ías', 'ía', 'íamos', 'íais', 'ían'],
  ir: ['ía', 'ías', 'ía', 'íamos', 'íais', 'ían'],
};
export const FUT = ['é', 'ás', 'á', 'emos', 'éis', 'án'];
export const COND = ['ía', 'ías', 'ía', 'íamos', 'íais', 'ían'];
export const SUBJ = {
  ar: ['e', 'es', 'e', 'emos', 'éis', 'en'],
  er: ['a', 'as', 'a', 'amos', 'áis', 'an'],
  ir: ['a', 'as', 'a', 'amos', 'áis', 'an'],
};

const words = (s) => s.split(/\s+/).filter(Boolean);
export const E_IE = words(
  'pensar empezar comenzar cerrar despertar sentar recomendar negar perder entender querer defender encender atender tender extender ascender descender verter nevar temblar tropezar confesar calentar regar sembrar merendar mentar acertar apretar atravesar gobernar helar fregar quebrar segregar plegar cegar manifestar serrar enterrar asentar alentar arrendar errar heder hender trasegar denegar renegar replegar desplegar entenderse reventar sosegar escarmentar concertar desconcertar despertarse sentarse cerrarse empezarse atentar aterrar aferrar ahogar'
).filter((w) => w !== 'ahogar' && w !== 'aterrar' && w !== 'aferrar' && w !== 'atentar' && w !== 'entenderse' && w !== 'despertarse' && w !== 'sentarse' && w !== 'cerrarse' && w !== 'empezarse');
export const E_IE_IR = words('discernir adquirir inquirir concernir');
export const I_IE = words('adquirir inquirir');
export const O_UE = words(
  'contar costar encontrar mostrar demostrar probar aprobar comprobar recordar volar soñar almorzar colgar rogar forzar esforzar reforzar mover promover conmover remover volver devolver envolver revolver resolver absolver disolver doler morder oler soler llover torcer cocer acordar acostar apostar renovar sonar tronar volcar descontar recontar desencontrar consolar poblar repoblar degollar engrosar trocar tostar renovar avergonzar rodar mostrar moler remolar holgar poder dormir morir acordarse acostarse recostar encontrarse regoldar'
).filter((w) => ['poder', 'acordarse', 'acostarse', 'encontrarse', 'regoldar', 'remolar'].indexOf(w) < 0);
export const U_UE = ['jugar'];
export const E_I = words(
  'pedir servir repetir seguir conseguir perseguir proseguir elegir reelegir corregir vestir medir competir impedir despedir derretir regir teñir gemir concebir rendir reñir ceñir colegir embestir expedir desvestir henchir revestir travestir freír'
).filter((w) => w !== 'freír');
export const IRREGULAR_BASES_ORDER = ['tener', 'venir', 'poner', 'hacer', 'traer', 'caer', 'salir', 'valer'];
export const PREFIXES = words(
  'a abs ad con contra de des dis en entre ex im in inter ob per pre pro re retro sobre sos sub subs super trans man com pos anti bien mal equi su o sus predis'
);

// ---- Irregular verbs. The prefixes above make others from the first list: mantener, componer ----
export const SPEC = {
  tener: { yo: 'tengo', change: 'e>ie', pret: 'tuv', fut: 'tendr', tu: 'ten' },
  venir: { yo: 'vengo', change: 'e>ie', pret: 'vin', fut: 'vendr', tu: 'ven' },
  poner: { yo: 'pongo', pret: 'pus', fut: 'pondr', tu: 'pon', part: 'puesto' },
  hacer: { yo: 'hago', pret: 'hic', pret3: 'hiz', fut: 'har', tu: 'haz', part: 'hecho' },
  traer: { yo: 'traigo', pret: 'traj', ger: 'trayendo', part: 'traído' },
  caer: { yo: 'caigo', ger: 'cayendo', part: 'caído' },
  salir: { yo: 'salgo', fut: 'saldr', tu: 'sal' },
  valer: { yo: 'valgo', fut: 'valdr', tu: 'val' },
};
export const OWN = {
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
export const ACCENT_IAR = words('enviar confiar guiar variar esquiar fiar criar ampliar enfriar vaciar liar rociar espiar resfriar desviar telegrafiar fotografiar');
export const ACCENT_UAR = words('continuar actuar graduar situar efectuar evaluar acentuar insinuar puntuar valuar habituar exceptuar fluctuar atenuar');
