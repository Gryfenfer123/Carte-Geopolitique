#!/usr/bin/env python3
"""Ajoute à public/data/raw/ressources/ : diamant et uranium (mines nommées uniquement).

Principe : la liste des sites, leur statut 2024 et leur exploitant viennent de l'USGS « 2024 Minerals Yearbook, vol. III »
(CC0, tableau des installations, SANS coordonnées). Les coordonnées viennent d'une AUTRE base publique, rapprochée
par le NOM de la mine (table MATCH ci-dessous, relue à la main ; en cas de doute la mine est omise, jamais devinée) :
  - USGS, « Compilation of Geospatial Data (GIS) for the Mineral Industries … of Africa » (2021), de la Chine (2023),
    de l'Asie du Sud-Ouest (2022) : positions repérées par les analystes de l'USGS (CC0) ; ID de ces bases ≠ ID du MYB 2024,
    donc rapprochement par nom, pas par identifiant ;
  - ICMM, Global Mining Dataset v2 (CC BY 4.0), pour quelques mines hors de ces zones (confiance « High »).
Les mines génériques (« Mine in Lunda Norte », « Sites in various locations »…) ne sont jamais placées.
Usage : python3 scripts/ressources/usgs_diamant_uranium.py   (télécharge ~300 Mo ; nécessite openpyxl et pyogrio)
"""
import csv, json, os, pathlib, subprocess, tempfile

RAC = pathlib.Path(__file__).resolve().parents[2]
SB = "https://www.sciencebase.gov/catalog/file/get/"
FICHIERS = {
    "myb": SB + "6a8490171ba49b3133cd8055?f=__disk__81%2F38%2Feb%2F8138ebd0356ad02efcda21627f8d94f7ef108ae7",
    "afr": SB + "607611a9d34e018b3201cbbf?f=__disk__30%2F8a%2Fb1%2F308ab140de2e0a1384172068209374d19ae4a65a",
    "chn": SB + "64348094d34ee8d4add91365?f=__disk__fc%2F26%2F62%2Ffc2662c138822d6c96790793a6f905938bcaed15",
    "swa": SB + "63891269d34ed907bf78e9cc?f=__disk__a0%2Fb1%2F1e%2Fa0b11e70124e238ecab44c55754d3730ad44a896",
    "icmm": "https://www.icmm.com/website/data/2026/global-mining-dataset-2.xlsx",
}
GDB = {"afr": ("Africa_GIS.gdb", "AFR_Mineral_Facilities"), "chn": ("CHN_GIS.gdb", "CHN_Mineral_Facilities"), "swa": ("SWAsia_GIS.gdb", "SWA_Mineral_Facilties")}

# identifiant MYB 2024 -> (base de coordonnées, nom EXACT du site dans cette base)
MATCH = {
 "diamant": {
  "AGO0011": ("afr", "Lulo Diamond Project"), "AGO0012": ("afr", "Somiluana Mine"), "AGO0013": ("afr", "Luzamba Alluvial Mine"),
  "AGO0014": ("afr", "Catoca Kimberlite Mine"), "AGO0015": ("afr", "Calonda Alluvial Mine"), "AGO0016": ("afr", "Chitotolo Alluvial Mine"),
  "AGO0017": ("afr", "Cuango Alluvial Mine"), "BWA0009": ("afr", "Jwaneng Mine"), "BWA0010": ("afr", "Orapa Mine"),
  "BWA0011": ("afr", "Letlhakane Mine"), "BWA0012": ("afr", "Damtshaa Mine"), "BWA0013": ("afr", "Karowe Mine"),
  "COD0068": ("afr", "Tshibwe Mine"), "GHA0007": ("afr", "Placer mine at Akwatia"), "GIN0012": ("afr", "Aredor Mine"),
  "LSO0007": ("afr", "Letseng Mine"), "LSO0008": ("afr", "Liqhobong Mine"), "LSO0009": ("afr", "Mothae Mine"), "LSO0010": ("afr", "Kao Mine"),
  "NAM0008": ("afr", "Atlantic 1, Mining License Area 47"), "NAM0012": ("afr", "Elizabeth Bay Mine, Mining License Area 45, onshore"),
  "NAM0013": ("afr", "Sendelingsdrif Mine"), "SLE0004": ("afr", "Two kimberlite pipes near Koidu"),
  "ZAF0140": ("afr", "Venetia Mine"), "ZAF0141": ("afr", "Finsch Mine"), "ZAF0142": ("afr", "Cullinan Mine"), "ZAF0143": ("afr", "Koffiefontein Mine"),
  "ZAF0144": ("afr", "Kimberley Mine"), "ZAF0145": ("afr", "Jagersfontein Mine"), "ZAF0146": ("afr", "Namaqualand Mine"),
  "TZA0014": ("afr", "Williamson Mine"), "ZWE0042": ("afr", "River Ranch Mine"), "ZWE0043": ("afr", "Murowa Mine"),
  "CAN0087": ("icmm", "Ekati"), "CAN0089": ("icmm", "Diavik"), "AUS0140": ("icmm", "Merlin"), "BRA0117": ("icmm", "Brauna"),
 },
 "uranium": {
  "NAM0039": ("afr", "Husab Mine"), "NAM0037": ("afr", "Langer Heinrich Mine"), "NAM0038": ("afr", "Rössing Mine"),
  "NER0012": ("afr", "Akouta Underground Mine"), "NER0013": ("afr", "Arlit Open Pit Mine"), "NER0014": ("afr", "Azelik Mine"),
  "MWI0024": ("afr", "Mine near Kayelekera"), "ZAF0203": ("afr", "Cooke Operations"),
  "CHN0938": ("chn", "Fuzhou Mine"), "CHN0939": ("chn", "Chongyi Mine"), "CHN0940": ("chn", "Lianshanguan-Benxi Mine"),
  "CHN0941": ("chn", "Quinglong Mine"), "CHN0942": ("chn", "Shaoguan Mine"), "CHN0943": ("chn", "Yining Mine"), "CHN0944": ("chn", "Xi'an Lantian Uranium Mine"),
  "IRN0310": ("swa", "Saghand Mine"), "IRN0311": ("swa", "Gachin Mine"),
  "AUS0132": ("icmm", "Olympic Dam"), "AUS0293": ("icmm", "Beverley"), "AUS0294": ("icmm", "Four Mile"), "CAN0318": ("icmm", "McArthur River"),
 },
}
# MYB : 'Kimberley Mine' figure deux fois (deux exploitants, même mine) ; on ne garde que ZAF0144.
PAYS = {"Congo (Kinshasa)": "République démocratique du Congo", "Congo (Brazzaville)": "Congo", "Burma": "Birmanie", "Iran": "Iran", "Russia": "Russie",
        "Malawi": "Malawi", "Niger": "Niger", "China": "Chine", "Australia": "Australie", "Canada": "Canada", "Brazil": "Brésil", "Botswana": "Botswana",
        "Lesotho": "Lesotho", "Namibia": "Namibie", "South Africa": "Afrique du Sud", "Angola": "Angola", "Ghana": "Ghana", "Guinea": "Guinée",
        "Sierra Leone": "Sierra Leone", "Tanzania": "Tanzanie", "Zimbabwe": "Zimbabwe"}
UNITE = {"Carats": "carats", "Metric tons": "tonnes", "Kilograms": "kilogrammes"}

def dl(nom, url, dest):
    p = dest / nom
    if not p.exists():
        subprocess.run(["curl", "-s", "-L", "-m", "900", "-o", str(p), url], check=True)
    return p

def main():
    import openpyxl, pyogrio.raw as R, zipfile
    dest = pathlib.Path(os.environ.get("USGS_CACHE") or tempfile.mkdtemp())
    myb = {r["USGS Facility ID"]: r for r in csv.DictReader(open(dl("myb.csv", FICHIERS["myb"], dest), encoding="utf-8-sig"))}
    coord = {}  # (base, nom exact) -> (lat, lon, precision, source de position)
    for k, (g, couche) in GDB.items():
        z = dl(k + ".zip", FICHIERS[k], dest)
        if not (dest / g).exists():
            zipfile.ZipFile(z).extractall(dest)
        meta, _, geom, F = R.read(str(dest / g), layer=couche)
        D = dict(zip(meta["fields"], F))
        for i in range(len(geom)):
            coord[(k, str(D["FeatureNam"][i]))] = (float(D["Latitude"][i]), float(D["Longitude"][i]), "exacte" if D["LocConfid"][i] == "E" else "approximative", str(D["LocSource1"][i]))
    ws = openpyxl.load_workbook(dl("icmm.xlsx", FICHIERS["icmm"], dest), read_only=True, data_only=True)["Dataset Version 2"]
    rows = list(ws.iter_rows(values_only=True))
    for x in (dict(zip(rows[0], r)) for r in rows[1:]):
        if x["Confidence Factor"] == "High":
            coord[("icmm", str(x["Mine Name"]), str(x["Country/region"]), str(x["Primary Commodity"]))] = (float(x["Latitude"]), float(x["Longitude"]), "approximative", "ICMM")
    index = json.load(open(RAC / "public/data/raw/ressources/index.json", encoding="utf-8"))
    for res, table in MATCH.items():
        out = []
        for fid, (base, nom) in table.items():
            r = myb[fid]
            assert r["Feature Type"] == "Mines and Quarries" and r["Level 2 (Commodity)"].lower() == ("diamond" if res == "diamant" else "uranium"), r
            cle = (base, nom, {"Canada": "Canada", "Australia": "Australia", "Brazil": "Brazil"}[r["Country (Short Form) or Locality"]], "copper" if nom == "Olympic Dam" else ("diamond" if res == "diamant" else "uranium")) if base == "icmm" else (base, nom)
            lat, lon, prec, srcpos = coord[cle]
            assert -90 <= lat <= 90 and -180 <= lon <= 180
            actif = r["Facility Status"] == "Assumed active"
            don = []
            cap = r["Annual Production Capacity"]
            if cap not in ("-999", "") and r["Capacity Unit"] in UNITE:
                est = "estimée " if "E" in r["Capacity Code"] else ""
                contenu = " d'uranium (contenu en U)" if res == "uranium" else ""
                nombre = f"{float(cap):,.0f}".replace(",", " ")
                don.append(f"Capacité annuelle {est}: {nombre} {UNITE[r['Capacity Unit']]}{contenu} (USGS, 2024)")
            ex = r["Major Operating Company"]
            out.append({"k": f"{res}-{fid}", "r": res, "n": r["Facility Name"].strip(), "ll": [round(lat, 5), round(lon, 5)], "pays": PAYS[r["Country (Short Form) or Locality"]],
                        "reg": "" if r["First-Level Administrative Division Name"] in ("NA", "") else r["First-Level Administrative Division Name"],
                        "type": "mine de diamant" if res == "diamant" else "mine d'uranium", "autres": ["cuivre", "or", "argent"] if fid == "AUS0132" else [],
                        "src": "usgs2024-icmm" if base == "icmm" else "usgs2024", "st": "en activité (présumée par l'USGS pour 2024)" if actif else "à l'arrêt en 2024 (pas de production)",
                        "act": actif, "ex": "" if "generic" in ex.lower() else ex, "don": don, "prec": prec, "wiki": ""})
        out.sort(key=lambda e: (e["pays"], e["n"]))
        (RAC / f"public/data/raw/ressources/{res}.json").write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
        index[res] = len(out)
    (RAC / "public/data/raw/ressources/index.json").write_text(json.dumps(index, ensure_ascii=False), encoding="utf-8")
    print({r: index[r] for r in MATCH})

main()
