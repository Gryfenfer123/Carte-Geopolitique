#!/usr/bin/env python3
"""Génère public/data/chimie/elements.json : les 118 éléments, à partir de la base « mendeleev » (MIT, version 1.4.0)
et des textes français écrits à la main (noms_fr.py, textes_1/2/3.py). Aucune valeur n'est inventée : ce que la base ne donne
pas reste vide (null) et l'interface écrit « non renseigné ». Voir docs/sources/chimie.md.
Usage : pip install mendeleev ; python3 scripts/chimie/generer.py"""
import json, os, re, sys
sys.path.insert(0, os.path.dirname(__file__))
from mendeleev import element
from noms_fr import NOMS_FR
import textes_1, textes_2, textes_3
from decouvertes import D as DECOUVERTES
from photos import P as PHOTOS
from durete import H as DURETE
from resistivite import R as RESIST
from production import P as PRODUCTION

TEXTES = {**textes_1.T, **textes_2.T, **textes_3.T}
SORTIE = os.path.join(os.path.dirname(__file__), "..", "..", "public", "data", "chimie", "elements.json")

# Éléments sans masse atomique relative standard (CIAAW) : on montre le nombre de masse de l'isotope le plus stable, entre crochets
# (convention des tableaux de l'IUPAC). Isotope retenu = le plus stable connu.
SANS_STANDARD = {43: 98, 61: 145, 84: 209, 85: 210, 86: 222, 87: 223, 88: 226, 89: 227, 93: 237, 94: 244, 95: 243, 96: 247, 97: 247,
                 98: 251, 99: 252, 100: 257, 101: 258, 102: 259, 103: 266, 104: 267, 105: 268, 106: 269, 107: 270, 108: 269,
                 109: 278, 110: 281, 111: 282, 112: 285, 113: 286, 114: 289, 115: 290, 116: 293, 117: 294, 118: 294}

ALCALINS = {3, 11, 19, 37, 55, 87}
ALCALINO_T = {4, 12, 20, 38, 56, 88}
METALLOIDES = {5, 14, 32, 33, 51, 52}
NON_METAUX = {1, 6, 7, 8, 15, 16, 34}
HALOGENES = {9, 17, 35, 53, 85, 117}
NOBLES = {2, 10, 18, 36, 54, 86, 118}
POST_TRANS = {13, 31, 49, 50, 81, 82, 83, 84, 113, 114, 115, 116}
# Éléments dont la classification est discutée ou seulement prévue (trop peu d'atomes pour la mesurer)
INCERTAIN = {84: "Le polonium est parfois classé parmi les métalloïdes.", 85: "L'astate est classé ici parmi les halogènes ; certaines sources le rangent parmi les métalloïdes ou les métaux.",
             113: "Classification prévue par le calcul : trop peu d'atomes ont été produits pour la vérifier.", 114: "Classification prévue par le calcul : trop peu d'atomes ont été produits pour la vérifier.",
             115: "Classification prévue par le calcul : trop peu d'atomes ont été produits pour la vérifier.", 116: "Classification prévue par le calcul : trop peu d'atomes ont été produits pour la vérifier.",
             117: "Classification prévue par le calcul : l'élément pourrait ne pas se comporter comme un halogène.", 118: "Classé gaz noble d'après sa place dans le tableau ; les calculs prévoient qu'il serait solide et réactif.",
             109: "Propriétés non mesurées : classification d'après sa place dans le tableau.", 110: "Propriétés non mesurées : classification d'après sa place dans le tableau.",
             111: "Propriétés non mesurées : classification d'après sa place dans le tableau.", 112: "Propriétés non mesurées : classification d'après sa place dans le tableau.",
             5: "Le bore est un métalloïde dans la plupart des classements.", 32: "Le germanium est classé métalloïde (convention la plus courante).", 33: "L'arsenic est classé métalloïde (convention la plus courante) ; il a aussi une forme métallique.",
             51: "L'antimoine est classé métalloïde (convention la plus courante).", 52: "Le tellure est classé métalloïde (convention la plus courante).",
             1: "L'hydrogène est placé au-dessus du groupe 1 par habitude, mais c'est un non-métal ; certains tableaux le placent ailleurs.",
             30: "Le zinc, le cadmium et le mercure (groupe 12) sont rangés ici parmi les métaux de transition ; au sens strict de l'IUPAC (sous-couche d incomplète), ils n'en sont pas.",
             48: "Le zinc, le cadmium et le mercure (groupe 12) sont rangés ici parmi les métaux de transition ; au sens strict de l'IUPAC (sous-couche d incomplète), ils n'en sont pas.",
             80: "Le zinc, le cadmium et le mercure (groupe 12) sont rangés ici parmi les métaux de transition ; au sens strict de l'IUPAC (sous-couche d incomplète), ils n'en sont pas."}
RADIOACTIFS = {43, 61} | set(range(84, 119))   # aucun isotope stable
ARTIFICIELS = {43, 61} | set(range(93, 119))  # (Np, Pu : traces naturelles, mais produits pour l'usage)
MAGNETISME = {24: "Antiferromagnétique jusqu'à environ 38 °C.", 26: "Ferromagnétique à température ambiante.", 27: "Ferromagnétique à température ambiante.",
              28: "Ferromagnétique à température ambiante.", 64: "Ferromagnétique en dessous d'environ 20 °C."}
RESEAUX = {"BCC": "cubique centré", "FCC": "cubique à faces centrées", "HEX": "hexagonale compacte", "DIA": "diamant", "SC": "cubique simple", "CUB": "cubique",
           "RHL": "rhomboédrique", "ORC": "orthorhombique", "TET": "tétragonale", "MCL": "monoclinique", "TRI": "triclinique"}
UNITES = {"ysec": "ys", "zsec": "zs", "asec": "as", "psec": "ps", "nsec": "ns", "usec": "µs", "msec": "ms", "sec": "s", "minute": "min", "hour": "h", "day": "j",
          "year": "ans", "kyear": "milliers d'ans", "Myear": "millions d'ans", "Gyear": "milliards d'ans", "Tyear": "mille milliards d'ans",
          "Pyear": "10^15 ans", "Eyear": "10^18 ans", "Zyear": "10^21 ans", "Yyear": "10^24 ans"}
SECONDES = {"ysec": 1e-24, "zsec": 1e-21, "asec": 1e-18, "psec": 1e-12, "nsec": 1e-9, "usec": 1e-6, "msec": 1e-3, "sec": 1, "minute": 60, "hour": 3600, "day": 86400,
            "year": 3.156e7, "kyear": 3.156e10, "Myear": 3.156e13, "Gyear": 3.156e16, "Tyear": 3.156e19, "Pyear": 3.156e22, "Eyear": 3.156e25, "Zyear": 3.156e28, "Yyear": 3.156e31}
GAZ_NOBLES_COEUR = {"[He]": "1s2", "[Ne]": "1s2 2s2 2p6", "[Ar]": "1s2 2s2 2p6 3s2 3p6", "[Kr]": "1s2 2s2 2p6 3s2 3p6 3d10 4s2 4p6 ",
                    "[Xe]": "1s2 2s2 2p6 3s2 3p6 3d10 4s2 4p6 4d10 5s2 5p6", "[Rn]": "1s2 2s2 2p6 3s2 3p6 3d10 4s2 4p6 4d10 4f14 5s2 5p6 5d10 6s2 6p6"}

def categorie(z, g):
    if z in ALCALINS: return "alcalin"
    if z in ALCALINO_T: return "alcalino-terreux"
    if z in METALLOIDES: return "metalloide"
    if z in NON_METAUX: return "non-metal"
    if z in HALOGENES: return "halogene"
    if z in NOBLES: return "gaz-noble"
    if 57 <= z <= 71: return "lanthanide"
    if 89 <= z <= 103: return "actinide"
    if z in POST_TRANS: return "post-transition"
    return "transition"

def couches(z, econf):
    """Nombre d'électrons par couche (K, L, M…) d'après la configuration électronique."""
    s = econf
    for k, v in GAZ_NOBLES_COEUR.items(): s = s.replace(k, v)
    nb = {}
    for n, l, k in re.findall(r"(\d)([spdf])(\d*)", s): nb[int(n)] = nb.get(int(n), 0) + int(k or 1)
    out = [nb.get(i, 0) for i in range(1, max(nb) + 1)] if nb else []
    return out

def etat(e, z):
    mp, bp = e.melting_point, e.boiling_point
    if z >= 104 or z in (85, 87) or mp is None: return None  # propriétés non mesurées
    if mp > 298.15: return "solide"
    if bp is not None and bp < 298.15: return "gaz"
    return "liquide"

def position(z, g, p):
    if 57 <= z <= 71: return 9, 3 + (z - 57)
    if 89 <= z <= 103: return 10, 3 + (z - 89)
    return p, g

def iso(e):
    liste = []
    for i in e.isotopes:
        t = i.half_life * SECONDES[i.half_life_unit] if (i.half_life is not None and i.half_life_unit in SECONDES) else None
        liste.append(dict(a=i.mass_number, ab=i.abundance, t=i.half_life, u=UNITES.get(i.half_life_unit), s=t, rad=bool(i.is_radioactive)))
    nat = [x for x in liste if x["ab"]]
    rad = sorted([x for x in liste if not x["ab"] and x["s"]], key=lambda x: -x["s"])[:3]
    garde = sorted(nat + [x for x in rad if x not in nat], key=lambda x: x["a"])
    return [{k: v for k, v in x.items() if k != "s" and v is not None} for x in garde]

def arrondi(x, n=4):
    """n chiffres significatifs au plus (une masse volumique de gaz, 8,2e-05, ne doit pas devenir 0)."""
    if x is None: return None
    x = float(x)
    return x if x == 0 else float(f"{x:.{n + 2}g}") if abs(x) < 1 else round(x, n)

PAYS = {"Algeria": "Algérie", "Australia": "Australie", "Belarus": "Biélorussie", "Belgium": "Belgique", "Bolivia": "Bolivie", "Brazil": "Brésil", "Canada": "Canada",
        "Chile": "Chili", "China": "Chine", "DRC": "République démocratique du Congo", "Germany": "Allemagne", "India": "Inde", "Indonesia": "Indonésie", "Israel": "Israël",
        "Japan": "Japon", "Kazakhstan": "Kazakhstan", "Kyrgzstan": "Kirghizistan", "Malaysia": "Malaisie", "Mexico": "Mexique", "Mongolia": "Mongolie", "Morocco": "Maroc",
        "Mozambique": "Mozambique", "Peru": "Pérou", "Philippines": "Philippines", "Poland": "Pologne", "Republic of Korea": "Corée du Sud", "Russia": "Russie", "Rwanda": "Rwanda",
        "South Africa": "Afrique du Sud", "Spain": "Espagne", "Tajikistan": "Tadjikistan", "Turkey": "Turquie", "USA": "États-Unis", "Zambia": "Zambie", "Zimbabwe": "Zimbabwe"}
def pays(texte):
    """« 1) China  2) Peru  3) Chile » -> liste en français (None si la base ne dit rien ou si un nom est inconnu : on n'écrit pas de travers)."""
    if not texte: return None
    noms = [x.strip().replace(" (likely)", "") for x in re.split(r"\d\)", texte) if x.strip()]
    return [PAYS[n] for n in noms] if all(n in PAYS for n in noms) else None

res = []
for z in range(1, 119):
    e = element(z)
    g = e.group_id
    if 57 <= z <= 71 or 89 <= z <= 103: g = None
    row, col = position(z, g, e.period)
    cat = categorie(z, g)
    sans = z in SANS_STANDARD
    ox = [int(x) for x in e.oxidation_states("main")]
    ei1 = (e.ionenergies or {}).get(1)
    origine, nature, usages, eco, prec = TEXTES[z]
    cond = {"metalloide": "Semi-conducteur", "non-metal": "Isolant (le carbone sous forme de graphite conduit le courant)" if z == 6 else "Isolant",
            "halogene": "Isolant", "gaz-noble": "Isolant"}.get(cat, "Bon conducteur (métal)")
    res.append(dict(
        z=z, s=e.symbol, fr=NOMS_FR[z - 1], en=e.name,
        g=g, p=e.period, row=row, col=col, bloc=e.block, cat=cat,
        m=None if sans else arrondi(e.atomic_weight, 5), mi=None if sans else e.atomic_weight_uncertainty, nm=SANS_STANDARD.get(z),
        ec=e.econf, couches=couches(z, e.econf),
        etat=etat(e, z), d=arrondi(e.density, 5) if z < 104 else None, pf=arrondi(e.melting_point, 2), pe=arrondi(e.boiling_point, 2),
        reseau=RESEAUX.get(e.lattice_structure) if e.lattice_structure else None, reseauCode=e.lattice_structure,
        cond=cond, ctherm=arrondi(e.thermal_conductivity, 3), mag=MAGNETISME.get(z),
        en_p=arrondi(e.en_pauling, 2), ox=ox, rat=arrondi(e.atomic_radius, 1), rcov=arrondi(e.covalent_radius_pyykko, 1), ei=arrondi(ei1, 4),
        radio=z in RADIOACTIFS, art=z in ARTIFICIELS,
        an=DECOUVERTES[z][0], dec=DECOUVERTES[z][1], ancien=DECOUVERTES[z][1].startswith("Connu depuis l'Antiquité"),
        croute=arrondi(e.abundance_crust, 6), mer=arrondi(e.abundance_sea, 8),
        iso=iso(e),
        prod=(dict(n=PRODUCTION[z][0], u=PRODUCTION[z][1], l=[list(x) for x in PRODUCTION[z][2]]) if z in PRODUCTION else None),
        dur=(dict(m=DURETE[z][0], v=DURETE[z][1], b=DURETE[z][2]) if z in DURETE else None), res=RESIST.get(z),
        incert=INCERTAIN.get(z),
        photo=(dict(f=PHOTOS[z][0], c=PHOTOS[z][1] + ", " + PHOTOS[z][2], l=PHOTOS[z][3]) if z in PHOTOS else None),
        origine=origine, nature=nature, usages=[dict(d=a, t=b) for a, b in usages], eco=eco, prec=prec,
    ))

os.makedirs(os.path.dirname(SORTIE), exist_ok=True)
with open(SORTIE, "w", encoding="utf-8") as f:
    json.dump(dict(version="mendeleev 1.4.0", elements=res), f, ensure_ascii=False, separators=(",", ":"))
print(len(res), "éléments,", os.path.getsize(SORTIE) // 1024, "Ko")
