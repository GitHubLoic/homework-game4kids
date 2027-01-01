// Un univers : les mots, les dessins et les régions d'une même aventure. Les exercices n'en connaissent aucun, ils passent par U.
// Pour en ajouter un : js/univers/<id>.js avec UNIVERS.<id> = { … } et les mêmes clés qu'ici (tests/univers.cjs le vérifie),
// css/univers/<id>.css dont les règles commencent par [data-univers="<id>"], puis les deux lignes dans index.html.
// Clés facultatives, absentes ici : choses, recolte, exemples, conjugaison, problemes et remettre remplacent ce qui parle de la mer dans les exercices (voir dinos.js).
// Les cinq mondes gardent le même « id » partout : c'est lui qui porte les étoiles, donc on ne les perd pas en changeant d'univers.
const UNIVERS = {
  iles: {
    id: 'iles', nom: 'Les Îles Magiques', emoji: '🏝️', resume: 'Un bateau, cinq mers et des trésors',

    // --- Dessins ---
    mondes: WORLDS,
    courts: CHART_LABELS, // le nom de chaque monde sur la carte
    zones: ZONES, // un décor par étape
    zoneFin: TREASURE_ZONE,
    sols: LANDS,
    image: (id) => `assets/marine/${id}.webp`, // le monde sur la carte, dans le décor et sous chaque réponse
    coffre: { ferme: 'assets/marine/chest-closed.webp', ouvert: 'assets/marine/chest-open.webp' },
    route: chartScenery, // le chemin dessiné sur la carte
    decor: ['⛵', '🏝️', '🐠', '⭐', '🐚', '🧭', '🌊'],
    fin: '🏝️', // la dernière étape, en haut du voyage
    icone: 'anchor', // un des dessins de nauticalIcon
    objet: '🐚', // ce que l'on compte en maternelle
    // ce que l'enfant décore, et qui se déplace jusqu'à sa réponse : [réglage, nom, forme du choix, valeurs]
    personnage: {
      dessin: boatSVG,
      defaut: { hull: '#e63946', sail: '#ffffff', pattern: 'rayures' },
      reglages: [['pattern', 'Voile', 'chips', BOAT_OPTIONS.pattern], ['hull', 'Coque', 'swatches', BOAT_OPTIONS.hull], ['sail', 'Tissu', 'swatches', BOAT_OPTIONS.sail]],
    },

    // --- Mots des consignes : ils sont dits par les professeurs, toute phrase nouvelle est donc à enregistrer ---
    va: 'navigue vers',
    laBonne: 'la bonne île',
    la: 'l’île', // « choisis l’île », « l’île qui… », « l’île où… »
    quelle: 'quelle île',
    surQuelle: 'sur quelle île',
    ta: 'ton île',
    surTa: 'sur ton île',
    surUne: 'sur une île',
    chaque: 'chaque île',
    les: 'les îles',
    numero: (n) => `Île ${n}`,
    enChemin: (n) => `Le bateau navigue vers l’île ${n}.`,
    oups: OOPS,

    // charger des dizaines et des unités
    charge: (n) => `Charge exactement ${n} cubes dans la cale, puis lève l’ancre !`,
    dansTa: 'Dans ta cale',
    plein: 'La cale est pleine !',
    pleinDizaines: 'La cale est pleine de dizaines !',
    enlever: 'Touche un bloc dans la cale pour l’enlever.',
    valider: 'Lever l’ancre ⚓',
    signe: '⚓', // au bout des autres boutons de validation

    // ranger des nombres, placer un nombre sur la droite
    ranger: (grand) => (grand ? 'Allume les lanternes : touche les bouées du plus GRAND au plus petit !' : 'Allume les lanternes : touche les bouées du plus petit au plus grand !'),
    lanterne: '🏮',
    placer: (n) => `Place la bouée sur le nombre ${n}.`,
    cache: 'Quel nombre se cache sous la bouée ?',
    repere: '🛟',
    reculer: 'Reculer la bouée d’un trait',
    avancer: 'Avancer la bouée d’un trait',

    // programmer un trajet
    trajet: {
      consigne: 'Prépare le trajet du bateau jusqu’au trésor, puis touche Partir !',
      bloque: 'Le bateau a touché un rocher ou le bord de la carte. Suis le trajet avec ton doigt.',
      court: 'Le bateau s’est arrêté avant le trésor. Suis le trajet avec ton doigt.',
      tourne: 'Quand il tourne, le bateau reste sur la même case.',
      partir: 'Partir ⚓', obstacle: '🪨', but: '💰', mobile: '⛵',
    },

    // compter en maternelle
    objets: (n) => plural(n, 'coquillage'),
    compter: 'Combien de coquillages ? Touche les coquillages pour compter.',
    compterAide: (n) => `Touche chaque coquillage une seule fois. Le dernier nombre dit combien il y en a : ${n}.`,
    compterDebut: 'Touche un coquillage pour commencer.',
    aCompter: 'Coquillage à compter',
    compte: (n) => `Coquillage compté : ${n}`,
    lesObjets: 'Coquillages à compter',
    prepare: (n) => `Prépare ${plural(n, 'coquillage')} dans le bateau. Touche les places pour les remplir.`,
    modele: 'Remplis une place pour chaque coquillage du modèle.',
    lesPlaces: 'Les places du bateau',
    vide: 'Le bateau est vide.',
    dedans: (n) => `${plural(n, 'coquillage')} dans le bateau.`,

    // --- Écrans ---
    accueil: {
      sousTitre: 'Un bateau, cinq mers et plein de trésors.<br>Apprendre devient une aventure !',
      atelier: 'L’ATELIER DU CAPITAINE', atelierTexte: 'Choisis ton équipage et personnalise ton aventure.',
      enfant: 'Le capitaine, c’est toi', personnage: 'Ton navire', depart: 'Larguer les amarres !', heros: 'tropical',
      lettres: 'L’île des lettres', nombres: 'Le trésor à compter', nombresTexte: 'Je compte les coquillages',
      reponses: 'Un bouton lit les îles à voix haute', deuxReponses: 'Dans les exercices avec des îles', phrase: 'Le petit bateau avance sur la mer.',
      collection: 'Je mets 4 coquillages dans le bateau',
    },
    carte: {
      nom: 'Carte des mers', retour: 'Retour à la carte des mers', titre: 'Les Îles <span>Magiques</span>', bonjour: (nom) => `Ahoy ${nom || 'moussaillon'} !`,
      sens: 'Départ au niveau 1, puis on remonte les îles ↑', mondes: 'Carte des cinq mers', bulle: 'En route,<br>capitaine !',
      cap: (nom) => `Cap sur ${nom} !`, ferme: 'Cette mer est encore fermée. Termine la mer d’avant pour l’ouvrir !',
    },
    voyage: {
      escale: 'L’escale', reussie: 'Escale réussie', quitter: 'Tu devras recommencer cette mer.', suite: 'On met les voiles ! ⛵', versFin: 'Vers l’île au trésor ! 🏝️', pause: 'Je continue ⚓',
    },
    tresor: {
      etape: 'L’île au trésor', consigne: 'Touche le coffre pour l’ouvrir 👇', ouvrir: 'Ouvrir le coffre', prof: 'Le trésor est là ! Vas-y, ouvre-le !',
      dit: 'Te voilà sur l’île au trésor ! Touche le coffre pour l’ouvrir !', nouveau: 'Nouvelle mer ouverte', toutFini: 'Tu as exploré toutes les mers ! Capitaine !', carte: 'Carte des mers 🗺️',
    },
  },
};
