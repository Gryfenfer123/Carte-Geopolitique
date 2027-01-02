# Sources — chantier indicateurs

Consultées le 2026-12-31. Fichier **généré** par `scripts/indicateurs/importer.py` (ne pas l'éditer à la main).

**Règle (Martin, 2026-12-26)** : une source de référence qui fait autorité suffit ; on la contrôle avec d'autres
quand il en existe ; si l'écart est trop important, le chiffre n'est pas affiché tant qu'il n'est pas revérifié. La liste des chiffres
écartés est dans `indicateurs-ecarts.csv`. Les tolérances sont écrites dans le programme (tableau `PLAN`),
les écarts revérifiés et acceptés aussi (tableau `VERIFIES`).

- « indépendant » : autre organisme ou autre calcul. « recopie » : même donnée d'origine rediffusée,
  le contrôle ne vérifie que la transcription. Au-delà de trois ans d'écart, aucune comparaison.
- Valeur affichée : la dernière année disponible, jamais avant 2016 ; les prévisions ne sont pas reprises.
- Évolution (`public/data/raw/series/`) : toutes les années publiées depuis 1950.
- Droits de réutilisation : **à vérifier source par source avant toute ouverture au public ou offre payante**.
- Retiré : `nb_ambassades` (Lowy Institute) — aucun fichier source récupérable.

« Concordance » : nombre de chiffres confirmés par 1, 2 ou 3 sources indépendantes (la source affichée compte).

## Définitions à connaître

- **Réfugiés** (accueillis, origine, pour 1 000 hab.) : réfugiés **et** « autres personnes ayant besoin d'une protection
  internationale » du HCR (surtout des Vénézuéliens). La recopie Banque mondiale est comparée aux seuls réfugiés.
- Les réfugiés de **Palestine** relèvent de l'UNRWA et ne sont **pas** comptés dans les réfugiés du HCR.
- **Catastrophes** : nombre de déplacements dans l'année (une personne déplacée deux fois compte deux fois).
- **Taux de protection** : décisions de première instance seulement, hors dossiers clos sans décision ; pays avec au
  moins 100 décisions dans l'année.
- **Morts en migration** (OIM) : minimum connu, compté là où l'incident a eu lieu (les morts en haute mer sans pays ne
  sont pas rattachés).
- **Conflits** (UCDP, CC BY 4.0) : morts des violences organisées qui ont eu lieu sur le territoire, pas la nationalité. L'UCDP n'a pas d'entrée « Palestine » :
  les morts de Gaza et de Cisjordanie sont comptés avec Israël.
- **Ventes d'armes** (SIPRI) : armes majeures, en indice de volume « TIV » (pas un prix), cumul de 5 ans. Usage
  non commercial avec mention de la source : à revérifier avant ouverture au public. OIM : CC BY-IGO.
- **Sous-alimentation** (FAO) : la valeur 2,5 signifie « 2,5 % ou moins ».
- **Effectifs OTAN** : définition OTAN, différente de l'IISS (indicateur « Effectifs de l'armée ») : ne pas mélanger.
- **Années plus récentes** (2026-12-31) : pour les médecins (OCDE, même statut) et les parts du PIB et du commerce
  (comptes nationaux de l'ONU), une année plus récente est reprise si les deux sources concordent (2 %, ou 0,05 médecin /
  0,5 point) à la dernière année de la source principale. De même pour le stress hydrique (base ODD de l'ONU, mêmes
  données FAO) et l'aide reçue (base du CAD de l'OCDE). Ces chiffres comptent comme « 1 source ».
- **Médecins** : quand l'OMS et la Banque mondiale divergent, l'OCDE arbitre (collecte en partie commune avec l'OMS).
- Droits : HCR CC BY 4.0, IDMC CC BY-IGO (tel qu'indiqué par les éditeurs ou HDX) ; à revérifier avant ouverture au public.

## Ressources, presse, aide (ajoutés le 2026-12-27)

- **Production** de pétrole (pétrole brut et autres liquides), gaz, charbon : EIA (domaine public), comparée à
  l'Energy Institute après conversion en énergie. Les définitions diffèrent (liquides de gaz, biocarburants, qualité
  du charbon) : le contrôle ne vérifie que l'ordre de grandeur (tolérance de 30 à 45 %).
- **Minerais** : part de la production **minière** mondiale (pas le raffinage, ni les réserves), USGS (domaine public).
  Seuls les pays nommés par l'USGS ont un chiffre ; les autres sont regroupés dans « autres pays ».
- **Dépendances** : un chiffre négatif signifie que le pays exporte plus qu'il n'importe.
- **Stress hydrique** : eau prélevée en % de l'eau renouvelable disponible (peut dépasser 100 %).
- **Liberté de la presse** : score RSF, 100 = le plus libre ; méthode changée en 2022. Droits de réutilisation RSF à vérifier.
- **Aide** : aide publique au développement. « Donnée » ne couvre que les pays qui la déclarent à l'OCDE (pas la Chine).

## Séries (graphiques d'évolution)

Mêmes sources et mêmes licences que ci-dessus, contrôle refait année par année. Beaucoup d'années anciennes n'ont
aucune source de contrôle : elles reposent alors sur la seule source affichée. Les chiffres anciens suivent la
définition de la source (ex. SIPRI : « Germany » avant 1990 = Allemagne de l'Ouest ; ONU : frontières actuelles).
Les noms des territoires sans tracé sur la carte viennent du navigateur (Unicode CLDR), leurs codes de la norme ISO 3166.

| Indicateur | Source affichée | Contrôle | Sources en plus | Pays | Années | Concordance 1 / 2 / 3+ | Écartés |
|---|---|---|---|---|---|---|---|
| `population` | [Banque mondiale](https://data.worldbank.org/indicator/SP.POP.TOTL) | [ONU, World Population Prospects 2024](https://population.un.org/wpp/downloads) (indépendant) | [Bureau du recensement des États-Unis, base internationale](https://www.census.gov/data-tools/demo/data/idb/dataset/idbzip.zip) | 203 | 2025–2025 | 0 / 54 / 149 | 13 |
| `esperance_vie` | [ONU, World Population Prospects 2024](https://population.un.org/wpp/downloads) | [OMS, Global Health Observatory](https://www.who.int/data/gho) (indépendant) | [Bureau du recensement des États-Unis, base internationale](https://www.census.gov/data-tools/demo/data/idb/dataset/idbzip.zip) | 215 | 2023–2025 | 85 / 49 / 81 | 22 |
| `fecondite` | [ONU, World Population Prospects 2024](https://population.un.org/wpp/downloads) | [Banque mondiale](https://data.worldbank.org/indicator/SP.DYN.TFRT.IN) (recopie) | [Bureau du recensement des États-Unis, base internationale](https://www.census.gov/data-tools/demo/data/idb/dataset/idbzip.zip) | 236 | 2023–2024 | 122 / 114 / 0 | 1 |
| `age_median` | [ONU, World Population Prospects 2024](https://population.un.org/wpp/downloads) | [Our World in Data (reprise ONU)](https://ourworldindata.org/grapher/median-age) (recopie) | [Bureau du recensement des États-Unis, base internationale](https://www.census.gov/data-tools/demo/data/idb/dataset/idbzip.zip) | 237 | 2023–2025 | 91 / 146 / 0 | 0 |
| `urbanisation` | [Our World in Data (ONU, World Urbanization Prospects 2025)](https://ourworldindata.org/grapher/share-of-population-urban) | [Banque mondiale](https://data.worldbank.org/indicator/SP.URB.TOTL.IN.ZS) (indépendant) | — | 236 | 2025–2025 | 21 / 215 / 0 | 0 |
| `taux_natalite` | [ONU, World Population Prospects 2024](https://population.un.org/wpp/downloads) | [Banque mondiale](https://data.worldbank.org/indicator/SP.DYN.CBRT.IN) (recopie) | [Bureau du recensement des États-Unis, base internationale](https://www.census.gov/data-tools/demo/data/idb/dataset/idbzip.zip) | 235 | 2023–2025 | 118 / 117 / 0 | 2 |
| `taux_mortalite` | [ONU, World Population Prospects 2024](https://population.un.org/wpp/downloads) | [Banque mondiale](https://data.worldbank.org/indicator/SP.DYN.CDRT.IN) (recopie) | [Bureau du recensement des États-Unis, base internationale](https://www.census.gov/data-tools/demo/data/idb/dataset/idbzip.zip) | 233 | 2023–2025 | 91 / 142 / 0 | 4 |
| `solde_migratoire` | [ONU, World Population Prospects 2024](https://population.un.org/wpp/downloads) | [Banque mondiale](https://data.worldbank.org/indicator/SM.POP.NETM) (recopie) | — | 237 | 2023–2025 | 237 / 0 / 0 | 0 |
| `densite_population` | [ONU, World Population Prospects 2024](https://population.un.org/wpp/downloads) | [Banque mondiale](https://data.worldbank.org/indicator/EN.POP.DNST) (indépendant) | [Bureau du recensement des États-Unis, base internationale](https://www.census.gov/data-tools/demo/data/idb/dataset/idbzip.zip) | 226 | 2023–2024 | 190 / 12 / 24 | 11 |
| `pop_moins_15` | [Banque mondiale](https://data.worldbank.org/indicator/SP.POP.0014.TO.ZS) | aucune | [Bureau du recensement des États-Unis, base internationale](https://www.census.gov/data-tools/demo/data/idb/dataset/idbzip.zip)<br>[Eurostat](https://ec.europa.eu/eurostat/databrowser/view/demo_pjanind) | 167 | 2025–2025 | 1 / 126 / 40 | 49 |
| `pop_plus_65` | [Banque mondiale](https://data.worldbank.org/indicator/SP.POP.65UP.TO.ZS) | aucune | [Bureau du recensement des États-Unis, base internationale](https://www.census.gov/data-tools/demo/data/idb/dataset/idbzip.zip)<br>[Eurostat](https://ec.europa.eu/eurostat/databrowser/view/demo_pjanind) | 196 | 2025–2025 | 1 / 159 / 36 | 20 |
| `refugies_accueillis` | [HCR (Agence de l'ONU pour les réfugiés)](https://www.unhcr.org/refugee-statistics/) | [Banque mondiale (reprise HCR)](https://data.worldbank.org/indicator/SM.POP.RHCR.EA) (recopie) | — | 189 | 2016–2025 | 189 / 0 / 0 | 0 |
| `refugies_pour_1000_hab` | [HCR, rapporté à la population (ONU)](https://www.unhcr.org/refugee-statistics/) | aucune | — | 189 | 2016–2025 | 189 / 0 / 0 | 0 |
| `refugies_origine` | [HCR (Agence de l'ONU pour les réfugiés)](https://www.unhcr.org/refugee-statistics/) | [Banque mondiale (reprise HCR)](https://data.worldbank.org/indicator/SM.POP.RHCR.EO) (recopie) | — | 212 | 2019–2025 | 212 / 0 / 0 | 0 |
| `demandeurs_asile` | [HCR (Agence de l'ONU pour les réfugiés)](https://www.unhcr.org/refugee-statistics/) | aucune | — | 189 | 2016–2025 | 189 / 0 / 0 | 0 |
| `refugies_palestine_unrwa` | [UNRWA, via la base du HCR](https://www.unhcr.org/refugee-statistics/) | aucune | — | 4 | 2025–2025 | 4 / 0 / 0 | 0 |
| `deplaces_internes_conflits` | [IDMC, via la base du HCR](https://www.internal-displacement.org/database/displacement-data/) | [IDMC, fichier Global Internal Displacement Database](https://data.humdata.org/dataset/0b1c4dc1-6ae5-4e2d-8e32-2111d0e10697/resource/761feae0-f812-4f0f-8e38-54b5526baf85/download/idmc_internal_displacement_conflict-violence_disasters-39.xlsx) (recopie) | — | 76 | 2016–2025 | 76 / 0 / 0 | 0 |
| `deplacements_catastrophes` | [IDMC (Observatoire des situations de déplacement interne)](https://www.internal-displacement.org/database/displacement-data/) | aucune | — | 208 | 2016–2024 | 208 / 0 / 0 | 0 |
| `apatrides` | [HCR (Agence de l'ONU pour les réfugiés)](https://www.unhcr.org/refugee-statistics/) | aucune | — | 94 | 2025–2025 | 94 / 0 / 0 | 95 |
| `migrants_pct_population` | [ONU (DESA), via la Banque mondiale](https://data.worldbank.org/indicator/SM.POP.TOTL.ZS) | aucune | — | 215 | 2024–2024 | 215 / 0 / 0 | 0 |
| `refugies_retournes` | [HCR (Agence de l'ONU pour les réfugiés)](https://www.unhcr.org/refugee-statistics/) | aucune | — | 212 | 2019–2025 | 212 / 0 / 0 | 0 |
| `asile_taux_protection` | [HCR, décisions d'asile de première instance](https://www.unhcr.org/refugee-statistics/) | aucune | — | 118 | 2016–2025 | 118 / 0 / 0 | 0 |
| `morts_migrants` | [OIM, projet « Missing Migrants » (minimum connu)](https://missingmigrants.iom.int/) | aucune | — | 149 | 2018–2025 | 149 / 0 / 0 | 0 |
| `transferts_recus` | [Banque mondiale](https://data.worldbank.org/indicator/BX.TRF.PWKR.CD.DT) | aucune | — | 186 | 2016–2025 | 186 / 0 / 0 | 0 |
| `transferts_recus_pct_pib` | [Banque mondiale](https://data.worldbank.org/indicator/BX.TRF.PWKR.DT.GD.ZS) | aucune | — | 185 | 2016–2025 | 185 / 0 / 0 | 0 |
| `pib` | [Banque mondiale](https://data.worldbank.org/indicator/NY.GDP.MKTP.PP.KD) | [FMI, Perspectives de l'économie mondiale](https://www.imf.org/external/datamapper/PPPGDP) (indépendant) | — | 198 | 2022–2025 | 9 / 189 / 0 | 1 |
| `pib_par_habitant` | [Banque mondiale](https://data.worldbank.org/indicator/NY.GDP.PCAP.PP.KD) | [FMI, Perspectives de l'économie mondiale](https://www.imf.org/external/datamapper/PPPGDP) (indépendant) | — | 196 | 2022–2025 | 9 / 187 / 0 | 3 |
| `idh` | [PNUD, Rapport sur le développement humain 2026](https://hdr.undp.org/data-center/documentation-and-downloads) | [Our World in Data (reprise PNUD)](https://ourworldindata.org/grapher/human-development-index) (recopie) | — | 193 | 2025–2025 | 193 / 0 / 0 | 0 |
| `chomage` | [Banque mondiale (modèle de l'OIT)](https://data.worldbank.org/indicator/SL.UEM.TOTL.ZS) | [FMI, Perspectives de l'économie mondiale](https://www.imf.org/external/datamapper/LUR) (indépendant) | — | 180 | 2021–2025 | 81 / 99 / 0 | 6 |
| `gini` | [Banque mondiale](https://data.worldbank.org/indicator/SI.POV.GINI) | [Our World in Data (reprise Banque mondiale)](https://ourworldindata.org/grapher/economic-inequality-gini-index) (recopie) | — | 145 | 2016–2025 | 145 / 0 / 0 | 2 |
| `pauvrete_extreme` | [Banque mondiale](https://data.worldbank.org/indicator/SI.POV.DDAY) | [Our World in Data (reprise Banque mondiale)](https://ourworldindata.org/grapher/share-of-population-in-extreme-poverty) (recopie) | — | 146 | 2016–2025 | 146 / 0 / 0 | 1 |
| `inflation` | [FMI, Perspectives de l'économie mondiale](https://www.imf.org/external/datamapper/PCPIPCH) | [Banque mondiale](https://data.worldbank.org/indicator/FP.CPI.TOTL.ZG) (indépendant) | — | 190 | 2019–2025 | 16 / 174 / 0 | 6 |
| `dette_publique_pct_pib` | [FMI, Perspectives de l'économie mondiale](https://www.imf.org/external/datamapper/GGXWDG_NGDP) | aucune | — | 193 | 2019–2025 | 193 / 0 / 0 | 0 |
| `balance_commerciale_pct_pib` | [Banque mondiale](https://data.worldbank.org/indicator/NE.RSB.GNFS.ZS) | [ONU, comptes nationaux (UNSD)](https://unstats.un.org/unsd/snaama/Downloads) (indépendant) | — | 163 | 2020–2025 | 10 / 153 / 0 | 24 |
| `reserves_change_pct_pib` | [Banque mondiale (réserves / PIB)](https://data.worldbank.org/indicator/FI.RES.TOTL.CD) | aucune | — | 175 | 2017–2025 | 175 / 0 / 0 | 0 |
| `part_agriculture_pib` | [Banque mondiale](https://data.worldbank.org/indicator/NV.AGR.TOTL.ZS) | [ONU, comptes nationaux (UNSD)](https://unstats.un.org/unsd/snaama/Downloads) (indépendant) | — | 196 | 2020–2025 | 11 / 185 / 0 | 4 |
| `part_industrie_pib` | [Banque mondiale](https://data.worldbank.org/indicator/NV.IND.TOTL.ZS) | [ONU, comptes nationaux (UNSD)](https://unstats.un.org/unsd/snaama/Downloads) (indépendant) | — | 200 | 2019–2025 | 11 / 189 / 0 | 3 |
| `part_services_pib` | [Banque mondiale](https://data.worldbank.org/indicator/NV.SRV.TOTL.ZS) | [ONU, comptes nationaux (UNSD)](https://unstats.un.org/unsd/snaama/Downloads) (indépendant) | — | 194 | 2019–2025 | 10 / 184 / 0 | 8 |
| `co2_total` | [Global Carbon Project, traité par Our World in Data](https://github.com/owid/co2-data) | [Banque mondiale (base EDGAR, Commission européenne)](https://data.worldbank.org/indicator/EN.GHG.CO2.MT.CE.AR5) (indépendant) | — | 204 | 2025–2025 | 22 / 182 / 0 | 14 |
| `co2_par_habitant` | [Global Carbon Project, traité par Our World in Data](https://github.com/owid/co2-data) | [Banque mondiale (base EDGAR)](https://data.worldbank.org/indicator/EN.GHG.CO2.PC.CE.AR5) (indépendant) | — | 186 | 2025–2025 | 22 / 164 / 0 | 32 |
| `ges_par_habitant` | [Banque mondiale (base EDGAR, hors sols et forêts)](https://data.worldbank.org/indicator/EN.GHG.ALL.PC.CE.AR5) | aucune | [Climate Watch (World Resources Institute)](https://www.climatewatchdata.org/ghg-emissions)<br>[Institut de Potsdam (PRIMAP), via Climate Watch](https://www.climatewatchdata.org/ghg-emissions) | 128 | 2024–2024 | 12 / 1 / 115 | 75 |
| `energie_par_habitant` | [Energy Institute, traité par Our World in Data](https://github.com/owid/energy-data) | [US Energy Information Administration](https://www.eia.gov/international/data/world) (indépendant) | — | 205 | 2023–2024 | 90 / 115 / 0 | 11 |
| `part_renouvelables` | [Energy Institute, traité par Our World in Data](https://github.com/owid/energy-data) | [US Energy Information Administration](https://www.eia.gov/international/data/world) (indépendant) | — | 76 | 2024–2024 | 0 / 76 / 0 | 3 |
| `part_fossile` | [Energy Institute, traité par Our World in Data](https://github.com/owid/energy-data) | [US Energy Information Administration](https://www.eia.gov/international/data/world) (indépendant) | — | 76 | 2024–2024 | 0 / 76 / 0 | 3 |
| `part_charbon` | [Energy Institute, traité par Our World in Data](https://github.com/owid/energy-data) | [US Energy Information Administration](https://www.eia.gov/international/data/world) (indépendant) | — | 70 | 2024–2024 | 0 / 70 / 0 | 9 |
| `part_gaz` | [Energy Institute, traité par Our World in Data](https://github.com/owid/energy-data) | [US Energy Information Administration](https://www.eia.gov/international/data/world) (indépendant) | — | 75 | 2024–2024 | 0 / 75 / 0 | 4 |
| `part_petrole` | [Energy Institute, traité par Our World in Data](https://github.com/owid/energy-data) | [US Energy Information Administration](https://www.eia.gov/international/data/world) (indépendant) | — | 71 | 2024–2024 | 0 / 71 / 0 | 8 |
| `part_nucleaire` | [Energy Institute, traité par Our World in Data](https://github.com/owid/energy-data) | [US Energy Information Administration](https://www.eia.gov/international/data/world) (indépendant) | — | 79 | 2024–2024 | 0 / 79 / 0 | 0 |
| `production_petrole` | [US Energy Information Administration](https://www.eia.gov/international/data/world) | [Energy Institute, traité par Our World in Data](https://github.com/owid/energy-data) (indépendant) | — | 214 | 2025–2025 | 164 / 50 / 0 | 0 |
| `production_gaz` | [US Energy Information Administration](https://www.eia.gov/international/data/world) | [Energy Institute, traité par Our World in Data](https://github.com/owid/energy-data) (indépendant) | — | 212 | 2020–2025 | 164 / 48 / 0 | 1 |
| `production_charbon` | [US Energy Information Administration](https://www.eia.gov/international/data/world) | [Energy Institute, traité par Our World in Data](https://github.com/owid/energy-data) (indépendant) | — | 217 | 2021–2025 | 183 / 34 / 0 | 0 |
| `part_lithium` | [US Geological Survey, Mineral Commodity Summaries 2026](https://www.sciencebase.gov/catalog/item/696a75d5d4be0228872d3bf8) | aucune | — | 9 | 2025–2025 | 9 / 0 / 0 | 0 |
| `part_cobalt` | [US Geological Survey, Mineral Commodity Summaries 2026](https://www.sciencebase.gov/catalog/item/696a75d5d4be0228872d3bf8) | aucune | — | 12 | 2025–2025 | 12 / 0 / 0 | 0 |
| `part_terres_rares` | [US Geological Survey, Mineral Commodity Summaries 2026](https://www.sciencebase.gov/catalog/item/696a75d5d4be0228872d3bf8) | aucune | — | 12 | 2025–2025 | 12 / 0 / 0 | 0 |
| `part_cuivre` | [US Geological Survey, Mineral Commodity Summaries 2026](https://www.sciencebase.gov/catalog/item/696a75d5d4be0228872d3bf8) | aucune | — | 14 | 2025–2025 | 14 / 0 / 0 | 0 |
| `part_nickel` | [US Geological Survey, Mineral Commodity Summaries 2026](https://www.sciencebase.gov/catalog/item/696a75d5d4be0228872d3bf8) | aucune | — | 9 | 2025–2025 | 9 / 0 / 0 | 0 |
| `part_graphite` | [US Geological Survey, Mineral Commodity Summaries 2026](https://www.sciencebase.gov/catalog/item/696a75d5d4be0228872d3bf8) | aucune | — | 18 | 2025–2025 | 18 / 0 / 0 | 0 |
| `ressources_uranium` | [AEN (OCDE) et AIEA, « Uranium 2026 » (Livre rouge)](https://nucleus.iaea.org/sites/connect/UPCpublic/Documents/Uranium%202026_%20Resources,%20Production%20and%20Demand.pdf) | aucune | — | 38 | 2025–2025 | 38 / 0 / 0 | 0 |
| `part_uranium` | [AEN (OCDE) et AIEA, « Uranium 2026 » (Livre rouge)](https://nucleus.iaea.org/sites/connect/UPCpublic/Documents/Uranium%202026_%20Resources,%20Production%20and%20Demand.pdf) | aucune | — | 7 | 2024–2024 | 7 / 0 / 0 | 0 |
| `part_argent` | [US Geological Survey, Mineral Commodity Summaries 2026](https://pubs.usgs.gov/periodicals/mcs2026/mcs2026-silver.pdf) | aucune | — | 14 | 2025–2025 | 14 / 0 / 0 | 0 |
| `part_chrome` | [US Geological Survey, Mineral Commodity Summaries 2026](https://pubs.usgs.gov/periodicals/mcs2026/mcs2026-chromium.pdf) | aucune | — | 7 | 2025–2025 | 7 / 0 / 0 | 0 |
| `part_diamant` | [Processus de Kimberley, statistiques 2024](https://kimberleyprocessstatistics.org/static/pdfs/public_statistics/2024/2024GlobalSummary.pdf) | aucune | — | 21 | 2024–2024 | 21 / 0 / 0 | 0 |
| `rentes_ressources_pct_pib` | [Banque mondiale](https://data.worldbank.org/indicator/NY.GDP.TOTL.RT.ZS) | aucune | — | 209 | 2018–2021 | 209 / 0 / 0 | 0 |
| `exports_combustibles_pct` | [Banque mondiale](https://data.worldbank.org/indicator/TX.VAL.FUEL.ZS.UN) | aucune | — | 183 | 2016–2025 | 183 / 0 / 0 | 0 |
| `exports_minerais_pct` | [Banque mondiale](https://data.worldbank.org/indicator/TX.VAL.MMTL.ZS.UN) | aucune | — | 183 | 2016–2025 | 183 / 0 / 0 | 0 |
| `dependance_energie` | [AIE et ONU, via la Banque mondiale](https://data.worldbank.org/indicator/EG.IMP.CONS.ZS) | aucune | — | 143 | 2017–2024 | 143 / 0 / 0 | 0 |
| `dependance_cereales` | [FAO, sécurité alimentaire](https://www.fao.org/faostat/en/#data/FS) | aucune | — | 178 | 2017–2023 | 178 / 0 / 0 | 0 |
| `stress_hydrique` | [FAO, via la Banque mondiale](https://data.worldbank.org/indicator/ER.H2O.FWST.ZS) | aucune | — | 178 | 2021–2023 | 178 / 0 / 0 | 0 |
| `terres_arables_hab` | [FAO, via la Banque mondiale](https://data.worldbank.org/indicator/AG.LND.ARBL.HA.PC) | aucune | — | 206 | 2022–2024 | 206 / 0 / 0 | 0 |
| `mil_pct_pib` | [SIPRI, base des dépenses militaires](https://www.sipri.org/databases/milex) | [Banque mondiale (reprise SIPRI)](https://data.worldbank.org/indicator/MS.MIL.XPND.GD.ZS) (recopie) | [OTAN](https://www.nato.int/cps/en/natohq/topics_49198.htm)<br>[FMI, dépenses publiques par fonction](https://data.imf.org/en/datasets/IMF.STA:GFS_COFOG) | 160 | 2017–2025 | 110 / 36 / 14 | 0 |
| `mil_depenses` | [SIPRI, base des dépenses militaires](https://www.sipri.org/databases/milex) | aucune | [OTAN](https://www.nato.int/cps/en/natohq/topics_49198.htm)<br>[FMI, dépenses publiques par fonction](https://data.imf.org/en/datasets/IMF.STA:GFS_COFOG) | 157 | 2018–2025 | 107 / 36 / 14 | 0 |
| `effectifs_armee_pct` | [IISS via Banque mondiale (rapporté à la population)](https://data.worldbank.org/indicator/MS.MIL.TOTL.P1) | aucune | — | 170 | 2020–2020 | 170 / 0 / 0 | 0 |
| `effectifs_armee` | [Banque mondiale (données IISS)](https://data.worldbank.org/indicator/MS.MIL.TOTL.P1) | aucune | — | 170 | 2020–2020 | 170 / 0 / 0 | 0 |
| `ogives_nucleaires` | [SIPRI Yearbook 2026 (stock militaire)](https://www.sipri.org/sites/default/files/YB26%2008%20World%20Nuclear%20Forces.pdf) | [Federation of American Scientists (mêmes auteurs en partie)](https://ourworldindata.org/grapher/nuclear-warhead-inventories) (recopie) | — | 9 | 2026–2026 | 9 / 0 / 0 | 0 |
| `casques_bleus_onu` | [ONU, Département des opérations de paix](https://data.humdata.org/dataset/peacekeeping-uniformed-contributions-by-gender) | aucune | — | 115 | 2026–2026 | 115 / 0 / 0 | 0 |
| `effectifs_otan` | [OTAN, dépenses de défense des pays membres (tableau 7)](https://www.nato.int/cps/en/natohq/topics_49198.htm) | aucune | — | 30 | 2025–2025 | 30 / 0 / 0 | 0 |
| `morts_violence` | [Université d'Uppsala (UCDP)](https://ucdp.uu.se/) | aucune | — | 196 | 2025–2025 | 196 / 0 / 0 | 0 |
| `morts_violence_100k` | [Université d'Uppsala (UCDP), rapporté à la population (ONU)](https://ucdp.uu.se/) | aucune | — | 196 | 2025–2025 | 196 / 0 / 0 | 0 |
| `armes_export_5ans` | [SIPRI, transferts d'armes](https://www.sipri.org/databases/armstransfers) | aucune | — | 80 | 2017–2025 | 80 / 0 / 0 | 0 |
| `armes_import_5ans` | [SIPRI, transferts d'armes](https://www.sipri.org/databases/armstransfers) | aucune | — | 172 | 2020–2025 | 172 / 0 / 0 | 0 |
| `democratie_electorale` | [Our World in Data (V-Dem)](https://ourworldindata.org/grapher/electoral-democracy-index) | aucune | — | 174 | 2025–2025 | 174 / 0 / 0 | 0 |
| `democratie_liberale` | [Our World in Data (V-Dem)](https://ourworldindata.org/grapher/liberal-democracy-index) | aucune | — | 174 | 2025–2025 | 174 / 0 / 0 | 0 |
| `corruption_ipc` | [Transparency International, IPC 2025](https://www.transparency.org/en/cpi/2025) | [Our World in Data (reprise Transparency)](https://ourworldindata.org/grapher/ti-corruption-perception-index) (recopie) | — | 182 | 2025–2025 | 182 / 0 / 0 | 0 |
| `liberte_presse` | [Reporters sans frontières](https://rsf.org/fr/classement) | aucune | — | 178 | 2026–2026 | 178 / 0 / 0 | 0 |
| `commerce_pct_pib` | [Banque mondiale](https://data.worldbank.org/indicator/NE.TRD.GNFS.ZS) | [ONU, comptes nationaux (UNSD)](https://unstats.un.org/unsd/snaama/Downloads) (indépendant) | — | 171 | 2018–2025 | 12 / 159 / 0 | 17 |
| `ide_entrant_pct_pib` | [Banque mondiale](https://data.worldbank.org/indicator/BX.KLT.DINV.WD.GD.ZS) | aucune | [ONU Commerce et développement (CNUCED)](https://unctadstat.unctad.org/datacentre/) | 169 | 2018–2025 | 3 / 166 / 0 | 30 |
| `membre_otan` | [OTAN](https://www.nato.int/cps/en/natohq/topics_52044.htm) | aucune | [l'université Laval](https://axl.cefan.ulaval.ca/europe/OTAN-membres.htm) | 237 | 2026–2026 | 0 / 237 / 0 | 0 |
| `membre_ue` | [Union européenne](https://european-union.europa.eu/principles-countries-history/eu-countries_fr) | aucune | [l'administration autrichienne](https://www.oesterreich.gv.at/themen/eu_und_international/recht_in_der_eu/die-eu/Seite.2393003.html) | 237 | 2026–2026 | 0 / 237 / 0 | 0 |
| `aide_donnee` | [OCDE, Comité d'aide au développement (équivalent-don)](https://data-explorer.oecd.org/) | aucune | — | 49 | 2024–2025 | 49 / 0 / 0 | 0 |
| `aide_developpement_pct_pib` | [OCDE, Comité d'aide au développement (équivalent-don)](https://data-explorer.oecd.org/) | aucune | — | 49 | 2019–2025 | 49 / 0 / 0 | 0 |
| `aide_recue` | [OCDE, via la Banque mondiale](https://data.worldbank.org/indicator/DT.ODA.ODAT.CD) | aucune | — | 140 | 2017–2025 | 140 / 0 / 0 | 0 |
| `aide_recue_pct_rnb` | [OCDE, via la Banque mondiale](https://data.worldbank.org/indicator/DT.ODA.ODAT.GN.ZS) | aucune | — | 137 | 2017–2025 | 137 / 0 / 0 | 0 |
| `mortalite_infantile` | [Groupe interinstitutions de l'ONU (IGME), via l'OMS](https://www.who.int/data/gho) | [ONU, World Population Prospects 2024](https://population.un.org/wpp/downloads) (indépendant) | — | 194 | 2024–2024 | 0 / 194 / 0 | 6 |
| `depenses_sante_pct_pib` | [OMS, Global Health Expenditure Database](https://www.who.int/data/gho) | [Banque mondiale (reprise OMS)](https://data.worldbank.org/indicator/SH.XPD.CHEX.GD.ZS) (recopie) | — | 166 | 2021–2024 | 166 / 0 / 0 | 29 |
| `medecins_pour_1000` | [OMS, comptes nationaux des personnels de santé](https://www.who.int/data/gho) | [Banque mondiale (reprise OMS)](https://data.worldbank.org/indicator/SH.MED.PHYS.ZS) (recopie) | [OCDE, statistiques de santé](https://data-explorer.oecd.org/) | 186 | 2017–2025 | 169 / 17 / 0 | 7 |
| `acces_eau_potable` | [OMS/UNICEF, programme de suivi (JMP)](https://www.who.int/data/gho) | [Banque mondiale (reprise JMP)](https://data.worldbank.org/indicator/SH.H2O.SMDW.ZS) (recopie) | — | 158 | 2017–2024 | 158 / 0 / 0 | 0 |
| `sous_alimentation` | [FAO, via la Banque mondiale](https://data.worldbank.org/indicator/SN.ITK.DEFC.ZS) | aucune | — | 168 | 2018–2024 | 168 / 0 / 0 | 0 |
| `taux_alphabetisation` | [Institut de statistique de l'UNESCO](https://databrowser.uis.unesco.org/) | [Banque mondiale (reprise UNESCO)](https://data.worldbank.org/indicator/SE.ADT.LITR.ZS) (recopie) | — | 131 | 2016–2025 | 131 / 0 / 0 | 0 |
| `depenses_education_pct_pib` | [Institut de statistique de l'UNESCO](https://databrowser.uis.unesco.org/) | [Banque mondiale (reprise UNESCO)](https://data.worldbank.org/indicator/SE.XPD.TOTL.GD.ZS) (recopie) | — | 189 | 2016–2025 | 189 / 0 / 0 | 1 |
| `internet_pct_population` | [Banque mondiale (données UIT)](https://data.worldbank.org/indicator/IT.NET.USER.ZS) | [Our World in Data (reprise UIT)](https://ourworldindata.org/grapher/share-of-individuals-using-the-internet) (recopie) | — | 204 | 2016–2025 | 204 / 0 / 0 | 3 |
| `abonnements_mobiles_pour_100` | [Banque mondiale (données UIT)](https://data.worldbank.org/indicator/IT.CEL.SETS.P2) | [Our World in Data (reprise UIT)](https://ourworldindata.org/grapher/mobile-cellular-subscriptions-per-100-people) (recopie) | — | 207 | 2021–2025 | 207 / 0 / 0 | 3 |

<!-- Notes écrites à la main : tout ce qui suit est conservé par le programme. -->

## Uranium, argent, chrome, diamant (2026-12-31)

Tableaux recopiés à la main dans `scripts/indicateurs/minerais_2026.py` (PDF non téléchargeables par script) ; totaux recalculés et concordants. Une seule source faisant autorité par donnée. Consulté le 2026-12-31.

| Indicateur | Source | Lien | Licence | Remarque |
|---|---|---|---|---|
| `ressources_uranium` (tonnes, au 1/1/2025, < 130 $/kgU) | AEN (OCDE) et AIEA, « Uranium 2026 », tableau 1.2a | https://nucleus.iaea.org/sites/connect/UPCpublic/Documents/Uranium%202026_%20Resources,%20Production%20and%20Demand.pdf | © OCDE, chiffres repris avec citation ; à vérifier avant ouverture au public | arrondis à 100 t par la source ; les zéros ne sont pas affichés |
| `part_uranium` (2023 et 2024 réunis) | idem, synthèse | idem | idem | 7 pays cités seulement ; production mondiale 2024 : 61 924 t |
| `part_argent` | USGS, Mineral Commodity Summaries 2026, Silver | https://pubs.usgs.gov/periodicals/mcs2026/mcs2026-silver.pdf | domaine public | 2025 estimé |
| `part_chrome` | USGS, MCS 2026, Chromium (chromite, poids brut) | https://pubs.usgs.gov/periodicals/mcs2026/mcs2026-chromium.pdf | domaine public | 2025 estimé |
| `part_diamant` (carats, 2024) | Processus de Kimberley, Annual Global Summary 2024 (total 107 903 014 ct) | https://kimberleyprocessstatistics.org/static/pdfs/public_statistics/2024/2024GlobalSummary.pdf | publication officielle, à vérifier avant ouverture au public | tous diamants bruts naturels, en volume (pas en valeur) |

## Définitions des indicateurs (31/12/2026)

Fichier : `public/data/definitions_indicateurs.json`. Textes reformulés en français simple d'après la source de référence de chaque notion (une source suffit), consultée le 31/12/2026. Banque mondiale : CC BY 4.0 ; autres : reformulation avec renvoi à la page.

| Indicateur | Source | Lien | Fiabilité |
|---|---|---|---|
| pib | Banque mondiale | https://data.worldbank.org/indicator/NY.GDP.MKTP.PP.KD | référence |
| pib_par_habitant | Banque mondiale | https://data.worldbank.org/indicator/NY.GDP.PCAP.PP.KD | référence |
| idh | PNUD, notes techniques du Rapport sur le développement humain 2025 | https://hdr.undp.org/sites/default/files/2025_HDR/HDR25_Technical_Notes.pdf | référence |
| gini | Banque mondiale | https://data.worldbank.org/indicator/SI.POV.GINI | référence |
| pauvrete_extreme | Banque mondiale | https://data.worldbank.org/indicator/SI.POV.DDAY | référence |
| chomage | Banque mondiale | https://data.worldbank.org/indicator/SL.UEM.TOTL.ZS | référence |
| inflation | Banque mondiale | https://data.worldbank.org/indicator/FP.CPI.TOTL.ZG | référence |
| dette_publique_pct_pib | FMI, Perspectives de l'économie mondiale, questions fréquentes | https://data.imf.org/en/Datasets/WEO/Frequently-Asked-Questions | référence |
| balance_commerciale_pct_pib | Banque mondiale | https://data.worldbank.org/indicator/NE.RSB.GNFS.ZS | référence |
| reserves_change_pct_pib | Banque mondiale | https://data.worldbank.org/indicator/FI.RES.TOTL.CD | référence |
| ide_entrant_pct_pib | Banque mondiale | https://data.worldbank.org/indicator/BX.KLT.DINV.WD.GD.ZS | référence |
| rentes_ressources_pct_pib | Banque mondiale | https://data.worldbank.org/indicator/NY.GDP.TOTL.RT.ZS | référence |
| fecondite | Banque mondiale | https://data.worldbank.org/indicator/SP.DYN.TFRT.IN | référence |
| esperance_vie | Banque mondiale | https://data.worldbank.org/indicator/SP.DYN.LE00.IN | référence |
| urbanisation | Banque mondiale | https://data.worldbank.org/indicator/SP.URB.TOTL.IN.ZS | référence |
| solde_migratoire | Banque mondiale | https://data.worldbank.org/indicator/SM.POP.NETM | référence |
| migrants_pct_population | Banque mondiale | https://data.worldbank.org/indicator/SM.POP.TOTL.ZS | référence |
| transferts_recus | Banque mondiale | https://data.worldbank.org/indicator/BX.TRF.PWKR.CD.DT | référence |
| transferts_recus_pct_pib | Banque mondiale | https://data.worldbank.org/indicator/BX.TRF.PWKR.CD.DT | référence |
| ges_par_habitant | Banque mondiale | https://data.worldbank.org/indicator/EN.GHG.ALL.PC.CE.AR5 | référence |
| sous_alimentation | Banque mondiale | https://data.worldbank.org/indicator/SN.ITK.DEFC.ZS | référence |
| acces_eau_potable | Banque mondiale | https://data.worldbank.org/indicator/SH.H2O.SMDW.ZS | référence |
| stress_hydrique | Banque mondiale | https://data.worldbank.org/indicator/ER.H2O.FWST.ZS | référence |
| dependance_energie | Banque mondiale | https://data.worldbank.org/indicator/EG.IMP.CONS.ZS | référence |
| refugies_accueillis | HCR (Agence de l'ONU pour les réfugiés) | https://www.unhcr.org/about-unhcr/who-we-protect | référence |
| refugies_origine | HCR (Agence de l'ONU pour les réfugiés) | https://www.unhcr.org/about-unhcr/who-we-protect | référence |
| refugies_pour_1000_hab | HCR (Agence de l'ONU pour les réfugiés) | https://www.unhcr.org/about-unhcr/who-we-protect | référence |
| demandeurs_asile | HCR (Agence de l'ONU pour les réfugiés) | https://www.unhcr.org/about-unhcr/who-we-protect | référence |
| deplaces_internes_conflits | HCR (Agence de l'ONU pour les réfugiés) | https://www.unhcr.org/about-unhcr/who-we-protect | référence |
| apatrides | HCR (Agence de l'ONU pour les réfugiés) | https://www.unhcr.org/about-unhcr/who-we-protect | référence |
| refugies_retournes | HCR (Agence de l'ONU pour les réfugiés) | https://www.unhcr.org/about-unhcr/who-we-protect | référence |
| armes_export_5ans | SIPRI | https://www.sipri.org/databases/armstransfers/sources-and-methods | référence |
| armes_import_5ans | SIPRI | https://www.sipri.org/databases/armstransfers/sources-and-methods | référence |
| democratie_electorale | Our World in Data (V-Dem) | https://ourworldindata.org/grapher/electoral-democracy-index | référence |
| democratie_liberale | Our World in Data (V-Dem) | https://ourworldindata.org/grapher/liberal-democracy-index | référence |
| corruption_ipc | Transparency International | https://www.transparency.org/en/news/how-cpi-scores-are-calculated | référence |

### ONU Comtrade (ajout du 2027-01-01)

- Titre : UN Comtrade Database, ONU (Division de statistique). Lien : https://comtradeapi.un.org/public/v1/preview/C/A/S4 (accès public sans clé). Consulté le 2027-01-01.
- Conditions d'utilisation : https://comtradeplus.un.org/ (réutilisation encadrée par l'ONU, citation de la source).
- Fiabilité : déclarations officielles des douanes de chaque pays ; source de référence pour le commerce de marchandises. Années reprises seulement quand elles concordent avec la Banque mondiale à sa dernière année (écart de 0,5 point ou 2 %).

### Balayage des données d'avant 2024 (ajout du 2027-01-02)

Années plus récentes reprises (`scripts/indicateurs/recents.py`, `PROLONGE` dans `importer.py`) seulement quand la source ajoutée concorde avec la source affichée à la dernière année de celle-ci ; les projections de l'ONU (2024 et après) ne sont jamais reprises. Consulté le 2027-01-02.

| Indicateurs | Source ajoutée | Lien | Licence | Fiabilité |
|---|---|---|---|---|
| espérance de vie, fécondité, âge médian, natalité, mortalité, solde migratoire | Eurostat (`demo_mlexpec`, `demo_find`, `demo_pjanind`, `demo_gind`) | https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/demo_gind | CC BY 4.0 | référence |
| espérance de vie | OCDE, statistiques de santé (`DF_LE`) | https://data-explorer.oecd.org/ | CC BY 4.0 | référence |
| dépenses d'éducation | Eurostat `gov_10a_exp` (GF09) et FMI `GFS_COFOG` (GF09) | https://data.imf.org/ | Eurostat CC BY 4.0 ; conditions du FMI | référence |
| densité | Banque mondiale `EN.POP.DNST` | https://data.worldbank.org/indicator/EN.POP.DNST | CC BY 4.0 | référence |
| énergie par habitant | US EIA (consommation d'énergie primaire) | https://www.eia.gov/international/data/world | domaine public | référence |
| aide reçue en % du RNB | calcul : aide (OCDE, CAD) ÷ revenu national brut (Banque mondiale `NY.GNP.MKTP.CD`) | https://data.worldbank.org/indicator/NY.GNP.MKTP.CD | CC BY 4.0 | calcul à partir de deux références |

Cherché sans rien de plus récent ni d'équivalent : Gini et pauvreté (plateforme PIP de la Banque mondiale), effectifs des armées (série IISS arrêtée à 2020, CIA World Factbook supprimé), rentes des ressources (2021), internet et mobiles (l'API de l'UIT refuse l'accès automatique).
