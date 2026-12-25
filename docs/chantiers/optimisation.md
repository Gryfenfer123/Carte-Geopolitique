# Chantier « optimisation » — journal

## Dernières nouvelles (la plus récente en haut)
- 2026-12-25 — **Premier diagnostic et premières corrections** : glisser la carte ne recalcule plus rien, calques masqués non dessinés, lecture complète des tables de plus de 1 000 lignes (la recherche et les liens automatiques n'en voyaient qu'une partie), recherche et liens préparés une seule fois, contenu chargé au clic dans la recherche, code divisé (site / bibliothèques), arbres ouverts avec moins d'attente. Aucune migration.
  Prochaine étape : découper les très gros fichiers, puis frises (demandes en parallèle) et arbres (tracé des liens au glisser).

## Mesures (site construit, navigateur sans écran, 1440×900 ; comparatif, pas des temps sur l'ordinateur de Martin)
| Geste | Avant | Après |
|---|---|---|
| Glisser la carte (60 positions), temps de calcul JavaScript | 3 529 ms | 56 ms |
| Le même, tous les calques cochés | 4 848 ms | 38 ms |
| Repérage des liens dans les 2 293 passages de texte (résultat identique : 431 liens) | 1 148 ms | 66 ms |
| Code JavaScript principal | 1 061 Ko (un fichier) | 871 Ko (416 site + 454 bibliothèques) |

## Constaté, pas encore traité
- `dossier.ts` (≈ 4 500 lignes), `frise.ts`, `genealogy.ts`, `main.ts`, `style.css` : découpage à faire un fichier à la fois, quand aucun autre chantier ne les modifie.
- `public/data/countries.geojson` (3,7 Mo) n'est lu par aucun code : à supprimer avec l'accord de Martin.
- Base de données : petite (quelques Mo), les conseils Supabase (index, règles) n'auraient pas d'effet sensible aujourd'hui ; les règles d'accès ne sont pas touchées.
- Arbres très gros : l'adresse des demandes atteint ≈ 22 000 caractères (Wittelsbach, fonctionne aujourd'hui) ; à découper si un arbre grandit beaucoup.
