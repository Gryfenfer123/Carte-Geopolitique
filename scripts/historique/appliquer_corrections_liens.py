#!/usr/bin/env python3
"""Applique les corrections de liens Wikipédia/Wikidata à public/data/historique/index.json (champ « meta »).

POURQUOI (Martin, 2026-12-26 : « commence par régler les erreurs ») : Cliopatria rattache parfois à un État un lien qui
désigne un AUTRE sujet (l'identifiant Wikidata d'une dynastie homonyme plus tardive, la page d'une guerre, d'une ville…).
La liste des retraits et la raison de chacun sont dans scripts/historique/corrections_liens.json. Ce script :
  • retire dans index.json les liens listés (wikipedia et/ou wikidata mis à vide : la fiche n'affiche alors rien),
  • enlève les espaces parasites au bord des titres Wikipédia,
  • ne change JAMAIS un tracé, une date ni un nom.
Idempotent : le relancer ne change plus rien. Il s'arrête avec une erreur si une entrée de la liste ne correspond plus à rien
dans l'index (liste périmée) pour qu'on s'en aperçoive.

Usage : python3 scripts/historique/appliquer_corrections_liens.py        (à relancer après preparer_cliopatria.py)
"""
import json
import os
import sys

ICI = os.path.dirname(os.path.abspath(__file__))
INDEX = os.path.join(ICI, "..", "..", "public", "data", "historique", "index.json")
CORRECTIONS = os.path.join(ICI, "corrections_liens.json")


def serialiser(objet):
    return json.dumps(objet, ensure_ascii=False, separators=(",", ":"))


def main():
    with open(INDEX, encoding="utf8") as f:
        texte = f.read()
    index = json.loads(texte)
    if serialiser(index) != texte:
        sys.exit("index.json n'a pas le format attendu (JSON compact) : on ne le réécrit pas pour ne rien abîmer.")
    with open(CORRECTIONS, encoding="utf8") as f:
        retraits = json.load(f)["retraits"]
    noms, meta = index["noms"], index["meta"]

    par_nom = {}
    for i, m in enumerate(meta):
        par_nom.setdefault(noms[m[0]], []).append(i)

    retires = deja = 0
    for r in retraits:
        champs = r["retirer"]
        trouve = False
        for i in par_nom.get(r["nom"], []):
            m = meta[i]
            # La ligne est « d'origine » (valeurs attendues) ou « déjà corrigée » (champ retiré = vide, autres champs inchangés).
            ok_wp = m[1].strip() == r["wikipedia"].strip() or (m[1] == "" and "wikipedia" in champs)
            ok_qid = m[2] == r["wikidata"] or (m[2] == "" and "wikidata" in champs)
            if not (ok_wp and ok_qid):
                continue
            trouve = True
            if "wikipedia" in champs and m[1] != "":
                m[1] = ""
                retires += 1
            if "wikidata" in champs and m[2] != "":
                m[2] = ""
                retires += 1
            if not any(f in champs and v == "" for f, v in (("wikipedia", m[1]), ("wikidata", m[2]))):
                deja += 1
        if not trouve:
            sys.exit(f"Entrée périmée : « {r['nom']} » ({r['wikipedia']} / {r['wikidata']}) ne correspond à aucune ligne de l'index.")

    espaces = 0
    for m in meta:
        propre = m[1].strip()
        if propre != m[1]:
            m[1] = propre
            espaces += 1

    nouveau = serialiser(index)
    if nouveau != texte:
        with open(INDEX, "w", encoding="utf8") as f:
            f.write(nouveau)
    print(f"{len(retraits)} entrées examinées : {retires} champs de lien vidés maintenant, {deja} déjà vidés ; "
          f"{espaces} titre(s) nettoyé(s) d'espaces ; index.json {'réécrit' if nouveau != texte else 'inchangé'}.")


if __name__ == "__main__":
    main()
