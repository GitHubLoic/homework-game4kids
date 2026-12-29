# Les Îles Magiques

Jeu éducatif en français pour le CP et le CE1 : lecture, mots du jour, singulier/pluriel, nature des mots (déterminant, nom commun, verbe), calcul et manipulation des dizaines et centaines, dans cinq univers marins.

## Lancer le jeu

```sh
python3 serve.py
```

Ouvrir `http://localhost:8765`. Aucun gestionnaire de paquets ni compilation n'est nécessaire. L'accueil permet de choisir le prénom, le bateau, le professeur et le son. La section « Tes découvertes » règle la classe, les matières, la fréquence de chaque activité, la difficulté, la longueur du voyage et les mots du jour. La progression est enregistrée dans le navigateur, sur l'appareil utilisé.

## Organisation

- `js/game.js` : activités pédagogiques et navigation.
- `js/artwork.js` : icônes et pictogrammes locaux partagés.
- `js/prof.js` : professeurs, voix et humeurs.
- `js/voix.js` : joue la voix des professeurs, enregistrée dans `assets/voix`.
- `outils` : prépare ces enregistrements.
- `js/archipelago.js` : carte des cinq mers.
- `css/adventure.css` : accueil, atelier, carnet d'exercices, aides et récompenses.
- `css/marine.css` : carte illustrée et parcours mobile.
- `assets/marine` : illustrations du jeu.
- `assets/pictures` : pictogrammes Twemoji (CC BY 4.0, attribution et licence incluses).
- `assets/fonts` : Andika et Fredoka (SIL Open Font License, licences incluses).

Les images, les pictogrammes et les polices sont servis localement.

## La voix des professeurs

Tout ce que disent les professeurs est enregistré dans `assets/voix`, un dossier par professeur. Le jeu fonctionne donc avec ses voix sur GitHub Pages ou tout autre hébergement de fichiers, sans rien installer. Les phrases qui contiennent un nombre ou un mot au choix sont assemblées à partir de plusieurs enregistrements. Quatre professeurs sont proposés sur ordinateur et tablette, deux sur téléphone.

Ne sont pas enregistrés : le prénom de l'enfant (le professeur dit « Bravo ! ») et les mots du jour ajoutés par le parent, dits par la voix de l'appareil.

### Voix fabriquée sur l'ordinateur (facultatif)

À la maison, `serve.py` peut aussi fabriquer ce qui n'est pas enregistré, prénom compris (Python 3.9 ou plus, environ 400 Mo dans `.voix/`) :

```sh
python3 serve.py --installer-voix
```

### Refaire les enregistrements

Après avoir changé une phrase du jeu, avec la voix installée, `ffmpeg` et Playwright, pendant que `python3 serve.py` tourne :

```sh
node outils/lister-phrases.js http://localhost:8765/ liste.json
.voix/venv/bin/python outils/enregistrer.py liste.json
```

La première commande signale les phrases que le jeu ne saurait pas dire. La seconde n'enregistre que ce qui est nouveau. Si le texte change sans changer les mots (la ponctuation, par exemple), il faut d'abord effacer l'ancien son.

Ce sont des voix de synthèse, créées avec [Supertonic 3](https://huggingface.co/Supertone/supertonic-3) (modèle sous licence OpenRAIL-M, dont les restrictions d'usage s'appliquent ; code sous licence MIT).
