#!/usr/bin/env python3
# Génère public/data/raw/ONU_OMP.json : les opérations de maintien de la paix de l'ONU.
# Liste, sigles, noms anglais et dates : liste officielle du Département des opérations de paix (DPO).
# Contexte, mandat, objectifs, étapes : Répertoire du Conseil de sécurité + actualités citées (docs/sources/onu.md).
# Un champ non documenté reste vide (la fiche affiche « pas encore documenté »). Positions : indicatives (placement du casque).
import json, os

OPS = []
def op(sigle, nom, en, lieu, lat, lon, debut, fin, mandat, obj, etapes=(), ctx="", statut="", sigle_fr="", src=()):
    OPS.append(dict(k=sigle, kf=sigle_fr, n=nom, en=en, lieu=lieu, ll=[lat, lon], d=debut, f=fin,
                    ctx=ctx, m=mandat, o=obj, et=list(etapes), st=statut, src=list(src)))

# ---------------- En cours ----------------
op("UNTSO", "Organisme des Nations Unies chargé de la surveillance de la trêve", "United Nations Truce Supervision Organization",
   "Moyen-Orient (quartier général à Jérusalem)", 31.75, 35.23, "1948-05", None,
   "Créé par la résolution 50 (1948) du Conseil de sécurité : observer les cessez-le-feu puis les armistices au Moyen-Orient.",
   "Surveiller les cessez-le-feu et les armistices ; ses observateurs assistent aussi la FNUOD et la FINUL.",
   ["29 mai 1948 : création ; c'est la première opération de maintien de la paix de l'ONU."],
   "Guerre israélo-arabe de 1948.", sigle_fr="ONUST")
op("UNMOGIP", "Groupe d'observateurs militaires des Nations Unies dans l'Inde et le Pakistan", "United Nations Military Observer Group in India and Pakistan",
   "Inde et Pakistan (Jammu-et-Cachemire)", 34.1, 74.8, "1949-01", None,
   "Résolution 47 (1948) : surveiller le cessez-le-feu au Jammu-et-Cachemire.",
   "Observer le cessez-le-feu entre l'Inde et le Pakistan.",
   ["21 avril 1948 : résolution 47.", "24 janvier 1949 : arrivée des observateurs.", "Depuis, observation du cessez-le-feu du 17 décembre 1971."],
   "Différend entre l'Inde et le Pakistan sur le Cachemire.")
op("UNFICYP", "Force des Nations Unies chargée du maintien de la paix à Chypre", "United Nations Peacekeeping Force in Cyprus",
   "Chypre", 35.17, 33.36, "1964-03", None,
   "Résolution 186 (1964) : empêcher la reprise des combats entre Chypriotes grecs et Chypriotes turcs ; tâches élargies après 1974 (lignes de cessez-le-feu, zone tampon).",
   "Surveiller les lignes de cessez-le-feu et la zone tampon, appuyer les bons offices du Secrétaire général.",
   ["4 mars 1964 : création.", "1974 : nouvelles tâches après les événements de l'année.", "Mandat actuel jusqu'au 31 janvier 2027."],
   "Affrontements entre les communautés grecque et turque de l'île.", sigle_fr="UNFICYP", src=[("Wikipédia — UNFICYP (mandat jusqu'au 31 janvier 2027) ; piste, à recouper", "https://en.wikipedia.org/wiki/United_Nations_Peacekeeping_Force_in_Cyprus")])
op("UNDOF", "Force des Nations Unies chargée d'observer le désengagement", "United Nations Disengagement Observer Force",
   "Golan (entre Israël et la Syrie)", 33.1, 35.85, "1974-06", None,
   "Résolution 350 (1974) : maintenir le cessez-le-feu entre Israël et la Syrie et surveiller l'accord de désengagement.",
   "Faire respecter le cessez-le-feu et superviser les zones prévues par l'accord de 1974.",
   ["31 mai 1974 : résolution 350.", "16 décembre 2026 : un tir d'artillerie israélien tue quatre Casques bleus népalais.", "17 décembre 2026 : résolution 2842, mandat prolongé jusqu'au 30 juin 2027."],
   "Guerre de 1967 puis accord de désengagement entre Israël et la Syrie.", sigle_fr="FNUOD",
   src=[("Mirage News — résolution 2842 (UNDOF, 30 juin 2027), reprise d'un communiqué ONU", "https://www.miragenews.com/security-council-renews-undof-mandate-seeks-1796927/")])
op("UNIFIL", "Force intérimaire des Nations Unies au Liban", "United Nations Interim Force in Lebanon",
   "Sud du Liban", 33.2, 35.4, "1978-03", "2026-12-31",
   "Résolution 425 (1978) : confirmer le retrait israélien du sud du Liban et aider le Liban à y rétablir son autorité ; mandat ajusté après 1982 et 2000, élargi en août 2006.",
   "Faire appliquer la résolution 1701 (2006), notamment le respect de la « Ligne bleue ».",
   ["19 mars 1978 : création.", "Août 2006 : mandat élargi après la guerre entre Israël et le Hezbollah.", "28 août 2025 : résolution 2790, dernière prolongation jusqu'au 31 décembre 2026.", "18 décembre 2026 : résolution 2844, tâches pendant le retrait.", "2027 : retrait progressif, à achever au plus tard le 31 décembre 2027."],
   "Intervention israélienne au Liban en 1978.", statut="Fin du mandat le 31 décembre 2026, puis retrait en 2027.", sigle_fr="FINUL",
   src=[("ONU — résolution 2790 (2025) sur la FINUL", "https://peacekeeping.un.org/en/node/130538"), ("Agence Anadolu — résolution 2844 (2026) et retrait de la FINUL", "https://aa.com.tr/en/middle-east/unifil-outlines-tasks-for-2027-withdrawal-from-lebanon/4164583")])
op("UNMIK", "Mission d'administration intérimaire des Nations Unies au Kosovo", "United Nations Interim Administration Mission in Kosovo",
   "Kosovo", 42.66, 21.17, "1999-06", None,
   "Résolution 1244 (1999) : assurer une administration transitoire et développer des institutions d'autonomie.",
   "Administration provisoire du territoire et mise en place d'institutions.",
   ["10 juin 1999 : résolution 1244."], "Crise du Kosovo à la fin des années 1990.", sigle_fr="MINUK")
op("UNISFA", "Force intérimaire de sécurité des Nations Unies pour Abyei", "United Nations Interim Security Force for Abyei",
   "Abyei (entre le Soudan et le Soudan du Sud)", 9.6, 28.45, "2011-06", None,
   "Surveiller et vérifier le retrait des forces d'Abyei, faciliter l'aide humanitaire ; appui au mécanisme conjoint de surveillance de la frontière.",
   "Sécurité d'Abyei, territoire disputé, et appui au dialogue.",
   ["27 juin 2011 : création.", "13 novembre 2026 : résolution 2838, mandat prolongé jusqu'au 15 novembre 2027."],
   "Statut d'Abyei non réglé entre le Soudan et le Soudan du Sud.", sigle_fr="FISNUA",
   src=[("UNISFA — résolution 2838 (2026)", "https://unisfa.unmissions.org/en/news/security-council-extends-united-nations-interim-security-force-for-abyei-adopting")])
op("UNMISS", "Mission des Nations Unies au Soudan du Sud", "United Nations Mission in the Republic of South Sudan",
   "Soudan du Sud", 4.85, 31.6, "2011-07", None,
   "Consolider la paix et la sécurité, créer les conditions du développement et renforcer la capacité du gouvernement à gouverner.",
   "Paix, sécurité et appui au nouvel État.",
   ["8 juillet 2011 : création.", "30 avril 2026 : résolution 2820, mandat prolongé jusqu'au 30 avril 2027."],
   "Indépendance du Soudan du Sud en 2011.", sigle_fr="MINUSS",
   src=[("Conseil de sécurité — cycles des mandats 2026 (résolution 2820)", "https://main.un.org/securitycouncil/sites/default/files/2026/reporting_and_mandate_cycles.pdf")])
op("MONUSCO", "Mission de l'Organisation des Nations Unies pour la stabilisation en République démocratique du Congo", "United Nations Organization Stabilization Mission in the Democratic Republic of the Congo",
   "République démocratique du Congo (est)", -1.68, 29.22, "2010-07", None,
   "Résolution 1925 (2010) : protéger les civils, le personnel humanitaire et les défenseurs des droits de l'homme, appuyer la stabilisation et la consolidation de la paix.",
   "Protection des civils et stabilisation.",
   ["28 mai 2010 : résolution 1925, la MONUSCO succède à la MONUC.", "18 décembre 2026 : résolution 2845, mandat prolongé jusqu'au 20 décembre 2027."],
   "Suite de la MONUC ; violences persistantes dans l'est du pays.",
   src=[("Security Council Report — résolution 2845 (MONUSCO, 20 décembre 2027)", "https://www.securitycouncilreport.org/whatsinblue/2026/12/democratic-republic-of-the-congo-vote-on-monusco-mandate-renewal-4.php")])
op("MINUSCA", "Mission multidimensionnelle intégrée des Nations Unies pour la stabilisation en Centrafrique", "United Nations Multidimensional Integrated Stabilization Mission in the Central African Republic",
   "République centrafricaine", 4.37, 18.56, "2014-04", None,
   "Résolution 2149 (2014) : protéger les civils (priorité), appuyer la transition, l'aide humanitaire, les droits de l'homme, la justice et le désarmement.",
   "Protection des civils et appui à l'autorité de l'État.",
   ["2014 : résolution 2149.", "12 novembre 2026 : mandat prolongé jusqu'au 15 novembre 2027."],
   "Crise en République centrafricaine.",
   src=[("France Diplomatie — renouvellement de la MINUSCA (12 novembre 2026)", "https://www.diplomatie.gouv.fr/en/presse-et-ressources/decouvrir-et-informer/actualites/republique-centrafricaine-renouvellement-du-mandat-de-la-minusca"), ("ONU Médias — MINUSCA jusqu'au 15 novembre 2027", "https://media.un.org/unifeed/en/asset/d368/d3686955")])

# ---------------- Terminées : Moyen-Orient et Asie ----------------
op("UNEF I", "Première Force d'urgence des Nations Unies", "First United Nations Emergency Force", "Égypte (Sinaï et Gaza)", 30.2, 33.6, "1956-11", "1967-06", "", "", sigle_fr="FUNU I")
op("UNEF II", "Deuxième Force d'urgence des Nations Unies", "Second United Nations Emergency Force", "Égypte (canal de Suez et Sinaï)", 30.3, 32.5, "1973-10", "1979-07",
   "Superviser le cessez-le-feu entre l'Égypte et Israël, puis les accords de désengagement de 1974 et 1975, avec des zones tampons.", "Séparer les forces égyptiennes et israéliennes.", ctx="Guerre d'octobre 1973.", sigle_fr="FUNU II")
op("UNOGIL", "Groupe d'observation des Nations Unies au Liban", "United Nations Observation Group in Lebanon", "Liban", 33.9, 35.5, "1958-06", "1958-12",
   "Empêcher l'infiltration illégale d'armes et de personnes par les frontières du Liban.", "Surveiller les frontières.", ["11 juin 1958 : création.", "9 décembre 1958 : fin."], "Crise libanaise de 1958.", sigle_fr="GONUL")
op("UNYOM", "Mission d'observation des Nations Unies au Yémen", "United Nations Yemen Observation Mission", "Yémen", 15.35, 44.2, "1963-07", "1964-09",
   "Observer le désengagement convenu entre l'Arabie saoudite et la République arabe unie.", "Vérifier le désengagement.", ["4 septembre 1964 : fin du mandat."])
op("UNIPOM", "Mission d'observation des Nations Unies pour l'Inde et le Pakistan", "United Nations India-Pakistan Observation Mission", "Frontière indo-pakistanaise (hors Cachemire)", 31.6, 74.4, "1965-09", "1966-03",
   "Superviser le cessez-le-feu et le retrait des troupes le long de la frontière, hors Jammu-et-Cachemire.", "Vérifier le retrait des forces.", ["20 septembre 1965 : création.", "22 mars 1966 : fin."], "Guerre indo-pakistanaise de 1965.")
op("UNGOMAP", "Mission de bons offices des Nations Unies en Afghanistan et au Pakistan", "United Nations Good Offices Mission in Afghanistan and Pakistan", "Afghanistan et Pakistan", 34.5, 69.2, "1988-05", "1990-03",
   "Appuyer les accords de Genève : surveiller la non-ingérence, le retrait des troupes soviétiques et le retour des réfugiés.", "Vérifier l'application des accords de Genève.", ["15 mai 1988 : création.", "15 mars 1990 : fin, tâches accomplies."], "Présence militaire soviétique en Afghanistan.")
op("UNIIMOG", "Groupe d'observateurs militaires des Nations Unies pour l'Iran et l'Irak", "United Nations Iran-Iraq Military Observer Group", "Frontière entre l'Iran et l'Irak", 33.3, 45.9, "1988-08", "1991-02",
   "Vérifier et superviser le cessez-le-feu et le retrait des forces vers les frontières reconnues.", "Faire respecter le cessez-le-feu.", ["9 août 1988 : création.", "28 février 1991 : fin."], "Guerre entre l'Iran et l'Irak.")
op("UNIKOM", "Mission d'observation des Nations Unies pour l'Iraq et le Koweït", "United Nations Iraq-Kuwait Observation Mission", "Frontière entre l'Irak et le Koweït", 30.1, 47.7, "1991-04", "2003-10",
   "Surveiller la zone démilitarisée le long de la frontière, dissuader et signaler les violations.", "Surveiller la zone démilitarisée.", ["9 avril 1991 : création.", "6 octobre 2003 : fin."], "Guerre du Golfe.", sigle_fr="MONUIK")
op("UNAMIC", "Mission préparatoire des Nations Unies au Cambodge", "United Nations Advance Mission in Cambodia", "Cambodge", 11.55, 104.9, "1991-10", "1992-03",
   "Aider à maintenir le cessez-le-feu avant le déploiement de l'APRONUC et sensibiliser au danger des mines.", "Préparer l'APRONUC.", ["16 octobre 1991 : création.", "Mars 1992 : absorbée par l'APRONUC."], "Accords de Paris du 23 octobre 1991.", sigle_fr="MIPRENUC")
op("UNTAC", "Autorité provisoire des Nations Unies au Cambodge", "United Nations Transitional Authority in Cambodia", "Cambodge", 12.6, 104.9, "1992-03", "1993-09",
   "Appliquer les accords de Paris : organiser des élections libres et assumer une partie de l'administration.", "Mettre en œuvre les accords de paix.", ["28 février 1992 : création."], "Accords de Paris du 23 octobre 1991.", sigle_fr="APRONUC")
op("UNMOT", "Mission d'observation des Nations Unies au Tadjikistan", "United Nations Mission of Observers in Tajikistan", "Tadjikistan", 38.56, 68.78, "1994-12", "2000-05",
   "Surveiller un cessez-le-feu, puis l'application de l'accord de paix de 1997.", "Accompagner la paix.", ["1994 : création.", "15 mai 2000 : fin."], "Guerre civile au Tadjikistan.", sigle_fr="MONUT")
op("UNSF", "Force de sécurité des Nations Unies en Nouvelle-Guinée occidentale", "United Nations Security Force in West New Guinea", "Nouvelle-Guinée occidentale", -2.5, 140.7, "1962-10", "1963-04", "", "")
op("UNSMIS", "Mission de supervision des Nations Unies en République arabe syrienne", "United Nations Supervision Mission in Syria", "Syrie", 33.51, 36.3, "2012-04", "2012-08",
   "Résolution 2043 (2012) : observer l'arrêt des violences et appuyer un plan en six points.", "Vérifier l'arrêt des violences.", ["21 avril 2012 : création.", "15 juin 2012 : activités suspendues.", "19 août 2012 : fin."], "Conflit syrien.", sigle_fr="MISNUS")

# ---------------- Terminées : Afrique ----------------
op("ONUC", "Opération des Nations Unies au Congo", "United Nations Operation in the Congo", "Congo (Léopoldville)", -4.3, 15.3, "1960-07", "1964-06",
   "Assurer le retrait des forces belges et aider le gouvernement à maintenir l'ordre ; mandat élargi ensuite à l'intégrité territoriale, à la prévention de la guerre civile et au départ des mercenaires.",
   "Préserver l'intégrité et l'indépendance du Congo.", ["Juillet 1960 : création."], "Indépendance du Congo et intervention belge en 1960.")
op("UNAVEM I", "Mission de vérification des Nations Unies en Angola I", "United Nations Angola Verification Mission I", "Angola", -8.8, 13.2, "1989-01", "1991-06",
   "Vérifier le retrait des troupes cubaines selon le calendrier convenu entre l'Angola et Cuba.", "Vérifier un retrait militaire.", ["20 décembre 1988 : création.", "25 mai 1991 : mission accomplie."])
op("UNAVEM II", "Mission de vérification des Nations Unies en Angola II", "United Nations Angola Verification Mission II", "Angola", -12.7, 15.7, "1991-06", "1995-02",
   "Vérifier le cessez-le-feu entre le gouvernement et l'UNITA, observer la police et les élections.", "Accompagner la paix.", ["30 mai 1991 : création."], "Guerre civile angolaise.")
op("UNAVEM III", "Mission de vérification des Nations Unies en Angola III", "United Nations Angola Verification Mission III", "Angola", -12.3, 17.7, "1995-02", "1997-06",
   "Aider le gouvernement et l'UNITA à rétablir la paix et à se réconcilier.", "Réconciliation nationale.", ["8 février 1995 : création."], "Guerre civile angolaise.")
op("MONUA", "Mission d'observation des Nations Unies en Angola", "United Nations Observer Mission in Angola", "Angola", -10.0, 19.0, "1997-06", "1999-02",
   "Aider les parties à consolider la paix et la réconciliation et soutenir la démocratie.", "Consolidation de la paix.", ["30 juin 1997 : création.", "26 février 1999 : fin, les conditions d'une présence de l'ONU ayant disparu."], "Guerre civile angolaise.")
op("UNTAG", "Groupe d'assistance des Nations Unies pour la période de transition", "United Nations Transition Assistance Group", "Namibie", -22.56, 17.08, "1989-04", "1990-03",
   "Appliquer le plan de règlement (résolutions 435 (1978) et 629 (1989)) : des élections libres sous supervision de l'ONU.", "Conduire la Namibie à l'indépendance.", ["21 mars 1990 : indépendance de la Namibie et fin de la mission."], "Administration de la Namibie par l'Afrique du Sud.", sigle_fr="GANUPT")
op("MINURSO", "Mission des Nations Unies pour l'organisation d'un référendum au Sahara occidental", "United Nations Mission for the Referendum in Western Sahara", "Sahara occidental", 27.15, -13.2, "1991-04", "2026-11",
   "Résolution 690 (1991) : organiser un référendum d'autodétermination libre et régulier et surveiller le cessez-le-feu entre le Maroc et le Front Polisario.",
   "Référendum d'autodétermination et cessez-le-feu.", ["29 avril 1991 : création.", "31 octobre 2025 : résolution 2797, mandat prolongé jusqu'au 31 octobre 2026.", "30 octobre 2026 : le Conseil ne parvient pas à renouveler le mandat.", "1er novembre 2026 : arrêt des opérations et début de la liquidation."],
   "Propositions de règlement acceptées par le Maroc et le Front Polisario en 1988. Le référendum n'a pas eu lieu.", statut="Opérations arrêtées le 1er novembre 2026 (mandat non renouvelé) ; liquidation en cours.",
   src=[("MINURSO — fin des opérations le 1er novembre 2026", "https://minurso.unmissions.org/en"), ("ONU — point de presse du 2 novembre 2026", "https://un.org/sg/en/content/highlight/2026-11-02.html")])
op("UNOSOM I", "Opération des Nations Unies en Somalie I", "United Nations Operation in Somalia I", "Somalie", 2.05, 45.32, "1992-04", "1993-03",
   "Surveiller le cessez-le-feu à Mogadiscio, protéger le personnel et les vivres, escorter l'aide.", "Acheminer l'aide humanitaire.", ["24 avril 1992 : création."], "Guerre civile et famine en Somalie.", sigle_fr="ONUSOM I")
op("UNOSOM II", "Opération des Nations Unies en Somalie II", "United Nations Operation in Somalia II", "Somalie", 3.1, 43.65, "1993-03", "1995-03",
   "Créer, y compris par des mesures coercitives, un environnement sûr pour l'aide humanitaire ; désarmement et réconciliation.", "Poursuivre l'action de la Force d'intervention unifiée.", ["Mars 1993 : création.", "Début mars 1995 : retrait."], "Guerre civile en Somalie.", sigle_fr="ONUSOM II")
op("ONUMOZ", "Opération des Nations Unies au Mozambique", "United Nations Operation in Mozambique", "Mozambique", -25.97, 32.58, "1992-12", "1994-12",
   "Aider à appliquer l'Accord général de paix : cessez-le-feu, retrait des forces étrangères, couloirs de transport, processus électoral.", "Mettre en œuvre la paix.", ["1992 : création."], "Guerre entre le gouvernement et la RENAMO.")
# UNOMSA (Afrique du Sud) : absente de la liste officielle des 71 opérations, donc non affichée.
op("UNOMUR", "Mission d'observation des Nations Unies en Ouganda-Rwanda", "United Nations Observer Mission Uganda-Rwanda", "Frontière entre l'Ouganda et le Rwanda", -1.2, 29.9, "1993-06", "1994-09",
   "Surveiller la frontière et vérifier qu'aucune aide militaire n'entre au Rwanda.", "Surveillance de la frontière.", ["22 juin 1993 : création.", "21 septembre 1994 : fin."])
op("UNAMIR", "Mission des Nations Unies pour l'assistance au Rwanda", "United Nations Assistance Mission for Rwanda", "Rwanda", -1.95, 30.06, "1993-10", "1996-03",
   "Au départ, appliquer l'accord de paix d'Arusha ; mandat et effectifs modifiés plusieurs fois pendant et après le génocide.", "Appliquer les accords d'Arusha.", ["4 août 1993 : accord d'Arusha.", "1994 : génocide ; le mandat est modifié.", "8 mars 1996 : fin."], "Guerre au Rwanda et génocide de 1994.", sigle_fr="MINUAR")
op("UNOMIL", "Mission d'observation des Nations Unies au Libéria", "United Nations Observer Mission in Liberia", "Libéria", 6.3, -10.8, "1993-09", "1997-09",
   "Bons offices à l'appui de la CEDEAO et du gouvernement de transition ; enquêtes, démobilisation, aide humanitaire, observation des élections.", "Appliquer les accords de paix.", ["22 septembre 1993 : création.", "1997 : remplacée par un bureau de l'ONU (UNOL)."], "Guerre civile libérienne.", sigle_fr="MONUL")
op("UNASOG", "Groupe d'observateurs des Nations Unies dans la bande d'Aouzou", "United Nations Aouzou Strip Observer Group", "Bande d'Aouzou (Tchad)", 21.8, 17.4, "1994-05", "1994-06",
   "Surveiller et certifier le retrait de l'administration et des forces libyennes.", "Exécuter l'arrêt de la Cour internationale de Justice.", ["1994 : mission créée puis achevée."], "Différend entre la Libye et le Tchad, tranché par la Cour internationale de Justice.")
op("MINURCA", "Mission des Nations Unies en République centrafricaine", "United Nations Mission in the Central African Republic", "République centrafricaine", 5.6, 19.4, "1998-04", "2000-02",
   "Sécurité à Bangui et aux environs, suivi des armes récupérées, formation de la police, appui aux élections législatives.", "Stabiliser la capitale.", ["15 février 2000 : fin."], sigle_fr="MINURCA")
op("UNOMSIL", "Mission d'observation des Nations Unies en Sierra Leone", "United Nations Observer Mission in Sierra Leone", "Sierra Leone", 8.48, -13.23, "1998-07", "1999-10",
   "Surveiller le désarmement des combattants et la réorganisation des forces de sécurité.", "Accompagner la sortie de guerre.", ["13 juillet 1998 : création.", "1999 : la MINUSIL lui succède."], "Guerre civile (rébellion du RUF).", sigle_fr="MONUSIL")
op("UNAMSIL", "Mission des Nations Unies en Sierra Leone", "United Nations Mission in Sierra Leone", "Sierra Leone", 8.0, -11.3, "1999-10", "2005-12",
   "Aider à appliquer l'accord de paix de Lomé et le désarmement, la démobilisation et la réintégration des combattants.", "Appliquer l'accord de Lomé.", ["22 octobre 1999 : création.", "Décembre 2005 : fin, remplacée par un bureau de l'ONU (BINUSIL)."], "Guerre civile en Sierra Leone.", sigle_fr="MINUSIL")
op("MONUC", "Mission de l'Organisation des Nations Unies en République démocratique du Congo", "United Nations Organization Mission in the Democratic Republic of the Congo", "République démocratique du Congo", -4.0, 21.5, "1999-11", "2010-06",
   "Résolution 1279 (1999) : observer le cessez-le-feu et le désengagement des forces ; mandat élargi ensuite.", "Appliquer l'accord de Lusaka.", ["Juillet 1999 : accord de cessez-le-feu de Lusaka.", "30 novembre 1999 : création.", "2010 : devient la MONUSCO."], "Guerre impliquant la RDC et cinq États de la région.")
op("UNMEE", "Mission des Nations Unies en Éthiopie et en Érythrée", "United Nations Mission in Ethiopia and Eritrea", "Frontière entre l'Éthiopie et l'Érythrée", 14.8, 39.0, "2000-07", "2008-07",
   "Résolution 1312 (2000) : maintenir le cessez-le-feu et veiller au respect des engagements de sécurité.", "Surveiller le cessez-le-feu.", ["31 juillet 2000 : création.", "31 juillet 2008 : fin (résolution 1827)."], "Guerre frontalière entre l'Éthiopie et l'Érythrée.", sigle_fr="MINUEE")
op("MINUCI", "Mission des Nations Unies en Côte d'Ivoire", "United Nations Mission in Côte d'Ivoire", "Côte d'Ivoire", 6.83, -5.28, "2003-05", "2004-04",
   "Mission politique de l'ONU (mai 2003), précédant l'ONUCI. Elle figure dans la liste officielle des opérations de maintien de la paix, bien que le Répertoire du Conseil de sécurité la qualifie de mission politique.", "Préparer le règlement de la crise.", ["2004 : l'ONUCI prend le relais."], "Crise ivoirienne.")
op("UNOCI", "Opération des Nations Unies en Côte d'Ivoire", "United Nations Operation in Côte d'Ivoire", "Côte d'Ivoire", 5.35, -4.0, "2004-04", "2017-06",
   "Résolution 1528 (2004) : prendre le relais de la MINUCI et des forces de la CEDEAO.", "Accompagner la sortie de crise.", ["4 avril 2004 : création.", "30 juin 2017 : fin (résolution 2284), après 13 ans."], "Crise ivoirienne.", sigle_fr="ONUCI")
op("UNMIL", "Mission des Nations Unies au Libéria", "United Nations Mission in Liberia", "Libéria", 7.0, -9.5, "2003-09", "2018-03",
   "Résolution 1509 (2003), chapitre VII : appuyer le cessez-le-feu, le processus de paix et la réforme de la sécurité.", "Stabiliser le pays après la deuxième guerre civile.", ["19 septembre 2003 : création.", "30 mars 2018 : fin (résolution 2333)."], "Deuxième guerre civile libérienne.", sigle_fr="MINUL")
op("ONUB", "Opération des Nations Unies au Burundi", "United Nations Operation in Burundi", "Burundi", -3.38, 29.36, "2004-06", "2006-12",
   "Aider les Burundais à rétablir la paix et la réconciliation selon l'accord d'Arusha du 28 août 2000.", "Appliquer l'accord d'Arusha.", ["21 mai 2004 : création.", "31 décembre 2006 : fin, remplacée par un bureau de l'ONU (BINUB)."], "Conflit burundais.")
op("UNMIS", "Mission des Nations Unies au Soudan", "United Nations Mission in the Sudan", "Soudan", 15.5, 32.56, "2005-03", "2011-07",
   "Appuyer l'Accord de paix global du 9 janvier 2005 ; fonctions humanitaires et de droits de l'homme.", "Appliquer l'accord de paix.", ["24 mars 2005 : création.", "11 juillet 2011 : fin, au terme de la période de transition."], "Guerre entre le Nord et le Sud du Soudan.", sigle_fr="MINUS")
op("UNAMID", "Opération hybride Union africaine - Nations Unies au Darfour", "African Union-United Nations Hybrid Operation in Darfur", "Darfour (Soudan)", 13.6, 25.35, "2007-07", "2020-12",
   "Résolution 1769 (2007) : appuyer l'accord de paix pour le Darfour, à la suite d'une mission de l'Union africaine.", "Paix au Darfour.", ["31 juillet 2007 : création.", "31 décembre 2007 : relève de la mission africaine (AMIS).", "31 décembre 2020 : fin (résolution 2559)."], "Conflit du Darfour.", sigle_fr="MINUAD")
op("MINURCAT", "Mission des Nations Unies en République centrafricaine et au Tchad", "United Nations Mission in the Central African Republic and Chad", "Est du Tchad et Centrafrique", 13.8, 20.8, "2007-09", "2010-12",
   "Protéger les civils, promouvoir les droits de l'homme et la paix régionale ; composante militaire à partir de 2009, à la suite d'une force de l'Union européenne.", "Protection des civils.", ["25 septembre 2007 : création.", "31 décembre 2010 : fin à la demande du Tchad (résolution 1923)."])
op("MINUSMA", "Mission multidimensionnelle intégrée des Nations Unies pour la stabilisation au Mali", "United Nations Multidimensional Integrated Stabilization Mission in Mali", "Mali", 16.3, -0.05, "2013-04", "2023-12",
   "Résolution 2100 (2013) : stabiliser les principales agglomérations et rétablir l'autorité de l'État ; après 2015, appui à l'accord de paix.", "Stabilisation du Mali.", ["2013 : création.", "2015 : accord pour la paix et la réconciliation ; mandat ajusté.", "Décembre 2023 : fin."], "Crise au Mali.")

# ---------------- Terminées : Amériques ----------------
op("DOMREP", "Mission du représentant du Secrétaire général en République dominicaine", "Mission of the Representative of the Secretary-General in the Dominican Republic", "République dominicaine", 18.47, -69.9, "1965-05", "1966-10", "", "")
op("ONUCA", "Groupe d'observateurs des Nations Unies en Amérique centrale", "United Nations Observer Group in Central America", "Amérique centrale", 14.1, -87.2, "1989-11", "1992-01",
   "Vérifier que cinq gouvernements cessent d'aider les forces irrégulières et insurgées ; aider à démobiliser la « Résistance nicaraguayenne ».", "Vérification régionale.", ["Novembre 1989 : création.", "Janvier 1992 : fin."], "Conflits d'Amérique centrale.")
op("ONUSAL", "Mission d'observation des Nations Unies en El Salvador", "United Nations Observer Mission in El Salvador", "El Salvador", 13.7, -89.2, "1991-07", "1995-04",
   "Vérifier les accords de paix : cessez-le-feu, réformes de l'armée, de la police, de la justice et du système électoral, droits de l'homme.", "Appliquer les accords de paix.", ["30 avril 1995 : fin."], "Guerre entre le gouvernement et le FMLN.")
op("MINUGUA", "Mission de vérification des Nations Unies au Guatemala", "United Nations Verification Mission in Guatemala", "Guatemala", 14.63, -90.5, "1997-01", "1997-05",
   "Vérifier l'accord de cessez-le-feu de décembre 1996.", "Vérifier le cessez-le-feu.", ["Mai 1997 : fin."], "Fin de la guerre civile guatémaltèque.")
H = "Haïti"
op("UNMIH", "Mission des Nations Unies en Haïti", "United Nations Mission in Haiti", H, 18.54, -72.34, "1993-09", "1996-06",
   "Appliquer l'accord de Governors Island, puis maintenir un environnement stable, réformer l'armée et la police et appuyer les élections.", "Rétablir la stabilité.", ["Septembre 1993 : création."], "Crise politique haïtienne.", sigle_fr="MINUHA")
op("UNSMIH", "Mission d'appui des Nations Unies en Haïti", "United Nations Support Mission in Haiti", H, 18.6, -72.3, "1996-07", "1997-07",
   "Professionnaliser la police et maintenir un environnement sûr.", "Appui à la police.", ["28 juin 1996 : création.", "31 juillet 1997 : fin."], sigle_fr="MANUH")
op("UNTMIH", "Mission de transition des Nations Unies en Haïti", "United Nations Transition Mission in Haiti", H, 18.5, -72.3, "1997-08", "1997-12",
   "Appuyer la professionnalisation de la police pendant quatre mois.", "Transition.", ["30 juillet 1997 : création.", "30 novembre 1997 : fin."])
op("MIPONUH", "Mission de police civile des Nations Unies en Haïti", "United Nations Civilian Police Mission in Haiti", H, 18.55, -72.25, "1997-12", "2000-03",
   "Aider à professionnaliser la police nationale.", "Appui à la police.", ["28 novembre 1997 : création.", "Mars 2000 : relais par une mission créée par l'Assemblée générale (MICAH)."])
op("MINUSTAH", "Mission des Nations Unies pour la stabilisation en Haïti", "United Nations Stabilization Mission in Haiti", H, 18.58, -72.35, "2004-06", "2017-10",
   "Résolution 1542 (2004) : stabiliser le pays, à la suite d'une force multinationale intérimaire.", "Stabilisation.", ["30 avril 2004 : création.", "15 octobre 2017 : fin (résolution 2350)."], "Crise haïtienne de 2004.")
op("MINUJUSTH", "Mission des Nations Unies pour l'appui à la justice en Haïti", "United Nations Mission for Justice Support in Haiti", H, 18.52, -72.4, "2017-10", "2019-10",
   "Résolution 2350 (2017) : renforcer les institutions de l'État de droit après la MINUSTAH.", "Justice et État de droit.", ["15 octobre 2019 : fin (résolution 2466)."])

# ---------------- Terminées : Europe et Timor ----------------
YU = "Ex-Yougoslavie"
op("UNPROFOR", "Force de protection des Nations Unies", "United Nations Protection Force", "Ex-Yougoslavie (Croatie, Bosnie-Herzégovine, Macédoine)", 43.85, 18.4, "1992-02", "1995-03",
   "Arrangement provisoire pour créer les conditions de paix : zones démilitarisées en Croatie, protection des civils, retour des déplacés.", "Protéger les civils et préparer un règlement.", ["21 février 1992 : création.", "1995 : remplacée par plusieurs missions (UNCRO, UNPREDEP, mission en Bosnie)."], "Guerres de dissolution de la Yougoslavie.", sigle_fr="FORPRONU")
op("UNCRO", "Opération des Nations Unies pour le rétablissement de la confiance en Croatie", "United Nations Confidence Restoration Operation in Croatia", "Croatie", 45.3, 16.0, "1995-05", "1996-01",
   "Succéder à la FORPRONU en Croatie : appliquer un cessez-le-feu, surveiller les frontières et Prevlaka.", "Rétablir la confiance.", ["31 mars 1995 : création.", "15 janvier 1996 : fin."], YU + ".", sigle_fr="ONURC")
op("UNPREDEP", "Force de déploiement préventif des Nations Unies", "United Nations Preventive Deployment Force", "Macédoine (du Nord)", 41.99, 21.43, "1995-03", "1999-02",
   "Surveiller les zones frontalières pour repérer tout ce qui menacerait la stabilité.", "Prévenir l'extension du conflit.", ["31 mars 1995 : création.", "28 février 1999 : fin."], YU + ".", sigle_fr="FORDEPRENU")
op("UNMIBH", "Mission des Nations Unies en Bosnie-Herzégovine", "United Nations Mission in Bosnia and Herzegovina", "Bosnie-Herzégovine", 44.2, 17.9, "1995-12", "2002-12",
   "Construire l'État de droit : réforme de la police et évaluation du système judiciaire.", "État de droit.", ["21 décembre 1995 : création.", "31 décembre 2002 : fin, relayée par une mission de police de l'Union européenne."], YU + ".", sigle_fr="MINUBH")
op("UNTAES", "Administration transitoire des Nations Unies pour la Slavonie orientale, la Baranja et le Srem occidental", "United Nations Transitional Administration for Eastern Slavonia, Baranja and Western Sirmium", "Est de la Croatie", 45.55, 18.7, "1996-01", "1998-01",
   "Démilitarisation, retour des réfugiés, police temporaire et administration civile.", "Réintégration pacifique de la région à la Croatie.", ["15 janvier 1996 : création.", "Janvier 1998 : fin."], YU + ".", sigle_fr="ATNUSO")
op("UNMOP", "Mission d'observation des Nations Unies à Prevlaka", "United Nations Mission of Observers in Prevlaka", "Presqu'île de Prevlaka (Croatie)", 42.4, 18.53, "1996-01", "2002-12",
   "Surveiller la démilitarisation de la presqu'île de Prevlaka, disputée.", "Surveillance.", ["15 janvier 1996 : création.", "15 décembre 2002 : fin."], YU + ".", sigle_fr="MONUP")
op("UNCPSG", "Groupe d'appui de la police civile des Nations Unies", "United Nations Civilian Police Support Group", "Région du Danube (Croatie)", 45.35, 19.0, "1998-01", "1998-10",
   "Surveiller la police croate dans la région du Danube, notamment pour le retour des personnes déplacées.", "Suivi de la police.", ["19 décembre 1997 : création.", "15 octobre 1998 : fin."], YU + ".")
op("UNOMIG", "Mission d'observation des Nations Unies en Géorgie", "United Nations Observer Mission in Georgia", "Géorgie (Abkhazie)", 43.0, 41.0, "1993-08", "2009-06",
   "Résolution 849 (1993) : vérifier le cessez-le-feu entre la Géorgie et les autorités abkhazes.", "Vérifier le cessez-le-feu.", ["9 juillet 1993 : création.", "2009 : fin."], "Conflit d'Abkhazie.", sigle_fr="MONUG")
op("UNTAET", "Administration transitoire des Nations Unies au Timor oriental", "United Nations Transitional Administration in East Timor", "Timor oriental", -8.56, 125.57, "1999-10", "2002-05",
   "Administrer le Timor oriental pendant la transition vers l'indépendance.", "Conduire à l'indépendance.", ["25 octobre 1999 : création.", "20 mai 2002 : relais par la MANUTO."], sigle_fr="ATNUTO")
op("UNMISET", "Mission d'appui des Nations Unies au Timor oriental", "United Nations Mission of Support in East Timor", "Timor oriental", -8.8, 125.9, "2002-05", "2005-05",
   "Aider le nouvel État à devenir autonome, sur deux ans, prolongés d'un an.", "Appui au nouvel État.", ["20 mai 2002 : création.", "20 mai 2005 : fin."], sigle_fr="MANUTO")
op("UNMIT", "Mission intégrée des Nations Unies au Timor-Leste", "United Nations Integrated Mission in Timor-Leste", "Timor-Leste", -8.65, 126.3, "2006-08", "2012-12",
   "Résolution 1704 (2006) : stabilité, dialogue politique, élections et sécurité publique.", "Stabilité après la crise de 2006.", ["25 août 2006 : création.", "2007 : appui aux élections.", "Décembre 2012 : fin."], "Crise de 2006.", sigle_fr="MINUT")

assert len(OPS) == 71, len(OPS)
assert len({o["k"] for o in OPS}) == 71
RACINE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..")
with open(os.path.join(RACINE, "public", "data", "raw", "ONU_OMP.json"), "w", encoding="utf-8") as fic:
    json.dump(OPS, fic, ensure_ascii=False, separators=(",", ":"))
print(len(OPS), "opérations ; en cours :", sum(o["f"] is None or o["k"] == "UNIFIL" for o in OPS))
