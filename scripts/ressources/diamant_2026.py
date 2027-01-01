"""Ne garde que les mines de diamant en activité et ajoute celles qui manquaient (demande de Martin, 2027-01-01).

À relancer après usgs_diamant_uranium.py, qui réécrit diamant.json. Sans téléchargement, idempotent.
Sources de chaque retrait et de chaque position : docs/sources/carte.md, « Diamant : les mines en activité ».
"""
import json
from pathlib import Path

DOS = Path(__file__).resolve().parents[2] / "public/data/raw/ressources"

# Mines retirées : fermées ou à l'arrêt (identifiant MYB 2024).
ARRETEES = ["AUS0140", "GHA0007", "LSO0008", "NAM0012", "ZAF0143", "ZWE0042",  # inactives selon l'USGS (2024)
            "CAN0089", "CAN0087",  # Diavik (production terminée), Ekati (mise sous séquestre)
            "ZAF0141", "ZAF0144",  # Finsch (production suspendue), Kimberley (liquidation d'Ekapa)
            "SLE0004", "LSO0010", "BWA0012", "BWA0011"]  # Koidu, Kao, Damtshaa, Letlhakane : à l'arrêt

PRESUMEE = "en activité (présumée par l'USGS pour 2024)"
ALROSA = "en activité (page des actifs d'ALROSA, consultée le 2027-01-01)"
RU, REP, ARK = "Russie", "Iakoutie", "Arkhangelsk"

# (clé, nom, latitude, longitude, pays, région, exploitant, état, précision)
AJOUTS = [
    ("AGO0018", "Luele", -9.5380, 20.1613, "Angola", "Lunda-Sud", "Sociedade Mineira de Catoca (Luele)", PRESUMEE, "exacte"),
    ("CAN0088", "Gahcho Kué", 63.4372, -109.2085, "Canada", "Territoires du Nord-Ouest", "De Beers / Mountain Province", "en activité (dernière mine de diamant du Canada, 2026)", "exacte"),
    ("RU-udachny", "Oudatchnaïa (Udachny, souterraine)", 66.4349, 112.3194, RU, REP, "ALROSA", ALROSA, "exacte"),
    ("RU-jubile", "Ioubileïnaïa (Jubilee)", 66.0010, 111.2316, RU, REP, "ALROSA", ALROSA, "exacte"),
    ("RU-aikhal", "Aïkhal (souterraine)", 65.9277, 111.4960, RU, REP, "ALROSA", ALROSA, "approximative"),
    ("RU-komsomol", "Komsomolskaïa", 66.0127, 111.7029, RU, REP, "ALROSA", PRESUMEE, "exacte"),
    ("RU-internat", "Internatsionalnaïa (souterraine)", 62.4570, 113.7093, RU, REP, "ALROSA", ALROSA, "exacte"),
    ("RU-nyurba", "Nyourbinskaïa (Nyurbinskaya)", 65.0266, 117.0801, RU, REP, "ALROSA", ALROSA, "exacte"),
    ("RU-botuoba", "Botouobinskaïa (Botuobinskaya)", 65.0021, 117.0549, RU, REP, "ALROSA", ALROSA, "exacte"),
    ("RU-arkhang", "Arkhanguelskaïa (gisement Lomonossov)", 65.2926, 41.0217, RU, ARK, "Severalmaz (ALROSA)", "travaux miniers suspendus à partir de juillet 2026 pour environ trois mois ; reprise non confirmée", "exacte"),
    ("RU-grib", "Grib", 65.5078, 41.4226, RU, ARK, "AGD Diamonds", "en activité (2026)", "exacte"),
]


def main():
    chemin = DOS / "diamant.json"
    retirees = {f"diamant-{i}" for i in ARRETEES}
    nouvelles = {f"diamant-{c}" for c, *_ in AJOUTS}
    liste = [s for s in json.loads(chemin.read_text(encoding="utf-8")) if s["k"] not in retirees | nouvelles]
    for cle, nom, lat, lon, pays, reg, ex, etat, prec in AJOUTS:
        liste.append({"k": f"diamant-{cle}", "r": "diamant", "n": nom, "ll": [lat, lon], "pays": pays, "reg": reg,
                      "type": "mine de diamant", "autres": [], "src": "d26-osm", "st": etat, "act": True,
                      "ex": ex, "prec": prec, "wiki": ""})
    chemin.write_text(json.dumps(liste, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    index = json.loads((DOS / "index.json").read_text(encoding="utf-8"))
    index["diamant"] = len(liste)
    (DOS / "index.json").write_text(json.dumps(index, separators=(",", ":")), encoding="utf-8")
    print(len(liste), "mines de diamant")


if __name__ == "__main__":
    main()
