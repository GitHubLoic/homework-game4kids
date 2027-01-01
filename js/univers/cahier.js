// Le cahier de classe : un univers calme et prévisible, sans trajet, sans décor animé ni fête.
// Il garde les exercices, les aides et le carnet des autres univers, mais remplace la carte des mondes par une séance
// en quatre temps, toujours les mêmes : un enfant que l'imprévu inquiète sait d'avance ce qui va se passer.

// Les mondes n'apparaissent pas ici : ils gardent leur identifiant, car c'est lui qui porte les étoiles gagnées ailleurs.
const CAHIER_PAGES = [['tropical', 'bleue', '#2f5d8c'], ['pirates', 'rouge', '#a8483f'], ['ice', 'verte', '#3f7a55'], ['candy', 'violette', '#6f558f'], ['stars', 'jaune', '#94701b']];
const CAHIER_FEUILLE = { sky: ['#fffef8', '#fffef8'], sea: ['#fffef8', '#fffef8'], land: 'page', tops: ['✏️'], items: [] };

function couvertureSVG({ couverture, etiquette }, cls = '') {
  const motif = {
    uni: '',
    rayures: '<path d="M34 118h64M34 128h64M34 138h64" stroke="#fff" stroke-width="4" opacity=".7"/>',
    carreaux: '<path d="M40 112v34M54 112v34M68 112v34M82 112v34M30 120h72M30 134h72" stroke="#fff" stroke-width="3" opacity=".7"/>',
    etoile: '<path d="m66 108 6 13 14 2-10 10 2 14-12-7-12 7 2-14-10-10 14-2Z" fill="#fff" opacity=".85"/>',
  }[etiquette] || '';
  return `<svg class="boat-svg ${cls}" viewBox="0 0 130 170" aria-hidden="true"><rect x="14" y="8" width="104" height="154" rx="8" fill="#fffef8" stroke="#23405f" stroke-width="4"/>
    <rect x="10" y="6" width="102" height="154" rx="8" fill="${couverture}" stroke="#23405f" stroke-width="4"/><path d="M24 7v152" stroke="#23405f" stroke-width="3" opacity=".5"/>
    <rect x="36" y="34" width="62" height="44" rx="5" fill="#fffef8" stroke="#23405f" stroke-width="3"/><path d="M44 50h46M44 63h30" stroke="#8fb0cc" stroke-width="4" stroke-linecap="round"/>${motif}</svg>`;
}

UNIVERS.cahier = {
  id: 'cahier', nom: 'Cahier de classe', emoji: '📓', resume: 'Une séance calme, toujours dans le même ordre',
  calme: true,

  // --- Dessins ---
  mondes: CAHIER_PAGES.map(([id, couleur, c]) => ({
    id, name: `La page ${couleur}`, emoji: '📄', reward: '🔖', rewardName: 'un marque-page', c1: c, c2: c, accent: '#f2c14e',
    decor: ['✏️'], steps: ['Première page', 'Deuxième page', 'Troisième page', 'Quatrième page', 'Cinquième page', 'Sixième page'],
  })),
  courts: Object.fromEntries(CAHIER_PAGES.map(([id, couleur]) => [id, `Page ${couleur}`])),
  zones: Object.fromEntries(CAHIER_PAGES.map(([id]) => [id, Array(6).fill(CAHIER_FEUILLE)])),
  zoneFin: CAHIER_FEUILLE,
  sols: { page: { g1: '#fffef8', g2: '#fffef8', top: '#fffef8' } },
  image: () => 'assets/cahier/cahier.svg',
  coffre: { ferme: 'assets/cahier/cahier.svg', ouvert: 'assets/cahier/cahier.svg' },
  route: () => '',
  decor: ['✏️'],
  fin: '✓',
  icone: 'check',
  objet: '🖍️',
  personnage: {
    dessin: couvertureSVG,
    defaut: { couverture: '#2f5d8c', etiquette: 'uni' },
    reglages: [
      ['etiquette', 'Motif', 'chips', [['uni', 'Uni'], ['rayures', 'Rayures'], ['carreaux', 'Carreaux'], ['etoile', 'Étoile']]],
      ['couverture', 'Couleur', 'swatches', ['#2f5d8c', '#a8483f', '#3f7a55', '#6f558f', '#c9932b', '#4a5560']],
    ],
  },

  // --- Mots des consignes ---
  va: 'choisis',
  laBonne: 'la bonne étiquette',
  la: 'l’étiquette',
  quelle: 'quelle étiquette',
  surQuelle: 'sur quelle étiquette',
  ta: 'ton étiquette',
  surTa: 'sur ton étiquette',
  surUne: 'sur une étiquette',
  chaque: 'chaque étiquette',
  les: 'les étiquettes',
  numero: (n) => `Étiquette ${n}`,
  enChemin: (n) => `Étiquette ${n} choisie.`,
  oups: ['Presque ! Regarde bien 👀', 'Pas grave, réessaie !', 'Regarde encore, prends ton temps.', 'Tu peux demander de l’aide.'],
  remettre: 'Touche les mots dans l’ordre pour écrire la phrase de l’image !',
  pret: 'C’est prêt !',

  charge: (n) => `Mets exactement ${n} cubes dans la boîte, puis touche « C’est prêt ! »`,
  dansTa: 'Dans ta boîte',
  plein: 'La boîte est pleine !',
  pleinDizaines: 'La boîte est pleine de dizaines !',
  enlever: 'Touche un bloc dans la boîte pour l’enlever.',
  valider: 'C’est prêt !',

  ranger: (grand) => (grand ? 'Touche les nombres du plus GRAND au plus petit !' : 'Touche les nombres du plus petit au plus grand !'),
  lanterne: '',
  placer: (n) => `Place le repère sur le nombre ${n}.`,
  cache: 'Quel nombre se cache sous le repère ?',
  repere: '📍',
  reculer: 'Reculer le repère d’un trait',
  avancer: 'Avancer le repère d’un trait',

  trajet: {
    consigne: 'Prépare le trajet du crayon jusqu’à la maison, puis touche Partir !',
    bloque: 'Le crayon a touché une case noire ou le bord. Suis le trajet avec ton doigt.',
    court: 'Le crayon s’est arrêté avant la maison. Suis le trajet avec ton doigt.',
    tourne: 'Quand il tourne, le crayon reste sur la même case.',
    partir: 'Partir', obstacle: '⬛', but: '🏠', mobile: '✏️',
  },

  // se repérer dans une grille, lire un tableau
  choses: [['🐱', 'du chat'], ['🐶', 'du chien'], ['🍎', 'de la pomme'], ['🚗', 'de la voiture'], ['⚽', 'du ballon'], ['🎁', 'du cadeau'], ['🌸', 'de la fleur'], ['🎩', 'du chapeau'], ['🔑', 'de la clé']],
  recolte: { quoi: [['✏️', 'crayons'], ['📖', 'livres'], ['⚽', 'ballons'], ['🎁', 'cadeaux']], fait: 'comptés', un: 'objet' },

  objets: (n) => plural(n, 'crayon'),
  compter: 'Combien de crayons ? Touche les crayons pour compter.',
  compterAide: (n) => `Touche chaque crayon une seule fois. Le dernier nombre dit combien il y en a : ${n}.`,
  compterDebut: 'Touche un crayon pour commencer.',
  aCompter: 'Crayon à compter',
  compte: (n) => `Crayon compté : ${n}`,
  lesObjets: 'Crayons à compter',
  prepare: (n) => `Prépare ${plural(n, 'crayon')} dans la trousse. Touche les places pour les remplir.`,
  modele: 'Remplis une place pour chaque crayon du modèle.',
  lesPlaces: 'Les places de la trousse',
  vide: 'La trousse est vide.',
  dedans: (n) => `${plural(n, 'crayon')} dans la trousse.`,

  // --- Écrans ---
  accueil: {
    sousTitre: 'Un cahier, une séance courte, toujours dans le même ordre.<br>Tu prends le temps qu’il te faut.',
    atelier: 'MON CARTABLE', atelierTexte: 'Choisis ton cahier, ton professeur et tes réglages.',
    enfant: 'Ce cahier est à toi', personnage: 'Ton cahier', depart: 'Ouvrir mon cahier', heros: 'tropical',
    lettres: 'Les lettres', nombres: 'Les nombres', nombresTexte: 'Je compte les crayons',
    reponses: 'Un bouton lit les étiquettes à voix haute', deuxReponses: 'Dans les exercices avec des étiquettes', phrase: 'Le petit chat dort sur le tapis.',
    collection: 'Je mets 4 crayons dans la trousse',
  },
  carte: {
    nom: 'Ma séance', retour: 'Retour à ma séance', titre: 'Ma <span>séance</span>', bonjour: (nom) => `Bonjour${nom ? ` ${nom}` : ''} !`,
    sens: 'Quatre temps, toujours dans le même ordre', mondes: 'Ma séance', bulle: 'On commence<br>quand tu veux.',
    cap: (nom) => nom, ferme: 'Cette page s’ouvrira après la page d’avant.',
  },
  voyage: {
    escale: 'La page', reussie: 'Question terminée', quitter: 'Tu pourras reprendre quand tu veux.', suite: 'Question suivante', versFin: 'Voir la fin', pause: 'Je continue',
    moitie: 'Tu es à la moitié de ta séance !', reglages: 'La séance', longueur: 'Questions par séance',
  },
  tresor: {
    etape: 'La fin de la séance', consigne: 'Ouvre ton cahier', ouvrir: 'Ouvrir le cahier', prof: 'Ta page est remplie !',
    dit: 'Ta page est remplie !', nouveau: 'Nouvelle page', toutFini: 'Ton cahier est rempli !', carte: 'Ma séance',
  },

  // Tout ce que ce cahier fait dire en plus des exercices : outils/lister-phrases.js s'en sert pour les enregistrements
  phrases: [
    'Voici ta séance. D’abord, une question facile. Ensuite, tu regardes un exemple. Puis tu t’entraînes. À la fin, tu vois ce que tu as appris.',
    'Tu as trouvé !', 'Tu as cherché, et tu as trouvé !',
    'Lis la phrase. Cherche de qui on parle, combien ils sont, et ce qu’ils font.',
    'Voici la première lettre de ce mot.',
    'Relis le texte : la réponse est dedans, ou elle se devine.',
    'Écoute l’histoire, et imagine-la dans ta tête.',
    'Tu as pris le temps de chercher. C’est comme ça qu’on apprend.',
    'Chaque séance t’aide un peu plus.',
    'Tu peux raconter à quelqu’un ce que tu as appris.',
  ],
};

UNIVERS.cahier.ecrans = (() => {
  const TEMPS = [
    ['Je me rappelle', 'Une question facile'],
    ['Je regarde', 'La règle, avec un exemple'],
    ['Je m’entraîne', 'L’aide est toujours là'],
    ['Ce que j’ai appris aujourd’hui', 'On regarde le chemin parcouru'],
  ];
  const [PRESENTATION, TROUVE, CHERCHE, LIRE_PHRASE, PREMIERE_LETTRE, RELIRE, IMAGINER, ...ENCOURAGER] = UNIVERS.cahier.phrases;
  // Une séance arrêtée reste ouverte ici : l'enfant la reprend là où il en était
  let seance = null;

  const nomDe = (type) => (activities().lecture[type] || activities().maths[type] || [''])[0];
  const exempleDe = (type) => (activities().lecture[type] || activities().maths[type] || ['', ''])[1];
  const aujourdHui = () => cap(new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).replace(/ 1 /, ' 1er '));
  // le signe reste avec le mot qui le précède : seul en début de ligne, il gêne un lecteur débutant
  const colle = (t) => t.replace(/ (?=[?!:;»])/g, '\u00a0');
  const affiche = (t) => colle(esc(t.replace(/'/g, '’')));

  // --- Choisir la compétence ---
  // Sans la voix, on ne propose pas un exercice qui demande d'écouter
  const possibles = (matiere) => activityPool(matiere).filter((t) => canSpeak() || !ROOM_TYPES[t].play);
  const toutes = () => [...possibles('lecture'), ...possibles('maths')];
  function proposer() {
    const memoire = S.cahier || {};
    let choix = S.mode === 'mix' ? toutes() : possibles(S.mode);
    if (!choix.length) choix = toutes();
    if (!choix.length) return buildSequence(S.mode, 1)[0];
    if (choix.includes(memoire.propose)) return memoire.propose;
    // d'abord ce que le carnet conseille ; jamais deux fois de suite la même chose si on peut l'éviter
    const autres = choix.filter((t) => t !== memoire.dernier);
    const conseil = Carnet.week(Carnet.results(S)).filter((x) => x.status !== 'acquis').map((x) => x.type).find((t) => autres.includes(t));
    const propose = conseil || drawActivities(autres.length ? autres : choix, 1)[0];
    S.cahier = { ...memoire, propose }; // la proposition ne change pas chaque fois qu'on ouvre la page
    save();
    return propose;
  }
  // La question du premier temps vient de ce que l'enfant réussit le mieux : la séance commence par quelque chose de connu
  function rappeler(type) {
    const connues = Carnet.results(S).filter((x) => x.ok && x.type !== type && toutes().includes(x.type)).sort((a, b) => b.ok / b.n - a.ok / a.n || b.n - a.n);
    const connue = connues.find((x) => x.type !== (S.cahier || {}).rappel && x.status === 'acquis') || connues[0];
    if (connue) return { type: connue.type, connu: true };
    const faciles = isMaternelle() ? ['petitCompte', 'petiteLettre'] : ['mot', 'blocs', 'syllabe', 'calcul'];
    return { type: faciles.find((t) => t !== type && toutes().includes(t)) || type, connu: false };
  }
  function preparer(type, choisie = false) {
    const total = Aides.on('court') ? Math.min(3, S.ped.steps) : S.ped.steps;
    const rappel = rappeler(type);
    const [w] = U.mondes;
    const steps = [rappel.type, ...Array(total - 1).fill(type)].map((t) => ({ type: t, name: nomDe(t) }));
    seance = { type, rappel, choisie, temps: 0, regle: null, run: { w, steps, index: 0, stars: 0, busy: true, zone: U.zones[w.id][0], apres: trouve } };
  }

  // --- Ma séance ---
  function carte() {
    stopSpeaking();
    RUN = null;
    setTheme(null);
    document.getElementById('decor').innerHTML = '';
    const permis = new Set([...activityPool('lecture'), ...activityPool('maths')]);
    // un réglage changé entre-temps (matière coupée, nombre de questions) compte tout de suite, sauf pour une séance commencée
    if (!seance || (!seance.temps && !seance.choisie) || !permis.has(seance.type)) preparer(proposer());
    else if (!seance.temps) preparer(seance.type, true);
    const { type, rappel, temps, choisie } = seance;
    const petit = isMaternelle();
    const n = seance.run.steps.length;
    const liste = (matiere, titre) => {
      const types = possibles(matiere);
      return types.length ? `<div><h3>${titre}</h3><div class="cahier-liste">${types.map((t) => `<button class="seg-btn ${t === type ? 'sel' : ''}" type="button" data-type="${t}" aria-pressed="${t === type}">${nomDe(t)}</button>`).join('')}</div></div>` : '';
    };
    app.innerHTML = `<section class="cahier-page cahier-seance ${petit ? 'petit' : ''}">
      <header class="cahier-haut"><button class="btn ghost" id="btn-home" type="button">← Accueil</button><button class="btn ghost cahier-ecouter" type="button">${nauticalIcon('sound')} Écouter</button></header>
      <p class="cahier-date">${aujourdHui()}</p>
      <h1>Ma séance</h1>
      <div class="cahier-jour"><small>Aujourd’hui, je travaille</small><b class="cahier-competence">${nomDe(type)}</b>
        ${petit ? '' : `<span>${exempleDe(type)}</span><small>${choisie ? 'Activité choisie dans la liste.' : 'Activité proposée par le carnet.'}</small>`}</div>
      <p class="cahier-nombre">${plural(n, 'question')}${petit ? '' : ', à mon rythme'}</p>
      <ol class="cahier-plan">${TEMPS.map(([nom, texte], i) => `<li ${i + 1 === temps ? 'class="ici" aria-current="step"' : ''}><b>${nom}</b>${petit ? '' : `<small>${i ? texte : rappel.connu ? `${texte}, déjà vue : ${nomDe(rappel.type)}` : `${texte} pour commencer`}</small>`}</li>`).join('')}</ol>
      <button class="btn big go cahier-commencer" type="button">${temps ? 'Reprendre ma séance' : 'Commencer'} ${nauticalIcon('arrow')}</button>
      <details class="cahier-choix"><summary>Choisir une autre activité</summary>${liste('lecture', petit ? 'Lettres' : 'Français')}${liste('maths', petit ? 'Nombres' : 'Maths')}</details>
    </section>`;
    scrollTo(0, 0);
    app.querySelector('#btn-home').addEventListener('click', () => { SFX.click(); stopSpeaking(); renderHome(); });
    app.querySelector('.cahier-ecouter').addEventListener('click', () => speak(PRESENTATION));
    app.querySelector('.cahier-commencer').addEventListener('click', () => { SFX.click(); aller(seance.temps || 1); });
    app.querySelectorAll('[data-type]').forEach((b) => b.addEventListener('click', () => { SFX.click(); preparer(b.dataset.type, true); carte(); }));
  }

  // --- La page du cahier, commune aux quatre temps ---
  function page(temps, sousTitre) {
    app.innerHTML = `<section class="voyage-screen marine-voyage cahier-page ${isMaternelle() ? 'petit' : ''}" data-temps="${temps}">
      <header class="cahier-haut"><button class="btn ghost cahier-arret" type="button">${temps === 4 ? '← Ma séance' : 'Arrêter'}</button>
        ${temps === 1 || temps === 3 ? '<button class="btn ghost cahier-refaire" type="button" title="Une autre question du même genre">↺ Refaire</button>' : ''}
        <button class="icon-btn cahier-son" type="button"></button></header>
      <p class="cahier-date">${aujourdHui()}</p>
      <p class="cahier-competence">${nomDe(seance.type)}</p>
      <ol class="cahier-temps">${TEMPS.map(([nom], i) => `<li class="${i + 1 === temps ? 'ici' : i + 1 < temps ? 'vu' : ''}" ${i + 1 === temps ? 'aria-current="step"' : ''}><i>${i + 1}</i><span>${nom}</span></li>`).join('')}</ol>
      <h1>${TEMPS[temps - 1][0]}</h1>${sousTitre ? `<p class="cahier-ou">${sousTitre}</p>` : ''}
      <main class="stage" id="stage"></main><div id="boat" hidden></div></section>`;
    scrollTo(0, 0);
    app.querySelector('.cahier-arret').addEventListener('click', () => { SFX.click(); if (temps === 4) seance = null; carte(); });
    const son = app.querySelector('.cahier-son');
    const peindre = () => { const on = S.sound || S.voice; son.innerHTML = nauticalIcon('sound'); son.setAttribute('aria-label', on ? 'Couper le son' : 'Activer le son'); son.classList.toggle('muted', !on); };
    peindre();
    son.addEventListener('click', () => { S.sound = S.voice = !(S.sound || S.voice); save(); peindre(); if (S.voice) loadGameVoice(); else stopSpeaking(); });
    return app.querySelector('#stage');
  }
  function aller(temps) {
    stopSpeaking();
    seance.temps = temps;
    RUN = seance.run;
    if (temps === 2) regarder();
    else if (temps === 4) finir();
    else question();
  }

  // --- 1. Je me rappelle, 3. Je m'entraîne ---
  function question() {
    const { run, temps } = seance;
    const { type } = run.steps[run.index];
    // une étape neuve : ce qui a été essayé avant « Refaire » ou « Arrêter » n'est compté nulle part
    run.steps[run.index] = { type, name: nomDe(type) };
    run.exemple = false;
    page(temps, temps === 1 ? nomDe(type) : `Question ${run.index} sur ${run.steps.length - 1}`);
    enterStep();
    const bulle = app.querySelector('.bubble-text');
    bulle.textContent = colle(bulle.textContent);
    const aide = app.querySelector('.bubble .hint');
    aide.classList.remove('hidden');
    aide.innerHTML = '💡 Aide';
    app.querySelector('.cahier-refaire').addEventListener('click', () => { SFX.click(); stopSpeaking(); question(); });
  }
  // Appelé par l'exercice à la place des étoiles et de la fenêtre de fête
  function trouve(el) {
    if (!el.isConnected || !seance) return;
    const { run, temps } = seance;
    const dernier = run.index === run.steps.length - 1;
    const texte = run.steps[run.index].mistakes ? CHERCHE : TROUVE;
    SFX.pop();
    el.classList.add('cahier-fini');
    el.querySelector('.hint').classList.add('hidden');
    el.querySelector('.bubble-text').textContent = texte;
    if (!isMaternelle()) speak(texte, { queue: true }); // en maternelle, la voix redit déjà la bonne réponse
    const suite = h(`<div class="cahier-suite"><p role="status">✓ ${texte}</p><button class="btn go big" type="button">${temps === 1 ? TEMPS[1][0] : dernier ? 'Ce que j’ai appris' : 'Question suivante'} ${nauticalIcon('arrow')}</button></div>`);
    const b = suite.querySelector('button');
    b.addEventListener('click', () => { SFX.click(); run.index++; aller(temps === 1 ? 2 : dernier ? 4 : 3); });
    el.append(suite);
    b.focus({ preventScroll: true });
    suite.scrollIntoView({ block: 'nearest' });
  }

  // --- 2. Je regarde ---
  // Les explications du jeu répondent à une erreur. Ici l'enfant n'a rien répondu : on enlève ce qui parle de son choix.
  const DE_SON_CHOIX = /^(toi, )?tu as |^attention, tu|^recompte|^alors, ça fait|^à toi |^les deux se ressemblent|^(sur|dans) t(on|a) |^ton étiquette|^on cherche|^cette forme|^n’oublie pas|^regarde bien les lettres/i;
  const nettoyer = (texte) => GameVoice.sentences(texte).filter((s) => !DE_SON_CHOIX.test(s));
  const image = (html) => h(`<div class="cahier-figure">${html}</div>`);
  const phraseColoree = (g) => image(`<div class="clue-card"><div class="sentence">${grammarHTML(g.words, (w, i) => {
    const mot = i === g.target ? `<u>${esc(w.t)}</u>` : esc(w.t);
    return NATURES[w.k].cls ? `<mark class="k-${NATURES[w.k].cls}">${mot}</mark>` : mot;
  })}</div>${natureLegend()}</div>`);
  // Les exercices sans étiquettes à choisir : on montre le résultat fini, avec la figure que le jeu sait déjà dessiner
  const MONTRER = {
    ordreMots: (q, T) => [image(`${sceneHTML(q.correct, 'big')}<div class="sentence">${esc(q.text)}</div>`), T.explain(q, { w: q.words[1], pos: 0 }).say],
    indices: ({ items: [g] }) => [image(`<div class="clue-card"><div class="sentence">${piecesHTML(g.pieces)}</div></div>`), clueSay(g)],
    trouveNature: ({ items: [g] }) => [phraseColoree(g), wordNature(g.words, g.words.findIndex((w) => w.k === g.kind))],
    natureMot: ({ items: [g] }) => [phraseColoree(g), wordNature(g.words, g.target)],
    coffre: (q, T) => [image(numberCardHTML(q.n, 'Le nombre')), T.explain(q, { d: 0, u: 0 }).say],
    coffre100: (q, T) => [image(numberCard3HTML(q.n, 'Le nombre')), T.explain(q, { c: 0, d: 0, u: 0 }).say],
    ordre: (q, T) => [image(`<div class="ex-order">${q.target.map((x) => `<span class="ex-chip">${digitsHTML(x)}</span>`).join(`<span class="ex-arrow">${q.desc ? '&gt;' : '&lt;'}</span>`)}</div>`), T.explain(q, { n: q.target[1], pos: 0 }).say],
    monnaie: (q) => [image(`<div class="money">${payment(q.n).map(moneyHTML).join('')}</div>`), ''],
    dictee: (q) => [image(`<div class="big-emoji">${q.e}</div><div class="spell-word">${q.word}</div>`), `${q.word}.`],
    posee: (q, T) => {
      const box = image('');
      T.render(box, q, { fail() {}, success() {}, say() {}, clearWhy() {} });
      const cases = [...box.querySelectorAll('.posed-sum .slot')].reverse();
      q.cols.forEach((c, i) => { cases[i].textContent = c.ans; cases[i].classList.remove('cur'); });
      return [box, ''];
    },
    trajet: (q, T) => {
      const box = image('');
      T.render(box, q, {});
      box.querySelector('.orders').innerHTML = q.best.map((s) => `<li>${ORDERS[s][0]}</li>`).join('');
      return [box, ''];
    },
    petiteLettre: (q) => [image(`<img src="assets/pictures/${LETTER_CLUES[q.answer][1]}.svg" alt="${LETTER_CLUES[q.answer][0]}" width="120" height="120">${ROOM_TYPES.petiteLettre.hint(q).html}`), `${LETTER_CLUES[q.answer][0]}. ${PREMIERE_LETTRE}`],
    petitePaire: (q) => [image(`<img src="assets/pictures/${LETTER_CLUES[q.answer][1]}.svg" alt="${LETTER_CLUES[q.answer][0]}" width="120" height="120">${ROOM_TYPES.petitePaire.hint(q).html}`), `${LETTER_CLUES[q.answer][0]}. ${PREMIERE_LETTRE}`],
    petitCompte: (q, T) => [image(T.hint(q).html), T.hint(q).say],
    petiteCollection: (q, T) => [image(T.hint(q).html), T.hint(q).say],
  };
  // Leur indice relit tout l'énoncé ou répète le tableau affiché : la règle doit rester courte.
  // Pour les tables, le jeu laisse trouver le dernier bond ; un exemple doit aller jusqu'au bout.
  const REGLE = {
    fois: (q, T) => (q.hole ? [T.hint(q).say] : [T.hint(q).say, `Compte de ${q.b} en ${q.b} : ${countBy(q.a, q.b).join(', ')}.`]),
    texte: (q) => [RELIRE, q.text[q.proof]], probleme: (q) => [IMAGINER, q.p.why], natureMot: ({ items: [g] }) => GameVoice.sentences(wordNature(g.words, g.target)) };
  const COMPARER = /l[ea] plus (?!\?)/i;
  // un exemple se lit : on enlève ce qui demande de toucher une étiquette
  const enonce = (t) => t.replace(/, puis choisis[^.!?]*[.!?]/i, '.').replace(/(^|[.!?])\s*choisis[^.!?]*[.!?]/i, '$1').trim();
  function exemple(type) {
    const T = ROOM_TYPES[type];
    // l'exemple compte parmi les questions déjà vues : l'entraînement ne redemande pas ce qui vient d'être montré
    // certaines activités ont aussi une forme sans étiquettes, qu'un exemple immobile montrerait mal
    const q = newQuestion(type, (x) => MONTRER[type] || (!x.place && !!(x.options || x.distractors)));
    const consigne = T.instruction(type === 'ecouteMot' ? Object.assign(q, { listen: false }) : q);
    if (T.maternelle) { const [figure, dire] = MONTRER[type](q, T); return { figure, consigne, phrases: GameVoice.sentences(dire), dire }; }
    const aide = T.hint(q);
    let figure; let dire;
    if (MONTRER[type]) [figure, dire] = MONTRER[type](q, T);
    else {
      figure = image('');
      T.render(figure, q, {});
      const bonne = [q.ans, q.answer, q.n, q.word].find((x) => (q.options || []).includes(x));
      const autre = (q.options || q.distractors).find((o) => o !== bonne);
      dire = type === 'phrase' ? LIRE_PHRASE : T.explain(q, autre).say;
      const trou = figure.querySelector('.qmark, .blank');
      if (trou) { trou.textContent = q.fmt ? q.fmt(bonne) : bonne; trou.className = 'ans'; }
      // plusieurs étiquettes dont une verte ressembleraient à un exercice déjà coché : on ne montre que la réponse,
      // sauf quand il faut voir les autres pour comprendre (l'intrus, le ruban le plus long…)
      if (figure.children.length > 1 && !COMPARER.test(consigne)) figure.classList.add('seule');
    }
    if (aide.html) figure.append(h(`<div class="hint-box cahier-aide">${aide.html}</div>`));
    const phrases = REGLE[type] ? REGLE[type](q, T) : [...new Set([...nettoyer(aide.say || aide.show), ...nettoyer(dire)])];
    return { figure, consigne, phrases, dire: phrases.join(' ') };
  }
  function regarder() {
    const { run } = seance;
    run.exemple = true;
    const stage = page(2);
    const x = exemple(seance.type);
    seance.regle = x;
    x.figure.inert = true; // on regarde seulement : rien à toucher, rien à réussir
    const petit = isMaternelle();
    const el = h(`<div class="room cahier-regle"><p class="cahier-consigne"><b>Un exemple déjà fait</b>${petit ? '' : ` Tu n’as rien à toucher. ${affiche(enonce(x.consigne))}`}</p><div class="room-body"></div>
      ${petit ? '' : `<div class="cahier-retenir"><b>La règle</b>${x.phrases.map((t) => `<p>${affiche(t)}</p>`).join('')}</div>`}
      <div class="cahier-boutons"><button class="btn ghost ecouter" type="button">${nauticalIcon('sound')} Écouter</button><button class="btn ghost autre" type="button">Un autre exemple</button></div>
      <div class="cahier-suite"><button class="btn go big" type="button">${TEMPS[2][0]} ${nauticalIcon('arrow')}</button></div></div>`);
    el.querySelector('.room-body').append(x.figure);
    stage.append(el);
    Aides.color(el);
    speak(x.dire);
    el.querySelector('.ecouter').addEventListener('click', () => speak(x.dire));
    el.querySelector('.autre').addEventListener('click', () => { SFX.click(); stopSpeaking(); regarder(); });
    el.querySelector('.cahier-suite .go').addEventListener('click', () => { SFX.click(); aller(3); });
  }

  // --- 4. Ce que j'ai appris aujourd'hui ---
  // Ni étoiles ni résultat : les étoiles du jeu comptent les essais, et cette page ne doit pas ressembler à une note
  function finir() {
    const { type, rappel, regle } = seance;
    S.cahier = { dernier: type, rappel: rappel.type };
    save();
    const stage = page(4);
    const petit = isMaternelle();
    const mot = pick(ENCOURAGER);
    const el = h(`<div class="room cahier-bilan">
      <p class="cahier-appris">✓ J’ai travaillé : <b>${nomDe(type)}</b></p>
      <div class="room-body"></div>
      ${petit ? '' : `<div class="cahier-retenir"><b>Je retiens</b>${regle.phrases.map((t) => `<p>${affiche(t)}</p>`).join('')}</div>`}
      <p class="cahier-mot">${affiche(mot)}</p>
      <div class="cahier-boutons"><button class="btn ghost encore" type="button">↺ Refaire une séance</button><button class="btn go big fini" type="button">J’ai fini</button></div></div>`);
    el.querySelector('.room-body').append(regle.figure);
    stage.append(el);
    speak(mot);
    el.querySelector('.encore').addEventListener('click', () => { SFX.click(); preparer(type, true); aller(1); });
    el.querySelector('.fini').addEventListener('click', () => { SFX.click(); seance = null; carte(); });
  }

  // --- L'accueil commun, avec les mots du cahier ---
  function accueil() {
    const exemples = {
      coffre: 'Mettre 47 cubes dans la boîte', coffre100: 'Mettre 265 cubes dans la boîte', droite: 'Quel nombre se cache sous le repère ?',
      position: 'Qu’y a-t-il au-dessus du chat ?', tableau: 'Combien y en a-t-il dans chaque colonne ?', petitCompte: 'Je touche chaque crayon, puis je choisis le nombre',
    };
    [ACTIVITIES.maths, ACTIVITIES_MATERNELLE.maths].forEach((liste) => Object.keys(exemples).forEach((t) => { if (liste[t]) liste[t][1] = exemples[t]; }));
    const ecrire = (ou, texte) => { const x = app.querySelector(ou); const icone = x.querySelector('.ui-icon'); x.textContent = `${texte} `; if (icone) x.append(icone); };
    ecrire('.home-map', 'Ma séance');
    ecrire('.hero-copy .eyebrow', 'UNE PETITE SÉANCE, CHAQUE JOUR');
    ecrire('.prepare-link', 'Préparer ma séance');
    ecrire('.preparation-head h2', 'On prépare ta séance ?');
    ecrire('.crew-settings legend', 'Ton professeur');
    ecrire('.home-bottom p', 'Ton travail est gardé sur cet appareil.');
    ecrire('.hero-guide .bubble-text', `Bonjour${S.name ? ` ${S.name}` : ''} ! Je suis ${curProf().intro}. On travaille ensemble, tranquillement.`);
  }

  return { accueil, carte };
})();
