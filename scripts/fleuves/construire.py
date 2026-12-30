# Construit public/data/raw/FLEUVES_EUROPE.json : les cours d'eau d'Europe ajoutés à ceux de RIVERS.json (jamais modifié).
# Usage : python3 scripts/fleuves/construire.py <dossier contenant les deux fichiers Natural Earth 5.1.2>
#   ne_10m_rivers_europe.geojson et ne_10m_rivers_lake_centerlines.geojson (github.com/nvkelso/natural-earth-vector)
# osm.json : cours d'eau absents de Natural Earth, lus dans OpenStreetMap (ODbL) le 2026-12-30, simplifiés (~400 m).
import json, sys, os, math

ICI = os.path.dirname(__file__)
RACINE = os.path.join(ICI, "..", "..")
NE = sys.argv[1]

# Noms français usuels (convention des atlas). La donnée garde le nom d'origine ; noms_fleuves.json fait l'affichage.
FR = {
    "Tejo": "Tage", "Tajo": "Tage", "Tevere": "Tibre", "Vistula": "Vistule", "Duero": "Douro", "Maas": "Meuse",
    "Mosel": "Moselle", "Thames": "Tamise", "Dniester": "Dniestr", "Dnepr": "Dniepr", "Drau": "Drave", "Tisa": "Tisza",
    "Daugava": "Daugava", "Neman": "Niémen", "Bug": "Boug", "Zakhidnyy Buh": "Boug", "Southern Bug": "Boug méridional",
    "Seversky Donets": "Donets", "Rhone": "Rhône", "Po": "Pô", "Ebro": "Èbre", "Schelde": "Escaut", "Guadiana": "Guadiana",
    "Minho": "Minho", "Saône": "Saône", "Vltava": "Vltava", "Váh": "Váh", "Prypyat": "Pripiat", "Pripyat": "Pripiat",
    "Byarezina": "Bérézina", "Severnaya Dvina": "Dvina septentrionale", "Kama": "Kama", "Oka": "Oka", "Vyatka": "Viatka",
    "Belaya": "Belaïa", "Khoper": "Khoper", "Sura": "Soura", "Klyazma": "Kliazma", "Vychegda": "Vytchegda",
    "Vetluga": "Vetlouga", "Voronezh": "Voronej", "Medveditsa": "Medveditsa", "Manych": "Manytch", "Kuban": "Kouban",
    "Terek": "Terek", "Aras": "Araxe", "Kızılırmak": "Kizil Irmak", "Sakarya": "Sakarya", "Büyük Menderes": "Méandre",
    "Strimonas": "Struma", "Evros": "Maritsa", "Aoos": "Vjosa", "Argeș": "Argeș", "Siret": "Siret", "Prut": "Prout",
    "Mures": "Mureș", "Aare": "Aar", "Sûre": "Sûre", "Sarre": "Sarre", "Göta": "Göta älv", "Kemijoki": "Kemijoki",
    "Torne": "Torne", "Glomma": "Glomma", "Dalälven": "Dalälven", "Narva": "Narva", "Shannon": "Shannon",
    "Severn": "Severn", "Trent": "Trent", "Morava": "Morava", "Sava": "Save", "Drina": "Drina", "Elbe": "Elbe",
    "Desna": "Desna", "Sozh": "Soj", "Dyje": "Thaya", "Raab": "Raab", "Salzach": "Salzach", "Isar": "Isar",
}
# Suffisamment importants pour apparaître tôt (zoom 5), même s'ils viennent du complément détaillé.
IMPORTANTS = {"Charente", "Adour", "Somme", "Vilaine", "Aude", "Lot", "Allier", "Neckar", "Spree", "Júcar", "Segura",
              "Arno", "Adige", "Piave", "Reno", "Tay", "Neretva", "Maritsa", "Narew", "Warta", "Dnepr", "Daugava", "Glomma"}

# Noms abîmés (accents perdus) ou doublés dans Natural Earth.
CORRECTIONS = {
    "Rhne": "Rhône", "Gta": "Göta", "Klarlven": "Klarälven", "Tornelven": "Torne", "ngermanlven": "Ångermanälven",
    "Mio": "Minho", "Sane": "Saône", "Zncara": "Záncara", "Motala strm": "Motala ström", "Skelleftelven": "Skellefteälven",
    "Khopr": "Khoper", "Strymnas": "Strimonas", "Kokemaen": "Kokemäenjoki", "Kokemenjoki": "Kokemäenjoki",
    "Bistrita": "Bistrița", "Ialomita": "Ialomița", "Le gave de Pau": "Gave de Pau",
}

def segments(g):
    if not g: return []
    return [g["coordinates"]] if g["type"] == "LineString" else g["coordinates"]

def dp(pts, eps):
    if len(pts) < 3: return pts
    (x1, y1), (x2, y2) = pts[0], pts[-1]
    dx, dy = x2 - x1, y2 - y1
    n = dx * dx + dy * dy
    loin, k = 0, 0
    for j in range(1, len(pts) - 1):
        x, y = pts[j]
        u = 0 if n == 0 else max(0, min(1, ((x - x1) * dx + (y - y1) * dy) / n))
        d = math.hypot(x - x1 - u * dx, y - y1 - u * dy)
        if d > loin: loin, k = d, j
    return dp(pts[:k + 1], eps)[:-1] + dp(pts[k:], eps) if loin > eps else [pts[0], pts[-1]]

def propre(s):
    return [[round(x, 3), round(y, 3)] for x, y in dp([[c[0], c[1]] for c in s], 0.004)]

lire = lambda f: json.load(open(os.path.join(NE, f + ".geojson")))["features"]
anciens = json.load(open(os.path.join(RACINE, "public/data/raw/RIVERS.json")))
noms = json.load(open(os.path.join(RACINE, "public/data/fiches/noms_fleuves.json")))

def dans_europe(s, detaille):
    lon = sum(c[0] for c in s) / len(s)
    lat = sum(c[1] for c in s) / len(s)
    if not (-25 <= lon <= 62 and 34 <= lat <= 72): return False
    if lon > 44 and lat < 39.5: return False  # Iran et Mésopotamie
    if detaille: return True  # complément « Europe » de Natural Earth : Europe et ses abords
    return lat >= 36 and not (lon > 26 and lat < 42) and not (lon > 55 and lat < 55)

bruts = []  # (nom d'origine, nom français, zoom minimal d'après Natural Earth, détaillé, tracé)
for fichier, detaille in (("ne_10m_rivers_lake_centerlines", False), ("ne_10m_rivers_europe", True)):
    for f in lire(fichier):
        p = f["properties"]
        nom = (p.get("name") or "").strip()
        if not nom: continue  # sans nom : rien à afficher, on n'invente pas
        if nom.endswith(" lv"): nom = nom[:-3]
        nom = CORRECTIONS.get(nom, nom)
        if "Canal" in nom or "Csatorna" in nom: continue  # un canal n'est pas un cours d'eau naturel
        fr = noms.get(nom) or FR.get(nom) or nom
        for s in segments(f["geometry"]):
            if len(s) < 2 or not dans_europe(s, detaille): continue
            f2 = fr
            if fr == "Morava" and sum(c[1] for c in s) / len(s) < 45.5: f2 = "Morava (Serbie)"
            bruts.append((nom, f2, p.get("min_zoom") or 7, detaille, s))

def proche(s, ligne, seuil=0.25):
    """La moitié au moins des points de s longe-t-elle la ligne ?"""
    pres = 0
    for x, y in (c[:2] for c in s):
        if any(abs(x - a) < seuil and abs(y - b) < seuil for a, b in ligne): pres += 1
    return pres >= len(s) / 2

# Points des tracés déjà sur la carte, densifiés (ils sont très simplifiés).
def densifier(pts):
    r = []
    for (a, b), (c, d) in zip(pts, pts[1:]):
        n = max(1, int(math.hypot(c - a, d - b) / 0.1))
        r += [(a + (c - a) * i / n, b + (d - b) * i / n) for i in range(n)]
    return r + [tuple(pts[-1])]
deja = {}
for r in anciens:
    pts = r["points"]
    deja.setdefault(noms.get(r["name"], r["name"]), []).extend(densifier(pts))

# Zoom d'apparition par fleuve (le même pour tous ses tronçons).
zoom = {}
for nom, fr, mz, detaille, s in bruts:
    z = max(4, min(6, int(mz))) if not detaille else (5 if nom in IMPORTANTS else 7 if mz >= 6.5 else 6)
    zoom[fr] = min(zoom.get(fr, 9), z)

sortie, vus = [], {}
# D'abord le complément détaillé (tracé le plus fin), puis le fichier mondial là où il manque.
for nom, fr, mz, detaille, s in sorted(bruts, key=lambda b: not b[3]):
    if fr in deja and proche(s, deja[fr], 0.4): continue          # déjà affiché : on ne double pas
    if not detaille and fr in vus and proche(s, vus[fr], 0.1): continue
    vus.setdefault(fr, []).extend(densifier([c[:2] for c in s]))
    sortie.append({"name": nom if fr != "Morava (Serbie)" else fr, "scalerank": 3 if zoom[fr] <= 5 else 4, "z": zoom[fr], "points": propre(s)})

for fr, segs in json.load(open(os.path.join(ICI, "osm.json"))).items():
    for s in segs:
        sortie.append({"name": fr, "scalerank": 3 if fr in ("Oise", "Havel", "Isère", "Sambre", "Vardar") else 4, "z": 5 if fr != "Liffey" else 6, "points": s})

# Table d'affichage : on n'ajoute que les traductions qui manquent, sans toucher aux existantes.
ajouts = {r["name"]: FR[r["name"]] for r in sortie if r["name"] in FR and FR[r["name"]] != r["name"] and r["name"] not in noms}
if ajouts:
    noms.update(ajouts)
    open(os.path.join(RACINE, "public/data/fiches/noms_fleuves.json"), "w").write(json.dumps(dict(sorted(noms.items())), ensure_ascii=False, indent=1) + "\n")

sortie.sort(key=lambda r: (r["z"], r["name"]))
open(os.path.join(RACINE, "public/data/raw/FLEUVES_EUROPE.json"), "w").write(json.dumps(sortie, ensure_ascii=False, separators=(",", ":")))
import collections
cours = {noms.get(r["name"], r["name"]) for r in sortie}
print(len(sortie), "tronçons,", len(cours), "cours d'eau ; par zoom :", sorted(collections.Counter(r["z"] for r in sortie).items()), "; points :", sum(len(r["points"]) for r in sortie), "; traductions ajoutées :", len(ajouts))
print("nouveaux :", " | ".join(sorted(cours - set(deja))))
