"""Construit public/data/fiches/antarctique.json (chaque rubrique renvoie à ses sources, voir docs/sources/carte.md).

Usage : python3 -I scripts/carte/gen_fiche_antarctique.py COMNAP_Antarctic_Facilities_Master.csv
(csv du dépôt github.com/PolarGeospatialCenter/comnap-antarctic-facilities, dossier dist/csv, version 3.5.0)
"""
import csv, json, sys

LU = "2026-12-28"
SRC = {
 "traite": ("Nations unies, Recueil des traités, vol. 402, no 5778 : Traité sur l'Antarctique", "https://treaties.un.org/doc/Publication/UNTS/volume%20402/volume-402-i-5778-french.pdf"),
 "parties": ("Secrétariat du Traité sur l'Antarctique, liste des Parties", "https://www.ats.aq/devAS/Parties?lang=e"),
 "ats": ("Secrétariat du Traité sur l'Antarctique, présentation du Traité", "https://www.ats.aq/e/antarctictreaty.html"),
 "uio": ("Université d'Oslo, texte du Traité (entrée en vigueur le 23 juin 1961)", "https://jus.uio.no/english/services/library/treaties/01/1-11/antarctic-treaty.html"),
 "protocole": ("Division antarctique australienne, le Protocole de Madrid", "https://www.antarctica.gov.au/about-antarctica/law-and-treaty/the-madrid-protocol/"),
 "claims": ("Division antarctique australienne, les revendications territoriales", "https://www.antarctica.gov.au/about-antarctica/law-and-treaty/history/antarctic-territorial-claims/"),
 "nti": ("Nuclear Threat Initiative, « Antarctic Treaty »", "https://nti.org/?p=24544"),
 "nsf": ("National Science Foundation (États-Unis), positions des États sur la souveraineté", "https://nsf.gov/geo/opp/antarct/anttrty.jsp"),
 "nsf_ice": ("National Science Foundation, la calotte glaciaire", "https://www.nsf.gov/geo/opp/antarct/science/icesheet.jsp"),
 "marie": ("Geographical (Royal Geographical Society), qui revendique l'Antarctique", "https://geographical.co.uk/news/can-any-country-claim-antarctica-unpacking-the-antarctic-treaty"),
 "facts": ("CIA World Factbook (archive 2023), Antarctique", "https://www.cia.gov/the-world-factbook/about/archives/2023/countries/antarctica"),
 "facts24": ("CIA World Factbook (archive 2024), Antarctique : stations et population", "https://www.cia.gov/the-world-factbook/about/archives/2024/countries/antarctica"),
 "relief": ("Discovering Antarctica (Royal Geographical Society et British Antarctic Survey), grands ensembles physiques", "https://discoveringantarctica.org.uk/oceans-atmosphere-landscape/ice-land-and-sea/key-physical-features/"),
 "live": ("Live Science, repères sur l'Antarctique (d'après le British Antarctic Survey)", "https://www.livescience.com/43881-amazing-antarctica-facts.html"),
 "meteo": ("Division antarctique australienne, météo et climat", "https://www.antarctica.gov.au/about-antarctica/weather-and-climate/weather/"),
 "bio": ("TES, présentation de l'Antarctique (flore et faune)", "https://www.tes.com/news/some-it-cold"),
 "faune": ("Royal Museums Greenwich, explorer l'Antarctique", "https://www.rmg.co.uk/discover/explore/exploring-antarctica"),
 "nasa": ("NASA, indicateur des calottes glaciaires", "https://science.nasa.gov/earth/explore/earth-indicators/ice-sheets"),
 "nasa_svs": ("NASA, perte de glace de l'Antarctique 2002-2025", "https://svs.gsfc.nasa.gov/31158/"),
 "iaato": ("IAATO (association des voyagistes antarctiques), chiffres 2024-2025", "https://iaato.org/node/74294"),
 "comnap": ("COMNAP, liste des installations antarctiques (version 3.5.0, mars 2024, usage éducatif)", "https://github.com/PolarGeospatialCenter/comnap-antarctic-facilities"),
 "atcm": ("Opinio Juris, réunion consultative d'Hiroshima de 2026", "https://opiniojuris.org/2026/08/20/the-2026-deadlock-over-consultative-status-under-the-antarctic-treaty/"),
}

PAYS = {"Argentina": "Argentine", "Russia": "Russie", "Australia": "Australie", "Chile": "Chili", "China": "Chine", "United States": "États-Unis", "Germany": "Allemagne", "India": "Inde", "Republic of Korea": "Corée du Sud", "Brazil": "Brésil", "France": "France", "Italy": "Italie", "Japan": "Japon", "New Zealand": "Nouvelle-Zélande", "Norway": "Norvège", "Poland": "Pologne", "South Africa": "Afrique du Sud", "Ukraine": "Ukraine", "United Kingdom": "Royaume-Uni", "Uruguay": "Uruguay"}
stations = {}
for x in csv.DictReader(open(sys.argv[1], encoding="utf-8-sig")):
    if x["Type"] == "Station" and x["Seasonality"] == "Year-Round" and x["Status"] == "Open" and float(x["Latitude (DD)"]) <= -60:
        nom = x["English Name"].strip().replace("Antartic", "Antarctic")
        stations.setdefault(PAYS[x["Operator (primary)"]], []).append(nom)
total = sum(map(len, stations.values()))
ordre = sorted(stations, key=lambda p: (-len(stations[p]), p))

C = {
 "statut": ("L'Antarctique n'est pas un État et n'appartient à aucun pays. C'est un continent géré en commun par les États parties au Traité sur l'Antarctique, réservé à des fins pacifiques et à la science. Le Traité s'applique à toute la région située au sud du 60e parallèle sud.", ["traite"]),
 "souverainete": ("Aucun État n'y exerce une souveraineté comparable à celle qu'il exerce sur son territoire : les revendications sont gelées et ne sont généralement pas reconnues. Les observateurs et le personnel scientifique échangé relèvent de la juridiction de l'État dont ils sont ressortissants.", ["traite", "facts"]),
 "traite": ("Usage exclusivement pacifique, toute mesure militaire interdite (article I) ; liberté de la recherche et coopération (articles II et III) ; gel des revendications (article IV) ; interdiction des explosions nucléaires et des déchets radioactifs (article V) ; droit d'inspection de toutes les stations (article VII).", ["traite"]),
 "dates": ("Signé à Washington le 1er décembre 1959, entré en vigueur le 23 juin 1961. Les douze signataires : Afrique du Sud, Argentine, Australie, Belgique, Chili, États-Unis, France, Japon, Norvège, Nouvelle-Zélande, Royaume-Uni, URSS.", ["traite", "uio"]),
 "parties": ("58 États parties. Parties consultatives, qui votent (29) : Afrique du Sud, Allemagne, Argentine, Australie, Belgique, Brésil, Bulgarie, Chili, Chine, Corée du Sud, Équateur, Espagne, États-Unis, Finlande, France, Inde, Italie, Japon, Norvège, Nouvelle-Zélande, Pays-Bas, Pérou, Pologne, Royaume-Uni, Russie, Suède, Tchéquie, Ukraine, Uruguay. Parties non consultatives (29) : Arabie saoudite, Autriche, Biélorussie, Canada, Colombie, Corée du Nord, Costa Rica, Cuba, Danemark, Émirats arabes unis, Estonie, Grèce, Guatemala, Hongrie, Islande, Kazakhstan, Malaisie, Monaco, Mongolie, Pakistan, Papouasie-Nouvelle-Guinée, Portugal, Roumanie, Saint-Marin, Slovaquie, Slovénie, Suisse, Turquie, Venezuela.", ["parties"]),
 "revendications": ("Sept États revendiquent une partie du continent : Argentine, Australie, Chili, France (Terre Adélie), Norvège, Nouvelle-Zélande et Royaume-Uni. Certaines revendications se chevauchent. Les États-Unis et la Russie n'en formulent pas mais se réservent une base pour le faire. La terre Marie Byrd (environ 1,61 million de km²) n'est revendiquée par personne.", ["claims", "nsf", "marie", "nti"]),
 "gel": ("L'article IV ne supprime ni ne reconnaît les revendications antérieures. Rien de ce qui est fait pendant la durée du Traité ne permet de soutenir ou de contester une revendication, et aucune revendication nouvelle ou élargie ne peut être présentée.", ["traite", "claims"]),
 "fonctionnement": ("Le « système du Traité » réunit le Traité, le Protocole de Madrid sur l'environnement (1991) et des conventions sur les phoques (1972) et la faune et la flore marines (CCAMLR, 1980). Les Parties consultatives se réunissent chaque année et décident par consensus ; ce statut est ouvert aux États menant une activité scientifique importante. Un secrétariat siège à Buenos Aires depuis 2004. En 2026, à Hiroshima, les candidatures du Bélarus, du Canada et de la Turquie au statut consultatif étaient à l'ordre du jour.", ["traite", "nti", "protocole", "atcm"]),
 "superficie": ("Environ 14 millions de km², cinquième continent par la taille.", ["nsf_ice", "live"]),
 "localisation": ("Autour du pôle Sud, entourée par l'océan Austral.", ["relief"]),
 "physique": ("Continent le plus froid, le plus sec et le plus venteux. Environ 98 % de sa surface est recouverte de glace.", ["meteo", "nsf_ice"]),
 "regions": ("Antarctique oriental (le plus vaste, à la glace la plus épaisse et la plus ancienne), Antarctique occidental, péninsule Antarctique, mers de Ross et de Weddell avec les grandes plates-formes de glace de Ross et de Ronne.", ["relief", "nsf_ice"]),
 "reliefs": ("Chaîne Transantarctique (environ 3 200 km), qui sépare l'est et l'ouest ; massif Vinson, point culminant (4 892 m), dans les monts Ellsworth ; mont Erebus, volcan actif le plus austral.", ["live", "relief"]),
 "climat": ("Température annuelle moyenne d'environ -10 °C sur la côte à -60 °C sur les hauteurs de l'intérieur. Record mondial de froid mesuré au sol : -89,2 °C à la station Vostok, le 21 juillet 1983.", ["meteo"]),
 "faune": ("Manchots (empereur, Adélie), phoques et baleines sur les côtes et en mer ; à terre, seulement de minuscules animaux. Végétation surtout de mousses, lichens et champignons, avec deux plantes à fleurs.", ["faune", "bio"]),
 "calotte": ("Plus grande masse de glace de la planète. Épaisseur moyenne d'environ 2,6 km en Antarctique oriental. Si elle fondait entièrement, le niveau des mers monterait d'environ 60 m.", ["nsf_ice"]),
 "stations": (f"{total} stations ouvertes toute l'année au sud du 60e parallèle (liste de mars 2024). " + " ".join(f"{p} : {', '.join(sorted(stations[p]))}." for p in ordre), ["comnap"]),
 "etats": ("Par nombre de stations permanentes : " + ", ".join(f"{p} ({len(stations[p])})" for p in ordre[:7]) + ". La station Concordia, comptée ici pour un seul pays, est franco-italienne.", ["comnap"]),
 "recherche": ("La recherche est l'activité principale : les Parties doivent échanger leurs programmes, leurs résultats et, quand c'est possible, leurs chercheurs.", ["traite"]),
 "saisons": ("Environ 1 100 personnes en hiver et 4 400 en été dans les stations ; aucun habitant permanent d'origine.", ["facts24"]),
 "tourisme": ("Saison 2024-2025 : 80 434 visiteurs avec débarquement, 36 769 en croisière sans débarquement et 938 à l'intérieur du continent.", ["iaato"]),
 "environnement": ("Le Protocole de Madrid, signé en 1991 et en vigueur depuis 1998, protège l'ensemble de l'environnement antarctique et impose d'évaluer l'impact des activités.", ["protocole"]),
 "ressources": ("Ressources minérales : toute activité est interdite, sauf la recherche (article 7 du Protocole de Madrid), sans date d'expiration ; un réexamen peut être demandé à partir de 2048, avec des conditions très strictes. En mer, la pêche (krill, légine notamment) est encadrée par la CCAMLR.", ["protocole", "facts"]),
 "strategie": ("Revendications gelées mais maintenues, et parfois concurrentes ; influence exercée par la présence scientifique et par le statut consultatif, qui donne le droit de vote.", ["claims", "nti", "atcm"]),
 "rechauffement": ("Le réchauffement des eaux océaniques autour du continent joue un rôle clé dans la perte de glace actuelle.", ["nasa_svs"]),
 "fonte": ("L'Antarctique perd en moyenne environ 135 milliards de tonnes de glace par an depuis 2002, surtout à l'ouest ; l'ouest de la calotte est la zone la plus susceptible de provoquer une montée rapide des mers.", ["nasa", "nasa_svs", "nsf_ice"]),
 "biodiversite": ("La faune et la flore sont protégées par le Protocole de Madrid ; les espèces marines relèvent de la CCAMLR.", ["protocole", "nti"]),
 "science": ("Climat, glaciers et niveau des mers : la calotte est observée en continu, notamment par satellite depuis 2002.", ["nasa"]),
}

sources, index, champs = [], {}, {}
for cle, (texte, refs) in C.items():
    for r in refs:
        if r not in index:
            index[r] = len(sources)
            sources.append({"titre": SRC[r][0], "url": SRC[r][1], "consulte": LU})
    champs[cle] = {"texte": texte, "s": [index[r] for r in refs]}
json.dump({"antarctique": {"sources": sources, "champs": champs}}, open("public/data/fiches/antarctique.json", "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
print(total, "stations,", len(champs), "rubriques")
if "--sources" in sys.argv:
    for r in index:
        print(f"| {LU} | Fiche de l'Antarctique | {SRC[r][0]} | {SRC[r][1]} |")
