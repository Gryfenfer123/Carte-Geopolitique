# Chantier `accueil` : page d'accueil du site

Demande de Martin (2026-12-31) : une page avant la carte, la carte restant le point principal. Décisions : `docs/DECISIONS.md`.

## 2027-01-02 : entrée dans la carte, deuxième essai
Retour de Martin sur le premier : trop long, en deux temps, bizarre ; l'anneau rouge au survol rend mal.
- Envol refait : dessiné par la carte graphique (WebGL, sans dépendance), un seul mouvement d'environ 0,85 s puis fondu court. Le monde est peint une fois à l'avance (`envolTexture.ts`). La page ne s'efface qu'une fois le globe dessiné (plus de trou au départ). Les hautes latitudes sont retenues pendant l'ouverture (plus de forme en tonneau). Sans WebGL : la carte paraît directement.
- Survol : plus d'anneau rouge ; une étiquette « Entrer dans la carte » toujours visible sur le globe, qui s'inverse au survol. L'onde est retirée.
- Vérifié : `test:accueil`, `test:langues`, `check:repo`, `build` ; navigateur d'essai avec WebGL logiciel : images du mouvement, thème Nuit, deux envols de suite, retour.
- Non vérifié : fluidité sur un vrai ordinateur, fond satellite à l'arrivée, Safari et Firefox.

## 2027-01-02 : entrée dans la carte (premier essai, remplacé)
Demande de Martin : on comprend que le globe se clique, le bas de page se devine, entrées Quiz et Sources, et surtout une transition du globe à la carte « magnifique et fluide ».
- Globe : inscription « Entrer dans la carte », grossissement et anneau au survol, onde discrète.
- Timbres : Quiz (« Bientôt », forme à définir par Martin) et Sources (ouvre la page Sources), aussi « Sources » en haut.
- **Envol** (`src/accueil/envol.ts`, calculs purs dans `envolModel.ts`) : un dessin plein écran fait grandir le globe, le tourne, le déroule à plat exactement sur la carte d'arrivée (`vue()` dans `main.ts`), puis s'efface. Environ 2 s ; simple fondu si l'appareil demande moins d'animations.
- Vérifié : `test:accueil`, `test:langues`, `test:historique`, `check:repo`, `build` ; navigateur d'essai (1440×900, 1366×680, Jour et Nuit) : frontières alignées avec la vraie carte à l'arrivée, deux passages de suite.
- Non vérifié : fluidité sur un vrai ordinateur, fond satellite à l'arrivée (hôte bloqué ici), Safari et Firefox, vraie base.

## État (2026-12-31) : première version
- **Globe** (`src/accueil/globe.ts`, dessin dans `globeDessin.ts` exécuté par `globe.worker.ts`) : pays aux couleurs des continents, Antarctique, lacs, banquise et glaciers (sans point ni nom aux pôles) ; il tourne, se fait pivoter à la souris, nomme le pays survolé ; un clic ouvre la carte. Les tracés sont allégés (0,035°) pour rester fluides.
- **Recherche** : c'est la barre de la carte, déplacée dans l'accueil puis remise en place. « Explorer » ouvre le premier résultat.
- **Timbres** : Encyclopédie, Forum (« Bientôt »), Quiz (« Bientôt »), Mon compte, Sources.
- **Retour** : entrée « Accueil » du menu, marque du site, bouton Retour du navigateur.
- L'accueil s'affiche à chaque arrivée sur le site, sauf lien avec « # » (Martin, 2026-12-31).
- Glaces : `public/data/raw/GLACE.json`, refait avec `scripts/accueil/banquise.py` puis `glace.mjs`. La banquise est celle présente toute l'année (minimum annuel). Textes traduits dans les 10 langues.
- Pour ajouter un timbre : `page.ts` (gabarit) et `dessins.ts`, puis les traductions.

## Vérifié
`test:accueil`, `test:langues`, `check:repo`, `build` ; navigateur d'essai avec une base vide simulée : première et deuxième visite, globe vu des deux pôles (2026-12-31), globe, recherche, Encyclopédie, Mon compte, Retour, lien direct, Jour et Nuit, allemand, largeur téléphone.

## Non vérifié
Avec la vraie base et un compte connecté ; sur un vrai téléphone ; Safari et Firefox ; relecture des traductions par une personne qui parle la langue.

## Suite possible
Brancher le timbre Forum quand le forum existera ; ajouter d'autres timbres.
