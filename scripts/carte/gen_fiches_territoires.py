"""Construit public/data/fiches/territoire.json.

Base : public/data/raw/TERRITOIRES.json (statut, administration, revendications, reconnaissances).
Compléments ci-dessous, chacun avec sa source (docs/sources/carte.md). Une rubrique sans source reste vide.
"""
import json

LU = "2026-12-28"
base = json.load(open("public/data/raw/TERRITOIRES.json", encoding="utf-8"))
villes = json.load(open("scripts/carte/villes_territoires.json", encoding="utf-8"))

SRC = {
    "geonames": ("GeoNames, villes de plus de 5 000 habitants (CC BY 4.0), croisées avec le contour de la carte", "https://download.geonames.org/export/dump/"),
    "crs_kos": ("Congressional Research Service, « Kosovo: Background and U.S. Policy » (R44979)", "https://www.everycrsreport.com/files/20171129_R44979_7137b191803569c205a786d39d018866d25ca726.html"),
    "bti_kos": ("Bertelsmann Stiftung, BTI 2026, rapport pays Kosovo", "https://bti-project.org/fileadmin/api/content/en/downloads/reports/country_report_2026_RKS.pdf"),
    "dppa_ws": ("ONU, Département des affaires politiques, Sahara occidental", "https://www.un.org/dppa/decolonization/en/node/703"),
    "ga_ws": ("ONU, Comité de décolonisation, 2026 (GA/COL/3399)", "https://press.un.org/en/2026/gacol3399.doc.htm"),
    "sc_ws": ("ONU, adoption de la résolution 2797 (SC/16208)", "https://press.un.org/en/2025/sc16208.doc.htm"),
    "mei_ws": ("Middle East Institute, « Western Sahara » (6 octobre 2026)", "https://mei.edu/backgrounder/western-sahara/"),
    "sg_minurso": ("ONU, déclaration du Secrétaire général sur la fin de la MINURSO (SG/SM/23355)", "https://press.un.org/en/2026/sgsm23355.doc.htm"),
    "crs_tw": ("Congressional Research Service, « Taiwan » (IF10275, 16 décembre 2026)", "https://www.everycrsreport.com/files/2026-12-16_IF10275_1029eb44a00e182e89764321422ab4fe9337b655.html"),
    "crs_tw2": ("Congressional Research Service, « Taiwan: Defense and Military Issues » (IF12481)", "https://www.everycrsreport.com/files/2026-02-03_IF12481_9a65fdc835465c43633e28b31784470f426f2db5.html"),
    "crs_tw3": ("Congressional Research Service, « Taiwan » (IF10256)", "https://www.everycrsreport.com/reports/IF10256.html"),
    "ap_cy": ("Associated Press, visite du Secrétaire général de l'ONU à Chypre (juillet 2026)", "https://wtop.com/world/2026/07/cyprus-ethnic-split-must-be-resolved-to-stabilize-a-tumultuous-region-un-chief-says/"),
    "unficyp": ("ONU, rapport du Secrétaire général sur l'UNFICYP (2026)", "https://bnub.unmissions.org/sites/default/files/2026-01/SG_report_UNFICY_2026.pdf"),
    "reu_cr": ("Reuters, « Where is Crimea and why is it contested? »", "https://www.yahoo.com/news/explainer-where-crimea-why-contested-113957839.html"),
    "afp_cr": ("AFP, la Crimée (31 juillet 2026)", "https://www.malaymail.com/news/world/2026/07/31/crimea-cliffs-fleets-and-history-collide-in-russias-prized-black-sea-peninsula/229582"),
    "pbs_cr": ("PBS NewsHour, « What to know about Crimea »", "https://www.pbs.org/newshour/world/what-to-know-about-crimea-the-peninsula-russia-seized-from-ukraine-in-2014"),
    "eeas_eumm": ("Service européen pour l'action extérieure, mission de surveillance EUMM en Géorgie", "https://www.eeas.europa.eu/eeas/eus-mission-contributing-stability-georgia-2008_en"),
    "eeas_2026": ("Service européen pour l'action extérieure, déclaration sur la guerre de 2008 (7 août 2026)", "https://www.eeas.europa.eu/eeas/georgia-statement-spokesperson-marking-18-years-outbreak-war-between-russia-and-georgia_en"),
    "csis_tr": ("CSIS, « The Transnistria Conflict: Unfrozen, Not Thawed »", "https://www.csis.org/analysis/transnistria-conflict-unfrozen-not-thawed"),
    "gmf_tr": ("German Marshall Fund, « Transnistria: Pain-Free Reintegration »", "https://www.gmfus.org/news/transnistria-pain-free-reintegration"),
    "nge_tr": ("Novaya Gazeta Europe, entretien sur la réintégration (16 décembre 2026)", "https://novayagazeta.eu/articles/2026/12/16/we-need-to-negotiate-en"),
    "sc_golan": ("ONU, renouvellement du mandat de la FNUOD (SC/16398)", "https://press.un.org/en/2026/sc16398.doc.htm"),
    "pk_golan": ("ONU maintien de la paix, FNUOD et zone de séparation", "https://peacekeeping.un.org/en/node/49325"),
    "scr_golan": ("Security Council Report, prévisions d'octobre 2026, Golan", "https://www.securitycouncilreport.org/monthly-forecast/2026-10/undof-golan-14.php"),
    "cfr_kash": ("Council on Foreign Relations, conflit Inde-Pakistan", "https://www.cfr.org/global-conflict-tracker/conflict/conflict-between-india-and-pakistan"),
    "aj_kash": ("Al Jazeera, guide du conflit du Cachemire (2 mai 2025)", "https://aljazeera.com/news/2025/5/2/pahalgam-attack-a-simple-guide-to-the-kashmir-conflict"),
    "nst_kur": ("New Straits Times, les îles Kouriles (août 2026)", "https://www.nst.com.my/amp/opinion/columnists/2026/08/1510707/kuril-islands-strategic-chain-heart-russia-japan-dispute"),
    "mt_kur": ("The Moscow Times, protestation japonaise contre des manœuvres russes (5 août 2026)", "https://www.themoscowtimes.com/2026/08/05/japan-protests-russian-military-drills-near-disputed-kuril-islands-a93423/pdf"),
    "cfr_som": ("Council on Foreign Relations, « Somaliland »", "https://www.cfr.org/backgrounders/somaliland-horn-africas-breakaway-state"),
}

# clé du territoire -> rubrique -> (texte, [sources])
C = {
"Kosovo": {
 "localisation": ("Balkans occidentaux.", ["crs_kos"]),
 "superficie": ("10 887 km².", ["crs_kos"]),
 "population": ("Environ 1,5 million d'habitants (BTI 2026), dont près de 90 % d'Albanais.", ["bti_kos", "crs_kos"]),
 "geographie": ("Capitale de fait : Pristina. Les Serbes sont majoritaires dans quatre communes au nord de la rivière Ibar.", ["crs_kos"]),
 "origine": ("Guerre de 1998-1999 entre les forces serbes et l'insurrection albanaise, puis administration internationale.", ["crs_kos"]),
 "etapes": ("1999 : guerre et administration de l'ONU (MINUK), déploiement de la KFOR de l'OTAN. 2005-2007 : négociations de statut sans accord. 2008 : proclamation d'indépendance. 2010 : avis de la Cour internationale de justice.", ["crs_kos"]),
 "actuelle": ("Dialogue avec la Serbie facilité par l'Union européenne.", ["crs_kos"]),
 "militaire": ("La KFOR, force conduite par l'OTAN, est présente depuis 1999.", ["crs_kos"]),
 "organisations": ("ONU : mission MINUK. Union européenne : cinq États membres ne reconnaissent pas le Kosovo (Espagne, Grèce, Chypre, Roumanie, Slovaquie).", ["crs_kos"]),
},
"W. Sahara": {
 "localisation": ("Côte atlantique de l'Afrique du Nord-Ouest.", ["dppa_ws"]),
 "superficie": ("266 000 km².", ["dppa_ws", "ga_ws"]),
 "population": ("612 000 habitants (chiffre de l'ONU).", ["dppa_ws", "ga_ws"]),
 "origine": ("Revendications du Maroc et de la Mauritanie dans les années 1960 ; départ de l'Espagne en 1976, après la Marche verte de 1975.", ["mei_ws"]),
 "etapes": ("1963 : inscription sur la liste des territoires non autonomes. 1975-1976 : Marche verte et retrait espagnol. 2020 : les États-Unis reconnaissent la souveraineté marocaine. 31 octobre 2025 : résolution 2797. Début 2026 : reprise des négociations. Novembre 2026 : fin de la MINURSO.", ["ga_ws", "mei_ws", "sc_ws", "sg_minurso"]),
 "actuelle": ("La mission de l'ONU (MINURSO) a cessé ses activités, son mandat n'ayant pas été renouvelé. Le Secrétaire général souligne que les droits du peuple du territoire ne sont pas abolis pour autant.", ["sg_minurso"]),
 "reconnaissance": ("Les États-Unis reconnaissent la souveraineté marocaine (2020) ; plusieurs États européens soutiennent le plan d'autonomie, ce qui n'équivaut pas toujours à une reconnaissance de souveraineté.", ["mei_ws"]),
 "ressources": ("Pêche, phosphates et énergies renouvelables.", ["ga_ws"]),
 "organisations": ("Conseil de sécurité : la résolution 2797 prend le plan d'autonomie marocain comme base de négociation. Assemblée générale : le territoire reste sur la liste des territoires non autonomes.", ["sc_ws", "ga_ws"]),
},
"Taiwan": {
 "localisation": ("À l'est de la Chine continentale ; comprend aussi Penghu, Kinmen, Matsu, Pratas et Taiping.", ["crs_tw"]),
 "population": ("Environ 23,4 millions d'habitants.", ["crs_tw3"]),
 "geographie": ("Archipel séparé du continent par un détroit d'environ 70 milles marins au plus étroit.", ["crs_tw2"]),
 "origine": ("En 1949, le gouvernement de la République de Chine se replie sur l'île après la guerre civile.", ["crs_tw"]),
 "etapes": ("1683 : contrôle de la dynastie Qing. 1885 : province. 1895 : cession au Japon. 1945 : administration par la République de Chine. 1949 : repli du gouvernement. 1987 : levée de la loi martiale.", ["crs_tw"]),
 "strategie": ("Détroit de Taïwan et production d'environ 90 % des puces électroniques les plus avancées.", ["crs_tw3", "crs_tw2"]),
 "ressources": ("Industrie des semi-conducteurs de pointe.", ["crs_tw3"]),
 "militaire": ("Exercices répétés de l'armée chinoise depuis 2022 et pressions en « zone grise ».", ["crs_tw2"]),
 "evenements": ("2022 : grands exercices chinois après la visite de Nancy Pelosi.", ["crs_tw2"]),
},
"N. Cyprus": {
 "localisation": ("Partie nord de l'île de Chypre, en Méditerranée orientale : environ un tiers de l'île.", ["ap_cy"]),
 "origine": ("1974 : coup d'État soutenu par la junte grecque, puis intervention militaire turque.", ["ap_cy"]),
 "etapes": ("1974 : partition. 1983 : proclamation de la « République turque de Chypre du Nord ». 2017 : échec des négociations de Crans-Montana. 2020 : réouverture partielle de Varosha. Juillet 2026 : visite du Secrétaire général de l'ONU.", ["ap_cy"]),
 "militaire": ("Plus de 35 000 soldats turcs ; zone tampon de 180 km tenue par l'ONU (UNFICYP), qui coupe aussi Nicosie.", ["ap_cy", "unficyp"]),
 "ressources": ("Différend sur le gaz en mer autour de l'île.", ["ap_cy"]),
 "organisations": ("ONU : force de maintien de la paix UNFICYP et mission de bons offices.", ["unficyp"]),
},
"Crimea": {
 "localisation": ("Péninsule de la mer Noire.", ["reu_cr"]),
 "superficie": ("Environ 27 000 km².", ["reu_cr"]),
 "population": ("Environ 2 millions d'habitants avant la guerre (ordre de grandeur, année précise non donnée par la source).", ["reu_cr"]),
 "geographie": ("Chef-lieu : Simferopol.", ["reu_cr"]),
 "origine": ("Annexion par la Russie en mars 2014.", ["pbs_cr"]),
 "etapes": ("1944 : déportation des Tatars de Crimée. 1991 : partie de l'Ukraine indépendante. Années 1990 : accords sur la flotte russe de la mer Noire à Sébastopol. 2014 : annexion. 2018 : pont de Kertch.", ["afp_cr", "pbs_cr"]),
 "strategie": ("Accès à la mer Noire et base navale de Sébastopol.", ["afp_cr"]),
 "militaire": ("Le pont de Kertch a été frappé en octobre 2022, juillet 2023 et juin 2025.", ["pbs_cr"]),
 "evenements": ("Été 2026 : l'Ukraine intensifie ses frappes pour couper l'approvisionnement de la péninsule.", ["afp_cr"]),
},
"Abkhazia": {}, "South Ossetia": {},
"Transnistria": {
 "localisation": ("Bande de territoire sur la rive orientale du Dniestr, en Moldavie.", ["csis_tr"]),
 "population": ("Environ 300 000 habitants (ordre de grandeur, année non précisée).", ["csis_tr"]),
 "origine": ("Conflit armé à la fin de l'URSS, arrêté par un cessez-le-feu en 1992.", ["csis_tr"]),
 "etapes": ("1992 : cessez-le-feu. 1999 : engagement de retrait russe (sommet d'Istanbul), prévu pour fin 2002. 1er janvier 2025 : Gazprom cesse de livrer du gaz.", ["csis_tr", "gmf_tr"]),
 "actuelle": ("La Moldavie étend progressivement ses taxes à la région et vise un espace fiscal unique d'ici 2030.", ["nge_tr"]),
 "militaire": ("Environ 2 000 soldats russes et un ancien dépôt d'armes soviétiques.", ["csis_tr"]),
 "organisations": ("OSCE engagée dans la médiation ; le format de négociation « 5+2 » ne fonctionne plus.", ["csis_tr"]),
},
"Golan Heights": {
 "localisation": ("Plateau entre la Syrie et Israël.", ["pk_golan"]),
 "origine": ("Occupation par Israël en juin 1967.", ["sc_golan"]),
 "etapes": ("1967 : occupation. 1973 : guerre d'octobre. 31 mai 1974 : accord de désengagement et création de la FNUOD. 1981 : loi israélienne déclarée nulle par le Conseil de sécurité. 2019 : reconnaissance par les États-Unis. Décembre 2024 : entrée de l'armée israélienne dans la zone de séparation.", ["sc_golan", "pk_golan"]),
 "actuelle": ("L'armée israélienne est présente dans la zone de séparation depuis décembre 2024, ce que la FNUOD qualifie de violation de l'accord ; Israël dit vouloir rester.", ["pk_golan", "scr_golan"]),
 "militaire": ("Zone de séparation surveillée par la FNUOD, mandat en cours jusqu'au 31 décembre 2026.", ["sc_golan"]),
 "organisations": ("Conseil de sécurité : mandat de la FNUOD régulièrement renouvelé (résolution 2824).", ["sc_golan"]),
},
"Jammu and Kashmir": {
 "localisation": ("Himalaya occidental, entre l'Inde et le Pakistan.", ["cfr_kash"]),
 "origine": ("1947 : partition des Indes, rattachement à l'Inde et première guerre.", ["cfr_kash", "aj_kash"]),
 "etapes": ("1949 : ligne de cessez-le-feu. 1965 : guerre. 1972 : accord de Simla et Ligne de contrôle. 1999 : conflit de Kargil. Août 2019 : fin de l'autonomie (article 370) et division en deux territoires de l'Union indienne. 2025 : attentat de Pahalgam.", ["cfr_kash", "aj_kash"]),
 "actuelle": ("Depuis 2025, l'Inde a suspendu le traité des eaux de l'Indus et le Pakistan l'accord de Simla.", ["aj_kash"]),
 "ressources": ("Cours d'eau du bassin de l'Indus : Indus, Jhelum, Chenab.", ["aj_kash"]),
 "militaire": ("Face-à-face de deux puissances nucléaires.", ["cfr_kash"]),
},
"Kuril Is.": {
 "localisation": ("Entre Hokkaido et le Kamtchatka, en bordure de la mer d'Okhotsk.", ["nst_kur"]),
 "population": ("Environ 20 000 habitants (année non précisée).", ["nst_kur"]),
 "origine": ("Prise de contrôle soviétique à la fin de la Seconde Guerre mondiale ; aucun traité de paix depuis.", ["nst_kur"]),
 "etapes": ("1956 : déclaration commune prévoyant la remise de Habomai et Shikotan après un traité de paix, jamais signé. 1960 : Moscou revient sur cette offre. Mars 2022 : la Russie suspend les négociations de paix.", ["nst_kur"]),
 "strategie": ("Verrou de la mer d'Okhotsk, zone refuge des sous-marins russes.", ["nst_kur"]),
 "ressources": ("Pêche et rhénium.", ["nst_kur"]),
 "militaire": ("Bases et missiles russes.", ["nst_kur"]),
 "evenements": ("Août 2026 : le Japon proteste contre des manœuvres militaires russes près des îles.", ["mt_kur"]),
},
"Somaliland": {
 "localisation": ("Corne de l'Afrique, sur le golfe d'Aden ; frontières avec l'Éthiopie et Djibouti.", ["cfr_som"]),
 "geographie": ("Long littoral sur le golfe d'Aden.", ["cfr_som"]),
 "origine": ("Sécession proclamée en 1991, pendant la guerre civile somalienne.", ["cfr_som"]),
 "etapes": ("1991 : proclamation d'indépendance. 2016 : développement du port de Berbera avec DP World. 2024 : accord préliminaire avec l'Éthiopie sur un accès portuaire. 26 décembre 2025 : reconnaissance par Israël.", ["cfr_som"]),
 "strategie": ("Port de Berbera, près de l'entrée de la mer Rouge, face au Yémen.", ["cfr_som"]),
},
}
georgie = {
 "origine": ("Conflits du début des années 1990, puis guerre d'août 2008 entre la Russie et la Géorgie.", ["eeas_eumm"]),
 "etapes": ("7 août 2008 : guerre. 12 août 2008 : cessez-le-feu en six points, avec médiation de l'Union européenne. Puis déploiement de la mission de surveillance EUMM.", ["eeas_eumm"]),
 "militaire": ("Présence militaire russe, que l'Union européenne juge illégale faute de consentement géorgien.", ["eeas_2026"]),
 "organisations": ("Union européenne : régions sécessionnistes occupées ; sa mission EUMM surveille les lignes de démarcation administratives.", ["eeas_2026", "eeas_eumm"]),
 "localisation": ("Caucase du Sud.", ["eeas_eumm"]),
}
C["Abkhazia"] = dict(georgie); C["South Ossetia"] = dict(georgie)

BASE = {"souverainete": "revendications", "controle": "administration", "reconnaissance": "reconnaissances", "juridique": "statut"}
sortie = {}
for cle, t in base.items():
    sources, index = [], {}
    def ref(titre, url):
        if url not in index:
            index[url] = len(sources)
            sources.append({"titre": titre, "url": url, "consulte": LU})
        return index[url]
    champs = {}
    for champ, origine in BASE.items():
        if t.get(origine):
            champs[champ] = {"texte": t[origine], "s": [ref(x["titre"], x["url"]) for x in t["sources"]]}
    for champ, (texte, refs) in C.get(cle, {}).items():
        champs[champ] = {"texte": texte, "s": [ref(*SRC[r]) for r in refs]}
    if villes.get(cle):
        champs["villes"] = {"texte": ", ".join(villes[cle]) + ".", "s": [ref(*SRC["geonames"])]}
    if not sources:
        for x in t["sources"]:
            ref(x["titre"], x["url"])
    nom = t["nom"]
    slug = "".join(c if c.isascii() and c.isalnum() else " " for c in __import__("unicodedata").normalize("NFD", nom.lower()) if not __import__("unicodedata").combining(c))
    fiche = {"sources": sources, "champs": champs}
    if t.get("note"):
        fiche["avertissement"] = t["note"]
    sortie["-".join(slug.split())] = fiche
json.dump(sortie, open("public/data/fiches/territoire.json", "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
print(len(sortie), "fiches")
