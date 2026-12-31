// Ajustos del joc. Canvia un valor, desa l'arxiu i recarrega la pàgina: no cal fer «npm run build».
window.CONFIG = {

  // Velocitats, en metres per segon (el terreny i el pendent les modifiquen una mica)
  velocitat: {
    caminar: 2.4,
    correr: 10.5,
  },

  // Energia: segons per buidar la barra o per omplir-la del tot
  energia: {
    corrent: 22,        // segons corrent fins que s'acaba
    parat: 10,          // segons parat per omplir-la
    caminant: 50,       // segons caminant per omplir-la
    minimPerCorrer: 0.25, // un cop buida, quanta en cal per tornar a córrer (0 a 1)
  },

  // Efectes quan es corre. Amb 0 queden desactivats
  efecte: {
    desenfocament: 0.6,   // desenfocament de moviment: 0.3 suau, 0.6 normal, 1 fort
    desenfocamentGir: 0.35, // quina part del gir del cap també es desenfoca (0 a 1)
    obertura: 13,       // graus que s'obre la vista en agafar velocitat
    sacseig: 1,         // moviment de la càmera a cada gambada
    inclinacio: 1,      // com s'inclina la vista en girar corrent
    vora: 0.5,          // enfosquiment de les vores
    gambada: 2.9,       // metres per gambada: marca el ritme del sacseig i de les passes
    entrada: 5,         // rapidesa amb què apareix i desapareix l'efecte (més alt, més sobtat)
  },

  // Topar amb un arbre, una roca o un altre corredor, i la veu de cadascú
  xoc: {
    aturada: 0.7,       // segons que quedes aturat si hi topes corrent (0: no t'atures)
    aturadaCorredor: 0.45, // el mateix, si topes amb un altre corredor
    descans: 2.5,       // segons que han de passar perquè un corredor et torni a aturar
    frenada: 0.9,       // segons que perds el ritme si fregues un tronc prim (corrent, camines; caminant, t'atures)
    queixes: 0.4,       // en quants dels xocs es queixa: 0 mai, 0.4 quatre de cada deu, 1 sempre
    cop: 1,             // volum del cop (0: sense)
    queixa: 1,          // volum de la queixa (0: sense)
    veus: {             // to de la veu de cada personatge, en hertz: 110 greu, 150 mitjà, 220 agut
      corredor: 122,
      corredora: 215,
      corredor2: 142,
      corredora2: 192,
    },
    respiracio: 1,      // volum de la respiració quan et canses (0: sense)
  },

  // Pluja. En una cursa amb altres, plou a tothom alhora
  pluja: {
    probabilitat: 0.1,  // en quantes partides plou: 0 mai, 0.1 una de cada deu, 1 sempre
    minim: 90,          // segons que dura, com a mínim
    maxim: 240,         // i com a màxim
  },

  // A l'hivern, en lloc de ploure, neva. En una cursa amb altres, neva a tothom alhora
  neu: {
    probabilitat: 0.5,  // en quantes partides d'hivern neva: 0 mai, 0.5 la meitat, 1 sempre
    minim: 90,          // segons que dura, com a mínim
    maxim: 240,         // i com a màxim
    boira: 1,           // boira de l'hivern, més espessa quan neva: 0 sense, 1 una mica, 2 molta
    tapa: 100,          // segons nevant de ple fins que una petjada queda tapada
  },

  // Sortir del mapa: el bosc continua, però surt un avís amb una fletxa per tornar-hi
  limits: {
    marge: 10,          // metres que te'n pots apartar abans que surti l'avís
  },

  // Rivals virtuals, quan es juga sol
  rivals: {
    velocitat: 1,       // 0.9 una mica més lents, 1.1 més ràpids
    errors: 1,          // quant es perden buscant les fites: 0 mai, 2 el doble
  },

  // Sons de fora del joc (0: sense)
  so: {
    musica: 0.8,        // volum de la música de l'inici i de la sala
    pips: 0.3,          // volum dels pips del compte enrere
  },

  // Saltar (espai). Els troncs caiguts més gruixuts demanen uns 0.6 metres
  salt: {
    alcada: 1,          // metres que puja el salt
    energia: 0.03,      // energia que gasta cada salt (0 a 1)
  },

  // Vista des de darrere (tecla V per canviar entre primera i tercera persona)
  camera: {
    tercera: 1,         // amb quina vista es comença el primer cop: 1 tercera persona, 0 primera
    distancia: 3.4,     // metres entre la càmera i la persona
    alcada: 0.3,        // metres que la càmera queda per sobre del cap
    costat: 0.45,       // metres que es desplaça cap a la dreta, perquè la persona no tapi el davant
    zoom: 3,            // augments mentre s'aguanta el botó dret del ratolí
  },

  // Com es mou la persona
  persona: {
    atzar: 1,           // quant canvia cada passa respecte de l'anterior (0: sempre igual, 2: molt)
    mirades: 1,         // cada quant gira el cap per mirar al voltant (0: mai, 2: el doble)
  },

  // Minuts de cada bosc
  minuts: {
    planer: 10,
    mosaic: 12,
    turons: 13,
  },
};
