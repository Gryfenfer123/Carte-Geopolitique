# Journal — plans de villes

## 2026-12-29 (conversation « Global 4 »)
- Première livraison : bouton, vue plein écran, 20 villes, légende, découpage, recherche, encadré de lieu (voir `docs/specs/plans-villes.md`).
- Vérifié : `npm run test:plans`, `check:repo`, `build`, essais d'écran ordinateur et téléphone avec réponses **simulées**.
- Non vérifié : les vraies données des 20 villes (services OpenStreetMap inaccessibles depuis l'atelier), donc aussi les
  identifiants Wikidata de `villes.ts` et les niveaux de découpage réellement présents.
- Essai sur le site en ligne (même jour) : Paris — 20 arrondissements, 80 quartiers, les 7 catégories chargées, recherche et
  présentation Wikipédia ; Tokyo — découpage et monuments chargés. Corrigé à cette occasion : 12e arrondissement manquant,
  reprise quand le service est saturé, niveaux de plus de 500 zones masqués, ordre des résultats de recherche.
- Les 18 autres villes n'ont pas été essayées une par une. À Tokyo, la limite lue est celle de la préfecture entière (62 communes,
  dont les 23 arrondissements spéciaux), et les niveaux n'ont pas de nom dans les données lues.
- Photos : corrigées (elles ne s'affichaient pas) ; vérifié en ligne sur le Panthéon (photo, auteur, licence).

- 2026-12-30 (Global 4, demande n° 21) — Le plan ne se dézoome plus au-delà de la vue générale de la ville et ne glisse plus à côté (`src/plans/vue.ts`).
