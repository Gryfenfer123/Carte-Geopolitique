#!/usr/bin/env python3
"""Trouve, pour les États SANS drapeau daté, l'emblème officiel qui les représentait (demande de Martin, 2026-12-28) :
drapeau > bannière > étendard > blason > emblème/sceau (par ordre de préférence), avec la nature écrite telle quelle à l'écran.

Deux sources INDÉPENDANTES doivent donner le MÊME fichier image (rien n'est pris sur une seule) :
  1. Wikidata : propriétés P41 (drapeau), P94 (armoiries), P158 (sceau) de l'État ;
  2. la boîte d'information (infobox) de l'article Wikipédia de l'État (champs image_flag, image_coat, image_symbol, image_seal…),
     rédigée par d'autres contributeurs.
La NATURE (drapeau, bannière, étendard, blason, emblème, sceau) vient du champ de l'infobox et du nom du fichier.
Sortie : scripts/historique/emblemes_candidats.json (lu par preparer_drapeaux.py, qui contrôle licence, existence et dates).
Mémoire sur disque : wikipedia_infobox_brut.json, wikidata_emblemes_brut.json. Politesse : User-Agent honnête, pauses, relance reprenant où l'on s'est arrêté.

Usage : python3 scripts/historique/preparer_emblemes.py [--hors-ligne]   (--hors-ligne : aucun nouvel appel réseau)
"""
import json, os, re, subprocess, sys, time, urllib.parse

ICI = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(ICI, "..", "..", "public", "data", "historique")
UA = "CarteGeopolitique/1.0 (etudiant)"
CACHE_WD = os.path.join(ICI, "wikidata_emblemes_brut.json")
CACHE_WP = os.path.join(ICI, "wikipedia_infobox_brut.json")
SORTIE = os.path.join(ICI, "emblemes_candidats.json")
HORS_LIGNE = "--hors-ligne" in sys.argv

# champ de l'infobox -> (propriété Wikidata correspondante, nature de départ)
CHAMPS = {
    "image_flag": ("P41", "drapeau"), "flag": ("P41", "drapeau"), "image_flag2": ("P41", "drapeau"),
    "image_coat": ("P94", "blason"), "coat_of_arms": ("P94", "blason"), "image_coa": ("P94", "blason"), "coa": ("P94", "blason"), "image_arms": ("P94", "blason"),
    "image_symbol": ("P94", "emblème"), "symbol": ("P94", "emblème"), "image_emblem": ("P94", "emblème"), "emblem": ("P94", "emblème"),
    "image_seal": ("P158", "sceau"), "seal": ("P158", "sceau"), "image_standard": ("P41", "étendard"), "standard": ("P41", "étendard"),
}
# nature affichée d'après le nom du fichier (le plus précis gagne)
MOTS = [("bannière", r"banner|banni[eè]re"), ("étendard", r"standard|ensign|oriflamme|vexill"), ("sceau", r"seal|sceau|sigil"),
        ("blason", r"coat[ _]of[ _]arms|arms[ _]of|blason|escutcheon|\bcoa\b|armoiries|shield"), ("emblème", r"emblem|symbol|badge|crest|logo|monogram|insignia|tamga|tughra")]
RANG = {"drapeau": 1, "bannière": 2, "étendard": 3, "blason": 4, "emblème": 5, "sceau": 5}


def curl(args, delai=60):
    return subprocess.run(["curl", "-s", "-m", str(delai), "-A", UA] + args, capture_output=True).stdout


def norm(f):
    return re.sub(r"\s+", " ", urllib.parse.unquote(f).replace("_", " ")).strip().lower()


# fichiers qui représentent une subdivision ACTUELLE (voïvodie, province, département…) et non l'État ancien : écartés
MODERNE = re.compile(r"wojew[oó]dztwo|voivodeship|province of|department|municipality|prefecture|oblast|canton|district|gmina|powiat|county council", re.I)


def nature_de(champ_nature, fichier):
    for nat, motif in MOTS:
        if re.search(motif, fichier, re.I):
            return nat
    return champ_nature


def wikidata(qids):
    cache = json.load(open(CACHE_WD, encoding="utf8")) if os.path.exists(CACHE_WD) else {}
    if HORS_LIGNE:
        return cache
    a_faire = [q for q in qids if q not in cache]
    for i in range(0, len(a_faire), 150):
        lot = a_faire[i:i + 150]
        q = "SELECT ?item ?p ?img WHERE { VALUES ?item { " + " ".join("wd:" + x for x in lot) + " } VALUES ?p { wdt:P41 wdt:P94 wdt:P158 } ?item ?p ?img . }"
        for essai in range(4):
            r = curl(["-H", "Accept: application/sparql-results+json", "--data-urlencode", "query=" + q, "https://query.wikidata.org/sparql"], 90).decode("utf8", "replace")
            try:
                bind = json.loads(r)["results"]["bindings"]
                break
            except Exception:
                time.sleep(20 * (essai + 1))
        else:
            raise RuntimeError("Wikidata ne répond pas : relancer plus tard")
        for x in lot:
            cache[x] = {}
        for b in bind:
            qq = b["item"]["value"].rsplit("/", 1)[1]
            p = b["p"]["value"].rsplit("/", 1)[1]
            cache[qq].setdefault(p, []).append(urllib.parse.unquote(b["img"]["value"].rsplit("/", 1)[1]))
        json.dump(cache, open(CACHE_WD, "w", encoding="utf8"), ensure_ascii=False)
        time.sleep(3)
    return cache


def infobox(titre):
    """Champs image de l'infobox (nom de champ -> fichier) pour un article Wikipédia anglais."""
    t = titre
    for _ in range(3):
        url = "https://en.wikipedia.org/w/index.php?action=raw&title=" + urllib.parse.quote(t.replace(" ", "_"))
        txt = curl([url], 60).decode("utf8", "replace")
        if "Too Many Requests" in txt[:300] or "Wikimedia Error" in txt[:600]:
            return None
        m = re.match(r"\s*#REDIRECT\s*\[\[([^\]#|]+)", txt, re.I)
        if m:
            t = m.group(1)
            continue
        break
    sortie = {}
    for ligne in txt.splitlines():
        m = re.match(r"\s*\|\s*([a-z_0-9]+)\s*=\s*(.*)", ligne, re.I)
        if not m or m.group(1).lower() not in CHAMPS:
            continue
        v = m.group(2).strip()
        f = re.search(r"\[\[\s*(?:File|Image|Fichier)\s*:\s*([^|\]]+)", v, re.I)
        nom = f.group(1) if f else (v if re.search(r"\.(svg|png|jpe?g|gif)\s*$", v, re.I) else "")
        nom = nom.strip()
        if nom and "{{" not in nom and "<" not in nom:
            sortie.setdefault(m.group(1).lower(), nom)
    return sortie


def main():
    index = json.load(open(os.path.join(DATA, "index.json"), encoding="utf8"))
    deja = json.load(open(os.path.join(DATA, "drapeaux.json"), encoding="utf8"))["parQid"]
    # États à traiter : ceux dont l'identifiant n'a AUCUNE période de drapeau (daté ou associé)
    cibles = {}
    deja_wd = json.load(open(CACHE_WD, encoding="utf8")) if os.path.exists(CACHE_WD) else {}
    for nom_i, wp, qid, _ in index["meta"]:
        # (les États déjà examinés lors d'un lancement précédent restent examinés : le résultat ne dépend pas de l'ordre des lancements)
        if qid and wp and (qid not in deja or qid in deja_wd):
            cibles.setdefault(qid, wp)
    print(len(cibles), "États sans drapeau à examiner", flush=True)
    wd = wikidata(sorted(cibles))
    wp = json.load(open(CACHE_WP, encoding="utf8")) if os.path.exists(CACHE_WP) else {}
    if not HORS_LIGNE:
        for n, (q, titre) in enumerate(sorted(cibles.items())):
            if not any(wd.get(q, {}).get(p) for p in ("P41", "P94", "P158")) or titre in wp:
                continue  # rien côté Wikidata : inutile de lire l'article
            r = None
            for essai in range(6):
                r = infobox(titre)
                if r is not None:
                    break
                print(f"  Wikipédia refuse (limite de débit) pour « {titre} », pause {30 * (essai + 1)} s", flush=True)
                time.sleep(30 * (essai + 1))
            if r is None:
                continue  # sera repris au prochain lancement
            wp[titre] = r
            if n % 25 == 0:
                json.dump(wp, open(CACHE_WP, "w", encoding="utf8"), ensure_ascii=False)
                print(f"  articles lus : {len(wp)}", flush=True)
            time.sleep(2)
        json.dump(wp, open(CACHE_WP, "w", encoding="utf8"), ensure_ascii=False)
    candidats, ambigus = [], 0
    for q, titre in sorted(cibles.items()):
        champs = wp.get(titre) or {}
        trouves = {}  # nature -> {fichier normalisé: (fichier, champ, propriété)}
        for champ, fichier in champs.items():
            prop, nat0 = CHAMPS[champ]
            if MODERNE.search(fichier):
                continue
            if norm(fichier) in {norm(x) for x in wd.get(q, {}).get(prop, [])}:  # même fichier chez Wikidata ET Wikipédia
                trouves.setdefault(nature_de(nat0, fichier), {})[norm(fichier)] = (fichier.replace(" ", "_"), champ, prop)
        if not trouves:
            continue
        meilleure = min(trouves, key=lambda n: RANG[n])
        if len(trouves[meilleure]) != 1:  # deux images pour la même nature : on ne choisit pas
            ambigus += 1
            continue
        f, champ, prop = next(iter(trouves[meilleure].values()))
        candidats.append({"qid": q, "article": titre, "fichier": f, "nature": meilleure, "champ_wikipedia": champ, "propriete_wikidata": prop})
    json.dump(candidats, open(SORTIE, "w", encoding="utf8"), ensure_ascii=False, indent=1)
    from collections import Counter
    print(len(candidats), "candidats (deux sources d'accord) ;", ambigus, "écartés car ambigus ;", dict(Counter(c["nature"] for c in candidats)))


if __name__ == "__main__":
    main()
