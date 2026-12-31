#!/usr/bin/env python3
"""Fabrique public/data/sciences/seisme-carte.json : continents et limites de plaques de la petite carte des séismes.
Source : P. Bird (2003), PB2002, mis en GeoJSON par H. Ahlenius (licence ODC-By) :
https://raw.githubusercontent.com/fraxen/tectonicplates/master/GeoJSON/PB2002_steps.json
Usage : python3 scripts/seisme/carte.py PB2002_steps.json"""
import json, sys

L, H = 1000, 500  # projection équirectangulaire centrée sur 150° E, pour garder le Pacifique entier
def pt(lon, lat):
    return ((lon - 150 + 540) % 360) / 360 * L, (90 - lat) / 180 * H

def simplifier(p, tol):
    if len(p) < 3: return p
    (x1, y1), (x2, y2) = p[0], p[-1]
    d2 = (x2 - x1) ** 2 + (y2 - y1) ** 2
    m, k = 0, 0
    for i in range(1, len(p) - 1):
        x, y = p[i]
        t = max(0, min(1, ((x - x1) * (x2 - x1) + (y - y1) * (y2 - y1)) / d2)) if d2 else 0
        d = (x - x1 - t * (x2 - x1)) ** 2 + (y - y1 - t * (y2 - y1)) ** 2
        if d > m: m, k = d, i
    if m <= tol * tol: return [p[0], p[-1]]
    return simplifier(p[:k + 1], tol)[:-1] + simplifier(p[k:], tol)

def couper(points):
    """Coupe la ligne là où elle franchit le bord de la carte."""
    bouts, cours = [], [points[0]]
    for a, b in zip(points, points[1:]):
        if abs(a[0] - b[0]) > L / 2:
            bouts.append(cours); cours = []
        cours.append(b)
    return [b for b in bouts + [cours] if len(b) > 1]

trace = lambda p: "M" + "L".join(f"{x:.1f} {y:.1f}" for x, y in p)

# --- Terres (contours des pays déjà dans le dépôt) ---
sys.setrecursionlimit(20000)
terres = []
for f in json.load(open("public/data/countries.geojson"))["features"]:
    g = f["geometry"]
    for poly in g["coordinates"] if g["type"] == "MultiPolygon" else [g["coordinates"]]:
        brut = [pt(*c[:2]) for c in poly[0]]
        # Un anneau qui franchit le bord est dessiné deux fois, décalé : le cadre de la carte coupe le reste.
        suite, dec = [brut[0]], 0
        for a, b in zip(brut, brut[1:]):
            if b[0] - a[0] > L / 2: dec -= L
            elif a[0] - b[0] > L / 2: dec += L
            suite.append((b[0] + dec, b[1]))
        xs, ys = [x for x, _ in suite], [y for _, y in suite]
        if (max(xs) - min(xs)) * (max(ys) - min(ys)) < 4: continue
        m = len(suite) // 2
        s = simplifier(suite[:m + 1], 0.7)[:-1] + simplifier(suite[m:], 0.7)
        if len(s) < 4: continue
        for d in (-L, 0, L):
            if max(xs) + d > 0 and min(xs) + d < L: terres.append(trace([(x + d, y) for x, y in s]) + "Z")

# --- Limites de plaques, rangées par nature (classes de Bird) ---
CLASSES = {"OSR": "dorsale", "OTF": "transformante", "CTF": "transformante", "CRB": "rift", "SUB": "convergence", "OCB": "convergence", "CCB": "convergence"}
def region(lon, lat):
    """Une limite de convergence appartient à l'une des deux ceintures décrites par l'USGS, ou à aucune (tracée en gris)."""
    if -35 <= lon <= 118 and lat >= -11.5 and not (lon > 60 and lon < 92 and lat < 0) and not (lon > 116 and lat > 0): return "alpine"
    if (lon >= 116 or lon <= -68) and -52 <= lat <= 62 and not (lon > -78 and lon < -60 and lat > 11.8): return "pacifique"
    return "autre"
lignes, prec = {c: [] for c in ("dorsale", "transformante", "rift", "pacifique", "alpine", "autre")}, None
for f in json.load(open(sys.argv[1]))["features"]:
    p = f["properties"]
    c = CLASSES[p["STEPCLASS"]]
    if c == "convergence": c = region(p["STARTLONG"], p["STARTLAT"])
    a, b = pt(p["STARTLONG"], p["STARTLAT"]), pt(p["FINALLONG"], p["FINALLAT"])
    if prec and prec[0] == c and abs(prec[1][0] - a[0]) < 0.05 and abs(prec[1][1] - a[1]) < 0.05: lignes[c][-1].append(b)
    else: lignes[c].append([a, b])
    prec = (c, b)
limites = {c: "".join(trace(simplifier(q, 0.4)) for l in ls for q in couper(l)) for c, ls in lignes.items()}
json.dump({"terres": "".join(terres), "limites": limites}, open("public/data/sciences/seisme-carte.json", "w"), separators=(",", ":"))
