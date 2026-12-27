"""Ressources naturelles (EIA, USGS), dépendances (FAO), liberté de la presse (RSF) et aide au développement (OCDE).

Mêmes conventions que sources.py : chaque fonction renvoie {iso3: {année: valeur}}.
"""
import csv
import io
import json
import sys
import zipfile
from functools import lru_cache

import sources as s
from crises import _iso

# --- US Energy Information Administration (fichier INTL, déjà utilisé pour la consommation) -----------------
TWH_PAR_QBTU = 293.07107


@lru_cache(None)
def _eia():
    voulus = {("55", "1", "TBPD"), ("26", "1", "BCM"), ("26", "1", "QBTU"), ("7", "1", "MT"), ("7", "1", "QBTU")}
    out = {v: {} for v in voulus}
    with zipfile.ZipFile(s.fetch("eia.zip", "https://api.eia.gov/bulk/INTL.zip")) as z:
        for ligne in z.open("INTL.txt"):
            d = json.loads(ligne)
            sid = d.get("series_id", "")
            if not (sid.startswith("INTL.") and sid.endswith(".A")):
                continue
            prod, act, iso, unite = sid[5:-2].split("-")[0], sid.split("-")[1], sid.split("-")[2], sid[:-2].split("-")[-1]
            if (prod, act, unite) not in voulus or iso not in s.pays():
                continue
            for an, v in d["data"]:
                if isinstance(v, (int, float)) and s.DEBUT <= int(an) <= 2025:
                    s.add(out[(prod, act, unite)], iso, an, v)
    return out


def petrole():  # milliers de barils par jour
    return _eia()[("55", "1", "TBPD")]


def gaz():  # milliards de m³
    return _eia()[("26", "1", "BCM")]


def charbon():  # millions de tonnes
    return s.scale(_eia()[("7", "1", "MT")], .001)


def petrole_twh():  # 1 baril d'équivalent pétrole = 1,6998 MWh
    return s.scale(petrole(), 365 * 1.6998 / 1000)


def gaz_twh():
    return s.scale(_eia()[("26", "1", "QBTU")], TWH_PAR_QBTU)


def charbon_twh():
    return s.scale(_eia()[("7", "1", "QBTU")], TWH_PAR_QBTU)


# --- US Geological Survey, Mineral Commodity Summaries 2026 ------------------------------------------------
USGS_PAGE = "https://www.sciencebase.gov/catalog/item/696a75d5d4be0228872d3bf8"
USGS_URL = ("https://www.sciencebase.gov/catalog/file/get/696a75d5d4be0228872d3bf8?f=__disk__eb%2F4d%2Fd1%2F"
            "eb4dd129d4f08cfba010a8b11cbbd2d88bbefdcb")
_NOMS_USGS = {"congo (kinshasa)": "COD", "congo (brazzaville)": "COG", "burma": "MMR", "korea, north": "PRK",
              "korea, republic of": "KOR", "turkey": "TUR", "new caledonia": "NCL", "greenland": "GRL"}


def part_mondiale(minerai):
    """Part de la production minière mondiale (%), pour les pays nommés par l'USGS."""
    def lire():
        with open(s.fetch("usgs_mcs2026.csv", USGS_URL), encoding="utf-8-sig", errors="replace") as f:
            lignes = [l for l in csv.DictReader(f) if l["Commodity"].lower() == minerai and l["Statistics"] == "Production"
                      and l["Statistics_detail"].startswith("Mine production")]
        valeurs = {}
        for l in lignes:
            brut = l["Value"].replace(",", "").strip()
            if brut.replace(".", "", 1).isdigit():  # « W » (secret) et cases vides : on n'écrit rien
                valeurs[(l["Country"].strip(), int(l["Year"]))] = float(brut)
        out, inconnus = {}, set()
        for (nom, an), v in valeurs.items():
            if nom in ("World total", "Other countries"):
                continue
            iso = _NOMS_USGS.get(nom.lower()) or _iso(nom)
            if not iso:
                inconnus.add(nom)
            elif valeurs.get(("World total", an)):
                s.add(out, iso, an, 100 * v / valeurs[("World total", an)])
        if inconnus or not out:
            print(f"  USGS {minerai} : {len(out)} pays, noms non reconnus {sorted(inconnus)}", file=sys.stderr)
        return out
    return lire


# --- FAO, indicateurs de sécurité alimentaire --------------------------------------------------------------
FAO_URL = "https://bulks-faostat.fao.org/production/Food_Security_Data_E_All_Data_(Normalized).zip"


def cereales_importees():
    """Part des céréales disponibles qui est importée (moyenne de 3 ans, rangée à l'année du milieu)."""
    out, codes = {}, s.m49()
    with zipfile.ZipFile(s.fetch("fao_securite.zip", FAO_URL)) as z:
        nom = next(n for n in z.namelist() if n.endswith("(Normalized).csv"))
        for l in csv.DictReader(io.TextIOWrapper(z.open(nom), encoding="utf-8-sig", errors="replace")):
            if not l["Item"].startswith("Cereal import dependency"):
                continue
            iso = codes.get(int(l["Area Code (M49)"].strip("' ") or 0))
            try:
                s.add(out, iso, l["Year"].split("-")[0] and int(l["Year"].split("-")[0]) + 1, float(l["Value"]))
            except ValueError:
                pass
    return out


# --- Reporters sans frontières -------------------------------------------------------------------------------
def presse():
    """Score RSF (0 à 100, 100 = le plus libre). La méthode a changé en 2022 : rien avant."""
    out = {}
    for an in range(2022, 2027):
        chemin = s.fetch(f"rsf{an}.csv", f"https://rsf.org/sites/default/files/import_classement/{an}.csv")
        with open(chemin, "rb") as f:
            brut = f.read()
        try:
            texte = brut.decode("utf-8-sig")
        except UnicodeDecodeError:
            texte = brut.decode("latin-1")
        for l in csv.DictReader(io.StringIO(texte), delimiter=";"):
            score = l.get(f"Score {an}") or l.get("Score N") or l.get("Score")
            if score and l["ISO"] in s.pays():
                s.add(out, l["ISO"], an, float(score.replace(",", ".")))
    return out


# --- OCDE : aide publique donnée, en dollars ---------------------------------------------------------------
def aide_donnee():
    s.oecd_apd()  # télécharge le fichier DAC1 s'il manque
    out = {}
    with open(s.fetch("oecd_dac1_long.csv", ""), encoding="utf-8-sig") as f:
        for r in csv.DictReader(f):
            if (r["MEASURE"] == "11010" and r["FLOW_TYPE"] == "1160" and r["UNIT_MEASURE"] == "USD" and r["PRICE_BASE"] == "V" and r["DONOR"] in s.pays()):
                s.add(out, r["DONOR"], r["TIME_PERIOD"], float(r["OBS_VALUE"]) * 10 ** int(r["UNIT_MULT"] or 0))
    return out
