"""Uranium, argent, chrome, diamant : tableaux recopiés à la main des sources faisant autorité (consultées le 2026-12-31).

Recopie manuelle : les fichiers d'origine (PDF) n'étaient pas téléchargeables par script. Les totaux ont été recalculés
et concordent avec le total publié. Mêmes conventions que sources.py : {iso3: {année: valeur}}.
Lancé seul (`python3 scripts/indicateurs/minerais_2026.py`), ce module ajoute les cinq indicateurs aux fichiers du site
sans relancer tout l'import ; importer.py lit les mêmes tableaux.
"""
import json
import pathlib

USGS_ARGENT = "https://pubs.usgs.gov/periodicals/mcs2026/mcs2026-silver.pdf"
USGS_CHROME = "https://pubs.usgs.gov/periodicals/mcs2026/mcs2026-chromium.pdf"
KP_URL = "https://kimberleyprocessstatistics.org/static/pdfs/public_statistics/2024/2024GlobalSummary.pdf"
ROUGE_URL = "https://nucleus.iaea.org/sites/connect/UPCpublic/Documents/Uranium%202026_%20Resources,%20Production%20and%20Demand.pdf"

# Production minière d'argent, tonnes de métal (2024, 2025 estimé) ; total monde publié (arrondi).
ARGENT = {"USA": (1050, 1100), "ARG": (774, 800), "AUS": (1050, 1000), "BOL": (1490, 1500), "CAN": (366, 400), "CHL": (1200, 1400),
          "CHN": (3430, 3400), "IND": (700, 800), "KAZ": (850, 630), "MEX": (5780, 6300), "PER": (3510, 3600), "POL": (1320, 1300),
          "RUS": (1280, 1200), "SWE": (432, 400)}
ARGENT_MONDE = (25300, 26000)
# Production minière de chromite, milliers de tonnes (poids brut).
CHROME = {"BRA": (1400, 2000), "FIN": (1940, 1900), "IND": (3370, 3000), "KAZ": (6100, 7000), "ZAF": (22900, 23000),
          "TUR": (9300, 9000), "ZWE": (1600, 2000)}
CHROME_MONDE = (49600, 51000)
# Diamants bruts naturels 2024, carats (Processus de Kimberley).
DIAMANT = {"AGO": 14027002.73, "BWA": 18125016.00, "BRA": 49807.82, "CMR": 11219.81, "CAN": 13321628.00, "CAF": 111377.18,
           "COD": 9788201.86, "COG": 1696.18, "CIV": 867.51, "GHA": 332790.00, "GIN": 113379.14, "GUY": 51922.49, "LSO": 695888.15,
           "LBR": 47811.54, "MLI": 912.76, "NAM": 2319489.01, "RUS": 37322793.87, "SLE": 573982.91, "ZAF": 5340218.59,
           "TZA": 373678.91, "ZWE": 5293329.41}
DIAMANT_MONDE = 107903013.87
# Uranium : part de la production mondiale 2023 et 2024 réunies (%), pays cités par le « Livre rouge » 2026.
URANIUM_PART = {"KAZ": 38, "CAN": 22, "NAM": 12, "AUS": 8, "UZB": 8, "RUS": 5, "CHN": 3}
# Uranium : ressources identifiées récupérables à moins de 130 $/kgU au 1er janvier 2025, tonnes (tableau 1.2a).
URANIUM_RESSOURCES = {"ARG": 33700, "AUS": 1701600, "BWA": 27100, "BRA": 167800, "CAN": 551700, "CHN": 325400, "CZE": 700,
                      "EGY": 400, "FIN": 1200, "GAB": 4800, "IDN": 8600, "IRN": 7400, "ITA": 6100, "JPN": 6600, "KAZ": 827500,
                      "MWI": 6500, "MLI": 8900, "MRT": 28100, "MEX": 4500, "MNG": 144600, "NAM": 392800, "NER": 351100,
                      "PRY": 4300, "PER": 33400, "PRT": 5300, "ROU": 8000, "RUS": 471700, "SVK": 15500, "SVN": 9200,
                      "ZAF": 320900, "ESP": 28500, "SWE": 9600, "TZA": 57700, "TUR": 27100, "UKR": 161300, "USA": 16700,
                      "UZB": 64100, "ZMB": 24300}


def _part(table, monde):
    return lambda: {i: {2024: 100 * a / monde[0], 2025: 100 * b / monde[1]} for i, (a, b) in table.items()}


argent = _part(ARGENT, ARGENT_MONDE)
chrome = _part(CHROME, CHROME_MONDE)


def diamant():
    return {i: {2024: 100 * v / DIAMANT_MONDE} for i, v in DIAMANT.items()}


def uranium_part():
    return {i: {2024: float(v)} for i, v in URANIUM_PART.items()}


def uranium_ressources():
    return {i: {2025: float(v)} for i, v in URANIUM_RESSOURCES.items()}


# identifiant -> (libellé, unité, décimales, source affichée, adresse, lecteur, indicateur après lequel l'insérer)
FICHES = [
    ("ressources_uranium", "Uranium : ressources identifiées (< 130 $/kg)", "tonnes d'uranium", 0, "AEN (OCDE) et AIEA, « Uranium 2026 » (Livre rouge)", ROUGE_URL, uranium_ressources),
    ("part_uranium", "Uranium : part de la production mondiale (2023-2024)", "%", 0, "AEN (OCDE) et AIEA, « Uranium 2026 » (Livre rouge)", ROUGE_URL, uranium_part),
    ("part_argent", "Argent : part de la production mondiale", "%", 1, "US Geological Survey, Mineral Commodity Summaries 2026", USGS_ARGENT, argent),
    ("part_chrome", "Chrome : part de la production mondiale", "%", 1, "US Geological Survey, Mineral Commodity Summaries 2026", USGS_CHROME, chrome),
    ("part_diamant", "Diamants bruts : part de la production mondiale (carats)", "%", 1, "Processus de Kimberley, statistiques 2024", KP_URL, diamant),
]


def main():
    brut = pathlib.Path(__file__).resolve().parents[2] / "public/data/raw"
    lire = lambda n: json.loads((brut / n).read_text(encoding="utf-8"))
    ecrire = lambda n, o: (brut / n).write_text(json.dumps(o, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    cats, data = lire("OWID_CATEGORIES.json"), lire("OWID_DATA.json")
    liste = next(c for c in cats if c["id"] == "ressources")["indicators"]
    pos = next(i for i, x in enumerate(liste) if x["id"] == "part_graphite") + 1
    for ident, label, unite, dec, source, url, fn in FICHES:
        meta = {"id": ident, "label": label, "unit": unite, "decimals": dec, "source": source, "url": url,
                "controle": "non contrôlé par une seconde source"}
        deja = next((i for i, x in enumerate(liste) if x["id"] == ident), None)
        if deja is None:
            liste.insert(pos, meta)
            pos += 1
        else:
            liste[deja] = meta
        serie = fn()
        deux = {}
        for iso, d in sorted(serie.items()):
            an = max(d)
            v = round(d[an], dec + 1)
            data.setdefault(iso, {})[ident] = {"v": int(v) if v == int(v) else v, "y": an, "n": 1}
            if len(d) > 1:
                deux[iso] = [[a, round(x, dec + 1)] for a, x in sorted(d.items())]
        ecrire(f"series/{ident}.json", deux)
    ecrire("OWID_CATEGORIES.json", cats)
    ecrire("OWID_DATA.json", dict(sorted(data.items())))


if __name__ == "__main__":
    main()
