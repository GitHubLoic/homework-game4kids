// ================= Voix des professeurs =================
// Les phrases sont enregistrées d'avance dans assets/voix (voir outils/). Celles qui contiennent un nombre
// ou un mot au choix sont assemblées à partir de plusieurs enregistrements.
// Si le jeu est lancé par serve.py avec la voix installée, l'ordinateur fabrique ce qui manque (le prénom, par exemple).
// Sinon, game.js prend la voix de l'appareil pour les phrases non enregistrées.
const GameVoice = (() => {
  const DIR = 'assets/voix';
  let state = 'off'; // off, loading, ready, absent
  let known = new Set(); // phrases et morceaux enregistrés
  let server = false; // serve.py peut fabriquer d'autres phrases
  let watcher = () => {};
  let queue = []; // phrases demandées, dans l'ordre ; la première est en cours
  let playing = [];
  const setState = (s) => { state = s; watcher(s); };

  async function load() {
    if (state === 'loading' || state === 'ready') return;
    setState('loading');
    try {
      const r = await fetch(`${DIR}/phrases.json`);
      if (r.ok) known = new Set(await r.json());
    } catch (e) { /* jeu ouvert sans serveur */ }
    if (known.size) setState('ready');
    await findServer();
    setState(known.size || server ? 'ready' : 'absent');
  }
  async function findServer() {
    // inutile de chercher serve.py quand le jeu est en ligne
    if (location.protocol !== 'http:') return;
    for (let i = 0; i < 60; i++) {
      let etat = 'absente';
      try {
        const r = await fetch('voix/etat');
        if (r.ok) ({ etat } = await r.json());
      } catch (e) { /* pas de serve.py */ }
      if (etat === 'prete') server = true;
      if (etat !== 'chargement') return;
      await new Promise((ok) => setTimeout(ok, 1000));
    }
  }

  // Les nombres en lettres
  const inWords = (text) => text
    .replace(/\d+/g, (n) => (Number(n) < 1000 ? numberWords(Number(n)) : n))
    .replace(/(^|[^\p{L}])un(?= (unité|dizaine|centaine|étoile|barre|plaque|heure|barque)s?(?!\p{L}))/gu, '$1une');
  // Le modèle bute sur dix-sept, dix-huit et dix-neuf, et prononce parfois la lettre muette d'un mot suivi d'une pause (« chatte »)
  const SILENT = { chat: 'cha', lit: 'li', rat: 'ra', haricot: 'arico' };
  const forEar = (text) => inWords(text)
    .replace(/(^|[^\p{L}])(chat|lit|rat|haricot)(?=\s*([.,:!?]|$))/giu, (m, before, w) => before + SILENT[w.toLowerCase()])
    // lu « co-ki-lage » sinon ; le « t » de sept disparaît devant une consonne
    .replace(/coquillage/gi, 'cokiyage').replace(/(^|[^\p{L}])sept(?= cokiyage)/giu, '$1sète')
    .replace(/^est(?=\W*$)/i, 'è')
    .replace(/(six|huit|dix) (?=(plus|moins|fois) )/g, '$1, ')
    .replace(/dix-sept/g, 'dissept').replace(/dix-huit/g, 'diz-huit').replace(/dix-neuf/g, 'dizneuf');

  const sentences = (text) => (text.match(/[^.!?…]+[.!?…]*\s*/g) || [text]).map((s) => s.trim()).filter((s) => /[\p{L}\p{N}]/u.test(s));
  // Les mots d'une phrase, et s'il y a une virgule (ou deux points) après chacun
  const tokens = (s) => (inWords(s).toLowerCase().replace(/’/g, "'").match(/[\p{L}\p{N}][\p{L}\p{N}'-]*|[,:]/gu) || [])
    .reduce((out, t) => { if (/^[,:]$/.test(t)) { if (out.length) out[out.length - 1].stop = true; } else out.push({ t, stop: false }); return out; }, []);
  // « . » fin de phrase, « ? » question, « , » milieu de phrase, « ~ » lentement
  const key = (s, end) => tokens(s).map((x) => x.t).join(' ') + end;
  const endOf = (s) => (s.includes('?') ? '?' : '.');
  const file = (k) => {
    let n = 0x811c9dc5;
    for (const b of new TextEncoder().encode(k)) n = Math.imul(n ^ b, 0x01000193) >>> 0;
    return `${n.toString(16).padStart(8, '0')}.mp3`;
  };

  // Le moins de morceaux possible pour dire toute la phrase ; null si un mot n'est pas enregistré
  function assemble(sentence, slow) {
    const w = tokens(sentence);
    const end = endOf(sentence);
    const best = Array(w.length + 1).fill(null);
    best[w.length] = [];
    for (let i = w.length - 1; i >= 0; i--) {
      for (let j = w.length; j > i; j--) {
        if (!best[j] || (best[i] && best[i].length <= best[j].length + 1)) continue;
        const text = w.slice(i, j).map((x) => x.t).join(' ');
        const last = j === w.length;
        const k = [slow && '~', last ? end : ',', last ? '.' : '', ',', '.'].filter(Boolean).map((e) => text + e).find((x) => known.has(x));
        if (k) best[i] = [{ k, gap: last ? 0.3 : w[j - 1].stop ? 0.17 : 0.05 }, ...best[j]];
      }
    }
    return best[0];
  }

  // La liste des sons à jouer ; null si le jeu ne sait pas tout dire
  function plan(text, { name = '', slow = false } = {}) {
    const out = [];
    const nameRe = name && new RegExp(`(^|[^\\p{L}])${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?!\\p{L})`, 'giu');
    for (const s of sentences(text)) {
      const plain = nameRe ? s.replace(nameRe, '$1') : s;
      if (!tokens(plain).length) continue;
      // un héros d'exercice peut s'appeler comme l'enfant : la phrase enregistrée passe avant celle sans prénom
      const whole = assemble(s, slow);
      const clips = whole || (server && plain !== s ? null : assemble(plain, slow));
      if (clips) out.push(...clips.map((c) => ({ ...c, s: whole ? s : plain })));
      else if (server) out.push({ said: forEar(s), gap: 0.3, s });
      else return null;
    }
    return out;
  }

  // Un son décodé, sans les silences du début et de la fin (sinon les morceaux s'enchaînent mal)
  function trim(buffer) {
    const d = buffer.getChannelData(0);
    let a = 0;
    let b = d.length - 1;
    while (a < b && Math.abs(d[a]) < 0.012) a++;
    while (b > a && Math.abs(d[b]) < 0.012) b--;
    const from = Math.max(0, a / buffer.sampleRate - 0.02);
    return { buffer, from, length: Math.min(buffer.duration, b / buffer.sampleRate + 0.05) - from };
  }
  async function sound(x, u, item) {
    const url = item.k ? `${DIR}/${u.prof}/${file(item.k)}`
      : `voix/dire?${new URLSearchParams({ prof: u.prof, vitesse: u.rate.toFixed(2), texte: item.said })}`;
    const r = await fetch(url, { signal: u.abort.signal });
    if (!r.ok) throw new Error(`voix : ${r.status}`);
    const data = await r.arrayBuffer();
    return trim(await new Promise((ok, ko) => { x.decodeAudioData(data, ok, ko); }));
  }

  async function run(u) {
    let done = 0;
    try {
      const x = SFX.ctx();
      if (!x) throw new Error('pas de son');
      let at = 0;
      const ends = [];
      const sounds = u.items.map((item) => sound(x, u, item));
      sounds.forEach((p) => p.catch(() => {})); // l'erreur est traitée ci-dessous, à son tour
      for (const item of u.items) {
        const { buffer, from, length } = await sounds[done];
        if (u.cancelled) return;
        const src = x.createBufferSource();
        src.buffer = buffer;
        src.playbackRate.value = u.pace;
        src.connect(x.destination);
        at = Math.max(at, x.currentTime + 0.03);
        src.start(at, from, length);
        at += length / u.pace + item.gap * (u.pace < 1 ? 2.2 : 1);
        playing.push(src);
        ends.push(new Promise((ok) => { src.onended = ok; }));
        if (!done++ && u.onstart) {
          // Son encore bloqué (iPhone avant le premier toucher) : la phrase partira au déblocage
          if (x.state === 'running') u.onstart(); else x.addEventListener('statechange', () => u.onstart(), { once: true });
        }
      }
      await Promise.all(ends);
      if (u.cancelled) return;
      if (u.onend) u.onend();
    } catch (e) {
      if (u.cancelled) return;
      // Réseau coupé ou ordinateur éteint : la voix de l'appareil dit ce qui reste
      if (u.items[done] && u.items[done].said) server = false;
      if (u.onerror) u.onerror({ error: e.message });
      await Promise.all(playing.map((s) => new Promise((ok) => { s.onended = ok; setTimeout(ok, 4000); })).slice(-1));
      if (u.cancelled) return;
      u.fallback(u.items.slice(done).map((i) => i.s).filter((s, i, all) => s !== all[i - 1]).join(' '));
    }
    queue.shift();
    playing = [];
    if (queue.length) run(queue[0]);
  }

  function cancel() {
    queue.forEach((u) => { u.cancelled = true; u.abort.abort(); });
    queue = [];
    playing.forEach((s) => { try { s.stop(); } catch (e) { /* déjà fini */ } });
    playing = [];
  }

  // Renvoie null si le jeu ne sait pas dire cette phrase
  function speak(text, { prof, rate, queued, fallback, name, slow, pace = 1 }) {
    const items = plan(text, { name, slow });
    if (!items || !items.length) return null;
    if (!queued) cancel();
    const u = { items, prof, rate, pace, fallback, abort: new AbortController(), cancelled: false, onstart: null, onend: null, onerror: null };
    queue.push(u);
    // laisse à l'appelant le temps de brancher onstart
    if (queue.length === 1) Promise.resolve().then(() => { if (!u.cancelled) run(u); });
    return u;
  }

  return {
    load, speak, cancel, plan, key, file, endOf, sentences, forEar,
    busy: () => queue.length > 0, state: () => state, saysNames: () => server, watch: (fn) => { watcher = fn; },
  };
})();
