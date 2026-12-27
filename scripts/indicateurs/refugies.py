"""Réfugiés et déplacés (HCR, UNRWA, IDMC). Même forme que sources.py : {iso3: {année: valeur}}."""
import datetime
from functools import lru_cache

import openpyxl

import sources as s

HCR = "https://api.unhcr.org/population/v1"
IDMC_URL = ("https://data.humdata.org/dataset/0b1c4dc1-6ae5-4e2d-8e32-2111d0e10697/resource/761feae0-f812-4f0f-8e38-54b5526baf85/"
            "download/idmc_internal_displacement_conflict-violence_disasters-39.xlsx")
AN_MAX = 2025  # dernière année complète


@lru_cache(None)
def _api(chemin, cle, nom):
    d = s.fetch_json(nom, f"{HCR}/{chemin}/?limit=100000&yearFrom={s.DEBUT}&yearTo={AN_MAX}&{cle}_all=true")
    if d["maxPages"] != 1:
        raise RuntimeError(f"HCR {chemin} : réponse coupée en plusieurs pages")
    return d["items"]


def _serie(lignes, cle, champs):
    """Somme des champs par pays et par année (« - » = non renseigné)."""
    out = {}
    for r in lignes:
        iso = r[cle + "_iso"]
        vals = [float(r[c]) for c in champs if str(r.get(c, "-")) not in ("-", "")]
        if iso in s.pays() and vals:
            d = out.setdefault(iso, {})
            d[r["year"]] = d.get(r["year"], 0.0) + sum(vals)
    return out


def hcr(cle, *champs):
    """cle : « coa » (pays d'accueil) ou « coo » (pays d'origine)."""
    return lambda: _serie(_api("population", cle, f"unhcr_pop_{cle}.json"), cle, champs)


def pour_1000_habitants():
    pop = s.wpp("TPopulation1July", 1000)
    return {i: {y: 1000 * v / pop[i][y] for y, v in d.items() if pop.get(i, {}).get(y)}
            for i, d in hcr("coa", "refugees", "oip")().items()}


def unrwa():
    return _serie(_api("unrwa", "coa", "unhcr_unrwa.json"), "coa", ["total"])


def idmc_relais():
    """Déplacés internes à cause de conflits (stock en fin d'année), chiffres IDMC diffusés par le HCR."""
    return _serie(_api("idmc", "coo", "unhcr_idmc.json"), "coo", ["total"])


def idmc(colonne):
    """Fichier public de l'IDMC (Global Internal Displacement Database)."""
    def lire():
        wb = openpyxl.load_workbook(s.fetch("idmc_hdx.xlsx", IDMC_URL), read_only=True, data_only=True)
        lignes = wb["1_Displacement_data"].iter_rows(values_only=True)
        i = list(next(lignes)).index(colonne)
        out = {}
        for r in lignes:
            if len(r) > i and r[0] in s.pays() and r[i] is not None and r[2] <= min(AN_MAX, datetime.date.today().year):
                s.add(out, r[0], r[2], r[i])
        return out
    return lire
