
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

## Royaume-Uni : fêtes des quatre nations (fenêtre de la « / », `src/design/fetesRoyaumeUni.ts`, 2026-12-30)
Texte et dates fournis par Martin, contrôlés :

| Donnée | Source | Lien | Licence | Fiabilité |
|---|---|---|---|---|
| Férié : Saint Patrick (Irlande du Nord) et Saint André (Écosse) ; Saint David et Saint Georges absents des listes | GOV.UK, « UK bank holidays » (listes 2027) | https://www.gov.uk/bank-holidays | OGL v3.0 | officielle, fait autorité |
| Saint patron de chaque nation et date de sa fête | Sky HISTORY ; GOV.UK, jours de pavoisement (dates par nation) | https://www.history.co.uk/articles/who-are-the-4-patron-saints-of-great-britain-and-ireland — https://www.gov.uk/guidance/designated-days-for-union-flag-flying | consultation ; OGL | presse spécialisée et officielle, concordantes |
| Photo Saint David : Eirian Evans | Wikimedia Commons | https://commons.wikimedia.org/wiki/File:Dragon_and_daffodils_for_St_David%27s_Day_-_geograph.org.uk_-_7695609.jpg | CC BY-SA 2.0 | titre et image contrôlés |
| Photo Saint Patrick : Ardfern | Wikimedia Commons | https://commons.wikimedia.org/wiki/File:St_Patricks_Day_Parade,_Downpatrick,_March_2010_(05).JPG | CC BY-SA 3.0 | idem |
| Photo Saint Georges : © Clicksmith Shutter | Wikimedia Commons | https://commons.wikimedia.org/wiki/File:St_George%27s_day_celebrations_2010_Ashton_Tameside_England.jpg | CC BY 2.0 | idem |
| Photo Saint André : flickrtickr2009 | Wikimedia Commons | https://commons.wikimedia.org/wiki/File:Scottish_Flag.jpg | CC BY 2.0 | idem |


## Pastilles d'ouverture « arbre », « hémicycle » et « frise » (`src/pictosOuverture.ts`, 2026-12-30)
Choix de Martin (codes AA2, HH4 et FF4). Dessins faits pour le site (formes simples), aucun fichier repris.

| Élément | Inspiration | Lien | Licence | Fiabilité |
|---|---|---|---|---|
| Arbre : cases reliées | Game Icons, « family-tree » | https://game-icons.net/ | CC BY 3.0 (idée reprise, dessin refait et simplifié) | bibliothèque d'icônes reconnue |
| Hémicycle : palais à colonnes | Material Design Icons, « bank » | https://pictogrammers.com/library/mdi/icon/bank/ | Apache 2.0 (dessin refait) | bibliothèque d'icônes reconnue |
| Frise : axe à quatre repères | Font Awesome 6, « timeline » | https://fontawesome.com/icons/timeline?f=classic&s=solid | CC BY 4.0 (idée reprise, dessin refait) | bibliothèque d'icônes reconnue |

## 2026-12-30 — Géographie dans les dossiers des pays
Aucune donnée nouvelle : les éléments affichés sont ceux de la carte, avec les sources déjà notées (ci-dessus et dans les fichiers de la carte). Seule correspondance ajoutée : les anciens noms « Swaziland » et « Macedonia » de la liste des pays sont rapprochés d'« Eswatini » et « Macédoine du Nord » (noms officiels, ONU, https://www.un.org/fr/about-us/member-states).
