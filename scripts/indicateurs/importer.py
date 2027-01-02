#!/usr/bin/env python3
"""Reconstruit les indicateurs depuis les sources officielles, avec contrôle par une seconde source.

Usage :  pip install openpyxl ; python3 scripts/indicateurs/importer.py
Écrit :  public/data/raw/OWID_DATA.json et OWID_CATEGORIES.json (noms historiques, lus par le site)
         docs/sources/indicateurs.md (fiches) et indicateurs-ecarts.csv (chiffres écartés)

Règle (Martin, 2026-12-26) : organisme officiel, puis contrôle avec une autre source ; si l'écart est
trop important, le chiffre n'est pas affiché tant qu'il n'a pas été revérifié.
"""
import csv
import json
import os
import sys
from collections import Counter

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import sources as s  # noqa: E402
import tiers as t  # noqa: E402
import refugies as r  # noqa: E402
import crises as k  # noqa: E402
import minerais_2026 as mi
import ressources as n  # noqa: E402
import recents as rc  # noqa: E402

RACINE = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
CONSULTE = "2026-12-31"
AN_MIN = 2016  # plus ancien que dix ans : on n'affiche pas

# Nature du contrôle
IND = "indépendant"    # autre organisme, autre calcul
COPIE = "recopie"      # même donnée d'origine rediffusée : ne vérifie que la transcription
AUCUN = "aucun"


def W(code, nom=None):
    return (f"Banque mondiale{f' ({nom})' if nom else ''}", f"https://data.worldbank.org/indicator/{code}", lambda: s.wb(code))


def O(slug, nom, col=None):
    return (f"Our World in Data ({nom})", f"https://ourworldindata.org/grapher/{slug}", lambda: s.owid_grapher(slug, col))


def WPP(col, factor=1.0):
    return ("ONU, World Population Prospects 2024", "https://population.un.org/wpp/downloads", lambda: s.wpp(col, factor))


def I(code, nom="FMI, Perspectives de l'économie mondiale"):
    return (nom, f"https://www.imf.org/external/datamapper/{code}", lambda: s.imf(code))


def S(nom, url, fn):
    return (nom, url, fn)


UNSD = "https://unstats.un.org/unsd/snaama/Downloads"
EIA = "https://www.eia.gov/international/data/world"
OWID_E = "https://github.com/owid/energy-data"
SIPRI = "https://www.sipri.org/databases/milex"
UIS = "https://databrowser.uis.unesco.org/"
GHO = "https://www.who.int/data/gho"
TWH_PAR_QBTU = 293.07107


def energie(col, factor=1.0):
    return S("Energy Institute, traité par Our World in Data", OWID_E, lambda: s.owid_file("energy", col, factor))


def eia(prod, factor=1.0):
    return S("US Energy Information Administration", EIA, lambda: s.eia(prod, factor))


def eia_par_habitant():
    pop = s.wpp("TPopulation1July", 1000)
    return {i: {y: v * TWH_PAR_QBTU * 1e9 / pop[i][y]
                for y, v in d.items() if pop.get(i, {}).get(y)} for i, d in s.eia("44").items()}


def part_population():
    pop, mil = s.wb("SP.POP.TOTL"), s.wb("MS.MIL.TOTL.P1")
    return {i: {y: 100 * v / pop[i][y] for y, v in d.items() if pop.get(i, {}).get(y)} for i, d in mil.items()}


def reserves_pct():
    res, pib = s.wb("FI.RES.TOTL.CD"), s.wb("NY.GDP.MKTP.CD")
    return {i: {y: 100 * v / pib[i][y] for y, v in d.items() if pib.get(i, {}).get(y)} for i, d in res.items()}


def fas_stock():
    a = s.owid_grapher("nuclear-warhead-inventories", "Deployed strategic warheads")
    b = s.owid_grapher("nuclear-warhead-inventories", "Deployed nonstrategic warheads")
    c = s.owid_grapher("nuclear-warhead-inventories", "Nondeployed warheads")
    return {i: {y: v + b[i][y] + c[i][y] for y, v in d.items()} for i, d in a.items()}


# SIPRI Yearbook 2026, tableau 8A.1, colonne « military stockpile », janvier 2026 (recopié à la main).
OGIVES = {"USA": 3700, "RUS": 4400, "GBR": 225, "FRA": 290, "CHN": 620, "IND": 190, "PAK": 170, "PRK": 60, "ISR": 90}
OTAN = ("ALB BEL BGR CAN HRV CZE DNK EST FIN FRA DEU GRC HUN ISL ITA LVA LTU LUX MNE NLD MKD NOR POL PRT ROU SVK SVN "
        "ESP SWE TUR GBR USA").split()
UE = "AUT BEL BGR HRV CYP CZE DNK EST FIN FRA DEU GRC HUN IRL ITA LVA LTU LUX MLT NLD POL PRT ROU SVK SVN ESP SWE".split()


def membres(liste):
    return lambda: {i: {2026: 1.0 if i in liste else 0.0} for i in s.pays()}


# id : (source officielle, source de contrôle, nature, écart absolu toléré, écart relatif toléré, options)
# Le chiffre est écarté si |a - b| dépasse À LA FOIS la marge absolue et la marge relative.
PLAN = {
    "population": (W("SP.POP.TOTL"), WPP("TPopulation1July", 1000), IND, 20000, .05, {}),
    "esperance_vie": (WPP("LEx"), S("OMS, Global Health Observatory", GHO, lambda: s.gho("WHOSIS_000001", "SEX_BTSX")), IND, 3, 0, {"max": 2023}),
    "fecondite": (WPP("TFR"), W("SP.DYN.TFRT.IN"), COPIE, .25, .1, {"max": 2023}),
    "age_median": (WPP("MedianAgePop"), O("median-age", "reprise ONU"), COPIE, 1, .05, {"max": 2023}),
    "urbanisation": (O("share-of-population-urban", "ONU, World Urbanization Prospects 2025"), W("SP.URB.TOTL.IN.ZS"), IND, 10, 0, {}),
    "taux_natalite": (WPP("CBR"), W("SP.DYN.CBRT.IN"), COPIE, 2, .1, {"max": 2023}),
    "taux_mortalite": (WPP("CDR"), W("SP.DYN.CDRT.IN"), COPIE, 1.5, .15, {"max": 2023}),
    "solde_migratoire": (WPP("NetMigrations", 1000), W("SM.POP.NETM"), COPIE, 20000, .25, {"max": 2023}),
    "densite_population": (WPP("PopDensity"), W("EN.POP.DNST"), IND, 5, .1, {"max": 2023}),
    "pop_moins_15": (W("SP.POP.0014.TO.ZS"), None, AUCUN, 0, 0, {}),
    "pop_plus_65": (W("SP.POP.65UP.TO.ZS"), None, AUCUN, 0, 0, {}),

    "pib": (W("NY.GDP.MKTP.PP.KD"), None, IND, 0, .2, {"ctrl": "pib_courant"}),
    "pib_par_habitant": (W("NY.GDP.PCAP.PP.KD"), None, IND, 0, .2, {"ctrl": "pibh_courant"}),
    "idh": (S("PNUD, Rapport sur le développement humain 2026", "https://hdr.undp.org/data-center/documentation-and-downloads", s.pnud_idh),
            O("human-development-index", "reprise PNUD"), COPIE, .01, 0, {}),
    "chomage": (W("SL.UEM.TOTL.ZS", "modèle de l'OIT"), I("LUR"), IND, 2.5, .25, {}),
    "gini": (W("SI.POV.GINI"), O("economic-inequality-gini-index", "reprise Banque mondiale"), COPIE, .015, 0, {"facteur": .01}),
    "pauvrete_extreme": (W("SI.POV.DDAY"), O("share-of-population-in-extreme-poverty", "reprise Banque mondiale"), COPIE, 1, .1, {}),
    "dette_publique_pct_pib": (I("GGXWDG_NGDP"), None, AUCUN, 0, 0, {}),
    "inflation": (I("PCPIPCH"), W("FP.CPI.TOTL.ZG"), IND, 2, .2, {}),
    "balance_commerciale_pct_pib": (W("NE.RSB.GNFS.ZS"), S("ONU, comptes nationaux (UNSD)", UNSD, lambda: s.unsd_pct(["Exports"], ["Imports"])), IND, 4, .2, {}),
    "reserves_change_pct_pib": (S("Banque mondiale (réserves / PIB)", "https://data.worldbank.org/indicator/FI.RES.TOTL.CD", reserves_pct), None, AUCUN, 0, 0, {}),
    "part_agriculture_pib": (W("NV.AGR.TOTL.ZS"), S("ONU, comptes nationaux (UNSD)", UNSD, lambda: s.unsd_pct(["Agriculture"])), IND, 3, .25, {}),
    "part_industrie_pib": (W("NV.IND.TOTL.ZS"), S("ONU, comptes nationaux (UNSD)", UNSD, lambda: s.unsd_pct(["Mining", "Construction"])), IND, 5, .2, {}),
    "part_services_pib": (W("NV.SRV.TOTL.ZS"), S("ONU, comptes nationaux (UNSD)", UNSD, lambda: s.unsd_pct(["Wholesale", "Transport", "Other Activities"])), IND, 6, .12, {}),

    "co2_total": (S("Global Carbon Project, traité par Our World in Data", "https://github.com/owid/co2-data", lambda: s.owid_file("co2", "co2")),
                  W("EN.GHG.CO2.MT.CE.AR5", "base EDGAR, Commission européenne"), IND, 3, .15, {}),
    "co2_par_habitant": (S("Global Carbon Project, traité par Our World in Data", "https://github.com/owid/co2-data", lambda: s.owid_file("co2", "co2_per_capita")),
                         W("EN.GHG.CO2.PC.CE.AR5", "base EDGAR"), IND, .5, .15, {}),
    # Pas de contrôle : la série Jones et al. range une partie de l'agriculture avec les sols, les deux ne se comparent pas.
    "ges_par_habitant": (W("EN.GHG.ALL.PC.CE.AR5", "base EDGAR, hors sols et forêts"), None, AUCUN, 0, 0, {}),
    "energie_par_habitant": (energie("energy_per_capita"), S("US Energy Information Administration", EIA, eia_par_habitant), IND, 3000, .3, {}),
    "part_renouvelables": (energie("renewables_share_energy"), eia("29"), IND, 10, .2, {"ctrl_serie": energie("renewables_electricity")}),
    "part_fossile": (energie("fossil_share_energy"), eia("4411", 1), IND, 30, .2, {"ctrl_serie": energie("fossil_fuel_consumption"), "somme": ["4411", "4413", "4415"]}),
    "part_charbon": (energie("coal_share_energy"), eia("4411", TWH_PAR_QBTU), IND, 20, .2, {"ctrl_serie": energie("coal_consumption")}),
    "part_gaz": (energie("gas_share_energy"), eia("4413", TWH_PAR_QBTU), IND, 20, .2, {"ctrl_serie": energie("gas_consumption")}),
    "part_petrole": (energie("oil_share_energy"), eia("4415", TWH_PAR_QBTU), IND, 20, .2, {"ctrl_serie": energie("oil_consumption")}),
    "part_nucleaire": (energie("nuclear_share_energy"), eia("27"), IND, 5, .15, {"ctrl_serie": energie("nuclear_electricity")}),

    # Réfugiés et déplacés. « refugies » = réfugiés + autres personnes ayant besoin d'une protection internationale (HCR).
    "refugies_accueillis": (S("HCR (Agence de l'ONU pour les réfugiés)", "https://www.unhcr.org/refugee-statistics/", r.hcr("coa", "refugees", "oip")),
                            W("SM.POP.RHCR.EA", "reprise HCR"), COPIE, 100, .02, {"ctrl_serie": S("", "", r.hcr("coa", "refugees"))}),
    "refugies_pour_1000_hab": (S("HCR, rapporté à la population (ONU)", "https://www.unhcr.org/refugee-statistics/", r.pour_1000_habitants), None, AUCUN, 0, 0, {}),
    "refugies_origine": (S("HCR (Agence de l'ONU pour les réfugiés)", "https://www.unhcr.org/refugee-statistics/", r.hcr("coo", "refugees", "oip")),
                         W("SM.POP.RHCR.EO", "reprise HCR"), COPIE, 100, .02, {"ctrl_serie": S("", "", r.hcr("coo", "refugees"))}),
    "demandeurs_asile": (S("HCR (Agence de l'ONU pour les réfugiés)", "https://www.unhcr.org/refugee-statistics/", r.hcr("coa", "asylum_seekers")), None, AUCUN, 0, 0, {}),
    "refugies_palestine_unrwa": (S("UNRWA, via la base du HCR", "https://www.unhcr.org/refugee-statistics/", r.unrwa), None, AUCUN, 0, 0, {}),
    "deplaces_internes_conflits": (S("IDMC, via la base du HCR", "https://www.internal-displacement.org/database/displacement-data/", r.idmc_relais),
                                   S("IDMC, fichier Global Internal Displacement Database", r.IDMC_URL, r.idmc("Conflict Stock Displacement")), COPIE, 1000, .03, {}),
    "deplacements_catastrophes": (S("IDMC (Observatoire des situations de déplacement interne)", "https://www.internal-displacement.org/database/displacement-data/",
                                    r.idmc("Disaster Internal Displacements")), None, AUCUN, 0, 0, {}),
    "apatrides": (S("HCR (Agence de l'ONU pour les réfugiés)", "https://www.unhcr.org/refugee-statistics/", r.hcr("coa", "stateless")), None, AUCUN, 0, 0, {}),
    "migrants_pct_population": (S("ONU (DESA), via la Banque mondiale", "https://data.worldbank.org/indicator/SM.POP.TOTL.ZS", lambda: s.wb("SM.POP.TOTL.ZS")), None, AUCUN, 0, 0, {}),

    "refugies_retournes": (S("HCR (Agence de l'ONU pour les réfugiés)", "https://www.unhcr.org/refugee-statistics/", r.hcr("coo", "returned_refugees")), None, AUCUN, 0, 0, {}),
    "asile_taux_protection": (S("HCR, décisions d'asile de première instance", "https://www.unhcr.org/refugee-statistics/", k.taux_protection), None, AUCUN, 0, 0, {}),
    "morts_migrants": (S("OIM, projet « Missing Migrants » (minimum connu)", "https://missingmigrants.iom.int/", k.oim_morts), None, AUCUN, 0, 0, {}),
    "transferts_recus": (S("Banque mondiale", "https://data.worldbank.org/indicator/BX.TRF.PWKR.CD.DT", lambda: s.wb("BX.TRF.PWKR.CD.DT")), None, AUCUN, 0, 0, {}),
    "transferts_recus_pct_pib": (S("Banque mondiale", "https://data.worldbank.org/indicator/BX.TRF.PWKR.DT.GD.ZS", lambda: s.wb("BX.TRF.PWKR.DT.GD.ZS")), None, AUCUN, 0, 0, {}),

    "morts_violence": (S("Université d'Uppsala (UCDP)", "https://ucdp.uu.se/", k.ucdp_morts), None, AUCUN, 0, 0, {}),
    "morts_violence_100k": (S("Université d'Uppsala (UCDP), rapporté à la population (ONU)", "https://ucdp.uu.se/", k.ucdp_pour_100k), None, AUCUN, 0, 0, {}),
    "armes_export_5ans": (S("SIPRI, transferts d'armes", "https://www.sipri.org/databases/armstransfers", lambda: k.sipri_armes("export")), None, AUCUN, 0, 0, {}),
    "armes_import_5ans": (S("SIPRI, transferts d'armes", "https://www.sipri.org/databases/armstransfers", lambda: k.sipri_armes("import")), None, AUCUN, 0, 0, {}),

    "sous_alimentation": (S("FAO, via la Banque mondiale", "https://data.worldbank.org/indicator/SN.ITK.DEFC.ZS", lambda: s.wb("SN.ITK.DEFC.ZS")), None, AUCUN, 0, 0, {}),

    # Ressources naturelles et dépendances (ressources.py).
    "production_petrole": (S("US Energy Information Administration", EIA, n.petrole), energie("oil_production"), IND, 20, .4, {"ctrl_serie": S("", "", n.petrole_twh)}),
    "production_gaz": (S("US Energy Information Administration", EIA, n.gaz), energie("gas_production"), IND, 20, .3, {"ctrl_serie": S("", "", n.gaz_twh)}),
    "production_charbon": (S("US Energy Information Administration", EIA, n.charbon), energie("coal_production"), IND, 30, .45, {"ctrl_serie": S("", "", n.charbon_twh)}),
    "part_lithium": (S("US Geological Survey, Mineral Commodity Summaries 2026", n.USGS_PAGE, n.part_mondiale("lithium")), None, AUCUN, 0, 0, {}),
    "part_cobalt": (S("US Geological Survey, Mineral Commodity Summaries 2026", n.USGS_PAGE, n.part_mondiale("cobalt")), None, AUCUN, 0, 0, {}),
    "part_terres_rares": (S("US Geological Survey, Mineral Commodity Summaries 2026", n.USGS_PAGE, n.part_mondiale("rare earths")), None, AUCUN, 0, 0, {}),
    "part_cuivre": (S("US Geological Survey, Mineral Commodity Summaries 2026", n.USGS_PAGE, n.part_mondiale("copper")), None, AUCUN, 0, 0, {}),
    "part_nickel": (S("US Geological Survey, Mineral Commodity Summaries 2026", n.USGS_PAGE, n.part_mondiale("nickel")), None, AUCUN, 0, 0, {}),
    "part_graphite": (S("US Geological Survey, Mineral Commodity Summaries 2026", n.USGS_PAGE, n.part_mondiale("graphite (natural)")), None, AUCUN, 0, 0, {}),
    **{f[0]: (S(f[4], f[5], f[6]), None, AUCUN, 0, 0, {}) for f in mi.FICHES},
    "rentes_ressources_pct_pib": (S("Banque mondiale", "https://data.worldbank.org/indicator/NY.GDP.TOTL.RT.ZS", lambda: s.wb("NY.GDP.TOTL.RT.ZS")), None, AUCUN, 0, 0, {}),
    "exports_combustibles_pct": (S("Banque mondiale", "https://data.worldbank.org/indicator/TX.VAL.FUEL.ZS.UN", lambda: s.wb("TX.VAL.FUEL.ZS.UN")), None, AUCUN, 0, 0, {}),
    "exports_minerais_pct": (S("Banque mondiale", "https://data.worldbank.org/indicator/TX.VAL.MMTL.ZS.UN", lambda: s.wb("TX.VAL.MMTL.ZS.UN")), None, AUCUN, 0, 0, {}),
    "dependance_energie": (S("AIE et ONU, via la Banque mondiale", "https://data.worldbank.org/indicator/EG.IMP.CONS.ZS", lambda: s.wb("EG.IMP.CONS.ZS")), None, AUCUN, 0, 0, {}),
    "dependance_cereales": (S("FAO, sécurité alimentaire", "https://www.fao.org/faostat/en/#data/FS", n.cereales_importees), None, AUCUN, 0, 0, {}),
    "stress_hydrique": (S("FAO, via la Banque mondiale", "https://data.worldbank.org/indicator/ER.H2O.FWST.ZS", lambda: s.wb("ER.H2O.FWST.ZS")), None, AUCUN, 0, 0, {}),
    "terres_arables_hab": (S("FAO, via la Banque mondiale", "https://data.worldbank.org/indicator/AG.LND.ARBL.HA.PC", lambda: s.wb("AG.LND.ARBL.HA.PC")), None, AUCUN, 0, 0, {}),

    # Presse et aide au développement.
    "liberte_presse": (S("Reporters sans frontières", "https://rsf.org/fr/classement", n.presse), None, AUCUN, 0, 0, {"max": 2026}),
    "aide_donnee": (S("OCDE, Comité d'aide au développement (équivalent-don)", "https://data-explorer.oecd.org/", n.aide_donnee), None, AUCUN, 0, 0, {}),
    "aide_recue": (S("OCDE, via la Banque mondiale", "https://data.worldbank.org/indicator/DT.ODA.ODAT.CD", lambda: s.wb("DT.ODA.ODAT.CD")), None, AUCUN, 0, 0, {}),
    "aide_recue_pct_rnb": (S("OCDE, via la Banque mondiale", "https://data.worldbank.org/indicator/DT.ODA.ODAT.GN.ZS", lambda: s.wb("DT.ODA.ODAT.GN.ZS")), None, AUCUN, 0, 0, {}),

    "effectifs_otan": (S("OTAN, dépenses de défense des pays membres (tableau 7)", "https://www.nato.int/cps/en/natohq/topics_49198.htm", t.otan_effectifs), None, AUCUN, 0, 0, {}),

    "mil_pct_pib": (S("SIPRI, base des dépenses militaires", SIPRI, lambda: s.sipri("Share of GDP", 100)), W("MS.MIL.XPND.GD.ZS", "reprise SIPRI"), COPIE, .3, .1, {}),
    "mil_depenses": (S("SIPRI, base des dépenses militaires", SIPRI, lambda: s.sipri("Constant (2024) US$", 1e6)), None, AUCUN, 0, 0, {}),
    "effectifs_armee_pct": (S("IISS via Banque mondiale (rapporté à la population)", "https://data.worldbank.org/indicator/MS.MIL.TOTL.P1", part_population), None, AUCUN, 0, 0, {}),
    "effectifs_armee": (W("MS.MIL.TOTL.P1", "données IISS"), None, AUCUN, 0, 0, {}),
    "ogives_nucleaires": (S("SIPRI Yearbook 2026 (stock militaire)", "https://www.sipri.org/sites/default/files/YB26%2008%20World%20Nuclear%20Forces.pdf", lambda: {i: {2026: float(v)} for i, v in OGIVES.items()}),
                          S("Federation of American Scientists (mêmes auteurs en partie)", "https://ourworldindata.org/grapher/nuclear-warhead-inventories", fas_stock), COPIE, 5, .02, {"max": 2026}),
    "casques_bleus_onu": (S("ONU, Département des opérations de paix", "https://data.humdata.org/dataset/peacekeeping-uniformed-contributions-by-gender", lambda: s.casques_bleus()[0]), None, AUCUN, 0, 0, {"max": 2026}),

    "democratie_electorale": (O("electoral-democracy-index", "V-Dem", "Electoral democracy index"), None, AUCUN, 0, 0, {}),
    "democratie_liberale": (O("liberal-democracy-index", "V-Dem", "Liberal democracy index"), None, AUCUN, 0, 0, {}),
    "corruption_ipc": (S("Transparency International, IPC 2025", "https://www.transparency.org/en/cpi/2025", s.cpi),
                       O("ti-corruption-perception-index", "reprise Transparency", "Corruption Perceptions Index"), COPIE, 1, 0, {}),

    "commerce_pct_pib": (W("NE.TRD.GNFS.ZS"), S("ONU, comptes nationaux (UNSD)", UNSD, lambda: s.unsd_pct(["Exports", "Imports"])), IND, 10, .15, {}),
    "ide_entrant_pct_pib": (W("BX.KLT.DINV.WD.GD.ZS"), None, AUCUN, 0, 0, {}),
    "membre_otan": (S("OTAN", "https://www.nato.int/cps/en/natohq/topics_52044.htm", membres(OTAN)), None, AUCUN, 0, 0, {"max": 2026}),
    "membre_ue": (S("Union européenne", "https://european-union.europa.eu/principles-countries-history/eu-countries_fr", membres(UE)), None, AUCUN, 0, 0, {"max": 2026}),
    "aide_developpement_pct_pib": (S("OCDE, Comité d'aide au développement (équivalent-don)", "https://data-explorer.oecd.org/", s.oecd_apd), None, AUCUN, 0, 0, {}),

    "mortalite_infantile": (S("Groupe interinstitutions de l'ONU (IGME), via l'OMS", GHO, lambda: s.gho("MDG_0000000007", "SEX_BTSX")), WPP("Q5"), IND, 5, .3, {}),
    "depenses_sante_pct_pib": (S("OMS, Global Health Expenditure Database", GHO, lambda: s.gho("GHED_CHEGDP_SHA2011")), W("SH.XPD.CHEX.GD.ZS", "reprise OMS"), COPIE, .5, .1, {}),
    "medecins_pour_1000": (S("OMS, comptes nationaux des personnels de santé", GHO, lambda: s.gho("HWF_0001", None, .1)), W("SH.MED.PHYS.ZS", "reprise OMS"), COPIE, .3, .15, {}),
    "acces_eau_potable": (S("OMS/UNICEF, programme de suivi (JMP)", GHO, lambda: s.gho("WSH_WATER_SAFELY_MANAGED", "RESIDENCEAREATYPE_TOTL")), W("SH.H2O.SMDW.ZS", "reprise JMP"), COPIE, 3, .05, {}),
    "taux_alphabetisation": (S("Institut de statistique de l'UNESCO", UIS, lambda: s.uis("LR.AG15T99")), W("SE.ADT.LITR.ZS", "reprise UNESCO"), COPIE, 2, .03, {}),
    "depenses_education_pct_pib": (S("Institut de statistique de l'UNESCO", UIS, lambda: s.uis("XGDP.FSGOV")), W("SE.XPD.TOTL.GD.ZS", "reprise UNESCO"), COPIE, .5, .1, {}),
    "internet_pct_population": (W("IT.NET.USER.ZS", "données UIT"), O("share-of-individuals-using-the-internet", "reprise UIT"), COPIE, 3, .08, {}),
    "abonnements_mobiles_pour_100": (W("IT.CEL.SETS.P2", "données UIT"), O("mobile-cellular-subscriptions-per-100-people", "reprise UIT"), COPIE, 5, .08, {}),
}

# Écarts revérifiés à la main et expliqués par une différence de méthode : le chiffre officiel est gardé.
VERIFIES = {
    ("ogives_nucleaires", "IND"): "SIPRI compte 12 têtes déployées en plus des 178 stockées ; la FAS (via OWID) ne montre que les 178",
    ("energie_par_habitant", "ISL"): "hydraulique et géothermie : l'Energy Institute et l'EIA ne les convertissent pas pareil",
    ("energie_par_habitant", "NOR"): "hydraulique : l'Energy Institute et l'EIA ne la convertissent pas pareil",
    ("refugies_origine", "CHN"): "la Banque mondiale reprend une version plus ancienne du chiffre du HCR",
    **{("deplaces_internes_conflits", i): "le fichier public de l'IDMC (2024) n'a pas la même date de révision que sa diffusion par le HCR"
       for i in ("BRA", "MLI", "NER", "NGA", "SRB")},
}

ZERO_SUSPECT = {"apatrides", "energie_par_habitant", "depenses_education_pct_pib", "ide_entrant_pct_pib"}

# Sources indépendantes en plus : (nom, adresse, lecteur, tolérance absolue, tolérance relative, série à comparer).
CENSUS = ("Bureau du recensement des États-Unis, base internationale", t.IDB_URL)
EUROSTAT = ("Eurostat", "https://ec.europa.eu/eurostat/databrowser/view/demo_pjanind")
CW = "https://www.climatewatchdata.org/ghg-emissions"
TIERS = {
    "medecins_pour_1000": [("OCDE, statistiques de santé", "https://data-explorer.oecd.org/", t.ocde_medecins, .3, .15, None)],
    "population": [(*CENSUS, t.idb("POP"), 20000, .05, None)],
    "esperance_vie": [(*CENSUS, t.idb("E0"), 3, 0, None)],
    "fecondite": [(*CENSUS, t.idb("TFR"), .25, .1, None)],
    "age_median": [(*CENSUS, t.idb("MEDAGE"), 2, .08, None)],
    "taux_natalite": [(*CENSUS, t.idb("CBR"), 2, .1, None)],
    "taux_mortalite": [(*CENSUS, t.idb("CDR"), 1.5, .15, None)],
    "mortalite_infantile": [],
    "densite_population": [(*CENSUS, t.idb("POP_DENS"), 5, .1, None)],
    "pop_moins_15": [(*CENSUS, t.idb_part(t.JEUNES), 2, .1, None), (*EUROSTAT, t.eurostat("PC_Y0_14"), 1.5, .1, None)],
    "pop_plus_65": [(*CENSUS, t.idb_part(t.AGES), 2, .1, None), (*EUROSTAT, t.eurostat("PC_Y65_MAX"), 1.5, .1, None)],
    "ges_par_habitant": [("Climate Watch (World Resources Institute)", CW, t.climatewatch(274, 3208, 553), .5, .15, None),
                         ("Institut de Potsdam (PRIMAP), via Climate Watch", CW, t.climatewatch(275, 3223, 558), .5, .15, None)],
    "mil_depenses": [("OTAN", "https://www.nato.int/cps/en/natohq/topics_49198.htm", t.otan_defense, .3, .15, "part"),
                     ("FMI, dépenses publiques par fonction", "https://data.imf.org/en/datasets/IMF.STA:GFS_COFOG", t.fmi_defense, .3, .2, "part")],
    "mil_pct_pib": [("OTAN", "https://www.nato.int/cps/en/natohq/topics_49198.htm", t.otan_defense, .3, .15, None),
                    ("FMI, dépenses publiques par fonction", "https://data.imf.org/en/datasets/IMF.STA:GFS_COFOG", t.fmi_defense, .3, .2, None)],
    "ide_entrant_pct_pib": [("ONU Commerce et développement (CNUCED)", "https://unctadstat.unctad.org/datacentre/", t.cnuced_ide, 1.5, .25, None)],
}
# Indicateurs qui n'avaient qu'une source : une autre source qui contredit suffit à retirer le chiffre.
# Pour les autres, la source en plus ne fait que compter : elle ne retire rien.
# Dépenses militaires : le SIPRI est la référence enseignée et les autres définitions sont plus étroites ;
# un désaccord ne retire donc pas le chiffre (il reste marqué « source unique »).
# Quand la source de contrôle contredit, une source en plus qui confirme la source affichée « arbitre » : on garde.
ARBITRES = {"medecins_pour_1000"}
ETAIENT_SEULS = {"pop_moins_15", "pop_plus_65", "ges_par_habitant", "ide_entrant_pct_pib"}

# Listes de membres recopiées à la main puis comparées à une publication d'un autre éditeur.
LISTES = {
    "membre_otan": ("l'université Laval", "https://axl.cefan.ulaval.ca/europe/OTAN-membres.htm"),
    "membre_ue": ("l'administration autrichienne", "https://www.oesterreich.gv.at/themen/eu_und_international/recht_in_der_eu/die-eu/Seite.2393003.html"),
}

UNITES = {
    "pib": "$ international (PPA, prix constants 2021)",
    "pib_par_habitant": "$ international / hab. (PPA, prix constants 2021)",
    "mil_depenses": "$ US constants (2024)",
    "ogives_nucleaires": "ogives (stock militaire, estimation)",
    "aide_developpement_pct_pib": "% du RNB",
}


def controle_pib(ind):
    """PIB : le FMI ne publie qu'en dollars courants. On compare donc les deux organismes en dollars courants,
    et si l'écart est trop grand, le chiffre affiché (en dollars constants) est écarté."""
    if ind == "pib":
        return s.wb("NY.GDP.MKTP.PP.CD"), s.scale(s.imf("PPPGDP"), 1e9)
    return s.wb("NY.GDP.PCAP.PP.CD"), s.imf("PPPPC")


# Années plus récentes publiées par une autre source faisant autorité, pour la même mesure : on ne les reprend que si
# les deux sources disent la même chose à la dernière année de la source principale (même définition, même série).
UNSD = "ONU, comptes nationaux (UNSD)"
PROLONGE = {"medecins_pour_1000": ("OCDE", t.ocde_medecins_statuts, .05, .02),
            "stress_hydrique": ("ONU, objectifs de développement durable", t.onu_stress_hydrique, .5, .02),
            "aide_recue": ("OCDE, base du CAD", t.ocde_aide_recue, 1e6, .02)}
for _ind in ("part_agriculture_pib", "part_industrie_pib", "part_services_pib", "commerce_pct_pib", "balance_commerciale_pct_pib"):
    PROLONGE[_ind] = (UNSD, None, .5, .02)  # None : les séries de la source de contrôle
PROLONGE["exports_combustibles_pct"] = ("ONU Comtrade", lambda: [t.comtrade_exports()[0]], .5, .02)
PROLONGE["exports_minerais_pct"] = ("ONU Comtrade", lambda: [t.comtrade_exports()[1]], .5, .02)
# Démographie : l'ONU (WPP) s'arrête à 2023 et ses années suivantes sont des projections.
_es = lambda jeu, filtres: rc.eurostat(jeu, filtres)
PROLONGE.update({
    "esperance_vie": ("Eurostat et OCDE", lambda: [_es("demo_mlexpec", "sex=T&age=Y_LT1"), rc.ocde_esperance_vie()], 1.5, 0),
    "fecondite": ("Eurostat", lambda: [_es("demo_find", "indic_de=TOTFERRT")], .15, 0),
    "age_median": ("Eurostat", lambda: [_es("demo_pjanind", "indic_de=MEDAGEPOP")], 1.5, 0),
    "taux_natalite": ("Eurostat", lambda: [_es("demo_gind", "indic_de=GBIRTHRT")], 1, .1),
    "taux_mortalite": ("Eurostat", lambda: [_es("demo_gind", "indic_de=GDEATHRT")], 1, .1),
    "solde_migratoire": ("Eurostat", lambda: [{i: {y: v for y, v in d.items() if v} for i, d in _es("demo_gind", "indic_de=CNMIGRAT").items()}],  # 0 = non mesuré (Serbie)
                         5000, .15),
    "densite_population": ("Banque mondiale", lambda: [s.wb("EN.POP.DNST")], 2, .02),
    "energie_par_habitant": ("US Energy Information Administration", lambda: [eia_par_habitant()], 0, .1),
    "depenses_education_pct_pib": ("Eurostat et FMI", lambda: [
        _es("gov_10a_exp", "cofog99=GF09&sector=S13&na_item=TE&unit=PC_GDP"), rc.fmi_education()], .5, .1),
    "aide_recue_pct_rnb": ("calcul sur l'aide (OCDE) et le revenu national (Banque mondiale)",
                           lambda: [rc.aide_sur_rnb()], .2, .05),
})
PROLONGES = Counter()


def prolonger(ind, serie, autres, plafond):
    """Ajoute à `serie` les années plus récentes ; rend les (pays, année) ajoutés."""
    _, _, marge_abs, marge_rel = PROLONGE[ind]
    ajoutes = set()
    for iso, d in serie.items():
        annees = [y for y in d if s.DEBUT <= y <= plafond]
        if not annees:
            continue
        an = max(annees)
        for autre in autres:
            x = autre.get(iso, {})
            if an in x and abs(d[an] - x[an]) <= max(marge_abs, marge_rel * abs(d[an])):
                neuf = {y: v for y, v in x.items() if an < y <= plafond}
                if neuf:
                    serie[iso] = {**d, **neuf}
                    ajoutes.update((iso, y) for y in neuf)
                    break
    return ajoutes


def calculer(ind):
    officiel, controle, nature, marge_abs, marge_rel, opt = PLAN[ind]
    nom, url, lire = officiel
    serie = lire()
    if opt.get("facteur"):
        serie = s.scale(serie, opt["facteur"])
    plafond = opt.get("max", 2025)
    avant = {}  # dernière année de la source affichée : les contrôles se font jusque-là
    if ind in PROLONGE:  # la source principale reste coupée à sa limite (ses années suivantes sont des projections)
        serie = {i: {y: v for y, v in d.items() if y <= plafond} for i, d in serie.items()}
        avant = {i: max(d) for i, d in serie.items() if d}
        plafond = 2025

    a_comparer, autre, ctrl_nom, ctrl_url = serie, None, "", ""
    if "ctrl" in opt:
        a_comparer, autre = controle_pib(ind)
        ctrl_nom, ctrl_url = "FMI, Perspectives de l'économie mondiale", "https://www.imf.org/external/datamapper/PPPGDP"
    elif controle:
        ctrl_nom, ctrl_url, lire_ctrl = controle
        autre = lire_ctrl()
        if opt.get("facteur") and ind != "gini":
            autre = s.scale(autre, opt["facteur"])
        if "ctrl_serie" in opt:  # énergie : les définitions des « parts » diffèrent, on compare les quantités
            a_comparer = opt["ctrl_serie"][2]()
            if "somme" in opt:
                t = [s.eia(p, TWH_PAR_QBTU) for p in opt["somme"]]
                autre = {i: {y: sum(x[i][y] for x in t) for y in d if all(y in x.get(i, {}) for x in t)} for i, d in t[0].items()}

    valeurs, ecarts, stats, series = {}, [], Counter(), {}
    ajoutes = set()
    if ind in PROLONGE:
        lire_statuts = PROLONGE[ind][1]
        ajoutes = prolonger(ind, serie, lire_statuts() if lire_statuts else [autre], plafond)
    plus = []
    for nom_t, url_t, lire_t, abs_t, rel_t, cmp_t in TIERS.get(ind, []):
        base = PLAN["mil_pct_pib"][0][2]() if cmp_t == "part" else serie
        plus.append((nom_t, url_t, lire_t(), abs_t, rel_t, base))
    def arbitre(iso, x):
        return ind in ARBITRES and any(
            x in base.get(iso, {}) and x in autre_t.get(iso, {})
            and (abs(base[iso][x] - autre_t[iso][x]) <= abs_t or abs(base[iso][x] - autre_t[iso][x]) <= rel_t * max(abs(base[iso][x]), abs(autre_t[iso][x])))
            for _, _, autre_t, abs_t, rel_t, base in plus)

    for iso, d in serie.items():
        annees = [y for y in d if s.DEBUT <= y <= plafond]
        if not annees or max(annees) < AN_MIN:
            continue
        an = max(annees)
        # Un zéro (ou presque) qui veut visiblement dire « pas de mesure » : on n'affiche pas.
        if ind in ZERO_SUSPECT and abs(d[an]) < .005:
            ecarts.append((ind, iso, an, round(d[an], 4), "", "valeur nulle suspecte"))
            stats["écartés"] += 1
            continue
        statut = "sans contrôle"
        ctrl_an = min(an, avant.get(iso, an))
        if autre is not None:
            communes = [y for y in a_comparer.get(iso, {}) if y in autre.get(iso, {}) and ctrl_an - 3 <= y <= ctrl_an]
            if communes:
                y = max(communes)
                a, b = a_comparer[iso][y], autre[iso][y]
                gap = abs(a - b)
                if (ind, iso) not in VERIFIES and gap > marge_abs and gap > marge_rel * max(abs(a), abs(b)) and not arbitre(iso, y):
                    ecarts.append((ind, iso, y, round(a, 4), round(b, 4), nature))
                    stats["écartés"] += 1
                    continue
                statut = "contrôlé"
        # Nombre de sources qui disent la même chose (la source affichée compte pour une ; une recopie ne compte pas).
        n = 1 + (statut == "contrôlé" and nature == IND and (ind, iso) not in VERIFIES)
        contredit = None
        for nom_t, _, autre_t, abs_t, rel_t, base in plus:
            communes = [y for y in base.get(iso, {}) if y in autre_t.get(iso, {}) and ctrl_an - 3 <= y <= ctrl_an]
            if not communes:
                continue
            y = max(communes)
            a, b = base[iso][y], autre_t[iso][y]
            if abs(a - b) > abs_t and abs(a - b) > rel_t * max(abs(a), abs(b)):
                contredit = (ind, iso, y, round(a, 4), round(b, 4), "contredit par " + nom_t)
            else:
                n += 1
        if contredit and ind in ETAIENT_SEULS:
            ecarts.append(contredit)
            stats["écartés"] += 1
            stats[statut] += 0
            continue
        if (iso, an) in ajoutes:  # la seconde source ne peut pas se confirmer elle-même
            n = 1
            PROLONGES[ind] += 1
        if ind in ("membre_otan", "membre_ue"):
            n = 2  # listes comparées le 2026-12-26 à une autre publication (voir LISTES)
        stats[statut] += 1
        stats[f"n{min(n, 3)}"] += 1
        valeurs[iso] = (an, d[an], n)

        # Évolution : chaque année passe les mêmes contrôles, à année égale ; une année contredite est laissée en blanc.
        def admise(x):
            if ind in ZERO_SUSPECT and abs(d[x]) < .005:
                return False
            if (iso, x) in ajoutes:
                return True
            if autre is not None and (ind, iso) not in VERIFIES and x in a_comparer.get(iso, {}) and x in autre.get(iso, {}):
                a, b = a_comparer[iso][x], autre[iso][x]
                if abs(a - b) > marge_abs and abs(a - b) > marge_rel * max(abs(a), abs(b)) and not arbitre(iso, x):
                    return False
            if ind in ETAIENT_SEULS:
                for _, _, autre_t, abs_t, rel_t, base in plus:
                    if x in base.get(iso, {}) and x in autre_t.get(iso, {}):
                        a, b = base[iso][x], autre_t[iso][x]
                        if abs(a - b) > abs_t and abs(a - b) > rel_t * max(abs(a), abs(b)):
                            return False
            return True

        series[iso] = [(x, d[x]) for x in sorted(annees) if x == an or admise(x)]
    return valeurs, ecarts, stats, (nom, url, ctrl_nom, ctrl_url, nature), series


MARQUE = "<!-- Notes écrites à la main : tout ce qui suit est conservé par le programme. -->"


def main():
    cats = json.load(open(os.path.join(RACINE, "public/data/raw/OWID_CATEGORIES.json"), encoding="utf-8"))
    ids = [i["id"] for c in cats for i in c["indicators"]]
    data, ecarts, fiches = {}, [], {}
    for ind in ids:
        if ind == "nb_ambassades":
            continue
        meta = next(i for c in cats for i in c["indicators"] if i["id"] == ind)
        valeurs, ec, stats, src, series = calculer(ind)
        os.makedirs(os.path.join(RACINE, "public/data/raw/series"), exist_ok=True)
        deux = {i: [[a, round(v, meta["decimals"] + 1)] for a, v in pts] for i, pts in sorted(series.items()) if len(pts) > 1}
        if ind not in ("membre_otan", "membre_ue", "ogives_nucleaires"):  # pas d'évolution : une seule année
            with open(os.path.join(RACINE, "public/data/raw/series", ind + ".json"), "w", encoding="utf-8") as f:
                json.dump(deux, f, separators=(",", ":"))
        print(f"{ind:32s} {len(valeurs):4d} pays  {dict(stats)}", file=sys.stderr)
        for iso, (an, v, n_src) in valeurs.items():
            v = round(v, meta["decimals"] + 1)
            data.setdefault(iso, {})[ind] = {"v": int(v) if v == int(v) else v, "y": an, "n": n_src}
        ecarts += ec
        fiches[ind] = (len(valeurs), sorted({a for a, _, _ in valeurs.values()}), stats, src)

    for cat in cats:
        cat["indicators"] = [i for i in cat["indicators"] if i["id"] in fiches]
        for i in cat["indicators"]:
            nom, url, ctrl_nom, _, nature = fiches[i["id"]][3]
            controle = fiches[i["id"]][2]["contrôlé"]
            i["unit"] = UNITES.get(i["id"], i["unit"])
            i["source"] = nom + (f" ; années plus récentes : {PROLONGE[i['id']][0]}" if PROLONGES[i["id"]] else "")
            i["url"] = url
            if i["id"] in LISTES:
                i["controle"] = "liste comparée à " + LISTES[i["id"]][0]
                continue
            if i["id"] in ETAIENT_SEULS or i["id"] == "mil_depenses":
                i["controle"] = "comparé à " + " et ".join(x[0] for x in TIERS[i["id"]])
                continue
            i["controle"] = ("non contrôlé par une seconde source" if not controle else
                             f"recoupé avec {ctrl_nom}" if nature == IND else
                             f"recopie vérifiée avec {ctrl_nom}")

    def ecrire(nom, objet):
        with open(os.path.join(RACINE, "public/data/raw", nom), "w", encoding="utf-8") as f:
            json.dump(objet, f, ensure_ascii=False, separators=(",", ":"))

    ecrire("flux_refugies.json", {"annee": 2025, "flux": k.flux(2025)})
    ecrire("OWID_DATA.json", dict(sorted(data.items())))
    ecrire("OWID_CATEGORIES.json", cats)

    with open(os.path.join(RACINE, "docs/sources/indicateurs-ecarts.csv"), "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f)
        w.writerow(["indicateur", "pays", "année", "source officielle", "source de contrôle", "nature du contrôle"])
        w.writerows(sorted(ecarts))

    lignes = []
    for ind in ids:
        if ind not in fiches:
            continue
        n, ans, st, (nom, url, ctrl_nom, ctrl_url, nature) = fiches[ind]
        ctrl = f"[{ctrl_nom}]({ctrl_url}) ({nature})" if ctrl_nom else "aucune"
        plus = [f"[{x[0]}]({x[1]})" for x in TIERS.get(ind, [])]
        if ind in LISTES:
            plus = [f"[{LISTES[ind][0]}]({LISTES[ind][1]})"]
        lignes.append(f"| `{ind}` | [{nom}]({url}) | {ctrl} | {'<br>'.join(plus) or '—'} | {n} | {min(ans)}–{max(ans)} | "
                      f"{st['n1']} / {st['n2']} / {st['n3']} | {st['écartés']} |")
    fiche = os.path.join(RACINE, "docs/sources/indicateurs.md")
    with open(fiche, encoding="utf-8") as f:
        ancien = f.read()
    a_la_main = ancien[ancien.index(MARQUE):] if MARQUE in ancien else ""
    with open(fiche, "w", encoding="utf-8") as f:
        f.write(f"""# Sources — chantier indicateurs

Consultées le {CONSULTE}. Fichier **généré** par `scripts/indicateurs/importer.py` (ne pas l'éditer à la main).

**Règle (Martin, 2026-12-26)** : une source de référence qui fait autorité suffit ; on la contrôle avec d'autres
quand il en existe ; si l'écart est trop important, le chiffre n'est pas affiché tant qu'il n'est pas revérifié. La liste des chiffres
écartés est dans `indicateurs-ecarts.csv`. Les tolérances sont écrites dans le programme (tableau `PLAN`),
les écarts revérifiés et acceptés aussi (tableau `VERIFIES`).

- « indépendant » : autre organisme ou autre calcul. « recopie » : même donnée d'origine rediffusée,
  le contrôle ne vérifie que la transcription. Au-delà de trois ans d'écart, aucune comparaison.
- Valeur affichée : la dernière année disponible, jamais avant {AN_MIN} ; les prévisions ne sont pas reprises.
- Évolution (`public/data/raw/series/`) : toutes les années publiées depuis {s.DEBUT}.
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
""" + "\n".join(lignes) + "\n" + ("\n" + a_la_main if a_la_main else ""))


if __name__ == "__main__":
    main()
