#!/usr/bin/env python3
"""Applique les corrections de noms français à public/data/historique/noms_fr.json.

POURQUOI (Martin, 2026-12-26 : « commence par régler les erreurs ») : certains libellés français venaient de Wikidata via un
identifiant qui désignait un AUTRE État (la fiche de l'État de 1919–1945 affichait « république fédérative socialiste de
Yougoslavie »). La liste des corrections et la raison de chacune sont dans scripts/historique/corrections_noms_fr.json.
  • « apres » rempli : le libellé est remplacé par une traduction littérale du nom d'origine, rangée parmi les traductions
    « proposées, à confirmer » (jamais présentée comme sourcée) ;
  • « apres » vide (null) : on retire le libellé, l'écran affiche le nom d'origine (rien n'est inventé).
Idempotent : le relancer ne change plus rien ; erreur si un libellé n'a ni la valeur « avant » ni la valeur « apres »
(le fichier a changé entre-temps : il faut alors réexaminer la correction).

NB : scripts/historique/construire_noms_fr.py n'est plus rejouable tel quel (il attend l'ancien index de 1 590 noms) ; ce
script-ci s'applique au fichier publié, quelle que soit la façon dont il a été produit. Après tout rebuild de noms_fr.json,
le relancer.

Usage : python3 scripts/historique/appliquer_corrections_noms.py
"""
import json
import os
import sys

ICI = os.path.dirname(os.path.abspath(__file__))
NOMS_FR = os.path.join(ICI, "..", "..", "public", "data", "historique", "noms_fr.json")
CORRECTIONS = os.path.join(ICI, "corrections_noms_fr.json")


def serialiser(objet):
    return json.dumps(objet, ensure_ascii=False, separators=(",", ":"))


def main():
    with open(NOMS_FR, encoding="utf8") as f:
        texte = f.read()
    donnees = json.loads(texte)
    if serialiser(donnees) != texte:
        sys.exit("noms_fr.json n'a pas le format attendu (JSON compact) : on ne le réécrit pas pour ne rien abîmer.")
    with open(CORRECTIONS, encoding="utf8") as f:
        fichier = json.load(f)
    corrections = fichier["corrections"]
    fr, traduits = donnees["fr"], set(donnees["traduits"])

    changees = deja = 0
    for c in corrections:
        nom, avant, apres = c["nom"], c["avant"], c["apres"]
        actuel = fr.get(nom)
        if actuel == avant:
            if apres is None:
                del fr[nom]
                traduits.discard(nom)
            else:
                fr[nom] = apres
                traduits.add(nom)
            changees += 1
        elif (apres is None and actuel is None) or (apres is not None and actuel == apres):
            deja += 1
        else:
            sys.exit(f"« {nom} » : libellé actuel {actuel!r}, ni l'ancien ({avant!r}) ni le nouveau ({apres!r}) : à réexaminer.")

    donnees["fr"] = dict(sorted(fr.items()))
    donnees["traduits"] = sorted(traduits)
    donnees["periodes"] = {nom: p["libelles"] for nom, p in sorted(fichier["periodes"].items())}
    nouveau = serialiser(donnees)
    if nouveau != texte:
        with open(NOMS_FR, "w", encoding="utf8") as f:
            f.write(nouveau)
    print(f"{len(corrections)} corrections : {changees} appliquées maintenant, {deja} déjà appliquées ; "
          f"noms_fr.json {'réécrit' if nouveau != texte else 'inchangé'}.")


if __name__ == "__main__":
    main()
