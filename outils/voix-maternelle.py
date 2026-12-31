"""Enregistre les sons de la maternelle avec plusieurs prises, et garde la mieux prononcée.

Un enfant qui apprend à écouter ne peut pas deviner un mot mal dit : la synthèse lit « coquillage » co-ki-lage et « quille » kil.
Chaque prise est relue en phonèmes, puis comparée à la prononciation attendue. Le début des mots est coupé dans la prise gardée.

Usage : python outils/voix-maternelle.py <liste.json> [professeur…]   (à lancer avant outils/enregistrer.py, qui garde ces sons)
Demande la voix installée (serve.py --installer-voix), ffmpeg, et dans le même Python : torch et transformers.
"""
import json
import os
import re
import subprocess
import sys

import numpy as np
import torch
from supertonic import TTS
from transformers import AutoModelForCTC, Wav2Vec2Processor

ICI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ICI)
sys.path.insert(0, os.path.join(ICI, 'outils'))
from serve import MODELE, VOIX  # noqa: E402
from enregistrer import DEBIT, SORTIE  # noqa: E402

JUGE = 'Cnam-LMSSC/wav2vec2-french-phonemizer'
PRISES = 12  # au plus, par son
BONNES = 3  # on s'arrête après ce nombre de prises justes

# mot : (phonèmes attendus, nombre de phonèmes du début, orthographes à essayer)
MOTS = {
    'abeille': ('abɛj', 1, ['abeille', 'abèye']), 'bateau': ('bato', 2, ['bateau', 'bato']),
    'carotte': ('kaʁɔt', 2, ['carotte']), 'dauphin': ('dofɛ̃', 2, ['dauphin']),
    'escargot': ('ɛskaʁɡo', 2, ['escargot', 'èscargo']), 'fleur': ('flœʁ', 3, ['fleur']),
    'grenouille': ('ɡʁənuj', 3, ['grenouiye', 'grenouy', 'grenouille']), 'hibou': ('ibu', 1, ['hibou', 'ibou', 'iboue']),
    'île': ('il', 1, ['île', 'ile']), 'jus': ('ʒy', 2, ['ju', 'jue', 'jût']),
    'koala': ('koala', 2, ['koala', 'ko-ala', 'coala', 'co-ala']), 'lion': ('liɔ̃', 2, ['lillon', 'lyon', 'lion']),
    'mouton': ('mutɔ̃', 2, ['mouton']), 'nuage': ('nyaʒ', 2, ['nuage', 'nu-age']), 'orange': ('oʁɑ̃ʒ', 1, ['orange']),
    'pomme': ('pɔm', 2, ['pomme', 'pome', 'paume']), 'quille': ('kij', 2, ['qui-ye', 'kiye', 'quiye']),
    'renard': ('ʁənaʁ', 2, ['renard']), 'soleil': ('solɛj', 2, ['soleil', 'solèye']), 'tortue': ('tɔʁty', 3, ['tortue']),
    'usine': ('yzin', 1, ['usine']), 'vache': ('vaʃ', 2, ['vache']), 'wagon': ('vaɡɔ̃', 2, ['wagon', 'vagon']),
    'xylophone': ('ksilofɔn', 3, ['xylophone', 'ksilophone']), 'yoyo': ('jojo', 2, ['yau-yau', 'i-au i-au', 'yo-yo']),
    'zèbre': ('zɛbʁ', 2, ['zèbre']),
}
# La syllabe dite seule, si aucune coupe du mot n'est nette
SYLLABES = {'abeille': 'a', 'bateau': 'ba', 'carotte': 'ca', 'dauphin': 'dau', 'escargot': 'esse', 'fleur': 'fleu', 'grenouille': 'greu', 'hibou': 'i', 'île': 'i',
            'jus': 'ju', 'koala': 'co', 'lion': 'li', 'mouton': 'mou', 'nuage': 'nu', 'orange': 'o', 'quille': 'qui', 'renard': 'reu', 'soleil': 'so', 'tortue': 'tor',
            'usine': 'u', 'vache': 'va', 'wagon': 'va', 'xylophone': 'ksi', 'yoyo': 'yau', 'zèbre': 'zè'}
NOMBRES = dict(zip('zéro un deux trois quatre cinq six sept huit neuf dix'.split(), 'zeʁo ɛ̃ dø tʁwa katʁ sɛ̃k si sɛt yi nœf di'.split()))
PHRASES = {
    'il y a {} en tout': 'ilia{}ɑ̃tu', 'prépare {} dans le bateau': 'pʁepaʁ{}dɑ̃ləbato', 'il faut {}': 'ilfo{}',
    'ajoute encore {}': 'aʒutɑ̃kɔʁ{}', 'retire {}': 'ʁətiʁ{}', '{}': '{}', 'combien de coquillages': 'kɔ̃bjɛ̃dəkokijaʒ',
    'touche les coquillages pour compter': 'tuʃlekokijaʒpuʁkɔ̃te',
    'tu as gagné le coquillage magique': 'tyaɡaɲeləkokijaʒmaʒik',
    'remplis une place pour chaque coquillage du modèle': 'ʁɑ̃pliynplaspuʁʃakkokijaʒdymodɛl',
}


def attendu(phrase):
    if phrase in PHRASES:
        return PHRASES[phrase]
    m = re.search(r'(\w+) coquillages?', phrase)
    return PHRASES[phrase.replace(m[0], '{}')].format(NOMBRES[m[1]] + 'kokijaʒ')


# Différences que l'oreille n'entend pas, ou que l'on accepte à l'oral
def simple(p):
    p = re.sub('l[ije]+(?=ɔ̃)', 'li', p.replace('|', '')).replace('kokjaʒ', 'kokijaʒ').replace('kokiaʒ', 'kokijaʒ').replace('fotœ̃', 'foœ̃')
    return re.sub('ʒz(?=ɑ̃)', 'ʒ', p.replace('|', '').replace('œ̃', 'ɛ̃').replace('ə', 'ø').replace('œ', 'ø')).replace('o', 'ɔ').replace('kk', 'k')


def ecart(a, b):
    d = list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        avant, d[0] = d[0], i
        for j, y in enumerate(b, 1):
            avant, d[j] = d[j], min(d[j] + 1, d[j - 1] + 1, avant + (x != y))
    return d[-1]


class Studio:
    def __init__(self, prof):
        self.tts = TTS(model_dir=MODELE, auto_download=False, intra_op_num_threads=1, inter_op_num_threads=1)
        self.style, self.debit, self.hz = self.tts.get_voice_style(voice_name=VOIX[prof]), DEBIT[prof], self.tts.sample_rate
        self.proc = Wav2Vec2Processor.from_pretrained(JUGE)
        self.juge = AutoModelForCTC.from_pretrained(JUGE).eval()

    def dire(self, texte, vitesse):
        son = np.asarray(self.tts.synthesize(texte, voice_style=self.style, lang='fr', speed=self.debit * vitesse)[0]).ravel()
        audible = np.flatnonzero(np.abs(son) > 0.008)
        son = son[max(0, audible[0] - 1300):audible[-1] + 3500]
        fort = son[np.abs(son) > 0.02]
        return son * min(0.13 / float(np.sqrt(np.mean(fort ** 2))), 0.95 / float(np.abs(son).max()))

    def lire(self, son):
        """[(phonème, instant, confiance)]"""
        n = int(len(son) * 16000 / self.hz)
        x = np.interp(np.arange(n) * self.hz / 16000, np.arange(len(son)), np.convolve(son, np.ones(3) / 3, 'same'))
        x = np.concatenate([np.zeros(3200), x, np.zeros(3200)]).astype('f4')
        with torch.no_grad():
            p = self.juge(self.proc(x, sampling_rate=16000, return_tensors='pt').input_values).logits.softmax(-1)[0]
        out, avant = [], None
        for i, k in enumerate(p.argmax(-1).tolist()):
            if k not in (avant, self.proc.tokenizer.pad_token_id):
                out.append((self.proc.tokenizer.convert_ids_to_tokens(k), i * 0.02 - 0.2, float(p[i, k])))
            avant = k
        return [x for x in out if x[0] != '|']

    def note(self, son, but):
        lu = self.lire(son)
        return ecart(simple(''.join(x[0] for x in lu)), simple(but)), -min([x[2] for x in lu] or [0]), lu

    def meilleure(self, textes, but, vitesse):
        prises = []
        for i in range(PRISES):
            son = self.dire(textes[i % len(textes)], vitesse)
            prises.append((*self.note(son, but), son))
            if sum(p[0] == 0 for p in prises) >= BONNES:
                break
        return min(prises, key=lambda p: p[:2])

    def debut(self, sons, but, combien, syllabe):
        """Le début du mot, coupé juste avant le son suivant ; sinon la syllabe dite seule"""
        visé = ''.join(re.findall('.\u0303?', but)[:combien])
        essais = []
        for son in sons:
            lu = self.lire(son)
            if ecart(simple(''.join(x[0] for x in lu)), simple(but)):
                continue
            for pas in range(-3, 2) if combien < len(lu) else [0]:
                fin = int((lu[combien][1] + pas * 0.02) * self.hz) if combien < len(lu) else len(son)
                coupe = son[:max(fin, int(0.2 * self.hz))].copy()
                fondu = int(0.04 * self.hz)
                coupe[-fondu:] *= np.linspace(1, 0, fondu)
                coupe = np.concatenate([coupe, np.zeros(int(0.05 * self.hz))])
                essais.append((*self.note(coupe, visé)[:2], coupe))
        if syllabe and not any(e[0] == 0 for e in essais):
            essais += [(d + 0.5 if d else 0, c, son) for d, c, _, son in [self.meilleure([syllabe + '.', syllabe + ' !'], visé, 0.9)]]
        return min(essais, key=lambda e: e[:2])

    def relire(self, fichier):
        brut = subprocess.check_output(['ffmpeg', '-v', 'error', '-i', fichier, '-f', 'f32le', '-ac', '1', '-ar', str(self.hz), '-'])
        return np.frombuffer(brut, dtype='<f4').copy()

    def enregistrer(self, fichier, textes, but, vitesse):
        """Garde le son existant s'il est déjà juste"""
        if os.path.exists(fichier):
            son = self.relire(fichier)
            d, _, lu = self.note(son, but)
            if d == 0:
                return 0, lu, son
        d, _, lu, son = self.meilleure(textes, but, vitesse)
        self.ecrire(son, fichier)
        return d, lu, son

    def ecrire(self, son, fichier):
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(self.hz), '-ac', '1', '-i', '-', '-ar', '24000', '-b:a', '40k', '-f', 'mp3', fichier],
                       input=son.astype('<f4').tobytes(), check=True)


def main():
    liste = {x['cle']: x for x in json.load(open(sys.argv[1], encoding='utf-8'))}
    for prof in sys.argv[2:] or list(VOIX):
        studio = Studio(prof)
        chemin = lambda cle: os.path.join(SORTIE, prof, liste[cle]['fichier'])
        faux = 0
        for mot, (but, combien, textes) in MOTS.items():
            sons = []
            for fin, vitesse in (('~', 0.83), ('.', 1)):
                d, lu, son = studio.enregistrer(chemin(mot + fin), [t + '.' for t in textes], but, vitesse)
                sons.append(son)
                if d:
                    faux += 1
                    print(f"{prof} : « {mot}{fin} » entendu {''.join(x[0] for x in lu)}, attendu {but}", flush=True)
            debut = chemin(mot + '^')
            if os.path.exists(debut) and studio.note(studio.relire(debut), ''.join(re.findall('.\u0303?', but)[:combien]))[0] == 0:
                continue
            # quelques prises de plus : un début net est plus rare qu'un mot juste
            sons += [studio.dire(textes[0] + '.', 0.83) for _ in range(3)]
            d, _, coupe = studio.debut(sons, but, combien, SYLLABES.get(mot))
            studio.ecrire(coupe, debut)
            if d:
                faux += 1
                print(f"{prof} : début de « {mot} » entendu {''.join(x[0] for x in studio.lire(coupe))}", flush=True)
        for cle, x in liste.items():
            if 'coquillage' in cle:
                try:
                    but = attendu(cle[:-1])
                except (KeyError, TypeError):
                    continue  # une phrase de CP ou de CE1 : outils/enregistrer.py s'en charge
                d, lu, _ = studio.enregistrer(chemin(cle), [x['texte'], x['texte'].replace('okiyage', 'oquiyage')], but, 1)
                if d:
                    faux += 1
                    print(f"{prof} : « {cle} » entendu {''.join(y[0] for y in lu)}", flush=True)
        print(f'{prof} : terminé, {faux} à réécouter', flush=True)


if __name__ == '__main__':
    main()
