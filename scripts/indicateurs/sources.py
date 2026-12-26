"""Lecteurs des sources officielles (téléchargement + lecture).

Chaque fonction renvoie {iso3: {année: valeur}}. Aucune valeur n'est calculée « à la louche » :
quand un calcul est nécessaire (ex. part du PIB), les deux termes viennent du même fichier.
Les fichiers bruts sont gardés dans un dossier de cache HORS du dépôt.
"""
import csv
import gzip
import io
import json
import os
import subprocess
import sys
import zipfile
from functools import lru_cache

import openpyxl

csv.field_size_limit(10**9)
DEBUT = 1950  # les séries remontent jusque-là quand la source le permet
CACHE = os.environ.get("INDIC_CACHE", os.path.expanduser("~/.cache/carte-indicateurs"))


def fetch(name, url):
    os.makedirs(CACHE, exist_ok=True)
    path = os.path.join(CACHE, name)
    if not os.path.exists(path) or os.path.getsize(path) == 0:
        print("  téléchargement", url, file=sys.stderr)
        subprocess.run(["curl", "-sS", "-L", "--fail", "--retry", "3", "--max-time", "600", "-o", path + ".tmp", url], check=True)
        os.replace(path + ".tmp", path)
    return path


def fetch_json(name, url):
    with open(fetch(name, url), encoding="utf-8-sig") as f:
        return json.load(f)


def add(out, iso, year, value):
    if iso and value not in (None, ""):
        out.setdefault(iso, {})[int(year)] = float(value)


def scale(serie, factor):
    return {i: {y: v * factor for y, v in d.items()} for i, d in serie.items()}


# --- ONU, World Population Prospects 2024 ------------------------------------
WPP_URL = ("https://population.un.org/wpp/assets/Excel%20Files/1_Indicator%20(Standard)/CSV_FILES/"
           "WPP2024_Demographic_Indicators_Medium.csv.gz")


@lru_cache(None)
def wpp_rows():
    with gzip.open(fetch("wpp.csv.gz", WPP_URL), "rt", encoding="utf-8-sig") as f:
        return [r for r in csv.DictReader(f) if r["ISO3_code"] and r["LocTypeName"] == "Country/Area" and DEBUT <= int(r["Time"]) <= 2025]


def wpp(column, factor=1.0):
    out = {}
    for r in wpp_rows():
        if r[column]:
            add(out, r["ISO3_code"], r["Time"], float(r[column]) * factor)
    return out


@lru_cache(None)
def m49():
    return {int(r["LocID"]): r["ISO3_code"] for r in wpp_rows()}


@lru_cache(None)
def pays():
    return frozenset(m49().values()) | {"XKX", "TWN"}


# --- Banque mondiale ---------------------------------------------------------
@lru_cache(None)
def wb(code):
    url = f"https://api.worldbank.org/v2/country/all/indicator/{code}?format=json&per_page=30000&date={DEBUT}:2025"
    data = fetch_json(f"wb_{DEBUT}_{code}.json", url)
    if data[0]["pages"] != 1:
        raise RuntimeError(f"Banque mondiale {code} : réponse coupée en plusieurs pages")
    out = {}
    for r in data[1]:
        if r["countryiso3code"] in pays():
            add(out, r["countryiso3code"], r["date"], r["value"])
    return out


# --- FMI (DataMapper / WEO) --------------------------------------------------
def imf(code):
    d = fetch_json(f"imf_{code}.json", f"https://www.imf.org/external/datamapper/api/v1/{code}")["values"][code]
    alias = {"UVK": "XKX", "WBG": "PSE"}
    out = {}
    for iso, serie in d.items():
        iso = alias.get(iso, iso)
        if iso in pays():
            for y, v in serie.items():
                if DEBUT <= int(y) <= 2025:  # les prévisions ne sont pas reprises
                    add(out, iso, y, v)
    return out


# --- Our World in Data -------------------------------------------------------
def owid_grapher(slug, column=None):
    path = fetch(f"owid_{slug}.csv", f"https://ourworldindata.org/grapher/{slug}.csv")
    out = {}
    with open(path, encoding="utf-8-sig") as f:
        for r in csv.DictReader(f):
            col = column or list(r)[3]
            if r["Code"] in pays() and int(r["Year"]) >= DEBUT:
                add(out, r["Code"], r["Year"], r[col])
    return out


def owid_file(which, column, factor=1.0):
    url = {"co2": "https://raw.githubusercontent.com/owid/co2-data/master/owid-co2-data.csv",
           "energy": "https://raw.githubusercontent.com/owid/energy-data/master/owid-energy-data.csv"}[which]
    out = {}
    with open(fetch(f"owid-{which}.csv", url), encoding="utf-8-sig") as f:
        for r in csv.DictReader(f):
            if r["iso_code"] in pays() and int(r["year"]) >= DEBUT and r[column]:
                add(out, r["iso_code"], r["year"], float(r[column]) * factor)
    return out


# --- US Energy Information Administration ------------------------------------
@lru_cache(None)
def eia_all():
    path = fetch("eia.zip", "https://api.eia.gov/bulk/INTL.zip")
    wanted = {("44", "2", "QBTU"), ("4411", "2", "QBTU"), ("4413", "2", "QBTU"), ("4415", "2", "QBTU"),
              ("27", "12", "BKWH"), ("29", "12", "BKWH")}
    out = {}
    with zipfile.ZipFile(path) as z:
        for line in z.open("INTL.txt"):
            d = json.loads(line)
            sid = d.get("series_id", "")
            if not sid.endswith(".A"):
                continue
            left, iso, unit = sid[5:-2].rsplit("-", 2)
            prod, act = left.split("-")
            if (prod, act, unit) in wanted and iso in pays():
                for y, v in d.get("data", []):
                    if int(y) >= DEBUT and isinstance(v, (int, float)):
                        add(out.setdefault(prod, {}), iso, y, v)
    return out


def eia(prod, factor=1.0):
    return scale(eia_all()[prod], factor)


# --- SIPRI -------------------------------------------------------------------
SIPRI_URL = "https://www.sipri.org/sites/default/files/SIPRI-Milex-data-1949-2025_v1.2.xlsx"
NOMS = {  # noms SIPRI / Transparency / OTAN qui diffèrent de ceux de l'ONU
    "united states of america": "USA", "united states": "USA", "russia": "RUS", "iran": "IRN", "syria": "SYR",
    "venezuela": "VEN", "bolivia": "BOL", "tanzania": "TZA", "vietnam": "VNM", "viet nam": "VNM",
    "korea, south": "KOR", "south korea": "KOR", "korea, north": "PRK", "laos": "LAO", "moldova": "MDA",
    "brunei": "BRN", "brunei darussalam": "BRN", "cape verde": "CPV", "congo, dr": "COD", "congo, dem. rep.": "COD",
    "dr congo": "COD", "congo, republic": "COG", "congo": "COG", "congo, rep.": "COG", "cote d'ivoire": "CIV",
    "côte d'ivoire": "CIV", "czechia": "CZE", "czech republic": "CZE", "turkey": "TUR", "türkiye": "TUR",
    "turkiye": "TUR", "taiwan": "TWN", "kosovo": "XKX", "eswatini": "SWZ", "gambia, the": "GMB", "the gambia": "GMB",
    "united kingdom": "GBR", "netherlands": "NLD", "bosnia and herzegovina": "BIH", "north macedonia": "MKD",
    "naoero": "NRU", "timor leste": "TLS", "kyrgyz republic": "KGZ", "hong kong, china (sar)": "HKG", "korea (republic of)": "KOR",
    "iran (islamic republic of)": "IRN", "bolivia (plurinational state of)": "BOL", "venezuela (bolivarian republic of)": "VEN",
    "lao people's democratic republic": "LAO", "moldova (republic of)": "MDA", "tanzania (united republic of)": "TZA",
    "congo (democratic republic of the)": "COD", "micronesia (federated states of)": "FSM", "palestine, state of": "PSE",
    "eswatini (kingdom of)": "SWZ", "syrian arab republic": "SYR", "timor-leste": "TLS", "trinidad & tobago": "TTO", "guinea-bissau": "GNB",
}


@lru_cache(None)
def noms():
    d = {r["Location"].lower(): r["ISO3_code"] for r in wpp_rows()}
    d.update(NOMS)
    return d


def sipri(sheet, factor=1.0):
    wbk = openpyxl.load_workbook(fetch("sipri.xlsx", SIPRI_URL), read_only=True, data_only=True)
    head, out, inconnus = None, {}, []
    for row in wbk[sheet].iter_rows(values_only=True):
        if head is None:
            if row and row[0] == "Country":
                head = row
            continue
        nom = str(row[0] or "").strip()
        cells = [(y, v) for y, v in zip(head, row) if isinstance(y, int) and y >= DEBUT and isinstance(v, (int, float))]
        if not cells:
            continue
        iso = noms().get(nom.lower())
        if not iso:
            inconnus.append(nom)
        for y, v in cells:
            add(out, iso, y, v * factor)
    if inconnus:
        print("  SIPRI, noms non reconnus :", inconnus, file=sys.stderr)
    return out


# --- ONU, comptes nationaux (UNSD AMA) ---------------------------------------
@lru_cache(None)
def unsd():
    path = fetch("unsd_usd.xlsx", "https://unstats.un.org/unsd/amaapi/api/File/2")
    ws = openpyxl.load_workbook(path, read_only=True, data_only=True).worksheets[0]
    head, out = None, {}
    for row in ws.iter_rows(values_only=True):
        if head is None:
            if row and row[0] == "CountryID":
                head = row
            continue
        iso = m49().get(int(row[0])) if row[0] else None
        if iso:
            for y, v in zip(head, row):
                if str(y).isdigit() and int(y) >= DEBUT and isinstance(v, (int, float)):
                    add(out.setdefault(str(row[2]).strip(), {}), iso, y, v)
    return out


def unsd_pct(plus, moins=()):
    """(somme des postes `plus` - postes `moins`) en % du PIB."""
    t = unsd()
    pib = next(v for k, v in t.items() if k.startswith("Gross Domestic Product"))

    def poste(debut):
        return next(v for k, v in t.items() if k.startswith(debut))

    out = {}
    for iso, serie in pib.items():
        for y, g in serie.items():
            try:
                v = sum(poste(p)[iso][y] for p in plus) - sum(poste(m)[iso][y] for m in moins)
            except KeyError:
                continue
            add(out, iso, y, 100 * v / g)
    return out


# --- UNESCO, OMS, OCDE, ONU maintien de la paix, Transparency, PNUD ----------
def uis(code):
    d = fetch_json(f"uis_{DEBUT}_{code}.json", f"https://api.uis.unesco.org/api/public/data/indicators?indicator={code}&start={DEBUT}&end=2025")
    out = {}
    for r in d["records"]:
        if r["geoUnit"] in pays():
            add(out, r["geoUnit"], r["year"], r["value"])
    return out


def gho(code, dim=None, factor=1.0):
    d = fetch_json(f"gho_{code}.json", f"https://ghoapi.azureedge.net/api/{code}")
    out = {}
    for r in d["value"]:
        if r.get("SpatialDimType") == "COUNTRY" and r["SpatialDim"] in pays() and (dim is None or r.get("Dim1") == dim):
            total = all(str(r.get(k) or "").endswith("_TOTL") for k in ("Dim3",) if r.get(k))
            if total and r.get("NumericValue") is not None and r["TimeDim"] >= DEBUT:
                add(out, r["SpatialDim"], r["TimeDim"], r["NumericValue"] * factor)
    return out


def oecd_apd():
    path = fetch("oecd_dac1_long.csv", "https://sdmx.oecd.org/public/rest/data/OECD.DCD.FSD,DSD_DAC1@DF_DAC1,/all"
                 "?startPeriod=1950&endPeriod=2025&format=csvfile")
    out = {}
    with open(path, encoding="utf-8-sig") as f:
        for r in csv.DictReader(f):
            if r["MEASURE"] == "11002" and r["UNIT_MEASURE"] == "PT_B5G" and r["DONOR"] in pays():
                add(out, r["DONOR"], r["TIME_PERIOD"], r["OBS_VALUE"])
    return out


def casques_bleus():
    """({pays: {année: effectif}}, dernier relevé). Années passées : relevé de décembre ; année en cours : le dernier."""
    path = fetch("onu_uc.csv", "https://data.humdata.org/dataset/76d1790e-1303-4284-a245-e9093419e357/resource/"
                 "ee990c5a-f9c0-418c-bc1c-de4d90b60544/download/dpo-uchistorical.csv")
    with open(path, encoding="utf-8-sig") as f:
        rows = list(csv.DictReader(f))
    dernier = max(r["last_reporting_date"] for r in rows)
    releves = {d[:4]: d for d in sorted({r["last_reporting_date"] for r in rows}) if d[5:7] == "12" or d == dernier}
    gardes, out = set(releves.values()), {}
    for r in rows:
        if r["last_reporting_date"] in gardes and r["isocode3"] in pays():
            y = int(r["last_reporting_date"][:4])
            n = float(r["male_personnel"] or 0) + float(r["female_personnel"] or 0)
            d = out.setdefault(r["isocode3"], {})
            d[y] = d.get(y, 0.0) + n
    # Seuls les pays présents au dernier relevé ont une valeur « actuelle ».
    fin = int(dernier[:4])
    return {i: d for i, d in out.items() if fin in d}, dernier


def cpi():
    """Classeur Transparency (format « strict », converti en mémoire pour être lisible)."""
    src = fetch("cpi.xlsx", "https://images.transparencycdn.org/images/CPI2025_Results.xlsx")
    buf = io.BytesIO()
    with zipfile.ZipFile(src) as a, zipfile.ZipFile(buf, "w") as b:
        for n in a.namelist():
            data = a.read(n)
            if n.endswith((".xml", ".rels")):
                data = (data.replace(b"http://purl.oclc.org/ooxml/spreadsheetml/main", b"http://schemas.openxmlformats.org/spreadsheetml/2006/main")
                        .replace(b"http://purl.oclc.org/ooxml/officeDocument/relationships", b"http://schemas.openxmlformats.org/officeDocument/2006/relationships"))
            b.writestr(n, data)
    for ws in openpyxl.load_workbook(buf, data_only=True).worksheets:
        out, head = {}, None
        for row in ws.iter_rows(values_only=True):
            if head is None:
                if row and "ISO3" in row and any(str(c).startswith("CPI") and "score" in str(c).lower() for c in row):
                    head = list(row)
                    iso_i = head.index("ISO3")
                    score_i = next(i for i, c in enumerate(head) if str(c).startswith("CPI") and "score" in str(c).lower())
                continue
            iso = {"KSV": "XKX"}.get(row[iso_i], row[iso_i])
            if iso in pays():
                add(out, iso, 2025, row[score_i])
        if len(out) > 150:
            break
    else:
        raise RuntimeError("classement Transparency illisible")
    # Années passées : feuille des séries depuis 2012 (première année comparable selon Transparency).
    annees = None
    for row in openpyxl.load_workbook(buf, data_only=True)["CPI Timeseries 2012 - 2025"].iter_rows(values_only=True):
        if annees is None:
            if row and "ISO3" in row:
                iso_i = row.index("ISO3")
                annees = [(i, int(str(c).split()[-1])) for i, c in enumerate(row) if str(c).startswith("CPI score")]
            continue
        iso = {"KSV": "XKX"}.get(row[iso_i], row[iso_i])
        for i, y in annees:
            if iso in pays() and y < 2025 and isinstance(row[i], (int, float)):
                add(out, iso, y, row[i])
    return out


HDR_URL = "https://hdr.undp.org/sites/default/files/2026_HDR/HDR26_Statistical_Annex_HDI_Trends_Table.xlsx"


def pnud_idh():
    """Rapport sur le développement humain 2026, tableau 2 (colonnes d'années, notes intercalées)."""
    ws = openpyxl.load_workbook(fetch("hdr26.xlsx", HDR_URL), read_only=True, data_only=True).worksheets[0]
    head, out, inconnus = None, {}, []
    for row in ws.iter_rows(values_only=True):
        if head is None:
            if row and row[0] == "HDI rank":
                head = [(i, int(c)) for i, c in enumerate(row) if str(c).isdigit()]
            continue
        nom = str(row[1] or "").strip()
        vals = [(y, row[i]) for i, y in head if isinstance(row[i], (int, float))]
        if not vals or not nom:
            continue
        iso = noms().get(nom.lower().replace("’", "'"))
        if not iso and isinstance(row[0], int):
            inconnus.append(nom)
        for y, v in vals:
            add(out, iso, y, v)
    if inconnus:
        print("  PNUD, noms non reconnus :", inconnus, file=sys.stderr)
    return out
