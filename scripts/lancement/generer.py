#!/usr/bin/env python3
"""Bases de lancement spatial : écrit public/data/raw/LANCEMENT.json (carte) et public/data/fiches/lancement.json (fiches).

Modifier les textes ICI puis relancer : python3 scripts/lancement/generer.py
Règle : rien qui ne soit dans une des sources citées par la fiche (docs/sources/carte.md). Une rubrique absente
s'affiche « pas encore documenté ».
"""
import json, pathlib

RACINE = pathlib.Path(__file__).resolve().parents[2]
LE = "2026-12-29"
LISTE, FICHES = [], {}
TYPES = {"orbital": "Centre de lancement orbital", "autre": "Autre installation spatiale (fusées-sondes, essais, orbital en démarrage)"}

def S(titre, url):
    return (titre, url)

def base(k, nom, officiel, t, iso, pays, lieu, ll, etat, org, photo, sources, **champs):
    """champs : rubrique = (texte, [numéros de source]). ll = [longitude, latitude], point indicatif."""
    src = [{"titre": a, "url": b, "consulte": LE} for a, b in sources]
    c = {"nom": (officiel, [0]), "pays": (pays, [0]), "localisation": (lieu, [0]), **champs}
    for rub, (texte, nums) in c.items():
        assert texte and all(0 <= n < len(src) for n in nums), (k, rub)
    FICHES[k] = {"sources": src, "champs": {a: {"texte": b, "s": n} for a, (b, n) in c.items()}}
    LISTE.append({"k": k, "n": nom, "t": t, "p": iso, "pays": pays, "ll": ll, "etat": etat, "org": org, "photo": photo})

# ---------------------------------------------------------------- États-Unis
base("kennedy", "Centre spatial Kennedy", "John F. Kennedy Space Center (NASA)", "orbital", ["USA"], "États-Unis", "Île Merritt, Floride", [-80.604, 28.608],
 "En activité", "NASA", None,
 [S("NASA : Kennedy Space Center History", "https://www.nasa.gov/kennedy/kennedy-space-center-history/"), S("NASA : histoire du Launch Operations Center", "https://www.nasa.gov/?p=86840")],
 date=("Créé en 1962 (Launch Operations Center), renommé Kennedy Space Center fin 1963.", [1]),
 organismes=("NASA.", [0]),
 presentation=("Principal port spatial de la NASA, à côté de la base de Cap Canaveral.", [0]),
 histoire=("Il accompagne les grands programmes habités de la NASA, depuis Mercury jusqu'à Artemis.", [0]),
 role=("Préparation et lancement des missions de la NASA, notamment depuis le complexe de lancement 39.", [0, 1]),
 lanceurs=("Programmes Mercury à Artemis.", [0]))

base("cap-canaveral", "Cap Canaveral", "Cape Canaveral Space Force Station", "orbital", ["USA"], "États-Unis", "Cap Canaveral, Floride", [-80.578, 28.489],
 "En activité", "United States Space Force (Space Launch Delta 45)", {"f": "Cape canaveral crop2.jpg"},
 [S("US Space Force, base Patrick : histoire", "https://www.patrick.spaceforce.mil/history/")],
 date=("Premier lancement : la fusée Bumper 8, le 24 juillet 1950.", [0]),
 organismes=("United States Space Force (Space Launch Delta 45).", [0]),
 presentation=("Base de lancement militaire et civile de la côte est des États-Unis (« Eastern Range »).", [0]),
 role=("Lancements spatiaux depuis la façade atlantique, sous la responsabilité de la Space Launch Delta 45.", [0]),
 importance_geo=("Installation militaire : un des deux grands pôles de lancement des forces spatiales américaines.", [0]))

base("vandenberg", "Vandenberg", "Vandenberg Space Force Base", "orbital", ["USA"], "États-Unis", "Côte de Californie", [-120.537, 34.738],
 "En activité", "United States Space Force (Space Launch Delta 30)", {"f": "Vandenberg Air Force Base, California ESA22324690 (cropped2).jpeg"},
 [S("US Space Force : fiche de la base de Vandenberg", "https://www.vandenberg.spaceforce.mil/About-Us/Fact-Sheets/Display/Article/736798/vandenberg-space-force-base/")],
 date=("Premier satellite placé en orbite polaire depuis la base : Discoverer 1, en 1959. Nom actuel depuis le 14 mai 2021.", [0]),
 organismes=("United States Space Force (Space Launch Delta 30).", [0]),
 presentation=("Base de lancement de la côte ouest des États-Unis.", [0]),
 role=("Lancements vers les orbites polaires.", [0]),
 histoire=("51 lancements en 2024.", [0]),
 importance_geo=("Base militaire : accès des États-Unis aux orbites polaires, celles qui survolent toute la Terre.", [0]))

base("wallops", "Wallops", "Wallops Flight Facility (NASA)", "orbital", ["USA"], "États-Unis", "Île Wallops, Virginie, côte atlantique", [-75.472, 37.933],
 "En activité", "NASA (rattaché au Kennedy Space Center en 2026)", {"f": "NASA Wallops Flight Facility, 2010.jpg"},
 [S("NASA : About Wallops", "https://www.nasa.gov/wallops/about/")],
 date=("Premier lancement le 27 juin 1945 (missile Tiamat).", [0]),
 organismes=("NASA ; géré par le Kennedy Space Center depuis 2026.", [0]),
 presentation=("Seul champ de tir et aéroport de recherche détenu et exploité par la NASA.", [0]),
 histoire=("Fusées Scout (satellite Explorer 9) et Little Joe (vols d'essai du programme Mercury).", [0]),
 role=("Destination de lancement pour les lanceurs petits, moyens et intermédiaires.", [0]),
 lanceurs=("Antares, entre autres.", [0]))

base("starbase", "Starbase (SpaceX)", "SpaceX Starbase — site de Boca Chica", "orbital", ["USA"], "États-Unis", "Boca Chica, comté de Cameron, Texas", [-97.186, 25.988],
 "En activité", "SpaceX (autorisations : FAA)", {"f": "Starship SN9 Launch Pad and Build Site.jpg"},
 [S("FAA : projet SpaceX Starship Super Heavy à Boca Chica", "https://www.faa.gov/space/stakeholder_engagement/spacex_starship")],
 organismes=("Exploitant privé : SpaceX. La FAA (aviation civile américaine) délivre les autorisations.", [0]),
 presentation=("Site privé de lancement de la fusée Starship Super Heavy.", [0]),
 role=("Lancements et atterrissages de Starship ; SpaceX a demandé à en augmenter le nombre.", [0]),
 lanceurs=("Starship et son premier étage Super Heavy.", [0]))

# ---------------------------------------------------------------- Russie et Kazakhstan
base("baikonour", "Baïkonour", "Cosmodrome de Baïkonour", "orbital", ["KAZ", "RUS"], "Kazakhstan (loué par la Russie)", "Steppe du Kazakhstan, près de Tiouratam", [63.305, 45.965],
 "En activité", "Russie (bail jusqu'en 2050)", {"f": "Soyuz expedition 19 launch pad.jpg"},
 [S("ESA : Baikonur Cosmodrome", "https://www.esa.int/Science_Exploration/Space_Science/Baikonur_Cosmodrome"), S("Bibliothèque présidentielle de Russie : Baïkonour", "https://www.prlib.ru/en/node/619281"), S("NTI : Baikonur Cosmodrome", "https://nti.org/?p=31776"), S("RussianSpaceWeb : Baikonur", "https://www.russianspaceweb.com/baikonur.html")],
 date=("Construction lancée en 1955.", [0, 3]),
 organismes=("Territoire kazakh, loué par la Russie jusqu'en 2050.", [1, 2]),
 presentation=("Le cosmodrome historique de l'URSS puis de la Russie.", [0]),
 histoire=("C'est de là que sont partis Spoutnik 1, premier satellite artificiel, et Youri Gagarine, premier humain dans l'espace.", [0]),
 role=("Vols habités russes et missions vers l'orbite géostationnaire, la Lune et les planètes.", [0]),
 lanceurs=("Soyouz et Proton (Baïkonour est le seul site d'où Proton peut partir).", [0, 3]),
 importance_geo=("La Russie dépend d'un site situé hors de son territoire, d'où le bail avec le Kazakhstan.", [1, 2]))

base("plessetsk", "Plessetsk", "Cosmodrome de Plessetsk", "orbital", ["RUS"], "Russie", "Région d'Arkhangelsk, à environ 800 km au nord de Moscou", [40.517, 62.917],
 "En activité", "Armée russe", {"f": "Plesetsk Cosmodrome 2015.jpg"},
 [S("RussianSpaceWeb : Plesetsk", "https://www.russianspaceweb.com/plesetsk.html"), S("ESA : Plessezk, le cosmodrome russe du cercle polaire", "https://www.esa.int/Space_in_Member_States/Germany/Plessezk_Russlands_Kosmodrom_am_Polarkreis")],
 date=("Base de missiles construite à partir de 1957 ; premier satellite lancé le 17 mars 1966 (Kosmos 112).", [0, 1]),
 presentation=("Ancienne base de missiles devenue cosmodrome, dans le grand nord russe.", [0]),
 histoire=("Choisie en 1957 pour les premiers missiles intercontinentaux R-7, qui visaient les États-Unis par l'Arctique ; son existence spatiale est restée longtemps secrète.", [0]),
 lanceurs=("Vostok, Kosmos-3M, Tsiklon-3, Rockot.", [0]),
 importance_geo=("Site d'origine militaire, sur le territoire russe.", [0]))

base("vostotchny", "Vostotchny", "Cosmodrome Vostotchny", "orbital", ["RUS"], "Russie", "Extrême-Orient russe (région de l'Amour)", [128.335, 51.885],
 "En activité", "Roscosmos", {"f": "Стартовый комплекс космодрома Восточный перед первым пуском.jpg"},
 [S("RussianSpaceWeb : Vostochny", "https://www.russianspaceweb.com/vostochny.html"), S("The Moscow Times : premier lancement depuis Vostotchny (2016)", "https://www.themoscowtimes.com/2016/04/28/russia-launches-rocket-from-new-cosmodrome-at-second-attempt-a52723")],
 date=("Décision en 2007 ; premier lancement orbital le 28 avril 2016.", [0, 1]),
 organismes=("Roscosmos, agence spatiale russe.", [0]),
 presentation=("Cosmodrome récent, d'environ 700 km², avec deux pas de tir.", [0]),
 lanceurs=("Soyouz et Angara.", [0]),
 importance_geo=("Construit pour remplacer Baïkonour, situé au Kazakhstan depuis la fin de l'URSS.", [0, 1]))

# ---------------------------------------------------------------- Chine
CG = S("China Great Wall Industry Corporation : sites de lancement", "https://cgwic.com/Launchservice/LaunchSite.html")
GV = S("Gouvernement chinois (Xinhua) : 200e lancement de Xichang, 2024", "https://english.www.gov.cn/news/202402/04/content_WS65bf341bc6d0868f4e8e3c71.html")
base("jiuquan", "Jiuquan", "Centre de lancement de satellites de Jiuquan", "orbital", ["CHN"], "Chine", "Nord-ouest de la Chine, désert de Gobi", [100.279, 40.968],
 "En activité", "Chine", {"f": "Long March 2D launching off pad with VRSS-1.jpg"}, [GV, CG],
 date=("Fondé en 1958 ; premier satellite chinois lancé en 1970.", [1]),
 presentation=("Le plus ancien centre de lancement chinois, situé à l'intérieur des terres.", [0, 1]),
 lanceurs=("Fusées Longue Marche.", [1]))
base("taiyuan", "Taiyuan", "Centre de lancement de satellites de Taiyuan", "orbital", ["CHN"], "Chine", "Nord de la Chine, province du Shanxi", [111.608, 38.849],
 "En activité", "Chine", None, [GV, CG],
 date=("Fondé en 1966, pleinement opérationnel en 1968.", [1]),
 presentation=("Un des trois sites de lancement chinois de l'intérieur.", [0]),
 lanceurs=("Fusées Longue Marche.", [1]))
base("xichang", "Xichang", "Centre de lancement de satellites de Xichang", "orbital", ["CHN"], "Chine", "Sud-ouest de la Chine, province du Sichuan", [102.027, 28.246],
 "En activité", "Chine", {"f": "Xichang launch center 4.jpg"}, [GV, CG],
 date=("Établi en 1970 ; premier lancement le 8 avril 1984.", [0]),
 presentation=("Site de l'intérieur, surtout chargé des satellites géostationnaires ; il gère aussi le site côtier de Wenchang.", [0]),
 histoire=("200e lancement en février 2024 ; sonde lunaire Chang'e 1 et premier satellite BeiDou.", [0]),
 lanceurs=("Longue Marche 2C et 3B, entre autres.", [0]),
 importance_geo=("Il a lancé des satellites BeiDou, le système chinois de navigation par satellite.", [0]))
base("wenchang", "Wenchang", "Site de lancement spatial de Wenchang", "orbital", ["CHN"], "Chine", "Côte de l'île de Hainan", [110.951, 19.614],
 "En activité", "Chine (rattaché au centre de Xichang)", {"f": "Tianwen-1 launch 04 (cropped).jpg"}, [GV, CG],
 date=("Approuvé en 2007 ; premier lancement de Longue Marche 7 le 25 juin 2016.", [1]),
 presentation=("Seul site côtier parmi les sites gouvernementaux chinois.", [0]),
 histoire=("Premier vol de la nouvelle fusée lourde, première mission planétaire chinoise et construction de la station spatiale.", [0]),
 lanceurs=("Lanceur lourd de nouvelle génération et Longue Marche 7.", [0, 1]),
 importance_sci=("Point de départ de l'exploration planétaire et de la station spatiale chinoises.", [0]))

# ---------------------------------------------------------------- Europe
base("kourou", "Centre spatial guyanais (Kourou)", "Centre spatial guyanais — port spatial de l'Europe", "orbital", ["FRA"], "France (Guyane)", "Kourou, Guyane, à environ 500 km au nord de l'équateur", [-52.761, 5.237],
 "En activité", "ESA et CNES", {"f": "Ariane 5ECA on its launch platform on its way to lauch pad ELA-3.jpg"},
 [S("ESA : Europe's Spaceport in French Guiana", "https://www.esa.int/Enabling_Support/Space_Transportation/Europe_s_Spaceport")],
 date=("Kourou choisi en 1964 ; premier lancement (fusée Véronique) en 1968.", [0]),
 organismes=("Financé et exploité par l'ESA et le CNES ; l'ESA assure les deux tiers du budget annuel.", [0]),
 presentation=("Base de lancement de 690 km² sur la façade atlantique, en Amérique du Sud.", [0]),
 histoire=("Diamant en 1970, Ariane en 1979, Soyouz en 2011, Vega en 2012, Ariane 6 en 2024.", [0]),
 role=("Lancements vers le nord et vers l'est, dont l'orbite de transfert géostationnaire, sans survoler de zones habitées.", [0]),
 lanceurs=("Ariane 6 et Vega-C.", [0]),
 importance_eco=("Plus de 40 entreprises européennes sur place ; clients du monde entier.", [0]),
 importance_geo=("Garantit à l'Europe un accès autonome à l'espace.", [0]))

# ---------------------------------------------------------------- Asie, Océanie, Moyen-Orient
base("tanegashima", "Tanegashima", "Tanegashima Space Center (JAXA)", "orbital", ["JPN"], "Japon", "Sud de la préfecture de Kagoshima, île de Tanegashima", [130.97, 30.4],
 "En activité", "JAXA", {"f": "Global Precipitation Measurement (GPM) pre-launch.jpg"},
 [S("JAXA : Tanegashima Space Center", "https://global.jaxa.jp/about/centers/tnsc/index.html")],
 organismes=("JAXA, agence spatiale japonaise.", [0]),
 presentation=("Le plus grand site de lancement du Japon, d'environ 9,7 millions de m².", [0]),
 role=("Lancement des grands lanceurs japonais depuis le complexe de Yoshinobu.", [0]))
base("uchinoura", "Uchinoura", "Uchinoura Space Center (JAXA)", "orbital", ["JPN"], "Japon", "Préfecture de Kagoshima, sur une hauteur face au Pacifique", [131.082, 31.252],
 "En activité", "JAXA", {"f": "M-V with Astro-E satellite.jpg"},
 [S("JAXA : Uchinoura Space Center", "https://global.jaxa.jp/about/centers/usc/index.html")],
 date=("Établi en 1962 (université de Tokyo).", [0]),
 organismes=("JAXA.", [0]),
 presentation=("Complexe de lancement d'environ 700 000 m².", [0]),
 histoire=("Premier satellite japonais, Ohsumi, en 1970 ; sonde Hayabusa en 2003.", [0]),
 lanceurs=("Epsilon et fusées-sondes.", [0]),
 importance_sci=("Départ de missions scientifiques, dont Hayabusa vers un astéroïde.", [0]))
base("sriharikota", "Satish Dhawan (Sriharikota)", "Satish Dhawan Space Centre SHAR", "orbital", ["IND"], "Inde", "Île de Sriharikota, à 80 km de Chennai", [80.222, 13.717],
 "En activité", "ISRO", {"f": "GSLV F11 GSAT-7A campaign- Vehicle roll out 01.jpg"},
 [S("ISRO : Launch Services", "https://www.isro.gov.in/launchservices.html"), S("ISRO : Satish Dhawan Space Centre SHAR", "https://www.isro.gov.in/SDSC.html")],
 date=("Premier lancement en 1971 (fusée-sonde RH-125) ; premier tir du premier pas de tir orbital en 1993.", [0]),
 organismes=("ISRO, agence spatiale indienne.", [1]),
 presentation=("Le port spatial de l'Inde, sur la côte est.", [0, 1]),
 role=("Fournit toute l'infrastructure de lancement du programme spatial indien ; deux pas de tir.", [1]),
 lanceurs=("PSLV, GSLV, LVM3 et SSLV.", [0]),
 importance_eco=("Lancements commerciaux : 319 satellites étrangers de 33 pays lancés par PSLV jusqu'en juin 2019.", [0]))
base("mahia", "Māhia (Rocket Lab)", "Rocket Lab Launch Complex 1", "orbital", ["NZL"], "Nouvelle-Zélande", "Péninsule de Māhia", [177.866, -39.261],
 "En activité", "Rocket Lab (entreprise privée)", {"f": "Rocket Lab Launch Complex 1 (Sept 2016).jpg"},
 [S("Rocket Lab : Launch Complex 1 Complete", "https://rocketlabusa.com/rocket-lab-launch-complex-1-ready-for-launches")],
 date=("Achevé en septembre 2016.", [0]),
 organismes=("Rocket Lab, entreprise privée.", [0]),
 presentation=("Présenté par Rocket Lab comme le premier complexe de lancement orbital privé au monde.", [0]),
 role=("Lancements fréquents de petits satellites, avec un large choix d'orbites (de 39° à héliosynchrone).", [0]),
 lanceurs=("Electron.", [0]),
 importance_eco=("Site privé conçu pour des tirs très fréquents, avec peu de trafic aérien et maritime autour.", [0]))
base("naro", "Naro", "Naro Space Center", "orbital", ["KOR"], "Corée du Sud", "Comté de Goheung, côte sud", [127.535, 34.432],
 "En activité", "Corée du Sud (KARI)", None,
 [S("Korea Times : chronologie jusqu'au 5e lancement de Nuri", "https://www.koreatimes.co.kr/business/tech-science/20261007/chronology-of-major-events-leading-to-s-koreas-5th-nuri-space-rocket-launch"), S("JAXA : entretien sur le programme spatial coréen (2012)", "https://global.jaxa.jp/article/interview/2012/vol70/index_e.html"), S("Space.com : lancement de la fusée Naro (2013)", "https://www.space.com/19332-south-korea-kslv-naro-rocket-photos.html")],
 date=("Ouvert le 11 juin 2009 ; première mise en orbite réussie le 30 janvier 2013.", [0, 1, 2]),
 histoire=("La fusée KSLV-1, développée avec la Russie, a connu deux échecs avant le succès de 2013.", [0]),
 lanceurs=("KSLV-1 (Naro) puis KSLV-2 (Nuri).", [0]))
base("semnan", "Semnan (Imam Khomeini)", "Centre spatial de Semnan — port spatial Imam Khomeini", "orbital", ["IRN"], "Iran", "Province de Semnan", [53.921, 35.235],
 "En activité", "Iran", {"f": "سیمرغ - افتتاح پایگاه ملی فضایی امام خمینی(ره) (1).jpg"},
 [S("INSS : An Iranian Satellite in Space (2009)", "https://www.inss.org.il/publication/an-iranian-satellite-in-space"), S("NASASpaceflight : dix ans après le premier satellite iranien (2019)", "https://www.nasaspaceflight.com/2019/02/iran-advancing-rockets-ten-years-first-satellite-launch/")],
 date=("Premier satellite iranien, Omid, lancé le 2 février 2009.", [0, 1]),
 presentation=("Principal site des lancements spatiaux iraniens connus.", [0, 1]),
 lanceurs=("Safir et Simorgh.", [1]),
 importance_geo=("Avec Omid, l'Iran a montré qu'il pouvait mettre un satellite en orbite par ses propres moyens.", [0]))
base("sohae", "Sohae", "Station de lancement de satellites de Sohae", "orbital", ["PRK"], "Corée du Nord", "Comté de Cholsan, province du Pyongan du Nord, côte ouest", [124.705, 39.66],
 "En activité", "Corée du Nord", {"f": "North Korean Unha-3 rocket at launch pad.jpg"},
 [S("CSIS Beyond Parallel : travaux à Sohae", "https://beyondparallel.csis.org/vertical-engine-test-and-ongoing-construction-at-the-sohae-satellite-launching-station/"), S("38 North (Stimson Center) : premier satellite de reconnaissance nord-coréen (2023)", "https://www.38north.org/2023/11/modest-beginnings-north-korea-launches-its-first-reconnaissance-satellite/")],
 histoire=("Le 21 novembre 2023, une fusée Chollima-1 y a placé en orbite le satellite de reconnaissance militaire Malligyong-1.", [0, 1]),
 role=("Lancements spatiaux et essais de moteurs ; des travaux d'extension ont été observés par satellite.", [0]),
 lanceurs=("Chollima-1.", [0]),
 importance_geo=("Les lancements spatiaux y utilisent des technologies proches de celles des missiles balistiques.", [0]))
base("palmachim", "Palmachim", "Base aérienne de Palmachim", "orbital", ["ISR"], "Israël", "Côte méditerranéenne, au sud de Tel-Aviv", [34.691, 31.898],
 "En activité", "Israël (base militaire)", {"f": "Shavit Ofek7a.jpg"},
 [S("Times of Israel : images du premier lancement (1988)", "https://www.timesofisrael.com/30-years-later-israel-declassifies-footage-of-its-first-satellite-launch/"), S("NASASpaceflight : lancement d'Ofek 13 (2023)", "https://www.nasaspaceflight.com/2023/03/ofek-13/")],
 date=("Premier satellite israélien, Ofek 1, lancé le 19 septembre 1988.", [0, 1]),
 histoire=("Avec ce lancement, Israël est devenu le huitième pays à mettre un satellite en orbite avec sa propre fusée.", [0, 1]),
 role=("Lancements vers l'ouest, au-dessus de la Méditerranée (orbite rétrograde).", [1]),
 lanceurs=("Shavit.", [0, 1]),
 importance_geo=("Sert aux satellites militaires de reconnaissance Ofek.", [1]))

# ---------------------------------------------------------------- Autres installations
base("andoya", "Andøya", "Andøya Spaceport", "autre", ["NOR"], "Norvège", "Île d'Andøya, nord de la Norvège", [15.59, 69.108],
 "Premier essai orbital en 2025, sans mise en orbite", "Andøya Space", {"f": "Rocketrangesummer.JPG"},
 [S("Andøya Space : premier vol d'essai depuis Andøya Spaceport", "https://andoyaspace.no/news-articles/first-test-flight-from-andoya-spaceport-conducted/"), S("ESA : Spectrum takes flight (2025)", "https://www.esa.int/Enabling_Support/Space_Transportation/Boost/Spectrum_takes_flight_and_clears_the_launch_pad"), S("Andøya Space : présentation", "https://andoyaspace.no/")],
 date=("Premier vol d'essai d'une fusée orbitale le 30 mars 2025.", [0, 1]),
 organismes=("Andøya Space.", [0, 2]),
 presentation=("Port spatial récent au nord de la Norvège, à côté d'un champ de tir actif depuis plus de 60 ans.", [2]),
 histoire=("La fusée allemande Spectrum (Isar Aerospace) a volé environ 30 secondes avant d'être interrompue et de tomber en mer.", [0, 1]),
 role=("Lancements vers les orbites polaires et héliosynchrones ; essais et recherche.", [2]),
 lanceurs=("Spectrum (Isar Aerospace).", [0, 1]))
base("esrange", "Esrange", "Esrange Space Center", "autre", ["SWE"], "Suède", "Nord de la Suède, au-delà du cercle polaire", [21.081, 67.892],
 "Fusées-sondes et ballons ; premier satellite annoncé pour 2028", "SSC (Swedish Space Corporation)", {"f": "TEXUS 50 launched with a VSB-30 rocket.jpg"},
 [S("SSC : Esrange Space Center", "https://sscspace.com/esrange/")],
 date=("En service depuis 1966 ; installation pour satellites inaugurée en 2023.", [0]),
 organismes=("Détenu et exploité par SSC Space.", [0]),
 presentation=("Centre spatial polyvalent : fusées-sondes, ballons, essais de moteurs et station au sol.", [0]),
 role=("Recherche en microgravité et sur l'atmosphère ; l'une des plus grandes stations civiles de réception de satellites.", [0]),
 importance_sci=("Utilisé depuis 60 ans par la communauté scientifique internationale.", [0]))

(RACINE / "public/data/raw/LANCEMENT.json").write_text(json.dumps(LISTE, ensure_ascii=False, separators=(",", ":")))
(RACINE / "public/data/fiches/lancement.json").write_text(json.dumps(FICHES, ensure_ascii=False, indent=1))
print(len(LISTE), "sites ;", sum(1 for x in LISTE if x["photo"]), "avec photo")
