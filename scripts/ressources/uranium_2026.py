"""Ajoute à uranium.json les mines absentes de la liste USGS placée (Kazakhstan, Cigar Lake, Honeymoon).

À relancer après usgs_diamant_uranium.py, qui réécrit uranium.json. Sans téléchargement : positions recopiées à la main
le 2026-12-31 (voir docs/sources/carte.md). Idempotent.
"""
import json
import pathlib

DOS = pathlib.Path(__file__).resolve().parents[2] / "public/data/raw/ressources"

# (clé, nom, latitude, longitude, région, exploitant) — positions WISE Uranium ; identité et exploitant : rapport SRK 2024.
KAZ = [
    ("inkai", "Inkai", 45.3907, 67.6545, "Turkistan", "JV Inkai (Kazatomprom 60 %, Cameco 40 %)"),
    ("inkai-sud", "Inkai-Sud", 45.1462, 67.5048, "Turkistan", "JV SMCC"),
    ("akdala", "Akdala", 45.5128, 68.6889, "Turkistan", "JV SMCC"),
    ("boudenovskoie", "Boudenovskoïé (Karatau et Akbastau)", 44.6794, 67.7067, "Turkistan", "Karatau LLP, JV Akbastau, Budenovskoye LLP"),
    ("kharasan-nord", "Kharasan-Nord", 43.8877, 66.6630, "Kyzylorda", "JV Khorasan-U, Baiken-U"),
    ("karamouroun-nord", "Karamouroun-Nord", 44.1058, 66.7814, "Kyzylorda", "RU-6 (Kazatomprom)"),
    ("karamouroun-sud", "Karamouroun-Sud", 44.0049, 66.7474, "Kyzylorda", "RU-6 (Kazatomprom)"),
    ("irkol", "Irkol", 44.1127, 66.5751, "Kyzylorda", "Semizbai-U"),
    ("kanjougan", "Kanjougan", 44.0123, 68.8118, "Turkistan", "Kazatomprom-SaUran"),
    ("mynkoudouk-est", "Mynkoudouk-Est", 45.6232, 68.2732, "Turkistan", "Kazatomprom-SaUran"),
    ("ouvanas", "Ouvanas", 45.2696, 68.9464, "Turkistan", "Kazatomprom-SaUran"),
    ("zaretchnoie", "Zaretchnoïé", 42.2870, 68.0102, "Sud du Kazakhstan", "JV Zarechnoye"),
]


def site(cle, nom, lat, lon, pays, reg, ex, src, prec):
    return {"k": f"uranium-{cle}", "r": "uranium", "n": nom, "ll": [lat, lon], "pays": pays, "reg": reg,
            "type": "mine d'uranium", "autres": [], "src": src, "ex": ex, "prec": prec, "wiki": ""}


def main():
    ajouts = [site(c, n, la, lo, "Kazakhstan", reg, ex, "wise-kap-cameco" if c == "inkai" else "wise-kap", "indicative, à une vingtaine de kilomètres près")
              for c, n, la, lo, reg, ex in KAZ]
    # Cigar Lake : UTM NAD83 zone 13, 527220 E 6436470 N, converti en degrés.
    ajouts.append(site("cigar-lake", "Cigar Lake", 58.069, -104.538, "Canada", "Saskatchewan", "Cameco, Orano, TEPCO Resources", "smdi", "exacte"))
    ajouts.append(site("honeymoon", "Honeymoon", -31.7438, 140.6627, "Australie", "Australie-Méridionale", "Boss Energy", "wise-sa", "approximative"))
    chemin = DOS / "uranium.json"
    cles = {a["k"] for a in ajouts}
    liste = [s for s in json.loads(chemin.read_text(encoding="utf-8")) if s["k"] not in cles] + ajouts
    chemin.write_text(json.dumps(liste, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    index = json.loads((DOS / "index.json").read_text(encoding="utf-8"))
    index["uranium"] = len(liste)
    (DOS / "index.json").write_text(json.dumps(index, separators=(",", ":")), encoding="utf-8")
    print(len(liste), "mines d'uranium")


if __name__ == "__main__":
    main()
