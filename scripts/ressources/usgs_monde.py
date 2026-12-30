#!/usr/bin/env python3
"""Ajoute à public/data/raw/ressources/ : or, argent, cuivre, zinc, nickel, chrome, diamant.

Source : USGS, « Major mineral deposits of the world » (Schulz et Briskey, Open-File Report 2005-1294, domaine public
« Unlimited use »), copie ArcGIS publique https://www.arcgis.com/home/item.html?id=c5c5624f3e124bd89fd512517b32b24e
Seuls les gisements dont le champ `Commodity_name_corrected` NOMME le métal sont repris ; rien n'est déduit.
Positions : « à un ou quelques km » près (dit par l'USGS). Aucune coordonnée n'est modifiée ni inventée.
Usage : python3 scripts/ressources/usgs_monde.py   (ne touche pas aux autres ressources ; met à jour index.json)
"""
import json, subprocess, pathlib, re, collections

B = "https://services.arcgis.com/nzS0F0zdNLvs7nc8/arcgis/rest/services/Major_mineral_deposits_of_the_world/FeatureServer/0/query"
RAC = pathlib.Path(__file__).resolve().parents[2]
# mot cherché (en anglais, dans la liste des minerais d'un gisement) -> ressource du site
MINERAIS = {"gold": "or", "silver": "argent", "copper": "cuivre", "zinc": "zinc", "nickel": "nickel", "chromium": "chrome", "diamond": "diamant"}
FILTRE = ["Gold", "Silver", "Copper", "Zinc", "Nickel", "Chromium", "Diamond"]
NOM = {"or": "or", "argent": "argent", "cuivre": "cuivre", "zinc": "zinc", "nickel": "nickel", "chrome": "chrome", "diamant": "diamant",
       "cobalt": "cobalt", "uranium": "uranium", "lithium": "lithium", "graphite": "graphite", "manganese": "manganese", "fer": "fer"}
TYPE = {"Hydrothermal": "gisement hydrothermal", "Sedimentary": "gisement sédimentaire", "Igneous": "gisement magmatique",
        "Surficial": "gisement de surface (altération, alluvions)", "Metamorphic": "gisement métamorphique", "Gemstone": "gisement de gemmes", "Unclassified": ""}
PAYS_A_PART = {"United States": "États-Unis", "Czech Republic": "Tchéquie", "Kalaallit Nunaat (Greenland)": "Groenland", "Burma": "Birmanie",
               "Bosnia-Herzegovina": "Bosnie-Herzégovine", "Macedonia": "Macédoine du Nord", "Congo (Brazzaville)": "Congo",
               "Congo (Kinshasa)": "République démocratique du Congo", "CÃ´te DÂ’Ivoire": "Côte d'Ivoire", "Swaziland": "Eswatini",
               "The Gambia": "Gambie", "Western Sahara": "Sahara occidental", "New Caledonia": "Nouvelle-Calédonie",
               "Dominican Republic": "République dominicaine", "Luxenbourg": "Luxembourg", "Surinam": "Suriname", "Puerto Rico": "Porto Rico",
               "Serbia and Montenegro": "Serbie-et-Monténégro", "Central African Republic": "République centrafricaine",
               "Korean Peninsula": "Péninsule coréenne"}  # « Slovakia? » : le « ? » est dans la source -> site écarté

def curl(off):
    q = f"where=1%3D1&outFields=REC_ID,DEP_NAME,COUNTRY,STATE,DEP_TYPE,Commodity_name_corrected&outSR=4326&f=json&resultRecordCount=2000&resultOffset={off}"
    return json.loads(subprocess.run(["curl", "-s", "-m", "90", f"{B}?{q}"], capture_output=True, text=True, check=True).stdout)["features"]

FR = json.load(open(RAC / "public/data/raw/FR_NAMES.json", encoding="utf-8"))
feats = curl(0) + curl(2000)
assert len(feats) == 3161, len(feats)

out, exclus = [], collections.Counter()
for f in feats:
    a, g = f["attributes"], f["geometry"]
    mots = [m.strip().lower() for m in a["Commodity_name_corrected"].split(",")]
    cible = [MINERAIS[m] for m in mots if m in MINERAIS]
    if not cible:
        continue
    pays_src = a["COUNTRY"].strip()
    if "?" in pays_src:
        exclus["pays incertain dans la source"] += 1
        continue
    pays = PAYS_A_PART.get(pays_src) or FR[pays_src]
    lon, lat = g["x"], g["y"]
    nom = a["DEP_NAME"].strip()
    assert nom and -180 <= lon <= 180 and -90 <= lat <= 90, a
    reg = (a["STATE"] or "").strip()
    for r in dict.fromkeys(cible):
        autres = [NOM[x] for x in dict.fromkeys(cible) if x != r]
        out.append({"k": f"{r}-{int(a['REC_ID'])}", "r": r, "n": nom, "ll": [round(lat, 4), round(lon, 4)], "pays": pays, "reg": reg,
                    "type": TYPE.get(a["DEP_TYPE"], ""), "autres": autres, "src": "usgs2005"})

dossier = RAC / "public/data/raw/ressources"
index = json.load(open(dossier / "index.json", encoding="utf-8"))
for rid in sorted({e["r"] for e in out}):
    l = sorted((e for e in out if e["r"] == rid), key=lambda e: (e["pays"], e["n"]))
    assert len({e["k"] for e in l}) == len(l)
    (dossier / f"{rid}.json").write_text(json.dumps(l, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    index[rid] = len(l)
(dossier / "index.json").write_text(json.dumps(index, ensure_ascii=False), encoding="utf-8")
print({r: index[r] for r in MINERAIS.values()}, "exclus :", dict(exclus))
