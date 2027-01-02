"""Années plus récentes (2024-2025) que la source affichée, prises chez d'autres organismes faisant autorité.

Elles ne sont reprises que si les deux sources disent la même chose à la dernière année de la source affichée
(voir PROLONGE dans importer.py). Les prévisions et projections ne sont jamais reprises.
"""
import csv
import os
import subprocess

import sources as s
import tiers as t

EUROSTAT = "https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/"
OCDE_ESPERANCE = ("https://sdmx.oecd.org/public/rest/data/OECD.ELS.HD,DSD_HEALTH_STAT@DF_LE,/all"
                  f"?startPeriod=2015&format=csvfile")
FMI_EDUCATION = "https://api.imf.org/external/sdmx/2.1/data/GFS_COFOG/...GF09_T..?startPeriod=2015&detail=dataonly"


def eurostat(jeu, filtres):
    """Une série par pays ; tous les filtres hors pays et année doivent laisser une seule valeur."""
    d = s.fetch_json(f"eurostat_recent_{jeu}_{filtres}.json", f"{EUROSTAT}{jeu}?{filtres}&sinceTimePeriod=2015")
    ids, tailles = d["id"], d["size"]
    if any(n != 1 for i, n in zip(ids, tailles) if i not in ("geo", "time")) or ids[-2:] != ["geo", "time"]:
        raise RuntimeError(f"Eurostat {jeu} : filtres incomplets")
    geo = {i: g for g, i in d["dimension"]["geo"]["category"]["index"].items()}
    temps = {i: a for a, i in d["dimension"]["time"]["category"]["index"].items()}
    out, alias = {}, {"EL": "GR", "UK": "GB"}
    for k, v in d["value"].items():
        g, a = divmod(int(k), tailles[-1])
        if int(temps[a]) <= 2025:
            s.add(out, t._iso2().get(alias.get(geo[g], geo[g])), temps[a], v)
    return out


def ocde_esperance_vie():
    out = {}
    with open(s.fetch("oecd_le.csv", OCDE_ESPERANCE), encoding="utf-8-sig") as f:
        for r in csv.DictReader(f):
            if (r["MEASURE"], r["AGE"], r["SEX"]) == ("LFEXP", "Y0", "_T") and r["OBS_VALUE"] \
                    and r["REF_AREA"] in s.pays() and int(r["TIME_PERIOD"]) <= 2025:
                s.add(out, r["REF_AREA"], r["TIME_PERIOD"], r["OBS_VALUE"])
    return out


def fmi_education():
    """Dépense d'éducation déclarée par les États au FMI (administrations publiques, % du PIB)."""
    path = os.path.join(s.CACHE, "cofog_education.csv")
    if not os.path.exists(path):
        subprocess.run(["curl", "-sS", "--fail", "--max-time", "600", "-H", "Accept: application/vnd.sdmx.data+csv",
                        "-o", path, FMI_EDUCATION], check=True)
    out = {}
    with open(path, encoding="utf-8-sig") as f:
        for r in csv.DictReader(f):
            if r["SECTOR"] == "S13" and r["TYPE_OF_TRANSFORMATION"] == "POGDP_PT" and r["COUNTRY"] in s.pays() \
                    and r["OBS_VALUE"] and int(r["TIME_PERIOD"]) <= 2025:
                s.add(out, r["COUNTRY"], r["TIME_PERIOD"], r["OBS_VALUE"])
    return out


def aide_sur_rnb():
    """Aide reçue (OCDE) rapportée au revenu national brut (Banque mondiale), en %."""
    aide, rnb = s.wb("DT.ODA.ODAT.CD"), s.wb("NY.GNP.MKTP.CD")
    for iso, d in t.ocde_aide_recue()[0].items():
        aide.setdefault(iso, {}).update({a: v for a, v in d.items() if a not in aide.get(iso, {})})
    return {i: {a: 100 * v / rnb[i][a] for a, v in d.items() if rnb.get(i, {}).get(a)} for i, d in aide.items()}
