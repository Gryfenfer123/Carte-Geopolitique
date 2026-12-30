
## 2026-12-30 — Géographie territoriale (classement)
Aucune donnée nouvelle : les vignettes lisent les fichiers déjà utilisés par la carte (sources inchangées).
- Pays de Funafuti, Tarawa, Banjul et Kingstown : Natural Earth, *ne_10m_populated_places_simple*, champ `adm0name`,
  https://github.com/nvkelso/natural-earth-vector/blob/master/geojson/ne_10m_populated_places_simple.geojson (domaine public ; référence cartographique, consultée le 2026-12-30).
- Noms français liés aux codes pays ISO 3166-1 alpha-3 des villes (CUW, GIB, GUF…) : noms d'usage de la norme, https://www.iso.org/obp/ui/#search/code/ (norme de référence).

## Fleuves et lacs : pays riverains (2026-12-30)
- Calcul (`scripts/hydro/pays.mjs` → `public/data/fiches/hydro_pays.json`) à partir des tracés et frontières déjà utilisés par la carte (Natural Earth, domaine public ; quelques fleuves d'Europe : OpenStreetMap, ODbL). Seuils : cours d'eau, au moins 50 km ou 25 % du tracé dans le pays ; lac, au moins 5 % de sa surface. Fiabilité : calcul sur tracés simplifiés ; un riverain qui ne fait que longer brièvement un cours d'eau frontière peut manquer (Moselle, Sûre, Morava…).
- Compléments sous le seuil : Danube (Croatie, Moldavie, Ukraine) — Commission du Danube (ICPDR), https://www.icpdr.org/about-icpdr/organisation/contracting-parties et https://www.ebsco.com/research-starters/environmental-sciences/danube-river (dix pays traversés) ; Rhin (Autriche, Liechtenstein) — Rijkswaterstaat, https://www.rijkswaterstaat.nl/en/news/archive/2026/06/icpr-publishes-new-rhine-atlas-flood-prone-areas-from-the-alps-to-the-north-sea (États traversés). Pages consultées, citées comme référence (aucun texte repris), sources officielles sauf EBSCO (encyclopédie).

## Ressources naturelles : pays
- Champ « pays » déjà présent et sourcé dans les données de la carte (voir `docs/sources/` du chantier ressources) ; aucune donnée ajoutée.
