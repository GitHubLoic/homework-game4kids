"""Enregistre les phrases des professeurs avec Qwen3-TTS (licence Apache 2.0), sur un Mac à puce Apple.

Usage : python outils/enregistrer-qwen.py <liste.json> <références> <sons actuels> <sortie> <professeur…>
  références : un fichier <professeur>.wav par professeur, où sa voix dit TEXTE_REF ; toutes ses phrases gardent cette voix.
  sons actuels : assets/voix, qui sert de repère de prononciation.

Une voix expressive avale ou ajoute parfois un son, surtout dans les mots très courts : chaque prise est relue en phonèmes
et comparée à l'ancien son. On garde la meilleure prise ; la liste des sons encore douteux est écrite dans <professeur>-a-verifier.json.
Rien n'est remplacé dans le jeu : un professeur ne doit jamais mélanger deux voix, on copie donc sa voix quand elle est complète.
Demande : mlx-audio, torch, transformers et ffmpeg.

SERVEUR=http://adresse:8000 fait créer les sons par un autre ordinateur, où tourne
« qwen-tts-demo Qwen/Qwen3-TTS-12Hz-1.7B-Base --ip 0.0.0.0 --port 8000 ». La relecture reste ici, et mlx-audio devient inutile.
"""
import io
import json
import os
import re
import subprocess
import sys
import time
import urllib.parse
import urllib.request
import uuid
from concurrent.futures import ThreadPoolExecutor

import numpy as np
import scipy.io.wavfile
import scipy.signal
import torch
from transformers import AutoModelForCTC, Wav2Vec2Processor

SERVEUR = os.environ.get('SERVEUR', '').rstrip('/')
if not SERVEUR:
    import mlx.core as mx
    from mlx_audio.tts.utils import load_model

MODELE = 'mlx-community/Qwen3-TTS-12Hz-1.7B-Base-8bit'
JUGE = 'Cnam-LMSSC/wav2vec2-french-phonemizer'
TEXTE_REF = "Bonjour ! Je suis ton professeur. Regarde bien l'image, écoute le mot, puis choisis la bonne île. Tu vas y arriver !"
LOT = int(os.environ.get('LOT', 16))
PRISES = 5  # au plus, par son
JUSTE = 0.12  # part de phonèmes différents acceptée

torch.set_num_threads(3)
proc = Wav2Vec2Processor.from_pretrained(JUGE)
juge = AutoModelForCTC.from_pretrained(JUGE).eval()


# La liste est écrite pour Supertonic, qui bute sur certains mots ; Qwen lit mieux l'orthographe normale
def normal(x):
    t = x['texte']
    for faux, vrai in (('dissept', 'dix-sept'), ('diz-huit', 'dix-huit'), ('dizneuf', 'dix-neuf'), ('sète cokiyage', 'sept coquillage'), ('cokiyage', 'coquillage')):
        t = t.replace(faux, vrai)
    for faux, vrai in (('cha', 'chat'), ('li', 'lit'), ('ra', 'rat'), ('arico', 'haricot'), ('è', 'est')):
        if re.search(rf'\b{vrai}\b', x['cle']):
            t = re.sub(rf'\b{faux}\b', vrai, t)
    return t


def lire(fichier):
    brut = subprocess.check_output(['ffmpeg', '-v', 'error', '-i', fichier, '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'])
    return np.frombuffer(brut, dtype='<f4').copy()


def phonemes(son):
    x = np.concatenate([np.zeros(3200), son, np.zeros(3200)]).astype('f4')
    with torch.no_grad():
        ids = juge(proc(x, sampling_rate=16000, return_tensors='pt').input_values).logits.argmax(-1)
    # nasales et « e » proches, confondus par l'oreille comme par le juge
    texte = proc.batch_decode(ids)[0].replace(' ', '').replace('|', '')
    return texte.replace('œ̃', 'ɛ̃').replace('ə', 'ø').replace('œ', 'ø').replace('o', 'ɔ').replace('e', 'ɛ')


def ecart(a, b):
    d = list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        avant, d[0] = d[0], i
        for j, y in enumerate(b, 1):
            avant, d[j] = d[j], min(d[j] + 1, d[j - 1] + 1, avant + (x != y))
    return d[-1] / max(1, len(a))


def couper(son):
    """Sans les silences du bord ; même volume pour tous les morceaux d'une phrase assemblée."""
    audible = np.flatnonzero(np.abs(son) > 0.01)
    if not audible.size:
        return None
    son = son[max(0, audible[0] - 700):audible[-1] + 1900]
    fort = son[np.abs(son) > 0.02]
    niveau = float(np.sqrt(np.mean(fort ** 2))) if fort.size else 1.0
    return son * min(0.13 / niveau, 0.95 / max(0.01, float(np.abs(son).max())))


def ecrire(son, hz, fichier, lent):
    filtre = ['-af', 'atempo=0.83'] if lent else []
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(hz), '-ac', '1', '-i', '-', *filtre,
                    '-ar', '24000', '-b:a', '40k', '-f', 'mp3', fichier + '.tmp'], input=son.astype('<f4').tobytes(), check=True)
    os.replace(fichier + '.tmp', fichier)


class Ici:
    """Crée les sons sur ce Mac, un lot entier à la fois."""
    def __init__(self):
        self.m = load_model(MODELE)

    def lot(self, textes, ref):
        sons, hz = {}, self.m.sample_rate
        for r in self.m.batch_generate(textes, ref_audio=ref, ref_text=TEXTE_REF, lang_code='french', max_tokens=40 + 3 * max(map(len, textes))):
            sons.setdefault(r.sequence_idx, []).append(np.asarray(r.audio).ravel())
            hz = r.sample_rate
        mx.clear_cache()
        return sons, hz


class Ailleurs:
    """Crée les sons sur le serveur de démonstration de Qwen, qui ne traite qu'une phrase à la fois."""
    def __init__(self):
        self.refs = {}

    def appel(self, chemin, donnees, entetes):
        return urllib.request.urlopen(urllib.request.Request(f'{SERVEUR}/gradio_api/{chemin}', donnees, entetes), timeout=180)

    def deposer(self, ref):
        if ref not in self.refs:
            b = uuid.uuid4().hex
            corps = f'--{b}\r\nContent-Disposition: form-data; name="files"; filename="voix.wav"\r\nContent-Type: audio/wav\r\n\r\n'.encode() + open(ref, 'rb').read() + f'\r\n--{b}--\r\n'.encode()
            self.refs[ref] = json.load(self.appel('upload', corps, {'Content-Type': f'multipart/form-data; boundary={b}'}))[0]
        return {'path': self.refs[ref], 'meta': {'_type': 'gradio.FileData'}}

    def un(self, texte, ref):
        donnees = json.dumps({'data': [self.deposer(ref), TEXTE_REF, False, texte, 'French']}).encode()
        numero = json.load(self.appel('call/run_voice_clone', donnees, {'Content-Type': 'application/json'}))['event_id']
        flux = self.appel(f'call/run_voice_clone/{numero}', None, {}).read().decode()
        if 'event: complete' not in flux:
            raise RuntimeError(flux[-300:])
        chemin = json.loads(flux.rsplit('data: ', 1)[1])[0]['path']
        hz, son = scipy.io.wavfile.read(io.BytesIO(self.appel('file=' + urllib.parse.quote(chemin), None, {}).read()))
        return hz, son.astype('f4') / (32768 if son.dtype == np.int16 else 1)

    def lot(self, textes, ref):
        self.deposer(ref)
        # une phrase d'avance : le serveur n'attend pas le réseau entre deux
        with ThreadPoolExecutor(2) as ex:
            faits = list(ex.map(lambda t: self.un(t, ref), textes))
        return {k: [son] for k, (_, son) in enumerate(faits)}, faits[0][0]


def relire(lot, sons, hz, prof, anciens, sortie, notes, debut, titre):
    """Juge un lot et garde la meilleure prise de chaque son."""
    for k, x in enumerate(lot):
        note, prises = notes.get(x['fichier'], [1, 0])
        son = couper(np.concatenate(sons[k])) if k in sons else None
        if son is not None:
            ancien = lire(os.path.join(anciens, prof, x['fichier']))
            e = ecart(phonemes(ancien), phonemes(scipy.signal.resample_poly(son, 2, 3)))
            long = len(son) / hz / max(0.2, len(ancien) / 16000)
            if not 0.45 < long < 2.4:
                e = max(e, 0.9)
            if e < note or not prises:
                ecrire(son, hz, os.path.join(sortie, prof, x['fichier']), x['cle'].endswith('~'))
                note = e
        notes[x['fichier']] = [round(note, 3), prises + 1]
    # écrit à côté puis renommé : un arrêt en pleine écriture ne perd pas les notes
    fichier = os.path.join(sortie, f'{prof}-notes.json')
    with open(fichier + '.tmp', 'w') as f:
        json.dump(notes, f)
    os.replace(fichier + '.tmp', fichier)
    print(titre, round(time.time() - debut, 1), 's', 'justes', sum(notes[x['fichier']][0] <= JUSTE for x in lot), '/', len(lot), flush=True)


def main():
    liste, refs, anciens, sortie, *profs = sys.argv[1:]
    # « ^ », le début d'un mot, est coupé dans le mot entier : outils/voix-maternelle.py
    liste = [x for x in json.load(open(liste, encoding='utf-8')) if not x['cle'].endswith('^')]
    fin = time.time() + float(os.environ.get('DUREE', 1e9))
    voix = Ailleurs() if SERVEUR else Ici()
    # le processeur relit un lot pendant que la carte graphique prépare le suivant ; un seul en attente, pour la mémoire
    with ThreadPoolExecutor(1) as relecteur:
        for prof in profs:
            os.makedirs(os.path.join(sortie, prof), exist_ok=True)
            notes_f = os.path.join(sortie, f'{prof}-notes.json')
            notes = json.load(open(notes_f)) if os.path.exists(notes_f) else {}  # fichier : [écart, prises]
            while True:
                # sans ancien son, pas de repère : à reprendre plus tard
                reste = [(notes.get(x['fichier'], [1, 0]), x) for x in liste if os.path.exists(os.path.join(anciens, prof, x['fichier']))]
                reste = [(n[1], x) for n, x in reste if (n[0] > JUSTE or not n[1]) and n[1] < PRISES]
                if not reste:
                    break
                # un passage : une prise de chaque son qui en a le moins, puis on recompte ce qui reste à refaire
                prise = min(n for n, _ in reste)
                # des textes de même longueur dans un lot : sinon les courts attendent les longs
                passage = sorted((x for n, x in reste if n == prise), key=lambda x: len(x['texte']))
                attente = None
                for i in range(0, len(passage), LOT):
                    if time.time() > fin:
                        if attente:
                            attente.result()
                        return
                    lot = passage[i:i + LOT]
                    debut = time.time()
                    sons, hz = voix.lot([normal(x) for x in lot], os.path.join(refs, f'{prof}.wav'))
                    if attente:
                        attente.result()  # fait aussi remonter une erreur de relecture
                    titre = f'{prof} prise {prise + 1} : {i + len(lot)} / {len(passage)}'
                    attente = relecteur.submit(relire, lot, sons, hz, prof, anciens, sortie, notes, debut, titre + f' (voix {time.time() - debut:.0f} s)')
                attente.result()
            douteux = [{**x, 'ecart': notes[x['fichier']][0]} for x in liste if notes.get(x['fichier'], [1])[0] > JUSTE and x['fichier'] in notes]
            json.dump(sorted(douteux, key=lambda x: -x['ecart']), open(os.path.join(sortie, f'{prof}-a-verifier.json'), 'w'), ensure_ascii=False, indent=1)


if __name__ == '__main__':
    main()
