#!/usr/bin/env python3
"""Noms de pays posés (à la demande) sur la carte exportée : nom français, point d'étiquette, importance.
Source : Natural Earth 5.1.2 (domaine public), voir docs/sources/carte.md.
Usage : python3 scripts/carte/gen_export_fond.py  ->  public/data/export/noms.json"""
import json, pathlib, urllib.request

BASE = "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson/"
OUT = pathlib.Path(__file__).resolve().parents[2] / "public/data/export/noms.json"


def load(name):
    with urllib.request.urlopen(BASE + name + ".geojson") as r:
        return json.load(r)["features"]


countries = {}
for f in load("ne_50m_admin_0_countries"):
    p = f["properties"]
    countries[p["NAME"]] = [round(p["LABEL_X"], 2), round(p["LABEL_Y"], 2), p["LABELRANK"], p.get("NAME_FR") or p["NAME"]]

OUT.parent.mkdir(exist_ok=True)
OUT.write_text(json.dumps({"pays": countries}, ensure_ascii=False, separators=(",", ":")))
print(len(countries), "pays ->", OUT.stat().st_size, "octets")
