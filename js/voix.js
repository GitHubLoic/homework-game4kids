// ================= Voix du jeu (naturelle, fabriquée dans l'appareil) =================
// Chargée en arrière-plan ; en attendant, ou si l'appareil est trop lent, game.js garde la voix du système.
const GameVoice = (() => {
  const RATE = 22050;
  const CRASH_KEY = 'ilesMagiques.voix'; // chargements jamais terminés (mémoire insuffisante ?)
  const cache = new Map(); // phrases déjà fabriquées : « réécouter » est immédiat
  let state = 'off'; // off, loading, ready, slow, failed
  let worker = null;
  let watchers = [];
  let lastId = 0;
  let queue = []; // phrases demandées, dans l'ordre ; la première est en cours
  let playing = [];

  const crashes = (n) => {
    try {
      if (n === undefined) return Number(localStorage.getItem(CRASH_KEY)) || 0;
      localStorage.setItem(CRASH_KEY, n);
    } catch (e) { /* stockage indisponible */ }
    return 0;
  };
  const setState = (s) => { state = s; watchers.forEach((fn) => fn(s)); };

  function load({ retry = false } = {}) {
    if (retry && state !== 'loading' && state !== 'ready') { crashes(0); state = 'off'; }
    if (state !== 'off') return;
    if (!window.Worker || !window.WebAssembly || !window.BigInt64Array || crashes() >= 2) { setState('failed'); return; }
    const before = crashes();
    crashes(before + 1);
    addEventListener('pagehide', () => { if (state === 'loading') crashes(before); }, { once: true });
    setState('loading');
    const stop = (s) => {
      crashes(0);
      if (worker) worker.terminate();
      worker = null;
      setState(s);
      const waiting = queue;
      queue = [];
      waiting.forEach((u) => fail(u, 'voix arrêtée'));
    };
    try { worker = new Worker('js/voix-worker.js'); } catch (e) { stop('failed'); return; }
    worker.onerror = () => stop('failed');
    worker.onmessage = ({ data }) => {
      if (data.type === 'ready') {
        // Il faut fabriquer la phrase plus vite qu'elle ne se dit, sinon la voix hache
        if (data.speed < 1.3) stop('slow'); else { crashes(0); setState('ready'); }
      } else if (data.type === 'failed') stop('failed');
      else receive(data);
    };
  }

  const fail = (u, error) => { if (u.onerror) u.onerror({ error }); };
  function receive({ type, id, pcm, message }) {
    const u = queue.find((x) => x.id === id);
    if (!u) return;
    if (type === 'audio') u.parts.push(pcm);
    if (type === 'end') {
      u.complete = true;
      cache.set(u.key, u.parts);
      if (cache.size > 40) cache.delete(cache.keys().next().value);
    }
    if (type === 'error') { u.complete = true; fail(u, message); }
    pump();
  }

  // Joue les morceaux prêts de la première phrase, l'un derrière l'autre
  function pump() {
    const u = queue[0];
    if (!u) return;
    const x = SFX.ctx();
    if (!x) { queue = []; fail(u, 'pas de sortie audio'); return; }
    while (u.next < u.parts.length) {
      const pcm = u.parts[u.next++];
      const buf = x.createBuffer(1, pcm.length, RATE);
      buf.copyToChannel(pcm, 0);
      const src = x.createBufferSource();
      src.buffer = buf;
      src.playbackRate.value = u.pitch;
      src.connect(x.destination);
      u.at = Math.max(u.at, x.currentTime + 0.03);
      src.start(u.at);
      u.at += pcm.length / RATE / u.pitch + 0.22; // petite respiration entre deux phrases
      u.left++;
      playing.push(src);
      src.onended = () => { playing = playing.filter((s) => s !== src); u.left--; finish(u); };
      if (!u.started) {
        u.started = true;
        // Son encore bloqué (iPhone avant le premier toucher) : la phrase partira au déblocage
        const go = () => { if (u.onstart) u.onstart(); };
        if (x.state === 'running') setTimeout(go); else x.addEventListener('statechange', go, { once: true });
      }
    }
    finish(u);
  }
  function finish(u) {
    if (queue[0] !== u || !u.complete || u.left > 0) return;
    queue.shift();
    if (u.onend) u.onend();
    pump();
  }

  function cancel() {
    queue = [];
    playing.forEach((s) => { s.onended = null; try { s.stop(); } catch (e) { /* déjà fini */ } });
    playing = [];
    if (worker) worker.postMessage({ type: 'cancel', upTo: lastId });
  }

  // Petites corrections de prononciation
  const forEar = (text) => text
    .replace(/(\d) plus (?=\d)/g, '$1 pluss ')
    .replace(/([68]|10) (?=(pluss|moins|fois) \d)/g, '$1, ')
    .replace(/(^|[^\p{L}])jouent(?!\p{L})/giu, '$1joue');

  function speak(text, { sid, pitch, speed }, rate, queued) {
    if (state !== 'ready') return null;
    if (!queued) cancel();
    const id = ++lastId;
    // La hauteur vient de la vitesse de lecture ; on allonge d'autant pour garder le même débit
    const length = pitch / (rate * speed);
    const said = forEar(text);
    const key = [sid, pitch, length, said].join('|');
    const parts = cache.get(key);
    const u = { id, key, pitch, parts: parts || [], complete: !!parts, next: 0, left: 0, at: 0, started: false, onstart: null, onend: null, onerror: null };
    queue.push(u);
    if (parts) pump(); else worker.postMessage({ type: 'say', id, text: said, sid, length });
    return u;
  }

  return { load, speak, cancel, state: () => state, watch: (fn) => { watchers = [fn]; } };
})();
