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

// ---- Verbs that change their stem. Families that all do so are rules in core/conjugator.js (-volver, -eñir, -sentir ...) ----
// pienso
export const E_IE = words(`
  pensar repensar empezar comenzar recomenzar encomenzar cerrar encerrar desencerrar entrecerrar descerrar despertar sentar asentar
  desasentar recomendar encomendar enmendar remendar negar abnegar denegar renegar derrenegar temblar retemblar tropezar confesar calentar recalentar
  sobrecalentar regar sorregar sembrar resembrar sobresembrar merendar mentar acertar desacertar apretar reapretar desapretar
  atravesar travesar gobernar desgobernar helar deshelar fregar refregar restregar estregar quebrar requebrar resquebrar
  aliquebrar patiquebrar perniquebrar segar resegar sosegar desasosegar plegar replegar desplegar cegar manifestar serrar aserrar
  enterrar desenterrar desterrar soterrar desaterrar transterrar alentar desalentar arrendar subarrendar desarrendar errar reventar
  escarmentar concertar desconcertar apacentar aventar reaventar desventar sotaventar herventar ensangrentar nevar desnevar tentar atentar retentar
  desatentar empedrar desempedrar despedrar emparentar hacendar incensar herrar desherrar reherrar ferrar mentar trasegar despezar enlenzar
  acrecentar adestrar adormentar alebrar amelar melar enmelar desmelar aneblar apernar despernar entrepernar aspaventar atesar
  atestar dentar endentar desdentar desherbar herbar deslendrar enhestar inhestar enmerdar ensarmentar sarmentar infernar jamerdar
  recentar salpimentar sementar desnegar desosegar
  perder entender desentender sobrentender sobreentender subentender superentender malentender querer bienquerer malquerer desquerer
  defender autodefender encender atender desatender tender extender coextender contender distender subtender ascender transcender
  descender condescender trascender verter reverter sobreverter trasverter heder hender cerner
  discernir cernir concernir hendir hervir rehervir erguir
`);
export const I_IE = words('adquirir inquirir readquirir');
// cuento
export const O_UE = words(`
  contar recontar descontar redescontar costar encontrar reencontrar desencontrar rescontrar mostrar demostrar amostrar premostrar
  probar aprobar desaprobar reprobar comprobar improbar recordar trascordar acordar desacordar concordar discordar encordar desencordar descordar volar
  revolar sobrevolar circunvolar trasvolar soñar ensoñar trasoñar almorzar colgar descolgar acolgar rogar forzar esforzar reforzar desforzar acostar
  recostar apostar renovar sonar resonar consonar disonar asonar malsonar grandisonar tronar atronar retronar volcar revolcar consolar
  desconsolar poblar repoblar despoblar superpoblar degollar engrosar desengrosar trocar destrocar trastrocar tostar retostar avergonzar
  desvergonzar rodar enrodar sonrodar holgar soldar desoldar desollar descollar hollar rehollar colar recolar escolar trascolar solar asolar
  desolar resolar resollar subsolar sobresolar moblar amoblar desamoblar amolar soltar follar denostar regoldar agorar engorar abuñolar
  azolar dedolar majolar clocar aclocar enclocar desflocar derrocar emporcar enllocar encorar cornar acornar descornar mancornar desaforar
  entortar percollar desosar
  mover promover conmover remover amover doler condoler morder remorder oler soler llover torcer retorcer destorcer contorcer cocer
  recocer descocer escocer moler remoler demoler
  dormir adormir entredormir morir premorir
`);
export const U_UE = ['jugar'];
// pido
export const E_I = words(`
  pedir despedir impedir expedir reexpedir desmedir medir remedir comedir descomedir acomedir servir deservir repetir seguir conseguir
  perseguir proseguir subseguir reseguir elegir reelegir preelegir corregir regir colegir recolegir vestir desvestir revestir travestir
  sobrevestir investir embestir envestir competir derretir gemir concebir preconcebir rendir henchir rehenchir
`);

// ---- Verbs whose last weak vowel is stressed ----
// envío. All verbs in -grafiar do this too.
export const ACCENT_IAR = words(`
  enviar reenviar confiar desconfiar fiar guiar variar desvariar esquiar criar malcriar recriar entrecriar descriar ampliar enfriar resfriar
  refriar vaciar liar desliar aliar rociar espiar expiar desviar extraviar desafiar ansiar ataviar desataviar aviar desaviar averiar
  arriar hastiar enhastiar inventariar contrariar descarriar piar porfiar chirriar ciar miar triar estriar extasiar vigiar escalofriar
  calofriar calosfriar amnistiar gloriar acuantiar cuantiar adiar almadiar amelarchiar chiar correntiar cuchichiar demasiar engaliar
  enlejiar enriar esperriar jipiar pipiar zurriar
`);
// prohíbo, reúno, aíslo: the vowel stands inside the stem
export const ACCENT_INSIDE = words(`
  aislar desaislar reunir prohibir cohibir aullar maullar aunar aupar rehusar ahumar desahumar sahumar rehilar sobrehilar ahilar ahijar
  prohijar desahijar ahitar desahitar ahincar airar enraizar desenraizar desraizar arcaizar europeizar hebraizar judaizar descafeinar
  amohinar rehundir reundir embaular desembaular ahuchar ahusar parahusar rehurtar reuntar entreuntar baraustar atraillar desatraillar
  sainar desainar cabrahigar encabrahigar
`);

// ---- Irregular verbs, and with them every verb that ends in one: mantener, componer, deshacer ----
//   yo, pret, fut, tu, ger, part    forms and stems that no rule gives; pret3 only for "él"
//   change                          the stem change of the other forms
export const SPEC = {
  tener: { yo: 'tengo', change: 'e>ie', pret: 'tuv', fut: 'tendr', tu: 'ten' },
  venir: { yo: 'vengo', change: 'e>ie', pret: 'vin', fut: 'vendr', tu: 'ven' },
  poner: { yo: 'pongo', pret: 'pus', fut: 'pondr', tu: 'pon', part: 'puesto' },
  hacer: { yo: 'hago', pret: 'hic', pret3: 'hiz', fut: 'har', tu: 'haz', part: 'hecho' },
  facer: { yo: 'fago', pret: 'fic', pret3: 'fiz', fut: 'far', tu: 'faz', part: 'fecho' },
  traer: { yo: 'traigo', pret: 'traj', ger: 'trayendo', part: 'traído' },
  caer: { yo: 'caigo', ger: 'cayendo', part: 'caído' },
  salir: { yo: 'salgo', fut: 'saldr', tu: 'sal' },
  valer: { yo: 'valgo', fut: 'valdr' },
  decir: { yo: 'digo', change: 'e>i', pret: 'dij', ger: 'diciendo', part: 'dicho' },
  volver: { change: 'o>ue', part: 'vuelto' },
  solver: { change: 'o>ue', part: 'suelto' },
  scribir: { part: 'scrito' },
  cubrir: { part: 'cubierto' },
  abrir: { part: 'abierto' },
  querer: { change: 'e>ie', pret: 'quis', fut: 'querr' },
  oír: { yo: 'oigo', strong: 'oy', ger: 'oyendo', part: 'oído' },
  freír: { part: 'frito' },
};
// Only these verbs themselves, not what ends in them (mandar is no kind of andar).
export const OWN = {
  decir: { yo: 'digo', change: 'e>i', pret: 'dij', fut: 'dir', tu: 'di', part: 'dicho', ger: 'diciendo' },
  bendecir: { yo: 'bendigo', change: 'e>i', pret: 'bendij', ger: 'bendiciendo' },
  maldecir: { yo: 'maldigo', change: 'e>i', pret: 'maldij', ger: 'maldiciendo' },
  saber: { yo: 'sé', pret: 'sup', fut: 'sabr', subj: 'sep' },
  resaber: { yo: 'resé', pret: 'resup', fut: 'resabr', subj: 'resep' },
  poder: { change: 'o>ue', pret: 'pud', fut: 'podr', ger: 'pudiendo' },
  caber: { yo: 'quepo', pret: 'cup', fut: 'cabr', subj: 'quep' },
  andar: { pret: 'anduv' },
  desandar: { pret: 'desanduv' },
  asir: { yo: 'asgo' },
  desasir: { yo: 'desasgo' },
  raer: { yo: 'raigo', ger: 'rayendo', part: 'raído' },
  morir: { change: 'o>ue', part: 'muerto' },
  premorir: { change: 'o>ue', part: 'premuerto' },
  romper: { part: 'roto' },
  imprimir: { part: 'impreso' },
  reimprimir: { part: 'reimpreso' },
  pudrir: { part: 'podrido' },
  repudrir: { part: 'repodrido' },
  desosar: { change: 'o>hue' },
};
