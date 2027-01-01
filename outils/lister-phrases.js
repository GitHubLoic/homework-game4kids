// Écrit la liste de tout ce que les professeurs peuvent dire, puis vérifie qu'il ne manque rien.
// Usage : node outils/lister-phrases.js <adresse du jeu> <fichier de sortie>   (demande Playwright)
const { chromium } = require('playwright');
const fs = require('fs');

function lister() {
  const list = new Map();
  const put = (text, end) => { const k = GameVoice.key(text, end); if (!list.has(k)) list.set(k, GameVoice.forEar(text.replace(/[«»]/g, '').replace(/[^\p{L}\p{N}\s.,!?'’:-]/gu, '').replace(/\s+/g, ' ').trim())); };
  const all = (...texts) => texts.forEach((t) => GameVoice.sentences(t.replace(/[«»]/g, '')).forEach((s) => put(s, GameVoice.endOf(s)))); // phrases entières
  const mid = (...texts) => texts.forEach((t) => put(`${t},`, ',')); // milieu de phrase
  const fin = (...texts) => texts.forEach((t) => put(`${t}.`, '.')); // fin de phrase
  const ask = (...texts) => texts.forEach((t) => put(`${t} ?`, '?')); // fin de question
  const upTo = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

  // Nombres : de 0 à 99, et les centaines
  upTo(0, 99).forEach((n) => { mid(`${n}`); fin(`${n}`); ask(`${n}`); });
  upTo(1, 9).forEach((c) => { const x = c === 1 ? 'cent' : `${numberWords(c)} cent`; mid(x); [`${c * 100}`].forEach((n) => { mid(n); fin(n); ask(n); }); });
  upTo(0, 10).forEach((n) => {
    mid(`c'est ${plural(n, 'dizaine')}`, plural(n, 'dizaine'), `a ${plural(n, 'dizaine')}`, `il faut ${plural(n, 'barre')} de dix`, plural(n, 'barre'), `${plural(n, 'barre')} de dix`, `et ${plural(n, 'cube')}`);
    fin(`${plural(n, 'barre')} de dix`, plural(n, 'cube'), `et ${plural(n, 'unité')}`, `et ${plural(n, 'cube')}`, `en a ${n}`, `et ${n}`, `et j'avance de ${n}`, `Les deux nombres ont ${plural(n, 'dizaine')}`);
    mid(`et ${plural(n, 'unité')}`, `et j'avance de ${n}`, `et je recule de ${n}`);
    if (n) { mid(`c'est ${plural(n, 'centaine')}`, `il faut ${plural(n, 'plaque')} de cent`); fin(`ça fait ${plural(n, 'centaine')}`); }
  });
  [...upTo(0, 10), 20, 30, 40].forEach((n) => ['plus', 'moins'].forEach((op) => { mid(`${op} ${n}`); ask(`${op} ${n}`); }));
  upTo(1, 18).forEach((n) => fin(`et ${plural(n, 'étoile')}`));
  mid('Toi, tu as choisi', 'Tu as choisi', 'Le bon nombre se lit', 'Pour faire', `${U.dansTa}, il y a`, `${U.dansTa}, ça fait`, 'ça fait', "c'est",
    `${cap(U.quelle)} montre le nombre`, `${cap(U.quelle)} range bien le nombre`, 'Combien font', "Comment s'écrit",
    'Le chiffre de gauche, ce sont les dizaines', 'Le chiffre de droite, ce sont les unités', 'Il reste encore', 'Je pars de', 'en comptant sur mes doigts',
    'On commence par les unités', 'Puis les dizaines', "Le plus grand qui reste, c'est", "Le plus petit qui reste, c'est",
    "On regarde d'abord les dizaines", 'Alors on regarde les unités', 'Donc, le nombre');
  const [avant, apres] = U.charge('#').split('#');
  mid(avant.trim()); fin(apres.trim()); // le nombre est enregistré à part
  fin('est plus petit', 'est plus grand', 'attention aux dizaines !', "c'est un de trop", "c'est deux de trop", "c'est un de moins", "c'est deux de moins");
  ask('en lettres', 'ça fait combien');
  mid('Tu as chargé', 'Il en faut');
  all('Ajoute des blocs. Enlève des blocs. Ajoute des cubes. Enlève des cubes.');
  all(`${cap(U.va)} ${U.laBonne} !`, 'Recompte doucement !', 'On passe par dix.', 'À toi de trouver le dernier !', 'Dix unités, ça fait une dizaine de plus.', 'Alors, ça fait combien ?',
    'Attention, tu as inversé les dizaines et les unités.', 'Attention, tu as mélangé l’ordre des chiffres.', 'À gauche les centaines, au milieu les dizaines, à droite les unités.',
    "Ce nombre s'écrit avec trois chiffres seulement. On ne colle pas les deux morceaux.", 'Pas de dizaines ni d’unités : on écrit des zéros.',
    'Une barre vaut dix, un cube vaut un.', "Regarde d'abord les dizaines.", 'Compte les ronds avec ton doigt.',
    U.plein, U.pleinDizaines, 'Dix dizaines, ça fait une centaine !', 'Dix unités font une dizaine, et dix dizaines font une centaine !', 'Dix unités, ça fait une dizaine !',
    '10 dizaines , 1 centaine ! Elles se sont collées en une plaque !', '10 unités , 1 dizaine… et 10 dizaines , 1 centaine !', '10 unités , 1 dizaine ! Elles se sont collées !');

  // Phrases « sujet + action »
  SUBJECTS.forEach((s) => [s.sg, `deux ${s.pl}`, `trois ${s.pl}`].forEach((x) => { mid(cap(x)); fin(x); }));
  ACTIONS.forEach((a) => fin(a.sg, a.pl));
  mid('La phrase parle de', `${cap(U.surTa)}, c'est`, 'La phrase dit', "Le premier mot, c'est", 'Juste après', "le mot qui suit, c'est", 'Toi, tu as pris', "Le bon mot, c'est", 'On dit');
  fin('il vient plus tard');
  ['un seul', 'deux', 'trois'].forEach((n) => all(`Dans la phrase, il y en a ${n}. ${cap(U.surTa)}, il y en a ${n}.`));
  all(`${cap(U.surTa)}, ce n'est pas ça !`, 'Une phrase commence toujours par une majuscule.', 'Il a le point : c’est la fin de la phrase !',
    'Les deux se ressemblent, mais regarde bien les lettres en couleur : elles changent tout !');

  // Mots seuls
  const words = new Set([...WORDS.flatMap((w) => w.slice(1)), ...dailyWords(), ...HOMOPHONES.flat()]);
  Object.entries(WORD_BANK).forEach(([w, b]) => { [w, ...b.near].forEach((x) => words.add(x)); put(`${w}.`, '~'); b.sentences.forEach(([t]) => all(t.replace('___', t.startsWith('___') ? cap(w) : w))); });
  SUBJECTS.forEach((s) => [...s.sg.split(' '), s.pl].forEach((x) => words.add(x)));
  ACTIONS.forEach((a) => `${a.sg} ${a.pl}`.split(' ').forEach((x) => words.add(x)));
  words.forEach((w) => fin(w));

  // Singulier / pluriel
  const same = [...NOUNS.map((n) => n.sg), ...SUBJECTS.map((s) => s.sg.split(' ').pop()), ...ACTIONS.flatMap((a) => { const [v, ...rest] = a.sg.split(' '); return [v, rest.join(' ')]; })];
  same.forEach((x) => mid(x));
  all("Les indices, ce sont les morceaux qui changent.");
  fin("c'est pareil au singulier et au pluriel : ce n'est pas un indice");
  const sgD = ['un', 'le', 'une', 'la']; const plD = ['des', 'les', 'deux', 'trois'];
  sgD.forEach((d) => { all(`${d}, c'est un petit mot du singulier : il n’y en a qu’un.`); [2, 3].forEach((n) => all(clueSay({ plural: false, pieces: [{ t: d, kind: 'det' }, ...Array(n - 1).fill({ t: '' })] }))); });
  plD.forEach((d) => { all(`${d}, c'est un petit mot du pluriel : il y en a plusieurs.`); ['s', 'x'].forEach((f) => [[], [{ t: 'nt', kind: 'verbe' }]].forEach((v) => all(clueSay({ plural: true, pieces: [{ t: d, kind: 'det' }, { t: f, kind: 'fin' }, ...v] })))); });
  ['s', 'x'].forEach((f) => ['', ', et le verbe prend n t'].forEach((v) => all(`Au pluriel, le nom prend un ${f} à la fin${v}.`)));
  [2, 3].forEach((n) => all(`Oui, c’est le pluriel ! Qu’est-ce qui te le dit ? Touche les ${n} indices.`));
  all('Oui, c’est le singulier ! Qu’est-ce qui te le dit ? Touche l’indice.', 'Maintenant, touche les indices dans les mots', 'Ce morceau-là ne change pas entre un et plusieurs. Cherche ailleurs !');

  // Nature des mots
  GRAMMAR_SENTENCES.map(parseGrammar).forEach((words) => {
    words.forEach((w, i) => { all(`Oui ! Regarde bien ! ${wordNature(words, i)}`); if ('dnvapr'.includes(w.k)) all(natureClue(words, i)); });
    ['d', 'n', 'v', 'a', 'p', 'r'].forEach((k) => { const same = words.filter((w) => w.k === k); if (same.length > 1) all(`Oui ! Les ${NATURES[k].many} sont ${same.map((w) => w.t.toLowerCase()).join(' et ')}.`); });
  });
  ['d', 'n', 'v', 'a', 'p', 'r'].forEach((k) => {
    all(NATURE_TIPS[k], `Toi, tu cherches ${NATURES[k].a}. Tu as choisi ${NATURES[k].label}.`, `Ce n’est pas ${NATURES[k].a}.`, `Trouve ${NATURES[k].one} de la phrase !`);
    [2, 3].forEach((n) => all(`Trouve les ${n} ${NATURES[k].many} de la phrase !`));
  });

  // CE1 : multiplication, problèmes, heure, monnaie, conjugaison
  upTo(2, 10).forEach((n) => { mid(`fois ${n}`, `c'est ${n} paquets`, `Compte de ${n} en ${n}`); ask(`fois ${n}`); fin(`de ${n}`); });
  mid('100');
  all(ROOM_TYPES.probleme.instruction({}), 'À toi de finir le calcul !', 'Combien y en a-t-il maintenant ? Combien en reste-t-il ? Combien de ballons a Zoé ? Combien de marins sont réveillés ? Combien y a-t-il de marins en tout ? Combien de gâteaux pour chaque enfant ?', ...PROBLEMS.map((p) => p.why));
  mid('Dans le coffre, il y a', 'J’en ajoute', 'Léo a', 'Zoé en a', 'Dans le filet, il y a', 'Sur le bateau, il y a', 'Il y a', 'Dans chaque barque, il y a', 'Je partage', 'gâteaux entre');
  fin('pièces', 'ballons', 'de plus', 'poissons', 'poissons s’échappent', 'marins', 'marins dorment', 'barques', 'enfants');
  const hours = upTo(1, 12).flatMap((n) => [0, 15, 30, 45].map((m) => hourText(n * 60 + m)));
  hours.forEach((t) => { fin(t); ask(t); });
  mid('Quelle horloge montre', 'Il est');
  all('Quelle heure est-il sur cette horloge ?', CE1_ROOMS.heure.hint().say, ...Object.values(MINUTE_RULES));
  upTo(0, 99).forEach((n) => { fin(plural(n, 'euro')); mid(plural(n, 'euro')); });
  upTo(1, 9).forEach((n) => fin(`${n * 10} centimes`, `et ${n * 10} centimes`));
  mid('Il faut payer', 'Tu as mis');
  all('Touche les pièces et les billets. Voici une façon de payer. Le comptoir est plein !', CE1_ROOMS.monnaie.hint().say);
  Object.entries(TENSES).forEach(([tense, [, when]]) => {
    mid(when);
    Object.keys(CONJ_VERBS).forEach((v) => conjugate(v, tense).forEach((f, i) => PERSONS[i].forEach((p) => mid(pronoun(p, f) + f))));
  });
  fin(...Object.values(CONJ_VERBS));
  all('Quelle forme du verbe va dans la phrase ?', 'Regarde le tableau, et cherche la ligne du même pronom.', 'Regarde le petit mot du temps : maintenant, avant ou demain.', ...PERSONS.map(([p]) => `Cette forme va avec ${p}.`));

  // Le reste du programme. Les phrases sans nombre sont enregistrées entières ; autour d'un nombre, chaque morceau l'est à part.
  const pieces = (text) => text && GameVoice.sentences(text.replace(/[«»]/g, '').replace(/\s*[→+·•]\s*/g, ', ')).forEach((s) => {
    if (!/\d/.test(s)) { all(s); return; }
    const parts = s.split(/\d+/).map((x) => x.replace(/^[\s,:;.!?…]+|[\s,:;.!?…]+$/g, ''));
    parts.forEach((x, i) => { if (/[\p{L}]/u.test(x)) { if (i < parts.length - 1) mid(x); else if (GameVoice.endOf(s) === '?') ask(x); else fin(x); } });
  });
  const sayAll = (T, q) => {
    pieces(T.instruction(q));
    const hi = T.hint(q); pieces(hi.say || hi.show);
    if (q.say) fin(q.say);
    (q.options || []).filter((o) => o !== q.ans).forEach((w) => pieces(T.explain(q, w).say));
    (q.options || []).forEach((o) => { if (/^\p{L}/u.test(o)) fin(String(o).replace(/[.?!]$/, '')); });
  };
  mid('une');
  const saved = [S.level, S.ped];
  ['CP', 'CE1'].forEach((level) => [0, 15].forEach((clock) => {
    S.level = level; S.ped = Object.assign(presetFor(level), { clock, cents: level === 'CE1', euros: 50, fractions: 'toutes', tables: ['2', '5', '7'], tenses: Object.keys(TENSES) });
    ['fois', 'probleme', ...Object.keys(MATHS_ROOMS).filter((t) => !['trajet', 'posee'].includes(t)), 'alphabet'].forEach((t) => { for (let i = 0; i < 2500; i++) sayAll(ROOM_TYPES[t], ROOM_TYPES[t].make(level)); });
  }));
  [S.level, S.ped] = saved;
  Object.values(FRANCAIS_ROOMS).filter((T) => T.every).forEach((T) => T.every().forEach((q) => sayAll(T, q)));
  Object.values(SPELL).flat().map(readSpell).forEach((q) => { fin(q.word); all(FRANCAIS_ROOMS.dictee.explain(q, 'x').say); });
  allStories().forEach(([title, text]) => all(`${title}.`, ...text));
  all(MATHS_ROOMS.trajet.instruction(), ...['avancer', 'gauche', 'droite'].map((s) => MATHS_ROOMS.trajet.hint({ best: [s] }).say), ...[true, false].map((crash) => MATHS_ROOMS.trajet.explain({}, { crash }).say));
  all(MATHS_ROOMS.posee.instruction(), ...['+', '−'].map((op) => MATHS_ROOMS.posee.hint({ op }).say), ...COLUMN_NAMES.map((n) => `Regarde la colonne des ${n}.`), 'N’oublie pas la retenue.', 'On a cassé un paquet de dix.');
  upTo(0, 19).forEach((n) => { mid(`plus ${n}`, `moins ${n}`); });

  // Consignes et indices sans nombre, encouragements, accueil, trésor
  const { hint: H, instruction: I } = Object.fromEntries(['hint', 'instruction'].map((f) => [f, (t, q) => { const r = ROOM_TYPES[t][f](q); return r.say || r.show || r; }]));
  ['phrase', 'mot', 'ordreMots', 'indices', 'natureMot'].forEach((t) => all(I(t, {})));
  ['choix', 'indices'].forEach((phase) => all(H('indices', { phase })));
  all(H('natureMot', { items: [{ words: [{ t: 'x' }], target: 0 }], cur: 0 }), H('blocs', {}), H('centaines', { kind: 'tableau' }), H('centaines', { kind: 'blocs' }), H('calcul', { op: '+', a: 20, b: 20 }), H('calcul', { op: '-', a: 29, b: 4 }));
  [true, false].forEach((v) => all(I('blocs', { asText: v }), I('ordre', { desc: v }), H('ordre', { desc: v }), I('ecouteMot', { listen: v }), I('lettres', { toWords: false }), I('phraseTrou', { text: 'x' })));
  all(I('centaines', { kind: 'blocs' }), I('centaines', { kind: 'texte' }));
  all(...BRAVO.map((t) => t.replace(' {name}', '')), ...U.oups, ...PROF.cheer, 'À toi de jouer !', 'Bonjour !', "Tu m'entends bien ?", U.carte.ferme, U.tresor.dit, ...(U.phrases || []));

  Object.values(Observer.TESTS).forEach((T) => all(T.ask, T.askNumber || ''));

  // Maternelle
  const { petiteLettre: L, petitCompte: N, petiteCollection: C } = ROOM_TYPES;
  all(L.instruction(), N.instruction(), 'Comptons ensemble.', U.modele,
    'Cette lettre ne se prononce pas. Regarde la lettre dans l’aide. On ne l’entend pas.', 'Bravo ! Oui !');
  mid('Écoute le début du mot');
  // « Oui, c'est le G de grenouille ! », « Non, grenouille ne commence pas » + « par un R. » : le nom des lettres est écrit comme il se dit
  const NOMS = { A: 'a', B: 'bé', C: 'cé', D: 'dé', E: 'eu', F: 'effe', G: 'gé', H: 'ache', I: 'i', J: 'ji', K: 'ka', L: 'elle', M: 'aime', N: 'haine', O: 'o', P: 'pé', Q: 'cu', R: 'ère', S: 'esse', T: 'té', U: 'u', V: 'vé', W: 'double vé', X: 'ixe', Y: 'i grec', Z: 'zède' };
  const lettre = (text, end, l) => list.set(GameVoice.key(text, end), text.replace(/’/g, '\'').replace(new RegExp(`(le|un) ${l}(?= |$)`), `$1 ${NOMS[l]}`) + end);
  ALPHABET.forEach((l) => {
    lettre(GameVoice.sentences(letterYes(l))[0].replace(/ !$/, ''), '.', l);
    mid(`Non, ${LETTER_CLUES[l][0]} ne commence pas`);
    lettre(`par un ${l}`, '.', l);
  });
  Object.values(LETTER_CLUES).forEach(([w]) => { fin(w); put(`${w}.`, '~'); put(`${w}.`, '^'); }); // « ~ » lentement, « ^ » le début du mot
  upTo(0, 10).forEach((n) => { const x = U.objets(n); fin(x); all(U.prepare(n), `Il y a ${x} en tout. Il faut ${x}. Ajoute encore ${x}. Retire ${x}.`); });
  Object.values(PROFS).forEach((p) => all(`Je suis ${p.intro}.`));
  U.mondes.forEach((w) => mid(`Tu as gagné ${w.rewardName}`));
  return [...list];
}

// Tire des milliers d'exercices au hasard et relève les phrases impossibles à dire
function verifier() {
  const missing = new Map();
  let count = 0;
  const said = (t, type) => {
    const old = GameVoice.speak; let ok = true;
    GameVoice.speak = (x, o) => { count++; ok = !!GameVoice.plan(x, o); if (!ok) missing.set(x, type); return {}; };
    speak(t); GameVoice.speak = old;
  };
  S.voice = true; S.profVoices = {};
  Object.keys(LEVEL_PRESETS).forEach((level) => {
    S.level = level;
    S.ped = presetFor(level);
    Object.assign(S.ped, { tables: ['2', '3', '4', '5', '6', '7', '8', '9', '10'], clock: 15, euros: 99, cents: level === 'CE1', tenses: Object.keys(TENSES), fractions: 'toutes', sons: 'tous', regles: Object.keys(SPELL_RULES), jumelles: Object.keys(TWINS), natures: ['d', 'n', 'v', 'a', 'p', 'r'] }); // tout ce que le parent peut choisir
    Object.entries(ROOM_TYPES).filter(([, T]) => !!T.maternelle === isMaternelle()).forEach(([type, T]) => {
      for (let n = 0; n < (type === 'trajet' ? 40 : 1200); n++) {
        const q = T.make(level);
        said(T.instruction(q), type);
        if (type === 'indices') q.phase = pick(['choix', 'indices']);
        const hi = T.hint(q); said(hi.say || hi.show, type);
        const d = () => rand(0, 9);
        const wrongs = {
          phrase: () => q.distractors, ordreMots: () => q.words.map((_, pos) => ({ pos, w: pick(q.words) })),
          indices: () => q.items.flatMap((g) => { said(clueSay(g), type); return [{ g }, ...g.pieces.filter((p) => !p.clue).map((piece) => ({ g, piece }))]; }),
          trouveNature: () => q.items.map((g) => { const i = rand(0, g.words.length - 1); said(`Regarde bien ! ${wordNature(g.words, i)} Toi, tu cherches ${NATURES[g.kind].a}.`, type); return { g, i }; }),
          natureMot: () => q.items.map((g) => { const k = pick(['d', 'n', 'v', 'a', 'p', 'r']); said(`Ce n’est pas ${NATURES[k].a}. ${natureClue(g.words, g.target)}`, type); return { g, k }; }),
          coffre: () => { said(`Tu as chargé ${rand(0, 99)}. Il en faut ${q.n} ! ${pick(['Ajoute', 'Enlève'])} des cubes.`, type); return [{ d: d(), u: d() }]; },
          coffre100: () => { said(`Tu as chargé ${rand(0, 999)}. Il en faut ${q.n} ! ${pick(['Ajoute', 'Enlève'])} des blocs.`, type); return [{ c: d(), d: d(), u: d() }]; }, ordre: () => q.target.slice(1).map((x, i) => ({ pos: i, n: x })),
          monnaie: () => Array.from({ length: 3 }, () => { const got = rand(0, 999) * 10; said(`Tu as mis ${priceText(got)}. Il faut payer ${priceText(q.n)}.`, type); return { got }; }),
          posee: () => q.cols.map((c, i) => ({ i, w: 0 })), trajet: () => [{ crash: true }, { crash: false }], dictee: () => { said(`${q.word}.`, type); return [`${q.word}a`]; },
          alphabet: () => (q.target ? q.target.slice(1).map((w, pos) => ({ w, pos })) : q.options.filter((o) => o !== q.ans)),
          fraction: () => (q.mode === 'colorier' ? [Number(q.ans.split('/')[1])] : q.options.filter((o) => o !== q.ans)),
          jumelles: () => (q.letter ? ['x'] : q.options.filter((o) => o !== q.ans)),
          petiteLettre: () => { said(letterYes(q.answer), type); q.options.filter((o) => o !== q.answer).forEach((o) => said(`${letterNo(q.answer, o)} Regarde la lettre dans l’aide.`, type)); return []; },
          petitCompte: () => { said(`${q.n}. Il y a ${U.objets(q.n)} en tout.`, type); return []; },
          petiteCollection: () => { const x = U.objets(rand(0, 10)); said(`${x}. Ajoute encore ${x}. Retire ${x}.`, type); return []; }, petitePaire: () => [],
        }[type] || (() => q.options.filter((o) => o !== q.answer && o !== q.n && o !== q.ans && o !== q.word));
        wrongs().forEach((w) => said(T.explain(q, w).say, type));
      }
    });
  });
  return { count, missing: [...missing] };
}

(async () => {
  const [url, out] = process.argv.slice(2);
  const browser = await chromium.launch();
  const ouvrir = async (univers) => {
    const page = await (await browser.newContext()).newPage();
    await page.addInitScript((u) => localStorage.setItem('ilesMagiques.joueurs', JSON.stringify({ current: '', list: [{ id: '', name: '', stage: 'ce1', univers: u }] })), univers);
    await page.goto(url);
    return page;
  };
  const accueil = await browser.newPage();
  await accueil.goto(url);
  const ids = await accueil.evaluate(() => Object.keys(UNIVERS));
  const pages = await Promise.all(ids.map(ouvrir));

  // une phrase commune à plusieurs univers n'est enregistrée qu'une fois
  const list = [...new Map((await Promise.all(pages.map((p) => p.evaluate(lister)))).flat().reverse()).entries()].reverse();
  const files = await accueil.evaluate((ks) => ks.map((k) => GameVoice.file(k)), list.map(([k]) => k));
  if (new Set(files).size !== files.length) throw new Error('deux phrases ont le même nom de fichier');
  fs.writeFileSync(out, JSON.stringify(list.map(([cle, texte], i) => ({ cle, texte, fichier: files[i] })), null, 1));
  console.log(`${list.length} enregistrements, ${list.reduce((n, [, t]) => n + t.length, 0)} lettres`);

  const bilans = await Promise.all(pages.map(async (page) => {
    await page.route('**/assets/voix/phrases.json', (r) => r.fulfill({ json: list.map(([k]) => k) }));
    await page.route('**/voix/etat', (r) => r.fulfill({ status: 404 }));
    await page.reload();
    await page.evaluate(() => GameVoice.load());
    return page.evaluate(verifier);
  }));
  bilans.forEach(({ count, missing }, i) => {
    console.log(`${ids[i]} : ${count} phrases essayées, ${missing.length} impossibles à dire`);
    missing.slice(0, 40).forEach(([t, type]) => console.log(`  ${type} : ${t}`));
  });
  await browser.close();
  process.exitCode = bilans.some((b) => b.missing.length) ? 1 : 0;
})();
