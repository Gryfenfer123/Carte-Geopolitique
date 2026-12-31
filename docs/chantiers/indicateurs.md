# Journal — chantier indicateurs

- 2026-12-31 — Définitions « C’est quoi ? » sous la légende, avec source (36 indicateurs au vocabulaire technique ; `design/definitionIndicateur.ts`, `public/data/definitions_indicateurs.json`). Choix de Martin : on garde la dernière année connue de chaque pays (pas de curseur) ; la carte téléchargée indique la plus ancienne et la plus récente. Prochaine étape : les autres définitions si besoin ; favoris et récents si Martin le veut.
- 2026-12-31 — Lot 1 de l'audit (lisibilité), sur « continue » de Martin : légende reprise sur la carte sous « Affiché sur la carte » (`legendeCarte.ts`), pays sans donnée en gris, années affichées dans la légende, recherche et liste de catégories qui se déplient à la place des 13 cases (`design/rechercheIndicateursModel.ts`, test `npm run test:recherche-indicateurs`). Prochaine étape : lot 2 (curseur d'année, années anciennes signalées, définitions sourcées).
- 2026-12-31 — Choix d'échelle sur la carte d'un indicateur (dégradé continu, logarithmique, classes), à la demande de Martin ; le choix est retenu par indicateur dans le navigateur et l'export de carte le reprend. Modules `src/echelleModel.ts` (calcul) et `src/echelleIndicateur.ts` (écran), test `npm run test:echelle`. Prochaine étape : audit détaillé de l'onglet Indicateurs et propositions, avant tout changement.
- 2026-12-28 — Fiche pays : « Classement et évolution » remis en valeur (fond coloré, bordure, icône, sous-titre), au même endroit, entre « Chiffres » et « Liens » (demande de Martin). Prochaine étape : son avis à l’écran.
- 2026-12-28 — Retour de Martin : le bouton « Classement et évolution » de la fiche pays devient discret, placé entre « Chiffres » et « Liens ».
- 2026-12-28 — Bouton « Classement et évolution » bien visible sur la fiche pays ; vue « Croiser des indicateurs » (`croisement.ts`, 5 courbes, bulle au survol) ; dette publique (FMI). Prochaine étape : la fin de la demande de Martin, message coupé (« une valeur pour… »).
- 2026-12-28 — Liste « Affiché sur la carte » avec × et « Tout effacer » (`couchesActives.ts` ; petit ajout dans `groups.ts`/`groupLegend.ts`, chantier groupes, à la demande de Martin). Prochaine étape : bouton « Classement et évolution » et courbes à plusieurs indicateurs.
- 2026-12-27 — Ressources et dépendances, liberté de la presse, aide au développement (`ressources.py`). Prochaine étape : votes à l’ONU, sanctions, traités, si Martin le souhaite.
- 2026-12-27 — Asile, retours, morts en migration, transferts d'argent, conflits, ventes d'armes, faim ; flux de réfugiés sur la carte (`flux.ts`). Prochaine étape : retours de Martin après essai.
- 2026-12-27 — Catégorie « Réfugiés & déplacés » (HCR, UNRWA, IDMC, ONU), effectifs OTAN, médecins arbitrés par l'OCDE. Prochaine étape : Martin choisit dans la liste (ventes d'armes, conflits, flux de réfugiés pays à pays…).
- 2026-12-26 — Séries d'évolution remontées jusqu'à 1950 selon la source, choix de la période ; dernières valeurs inchangées. Prochaine étape : 3e source pour les médecins (OCDE).
- 2026-12-26 — Classement et évolution 2016→ (`classement.ts`, `evolution.ts`, séries `data/raw/series/`) ; comparaison : 4 pays, années, unités corrigées (`compareExport.ts`, chantier carte, à la demande de Martin). Prochaine étape : 3e source pour les médecins (OCDE).
- 2026-12-26 — Chiffres à source unique comparés à d'autres sources (Census, OTAN, FMI, CNUCED, PIK, Climate Watch) ; contredits retirés ; nombre de sources affiché sur la fiche. Prochaine étape : classement et évolution.
- 2026-12-26 — Tous les chiffres réimportés depuis les organismes officiels avec contrôle (`scripts/indicateurs/importer.py`), source affichée, OTAN/UE « Non ». Prochaine étape : revérifier les écartés utiles, puis développer l'outil (classement, évolution).

## Points ouverts
- Contrôle seulement « recopie » ou absent pour une partie des indicateurs (voir `docs/sources/indicateurs.md`).
- Médecins : France, États-Unis, Chine, Italie écartés (OMS et Banque mondiale divergent) ; chercher une 3e source (OCDE).
- Droits de réutilisation à vérifier avant ouverture au public (SIPRI, Transparency, Energy Institute…).
- `nb_ambassades` retiré (aucun fichier source récupérable).
- Effectifs militaires : dernière année 2020.
- Tables Supabase `indicators` / `indicator_values` inutilisées par le site.

## Dernières nouvelles (la plus récente en haut)

- **2026-12-31** : 5 indicateurs dans « Ressources & dépendances » (uranium ressources et production, argent, chrome, diamant), `minerais_2026.py`. Prochaine étape : réserves par pays pour les autres minerais, si Martin le souhaite.
- **2026-12-30** (demande de Martin) : fenêtre « Classement et évolution » refaite en présentation : commandes en pastilles à droite du titre, barre Pays / Indicateurs, cartes chiffrées (valeur en grand, couleur et trait de la courbe), graphique encadré à la largeur réelle avec points au survol, « Chiffres année par année » en encadré dépliable (tableau à titres fixes), classement harmonisé. Calculs, données et fonctions inchangés (`croisement.ts`, `classement.ts`, `evolution.ts` + CSS). La capture annoncée n'est pas arrivée : référence = le site. Vérifié en simulation ordinateur / tablette / téléphone / mode sombre, pas sur un vrai appareil.
- **2026-12-28 (chantier carte)** : au survol ou au toucher d'un pays, la carte montre la valeur de l'indicateur affiché (`donneeSurvol` ajouté dans `src/indicators.ts`, affichage dans `src/survolIndicateur.ts`).
