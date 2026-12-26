#!/usr/bin/env python3
"""Écrit docs/sources/historique_liens_retires.md à partir de scripts/historique/corrections_liens.json et de
corrections_noms_fr.json : le registre LISIBLE des liens Wikipédia/Wikidata retirés et des noms français corrigés
(une ligne par correction, utilisable seule, avec la raison). Idempotent. À relancer après toute modification des deux JSON
(tester-noms-liens.mjs vérifie que chaque correction figure dans ce registre).

Usage : python3 scripts/historique/generer_doc_liens_retires.py
"""
import json
import os

ICI = os.path.dirname(os.path.abspath(__file__))
SORTIE = os.path.join(ICI, "..", "..", "docs", "sources", "historique_liens_retires.md")
CAS = {
    "identifiant-d-un-autre-etat": "identifiant d'un autre État",
    "identifiant-partage-incertain": "identifiant partagé, bon propriétaire inconnu",
    "page-d-un-autre-sujet": "page sur un autre sujet",
    "page-d-un-autre-etat": "page d'un autre État",
    "homonyme": "homonyme (même nom, autre État)",
}


def cellule(texte):
    return str(texte).replace("|", "\\|").replace("\n", " ")


def main():
    with open(os.path.join(ICI, "corrections_liens.json"), encoding="utf8") as f:
        liens = json.load(f)
    with open(os.path.join(ICI, "corrections_noms_fr.json"), encoding="utf8") as f:
        noms = json.load(f)
    L = []
    L.append("# Liens et noms français retirés ou corrigés — carte historique (2026-12-26)\n")
    L.append("Fichier **généré** par `scripts/historique/generer_doc_liens_retires.py` à partir de `scripts/historique/corrections_liens.json` "
             "et `corrections_noms_fr.json` (ne pas l'éditer à la main).\n")
    L.append("**Pourquoi.** Cliopatria rattache parfois à un État le lien Wikipédia ou l'identifiant Wikidata d'un AUTRE sujet (dynastie homonyme plus "
             "tardive, guerre, ville…). Ces liens étaient affichés en bas des fiches comme « pistes de lecture ». Règle appliquée (barème de preuve, "
             "`README.md` de ce dossier) : **dans le doute, on n'écrit pas** — le lien est retiré, jamais remplacé par un autre. "
             "Les liens retirés restent consultables ici avec leur raison.\n")
    L.append("**Comment on les a repérés** (outils de détection, pistes à vérifier — jamais preuves) : (1) un même identifiant donné à des États "
             "de noms différents ; (2) des dates Wikidata qui ne recoupent pas la période de la carte (±60 ans) ; (3) un titre Wikipédia sans "
             "aucun mot du nom de l'État. Chaque cas a ensuite été examiné à la main. Aucun lien n'a été ajouté.\n")
    L.append("**Vérification des dates.** Les 1 076 lignes du registre des dates (`historique_dates_registre.csv`) qui portent un identifiant retiré ont été "
             "relues. **Aucune date de la carte n'a été modifiée à partir d'un mauvais identifiant** : les dates Wikidata hors de la fenêtre de la carte avaient déjà "
             "été **refusées** par les garde-fous (statut « divergence », 64 lignes) ; sur ces identifiants, les 8 seules lignes qui ont modifié une date "
             "(« appliquée » ou « avancé (déduit) ») reposent sur un événement daté (987, élection d'Hugues Capet, voir `historique.md`) ou sur un changement de "
             "superficie du contour, jamais sur la date Wikidata de l'identifiant.\n")
    L.append("**Sources consultées pour l'examen** (consultées le 2026-12-26) :\n")
    L.append("- Wikidata, page de l'identifiant Q204077 : https://www.wikidata.org/wiki/Q204077 (« Cao Cao », instance de : être humain), CC0 — confirme que l'identifiant donné à l'État chinois « Cao » est celui d'une personne.")
    L.append("- Wikipédia en anglais, « Principality of Serbia » : https://en.wikipedia.org/wiki/Principality_of_Serbia (la page parle de la principauté de 1815–1882) et « Grand Principality of Serbia » : https://en.wikipedia.org/wiki/Principality_of_Rascia (renvoie la principauté du haut Moyen Âge vers une autre page), CC BY-SA 4.0 — confirme l'homonymie.")
    L.append("- Wikidata, dates (naissance/fin) de chaque identifiant : `scripts/historique/wikidata_dates_brut.json` (récupérées les 2026-10-23 et 2026-10-24, CC0 ; voir `historique.md`) — utilisées seulement pour détecter les incohérences.")
    L.append("- Registre des dates du projet : `docs/sources/historique_dates_registre.csv`.\n")
    L.append("Fiabilité : tertiaire / à recouper (Wikipédia et Wikidata ne sont jamais des preuves) ; ici elles servent seulement à constater une **incohérence interne**, pas à établir un fait.\n")
    L.append(f"## Liens retirés ({len(liens['retraits'])} entrées)\n")
    L.append("| État (nom Cliopatria) | Lien retiré | Cas | Raison |")
    L.append("|---|---|---|---|")
    for r in liens["retraits"]:
        retire = []
        if "wikipedia" in r["retirer"]:
            retire.append(f"Wikipédia « {r['wikipedia'].strip()} »")
        if "wikidata" in r["retirer"]:
            retire.append(f"Wikidata {r['wikidata']}")
        L.append(f"| {cellule(r['nom'])} | {cellule(' + '.join(retire))} | {CAS.get(r['cas'], r['cas'])} | {cellule(r['raison'])} |")
    L.append("")
    L.append(f"## Noms français corrigés ({len(noms['corrections'])})\n")
    L.append("| État (nom Cliopatria) | Avant | Après | Raison |")
    L.append("|---|---|---|---|")
    for c in noms["corrections"]:
        apres = f"« {c['apres']} » (traduction proposée, à confirmer)" if c["apres"] else "aucun (le nom d'origine s'affiche)"
        L.append(f"| {cellule(c['nom'])} | « {cellule(c['avant'])} » | {cellule(apres)} | {cellule(c['raison'])} |")
    L.append("")
    L.append("## Limites connues (non traitées)\n")
    L.append("- Les liens **uniques** (un identifiant porté par un seul État) dont Wikidata ne donne aucune date ne peuvent pas être vérifiés par ces détecteurs : ils sont affichés comme « pistes non contrôlées ».")
    L.append("- Quelques **noms d'origine de Cliopatria** semblent eux-mêmes erronés (non modifiés, ce sont ceux de la source) : « People's Republic of Zanzibar » pour 1856–1889 (cette république date de 1964) et « Kingdom of Lithuania » pour 1919–1939. À décider avec Martin.")
    with open(SORTIE, "w", encoding="utf8") as f:
        f.write("\n".join(L) + "\n")
    print(f"{SORTIE} écrit : {len(liens['retraits'])} liens, {len(noms['corrections'])} noms.")


if __name__ == "__main__":
    main()
