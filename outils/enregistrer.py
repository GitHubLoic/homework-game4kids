"""Enregistre les phrases des professeurs dans assets/voix, en MP3.

Usage : .voix/venv/bin/python outils/enregistrer.py <liste.json> [professeur…]
La liste vient de outils/lister-phrases.js. Les sons déjà enregistrés sont gardés, ceux qui ne servent plus sont effacés.
Demande la voix installée (serve.py --installer-voix) et ffmpeg.
"""
import json
import os
import subprocess
import sys

import numpy as np

ICI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ICI)
from serve import MODELE, VOIX  # noqa: E402

SORTIE = os.path.join(ICI, 'assets', 'voix')
# Le débit de chaque professeur (0,9 × « game » dans js/prof.js)
DEBIT = {'carapace': 0.95, 'hulotte': 1.01, 'bulle': 1.01, 'zigzag': 1.04}


def main():
    liste = json.load(open(sys.argv[1], encoding='utf-8'))
    from supertonic import TTS
    tts = TTS(model_dir=MODELE, auto_download=False, intra_op_num_threads=1, inter_op_num_threads=1)
    for prof in sys.argv[2:] or list(VOIX):
        dossier = os.path.join(SORTIE, prof)
        os.makedirs(dossier, exist_ok=True)
        for vieux in set(os.listdir(dossier)) - {x['fichier'] for x in liste}:
            os.remove(os.path.join(dossier, vieux))
        style = tts.get_voice_style(voice_name=VOIX[prof])
        for i, x in enumerate(liste):
            fichier = os.path.join(dossier, x['fichier'])
            if os.path.exists(fichier):
                continue
            if x['cle'].endswith('^'):  # le début d'un mot est coupé dans le mot entier : outils/couper-debuts.py
                continue
            lent = x['cle'].endswith('~')
            # 97 dit d'un trait ressemble trop à 87 : on colle « quatre-vingt » et « dix-sept »
            textes = ['quatre-vingt,', x['texte'].replace('quatre-vingt-', '')] if x['cle'].startswith('quatre-vingt-dix-sept') else [x['texte']]
            sons = []
            for texte in textes:
                son, _ = tts.synthesize(texte, voice_style=style, lang='fr', speed=DEBIT[prof] * (0.83 if lent else 1))
                son = np.asarray(son).ravel()
                # sans les silences du début et de la fin : moins lourd, et les morceaux s'enchaînent mieux
                audible = np.flatnonzero(np.abs(son) > 0.008)
                dernier = len(sons) == len(textes) - 1
                sons.append(son[max(0, audible[0] - 1300):audible[-1] + (3500 if dernier else 600)] if audible.size else son)
            son = np.concatenate(sons)
            # même volume pour tous les morceaux d'une phrase assemblée
            fort = son[np.abs(son) > 0.02]
            niveau = float(np.sqrt(np.mean(fort ** 2))) if fort.size else 1.0
            son = son * min(0.13 / niveau, 0.95 / max(0.01, float(np.abs(son).max())))
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(tts.sample_rate), '-ac', '1', '-i', '-',
                            '-ar', '24000', '-b:a', '40k', '-f', 'mp3', fichier + '.tmp'], input=son.astype('<f4').tobytes(), check=True)
            os.replace(fichier + '.tmp', fichier)
            if i % 100 == 0:
                print(prof, i, '/', len(liste), flush=True)
    with open(os.path.join(SORTIE, 'phrases.json'), 'w', encoding='utf-8') as f:
        json.dump([x['cle'] for x in liste], f, ensure_ascii=False, indent=0)


if __name__ == '__main__':
    main()
