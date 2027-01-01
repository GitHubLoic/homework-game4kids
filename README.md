# Les Îles Magiques

Jeu éducatif en français, de la moyenne section au CE1. En maternelle : premières lettres et quantités jusqu'à 10. En CP et CE1 : lecture, mots du jour, singulier/pluriel, nature des mots (déterminant, nom commun, verbe), calcul et manipulation des dizaines et centaines, et le reste du programme : sons et syllabes, dictée, accords, vocabulaire, textes, multiplication, problèmes, opérations posées, heure, monnaie, mesures, géométrie, tableaux. Le tout dans cinq univers marins.

## Lancer le jeu

```sh
python3 serve.py
```

Ouvrir `http://localhost:8765`. Aucun gestionnaire de paquets ni compilation n'est nécessaire. L'accueil permet de choisir le prénom, le bateau, le professeur et le son. La section « Tes découvertes » règle les matières, la fréquence de chaque activité, la difficulté, la longueur du voyage et les mots du jour. La progression est enregistrée dans le navigateur, sur l'appareil utilisé.

« Qui joue ? » retient les prénoms et « Choisis ton niveau » propose Maternelle, CP et CE1. Les étoiles, les réglages et le bateau sont enregistrés par prénom et par niveau. Le prénom est facultatif et ne quitte pas l'appareil.

## Aider, jamais juger

Pas de note, de chronomètre ni de mot qui sanctionne, à l'écran comme à la voix, pour l'enfant comme pour le parent. Une erreur mène à une explication et à un nouvel essai. `tests/ton.cjs` relit les textes du jeu.

## Les univers

Les exercices ne parlent d'aucun décor : les mots, les dessins et les régions viennent de l'univers choisi, décrit dans `js/univers/<id>.js`. Le choix suit l'enfant dans tous ses niveaux ; ses étoiles et ses mondes ouverts sont les mêmes partout. Pour en ajouter un, suivre le mode d'emploi en tête de `js/univers/iles.js`, puis relancer `outils/lister-phrases.js` : il donne aussi les phrases propres au nouvel univers, à enregistrer.

« Le Monde des Dinos » (`js/univers/dinos.js`) reprend le thème dinosaures de myfirsthomework : cinq régions, un dino à la couleur réglable qui marche jusqu'au bon repas, des œufs à compter.

« Cahier de classe » (`js/univers/cahier.js`) remplace la carte et le voyage par une séance calme en quatre temps : je me rappelle, je regarde, je m'entraîne, ce que j'ai appris. Elle remplit le même carnet, sans donner ni retirer d'étoiles. Il utilise des clés facultatives : `calme` (ni trajet, ni attente, ni confettis), `ecrans` (ses propres pages) et `phrases` (ce qu'il fait dire en plus).

## Les aides

En CP et CE1, « Les aides » règle une par une des aides pour lire, écrire, compter, viser, comprendre une consigne ou rester concentré : lettres espacées, syllabes en couleur, cubes à côté des nombres, boutons agrandis, voix plus lente, mode calme… Elles sont coupées au départ et suivent l'enfant dans ses niveaux. Seules les aides choisies sont enregistrées, jamais le nom d'un trouble.

## Le carnet du parent

« Carnet », en haut de l'accueil, résume les résultats de chaque enfant et de chaque niveau : ce qui est acquis, ce qui se construit, là où un coup de main aidera, ce qui se mélange encore et une proposition pour la semaine. Il compte les réussites du premier coup sur les 20 derniers exercices de chaque activité, et ne conclut pas en dessous de 8. Il s'imprime (ou s'enregistre en PDF) et s'efface. Rien ne quitte l'appareil.

Depuis le carnet, « Observer » propose de courts jeux sans correction pour voir ce qui bloque, puis pour comparer avec et sans une aide. Ce n'est pas un test médical : il ne dit pas si un enfant a un trouble, ni s'il n'en a pas.

## Section maternelle

Choisir « Maternelle », puis la moyenne ou la grande section dans « Ta classe ». Les activités viennent de [myfirsthomework-game4kids](https://github.com/GitHubLoic/myfirsthomework-game4kids) : trouver la première lettre d'un mot entendu, compter des coquillages, construire une collection. Les consignes sont dites à voix haute, l'aide est toujours visible, et chaque escale réussie donne trois étoiles, même après des erreurs.

## Organisation

- `js/game.js` : activités pédagogiques et navigation.
- `js/artwork.js` : icônes et pictogrammes locaux partagés.
- `js/prof.js` : professeurs, voix et humeurs.
- `js/maternelle.js`, `css/maternelle.css` : activités de MS et GS.
- `js/ce1.js`, `css/ce1.css` : multiplication, problèmes, heure, monnaie et conjugaison.
- `js/programme-maths.js`, `js/programme-francais.js` : le reste du programme de CP et de CE1.
- `js/aides.js` : aides réglables.
- `js/carnet.js`, `js/observer.js`, `css/carnet.css` : résultats par enfant et jeux d'observation.
- `js/word-audio.js` : joue les mots de la maternelle et leur début, avec la voix du professeur choisi.
- `js/voix.js` : joue la voix des professeurs, enregistrée dans `assets/voix`.
- `outils` : prépare ces enregistrements.
- `js/archipelago.js` : carte des cinq mers.
- `css/adventure.css` : accueil, atelier, carnet d'exercices, aides et récompenses.
- `css/marine.css` : carte illustrée et parcours mobile.
- `assets/marine` : illustrations du jeu.
- `favicon.ico`, `apple-touch-icon.png` : l'icône de l'onglet et celle de l'écran d'accueil, communes à tous les univers.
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

Cette voix est faite avec [Supertonic 3](https://huggingface.co/Supertone/supertonic-3) (modèle sous licence OpenRAIL-M, dont les restrictions d'usage s'appliquent ; code sous licence MIT). Son timbre n'est pas celui des enregistrements.

### Refaire les enregistrements

Ce sont des voix de synthèse, créées avec [Qwen3-TTS](https://huggingface.co/Qwen/Qwen3-TTS-12Hz-1.7B-Base) (licence Apache 2.0). Chaque professeur garde la voix de son modèle, dans `outils/voix-modeles`.

Après avoir changé une phrase du jeu, avec la voix Supertonic installée, `ffmpeg` et Playwright, pendant que `python3 serve.py` tourne :

```sh
node outils/lister-phrases.js http://localhost:8765/ liste.json
```

Cette commande signale les phrases que le jeu ne saurait pas dire. Ensuite, sur une copie de `assets/voix` et pour chaque professeur :

1. `outils/enregistrer.py` dit les nouvelles phrases avec Supertonic. Elles servent seulement de repère de prononciation.
2. `outils/enregistrer-qwen.py` les dit avec Qwen, relit chaque son en phonèmes et refait les ratés.
3. `outils/finir-qwen.py` reprend les lettres, les mots très courts et les mots de la maternelle, puis liste les sons encore douteux.

Le mode d'emploi est en tête de chaque fichier. Qwen tourne sur un Mac à puce Apple, ou sur un autre ordinateur du réseau (`SERVEUR=http://…`).

## Tests

Avec Playwright, pendant que `python3 serve.py` tourne (`NAVIGATEUR=chrome` utilise le Chrome installé, `JEU` change l'adresse) :

```sh
node tests/joueurs.cjs
node tests/maternelle.cjs
node tests/ce1.cjs
node tests/programme.cjs
node tests/aides.cjs
node tests/carnet.cjs
node tests/observer.cjs
node tests/ton.cjs
node tests/univers.cjs
node tests/cahier.cjs
```
