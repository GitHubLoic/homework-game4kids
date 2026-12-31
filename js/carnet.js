'use strict';

// ================= Le carnet : les résultats d'un enfant, pour le parent ou l'enseignant =================
// Tout reste sur l'appareil, dans la sauvegarde du prénom et du niveau : retirer un prénom efface aussi son carnet.
const PERIOD = 20; // on juge sur les dernières questions : un enfant progresse, ses anciennes erreurs ne comptent plus
const ENOUGH = 8; // en dessous, avec 3 réponses proposées, le hasard pèse trop pour conclure

// Domaine des programmes de cycle 1 et de cycle 2 -> activités
const DOMAINS = {
  'Lecture et compréhension': ['ecouteMot', 'phraseTrou', 'mot', 'phrase', 'texte', 'syllabe', 'sonMot', 'jumelles', 'petiteLettre', 'petitePaire'],
  'Écriture et orthographe': ['dictee', 'bonneLettre', 'accord', 'alphabet'],
  'Grammaire, conjugaison et vocabulaire': ['ordreMots', 'indices', 'trouveNature', 'natureMot', 'conjugue', 'infinitif', 'typePhrase', 'vocabulaire'],
  'Nombres': ['dizaines', 'blocs', 'coffre', 'ordre', 'centaines', 'lettres', 'coffre100', 'comparer', 'droite', 'rang', 'decompose', 'fraction', 'petitCompte', 'petiteCollection'],
  'Calcul et problèmes': ['calcul', 'fois', 'trou', 'doubles', 'posee', 'probleme'],
  'Grandeurs et mesures': ['heure', 'duree', 'monnaie', 'bourse', 'mesure'],
  'Espace, géométrie et données': ['forme', 'position', 'trajet', 'tableau'],
};
const LEVELS_OF_SKILL = {
  acquis: ['Acquis', 'au moins 8 réussites du premier coup sur 10'],
  construit: ['Se construit', 'entre 5 et 8 réussites du premier coup sur 10'],
  travail: ['À travailler', 'moins de 5 réussites du premier coup sur 10'],
  peu: ['Pas assez de questions', `moins de ${ENOUGH} questions : on ne conclut pas`],
};

const Carnet = (() => {
  const nameOf = (type) => (Object.values(ACTIVITIES).concat(Object.values(ACTIVITIES_MATERNELLE)).find((l) => l[type]) || {})[type];
  const add = (map, key, by = 1) => {
    if (!key) return;
    map[key] = (map[key] || 0) + by;
    // la sauvegarde du navigateur est petite : on oublie les erreurs les plus rares
    const keys = Object.keys(map);
    if (keys.length > 12) delete map[keys.filter((k) => k !== key).sort((a, b) => map[a] - map[b])[0]];
  };

  // Ce que travaille la question, pour dire « la table de 5 » plutôt que « les tables »
  const THEMES = {
    fois: (q) => `table de ${q.b}`,
    calcul: (q) => (q.op === '+' ? 'additions' : 'soustractions'),
    posee: (q) => (q.op === '+' ? 'additions posées' : 'soustractions posées'),
    probleme: (q) => ({ '+': 'problèmes d’addition', '−': 'problèmes de soustraction', '×': 'problèmes de multiplication', '÷': 'problèmes de partage', 2: 'problèmes à deux étapes' }[q.p.op]),
    conjugue: (q) => `${q.verb} au ${TENSES[q.tense][0].toLowerCase()}`,
    heure: (q) => ({ 0: 'heures pile', 15: 'et quart', 30: 'et demie', 45: 'moins le quart' }[q.ans % 60]),
    doubles: (q) => ({ double: 'doubles', moitié: 'moitiés', pair: 'pair ou impair' }[q.mode]),
    trou: (q) => ({ trou: 'additions à trou', dizaine: 'aller à la dizaine', neuf: 'ajouter ou enlever 9, 19, 29', fois10: 'multiplier par 10' }[q.mode]),
    bourse: (q) => ({ compter: 'compter l’argent', rendre: 'rendre la monnaie', comparer: 'comparer deux sommes', virgule: 'écrire un prix' }[q.mode]),
    forme: (q) => ({ figure: 'nommer une figure', côtés: 'côtés et sommets', solide: 'nommer un solide', angle: 'angles' }[q.mode]),
    position: (q) => q.where,
    sonMot: (q) => `son « ${q.ans} »`,
    jumelles: (q) => twinName(q.pair).replace(' / ', ' et '),
    bonneLettre: (q) => [...q.options].sort().join(' ou '),
    typePhrase: (q) => q.g.ask, accord: (q) => q.g.ask, vocabulaire: (q) => q.g.ask,
  };
  // Ce que l'erreur montre. Rien quand elle n'apprend rien de sûr.
  function mistake(type, q, w) {
    if (w === undefined || w === null) return '';
    if (type === 'trouveNature') return w.g && NATURES[w.g.words[w.i].k] ? `${NATURES[w.g.kind].label} confondu avec ${NATURES[w.g.words[w.i].k].label}` : '';
    if (type === 'natureMot') return w.g ? `${NATURES[w.g.words[w.g.target].k].label} confondu avec ${NATURES[w.k].label}` : '';
    if (type === 'posee') return `colonne des ${COLUMN_NAMES[w.i]}`;
    if (type === 'monnaie') return w.got > q.n ? 'trop d’argent donné' : 'pas assez d’argent donné';
    if (type === 'heure') return Math.floor(w / 60) === Math.floor(q.ans / 60) ? 'grande aiguille (minutes)' : 'petite aiguille (heures)';
    if (type === 'dictee') return `« ${q.word} » écrit « ${w} »`;
    const right = q.ans ?? q.answer ?? q.n ?? q.word;
    if (type === 'jumelles') return `${q.letter || q.ans} confondu avec ${w}`;
    if (typeof w === 'number' && typeof right === 'number') {
      const [a, b] = [w, right].map((x) => String(x));
      if (type === 'probleme' && [q.a + q.b, q.a - q.b, q.a * q.b].includes(w)) return 'opération mal choisie';
      if (a !== b && b.length > 1 && [...a].sort().join() === [...b].sort().join()) return 'chiffres inversés';
      if (type === 'fois' && !q.hole && Math.abs(w - right) === q.b) return 'un paquet de trop ou de moins';
      return { 1: 'erreur de 1', 10: 'erreur de 10', 100: 'erreur de 100' }[Math.abs(w - right)] || '';
    }
    return typeof w === 'string' && typeof right === 'string' && Math.max(w.length, right.length) < 16 ? `« ${right} » confondu avec « ${w} »` : '';
  }

  const today = () => { const d = new Date(); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((x) => String(x).padStart(2, '0')).join('-'); };
  function wrong(step, q, w) {
    const label = mistake(step.type, q, w);
    if (label) (step.errors = step.errors || new Set()).add(label);
  }
  function record(step, q) {
    const ok = step.mistakes === 0;
    const all = S.suivi || (S.suivi = { days: [], types: {} });
    const t = all.types[step.type] || (all.types[step.type] = { n: 0, ok: 0, last: '', themes: {}, errors: {} });
    t.n++;
    if (ok) t.ok++;
    // 1 et 0 : réussi du premier coup ou non ; + et - : pareil, avec une aide en marche
    t.last = (t.last + (Aides.any() ? '-+' : '01')[Number(ok)]).slice(-PERIOD);
    const theme = THEMES[step.type] && THEMES[step.type](q);
    if (theme) { const x = t.themes[theme] || (t.themes[theme] = [0, 0]); x[0]++; if (ok) x[1]++; }
    (step.errors || []).forEach((e) => add(t.errors, e));
    if (all.days[all.days.length - 1] !== today()) all.days = [...all.days, today()].slice(-120);
    save();
  }

  // --- Lecture des résultats ---
  const good = (last) => [...last].filter((c) => c === '1' || c === '+').length;
  function skill(t) {
    const n = t.last.length;
    const ok = good(t.last);
    const status = n < ENOUGH ? 'peu' : ok / n >= 0.8 ? 'acquis' : ok / n >= 0.5 ? 'construit' : 'travail';
    const helped = [...t.last].filter((c) => c === '+' || c === '-').length > n / 2;
    // deux moitiés assez longues pour être comparées
    const half = Math.floor(n / 2);
    const gap = n >= 16 ? good(t.last.slice(half)) / (n - half) - good(t.last.slice(0, half)) / half : 0;
    const weak = Object.entries(t.themes).filter(([, [m, k]]) => m >= 4 && k / m < 0.6).sort((a, b) => a[1][1] / a[1][0] - b[1][1] / b[1][0]).slice(0, 3);
    const errors = Object.entries(t.errors).filter(([, m]) => m >= 2).sort((a, b) => b[1] - a[1]).slice(0, 3);
    return { n, ok, total: t.n, status, helped, better: gap >= 0.3, weak, errors };
  }
  function read(level, who) { return level === stage && who === player.id ? S : readSave(level, who) || {}; }
  function results(data) {
    return Object.entries((data.suivi || { types: {} }).types).filter(([type]) => nameOf(type)).map(([type, t]) => ({ type, name: nameOf(type)[0], ...skill(t) }));
  }
  // Trois activités : les plus fragiles d'abord, puis une réussie pour garder confiance
  function week(list) {
    const by = (status) => list.filter((x) => x.status === status).sort((a, b) => a.ok / a.n - b.ok / b.n);
    const work = [...by('travail'), ...by('construit')].slice(0, 2);
    return work.length ? [...work, ...by('acquis').slice(-1)] : [];
  }
  const listText = (names) => (names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} et ${names[names.length - 1]}`);
  function summary(name, data) {
    const list = results(data);
    const total = sum(list.map((x) => x.total));
    if (!total) return ['Aucun exercice terminé pour l’instant.'];
    const days = data.suivi.days.length;
    const out = [`${name || 'L’enfant'} a terminé ${plural(total, 'exercice')} sur ${plural(days, 'jour')}.`];
    const names = (status) => list.filter((x) => x.status === status).sort((a, b) => b.total - a.total).slice(0, 5).map((x) => `«\u00a0${x.name}\u00a0»`);
    const say = (status, text) => { const l = names(status); if (l.length) out.push(`${text} : ${listText(l)}.`); };
    say('acquis', 'Ce qui est solide');
    say('construit', 'Ce qui se construit');
    say('travail', 'Ce qui reste à travailler');
    const better = list.filter((x) => x.better).map((x) => `«\u00a0${x.name}\u00a0»`);
    if (better.length) out.push(`En progrès ces derniers temps : ${listText(better)}.`);
    if (list.every((x) => x.status === 'peu')) out.push(`Il faut au moins ${ENOUGH} exercices d’une même activité pour en dire plus.`);
    return out;
  }

  // La semaine proposée passe à « à chaque voyage » ; la précédente retrouve le réglage conseillé
  function plan(types) {
    const base = presetFor(S.level).freq;
    (S.semaine || []).forEach((t) => { if (S.ped.freq[t] === 3) S.ped.freq[t] = base[t]; });
    types.forEach((t) => { S.ped.freq[t] = 3; });
    S.semaine = types;
    save();
  }

  // --- La page ---
  const ofName = (name) => (name ? ` ${/^[aeiouyhàâéèêëîïôû]/i.test(name) ? 'd’' : 'de '}${esc(name)}` : '');
  const dateText = (d) => d.split('-').reverse().join('/');
  function row(x) {
    const details = [
      x.weak.length ? `À revoir : ${x.weak.map(([k, [n, ok]]) => `${esc(k)} (${ok} sur ${n})`).join(', ')}.` : '',
      x.errors.length ? `Erreurs qui reviennent : ${x.errors.map(([k, n]) => `${esc(k)} (${n} fois)`).join(', ')}.` : '',
      x.helped ? 'Résultats obtenus surtout avec une aide en marche.' : '',
      x.better ? 'En progrès.' : '',
    ].filter(Boolean).join(' ');
    return `<li class="skill ${x.status}"><div><b>${esc(x.name)}</b>${details ? `<small>${details}</small>` : ''}</div>
      <span class="skill-score">${x.status === 'peu' ? `${plural(x.n, 'question')}` : `${x.ok} sur ${x.n}`}</span><span class="skill-state">${LEVELS_OF_SKILL[x.status][0]}</span></li>`;
  }
  function render(level = stage, who = player.id) {
    stopSpeaking();
    RUN = null;
    const child = PLAYERS.list.find((p) => p.id === who) || player;
    const data = read(level, child.id);
    const list = results(data);
    const mine = level === stage && child === player;
    const next = week(list);
    const words = Object.entries(data.wordStats || {}).filter(([, s]) => s.ko > s.ok).sort((a, b) => b[1].ko - a[1].ko).slice(0, 12).map(([w]) => w);
    const chip = (key, id, label, on) => `<button class="seg-btn ${on ? 'sel' : ''}" type="button" data-${key}="${esc(id)}" aria-pressed="${on}">${esc(label)}</button>`;
    setTheme(null);
    document.getElementById('decor').innerHTML = '';
    app.innerHTML = `<section class="carnet">
      <header class="no-print"><button class="btn ghost back" type="button">← Accueil</button><button class="btn print" type="button" ${list.length ? '' : 'disabled'}>Imprimer ou PDF</button></header>
      <h1>Le carnet${ofName(child.name)} <small>${STAGES[level][0]}</small></h1>
      <div class="carnet-pick no-print">
        ${PLAYERS.list.length > 1 ? `<div>${PLAYERS.list.map((p) => chip('who', p.id, p.name || 'Sans prénom', p === child)).join('')}</div>` : ''}
        <div>${Object.entries(STAGES).map(([id, [name]]) => chip('level', id, name, id === level)).join('')}</div>
      </div>
      <div class="carnet-card resume"><h2>En résumé</h2>${summary(child.name, data).map((t) => `<p>${esc(t)}</p>`).join('')}
        ${data.suivi && data.suivi.days.length ? `<p class="carnet-note">${data.suivi.days.length > 1 ? `Du ${dateText(data.suivi.days[0])} au` : 'Le'} ${dateText(data.suivi.days[data.suivi.days.length - 1])}.</p>` : ''}</div>
      ${next.length ? `<div class="carnet-card semaine"><h2>Pour la semaine</h2><ul>${next.map((x) => `<li><b>${esc(x.name)}</b> : ${x.status === 'acquis' ? 'c’est réussi, à garder pour le plaisir.' : nameOf(x.type)[1]}</li>`).join('')}</ul>
        <p>Un petit voyage par jour vaut mieux qu’un long le week-end.</p>
        ${mine ? '<button class="seg-btn plan no-print" type="button">Mettre ces activités à chaque voyage</button><small class="plan-done" role="status"></small>' : ''}</div>` : ''}
      ${Object.entries(DOMAINS).map(([domain, types]) => { const some = types.map((t) => list.find((x) => x.type === t)).filter(Boolean); return some.length ? `<div class="carnet-card"><h2>${domain}</h2><ul class="skills">${some.map(row).join('')}</ul></div>` : ''; }).join('')}
      ${words.length ? `<div class="carnet-card"><h2>Mots du jour à revoir</h2><p class="hard-words">${words.map(esc).join(' · ')}</p></div>` : ''}
      ${Observer.reportHTML(data, mine && !isMaternelle())}
      <div class="carnet-card legend"><h2>Comment lire ce carnet</h2><p>On compte les exercices réussis <b>du premier coup</b>, parmi les ${PERIOD} derniers de chaque activité.</p>
        <ul>${Object.values(LEVELS_OF_SKILL).map(([name, text]) => `<li><b>${name}</b> : ${text}.</li>`).join('')}</ul>
        <p>Ce carnet décrit ce qui s’est passé dans le jeu. Il ne remplace pas l’avis de l’enseignant. Rien ne quitte cet appareil.</p></div>
      ${list.length || data.observations ? '<button class="seg-btn erase no-print" type="button">Effacer ces résultats</button>' : ''}
    </section>`;
    scrollTo(0, 0);
    Observer.wire(app);
    app.querySelector('.back').addEventListener('click', () => { SFX.click(); renderHome(); });
    app.querySelector('.print').addEventListener('click', () => print());
    app.querySelectorAll('[data-who]').forEach((b) => b.addEventListener('click', () => { SFX.click(); render(level, b.dataset.who); }));
    app.querySelectorAll('[data-level]').forEach((b) => b.addEventListener('click', () => { SFX.click(); render(b.dataset.level, child.id); }));
    const planBtn = app.querySelector('.plan');
    if (planBtn) planBtn.addEventListener('click', () => { plan(next.map((x) => x.type)); SFX.good(); app.querySelector('.plan-done').textContent = 'C’est réglé ✅'; });
    const eraseBtn = app.querySelector('.erase');
    if (eraseBtn) eraseBtn.addEventListener('click', () => askErase(level, child));
  }
  function askErase(level, child) {
    const ov = h(`<div class="overlay" role="dialog" aria-modal="true" aria-label="Effacer les résultats"><div class="confirm-card">
      <h3>Effacer ce carnet ?<br><small>Les résultats${ofName(child.name)} en ${STAGES[level][0]} seront effacés de cet appareil. Les étoiles et les réglages restent.</small></h3>
      <div class="row"><button class="btn go cancel" type="button">Garder</button><button class="btn ghost leave" type="button">Oui, effacer</button></div></div></div>`);
    ov.querySelector('.cancel').addEventListener('click', () => ov.remove());
    ov.querySelector('.leave').addEventListener('click', () => {
      const data = read(level, child.id);
      ['suivi', 'semaine', 'observations'].forEach((k) => { delete data[k]; });
      data.wordStats = {};
      if (data === S) save();
      else try { localStorage.setItem(storeKey(level, child.id), JSON.stringify(data)); } catch (e) { /* ignoré */ }
      ov.remove();
      render(level, child.id);
    });
    document.body.append(ov);
  }

  return { wrong, record, render, results, today };
})();
