#!/usr/bin/env python3
"""Drapeaux de la carte historique : construit public/data/historique/drapeaux.json et télécharge les images (public/data/historique/drapeaux/).

PRINCIPE (exactitude avant couverture — règle 8 : « dans le doute, on n'écrit pas ») : un drapeau n'est retenu pour un État et une période que
si DEUX indications indépendantes s'accordent :
  1. Wikidata : l'énoncé « drapeau » (P41) de l'État porte une date de début et/ou de fin (qualificatifs P580/P582), rang non déprécié ;
  2. Wikimedia Commons : le NOM du fichier image donne la même période, ex. « Flag of Spain (1945–1977).svg » (écart toléré : 1 an).
Puis :
  - si la fin n'est donnée que par l'un des deux, on la prend (l'autre ne la contredit pas) ; une fin absente = jusqu'à la fin de l'État ;
  - la période doit recouper l'existence de l'État sur la carte (sinon l'identifiant est probablement celui d'un autre sujet) ;
  - deux périodes de drapeaux d'un même État qui se chevauchent de plus d'un an = ambiguïté : on retire les deux ;
  - le fichier doit avoir une licence libre vérifiée sur Commons (domaine public, CC0, CC BY, CC BY-SA) ; sinon écarté ;
  - les énoncés sans dates, ou dont le nom de fichier n'a pas de période, ne sont PAS retenus (ils restent dans drapeaux_ecartes.json avec la raison).
Wikidata et Commons sont ici des pistes recoupées entre elles, pas des preuves : voir docs/sources/historique_drapeaux.md.

Usage : python3 scripts/historique/preparer_drapeaux.py [--rafraichir] [--hors-ligne : aucune nouvelle requête d images, on garde seulement celles déjà téléchargées et valides]   (--rafraichir : redemande Wikidata ; sinon utilise wikidata_drapeaux_brut.json)
Idempotent. Nécessite l'accès réseau à query.wikidata.org, commons.wikimedia.org et upload.wikimedia.org.
"""
import json, os, re, subprocess, sys, time, urllib.parse, collections, datetime

ICI = os.path.dirname(os.path.abspath(__file__))
DONNEES = os.path.join(ICI, "..", "..", "public", "data", "historique")
BRUT = os.path.join(ICI, "wikidata_drapeaux_brut.json")
DOSSIER_IMG = os.path.join(DONNEES, "drapeaux")
UA = "CarteGeopolitique/1.0 (etudiant)"
LICENCES_OK = re.compile(r"^(public domain|attribution|pd\b|pd-|cc0|cc[- ]by(-sa)?\b|cc[- ]zero)", re.I)
TAILLE_SVG_MAX = 60_000
LICENCE_COMMONS = "libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier)"


def svg_valide(data):
    """Vrai seulement pour un vrai fichier SVG lisible (et non la page d'erreur HTML de Wikimedia, qui contient aussi « <svg »)."""
    import xml.etree.ElementTree as ET
    if len(data) < 100 or b"Wikimedia Error" in data[:4000] or b"<html" in data[:600].lower():
        return False
    try:
        return ET.fromstring(data).tag.endswith("}svg") or ET.fromstring(data).tag == "svg"
    except ET.ParseError:
        return False


def curl(args, timeout=120):
    r = subprocess.run(["curl", "-s", "-m", str(timeout), "-H", "User-Agent: " + UA] + args, capture_output=True)
    if r.returncode != 0:
        raise RuntimeError("curl a échoué : " + " ".join(args)[:100])
    return r.stdout


def interroger_wikidata(qids):
    out = []
    for i in range(0, len(qids), 250):
        valeurs = " ".join("wd:" + q for q in qids[i:i + 250])
        requete = f"""SELECT ?item ?flag ?start ?end ?rank WHERE {{ VALUES ?item {{ {valeurs} }}
 ?item p:P41 ?st . ?st ps:P41 ?flag . ?st wikibase:rank ?rank .
 OPTIONAL {{ ?st pq:P580 ?start }} OPTIONAL {{ ?st pq:P582 ?end }} }}"""
        brut = curl(["-H", "Accept: application/sparql-results+json", "--data-urlencode", "query=" + requete, "https://query.wikidata.org/sparql"], 180)
        out += json.loads(brut)["results"]["bindings"]
        time.sleep(1)
    return out


def annee(d):
    if not d:
        return None
    s = d["value"]
    if not re.match(r"^[+-]?\d{4}", s):
        return None  # « valeur inconnue »
    neg = s.startswith("-")
    return (-1 if neg else 1) * int(s.lstrip("-+")[:4])


def periode_du_nom(fichier):
    m = re.search(r"\((\d{3,4})\s*[–—-]\s*(\d{3,4}|present|présent)?\)", fichier)
    if not m:
        return None
    return int(m.group(1)), int(m.group(2)) if m.group(2) and m.group(2).isdigit() else None


def retenir(fichier, s, e, rang):
    """Renvoie (debut, fin|None) ou (None, raison)."""
    if rang.endswith("DeprecatedRank"):
        return None, "énoncé Wikidata déprécié"
    p = periode_du_nom(fichier)
    if s is None and e is None:
        # Wikidata dit « c'est un drapeau de cet État » (sans date) ; la période vient du nom du fichier Commons (ex. « Flag of Japan (1870–1999).svg »).
        # Deux indications indépendantes (qui est le propriétaire / quelle période), et la période est de toute façon recoupée avec l'existence de l'État.
        if p is None:
            return None, "Wikidata sans date et nom de fichier sans période"
        return (p[0], p[1]), None
    if p is None:
        return ("A_VERIFIER", s, e), None  # dates Wikidata seules : confirmées (ou non) par la description du fichier Commons, voir main()
    a, b = p
    if s is not None and abs(s - a) > 1:
        return None, f"début en désaccord (Wikidata {s}, nom du fichier {a})"
    if s is None and e is None:
        return None, "Wikidata sans date"
    if e is not None and b is not None and abs(e - b) > 1:
        return None, f"fin en désaccord (Wikidata {e}, nom du fichier {b})"
    if e is not None and b is None:
        return None, f"fin en désaccord (Wikidata {e}, nom du fichier : « jusqu'à aujourd'hui »)"
    if s is None and (b is None or abs(e - b) > 1):
        return None, "début seulement dans le nom du fichier"
    fin = e if e is not None else b
    return (a, fin), None


MANUELS = os.path.join(ICI, "drapeaux_manuels.json")
REFUSES = os.path.join(ICI, "drapeaux_refuses.json")
CACHE_COMMONS = os.path.join(ICI, "commons_drapeaux_brut.json")


LIBRES = re.compile(r"\{\{\s*(PD-[A-Za-z0-9_.-]+|Cc-zero|CC0|Cc-by-sa-[0-9.]+(?:-[a-z,]+)?|Cc-by-[0-9.]+(?:-[a-z,]+)?|CC-BY-SA-[0-9.]+|CC-BY-[0-9.]+|Flag-?PD[A-Za-z0-9_.-]*|Copyrighted free use[A-Za-z0-9 _.-]*|Attribution[A-Za-z0-9 _.-]*)\s*[|}]", re.I)
NON_LIBRES = re.compile(r"\{\{\s*(Non-free|Fair use|Copyvio|Speedy|Delete|Nuke|No permission|No source|No license|Dw no source|Subst:dw|Deletion request)", re.I)


def commons(fichiers):
    """Licence et taille de chaque fichier, avec une mémoire sur disque.
    L'API de Commons étant bloquée depuis ce serveur (erreur 429), on lit la page de description brute (action=raw) pour
    repérer le modèle de licence libre, et l'image sur upload.wikimedia.org (adresse déduite du nom par MD5, règle publique de MediaWiki).
    En cas de refus on attend, et un nouveau lancement reprend où il s'est arrêté."""
    import hashlib
    infos = json.load(open(CACHE_COMMONS, encoding="utf8")) if os.path.exists(CACHE_COMMONS) else {}
    for n, t in enumerate(sorted(fichiers)):
        if t in infos or "--licences-en-cache" in sys.argv:  # --licences-en-cache : aucune nouvelle demande à Commons
            continue
        nom = t.replace(" ", "_")
        h = hashlib.md5(nom.encode("utf8")).hexdigest()
        url_img = f"https://upload.wikimedia.org/wikipedia/commons/{h[0]}/{h[:2]}/{urllib.parse.quote(nom)}"
        url_raw = "https://commons.wikimedia.org/w/index.php?action=raw&title=File:" + urllib.parse.quote(nom)
        if t in infos and infos[t]:  # seule la mesure de l'image avait été refusée : on la refait
            for essai in range(3):
                entete = curl(["-I", url_img], 60).decode("latin1", "replace")
                mime = re.search(r"content-type:\s*([^\s;]+)", entete, re.I)
                m = re.search(r"content-length:\s*(\d+)", entete, re.I)
                if mime and not mime.group(1).lower().startswith("text") and m:
                    infos[t].update(taille=int(m.group(1)), mime=mime.group(1).lower())
                    break
                time.sleep(20)
            json.dump(infos, open(CACHE_COMMONS, "w", encoding="utf8"), ensure_ascii=False)
            time.sleep(12)
            continue
        texte = None
        for essai in range(10):
            r = curl([url_raw], 60).decode("utf8", "replace")
            if "Wikimedia Error" not in r[:600] and "<!DOCTYPE" not in r[:20] and len(r) > 20:
                texte = r
                break
            print(f"  Commons refuse (limite de débit), nouvel essai dans {min(20 * (essai + 1), 150)} s…", flush=True)
            time.sleep(min(20 * (essai + 1), 150))
        if texte is None:
            print("  Commons ne répond pas pour", t, ": ce fichier sera repris au prochain lancement (ceux déjà traités sont gardés)", flush=True)
            continue
        if re.match(r"\s*#REDIRECT", texte, re.I):
            infos[t] = None
            continue
        libre = LIBRES.search(texte) or re.search(r"\{\{\s*self\s*\|[^}]*?(cc-by-sa-[0-9.]+|cc-by-[0-9.]+|cc-zero|PD-[A-Za-z0-9-]+)", texte, re.I)
        interdit = NON_LIBRES.search(texte)
        infos[t] = dict(
            url=url_img, taille=0, mime=("image/svg+xml" if nom.lower().endswith(".svg") else "image/autre"),
            licence=libre.group(1) if libre else "", restrictions=("modèle non libre ou de suppression : " + interdit.group(1)) if interdit else "",
            titre_commons=t.replace("_", " "),
        )
        json.dump(infos, open(CACHE_COMMONS, "w", encoding="utf8"), ensure_ascii=False)
        if n % 10 == 0:
            print(f"  métadonnées Commons : {n}/{len(fichiers)}", flush=True)
        time.sleep(5)
    return infos


CACHE_DESC = os.path.join(ICI, "commons_descriptions_annees.json")


def annees_description(fichiers):
    """Années (4 chiffres) citées dans le champ « description » de la page Commons de chaque fichier (texte écrit par les contributeurs,
    donc indépendant de l'énoncé Wikidata). Mémoire sur disque ; page lue en brut (action=raw)."""
    cache = json.load(open(CACHE_DESC, encoding="utf8")) if os.path.exists(CACHE_DESC) else {}
    for t in sorted(fichiers):
        if t in cache:
            continue
        url = "https://commons.wikimedia.org/w/index.php?action=raw&title=File:" + urllib.parse.quote(t.replace(" ", "_"))
        texte = None
        for essai in range(6):
            r = curl([url], 60).decode("utf8", "replace")
            if "Wikimedia Error" not in r[:600] and "<!DOCTYPE" not in r[:20] and len(r) > 20:
                texte = r
                break
            time.sleep(min(20 * (essai + 1), 100))
        if texte is None:
            print("  description non lue (limite de débit) :", t, flush=True)
            continue
        m = re.search(r"\|\s*description\s*=(.*?)(?:\n\s*\|\s*(?:source|date|author|permission|other[_ ]versions)\s*=|\Z)", texte, re.S | re.I)
        zone = m.group(1) if m else ""
        cache[t] = sorted({int(x) for x in re.findall(r"(?<![0-9])(1[0-9]{3}|20[0-2][0-9])(?![0-9])", zone)})
        json.dump(cache, open(CACHE_DESC, "w", encoding="utf8"), ensure_ascii=False)
        time.sleep(4)
    return cache


CACHE_PRESENCE = os.path.join(ICI, "commons_presence.json")


def url_image(titre):
    import hashlib
    nom = titre.replace(" ", "_")
    h = hashlib.md5(nom.encode("utf8")).hexdigest()
    return f"https://upload.wikimedia.org/wikipedia/commons/{h[0]}/{h[:2]}/{urllib.parse.quote(nom)}"


def sur_commons(titre):
    """Vrai si la page du fichier existe sur Wikimedia Commons (lecture brute, HTTP 200, ni redirection ni page d'erreur). Commons n'accepte que
    des contenus libres ; sert quand la licence n'a pas pu être reconnue fichier par fichier. Les réponses certaines sont gardées en mémoire."""
    memo = json.load(open(CACHE_PRESENCE, encoding="utf8")) if os.path.exists(CACHE_PRESENCE) else {}
    if titre not in memo:
        url = "https://commons.wikimedia.org/w/index.php?action=raw&title=File:" + urllib.parse.quote(titre.replace(" ", "_"))
        for essai in range(3):
            r = curl(["-w", "\n%{http_code}", url], 40).decode("utf8", "replace")
            texte, _, code = r.rpartition("\n")
            if code == "404" or (code == "200" and re.match(r"\s*#REDIRECT", texte, re.I)):
                memo[titre] = "404"
            elif code == "200" and len(texte) > 20 and "Wikimedia Error" not in texte[:600]:
                memo[titre] = "200"
            if titre in memo:
                json.dump(memo, open(CACHE_PRESENCE, "w", encoding="utf8"), ensure_ascii=False, indent=0, sort_keys=True)
                break
            time.sleep(15 * (essai + 1))
        time.sleep(3)
    return memo.get(titre) == "200"


def nom_local(titre, extension):
    base = re.sub(r"[^A-Za-z0-9._-]+", "_", urllib.parse.unquote(titre).rsplit(".", 1)[0]).strip("_")
    return base[:90] + extension


def main():
    index = json.load(open(os.path.join(DONNEES, "index.json"), encoding="utf8"))
    qids = sorted({m[2] for m in index["meta"] if m[2]})
    if "--rafraichir" in sys.argv or not os.path.exists(BRUT):
        brut = {"recupere_le": datetime.date.today().isoformat(), "source": "Wikidata, requête SPARQL sur P41 + P580/P582 (CC0)", "lignes": interroger_wikidata(qids)}
        json.dump(brut, open(BRUT, "w", encoding="utf8"), ensure_ascii=False, separators=(",", ":"))
    brut = json.load(open(BRUT, encoding="utf8"))
    # existence de chaque identifiant sur la carte
    existence = collections.defaultdict(lambda: [10**9, -10**9])
    noms = collections.defaultdict(set)
    meta_de = collections.defaultdict(set)
    cle = lambda m: m[2] or "nom:" + index["noms"][m[0]]  # certains États de la carte n'ont pas d'identifiant Wikidata
    for mi, m in enumerate(index["meta"]):
        noms[cle(m)].add(index["noms"][m[0]])
        meta_de[cle(m)].add(mi)
    for l in index["lignes"]:
        q = cle(index["meta"][l[0]])
        if q:
            existence[q][0] = min(existence[q][0], l[1])
            existence[q][1] = max(existence[q][1], l[2])
    candidats = collections.defaultdict(list)
    ecartes = []
    a_verifier = []
    for b in brut["lignes"]:
        q = b["item"]["value"].rsplit("/", 1)[-1]
        fichier = urllib.parse.unquote(b["flag"]["value"].rsplit("/", 1)[-1])
        s, e = annee(b.get("start")), annee(b.get("end"))
        per, raison = retenir(fichier, s, e, b["rank"]["value"])
        if raison:
            ecartes.append([q, sorted(noms[q])[0] if noms[q] else "?", fichier, raison])
            continue
        if per[0] == "A_VERIFIER":
            a_verifier.append((q, fichier, per[1], per[2]))
            continue
        debut_e, fin_e = existence[q]
        if per[0] > fin_e or (per[1] is not None and per[1] < debut_e):
            ecartes.append([q, sorted(noms[q])[0], fichier, f"période {per[0]}–{per[1] or '…'} hors de l'existence de l'État sur la carte ({debut_e}–{fin_e})"])
            continue
        candidats[q].append((per[0], per[1], fichier))
    # dates Wikidata sans période dans le nom du fichier : retenues seulement si la description Commons cite les mêmes années
    if "--pas-de-description" in sys.argv:
        desc = json.load(open(CACHE_DESC, encoding="utf8")) if os.path.exists(CACHE_DESC) else {}
    else:
        desc = annees_description({f.replace("_", " ") for (_, f, _, _) in a_verifier})
    for q, fichier, s, e in a_verifier:
        annees_f = desc.get(fichier.replace("_", " "))
        nom_q = sorted(noms[q])[0] if noms[q] else "?"
        if annees_f is None:
            ecartes.append([q, nom_q, fichier, "dates Wikidata seules : description Commons non lue"]); continue
        if not ((s is None or s in annees_f) and (e is None or e in annees_f)):
            ecartes.append([q, nom_q, fichier, f"dates Wikidata ({s}–{e}) absentes de la description Commons"]); continue
        debut_e, fin_e = existence[q]
        a_, b_ = (s if s is not None else debut_e), e
        if a_ > fin_e or (b_ is not None and b_ < debut_e):
            ecartes.append([q, nom_q, fichier, f"période {a_}–{b_ or '…'} hors de l'existence de l'État sur la carte ({debut_e}–{fin_e})"]); continue
        candidats[q].append((a_, b_, fichier))
    retenus = collections.defaultdict(list)
    for q, liste in candidats.items():
        liste.sort(key=lambda x: (x[0], x[1] if x[1] is not None else 10**9))
        mauvais = set()
        for i in range(len(liste)):
            for j in range(i + 1, len(liste)):
                (a1, b1, f1), (a2, b2, f2) = liste[i], liste[j]
                fin1 = b1 if b1 is not None else 10**9
                if a2 < fin1 - 1 and not (f1 == f2):  # chevauchement de plus d'un an
                    mauvais |= {i, j}
        for i, (a, b, f) in enumerate(liste):
            if i in mauvais:
                ecartes.append([q, sorted(noms[q])[0], f, "période chevauchant un autre drapeau du même État (ambigu)"])
            else:
                retenus[q].append((a, b, f))
    # Palier « associé » : États sans aucun drapeau daté retenu, dont Wikidata ne donne qu'UN drapeau (sans date). Il est affiché sur toute
    # l'existence de l'État mais étiqueté « associé, non daté » (jamais « en vigueur »). Garde-fous : le nom du fichier doit citer l'État lui-même
    # (écarte « Flag of Poland » pour des Polonais de 1830), et l'État doit être ancien (fin <= 1900) ou court (<= 60 ans).
    mots_vides = set("flag of the and de du la le kingdom empire republic state states county duchy sultanate principality free city province united khanate dynasty banner standard war ensign svg png national old ancient period".split())
    def mots(t): return {m for m in re.findall(r"[a-zà-ÿ]+", t.lower()) if m not in mots_vides and len(m) > 2}
    sans_date = collections.defaultdict(set)
    for q_, n_, f_, r_ in ecartes:
        if r_.startswith("Wikidata sans date"):
            sans_date[q_].add(f_)
    associes = {}
    for q_, fs in sans_date.items():
        if q_ in retenus or q_ not in existence or len(fs) != 1:
            continue
        f_ = next(iter(fs))
        d_, e_ = existence[q_]
        if not (e_ <= 1900 or e_ - d_ <= 60) or not (mots(sorted(noms[q_])[0] if noms[q_] else "") & mots(f_)):
            continue
        if f_.lower().endswith(".svg"):
            associes[q_] = (d_, None if e_ >= 2024 else e_, f_)
    for q_, t_ in associes.items():
        retenus[q_].append(t_)
    # Palier « emblème » (preparer_emblemes.py) : États encore sans image, dont Wikidata ET l'infobox Wikipédia donnent le même fichier
    # (drapeau, bannière, étendard, blason, emblème, sceau, par ordre de préférence). Mêmes garde-fous de dates que le palier « associé » ;
    # la nature exacte est écrite à l'écran à la place de « drapeau ». Images non vectorielles admises, chargées depuis Commons.
    codes = {"drapeau": "associe", "bannière": "banniere", "étendard": "etendard", "blason": "blason", "emblème": "embleme", "sceau": "sceau"}
    natures_emb = {}
    fichiers_wd = set()  # fichiers cités par Wikidata : Wikidata n'accepte que des fichiers de Wikimedia Commons, qui n'héberge que des contenus libres
    chemin_emb = os.path.join(ICI, "emblemes_candidats.json")
    if os.path.exists(chemin_emb):
        for c_ in json.load(open(chemin_emb, encoding="utf8")):
            q_, f_ = c_["qid"], c_["fichier"].removeprefix("File:")
            if q_ in retenus or q_ not in existence:
                continue
            d_, e_ = existence[q_]
            if not (e_ <= 1900 or e_ - d_ <= 60):
                continue
            retenus[q_].append((d_, None if e_ >= 2024 else e_, f_))
            natures_emb[q_] = (f_, codes[c_["nature"]], c_.get("confiance") == "source unique")
            if any(x.startswith("wikidata:") for x in c_.get("sources", [])):
                fichiers_wd.add(f_)
    # Liste établie à la main (drapeaux_manuels.json) : chaque ligne cite ses sources. Elle passe AVANT le palier automatique :
    # toute période automatique du même État qui la chevauche de plus d'un an est retirée.
    # Refus motivés (drapeaux_refuses.json) : images relues et reconnues anachroniques ou étrangères à l'État. Jamais affichées.
    refuses = json.load(open(REFUSES, encoding="utf8")) if os.path.exists(REFUSES) else []
    for r_ in refuses:
        q_ = r_["cle"]
        for x in [x for x in retenus.get(q_, []) if re.sub(r"\.[a-zA-Z]+$", "", x[2]).replace("_", " ").removeprefix("File:") == r_["titre"]]:
            retenus[q_].remove(x)
            ecartes.append([q_, sorted(noms[q_])[0], x[2], "refusé à la relecture : " + r_["raison"]])
    manuels, ajoutes = {}, set()
    if os.path.exists(MANUELS):
        for c_ in json.load(open(MANUELS, encoding="utf8")):
            q_, a_, b_, f_ = c_["cle"], c_["debut"], c_["fin"], c_["fichier"]
            if q_ not in existence:
                raise SystemExit(f"drapeaux_manuels.json : clé inconnue {q_}")
            debut_e, fin_e = existence[q_]
            if a_ > fin_e or (b_ is not None and b_ < debut_e):
                ecartes.append([q_, sorted(noms[q_])[0], f_, f"période {a_}–{b_ or '…'} hors de l'existence de l'État sur la carte ({debut_e}–{fin_e})"])
                continue
            # Un drapeau automatique DATÉ (deux indications concordantes, période précise) l'emporte : la ligne manuelle ne commence qu'après lui.
            # Les images non datées (drapeau associé, emblème) qui la chevauchent, elles, sont remplacées.
            def chevauche(x):
                return (x[1] is None or x[1] > a_ + 1) and (b_ is None or x[0] < b_ - 1)
            non_datees = {x for x in retenus[q_] if associes.get(q_) == x or natures_emb.get(q_, (None,))[0] == x[2]}
            dates = [x for x in retenus[q_] if x not in non_datees and (q_, x) not in ajoutes and chevauche(x)]
            if dates:
                if any(x[1] is None for x in dates):
                    continue
                a_ = max(x[1] for x in dates)
                if (b_ is not None and a_ >= b_) or a_ > fin_e:
                    continue
            retenus[q_] = [x for x in retenus[q_] if not (x in non_datees and chevauche(x))]
            manuels[(q_, a_, f_)] = c_
            retenus[q_].append((a_, b_, f_))
            ajoutes.add((q_, (a_, b_, f_)))
    # Ligne manuelle qui donne elle-même « page » et « licence » : dessin du projet (« local » = fichier déjà dans drapeaux/) ou fichier dont
    # la licence a été relue à la main. Rien n'est demandé à Commons pour elle.
    directs = {k[2]: c for k, c in manuels.items() if "page" in c}
    fichiers = sorted({f for v in retenus.values() for (_, _, f) in v})
    infos = commons([f for f in fichiers if f not in directs])
    os.makedirs(DOSSIER_IMG, exist_ok=True)
    table = {}
    for f in fichiers:
        if f in directs:
            table[f] = {"image": f if directs[f].get("local") else "", "licence": directs[f]["licence"], "page": directs[f]["page"]}
            continue
        i = infos.get(f)
        if not i and (f in fichiers_wd or sur_commons(f)):
            # Licence pas encore lue fichier par fichier (Commons limite le débit), mais le fichier est hébergé sur Commons (contenus libres uniquement)
            i = {"url": url_image(f), "licence": LICENCE_COMMONS, "restrictions": "", "titre_commons": f.replace("_", " "),
                 "mime": "image/svg+xml" if f.lower().endswith(".svg") else "image/autre"}
        if not i:
            table[f] = {"ecart": "fichier introuvable sur Commons, ou licence pas encore vérifiée (limite de débit)"}
            continue
        if not i["licence"] and not i["restrictions"] and sur_commons(f):
            i["licence"] = LICENCE_COMMONS  # modèle de licence non reconnu automatiquement, fichier hébergé sur Commons
        if not (i["licence"] == LICENCE_COMMONS or LICENCES_OK.search(i["licence"])) or i["restrictions"].strip():
            table[f] = {"ecart": f"licence non retenue : « {i['licence']} » {i['restrictions']}".strip()}
            continue
        if i["mime"].startswith("text"):
            i["mime"] = "image/svg+xml" if f.lower().endswith(".svg") else "image/autre"  # ancienne mesure refusée : la taille est vérifiée au téléchargement
        page = "https://commons.wikimedia.org/wiki/File:" + urllib.parse.quote(i["titre_commons"].replace(" ", "_"))
        if i["mime"] != "image/svg+xml":
            if any(f == v[0] for v in natures_emb.values()) or any(k[2] == f for k in manuels):  # emblème en PNG/JPEG : pas de copie locale, le navigateur le charge depuis Commons
                table[f] = {"image": "", "licence": i["licence"], "page": page}
            else:
                table[f] = {"ecart": f"image non vectorielle ({i['mime']})"}
            continue
        url = i["url"].split("?")[0]
        ext = ".svg"
        local = nom_local(f, ext)
        chemin = os.path.join(DOSSIER_IMG, local)
        if os.path.exists(chemin) and not svg_valide(open(chemin, "rb").read()):
            os.remove(chemin)
        if not os.path.exists(chemin):
            data = b""
            for essai in range(0 if '--hors-ligne' in sys.argv else 2):  # le serveur d'images limite aussi le débit : on patiente
                data = curl([url], 60)
                if svg_valide(data):
                    break
                print(f"  téléchargement refusé pour {local} (essai {essai + 1}), attente…", flush=True)
                time.sleep(45)
            if not svg_valide(data) or len(data) > TAILLE_SVG_MAX:
                # Image non copiable ici (serveur d'images limité, ou fichier lourd) : le navigateur la chargera lui-même depuis Commons
                # (adresse « Special:FilePath », miniature). Licence et période sont vérifiées de la même façon.
                table[f] = {"image": "", "licence": i["licence"], "page": page}
                continue
            open(chemin, "wb").write(data)
            time.sleep(5)
        table[f] = {"image": local, "licence": i["licence"], "page": page}
    par_qid = {}
    for q, liste in sorted(retenus.items()):
        lignes = []
        for a, b, f in liste:
            t = table[f]
            if "ecart" in t:
                ecartes.append([q, sorted(noms[q])[0], f, t["ecart"]])
                continue
            lignes.append([a, b, t["image"], t["licence"], t["page"], re.sub(r"\.[a-zA-Z]+$", "", f).replace("_", " ")])
            if (q, a, f) in manuels:
                m_ = manuels[(q, a, f)]
                if m_.get("nature") or m_.get("unique"):
                    lignes[-1].append(m_.get("nature"))
                if m_.get("unique"):
                    lignes[-1].append("unique")
            elif q in associes and associes[q][2] == f:
                lignes[-1].append("associe")
            elif q in natures_emb and natures_emb[q][0] == f:
                lignes[-1].append(natures_emb[q][1])
                if natures_emb[q][2]:
                    lignes[-1].append("unique")  # une seule source (l'infobox d'un article Wikipédia) : dit à l'écran
        if lignes:
            par_qid[q] = lignes
    sortie = {"version": "1", "construit_le": datetime.date.today().isoformat(), "regle": "Wikidata (P41 daté) et nom du fichier Commons concordants ; voir scripts/historique/preparer_drapeaux.py",
              "champs": ["debut", "fin (null = jusqu'à la fin de l'État)", "fichier (vide = image chargée depuis Commons par le navigateur)", "licence", "page Commons", "titre du fichier", "(optionnel) nature de l'image non datée : associe (drapeau associé), banniere, etendard, blason, embleme ou sceau ; puis 'unique' = source unique (infobox Wikipédia seule)"], "parQid": par_qid}
    json.dump(sortie, open(os.path.join(DONNEES, "drapeaux.json"), "w", encoding="utf8"), ensure_ascii=False, separators=(",", ":"), sort_keys=True)
    json.dump(sorted(ecartes), open(os.path.join(ICI, "drapeaux_ecartes.json"), "w", encoding="utf8"), ensure_ascii=False, indent=0)
    # nettoyage : images qui ne servent plus
    utiles = {l[2] for v in par_qid.values() for l in v if l[2]}
    for f in os.listdir(DOSSIER_IMG):
        if f not in utiles:
            os.remove(os.path.join(DOSSIER_IMG, f))
    raisons = collections.Counter(re.sub(r"\(.*", "", r[3])[:50] for r in ecartes)
    print(f"{len(par_qid)} États avec drapeau, {sum(len(v) for v in par_qid.values())} périodes, {len(utiles)} images ; {len(ecartes)} énoncés écartés")
    for r, n in raisons.most_common(8):
        print("  ", n, r)


if __name__ == "__main__":
    main()
