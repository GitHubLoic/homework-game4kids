'use strict';

// ================= Observer : de courtes épreuves pour repérer ce qui gêne un enfant =================
// Ce n'est pas un test étalonné : le bilan compte des réponses, il ne nomme jamais un trouble et n'en écarte aucun.
// Pendant l'épreuve, rien ne dit si la réponse est juste : une correction changerait les réponses suivantes.
const Observer = (() => {
  const twinTag = (pair) => twinName(pair).replace(' / ', ' et ');
  // des questions tirées sans répéter deux fois de suite la même
  const draw = (n, make) => { const out = []; for (let i = 0; i < 200 && out.length < n; i++) { const q = make(out.length); if (!out.some((x) => x.id === q.id)) out.push(q); } return out; };
  const TESTS = {
    sons: {
      title: 'Entendre la différence entre deux mots', ask: 'Écoute les deux mots. Est-ce que c’est pareil, ou pas pareil ?', voice: true, aides: ['lent'], chance: 'la moitié',
      make: () => draw(10, (i) => {
        const pair = pick(Object.keys(TWINS).filter((k) => TWINS[k].words)); // u et n ne se confondent qu'à l'œil
        const [a, b] = shuffle(pick(TWINS[pair].words).split(' '));
        const same = i % 2 === 0;
        return { id: `${a}${same ? a : b}`, say: `${a}. ${same ? a : b}.`, ans: same ? 'Pareil' : 'Pas pareil', options: ['Pareil', 'Pas pareil'], tag: same ? 'mots pareils' : twinTag(pair) };
      }),
    },
    lettres: {
      title: 'Reconnaître des lettres qui se ressemblent', ask: 'Regarde la lettre, puis touche la même.', aides: ['grand', 'espace'], chance: 'une sur quatre',
      make: () => shuffle(['b', 'd', 'p', 'q', 'm', 'n', 'u', 'w']).map((x) => ({ id: x, card: `<div class="obs-letter">${x}</div>`, ans: x, options: shuffle([...('bdpq'.includes(x) ? 'bdpq' : 'mnuw')]), confuse: true })),
    },
    mots: {
      title: 'Lire un mot parmi des mots proches', ask: 'Regarde l’image, puis touche le bon mot.', aides: ['espace', 'grand', 'syllabes'], chance: 'une sur trois',
      make: () => draw(10, () => { const w = pick(WORDS); return { id: w[1], card: `<div class="big-emoji">${w[0]}</div>`, ans: w[1], options: shuffle(w.slice(1)), confuse: true }; }),
    },
    dictee: {
      title: 'Écrire un mot entendu', ask: 'Écoute le mot, puis écris-le avec les étiquettes.', voice: true, aides: ['cases'],
      make: () => draw(6, () => { const q = readSpell(pick(SPELL[isCE1() ? 'CE1' : 'CP'])); return { id: q.word, say: `${q.word}.`, card: `<div class="big-emoji">${q.e}</div>`, ans: q.word, parts: q.parts, tiles: shuffle([...q.parts, ...shuffle(['a', 'i', 'o', 'u', 'l', 'r', 't', 'ou', 'on'].filter((x) => !q.parts.includes(x))).slice(0, 2)]), confuse: true }; }),
    },
    quantites: {
      title: 'Trouver le plus grand nombre', ask: 'Touche la case où il y en a le plus.', askNumber: 'Touche le plus grand nombre.', aides: ['cubes', 'couleurs'], chance: 'la moitié',
      make: () => draw(10, (i) => {
        const dots = i < 4;
        const max = dots ? 9 : isCE1() ? 999 : 59;
        const a = rand(dots ? 2 : 11, max);
        const b = dots ? a + (a > 5 ? -1 : 1) * rand(1, 2) : Math.random() < 0.5 && a % 10 && a % 10 !== Math.floor(a / 10) % 10 ? Math.floor(a / 100) * 100 + (a % 10) * 10 + (Math.floor(a / 10) % 10) : Math.max(10, a + pick([-10, -1, 1, 10]));
        const options = shuffle([a, b]);
        return { id: options.join('/'), dots, ask: dots ? '' : TESTS.quantites.askNumber, ans: Math.max(a, b), options, tag: dots ? 'collections de points' : 'nombres écrits' };
      }).filter((q) => q.options[0] !== q.options[1]),
    },
    calcul: {
      title: 'Calculer', ask: 'Calcule, puis touche le bon nombre.', aides: ['cubes'], chance: 'une sur quatre',
      make: () => draw(10, (i) => {
        const plus = i % 2 === 0;
        const a = plus ? rand(2, 9) : rand(6, 18);
        const b = plus ? rand(2, 9) : rand(2, 5);
        const ans = plus ? a + b : a - b;
        return { id: `${a}${plus}${b}`, a, b, card: `<div class="big-number">${a} ${plus ? '+' : '−'} ${b} = ?</div>`, ans, options: nearAnswers(ans, [ans + 1, ans - 1], 4), tag: plus ? 'additions' : 'soustractions' };
      }),
    },
    reperage: {
      title: 'Se repérer dans un tableau', ask: 'Regarde bien la grille, puis touche la bonne image.', aides: [], chance: 'une sur trois',
      make: () => draw(8, () => { const T = MATHS_ROOMS.position; const q = T.make(); return { id: `${q.where}${q.ans}${q.i}`, ask: T.instruction(q), card: T.card(q), ans: q.ans, options: q.options.length > 3 ? shuffle([q.ans, ...q.options.filter((o) => o !== q.ans).slice(0, 2)]) : q.options, tag: q.where }; }),
    },
    attention: {
      title: 'Chercher sans se laisser distraire', ask: 'Touche toutes les étoiles, puis touche le bouton. Prends ton temps.', aides: ['gros'],
      make: () => [0, 1].map((id) => ({ id, grid: shuffle([...Array(8).fill('⭐'), ...Array.from({ length: 22 }, () => pick(['🌙', '☁️', '🌸', '🐚']))]) })),
    },
  };
  const helpName = (k) => (Object.values(AIDES).find(([, l]) => l[k]) || [])[1][k][0];
  const helpText = (list) => list.map((k) => `« ${helpName(k)} »`).join(' + ');
  const allowed = (id) => !TESTS[id].voice || canSpeak();

  // --- L'épreuve ---
  // Rend [réussies, touches en trop] ; la question suivante arrive toujours pareil, juste ou faux
  function showQuestion(root, T, q, done) {
    root.innerHTML = `<p class="obs-ask">${esc(q.ask || T.ask)} <button class="round-btn say" type="button" aria-label="Écouter la consigne">${nauticalIcon('sound')}</button></p>
      ${q.say ? '<button class="seg-btn hear" type="button">🔊 Réécouter</button>' : ''}${q.card || ''}`;
    root.querySelector('.say').addEventListener('click', () => speak(q.ask || T.ask));
    if (q.say) {
      const hear = () => speak(q.say, { rate: 0.8 });
      root.querySelector('.hear').addEventListener('click', hear);
      hear();
    } else if (q.ask) speak(q.ask);
    if (q.a && Aides.on('cubes')) root.append(h(`<div class="aide-blocks">${[q.a, q.b].map((n) => `<div><b>${n}</b>${blocksHTML(n)}</div>`).join('')}</div>`));
    if (q.grid) {
      const el = h(`<div class="obs-grid">${q.grid.map((x) => `<button class="tile" type="button" data-x="${x}" aria-pressed="false">${x}</button>`).join('')}</div>`);
      el.addEventListener('click', (e) => { const b = e.target.closest('.tile'); if (!b) return; const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on); SFX.click(); });
      const end = h('<button class="btn go check" type="button">J’ai fini</button>');
      end.addEventListener('click', () => { const got = [...el.querySelectorAll('[aria-pressed="true"]')].map((b) => b.dataset.x); const ok = got.filter((x) => x === '⭐').length; done({ n: 8, ok, extra: got.length - ok }); });
      root.append(el, end);
      return;
    }
    if (q.tiles) {
      let used = [];
      const el = h(`<div class="spell"><div class="spell-word"></div><div class="tiles">${q.tiles.map((t, i) => `<button type="button" class="tile" data-i="${i}">${t}</button>`).join('')}</div>
        <div class="vault-btns"><button class="btn ghost undo" type="button">⌫ Effacer</button><button class="btn go check" type="button">J’ai fini</button></div></div>`);
      const word = () => used.map((i) => q.tiles[i]).join('');
      const paint = () => {
        const box = el.querySelector('.spell-word');
        if (Aides.on('cases')) box.innerHTML = Array.from({ length: Math.max(q.parts.length, used.length) }, (_, i) => `<span class="slot">${used[i] === undefined ? '' : q.tiles[used[i]]}</span>`).join('');
        else box.textContent = word() || '…';
        el.querySelectorAll('.tile').forEach((b) => { b.disabled = used.includes(Number(b.dataset.i)); });
      };
      el.querySelector('.tiles').addEventListener('click', (e) => { const b = e.target.closest('.tile'); if (b && !b.disabled) { used.push(Number(b.dataset.i)); SFX.click(); paint(); } });
      el.querySelector('.undo').addEventListener('click', () => { used = used.slice(0, -1); SFX.click(); paint(); });
      el.querySelector('.check').addEventListener('click', () => { if (used.length) done({ n: 1, ok: Number(word() === q.ans), got: word() }); });
      paint();
      root.append(el);
      return;
    }
    const face = (o) => (q.dots ? `<span class="obs-dots">${'<i></i>'.repeat(o)}</span>` : `<span class="word ${/\p{Extended_Pictographic}/u.test(o) && typeof o === 'string' ? 'pic' : ''}">${esc(o)}</span>${typeof o === 'number' && !q.a && Aides.on('cubes') ? (o > 99 ? hBlocksHTML(o) : blocksHTML(o)) : ''}`);
    const el = h(`<div class="obs-options">${q.options.map((o, i) => `<button class="obs-option" type="button" data-i="${i}">${face(o)}</button>`).join('')}</div>`);
    el.addEventListener('click', (e) => { const b = e.target.closest('[data-i]'); if (b) { const got = q.options[b.dataset.i]; done({ n: 1, ok: Number(got === q.ans), got }); } });
    root.append(el);
    Aides.color(el);
  }

  function run(ids, aides = []) {
    Aides.only(aides);
    const results = [];
    let k = 0;
    const leave = () => { stopSpeaking(); Aides.only(null); if (results.length) { S.observations = [...(S.observations || []), ...results].slice(-60); save(); } Carnet.render(); };
    app.innerHTML = `<section class="observer"><header><span class="obs-count" role="status"></span><button class="btn ghost stop" type="button">Arrêter</button></header><div class="obs-body"></div></section>`;
    app.querySelector('.stop').addEventListener('click', () => { SFX.click(); leave(); });
    const root = app.querySelector('.obs-body');
    const count = app.querySelector('.obs-count');
    const next = () => {
      if (k >= ids.length) { leave(); return; }
      const id = ids[k++];
      const T = TESTS[id];
      count.textContent = `Jeu ${k} sur ${ids.length}`;
      // la pause entre deux jeux dure autant que l'enfant veut
      root.innerHTML = `<div class="obs-start">${profSays(esc(T.ask), 'happy')}<button class="btn big go" type="button">Je suis prêt !</button></div>`;
      speak(T.ask);
      scrollTo(0, 0);
      root.querySelector('.go').addEventListener('click', () => {
        const list = T.make();
        const out = { date: Carnet.today(), test: id, n: 0, ok: 0, extra: 0, tags: {}, aides };
        let i = 0;
        const step = () => {
          if (i >= list.length) { results.push(out); next(); return; }
          const q = list[i++];
          count.textContent = `Jeu ${k} sur ${ids.length} · ${i} sur ${list.length}`;
          let answered = false;
          showQuestion(root, T, q, (r) => {
            if (answered) return; // un double toucher ne compte pas deux fois
            answered = true;
            out.n += r.n; out.ok += r.ok; out.extra += r.extra || 0;
            const tag = q.confuse ? (r.ok ? '' : `« ${q.ans} » pris pour « ${r.got} »`) : q.tag;
            if (tag) { const t = out.tags[tag] || (out.tags[tag] = [0, 0]); t[0]++; t[1] += r.ok; }
            SFX.pop();
            setTimeout(() => { if (root.isConnected) step(); }, 250);
          });
        };
        step();
      });
    };
    next();
  }

  // --- Le choix des épreuves, pour l'adulte ---
  function choose() {
    stopSpeaking();
    app.innerHTML = `<section class="carnet observer-choice"><header><button class="btn ghost back" type="button">← Carnet</button></header>
      <h1>Observer</h1>
      <div class="carnet-card"><p>De courts jeux, sans chronomètre ni étoiles. Le jeu ne dit pas à l’enfant si sa réponse est juste. Mieux vaut un moment calme, et deux ou trois jeux par jour plutôt que tout d’un coup.</p>
        <p><b>Ce n’est pas un test médical.</b> Il ne dit pas si un enfant a un trouble, ni s’il n’en a pas.</p></div>
      <div class="carnet-card">${Object.entries(TESTS).map(([id, T], i) => `<label class="aide"><input type="checkbox" value="${id}" ${allowed(id) ? i < 3 ? 'checked' : '' : 'disabled'}><span><b>${T.title}</b><small>${allowed(id) ? id === 'attention' ? '2 grilles' : `${{ dictee: 6, lettres: 8, reperage: 8 }[id] || 10} questions` : 'Demande la voix : le son est coupé'}</small></span></label>`).join('')}</div>
      <button class="btn big go" type="button">Commencer</button></section>`;
    scrollTo(0, 0);
    app.querySelector('.back').addEventListener('click', () => { SFX.click(); Carnet.render(); });
    app.querySelector('.go').addEventListener('click', () => { const ids = [...app.querySelectorAll('input:checked')].map((x) => x.value); if (ids.length) run(ids); });
  }

  // --- Le bilan, dans le carnet ---
  function reportHTML(data, mine) {
    const runs = (data.observations || []).filter((r) => TESTS[r.test]);
    if (!runs.length && !mine) return '';
    const rows = Object.entries(TESTS).map(([id, T]) => {
      const own = runs.filter((r) => r.test === id);
      const at = own.map((r) => !r.aides.length).lastIndexOf(true);
      if (at < 0) return '';
      const plain = own[at];
      const helped = own.slice(at + 1).pop();
      const seen = Object.entries(plain.tags).filter(([, [n, ok]]) => ok < n).sort((a, b) => (b[1][0] - b[1][1]) - (a[1][0] - a[1][1])).slice(0, 4);
      const details = [
        seen.length ? `Ce qui se mélange : ${seen.map(([t, [n, ok]]) => `${esc(t)} (${t[0] === '«' ? `${n} fois` : `${n - ok} sur ${n}`})`).join(', ')}.` : '',
        plain.extra ? `${plural(plain.extra, 'image')} en trop.` : '',
        T.chance && plain.ok < plain.n ? `En répondant au hasard, on en réussit environ ${T.chance}.` : '',
      ].filter(Boolean).join(' ');
      const gain = helped ? helped.ok / helped.n - plain.ok / plain.n : 0;
      return `<li class="obs-row"><b>${T.title}</b> : <b>${plain.ok} sur ${plain.n}</b> <small>(${plain.date.split('-').reverse().join('/')}, sans aide)</small>${details ? `<small class="line">${details}</small>` : ''}
        ${helped ? `<span class="line">Avec ${esc(helpText(helped.aides))} : <b>${helped.ok} sur ${helped.n}</b>. ${gain >= 0.3 ? 'L’écart est net : cette aide mérite d’être essayée quelques semaines.' : gain <= -0.3 ? 'Cette aide n’a pas aidé cette fois.' : 'L’écart est trop petit pour conclure.'}</span>` : ''}
        ${mine && T.aides.length && plain.ok / plain.n < 0.8 ? `<span class="no-print line"><button class="seg-btn retry" type="button" data-test="${id}">Refaire avec ${esc(helpText(T.aides))}</button>${gain >= 0.3 ? ` <button class="seg-btn keep-aid" type="button" data-test="${id}">Garder cette aide</button>` : ''}</span>` : ''}</li>`;
    }).join('');
    return `<div class="carnet-card observations"><h2>Observer</h2>
      ${rows ? `<ul>${rows}</ul><p class="carnet-note">Ces nombres décrivent un seul moment. La deuxième fois, l’enfant connaît déjà le jeu : un petit écart ne prouve rien.</p>` : '<p>Une difficulté qui revient ? De courts jeux aident à voir où elle se trouve, et quelle aide essayer.</p>'}
      <p>Ce n’est pas un test médical : il ne dit pas si un enfant a un trouble, ni s’il n’en a pas. Si une difficulté dure ou fait souffrir l’enfant, même avec un bon résultat ici, parlez-en à son enseignant et à son médecin, qui pourra orienter vers un orthophoniste ou un autre spécialiste.</p>
      ${mine ? '<button class="seg-btn observe no-print" type="button">Lancer des jeux d’observation</button>' : ''}</div>`;
  }
  function wire(root) {
    const start = root.querySelector('.observe');
    if (start) start.addEventListener('click', () => { SFX.click(); choose(); });
    root.querySelectorAll('.retry').forEach((b) => b.addEventListener('click', () => { SFX.click(); run([b.dataset.test], TESTS[b.dataset.test].aides); }));
    root.querySelectorAll('.keep-aid').forEach((b) => b.addEventListener('click', () => { Aides.set(Object.fromEntries(TESTS[b.dataset.test].aides.map((k) => [k, true]))); SFX.good(); b.textContent = 'Aide en marche ✅'; b.disabled = true; }));
  }
  return { TESTS, choose, run, reportHTML, wire };
})();
