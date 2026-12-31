#!/usr/bin/env python3
"""Ajoute à public/data/raw/ressources/ : or, argent, cuivre, zinc, nickel, chrome, bauxite, plomb, molybdène, tungstène.

Source : ICMM, « Global Mining Dataset Version 2 » (novembre 2026), © ICMM, licence CC BY 4.0
https://www.icmm.com/website/data/2026/global-mining-dataset-2.xlsx (7 270 sites : mines, usines, fonderies, raffineries).
Règles : on ne garde que les sites dont le type contient « Mine » ; la ressource doit être le minerai principal ou secondaire
du site (les « autres minerais » ne comptent pas) ; les sites de confiance « Very Low » (source unique WAPHA, validation
douteuse selon l'ICMM) sont écartés. Aucune coordonnée n'est modifiée. Données modifiées par nos soins (filtre, traduction).
Usage : python3 scripts/ressources/icmm.py [fichier.xlsx]   (sinon téléchargé) ; met à jour index.json sans toucher aux autres.
"""
import json, subprocess, pathlib, sys, collections, os, tempfile

URL = "https://www.icmm.com/website/data/2026/global-mining-dataset-2.xlsx"
RAC = pathlib.Path(__file__).resolve().parents[2]
RESSOURCE = {"gold": "or", "silver": "argent", "copper": "cuivre", "zinc": "zinc", "nickel": "nickel", "chromite": "chrome", "bauxite": "bauxite",
             "lead": "plomb", "molybdenum": "molybdene", "tungsten": "tungstene"}
AUTRES = dict(RESSOURCE, iron="fer", manganese="manganese", cobalt="cobalt", lithium="lithium", graphite="graphite", uranium="uranium", diamond="diamant")
CONF = {"High": "élevé (plusieurs sources, ou source fiable unique)", "Moderate": "moyen (une seule source fiable)"}
TYPE = {"Mine": "mine", "Plant": "usine de traitement", "Smelter": "fonderie", "Refinery": "raffinerie", "Steel Plant": "aciérie"}
PAYS_A_PART = {"Bolivia (Plurinational State of)": "Bolivie", "Bosnia and Herzegovina": "Bosnie-Herzégovine", "Democratic People's Republic of Korea": "Corée du Nord",
               "Democratic Republic of the Congo": "République démocratique du Congo", "Dominican Republic": "République dominicaine", "Eswatini": "Eswatini",
               "French Guiana": "Guyane", "Iran (Islamic Republic of)": "Iran", "Lao People's Democratic Republic": "Laos", "New Caledonia": "Nouvelle-Calédonie",
               "Republic of Korea": "Corée du Sud", "Russian Federation": "Russie", "Solomon Islands": "Îles Salomon", "Taiwan, Province of China": "Taïwan",
               "United Kingdom of Great Britain and Northern Ireland": "Royaume-Uni", "United Republic of Tanzania": "Tanzanie",
               "Venezuela (Bolivarian Republic of)": "Venezuela", "Viet Nam": "Viêt Nam"}

def main():
    import openpyxl
    f = sys.argv[1] if len(sys.argv) > 1 else os.path.join(tempfile.mkdtemp(), "icmm.xlsx")
    if len(sys.argv) <= 1:
        subprocess.run(["curl", "-s", "-m", "120", "-L", "-o", f, URL], check=True)
    rows = list(openpyxl.load_workbook(f, read_only=True, data_only=True)["Dataset Version 2"].iter_rows(values_only=True))
    ent = rows[0]
    d = [dict(zip(ent, r)) for r in rows[1:]]
    assert len(d) == 7270, len(d)
    FR = json.load(open(RAC / "public/data/raw/FR_NAMES.json", encoding="utf-8"))
    ok = lambda v: v not in (None, "", "None")
    out, exclus = [], collections.Counter()
    for x in d:
        if "Mine" not in x["Asset Type"]:
            continue
        cles = [c.strip() for c in (x["Primary Commodity"], x["Secondary Commodity"]) if ok(c)]
        cible = [RESSOURCE[c] for c in cles if c in RESSOURCE]
        if not cible:
            continue
        if x["Confidence Factor"] not in CONF:
            exclus["confiance très faible"] += 1
            continue
        lat, lon = float(x["Latitude"]), float(x["Longitude"])
        assert -90 <= lat <= 90 and -180 <= lon <= 180, x
        pays = PAYS_A_PART.get(x["Country/region"]) or FR[x["Country/region"]]
        tout = cles + (str(x["Other Commodities"]).split(";") if ok(x["Other Commodities"]) else [])
        types = " et ".join(TYPE[t.strip()] for t in x["Asset Type"].split(";") if t.strip() in TYPE)
        for r in dict.fromkeys(cible):
            autres = [AUTRES[c.strip()] for c in dict.fromkeys(tout) if c.strip() in AUTRES and AUTRES[c.strip()] != r]
            out.append({"k": f"{r}-{x['ICMMID']}", "r": r, "n": str(x["Mine Name"]).strip(), "ll": [round(lat, 5), round(lon, 5)], "pays": pays,
                        "reg": "", "type": types, "autres": list(dict.fromkeys(autres)), "src": "icmm2026",
                        "don": [f"Niveau de confiance de l'ICMM : {CONF[x['Confidence Factor']]}"], "prec": "approximative"})
    dossier = RAC / "public/data/raw/ressources"
    index = json.load(open(dossier / "index.json", encoding="utf-8"))
    for rid in sorted({e["r"] for e in out}):
        l = sorted((e for e in out if e["r"] == rid), key=lambda e: (e["pays"], e["n"]))
        assert len({e["k"] for e in l}) == len(l)
        (dossier / f"{rid}.json").write_text(json.dumps(l, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
        index[rid] = len(l)
    (dossier / "index.json").write_text(json.dumps(index, ensure_ascii=False), encoding="utf-8")
    print({r: index[r] for r in RESSOURCE.values()}, "exclus :", dict(exclus))

main()
