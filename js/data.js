// Contenu pédagogique et univers du jeu « Les Îles Magiques »

// Options pour personnaliser le bateau
const BOAT_OPTIONS = {
  hull: ['#e63946', '#3a86ff', '#ffb703', '#2ec4b6', '#a06cd5', '#ff70a6'],
  sail: ['#ffffff', '#ffd6e8', '#fff3b0', '#caf0f8', '#d8f3dc', '#e7c6ff'],
  pattern: [['rayures', 'Rayures'], ['pois', 'Pois'], ['coeur', 'Cœur'], ['etoile', 'Étoile'], ['uni', 'Uni']],
};

const STEPS_PER_WORLD = 6;

const WORLDS = [
  {
    id: 'tropical', name: 'Les Îles Tropicales', emoji: '🏝️',
    reward: '🐚', rewardName: 'le coquillage magique',
    c1: '#0077b6', c2: '#48cae4', accent: '#ffd166',
    decor: ['🏝️', '🐠', '🌴', '🐚', '🐬', '🌺'],
    steps: ['La lagune turquoise', 'L’île aux perroquets', 'La plage des tortues', 'La baie des dauphins', 'L’île du volcan', 'Le récif de corail'],
  },
  {
    id: 'pirates', name: 'La Mer des Pirates', emoji: '🏴‍☠️',
    reward: '💰', rewardName: 'le trésor des pirates',
    c1: '#1d3557', c2: '#457b9d', accent: '#ffcb47',
    decor: ['🏴‍☠️', '⚓', '🗺️', '🦜', '💰', '🧭'],
    steps: ['Le port des pirates', 'L’île du crâne', 'La crique des sirènes', 'Le bateau fantôme', 'La tempête', 'L’île au trésor perdu'],
  },
  {
    id: 'ice', name: 'Les Îles de Glace', emoji: '🧊',
    reward: '💎', rewardName: 'le diamant des glaces',
    c1: '#3d7ea6', c2: '#bde0fe', accent: '#ffd166',
    decor: ['🧊', '❄️', '🐧', '⛄', '🐻‍❄️', '🏔️'],
    steps: ['La banquise', 'L’île des pingouins', 'Les icebergs géants', 'La baie des phoques', 'Les aurores boréales', 'Le château de glace'],
  },
  {
    id: 'candy', name: 'L’Archipel des Bonbons', emoji: '🍭',
    reward: '🧁', rewardName: 'le gâteau arc-en-ciel',
    c1: '#c2185b', c2: '#ffb3d9', accent: '#fff176',
    decor: ['🍭', '🍬', '🧁', '🍩', '🍫', '🍓'],
    steps: ['La mer de sirop', 'L’île en biscuit', 'Le lagon de chocolat', 'Les îles sucettes', 'La montagne de glace', 'L’île gâteau'],
  },
  {
    id: 'stars', name: 'La Mer des Étoiles', emoji: '🌙',
    reward: '🌟', rewardName: 'l’étoile filante',
    c1: '#0b0d2b', c2: '#4a3a9a', accent: '#ffd23f',
    decor: ['🌙', '⭐', '✨', '🌠', '🪐', '🦉'],
    steps: ['Le coucher de soleil', 'La mer de nuit', 'Les îles lucioles', 'La lune sur l’eau', 'La pluie d’étoiles', 'L’île de la lune'],
  },
];

// --- Lecture : phrases construites « sujet + action » ---
const SUBJECTS = [
  { sg: 'le chat', pl: 'chats', e: '🐱' },
  { sg: 'le chien', pl: 'chiens', e: '🐶' },
  { sg: 'la souris', pl: 'souris', e: '🐭' },
  { sg: 'le lapin', pl: 'lapins', e: '🐰' },
  { sg: 'la vache', pl: 'vaches', e: '🐮' },
  { sg: 'le cochon', pl: 'cochons', e: '🐷' },
  { sg: 'le singe', pl: 'singes', e: '🐵' },
  { sg: 'la grenouille', pl: 'grenouilles', e: '🐸' },
  { sg: 'le lion', pl: 'lions', e: '🦁' },
  { sg: 'l’ours', pl: 'ours', e: '🐻' },
  { sg: 'le poussin', pl: 'poussins', e: '🐥' },
  { sg: 'le panda', pl: 'pandas', e: '🐼' },
  { sg: 'le renard', pl: 'renards', e: '🦊' },
  { sg: 'la tortue', pl: 'tortues', e: '🐢' },
  { sg: 'le pingouin', pl: 'pingouins', e: '🐧' },
];

const ACTIONS = [
  { sg: 'mange une pomme', pl: 'mangent une pomme', e: '🍎' },
  { sg: 'mange une banane', pl: 'mangent une banane', e: '🍌' },
  { sg: 'mange une carotte', pl: 'mangent une carotte', e: '🥕' },
  { sg: 'mange un gâteau', pl: 'mangent un gâteau', e: '🍰' },
  { sg: 'mange une glace', pl: 'mangent une glace', e: '🍦' },
  { sg: 'joue au ballon', pl: 'jouent au ballon', e: '⚽' },
  { sg: 'lit un livre', pl: 'lisent un livre', e: '📖' },
  { sg: 'dort dans le lit', pl: 'dorment dans le lit', e: '🛏️' },
  { sg: 'boit du lait', pl: 'boivent du lait', e: '🥛' },
  { sg: 'porte un chapeau', pl: 'portent un chapeau', e: '🎩' },
  { sg: 'fait du vélo', pl: 'font du vélo', e: '🚲' },
  { sg: 'regarde la lune', pl: 'regardent la lune', e: '🌙' },
  { sg: 'tient une fleur', pl: 'tiennent une fleur', e: '🌸' },
  { sg: 'joue de la guitare', pl: 'jouent de la guitare', e: '🎸' },
  { sg: 'est dans la voiture', pl: 'sont dans la voiture', e: '🚗' },
  { sg: 'est sous la pluie', pl: 'sont sous la pluie', e: '🌧️' },
];

const NUM_WORDS = { 2: 'deux', 3: 'trois' };

// --- Lecture : image -> mot (avec mots « pièges » qui se ressemblent) ---
// [image, bon mot, piège 1, piège 2]
const WORDS = [
  ['🐟', 'poisson', 'boisson', 'poussin'],
  ['🏠', 'maison', 'raison', 'moisson'],
  ['🐑', 'mouton', 'bouton', 'melon'],
  ['🐱', 'chat', 'chou', 'rat'],
  ['🐭', 'souris', 'sourire', 'soupir'],
  ['🚂', 'train', 'trois', 'trou'],
  ['🌙', 'lune', 'lime', 'plume'],
  ['🪶', 'plume', 'prune', 'lune'],
  ['🦊', 'renard', 'canard', 'regard'],
  ['🦆', 'canard', 'cadeau', 'renard'],
  ['🎁', 'cadeau', 'gâteau', 'bateau'],
  ['🎂', 'gâteau', 'bateau', 'râteau'],
  ['⛵', 'bateau', 'chapeau', 'gâteau'],
  ['🎩', 'chapeau', 'château', 'chameau'],
  ['🏰', 'château', 'chapeau', 'chameau'],
  ['🐪', 'chameau', 'chapeau', 'marteau'],
  ['🔨', 'marteau', 'manteau', 'moineau'],
  ['🧥', 'manteau', 'marteau', 'moineau'],
  ['🍎', 'pomme', 'gomme', 'homme'],
  ['⚽', 'ballon', 'balai', 'salon'],
  ['🐸', 'grenouille', 'citrouille', 'chatouille'],
  ['🎃', 'citrouille', 'grenouille', 'chatouille'],
  ['🦁', 'lion', 'lit', 'lapin'],
  ['🐰', 'lapin', 'sapin', 'lutin'],
  ['🌲', 'sapin', 'lapin', 'savon'],
  ['🧼', 'savon', 'salon', 'sapin'],
  ['🐝', 'abeille', 'oreille', 'bouteille'],
  ['👂', 'oreille', 'abeille', 'orteil'],
  ['🐌', 'escargot', 'haricot', 'escalier'],
  ['🌹', 'rose', 'robe', 'ruse'],
  ['👗', 'robe', 'rose', 'rame'],
  ['🐄', 'vache', 'vase', 'tache'],
  ['🐢', 'tortue', 'tartine', 'voiture'],
  ['🚗', 'voiture', 'tortue', 'vautour'],
  ['☀️', 'soleil', 'sommeil', 'oreille'],
  ['🍓', 'fraise', 'frise', 'braise'],
  ['🐻', 'ours', 'four', 'tour'],
  ['🐵', 'singe', 'linge', 'songe'],
  ['📖', 'livre', 'lièvre', 'litre'],
  ['🦋', 'papillon', 'pavillon', 'paillasson'],
  ['🔑', 'clé', 'blé', 'clou'],
  ['🧀', 'fromage', 'plumage', 'garage'],
  ['🐔', 'poule', 'boule', 'pelle'],
];

const BRAVO = ['Bravo {name} !', 'Super !', 'Génial !', 'Trop fort !', 'Waouh !', 'Magnifique !', 'Bien joué {name} !', 'Incroyable !'];

const OOPS = ['Oups ! Des rochers ! Essaie une autre île 😉', 'Presque ! Regarde bien 👀', 'Pas grave, réessaie !', 'Hmm… pas cette île-là !'];

// --- Répliques du professeur ({prof} : son nom, {catch} : sa phrase fétiche) ---
const PROF = {
  hello: ['Bonjour{name} ! Je suis {prof}. Je t’accompagne pendant tout le voyage !'],
  map: ['Choisis une mer{name}, je viens avec toi !', 'On part à l’aventure{name} ? Moi, je viens !', 'Quelle mer allons-nous explorer aujourd’hui ?'],
  start: ['C’est parti{name} ! Je suis là si tu as besoin.', 'En avant, moussaillon ! Je te donnerai un coup de tentacule.'],
  cheer: ['Tu vas y arriver, je le sais !', 'Prends ton temps, on n’est pas pressés.', 'Touche 💡 et je te donne un indice !', 'Se tromper, c’est comme ça qu’on apprend !'],
  bravo: ['Continue comme ça !', 'Quel cerveau !', 'Tu en sais, des choses !', '{catch}', '{catch}'],
  treasure: ['Tu as réussi tout le voyage ! Quelle aventure ! {catch}'],
};
const profLine = (key) => pick(PROF[key]).replace('{name}', S.name ? ` ${S.name}` : '')
  .replace('{prof}', curProf().intro).replace('{catch}', curProf().catch);

// --- Mots du jour : mots-outils à lire tous les jours ---
// Liste par défaut (modifiable par le parent sur l'écran d'accueil)
const DAILY_WORDS = 'le un de être il avoir et à son se dans je elle ce ne qui du en faire dire au pour';

// Pour chaque mot : des mots « pièges » qui se ressemblent (aucun ne convient dans les phrases)
// et des phrases à trou ([phrase avec ___, image])
const WORD_BANK = {
  le: { near: ['la', 'les', 'de'], sentences: [['Je vois ___ chat.', '🐱'], ['___ chien court vite.', '🐶']] },
  un: { near: ['une', 'on', 'nu'], sentences: [['Il y a ___ ballon.', '⚽'], ['Papa mange ___ gâteau.', '🍰']] },
  de: { near: ['le', 'des', 'du'], sentences: [['Je joue ___ la guitare.', '🎸'], ['Le jus ___ pomme est bon.', '🍎']] },
  être: { near: ['tête', 'entre', 'était'], sentences: [['Je veux ___ une princesse.', '👸'], ['Il faut ___ sage.', '😇']] },
  il: { near: ['elle', 'le', 'ils'], sentences: [['___ mange une pomme.', '👦🍎'], ['___ fait du vélo.', '👦🚲']] },
  avoir: { near: ['avion', 'avril', 'soir'], sentences: [['Je voudrais ___ un chat.', '🐱'], ['Tu vas ___ un cadeau.', '🎁']] },
  et: { near: ['est', 'en', 'te'], sentences: [['Je mange une pomme ___ une banane.', '🍎🍌'], ['Papa ___ maman dansent.', '👨👩']] },
  à: { near: ['a', 'la', 'au'], sentences: [['Je vais ___ l’école.', '🏫'], ['Il joue ___ la balle.', '⚾']] },
  son: { near: ['sont', 'sa', 'sans'], sentences: [['Léo prend ___ vélo.', '🚲'], ['Le chien mange ___ os.', '🦴']] },
  se: { near: ['ce', 'ses', 'je'], sentences: [['Le chat ___ lave.', '🐱🛁'], ['Il ___ cache sous le lit.', '🛏️']] },
  dans: { near: ['dent', 'danse', 'dame'], sentences: [['Le poisson est ___ l’eau.', '🐟'], ['Je dors ___ mon lit.', '🛏️']] },
  je: { near: ['jeu', 'le', 'ne'], sentences: [['___ mange une glace.', '🍦'], ['___ lis un livre.', '📖']] },
  elle: { near: ['il', 'belle', 'elles'], sentences: [['___ saute à la corde.', '👧'], ['___ lit un livre.', '👧📖']] },
  ce: { near: ['se', 'ne', 'que'], sentences: [['Regarde ___ bateau !', '⛵'], ['Je veux ___ gâteau !', '🎂']] },
  ne: { near: ['en', 'le', 'me'], sentences: [['Je ___ dors pas.', '😴'], ['Il ___ pleut pas.', '☀️']] },
  qui: { near: ['que', 'quoi', 'lui'], sentences: [['C’est Léo ___ chante.', '🎤'], ['Le chat ___ dort est gris.', '😺']] },
  du: { near: ['de', 'des', 'dur'], sentences: [['Je bois ___ lait.', '🥛'], ['Il mange ___ pain.', '🍞']] },
  en: { near: ['ne', 'an', 'un'], sentences: [['Je vais ___ vacances.', '🏖️'], ['Il part ___ bateau.', '⛵']] },
  faire: { near: ['fera', 'frère', 'lire'], sentences: [['Je veux ___ du vélo.', '🚲'], ['Il va ___ un gâteau.', '🎂']] },
  dire: { near: ['dira', 'rire', 'dure'], sentences: [['Il faut ___ merci.', '🙏'], ['Je vais ___ bonjour.', '👋']] },
  au: { near: ['eau', 'un', 'ou'], sentences: [['Je vais ___ parc.', '🌳'], ['Il joue ___ ballon.', '⚽']] },
  pour: { near: ['pou', 'jour', 'pur'], sentences: [['C’est un cadeau ___ toi.', '🎁'], ['Je mange ___ grandir.', '💪']] },
};

// Mots qui se prononcent pareil : jamais proposés ensemble quand on écoute le mot
const HOMOPHONES = [['se', 'ce', 'ses', 'ces'], ['et', 'est'], ['à', 'a'], ['son', 'sont'], ['au', 'eau', 'aux'], ['du', 'dû'], ['il', 'ils'], ['elle', 'elles'], ['en', 'an']];

// --- Singulier / pluriel (CE1) ---
// g : genre (pour un/une, le/la) ; pl : pluriel (avec les pluriels en -x) ; bad : pluriel « piège » mal écrit
const NOUNS = [
  { sg: 'pomme', pl: 'pommes', g: 'f', e: '🍎' },
  { sg: 'ballon', pl: 'ballons', g: 'm', e: '⚽' },
  { sg: 'fleur', pl: 'fleurs', g: 'f', e: '🌸' },
  { sg: 'étoile', pl: 'étoiles', g: 'f', e: '⭐' },
  { sg: 'voiture', pl: 'voitures', g: 'f', e: '🚗' },
  { sg: 'livre', pl: 'livres', g: 'm', e: '📖' },
  { sg: 'poisson', pl: 'poissons', g: 'm', e: '🐟' },
  { sg: 'papillon', pl: 'papillons', g: 'm', e: '🦋' },
  { sg: 'maison', pl: 'maisons', g: 'f', e: '🏠' },
  { sg: 'banane', pl: 'bananes', g: 'f', e: '🍌' },
  { sg: 'crayon', pl: 'crayons', g: 'm', e: '✏️' },
  { sg: 'chien', pl: 'chiens', g: 'm', e: '🐶' },
  { sg: 'tortue', pl: 'tortues', g: 'f', e: '🐢' },
  { sg: 'bateau', pl: 'bateaux', bad: 'bateaus', g: 'm', e: '⛵' },
  { sg: 'gâteau', pl: 'gâteaux', bad: 'gâteaus', g: 'm', e: '🍰' },
  { sg: 'chapeau', pl: 'chapeaux', bad: 'chapeaus', g: 'm', e: '🎩' },
  { sg: 'cadeau', pl: 'cadeaux', bad: 'cadeaus', g: 'm', e: '🎁' },
  { sg: 'oiseau', pl: 'oiseaux', bad: 'oiseaus', g: 'm', e: '🐦' },
  { sg: 'souris', pl: 'souris', g: 'f', e: '🐭' },
];

// --- Nature des mots (CE1) : déterminant, nom commun, verbe ---
// Chaque mot est suivi de sa nature : d déterminant, n nom commun, v verbe (avec son infinitif),
// a adjectif, p nom propre, r pronom, o mot invariable. Chaque nom commun a son déterminant.
const GRAMMAR_SENTENCES = [
  'Le/d chat/n mange/v:manger une/d souris/n',
  'La/d maîtresse/n lit/v:lire une/d histoire/n',
  'Mon/d frère/n range/v:ranger sa/d chambre/n',
  'Les/d enfants/n jouent/v:jouer dans/o la/d cour/n',
  'Un/d oiseau/n chante/v:chanter sur/o la/d branche/n',
  'Le/d petit/a chien/n dort/v:dormir',
  'Léo/p regarde/v:regarder les/d étoiles/n',
  'Ma/d sœur/n dessine/v:dessiner un/d château/n',
  'Le/d pirate/n cherche/v:chercher un/d trésor/n',
  'Des/d poissons/n nagent/v:nager sous/o le/d bateau/n',
  'Elle/r porte/v:porter une/d robe/n bleue/a',
  'Le/d jardinier/n arrose/v:arroser ses/d fleurs/n',
  'La/d tortue/n avance/v:avancer lentement/o',
  'Nous/r chantons/v:chanter une/d chanson/n',
  'L’/d ours/n aime/v:aimer le/d miel/n',
  'Mon/d papa/n prépare/v:préparer un/d gâteau/n',
  'Le/d vent/n pousse/v:pousser les/d nuages/n',
  'Zoé/p caresse/v:caresser le/d lapin/n blanc/a',
  'Mes/d amis/n arrivent/v:arriver demain/o',
  'Le/d facteur/n apporte/v:apporter une/d lettre/n',
  'La/d vieille/a sorcière/n prépare/v:préparer une/d potion/n',
  'Tu/r fermes/v:fermer la/d porte/n',
  'Mon/d cousin/n a/v:avoir un/d vélo/n rouge/a',
  'La/d mer/n est/v:être calme/a',
  'Cet/d élève/n écrit/v:écrire dans/o son/d cahier/n',
  'Les/d pompiers/n sauvent/v:sauver le/d chaton/n',
  'Lina/p attrape/v:attraper le/d ballon/n',
  'Ce/d garçon/n court/v:courir vite/o',
];

// --- Réglages pédagogiques : activités réglables et réglages conseillés par classe ---
// [nom, exemple] ; fréquences : 0 jamais, 1 parfois, 2 souvent, 3 à chaque voyage
const ACTIVITIES = {
  lecture: {
    ecouteMot: ['Écouter un mot du jour', 'J’entends « dans », je trouve le mot écrit'],
    phraseTrou: ['Phrase à trou', 'Le poisson est ___ l’eau (mots du jour)'],
    mot: ['Associer un mot à une image', '🎩 : chapeau, château ou chameau ?'],
    phrase: ['Comprendre une phrase', 'Je lis, je choisis la bonne image'],
    ordreMots: ['Remettre une phrase en ordre', 'une / mange / Le chat / pomme'],
    indices: ['Singulier ou pluriel', 'Les fleurs : pluriel, grâce à « les » et au « s »'],
    trouveNature: ['Trouver le verbe, le nom, le déterminant', 'Trouve le verbe de la phrase'],
    natureMot: ['Nature du mot souligné', 'Déterminant, nom commun ou verbe ?'],
    conjugue: ['Conjuguer un verbe', 'Nous ___ au ballon : joue, jouez ou jouons ?'],
    infinitif: ['Trouver l’infinitif', 'Ils chantent : c’est le verbe chanter'],
    jumelles: ['Lettres jumelles', 'b ou d, p ou b : bain ou daim ?'],
    syllabe: ['Lire des syllabes', 'J’entends « pou » : pou, bou ou dou ?'],
    sonMot: ['Les lettres d’un son', '🐭 souris : j’entends « ou »'],
    dictee: ['Écrire un mot entendu', 'l, u, n, e : lune'],
    bonneLettre: ['Choisir la bonne écriture', 'Un poi___on : s ou ss ?'],
    accord: ['Accorder l’adjectif', 'Des ___ fleurs : petit, petites… ?'],
    typePhrase: ['Phrases et ponctuation', 'Où vas-tu ___ : un point ou un point d’interrogation ?'],
    vocabulaire: ['Contraires, familles, intrus', 'Le contraire de grand, c’est petit'],
    alphabet: ['L’ordre alphabétique', 'Quel mot vient en premier dans le dictionnaire ?'],
    texte: ['Comprendre un petit texte', 'Je lis une histoire et je réponds à une question'],
  },
  maths: {
    dizaines: ['Représenter un nombre', '47 : quelles barres, quels cubes ?'],
    blocs: ['Compter dizaines et unités', '4 barres et 7 cubes = 47'],
    coffre: ['Construire un nombre', 'Charger 47 cubes dans la cale'],
    ordre: ['Ranger des nombres', 'Du plus petit au plus grand'],
    calcul: ['Calcul mental', '36 + 10, 8 + 7, 45 − 3…'],
    centaines: ['Lire les centaines', '2 centaines, 6 dizaines et 5 unités = 265'],
    lettres: ['Nombres en lettres', 'deux cent soixante-cinq = 265'],
    coffre100: ['Construire avec des centaines', 'Charger 265 cubes dans la cale'],
    fois: ['Tables de multiplication', '3 × 5 : 3 paquets de 5'],
    probleme: ['Petits problèmes', 'Il y a 12 poissons, 5 s’échappent. Combien en reste-t-il ?'],
    heure: ['Lire l’heure', '3 heures et demie sur l’horloge'],
    monnaie: ['Payer avec des euros', 'Payer 17 euros avec des pièces et des billets'],
    bourse: ['Compter et rendre la monnaie', 'Je donne 10 euros, ça coûte 7 euros'],
    duree: ['Moments et durées', 'Combien de temps passe entre les deux horloges ?'],
    comparer: ['Comparer deux nombres', '47 &lt; 53'],
    droite: ['La droite graduée', 'Quel nombre se cache sous la bouée ?'],
    rang: ['Rangs et suites', 'Le quatrième animal ; 5, 10, 15…'],
    decompose: ['Décomposer un nombre', '47 = 40 + 7'],
    trou: ['Égalités à trou', '7 + ? = 12'],
    doubles: ['Doubles et moitiés', 'Le double de 7, la moitié de 20'],
    posee: ['Poser une opération', '47 + 38 en colonnes'],
    fraction: ['Les fractions', 'Trois quarts d’un disque'],
    mesure: ['Longueurs et masses', 'Une trousse mesure 20 cm'],
    forme: ['Figures et solides', 'Carré, triangle, cube, boule…'],
    position: ['Se repérer', 'Qu’y a-t-il au-dessus du bateau ?'],
    trajet: ['Programmer un trajet', 'Avancer, tourner à droite, avancer'],
    tableau: ['Tableaux et diagrammes', 'Combien de crabes a-t-on pêchés ?'],
  },
};

// En maternelle (MS, GS), d'autres activités : l'enfant ne lit pas encore
const ACTIVITIES_MATERNELLE = {
  lecture: {
    petiteLettre: ['Première lettre en majuscule', 'J’entends « po… » de pomme, je trouve P'],
    petitePaire: ['Première lettre en minuscule', 'J’entends « po… » de pomme, je trouve p'],
  },
  maths: {
    petitCompte: ['Compter une collection', 'Je touche chaque coquillage, puis je choisis le nombre'],
    petiteCollection: ['Construire une collection', 'Je mets 4 coquillages dans le bateau'],
  },
};
// Les niveaux de l'accueil : [nom, classes qu'il contient, la première par défaut]
const STAGES = {
  maternelle: ['Maternelle', ['MS', 'GS']],
  cp: ['CP', ['CP']],
  ce1: ['CE1', ['CE1']],
};

const LEVEL_PRESETS = {
  MS: { steps: 4, nmax: 5, choices: 2, freq: { petiteLettre: 2, petitePaire: 0, petitCompte: 2, petiteCollection: 2 } },
  GS: { steps: 6, nmax: 10, choices: 3, freq: { petiteLettre: 2, petitePaire: 2, petitCompte: 2, petiteCollection: 2 } },
  CP: {
    steps: 6, rounds: 3, natures: ['d', 'n', 'v'],
    nmax: 59, hmax: 199, choices: 3, ops: ['+', '-'], calcMax: 20, carry: true,
    tables: ['2', '5', '10'], clock: 0, euros: 10, cents: false, tenses: ['present'], fractions: 'simples', jumelles: ['bd', 'pb'], regles: ['s', 'm'], sons: 'simples',
    freq: {
      ecouteMot: 3, phraseTrou: 3, mot: 1, phrase: 1, ordreMots: 1, indices: 0, trouveNature: 0, natureMot: 0, conjugue: 1,
      infinitif: 0, jumelles: 0, syllabe: 2, sonMot: 2, dictee: 2, bonneLettre: 1, accord: 1, typePhrase: 1, vocabulaire: 1, alphabet: 1, texte: 1,
      dizaines: 1, blocs: 1, coffre: 1, ordre: 1, calcul: 1, centaines: 0, lettres: 0, coffre100: 0,
      fois: 1, probleme: 2, heure: 1, monnaie: 1, bourse: 1, duree: 1, comparer: 1, droite: 1, rang: 1, decompose: 1, trou: 2,
      doubles: 1, posee: 0, fraction: 0, mesure: 1, forme: 1, position: 1, trajet: 1, tableau: 1,
    },
  },
  CE1: {
    steps: 6, rounds: 3, natures: ['d', 'n', 'v', 'a'],
    nmax: 99, hmax: 999, choices: 4, ops: ['+', '-'], calcMax: 100, carry: true,
    // on commence doucement ; le parent ajoute le reste du programme (toutes les tables, quarts d'heure, centimes, autres temps)
    tables: ['2', '3', '4', '5', '10'], clock: 30, euros: 20, cents: false, tenses: ['present'], fractions: 'simples', jumelles: ['bd', 'pb'], regles: ['s', 'm', 'c', 'g', 'muette'], sons: 'tous',
    freq: {
      ecouteMot: 3, phraseTrou: 2, mot: 1, phrase: 1, ordreMots: 1, indices: 2, trouveNature: 3, natureMot: 2, conjugue: 3,
      infinitif: 1, jumelles: 0, syllabe: 1, sonMot: 1, dictee: 2, bonneLettre: 2, accord: 2, typePhrase: 1, vocabulaire: 1, alphabet: 1, texte: 2,
      dizaines: 1, blocs: 1, coffre: 1, ordre: 1, calcul: 1, centaines: 1, lettres: 1, coffre100: 1,
      fois: 2, probleme: 2, heure: 2, monnaie: 2, bourse: 1, duree: 1, comparer: 1, droite: 1, rang: 1, decompose: 1, trou: 2,
      doubles: 2, posee: 2, fraction: 1, mesure: 1, forme: 1, position: 1, trajet: 1, tableau: 1,
    },
  },
};
