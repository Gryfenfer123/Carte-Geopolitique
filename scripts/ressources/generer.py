#!/usr/bin/env python3
"""Génère public/data/raw/RESSOURCES.json (couche « Ressources naturelles »).

Source 1 (cobalt, graphite, lithium, manganèse) : USGS, « Global Distribution of Selected Mines, Deposits, and
Districts of Critical Minerals » (Labay et al., 2017, domaine public, https://doi.org/10.5066/F7GH9GQR), lu sur la copie
ArcGIS du NETL. Les entrées « Multiple » (minerais non précisés) sont ignorées : on n'en devine pas la ressource.
Aucune coordonnée n'est modifiée ni inventée. Usage : python3 scripts/ressources/generer.py
"""
import json, urllib.request, urllib.parse, pathlib

B = "https://arcgis.netl.doe.gov/server/rest/services/Hosted/Global_distribution_of_CM_symbolized_by_CM_WFL1/FeatureServer/0/query"
MINERAIS = {"Cobalt": "cobalt", "Graphite": "graphite", "Lithium": "lithium", "Manganese": "manganese"}

def page(off):
    q = urllib.parse.urlencode({"where": "1=1", "outFields": "*", "returnGeometry": "false", "resultOffset": off, "resultRecordCount": 1000, "f": "json"})
    with urllib.request.urlopen(B + "?" + q, timeout=90) as r:
        return [f["attributes"] for f in json.load(r)["features"]]

FR = json.load(open(pathlib.Path(__file__).resolve().parents[2] / "public/data/raw/FR_NAMES.json", encoding="utf-8"))
# Libellés de l'USGS absents de FR_NAMES.json : traduction littérale (aucun changement de sens).
FR.update({"Atlantic Ocean": "océan Atlantique", "Indian Ocean": "océan Indien", "Pacific Ocean": "océan Pacifique",
           "Burkina Fasso": "Burkina Faso", "Czech Republic": "Tchéquie", "Côte d’Ivoire": "Côte d'Ivoire",
           "Democratic Republic of the Congo": "République démocratique du Congo", "Macedonia": "Macédoine du Nord",
           "New Caledonia": "Nouvelle-Calédonie", "Puerto Rico": "Porto Rico", "Solomon Islands": "Îles Salomon",
           "Tibet": "Tibet (Chine)"})
rows = []
for off in (0, 1000, 2000):
    rows += page(off)
assert len(rows) == 2079, len(rows)

out, vus = [], set()
for r in rows:
    for m in (x.strip() for x in r["critical_mineral"].split(";")):
        if m not in MINERAIS:
            continue
        nom = (r["deposit_name"] or "").strip()
        lon, lat = r["longitude"], r["latitude"]
        assert nom and -180 <= lon <= 180 and -90 <= lat <= 90, r
        cle = (m, r["objectid"])
        assert cle not in vus
        vus.add(cle)
        out.append({
            "k": f"{MINERAIS[m]}-{r['objectid']}",
            "r": MINERAIS[m],
            "n": nom,
            "ll": [round(lat, 4), round(lon, 4)],
            "pays": FR[(r["location"] or "").strip()],
            "reg": (r["loc_detail"] or "").strip(),
            "type": (r["deposit_type"] or "").strip(),
            "autres": [MINERAIS.get(x.strip(), x.strip()) for x in r["critical_mineral"].split(";") if x.strip() != m],
            "src": "usgs2017",
        })
out.sort(key=lambda e: (e["r"], e["pays"], e["n"]))
p = pathlib.Path(__file__).resolve().parents[2] / "public/data/raw/RESSOURCES.json"
p.write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
import collections
print(len(out), dict(collections.Counter(e["r"] for e in out)), p.stat().st_size, "octets")
