#!/usr/bin/env python3
"""Pipelines de gaz et de pétrole : tracés réels allégés pour le site.

Sources (Global Energy Monitor, CC BY 4.0) :
  - Global Gas Infrastructure Tracker, gazoducs (GGIT, octobre 2026)  -> GEM-GGIT-Gas-Pipelines-2026-10.geojson
  - Global Oil Infrastructure Tracker, oléoducs et NGL (GOIT, juillet 2026) -> GEM-GOIT-Oil-NGL-Pipelines-2026-07-21.geojson
Traitement (le seul) : statuts gardés = en service, en construction, proposé, à l'arrêt/sous cocon ; annulés, suspendus et
retirés écartés ; tronçons mis bout à bout, tracé simplifié (Douglas-Peucker, ~1 km) et arrondi à 3 décimales ; aucune
coordonnée inventée. Données modifiées par nos soins : à indiquer dans les crédits.
Usage : GEM_GAZ=<geojson> GEM_PETROLE=<geojson> python3 scripts/energie/pipelines.py
"""
import json, os, pathlib, collections

RAC = pathlib.Path(__file__).resolve().parents[2]
SORTIE = RAC / "public/data/raw/energie"
STATUTS = {"operating": "en service", "construction": "en construction", "proposed": "projet", "idle": "à l'arrêt", "idled": "à l'arrêt", "mothballed": "sous cocon"}
FR = json.load(open(RAC / "public/data/raw/FR_NAMES.json", encoding="utf-8"))
EPS = 0.01  # degrés (~1 km)

def dp(pts, eps):
    if len(pts) < 3:
        return pts
    keep = [False] * len(pts); keep[0] = keep[-1] = True; pile = [(0, len(pts) - 1)]
    while pile:
        a, b = pile.pop(); (x1, y1), (x2, y2) = pts[a], pts[b]; dx, dy = x2 - x1, y2 - y1; n = dx * dx + dy * dy; m = -1; mi = 0
        for i in range(a + 1, b):
            x, y = pts[i]
            d = (x - x1) ** 2 + (y - y1) ** 2 if n == 0 else (dy * (x - x1) - dx * (y - y1)) ** 2 / n
            if d > m: m, mi = d, i
        if m > eps * eps:
            keep[mi] = True; pile += [(a, mi), (mi, b)]
    return [p for p, k in zip(pts, keep) if k]

def chainer(parts):
    """Met bout à bout les morceaux qui se touchent (extrémités identiques à 1e-4 près)."""
    cle = lambda p: (round(p[0], 4), round(p[1], 4))
    parts = [list(p) for p in parts if len(p) >= 2]
    debuts = collections.defaultdict(list)
    for i, p in enumerate(parts): debuts[cle(p[0])].append(i)
    pris = set(); sortie = []
    for i in range(len(parts)):
        if i in pris: continue
        pris.add(i); ligne = parts[i]
        while True:
            suite = next((j for j in debuts.get(cle(ligne[-1]), []) if j not in pris), None)
            if suite is None: break
            pris.add(suite); ligne = ligne + parts[suite][1:]
        sortie.append(ligne)
    return sortie

def num(v):
    try: return round(float(v), 1)
    except (TypeError, ValueError): return None

def traiter(chemin, fuel):
    out = []
    for f in json.load(open(chemin, encoding="utf-8"))["features"]:
        p, g = f["properties"], f["geometry"]
        st = STATUTS.get(p["Status"])
        if not g or not st: continue
        parts = [g["coordinates"]] if g["type"] == "LineString" else g["coordinates"]
        lignes = [[[round(x, 3), round(y, 3)] for x, y in dp([(a, b) for a, b, *_ in l], EPS)] for l in chainer([[(a, b) for a, b, *_ in l] for l in parts])]
        pays = [FR.get(c.strip(), c.strip()) for c in p["CountriesOrAreas"].split(",") if c.strip()]
        km = num(p.get("LengthMergedKm"))
        cap = p.get("CapacityBcm/y") if fuel == "gaz" else p.get("CapacityBOEd")
        out.append({"k": p["ProjectID"] + "-" + (p.get("SegmentName") or "").strip(), "n": p["PipelineName"].strip(), "seg": (p.get("SegmentName") or "").strip(), "st": st, "fuel": fuel if fuel == "gaz" else ("ngl" if p["Fuel"] == "NGL" else "petrole"),
                    "pays": pays, "km": km, "cap": num(cap), "diam": (p.get("Diameter") or "") + (" " + p["DiameterUnits"] if p.get("Diameter") else ""), "an": (p.get("StartYear1") or "").strip(),
                    "ex": (p.get("Owner") or "").replace("[", "(").replace("]", ")"), "de": p.get("StartLocation") or "", "vers": p.get("EndLocation") or "",
                    "wiki": p.get("Wiki") or "", "l": lignes})
    return out

def main():
    SORTIE.mkdir(parents=True, exist_ok=True)
    for fuel, env in (("gaz", "GEM_GAZ"), ("petrole", "GEM_PETROLE")):
        d = traiter(os.environ[env], fuel)
        (SORTIE / f"pipelines-{fuel}.json").write_text(json.dumps(d, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
        print(fuel, len(d), sum(len(x["l"]) for x in d), "lignes", sum(len(l) for x in d for l in x["l"]), "points", (SORTIE / f"pipelines-{fuel}.json").stat().st_size // 1000, "Ko")

if __name__ == "__main__":
    main()
