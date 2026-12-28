#!/usr/bin/env python3
"""Fabrique public/data/raw/devises_pays.json : pays (code ISO 3 lettres) -> code(s) ISO 4217 de la monnaie.

Sources (docs/sources/devises.md) : Unicode CLDR (monnaies en cours par pays), contrôlé avec la liste
officielle ISO 4217 publiée par SIX. Usage : construire_devises_pays.py <dossier des 3 fichiers téléchargés>
(currencyData.json, codeMappings.json, list-one.xml)."""
import json, os, sys, xml.etree.ElementTree as ET

d = sys.argv[1]
lire = lambda n: json.load(open(os.path.join(d, n)))["supplemental"]
regions = lire("currencyData.json")["currencyData"]["region"]
codes = lire("codeMappings.json")["codeMappings"]
iso = {e.findtext("Ccy") for e in ET.parse(os.path.join(d, "list-one.xml")).getroot().iter("CcyNtry")}

# Pays à plusieurs monnaies officielles : on propose d'abord la monnaie nationale.
NATIONALE = {"HTI": "HTG", "PAN": "PAB"}

sortie = {}
for a2, v in codes.items():
    a3 = v.get("_alpha3")
    if not a3 or a2 not in regions:
        continue
    cours = [(m.get("_from", ""), c) for e in regions[a2] for c, m in e.items()
             if "_to" not in m and m.get("_tender") != "false" and c in iso]
    liste = [c for _, c in sorted(cours, reverse=True)]
    if a3 in NATIONALE:
        liste.sort(key=lambda c: c != NATIONALE[a3])
    if liste:
        sortie["KOS" if a3 == "XKK" else a3] = liste

racine = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..")
with open(os.path.join(racine, "public/data/raw/devises_pays.json"), "w") as f:
    json.dump(dict(sorted(sortie.items())), f, separators=(",", ":"))
    f.write("\n")
print(len(sortie), "pays")
