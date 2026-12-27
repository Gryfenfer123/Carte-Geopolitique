"""Construit public/data/raw/VILLES.json à partir de l'ONU (WUP 2025, fichier F21).

Une seule définition pour toutes les villes : le « degré d'urbanisation » (ensemble continu
d'au moins 50 000 habitants à 1 500 hab./km² ou plus). Noms français : Natural Earth, quand la
correspondance est sûre ; sinon le nom de l'ONU.

Usage : python3 -I scripts/carte/gen_villes.py F21.xlsx ne_10m_populated_places.geojson sortie.json
"""
import json, math, sys, unicodedata
import openpyxl

f21, ne, sortie = sys.argv[1:4]
ws = openpyxl.load_workbook(f21, read_only=True)["Data"]
lignes = ws.iter_rows(values_only=True)
tete = list(next(lignes))
col = {n: i for i, n in enumerate(tete)}
villes = []
for r in lignes:
    p25 = r[col["2025"]] if "2025" in col else r[col[2025]]
    if not isinstance(p25, (int, float)):
        continue
    p00 = r[col["2000"]] if "2000" in col else r[col[2000]]
    villes.append({"n": r[col["City_Name"]].strip(), "iso": r[col["ISO3_Code"]], "cap": int(r[col["Capital"]] or 0),
                   "lon": r[col["PWCent_Longitude"]], "lat": r[col["PWCent_Latitude"]], "p": p25,
                   "p00": p00 if isinstance(p00, (int, float)) else None})
villes.sort(key=lambda v: -v["p"])
pays = {}
for i, v in enumerate(villes):
    v["rm"] = i + 1
    pays[v["iso"]] = pays.get(v["iso"], 0) + 1
    v["rp"] = pays[v["iso"]]
# On garde les villes d'au moins 300 000 habitants, et les 5 premières de chaque pays.
villes = [v for v in villes if v["p"] >= 300 or v["rp"] <= 5]

def plat(s):
    return "".join(c for c in unicodedata.normalize("NFD", s or "") if c.isalnum()).lower()

lieux = [(f["geometry"]["coordinates"], f["properties"]) for f in json.load(open(ne))["features"]]
traduits = 0
for v in villes:
    cible = plat(v["n"])
    for (lon, lat), p in lieux:
        if abs(lat - v["lat"]) > 0.7 or abs(lon - v["lon"]) > 0.7:
            continue
        noms = {plat(p.get(k)) for k in ("NAME", "NAMEASCII", "NAME_EN", "NAME_FR", "NAMEALT")}
        if cible in noms and p.get("NAME_FR"):
            v["n"] = p["NAME_FR"]; traduits += 1
            break

FRANCAIS = [
    ('Tōkyō', 'Tokyo'),
    ('Al-Qahirah', 'Le Caire'),
    ('Krung Thep', 'Bangkok'),
    ('Ciudad de México', 'Mexico'),
    ('Moskva', 'Moscou'),
    ('Tehrān', 'Téhéran'),
    ('Ar-Riyā', 'Riyad'),
    ('Al-Khar', 'Khartoum'),
    ('Ādīs', 'Addis-Abeba'),
    ('Ammān', 'Amman'),
    ('Baghdād', 'Bagdad'),
    ('Kābul', 'Kaboul'),
    ('Hà Nội', 'Hanoï'),
    ('Tamar (', 'Hong Kong'),
    ('Muqdisho', 'Mogadiscio'),
    ('Dimashq', 'Damas'),
    ('Al Kuwayt', 'Koweït'),
    ("Şan'", 'Sanaa'),
    ('Toshkent', 'Tachkent'),
    ('El Djaza', 'Alger'),
    ('Athína', 'Athènes'),
    ("P'yŏng", 'Pyongyang'),
    ('Coyah', 'Conakry'),
    ('Kyiv', 'Kiev'),
    ('Roma (', 'Rome'),
    ('Phnum', 'Phnom Penh'),
    ('Ad-Dawhah', 'Doha'),
    ('Wien', 'Vienne'),
    ('Bakı', 'Bakou'),
    ('Lisboa', 'Lisbonne'),
    ('București', 'Bucarest'),
    ('Warszawa', 'Varsovie'),
    ('Bayrūt', 'Beyrouth'),
    ('La Habana', 'La Havane'),
    ('Al-Man', 'Manama'),
    ('Ciudad de Panamá', 'Panama'),
    ('Bruxelles (', 'Bruxelles'),
    ('Ţarābulus', 'Tripoli'),
    ('København', 'Copenhague'),
    ('Aşgabat', 'Achgabat'),
    ('Praha', 'Prague'),
    ('Beograd', 'Belgrade'),
    ('Al-Quds', 'Jérusalem-Est'),
    ('Abū', 'Abou Dabi'),
    ('Helsinki (', 'Helsinki'),
    ('Tiranë', 'Tirana'),
    ('Masqąt', 'Mascate'),
    ('Aden (', 'Aden'),
    ('Lefkosia', 'Nicosie'),
    ('Viangchan', 'Vientiane'),
    ('Prishtina', 'Pristina'),
    ('Berne (', 'Berne'),
    ('Laayoune', 'Laâyoune'),
]
# Forme française des noms que l'ONU donne en translittération (traduction de Claude).
for v in villes:
    v["n"] = next((f for c, f in FRANCAIS if v["n"].startswith(c)), v["n"])

sortie_liste = [[v["n"], v["iso"], round(v["lon"], 3), round(v["lat"], 3), round(v["p"]),
                 round(v["p00"]) if v["p00"] else 0, v["cap"], v["rm"], v["rp"]] for v in villes]
json.dump(sortie_liste, open(sortie, "w"), ensure_ascii=False, separators=(",", ":"))
print(len(sortie_liste), "villes,", traduits, "noms Natural Earth")
for v in villes[:30]:
    print(v["rm"], v["n"], v["iso"], round(v["p"]), v["cap"], end=" | ")
