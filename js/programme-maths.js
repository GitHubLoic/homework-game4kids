'use strict';

// ================= Programme de CP et de CE1 : le reste des mathématiques =================
// Presque toutes ces activités ont la même forme : une question, une carte à regarder, une réponse par île.

const isCE1 = () => S.level === 'CE1';
// même taille pour toutes les îles, réglée sur le mot le plus long : la taille ne doit pas désigner une réponse
const longest = (options) => Math.max(5, ...options.flatMap((o) => String(o).split(' ')).map((w) => w.length));
const optionText = (o, q = { options: [o] }) => (q.options.every((x) => String(x).length <= 5) ? `<div class="isle-number">${esc(o)}</div>`
  : `<div class="isle-text" style="--len:${longest(q.options)}">${esc(o)}</div>`);
function choiceRoom(subject, T) {
  return {
    subject,
    ...T,
    render(body, q, api) {
      const card = T.card && T.card(q);
      if (card) body.append(h(card));
      buildIslands(body, q.options.map((o) => ({ correct: o === q.ans, value: o, html: (T.option || optionText)(o, q) })), api, () => {
        const hole = body.querySelector('.qmark');
        if (hole) { hole.textContent = q.ans; hole.className = 'ans'; }
      });
    },
  };
}
// La bonne réponse et des pièges, sans doublon
const withTraps = (ans, traps, count = S.ped.choices) => shuffle([ans, ...[...new Set(traps)].filter((x) => x !== ans).slice(0, count - 1)]);
const sum = (list) => list.reduce((a, b) => a + b, 0);
const note = (text) => `<p class="ex-note">${text}</p>`;
const bigCard = (html) => `<div class="big-number">${html}</div>`;
const HOLE = '<span class="qmark">?</span>';

// --- Comparer ---
const RANKS = [['centaines', 100], ['dizaines', 10], ['unités', 1]];
function compareWhy(a, b) {
  if (a === b) return 'Les deux nombres sont égaux.';
  const i = RANKS.findIndex(([, v]) => Math.floor(a / v) !== Math.floor(b / v));
  if (!i) return 'On compare d’abord les centaines.';
  if (i === 1) return a > 99 || b > 99 ? 'Les centaines sont pareilles : on compare les dizaines.' : 'On compare d’abord les dizaines.';
  return 'Les dizaines sont pareilles : on compare les unités.';
}

// --- Droite graduée ---
function lineHTML(q, buttons = false) {
  const ticks = Array.from({ length: 11 }, (_, i) => {
    const n = q.start + i * q.step;
    const label = i === 0 || i === 10 || (i === 5 && q.i !== 5) ? n : i === q.i && !buttons ? '🛟' : '';
    return buttons ? `<button type="button" class="tick" data-i="${i}" aria-label="Trait ${i + 1}"><i></i><b>${label}</b></button>` : `<span class="tick"><i></i><b>${label}</b></span>`;
  });
  return `<div class="number-line">${ticks.join('')}</div>`;
}

// --- Rangs et suites ---
const ORDINALS = ['premier', 'deuxième', 'troisième', 'quatrième', 'cinquième', 'sixième', 'septième', 'huitième', 'neuvième', 'dixième',
  'onzième', 'douzième', 'treizième', 'quatorzième', 'quinzième', 'seizième', 'dix-septième', 'dix-huitième', 'dix-neuvième', 'vingtième'];
const SEA = ['🐙', '🦀', '🐠', '🐢', '🐳', '🦈', '🐬', '🦐', '🐚', '🦭'];
const emojiOption = (o) => `<div class="isle-emoji">${o}</div>`;

// --- Opérations posées : une colonne par rang, en partant des unités ---
function columnsOf(op, a, b) {
  const cols = [];
  let carry = 0;
  for (let i = 0; i < 3 && (i === 0 || Math.max(a, b) >= 10 ** i || carry); i++) {
    const top = Math.floor(a / 10 ** i) % 10;
    const low = Math.floor(b / 10 ** i) % 10;
    if (op === '+') {
      const t = top + low + carry;
      cols.push({ top, low, carry, ans: t % 10 });
      carry = t > 9 ? 1 : 0;
    } else {
      // par cassage : on prend une dizaine (ou une centaine) dans la colonne suivante
      const have = top - carry;
      const broken = have < low;
      cols.push({ top, low, carry, broken, have: have + (broken ? 10 : 0), ans: have + (broken ? 10 : 0) - low });
      carry = broken ? 1 : 0;
    }
  }
  return cols;
}
const COLUMN_NAMES = ['unités', 'dizaines', 'centaines'];

// --- Fractions ---
const PARTS = { 2: 'demi', 3: 'tiers', 4: 'quart', 5: 'cinquième', 6: 'sixième', 8: 'huitième', 10: 'dixième' };
const fractionWords = (n, d) => `${UNIT_WORDS[n]} ${PARTS[d]}${n > 1 && d !== 3 ? 's' : ''}`;
const fractionHTML = (f) => { const [n, d] = f.split('/'); return `<span class="frac"><b>${n}</b><b>${d}</b></span>`; };
const fractionValue = (f) => { const [n, d] = f.split('/').map(Number); return n / d; };
function shareHTML(f, shape = 'bande') {
  const [n, d] = f.split('/').map(Number);
  if (shape === 'bande') return `<span class="share">${Array.from({ length: d }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span>`;
  const at = (i) => { const r = (i / d) * 2 * Math.PI; return `${(50 + 46 * Math.sin(r)).toFixed(2)} ${(50 - 46 * Math.cos(r)).toFixed(2)}`; };
  return `<svg class="pie" viewBox="0 0 100 100" aria-hidden="true">${Array.from({ length: d }, (_, i) => `<path class="${i < n ? 'on' : ''}" d="M50 50 L${at(i)} A46 46 0 0 1 ${at(i + 1)} Z"/>`).join('')}</svg>`;
}

// --- Monnaie : le porte-monnaie ---
const purseHTML = (coins) => `<div class="money purse-card">${coins.map(moneyHTML).join('')}</div>`;
const commaPrice = (cents) => `${Math.floor(cents / 100)},${String(cents % 100).padStart(2, '0')} €`;

// --- Durées ---
const MOMENTS = [
  ['🥐', 'Je prends mon petit déjeuner', '8 heures du matin', ['8 heures du soir', '3 heures de l’après-midi']],
  ['🏫', 'J’arrive à l’école', '9 heures du matin', ['9 heures du soir', '1 heure du matin']],
  ['🍽️', 'Je mange à la cantine', 'midi', ['minuit', '6 heures du matin']],
  ['🍪', 'Je prends mon goûter', '4 heures de l’après-midi', ['4 heures du matin', '11 heures du soir']],
  ['🛁', 'Je prends mon bain avant le dîner', '6 heures du soir', ['6 heures du matin', 'midi']],
  ['🌙', 'Je dors, il fait nuit', 'minuit', ['midi', '5 heures de l’après-midi']],
];
const TIME_FACTS = [['une heure', '60 minutes'], ['une demi-heure', '30 minutes'], ['un quart d’heure', '15 minutes'], ['trois quarts d’heure', '45 minutes']];
const lengthText = (min) => (min < 60 ? { 15: 'un quart d’heure', 30: 'une demi-heure', 45: 'trois quarts d’heure' }[min]
  : plural(Math.floor(min / 60), 'heure') + ({ 15: ' et quart', 30: ' et demie', 45: ' et trois quarts' }[min % 60] || ''));

// --- Mesures : [image, question, bonne réponse, pièges, à partir du CE1 ?] ---
const SIZES = [
  ['✏️', 'Combien mesure un crayon neuf ?', '18 cm', ['18 m', '1 cm']],
  ['🚪', 'Quelle est la hauteur d’une porte ?', '2 m', ['2 cm', '20 m']],
  ['👝', 'Combien mesure une trousse ?', '20 cm', ['2 cm', '2 m']],
  ['🐜', 'Combien mesure une fourmi ?', '1 cm', ['1 m', '50 cm']],
  ['🚗', 'Quelle est la longueur d’une voiture ?', '4 m', ['4 cm', '40 m']],
  ['🚄', 'Quelle est la distance entre deux villes ?', '80 km', ['80 cm', '80 m'], true],
  ['🍬', 'Combien pèse un paquet de sucre ?', '1 kg', ['1 g', '100 kg'], true],
  ['🍓', 'Combien pèse une fraise ?', '15 g', ['15 kg', '1 kg'], true],
  ['🐈', 'Combien pèse un chat ?', '4 kg', ['4 g', '400 kg'], true],
  ['🐘', 'Combien pèse un éléphant ?', '5 000 kg', ['5 kg', '50 g'], true],
];
const WEIGHTS = [['🪶', 'la plume', 1], ['🍎', 'la pomme', 2], ['📚', 'les livres', 3], ['🚲', 'le vélo', 4], ['🐘', 'l’éléphant', 5]];
const SAME_SIZES = [['1 m', '100 cm'], ['1 km', '1 000 m'], ['1 kg', '1 000 g']];

// --- Figures et solides ---
const SHAPES = {
  carré: { pts: '20,20 80,20 80,80 20,80', sides: 4, why: 'Le carré a 4 côtés de même longueur, et 4 angles droits.' },
  rectangle: { pts: '8,28 92,28 92,72 8,72', sides: 4, why: 'Le rectangle a 4 angles droits, 2 grands côtés et 2 petits côtés.' },
  triangle: { pts: '50,12 90,80 12,68', sides: 3, why: 'Le triangle a 3 côtés et 3 sommets.' },
  'triangle rectangle': { pts: '18,16 18,82 86,82', sides: 3, ce1: true, why: 'Ce triangle a un angle droit : c’est un triangle rectangle.' },
  disque: { why: 'Le disque est tout rond : il n’a pas de côté.' },
};
// un carré est aussi un rectangle, un triangle rectangle est aussi un triangle : on ne propose jamais les deux
const ALSO = { carré: 'rectangle', 'triangle rectangle': 'triangle', cube: 'pavé' };
const shapeHTML = (name, turn = 0) => `<svg class="shape" viewBox="0 0 100 100" aria-hidden="true">${SHAPES[name].pts ? `<polygon transform="rotate(${turn} 50 50)" points="${SHAPES[name].pts}"/>` : '<circle cx="50" cy="50" r="38"/>'}</svg>`;
const SOLIDS = {
  cube: { svg: '<path d="M18 38h44v44H18zM18 38l20-20h44L62 38zM62 38l20-20v44L62 82z"/>', eg: '🎲 un dé', why: 'Le cube a 6 faces, et toutes ses faces sont des carrés.' },
  pavé: { svg: '<path d="M6 46h64v34H6zM6 46l20-20h64L70 46zM70 46l20-20v34L70 80z"/>', eg: '📦 une boîte à chaussures', why: 'Le pavé a 6 faces, et ses faces sont des rectangles.' },
  boule: { svg: '<circle cx="50" cy="50" r="38"/><path fill="none" d="M12 50a38 12 0 0 0 76 0"/>', eg: '🎾 une balle', why: 'La boule est toute ronde, elle roule dans tous les sens.' },
  cylindre: { svg: '<path d="M22 24v52a28 10 0 0 0 56 0V24"/><ellipse cx="50" cy="24" rx="28" ry="10"/>', eg: '🥫 une boîte de conserve', why: 'Le cylindre a deux disques, un en haut et un en bas. Il peut rouler.' },
  cône: { svg: '<path d="M50 10L20 78a30 10 0 0 0 60 0z"/>', eg: '🎉 un chapeau de fête', why: 'Le cône a un disque en bas et une pointe en haut.' },
  pyramide: { svg: '<path d="M50 10L14 74l40 14zM50 10l4 78 32-24z"/>', eg: '⛺ une pyramide d’Égypte', ce1: true, why: 'La pyramide a des faces en triangle qui se rejoignent en une pointe.' },
};
const solidHTML = (name) => `<svg class="shape" viewBox="0 0 100 100" aria-hidden="true">${SOLIDS[name].svg}</svg>`;
const ANGLES = { droit: 'L’angle droit est comme le coin d’une feuille.', aigu: 'L’angle aigu est plus fermé qu’un angle droit.', obtus: 'L’angle obtus est plus ouvert qu’un angle droit.' };
function angleHTML(deg, turn = 0) {
  const r = (deg * Math.PI) / 180;
  return `<svg class="shape angle" viewBox="0 0 100 100" aria-hidden="true"><path transform="rotate(${turn} 50 50)" d="M${(50 + 40 * Math.cos(r)).toFixed(1)} ${(66 - 40 * Math.sin(r)).toFixed(1)}L50 66H90"/></svg>`;
}
const known = (bank) => Object.keys(bank).filter((k) => isCE1() || !bank[k].ce1);

// --- Se repérer ---
const PLACES = {
  'au-dessus': [0, -1], 'en dessous': [0, 1], 'à gauche': [-1, 0], 'à droite': [1, 0],
};
const THINGS = [['🏝️', 'de l’île'], ['🐙', 'de la pieuvre'], ['⛵', 'du bateau'], ['🐢', 'de la tortue'], ['🦀', 'du crabe'], ['🐳', 'de la baleine'], ['⚓', 'de l’ancre'], ['🐚', 'du coquillage'], ['🗝️', 'de la clé']];
const DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]]; // haut, droite, bas, gauche
// Suit le programme pas à pas ; s'arrête au bord de la carte ou sur un rocher
function sail(q, steps) {
  let { x, y, dir } = q.start;
  const path = [{ x, y, dir }];
  for (const s of steps) {
    if (s === 'avancer') { x += DIRS[dir][0]; y += DIRS[dir][1]; } else dir = (dir + (s === 'droite' ? 1 : 3)) % 4;
    if (x < 0 || y < 0 || x >= q.size || y >= q.size || q.rocks.includes(`${x},${y}`)) return { path, crash: true };
    path.push({ x, y, dir });
  }
  return { path, crash: false, home: x === q.goal.x && y === q.goal.y };
}
// Le plus court programme (parcours en largeur) : sert à garantir une solution et à donner l'indice
function shortest(q) {
  const seen = new Set();
  let edge = [[]];
  while (edge.length) {
    const next = [];
    for (const steps of edge) {
      const { path, crash, home } = sail(q, steps);
      if (crash) continue;
      if (home) return steps;
      const key = Object.values(path[path.length - 1]).join();
      if (seen.has(key)) continue;
      seen.add(key);
      ['avancer', 'droite', 'gauche'].forEach((s) => next.push([...steps, s]));
    }
    edge = next;
  }
  return null;
}
const ORDERS = { avancer: ['⬆️', 'Avancer'], gauche: ['↩️', 'Tourner à gauche'], droite: ['↪️', 'Tourner à droite'] };

// --- Tableaux et diagrammes ---
const CATCH = [['🐟', 'poissons'], ['🦀', 'crabes'], ['🐚', 'coquillages'], ['🦐', 'crevettes']];
const chartHTML = (q, mark) => `<div class="chart">${q.rows.map(([e, name, n]) => `<div class="bar ${name === mark ? 'cur' : ''}"><span>${'<i></i>'.repeat(n)}</span><b>${e}</b></div>`).join('')}</div>`;
const gridHTML = (q) => `<table class="grid-table"><tr><td></td><th>☀️ matin</th><th>🌙 soir</th></tr>${q.rows.map(([e, , m, s]) => `<tr><th>${e}</th><td>${m}</td><td>${s}</td></tr>`).join('')}</table>`;

// Dix petits contre un grand : l'échange se voit avant de se compter
const swapHTML = (small) => {
  const box = (html) => `<div class="blocks">${html}</div>`;
  return `<div class="swap">${small === 'unité' ? `${box(`<div class="units">${UNIT.repeat(10)}</div>`)}<b>➜</b>${box(`<div class="tens">${TEN}</div>`)}`
    : `${box(`<div class="tens">${TEN.repeat(10)}</div>`)}<b>➜</b>${box(`<div class="hundreds">${HUNDRED}</div>`)}`}</div>`;
};
// Des objets deux par deux ; au-delà de vingt, seulement les unités : les dizaines vont toujours par paires
const twosHTML = (n) => { const k = n <= 20 ? n : n % 10 || 10; return `<div class="packs twos">${'<span class="pack"><i></i><i></i></span>'.repeat(Math.floor(k / 2))}${k % 2 ? '<span class="pack alone"><i></i></span>' : ''}</div>`; };

const MATHS_ROOMS = {
  comparer: choiceRoom('maths', {
    make() {
      const max = isCE1() ? S.ped.hmax : S.ped.nmax;
      const a = rand(11, max);
      // souvent proches : sinon le premier chiffre suffit toujours
      const b = Math.random() < 0.2 ? a : Math.random() < 0.6 ? Math.min(max, Math.max(10, a + pick([-10, -2, -1, 1, 2, 10]))) : rand(11, max);
      const { c, d, u } = cdu(b);
      const parts = [c * 100, d * 10, u].filter(Boolean);
      return { a, b, sum: parts.length > 1 && Math.random() < 0.3 ? parts.join(' + ') : '', ans: a < b ? '<' : a > b ? '>' : '=', options: ['<', '=', '>'] };
    },
    instruction: () => 'Quel signe faut-il mettre entre les deux nombres ?',
    hint: () => ({ show: 'Le signe s’ouvre toujours vers le plus grand nombre 🐊', say: 'Le signe s’ouvre toujours vers le plus grand nombre.' }),
    explain(q) {
      const why = compareWhy(q.a, q.b);
      const end = q.a === q.b ? '' : `${q.a} est plus ${q.a > q.b ? 'grand' : 'petit'} que ${q.b}.`;
      const first = q.sum ? `${q.sum.replace(/\+/g, 'plus')}, ça fait ${q.b}.` : '';
      return { show: why, html: `<div class="ex-op">${q.a} ${HOLE} ${q.b}</div>${q.sum ? note(`${q.sum} = ${q.b}`) : ''}${note(`${why} ${end}`)}`, say: `${first} ${why} ${end}` };
    },
    card: (q) => bigCard(`${q.a} ${HOLE} ${q.sum || q.b}`),
  }),

  droite: {
    ...choiceRoom('maths', {}),
    make() {
      const step = isCE1() ? pick([1, 10, 100]) : 1;
      const top = isCE1() ? 900 : Math.max(10, S.ped.nmax - 9);
      const start = step === 100 ? 0 : rand(0, Math.floor(Math.min(top, step === 10 ? 800 : 980) / 10)) * 10;
      const i = pick([1, 2, 3, 4, 6, 7, 8, 9]);
      const ans = start + i * step;
      return { step, start, i, ans, place: Math.random() < 0.4, options: withTraps(ans, shuffle([ans + step, ans - step, start + (10 - i) * step, ans + 2 * step]).filter((x) => x > 0)) };
    },
    instruction: (q) => (q.place ? `Place la bouée sur le nombre ${q.ans}.` : 'Quel nombre se cache sous la bouée ?'),
    hint: (q) => ({ show: `Chaque trait avance de ${q.step}.`, say: `Chaque trait avance de ${q.step}.` }),
    explain: (q, w) => ({
      show: `Compte de ${q.step} en ${q.step} 👇`,
      html: `${lineHTML({ ...q, i: (w - q.start) / q.step })}${note(`Ici, c’est ${w}. Pars de ${q.start}, et compte de ${q.step} en ${q.step}.`)}`,
      say: `Pars de ${q.start}, et compte de ${q.step} en ${q.step}.`,
    }),
    render(body, q, api) {
      if (!q.place) {
        body.append(h(`<div class="line-card">${lineHTML(q)}</div>`));
        numberIslands(body, q, api);
        return;
      }
      // onze traits ne tiennent pas en grand sur un téléphone : toucher un trait déplace seulement la bouée,
      // les flèches corrigent, et rien n'est jugé avant « C'est là ». Avec les gros boutons, les flèches suffisent.
      const el = h(`<div class="line-card placing">${bigCard(q.ans)}${lineHTML({ ...q, i: -1 }, !Aides.on('gros'))}
        <div class="vault-btns"><button class="btn ghost" type="button" data-move="-1" aria-label="Reculer la bouée d’un trait">◀</button><button class="btn go check" type="button">C’est là ! 🛟</button><button class="btn ghost" type="button" data-move="1" aria-label="Avancer la bouée d’un trait">▶</button></div></div>`);
      const ticks = [...el.querySelectorAll('.tick')];
      let at = 0;
      let solved = false;
      const draw = () => ticks.forEach((t, i) => t.classList.toggle('here', i === at));
      draw();
      el.addEventListener('click', (e) => {
        const b = e.target.closest('[data-i], [data-move], .check');
        if (!b || solved) return;
        if (!b.matches('.check')) {
          at = b.dataset.i ? Number(b.dataset.i) : Math.min(10, Math.max(0, at + Number(b.dataset.move)));
          SFX.pop(); draw();
          return;
        }
        const n = q.start + at * q.step;
        if (n !== q.ans) { restart(ticks[at], 'shake'); api.fail(undefined, n); return; }
        solved = true;
        SFX.unlock();
        setTimeout(() => api.success(), 500);
      });
      body.append(el);
    },
  },

  rang: choiceRoom('maths', {
    make() {
      const mode = pick(['rang', 'devant', 'nombres', 'motif']);
      if (mode === 'rang' || mode === 'devant') {
        const line = shuffle(SEA).slice(0, rand(6, 9));
        const i = rand(1, line.length - 1);
        return mode === 'rang' ? { mode, line, i, ans: line[i], options: withTraps(line[i], [line[i - 1], line[i + 1], line[line.length - 1 - i]].filter(Boolean)) }
          : { mode, line, i, ans: i, options: nearAnswers(i, [i + 1, line.length - 1 - i], S.ped.choices) };
      }
      if (mode === 'nombres') {
        const step = pick(isCE1() ? [2, 5, 10, 25, 100] : [2, 5, 10]);
        const start = isCE1() ? rand(0, 9) * (step === 100 ? 10 : 1) : pick([0, step, 1]);
        const first = step === 25 ? 0 : start;
        const line = Array.from({ length: 5 }, (_, k) => first + k * step);
        const ans = first + 5 * step;
        return { mode, step, line, ans, options: nearAnswers(ans, [ans + step, ans - step + 1], S.ped.choices) };
      }
      const motif = shuffle(['🔺', '🟦', '🟡', '⭐']).slice(0, rand(2, isCE1() ? 4 : 3));
      const i = rand(motif.length * 2, isCE1() ? 19 : 11);
      return { mode, motif, i, line: Array.from({ length: motif.length * 2 }, (_, k) => motif[k % motif.length]), ans: motif[i % motif.length], options: shuffle(motif) };
    },
    instruction: (q) => ({
      rang: `Qui est le ${ORDINALS[q.i]} en partant de la gauche ?`,
      devant: `L’animal entouré est le ${ORDINALS[q.i]}. Combien d’animaux sont devant lui ?`,
      nombres: 'Quel nombre vient après ?',
      motif: `La suite recommence toujours pareil. Quel est le ${ORDINALS[q.i]} dessin ?`,
    }[q.mode]),
    hint: (q) => (q.mode === 'nombres' ? { show: 'De combien avance-t-on à chaque fois ?', say: 'De combien avance-t-on à chaque fois ?' }
      : { show: 'Pose ton doigt à gauche et compte : premier, deuxième, troisième…', say: 'Pose ton doigt à gauche, et compte : premier, deuxième, troisième.' }),
    explain(q) {
      if (q.mode === 'nombres') return { show: `On avance de ${q.step} 👇`, html: `<div class="ex-op">${q.line.join(' ➜ ')} ➜ ?</div>${note(`On avance de ${q.step} à chaque fois.`)}`, say: `On avance de ${q.step} à chaque fois.` };
      const all = q.mode === 'motif' ? Array.from({ length: q.i + 1 }, (_, k) => q.motif[k % q.motif.length]) : q.line.slice(0, q.i + 1);
      const text = q.mode === 'devant' ? 'Compte seulement ceux qui sont avant lui.' : 'Compte un par un, en partant de la gauche.';
      return { show: text, html: `<div class="counted">${all.map((e, k) => `<span>${k === q.i && q.mode !== 'devant' ? '?' : e}<small>${k + 1}</small></span>`).join('')}</div>${note(text)}`, say: text };
    },
    card: (q) => (q.mode === 'nombres' ? bigCard(`<span class="suite">${q.line.join(' ')} ${HOLE}</span>`)
      : `<div class="queue"><small>départ ➜</small>${q.line.map((e, k) => `<span class="${q.mode === 'devant' && k === q.i ? 'ringed' : ''}">${e}</span>`).join('')}${q.mode === 'motif' ? '<span>…</span>' : ''}</div>`),
    option: (o, q) => (typeof o === 'number' ? optionText(o, q) : emojiOption(o)),
  }),

  decompose: choiceRoom('maths', {
    make() {
      if (isCE1() && Math.random() < 0.6) {
        const [c, d, u] = pick([[rand(1, 5), rand(10, 19), rand(0, 9)], [rand(1, 5), rand(0, 8), rand(10, 19)]]);
        const ans = c * 100 + d * 10 + u;
        return { c, d, u, ans, options: nearAnswers(ans, [ans - 100, ans - 10, ans + 100, c * 100 + (d % 10) * 10 + (u % 10)], S.ped.choices) };
      }
      const n = isCE1() ? rand(111, S.ped.hmax) : rand(11, S.ped.nmax);
      const { c, d, u } = cdu(n);
      const write = (...p) => p.filter(Boolean).join(' + ') || '0';
      const ans = write(c * 100, d * 10, u);
      return { n, ans, options: withTraps(ans, [write(c * 100, u * 10, d), write(c, d, u), write(c * 100, d * 10, u < 9 ? u + 1 : u - 1), d < 9 ? write(c * 100, d * 10 + 10, u) : write(c * 100, d * 10 - 10, u)]) };
    },
    instruction: (q) => (q.n ? `Quelle île fait ${q.n} ?` : 'Combien de cubes y a-t-il en tout ?'),
    hint: (q) => (q.n ? { show: 'Regarde les dizaines et les unités.', say: 'Regarde les dizaines et les unités.', html: q.n > 99 ? hBlocksHTML(q.n) : blocksHTML(q.n) }
      : { show: 'Dix unités font une dizaine, et dix dizaines font une centaine !', say: 'Dix unités font une dizaine, et dix dizaines font une centaine !' }),
    explain(q, w) {
      if (q.n) return { show: 'Additionne chaque île 👇', html: `<div class="ex-op">${w} = ${sum(w.split(' + ').map(Number))}</div>${note(`On cherche ${q.n}.`)}`, say: `Ton île fait ${sum(w.split(' + ').map(Number))}. On cherche ${q.n}.` };
      const [many, small, big] = q.d > 9 ? [q.d, 'dizaine', 'centaine'] : [q.u, 'unité', 'dizaine'];
      const text = `${plural(many, small)}, c’est ${plural(1, big)} et ${plural(many - 10, small)}.`;
      return { show: 'On regroupe par dix 👇', html: `${swapHTML(small)}<div class="ex-op">${text}</div>${note(`Tu as choisi ${w}. Recompte avec ce paquet en plus.`)}`, say: `${text} Recompte avec ce paquet en plus.` };
    },
    card: (q) => (q.n ? bigCard(q.n) : `<div class="big-number small">${[plural(q.c, 'centaine'), plural(q.d, 'dizaine'), plural(q.u, 'unité')].join(' + ')}</div>`),
  }),

  trou: choiceRoom('maths', {
    make() {
      const max = S.ped.calcMax;
      const mode = pick(['trou', 'dizaine', 'neuf', ...(isCE1() ? ['fois10', 'neuf'] : [])].filter((m) => max >= 20 || m === 'trou'));
      const q = { mode };
      if (mode === 'trou') { q.a = rand(1, Math.min(10, max - 1)); q.ans = rand(1, Math.min(10, max - q.a)); q.b = q.a + q.ans; q.text = `${q.a} + ? = ${q.b}`; q.traps = [q.b, q.b + 1]; }
      if (mode === 'dizaine') { q.b = rand(1, Math.floor(max / 10)) * 10; q.ans = rand(1, 9); q.a = q.b - q.ans; q.text = `${q.a} + ? = ${q.b}`; q.traps = [q.ans + 1, 10]; }
      if (mode === 'neuf') {
        q.more = isCE1() ? pick([9, 19, 29, -9]) : 9;
        q.a = q.more < 0 ? rand(12, max) : rand(2, Math.max(2, max - q.more));
        q.ans = q.a + q.more; q.text = `${q.a} ${q.more < 0 ? '−' : '+'} ${Math.abs(q.more)} = ?`; q.traps = [q.ans + (q.more < 0 ? -1 : 1), q.ans + (q.more < 0 ? -2 : 2)];
      }
      if (mode === 'fois10') { q.a = rand(2, 99); q.ans = q.a * 10; q.text = `${q.a} × 10 = ?`; q.traps = [q.a + 10, q.a * 10 + 10, q.a * 10 + 1]; }
      return { ...q, options: nearAnswers(q.ans, q.traps, S.ped.choices) };
    },
    instruction: () => 'Quel nombre manque ? Navigue vers la bonne île !',
    hint: (q) => {
      const t = { trou: 'Pars du premier nombre, et compte jusqu’au résultat.', dizaine: 'Combien manque-t-il d’unités pour faire dix ?', neuf: q.more < 0 ? 'Enlève dix, puis ajoute un.' : 'Ajoute une dizaine de plus, puis enlève un.', fois10: 'Chaque unité devient une dizaine.' }[q.mode];
      return { show: t, say: t };
    },
    explain(q, w) {
      const hi = MATHS_ROOMS.trou.hint(q).say;
      const near = q.mode === 'neuf' ? Math.abs(q.more) + 1 : 0;
      const steps = { trou: `${q.a} ➜ ${q.b}`, dizaine: `${q.a % 10} + ? = 10`, neuf: q.more < 0 ? `${q.a} − 10 + 1` : `${q.a} + ${near} − 1`, fois10: `${q.a} dizaines` }[q.mode];
      return { show: hi, html: `<div class="ex-op">${steps}</div>${note(`Tu as choisi ${w}. ${hi}`)}`, say: hi };
    },
    card: (q) => bigCard(q.text.replace('?', HOLE)),
  }),

  doubles: choiceRoom('maths', {
    make() {
      const mode = pick(isCE1() ? ['double', 'moitié', 'pair'] : ['double', 'moitié']);
      if (mode === 'pair') {
        const n = rand(1, 99);
        return { mode, n, ans: n % 2 ? 'impair' : 'pair', options: ['pair', 'impair'] };
      }
      const half = pick([...Array.from({ length: isCE1() ? 15 : 10 }, (_, i) => i + 1), ...(isCE1() ? [20, 25, 30, 35, 40, 45, 50, 100, 150, 200, 250, 300] : [20, 30, 40, 50])]);
      const [n, ans] = mode === 'double' ? [half, half * 2] : [half * 2, half];
      return { mode, n, half, ans, options: nearAnswers(ans, mode === 'double' ? [n + 2, n] : [n - 2, n], S.ped.choices) };
    },
    instruction: (q) => (q.mode === 'pair' ? `Le nombre ${q.n} est-il pair ou impair ?` : q.mode === 'double' ? `Quel est le double de ${q.n} ?` : `Quelle est la moitié de ${q.n} ?`),
    hint(q) {
      const t = { pair: 'Un nombre pair se termine par 0, 2, 4, 6 ou 8.', double: 'Le double, c’est deux fois le même nombre.', moitié: 'La moitié, c’est partager en deux parts égales.' }[q.mode];
      return { show: t, say: t };
    },
    explain(q) {
      if (q.mode === 'pair') {
        const say = `On range les unités deux par deux. ${q.n % 2 ? 'Il en reste une toute seule : le nombre est impair.' : 'Il n’en reste aucune toute seule : le nombre est pair.'}`;
        return { show: 'On range deux par deux 👇', html: `<div class="ex-op">${String(q.n).replace(/(\d)$/, '<mark class="good">$1</mark>')}</div>${twosHTML(q.n)}${note(say)}`, say };
      }
      const { say } = MATHS_ROOMS.doubles.hint(q);
      const op = q.mode === 'double' ? `<div class="ex-op">${q.n} + ${q.n} = ?</div>` : `<div class="ex-op">? + ? = ${q.n}</div>`;
      const dots = q.half && q.half <= 15 ? packsHTML(2, q.half) : '';
      return { show: say, html: `${op}${dots}${note(say)}`, say };
    },
    card: (q) => bigCard(q.n),
  }),

  posee: {
    subject: 'maths',
    make() {
      const op = isCE1() && S.ped.ops.includes('-') && (Math.random() < 0.5 || !S.ped.ops.includes('+')) ? '−' : '+';
      const top = isCE1() ? S.ped.hmax : 99;
      const a = op === '+' ? rand(12, top - 12) : rand(31, top);
      const b = op === '+' ? rand(11, top - a) : rand(11, a - 1);
      return { op, a, b, ans: op === '+' ? a + b : a - b, cols: columnsOf(op, a, b) };
    },
    instruction: () => 'Calcule colonne par colonne, en commençant par les unités.',
    hint: (q) => {
      const t = q.op === '+' ? 'Si une colonne dépasse neuf, on écrit les unités et on garde la retenue.' : 'Si on ne peut pas enlever, on casse une dizaine ou une centaine.';
      return { show: t, say: t };
    },
    explain(q, { i, w }) {
      const c = q.cols[i];
      const calc = q.op === '+' ? `${c.top} plus ${c.low}${c.carry ? ' plus 1' : ''}` : `${c.have} moins ${c.low}`;
      const more = q.op === '+' && c.carry ? 'N’oublie pas la retenue.' : q.op === '−' && c.broken ? 'On a cassé un paquet de dix.' : '';
      return {
        show: `Regarde la colonne des ${COLUMN_NAMES[i]} 👇`,
        html: `<div class="ex-op">${calc.replace(/plus/g, '+').replace(/moins/g, '−')} = ?</div>${note(`Tu as écrit ${w}. ${more} On écrit seulement le chiffre des unités du résultat.`)}`,
        say: `Regarde la colonne des ${COLUMN_NAMES[i]}. ${calc}, ça fait combien ? ${more}`,
      };
    },
    render(body, q, api) {
      const n = q.cols.length;
      let at = 0;
      const el = h(`<div class="posed">
        <div class="posed-sum" style="--cols:${n}"></div>
        <div class="keypad">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((d) => `<button type="button" class="key" data-d="${d}">${d}</button>`).join('')}</div>
      </div>`);
      const draw = () => {
        const cells = (fn) => q.cols.map((c, i) => fn(c, i)).reverse().join('');
        const shown = (c, i, v, x) => (i && x < 10 ** i ? '' : v);
        el.querySelector('.posed-sum').innerHTML = `<span></span>${cells((c, i) => `<small>${i <= at && c.carry && q.op === '+' ? '+1' : i <= at && q.op === '−' && (c.carry || c.broken) ? c.have : ''}</small>`)}
          <span></span>${cells((c, i) => `<b class="${i <= at && q.op === '−' && (c.carry || c.broken) ? 'struck' : ''}">${shown(c, i, c.top, q.a)}</b>`)}
          <span>${q.op}</span>${cells((c, i) => `<b>${shown(c, i, c.low, q.b)}</b>`)}
          <span class="rule"></span>
          <span></span>${cells((c, i) => `<b class="slot ${i === at ? 'cur' : ''}">${i < at ? c.ans : ''}</b>`)}`;
      };
      draw();
      el.querySelector('.keypad').addEventListener('click', (e) => {
        const b = e.target.closest('[data-d]');
        if (!b || at >= n) return;
        const w = Number(b.dataset.d);
        if (w !== q.cols[at].ans) { restart(b, 'shake'); api.fail(undefined, { i: at, w }); return; }
        SFX.pop();
        at++;
        api.clearWhy();
        draw();
        if (at === n) { SFX.unlock(); setTimeout(() => api.success(), 500); }
      });
      body.append(el);
    },
  },

  fraction: (() => { const T = choiceRoom('maths', {
    make() {
      const parts = S.ped.fractions === 'simples' ? [2, 4] : [2, 3, 4, 5, 6, 8, 10];
      const mode = pick(['lire', 'montrer', 'colorier', ...(S.ped.fractions === 'simples' ? [] : ['comparer'])]);
      const d = pick(parts);
      const shape = pick(['bande', 'disque']);
      if (mode === 'comparer') {
        const same = d > 2 && Math.random() < 0.5;
        const e = pick(parts.filter((x) => x !== d));
        const [f, g] = same ? shuffle([1, 2, ...(d > 3 ? [3] : [])]).slice(0, 2).map((n) => `${n}/${d}`) : [`1/${d}`, `1/${e}`];
        return { mode, shape, ans: fractionValue(f) > fractionValue(g) ? f : g, options: shuffle([f, g]) };
      }
      const f = `${rand(1, d - 1)}/${d}`;
      if (mode === 'colorier') return { mode, shape: 'bande', ans: f };
      const pool = parts.flatMap((x) => Array.from({ length: x - 1 }, (_, i) => `${i + 1}/${x}`)).concat(parts.map((x) => `${x}/${x}`));
      const [n] = f.split('/').map(Number);
      const traps = [`${d - n}/${d}`, ...shuffle(pool)].filter((x) => fractionValue(x) !== fractionValue(f)); // 2/4 et 1/2 seraient justes tous les deux
      const seen = new Set([fractionValue(f)]);
      const others = traps.filter((x) => !seen.has(fractionValue(x)) && seen.add(fractionValue(x)));
      return { mode, shape, ans: f, options: withTraps(f, others, 3) };
    },
    instruction: (q) => ({ colorier: q.mode === 'colorier' && `Colorie ${fractionWords(...q.ans.split('/').map(Number))}.`, lire: 'Quelle fraction est coloriée ?', montrer: `Quelle île montre ${fractionWords(...q.ans.split('/').map(Number))} ?`, comparer: 'Quelle fraction est la plus grande ?' }[q.mode]),
    hint: () => ({ show: 'En bas, le nombre de parts égales. En haut, les parts coloriées.', say: 'En bas, le nombre de parts égales. En haut, les parts coloriées.' }),
    explain(q, x) {
      const w = q.mode === 'colorier' ? `${x}/${q.ans.split('/')[1]}` : x; // en coloriant, l'erreur est un nombre de parts
      const card = (f, label) => `<div class="ex-word"><small>${label}</small>${shareHTML(f, q.shape)}${fractionHTML(f)}</div>`;
      const [n, d] = q.ans.split('/').map(Number);
      const say = q.mode === 'comparer' ? 'Regarde la partie coloriée : la plus grande partie, c’est la plus grande fraction.' : `Le tout est partagé en ${d} parts égales. On en colorie ${n}. C’est ${fractionWords(n, d)}.`;
      return { show: 'Compare les deux dessins 👇', html: `<div class="ex-pair">${card(q.ans, 'La bonne ✅')}${card(w, 'Ton choix ❌')}</div>${note(say)}`, say };
    },
    card: (q) => (q.mode === 'lire' ? `<div class="blocks-card">${shareHTML(q.ans, q.shape)}</div>` : q.mode === 'montrer' ? bigCard(fractionHTML(q.ans)) : ''),
    option: (o, q) => (q.mode === 'montrer' ? shareHTML(o, q.shape) : `<div class="isle-number">${fractionHTML(o)}</div>`),
  });
  return { ...T, render(body, q, api) {
    if (q.mode !== 'colorier') { T.render(body, q, api); return; }
    const [n, d] = q.ans.split('/').map(Number);
    // au plus cinq parts par ligne : chacune reste assez large pour un doigt, même sur un téléphone
    const el = h(`<div class="coloring">${bigCard(fractionHTML(q.ans))}
      <div class="paint" style="--cols:${d > 5 || d === 4 ? d / 2 : d}">${Array.from({ length: d }, (_, i) => `<button type="button" aria-pressed="false" aria-label="Part ${i + 1}"></button>`).join('')}</div>
      <div class="vault-btns"><button class="btn go check" type="button">C’est colorié ! ⚓</button></div></div>`);
    let solved = false;
    el.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b || solved) return;
      if (!b.matches('.check')) { b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true')); SFX.pop(); return; }
      const done = el.querySelectorAll('[aria-pressed="true"]').length;
      if (!done) return;
      if (done !== n) { restart(el.querySelector('.paint'), 'shake'); api.fail(undefined, done); return; }
      solved = true;
      SFX.unlock();
      setTimeout(() => api.success(), 500);
    });
    body.append(el);
  } }; })(),

  bourse: choiceRoom('maths', {
    make() {
      const mode = pick(['compter', 'rendre', 'comparer', ...(S.ped.cents ? ['virgule', 'virgule'] : [])]);
      const usable = MONEY.filter((v) => v >= 100 && v <= S.ped.euros * 100);
      if (mode === 'virgule') {
        const [e, c] = [rand(1, 9), pick([5, 10, 20, 50, rand(11, 99)])];
        const n = e * 100 + c;
        return { mode, n, ans: commaPrice(n), options: withTraps(commaPrice(n), [c < 10 ? commaPrice(e * 100 + c * 10) : commaPrice(e * 100 + Math.floor(c / 10)), `${e}${c},00 €`, commaPrice(n + 100)], 3) };
      }
      if (mode === 'rendre') {
        const paid = pick([5, 10, 20, 50].filter((x) => x <= S.ped.euros));
        const n = rand(1, paid - 1);
        return { mode, paid, n, ans: paid - n, options: nearAnswers(paid - n, [n, paid - n + 1], S.ped.choices) };
      }
      const some = () => {
        const out = [];
        for (let i = rand(2, 6), left = S.ped.euros * 100; i && left >= 100; i--) { const v = pick(usable.filter((x) => x <= left)); out.push(v); left -= v; }
        return out.sort((x, y) => y - x);
      };
      if (mode === 'compter') { const coins = some(); const ans = sum(coins) / 100; return { mode, coins, ans, options: nearAnswers(ans, [coins.length, ans + 1], S.ped.choices) }; }
      let bags;
      do bags = [some(), some()]; while (sum(bags[0]) === sum(bags[1]));
      const [a, b] = bags.map((x) => x.join(' '));
      return { mode, ans: sum(bags[0]) > sum(bags[1]) ? a : b, options: [a, b] };
    },
    instruction: (q) => ({
      compter: 'Combien d’euros y a-t-il dans le porte-monnaie ?', comparer: 'Dans quel porte-monnaie y a-t-il le plus d’argent ?',
      rendre: `Ça coûte ${plural(q.n, 'euro')}. Je donne ${plural(q.paid, 'euro')}. Combien d’euros me rend-on ?`,
      virgule: `Comment écrit-on ${q.mode === 'virgule' ? priceText(q.n) : ''} ?`,
    }[q.mode]),
    hint: (q) => {
      const t = q.mode === 'rendre' ? 'Pars du prix, et compte jusqu’à ce que je donne.' : q.mode === 'virgule' ? 'Après la virgule, il y a toujours deux chiffres pour les centimes.' : 'Regarde ce qui est écrit sur chaque pièce et sur chaque billet.';
      return { show: t, say: t };
    },
    explain(q, w) {
      const { say } = MATHS_ROOMS.bourse.hint(q);
      const values = (s) => `<div class="ex-op">${s.split(' ').map((v) => v / 100).join(' + ')}</div>`;
      const html = { compter: () => values(q.coins.join(' ')), comparer: () => q.options.map(values).join(''), rendre: () => `<div class="ex-op">${q.n} + ? = ${q.paid}</div>`, virgule: () => `<div class="ex-op">${Math.floor(q.n / 100)} € et ${q.n % 100} c</div>` }[q.mode]();
      return { show: say, html: `${html}${note(q.mode === 'comparer' ? 'On additionne les valeurs, on ne compte pas les pièces.' : `Tu as choisi ${w}. ${say}`)}`, say };
    },
    card: (q) => ({ compter: () => purseHTML(q.coins), comparer: () => '', rendre: () => `<div class="sentence">Prix : ${q.n} €<br>Je donne : ${q.paid} €</div>`, virgule: () => `<div class="sentence">${priceText(q.n)}</div>` }[q.mode]()),
    option: (o, q) => (q.mode === 'comparer' ? purseHTML(o.split(' ').map(Number)) : optionText(o, q)),
  }),

  duree: choiceRoom('maths', {
    make() {
      const mode = isCE1() ? pick(['duree', 'duree', 'soir', 'fait']) : 'moment';
      if (mode === 'moment') { const [e, text, ans, traps] = pick(MOMENTS); return { mode, e, text, ans, options: shuffle([ans, ...traps]) }; }
      if (mode === 'fait') { const [text, ans] = pick(TIME_FACTS); return { mode, text, ans, options: withTraps(ans, shuffle(['100 minutes', ...TIME_FACTS.map((f) => f[1])]), 3) }; }
      if (mode === 'soir') { const hour = rand(1, 10); return { mode, hour, ans: hour + 12, options: nearAnswers(hour + 12, [hour + 10, hour + 11], 3) }; }
      const gap = S.ped.clock || 60;
      const long = rand(1, Math.floor(240 / gap)) * gap;
      const from = 60 + rand(0, Math.floor((719 - long) / gap)) * gap;
      const more = [long + gap, long - gap, long + 60, long + 120].filter((x) => x > 0);
      return { mode, from, long, ans: lengthText(long), options: withTraps(lengthText(long), shuffle(more).map(lengthText), 3) };
    },
    instruction: (q) => ({ moment: 'À quelle heure est-ce que je fais cela ?', fait: `Combien dure ${q.text} ?`, soir: `Il est ${plural(q.hour, 'heure')} de l’après-midi ou du soir. Comment le dit-on aussi ?`, duree: 'Combien de temps passe entre les deux horloges ?' }[q.mode]),
    hint: (q) => {
      const t = { moment: 'Le matin, on se réveille. Le soir, on va dormir.', fait: 'La grande aiguille fait un tour complet en soixante minutes.', soir: 'Après midi, on continue à compter : treize heures, quatorze heures, quinze heures.', duree: 'Avance d’abord d’heure en heure, puis regarde les minutes.' }[q.mode];
      return { show: t, say: t };
    },
    explain(q, w) {
      const { say } = MATHS_ROOMS.duree.hint(q);
      const html = { moment: () => `<div class="ex-op">${q.e} ${q.text}</div>`, fait: () => clockHTML(60), soir: () => `<div class="ex-op">12 + ${q.hour} = ?</div>`, duree: () => `<div class="ex-op">${hourText(q.from)} ➜ ${hourText(q.from + q.long)}</div>` }[q.mode]();
      return { show: say, html: `${html}${note(`Tu as choisi ${w}. ${say}`)}`, say };
    },
    card: (q) => ({ moment: () => `<div class="sentence">${q.e} ${q.text}</div>`, fait: () => `<div class="sentence">${q.text}</div>`, soir: () => `<div class="blocks-card clock-card">${clockHTML(q.hour * 60)}</div>`, duree: () => `<div class="blocks-card clocks">${clockHTML(q.from)}<b>➜</b>${clockHTML(q.from + q.long)}</div>` }[q.mode]()),
    option: (o, q) => (q.mode === 'soir' ? optionText(`${o} heures`, { options: ['12 heures'] }) : optionText(o, q)),
  }),

  mesure: choiceRoom('maths', {
    make() {
      const mode = pick(['regle', 'ruban', 'taille', ...(isCE1() ? ['taille', 'pareil'] : ['balance'])]);
      if (mode === 'regle') { const ans = rand(2, 12); return { mode, ans, options: nearAnswers(ans, [ans + 1, ans - 1], S.ped.choices) }; }
      if (mode === 'ruban') {
        const lengths = shuffle([3, 4, 5, 6, 7, 8]).slice(0, 3);
        const long = Math.random() < 0.5;
        return { mode, long, ans: long ? Math.max(...lengths) : Math.min(...lengths), options: lengths };
      }
      if (mode === 'balance') {
        const pair = shuffle(WEIGHTS).slice(0, 2);
        const heavy = Math.random() < 0.5;
        const [low, high] = [...pair].sort((a, b) => a[2] - b[2]);
        return { mode, heavy, pair, ans: (heavy ? high : low)[0], options: pair.map((x) => x[0]) };
      }
      if (mode === 'pareil') { const [text, ans] = pick(SAME_SIZES); return { mode, text, ans, options: withTraps(ans, shuffle(['10 cm', '100 cm', '100 m', '1 000 m', '1 000 g', '100 g']), 3) }; }
      const [e, text, ans, traps] = pick(SIZES.filter((x) => isCE1() || !x[4]));
      return { mode, e, text, ans, options: shuffle([ans, ...traps]) };
    },
    instruction: (q) => ({ regle: 'Combien de centimètres mesure le ruban ?', ruban: `Quel est le ruban le plus ${q.long ? 'long' : 'court'} ?`, balance: `Qu’est-ce qui est le plus ${q.heavy ? 'lourd' : 'léger'} ?`, pareil: 'Quelle île montre la même mesure ?', taille: q.text }[q.mode]),
    hint: (q) => {
      const t = { regle: 'Le ruban commence à zéro. Lis le nombre où il s’arrête.', ruban: 'Regarde où chaque ruban commence, et où il s’arrête.', balance: 'La balance descend du côté le plus lourd.', pareil: 'Un mètre, c’est cent centimètres. Un kilomètre, c’est mille mètres. Un kilogramme, c’est mille grammes.', taille: isCE1() ? 'Un centimètre, c’est la largeur d’un doigt. Un mètre, c’est un grand pas. Un kilogramme, c’est un paquet de sucre.' : 'Un centimètre, c’est la largeur d’un doigt. Un mètre, c’est un grand pas.' }[q.mode];
      return { show: t, say: t };
    },
    explain(q, w) {
      const { say } = MATHS_ROOMS.mesure.hint(q);
      return { show: 'Regarde bien 👇', html: `${q.mode === 'balance' ? MATHS_ROOMS.mesure.card(q) : ''}${note(`${q.mode === 'ruban' || q.mode === 'balance' ? '' : `Tu as choisi ${w}. `}${say}`)}`, say };
    },
    card: (q) => ({
      regle: () => `<div class="ruler"><i style="width:calc((100% / 13) * ${q.ans})"></i><div>${Array.from({ length: 13 }, (_, i) => `<b>${i}</b>`).join('')}</div><small>centimètres (dessin agrandi)</small></div>`,
      ruban: () => '',
      balance: () => { const down = q.pair[0][2] > q.pair[1][2]; return `<div class="scale ${down ? 'left' : 'right'}"><span>${q.pair[0][0]}</span><span>${q.pair[1][0]}</span></div>`; },
      pareil: () => bigCard(q.text), taille: () => `<div class="big-emoji">${q.e}</div>`,
    }[q.mode]()),
    option: (o, q) => (q.mode === 'ruban' ? `<div class="ribbon"><i style="width:${o * 12}%"></i></div>` : q.mode === 'balance' ? emojiOption(o) : optionText(q.mode === 'regle' ? `${o} cm` : o, q)),
  }),

  forme: choiceRoom('maths', {
    make() {
      const mode = pick(['figure', 'côtés', 'solide', ...(isCE1() ? ['angle'] : [])]);
      if (mode === 'angle') { const ans = pick(Object.keys(ANGLES)); return { mode, ans, turn: rand(0, 7) * 45, deg: { droit: 90, aigu: rand(25, 60), obtus: rand(120, 155) }[ans], options: shuffle(Object.keys(ANGLES)) }; }
      const bank = mode === 'solide' ? SOLIDS : SHAPES;
      const names = known(bank).filter((k) => mode !== 'côtés' || bank[k].sides);
      const name = pick(names);
      const base = { mode, name, turn: pick([0, 15, 30, 45, 70]) };
      if (mode === 'côtés') { const word = pick(['côtés', 'sommets']); return { ...base, word, ans: SHAPES[name].sides, options: nearAnswers(SHAPES[name].sides, [3, 4, 5], 3) }; }
      return { ...base, ans: name, options: withTraps(name, shuffle(names).filter((k) => k !== ALSO[name] && ALSO[k] !== name)) };
    },
    instruction: (q) => ({ figure: 'Comment s’appelle cette figure ?', côtés: `Combien de ${q.word} a cette figure ?`, solide: 'Comment s’appelle ce solide ?', angle: 'Cet angle est-il droit, aigu ou obtus ?' }[q.mode]),
    hint: (q) => {
      const t = { figure: 'Compte les côtés, et regarde les angles.', côtés: 'Fais le tour avec ton doigt. Un sommet, c’est une pointe.', solide: 'Est-ce qu’il roule ? Est-ce qu’il a une pointe ?', angle: 'Compare avec le coin d’une feuille : c’est un angle droit.' }[q.mode];
      return { show: t, say: t };
    },
    explain(q, w) {
      const draw = (k) => (q.mode === 'solide' ? solidHTML(k) : shapeHTML(k));
      if (q.mode === 'angle') return { show: ANGLES[q.ans], html: `<div class="ex-pair">${Object.entries({ aigu: 45, droit: 90, obtus: 135 }).map(([k, d]) => `<div class="ex-word">${angleHTML(d)}<b>${k}</b></div>`).join('')}</div>${note(ANGLES[q.ans])}`, say: ANGLES[q.ans] };
      const { why } = (q.mode === 'solide' ? SOLIDS : SHAPES)[q.name];
      const eg = q.mode === 'solide' ? note(`Comme ${SOLIDS[q.name].eg}.`) : '';
      const pair = q.mode === 'côtés' ? draw(q.name) : `<div class="ex-pair">${[q.name, w].map((k) => `<div class="ex-word">${draw(k)}<b>${k}</b></div>`).join('')}</div>`;
      return { show: why, html: `${pair}${note(why)}${eg}`, say: why };
    },
    card: (q) => `<div class="blocks-card">${q.mode === 'solide' ? solidHTML(q.name) : q.mode === 'angle' ? angleHTML(q.deg, q.turn) : shapeHTML(q.name, q.turn)}</div>`,
  }),

  position: choiceRoom('maths', {
    make() {
      const grid = shuffle(THINGS);
      const where = pick(Object.keys(PLACES));
      const [dx, dy] = PLACES[where];
      const spots = grid.map((_, i) => i).filter((i) => { const x = (i % 3) + dx; const y = Math.floor(i / 3) + dy; return x >= 0 && x < 3 && y >= 0 && y < 3; });
      const i = pick(spots);
      const at = (k) => (grid[k] ? grid[k][0] : null);
      const ans = at(i + dx + dy * 3);
      const opposite = at(i - dx - dy * 3);
      return { grid, where, i, ans, options: withTraps(ans, [opposite, ...shuffle(grid.map((g) => g[0]))].filter((x) => x && x !== at(i))) };
    },
    instruction: (q) => `Qu’y a-t-il juste ${q.where} ${q.grid[q.i][1]} ?`,
    hint: () => ({ show: 'Montre l’image avec ton doigt, puis va dans la bonne direction.', say: 'Montre l’image avec ton doigt, puis va dans la bonne direction.' }),
    explain(q) {
      const arrow = { 'au-dessus': '⬆️', 'en dessous': '⬇️', 'à gauche': '⬅️', 'à droite': '➡️' }[q.where];
      const say = `Pars ${q.grid[q.i][1]}, et va ${{ 'au-dessus': 'vers le haut', 'en dessous': 'vers le bas', 'à gauche': 'vers la gauche', 'à droite': 'vers la droite' }[q.where]}.`;
      return { show: say, html: `<div class="ex-op">${q.grid[q.i][0]} ${arrow} ?</div>${note(say)}`, say };
    },
    card: (q) => `<div class="scene-grid">${q.grid.map((g) => `<span>${g[0]}</span>`).join('')}</div>`,
    option: emojiOption,
  }),

  trajet: {
    subject: 'maths',
    make() {
      const size = isCE1() ? 5 : 4;
      const cell = () => ({ x: rand(0, size - 1), y: rand(0, size - 1) });
      const [least, most, turns] = isCE1() ? [5, 12, 4] : [3, 8, 2];
      let q; let best;
      do {
        q = { size, start: { ...cell(), dir: rand(0, 3) }, goal: cell() };
        q.rocks = Array.from({ length: isCE1() ? 4 : 2 }, cell).map((c) => `${c.x},${c.y}`).filter((k) => k !== `${q.start.x},${q.start.y}` && k !== `${q.goal.x},${q.goal.y}`);
        best = shortest(q);
      } while (!best || best.length < least || best.length > most || best.filter((s) => s !== 'avancer').length > turns);
      return { ...q, best };
    },
    instruction: () => 'Prépare le trajet du bateau jusqu’au trésor, puis touche Partir !',
    hint: (q) => ({ show: `Pour commencer : ${ORDERS[q.best[0]][1].toLowerCase()} ${ORDERS[q.best[0]][0]}`, say: { avancer: 'Pour commencer, avance d’une case.', gauche: 'Pour commencer, tourne à gauche.', droite: 'Pour commencer, tourne à droite.' }[q.best[0]] }),
    explain(q, { crash }) {
      const say = crash ? 'Le bateau a touché un rocher ou le bord de la carte. Suis le trajet avec ton doigt.' : 'Le bateau s’est arrêté avant le trésor. Suis le trajet avec ton doigt.';
      return { show: say, html: note(`${say} Quand il tourne, le bateau reste sur la même case.`), say: `${say} Quand il tourne, le bateau reste sur la même case.` };
    },
    render(body, q, api) {
      let steps = [];
      let busy = false;
      const run = RUN;
      const el = h(`<div class="voyage">
        <div class="sea-map" style="--size:${q.size}">${Array.from({ length: q.size ** 2 }, (_, i) => { const [x, y] = [i % q.size, Math.floor(i / q.size)]; return `<span>${q.rocks.includes(`${x},${y}`) ? '🪨' : x === q.goal.x && y === q.goal.y ? '💰' : ''}</span>`; }).join('')}<b class="ship"><i>▲</i>⛵</b></div>
        <ol class="orders" aria-label="Le trajet"></ol>
        <div class="order-btns">${Object.entries(ORDERS).map(([k, [e, t]]) => `<button type="button" class="seg-btn" data-order="${k}">${e} ${t}</button>`).join('')}</div>
        <div class="vault-btns"><button class="btn ghost undo" type="button">⌫ Effacer</button><button class="btn go check" type="button">Partir ⚓</button></div>
      </div>`);
      const ship = el.querySelector('.ship');
      const place = ({ x, y, dir }) => { ship.style.left = `${(x * 100) / q.size}%`; ship.style.top = `${(y * 100) / q.size}%`; ship.querySelector('i').style.transform = `rotate(${dir * 90}deg)`; };
      const draw = (cur = -1) => { el.querySelector('.orders').innerHTML = steps.map((s, i) => `<li class="${i === cur ? 'cur' : ''}">${ORDERS[s][0]}</li>`).join(''); };
      place(q.start);
      el.querySelector('.order-btns').addEventListener('click', (e) => {
        const b = e.target.closest('[data-order]');
        if (!b || busy || steps.length >= 15) return;
        steps.push(b.dataset.order); SFX.pop(); draw();
      });
      el.querySelector('.undo').addEventListener('click', () => { if (!busy) { steps.pop(); SFX.click(); draw(); } });
      el.querySelector('.check').addEventListener('click', async () => {
        if (busy || !steps.length) return;
        busy = true;
        const r = sail(q, steps);
        for (let i = 1; i < r.path.length; i++) {
          place(r.path[i]); draw(i - 1);
          await sleep(380);
          if (!stillHere(run) || !el.isConnected) return;
        }
        if (r.home) { SFX.unlock(); api.success(); return; }
        api.fail(undefined, { crash: r.crash });
        await sleep(700);
        place(q.start); draw(); // le programme reste : l'enfant corrige au lieu de tout refaire
        busy = false;
      });
      body.append(el);
    },
  },

  tableau: choiceRoom('maths', {
    make() {
      const counts = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4); // tous différents : « le plus » n'a qu'une réponse
      if (isCE1() && Math.random() < 0.4) {
        const rows = CATCH.slice(0, 3).map(([e, name]) => [e, name, rand(1, 9), rand(10, 19)]);
        const row = pick(rows);
        const soir = Math.random() < 0.5;
        return { mode: 'case', rows, row, soir, ans: soir ? row[3] : row[2], options: withTraps(soir ? row[3] : row[2], [soir ? row[2] : row[3], ...shuffle(rows.map((r) => (soir ? r[3] : r[2])))], 3) };
      }
      const rows = CATCH.map(([e, name], i) => [e, name, counts[i]]);
      const mode = pick(['combien', 'plus', 'moins', 'écart']);
      const sorted = [...rows].sort((a, b) => a[2] - b[2]);
      if (mode === 'plus' || mode === 'moins') return { mode, rows, ans: sorted[mode === 'plus' ? 3 : 0][0], options: shuffle(rows.map((r) => r[0])) };
      const row = pick(rows);
      if (mode === 'combien') return { mode, rows, row, ans: row[2], options: nearAnswers(row[2], shuffle(counts), S.ped.choices) };
      const [low, high] = shuffle(rows).slice(0, 2).sort((a, b) => a[2] - b[2]);
      return { mode, rows, low, high, ans: high[2] - low[2], options: nearAnswers(high[2] - low[2], [high[2], high[2] + low[2]], S.ped.choices) };
    },
    instruction: (q) => ({
      case: `Combien de ${q.row && q.row[1]} a-t-on pêchés le ${q.soir ? 'soir' : 'matin'} ?`, combien: `Combien de ${q.row && q.row[1]} y a-t-il ?`,
      plus: 'Qu’est-ce qu’il y a le plus ?', moins: 'Qu’est-ce qu’il y a le moins ?', écart: `Combien de ${q.high && q.high[1]} y a-t-il de plus que de ${q.low && q.low[1]} ?`,
    }[q.mode]),
    hint: (q) => {
      const t = q.mode === 'case' ? 'Suis la ligne avec un doigt, et la colonne avec un autre doigt.' : q.mode === 'écart' ? 'Compare les deux barres : compte ce qui dépasse.' : 'Regarde la hauteur des barres. Une case, c’est un animal.';
      return { show: t, say: t };
    },
    explain(q) {
      const { say } = MATHS_ROOMS.tableau.hint(q);
      return { show: say, html: `${q.mode === 'case' ? `<div class="ex-op">${q.row[0]} + ${q.soir ? '🌙' : '☀️'}</div>` : chartHTML(q, q.row ? q.row[1] : q.high && q.high[1])}${note(say)}`, say };
    },
    card: (q) => `<div class="blocks-card">${q.mode === 'case' ? gridHTML(q) : chartHTML(q)}</div>`,
    option: (o, q) => (typeof o === 'number' ? optionText(o, q) : emojiOption(o)),
  }),
};
