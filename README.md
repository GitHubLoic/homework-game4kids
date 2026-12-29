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
- `js/voix.js` : joue la voix des professeurs ; `serve.py` la fabrique.
- `js/archipelago.js` : carte des cinq mers.
- `css/adventure.css` : accueil, atelier, carnet d'exercices, aides et récompenses.
- `css/marine.css` : carte illustrée et parcours mobile.
- `assets/marine` : illustrations du jeu.
- `assets/pictures` : pictogrammes Twemoji (CC BY 4.0, attribution et licence incluses).
- `assets/fonts` : Andika et Fredoka (SIL Open Font License, licences incluses).

Les images, les pictogrammes et les polices sont servis localement.

## La voix des professeurs

À installer une seule fois sur l'ordinateur qui lance le jeu (Python 3.9 ou plus, environ 400 Mo dans `.voix/`) :

```sh
python3 serve.py --installer-voix
```

Ensuite, `python3 serve.py` fabrique la voix et l'envoie au navigateur, sur l'ordinateur comme sur un téléphone du même Wi-Fi. Le téléphone n'a rien à télécharger et aucun texte ne part sur Internet. Sans cette installation, le jeu garde la voix de l'appareil, que l'on peut aussi choisir pour chaque professeur. Quatre professeurs sont proposés sur ordinateur et tablette, deux sur téléphone.

Ce sont des voix de synthèse, créées avec [Supertonic 3](https://huggingface.co/Supertone/supertonic-3) (modèle sous licence OpenRAIL-M, dont les restrictions d'usage s'appliquent ; code sous licence MIT).
