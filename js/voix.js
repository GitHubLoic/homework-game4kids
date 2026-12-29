// ================= Voix des professeurs (fabriquée par serve.py sur l'ordinateur) =================
// Le téléphone ne reçoit que le son. Sans cette voix, game.js garde celle de l'appareil.
const GameVoice = (() => {
  let state = 'off'; // off, loading, ready, absent
  let watcher = () => {};
  let queue = []; // phrases demandées, dans l'ordre ; la première est en cours
  let playing = [];
  const setState = (s) => { state = s; watcher(s); };

  async function load() {
    if (state === 'loading' || state === 'ready') return;
    setState('loading');
    for (let i = 0; i < 60; i++) {
      let etat = 'absente';
      try {
        const r = await fetch('voix/etat');
        if (r.ok) ({ etat } = await r.json());
      } catch (e) { /* jeu ouvert sans serve.py */ }
      if (etat === 'prete') { setState('ready'); return; }
      if (etat !== 'chargement') break;
      await new Promise((ok) => setTimeout(ok, 1000));
    }
    setState('absent');
  }

  // Le modèle lit mal les chiffres et bute sur dix-sept, dix-huit et dix-neuf
  const forEar = (text) => text
    .replace(/\d+/g, (n) => (Number(n) > 0 && Number(n) < 1000 ? numberWords(Number(n)) : n))
    .replace(/(^|[^\p{L}])un(?= (unité|dizaine|centaine|étoile)s?(?!\p{L}))/gu, '$1une')
    .replace(/(six|huit|dix) (?=(plus|moins|fois) )/g, '$1, ')
    .replace(/dix-sept/g, 'dissept').replace(/dix-huit/g, 'diz-huit').replace(/dix-neuf/g, 'dizneuf');

  // Des morceaux courts pour commencer vite, sans isoler les « Oups ! »
  function pieces(text) {
    const out = [];
    (text.match(/[^.!?…]+[.!?…]*\s*/g) || [text]).forEach((s) => {
      if (out.length && out[out.length - 1].length < 28) out[out.length - 1] += s; else out.push(s);
    });
    if (out.length > 1 && out[out.length - 1].trim().length < 12) out[out.length - 2] += out.pop();
    return out.map((s) => s.trim()).filter(Boolean);
  }

  async function run(u) {
    const x = SFX.ctx();
    let at = 0;
    const parts = u.parts.map((texte) => `voix/dire?${new URLSearchParams({ prof: u.prof, vitesse: u.rate.toFixed(2), texte })}`);
    const get = async (url) => {
      const r = await fetch(url, { signal: u.abort.signal });
      if (!r.ok) throw new Error(`voix : ${r.status}`);
      const data = await r.arrayBuffer();
      return new Promise((ok, ko) => { x.decodeAudioData(data, ok, ko); });
    };
    let done = 0;
    try {
      const ends = [];
      for (const url of parts) {
        const buffer = await get(url);
        if (u.cancelled) return;
        const src = x.createBufferSource();
        src.buffer = buffer;
        src.connect(x.destination);
        at = Math.max(at, x.currentTime + 0.03);
        src.start(at);
        at += buffer.duration;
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
      // Ordinateur éteint ou voix en panne : la voix de l'appareil prend le relais pour ce qui reste
      setState('absent');
      if (u.onerror) u.onerror({ error: e.message });
      u.fallback(u.parts.slice(done).join(' '));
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

  function speak(text, { prof, rate, queued, fallback }) {
    if (!queued) cancel();
    const u = { parts: pieces(forEar(text)), prof, rate, fallback, abort: new AbortController(), cancelled: false, onstart: null, onend: null, onerror: null };
    queue.push(u);
    // laisse à l'appelant le temps de brancher onstart
    if (queue.length === 1) Promise.resolve().then(() => { if (!u.cancelled) run(u); });
    return u;
  }

  return { load, speak, cancel, forEar, pieces, busy: () => queue.length > 0, state: () => state, watch: (fn) => { watcher = fn; } };
})();
