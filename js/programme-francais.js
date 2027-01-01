'use strict';

// ================= Programme de CP et de CE1 : le reste du français =================
// Beaucoup d'activités partent d'une liste écrite à la main, pour qu'une seule réponse soit juste.
// Un groupe : { ce1, ask: consigne, hint: aide, items: [[carte, réponse, pièges, pourquoi]] } ; « ___ » est le trou.

const groupsFor = (groups) => {
  const mine = groups.filter((g) => (isCE1() ? g.ce1 !== false : !g.ce1));
  const chosen = mine.filter((g) => !g.rule || S.ped.regles.includes(g.rule));
  return chosen.length ? chosen : mine; // les règles choisies peuvent toutes être d'un autre niveau
};
const holeHTML = (text, fill) => esc(text).replace('___', fill);
const wordOption = (o, q) => `<div class="isle-text" style="--len:${longest(q.options)}">${esc(o)}</div>`;
function bankRoom(groups) {
  const build = (g, [card, ans, traps, why]) => ({ g, card, ans, why, options: shuffle([ans, ...traps]) });
  return choiceRoom('lecture', {
    make() { const g = pick(groupsFor(groups)); return build(g, pick(g.items)); },
    every: () => groups.flatMap((g) => g.items.map((x) => build(g, x))),
    instruction: (q) => q.g.ask,
    hint: (q) => ({ show: q.g.hint, say: q.g.hint }),
    explain: (q, w) => ({
      show: q.why,
      html: `${q.card.includes('___') ? `<div class="sentence ex-sentence">${holeHTML(q.card, `<mark class="good">${esc(q.ans)}</mark>`)}</div>` : ''}${note(`Tu as choisi « ${esc(w)} ». ${esc(q.why)}`)}`,
      say: q.why,
    }),
    card: (q) => `<div class="sentence">${holeHTML(q.card, HOLE)}</div>`,
    option: wordOption,
  });
}

// --- Syllabes : dans un groupe, elles se ressemblent à l'oreille ou à l'œil ---
const SYLLABLES = {
  CP: ['la ma na', 'mi ni li', 'ru lu nu', 'fa va sa', 'so fo vo', 'pa ba da', 'pi bi ti', 'to do bo', 'ra la ma', 'fi vi si', 'pou bou dou', 'mou nou lou', 'chou jou sou', 'mon non lon', 'pan ban dan', 'roi loi moi', 'cha ja sa', 'tu du bu', 'fou vou sou', 'bon pon don'],
  CE1: ['bra bar dra', 'tri tir dri', 'plo pol blo', 'cla cal gla', 'fro for vro', 'gra gar cra', 'pru pur bru', 'fleur fleu feur', 'gnon non lion', 'soin son soi', 'coin quoi loin', 'chien chin chan', 'neuf neu nef', 'poil poi pol'],
};
// --- Le son d'un mot : [image, mot, écriture du son, pièges] ---
const SOUNDS = [
  ['🐭', 'souris', 'ou', ['on', 'oi']], ['🐺', 'loup', 'ou', ['an', 'oi']], ['🐻', 'ourson', 'on', ['an', 'in']], ['🌉', 'pont', 'on', ['ou', 'an']],
  ['👑', 'roi', 'oi', ['ou', 'on']], ['⭐', 'étoile', 'oi', ['eau', 'an']], ['🐱', 'chat', 'ch', ['j', 's']], ['🐴', 'cheval', 'ch', ['gn', 'f']],
  ['🐰', 'lapin', 'in', ['on', 'ou']], ['🎂', 'gâteau', 'eau', ['ou', 'oi']], ['⛵', 'bateau', 'eau', ['on', 'an']], ['🪽', 'ange', 'an', ['on', 'in']],
  ['🏔️', 'montagne', 'gn', ['ch', 'll'], true], ['🌞', 'soleil', 'eil', ['ail', 'euil'], true], ['🐿️', 'écureuil', 'euil', ['eil', 'ail'], true], ['🧄', 'ail', 'ail', ['eil', 'oin'], true],
  ['🌸', 'fleur', 'eu', ['ou', 'oi'], true], ['🐘', 'éléphant', 'ph', ['ch', 'gn'], true], ['👉', 'coin', 'oin', ['ion', 'ail'], true],
];

// --- Mots à écrire : découpés en étiquettes ---
const SPELL = {
  CP: ['🌙 l|u|n|e', '🛵 m|o|t|o', '🐭 s|ou|r|i|s', '🐰 l|a|p|in', '🍅 t|o|m|a|t|e', '👗 r|o|b|e', '🐑 m|ou|t|on', '🚲 v|é|l|o', '🍰 g|â|t|eau', '⛵ b|a|t|eau', '👑 r|oi', '🎩 ch|a|p|eau', '🏠 m|ai|s|on', '🌉 p|on|t', '🐺 l|ou|p', '🍋 c|i|t|r|on'],
  CE1: ['🐟 p|oi|ss|on', '🏔️ m|on|t|a|gn|e', '🐘 é|l|é|ph|an|t', '🌞 s|o|l|eil', '🐿️ é|c|u|r|eu|il', '🥕 c|a|r|o|tt|e', '🎸 g|u|i|t|a|r|e', '🍓 f|r|ai|s|e', '🚂 t|r|ain', '👧 f|i|ll|e', '🦋 p|a|p|i|ll|on', '🪥 b|r|o|ss|e', '🐎 ch|e|v|a|l', '🍞 p|ain', '🧤 g|an|t', '🌳 a|r|b|r|e'],
};
const readSpell = (line) => { const [e, parts] = line.split(' '); return { e, parts: parts.split('|'), word: parts.replace(/\|/g, '') }; };

// Les règles que le parent peut choisir ; les trois dernières sont au programme de CE1
const SPELL_RULES = { s: 's ou ss', m: 'm devant m, b, p', c: 'c ou ç', g: 'g, gu ou ge', muette: 'Lettre muette' };
const LETTER_GROUPS = [
  { rule: 's', ask: 'Quelle écriture faut-il pour compléter le mot ?', hint: 'Entre deux voyelles, deux s se disent comme dans poisson, et un seul s comme dans maison.', items: [
    ['🐟 poi___on', 'ss', ['s'], 'On entend le son de serpent entre deux voyelles : il faut deux s.'],
    ['🏠 mai___on', 's', ['ss'], 'On entend le son de zèbre entre deux voyelles : il faut un seul s.'],
    ['🌹 ro___e', 's', ['ss'], 'On entend le son de zèbre entre deux voyelles : il faut un seul s.'],
    ['🥤 ta___e', 'ss', ['s'], 'On entend le son de serpent entre deux voyelles : il faut deux s.'],
    ['🛋️ cou___in', 'ss', ['s'], 'On entend le son de serpent entre deux voyelles : il faut deux s.'],
    ['🚀 fu___ée', 's', ['ss'], 'On entend le son de zèbre entre deux voyelles : il faut un seul s.'],
  ] },
  { rule: 'm', ask: 'Quelle écriture faut-il pour compléter le mot ?', hint: 'Regarde la lettre qui suit le trou : est-ce m, b ou p ?', items: [
    ['🦵 ja___be', 'm', ['n'], 'Devant m, b et p, on écrit m.'], ['🥁 ta___bour', 'm', ['n'], 'Devant m, b et p, on écrit m.'],
    ['💡 la___pe', 'm', ['n'], 'Devant m, b et p, on écrit m.'], ['🎺 tro___pette', 'm', ['n'], 'Devant m, b et p, on écrit m.'],
    ['🏔️ mo___tagne', 'n', ['m'], 'Après le trou, ce n’est pas m, b ou p : on écrit n.'], ['💃 da___seuse', 'n', ['m'], 'Après le trou, ce n’est pas m, b ou p : on écrit n.'],
  ] },
  { ce1: true, rule: 'c', ask: 'Quelle écriture faut-il pour compléter le mot ?', hint: 'Devant a, o et u, la cédille change le son : garçon.', items: [
    ['👦 gar___on', 'ç', ['c'], 'Devant a, o et u, il faut la cédille pour entendre le son de serpent.'], ['🐌 un lima___on', 'ç', ['c'], 'Devant a, o et u, il faut la cédille pour entendre le son de serpent.'],
    ['🍋 un ___itron', 'c', ['ç'], 'Devant e et i, le c se dit déjà comme dans serpent : pas de cédille.'], ['🍒 une ___erise', 'c', ['ç'], 'Devant e et i, le c se dit déjà comme dans serpent : pas de cédille.'],
    ['🛖 une ___abane', 'c', ['ç'], 'On entend le son de cadeau : pas de cédille.'], ['🧊 un gla___on', 'ç', ['c'], 'Devant a, o et u, il faut la cédille pour entendre le son de serpent.'],
  ] },
  { ce1: true, rule: 'g', ask: 'Quelle écriture faut-il pour compléter le mot ?', hint: 'Devant e et i, il faut un u pour entendre le son de gâteau.', items: [
    ['🎸 une ___itare', 'gu', ['g'], 'Devant e et i, on écrit g u pour entendre le son de gâteau.'], ['🐝 une ___êpe', 'gu', ['g'], 'Devant e et i, on écrit g u pour entendre le son de gâteau.'],
    ['🎂 un ___âteau', 'g', ['gu'], 'Devant a, o et u, le g se dit déjà comme dans gâteau.'], ['🦍 un ___orille', 'g', ['gu'], 'Devant a, o et u, le g se dit déjà comme dans gâteau.'],
    ['🦒 une ___irafe', 'g', ['gu'], 'Devant e et i, le g seul se dit comme dans jupe.'], ['🐦 un pi___on', 'ge', ['g'], 'Devant a, o et u, il faut un e pour entendre le son de jupe.'],
  ] },
  { ce1: true, rule: 'muette', ask: 'Quelle lettre muette se cache à la fin du mot ?', hint: 'Cherche un mot de la même famille : on y entend la lettre.', items: [
    ['blan___, comme blanche', 'c', ['t', 'd'], 'On entend la lettre dans blanche : on écrit blanc avec un c.'], ['gran___, comme grande', 'd', ['t', 's'], 'On entend la lettre dans grande : on écrit grand avec un d.'],
    ['peti___, comme petite', 't', ['d', 's'], 'On entend la lettre dans petite : on écrit petit avec un t.'], ['gro___, comme grosse', 's', ['t', 'd'], 'On entend la lettre dans grosse : on écrit gros avec un s.'],
    ['une den___, comme dentiste', 't', ['d', 'c'], 'On entend la lettre dans dentiste : on écrit dent avec un t.'], ['un cam___, comme camper', 'p', ['t', 'd'], 'On entend la lettre dans camper : on écrit camp avec un p.'],
  ] },
];

const PHRASE_GROUPS = [
  { ask: 'Quel point faut-il à la fin de la phrase ?', hint: 'Pour poser une question, on met un point d’interrogation. Pour une surprise, un point d’exclamation.', items: [
    ['Où est mon chapeau ___', '?', ['.'], 'C’est une question : il faut un point d’interrogation.'], ['Est-ce que tu viens ___', '?', ['.'], 'C’est une question : il faut un point d’interrogation.'],
    ['Le chat dort sur le lit ___', '.', ['?'], 'La phrase raconte : il faut un point.'], ['Nous mangeons une pomme ___', '.', ['?'], 'La phrase raconte : il faut un point.'],
    ['Comme ce bateau est grand ___', '!', ['?'], 'On est surpris : il faut un point d’exclamation.'], ['Quelle belle surprise ___', '!', ['?'], 'On est surpris : il faut un point d’exclamation.'],
    ['Qui a mangé le gâteau ___', '?', ['.'], 'C’est une question : il faut un point d’interrogation.'],
  ] },
  { get ask() { return `${cap(U.quelle)} dit le contraire, avec ne et pas ?`; }, hint: 'On met ne et pas autour du verbe.', items: [
    ['Le chat dort.', 'Le chat ne dort pas.', ['Le chien dort.', 'Le chat dort-il ?'], 'On a mis ne et pas autour du verbe dort.'], ['Je mange.', 'Je ne mange pas.', ['Je mange encore.', 'Tu manges.'], 'On a mis ne et pas autour du verbe mange.'],
    ['Il pleut.', 'Il ne pleut pas.', ['Pleut-il ?', 'Il pleut fort.'], 'On a mis ne et pas autour du verbe pleut.'], ['Le bateau avance.', 'Le bateau n’avance pas.', ['Le bateau avance vite.', 'Un bateau avance.'], 'On a mis ne et pas autour du verbe avance.'],
  ] },
  { ce1: true, ask: 'Quel est le type de cette phrase ?', hint: 'Une phrase déclarative raconte. Une phrase interrogative pose une question. Une phrase impérative donne un ordre.', items: [
    ['Ferme la porte.', 'impérative', ['déclarative', 'interrogative'], 'La phrase donne un ordre : elle est impérative.'], ['Range tes jouets.', 'impérative', ['déclarative', 'interrogative'], 'La phrase donne un ordre : elle est impérative.'],
    ['Le pirate cherche un trésor.', 'déclarative', ['impérative', 'interrogative'], 'La phrase raconte quelque chose : elle est déclarative.'], ['La mer est calme.', 'déclarative', ['impérative', 'interrogative'], 'La phrase raconte quelque chose : elle est déclarative.'],
    ['Où vas-tu ?', 'interrogative', ['déclarative', 'impérative'], 'La phrase pose une question : elle est interrogative.'], ['As-tu vu le phare ?', 'interrogative', ['déclarative', 'impérative'], 'La phrase pose une question : elle est interrogative.'],
  ] },
  { ce1: true, ask: 'Quel est le groupe sujet de la phrase ?', hint: 'Demande-toi : qui est-ce qui fait l’action ?', items: [
    ['Le petit chien court dans le jardin.', 'Le petit chien', ['court', 'dans le jardin'], 'Qui est-ce qui court ? C’est le petit chien.'], ['Ce matin, Zoé mange une pomme.', 'Zoé', ['Ce matin', 'une pomme'], 'Qui est-ce qui mange ? C’est Zoé.'],
    ['Les marins hissent la voile.', 'Les marins', ['hissent', 'la voile'], 'Qui est-ce qui hisse la voile ? Ce sont les marins.'], ['Demain, nous partirons en bateau.', 'nous', ['Demain', 'en bateau'], 'Qui est-ce qui partira ? C’est nous.'],
  ] },
];

const agree = (noun, forms, i, why) => [noun, forms[i], forms.filter((_, j) => j !== i), why];
const AGREE_WHY = ['Le nom est masculin singulier : l’adjectif ne change pas.', 'Le nom est féminin : on ajoute un e à l’adjectif.', 'Le nom est masculin pluriel : on ajoute un s à l’adjectif.', 'Le nom est féminin pluriel : on ajoute un e et un s à l’adjectif.'];
const fourForms = (x) => [x, `${x}e`, `${x}s`, `${x}es`];
const GENDER = { m: ['masculin', ['féminin'], 'On peut dire un devant ce nom : il est masculin.'], f: ['féminin', ['masculin'], 'On peut dire une devant ce nom : il est féminin.'] };
const ACCORD_GROUPS = [
  { ask: 'Ce nom est-il masculin ou féminin ?', hint: 'Essaie de dire un ou une devant le nom.', items: [['⛵ bateau', 'm'], ['🌙 lune', 'f'], ['🐢 tortue', 'f'], ['🎩 chapeau', 'm'], ['🌸 fleur', 'f'], ['🌞 soleil', 'm'], ['🏠 maison', 'f'], ['🚲 vélo', 'm'], ['🗝️ clé', 'f'], ['🌳 arbre', 'm']].map(([w, k]) => [w, ...GENDER[k]]) },
  { ce1: false, ask: 'Quel mot va dans la phrase ?', hint: 'Regarde le petit mot devant : un ou une ?', items: [
    ['une ___ fille', 'petite', ['petit'], 'On dit une fille : c’est féminin, on ajoute un e.'], ['un ___ garçon', 'petit', ['petite'], 'On dit un garçon : c’est masculin.'],
    ['une ___ maison', 'grande', ['grand'], 'On dit une maison : c’est féminin, on ajoute un e.'], ['un ___ bateau', 'grand', ['grande'], 'On dit un bateau : c’est masculin.'],
    ['une robe ___', 'verte', ['vert'], 'On dit une robe : c’est féminin, on ajoute un e.'], ['un chapeau ___', 'vert', ['verte'], 'On dit un chapeau : c’est masculin.'],
  ] },
  { ce1: true, ask: 'Quel adjectif est bien accordé ?', hint: 'Regarde le nom : est-il masculin ou féminin ? Y en a-t-il un seul ou plusieurs ?', items: [
    ['un ___ bateau', 'petit', 0], ['une ___ tortue', 'petit', 1], ['des ___ poissons', 'petit', 2], ['des ___ fleurs', 'petit', 3], ['une ___ vague', 'grand', 1], ['deux ___ châteaux', 'grand', 2], ['trois ___ îles', 'grand', 3],
    ['un chapeau ___', 'vert', 0], ['des feuilles ___', 'vert', 3], ['une robe ___', 'bleu', 1], ['des crayons ___', 'bleu', 2], ['de ___ histoires', 'joli', 3], ['de ___ vélos', 'joli', 2],
  ].map(([t, x, i]) => agree(t, fourForms(x), i, AGREE_WHY[i])) },
];

const odd = (list, ans, why) => ({ list, ans, why }); // l'intrus et ceux qui vont ensemble
const oddItems = (rows) => rows.map(({ list, ans, why }) => ['', ans, list, why]);
const VOCAB_GROUPS = [
  { ce1: false, ask: 'Trouve le contraire du mot.', hint: 'Le contraire, c’est tout l’inverse : comme jour et nuit.', items: [
    ['grand', 'petit', ['gros', 'haut'], 'Grand et petit sont des contraires.'], ['chaud', 'froid', ['doux', 'feu'], 'Chaud et froid sont des contraires.'], ['ouvert', 'fermé', ['porte', 'cassé'], 'Ouvert et fermé sont des contraires.'],
    ['lourd', 'léger', ['gros', 'dur'], 'Lourd et léger sont des contraires.'], ['propre', 'sale', ['lavé', 'neuf'], 'Propre et sale sont des contraires.'], ['vide', 'plein', ['creux', 'verre'], 'Vide et plein sont des contraires.'], ['rapide', 'lent', ['vite', 'fort'], 'Rapide et lent sont des contraires.'],
  ] },
  { ce1: true, ask: 'Trouve le contraire du mot.', hint: 'Le contraire, c’est tout l’inverse. Parfois, il suffit d’ajouter un morceau devant : possible, impossible.', items: [
    ['visible', 'invisible', ['visiter', 'vue'], 'Le morceau in, au début, dit le contraire.'], ['possible', 'impossible', ['facile', 'peut-être'], 'Le morceau im, au début, dit le contraire.'], ['coller', 'décoller', ['recoller', 'collage'], 'Le morceau dé, au début, dit le contraire.'],
    ['monter', 'descendre', ['grimper', 'remonter'], 'Monter et descendre sont des contraires.'], ['gagner', 'perdre', ['jouer', 'réussir'], 'Gagner et perdre sont des contraires.'], ['facile', 'difficile', ['simple', 'rapide'], 'Facile et difficile sont des contraires.'], ['avancer', 'reculer', ['marcher', 'avant'], 'Avancer et reculer sont des contraires.'],
  ] },
  { ce1: false, ask: 'Trouve le mot qui veut dire presque la même chose.', hint: 'On peut remplacer un mot par l’autre dans une phrase.', items: [
    ['content', 'heureux', ['fâché', 'triste'], 'Content et heureux veulent dire presque la même chose.'], ['un bateau', 'un navire', ['une voile', 'un avion'], 'Un bateau et un navire, c’est presque la même chose.'], ['rigoler', 'rire', ['pleurer', 'parler'], 'Rigoler et rire veulent dire presque la même chose.'],
    ['fâché', 'en colère', ['fatigué', 'content'], 'Fâché et en colère veulent dire presque la même chose.'], ['une auto', 'une voiture', ['un vélo', 'une route'], 'Une auto et une voiture, c’est la même chose.'], ['terminer', 'finir', ['commencer', 'continuer'], 'Terminer et finir veulent dire presque la même chose.'],
  ] },
  { ce1: true, ask: 'Trouve le mot qui veut dire presque la même chose.', hint: 'On peut remplacer un mot par l’autre dans une phrase.', items: [
    ['effrayé', 'apeuré', ['courageux', 'fatigué'], 'Effrayé et apeuré veulent dire presque la même chose.'], ['une habitation', 'un logement', ['une habitude', 'une rue'], 'Une habitation et un logement, c’est presque la même chose.'], ['débuter', 'commencer', ['finir', 'continuer'], 'Débuter et commencer veulent dire presque la même chose.'],
    ['bavarder', 'discuter', ['se taire', 'écouter'], 'Bavarder et discuter veulent dire presque la même chose.'], ['un cadeau', 'un présent', ['un ruban', 'une fête'], 'Un cadeau et un présent, c’est la même chose.'], ['calme', 'tranquille', ['bruyant', 'agité'], 'Calme et tranquille veulent dire presque la même chose.'],
  ] },
  { ce1: false, ask: 'Trouve l’intrus : le mot qui n’est pas de la même famille.', hint: 'Les mots d’une famille se ressemblent, et leur sens aussi.', items: oddItems([
    odd(['dent', 'dentiste', 'dentifrice'], 'danser', 'Les autres mots parlent des dents.'), odd(['chat', 'chaton', 'chatte'], 'château', 'Les autres mots parlent du chat.'), odd(['fleur', 'fleuriste', 'fleurir'], 'fleuve', 'Les autres mots parlent des fleurs.'),
    odd(['chanter', 'chanteur', 'chanson'], 'chantier', 'Les autres mots parlent du chant.'), odd(['jardin', 'jardinier', 'jardinage'], 'jambe', 'Les autres mots parlent du jardin.'), odd(['terre', 'terrain', 'enterrer'], 'terrible', 'Les autres mots parlent de la terre.'),
  ]) },
  { ce1: true, ask: 'Trouve l’intrus : le mot qui n’est pas de la même famille.', hint: 'Les mots d’une famille se ressemblent, et leur sens aussi.', items: oddItems([
    odd(['coller', 'décoller', 'recoller'], 'colère', 'Les autres mots parlent de coller.'), odd(['lait', 'laitier', 'laitage'], 'laine', 'Les autres mots parlent du lait.'), odd(['mer', 'marin', 'maritime'], 'merci', 'Les autres mots parlent de la mer.'),
    odd(['porter', 'transporter', 'porteur'], 'portrait', 'Les autres mots parlent de porter.'), odd(['long', 'longueur', 'allonger'], 'linge', 'Les autres mots parlent de la longueur.'), odd(['vent', 'venteux', 'éventail'], 'ventre', 'Les autres mots parlent du vent.'),
  ]) },
  { ce1: false, ask: 'Trouve l’intrus : le mot qui ne va pas avec les autres.', hint: 'Cherche ce que trois mots ont en commun.', items: oddItems([
    odd(['pomme', 'banane', 'fraise'], 'carotte', 'Les autres sont des fruits. La carotte est un légume.'), odd(['table', 'chaise', 'armoire'], 'camion', 'Les autres sont des meubles.'), odd(['train', 'vélo', 'voiture'], 'maison', 'Les autres sont des véhicules.'),
    odd(['rouge', 'bleu', 'vert'], 'rond', 'Les autres sont des couleurs.'), odd(['lundi', 'mardi', 'samedi'], 'janvier', 'Les autres sont des jours de la semaine.'), odd(['marteau', 'scie', 'tournevis'], 'cuillère', 'Les autres sont des outils.'),
  ]) },
  { ce1: true, ask: 'Trouve l’intrus : le mot qui ne va pas avec les autres.', hint: 'Cherche ce que trois mots ont en commun.', items: oddItems([
    odd(['abeille', 'fourmi', 'papillon'], 'araignée', 'Les autres sont des insectes : ils ont six pattes. L’araignée en a huit.'), odd(['boulanger', 'infirmier', 'pompier'], 'voisin', 'Les autres sont des métiers.'), odd(['février', 'juillet', 'octobre'], 'dimanche', 'Les autres sont des mois.'),
    odd(['casserole', 'poêle', 'louche'], 'oreiller', 'Les autres servent à faire la cuisine.'), odd(['joie', 'peur', 'tristesse'], 'chaussure', 'Les autres sont des émotions.'), odd(['chêne', 'sapin', 'pommier'], 'tulipe', 'Les autres sont des arbres. La tulipe est une fleur.'),
  ]) },
  { ce1: true, ask: 'Quel mot peut les nommer tous ?', hint: 'Cherche un mot plus grand, qui contient tous les autres.', items: [
    ['rose, tulipe, marguerite', 'fleur', ['arbre', 'jardin'], 'La rose, la tulipe et la marguerite sont des fleurs.'], ['requin, thon, sardine', 'poisson', ['oiseau', 'mer'], 'Le requin, le thon et la sardine sont des poissons.'], ['pull, pantalon, manteau', 'vêtement', ['laine', 'armoire'], 'Le pull, le pantalon et le manteau sont des vêtements.'],
    ['guitare, piano, tambour', 'instrument', ['chanson', 'outil'], 'La guitare, le piano et le tambour sont des instruments.'], ['pain, fromage, soupe', 'aliment', ['cuisine', 'fruit'], 'Le pain, le fromage et la soupe sont des aliments.'],
  ] },
];

// --- Petits textes originaux : [titre, phrases, [[question, réponse, pièges, numéro de la phrase qui le prouve]]] ---
const STORIES = {
  CP: [
    ['Le chat Filou', ['Filou est un petit chat gris.', 'Ce matin, il grimpe dans un arbre.', 'Il a peur de descendre.', 'Papa prend une échelle et il aide Filou.'],
      [['Où est Filou ?', 'dans un arbre', ['sur un lit', 'dans l’eau'], 1], ['Qui aide Filou ?', 'papa', ['un chien', 'maman'], 3], ['De quelle couleur est Filou ?', 'gris', ['noir', 'roux'], 0]]],
    ['À la plage', ['Lina va à la plage avec Mamie.', 'Elle met son maillot et prend sa pelle.', 'Elle fait un gros château de sable.', 'Une vague arrive : plus de château !'],
      [['Avec qui est Lina ?', 'avec Mamie', ['avec Papa', 'avec un ami'], 0], ['Qui casse le château ?', 'une vague', ['un chien', 'Mamie'], 3], ['Que fait Lina ?', 'un château', ['un gâteau', 'une cabane'], 2]]],
    ['La pluie', ['Tom regarde par la fenêtre.', 'Il prend ses bottes et son parapluie.', 'Dehors, il saute dans les flaques.', 'Il rentre tout mouillé et il rit.'],
      [['Quel temps fait-il ?', 'il pleut', ['il neige', 'il fait beau'], 1], ['Où Tom saute-t-il ?', 'dans les flaques', ['sur son lit', 'dans la mer'], 2], ['Comment est Tom à la fin ?', 'content', ['fâché', 'triste'], 3]]],
    ['Le trésor', ['Le pirate Barbe-Rose a une carte.', 'Il creuse sous un palmier.', 'Il trouve un coffre très lourd.', 'Dedans, il y a des livres !'],
      [['Où creuse le pirate ?', 'sous un palmier', ['dans une grotte', 'sous un lit'], 1], ['Qu’y a-t-il dans le coffre ?', 'des livres', ['de l’or', 'des bijoux'], 3], ['Comment est le coffre ?', 'lourd', ['vide', 'petit'], 2]]],
  ],
  CE1: [
    ['Le phare d’Anouk', ['Anouk habite dans un phare, au bout de l’île.', 'Chaque soir, elle allume la grande lampe pour guider les bateaux.', 'Une nuit, la lampe refuse de s’allumer.', 'Au loin, un bateau s’approche des rochers.', 'Vite, la fillette attrape sa trompette et souffle de toutes ses forces.', 'Le capitaine entend le bruit et tourne la barre juste à temps.'],
      [['Pourquoi Anouk souffle-t-elle dans sa trompette ?', 'pour prévenir le bateau', ['pour s’amuser', 'pour réveiller l’île'], 3], ['Qui est la fillette ?', 'Anouk', ['le capitaine', 'la lampe'], 4], ['À quoi sert la lampe ?', 'à guider les bateaux', ['à lire le soir', 'à chauffer le phare'], 1]]],
    ['Une graine dans la poche', ['En rentrant de l’école, Sami trouve une graine dans sa poche.', 'Il la plante dans un pot et l’arrose un peu chaque matin.', 'Pendant dix jours, rien ne se passe.', 'Sami est déçu, mais il continue.', 'Le onzième jour, une petite tige verte sort de la terre.', 'Il court chercher sa sœur pour la lui montrer.'],
      [['Que fait Sami chaque matin ?', 'il arrose la graine', ['il change le pot', 'il mange une graine'], 1], ['Que voit Sami le onzième jour ?', 'une petite tige', ['une fleur rouge', 'une autre graine'], 4], ['Quel est le caractère de Sami ?', 'patient', ['peureux', 'paresseux'], 3]]],
    ['Le voleur de goûter', ['Depuis lundi, les biscuits de la classe disparaissent.', 'Zoé décide de surveiller le placard pendant la récréation.', 'Elle entend un petit bruit, puis elle voit deux oreilles rondes.', 'Le voleur a une longue queue et des moustaches !', 'La maîtresse sourit et ouvre la fenêtre.', 'L’animal file dans le jardin avec un dernier biscuit.'],
      [['Qui est le voleur ?', 'une souris', ['une élève', 'un oiseau'], 3], ['Quand Zoé surveille-t-elle le placard ?', 'pendant la récréation', ['la nuit', 'à la cantine'], 1], ['Où va l’animal ?', 'dans le jardin', ['dans le placard', 'dans la cour'], 5]]],
    ['La traversée', ['Le petit bateau quitte le port au lever du soleil.', 'À midi, le ciel devient noir et le vent se met à hurler.', 'Les marins baissent les voiles et s’attachent au mât.', 'Une heure plus tard, tout est calme.', 'Un arc-en-ciel apparaît au-dessus de l’eau.', 'Ils arrivent sur l’île juste avant la nuit.'],
      [['Que se passe-t-il à midi ?', 'une tempête', ['un repas', 'un lever de soleil'], 1], ['Qui arrive sur l’île ?', 'les marins', ['les voiles', 'les oiseaux'], 5], ['Quand le bateau part-il ?', 'le matin', ['le soir', 'à midi'], 0]]],
  ],
};
const allStories = () => Object.values(STORIES).flat();
const storyHTML = (q, proof) => `<b class="story-title">${q.title}</b> ${q.text.map((s, i) => (i === proof ? `<mark class="good">${s}</mark>` : `<span data-part>${s}</span>`)).join(' ')}`;
const buildStory = ([title, text, asks], i) => { const [ask, ans, traps, proof] = asks[i]; return { title, text, ask, ans, proof, options: shuffle([ans, ...traps]) }; };

const ABC = 'abcdefghijklmnopqrstuvwxyz';
const alphabetHTML = (marks) => `<div class="abc">${[...ABC].map((l) => `<span class="${marks.includes(l) ? 'cur' : ''}">${l}</span>`).join('')}</div>`;
const ABC_WORDS = { CP: 'ami bateau canard drapeau étoile fleur gâteau hibou île jupe lune mouton nuage orange pirate requin souris tortue vague zèbre'.split(' '), CE1: ['balle bille botte brique', 'cage chat citron coq', 'fée fille fleur four', 'main mer miel moto', 'page pelle pirate pomme', 'rame reine rire robe', 'sable sel singe soupe', 'table terre tigre train'] };
const plain = (w) => w.normalize('NFD').replace(/\p{M}/gu, '');

// --- Lettres jumelles : ce qui change entre les deux mots, c'est seulement la paire de lettres ---
// Sans `words`, les deux lettres se confondent à l'œil seulement ; sans `look`, à l'oreille seulement
const TWINS = {
  bd: { tip: 'Le b a son ventre à droite. Le d a son ventre à gauche.', words: ['bain daim', 'bon don', 'bois doigt', 'boue doux', 'banc dent'], look: 'bdpq' },
  pb: { tip: 'Mets ta main devant ta bouche : on sent plus d’air avec le p.', words: ['poule boule', 'pain bain', 'poire boire', 'pont bon', 'pull bulle'], look: 'pbqd' },
  td: { tip: 'Pose la main sur ta gorge : elle vibre avec le d, pas avec le t.', words: ['toit doigt', 'temps dent', 'tu du', 'tard dard'], look: 'tlfi' },
  fv: { tip: 'Pose la main sur ta gorge : elle vibre avec le v, pas avec le f.', words: ['fou vous', 'faux veau', 'fer ver', 'foire voir'], look: 'vwuy' },
  cg: { tip: 'Pose la main sur ta gorge : elle vibre avec le g de gare, pas avec le c de car.', words: ['car gare', 'classe glace', 'cou goût', 'camp gant'], look: 'coea' },
  chj: { name: 'ch / j', tip: 'Pose la main sur ta gorge : elle vibre au début de joue, pas au début de chou.', words: ['chou joue', 'bouche bouge', 'cache cage', 'char jarre'] },
  pq: { tip: 'Le p a son ventre à droite. Le q a son ventre à gauche.', look: 'pqbd' },
  un: { tip: 'Le u est ouvert en haut. Le n est ouvert en bas.', look: 'unmv' },
  mn: { tip: 'Le m a trois jambes. Le n a deux jambes.', words: ['mou nous', 'main nain', 'mer nerf', 'mot nos'], look: 'mnuw' },
};
const twinName = (k) => TWINS[k].name || [...k].join(' / ');
const listenCard = (label, text) => {
  const card = h(`<div class="blocks-card listen-card"><button class="seg-btn" type="button">🔊 ${label}</button></div>`);
  card.querySelector('button').addEventListener('click', () => speak(text));
  return card;
};
const listened = (T) => ({ ...T, render(body, q, api) { body.append(listenCard('Réécouter', `${q.say}.`)); T.render(body, q, api); } });

const FRANCAIS_ROOMS = {
  jumelles: {
    subject: 'lecture',
    make() {
      const pair = pick(S.ped.jumelles);
      const T = TWINS[pair];
      if (!T.words || (T.look && Math.random() < 0.4)) {
        // une grille où la lettre cherchée apparaît plusieurs fois parmi celles qui lui ressemblent
        const letter = pick([...T.look.slice(0, 2)]);
        const n = rand(3, 4);
        return { pair, letter, grid: shuffle([...Array(n).fill(letter), ...Array.from({ length: 12 - n }, () => pick([...T.look].filter((x) => x !== letter)))]) };
      }
      const twins = pick(T.words).split(' ');
      const ans = pick(twins);
      const others = shuffle(T.words.flatMap((w) => w.split(' ')).filter((w) => !twins.includes(w)));
      return { pair, ans, say: ans, options: shuffle([...twins, ...others.slice(0, S.ped.choices - 2)]) };
    },
    every: () => Object.entries(TWINS).flatMap(([pair, T]) => [...(T.look ? [{ pair, letter: T.look[0], grid: [] }] : []), ...(T.words || []).flatMap((w) => w.split(' ').map((ans) => ({ pair, ans, say: ans, options: w.split(' ') })))]),
    play: (q) => { if (q.say) speak(`${q.say}.`); },
    instruction: (q) => (q.letter ? 'Touche toutes les lettres comme le modèle.' : `Écoute le mot, puis ${U.va} ${U.laBonne} !`),
    hint: (q) => ({ show: TWINS[q.pair].tip, say: TWINS[q.pair].tip }),
    explain: (q, w) => (q.letter ? { show: TWINS[q.pair].tip, html: `<div class="ex-op">${q.letter} ≠ ${w}</div>${note(TWINS[q.pair].tip)}`, say: TWINS[q.pair].tip }
      : { ...explainWord(q.ans, w), show: TWINS[q.pair].tip, say: `Le bon mot, c'est ${q.ans}. ${TWINS[q.pair].tip}` }),
    render(body, q, api) {
      if (!q.letter) {
        body.append(listenCard('Réécouter', `${q.say}.`));
        buildIslands(body, q.options.map((o) => ({ correct: o === q.ans, value: o, html: wordOption(o, q) })), api);
        return;
      }
      let left = q.grid.filter((x) => x === q.letter).length;
      const el = h(`<div class="hunt">${bigCard(q.letter)}<div class="hunt-grid">${q.grid.map((x) => `<button type="button" class="tile" data-l="${x}">${x}</button>`).join('')}</div></div>`);
      el.addEventListener('click', (e) => {
        const b = e.target.closest('.tile');
        if (!b || b.classList.contains('found') || !left) return;
        if (b.dataset.l !== q.letter) { restart(b, 'shake'); api.fail(undefined, b.dataset.l); return; }
        b.classList.add('found');
        SFX.pop();
        if (!--left) { SFX.unlock(); setTimeout(() => api.success(), 500); }
      });
      body.append(el);
    },
  },

  syllabe: listened(choiceRoom('lecture', {
    make() {
      const options = pick(SYLLABLES[S.ped.sons === 'tous' ? 'CE1' : 'CP']).split(' ');
      const ans = pick(options);
      return { ans, say: ans, options: shuffle(options) };
    },
    every: () => Object.values(SYLLABLES).flat().flatMap((g) => g.split(' ').map((ans) => ({ ans, say: ans, options: g.split(' ') }))),
    play: (q) => speak(`${q.say}.`),
    instruction: () => `Écoute la syllabe, puis ${U.va} ${U.laBonne} !`,
    hint: () => ({ show: `Écoute encore, puis lis ${U.chaque} tout bas.`, say: `Écoute encore, puis lis ${U.chaque} tout bas.` }),
    explain: (q, w) => ({ ...explainWord(q.ans, w), show: 'Regarde les lettres en couleur 👀', say: `Toi, tu as choisi ${w}. La bonne syllabe, c’est ${q.ans}. Regarde bien les lettres en couleur.` }),
    option: wordOption,
  })),

  sonMot: listened(choiceRoom('lecture', (() => {
    const build = ([e, word, ans, traps]) => ({ e, word, say: word, ans, options: shuffle([ans, ...traps]) });
    return {
      make: () => build(pick(SOUNDS.filter((x) => S.ped.sons === 'tous' || !x[4]))),
      every: () => SOUNDS.map(build),
      play: (q) => speak(`${q.say}.`),
      instruction: () => 'Écoute le mot. Quelles lettres font un son que tu entends ?',
      hint: () => ({ show: 'Répète le mot lentement, et écoute chaque son.', say: 'Répète le mot lentement, et écoute chaque son.' }),
      explain: (q, w) => ({ show: 'Regarde le mot écrit 👇', html: `<div class="ex-op">${q.e} ${q.word.replace(q.ans, `<mark class="good">${q.ans}</mark>`)}</div>${note(`Tu as choisi « ${w} ».`)}`, say: `Regarde les lettres en couleur dans le mot ${q.word}.` }),
      card: (q) => `<div class="big-emoji">${q.e}</div>`,
      option: wordOption,
    };
  })())),

  dictee: {
    subject: 'lecture',
    make() {
      const q = readSpell(pick(SPELL[isCE1() ? 'CE1' : 'CP']));
      const extra = Aides.on('juste') ? [] : shuffle(['a', 'i', 'o', 'u', 'e', 'l', 'r', 't', 'n', 'ou', 'on', 'an', 'oi', 'ch'].filter((x) => !q.parts.includes(x))).slice(0, isCE1() ? 3 : 2);
      return { ...q, tiles: shuffle([...q.parts, ...extra]) };
    },
    every: () => Object.values(SPELL).flat().map((l) => { const q = readSpell(l); return { ...q, tiles: q.parts }; }),
    play: (q) => speak(`${q.word}.`),
    instruction: () => 'Écoute le mot, puis écris-le avec les étiquettes.',
    hint: () => ({ show: 'Dis le mot lentement, un son après l’autre.', say: 'Dis le mot lentement, un son après l’autre.' }),
    explain: (q, w) => ({ show: 'Compare les deux mots 👀', html: explainWord(q.word, w).html, say: `Regarde bien les lettres en couleur, puis écris le mot ${q.word}.` }),
    render(body, q, api) {
      const first = Aides.on('depart') ? [q.tiles.indexOf(q.parts[0])] : [];
      let used = [...first];
      let solved = false;
      const el = h(`<div class="spell"><div class="big-emoji">${q.e}</div><div class="spell-word" aria-live="polite"></div>
        <div class="tiles">${q.tiles.map((t, i) => `<button type="button" class="tile" data-i="${i}">${t}</button>`).join('')}</div>
        <div class="vault-btns"><button class="btn ghost undo" type="button">⌫ Effacer</button><button class="btn go check" type="button">C’est écrit ! ${U.signe}</button></div></div>`);
      const word = () => used.map((i) => q.tiles[i]).join('');
      const draw = () => {
        const box = el.querySelector('.spell-word');
        if (Aides.on('cases')) box.innerHTML = Array.from({ length: Math.max(q.parts.length, used.length) }, (_, i) => `<span class="slot">${used[i] === undefined ? '' : q.tiles[used[i]]}</span>`).join('');
        else box.textContent = word() || '…';
        el.querySelectorAll('.tile').forEach((b) => { b.disabled = used.includes(Number(b.dataset.i)); });
      };
      draw();
      el.querySelector('.tiles').addEventListener('click', (e) => { const b = e.target.closest('.tile'); if (b && !solved && !b.disabled) { used.push(Number(b.dataset.i)); SFX.pop(); draw(); } });
      el.querySelector('.undo').addEventListener('click', () => { if (!solved && used.length > first.length) { used.pop(); SFX.click(); draw(); } });
      el.querySelector('.check').addEventListener('click', () => {
        if (solved || !used.length) return;
        if (word() === q.word) { solved = true; SFX.unlock(); setTimeout(() => api.success(), 500); return; }
        restart(el.querySelector('.spell-word'), 'shake');
        api.fail(undefined, word());
      });
      if (Aides.on('modele')) {
        const model = h(`<div class="spell-model">${q.word}</div>`);
        el.prepend(model);
        setTimeout(() => model.remove(), 3000);
      }
      body.append(listenCard('Réécouter le mot', `${q.word}.`), el);
    },
  },

  bonneLettre: bankRoom(LETTER_GROUPS),
  typePhrase: bankRoom(PHRASE_GROUPS),
  accord: bankRoom(ACCORD_GROUPS),
  vocabulaire: (() => {
    const T = bankRoom(VOCAB_GROUPS);
    return { ...T, render(body, q, api) { T.render(body, q, api); if (!q.card) body.querySelector('.sentence').remove(); } }; // l'intrus : les îles suffisent
  })(),

  texte: choiceRoom('lecture', {
    make: () => buildStory(pick(STORIES[isCE1() ? 'CE1' : 'CP']), rand(0, 2)),
    every: () => allStories().flatMap((s) => s[2].map((_, i) => buildStory(s, i))),
    instruction: (q) => `Lis le texte. ${q.ask}`,
    hint: (q) => ({ show: 'Relis le texte : la réponse est dedans, ou elle se devine 🔍', say: `${q.title}. ${q.text.join(' ')}` }),
    explain: (q) => ({ show: 'Relis la phrase en couleur 👇', html: `<div class="story">${storyHTML(q, q.proof)}</div>`, say: `Écoute bien cette phrase. ${q.text[q.proof]} ${q.ask}` }),
    card: (q) => `<div class="story">${storyHTML(q)}</div>`,
    option: wordOption,
  }),

  alphabet: (() => { const T = choiceRoom('lecture', {
    make() {
      if (Math.random() < 0.35) {
        const target = (isCE1() ? pick(ABC_WORDS.CE1).split(' ') : shuffle(ABC_WORDS.CP).slice(0, 3)).sort((a, b) => (plain(a) < plain(b) ? -1 : 1));
        let words = shuffle(target);
        while (words.join() === target.join()) words = shuffle(target); // déjà rangés, il n'y aurait rien à faire
        return { words, target };
      }
      if (Math.random() < 0.5) {
        const after = Math.random() < 0.5;
        const i = rand(2, 23);
        const ans = ABC[i + (after ? 1 : -1)];
        return { after, letter: ABC[i], ans, options: withTraps(ans, [ABC[i - (after ? 1 : -1)], ABC[i + (after ? 2 : -2)]], 3) };
      }
      const options = isCE1() ? shuffle(pick(ABC_WORDS.CE1).split(' ')).slice(0, 3) : shuffle(ABC_WORDS.CP).slice(0, 3);
      return { ans: [...options].sort((a, b) => (plain(a) < plain(b) ? -1 : 1))[0], options };
    },
    instruction: (q) => (q.target ? 'Range les mots dans l’ordre du dictionnaire.' : q.letter ? `Quelle lettre vient juste ${q.after ? 'après' : 'avant'} celle-ci dans l’alphabet ?` : 'Quel mot vient en premier dans le dictionnaire ?'),
    hint: (q) => ({ show: 'Récite l’alphabet dans ta tête.', say: 'Récite l’alphabet dans ta tête.', html: alphabetHTML(q.letter ? [q.letter] : []) }),
    explain(q, x) {
      if (q.target) return T.explain({ ans: q.target[x.pos] }, x.w);
      const w = x;
      const same = !q.letter && plain(w)[0] === plain(q.ans)[0];
      const say = q.letter ? 'Regarde l’alphabet, et trouve les voisines de cette lettre.' : same ? 'La première lettre est la même : on compare la deuxième lettre.' : 'On compare la première lettre de chaque mot.';
      return { show: say, html: `${q.letter ? '' : `<div class="ex-op">${w} · ${q.ans}</div>`}${alphabetHTML(q.letter ? [q.letter] : [w, q.ans].map((x) => plain(x)[same ? 1 : 0]))}${note(say)}`, say };
    },
    card: (q) => (q.letter ? bigCard(q.after ? `${q.letter} ➜ ${HOLE}` : `${HOLE} ➜ ${q.letter}`) : ''),
    option: wordOption,
  });
  return { ...T, render(body, q, api) {
    if (!q.target) { T.render(body, q, api); return; }
    const el = h(`<div class="sorting"><ol class="sorted">${q.target.map((_, i) => `<li><small>${i + 1}</small><b></b></li>`).join('')}</ol>
      <div class="tiles">${q.words.map((w) => `<button type="button" class="tile" data-w="${w}">${w}</button>`).join('')}</div></div>`);
    let pos = 0;
    el.querySelector('.tiles').addEventListener('click', (e) => {
      const b = e.target.closest('.tile');
      if (!b || b.disabled) return;
      const { w } = b.dataset;
      if (w !== q.target[pos]) { restart(b, 'shake'); api.fail(undefined, { w, pos }); return; }
      el.querySelectorAll('.sorted b')[pos].textContent = w;
      b.disabled = true;
      api.clearWhy();
      SFX.pop();
      if (++pos === q.target.length) { SFX.unlock(); setTimeout(() => api.success(), 500); }
    });
    body.append(el);
  } }; })(),

  infinitif: choiceRoom('lecture', (() => {
    const VERBS = ['être', 'avoir', 'chanter', 'jouer', 'regarder', 'sauter', 'parler'];
    const build = (verb, tense, i) => {
      const forms = conjugate(verb, tense);
      const trap = IRREGULAR[verb] ? verb === 'être' ? 'avoir' : 'être' : forms[4] === forms[i] ? `${verb.slice(0, -2)}é` : `${verb.slice(0, -2)}ez`;
      const other = VERBS[2 + ((VERBS.indexOf(verb) + 2) % 5)];
      return { verb, form: forms[i], who: PERSONS[i][0], ans: verb, options: shuffle([verb, trap, other]) };
    };
    return {
      make: () => build(pick(VERBS), pick(S.ped.tenses), rand(0, 5)),
      every: () => VERBS.flatMap((v) => Object.keys(TENSES).flatMap((t) => PERSONS.map((_, i) => build(v, t, i)))),
      instruction: () => 'Quel est l’infinitif de ce verbe ?',
      hint: () => ({ show: 'Dis : il est en train de… et complète avec le verbe.', say: 'Dis : il est en train de, et complète avec le verbe.' }),
      explain: (q, w) => ({ show: 'L’infinitif, c’est le nom du verbe 👇', html: `<div class="ex-op">${pronoun(q.who, q.form)}${q.form} ➜ ${q.verb}</div>${note(`Tu as choisi « ${w} ».`)}`, say: `L’infinitif, c’est le nom du verbe. Ici, c’est le verbe ${q.verb}.` }),
      card: (q) => `<div class="sentence">${pronoun(q.who, q.form)}<u>${q.form}</u></div>`,
      option: wordOption,
    };
  })()),
};
