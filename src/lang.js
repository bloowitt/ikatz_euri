// Every text in the game, in every language. The browser's language decides which is shown, unless the player picks one; English is the fallback.
// To add a language, copy a block, translate it and add its name to NAMES. To try one, open the game with ?lang=es (or ca, eu, fr...).
export const NAMES = { en: 'English', es: 'Español', ca: 'Català', eu: 'Euskara', fr: 'Français', de: 'Deutsch', it: 'Italiano', pt: 'Português' };
export const TEXT = {
  en: {
    theEnd: 'The end', meowButton: 'Meow', meowDoor: "It's closed! Maybe if we meow loud enough...",
    hallway: 'Hallway', entrance: 'Entrance hall', living: 'Living room', balcony: 'Balcony', toilet: 'Toilet', kitchen: 'Kitchen', bedroom: 'Bedroom', bureau: 'Bureau',
    cannotReach: 'I cannot get there, but I know someone who can!', findEuri: "My brother Euri. Let's find him!",
    tooHigh: "It's Euri! He's too high up. Maybe if I push that box...",
    needKey: "It's locked! I need to find the key.", haveKey: "It's locked! But I have the key.",
    closed: 'Closed', unlock: 'Unlock', locked: 'Locked: find the key', pounceKey: 'Jump, then X to pounce!', pounceTouch: 'Jump, then Pounce!',
    space: 'Space', walk: 'walk', jump: 'jump', pounce: 'pounce', getDown: 'get down', useDoor: 'go through a door', meow: 'meow', switchCat: 'switch cat', pause: 'pause',
    catNap: 'Cat nap', resume: 'Keep going', again: 'Start again', skip: 'Skip', musicOn: 'Music on', musicOff: 'Music off', fxOn: 'FX on', fxOff: 'FX off', auto: 'Language: automatic', language: 'Language',
    swapButton: 'Swap', pounceButton: 'Pounce', jumpButton: 'Jump', left: 'Left', right: 'Right', about: 'Ikatz and Euri, a platform game',
  },
  es: {
    theEnd: 'Fin', meowButton: 'Miau', meowDoor: '¡Está cerrada! Quizá si maullamos bien fuerte...',
    hallway: 'Pasillo', entrance: 'Recibidor', living: 'Salón', balcony: 'Balcón', toilet: 'Baño', kitchen: 'Cocina', bedroom: 'Dormitorio', bureau: 'Despacho',
    cannotReach: 'Yo no llego, ¡pero conozco a alguien que sí!', findEuri: 'Mi hermano Euri. ¡Vamos a buscarlo!',
    tooHigh: '¡Es Euri! Está demasiado alto. Quizá si empujo esa caja...',
    needKey: '¡Está cerrado con llave! Tengo que encontrarla.', haveKey: '¡Está cerrado con llave! Pero la tengo yo.',
    closed: 'Cerrado', unlock: 'Abrir', locked: 'Cerrado: busca la llave', pounceKey: '¡Salta y pulsa X para abalanzarte!', pounceTouch: '¡Salta y abalánzate!',
    space: 'Espacio', walk: 'andar', jump: 'saltar', pounce: 'abalanzarse', getDown: 'bajar', useDoor: 'cruzar una puerta', meow: 'maullar', switchCat: 'cambiar de gato', pause: 'pausa',
    catNap: 'Siesta gatuna', resume: 'Seguir', again: 'Empezar de nuevo', skip: 'Saltar escena', musicOn: 'Con música', musicOff: 'Sin música', fxOn: 'Con FX', fxOff: 'Sin FX', auto: 'Idioma: automático', language: 'Idioma',
    swapButton: 'Cambiar', pounceButton: 'Atacar', jumpButton: 'Saltar', left: 'Izquierda', right: 'Derecha', about: 'Ikatz y Euri, un juego de plataformas',
  },
  ca: {
    theEnd: 'Fi', meowButton: 'Mèu', meowDoor: 'Està tancada! Potser si miolem ben fort...',
    hallway: 'Passadís', entrance: 'Rebedor', living: 'Sala d’estar', balcony: 'Balcó', toilet: 'Lavabo', kitchen: 'Cuina', bedroom: 'Dormitori', bureau: 'Despatx',
    cannotReach: 'Jo no hi arribo, però conec algú que sí!', findEuri: 'El meu germà Euri. Anem a buscar-lo!',
    tooHigh: 'És l’Euri! És massa amunt. Potser si empenyo aquella caixa...',
    needKey: 'Està tancat amb clau! He de trobar-la.', haveKey: 'Està tancat amb clau! Però la tinc jo.',
    closed: 'Tancat', unlock: 'Obrir', locked: 'Tancat: busca la clau', pounceKey: 'Salta i prem X per abraonar-te!', pounceTouch: 'Salta i abraona’t!',
    space: 'Espai', walk: 'caminar', jump: 'saltar', pounce: 'abraonar-se', getDown: 'baixar', useDoor: 'travessar una porta', meow: 'miolar', switchCat: 'canviar de gat', pause: 'pausa',
    catNap: 'Migdiada de gat', resume: 'Continuar', again: 'Tornar a començar', skip: 'Saltar escena', musicOn: 'Amb música', musicOff: 'Sense música', fxOn: 'Amb FX', fxOff: 'Sense FX', auto: 'Idioma: automàtic', language: 'Idioma',
    swapButton: 'Canviar', pounceButton: 'Atacar', jumpButton: 'Saltar', left: 'Esquerra', right: 'Dreta', about: 'Ikatz i Euri, un joc de plataformes',
  },
  eu: {
    theEnd: 'Amaiera', meowButton: 'Miau', meowDoor: 'Itxita dago! Agian ozen miau egiten badugu...',
    hallway: 'Korridorea', entrance: 'Sarrera', living: 'Egongela', balcony: 'Balkoia', toilet: 'Komuna', kitchen: 'Sukaldea', bedroom: 'Logela', bureau: 'Bulegoa',
    cannotReach: 'Ni ez naiz hara iristen, baina badakit nor iristen den!', findEuri: 'Nire anaia Euri. Goazen haren bila!',
    tooHigh: 'Euri da! Altuegi dago. Agian kutxa hori bultzatzen badut...',
    needKey: 'Giltzatuta dago! Giltza aurkitu behar dut.', haveKey: 'Giltzatuta dago! Baina nik daukat giltza.',
    closed: 'Itxita', unlock: 'Ireki', locked: 'Giltzatuta: aurkitu giltza', pounceKey: 'Egin salto, eta sakatu X oldartzeko!', pounceTouch: 'Egin salto eta oldartu!',
    space: 'Zuriunea', walk: 'ibili', jump: 'salto egin', pounce: 'oldartu', getDown: 'jaitsi', useDoor: 'atetik pasatu', meow: 'miau egin', switchCat: 'katuz aldatu', pause: 'pausatu',
    catNap: 'Katu-siesta', resume: 'Jarraitu', again: 'Berriro hasi', skip: 'Eszena saltatu', musicOn: 'Musika: bai', musicOff: 'Musika: ez', fxOn: 'FX: bai', fxOff: 'FX: ez', auto: 'Hizkuntza: automatikoa', language: 'Hizkuntza',
    swapButton: 'Aldatu', pounceButton: 'Oldartu', jumpButton: 'Salto', left: 'Ezkerra', right: 'Eskuina', about: 'Ikatz eta Euri, plataforma-joko bat',
  },
  fr: {
    theEnd: 'Fin', meowButton: 'Miaou', meowDoor: 'C’est fermé ! Peut-être que si on miaule assez fort...',
    hallway: 'Couloir', entrance: 'Entrée', living: 'Salon', balcony: 'Balcon', toilet: 'Toilettes', kitchen: 'Cuisine', bedroom: 'Chambre', bureau: 'Bureau',
    cannotReach: 'Je n’y arrive pas, mais je connais quelqu’un qui peut !', findEuri: 'Mon frère Euri. Allons le chercher !',
    tooHigh: 'C’est Euri ! Il est trop haut. Peut-être que si je pousse ce carton...',
    needKey: 'C’est fermé à clé ! Je dois trouver la clé.', haveKey: 'C’est fermé à clé ! Mais j’ai la clé.',
    closed: 'Fermé', unlock: 'Ouvrir', locked: 'Fermé : trouve la clé', pounceKey: 'Saute, puis X pour bondir !', pounceTouch: 'Saute, puis bondis !',
    space: 'Espace', walk: 'marcher', jump: 'sauter', pounce: 'bondir', getDown: 'descendre', useDoor: 'passer une porte', meow: 'miauler', switchCat: 'changer de chat', pause: 'pause',
    catNap: 'Sieste de chat', resume: 'Continuer', again: 'Recommencer', skip: 'Passer', musicOn: 'Musique activée', musicOff: 'Musique coupée', fxOn: 'FX activés', fxOff: 'FX coupés', auto: 'Langue : automatique', language: 'Langue',
    swapButton: 'Changer', pounceButton: 'Bondir', jumpButton: 'Sauter', left: 'Gauche', right: 'Droite', about: 'Ikatz et Euri, un jeu de plateforme',
  },
  de: {
    theEnd: 'Ende', meowButton: 'Miau', meowDoor: 'Sie ist zu! Vielleicht, wenn wir laut genug miauen ...',
    hallway: 'Flur', entrance: 'Eingang', living: 'Wohnzimmer', balcony: 'Balkon', toilet: 'Bad', kitchen: 'Küche', bedroom: 'Schlafzimmer', bureau: 'Arbeitszimmer',
    cannotReach: 'Ich komme da nicht hoch, aber ich kenne jemanden, der es kann!', findEuri: 'Mein Bruder Euri. Suchen wir ihn!',
    tooHigh: 'Da ist Euri! Er ist zu hoch oben. Vielleicht, wenn ich den Karton schiebe ...',
    needKey: 'Abgeschlossen! Ich muss den Schlüssel finden.', haveKey: 'Abgeschlossen! Aber ich habe den Schlüssel.',
    closed: 'Geschlossen', unlock: 'Aufschließen', locked: 'Abgeschlossen: finde den Schlüssel', pounceKey: 'Springen, dann X zum Angreifen!', pounceTouch: 'Springen, dann angreifen!',
    space: 'Leertaste', walk: 'laufen', jump: 'springen', pounce: 'angreifen', getDown: 'heruntersteigen', useDoor: 'durch eine Tür gehen', meow: 'miauen', switchCat: 'Katze wechseln', pause: 'Pause',
    catNap: 'Katzenschläfchen', resume: 'Weiter', again: 'Neu beginnen', skip: 'Überspringen', musicOn: 'Musik an', musicOff: 'Musik aus', fxOn: 'FX an', fxOff: 'FX aus', auto: 'Sprache: automatisch', language: 'Sprache',
    swapButton: 'Wechseln', pounceButton: 'Angriff', jumpButton: 'Sprung', left: 'Links', right: 'Rechts', about: 'Ikatz und Euri, ein Plattformspiel',
  },
  it: {
    theEnd: 'Fine', meowButton: 'Miao', meowDoor: 'È chiusa! Forse se miagoliamo abbastanza forte...',
    hallway: 'Corridoio', entrance: 'Ingresso', living: 'Soggiorno', balcony: 'Balcone', toilet: 'Bagno', kitchen: 'Cucina', bedroom: 'Camera da letto', bureau: 'Studio',
    cannotReach: 'Io non ci arrivo, ma conosco qualcuno che può farcela!', findEuri: 'Mio fratello Euri. Andiamo a cercarlo!',
    tooHigh: 'È Euri! È troppo in alto. Forse se spingo quella scatola...',
    needKey: 'È chiuso a chiave! Devo trovare la chiave.', haveKey: 'È chiuso a chiave! Ma la chiave ce l’ho io.',
    closed: 'Chiuso', unlock: 'Apri', locked: 'Chiuso: trova la chiave', pounceKey: 'Salta, poi X per balzare!', pounceTouch: 'Salta, poi balza!',
    space: 'Spazio', walk: 'camminare', jump: 'saltare', pounce: 'balzare', getDown: 'scendere', useDoor: 'attraversare una porta', meow: 'miagolare', switchCat: 'cambiare gatto', pause: 'pausa',
    catNap: 'Pisolino da gatto', resume: 'Continua', again: 'Ricomincia', skip: 'Salta scena', musicOn: 'Musica attiva', musicOff: 'Musica spenta', fxOn: 'FX attivi', fxOff: 'FX spenti', auto: 'Lingua: automatica', language: 'Lingua',
    swapButton: 'Cambia', pounceButton: 'Balza', jumpButton: 'Salta', left: 'Sinistra', right: 'Destra', about: 'Ikatz ed Euri, un gioco a piattaforme',
  },
  pt: {
    theEnd: 'Fim', meowButton: 'Miau', meowDoor: 'Está fechada! Talvez se miarmos bem alto...',
    hallway: 'Corredor', entrance: 'Entrada', living: 'Sala de estar', balcony: 'Varanda', toilet: 'Casa de banho', kitchen: 'Cozinha', bedroom: 'Quarto', bureau: 'Escritório',
    cannotReach: 'Eu não chego lá, mas conheço alguém que chega!', findEuri: 'O meu irmão Euri. Vamos procurá-lo!',
    tooHigh: 'É o Euri! Está alto demais. Talvez se eu empurrar aquela caixa...',
    needKey: 'Está trancado! Tenho de encontrar a chave.', haveKey: 'Está trancado! Mas eu tenho a chave.',
    closed: 'Fechado', unlock: 'Abrir', locked: 'Trancado: encontra a chave', pounceKey: 'Salta e carrega em X para atacar!', pounceTouch: 'Salta e depois ataca!',
    space: 'Espaço', walk: 'andar', jump: 'saltar', pounce: 'atacar', getDown: 'descer', useDoor: 'passar por uma porta', meow: 'miar', switchCat: 'trocar de gato', pause: 'pausa',
    catNap: 'Sesta de gato', resume: 'Continuar', again: 'Recomeçar', skip: 'Saltar cena', musicOn: 'Com música', musicOff: 'Sem música', fxOn: 'Com FX', fxOff: 'Sem FX', auto: 'Idioma: automático', language: 'Idioma',
    swapButton: 'Trocar', pounceButton: 'Atacar', jumpButton: 'Saltar', left: 'Esquerda', right: 'Direita', about: 'Ikatz e Euri, um jogo de plataformas',
  },
};

// The first of the reader's languages that we have: 'es-MX' finds 'es'.
export const pick = wanted => wanted.map(l => l.toLowerCase().split(/[-_]/)[0]).find(l => Object.hasOwn(TEXT, l)) ?? 'en';
let lang = 'en';
export const setLang = l => { lang = l; };
export const t = key => TEXT[lang][key] ?? TEXT.en[key] ?? key;

// Fill in the page: data-t is an element's text, data-label its accessible name.
export function translatePage(chosen = '') {
  lang = pick([new URLSearchParams(location.search).get('lang') ?? '', chosen, ...(navigator.languages ?? [navigator.language ?? ''])]);
  document.documentElement.lang = lang;
  for (const e of document.querySelectorAll('[data-t]')) e.textContent = t(e.dataset.t);
  for (const e of document.querySelectorAll('[data-label]')) e.setAttribute('aria-label', t(e.dataset.label));
}
