#!/usr/bin/env python3
"""Écrit public/data/historique/familles_sources.json à partir de familles.json (une seule vérité : familles.json).

POURQUOI : la fiche d'un État (src/historiqueFiche.ts) doit pouvoir dire, pour la lignée de couleurs de l'État, QUELLES sources
la justifient — sinon la fiche affirmerait un regroupement sans le montrer. Le fichier public est donc une copie réduite des familles
ACTIVES (statut « source ») : ni licence ni fiabilité ni notes internes de lecture, seulement ce que le lecteur peut contrôler
(titre, lien, type, ce que la page établit, date du contrôle). Comme docs/sources/historique_familles.md, il se REGÉNÈRE, il ne s'écrit pas à la main.

Usage (depuis n'importe où) : python3 -I scripts/historique/familles/exporter_sources_publiques.py
Le test `node scripts/historique/tester-fiche.mjs` vérifie que ce fichier contient toutes les familles actives de couleurs.json, avec
≥ 1 source universitaire et ≥ 1 ouvrage de référence, des liens http(s), et des États qui existent vraiment dans les données.
"""
import json
import os
import sys

ICI = os.path.dirname(os.path.abspath(__file__))
RACINE = os.path.normpath(os.path.join(ICI, "..", "..", ".."))
JSON_FAMILLES = os.path.join(ICI, "familles.json")
SORTIE = os.path.join(RACINE, "public", "data", "historique", "familles_sources.json")


def type_public(brut):
    """« universitaire (cours) », « presse universitaire » → universitaire ; « ouvrage de référence (…) » → ouvrage de référence."""
    if brut.startswith(("universitaire", "presse universitaire")):
        return "universitaire"
    if brut.startswith("ouvrage de référence"):
        return "ouvrage de référence"
    sys.exit("Type de source inconnu : %r" % brut)


def main():
    familles = json.load(open(JSON_FAMILLES, encoding="utf8"))["familles"]
    sortie = {}
    for f in familles:
        if f.get("statut") != "source":
            continue
        membres = [m.lstrip("=") for m in f["membres"]]
        sources = []
        for s in f["sources"]:
            # Le lien est celui qui a été ouvert et contrôlé (quelques sites universitaires n'ont qu'une adresse http) : on ne le « corrige » pas
            # à l'aveugle en https ; l'écran n'accepte que http(s) (jamais javascript:, data:…).
            if not s["url"].startswith(("https://", "http://")):
                sys.exit("Famille %s : lien ni http ni https : %s" % (f["id"], s["url"]))
            sources.append({
                "titre": s["titre"],
                "url": s["url"],
                "type": type_public(s["type"]),
                "constat": s["constat"],
                "verifie": s["verifie"],
            })
        entree = {
            "nom": f["nom"],
            "principaux": membres,
            "sources": sources,
            "exclus": [{"nom": r["nom"], "raison": r["raison"]} for r in f.get("retires", [])],
        }
        if f.get("note"):
            entree["note"] = f["note"]
        sortie["f:" + f["id"]] = entree
    contenu = {
        "version": 1,
        "avertissement": "Regroupement de couleurs (convention enseignée) : ce n'est pas une affirmation de filiation juridique. Fichier généré par scripts/historique/familles/exporter_sources_publiques.py.",
        "familles": sortie,
    }
    os.makedirs(os.path.dirname(SORTIE), exist_ok=True)
    with open(SORTIE, "w", encoding="utf8", newline="\n") as fh:
        json.dump(contenu, fh, ensure_ascii=False, indent=1, sort_keys=True)
        fh.write("\n")
    print("%s : %d familles, %d sources" % (os.path.relpath(SORTIE, RACINE), len(sortie), sum(len(v["sources"]) for v in sortie.values())))


if __name__ == "__main__":
    main()
