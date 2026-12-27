"""Conflits, ventes d'armes, morts en migration, asile. Même forme que sources.py : {iso3: {année: valeur}}."""
import csv
import html
import io
import json
import os
import subprocess
import sys
import zipfile
from functools import lru_cache

import sources as s
import refugies as r

UCDP_URL = "https://ucdp.uu.se/downloads/organizedviolencecy/organizedviolencecy-261-csv.zip"
IOM_URL = ("https://data.humdata.org/dataset/fc59785a-31d2-4018-aac7-6b9f619ae8ec/resource/99078436-9c4a-473b-a073-428304a9cf8a/"
           "download/iom-missing-migrants-project-data.csv")
SIPRI_API = "https://atbackend.sipri.org/api/p/trades/import-export-csv-str"

# Noms propres à une source (le reste passe par sources.noms()).
ALIAS = {
    "russia (soviet union)": "RUS", "yemen (north yemen)": "YEM", "zimbabwe (rhodesia)": "ZWE", "myanmar (burma)": "MMR",
    "cambodia (cambodia)": "KHM", "serbia (yugoslavia)": "SRB", "dr congo (zaire)": "COD", "kingdom of eswatini (swaziland)": "SWZ",
    "madagascar (malagasy)": "MDG", "ivory coast": "CIV", "bosnia-herzegovina": "BIH", "turkiye": "TUR", "viet nam": "VNM",
    "antigua & barbuda": "ATG", "east timor": "TLS", "federated states of micronesia": "FSM", "north korea": "PRK",
    "vatican city state": "VAT", "saint vincent": "VCT", "palestine": "PSE",
    "china, hong kong special administrative region": "HKG", "china, macao special administrative region": "MAC",
    "côte d'ivoire": "CIV", "democratic people's republic of korea": "PRK", "lao people's democratic republic": "LAO",
    "united kingdom of great britain and northern ireland": "GBR",
}


def _iso(nom):
    cle = nom.strip().lower()
    return ALIAS.get(cle) or s.noms().get(cle) or s.noms().get(cle.split(" (")[0])


def _signaler(source, inconnus):
    if inconnus:
        print(f"  {source}, noms non reconnus :", sorted(set(inconnus)), file=sys.stderr)


# --- Université d'Uppsala (UCDP) : morts dans les violences organisées, par pays où elles ont lieu -------------
@lru_cache(None)
def ucdp_morts():
    out, inconnus = {}, []
    with zipfile.ZipFile(s.fetch("ucdp_cy.zip", UCDP_URL)) as z:
        for ligne in csv.DictReader(io.TextIOWrapper(z.open(z.namelist()[0]), "utf-8-sig")):
            iso = _iso(ligne["country"])
            if not iso:
                inconnus.append(ligne["country"])
            s.add(out, iso, ligne["year"], ligne["cumulative_total_deaths_in_orgvio_best"])
    _signaler("UCDP", inconnus)
    return out


def ucdp_pour_100k():
    pop = s.wpp("TPopulation1July", 1000)
    return {i: {y: 100000 * v / pop[i][y] for y, v in d.items() if pop.get(i, {}).get(y)} for i, d in ucdp_morts().items()}


# --- SIPRI : transferts d'armes majeures (indice de volume « TIV », en millions), cumul sur 5 ans --------------
@lru_cache(None)
def sipri_armes(sens):
    """sens : « import » ou « export ». Une valeur par année = total des 5 années qui finissent cette année-là."""
    chemin = os.path.join(s.CACHE, f"sipri_armes_{sens}.csv")
    if not os.path.exists(chemin):
        filtres = [("Year range 1", "contains", str(s.DEBUT), "2025"), ("DeliveryType", "", "delivered", ""), ("Status", "", "0", "")]
        if sens == "export":
            filtres.append(("orderbyseller", "", "", ""))
        corps = {"logic": "AND", "filters": [{"field": f, "oldField": "", "condition": c, "value1": a, "value2": b, "listData": []}
                                            for f, c, a, b in filtres]}
        rep = subprocess.run(["curl", "-sS", "--fail", "--max-time", "300", "-H", "Content-Type: application/json",
                              "-d", json.dumps(corps), SIPRI_API], check=True, capture_output=True, text=True).stdout
        with open(chemin, "w", encoding="utf-8") as f:
            f.write(json.loads(rep)["result"])
    lignes = list(csv.reader(open(chemin, encoding="utf-8")))
    i = next(k for k, l in enumerate(lignes) if l and l[0] in ("Recipient", "Exports by"))
    if (lignes[i][0] == "Exports by") != (sens == "export"):
        raise RuntimeError("SIPRI : le tableau reçu n'est pas dans le bon sens")
    annees = [(k, int(c)) for k, c in enumerate(lignes[i]) if c.isdigit()]
    out, inconnus = {}, []
    for l in lignes[i + 1:]:
        if not l or l[0].startswith("Total"):
            continue
        iso = _iso(l[0])
        if not iso:
            inconnus.append(l[0])
            continue
        v = {y: float(l[k]) for k, y in annees if k < len(l) and l[k].strip()}
        for _, fin in annees:
            tranche = [v[y] for y in range(fin - 4, fin + 1) if y in v]
            if tranche and fin >= s.DEBUT + 4:
                s.add(out, iso, fin, sum(tranche))
    _signaler(f"SIPRI armes ({sens})", inconnus)
    return out


# --- OIM, « Missing Migrants » : morts et disparus, par pays où l'incident a eu lieu ---------------------------
def oim_morts():
    out, inconnus = {}, []
    with open(s.fetch("oim.csv", IOM_URL), encoding="utf-8-sig") as f:
        for l in csv.DictReader(f):
            nom, an = html.unescape(l["country_of_incident"]).strip(), l["reported_date"][:4]
            if not nom or not an.isdigit() or int(an) > 2025:
                continue
            iso = _iso(nom)
            if not iso:
                inconnus.append(nom)
                continue
            d = out.setdefault(iso, {})
            d[int(an)] = d.get(int(an), 0.0) + float((l["total_dead_and_missing"] or "0").replace(",", ""))
    _signaler("OIM", inconnus)
    return out


# --- HCR : décisions d'asile et flux pays à pays ---------------------------------------------------------------
def taux_protection():
    """Part des décisions de première instance qui accordent une protection (statut de réfugié ou autre)."""
    cumul = {}
    for l in r._api("asylum-decisions", "coa", "unhcr_decisions.json"):
        if l["dec_level"] != "FI" or l["coa_iso"] not in s.pays():
            continue
        oui, non = [sum(float(l[c]) for c in champs) for champs in (("dec_recognized", "dec_other"), ("dec_rejected",))]
        t = cumul.setdefault((l["coa_iso"], l["year"]), [0.0, 0.0])
        t[0] += oui
        t[1] += non
    out = {}
    for (iso, an), (oui, non) in cumul.items():
        if oui + non >= 100:  # sous 100 décisions, un pourcentage ne veut rien dire
            s.add(out, iso, an, 100 * oui / (oui + non))
    return out


def flux(annee):
    """{pays d'accueil: {pays d'origine: réfugiés et personnes à protéger}} pour une année."""
    d = s.fetch_json(f"unhcr_flux_{annee}.json", f"{r.HCR}/population/?limit=100000&yearFrom={annee}&yearTo={annee}&coo_all=true&coa_all=true")
    if d["maxPages"] != 1:
        raise RuntimeError("HCR flux : réponse coupée en plusieurs pages")
    out = {}
    for l in d["items"]:
        n = sum(int(l[c]) for c in ("refugees", "oip") if str(l.get(c, "-")) not in ("-", ""))
        if n and l["coa_iso"] in s.pays() and l["coo_iso"] in s.pays():
            d2 = out.setdefault(l["coa_iso"], {})
            d2[l["coo_iso"]] = d2.get(l["coo_iso"], 0) + n
    return out
