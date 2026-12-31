"""Finit les voix de outils/enregistrer-qwen.py : lettres, sons isolés, mots très courts, puis mots et débuts de mots de la maternelle.

Usage : SERVEUR=http://adresse:8000 python outils/finir-qwen.py <liste.json> <références> <sons actuels> <sortie> <professeur…>
(sans SERVEUR, les sons sont créés sur ce Mac). À lancer quand enregistrer-qwen.py a fini le professeur ; peut être relancé.

L'ancien son n'est pas un bon repère pour « ma » ou « huit » : on compare aussi à la prononciation écrite par espeak-ng, et
les lettres seules sont données par leur nom. Un son repris n'est remplacé que par un meilleur.
Demande en plus : phonemizer-fork et espeakng-loader.
"""
import importlib.util
import json
import os
import re
import sys
import types

import numpy as np

ICI = os.path.dirname(os.path.abspath(__file__))


def charger(nom):
    spec = importlib.util.spec_from_file_location(nom.replace('-', '_'), os.path.join(ICI, nom + '.py'))
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


Q = charger('enregistrer-qwen')
ESSAIS = 12
# ce qu'un professeur dit pour une lettre ou un groupe de lettres montré seul : [textes à essayer, phonèmes]
NOMS = {
    'b': ('bé', 'be'), 'c': ('cé', 'se'), 'd': ('dé', 'de'), 'e': ('eu', 'ø'), 'f': ('effe', 'ɛf'), 'g': ('gé', 'ʒe'), 'h': ('ache', 'aʃ'),
    'i': ('i', 'i'), 'j': ('ji', 'ʒi'), 'k': ('ka', 'ka'), 'l': ('elle', 'ɛl'), 'm': ('aime', 'ɛm'), 'n': ('haine', 'ɛn'), 'o': ('oh', 'o'),
    'p': ('pé', 'pe'), 'q': ('cu', 'ky'), 'r': ('air', 'ɛʁ'), 's': ('esse', 'ɛs'), 't': ('thé', 'te'), 'u': ('hue', 'y'), 'v': ('vé', 've'),
    'w': ('double vé', 'dubləve'), 'x': ('ixe', 'iks'), 'z': ('zède', 'zɛd'), 'ç': ('cé cédille', 'sesedij'), 'ss': ('deux esse', 'døzɛs'),
    'll': ('deux elle', 'døzɛl'), 'gu': ('gé, u', 'ʒey'), 'ge': ('gé, eu', 'ʒeø'), 'ch': ('cheu', 'ʃø'), 'ph': ('feu', 'fø'), 'gn': ('gneu', 'ɲø'),
    'in': ('hein', 'ɛ̃'), 'an': ('an', 'ɑ̃'), 'eil': ('eille', 'ɛj'), 'ail': ('ail', 'aj'), 'euil': ('euille', 'œj'), 'ion': ('yon', 'jɔ̃'), 'oin': ('oin', 'wɛ̃'),
}


def but(texte, _espeak=[]):
    if not _espeak:
        import espeakng_loader
        from phonemizer.backend import EspeakBackend
        from phonemizer.backend.espeak.wrapper import EspeakWrapper
        EspeakWrapper.set_library(espeakng_loader.get_library_path())
        EspeakWrapper.set_data_path(espeakng_loader.get_data_path())
        _espeak.append(EspeakBackend('fr-fr', with_stress=False, language_switch='remove-flags'))
    return meme(_espeak[0].phonemize([texte], strip=True)[0].replace(' ', ''))


def meme(p):
    """Les mêmes sons proches confondus que dans enregistrer-qwen.py."""
    return p.replace(' ', '').replace('ː', '').replace('œ̃', 'ɛ̃').replace('ə', 'ø').replace('œ', 'ø').replace('o', 'ɔ').replace('e', 'ɛ').replace('ɑ̃', 'ɑ̃')


def reprendre(voix, prof, liste, refs, anciens, sortie):
    chemin = os.path.join(sortie, f'{prof}-notes.json')
    notes = json.load(open(chemin))
    a_faire = []
    for x in liste:
        note, prises = notes.get(x['fichier'], [1, 0])
        if note <= Q.JUSTE or prises >= 100:
            continue
        nom = x['cle'][:-1]
        textes, buts = [Q.normal(x)], []
        if nom in NOMS:
            textes, buts = [NOMS[nom][0] + '.'], [meme(NOMS[nom][1])]
        else:
            buts = [but(textes[0])]
            ancien = os.path.join(anciens, prof, x['fichier'])
            if os.path.exists(ancien):  # une phrase ajoutée depuis n'a pas d'ancien son
                buts.append(Q.phonemes(Q.lire(ancien)))
        mot = re.sub(r'[\s.,!?]+$', '', textes[0])
        fins = {'?': [' ?'], ',': [',', '…', '.'], '!': [' !']}.get(x['cle'][-1], ['.', ' !', '…'])
        a_faire.append((x, [mot + f for f in fins], buts))
        # le son gardé est peut-être juste : seul l'ancien repère était faux
        actuel = os.path.join(sortie, prof, x['fichier'])
        if os.path.exists(actuel):
            lu = Q.phonemes(Q.lire(actuel))
            note = min(Q.ecart(b, lu) for b in buts)
        notes[x['fichier']] = [note, prises]
    print(prof, len(a_faire), 'douteux,', sum(notes[x['fichier']][0] > Q.JUSTE for x, _, _ in a_faire), 'à refaire', flush=True)
    for tour in range(ESSAIS):
        reste = [t for t in a_faire if notes[t[0]['fichier']][0] > Q.JUSTE]
        for i in range(0, len(reste), Q.LOT):
            lot = reste[i:i + Q.LOT]
            sons, hz = voix.lot([textes[tour % len(textes)] for _, textes, _ in lot], os.path.join(refs, f'{prof}.wav'))
            for k, (x, _, buts) in enumerate(lot):
                son = Q.couper(np.concatenate(sons[k])) if k in sons else None
                # plus de 0,45 s par syllabe environ : la voix a traîné ou ajouté un bruit
                if son is None or len(son) / hz > 0.9 + 0.13 * len(x['texte']):
                    continue
                lu = Q.phonemes(Q.scipy.signal.resample_poly(son, 2, 3))
                e = min(Q.ecart(b, lu) for b in buts)
                if e < notes[x['fichier']][0]:
                    Q.ecrire(son, hz, os.path.join(sortie, prof, x['fichier']), x['cle'].endswith('~'))
                    notes[x['fichier']][0] = round(e, 3)
        print(prof, 'tour', tour + 1, ':', sum(notes[x['fichier']][0] > Q.JUSTE for x, _, _ in a_faire), 'encore douteux', flush=True)
    json.dump(notes, open(chemin, 'w'))
    douteux = [{**x, 'ecart': notes[x['fichier']][0]} for x in liste if x['fichier'] in notes and notes[x['fichier']][0] > Q.JUSTE]
    json.dump(sorted(douteux, key=lambda x: -x['ecart']), open(os.path.join(sortie, f'{prof}-a-verifier.json'), 'w'), ensure_ascii=False, indent=1)


def maternelle(voix, prof, liste, refs, sortie):
    """Mêmes exigences que pour l'ancienne voix, mais avec celle de Qwen."""
    sys.modules.setdefault('supertonic', types.SimpleNamespace(TTS=None))
    M = charger('voix-maternelle')
    M.SORTIE = sortie

    class Studio(M.Studio):
        def __init__(self, qui):
            self.hz, self.proc, self.juge = 24000, Q.proc, Q.juge
            self.reserve = {}

        def dire(self, texte, vitesse):
            # quatre prises d'avance : créer un lot coûte à peine plus qu'une phrase
            if not self.reserve.get(texte):
                sons, _ = voix.lot([texte] * 4, os.path.join(refs, f'{prof}.wav'))
                self.reserve[texte] = [s for s in (Q.couper(np.concatenate(sons[k])) for k in sons) if s is not None]
            son = self.reserve[texte].pop() if self.reserve[texte] else np.zeros(self.hz // 2) + 1e-6
            if vitesse < 0.95:
                import subprocess
                brut = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', '24000', '-ac', '1', '-i', '-', '-af', f'atempo={vitesse}', '-f', 'f32le', '-'], input=son.astype('<f4').tobytes(), capture_output=True, check=True).stdout
                son = np.frombuffer(brut, dtype='<f4').copy()
            return son

    M.Studio = Studio
    sys.argv = ['', liste, prof]
    M.main()


def main():
    chemin, refs, anciens, sortie, *profs = sys.argv[1:]
    liste = [x for x in json.load(open(chemin, encoding='utf-8')) if not x['cle'].endswith('^')]
    voix = Q.Ailleurs() if Q.SERVEUR else Q.Ici()
    for prof in profs:
        maternelle(voix, prof, chemin, refs, sortie)
        reprendre(voix, prof, liste, refs, anciens, sortie)


if __name__ == '__main__':
    main()
