# Sources — familles de couleurs de la carte historique

> Fichier **généré** par `scripts/historique/familles/generer_doc_sources.py` à partir de `scripts/historique/familles/familles.json` (ne pas le modifier à la main : modifier le JSON puis relancer le script).

**Pourquoi** — Martin, 2026-11-12 : « un code couleur pour un empire et ses successions, c'est primordial » ; 2026-12-25 : un État et ses successeurs gardent la même *base* de couleur, avec des variations pour les changements de régime, jamais un saut du orange au bleu.

**Ce que ça veut dire** — une *famille* regroupe des États que les manuels présentent comme une même lignée (ex. Francs → France → Cinquième République). C'est un **regroupement de couleurs (convention enseignée)**, affiché ainsi dans la fiche : ce n'est pas une affirmation de filiation juridique, et ce n'est pas un jugement sur un territoire disputé.

**Règle d'entrée** (barème de preuve de `docs/sources/README.md`) — une famille n'est active que si `statut = "source"`, c'est-à-dire : au moins une source **universitaire** et au moins un **ouvrage de référence**, dont la page a été **ouverte et le constat contrôlé** (date dans la colonne « Date »). Wikipédia et Wikidata ne comptent jamais. Un cas contesté entre spécialistes est exclu (et noté ci-dessous), jamais tranché en silence. Le programme `construire_familles.py` refuse une famille « source » qui n'a pas ces sources.

**Comment les couleurs sont données** — chaque famille a une teinte de base ; chaque État (ou ensemble) de la famille reçoit une variante proche (teinte à ± 10°, clarté et intensité légèrement décalées), choisie pour que deux régimes qui se suivent ou qui se touchent se distinguent. Une colonie, un protectorat ou un vassal prend la nuance de **l'ensemble auquel Cliopatria le rattache au moment affiché** (ex. les colonies de l'Empire britannique) : ce rattachement est celui de la source de données (Cliopatria), pas une affirmation de notre part. Un nom précédé de « = » dans la liste des États ne désigne que l'État de ce nom, pas l'ensemble Cliopatria du même nom.

**Bilan** — 35 familles actives (189 sources ouvertes et contrôlées) ; 10 familles du brouillon restent à sourcer : leurs États gardent une couleur individuelle.

## rome — « Rome et Byzance »

**États regroupés (5)** — noms Cliopatria : Roman Republic, Roman Empire, Western Roman Empire, Eastern Roman Empire, Byzantine Empire.

| Date | Ce que la source établit | Source | Lien précis | Licence / droits | Fiabilité |
|---|---|---|---|---|---|
| 2026-11-12 (page lue) | « the continuation of the Roman state » (Byzance) | Fordham University, Internet Medieval Sourcebook — Byzantium — universitaire | https://sourcebooks.web.fordham.edu/halsall/byzantium/ | usage pédagogique libre (citation) | haute |
| 2026-11-12 (page lue) | Auguste 1er empereur 27 av. J.-C. ; scission Est/Ouest 364 ; Ouest disparaît 476 ; l'Empire d'Orient devient l'Empire byzantin | Encyclopaedia Britannica — Roman Empire — ouvrage de référence | https://www.britannica.com/print/article/2237745 | citation | haute |

**Non regroupés** (couleur propre) :
- Roman Kingdom — le passage Royauté → République n'a pas été lu : couleur propre.

## perse — « Perse et Iran »

**États regroupés (9)** — noms Cliopatria : Achaemenid Empire, Parthian Empire, Sasanian Empire, Safavid Dynasty, Afsharid Iran, Zand Dynasty, Qajar Dynasty, Pahlavi Dynasty, Islamic Republic of Iran.

| Date | Ce que la source établit | Source | Lien précis | Licence / droits | Fiabilité |
|---|---|---|---|---|---|
| 2026-12-26 | Les objectifs du module nomment l'empire achéménide, suivi des empires parthe et sassanide. | University of Exeter — module ARA1021 (2023/4) — universitaire | https://www.exeter.ac.uk/study/studyinformation/modules/info/?moduleCode=ARA1021&ay=2023/4&sys=0 | citation (lien) | haute |
| 2026-12-26 | Le volume 7 couvre 1722-1979, de Nadir Shah aux périodes afsharide, zand, qajare et pahlavie, jusqu'à la naissance de la République islamique. | Cambridge University Press — The Cambridge History of Iran, vol. 7 (résumé) — presse universitaire | https://www.cambridge.org/core/books/cambridge-history-of-iran/5C8E0F5F76CDA01CFBC1505F1612CD48 | citation (lien) | haute |
| 2026-12-26 | Les Séfévides font du chiisme duodécimain la religion d'État en 1501 ; dynastie Pahlavi de 1925 à 1979 ; République islamique proclamée en 1979 (1er avril). | Ohio State University — Middle East Studies Center, « A History of US-Iranian Relations » — universitaire | https://mesc.osu.edu/news/history-us-iranian-relations | citation (lien) | moyenne-haute |
| 2026-12-26 | Les Séfévides sont suivis des dynasties tribales afsharide (1736-1796) et zand (1751-1794) ; les Qajars (1795-1925) éliminent Zands et Afsharides ; les Pahlavis (1925-1979) leur succèdent. | Encyclopedia.com — Islamic Monarchy — ouvrage de référence (encyclopédie en ligne) | https://www.encyclopedia.com/history/dictionaries-thesauruses-pictures-and-press-releases/islamic-monarchy | citation (lien) | moyenne-haute |
| 2026-12-26 | La partie historique traite des Séfévides, de Nadir Shah et des Afsharides, des Zands, des Qajars, des Pahlavis et de la République islamique déclarée par Khomeiny en 1979. | Encyclopedia.com — Iran — ouvrage de référence (encyclopédie en ligne) | https://www.encyclopedia.com/places/asia/iranian-political-geography/iran | citation (lien) | moyenne-haute |

**Non regroupés** (couleur propre) :
- Median Kingdom — aucune source lue ne le range dans la lignée ; couleur propre.

**Remarque** — Seuls les États dont une source lue fait la succession de l'Iran sont regroupés ; les autres États de l'aire iranienne (Séleucides, Bouyides, Ghaznavides, Timourides…) gardent leur couleur.

## chine — « Chine (dynasties et républiques) »

**États regroupés (19)** — noms Cliopatria : Qin Dynasty, Han Dynasty, Xin Dynasty, Cao Wei, Shu Han, Eastern Wu, Western Jin, Liu Song Dynasty, Southern Qi, Liang Dynasty, Chen Dynasty, Sui Dynasty, Tang Dynasty, Northern Song, Southern Song, Ming Dynasty, Qing Dynasty, Republic of China, People's Republic of China.

| Date | Ce que la source établit | Source | Lien précis | Licence / droits | Fiabilité |
|---|---|---|---|---|---|
| 2026-12-26 | Qin (221-206 av. J.-C.), Han (206 av. J.-C.-220), Trois Royaumes (220-265), Jin (265-420), Dynasties du Nord et du Sud (386-589), Sui (581-618), Tang (618-906), Song (du Nord 960-1127, du Sud 1127-1279), Ming (1368-1644), Qing (1644-1912), période républicaine (1912-1949), République populaire (depuis 1949). | Columbia University — Asia for Educators, « Timelines: CHINA » — universitaire | https://afe.easia.columbia.edu/timelines/china_timeline.htm | citation (lien) | haute |
| 2026-12-26 | Chronologie de la Chine en liste : Xin (9-23), Trois Royaumes (Wei 220-265, Shu Han 221-263, Wu 222-263), Jin (265-420), dynasties du Sud Liu Song (420-479), Qi du Sud (479-502), Liang (502-557), Chen (557-589). | Sichuan University (Zhou Yi) — « The 20th Century History of China (1912-1992) », syllabus hébergé par Pacific Lutheran University — universitaire (cours) | https://www.plu.edu/studyaway/wp-content/uploads/sites/222/2014/11/20th-century-history.pdf | citation (lien) | moyenne-haute |
| 2026-12-26 | La succession des dynasties s'achève en 1911-1912 avec la République de Chine ; la République populaire est fondée en 1949. | Ohio State University — East Asian History, module 2, « Chinese History » — universitaire | https://www.asc.ohio-state.edu/varde.1/eah/module02/m02chinese.html | citation (lien) | haute |
| 2026-12-26 | Liste les périodes Qin, Han, Trois Royaumes, Jin, Sui, Tang, Song, Ming, Qing, République de Chine et République populaire de Chine. | University of California San Diego — « Periods of Chinese History » (PDF du site de D. K. Jordan, auteur non nommé sur le document) — universitaire | https://pages.ucsd.edu/~dkjordan/chin/chinahistory/PeriodsOfChineseHistory.pdf | citation (lien) | moyenne-haute |
| 2026-12-26 | Chute des Qing en 1912 et établissement de la République de Chine ; liste notamment les Qin, Han, Tang et Ming. | EBSCO Research Starters — Dynasties in Chinese history — ouvrage de référence (encyclopédie en ligne) | https://www.ebsco.com/research-starters/history/dynasties-chinese-history/ | citation (lien) | moyenne-haute |

**Non regroupés** (couleur propre) :
- Yuan Dynasty — la dynastie Yuan est dans la famille « mongols » (États successeurs de l'Empire mongol) ; une seule famille par État : elle garde la couleur mongole.
- Empire of China — (1915-1916) aucune source lue ne le range dans la lignée : couleur propre.

**Remarque** — République de Chine et République populaire de Chine partagent la même base de couleur : c'est une convention de couleur (même aire historique), qui ne prend aucune position sur le statut de Taïwan. Les dynasties du Nord (386-581), les Cinq Dynasties, les Liao, Jin (jurchens) et Xia occidentaux, les Ming du Sud ne sont pas regroupés pour l'instant (pas de source lue qui les range sans débat) : couleur propre.

## mongols — « Empire mongol »

**États regroupés (6)** — noms Cliopatria : Mongol Empire, Great Mongol State, Yuan Dynasty, Great Yuan, Ilkhanate, Chagatai Khanate.

| Date | Ce que la source établit | Source | Lien précis | Licence / droits | Fiabilité |
|---|---|---|---|---|---|
| 2026-11-12 (page lue) | quatre khanats succèdent à l'empire de Gengis Khan : Yuan, Ilkhanat, Chagatai, Horde d'Or | Arkansas Tech University, World History to 1500, ch. 12.4 « The Mongol Empire Fragments » (LibreTexts) — universitaire (cours) | https://human.libretexts.org/Courses/Arkansas_Tech_University/World_History_to_1500/12%3A_Pax_Mongolica-_The_Steppe_Empire_of_the_Mongols/12.04%3A_The_Mongol_Empire_Fragments | CC (LibreTexts) | moyenne-haute |
| 2026-11-12 (page lue) | Horde d'Or, maison de Djaghataï, Il-Khans d'Iran, dynastie Yuan fondée par Khubilai : États successeurs | Encyclopaedia Britannica — Mongolia, « The successor states of the Mongol empire » — ouvrage de référence | https://www.britannica.com/place/Mongolia/The-successor-states-of-the-Mongol-empire | citation | haute |

**Non regroupés** (couleur propre) :
- Northern Yuan — non lu : couleur propre.
- Eastern Chagatai Khanate — non lu : couleur propre.
- Golden Horde — reste hors famille pour l'instant (famille « horde-or » à sourcer).

## horde-or — « Horde d'Or et héritiers »

**États regroupés (6)** — noms Cliopatria : Golden Horde, Khanate of Kazan, Crimean Khanate, Astrakhan Khanate, Khanate of Sibir, Nogai Horde.

| Date | Ce que la source établit | Source | Lien précis | Licence / droits | Fiabilité |
|---|---|---|---|---|---|
| 2026-12-26 | L'effondrement de la Horde d'Or, à la fin du XVe siècle, laisse la Horde nogaï et les khanats de Crimée, de Kasım, de Sibir, de Kazan et d'Astrakhan ; l'article qualifie les Nogaïs d'un des États tatars successeurs de la Horde d'Or (avec des différences : leurs chefs descendent d'Edige, non de Gengis Khan). | Harvard Ukrainian Studies 36 (2019), n° 1–2, p. 105–122 — A. Başer, « Conflicting Legitimacies in the Triangle of the Noghay Hordes, Crimean Khanate, and Ottoman Empire » — universitaire (revue) | https://www.husj.harvard.edu/uploads/files/HUS%2036%201-2_Baser.pdf | citation (lien) | haute |
| 2026-12-26 | Le khanat de Crimée se sépare de la Horde d'Or en 1430, Kazan en 1436 et Astrakhan en 1462 ; la Horde se fragmente au début du XVIe siècle et est absorbée dans des territoires russes, son effondrement final datant de 1502. | EBSCO Research Starters — « Golden Horde » — ouvrage de référence (encyclopédie en ligne) | https://www.ebsco.com/research-starters/history/golden-horde/ | citation (lien) | moyenne-haute |
| 2026-12-26 | Au milieu du XVe siècle le khanat kiptchak (Horde d'Or) commence à se disloquer, les khanats de Crimée et de Kazan s'en détachant ; en 1502 Mengli Girey de Crimée bat le dernier khan, absorbe la partie occidentale et laisse le khanat d'Astrakhan gouverner le reste. | Encyclopedia of Russian History, notice « Empire of the Golden Horde » de D. Ostrowski (via Encyclopedia.com) — ouvrage de référence (encyclopédie en ligne) | https://www.encyclopedia.com/history/modern-europe/russian-soviet-and-cis-history/empire-golden-horde | citation (lien) | moyenne-haute |
| 2026-12-26 | La thèse traditionnelle d'une sécession de la Grande Horde en 1466 est contestée par une étude récente qui place la formation du khanat après 1502 ; Ivan IV l'incorpore à la Moscovie en 1556 ; le khanat a survécu à l'effondrement de la Grande Horde en 1502 comme son héritier. | Encyclopedia of Russian History, notice « Astrakhan, Khanate of » de R. K. Kovalev (via Encyclopedia.com) — ouvrage de référence (encyclopédie en ligne) | https://www.encyclopedia.com/history/encyclopedias-almanacs-transcripts-and-maps/astrakhan-khanate | citation (lien) | moyenne-haute |

**Non regroupés** (couleur propre) :
- White Horde — division de la Horde d'Or dans Cliopatria (1363–1384) : aucune source lue ne précise son rattachement ; couleur propre (dans le doute, on n'écrit pas).
- Blue Horde — division de la Horde d'Or dans Cliopatria (1363–1440) : aucune source lue ne précise son rattachement ; couleur propre (dans le doute, on n'écrit pas).
- Kazakh Khanate — aucune source lue ne le range parmi les États successeurs de la Horde d'Or ; couleur propre.

**Remarque** — Les khanats de Crimée, de Kazan, d'Astrakhan et de Sibir et la Horde nogaï sont rangés comme États successeurs de la Horde d'Or (Başer 2019 ; Encyclopedia of Russian History). Sibir et la Horde nogaï ne sont cités que par l'article de Başer. L'origine d'Astrakhan est discutée (1466 selon la tradition, après 1502 selon une étude récente) : on ne tranche pas, seule la filiation avec la Horde est retenue.

## russie — « Russie »

**États regroupés (5)** — noms Cliopatria : Grand Principality of Moscow, Tsardom of Russia, Russian Empire, Union of Soviet Socialist Republics, Russian Federation.

| Date | Ce que la source établit | Source | Lien précis | Licence / droits | Fiabilité |
|---|---|---|---|---|---|
| 2026-12-26 | Le chapitre présente l'État russe comme issu de la grande-principauté centrée sur Moscou (XIVe s.), puis Empire russe, Union soviétique et Russie moderne. | Cambridge University Press — The New Cambridge Medieval History, ch. 29 « Russia » (résumé du chapitre) — presse universitaire | https://www.cambridge.org/core/books/abs/new-cambridge-medieval-history/russia/9E4FF05289B765A447DA3045E3A87A6B | citation (lien) | haute |
| 2026-12-26 | Ivan III, grand-prince de Moscou (1462) ; Ivan IV prend le titre de « tsar de toutes les Russies » en 1547. | Lumen (SUNY FMCC) — Boundless World History, « The Grand Duchy of Moscow » (HIS101 – Biel) — universitaire (cours) | https://courses.lumenlearning.com/suny-fmcc-boundless-worldhistory/chapter/the-grand-duchy-of-moscow/ | CC (LibreTexts/Lumen) | moyenne-haute |
| 2026-12-26 | Tout le territoire de l'Empire russe devient l'URSS (1922-1991) ; la page désigne ensuite la Russie, aujourd'hui Fédération de Russie. | Lumen (Herkimer College) — World Geography, ch. 3.2 « The USSR and the Russian Federation » — universitaire (cours) | https://courses.lumenlearning.com/atd-herkimer-worldgeography/chapter/3-2-the-ussr-and-the-russian-federation/ | CC (LibreTexts/Lumen) | moyenne-haute |
| 2026-12-26 | La Moscovie, noyau de la Russie moderne ; premier tsar en 1547 ; Pierre Ier rebaptise le royaume « Empire russe » en 1721. | Encyclopedia.com — Muscovy — ouvrage de référence (encyclopédie en ligne) | https://www.encyclopedia.com/history/modern-europe/russian-soviet-and-cis-history/muscovy | citation (lien) | moyenne-haute |

**Non regroupés** (couleur propre) :
- Kievan Rus' — filiation avec la Russie disputée entre historiographies russe, ukrainienne et biélorusse, sans convention unique : on n'écrit rien (couleur propre).
- Rus' — même cas que « Kievan Rus' ».
- Russian Republic — (1917) aucune source lue ne la range dans la lignée : couleur propre.

## ottoman — « Ottomans et Turquie »

**États regroupés (2)** — noms Cliopatria : Ottoman Empire, Republic of Turkey.

| Date | Ce que la source établit | Source | Lien précis | Licence / droits | Fiabilité |
|---|---|---|---|---|---|
| 2026-12-26 | Sultanat aboli le 1er novembre 1922 (fin de 623 ans de règne ottoman) ; traité de Lausanne (24 juillet 1923) : la République de Turquie est reconnue comme État successeur ; République proclamée le 29 octobre 1923. | Lumen (SUNY HCCC) — World History 2, « Ataturk and Turkish Independence » — universitaire (cours) | https://courses.lumenlearning.com/suny-hccc-worldhistory2/chapter/ataturk-and-turkish-independence/ | CC (LibreTexts/Lumen) | moyenne-haute |
| 2026-12-26 | La dynastie ottomane est abolie en novembre 1922 ; la République de Turquie est proclamée en octobre 1923. | Ohio State University — Origins, Y. Akın, « The Long End of the Ottoman Empire » — universitaire | https://origins.osu.edu/read/long-end-ottoman-empire | citation (lien) | haute |
| 2026-12-26 | L'Empire ottoman est le prédécesseur de la Turquie moderne ; sultanat aboli en 1922 ; l'État naît en 1923. | University of North Carolina — American Diplomacy, W. R. Pearson, « The Creation of Türkiye » (essai d'un ancien diplomate) — universitaire (revue en ligne) | https://americandiplomacy.web.unc.edu/2023/11/turkiyes-first-100-years/ | citation (lien) | moyenne |
| 2026-12-26 | Sultanat aboli le 1er novembre 1922 par le gouvernement provisoire de Mustafa Kemal ; République proclamée en octobre 1923. | Encyclopedia.com — Turkey (republic) — ouvrage de référence (encyclopédie en ligne) | https://www.encyclopedia.com/places/asia/turkey-political-geography/turkey-republic | citation (lien) | moyenne-haute |
| 2026-12-26 | État ottoman fondé vers 1299 en Bithynie ; la révolte de Kemal Atatürk (1922) y met fin et crée une république nationale turque. | Encyclopedia.com — Ottoman Turks — ouvrage de référence (encyclopédie en ligne) | https://www.encyclopedia.com/religion/encyclopedias-almanacs-transcripts-and-maps/ottoman-turks | citation (lien) | moyenne-haute |

**Non regroupés** (couleur propre) :
- Ottoman Tripolitania — province ottomane, pas une phase de la lignée Empire ottoman → Turquie : aucune source lue ne la regroupe ; couleur propre.

## france — « France (des Francs à la Ve République) »

**États regroupés (18)** — noms Cliopatria : Kingdom of the Franks, =Merovingian Empire, =Carolingian Empire, Kingdom of Neustria, West Franks, Kingdom of France, French First Republic, French Directory, French Consulate, First French Empire, Bourbon Kingdom of France, French Second Republic, Second French Empire, French Third Republic, Vichy France, Free French, French Fourth Republic, French Fifth Republic.

| Date | Ce que la source établit | Source | Lien précis | Licence / droits | Fiabilité |
|---|---|---|---|---|---|
| 2026-12-26 | Clovis, roi mérovingien, unit les Francs et fonde un royaume durable dont le nom est devenu « France » (Francs → France). | Humanities LibreTexts — Brooks, Western Civilization: A Concise History, ch. 15.6 « France » — universitaire (cours) | https://human.libretexts.org/Bookshelves/History/World_History/Western_Civilization_-_A_Concise_History_I_(Brooks)/15:_Early_Medieval_Europe/15.06:_France | CC (LibreTexts/Lumen) | moyenne-haute |
| 2026-12-26 | Clovis est le véritable fondateur de la dynastie mérovingienne (l'en-tête de la page donne 476-750) ; Pépin III, élu roi des Francs en 751, dépose le dernier Mérovingien. | Encyclopedia.com — Merovingians — ouvrage de référence (encyclopédie en ligne) | https://www.encyclopedia.com/people/history/french-history-biographies/merovingians | citation (lien) | moyenne-haute |
| 2026-12-26 | L'empire de Charlemagne, couronné empereur en 800, s'appelle historiographiquement l'empire carolingien ; le traité de Verdun le divise en trois regna et sa fragmentation mène aux territoires de la France et de l'Allemagne. | Lumen (SUNY HCCC) — Western Civilization, ch. 8, « The End of the Carolingians » — universitaire (cours) | https://courses.lumenlearning.com/suny-hccc-worldhistory/chapter/the-end-of-the-carolingians/ | CC (LibreTexts/Lumen) | moyenne-haute |
| 2026-12-26 | La Neustrie est l'une des trois grandes régions du royaume franc (avec l'Austrasie et l'Aquitaine) ; Charles Martel la conquiert en 724. | EBSCO Research Starters — Frankish Civil Wars — ouvrage de référence (encyclopédie en ligne) | https://www.ebsco.com/research-starters/history/frankish-civil-wars/ | citation (lien) | moyenne-haute |
| 2026-12-26 | Selon la note de Henderson, le traité de Verdun (843) a fait naître trois royaumes qui se sont ensuite développés en France, Italie et Allemagne (aucun texte authentique du traité ne subsiste). | Yale Law School — Avalon Project, « The Ordinance of Louis the Pius - Division of the Empire of the Year 817 » (page contenant la note de Henderson sur le traité de Verdun) — universitaire | https://avalon.law.yale.edu/medieval/verdun.asp | citation (lien) | haute |
| 2026-12-26 | 843 : Charles II le Chauve reçoit la France ; Louis le Germanique, l'Allemagne à l'est du Rhin ; Lothaire Ier, la région centrale et le titre impérial. | Encyclopedia.com — Treaty of Verdun — ouvrage de référence (encyclopédie en ligne) | https://www.encyclopedia.com/history/modern-europe/treaties-and-alliances/treaty-verdun | citation (lien) | moyenne-haute |
| 2026-12-26 | Première République à partir du 22 septembre 1792 ; Directoire à partir d'octobre 1795 ; Consulat de 1799 à 1804. | Brown University Library — « Paris: Capital of the 19th Century », chronologie 1 — universitaire | https://library.brown.edu/cds/paris/chronology1.html | citation (lien) | haute |
| 2026-12-26 | Coup d'État des 9-10 novembre 1799 (fin du Directoire, Consulat) ; Napoléon proclamé empereur le 18 mai 1804. | University College London — Chronology of the French Revolution — universitaire | https://www.ucl.ac.uk/museums-static/obl4he/frenchrevolution/26_chronology_of_the_french_revolution.html | citation (lien) | haute |
| 2026-12-26 | Après 1815 : monarchie (1815-1848), Deuxième République (1848-1852), Second Empire (1852-1870), Troisième République (1870-1940) ; la page cite aussi les Quatrième et Cinquième Républiques (dates entre crochets, non reprises ici). | University of Kansas — A. Cienciala, « The Rise and Fall of Communist Nations », ch. 1 « Marx and the Marxists » — universitaire (cours) | https://acienciala.ku.edu/communistnationssince1917/ch1.html | citation (lien) | moyenne |
| 2026-12-26 | Succession des régimes : Première République, Premier Empire (1804-1815), Deuxième République (1848-1852), Second Empire (1852), Troisième République (1870), Quatrième (1946-1958), Cinquième (1958). | EBSCO Research Starters — France — ouvrage de référence (encyclopédie en ligne) | https://www.ebsco.com/research-starters/geography-and-cartography/france/ | citation (lien) | moyenne-haute |
| 2026-12-26 | La Convention proclame la Première République (1792) ; Napoléon empereur en 1804 ; Deuxième République en 1848 ; Second Empire (1852-1871 selon la page) ; libération de Paris en 1944 et installation à Paris du gouvernement de de Gaulle. | Encyclopedia.com — France (histoire) — ouvrage de référence (encyclopédie en ligne) | https://www.encyclopedia.com/places/britain-ireland-france-and-low-countries/french-political-geography/france | citation (lien) | moyenne-haute |
| 2026-12-26 | Constitutions françaises de 1848, 1852, 1875, 1940, 1946 et 1958 (celle de 1958 est la Cinquième République). | Georgetown Law Library — French Legal Research, « Constitution » — universitaire | https://guides.ll.georgetown.edu/francelegalresearch/constitution | citation (lien) | haute |
| 2026-12-26 | Troisième République de 1871 à 1940 ; Vichy en juillet 1940 ; Quatrième République officiellement en 1946. | Brown University Library — « Paris: Capital of the 19th Century », chronologie 8 — universitaire | https://library.brown.edu/cds/paris/chronology8.html | citation (lien) | haute |
| 2026-12-26 | De Gaulle dirige les Forces françaises libres pendant la Seconde Guerre mondiale ; il fonde la Cinquième République en 1958. | EBSCO Research Starters — Charles de Gaulle — ouvrage de référence (encyclopédie en ligne) | https://www.ebsco.com/research-starters/history/charles-de-gaulle/ | citation (lien) | moyenne-haute |

**Remarque** — « West Franks » = royaume de l'Ouest issu de Verdun (nom Cliopatria) ; « Bourbon Kingdom of France » = la monarchie de 1815 à 1848 (Restauration et monarchie de Juillet, nom Cliopatria). Les membres marqués « = » (Merovingian Empire, Carolingian Empire) ne colorent que l'État de ce nom, pas les entités de l'ensemble Cliopatria du même nom.

## grande-bretagne — « Angleterre et Royaume-Uni »

**États regroupés (6)** — noms Cliopatria : Anglo-Saxon England, Norman England, Kingdom of England, Commonwealth of England, Kingdom of Great Britain, British Empire.

| Date | Ce que la source établit | Source | Lien précis | Licence / droits | Fiabilité |
|---|---|---|---|---|---|
| 2026-12-26 | Angleterre anglo-saxonne vers 500-1066 ; conquête et dynastie normandes de 1066 à 1154. | University of Wisconsin–Madison — page de cours « Anglo-British Law & History, 1 » (site ~rkeyser) — universitaire (cours) | https://users.ssc.wisc.edu/~rkeyser/?page_id=526 | citation (lien) | moyenne-haute |
| 2026-12-26 | Pas de royaume d'Angleterre avant 927 (le Wessex conquiert ses voisins) ; ce royaume dure jusqu'en 1066 ; l'Angleterre est le siège de l'Empire britannique. | EBSCO Research Starters — England — ouvrage de référence (encyclopédie en ligne) | https://www.ebsco.com/research-starters/geography-and-cartography/england/ | citation (lien) | moyenne-haute |
| 2026-12-26 | Après 1649 la monarchie est dissoute et l'Angleterre devient une république (Commonwealth) dirigée par Cromwell ; Restauration en 1660. | Lumen (College of William & Mary) — US History I, « Turmoil in Britain » — universitaire (cours) | https://courses.lumenlearning.com/wm-ushistory1/chapter/turmoil-in-britain/ | CC (LibreTexts/Lumen) | moyenne-haute |
| 2026-12-26 | 1649 : gouvernement sans roi (Commonwealth) ; Cromwell devient ensuite lord protecteur. | EBSCO Research Starters — Establishment of the English Commonwealth — ouvrage de référence (encyclopédie en ligne) | https://www.ebsco.com/research-starters/history/establishment-english-commonwealth/ | citation (lien) | moyenne-haute |
| 2026-12-26 | Union des Parlements d'Angleterre et d'Écosse en 1707 ; la page parle du nouveau royaume de Grande-Bretagne. | University of Aberdeen — University Collections, exposition « 2007 Acts of Union », introduction — universitaire | https://exhibitions.abdn.ac.uk/university-collections/exhibits/show/acts-of-union/introduction | citation (lien) | moyenne-haute |
| 2026-12-26 | Anglo-Saxons (Ve-VIe s.) puis conquête normande de 1066 ; Grande-Bretagne en 1707 ; Royaume-Uni le 1er janvier 1801. | Encyclopedia.com — United Kingdom (histoire) — ouvrage de référence (encyclopédie en ligne) | https://www.encyclopedia.com/international/legal-and-political-magazines/united-kingdom-2 | citation (lien) | moyenne-haute |

**Non regroupés** (couleur propre) :
- Kingdom of Scotland — royaume distinct jusqu'à l'union de 1707 : couleur propre.
- Denmark-England — union de la période de Knut (1 tracé) : aucune source lue ne la range dans la lignée ; couleur propre.

**Remarque** — Le Royaume-Uni (depuis 1801) n'a pas d'État propre dans Cliopatria : il est porté par « British Empire », qui est membre (État et ensemble) : les colonies prennent la nuance de l'Empire britannique du moment.

## espagne — « Espagne »

**États regroupés (7)** — noms Cliopatria : Crown of Castile, Crown of Aragon, Kingdom of Spain, Spanish Empire, First Spanish Republic, Second Spanish Republic, Francoist Spain.

| Date | Ce que la source établit | Source | Lien précis | Licence / droits | Fiabilité |
|---|---|---|---|---|---|
| 2026-12-26 | 1492 : Rois catholiques (Aragon, Castille) ; Première République de 1873 (22 mois) ; victoire de Franco en 1939. | Humanities LibreTexts — E. Yepes, Brief Hispanic Cultural History, « Minimal History of Spain » — universitaire (cours) | https://human.libretexts.org/Bookshelves/Languages/Spanish/History_and_Culture_Bookshelf/Brief_Hispanic_Cultural_History_(Yepes)/06:_Accessories/6.03:_Minimal_History_of_Spain | CC (LibreTexts/Lumen) | moyenne-haute |
| 2026-12-26 | Le mariage de 1469 a mené à l'unification de l'Aragon et de la Castille, d'où est née l'Espagne actuelle (la page nuance : royaumes encore séparés jusqu'en 1504). | EBSCO Research Starters — Marriage of Ferdinand and Isabella — ouvrage de référence (encyclopédie en ligne) | https://www.ebsco.com/research-starters/history/marriage-ferdinand-and-isabella/ | citation (lien) | moyenne-haute |
| 2026-12-26 | La Castille, territoire souverain des rois d'Espagne, est unie à l'Aragon par le mariage de 1469 (Ferdinand II d'Aragon, Isabelle Ire de Castille). | Encyclopedia.com — Castile — ouvrage de référence (encyclopédie en ligne) | https://www.encyclopedia.com/places/spain-portugal-italy-greece-and-balkans/spanish-and-portuguese-political-geography/castile | citation (lien) | moyenne-haute |
| 2026-12-26 | L'union de la Castille et de l'Aragon vient du mariage de 1469 des héritiers des deux royaumes ; cette union est purement dynastique : chaque royaume garde ses institutions et son droit. | Université d'Arkansas centrale (domaine uca.edu) — « The Making of Spain », chap. 3 (auteur et ouvrage non indiqués sur la page) — universitaire (page hébergée par une université) | https://libro.uca.edu/herr/ms03.htm | citation (lien) | moyenne |
| 2026-12-26 | République proclamée en avril 1931 (constitution de la Seconde République : 9 décembre 1931) ; régime de Franco jusqu'à sa mort le 20 novembre 1975 ; monarchie restaurée avec Juan Carlos. | EBSCO Research Starters — Spain Becomes a Republic — ouvrage de référence (encyclopédie en ligne) | https://www.ebsco.com/research-starters/politics-and-government/spain-becomes-republic/ | citation (lien) | moyenne-haute |

## portugal — « Portugal »

**États regroupés (6)** — noms Cliopatria : County of Portugal, Kingdom of Portugal, Portuguese Empire, Portuguese Republic, Estado Novo, Portugal.

| Date | Ce que la source établit | Source | Lien précis | Licence / droits | Fiabilité |
|---|---|---|---|---|---|
| 2026-12-26 | Afonso Henriques, « roi de Portugal » autoproclamé (lettre de décembre 1143), voit son titre royal reconnu par Alphonse VII dans le traité de Zamora ; la papauté ne le reconnaît comme roi qu'en 1179 (jusque-là elle l'appelle « dux Portugalensis », duc de Portugal). | UCL — B. G. E. Wiedemann, « The Kingdom of Portugal, Homage, and Papal “fiefdom” in the second half of the twelfth century », Journal of Medieval History (manuscrit accepté) — universitaire (revue) | https://discovery.ucl.ac.uk/id/eprint/1498618/4/Wiedemann_BGE%20Wiedemann%20-%20Papacy%20and%20Portugal%20AAM.pdf | citation (lien) | haute |
| 2026-12-26 | Comte de Portugal (il prend le contrôle du comté en 1128), il adopte le titre de roi après Ourique (1139) ; Alphonse VII le reconnaît roi à Zamora en 1143 ; il « crée la monarchie indépendante du Portugal » et en est le premier roi. | EBSCO Research Starters — « Afonso I of Portugal » — ouvrage de référence (encyclopédie en ligne) | https://www.ebsco.com/research-starters/biography/afonso-i-portugal/ | citation (lien) | moyenne-haute |
| 2026-12-26 | Alphonse Ier (1109 ?-1185) est le premier roi du Portugal ; son père Henri de Bourgogne était comte de Portugal (mort en 1112) ; le roi de León ne reconnaît l'indépendance du Portugal qu'en 1143 (traité de Zamora). | Encyclopedia of World Biography (via Encyclopedia.com) — « Alfonso I (Portugal) » — ouvrage de référence (encyclopédie en ligne) | https://www.encyclopedia.com/people/history/spanish-and-portuguese-history-biographies/alfonso-i-portugal | citation (lien) | moyenne-haute |
| 2026-12-26 | L'âge des explorations commence à la fin des années 1400 avec le Portugal et l'Espagne, qui « prennent la tête » ; la frise du chapitre date de 1139 l'accession d'Alfonso Henriques au trône du Portugal. | OpenStax — World History II : From 1400, § 5.1 « Introduction » (Humanities LibreTexts) — universitaire (cours) | https://human.libretexts.org/Bookshelves/History/World_History/World_History_II%3A_From_1400_(OpenStax)/01%3A_Connections_Across_Continents_15001800/05%3A_Foundations_of_the_Atlantic_World/5.01%3A_Introduction | CC BY 4.0 (OpenStax / LibreTexts) | moyenne-haute |
| 2026-12-26 | En 1910, le Portugal devient une république après que le roi Manuel II a quitté le trône au milieu d'une révolution (chronologie 1910–2012 ; page signalée comme n'étant plus mise à jour). | Michigan State University — globalEDGE, « Portugal : History » — universitaire (page hébergée par une université) | https://globaledge.msu.edu/countries/portugal/history | citation (lien) | moyenne |
| 2026-12-26 | Indépendance datée du début du XIIe siècle sous le roi Afonso Ier (sans année précise) ; fondation de la République en 1910 (5 octobre) ; chute de la République par un coup d'État militaire en 1926 ; Salazar, au pouvoir de 1932 à 1968, transforme la dictature en « Estado Novo » en 1933 ; la révolution des Œillets renverse le « New State » en 1974. | EBSCO Research Starters — « Portugal » — ouvrage de référence (encyclopédie en ligne) | https://www.ebsco.com/research-starters/geography-and-cartography/portugal/ | citation (lien) | moyenne-haute |
| 2026-12-26 | Président du Conseil de 1932 à 1968, Salazar dirige l'Estado Novo (« New State ») ; un triumvirat militaire a renversé la Première République en 1926 ; l'Estado Novo est démantelé pendant la révolution des Œillets de 1974. | EBSCO Research Starters — « António de Oliveira Salazar » — ouvrage de référence (encyclopédie en ligne) | https://www.ebsco.com/research-starters/history/antonio-de-oliveira-salazar/ | citation (lien) | moyenne-haute |
| 2026-12-26 | La République du Portugal est proclamée le 5 octobre 1910 après que des groupes ont forcé Manuel II à l'exil, ce qui met fin à la monarchie. | EBSCO Research Starters — « Republic of Portugal Is Proclaimed » — ouvrage de référence (encyclopédie en ligne) | https://www.ebsco.com/research-starters/politics-and-government/republic-portugal-proclaimed/ | citation (lien) | moyenne-haute |

**Remarque** — « Portuguese Empire » = nom Cliopatria de l'empire d'outre-mer (et de l'ensemble de ses colonies) : membre pour que les colonies prennent la nuance de la lignée. « County of Portugal » puis « Kingdom of Portugal » sont rangés ensemble parce que les sources lues font du comté d'Afonso Henriques le royaume dont il devient le premier roi.

## allemagne — « Prusse et Allemagne »

**États regroupés (10)** — noms Cliopatria : Duchy of Prussia, Electorate of Brandenburg, Brandenburg-Prussia, Kingdom of Prussia, North German Confederation, German Empire, Weimar Republic, Nazi Germany, Federal Republic of Germany, Federated Republic of Germany.

| Date | Ce que la source établit | Source | Lien précis | Licence / droits | Fiabilité |
|---|---|---|---|---|---|
| 2026-12-26 | 1871 : Bismarck, chancelier de Prusse, unifie l'Allemagne ; 1919 République de Weimar ; 1945 zones d'occupation ; 1949 RFA et RDA ; 1990 réunification (la page ne mentionne pas 1933). | Michigan State University (globalEDGE) — « Germany: History » — universitaire | https://globaledge.msu.edu/countries/germany/history/ | citation (lien) | moyenne-haute |
| 2026-12-26 | 1701 : Frédéric Ier, roi de Prusse ; le Brandebourg fait partie de l'Empire allemand en 1871. | Lumen (SUNY) — World History, « Frederick the Great and Prussia » — universitaire (cours) | https://courses.lumenlearning.com/suny-worldhistory/chapter/frederick-the-great-and-prussia/ | CC (LibreTexts/Lumen) | moyenne-haute |
| 2026-12-26 | Le 10 décembre 1870, le Reichstag de la Confédération de l'Allemagne du Nord la rebaptise Empire allemand ; le roi de Prusse Guillaume Ier devient empereur. | Lumen (SUNY) — World History, « The German Empire » — universitaire (cours) | https://courses.lumenlearning.com/suny-worldhistory/chapter/24-4-5-the-german-empire/ | CC (LibreTexts/Lumen) | moyenne-haute |
| 2026-12-26 | Prusse ducale depuis la sécularisation de l'Ordre teutonique (1525) ; Brandebourg et Prusse ont le même souverain à partir de 1619 ; Frédéric Ier « roi en Prusse » en 1701 ; le Brandebourg-Prusse naît de l'électorat de Brandebourg ; la Prusse mène l'unification et l'Empire de 1871. | Encyclopedia.com — Prussia — ouvrage de référence (encyclopédie en ligne) | https://www.encyclopedia.com/places/germany-scandinavia-and-central-europe/german-political-geography/prussia | citation (lien) | moyenne-haute |
| 2026-12-26 | Second Empire proclamé en 1871 ; République de Weimar ; Hitler et le parti nazi au pouvoir en 1933 ; 1949 : RFA et RDA ; réunification le 3 octobre 1990. | Encyclopedia.com — Germany (histoire) — ouvrage de référence (encyclopédie en ligne) | https://www.encyclopedia.com/places/germany-scandinavia-and-central-europe/german-political-geography/germany | citation (lien) | moyenne-haute |
| 2026-12-26 | République de Weimar de 1919 à 1933. | EBSCO Research Starters — Weimar Republic — ouvrage de référence (encyclopédie en ligne) | https://www.ebsco.com/research-starters/politics-and-government/weimar-republic/ | citation (lien) | moyenne-haute |

**Non regroupés** (couleur propre) :
- German Democratic Republic — État distinct (1949-1990) qu'aucune source lue ne range dans la lignée ; couleur propre.
- German Confederation — association d'États dont la Prusse et l'Autriche étaient membres : elle ne se range pas dans une seule lignée ; couleur propre.

## habsbourg — « Habsbourg et Autriche »

**États regroupés (6)** — noms Cliopatria : House of Habsburg, Habsburg Monarchy, Austrian Empire, Austria-Hungary, Republic of Austria, Second Republic of Austria.

| Date | Ce que la source établit | Source | Lien précis | Licence / droits | Fiabilité |
|---|---|---|---|---|---|
| 2026-12-26 | Jusqu'en 1918, « Autriche » désigne l'empire dynastique multinational de la monarchie des Habsbourg ; Première République après 1918 ; Anschluss de 1938 à 1945 ; depuis 1945, identité nationale autrichienne distincte. | Cambridge University Press — S. Beller, A Concise History of Austria (2007), introduction — presse universitaire | https://www.cambridge.org/core/books/abs/concise-history-of-austria/introduction/5BEFF27B0AE356814965A9F6F2D9327A | citation (lien) | haute |
| 2026-12-26 | Les Habsbourg gouvernent comme empereurs du Saint-Empire depuis le XIIIe siècle ; François II se proclame François Ier après la fin du Saint-Empire (1806 selon la page) ; le compromis de 1867 crée l'Empire austro-hongrois. | Encyclopedia.com — Austro-Hungarian Monarchy — ouvrage de référence (encyclopédie en ligne) | https://www.encyclopedia.com/history/modern-europe/austria-and-hungary-history/austro-hungarian-monarchy | citation (lien) | moyenne-haute |
| 2026-12-26 | François Ier regroupe en 1804 les territoires des Habsbourg en Empire d'Autriche ; l'Autriche-Hongrie naît en 1867 de la fusion de l'Empire d'Autriche et du royaume de Hongrie (double monarchie). | EBSCO Research Starters — Austro-Hungarian Empire — ouvrage de référence (encyclopédie en ligne) | https://www.ebsco.com/research-starters/history/austro-hungarian-empire/ | citation (lien) | moyenne-haute |
| 2026-12-26 | La République d'Autriche est créée en 1920 (la page dit : deux ans après la fin de l'empire des Habsbourg) ; Anschluss en 1938 ; occupation alliée en 1945 ; traité de 1955 : Autriche neutre et indépendante. | Michigan State University (globalEDGE) — « Austria: History » — universitaire | https://globaledge.msu.edu/countries/austria/history | citation (lien) | moyenne-haute |
| 2026-12-26 | Le traité d'État de 1955 rétablit l'Autriche comme État souverain, indépendant et démocratique dans ses frontières d'avant 1938 ; la restauration des Habsbourg est interdite. | EBSCO Research Starters — Austria Regains Its Independence — ouvrage de référence (encyclopédie en ligne) | https://www.ebsco.com/research-starters/history/austria-regains-its-independence/ | citation (lien) | moyenne-haute |
| 2026-12-26 | Quand l'Autriche est rétablie après la Seconde Guerre mondiale, la construction d'une nation autrichienne prend un caractère d'urgence renouvelé. | University of California Press — M. Bunzl, Symptoms of Modernity: Jews and Queers in Late-Twentieth-Century Vienna (2004), ch. 1 « Myths and Silences » — presse universitaire | https://content.ucpress.edu/pages/10032/10032.ch01.pdf | citation (lien) | haute |

**Remarque** — Divergences mineures entre sources, sans effet sur la couleur : date de l'Empire d'Autriche (1804 pour EBSCO ; après 1806 pour Encyclopedia.com) et date de la République (après 1918 pour Beller ; 1920 pour globalEDGE).

## saint-empire — « Saint-Empire romain germanique »

**États regroupés (4)** — noms Cliopatria : East Franks, Kingdom of Germany, Holy Roman Empire, Holy Roman Empire Minor States.

| Date | Ce que la source établit | Source | Lien précis | Licence / droits | Fiabilité |
|---|---|---|---|---|---|
| 2026-12-26 | Selon la note de Henderson, le traité de Verdun (843) a fait naître trois royaumes qui se sont ensuite développés en France, Italie et Allemagne. | Yale Law School — Avalon Project, « The Ordinance of Louis the Pius - Division of the Empire of the Year 817 » (page contenant la note de Henderson sur le traité de Verdun) — universitaire | https://avalon.law.yale.edu/medieval/verdun.asp | citation (lien) | haute |
| 2026-12-26 | 843 : Louis le Germanique reçoit l'Allemagne à l'est du Rhin ; Lothaire Ier, la région centrale et le titre impérial. | Encyclopedia.com — Treaty of Verdun — ouvrage de référence (encyclopédie en ligne) | https://www.encyclopedia.com/history/modern-europe/treaties-and-alliances/treaty-verdun | citation (lien) | moyenne-haute |
| 2026-12-26 | Le traité de Verdun (août 843) est devenu la pierre angulaire du royaume d'Allemagne. | EBSCO Research Starters — Louis the German — ouvrage de référence (encyclopédie en ligne) | https://www.ebsco.com/research-starters/biography/louis-german/ | citation (lien) | moyenne-haute |
| 2026-12-26 | Otton Ier, roi allemand dès 936, est couronné empereur en 962 par Jean XII ; le Saint-Empire est dissous en 1806. | Lumen/LibreTexts — Western Civilization, ch. 9.14 « Rise of the Holy Roman Empire » — universitaire (cours) | https://chem.libretexts.org/Courses/Lumen_Learning/Book%3A_Western_Civilization_(Lumen)/Ch._08_The_Middle_Ages_in_Europe/09.14%3A_Rise_of_the_Holy_Roman_Empire | CC (LibreTexts/Lumen) | moyenne-haute |
| 2026-12-26 | Otton Ier roi en 936, empereur en 962 ; le Saint-Empire existe de façon continue pendant plus de huit siècles. | Lumen (SUNY FMCC) — Boundless World History, « The Holy Roman Empire » (HIS101 – Biel) — universitaire (cours) | https://courses.lumenlearning.com/suny-fmcc-boundless-worldhistory/chapter/the-holy-roman-empire/ | CC (LibreTexts/Lumen) | moyenne-haute |

## japon — « Japon »

**États regroupés (10)** — noms Cliopatria : Asuka Japan, Nara Japan, Heian Japan, Kamakura Shogunate, Kenmu Restoration, Ashikaga Shogunate, Warring States Japan, Tokugawa Shogunate, Empire of Japan, Japan.

| Date | Ce que la source établit | Source | Lien précis | Licence / droits | Fiabilité |
|---|---|---|---|---|---|
| 2026-12-26 | Liste les périodes Asuka, Nara, Heian (794-1185), Kamakura (1185-1333), restauration de Kenmu (1333-1336), Ashikaga ou Muromachi (1336-1573), Tokugawa ou Edo (1600-1867) et Meiji (1868-1912). | Columbia University — Asia for Educators, « Timelines: JAPAN » — universitaire | https://afe.easia.columbia.edu/timelines/japan_timeline.htm | citation (lien) | haute |
| 2026-12-26 | Liste Heian (794-1185), restauration de Kenmu (1333-1336) comme interrègne avant les Ashikaga (1336-1568), Azuchi-Momoyama (1568-1600), Meiji (1868-1912) et l'après-guerre (depuis 1945). | University of Pittsburgh — japanpitt.pitt.edu, « Timeline » — universitaire | https://japanpitt.pitt.edu/node/101 | citation (lien) | haute |
| 2026-12-26 | Période Tokugawa (Edo) de 1600 à 1867 ; ère Meiji de 1868 à 1912 (la page ne mentionne pas la constitution de 1947). | Columbia University — Asia for Educators, « Timelines: JAPAN » (version histoire moderne) — universitaire | http://afe.easia.columbia.edu/timelines/japan_modern_timeline.htm | citation (lien) | haute |
| 2026-12-26 | Shogunat Muromachi (Ashikaga) de 1336 à 1573 ; guerre d'Ōnin (1467-1477) ; époque des Provinces en guerre ; les trois unificateurs (Nobunaga, Hideyoshi, Ieyasu). | University of Colorado Boulder — Program for Teaching East Asia, E. Segal (Michigan State University), « Medieval Japan: An Introductory Essay » (2008) — universitaire (cours) | https://www.colorado.edu/ptea-curriculum/sites/default/files/attached-files/medieval-essay.pdf | citation (lien) | moyenne-haute |
| 2026-12-26 | Période Sengoku (Provinces en guerre, 1477-1601) ; Tokugawa Ieyasu établit le shogunat Tokugawa vers 1600 (la page ne parle pas de la guerre d'Ōnin). | EBSCO Research Starters — Medieval Japanese warfare — ouvrage de référence (encyclopédie en ligne) | https://www.ebsco.com/research-starters/military-history-and-science/medieval-japanese-warfare/ | citation (lien) | moyenne-haute |

**Remarque** — Les dates de fin des périodes varient selon les sources (Ashikaga : 1568 pour Pittsburgh, 1573 pour Columbia et Colorado) : sans effet sur la couleur, qui ne dépend pas des dates.

## coree — « Corée »

**États regroupés (7)** — noms Cliopatria : Silla, Unified Silla, Goryeo, Joseon, Korean Empire, Republic of Korea, Democratic People's Republic of Korea.

| Date | Ce que la source établit | Source | Lien précis | Licence / droits | Fiabilité |
|---|---|---|---|---|---|
| 2026-12-26 | Plan d'unité qui enchaîne Silla unifié (668–935), Koryo (918–1392) et Choson (1392–1910) ; la colonisation japonaise couvre 1910–1945 ; les zones d'occupation américaine et soviétique deviennent la République de Corée et la RPDC en 1948. | Columbia University (Asia for Educators) — « Central Themes for a Unit on Korea » — universitaire | https://afe.easia.columbia.edu/main_pop/kpct/ct_korea.htm | citation (lien) | haute |
| 2026-12-26 | Silla unifie la Corée en 668 ; Koryo renverse Silla au début des années 900 et règne plus de quatre siècles ; la dynastie Yi renverse Koryo en 1392, puis vient le royaume de Choson ; la Corée est divisée entre la RPDC et la République de Corée depuis 1948. La page ne mentionne pas l'Empire coréen de 1897. | EBSCO Research Starters — « Korea (historical state in Northeast Asia) » — ouvrage de référence (encyclopédie en ligne) | https://www.ebsco.com/research-starters/history/korea-historical-state-northeast-asia/ | citation (lien) | moyenne-haute |
| 2026-12-26 | Le royaume de Silla unifie la péninsule sous son contrôle en conquérant Baekje et Goguryeo vers 668 ; affaibli au IXe siècle, il laisse la place à Koryŏ, fondé par Wang Kŏn en 918. | EBSCO Research Starters — « Silla Unification of Korea » — ouvrage de référence (encyclopédie en ligne) | https://www.ebsco.com/research-starters/history/silla-unification-korea/ | citation (lien) | moyenne-haute |
| 2026-12-26 | Unification de Silla (668–900) ; Koryo fondé en 918, réunification en 936 par Wang Kon ; Yi Song-gye devient roi T'aejo en 1392 et adopte le nom de Choson ; la dynastie Yi dure de 1392 à 1910 ; le Japon annexe la Corée en 1910 ; la RPDC est établie le 9 septembre 1948. L'Empire coréen de 1897 n'y est pas traité. | Gale, Worldmark Encyclopedia of Nations (via Encyclopedia.com) — « Korea, Democratic People's Republic of (DPRK) », histoire — ouvrage de référence (encyclopédie en ligne) | https://www.encyclopedia.com/history/encyclopedias-almanacs-transcripts-and-maps/korea-democratic-peoples-republic-dprk | citation (lien) | moyenne |

**Remarque** — « Silla » (378–667) et « Unified Silla » (668–935) sont un seul royaume d'après EBSCO (Silla unifie la péninsule en 668). Aucune source lue ne nomme l'Empire coréen (1897) ; toutes datent la dynastie Yi / Choson de 1392 à 1910, période qui contient l'entité « Korean Empire » (1897–1909) de Cliopatria : elle est rangée dans la lignée par recoupement des dates. La République de Corée et la RPDC (1948) sont deux États issus de la division : même couleur de base (convention, comme la République de Chine et la République populaire).

## khmer — « Khmers et Cambodge »

**États regroupés (3)** — noms Cliopatria : Khmer Empire, Cambodia, Kingdom of Cambodia.

| Date | Ce que la source établit | Source | Lien précis | Licence / droits | Fiabilité |
|---|---|---|---|---|---|
| 2026-12-26 | Les Siamois pillent Angkor Thom en 1431 et le roi khmer se déplace vers le sud, en direction de Phnom Penh ; en 1794 une monarchie khmère affaiblie cède des provinces du nord-ouest au Siam ; en 1863 le roi Norodom demande le statut de protectorat français. | Stanford SPICE (Freeman Spogli Institute) — J. D. Ciorciari (University of Michigan), « Thailand and Cambodia : The Battle for Preah Vihear » — universitaire | https://spice.fsi.stanford.edu/docs/thailand_and_cambodia_the_battle_for_preah_vihear | citation (lien) | moyenne-haute |
| 2026-12-26 | Empire khmer de 802 à 1431 ; un royaume thaï conquiert Angkor en 1431 ; Angkor se trouve près de Siem Reap, au Cambodge. | Humanities LibreTexts (Evergreen Valley College, Asian Art History) — § 8.5 « Khmer Empire (802 CE – 1431 CE) » — universitaire (cours) | https://human.libretexts.org/Courses/Evergreen_Valley_College/Asian_Art_History_(Gustlin_and_Gustlin)/08:_Shifting_Cultures_and_Population_Explosion_(1000_CE__1500_CE)/8.05:_Khmer_Empire_(802_CE__1431_CE) | CC (LibreTexts/Lumen) | moyenne |
| 2026-12-26 | Jayavarman II en 802 ; la période angkorienne dure jusqu'en 1431, quand le Siam bat les Khmers. La page ne dit rien des royaumes qui suivent. | EBSCO Research Starters — « Khmer Empire » — ouvrage de référence (encyclopédie en ligne) | https://www.ebsco.com/research-starters/history/khmer-empire/ | citation (lien) | moyenne-haute |
| 2026-12-26 | La France fait du Cambodge un protectorat en 1863 et l'incorpore à l'Indochine française en 1887 ; Sihanouk crée un royaume indépendant en mars 1945 ; la pleine indépendance date du 9 novembre 1953. | EBSCO Research Starters — « Cambodia Gains Independence from France » — ouvrage de référence (encyclopédie en ligne) | https://www.ebsco.com/research-starters/history/cambodia-gains-independence-france/ | citation (lien) | moyenne-haute |
| 2026-12-26 | Les Thaïs prennent Angkor en 1431 ; en 1863 le roi place le Cambodge sous protectorat français. (Seules ces deux dates sont retenues : la page date l'indépendance autrement que EBSCO et place Angkor au « VIe siècle ».) | Gale (via Encyclopedia.com) — « Cambodia », histoire — ouvrage de référence (encyclopédie en ligne) | https://www.encyclopedia.com/places/asia/cambodian-political-geography/cambodia | citation (lien) | moyenne |

**Non regroupés** (couleur propre) :
- Khmer Rouge — Kampuchéa démocratique (1976–1978) : régime d'exception que les sources lues ne traitent pas ; couleur propre.
- Funan — royaume antérieur à l'empire khmer dont la continuité avec celui-ci n'est pas établie par les sources lues ; couleur propre.
- Chenla — royaume antérieur à l'empire khmer dont la continuité avec celui-ci n'est pas établie par les sources lues ; couleur propre.
- Land Chenla — royaume antérieur à l'empire khmer dont la continuité avec celui-ci n'est pas établie par les sources lues ; couleur propre.
- Water Chenla — royaume antérieur à l'empire khmer dont la continuité avec celui-ci n'est pas établie par les sources lues ; couleur propre.

**Remarque** — Cliopatria superpose « Khmer Empire » (800–1867, qui inclut le royaume khmer d'après Angkor) et « Cambodia » (1700–1802) : les deux sont rangées dans la lignée khmère. « Kingdom of Cambodia » (depuis 1956) est le royaume indépendant après le protectorat français (1863–1953).

## thai — « Siam et Thaïlande »

**États regroupés (5)** — noms Cliopatria : Sukhothai Kingdom, Ayutthaya Kingdom, Thonburi Kingdom, Rattanakosin Kingdom, Kingdom of Thailand.

| Date | Ce que la source établit | Source | Lien précis | Licence / droits | Fiabilité |
|---|---|---|---|---|---|
| 2026-12-26 | Sukhothai 1238–1438 ; Ayutthaya 1351–1767, suivi du royaume de Thonburi 1767–1782 ; Ratchawong Chakkri fonde la dynastie Chakkri et le royaume de Rattanakosin, qui se poursuit aujourd'hui (aucune année de fondation donnée). | Indian Hills Community College — cours HIS 141 « History of Asia », support de l'unité 4 — universitaire (cours) | https://webcontent.indianhills.edu/_myhills/courses/HIS141/documents/lu04_handout_3.pdf | citation (lien) | moyenne |
| 2026-12-26 | Situe Sukhothai en 1238–1438 et Ayutthaya en 1351–1767 (tombé aux mains des Birmans) ; Taksin fonde ensuite le royaume de Thonburi (14 ans) ; en 1782 le général Chao Phraya Chakri devient Rama Ier et fonde la dynastie Chakri ; le glossaire date de 1939 le changement de nom du Siam. (Le corps du texte donne 1784 pour 1782 : on ne retient que 1782, confirmé par EBSCO.) | University of Washington — mémoire de master de T. Laucirica (2023), « The Emerald Buddha : Legend, Myth, and the Bedazzlement of History and Nation-Creation » — universitaire (mémoire de master) | https://digital.lib.washington.edu/server/api/core/bitstreams/57dc9f15-fc9d-4c0b-90cb-9f8a450a23ed/content | citation (lien) | moyenne-haute |
| 2026-12-26 | La dynastie actuelle date de 1782 (sans nommer les Chakri) ; le pays s'appelle Siam jusqu'en 1939 ; le royaume est unifié depuis le XIVe siècle ; le gouvernement moderne est lié au coup d'État militaire de 1932. | EBSCO Research Starters — « Thailand » — ouvrage de référence (encyclopédie en ligne) | https://www.ebsco.com/research-starters/geography-and-cartography/thailand/ | citation (lien) | moyenne-haute |
| 2026-12-26 | La dynastie Chakri, fondée en 1782 par le général Chakri (Rama Ier), règne depuis 1782 ; en 1932 le pays devient une monarchie constitutionnelle. (Taksin et Thonburi n'y sont pas mentionnés.) | EBSCO Research Starters — « Chakri Day (Thailand) » — ouvrage de référence (encyclopédie en ligne) | https://www.ebsco.com/research-starters/history/chakri-day-thailand/ | citation (lien) | moyenne-haute |

**Remarque** — Les entités de Cliopatria suivent les quatre périodes classiques : Sukhothai, Ayutthaya, Thonburi, Rattanakosin (jusqu'en 1931), puis « Kingdom of Thailand » (depuis 1932). Les sources lues donnent 1438 pour la fin de Sukhothai, Cliopatria prolonge l'entité jusqu'en 1458 : écart de données, non corrigé ici.

## birmanie — « Birmanie »

**États regroupés (6)** — noms Cliopatria : Pagan Kingdom, Ava Kingdom, First Toungoo Empire, Konbaung Dynasty, Burma, Union of Myanmar.

| Date | Ce que la source établit | Source | Lien précis | Licence / droits | Fiabilité |
|---|---|---|---|---|---|
| 2026-12-26 | Range Pagan, Ava, Toungoo et Konbaung comme les dynasties successives de la Birmanie (environ trois siècles et demi pour Pagan, un siècle et demi pour Ava, deux siècles pour Toungoo, un siècle et quart pour Konbaung) ; les rois de Toungoo font remonter leur généalogie aux rois de Pagan, de Pañya et d'Ava. La page ne nomme pas l'auteur. | University of Hawaii Press — « Pagan : The Origins of Modern Burma » (1985), chap. 9 « The Decline of Pagan » — presse universitaire | https://manifold.uhpress.hawaii.edu/read/pagan-the-origins-of-modern-burma/section/31224025-d468-461c-a87b-cc5579dd5241 | citation (lien) | moyenne-haute |
| 2026-12-26 | Frise de 1824 à 2021 : en 1885–1886 la Grande-Bretagne fait de la Birmanie une province de l'Inde britannique ; 1937 colonie de la Couronne ; 1948 indépendance ; 1962 coup d'État ; en 1989 le régime militaire rebaptise Burma en Myanmar. (Site qui n'est plus mis à jour.) | Michigan State University (International Business Center, globalEDGE) — « Burma : History » — universitaire (page hébergée par une université) | https://globaledge.msu.edu/countries/burma/history | citation (lien) | moyenne |
| 2026-12-26 | La Birmanie est une possession coloniale britannique jusqu'à l'indépendance en 1948 ; le roi birman est déposé en 1885 ; la dynastie Konbaung a pris le trône en 1752. | EBSCO Research Starters — « Anglo-Burmese Wars » — ouvrage de référence (encyclopédie en ligne) | https://www.ebsco.com/research-starters/military-history-and-science/anglo-burmese-wars/ | citation (lien) | moyenne-haute |
| 2026-12-26 | La conquête britannique va de 1824 à l'annexion totale proclamée le 1er janvier 1886 ; la Birmanie est une province de l'Inde britannique jusqu'en 1937, puis une colonie séparée ; indépendance en 1948 ; le 18 juin 1989 le régime de Saw Maung rebaptise le pays « Myanmar ». | Gale (via Encyclopedia.com) — « Myanmar », histoire — ouvrage de référence (encyclopédie en ligne) | https://www.encyclopedia.com/places/asia/myanmar-political-geography/myanmar | citation (lien) | moyenne |

**Non regroupés** (couleur propre) :
- Hanthawaddy Kingdom — royaume môn : lignée distincte des dynasties birmanes ; les sources lues n'en font pas partie de la suite Pagan–Ava–Toungoo–Konbaung ; couleur propre.

**Remarque** — « Burma » (1820–1989) garde dans Cliopatria la période coloniale britannique (annexion de 1885–1886, indépendance de 1948) : les entités sont suivies sans être corrigées. « Ava Kingdom » est rangé avec Pagan et Toungoo parce que la source universitaire la cite dans la suite des dynasties.

## delhi — « Sultanat de Delhi »

**États regroupés (5)** — noms Cliopatria : Mamluk Dynasty, Khalji Dynasty, Tughlaq Dynasty, Sayyid Dynasty, Lodi Dynasty.

| Date | Ce que la source établit | Source | Lien précis | Licence / droits | Fiabilité |
|---|---|---|---|---|---|
| 2026-12-26 | Présente le sultanat de Delhi comme cinq royaumes musulmans de courte durée régnant depuis Delhi de 1206 à 1526 : mamelouks (« esclaves »), Khilji, Tughlaq, Sayyid, puis Lodi afghans (1451–1526) ; les Moghols renversent le dernier. | Humanities LibreTexts (Boundless Art History) — § 22.4 « Sultanate of Delhi » — universitaire (cours) | https://human.libretexts.org/Bookshelves/Art/Art_History_(Boundless)/22:_South_and_Southeast_Asia_After_1200_CE/22.04:_Sultanate_of_Delhi | CC (LibreTexts/Lumen) | moyenne-haute |
| 2026-12-26 | Plan de cours daté « Delhi Sultanate 1206-1526 » qui range sous ce titre les dynasties Slave (mamelouks), Khalji, Tughlaq, Sayyid (interrègne vers 1400–1450) et Lodi (1451–1526), et s'arrête avec Babur à Panipat (1526). | Northern Arizona University — cours HIS 249 « Pre Modern India », plan n° 6 « Delhi Sultanate 1206-1526 » (page sans auteur nommé) — universitaire (page hébergée par une université) | https://jan.ucc.nau.edu/~sj6/premoindoutline06.htm | citation (lien) | moyenne |
| 2026-12-26 | Décrit le sultanat de Delhi comme un ensemble de dynasties musulmanes, fondé après la conquête de Muhammad de Ghor (1192) ; dynastie des Esclaves de Qutb ud-Din en 1206 ; dynastie Khalji de 1290 à 1320. La fin (1526) n'apparaît que dans la fourchette « 1210–1526 ». | Columbia Encyclopedia, 6e éd. (via Encyclopedia.com) — « Delhi Sultanate » — ouvrage de référence (encyclopédie en ligne) | https://www.encyclopedia.com/reference/encyclopedias-almanacs-transcripts-and-maps/delhi-sultanate | citation (lien) | moyenne-haute |
| 2026-12-26 | Les Lodi sont les derniers des sultans de Delhi ; la page donne les dynasties précédentes (Esclaves jusqu'en 1290, Khaljis 1290–1320, Tughluqs 1320–1413, Sayyids 1414–1451) et la défaite d'Ibrahim Lodi devant Babur à Panipat le 21 avril 1526. | EBSCO Research Starters — « Lodi Dynasty » — ouvrage de référence (encyclopédie en ligne) | https://www.ebsco.com/research-starters/history/lodi-dynasty/ | citation (lien) | moyenne-haute |

**Remarque** — Une seule couleur de base pour le sultanat, une nuance par dynastie. Les dates de Cliopatria (mamelouks 1206–1289, Khalji 1290–1319, Tughlaq 1320–1412, Sayyid 1413–1450, Lodi 1451–1525) diffèrent d'un an ou deux de celles des sources (1206–1526 pour l'ensemble) : écart de données, non corrigé ici.

## magadha — « Dynasties du Magadha »

**États regroupés (5)** — noms Cliopatria : Magadha - Haryanka dynasty, Magadha - Shaishunaga dynasty, Nanda Empire, Maurya Empire, Shunga Empire.

| Date | Ce que la source établit | Source | Lien précis | Licence / droits | Fiabilité |
|---|---|---|---|---|---|
| 2026-12-26 | Le Magadha est l'État le plus puissant de l'Inde quand la dynastie Nanda prend le pouvoir en 364 av. J.-C. ; les Nanda sont renversés par Chandragupta Maurya (321 av. J.-C.), qui ouvre l'empire maurya (321–184). La page ne parle ni des Shunga ni des Haryanka / Shishunaga. | Humanities LibreTexts — Berger et al., « World History : Cultures, States, and Societies to 1500 », chap. 3 « Ancient and Medieval India » (G. Israel, Middle Georgia State University) — universitaire (cours) | https://human.libretexts.org/Bookshelves/History/World_History/Book%3A_World_History_-_Cultures_States_and_Societies_to_1500_(Berger_et_al.)/03%3A_Ancient_and_Medieval_India | CC (LibreTexts/Lumen) | moyenne-haute |
| 2026-12-26 | L'empire maurya naît dans le Magadha (capitale Pataliputra, aujourd'hui Patna) et dure de 322 à 185 av. J.-C. ; Chandragupta conquiert vers 321 l'empire Nanda de Dhana Nanda ; l'empire se dissout en 185 av. J.-C. avec la fondation de la dynastie Shunga dans le Magadha. | Lumen Learning (Boundless World History) — « The Maurya Empire » — universitaire (cours) | https://courses.lumenlearning.com/boundless-worldhistory/chapter/the-maurya-empire/ | CC (LibreTexts/Lumen) | moyenne |
| 2026-12-26 | Le Magadha « devient le centre d'une succession de royaumes puissants » vers le VIe siècle av. J.-C. ; la page donne les règnes de Bimbisara (544–493 av. J.-C.), d'Ajatasatru (493–462) et de Chandragupta Maurya (vers 321–298), puis cite les Gupta. Elle ne nomme ni Haryanka, ni Shishunaga, ni Nanda, ni Shunga. | UCLA (projet MANAS) — « Bihar » — universitaire (page hébergée par une université) | https://southasia.ucla.edu/landscapes/indian-states/bihar/ | citation (lien) | moyenne |
| 2026-12-26 | Bimbisara règne vers 543–491 av. J.-C. (vers 555–493 selon l'autre notice) puis son fils Ajatasatru ; Sisunaga fonde une dynastie que les Nanda évincent ensuite ; la dynastie maurya date de vers 321 à vers 185 av. J.-C. ; la capitale est Pataliputra ; les fondateurs des dynasties Maurya et Gupta, rois du Magadha, bâtissent des empires. Les Shunga et Kanva n'y figurent pas. | Gale, Encyclopedia of India et Concise Oxford Dictionary of World Religions (via Encyclopedia.com) — « Magadha » — ouvrage de référence (encyclopédie en ligne) | https://www.encyclopedia.com/history/asia-and-africa/south-asian-history/magadha | citation (lien) | moyenne-haute |
| 2026-12-26 | Le Magadha, basé à Pataliputra, est le plus puissant des royaumes ; en 321 av. J.-C. Chandragupta prend Pataliputra, Dhanananda est tué, la dynastie Nanda prend fin et il fonde la dynastie maurya. | EBSCO Research Starters — « Chandragupta Maurya » — ouvrage de référence (encyclopédie en ligne) | https://www.ebsco.com/research-starters/history/chandragupta-maurya/ | citation (lien) | moyenne-haute |

**Non regroupés** (couleur propre) :
- Kanva Dynasty — aucune source lue ne mentionne la dynastie Kanva ; couleur propre (dans le doute, on n'écrit pas).

**Remarque** — Seul le fil dynastique du Magadha est regroupé : le royaume, puis l'empire maurya qui en sort et la dynastie Shunga fondée dans le Magadha. L'empire maurya est bien plus vaste que le royaume : la couleur de base signale la filiation, pas l'étendue.

## egypte — « Égypte moderne »

**États regroupés (6)** — noms Cliopatria : Muhammad Ali dynasty, Khedivate of Egypt, Kingdom of Egypt, Republic of Egypt, United Arab Republic, Arab Republic of Egypt.

| Date | Ce que la source établit | Source | Lien précis | Licence / droits | Fiabilité |
|---|---|---|---|---|---|
| 2026-12-26 | Période dite khédiviale à partir de 1805 (Mehmed Ali), puis Royaume d'Égypte ; révolution de 1952 ; république indépendante depuis 1953. | University College London — Digital Egypt, « Chronology of Islamic Egypt » — universitaire | https://www.ucl.ac.uk/museums-static/digitalegypt/chronology/islamic.html | citation (lien) | haute |
| 2026-12-26 | Mehmed Ali prend le pouvoir en 1805 ; union avec la Syrie en 1958 (République arabe unie) ; l'Égypte porte officiellement le nom de RAU jusqu'en 1971. | Lumen (TC3) — Boundless World History, « Egypt » — universitaire (cours) | https://courses.lumenlearning.com/tc3-boundless-worldhistory/chapter/egypt/ | CC (LibreTexts/Lumen) | moyenne-haute |
| 2026-12-26 | Le Royaume d'Égypte est établi en 1922 après la déclaration unilatérale d'indépendance. | Lumen (SUNY) — World History, « British Involvement in Egypt Post-Independence » — universitaire (cours) | https://courses.lumenlearning.com/suny-worldhistory/chapter/33-5-2-british-involvement-in-egypt-post-independence/ | CC (LibreTexts/Lumen) | moyenne-haute |
| 2026-12-26 | Mehmed Ali est nommé gouverneur en 1805 ; Ismaïl premier khédive ; Husayn Kamil sultan ; Fouad et Farouk rois ; Farouk quitte l'Égypte en juillet 1952 ; monarchie abolie et république proclamée en juin 1953. | Encyclopedia.com — Muhammad 'Ali, Dynasty of (Encyclopedia of Islam and the Muslim World) — ouvrage de référence (encyclopédie en ligne) | https://www.encyclopedia.com/religion/encyclopedias-almanacs-transcripts-and-maps/muhammad-ali-dynasty | citation (lien) | moyenne-haute |
| 2026-12-26 | République proclamée le 18 juin 1953 (Naguib, premier président) ; union avec la Syrie (RAU) le 1er février 1958. | Encyclopedia.com — Egypt (histoire) — ouvrage de référence (encyclopédie en ligne) | https://www.encyclopedia.com/places/africa/egyptian-political-geography/egypt | citation (lien) | moyenne-haute |
| 2026-12-26 | L'Égypte a gardé le nom de République arabe unie jusqu'en 1971, quand elle est devenue la République arabe d'Égypte. | Encyclopedia.com — United Arab Republic (entrée de l'Encyclopedia of the Modern Middle East and North Africa) — ouvrage de référence (encyclopédie en ligne) | https://www.encyclopedia.com/history/asia-and-africa/egyptian-history/united-arab-republic | citation (lien) | moyenne-haute |
| 2026-12-26 | Sadate propose en 1971 de changer le nom du pays : de « République arabe unie » à « République arabe d'Égypte ». | American University in Cairo — A. E. Hillal Dessouki, « Shifting Tides: Egypt's Unexpected Path After the 1973 War », The Cairo Review of Global Affairs (2023) — universitaire (revue) | https://fount.aucegypt.edu/cgi/viewcontent.cgi?article=6143&context=faculty_journal_articles | citation (lien) | moyenne-haute |

**Remarque** — Les sources ne s'accordent pas sur le point de départ du mot « khédivat » (1805 pour UCL ; premier khédive = Ismaïl pour Encyclopedia.com) : sans effet sur la couleur, qui ne dépend pas des dates.

## califats — « Califats »

**États regroupés (3)** — noms Cliopatria : Rashidun Caliphate, Umayyad Caliphate, Abbasid Caliphate.

| Date | Ce que la source établit | Source | Lien précis | Licence / droits | Fiabilité |
|---|---|---|---|---|---|
| 2026-12-26 | Quatre califes « bien guidés » (Abu Bakr 632–634, Umar 634–644, Uthman 644–656, Ali 656–661) ; Mu'awiya installe le pouvoir à Damas en 661 et la dynastie dure près d'un siècle, jusqu'en 750 ; les Abbassides prennent le pouvoir en 750 et bâtissent Bagdad, déclinent après 945 et sont submergés par les Mongols en 1258. | University of California Press — M. Kamrava, « The Modern Middle East : A Political History since the First World War » (2005), chap. 1 « From Islam to the Great War » — presse universitaire | https://content.ucpress.edu/pages/10207/10207.ch01.pdf | citation (lien) | haute |
| 2026-12-26 | Chronologie : 632–661 Rashidun, 661–750 Omeyyades, 750–1258 Abbassides ; en 750 les Abbassides battent Marwan II à la bataille du Zab et Damas tombe peu après ; le texte dit aussi que l'autorité abbasside prend fin en 945 sous les Bouyides (page tronquée à la lecture). | Lumen Learning (World History to 1700), chap. 8 « Islam to the Mamluks » (LibreTexts) — universitaire (cours) | https://socialsci.libretexts.org/Courses/Lumen_Learning/Book:_World_History_to_1700_(Lumen)/05:_Middle_Ages/05.1:_Chapter_8:_Islam_to_the_Mamluks | CC (LibreTexts/Lumen) | moyenne |
| 2026-12-26 | Abu Bakr est nommé calife en 632, suivi d'Umar, d'Uthman et d'Ali ; le califat omeyyade dure de 661 à 750 et est renversé par les Abbassides ; de 1258 à 1261 le califat est en désordre, puis les sultans ottomans en revendiquent la succession. Les Mongols n'y sont pas cités. | EBSCO Research Starters — « Caliphate » — ouvrage de référence (encyclopédie en ligne) | https://www.ebsco.com/research-starters/ethnic-and-cultural-studies/caliphate/ | citation (lien) | moyenne-haute |
| 2026-12-26 | En 750 les Abbassides saisissent la charge de calife détenue auparavant par les Omeyyades et règnent à Bagdad jusqu'en 1258. | New Catholic Encyclopedia (via Encyclopedia.com) — « 'Abbāsids » — ouvrage de référence (encyclopédie en ligne) | https://www.encyclopedia.com/religion/encyclopedias-almanacs-transcripts-and-maps/abbasids-0 | citation (lien) | moyenne-haute |
| 2026-12-26 | Dynastie de califes abbassides (750–1258) arrivée au pouvoir en battant les Omeyyades ; après la chute de Bagdad devant les Mongols, un membre de la famille est invité au Caire par le sultan mamelouk et la dynastie y est reconnue jusqu'au XVIe siècle. (La description de la page donne 749.) | Oxford, World Encyclopedia (via Encyclopedia.com) — « Abbasid » — ouvrage de référence (encyclopédie en ligne) | https://www.encyclopedia.com/people/history/middle-eastern-history-biographies/abbasid | citation (lien) | moyenne |

**Non regroupés** (couleur propre) :
- Abbasid Caliphate/Buyid Dynasty — entité mixte Abbassides / Bouyides (947–969) : les sources lues disent le pouvoir abbasside réduit dès 945 sous les Bouyides ; statut non tranché, couleur propre.

**Remarque** — Rashidun (632–665), Omeyyades (656–755) et Abbassides (750–1259) se chevauchent de quelques années dans Cliopatria : écart de données, non corrigé ici. Les autres califats (Fatimides, Cordoue, Almohades) sont d'autres lignées.

## seldjoukides — « Seldjoukides »

**États regroupés (3)** — noms Cliopatria : Seljuk Dynasty, Great Seljuk Empire, Sultanate of Rum.

| Date | Ce que la source établit | Source | Lien précis | Licence / droits | Fiabilité |
|---|---|---|---|---|---|
| 2026-12-26 | Le sultanat d'Anatolie a émergé « à la suite de la victoire des Grands Seldjoukides à Manzikert contre les Byzantins en 1071 », a été fortement affaibli à Köse Dağ en 1243 face aux Mongols et a duré jusqu'à la fin du XIIIe siècle. | American University in Cairo — mémoire de master de Salma Moustafa Azzam (M.A. in Arabic Studies, 2017), résumé en ligne — universitaire (mémoire de master) | https://fount.aucegypt.edu/etds/656/ | citation (lien) | moyenne-haute |
| 2026-12-26 | Toghrïl prend Bagdad en 1055 ; Alp Arslan bat les Byzantins à Manzikert en 1071 ; Süleyman, général de Malik Shāh (qui règne sur le royaume des Grands Seldjoukides en Asie centrale), déclare le sultanat de Rum à Konya (daté de 1077) ; ce sultanat dure environ 150 ans avant que les Mongols ne le morcellent. | EBSCO Research Starters — « Seljuk Dynasty » — ouvrage de référence (encyclopédie en ligne) | https://www.ebsco.com/research-starters/history/seljuk-dynasty/ | citation (lien) | moyenne-haute |
| 2026-12-26 | En 1055 les Seldjoukides prennent le contrôle de Bagdad aux Bouyides ; Toghril Beg se déclare sultan en 1060 ; Alp Arslan bat les Byzantins à Manzikert en 1071, d'où le « sultanat de Rum » seldjoukide en Asie Mineure ; les Mongols battent les Seldjoukides en 1243. | Middle Ages Reference Library (via Encyclopedia.com) — « The Turks » — ouvrage de référence (encyclopédie en ligne) | https://www.encyclopedia.com/history/encyclopedias-almanacs-transcripts-and-maps/turks | citation (lien) | moyenne |
| 2026-12-26 | Les Oghuz fondent l'empire turc seldjoukide en 1037 et prennent Bagdad aux Bouyides en 1055 ; après Manzikert (1071), des Turkmènes migrent en Anatolie, dont le plateau est, au début du XIIe siècle, en grande partie une principauté seldjoukide appelée Rum (capitale Konya) ; l'invasion mongole du XIIIe siècle met fin à la domination seldjoukide en Anatolie. | Encyclopedia of World Cultures, notice « Turks » d'A. Bartholomew (via Encyclopedia.com) — ouvrage de référence (encyclopédie en ligne) | https://www.encyclopedia.com/places/asia/turkey-political-geography/turks | citation (lien) | moyenne |

**Remarque** — « Seljuk Dynasty » (990–1036) est la phase d'avant l'empire (les sources placent la fondation de l'empire en 1037). « Sultanate of Rum » (1077–1306) est la branche d'Anatolie, rattachée aux Grands Seldjoukides par les sources lues : une couleur de base, une nuance par entité.

## suede — « Suède »

**États regroupés (2)** — noms Cliopatria : Kingdom of Sweden, Swedish Empire.

| Date | Ce que la source établit | Source | Lien précis | Licence / droits | Fiabilité |
|---|---|---|---|---|---|
| 2026-12-26 | Gustave II Adolphe, roi de Suède de 1611 à 1632, est présenté comme le fondateur de l'Empire suédois, qui « prend fin en 1721 ». | Lumen (SUNY) — World History, § 20.2.4 « Swedish Intervention » — universitaire (cours) | https://courses.lumenlearning.com/suny-worldhistory/chapter/20-2-4-swedish-intervention/ | CC (LibreTexts/Lumen) | moyenne-haute |
| 2026-12-26 | Charles XII est roi de Suède de 1697 à sa mort en 1718 ; le traité de Nystad (1721) fait perdre à la Suède des territoires (dont l'Ingrie) et marque le déclin de son statut de grande puissance. | EBSCO Research Starters — « Charles XII » — ouvrage de référence (encyclopédie en ligne) | https://www.ebsco.com/research-starters/history/charles-xii/ | citation (lien) | moyenne-haute |
| 2026-12-26 | Les Vasa règnent sur la Suède de 1523 à 1654 ; sous leur règne la Suède quitte l'Union de Kalmar, devient un État indépendant et bâtit un empire baltique. | Europe, 1450 to 1789 : Encyclopedia of the Early Modern World (via Encyclopedia.com) — « Vasa Dynasty (Sweden) » — ouvrage de référence (encyclopédie en ligne) | https://www.encyclopedia.com/history/encyclopedias-almanacs-transcripts-and-maps/vasa-dynasty-sweden | citation (lien) | moyenne-haute |
| 2026-12-26 | La Suède est une grande puissance européenne au XVIIe siècle (territoires : Finlande, parties de l'Allemagne, pays baltes) ; l'expansion des XVIe–XVIIe siècles s'achève par la défaite face à la Russie en 1709 ; la Norvège est unie à la Suède de 1814 à 1905. | Worldmark Encyclopedia of Cultures and Daily Life (via Encyclopedia.com) — « Swedes » — ouvrage de référence (encyclopédie en ligne) | https://www.encyclopedia.com/humanities/encyclopedias-almanacs-transcripts-and-maps/swedes-0 | citation (lien) | moyenne-haute |
| 2026-12-26 | Gustave Vasa est élu roi en 1523 ; ses successeurs incorporent l'Estonie et d'autres régions d'Europe orientale (sans date) ; la Finlande est perdue lors du conflit russo-suédois de 1808–1809 ; Bernadotte est invité à devenir héritier du trône en 1810. | Gale (via Encyclopedia.com) — « Sweden », histoire — ouvrage de référence (encyclopédie en ligne) | https://www.encyclopedia.com/places/germany-scandinavia-and-central-europe/scandinavian-political-geography/sweden | citation (lien) | moyenne |
| 2026-12-26 | Union de 1397 sous Marguerite Ire de Danemark ; Gustave Vasa devient roi de Suède en 1523, ce qui met fin à l'union ; au traité de Kiel (janvier 1814) le roi du Danemark cède la Norvège au roi de Suède ; un référendum de 1905 soutient la dissolution de l'union et la Suède l'accepte. | EBSCO Research Starters — « Scandinavia (region) » — ouvrage de référence (encyclopédie en ligne) | https://www.ebsco.com/research-starters/social-sciences-and-humanities/scandinavia-region/ | citation (lien) | moyenne-haute |

**Remarque** — « Swedish Empire » (1611–1813 dans Cliopatria) est rangé avec « Kingdom of Sweden » : les sources lues décrivent l'empire comme la Suède elle-même à son apogée de grande puissance. L'Union de Kalmar reste à part (voir la famille danemark).

## danemark — « Danemark »

**États regroupés (3)** — noms Cliopatria : Kingdom of Denmark, Denmark-Norway, Denmark.

| Date | Ce que la source établit | Source | Lien précis | Licence / droits | Fiabilité |
|---|---|---|---|---|---|
| 2026-12-26 | Le royaume du Danemark est présenté comme « la plus ancienne monarchie d'Europe » (Gorm l'Ancien unit les clans du Jutland au début du Xe siècle) ; Marguerite unit Danemark, Norvège et Suède dans l'Union de Kalmar en 1397 ; la monarchie devient constitutionnelle en 1849 (révision en 1953, accession de Marguerite II en 1972). | EBSCO Research Starters — « Denmark » — ouvrage de référence (encyclopédie en ligne) | https://www.ebsco.com/research-starters/geography-and-cartography/denmark/ | citation (lien) | moyenne-haute |
| 2026-12-26 | Union de 1397 sous Marguerite Ire de Danemark ; après la fin de l'union avec la Suède (1523), la Norvège passe sous la domination du Danemark (la page ne donne pas d'année) ; au traité de Kiel (janvier 1814) le roi du Danemark cède la Norvège au roi de Suède. | EBSCO Research Starters — « Scandinavia (region) » — ouvrage de référence (encyclopédie en ligne) | https://www.ebsco.com/research-starters/social-sciences-and-humanities/scandinavia-region/ | citation (lien) | moyenne-haute |
| 2026-12-26 | La Norvège, royaume indépendant au Moyen Âge, entre en 1397 dans une union avec le Danemark qui dure jusqu'en 1814 ; le traité de Kiel (1814) la transfère du Danemark à la Suède. | NTNU — LearnNoW, « Norwegian » (histoire de la langue) — universitaire (page hébergée par une université) | https://www.ntnu.edu/learnnow/info/norwegian | citation (lien) | moyenne-haute |
| 2026-12-26 | Le Danemark est une monarchie absolue à partir de 1660 ; après les troubles de 1848, le roi accepte des changements constitutionnels qui donnent la démocratie parlementaire à partir de 1849. | UCL Constitution Unit — « The British Monarchy : FAQs » — universitaire (page hébergée par une université) | https://www.ucl.ac.uk/social-historical-sciences/constitution-unit/constitution-unit-research-areas/monarchy-church-and-state/british-monarchy-faqs | citation (lien) | moyenne-haute |
| 2026-12-26 | L'union dynastique de la Norvège avec le Danemark commence en 1380 (selon cette page) et dure jusqu'en 1814. | EBSCO Research Starters — « Norway Becomes Independent » — ouvrage de référence (encyclopédie en ligne) | https://www.ebsco.com/research-starters/diplomacy-and-international-relations/norway-becomes-independent/ | citation (lien) | moyenne-haute |
| 2026-12-26 | Union de Kalmar (1397–1523) entre Danemark, Norvège et Suède en union personnelle ; après la sécession de la Suède (Gustave Vasa), la Norvège reste en union personnelle avec le Danemark jusqu'aux guerres napoléoniennes. | Harvard Business School — S. A. Reinert, « Northern Lights : Even Hammer and the Norwegian Enlightenment » (document de travail 17-054, 2016) — universitaire (document de travail) | https://www.hbs.edu/ris/Publication%20Files/17-054_f5f905fb-1ab6-4c73-a7fe-457b760ff364.pdf | citation (lien) | moyenne-haute |

**Non regroupés** (couleur propre) :
- Kalmar Union — union de trois royaumes (Danemark, Norvège, Suède) sous une même couronne, 1397–1523 : aucune source lue ne la range dans la lignée d'un seul des trois ; couleur propre (même choix pour les familles suede et norvege).

**Remarque** — « Denmark-Norway » (1526–1940 dans Cliopatria) est le nom que Cliopatria donne à l'État danois pendant l'union avec la Norvège et après son départ (1814) ; il est rangé avec « Kingdom of Denmark » (936–1406) et « Denmark » (depuis 1945). L'ensemble « (Kingdom of Denmark) » (avec « Danish Magnates », 1333–1351) prend la nuance de la lignée.

## norvege — « Norvège »

**États regroupés (2)** — noms Cliopatria : Old Kingdom of Norway, Kingdom of Norway.

| Date | Ce que la source établit | Source | Lien précis | Licence / droits | Fiabilité |
|---|---|---|---|---|---|
| 2026-12-26 | La Norvège était un royaume indépendant au Moyen Âge ; elle entre en 1397 dans une union avec le Danemark qui dure jusqu'en 1814 ; le traité de Kiel (1814) la transfère à la Suède ; elle proclame son indépendance le 17 mai 1814 puis entre dans une union personnelle avec le roi de Suède. | NTNU — LearnNoW, « Norwegian » (histoire de la langue) — universitaire (page hébergée par une université) | https://www.ntnu.edu/learnnow/info/norwegian | citation (lien) | moyenne-haute |
| 2026-12-26 | Les petits royaumes de Norvège sont unifiés après la bataille de Hafrsfjord (872), selon Snorri Sturluson ; Union de Kalmar 1397–1523 ; la Norvège reste ensuite en union personnelle avec le Danemark ; elle adopte sa propre constitution le 17 mai 1814, mais une invasion suédoise la même année ouvre une union avec la Suède qui prend fin en 1905. | Harvard Business School — S. A. Reinert, « Northern Lights : Even Hammer and the Norwegian Enlightenment » (document de travail 17-054, 2016) — universitaire (document de travail) | https://www.hbs.edu/ris/Publication%20Files/17-054_f5f905fb-1ab6-4c73-a7fe-457b760ff364.pdf | citation (lien) | moyenne-haute |
| 2026-12-26 | L'union avec la Suède commence en 1814 et prend fin en 1905 (plébiscite du 13 août, traité signé le 26 octobre 1905) ; l'union précédente avec le Danemark a duré de 1380 à 1814. | EBSCO Research Starters — « Norway Becomes Independent » — ouvrage de référence (encyclopédie en ligne) | https://www.ebsco.com/research-starters/diplomacy-and-international-relations/norway-becomes-independent/ | citation (lien) | moyenne-haute |
| 2026-12-26 | La Norvège passe sous la domination du Danemark ; au traité de Kiel (janvier 1814) le roi du Danemark cède la Norvège au roi de Suède ; la Norvège résiste et écrit sa propre constitution ; un référendum de 1905 soutient la dissolution de l'union et la Suède l'accepte. | EBSCO Research Starters — « Scandinavia (region) » — ouvrage de référence (encyclopédie en ligne) | https://www.ebsco.com/research-starters/social-sciences-and-humanities/scandinavia-region/ | citation (lien) | moyenne-haute |
| 2026-12-26 | L'union de la Suède et de la Norvège, formée en 1814, prend fin le 7 juin 1905 ; la Suède avait acquis la Norvège du Danemark ; après 1905 les deux États sont des monarchies constitutionnelles séparées, Håkon VII (r. 1905–1957) régnant sur la Norvège. | Encyclopedia of Modern Europe (Europe 1789-1914), J. Åhr (via Encyclopedia.com) — « Sweden and Norway » — ouvrage de référence (encyclopédie en ligne) | https://www.encyclopedia.com/history/encyclopedias-almanacs-transcripts-and-maps/sweden-and-norway | citation (lien) | moyenne-haute |

**Remarque** — « Old Kingdom of Norway » (866–1396 dans Cliopatria) et « Kingdom of Norway » (depuis 1814) sont rangés ensemble : les sources lues décrivent un royaume indépendant au Moyen Âge, puis les unions avec le Danemark et la Suède, puis l'indépendance de 1905 comme celle du même royaume. L'Union de Kalmar reste à part (voir la famille danemark).

## pologne — « Pologne »

**États regroupés (6)** — noms Cliopatria : Kingdom of Poland, House of Jagiellon, Polish-Lithuanian Commonwealth, Duchy of Warsaw, Second Polish Republic, Republic of Poland.

| Date | Ce que la source établit | Source | Lien précis | Licence / droits | Fiabilité |
|---|---|---|---|---|---|
| 2026-12-26 | Origines au Xe siècle : un État unifié sous la dynastie des Piast et la christianisation de 966 ; la République des Deux Nations (Pologne-Lituanie) se forme au XVIe siècle ; les partages de la fin du XVIIIe siècle effacent la Pologne de la carte jusqu'en 1918. | Ohio State University — « Exploring Poland », page « History » — universitaire (page hébergée par une université) | https://u.osu.edu/poland/history/ | citation (lien) | moyenne-haute |
| 2026-12-26 | La Deuxième République polonaise (Druga Rzeczpospolita) est officiellement créée en novembre 1918 ; après 1945 la Pologne devient un État satellite soviétique, la République populaire (PRL) étant formée en 1952 avec une nouvelle constitution ; après la table ronde de 1989 et des élections partiellement libres, l'État est rebaptisé Troisième République à la fin de 1989. | Ohio State University — « Exploring Poland », page « Independent Poland : 20th Century and Beyond » — universitaire (page hébergée par une université) | https://u.osu.edu/poland/history/independent-poland-20th-century-and-beyond/ | citation (lien) | moyenne-haute |
| 2026-12-26 | Un État sous la domination héréditaire de la dynastie des Piast est fondé au Xe siècle (Mieszko Ier est le premier Piast attesté) ; « Bolesław fut couronné roi en 1025 ». | Europe, 1450 to 1789 : Encyclopedia of the Early Modern World (via Encyclopedia.com) — « Poland to 1569 » — ouvrage de référence (encyclopédie en ligne) | https://www.encyclopedia.com/history/encyclopedias-almanacs-transcripts-and-maps/poland-1569 | citation (lien) | moyenne-haute |
| 2026-12-26 | L'État nommé officiellement « République du Royaume de Pologne et du Grand-Duché de Lituanie » (parfois « Polish-Lithuanian Commonwealth » en anglais) est partagé en 1772, 1793 et 1795, après quoi il n'y a plus d'État polonais ; Napoléon crée en 1807 le duché de Varsovie, petit État dépendant qui ne couvre qu'une fraction du territoire de l'ancienne république. | Encyclopedia of Modern Europe (Europe 1789-1914), B. Porter (via Encyclopedia.com) — « Polish National Movement » — ouvrage de référence (encyclopédie en ligne) | https://www.encyclopedia.com/history/encyclopedias-almanacs-transcripts-and-maps/polish-national-movement | citation (lien) | moyenne-haute |
| 2026-12-26 | L'Union de Lublin (1569) formalise l'unité de la Pologne-Lituanie (la couronne et le grand-duché gardent des lois distinctes) ; les partages commencent en 1772 ; le duché de Varsovie est créé en 1807 ; la Pologne est reconstituée comme État souverain après la Première Guerre mondiale (frontières définitives fixées en 1921). | Gale (via Encyclopedia.com) — « Poland » (notice signée H. H. Ben-Sasson) — ouvrage de référence (encyclopédie en ligne) | https://www.encyclopedia.com/places/germany-scandinavia-and-central-europe/polish-political-geography/poland | citation (lien) | moyenne |
| 2026-12-26 | Les trois partages (1772, 1793, 1795) entraînent la désintégration de la République des Deux Nations ; le troisième partage « efface la Pologne de la carte de l'Europe jusqu'en 1918 ». | EBSCO Research Starters — « Partitioning of Poland » — ouvrage de référence (encyclopédie en ligne) | https://www.ebsco.com/research-starters/history/partitioning-poland/ | citation (lien) | moyenne-haute |
| 2026-12-26 | Le mariage de Jadwiga et de Władysław Jagiełło (1386) ouvre la dynastie des Jagellons et une union polono-lituanienne ; l'union est « formalisée légalement comme République des Deux Nations en 1569 » (la page ne donne ni la date de fin de la dynastie ni l'Union de Lublin). | Ohio State University — « Exploring Poland », page « Polish-Lithuanian Commonwealth » — universitaire (page hébergée par une université) | https://u.osu.edu/poland/history/polish-lithuanian-commonwealth/ | citation (lien) | moyenne-haute |
| 2026-12-26 | La dynastie des Jagellons règne sur la Pologne de 1386 à 1572 et sur le grand-duché de Lituanie (1377–1401, 1440–1572) ; l'accord de Krewo (14 août 1385) prévoit la christianisation de la Lituanie et son union avec la Pologne ; la diète de Lublin entérine l'union de 1569 ; la dynastie s'éteint avec la mort de Sigismond II Auguste en 1572. | Europe, 1450 to 1789 : Encyclopedia of the Early Modern World, M. Kamler (via Encyclopedia.com) — « Jagiellon Dynasty (Poland-Lithuania) » — ouvrage de référence (encyclopédie en ligne) | https://www.encyclopedia.com/history/encyclopedias-almanacs-transcripts-and-maps/jagiellon-dynasty-poland-lithuania | citation (lien) | moyenne-haute |
| 2026-12-26 | L'acte d'union de Krėva (Krewo, 1385) marque le début d'une fédération entre le grand-duché et la couronne polonaise qui dure jusqu'au troisième partage de la Pologne-Lituanie en 1795 ; l'Union de Lublin (1er juillet 1569) inscrit dans la loi une République des Deux Nations avec un souverain, un parlement et une politique étrangère uniques. | Europe, 1450 to 1789 : Encyclopedia of the Early Modern World, D. Frick (via Encyclopedia.com) — « Lithuania, Grand Duchy of, to 1569 » — ouvrage de référence (encyclopédie en ligne) | https://www.encyclopedia.com/history/encyclopedias-almanacs-transcripts-and-maps/lithuania-grand-duchy-1569 | citation (lien) | moyenne-haute |

**Non regroupés** (couleur propre) :
- Grand Duchy of Lithuania — État distinct, uni à la couronne de Pologne (Union de Lublin, 1569) tout en gardant ses propres lois : couleur propre.
- Duchies of Poland — duchés piasts de la période de morcellement : aucune source lue ne les range dans la lignée ; couleur propre.
- Duchy of Greater Poland — duché piast de la période de morcellement (1138–1304 dans Cliopatria) : aucune source lue ne le range dans la lignée ; couleur propre.

**Remarque** — « Republic of Poland » (depuis 1953 dans Cliopatria) couvre la République populaire (formée en 1952) et la Troisième République (fin 1989) d'après les sources lues. « House of Jagiellon » (1450–1568 dans Cliopatria) est l'union de la couronne polonaise et de la Lituanie sous la dynastie (union de Krewo 1385–1386, fédération jusqu'en 1795 selon les sources lues) : elle comble l'intervalle entre le royaume (jusqu'en 1449) et la République des Deux Nations (1569), sous la couleur de la lignée polonaise. « Duchy of Warsaw » : État dépendant créé par Napoléon en 1807 sur une partie du territoire polonais, rangé comme État polonais d'après les notices lues. L'ensemble « (Kingdom of Poland) » prend la nuance de la lignée ; celui de « Polish-Lithuania Kingdom » (union Pologne-Lituanie, 1395–1449) reste à part.

## pays-bas — « Pays-Bas »

**États regroupés (4)** — noms Cliopatria : Dutch Republic, Batavian Republic, Napoleonic Batavia Republic, Netherlands.

| Date | Ce que la source établit | Source | Lien précis | Licence / droits | Fiabilité |
|---|---|---|---|---|---|
| 2026-12-26 | Le cours traite la République néerlandaise sur 1581–1806 ; en 1795 le pays est rebaptisé République batave ; il est annexé à la France en 1810 ; « le 16 mars 1815, le Royaume-Uni des Pays-Bas est établi ». | UC San Diego — B. L. Slantchev, « War and Society : The Dutch Republic, 1581–1806 » (cours de science politique) — universitaire (cours) | https://slantchev.ucsd.edu/courses/ps143a/09%20The%20Dutch%20Republic.pdf | citation (lien) | moyenne-haute |
| 2026-12-26 | République batave : nom des Pays-Bas en 1795–1806 après la conquête française ; les Provinces-Unies sont « reconstituées » en République batave en 1795, sous occupation et tutelle françaises ; en 1801 Napoléon impose une nouvelle constitution ; en 1806 il la transforme en royaume de Hollande sous son frère Louis Bonaparte. | The Columbia Encyclopedia, 6e éd. (via Encyclopedia.com) — « Batavian Republic » — ouvrage de référence (encyclopédie en ligne) | https://www.encyclopedia.com/reference/encyclopedias-almanacs-transcripts-and-maps/batavian-republic | citation (lien) | moyenne-haute |
| 2026-12-26 | Les sept provinces du Nord forment l'Union d'Utrecht en 1579 ; l'Union (aussi appelée Provinces-Unies ou République néerlandaise) déclare son indépendance en 1581. | EBSCO Research Starters — « Dutch Wars of Independence » — ouvrage de référence (encyclopédie en ligne) | https://www.ebsco.com/research-starters/history/dutch-wars-independence/ | citation (lien) | moyenne-haute |
| 2026-12-26 | La révolution batave de 1795 met fin à la République néerlandaise ; le royaume de Hollande remplace la République batave en 1806 ; il est annexé à l'Empire napoléonien en 1810 ; les Français partent en 1813 et Guillaume d'Orange devient, après le congrès de Vienne (1815), le premier roi des Pays-Bas unis. | Encyclopaedia Judaica (via Encyclopedia.com) — « Netherlands, The (Holland) », période 1795–1815 — ouvrage de référence (encyclopédie en ligne) | https://www.encyclopedia.com/religion/encyclopedias-almanacs-transcripts-and-maps/netherlands-holland | citation (lien) | moyenne-haute |
| 2026-12-26 | La République batave est « l'ancienne République néerlandaise / Provinces-Unies », créée en 1795 ; elle devient en 1806 le royaume de Hollande sous Louis, frère cadet de Napoléon ; en 1810 elle est transformée en départements français. | Encyclopedia of Modern Europe (Europe 1789-1914), M. Broers (via Encyclopedia.com) — « Sister Republics » — ouvrage de référence (encyclopédie en ligne) | https://www.encyclopedia.com/history/encyclopedias-almanacs-transcripts-and-maps/sister-republics | citation (lien) | moyenne-haute |
| 2026-12-26 | Le congrès de Vienne (1814–1815) installe un nouveau royaume des Pays-Bas formé des anciennes Provinces-Unies et des anciens Pays-Bas espagnols/autrichiens, avec un prince d'Orange comme roi Guillaume Ier ; en 1830 la révolte des provinces du Sud établit le royaume de Belgique. | Gale (via Encyclopedia.com) — « Netherlands » (rubrique Benelux, histoire) — ouvrage de référence (encyclopédie en ligne) | https://www.encyclopedia.com/places/britain-ireland-france-and-low-countries/benelux-political-geography/netherlands | citation (lien) | moyenne |

**Remarque** — « Batavian Republic » couvre 1795–1810 dans Cliopatria, donc aussi le royaume de Hollande (1806–1810) que les sources lues présentent comme le remplaçant de la République batave. « Napoleonic Batavia Republic » (1803–1805, nom Cliopatria) est rangée avec elle : mêmes dates, et la Columbia dit que la république subsiste sous la constitution imposée par Napoléon en 1801. Les ensembles « (Dutch Republic) », « (Batavian Republic) » et « (Netherlands) » (colonies) prennent la nuance de la lignée.

## bulgarie — « Bulgarie »

**États regroupés (5)** — noms Cliopatria : First Bulgarian Empire, Second Bulgarian Empire, Principality of Bulgaria, People's Republic of Bulgaria, Republic of Bulgaria.

| Date | Ce que la source établit | Source | Lien précis | Licence / droits | Fiabilité |
|---|---|---|---|---|---|
| 2026-12-26 | Les Bulgares et les Slaves fusionnent à la fin du VIIe siècle pour former le premier État bulgare ; à la fin du XIVe siècle le pays est submergé par les Ottomans ; la Bulgarie du Nord obtient l'autonomie en 1878 et toute la Bulgarie devient indépendante en 1908 ; République populaire en 1946 ; fin de la domination communiste en 1990. | University of Louisville Libraries — « Bulgaria » (Government Resources and International Information), rubrique « About Bulgaria » — universitaire (page hébergée par une université) | https://library.louisville.edu/ekstrom/gov_intl/bulgaria | citation (lien) | moyenne |
| 2026-12-26 | « L'État bulgare fut restauré » à la suite de la guerre russo-turque de 1877–1878 ; au congrès de Berlin (1878) la Bulgarie du Nord devient une principauté sous suzeraineté turque, capitale Sofia ; en 1908 la Bulgarie se déclare royaume entièrement indépendant ; un plébiscite de septembre 1946 remplace la monarchie par la République populaire ; élections multipartites en juin 1990, nouvelle constitution en juillet 1991. | Gale (via Encyclopedia.com) — « Bulgaria », histoire — ouvrage de référence (encyclopédie en ligne) | https://www.encyclopedia.com/places/spain-portugal-italy-greece-and-balkans/bulgarian-political-geography/bulgaria | citation (lien) | moyenne |
| 2026-12-26 | Domination byzantine à partir de 1018 ; le Second Empire bulgare suit une rébellion de 1186 qui rétablit l'autonomie ; domination ottomane de 1396 à 1878 ; monarchie constitutionnelle indépendante en 1908 ; un plébiscite de 1946 abolit la monarchie ; Jivkov démissionne en 1989, élections multipartites en 1990, constitution de 1991. (La page date le Premier Empire de 839 à 927 : cette datation n'est pas retenue.) | Gale Encyclopedia of World History : Governments (via Encyclopedia.com) — « Republic of Bulgaria » — ouvrage de référence (encyclopédie en ligne) | https://www.encyclopedia.com/history/encyclopedias-almanacs-transcripts-and-maps/republic-bulgaria | citation (lien) | moyenne |
| 2026-12-26 | Le Premier Empire bulgare prend fin sous les coups de l'Empire byzantin (en 1014 selon cette page, 1018 selon l'autre ouvrage) ; le Second Empire bulgare correspond à la période du moyen bulgare (environ XIIe–XVIe siècle) ; vers la fin du XIVe siècle l'empire est submergé par les Ottomans, et la Bulgarie reste sous domination ottomane environ cinq siècles ; indépendance en 1908. | EBSCO Research Starters — « Bulgarian Language » — ouvrage de référence (encyclopédie en ligne) | https://www.ebsco.com/research-starters/language-and-linguistics/bulgarian-language/ | citation (lien) | moyenne-haute |

**Non regroupés** (couleur propre) :
- Old Great Bulgaria — État distinct (VIIe siècle) : aucune source lue ne le range dans la lignée ; couleur propre.
- Volga Bulgaria — État distinct de la Volga : aucune source lue ne le range dans la lignée ; couleur propre.

**Remarque** — « Principality of Bulgaria » (1878–1944 dans Cliopatria) couvre aussi le royaume proclamé en 1908 (sources lues). Le pays est sous domination ottomane de 1396 à 1878 (aucune entité bulgare dans Cliopatria sur cette période) ; les sources lues parlent de l'État bulgare « restauré » en 1878.

## grece — « Grèce moderne »

**États regroupés (4)** — noms Cliopatria : First Hellenic Republic, Kingdom of Greece, Greek junta, Third Hellenic Republic.

| Date | Ce que la source établit | Source | Lien précis | Licence / droits | Fiabilité |
|---|---|---|---|---|---|
| 2026-12-26 | « La Grèce a été reconnue comme État indépendant en 1832 » ; l'étude liste une république de 1924 à 1935 et une dictature militaire de 1967 à 1974 ; le régime militaire a aboli la monarchie en 1973 et le référendum de décembre 1974 (69 % pour une république) a confirmé la république. | Ulster University — G. Tridimas, « Political economy perspectives of the fall of the Greek monarchy », in Bitros & Kyriazis (éd.), Democracy and an Open-Economy World Order, Springer, 2017 — universitaire (revue) | https://pure.ulster.ac.uk/ws/portalfiles/portal/11610582/G%20Tridimas.%20Political%20Economy%20Perspectives%20of%20the%20End%20of%20the%20Greek%20Monarchy.pdf | citation (lien) | haute |
| 2026-12-26 | Un groupe d'officiers prend le pouvoir par un coup d'État le 21 avril 1967 ; la dictature s'effondre le 23 juillet 1974, ce qui ouvre la transition vers la démocratie ; la « République hellénique » est établie par la Constitution de 1975. | LSE Hellenic Observatory — G. Alogoskoufis, « Before and After the Political Transition of 1974 : Institutions, Politics, and the Economy of Post-War Greece » (GreeSE Paper n° 198) — universitaire (revue) | https://www.lse.ac.uk/Hellenic-Observatory/Assets/Documents/Publications/GreeSE-Papers/GreeSE-No198.pdf | citation (lien) | haute |
| 2026-12-26 | L'État grec moderne naît de la lutte pour l'indépendance (environ 1821–1829) ; le règne d'Otton (1833–1862) commence en monarchie absolue, une révolte de 1843 amenant une constitution libérale ; la dictature de Metaxas (1936–1940), l'occupation allemande (1940–1944) et la dictature des « colonels » (1967–1974) interrompent les élections ; la Troisième République hellénique est introduite après le référendum de 1974. | A. Makrydemetres, P. D. Zervopoulos, M.-E. Pravita, « Evaluating Structural Reform of Central Government Departments in Greece : Application of the DEA Methodology » (rapport hébergé par l'Observatoire hellénique de la LSE) — universitaire (rapport) | https://www.lse.ac.uk/Hellenic-Observatory/Assets/Documents/Research/External-Research-Projects/Anthony-Makrydemetres-Project-Report.pdf | citation (lien) | moyenne |
| 2026-12-26 | Les trois puissances protectrices trouvent un roi pour la Grèce en la personne d'Otton Ier de Bavière ; la junte prend le pouvoir le 21 avril 1967 et tombe en juillet 1974 ; au référendum du 8 décembre 1974, 69 % des électeurs votent pour mettre fin à la monarchie. (Les dates de règne d'Otton données par cette page ne sont pas retenues.) | Gale (via Encyclopedia.com) — « Greece », histoire — ouvrage de référence (encyclopédie en ligne) | https://www.encyclopedia.com/places/spain-portugal-italy-greece-and-balkans/greek-political-geography/greece | citation (lien) | moyenne |
| 2026-12-26 | Régime militaire du 21 avril 1967 au 24 juillet 1974 ; en 1975, la Grèce est déclarée république parlementaire. | EBSCO Research Starters — « Greek junta » — ouvrage de référence (encyclopédie en ligne) | https://www.ebsco.com/research-starters/politics-and-government/greek-junta/ | citation (lien) | moyenne-haute |
| 2026-12-26 | La Grèce obtient son indépendance de l'Empire ottoman au début des années 1830 ; Otton Ier est le premier roi de Grèce (r. 1832–1862) ; la période de la dynastie Glücksburg court de 1863 à 1913. | EBSCO Research Starters — « Greece Under the Glücksburg Dynasty » — ouvrage de référence (encyclopédie en ligne) | https://www.ebsco.com/research-starters/history/greece-under-glucksburg-dynasty/ | citation (lien) | moyenne-haute |

**Remarque** — Les noms Cliopatria (« First Hellenic Republic » de 1822 à 1940, « Kingdom of Greece » de 1945 à 1966) ne suivent pas exactement les régimes réels (royaume dès 1832, république 1924–1935, d'après les sources lues) : ici seule compte l'appartenance à l'État grec moderne, reconnu en 1832 et issu de la guerre d'indépendance.

## roumanie — « Roumanie »

**États regroupés (6)** — noms Cliopatria : Principality of Moldavia, Principality of Wallachia, United Principalities of Moldavia and Wallachia, Kingdom of Romania, Socialist Republic of Romania, Romania.

| Date | Ce que la source établit | Source | Lien précis | Licence / droits | Fiabilité |
|---|---|---|---|---|---|
| 2026-12-26 | L'article compte « la création du premier État-nation roumain en 1859 » parmi les événements qui ont forgé la nation roumaine ; légende d'image : « Proclamation de la “Petite Union” entre la Valachie et la Moldavie, 1859 ». | Origins (Ohio State University) — W. Zadeskey, « Moldova and Romania : A Long and Complicated Relationship » (juillet 2023) — universitaire (revue en ligne) | https://origins.osu.edu/read/moldova-and-romania-long-and-complicated-relationship | citation (lien) | moyenne-haute |
| 2026-12-26 | Les principautés de Valachie et de Moldavie sont établies à la fin du XIIIe et au début du XIVe siècle ; elles forment une union en 1859 avec Alexandru Ioan Cuza comme premier prince ; en 1866 Carol Ier de Hohenzollern-Sigmaringen le remplace sous un nouveau texte qui fait de la Roumanie une monarchie constitutionnelle ; le roi Michel est forcé d'abdiquer le 30 décembre 1947 et la République populaire roumaine est proclamée ; la révolution de décembre 1989 s'achève par l'exécution de Ceaușescu le 25 décembre. | Gale (via Encyclopedia.com) — « Romania », histoire — ouvrage de référence (encyclopédie en ligne) | https://www.encyclopedia.com/places/spain-portugal-italy-greece-and-balkans/romanian-political-geography/romania | citation (lien) | moyenne |
| 2026-12-26 | En 1859 la Valachie et la Moldavie sont unies en un seul pays sous Alexandru Ioan Cuza ; en 1881 la Roumanie devient une monarchie sous Carol Ier ; les événements de décembre 1989 (Timișoara le 16, exécution de Ceaușescu le 25) sont rapportés. | Encyclopedia.com — « Romanians » (notice d'encyclopédie des cultures, révisée par M. Ionescu-Heroiu) — ouvrage de référence (encyclopédie en ligne) | https://www.encyclopedia.com/humanities/encyclopedias-almanacs-transcripts-and-maps/romanians-0 | citation (lien) | moyenne |
| 2026-12-26 | Les Roumains élisent en 1859 Alexandre Jean Cuza prince des « Principautés unies » (nom alors donné à la Moldavie et à la Valachie) ; après l'abdication forcée du roi Michel en décembre 1947, la République populaire est organisée sur le modèle soviétique. | Encyclopedia of Russian History, R. R. Florescu (via Encyclopedia.com) — « Romania, Relations with » — ouvrage de référence (encyclopédie en ligne) | https://www.encyclopedia.com/history/encyclopedias-almanacs-transcripts-and-maps/romania-relations | citation (lien) | moyenne-haute |

**Remarque** — Les deux principautés (« Principality of Moldavia », « Principality of Wallachia », jusqu'en 1858) sont rangées avec l'État qui naît de leur union en 1859 (« premier État-nation roumain » selon l'article de l'université d'État de l'Ohio). « Kingdom of Romania » (1919–1947), « Socialist Republic of Romania » (1948–1988) et « Romania » (depuis 1989) : noms Cliopatria.

## hongrie — « Hongrie »

**États regroupés (5)** — noms Cliopatria : Principality of Hungary, Kingdom of Hungary, Hungarian Republic, Hungarian People's Republic, Hungary.

| Date | Ce que la source établit | Source | Lien précis | Licence / droits | Fiabilité |
|---|---|---|---|---|---|
| 2026-12-26 | Étienne Ier (règne 997–1038) est couronné roi par le pape Sylvestre II (année non donnée) ; Autriche-Hongrie de 1867 à 1918 ; après un gouvernement communiste en 1919 et une contre-révolution, une régence de 25 ans sous l'amiral Horthy ; la constitution d'origine date de 1949 ; la Hongrie est une république parlementaire depuis 1989. | University of Pittsburgh (UCIS, Center for Russian and East European Studies) — « Hungary : A Curriculum Guide for Secondary School Teachers » (2004) — universitaire (cours) | https://www.ucis.pitt.edu/outreach/sites/default/files/Hungary.pdf | citation (lien) | moyenne |
| 2026-12-26 | Étienne, fils du duc Géza, est couronné premier roi de Hongrie en l'an 1000 ; sous Horthy (régent) la Hongrie « reste techniquement un royaume » ; en 1989 le parti au pouvoir cède la place après des tables rondes, des élections libres suivant en 1990. (Seules ces affirmations sont retenues.) | University of Glasgow (CRCEES) — R. Berry, « Hungarian History » (lecture d'école d'été) — universitaire (page hébergée par une université) | https://www.gla.ac.uk/0t4/crcees/files/summerschool/readings/school10/reading_list/hungarian_history_long.pdf | citation (lien) | moyenne |
| 2026-12-26 | Étienne devient duc à la mort de son père Géza (997) et est couronné roi le 15 août 1000 par le pape Sylvestre II, fondant le royaume chrétien de Hongrie. | EBSCO Research Starters — « Stephen I » — ouvrage de référence (encyclopédie en ligne) | https://www.ebsco.com/research-starters/biography/stephen-i/ | citation (lien) | moyenne-haute |
| 2026-12-26 | Étienne succède en 997 à son père Géza, chef (dux) de Hongrie, et est couronné à Noël de l'an 1000 avec une couronne envoyée à sa demande par Sylvestre II ; il est « généralement considéré comme le véritable fondateur de l'État de Hongrie » (le jour du couronnement diffère d'EBSCO, l'année 1000 concorde). | New Catholic Encyclopedia (via Encyclopedia.com) — « Stephen I, King of Hungary, St. » — ouvrage de référence (encyclopédie en ligne) | https://www.encyclopedia.com/religion/encyclopedias-almanacs-transcripts-and-maps/stephen-i-king-hungary-st | citation (lien) | moyenne-haute |
| 2026-12-26 | Après la Première Guerre mondiale la monarchie duale s'effondre et une république démocratique est instaurée sous Károlyi ; remplacée en mars 1919 par un régime communiste (Béla Kun) ; en 1920 la Hongrie devient « un royaume sans roi », Horthy étant régent pendant 25 ans ; une constitution républicaine est promulguée en 1946, une constitution de modèle soviétique en 1949 ; en octobre 1989 la constitution est amendée pour instaurer le multipartisme. | Gale (via Encyclopedia.com) — « Hungary », histoire — ouvrage de référence (encyclopédie en ligne) | https://www.encyclopedia.com/places/germany-scandinavia-and-central-europe/hungarian-political-geography/hungary | citation (lien) | moyenne |
| 2026-12-26 | La Hongrie devient un royaume indépendant en 1000 ; gouvernée par les Habsbourg jusqu'en 1918 ; république proclamée en 1946 ; une République populaire communiste est proclamée en 1949 et reste sous contrôle soviétique jusqu'en 1991. | New Catholic Encyclopedia (via Encyclopedia.com) — « Hungary, The Catholic Church in » — ouvrage de référence (encyclopédie en ligne) | https://www.encyclopedia.com/religion/encyclopedias-almanacs-transcripts-and-maps/hungary-catholic-church | citation (lien) | moyenne-haute |

**Non regroupés** (couleur propre) :
- Eastern Hungarian Kingdom — royaume de 1526 à 1569 dans Cliopatria : aucune source lue ne le range dans la lignée ; couleur propre.
- Principality of Upper Hungary — État éphémère (1682–1684) : aucune source lue ne le range dans la lignée ; couleur propre.
- Hungarian Nationalists — insurgés (1849–1957 dans Cliopatria) : aucune source lue ne les range dans la lignée ; couleur propre.

**Remarque** — Le nom Cliopatria « Hungarian Republic » (1919–1943) ne suit pas exactement les régimes : d'après les sources lues, république démocratique de 1918, régime communiste de mars à août 1919, puis « royaume sans roi » sous la régence de Horthy à partir de 1920 ; seule compte ici l'appartenance à l'État hongrois. Entre 1546 et 1867 la Hongrie habsbourgeoise n'a pas d'entité de ce nom dans Cliopatria. « Hungary » (depuis 1947) et « Hungarian People's Republic » (1949–1989) : noms Cliopatria.

## italie — « Italie (Savoie-Sardaigne, royaume d'Italie, République) »

**États regroupés (3)** — noms Cliopatria : Kingdom of Sardinia, Kingdom of Italy, Republic of Italy.

| Date | Ce que la source établit | Source | Lien précis | Licence / droits | Fiabilité |
|---|---|---|---|---|---|
| 2026-12-26 | Le royaume de Piémont-Sardaigne est « le noyau de l'unification italienne » ; son roi Victor-Emmanuel II est de la maison de Savoie ; Garibaldi lui cède ses conquêtes et l'Italie s'étend à la Sicile et au Sud. | Portland Community College — C. Brooks, Western Civilization : A Concise History III, § 4.4 « National Unifications » (Humanities LibreTexts) — universitaire (cours) | https://human.libretexts.org/Bookshelves/History/World_History/Western_Civilization_-_A_Concise_History_III_(Brooks)/04%3A_The_Politics_of_the_Nineteenth_Century/4.04%3A_National_Unifications | CC (LibreTexts/Lumen) | moyenne-haute |
| 2026-12-26 | Les luttes révolutionnaires culminent avec Garibaldi déclarant Victor-Emmanuel II roi de l'Italie unifiée en 1861 ; l'unification s'est faite « sous un système monarchique ». | OpenStax — World History II : From 1400, § 7.5 « Nationalism, Liberalism, Conservatism, and the Political Order » (Humanities LibreTexts) — universitaire (cours) | https://human.libretexts.org/Bookshelves/History/World_History/World_History_II:_From_1400_(OpenStax)/02:_An_Age_of_Revolution_17501914/07:_Revolutions_in_Europe_and_North_America/7.05:_Nationalism_Liberalism_Conservatism_and_the_Political_Order | CC BY 4.0 (OpenStax / LibreTexts) | moyenne-haute |
| 2026-12-26 | Victor-Emmanuel, ancien roi de Sardaigne, est proclamé roi d'Italie par le parlement italien le 18 février 1861 ; le royaume d'Italie est officiellement proclamé le 17 mars 1861. | EBSCO Research Starters — « Victor Emmanuel Is Proclaimed King of Italy » — ouvrage de référence (encyclopédie en ligne) | https://www.ebsco.com/research-starters/history/victor-emmanuel-proclaimed-king-italy/ | citation (lien) | moyenne-haute |
| 2026-12-26 | Victor-Emmanuel II est roi de Sardaigne de 1849 à 1861, puis premier roi d'Italie jusqu'en 1878 ; il accepte le titre de roi d'Italie le 17 mars 1861. | Encyclopedia of Modern Europe (Europe 1789-1914) (via Encyclopedia.com) — « Victor Emmanuel II » — ouvrage de référence (encyclopédie en ligne) | https://www.encyclopedia.com/people/history/italian-history-biographies/victor-emmanuel-ii | citation (lien) | moyenne-haute |
| 2026-12-26 | Le Statut (Statuto) octroyé en 1848 par Charles-Albert, roi de Sardaigne, « a servi de constitution au royaume d'Italie à partir de 1861 » jusqu'en 1946, quand un vote populaire abolit la monarchie et fit de l'Italie une république. | Encyclopedia of Modern Europe (Europe 1789-1914), R. Sarti (via Encyclopedia.com) — « Charles Albert » — ouvrage de référence (encyclopédie en ligne) | https://www.encyclopedia.com/people/history/italian-history-biographies/charles-albert | citation (lien) | moyenne-haute |
| 2026-12-26 | Victor-Emmanuel III abdique le 9 mai 1946 ; son fils Humbert II abdique le 13 juin 1946 après que l'électorat a voté pour une forme républicaine de gouvernement (référendum de juin 1946). | EBSCO Research Starters — « Victor Emmanuel III of Italy Abdicates » — ouvrage de référence (encyclopédie en ligne) | https://www.ebsco.com/research-starters/history/victor-emmanuel-iii-italy-abdicates/ | citation (lien) | moyenne-haute |
| 2026-12-26 | Les Italiens votent en 1946, par référendum national, l'abolition de la monarchie ; une nouvelle constitution instituant la République italienne entre en vigueur le 1er janvier 1948. | Encyclopedia of Modern Europe (Europe Since 1914) (via Encyclopedia.com) — « Rome » — ouvrage de référence (encyclopédie en ligne) | https://www.encyclopedia.com/history/encyclopedias-almanacs-transcripts-and-maps/rome-0 | citation (lien) | moyenne-haute |

**Non regroupés** (couleur propre) :
- Italian Republic — entité de 1803 à 1813 dans Cliopatria : aucune source lue ne la range dans la lignée ; couleur propre.

**Remarque** — « Kingdom of Italy » est dans Cliopatria une seule entité de 587 à 1946 : elle couvre aussi des périodes antérieures à 1861 ; elle est rangée avec le royaume de Sardaigne (dont le roi devient roi d'Italie et dont le Statut sert de constitution jusqu'en 1946, d'après les sources lues) et avec la République italienne (1946).

## tchequie — « Bohême, Tchécoslovaquie et Tchéquie »

**États regroupés (4)** — noms Cliopatria : Duchy of Bohemia, Kingdom of Bohemia, Czechoslovakia, Czech Republic.

| Date | Ce que la source établit | Source | Lien précis | Licence / droits | Fiabilité |
|---|---|---|---|---|---|
| 2026-12-26 | La notice décrit une histoire qui suit « le développement de l'État » devenu royaume de Bohême, puis Tchécoslovaquie après la Première Guerre mondiale, puis République tchèque. (La notice date le royaume de Bohême du IXe siècle, ce qui ne concorde pas avec les ouvrages de référence ci-dessous — 1198 — : cette datation n'est pas retenue.) | Karolinum Press (Université Charles), distribué par University of Chicago Press — J. Pánek, O. Tůma et al., A History of the Czech Lands (2e éd.), notice de l'éditeur — presse universitaire | https://press.uchicago.edu/ucp/books/book/distributed/H/bo18116116.html | citation (lien) | moyenne |
| 2026-12-26 | Un État naît le 28 octobre 1918 en se détachant de la monarchie des Habsbourg et réunit la Bohême, la Moravie, la Silésie tchécophone, la Slovaquie et la Ruthénie subcarpatique. | University of Birmingham — M. Filipová, « The creation of Czechoslovakia and its identity politics » — universitaire (page hébergée par une université) | https://www.birmingham.ac.uk/research/perspective/creating-czechoslovakia | citation (lien) | moyenne-haute |
| 2026-12-26 | En 1198 Ottokar Ier forme un royaume indépendant (World Encyclopedia) ; à partir de 1918 la Bohême fait partie de la Tchécoslovaquie (protectorat nazi de Bohême-Moravie en 1939–1945), puis de la République tchèque ; la dissolution de la Tchécoslovaquie en 1993 voit la Bohême et la Moravie former la République tchèque (Encyclopaedia Judaica pour 1918–1945). | Encyclopedia.com — « Bohemia » (World Encyclopedia, Oxford ; Encyclopaedia Judaica) — ouvrage de référence (encyclopédie en ligne) | https://www.encyclopedia.com/places/germany-scandinavia-and-central-europe/czech-political-geography/bohemia | citation (lien) | moyenne |
| 2026-12-26 | Přemysl Ottokar Ier est duc (1197–1198) puis roi (1198–1230) de Bohême ; il obtient en 1198 de Philippe de Souabe le titre royal, que Frédéric II confirme en 1212. | The Columbia Encyclopedia, 6e éd. (via Encyclopedia.com) — « Ottocar I » — ouvrage de référence (encyclopédie en ligne) | https://www.encyclopedia.com/reference/encyclopedias-almanacs-transcripts-and-maps/ottocar-i | citation (lien) | moyenne-haute |
| 2026-12-26 | L'État « fondé en 1918 » réunit les « pays historiques » (Bohême, Moravie, partie de la Silésie), la Slovaquie et la Russie subcarpatique ; au 1er janvier 1993 la Tchécoslovaquie « cesse d'exister » en tant qu'entité distincte. | Encyclopaedia Judaica (via Encyclopedia.com) — « Czechoslovakia » — ouvrage de référence (encyclopédie en ligne) | https://www.encyclopedia.com/history/modern-europe/czech-and-slovak-history/czechoslovakia | citation (lien) | moyenne-haute |
| 2026-12-26 | Les terres tchèques de Bohême et de Moravie sont jointes à la Slovaquie ; la Tchécoslovaquie se dissout en ses deux républiques successeurs le 1er janvier 1993. | EBSCO Research Starters — « Czechoslovakia Splits into Two Republics » — ouvrage de référence (encyclopédie en ligne) | https://www.ebsco.com/research-starters/history/czechoslovakia-splits-two-republics/ | citation (lien) | moyenne-haute |

**Non regroupés** (couleur propre) :
- Great Moravia — État du IXe siècle : aucune source lue ne le range dans la lignée ; couleur propre.

**Remarque** — « Czechoslovakia » (1918–1991 dans Cliopatria) couvre aussi la Slovaquie : elle prend la nuance tchèque par convention de couleur (sans position sur la continuité juridique) ; la Slovaquie, État distinct depuis 1993, garde une couleur propre. Entre 1002 et 1198 aucune entité de ce nom n'existe dans Cliopatria ; après 1528 la Bohême est dans la monarchie des Habsbourg (famille habsbourg).

## Familles du brouillon encore à sourcer (10)

Aucune n'est utilisée : tant qu'elles n'ont pas leurs sources, chaque État de ces lignées garde sa couleur individuelle. Ordre de travail proposé : celles que Martin consulte le plus (Portugal, Corée, Brésil, Mexique, Pologne…), une famille à la fois.

- `bresil` — Brésil (5 États)
- `colombie` — Colombie (6 États)
- `argentine` — Argentine (4 États)
- `mexique` — Mexique (5 États)
- `gokturks` — Khaganats turcs (4 États)
- `ethiopie` — Éthiopie (4 États)
- `afrique-ouest` — Ghana, Mali, Songhaï (4 États)
- `yougoslavie` — Serbie et Yougoslavie (5 États)
- `congo` — Congo (RDC) (3 États)
- `maroc` — Maroc (7 États)

## Fond de carte

- Esri World_Shaded_Relief (relief ombré, sans frontières modernes), attribution Esri/USGS/NOAA. **Non prévisualisé** depuis l'environnement de travail : à confirmer par Martin sur le site en ligne.
