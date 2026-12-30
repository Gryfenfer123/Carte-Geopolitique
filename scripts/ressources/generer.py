#!/usr/bin/env python3
"""Génère public/data/raw/RESSOURCES.json (couche « Ressources naturelles »).

Source 1 (cobalt, graphite, lithium, manganèse) : USGS, « Global Distribution of Selected Mines, Deposits, and
Districts of Critical Minerals » (Labay et al., 2017, domaine public, https://doi.org/10.5066/F7GH9GQR), lu sur la copie
ArcGIS du NETL. Les entrées « Multiple » (minerais non précisés) sont ignorées : on n'en devine pas la ressource.
Aucune coordonnée n'est modifiée ni inventée. Usage : python3 scripts/ressources/generer.py
"""
import json, urllib.request, urllib.parse, pathlib

B = "https://arcgis.netl.doe.gov/server/rest/services/Hosted/Global_distribution_of_CM_symbolized_by_CM_WFL1/FeatureServer/0/query"
MINERAIS = {"Cobalt": "cobalt", "Graphite": "graphite", "Lithium": "lithium", "Manganese": "manganese"}

def page(off):
    q = urllib.parse.urlencode({"where": "1=1", "outFields": "*", "returnGeometry": "false", "resultOffset": off, "resultRecordCount": 1000, "f": "json"})
    with urllib.request.urlopen(B + "?" + q, timeout=90) as r:
        return [f["attributes"] for f in json.load(r)["features"]]

FR = json.load(open(pathlib.Path(__file__).resolve().parents[2] / "public/data/raw/FR_NAMES.json", encoding="utf-8"))
# Libellés de l'USGS absents de FR_NAMES.json : traduction littérale (aucun changement de sens).
FR.update({"Atlantic Ocean": "océan Atlantique", "Indian Ocean": "océan Indien", "Pacific Ocean": "océan Pacifique",
           "Burkina Fasso": "Burkina Faso", "Czech Republic": "Tchéquie", "Côte d’Ivoire": "Côte d'Ivoire",
           "Democratic Republic of the Congo": "République démocratique du Congo", "Macedonia": "Macédoine du Nord",
           "New Caledonia": "Nouvelle-Calédonie", "Puerto Rico": "Porto Rico", "Solomon Islands": "Îles Salomon",
           "Tibet": "Tibet (Chine)"})
rows = []
for off in (0, 1000, 2000):
    rows += page(off)
assert len(rows) == 2079, len(rows)

out, vus = [], set()
for r in rows:
    for m in (x.strip() for x in r["critical_mineral"].split(";")):
        if m not in MINERAIS:
            continue
        nom = (r["deposit_name"] or "").strip()
        lon, lat = r["longitude"], r["latitude"]
        assert nom and -180 <= lon <= 180 and -90 <= lat <= 90, r
        cle = (m, r["objectid"])
        assert cle not in vus
        vus.add(cle)
        out.append({
            "k": f"{MINERAIS[m]}-{r['objectid']}",
            "r": MINERAIS[m],
            "n": nom,
            "ll": [round(lat, 4), round(lon, 4)],
            "pays": FR[(r["location"] or "").strip()],
            "reg": (r["loc_detail"] or "").strip(),
            "type": (r["deposit_type"] or "").strip(),
            "autres": [MINERAIS.get(x.strip(), x.strip()) for x in r["critical_mineral"].split(";") if x.strip() != m],
            "src": "usgs2017",
        })

# ---------- Source 2 : Global Energy Monitor (CC BY 4.0), fichiers fournis par Martin le 2026-12-29 ----------
# Usage : GEM_CHARBON=<Global_Coal_Mine_Tracker__August_2026.xlsx> GEM_FER=<Global_Iron_Ore_Mines_Tracker_...xlsx> python3 ...
import os, collections
FR.update({"Bosnia and Herzegovina": "Bosnie-Herzégovine", "Eswatini": "Eswatini", "Central African Republic": "République centrafricaine",
           "Greenland": "Groenland", "Republic of the Congo": "Congo", "Czech Republic": "Tchéquie", "Türkiye": FR["Turkey"], "Côte d'Ivoire": FR["Côte d'Ivoire"],
           "United States": "États-Unis", "South Sudan": "Soudan du Sud", "Palestine": "Palestine"})
VALEUR_ABSENTE = {None, "", "N/A", "unknown", "Unknown", "Not found", "Not Found"}
ok = lambda v: v not in VALEUR_ABSENTE
num = lambda v: isinstance(v, (int, float)) and not isinstance(v, bool)
virg = lambda x: (f"{x:.3f}".rstrip("0").rstrip(".") if x < 10 else f"{x:.1f}".rstrip("0").rstrip(".")).replace(".", ",")
milliers = lambda x: f"{x:,.0f}".replace(",", " ")

def lignes(fichier, feuille):
    import openpyxl
    it = openpyxl.load_workbook(fichier, read_only=True, data_only=True)[feuille].iter_rows(values_only=True)
    ent = [str(x).replace("\n", " ").strip() if x else "" for x in next(it)]
    return [dict(zip(ent, r)) for r in it if any(c is not None for c in r)]

STATUT = {"operating": "en activité", "proposed": "en projet (pas encore exploité)", "mothballed": "à l'arrêt, pouvant reprendre (« mothballed »)"}
MINE = {"Underground": "souterraine", "Surface": "à ciel ouvert", "Underground & Surface": "souterraine et à ciel ouvert"}
CHARBON = {"Bituminous": "bitumineux", "Subbituminous": "sous-bitumineux", "Anthracite": "anthracite", "Lignite": "lignite"}
exclus = collections.Counter()

def verifie(nom, lat, lon):
    assert isinstance(lat, (int, float)) and isinstance(lon, (int, float)) and abs(lat) <= 90 and abs(lon) <= 180, (nom, lat, lon)

# Coordonnées manifestement fausses dans le fichier GEM (signe inversé : mine « américaine » à +81° de longitude, mine
# australienne à +22° de latitude). Ni corrigées (ce serait deviner) ni affichées ; à signaler à GEM.
COORD_ERREUR = {"M6787", "M7235", "M0056", "L100001082439"}  # + champ « Bone Spring, West » (Nouveau-Mexique) placé à -10,7° de longitude
PRIORITE = {"operating": 0, "mothballed": 1, "proposed": 2}

def un_par_id(lignes_, cle, statut):
    """Un même site peut avoir plusieurs lignes (la mine en activité + un projet d'extension) : on garde la plus avancée."""
    meilleur = {}
    for r in lignes_:
        st = str(r[statut]).lower()
        if st not in STATUT:
            exclus[f"{cle} {st}"] += 1
            continue
        k = r[cle]
        if k not in meilleur or PRIORITE[st] < PRIORITE[str(meilleur[k][statut]).lower()]:
            meilleur[k] = r
        else:
            exclus["doublon (même identifiant)"] += 1
    return meilleur.values()

def gem_charbon(f):
    for r in un_par_id(lignes(f, "Non-closed mines"), "GEM Mine ID", "Status"):
        st = str(r["Status"]).lower()
        if r["GEM Mine ID"] in COORD_ERREUR:
            exclus["coordonnées incohérentes"] += 1
            continue
        lat, lon = r["Latitude"], r["Longitude"]
        verifie(r["Mine Name"], lat, lon)
        don = []
        if num(r["Production (Mtpa)"]) and num(r["Year of Production"]):
            don.append(f"Production : {virg(r['Production (Mtpa)'])} million de tonnes par an ({int(r['Year of Production'])})")
        if num(r["Capacity (Mtpa)"]):
            don.append(f"Capacité : {virg(r['Capacity (Mtpa)'])} million de tonnes par an")
        if num(r["Total Reserves (Proven and Probable, Mt)"]) and num(r["Year of Total Reserves Recorded"]):
            don.append(f"Réserves prouvées et probables : {virg(r['Total Reserves (Proven and Probable, Mt)'])} millions de tonnes ({int(r['Year of Total Reserves Recorded'])})")
        if num(r["Opening Year"]):
            don.append(f"Ouverture : {int(r['Opening Year'])}")
        ctype = CHARBON.get(r["Coal Type"])
        yield {"k": "charbon-" + r["GEM Mine ID"], "r": "charbon", "n": r["Mine Name"].strip(), "ll": [round(lat, 5), round(lon, 5)],
               "pays": FR[r["Country / Area"]], "reg": " – ".join(x for x in (r["State, Province"], r["Location"]) if ok(x))[:90],
               "type": "mine de charbon " + MINE.get(r["Mine Type"], "(type non précisé)") + (f", charbon {ctype}" if ctype else ""),
               "autres": [], "src": "gem-charbon", "st": STATUT[st], "act": st == "operating",
               "ex": r["Parent Company"] if ok(r["Parent Company"]) else "", "don": don,
               "prec": "exacte" if r["Location Accuracy"] == "Exact" else "approximative", "wiki": r["GEM Wiki Page (ENG)"] or ""}

def gem_fer(f):
    for r in un_par_id(lignes(f, "Main Data"), "GEM asset ID", "Operating status"):
        st = str(r["Operating status"]).lower()
        lat, lon = (float(x) for x in r["Coordinates"].split(","))
        verifie(r["Asset name (English)"], lat, lon)
        don = []
        for an in (2025, 2024, 2023, 2022):
            v = r[f"Production {an} (ttpa)"]
            if ok(v) and not isinstance(v, str):
                don.append(f"Production : {milliers(v)} milliers de tonnes de minerai ({an})")
                break
        if ok(r["Design capacity (ttpa)"]) and not isinstance(r["Design capacity (ttpa)"], str):
            don.append(f"Capacité de conception : {milliers(r['Design capacity (ttpa)'])} milliers de tonnes par an")
        res = r["Total reserves (proven and probable, thousand metric tonnes)"]
        if ok(res) and not isinstance(res, str):
            don.append(f"Réserves prouvées et probables : {milliers(res)} milliers de tonnes (année non précisée dans le fichier)")
        if ok(r["Start date"]):
            don.append(f"Ouverture : {str(r['Start date']).split('.')[0]}")
        yield {"k": "fer-" + r["GEM asset ID"], "r": "fer", "n": r["Asset name (English)"].strip(), "ll": [round(lat, 5), round(lon, 5)],
               "pays": FR[r["Country/area"]], "reg": " – ".join(x for x in (r["Subnational unit"], r["Municipality"]) if ok(x))[:90],
               "type": "mine de fer", "autres": [], "src": "gem-fer", "st": STATUT[st], "act": st == "operating",
               "ex": r["Parent (English)"] if ok(r["Parent (English)"]) else "", "don": don,
               "prec": "exacte" if r["Coordinate accuracy"] == "exact" else "approximative", "wiki": r["GEM wiki page"] or ""}

STATUT_HC = {"operating": "en activité", "mothballed": "à l'arrêt, pouvant reprendre (« mothballed »)",
             "in-development": "en développement (pas encore en production)", "discovered": "découvert, pas encore en développement"}
RES_HC = {"oil": ["petrole"], "gas": ["gaz"], "gas and condensate": ["gaz"], "oil and gas": ["petrole", "gaz"]}
NOM_RES = {"petrole": "pétrole", "gaz": "gaz naturel"}

def gem_goget(f):
    import openpyxl
    wb = openpyxl.load_workbook(f, read_only=True, data_only=True)
    def feuille(n):
        it = wb[n].iter_rows(values_only=True)
        ent = [str(x).replace("\n", " ").strip() if x else "" for x in next(it)]
        return [dict(zip(ent, r)) for r in it if any(c is not None for c in r)]
    prod, resv = collections.defaultdict(list), collections.defaultdict(list)
    for r in feuille("Field-level production data"):
        prod[r["Unit ID"]].append(r)
    for r in feuille("Field-level reserves data"):
        resv[r["Unit ID"]].append(r)
    for r in feuille("Field-level main data"):
        st = str(r["Status"]).lower()
        if st not in STATUT_HC:
            exclus["goget " + (st or "statut vide")] += 1
            continue
        try:
            lat, lon = float(r["Latitude"]), float(r["Longitude"])
        except (TypeError, ValueError):
            exclus["goget sans coordonnées"] += 1
            continue
        verifie(r["Unit Name"], lat, lon)
        if r["Unit ID"] in COORD_ERREUR:
            exclus["coordonnées incohérentes"] += 1
            continue
        fuel = r["Fuel type"]
        for res in RES_HC[fuel]:
            unite = "million bbl/y" if res == "petrole" else "million m³/y"
            don = []
            # production : l'année la plus récente de chaque produit, dans l'unité de la ressource
            derniere = {}
            for q in prod[r["Unit ID"]]:
                if q["Units (converted)"] == unite and num(q["Quantity (converted)"]) and num(q["Data Year"]):
                    if q["Fuel description"] not in derniere or q["Data Year"] > derniere[q["Fuel description"]]["Data Year"]:
                        derniere[q["Fuel description"]] = q
            for q in sorted(derniere.values(), key=lambda x: -x["Quantity (converted)"])[:3]:
                u = "millions de barils par an" if res == "petrole" else "millions de m³ par an"
                don.append(f"Production ({q['Fuel description']}) : {virg(q['Quantity (converted)'])} {u} ({int(q['Data Year'])})")
            ru = "million bbl" if res == "petrole" else "million m³"
            lr = [q for q in resv[r["Unit ID"]] if q["Units (converted)"] == ru and num(q["Quantity (converted)"]) and num(q["Data Year"])]
            for q in sorted(lr, key=lambda x: -x["Data Year"])[:2]:
                u = "millions de barils" if res == "petrole" else "millions de m³"
                don.append(f"Réserves, catégorie « {q['Reserves classification']} » ({q['Fuel description']}) : {virg(q['Quantity (converted)'])} {u} ({int(q['Data Year'])})")
            if num(r["Production start year"]):
                don.append(f"Début de production : {int(r['Production start year'])}")
            mer = {"onshore": "terrestre", "offshore": "en mer"}.get(r["Onshore/Offshore"], "")
            autre = [x for x in RES_HC[fuel] if x != res]
            yield {"k": f"{res}-{r['Unit ID']}", "r": res, "n": r["Unit Name"].strip(), "ll": [round(lat, 5), round(lon, 5)],
                   "pays": FR[r["Country/Area"]], "reg": " – ".join(x for x in (r["Subnational unit"], r["Basin"]) if ok(x))[:90],
                   "type": f"champ {'pétrolier' if res == 'petrole' else 'gazier'} {mer}".strip() + (" (non conventionnel)" if r["Production Type"] == "unconventional" else ""),
                   "autres": autre, "src": "gem-goget", "st": STATUT_HC[st], "act": st == "operating",
                   "ex": (r["Operator"] if ok(r["Operator"]) else (r["Parent(s)"] if ok(r["Parent(s)"]) else "")), "don": don,
                   "prec": "exacte" if r["Location accuracy"] == "exact" else "approximative", "wiki": r["Wiki URL (field)"] or r["Wiki URL (project)"] or ""}

if os.environ.get("GEM_GOGET"):
    out += list(gem_goget(os.environ["GEM_GOGET"]))
if os.environ.get("GEM_CHARBON"):
    out += list(gem_charbon(os.environ["GEM_CHARBON"]))
if os.environ.get("GEM_FER"):
    out += list(gem_fer(os.environ["GEM_FER"]))

# Contrôle de cohérence : un site très loin de la médiane de son pays est signalé (jamais corrigé à la main).
par_pays = collections.defaultdict(list)
for e in out:
    par_pays[(e["r"], e["pays"])].append(e)
import statistics
suspects = []
for (r_, pays), l in par_pays.items():
    if len(l) < 5:
        continue
    ml, mo = statistics.median(e["ll"][0] for e in l), statistics.median(e["ll"][1] for e in l)
    suspects += [(e["k"], e["n"], pays, e["ll"]) for e in l if abs(e["ll"][0] - ml) > 45 or abs(e["ll"][1] - mo) > 70]
for x in suspects:
    print("SUSPECT", x)

racine = pathlib.Path(__file__).resolve().parents[2] / "public/data/raw/ressources"
racine.mkdir(exist_ok=True)
index = json.load(open(racine / "index.json", encoding="utf-8")) if (racine / "index.json").exists() else {}  # garde or, argent… (usgs_monde.py)
for rid in sorted({e["r"] for e in out}):
    l = sorted((e for e in out if e["r"] == rid), key=lambda e: (e["pays"], e["n"]))
    assert len({e["k"] for e in l}) == len(l)
    (racine / f"{rid}.json").write_text(json.dumps(l, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    index[rid] = len(l)
(racine / "index.json").write_text(json.dumps(index, ensure_ascii=False), encoding="utf-8")
print(index, "exclus :", dict(exclus), "suspects :", len(suspects))
