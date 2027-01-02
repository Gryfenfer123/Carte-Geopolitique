# Architecture

Document destiné à toute personne (ou IA) qui reprend le projet. À mettre à jour **dans le même
commit** que tout changement de structure (nouveau module, nouvelle table, nouveau flux).

## Vue d'ensemble

```
Navigateur (site statique Vite + TypeScript, sans framework)
 ├─ Carte : Leaflet (tuiles) + calque SVG D3 par-dessus (frontières, liens, ports…)
 ├─ Données statiques : public/data/*.json  → chargées par fetch() au démarrage
 └─ Données vivantes  : Supabase (comptes, dossiers, groupes, généalogie, frises…)
                         └─ sécurité = règles RLS en base (voir BASE_DE_DONNEES.md)

GitHub (branche main) ──push──▶ GitHub Actions : vérifie + construit ──▶ GitHub Pages
                                                  (https://<compte>.github.io/Carte-Geopolitique/)
```

- Il n'y a **pas de serveur à nous** : tout tourne dans le navigateur, la base est chez Supabase.
- Le site est publié sous un sous-dossier : ne jamais écrire de chemin absolu `/data/...` ;
  toujours `import.meta.env.BASE_URL + "data/..."` (sinon page blanche en production).

## Pile technique

| Élément | Choix | Remarque |
|---|---|---|
| Construction | Vite 8 + TypeScript 6 | `npm run build` = `tsc` puis `vite build` |
| Carte | Leaflet 1.9 | un seul fond Esri « World_Imagery » (satellite) |
| Dessin | D3 7 + topojson-client | calque SVG recalé sur Leaflet par `geobridge.ts` |
| Données | @supabase/supabase-js | authentification + tables + stockage de photos |
| Export image | `html-to-image` (frises) ; assemblage `<canvas>` direct (carte) | `html2canvas` abandonné, voir `DECISIONS.md` |
| Hébergement | GitHub Pages | workflow `.github/workflows/deploy-pages.yml` |

## Organisation du dépôt

```
index.html                 page unique ; charge /src/main.ts
src/                       TOUT le code TypeScript et le CSS (rien d'autre à la racine)
public/data/               données statiques copiées telles quelles dans le site
  countries.geojson          territoires (Natural Earth 1:50m), lus par l'export de la carte
  raw/*.json                 indicateurs, ports, câbles, pipelines, bases, villes, noms FR, drapeaux…
supabase/                  migrations SQL (exécutées à la main par Martin) : anciennes `schema_vN.sql` + un dossier par chantier
scripts/                   outils hors site : vérification du dépôt, `arbres/` (générateur de dynasties), `photos/`
docs/                      cette documentation ; docs/specs = spécifications validées ; docs/archive = historique
.github/workflows/         déploiement + vérifications automatiques
```

Règle : **le code vit uniquement dans `src/`**. `tsconfig.json` n'inclut que `src/`, et
`npm run check:repo` refuse tout fichier source à la racine (c'est ce qui avait causé le site
périmé : des copies à la racine étaient ignorées par le build).

## Les modules de `src/`

| Fichier | Rôle | Taille* |
|---|---|---|
| `main.ts` | Point d'entrée : construit l'interface, crée la carte Leaflet, branche tous les modules ci-dessous, gère connexion, mode lecture | 2 164 |
| `style.css` | Tout l'habillage visuel | 2 573 |
| `design/` | **Identité visuelle** (chantier design) : jetons Jour/Nuit, polices, menu de gauche, surbrillance des pays, carte du pays complète et son choix des chiffres, bouton Retour du navigateur. Importé en dernier par `main.ts` ; règles dans `docs/DESIGN.md` | — |
| `devisesCarte.ts` / `devises.ts` / `devisesModel.ts` / `design/devises.css` | Comparaison de monnaies : bouton dans la carte du pays ; fenêtre (graphique SVG, convertisseur), chargée au premier clic ; calculs purs (`npm run test:devises`). Données : tables `devises`, `taux_devises`, `devises_etat`, remplies chaque jour par la base | — |
| `accueil/` | **Page d'accueil** avant la carte (chantier accueil). `accueil.ts` : branchement (quand elle s'ouvre, comment on en sort et on y revient) ; `page.ts` : contenu, chargé à la demande ; `globe.ts` : globe côté page (souris, couleurs) ; `globe.worker.ts` + `globeDessin.ts` : dessin et animation dans un fil à part, pour ne jamais figer la page (toute évolution du dessin va là, sans accès à la page) ; `accueilModel.ts` et `globeModel.ts` : logique pure (`npm run test:accueil`) ; `dessins.ts` : dessins des timbres ; `envol.ts` (WebGL) + `envolModel.ts` (calculs purs) + `envolTexture.ts` (le monde peint à plat) : transition du globe à la carte (le globe se déroule sur la vue d'arrivée). Le globe réutilise les pays déjà chargés par la carte (`main.ts`), plus `ANTARCTIQUE.json` et `LAKES.json` | — |
| `tutoriels/` | **Visite guidée** (chantier tutoriels). `contenu.ts` : textes des tutoriels (ajouter un tutoriel = ajouter un objet) ; `modele.ts` : forme et placement de la carte explicative, sans DOM ; `index.ts` : invitation à la première visite, menu, déroulé (entoure des éléments du site et clique sur leurs boutons, sans modifier les écrans) ; `tutoriels.css` | — |
| `geobridge.ts` | Pont D3 ⇄ Leaflet (projection des coordonnées) | 36 |
| `supabase.ts` | Création du client Supabase à partir des variables `VITE_…` | 20 |
| `dossier.ts` | **Cœur** : fiche pays, dossiers (catégories → sous-catégories → entrées texte / photo / lien / hémicycle / généalogie / frise), recadrage d'images, permissions (`isAdmin`) | 4 487 |
| `favoris.ts` + `favoris.css` | État unique des favoris et bouton « ★ Favori » posé sur toutes les pages (`boutonFavori` / `poserFavori`) ; favori = carte présente sur le tableau | `favorite_boards` |
| `tableau.ts` + `tableauModel.ts` + `tableauStore.ts` + `tableauPages.ts` + `tableauTexte.ts` (zones de texte) + `tableauImages.ts` (drapeaux, portraits, illustrations lus à l'affichage) + `tableauExport.ts` / `tableauPagination.ts` / `pdfImages.ts` (export PDF, chargé au clic ; dépendance `modern-screenshot`) + `pdfProvenance.ts` (mention « Source : <site> » en bas à droite de chaque page, ajoutée par `ecrirePdf`, donc par TOUT futur PDF) + `siteConfig.ts` (nom du site, seul endroit où il s'écrit) + `tableau.css` | Espace « Favoris » : tableau blanc infini personnel. Modèle et tracé des liens sans DOM ; sauvegarde appareil + `favorite_boards` ; pages tirées du catalogue de `search.ts`. Chargé au premier clic. Tests : `npm run test:tableau` | `favorite_boards` |
| `quiz.ts` + `quizModel.ts` (tirage) + `quizTexte.ts` (faits tirés des textes) + `quizFaits.ts` (frises, arbres, pays, groupes, fiches) + `quizDonnees.ts` (lectures) + `design/quiz.css` | Quiz à choix multiples sur les favoris, ouvert depuis le tableau, chargé au clic. Logique sans DOM dans les trois premiers modules. N'écrit rien. Test : `npm run test:quiz` | lectures seules |
| `quizGeneral.ts` (écran) + `quizGeneralModel.ts` (tirage, sans DOM) + `quizGeneralDonnees.ts` (lectures et filtres de fiabilité) + `quizGeneralEvenements.ts` (phrases des événements) | Quiz général (rubrique « Quiz » du menu), 9 thèmes, chargé au clic. N'écrit rien. Un événement de frise renommé en base disparaît du quiz tant que `quizGeneralEvenements.ts` n'est pas mis à jour. Test : `npm run test:quiz-general` | lectures seules |
| `zee.ts` + `zeeFiche.ts` + `zeeModel.ts`, `subdivisions.ts` + `subdivisionsFiche.ts` + `subdivisionsModel.ts` + `affichageMultipleModel.ts` (libellé du bouton unique de masquage des ZEE, tracés partagés entre pays), `apercuEdition.ts` + `apercuEditionModel.ts` + `design/apercuEdition.css` (modification des encadrés) | ZEE et subdivisions : plusieurs pays affichés à la fois (un bouton par pays dans sa fiche, un seul bouton global de masquage). Les encadrés d'aperçu de ZEE et de subdivision se modifient avec l'éditeur commun des fiches (`ficheEditionUi`), enregistrés dans `carte_fiches` sous les familles `zee` (clé = identifiant de zone) et `subdivision` (clé = identifiant de subdivision) : aucun doublon, droits modérateur/administrateur. Tests : `npm run test:affichage-multiple` | `carte_fiches` |
| `hemicycle.ts` + `hemicycleModele.ts`, `hemicycleOrganisation.ts` (saisie pour les organisations) + `hemicycle.css` | Hémicycles : calcul de la disposition et contrôle de saisie (sans DOM), dessin, légende, lignes de saisie | — |
| `sanitize.ts` | Liste blanche du texte riche — **la frontière de sécurité contre le HTML dangereux** | 231 |
| `groups.ts` | Groupes géopolitiques (OTAN, BRICS…) et leurs surbrillances | 865 |
| `indicators.ts` | Indicateurs (carte colorée + valeurs dans la fiche), depuis les JSON statiques | 560 |
| `links.ts` / `linkIndex.ts` | Liens entre pays/groupes (**masqués**, `fonctionsMasquees.ts` : ne pas supprimer sans Martin) ; index global de toutes les entités nommées | 916 / 194 |
| `imagesTexte/` | Images insérées dans les textes : `regles.ts` (ce qui peut être enregistré, utilisé par `sanitize.ts`), `figure.ts`, `editeur.ts`, `dialogue.ts`, `bibliotheque.ts`, `images.css`. Stockées dans le bucket `dossier-photos`, jamais en base64 | ≈ 700 |
| `recherche/` | Recherche du haut de page : `correspondance.ts` (sans DOM : tolérance de saisie, classement, familles, idées), `panneau.ts` (affichage des résultats), `recherche.css` | 250 |
| `search.ts` | Barre de recherche (noms + contenu des dossiers) ; collecte des sources citées (dossiers, frises, règnes, hémicycles) pour la page « Sources » | 800 |
| `sourcesIntegrees.ts` | Sources de données intégrées au code (USGS, Frankfurter, UNESCO, Cliopatria…), listées dans la page « Sources » | 22 |
| `sources/` | Page « Sources » plein écran : `page.ts` (affichage, recherche), `categories.ts` (catégories, leurs explications, classement ; sans DOM). Les tableaux de `docs/sources/*.md` sont publiés sur le site via `scripts/registres-sources.ts` (module `virtual:registres-sources`, chargé à l'ouverture seulement). **Nouveau registre → l'ajouter à `REGISTRES` dans `categories.ts`.** | 450 |
| `biologie/` | Encyclopédie › Sciences › Biologie : carte d'accès (`biologieDossier.ts`), outils « cycle de l'eau » (légende : `legende.ts`) et « cycle du carbone » chargés au clic, cartes et vue plein écran communes avec Chimie (`../outilPleinEcran.ts`) (`outil.ts`, `scene.ts`, `sceneCarbone.ts`, `filtres.ts`), fiches dans `public/data/biologie/`, modifications dans `carte_fiches` (catégories `biologie-eau`, `biologie-carbone`) | — |
| `volcan/` | Encyclopédie › Sciences › Sciences de la Terre : volcan (`modele.ts` sans DOM, `scene.ts`, `dessins.ts`, `animation.ts`, `vues.ts`, `outil.ts`) sur la mécanique `outilScientifique.ts` ; textes `public/data/sciences/volcan.json` | — |
| `encyclopedie.ts` | Encyclopédie (notions), semis initial | 95 |
| `genealogy.ts` / `genealogyLayers.ts` / `genealogyLod.ts` | Arbres généalogiques interactifs ; mise en page en couches par dates (bouton « Organiser par dates ») ; niveaux de détail selon le zoom ; `genealogyBus.ts` = tracé des traits parent→enfant en peigne ; `genealogyLayersWorker.ts` = calcul en thread séparé. `genealogyLayout.ts` = ancienne mise en page (encore utilisée pour les dates `yearToY` et le sexe probable) | 2 700 / 380 / 20 |
| `genealogyRouting.ts` | Tracé des liens : lignes brisées qui contournent les cartes (logique pure) | ~150 |
| `frise.ts` / `friseModel.ts` | Frises chronologiques (interface) / logique pure (dates, périodes, largeurs) | 2 500 / 300 |
| `friseEvents.ts` / `friseMulti.ts` / `friseDateFields.ts` | Frises : accès à la base pour les événements et leurs placements (sans DOM) / dialogue « Frises de ce point » (placements multiples, remontée sur la frise parente, placer une fiche existante sur une frise) / bloc de saisie d'une date | 230 / 280 / 70 |
| `friseAutoPlace.ts` | Frises : bloc « Date » du formulaire « + Texte » de `dossier.ts` et placement automatique du point sur la frise (branché par 4 petits crochets `onNewTextFormChange`, `checkNewFiche`, `afterFicheCreated`, `placeFicheOnFrise` dans `dossier.ts`/`main.ts` ; sans effet si le formulaire change) | 200 |
| `friseReignModel.ts` / `friseReigns.ts` / `friseReignsUi.ts` (+ `.css`) | Frises : règnes (logique pure, accès base, ruban + dialogue) ; `fetchReignsOfMember` = point d'entrée pour les arbres | 120 |
| `friseImmersive.ts` (+ `.css`) | Frises : ancien module immersif, désormais vide (mini-carte et plein écran retirés) | 90 |
| `friseAtlas.ts` (+ `.css`) | Frises : « Vue Atlas » (cartes sous une règle, sommaire latéral) ; DOM pur | 190 |
| `friseTheme.css` | Frises : identité « planche d'atlas » (papier, encre, Garamond), variables locales à `#timeline-view` | — |
| `friseDetail.ts`, `friseLayout.css` | Frises : extrait de texte du volet de détail ; mise en page de l'outil | 40 |
| `friseSubPreview.ts` | Frises : aperçu d'une sous-frise au survol (lecture seule, cache 60 s) | 90 |
| `historicalMap.ts` / `historiqueModel.ts` / `historiqueCouleurs.ts` / `historiqueData.ts` / `historique.css` | Carte historique année par année (données Cliopatria) : interface Leaflet plein écran (curseur, lecture, zones, fiche d'un territoire, étiquettes) / logique pure (années, groupes, décodage des tracés) / couleurs par famille d'États (une base de teinte par lignée, nuance par État et par ensemble du moment ; données `couleurs.json` fabriquées par `scripts/historique/construire_familles.py`) / chargement à la demande des morceaux de tracés et des noms français (`noms_fr.json`, voir `construire_noms_fr.py`). Données : `public/data/historique/` (≈ 22 Mo, contours calés sur la côte et dates ajustées), préparées par `scripts/historique/` | 395 / 178 / 64 / 48 |
| `historiqueTemps.ts` / `historiqueRepereModel.ts` / `historique-temps.css` | Se déplacer dans le temps (carte historique et comparaison) : réglette à faire glisser, onglets par période, année à taper. Testé par `scripts/historique/tester-repere.mjs`. |
| `historiqueFlux.ts` | Une seule image en préparation à la fois, la dernière année demandée l’emporte (défilement fluide). |
| `rechercheHistorique.ts` / `historiqueRechercheModel.ts` | Recherche d'un État historique (vue historique et barre de recherche générale). Testé par `scripts/historique/tester-recherche.mjs`. |
| `historiqueComparaison.ts` / `historiqueComparaisonModel.ts` / `historiqueComparaisonLien.ts` / `historiqueVue.ts` / `historiqueInfos.ts` / `design/comparaison.css` | Outil « Comparer deux cartes » (bouton « ⇄ Comparer » de la carte historique, code chargé au premier clic) : deux cartes côte à côte, chacune avec SA date et SON lieu (région préréglée, lignée, ensemble ou État précis), liées (même zone, même zoom), à la même échelle réelle en km, ou indépendantes ; deux lieux différents passent seuls à « même échelle réelle » / logique pure sans DOM (cadres de région, boîtes, mathématiques de l'échelle réelle de Mercator, recherche d'un « pays » sans accents, choix des étiquettes) — testée par `scripts/historique/tester-comparaison.mjs` sur les vraies données / une carte Leaflet autonome (`creerVue` : traces, couleurs, étiquettes, survol, clic) / description d'un territoire cliqué (partagée avec la fiche d'État) / écran + bouton ; contact avec `historicalMap.ts` : un appel de 5 lignes pour l'ouvrir (la fiche d'État ajoute le bouton de la petite carte, voir sa ligne) ; couche « comparaison » ajoutée au bouton Retour (`design/navHistory.ts`) | 651 / 396 / 43 / 203 / 79 / 112 |
| `carteFiche.ts` / `carteFicheModel.ts` / `design/carteFiche.css` | **Cartes des fiches dans les dossiers** (refonte graphique) : `dossier.ts` construit la carte comme avant puis appelle `habillerCarte` (une ligne en fin de `buildEntryEl`) ; le module ajoute la nature + pictogramme, l'image (couverture, drapeau, logo, portrait : mêmes règles et mêmes données que les Favoris via `tableauImages.ts`), l'introduction (légende), 3 étiquettes au plus, et regroupe les outils d'édition en haut à droite (`.cf-outils`) **sans retirer ni remplacer aucun bouton**. Nature reconnue seulement sur titre EXACT = nom d'un pays / d'une organisation / d'une personne de l'arbre (ambigu = rien) — logique pure testée par `npm run test:carte-fiche` | — |
| `retourLecture.ts` / `retourLectureModel.ts` / `styles/retourLecture.css` | **Bouton « Retour à la lecture »** : le dossier envoie l'événement `atlas:avant-lien` (état exact : dossier, page, fiche lue, défilement, fiche du pays dessous) juste avant de suivre un lien interne d'un texte ; une pile (pure, testée par `npm run test:retour-lecture`) les garde, le bouton flottant dépile et rétablit via `appliquerReprise` (dans `dossier.ts`) en refermant arbre/frise/fiches ouvertes par-dessus. Ne change pas le fonctionnement des liens | — |
| `historiqueFiche.ts` / `historiqueFicheModel.ts` / `historiqueFicheLien.ts` / `design/fiche-etat.css` | **Fiche d'un État historique** (bouton « Fiche de l'État → » de la petite carte de la carte historique et de chaque carte de la comparaison, à la place des liens Wikipédia/Wikidata de Cliopatria ; code chargé au premier clic) : page propre à chaque État (= une entité Cliopatria) — nom d'origine et traduction proposée, période, superficie par année (graphique + tableau), ensembles Cliopatria, couleur et lignée AVEC les sources de la famille, références « pistes non contrôlées » ; actions « Voir sur la carte » et « Comparer » ; navigation d'une fiche à l'autre (pile, bouton « ← ») / logique pure sans DOM (choix de l'État, période, tronçons de superficie, appartenances, lignée, échelles du graphique) — testée par `scripts/historique/tester-fiche.mjs` sur les 1 896 États réels / écran (fenêtre de dialogue, focus piégé, Échap) / bouton + chargement différé ; données : `public/data/historique/familles_sources.json` = **copie publique générée** du registre des sources (`scripts/historique/familles/exporter_sources_publiques.py`, à relancer quand `familles.json` change) ; contacts avec le reste : `historicalMap.ts` (bouton + deux actions) et `historiqueComparaison.ts` (idem) ; couche « fiche d'État » ajoutée au bouton Retour (`design/navHistory.ts`) ; **pas encore de liens vers frises, personnes, arbres, pays actuels** (voir `DECISIONS.md`) | 621 / 321 / 43 / 135 |
| `dbGuard.ts` / `dbGuardModel.ts` | **Garde-fou des échanges avec la base** (audit 2026-10-30) : branché dans `supabase.ts` comme `fetch` du client, il observe TOUTES les requêtes ; erreur, réseau coupé ou « 0 ligne touchée » (règle de sécurité qui refuse sans erreur) → message rouge en bas de l'écran. Logique pure testée : `npm run test:dbguard` | 110 / 70 |
| `fetchAll.ts` | Lecture complète d'une table par pages (Supabase coupe à 1 000 lignes sans prévenir) — **à utiliser pour toute liste qui peut grandir** | 33 |
| `autoLinkMatcher.ts` | Repérage des noms à transformer en liens (logique pure) | 67 |
| `portraitsEnFond.ts` | Dernier palier du chargement : portraits de tous les arbres déposés dans la copie d'images de `public/sw-images.js` | 75 |
| `ecransDifferes.ts`, `chargementDiffere.ts`, `stylesDifferes.ts` | Arbres, frises, carte historique, classement, favoris et éditeur d'export (`mapExport.ts`) chargés à la première ouverture ; leurs styles restent chargés au démarrage, dans l'ordre | |
| `memoireDonnees.ts`, `memoireRequetes.ts` | Contenus gardés en mémoire (lectures sans attendre la base) ; `npm run test:memoire`. `memoireDisque.ts` garde une copie sur l'appareil, réutilisée seulement si `etat_contenu()` (optimisation_v1) dit que la table n'a pas changé ; copie jetée au bout de 7 jours et à la déconnexion | |
| `imagesDossiers.ts`, `public/sw-images.js` | Images : préparées à l'avance, puis gardées sur l'appareil (images seulement). Tout envoi doit avoir un nom de fichier **unique** (jamais de remplacement au même nom) | |
| `src/styles/*.css` (importées par `style.css`), `*Gabarit.ts` | Feuille de style découpée par zones ; structures HTML fixes des grands écrans | |
| `tileSeamFix.ts` | Supprime les joints visibles entre tuiles de la carte (écran à 125 %…), voir `DECISIONS.md` | 30 |
| `poi.ts` | Points d'intérêt posés sur la carte | 459 |
| `couchesActives.ts` | Liste « Affiché sur la carte » : retirer indicateur, flux, organisations depuis la carte | 80 |
| `croisement.ts` (+ `croisementModel.ts`) | Vue « un pays, plusieurs indicateurs » de Classement et évolution | 230 |
| `boutonClassement.ts` | Bouton discret « Classement et évolution » de la carte du pays, entre « Chiffres » et « Liens » |
| `flux.ts` / `flux.css` | Flux de réfugiés pays à pays sur la carte (catégorie Migrations) ; dessine sur le calque des indicateurs, après eux ; données `public/data/raw/flux_refugies.json` | 160 / 15 |
| `comparateur.ts` (choix des pays, des données), `comparateurVues.ts` (mises en avant, face à face à 2, tableau à 3 ou 4), `comparateurImage.ts` (image à télécharger), `comparateurModel.ts` (règles sans DOM, testées par `test:comparateur`), `comparateurTypes.ts`, `design/comparateur.css` | Comparateur plein écran de 2 à 4 pays : encre au choix par pays, « L'essentiel », « Ma sélection » (gardée sur l'ordinateur) et thèmes, rang et année, lien vers l'évolution | ≈ 800 |
| `classement.ts` / `classementModel.ts` / `evolution.ts` / `classement.css` | Écran « Classement et évolution » (bouton du panneau Indicateurs, ou clic sur un indicateur dans Comparer ; événement `classement:ouvrir`) / logique pure / courbes d3 + tableau ; séries lues à la demande dans `public/data/raw/series/<id>.json` | 210 / 45 / 110 / 70 |
| `mapExport.ts`, `mapData.ts`, `mapLegendModel.ts`, `mapRegions.ts`, `export/` (`editeur.ts` + `.css`, `panneau.ts`, `rendu.ts`, `geometrie.ts`, `cartouches.ts`, `modele.ts`, `ui.ts`) | Éditeur d'export de la carte et PNG. Les contours sont projetés une fois par zone (`Path2D`) puis réutilisés : ne pas reprojeter à chaque dessin | 1000 |
| `countryNames.ts` | Noms français des pays et drapeaux | 74 |
| `imageCrop.ts` | Outil de recadrage d'image | 195 |

\* lignes, au 2026-10-22.

### Comment les modules se parlent

Chaque grand module expose une fonction `initXxxSystem(...)` appelée depuis `main.ts`, à laquelle
on passe des **fonctions de rappel** (callbacks : session courante, profil, fermeture des autres
panneaux, redessin…). Il n'y a pas de gestionnaire d'état central : l'état vit dans les
modules et dans le DOM. Conséquence à connaître : ajouter une fonctionnalité qui touche
plusieurs panneaux oblige à modifier `main.ts` et les `init…` concernés.

### Données : deux sources, des rôles distincts

- **Statique** (`public/data/raw/*.json`) : référentiels qui changent rarement (indicateurs
  OWID, ports, détroits, pipelines, câbles, bases militaires, villes, fleuves, zones naturelles,
  noms français, drapeaux). Modifiés par commit. Pour un indicateur : source et couverture à
  noter (voir `CONVENTIONS.md`).
- **Vivante** (Supabase) : tout ce que Martin saisit (dossiers, groupes, liens, généalogie,
  frises, POI). Modifiée depuis l'interface.

### Droits côté navigateur

Les droits sont écrits UNE fois, dans `src/design/access.ts` (`peutAjouter`, `peutEditer`, `peutAdministrer`) ; tous les modules (`dossier`, `frise`, `genealogy`, `groups`, `links`, `poi`, `search`, `indicators`, `main`) l'appellent au lieu de comparer `role === "admin"`. Dossiers, arbres et frises passent par `src/modeEdition.ts` (`peutAgir` : contenu = contributeur, moderation = modérateur, structure = administrateur), avec le masquage dans `src/design/modeEdition.css` (2026-12-31).
Le mode « éditeur » (boutons d'édition) = modérateur ou administrateur **et** mode lecture désactivé. L'onglet « Paramètres » (`src/design/parametres.ts`) n'existe que pour un administrateur ; `main.ts` n'y appelle que `majParametres()`.
Cela masque les boutons ; la protection réelle est la RLS en base (voir `BASE_DE_DONNEES.md`).

## Déploiement

À chaque push sur `main` : `.github/workflows/deploy-pages.yml` installe les dépendances
(`npm ci`), lance `npm run check:repo`, construit (`npm run build`), puis publie `dist/` sur
Pages. **Si une étape échoue, rien n'est publié.** Les autres branches et les pull requests sont
vérifiées par `.github/workflows/verify.yml`. Regarder l'onglet **Actions** du dépôt :
✔ vert = bon, ✘ rouge = on ne publie pas.

## Dirigeants (modèle)

`country_leaders` : une ligne par titulaire. `wikidata_id` identifie la personne ; `start_date`/`start_precision`/`start_verified` la prise de poste ; `photo_file` le fichier Wikimedia Commons ; `end_date` (null = en poste) garde l'historique, la fiche n'affiche que les lignes en poste. Présentation : `src/design/dirigeants.ts` (logique) et `dirigeantsCarte.ts` (fenêtre photo). Mise à jour : `scripts/dirigeants/`.

## Points faibles connus (état du 2026-10-22)

À lire avant d'embaucher ou de confier le projet à quelqu'un : ce sont les vrais chantiers de
solidité, par ordre d'importance.

1. **Presque aucun test automatisé** dans le dépôt (exceptions : la carte historique a 5 tests sur ses vraies données, lancés à chaque mise en ligne par `npm run test:historique` depuis le 2026-12-26 ; quelques tests `test:*` isolés), alors que la spécification des frises parle de
   logique « testée ». `friseModel.ts` est pur (sans DOM) et se prête bien aux tests : à
   ajouter en premier (Vitest), puis pour les règles de dates et de périodes.
2. **Migrations incomplètes** (v13–v18, v21–v23, v25 absentes) : la base ne peut pas être
   reconstruite depuis le dépôt. Voir `BASE_DE_DONNEES.md`.
3. **Très gros fichiers** : `dossier.ts` (≈ 4 500 lignes), `genealogy.ts`, `frise.ts`,
   `main.ts`, `style.css` (≈ 2 500 chacun). Difficiles à relire et à modifier sans régression.
   À découper par fonctionnalité, **sans changer le comportement**, un morceau à la fois.
4. **Règles d'accès non vérifiables depuis le dépôt** (voir `BASE_DE_DONNEES.md`).
5. **Pas de linter ni de formateur** : le style varie d'un fichier à l'autre.
6. **Poids du JavaScript** (2026-12-25) : ≈ 420 Ko pour le site + 455 Ko de bibliothèques, en deux fichiers ;
   toutes les fonctionnalités sont encore chargées à l'ouverture. Voir `chantiers/optimisation.md`.
7. **Fermeture des panneaux latéraux** : `closeOtherSidePanels()` masque les autres panneaux
   sans appeler leur propre logique de fermeture ; une sauvegarde en attente dans la fiche
   pays pourrait ne pas être enregistrée si on ouvre un autre panneau (limite signalée dans
   `docs/archive/PORT_STATUS-2026-10-02.md`, non corrigée à notre connaissance).
8. **Zones naturelles : sélection volontaire de 69 éléments majeurs** (catalogue plus large en réserve dans le script) : déserts, massifs, plateaux, plaines, bassins, deltas, vallée (contours Natural Earth) et volcans (Smithsonian) ; **forêts et fosses océaniques absentes** faute de source accessible (voir `docs/chantiers/carte.md`). Un seul chip de légende pour 9 couleurs : pas de légende par type pour l'instant.
9. **Pas de vérification visuelle automatique** (captures d'écran comparées). Les vérifications
   Playwright de la session du 2026-10-21 ont été faites à la main, non conservées.

Ce qui est **déjà solide** : TypeScript passe en mode `strict` sans aucune erreur ; le
déploiement est reproductible et bloqué en cas d'échec ; la logique des frises est isolée
dans un fichier pur.

| `chimie*.ts` | Chimie (Encyclopédie › Sciences) : `chimieModel` (logique pure, testée), `chimieDonnees` (JSON), `chimieOutil` (tableau, modes), `chimieFiche` (fenêtre flottante + édition), `chimieSvg`, `chimieDossier` (accroche), `chimie.css` ; données `public/data/chimie/elements.json` |

## Atlas d'anatomie (`src/anatomie/`)

Carte d'accès dans Encyclopédie › Sciences › Santé. `atlas.ts` (panneau), `scene3d.ts` (three.js), `lecteur.ts` (animations), `schemas.ts`. Données statiques dans `public/data/anatomie/` (modèle par système, `fiches.json`, `parcours.json`), chargées à la demande. Les fiches se modifient dans `scripts/anatomie/fiches/*.txt` puis `node scripts/anatomie/construire-fiches.mjs` ; les retouches faites sur le site vont dans `carte_fiches` (catégorie `sante-anatomie`).
