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
CACHE_WPFR = os.path.join(ICI, "wikipedia_fr_infobox_brut.json")
CACHE_FR = os.path.join(ICI, "wikipedia_fr_titres_brut.json")
SORTIE = os.path.join(ICI, "emblemes_candidats.json")
HORS_LIGNE = "--hors-ligne" in sys.argv

# champ de l'infobox -> (propriété Wikidata correspondante, nature de départ)
CHAMPS = {
    "image_flag": ("P41", "drapeau"), "flag": ("P41", "drapeau"), "image_flag2": ("P41", "drapeau"),
    "image_coat": ("P94", "blason"), "coat_of_arms": ("P94", "blason"), "image_coa": ("P94", "blason"), "coa": ("P94", "blason"), "image_arms": ("P94", "blason"),
    "image_symbol": ("P94", "emblème"), "symbol": ("P94", "emblème"), "image_emblem": ("P94", "emblème"), "emblem": ("P94", "emblème"),
    "image_seal": ("P158", "sceau"), "seal": ("P158", "sceau"), "image_standard": ("P41", "étendard"), "standard": ("P41", "étendard"),
}
# champs de l'infobox française (« Infobox Ancienne entité territoriale », « Infobox Pays »…)
CHAMPS_FR = {"drapeau": ("P41", "drapeau"), "image_drapeau": ("P41", "drapeau"), "blason": ("P94", "blason"), "armoiries": ("P94", "blason"), "image_armoiries": ("P94", "blason"),
             "sceau": ("P158", "sceau"), "symbole": ("P94", "emblème"), "embleme": ("P94", "emblème"), "etendard": ("P41", "étendard")}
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


def cle_champ(k):
    import unicodedata
    k = unicodedata.normalize("NFD", k.strip().lower())
    return re.sub(r"[^a-z0-9]+", "_", "".join(c for c in k if unicodedata.category(c) != "Mn")).strip("_")


def infobox(titre, langue="en"):
    """Champs image de l'infobox (nom de champ -> fichier) pour un article Wikipédia (en ou fr). None = refus de débit."""
    t = titre
    champs = CHAMPS if langue == "en" else CHAMPS_FR
    for _ in range(3):
        url = f"https://{langue}.wikipedia.org/w/index.php?action=raw&section=0&title=" + urllib.parse.quote(t.replace(" ", "_"))
        txt = curl([url], 60).decode("utf8", "replace")
        if "Too Many Requests" in txt[:300] or "Wikimedia Error" in txt[:600]:
            return None
        m = re.match(r"\s*#(?:REDIRECT|REDIRECTION)\s*\[\[([^\]#|]+)", txt, re.I)
        if m:
            t = m.group(1)
            continue
        break
    sortie = {}
    for ligne in txt.splitlines():
        m = re.match(r"\s*\|\s*([^=|]+?)\s*=\s*(.*)", ligne)
        if not m or cle_champ(m.group(1)) not in champs:
            continue
        v = m.group(2).strip()
        f = re.search(r"\[\[\s*(?:File|Image|Fichier)\s*:\s*([^|\]]+)", v, re.I)
        nom = f.group(1) if f else (v if re.search(r"\.(svg|png|jpe?g|gif)\s*$", v, re.I) else "")
        nom = nom.strip()
        if nom and "{{" not in nom and "<" not in nom:
            sortie.setdefault(cle_champ(m.group(1)), nom)
    return sortie


def titres_fr(qids):
    """Titre de l'article Wikipédia français de chaque État (liens de langue de Wikidata), avec mémoire."""
    cache = json.load(open(CACHE_FR, encoding="utf8")) if os.path.exists(CACHE_FR) else {}
    if HORS_LIGNE:
        return cache
    a_faire = [q for q in qids if q not in cache]
    for i in range(0, len(a_faire), 150):
        lot = a_faire[i:i + 150]
        q = ("SELECT ?item ?n WHERE { VALUES ?item { " + " ".join("wd:" + x for x in lot) + " } ?a schema:about ?item ; schema:isPartOf <https://fr.wikipedia.org/> ; schema:name ?n . }")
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
            cache[x] = ""
        for b in bind:
            cache[b["item"]["value"].rsplit("/", 1)[1]] = b["n"]["value"]
        json.dump(cache, open(CACHE_FR, "w", encoding="utf8"), ensure_ascii=False)
        time.sleep(3)
    return cache


def lire(titre, langue, cache, chemin, compteur):
    """Lit l'infobox d'un article (avec relances polies) et la range dans le cache ; False si refus persistant."""
    for essai in range(8):
        r = infobox(titre, langue)
        if r is not None:
            cache[titre] = r
            compteur[0] += 1
            if compteur[0] % 20 == 0:
                json.dump(cache, open(chemin, "w", encoding="utf8"), ensure_ascii=False)
                print(f"  articles lus ({langue}) : {len(cache)}", flush=True)
            time.sleep(2)
            return True
        pause = min(5 * 2 ** essai, 90)  # attente croissante : 5, 10, 20, 40, 80, 90 s
        print(f"  Wikipédia {langue} refuse (limite de débit) pour « {titre} », pause {pause} s", flush=True)
        time.sleep(pause)
    return False


def main():
    index = json.load(open(os.path.join(DATA, "index.json"), encoding="utf8"))
    deja = json.load(open(os.path.join(DATA, "drapeaux.json"), encoding="utf8"))["parQid"]
    # États déjà pourvus d'un drapeau DATÉ (période sans nature) : inutile de chercher plus
    dates = {q for q, v in deja.items() if any(len(l) <= 6 for l in v)}
    poids = {}
    for l in index["lignes"]:
        q = index["meta"][l[0]][2]
        poids[q] = poids.get(q, 0) + (l[2] - l[1] + 1)
    cibles = {}
    for nom_i, wp_, qid, _ in index["meta"]:
        if qid and wp_ and qid not in dates:
            cibles.setdefault(qid, wp_)
    ordre = sorted(cibles, key=lambda q: -poids.get(q, 0))  # les États qui durent le plus longtemps d'abord
    print(len(cibles), "États à examiner", flush=True)
    wd = wikidata(sorted(cibles))
    fr = titres_fr(sorted(cibles))
    wp = json.load(open(CACHE_WP, encoding="utf8")) if os.path.exists(CACHE_WP) else {}
    wpfr = json.load(open(CACHE_WPFR, encoding="utf8")) if os.path.exists(CACHE_WPFR) else {}
    if not HORS_LIGNE:
        c_en, c_fr = [0], [0]
        limite = int(next((a.split("=")[1] for a in sys.argv if a.startswith("--max=")), "100000"))
        faits = 0
        for q in ordre:
            if faits >= limite:
                break
            fait = False
            if cibles[q] not in wp:
                fait = lire(cibles[q], "en", wp, CACHE_WP, c_en) or fait
            if fr.get(q) and fr[q] not in wpfr:
                fait = lire(fr[q], "fr", wpfr, CACHE_WPFR, c_fr) or fait
            faits += 1 if fait else 0
        json.dump(wp, open(CACHE_WP, "w", encoding="utf8"), ensure_ascii=False)
        json.dump(wpfr, open(CACHE_WPFR, "w", encoding="utf8"), ensure_ascii=False)
    candidats, ambigus = [], 0
    for q in ordre:
        trouves = {}  # nature -> {fichier normalisé: {"fichier", "sources": {…}}}
        wd_q = {p: {norm(x) for x in v} for p, v in wd.get(q, {}).items()}
        for langue, champs_def, base in (("en", CHAMPS, wp.get(cibles[q]) or {}), ("fr", CHAMPS_FR, wpfr.get(fr.get(q, "")) or {})):
            for champ, fichier in base.items():
                prop, nat0 = champs_def[champ]
                if MODERNE.search(fichier):
                    continue
                e = trouves.setdefault(nature_de(nat0, fichier), {}).setdefault(norm(fichier), {"fichier": fichier.replace(" ", "_"), "sources": set()})
                e["sources"].add(f"{langue}.wikipedia:{champ}")
                if norm(fichier) in wd_q.get(prop, set()):
                    e["sources"].add(f"wikidata:{prop}")
        if not trouves:
            continue
        meilleure = min(trouves, key=lambda n: RANG[n])
        choix = sorted(trouves[meilleure].values(), key=lambda e: -len(e["sources"]))
        if len(choix) > 1 and len(choix[0]["sources"]) == len(choix[1]["sources"]):  # deux images à égalité : on ne choisit pas
            ambigus += 1
            continue
        e = choix[0]
        sources = sorted(e["sources"])
        candidats.append({"qid": q, "article": cibles[q], "fichier": e["fichier"], "nature": meilleure, "sources": sources,
                          "confiance": "recoupée" if len({x.split(":")[0] for x in sources}) >= 2 else "source unique"})
    json.dump(candidats, open(SORTIE, "w", encoding="utf8"), ensure_ascii=False, indent=1)
    from collections import Counter
    print(len(candidats), "candidats ;", ambigus, "écartés car ambigus ;", dict(Counter(c["nature"] for c in candidats)), dict(Counter(c["confiance"] for c in candidats)))


if __name__ == "__main__":
    main()
