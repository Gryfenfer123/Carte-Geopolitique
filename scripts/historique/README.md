# Outils de la carte historique (chantier « historique »)

Données source : Cliopatria v0.2.1 (CC BY 4.0), voir `public/data/historique/SOURCE.md`.

| Fichier | Rôle |
|---|---|
| `preparer_cliopatria.py` | Transforme le fichier Cliopatria (172 Mo) en `public/data/historique/` (≈ 22 Mo : un index + une cinquantaine de morceaux de tracés). Format décrit en tête du script. |
| `caler_cotes.py` | Retire des contours ce qui est en pleine mer (trait de côte Natural Earth, option `--terres`). |
| `corrections_dates.py` + `corrections_dates_manuelles.json` + `corrections_dates_wikidata.txt` | Avance les débuts/fins d'entités à leur date historique sourcée (garde-fous : fenêtre entre deux instantanés, pas de trou, pas de doublon). Rapport : `corrections_dates_rapport.json`. |
| `audit/` | Mesures de l'audit des frontières (lecture seule) ; résultats : `docs/chantiers/historique_audit_2026-10-24.md`. |
| `verifier_donnees.py` | Contrôle la structure des fichiers produits et, si on lui donne le fichier d'origine, la fidélité des contours (recouvrement). |
| `construire_noms_fr.py` | Construit `noms_fr.json` (noms français) à partir de `wikidata_fr_brut.json` (libellés Wikidata récupérés le 2026-10-23, positions = index dans `index.json`). **Plus rejouable tel quel** : il attend l'ancien index de 1 590 noms alors que l'index actuel en a 1 558 (régénéré avec `--debut -700`) ; `noms_fr.json` publié est correct (clés = noms), et les corrections se font par `corrections_noms_fr.json` et de `traductions_fr.json` (propositions à relire). Liste `EXCLUS` = libellés Wikidata hors-sujet. |
| `tester-modele.mjs` | Teste `src/historiqueModel.ts` sur les vraies données (Node 22.18+ : `node scripts/historique/tester-modele.mjs`). |
| `corrections_liens.json` + `appliquer_corrections_liens.py` | **Liens Wikipédia/Wikidata retirés** de `index.json` (champ `meta`) parce qu'ils désignent un autre sujet que l'État (79 entrées, raison de chacune), plus les listes d'identifiants partagés et d'écarts de dates déjà examinés. Le script est idempotent ; **à relancer après toute régénération de `index.json`** (`preparer_cliopatria.py`). |
| `corrections_noms_fr.json` + `appliquer_corrections_noms.py` | **Noms français corrigés** dans `noms_fr.json` (libellé Wikidata venu d'un identifiant d'un autre État), plus la liste des libellés partagés déjà examinés. Idempotent ; à relancer après tout rebuild de `noms_fr.json`. |
| `generer_doc_liens_retires.py` | Écrit le registre lisible `docs/sources/historique_liens_retires.md` (liens retirés, noms corrigés, raisons, sources) à partir des deux JSON ci-dessus : généré, ne jamais l'éditer à la main. |
| `tester-noms-liens.mjs` | Teste liens et noms : retraits tenus, aucun lien vide ne fait de lien, identifiants Wikidata partagés ou dates incompatibles seulement s'ils ont été examinés, noms français partagés idem, registre à jour. **Un cas nouveau fait échouer le test : il faut l'examiner, pas le faire taire.** |
| `construire_familles.py` + `familles/familles.json` | Construit `public/data/historique/couleurs.json` : une base de teinte par famille d'États (lignée), une variante proche par régime. Seules les familles `statut = "source"` servent, et seulement avec leurs sources (le programme refuse sinon). |
| `familles/generer_doc_sources.py` | Écrit le registre `docs/sources/historique_familles.md` à partir de `familles.json` (ne jamais l'éditer à la main). |
| `familles/exporter_sources_publiques.py` | Écrit `public/data/historique/familles_sources.json` (sources de chaque famille, lues par la fiche d'État du site) à partir de `familles.json` : copie publique **générée**, ne jamais l'éditer à la main ; à relancer avec `generer_doc_sources.py`. |
| `tester-comparaison.mjs` | Teste l'outil « Comparer deux cartes » (`src/historiqueComparaison*.ts`) sur les vraies données (`node scripts/historique/tester-comparaison.mjs`). |
| `tester-fiche.mjs` | Teste la fiche d'État (`src/historiqueFicheModel.ts`) sur les 1 896 États réels, et que `familles_sources.json` est à jour par rapport à `familles.json` (sinon : relancer l'export) (`node scripts/historique/tester-fiche.mjs`). |
| `mesurer_ouverture.py` | Mesure l'ouverture de la carte et le pas d'un an dans un vrai navigateur (réseau et processeur simulés, médiane de N essais) sur `dist/` après `npm run build` : à relancer avant et après toute modification du chargement ou du dessin. Mode d'emploi en tête du script. |
| `preparer_drapeaux.py` + `generer_doc_drapeaux.py` | **Drapeaux des fiches** : interroge Wikidata (drapeau P41 daté) et Wikimedia Commons, ne retient un drapeau que si les DEUX donnent la même période et que la licence est libre, télécharge les SVG (`public/data/historique/drapeaux/`), écrit `drapeaux.json`, `drapeaux_ecartes.json` (écartés + raison) et le registre `docs/sources/historique_drapeaux.md`. Reprend où il s'est arrêté (Commons limite le débit : `commons_drapeaux_brut.json` garde les réponses). |
| `tester-drapeaux.mjs` | Teste `drapeaux.json` : périodes cohérentes et dans l'existence de l'État, images présentes, licences libres, pas de chevauchement, choix de l'année (jamais hors période), registre à jour. |
| `apercu_couleurs.py` | Dessine une famille en bandeau ou une carte d'une année (images de contrôle, hors site). |
| `tester-couleurs.mjs` | Teste les couleurs avec la vraie logique du site : couverture, bande de teintes, régimes successifs distincts, cas concrets, sources et registre (`node scripts/historique/tester-couleurs.mjs`). |

## Régénérer les données (seulement si la source change : chaque régénération alourdit l'historique Git de ~13 Mo)
```bash
git clone --depth 1 https://github.com/Seshat-Global-History-Databank/cliopatria /tmp/cliopatria
mkdir /tmp/cliopatria-data && unzip /tmp/cliopatria/cliopatria.geojson.zip -d /tmp/cliopatria-data
pip install shapely
curl -L -o /tmp/terres_10m.geojson https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_land.geojson
python3 scripts/historique/preparer_cliopatria.py /tmp/cliopatria-data/<fichier>.geojson public/data/historique --terres /tmp/terres_10m.geojson   # ≈ 40 min
python3 scripts/historique/verifier_donnees.py   /tmp/cliopatria-data/<fichier>.geojson
node scripts/historique/tester-modele.mjs
```
Puis mettre à jour la version dans `SOURCE.md`, dans l'en-tête de `src/historicalMap.ts` (texte de crédit) et dans le journal.

## Registre des dates
`python3 -I scripts/historique/generer_registre_dates.py <cliopatria.geojson> [dossier]` (hors ligne) relit `wikidata_dates_brut.json` et `corrections_dates_manuelles.json`, régénère `corrections_dates_wikidata.txt`, `corrections_dates_rapport.json` et `docs/sources/historique_dates_registre.csv`. Puis relancer `preparer_cliopatria.py` pour reconstruire les données.

## Chevauchements (2026-10-30)
- `audit/a4_chevauchements_corriges.py` : liste les entités qui se recouvrent encore (lecture seule). `preparer_cliopatria.py … --arret-apres-formes` écrit d'abord les contours corrigés.
- `chevauchements_table.py` (classement manuel) + `audit/chevauchements_apres_passe*.json` → `generer_decisions_chevauchements.py` → `chevauchements_decisions.json` (lu par `corrections_formes.py`) et `docs/sources/historique_chevauchements.csv`.

`--lacs <ne_10m_lakes.geojson>` : traite les lacs ≥ 1 000 km² comme de l'eau (rives suivies). Commande complète 2026-11-01 : `... --terres terres_10m.geojson --lacs lacs_10m.geojson --debut -700` (≈ 2 h 15). `parties_retirees.json` : parties de contours mal placées retirées. `audit/a5_chevauchements_donnees.py` : audit des données finales.

## Côte GSHHG et îles complétées (2026-11-02)
```bash
python3 -I gshhg_vers_terres.py <dossier gshhg res_f> /tmp/terres_gshhg.geojson 100 0.001
python3 -I preparer_cliopatria.py <cliopatria.geojson> <sortie> --terres /tmp/terres_gshhg.geojson --debut -700
```
La complétion des îles (`iles_completees.py`) est appliquée automatiquement ; rapport dans `iles_completees_rapport.json`. Mémoire : ≈ 6 Go, un processus tué fige le calcul : le relancer reprend où il en était.

## Lacs dans les pays (2026-11-03)
```bash
python3 -I gshhg_vers_terres.py <res_f> /tmp/terres_gshhg2.geojson 300000 0.001   # seule la Caspienne est retirée
python3 -I preparer_cliopatria.py <cliopatria.geojson> /tmp/s5 --terres /tmp/terres_gshhg2.geojson --debut -700
python3 -I lacs_completes.py /tmp/s5 /tmp/s7 <res_f> /tmp/terres_gshhg2.geojson 500      # ≈ 1 h
```

## Couleurs par famille (2026-12-25/26)
```bash
# 1. ajouter ou corriger une famille : scripts/historique/familles/familles.json (membres = noms Cliopatria ; sources lues, avec lien, constat, date « verifie »)
python3 -I scripts/historique/familles/generer_doc_sources.py      # registre des sources
python3 -I scripts/historique/familles/exporter_sources_publiques.py  # copie publique des sources (fiche d'État) : à relancer avec la ligne ci-dessus
python3 -I scripts/historique/construire_familles.py               # couleurs.json (≈ 30 s la première fois : les voisinages sont calculés puis gardés si CACHE_VOISINAGES=/tmp/voisinages.pkl)
node scripts/historique/tester-couleurs.mjs                        # doit afficher « tout passe »
node scripts/historique/tester-fiche.mjs                           # doit afficher « tout passe » (refuse une copie publique des sources périmée)
python3 -I scripts/historique/apercu_couleurs.py public/data/historique /tmp/france.png famille:france     # coup d'œil (ou carte:1900)
```
Règle : une famille n'est active qu'avec ≥ 1 source universitaire et ≥ 1 ouvrage de référence dont la page a été ouverte (voir `docs/sources/README.md`). Les colonies et vassaux prennent la nuance de l'ensemble Cliopatria du moment.

## Lancer tous les tests de la carte historique (ils sont aussi lancés à chaque mise en ligne)
```bash
npm run test:historique     # modèle, couleurs, fiche, comparaison, noms et liens : ≈ 8 s (Node 22.18+, d'où Node 22 dans .github/workflows)
```

## Après une régénération des données (ordre)
1. `preparer_cliopatria.py` (index, tracés) → 2. `corrections_dates.py` / `corrections_formes.py` … (chantiers de dates et de formes) →
3. **`appliquer_corrections_liens.py`** → 4. (si `noms_fr.json` est reconstruit) **`appliquer_corrections_noms.py`** →
5. `generer_doc_liens_retires.py` → 6. `npm run test:historique`. Si `tester-noms-liens.mjs` signale un cas nouveau, l'examiner (voir ci-dessus).
