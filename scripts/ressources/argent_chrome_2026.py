"""Complète l'argent, le chrome, le tungstène et le phosphate avec des mines citées par l'USGS (Minerals Yearbook 2024) et absentes de l'ICMM.

La liste des mines (identifiant MYB, exploitant) vient de l'USGS ; la position est celle du même site dans une autre
couche déjà sourcée (ICMM, USGS 2017) ou un tracé d'OpenStreetMap. Correspondances relues à la main.
À relancer après icmm.py. Sans téléchargement, idempotent. Sources : docs/sources/carte.md.
"""
import json
from pathlib import Path

DOS = Path(__file__).resolve().parents[2] / "public/data/raw/ressources"

# (identifiant MYB, clé du point dont on reprend la position, exploitant selon l'USGS)
ARGENT = [
    ('AUS0126', 'cuivre-ICMM06467', 'MMG Ltd.'),
    ('AUS0212', 'plomb-ICMM08165', 'MMG Ltd.'),
    ('AUS0209', 'plomb-ICMM21588', 'Perilya Ltd.'),
    ('BOL0041', 'plomb-ICMM01182', 'COMIBOL-SMI Joint Venture'),
    ('BOL0043', 'zinc-ICMM01091', 'Empresa Minera Colquiri'),
    ('BOL0045', 'indium-u1943', 'Sinchi Wayra S.A.'),
    ('BIH0042', 'plomb-ICMM05779', 'DPM Metals Inc.'),
    ('BWA0006', 'cuivre-ICMM13592', 'Khoemacau Copper Mining (Pty.) Ltd.'),
    ('BWA0019', 'cuivre-ICMM22700', 'Sandfire Resources Ltd.'),
    ('BGR0024', 'cuivre-ICMM13380', 'DPM Chelopech EAD'),
    ('CAN0067', 'cuivre-ICMM05510', 'Glencore plc'),
    ('HND0004', 'plomb-ICMM01843', 'American Pacific Honduras S.A. de C.V.'),
    ('CHL0019', 'cuivre-ICMM07932', 'Corporación Nacional del Cobre (CODELCO)'),
    ('CHL0021', 'cuivre-ICMM01683', 'Antofagasta Minerals S.A.'),
    ('CHL0023', 'cuivre-ICMM22684', 'Compañía Minera Doña Inés de Collahuasi SCM'),
    ('CHL0026', 'cuivre-ICMM01705', 'Anglo American Sur S.A.'),
    ('CHL0034', 'cuivre-ICMM01372', 'Corporación Nacional del Cobre (CODELCO)'),
    ('CHL0036', 'cuivre-ICMM01369', 'Corporación Nacional del Cobre (CODELCO)'),
    ('CHL0037', 'rhenium-u1917', 'Corporación Nacional del Cobre (CODELCO)'),
    ('CHL0038', 'cuivre-ICMM01469', 'Corporación Nacional del Cobre (CODELCO)'),
    ('CHL0041', 'cuivre-ICMM01433', 'Minera Escondida Ltda.'),
    ('CHL0080', 'cuivre-ICMM14021', 'Sociedad Minera Pacifico de Sur SPA'),
    ('CHN1036', 'cuivre-ICMM13309', 'Zijin Mining (Group) Co. Ltd. (ZGC)'),
    ('CHN1044', 'cuivre-ICMM15123', 'Jiangxi Copper Co. Ltd.'),
    ('CHN1045', 'cuivre-ICMM14331', 'Jiangxi Copper Co. Ltd.'),
    ('CHN1046', 'cuivre-ICMM13924', 'Jiangxi Copper Co. Ltd.'),
    ('CHN1053', 'cuivre-ICMM14743', 'China Daye Non-Ferrous Metals Mining Ltd.'),
    ('CHN1074', 'rhenium-u2129', 'Zijin Mining (Group) Co. Ltd. (ZGC)'),
    ('ECU0006', 'cuivre-ICMM13665', 'EcuaCorriente S.A.'),
    ('ERI0002', 'cuivre-ICMM13335', 'Bisha Mining Share Co.'),
    ('IND0811', 'plomb-ICMM08375', 'Hindustan Zinc Ltd. (HZL)'),
    ('IND0812', 'gallium-u969', 'Hindustan Zinc Ltd. (HZL)'),
    ('IND0813', 'plomb-ICMM08714', 'Hindustan Zinc Ltd. (HZL)'),
    ('IND1009', 'gallium-u891', 'Hindustan Zinc Ltd. (HZL)'),
    ('IDN0048', 'cuivre-ICMM07983', 'PT Amman Mineral Nusa Tenggara'),
    ('IDN0086', 'cuivre-ICMM08888', 'PT Merdeka Copper Gold Tbk'),
    ('KAZ0078', 'cuivre-ICMM07909', 'KAZ Minerals International DMCC'),
    ('KAZ0079', 'cuivre-ICMM08032', 'KAZ Minerals International DMCC'),
    ('KAZ0147', 'plomb-ICMM06900', 'Kazzinc Ltd.'),
    ('KAZ0211', 'cuivre-ICMM13598', 'Altay Polymetalls LLP'),
    ('KGZ0015', 'cuivre-ICMM08033', 'KAZ Minerals International DMCC'),
    ('KGZ0019', 'or-ICMM14492', 'Makmal Gold Co. LLC'),
    ('LAO0021', 'cuivre-ICMM15104', 'Phu Bia Mining Ltd.'),
    ('MEX0159', 'cuivre-ICMM08325', 'Industrial Minera México S.A. de C.V. (IMMSA)'),
    ('MEX0160', 'plomb-ICMM08326', 'Industrial Minera México S.A. de C.V. (IMMSA)'),
    ('MEX0161', 'cuivre-ICMM08327', 'Industrial Minera México S.A. de C.V. (IMMSA)'),
    ('MEX0165', 'cuivre-ICMM07912', 'Pan American Silver Corp.'),
    ('NAM0024', 'plomb-ICMM07867', 'Rosh Pinah Zinc Corp. (Pty.) Ltd.'),
    ('MKD0009', 'cuivre-ICMM05865', 'Solway Investment Group GmbH'),
    ('PNG0004', 'cuivre-ICMM13572', 'K92 Mining Inc.'),
    ('PNG0005', 'cuivre-ICMM06145', 'Ok Tedi Mining Ltd.'),
    ('PER0020', 'cuivre-ICMM00538', 'Compañía Minera Antamina S.A.'),
    ('PHL0035', 'cuivre-ICMM06110', 'Carmen Copper Corp.'),
    ('PHL0036', 'cuivre-ICMM06083', 'Lepanto Consolidated Mining Co.'),
    ('PHL0037', 'cuivre-ICMM08148', 'OceanaGold (Philippines) Inc.'),
    ('PHL0038', 'cuivre-ICMM06089', 'Philex Mining Corp.'),
    ('PHL0048', 'cuivre-ICMM08802', 'Greenstone Resources Corp.'),
    ('PRT0008', 'cuivre-ICMM08582', 'Sociedade Mineira de Neves-Corvo S.A. (Somincor)'),
    ('SAU0051', 'cuivre-ICMM14116', "Ma'aden Gold and Base Metals Co. (MGBM)"),
    ('SAU0052', 'or-ICMM15280', "Ma'aden Gold and Base Metals Co. (MGBM)"),
    ('SRB0051', 'rhenium-u2141', 'Serbia Zijin Copper DOO'),
    ('SRB0052', 'rhenium-u2161', 'Serbia Zijin Copper DOO'),
    ('ZAF0131', 'plomb-ICMM08013', 'Black Mountain Mineral Development Co. (Pty.) Ltd.'),
    ('ESP0111', 'cuivre-ICMM13273', 'Sandfire MATSA'),
    ('SWE0004', 'cuivre-ICMM07907', 'Boliden Mineral AB'),
    ('SWE0005', 'cuivre-ICMM05588', 'Boliden Mineral AB'),
    ('SWE0006', 'zinc-ICMM05589', 'Boliden Mineral AB'),
    ('SWE0007', 'plomb-ICMM05630', 'Boliden Mineral AB'),
    ('SWE0008', 'plomb-ICMM05641', 'Zinkgruvan Mining AB'),
    ('SWE0014', 'or-ICMM22680', 'Boliden Mineral AB'),
    ('ZWE0032', 'platine-u2024', 'Zimbabwe Platinum Mines (Pvt.) Ltd.'),
]
CHROME = [
    ("ZAF0034", "or-ICMM07780", ""),
    ("PNG0002", "nickel-ICMM13608", ""),
]
TUNGSTENE = [
    ("VNM0008", "fluorine-u593", "Nui Phao Mining Co."),
    ("MMR0098", "etain-u1510", "Kayah State Mineral Production Co."),
]
PHOSPHATE = [
    ("BRA0238", "barytine-u1313", "Mosaic Co."),
]
# Positions relevées dans OpenStreetMap : (identifiant MYB, nom, latitude, longitude, pays, région, exploitant)
CHROME_OSM = [
    ("KAZ-donskoy", "Donskoï GOK (Khromtaou, carrière Donskoï)", 50.3173, 58.4562, "Kazakhstan", "Aktioubé", "ERG (Donskoy GOK)"),
    ("KAZ0045", "Voskhod (Khromtaou)", 50.2999, 58.5153, "Kazakhstan", "Aktioubé", "Voskhod-Oriel"),
    ("IND0363", "Soukinda (mine de Tata Steel)", 21.0302, 85.7683, "Inde", "Odisha", "Tata Steel"),
    ("RUS0049", "Saranovskaïa-Roudnaïa (Sarany)", 58.5419, 58.7553, "Russie", "Perm", "Saranovskaya Mine Rudnaya"),
]
TUNGSTENE_OSM = [
    ("PRT0035", "Panasqueira", 40.1512, -7.7399, "Portugal", "Castelo Branco", "Beralt Tin & Wolfram"),
]
OSM = {"chrome": CHROME_OSM, "tungstene": TUNGSTENE_OSM}


def lire(nom):
    return json.loads((DOS / nom).read_text(encoding="utf-8"))


def ecrire(nom, liste):
    (DOS / nom).write_text(json.dumps(liste, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")


def point(res, cle, nom, ll, pays, reg, ex, src, prec):
    return {"k": f"{res}-26-{cle}", "r": res, "n": nom, "ll": ll, "pays": pays, "reg": reg,
            "type": f"mine produisant : {res}", "autres": [], "src": src,
            "st": "en activité (présumée par l'USGS pour 2024)", "act": True, "ex": ex, "prec": prec, "wiki": ""}


def main():
    positions = {s["k"]: s for f in DOS.glob("*.json") if f.name != "index.json" for s in lire(f.name)}
    index = lire("index.json")
    for res, table in (("argent", ARGENT), ("chrome", CHROME), ("tungstene", TUNGSTENE), ("phosphate", PHOSPHATE)):
        liste = [s for s in lire(f"{res}.json") if not s["k"].startswith(f"{res}-26-")]
        for cle, origine, ex in table:
            p = positions[origine]
            src = "s26-icmm" if p["src"].startswith("icmm") else "s26-usgs17"
            liste.append(point(res, cle, p["n"], p["ll"], p["pays"], p.get("reg", ""), ex, src, p.get("prec", "approximative")))
        liste += [point(res, c, n, [la, lo], pays, reg, ex, "s26-osm", "exacte") for c, n, la, lo, pays, reg, ex in OSM.get(res, [])]
        ecrire(f"{res}.json", liste)
        index[res] = len(liste)
        print(res, len(liste))
    (DOS / "index.json").write_text(json.dumps(index, separators=(",", ":")), encoding="utf-8")


if __name__ == "__main__":
    main()
