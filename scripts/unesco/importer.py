#!/usr/bin/env python3
"""Importe les données OFFICIELLES de l'UNESCO (portail de données ouvertes data.unesco.org, licence CC BY-SA 4.0).

  whc001 = Liste du patrimoine mondial   ich001 = Liste du patrimoine culturel immatériel

Écrit (aucune valeur inventée ni complétée) :
  public/data/raw/UNESCO_PM.json            index léger des biens (pour la carte) : un point par composante
  public/data/raw/UNESCO_PCI.json           index léger des éléments immatériels
  public/data/fiches/patrimoine/<n>.json    contenu des fiches, par paquets de 100 numéros de biens
  public/data/fiches/immateriel/<n>.json    contenu des fiches, par paquets de 200 numéros d'éléments
Usage : python3 scripts/unesco/importer.py [dossier_cache]   (télécharge si le cache est absent)
"""
import json, os, re, sys, urllib.request, html
from collections import defaultdict

import pycountry  # pip install pycountry : correspondance code ISO à 2 lettres → 3 lettres (celle de la carte)
SURCHARGES = {"XK": "XKX"}  # Kosovo : pas de code ISO officiel

def iso3(c):
    if c in SURCHARGES: return SURCHARGES[c]
    x = pycountry.countries.get(alpha_2=c)
    return x.alpha_3 if x else c

RACINE = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
CACHE = sys.argv[1] if len(sys.argv) > 1 else "/tmp/un"
API = "https://data.unesco.org/api/explore/v2.1/catalog/datasets/{}/exports/json?limit=-1"

def charger(nom):
    chemin = os.path.join(CACHE, nom + ".json")
    if not os.path.exists(chemin):
        os.makedirs(CACHE, exist_ok=True)
        urllib.request.urlretrieve(API.format(nom), chemin)
    return json.load(open(chemin, encoding="utf-8"))

def texte(h):
    """HTML → texte brut, paragraphes séparés par une ligne vide."""
    if not h: return ""
    h = re.sub(r"(?i)<\s*br\s*/?>", "\n", h)
    h = re.sub(r"(?i)</\s*(p|div|li|h\d)\s*>", "\n\n", h)
    h = re.sub(r"<[^>]+>", "", h)
    h = html.unescape(h).replace("\xa0", " ")
    h = re.sub(r"[ \t]+", " ", h)
    h = re.sub(r"\n\s*\n\s*\n+", "\n\n", h)
    return "\n".join(l.strip() for l in h.split("\n")).strip()

CAT = {"Cultural": "C", "Natural": "N", "Mixed": "M"}
ROM = "(?:i|ii|iii|iv|v|vi|vii|viii|ix|x)"
COUPE = re.compile(r"(?:(?<=[.!?])\s+|^)((?i:Brief synthesis|Brief description)|Criterion \(" + ROM + r"\)|Integrity|Authenticity|Protection and management requirements)(?=[\s:A-Z(])")

ROMAINS = ["i", "ii", "iii", "iv", "v", "vi", "vii", "viii", "ix", "x"]

def criteres(a, texte_ouv):
    """Critères d'inscription. ATTENTION : le jeu de données ouvert whc001 n'indique JAMAIS le critère (vi) (ni pour Auschwitz ou Hiroshima,
    inscrits au seul titre du (vi)). On le retrouve dans la Déclaration de valeur universelle exceptionnelle, où chaque critère retenu a
    son intertitre « Criterion (vi) ». Sans cette déclaration (45 biens), le critère (vi) est invérifiable : on le dit (champ incomplet)."""
    s = set()
    for t in (a["cultural_criteria"] or "").split(",") + (a["natural_criteria"] or "").split(","):
        t = t.strip()
        if len(t) > 1 and t[1:].isdigit(): s.add(ROMAINS[int(t[1:]) - 1])
    j = a["justification_en"] or ""
    if re.search(r"Criteri(?:on|a)\s*\((?:[ivx]+\)[\s,and&(]*)*\(?vi\)", j) or re.search(r"Criterion \(vi\)", j): s.add("vi")
    return ", ".join("(" + r + ")" for r in ROMAINS if r in s) or None, not a["justification_en"]

def decouper_ouv(j):
    """Déclaration de valeur universelle exceptionnelle (anglais officiel) découpée selon ses intertitres ; sinon texte entier."""
    j = (j or "").strip()
    if not j: return None
    reperes = [(m.start(1), m.group(1)) for m in COUPE.finditer(j)]
    if not reperes or not reperes[0][1].lower().startswith("brief"):
        return {"texte": j}
    out = {"criteres": []}
    for k, (debut, titre) in enumerate(reperes):
        fin = reperes[k + 1][0] if k + 1 < len(reperes) else len(j)
        corps = j[debut + len(titre):fin].strip().lstrip(":").strip()
        if titre.startswith("Criterion"): out["criteres"].append(titre.replace("Criterion ", "") + " " + corps)
        else: out[{"brief synthesis": "synthese", "brief description": "synthese", "Integrity": "integrite", "Authenticity": "authenticite", "Protection and management requirements": "protection"}[titre if titre[0] != "B" else titre.lower()]] = corps
    return out

def pm():
    w = charger("whc001")
    index, chunks, sans_point = [], defaultdict(dict), []
    for a in w:
        i = int(a["id_no"])
        try: comp = json.loads(a["components_list"]) if a.get("components_list") else []
        except Exception: comp = []
        pts = []
        for c in comp:
            if c.get("latitude") is None or c.get("longitude") is None: continue
            p = [round(float(c["longitude"]), 4), round(float(c["latitude"]), 4)]
            if len(comp) > 1 and c.get("name"): p.append(c["name"])
            pts.append(p)
        if not pts and a.get("geo_point_2d"):
            pts = [[round(a["geo_point_2d"]["lon"], 4), round(a["geo_point_2d"]["lat"], 4)]]
        if not pts: sans_point.append((i, a["name_fr"]))
        iso = [iso3(c) for c in a["iso_codes"]] if isinstance(a["iso_codes"], list) else []
        index.append({"i": i, "n": a["name_fr"] or a["name_en"], "c": CAT[a["category"]], "a": int(a["date_inscribed"][:4]),
                      "d": 1 if str(a["danger"]).lower() == "true" else 0, "p": iso, "k": pts})
        crit, incomplet = criteres(a, None)
        fiche = {
            "en": a["name_en"], "pays": a["states_names"] if isinstance(a["states_names"], list) else [], "iso": iso,
            "annee": int(a["date_inscribed"][:4]), "autres": a["secondary_dates"] if a["secondary_dates"] not in (None, a["date_inscribed"][:4]) else None,
            "cat": CAT[a["category"]], "crit": crit, "crit_incomplet": incomplet, "ha": a["area_hectares"], "nc": a["components_count"] or len(comp),
            "transfr": str(a["transboundary"]).lower() == "true", "peril": str(a["danger"]).lower() == "true",
            "periln": a["danger_list"] if a["danger_list"] not in (None, "None") else None,
            "region": a["region"], "presentation": texte(a["short_description_fr"]) or None, 
            "ouv": decouper_ouv(texte(a["justification_en"])),
        }
        chunks[i // 100][str(i)] = fiche
    index.sort(key=lambda r: r["i"])
    ecrire("data/raw/UNESCO_PM.json", {"source": "UNESCO, data.unesco.org, jeu whc001 (CC BY-SA 4.0)", "biens": index})
    for n, d in chunks.items(): ecrire(f"data/fiches/patrimoine/{n}.json", d)
    print("biens", len(index), "points", sum(len(r["k"]) for r in index), "sans point", sans_point, "paquets", len(chunks))

def pci():
    d = charger("ich001")
    index, chunks = [], defaultdict(dict)
    for a in d:
        ref = int(a["ich_public_ref"])
        pays = [re.sub(r'[^A-Z]', '', c) for c in (a["countries"] or [])]
        pays = [iso3(p) for p in pays if len(p) == 2]
        liste = a["type_acronym"]
        index.append({"i": ref, "n": a["title_fr"] or a["title_en"], "l": liste, "a": int(str(a["inscription_year"])[:4]), "p": pays})
        chunks[ref // 200][str(ref)] = {
            "en": a["title_en"], "liste": liste, "annee": int(str(a["inscription_year"])[:4]), "iso": pays,
            "description": texte(a["description_fr"]) or None, "description_en": texte(a["description_en"]) or None,
            "url": a["http_url_fr"], "domaines": a["concepts_primary_names"] if a["concepts_primary_names"] not in (None, "None") else None,
            "whc": a["whc_sites"] if a["whc_sites"] not in (None, "None") else None,
        }
    index.sort(key=lambda r: r["i"])
    ecrire("data/raw/UNESCO_PCI.json", {"source": "UNESCO, data.unesco.org, jeu ich001 (CC BY-SA 4.0)", "elements": index})
    for n, c in chunks.items(): ecrire(f"data/fiches/immateriel/{n}.json", c)
    print("éléments", len(index), "paquets", len(chunks))

def ecrire(chemin, obj):
    p = os.path.join(RACINE, "public", chemin)
    os.makedirs(os.path.dirname(p), exist_ok=True)
    json.dump(obj, open(p, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))

if __name__ == "__main__":
    pm(); pci()
