'use strict';

// ================= Programme de CP et de CE1 : multiplication, problèmes, heure, monnaie, conjugaison =================

// Des réponses proches du bon résultat ; `traps` d'abord : ce sont les erreurs les plus fréquentes
function nearAnswers(ans, traps, count) {
  const out = [ans];
  for (const x of [...traps, ...shuffle([ans + 1, ans - 1, ans + 2, ans + 10, ans - 10, ans + 3])]) {
    if (out.length < count && x > 0 && !out.includes(x)) out.push(x);
  }
  return shuffle(out);
}
const numberIslands = (body, q, api, onWin) => buildIslands(body, q.options.map((o) => ({ correct: o === q.ans, value: o, html: `<div class="isle-number">${o}</div>` })), api, onWin);

// --- Multiplication ---
const packsHTML = (a, b) => `<div class="packs">${`<span class="pack">${'<i></i>'.repeat(b)}</span>`.repeat(a)}</div>`;
const timesText = (q) => (q.plus ? Array(q.a).fill(q.b).join(' + ') : `${q.a} × ${q.b}`);
const countBy = (a, b) => Array.from({ length: a }, (_, i) => (i + 1) * b);

// --- Heure : t est en minutes, de 1 h 00 à 12 h 45 ---
const clockParts = (t) => ({ hour: Math.floor(t / 60), min: t % 60 });
const nextHour = (n) => (n % 12) + 1;
function hourText(t) {
  const { hour, min } = clockParts(t);
  if (min === 45) return `${plural(nextHour(hour), 'heure')} moins le quart`;
  return plural(hour, 'heure') + ({ 15: ' et quart', 30: ' et demie' }[min] || '');
}
function clockHTML(t) {
  const { hour, min } = clockParts(t);
  const at = (deg, r) => [50 + r * Math.sin(deg * Math.PI / 180), 50 - r * Math.cos(deg * Math.PI / 180)].map((x) => x.toFixed(1));
  const hand = (deg, r, cls) => { const [x, y] = at(deg, r); return `<line class="${cls}" x1="50" y1="50" x2="${x}" y2="${y}"/>`; };
  const marks = Array.from({ length: 12 }, (_, i) => { const [x, y] = at((i + 1) * 30, 37); return `<text x="${x}" y="${y}">${i + 1}</text>`; }).join('');
  return `<svg class="clock" viewBox="0 0 100 100" aria-hidden="true"><circle class="clock-face" cx="50" cy="50" r="47"/>${marks}${hand(min * 6, 30, 'hand-min')}${hand(hour * 30 + min / 2, 19, 'hand-hour')}<circle cx="50" cy="50" r="3"/></svg>`;
}
const MINUTE_RULES = {
  0: 'La grande aiguille est sur le 12 : c’est une heure pile.',
  15: 'La grande aiguille est sur le 3 : c’est et quart.',
  30: 'La grande aiguille est sur le 6 : c’est et demie.',
  45: 'La grande aiguille est sur le 9 : c’est moins le quart.',
};

// --- Monnaie : tout est compté en centimes ---
const MONEY = [2000, 1000, 500, 200, 100, 50, 20, 10];
function priceText(cents) {
  const euros = Math.floor(cents / 100);
  const rest = cents % 100;
  if (!euros && rest) return `${rest} centimes`;
  return plural(euros, 'euro') + (rest ? ` et ${rest} centimes` : '');
}
const moneyHTML = (v) => `<span class="${v >= 500 ? 'bill' : 'coin'} m${v}">${v >= 100 ? `${v / 100} €` : `${v} c`}</span>`;
function payment(cents) {
  const out = [];
  MONEY.forEach((v) => { while (cents >= v) { out.push(v); cents -= v; } });
  return out;
}

// --- Problèmes : a et b sont les nombres de l'énoncé ---
const PROBLEMS = [
  { op: '+', text: (a, b) => `Dans le coffre, il y a ${a} pièces. J’en ajoute ${b}. Combien y en a-t-il maintenant ?`, why: 'On en ajoute : c’est une addition.' },
  { op: '+', text: (a, b) => `Léo a ${a} ballons. Zoé en a ${b} de plus. Combien de ballons a Zoé ?`, why: 'Zoé en a plus que Léo : c’est une addition.' },
  { op: '−', text: (a, b) => `Dans le filet, il y a ${a} poissons. ${b} poissons s’échappent. Combien en reste-t-il ?`, why: 'Il y en a qui partent : c’est une soustraction.' },
  { id: 'dorment', op: '−', text: (a, b) => `Sur le bateau, il y a ${a} marins. ${b} marins dorment. Combien de marins sont réveillés ?`, why: 'On connaît le tout et une partie, on cherche l’autre partie : c’est une soustraction.' },
  { id: 'chaque', op: '×', text: (a, b) => `Il y a ${a} barques. Dans chaque barque, il y a ${b} marins. Combien y a-t-il de marins en tout ?`, why: 'Il y a le même nombre dans chaque barque : c’est une multiplication.' },
  { op: '×', text: (a, b) => `Il y a ${a} paquets. Dans chaque paquet, il y a ${b} biscuits. Combien y a-t-il de biscuits en tout ?`, why: 'Il y a le même nombre dans chaque paquet : c’est une multiplication.' },
  { op: '−', text: (a, b) => `Il y avait ${a} oiseaux. Il en reste ${b}. Combien se sont envolés ?`, why: 'On connaît le tout et ce qui reste : c’est une soustraction.' },
  { op: '+', text: (a, b) => `J’ai mangé ${b} bonbons. Il en reste ${a}. Combien y en avait-il au début ?`, why: 'On remet ensemble ce qui est mangé et ce qui reste : c’est une addition.' },
  // « de plus » demande ici une soustraction : l'enfant doit comprendre, pas repérer un mot
  { op: '−', ce1: true, text: (a, b) => `Léo a ${a} billes. Il en a ${b} de plus que Zoé. Combien de billes a Zoé ?`, why: 'C’est Léo qui en a le plus. Zoé en a moins : c’est une soustraction.' },
  { op: '−', ce1: true, text: (a, b) => `Léo a ${a} billes. Zoé en a ${b}. Combien de billes Léo a-t-il de plus ?`, why: 'On cherche l’écart entre les deux : c’est une soustraction.' },
  { op: '2', text: (a, b, c) => `Dans le bus, il y a ${a} enfants. ${b} enfants descendent, puis ${c} enfants montent. Combien y a-t-il d’enfants maintenant ?`, why: 'Il y a deux étapes : on enlève, puis on ajoute.', calc: (a, b, c) => [a - b + c, `${a} − ${b} + ${c}`] },
  { op: '2', text: (a, b, c) => `Il y a ${a} livres. ${b} livres sont rouges, ${c} livres sont bleus, et les autres sont verts. Combien de livres sont verts ?`, why: 'Il y a deux étapes : on enlève les rouges, puis les bleus.', calc: (a, b, c) => [a - b - c, `${a} − ${b} − ${c}`] },
  { op: '÷', text: (a, b) => `Il y a ${a} élèves. On fait des équipes de ${b} élèves. Combien y a-t-il d’équipes ?`, why: 'On fait des groupes tous pareils : on cherche combien il y a de groupes.' },
  { op: '÷', text: (a, b) => `Je partage ${a} gâteaux entre ${b} enfants. Combien de gâteaux pour chaque enfant ?`, why: 'On partage : chaque enfant reçoit le même nombre de gâteaux.' },
];

// --- Conjugaison : être, avoir et les verbes en -er ---
const PERSONS = [['je'], ['tu'], ['il', 'elle'], ['nous'], ['vous'], ['ils', 'elles']];
const TENSES = { present: ['Présent', 'Maintenant'], imparfait: ['Imparfait', 'Avant'], futur: ['Futur', 'Demain'], passe: ['Passé composé', 'Hier'] };
const ER_ENDINGS = {
  present: ['e', 'es', 'e', 'ons', 'ez', 'ent'],
  imparfait: ['ais', 'ais', 'ait', 'ions', 'iez', 'aient'],
  futur: ['erai', 'eras', 'era', 'erons', 'erez', 'eront'],
};
const IRREGULAR = {
  être: { present: ['suis', 'es', 'est', 'sommes', 'êtes', 'sont'], imparfait: ['étais', 'étais', 'était', 'étions', 'étiez', 'étaient'], futur: ['serai', 'seras', 'sera', 'serons', 'serez', 'seront'] },
  avoir: { present: ['ai', 'as', 'a', 'avons', 'avez', 'ont'], imparfait: ['avais', 'avais', 'avait', 'avions', 'aviez', 'avaient'], futur: ['aurai', 'auras', 'aura', 'aurons', 'aurez', 'auront'] },
};
// verbe : la fin de la phrase
const CONJ_VERBS = { être: 'sur le bateau', avoir: 'un trésor', chanter: 'une chanson', jouer: 'au ballon', regarder: 'la mer', sauter: 'dans l’eau', parler: 'au pirate' };
const PAST = { être: 'été', avoir: 'eu' }; // participe passé ; sinon le verbe finit par « é »
const conjugate = (verb, tense) => (tense === 'passe' ? IRREGULAR.avoir.present.map((aux) => `${aux} ${PAST[verb] || `${verb.slice(0, -2)}é`}`) : IRREGULAR[verb] ? IRREGULAR[verb][tense] : ER_ENDINGS[tense].map((e) => verb.slice(0, -2) + e));
// « j’ » devant une voyelle ; renvoie le pronom avec ce qui le sépare du verbe
const pronoun = (p, form) => (p === 'je' && /^[aeéê]/.test(form) ? 'j’' : `${p} `);
const conjSentence = (q, form = q.ans) => `${TENSES[q.tense][1]}, ${pronoun(q.who, q.ans)}${form} ${CONJ_VERBS[q.verb]}.`;
function conjTable(verb, tense, person, hide) {
  return `<div class="conj-table">${conjugate(verb, tense).map((form, i) => {
    const end = IRREGULAR[verb] || tense === 'passe' ? '' : ER_ENDINGS[tense][i];
    const shown = hide && i === person ? '…' : `${form.slice(0, form.length - end.length)}${end ? `<b>${end}</b>` : ''}`;
    return `<span class="${i === person ? 'cur' : ''}">${pronoun(PERSONS[i][0], form)}${shown}</span>`;
  }).join('')}</div>`;
}

// Le tout au-dessus, ses deux parties en dessous : le « ? » montre ce que l'on cherche
function barsHTML({ p, a, b, ans }) {
  if (p.op !== '+' && p.op !== '−') return '';
  const [whole, parts] = p.op === '+' ? ['?', [a, b]] : [a, [b, ans]];
  return `<div class="bars-model"><b>${whole}</b><div>${parts.map((n, i) => `<i style="flex:${n}">${p.op === '−' && i ? '?' : n}</i>`).join('')}</div></div>`;
}

const CE1_ROOMS = {
  // ✖️ Tables de multiplication : a paquets de b
  fois: {
    subject: 'maths',
    make() {
      const b = Number(pick(S.ped.tables));
      const a = rand(2, 10);
      if (S.level === 'CP') { const n = rand(2, 5); return { a: n, b, plus: true, ans: n * b, options: nearAnswers(n * b, [(n + 1) * b, n + b], S.ped.choices) }; }
      if (Math.random() < 0.3) return { a, b, hole: true, ans: a, options: nearAnswers(a, [a + 1, a - 1, b], S.ped.choices) };
      return { a, b, ans: a * b, options: nearAnswers(a * b, shuffle([(a + 1) * b, (a - 1) * b, a + b]), S.ped.choices) };
    },
    instruction: (q) => (q.hole ? `Combien de fois ${q.b} pour faire ${q.a * q.b} ?` : `Combien font ${q.a} fois ${q.b} ? ${cap(U.va)} ${U.laBonne} !`),
    hint(q) {
      if (q.hole) return { show: `Compte de ${q.b} en ${q.b} jusqu’à ${q.a * q.b}.`, say: `Compte de ${q.b} en ${q.b}, jusqu’à ${q.a * q.b}.` };
      return { show: `${q.a} fois ${q.b}, c’est ${q.a} paquets de ${q.b} 👇`, say: `${q.a} fois ${q.b}, c'est ${q.a} paquets de ${q.b}.`, html: packsHTML(q.a, q.b) };
    },
    explain(q, w) {
      const hops = (shown) => `<div class="ex-hops">${countBy(q.a, q.b).map((x, i) => `${i ? '<span class="ex-arrow">➜</span>' : ''}<span class="ex-hop ${i === q.a - 1 ? 'end' : ''}">${shown || i < q.a - 1 ? x : '?'}</span>`).join('')}</div>`;
      if (q.hole) return { show: `Compte les bonds de ${q.b} 👇`, html: `${hops(true)}<p class="ex-note">Tu as choisi ${w}. Compte combien il y a de bonds.</p>`, say: `Compte de ${q.b} en ${q.b}, jusqu’à ${q.a * q.b}.` };
      return {
        show: `Tu as choisi ${w}. Compte de ${q.b} en ${q.b} 👇`,
        html: `<div class="ex-op">${timesText(q)} = <span class="qmark">?</span></div>${packsHTML(q.a, q.b)}${hops(false)}`,
        say: `${q.a} fois ${q.b}, c'est ${q.a} paquets de ${q.b}. Compte de ${q.b} en ${q.b} : ${countBy(q.a - 1, q.b).join(', ')}. À toi de trouver le dernier !`,
      };
    },
    render(body, q, api) {
      const op = h(`<div class="big-number ${q.plus ? 'small' : ''}">${q.hole ? `<span class="qmark">?</span> × ${q.b} = ${q.a * q.b}` : `${timesText(q)} = <span class="qmark">?</span>`}</div>`);
      body.append(op);
      numberIslands(body, q, api, () => { op.querySelector('.qmark').outerHTML = `<span class="ans">${q.ans}</span>`; });
    },
  },

  // 🧩 Petits problèmes : comprendre l'histoire avant de calculer
  probleme: {
    subject: 'maths',
    make() {
      const p = pick(PROBLEMS.filter((x) => S.level !== 'CP' || !x.ce1));
      const max = Math.max(10, Math.min(99, S.ped.calcMax));
      let a; let b; let ans;
      if (p.op === '2') {
        // trois nombres : on reste sous 30, comme le demande le programme
        a = rand(12, 27); b = rand(2, 5); const c = rand(2, 5);
        const [res, calc] = p.calc(a, b, c);
        return { p, a, b, ans: res, calc, text: p.text(a, b, c), options: nearAnswers(res, [a - b, a + b + c], S.ped.choices) };
      }
      if (p.op === '×' || p.op === '÷') {
        b = rand(2, 5);
        const n = rand(2, Math.min(10, Math.floor(max / b)));
        [a, ans] = p.op === '×' ? [n, n * b] : [n * b, n];
      } else {
        b = rand(2, Math.min(20, Math.floor(max / 2) - 1));
        a = rand(b + 1, max - b);
        ans = p.op === '+' ? a + b : a - b;
      }
      // le piège principal : se tromper d'opération
      const traps = { '+': [a - b], '−': [a + b], '×': [a + b, ans + b], '÷': [a - b, a + b] }[p.op];
      return { p, a, b, ans, text: p.text(a, b), options: nearAnswers(ans, traps, S.ped.choices) };
    },
    instruction: () => `Lis le problème, puis ${U.va} la bonne réponse.`,
    hint: (q) => ({ show: 'Écoute l’histoire, et imagine-la dans ta tête 👂', say: q.text }),
    explain: (q, w) => ({
      show: q.p.why,
      html: `<p class="ex-nature">${q.p.why}</p>
        ${q.p.op === '÷' ? `<div class="ex-op">${q.b} × <span class="qmark">?</span> = ${q.a}</div>` : `<div class="ex-op">${q.calc || `${q.a} ${q.p.op} ${q.b}`} = <span class="qmark">?</span></div>`}
        ${q.p.op === '×' ? packsHTML(q.a, q.b) : barsHTML(q)}<p class="ex-note">Tu as choisi ${w}. À toi de finir le calcul ! 💪</p>`,
      say: `${q.p.why} À toi de finir le calcul !`,
    }),
    render(body, q, api) {
      const card = h(`<div class="sentence problem"><p>${q.text}</p><button class="seg-btn" type="button">🔊 Écouter le problème</button></div>`);
      card.querySelector('button').addEventListener('click', () => speak(q.text));
      body.append(card);
      numberIslands(body, q, api);
    },
  },

  // 🕒 Lire l'heure, dans les deux sens : horloge -> mots, mots -> horloge
  heure: {
    subject: 'maths',
    make() {
      const mins = { 0: [0], 30: [0, 30], 15: [0, 15, 30, 45] }[S.ped.clock];
      const hour = rand(1, 12);
      const min = pick(mins);
      const ans = hour * 60 + min;
      const before = ((hour + 10) % 12) + 1;
      const traps = [nextHour(hour) * 60 + min, before * 60 + min];
      mins.filter((m) => m !== min).forEach((m) => traps.unshift(hour * 60 + m));
      // les deux aiguilles échangées
      const swapped = (min / 5 || 12) * 60 + (hour * 5) % 60;
      if (mins.includes(swapped % 60) && swapped !== ans) traps.unshift(swapped);
      const options = [ans, ...shuffle([...new Set(traps)]).slice(0, Math.min(3, S.ped.choices) - 1)];
      return { ans, toClock: Math.random() < 0.5, options: shuffle(options) };
    },
    instruction: (q) => (q.toClock ? `Quelle horloge montre ${hourText(q.ans)} ?` : 'Quelle heure est-il sur cette horloge ?'),
    hint: () => ({
      show: 'La petite aiguille orange montre les heures. La grande aiguille bleue montre les minutes.',
      say: 'La petite aiguille montre les heures. La grande aiguille montre les minutes.',
    }),
    explain(q, w) {
      const rule = MINUTE_RULES[q.ans % 60];
      const card = (t, label) => `<div class="ex-word"><small>${label}</small>${clockHTML(t)}<b>${hourText(t)}</b></div>`;
      return {
        show: rule,
        html: `<div class="ex-pair">${card(q.ans, 'La bonne ✅')}${card(w, 'Ton idée')}</div><p class="ex-note">Regarde d’abord la grande aiguille bleue, puis la petite orange.</p>`,
        say: `${rule} Il est ${hourText(q.ans)}. Toi, tu as choisi ${hourText(w)}.`,
      };
    },
    render(body, q, api) {
      body.append(q.toClock ? h(`<div class="sentence">${hourText(q.ans)}</div>`) : h(`<div class="blocks-card clock-card">${clockHTML(q.ans)}</div>`));
      buildIslands(body, q.options.map((o) => ({ correct: o === q.ans, value: o, html: q.toClock ? clockHTML(o) : `<div class="isle-words">${hourText(o)}</div>` })), api);
    },
  },

  // 💶 Payer la somme exacte avec des pièces et des billets
  monnaie: {
    subject: 'maths',
    make: () => ({ n: rand(3, S.ped.euros) * 100 + (S.ped.cents ? rand(1, 9) * 10 : 0) }),
    instruction: (q) => `Il faut payer ${priceText(q.n)}. Touche les pièces et les billets.`,
    hint: () => ({ show: 'Commence par le plus gros billet possible, puis complète 💶', say: 'Commence par le plus gros billet possible, puis complète.' }),
    explain: (q, { got }) => ({
      show: 'Voici une façon de payer 👇',
      html: `<div class="ex-pair"><div class="ex-word"><small>${priceText(q.n)} ✅</small><div class="money">${payment(q.n).map(moneyHTML).join('')}</div></div></div>
        <p class="ex-note">Toi, tu as mis ${priceText(got)}. On additionne la valeur des pièces, on ne compte pas combien il y en a.</p>`,
      say: `Voici une façon de payer. Il faut payer ${priceText(q.n)}. Tu as mis ${priceText(got)}.`,
    }),
    render(body, q, api) {
      let tray = [];
      let solved = false;
      const usable = MONEY.filter((v) => S.ped.cents || v >= 100);
      const el = h(`<div class="vault shop">
        <div class="big-number">${priceText(q.n)}</div>
        <div class="vault-box money tray" aria-label="Le comptoir"></div>
        <div class="purse">${usable.map((v) => `<button class="money-btn" type="button" data-v="${v}" aria-label="Ajouter ${priceText(v)}">${moneyHTML(v)}</button>`).join('')}</div>
        <div class="vault-btns"><button class="btn ghost reset" type="button">↺ Vider</button><button class="btn go check" type="button">Payer ${U.signe}</button></div>
        <p class="vault-tip">Touche une pièce du comptoir pour la reprendre.</p>
      </div>`);
      const box = el.querySelector('.tray');
      const draw = () => { box.innerHTML = tray.map((v, i) => `<button class="money-btn" type="button" data-i="${i}" aria-label="Reprendre ${priceText(v)}">${moneyHTML(v)}</button>`).join(''); };
      const total = () => tray.reduce((s, v) => s + v, 0);
      el.querySelector('.purse').addEventListener('click', (e) => {
        const b = e.target.closest('[data-v]');
        if (!b || solved) return;
        const v = Number(b.dataset.v);
        if (tray.length >= 20 || total() + v >= 10000) { api.say('Le comptoir est plein !'); return; }
        tray = [...tray, v].sort((x, y) => y - x);
        SFX.pop(); draw();
      });
      box.addEventListener('click', (e) => {
        const b = e.target.closest('[data-i]');
        if (!b || solved) return;
        tray.splice(Number(b.dataset.i), 1);
        SFX.click(); draw();
      });
      el.querySelector('.reset').addEventListener('click', () => { if (!solved) { tray = []; SFX.click(); draw(); } });
      el.querySelector('.check').addEventListener('click', () => {
        if (solved) return;
        const got = total();
        if (got === q.n) { solved = true; box.classList.add('open'); SFX.unlock(); setTimeout(() => api.success(), 500); return; }
        restart(box, 'shake');
        api.fail(`Tu as mis ${priceText(got)}. Il faut payer ${priceText(q.n)}.`, { got });
      });
      body.append(el);
    },
  },

  // 📖 Conjugaison : choisir la forme qui va avec le pronom et le temps
  conjugue: {
    subject: 'lecture',
    make() {
      const verb = pick(S.level === 'CP' ? Object.keys(IRREGULAR) : Object.keys(CONJ_VERBS)); // au CP : être et avoir seulement
      const tense = pick(S.ped.tenses);
      const person = rand(0, 5);
      const forms = conjugate(verb, tense);
      const ans = forms[person];
      const others = shuffle([...new Set(forms)].filter((f) => f !== ans));
      // plusieurs temps travaillés : un piège vient d'un autre temps
      const tenses = S.ped.tenses.filter((t) => t !== tense);
      if (tenses.length) others.unshift(conjugate(verb, pick(tenses))[person]);
      return { verb, tense, person, who: pick(PERSONS[person]), ans, options: shuffle([ans, ...others.slice(0, 2)]) };
    },
    instruction: () => 'Quelle forme du verbe va dans la phrase ?',
    hint(q) {
      const model = IRREGULAR[q.verb] ? q.verb : 'danser';
      return {
        show: `Regarde le verbe ${model} : cherche la ligne de « ${q.who} » 👇`,
        say: 'Regarde le tableau, et cherche la ligne du même pronom.',
        html: `<div class="ex-line">${TENSES[q.tense][0]} : ${model}</div>${conjTable(model, q.tense, q.person, model === q.verb)}`,
      };
    },
    explain(q, w) {
      const who = conjugate(q.verb, q.tense).indexOf(w);
      const why = who < 0 ? 'Regarde le petit mot du temps : maintenant, avant, hier ou demain.' : `Cette forme va avec ${PERSONS[who][0]}.`;
      return {
        show: why,
        html: `<div class="sentence ex-sentence">${esc(conjSentence(q, '\u0000')).replace('\u0000', `<mark class="good">${q.ans}</mark>`)}</div>
          <p class="ex-note">« ${w} » : ${why}</p>${conjTable(q.verb, q.tense, q.person)}`,
        say: `${why} On dit : ${conjSentence(q)}`,
      };
    },
    render(body, q, api) {
      const card = h(`<div class="sentence">${conjSentence(q, '<span class="blank">?</span>')}<small class="verb-name">verbe ${q.verb}</small></div>`);
      body.append(card);
      buildIslands(body, q.options.map((o) => ({ correct: o === q.ans, value: o, html: `<div class="word" style="--len:${Math.max(o.length, 5)}">${o}</div>` })), api, () => {
        const b = card.querySelector('.blank');
        b.textContent = q.ans;
        b.classList.add('filled');
      });
    },
  },
};
