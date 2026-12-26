#!/usr/bin/env python3
"""Écrit docs/sources/historique_familles.md à partir de familles.json (une seule vérité : le JSON).

POURQUOI : le registre de sources de Martin doit rester identique à ce que le programme de couleurs utilise vraiment.
Écrire les deux à la main finirait par les faire diverger ; ici le registre se REGÉNÈRE.

Usage (depuis n'importe où) : python3 -I scripts/historique/familles/generer_doc_sources.py
Le test `node scripts/historique/tester-couleurs.mjs` vérifie que le registre contient toutes les familles actives et tous leurs liens.
"""
import json
import os

ICI = os.path.dirname(os.path.abspath(__file__))
RACINE = os.path.normpath(os.path.join(ICI, "..", "..", ".."))
JSON_FAMILLES = os.path.join(ICI, "familles.json")
SORTIE = os.path.join(RACINE, "docs", "sources", "historique_familles.md")


def cellule(t):
    return str(t).replace("|", "\\|").replace("\n", " ")


def date_de(s):
    v = s.get("verifie", "")
    return v + (" (page lue)" if s.get("lecture") == "page lue" else "")


def main():
    familles = json.load(open(JSON_FAMILLES, encoding="utf8"))["familles"]
    actives = [f for f in familles if f.get("statut") == "source"]
    autres = [f for f in familles if f.get("statut") != "source"]
    nb_sources = sum(len(f["sources"]) for f in actives)

    L = []
    w = L.append
    w("# Sources — familles de couleurs de la carte historique")
    w("")
    w("> Fichier **généré** par `scripts/historique/familles/generer_doc_sources.py` à partir de `scripts/historique/familles/familles.json` "
      "(ne pas le modifier à la main : modifier le JSON puis relancer le script).")
    w("")
    w("**Pourquoi** — Martin, 2026-11-12 : « un code couleur pour un empire et ses successions, c'est primordial » ; 2026-12-25 : un État et ses successeurs "
      "gardent la même *base* de couleur, avec des variations pour les changements de régime, jamais un saut du orange au bleu.")
    w("")
    w("**Ce que ça veut dire** — une *famille* regroupe des États que les manuels présentent comme une même lignée (ex. Francs → France → Cinquième République). "
      "C'est un **regroupement de couleurs (convention enseignée)**, affiché ainsi dans la fiche : ce n'est pas une affirmation de filiation juridique, "
      "et ce n'est pas un jugement sur un territoire disputé.")
    w("")
    w("**Règle d'entrée** (barème de preuve de `docs/sources/README.md`) — une famille n'est active que si `statut = \"source\"`, c'est-à-dire : au moins une source "
      "**universitaire** et au moins un **ouvrage de référence**, dont la page a été **ouverte et le constat contrôlé** (date dans la colonne « Date »). "
      "Wikipédia et Wikidata ne comptent jamais. Un cas contesté entre spécialistes est exclu (et noté ci-dessous), jamais tranché en silence. "
      "Le programme `construire_familles.py` refuse une famille « source » qui n'a pas ces sources.")
    w("")
    w("**Comment les couleurs sont données** — chaque famille a une teinte de base ; chaque État (ou ensemble) de la famille reçoit une variante proche "
      "(teinte à ± 10°, clarté et intensité légèrement décalées), choisie pour que deux régimes qui se suivent ou qui se touchent se distinguent. "
      "Une colonie, un protectorat ou un vassal prend la nuance de **l'ensemble auquel Cliopatria le rattache au moment affiché** (ex. les colonies de l'Empire britannique) : "
      "ce rattachement est celui de la source de données (Cliopatria), pas une affirmation de notre part. Un nom précédé de « = » dans la liste des États "
      "ne désigne que l'État de ce nom, pas l'ensemble Cliopatria du même nom.")
    w("")
    w("**Bilan** — %d familles actives (%d sources ouvertes et contrôlées) ; %d familles du brouillon restent à sourcer : leurs États gardent une couleur individuelle." % (len(actives), nb_sources, len(autres)))
    w("")
    for f in actives:
        w("## %s — « %s »" % (f["id"], f["nom"]))
        w("")
        w("**États regroupés (%d)** — noms Cliopatria : %s." % (len(f["membres"]), ", ".join(f["membres"])))
        w("")
        w("| Date | Ce que la source établit | Source | Lien précis | Licence / droits | Fiabilité |")
        w("|---|---|---|---|---|---|")
        for s in f["sources"]:
            w("| %s | %s | %s — %s | %s | %s | %s |" % (
                cellule(date_de(s)), cellule(s["constat"]), cellule(s["titre"]), cellule(s["type"]), s["url"], cellule(s["licence"]), cellule(s["fiabilite"])))
        w("")
        if f.get("retires"):
            w("**Non regroupés** (couleur propre) :")
            for r in f["retires"]:
                w("- %s — %s" % (r["nom"], r["raison"]))
            w("")
        if f.get("note"):
            # « note_technique » : précision de fonctionnement (syntaxe du fichier) qui ne sert qu'ici, pas dans la fiche publique.
            w("**Remarque** — %s" % (f["note"] + (" " + f["note_technique"] if f.get("note_technique") else "")))
            w("")
    w("## Familles du brouillon encore à sourcer (%d)" % len(autres))
    w("")
    w("Aucune n'est utilisée : tant qu'elles n'ont pas leurs sources, chaque État de ces lignées garde sa couleur individuelle. "
      "Ordre de travail proposé : celles que Martin consulte le plus (Portugal, Corée, Brésil, Mexique, Pologne…), une famille à la fois.")
    w("")
    for f in autres:
        w("- `%s` — %s (%d États)" % (f["id"], f["nom"], len(f["membres"])))
    w("")
    w("## Fond de carte")
    w("")
    w("- Esri World_Shaded_Relief (relief ombré, sans frontières modernes), attribution Esri/USGS/NOAA. **Non prévisualisé** depuis l'environnement de travail : "
      "à confirmer par Martin sur le site en ligne.")
    w("")
    os.makedirs(os.path.dirname(SORTIE), exist_ok=True)
    open(SORTIE, "w", encoding="utf8").write("\n".join(L))
    print("écrit", os.path.relpath(SORTIE, RACINE), "(%d familles actives, %d sources)" % (len(actives), nb_sources))


main()
