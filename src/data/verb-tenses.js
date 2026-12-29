// The other tenses of the built-in verbs, written stem-ending. A * marks an irregular form.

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
// sensible imperative (haber, suceder, gustar, costar, parecer, llover, nevar, doler, funcionar) have no
// `imperativo` entry and are left out of the Imperativo deck.
export const DEFAULT_VERB_TENSES = {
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
  deber: {
    preterito: ['deb-í', 'deb-iste', 'deb-ió', 'deb-imos', 'deb-isteis', 'deb-ieron'],
    futuro: ['deber-é', 'deber-ás', 'deber-á', 'deber-emos', 'deber-éis', 'deber-án'],
    imperfecto: ['deb-ía', 'deb-ías', 'deb-ía', 'deb-íamos', 'deb-íais', 'deb-ían'],
    condicional: ['deber-ía', 'deber-ías', 'deber-ía', 'deber-íamos', 'deber-íais', 'deber-ían'],
    imperativo: {
      afirmativo: ['deb-e', 'deb-a', 'deb-amos', 'debe-d', 'deb-an'],
      negativo: ['deb-as', 'deb-a', 'deb-amos', 'deb-áis', 'deb-an'],
    },
  },
  lavar: {
    preterito: ['lav-é', 'lav-aste', 'lav-ó', 'lav-amos', 'lav-asteis', 'lav-aron'],
    futuro: ['lavar-é', 'lavar-ás', 'lavar-á', 'lavar-emos', 'lavar-éis', 'lavar-án'],
    imperfecto: ['lav-aba', 'lav-abas', 'lav-aba', 'lav-ábamos', 'lav-abais', 'lav-aban'],
    condicional: ['lavar-ía', 'lavar-ías', 'lavar-ía', 'lavar-íamos', 'lavar-íais', 'lavar-ían'],
    imperativo: {
      afirmativo: ['lav-a', 'lav-e', 'lav-emos', 'lava-d', 'lav-en'],
      negativo: ['lav-es', 'lav-e', 'lav-emos', 'lav-éis', 'lav-en'],
    },
  },
  acabar: {
    preterito: ['acab-é', 'acab-aste', 'acab-ó', 'acab-amos', 'acab-asteis', 'acab-aron'],
    futuro: ['acabar-é', 'acabar-ás', 'acabar-á', 'acabar-emos', 'acabar-éis', 'acabar-án'],
    imperfecto: ['acab-aba', 'acab-abas', 'acab-aba', 'acab-ábamos', 'acab-abais', 'acab-aban'],
    condicional: ['acabar-ía', 'acabar-ías', 'acabar-ía', 'acabar-íamos', 'acabar-íais', 'acabar-ían'],
    imperativo: {
      afirmativo: ['acab-a', 'acab-e', 'acab-emos', 'acaba-d', 'acab-en'],
      negativo: ['acab-es', 'acab-e', 'acab-emos', 'acab-éis', 'acab-en'],
    },
  },
  cruzar: {
    preterito: ['*cruc-é', 'cruz-aste', 'cruz-ó', 'cruz-amos', 'cruz-asteis', 'cruz-aron'],
    futuro: ['cruzar-é', 'cruzar-ás', 'cruzar-á', 'cruzar-emos', 'cruzar-éis', 'cruzar-án'],
    imperfecto: ['cruz-aba', 'cruz-abas', 'cruz-aba', 'cruz-ábamos', 'cruz-abais', 'cruz-aban'],
    condicional: ['cruzar-ía', 'cruzar-ías', 'cruzar-ía', 'cruzar-íamos', 'cruzar-íais', 'cruzar-ían'],
    imperativo: {
      afirmativo: ['cruz-a', '*cruc-e', '*cruc-emos', 'cruza-d', '*cruc-en'],
      negativo: ['*cruc-es', '*cruc-e', '*cruc-emos', '*cruc-éis', '*cruc-en'],
    },
  },
  contestar: {
    preterito: ['contest-é', 'contest-aste', 'contest-ó', 'contest-amos', 'contest-asteis', 'contest-aron'],
    futuro: ['contestar-é', 'contestar-ás', 'contestar-á', 'contestar-emos', 'contestar-éis', 'contestar-án'],
    imperfecto: ['contest-aba', 'contest-abas', 'contest-aba', 'contest-ábamos', 'contest-abais', 'contest-aban'],
    condicional: ['contestar-ía', 'contestar-ías', 'contestar-ía', 'contestar-íamos', 'contestar-íais', 'contestar-ían'],
    imperativo: {
      afirmativo: ['contest-a', 'contest-e', 'contest-emos', 'contesta-d', 'contest-en'],
      negativo: ['contest-es', 'contest-e', 'contest-emos', 'contest-éis', 'contest-en'],
    },
  },
  llover: {
    preterito: ['llov-í', 'llov-iste', 'llov-ió', 'llov-imos', 'llov-isteis', 'llov-ieron'],
    futuro: ['llover-é', 'llover-ás', 'llover-á', 'llover-emos', 'llover-éis', 'llover-án'],
    imperfecto: ['llov-ía', 'llov-ías', 'llov-ía', 'llov-íamos', 'llov-íais', 'llov-ían'],
    condicional: ['llover-ía', 'llover-ías', 'llover-ía', 'llover-íamos', 'llover-íais', 'llover-ían'],
  },
  nevar: {
    preterito: ['nev-é', 'nev-aste', 'nev-ó', 'nev-amos', 'nev-asteis', 'nev-aron'],
    futuro: ['nevar-é', 'nevar-ás', 'nevar-á', 'nevar-emos', 'nevar-éis', 'nevar-án'],
    imperfecto: ['nev-aba', 'nev-abas', 'nev-aba', 'nev-ábamos', 'nev-abais', 'nev-aban'],
    condicional: ['nevar-ía', 'nevar-ías', 'nevar-ía', 'nevar-íamos', 'nevar-íais', 'nevar-ían'],
  },
  celebrar: {
    preterito: ['celebr-é', 'celebr-aste', 'celebr-ó', 'celebr-amos', 'celebr-asteis', 'celebr-aron'],
    futuro: ['celebrar-é', 'celebrar-ás', 'celebrar-á', 'celebrar-emos', 'celebrar-éis', 'celebrar-án'],
    imperfecto: ['celebr-aba', 'celebr-abas', 'celebr-aba', 'celebr-ábamos', 'celebr-abais', 'celebr-aban'],
    condicional: ['celebrar-ía', 'celebrar-ías', 'celebrar-ía', 'celebrar-íamos', 'celebrar-íais', 'celebrar-ían'],
    imperativo: {
      afirmativo: ['celebr-a', 'celebr-e', 'celebr-emos', 'celebra-d', 'celebr-en'],
      negativo: ['celebr-es', 'celebr-e', 'celebr-emos', 'celebr-éis', 'celebr-en'],
    },
  },
  regalar: {
    preterito: ['regal-é', 'regal-aste', 'regal-ó', 'regal-amos', 'regal-asteis', 'regal-aron'],
    futuro: ['regalar-é', 'regalar-ás', 'regalar-á', 'regalar-emos', 'regalar-éis', 'regalar-án'],
    imperfecto: ['regal-aba', 'regal-abas', 'regal-aba', 'regal-ábamos', 'regal-abais', 'regal-aban'],
    condicional: ['regalar-ía', 'regalar-ías', 'regalar-ía', 'regalar-íamos', 'regalar-íais', 'regalar-ían'],
    imperativo: {
      afirmativo: ['regal-a', 'regal-e', 'regal-emos', 'regala-d', 'regal-en'],
      negativo: ['regal-es', 'regal-e', 'regal-emos', 'regal-éis', 'regal-en'],
    },
  },
  elegir: {
    preterito: ['eleg-í', 'eleg-iste', '*elig-ió', 'eleg-imos', 'eleg-isteis', '*elig-ieron'],
    futuro: ['elegir-é', 'elegir-ás', 'elegir-á', 'elegir-emos', 'elegir-éis', 'elegir-án'],
    imperfecto: ['eleg-ía', 'eleg-ías', 'eleg-ía', 'eleg-íamos', 'eleg-íais', 'eleg-ían'],
    condicional: ['elegir-ía', 'elegir-ías', 'elegir-ía', 'elegir-íamos', 'elegir-íais', 'elegir-ían'],
    imperativo: {
      afirmativo: ['*elig-e', '*elij-a', '*elij-amos', 'elegi-d', '*elij-an'],
      negativo: ['*elij-as', '*elij-a', '*elij-amos', '*elij-áis', '*elij-an'],
    },
  },
  contar: {
    preterito: ['cont-é', 'cont-aste', 'cont-ó', 'cont-amos', 'cont-asteis', 'cont-aron'],
    futuro: ['contar-é', 'contar-ás', 'contar-á', 'contar-emos', 'contar-éis', 'contar-án'],
    imperfecto: ['cont-aba', 'cont-abas', 'cont-aba', 'cont-ábamos', 'cont-abais', 'cont-aban'],
    condicional: ['contar-ía', 'contar-ías', 'contar-ía', 'contar-íamos', 'contar-íais', 'contar-ían'],
    imperativo: {
      afirmativo: ['*cuent-a', '*cuent-e', 'cont-emos', 'conta-d', '*cuent-en'],
      negativo: ['*cuent-es', '*cuent-e', 'cont-emos', 'cont-éis', '*cuent-en'],
    },
  },
  pintar: {
    preterito: ['pint-é', 'pint-aste', 'pint-ó', 'pint-amos', 'pint-asteis', 'pint-aron'],
    futuro: ['pintar-é', 'pintar-ás', 'pintar-á', 'pintar-emos', 'pintar-éis', 'pintar-án'],
    imperfecto: ['pint-aba', 'pint-abas', 'pint-aba', 'pint-ábamos', 'pint-abais', 'pint-aban'],
    condicional: ['pintar-ía', 'pintar-ías', 'pintar-ía', 'pintar-íamos', 'pintar-íais', 'pintar-ían'],
    imperativo: {
      afirmativo: ['pint-a', 'pint-e', 'pint-emos', 'pinta-d', 'pint-en'],
      negativo: ['pint-es', 'pint-e', 'pint-emos', 'pint-éis', 'pint-en'],
    },
  },
  dibujar: {
    preterito: ['dibuj-é', 'dibuj-aste', 'dibuj-ó', 'dibuj-amos', 'dibuj-asteis', 'dibuj-aron'],
    futuro: ['dibujar-é', 'dibujar-ás', 'dibujar-á', 'dibujar-emos', 'dibujar-éis', 'dibujar-án'],
    imperfecto: ['dibuj-aba', 'dibuj-abas', 'dibuj-aba', 'dibuj-ábamos', 'dibuj-abais', 'dibuj-aban'],
    condicional: ['dibujar-ía', 'dibujar-ías', 'dibujar-ía', 'dibujar-íamos', 'dibujar-íais', 'dibujar-ían'],
    imperativo: {
      afirmativo: ['dibuj-a', 'dibuj-e', 'dibuj-emos', 'dibuja-d', 'dibuj-en'],
      negativo: ['dibuj-es', 'dibuj-e', 'dibuj-emos', 'dibuj-éis', 'dibuj-en'],
    },
  },
  volar: {
    preterito: ['vol-é', 'vol-aste', 'vol-ó', 'vol-amos', 'vol-asteis', 'vol-aron'],
    futuro: ['volar-é', 'volar-ás', 'volar-á', 'volar-emos', 'volar-éis', 'volar-án'],
    imperfecto: ['vol-aba', 'vol-abas', 'vol-aba', 'vol-ábamos', 'vol-abais', 'vol-aban'],
    condicional: ['volar-ía', 'volar-ías', 'volar-ía', 'volar-íamos', 'volar-íais', 'volar-ían'],
    imperativo: {
      afirmativo: ['*vuel-a', '*vuel-e', 'vol-emos', 'vola-d', '*vuel-en'],
      negativo: ['*vuel-es', '*vuel-e', 'vol-emos', 'vol-éis', '*vuel-en'],
    },
  },
  pescar: {
    preterito: ['*pesqu-é', 'pesc-aste', 'pesc-ó', 'pesc-amos', 'pesc-asteis', 'pesc-aron'],
    futuro: ['pescar-é', 'pescar-ás', 'pescar-á', 'pescar-emos', 'pescar-éis', 'pescar-án'],
    imperfecto: ['pesc-aba', 'pesc-abas', 'pesc-aba', 'pesc-ábamos', 'pesc-abais', 'pesc-aban'],
    condicional: ['pescar-ía', 'pescar-ías', 'pescar-ía', 'pescar-íamos', 'pescar-íais', 'pescar-ían'],
    imperativo: {
      afirmativo: ['pesc-a', '*pesqu-e', '*pesqu-emos', 'pesca-d', '*pesqu-en'],
      negativo: ['*pesqu-es', '*pesqu-e', '*pesqu-emos', '*pesqu-éis', '*pesqu-en'],
    },
  },
  saltar: {
    preterito: ['salt-é', 'salt-aste', 'salt-ó', 'salt-amos', 'salt-asteis', 'salt-aron'],
    futuro: ['saltar-é', 'saltar-ás', 'saltar-á', 'saltar-emos', 'saltar-éis', 'saltar-án'],
    imperfecto: ['salt-aba', 'salt-abas', 'salt-aba', 'salt-ábamos', 'salt-abais', 'salt-aban'],
    condicional: ['saltar-ía', 'saltar-ías', 'saltar-ía', 'saltar-íamos', 'saltar-íais', 'saltar-ían'],
    imperativo: {
      afirmativo: ['salt-a', 'salt-e', 'salt-emos', 'salta-d', 'salt-en'],
      negativo: ['salt-es', 'salt-e', 'salt-emos', 'salt-éis', 'salt-en'],
    },
  },
  doler: {
    preterito: ['dol-í', 'dol-iste', 'dol-ió', 'dol-imos', 'dol-isteis', 'dol-ieron'],
    futuro: ['doler-é', 'doler-ás', 'doler-á', 'doler-emos', 'doler-éis', 'doler-án'],
    imperfecto: ['dol-ía', 'dol-ías', 'dol-ía', 'dol-íamos', 'dol-íais', 'dol-ían'],
    condicional: ['doler-ía', 'doler-ías', 'doler-ía', 'doler-íamos', 'doler-íais', 'doler-ían'],
  },
  mejorar: {
    preterito: ['mejor-é', 'mejor-aste', 'mejor-ó', 'mejor-amos', 'mejor-asteis', 'mejor-aron'],
    futuro: ['mejorar-é', 'mejorar-ás', 'mejorar-á', 'mejorar-emos', 'mejorar-éis', 'mejorar-án'],
    imperfecto: ['mejor-aba', 'mejor-abas', 'mejor-aba', 'mejor-ábamos', 'mejor-abais', 'mejor-aban'],
    condicional: ['mejorar-ía', 'mejorar-ías', 'mejorar-ía', 'mejorar-íamos', 'mejorar-íais', 'mejorar-ían'],
    imperativo: {
      afirmativo: ['mejor-a', 'mejor-e', 'mejor-emos', 'mejora-d', 'mejor-en'],
      negativo: ['mejor-es', 'mejor-e', 'mejor-emos', 'mejor-éis', 'mejor-en'],
    },
  },
  arreglar: {
    preterito: ['arregl-é', 'arregl-aste', 'arregl-ó', 'arregl-amos', 'arregl-asteis', 'arregl-aron'],
    futuro: ['arreglar-é', 'arreglar-ás', 'arreglar-á', 'arreglar-emos', 'arreglar-éis', 'arreglar-án'],
    imperfecto: ['arregl-aba', 'arregl-abas', 'arregl-aba', 'arregl-ábamos', 'arregl-abais', 'arregl-aban'],
    condicional: ['arreglar-ía', 'arreglar-ías', 'arreglar-ía', 'arreglar-íamos', 'arreglar-íais', 'arreglar-ían'],
    imperativo: {
      afirmativo: ['arregl-a', 'arregl-e', 'arregl-emos', 'arregla-d', 'arregl-en'],
      negativo: ['arregl-es', 'arregl-e', 'arregl-emos', 'arregl-éis', 'arregl-en'],
    },
  },
  funcionar: {
    preterito: ['funcion-é', 'funcion-aste', 'funcion-ó', 'funcion-amos', 'funcion-asteis', 'funcion-aron'],
    futuro: ['funcionar-é', 'funcionar-ás', 'funcionar-á', 'funcionar-emos', 'funcionar-éis', 'funcionar-án'],
    imperfecto: ['funcion-aba', 'funcion-abas', 'funcion-aba', 'funcion-ábamos', 'funcion-abais', 'funcion-aban'],
    condicional: ['funcionar-ía', 'funcionar-ías', 'funcionar-ía', 'funcionar-íamos', 'funcionar-íais', 'funcionar-ían'],
  },
  encender: {
    preterito: ['encend-í', 'encend-iste', 'encend-ió', 'encend-imos', 'encend-isteis', 'encend-ieron'],
    futuro: ['encender-é', 'encender-ás', 'encender-á', 'encender-emos', 'encender-éis', 'encender-án'],
    imperfecto: ['encend-ía', 'encend-ías', 'encend-ía', 'encend-íamos', 'encend-íais', 'encend-ían'],
    condicional: ['encender-ía', 'encender-ías', 'encender-ía', 'encender-íamos', 'encender-íais', 'encender-ían'],
    imperativo: {
      afirmativo: ['*enciend-e', '*enciend-a', 'encend-amos', 'encende-d', '*enciend-an'],
      negativo: ['*enciend-as', '*enciend-a', 'encend-amos', 'encend-áis', '*enciend-an'],
    },
  },
  apagar: {
    preterito: ['*apagu-é', 'apag-aste', 'apag-ó', 'apag-amos', 'apag-asteis', 'apag-aron'],
    futuro: ['apagar-é', 'apagar-ás', 'apagar-á', 'apagar-emos', 'apagar-éis', 'apagar-án'],
    imperfecto: ['apag-aba', 'apag-abas', 'apag-aba', 'apag-ábamos', 'apag-abais', 'apag-aban'],
    condicional: ['apagar-ía', 'apagar-ías', 'apagar-ía', 'apagar-íamos', 'apagar-íais', 'apagar-ían'],
    imperativo: {
      afirmativo: ['apag-a', '*apagu-e', '*apagu-emos', 'apaga-d', '*apagu-en'],
      negativo: ['*apagu-es', '*apagu-e', '*apagu-emos', '*apagu-éis', '*apagu-en'],
    },
  },
  guardar: {
    preterito: ['guard-é', 'guard-aste', 'guard-ó', 'guard-amos', 'guard-asteis', 'guard-aron'],
    futuro: ['guardar-é', 'guardar-ás', 'guardar-á', 'guardar-emos', 'guardar-éis', 'guardar-án'],
    imperfecto: ['guard-aba', 'guard-abas', 'guard-aba', 'guard-ábamos', 'guard-abais', 'guard-aban'],
    condicional: ['guardar-ía', 'guardar-ías', 'guardar-ía', 'guardar-íamos', 'guardar-íais', 'guardar-ían'],
    imperativo: {
      afirmativo: ['guard-a', 'guard-e', 'guard-emos', 'guarda-d', 'guard-en'],
      negativo: ['guard-es', 'guard-e', 'guard-emos', 'guard-éis', 'guard-en'],
    },
  },
  meter: {
    preterito: ['met-í', 'met-iste', 'met-ió', 'met-imos', 'met-isteis', 'met-ieron'],
    futuro: ['meter-é', 'meter-ás', 'meter-á', 'meter-emos', 'meter-éis', 'meter-án'],
    imperfecto: ['met-ía', 'met-ías', 'met-ía', 'met-íamos', 'met-íais', 'met-ían'],
    condicional: ['meter-ía', 'meter-ías', 'meter-ía', 'meter-íamos', 'meter-íais', 'meter-ían'],
    imperativo: {
      afirmativo: ['met-e', 'met-a', 'met-amos', 'mete-d', 'met-an'],
      negativo: ['met-as', 'met-a', 'met-amos', 'met-áis', 'met-an'],
    },
  },
  recoger: {
    preterito: ['recog-í', 'recog-iste', 'recog-ió', 'recog-imos', 'recog-isteis', 'recog-ieron'],
    futuro: ['recoger-é', 'recoger-ás', 'recoger-á', 'recoger-emos', 'recoger-éis', 'recoger-án'],
    imperfecto: ['recog-ía', 'recog-ías', 'recog-ía', 'recog-íamos', 'recog-íais', 'recog-ían'],
    condicional: ['recoger-ía', 'recoger-ías', 'recoger-ía', 'recoger-íamos', 'recoger-íais', 'recoger-ían'],
    imperativo: {
      afirmativo: ['recog-e', '*recoj-a', '*recoj-amos', 'recoge-d', '*recoj-an'],
      negativo: ['*recoj-as', '*recoj-a', '*recoj-amos', '*recoj-áis', '*recoj-an'],
    },
  },
  devolver: {
    preterito: ['devolv-í', 'devolv-iste', 'devolv-ió', 'devolv-imos', 'devolv-isteis', 'devolv-ieron'],
    futuro: ['devolver-é', 'devolver-ás', 'devolver-á', 'devolver-emos', 'devolver-éis', 'devolver-án'],
    imperfecto: ['devolv-ía', 'devolv-ías', 'devolv-ía', 'devolv-íamos', 'devolv-íais', 'devolv-ían'],
    condicional: ['devolver-ía', 'devolver-ías', 'devolver-ía', 'devolver-íamos', 'devolver-íais', 'devolver-ían'],
    imperativo: {
      afirmativo: ['*devuelv-e', '*devuelv-a', 'devolv-amos', 'devolve-d', '*devuelv-an'],
      negativo: ['*devuelv-as', '*devuelv-a', 'devolv-amos', 'devolv-áis', '*devuelv-an'],
    },
  },
  secar: {
    preterito: ['*sequ-é', 'sec-aste', 'sec-ó', 'sec-amos', 'sec-asteis', 'sec-aron'],
    futuro: ['secar-é', 'secar-ás', 'secar-á', 'secar-emos', 'secar-éis', 'secar-án'],
    imperfecto: ['sec-aba', 'sec-abas', 'sec-aba', 'sec-ábamos', 'sec-abais', 'sec-aban'],
    condicional: ['secar-ía', 'secar-ías', 'secar-ía', 'secar-íamos', 'secar-íais', 'secar-ían'],
    imperativo: {
      afirmativo: ['sec-a', '*sequ-e', '*sequ-emos', 'seca-d', '*sequ-en'],
      negativo: ['*sequ-es', '*sequ-e', '*sequ-emos', '*sequ-éis', '*sequ-en'],
    },
  },
  vestirse: {
    preterito: ['me vest-í', 'te vest-iste', '*se vist-ió', 'nos vest-imos', 'os vest-isteis', '*se vist-ieron'],
    futuro: ['me vestir-é', 'te vestir-ás', 'se vestir-á', 'nos vestir-emos', 'os vestir-éis', 'se vestir-án'],
    imperfecto: ['me vest-ía', 'te vest-ías', 'se vest-ía', 'nos vest-íamos', 'os vest-íais', 'se vest-ían'],
    condicional: ['me vestir-ía', 'te vestir-ías', 'se vestir-ía', 'nos vestir-íamos', 'os vestir-íais', 'se vestir-ían'],
    imperativo: {
      afirmativo: ['*vístete', '*vístase', '*vistámonos', 'vestíos', '*vístanse'],
      negativo: ['*te vist-as', '*se vist-a', '*nos vist-amos', '*os vist-áis', '*se vist-an'],
    },
  },
  peinarse: {
    preterito: ['me pein-é', 'te pein-aste', 'se pein-ó', 'nos pein-amos', 'os pein-asteis', 'se pein-aron'],
    futuro: ['me peinar-é', 'te peinar-ás', 'se peinar-á', 'nos peinar-emos', 'os peinar-éis', 'se peinar-án'],
    imperfecto: ['me pein-aba', 'te pein-abas', 'se pein-aba', 'nos pein-ábamos', 'os pein-abais', 'se pein-aban'],
    condicional: ['me peinar-ía', 'te peinar-ías', 'se peinar-ía', 'nos peinar-íamos', 'os peinar-íais', 'se peinar-ían'],
    imperativo: {
      afirmativo: ['péinate', 'péinese', 'peinémonos', 'peinaos', 'péinense'],
      negativo: ['te pein-es', 'se pein-e', 'nos pein-emos', 'os pein-éis', 'se pein-en'],
    },
  },
  ducharse: {
    preterito: ['me duch-é', 'te duch-aste', 'se duch-ó', 'nos duch-amos', 'os duch-asteis', 'se duch-aron'],
    futuro: ['me duchar-é', 'te duchar-ás', 'se duchar-á', 'nos duchar-emos', 'os duchar-éis', 'se duchar-án'],
    imperfecto: ['me duch-aba', 'te duch-abas', 'se duch-aba', 'nos duch-ábamos', 'os duch-abais', 'se duch-aban'],
    condicional: ['me duchar-ía', 'te duchar-ías', 'se duchar-ía', 'nos duchar-íamos', 'os duchar-íais', 'se duchar-ían'],
    imperativo: {
      afirmativo: ['dúchate', 'dúchese', 'duchémonos', 'duchaos', 'dúchense'],
      negativo: ['te duch-es', 'se duch-e', 'nos duch-emos', 'os duch-éis', 'se duch-en'],
    },
  },
  bañarse: {
    preterito: ['me bañ-é', 'te bañ-aste', 'se bañ-ó', 'nos bañ-amos', 'os bañ-asteis', 'se bañ-aron'],
    futuro: ['me bañar-é', 'te bañar-ás', 'se bañar-á', 'nos bañar-emos', 'os bañar-éis', 'se bañar-án'],
    imperfecto: ['me bañ-aba', 'te bañ-abas', 'se bañ-aba', 'nos bañ-ábamos', 'os bañ-abais', 'se bañ-aban'],
    condicional: ['me bañar-ía', 'te bañar-ías', 'se bañar-ía', 'nos bañar-íamos', 'os bañar-íais', 'se bañar-ían'],
    imperativo: {
      afirmativo: ['báñate', 'báñese', 'bañémonos', 'bañaos', 'báñense'],
      negativo: ['te bañ-es', 'se bañ-e', 'nos bañ-emos', 'os bañ-éis', 'se bañ-en'],
    },
  },
  sentarse: {
    preterito: ['me sent-é', 'te sent-aste', 'se sent-ó', 'nos sent-amos', 'os sent-asteis', 'se sent-aron'],
    futuro: ['me sentar-é', 'te sentar-ás', 'se sentar-á', 'nos sentar-emos', 'os sentar-éis', 'se sentar-án'],
    imperfecto: ['me sent-aba', 'te sent-abas', 'se sent-aba', 'nos sent-ábamos', 'os sent-abais', 'se sent-aban'],
    condicional: ['me sentar-ía', 'te sentar-ías', 'se sentar-ía', 'nos sentar-íamos', 'os sentar-íais', 'se sentar-ían'],
    imperativo: {
      afirmativo: ['*siéntate', '*siéntese', 'sentémonos', 'sentaos', '*siéntense'],
      negativo: ['*te sient-es', '*se sient-e', 'nos sent-emos', 'os sent-éis', '*se sient-en'],
    },
  },
  casarse: {
    preterito: ['me cas-é', 'te cas-aste', 'se cas-ó', 'nos cas-amos', 'os cas-asteis', 'se cas-aron'],
    futuro: ['me casar-é', 'te casar-ás', 'se casar-á', 'nos casar-emos', 'os casar-éis', 'se casar-án'],
    imperfecto: ['me cas-aba', 'te cas-abas', 'se cas-aba', 'nos cas-ábamos', 'os cas-abais', 'se cas-aban'],
    condicional: ['me casar-ía', 'te casar-ías', 'se casar-ía', 'nos casar-íamos', 'os casar-íais', 'se casar-ían'],
    imperativo: {
      afirmativo: ['cásate', 'cásese', 'casémonos', 'casaos', 'cásense'],
      negativo: ['te cas-es', 'se cas-e', 'nos cas-emos', 'os cas-éis', 'se cas-en'],
    },
  },
  preocuparse: {
    preterito: ['me preocup-é', 'te preocup-aste', 'se preocup-ó', 'nos preocup-amos', 'os preocup-asteis', 'se preocup-aron'],
    futuro: ['me preocupar-é', 'te preocupar-ás', 'se preocupar-á', 'nos preocupar-emos', 'os preocupar-éis', 'se preocupar-án'],
    imperfecto: ['me preocup-aba', 'te preocup-abas', 'se preocup-aba', 'nos preocup-ábamos', 'os preocup-abais', 'se preocup-aban'],
    condicional: ['me preocupar-ía', 'te preocupar-ías', 'se preocupar-ía', 'nos preocupar-íamos', 'os preocupar-íais', 'se preocupar-ían'],
    imperativo: {
      afirmativo: ['preocúpate', 'preocúpese', 'preocupémonos', 'preocupaos', 'preocúpense'],
      negativo: ['te preocup-es', 'se preocup-e', 'nos preocup-emos', 'os preocup-éis', 'se preocup-en'],
    },
  },
  despedirse: {
    preterito: ['me desped-í', 'te desped-iste', '*se despid-ió', 'nos desped-imos', 'os desped-isteis', '*se despid-ieron'],
    futuro: ['me despedir-é', 'te despedir-ás', 'se despedir-á', 'nos despedir-emos', 'os despedir-éis', 'se despedir-án'],
    imperfecto: ['me desped-ía', 'te desped-ías', 'se desped-ía', 'nos desped-íamos', 'os desped-íais', 'se desped-ían'],
    condicional: ['me despedir-ía', 'te despedir-ías', 'se despedir-ía', 'nos despedir-íamos', 'os despedir-íais', 'se despedir-ían'],
    imperativo: {
      afirmativo: ['*despídete', '*despídase', '*despidámonos', 'despedíos', '*despídanse'],
      negativo: ['*te despid-as', '*se despid-a', '*nos despid-amos', '*os despid-áis', '*se despid-an'],
    },
  },
  descubrir: {
    preterito: ['descubr-í', 'descubr-iste', 'descubr-ió', 'descubr-imos', 'descubr-isteis', 'descubr-ieron'],
    futuro: ['descubrir-é', 'descubrir-ás', 'descubrir-á', 'descubrir-emos', 'descubrir-éis', 'descubrir-án'],
    imperfecto: ['descubr-ía', 'descubr-ías', 'descubr-ía', 'descubr-íamos', 'descubr-íais', 'descubr-ían'],
    condicional: ['descubrir-ía', 'descubrir-ías', 'descubrir-ía', 'descubrir-íamos', 'descubrir-íais', 'descubrir-ían'],
    imperativo: {
      afirmativo: ['descubr-e', 'descubr-a', 'descubr-amos', 'descubri-d', 'descubr-an'],
      negativo: ['descubr-as', 'descubr-a', 'descubr-amos', 'descubr-áis', 'descubr-an'],
    },
  },
  destruir: {
    preterito: ['destru-í', 'destru-iste', '*destru-yó', 'destru-imos', 'destru-isteis', '*destru-yeron'],
    futuro: ['destruir-é', 'destruir-ás', 'destruir-á', 'destruir-emos', 'destruir-éis', 'destruir-án'],
    imperfecto: ['destru-ía', 'destru-ías', 'destru-ía', 'destru-íamos', 'destru-íais', 'destru-ían'],
    condicional: ['destruir-ía', 'destruir-ías', 'destruir-ía', 'destruir-íamos', 'destruir-íais', 'destruir-ían'],
    imperativo: {
      afirmativo: ['*destruy-e', '*destruy-a', '*destruy-amos', 'destrui-d', '*destruy-an'],
      negativo: ['*destruy-as', '*destruy-a', '*destruy-amos', '*destruy-áis', '*destruy-an'],
    },
  },
  evitar: {
    preterito: ['evit-é', 'evit-aste', 'evit-ó', 'evit-amos', 'evit-asteis', 'evit-aron'],
    futuro: ['evitar-é', 'evitar-ás', 'evitar-á', 'evitar-emos', 'evitar-éis', 'evitar-án'],
    imperfecto: ['evit-aba', 'evit-abas', 'evit-aba', 'evit-ábamos', 'evit-abais', 'evit-aban'],
    condicional: ['evitar-ía', 'evitar-ías', 'evitar-ía', 'evitar-íamos', 'evitar-íais', 'evitar-ían'],
    imperativo: {
      afirmativo: ['evit-a', 'evit-e', 'evit-emos', 'evita-d', 'evit-en'],
      negativo: ['evit-es', 'evit-e', 'evit-emos', 'evit-éis', 'evit-en'],
    },
  },
  salvar: {
    preterito: ['salv-é', 'salv-aste', 'salv-ó', 'salv-amos', 'salv-asteis', 'salv-aron'],
    futuro: ['salvar-é', 'salvar-ás', 'salvar-á', 'salvar-emos', 'salvar-éis', 'salvar-án'],
    imperfecto: ['salv-aba', 'salv-abas', 'salv-aba', 'salv-ábamos', 'salv-abais', 'salv-aban'],
    condicional: ['salvar-ía', 'salvar-ías', 'salvar-ía', 'salvar-íamos', 'salvar-íais', 'salvar-ían'],
    imperativo: {
      afirmativo: ['salv-a', 'salv-e', 'salv-emos', 'salva-d', 'salv-en'],
      negativo: ['salv-es', 'salv-e', 'salv-emos', 'salv-éis', 'salv-en'],
    },
  },
  robar: {
    preterito: ['rob-é', 'rob-aste', 'rob-ó', 'rob-amos', 'rob-asteis', 'rob-aron'],
    futuro: ['robar-é', 'robar-ás', 'robar-á', 'robar-emos', 'robar-éis', 'robar-án'],
    imperfecto: ['rob-aba', 'rob-abas', 'rob-aba', 'rob-ábamos', 'rob-abais', 'rob-aban'],
    condicional: ['robar-ía', 'robar-ías', 'robar-ía', 'robar-íamos', 'robar-íais', 'robar-ían'],
    imperativo: {
      afirmativo: ['rob-a', 'rob-e', 'rob-emos', 'roba-d', 'rob-en'],
      negativo: ['rob-es', 'rob-e', 'rob-emos', 'rob-éis', 'rob-en'],
    },
  },
  escapar: {
    preterito: ['escap-é', 'escap-aste', 'escap-ó', 'escap-amos', 'escap-asteis', 'escap-aron'],
    futuro: ['escapar-é', 'escapar-ás', 'escapar-á', 'escapar-emos', 'escapar-éis', 'escapar-án'],
    imperfecto: ['escap-aba', 'escap-abas', 'escap-aba', 'escap-ábamos', 'escap-abais', 'escap-aban'],
    condicional: ['escapar-ía', 'escapar-ías', 'escapar-ía', 'escapar-íamos', 'escapar-íais', 'escapar-ían'],
    imperativo: {
      afirmativo: ['escap-a', 'escap-e', 'escap-emos', 'escapa-d', 'escap-en'],
      negativo: ['escap-es', 'escap-e', 'escap-emos', 'escap-éis', 'escap-en'],
    },
  },
};
