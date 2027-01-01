"""Écrit la couche uranium : les mines EN ACTIVITÉ (demande de Martin, 2026-12-31).

Liste : Livre rouge AEN/AIEA « Uranium 2026 » (situation au 1er janvier 2025, mise à jour jusqu'à fin 2025),
complétée par l'EIA (États-Unis) et WISE (Arlit). Positions recopiées à la main (voir docs/sources/carte.md).
À relancer après usgs_diamant_uranium.py, qui réécrit uranium.json. Sans téléchargement, idempotent.
"""
import json
import pathlib

DOS = pathlib.Path(__file__).resolve().parents[2] / "public/data/raw/ressources"
P = "précise (site minier cartographié)"
A = "approximative"
I = "indicative (localité ou siège voisin de la mine)"
AUS = "Australie"
CAN = "Canada"
CHN = "Chine"
USA = "États-Unis"
IND = "Inde"
KAZ = "Kazakhstan"
NAM = "Namibie"
OUZ = "Ouzbékistan"
RUS = "Russie"

# (clé, nom, latitude, longitude, pays, région, exploitant, source de la position, précision)
MINES = [
    ("ZAF-moab", "Moab Khotsong (sous-produit de l'or)", -26.9792, 26.7815, "Afrique du Sud", "Nord-Ouest", "Harmony Gold", "wiki", A),
    ("AUS0132", "Olympic Dam (cuivre, or, uranium)", -30.44075, 136.88071, AUS, "Australie-Méridionale", "BHP", "icmm", A),
    ("AUS0294", "Four Mile", -30.13975, 139.53039, AUS, "Australie-Méridionale", "Quasar Resources", "icmm", A),
    ("honeymoon", "Honeymoon", -31.7425, 140.6632, AUS, "Australie-Méridionale", "Boss Energy", "osm", P),
    ("BRA-caetite", "Caetité (mine d'Engenho)", -13.8520, -42.2802, "Brésil", "Bahia", "INB", "osm", P),
    ("CAN0318", "McArthur River", 57.7626, -105.0508, CAN, "Saskatchewan", "Cameco, Orano", "osm", P),
    ("cigar-lake", "Cigar Lake", 58.0680, -104.5423, CAN, "Saskatchewan", "Cameco, Orano, TEPCO Resources", "osm", P),
    ("CAN-mcclean", "McClean Lake (reprise en 2025)", 58.3426, -103.8336, CAN, "Saskatchewan", "Orano", "osm", P),
    ("CHN0943", "Yining", 43.589, 80.961, CHN, "Xinjiang", "CNNC", "usgs", A),
    ("CHN0942", "Shaoguan", 24.63, 114.24, CHN, "Guangdong", "CNNC", "usgs", A),
    ("CHN-tongliao", "Tongliao (champ de Qianjiadian)", 43.7199, 122.5135, CHN, "Mongolie-Intérieure", "CNNC", "osm", I),
    ("CHN-ordos", "Ordos (gisement de Nalinggou)", 39.996, 109.206, CHN, "Mongolie-Intérieure", "CNNC", "gem", A),
    ("CHN-erenhot", "Erenhot (mine de Bayanwula)", 44.2935, 113.3448, CHN, "Mongolie-Intérieure", "CNNC", "mee", I),
    ("FIN-talvivaara", "Talvivaara (sous-produit du nickel)", 63.9764, 28.0305, "Finlande", "Kainuu", "Terrafame", "osm", P),
    ("IND-jaduguda", "Jaduguda", 22.6531, 86.3365, IND, "Jharkhand", "UCIL", "wise", A),
    ("IND-narwapahar", "Narwapahar", 22.6981, 86.272, IND, "Jharkhand", "UCIL", "wise", A),
    ("IND-bhatin", "Bhatin", 22.674, 86.3336, IND, "Jharkhand", "UCIL", "porter", I),
    ("IND-turamdih", "Turamdih", 22.7284, 86.186, IND, "Jharkhand", "UCIL", "inde", A),
    ("IND-banduhurang", "Banduhurang", 22.725, 86.177, IND, "Jharkhand", "UCIL", "inde", A),
    ("IND-bagjata", "Bagjata", 22.4686, 86.4933, IND, "Jharkhand", "UCIL", "inde", P),
    ("IND-tummalapalle", "Tummalapalle", 14.32, 78.2699, IND, "Andhra Pradesh", "UCIL", "osm", P),
    ("IRN0310", "Saghand", 32.5181, 55.585, "Iran", "Yazd", "Organisation iranienne de l'énergie atomique", "usgs", A),
    ("inkai", "Inkai", 45.3339, 67.4868, KAZ, "Turkistan", "JV Inkai (Kazatomprom 60 %, Cameco 40 %)", "osm", P),
    ("inkai-sud", "Inkai-Sud", 45.1671, 67.4965, KAZ, "Turkistan", "JV SMCC", "osm", P),
    ("akdala", "Akdala", 45.5392, 68.4874, KAZ, "Turkistan", "JV SMCC", "osm", P),
    ("karatau", "Boudenovskoïé (Karatau)", 44.755, 67.651, KAZ, "Turkistan", "Karatau LLP", "osm", P),
    ("boudenovskoie", "Boudenovskoïé (Akbastau et blocs 6-7)", 44.6794, 67.7067, KAZ, "Turkistan", "JV Akbastau, Budenovskoye LLP", "wise", A),
    ("kharasan-nord", "Kharasan-Nord (Khorasan-U)", 43.8877, 66.663, KAZ, "Kyzylorda", "JV Khorasan-U", "wise", A),
    ("baiken", "Kharasan-Nord (Baiken-U)", 43.8201, 66.876, KAZ, "Kyzylorda", "Baiken-U", "osm", P),
    ("karamouroun-nord", "Karamouroun-Nord", 44.1058, 66.7814, KAZ, "Kyzylorda", "RU-6 (Kazatomprom)", "wise", A),
    ("karamouroun-sud", "Karamouroun-Sud", 44.0049, 66.7474, KAZ, "Kyzylorda", "RU-6 (Kazatomprom)", "wise", A),
    ("irkol", "Irkol", 44.1127, 66.5751, KAZ, "Kyzylorda", "Semizbai-U", "wise", A),
    ("zhalpak", "Zhalpak", 45.9398, 68.8427, KAZ, "Turkistan", "Ortalyk", "kz", A),
    ("semyzbai", "Semyzbai", 52.9265, 72.9075, KAZ, "Akmola", "Semizbai-U", "osm", A),
    ("kanjougan", "Kanjougan", 44.0123, 68.8118, KAZ, "Turkistan", "Kazatomprom-SaUran", "wise", A),
    ("moinkum", "Moinkum", 44.2416, 68.9236, KAZ, "Turkistan", "Katco (Orano, Kazatomprom) et SaUran", "osm", P),
    ("tortkuduk", "Tortkuduk", 44.5046, 69.2007, KAZ, "Turkistan", "Katco (Orano, Kazatomprom)", "osm", P),
    ("mynkoudouk-est", "Mynkoudouk-Est", 45.6437, 68.4252, KAZ, "Turkistan", "Mining Group 6", "osm", P),
    ("mynkoudouk-centre", "Mynkoudouk-Centre", 45.5991, 68.0789, KAZ, "Turkistan", "Ortalyk", "osm", P),
    ("mynkoudouk-ouest", "Mynkoudouk-Ouest", 45.597, 67.912, KAZ, "Turkistan", "Appak", "osm", P),
    ("ouvanas", "Ouvanas", 45.2696, 68.9464, KAZ, "Turkistan", "Mining Group 6", "wise", A),
    ("zaretchnoie", "Zaretchnoïé", 42.287, 68.0102, KAZ, "Sud du Kazakhstan", "JV Zarechnoye", "wise", A),
    ("MWI0024", "Kayelekera (reprise en 2025)", -9.9878, 33.6958, "Malawi", "Karonga", "Lotus Resources", "osm", P),
    ("NAM0039", "Husab", -22.5877, 15.0249, NAM, "Erongo", "Swakop Uranium", "osm", P),
    ("NAM0037", "Langer Heinrich", -22.8118, 15.3108, NAM, "Erongo", "Paladin Energy", "osm", P),
    ("NAM0038", "Rössing", -22.481, 15.0612, NAM, "Erongo", "Rössing Uranium", "osm", P),
    ("NER0013", "Arlit (reprise par la société d'État en 2026)", 18.7762, 7.3278, "Niger", "Agadez", "TSUMCO (ex-Somaïr)", "osm", P),
    ("OUZ-uchkuduk", "Uchkuduk", 42.1332, 63.6224, OUZ, "Navoï", "Navoiyuran", "osm", P),
    ("OUZ-zafarabad", "Unité minière de Zafarabad", 40.5308, 65.0186, OUZ, "Navoï", "Navoiyuran", "osm", I),
    ("OUZ-nurabad", "Unité minière de Nurabad", 39.6093, 66.2912, OUZ, "Samarcande", "Navoiyuran", "osm", I),
    ("OUZ-lix1", "Site de lixiviation d'uranium (ouest)", 40.7531, 64.9198, OUZ, "Navoï", "Navoiyuran", "osm", P),
    ("OUZ-lix2", "Site de lixiviation d'uranium (est)", 40.7655, 64.9505, OUZ, "Navoï", "Navoiyuran", "osm", P),
    ("RUS-priargunsky", "Priargounski (Krasnokamensk)", 50.0399, 118.1866, RUS, "Transbaïkalie", "PIMCU (Rosatom)", "osm", P),
    ("RUS-dalur", "Dalur (gisements de Dalmatovo et Khokhlovo)", 55.9471, 63.03, RUS, "Kourgan", "Dalur (Rosatom)", "osm", I),
    ("RUS-khiagda", "Khiagda", 53.663, 112.7091, RUS, "Bouriatie", "Khiagda (Rosatom)", "osm", A),
    ("UKR-ingulska", "Ingoulska", 48.457, 32.3151, "Ukraine", "Kirovohrad", "VostGOK", "osm", P),
    ("UKR-novokonstantinovska", "Novokonstantinovska", 48.583, 31.7373, "Ukraine", "Kirovohrad", "VostGOK", "osm", P),
    ("USA-alta-mesa", "Alta Mesa", 26.9022, -98.315, USA, "Texas", "enCore Energy", "encore", P),
    ("USA-lost-creek", "Lost Creek", 42.13417, -107.85611, USA, "Wyoming", "Ur-Energy", "mrds", A),
    ("USA-smith-ranch", "Smith Ranch-Highland", 43.0614, -105.697, USA, "Wyoming", "Cameco", "osm", P),
    ("USA-ross", "Ross (projet Lance)", 44.5875, -104.9378, USA, "Wyoming", "Peninsula Energy", "osm", I),
    ("USA-christensen", "Willow Creek (Christensen Ranch)", 43.8458, -105.9922, USA, "Wyoming", "Uranium Energy Corp", "osm", A),
    ("USA-pinyon", "Pinyon Plain", 35.8831, -112.0963, USA, "Arizona", "Energy Fuels", "osm", P),
    ("USA-lasal", "La Sal et Pandora", 38.3078, -109.219, USA, "Utah", "Energy Fuels", "osm", P),
    ("USA-sunday", "Sunday (complexe minier)", 38.0667, -108.8, USA, "Colorado", "Western Uranium & Vanadium", "mrds", A),
]


def main():
    chemin = DOS / "uranium.json"
    anciens = {a["k"]: a for a in json.loads(chemin.read_text(encoding="utf-8"))}
    liste = []
    for cle, nom, lat, lon, pays, reg, ex, src, prec in MINES:
        vieux = anciens.get(f"uranium-{cle}", {})
        site = {"k": f"uranium-{cle}", "r": "uranium", "n": nom, "ll": [lat, lon], "pays": pays, "reg": reg,
                "type": "mine d'uranium", "autres": [], "src": f"u26-{src}", "st": "en activité", "act": True,
                "ex": ex, "prec": prec, "wiki": ""}
        if vieux.get("don"):
            site["don"] = vieux["don"]
        liste.append(site)
    chemin.write_text(json.dumps(liste, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    index = json.loads((DOS / "index.json").read_text(encoding="utf-8"))
    index["uranium"] = len(liste)
    (DOS / "index.json").write_text(json.dumps(index, separators=(",", ":")), encoding="utf-8")
    print(len(liste), "mines d'uranium")


if __name__ == "__main__":
    main()
