# Sources — chantier carte

| Date | Ce qui a été fait / touché | Source | Lien précis | Licence / droits | Fiabilité |
|---|---|---|---|---|---|
| 2026-10-27 | Zoom maximal 16 (limite du fond vectoriel) | Esri, service « World_Dark_Gray_Base » (niveaux de tuiles disponibles) | https://services.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer | Conditions d'utilisation Esri (attribution affichée sur la carte) | primaire (service du fournisseur) ; niveau 16 non revérifié en ligne ce jour |
| 2026-10-28 | Zones naturelles : contours de 14 déserts (Sahara, Gobi, Atacama, Kalahari, Taklamakan, Namib, Simpson, Grand désert de Victoria, Sonora, Thar, Karakoum, Chihuahua, Néguev, Dasht-e Lut) et de 16 chaînes de montagnes (Himalaya, Alpes, Andes, Rocheuses, Atlas, Oural, Caucase, Pyrénées, Altaï, Zagros, Drakensberg, Karakoram, Appalaches, Alpes scandinaves, Tian Shan, Hindou Kouch) | Natural Earth 1:10m « Physical Labels / geography_regions_polys », version 5.1.2 (N. V. Kelso, T. Patterson et contributeurs) | https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson/ne_10m_geography_regions_polys.geojson | Domaine public (https://www.naturalearthdata.com/about/terms-of-use/) | primaire/secondaire (jeu cartographique de référence) ; coordonnées arrondies à 0,001° ; contours à l'échelle 1:10m, donc généralisés ; correspondance nom français ↔ entité vérifiée par le NAME exact et l'identifiant Wikidata, noté dans le champ `source` de chaque entrée ; « Alpes scandinaves » = entité NE « KJØLEN MOUNTAINS » (même Wikidata Q186547) |
| 2026-10-28 (modifié le 2026-10-30) | Zones naturelles : position et altitude du sommet du **Kilimandjaro** (les 8 volcans pris d'abord ici — Etna, Vésuve, Mont Fuji, Krakatoa, Popocatépetl, Merapi, Pinatubo, Mont Erebus — viennent depuis le 2026-10-30 du Smithsonian, voir plus bas) | Natural Earth 1:10m « geography_regions_elevation_points », version 5.1.2 | https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson/ne_10m_geography_regions_elevation_points.geojson | Domaine public | primaire/secondaire ; point = sommet de la couche « mountain » de Natural Earth |
| 2026-10-28 (modifié le 2026-10-30) | Zones naturelles : **toujours retirées faute de source** — 13 forêts (Amazonie, bassin du Congo, taïga sibérienne, forêt boréale canadienne, Bornéo, Daintree, Sundarbans-forêt, Forêt-Noire, Amazonie péruvienne, Valdivie, Białowieża, Tongass, Masoala), 10 fosses océaniques (Mariannes, Tonga, Philippines, Kermadec, Porto Rico, Java, Pérou-Chili, Kouriles-Kamtchatka, Nouvelles-Hébrides, Japon), Désert d'Arabie, Désert de Mojave, Désert de Patagonie. Antarctique non affiché (projection de la carte) ; îles/archipels non repris (déjà couverts par les pays) | Aucune | — | — | SOURCE MANQUANTE : jeux testés mais inaccessibles depuis l'environnement (WWF Ecoregions 2017 via Source Cooperative, GEBCO/NOAA et Harris et al. 2014 pour les fosses). À sourcer avant tout réaffichage |
| 2026-10-30 (réduit le 2026-11-01) | Zones naturelles affichées — **49 contours** : **14 déserts** (Sahara, Gobi, Rub al-Khali, désert de Syrie, Kalahari, Namib, Atacama, Taklamakan, Thar, Karakoum, Kyzylkoum, Néguev, Sonora, Chihuahua) ; **19 massifs** (Himalaya, Karakoram, Hindou Kouch, Pamir, Tian Shan, Alpes, Pyrénées, Carpates, Caucase, Oural, Altaï, Zagros, Atlas, Andes, Rocheuses, Appalaches, Drakensberg, Alpes scandinaves, hauts plateaux d'Éthiopie) ; **2 plateaux** (Tibet, Altiplano) ; **9 plaines/steppes** (Sahel, Europe du Nord, steppe pontique, steppe kazakhe, plaine de Chine du Nord, indo-gangétique, Sibérie occidentale, Grandes Plaines, Pampa) ; **2 bassins** (Amazone, Congo) ; **2 deltas** (Gange, Niger) ; **1 vallée** (Grand Rift). Critère de choix (décision de Martin, 2026-11-01) : grands ensembles à enjeux géopolitiques/géostratégiques (frontières, eau, ressources, grandes populations, conflits). **Choix éditorial de Claude, à valider par Martin** | Natural Earth 1:10m « Physical Labels / geography_regions_polys », version 5.1.2 (N. V. Kelso, T. Patterson et contributeurs) | https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson/ne_10m_geography_regions_polys.geojson | Domaine public (https://www.naturalearthdata.com/about/terms-of-use/) | primaire/secondaire (jeu cartographique de référence) ; contours généralisés 1:10m ; chaque entrée garde le NAME exact et l'identifiant Wikidata dans son champ `source` ; le script vérifie le nom ET la classe de chaque entité. **Noms français choisis par nous** (libellés, souvent d'après le NAME_FR de Natural Earth). Le catalogue de ~196 contours (« réserve ») reste dans `scripts/gen_natural_zones.py`, non affiché |
| 2026-10-30 (réduit le 2026-11-01) | Zones naturelles affichées — **19 volcans** : liste d'origine du projet (Etna, Vésuve, Mont Fuji, Krakatoa, Popocatépetl, Merapi, Pinatubo, Mont Erebus, Stromboli, Kilauea, Cotopaxi, Nyiragongo, Mont St Helens, Eyjafjallajökull, Ol Doinyo Lengai, caldeira de Yellowstone) + Tambora, Santorin, Champs Phlégréens (**choix éditorial de Claude**, à valider). Position, altitude, type de volcan, plus forte éruption (VEI) | Smithsonian Institution, Global Volcanism Program, « Volcanoes of the World » (E. Venzke, éd.) — **copie** des fichiers volcano.csv et eruptions.csv du dépôt public rfordatascience/tidytuesday (semaine 2020-05-12) | https://raw.githubusercontent.com/rfordatascience/tidytuesday/master/data/2020/2020-05-12/volcano.csv et …/eruptions.csv (SHA-256 : 3ab7c7b0…f8f8 et 460d4f5a…db1f, vérifiés par le script) ; données d'origine : https://volcano.si.edu/ | GVP : données publiques, citation de la source demandée ; licence propre de la copie tidytuesday **inconnue → à régler avant publication** | primaire (institution de référence) via une copie secondaire ; **instantané de 2020** ; noms du GVP gardés tels quels sauf les volcans ci-dessus (français) |
| 2026-12-27 | Fiches des détroits (`public/data/fiches/detroit.json`) : Ormuz, Malacca, Bab-el-Mandeb, Bosphore, Dardanelles, canal de Suez | U.S. Energy Information Administration, « World Oil Transit Chokepoints » (mise à jour 2026-03-03) | https://www.eia.gov/international/analysis/special-topics/World_Oil_Transit_Chokepoints | Publication du gouvernement fédéral des États-Unis (domaine public) | référence faisant autorité (1 source suffit) ; chiffres du 1er semestre 2025 ; milles marins convertis en km |
| 2026-12-27 | Regroupement des segments de fleuves (`public/data/fiches/noms_fleuves.json`, champ `name_en`) | Natural Earth 1:10m « rivers_lake_centerlines », version 5.1.2 | https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson/ne_10m_rivers_lake_centerlines.geojson | Domaine public | jeu cartographique de référence ; certains noms locaux restent séparés (Firat, Al Furat, Euphrates…) |
| 2026-12-28 | Outre-mers : tracés de 54 territoires (`public/data/raw/OUTRE_MER.json`, généré par `scripts/carte/gen_outre_mer.py`) | Natural Earth 1:10m « admin_0_map_units » (Canaries : polygones de l'Espagne situés au large du Maroc) | https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_admin_0_map_units.geojson | Domaine public | jeu cartographique de référence ; contours simplifiés |
| 2026-12-28 | Outre-mers : capitales, superficies, histoire, économie, géographie, statuts hors France (`public/data/fiches/outremer.json`), et population quand la Banque mondiale n'en publie pas | CIA, The World Factbook (copie factbook.json ; publication arrêtée, données début 2026) | https://github.com/factbook/factbook.json | Domaine public | référence unique, via une copie secondaire ; textes résumés en français ; « pays d'outre-mer » (Polynésie) suit aussi ce libellé |
| 2026-12-28 | Outre-mers français : statut et rattachement | Constitution, article 72-3 (Sénat) ; Insee, définition DROM/COM | https://www.senat.fr/reglement/reglement116.html — https://www.insee.fr/fr/metadonnees/definition/c2316 | Données publiques | référence faisant autorité |
| 2026-12-28 | Outre-mers français : évolutions de statut et administration | Vie publique, « Outre-mer : des statuts de plus en plus différenciés » ; projet de loi constitutionnelle Nouvelle-Calédonie ; loi n° 46-451 du 19 mars 1946 | https://www.vie-publique.fr/eclairage/19622-outre-mer-des-statuts-de-plus-en-plus-differencies — https://www.vie-publique.fr/loi/300461-etat-de-la-nouvelle-caledonie-projet-de-loi-constitutionnelle — https://mjp.univ-perp.fr/france/loi1946-451.htm | Données publiques | référence officielle (loi de 1946 : reproduction universitaire du texte) |
| 2026-12-28 | Régions ultrapériphériques (8) : superficie, population, statut UE | Parlement européen, fiche « Régions ultrapériphériques » (annuaire régional Eurostat 2025) | https://www.europarl.europa.eu/factsheets/en/sheet/100/regioni-ultraperiferiche | Réutilisation autorisée avec mention | référence faisant autorité |
| 2026-12-28 | Population des territoires couverts | Banque mondiale SP.POP.TOTL (recoupée ONU WPP 2024), déjà dans `OWID_DATA.json` | https://data.worldbank.org/indicator/SP.POP.TOTL | CC BY 4.0 | référence faisant autorité |
| 2026-12-28 | Pays-Bas caribéens : statut et population au 1er janvier 2025 | CBS, « The Dutch Caribbean 15 years after the dissolution of the Netherlands Antilles » | https://www.cbs.nl/en-gb/longread/diversen/2025/the-dutch-caribbean-15-years-after-the-dissolution-of-the-netherlands-antilles | CC BY 4.0 | office statistique officiel |
| 2026-12-28 | Chagos : traité du 22 mai 2025 non entré en vigueur (état au 18 décembre 2026) | Al Jazeera ; texte du traité sur gov.uk | https://www.aljazeera.com/news/2026/12/18/mauritius-agrees-roadmap-with-uk-over-chagos-islands-pm — https://assets.publishing.service.gov.uk/media/682f25afc054883884bff42a/CS_Mauritius_1.2025_Agreement_Chagos_Diego_Garcia.pdf | Presse / Crown copyright (OGL) | situation évolutive : à revérifier début 2027 |
| 2026-12-30 | Cours d'eau d'Europe ajoutés (`public/data/raw/FLEUVES_EUROPE.json`, 981 tronçons, environ 460 noms ; `scripts/fleuves/construire.py`) ; `RIVERS.json` inchangé | Natural Earth 1:10m « rivers_europe » et « rivers_lake_centerlines », version 5.1.2 | https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson/ne_10m_rivers_europe.geojson — https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson/ne_10m_rivers_lake_centerlines.geojson | Domaine public | jeu cartographique de référence ; tracés généralisés (simplifiés à ~400 m) ; tronçons sans nom et canaux écartés ; noms français = exonymes usuels des atlas (table dans le script) |
| 2026-12-30 | Orne, Oise, Isère, Sambre, Havel, Mersey, Tyne, Clyde, Liffey, Tagliamento, Vardar (absents de Natural Earth ; extrait `scripts/fleuves/osm.json`) | OpenStreetMap, relations « waterway=river », lues par l'API Overpass | https://www.openstreetmap.org/relation/390306 · /1067839 · /1075690 · /1083417 · /1600647 · /2220298 · /2794973 · /2863407 · /5896030 (Mersey et Liffey : relations et voies portant ce nom) | ODbL 1.0, attribution « © les contributeurs d'OpenStreetMap » | base collaborative, unique source pour ces tracés ; simplifiés à ~400 m ; non recoupés avec une source officielle |
| 2026-12-30 | Liste des mots courants du français, pour les liens automatiques (`public/data/raw/MOTS_COMMUNS_FR.txt`, script `scripts/liens/construire-mots.py`) | Paquet « an-array-of-french-words » 2.0.0 | https://www.npmjs.com/package/an-array-of-french-words | MIT | liste communautaire ; sert seulement à reconnaître un mot courant, aucune donnée affichée |

## Sources affichées dans les légendes (2026-12-26)

Aucune donnée ajoutée. La légende reprend ce que le dépôt sait déjà (`src/mapLegendModel.ts`) :
- 29 indicateurs présents depuis la reprise de l'ancienne version (commit 031d844) : « Our World in Data » (attribution du projet, non revérifiée, lien précis non enregistré).
- 27 indicateurs ajoutés par le commit b8b151a : **aucune source individuelle enregistrée** ; la légende le dit et cite la liste globale du message de commit. À sourcer un par un (chantier `indicateurs`).

## Export de la carte : paliers, couleurs, zones (2026-12-26)

| Ce qui a été fait | Source | Lien précis | Licence / droits | Fiabilité |
|---|---|---|---|---|
| Couleurs des paliers (YlOrRd), via `d3.schemeYlOrRd` | ColorBrewer, C. Brewer et M. Harrower, Pennsylvania State University | https://colorbrewer2.org/export/LICENSE.txt | Licence type Apache ; mention : « This product includes color specifications and designs developed by Cynthia Brewer (http://colorbrewer.org/) » | primaire (auteurs de la palette) |
| Nombre de paliers (6, dans la fourchette usuelle 3 à 7) | Axis Maps, guide « Data classification » ; SAGE, Encyclopedia of Geographic Information Science, « Classification of Data » | https://www.axismaps.com/guide/data-classification ; https://sk.sagepub.com/ency/edvol/embed/geoinfoscience/chpt/classification-data | pages consultées, rien de recopié | secondaire / universitaire |
| Appartenance d'un pays à une région | Natural Earth, champs CONTINENT et REGION_UN de `public/data/raw/SOV.json` | https://www.naturalearthdata.com/about/terms-of-use/ | Domaine public | jeu cartographique de référence |
| Moyen-Orient (Asie de l'Ouest sans le Caucase, plus Égypte et Iran) | **Aucune liste officielle : choix éditorial de Claude, à valider par Martin** | — | — | non sourcé, convention d'usage |

## Éditeur d'export (2026-12-27)

| Ce qui a été fait | Source | Lien précis | Licence / droits | Fiabilité |
|---|---|---|---|---|
| Contours des territoires de l'export (`public/data/countries.geojson`, Antarctique non dessiné) | Natural Earth 1:50m « admin 0 countries » v5.1.2 (nombre de sommets identique sur les pays contrôlés) | https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson/ne_50m_admin_0_countries.geojson | Domaine public | jeu cartographique de référence ; frontières « de fait » (ex. Crimée en Russie) |
| Totaux en cercles proportionnels, taux en aplats | Axis Maps, guide « Choropleth maps » | https://axismaps.com/guide/choropleth | page consultée, rien de recopié | secondaire (guide professionnel) |
| Palettes proposées (YlOrRd, YlGnBu, YlGn, BuPu, YlOrBr, RdBu), via d3 | ColorBrewer (voir plus haut) | https://colorbrewer2.org/export/LICENSE.txt | type Apache | primaire |

## Territoires contestés et métropoles (2026-12-27)

| Date | Ce qui a été fait | Source | Lien précis | Licence / droits | Fiabilité |
|---|---|---|---|---|---|
| 2026-12-27 | Métropoles : population 2025 et 2000, position, capitale, rangs (`VILLES.json`, une seule définition : degré d'urbanisation) | Nations unies, World Urbanization Prospects 2025, fichier F21 | https://population.un.org/wup/assets/Download/Cities/WUP2025-F21-DEGURBA-Cities_Pop.xlsx | CC BY 3.0 IGO | référence faisant autorité |
| 2026-12-27 | Métropoles : noms français (quand la correspondance est sûre) | Natural Earth 1:10m populated places ; les formes françaises de ~53 translittérations (Le Caire, Moscou…) sont des traductions de Claude | https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_populated_places.geojson | domaine public | les autres noms restent ceux de l'ONU |
| 2026-12-27 | Fiche territoire : Kosovo | Conseil de l'UE, note sur la désignation du Kosovo (résolution 1244 et avis de la CIJ) | https://www.consilium.europa.eu/prado/en/prado-documents/xkx/index.html | page publique, rien de recopié | consultée par recherche le 2026-12-27 ; à relire |
| 2026-12-27 | Fiche territoire : Kosovo | Nations unies, rapport du Secrétaire général sur le Kosovo (S/2026/779) | https://www.ecoi.net/en/file/local/2146194/n2624000.pdf | page publique, rien de recopié | consultée par recherche le 2026-12-27 ; à relire |
| 2026-12-27 | Fiche territoire : Sahara occidental | ONU, Comité de décolonisation, 2026 | https://press.un.org/en/2026/gacol3399.doc.htm | page publique, rien de recopié | consultée par recherche le 2026-12-27 ; à relire |
| 2026-12-27 | Fiche territoire : Sahara occidental | ONU, adoption de la résolution 2797 | https://press.un.org/en/2025/sc16208.doc.htm | page publique, rien de recopié | consultée par recherche le 2026-12-27 ; à relire |
| 2026-12-27 | Fiche territoire : Somaliland | Al Jazeera, réactions à la reconnaissance israélienne (27 décembre 2025) | https://www.aljazeera.com/news/2025/12/27/israels-recognition-of-somaliland-slammed-across-world-capitals | page publique, rien de recopié | consultée par recherche le 2026-12-27 ; à relire |
| 2026-12-27 | Fiche territoire : Somaliland | Opinio Juris, analyse de la reconnaissance (2026) | https://opiniojuris.org/2026/02/11/two-distinct-legal-regimes-of-state-recognition-somaliland-israel-and-the-african-union/ | page publique, rien de recopié | consultée par recherche le 2026-12-27 ; à relire |
| 2026-12-27 | Fiche territoire : Taïwan | Congressional Research Service, « Taiwan and the International Community » (IF12646) | https://www.congress.gov/crs_external_products/IF/PDF/IF12646/IF12646.6.pdf | page publique, rien de recopié | consultée par recherche le 2026-12-27 ; à relire |
| 2026-12-27 | Fiche territoire : Chypre du Nord | Conseil de sécurité, résolution 541 (1983) | https://docs.un.org/fr/S/RES/541(1983) | page publique, rien de recopié | consultée par recherche le 2026-12-27 ; à relire |
| 2026-12-27 | Fiche territoire : Crimée | Assemblée générale de l'ONU, résolution 68/262 (2014) | https://docs.un.org/fr/A/RES/68/262 | page publique, rien de recopié | consultée par recherche le 2026-12-27 ; à relire |
| 2026-12-27 | Fiche territoire : Crimée | Assemblée générale de l'ONU, résolution 80/223 | https://digitallibrary.un.org/record/4098518/files/A_RES_80_223-EN.pdf | page publique, rien de recopié | consultée par recherche le 2026-12-27 ; à relire |
| 2026-12-27 | Fiche territoire : Donbass : région de Donetsk | Assemblée générale de l'ONU, résolution ES-11/4 (2022) | https://digitallibrary.un.org/record/3990673/files/A_RES_ES-11_4-EN.pdf | page publique, rien de recopié | consultée par recherche le 2026-12-27 ; à relire |
| 2026-12-27 | Fiche territoire : Donbass : région de Donetsk | Assemblée générale de l'ONU, résolution 80/223 | https://digitallibrary.un.org/record/4098518/files/A_RES_80_223-EN.pdf | page publique, rien de recopié | consultée par recherche le 2026-12-27 ; à relire |
| 2026-12-27 | Fiche territoire : Donbass : région de Louhansk | Assemblée générale de l'ONU, résolution ES-11/4 (2022) | https://digitallibrary.un.org/record/3990673/files/A_RES_ES-11_4-EN.pdf | page publique, rien de recopié | consultée par recherche le 2026-12-27 ; à relire |
| 2026-12-27 | Fiche territoire : Donbass : région de Louhansk | Assemblée générale de l'ONU, résolution 80/223 | https://digitallibrary.un.org/record/4098518/files/A_RES_80_223-EN.pdf | page publique, rien de recopié | consultée par recherche le 2026-12-27 ; à relire |
| 2026-12-27 | Fiche territoire : Abkhazie | Meduza, retrait de la reconnaissance par Nauru (30 juillet 2026) | https://meduza.io/en/news/2026/07/30/a-nation-of-10-000-people-just-shrank-the-list-of-countries-recognizing-abkhazia-and-south-ossetia-to-four | page publique, rien de recopié | consultée par recherche le 2026-12-27 ; à relire |
| 2026-12-27 | Fiche territoire : Abkhazie | Jamestown Foundation, reconnaissances de l'Abkhazie et de l'Ossétie du Sud | https://jamestown.org/georgia-hopes-to-reverse-venezuelas-recognition-of-occupied-territories | page publique, rien de recopié | consultée par recherche le 2026-12-27 ; à relire |
| 2026-12-27 | Fiche territoire : Ossétie du Sud | Meduza, retrait de la reconnaissance par Nauru (30 juillet 2026) | https://meduza.io/en/news/2026/07/30/a-nation-of-10-000-people-just-shrank-the-list-of-countries-recognizing-abkhazia-and-south-ossetia-to-four | page publique, rien de recopié | consultée par recherche le 2026-12-27 ; à relire |
| 2026-12-27 | Fiche territoire : Ossétie du Sud | Jamestown Foundation, reconnaissances de l'Abkhazie et de l'Ossétie du Sud | https://jamestown.org/georgia-hopes-to-reverse-venezuelas-recognition-of-occupied-territories | page publique, rien de recopié | consultée par recherche le 2026-12-27 ; à relire |
| 2026-12-27 | Fiche territoire : Transnistrie | Cambridge, étude sur les régimes de fait post-soviétiques | https://www.cambridge.org/core/product/E1864827D0D0807551EC7D67CDD207F7/core-reader | page publique, rien de recopié | consultée par recherche le 2026-12-27 ; à relire |
| 2026-12-27 | Fiche territoire : Transnistrie | Al Jazeera, les territoires séparatistes d'Europe | https://www.aljazeera.com/amp/news/2014/8/6/soviet-disunion-europes-breakaway-states | page publique, rien de recopié | consultée par recherche le 2026-12-27 ; à relire |
| 2026-12-27 | Fiche territoire : Haut-Karabakh | Meduza, décret de dissolution (28 septembre 2023) | https://meduza.io/en/news/2023/09/28/president-of-nagorno-karabakh-republic-signs-decree-ending-unrecognized-state-s-existence-as-of-january-1-2024 | page publique, rien de recopié | consultée par recherche le 2026-12-27 ; à relire |
| 2026-12-27 | Fiche territoire : Plateau du Golan | Conseil de sécurité, débat de 2019 (SC/13753) | https://press.un.org/en/2019/sc13753.doc.htm | page publique, rien de recopié | consultée par recherche le 2026-12-27 ; à relire |
| 2026-12-27 | Fiche territoire : Plateau du Golan | Congressional Research Service, « Israel and Syria in the Golan Heights » (IN11081) | https://www.everycrsreport.com/reports/IN11081.html | page publique, rien de recopié | consultée par recherche le 2026-12-27 ; à relire |
| 2026-12-27 | Fiche territoire : Jammu-et-Cachemire | Congressional Research Service, « Conflict at the China-India Frontier » (IN11425) | https://www.everycrsreport.com/reports/IN11425.html | page publique, rien de recopié | consultée par recherche le 2026-12-27 ; à relire |
| 2026-12-27 | Fiche territoire : Jammu-et-Cachemire | Carte mondiale de l'ONU, note sur le Cachemire (reprise par la presse, 2026) | https://www.deccanchronicle.com/world/un-map-sparks-row-over-arunachal-aksai-chin-claim-lines-1985511 | page publique, rien de recopié | consultée par recherche le 2026-12-27 ; à relire |
| 2026-12-27 | Fiche territoire : Aksai Chin | Congressional Research Service, « Conflict at the China-India Frontier » (IN11425) | https://www.everycrsreport.com/reports/IN11425.html | page publique, rien de recopié | consultée par recherche le 2026-12-27 ; à relire |
| 2026-12-27 | Fiche territoire : Arunachal Pradesh | Congressional Research Service, « Conflict at the China-India Frontier » (IN11425) | https://www.everycrsreport.com/reports/IN11425.html | page publique, rien de recopié | consultée par recherche le 2026-12-27 ; à relire |
| 2026-12-27 | Fiche territoire : Îles Kouriles du Sud / Territoires du Nord | Ministère japonais des Affaires étrangères, « Northern Territories » | https://www.mofa.go.jp/region/europe/russia/territory/overview.html | page publique, rien de recopié | consultée par recherche le 2026-12-27 ; à relire |
| 2026-12-27 | Territoires mineurs : administration et revendication seulement, reprises du champ NOTE_BRK | Natural Earth, breakaway and disputed areas | https://www.naturalearthdata.com/downloads/50m-cultural-vectors/ | domaine public | source unique, cartographique : à recouper |

## Guerres et batailles sur la carte (2026-12-27)

- Événements, dates : reprises des fiches déjà présentes sur le site (sources dans chaque fiche) ; aucune nouvelle donnée historique.
- Coordonnées : GeoNames, fichiers par pays (https://download.geonames.org/export/dump/), licence CC BY 4.0, fiabilité : bonne pour situer une localité ; le point désigne la localité, pas le champ de bataille exact.
- Zone des Malouines : contour Natural Earth 50m (domaine public), https://www.naturalearthdata.com/
- Détail : Bataille du Lechfeld (https://www.geonames.org/2954172) ; Seconde bataille de Taillebourg (https://www.geonames.org/2973554) ; Bataille de Mansourah (https://www.geonames.org/360762) ; Bataille d'Hastings (https://www.geonames.org/2656161) ; Première bataille de St Albans (https://www.geonames.org/2638867) ; Bataille de Barnet (https://www.geonames.org/2656295) ; Bataille de Tewkesbury (https://www.geonames.org/2636071) ; Bataille de Bosworth (https://www.geonames.org/2643030) ; Bataille de Sekigahara (https://www.geonames.org/1852788) ; Défenestration de Prague (https://www.geonames.org/3067696) ; Siège de Vienne (https://www.geonames.org/2761369) ; Étendard levé à Nottingham (guerre civile anglaise) (https://www.geonames.org/2641170) ; Bataille d'Edgehill (https://www.geonames.org/2650233) ; Bataille de Naseby (https://www.geonames.org/2641874) ; Bataille de Preston (https://www.geonames.org/2639912) ; Bataille de Trafalgar (https://www.geonames.org/2510212) ; Soulèvement du 2 mai (https://www.geonames.org/3117735) ; Bataille des Nations (https://www.geonames.org/2879139) ; Bataille de Waterloo (https://www.geonames.org/2783985) ; Bataille de Waterloo (https://www.geonames.org/2783985) ; Bataille de Sadowa (Königgrätz) (https://www.geonames.org/3066447) ; Fort Sumter (https://www.geonames.org/4579000) ; Reddition d'Appomattox (https://www.geonames.org/4744609) ; Bataille de la Somme (https://www.geonames.org/3038271) ; Attaque de Pearl Harbor (https://www.geonames.org/5852289) ; Débarquement de Normandie (https://www.geonames.org/2980421, https://www.geonames.org/2978868, https://www.geonames.org/3036744, https://www.geonames.org/3022947, https://www.geonames.org/2989013) ; Crise de Suez (https://www.geonames.org/358619) ; Guerre des Malouines (https://www.naturalearthdata.com/downloads/50m-cultural-vectors/)

## Fiches des territoires, métropoles et capitales (2026-12-28)

| Date | Ce qui a été fait | Source | Lien précis | Licence / droits | Fiabilité |
| --- | --- | --- | --- | --- | --- |
| 2026-12-28 | Région administrative et altitude des métropoles et capitales (`VILLES_REGIONS.json`) ; principales villes des territoires contestés | GeoNames, cities5000 et admin1CodesASCII | https://download.geonames.org/export/dump/ | CC BY 4.0 | Base collaborative de référence pour la géographie ; villes des territoires déduites du contour de la carte |
| 2026-12-28 | Population urbaine et rangs des fiches métropoles et capitales | ONU, World Urbanization Prospects 2025 (F21) | https://population.un.org/wup/downloads | CC BY 3.0 IGO | Source faisant autorité |
| 2026-12-28 | Fiches des territoires contestés (complément) | Congressional Research Service, « Kosovo: Background and U.S. Policy » (R44979) | https://www.everycrsreport.com/files/20171129_R44979_7137b191803569c205a786d39d018866d25ca726.html | Faits repris et reformulés | Institution officielle |
| 2026-12-28 | Fiches des territoires contestés (complément) | Bertelsmann Stiftung, BTI 2026, rapport pays Kosovo | https://bti-project.org/fileadmin/api/content/en/downloads/reports/country_report_2026_RKS.pdf | Faits repris et reformulés | Presse ou institut de recherche reconnu (source seule pour certains faits) |
| 2026-12-28 | Fiches des territoires contestés (complément) | ONU, Département des affaires politiques, Sahara occidental | https://www.un.org/dppa/decolonization/en/node/703 | Faits repris et reformulés | Institution officielle |
| 2026-12-28 | Fiches des territoires contestés (complément) | ONU, Comité de décolonisation, 2026 (GA/COL/3399) | https://press.un.org/en/2026/gacol3399.doc.htm | Faits repris et reformulés | Institution officielle |
| 2026-12-28 | Fiches des territoires contestés (complément) | ONU, adoption de la résolution 2797 (SC/16208) | https://press.un.org/en/2025/sc16208.doc.htm | Faits repris et reformulés | Institution officielle |
| 2026-12-28 | Fiches des territoires contestés (complément) | Middle East Institute, « Western Sahara » (6 octobre 2026) | https://mei.edu/backgrounder/western-sahara/ | Faits repris et reformulés | Presse ou institut de recherche reconnu (source seule pour certains faits) |
| 2026-12-28 | Fiches des territoires contestés (complément) | ONU, déclaration du Secrétaire général sur la fin de la MINURSO (SG/SM/23355) | https://press.un.org/en/2026/sgsm23355.doc.htm | Faits repris et reformulés | Institution officielle |
| 2026-12-28 | Fiches des territoires contestés (complément) | Congressional Research Service, « Taiwan » (IF10275, 16 décembre 2026) | https://www.everycrsreport.com/files/2026-12-16_IF10275_1029eb44a00e182e89764321422ab4fe9337b655.html | Faits repris et reformulés | Institution officielle |
| 2026-12-28 | Fiches des territoires contestés (complément) | Congressional Research Service, « Taiwan: Defense and Military Issues » (IF12481) | https://www.everycrsreport.com/files/2026-02-03_IF12481_9a65fdc835465c43633e28b31784470f426f2db5.html | Faits repris et reformulés | Institution officielle |
| 2026-12-28 | Fiches des territoires contestés (complément) | Congressional Research Service, « Taiwan » (IF10256) | https://www.everycrsreport.com/reports/IF10256.html | Faits repris et reformulés | Institution officielle |
| 2026-12-28 | Fiches des territoires contestés (complément) | Associated Press, visite du Secrétaire général de l'ONU à Chypre (juillet 2026) | https://wtop.com/world/2026/07/cyprus-ethnic-split-must-be-resolved-to-stabilize-a-tumultuous-region-un-chief-says/ | Faits repris et reformulés | Presse ou institut de recherche reconnu (source seule pour certains faits) |
| 2026-12-28 | Fiches des territoires contestés (complément) | ONU, rapport du Secrétaire général sur l'UNFICYP (2026) | https://bnub.unmissions.org/sites/default/files/2026-01/SG_report_UNFICY_2026.pdf | Faits repris et reformulés | Institution officielle |
| 2026-12-28 | Fiches des territoires contestés (complément) | Reuters, « Where is Crimea and why is it contested? » | https://www.yahoo.com/news/explainer-where-crimea-why-contested-113957839.html | Faits repris et reformulés | Presse ou institut de recherche reconnu (source seule pour certains faits) |
| 2026-12-28 | Fiches des territoires contestés (complément) | AFP, la Crimée (31 juillet 2026) | https://www.malaymail.com/news/world/2026/07/31/crimea-cliffs-fleets-and-history-collide-in-russias-prized-black-sea-peninsula/229582 | Faits repris et reformulés | Presse ou institut de recherche reconnu (source seule pour certains faits) |
| 2026-12-28 | Fiches des territoires contestés (complément) | PBS NewsHour, « What to know about Crimea » | https://www.pbs.org/newshour/world/what-to-know-about-crimea-the-peninsula-russia-seized-from-ukraine-in-2014 | Faits repris et reformulés | Presse ou institut de recherche reconnu (source seule pour certains faits) |
| 2026-12-28 | Fiches des territoires contestés (complément) | Service européen pour l'action extérieure, mission de surveillance EUMM en Géorgie | https://www.eeas.europa.eu/eeas/eus-mission-contributing-stability-georgia-2008_en | Faits repris et reformulés | Institution officielle |
| 2026-12-28 | Fiches des territoires contestés (complément) | Service européen pour l'action extérieure, déclaration sur la guerre de 2008 (7 août 2026) | https://www.eeas.europa.eu/eeas/georgia-statement-spokesperson-marking-18-years-outbreak-war-between-russia-and-georgia_en | Faits repris et reformulés | Institution officielle |
| 2026-12-28 | Fiches des territoires contestés (complément) | CSIS, « The Transnistria Conflict: Unfrozen, Not Thawed » | https://www.csis.org/analysis/transnistria-conflict-unfrozen-not-thawed | Faits repris et reformulés | Presse ou institut de recherche reconnu (source seule pour certains faits) |
| 2026-12-28 | Fiches des territoires contestés (complément) | German Marshall Fund, « Transnistria: Pain-Free Reintegration » | https://www.gmfus.org/news/transnistria-pain-free-reintegration | Faits repris et reformulés | Presse ou institut de recherche reconnu (source seule pour certains faits) |
| 2026-12-28 | Fiches des territoires contestés (complément) | Novaya Gazeta Europe, entretien sur la réintégration (16 décembre 2026) | https://novayagazeta.eu/articles/2026/12/16/we-need-to-negotiate-en | Faits repris et reformulés | Presse ou institut de recherche reconnu (source seule pour certains faits) |
| 2026-12-28 | Fiches des territoires contestés (complément) | ONU, renouvellement du mandat de la FNUOD (SC/16398) | https://press.un.org/en/2026/sc16398.doc.htm | Faits repris et reformulés | Institution officielle |
| 2026-12-28 | Fiches des territoires contestés (complément) | ONU maintien de la paix, FNUOD et zone de séparation | https://peacekeeping.un.org/en/node/49325 | Faits repris et reformulés | Institution officielle |
| 2026-12-28 | Fiches des territoires contestés (complément) | Security Council Report, prévisions d'octobre 2026, Golan | https://www.securitycouncilreport.org/monthly-forecast/2026-10/undof-golan-14.php | Faits repris et reformulés | Presse ou institut de recherche reconnu (source seule pour certains faits) |
| 2026-12-28 | Fiches des territoires contestés (complément) | Council on Foreign Relations, conflit Inde-Pakistan | https://www.cfr.org/global-conflict-tracker/conflict/conflict-between-india-and-pakistan | Faits repris et reformulés | Presse ou institut de recherche reconnu (source seule pour certains faits) |
| 2026-12-28 | Fiches des territoires contestés (complément) | Al Jazeera, guide du conflit du Cachemire (2 mai 2025) | https://aljazeera.com/news/2025/5/2/pahalgam-attack-a-simple-guide-to-the-kashmir-conflict | Faits repris et reformulés | Presse ou institut de recherche reconnu (source seule pour certains faits) |
| 2026-12-28 | Fiches des territoires contestés (complément) | New Straits Times, les îles Kouriles (août 2026) | https://www.nst.com.my/amp/opinion/columnists/2026/08/1510707/kuril-islands-strategic-chain-heart-russia-japan-dispute | Faits repris et reformulés | Presse ou institut de recherche reconnu (source seule pour certains faits) |
| 2026-12-28 | Fiches des territoires contestés (complément) | The Moscow Times, protestation japonaise contre des manœuvres russes (5 août 2026) | https://www.themoscowtimes.com/2026/08/05/japan-protests-russian-military-drills-near-disputed-kuril-islands-a93423/pdf | Faits repris et reformulés | Presse ou institut de recherche reconnu (source seule pour certains faits) |
| 2026-12-28 | Fiches des territoires contestés (complément) | Council on Foreign Relations, « Somaliland » | https://www.cfr.org/backgrounders/somaliland-horn-africas-breakaway-state | Faits repris et reformulés | Presse ou institut de recherche reconnu (source seule pour certains faits) |

## Fiche de l’Antarctique (2026-12-28)

Les stations viennent de la liste COMNAP (usage éducatif et non commercial, référence « COMNAP ») ; le dépôt utilisé n’est plus mis à jour (mars 2024). Les autres sources : faits reformulés.

| Date | Ce qui a été fait | Source | Lien précis |
| --- | --- | --- | --- |
| 2026-12-28 | Fiche de l'Antarctique | Nations unies, Recueil des traités, vol. 402, no 5778 : Traité sur l'Antarctique | https://treaties.un.org/doc/Publication/UNTS/volume%20402/volume-402-i-5778-french.pdf |
| 2026-12-28 | Fiche de l'Antarctique | CIA World Factbook (archive 2023), Antarctique | https://www.cia.gov/the-world-factbook/about/archives/2023/countries/antarctica |
| 2026-12-28 | Fiche de l'Antarctique | Université d'Oslo, texte du Traité (entrée en vigueur le 23 juin 1961) | https://jus.uio.no/english/services/library/treaties/01/1-11/antarctic-treaty.html |
| 2026-12-28 | Fiche de l'Antarctique | Secrétariat du Traité sur l'Antarctique, liste des Parties | https://www.ats.aq/devAS/Parties?lang=e |
| 2026-12-28 | Fiche de l'Antarctique | Division antarctique australienne, les revendications territoriales | https://www.antarctica.gov.au/about-antarctica/law-and-treaty/history/antarctic-territorial-claims/ |
| 2026-12-28 | Fiche de l'Antarctique | National Science Foundation (États-Unis), positions des États sur la souveraineté | https://nsf.gov/geo/opp/antarct/anttrty.jsp |
| 2026-12-28 | Fiche de l'Antarctique | Geographical (Royal Geographical Society), qui revendique l'Antarctique | https://geographical.co.uk/news/can-any-country-claim-antarctica-unpacking-the-antarctic-treaty |
| 2026-12-28 | Fiche de l'Antarctique | Nuclear Threat Initiative, « Antarctic Treaty » | https://nti.org/?p=24544 |
| 2026-12-28 | Fiche de l'Antarctique | Division antarctique australienne, le Protocole de Madrid | https://www.antarctica.gov.au/about-antarctica/law-and-treaty/the-madrid-protocol/ |
| 2026-12-28 | Fiche de l'Antarctique | Opinio Juris, réunion consultative d'Hiroshima de 2026 | https://opiniojuris.org/2026/08/20/the-2026-deadlock-over-consultative-status-under-the-antarctic-treaty/ |
| 2026-12-28 | Fiche de l'Antarctique | National Science Foundation, la calotte glaciaire | https://www.nsf.gov/geo/opp/antarct/science/icesheet.jsp |
| 2026-12-28 | Fiche de l'Antarctique | Live Science, repères sur l'Antarctique (d'après le British Antarctic Survey) | https://www.livescience.com/43881-amazing-antarctica-facts.html |
| 2026-12-28 | Fiche de l'Antarctique | Discovering Antarctica (Royal Geographical Society et British Antarctic Survey), grands ensembles physiques | https://discoveringantarctica.org.uk/oceans-atmosphere-landscape/ice-land-and-sea/key-physical-features/ |
| 2026-12-28 | Fiche de l'Antarctique | Division antarctique australienne, météo et climat | https://www.antarctica.gov.au/about-antarctica/weather-and-climate/weather/ |
| 2026-12-28 | Fiche de l'Antarctique | Royal Museums Greenwich, explorer l'Antarctique | https://www.rmg.co.uk/discover/explore/exploring-antarctica |
| 2026-12-28 | Fiche de l'Antarctique | TES, présentation de l'Antarctique (flore et faune) | https://www.tes.com/news/some-it-cold |
| 2026-12-28 | Fiche de l'Antarctique | COMNAP, liste des installations antarctiques (version 3.5.0, mars 2024, usage éducatif) | https://github.com/PolarGeospatialCenter/comnap-antarctic-facilities |
| 2026-12-28 | Fiche de l'Antarctique | CIA World Factbook (archive 2024), Antarctique : stations et population | https://www.cia.gov/the-world-factbook/about/archives/2024/countries/antarctica |
| 2026-12-28 | Fiche de l'Antarctique | IAATO (association des voyagistes antarctiques), chiffres 2024-2025 | https://iaato.org/node/74294 |
| 2026-12-28 | Fiche de l'Antarctique | NASA, perte de glace de l'Antarctique 2002-2025 | https://svs.gsfc.nasa.gov/31158/ |
| 2026-12-28 | Fiche de l'Antarctique | NASA, indicateur des calottes glaciaires | https://science.nasa.gov/earth/explore/earth-indicators/ice-sheets |
| 2026-12-28 | Contour cliquable de l'Antarctique (public/data/raw/ANTARCTIQUE.json, extrait de public/data/countries.geojson) | Natural Earth, pays (domaine public) | https://www.naturalearthdata.com/downloads/50m-cultural-vectors/ |

## Fonds et noms de la carte exportée (2026-12-28)

| Donnée | Source | Lien | Licence | Fiabilité |
|---|---|---|---|---|
| Noms français des pays et point où les écrire (`public/data/export/noms.json`, construit par `scripts/carte/gen_export_fond.py`) | Natural Earth 5.1.2, « admin 0 countries » (NAME_FR, LABEL_X/Y, LABELRANK) 1:50m | https://github.com/nvkelso/natural-earth-vector/tree/v5.1.2/geojson | Domaine public | jeu cartographique de référence |
| Contours des lacs dessinés à l'export | fichier déjà utilisé par la carte à l'écran (`public/data/raw/LAKES.json`) | voir plus haut | — | repris tel quel |

Les couleurs des fonds (Clair, Mer bleue, Nuit) sont des choix graphiques, pas des données.
Projection de l'export : cylindrique de Miller (J. P. Snyder, *Map Projections: A Working Manual*,
USGS Professional Paper 1395, 1987, https://pubs.usgs.gov/pp/1395/report.pdf).

## Crimée rattachée à l'Ukraine (2026-12-28, décision de Martin)

Natural Earth dessine la Crimée en Russie (contrôle de fait). Les deux fonds de frontières
(`public/data/raw/SOV.json`, `public/data/countries.geojson`) sont corrigés par
`scripts/carte/crimee_ukraine.cjs` : le contour ne change pas, seul son rattachement. Elle reste listée
dans les territoires contestés.
Sources : Assemblée générale de l'ONU, résolution 68/262 (https://docs.un.org/fr/A/RES/68/262) et
résolution 80/223 (https://digitallibrary.un.org/record/4098518/files/A_RES_80_223-EN.pdf).


## Subdivisions administratives (2026-12-29)

Fichiers `public/data/raw/subdivisions/`, construits par `scripts/subdivisions/` (`telecharger.sh` puis `construire.mjs`).

| Donnée | Source | Lien | Licence | Fiabilité |
|---|---|---|---|---|
| Tracés (21 pays hors Royaume-Uni) | Natural Earth 5.1.2, « admin 1 » 1:10m | https://github.com/nvkelso/natural-earth-vector/tree/v5.1.2/geojson | domaine public | jeu cartographique de référence ; statuts et noms corrigés dans `noms.mjs` |
| Tracés, noms et types (Royaume-Uni) | Office for National Statistics, Counties and Unitary Authorities, décembre 2025 | https://geoportal.statistics.gov.uk/ | Open Government Licence v3 | référence officielle |
| Population 2024 et superficie 2023 (pays européens) | Eurostat, `demo_r_pjanaggr3` et `reg_area3` ; contours NUTS 2024 (GISCO) pour le rapprochement | https://ec.europa.eu/eurostat/web/main/data/database | réutilisation autorisée avec mention | référence officielle |
| Population 2025 (États-Unis) | US Census Bureau, NST-EST2025 | https://www2.census.gov/programs-surveys/popest/datasets/2020-2025/state/totals/ | domaine public | référence officielle |
| Population 2022 et superficie (Brésil) | IBGE, recensement 2022, tableau 4714 | https://sidra.ibge.gov.br/tabela/4714 | réutilisation avec mention | référence officielle |
| Chefs-lieux des départements | INSEE, Code officiel géographique 2025 ; noms par geo.api.gouv.fr | https://www.insee.fr/fr/information/8377162 | Licence Ouverte | référence officielle |
| Autres capitales | gardées seulement quand Natural Earth « populated places » ET GeoNames (PPLA) désignent la même ville | https://download.geonames.org/export/dump/ | CC BY 4.0 (GeoNames) | 2 sources concordantes |
| Crimée et Sébastopol retirées de la Russie | Assemblée générale de l'ONU, résolution 68/262 | https://docs.un.org/fr/A/RES/68/262 | — | référence |

**Laissé vide faute de source branchée** : population et superficie du Canada, Mexique, Russie, Inde, Chine, Japon, Australie, Royaume-Uni ; capitales non confirmées par les deux sources ; capitales des districts britanniques.
Les noms français et les types de statut (`noms.mjs`) sont les dénominations usuelles ; à relire pays par pays si un doute apparaît.

## Subdivisions : Afrique du Sud, Nigeria, Égypte, Maroc, Tchéquie, Iran, Algérie (2026-12-30)

Fichiers `public/data/raw/subdivisions/{ZAF,NGA,EGY,MAR,CZE,IRN,DZA}.json`, construits par `scripts/subdivisions/sept-pays.mjs` (appelé par `construire.mjs`) ; téléchargement : `telecharger.sh` (Natural Earth) et `telecharger-sept-pays.sh` (Maroc, Algérie).

| Donnée | Source | Lien | Licence | Fiabilité |
|---|---|---|---|---|
| Tracés Afrique du Sud (9 provinces), Nigeria (36 États + territoire de la capitale fédérale), Égypte (27 gouvernorats, Louxor inclus), Tchéquie (14 régions, Prague incluse), Iran (31 provinces, Alborz incluse) | Natural Earth 5.1.2, « admin 1 » 1:10m | https://github.com/nvkelso/natural-earth-vector/tree/v5.1.2/geojson | domaine public | jeu cartographique de référence, déjà utilisé pour les autres pays ; les comptes ont été contrôlés un à un (9, 37, 27, 14, 31) ; échelle 1:10 000 000, donc limites généralisées |
| Tracés du Maroc (12 régions) | geoBoundaries gbOpen, MAR ADM1, d'après OpenStreetMap (Wambacher), millésime 2017 | https://www.geoboundaries.org/api/current/gbOpen/MAR/ADM1/ | ODbL 1.0 | 12 régions comptées ; le découpage de 2015 n'a pas changé depuis ; base collaborative, pas un jeu officiel |
| Tracés de l'Algérie (69 wilayas) | OpenStreetMap, relations de chaque wilaya (liste dans `sept-pays.mjs`), lues via Nominatim le 2026-12-30 | https://www.openstreetmap.org/copyright | ODbL 1.0 | base collaborative, pas un jeu officiel : aucun jeu de données officiel algérien du découpage de 2026 n'a été trouvé. Contrôles faits : 69 unités, aucun trou, aucun chevauchement (une fois retirées de 5 « wilayas mères » les wilayas nouvelles qu'OpenStreetMap n'en avait pas encore détachées), aire totale égale à celle de Natural Earth à 0,1 % près |
| Les 11 nouvelles wilayas (numéros 59 à 69, noms, chefs-lieux = ville du même nom) ; passage à 69 wilayas | Journal officiel de la République algérienne n° 40 (2026) ; loi n° 26-06 du 4 avril 2026 (JO n° 25) ; textes lus à travers la presse algérienne (Algérie-Éco, Algérie360, TSA, Radio Algérie), le Journal officiel lui-même n'ayant pas été consulté | https://algerie-eco.com/?p=275096 ; https://www.algerie360.com/nouveau-decoupage-administratif-voici-ce-qui-change-avec-le-passage-a-69-wilayas/ ; https://news.radioalgerie.dz/fr/node/81255 | — | 4 sources concordantes sur la liste et le nombre ; texte officiel non lu directement |
| Chefs-lieux des 58 premières wilayas | usage constant : le chef-lieu porte le nom de la wilaya (loi n° 84-09 modifiée) ; même règle fixée par le JO n° 40 pour les 11 nouvelles | voir ci-dessus | — | à recouper avec un texte pour les wilayas de 2019 (Béni Abbès, In Salah…) si un doute apparaît |
| Capitales des provinces sud-africaines, États nigérians, gouvernorats égyptiens, régions tchèques, provinces iraniennes, chefs-lieux des régions marocaines | noms usuels non contestés (voir `sept-pays.mjs`) ; Maroc : décret n° 2-15-40 du 20 février 2015 | — | — | non contestées, mais **non recoupées par une source écrite** : le rapprochement automatique avec Natural Earth + GeoNames n'est pas concluant (noms écrits dans des langues différentes, p. ex. « Alger » et « Algiers »), il n'a signalé aucun désaccord. À relire |
| Sahara occidental : statut | ONU, liste des territoires non autonomes ; MINURSO (mandat arrêté le 1er novembre 2026) | https://www.un.org/dppa/decolonization/en/nsgt | — | référence |

**Choix de traitement du Sahara occidental (Maroc)** : les deux régions du sud (Laâyoune-Sakia El Hamra, Dakhla-Oued Ed-Dahab) sont dessinées avec le tracé de l'administration marocaine, qui recouvre le Sahara occidental, mais leur statut dit en toutes lettres que le territoire n'est pas réglé, et l'encadré ajoute que le tracé ne vaut pas reconnaissance. Ce n'est pas la règle appliquée à la Crimée (retirée de la Russie) : la demande de Martin demandait explicitement les 12 régions. À confirmer par Martin.

**Laissé vide faute de source branchée** : population et superficie des 7 pays (aucune source officielle retenue pour l'instant ; modifiables dans l'encadré). Noms français et noms d'origine écrits à la main dans `sept-pays.mjs`.
Aucune subdivision de ces pays n'a de fiche complète : comme pour les autres pays, c'est l'encadré (le même depuis la carte et depuis le dossier du pays) qui en tient lieu.

## Zones économiques exclusives (2026-12-29)

| Donnée | Source | Lien | Licence | Fiabilité |
|---|---|---|---|---|
| Zones, limites, statut de chaque limite, textes de référence, superficies (`public/data/raw/zee/`, construit par `scripts/zee/construire.mjs` ; tracés simplifiés à 2,5 km) | Flanders Marine Institute, Marine Regions, couches `eez` et `eez_boundaries` (WFS), téléchargées le 2026-12-29 | https://www.marineregions.org/ | CC BY 4.0 | base de référence citée dans la recherche ; sans valeur juridique (avertissement de l'éditeur) |
| Définition de la ZEE, distinction avec la mer territoriale | Convention des Nations unies sur le droit de la mer, articles 3, 55 à 57 | https://www.un.org/depts/los/convention_agreements/texts/unclos/unclos_f.pdf | — | traité |

Le classement de chaque limite (traité, justice, médiane, contestée…) est celui de Marine Regions, repris tel quel.
**Non fait** : récit de chaque litige (nature, état actuel) au-delà des États concernés et des textes cités ; mer territoriale, plateau continental et haute mer non dessinés ; pas de fiche complète par zone.


## Ressources naturelles (2026-12-29)

Fichiers `public/data/raw/ressources/<ressource>.json` + `index.json`, construits par `scripts/ressources/generer.py` (les fichiers GEM ont été téléchargés par Martin sur le site de Global Energy Monitor puis déposés dans la conversation ; le script les lit via `GEM_CHARBON`, `GEM_FER`, `GEM_GOGET`). Total : charbon 4 977, pétrole 5 726, gaz 5 626 (les champs « pétrole et gaz » comptent dans les deux), fer 945, cobalt 200, graphite 110, lithium 102, manganèse 37.

| Donnée | Source | Lien | Licence | Fiabilité |
|---|---|---|---|---|
| Cobalt, graphite, lithium, manganèse, platinoïdes, terres rares, titane, étain, vanadium, niobium/tantale, zirconium/hafnium, antimoine, gallium, germanium, indium, rhénium, tellure, béryllium, fluorine, barytine : gisements et districts choisis (nom, coordonnées approximatives, pays, type), état 2017 | USGS, « Global Distribution of Selected Mines, Deposits, and Districts of Critical Minerals » (Labay et al., 2017), géobase officielle (couche PP1802_CritMin_pts), consultée le 2026-12-31 | https://doi.org/10.5066/F7GH9GQR (fichier : https://www.sciencebase.gov/catalog/item/594d3c8ee4b062508e39b332) | domaine public (gouvernement des États-Unis) | référence officielle ; sélection de gisements, pas forcément exploités. Script : `scripts/ressources/usgs_critiques.py` |
| Charbon : mines non fermées (nom, coordonnées, statut, propriétaire, production, capacité, réserves, type) | Global Energy Monitor, Global Coal Mine Tracker, August 2026 release (feuille « Non-closed mines ») | https://globalenergymonitor.org/projects/global-coal-mine-tracker/ | CC BY 4.0 (écrit dans la feuille README du fichier) ; citation : « Global Energy Monitor, Global Coal Mine Tracker, August 2026 release » | base spécialisée de référence (ONG), 1 source ; chiffres non revérifiés |
| Fer : mines | Global Energy Monitor, Global Iron Ore Mines Tracker, September 2026 (V1) release (feuille « Main Data ») | https://globalenergymonitor.org/projects/global-iron-ore-mines-tracker | CC BY 4.0 (feuille « About ») ; citation : « Global Energy Monitor, Global Iron Ore Mines Tracker, September 2026 (V1) release » | idem |
| Pétrole et gaz : champs | Global Energy Monitor, Global Oil and Gas Extraction Tracker, March 2026 release (feuilles « Field-level main / reserves / production data ») | https://globalenergymonitor.org/projects/global-oil-gas-extraction-tracker/ | CC BY 4.0 (feuille « About ») ; citation : « Global Oil and Gas Extraction Tracker, Global Energy Monitor, March 2026 Release » | idem |

Règles appliquées :
- Un minerai USGS n'est rattaché à un site que si l'USGS le nomme ; les entrées « Multiple » (minerais non précisés) sont ignorées.
- GEM : on affiche les sites en activité, à l'arrêt (« mothballed ») et en projet/développement (le statut est écrit sur chaque fiche, symbole pâle si pas en activité). Pétrole/gaz : aussi « découvert ». Exclus : fermés, abandonnés, annulés, suspendus (« shelved »), statut vide ou inconnu, sites sans coordonnées (513 champs pétro-gaziers).
- Charbon/fer : une ligne par identifiant (si une mine a une ligne « en activité » et une ligne « en projet » d'extension, on garde la plus avancée : 115 doublons écartés).
- **Erreurs de coordonnées repérées dans les fichiers GEM, exclues sans correction (à signaler à GEM)** : mines de charbon M6787 (Eight-Kay Deep, États-Unis, longitude +81,8°), M7235 (Hurricane Creek Mine #2, États-Unis, longitude +83,8°), M0056 (Jellinbah, Australie, latitude +22,3°) ; champ L100001082439 (Bone Spring West, Nouveau-Mexique, longitude −10,7°). Les 10 autres points signalés par le contrôle automatique sont des sites réels de l'Extrême-Orient russe (Tchoukotka, Kamtchatka, Sakhaline).
- Noms de pays en français d'après `FR_NAMES.json` (libellés absents : traduction littérale ; « Tibet » affiché « Tibet (Chine) » ; « Palestine » gardé tel que le libellé de la source).
- Les chiffres (production, capacité, réserves) sont repris tels quels avec leur année ; unités converties en français sans calcul (aucun calcul de notre part).

**Pas de source du tout** : aucune ressource n'est plus sans point ; diamant et uranium sont en couverture partielle (voir plus bas). Le nickel n'est pas déduit des gisements de cobalt. Fichiers GEM déjà reçus mais non utilisables pour cette couche : centrales (charbon, gaz, nucléaire, hydro, éolien, bio, géothermie), terminaux GNL, gazoducs/oléoducs, aciéries, ciment, chimie, méthane.

### Or, argent, cuivre, zinc, nickel, chrome, bauxite (2026-12-30)
Première version faite avec l'USGS « Major mineral deposits of the world » (2005) : **abandonnée à la demande de Martin (trop ancienne)**, fichiers supprimés.

| Donnée | Source | Lien | Licence | Fiabilité |
|---|---|---|---|---|
| Nom, position, pays, type de site, niveau de confiance | ICMM (Conseil international des mines et métaux), « Global Mining Dataset », Version 2, novembre 2026 (7 270 sites publics) | https://www.icmm.com/website/data/2026/global-mining-dataset-2.xlsx ; rapport https://www.icmm.com/website/data/2026/research_global-mining-dataset-2.pdf | CC BY 4.0 ; citation : « ICMM Global Mining Dataset Version 2 (November 2026), © ICMM, licensed under CC BY 4.0 » ; **données modifiées par nous (filtre, traduction), à indiquer** | base récente de l'organisation du secteur, compilée de GEM, WAPHA (Hudson-Edwards 2023), Jasansky 2024, Skarn Associates + apports de fédérations (Nickel Institute, ILZSG, IAI, Consejo Minero de Chile…) ; 1 source, avec indice de confiance par site |

Ajout du 2026-12-31 : plomb, molybdène et tungstène, tirés du même fichier ICMM, mêmes règles (`scripts/ressources/icmm.py`). Tungstène : 20 mines seulement, affiché comme couverture partielle.

| Donnée | Source (USGS, domaine public, consultée le 2026-12-31) | Filtre | Fiabilité |
|---|---|---|---|
| Potasse (66 points) | SIR 2010-5090-S, « Potash—A global overview », https://pubs.usgs.gov/sir/2010/5090/s/PotashXL.zip | statut « Active Production », sans « ? » | référence officielle ; statuts datant au plus tard du début des années 2010 |
| Phosphate (119 points) | Open-File Report 02-156-B (Chernoff et Orris, 2002), https://pubs.usgs.gov/of/2002/0156/OF02-156B.xls | noté « Active » (ni « ? », ni prospect, ni « Past », ni « Inactive ») avec coordonnées | référence officielle mais ancienne (1980-2001) : année affichée, activité actuelle non vérifiée |

Positions reprises telles quelles (quelques « degrés-minutes » convertis en décimales), affichées comme approximatives. Script : `scripts/ressources/usgs_engrais.py`.

Règles : seuls les sites dont le type contient « Mine » ; la ressource doit être le minerai **principal ou secondaire** du site (les « autres minerais » ne servent qu'à la mention « Aussi ») ; **496 sites de confiance « Very Low » écartés** (source unique WAPHA, validation douteuse selon l'ICMM). Fonderies, raffineries, usines et aciéries ne sont pas affichées. Positions : « représentatives » (moyenne des sites regroupés à moins de 2,5 km), donc approximatives. Pas de production, ni de réserves, ni de statut dans la base. Pays traduits d'après `FR_NAMES.json` ; libellés ONU rendus en usage courant (Russie, Corée du Sud, Viêt Nam…). Total : or 939, argent 487, cuivre 529, zinc 203, nickel 197, chrome (« chromite ») 40, bauxite 53. Script : `scripts/ressources/icmm.py`. Limites : mines artisanales largement absentes ; chrome et argent sous-représentés (l'argent est surtout un sous-produit).
### Diamant et uranium (2026-12-30) — couverture PARTIELLE assumée
Aucune base mondiale à la fois récente, libre de droits et avec coordonnées n'existe pour ces deux minerais (UDEPO de l'AIEA : « All rights reserved », donc non réutilisable ; ICMM : seulement 9 mines de diamant et 10 d'uranium comme minerai principal). Méthode retenue, en deux étages :

| Donnée | Source | Lien | Licence | Fiabilité |
|---|---|---|---|---|
| Liste des mines, exploitant, statut 2024, capacité | USGS, « 2024 Minerals Yearbook, volume III », tableau des installations (95 mines de diamant, 76 d'uranium ; **sans coordonnées**) | https://doi.org/10.5066/P1KEQASH (ScienceBase 6a8490171ba49b3133cd8055) | CC0 | service géologique national, référence ; données « assumed active / inactive » en 2024 |
| Positions (Afrique, 2021 ; Chine, 2023 ; Asie du Sud-Ouest, 2022) | USGS, « Compilation of Geospatial Data (GIS) for the Mineral Industries … of Africa / of the People's Republic of China / of Select Countries in Southwest Asia » (couche `…_Mineral_Facilities`) | https://www.sciencebase.gov/catalog/item/607611a9d34e018b3201cbbf ; …/64348094d34ee8d4add91365 ; …/63891269d34ed907bf78e9cc | CC0 | positions repérées par les analystes de l'USGS (champ `LocConfid` : E = exacte, A = approximative ; source de position : Google Earth, USGS Global GeoDB, S&P) |
| Positions (Canada, Australie, Brésil) | ICMM Global Mining Dataset v2 (nov. 2026), seulement les sites de confiance « High » | voir plus haut | CC BY 4.0 | multi-sources |

Règles : les identifiants des deux bases USGS **ne correspondent pas** (le MYB 2024 a été renuméroté ; en Chine le même identifiant désigne des sites différents) → rapprochement **par le nom**, table relue à la main dans `scripts/ressources/usgs_diamant_uranium.py` (`MATCH`) ; **en cas de doute la mine est omise**. Jamais de position déduite d'une province. Exclus : sites génériques (« Mine in Lunda Norte », « Sites in various locations », mines artisanales), usines/enrichissement (Iran, Port Hope…), mines à plusieurs lignes ambiguës (Orange River, Namibie ; Marange, Chimanimani, Zimbabwe), « Kimberley Mine » en double (deux exploitants, même point). Total : **diamant 37, uranium 21**.
**Manques connus au 2026-12-30** (uranium : remplacé par la section « Uranium : les mines en activité ») : uranium — Kazakhstan (31 sites dans le MYB, environ 40 % de la production mondiale), Ouzbékistan, Russie, Ukraine, Tchéquie, Inde, Cigar Lake et Honeymoon (aucune position sourcée trouvée) ; diamant — Russie (24 lignes), Angola/RDC/Congo génériques, Canada (Gahcho Kué, Renard), Australie (Ellendale), Inde. Pistes : positions de Wikipédia/Wikidata (CC0) vérifiées par OSM/rapports d'exploitants, mine par mine ; les pages Wikipédia n'ont pas pu être interrogées depuis l'environnement (limite de requêtes). Grib (Russie) : Wikipédia donne 65,5075 N 41,4228 E mais une seule source, non retenue.

### Diamant : les mines en activité (2027-01-01)
Script `scripts/ressources/diamant_2026.py` (34 mines). Base : USGS MYB 2024 (ci-dessus). Positions des mines ajoutées : OpenStreetMap (ODbL, api.openstreetmap.org, consulté le 2027-01-01). Sources consultées le 2027-01-01.

Retirées (plus en activité) :
- Merlin, Akwatia, Liqhobong, Elizabeth Bay, Koffiefontein, River Ranch : « Inactive » dans le MYB 2024.
- Diavik (fin de production, mars 2026) : https://nationaljeweler.com/articles/15137-ekati-to-close-leaving-canada-with-one-diamond-mine ; https://canadianjeweller.com/canadian-diamond-mines-closing-2026/
- Ekati (séquestre, 2026) : https://www.gov.nt.ca/en/newsroom/gnwt-assumes-responsibility-ekati-mine-company-enters-receivership
- Finsch (production suspendue, juin 2026) : communiqué Petra, https://news.cision.com/petra-diamonds-limited/r/q4-and-fy-2026-operating---business-update,c4378100
- Kimberley (Ekapa en liquidation) : https://www.miningweekly.com/article/ekapa-mine-placed-on-market-as-liquidators-seek-investor-to-preserve-operations-2026-05-11 ; https://businesstech.co.za/news/business/860130/end-of-an-era-for-158-year-old-diamond-mine-in-south-africa/
- Koidu (arrêt, mai 2025) : https://www.mining.com/web/sierra-leones-largest-diamond-miner-shuts-down-laying-off-more-than-1000-workers/
- Kao (maintenance) : https://www.thereporter.co.ls/2026/05/29/kao-mine-on-care-maintenance/
- Damtshaa, Letlhakane (à l'arrêt) : https://www.idexonline.com/FullArticle?Id=50513

Ajoutées : Russie, page des actifs d'ALROSA (https://www.alrosa.ru/en/business/resources-and-assets/) ; Komsomolskaïa et Nyourbinskaïa, Luele : MYB 2024 ; Grib : https://www1.ru/en/news/2026/02/21 (activité 2026) ; Arkhanguelskaïa : travaux suspendus à partir de juillet 2026, reprise non confirmée (https://ru.themoscowtimes.com/2026/06/26/update-1-alrosa-priostanavlivaet-gornye-raboty-severalmaza-s-1-iyul-a199342), indiqué sur le point.

Manques connus : Zarnitsa (aucune position trouvée), placers d'Anabar et de Iakoutie (plusieurs suspendus : https://www.interfax.ru/business/1137885), zones de la Namibie (dont en mer), de RDC et de Marange (Zimbabwe).

### Argent, chrome, tungstène, phosphate : compléments (2027-01-01)
Script `scripts/ressources/argent_chrome_2026.py`. La liste des sites et l'exploitant viennent de l'USGS MYB 2024 (CC0, « Assumed active », mines seulement) ; la position est celle du même site dans une autre couche déjà sourcée (ICMM ou USGS 2017, correspondance par nom et pays relue) ou un tracé OpenStreetMap (ODbL, consulté le 2027-01-01). Ajouts : argent 71 (souvent produit secondaire de mines de cuivre, zinc ou plomb), chrome 6, tungstène 3, phosphate 1. Doublons à moins d'environ 2 km écartés.
Manques connus : les sites du MYB sans position fiable (Chine, Turquie, Oman, Iran, Zimbabwe…) ; le phosphate repose encore surtout sur la base USGS de 2002.

### Pictogrammes des ressources (2026-12-30)
- 4 pictogrammes **choisis par Martin** dans des jeux libres (récupérés via api.iconify.design) :
  - Gaz naturel : « natural-gas » des **Pictogrammes MDI** (Pictogrammers), licence **Apache 2.0**.
  - Pétrole : « oil-drum » d'**OpenMoji** (openmoji.org), licence **CC BY-SA 4.0** — mention des auteurs obligatoire ; si l'image est modifiée, elle reste sous la même licence.
  - Uranium : « radioactive » de **Fluent Emoji Flat** (Microsoft), licence **MIT**.
  - Diamant : « gem-stone » de **Fluent Emoji Flat** (Microsoft), licence **MIT**.
- Or, argent, cuivre, fer : « gold-bars » de **Streamline Ultimate Color** (Streamline, github.com/webalys-hq/streamline-vectors), licence **CC BY 4.0** — mention de l'auteur obligatoire ; **modifié** (recoloré : or jaune, argent gris argenté, cuivre orange, fer gris acier).
- Couleurs : convention des cartes de ressources minérales USGS / Circum-Pacific (pubs.usgs.gov/cp/47/report.pdf) : métaux précieux jaune, cuivre orange, chrome-nickel-cobalt vert, plomb-zinc bleu (note de la Commission géologique du Japon, gsj.jp/Map/JP/docs/overseas_doc/ExplanatoryNote.pdf). Pas de convention trouvée pour fer (gris acier), argent (gris argenté, choix du projet pour le distinguer de l'or), charbon, manganèse, lithium, graphite, bauxite : choix du projet, à marquer comme tels.
- Cobalt, chrome, nickel, zinc, lithium, graphite : « rock » de **Noto Emoji** (Google), licence **Apache 2.0**, **recolorée** (cobalt bleu, chrome vert foncé, nickel vert clair, zinc bleu clair, lithium lilas, graphite gris acier). Aucun jeu libre ne couvre l'ensemble des minerais dans un même style (75 jeux en couleur à licence libre examinés le 2026-12-30) ; le style Noto est celui des pictogrammes déjà choisis.
- Les 3 autres (charbon, bauxite, manganèse) : **dessinés pour le projet** dans `src/ressourcesIcones.ts` ; pas de licence externe.
- Essais écartés : game-icons.net (CC BY 3.0), disques à symboles chimiques. Planches de candidats libres consultées le 2026-12-30 (Noto, Fluent, Twemoji, OpenMoji, Streamline, withicons, uix, energy-icons, MDI…).

### Regroupements (2026-12-30)
- Les « zones » colorées (contours calculés) ont été **retirées** à la demande de Martin. Les sites proches sont maintenant regroupés ressource par ressource, en cases d'écran : pictogramme de la ressource + petit nombre ; un clic zoome, puis les sites apparaissent un par un. Aucun contour, aucune donnée nouvelle.

## Gazoducs et oléoducs (tracés réels) — 2026-12-30

- **Global Energy Monitor, Global Gas Infrastructure Tracker (GGIT), gazoducs, édition d'octobre 2026** — fichier `GEM-GGIT-Gas-Pipelines-2026-10.geojson` (4 608 éléments), téléchargé par Martin sur le site de GEM. Licence : CC BY 4.0 (à revérifier sur la page de téléchargement de GEM). Fiabilité : source de référence de la profession pour ces infrastructures.
- **Global Energy Monitor, Global Oil Infrastructure Tracker (GOIT), oléoducs et liquides de gaz (NGL), édition de juillet 2026** — fichier `GEM-GOIT-Oil-NGL-Pipelines-2026-07-21.geojson` (1 926 éléments). Même licence et même fiabilité.
- Traitement (`scripts/energie/pipelines.py`) : statuts gardés = en service, en construction, projet, à l'arrêt, sous cocon ; annulés, suspendus, retirés et éléments sans tracé écartés ; tronçons voisins rassemblés par ouvrage ; tracé allégé (précision ~1 km, Douglas-Peucker) et arrondi à 3 décimales. **Données modifiées par nous** : le crédit le dit. Rien n'est ajouté ni corrigé à la main.
- Résultat : `public/data/raw/energie/pipelines-gaz.json` (3 479 ouvrages) et `pipelines-petrole.json` (1 416).
- Les 24 anciens tracés dessinés à la main sont retirés de la carte (décision de Martin, 2026-12-30). Le fichier `PIPELINES.json` reste dans le dépôt (non supprimé : des notes ou favoris peuvent s'y rattacher).

Niveaux d'importance des gazoducs/oléoducs (règle de présentation, pas une donnée) : grande route = longueur ≥ 1 000 km, ou capacité ≥ 20 milliards de m³/an (gaz) / ≥ 200 000 barils/jour (pétrole), ou international ≥ 150 km ; important = ≥ 300 km, ou capacité ≥ 8 Gm³/an / 80 000 b/j, ou international ; le reste = local. Seuils choisis par nous, modifiables.

## Terminaux, centrales et aciéries (GEM) — 2026-12-30

Tous téléchargés par Martin sur le site de Global Energy Monitor (licence CC BY 4.0 à revérifier sur chaque page de téléchargement ; données modifiées par nous : regroupées par site). Source de référence de la profession pour ces infrastructures. Script : `scripts/energie/sites.py` → `public/data/raw/energie/`.

| Couche | Fichier GEM | Sites gardés |
|---|---|---|
| Terminaux GNL | Global Gas Infrastructure Tracker, LNG Terminals, octobre 2026 | 491 |
| Centrales nucléaires | Global Nuclear Power Tracker, août 2026 | 305 |
| Centrales à charbon | Global Coal Plant Tracker, juillet 2026 | 2 768 |
| Centrales à gaz et pétrole | Global Oil and Gas Plant Tracker (GOGPT), août 2026 (unités à combustible gaz, mixte ou GNL) | 5 113 |
| Aciéries | Global Iron and Steel Tracker, plant-level data, décembre 2026 | 945 |
| Terminaux charbon | Global Coal Terminals Tracker, décembre 2024 (plus ancien : à signaler dans l'aperçu) | 394 |

Règles : statuts gardés = en service, en construction, projet (annoncé, pré-construction, permis), à l'arrêt (mis sous cocon, inactif) ; annulés, suspendus, retirés écartés ; sites sans coordonnées valides écartés ; unités d'une même centrale additionnées, statut = le plus avancé. Capacité : MW (centrales), Mt/an (GNL, charbon), kt d'acier brut/an (aciéries). Niveaux d'importance par capacité (seuils nôtres) : nucléaire/charbon/gaz ≥ 2 000 MW très important, ≥ 800 MW important ; GNL ≥ 10 / 3 Mt/an ; terminaux charbon ≥ 30 / 10 Mt/an ; aciéries ≥ 4 000 / 1 500 kt/an. Précision des positions : celle de GEM (champ « accuracy » non repris, certaines positions sont approximatives).

## Passages maritimes : volumes de pétrole et de GNL — 2026-12-30

- **EIA (U.S. Energy Information Administration), « World Oil Transit Chokepoints », mise à jour du 3 mars 2026** — https://www.eia.gov/international/content/analysis/special_topics/World_Oil_Transit_Chokepoints . Tableau 1 (pétrole brut, condensats et produits pétroliers, millions de barils par jour, 2020 à 1er semestre 2025) et tableau des flux de GNL (milliards de pieds cubes par jour). Données de l'EIA fondées sur le suivi des pétroliers Vortexa, l'*Short-Term Energy Outlook* de février 2026 et l'Autorité du canal de Panama. Domaine public (administration fédérale américaine). Fiabilité : source de référence ; 1 source suffit (barème).
- Notes de l'EIA reprises : Panama = année budgétaire (octobre–septembre) ; détroits danois sans le canal de Kiel ; pas de série de GNL par année pour Panama (texte seulement) : on n'affiche rien. Suez = canal et pipeline SUMED ensemble ; « détroits turcs » = Dardanelles chez l'EIA.
- Fichier : `public/data/raw/energie/passages-maritimes.json` (8 passages). Valeurs recopiées du tableau, sans arrondi ni calcul.
- Positions : repères géographiques des passages (détroits d'Ormuz, Malacca, Bab-el-Mandeb, canaux de Suez et Panama, Dardanelles : positions déjà utilisées par la couche « détroits » ; détroits danois : Øresund à Helsingør ; Cap de Bonne-Espérance : cap). Ce sont des repères d'affichage, pas des données mesurées.
- Pas encore fait : flux par destination (ex. 69 % du brut d'Ormuz vers la Chine, l'Inde, le Japon et la Corée du Sud en 2024, source EIA, à intégrer plus tard) et routes tracées.

## Drapeaux des territoires : complément (2026-12-30, demande n° 14)

Consultés le 2026-12-30. Fiabilité : moyenne (collections de drapeaux, pas les textes officiels des autorités) ; dessins contrôlés à l'œil. Sahara occidental volontairement sans drapeau.

| Territoire | Source du fichier |
|---|---|
| Kosovo, Taïwan | paquet npm `flag-icons` 7.10.0 (MIT), https://github.com/lipis/flag-icons |
| Bonaire, Saint-Eustache | paquet `flag-icons` 7.10.0 ; adoption officielle (1981 et 2004) : https://crwflags.com/FOTW/flags/bq.html |
| Saba | https://commons.wikimedia.org/wiki/File:Flag_of_Saba.svg ; adoption officielle (1985) : https://crwflags.com/FOTW/flags/bq.html |
| Îles Cocos | paquet `flag-icons` 7.10.0 ; proclamation du 6 avril 2004 : https://crwflags.com/FOTW/FLAGs/cc.html |
| Somaliland | https://commons.wikimedia.org/wiki/File:Flag_of_Somaliland.svg (domaine public) |
| Chypre du Nord | https://commons.wikimedia.org/wiki/File:Flag_of_the_Turkish_Republic_of_Northern_Cyprus.svg (domaine public) |
| Abkhazie | https://commons.wikimedia.org/wiki/File:Flag_of_the_Republic_of_Abkhazia.svg (licence non relevée) |
| Ossétie du Sud | https://commons.wikimedia.org/wiki/File:Flag_of_South_Ossetia.svg (licence non relevée) |
| Transnistrie | https://commons.wikimedia.org/wiki/File:Flag_of_Transnistria_(state).svg (licence non relevée) |
| Crimée | https://commons.wikimedia.org/wiki/File:Flag_of_Crimea.svg (licence non relevée) |
| Sabah | https://commons.wikimedia.org/wiki/File:Flag_of_Sabah.svg (licence non relevée) ; adopté en 1988 : https://en.wikipedia.org/wiki/Flag_of_Sabah (piste) |

## Export refait (2026-12-31)

Aucune donnée nouvelle : mêmes contours (Natural Earth), mêmes indicateurs, mêmes sources. Palettes ajoutées au choix
(Reds, Blues, Greys) : ColorBrewer via d3 (voir plus haut). La méthode « adaptée aux grands écarts » (bornes en progression
géométrique) est un réglage d'affichage, pas une donnée.
## Uranium : les mines en activité (2026-12-31)

Demande de Martin : toutes les mines d'uranium **en activité** dans le monde. Script `scripts/ressources/uranium_2026.py`
(à relancer après `usgs_diamant_uranium.py`) : il écrit la couche entière (60 points) et en retire les mines absentes des
listes en activité (Cooke, Beverley, Benxi, Chongyi, Fuzhou, Lantian, Qinglong, Gachin, Akouta, Azelik). Consulté le 2026-12-31.

**Liste et statut (quelles mines sont en activité)**

| Donnée | Source | Lien | Licence | Fiabilité |
|---|---|---|---|---|
| Centres de production, exploitants (situation au 1er janvier 2025, mises à jour jusqu'à fin 2025) | AEN/OCDE et AIEA, « Uranium 2026: Resources, Production and Demand » (Livre rouge) | https://nucleus.iaea.org/sites/connect/UPCpublic/Documents/Uranium%202026_%20Resources,%20Production%20and%20Demand.pdf | © OCDE/AEN, faits repris | référence |
| États-Unis : installations en activité | EIA, Domestic Uranium Production Report | https://www.eia.gov/uranium/production/quarterly/qupdtable4.php | domaine public | référence |
| McClean Lake : reprise 2025 | World Nuclear News | https://wnn.world-nuclear.org/articles/mcclean-lake-mine-resumes-production-after-17-year-hiatus | faits | presse spécialisée |
| Arlit : arrêt 2023, nationalisation 2025, reprise annoncée par la société d'État (volume inconnu) | WISE Uranium Project | https://www.wise-uranium.org/umopne.html | faits | une seule source |
| Ross (Lance) : redémarrage en décembre 2024 | WISE Uranium Project | https://wise-uranium.org/umopuswy.html | faits | secondaire |
| Sunday : minerai extrait et stocké (inspection de février 2025) | Colorado DRMS | https://dnrweblink.state.co.us/DRMSSearch/0/edoc/1444432/2025-04-07_INSPECTION%20-%20M1977285.pdf | document public | officielle |

**Positions** (précision affichée sur chaque point : précise, approximative ou indicative)

| Points | Source | Lien |
|---|---|---|
| Honeymoon, Caetité, McArthur River, Cigar Lake, McClean Lake, Talvivaara, Husab, Langer Heinrich, Rössing, Kayelekera, Arlit, Ingoulska, Smith Ranch, Pinyon Plain, La Sal, Priargounski, Tummalapalle, Uchkuduk, 2 sites de lixiviation ouzbeks ; Kazakhstan : Moinkum, Tortkuduk, les 3 Mynkoudouk, Akdala, Karatau, Inkai, Inkai-Sud, Baiken | OpenStreetMap (ODbL), objets cartographiés du site | https://www.openstreetmap.org/ (identifiants : r15997721, w1273556137, w185742292, w671256676, w295492082, w155297135, w491337608, w315533552, w211419999, w1270322046, w211195670, w189210782, w212081331, w1366048899, w360587881, w738108481, w963431375, w384630969, w1453562645, w1453562646, w211369269, w211369277, w212013374, w212013373, w212013376, w212013369, w211944301, w212013371, w212013377, w524400564) |
| Positions indicatives ou approximatives : Zafarabad, Nurabad (villes des unités minières), Qianjiadian (Tongliao), Uksyanskoye (Dalur), Oshoto (Ross), Khiagda (bureau de la société), Semyzbai (bureau), Christensen Ranch | OpenStreetMap | https://www.openstreetmap.org/ (r10560806, n7850150285, n6150783489, n151817842, n369135331) |
| Khiagda : gisement confirmé | AIEA, UDEPO (TE-1629) | https://www-pub.iaea.org/MTCD/publications/PDF/TE_1629_CD/Deposits/503.html |
| Kanjougan, Boudenovskoïé (Akbastau), Kharasan-Nord (Khorasan-U), Irkol, Karamouroun N et S, Ouvanas, Zaretchnoïé | WISE Uranium Project, propriété des mines au Kazakhstan | https://www.wise-uranium.org/uokz.html |
| Four Mile, Olympic Dam | ICMM Global Mining Dataset v2 (CC BY 4.0) | https://www.icmm.com/en-gb/research/data/2025/global-mining-dataset |
| Yining, Shaoguan, Saghand | USGS, données géographiques des industries minérales (CC0) | https://www.sciencebase.gov/catalog/item/607611a9d34e018b3201cbbf |
| Jaduguda, Narwapahar (approximatives) | WISE Uranium, vues aériennes liées (consulté le 2027-01-01) | https://www.wise-uranium.org/uoin.html |
| Zhalpak (approximative : gisement de 146 km²) | Kazakhstan, ecoportal.kz, évaluation environnementale officielle | https://ecoportal.kz/Rubric/RubService/LoadFile/22724 |
| Ordos (approximative) : centre « Guoyou n° 1 » sur le gisement de Nalinggou, qui est sous la mine de charbon de Tarangaole | MEE (Chine) ; ifeng (presse) pour la superposition ; position Global Energy Monitor | https://www.mee.gov.cn/xxgk2018/xxgk/xxgk11/202307/t20230720_1036753.html ; https://news.ifeng.com/c/8ueTaD2dR7r ; https://www.gem.wiki/Taran_Gaole_Coal_Mine |
| Erenhot (indicative : bourg de Bayanwula) | MEE (Chine) ; position OpenStreetMap | https://www.mee.gov.cn/xxgk2018/xxgk/xxgk11/202510/t20251011_1129178.html |
| Novokonstantinovska (précise : puits cartographié, village d'Oleksiivka) | OpenStreetMap ; village confirmé par le gouvernement ukrainien | https://www.openstreetmap.org/way/1351982392 ; https://www.kmu.gov.ua/news/stepan-kubiv-zavdyaki-realizaciyi-derzhavnogo-investproektu-novokostyantinivska-shahta-zmozhe-zabezpechiti-uranom-blizko-28-atomnoyi-energetiki-krayini |
| Bhatin (indicative : hameau « Bhatim ») | OpenStreetMap ; PorterGeo (environ 4 km au nord-ouest de Jaduguda) | https://www.openstreetmap.org/node/9593005382 ; https://portergeo.com.au/database/mineinfo.php?mineid=mn1375 |
| Turamdih, Banduhurang | Gouvernement de l'Inde, dossiers d'autorisation environnementale | https://environmentclearance.nic.in/writereaddata/Online/TOR/09_Oct_2017_193044543TEYA70Q8PFR_NarwapaharMine.pdf ; .../10_Oct_2017_183552393JL2M1H50PFR.pdf ; .../10_Oct_2017_151723453RIGPFHABPFR_Bandugurang.pdf |
| Bagjata | UCIL, évaluation d'impact radiologique | https://uraniumcorp.in/public/uploads/feature_article/Radiologica%20impact%20assessment%20-%20Bagjata.pdf |
| Alta Mesa | enCore Energy, rapport S-K 1300 (2025) | https://encoreuranium.com/wp-content/uploads/2025/03/Alta-Mesa-S-K-1300-Technical-Report-Summary_ROpt_2025.02.25.pdf |
| Lost Creek, Sunday | USGS MRDS, reproduit par Western Mining History | https://westernmininghistory.com/mine-detail/10400355 ; https://westernmininghistory.com/mine-detail/10009384 |
| Moab Khotsong (approximative) | Wikipédia + Mining Data Online (10 km à l'est d'Orkney) : deux sources secondaires | https://en.wikipedia.org/wiki/Moab_Khotsong_mine ; https://miningdataonline.com/property/1190/Moab_Khotsong-.aspx |

**Manques (2027-01-01) :** sans point, faute de position sourcée : Mohuldih (Inde ; ouverte en 2012 dans le bloc de Rajnagar, à 7 km de l'usine de Turamdih d'après The Telegraph repris par WISE, sans coordonnées). La complétude n'est pas garantie pour l'Iran (8 mines déclarées en 2023, seule Saghand nommée), la Chine, le Pakistan et l'Ouzbékistan (22 mines regroupées en unités), qui ne publient pas la liste détaillée.

## Ressources : sources plus récentes (2027-01-02)

Demande de Martin : remplacer toute source antérieure à 2024 quand une source récente et fiable existe. Consultées le 2027-01-02.
Scripts : `scripts/ressources/actifs_2026.py` (table `actifs_2026.json`, mines « actives » USGS 2024 rapprochées d'une position) puis
`scripts/ressources/phosphate_potasse_2026.py` (phosphate et potasse, choix point par point écrits dans le script).
Positions nouvelles hors USGS/ICMM/exploitants : OpenStreetMap (ODbL), souvent la ville ou le village voisin (précision « approximative »).

- [USGS, Compilation of GIS Data for the Mineral Industries and Infrastructure in the Indo-Pacific (2024, CC0) : positions](https://www.sciencebase.gov/catalog/item/65caa1aed34ef4b119cb3427) — licence : domaine public / CC0 ; fiabilité : référence officielle.
- [USGS, Compilation of GIS Data for the Mineral Industries of Latin America and the Caribbean (2016, CC0) : positions](https://www.sciencebase.gov/catalog/item/5809354ee4b0f497e78f3f02) — licence : domaine public / CC0 ; fiabilité : référence officielle.
- [IIASA, Global dataset on phosphate mining and beneficiation, version 1.0.0 (2024, CC BY 4.0) : complexes miniers en activité ou en développement ; article dans Earth System Science Data, 2026](https://zenodo.org/records/10676569) — licence : CC BY 4.0 ; fiabilité : jeu scientifique évalué par les pairs.
- [K+S, sites en Europe (site officiel) : mines et positions](https://www.kpluss.com/en-us/about-ks/sites/europe/) — licence : tous droits réservés (fait repris seulement) ; fiabilité : exploitant ou dépôt officiel.
- [K+S, sites dans le monde (site officiel) : Bethune](https://www.kpluss.com/en-us/about-ks/sites/worldwide/) — licence : tous droits réservés (fait repris seulement) ; fiabilité : exploitant ou dépôt officiel.
- [K+S, présentation de l'entreprise (décembre 2026) : fin de production à Sigmundshall](https://www.kpluss.com/.downloads/ir/2026/kpluss-company-presentation-december-2026.pdf) — licence : tous droits réservés (fait repris seulement) ; fiabilité : exploitant ou dépôt officiel.
- [K+S, Bergmannssegen-Hugo : fin de l'extraction en 1994](https://www.kpluss.com/en-us/about-ks/sites/europe/bergmannssegen-hugo/) — licence : tous droits réservés (fait repris seulement) ; fiabilité : exploitant ou dépôt officiel.
- [CBC, fermeture définitive de la mine de Penobsquis-Piccadilly (2018)](https://www.cbc.ca/lite/story/1.4893625) — licence : tous droits réservés (fait repris seulement) ; fiabilité : presse sérieuse.
- [CBC, Mosaic ferme les puits K1 et K2 d'Esterhazy (2021)](https://amp.cbc.ca/news/canada/saskatchewan/mosaic-esterhazy-potash-shafts-closed-flood-risk-1.6054603) — licence : tous droits réservés (fait repris seulement) ; fiabilité : presse sérieuse.
- [Intrepid Potash, rapport annuel 2016 (SEC) : arrêt d'Intrepid West](https://www.sec.gov/Archives/edgar/data/0001421461/000142146117000007/ipi-12312016x10k.htm) — licence : tous droits réservés (fait repris seulement) ; fiabilité : exploitant ou dépôt officiel.
- [Intrepid Potash, présentation des résultats (mars 2026) : sites en activité](https://s28.q4cdn.com/607153883/files/doc_presentations/2026/Mar/09/_March-2026-Earnings-Deck_FINAL.pdf) — licence : tous droits réservés (fait repris seulement) ; fiabilité : exploitant ou dépôt officiel.
- [Mosaic, annonce de la vente de la mine de Carlsbad (décembre 2025)](https://investors.mosaicco.com/press-releases/news-details/2025/Mosaic-Announces-Agreement-to-Sell-Mosaic-Potash-Carlsbad-Inc-to-International-Minerals-Carlsbad-LLC/default.aspx) — licence : tous droits réservés (fait repris seulement) ; fiabilité : exploitant ou dépôt officiel.
- [Mining Weekly, Kalium Lakes (Beyondie) placée sous administration (août 2023)](https://www.miningweekly.com/article/kalium-lakes-goes-into-administration-2023-08-04) — licence : tous droits réservés (fait repris seulement) ; fiabilité : presse sérieuse.
- [Mosaic, rapport technique d'Esterhazy (SEC) : position du puits K3](https://www.sec.gov/Archives/edgar/data/0001285785/000161803422000004/finalesterhazysk1300tech.htm) — licence : tous droits réservés (fait repris seulement) ; fiabilité : exploitant ou dépôt officiel.
- [Mosaic, résultats du 3e trimestre 2026 : Esterhazy, Colonsay et Belle Plaine en activité](https://www.sec.gov/Archives/edgar/data/1285785/000128578526000139/pressreleaseq32026-ex991.htm) — licence : tous droits réservés (fait repris seulement) ; fiabilité : exploitant ou dépôt officiel.
- [UEL, combinat de Gremyachinskoye (district de Kotelnikovo, en russe)](https://uel.ru/about/objects/gok-po-dobyche-i-obogashcheniyu-kaliynykh-soley-gremyachinskogo-mestorozhdeniya/) — licence : tous droits réservés (fait repris seulement) ; fiabilité : exploitant ou entreprise du chantier.
- [EuroChem-VolgaKaliy, adresse à Kotelnikovo (en russe)](https://xn--80aegj1b5e.xn--p1ai/factory/evrohim-volgakaliy) — licence : tous droits réservés (fait repris seulement) ; fiabilité : exploitant ou entreprise du chantier.
- USGS, 2024 Minerals Yearbook, tableau des installations minières (https://doi.org/10.5066/P1KEQASH, CC0) : statut 2024.

Limites connues :
- Restent anciens, faute de source récente avec position : 2 184 points USGS 2017 (métaux critiques, surtout gallium, béryllium, cobalt,
  platine, graphite, lithium, étain) ; 64 points de phosphate (USGS 2002) ; 21 de potasse (vers 2012, dont 7 marqués « non confirmé »).
- Écartés : Ruseifa (Jordanie, doute sur l'activité), Farim-Saliquinhé (pas en production), Chilisai, Gadde Bissik, Conda, Thong Mang (pas de position sourcée), HB (Intrepid, pas de position).
- Bou Craa est au Sahara occidental (territoire contesté) : noté sur la fiche.
