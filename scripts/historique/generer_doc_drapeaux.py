#!/usr/bin/env python3
"""Écrit docs/sources/historique_drapeaux.md (registre lisible : un drapeau retenu = une ligne avec sa période, son fichier Commons et sa licence ;
et le décompte des énoncés écartés par raison) à partir de drapeaux.json et drapeaux_ecartes.json. Idempotent."""
import collections, json, os, re

ICI = os.path.dirname(os.path.abspath(__file__))
DONNEES = os.path.join(ICI, "..", "..", "public", "data", "historique")
SORTIE = os.path.join(ICI, "..", "..", "docs", "sources", "historique_drapeaux.md")


def cel(t):
    return str(t).replace("|", "\\|").replace("\n", " ")


def main():
    index = json.load(open(os.path.join(DONNEES, "index.json"), encoding="utf8"))
    dr = json.load(open(os.path.join(DONNEES, "drapeaux.json"), encoding="utf8"))
    ec = json.load(open(os.path.join(ICI, "drapeaux_ecartes.json"), encoding="utf8"))
    brut = json.load(open(os.path.join(ICI, "wikidata_drapeaux_brut.json"), encoding="utf8"))
    noms = collections.defaultdict(set)
    for m in index["meta"]:
        noms[m[2] or "nom:" + index["noms"][m[0]]].add(index["noms"][m[0]])
    L = ["# Drapeaux de la carte historique — registre des sources (généré)\n",
         "Fichier **généré** par `scripts/historique/generer_doc_drapeaux.py` (ne pas l'éditer à la main).\n",
         "**Règle (exactitude avant couverture).** Un drapeau n'est affiché pour un État et une année que si **deux indications indépendantes concordent** : "
         "(1) l'énoncé « drapeau » de Wikidata pour cet État porte une date de début et/ou de fin ; (2) le **nom du fichier** sur Wikimedia Commons donne la même période "
         "(écart toléré : 1 an). La période doit recouper l'existence de l'État sur la carte ; deux drapeaux d'un même État qui se chevauchent sont tous deux écartés ; "
         "l'image doit avoir une licence libre vérifiée sur Commons (domaine public, CC0, CC BY, CC BY-SA) et peser moins de 60 Ko. "
         "Sans période qui contienne l'année affichée, **aucun drapeau** n'est montré (jamais le drapeau actuel par défaut). "
         "L'année d'un changement de drapeau appartient au nouveau drapeau. Wikidata et Commons sont des pistes recoupées entre elles, pas des preuves : "
         "les drapeaux anciens peuvent être des reconstitutions faites par des contributeurs de Commons.\n",
         f"**Sources** : Wikidata (propriété P41 « image du drapeau » et qualificatifs P580/P582), requête du {brut['recupere_le']}, licence CC0 — https://www.wikidata.org ; "
         "Wikimedia Commons (noms, licences et images des fichiers), consulté lors de la construction — https://commons.wikimedia.org . "
         "Fiabilité : tertiaire / à recouper (communautaire).\n",
         "Données brutes conservées : `scripts/historique/wikidata_drapeaux_brut.json` (réponse Wikidata), `commons_drapeaux_brut.json` (réponse Commons), "
         "`drapeaux_ecartes.json` (énoncés écartés et raison). **Emblèmes** (bannière, étendard, blason, emblème, sceau) : un fichier n'est retenu que si Wikidata (P41, P94, P158) ET l'encadré (infobox) de l'article Wikipédia de l'État donnent le même fichier ; données brutes `wikidata_emblemes_brut.json`, `wikipedia_infobox_brut.json` ; résultat `emblemes_candidats.json`.\n"]
    n = sum(len(v) for v in dr["parQid"].values())
    L.append(f"## Drapeaux retenus : {n} périodes pour {len(dr['parQid'])} États\n")
    L.append("| État (nom Cliopatria) | Identifiant Wikidata | Période | Nature | Fichier Commons | Licence |")
    L.append("|---|---|---|---|---|---|")
    for q, liste in sorted(dr["parQid"].items(), key=lambda kv: sorted(noms[kv[0]])[0].lower()):
        for l in sorted(liste, key=lambda x: x[0]):
            fin = "…" if l[1] is None else l[1]
            nature = {"reconstitution": "reconstitution moderne", "associe": "drapeau associé (non daté)", "banniere": "bannière (non datée)", "etendard": "étendard (non daté)", "blason": "blason (non daté)", "embleme": "emblème (non daté)", "sceau": "sceau (non daté)"}.get(l[6] if len(l) > 6 else "", "drapeau daté") + (" — source unique" if len(l) > 7 and l[7] == "unique" else "")
            L.append(f"| {cel(' / '.join(sorted(noms[q])))} | {q} | {l[0]}–{fin} | {nature} | [{cel(l[5])}]({l[4]}) | {cel(l[3])} |")
    L.append("")
    manuels = json.load(open(os.path.join(ICI, "drapeaux_manuels.json"), encoding="utf8"))
    L.append(f"## Liste établie à la main, avec ses sources ({len(manuels)} lignes)\n")
    L.append("Drapeaux actuels : année d'adoption recoupée entre la liste Wikipédia des dates d'adoption et Flags of the World (FOTW) ; quand les deux diffèrent, on garde la plus récente (les deux s'accordent alors sur l'usage). Fiabilité : tertiaire (Wikipédia) et spécialisée (FOTW, association de vexillologie).\n")
    L.append("| État | Période | Nature | Fichier | Sources |")
    L.append("|---|---|---|---|---|")
    for c in manuels:
        liens = " · ".join(f"[{i + 1}]({u})" for i, u in enumerate(c["sources"]))
        L.append(f"| {cel(' / '.join(sorted(noms[c['cle']])))} | {c['debut']}–{'…' if c['fin'] is None else c['fin']} | {c.get('nature') or 'drapeau'} | {cel(c['fichier'])} | {liens} {cel(c.get('note', ''))} |")
    L.append("")
    L.append(f"## Énoncés écartés : {len(ec)}\n")
    raisons = collections.Counter(re.sub(r"\(.*", "", r[3]).strip() for r in ec)
    L.append("| Raison | Nombre |")
    L.append("|---|---|")
    for r, c in raisons.most_common():
        L.append(f"| {cel(r)} | {c} |")
    L.append("\nLe détail de chaque énoncé écarté est dans `scripts/historique/drapeaux_ecartes.json`. Un drapeau écarté n'est pas faux : il n'est simplement pas établi par deux indications concordantes ; "
             "on peut l'ajouter plus tard avec une source solide (voir `docs/chantiers/historique.md`).")
    open(SORTIE, "w", encoding="utf8").write("\n".join(L) + "\n")
    print(SORTIE, "écrit :", n, "périodes")


if __name__ == "__main__":
    main()
