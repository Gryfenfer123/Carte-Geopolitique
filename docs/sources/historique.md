# Sources — chantier historique (carte historique)

Format : voir `README.md`. Consultation : 2026-10-23 et 2026-10-24.

| Date | Ce qui a été fait / touché | Source | Lien précis | Licence | Fiabilité |
|---|---|---|---|---|---|
| 2026-10-23 | Tous les contours, noms anglais, dates (instantanés) et identifiants de la carte historique | Cliopatria v0.2.1, Seshat Global History Databank (Bennett et al., Scientific Data, 2025) | https://github.com/Seshat-Global-History-Databank/cliopatria ; https://doi.org/10.1038/s41597-025-04516-9 | CC BY 4.0 | secondaire (base de données savante) ; les auteurs avertissent que frontières, noms et dates sont débattus |
| 2026-10-23 | Noms français (1 210 libellés) | Wikidata, libellés français des éléments (identifiants Wikidata de Cliopatria) | https://www.wikidata.org/wiki/Special:EntityData/<Qxxx>.json (une requête par lot) | CC0 | secondaire/tertiaire ; identifiants parfois faux, filtrés (voir `construire_noms_fr.py`) |
| 2026-10-23 | 344 noms français proposés (traductions) | Proposition de Claude, NON sourcée, signalée « à relire » dans la fiche | `scripts/historique/traductions_fr.json` | — | SOURCE MANQUANTE : à valider par Martin |
| 2026-10-24 | Calage des contours sur la côte réelle : retrait de ce qui est en pleine mer | Natural Earth, terres émergées 1:10 m (« ne_10m_land »), fichier GeoJSON du dépôt nvkelso/natural-earth-vector (commit ca96624a, consulté le 2026-10-24) | https://github.com/nvkelso/natural-earth-vector/blob/master/geojson/ne_10m_land.geojson ; https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-land/ | domaine public (Natural Earth) | secondaire (trait de côte d'AUJOURD'HUI : mer d'Aral, delta du Nil, polders, lac Tchad ont changé) |
| 2026-10-24 | Dates exactes de naissance/disparition d'États : 493 propositions, dont 420 appliquées (voir `corrections_dates_rapport.json`) | Wikidata, propriétés P571 (date de création), P576 (date de dissolution), repli P580/P582 ; l'élément et la propriété de chaque correction sont dans `scripts/historique/corrections_dates_wikidata.txt` | https://www.wikidata.org/wiki/<Qxxx> (élément indiqué sur chaque ligne) | CC0 | tertiaire/à recouper : une correction n'est appliquée que si elle tombe entre deux instantanés de Cliopatria (garde-fou « fenêtre »), sinon elle est refusée |
| 2026-10-24 | Date du traité de Verdun (843) : Francs de l'Ouest / de l'Est / du Milieu | Wikipédia anglais, « Treaty of Verdun » : traité du 10 août 843 | https://en.wikipedia.org/wiki/Treaty_of_Verdun | CC BY-SA 4.0 | tertiaire / à recouper (date unanimement admise) |
| 2026-10-24 | Hugues Capet, début de la monarchie capétienne (987) | Wikipédia anglais, « Hugh Capet » : élu et sacré en juin 987 | https://en.wikipedia.org/wiki/Hugh_Capet | CC BY-SA 4.0 | tertiaire / à recouper |
| 2026-10-24 | Prise de Bagdad par les Mongols (1258) — correction REFUSÉE par le garde-fou (aucune entité ne reprend le territoire) | Wikipédia anglais, « Siege of Baghdad (1258) » : reddition le 10 février 1258 | https://en.wikipedia.org/wiki/Siege_of_Baghdad_(1258) | CC BY-SA 4.0 | tertiaire / à recouper |
| 2026-10-24 | Chute de Kaifeng et début des Song du Sud (1127) | Wikipédia anglais, « Southern Song » : fondation en 1127, incident de Jingkang en 1127 | https://en.wikipedia.org/wiki/Southern_Song | CC BY-SA 4.0 | tertiaire / à recouper |
| 2026-10-24 | Fin des Tang, début des Liang postérieurs (907) | Wikipédia anglais, « Later Liang (Five Dynasties) » : abdication du dernier empereur Tang en 907 | https://en.wikipedia.org/wiki/Later_Liang_(Five_Dynasties) | CC BY-SA 4.0 | tertiaire / à recouper |
| 2026-10-24 | Fin des Yuan en Chine (1368) | Wikipédia anglais, « Yuan dynasty » : Dadu prise le 14 septembre 1368 | https://en.wikipedia.org/wiki/Yuan_dynasty | CC BY-SA 4.0 | tertiaire / à recouper |
| 2026-10-24 | Fondation traditionnelle de l'État ottoman (vers 1299) | Wikipédia anglais, « History of the Ottoman Empire » : date traditionnelle « vers 1299 » | https://en.wikipedia.org/wiki/History_of_the_Ottoman_Empire | CC BY-SA 4.0 | tertiaire ; date approximative |
| 2026-10-24 | Audit des frontières (comparaisons, aucune donnée modifiée) | Historical Basemaps (aourednik, lu seulement) ; Natural Earth pays 1:50 m ; Wikipédia « List of largest empires » ; Wikidata | https://github.com/aourednik/historical-basemaps ; https://en.wikipedia.org/wiki/List_of_largest_empires | GPL-3.0 (lu, rien copié) ; domaine public ; CC BY-SA 4.0 ; CC0 | voir `docs/chantiers/historique_audit_2026-10-24.md` |

## Méthode des dates (important)
- Convention : pour un événement de l'année D, la nouvelle situation s'affiche à partir de l'année D (l'ancienne jusqu'à D-1).
- Les FORMES ne changent pas : on avance ou recule seulement les bornes de chaque ligne. Entre l'ancien instantané et la date
  corrigée, c'est la forme de l'instantané suivant qui est affichée (approximation, pas un contour redessiné).
- Déductions : quand une entité naît plus tôt sur le territoire d'une autre qui s'arrêtait à l'instantané suivant, l'ancienne
  s'arrête la veille (même date, source de la naissance). Idem pour une reprise avancée (une seule entité reprend l'essentiel).
  Ces cas sont marqués « déduit » dans `scripts/historique/corrections_dates_rapport.json`.
- Les dates antérieures à l'an 1 ne sont pas utilisées (la convention d'écriture des années avant J.-C. de Wikidata n'a pas été vérifiée).

### Registre complet des dates (2026-10-27)
- `scripts/historique/wikidata_dates_brut.json` : dates brutes Wikidata (P571, P576, P580, P582, P1365, P1366) de 1 212 entités, consultées le 2026-10-27, licence CC0, fiabilité moyenne (définitions parfois différentes de Cliopatria).
- `docs/sources/historique_dates_registre.csv` : une ligne par naissance, disparition ou changement de forme, avec date d'origine, date Wikidata, date finale, statut et lien précis (`wikidata.org/wiki/<Q>#<propriété>`).
- Statuts : appliquée, identique, refusée (garde-fou), divergence (date hors fenêtre, probablement autre entité : non appliquée), imprécis, ambigu, source manquante, avancé (déduit). Les changements de forme internes sont « source manquante » : non sourcés, donc non modifiés.
- Généré hors ligne par `scripts/historique/generer_registre_dates.py`.

### Wikipédia en secours (2026-10-28)
- `scripts/historique/wikipedia_dates_brut.json` : paramètres `year_start` / `year_end` de l'infobox de la page Wikipédia (anglais) liée à l'identifiant Wikidata, API MediaWiki, consultés le 2026-10-28, licence CC BY-SA 4.0, fiabilité moyenne (année seule, à recouper). Utilisés SEULEMENT quand Wikidata n'a aucune date exploitable pour ce territoire ; années « circa », siècles et fourchettes exclus. Même fenêtre et mêmes garde-fous que pour Wikidata. Le lien de chaque ligne du registre pointe vers la page Wikipédia.
- Un identifiant Wikidata partagé par plusieurs territoires de Cliopatria n'est attribué qu'au territoire qui apparaît le premier (création) ou disparaît le dernier (fin) ; en cas d'égalité, aucune date n'est appliquée.

### Fenêtre des dates assouplie (2026-10-28)
- Un relevé « P » décrit l'année P, pas un instant : un événement daté de P elle-même est retenu (ex. Autriche-Hongrie 1918, Estonie 1918). Cran 2 : l'intervalle précédent est aussi accepté (ex. Almoravides 1040, Empire d'Autriche 1804, Confédération du Rhin 1806). Les formes ne bougent pas, seule la date d'affichage change.

### Corrections de formes (2026-10-28)
- `scripts/historique/corrections_formes_manuelles.json` : 6 règles, chacune avec sa source (dates de création P571 des États concernés sur Wikidata, CC0 ; surfaces de Cliopatria elle-même, CC BY 4.0). On ne dessine rien de nouveau : on retire d'un contour une zone déjà dessinée ailleurs par la source.

## Chevauchements entre entités (2026-10-30)
Une ligne par décision dans `docs/sources/historique_chevauchements.csv` (entités, années, part recouverte, décision, motif, contrôle des dates, liens).
- Pour chaque paire : article Wikipédia (en) de chaque entité (CC BY-SA 4.0, fiabilité bonne, classement à contre-vérifier sur la page) et dates Wikidata de naissance/fin (CC0, `wikidata_dates_brut.json`).
- Le « contrôle des dates » compare la naissance Wikidata du nouvel État (ou la fin de l'ancien) à l'année du recouvrement ; « ✘ NON CONFIRMÉ » = Wikidata ne l'appuie pas (souvent l'identifiant renvoie à l'État moderne) : à regarder en priorité.
- Fond de carte : NASA GIBS, Blue Marble Shaded Relief + Bathymetry (image du domaine public, usage libre avec mention) ; Esri World Imagery (conditions Esri, mention affichée).

## Îles ajoutées (2026-10-31)
| Date | Ce qui a été fait | Source | Lien précis | Licence | Fiabilité |
|---|---|---|---|---|---|
| 2026-10-31 | Arctique canadien rattaché au Canada dès 1880 (décret du 31 juillet 1880, en vigueur le 1er septembre) | Archives canadiennes, « Transfer of the Arctic Territories » | https://canadianmysteries.ca/sites/franklin/archive/text/TransferTerritories_en.htm | Lecture, non reproduit | Bonne |
| 2026-10-31 | Tahiti et Moorea à la France dès 1880 (annexion le 29 juin 1880) ; seule la date de Tahiti est sourcée | Hérodote.net, « 29 juin 1880 » | https://www.herodote.net/29_juin_1880-evenement-18800629.php | Lecture, non reproduit | Bonne |
| 2026-10-31 | Dodécanèse : Italie 1912–1946, Grèce dès 1947 | Encyclopædia Britannica, « Dodecanese » | https://www.britannica.com/place/Dodecanese | Lecture, non reproduit | Élevée |
| 2026-10-31 | Svalbard : souveraineté norvégienne effective en 1925 (traité de 1920) | Storting, « The Svalbard Treaty » | https://stortinget.no/en/In-English/About-the-Storting/historical-highlights/the-svalbard-treaty/ | Lecture, non reproduit | Élevée |
| 2026-10-31 | Contours des îles | Natural Earth 10 m, terres émergées | https://github.com/nvkelso/natural-earth-vector | Domaine public | Élevée |

Limites : trou Tahiti 1940-1944 (Vichy exclu, ralliement non sourcé) ; l'Arctique est étiqueté « British Colonial Empire » jusqu'en 1931 car Cliopatria ne dessine un Canada qu'à partir de 1932 ; autres archipels non ajoutés faute de dates sourcées.

## Précision des côtes et des lacs (2026-11-01)
| Date | Ce qui a été fait | Source | Lien précis | Licence | Fiabilité |
|---|---|---|---|---|---|
| 2026-11-01 | Rives des grands lacs (≥ 1 000 km²) suivies | Natural Earth 10 m, lacs (ne_10m_lakes) | https://github.com/nvkelso/natural-earth-vector/blob/master/geojson/ne_10m_lakes.geojson | Domaine public | Élevée |
| 2026-11-01 | Trois carrés « Allemagne nazie » près de Monaco retirés (mal placés) | Cliopatria v0.2.1 ; position de Monaco : Natural Earth 10 m | https://github.com/nvkelso/natural-earth-vector | CC BY 4.0 / domaine public | Élevée pour la position ; l'occupation allemande de Monaco (1943-44) n'est pas dessinée, faute de contour |

## Côte détaillée GSHHG et îles complétées (2026-11-02)

| Date | Ce qui a été fait / touché | Source | Lien précis | Licence | Fiabilité |
|---|---|---|---|---|---|
| 2026-11-02 | Côtes et rives des lacs ≥ 100 km² : les contours sont recalés sur ce trait de côte (remplace Natural Earth 10 m + lacs ≥ 1000 km²) | GSHHG 2.3.7 (Global Self-consistent, Hierarchical, High-resolution Geography Database), résolution pleine « f » ; Wessel & Smith 1996, J. Geophys. Res. 101(B4) | https://www.soest.hawaii.edu/pwessel/gshhg/ (dépôt utilisé : https://github.com/GenericMappingTools/gshhg-gmt) | LGPL v3 | Haute (base de référence mondiale, ≈ 1 : 100 000 ou mieux) |
| 2026-11-02 | Îles complétées : une île ≤ 20 000 km² déjà couverte à ≥ 50 % par une entité l'est entièrement, moins les autres entités actives à la même époque (aucune donnée de date ajoutée) | Mêmes îles GSHHG + contours Cliopatria v0.2.1 ; règle de complétion de Claude (`scripts/historique/iles_completees.py`) | voir ci-dessus | LGPL v3 / CC BY 4.0 | Moyenne : la règle est une convention de dessin, pas une donnée historique ; limite : île partiellement couverte supposée entièrement à l'État |

## Correction du 2026-11-03 : bug de la côte, lacs dans les pays

| Date | Ce qui a été fait / touché | Source | Lien précis | Licence | Fiabilité |
|---|---|---|---|---|---|
| 2026-11-03 | Côte GSHHG corrigée (les contours en longitude 0-360 sont « déroulés » au méridien de Greenwich) ; les lacs ne sont plus retirés de la terre, sauf mers fermées ≥ 300 000 km² (Caspienne) | GSHHG 2.3.7 (voir ligne du 2026-11-02) | https://www.soest.hawaii.edu/pwessel/gshhg/ | LGPL v3 | Haute |
| 2026-11-03 | Lacs ≥ 500 km² attribués aux lignes voisines (partage de Voronoï des points de rive, ≤ 0,3° ; liseré ≤ 0,1°), sans chevauchement (`scripts/historique/lacs_completes.py`) | Lacs GSHHG 2.3.7 niveau 2 (îles de lac niveau 3 retirées) ; règle de Claude | idem | LGPL v3 | Moyenne : convention de dessin (un lac frontalier est coupé à mi-distance des rives, pas selon la frontière juridique réelle) |

## Fiche d'un État (2026-12-26)

Aucune source nouvelle : la fiche affiche des données et des sources **déjà** inscrites ci-dessus et dans `historique_familles.md`. Les lignes suivantes disent d'où vient chaque information affichée.

| Date | Ce qui a été fait / touché | Source | Lien précis | Licence | Fiabilité |
|---|---|---|---|---|---|
| 2026-12-26 | Fiche d'un État : nom d'origine, période, ensembles d'appartenance, superficie par année (champ « Area » de chaque contour, arrondi à 3 chiffres à l'affichage, additionné quand l'État est dessiné en plusieurs morceaux la même année ; jamais recalculé) | Cliopatria v0.2.1, Seshat Global History Databank (ligne du 2026-10-23), avec les corrections de dates sourcées plus haut | https://github.com/Seshat-Global-History-Databank/cliopatria | CC BY 4.0 (crédit affiché au bas de la fiche) | Celle de Cliopatria ; la superficie est un ordre de grandeur issu de contours simplifiés (dit sur la fiche), pas une mesure officielle |
| 2026-12-26 | Sources de la lignée de couleurs affichées dans la fiche (`public/data/historique/familles_sources.json`) | **Copie générée** du registre `historique_familles.md` (`scripts/historique/familles/exporter_sources_publiques.py` à partir de `familles.json`) : mêmes pages, mêmes constats, mêmes dates de contrôle ; seuls titre, lien, type, constat et date sont publiés (pas la licence ni la fiabilité) | voir `historique_familles.md` (un lien précis par source) | liens et courts constats seulement | Celle du registre ; le test `tester-fiche.mjs` refuse une copie différente de `familles.json` |
| 2026-12-26 | Liens Wikipédia et Wikidata en bas de la fiche, étiquetés « pistes de lecture, non contrôlées » | Colonnes Wikipédia et Wikidata de Cliopatria (liens seulement, aucun texte repris) | idem Cliopatria | liens ; contenus Wikipédia CC BY-SA 4.0, Wikidata CC0 | **Aucune** : pistes, jamais preuves (barème de preuve de `README.md`) ; rien n'est affiché comme acquis à partir d'elles |
| 2026-12-26 | Traduction française du nom d'un État | Libellés français de Wikidata (ligne du 2026-10-23) ou proposition de Claude, **affichée « proposée, à confirmer »** dans la fiche quand elle n'est pas sourcée | voir lignes du 2026-10-23 | CC0 / — | Libellés Wikidata : secondaire ; propositions : SOURCE MANQUANTE, à valider par Martin |

## Liens Wikipédia/Wikidata retirés et noms français corrigés (2026-12-26)

Aucune donnée ajoutée : on a **retiré** 79 entrées de liens (123 champs de lien vidés dans 100 lignes de métadonnées : une entrée peut en viser plusieurs) et corrigé 6 noms. Le détail, une ligne par correction avec sa raison, est dans le registre lisible **`historique_liens_retires.md`** (généré à partir de `scripts/historique/corrections_liens.json` et `corrections_noms_fr.json`).

| Date | Ce qui a été fait / touché | Source (titre, auteur ou organisme) | Lien précis | Licence / droits | Fiabilité |
|---|---|---|---|---|---|
| 2026-12-26 | Retrait de liens Wikipédia/Wikidata qui désignent un autre sujet que l'État de la carte (détection : même identifiant donné à des États de noms différents ; dates Wikidata sans recoupement avec la carte ; titre sans mot du nom ; puis examen un par un) | Colonnes Wikipédia et Wikidata de Cliopatria v0.2.1 + dates Wikidata (`scripts/historique/wikidata_dates_brut.json`, 2026-10-23/24) ; registre des dates du projet | `docs/sources/historique_liens_retires.md` | CC BY 4.0 (Cliopatria) ; CC0 (Wikidata) | Constat d'**incohérence interne** (pas un fait historique) : tertiaire / à recouper ; aucun lien ajouté |
| 2026-12-26 | Identité de l'identifiant Q204077 (« Cao » = le général Cao Cao, une personne) | Wikidata, élément Q204077 | https://www.wikidata.org/wiki/Q204077 (consulté le 2026-12-26) | CC0 | Tertiaire / à recouper (sert à constater une erreur, pas à établir un fait) |
| 2026-12-26 | « Principality of Serbia » sur Wikipédia = principauté de 1815–1882 (≠ principauté du haut Moyen Âge de la carte, 768–961) | Wikipédia en anglais, « Principality of Serbia » et « Grand Principality of Serbia » (bandeaux d'homonymie) | https://en.wikipedia.org/wiki/Principality_of_Serbia ; https://en.wikipedia.org/wiki/Principality_of_Rascia (consultés le 2026-12-26) | CC BY-SA 4.0 | Tertiaire / à recouper (sert à constater une homonymie) |
| 2026-12-26 | Noms français corrigés : « Yougoslavie » (1919–1945), « Ceylan », « Norvège-Danemark », « Principauté de Serbie » ; libellés retirés : « Great Yuan », « Luxembourg » | Traductions littérales du nom d'origine, **proposées par Claude, non sourcées, « à confirmer »** dans la fiche ; ancien libellé Wikidata retiré car venu d'un identifiant d'un autre État | `scripts/historique/corrections_noms_fr.json` | — | SOURCE MANQUANTE pour les traductions (elles restent signalées « à relire ») |


## Autres écritures pour la recherche d'un État (2026-12-31)

| Écriture ajoutée | Nom dans la carte | Source | Fiabilité |
|---|---|---|---|
| Kin | Grands Jin (dynastie jurchen, 1115-1234) | Encyclopædia Universalis, entrée « JIN ou KIN, dynastie de la Chine du Nord (1115-1234) » : https://www.universalis.fr/index/jin-kin/ | Encyclopédie de référence ; sert seulement à retrouver l'État, aucun texte repris |

## Emblèmes, lot 2 (2026-12-31)
Lignes et liens : `historique_drapeaux.md`. Fiabilité : « source unique » = seule la page du fichier sur Commons a été lue (attribution d'usage courant, non recoupée). Recoupées : royal.uk (Union Jack, 1801) et elysee.fr (tricolore), organismes officiels ; bar.admin.ch (croix suisse, 1814 et 1889), Archives fédérales ; iranicaonline.org, encyclopédie universitaire ; crwflags.com (FOTW), association de vexillologie ; medievalists.net, vulgarisation. FOTW signale pour le Portugal le retrait de la croix de l'Ordre du Christ sous Jean III (1521). Licences lues sur Commons : libres (Géorgie : GFDL / CC BY-SA ; Timourides : GFDL).

## Noms qui changent avec l'année (2026-12-31)

- Royaume-Uni à partir du 1er janvier 1801 : royal.uk, https://www.royal.uk/union-jack (source de référence).
- Estado Novo, 1933-1974 : Parlement portugais, https://www.parlamento.pt/Parlamento/Paginas/EstadoNovo.aspx (source de référence).
- 10 octobre 2010 (fin des Antilles néerlandaises) : gouvernement néerlandais, https://www.government.nl/themes/government-and-democracy/caribbean-parts-of-the-kingdom (autonomie de Curaçao et Saint-Martin) et https://smn-news.com/st-maarten-st-martin-news/7024-the-kingdom-of-the-netherlands-new-constitutional-structure (fin du pays « Antilles néerlandaises »).
- « Cabinda » (tracé de 2024) et « Îles néerlandaises des Caraïbes » (tracé de 2024) : libellés géographiques, choisis d'après la position des tracés dans les données (contrôlée par leurs coordonnées).
