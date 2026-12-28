#!/usr/bin/env python3
"""Construit les listes d'élus affichées au survol des hémicycles.

Chaque chambre = une fonction qui lit la source OFFICIELLE et renvoie
(infos, {nom du groupe: [élus triés par nom de famille]}).
Sortie : public/data/hemicycles/<clé>.json. Aucune saisie à la main.
Usage : python3 scripts/hemicycles/generer.py [clé ...]
"""
import datetime, io, json, pathlib, re, sys, unicodedata, urllib.request, zipfile
import xml.etree.ElementTree as ET

SORTIE = pathlib.Path(__file__).resolve().parents[2] / "public/data/hemicycles"


def telecharger(url):
    req = urllib.request.Request(url, headers={"User-Agent": "Carte-Geopolitique (projet universitaire)"})
    with urllib.request.urlopen(req, timeout=120) as r:
        return r.read()


def cle_tri(nom):
    return unicodedata.normalize("NFKD", nom).encode("ascii", "ignore").decode().lower()


def liste(groupes):
    """{groupe: [(nom de famille, affichage)]} -> {groupe: [affichage]} trié."""
    return {g: [a for _, a in sorted(v, key=lambda x: (cle_tri(x[0]), cle_tri(x[1])))] for g, v in groupes.items()}


def fra_assemblee():
    url = ("https://data.assemblee-nationale.fr/static/openData/repository/17/amo/"
           "deputes_actifs_mandats_actifs_organes/AMO10_deputes_actifs_mandats_actifs_organes.json.zip")
    z = zipfile.ZipFile(io.BytesIO(telecharger(url)))
    organes, acteurs = {}, []
    for f in z.namelist():
        if f.endswith(".json"):
            d = json.loads(z.read(f))
            if "organe" in d:
                organes[d["organe"]["uid"]] = d["organe"]
            elif "acteur" in d:
                acteurs.append(d["acteur"])
    groupes = {}
    for a in acteurs:
        mandats = a["mandats"]["mandat"]
        mandats = mandats if isinstance(mandats, list) else [mandats]
        refs = set()
        for m in mandats:
            if m.get("typeOrgane") == "GP" and not m.get("dateFin"):
                r = m["organes"]["organeRef"]
                refs.add(r if isinstance(r, str) else r[0])
        if len(refs) != 1:
            raise SystemExit(f"Groupe introuvable ou multiple : {a['etatCivil']['ident']} {refs}")
        i = a["etatCivil"]["ident"]
        groupes.setdefault(organes[refs.pop()]["libelle"], []).append((i["nom"], f"{i['prenom']} {i['nom']}"))
    return {"chambre": "Assemblée nationale (France)", "source": "Assemblée nationale, données ouvertes",
            "url": url, "licence": "Licence Ouverte",
            "alias": {"La France Insoumise": "La France insoumise - Nouveau Front Populaire",
                      "Ecologiste et social": "Écologiste et Social", "Socialiste et apparentés": "Socialistes et apparentés",
                      "Députés non-inscrits": "Non inscrit"}}, liste(groupes)


def fra_senat():
    url = "https://data.senat.fr/data/senateurs/ODSEN_GENERAL.json"
    brut = telecharger(url)
    try:
        d = json.loads(brut.decode("utf-8"))
    except UnicodeDecodeError:
        d = json.loads(brut.decode("latin-1"))
    lignes = d["results"] if isinstance(d, dict) else d
    # Sigles du fichier -> noms officiels (senat.fr, « Groupes politiques »).
    noms = {"Les Républicains": "Les Républicains", "UCI": "Union Centriste et Indépendants",
            "SER": "Socialiste, Écologiste et Républicain", "CRCE-K": "Communiste Républicain Citoyen et Écologiste - Kanaky",
            "RDSE": "Rassemblement Démocratique et Social Européen",
            "RDPI": "Rassemblement des Démocrates, Progressistes et Indépendants",
            "GEST": "Écologiste - Solidarité et Territoires", "Les Indépendants": "Les Indépendants - République et Territoires",
            "UNT": "Union Nationale pour les Territoires", "NI": "Non inscrits"}
    groupes = {}
    for s in lignes:
        if s["Etat"] == "ACTIF":
            groupes.setdefault(noms[s["Groupe_politique"]], []).append(
                (s["Nom_usuel"], f"{s['Prenom_usuel']} {s['Nom_usuel']}"))
    return {"chambre": "Sénat (France)", "source": "Sénat, données ouvertes", "url": url,
            "licence": "Licence Ouverte"}, liste(groupes)


def xml(url):
    return ET.fromstring(telecharger(url))


def regrouper(paires):
    """[(groupe, (nom, prénom))] -> {groupe: [(nom, prénom)]}"""
    groupes = {}
    for groupe, personne in paires:
        nom, prenom = personne
        groupes.setdefault(groupe, []).append((nom, f"{prenom} {nom}".strip()))
    return groupes


def meta(chambre, source, url, licence="Données officielles publiques", alias=None):
    d = {"chambre": chambre, "source": source, "url": url, "licence": licence}
    if alias:
        d["alias"] = alias
    return d


def can():
    url = "https://www.ourcommons.ca/Members/en/search/XML"
    g = regrouper((m.findtext("CaucusShortName"), (m.findtext("PersonOfficialLastName"), m.findtext("PersonOfficialFirstName")))
                  for m in xml(url).findall("MemberOfParliament"))
    return meta("Chambre des communes (Canada)", "Chambre des communes du Canada (noscommunes.ca)", url,
                alias={"Parti libéral": "Liberal", "Parti conservateur": "Conservative", "NPD": "NDP",
                       "Parti vert": "Green Party"}), liste(g)


def deu():
    url = "https://www.bundestag.de/xml/v2/mdb/index.xml"
    paires = []
    for m in xml(url).iter("mdb"):
        if m.find("mdbID").get("status") != "Aktiv":
            continue
        nom, _, prenom = m.findtext("mdbName").partition(", ")
        paires.append((m.get("fraktion"), (nom, prenom)))
    return meta("Bundestag (Allemagne)", "Deutscher Bundestag (bundestag.de)", url,
                alias={"SSW (non-inscrit)": "fraktionslos", "Non-inscrits": "fraktionslos"}), liste(regrouper(paires))


def gbr():
    url = "https://members-api.parliament.uk/api/Members/Search?House=1&IsCurrentMember=true&take=20"
    paires, debut = [], 0
    while True:
        page = json.loads(telecharger(f"{url}&skip={debut}"))
        for item in page["items"]:
            v = item["value"]
            nom, _, prenom = v["nameListAs"].partition(", ")
            # Les élus « Labour (Co-op) » siègent avec le groupe travailliste.
            paires.append((v["latestParty"]["name"].replace(" (Co-op)", ""), (nom, prenom_sans_titre(prenom))))
        debut += 20
        if debut >= page["totalResults"]:
            break
    return meta("Chambre des communes (Royaume-Uni)", "UK Parliament (members-api.parliament.uk)", url,
                "Open Parliament Licence",
                alias={"Indépendants": "Independent", "Speaker (Président)": "Speaker", "SDLP": "Social Democratic & Labour Party",
                       "SNP": "Scottish National Party", "Liberal Democrats": "Liberal Democrat", "DUP": "Democratic Unionist Party",
                       "TUV": "Traditional Unionist Voice", "Alliance Party": "Alliance"}), liste(regrouper(paires))


def prenom_sans_titre(prenom):
    return re.sub(r"^((Mr|Mrs|Ms|Dr|Sir|Dame) )+", "", prenom)


def usa_chambre():
    url = "https://clerk.house.gov/xml/lists/MemberData.xml"
    noms = {"R": "Républicains", "D": "Démocrates", "I": "Indépendants"}
    paires = []
    for m in xml(url).findall(".//member"):
        i = m.find("member-info")
        # Les délégués des territoires ne votent pas ; les sièges vacants n'ont pas de nom.
        if i.findtext("district") in ("Delegate", "Resident Commissioner") or not i.findtext("lastname"):
            continue
        paires.append((noms[i.findtext("caucus")], (i.findtext("lastname"), i.findtext("firstname"))))
    return meta("Chambre des représentants (États-Unis)", "Clerk of the U.S. House (clerk.house.gov)", url), liste(regrouper(paires))


def usa_senat():
    url = "https://www.senate.gov/general/contact_information/senators_cfm.xml"
    noms = {"R": "Républicains", "D": "Démocrates", "I": "Indépendants"}
    g = regrouper((noms[m.findtext("party")], (m.findtext("last_name"), m.findtext("first_name")))
                  for m in xml(url).findall("member"))
    return meta("Sénat (États-Unis)", "U.S. Senate (senate.gov)", url), liste(g)


def swe():
    url = "https://data.riksdagen.se/personlista/?utformat=json"
    noms = {"S": "Sociaux-démocrates (S)", "SD": "Démocrates de Suède (SD)", "M": "Modérés (M)", "V": "Parti de gauche (V)",
            "C": "Parti du centre (C)", "KD": "Chrétiens-démocrates (KD)", "MP": "Verts (MP)", "L": "Libéraux (L)"}
    g = regrouper((noms.get(p["parti"], "Sans parti"), (p["efternamn"], p["tilltalsnamn"]))
                  for p in json.loads(telecharger(url))["personlista"]["person"])
    return meta("Riksdag (Suède)", "Sveriges riksdag, données ouvertes", url), liste(g)


def nor():
    url = "https://data.stortinget.no/eksport/dagensrepresentanter?format=json"
    g = regrouper((p["parti"]["navn"], (p["etternavn"], p["fornavn"]))
                  for p in json.loads(telecharger(url))["dagensrepresentanter_liste"])
    return meta("Storting (Norvège)", "Stortinget, données ouvertes", url, "NLOD"), liste(g)


def pol_diete():
    base = "https://api.sejm.gov.pl/sejm/term10"
    clubs = {c["id"]: c["name"] for c in json.loads(telecharger(f"{base}/clubs"))}
    g = regrouper((clubs.get(p.get("club"), "Non-inscrits"), (p["lastName"], p["firstName"]))
                  for p in json.loads(telecharger(f"{base}/MP")) if p["active"])
    k, kp = "Klub Parlamentarny ", "Koło Poselskie "
    alias = {"Droit et justice (PiS)": k + "Prawo i Sprawiedliwość",
             "Coalition civique (KO)": k + "Koalicja Obywatelska - Platforma Obywatelska, Nowoczesna, Inicjatywa Polska, Zieloni",
             "Développement Plus": k + "Rozwój Plus", "PSL - Troisième voie": k + "Polskie Stronnictwo Ludowe - Trzecia Droga",
             "La Gauche": "Koalicyjny Klub Parlamentarny Lewicy (Nowa Lewica, PPS, Unia Pracy)",
             "Confédération": "Klub Poselski Konfederacja", "Centrum": k + "Centrum", "Polska 2050": k + "Polska 2050",
             "Confédération de la Couronne polonaise": kp + "Konfederacja Korony Polskiej", "Razem": kp + "Razem",
             "Démocratie directe": kp + "Demokracja Bezpośrednia", "Non-inscrits": "Posłowie niezrzeszeni"}
    return meta("Diète (Pologne)", "Sejm, API officielle (api.sejm.gov.pl)", f"{base}/MP", alias=alias), liste(g)


CHAMBRES = {"FRA-assemblee": fra_assemblee, "FRA-senat": fra_senat,
    "CAN-communes": can, "DEU-bundestag": deu, "GBR-communes": gbr, "USA-representants": usa_chambre,
    "USA-senat": usa_senat, "SWE-riksdag": swe, "NOR-storting": nor, "POL-diete": pol_diete}

if __name__ == "__main__":
    SORTIE.mkdir(parents=True, exist_ok=True)
    for cle in sys.argv[1:] or CHAMBRES:
        infos, groupes = CHAMBRES[cle]()
        infos["maj"] = datetime.date.today().isoformat()
        infos["groupes"] = groupes
        (SORTIE / f"{cle}.json").write_text(json.dumps(infos, ensure_ascii=False, separators=(",", ":")) + "\n")
        print(cle, sum(map(len, groupes.values())), {g: len(v) for g, v in groupes.items()})
