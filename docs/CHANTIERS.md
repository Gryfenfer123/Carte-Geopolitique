# Chantiers : travailler à plusieurs conversations en même temps

Martin ouvre plusieurs conversations en parallèle (une par chantier). Pour qu'elles ne se marchent
pas dessus, **chaque conversation a UN chantier** et ne touche qu'à ce qui lui appartient.

## Les chantiers

| Chantier | Contenu | Code (`src/`) | Migrations | Journal du chantier |
|---|---|---|---|---|
| `arbres` | Arbres généalogiques : fonctionnalité + remplissage des dynasties + photos | `genealogy*.ts` | `supabase/arbres/arbres_vN.sql` (continue après v60 → **arbres_v61**) | [`chantiers/arbres.md`](chantiers/arbres.md) |
| `frises` | Frises chronologiques | `frise*.ts`, `friseMulti.css` | `supabase/frises/frises_vN.sql` (commence à **frises_v1**) | [`chantiers/frises.md`](chantiers/frises.md) |
| `carte` | Carte, fonds, calques (ports, câbles…), POI, exports | `geobridge.ts`, `poi.ts`, `mapExport.ts`, `mapLegendModel.ts`, `mapRegions.ts`, `mapInsets.ts`, `mapData.ts`, `mapStyle.ts`, `mapCards.ts`, `mapScene.ts`, `mapEditor.ts`, `mapLooks.ts`, `mapBackdrop.ts`, `pngProvenance.ts` (mention sur les PNG) ; données des calques `public/data/raw/` (dont zones naturelles, `scripts/gen_natural_zones.py`) | `supabase/carte/carte_vN.sql` (**carte_v2**) | [`chantiers/carte.md`](chantiers/carte.md) |
| `historique` | Carte historique (vue par époque, curseur, territoires historiques → fiches) | `historicalMap.ts` (+ nouveaux modules `historical*.ts`) | `supabase/historique/historique_vN.sql` (**historique_v1** ; la table v20 `schema_v20.sql` lui appartient) | [`chantiers/historique.md`](chantiers/historique.md) |
| `acces` | Comptes, **rôles** (lecture seule / contributeur / éditeur / administrateur), panneau d'administration, règles d'accès en base (RLS) ; plus tard : sources, licences, ouverture au public | `src/comptes/`, nouveaux modules `access*.ts` / `admin*.ts` (+ `isAdmin()` dans `dossier.ts`, à remplacer par un contrôle de rôle) | `supabase/acces/acces_vN.sql` (**acces_v7**) | [`chantiers/acces.md`](chantiers/acces.md) |
| `groupes` | Groupes géopolitiques et liens entre pays | `groups.ts`, `links.ts`, `linkIndex.ts` | `supabase/groupes/groupes_vN.sql` (**groupes_v1**) | à créer |
| `dossiers` | Fiches pays, catégories, entrées, recherche, encyclopédie | `dossier.ts`, `sanitize.ts`, `imageCrop.ts`, `search.ts`, `encyclopedie.ts`, `countryNames.ts`, `editeur/`, `imagesTexte/`, `lectureArticle*.ts` | `supabase/dossiers/dossiers_vN.sql` (**dossiers_v1**) | à créer |
| `indicateurs` | Indicateurs chiffrés | `indicators.ts`, `public/data/raw/OWID_*.json` | `supabase/indicateurs/indicateurs_vN.sql` (**indicateurs_v1**) | [`chantiers/indicateurs.md`](chantiers/indicateurs.md) |
| `design` | **Identité visuelle de tout le site** (direction artistique « Poste de l'Atlas », thème Jour/Nuit), menu de navigation à gauche, carte du pays au clic (complète), bouton Retour du navigateur, habillage de chaque écran (dossiers, frises, arbres, panneaux) | `src/design/` (jetons, polices, composants, menu) ; habillage des autres feuilles de style **par les variables communes** (voir `DESIGN.md`) | `design_v1` à `design_v10` (« Infos clés » des pays ; **rôles et droits**, onglet Paramètres ; **dirigeants** : photos, dates ; **hymnes nationaux** ; **fiches d'éléments modifiables**) | [`chantiers/design.md`](chantiers/design.md) |
| `listes` | Listes de personnes avec photos alignées (présidents, dirigeants…), même principe que les arbres sans l'arbre | nouveaux modules `liste*.ts` (+ `liste.css`) | `supabase/listes/listes_vN.sql` (**listes_v1**, après accord de Martin) | [`chantiers/listes.md`](chantiers/listes.md) |
| `hemicycles` | Hémicycles (assemblées, sénats) : dessin, saisie, puis remplissage de tous les pays | `hemicycle*.ts`, `hemicycle.css` (branchés dans `dossier.ts`) | `supabase/hemicycles/hemicycles_vN.sql` (**hemicycles_v1**) | [`chantiers/hemicycles.md`](chantiers/hemicycles.md) |
| `comparateur` | Comparateur de pays (présentation et analyse, onglet « Salaire et dépenses ») | `comparateur*.ts`, `comparaisonSalaire*`, `niveauVie*`, `niveauMonde*`, `budgetEtats*`, `design/comparateur.css`, `scripts/comparateur/` ; données `public/data/comparateur/` | `supabase/comparateur/comparateur_vN.sql` (aucune à ce jour) | [`chantiers/comparateur.md`](chantiers/comparateur.md) |
| `favoris` | Espace « Favoris » : tableau blanc personnel (cartes de pages, liens, espaces thématiques, sauvegarde par compte) | `tableau*.ts`, `tableau.css` | `supabase/favoris/favoris_vN.sql` (**favoris_v1**) | [`chantiers/favoris.md`](chantiers/favoris.md) |
| `quiz` | Rubrique « Quiz » du menu : quiz général sur les informations du site (le quiz depuis les favoris reste au chantier `favoris`, dont elle reprend le moteur d'écran et la feuille `design/quiz.css`) | `quizGeneral*.ts` | aucune | [`chantiers/quiz.md`](chantiers/quiz.md) |
| `devises` | Comparaison de monnaies (graphique, convertisseur, actualisation quotidienne) | `devises*.ts`, `design/devises.css`, `scripts/devises/` | `supabase/devises/devises_vN.sql` | [`chantiers/devises.md`](chantiers/devises.md) |
| `unesco` | Dossier UNESCO : biens du patrimoine mondial (calque, aperçu, fiches), critères de sélection, patrimoine culturel immatériel (listes, carte, fiches) | `unesco*.ts` (`unescoModel.ts`, `unescoCarte.ts`, `unescoFiches.ts`…), `design/unesco.css`, `scripts/unesco/` ; données `public/data/raw/UNESCO_*.json`, `public/data/fiches/patrimoine*.json` | `supabase/unesco/unesco_vN.sql` (**unesco_v1**) | [`chantiers/unesco.md`](chantiers/unesco.md) |
| `images` | Demande n° 1 : remplacement des images d’origine inconnue (ponctuel) | `scripts/photos/portraits-images-v2.txt` | `supabase/images/images_vN.sql` (**images_v5**) | [`chantiers/acces.md`](chantiers/acces.md) |
| `langues` | Interface multilingue (choix de la langue, traductions) | `src/langues/`, `scripts/test-langues.mjs` | aucune | [`chantiers/langues.md`](chantiers/langues.md) |
| `plans` | Plans détaillés des grandes villes (bouton dans l'encadré d'une ville) | `src/plans/`, `scripts/test-plans.mjs` | aucune | [`chantiers/plans.md`](chantiers/plans.md) |
| `onu` | Dossier ONU : opérations de maintien de la paix (calque « casques bleus », aperçu, fiches) | `onu*.ts`, `design/onu.css`, `scripts/onu/` ; données `public/data/raw/ONU_OMP.json` | `supabase/onu/onu_vN.sql` (aucune à ce jour) | [`chantiers/onu.md`](chantiers/onu.md) |
| `optimisation` | Vitesse, fluidité, poids du site, lourdeur du code. **Transversal** : retouches ciblées dans les fichiers des autres chantiers, sans changer l'apparence. **À chaque réactivation : tout remesurer, méthode [`OPTIMISATION.md`](OPTIMISATION.md)** | `fetchAll.ts`, `autoLinkMatcher.ts`, `memoire*.ts`, `vite.config.ts` | `supabase/optimisation/optimisation_vN.sql` | [`chantiers/optimisation.md`](chantiers/optimisation.md) |
| `merveilles` | Merveilles du monde : calque et légende, photos au survol, fiches, rubriques Encyclopédie › Arts | `merveilles*.ts`, `merveilles.css`, `scripts/merveilles/` ; données `public/data/raw/MERVEILLES.json`, `public/data/fiches/merveille.json` | `supabase/merveilles/merveilles_vN.sql` (**merveilles_v1**) | [`chantiers/merveilles.md`](chantiers/merveilles.md) |
| `chimie` | Encyclopédie › Sciences › Chimie : tableau périodique interactif (118 éléments), fiches flottantes modifiables, comparaison, quiz | `chimie*.ts`, `chimie.css`, `scripts/chimie/`, `public/data/chimie/` ; `supabase/chimie/` (table `carte_fiches`, catégorie « chimie ») | `docs/chantiers/chimie.md`, `docs/sources/chimie.md` |
| `securite` | Protection du site (envoi de fichiers, liens, politique de sécurité du navigateur) | `liensSurs.ts`, `signalement/`, `sauvegarde/`, `scripts/securite/` | `supabase/securite/securite_vN.sql` (**securite_v8**) | [`chantiers/securite.md`](chantiers/securite.md) |
| `sciences` | Encyclopédie › Sciences : Sciences de la Terre (Terre, atmosphère), Chimie › centrale nucléaire, Biologie › arbre de l'évolution ; mécanique commune des schémas | `sciences/`, `seisme/`, `scripts/seisme/`, `outilScientifique*.ts`, données `public/data/sciences/` | `supabase/sciences/sciences_vN.sql` (**sciences_v1**) | [`chantiers/sciences.md`](chantiers/sciences.md) |
| `cellule` | Encyclopédie › Sciences › Biologie : structure d'une cellule (schémas animal et végétal, comparaison, animations, fiches) | `cellule/`, `scripts/cellule/` ; données `public/data/cellule/` ; une carte ajoutée dans `biologie/biologieDossier.ts` | aucune (table `carte_fiches`, catégorie « biologie-cellule ») | [`chantiers/cellule.md`](chantiers/cellule.md) |
| `volcan` | Encyclopédie › Sciences › Sciences de la Terre : structure et fonctionnement d'un volcan | `volcan/` ; données `public/data/sciences/volcan.json` ; une carte dans `sciences/terreDossier.ts` |
| `anatomie` | Atlas 3D du corps humain (Encyclopédie, Sciences, Santé) | `anatomie/`, `scripts/anatomie/` ; `public/data/anatomie/` | `supabase/anatomie/anatomie_vN.sql` (**anatomie_v1**) | [`chantiers/anatomie.md`](chantiers/anatomie.md) |
| `biologie` | Encyclopédie › Sciences › Biologie : cycle de l'eau, cycle du carbone, plaques tectoniques | `biologie/`, données `public/data/biologie/` | `supabase/biologie/biologie_vN.sql` (**biologie_v1**) | [`chantiers/biologie.md`](chantiers/biologie.md) |
| `astronomie` | Encyclopédie › Sciences › Astronomie : système solaire interactif et ses fiches | `astro/`, `astronomieDossier.ts`, `scripts/astronomie/` ; données `public/data/astronomie/` | `supabase/astronomie/astronomie_vN.sql` (**astronomie_v1**) | [`chantiers/astronomie.md`](chantiers/astronomie.md) |
| `actualites` | Liens d'articles et de posts rattachés à des pays : Encyclopédie › Relations internationales › Actualités, et fiche pays | `actualites/`, `actualitesDossier.ts` | `supabase/actualites/actualites_vN.sql` (**actualites_v1**) | [`chantiers/actualites.md`](chantiers/actualites.md) |
| `accueil` | Page d'accueil avant la carte : globe, recherche, timbres (Encyclopédie, Forum à venir, Mon compte) | `accueil/`, une couche « carte » dans `design/navHistory.ts` | aucune | [`chantiers/accueil.md`](chantiers/accueil.md) |
| `tutoriels` | Invitation à la première visite, visite générale et tutoriels par outil | `tutoriels/` | aucune | [`chantiers/tutoriels.md`](chantiers/tutoriels.md) |
| `sources` | Page « Sources » : présentation, catégories, recherche | `sources/`, `scripts/registres-sources.ts`, `sourcesImages*.ts`, `sourcesIntegrees.ts` | aucune | [`chantiers/sources.md`](chantiers/sources.md) |

Fichiers **partagés** (tout le monde peut avoir à y brancher une ligne, jamais plus) : `main.ts`,
`style.css`, `supabase.ts`, `index.html`. Pour une nouvelle fonctionnalité : un **nouveau fichier**
dans `src/` + une ligne de branchement dans `main.ts` (voir `CONVENTIONS.md` §4).
Nouveau chantier : ajouter une ligne ici ET le nom dans `scripts/check-repo.mjs`.

## Noms des migrations

- **Anciennes (v1 → v60)** : `supabase/schema_vN.sql`. Elles ont déjà été exécutées ; **on ne les renomme pas**.
- **Nouvelles** : `supabase/<chantier>/<chantier>_vN.sql`, **un compteur par chantier**
  (`arbres_v61`, `arbres_v62`… ; `frises_v1`, `frises_v2`… ; `carte_v1`…). Le nom dit tout de suite à
  quel chantier le fichier appartient. `npm run check:repo` refuse un nom mal formé ou un numéro en
  double **dans le même chantier**.
- Chaque fichier indique en en-tête son **prérequis exact** (nom de fichier, ex. « arbres_v61 exécuté »).
  Un chantier ne dépend d'un autre que s'il le dit ; sinon les chantiers s'exécutent dans n'importe
  quel ordre entre eux, **mais toujours dans l'ordre des numéros à l'intérieur d'un chantier**.
- Une migration déjà exécutée n'est jamais modifiée (on en écrit une corrective).

## Règles de départ pour chaque conversation

1. `git pull` ; lire `CLAUDE.md`, puis les dernières entrées du **journal de son chantier** (de ce fichier-ci, seulement sa ligne).
2. Dire en une phrase quel chantier on prend. Ne pas toucher aux fichiers d'un autre chantier.
3. Pour une migration : prendre le **numéro suivant dans son propre chantier**, le pousser tout de
   suite (même vide, avec l'en-tête) pour le réserver.
4. `git pull --rebase` avant chaque `git push`. Jamais `push --force`. Un conflit = s'arrêter et le dire à Martin.
5. **À CHAQUE commit qui livre quelque chose** (pas seulement à la fin) : ajouter en haut du **journal du chantier**
   une ligne datée « date — ce qui a été fait — prochaine étape » (3 lignes maximum), et mettre à jour
   `BASE_DE_DONNEES.md` (une ligne par migration), **dans le même commit**. C'est ce qui permet à la conversation de
   pilotage de savoir où en est chaque chantier. Ce n'est pas un « rapport » pour Martin : c'est un fichier du dépôt,
   à tenir même si Martin a demandé de ne pas rédiger de résumés dans le chat.
