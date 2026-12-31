#!/usr/bin/env python3
"""Couches de ressources tirées de la base officielle USGS « PP1802 » (minerais critiques, état 2017).

Source : Labay et al., 2017, « Global Distribution of Selected Mines, Deposits, and Districts of Critical Minerals »,
USGS, domaine public, https://doi.org/10.5066/F7GH9GQR (géobase officielle téléchargée sur sciencebase.gov,
élément 594d3c8ee4b062508e39b332). Aucune coordonnée n'est modifiée ni inventée.
Usage : pip install pyogrio && python3 -I scripts/ressources/usgs_critiques.py <dossier PP1802_Global_CriticalMinerals.gdb>
"""
import json, pathlib, sys
import pyogrio.raw

# Nom du minerai dans la base USGS -> identifiant de la couche (les 20 minerais de la base, sans exception).
MINERAIS = {"Antimony": "antimoine", "Barite": "barytine", "Beryllium": "beryllium", "Cobalt": "cobalt",
            "Fluorite": "fluorine", "Gallium": "gallium", "Germanium": "germanium", "Graphite": "graphite",
            "Indium": "indium", "Lithium": "lithium", "Manganese": "manganese", "Niobium and Tantalum": "niobium",
            "Platinum-Group Elements": "platine", "Rare-Earth Elements": "terresrares", "Rhenium": "rhenium",
            "Tellurium": "tellure", "Tin": "etain", "Titanium": "titane", "Vanadium": "vanadium",
            "Zirconium and Hafnium": "zirconium"}

racine = pathlib.Path(__file__).resolve().parents[2] / "public/data/raw"
sortie = racine / "ressources"
FR = json.load(open(racine / "FR_NAMES.json", encoding="utf-8"))
# Libellés de l'USGS absents de FR_NAMES.json : traduction littérale.
FR.update({"Atlantic Ocean": "océan Atlantique", "Indian Ocean": "océan Indien", "Pacific Ocean": "océan Pacifique",
           "Burkina Fasso": "Burkina Faso", "Czech Republic": "Tchéquie", "Côte d’Ivoire": "Côte d'Ivoire",
           "Democratic Republic of the Congo": "République démocratique du Congo", "Macedonia": "Macédoine du Nord",
           "New Caledonia": "Nouvelle-Calédonie", "Puerto Rico": "Porto Rico", "Solomon Islands": "Îles Salomon",
           "Tibet": "Tibet (Chine)", "England": "Royaume-Uni", "Great Britain": "Royaume-Uni",
           "French Guyana": "Guyane", "Greenland": "Groenland", "Dominican Republic": "République dominicaine"})

meta, fids, _, donnees = pyogrio.raw.read(sys.argv[1], layer="PP1802_CritMin_pts", read_geometry=False, return_fids=True)
champs = list(meta["fields"])
col = {c: donnees[champs.index(c)] for c in ("DEPOSIT_NAME", "CRITICAL_MINERAL", "DEPOSIT_TYPE", "LATITUDE", "LONGITUDE", "LOCATION", "LOC_DETAIL")}
texte = lambda c, i: (col[c][i] or "").strip()
cle_lieu = lambda rid, nom, ll: (rid, nom, round(ll[0], 2), round(ll[1], 2))

# Les identifiants déjà publiés sont gardés (un point déjà sur la carte ne change pas de clé).
anciennes = {}
for rid in MINERAIS.values():
    f = sortie / f"{rid}.json"
    if f.exists():
        for e in json.load(open(f, encoding="utf-8")):
            anciennes[cle_lieu(rid, e["n"], e["ll"])] = e["k"]

couches, inconnus = {rid: [] for rid in MINERAIS.values()}, set()
for i, fid in enumerate(fids):
    minerais = [x.strip() for x in texte("CRITICAL_MINERAL", i).split(";") if x.strip()]
    inconnus.update(x for x in minerais if x not in MINERAIS and x != "Multiple")
    nom, lat, lon = texte("DEPOSIT_NAME", i), float(col["LATITUDE"][i]), float(col["LONGITUDE"][i])
    assert nom and -90 <= lat <= 90 and -180 <= lon <= 180, (fid, nom, lat, lon)
    for m in minerais:
        if m not in MINERAIS:
            continue  # « Multiple » : minerais non précisés, on ne devine pas lesquels
        rid = MINERAIS[m]
        ll = [round(lat, 4), round(lon, 4)]
        couches[rid].append({"k": anciennes.get(cle_lieu(rid, nom, ll), f"{rid}-u{fid}"), "r": rid, "n": nom, "ll": ll,
                             "pays": FR[texte("LOCATION", i)], "reg": texte("LOC_DETAIL", i), "type": texte("DEPOSIT_TYPE", i),
                             "autres": [MINERAIS.get(x, x) for x in minerais if x not in (m, "Multiple")], "src": "usgs2017"})
assert not inconnus, inconnus

index = json.load(open(sortie / "index.json", encoding="utf-8"))
for rid, l in couches.items():
    l.sort(key=lambda e: (e["pays"], e["n"]))
    assert l and len({e["k"] for e in l}) == len(l), rid
    reprises = sum(not e["k"].startswith(f"{rid}-u") for e in l)
    (sortie / f"{rid}.json").write_text(json.dumps(l, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(rid, index.get(rid, 0), "->", len(l), "clés gardées :", reprises)
    index[rid] = len(l)
(sortie / "index.json").write_text(json.dumps(index, ensure_ascii=False), encoding="utf-8")
