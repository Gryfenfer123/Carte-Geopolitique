# Sources — chantier comparateur

Valeurs relevées dans `scripts/comparateur/salaire.mjs`, qui construit `public/data/comparateur/salaire.json`.
Source de référence (niveau A, une source suffit) : l'OCDE pour ses propres statistiques. Licence : conditions
d'utilisation des données de l'OCDE (réutilisation libre avec mention de la source, CC BY 4.0 depuis juillet 2024).
Adresse commune : `https://sdmx.oecd.org/public/rest/data/` (relevé du 2026-12-31).

| Date | Ce qui a été fait / touché | Source (titre, auteur ou organisme) | Lien précis | Licence / droits | Fiabilité |
|---|---|---|---|---|---|
| 2026-12-31 | Impôt sur le revenu, cotisations salariales et patronales, total retenu (% du brut), personne seule sans enfant à 67 %, 100 % et 167 % du salaire moyen, 2025 | OCDE, *Taxing Wages*, comparaisons internationales (DF_TW_COMP) | `OECD.CTP.TPS,DSD_TAX_WAGES_COMP@DF_TW_COMP,/.AV_ITR+AV_R_EMPEE_SSC..S_C0.AW100._Z.A?startPeriod=2025&endPeriod=2025` (mêmes requêtes avec `AV_R_EMPER_SSC+NPATR`, `AW67`, `AW167`) | CC BY 4.0 | A — contrôle : impôt + cotisations = total publié, pour chaque pays et niveau |
| 2026-12-31 | Salaire brut moyen annuel 2025, monnaie nationale | idem | `…DF_TW_COMP,/.GEBT.XDC.S_C0.AW100._Z.A?startPeriod=2025&endPeriod=2025` | CC BY 4.0 | A |
| 2026-12-31 | Dépenses des administrations publiques par fonction (COFOG), % du PIB, 2023 (certaines valeurs « provisoires ») | OCDE, *Government at a Glance 2025* | `OECD.GOV.GIP,DSD_GOV_COFOG@DF_GOV_COFOG_2025,1.0/A..GE.PT_B1GQ..GF01+GF02..?startPeriod=2023&endPeriod=2023` (puis GF03 à GF10) | CC BY 4.0 | A — France, États-Unis, Italie, Suède relus une seconde fois |
| 2026-12-31 | Dépenses de santé courantes par mode de financement (HF1, HF2, HF3), % du PIB, 2023 | OCDE, comptes de la santé (DF_SHA) | `OECD.ELS.HD,DSD_SHA@DF_SHA,/<pays>.A.EXP_HEALTH.PT_B1GQ.HF1._Z._T._T._T...?startPeriod=2023&endPeriod=2023` (puis HF2+HF3) | CC BY 4.0 | A |
| 2026-12-31 | Détail des dépenses publiques par sous-fonction (COFOG niveau 2), 2023, 33 pays ; l'écran montre la part de chaque sous-poste dans son poste | OCDE, comptes nationaux, tableau 11 | `OECD.SDD.NAD,DSD_NASEC10@DF_TABLE11,/all?startPeriod=2023&endPeriod=2023` (secteur S13, transaction OTE) | CC BY 4.0 | A |
| 2026-12-31 | Consommation des ménages en 12 postes (COICOP 1999), dernière année 2021-2025, 33 pays | OCDE, comptes nationaux, tableau 5 | `OECD.SDD.NAD,DSD_NAMAIN10@DF_TABLE5_T501,/all?startPeriod=2021&endPeriod=2025` (prix courants) | CC BY 4.0 | A |
| 2026-12-31 | PIB par habitant à parité de pouvoir d'achat, inflation, indice des prix (hausse depuis 2015), dépenses militaires, d'éducation et de santé publique en % du PIB ; dernière valeur depuis 2019, environ 200 pays | Banque mondiale, *World Development Indicators* (reprend FMI, UNESCO, OMS, SIPRI), mise à jour du 2026-12-16 | `https://api.worldbank.org/v2/country/all/indicator/<code>?format=json&date=2015:2025` avec `NY.GDP.PCAP.PP.CD`, `FP.CPI.TOTL.ZG`, `FP.CPI.TOTL`, `MS.MIL.XPND.GD.ZS`, `SE.XPD.TOTL.GD.ZS`, `SH.XPD.GHED.GD.ZS` | CC BY 4.0 | A |
| 2027-01-02 | Salaire minimum légal annuel 2025, monnaie nationale, 37 pays (`moyens.json`) | OCDE, base des salaires minimaux (MW_CURP) | `https://sdmx.oecd.org/public/rest/data/OECD.ELS.SAE,DSD_EARNINGS@MW_CURP,/all?startPeriod=2025&format=csvfilewithlabels` (PAY_PERIOD = A, année 2025) | CC BY 4.0 | A — source de référence |
| 2027-01-02 | Taux normal de TVA au 2027-01-02, 27 pays de l'Union européenne (`moyens.json`) ; Espagne et Allemagne : taux du territoire principal | Commission européenne, *Taxes in Europe Database* (TEDB), service VatRetrievalService | `https://ec.europa.eu/taxation_customs/tedb/` (interrogé par `scripts/comparateur/moyens.mjs`) | Réutilisation libre avec mention de la source (décision 2011/833/UE de la Commission) | A — base officielle alimentée par les États membres |

Les trois lignes ci-dessus sont construites par `scripts/comparateur/detail.mjs` (`detail.json`, `monde.json`).

**Limites connues, affichées à l'écran** : les prélèvements privés obligatoires (assurance santé, fonds de pension) ne sont pas des impôts au sens de l'OCDE ; la répartition des sommes versées selon les dépenses publiques est une illustration (l'argent n'est pas affecté).
