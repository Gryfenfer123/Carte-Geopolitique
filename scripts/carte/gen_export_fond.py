#!/usr/bin/env python3
"""Noms posés sur la carte exportée : pays (point d'étiquette et importance) et grandes mers, en français.
Source : Natural Earth 5.1.2 (domaine public), voir docs/sources/carte.md.
Usage : python3 scripts/carte/gen_export_fond.py  ->  public/data/export/noms.json"""
import json, pathlib, urllib.request

BASE = "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson/"
OUT = pathlib.Path(__file__).resolve().parents[2] / "public/data/export/noms.json"


def load(name):
    with urllib.request.urlopen(BASE + name + ".geojson") as r:
        return json.load(r)["features"]


def inside(x, y, rings):
    odd = False
    for ring in rings:
        for (ax, ay), (bx, by) in zip(ring, ring[1:]):
            if (ay > y) != (by > y) and x < ax + (y - ay) * (bx - ax) / (by - ay):
                odd = not odd
    return odd


def center(geometry):
    """Point le plus au large du plus grand morceau (grille grossière, suffisante pour poser un nom)."""
    polys = geometry["coordinates"] if geometry["type"] == "MultiPolygon" else [geometry["coordinates"]]

    def box(p):
        xs, ys = [c[0] for c in p[0]], [c[1] for c in p[0]]
        return min(xs), min(ys), max(xs), max(ys)

    rings = max(polys, key=lambda p: (box(p)[2] - box(p)[0]) * (box(p)[3] - box(p)[1]))
    x0, y0, x1, y1 = box(rings)
    edge = [c for ring in rings for c in ring]
    best, score = None, -1
    for i in range(1, 40):
        for j in range(1, 40):
            x, y = x0 + (x1 - x0) * i / 40, y0 + (y1 - y0) * j / 40
            if inside(x, y, rings):
                d = min((x - a) ** 2 + (y - b) ** 2 for a, b in edge)
                if d > score:
                    best, score = [round(x, 2), round(y, 2)], d
    return best


countries = {}
for f in load("ne_50m_admin_0_countries"):
    p = f["properties"]
    countries[p["NAME"]] = [round(p["LABEL_X"], 2), round(p["LABEL_Y"], 2), p["LABELRANK"], p.get("NAME_FR") or p["NAME"]]

seas = []
for f in load("ne_50m_geography_marine_polys"):
    p = f["properties"]
    if p["scalerank"] <= 3 and p.get("name_fr"):
        at = center(f["geometry"])
        if at:
            name = p["name_fr"]
            seas.append([name[0].upper() + name[1:], *at, p["scalerank"]])

OUT.parent.mkdir(exist_ok=True)
OUT.write_text(json.dumps({"pays": countries, "mers": sorted(seas, key=lambda s: s[3])}, ensure_ascii=False, separators=(",", ":")))
print(len(countries), "pays,", len(seas), "mers ->", OUT.stat().st_size, "octets")
