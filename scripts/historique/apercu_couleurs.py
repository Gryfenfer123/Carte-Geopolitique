#!/usr/bin/env python3
"""Aperçus pour CONTRÔLER les couleurs avant de publier (leçon du 2026-11-03 : « dessiner la carte avant de publier »).

Usage : python3 -I scripts/historique/apercu_couleurs.py <dossier de couleurs.json> <dossier de sortie> <aperçu>...
  aperçu = famille:<id>                  liste des États d'une famille, dans l'ordre chronologique, avec leur couleur
         = carte:<année>                 carte du monde à cette année
         = carte:<année>:<ouest>,<sud>,<est>,<nord>   zoom (degrés)
Exemples : ... /tmp/s /tmp/apercus famille:france carte:1900 carte:1870:-12,35,30,60
Les couleurs sont dessinées avec l'opacité du site (0,55) sur un fond clair neutre : c'est une approximation du rendu en ligne.
Nécessite matplotlib et shapely.
"""
import bisect
import importlib.util
import json
import math
import os
import sys

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import PathPatch
from matplotlib.path import Path

ICI = os.path.dirname(os.path.abspath(__file__))
DONNEES = os.path.join(ICI, "..", "..", "public", "data", "historique")
FOND = "#dfe4e8"   # approximation du fond clair du site
ALPHA = 0.55       # opacité de remplissage du site


def charger(nom, fichier):
    spec = importlib.util.spec_from_file_location(nom, os.path.join(ICI, fichier))
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


def patch(geom, fill, edge):
    polys = list(geom.geoms) if hasattr(geom, "geoms") else [geom]
    verts, codes = [], []
    for p in polys:
        if p.is_empty or p.geom_type != "Polygon":
            continue
        for ring in [p.exterior, *p.interiors]:
            xy = list(ring.coords)
            verts += xy
            codes += [Path.MOVETO] + [Path.LINETO] * (len(xy) - 2) + [Path.CLOSEPOLY]
    if not verts:
        return None
    return PathPatch(Path(verts, codes), facecolor=fill, edgecolor=edge, linewidth=0.5, alpha=1.0)


def melange(hexa, alpha=ALPHA):
    """Couleur obtenue en posant hexa à l'opacité du site sur le fond."""
    c = [int(hexa[i:i + 2], 16) for i in (1, 3, 5)]
    f = [int(FOND[i:i + 2], 16) for i in (1, 3, 5)]
    return "#%02x%02x%02x" % tuple(round(alpha * a + (1 - alpha) * b) for a, b in zip(c, f))


def carte(index, couleurs, annee, zone, sortie):
    lacs = charger("lacs", "lacs_completes.py")
    E = index.get("echelle", 100)
    noms, meta = index["noms"], index["meta"]
    debuts = [p for p, _ in index["morceaux"]]
    cache = {}

    def trace(k):
        m = bisect.bisect_right(debuts, k) - 1
        if m not in cache:
            premier = index["morceaux"][m][0]
            cache[m] = (premier, json.load(open(os.path.join(DONNEES, "geo_%03d.json" % m), encoding="utf8")))
        premier, tab = cache[m]
        return tab[k - premier]

    ouest, sud, est, nord = zone or (-180, -60, 180, 85)
    fig, ax = plt.subplots(figsize=(16, 16 * (nord - sud) / (est - ouest) / math.cos(math.radians((nord + sud) / 2)) * 0.9 + 0.3), dpi=100)
    fig.patch.set_facecolor(FOND)
    ax.set_facecolor(FOND)
    n = 0
    for l in index["lignes"]:
        if not (l[1] <= annee <= l[2]):
            continue
        nom = noms[meta[l[0]][0]]
        nom = nom[1:-1] if nom.startswith("(") and nom.endswith(")") else nom
        ens = noms[l[4]] if l[4] >= 0 else ""   # même résolution que le site : « État|ensemble du moment » puis « État »
        c = couleurs["couleurs"].get(nom + "|" + ens) if ens else None
        c = c or couleurs["couleurs"].get(nom)
        if not c:
            continue
        p = patch(lacs.decoder(trace(l[3]), E), melange(c[0]), c[1])
        if p:
            ax.add_patch(p)
            n += 1
    ax.set_xlim(ouest, est)
    ax.set_ylim(sud, nord)
    ax.set_aspect(1 / math.cos(math.radians((nord + sud) / 2)))
    ax.axis("off")
    plt.subplots_adjust(0, 0, 1, 1)
    fig.savefig(sortie, facecolor=FOND)
    plt.close(fig)
    print(sortie, "—", n, "territoires")


def famille(index, couleurs, fid, sortie):
    fams = json.load(open(os.path.join(ICI, "familles", "familles.json"), encoding="utf8"))["familles"]
    f = next(x for x in fams if x["id"] == fid)
    debut, fin = {}, {}
    for l in index["lignes"]:
        nom = index["noms"][index["meta"][l[0]][0]]
        debut[nom] = min(debut.get(nom, 99999), l[1])
        fin[nom] = max(fin.get(nom, -99999), l[2])
    membres = [m.lstrip("=") for m in f["membres"]]
    lignes = sorted((m for m in membres if m in couleurs["couleurs"]), key=lambda m: (debut.get(m, 99999), m))
    fig, ax = plt.subplots(figsize=(9, 0.42 * len(lignes) + 0.8), dpi=100)
    prec = None
    for i, m in enumerate(lignes):
        hx = couleurs["couleurs"][m][0]
        y = len(lignes) - i
        ax.add_patch(plt.Rectangle((0, y - 0.4), 1.6, 0.8, color=melange(hx), ec=couleurs["couleurs"][m][1], lw=1.2))
        ax.add_patch(plt.Rectangle((1.7, y - 0.4), 0.5, 0.8, color=hx))
        ax.text(2.4, y, "%s  (%s → %s)  %s" % (m, debut.get(m, "?"), fin.get(m, "?"), hx), va="center", fontsize=9)
        prec = hx
    ax.set_xlim(0, 9)
    ax.set_ylim(0, len(lignes) + 1)
    ax.axis("off")
    ax.set_title("%s — fond (opacité du site) | couleur pleine" % f["nom"], fontsize=10, loc="left")
    fig.savefig(sortie, bbox_inches="tight")
    plt.close(fig)
    print(sortie, "—", len(lignes), "États")


def main():
    if len(sys.argv) < 4:
        sys.exit(__doc__)
    dossier, sortie = sys.argv[1], sys.argv[2]
    os.makedirs(sortie, exist_ok=True)
    couleurs = json.load(open(os.path.join(dossier, "couleurs.json"), encoding="utf8"))
    index = json.load(open(os.path.join(DONNEES, "index.json"), encoding="utf8"))
    for a in sys.argv[3:]:
        parts = a.split(":")
        if parts[0] == "famille":
            famille(index, couleurs, parts[1], os.path.join(sortie, "famille_%s.png" % parts[1]))
        elif parts[0] == "carte":
            zone = tuple(float(x) for x in parts[2].split(",")) if len(parts) > 2 else None
            carte(index, couleurs, int(parts[1]), zone, os.path.join(sortie, "carte_%s%s.png" % (parts[1], "_zoom" if zone else "")))
        else:
            sys.exit("aperçu inconnu : " + a)


if __name__ == "__main__":
    main()
