// L'univers des dinosaures. Les clés sont expliquées dans iles.js.
// Les repas remplacent les îles : le dino marche jusqu'à la réponse et la mange.

// Un dessin local par émoji de cet univers, pour qu'il soit le même sur tous les appareils
Object.assign(STORY_PICTURES, {
  '🥚': '../dinosaurs/egg', '🦕': '../dinosaurs/1f995', '🌋': '../dinosaurs/1f30b', '🌿': '../dinosaurs/1f33f', '🐾': '../dinosaurs/1f43e',
  '🦎': '../dinosaurs/1f98e', '🐍': '../dinosaurs/1f40d',
});

// La couleur choisie est obtenue en tournant les teintes du dessin vert : une seule image à charger.
const DINO_HUES = { '#76c51f': 0, '#1fc5a0': 80, '#5b8df0': 135, '#b678ea': 180, '#f08a5d': 295 };
// Une image HTML et non un <image> SVG : Safari n'applique pas toujours les filtres dans un SVG.
function dinoHTML({ body }, cls = '') {
  return `<span class="boat-svg dino-svg ${cls}" aria-hidden="true"><img src="assets/dinosaurs/dino.webp" alt="" width="640" height="640" draggable="false" style="filter:hue-rotate(${DINO_HUES[body] || 0}deg)"></span>`;
}

// Un décor : le ciel [haut, bas], le sol [au loin, devant]. Ces couleurs teintent le décor de la région à chaque étape.
const dinoZone = (sky1, sky2, ground1, ground2, land = 'grass') => ({ sky: [sky1, sky2], sea: [ground1, ground2], land });

UNIVERS.dinos = {
  id: 'dinos', nom: 'Le Monde des Dinos', emoji: '🦕', resume: 'Un dino, cinq régions et des œufs',

  // --- Dessins ---
  mondes: [
    {
      id: 'tropical', name: 'La Vallée des Dinos', emoji: '🌿',
      reward: '🌿', rewardName: 'la feuille magique',
      c1: '#3f8f3a', c2: '#c6ef7e', accent: '#ffd166',
      decor: ['🌿', '🦕', '🥚', '🌺', '🌳', '🐾'],
      steps: ['La clairière aux œufs', 'Le sentier des tricératops', 'Le grand diplodocus', 'Les fougères géantes', 'Les empreintes mystérieuses', 'Le nid des petits dinos'],
    },
    {
      id: 'pirates', name: 'Les Volcans Dorés', emoji: '🌋',
      reward: '💎', rewardName: 'le cristal du volcan',
      c1: '#a8482a', c2: '#ffcf8a', accent: '#ffcb47',
      decor: ['🌋', '🔥', '💎', '🥚', '🌿', '🐾'],
      steps: ['Le volcan endormi', 'La grotte aux cristaux', 'Les rochers dorés', 'La montagne qui fume', 'Le pont de pierre', 'Le volcan aux trésors'],
    },
    {
      id: 'ice', name: 'La Forêt des Géants', emoji: '🌳',
      reward: '🌸', rewardName: 'la fleur des géants',
      c1: '#1f6b4a', c2: '#a7dc9a', accent: '#ffd166',
      decor: ['🌳', '🌲', '🌿', '🦕', '🌸', '🦋'],
      steps: ['Le grand séquoia', 'Les pas du stégosaure', 'La forêt des lianes', 'Le passage des fougères', 'Le grand rocher', 'La clairière enchantée'],
    },
    {
      id: 'candy', name: 'Le Canyon des Fossiles', emoji: '🦴',
      reward: '🦴', rewardName: 'le fossile doré',
      c1: '#b5602f', c2: '#ffd7a0', accent: '#fff176',
      decor: ['🦴', '🐾', '☀️', '🥚', '🦕', '🌿'],
      steps: ['Le petit canyon', 'Les traces dans le sable', 'La falaise aux fossiles', 'Le rocher des lézards', 'Les pierres arc-en-ciel', 'La découverte du fossile'],
    },
    {
      id: 'stars', name: 'Le Volcan des Étoiles', emoji: '🌙',
      reward: '🌟', rewardName: 'l’étoile des dinos',
      c1: '#14204a', c2: '#5a5fb0', accent: '#ffd23f',
      decor: ['🌙', '⭐', '✨', '🌋', '🥚', '🌠'],
      steps: ['Le coucher du soleil', 'Les lucioles de la forêt', 'Le dino sous la lune', 'Les empreintes étoilées', 'Le volcan lumineux', 'Le grand nid des étoiles'],
    },
  ],
  courts: { tropical: 'La Vallée', pirates: 'Les Volcans', ice: 'La Forêt', candy: 'Les Fossiles', stars: 'Les Étoiles' },
  zones: {
    tropical: [
      dinoZone('#8fe0ff', '#eaffd0', '#b8f06a', '#5fb52e'), dinoZone('#ffe08a', '#fff6cf', '#c8e85a', '#8aa82c'), dinoZone('#9fd0ff', '#e2f5ff', '#8fe08a', '#2f9a55'),
      dinoZone('#a5f0c0', '#eaffe0', '#6fd060', '#1f7a3f'), dinoZone('#ffc9a0', '#fff0dc', '#d6d06a', '#9a7a35'), dinoZone('#ffb6d0', '#fff0f5', '#b6e87a', '#5a9f3a'),
    ],
    pirates: [
      dinoZone('#ffcf9a', '#fff0d8', '#e8c070', '#a8602f', 'rock'), dinoZone('#8f7ad0', '#d8c8ff', '#9a80c0', '#4a3878', 'rock'), dinoZone('#ffd65a', '#fff3c0', '#f0b840', '#b57a20', 'rock'),
      dinoZone('#a8a0a8', '#e8dcd8', '#a88070', '#5f4038', 'rock'), dinoZone('#9ac8e8', '#e8f4ff', '#c0a890', '#75604a', 'rock'), dinoZone('#ff8a5a', '#ffd6a0', '#f07038', '#8f2f1f', 'rock'),
    ],
    ice: [
      dinoZone('#7fd0c0', '#d8f8e8', '#5fb87a', '#1f6a45'), dinoZone('#c8e890', '#f4ffd8', '#8fc850', '#3f7a2a'), dinoZone('#4fa88a', '#b8e8c8', '#3f9068', '#134a38'),
      dinoZone('#a0e8a0', '#e8ffe0', '#58c058', '#1f703a'), dinoZone('#a8c0d0', '#e8f0f4', '#80a088', '#3f5a50'), dinoZone('#d8a8f0', '#f8e8ff', '#90d0a0', '#4a7a80'),
    ],
    candy: [
      dinoZone('#ffd0a0', '#fff0dc', '#f0b070', '#b86838', 'sand'), dinoZone('#ffe4a0', '#fff8dc', '#f8d890', '#c89848', 'sand'), dinoZone('#ffb088', '#ffe4d0', '#e08850', '#984828', 'sand'),
      dinoZone('#c8e8a0', '#f4ffd8', '#d8b868', '#8a7030', 'sand'), dinoZone('#c0b0ff', '#ffd8f0', '#ffc890', '#d07098', 'sand'), dinoZone('#ffc840', '#fff0b0', '#f0a848', '#a85a20', 'sand'),
    ],
    stars: [
      dinoZone('#ff7b54', '#ffd56b', '#9d4edd', '#4a1f78', 'night'), dinoZone('#3a7050', '#6fa870', '#2f6048', '#10302a', 'night'), dinoZone('#3d5a90', '#8098d0', '#304880', '#101a40', 'night'),
      dinoZone('#5a3f98', '#9a80d8', '#48358a', '#1a1040', 'night'), dinoZone('#7a3f90', '#e07ab0', '#5a2f80', '#240c40', 'night'), dinoZone('#2c4ab0', '#80a8f0', '#2a3f98', '#0c1448', 'night'),
    ],
  },
  zoneFin: dinoZone('#ffc93f', '#fff0b0', '#c8f06a', '#5fae2e'),
  sols: {
    grass: { g1: '#c9f25c', g2: '#5fae2e', top: '#6cc04a' },
    rock: { g1: '#d8a878', g2: '#8a5038', top: '#a8603a' },
    sand: { g1: '#ffe8a3', g2: '#e0a85a', top: '#d08a48' },
    night: { g1: '#7a80c0', g2: '#343a78', top: '#2f6a6a' },
  },
  image: (id) => `assets/dinosaurs/${id}.webp`, // sous les réponses, dinos.css met un repas
  coffre: { ferme: 'assets/dinosaurs/chest-closed.webp', ouvert: 'assets/dinosaurs/chest-open.webp' },
  route: chartScenery,
  decor: ['🌿', '🌋', '🦕', '🥚', '🌳', '🐾', '🌺'],
  fin: '🌋',
  icone: 'star',
  objet: '🥚',
  personnage: {
    dessin: dinoHTML,
    defaut: { body: '#76c51f' },
    reglages: [['body', 'Couleur', 'swatches', Object.keys(DINO_HUES)]],
  },

  // --- Mots des consignes ---
  va: 'va vers',
  laBonne: 'le bon repas',
  la: 'le repas',
  quelle: 'quel repas',
  surQuelle: 'sur quel repas',
  ta: 'ton repas',
  surTa: 'sur ton repas',
  surUne: 'sur un repas',
  chaque: 'chaque réponse', // « lis chaque repas » n'aurait pas de sens
  les: 'les repas',
  numero: (n) => `Repas ${n}`,
  enChemin: (n) => `Le dino marche vers le repas ${n}.`,
  oups: ['Essaie un autre repas 😉', 'Presque ! Regarde bien 👀', 'Pas grave, réessaie !', 'Hmm… pas ce repas-là !'],
  remettre: 'Touche les mots dans l’ordre pour écrire la phrase de l’image !',

  charge: (n) => `Mets exactement ${n} cubes dans le panier, puis touche En route !`,
  dansTa: 'Dans ton panier',
  plein: 'Le panier est plein !',
  pleinDizaines: 'Le panier est plein de dizaines !',
  enlever: 'Touche un bloc dans le panier pour l’enlever.',
  valider: 'En route ! 🐾',
  signe: '🐾',

  ranger: (grand) => (grand ? 'Touche les nombres du plus GRAND au plus petit !' : 'Touche les nombres du plus petit au plus grand !'),
  lanterne: '🥚',
  placer: (n) => `Place le dino sur le nombre ${n}.`,
  cache: 'Quel nombre se cache sous le dino ?',
  repere: '🦕',
  reculer: 'Reculer le dino d’un trait',
  avancer: 'Avancer le dino d’un trait',

  trajet: {
    consigne: 'Prépare le trajet du dino jusqu’au trésor, puis touche Partir !',
    bloque: 'Le dino a touché un rocher ou le bord de la carte. Suis le trajet avec ton doigt.',
    court: 'Le dino s’est arrêté avant le trésor. Suis le trajet avec ton doigt.',
    tourne: 'Quand il tourne, le dino reste sur la même case.',
    partir: 'Partir 🐾', obstacle: '🪨', but: '💰', mobile: '🦕',
  },

  // les exemples des réglages
  exemples: {
    coffre: 'Mettre 47 cubes dans le panier', coffre100: 'Mettre 265 cubes dans le panier', droite: 'Quel nombre se cache sous le dino ?',
    position: 'Qu’y a-t-il au-dessus du volcan ?', tableau: 'Combien de lézards a-t-on vus ?', petitCompte: 'Je touche chaque œuf, puis je choisis le nombre',
  },
  // ce que disent les exercices à la place du bateau et des marins
  conjugaison: { être: 'dans la forêt', regarder: 'le volcan', parler: 'au dino' },
  problemes: {
    dorment: { text: (a, b) => `Dans la forêt, il y a ${a} dinos. ${b} dinos dorment. Combien de dinos sont réveillés ?` },
    // « petits » et non « œufs » : le nombre est enregistré à part, la liaison manquerait
    chaque: { text: (a, b) => `Il y a ${a} nids. Dans chaque nid, il y a ${b} petits. Combien y a-t-il de petits en tout ?`, why: 'Il y a le même nombre dans chaque nid : c’est une multiplication.' },
  },

  objets: (n) => plural(n, 'œuf'),
  compter: 'Combien d’œufs ? Touche les œufs pour compter.',
  compterAide: (n) => `Touche chaque œuf une seule fois. Le dernier nombre dit combien il y en a : ${n}.`,
  compterDebut: 'Touche un œuf pour commencer.',
  aCompter: 'Œuf à compter',
  compte: (n) => `Œuf compté : ${n}`,
  lesObjets: 'Œufs à compter',
  prepare: (n) => `Prépare ${plural(n, 'œuf')} dans le nid. Touche les places pour les remplir.`,
  modele: 'Remplis une place pour chaque œuf du modèle.',
  lesPlaces: 'Les places du nid',
  vide: 'Le nid est vide.',
  dedans: (n) => `${plural(n, 'œuf')} dans le nid.`,

  // se repérer dans une grille, lire un tableau : sans ces clés, les images seraient celles de la mer
  choses: [['🌋', 'du volcan'], ['🥚', 'de l’œuf'], ['🦕', 'du dino'], ['🌳', 'de l’arbre'], ['🦴', 'de l’os'], ['🌸', 'de la fleur'], ['🐢', 'de la tortue'], ['🦋', 'du papillon'], ['🗝️', 'de la clé']],
  recolte: { quoi: [['🦎', 'lézards'], ['🦋', 'papillons'], ['🐍', 'serpents'], ['🦕', 'dinos']], fait: 'vus', un: 'animal' }, // au masculin : « a-t-on vus »

  // --- Écrans ---
  accueil: {
    sousTitre: 'Un petit dino, cinq régions et plein de trésors.<br>Apprendre devient une aventure !',
    atelier: 'LE NID DE DÉPART', atelierTexte: 'Choisis la couleur de ton dino et ton compagnon d’aventure.',
    enfant: 'Qui part à l’aventure ?', personnage: 'Ton dino', depart: 'Partir à l’aventure !', heros: 'tropical',
    lettres: 'La vallée des lettres', nombres: 'Les œufs à compter', nombresTexte: 'Je compte les œufs',
    reponses: 'Un bouton lit les réponses à voix haute', deuxReponses: 'Dans les exercices avec des repas', phrase: 'Le petit dino marche dans la forêt.',
    collection: 'Je mets 4 œufs dans le nid',
  },
  carte: {
    nom: 'Carte des dinos', retour: 'Retour à la carte des dinos', titre: 'Le Monde <span>des Dinos</span>', bonjour: (nom) => `Bonjour${nom ? ` ${nom}` : ''} !`,
    sens: 'Départ au niveau 1, puis on suit le chemin ↑', mondes: 'Carte des cinq régions', bulle: 'C’est<br>parti !',
    cap: (nom) => `Prochaine étape : ${nom}`, ferme: 'Cette région est encore fermée. Termine la région d’avant pour l’ouvrir !',
  },
  voyage: {
    escale: 'L’étape', reussie: 'Étape réussie', quitter: 'Tu devras recommencer cette région.', suite: 'On continue ! 🐾', versFin: 'Vers le trésor ! 🌋', pause: 'Je continue 🐾',
  },
  tresor: {
    etape: 'La grotte au trésor', consigne: 'Touche le coffre pour l’ouvrir 👇', ouvrir: 'Ouvrir le coffre', prof: 'Le trésor est là ! Vas-y, ouvre-le !',
    dit: 'Le trésor est là ! Touche le coffre pour l’ouvrir !', nouveau: 'Nouvelle région ouverte', toutFini: 'Tu as exploré toutes les régions ! Bravo !', carte: 'Carte des dinos 🗺️',
  },
};
