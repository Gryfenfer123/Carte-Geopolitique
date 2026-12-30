# Sources — chantier design

Ce fichier note la provenance de ce que le chantier design apporte : polices, références de conception,
données d'illustration. Les **données du site** (indicateurs, frontières) gardent leurs fiches dans les
fichiers des autres chantiers ; le design ne crée aucune donnée, **sauf** les « Infos clés » des pays (migration `design_v1`, ci-dessous).

| Date | Ce qui a été fait / touché | Source (titre, auteur ou organisme) | Lien précis | Licence / droits | Fiabilité |
|---|---|---|---|---|---|
| 2026-12-25 | Police des titres et des chiffres (Bodoni Moda), installée en local | Paquet npm `@fontsource-variable/bodoni-moda` 6.0.0 — fichier LICENSE : « Copyright 2020 The Bodoni Moda Project Authors » | https://fontsource.org/fonts/bodoni-moda (projet d'origine : https://github.com/indestructible-type/Bodoni) | SIL Open Font License 1.1 (usage, modification et redistribution permis) | Élevée (licence lue dans le paquet installé) |
| 2026-12-25 | Police de l'interface (Bricolage Grotesque), installée en local | Paquet npm `@fontsource-variable/bricolage-grotesque` 6.0.0 — fichier LICENSE : « Copyright 2022 The Bricolage Grotesque Project Authors » | https://fontsource.org/fonts/bricolage-grotesque (projet d'origine : https://github.com/ateliertriay/bricolage) | SIL Open Font License 1.1 | Élevée (licence lue dans le paquet installé) |
| 2026-12-25 | Silhouettes de la carte timbre : dérivées des tracés déjà présents dans le site, aucune donnée nouvelle | `public/data/raw/SOV.json` du dépôt (tracés déjà utilisés par la carte ; leur origine est décrite dans `docs/ARCHITECTURE.md` et `docs/DECISIONS.md`, pas de fiche de sources dédiée à ce jour) | — | Non vérifiée ici | À confirmer par le chantier carte |
| 2026-12-25 | Chiffres de la carte timbre (population, PIB par habitant) : réutilisation des données Our World in Data déjà dans le site, avec année et tampon de source affichés | `public/data/raw/OWID_DATA.json` du dépôt (données Our World in Data déjà utilisées par le panneau Indicateurs ; pas de fiche de sources dédiée à ce jour) | https://ourworldindata.org | Non vérifiée ici | À confirmer par le chantier indicateurs |
| 2026-12-25 | Règle de contraste appliquée aux couleurs des deux thèmes : texte ≥ 4,5:1 (3:1 pour le grand texte) ; éléments d'interface ≥ 3:1 | W3C, WCAG 2.2 — « Understanding SC 1.4.3 Contrast (Minimum) » et « Understanding SC 1.4.11 Non-text Contrast » | https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html ; https://www.w3.org/WAI/WCAG21/Understanding/non-text-contrast.html | Documents du W3C (consultation libre) | Élevée (norme officielle) |
| 2026-12-26 | Monnaie (141 pays) : liste officielle des codes de monnaie | ISO 4217, liste 1 (SIX Group, agence de maintenance de la norme), via le jeu `datasets/currency-codes` (commit 08caa0e, 2026-12-19) | https://github.com/datasets/currency-codes ; liste d'origine : https://www.six-group.com/en/products-services/financial-information/data-standards.html | Listes ISO publiées gratuitement par SIX, licence non précisée (faits : codes de monnaie) ; assemblage du dépôt en PDDL | Institutionnelle, référence |
| 2026-12-26 | Monnaie : recoupement | CIA World Factbook, rubrique Économie › Taux de change (jeu `factbook/factbook.json`, commit 144d697, 2026-09-11) | https://github.com/factbook/factbook.json | CC0 / domaine public | Institutionnelle, indépendante de l'ISO |
| 2026-12-26 | Monnaie : confirmation | Unicode CLDR 47 (monnaies ayant cours légal par territoire), lue par Babel 2.18.0 | https://cldr.unicode.org/ | Licence Unicode | Référence technique ; dépend en partie de l'ISO (pas comptée comme indépendante) |
| 2026-12-26 | Fête nationale (127 pays) | CIA World Factbook, rubrique Gouvernement › Fête nationale (même jeu) | https://github.com/factbook/factbook.json | CC0 / domaine public | Institutionnelle |
| 2026-12-26 | Fête nationale : recoupement | Ministère suédois des Affaires étrangères, « National days », liste du 2024-06-18 | https://www.government.se/globalassets/government/dokument/utrikesdepartementet/diplomatportalen/national-days/national-days-20240618.pdf | Document public d'un gouvernement | Institutionnelle (liste protocolaire), indépendante du Factbook |
| 2026-12-26 | Fête nationale : recoupement pour 15 petits États absents de la liste suédoise (ATG, BLZ, FJI, MHL, SLB, KIR, FSM, NRU, PLW, PNG, SUR, TJK, TLS, TON, TUV) | ONU, Service du protocole et de la liaison, « Permanent Missions to the United Nations » n° 305 (avril 2015), annexe « National holidays of Member States » | https://digitallibrary.un.org/record/795099/files/ST_PLS_SER-A_305-EN.pdf | Document public de l'ONU | Institutionnelle |
| 2026-12-26 | Fête nationale de Taïwan (10 octobre) | Factbook (« National Day, 10 October (1911) ») + Bureau du Président de la République de Chine (Taïwan), « Double Ten National Day » | https://english.president.gov.tw/ | Public | Institutionnelle ; deux sources, date non contestée |
| 2026-12-26 | Langues (91 pays) : langues officielles | CIA World Factbook, rubrique Population › Langues (mention « official ») | https://github.com/factbook/factbook.json | CC0 / domaine public | Institutionnelle |
| 2026-12-26 | Langues : recoupement | Unicode CLDR 47, langues officielles par territoire (via Babel 2.18.0) | https://cldr.unicode.org/ | Licence Unicode | Référence technique ; peut s'appuyer sur le Factbook : pas comptée comme indépendante |
| 2026-12-26 | Langues : source universitaire indépendante | CEPII, base GeoDist, tableau `geo_cepii` (champs `langoff_1-3`, `lang20_1-4`). Référence : Mayer, T. et Zignago, S. (2011), « Notes on CEPII's distances measures: the GeoDist Database », CEPII Working Paper 2011-25 ; lue via le dépôt `pachadotdev/cepiigeodist` (commit 534f171) | https://github.com/pachadotdev/cepiigeodist | Emballage : CC0 ; données CEPII : citer Mayer et Zignago (2011) | Académique (centre de recherche français) ; données de 2011 : ignore les changements récents |
| 2026-12-26 | Noms français des langues et des monnaies | Noms français d'Unicode CLDR 47 ; exception vérifiée sur la page « Présentation du Burundi » de France Diplomatie (« kirundi ») | https://www.diplomatie.gouv.fr/fr/dossiers-pays/burundi/presentation-du-burundi/ | Public | Institutionnelle (usage du français) |

## Recoupement des « Infos clés » (migration `design_v1`, 141 pays)

Règle appliquée (barème de `docs/sources/README.md`) : une ligne n'est écrite que si les sources indépendantes concordent. **Monnaie** : ISO 4217 = Factbook (après correction des anciens codes du Factbook : AFA, GHC, MRO, MZM, STD, SLL, TMM, VEB, ZMK, RMB, SAT) ; CLDR confirme. **Fête nationale** : Factbook = liste protocolaire (suédoise ou ONU). **Langues** : Factbook (« official ») = CLDR, et CEPII identique (83 pays) ou cohérent (8 pays où CEPII ajoute des langues parlées par au moins 20 % de la population : Afghanistan, Érythrée, Fidji, Haïti, Palaos, Paraguay…). Seul CEPII est universitaire (langues) ; monnaies et fêtes reposent sur des sources institutionnelles : **vérifié au niveau « institutionnel »**, pas « universitaire ».

Résultat : monnaie écrite pour 140 pays, fête nationale pour 127, langues pour 91 ; 82 pays ont les trois lignes. Les 56 pays saisis par Martin et la ligne `-99` ne sont pas touchés (empreinte de contrôle identique avant/après).

**Lignes NON écrites (« désaccord » ou « non vérifié »)** :
- Monnaie : Zimbabwe (ZWE) — désaccord : ISO ZWG, CLDR USD + ZWG, Factbook ancien code ZWD.
- Fête nationale (14) : Afghanistan (AFG), Belize (BLZ), Algérie (DZA), Sahara occidental (ESH), Micronésie (FSM), Iran (IRN), Kazakhstan (KAZ), Corée du Sud (KOR), Libye (LBY), Mongolie (MNG), Pérou (PER), Thaïlande (THA), Turkménistan (TKM), Tonga (TON). Désaccords Factbook / liste protocolaire : Corée du Sud, Iran, Kazakhstan, Libye, Micronésie, Mongolie, Pérou, Thaïlande, Tonga, Turkménistan. Dates concurrentes selon la convention : Algérie (5 juillet / 1er novembre), Afghanistan (19 août / 15 août depuis 2022), Belize (10 / 21 septembre). Sahara occidental : aucune source.
- Langues, CEPII en désaccord ou pays absent (16) : Burundi (BDI), Belize (BLZ), Bhoutan (BTN), Dominique (DMA), Guinée équatoriale (GNQ), Sri Lanka (LKA), Malaisie (MYS), Niger (NER), Qatar (QAT), Soudan (SDN), Singapour (SGP), Somalie (SOM), Soudan du Sud (SSD), Suriname (SUR), Tuvalu (TUV), Ouganda (UGA). Exemples : anglais « officiel » au Burundi (Factbook, CLDR, Canada.ca) mais absent de France Diplomatie et de CEPII ; tamoul à Sri Lanka ; portugais en Guinée équatoriale ; Soudan du Sud (créé en 2011, absent de CEPII).
- Langues, Factbook et CLDR divergent ou le Factbook ne distingue pas le statut officiel (34) : Bolivie (BOL), Botswana (BWA), République centrafricaine (CAF), Comores (COM), Algérie (DZA), Équateur (ECU), Éthiopie (ETH), Ghana (GHA), Inde (IND), Irak (IRQ), Kazakhstan (KAZ), Kirghizistan (KGZ), Kiribati (KIR), Maroc (MAR), Madagascar (MDG), Maldives (MDV), Îles Marshall (MHL), Mali (MLI), Maurice (MUS), Malawi (MWI), Nigeria (NGA), Nauru (NRU), Nouvelle-Zélande (NZL), Pakistan (PAK), Pérou (PER), Philippines (PHL), Rwanda (RWA), Seychelles (SYC), Timor oriental (TLS), Tonga (TON), Tunisie (TUN), Taïwan (TWN), Afrique du Sud (ZAF), Zimbabwe (ZWE).
- Zimbabwe (langues) : 16 langues officielles selon la Constitution de 2013, les sources n'en listent que 3.

**Écarts constatés dans les saisies de Martin (corrigés ensuite le 2026-12-26 avec son accord, voir plus bas)** : Tchéquie « 18 octobre » (le Factbook indique le 28 octobre : faute de frappe probable) ; Israël « 21 avril (en 2026) » (le Factbook donne le 14 mai, date grégorienne de la déclaration de 1948 ; la fête suit le calendrier hébraïque).

**Territoire à statut contesté** : Sahara occidental (monnaie : dirham marocain ; langue : arabe) — les sources concordent sur ces deux faits, pas sur la souveraineté ; lignes gardées jusqu'à décision de Martin.

## Décision de Martin du 2026-12-26 : remplir malgré les désaccords (migration `design_v2`)

Martin a demandé de corriger ses erreurs de dates, de remplir tout ce qui manque et d'ajouter les 2e et 3e langues très importantes. Il lève donc la règle « on n'écrit pas quand les sources divergent » pour les lignes listées plus haut. **Règles de choix retenues** (à relire par Martin) :
- **Fête nationale** : la date déclarée au protocole (liste du ministère suédois des Affaires étrangères 2024, ou liste de l'ONU 2015 pour les petits États), car c'est la date que le pays notifie aux autres États. Le Factbook donne une autre date pour 10 pays (Corée du Sud 3 oct. contre 15 août ; Iran 11 févr. contre 1er avril ; Kazakhstan 25 oct. contre 16 déc. ; Libye 24 déc. contre 23 oct. ; Micronésie 3 nov. contre 10 mai ; Mongolie 11 juil. contre 15 juil. ; Pérou 28 juil. contre 29 juil. ; Thaïlande 5 déc. contre 28 juil. ; Tonga 4 nov. contre 4 juil. ; Turkménistan 27 sept. contre 27 oct.). Écrites : AFG 19 août, BLZ 21 sept., DZA 1er nov., FSM, IRN, KAZ, KOR, LBY, MNG, PER, THA, TKM, TON (dates ci-dessus). **Sahara occidental : aucune source, laissé vide.**
- **Langues** : langues officielles d'abord, puis les langues parlées par au moins 15 à 20 % de la population (Factbook, base CEPII `lang20`). 50 pays complétés ; 12 pays qui avaient déjà une ligne reçoivent une langue de plus (AGO umbundu, BEN fon, BFA moré, COG kikongo, CPV créole capverdien, DJI afar et somali, GAB fang, IDN javanais, IRN azéri, MOZ macua, SEN wolof, ZMB bemba). Pour l'Afrique du Sud : « 11 langues officielles » (Constitution) avec les 4 plus parlées.
- **Zimbabwe, monnaie** : ZiG (code ISO 4217 ZWG, confirmé par CLDR 47) et dollar américain (CLDR) ; le Factbook cite encore l'ancien code ZWD.
- **Saisies de Martin retouchées** (accord de Martin du 2026-12-26) : Tchéquie 18 → **28 octobre** (ministère tchèque des Affaires étrangères : « the Czech Republic's most significant holiday » ; Gouvernement tchèque, « National Holiday 28th October » ; Praha.eu ; Factbook) ; Israël : « 21 avril (en 2026) » → **5 Iyar (22 avril en 2026, 12 mai en 2027)** (Yom Haatzmaout suit le calendrier hébraïque ; la fête commence la veille au coucher du soleil ; sources hebcal.com, icalendrier.fr, officeholidays.com) ; ajout d'une langue seulement pour Israël (arabe), Estonie, Lettonie (russe), Monténégro (serbe), Luxembourg (portugais), Andorre (espagnol) d'après Factbook et CEPII.

| Date | Ce qui a été fait | Source | Lien précis | Licence | Fiabilité |
|---|---|---|---|---|---|
| 2026-12-26 | Fête nationale Tchéquie (28 octobre) | Ministère tchèque des Affaires étrangères, Gouvernement de la République tchèque | https://www.mzv.gov.cz ; https://vlada.gov.cz | Information officielle | Institutionnelle, recoupée par Praha.eu et le Factbook |
| 2026-12-26 | Fête d'Israël (Yom Haatzmaout, 5 Iyar) | Hebcal, calendrier juif | https://www.hebcal.com/holidays/yom-haatzmaut-2026 | Gratuit, usage libre | Calendrier de référence, recoupé par icalendrier.fr et officeholidays.com |

## Dirigeants (migration `design_v3`, 138 pays)

**À jour au 21 décembre 2026.** Les dirigeants changent ; un chef d'État ou de gouvernement qui a changé après cette date sera faux jusqu'à mise à jour. Règle d'ordre : le plus important en premier (système présidentiel : le président ; système parlementaire à président symbolique : le Premier ministre ; royaumes du Commonwealth : le Premier ministre puis Charles III ; monarchies où le roi garde un rôle fort : le roi ; régimes semi-présidentiels où le président dirige : le président). Seuls les pays sans aucun dirigeant ont été remplis : les lignes de Martin ne sont pas touchées.

| Date | Ce qui a été fait | Source | Lien précis | Licence | Fiabilité |
|---|---|---|---|---|---|
| 2026-12-26 | Base de la liste des dirigeants (chef d'État / chef de gouvernement, 138 pays) | Wikipédia, « List of current heads of state and government » (copie du 2026-12-21) | https://en.wikipedia.org/wiki/List_of_current_heads_of_state_and_government | CC BY-SA | **Piste seulement** : chaque changement récent a été recoupé (lignes suivantes) ; les autres sont confirmés par le Factbook |
| 2026-12-26 | Dirigeants inchangés : recoupement | CIA World Factbook, Gouvernement › Pouvoir exécutif (copie du 2026-09-11) | https://github.com/factbook/factbook.json | CC0 | Institutionnelle ; en retard sur les changements de 2026 |
| 2026-12-26 | Iran : Mojtaba Khamenei, Guide suprême (mars 2026) | NPR, 2026-03-09 ; Al Jazeera, 2026-03-08 | https://www.npr.org/2026/03/09/nx-s1-5742375/mojtaba-khamenei-iran-supreme-leader | Presse | Plusieurs médias indépendants concordent |
| 2026-12-26 | Pérou : Keiko Fujimori (28 juillet 2026) | Congrès du Pérou, 2026-07-28 ; El Peruano ; Andina | https://comunicaciones.congreso.gob.pe/noticias/keiko-fujimori-juro-como-presidenta-constitucional-de-la-republica/ | Information officielle | Institutionnelle |
| 2026-12-26 | Colombie : Abelardo de la Espriella (7 août 2026) | El Comercio, Vanguardia, EFE | https://www.vanguardia.com/colombia/2026/08/07/abelardo-de-la-espriella-tomo-posesion-como-nuevo-presidente-de-colombia-2026-2030/ | Presse | Plusieurs médias concordent |
| 2026-12-26 | Bangladesh : PM Tarique Rahman, président Mirza Fakhrul Islam Alamgir (août 2026) | AP, Dhaka Tribune, bdnews24, CIDOB | https://www.cidob.org/lider-politico/mirza-fakhrul-islam-alamgir | Presse et centre de recherche | Concordant |
| 2026-12-26 | Irak : PM Ali al-Zaidi, président Nizar Amedi | Al Jazeera 2026-05-14 ; Saudi Gazette (AA) 2026-05-16 ; CIDOB | https://www.aljazeera.com/news/2026/5/14/iraqs-parliament-approves-new-ali-al-zaidi-government | Presse | Concordant |
| 2026-12-26 | Bénin : Romuald Wadagni (24 mai 2026) | AFP via Abidjan.net ; AllAfrica ; Bénin Web TV | https://fr.allafrica.com/stories/202605250144.html | Presse | Concordant |
| 2026-12-26 | Sénégal : PM Ahmadou Al Aminou Lo (25 mai 2026) | Primature du Sénégal ; vie-publique.sn (décret 2026-1129) | https://primature.sn/publications/actualites/ahmadou-al-aminou-mohamed-lo-nouveau-premier-ministre-du-senegal | Information officielle | Institutionnelle |
| 2026-12-26 | Népal : PM Balen Shah (27 mars 2026) | Reuters via AOL ; Dawn ; The Himalayan Times | https://www.dawn.com/news/amp/1986102 | Presse | Concordant |
| 2026-12-26 | Cap-Vert : PM Francisco Carvalho (19 juin 2026) | RTP/Lusa ; portugal.gov.pt ; Forbes Africa Lusófona | https://portugal.gov.pt/en/gc25/communication/news/prime-minister-congratulates-francisco-carvalho-on-winning-the-elections-in-cape-verde | Presse et gouvernement portugais | Concordant |
| 2026-12-26 | Îles Salomon : PM Matthew Wale (15 mai 2026) | Reuters, PINA, Bernama-Anadolu | https://pina.com.fj/2026/05/15/matthew-wale-elected-solomon-islands-prime-minister-after-26-22-vote/ | Presse | Concordant |
| 2026-12-26 | Vietnam : président Tô Lâm, PM Lê Minh Hưng (7 avril 2026) | AP, Reuters, VietnamNet, US-ASEAN Business Council | https://vietnamnet.vn/en/vietnam-reshapes-its-leadership-for-a-new-era-of-development-2587092.html | Presse | Concordant |
| 2026-12-26 | Madagascar : PM Mamitiana Rajaonarison (15 mars 2026) | AllAfrica, APA, Reuters, Al Jazeera | https://fr.allafrica.com/stories/202603160258.html | Presse | Concordant |
| 2026-12-26 | Costa Rica : Laura Fernández (8 mai 2026) | Bloomberg Línea, La Nación, Al Jazeera | https://www.nacion.com/politica/laura-fernandez-asume-la-presidencia-de-costa-rica/6736DLFNDVGRNICAPG7DRKUM54/story/ | Presse | Concordant |
| 2026-12-26 | Birmanie : président Min Aung Hlaing (élu le 3 avril 2026) | Reuters, AFP, AP, Anadolu | https://aa.com.tr/en/asia-pacific/myanmar-s-former-junta-chief-elected-president-by-parliament/3890153 | Presse | Concordant |

**Choix et limites à connaître.** Non vérifiés un par un par une 2e source récente (Wikipédia et Factbook concordent ou le Factbook est ancien) : Chili (José Antonio Kast, élu en décembre 2025, le Factbook l'annonce), Honduras (Nasry Asfura, présent à l'investiture costaricienne du 8 mai 2026 en tant que président), Guinée-Bissau, Soudan, Corée du Nord, Nicaragua (coprésidents), Thaïlande, Taïwan. **Volontairement non écrits** : Premier ministre de la Corée du Sud, du Mali, de l'Ouganda et du Kirghizstan (la liste de référence n'en donne pas et le Factbook est ancien) ; chef du gouvernement du Pérou (annoncé en juillet, pas confirmé) ; gouverneurs généraux des royaumes du Commonwealth ; **Sahara occidental** (statut contesté, pas de source consensuelle). Libye : deux gouvernements rivaux existent, seul celui de Tripoli (reconnu par l'ONU) est inscrit.

## Règle des langues, précisée par Martin le 2026-12-26 (migration `design_v4`)

**Une langue non officielle n'est écrite que si elle est extrêmement présente dans le pays** (langue de la quasi-totalité de la population ou langue commune de fait). Retirées ensuite : portugais (Luxembourg), espagnol (Andorre), russe (Estonie, Lettonie), serbe (Monténégro), umbundu, fon, moré, kikongo, afar, somali (Djibouti), fang, javanais, azéri, macua, bemba, créole bélizien, sharchop et lhotshampa, anglais et chinois (Malaisie), pendjabi, luganda, anglais (Qatar, Maldives), arabe (Soudan du Sud), bengali (Inde). Gardées : wolof (Sénégal) et créole capverdien (Cap-Vert), langues communes de fait ; arabe (Israël, statut spécial par la loi). Les langues déjà écrites par `design_v1` ou `design_v2` pour d'autres pays n'ont pas toutes été réexaminées une à une.


## Dirigeants : photos, dates de prise de poste et corrections (2026-12-27, migrations `design_v6` et `design_v7`)

**Principe.** Wikidata sert de **piste** (jamais de preuve) pour relier chaque dirigeant du site à une personne précise (identifiant « Q… »), à sa photo et à sa date de prise de poste. Le script `scripts/dirigeants/synchro_wikidata.py` ne rattache une personne que si son nom correspond **exactement** (accents, majuscules et ordre des mots ignorés) à un titulaire actuel **du même pays** (fonction P35 chef d'État ou P6 chef de gouvernement, sans date de fin). Jamais de recherche de nom libre. Les 19 variantes d'orthographe (ex. Tourchine/Turchyn) sont rattachées à la main dans `liens_manuels.json` ; chacune doit quand même être titulaire actuel de ce pays dans Wikidata.

| Source | Usage | Lien | Licence | Fiabilité |
|---|---|---|---|---|
| Wikidata (requêtes SPARQL P35, P6, P18, P580, P298) | identifiant de la personne, fichier de photo, date de début | https://query.wikidata.org/ | CC0 (données) | Piste seulement : titulaires parfois périmés (ex. Israël, Luxembourg, Türkiye) |
| Wikimedia Commons (`Special:FilePath`) | affichage de la photo, depuis le site de Commons | https://commons.wikimedia.org/ | Propre à chaque fichier (auteur et licence à afficher) | Bonne ; crédits pas encore tous récupérés (limite de débit 429), mention « Wikimedia Commons » en attendant |

**Règle des dates.** Une date n'est **affichée** que si Wikidata la rattache à une référence autre que Wikipédia (colonne `start_verified = true` : 47 dates sur 274). Les autres sont conservées mais masquées : le survol indique « Date de prise de poste non renseignée ». Elles se confirment une par une avec une source officielle.

**Résultat de la liaison** (base, 2026-12-27) : 293 dirigeants sur 335 reliés ; 292 avec photo ; 42 dirigeants du site sans correspondance exacte et 88 titulaires Wikidata absents du site (listés dans `scripts/dirigeants/ecarts-2026-12-27.md`, à examiner : changements de dirigeant possibles, ou erreurs de Wikidata). Rien n'est rattaché à un nom « presque pareil ».

**Corrections de noms (`design_v7`).**

| Pays | Correction | Source |
|---|---|---|
| Canada | « Mike Carney » devient « Mark Carney » | https://www.pm.gc.ca/ (Cabinet du Premier ministre) |
| Irlande | « Cathrine Connolly » devient « Catherine Connolly » | https://president.ie/ (Présidence irlandaise) |
| Ukraine | « Première ministre » devient « Premier ministre » (Serhiï Koretsky, nommé le 16 juillet 2026) | https://www.kmu.gov.ua/ (Cabinet des ministres) |

Intitulés au féminin : faits dans `design_v8` (8 personnes).

## Dirigeants — dates de prise de fonction et changements (migration `design_v8`, 2026-12-27)

**Règle de date** : on affiche la date de nomination ou d'investiture officielle (ex. Lecornu : nommé le 9 septembre 2025). Une date n'est affichée (`start_verified=true`) que si deux sources indépendantes concordent au jour près, ou si une source officielle suffit.

| Ce qui a été fait | Source | Lien | Fiabilité |
|---|---|---|---|
| 151 dates confirmées par recoupement | Rulers.org (« Rulers », référence compilée indépendante de Wikipédia), pages par pays, consultées le 2026-12-27 + Wikidata (propriété P580) | https://www.rulers.org/ | Bonne : 2 sources, accord au jour près. Si Wikidata n'avait que l'année/mois, le jour de Rulers a été retenu quand il tombait dans cette période |
| Macron : 14 mai 2017 | Élysée, « Les présidents de la Ve République » ; info.gouv.fr ; vie-publique.fr | https://www.elysee.fr/ | Officielle |
| Lecornu : 9 septembre 2025 | info.gouv.fr ; communiqué de l'Élysée ; vie-publique.fr (passation de pouvoir le 10 septembre) | https://www.info.gouv.fr/ | Officielle |
| Israël : Gadi Eisenkot Premier ministre, 10 déc. 2026 | Times of Israel, Al Jazeera, Anadolu, Reuters | recherche presse du 2026-12-27 | Plusieurs agences indépendantes |
| Estonie : Ülle Madise présidente, 12 oct. 2026 | dpa (serment au Riigikogu), Reuters (élection du 2 sept.), ERR | https://www.thestar.com.my/news/world/2026/09/02/estonia-elects-human-rights-ombudsman-madise-as-its-next-president | Agences concordantes |
| Roumanie : Luca Niculescu Premier ministre, 20 oct. 2026 | Reuters, AP, Euronews, Romania Insider | https://www.euronews.com/2026/10/21/new-romanian-prime-minister-luca-niculescu-and-cabinet-members-sworn-in | Agences concordantes |
| Laos : Saleumxay Kommasith Premier ministre, 5 oct. 2026 | AP, Xinhua, Vientiane Times | https://abcnews.com/International/wireStory/laos-names-veteran-diplomat-international-outlook-new-prime-137036137 | Agences concordantes |
| Maroc : Fatima Ezzahra El Mansouri cheffe du gouvernement, nommée le 29 sept. 2026 (gouvernement installé le 16 oct.) | Ministère de la Maison royale (communiqué repris par Morocco World News), AP/PBS ; maroc.ma pour le 16 oct. | https://www.maroc.ma/index.php/en/news/hm-king-chairs-new-government-appointment-ceremony | Officielle + AP |

Ce qui reste masqué (volontairement) : les 40 désaccords entre Rulers et Wikidata (ex. Amedi, Asadov, Mitsotakis…) et les dates à source unique, tant qu'une source officielle ne tranche pas. À vérifier avant modification : Paraguay, Serbie, Mongolie, Mali (Premier ministre) et autres écarts relevés.

## Dirigeants — dates de prise de fonction manquantes (`design_v11` et `design_v12`, 2026-12-28)

Demande de Martin. Même règle que ci-dessus : date officielle de prise de fonction (serment, investiture ou acte de nomination quand il vaut entrée en fonction), jamais la date de l'élection ou de la désignation. 123 dates affichées en plus (109 ci-dessous + 14 lignes « Charles III », avènement le 8 septembre 2022 : Factbook et Wikidata).

Sources répétées, consultées le 2026-12-28 : « Factbook » = copie du CIA World Factbook (https://github.com/factbook/factbook.json, domaine public, dernière mise à jour 2026-09-11) ; « Rulers » = https://www.rulers.org/ (pages par pays) ; « Wikidata » = propriété P580 (https://www.wikidata.org/, CC0), jamais seule.

| Pays | Dirigeant | Date | Sources concordantes |
|---|---|---|---|
| AFG | Haibatullah Akhundzada | 2021-08-15 | Factbook ; Wikidata |
| AGO | João Lourenço | 2017-09-26 | Factbook ; Rulers |
| ALB | Edi Rama | 2013-09-15 | Rulers ; Wikidata |
| AND | Xavier Espot Zamora | 2019-05-16 | Factbook ; Wikidata ; Rulers |
| ARE | Mohammed ben Zayed Al Nahyan | 2022-05-14 | Wikidata ; [officiel : ministère des Affaires étrangères des Émirats](https://www.mofa.gov.ae/en/mediahub/news/2022/5/14/14-05-2022-uae) |
| ATG | Gaston Browne | 2014-06-13 | Rulers ; Wikidata |
| AZE | Ali Asadov | 2019-10-08 | Factbook ; Rulers |
| BDI | Nestor Ntahontuye | 2025-08-05 | Factbook ; Rulers |
| BEL | Bart De Wever | 2025-02-03 | Factbook ; Rulers ; Wikidata |
| BEL | Philippe | 2013-07-21 | Factbook ; Rulers ; Wikidata |
| BEN | Romuald Wadagni | 2026-05-24 | Rulers ; Wikidata |
| BFA | Ibrahim Traoré | 2022-09-30 | Factbook ; Rulers |
| BFA | Jean Emmanuel Ouédraogo | 2024-12-09 | Factbook ; Rulers |
| BGD | Mirza Fakhrul Islam Alamgir | 2026-08-21 | Rulers ; Wikidata |
| BGD | Tarique Rahman | 2026-02-17 | Rulers ; Wikidata |
| BGR | Roumen Radev | 2026-05-08 | Rulers ; Wikidata |
| BHR | Hamad ben Issa Al Khalifa | 1999-03-06 | Factbook ; Wikidata ; Rulers |
| BHR | Salman ben Hamad Al Khalifa | 2020-11-11 | Factbook ; Rulers ; Wikidata |
| BLR | Alexandre Tourchine | 2025-03-10 | Wikidata ; [officiel : présidence du Bélarus](https://president.gov.by/en/events/kadrovye-naznacenia-1741610871) |
| BLZ | Johnny Briceño | 2020-11-12 | Factbook ; Rulers ; Wikidata |
| BOL | Rodrigo Paz | 2025-11-08 | Factbook ; Rulers ; Wikidata |
| BRB | Jeffrey Bostic | 2025-11-30 | Factbook ; Rulers |
| BRB | Mia Mottley | 2018-05-25 | Factbook ; Rulers ; Wikidata |
| BRN | Hassanal Bolkiah | 1967-10-05 | Factbook ; Wikidata |
| BTN | Jigme Khesar Namgyel Wangchuck | 2006-12-14 | Factbook ; Rulers |
| BWA | Duma Boko | 2024-11-01 | Factbook ; Rulers ; Wikidata |
| CAF | Félix Moloua | 2022-02-07 | Wikidata ; décret (AFP/Le360, Financial Afrik) |
| CAN | Louise Arbour | 2026-06-08 | Rulers ; Wikidata |
| CHE | Guy Parmelin | 2026-01-01 | Factbook ; Rulers |
| CIV | Robert Beugré Mambé | 2023-10-17 | Factbook ; Rulers |
| COD | Félix Tshisekedi | 2019-01-24 | Wikidata ; officiel : presidence.cd |
| COD | Judith Suminwa | 2024-06-12 | Rulers ; Wikidata |
| COG | Anatole Collinet Makosso | 2021-05-12 | Factbook ; Wikidata |
| COM | Azali Assoumani | 2016-05-26 | Factbook ; Rulers |
| CRI | Laura Fernández | 2026-05-08 | Rulers ; Wikidata |
| CUB | Miguel Díaz-Canel | 2019-10-10 | Rulers ; CIDOB et presse |
| DJI | Abdoulkader Kamil Mohamed | 2013-04-01 | Factbook ; Rulers ; Wikidata |
| DJI | Ismaïl Omar Guelleh | 1999-05-08 | Factbook ; Rulers ; Wikidata |
| DMA | Roosevelt Skerrit | 2004-01-08 | Factbook ; Rulers ; Wikidata |
| DMA | Sylvanie Burton | 2023-10-02 | Factbook ; Rulers ; Wikidata |
| DNK | Frederik X | 2024-01-14 | Factbook ; Rulers ; Wikidata |
| DNK | Mette Frederiksen | 2019-06-27 | Factbook ; Rulers ; Wikidata |
| DOM | Luis Abinader | 2020-08-16 | Rulers ; Wikidata |
| EGY | Mostafa Madbouly | 2018-06-14 | Wikidata ; [Ahram Online](https://english.ahram.org.eg/News/303001.aspx) (serment ; chargé de former le gouvernement le 7) |
| FJI | Naiqama Lalabalavu | 2024-11-12 | Factbook ; Rulers |
| GIN | Bah Oury | 2024-02-27 | Factbook ; Wikidata |
| GIN | Mamadi Doumbouya | 2026-01-17 | Factbook ; AP et Al Jazeera (investiture comme président ; la date de 2021 était la prise de pouvoir) |
| GNB | Horta Inta-A | 2025-11-27 | Factbook ; Rulers |
| GNB | Ilídio Vieira Té | 2025-11-28 | Factbook ; Rulers |
| GRC | Kyriákos Mitsotákis | 2023-06-26 | Factbook ; Rulers |
| HRV | Zoran Milanović | 2020-02-18 | Factbook ; Rulers |
| HUN | Péter Magyar | 2026-05-09 | Rulers ; Al Jazeera, Reuters, ambassade de Hongrie |
| IRQ | Ali al-Zaidi | 2026-05-14 | Rulers ; [Al Jazeera](https://www.aljazeera.com/news/2026/5/14/iraqs-parliament-approves-new-ali-al-zaidi-government), [The National](https://thenationalnews.com/news/mena/2026/05/14/iraqi-parliament-votes-on-thursday-in-key-step-towards-installing-government/) (serment ; désigné le 27 avril) |
| IRQ | Nizar Amedi | 2026-04-12 | Rulers ; Wikidata |
| ITA | Giorgia Meloni | 2022-10-22 | Factbook ; Rulers |
| JAM | Andrew Holness | 2016-03-03 | Factbook ; Rulers |
| JOR | Abdallah II | 1999-02-07 | Factbook ; Wikidata |
| JOR | Jafar Hassan | 2024-09-18 | Rulers ; Wikidata |
| KGZ | Sadyr Japarov | 2021-01-28 | Factbook ; Rulers ; Wikidata |
| KHM | Hun Manet | 2023-08-22 | Factbook ; Rulers |
| KNA | Terrance Drew | 2022-08-06 | Rulers ; Wikidata ; officiel : sknis.gov.kn |
| KOS | Albin Kurti (Premier ministre) | 2021-03-22 | Rulers ; Wikidata |
| KWT | Ahmad al-Abdullah al-Sabah | 2024-05-15 | Factbook ; Wikidata |
| KWT | Mishal al-Ahmad al-Jaber al-Sabah | 2023-12-16 | Factbook ; Rulers ; Wikidata |
| LAO | Thongloun Sisoulith | 2021-03-22 | Factbook ; Rulers |
| LBY | Abdel Hamid Dbeibah | 2021-03-15 | Rulers ; Wikidata |
| LBY | Mohamed al-Menfi | 2021-03-15 | Wikidata ; Libya Herald, AP (serment) |
| LCA | Philip J. Pierre | 2021-07-28 | Factbook ; Rulers ; Wikidata |
| MDG | Mamitiana Rajaonarison | 2026-03-15 | Wikidata ; APAnews, Reuters, Al Jazeera (nomination) |
| MEX | Claudia Sheinbaum | 2024-10-01 | Factbook ; Rulers |
| MMR | Min Aung Hlaing | 2026-04-10 | Al Jazeera, CGTN (serment comme président) |
| MRT | Mokhtar Ould Djay | 2024-08-02 | Factbook ; Wikidata |
| MUS | Dharam Gokhool | 2024-12-07 | Factbook ; Rulers |
| MUS | Navin Ramgoolam | 2024-11-13 | Factbook ; Rulers |
| MWI | Peter Mutharika | 2025-10-04 | Factbook ; Rulers |
| NIC | Rosario Murillo | 2025-02-18 | Rulers ; Wikidata |
| NPL | Balen Shah | 2026-03-27 | Rulers ; Wikidata |
| NRU | David Adeang | 2023-10-30 | Factbook ; Rulers |
| PAK | Shehbaz Sharif | 2024-03-04 | Rulers ; Dawn, Geo, AP (serment du mandat en cours) |
| SAU | Mohammed ben Salmane | 2022-09-27 | Rulers ; Wikidata |
| SDN | Kamil Idris | 2025-05-31 | Rulers ; Sudan Tribune (serment ; nommé le 19 mai) |
| SEN | Ahmadou Al Aminou Lo | 2026-05-25 | [officiel : Primature du Sénégal](https://primature.sn/le-gouvernement/monsieur-ahmadou-alhaminou-mohamed-lo) |
| SLB | Matthew Wale | 2026-05-15 | Rulers ; Wikidata |
| SMR | Gerardo Giovagnoli | 2026-10-01 | Rulers ; Rulers ; entrée en fonction des capitaines-régents le 1er octobre |
| SMR | William Casali | 2026-10-01 | Rulers ; Wikidata |
| SOM | Hassan Cheikh Mohamoud | 2022-05-23 | Factbook ; Rulers |
| STP | Américo Ramos | 2025-01-12 | Factbook ; Wikidata |
| SVN | Janez Janša | 2026-06-04 | Wikidata ; officiel : gov.si (passation le 4 juin ; élu le 22 mai) |
| SVN | Nataša Pirc Musar | 2022-12-23 | Factbook ; Rulers |
| SWZ | Russell Dlamini | 2023-11-06 | Factbook ; Rulers |
| SYR | Ahmed al-Charaa | 2025-01-29 | Wikidata ; presse internationale (annonce du 29 janvier) |
| TCD | Allamaye Halina | 2024-05-23 | Factbook ; Wikidata ; [Tchadinfos](https://tchadinfos.com/2024/05/23/tchad-lambassadeur-allamaye-halina-nomme-pm/) (décret) |
| TCD | Mahamat Idriss Déby | 2024-05-23 | [Le360 avec AFP](https://afrique.le360.ma/politique/tchad-lambassadeur-allamaye-halina-nomme-premier-ministre_2B2DFWIFPZHHFBU5X4BEJRQM3I) (serment ; élection le 6 mai) |
| THA | Anutin Charnvirakul | 2025-09-07 | Rulers ; Wikidata |
| THA | Vajiralongkorn (Rama X) | 2016-12-01 | Factbook ; Rulers |
| TJK | Emomali Rahmon | 1994-11-16 | Factbook ; [université tadjike](https://www.uidt.tj/en/news/248?id=248) (premier serment) |
| TUR | Recep Tayyip Erdoğan | 2014-08-28 | Factbook ; Rulers |
| UGA | Yoweri Museveni | 1986-01-29 | Wikidata ; officiel : statehouse.go.ug |
| USA | JD Vance | 2025-01-20 | Wikidata ; officiel : investiture fixée au 20 janvier par la Constitution (20e amendement) |
| UZB | Abdulla Aripov | 2016-12-14 | Factbook ; Rulers |
| UZB | Chavkat Mirziyoïev | 2016-12-14 | Wikidata ; [UzDaily](https://www.uzdaily.uz/articles-id-30874.htm) (serment) |
| VAT | Raffaella Petrini | 2025-03-01 | Wikidata ; [officiel : vaticanstate.va](https://vaticanstate.va/fr/tag-manager/suor-raffaella-petrini.html?start=100) |
| VCT | Godwin Friday | 2025-11-28 | Rulers ; [iWitness News / CMC](https://www.iwnsvg.com/2025/11/29/new-pm-promises-inclusive-prayerful-governance/) (serment) |
| VNM | Lê Minh Hưng | 2026-04-07 | Rulers ; Wikidata |
| VUT | Jotham Napat | 2025-02-11 | Factbook ; Rulers |
| WSM | La'auli Leuatea Schmidt | 2025-09-16 | Factbook ; Rulers |
| YEM | Mehdi Hussein al-Machat | 2018-04-25 | Wikidata ; [Rulers, avril 2018](https://rulers.org/2018-04.html) (serment) |
| YEM | Rachad al-Alimi | 2022-04-19 | Factbook ; Rulers |
| ZAF | Cyril Ramaphosa | 2018-02-15 | Wikidata ; [officiel : gov.za](https://www.gov.za/about-government/contact-directory/presidency/matamela-cyril-ramaphosa-mr) |

**Laissés sans date (volontairement)** :

| Qui | Pourquoi |
|---|---|
| Mohammed ben Rachid Al Maktoum (Émirats) | Deux sources officielles divergent : 5 janvier ou 11 février 2006 |
| Tô Lâm (Vietnam) | Deux fonctions dans une même ligne : parti (2024) et présidence (7 avril 2026) |
| Mohammad Hassan Akhund (Afghanistan) | 7 septembre 2021 (par intérim) ou 2023 selon la source |
| Ali Lamine Zeine (Niger), Manuel Osa Nsue Nsua (Guinée équatoriale) | Sources en désaccord de quelques jours |
| Kim Jong Un (Corée du Nord) | Titre créé en 2016, date en base (2011) non confirmée |
| Yémen : Zindani, Mouftah, al-Houthi | Désaccord ou source unique |
| Conseil fédéral suisse « 7 membres » | Organe collégial, pas de date |
| Santiago Peña, Ukhnaagiin Khürelsükh, Radomir Saicic | **Ligne périmée ou prématurée** (voir ci-dessous) |

**Changements de dirigeants repérés, non appliqués (hors de la demande)** : Paraguay, Pedro Alliana a prêté serment le 6 novembre 2026 après la destitution de Peña (AP, Reuters) ; Mongolie, Sandagiin Byambatsogt assure l'intérim depuis le 19 novembre 2026 (AP) ; Serbie, Saicic a gagné l'élection du 27 décembre 2026 mais n'est pas entré en fonction, l'intérim est assuré par Aleksandar Čupić depuis le 19 novembre 2026 (Balkan Insight, Al Jazeera, Euronews).

## Noms français des lacs et fleuves, calque « Océans » (2026-12-28, demande de Martin)

Fichiers : `public/data/fiches/noms_lacs.json` (lacs) et `noms_fleuves.json` (fleuves) : nom d'origine du fond de carte → nom français. Un nom sans règle est conservé tel quel (ex. IJsselmeer, Tonlé Sap, Laguna Madre, Mar Chiquita, Kovdozero, Segozero, Topozero, Vygozero, Barrage d'Itaipu).

| Ce qui a été fait | Source | Lien | Fiabilité |
|---|---|---|---|
| Noms canadiens : Grand lac des Esclaves, Grand lac de l'Ours, Lac à la Pluie, Lac Érié, Lac Ontario, Rivière de la Paix, Fleuve Saint-Laurent, Océan Pacifique | Ressources naturelles Canada, « Toponymes d'intérêt pancanadien » (noms approuvés en français et en anglais) | https://ressources-naturelles.canada.ca/toponymes-dinteret-pancanadien | Officielle |
| Idem, avec les formes « Lac à la Pluie », « Grand lac de l'Ours », « Fleuve Columbia » | Ressources naturelles Canada, « Noms géographiques du Canada approuvés en anglais et en français » (2006) | https://natural-resources.canada.ca/sites/www.nrcan.gc.ca/files/earthsciences/pdf/namesef_nomsaf2006.pdf | Officielle |
| Autres noms (Amour, Irtych, Léna, Ienisseï, Oural, Zambèze, Orénoque, Salouen, Oubangui, Brahmapoutre, Euphrate, Tigre, Danube, Rhin, Dniepr, Lac Tchad, Lac Baïkal, Lac Issyk-Koul, etc.) | Usage courant des ouvrages de géographie en français (atlas et encyclopédies) | — | **Non revérifiés un par un** : à relire par Martin |

Règles : on traduit les mots génériques (lake → lac, reservoir → réservoir) et on garde le nom propre ; les noms propres ne sont pas traduits littéralement. Fleuves fusionnés quand ce sont les mêmes (Donau/Danube, Chang Jiang/Jinsha/Yangtze, Heilong Jiang/Amur…). Les noms d'origine restent visibles dans la fiche (« Noms d'origine dans les données »). Typographie : on garde la majuscule du générique en tête d'intitulé (« Lac Supérieur »).

Océans : cinq noms (Pacifique, Atlantique, Indien, Arctique, Austral) ; les positions candidates en pleine eau sont des choix de présentation, pas des données. Le nom « Océan Pacifique » est confirmé par Ressources naturelles Canada (lien ci-dessus).

## Cadrage de la carte sur un continent (2026-12-28, demande de Martin)

Le menu « Continents » (pastille en bas à gauche, à côté de « Légende ») recentre la carte avec une transition douce ; « Vue mondiale » (et le bouton ↺) ramène à la vue d'ensemble. Les calques affichés ne changent pas.

| Ce qui est utilisé | Source | Lien | Fiabilité |
|---|---|---|---|
| Limites de chaque continent, calculées sur la géométrie des pays (rien n'est fixé à la main) | Natural Earth, « Admin 0 – Countries » 1:50m (champ `continent`), fichier `public/data/countries.geojson` du dépôt | https://www.naturalearthdata.com/downloads/50m-cultural-vectors/50m-admin-0-countries-2/ | Domaine public, référence cartographique |

Conventions de calcul (dans `src/continentsModel.ts`, testées par `npm run test:continents`) :
- **Europe / Asie** : la Russie est coupée à l'Oural (60° E), convention géographique usuelle ; le côté ouest compte pour l'Europe, le côté est pour l'Asie.
- **Masse terrestre principale** (2026-12-28, demande de Martin : « les îles éloignées ne doivent pas imposer un dézoom excessif »). Pour chaque continent, on garde : (1) le **noyau** = les morceaux de territoire qui pèsent au moins 1 % de la surface du continent ; (2) ce qui s'y rattache de proche en proche à 40 km ou moins (frontières terrestres, détroits : Amérique centrale, Balkans) ; (3) les **îles proches** de plus de 8 000 km² (la Crète et la Corse sont gardées) à 600 km au plus de cette masse (Sicile, Irlande, Tasmanie, Cuba, Japon, Indonésie…). Tout le reste est écarté : Svalbard, Açores, Hawaï, Guyane, Fidji, Nouvelle-Calédonie… Les **îles polaires** (latitude moyenne au-delà de 66,5°) hors noyau ne sont jamais rattachées (Svalbard, Nouvelle-Zemble, Terre du Nord, îles de Nouvelle-Sibérie). La Russie est découpée à l'Oural avant ce calcul, et la surface de chaque côté est celle de la part réellement découpée. Seuils choisis après mesure sur `countries.geojson` (Natural Earth 1:50m) : ils séparent nettement les cas (Sicile 22 km, Tasmanie 212 km, Indonésie jusqu'à 552 km ; Svalbard 672 km, Açores > 1 000 km, Fidji 2 500 km). Effet mesuré : le nord de l'Europe passe de 80,5° à 71,1° N, ce qui fait passer le cadrage de l'Europe du zoom 3 au zoom 4 (continent deux fois plus grand à l'écran).
- Les petits morceaux (< 8 000 km²) restent ignorés.
- **Amérique du Nord** (2026-12-29, demande de Martin) : les îles polaires (latitude moyenne au-delà de 66,5°) ne fixent jamais le cadre, même grandes : archipel arctique canadien et Groenland. Le nord du cadre passe de 83,6° à environ 71° (nord de l'Alaska et du Canada continental). Aucune donnée ni appartenance n'est modifiée.
- Les continents qui chevauchent l'antiméridien (Asie : Tchoukotka) sont cadrés sur le plus petit arc de longitudes.
- Antarctique : latitude limitée à 85° S, limite de la projection de la carte.
- Zoom (2026-12-28, « au plus près ») : **fractionnaire pour les seules vues de continent** (le reste de la carte reste en crans entiers), plafonné à 7. Les marges sont mesurées à l'écran (barre du haut, menu de gauche ou du bas, panneau ouvert à droite), pas fixées à la main. Sur petit écran le zoom peut descendre à 0,5 le temps de la vue. La projection de la carte (Web Mercator) est prise en compte pour centrer.
- Antarctique : posé au-dessus des boutons du bas ; la limite de déplacement est levée jusqu'au prochain glissement, sinon il passerait dessous.

## Hymnes nationaux (2026-12-28, demande de Martin ; migration `design_v9`, 197 pays)

Une ligne « Hymne national : titre dans la langue d'origine (traduction française) » est ajoutée dans les Infos clés, juste sous « Langue(s) parlée(s) » (à la fin si cette ligne manque). **Ligne écrite pour 197 pays sur 199** : pas de ligne pour le Sahara occidental (territoire sans hymne reconnu), la Mauritanie (aucun titre fiable : le Factbook n'en donne pas) ni la ligne technique `-99` (doublon de la France dans les données de la carte, sans texte).

| Ce qui est utilisé | Source | Lien | Licence | Fiabilité |
|---|---|---|---|---|
| Titre, traduction et statut de l'hymne de chaque pays (rubrique « National anthem(s) » : titre, auteurs, date d'adoption, remarques), lus dans les 254 fiches du jeu de données | CIA World Factbook, rubrique Gouvernement › Hymne national (jeu `factbook/factbook.json`, lu le 2026-12-28) | https://github.com/factbook/factbook.json ; https://www.cia.gov/the-world-factbook/field/national-anthem | Domaine public (CC0) | Institutionnelle |
| Recoupement et cas particuliers (hymne royal ≠ hymne national, changements récents, statut de fait) | Wikipédia, « List of national anthems » et pages « National anthem of … » ; nationalanthems.info ; presse (AP, Fox News pour le Nigeria, North Africa Post pour le Niger) | https://en.wikipedia.org/wiki/List_of_national_anthems ; https://nationalanthems.info/ne.htm | Wikipédia CC BY-SA (piste, jamais preuve) | Pistes ; chaque désaccord avec le Factbook est tranché ci-dessous |

**Où je n'ai PAS suivi le Factbook** (il donne parfois l'hymne royal à la place de l'hymne national, ou un titre générique) :
- Royaumes du Commonwealth (Antigua-et-Barbuda, Australie, Bahamas, Belize, Canada, Grenade, Jamaïque, Îles Salomon, Saint-Christophe-et-Niévès, Sainte-Lucie, Saint-Vincent, Tuvalu, Papouasie-Nouvelle-Guinée) : le Factbook y met « God Save the King » (hymne royal) ; j'ai écrit l'hymne propre au pays. Royaume-Uni : « God Save the King ». Nouvelle-Zélande : les deux hymnes, de statut égal (note du Factbook).
- Danemark : deux hymnes de statut égal (« Der er et yndigt land » et l'hymne royal « Kong Christian… »), comme l'indique le Factbook. Norvège : hymne national « Ja, vi elsker dette landet » (le Factbook ne donne que l'hymne royal). Suède : « Du gamla, du fria » (hymne de fait, jamais fixé par une loi) ; le Factbook ne donne que l'hymne royal. Luxembourg : « Ons Heemecht » (le Factbook donne « De Wilhelmus », hymne grand-ducal). Thaïlande : « Phleng Chat Thai » (le Factbook donne l'hymne royal).
- Autres corrections : Afrique du Sud (hymne composite), Bolivie, Espagne (« Marcha Real », sans paroles), Suisse (« Cantique suisse », quatre titres selon la langue).
- **Afghanistan** : aucun hymne fixé par les textes depuis août 2021 ; le Factbook donne encore « Milli Surood » (hymne de l'ancienne République, abandonné) ; je note l'hymne de fait des talibans (nasheed « Dā də bātorāno kor »), source : Wikipédia + nationalanthems.info (**deux pistes seulement : à relire**).
- Changements récents pris en compte : Nigeria (retour à « Nigeria, We Hail Thee », mai 2024), Niger (« L'Honneur de la Patrie », juin 2023). L'hymne de la Confédération des États du Sahel (« Sahel Benkan », 2025) est celui de l'AES, pas celui des trois pays.

**À relire par Martin** (titre ou traduction moins certains, conforme au Factbook mais sans seconde source solide) : Émirats (« Ishy Bilady »), Arabie saoudite, Oman, Yémen, Maroc, Palestine (« Fidāʾī », absente du Factbook), Taïwan (le titre officiel est celui de l'hymne du Kuomintang), Kosovo (« Europe », sans paroles), Bosnie-Herzégovine (sans paroles officielles), Israël (hymne de fait avant 2004), Corée du Sud (« Aegukga », statut de fait). Les traductions françaises sont les miennes (littérales) ; les titres de langue d'origine sont donnés en alphabet latin usuel.

## Accessibilité (2026-12-29)

- G. M. Machado, M. M. Oliveira, L. A. F. Fernandes, « A Physiologically-based Model for Simulation of Color Vision
  Deficiency », IEEE TVCG 15(6), 2009 — matrices de sévérité 1 publiées par les auteurs :
  https://www.inf.ufrgs.br/~oliveira/pubs_files/CVD_Simulation/CVD_Simulation.html (source primaire ; valeurs numériques
  citées). La redistribution des écarts vers les canaux perçus est un choix de réglage du site, pas une donnée de la source.
- Polices Inter, Roboto, Open Sans, Lato, Source Sans 3 : paquets Fontsource, licence SIL OFL 1.1 (https://fontsource.org).
- Mile international = 1,609344 km exactement (définition : accord international de 1959 sur le yard, 1 yd = 0,9144 m ;
  NIST, https://www.nist.gov/pml/special-publication-811, annexe B). Utilisé pour km²→mi².
- 2026-12-30, polices ajoutées au choix : Nunito Sans, Montserrat, Merriweather, Libre Baskerville, Playfair Display, Arimo
  (secours d'Arial) et Gelasio (secours de Georgia). Paquets `@fontsource-variable/*` et `@fontsource/arimo` 6.0.x,
  licence SIL OFL 1.1 (champ « license » des paquets, registre npm). https://fontsource.org — fiabilité élevée.
  Arial et Georgia : polices de l'appareil, non copiées dans le site.

## Crédits obligatoires en bas de carte (2026-12-30)

| Règle | Source | Lien |
|---|---|---|
| « Powered by Esri » + noms des fournisseurs visibles sur la carte | Esri, documentation d'attribution | https://developers.arcgis.com/documentation/esri-and-data-attribution/interactive-maps/ |
| Fournisseurs actuels de World Imagery (Esri, Vantor, Earthstar Geographics, GIS User Community) | Fiche ArcGIS de la couche | https://www.arcgis.com/home/item.html?id=10df2279f9684e4a9f6a7f08febac2a9 |
| OpenStreetMap crédité tant que ses données sont affichées | OSMF Attribution Guidelines | https://osmfoundation.org/wiki/Licence/Attribution_Guidelines |
| « © EuroGeographics » avec les limites administratives GISCO | Eurostat / GISCO | https://ec.europa.eu/eurostat/web/gisco/geodata/statistical-units |
| Rang des ports (page « Sources ») | World Shipping Council, Top 50 | https://www.worldshipping.org/top-50-container-ports |
