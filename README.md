# Orientering game

<img src="src/logo.svg" alt="Logo: un pi que és també l'agulla d'una brúixola" width="140">

Joc d'orientació al navegador, per jugar sol o amb fins a 8 persones: mapa, brúixola, 10 fites amb punts i temps límit.

**Juga-hi: https://orientacio.orientacio.workers.dev**

El bosc fa servir el motor del [Caçador de bolets](https://github.com/danieljulia/cacador-de-bolets), copiat aquí.

## Ordres

- `npm install` baixa les dependències i `npm run local` engega el joc a http://localhost:8743.
- `npm run build` crea `dist/` (`index.html` i `joc.js`).
- `src/config.js` té els ajustos (velocitats, energia, efecte de córrer, xocs, salt i minuts). El joc el llegeix en obrir-se: n'hi ha prou de desar i recarregar. `dist/config.js` hi és un enllaç; per publicar `dist/` cal copiar-hi l'arxiu de debò (`cp -RL` o `tar -h`).
- `npm run escenaris` torna a triar els escenaris i sobreescriu `src/escenaris.js`.
- `?escenari=planer`, `mosaic` o `turons` obre un escenari concret.
- `?persones` és una prova: posa tres persones al corriol de la sortida. Sense això no se'n carrega cap.

## Com està fet

- `src/mon.js`: el terreny, calculat només amb la llavor i la posició. S'hi han afegit roques grosses, barraques i murs.
- `src/terreny.js`: corbes de nivell, turons, clots i llocs on posar fites. Sense gràfics, també funciona amb Node.
- `src/mapa.js`: dibuix del mapa i finestra per moure'l.
- `src/fites.js`: model de les fites.
- `src/estols.js`: tudons que s'aixequen al teu pas i tudons o grives que creuen el bosc, tots en un sol dibuix.
- `src/fauna.js` i `src/animals.js`: esquirols, un gaig i mallerengues, del Caçador de bolets. Són només decoració: fugen de qui juga, no passen pel servidor i desapareixen si l'ordinador va just.
- Fora del mapa el bosc continua: a partir d'un marge (`limits` de `config.js`) surt un avís amb la direcció i els metres per tornar-hi.
- El bosc té zones de bedolls (`bedollar`) i zones d'arbres vells, més alts i gruixuts (`vell`), a `src/mon.js`; els arbres es modelen a `src/arbres.js`.
- Només es dibuixen els arbres que la càmera veu (`triaVista`) i només fan ombra els que són a prop (`triaOmbres`).
- Els sons gravats no van dins de `joc.js`: es baixen a part (`dist/sons/`) quan el joc ja ha arrencat. La barra de càrrega de l'inici és a `src/index.html`.
- Els blocs erràtics (roques grans amb molsa) es col·loquen a `src/mon.js` (`blocs`) i es modelen a `src/arbres.js`.
- `src/textos.txt`: tots els textos, una línia per text en català, castellà, anglès i suec. El català fa de clau. `npm run textos` avisa si en falta cap.
- Cada idioma té la seva adreça: `/ca/`, `/es/`, `/en/` i `/sv/`. `build.mjs` en fa les pàgines ja traduïdes a partir de `src/index.html`, amb els metatags. L'arrel (`/`) porta a l'idioma triat o al del navegador i conserva els paràmetres de l'enllaç.
- `src/idioma.js`: els textos que escriu el joc, en l'idioma de la pàgina, i el selector. `src/t.js` té el que canvia amb l'idioma: lletres de la brúixola, dates i noms dels rivals virtuals.
- `src/escola.js`: la partida d'aprenentatge («Aprèn a jugar»), un pas cada vegada.
- `src/dia.js` i `servidor/dia.js`: la cursa del dia, amb un sol intent que compta, el rànquing sencer de cada dia i els reptes d'un enllaç (`?dia=…` o `?escenari=…`, amb `&punts=…&segons=…`).
- `servidor/dies.json`: els boscos de la cursa del dia, un any sencer. Es refan amb `npm run dies`; el primer dia és a `PRIMER`, a `servidor/dia.js`.
- `src/comparteix.js`: la imatge i l'enllaç per compartir el resultat.
- `src/bots.js`: els rivals virtuals de quan es juga sol (rutes, estratègia, cansament i errors). `npm run bots` en simula curses per ajustar els nivells; els números són a dalt de tot de l'arxiu i a `rivals`, a `config.js`.
- Xat de les curses amb altres: tecla T durant la cursa (bombolla sobre el cap) i conversa a la sala. Passa pel servidor i no es desa.
- `src/musica.js`: la música de l'inici, sintetitzada amb codi. El volum i els pips del compte enrere són a `so`, a `config.js`.
- `src/portada-ca.jpg` (i `-es`, `-en`, `-sv`) i `src/icona.png`: imatges per als enllaços compartits i per a la pantalla d'inici del mòbil.
- `src/repeticio.js`: la repetició al mapa, amb tots els corredors alhora, a la pantalla de resultats.
- `src/vol.js`: el vol sobre el bosc, amb els traços de tots els corredors. Fa servir els mateixos temps i controls que `src/repeticio.js`; els arbres hi són imatges planes fetes a partir dels models (`impostors`, a `src/arbres.js`).
- `src/llocs.js`: models del pont, el mirador, la cabana i l'arbre gegant caigut. On van, i per on passa el rierol, ho decideix `LLOCS` i `RIERA` a `src/mon.js`, només amb la llavor; surten al mapa i els rivals virtuals els esquiven.
- `src/estacions.js`: primavera, estiu, tardor i hivern. Es tria al menú (o surt a l'atzar); a la cursa del dia i a les curses amb altres surt de la data o de l'hora de sortida, igual per a tothom. A l'hivern els llacs són gelats i s'hi passa per sobre, i neva en lloc de ploure (`neu` de `config.js`). Per provar-les: `?estacio=hivern`, i `&temps=neu` perquè nevi.
- `src/petjades.js`: les petjades a la neu, de tothom i de tota la partida. Quan neva es van tapant (`tapa`, a `neu` de `config.js`).
- `src/temps.js`: la pluja (la mateixa del Caçador de bolets). Plou en una de cada deu partides; es canvia a `pluja` de `config.js`, i `?temps=pluja` a l'adreça la força per provar-la.
- `src/xoc.js`: el cop i la queixa quan es topa amb un arbre, una roca o un altre corredor (cada queixa es fa nova, amb la veu del personatge), i la respiració quan es cansa, fets amb codi.
- `src/persona.js`: mostra les persones de `persones/*.glb` amb la llum del joc i barreja quiet, caminar, trotar i córrer segons la velocitat. Els moviments són gravacions reals (`eines/moviments.mjs`, `npm run moviments`); a sobre hi afegeix la inclinació, la mirada, el cansament i una gambada més llarga en córrer de pressa.
- `src/persona.js` també fa el cos del jugador en tercera persona (tecla V o menú de pausa; ajustos a `camera` i `persona` de `config.js`).
- `src/main.js`: partida, moviment i pantalles.
- `eines/tria.mjs`: prova 260 llavors, hi posa sortida i fites i calcula els punts segons la distància a la sortida, la distància als corriols i el tipus de lloc.

## Jugar amb altres

`npm run local` construeix el joc i engega el servidor de curses a http://localhost:8743. `npm run prova` el comprova amb jugadors simulats (uns 45 segons, amb el servidor engegat). Per provar-ho a mà n'hi ha prou amb dues pestanyes: cada una és un jugador.

Com va una cursa: algú la crea (nom i bosc) i en queda com a creador; els altres demanen entrar-hi i el creador els accepta o els rebutja; quan vol, la comença. Sortida alhora, amb 8 segons de compte enrere. Tothom pot marcar totes les fites. Guanya qui té més punts i, si hi ha empat, qui torna abans; qui no torna a la sortida queda al final. S'acaba quan tothom ha arribat, o 3 minuts després del temps límit. Jugar sol no fa servir el servidor de curses.

- `servidor/index.js`: Cloudflare Workers amb dos Durable Objects. `Llista` té les curses obertes i `Cursa` és una sala. El servidor porta el rellotge, comprova que ningú corri més del compte ni marqui una fita de lluny, i calcula la classificació.
- `src/normes.js`: el que comparteixen joc i servidor (punts, colors, màxim de jugadors, noms no permesos).
- `src/xarxa.js`: la connexió, que es refà sola, i la clau secreta que permet tornar a la cursa.
- `src/multi.js`: pantalles i els altres corredors. Cada jugador envia la posició 5 cops per segon si es mou; els altres es dibuixen amb un quart de segon de retard perquè el moviment sigui suau.
- `wrangler.jsonc`: configuració de Cloudflare. `npm run publica` construeix el joc i el publica a https://orientacio.orientacio.workers.dev (cal haver fet `npx wrangler login`). Publicar talla un moment les connexions: millor quan no hi hagi cap cursa.
- `persones/*.webp`: retrats dels quatre personatges. La dessuadora es pinta del color de cada jugador, i hi porta el logo del joc (`src/logo.svg`).

## Llacs

Cada escenari té tres llacs, un de gros, un de mitjà i un de petit: `llacs:[[x, z, nivell]]` a `src/escenaris.js`. Són clots naturals plens fins a un nivell, lluny de fites i corriols. `npm run llacs` els torna a triar (les mides són a `MIDES`, a `eines/llacs.mjs`); cal fer-ho després de `npm run escenaris`. La riba i la fondària es calculen a `src/mon.js` i l’aigua es pinta a `src/aigua.js`. El reflex és aproximat: el cel de debò i una panoràmica d’arbres.

## Crèdits

- Sons: [sons/CREDITS.md](sons/CREDITS.md)
- Textures: [tex/CREDITS.md](tex/CREDITS.md)
- Models i moviments de persones: [persones/CREDITS.md](persones/CREDITS.md)
