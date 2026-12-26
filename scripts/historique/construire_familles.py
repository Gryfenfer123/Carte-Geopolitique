#!/usr/bin/env python3
"""Construit public/data/historique/couleurs.json : la couleur de chaque entité, par FAMILLE d'États.

POURQUOI (Martin, 2026-11-12) : « un code couleur pour un empire et ses successions, c'est primordial ».
POURQUOI (Martin, 2026-12-25) : « le royaume des Francs, la IIIe République puis la Ve gardent la même base de couleur ;
  on garde des variations car il y a des changements de régime, mais on ne passe pas du orange au bleu : entre couleurs proches ».

Une UNITÉ de couleur est
  - une FAMILLE (lignée d'États, ex. Francs → France → Ve République ; familles/familles.json, avec sources), ou
  - un ENSEMBLE Cliopatria (champ « ensemble », ex. Empire britannique), ou
  - une entité seule (couleur plus discrète : pas de famille connue).

Dans une famille, TOUS les États gardent la même teinte de base ; chaque État (ou ensemble listé dans la famille) reçoit une
VARIANTE voisine : petit écart de teinte (± 10°), de clarté (± 0,055) et de saturation (voir ECARTS_*). Les variantes sont choisies
  1. pour que deux régimes successifs (ordre chronologique) se distinguent (CIBLE_SUCCESSEUR), jamais par un saut de couleur ;
  2. pour que deux États qui se touchent sur la carte au même moment se distinguent (voisins d'une autre famille : CIBLE_VOISIN).
Deux unités qui se touchent reçoivent des couleurs de base aussi éloignées que possible (coloration de graphe sur les voisinages
réels, mesurée dans l'espace OKLab sur les couleurs réellement affichées, après arrondi et écrêtage sRGB).

Seules les familles dont le statut est « source » sont utilisées (voir docs/sources/historique_familles.md).

Usage : python3 -I scripts/historique/construire_familles.py [dossier de sortie]   (après preparer_cliopatria.py ; ne touche pas aux tracés)
  CACHE_VOISINAGES=/tmp/voisinages.pkl : garde le calcul des voisinages (long, indépendant des familles) pour réessayer vite.
  TOUTES_FAMILLES=1 : essai visuel avec toutes les familles du brouillon (ne jamais publier le résultat).
"""
import importlib.util
import itertools
import json
import math
import os
import pickle
import sys
from collections import defaultdict
from functools import lru_cache

import shapely
from shapely import STRtree

ICI = os.path.dirname(os.path.abspath(__file__))
DONNEES = os.path.join(ICI, "..", "..", "public", "data", "historique")
SORTIE = sys.argv[1] if len(sys.argv) > 1 else DONNEES
ECHANTILLON = 25          # on regarde les voisinages tous les 25 ans
DISTANCE_VOISIN = 0.15    # degrés : deux territoires à moins de ça sont « voisins »
TEINTES = list(range(0, 360, 12))   # 30 teintes de base candidates
CLARTES = (0.54, 0.64, 0.74)        # trois niveaux de clarté de base (OKLCH)
CHROMA_UNITE = 0.15                 # familles et ensembles : couleurs franches
CHROMA_SEUL = 0.085                 # entités seules : plus discrètes
# Variantes à l'intérieur d'une famille : écarts autour de la couleur de base (teinte en degrés, clarté, chroma)
ECARTS_TEINTE = (-10, -5, 0, 5, 10)
ECARTS_CLARTE = (-0.055, -0.0275, 0.0, 0.0275, 0.055)
ECARTS_CHROMA = (-0.03, 0.0, 0.02)
CIBLE_SUCCESSEUR = 0.07   # distance OKLab voulue entre deux régimes qui se suivent (≈ nuance nettement visible)
ECART_SUCCESSEUR_ANS = 5  # deux États d'une famille à moins de 5 ans l'un de l'autre (ou qui coexistent) se « suivent »
CIBLE_VOISIN = 0.16       # distance voulue avec un voisin d'une autre unité
CIBLE_MEME_FAMILLE = 0.07  # distance voulue entre deux États de la même famille qui se touchent au même moment
MARGE_FAMILLE = 0.03      # une famille « mange » un peu de distance : ses variantes s'écartent de sa couleur de base
DISTANCE_DOUBLON = 0.025  # deux États d'une même famille plus proches que ça sont vus comme « de la même nuance »
MAX_ECART_TEINTE_RENDUE = 13   # degrés : la teinte AFFICHÉE d'une variante reste à ≤ 13° de celle de la base (donc ≤ 26° entre deux États
                               # d'une famille ; le test en tolère 30). Sans cela, une couleur hors gamut écrêtée par hex_de peut dériver.


def charger(nom, fichier):
    spec = importlib.util.spec_from_file_location(nom, os.path.join(ICI, fichier))
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


# ---- couleurs (OKLCH → sRGB) -------------------------------------------------------------------
def oklab_lineaire(L, a, b):
    l_ = L + 0.3963377774 * a + 0.2158037573 * b
    m_ = L - 0.1055613458 * a - 0.0638541728 * b
    s_ = L - 0.0894841775 * a - 1.2914855480 * b
    l, m, s = l_ ** 3, m_ ** 3, s_ ** 3
    return (4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
            -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
            -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s)


def gamma(x):
    x = max(0.0, min(1.0, x))
    return 12.92 * x if x <= 0.0031308 else 1.055 * x ** (1 / 2.4) - 0.055


def hex_de(L, C, h):
    a, b = C * math.cos(math.radians(h)), C * math.sin(math.radians(h))
    return "#%02x%02x%02x" % tuple(round(gamma(v) * 255) for v in oklab_lineaire(L, a, b))


@lru_cache(maxsize=None)
def lab_rendu(L, C, h):
    """OKLab de la couleur TELLE QU'ELLE S'AFFICHE (hex arrondi ; une couleur hors gamut est écrêtée par hex_de)."""
    hx = hex_de(L, C, h)
    lin = []
    for i in (1, 3, 5):
        v = int(hx[i:i + 2], 16) / 255
        lin.append(v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4)
    r, g, b = lin
    l = (0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b) ** (1 / 3)
    m = (0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b) ** (1 / 3)
    s = (0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b) ** (1 / 3)
    return (0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s,
            1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s,
            0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s)


def teinte_rendue(lab):
    """Teinte (degrés) d'une couleur OKLab telle qu'elle s'affiche."""
    return math.degrees(math.atan2(lab[2], lab[1])) % 360


def ecart_angle(a, b):
    d = abs(a - b) % 360
    return min(d, 360 - d)


def arrondi(c):
    return (round(c[0], 4), round(c[1], 4), round(c[2] % 360, 3))


def dist(lab1, lab2):
    return math.dist(lab1, lab2)


# ---- noms, ensembles ----------------------------------------------------------------------------
def sans(n):
    n = n.strip()
    return n[1:-1] if n.startswith("(") and n.endswith(")") else n


def parties(chaine):
    """« (A);(B) » → ['A', 'B'] (une entité peut appartenir à plusieurs ensembles)."""
    return [sans(p) for p in chaine.split(";") if p.strip()]


# ---- voisinages réels (même moment), indépendants des familles ------------------------------------------
def calculer_voisinages(index, lignes, etiquettes):
    lacs = charger("lacs", "lacs_completes.py")
    E = index.get("echelle", 100)
    traces = {}
    for m, (premier, n) in enumerate(index["morceaux"]):
        for k, t in enumerate(json.load(open(os.path.join(DONNEES, "geo_%03d.json" % m), encoding="utf8"))):
            traces[premier + k] = t
    cache = {}

    def geom(i):
        k = lignes[i][3]
        if k not in cache:
            cache[k] = shapely.simplify(lacs.decoder(traces[k], E), 0.02)
        return cache[k]

    poids = defaultdict(int)   # (étiquette, étiquette) → nombre d'années échantillonnées où elles se touchent
    for an in range(-700, 2025, ECHANTILLON):
        actifs = [i for i, l in enumerate(lignes) if l[1] <= an <= l[2]]
        if len(actifs) < 2:
            continue
        gs = [geom(i) for i in actifs]
        arbre = STRtree(gs)
        a, b = arbre.query(gs, predicate="dwithin", distance=DISTANCE_VOISIN)
        paires = set()
        for x, y in zip(a, b):
            if x < y:
                n1, n2 = etiquettes[actifs[x]], etiquettes[actifs[y]]
                if n1 != n2:
                    paires.add((min(n1, n2), max(n1, n2)))
        for p in paires:
            poids[p] += 1
    return dict(poids)


def main():
    index = json.load(open(os.path.join(DONNEES, "index.json"), encoding="utf8"))
    noms = index["noms"]
    lignes = index["lignes"]
    nom_ent = [sans(noms[index["meta"][l[0]][0]]) for l in lignes]
    ens_brut = [noms[l[4]] if l[4] >= 0 else "" for l in lignes]          # ensemble tel qu'écrit dans la source
    ens_ligne = [parties(e) for e in ens_brut]                            # ... et découpé (« (A);(B) » → A, B)
    # Une ligne est un État À UN MOMENT, avec l'ensemble qui est le sien à ce moment : la couleur se décide par
    # « étiquette » = État + ensemble (ex. la Suisse n'est « du Saint-Empire » que tant que Cliopatria l'y range).
    etiq_ligne = [n if not e else n + "|" + e for n, e in zip(nom_ent, ens_brut)]

    # --- familles (seulement celles qui ont leurs sources) ---
    fam_def = json.load(open(os.path.join(ICI, "familles", "familles.json"), encoding="utf8"))["familles"]
    familles = [f for f in fam_def if f.get("statut") == "source" or os.environ.get("TOUTES_FAMILLES")]
    # Règle de Martin : « rien n'est pris s'il n'est pas sourcé ». Une famille « source » doit avoir au moins une source universitaire
    # ET un ouvrage de référence, chacune avec son lien, son constat et la date où la page a été vérifiée.
    for f in familles:
        if f.get("statut") != "source":
            continue
        srcs = f.get("sources", [])
        types = [s.get("type", "") for s in srcs]
        if not any(t.startswith(("universitaire", "presse universitaire")) for t in types):
            sys.exit("Famille %s : aucune source universitaire" % f["id"])
        if not any(t.startswith("ouvrage de référence") for t in types):
            sys.exit("Famille %s : aucun ouvrage de référence" % f["id"])
        for s in srcs:
            if not (str(s.get("url", "")).startswith("http") and s.get("constat") and s.get("verifie")):
                sys.exit("Famille %s : source incomplète (lien, constat, date de vérification) : %r" % (f["id"], s.get("titre")))
    print(len(familles), "familles actives sur", len(fam_def), flush=True)
    connus = set(nom_ent) | {g for gs in ens_ligne for g in gs}
    nom_vers_fam = {}   # nom d'entité ou d'ensemble → famille
    ens_vers_fam = {}   # nom d'ensemble → famille (les entités de cet ensemble prennent la couleur de la famille)
    for f in familles:
        for m in f["membres"]:
            seul = m.startswith("=")   # « =Nom » : l'entité de ce nom seulement, pas les entités de l'ensemble du même nom
            nom = m[1:] if seul else m
            if nom not in connus:
                sys.exit("Membre inconnu dans l'index : %r (famille %s)" % (nom, f["id"]))
            if nom in nom_vers_fam:
                sys.exit("Membre dans deux familles : %r" % nom)
            nom_vers_fam[nom] = f["id"]
            if not seul:
                ens_vers_fam[nom] = f["id"]

    # --- clé de couleur et unité de chaque ligne ---
    # clé : ce qui porte UNE couleur (un État membre d'une famille, un ensemble listé dans la famille, une unité g:/e:)
    importance_ligne = [(l[5] or 0) * (l[2] - l[1] + 1) for l in lignes]
    entites = defaultdict(list)
    for i, n in enumerate(nom_ent):
        entites[n].append(i)

    def cle_de_ligne(i):
        n, gs = nom_ent[i], ens_ligne[i]
        if n in nom_vers_fam:                     # membre de la famille : sa clé, quel que soit son ensemble du moment
            return "f:%s|%s" % (nom_vers_fam[n], n)
        for g in gs:                              # sinon : l'ensemble du moment fait-il partie d'une famille ?
            if g in ens_vers_fam:
                return "f:%s|%s" % (ens_vers_fam[g], g)
        if gs:
            return "g:" + gs[0]
        return "e:" + n

    cle_etiq = {}                                 # étiquette → clé (une étiquette a toujours la même clé)
    imp_etiq = defaultdict(float)
    for i in range(len(lignes)):
        cle_etiq[etiq_ligne[i]] = cle_de_ligne(i)
        imp_etiq[etiq_ligne[i]] += importance_ligne[i]
    unite_de_cle = lambda k: k.split("|")[0]
    imp_cle, imp_unite = defaultdict(float), defaultdict(float)
    debut_ens = {}   # ensemble → première année où une de ses entités apparaît
    for i, gs in enumerate(ens_ligne):
        for g in gs:
            debut_ens[g] = min(debut_ens.get(g, 9999), lignes[i][1])
    debut_cle = {}   # clé → début de l'État (ou de l'ensemble) qui la porte : sert à ordonner les régimes d'une famille
    for i in range(len(lignes)):
        k = cle_etiq[etiq_ligne[i]]
        imp_cle[k] += importance_ligne[i]
        imp_unite[unite_de_cle(k)] += importance_ligne[i]
    for k in imp_cle:
        if k.startswith("f:"):
            nom_cle = k.split("|", 1)[1]
            debut_cle[k] = min(lignes[i][1] for i in entites[nom_cle]) if nom_cle in entites else debut_ens[nom_cle]
    print(len(imp_unite), "unités de couleur,", len(imp_cle), "clés", flush=True)

    # --- voisinages ---
    chemin_cache = os.environ.get("CACHE_VOISINAGES")
    if chemin_cache and os.path.exists(chemin_cache):
        pe = pickle.load(open(chemin_cache, "rb"))
    else:
        pe = calculer_voisinages(index, lignes, etiq_ligne)
        if chemin_cache:
            pickle.dump(pe, open(chemin_cache, "wb"))
    pk, pu = defaultdict(int), defaultdict(int)
    for (e1, e2), w in pe.items():
        k1, k2 = cle_etiq[e1], cle_etiq[e2]
        if k1 == k2:
            continue
        pk[(min(k1, k2), max(k1, k2))] += w
        u1, u2 = unite_de_cle(k1), unite_de_cle(k2)
        if u1 != u2:
            pu[(min(u1, u2), max(u1, u2))] += w
    voisins_u, voisins_k = defaultdict(dict), defaultdict(dict)
    for (a, b), w in pu.items():
        voisins_u[a][b] = voisins_u[b][a] = w
    for (a, b), w in pk.items():
        voisins_k[a][b] = voisins_k[b][a] = w
    print(len(pu), "paires d'unités voisines,", len(pk), "paires de clés voisines", flush=True)

    # --- 1. couleur de base de chaque unité (glouton, puis améliorations) ---
    candidats = [(L, h) for h in TEINTES for L in CLARTES]

    def coul_base(u, choix):
        L, h = choix
        return arrondi((L, CHROMA_SEUL if u.startswith("e:") else CHROMA_UNITE, h))

    marge = lambda u: MARGE_FAMILLE if u.startswith("f:") else 0.0
    attribue, usage = {}, defaultdict(int)

    def cout(u, choix):
        lab = lab_rendu(*coul_base(u, choix))
        pire = 9.0
        for v, w in voisins_u[u].items():
            if v in attribue:
                d = dist(lab, lab_rendu(*coul_base(v, attribue[v]))) - marge(u) - marge(v)
                pire = min(pire, d / (1 + 0.15 * math.log(w)))
        return pire - 0.002 * usage[choix]

    ordre_u = sorted(imp_unite, key=lambda u: -imp_unite[u])
    for u in ordre_u:
        attribue[u] = max(candidats, key=lambda ch: cout(u, ch))
        usage[attribue[u]] += 1
    for _ in range(3):
        for u in ordre_u:
            usage[attribue[u]] -= 1
            attribue[u] = max(candidats, key=lambda ch: cout(u, ch))
            usage[attribue[u]] += 1

    # --- 2. variante de chaque État d'une famille ---
    deviation = lambda v: (abs(v[0]) / max(ECARTS_TEINTE) + abs(v[1]) / max(ECARTS_CLARTE) + abs(v[2]) / max(ECARTS_CHROMA)) / 3
    variantes = sorted(itertools.product(ECARTS_TEINTE, ECARTS_CLARTE, ECARTS_CHROMA), key=deviation)   # (0,0,0) en premier
    fam_cles = defaultdict(list)
    for k in imp_cle:
        if k.startswith("f:"):
            fam_cles[unite_de_cle(k)].append(k)
    for u in fam_cles:
        fam_cles[u].sort(key=lambda k: (debut_cle[k], k))

    def lignes_de_cle(k):
        nom_cle = k.split("|", 1)[1]
        if nom_cle in entites:
            return [lignes[i] for i in entites[nom_cle]]
        return [lignes[i] for i in range(len(lignes)) if nom_cle in ens_ligne[i]]

    def ecart_temps(A, B):   # années entre deux États (négatif ou nul : ils coexistent)
        return min(max(a[1], b[1]) - min(a[2], b[2]) for a in A for b in B)

    suivants = {}   # clé → les autres États de sa famille qui la précèdent, la suivent ou coexistent avec elle (à ± 5 ans)
    for u, ks in fam_cles.items():
        ls = {k: lignes_de_cle(k) for k in ks}
        for k in ks:
            suivants[k] = [k2 for k2 in ks if k2 != k and ecart_temps(ls[k], ls[k2]) <= ECART_SUCCESSEUR_ANS]
    choix_var = {k: 0 for ks in fam_cles.values() for k in ks}

    def coul_cle(k, v):
        u = unite_de_cle(k)
        L0, h0 = attribue[u]
        dh, dl, dc = v
        return arrondi((L0 + dl, CHROMA_UNITE + dc, h0 + dh))

    def lab_cle(k):
        if k in choix_var:
            return lab_rendu(*coul_cle(k, variantes[choix_var[k]]))
        return lab_rendu(*coul_base(unite_de_cle(k), attribue[unite_de_cle(k)]))

    def score(k, v, voisins, autour, autres):
        lab = lab_rendu(*coul_cle(k, v))
        ub = unite_de_cle(k)
        if ecart_angle(teinte_rendue(lab), teinte_rendue(lab_rendu(*coul_base(ub, attribue[ub])))) > MAX_ECART_TEINTE_RENDUE:
            return -9.0   # la teinte affichée dériverait hors de la bande de la famille (couleur écrêtée) : variante écartée
        r = []
        for (labv, w, meme) in voisins:
            cible = CIBLE_MEME_FAMILLE if meme else CIBLE_VOISIN
            r.append(min(1.0, dist(lab, labv) / (1 + 0.15 * math.log(w)) / cible))
        for labv in autour:
            r.append(min(1.0, dist(lab, labv) / CIBLE_SUCCESSEUR))
        base = (min(r) + 0.15 * sum(r) / len(r)) if r else 1.15
        doublons = sum(1 for labv in autres if dist(lab, labv) < DISTANCE_DOUBLON)   # autre État de la famille déjà de cette nuance
        return base - 0.05 * deviation(v) - 0.03 * min(3, doublons)

    ordre_f = sorted(fam_cles, key=lambda u: -imp_unite[u])
    for _passe in range(5):
        changements = 0
        for u in ordre_f:
            ks = fam_cles[u]
            for k in ks:
                voisins = [(lab_cle(k2), w, unite_de_cle(k2) == u) for k2, w in voisins_k[k].items()]
                autour = [lab_cle(k2) for k2 in suivants[k]]
                autres = [lab_cle(k2) for k2 in ks if k2 != k]
                meilleur = max(range(len(variantes)), key=lambda i: score(k, variantes[i], voisins, autour, autres))
                if meilleur != choix_var[k]:
                    changements += 1
                    choix_var[k] = meilleur
        print("passe %d : %d variantes changées" % (_passe + 1, changements), flush=True)
        if changements == 0:
            break

    # --- bilan chiffré ---
    print("\nDistances OKLab (≈ 0,02 à peine visible ; 0,05 visible ; ≥ 0,10 nettes) :")
    pires = sorted((dist(lab_cle(a), lab_cle(b)), w, a, b) for (a, b), w in pk.items())
    print(" les plus faibles entre clés voisines (au même moment) :")
    for d, w, a, b in pires[:10]:
        print("   %.3f  (%3d éch.)  %s | %s" % (d, w, a, b))
    for u in ordre_f:
        ks = fam_cles[u]
        suite = [dist(lab_cle(a), lab_cle(b)) for a in ks for b in suivants[a] if a < b]
        etendue = max(dist(lab_cle(a), lab_cle(b)) for a in ks for b in ks) if len(ks) > 1 else 0.0
        print(" %-22s %2d États ; voisins dans le temps min %.3f moy %.3f ; étendue max %.3f" % (
            u, len(ks), min(suite, default=0), sum(suite) / len(suite) if suite else 0, etendue))

    # --- sortie ---
    def couleur_de_cle(k):
        u = unite_de_cle(k)
        if k in choix_var:
            L, C, h = coul_cle(k, variantes[choix_var[k]])
        else:
            L, C, h = coul_base(u, attribue[u])
        return [hex_de(L, C, h), hex_de(max(0.30, L - 0.24), C, h)]

    # Valeur par défaut de chaque État (nom seul) : celle de ses lignes SANS ensemble s'il en a, sinon de son ensemble principal.
    # Exception « État|ensemble » seulement quand la couleur de ce moment est différente de la valeur par défaut.
    couleurs, unite_de = {}, {}   # nom d'entité (sans parenthèses) ou « nom|ensemble brut » → [remplissage, contour] / unité
    for n, idx_l in entites.items():
        etiqs = {etiq_ligne[i] for i in idx_l}
        defaut = n if n in etiqs else max(etiqs, key=lambda e: imp_etiq[e])
        kd = cle_etiq[defaut]
        couleurs[n], unite_de[n] = couleur_de_cle(kd), unite_de_cle(kd)
        for e in etiqs:
            if e != n and cle_etiq[e] != kd:
                couleurs[e], unite_de[e] = couleur_de_cle(cle_etiq[e]), unite_de_cle(cle_etiq[e])
    etiq = {"f:" + f["id"]: f["nom"] for f in familles}
    sortie = {
        "version": 2,
        "unites": {u: etiq.get(u, u[2:]) for u in set(unite_de.values())},
        "couleurs": couleurs,
        "unite_de": unite_de,
    }
    chemin = os.path.join(SORTIE, "couleurs.json")
    with open(chemin, "w", encoding="utf8") as f:
        json.dump(sortie, f, ensure_ascii=False, separators=(",", ":"), sort_keys=True)   # ordre stable : deux exécutions donnent le même fichier
    n_fam = sum(1 for k, v in unite_de.items() if v.startswith("f:") and "|" not in k)
    print("\ncouleurs.json :", len(entites), "États dont", n_fam, "dans une famille (+", sum(1 for k in couleurs if "|" in k), "exceptions selon l'ensemble du moment ) ;",
          round(os.path.getsize(chemin) / 1024), "Ko")


if __name__ == "__main__":
    main()
