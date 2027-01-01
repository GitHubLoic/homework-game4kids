'use strict';

// ================= Section maternelle (MS / GS) =================
// Activités reprises de myfirsthomework-game4kids. L'enfant ne sait pas encore lire : tout s'entend,
// l'aide est toujours visible et une erreur montre la bonne réponse au lieu de retirer des étoiles.
const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const shells = (n) => U.objets(n);

const LETTER_CLUES = {
  A: ['abeille', '1f41d'], B: ['bateau', '26f5'], C: ['carotte', '1f955'],
  D: ['dauphin', '1f42c'], E: ['escargot', '1f40c'], F: ['fleur', '1f338'],
  G: ['grenouille', '1f438'], H: ['hibou', '1f989'], I: ['île', '1f3dd'],
  J: ['jus', '1f9c3'], K: ['koala', '1f428'], L: ['lion', '1f981'],
  M: ['mouton', '1f411'], N: ['nuage', '1f327'], O: ['orange', '1f34a'],
  P: ['pomme', '1f34e'], Q: ['quille', '1f3b3'], R: ['renard', '1f98a'],
  S: ['soleil', '2600'], T: ['tortue', '1f422'], U: ['usine', '1f3ed'],
  V: ['vache', '1f42e'], W: ['wagon', '1f683'], X: ['xylophone', 'xylophone'],
  Y: ['yoyo', '1fa80'], Z: ['zèbre', '1f993'],
};

// Après chaque réponse, l'enfant entend le nom de la lettre avec le mot : c'est ce lien qu'il apprend ici.
// Une seule coupure entre les deux morceaux enregistrés : outils/lister-phrases.js donne les mêmes.
const letterYes = (letter) => {
  const [word] = LETTER_CLUES[letter];
  return `Oui, c’est le ${letter} ${/^[aeiouî]/.test(word) ? 'd’' : 'de '}${word} !${letter === 'H' ? ' On ne l’entend pas.' : ''}`;
};
const letterNo = (letter, wrong) => `Non, ${LETTER_CLUES[letter][0]} ne commence pas par un ${wrong}.`;

// Les points des dés : une quantité que l'enfant reconnaît sans compter (deux dés à partir de 7)
function diceHTML(n) {
  const dots = {
    1: [[50, 50]],
    2: [[25, 25], [75, 75]],
    3: [[25, 25], [50, 50], [75, 75]],
    4: [[25, 25], [75, 25], [25, 75], [75, 75]],
    5: [[25, 25], [75, 25], [50, 50], [25, 75], [75, 75]],
    6: [[25, 25], [75, 25], [25, 50], [75, 50], [25, 75], [75, 75]],
  };
  const values = n <= 6 ? [n] : [6, n - 6];
  const die = (v) => `<svg class="little-die" viewBox="0 0 100 100" aria-hidden="true"><rect x="3" y="3" width="94" height="94" rx="20" fill="currentColor" stroke="#fff" stroke-width="6"/>${dots[v].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="8" fill="#193b57"/>`).join('')}</svg>`;
  return `<div class="little-dice"><p>Comme sur ${values.length === 1 ? 'un dé' : 'deux dés'}</p><div class="little-dice-row">${values.map(die).join('')}</div>
    <p class="little-dice-total">${values.length === 2 ? `${values.join(' + ')} = ` : ''}<b>${n}</b></p></div>`;
}

// Les réponses sont des îles : le bateau y va, et la réponse n'est donnée qu'à l'arrivée.
function littleChoices(label, options, answer, api, { onRight, onWrong }) {
  const run = RUN;
  let busy = false;
  let solved = false;
  const row = h(`<div class="little-choices" role="group" aria-label="${label}"></div>`);
  const buttons = options.map(({ value, face, name }) => {
    const b = h(`<button class="little-choice" type="button" data-value="${value}" aria-label="${name}"><span class="little-face">${face}</span></button>`);
    b.style.setProperty('--art', `url('../${U.image(run.w.id)}')`);
    b.addEventListener('click', async () => {
      if (busy || solved || !stillHere(run)) return;
      busy = true;
      const right = value === answer;
      const boat = boatEl();
      boat.classList.add('answer-voyage');
      row.setAttribute('aria-busy', 'true');
      b.classList.add('sailing-to');
      try {
        await sailToIsland(b, right ? 1 : 0.65);
        if (!stillHere(run)) return;
        if (right) {
          solved = true;
          b.classList.add('little-correct');
          speak(onRight);
          api.success();
          return;
        }
        api.fail(onWrong && onWrong(value));
        buttons.forEach((x) => x.classList.toggle('little-help', x.dataset.value === String(answer)));
        await pauseTrajet(350);
        if (stillHere(run)) await sailHome();
        boat.classList.remove('answer-voyage');
      } finally {
        busy = false;
        row.removeAttribute('aria-busy');
        b.classList.remove('sailing-to');
      }
    });
    row.append(b);
    return b;
  });
  return row;
}

const letterRoom = (lowercase) => ({
  subject: 'lecture',
  maternelle: true,
  make() {
    const answer = pick(ALPHABET);
    const options = [answer];
    // deux lettres qui s'entendent pareil (C, K, Q) ne sont jamais proposées ensemble
    const heard = new Set([LETTER_INITIAL_SOUNDS[answer]]);
    for (const letter of shuffle(ALPHABET)) {
      if (options.length >= S.ped.choices) break;
      if (heard.has(LETTER_INITIAL_SOUNDS[letter])) continue;
      options.push(letter);
      heard.add(LETTER_INITIAL_SOUNDS[letter]);
    }
    return { answer, options: shuffle(options) };
  },
  instruction: () => 'Écoute le début du mot et retrouve sa première lettre.',
  play: (q) => WordAudio.play(q.answer),
  hint: (q) => ({
    show: `Voici la lettre : ${q.answer}${lowercase ? ` et ${q.answer.toLowerCase()}` : ''}. Retrouve-la ${U.surUne}.`,
    say: q.answer === 'H' ? 'Cette lettre ne se prononce pas. Regarde la lettre dans l’aide.' : `Écoute le début du mot ${LETTER_CLUES[q.answer][0]}. Regarde la lettre dans l’aide.`,
    html: `<div class="little-letter">${lowercase ? `${q.answer} → ${q.answer.toLowerCase()}` : q.answer}</div>`,
  }),
  render(body, q, api) {
    const [word, picture] = LETTER_CLUES[q.answer];
    const clue = h(`<div class="little-model">
      <button class="hear-word" type="button" aria-label="Écouter le mot"><img src="assets/pictures/${picture}.svg" alt="${word}" width="100" height="100"><span>${nauticalIcon('sound')} Écouter le mot</span></button>
      <button class="btn hear-start" type="button">${nauticalIcon('sound')} Écouter le début</button>
      <small>${q.answer === 'H' ? 'La première lettre ne s’entend pas.' : ''}</small></div>`);
    const listen = (whole) => WordAudio.play(q.answer, { force: true, whole, onError: (message) => api.say(message) });
    clue.querySelector('.hear-word').addEventListener('click', () => listen(true));
    clue.querySelector('.hear-start').addEventListener('click', () => listen(false));
    const options = q.options.map((l) => ({ value: l, face: lowercase ? l.toLowerCase() : l, name: `Lettre ${l}` }));
    body.append(clue, littleChoices('Choisis la première lettre', options, q.answer, api, {
      onRight: letterYes(q.answer),
      onWrong: (wrong) => `${letterNo(q.answer, wrong)} Regarde la lettre dans l’aide.`,
    }));
  },
});

const quantity = () => ({ n: rand(1, S.ped.nmax), max: S.ped.nmax });
const countModel = (n, numbered) => `<div class="little-count">${Array.from({ length: n }, (_, i) => `<span>${U.objet}${numbered ? `<b>${i + 1}</b>` : ''}</span>`).join('')}</div>`;

const MATERNELLE_ROOMS = {
  // 🔤 Entendre le début d'un mot et trouver sa première lettre
  petiteLettre: letterRoom(false),
  petitePaire: letterRoom(true),

  // 🐚 Dénombrer : toucher chaque coquillage une fois, puis choisir le nombre
  petitCompte: {
    subject: 'maths',
    maternelle: true,
    make: quantity,
    instruction: () => U.compter,
    hint: (q) => ({
      show: U.compterAide(q.n),
      say: `Comptons ensemble. ${Array.from({ length: q.n }, (_, i) => i + 1).join(', ')}. Il y a ${shells(q.n)} en tout.`,
      html: `${countModel(q.n, true)}${diceHTML(q.n)}`,
    }),
    render(body, q, api) {
      const box = h(`<div class="little-shells" role="group" aria-label="${U.lesObjets}"></div>`);
      const status = h(`<p class="little-status" role="status">${U.compterDebut}</p>`);
      let counted = 0;
      for (let i = 0; i < q.n; i++) {
        const b = h(`<button type="button" class="little-shell" aria-label="${U.aCompter}" aria-pressed="false">${U.objet}<b></b></button>`);
        b.addEventListener('click', () => {
          if (b.classList.contains('counted') || RUN.steps[RUN.index].solved) return;
          counted++;
          b.classList.add('counted');
          b.setAttribute('aria-pressed', 'true');
          b.setAttribute('aria-label', U.compte(counted));
          b.querySelector('b').textContent = counted;
          const all = counted === q.n;
          status.textContent = all ? `${shells(q.n)} en tout ! Choisis ${q.n}.` : `${shells(counted)}. Continue !`;
          SFX.pop();
          speak(all ? `${counted}. Il y a ${shells(q.n)} en tout.` : `${counted}.`);
        });
        box.append(b);
      }
      const others = shuffle(Array.from({ length: q.max }, (_, i) => i + 1).filter((n) => n !== q.n));
      const options = shuffle([q.n, ...others.slice(0, S.ped.choices - 1)]).map((n) => ({ value: n, face: n, name: shells(n) }));
      body.append(box, status, littleChoices('Combien en tout ?', options, q.n, api, { onRight: `Oui ! Il y a ${shells(q.n)} en tout.` }));
    },
  },

  // 🐚 Construire une collection : remplir le bateau avec le bon nombre
  petiteCollection: {
    subject: 'maths',
    maternelle: true,
    make: quantity,
    instruction: (q) => U.prepare(q.n),
    hint: (q) => ({
      show: `Il faut ${shells(q.n)}. ${U.modele}`,
      say: `Il faut ${shells(q.n)}. ${U.modele}`,
      html: `${countModel(q.n, true)}${diceHTML(q.n)}`,
    }),
    render(body, q, api) {
      const model = h(`<div class="little-model"><strong class="little-target">${q.n}</strong>${countModel(q.n)}</div>`);
      const slots = h(`<div class="little-slots" role="group" aria-label="${U.lesPlaces}"></div>`);
      const status = h(`<p class="little-status" role="status">${U.vide}</p>`);
      const check = h(`<button class="btn go little-check" type="button">${nauticalIcon(U.icone)} ${U.pret || 'En route !'}</button>`);
      let loaded = 0;
      let solved = false;
      for (let i = 0; i < q.max; i++) {
        const b = h('<button class="little-slot" type="button" aria-label="Place vide" aria-pressed="false">＋</button>');
        b.addEventListener('click', () => {
          if (solved) return;
          const on = b.classList.toggle('filled');
          loaded += on ? 1 : -1;
          b.textContent = on ? U.objet : '＋';
          b.setAttribute('aria-pressed', on);
          b.setAttribute('aria-label', on ? 'Place remplie' : 'Place vide');
          status.textContent = U.dedans(loaded);
          SFX.pop();
          speak(`${shells(loaded)}.`);
        });
        slots.append(b);
      }
      check.addEventListener('click', () => {
        if (solved) return;
        const gap = q.n - loaded;
        if (gap) {
          api.fail(gap > 0 ? `Ajoute encore ${shells(gap)}.` : `Retire ${shells(-gap)}.`);
          return;
        }
        solved = true;
        speak(`Oui ! Il y a ${shells(q.n)} en tout.`);
        api.success();
      });
      body.append(model, slots, status, check);
    },
  },
};
