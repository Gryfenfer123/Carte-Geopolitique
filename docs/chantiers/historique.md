# Chantier « historique » (carte historique) — journal

## Dernières nouvelles (la plus récente en haut)
- 2026-10-24 (après-midi) — **Contours calés sur la côte réelle + dates historiques exactes** (demande de Martin ; l'original reste récupérable par `git revert` ou régénération sans options). Côtes : on retire des contours ce qui est en mer (Natural Earth 1:10 m ; micro-États gardés) — `caler_cotes.py`. Dates : 420 débuts/fins d'entités avancés à leur date réelle sourcée (Wikidata CC0 + 6 événements majeurs : Verdun 843, Hugues Capet 987, Song du Sud 1127, Tang/Liang 907, Yuan 1368, Osman 1299), 86 refusées par garde-fou (trou ou hors fenêtre), dont Bagdad 1258 — `corrections_dates.py`, rapport `corrections_dates_rapport.json`. Données ≈ 22 Mo (avant 13). Vérifié : régénération complète, `verifier_donnees.py`, tests du modèle (dont Verdun 842/843), comparaisons avant/après sur images (Europe 842-843-1000, France 1500, Scandinavie 1650), `check:repo`, `build`. Non vérifié : site déployé, relecture historique des 420 corrections (méthode automatique, fenêtre ≤ intervalle entre deux instantanés), rendu sur le fond Esri à fort zoom. Sources : `docs/sources/historique.md`.
- 2026-10-24 — **Audit des frontières (lecture seule, aucune donnée modifiée)** : rapport `docs/chantiers/historique_audit_2026-10-24.md` (chevauchements, noms en retard, identifiants Wikidata partagés, superficies, comparaison Historical Basemaps / Natural Earth) + scripts `scripts/historique/audit/`. Vérifié : mesures reproductibles. Non vérifié : relecture historique cas par cas, suivi GitHub de Cliopatria. En attente des consignes de Martin.
- 2026-10-23 (soir) — **Noms français sur la carte historique** (infobulles, étiquettes, fiche, ensembles) : 1 554 noms, dont 1 210 libellés Wikidata filtrés et **344 traductions proposées par Claude à relire** (listées dans `scripts/historique/traductions_fr.json` ; la fiche l'indique). Vérifié : tests, `check:repo`, `build`, essai navigateur (étiquettes + fiche en français). Non vérifié : relecture historique des 344 traductions, site déployé. Aucune migration.
  Prochaine étape : relecture des traductions par Martin, puis couche « suzeraineté » (Saint-Empire en un bloc).
- 2026-10-23 — **Nouvelle carte historique livrée (Cliopatria, année par année, monde entier)** : remplace historical-basemaps. Données allégées dans `public/data/historique/` (13 Mo), outils dans `scripts/historique/`, crédit CC BY dans la page. Retour arrière possible : commit `a3776d7` (l'étiquette Git n'a pas pu être poussée).
  Prochaine étape : valider avec Martin l'aspect sur le site déployé (fonds de carte Esri), puis choisir entre : couche « suzeraineté » (lignes RELATION), noms français via Wikidata, ou lien territoires ↔ fiches / dirigeants des arbres (migration `historique_v1`).
- 2026-10-23 — étude des sources de données pour la carte historique (voir « Sources étudiées » ci-dessous) ; aucun code touché.
  Prochaine étape : télécharger et inspecter Cliopatria (champs, licence du fichier, liens avec les dynasties) puis décider avec Martin.
- 2026-10-23 — chantier créé (séparé de « carte » à la demande de Martin) ; journal créé ; aucun code touché. Prochaine étape : état des lieux de la carte historique actuelle et recueil de ce que Martin veut construire.

## État de départ (lu dans le code, non encore testé en ligne)
- `src/historicalMap.ts` (310 lignes) : page plein écran avec sa propre carte Leaflet, données « historical-basemaps »
  (GPL-3.0), **54 années fixes** de -123000 à 2010 (pas de curseur continu), GeoJSON chargés à la volée depuis
  raw.githubusercontent.com (« version test » validée par Martin le 2026-10-06), fond physique Esri sans frontières modernes.
- Table `schema_v20.sql` : correspondance territoire historique → fiche, conçue pour l'ancienne source OpenHistoricalMap ;
  usage actuel à vérifier.
- Prochaine migration de ce chantier : **historique_v1** (`supabase/historique/historique_v1.sql`).

## Sources étudiées (2026-10-23, lecture de pages web ; fichiers de données NON encore téléchargés ni inspectés)
Objectif de Martin : carte historique la plus fiable possible **et** interactive (voir à la tête de quel empire était un
dirigeant des arbres généalogiques, ce que cela représente sur la carte).

| Source | Ce qui est établi | Limites |
|---|---|---|
| historical-basemaps (aourednik, GPL-3.0) | Un GeoJSON par année fixe (54 dans notre version), champs NAME / SUBJECTO / PARTOF / BORDERPRECISION (1 approximatif → 3 fixé par le droit international), fond mondial. Les auteurs disent eux-mêmes : travail en cours, précision adaptée à l'échelle mondiale/continentale, à recouper avant usage académique ; sources par polygone non détaillées. | Pas d'identifiant d'entité stable ni de dates de début/fin par entité : relier à un dirigeant ou à une dynastie se ferait par le nom, à la main. Licence GPL-3.0 à examiner si les données sont copiées dans le dépôt. |
| Cliopatria (Seshat, Bennett et al., *Scientific Data* 2025) | Plus de 1 600–1 800 entités politiques, monde entier, 3400 av. J.-C. → 2024, GeoJSON, relecture par experts (procédure Seshat), publié sur Zenodo en CC BY 4.0 (v0.0.1, 49,2 Mo ; une version plus récente existe). Entités avec dates ; certaines liées aux pages Seshat (dirigeants, événements). | Champs exacts, qualité réelle et liens vers Wikipedia/Wikidata **non vérifiés** (pages GitHub et PMC non lues). Les auteurs reconnaissent des inexactitudes possibles. Pas de pas de temps régulier. |
| OpenHistoricalMap | Base communautaire avec vraie continuité par date ; statistiques de couverture publiques. | Jugée « incomplète niveau frontière » par Martin le 2026-10-06 ; couverture réelle non chiffrée dans ce qui a été lu. |
| Euratlas | Très précis. | Europe seulement, payant (160 € par siècle) — écarté le 2026-10-06. |

Pas étudiés pour l'instant : CShapes (frontières 1886–aujourd'hui), GeaCron (propriétaire), Chronas, Wikidata (liens dirigeants ↔ États).

## Livraison du 2026-10-23 : carte historique Cliopatria

**Ce qui existe maintenant**
- Page « Vue historique » : curseur de -3400 à 2024 (année par année), saisie directe de l'année (négatif = avant J.-C.), boutons ±1 / ±10 / ±100,
  lecture automatique (1 à 100 ans par seconde), zones prédéfinies (Monde, Europe, Méditerranée et Proche-Orient, Afrique, Asie, Amériques).
- Survol : nom du territoire et de son ensemble ; l'ensemble entier (ex. Empire espagnol) se surligne. Clic : fiche (période de validité du
  tracé, superficie, liens Wikipédia et Wikidata). Noms des territoires assez grands posés sur la carte, sans chevauchement.
- Couleur = par ensemble (champ `MemberOf` de la source, ex. « Holy Roman Empire »), sinon par entité ; stable à toutes les époques.
- Chargement à la demande : index (0,49 Mo, 0,14 Mo compressé) + morceaux de ~0,45 Mo ; toutes les données = 13 Mo (3,6 Mo compressés).

**Vérifié** (build de production servi en local, vrai navigateur Chromium, sans accès aux fonds de carte Esri) : `check:repo` et `build` passent ;
`scripts/historique/tester-modele.mjs` (logique pure sur les vraies données : 5 425 années toutes non vides, cas Han/Rome/Mongols/Ming/Ottomans/
Qing/Allemagne 1914 présents au bon moment, décodage des 10 018 tracés) ; `verifier_donnees.py` (0 polygone invalide ; recouvrement moyen 99 % avec
les contours d'origine sur 1 500 lignes, le plus faible ≈ 85 % sur de minuscules territoires) ; ouverture/fermeture, survol, clic, fiche, boutons,
clavier, bornes (999999 → 2024, -99999 → -3400, champ vide ignoré), lecture/pause, 100 ans/s sans blocage, affichage mobile 390 px, aucune erreur JS
(hors ressources externes inaccessibles). Rapidité : 20–400 ms par année, 42 Mo de mémoire JS.

**Non vérifié**
- L'apparence avec le vrai fond de carte physique Esri (inaccessible depuis l'environnement de travail ; l'adresse des tuiles est inchangée).
- Le site déployé sur GitHub Pages (onglet Actions à contrôler après le push).
- La précision historique des tracés : on reprend la source telle quelle (voir `public/data/historique/SOURCE.md`), aucun contrôle par un historien.

**Limites connues, à dire à Martin**
- Un tracé vaut pour une **période** (médiane 8 ans, de 1 à plus de 900 ans) : la carte ne change que quand une entité change de tracé.
- Cliopatria ne couvre que les **entités politiques** : les régions sans État cartographié restent vides (ex. Amérique du Nord avant la colonisation).
- Le Saint-Empire n'apparaît pas comme un seul bloc : seul le sous-ensemble « Holy Roman Empire Minor States » est son membre dans la source ;
  la suzeraineté sur les électorats, duchés, etc. est codée dans des lignes de type RELATION (alliance, vassalité, union personnelle), écartées pour l'instant.
- Noms en anglais (ceux de la source). Les identifiants Wikidata permettront d'obtenir des noms français.
- Année 0 : présente dans la source (45 lignes la contiennent), affichée telle quelle ; convention exacte pour les années avant J.-C. non précisée par la source.
- Les couleurs sont tirées d'un code de hachage du nom : deux voisins peuvent parfois avoir des teintes proches.
- Tracés simplifiés : au zoom maximal (8), les contours sont visiblement moins fins que la réalité (précision ≈ 1 km).

**Autres constats**
- La table de la migration `schema_v20` (correspondance territoire → fiche, clé = nom OpenHistoricalMap) n'est lue par aucun code actuel ; elle sera
  remplacée par une table clé = identifiant Wikidata quand on branchera territoires ↔ fiches (`historique_v1`, pas encore écrite).
- `leaflet.vectorgrid` (package.json) et `src/leaflet-vectorgrid.d.ts` ne servaient plus à rien avant ce chantier (reste de la v1 OpenHistoricalMap) : à
  retirer par un commit dédié (fichiers partagés, non touchés ici).
- Le dépôt n'accepte pas l'envoi d'étiquettes Git depuis l'environnement de travail (retour arrière = commit `a3776d7`).

## Pistes pour la suite (rien n'est décidé, à voir avec Martin)
1. **Lien territoires ↔ dossiers** : table `historique_v1` (identifiant Wikidata ↔ entrée de dossier), clic « ouvrir la fiche » dans la vue historique.
2. **Dirigeants des arbres ↔ carte** : table « membre ↔ entité, de telle année à telle année » (sourcée, saisie ou pré-remplie à relire), bouton « voir sur la
   carte » depuis un membre d'arbre, liste des dirigeants depuis un territoire.
3. **Couche suzeraineté** (lignes RELATION : vassalités, alliances, unions personnelles) pour montrer les empires qui dépassent leurs membres directs.
4. **Noms français** via Wikidata (identifiants déjà dans les données).
5. Fond de carte et habillage à revoir avec le fond Esri réel.

## Journal — 2026-10-27 : registre des dates
- Dates Wikidata brutes versionnées, générateur de registre ajouté, `corrections_dates_wikidata.txt` régénéré (599 lignes retenues, dont environ 500 appliquées après garde-fous).
- Données de la carte régénérées (livrées au commit suivant) : 503 corrections de dates appliquées, 109 refusées par les garde-fous ; 12 064 lignes, 22,5 Mo. Tests du modèle OK.
- Reste : 1 179 divergences à arbitrer, changements de forme internes à sourcer un par un.

## Journal — 2026-10-28 : dates plus nombreuses
- Fenêtre de dates assouplie (`SOUPLESSE = 2` dans `corrections_dates.py`), règle des identifiants Wikidata partagés, Wikipédia (infobox) en secours : environ 600 dates de naissance/disparition appliquées (503 la veille).
- Données de la carte régénérées : 602 corrections appliquées, 108 refusées par les garde-fous ; tests du modèle OK.
- Reste : environ 940 divergences (autre entité probable), environ 900 territoires sans date sourcée, changements de forme internes.
- Fiche d'une zone : nouvelle ligne « Existe sur la carte : depuis 1963 (…) » (période de l'entité entière, `periodeEntite` / `formatExistence`) ; l'ancienne ligne devient « Ce contour (cette forme) vaut pour : … » pour ne plus être lue comme une date d'indépendance (cas de l'Algérie, « 2024 » = dernier relevé de forme).

## Journal — 2026-10-28 (suite) : carte à partir de -700, Algérie et recouvrements
- **Début de la carte à -700** (demande de Martin) : curseur de -700 à 2024 (`ANNEE_MIN`), `preparer_cliopatria.py --debut -700` écarte 155 lignes plus anciennes. **Sauvegarde des données complètes (-3400 à 2024)** : branche GitHub `sauvegarde-historique-donnees-completes` (commit 786c201) ; pour tout remettre : `--debut -3400` (défaut) et `ANNEE_MIN = -3400`.
- **Algérie recouverte par la France (capture de Martin)** : la Ve République avait un contour 1961-2023 de 3,03 M km² contenant l'Algérie (2,32 M km²) ; celui de 2024 (0,68 M km²) est juste. Nouveau module `corrections_formes.py` + règles sourcées `corrections_formes_manuelles.json` : on RETIRE du contour de l'ancien maître la zone de l'État indépendant, seulement pendant les années où les deux existent. 6 règles : Algérie/France, Afrique orientale britannique (Kenya, Ouganda, Zambie, Malawi, Botswana, Lesotho, Rhodésie), Empire colonial britannique (Guyana, Salomon), Royaume-Uni (Oman, Émirats), Antilles néerlandaises (Suriname), Gold Coast (Ghana). Rapport : `corrections_formes_rapport.json`.
- Audit complet des chevauchements (2026-10-28, hors dépôt) : 72 paires récentes ; les autres sont des conventions (zones d'occupation, unions, revendications) et ne sont pas touchées sans décision de Martin.

## Journal — 2026-10-30 : frontières plus proches des côtes 
- `Cote.combler` (`caler_cotes.py`) : la terre située à moins de d degrés de la forme ET de la côte (d de 0,02° à 0,12° selon la taille de la forme) est ajoutée, mais seulement si elle touche la forme (aucun saut de détroit) ; rien n'est ajouté à l'intérieur des terres. Option `--sans-comblage` pour comparer. Bandes côtières mises en cache (premier essai trop lent : plus d'1 h 30 sans finir). Essai visuel (Adriatique 1279) : la côte dalmate se remplit.
- Données régénérées avec cette option : 25,6 Mo (22,5 avant), 55 morceaux, 11 922 lignes, 0 polygone invalide, tests du modèle OK. Contrôle visuel avant/après : côte dalmate (1279) et îles britanniques (1500) mieux suivies. Non vérifié : les autres régions, une par une.
- `preparer_cliopatria.py` : calcul des tracés **reprenable** (fichier `_reprise.jsonl` dans le dossier de sortie, supprimé à la fin) et progression affichée ; la machine de travail s'était arrêtée à 11 000/11 922 tracés.

## Journal — 2026-10-30 (suite) : chevauchements, fond de carte
- **Audit et tri des chevauchements** (demande de Martin : « supprime tout ce qui n'est pas justifié par un territoire contesté »). Trois audits successifs (`scripts/historique/audit/a3` puis `a4`, le second sur les contours corrigés) : 179 paires au départ (contours bruts), puis de nouvelles paires apparues avec les corrections de dates (un État qui naît plus tôt se pose sur l'ancien). Chaque paire a **une décision écrite** (garder / retirer, motif, sources, contrôle des dates Wikidata) : `scripts/historique/chevauchements_decisions.json`, version lisible `docs/sources/historique_chevauchements.csv` (**449 décisions : 426 zones retirées, 23 chevauchements conservés** — occupations, guerres, revendications, 2 non tranchés).
- Première série (181 décisions) classée **à la main**, paire par paire (anciens maîtres après indépendance, formes périmées, États vassaux, doublons, ensembles « parapluie »). Séries suivantes **automatiques** avec une règle unique écrite dans chaque ligne : *relais* (l'ancien disparaît quand le nouveau naît : nouveau dès l'année D, ancien jusqu'à D-1), *ensemble/partie* (le petit contour est retiré au grand), *frontière* (bande commune retirée au plus ancien, signalée « à contre-vérifier »).
- `corrections_formes.py` : règles lues dans les décisions (`regles_depuis_decisions`), fenêtre d'années optionnelle, suppression d'une ligne entièrement recouverte (> 98,5 %), seuil « petit contour » (≥ 10 % du petit recouvert) pour les enclaves (Crète, Monaco, Palau…). Option `--arret-apres-formes` du préparateur : écrit les contours corrigés sans calage côtier, pour refaire l'audit en 30 s.
- **Résultat vérifié** : audit après coupes → il ne reste que les chevauchements conservés (recouvrement ≥ 15 % du plus petit contour). **Non traités** : 107 paires où le plus petit contour est recouvert à moins de 15 % (listées dans `scripts/historique/audit/chevauchements_non_traites.json`).
- **Limites** : le classement automatique n'a pas été relu pied à pied (les liens Wikipédia/Wikidata de chaque paire sont dans le CSV pour le faire) ; 19 lignes ont une date Wikidata « non confirmée » (identifiant Wikidata de l'État moderne, ex. Italie 1861) ; le contour d'un État à sa naissance est celui de son premier instantané (précision de forme non cherchée).
- **Fond de carte** : nouveau module `historiqueFonds.ts` — « Relief sombre » (NASA Blue Marble, relief + fonds marins, filtre d'assombrissement léger (luminosité 0,88 ; 0,62 jugé trop sombre par Martin le 2026-10-31)) par défaut, « Satellite sombre » (Esri) et l'ancien « Physique clair » au choix. Essai comparatif fait dans le navigateur (le fond gris sombre Esri écrit les noms de pays modernes : écarté).

## 2026-10-31 — îles sourcées 
- Nouveau module `scripts/historique/iles.py` + `iles_manuelles.json` : ajoute des îles que Cliopatria ne dessine pas, avec le même nom d'État (même couleur), sans jamais chevaucher une autre ligne. Règles sourcées : Arctique canadien 1880, Tahiti-Moorea 1880, Dodécanèse (Italie 1912, Grèce 1947), Svalbard 1925. Sources lues : Britannica, Storting, archives canadiennes, Hérodote.net.
- Données régénérées (12 502 lignes, 10 109 tracés) ; tests, vérification des données, check:repo et build passent ; aucun chevauchement nouveau avec les îles (audit à 15 %).
- **Non vérifié** : rendu visuel sur le site en ligne ; trou Tahiti 1940-1944 (Vichy exclu, non sourcé) ; autres archipels (Polynésie hors Tahiti, Aléoutiennes, Galápagos…) en attente de dates sourcées.

## 2026-11-01 — retours de Martin (précision des côtes/lacs, Monaco) 
- Retour : contours qui ne suivent pas les rives des Grands Lacs ni les côtes (Svalbard) ; fond encore trop sombre ; « Troisième Reich autour de Monaco ».
- Monaco : 3 carrés de ≈ 45 km² « Nazi Germany » (1936-1943) de Cliopatria sont à ≈ 20 km à l'ouest de Monaco ; règle de retrait dans `parties_retirees.json` (appliquée à la prochaine régénération).
- Précision : `Cote` sait maintenant traiter les grands lacs (Natural Earth 10 m) comme de l'eau ; réglages de simplification rendus paramétrables. Activé et régénéré le 2026-11-01 :
- Contours plus fins : simplification max 0,03° (avant 0,08°), coordonnées au 0,005° (échelle 200, lue dans `index.json` champ `echelle`), côte Natural Earth moins simplifiée, comblage des liserés jusqu'à 0,15° le long des côtes ET des rives des lacs ≥ 1 000 km². Données ×2,2 (59 Mo, 126 morceaux).
- Mesure sur 5 cas (États-Unis 1900, Canada 1950, Norvège 1950, Russie 1900, Italie 1930) : surface de forme en pleine eau divisée par 3,5 à 10 (ex. Russie 32,6 → 2,8 deg², Canada 28,1 → 4,2).
- Audit a5 (`audit/a5_chevauchements_donnees.py`, 2 317 paires >0,005 deg²) vs ancienne version (3 293) : recouvrements >0,1 deg² passés de 557 à 168 ; les 6 nouveaux >0,1 sont des lisières ≤ 0,16 deg² (Paraguay/Brésil, Zambie/Rhodésie, Khazarie/Magyars…).
- Fond : remplacé le soir du 2026-11-01 par un fond unique Esri World_Ocean_Base (voir DECISIONS).

**Non vérifié** (2026-11-01) : rendu visuel en ligne (rives des Grands Lacs, Svalbard) ; les frontières terrestres restent celles de Cliopatria (aucune source pour les corriger) ; lisières ≤ 0,16 deg² pas relues ; recouvrement de l'Arctique canadien avec le contour principal de l'Empire britannique (même nom, même couleur).

## 2026-11-02 — grand correctif côtes / îles
- Demande de Martin : contours collés à la côte et aux îles partout (les zones montrées n'étaient que des exemples).
- Côte : GSHHG 2.3.7 pleine résolution (lacs ≥ 100 km² en eau), convertie par `gshhg_vers_terres.py` ; ajustement par cases de 5° avec 3 niveaux de détail.
- Îles : nouveau module `iles_completees.py` (364 884 îles complétées, voir `iles_completees_rapport.json`).
- Données régénérées : 12 501 lignes, 10 100 tracés, 160 morceaux (75 Mo). Tests, vérification des données OK ; audit a5 : 2 265 paires > 0,005 deg² (avant : 2 317).
- Régénération ≈ 4 h, reprise possible (`_reprise.jsonl`) ; piège : un processus tué par manque de mémoire fige le calcul → relancer (la reprise est conservée).
- **Non vérifié** : rendu visuel en ligne (Grands Lacs, Canada, Svalbard, François-Joseph) ; plausibilité îlot par îlot.

## 2026-11-03 — bug de la côte (bande vide) et lacs dans les pays
- Retour de Martin : gros trou au milieu de la carte, frontières grossières, lacs traités « comme s'ils n'étaient pas dans les pays ».
- Cause 1 : `gshhg_vers_terres.py` ne déroulait pas les longitudes 0-360 de l'Eurasie → polygone tordu, terre absente de 40° à 49° N sur toute la carte (déployé le 2026-11-02). Corrigé (`np.unwrap`).
- Cause 2 : choix de Martin « lacs dans les pays » → lacs ≥ 500 km² complétés par le nouveau module `lacs_completes.py` (6 106 morceaux, 2 100 lignes) ; la Caspienne reste de l'eau.
- Données régénérées : 12 541 lignes, 10 261 tracés, 167 morceaux. Tests et vérification OK ; audit a5 : 2 220 paires > 0,005 deg² (2 265 avant).
- Leçon : dessiner la carte (`/tmp`-script de rendu) avant de publier ; les tests de structure ne voient pas un trou.
- **Non vérifié** : rendu en ligne ; frontières dans les lacs = approximation ; reste des bords en escalier d'origine Cliopatria ailleurs que sur les lacs.

## 2026-11-12 — Couleurs par famille (livraison 1)
- Nouveau : `scripts/historique/construire_familles.py` (+ `familles/`), `public/data/historique/couleurs.json`, `src/historiqueCouleurs.ts`.
- 2 familles actives sur 44 prévues (sources lues) ; surbrillance au survol par famille ; mention dans la fiche ; fond relief Esri (non vérifié visuellement).
- À faire : sourcer les 42 autres familles, légende des familles, comparaison de deux dates, fiche d'État propre.

## 2026-12-26 — Couleurs : une base de teinte par lignée (livraison 2)
- **Demande de Martin (2026-12-25)** : « le royaume des Francs, la IIIe République puis la Ve gardent la même base de couleur ; des variations pour les changements de régime, mais on ne passe pas du orange au bleu ».
- **Fait** : 14 familles actives au lieu de 2 — Rome et Byzance, Mongols (déjà là) + France (18 États), Russie, Ottomans-Turquie, Égypte, Angleterre-Royaume-Uni, Espagne, Japon, Chine (19), Perse-Iran, Prusse-Allemagne, Habsbourg-Autriche, Saint-Empire. Chaque famille a une teinte de base (couleurs OKLCH) ; chaque État, ou ensemble Cliopatria listé, reçoit une variante proche (teinte ± 10°, clarté et intensité décalées) ; la teinte reste dans une bande ≤ 25° dans toutes les familles et deux régimes qui se suivent (à ≤ 5 ans) ont toujours des nuances distinctes (distance OKLab ≥ 0,058).
- **Couleur par État ET par ensemble du moment** (`couleurs.json` version 2 : une couleur par État, plus des exceptions « État|ensemble » quand Cliopatria le range ailleurs à d'autres dates) : une colonie ou un vassal prend la nuance de son ensemble à cette date (ex. l'Algérie en 1900 a la couleur de la France ; la Suisse n'a celle du Saint-Empire que tant que Cliopatria l'y range).
- **Survol** : la surbrillance de famille garde maintenant les nuances de chaque État (avant, elle les écrasait en une seule couleur).
- **Sources** : les 12 nouvelles familles avaient été préparées le 2026-12-25 avant lecture ; **toutes ont été revérifiées page par page le 2026-12-26** (77 sources ouvertes, constat contrôlé). Corrigé : titres et auteurs, dates, formulations trop fortes. Abandonnées car illisibles ou contrôle impossible : Linz (aei.pitt.edu, accès refusé), Britannica « Spain » (lien invalide), Harvard UP (Judson) et Colorado « Austria-Hungary » (robots), Portsmouth (Joyce) et Stanford (Jameson) (redirections circulaires), BYU (article de revue sur la civilisation slave orientale, jugé trop faible). Le registre `docs/sources/historique_familles.md` est maintenant **généré** depuis `familles.json` (`familles/generer_doc_sources.py`) ; le programme de couleurs et le test refusent une famille sans source universitaire + ouvrage de référence.
- **Paquet 3 — Asie et Moyen-Orient ancien** : Sultanat de Delhi (4 sources), Corée (4 ; Silla → Silla unifié → Koryo → Choson → Empire coréen → les deux Corées), Khmers et Cambodge (5), Siam et Thaïlande (4), Birmanie (4 ; Pagan, Ava, Toungoo, Konbaung, Birmanie, Myanmar), dynasties du Magadha (5 ; Haryanka, Shishunaga, Nanda, Maurya, Shunga), Califats (5 ; Rashidun, Omeyyades, Abbassides), Seldjoukides (4), Horde d'Or et héritiers (4 ; Crimée, Kazan, Astrakhan, Sibir, Nogaïs). Passage de 26 à 35 familles actives (189 sources). Toutes les pages retenues ont été ouvertes et contrôlées le 2026-12-26. Non retenues : les pages qui n'ont pas pu être ouvertes (thèse de Waikato, thèse de l'Open University, recension UC Press sur les Türks) ou qui ne disaient pas ce que je cherchais (page web de Harvard Ukrainian Studies : le PDF de l'article, lui, le dit). Réserves notées au registre : le mémoire de l'Université de Washington donne 1784 dans son texte pour la dynastie Chakri (1782 dans sa chronologie et chez EBSCO : 1782 retenu) ; la page Gale sur le Cambodge date l'indépendance autrement qu'EBSCO (seules 1431 et 1863 retenues) ; aucune source lue ne nomme l'Empire coréen de 1897 (rangé dans la lignée parce que toutes datent la dynastie Yi de 1392 à 1910).
- **Paquet 4 — Amérique latine et Maroc** : Brésil (4 sources ; Empire, République, ère Vargas, régime militaire), Colombie (5 ; Grande Colombie → Nouvelle-Grenade → Confédération grenadine → États-Unis de Colombie → Colombie), Maroc (7 ; Idrissides, Almoravides, Almohades, Mérinides, Wattassides, Saadiens, Alaouites), Argentine (4 ; Río de la Plata, Confédération, État de Buenos Aires, République), Mexique (6 ; Empire d'Iturbide, république fédérale, centralisme, Second Empire, république restaurée). Passage de 35 à 40 familles actives (215 sources). Toutes les pages retenues ont été ouvertes et contrôlées le 2026-12-26 ; les phrases du registre ont été relues une à une et ramenées à ce que la page dit réellement (retiré : « Mohammed VI », « Séville 1172 », « Fès » pris par les Alaouites, les auteurs d'entrées dont le nom n'était pas confirmé, etc.). Réserves notées au registre : pour l'Argentine, aucune source lue ne nomme « Río de la Plata » ni ne date la « République argentine » (le découpage 1831-1929 / 1930-2024 de Cliopatria ne sert qu'à regrouper les couleurs) ; pour le Mexique, la seule source universitaire ouverte est le cours de langue de l'Université du Kansas (les pages de Pittsburgh et d'Arlington n'ont pas pu être ouvertes) ; pour la Colombie, le nom « République de Colombie » est daté de 1886 par la source, de 1866 par Cliopatria.
- **Exclus (couleur propre, raison au registre)** : Rus' de Kiev, République russe (1917), Tripolitaine ottomane, RDA, Confédération germanique, Royaume mède, Empire de Chine (1915-16), Yuan (reste mongol), Royaume d'Écosse, Denmark-England ; dynasties du Nord, Cinq Dynasties, Liao, Jin, Xia, Ming du Sud : pas regroupées pour l'instant. **Paquet 3** — exclus : Khmers rouges, Funan et Chenla (continuité avec l'empire khmer non établie par les sources lues), royaume môn de Hanthawaddy, dynastie Kanva, entité mixte Abbassides/Bouyides (947-969), Horde Blanche, Horde Bleue, Khanat kazakh. **Pas encore sourcés** : les khaganats turcs (Göktürks : aucune source universitaire ouverte pour l'instant) et la Yougoslavie ; restent aussi l'Éthiopie, l'Afrique de l'Ouest et le Congo. **Paquet 4** — exclus : l'entité « New Granada » (1811-1818, avant la Grande Colombie : aucune source lue ne la rattache à la suite) ; les intermèdes du tableau de Kennesaw sur le Maroc (domination fatimide puis omeyyade avant 1040, intermède idrisside 1465-1471, intermède Dila'i 1659-1663).
- **Outils** : `scripts/historique/construire_familles.py` (réécrit : fichier de sortie stable, identique d'une exécution à l'autre), `apercu_couleurs.py` (images de contrôle), `tester-couleurs.mjs` (logique du site sur les vraies données : couverture des 12 541 lignes, bande de teintes, successeurs distincts, cas France IIIe/Ve/Vichy/Afrique française, Suisse, sources et registre).
- **Vérifié** (2026-12-26) : `node scripts/historique/tester-couleurs.mjs` et `tester-modele.mjs` passent ; `npm run check:repo` et `npm run build` passent ; aperçus dessinés hors ligne (bandeau France, Chine, Japon, carte d'Europe 1900/1550/1941) relus à l'œil.
- **Non vérifié** : rendu sur le site en ligne (couleurs sur la vraie carte, fond relief Esri jamais vu depuis l'environnement de travail) ; relecture des 71 exceptions « État|ensemble » une par une ; les 29 familles restantes ; légende des familles.
- **Limites connues** : un État a une seule nuance par ensemble du moment ; le rattachement des colonies et vassaux est celui de Cliopatria ; République de Chine et République populaire de Chine partagent une base (convention de couleur, aucune position sur Taïwan) ; « Bourbon Kingdom of France » (Cliopatria) couvre 1815-1848.
- **Prochaines étapes (ordre de Martin)** : légende des familles (nouveau module `historiqueLegende.ts`) ; sourcer les 29 familles restantes ; comparaison de deux dates côte à côte ; fiche d'État propre (frises, personnes, arbres, carte) à la place des liens Wikipédia/Wikidata de Cliopatria.

## 2026-12-26 (nuit) — Couleurs : familles restantes (livraison 3, en cours)
- **Demande de Martin (2026-12-26, 01 h 19)** : « Termine les couleurs », puis outil de comparaison de deux cartes (mêmes pays à deux dates, deux pays, deux régions), puis outil de fiche d'État. Martin dort : j'enchaîne, paquet par paquet, en publiant à chaque paquet.
- **Paquet 1 — Europe du Nord et de l'Ouest** : Portugal (8 sources), Pays-Bas (6), Suède (6), Danemark (6), Norvège (5). Toutes les pages ont été ouvertes et contrôlées le 2026-12-26 ; passage de 14 à 19 familles actives (108 sources). Exclu : Union de Kalmar (trois royaumes sous une couronne : couleur propre, voir registre). Les ensembles « Portuguese Empire », « Dutch Republic », « Batavian Republic », « Netherlands » et « Kingdom of Denmark » sont membres : leurs colonies prennent la nuance de la lignée.
- **Paquet 2 — Europe centrale, Balkans, Italie** : Pologne (9 sources ; Piast, Jagellons, République des Deux Nations, duché de Varsovie, IIe République, Pologne actuelle), Hongrie (6), Grèce (6), Bulgarie (4), Roumanie (4), et deux **nouvelles familles** : Italie (7 ; Sardaigne → royaume d'Italie → République) et Tchéquie (6 ; Bohême → Tchécoslovaquie → République tchèque). Passage de 19 à 26 familles actives (150 sources). Toutes les pages ont été ouvertes et contrôlées le 2026-12-26 ; quand une page ne confirme pas ce que je cherchais (Pitt : pas d'année de couronnement ; Glasgow : pas de « République populaire » ; Gale « Bulgarie » : dates du Premier Empire 839–927 ; notice Karolinum : royaume de Bohême « au IXe siècle »), seul le point confirmé est retenu et la réserve est notée dans le registre.
- **Exclus (couleur propre, raison au registre)** : grand-duché de Lituanie (avant 1449), duchés piasts du morcellement, Royaume de Hongrie orientale, Haute-Hongrie, Nationalistes hongrois, Ancienne Grande-Bulgarie, Bulgarie de la Volga, République italienne (1803-1813), Grande-Moravie. **Pas encore sourcée** : la Yougoslavie (continuité Serbie-Yougoslavie-Serbie-et-Monténégro disputée : on n'écrit rien tant qu'il n'y a pas de convention nette).
- **Vérifié (paquet 2, 2026-12-26)** : `tester-couleurs.mjs` (26 familles, 12 541 lignes, 1 580 entrées de couleur) ; aperçus dessinés de l'Europe centrale et des Balkans en 1500, 1650, 1900 et 1960 relus à l'œil (Pologne-Lituanie d'une seule teinte de 1450 à 1793, Hongrie, Bohême, Italie, Grèce, Bulgarie, Roumanie cohérentes).


- **Correction du calcul des couleurs (2026-12-26, nuit)** : le test « bande de teintes » a signalé 32° d'écart pour la famille de la Pologne après le nouveau tirage global des teintes (limite 30°) : une couleur très saturée, écrêtée à l'affichage, dérivait en teinte. `construire_familles.py` écarte désormais toute variante dont la teinte AFFICHÉE s'éloigne de plus de 13° de celle de la base de la famille (donc ≤ 26° entre deux États d'une même famille).
- **Vérifié (paquet 3, 2026-12-26)** : `tester-couleurs.mjs` (35 familles actives, 12 541 lignes, 1 579 entrées de couleur) ; aperçus dessinés de l'Asie en 1100 et 1500 relus à l'œil (Corée, Khmers, Siam, Birmanie, Seldjoukides et Delhi cohérents d'une date à l'autre).
- **Vérifié (paquet 4, 2026-12-26)** : `tester-couleurs.mjs` (40 familles actives, 12 541 lignes, 1 579 entrées de couleur) ; aperçus dessinés de l'Amérique du Sud en 1850 et 1900 et du Maghreb en 1100 et 1600 relus à l'œil (Brésil vert, Argentine bleue, Colombie orange d'une date à l'autre ; Almoravides en 1100 et Saadiens en 1600 de la même teinte).
- **Non vérifié (livraison 3 en cours)** : rendu sur le site en ligne (fond relief Esri jamais vu depuis l'environnement de travail) ; résultat du déploiement du dernier paquet ; relecture des 67 exceptions « État|ensemble » une par une ; familles encore non sourcées (voir « Pas encore sourcés » ci-dessus).

## 2026-12-26 — Outil « Comparer deux cartes » (livraison 4)
- **Demande de Martin (2026-12-26)** : développer l'outil de comparaison avec « la possibilité de comparer des pays (un même pays aussi), des régions géographiques, etc. ».
- **Ce qu'il fait** : bouton « ⇄ Comparer » dans la barre de la carte historique → deux cartes côte à côte (l'une sous l'autre sur petit écran), chacune avec sa date (curseur, saisie, boutons −100 / −10 / −1 / +1 / +10 / +100) et son lieu (liste de 20 régions, ou recherche d'un pays, d'une lignée, d'un ensemble ou d'un État, avec ou sans accents, en français ou en nom d'origine). Réglages : cartes liées, même échelle réelle (km), indépendantes ; « Mêmes dates » ; « Inverser A et B » ; clic sur un territoire = fiche rapide (nom, famille de couleurs, existence, contour, superficie) ; Échap et bouton Retour du navigateur ferment l'outil.
- **Décisions** (détail dans `docs/DECISIONS.md`) : départ en « liées », passage automatique à « même échelle réelle » quand on choisit deux lieux différents, nom du lieu écrit « Cadrage : … » et effacé au premier déplacement à la main, aucun « cœur de pays » inventé (conseil de chercher un État précis pour les empires d'outre-mer).
- **Défaut trouvé et corrigé pendant les essais en vrai navigateur** : en mode « même échelle réelle », une carte dont la zone n'avait jamais été choisie imposait l'échelle du monde à l'autre ; seules les zones choisies comptent maintenant.
- **Vérifié (2026-12-26)** : `node scripts/historique/tester-comparaison.mjs` — zones bien placées (villes connues dedans), mathématiques de l'échelle réelle (mêmes mètres par pixel à 58,8° N et 44,9° N), dates par défaut, recherche, chaque territoire de la carte dans une seule unité, cadrages (Paris, Stockholm et Helsinki, Rome, Rabat, métropole française en 1900), étiquettes sans chevauchement, description des 12 541 territoires ; le test échoue bien quand on casse volontairement quatre calculs dans une copie. Essais en vrai navigateur (Chrome sans interface sur le serveur de développement, sans les tuiles du fond relief et avec une fausse base de données) : liaison des cartes (glisser, molette, zone choisie), dates liées ou non, même échelle réelle, deux pays différents, même pays à deux dates, État précis, effacement du nom au déplacement, clic sur un territoire, inversion, Échap, bouton Retour, focus rendu au bouton ; affichage relu à l'œil en 1 500, 600 et 390 px de large, thèmes Jour et Nuit.
- **Non vérifié** : rendu sur le site en ligne (fond relief Esri jamais vu depuis l'environnement de travail) ; gestes tactiles sur téléphone (pincer pour zoomer avec deux cartes liées) ; fluidité sur un ordinateur lent (deux cartes à dessiner) ; résultat du déploiement.
