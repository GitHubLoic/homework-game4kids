// Fabrique la voix du jeu en arrière-plan : texte → phonèmes (espeak-ng) → son (modèle Piper).
// Tout se passe dans l'appareil : aucun texte n'est envoyé sur Internet.
const DIR = '../assets/voix/';
importScripts(`${DIR}ort.wasm.min.js`, `${DIR}piper_phonemize.js`);
ort.env.wasm.numThreads = 1;
ort.env.wasm.wasmPaths = new URL(DIR, self.location.href).href;

const RATE = 22050;
let session = null;
let files = null; // fichiers du module phonétique, gardés pour pouvoir le recréer
let phonemizer = null;
let printed = [];
let uses = 0;
let cancelled = 0; // les demandes jusqu'à ce numéro ne sont plus attendues

async function load(name) {
  const r = await fetch(DIR + name);
  if (!r.ok) throw new Error(`${name} : ${r.status}`);
  return r.arrayBuffer();
}

// Le module phonétique abîme sa mémoire après environ 160 phrases : on le recrée bien avant.
async function getPhonemizer() {
  if (!phonemizer || uses >= 60) {
    phonemizer = await createPiperPhonemize({
      print: (line) => printed.push(line),
      printErr: () => {},
      locateFile: (f) => DIR + f,
      wasmBinary: files.wasm,
      getPreloadedPackage: () => files.data,
    });
    uses = 0;
  }
  uses++;
  return phonemizer;
}

// Une liste de phonèmes par phrase (1 = début, 2 = fin)
async function sentencesOf(text) {
  const m = await getPhonemizer();
  printed = [];
  m.callMain(['-l', 'fr', '--input', JSON.stringify([{ text }]), '--espeak_data', '/espeak-ng-data']);
  const out = [];
  JSON.parse(printed.join('\n')).phoneme_ids.forEach((id) => {
    if (id === 1 || !out.length) out.push([]);
    out[out.length - 1].push(id);
  });
  return out.filter((s) => s.length > 4);
}

async function synth(ids, sid, length) {
  const out = await session.run({
    input: new ort.Tensor('int64', BigInt64Array.from(ids, BigInt), [1, ids.length]),
    input_lengths: new ort.Tensor('int64', BigInt64Array.of(BigInt(ids.length)), [1]),
    scales: new ort.Tensor('float32', Float32Array.of(0.5, length, 0.333), [3]),
    sid: new ort.Tensor('int64', BigInt64Array.of(BigInt(sid)), [1]),
  });
  const pcm = Float32Array.from(out[session.outputNames[0]].data);
  let peak = 0.01;
  for (const v of pcm) peak = Math.max(peak, Math.abs(v));
  return pcm.map((v) => v * 0.85 / peak);
}

async function start() {
  const [model, wasm, data] = await Promise.all(['voix.onnx', 'piper_phonemize.wasm', 'piper_phonemize.data'].map(load));
  files = { wasm, data };
  session = await ort.InferenceSession.create(model, { executionProviders: ['wasm'] });
  // Mesure la vitesse de l'appareil (le premier passage sert d'échauffement)
  const [ids] = await sentencesOf('Bravo, tu as trouvé la bonne île !');
  await synth(ids, 0, 1);
  const t = performance.now();
  const pcm = await synth(ids, 0, 1);
  postMessage({ type: 'ready', speed: pcm.length / RATE / ((performance.now() - t) / 1000) });
}

async function say({ id, text, sid, length }) {
  const alive = () => id > cancelled;
  if (!alive()) return;
  try {
    for (const ids of await sentencesOf(text)) {
      if (!alive()) return;
      const pcm = await synth(ids, sid, length);
      postMessage({ type: 'audio', id, pcm }, [pcm.buffer]);
      await new Promise((ok) => setTimeout(ok)); // laisse passer une éventuelle annulation
    }
    postMessage({ type: 'end', id });
  } catch (e) {
    phonemizer = null;
    postMessage({ type: 'error', id, message: String(e && e.message || e) });
  }
}

let line = start().catch((e) => { postMessage({ type: 'failed', message: String(e && e.message || e) }); });
onmessage = ({ data }) => {
  if (data.type === 'cancel') cancelled = data.upTo;
  else line = line.then(() => session && say(data));
};
