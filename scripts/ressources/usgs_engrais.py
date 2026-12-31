#!/usr/bin/env python3
"""Ajoute à public/data/raw/ressources/ : phosphate et potasse (bases mondiales de l'USGS, domaine public).

Potasse : USGS SIR 2010-5090-S, https://pubs.usgs.gov/sir/2010/5090/s/PotashXL.zip (PotashDeposits.xlsx).
  On ne garde que les sites dont le statut commence par « Active Production » (sans « ? »).
Phosphate : USGS Open-File Report 02-156-B (Chernoff et Orris, 2002), https://pubs.usgs.gov/of/2002/0156/OF02-156B.xls.
  On ne garde que les sites notés « Active ... » (ni « ? », ni « Prospect », ni « Past », ni « Inactive ») avec coordonnées.
  Attention : ces statuts datent de 1980 à 2001 ; l'année est affichée sur chaque fiche.
Coordonnées reprises telles quelles (les quelques « degrés-minutes » sont convertis en décimales). Usage : python3 -I scripts/ressources/usgs_engrais.py PotashDeposits.xlsx OF02-156B.xls
"""
import json, pathlib, re, sys
import pandas as pd

RAC = pathlib.Path(__file__).resolve().parents[2]
PAYS = {"Russia": "Russie", "Russian Federation": "Russie", "United States": "États-Unis", "USA": "États-Unis",
        "United Kingdom of Great Britain and Northern Ireland": "Royaume-Uni", "United Kingdom": "Royaume-Uni",
        "Christmas Island": "Île Christmas", "Saudia Arabia": "Arabie saoudite", "Burkina Faso (Upper Volta)": "Burkina Faso"}


manquants = set()


def txt(v):
    return "" if pd.isna(v) else " ".join(str(v).split())


def degres(v):
    """Nombre décimal ; accepte aussi la notation « degrés-minutes » de la source (ex. 61-25N)."""
    if not isinstance(v, str):
        return float(v)
    m = re.fullmatch(r"\s*(\d+)-\s*(\d+)([NSEW])\s*", v)
    return (int(m[1]) + int(m[2]) / 60) * (-1 if m[3] in "SW" else 1) if m else float(v)


def pays(FR, nom):
    nom = txt(nom)
    r = PAYS.get(nom) or FR.get(nom)
    if not r:
        manquants.add(nom)
    return r or nom


def site(rid, num, nom, lat, lon, pays_, reg, st, src):
    lat, lon = degres(lat), degres(lon)
    assert -90 <= lat <= 90 and -180 <= lon <= 180, (nom, lat, lon)
    return {"k": f"{rid}-{num}", "r": rid, "n": nom, "ll": [round(lat, 5), round(lon, 5)], "pays": pays_, "reg": reg,
            "type": "", "autres": [], "src": src, "st": st, "act": True, "prec": "approximative"}


def main(f_potasse, f_phosphate):
    FR = json.load(open(RAC / "public/data/raw/FR_NAMES.json", encoding="utf-8"))
    out = {"potasse": [], "phosphate": []}
    for _, x in pd.read_excel(f_potasse, sheet_name="Deposits_Occurrences").iterrows():
        s = txt(x["P_STATUS"])
        if not s.startswith("Active Production") or "?" in s:
            continue
        an = re.search(r"\d{4}", s)
        st = f"En production d'après l'USGS (situation de {an[0]})." if an else "En production d'après l'USGS (rapport 2010-5090-S, année non précisée)."
        out["potasse"].append(site("potasse", int(x["ID_NO"]), txt(x["SITE_NAME"]), x["LATITUDE"], x["LONGITUDE"], pays(FR, x["COUNTRY"]), "", st, "usgs-potasse"))
    d = pd.read_excel(f_phosphate).dropna(subset=["Deposit No.", "Latitude", "Longitude"])
    for _, x in d.iterrows():
        s = txt(x["Production"])
        if not re.search(r"active", s, re.I) or re.search(r"\?|prospect|past|inactive", s, re.I):
            continue
        nom = txt(x["Deposit or Site_Name"]) or txt(x["Basin/Fmt/Region (area)/Deposit"])
        if not nom:
            continue
        an = re.search(r"\d{4}", s)
        st = f"En activité d'après l'USGS, à la date de l'information ({an[0]}) : situation actuelle non vérifiée." if an else "En activité d'après l'USGS (rapport de 2002) : situation actuelle non vérifiée."
        out["phosphate"].append(site("phosphate", int(x["Deposit No."]), nom, x["Latitude"], x["Longitude"], pays(FR, x["Country/ Ocean"]), txt(x["State/ Principal Administrative Area"]), st, "usgs-phosphate"))
    assert not manquants, manquants
    dossier = RAC / "public/data/raw/ressources"
    index = json.load(open(dossier / "index.json", encoding="utf-8"))
    for rid, l in out.items():
        l.sort(key=lambda e: (e["pays"], e["n"]))
        assert l and len({e["k"] for e in l}) == len(l), rid
        (dossier / f"{rid}.json").write_text(json.dumps(l, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
        index[rid] = len(l)
    (dossier / "index.json").write_text(json.dumps(index, ensure_ascii=False), encoding="utf-8")
    print({r: len(l) for r, l in out.items()})


main(*sys.argv[1:3])
