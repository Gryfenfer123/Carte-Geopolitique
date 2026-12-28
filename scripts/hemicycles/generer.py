#!/usr/bin/env python3
"""Construit les listes d'élus affichées au survol des hémicycles.

Chaque chambre = une fonction qui lit la source OFFICIELLE et renvoie
(infos, {nom du groupe: [élus triés par nom de famille]}).
Sortie : public/data/hemicycles/<clé>.json. Aucune saisie à la main.
Usage : python3 scripts/hemicycles/generer.py [clé ...]
"""
import datetime, io, json, pathlib, sys, unicodedata, urllib.request, zipfile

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


CHAMBRES = {"FRA-assemblee": fra_assemblee, "FRA-senat": fra_senat}

if __name__ == "__main__":
    SORTIE.mkdir(parents=True, exist_ok=True)
    for cle in sys.argv[1:] or CHAMBRES:
        infos, groupes = CHAMBRES[cle]()
        infos["maj"] = datetime.date.today().isoformat()
        infos["groupes"] = groupes
        (SORTIE / f"{cle}.json").write_text(json.dumps(infos, ensure_ascii=False, separators=(",", ":")) + "\n")
        print(cle, sum(map(len, groupes.values())), {g: len(v) for g, v in groupes.items()})
