# Sources — chantier indicateurs

Consultées le 2026-12-26. Fichier **généré** par `scripts/indicateurs/importer.py` (ne pas l'éditer à la main).

**Règle (Martin, 2026-12-26, propre aux indicateurs)** : organisme officiel, puis contrôle par une autre source ;
si l'écart est trop important, le chiffre n'est pas affiché tant qu'il n'est pas revérifié. La liste des chiffres
écartés est dans `indicateurs-ecarts.csv`. Les tolérances sont écrites dans le programme (tableau `PLAN`),
les écarts revérifiés et acceptés aussi (tableau `VERIFIES`).

- « indépendant » : autre organisme ou autre calcul. « recopie » : même donnée d'origine rediffusée,
  le contrôle ne vérifie que la transcription. Au-delà de trois ans d'écart, aucune comparaison.
- Seule la dernière année disponible est gardée, jamais avant 2016 ; les prévisions ne sont pas reprises.
- Droits de réutilisation : **à vérifier source par source avant toute ouverture au public ou offre payante**.
- Retiré : `nb_ambassades` (Lowy Institute) — aucun fichier source récupérable.

| Indicateur | Source officielle | Contrôle | Pays | Années | Contrôlés | Sans contrôle | Écartés |
|---|---|---|---|---|---|---|---|
| `population` | [Banque mondiale](https://data.worldbank.org/indicator/SP.POP.TOTL) | [ONU, World Population Prospects 2024](https://population.un.org/wpp/downloads) (indépendant) | 203 | 2025–2025 | 203 | 0 | 13 |
| `esperance_vie` | [ONU, World Population Prospects 2024](https://population.un.org/wpp/downloads) | [OMS, Global Health Observatory](https://www.who.int/data/gho) (indépendant) | 215 | 2023–2023 | 163 | 52 | 22 |
| `fecondite` | [ONU, World Population Prospects 2024](https://population.un.org/wpp/downloads) | [Banque mondiale](https://data.worldbank.org/indicator/SP.DYN.TFRT.IN) (recopie) | 236 | 2023–2023 | 215 | 21 | 1 |
| `age_median` | [ONU, World Population Prospects 2024](https://population.un.org/wpp/downloads) | [Our World in Data (reprise ONU)](https://ourworldindata.org/grapher/median-age) (recopie) | 237 | 2023–2023 | 236 | 1 | 0 |
| `urbanisation` | [Our World in Data (ONU, World Urbanization Prospects 2025)](https://ourworldindata.org/grapher/share-of-population-urban) | [Banque mondiale](https://data.worldbank.org/indicator/SP.URB.TOTL.IN.ZS) (indépendant) | 236 | 2025–2025 | 215 | 21 | 0 |
| `taux_natalite` | [ONU, World Population Prospects 2024](https://population.un.org/wpp/downloads) | [Banque mondiale](https://data.worldbank.org/indicator/SP.DYN.CBRT.IN) (recopie) | 235 | 2023–2023 | 214 | 21 | 2 |
| `taux_mortalite` | [ONU, World Population Prospects 2024](https://population.un.org/wpp/downloads) | [Banque mondiale](https://data.worldbank.org/indicator/SP.DYN.CDRT.IN) (recopie) | 233 | 2023–2023 | 212 | 21 | 4 |
| `solde_migratoire` | [ONU, World Population Prospects 2024](https://population.un.org/wpp/downloads) | [Banque mondiale](https://data.worldbank.org/indicator/SM.POP.NETM) (recopie) | 237 | 2023–2023 | 216 | 21 | 0 |
| `densite_population` | [ONU, World Population Prospects 2024](https://population.un.org/wpp/downloads) | [Banque mondiale](https://data.worldbank.org/indicator/EN.POP.DNST) (indépendant) | 226 | 2023–2023 | 204 | 22 | 11 |
| `pop_moins_15` | [Banque mondiale](https://data.worldbank.org/indicator/SP.POP.0014.TO.ZS) | aucune | 216 | 2025–2025 | 0 | 216 | 0 |
| `pop_plus_65` | [Banque mondiale](https://data.worldbank.org/indicator/SP.POP.65UP.TO.ZS) | aucune | 216 | 2025–2025 | 0 | 216 | 0 |
| `pib` | [Banque mondiale](https://data.worldbank.org/indicator/NY.GDP.MKTP.PP.KD) | [FMI, Perspectives de l'économie mondiale](https://www.imf.org/external/datamapper/PPPGDP) (indépendant) | 198 | 2022–2025 | 189 | 9 | 1 |
| `pib_par_habitant` | [Banque mondiale](https://data.worldbank.org/indicator/NY.GDP.PCAP.PP.KD) | [FMI, Perspectives de l'économie mondiale](https://www.imf.org/external/datamapper/PPPGDP) (indépendant) | 196 | 2022–2025 | 187 | 9 | 3 |
| `idh` | [PNUD, Rapport sur le développement humain 2026](https://hdr.undp.org/data-center/documentation-and-downloads) | [Our World in Data (reprise PNUD)](https://ourworldindata.org/grapher/human-development-index) (recopie) | 193 | 2025–2025 | 193 | 0 | 0 |
| `chomage` | [Banque mondiale (modèle de l'OIT)](https://data.worldbank.org/indicator/SL.UEM.TOTL.ZS) | [FMI, Perspectives de l'économie mondiale](https://www.imf.org/external/datamapper/LUR) (indépendant) | 180 | 2021–2025 | 99 | 81 | 6 |
| `gini` | [Banque mondiale](https://data.worldbank.org/indicator/SI.POV.GINI) | [Our World in Data (reprise Banque mondiale)](https://ourworldindata.org/grapher/economic-inequality-gini-index) (recopie) | 145 | 2016–2025 | 143 | 2 | 2 |
| `pauvrete_extreme` | [Banque mondiale](https://data.worldbank.org/indicator/SI.POV.DDAY) | [Our World in Data (reprise Banque mondiale)](https://ourworldindata.org/grapher/share-of-population-in-extreme-poverty) (recopie) | 146 | 2016–2025 | 144 | 2 | 1 |
| `inflation` | [FMI, Perspectives de l'économie mondiale](https://www.imf.org/external/datamapper/PCPIPCH) | [Banque mondiale](https://data.worldbank.org/indicator/FP.CPI.TOTL.ZG) (indépendant) | 190 | 2019–2025 | 174 | 16 | 6 |
| `balance_commerciale_pct_pib` | [Banque mondiale](https://data.worldbank.org/indicator/NE.RSB.GNFS.ZS) | [ONU, comptes nationaux (UNSD)](https://unstats.un.org/unsd/snaama/Downloads) (indépendant) | 163 | 2020–2025 | 157 | 6 | 24 |
| `reserves_change_pct_pib` | [Banque mondiale (réserves / PIB)](https://data.worldbank.org/indicator/FI.RES.TOTL.CD) | aucune | 175 | 2017–2025 | 0 | 175 | 0 |
| `part_agriculture_pib` | [Banque mondiale](https://data.worldbank.org/indicator/NV.AGR.TOTL.ZS) | [ONU, comptes nationaux (UNSD)](https://unstats.un.org/unsd/snaama/Downloads) (indépendant) | 195 | 2019–2025 | 192 | 3 | 4 |
| `part_industrie_pib` | [Banque mondiale](https://data.worldbank.org/indicator/NV.IND.TOTL.ZS) | [ONU, comptes nationaux (UNSD)](https://unstats.un.org/unsd/snaama/Downloads) (indépendant) | 199 | 2019–2025 | 196 | 3 | 3 |
| `part_services_pib` | [Banque mondiale](https://data.worldbank.org/indicator/NV.SRV.TOTL.ZS) | [ONU, comptes nationaux (UNSD)](https://unstats.un.org/unsd/snaama/Downloads) (indépendant) | 194 | 2019–2025 | 191 | 3 | 8 |
| `co2_total` | [Global Carbon Project, traité par Our World in Data](https://github.com/owid/co2-data) | [Banque mondiale (base EDGAR, Commission européenne)](https://data.worldbank.org/indicator/EN.GHG.CO2.MT.CE.AR5) (indépendant) | 204 | 2025–2025 | 182 | 22 | 14 |
| `co2_par_habitant` | [Global Carbon Project, traité par Our World in Data](https://github.com/owid/co2-data) | [Banque mondiale (base EDGAR)](https://data.worldbank.org/indicator/EN.GHG.CO2.PC.CE.AR5) (indépendant) | 186 | 2025–2025 | 164 | 22 | 32 |
| `ges_par_habitant` | [Banque mondiale (base EDGAR, hors sols et forêts)](https://data.worldbank.org/indicator/EN.GHG.ALL.PC.CE.AR5) | aucune | 203 | 2024–2024 | 0 | 203 | 0 |
| `energie_par_habitant` | [Energy Institute, traité par Our World in Data](https://github.com/owid/energy-data) | [US Energy Information Administration](https://www.eia.gov/international/data/world) (indépendant) | 205 | 2023–2024 | 205 | 0 | 11 |
| `part_renouvelables` | [Energy Institute, traité par Our World in Data](https://github.com/owid/energy-data) | [US Energy Information Administration](https://www.eia.gov/international/data/world) (indépendant) | 76 | 2024–2024 | 76 | 0 | 3 |
| `part_fossile` | [Energy Institute, traité par Our World in Data](https://github.com/owid/energy-data) | [US Energy Information Administration](https://www.eia.gov/international/data/world) (indépendant) | 76 | 2024–2024 | 76 | 0 | 3 |
| `part_charbon` | [Energy Institute, traité par Our World in Data](https://github.com/owid/energy-data) | [US Energy Information Administration](https://www.eia.gov/international/data/world) (indépendant) | 70 | 2024–2024 | 70 | 0 | 9 |
| `part_gaz` | [Energy Institute, traité par Our World in Data](https://github.com/owid/energy-data) | [US Energy Information Administration](https://www.eia.gov/international/data/world) (indépendant) | 75 | 2024–2024 | 75 | 0 | 4 |
| `part_petrole` | [Energy Institute, traité par Our World in Data](https://github.com/owid/energy-data) | [US Energy Information Administration](https://www.eia.gov/international/data/world) (indépendant) | 71 | 2024–2024 | 71 | 0 | 8 |
| `part_nucleaire` | [Energy Institute, traité par Our World in Data](https://github.com/owid/energy-data) | [US Energy Information Administration](https://www.eia.gov/international/data/world) (indépendant) | 79 | 2024–2024 | 79 | 0 | 0 |
| `mil_pct_pib` | [SIPRI, base des dépenses militaires](https://www.sipri.org/databases/milex) | [Banque mondiale (reprise SIPRI)](https://data.worldbank.org/indicator/MS.MIL.XPND.GD.ZS) (recopie) | 160 | 2017–2025 | 159 | 1 | 0 |
| `mil_depenses` | [SIPRI, base des dépenses militaires](https://www.sipri.org/databases/milex) | aucune | 157 | 2018–2025 | 0 | 157 | 0 |
| `effectifs_armee_pct` | [IISS via Banque mondiale (rapporté à la population)](https://data.worldbank.org/indicator/MS.MIL.TOTL.P1) | aucune | 170 | 2020–2020 | 0 | 170 | 0 |
| `effectifs_armee` | [Banque mondiale (données IISS)](https://data.worldbank.org/indicator/MS.MIL.TOTL.P1) | aucune | 170 | 2020–2020 | 0 | 170 | 0 |
| `ogives_nucleaires` | [SIPRI Yearbook 2026 (stock militaire)](https://www.sipri.org/sites/default/files/YB26%2008%20World%20Nuclear%20Forces.pdf) | [Federation of American Scientists (mêmes auteurs en partie)](https://ourworldindata.org/grapher/nuclear-warhead-inventories) (recopie) | 9 | 2026–2026 | 9 | 0 | 0 |
| `casques_bleus_onu` | [ONU, Département des opérations de paix](https://data.humdata.org/dataset/peacekeeping-uniformed-contributions-by-gender) | aucune | 115 | 2026–2026 | 0 | 115 | 0 |
| `democratie_electorale` | [Our World in Data (V-Dem)](https://ourworldindata.org/grapher/electoral-democracy-index) | aucune | 174 | 2025–2025 | 0 | 174 | 0 |
| `democratie_liberale` | [Our World in Data (V-Dem)](https://ourworldindata.org/grapher/liberal-democracy-index) | aucune | 174 | 2025–2025 | 0 | 174 | 0 |
| `corruption_ipc` | [Transparency International, IPC 2025](https://www.transparency.org/en/cpi/2025) | [Our World in Data (reprise Transparency)](https://ourworldindata.org/grapher/ti-corruption-perception-index) (recopie) | 182 | 2025–2025 | 0 | 182 | 0 |
| `commerce_pct_pib` | [Banque mondiale](https://data.worldbank.org/indicator/NE.TRD.GNFS.ZS) | [ONU, comptes nationaux (UNSD)](https://unstats.un.org/unsd/snaama/Downloads) (indépendant) | 170 | 2018–2025 | 164 | 6 | 17 |
| `ide_entrant_pct_pib` | [Banque mondiale](https://data.worldbank.org/indicator/BX.KLT.DINV.WD.GD.ZS) | aucune | 196 | 2018–2025 | 0 | 196 | 3 |
| `membre_otan` | [OTAN](https://www.nato.int/cps/en/natohq/topics_52044.htm) | aucune | 237 | 2026–2026 | 0 | 237 | 0 |
| `membre_ue` | [Union européenne](https://european-union.europa.eu/principles-countries-history/eu-countries_fr) | aucune | 237 | 2026–2026 | 0 | 237 | 0 |
| `aide_developpement_pct_pib` | [OCDE, Comité d'aide au développement (équivalent-don)](https://data-explorer.oecd.org/) | aucune | 49 | 2019–2025 | 0 | 49 | 0 |
| `mortalite_infantile` | [Groupe interinstitutions de l'ONU (IGME), via l'OMS](https://www.who.int/data/gho) | [ONU, World Population Prospects 2024](https://population.un.org/wpp/downloads) (indépendant) | 194 | 2024–2024 | 194 | 0 | 6 |
| `depenses_sante_pct_pib` | [OMS, Global Health Expenditure Database](https://www.who.int/data/gho) | [Banque mondiale (reprise OMS)](https://data.worldbank.org/indicator/SH.XPD.CHEX.GD.ZS) (recopie) | 166 | 2021–2024 | 164 | 2 | 29 |
| `medecins_pour_1000` | [OMS, comptes nationaux des personnels de santé](https://www.who.int/data/gho) | [Banque mondiale (reprise OMS)](https://data.worldbank.org/indicator/SH.MED.PHYS.ZS) (recopie) | 183 | 2017–2024 | 169 | 14 | 10 |
| `acces_eau_potable` | [OMS/UNICEF, programme de suivi (JMP)](https://www.who.int/data/gho) | [Banque mondiale (reprise JMP)](https://data.worldbank.org/indicator/SH.H2O.SMDW.ZS) (recopie) | 158 | 2017–2024 | 148 | 10 | 0 |
| `taux_alphabetisation` | [Institut de statistique de l'UNESCO](https://databrowser.uis.unesco.org/) | [Banque mondiale (reprise UNESCO)](https://data.worldbank.org/indicator/SE.ADT.LITR.ZS) (recopie) | 131 | 2016–2025 | 129 | 2 | 0 |
| `depenses_education_pct_pib` | [Institut de statistique de l'UNESCO](https://databrowser.uis.unesco.org/) | [Banque mondiale (reprise UNESCO)](https://data.worldbank.org/indicator/SE.XPD.TOTL.GD.ZS) (recopie) | 189 | 2016–2025 | 189 | 0 | 1 |
| `internet_pct_population` | [Banque mondiale (données UIT)](https://data.worldbank.org/indicator/IT.NET.USER.ZS) | [Our World in Data (reprise UIT)](https://ourworldindata.org/grapher/share-of-individuals-using-the-internet) (recopie) | 204 | 2016–2025 | 203 | 1 | 3 |
| `abonnements_mobiles_pour_100` | [Banque mondiale (données UIT)](https://data.worldbank.org/indicator/IT.CEL.SETS.P2) | [Our World in Data (reprise UIT)](https://ourworldindata.org/grapher/mobile-cellular-subscriptions-per-100-people) (recopie) | 207 | 2021–2025 | 206 | 1 | 3 |
