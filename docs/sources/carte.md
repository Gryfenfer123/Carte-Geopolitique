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

## Zones économiques exclusives (2026-12-29)

| Donnée | Source | Lien | Licence | Fiabilité |
|---|---|---|---|---|
| Zones, limites, statut de chaque limite, textes de référence, superficies (`public/data/raw/zee/`, construit par `scripts/zee/construire.mjs` ; tracés simplifiés à 2,5 km) | Flanders Marine Institute, Marine Regions, couches `eez` et `eez_boundaries` (WFS), téléchargées le 2026-12-29 | https://www.marineregions.org/ | CC BY 4.0 | base de référence citée dans la recherche ; sans valeur juridique (avertissement de l'éditeur) |
| Définition de la ZEE, distinction avec la mer territoriale | Convention des Nations unies sur le droit de la mer, articles 3, 55 à 57 | https://www.un.org/depts/los/convention_agreements/texts/unclos/unclos_f.pdf | — | traité |

Le classement de chaque limite (traité, justice, médiane, contestée…) est celui de Marine Regions, repris tel quel.
**Non fait** : récit de chaque litige (nature, état actuel) au-delà des États concernés et des textes cités ; mer territoriale, plateau continental et haute mer non dessinés ; pas de fiche complète par zone.


## Ressources naturelles (2026-12-29)

Fichier `public/data/raw/RESSOURCES.json`, construit par `scripts/ressources/generer.py` (449 sites : cobalt 200, graphite 110, lithium 102, manganèse 37).

| Donnée | Source | Lien | Licence | Fiabilité |
|---|---|---|---|---|
| Nom, coordonnées approximatives, pays, type de gisement | USGS, « Global Distribution of Selected Mines, Deposits, and Districts of Critical Minerals » (Labay et al., 2017), lu sur la copie ArcGIS du NETL | https://www.usgs.gov/data/global-distribution-selected-mines-deposits-and-districts-critical-minerals (doi 10.5066/F7GH9GQR) | domaine public | service géologique national, référence faisant autorité (1 source suffit) ; état 2017 |
| Contexte de la base | USGS, Professional Paper 1802 (Schulz et al., 2017) | https://doi.org/10.3133/pp1802 | domaine public | référence |

Règles appliquées : un site est rattaché à un minerai seulement si l'USGS le nomme ; les 78 entrées « Multiple » (minerais non précisés) sont ignorées ; aucune coordonnée modifiée ; l'état d'exploitation n'est pas donné par la source, il est écrit « non précisé ». Noms de pays traduits en français d'après `FR_NAMES.json` (libellés de l'USGS absents : traduction littérale, « Tibet » affiché « Tibet (Chine) »).
**Pas encore de source (aucun point affiché)** : charbon, gaz, pétrole (piste : Global Energy Monitor, CC BY 4.0, téléchargement par formulaire, à fournir par Martin), uranium, bauxite, cuivre, or, fer, argent, nickel, diamant, chrome, zinc. Le nickel n'est pas déduit des gisements de cobalt.

## Bases de lancement spatial (2026-12-29)

Fiches et carte générées par `scripts/lancement/generer.py`. Chaque rubrique d'une fiche renvoie au numéro de sa source. Toutes consultées le 2026-12-29 (pages lues directement ou par extraits de recherche).

| Site | Sources | Fiabilité |
|---|---|---|
| Centre spatial Kennedy | [NASA : Kennedy Space Center History](https://www.nasa.gov/kennedy/kennedy-space-center-history/) ; [NASA : histoire du Launch Operations Center](https://www.nasa.gov/?p=86840) | 2 sources ou plus |
| Cap Canaveral | [US Space Force, base Patrick : histoire](https://www.patrick.spaceforce.mil/history/) | une seule source |
| Vandenberg | [US Space Force : fiche de la base de Vandenberg](https://www.vandenberg.spaceforce.mil/About-Us/Fact-Sheets/Display/Article/736798/vandenberg-space-force-base/) | une seule source |
| Wallops | [NASA : About Wallops](https://www.nasa.gov/wallops/about/) | une seule source |
| Starbase (SpaceX) | [FAA : projet SpaceX Starship Super Heavy à Boca Chica](https://www.faa.gov/space/stakeholder_engagement/spacex_starship) | une seule source |
| Baïkonour | [ESA : Baikonur Cosmodrome](https://www.esa.int/Science_Exploration/Space_Science/Baikonur_Cosmodrome) ; [Bibliothèque présidentielle de Russie : Baïkonour](https://www.prlib.ru/en/node/619281) ; [NTI : Baikonur Cosmodrome](https://nti.org/?p=31776) ; [RussianSpaceWeb : Baikonur](https://www.russianspaceweb.com/baikonur.html) | 2 sources ou plus |
| Plessetsk | [RussianSpaceWeb : Plesetsk](https://www.russianspaceweb.com/plesetsk.html) ; [ESA : Plessezk, le cosmodrome russe du cercle polaire](https://www.esa.int/Space_in_Member_States/Germany/Plessezk_Russlands_Kosmodrom_am_Polarkreis) | 2 sources ou plus |
| Vostotchny | [RussianSpaceWeb : Vostochny](https://www.russianspaceweb.com/vostochny.html) ; [The Moscow Times : premier lancement depuis Vostotchny (2016)](https://www.themoscowtimes.com/2016/04/28/russia-launches-rocket-from-new-cosmodrome-at-second-attempt-a52723) | 2 sources ou plus |
| Jiuquan | [Gouvernement chinois (Xinhua) : 200e lancement de Xichang, 2024](https://english.www.gov.cn/news/202402/04/content_WS65bf341bc6d0868f4e8e3c71.html) ; [China Great Wall Industry Corporation : sites de lancement](https://cgwic.com/Launchservice/LaunchSite.html) | 2 sources ou plus |
| Taiyuan | [Gouvernement chinois (Xinhua) : 200e lancement de Xichang, 2024](https://english.www.gov.cn/news/202402/04/content_WS65bf341bc6d0868f4e8e3c71.html) ; [China Great Wall Industry Corporation : sites de lancement](https://cgwic.com/Launchservice/LaunchSite.html) | 2 sources ou plus |
| Xichang | [Gouvernement chinois (Xinhua) : 200e lancement de Xichang, 2024](https://english.www.gov.cn/news/202402/04/content_WS65bf341bc6d0868f4e8e3c71.html) ; [China Great Wall Industry Corporation : sites de lancement](https://cgwic.com/Launchservice/LaunchSite.html) | 2 sources ou plus |
| Wenchang | [Gouvernement chinois (Xinhua) : 200e lancement de Xichang, 2024](https://english.www.gov.cn/news/202402/04/content_WS65bf341bc6d0868f4e8e3c71.html) ; [China Great Wall Industry Corporation : sites de lancement](https://cgwic.com/Launchservice/LaunchSite.html) | 2 sources ou plus |
| Centre spatial guyanais (Kourou) | [ESA : Europe's Spaceport in French Guiana](https://www.esa.int/Enabling_Support/Space_Transportation/Europe_s_Spaceport) | une seule source |
| Tanegashima | [JAXA : Tanegashima Space Center](https://global.jaxa.jp/about/centers/tnsc/index.html) | une seule source |
| Uchinoura | [JAXA : Uchinoura Space Center](https://global.jaxa.jp/about/centers/usc/index.html) | une seule source |
| Satish Dhawan (Sriharikota) | [ISRO : Launch Services](https://www.isro.gov.in/launchservices.html) ; [ISRO : Satish Dhawan Space Centre SHAR](https://www.isro.gov.in/SDSC.html) | 2 sources ou plus |
| Māhia (Rocket Lab) | [Rocket Lab : Launch Complex 1 Complete](https://rocketlabusa.com/rocket-lab-launch-complex-1-ready-for-launches) | une seule source |
| Naro | [Korea Times : chronologie jusqu'au 5e lancement de Nuri](https://www.koreatimes.co.kr/business/tech-science/20261007/chronology-of-major-events-leading-to-s-koreas-5th-nuri-space-rocket-launch) ; [JAXA : entretien sur le programme spatial coréen (2012)](https://global.jaxa.jp/article/interview/2012/vol70/index_e.html) ; [Space.com : lancement de la fusée Naro (2013)](https://www.space.com/19332-south-korea-kslv-naro-rocket-photos.html) | 2 sources ou plus |
| Semnan (Imam Khomeini) | [INSS : An Iranian Satellite in Space (2009)](https://www.inss.org.il/publication/an-iranian-satellite-in-space) ; [NASASpaceflight : dix ans après le premier satellite iranien (2019)](https://www.nasaspaceflight.com/2019/02/iran-advancing-rockets-ten-years-first-satellite-launch/) | 2 sources ou plus |
| Sohae | [CSIS Beyond Parallel : travaux à Sohae](https://beyondparallel.csis.org/vertical-engine-test-and-ongoing-construction-at-the-sohae-satellite-launching-station/) ; [38 North (Stimson Center) : premier satellite de reconnaissance nord-coréen (2023)](https://www.38north.org/2023/11/modest-beginnings-north-korea-launches-its-first-reconnaissance-satellite/) | 2 sources ou plus |
| Palmachim | [Times of Israel : images du premier lancement (1988)](https://www.timesofisrael.com/30-years-later-israel-declassifies-footage-of-its-first-satellite-launch/) ; [NASASpaceflight : lancement d'Ofek 13 (2023)](https://www.nasaspaceflight.com/2023/03/ofek-13/) | 2 sources ou plus |
| Andøya | [Andøya Space : premier vol d'essai depuis Andøya Spaceport](https://andoyaspace.no/news-articles/first-test-flight-from-andoya-spaceport-conducted/) ; [ESA : Spectrum takes flight (2025)](https://www.esa.int/Enabling_Support/Space_Transportation/Boost/Spectrum_takes_flight_and_clears_the_launch_pad) ; [Andøya Space : présentation](https://andoyaspace.no/) | 2 sources ou plus |
| Esrange | [SSC : Esrange Space Center](https://sscspace.com/esrange/) | une seule source |

| Donnée | Source | Lien | Licence |
|---|---|---|---|
| Position des points (indicative, un point par site) | Wikidata (P625), recoupé avec Launch Library 2 (pas de tir) ; Kennedy : Launch Library 2 ; Andøya : Launch Library 2 | https://www.wikidata.org/ · https://ll.thespacedevs.com/2.2.0/pad/ | CC0 ; API publique |
| Photos (nom du fichier repris de Wikidata P18 ; auteur et licence lus sur Commons à l'affichage, sans quoi la photo n'apparaît pas) | Wikimedia Commons | https://commons.wikimedia.org/ | propre à chaque fichier |

**Limites** : plusieurs sites ne reposent que sur une source ; Russie (Plessetsk, Vostotchny) et Iran s'appuient en partie sur des sites spécialisés ou la presse faute de page officielle accessible. Le contenu des photos n'a pas pu être contrôlé à l'œil (Wikimedia refusait les demandes depuis l'environnement de travail). Pas de photo : Kennedy, Taiyuan, Naro. Rubriques sans source laissées vides. Liste non exhaustive (ex. Alcântara, SaxaVord, Hokkaido, Kwajalein, Pacific Spaceport non inclus).

## Subdivisions de sept pays de plus (2026-12-29)

| Donnée | Source | Lien | Licence | Fiabilité |
|---|---|---|---|---|
| Argentine (24), Arabie saoudite (13) : contours, noms, chefs-lieux | Natural Earth 5.1.2 (admin 1 + lieux peuplés) et GeoNames, comme les 22 premiers pays | https://www.naturalearthdata.com | Domaine public / CC BY 4.0 | Bonne ; noms français rédigés pour l'atlas |
| Corée du Sud : contours et noms coréens des 16 entités (version du 2026-10-01) | vuski/admdongkor, d'après les limites de Statistics Korea (SGIS) | https://github.com/vuski/admdongkor | CC BY 4.0 (amont : KOGL type 1) | Bonne (dérivé de données officielles) |
| Corée : fusion Gwangju + Jeolla du Sud au 1er juillet 2026 | Seoul Economic Daily ; Gwangju News | https://en.sedaily.com/politics/2026/07/01/ · https://gwangjunewsgic.com | Presse | 2 sources concordantes + la géodonnée |
| Indonésie : contours des 522 kabupaten et villes | OCHA COD-AB (données BPS) | https://data.humdata.org/dataset/cod-ab-idn | CC BY-IGO | Bonne |
| Indonésie : composition des 4 provinces créées en 2022 | Lois 14, 16 et 29 de 2022 (base JDIH de la BPK) ; Detik pour le détail de la loi 15 | https://peraturan.bpk.go.id/Details/217796/uu-no-14-tahun-2022 · https://peraturan.bpk.go.id/Details/217799/uu-no-16-tahun-2022 · https://peraturan.bpk.go.id/Details/232726/uu-no-29-tahun-2022 · https://news.detik.com/berita/d-6205617/ | Textes officiels / presse | Faisant autorité (Papouasie centrale : presse citant la loi) |
| Irlande : contours et noms anglais et irlandais des 31 collectivités (2026) | Tailte Éireann, National Statutory Boundaries | https://www.arcgis.com/sharing/rest/content/items/74b839e09e1c48f2b2fe4efccb52a73d | CC BY 4.0, © Tailte Éireann | Officielle. Coquille « Árannraid Árann » corrigée d'après https://www.gov.ie/ga/comhairle-chontae-thiobraid-%C3%A1rann/ |
| Nouvelle-Zélande : 16 régions (2025), 67 autorités territoriales (2026), superficies | Stats NZ, couches géographiques | https://services2.arcgis.com/vKb0s8tBIA3bdocZ/arcgis/rest/services | CC BY 4.0, © Stats NZ | Officielle |
| Nouvelle-Zélande : 5 autorités unitaires, cas des Chatham | Local Government Commission | https://www.lgc.govt.nz/about-us/about-local-government-in-new-zealand/ | Site officiel | Faisant autorité (une autre page du même site compte les Chatham comme 6e ; on suit celle qui explique la différence) |
| Danemark : contours, population 2024, superficie | Eurostat / GISCO NUTS 2024, niveau 2 | https://ec.europa.eu/eurostat/web/gisco | © EuroGeographics, réutilisation avec mention | Officielle |
| Danemark : 4 régions au 1er janvier 2027 | Loi danoise ; Region Hovedstaden | https://www.retsinformation.dk/eli/lta/2026/56/pdf · https://www.regionh.dk/english/politics/ | Officielle | Faisant autorité |

Laissé vide faute de source branchée : population et superficie (sauf Danemark, et superficie en Nouvelle-Zélande), certains chefs-lieux.

## Drapeaux des territoires ultramarins (2026-12-29)

Images : paquet npm `flag-icons` 7.10.0, dossier `flags/4x3` (https://github.com/lipis/flag-icons), licence MIT copiée dans `public/drapeaux/territoires/LICENSE-flag-icons.txt` ; même collection que les drapeaux des pays du site. Exception à la règle « Wikimedia Commons » : ce n'est pas un fichier Commons.

Règle : seulement un drapeau ou emblème propre au territoire. Sources de son existence et de son statut (consultées le 2026-12-29) :

| Territoires (identifiant) | Source | Fiabilité |
|---|---|---|
| polynesie-francaise, nouvelle-caledonie (deux drapeaux à statut égal), les 14 territoires britanniques et dépendances hors Ascension et Tristan (Sainte-Hélène pour le groupe), porto-rico, guam, iles-vierges-americaines, samoa-americaines, mariannes-du-nord, aruba, curacao, sint-maarten, groenland, iles-feroe, iles-cook, niue, tokelau, ile-christmas (« territorial flag »), ile-norfolk | CIA, The World Factbook, rubrique « Flag », copie https://github.com/factbook/factbook.json (domaine public) | référence unique, copie secondaire d'une publication arrêtée |
| ile-christmas, ile-norfolk (recoupement) | Department of the Prime Minister and Cabinet (Australie), https://www.pmc.gov.au/resources/australian-symbols-booklet/state-and-territory-symbols/symbols-other-territories-australia | autorité |
| tokelau (recoupement) | Gouvernement de Tokelau, https://www.tokelau.org.nz/About+Us/Government/Tokelau+Flag+and+National+Symbol.html | autorité |
| martinique (adopté le 2 février 2023 ; drapeau culturel) | Société française de vexillologie, https://drapeaux-sfv.org/drapeaux-de-france/collectivites-territoriales/departements-d-outre-mer/Departements-d-outre-mer | bonne, une source |
| terres-australes-et-antarctiques-francaises (arrêté 2007-18 du 23 février 2007) | Flags of the World, https://crwflags.com/FOTW/Flags/tf.html | bonne, une source citant le journal officiel des TAAF |
| sainte-helene-ascension-tristan : Ascension (2013), Tristan da Cunha (2002) | https://en.wikipedia.org/wiki/Flags_of_Saint_Helena,_Ascension_and_Tristan_da_Cunha et https://crwflags.com/FOTW/flags/sh-ac.html | moyenne (Wikipédia = piste) ; à recouper avec les sites des deux gouvernements |
| acores (décret régional 4/79/A) | Journal officiel des Açores, https://jo.azores.gov.pt/api/public/ato/7bd389cc-f64f-450a-9987-bc0772d3e7b9/pdfOriginal | autorité |
| madere (décret régional 30/78/M) | Diário da República, https://diariodarepublica.pt/dr/detalhe/decreto-regional/30-1978-329671 | autorité |
| canaries | Gouvernement des Canaries, https://www3.gobiernodecanarias.org/noticias/identidad | autorité |

Sans drapeau, volontairement : guadeloupe, guyane, la-reunion, mayotte, saint-pierre-et-miquelon, saint-barthelemy, saint-martin, wallis-et-futuna, clipperton (pas de drapeau local officiel établi) ; akrotiri, dhekelia, pays-bas-caribeens (les trois îles ont chacune le leur, absent de la collection), svalbard, jan-mayen, ile-bouvet, iles-cocos (drapeau local non adopté officiellement), iles-heard-et-macdonald.
