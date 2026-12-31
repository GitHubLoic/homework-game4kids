'use strict';

// ================= Aides : lecture, écriture, nombres, gestes, langage, attention =================
// Elles suivent l'enfant dans tous les niveaux. On n'enregistre que les aides choisies, jamais le nom
// d'un trouble : l'appareil peut être partagé. Sans aide choisie, rien ne change dans le jeu.
const AIDES = {
  lecture: ['Lire plus facilement', {
    espace: ['Espacer les lettres, les mots et les lignes', 'Les lettres se gênent moins entre elles'],
    grand: ['Écrire plus gros', 'Consignes, phrases et réponses'],
    syllabes: ['Colorer les syllabes', 'ba-teau : une couleur sur deux. Les mots au découpage incertain restent en noir'],
    phrases: ['Montrer les textes phrase par phrase', 'Un bouton fait venir la suite'],
    toucher: ['Toucher une phrase pour l’entendre', 'Dans les textes et les phrases à lire'],
    reponses: ['Pouvoir écouter les réponses', 'Un bouton lit les îles à voix haute'],
  }],
  ecriture: ['Écrire plus facilement', {
    cases: ['Montrer le nombre d’étiquettes du mot', 'Une case par étiquette dans « Écrire un mot entendu »'],
    juste: ['Enlever les étiquettes en trop', 'Seulement celles du mot'],
    depart: ['Poser la première étiquette', 'L’enfant écrit la suite'],
    modele: ['Montrer le mot 3 secondes avant d’écrire', 'Puis il disparaît'],
  }],
  nombres: ['Mieux voir les nombres', {
    cubes: ['Montrer les cubes et les barres', 'À côté des calculs et des comparaisons'],
    couleurs: ['Colorer centaines, dizaines et unités', 'Toujours les mêmes couleurs'],
    tables: ['Pouvoir ouvrir une table', 'D’addition ou de multiplication'],
  }],
  gestes: ['Toucher et se repérer', {
    gros: ['Agrandir et espacer les boutons', 'Au moins 60 pixels'],
    double: ['Ignorer les touchers trop rapprochés', 'Deux touchers en moins d’une demi-seconde comptent pour un'],
    reperes: ['Colorer les lignes et les colonnes', 'Dans les tableaux et les opérations posées'],
  }],
  langage: ['Comprendre la consigne', {
    lent: ['Parler plus lentement', 'Avec une pause plus longue entre les mots assemblés'],
    repete: ['Dire la consigne deux fois', 'Un toucher arrête la répétition'],
    images: ['Montrer la consigne en images', '👂 Écoute, 👆 Choisis'],
  }],
  attention: ['Rester concentré', {
    calme: ['Mode calme', 'Ni animation, ni confettis, ni décor derrière l’exercice'],
    indice: ['Montrer l’aide dès le début', 'Sans attendre une erreur'],
    attente: ['Attendre 3 secondes avant de répondre', 'Pour prendre le temps de lire'],
    deux: ['Proposer seulement 2 réponses', 'Dans les exercices avec des îles'],
    court: ['Voyages courts', '3 étapes'],
    pause: ['Proposer une pause au milieu', 'Sans chronomètre'],
  }],
};
// Des points de départ ; chaque aide reste modifiable ensuite
const AIDE_STARTS = {
  lecture: ['Lecture', ['espace', 'syllabes', 'phrases', 'reponses']],
  ecriture: ['Écriture', ['cases', 'juste', 'indice']],
  nombres: ['Nombres', ['cubes', 'couleurs', 'tables']],
  gestes: ['Gestes', ['gros', 'double', 'reperes', 'calme']],
  langage: ['Langage', ['lent', 'repete', 'images']],
  attention: ['Attention', ['calme', 'court', 'attente', 'pause']],
};

const Aides = (() => {
  let forced = null; // pendant une observation, seulement les aides qu'on essaie
  const on = (k) => !isMaternelle() && (forced ? forced.includes(k) : !!(player.aides && player.aides[k]));
  const any = () => Object.values(AIDES).some(([, list]) => Object.keys(list).some(on));
  const only = (list) => { forced = list; paint(); };
  const paint = () => Object.values(AIDES).forEach(([, list]) => Object.keys(list).forEach((k) => document.documentElement.classList.toggle(`aide-${k}`, on(k))));
  function set(changes) {
    player.aides = { ...player.aides, ...changes };
    try { localStorage.setItem(PLAYERS_KEY, JSON.stringify(PLAYERS)); } catch (e) { /* ignoré */ }
    paint();
  }

  // --- Syllabes écrites, comme à l'école : lu-ne, bal-lon, ta-ble ---
  // Dans le doute (deux voyelles qui se suivent sans former un son connu, y, « ill »), on ne découpe pas : une fausse couleur induirait en erreur.
  const VOWELS = ['eau', 'oin', 'ain', 'ein', 'ou', 'on', 'om', 'oi', 'an', 'am', 'en', 'em', 'in', 'im', 'un', 'au', 'ai', 'ei', 'eu', 'a', 'e', 'i', 'o', 'u', 'é', 'è', 'ê', 'à', 'â', 'î', 'ô', 'û', 'ù', 'ë', 'ï'];
  const isVowel = (c) => /[aeiouéèêàâîôûùëï]/.test(c);
  const PAIRS = /^(bl|br|cl|cr|dr|fl|fr|gl|gr|pl|pr|tr|vr|ch|ph|th|gn|qu|gu)/;
  function syllables(word) {
    const w = word.toLowerCase();
    if (w.length < 3 || /[^a-zéèêàâîôûùëïç]/.test(w) || /y|ill|œ|[aeo]il$/.test(w)) return [word];
    const cuts = [];
    const nuclei = [];
    let i = 0;
    while (i < w.length) {
      if (/^[qg]u[eiéèêa]/.test(w.slice(i))) { i += 2; continue; }
      if (!isVowel(w[i])) { i++; continue; }
      const v = VOWELS.find((x) => {
        if (!w.startsWith(x, i)) return false;
        const next = w[i + x.length] || '';
        // « on », « an », « in » ne font un son que devant une autre consonne ou à la fin : sa-lon, mais lu-ne
        return !(x.length > 1 && /[nm]$/.test(x) && (isVowel(next) || /[nm]/.test(next)));
      });
      const end = i + v.length;
      if (isVowel(w[end] || '')) return [word];
      nuclei.push([i, end]);
      i = end;
    }
    for (let k = 1; k < nuclei.length; k++) {
      const from = nuclei[k - 1][1];
      const between = w.slice(from, nuclei[k][0]);
      if (between.length <= 1) cuts.push(from);
      else {
        const keep = PAIRS.test(between.slice(-2)) ? 2 : 1;
        cuts.push(from + between.length - keep);
      }
    }
    return [0, ...cuts].map((c, k, all) => word.slice(c, all[k + 1]));
  }
  const READ = '.sentence, .story, .word, .isle-text';
  function colorSyllables(root) {
    const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walk.nextNode()) { const n = walk.currentNode; if (n.data.trim() && n.parentElement.closest(READ) && !n.parentElement.closest('.syl, button.seg-btn, .qmark, .blank')) nodes.push(n); }
    nodes.forEach((n) => {
      let k = 0;
      const html = esc(n.data).replace(/&[a-z#0-9]+;|\p{L}+/gu, (w) => {
        if (w[0] === '&') return w;
        const parts = syllables(w);
        return parts.length < 2 ? w : parts.map((p) => `<span class="syl s${k++ % 2}">${p}</span>`).join('');
      });
      if (k) n.replaceWith(...h(`<span>${html}</span>`).childNodes);
    });
  }
  // Une couleur par rang, seulement pour les nombres écrits en entier
  function colorDigits(root) {
    root.querySelectorAll('.big-number, .isle-number, .obs-option .word').forEach((el) => {
      if (el.dataset.colored || el.children.length || !/^\d{1,3}$/.test(el.textContent)) return;
      const n = Number(el.textContent);
      el.dataset.colored = 1;
      el.innerHTML = n > 99 ? digits3HTML(n) : digitsHTML(n);
    });
  }

  const color = (root) => { if (on('syllabes')) colorSyllables(root); if (on('couleurs')) colorDigits(root); };

  // --- Dans un exercice ---
  const PICTOS = {
    '👂': 'Écoute', '📖': 'Lis', '👀': 'Regarde', '🔢': 'Compte', '✏️': 'Écris', '👆': 'Choisis',
  };
  const STEPS = {
    syllabe: '👂👆', sonMot: '👂👆', ecouteMot: '👂👆', dictee: '👂✏️', jumelles: '👂👆', phrase: '📖👆', mot: '👀📖👆', ordreMots: '📖👆', texte: '📖👆', probleme: '📖🔢👆', posee: '🔢✏️',
    dizaines: '👀🔢👆', blocs: '👀🔢👆', centaines: '👀🔢👆', coffre: '🔢👆', coffre100: '🔢👆', forme: '👀👆', position: '👀👆', trajet: '👀👆', tableau: '👀👆', heure: '👀👆', mesure: '👀👆',
  };
  const stepsHTML = (type, subject) => `<div class="pictos">${[...(STEPS[type] || (subject === 'maths' ? '🔢👆' : '📖👆')).matchAll(/✏️|\p{Extended_Pictographic}/gu)].map(([e]) => `<span><b>${e}</b>${PICTOS[e]}</span>`).join('<i>➜</i>')}</div>`;
  const blocks = (n) => (n > 99 ? hBlocksHTML(n) : blocksHTML(n));
  // les nombres à montrer, sans jamais montrer le résultat cherché
  const SHOWN = { calcul: (q) => [q.a, q.b], trou: (q) => (q.mode === 'neuf' || q.mode === 'fois10' ? [q.a] : [q.a, q.b]), comparer: (q) => [q.a, q.b], posee: (q) => [q.a, q.b], doubles: (q) => (q.mode === 'pair' ? [] : [q.n]) };
  function tableHTML(type, q) {
    const n = type === 'fois' ? q.b : null;
    const line = (a, b, op) => `<span>${a} ${op} ${b} = ${op === '×' ? a * b : a + b}</span>`;
    const base = n || (q.a > 0 && q.a < 11 ? q.a : 10);
    return `<div class="table-help">${Array.from({ length: 10 }, (_, i) => (n ? line(i + 1, base, '×') : line(base, i + 1, '+'))).join('')}</div>`;
  }
  const TABLED = ['fois', 'calcul', 'trou', 'posee', 'probleme'];

  function room(el, type, T, q, showHint) {
    if (isMaternelle()) return;
    const body = el.querySelector('.room-body');
    if (on('images')) body.before(h(stepsHTML(type, T.subject)));
    if (on('cubes') && SHOWN[type]) {
      const list = SHOWN[type](q);
      if (list.length) body.prepend(h(`<div class="aide-blocks">${list.map((n) => `<div><b>${n}</b>${blocks(n)}</div>`).join('')}</div>`));
    }
    if (on('tables') && TABLED.includes(type)) {
      const box = h(`<div class="aide-table"><button class="seg-btn" type="button" aria-expanded="false">📋 Voir une table</button></div>`);
      const b = box.querySelector('button');
      b.addEventListener('click', () => {
        const open = box.querySelector('.table-help');
        if (open) open.remove(); else box.append(h(tableHTML(type, type === 'fois' ? q : { a: q.a })));
        b.setAttribute('aria-expanded', String(!open));
      });
      body.prepend(box);
    }
    if (on('reponses') && body.querySelector('.island .word, .island .isle-text')) {
      const b = h('<button class="seg-btn read-answers" type="button">🔊 Écouter les réponses</button>');
      b.addEventListener('click', () => speak([...body.querySelectorAll('.island .word, .island .isle-text')].map((x) => `${x.textContent}.`).join(' ')));
      body.querySelector('.islands').before(b);
    }
    if (on('phrases')) {
      const parts = [...body.querySelectorAll('.story [data-part]')];
      if (parts.length > 1) {
        let shown = 1;
        const b = h('<button class="seg-btn next-part" type="button">La suite ➜</button>');
        const draw = () => { parts.forEach((p, i) => p.classList.toggle('hidden', i >= shown)); if (shown >= parts.length) b.remove(); };
        b.addEventListener('click', () => { shown++; SFX.click(); draw(); });
        body.querySelector('.story').after(b);
        draw();
      }
    }
    if (on('toucher')) {
      body.addEventListener('click', (e) => {
        const line = e.target.closest('.sentence, .story [data-part], .story-title');
        // une phrase à trou ne se lit pas : elle donnerait la réponse, ou n'aurait pas de sens
        if (line && !e.target.closest('button') && !line.querySelector('.qmark, .blank')) speak(`${line.textContent.trim().replace(/[.!?]$/, '')}${/[!?]$/.test(line.textContent.trim()) ? line.textContent.trim().slice(-1) : '.'}`);
      });
      body.classList.add('touchable');
    }
    color(body);
    if (on('syllabes') || on('couleurs')) {
      // certaines activités redessinent leur phrase ; on s'arrête d'observer pendant qu'on colore
      const eye = new MutationObserver(() => { eye.disconnect(); color(body); watch(); });
      const watch = () => eye.observe(body, { childList: true, subtree: true, characterData: true });
      watch();
    }
    if (on('indice')) showHint();
    // filtres de toucher : posés avant ceux des exercices, donc sur la phase de capture
    const opened = Date.now();
    let last = 0;
    body.classList.toggle('waiting', on('attente'));
    if (on('attente')) setTimeout(() => body.classList.remove('waiting'), 3000);
    body.addEventListener('click', (e) => {
      const early = on('attente') && Date.now() - opened < 3000 && e.target.closest('.island, .check, .key, .tick');
      const twice = on('double') && Date.now() - last < 500;
      if (early || twice) { e.stopPropagation(); e.preventDefault(); return; }
      last = Date.now();
    }, true);
  }

  // Une seule mauvaise réponse à côté de la bonne
  function fewer(items) {
    if (!on('deux') || items.length < 3) return items;
    const wrong = pick(items.filter((x) => !x.correct));
    return items.filter((x) => x.correct || x === wrong);
  }

  // --- Réglages, sur l'accueil ---
  function render(root) {
    root.innerHTML = `<legend>${nauticalIcon('settings')} Les aides</legend>
      <p class="note">Pour un enfant gêné pour lire, écrire, compter, viser ou se concentrer. Le jeu aide ; il ne dit pas si un enfant a un trouble « dys ».${player.id ? '' : ' Ajoute un prénom pour garder les aides de chaque enfant à part.'}</p>
      <div class="field"><span>Commencer avec les aides pour…</span><div class="seg starts">${Object.entries(AIDE_STARTS).map(([k, [name]]) => `<button type="button" data-start="${k}">${name}</button>`).join('')}<button type="button" data-start="">Tout enlever</button></div></div>
      <div class="aide-preview" aria-hidden="true"><div class="sentence">Le petit bateau avance sur la mer.</div><div class="big-number">47</div></div>
      <div class="ped-panels">${Object.entries(AIDES).map(([id, [title, list]]) => `<details class="ped-panel" data-aides="${id}"><summary>${title}<small></small></summary><div class="ped-body">${Object.entries(list).map(([k, [name, eg]]) => `<label class="aide"><input type="checkbox" data-aide="${k}"><span><b>${name}</b><small>${eg}</small></span></label>`).join('')}</div></details>`).join('')}</div>`;
    const refresh = () => {
      root.querySelectorAll('[data-aide]').forEach((x) => { x.checked = on(x.dataset.aide); });
      root.querySelectorAll('[data-aides]').forEach((d) => { const n = d.querySelectorAll(':checked').length; d.querySelector('summary small').textContent = n ? `${n} en marche` : ''; });
      const box = root.querySelector('.aide-preview');
      box.innerHTML = '<div class="sentence">Le petit bateau avance sur la mer.</div><div class="big-number">47</div>';
      color(box);
    };
    root.addEventListener('change', (e) => { if (e.target.dataset.aide) { set({ [e.target.dataset.aide]: e.target.checked }); SFX.click(); refresh(); } });
    root.querySelector('.starts').addEventListener('click', (e) => {
      const b = e.target.closest('[data-start]');
      if (!b) return;
      if (b.dataset.start) set(Object.fromEntries(AIDE_STARTS[b.dataset.start][1].map((k) => [k, true])));
      else { player.aides = {}; set({}); }
      SFX.pop(); refresh();
    });
    refresh();
  }

  return { on, any, only, color, set, paint, room, fewer, render, syllables };
})();
