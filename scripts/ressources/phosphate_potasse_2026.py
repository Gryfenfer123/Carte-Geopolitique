#!/usr/bin/env python3
"""Actualise le phosphate et la potasse, restés sur des bases USGS de 2002 et d'environ 2012.

Phosphate : jeu « Global dataset on phosphate mining and beneficiation » (IIASA, 2024, CC BY 4.0).
Potasse : liste USGS Minerals Yearbook 2024, sites officiels des producteurs et annonces de fermeture.
Détail et liens : docs/sources/carte.md.
Rejouable. À lancer après actifs_2026.py.
"""
import json, math, pathlib

DOS = pathlib.Path(__file__).resolve().parents[2] / "public/data/raw/ressources"
ANCIENS = {"usgs-phosphate", "usgs-potasse"}
MYB = "en activité (présumée par l'USGS pour 2024)"
IIASA = "en activité (IIASA, 2024)"
KS = "en activité (site officiel K+S, consulté en 2027)"
PROJET = "en développement (IIASA, 2024)"
NON_CONF = "signalée par l'USGS vers 2012 ; absente de la liste USGS 2024 : activité non confirmée"
OSM = "approximative"
VILLE = "approximative (ville voisine)"


def km(a, b):
    la1, lo1, la2, lo2 = map(math.radians, (a[0], a[1], b[0], b[1]))
    h = math.sin((la2 - la1) / 2) ** 2 + math.cos(la1) * math.cos(la2) * math.sin((lo2 - lo1) / 2) ** 2
    return 12742 * math.asin(math.sqrt(h))


# ---------- Phosphate ----------
# Anciens points confirmés en activité : la position reste, la source et l'état sont mis à jour.
PH_ACTIFS = [918, 923, 912, 1231, 1228, 448, 475, 1214, 1070, 1074, 1072, 1073, 1076, 735, 736, 739, 733, 1294,
             1343, 718, 1098, 708, 707, 716, 717, 1185, 1189, 494, 1389]
PH_PROJET = [898]
# Anciens points retirés : doublon d'un point récent (ou, pour Riecito, Cajati, Ouvidor, Christmas, même mine).
PH_RETIRES = [900, 1223, 1224, 1145, 477, 447, 186, 159, 1460, 1373]
# Mines de la liste IIASA sans point jusqu'ici (cle, nom, ll, pays, précision).
PH_NEUFS = [
    ("djebel-onk", "Djebel Onk", [34.6978, 8.0029], "Algérie", OSM),
    ("lam-lam", "Lam-Lam", [14.9101, -16.8837], "Sénégal", "approximative (village voisin)"),
    ("ndendory", "Ndendory", [15.3451, -13.0476], "Sénégal", "approximative (village voisin)"),
    ("smoky-canyon", "Smoky Canyon", [42.7025, -111.1264], "États-Unis", OSM),
    ("swift-creek", "Swift Creek (White Springs)", [30.4848, -82.7715], "États-Unis", OSM),
    ("haikou", "Haikou", [24.7714, 102.495], "Chine", OSM),
]

# ---------- Potasse ----------
POT_MYB = [52, 53, 54, 55, 56, 991, 993, 102, 103, 106, 107, 113, 119, 122, 126, 140, 158, 139, 132, 1008, 412, 837,
           949, 693, 695, 699, 730, 731]
POT_KS = {299: [50.460023, 9.598536], 272: [50.842425, 9.974943], 354: [50.891925, 9.994896],
          349: [50.814721, 9.978542], 358: [52.300098, 11.673585]}
POT_NON_CONF = [328, 347, 721, 793, 797, 540, 851]
# Clé -> (source, état, marqueur actif)
POT_ETATS = {
    "321": ("p26-ks-ferme", "production arrêtée (présentation K+S de décembre 2026 ; inactive dans la liste USGS 2024)", False),
    "239": ("p26-ks-ferme", "extraction arrêtée en 1994 (K+S) ; le site ne fait plus que de la granulation", False),
    "81": ("p26-ca-ferme", "fermée définitivement en 2018", False),
    "110": ("p26-ca-ferme", "puits fermé en 2021 (risque d'inondation) ; la production d'Esterhazy continue au puits K3", False),
    "111": ("p26-ca-ferme", "puits fermé en 2021 (risque d'inondation) ; la production d'Esterhazy continue au puits K3", False),
    "866": ("p26-intrepid-arret", "à l'arrêt depuis juillet 2016 (maintenance)", False),
    "892": ("p26-intrepid", "en activité (Intrepid, mars 2026)", True),
    "908": ("p26-intrepid", "en activité (Intrepid, mars 2026)", True),
    "865": ("p26-intrepid", "en activité (Intrepid, mars 2026 ; produit de la langbeinite)", True),
    "870": ("p26-mosaic", "mine de Carlsbad : Mosaic a annoncé sa vente à International Minerals en décembre 2025", True),
    "871": ("p26-mosaic", "mine de Carlsbad : Mosaic a annoncé sa vente à International Minerals en décembre 2025", True),
    "a26-ICMM19914": ("p26-au-ferme", "arrêtée : Kalium Lakes placée sous administration en août 2023", False),
}
# Points ajoutés (cle, nom, ll, pays, précision, source, état).
POT_NEUFS = [
    ("bethune", "Bethune", [50.647867, -105.37881], "Canada", "donnée par l'exploitant", "p26-kpluss", KS),
    ("esterhazy-k3", "Esterhazy K3", [50.64623, -101.99346], "Canada", "donnée par un rapport technique", "p26-k3",
     "en activité (Mosaic, 3e trimestre 2026)"),
    ("usolskiy", "Usolskiy (EuroChem)", [59.2272, 56.8113], "Russie", OSM, "p26-osm", MYB),
    ("petrikov", "Petrikov", [52.1259, 28.4957], "Biélorussie", VILLE, "p26-osm", MYB),
    ("wynyard", "Wynyard (Compass)", [51.7667, -104.1833], "Canada", VILLE, "p26-osm", MYB),
    ("thakhek", "Thakhek", [17.3946, 104.8065], "Laos", VILLE, "p26-osm", MYB),
    ("dan-khun-thot", "Dan Khun Thot", [15.2088, 101.7688], "Thaïlande", VILLE, "p26-osm", MYB),
    ("volgakali", "VolgaKali (EuroChem, Gremyachinskoye)", [47.6332, 43.1411], "Russie", VILLE, "p26-volga", MYB),
]


def neuf(r, cle, n, ll, pays, prec, src, st):
    return {"k": f"{r}-p26-{cle}", "r": r, "n": n, "ll": ll, "pays": pays, "reg": "",
            "type": f"mine produisant : {r}", "autres": [], "src": src, "st": st, "act": True, "prec": prec}


def lire(r):
    liste = json.loads((DOS / f"{r}.json").read_text(encoding="utf-8"))
    return [x for x in liste if not x["k"].startswith(f"{r}-p26-")]


def ecrire(r, liste, index):
    assert len({x["k"] for x in liste}) == len(liste), r
    (DOS / f"{r}.json").write_text(json.dumps(liste, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    index[r] = len(liste)
    print(r, "total", len(liste), "dont anciens", sum(x["src"] in ANCIENS for x in liste))


def maj(x, src, st, act=True):
    x.update(src=src, st=st, act=act)


def phosphate():
    retires = {f"phosphate-{i}" for i in PH_RETIRES}
    liste = [x for x in lire("phosphate") if x["k"] not in retires]
    par_cle = {x["k"]: x for x in liste}
    for i in PH_ACTIFS:
        maj(par_cle[f"phosphate-{i}"], "p26-iiasa", IIASA)
    for i in PH_PROJET:
        maj(par_cle[f"phosphate-{i}"], "p26-iiasa", PROJET, False)
    par_cle["phosphate-923"]["don"] = ["Situé au Sahara occidental (territoire contesté)"]
    ajouts = [neuf("phosphate", c, n, ll, pays, prec, "p26-iiasa", IIASA) for c, n, ll, pays, prec in PH_NEUFS]
    liste = [x for x in liste if x["src"] not in ANCIENS or not any(km(x["ll"], a["ll"]) < 5 for a in ajouts)]
    return liste + ajouts


def potasse():
    liste = lire("potasse")
    par_cle = {x["k"]: x for x in liste}
    for i in POT_MYB:
        maj(par_cle[f"potasse-{i}"], "p26-myb", MYB)
    for i, ll in POT_KS.items():
        x = par_cle[f"potasse-{i}"]
        maj(x, "p26-kpluss", KS)
        x.update(ll=ll, prec="donnée par l'exploitant")
    for i in POT_NON_CONF:
        x = par_cle[f"potasse-{i}"]
        x.update(src="p26-nonconf", st=NON_CONF)
    for cle, (src, st, act) in POT_ETATS.items():
        maj(par_cle[f"potasse-{cle}"], src, st, act)
    ajouts = [neuf("potasse", *n) for n in POT_NEUFS]
    return liste + ajouts


def main():
    index = json.loads((DOS / "index.json").read_text(encoding="utf-8"))
    ecrire("phosphate", phosphate(), index)
    ecrire("potasse", potasse(), index)
    (DOS / "index.json").write_text(json.dumps(index, separators=(",", ":")), encoding="utf-8")


if __name__ == "__main__":
    main()
