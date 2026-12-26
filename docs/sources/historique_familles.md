# Sources — familles de couleurs de la carte historique

> Fichier **généré** par `scripts/historique/familles/generer_doc_sources.py` à partir de `scripts/historique/familles/familles.json` (ne pas le modifier à la main : modifier le JSON puis relancer le script).

**Pourquoi** — Martin, 2026-11-12 : « un code couleur pour un empire et ses successions, c'est primordial » ; 2026-12-25 : un État et ses successeurs gardent la même *base* de couleur, avec des variations pour les changements de régime, jamais un saut du orange au bleu.

**Ce que ça veut dire** — une *famille* regroupe des États que les manuels présentent comme une même lignée (ex. Francs → France → Cinquième République). C'est un **regroupement de couleurs (convention enseignée)**, affiché ainsi dans la fiche : ce n'est pas une affirmation de filiation juridique, et ce n'est pas un jugement sur un territoire disputé.

**Règle d'entrée** (barème de preuve de `docs/sources/README.md`) — une famille n'est active que si `statut = "source"`, c'est-à-dire : au moins une source **universitaire** et au moins un **ouvrage de référence**, dont la page a été **ouverte et le constat contrôlé** (date dans la colonne « Date »). Wikipédia et Wikidata ne comptent jamais. Un cas contesté entre spécialistes est exclu (et noté ci-dessous), jamais tranché en silence. Le programme `construire_familles.py` refuse une famille « source » qui n'a pas ces sources.

**Comment les couleurs sont données** — chaque famille a une teinte de base ; chaque État (ou ensemble) de la famille reçoit une variante proche (teinte à ± 10°, clarté et intensité légèrement décalées), choisie pour que deux régimes qui se suivent ou qui se touchent se distinguent. Une colonie, un protectorat ou un vassal prend la nuance de **l'ensemble auquel Cliopatria le rattache au moment affiché** (ex. les colonies de l'Empire britannique) : ce rattachement est celui de la source de données (Cliopatria), pas une affirmation de notre part. Un nom précédé de « = » dans la liste des États ne désigne que l'État de ce nom, pas l'ensemble Cliopatria du même nom.

**Bilan** — 14 familles actives (77 sources ouvertes et contrôlées) ; 29 familles du brouillon restent à sourcer : leurs États gardent une couleur individuelle.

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

## Familles du brouillon encore à sourcer (29)

Aucune n'est utilisée : tant qu'elles n'ont pas leurs sources, chaque État de ces lignées garde sa couleur individuelle. Ordre de travail proposé : celles que Martin consulte le plus (Portugal, Corée, Brésil, Mexique, Pologne…), une famille à la fois.

- `horde-or` — Horde d'Or et héritiers (9 États)
- `portugal` — Portugal (5 États)
- `coree` — Corée (6 États)
- `khmer` — Khmers et Cambodge (3 États)
- `thai` — Siam et Thaïlande (5 États)
- `birmanie` — Birmanie (5 États)
- `delhi` — Sultanat de Delhi (5 États)
- `magadha` — Dynasties du Magadha (6 États)
- `bresil` — Brésil (5 États)
- `colombie` — Colombie (6 États)
- `argentine` — Argentine (4 États)
- `mexique` — Mexique (5 États)
- `califats` — Califats (3 États)
- `gokturks` — Khaganats turcs (4 États)
- `seldjoukides` — Seldjoukides (3 États)
- `ethiopie` — Éthiopie (4 États)
- `afrique-ouest` — Ghana, Mali, Songhaï (4 États)
- `suede` — Suède (2 États)
- `danemark` — Danemark (3 États)
- `norvege` — Norvège (2 États)
- `pologne` — Pologne (5 États)
- `pays-bas` — Pays-Bas (4 États)
- `bulgarie` — Bulgarie (5 États)
- `grece` — Grèce moderne (4 États)
- `roumanie` — Roumanie (6 États)
- `hongrie` — Hongrie (5 États)
- `yougoslavie` — Serbie et Yougoslavie (5 États)
- `congo` — Congo (RDC) (3 États)
- `maroc` — Maroc (7 États)

## Fond de carte

- Esri World_Shaded_Relief (relief ombré, sans frontières modernes), attribution Esri/USGS/NOAA. **Non prévisualisé** depuis l'environnement de travail : à confirmer par Martin sur le site en ligne.
