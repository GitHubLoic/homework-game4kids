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
- `js/voix.js`, `js/voix-worker.js` : voix du jeu, fabriquée en arrière-plan dans l'appareil.
- `js/archipelago.js` : carte des cinq mers.
- `css/adventure.css` : accueil, atelier, carnet d'exercices, aides et récompenses.
- `css/marine.css` : carte illustrée et parcours mobile.
- `assets/marine` : illustrations du jeu.
- `assets/pictures` : pictogrammes Twemoji (CC BY 4.0, attribution et licence incluses).
- `assets/voix` : modèle de voix français et moteurs (sources et licences dans `LICENCES.md`).
- `assets/fonts` : Andika et Fredoka (SIL Open Font License, licences incluses).

Les images, les pictogrammes et les polices sont servis localement. La voix du jeu aussi : environ 50 Mo chargés au premier lancement, puis tout est calculé dans l'appareil, sans envoyer de texte sur Internet. Pendant ce chargement, ou si l'appareil est trop lent, le jeu utilise la voix du navigateur ou du système, que l'on peut aussi choisir pour chaque professeur.
