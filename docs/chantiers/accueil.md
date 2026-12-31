# Chantier `accueil` : page d'accueil du site

Demande de Martin (2026-12-31) : une page avant la carte, la carte restant le point principal. Décisions : `docs/DECISIONS.md`.

## État (2026-12-31) : première version
- **Globe** (`src/accueil/globe.ts`, dessin dans `globeDessin.ts` exécuté par `globe.worker.ts`) : pays aux couleurs des continents, Antarctique, lacs, banquise et glaciers (sans point ni nom aux pôles) ; il tourne, se fait pivoter à la souris, nomme le pays survolé ; un clic ouvre la carte. Les tracés sont allégés (0,035°) pour rester fluides.
- **Recherche** : c'est la barre de la carte, déplacée dans l'accueil puis remise en place. « Explorer » ouvre le premier résultat.
- **Timbres** : Encyclopédie, Forum (« Bientôt »), Mon compte.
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
