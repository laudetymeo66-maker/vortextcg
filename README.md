# VORTEX TCG

Ouvrir index.html dans Edge ou Chrome. Aucun serveur ni compte requis. Dans VS Code, Live Server fonctionne aussi.

Utiliser toujours le même navigateur et la même adresse pour retrouver sa collection. Le mode privé, le changement de chemin, le passage de fichier local à Live Server ou l’effacement des données du site peuvent rendre la sauvegarde inaccessible.

## Parcours

- Boosters propose 1 020 cartes de 300 sportifs. Surprise présente cinq cartes distinctes avec des probabilités par édition affichées dans Détails du booster. Les cartes restent gratuites et librement accessibles dans le catalogue. Le mode Séries fixes propose 10 pochettes fixes de 5 cartes par discipline. Les flèches changent la série. Explorer lance la présentation. On peut ajouter chaque carte séparément ou passer au récapitulatif.
- Le cœur gère les souhaits. Ouvrir une carte pour la mettre en favori, la retirer du classeur, lire sa notice ou importer une photo dont on possède les droits.
- Classeur affiche les cartes acquises par défaut. Choisir Manquantes, Favoris ou Souhaits dans le filtre pour changer de vue.
- Face à Face compare deux fiches du catalogue.
- Profil affiche les progressions et les crédits.

## Données

Le catalogue est un instantané. Le pays affiché correspond à une nationalité ou à la sélection représentée, y compris pour les sportifs ayant plusieurs nationalités. Les éditions et les regroupements sont éditoriaux. Talents de Ligue 2 regroupe des joueurs passés par ce championnat.

Les notices sont adaptées de Wikipédia en français sous CC BY-SA 4.0. Les photos proviennent de Wikimedia Commons. Les auteurs, fichiers et licences individuels sont accessibles dans Profil et sur chaque fiche. Le recadrage est appliqué en CSS. Les photos personnelles restent dans IndexedDB. Les choix sont conservés dans localStorage sous vortex1.

## Développement

- data contient les noms, pays, biographies et crédits.
- components définit les cartes et les pochettes.
- pages contient les vues et les filtres.
- animations contient les transitions CSS. Le mouvement des particules, les interactions et le son Web Audio sont gérés dans script.js.
- original contient la maquette de départ. Le fichier dupont.jpg.jpg est conservé sans être utilisé.

## Vérification

Les tests utilisent Node.js, Playwright Core et Edge. Dans PowerShell, exécuter npm.cmd install puis npm.cmd test. Ils utilisent des profils temporaires isolés. Les tests ne modifient pas la collection du navigateur habituel.

