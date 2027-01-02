"""Sources indépendantes SUPPLÉMENTAIRES (en plus de la source affichée et du contrôle d'importer.py).

Chacune vient d'un autre organisme, avec son propre travail : une simple rediffusion n'a rien à faire ici.
"""
import csv
import io
import os
import time
import zipfile
from functools import lru_cache

import sources as s

IDB_URL = "https://www.census.gov/data-tools/demo/data/idb/dataset/idbzip.zip"


@lru_cache(None)
def _iso2():
    return {r["ISO2_code"]: r["ISO3_code"] for r in s.wpp_rows() if r["ISO2_code"]}


@lru_cache(None)
def _idb_rows():
    with zipfile.ZipFile(s.fetch("idbzip.zip", IDB_URL)) as z, z.open("idb5yr.txt") as f:
        lecteur = csv.DictReader(io.TextIOWrapper(f, encoding="utf-8-sig"), delimiter="|")
        garde = []
        for r in lecteur:
            # GEO_ID national : « W140000WO » + code pays à deux lettres.
            if r["GEO_ID"].startswith("W140000WO") and s.DEBUT <= int(r["#YR"]) <= 2025:
                garde.append(r)
        return garde


def _idb(calcul):
    out = {}
    for r in _idb_rows():
        try:
            v = calcul(r)
        except (ValueError, ZeroDivisionError):
            continue
        s.add(out, _iso2().get(r["GEO_ID"][9:]), r["#YR"], v)
    return out


def idb(colonne, facteur=1.0):
    return lambda: _idb(lambda r: float(r[colonne]) * facteur)


def idb_part(colonnes):
    return lambda: _idb(lambda r: 100 * sum(float(r[c]) for c in colonnes) / float(r["POP"]))


JEUNES = ["POP0_4", "POP5_9", "POP10_14"]
AGES = ["POP65_69", "POP70_74", "POP75_79", "POP80_84", "POP85_89", "POP90_94", "POP95_99", "POP100_"]


def eurostat(code):
    def lire():
        d = s.fetch_json(f"eurostat_long_{code}.json", "https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/"
                         f"demo_pjanind?indic_de={code}&sinceTimePeriod={s.DEBUT}")
        geo = {i: g for g, i in d["dimension"]["geo"]["category"]["index"].items()}
        temps = {i: t for t, i in d["dimension"]["time"]["category"]["index"].items()}
        n = d["size"][d["id"].index("time")]
        out, alias = {}, {"EL": "GR", "UK": "GB"}
        for k, v in d["value"].items():
            g, t = divmod(int(k), n)
            an = int(temps[t])
            if an <= 2025:
                s.add(out, _iso2().get(alias.get(geo[g], geo[g])), an, v)
        return out
    return lire


def climatewatch(source, secteur, gaz):
    """Émissions en Mt CO2e, hors sols et forêts, converties en tonnes par habitant (population ONU)."""
    def lire():
        lignes, page = [], 1
        while True:
            d = s.fetch_json(f"cw_{source}_{page}.json", "https://www.climatewatchdata.org/api/v1/data/historical_emissions"
                             f"?source_ids%5B%5D={source}&sector_ids%5B%5D={secteur}&gas_ids%5B%5D={gaz}&per_page=200&page={page}")["data"]
            if not d:
                break
            lignes += d
            page += 1
        pop, out = s.wpp("TPopulation1July", 1000), {}
        for r in lignes:
            iso = r["iso_code3"]
            for e in r["emissions"]:
                p = pop.get(iso, {}).get(e["year"])
                if p and e["value"] is not None:
                    s.add(out, iso, e["year"], e["value"] * 1e6 / p)
        return out
    return lire


COFOG_URL = "https://api.imf.org/external/sdmx/2.1/data/GFS_COFOG/...GF02_T..?startPeriod=1972&detail=dataonly"


def fmi_defense():
    """Dépense de défense déclarée par les États au FMI (administrations publiques, % du PIB)."""
    path = os.path.join(s.CACHE, "cofog_long.csv")
    if not os.path.exists(path):
        import subprocess
        subprocess.run(["curl", "-sS", "--fail", "--max-time", "600", "-H", "Accept: application/vnd.sdmx.data+csv",
                        "-o", path, COFOG_URL], check=True)
    out = {}
    with open(path, encoding="utf-8-sig") as f:
        for r in csv.DictReader(f):
            if r["SECTOR"] == "S13" and r["TYPE_OF_TRANSFORMATION"] == "POGDP_PT" and r["COUNTRY"] in s.pays() and r["OBS_VALUE"]:
                if int(r["TIME_PERIOD"]) <= 2025 and float(r["OBS_VALUE"]) > 0:
                    s.add(out, r["COUNTRY"], r["TIME_PERIOD"], r["OBS_VALUE"])
    return out


def otan_tableau(feuille, facteur=1.0):
    """Tableaux OTAN par pays et par année (membres seulement)."""
    import openpyxl
    url = "https://www.nato.int/content/dam/nato/webready/documents/finance/def-exp-2026-en.xlsx"
    wb = openpyxl.load_workbook(s.fetch("nato26.xlsx", url), read_only=True, data_only=True)
    noms, annees, out = s.noms(), None, {}
    for row in wb[feuille].iter_rows(values_only=True):
        cells = [c for c in row if c is not None]
        if not cells:
            continue
        if cells[0] == 2014:
            if annees:  # second tableau de la feuille (variation annuelle) : on s'arrête
                break
            annees = [int(str(c).rstrip("e")) for c in cells]
        elif annees and isinstance(cells[0], str) and len(cells) == len(annees) + 1:
            nom = cells[0].strip().rstrip("*").lower()
            iso = noms.get({"turkey": "türkiye", "türkiye": "turkey"}.get(nom, nom)) or noms.get(nom)
            for an, v in zip(annees, cells[1:]):
                if an <= 2025 and isinstance(v, (int, float)):
                    s.add(out, iso, an, v * facteur)
    return out


def otan_defense():
    return otan_tableau("Table 3")  # dépense militaire en % du PIB


def otan_effectifs():
    return otan_tableau("Table 7", 1000)  # militaires, publiés en milliers


def ocde_medecins_statuts():
    """OCDE : médecins pour 1 000 habitants, une série par statut : « en exercice », « actifs », « autorisés à exercer »."""
    path = s.fetch("oecd_phys.csv", "https://sdmx.oecd.org/public/rest/data/OECD.ELS.HD,DSD_HEALTH_EMP_REAC@DF_PHYS,/all"
                   f"?startPeriod={s.DEBUT}&endPeriod=2025&format=csvfile")
    par_statut = {}
    with open(path, encoding="utf-8-sig") as f:
        for r in csv.DictReader(f):
            if r["UNIT_MEASURE"] == "10P3HB" and r["REF_AREA"] in s.pays() and r["OBS_VALUE"]:
                s.add(par_statut.setdefault(r["HEALTH_PROF_ACTIVITY_STATUS"], {}), r["REF_AREA"], r["TIME_PERIOD"], r["OBS_VALUE"])
    return [par_statut.get(statut, {}) for statut in ("P", "PA", "LP")]


def ocde_medecins():
    """Une seule série par pays : « en exercice » d'abord, sinon « actifs », sinon « autorisés à exercer »."""
    out = {}
    for serie in reversed(ocde_medecins_statuts()):  # le dernier écrit l'emporte
        for iso, d in serie.items():
            out.setdefault(iso, {}).update(d)
    return out


def onu_stress_hydrique():
    """ONU, base des Objectifs de développement durable (indicateur 6.4.2, données FAO AQUASTAT), tous secteurs."""
    d = s.fetch_json("onu_stress_hydrique.json",
                     "https://unstats.un.org/sdgs/UNSDGAPIV5/v1/sdg/Series/Data?seriesCode=ER_H2O_STRESS&pageSize=100000")
    assert d["totalPages"] == 1, "ONU ODD : réponse incomplète"
    m49, out = s.m49(), {}
    for r in d["data"]:
        if r["dimensions"].get("Activity") == "TOTAL" and s.DEBUT <= int(r["timePeriodStart"]) <= 2025:
            s.add(out, m49.get(int(r["geoAreaCode"])), int(r["timePeriodStart"]), r["value"])
    return [out]


def ocde_aide_recue():
    """OCDE (CAD, tableau 2A) : aide publique au développement nette reçue de tous les donneurs, dollars courants."""
    path = s.fetch("oecd_dac2a.csv", "https://sdmx.oecd.org/public/rest/data/OECD.DCD.FSD,DSD_DAC2@DF_DAC2A,/ALLD..206.USD.V"
                   "?startPeriod=2016&endPeriod=2025&format=csvfile")
    out = {}
    with open(path, encoding="utf-8-sig") as f:
        for r in csv.DictReader(f):
            if r["RECIPIENT"] in s.pays() and r["OBS_VALUE"]:
                s.add(out, r["RECIPIENT"], r["TIME_PERIOD"], float(r["OBS_VALUE"]) * 10 ** int(r["UNIT_MULT"]))
    return [out]


@lru_cache(None)
def comtrade_exports():
    """ONU Comtrade (CTCI rév. 4) : part des combustibles (3) et des minerais et métaux (27, 28, 68) dans les
    exportations de marchandises, définitions de la Banque mondiale. Accès public, un an et 500 lignes par appel."""
    liste = s.fetch_json("comtrade_pays.json", "https://comtradeapi.un.org/files/v1/app/reference/Reporters.json")["results"]
    iso = {r["reporterCode"]: r["reporterCodeIsoAlpha3"] for r in liste
           if r.get("reporterCodeIsoAlpha3") in s.pays() and not r.get("entryExpiredDate")}
    codes, comb, min_ = sorted(iso), {}, {}
    for an in range(2016, 2026):  # les valeurs les plus anciennes à prolonger datent de 2016
        for i in range(0, len(codes), 40):
            nom = f"comtrade_{an}_{i}.json"
            if not os.path.exists(os.path.join(s.CACHE, nom)):
                time.sleep(2)
            d = s.fetch_json(nom, "https://comtradeapi.un.org/public/v1/preview/C/A/S4?flowCode=X&partnerCode=0&partner2Code=0"
                                  f"&customsCode=C00&motCode=0&cmdCode=TOTAL,3,27,28,68&period={an}"
                                  "&reporterCode=" + ",".join(map(str, codes[i:i + 40])))
            assert len(d["data"]) < 500, "Comtrade : réponse coupée"
            v = {}
            for r in d["data"]:
                v.setdefault(r["reporterCode"], {})[r["cmdCode"]] = r["primaryValue"]
            for c, x in v.items():
                if not x.get("TOTAL"):
                    continue
                if "3" in x:
                    s.add(comb, iso[c], an, 100 * x["3"] / x["TOTAL"])
                if all(k in x for k in ("27", "28", "68")):
                    s.add(min_, iso[c], an, 100 * (x["27"] + x["28"] + x["68"]) / x["TOTAL"])
    return comb, min_


def cnuced_ide():
    """CNUCED (ONU Commerce et développement) : investissements directs entrants, % du PIB."""
    import py7zr
    archive = s.fetch("fdi.bin", "https://unctadstat-api.unctad.org/bulkdownload/US.FdiFlowsStock/US_FdiFlowsStock")
    dossier = os.path.join(s.CACHE, "fdi")
    if not os.path.exists(os.path.join(dossier, "US_FdiFlowsStock.csv")):
        py7zr.SevenZipFile(archive).extractall(dossier)
    m49, out = s.m49(), {}
    with open(os.path.join(dossier, "US_FdiFlowsStock.csv"), encoding="utf-8-sig") as f:
        for r in csv.DictReader(f):
            v = r["Percentage of Gross Domestic Product"]
            if r["Flow"] == "08" and r["Direction"] == "1" and v and r["Economy"].isdigit() and s.DEBUT <= int(r["Year"]) <= 2025:
                s.add(out, m49.get(int(r["Economy"])), r["Year"], v)
    return out
