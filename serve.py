"""Petit serveur local pour jouer (ordinateur, iPhone ou iPad sur le même Wi-Fi).

Comme `python3 -m http.server`, mais demande au navigateur de toujours vérifier
s'il y a une nouvelle version des fichiers : pas de vieux jeu gardé en cache.
Les phrases des professeurs sont déjà enregistrées dans assets/voix. Si la voix est installée,
il fabrique en plus ce qui n'est pas enregistré (le prénom, les mots ajoutés par le parent).

Installer la voix (facultatif, une seule fois, environ 400 Mo) : python3 serve.py --installer-voix
Lancer : python3 serve.py   (puis ouvrir http://<adresse-du-mac>:8765 sur le téléphone)
"""
import collections
import http.server
import io
import json
import os
import subprocess
import sys
import threading
import urllib.parse
import wave

ICI = os.path.dirname(os.path.abspath(__file__))
DOSSIER = os.path.join(ICI, '.voix')
MODELE = os.path.join(DOSSIER, 'modele')
PYTHON = os.path.join(DOSSIER, 'venv', 'Scripts' if os.name == 'nt' else 'bin', 'python')
PAQUET = 'supertonic==1.3.1'
# Une voix du modèle Supertonic 3 par professeur
VOIX = {'carapace': 'F1', 'hulotte': 'F2', 'bulle': 'M1', 'zigzag': 'M5'}


def installer():
    subprocess.check_call([sys.executable, '-m', 'venv', os.path.join(DOSSIER, 'venv')])
    subprocess.check_call([PYTHON, '-m', 'pip', 'install', '--quiet', PAQUET])
    print('Téléchargement des voix (environ 400 Mo)…', flush=True)
    subprocess.check_call([PYTHON, '-c', 'import sys; from supertonic import TTS; TTS(model_dir=sys.argv[1])', MODELE])
    print('Voix installées. Lance maintenant : python3 serve.py')


class Voix:
    """Charge le modèle en arrière-plan, puis transforme un texte en son WAV."""

    def __init__(self):
        self.etat = 'absente'
        self.verrou = threading.Lock()
        self.deja_dit = collections.OrderedDict()
        if os.path.isdir(MODELE):
            self.etat = 'chargement'
            threading.Thread(target=self.charger, daemon=True).start()

    def charger(self):
        try:
            from supertonic import TTS
            self.tts = TTS(model_dir=MODELE, auto_download=False)
            self.styles = {prof: self.tts.get_voice_style(voice_name=v) for prof, v in VOIX.items()}
            self.fabriquer('Bonjour !', 'hulotte', 1.0)  # échauffement
            self.etat = 'prete'
            print('Voix des professeurs prêtes.', flush=True)
        except Exception as e:  # le jeu marche sans : il garde la voix de l'appareil
            self.etat = 'absente'
            print(f'Voix des professeurs indisponibles : {e}', flush=True)

    def fabriquer(self, texte, prof, vitesse):
        import numpy as np
        son, _ = self.tts.synthesize(texte, voice_style=self.styles[prof], lang='fr', speed=vitesse)
        son = np.asarray(son).ravel()
        son = son * (0.85 / max(0.01, float(np.abs(son).max())))
        sortie = io.BytesIO()
        with wave.open(sortie, 'wb') as w:
            w.setnchannels(1)
            w.setsampwidth(2)
            w.setframerate(self.tts.sample_rate)
            w.writeframes((son * 32767).astype('<i2').tobytes())
        return sortie.getvalue()

    def dire(self, texte, prof, vitesse):
        cle = (texte, prof, vitesse)
        with self.verrou:
            if cle in self.deja_dit:
                self.deja_dit.move_to_end(cle)
            else:
                self.deja_dit[cle] = self.fabriquer(texte, prof, vitesse)
                if len(self.deja_dit) > 100:
                    self.deja_dit.popitem(last=False)
            return self.deja_dit[cle]


class JeuHandler(http.server.SimpleHTTPRequestHandler):
    voix = None

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ICI, **kwargs)

    def end_headers(self):
        self.send_header('Cache-Control', 'no-cache')
        super().end_headers()

    def envoyer(self, corps, genre):
        self.send_response(200)
        self.send_header('Content-Type', genre)
        self.send_header('Content-Length', str(len(corps)))
        self.end_headers()
        self.wfile.write(corps)

    def do_GET(self):
        url = urllib.parse.urlsplit(self.path)
        if url.path == '/voix/etat':
            return self.envoyer(json.dumps({'etat': self.voix.etat}).encode(), 'application/json')
        if url.path == '/voix/dire':
            return self.dire(urllib.parse.parse_qs(url.query))
        return super().do_GET()

    def send_head(self):
        # Les dossiers cachés (.git, .voix) ne sont pas partagés sur le Wi-Fi
        if '/.' in urllib.parse.unquote(self.path):
            return self.send_error(404)
        return super().send_head()

    def dire(self, q):
        texte = q.get('texte', [''])[0].strip()
        prof = q.get('prof', [''])[0]
        try:
            vitesse = round(min(1.4, max(0.7, float(q.get('vitesse', ['1'])[0]))), 2)
        except ValueError:
            return self.send_error(400)
        if not texte or len(texte) > 400 or prof not in VOIX:
            return self.send_error(400)
        if self.voix.etat != 'prete':
            return self.send_error(503)
        try:
            son = self.voix.dire(texte, prof, vitesse)
        except Exception as e:
            print(f'Phrase impossible à dire : {e}', flush=True)
            return self.send_error(500)
        try:
            self.envoyer(son, 'audio/wav')
        except ConnectionError:
            pass  # l'enfant est déjà passé à la suite

    def log_message(self, *args):
        pass


class Serveur(http.server.ThreadingHTTPServer):
    # Par défaut 5 connexions en attente : des fichiers se perdaient quand plusieurs appareils ouvraient le jeu ensemble
    request_queue_size = 128


if __name__ == '__main__':
    if '--installer-voix' in sys.argv:
        installer()
        sys.exit()
    # La voix a son propre Python, installé à côté du jeu
    if os.path.exists(PYTHON) and os.path.abspath(sys.prefix) != os.path.join(DOSSIER, 'venv'):
        os.execv(PYTHON, [PYTHON, os.path.abspath(__file__), *sys.argv[1:]])
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8765
    JeuHandler.voix = Voix()
    if JeuHandler.voix.etat == 'absente':
        print('Pour que les professeurs disent aussi le prénom : python3 serve.py --installer-voix', flush=True)
    print(f'Le jeu est prêt : http://localhost:{port}', flush=True)
    try:
        Serveur(('', port), JeuHandler).serve_forever()
    except KeyboardInterrupt:
        pass
