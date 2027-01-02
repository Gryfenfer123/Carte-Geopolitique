#!/usr/bin/env python3
"""Remplace les anciens gisements (USGS 2002 à 2017) par des mines en activité récentes.

Table actifs_2026.json : mines « actives » de la liste USGS Minerals Yearbook 2024 dont la position a été retrouvée dans
une base USGS (Indo-Pacifique 2024, Chine 2023, Asie du Sud-Ouest 2022, Afrique 2021, Amérique latine 2016) ou ICMM v2,
plus les mines dont ce minerai est le principal dans la base ICMM v2. Détail : docs/sources/carte.md.
Règles : deux sites neufs à moins de 1 km sont réunis ; un point ancien à moins de 5 km d'un site neuf est remplacé ;
un site neuf à moins de 5 km d'un point déjà récent n'est pas ajouté. Les autres points anciens restent.
Rejouable. À lancer après usgs_critiques.py, usgs_engrais.py, icmm.py et argent_chrome_2026.py.
"""
import json, math, pathlib

RAC = pathlib.Path(__file__).resolve().parents[2]
DOS = RAC / "public/data/raw/ressources"
ANCIENS = {"usgs2017", "usgs-phosphate", "usgs-potasse"}
ACTIF = "en activité (présumée par l'USGS pour 2024)"
NOMS = {"antimoine": "antimoine", "barytine": "barytine", "chrome": "chrome", "cobalt": "cobalt", "etain": "étain",
        "fluorine": "fluorine", "graphite": "graphite", "indium": "indium", "lithium": "lithium", "manganese": "manganèse",
        "niobium": "niobium ou tantale", "phosphate": "phosphate", "platine": "platine et métaux voisins",
        "potasse": "potasse", "tellure": "tellure", "terresrares": "terres rares", "titane": "titane",
        "tungstene": "tungstène", "vanadium": "vanadium", "zirconium": "zirconium"}
CONF = {"High": "élevé (plusieurs sources, ou source fiable unique)", "Moderate": "moyen (une seule source fiable)"}


def km(a, b):
    la1, lo1, la2, lo2 = map(math.radians, (a[0], a[1], b[0], b[1]))
    h = math.sin((la2 - la1) / 2) ** 2 + math.cos(la1) * math.cos(la2) * math.sin((lo2 - lo1) / 2) ** 2
    return 12742 * math.asin(math.sqrt(h))


def point(s):
    r = s["r"]
    p = {"k": f"{r}-a26-{s['cle']}", "r": r, "n": s["n"], "ll": s["ll"], "pays": s["pays"], "reg": "",
         "type": f"mine produisant : {NOMS[r]}", "autres": [], "src": s["src"], "prec": s["prec"]}
    if s["ex"]:
        p["ex"] = s["ex"]
    if s["src"] == "icmm2026":
        p["don"] = [f"Niveau de confiance de l'ICMM : {CONF[s['conf']]}"]
    else:
        p.update(st=ACTIF, act=True)
    return p


def main():
    table = json.loads((RAC / "scripts/ressources/actifs_2026.json").read_text(encoding="utf-8"))
    index = json.loads((DOS / "index.json").read_text(encoding="utf-8"))
    bilan = {}
    for r in sorted({s["r"] for s in table}):
        neufs = []
        for s in (s for s in table if s["r"] == r):
            if not any(km(s["ll"], n["ll"]) < 1 for n in neufs):
                neufs.append(s)
        liste = [x for x in json.loads((DOS / f"{r}.json").read_text(encoding="utf-8")) if not x["k"].startswith(f"{r}-a26-")]
        recents = [x for x in liste if x["src"] not in ANCIENS]
        neufs = [s for s in neufs if not any(km(s["ll"], x["ll"]) < 5 for x in recents)]
        garde = [x for x in liste if x["src"] not in ANCIENS or not any(km(s["ll"], x["ll"]) < 5 for s in neufs)]
        final = garde + [point(s) for s in neufs]
        assert len({x["k"] for x in final}) == len(final), r
        (DOS / f"{r}.json").write_text(json.dumps(final, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
        index[r] = len(final)
        bilan[r] = (len(neufs), len(liste) - len(garde), sum(x["src"] in ANCIENS for x in final), len(final))
    (DOS / "index.json").write_text(json.dumps(index, separators=(",", ":")), encoding="utf-8")
    print("ressource : (ajoutés, anciens remplacés, anciens restants, total)")
    for r, b in bilan.items():
        print(r, b)


if __name__ == "__main__":
    main()
