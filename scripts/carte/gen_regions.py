"""Construit public/data/raw/VILLES_REGIONS.json : région administrative et altitude des métropoles et capitales (GeoNames).

Usage : python3 -I scripts/carte/gen_regions.py cities5000.txt admin1CodesASCII.txt
"""
import json, sys, unicodedata

cities, admin = sys.argv[1:3]
regions = {l.split("\t")[0]: l.split("\t")[1] for l in open(admin, encoding="utf-8")}

def plat(s):
    return "".join(c for c in unicodedata.normalize("NFD", s or "") if c.isalnum()).lower()

cases = {}
for l in open(cities, encoding="utf-8"):
    c = l.rstrip("\n").split("\t")
    noms = {plat(c[1]), plat(c[2])} | {plat(x) for x in c[3].split(",")}
    g = (float(c[4]), float(c[5]), noms - {""}, int(c[14] or 0), regions.get(c[8] + "." + c[10]), c[16])
    cases.setdefault((int(g[0]), int(g[1])), []).append(g)

def cherche(nom, lon, lat):
    autour = [g for i in (-1, 0, 1) for j in (-1, 0, 1) for g in cases.get((int(lat) + i, int(lon) + j), [])
              if abs(g[0] - lat) < 0.3 and abs(g[1] - lon) < 0.3]
    memes = [g for g in autour if plat(nom) in g[2]]
    choix = memes or autour
    if not choix:
        return None
    g = max(choix, key=lambda g: g[3])
    return [g[4] or "", int(g[5]) if g[5].lstrip("-").isdigit() and int(g[5]) > -9000 else None]

sortie = {}
points = [(v[0], v[2], v[3]) for v in json.load(open("public/data/raw/VILLES.json"))]
points += [(c["n"], c["lon"], c["lat"]) for c in json.load(open("public/data/raw/CITIES.json"))]
for nom, lon, lat in points:
    r = cherche(nom, lon, lat)
    if r:
        sortie[f"{nom}|{lon:.2f}|{lat:.2f}"] = r
json.dump(sortie, open("public/data/raw/VILLES_REGIONS.json", "w"), ensure_ascii=False, separators=(",", ":"))
print(len(points), "points,", len(sortie), "avec région")
