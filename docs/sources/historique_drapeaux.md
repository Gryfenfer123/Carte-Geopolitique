# Drapeaux de la carte historique — registre des sources (généré)

Fichier **généré** par `scripts/historique/generer_doc_drapeaux.py` (ne pas l'éditer à la main).

**Règle (exactitude avant couverture).** Un drapeau n'est affiché pour un État et une année que si **deux indications indépendantes concordent** : (1) l'énoncé « drapeau » de Wikidata pour cet État porte une date de début et/ou de fin ; (2) le **nom du fichier** sur Wikimedia Commons donne la même période (écart toléré : 1 an). La période doit recouper l'existence de l'État sur la carte ; deux drapeaux d'un même État qui se chevauchent sont tous deux écartés ; l'image doit avoir une licence libre vérifiée sur Commons (domaine public, CC0, CC BY, CC BY-SA) et peser moins de 60 Ko. Sans période qui contienne l'année affichée, **aucun drapeau** n'est montré (jamais le drapeau actuel par défaut). L'année d'un changement de drapeau appartient au nouveau drapeau. Wikidata et Commons sont des pistes recoupées entre elles, pas des preuves : les drapeaux anciens peuvent être des reconstitutions faites par des contributeurs de Commons.

**Sources** : Wikidata (propriété P41 « image du drapeau » et qualificatifs P580/P582), requête du 2026-12-27, licence CC0 — https://www.wikidata.org ; Wikimedia Commons (noms, licences et images des fichiers), consulté lors de la construction — https://commons.wikimedia.org . Fiabilité : tertiaire / à recouper (communautaire).

Données brutes conservées : `scripts/historique/wikidata_drapeaux_brut.json` (réponse Wikidata), `commons_drapeaux_brut.json` (réponse Commons), `drapeaux_ecartes.json` (énoncés écartés et raison). **Emblèmes** (bannière, étendard, blason, emblème, sceau) : un fichier n'est retenu que si Wikidata (P41, P94, P158) ET l'encadré (infobox) de l'article Wikipédia de l'État donnent le même fichier ; données brutes `wikidata_emblemes_brut.json`, `wikipedia_infobox_brut.json` ; résultat `emblemes_candidats.json`.

## Drapeaux retenus : 591 périodes pour 463 États

| État (nom Cliopatria) | Identifiant Wikidata | Période | Nature | Fichier Commons | Licence |
|---|---|---|---|---|---|
| Abbasid Caliphate / Abbasid Caliphate/Buyid Dynasty | Q12536 | 750–1259 | drapeau associé (non daté) | [Black flag](https://commons.wikimedia.org/wiki/File:Black_flag.svg) | PD-shape |
| Adal Sultanate / Sultanate of Harar | Q2365048 | 1415–1578 | drapeau associé (non daté) | [Flag of Adal Sultanate](https://commons.wikimedia.org/wiki/File:Flag_of_Adal_Sultanate.svg) | PD-shape |
| Afghanistan | Q889 | 1978–1978 | drapeau daté | [Flag of Afghanistan (1978)](https://commons.wikimedia.org/wiki/File:Flag_of_Afghanistan_%281978%29.svg) | PD-shape |
| Afghanistan | Q889 | 1980–1987 | drapeau daté | [Flag of Afghanistan (1980–1987)](https://commons.wikimedia.org/wiki/File:Flag_of_Afghanistan_%281980%E2%80%931987%29.svg) | PD-Afghanistan |
| Afghanistan | Q889 | 1992–1992 | drapeau daté | [Flag of Afghanistan (1992)](https://commons.wikimedia.org/wiki/File:Flag_of_Afghanistan_%281992%29.svg) | pd-textlogo |
| Afghanistan | Q889 | 1996–1997 | drapeau daté | [Flag of Taliban (original)](https://commons.wikimedia.org/wiki/File:Flag_of_Taliban_%28original%29.svg) | PD-shape |
| Afghanistan | Q889 | 2001–2002 | drapeau daté | [Flag of Afghanistan (2001–2002)](https://commons.wikimedia.org/wiki/File:Flag_of_Afghanistan_%282001%E2%80%932002%29.svg) | Cc-by-sa-3.0 |
| Afghanistan | Q889 | 2004–2013 | drapeau daté | [Flag of Afghanistan (2004–2021, variant)](https://commons.wikimedia.org/wiki/File:Flag_of_Afghanistan_%282004%E2%80%932021%2C_variant%29.svg) | PD-Afghanistan |
| Afghanistan | Q889 | 2013–2021 | drapeau daté | [Flag of Afghanistan (2013–2021)](https://commons.wikimedia.org/wiki/File:Flag_of_Afghanistan_%282013%E2%80%932021%29.svg) | PD-Afghanistan |
| Afghanistan | Q889 | 2021–… | drapeau daté | [Flag of the Taliban](https://commons.wikimedia.org/wiki/File:Flag_of_the_Taliban.svg) | PD-ancient-script |
| Albania | Q222 | 1914–1920 | drapeau daté | [Flag of Albania (1914–1920)](https://commons.wikimedia.org/wiki/File:Flag_of_Albania_%281914%E2%80%931920%29.svg) | PD-author |
| Albania | Q222 | 1920–1926 | drapeau daté | [Flag of Albania (1920–1926)](https://commons.wikimedia.org/wiki/File:Flag_of_Albania_%281920%E2%80%931926%29.svg) | PD-self |
| Albania | Q222 | 1926–1928 | drapeau daté | [Flag of Albania (1926–1928)](https://commons.wikimedia.org/wiki/File:Flag_of_Albania_%281926%E2%80%931928%29.svg) | PD-user-en |
| Albania | Q222 | 1939–1943 | drapeau daté | [Flag of Albania (1939–1943)](https://commons.wikimedia.org/wiki/File:Flag_of_Albania_%281939%E2%80%931943%29.svg) | PD-self |
| Albania | Q222 | 1944–1946 | drapeau daté | [Flag of Albania (1944–1946)](https://commons.wikimedia.org/wiki/File:Flag_of_Albania_%281944%E2%80%931946%29.svg) | PD-Albania-exempt |
| Antigua and Barbuda | Q781 | 1962–1967 | drapeau daté | [Flag of Antigua and Barbuda (1962–1967)](https://commons.wikimedia.org/wiki/File:Flag_of_Antigua_and_Barbuda_%281962%E2%80%931967%29.svg) | cc-by-sa-4.0 |
| Aquitaine | Q1179 | 629–895 | drapeau associé (non daté) | [Flag of Aquitaine](https://commons.wikimedia.org/wiki/File:Flag_of_Aquitaine.svg) | PD-OpenClipart |
| Arab Federation | Q146713 | 1958–1959 | drapeau associé (non daté) | [Flag of the Arab Federation](https://commons.wikimedia.org/wiki/File:Flag_of_the_Arab_Federation.svg) | PD-Iraq |
| Arab Republic of Egypt / Republic of Egypt | Q79 | 1922–1958 | drapeau daté | [Flag of Egypt (1922-1958)](https://commons.wikimedia.org/wiki/File:Flag_of_Egypt_%281922-1958%29.svg) | PD-user |
| Arab Republic of Egypt / Republic of Egypt | Q79 | 1972–1984 | drapeau daté | [Flag of Egypt (1972–1984)](https://commons.wikimedia.org/wiki/File:Flag_of_Egypt_%281972%E2%80%931984%29.svg) | PD-self |
| Arab Socialist Ba'ath Party | Q16243030 | 1967–1972 | drapeau associé (non daté) | [Flag of the Ba'ath Party](https://commons.wikimedia.org/wiki/File:Flag_of_the_Ba%27ath_Party.svg) | PD-Syria |
| Argentine Republic | Q414 | 1812–1985 | drapeau daté | [Flag of Argentina (civil)](https://commons.wikimedia.org/wiki/File:Flag_of_Argentina_%28civil%29.svg) | PD-Argentina |
| Ashanti Empire | Q722071 | 1702–1897 | drapeau associé (non daté) | [Flag of Ashanti](https://commons.wikimedia.org/wiki/File:Flag_of_Ashanti.svg) | PD-self |
| Ashikaga Shogunate | Q1154406 | 1336–1571 | blason (non daté) | [Ashikaga mon](https://commons.wikimedia.org/wiki/File:Ashikaga_mon.svg) | Cc-by-sa-3.0 |
| Austrian Empire | Q131964 | 1804–1866 | drapeau associé (non daté) | [Flag of the Habsburg Monarchy](https://commons.wikimedia.org/wiki/File:Flag_of_the_Habsburg_Monarchy.svg) | PD-shape |
| Ayutthaya Kingdom | Q841364 | 1350–1766 | drapeau associé (non daté) | [Flag of Thailand (Ayutthaya period)](https://commons.wikimedia.org/wiki/File:Flag_of_Thailand_%28Ayutthaya_period%29.svg) | PD-geometry |
| Azerbaijan Democratic Republic / Republic of Azerbaijan | Q227 | 1991–2013 | drapeau daté | [Flag of Azerbaijan (1991–2013)](https://commons.wikimedia.org/wiki/File:Flag_of_Azerbaijan_%281991%E2%80%932013%29.svg) | PD-shape |
| Aztec Triple Alliance | Q2608489 | 1429–1520 | drapeau associé (non daté) | [Glyphs for the member States of the Aztec Triple Alliance](https://commons.wikimedia.org/wiki/File:Glyphs_for_the_member_States_of_the_Aztec_Triple_Alliance.svg) | cc-by-sa-4.0 |
| Ba'athist Syria / Republic of Syria | Q858 | 1961–1963 | drapeau daté | [Flag of Syria (1930–1958, 1961–1963)](https://commons.wikimedia.org/wiki/File:Flag_of_Syria_%281930%E2%80%931958%2C_1961%E2%80%931963%29.svg) | PD-self |
| Bahrain / Kingdom of Bahrain | Q398 | 1932–1972 | drapeau daté | [Flag of Bahrain (1932–1972)](https://commons.wikimedia.org/wiki/File:Flag_of_Bahrain_%281932%E2%80%931972%29.svg) | PD-user-en |
| Bahrain / Kingdom of Bahrain | Q398 | 1972–2002 | drapeau daté | [Flag of Bahrain (1972–2002)](https://commons.wikimedia.org/wiki/File:Flag_of_Bahrain_%281972%E2%80%932002%29.svg) | PD-Bahrain |
| Banate of Bosnia | Q3627069 | 1188–1376 | drapeau associé (non daté) | [Banate of Bosnia flag of Stjepan II Kotromanic](https://commons.wikimedia.org/wiki/File:Banate_of_Bosnia_flag_of_Stjepan_II_Kotromanic.svg) | cc-by-sa-4.0 |
| Barbados | Q244 | 1967–… | drapeau associé (non daté) | [Flag of Barbados](https://commons.wikimedia.org/wiki/File:Flag_of_Barbados.svg) | PD-ineligible |
| Batavian Republic | Q188553 | 1795–1810 | drapeau associé (non daté) | [Bataafse Republiek nationale vlag](https://commons.wikimedia.org/wiki/File:Bataafse_Republiek_nationale_vlag.svg) | PD-shape |
| Belize | Q242 | 1981–… | drapeau associé (non daté) | [Flag of Belize](https://commons.wikimedia.org/wiki/File:Flag_of_Belize.svg) | PD-ineligible |
| Beylik of Tunis | Q4899891 | 1831–1881 | drapeau daté | [Flag of the Beylik of Tunis (1831–1881) and Tunisia (1881–1959)](https://commons.wikimedia.org/wiki/File:Flag_of_the_Beylik_of_Tunis_%281831%E2%80%931881%29_and_Tunisia_%281881%E2%80%931959%29.svg) | PD-old-100-1923 |
| Bolivia | Q750 | 1851–… | drapeau daté | [Bandera de Bolivia (Estado)](https://commons.wikimedia.org/wiki/File:Bandera_de_Bolivia_%28Estado%29.svg) | PD-self |
| Bornu Empire / Empire of Kanem | Q1139762 | 1072–1894 | drapeau associé (non daté) | [Kanem flag from dulcerta 1339-pt](https://commons.wikimedia.org/wiki/File:Kanem_flag_from_dulcerta_1339-pt.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Bosnia and Herzegovina | Q225 | 1992–1998 | drapeau daté | [Flag of Bosnia and Herzegovina (1992–1998)](https://commons.wikimedia.org/wiki/File:Flag_of_Bosnia_and_Herzegovina_%281992%E2%80%931998%29.svg) | PD-BH-exempt |
| Bourbon Kingdom of France | Q207162 | 1815–1847 | drapeau associé (non daté) | [Drapeau france ancien regime](https://commons.wikimedia.org/wiki/File:Drapeau_france_ancien_regime.svg) | PD-self |
| Brandenburg-Prussia | Q157367 | 1657–1701 | drapeau daté | [Flag of Brandenburg (1657-1701)](https://commons.wikimedia.org/wiki/File:Flag_of_Brandenburg_%281657-1701%29.svg) | Cc-by-sa-3.0 |
| Brazilian Republic / Federated Republic of Brazil / Republic of Brazil / Unitary State of Brazil | Q155 | 1853–1889 | drapeau daté | [Flag of Brazil (1853-1889)](https://commons.wikimedia.org/wiki/File:Flag_of_Brazil_%281853-1889%29.svg) | PD-BrazilGov |
| Brazilian Republic / Federated Republic of Brazil / Republic of Brazil / Unitary State of Brazil | Q155 | 1889–1889 | drapeau daté | [Flag of Brazil (November 1889)](https://commons.wikimedia.org/wiki/File:Flag_of_Brazil_%28November_1889%29.svg) | PD-BrazilGov |
| Brazilian Republic / Federated Republic of Brazil / Republic of Brazil / Unitary State of Brazil | Q155 | 1889–1960 | drapeau daté | [Flag of Brazil (1889–1960)](https://commons.wikimedia.org/wiki/File:Flag_of_Brazil_%281889%E2%80%931960%29.svg) | PD-BrazilGov |
| Brazilian Republic / Federated Republic of Brazil / Republic of Brazil / Unitary State of Brazil | Q155 | 1960–1968 | drapeau daté | [Flag of Brazil (1960–1968)](https://commons.wikimedia.org/wiki/File:Flag_of_Brazil_%281960%E2%80%931968%29.svg) | PD-BrazilGov |
| Brazilian Republic / Federated Republic of Brazil / Republic of Brazil / Unitary State of Brazil | Q155 | 1968–1992 | drapeau daté | [Flag of Brazil (1968–1992)](https://commons.wikimedia.org/wiki/File:Flag_of_Brazil_%281968%E2%80%931992%29.svg) | PD-old |
| British Cape Colony | Q370736 | 1876–1910 | drapeau daté | [Flag of the Cape Colony (1876–1910)](https://commons.wikimedia.org/wiki/File:Flag_of_the_Cape_Colony_%281876%E2%80%931910%29.svg) | cc-by-sa-4.0 |
| British Ceylon | Q918153 | 1796–1814 | drapeau associé (non daté) | [Flag of Ceylon (1875–1948)](https://commons.wikimedia.org/wiki/File:Flag_of_Ceylon_%281875%E2%80%931948%29.svg) | cc-by-sa-4.0 |
| British East Africa | Q876185 | 1921–1963 | drapeau daté | [Flag of Kenya (1921–1963)](https://commons.wikimedia.org/wiki/File:Flag_of_Kenya_%281921%E2%80%931963%29.svg) | cc-by-sa-3.0 |
| British Gold Coast | Q503623 | 1877–1957 | drapeau daté | [Flag of the Gold Coast (1877–1957)](https://commons.wikimedia.org/wiki/File:Flag_of_the_Gold_Coast_%281877%E2%80%931957%29.svg) | PD-self |
| California Republic | Q17557 | 1846–1847 | drapeau associé (non daté) | [First Bear Flag of California (1846)](https://commons.wikimedia.org/wiki/File:First_Bear_Flag_of_California_%281846%29.svg) | PD-US |
| Cambodia / Kingdom of Cambodia | Q424 | 1970–1975 | drapeau daté | [Flag of the Khmer Republic](https://commons.wikimedia.org/wiki/File:Flag_of_the_Khmer_Republic.svg) | PD-self |
| Cambodia / Kingdom of Cambodia | Q424 | 1979–1989 | drapeau daté | [Flag of the People's Republic of Kampuchea](https://commons.wikimedia.org/wiki/File:Flag_of_the_People%27s_Republic_of_Kampuchea.svg) | PD-CambodiaGov |
| Cambodia / Kingdom of Cambodia | Q424 | 1989–1992 | drapeau daté | [Flag of the State of Cambodia (1989–1992)](https://commons.wikimedia.org/wiki/File:Flag_of_the_State_of_Cambodia_%281989%E2%80%931992%29.svg) | PD-self |
| Cambodia / Kingdom of Cambodia | Q424 | 1992–1993 | drapeau daté | [Flag of Cambodia (1992–1993)](https://commons.wikimedia.org/wiki/File:Flag_of_Cambodia_%281992%E2%80%931993%29.svg) | Cc-by-sa-3.0 |
| Canada | Q16 | 1921–1957 | drapeau daté | [Flag of Canada (1921–1957)](https://commons.wikimedia.org/wiki/File:Flag_of_Canada_%281921%E2%80%931957%29.svg) | PD-user |
| Canada | Q16 | 1957–1965 | drapeau daté | [Flag of Canada (1957–1965)](https://commons.wikimedia.org/wiki/File:Flag_of_Canada_%281957%E2%80%931965%29.svg) | PD-Canada |
| Canada | Q16 | 1965–… | drapeau daté | [Flag of Canada (Pantone)](https://commons.wikimedia.org/wiki/File:Flag_of_Canada_%28Pantone%29.svg) | PD-flag |
| Capetian House of Anjou / House of Anjou-Sicily | Q939200 | 1250–1384 | blason (non daté) — source unique (infobox Wikipédia) | [Arms of Jean dAnjou](https://commons.wikimedia.org/wiki/File:Arms_of_Jean_dAnjou.svg) | cc-by-sa-4.0 |
| Carnatic Sultanate | Q3277580 | 1713–1802 | drapeau associé (non daté) | [Flag of Nawab](https://commons.wikimedia.org/wiki/File:Flag_of_Nawab.svg) | cc-zero |
| Catalonia | Q5705 | 1640–1641 | drapeau associé (non daté) | [Flag of Catalonia](https://commons.wikimedia.org/wiki/File:Flag_of_Catalonia.svg) | PD-ineligible |
| Caucasian Iberia | Q19083 | -63–533 | drapeau associé (non daté) | [Kartli - drosha jvari](https://commons.wikimedia.org/wiki/File:Kartli_-_drosha_jvari.svg) | cc-by-sa-3.0 |
| Caucasian Imamate | Q2088141 | 1828–1858 | drapeau associé (non daté) — source unique (infobox Wikipédia) | [Caucasian Imamate](https://commons.wikimedia.org/wiki/File:Caucasian_Imamate.svg) | pd-old |
| Centralist Mexico | Q5062192 | 1835–1847 | drapeau associé (non daté) | [Bandera de la República Central Mexicana](https://commons.wikimedia.org/wiki/File:Bandera_de_la_Rep%C3%BAblica_Central_Mexicana.svg) | PD-Coa-Mexico |
| Chechen Republic | Q5187 | 1992–2005 | drapeau associé (non daté) | [Flag of the Chechen Republic](https://commons.wikimedia.org/wiki/File:Flag_of_the_Chechen_Republic.svg) | PD-RU-exempt |
| Chinese Communists / Communist Party of China | Q17427 | 1928–1949 | drapeau associé (non daté) | [Flag of the Chinese Communist Party](https://commons.wikimedia.org/wiki/File:Flag_of_the_Chinese_Communist_Party.svg) | PD-China |
| Cisalpine Republic | Q213353 | 1797–1799 | drapeau associé (non daté) | [Flag of the Repubblica Cisalpina](https://commons.wikimedia.org/wiki/File:Flag_of_the_Repubblica_Cisalpina.svg) | Cc-by-sa-3.0 |
| Cispadane Republic | Q463289 | 1800–1802 | drapeau associé (non daté) | [Flag of the Cispadane Republic](https://commons.wikimedia.org/wiki/File:Flag_of_the_Cispadane_Republic.svg) | cc-zero |
| Commonwealth of Dominica | Q784 | 1978–1981 | drapeau daté | [Flag of Dominica (1978–1981)](https://commons.wikimedia.org/wiki/File:Flag_of_Dominica_%281978%E2%80%931981%29.svg) | PD-self |
| Commonwealth of Dominica | Q784 | 1981–1988 | drapeau daté | [Flag of Dominica (1981–1988)](https://commons.wikimedia.org/wiki/File:Flag_of_Dominica_%281981%E2%80%931988%29.svg) | PD-self |
| Commonwealth of Dominica | Q784 | 1988–1990 | drapeau daté | [Flag of Dominica (1988–1990)](https://commons.wikimedia.org/wiki/File:Flag_of_Dominica_%281988%E2%80%931990%29.svg) | PD-self |
| Commonwealth of England | Q330362 | 1649–1651 | drapeau daté | [Flag of the Commonwealth (1649-1651)](https://commons.wikimedia.org/wiki/File:Flag_of_the_Commonwealth_%281649-1651%29.svg) | PD-self |
| Commonwealth of The Bahamas | Q778 | 1964–1973 | drapeau daté | [Flag of the Bahamas (1964–1973)](https://commons.wikimedia.org/wiki/File:Flag_of_the_Bahamas_%281964%E2%80%931973%29.svg) | cc-by-sa-4.0 |
| Communist Laos | Q819 | 1975–… | drapeau associé (non daté) | [Flag of Laos](https://commons.wikimedia.org/wiki/File:Flag_of_Laos.svg) | PD-self |
| Comtat Venaissin | Q1122980 | 1272–1790 | drapeau associé (non daté) | [Flag of Comtat Venaissin](https://commons.wikimedia.org/wiki/File:Flag_of_Comtat_Venaissin.svg) | Cc-Zero |
| Confederate States of America | Q81931 | 1861–1861 | drapeau daté | [Flag of the Confederate States (May – July 1861)](https://commons.wikimedia.org/wiki/File:Flag_of_the_Confederate_States_%28May_%E2%80%93_July_1861%29.svg) | PD-US-expired |
| Confederate States of America | Q81931 | 1861–1861 | drapeau daté | [Flag of the Confederate States (March – May 1861)](https://commons.wikimedia.org/wiki/File:Flag_of_the_Confederate_States_%28March_%E2%80%93_May_1861%29.svg) | PD-old-50 |
| Confederate States of America | Q81931 | 1861–1861 | drapeau daté | [Flag of the Confederate States (July – November 1861)](https://commons.wikimedia.org/wiki/File:Flag_of_the_Confederate_States_%28July_%E2%80%93_November_1861%29.svg) | PD-self |
| Confederate States of America | Q81931 | 1865–1865 | drapeau daté | [Flag of the Confederate States (1865)](https://commons.wikimedia.org/wiki/File:Flag_of_the_Confederate_States_%281865%29.svg) | PD-old-100 |
| Cornwall | Q23148 | 710–946 | drapeau associé (non daté) | [Flag of Cornwall](https://commons.wikimedia.org/wiki/File:Flag_of_Cornwall.svg) | PD-user |
| Corsican Republic | Q71234 | 1755–1768 | drapeau associé (non daté) | [Flag of Corsica](https://commons.wikimedia.org/wiki/File:Flag_of_Corsica.svg) | PD-OpenClipart |
| County of Ampuria | Q1541699 | 1000–1414 | drapeau associé (non daté) — source unique (infobox Wikipédia) | [Bandera del Comtat d'Empúries](https://commons.wikimedia.org/wiki/File:Bandera_del_Comtat_d%27Emp%C3%BAries.svg) | PD-self |
| County of Armagnac | Q676745 | 1206–1496 | drapeau associé (non daté) | [Flag of Armagnac](https://commons.wikimedia.org/wiki/File:Flag_of_Armagnac.svg) | PD-self |
| County of Artois | Q778266 | 1237–1332 | drapeau associé (non daté) | [Flag of Artois](https://commons.wikimedia.org/wiki/File:Flag_of_Artois.svg) | PD-OpenClipart |
| County of Auvergne | Q1152 | 1206–1501 | drapeau associé (non daté) | [Flag of Auvergne](https://commons.wikimedia.org/wiki/File:Flag_of_Auvergne.svg) | PD-OpenClipart |
| County of Berga | Q15487 | 898–1235 | drapeau associé (non daté) | [Berga Spain](https://commons.wikimedia.org/wiki/File:Berga_Spain.svg) | PD-self |
| County of Besalú | Q1541642 | 898–989 | drapeau associé (non daté) | [County of Besalú flag reconstruction](https://commons.wikimedia.org/wiki/File:County_of_Besal%C3%BA_flag_reconstruction.png) | cc-zero |
| County of Blôis | Q19336869 | 990–1401 | blason (non daté) | [Blason Blois ancien](https://commons.wikimedia.org/wiki/File:Blason_Blois_ancien.svg) | cc-by-sa-4.0 |
| County of Boulogne | Q1431527 | 1188–1259 | blason (non daté) | [Blason comté fr Boulogne](https://commons.wikimedia.org/wiki/File:Blason_comt%C3%A9_fr_Boulogne.svg) | cc-by-sa-4.0 |
| County of Béarn | Q213763 | 1385–1452 | drapeau associé (non daté) | [Flag of Béarn](https://commons.wikimedia.org/wiki/File:Flag_of_B%C3%A9arn.svg) | PD-OpenClipart |
| County of Champagne | Q546266 | 990–1284 | blason (non daté) — source unique (infobox Wikipédia) | [Blason région fr Champagne-Ardenne](https://commons.wikimedia.org/wiki/File:Blason_r%C3%A9gion_fr_Champagne-Ardenne.svg) | cc-by-sa-3.0 |
| County of Edessa | Q232806 | 1098–1149 | bannière (non datée) | [Banner of the County of Edessa](https://commons.wikimedia.org/wiki/File:Banner_of_the_County_of_Edessa.png) | cc-by-sa-4.0 |
| County of Flanders | Q157070 | 990–1384 | drapeau associé (non daté) | [Generieke vlag van Vlaanderen](https://commons.wikimedia.org/wiki/File:Generieke_vlag_van_Vlaanderen.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| County of Foix | Q1481436 | 1236–1555 | drapeau associé (non daté) | [Flag of the County of Foix](https://commons.wikimedia.org/wiki/File:Flag_of_the_County_of_Foix.svg) | PD-OpenClipart |
| County of Maine | Q732738 | 990–1481 | drapeau associé (non daté) | [Flag of Maine (province)](https://commons.wikimedia.org/wiki/File:Flag_of_Maine_%28province%29.svg) | PD-OpenClipart |
| County of Osona | Q1541779 | 990–1110 | blason (non daté) | [Armes del comte d'Osona](https://commons.wikimedia.org/wiki/File:Armes_del_comte_d%27Osona.svg) | Cc-by-sa-3.0 |
| County of Pallars Sobirà | Q12719 | 1040–1201 | drapeau associé (non daté) | [Bandera del Pallars Sobirà](https://commons.wikimedia.org/wiki/File:Bandera_del_Pallars_Sobir%C3%A0.svg) | cc-by-sa-3.0 |
| County of Rouergue | Q590016 | 990–1065 | drapeau associé (non daté) | [Flag of Rouergue](https://commons.wikimedia.org/wiki/File:Flag_of_Rouergue.svg) | cc-by-sa-3.0 |
| County of Savoy | Q1232887 | 1260–1539 | drapeau associé (non daté) | [Flag of the House of Savoy (ancient)](https://commons.wikimedia.org/wiki/File:Flag_of_the_House_of_Savoy_%28ancient%29.svg) | cc-by-sa-4.0 |
| County of Toulouse | Q1334322 | 990–1249 | bannière (non datée) | [Banner of Occitania](https://commons.wikimedia.org/wiki/File:Banner_of_Occitania.svg) | PD-self |
| County of Touraine | Q605051 | 1206–1491 | drapeau associé (non daté) | [Flag of Touraine](https://commons.wikimedia.org/wiki/File:Flag_of_Touraine.svg) | PD-OpenClipart |
| County of Tripoli | Q272033 | 1102–1293 | drapeau associé (non daté) | [Banner of Arms of the House of Toulouse-Tripoli](https://commons.wikimedia.org/wiki/File:Banner_of_Arms_of_the_House_of_Toulouse-Tripoli.svg) | PD-ineligible |
| County of Urgell | Q1514510 | 870–1808 | drapeau associé (non daté) | [Flag of the County of Urgell](https://commons.wikimedia.org/wiki/File:Flag_of_the_County_of_Urgell.svg) | PD-ineligible |
| Cretan State | Q72785 | 1898–1907 | drapeau associé (non daté) | [Flag of Cretan State](https://commons.wikimedia.org/wiki/File:Flag_of_Cretan_State.svg) | pd-shape |
| Crimean Khanate | Q160440 | 1441–1782 | drapeau associé (non daté) | [Flag of the Crimean Khanate (15th century)](https://commons.wikimedia.org/wiki/File:Flag_of_the_Crimean_Khanate_%2815th_century%29.svg) | cc-by-sa-4.0 |
| Crown of Aragon | Q204920 | 1162–1515 | drapeau associé (non daté) | [Sinyal d'Aragón](https://commons.wikimedia.org/wiki/File:Sinyal_d%27Arag%C3%B3n.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Crown of Castile | Q217196 | 1230–1515 | drapeau associé (non daté) | [Royal Banner of the Crown of Castille (15th Century Style)](https://commons.wikimedia.org/wiki/File:Royal_Banner_of_the_Crown_of_Castille_%2815th_Century_Style%29.svg) | cc-by-sa-3.0 |
| Cuban Communists | Q371402 | 1958–1959 | drapeau associé (non daté) | [Flag of the Communist Party of Cuba](https://commons.wikimedia.org/wiki/File:Flag_of_the_Communist_Party_of_Cuba.svg) | pd-shape |
| Cuzco | Q5582862 | 1294–1437 | drapeau associé (non daté) | [Flag of Cusco (2021)](https://commons.wikimedia.org/wiki/File:Flag_of_Cusco_%282021%29.svg) | cc-by-sa-4.0 |
| Cyprus Condominium / Republic of Cyprus | Q229 | 1960–1960 | drapeau daté | [Flag of Cyprus (1960)](https://commons.wikimedia.org/wiki/File:Flag_of_Cyprus_%281960%29.svg) | PD-self |
| Cyprus Condominium / Republic of Cyprus | Q229 | 1960–2006 | drapeau daté | [Flag of Cyprus (1960–2006)](https://commons.wikimedia.org/wiki/File:Flag_of_Cyprus_%281960%E2%80%932006%29.svg) | PD-ineligible |
| Czech Republic | Q213 | 1992–… | drapeau associé (non daté) | [Flag of the Czech Republic](https://commons.wikimedia.org/wiki/File:Flag_of_the_Czech_Republic.svg) | PD-CzechGov |
| Danish Gold Coast | Q770833 | 1658–1849 | drapeau associé (non daté) | [Flag of Denmark](https://commons.wikimedia.org/wiki/File:Flag_of_Denmark.svg) | PD-shape |
| Dauphiné | Q151999 | 1260–1351 | bannière (non datée) | [Banner of the Dauphine of France](https://commons.wikimedia.org/wiki/File:Banner_of_the_Dauphine_of_France.svg) | Cc-by-sa-3.0 |
| Democratic Republic of the Congo | Q974 | 1960–1963 | drapeau daté | [Flag of the Republic of the Congo (Léopoldville) (1960–1963)](https://commons.wikimedia.org/wiki/File:Flag_of_the_Republic_of_the_Congo_%28L%C3%A9opoldville%29_%281960%E2%80%931963%29.svg) | PD-ineligible |
| Democratic Republic of the Congo | Q974 | 1963–1966 | drapeau daté | [Flag of the Republic of the Congo (Léopoldville) (1963–1966)](https://commons.wikimedia.org/wiki/File:Flag_of_the_Republic_of_the_Congo_%28L%C3%A9opoldville%29_%281963%E2%80%931966%29.svg) | PD-ineligible |
| Democratic Republic of the Congo | Q974 | 1966–1971 | drapeau daté | [Flag of the Democratic Republic of the Congo (1966–1971)](https://commons.wikimedia.org/wiki/File:Flag_of_the_Democratic_Republic_of_the_Congo_%281966%E2%80%931971%29.svg) | PD-ineligible |
| Democratic Republic of the Congo | Q974 | 1971–1997 | drapeau daté | [Flag of Zaire (1971–1997)](https://commons.wikimedia.org/wiki/File:Flag_of_Zaire_%281971%E2%80%931997%29.svg) | PD-ineligible |
| Democratic Republic of the Congo | Q974 | 1997–2006 | drapeau daté | [Flag of the Democratic Republic of the Congo (1997–2006)](https://commons.wikimedia.org/wiki/File:Flag_of_the_Democratic_Republic_of_the_Congo_%281997%E2%80%932006%29.svg) | PD-ineligible |
| Democratic Republic of the Congo | Q974 | 2006–… | drapeau daté | [Flag of the Democratic Republic of the Congo](https://commons.wikimedia.org/wiki/File:Flag_of_the_Democratic_Republic_of_the_Congo.svg) | PD-ineligible |
| Democratic Republic of Vietnam | Q172640 | 1955–1976 | drapeau daté | [Flag of North Vietnam (1955–1976)](https://commons.wikimedia.org/wiki/File:Flag_of_North_Vietnam_%281955%E2%80%931976%29.svg) | PD-Vietnam |
| Despotate of Dobruja | Q542165 | 1363–1394 | drapeau associé (non daté) | [Flag of Vicina](https://commons.wikimedia.org/wiki/File:Flag_of_Vicina.svg) | PD-RO-exempt |
| Despotate of Vidin | Q927154 | 1356–1401 | drapeau associé (non daté) | [Flag of Bulgaria (14th century)](https://commons.wikimedia.org/wiki/File:Flag_of_Bulgaria_%2814th_century%29.svg) | cc-by-sa-3.0 |
| Domain of Rhodes / Rhodes | Q43048 | -188–1249 | drapeau associé (non daté) | [Flag of Rhodes Island](https://commons.wikimedia.org/wiki/File:Flag_of_Rhodes_Island.svg) | PD-Greece |
| Duchy of Anhalt | Q16550783 | 1806–1870 | drapeau associé (non daté) | [Flagge Herzogtum Anhalt](https://commons.wikimedia.org/wiki/File:Flagge_Herzogtum_Anhalt.svg) | PD-shape |
| Duchy of Aquitaine | Q7703611 | 990–1439 | drapeau associé (non daté) | [Flag of Aquitaine](https://commons.wikimedia.org/wiki/File:Flag_of_Aquitaine.svg) | PD-OpenClipart |
| Duchy of Athens | Q334714 | 1205–1301 | blason (non daté) — source unique (infobox Wikipédia) | [Arms of the House of de la Roche](https://commons.wikimedia.org/wiki/File:Arms_of_the_House_of_de_la_Roche.svg) | cc-by-sa-4.0 |
| Duchy of Bavaria | Q47261 | 1260–1805 | drapeau associé (non daté) | [Rautenflagge (24 Rauten)](https://commons.wikimedia.org/wiki/File:Rautenflagge_%2824_Rauten%29.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Duchy of Benevento | Q267816 | 577–1084 | blason (non daté) | [Lombard Calvary cross potent (transparent)](https://commons.wikimedia.org/wiki/File:Lombard_Calvary_cross_potent_%28transparent%29.png) | cc-by-sa-4.0 |
| Duchy of Bohemia | Q2162698 | 896–1002 | blason (non daté) | [Přemyslovci erb](https://commons.wikimedia.org/wiki/File:P%C5%99emyslovci_erb.svg) | PD-old |
| Duchy of Brunswick | Q326029 | 1814–1870 | drapeau associé (non daté) | [Flagge Herzogtum Braunschweig](https://commons.wikimedia.org/wiki/File:Flagge_Herzogtum_Braunschweig.svg) | PD-self |
| Duchy of Burgundy | Q4712 | 1003–1481 | drapeau associé (non daté) | [Ancient Flag of Burgundy](https://commons.wikimedia.org/wiki/File:Ancient_Flag_of_Burgundy.svg) | cc-by-sa-3.0 |
| Duchy of Courland | Q156038 | 1734–1793 | drapeau associé (non daté) | [Flag of Courland (state)](https://commons.wikimedia.org/wiki/File:Flag_of_Courland_%28state%29.svg) | PD-self |
| Duchy of Gascony | Q2295939 | 768–1065 | drapeau associé (non daté) | [Gascogne drapeau](https://commons.wikimedia.org/wiki/File:Gascogne_drapeau.svg) | PD-shape |
| Duchy of Głogów | Q684501 | 1250–1313 | blason (non daté) | [Arms of the duchy of Glogow](https://commons.wikimedia.org/wiki/File:Arms_of_the_duchy_of_Glogow.svg) | cc-by-sa-4.0 |
| Duchy of Holstein | Q704288 | 1848–1852 | drapeau associé (non daté) | [Merchant Ensign of Holstein-Gottorp (Lions sinister)](https://commons.wikimedia.org/wiki/File:Merchant_Ensign_of_Holstein-Gottorp_%28Lions_sinister%29.svg) | PD-self |
| Duchy of Jawor | Q561204 | 1274–1313 | blason (non daté) | [POL księstwo jaworskie COA](https://commons.wikimedia.org/wiki/File:POL_ksi%C4%99stwo_jaworskie_COA.svg) | cc-by-sa-2.5 |
| Duchy of Legnica | Q570740 | 1279–1313 | blason (non daté) | [POL księstwo legnickie COA](https://commons.wikimedia.org/wiki/File:POL_ksi%C4%99stwo_legnickie_COA.svg) | cc-by-sa-2.5 |
| Duchy of Lorraine | Q155019 | 1431–1765 | drapeau associé (non daté) | [Flag of Lorraine](https://commons.wikimedia.org/wiki/File:Flag_of_Lorraine.svg) | PD-OpenClipart |
| Duchy of Luxembourg | Q2719360 | 1429–1449 | drapeau associé (non daté) | [Army Colours of Luxembourg (Obverse)](https://commons.wikimedia.org/wiki/File:Army_Colours_of_Luxembourg_%28Obverse%29.svg) | cc-by-sa-3.0 |
| Duchy of Masovia | Q2361927 | 1138–1351 | drapeau associé (non daté) — source unique (infobox Wikipédia) | [Chorągiew księcia mazowieckiego Siemowita](https://commons.wikimedia.org/wiki/File:Chor%C4%85giew_ksi%C4%99cia_mazowieckiego_Siemowita.svg) | cc-by-sa-2.5 |
| Duchy of Milan | Q153529 | 1395–1539 | drapeau associé (non daté) | [Flag of the Duchy of Milan (1450)](https://commons.wikimedia.org/wiki/File:Flag_of_the_Duchy_of_Milan_%281450%29.svg) | PD-user |
| Duchy of Modena and Reggio | Q252580 | 1830–1859 | drapeau daté | [State Flag of the Duchy of Modena and Reggio (1830-1859)](https://commons.wikimedia.org/wiki/File:State_Flag_of_the_Duchy_of_Modena_and_Reggio_%281830-1859%29.svg) | cc-by-sa-4.0 |
| Duchy of Nassau | Q836680 | 1806–1866 | drapeau daté | [Flagge Herzogtum Nassau (1806-1866)](https://commons.wikimedia.org/wiki/File:Flagge_Herzogtum_Nassau_%281806-1866%29.svg) | PD-Flag-Germany |
| Duchy of Parma and Piacenza | Q165040 | 1815–1859 | drapeau associé (non daté) | [Flag of the Duchy of Parma](https://commons.wikimedia.org/wiki/File:Flag_of_the_Duchy_of_Parma.svg) | cc-by-sa-4.0 |
| Duchy of Prussia | Q153091 | 1525–1617 | drapeau associé (non daté) | [Flag of Ducal Prussia](https://commons.wikimedia.org/wiki/File:Flag_of_Ducal_Prussia.svg) | PD-self |
| Duchy of Silesia | Q568638 | 1138–1304 | bannière (non datée) — source unique (infobox Wikipédia) | [Banner of the Duchy of Silesia](https://commons.wikimedia.org/wiki/File:Banner_of_the_Duchy_of_Silesia.svg) | cc-by-sa-3.0 |
| Duchy of Thuringia | Q5311389 | 567–723 | drapeau associé (non daté) | [Grunwald Brunszwik](https://commons.wikimedia.org/wiki/File:Grunwald_Brunszwik.svg) | cc-by-sa-3.0 |
| Duchy of Warsaw | Q152115 | 1807–1813 | drapeau associé (non daté) — source unique (infobox Wikipédia) | [2 Pulk Piechoty Ksiestwa Warszawskiego sztandar](https://commons.wikimedia.org/wiki/File:2_Pulk_Piechoty_Ksiestwa_Warszawskiego_sztandar.jpg) | PD-Polish |
| Durrani Empire | Q467627 | 1747–1825 | drapeau associé (non daté) | [Flag of Herat until 1842](https://commons.wikimedia.org/wiki/File:Flag_of_Herat_until_1842.svg) | PD-shape |
| Dutch Cape Colony / Napoleonic Batavia Republic | Q4807130 | 1652–1805 | drapeau associé (non daté) | [Flag of the Dutch East India Company](https://commons.wikimedia.org/wiki/File:Flag_of_the_Dutch_East_India_Company.svg) | PD-old-100-expired |
| Dutch Gold Coast | Q770776 | 1653–1871 | drapeau associé (non daté) | [Flag of the Dutch West India Company](https://commons.wikimedia.org/wiki/File:Flag_of_the_Dutch_West_India_Company.svg) | PD-self |
| Dutch Republic | Q170072 | 1581–1794 | drapeau associé (non daté) | [Statenvlag](https://commons.wikimedia.org/wiki/File:Statenvlag.svg) | PD-old-100 |
| East Timor | Q574 | 2006–… | drapeau associé (non daté) | [Flag of East Timor](https://commons.wikimedia.org/wiki/File:Flag_of_East_Timor.svg) | PD-shape |
| Eastern Ganga Kingdom | Q250515 | 1056–1351 | blason (non daté) | [Eastern Ganga fanam Chodaganga](https://commons.wikimedia.org/wiki/File:Eastern_Ganga_fanam_Chodaganga.png) | cc-by-sa-4.0 |
| Eastern Göktürks / Western Göktürks | Q205466 | 587–660 | drapeau associé (non daté) | [Flag of the Göktürks Khaganate](https://commons.wikimedia.org/wiki/File:Flag_of_the_G%C3%B6kt%C3%BCrks_Khaganate.svg) | PD-Turkey |
| Eastern Roman Empire | Q12544 | 395–632 | drapeau associé (non daté) — source unique (infobox Wikipédia) | [Byzantine imperial flag, 14th century](https://commons.wikimedia.org/wiki/File:Byzantine_imperial_flag%2C_14th_century.svg) | cc-by-sa-3.0 |
| Electorate of Baden | Q637238 | 1803–1805 | drapeau associé (non daté) | [Banner of Baden (3^2)](https://commons.wikimedia.org/wiki/File:Banner_of_Baden_%283%5E2%29.svg) | PD-self |
| Electorate of Hanover | Q706018 | 1709–1802 | drapeau associé (non daté) | [Flag of Hanover (1692)](https://commons.wikimedia.org/wiki/File:Flag_of_Hanover_%281692%29.svg) | Cc-by-sa-2.5 |
| Electorate of Hesse | Q529605 | 1803–1866 | drapeau associé (non daté) | [Flag of Hesse](https://commons.wikimedia.org/wiki/File:Flag_of_Hesse.svg) | PD-Flag-Germany |
| Electorate of Salzburg | Q646390 | 1803–1805 | drapeau associé (non daté) | [Flag of Salzburg, Vienna, Vorarlberg](https://commons.wikimedia.org/wiki/File:Flag_of_Salzburg%2C_Vienna%2C_Vorarlberg.svg) | PD-AustrianGov |
| Electorate of Saxony | Q156199 | 1356–1805 | drapeau associé (non daté) | [Flag of Electoral Saxony](https://commons.wikimedia.org/wiki/File:Flag_of_Electoral_Saxony.svg) | PD-self |
| Electorate of Trier | Q1794352 | 1333–1618 | drapeau associé (non daté) | [Red St George's Cross](https://commons.wikimedia.org/wiki/File:Red_St_George%27s_Cross.svg) | PD-shape |
| Electorate of Württemberg | Q2172530 | 1803–1805 | blason (non daté) | [Coat of arms of the Electorate of Württemberg](https://commons.wikimedia.org/wiki/File:Coat_of_arms_of_the_Electorate_of_W%C3%BCrttemberg.svg) | cc-by-sa-3.0 |
| Emirate of Afghanistan | Q1335260 | 1909–1926 | drapeau daté | [Flag of Afghanistan (1909–1926)](https://commons.wikimedia.org/wiki/File:Flag_of_Afghanistan_%281909%E2%80%931926%29.svg) | PD-user |
| Empire of Brazil | Q217230 | 1822–1822 | drapeau daté | [Flag of the Kingdom of Brazil (18 september - 1 december 1822)](https://commons.wikimedia.org/wiki/File:Flag_of_the_Kingdom_of_Brazil_%2818_september_-_1_december_1822%29.svg) | PD-BrazilGov |
| Empire of Brazil | Q217230 | 1822–1853 | drapeau daté | [Flag of Brazil (1822–1853)](https://commons.wikimedia.org/wiki/File:Flag_of_Brazil_%281822%E2%80%931853%29.svg) | PD-BrazilGov |
| Empire of Brazil | Q217230 | 1853–1889 | drapeau daté | [Flag of Brazil (1853-1889)](https://commons.wikimedia.org/wiki/File:Flag_of_Brazil_%281853-1889%29.svg) | PD-BrazilGov |
| Empire of China | Q175379 | 1915–1916 | drapeau daté | [Flag of the Empire of China (1915–1916)](https://commons.wikimedia.org/wiki/File:Flag_of_the_Empire_of_China_%281915%E2%80%931916%29.svg) | PD-shape |
| Empire of Japan | Q188712 | 1870–1999 | drapeau daté | [Flag of Japan (1870–1999)](https://commons.wikimedia.org/wiki/File:Flag_of_Japan_%281870%E2%80%931999%29.svg) | PD-shape |
| Empire of Trebizond | Q178913 | 1204–1462 | bannière (non datée) | [Banner of the Empire of Trebizond](https://commons.wikimedia.org/wiki/File:Banner_of_the_Empire_of_Trebizond.svg) | PD-Turkey |
| Equatorial Guinea | Q983 | 1973–1979 | drapeau daté | [Flag of Equatorial Guinea (1973–1979)](https://commons.wikimedia.org/wiki/File:Flag_of_Equatorial_Guinea_%281973%E2%80%931979%29.svg) | cc-by-sa-3.0 |
| Ethiopia | Q115 | 1897–1974 | drapeau daté | [Flag of Ethiopia (1897–1974)](https://commons.wikimedia.org/wiki/File:Flag_of_Ethiopia_%281897%E2%80%931974%29.svg) | PD-Ethiopia |
| Ethiopia | Q115 | 1975–1987 | drapeau daté | [Flag of Ethiopia (1975–1987)](https://commons.wikimedia.org/wiki/File:Flag_of_Ethiopia_%281975%E2%80%931987%29.svg) | PD-Ethiopia |
| Ethiopia | Q115 | 1987–1991 | drapeau daté | [Flag of Ethiopia (1987–1991)](https://commons.wikimedia.org/wiki/File:Flag_of_Ethiopia_%281987%E2%80%931991%29.svg) | cc-by-sa-3.0 |
| Ethiopia | Q115 | 1991–1996 | drapeau daté | [Flag of Ethiopia (1991–1996)](https://commons.wikimedia.org/wiki/File:Flag_of_Ethiopia_%281991%E2%80%931996%29.svg) | PD-Ethiopia |
| Ethiopian Empire | Q207521 | 1897–1974 | drapeau daté | [Flag of Ethiopia (1897–1974)](https://commons.wikimedia.org/wiki/File:Flag_of_Ethiopia_%281897%E2%80%931974%29.svg) | PD-Ethiopia |
| Federal League | Q2625228 | 1814–1819 | drapeau associé (non daté) | [Flag of Artigas](https://commons.wikimedia.org/wiki/File:Flag_of_Artigas.svg) | PD-self |
| Federal Republic of Germany | Q713750 | 1949–1959 | drapeau daté | [Flag of East Germany (1949–1959), Flag of West Germany (1949–1990), Flag of Germany (1990–1996)](https://commons.wikimedia.org/wiki/File:Flag_of_East_Germany_%281949%E2%80%931959%29%2C_Flag_of_West_Germany_%281949%E2%80%931990%29%2C_Flag_of_Germany_%281990%E2%80%931996%29.svg) | PD-retouched-user |
| Federated Republic of Germany | Q183 | 1949–… | drapeau daté | [Flag of Germany](https://commons.wikimedia.org/wiki/File:Flag_of_Germany.svg) | PD-simple |
| Federation of Malaya | Q1479726 | 1950–1963 | drapeau daté | [Flag of Malaya (1950–1963)](https://commons.wikimedia.org/wiki/File:Flag_of_Malaya_%281950%E2%80%931963%29.svg) | cc-by-sa-2.5 |
| First French Empire | Q71084 | 1805–1814 | drapeau associé (non daté) | [Flag of France](https://commons.wikimedia.org/wiki/File:Flag_of_France.svg) | PD-simple |
| First Hellenic Republic | Q528546 | 1822–1978 | drapeau daté | [Flag of Greece (1822-1978)](https://commons.wikimedia.org/wiki/File:Flag_of_Greece_%281822-1978%29.svg) | pd-ineligible |
| First Mexican Empire | Q285658 | 1822–1822 | drapeau associé (non daté) | [Bandera del Primer Imperio Mexicano](https://commons.wikimedia.org/wiki/File:Bandera_del_Primer_Imperio_Mexicano.svg) | PD-Coa-Mexico |
| First Spanish Republic | Q497777 | 1873–1874 | drapeau daté | [Flag of Spain (1873–1874)](https://commons.wikimedia.org/wiki/File:Flag_of_Spain_%281873%E2%80%931874%29.svg) | cc-by-sa-2.5 |
| Free City of Frankfurt | Q704300 | 1820–1865 | drapeau associé (non daté) | [Flag of the Free City of Frankfurt](https://commons.wikimedia.org/wiki/File:Flag_of_the_Free_City_of_Frankfurt.svg) | PD-self |
| Free City of Hamburg | Q1055 | 1814–1870 | drapeau associé (non daté) | [Flag of Hamburg](https://commons.wikimedia.org/wiki/File:Flag_of_Hamburg.svg) | PD-Flag-Germany |
| Free City of Krakow | Q501303 | 1815–1845 | drapeau associé (non daté) | [Flag of Kraków(2-3)](https://commons.wikimedia.org/wiki/File:Flag_of_Krak%C3%B3w%282-3%29.svg) | pd-shape |
| Free City of Lübeck | Q950240 | 1806–1870 | drapeau associé (non daté) | [Flag of the Free City of Lübeck](https://commons.wikimedia.org/wiki/File:Flag_of_the_Free_City_of_L%C3%BCbeck.svg) | PD-Flag-Germany |
| Free French | Q152582 | 1940–1944 | drapeau daté | [Flag of Free France (1940-1944)](https://commons.wikimedia.org/wiki/File:Flag_of_Free_France_%281940-1944%29.svg) | PD-self |
| Free Orange State | Q218023 | 1854–1899 | drapeau associé (non daté) | [Flag of the Orange Free State](https://commons.wikimedia.org/wiki/File:Flag_of_the_Orange_Free_State.svg) | PD-self |
| Freetown Colony | Q3780 | 1788–1796 | drapeau associé (non daté) | [Flag of Freetown, Sierra Leone](https://commons.wikimedia.org/wiki/File:Flag_of_Freetown%2C_Sierra_Leone.png) | cc-zero |
| French Algeria | Q218272 | 1830–1847 | drapeau associé (non daté) | [Flag of France](https://commons.wikimedia.org/wiki/File:Flag_of_France.svg) | PD-simple |
| French Colony of Guiana | Q3769 | 1791–1791 | blason (non daté) — source unique (infobox Wikipédia) | [Coat of arms of French Guiana, according to the original displayed at the Museum Franconie, at Cayenne](https://commons.wikimedia.org/wiki/File:Coat_of_arms_of_French_Guiana%2C_according_to_the_original_displayed_at_the_Museum_Franconie%2C_at_Cayenne.svg) | cc-by-sa-4.0 |
| French First Republic | Q58296 | 1792–1794 | drapeau associé (non daté) | [Flag of France](https://commons.wikimedia.org/wiki/File:Flag_of_France.svg) | PD-simple |
| French Fourth Republic | Q69829 | 1945–1957 | drapeau associé (non daté) | [Flag of France](https://commons.wikimedia.org/wiki/File:Flag_of_France.svg) | PD-simple |
| French Mandate for Syria and Lebanon | Q139708 | 1920–1945 | drapeau associé (non daté) | [Flag of Syria French mandate](https://commons.wikimedia.org/wiki/File:Flag_of_Syria_French_mandate.svg) | PD-user |
| French Second Republic | Q58326 | 1848–1851 | drapeau associé (non daté) | [Flag of France](https://commons.wikimedia.org/wiki/File:Flag_of_France.svg) | PD-simple |
| Funj Sultanate | Q1475713 | 1504–1820 | blason (non daté) | [Royal Funj "wasm" (branding mark)](https://commons.wikimedia.org/wiki/File:Royal_Funj_%22wasm%22_%28branding_mark%29.png) | cc-by-sa-4.0 |
| Gabon | Q1000 | 1959–1960 | drapeau daté | [Flag of Gabon (1959–1960)](https://commons.wikimedia.org/wiki/File:Flag_of_Gabon_%281959%E2%80%931960%29.svg) | PD-self |
| Galicia-Volhynia / Halych-Volhynia occupation / Principality of Galicia-Volhynia | Q239502 | 1056–1351 | drapeau associé (non daté) — source unique (infobox Wikipédia) | [Alex K Halych-Volhynia-flag](https://commons.wikimedia.org/wiki/File:Alex_K_Halych-Volhynia-flag.svg) | PD-self |
| German Confederation | Q151624 | 1815–1866 | drapeau associé (non daté) | [War ensign of the German Empire Navy 1848-1852](https://commons.wikimedia.org/wiki/File:War_ensign_of_the_German_Empire_Navy_1848-1852.svg) | PD-GermanGov |
| German Democratic Republic | Q16957 | 1949–1959 | drapeau daté | [Flag of Germany](https://commons.wikimedia.org/wiki/File:Flag_of_Germany.svg) | PD-simple |
| German Democratic Republic | Q16957 | 1959–… | drapeau daté | [Flag of the German Democratic Republic](https://commons.wikimedia.org/wiki/File:Flag_of_the_German_Democratic_Republic.svg) | PD-Flag-Germany |
| German Empire | Q43287 | 1867–1918 | drapeau daté | [Flag of Germany (1867–1918)](https://commons.wikimedia.org/wiki/File:Flag_of_Germany_%281867%E2%80%931918%29.svg) | PD-shape |
| Ghana | Q117 | 1958–1961 | drapeau daté | [Flag of the Union of African States (1958-1961)](https://commons.wikimedia.org/wiki/File:Flag_of_the_Union_of_African_States_%281958-1961%29.svg) | PD-self |
| Ghana | Q117 | 1961–1962 | drapeau daté | [Flag of the Union of African States (1961–1962)](https://commons.wikimedia.org/wiki/File:Flag_of_the_Union_of_African_States_%281961%E2%80%931962%29.svg) | PD-self |
| Ghana | Q117 | 1964–1966 | drapeau daté | [Flag of Ghana (1964–1966)](https://commons.wikimedia.org/wiki/File:Flag_of_Ghana_%281964%E2%80%931966%29.svg) | PD-user-en |
| Giudicato of Arborea | Q1241847 | 866–1419 | drapeau associé (non daté) | [Flag of the Giudicato of Arborea](https://commons.wikimedia.org/wiki/File:Flag_of_the_Giudicato_of_Arborea.svg) | PD-self |
| Giudicato of Cagliari | Q2297073 | 866–1187 | blason (non daté) — source unique (infobox Wikipédia) | [Coat of arms of Judicate of Cagliari](https://commons.wikimedia.org/wiki/File:Coat_of_arms_of_Judicate_of_Cagliari.svg) | cc-by-sa-4.0 |
| Giudicato of Logudoro | Q1761381 | 866–1258 | blason (non daté) | [Torre Merlata del Giudicato di Torres](https://commons.wikimedia.org/wiki/File:Torre_Merlata_del_Giudicato_di_Torres.svg) | PD-self |
| Goguryeo | Q28370 | -36–681 | drapeau associé (non daté) | [Military Flag of Goguryeo.svg (Tonggu No. 12)](https://commons.wikimedia.org/wiki/File:Military_Flag_of_Goguryeo.svg_%28Tonggu_No._12%29.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Golconda Sultanate | Q1148042 | 1518–1686 | drapeau associé (non daté) | [Qutbshahi Flag](https://commons.wikimedia.org/wiki/File:Qutbshahi_Flag.svg) | PD-ineligible |
| Goryeo | Q28208 | 918–1391 | drapeau associé (non daté) | [Royal flag of Goryeo (Bong-gi)](https://commons.wikimedia.org/wiki/File:Royal_flag_of_Goryeo_%28Bong-gi%29.svg) | PD-old-100 |
| Gran Colombia | Q199821 | 1819–1830 | drapeau associé (non daté) | [Flag of Gran Colombia](https://commons.wikimedia.org/wiki/File:Flag_of_Gran_Colombia.svg) | cc-by-sa-3.0 |
| Granadine Confederation | Q1141215 | 1858–1862 | drapeau associé (non daté) | [Flag of New Granada](https://commons.wikimedia.org/wiki/File:Flag_of_New_Granada.svg) | PD-self |
| Grand Duchy of Berg | Q249428 | 1806–1808 | drapeau daté | [Flag of the Grand Duchy of Berg (1806-1808)](https://commons.wikimedia.org/wiki/File:Flag_of_the_Grand_Duchy_of_Berg_%281806-1808%29.svg) | PD-self |
| Grand Duchy of Lithuania | Q49683 | 1220–1449 | drapeau associé (non daté) | [Royal banner of the Grand Duchy of Lithuania](https://commons.wikimedia.org/wiki/File:Royal_banner_of_the_Grand_Duchy_of_Lithuania.svg) | cc-zero |
| Grand Duchy of Saxe-Weimar-Eisenach | Q155570 | 1813–1897 | drapeau daté | [Flagge Großherzogtum Sachsen-Weimar-Eisenach (1813-1897)](https://commons.wikimedia.org/wiki/File:Flagge_Gro%C3%9Fherzogtum_Sachsen-Weimar-Eisenach_%281813-1897%29.svg) | PD-Flag-Germany |
| Grand Duchy of Tuscany | Q154849 | 1797–1848 | drapeau associé (non daté) | [Flag of the Grand Duchy of Tuscany with Great Coat of arms](https://commons.wikimedia.org/wiki/File:Flag_of_the_Grand_Duchy_of_Tuscany_with_Great_Coat_of_arms.svg) | cc-by-sa-4.0 |
| Grand Duchy of Würzburg | Q698089 | 1806–1814 | drapeau associé (non daté) | [Flag of the Grandduchy of Wurzburg](https://commons.wikimedia.org/wiki/File:Flag_of_the_Grandduchy_of_Wurzburg.svg) | PD-self |
| Grand Principality of Moscow | Q170770 | 1294–1546 | sceau (non daté) | [Seal of Ivan 3 (reverse)](https://commons.wikimedia.org/wiki/File:Seal_of_Ivan_3_%28reverse%29.svg) | PD-RU-exempt |
| Grand Principality of Serbia | Q1311990 | 1094–1168 | sceau (non daté) | [Seal of Stefan Nemanja](https://commons.wikimedia.org/wiki/File:Seal_of_Stefan_Nemanja.svg) | cc-zero |
| Greek junta | Q504081 | 1970–1975 | drapeau daté | [Flag of Greece (1970–1975)](https://commons.wikimedia.org/wiki/File:Flag_of_Greece_%281970%E2%80%931975%29.svg) | PD-shape |
| Grenada | Q769 | 1967–1974 | drapeau daté | [Flag of Grenada (1967–1974)](https://commons.wikimedia.org/wiki/File:Flag_of_Grenada_%281967%E2%80%931974%29.svg) | PD-retouched-user |
| Guyana | Q734 | 1966–… | drapeau associé (non daté) | [Flag of Guyana](https://commons.wikimedia.org/wiki/File:Flag_of_Guyana.svg) | PD-shape |
| Göktürk Khaganate | Q15146034 | 551–586 | drapeau associé (non daté) | [Flag of the Göktürks Khaganate](https://commons.wikimedia.org/wiki/File:Flag_of_the_G%C3%B6kt%C3%BCrks_Khaganate.svg) | PD-Turkey |
| Hanthawaddy Kingdom | Q1572529 | 1287–1546 | drapeau associé (non daté) | [Golden Hintar flag of Burma](https://commons.wikimedia.org/wiki/File:Golden_Hintar_flag_of_Burma.svg) | Cc-by-sa-3.0 |
| Haudenosaunee | Q68518 | 1450–1782 | drapeau associé (non daté) | [Flag of the Iroquois Confederacy](https://commons.wikimedia.org/wiki/File:Flag_of_the_Iroquois_Confederacy.svg) | PD-flag |
| Helvetic Republic | Q206696 | 1798–1814 | drapeau associé (non daté) | [Flag of the Helvetic Republic (French)](https://commons.wikimedia.org/wiki/File:Flag_of_the_Helvetic_Republic_%28French%29.svg) | PD-self |
| Holy Roman Empire / Holy Roman Empire Minor States | Q12548 | 1430–1806 | drapeau daté | [Banner of the Holy Roman Emperor with haloes (1430-1806)](https://commons.wikimedia.org/wiki/File:Banner_of_the_Holy_Roman_Emperor_with_haloes_%281430-1806%29.svg) | cc-by-sa-3.0 |
| Honduras | Q783 | 1839–1866 | drapeau daté | [Flag of Honduras (1839-1866)](https://commons.wikimedia.org/wiki/File:Flag_of_Honduras_%281839-1866%29.svg) | PD-shape |
| Honduras | Q783 | 1866–1898 | drapeau daté | [Flag of Honduras (1866-1898)](https://commons.wikimedia.org/wiki/File:Flag_of_Honduras_%281866-1898%29.svg) | PD-self |
| Honduras | Q783 | 1949–2022 | drapeau daté | [Flag of Honduras (1949–2022, 2026–present)](https://commons.wikimedia.org/wiki/File:Flag_of_Honduras_%281949%E2%80%932022%2C_2026%E2%80%93present%29.svg) | PD-ineligible |
| Honduras | Q783 | 2022–2026 | drapeau daté | [Flag of Honduras (2022–2026)](https://commons.wikimedia.org/wiki/File:Flag_of_Honduras_%282022%E2%80%932026%29.svg) | PD-shape |
| Hotaki Dynasty | Q627449 | 1709–1737 | drapeau associé (non daté) | [Black flag](https://commons.wikimedia.org/wiki/File:Black_flag.svg) | PD-shape |
| House of Ascania | Q168352 | 1260–1486 | blason (non daté) — source unique (infobox Wikipédia) | [Arms of the house of Ascania (ancient)](https://commons.wikimedia.org/wiki/File:Arms_of_the_house_of_Ascania_%28ancient%29.svg) | cc-by-sa-4.0 |
| House of Bourbon | Q58389 | 1333–1594 | blason (non daté) | [Grand Royal Coat of Arms of France](https://commons.wikimedia.org/wiki/File:Grand_Royal_Coat_of_Arms_of_France.svg) | cc-by-sa-3.0 |
| House of Luxembourg | Q122293 | 1260–1414 | blason (non daté) — source unique (infobox Wikipédia) | [COA Luxembourg with crest](https://commons.wikimedia.org/wiki/File:COA_Luxembourg_with_crest.svg) | cc-by-sa-4.0 |
| House of Oldenburg | Q155594 | 1450–1458 | blason (non daté) — source unique (infobox Wikipédia) | [Arms of the County of Oldenburg](https://commons.wikimedia.org/wiki/File:Arms_of_the_County_of_Oldenburg.svg) | cc-by-sa-3.0 |
| House of Savoy | Q200229 | 1564–1719 | blason (non daté) | [Lesser coat of arms of the Kingdom of Italy (1890) (2)](https://commons.wikimedia.org/wiki/File:Lesser_coat_of_arms_of_the_Kingdom_of_Italy_%281890%29_%282%29.svg) | cc-by-sa-4.0 |
| House of Valois-Anjou | Q1716871 | 1363–1486 | blason (non daté) — source unique (infobox Wikipédia) | [Arms of Hercule dAnjou](https://commons.wikimedia.org/wiki/File:Arms_of_Hercule_dAnjou.svg) | cc-by-sa-4.0 |
| Hungarian People's Republic | Q16410 | 1949–1956 | drapeau daté | [Flag of Hungary (1949-1956)](https://commons.wikimedia.org/wiki/File:Flag_of_Hungary_%281949-1956%29.svg) | PD-Hungary |
| Hungarian People's Republic | Q16410 | 1956–1957 | drapeau daté | [Flag of Hungary (1946-1949, 1956-1957)](https://commons.wikimedia.org/wiki/File:Flag_of_Hungary_%281946-1949%2C_1956-1957%29.svg) | PD-Hungary |
| Hungarian Republic | Q28 | 1918–1919 | drapeau daté | [Flag of Hungary (1918–1919)](https://commons.wikimedia.org/wiki/File:Flag_of_Hungary_%281918%E2%80%931919%29.svg) | PD-Hungary |
| Hungarian Republic | Q28 | 1919–1919 | drapeau daté | [Flag of Hungary (1919)](https://commons.wikimedia.org/wiki/File:Flag_of_Hungary_%281919%29.svg) | PD-Hungary |
| Hungarian Republic | Q28 | 1919–1946 | drapeau daté | [Flag of Hungary (1915-1918, 1919-1946)](https://commons.wikimedia.org/wiki/File:Flag_of_Hungary_%281915-1918%2C_1919-1946%29.svg) | PD-Hungary |
| Iberian Union | Q377350 | 1580–1639 | drapeau associé (non daté) | [Estandarte real de Felipe II](https://commons.wikimedia.org/wiki/File:Estandarte_real_de_Felipe_II.png) | Cc-by-sa-3.0 |
| Icelandic Commonwealth | Q62389 | 930–1271 | drapeau associé (non daté) | [Flag of The Icelandic Commonwealth](https://commons.wikimedia.org/wiki/File:Flag_of_The_Icelandic_Commonwealth.svg) | cc-by-sa-4.0 |
| Ilkhanate | Q178084 | 1294–1343 | drapeau associé (non daté) | [Flag of Ilkhanate](https://commons.wikimedia.org/wiki/File:Flag_of_Ilkhanate.svg) | PD-user-en |
| Imamate of Oman | Q2342282 | 1913–1919 | drapeau associé (non daté) | [Flag of The Imamate of Oman](https://commons.wikimedia.org/wiki/File:Flag_of_The_Imamate_of_Oman.svg) | PD-self |
| Imamate of Yemen | Q1042069 | 1814–1872 | blason (non daté) | [Coat of arms of the kingdom of Yemen (1956-1962)](https://commons.wikimedia.org/wiki/File:Coat_of_arms_of_the_kingdom_of_Yemen_%281956-1962%29.svg) | cc-by-sa-4.0 |
| Inca Empire | Q28573 | 1438–1571 | drapeau associé (non daté) | [Banner of the Inca Empire](https://commons.wikimedia.org/wiki/File:Banner_of_the_Inca_Empire.svg) | cc-by-sa-2.5 |
| Independent State of Croatia | Q153128 | 1941–1945 | drapeau daté | [Flag of Croatia (1941–1945)](https://commons.wikimedia.org/wiki/File:Flag_of_Croatia_%281941%E2%80%931945%29.svg) | PD-user-en |
| Iraqi Republic / Republic of Iraq | Q796 | 1959–1963 | drapeau daté | [Flag of Iraq (1959–1963)](https://commons.wikimedia.org/wiki/File:Flag_of_Iraq_%281959%E2%80%931963%29.svg) | PD-Iraq |
| Iraqi Republic / Republic of Iraq | Q796 | 1963–1991 | drapeau daté | [Flag of Iraq (1963–1991)](https://commons.wikimedia.org/wiki/File:Flag_of_Iraq_%281963%E2%80%931991%29.svg) | PD-Iraq |
| Iraqi Republic / Republic of Iraq | Q796 | 1991–2004 | drapeau daté | [Flag of Iraq (1991–2004)](https://commons.wikimedia.org/wiki/File:Flag_of_Iraq_%281991%E2%80%932004%29.svg) | PD-Iraq |
| Iraqi Republic / Republic of Iraq | Q796 | 2004–2008 | drapeau daté | [Flag of Iraq (2004–2008)](https://commons.wikimedia.org/wiki/File:Flag_of_Iraq_%282004%E2%80%932008%29.svg) | PD-Iraq |
| Irish Catholic Confederation | Q1407718 | 1642–1652 | drapeau associé (non daté) | [Green harp flag of Ireland](https://commons.wikimedia.org/wiki/File:Green_harp_flag_of_Ireland.svg) | cc-by-sa-3.0 |
| Irish Free State | Q31747 | 1922–1936 | drapeau associé (non daté) | [Flag of Ireland](https://commons.wikimedia.org/wiki/File:Flag_of_Ireland.svg) | PD-IrishGov |
| Islamic Republic of Iran | Q794 | 1964–1980 | drapeau daté | [State flag of Iran (1964–1980)](https://commons.wikimedia.org/wiki/File:State_flag_of_Iran_%281964%E2%80%931980%29.svg) | PD-Iran |
| Isle of Man | Q9676 | 1344–1401 | drapeau associé (non daté) | [Flag of the Isle of Man](https://commons.wikimedia.org/wiki/File:Flag_of_the_Isle_of_Man.svg) | PD-OpenClipart |
| Italian Africa | Q926295 | 1861–1946 | drapeau daté | [Flag of Italy (1861–1946)](https://commons.wikimedia.org/wiki/File:Flag_of_Italy_%281861%E2%80%931946%29.svg) | PD-user |
| Kamerun | Q668294 | 1868–1870 | drapeau associé (non daté) | [Flag of Deutsch-Kamerun](https://commons.wikimedia.org/wiki/File:Flag_of_Deutsch-Kamerun.svg) | PD-GermanGov |
| Kashmir and Jammu | Q2571484 | 1936–1953 | drapeau daté | [Flag of Jammu and Kashmir (1936-1953)](https://commons.wikimedia.org/wiki/File:Flag_of_Jammu_and_Kashmir_%281936-1953%29.svg) | PD-India |
| Kazakh Khanate | Q1433867 | 1465–1846 | drapeau associé (non daté) | [Flag of the Kazakh Khanate](https://commons.wikimedia.org/wiki/File:Flag_of_the_Kazakh_Khanate.svg) | PD-self |
| Kazakhstan | Q232 | 1991–… | drapeau associé (non daté) | [Flag of Kazakhstan](https://commons.wikimedia.org/wiki/File:Flag_of_Kazakhstan.svg) | PD-KZ-exempt |
| Kenmu Restoration | Q826021 | 1333–1335 | sceau (non daté) | [Imperial Seal of Japan](https://commons.wikimedia.org/wiki/File:Imperial_Seal_of_Japan.svg) | PD-Japan-exempt |
| Khanate of Bukhara | Q577668 | 1516–1784 | drapeau associé (non daté) | [War flag of Khanate of Bukhara](https://commons.wikimedia.org/wiki/File:War_flag_of_Khanate_of_Bukhara.svg) | cc-zero |
| Khanate of Kokand | Q696241 | 1709–1875 | drapeau associé (non daté) | [Banner of the Kokand Khans](https://commons.wikimedia.org/wiki/File:Banner_of_the_Kokand_Khans.svg) | PD-ineligible |
| Khedivate of Egypt | Q127861 | 1882–1922 | drapeau daté | [Flag of Egypt (1882–1922)](https://commons.wikimedia.org/wiki/File:Flag_of_Egypt_%281882%E2%80%931922%29.svg) | PD-self |
| Kingdom of Afghanistan | Q1138904 | 1931–1973 | drapeau daté | [Flag of Afghanistan (1931–1973)](https://commons.wikimedia.org/wiki/File:Flag_of_Afghanistan_%281931%E2%80%931973%29.svg) | PD-Afghanistan |
| Kingdom of Arles | Q3271735 | 933–1384 | blason (non daté) | [Armes du Royaume d'Arles](https://commons.wikimedia.org/wiki/File:Armes_du_Royaume_d%27Arles.svg) | cc-by-sa-4.0 |
| Kingdom of Bavaria | Q154195 | 1806–1870 | drapeau associé (non daté) | [Flag of Bavaria (striped)](https://commons.wikimedia.org/wiki/File:Flag_of_Bavaria_%28striped%29.svg) | PD-Flag-Germany |
| Kingdom of Bohemia | Q42585 | 1198–1528 | drapeau associé (non daté) | [Flag of Bohemia](https://commons.wikimedia.org/wiki/File:Flag_of_Bohemia.svg) | PD-self |
| Kingdom of Bulungan | Q3503548 | 1731–1747 | drapeau associé (non daté) | [Flag of Bulungan](https://commons.wikimedia.org/wiki/File:Flag_of_Bulungan.svg) | PD-shape |
| Kingdom of Castile | Q179293 | 961–1229 | drapeau associé (non daté) | [Royal Banner of the Kingdom of Castile](https://commons.wikimedia.org/wiki/File:Royal_Banner_of_the_Kingdom_of_Castile.svg) | cc-by-sa-3.0 |
| Kingdom of Croatia | Q858841 | 925–1098 | blason (non daté) — source unique (infobox Wikipédia) | [Crown of Zvonimir (Croatia)](https://commons.wikimedia.org/wiki/File:Crown_of_Zvonimir_%28Croatia%29.svg) | cc-by-sa-3.0 |
| Kingdom of Cyprus | Q213638 | 1192–1488 | drapeau associé (non daté) | [Royal banner of Janus of Cyprus](https://commons.wikimedia.org/wiki/File:Royal_banner_of_Janus_of_Cyprus.svg) | cc-zero |
| Kingdom of Denmark | Q756617 | 936–1406 | drapeau associé (non daté) | [Flag of Denmark](https://commons.wikimedia.org/wiki/File:Flag_of_Denmark.svg) | PD-shape |
| Kingdom of Egypt | Q124943 | 1922–1958 | drapeau daté | [Flag of Egypt (1922-1958)](https://commons.wikimedia.org/wiki/File:Flag_of_Egypt_%281922-1958%29.svg) | PD-user |
| Kingdom of England | Q179876 | 927–1706 | drapeau associé (non daté) | [Flag of England](https://commons.wikimedia.org/wiki/File:Flag_of_England.svg) | PD-shape |
| Kingdom of Etruria | Q223793 | 1801–1806 | blason (non daté) | [Great Royal Coat of Arms of Etruria](https://commons.wikimedia.org/wiki/File:Great_Royal_Coat_of_Arms_of_Etruria.svg) | cc-by-sa-3.0 |
| Kingdom of Fiji | Q17515160 | 1871–1874 | drapeau daté | [Flag of the Kingdom of Fiji (1871-1874)](https://commons.wikimedia.org/wiki/File:Flag_of_the_Kingdom_of_Fiji_%281871-1874%29.svg) | PD-ineligible |
| Kingdom of Galicia | Q303421 | 910–1125 | drapeau associé (non daté) — source unique (infobox Wikipédia) | [Bandeira Histórica Galega do Escudo de Armas do Reino da Galiza](https://commons.wikimedia.org/wiki/File:Bandeira_Hist%C3%B3rica_Galega_do_Escudo_de_Armas_do_Reino_da_Galiza.svg) | PD-SpanishGov |
| Kingdom of Greece | Q209065 | 1945–1966 | drapeau associé (non daté) | [State Flag of Greece (1863-1924 and 1935-1973)](https://commons.wikimedia.org/wiki/File:State_Flag_of_Greece_%281863-1924_and_1935-1973%29.svg) | PD-self |
| Kingdom of Gwynedd | Q816814 | 540–1284 | drapeau associé (non daté) | [Flag of Gwynedd](https://commons.wikimedia.org/wiki/File:Flag_of_Gwynedd.svg) | cc-by-sa-2.5 |
| Kingdom of Hanover | Q164079 | 1803–1865 | drapeau associé (non daté) | [Flag of Hanover 1837-1866](https://commons.wikimedia.org/wiki/File:Flag_of_Hanover_1837-1866.svg) | Cc-by-sa-2.5 |
| Kingdom of Hejaz | Q956357 | 1916–1925 | drapeau associé (non daté) | [Flag of Hejaz (1917)](https://commons.wikimedia.org/wiki/File:Flag_of_Hejaz_%281917%29.svg) | PD-user-en |
| Kingdom of Hungary | Q171150 | 1000–1038 | drapeau daté | [Flag of Stephen I of Hungary](https://commons.wikimedia.org/wiki/File:Flag_of_Stephen_I_of_Hungary.svg) | cc-zero |
| Kingdom of Hungary | Q171150 | 1301–1382 | drapeau daté | [Flag of Hungary (1301-1382)](https://commons.wikimedia.org/wiki/File:Flag_of_Hungary_%281301-1382%29.svg) | PD-self |
| Kingdom of Iceland | Q62567 | 1918–1944 | drapeau daté | [Flag of Iceland (1918–1944)](https://commons.wikimedia.org/wiki/File:Flag_of_Iceland_%281918%E2%80%931944%29.svg) | PD-shape |
| Kingdom of Iraq | Q149805 | 1924–1959 | drapeau daté | [Flag of Iraq (1924–1959)](https://commons.wikimedia.org/wiki/File:Flag_of_Iraq_%281924%E2%80%931959%29.svg) | PD-Iraq |
| Kingdom of Jerusalem | Q55502 | 1099–1293 | blason (non daté) — source unique (infobox Wikipédia) | [Arms of the Kingdom of Jerusalem](https://commons.wikimedia.org/wiki/File:Arms_of_the_Kingdom_of_Jerusalem.svg) | cc-by-sa-3.0 |
| Kingdom of Kakheti | Q1209822 | 1465–1762 | drapeau associé (non daté) | [Flag of Kingdom of Kakheti](https://commons.wikimedia.org/wiki/File:Flag_of_Kingdom_of_Kakheti.svg) | cc-zero |
| Kingdom of Kartli | Q195972 | 1463–1705 | blason (non daté) — source unique (infobox Wikipédia) | [Coat of arms of Kartli Georgia](https://commons.wikimedia.org/wiki/File:Coat_of_arms_of_Kartli_Georgia.png) | PD-user-w |
| Kingdom of Kongo | Q796583 | 1440–1669 | drapeau associé (non daté) | [Flag of the Kingdom of Kongo according to Giovanni Cavazzi da Montecuccolo](https://commons.wikimedia.org/wiki/File:Flag_of_the_Kingdom_of_Kongo_according_to_Giovanni_Cavazzi_da_Montecuccolo.svg) | PD-ineligible |
| Kingdom of Laos | Q870055 | 1952–1975 | drapeau daté | [Flag of Laos (1952–1975)](https://commons.wikimedia.org/wiki/File:Flag_of_Laos_%281952%E2%80%931975%29.svg) | PD-self |
| Kingdom of Libya | Q31454 | 1951–1968 | drapeau associé (non daté) | [Flag of Libya](https://commons.wikimedia.org/wiki/File:Flag_of_Libya.svg) | PD-Libya |
| Kingdom of Morgannwg | Q13131807 | 540–1055 | drapeau associé (non daté) | [Glamorgan Flag](https://commons.wikimedia.org/wiki/File:Glamorgan_Flag.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Kingdom of Mysore | Q266923 | 1572–1799 | drapeau associé (non daté) | [Flag of Kingdom of Mysore](https://commons.wikimedia.org/wiki/File:Flag_of_Kingdom_of_Mysore.svg) | cc-zero |
| Kingdom of Naples | Q173065 | 1282–1501 | drapeau associé (non daté) | [Bandera de Nápoles - Trastámara](https://commons.wikimedia.org/wiki/File:Bandera_de_N%C3%A1poles_-_Trast%C3%A1mara.svg) | PD-self |
| Kingdom of Naples (Napoleonic) | Q48779892 | 1762–1814 | drapeau associé (non daté) | [Flag of the Kingdom of Naples (1811)](https://commons.wikimedia.org/wiki/File:Flag_of_the_Kingdom_of_Naples_%281811%29.svg) | PD-self |
| Kingdom of Northumbria | Q107299 | 612–926 | drapeau associé (non daté) | [Flag of Northumbria](https://commons.wikimedia.org/wiki/File:Flag_of_Northumbria.svg) | PD-shape |
| Kingdom of Poland | Q577867 | 962–1449 | drapeau associé (non daté) | [Flag of the Kingdom of Poland](https://commons.wikimedia.org/wiki/File:Flag_of_the_Kingdom_of_Poland.svg) | PD-self |
| Kingdom of Portugal | Q45670 | 1143–1185 | drapeau daté | [PortugueseFlag1143](https://commons.wikimedia.org/wiki/File:PortugueseFlag1143.svg) | cc-by-sa-4.0 |
| Kingdom of Portugal | Q45670 | 1185–1248 | drapeau daté | [PortugueseFlag1185](https://commons.wikimedia.org/wiki/File:PortugueseFlag1185.svg) | cc-by-sa-4.0 |
| Kingdom of Portugal | Q45670 | 1248–1385 | drapeau daté | [Flag of the Kingdom of Portugal (1248–1385)](https://commons.wikimedia.org/wiki/File:Flag_of_the_Kingdom_of_Portugal_%281248%E2%80%931385%29.svg) | cc-by-sa-4.0 |
| Kingdom of Portugal | Q45670 | 1385–1485 | drapeau daté | [Flag of the Kingdom of Portugal (1385–1485)](https://commons.wikimedia.org/wiki/File:Flag_of_the_Kingdom_of_Portugal_%281385%E2%80%931485%29.svg) | cc-by-sa-4.0 |
| Kingdom of Portugal | Q45670 | 1495–1521 | drapeau daté | [Flag of Portugal (1495)](https://commons.wikimedia.org/wiki/File:Flag_of_Portugal_%281495%29.svg) | PD-self |
| Kingdom of Portugal | Q45670 | 1521–1578 | drapeau daté | [Flag of Portugal (1521)](https://commons.wikimedia.org/wiki/File:Flag_of_Portugal_%281521%29.svg) | PD-self |
| Kingdom of Portugal | Q45670 | 1578–1640 | drapeau daté | [Flag of Portugal (1578)](https://commons.wikimedia.org/wiki/File:Flag_of_Portugal_%281578%29.svg) | PD-self |
| Kingdom of Portugal | Q45670 | 1640–1667 | drapeau daté | [Flag of Portugal (1640)](https://commons.wikimedia.org/wiki/File:Flag_of_Portugal_%281640%29.svg) | PD-self |
| Kingdom of Portugal | Q45670 | 1667–1707 | drapeau daté | [Flag of Portugal (1667)](https://commons.wikimedia.org/wiki/File:Flag_of_Portugal_%281667%29.svg) | PD-self |
| Kingdom of Portugal | Q45670 | 1707–1816 | drapeau daté | [Flag of Portugal (1707)](https://commons.wikimedia.org/wiki/File:Flag_of_Portugal_%281707%29.svg) | PD-self |
| Kingdom of Portugal | Q45670 | 1815–1826 | drapeau daté | [Flag of the United Kingdom of Portugal, Brazil, and the Algarves (1815-1825)](https://commons.wikimedia.org/wiki/File:Flag_of_the_United_Kingdom_of_Portugal%2C_Brazil%2C_and_the_Algarves_%281815-1825%29.svg) | cc-by-sa-4.0 |
| Kingdom of Portugal | Q45670 | 1830–1910 | drapeau daté | [Flag of Portugal (1830–1910)](https://commons.wikimedia.org/wiki/File:Flag_of_Portugal_%281830%E2%80%931910%29.svg) | PD-self |
| Kingdom of Powys | Q769782 | 540–1159 | drapeau associé (non daté) | [Flag of Powys](https://commons.wikimedia.org/wiki/File:Flag_of_Powys.svg) | cc-by-sa-3.0 |
| Kingdom of Powys Fadog | Q2564694 | 1160–1215 | drapeau associé (non daté) | [Flag of Powys Fadog](https://commons.wikimedia.org/wiki/File:Flag_of_Powys_Fadog.svg) | cc-by-sa-3.0 |
| Kingdom of Powys Wenwynwyn | Q2670639 | 1160–1209 | drapeau associé (non daté) | [Flag of Powys](https://commons.wikimedia.org/wiki/File:Flag_of_Powys.svg) | cc-by-sa-3.0 |
| Kingdom of Romania | Q203493 | 1919–1947 | drapeau associé (non daté) | [Flag of Romania](https://commons.wikimedia.org/wiki/File:Flag_of_Romania.svg) | PD-simple |
| Kingdom of Saudi Arabia | Q851 | 1938–1973 | drapeau daté | [Flag of Saudi Arabia (1938–1973)](https://commons.wikimedia.org/wiki/File:Flag_of_Saudi_Arabia_%281938%E2%80%931973%29.svg) | PD-ineligible |
| Kingdom of Saxony | Q153015 | 1806–1870 | drapeau associé (non daté) | [Flagge Königreich Sachsen](https://commons.wikimedia.org/wiki/File:Flagge_K%C3%B6nigreich_Sachsen.svg) | PD-shape |
| Kingdom of Scotland | Q230791 | 1286–1608 | drapeau associé (non daté) | [Flag of Scotland (1542–2003, sky blue)](https://commons.wikimedia.org/wiki/File:Flag_of_Scotland_%281542%E2%80%932003%2C_sky_blue%29.svg) | PD-user-retouched |
| Kingdom of Serbia | Q241748 | 1882–1918 | drapeau daté | [Flag of Serbia (1882–1918)](https://commons.wikimedia.org/wiki/File:Flag_of_Serbia_%281882%E2%80%931918%29.svg) | Cc-by-sa-3.0 |
| Kingdom of Sicily | Q188586 | 1130–1384 | drapeau associé (non daté) | [Bandiera del Regno di Sicilia 4](https://commons.wikimedia.org/wiki/File:Bandiera_del_Regno_di_Sicilia_4.svg) | PD-self |
| Kingdom of Spain | Q29 | 1843–1873 | drapeau daté | [Flag of Spain (1785–1873, 1875–1931)](https://commons.wikimedia.org/wiki/File:Flag_of_Spain_%281785%E2%80%931873%2C_1875%E2%80%931931%29.svg) | Cc-by-sa-3.0 |
| Kingdom of Spain | Q29 | 1873–1874 | drapeau daté | [Flag of Spain (1873–1874)](https://commons.wikimedia.org/wiki/File:Flag_of_Spain_%281873%E2%80%931874%29.svg) | cc-by-sa-2.5 |
| Kingdom of Spain | Q29 | 1931–1939 | drapeau daté | [Flag of the Second Spanish Republic](https://commons.wikimedia.org/wiki/File:Flag_of_the_Second_Spanish_Republic.svg) | PD-self |
| Kingdom of the Iberians | Q154816 | 814–999 | drapeau associé (non daté) | [Kartli - drosha jvari](https://commons.wikimedia.org/wiki/File:Kartli_-_drosha_jvari.svg) | cc-by-sa-3.0 |
| Kingdom of the Two Sicilies | Q180393 | 1815–1860 | drapeau associé (non daté) | [Flag of the Kingdom of the Two Sicilies (1816) (Sodacan style)](https://commons.wikimedia.org/wiki/File:Flag_of_the_Kingdom_of_the_Two_Sicilies_%281816%29_%28Sodacan_style%29.svg) | cc-by-sa-4.0 |
| Kingdom of Westphalia | Q153943 | 1807–1813 | drapeau associé (non daté) | [Flag of Kingdom of Westphalia](https://commons.wikimedia.org/wiki/File:Flag_of_Kingdom_of_Westphalia.svg) | cc-zero |
| Kingdom of Württemberg | Q159631 | 1806–1870 | drapeau associé (non daté) | [Flagge Königreich Württemberg](https://commons.wikimedia.org/wiki/File:Flagge_K%C3%B6nigreich_W%C3%BCrttemberg.svg) | PD-shape |
| Konbaung Dynasty | Q1062422 | 1741–1819 | drapeau associé (non daté) | [National flag of the Konbaung Empire](https://commons.wikimedia.org/wiki/File:National_flag_of_the_Konbaung_Empire.svg) | cc-by-sa-3.0 |
| Korean Empire | Q28233 | 1897–1909 | drapeau associé (non daté) | [Flag of Korea (1899)](https://commons.wikimedia.org/wiki/File:Flag_of_Korea_%281899%29.svg) | PD-old-100-1923 |
| Kosovo | Q1246 | 2000–… | drapeau associé (non daté) | [Flag of Kosovo](https://commons.wikimedia.org/wiki/File:Flag_of_Kosovo.svg) | PD-ineligible |
| Kuomintang | Q31113 | 1917–1929 | drapeau associé (non daté) | [Naval Jack of the Republic of China](https://commons.wikimedia.org/wiki/File:Naval_Jack_of_the_Republic_of_China.svg) | PD-China-1996 |
| Kuwait / State of Kuwait | Q817 | 1956–1961 | drapeau daté | [Maritime Ensign of Kuwait 1956-1961](https://commons.wikimedia.org/wiki/File:Maritime_Ensign_of_Kuwait_1956-1961.svg) | cc-by-sa-4.0 |
| Kyrgyzstan | Q813 | 1952–1991 | drapeau daté | [Flag of the Kirghiz Soviet Socialist Republic (1952–1991); Flag of Kyrgyzstan (1991–1992)](https://commons.wikimedia.org/wiki/File:Flag_of_the_Kirghiz_Soviet_Socialist_Republic_%281952%E2%80%931991%29%3B_Flag_of_Kyrgyzstan_%281991%E2%80%931992%29.svg) | PD-KG-exempt |
| Kyrgyzstan | Q813 | 1992–2023 | drapeau daté | [Flag of Kyrgyzstan (1992–2023)](https://commons.wikimedia.org/wiki/File:Flag_of_Kyrgyzstan_%281992%E2%80%932023%29.svg) | PD-KG-exempt |
| Lesotho | Q1013 | 1987–2006 | drapeau daté | [Flag of Lesotho (1987–2006)](https://commons.wikimedia.org/wiki/File:Flag_of_Lesotho_%281987%E2%80%932006%29.svg) | PD-xrmap |
| Ligurian Republic | Q659312 | 1797–1814 | drapeau associé (non daté) | [Flag of Genoa](https://commons.wikimedia.org/wiki/File:Flag_of_Genoa.svg) | PD-self |
| Los Altos | Q738264 | 1838–1841 | drapeau associé (non daté) | [Flag of the State of Los Altos](https://commons.wikimedia.org/wiki/File:Flag_of_the_State_of_Los_Altos.svg) | PD-Guatemala |
| Mahdist State | Q3125368 | 1885–1899 | drapeau associé (non daté) | [Flag of Mahdist Revolt](https://commons.wikimedia.org/wiki/File:Flag_of_Mahdist_Revolt.svg) | cc-by-sa-3.0 |
| Makuria / Makuria Kingdom | Q829356 | 347–1518 | drapeau associé (non daté) | [The flag of the 'Kingdom of Dongola' (Makuria) in the "Book of all kingdoms" (C. 1350)](https://commons.wikimedia.org/wiki/File:The_flag_of_the_%27Kingdom_of_Dongola%27_%28Makuria%29_in_the_%22Book_of_all_kingdoms%22_%28C._1350%29.svg) | PD-old-100 |
| Malawi | Q1020 | 2010–2012 | drapeau daté | [Flag of Malawi (2010–2012)](https://commons.wikimedia.org/wiki/File:Flag_of_Malawi_%282010%E2%80%932012%29.svg) | PD-user |
| Malaysia | Q833 | 1950–1963 | drapeau daté | [Flag of Malaya (1950–1963)](https://commons.wikimedia.org/wiki/File:Flag_of_Malaya_%281950%E2%80%931963%29.svg) | cc-by-sa-2.5 |
| Mali Federation | Q216632 | 1959–1961 | drapeau daté | [Flag of Mali (1959–1961)](https://commons.wikimedia.org/wiki/File:Flag_of_Mali_%281959%E2%80%931961%29.svg) | PD-Mali |
| Malta | Q233 | 1964–… | drapeau associé (non daté) | [Flag of Malta](https://commons.wikimedia.org/wiki/File:Flag_of_Malta.svg) | PD-MaltaGov |
| Maratha Empire | Q83618 | 1674–1845 | drapeau associé (non daté) | [Flag of the Maratha Empire](https://commons.wikimedia.org/wiki/File:Flag_of_the_Maratha_Empire.svg) | PD-self |
| Massina Empire | Q635394 | 1819–1861 | drapeau associé (non daté) | [Flag of the Massina Empire](https://commons.wikimedia.org/wiki/File:Flag_of_the_Massina_Empire.svg) | PD-ineligible |
| Mataram Sultanate | Q402145 | 1586–1743 | drapeau associé (non daté) | [Flag of the Mataram Sultanate](https://commons.wikimedia.org/wiki/File:Flag_of_the_Mataram_Sultanate.svg) | Cc-zero |
| Mauritania | Q1025 | 1959–2017 | drapeau daté | [Flag of Mauritania (1959–2017)](https://commons.wikimedia.org/wiki/File:Flag_of_Mauritania_%281959%E2%80%932017%29.svg) | PD-shape |
| Mauritania | Q1025 | 2017–… | drapeau daté | [Flag of Mauritania](https://commons.wikimedia.org/wiki/File:Flag_of_Mauritania.svg) | PD-Mauritania |
| Mauritius | Q1027 | 1968–… | drapeau associé (non daté) | [Flag of Mauritius](https://commons.wikimedia.org/wiki/File:Flag_of_Mauritius.svg) | PD-shape |
| Mongolia | Q711 | 1945–1992 | drapeau daté | [Flag of the Mongolian People's Republic (1945–1992)](https://commons.wikimedia.org/wiki/File:Flag_of_the_Mongolian_People%27s_Republic_%281945%E2%80%931992%29.svg) | PD-self |
| Mongolia | Q711 | 1992–2011 | drapeau daté | [Flag of Mongolia (1992–2011)](https://commons.wikimedia.org/wiki/File:Flag_of_Mongolia_%281992%E2%80%932011%29.svg) | PD-self |
| Mongolian People's Republic | Q212056 | 1924–1940 | drapeau daté | [Flag of Mongolia (1924–1940)](https://commons.wikimedia.org/wiki/File:Flag_of_Mongolia_%281924%E2%80%931940%29.svg) | PD-self |
| Montenegro | Q236 | 2004–… | drapeau daté | [Flag of Montenegro](https://commons.wikimedia.org/wiki/File:Flag_of_Montenegro.svg) | PD-MNEGov |
| Mozambique | Q1029 | 1974–1975 | drapeau daté | [Flag of Mozambique (1974–1975)](https://commons.wikimedia.org/wiki/File:Flag_of_Mozambique_%281974%E2%80%931975%29.svg) | PD-Mozambique |
| Mughal Empire | Q33296 | 1526–1857 | drapeau associé (non daté) — source unique (infobox Wikipédia) | [Alam of the Mughal Empire](https://commons.wikimedia.org/wiki/File:Alam_of_the_Mughal_Empire.svg) | cc-by-sa-3.0 |
| Namibia | Q1030 | 1990–… | drapeau associé (non daté) | [Flag of Namibia](https://commons.wikimedia.org/wiki/File:Flag_of_Namibia.svg) | PD-Namibia |
| Nazi Germany | Q7318 | 1933–1935 | drapeau daté | [Flag of Germany (1933–1935)](https://commons.wikimedia.org/wiki/File:Flag_of_Germany_%281933%E2%80%931935%29.svg) | PD-flag |
| Negeri Sembilan | Q213893 | 1775–1894 | drapeau associé (non daté) | [Flag of Negeri Sembilan](https://commons.wikimedia.org/wiki/File:Flag_of_Negeri_Sembilan.svg) | PD-Malaysia |
| Netherlands Antilles | Q25227 | 1959–1986 | drapeau daté | [Flag of the Netherlands Antilles (1959–1986)](https://commons.wikimedia.org/wiki/File:Flag_of_the_Netherlands_Antilles_%281959%E2%80%931986%29.svg) | cc-by-sa-2.5 |
| Netherlands Antilles | Q25227 | 1986–2010 | drapeau daté | [Flag of the Netherlands Antilles (1986–2010)](https://commons.wikimedia.org/wiki/File:Flag_of_the_Netherlands_Antilles_%281986%E2%80%932010%29.svg) | PD-shape |
| New France | Q170604 | 1609–1791 | drapeau associé (non daté) | [Royal flag of France](https://commons.wikimedia.org/wiki/File:Royal_flag_of_France.svg) | cc-by-sa-3.0 |
| New Netherland | Q382593 | 1622–1802 | sceau (non daté) | [New Netherlands Seal Vector](https://commons.wikimedia.org/wiki/File:New_Netherlands_Seal_Vector.svg) | PD-old-100-expired |
| New Sweden | Q322187 | 1562–1650 | drapeau daté | [Flag of Sweden (1562–1650)](https://commons.wikimedia.org/wiki/File:Flag_of_Sweden_%281562%E2%80%931650%29.svg) | PD-self |
| Nieuwe Republiek | Q552157 | 1884–1887 | drapeau associé (non daté) | [Flag of Nieuwe Republiek](https://commons.wikimedia.org/wiki/File:Flag_of_Nieuwe_Republiek.svg) | PD-self |
| Nitra | Q26397 | 898–910 | drapeau associé (non daté) | [Nitra-nitra-flag](https://commons.wikimedia.org/wiki/File:Nitra-nitra-flag.svg) | cc-by-sa-4.0 |
| Nizhny Novgorod | Q891 | 1294–1394 | drapeau associé (non daté) | [Flag of Nizhny Novgorod](https://commons.wikimedia.org/wiki/File:Flag_of_Nizhny_Novgorod.svg) | PD-RU-exempt |
| North German Confederation | Q150981 | 1867–1918 | drapeau daté | [Flag of Germany (1867–1918)](https://commons.wikimedia.org/wiki/File:Flag_of_Germany_%281867%E2%80%931918%29.svg) | PD-shape |
| Ottoman Empire | Q12560 | 1844–1922 | drapeau daté | [Flag of the Ottoman Empire (1844–1922)](https://commons.wikimedia.org/wiki/File:Flag_of_the_Ottoman_Empire_%281844%E2%80%931922%29.svg) | PD-Ottoman |
| Pahlavi Dynasty | Q207991 | 1964–1980 | drapeau daté | [State flag of Iran (1964–1980)](https://commons.wikimedia.org/wiki/File:State_flag_of_Iran_%281964%E2%80%931980%29.svg) | PD-Iran |
| Palau | Q695 | 1994–… | drapeau associé (non daté) | [Flag of Palau](https://commons.wikimedia.org/wiki/File:Flag_of_Palau.svg) | PD-shape |
| Papal States | Q170174 | 1803–1825 | drapeau daté | [Flag of the Papal States (1803-1825)](https://commons.wikimedia.org/wiki/File:Flag_of_the_Papal_States_%281803-1825%29.svg) | cc-by-sa-3.0 |
| Papal States | Q170174 | 1825–1870 | drapeau daté | [Flag of the Papal States (1825-1870)](https://commons.wikimedia.org/wiki/File:Flag_of_the_Papal_States_%281825-1870%29.svg) | cc-by-sa-3.0 |
| Paraguay | Q733 | 1842–1954 | drapeau daté | [Flag of Paraguay (1842–1954)](https://commons.wikimedia.org/wiki/File:Flag_of_Paraguay_%281842%E2%80%931954%29.svg) | PD-Paraguay |
| Paraguay | Q733 | 1954–1988 | drapeau daté | [Flag of Paraguay (1954–1988)](https://commons.wikimedia.org/wiki/File:Flag_of_Paraguay_%281954%E2%80%931988%29.svg) | PD-Paraguay |
| Paraguay | Q733 | 1988–1990 | drapeau daté | [Flag of Paraguay (1988–1990)](https://commons.wikimedia.org/wiki/File:Flag_of_Paraguay_%281988%E2%80%931990%29.svg) | PD-Paraguay |
| Paraguay | Q733 | 1990–2013 | drapeau daté | [Flag of Paraguay (1990–2013)](https://commons.wikimedia.org/wiki/File:Flag_of_Paraguay_%281990%E2%80%932013%29.svg) | PD-Paraguay |
| People's Democratic Republic of Yemen | Q199841 | 1967–1989 | drapeau associé (non daté) | [Flag of South Yemen](https://commons.wikimedia.org/wiki/File:Flag_of_South_Yemen.svg) | PD-Yemen |
| People's Republic of Angola | Q916 | 1975–… | drapeau associé (non daté) | [Flag of Angola](https://commons.wikimedia.org/wiki/File:Flag_of_Angola.svg) | PD-Angola |
| People's Republic of Bangladesh | Q902 | 1971–… | drapeau associé (non daté) | [Flag of Bangladesh](https://commons.wikimedia.org/wiki/File:Flag_of_Bangladesh.svg) | PD-Bangladesh |
| People's Republic of Bulgaria | Q121932 | 1946–1948 | drapeau daté | [Flag of Bulgaria (1946–1948)](https://commons.wikimedia.org/wiki/File:Flag_of_Bulgaria_%281946%E2%80%931948%29.svg) | PD-self |
| People's Republic of China | Q148 | 1949–… | drapeau daté | [Flag of the People's Republic of China](https://commons.wikimedia.org/wiki/File:Flag_of_the_People%27s_Republic_of_China.svg) | PD-shape |
| People's Republic of Kampuchea | Q867778 | 1979–1995 | drapeau associé (non daté) | [Flag of the People's Republic of Kampuchea](https://commons.wikimedia.org/wiki/File:Flag_of_the_People%27s_Republic_of_Kampuchea.svg) | PD-CambodiaGov |
| People's Socialist Republic of Albania | Q467864 | 1946–1992 | drapeau daté | [Flag of Albania (1946–1992)](https://commons.wikimedia.org/wiki/File:Flag_of_Albania_%281946%E2%80%931992%29.svg) | PD-old-70 |
| Peru-Bolivian Confederation | Q899706 | 1836–1839 | drapeau associé (non daté) | [Flag of the Peru-Bolivian Confederation](https://commons.wikimedia.org/wiki/File:Flag_of_the_Peru-Bolivian_Confederation.svg) | cc-by-sa-2.5 |
| Polish-Lithuanian Commonwealth | Q172107 | 1569–1793 | drapeau associé (non daté) — source unique (infobox Wikipédia) | [Chorągiew królewska króla Zygmunta III Wazy](https://commons.wikimedia.org/wiki/File:Chor%C4%85giew_kr%C3%B3lewska_kr%C3%B3la_Zygmunta_III_Wazy.svg) | cc-by-sa-2.5 |
| Pontianak Kadriyah Sultanate | Q3048747 | 1771–1827 | drapeau associé (non daté) | [Flag of Pontianak Sultanate](https://commons.wikimedia.org/wiki/File:Flag_of_Pontianak_Sultanate.svg) | PD-self |
| Portugal | Q45 | 1911–… | drapeau daté | [Flag of Portugal (official)](https://commons.wikimedia.org/wiki/File:Flag_of_Portugal_%28official%29.svg) | PD-old |
| Portuguese Republic | Q167360 | 1910–1925 | drapeau associé (non daté) | [Flag of Portugal (official)](https://commons.wikimedia.org/wiki/File:Flag_of_Portugal_%28official%29.svg) | PD-old |
| Principality of Abkhazia | Q1760473 | 1463–1829 | drapeau associé (non daté) | [Flag of Abkhazia (c. 1770-1864)](https://commons.wikimedia.org/wiki/File:Flag_of_Abkhazia_%28c._1770-1864%29.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Principality of Achaea | Q332005 | 1205–1431 | blason (non daté) — source unique (infobox Wikipédia) | [Coat of arms of the Principality of Achaea](https://commons.wikimedia.org/wiki/File:Coat_of_arms_of_the_Principality_of_Achaea.svg) | cc-by-sa-4.0 |
| Principality of Antioch | Q235030 | 1098–1271 | bannière (non datée) | [Banner of the Principality of Antioch](https://commons.wikimedia.org/wiki/File:Banner_of_the_Principality_of_Antioch.png) | cc-by-sa-4.0 |
| Principality of Beloozero | Q1967380 | 1294–1343 | blason (non daté) — source unique (infobox Wikipédia) | [Coat of arms of the Bieloziersk Principality](https://commons.wikimedia.org/wiki/File:Coat_of_arms_of_the_Bieloziersk_Principality.png) | cc-zero |
| Principality of Guria | Q2195101 | 1468–1829 | drapeau associé (non daté) | [Banner of Guria](https://commons.wikimedia.org/wiki/File:Banner_of_Guria.svg) | cc-by-sa-3.0 |
| Principality of Hohenzollern-Sigmaringen | Q157013 | 1576–1850 | drapeau daté | [Flag of Hohenzollern (1576–1850)](https://commons.wikimedia.org/wiki/File:Flag_of_Hohenzollern_%281576%E2%80%931850%29.svg) | PD-simple |
| Principality of Hungary | Q2899771 | 895–1000 | drapeau daté | [Flag of Hungary (895-1000)](https://commons.wikimedia.org/wiki/File:Flag_of_Hungary_%28895-1000%29.svg) | cc-zero |
| Principality of Iberia | Q199389 | 682–740 | drapeau associé (non daté) | [Kartli - drosha jvari](https://commons.wikimedia.org/wiki/File:Kartli_-_drosha_jvari.svg) | cc-by-sa-3.0 |
| Principality of Lichtenberg | Q547629 | 1816–1827 | drapeau associé (non daté) | [Flagge Herzogtum Sachsen-Coburg-Gotha (1911-1920)](https://commons.wikimedia.org/wiki/File:Flagge_Herzogtum_Sachsen-Coburg-Gotha_%281911-1920%29.svg) | PD-shape |
| Principality of Liechtenstein | Q347 | 1721–1814 | drapeau associé (non daté) | [Flag of Liechtenstein](https://commons.wikimedia.org/wiki/File:Flag_of_Liechtenstein.svg) | PD-Flag-Liechtenstein |
| Principality of Lippe | Q14551680 | 1806–1870 | drapeau associé (non daté) | [Flagge Fürstentum Lippe](https://commons.wikimedia.org/wiki/File:Flagge_F%C3%BCrstentum_Lippe.svg) | PD-shape |
| Principality of Moldavia | Q10957559 | 1346–1858 | drapeau associé (non daté) | [Flag of Moldavia](https://commons.wikimedia.org/wiki/File:Flag_of_Moldavia.svg) | PD-RO-exempt |
| Principality of Orange | Q2281221 | 1260–1571 | blason (non daté) | [Blason Raymond IV des Baux](https://commons.wikimedia.org/wiki/File:Blason_Raymond_IV_des_Baux.svg) | cc-by-3.0 |
| Principality of Polotsky | Q200797 | 1056–1249 | drapeau associé (non daté) | [Flag of the city of Polotsk Belarus](https://commons.wikimedia.org/wiki/File:Flag_of_the_city_of_Polotsk_Belarus.svg) | PD-BY-exempt |
| Principality of Reuss-Gera | Q639100 | 1806–1870 | drapeau associé (non daté) | [Flagge Fürstentum Reuß jüngere Linie](https://commons.wikimedia.org/wiki/File:Flagge_F%C3%BCrstentum_Reu%C3%9F_j%C3%BCngere_Linie.svg) | PD-shape |
| Principality of Salerno | Q1065299 | 840–1084 | blason (non daté) | [Principatus Salerni coat of arms](https://commons.wikimedia.org/wiki/File:Principatus_Salerni_coat_of_arms.svg) | cc-by-sa-4.0 |
| Principality of Schwarzburg-Sonderhausen | Q708821 | 1820–1870 | blason (non daté) | [Schwarzburg-Wappen](https://commons.wikimedia.org/wiki/File:Schwarzburg-Wappen.png) | PD-Art |
| Principality of Smolensk | Q1483495 | 1056–1406 | blason (non daté) | [Coat of Arms of Smolensk (1430s)](https://commons.wikimedia.org/wiki/File:Coat_of_Arms_of_Smolensk_%281430s%29.svg) | cc-by-sa-4.0 |
| Principality of Svaneti | Q2919545 | 1721–1833 | blason (non daté) — source unique (infobox Wikipédia) | [Coat of arms of Svaneti](https://commons.wikimedia.org/wiki/File:Coat_of_arms_of_Svaneti.svg) | cc-zero |
| Principality of Theodoro | Q874954 | 1333–1474 | blason (non daté) | [Coat of arms of Gothia](https://commons.wikimedia.org/wiki/File:Coat_of_arms_of_Gothia.svg) | cc-zero |
| Principality of Upper Hungary | Q7245120 | 1682–1684 | drapeau associé (non daté) | [Thokoly imre zaszlaja](https://commons.wikimedia.org/wiki/File:Thokoly_imre_zaszlaja.jpg) | cc-by-sa-4.0 |
| Principality of Waldeck and Pyrmont | Q165763 | 1806–1870 | drapeau associé (non daté) | [Flag of Waldeck before 1830](https://commons.wikimedia.org/wiki/File:Flag_of_Waldeck_before_1830.svg) | PD-self |
| Provisional Priamurye Government | Q1381504 | 1921–1923 | drapeau associé (non daté) | [Flag of Russia](https://commons.wikimedia.org/wiki/File:Flag_of_Russia.svg) | PD-shape |
| Qajar Dynasty | Q189326 | 1907–1933 | drapeau daté | [State flag of Persia (1907–1933)](https://commons.wikimedia.org/wiki/File:State_flag_of_Persia_%281907%E2%80%931933%29.svg) | PD-Iran |
| Qasimids | Q5261548 | 1636–1802 | blason (non daté) — source unique (infobox Wikipédia) | [Coat of arms of the kingdom of Yemen (1956-1962)](https://commons.wikimedia.org/wiki/File:Coat_of_arms_of_the_kingdom_of_Yemen_%281956-1962%29.svg) | cc-by-sa-4.0 |
| Qing Dynasty | Q8733 | 1862–1889 | drapeau daté | [Flag of China (1862–1889)](https://commons.wikimedia.org/wiki/File:Flag_of_China_%281862%E2%80%931889%29.svg) | PD-old-assumed-expired |
| Qing Dynasty | Q8733 | 1889–1912 | drapeau daté | [Flag of China (1889–1912)](https://commons.wikimedia.org/wiki/File:Flag_of_China_%281889%E2%80%931912%29.svg) | PD-ROC-official |
| Regency of Algiers | Q3045696 | 1706–1845 | drapeau associé (non daté) | [Flag of Regency of Algiers](https://commons.wikimedia.org/wiki/File:Flag_of_Regency_of_Algiers.svg) | PD-shape |
| Republic of Afghanistan | Q1415128 | 1974–1978 | drapeau daté | [Flag of Afghanistan (1974–1978)](https://commons.wikimedia.org/wiki/File:Flag_of_Afghanistan_%281974%E2%80%931978%29.svg) | PD-ineligible |
| Republic of Amalfi | Q686312 | 960–1033 | drapeau associé (non daté) | [Flag of the Republic of Amalfi](https://commons.wikimedia.org/wiki/File:Flag_of_the_Republic_of_Amalfi.svg) | cc-by-sa-3.0 |
| Republic of Austria | Q40 | 1918–1937 | drapeau associé (non daté) | [Flag of Austria](https://commons.wikimedia.org/wiki/File:Flag_of_Austria.svg) | PD-AustrianGov |
| Republic of Baja California | Q7314427 | 1853–1856 | drapeau associé (non daté) | [Flag of the Republic of Lower California](https://commons.wikimedia.org/wiki/File:Flag_of_the_Republic_of_Lower_California.svg) | PD-Coa-Mexico |
| Republic of Belarus | Q184 | 1951–1991 | drapeau daté | [Flag of the Byelorussian Soviet Socialist Republic (1951–1991)](https://commons.wikimedia.org/wiki/File:Flag_of_the_Byelorussian_Soviet_Socialist_Republic_%281951%E2%80%931991%29.svg) | PD-BY-exempt |
| Republic of Belarus | Q184 | 1991–1995 | drapeau daté | [Flag of Belarus (1918, 1991–1995)](https://commons.wikimedia.org/wiki/File:Flag_of_Belarus_%281918%2C_1991%E2%80%931995%29.svg) | PD-shape |
| Republic of Belarus | Q184 | 1995–2012 | drapeau daté | [Flag of Belarus (1995–2012)](https://commons.wikimedia.org/wiki/File:Flag_of_Belarus_%281995%E2%80%932012%29.svg) | PD-BY-exempt |
| Republic of Botswana | Q963 | 1966–… | drapeau associé (non daté) | [Flag of Botswana](https://commons.wikimedia.org/wiki/File:Flag_of_Botswana.svg) | PD-Botswana |
| Republic of Cabo Verde | Q1011 | 1975–… | drapeau associé (non daté) | [Flag of Cape Verde (10-17)](https://commons.wikimedia.org/wiki/File:Flag_of_Cape_Verde_%2810-17%29.svg) | PD-shape |
| Republic of Costa Rica | Q800 | 1824–1840 | drapeau daté | [Flag of Costa Rica (1824–1840)](https://commons.wikimedia.org/wiki/File:Flag_of_Costa_Rica_%281824%E2%80%931840%29.svg) | PD-self |
| Republic of Costa Rica | Q800 | 1840–1842 | drapeau daté | [Flag of Costa Rica (1840–1842)](https://commons.wikimedia.org/wiki/File:Flag_of_Costa_Rica_%281840%E2%80%931842%29.svg) | PD-self |
| Republic of Costa Rica | Q800 | 1842–1848 | drapeau daté | [Flag of Costa Rica (1842–1848)](https://commons.wikimedia.org/wiki/File:Flag_of_Costa_Rica_%281842%E2%80%931848%29.svg) | PD-self |
| Republic of Costa Rica | Q800 | 1848–1906 | drapeau daté | [Flag of Costa Rica (1848–1906)](https://commons.wikimedia.org/wiki/File:Flag_of_Costa_Rica_%281848%E2%80%931906%29.svg) | PD-old-assumed |
| Republic of Costa Rica | Q800 | 1906–1964 | drapeau daté | [State flag of Costa Rica (1906–1964)](https://commons.wikimedia.org/wiki/File:State_flag_of_Costa_Rica_%281906%E2%80%931964%29.svg) | cc-by-sa-4.0 |
| Republic of Costa Rica | Q800 | 1964–1998 | drapeau daté | [State flag of Costa Rica (1964–1998)](https://commons.wikimedia.org/wiki/File:State_flag_of_Costa_Rica_%281964%E2%80%931998%29.svg) | cc-by-sa-4.0 |
| Republic of Croatia | Q224 | 1991–… | drapeau associé (non daté) | [Flag of Croatia](https://commons.wikimedia.org/wiki/File:Flag_of_Croatia.svg) | PD-CroatiaGov |
| Republic of Djibouti | Q977 | 1977–… | drapeau associé (non daté) | [Flag of Djibouti](https://commons.wikimedia.org/wiki/File:Flag_of_Djibouti.svg) | PD-shape |
| Republic of Ecuador | Q736 | 1845–1860 | drapeau daté | [Flag of Ecuador (1845–1860)](https://commons.wikimedia.org/wiki/File:Flag_of_Ecuador_%281845%E2%80%931860%29.svg) | PD-user-en |
| Republic of Ecuador | Q736 | 1900–2009 | drapeau daté | [Flag of Ecuador (1900–2009)](https://commons.wikimedia.org/wiki/File:Flag_of_Ecuador_%281900%E2%80%932009%29.svg) | PD-EC-exempt |
| Republic of El Salvador | Q792 | 1865–1865 | drapeau daté | [Flag of El Salvador (April 1865)](https://commons.wikimedia.org/wiki/File:Flag_of_El_Salvador_%28April_1865%29.svg) | PD-US |
| Republic of El Salvador | Q792 | 1865–1869 | drapeau daté | [Flag of El Salvador (June 1865)](https://commons.wikimedia.org/wiki/File:Flag_of_El_Salvador_%28June_1865%29.svg) | PD-US |
| Republic of El Salvador | Q792 | 1869–1873 | drapeau daté | [Flag of El Salvador (1869–1873)](https://commons.wikimedia.org/wiki/File:Flag_of_El_Salvador_%281869%E2%80%931873%29.svg) | PD-US |
| Republic of El Salvador | Q792 | 1873–1875 | drapeau daté | [Flag of El Salvador (1873–1875)](https://commons.wikimedia.org/wiki/File:Flag_of_El_Salvador_%281873%E2%80%931875%29.svg) | PD-US |
| Republic of El Salvador | Q792 | 1875–1912 | drapeau daté | [Flag of El Salvador (1875–1912)](https://commons.wikimedia.org/wiki/File:Flag_of_El_Salvador_%281875%E2%80%931912%29.svg) | PD-US |
| Republic of El Salvador | Q792 | 1921–1922 | drapeau daté | [Flag of the Federation of Central America (1921–1922)](https://commons.wikimedia.org/wiki/File:Flag_of_the_Federation_of_Central_America_%281921%E2%80%931922%29.svg) | PD-self |
| Republic of Fiji | Q712 | 1970–… | drapeau associé (non daté) | [Flag of Fiji](https://commons.wikimedia.org/wiki/File:Flag_of_Fiji.svg) | PD-Fiji |
| Republic of Genoa | Q174306 | 1005–1794 | drapeau associé (non daté) | [Flag of Genoa](https://commons.wikimedia.org/wiki/File:Flag_of_Genoa.svg) | PD-self |
| Republic of Guinea-Bissau | Q1007 | 1973–… | drapeau associé (non daté) | [Flag of Guinea-Bissau](https://commons.wikimedia.org/wiki/File:Flag_of_Guinea-Bissau.svg) | PD-shape |
| Republic of Haiti | Q790 | 1964–1986 | drapeau daté | [Flag of Haiti (1964–1986)](https://commons.wikimedia.org/wiki/File:Flag_of_Haiti_%281964%E2%80%931986%29.svg) | PD-Haiti |
| Republic of Iceland | Q189 | 1918–1944 | drapeau daté | [Flag of Iceland (1918–1944)](https://commons.wikimedia.org/wiki/File:Flag_of_Iceland_%281918%E2%80%931944%29.svg) | PD-shape |
| Republic of Italy | Q38 | 1861–1946 | drapeau daté | [Flag of Italy (1861–1946)](https://commons.wikimedia.org/wiki/File:Flag_of_Italy_%281861%E2%80%931946%29.svg) | PD-user |
| Republic of Italy | Q38 | 1946–2003 | drapeau daté | [Flag of Italy (1946–2003)](https://commons.wikimedia.org/wiki/File:Flag_of_Italy_%281946%E2%80%932003%29.svg) | PD-ineligible |
| Republic of Lithuania | Q37 | 1990–… | drapeau associé (non daté) | [Flag of Lithuania](https://commons.wikimedia.org/wiki/File:Flag_of_Lithuania.svg) | PD-simple |
| Republic of Moldova | Q217 | 1991–… | drapeau associé (non daté) | [Flag of Moldova](https://commons.wikimedia.org/wiki/File:Flag_of_Moldova.svg) | PD-MD-exempt |
| Republic of New Granada | Q630882 | 1831–1857 | drapeau associé (non daté) | [Flag of New Granada](https://commons.wikimedia.org/wiki/File:Flag_of_New_Granada.svg) | PD-self |
| Republic of Nicaragua | Q811 | 1839–1858 | drapeau daté | [Flag of Nicaragua (1839-1858)](https://commons.wikimedia.org/wiki/File:Flag_of_Nicaragua_%281839-1858%29.svg) | PD-shape |
| Republic of Nicaragua | Q811 | 1889–1893 | drapeau daté | [Flag of Nicaragua (1889–1893)](https://commons.wikimedia.org/wiki/File:Flag_of_Nicaragua_%281889%E2%80%931893%29.svg) | PD-self |
| Republic of Nicaragua | Q811 | 1896–1908 | drapeau daté | [Flag of Nicaragua (1896–1908)](https://commons.wikimedia.org/wiki/File:Flag_of_Nicaragua_%281896%E2%80%931908%29.svg) | PD-self |
| Republic of Nicaragua | Q811 | 1908–1971 | drapeau daté | [Flag of Nicaragua (1908–1971)](https://commons.wikimedia.org/wiki/File:Flag_of_Nicaragua_%281908%E2%80%931971%29.svg) | PD-self |
| Republic of Pisa | Q1365493 | 1162–1406 | drapeau daté | [Flag of the Republic of Pisa (1162-1406)](https://commons.wikimedia.org/wiki/File:Flag_of_the_Republic_of_Pisa_%281162-1406%29.svg) | cc-by-sa-4.0 |
| Republic of Poland | Q36 | 1928–1980 | drapeau daté | [Flag of Poland (1928–1980)](https://commons.wikimedia.org/wiki/File:Flag_of_Poland_%281928%E2%80%931980%29.svg) | PD-shape |
| Republic of Ragusa | Q208169 | 1385–1808 | drapeau associé (non daté) | [St. Blaise - National Flag of the Ragusan Republic](https://commons.wikimedia.org/wiki/File:St._Blaise_-_National_Flag_of_the_Ragusan_Republic.png) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Republic of Rwanda | Q1037 | 1961–2001 | drapeau daté | [Flag of Rwanda (1961–2001)](https://commons.wikimedia.org/wiki/File:Flag_of_Rwanda_%281961%E2%80%932001%29.svg) | PD-Rwanda |
| Republic of Rwanda | Q1037 | 2001–… | drapeau daté | [Flag of Rwanda](https://commons.wikimedia.org/wiki/File:Flag_of_Rwanda.svg) | PD-Rwanda |
| Republic of San Marino | Q238 | 1797–1799 | drapeau associé (non daté) | [Flag of San Marino](https://commons.wikimedia.org/wiki/File:Flag_of_San_Marino.svg) | PD-SanMarino |
| Republic of Serbia | Q403 | 2004–2010 | drapeau daté | [Flag of Serbia (2004–2010)](https://commons.wikimedia.org/wiki/File:Flag_of_Serbia_%282004%E2%80%932010%29.svg) | PD-self |
| Republic of Singapore | Q334 | 1965–… | drapeau associé (non daté) | [Flag of Singapore](https://commons.wikimedia.org/wiki/File:Flag_of_Singapore.svg) | PD-shape |
| Republic of Slovenia | Q215 | 1991–… | drapeau associé (non daté) | [Flag of Slovenia](https://commons.wikimedia.org/wiki/File:Flag_of_Slovenia.svg) | PD-Slovenia |
| Republic of Sudan | Q1049 | 1956–1970 | drapeau daté | [Flag of Sudan (1956–1970)](https://commons.wikimedia.org/wiki/File:Flag_of_Sudan_%281956%E2%80%931970%29.svg) | PD-self |
| Republic of Suriname | Q730 | 1975–… | drapeau associé (non daté) | [Flag of Suriname](https://commons.wikimedia.org/wiki/File:Flag_of_Suriname.svg) | PD-shape |
| Republic of Tajikistan | Q863 | 1991–… | drapeau associé (non daté) | [Flag of Tajikistan](https://commons.wikimedia.org/wiki/File:Flag_of_Tajikistan.svg) | PD-OpenClipart |
| Republic of Texas | Q170588 | 1836–1839 | drapeau daté | [Flag of the Republic of Texas (1836–1839)](https://commons.wikimedia.org/wiki/File:Flag_of_the_Republic_of_Texas_%281836%E2%80%931839%29.svg) | PD-ineligible |
| Republic of The Gambia | Q1005 | 1965–… | drapeau associé (non daté) | [Flag of The Gambia](https://commons.wikimedia.org/wiki/File:Flag_of_The_Gambia.svg) | PD-shape |
| Republic of the Philippines | Q928 | 1985–1986 | drapeau daté | [Flag of the Philippines (1985–1986)](https://commons.wikimedia.org/wiki/File:Flag_of_the_Philippines_%281985%E2%80%931986%29.svg) | PD-Philippines |
| Republic of the Rif | Q37102 | 1921–1925 | drapeau associé (non daté) | [Flag of the Republic of the Rif](https://commons.wikimedia.org/wiki/File:Flag_of_the_Republic_of_the_Rif.svg) | PD-self |
| Republic of Tunisia | Q948 | 1959–1999 | drapeau daté | [Flag of Tunisia (1959–1999)](https://commons.wikimedia.org/wiki/File:Flag_of_Tunisia_%281959%E2%80%931999%29.svg) | PD-Tunisia |
| Republic of Uganda | Q1036 | 1962–1962 | drapeau daté | [Flag of Uganda 1962](https://commons.wikimedia.org/wiki/File:Flag_of_Uganda_1962.svg) | PD-self |
| Republic of Uzbekistan | Q265 | 1991–… | drapeau associé (non daté) | [Flag of Uzbekistan](https://commons.wikimedia.org/wiki/File:Flag_of_Uzbekistan.svg) | PD-UZ-exempt |
| Republic of Venezuela / Venezuela | Q717 | 1954–2006 | drapeau daté | [State flag of Venezuela (1954–2006)](https://commons.wikimedia.org/wiki/File:State_flag_of_Venezuela_%281954%E2%80%932006%29.svg) | PD-Venezuela |
| Republic of Venezuela / Venezuela | Q717 | 2006–… | drapeau daté | [Flag of Venezuela](https://commons.wikimedia.org/wiki/File:Flag_of_Venezuela.svg) | PD-Venezuela |
| Republic of Venice | Q4948 | 1659–1675 | drapeau daté | [Flag of Republic of Venice (1659-1675)](https://commons.wikimedia.org/wiki/File:Flag_of_Republic_of_Venice_%281659-1675%29.svg) | cc-by-sa-3.0 |
| Republic of Zimbabwe | Q954 | 1980–… | drapeau associé (non daté) | [Flag of Zimbabwe](https://commons.wikimedia.org/wiki/File:Flag_of_Zimbabwe.svg) | PD-Zimbabwe |
| Rhodesia | Q217169 | 1964–1968 | drapeau daté | [Flag of Rhodesia (1964–1968)](https://commons.wikimedia.org/wiki/File:Flag_of_Rhodesia_%281964%E2%80%931968%29.svg) | PD-UK-Gov |
| Rhodesia | Q217169 | 1968–1979 | drapeau daté | [Flag of Rhodesia (1968–1979)](https://commons.wikimedia.org/wiki/File:Flag_of_Rhodesia_%281968%E2%80%931979%29.svg) | PD-UK-Gov |
| Riograndense Republic | Q162192 | 1836–1844 | drapeau associé (non daté) | [Flag of Piratini Republic](https://commons.wikimedia.org/wiki/File:Flag_of_Piratini_Republic.svg) | PD-user |
| Russian Empire | Q34266 | 1858–1896 | drapeau daté | [Flag of Russia (1858–1896)](https://commons.wikimedia.org/wiki/File:Flag_of_Russia_%281858%E2%80%931896%29.svg) | PD-RU-exempt |
| Russian Federation | Q159 | 1954–1991 | drapeau daté | [Flag of the Russian Soviet Federative Socialist Republic (1954–1991)](https://commons.wikimedia.org/wiki/File:Flag_of_the_Russian_Soviet_Federative_Socialist_Republic_%281954%E2%80%931991%29.svg) | PD-RU-exempt |
| Russian Federation | Q159 | 1991–1993 | drapeau daté | [Flag of Russia (1991–1993)](https://commons.wikimedia.org/wiki/File:Flag_of_Russia_%281991%E2%80%931993%29.svg) | PD-RU-exempt |
| Russian Federation | Q159 | 1993–… | drapeau daté | [Flag of Russia](https://commons.wikimedia.org/wiki/File:Flag_of_Russia.svg) | PD-shape |
| Russian Republic | Q139319 | 1917–1919 | drapeau associé (non daté) | [Flag of Russia](https://commons.wikimedia.org/wiki/File:Flag_of_Russia.svg) | PD-shape |
| Ryukyu Kingdom | Q28025 | 1429–1520 | drapeau associé (non daté) | [Merchant flag of the Ryukyu Kingdom](https://commons.wikimedia.org/wiki/File:Merchant_flag_of_the_Ryukyu_Kingdom.svg) | cc-by-3.0 |
| Saint Lucia | Q760 | 1967–1979 | drapeau daté | [Flag of Saint Lucia (1967–1979)](https://commons.wikimedia.org/wiki/File:Flag_of_Saint_Lucia_%281967%E2%80%931979%29.svg) | PD-user-en |
| Saint Lucia | Q760 | 1979–2002 | drapeau daté | [Flag of Saint Lucia (1979–2002)](https://commons.wikimedia.org/wiki/File:Flag_of_Saint_Lucia_%281979%E2%80%932002%29.svg) | PD-shape |
| Saint Vincent | Q757 | 1969–… | drapeau associé (non daté) | [Flag of Saint Vincent and the Grenadines](https://commons.wikimedia.org/wiki/File:Flag_of_Saint_Vincent_and_the_Grenadines.svg) | PD-shape |
| Samtskhe-Saatabago | Q2029317 | 1468–1506 | drapeau associé (non daté) | [Flag of the Principality of Samtskhe](https://commons.wikimedia.org/wiki/File:Flag_of_the_Principality_of_Samtskhe.svg) | cc-by-sa-4.0 |
| Saxe-Coburg and Gotha | Q3462133 | 1836–1839 | drapeau associé (non daté) | [Flagge Herzogtum Sachsen-Coburg-Gotha (1911-1920)](https://commons.wikimedia.org/wiki/File:Flagge_Herzogtum_Sachsen-Coburg-Gotha_%281911-1920%29.svg) | PD-shape |
| Saxe-Meiningen | Q157710 | 1826–1911 | drapeau daté | [Flagge Herzogtum Sachsen-Coburg-Gotha (1826-1911)](https://commons.wikimedia.org/wiki/File:Flagge_Herzogtum_Sachsen-Coburg-Gotha_%281826-1911%29.svg) | PD-Flag-Germany |
| Second French Empire | Q71092 | 1852–1870 | drapeau associé (non daté) | [Flag of France](https://commons.wikimedia.org/wiki/File:Flag_of_France.svg) | PD-simple |
| Second Mexican Empire | Q371334 | 1864–1866 | drapeau associé (non daté) | [Flag of the Second Mexican Empire](https://commons.wikimedia.org/wiki/File:Flag_of_the_Second_Mexican_Empire.svg) | PD-Coa-Mexico |
| Second Polish Republic | Q207272 | 1919–1928 | drapeau daté | [Flag of Poland (1919–1928)](https://commons.wikimedia.org/wiki/File:Flag_of_Poland_%281919%E2%80%931928%29.svg) | PD-shape |
| Second Polish Republic | Q207272 | 1928–1980 | drapeau daté | [Flag of Poland (1928–1980)](https://commons.wikimedia.org/wiki/File:Flag_of_Poland_%281928%E2%80%931980%29.svg) | PD-shape |
| Second Syrian Republic | Q146885 | 1946–1957 | drapeau associé (non daté) | [Flag of Syria (1930–1958, 1961–1963)](https://commons.wikimedia.org/wiki/File:Flag_of_Syria_%281930%E2%80%931958%2C_1961%E2%80%931963%29.svg) | PD-self |
| Septinsular Republic | Q1077630 | 1800–1819 | drapeau associé (non daté) | [Flag of the Septinsular Republic](https://commons.wikimedia.org/wiki/File:Flag_of_the_Septinsular_Republic.svg) | PD-self |
| Serbia-Montenegro | Q37024 | 1992–2006 | drapeau daté | [Flag of Serbia and Montenegro (1992–2006)](https://commons.wikimedia.org/wiki/File:Flag_of_Serbia_and_Montenegro_%281992%E2%80%932006%29.svg) | PD-SCGGov |
| Serbian Despots | Q878319 | 1375–1421 | drapeau associé (non daté) | [Flag of the Serbian Despotate](https://commons.wikimedia.org/wiki/File:Flag_of_the_Serbian_Despotate.svg) | cc-by-sa-3.0 |
| Seychelles | Q1042 | 1961–1976 | drapeau daté | [Flag of Seychelles (1961–1976)](https://commons.wikimedia.org/wiki/File:Flag_of_Seychelles_%281961%E2%80%931976%29.svg) | cc-zero |
| Seychelles | Q1042 | 1976–1977 | drapeau daté | [Flag of Seychelles (1976–1977)](https://commons.wikimedia.org/wiki/File:Flag_of_Seychelles_%281976%E2%80%931977%29.svg) | PD-user-en |
| Seychelles | Q1042 | 1977–1996 | drapeau daté | [Flag of Seychelles (1977–1996)](https://commons.wikimedia.org/wiki/File:Flag_of_Seychelles_%281977%E2%80%931996%29.svg) | PD-user-en |
| Socialist Federal Republic of Yugoslavia | Q83286 | 1946–1992 | drapeau daté | [Flag of Yugoslavia (1946-1992)](https://commons.wikimedia.org/wiki/File:Flag_of_Yugoslavia_%281946-1992%29.svg) | PD-ineligible |
| Socialist Republic of Romania | Q842794 | 1965–1989 | drapeau daté | [Flag of Romania (1965–1989)](https://commons.wikimedia.org/wiki/File:Flag_of_Romania_%281965%E2%80%931989%29.svg) | PD-RO-exempt |
| Socialist Republic of Vietnam | Q881 | 1976–… | drapeau associé (non daté) | [Flag of Vietnam](https://commons.wikimedia.org/wiki/File:Flag_of_Vietnam.svg) | PD-Vietnam |
| Solomon Islands | Q685 | 1978–… | drapeau associé (non daté) | [Flag of the Solomon Islands](https://commons.wikimedia.org/wiki/File:Flag_of_the_Solomon_Islands.svg) | PD-shape |
| South Africa | Q258 | 1928–1994 | drapeau daté | [Flag of South Africa (1928–1994, dark colors)](https://commons.wikimedia.org/wiki/File:Flag_of_South_Africa_%281928%E2%80%931994%2C_dark_colors%29.svg) | PD-South-Africa-exempt |
| South Sudan | Q958 | 2011–… | drapeau associé (non daté) | [Flag of South Sudan](https://commons.wikimedia.org/wiki/File:Flag_of_South_Sudan.svg) | PD-Sudan |
| Southern Xiongnu / Xiongnu | Q188836 | -208–153 | drapeau associé (non daté) | [Flag of Xiongnu (16 Great Turkic Empires)](https://commons.wikimedia.org/wiki/File:Flag_of_Xiongnu_%2816_Great_Turkic_Empires%29.svg) | cc-zero |
| Sovereign Principality of the United Netherlands | Q774783 | 1813–1814 | drapeau associé (non daté) | [Flag of the Netherlands](https://commons.wikimedia.org/wiki/File:Flag_of_the_Netherlands.svg) | PD-shape |
| Spanish Empire | Q80702 | 1785–1873 | drapeau daté | [Flag of Spain (1785–1873, 1875–1931)](https://commons.wikimedia.org/wiki/File:Flag_of_Spain_%281785%E2%80%931873%2C_1875%E2%80%931931%29.svg) | Cc-by-sa-3.0 |
| Spanish Empire | Q80702 | 1873–1874 | drapeau daté | [Flag of Spain (1873–1874)](https://commons.wikimedia.org/wiki/File:Flag_of_Spain_%281873%E2%80%931874%29.svg) | cc-by-sa-2.5 |
| Spanish Empire | Q80702 | 1875–1931 | drapeau daté | [Flag of Spain (1785–1873, 1875–1931)](https://commons.wikimedia.org/wiki/File:Flag_of_Spain_%281785%E2%80%931873%2C_1875%E2%80%931931%29.svg) | Cc-by-sa-3.0 |
| State of Buenos Aires | Q6553448 | 1852–1861 | drapeau daté | [Flag of the State of Buenos Aires (1852-1861)](https://commons.wikimedia.org/wiki/File:Flag_of_the_State_of_Buenos_Aires_%281852-1861%29.svg) | cc-by-sa-3.0 |
| State of Eritrea | Q986 | 1992–… | drapeau associé (non daté) | [Flag of Eritrea](https://commons.wikimedia.org/wiki/File:Flag_of_Eritrea.svg) | PD-OpenClipart |
| State of Libya | Q1016 | 2014–… | drapeau associé (non daté) | [Flag of Libya](https://commons.wikimedia.org/wiki/File:Flag_of_Libya.svg) | PD-Libya |
| Sultan of Yogyakarta | Q1050326 | 1744–1829 | emblème (non daté) | [Yogyakarta Sultanate Hamengkubhuwono X Emblem](https://commons.wikimedia.org/wiki/File:Yogyakarta_Sultanate_Hamengkubhuwono_X_Emblem.svg) | cc-by-sa-3.0 |
| Sultanate of Banjar | Q1660566 | 1526–1859 | drapeau associé (non daté) | [Banjar Sultanate Flag](https://commons.wikimedia.org/wiki/File:Banjar_Sultanate_Flag.svg) | cc-by-sa-4.0 |
| Sultanate of Banten | Q734867 | 1527–1808 | drapeau associé (non daté) | [Flag of Banten](https://commons.wikimedia.org/wiki/File:Flag_of_Banten.svg) | cc-by-sa-3.0 |
| Sultanate of Bengal | Q4083686 | 1344–1533 | drapeau associé (non daté) | [Bengal sultanate flag reconstruction](https://commons.wikimedia.org/wiki/File:Bengal_sultanate_flag_reconstruction.svg) | PD-self |
| Sultanate of Gowa | Q1408641 | 1512–1669 | drapeau associé (non daté) | [Flag of the Sultanate of Gowa](https://commons.wikimedia.org/wiki/File:Flag_of_the_Sultanate_of_Gowa.svg) | cc-zero |
| Sultanate of Johor | Q1150344 | 1528–1884 | drapeau associé (non daté) | [Flag of Johor](https://commons.wikimedia.org/wiki/File:Flag_of_Johor.svg) | PD-shape |
| Sultanate of Maguindanao | Q248572 | 1521–1852 | drapeau associé (non daté) | [Flag of Maguindanao](https://commons.wikimedia.org/wiki/File:Flag_of_Maguindanao.svg) | PD-self |
| Sultanate of Muscat and Oman | Q157734 | 1900–1946 | drapeau associé (non daté) | [Flag of Muscat](https://commons.wikimedia.org/wiki/File:Flag_of_Muscat.svg) | PD-user-en |
| Sultanate of Sukadana | Q3446232 | 1619–1833 | drapeau associé (non daté) | [Flag of Sultanate of Matan](https://commons.wikimedia.org/wiki/File:Flag_of_Sultanate_of_Matan.svg) | cc-by-sa-4.0 |
| Sultanate of Sulu | Q422065 | 1459–1879 | drapeau associé (non daté) | [Late 19th Century Flag of Sulu](https://commons.wikimedia.org/wiki/File:Late_19th_Century_Flag_of_Sulu.svg) | PD-user-en |
| Sultanate of Zanzibar | Q157904 | 1963–1963 | drapeau associé (non daté) | [Flag of the Sultanate of Zanzibar (1963)](https://commons.wikimedia.org/wiki/File:Flag_of_the_Sultanate_of_Zanzibar_%281963%29.svg) | cc-by-sa-3.0 |
| Surakarta Sunanate | Q2122499 | 1744–1829 | drapeau associé (non daté) | [Flag of Sunanate of Surakarta](https://commons.wikimedia.org/wiki/File:Flag_of_Sunanate_of_Surakarta.svg) | cc-by-sa-4.0 |
| Swedish Empire | Q215443 | 1562–1650 | drapeau daté | [Flag of Sweden (1562–1650)](https://commons.wikimedia.org/wiki/File:Flag_of_Sweden_%281562%E2%80%931650%29.svg) | PD-self |
| São Tomé and Príncipe | Q1039 | 1975–… | drapeau associé (non daté) | [Flag of São Tomé and Príncipe](https://commons.wikimedia.org/wiki/File:Flag_of_S%C3%A3o_Tom%C3%A9_and_Pr%C3%ADncipe.svg) | PD-shape |
| Taliban | Q42418 | 1994–2005 | drapeau associé (non daté) | [Flag of the Taliban](https://commons.wikimedia.org/wiki/File:Flag_of_the_Taliban.svg) | PD-ancient-script |
| Tangier International Zone | Q3497642 | 1912–1957 | drapeau associé (non daté) | [Flag of the Tangier International Zone](https://commons.wikimedia.org/wiki/File:Flag_of_the_Tangier_International_Zone.svg) | cc-by-sa-4.0 |
| Tenochtitlan | Q13695 | 1325–1428 | blason (non daté) | [Tenochtitlan Glyph ZP](https://commons.wikimedia.org/wiki/File:Tenochtitlan_Glyph_ZP.svg) | PD-self |
| Third Hellenic Republic | Q17765809 | 1974–… | drapeau associé (non daté) | [Flag of Greece](https://commons.wikimedia.org/wiki/File:Flag_of_Greece.svg) | PD-ineligible |
| Thonburi Kingdom | Q1115291 | 1767–1781 | drapeau associé (non daté) | [Flag of Thailand (Ayutthaya period)](https://commons.wikimedia.org/wiki/File:Flag_of_Thailand_%28Ayutthaya_period%29.svg) | PD-geometry |
| Tibetan Empire | Q2431480 | 618–849 | drapeau associé (non daté) | [Tibetan snow leopard](https://commons.wikimedia.org/wiki/File:Tibetan_snow_leopard.svg) | PD-old |
| Tsardom of Russia | Q186096 | 1668–1693 | drapeau daté | [Flag of Russia (1668–1693)](https://commons.wikimedia.org/wiki/File:Flag_of_Russia_%281668%E2%80%931693%29.svg) | PD-RU-exempt |
| Turkish Republic of Northern Cyprus | Q23681 | 1976–… | drapeau associé (non daté) | [Flag of the Turkish Republic of Northern Cyprus](https://commons.wikimedia.org/wiki/File:Flag_of_the_Turkish_Republic_of_Northern_Cyprus.svg) | PD-shape |
| Turkmenistan | Q874 | 1992–1997 | drapeau daté | [Flag of Turkmenistan (1992–1997)](https://commons.wikimedia.org/wiki/File:Flag_of_Turkmenistan_%281992%E2%80%931997%29.svg) | PD-TK-exempt |
| Turkmenistan | Q874 | 1997–2001 | drapeau daté | [Flag of Turkmenistan (1997–2001)](https://commons.wikimedia.org/wiki/File:Flag_of_Turkmenistan_%281997%E2%80%932001%29.svg) | PD-TK-exempt |
| Tver | Q2288 | 1294–1486 | drapeau associé (non daté) | [Flag of Tver](https://commons.wikimedia.org/wiki/File:Flag_of_Tver.svg) | PD-RU-exempt |
| Tây Sơn dynasty | Q1034173 | 1775–1802 | blason (non daté) | [Triều đường chi ấn](https://commons.wikimedia.org/wiki/File:Tri%E1%BB%81u_%C4%91%C6%B0%E1%BB%9Dng_chi_%E1%BA%A5n.svg) | PD-Vietnam |
| Ukrainian People's Republic | Q1508143 | 1917–1921 | drapeau daté | [Flag of Ukraine (1917–1921)](https://commons.wikimedia.org/wiki/File:Flag_of_Ukraine_%281917%E2%80%931921%29.svg) | PD-retouched-user |
| Union of Soviet Socialist Republics | Q15180 | 1922–1923 | drapeau daté | [Flag of the Soviet Union (1922–1923)](https://commons.wikimedia.org/wiki/File:Flag_of_the_Soviet_Union_%281922%E2%80%931923%29.svg) | PD-RU-exempt |
| Union of Soviet Socialist Republics | Q15180 | 1924–1936 | drapeau daté | [Flag of the Soviet Union (1924–1936)](https://commons.wikimedia.org/wiki/File:Flag_of_the_Soviet_Union_%281924%E2%80%931936%29.svg) | PD-RU-exempt |
| Union of Soviet Socialist Republics | Q15180 | 1936–1955 | drapeau daté | [Flag of the Soviet Union (1936 – 1955)](https://commons.wikimedia.org/wiki/File:Flag_of_the_Soviet_Union_%281936_%E2%80%93_1955%29.svg) | PD-Russia |
| United Arab Emirates | Q878 | 1971–… | drapeau associé (non daté) | [Flag of the United Arab Emirates](https://commons.wikimedia.org/wiki/File:Flag_of_the_United_Arab_Emirates.svg) | PD-ineligible |
| United Arab Republic | Q170468 | 1958–1971 | drapeau daté | [Flag of the United Arab Republic (1958–1971), Flag of Syria (1980–2024)](https://commons.wikimedia.org/wiki/File:Flag_of_the_United_Arab_Republic_%281958%E2%80%931971%29%2C_Flag_of_Syria_%281980%E2%80%932024%29.svg) | PD-Egypt |
| United Kingdoms of Sweden and Norway | Q62589 | 1844–1905 | drapeau daté | [Jack of Sweden and Norway (1844–1905)](https://commons.wikimedia.org/wiki/File:Jack_of_Sweden_and_Norway_%281844%E2%80%931905%29.svg) | PD-EdictGov |
| United Provinces of Central America | Q190025 | 1823–1839 | drapeau associé (non daté) | [Flag of the Federal Republic of Central America](https://commons.wikimedia.org/wiki/File:Flag_of_the_Federal_Republic_of_Central_America.svg) | cc-by-sa-2.5 |
| United States of America | Q30 | 1777–1795 | drapeau daté | [Flag of the United States (1777–1795)](https://commons.wikimedia.org/wiki/File:Flag_of_the_United_States_%281777%E2%80%931795%29.svg) | PD-self |
| United States of America | Q30 | 1795–1818 | drapeau daté | [Flag of the United States (1795-1818)](https://commons.wikimedia.org/wiki/File:Flag_of_the_United_States_%281795-1818%29.svg) | PD-self |
| United States of America | Q30 | 1818–1819 | drapeau daté | [Flag of the United States (1818–1819)](https://commons.wikimedia.org/wiki/File:Flag_of_the_United_States_%281818%E2%80%931819%29.svg) | PD-self |
| United States of America | Q30 | 1819–1820 | drapeau daté | [Flag of the United States (1819–1820)](https://commons.wikimedia.org/wiki/File:Flag_of_the_United_States_%281819%E2%80%931820%29.svg) | PD-self |
| United States of America | Q30 | 1820–1822 | drapeau daté | [Flag of the United States (1820–1822)](https://commons.wikimedia.org/wiki/File:Flag_of_the_United_States_%281820%E2%80%931822%29.svg) | PD-self |
| United States of America | Q30 | 1822–1836 | drapeau daté | [Flag of the United States (1822–1836)](https://commons.wikimedia.org/wiki/File:Flag_of_the_United_States_%281822%E2%80%931836%29.svg) | PD-old-assumed |
| United States of America | Q30 | 1836–1837 | drapeau daté | [Flag of the United States (1836–1837)](https://commons.wikimedia.org/wiki/File:Flag_of_the_United_States_%281836%E2%80%931837%29.svg) | PD-self |
| United States of America | Q30 | 1837–1845 | drapeau daté | [Flag of the United States (1837–1845)](https://commons.wikimedia.org/wiki/File:Flag_of_the_United_States_%281837%E2%80%931845%29.svg) | PD-self |
| United States of America | Q30 | 1845–1846 | drapeau daté | [Flag of the United States (1845–1846)](https://commons.wikimedia.org/wiki/File:Flag_of_the_United_States_%281845%E2%80%931846%29.svg) | PD-self |
| United States of America | Q30 | 1846–1847 | drapeau daté | [Flag of the United States (1846–1847)](https://commons.wikimedia.org/wiki/File:Flag_of_the_United_States_%281846%E2%80%931847%29.svg) | PD-self |
| United States of America | Q30 | 1847–1848 | drapeau daté | [Flag of the United States (1847–1848)](https://commons.wikimedia.org/wiki/File:Flag_of_the_United_States_%281847%E2%80%931848%29.svg) | PD-self |
| United States of America | Q30 | 1848–1851 | drapeau daté | [Flag of the United States (1848–1851)](https://commons.wikimedia.org/wiki/File:Flag_of_the_United_States_%281848%E2%80%931851%29.svg) | PD-self |
| United States of America | Q30 | 1851–1858 | drapeau daté | [Flag of the United States (1851–1858)](https://commons.wikimedia.org/wiki/File:Flag_of_the_United_States_%281851%E2%80%931858%29.svg) | PD-self |
| United States of America | Q30 | 1858–1859 | drapeau daté | [Flag of the United States (1858–1859)](https://commons.wikimedia.org/wiki/File:Flag_of_the_United_States_%281858%E2%80%931859%29.svg) | PD-self |
| United States of America | Q30 | 1859–1861 | drapeau daté | [Flag of the United States (1859–1861)](https://commons.wikimedia.org/wiki/File:Flag_of_the_United_States_%281859%E2%80%931861%29.svg) | PD-self |
| United States of America | Q30 | 1861–1863 | drapeau daté | [Flag of the United States (1861–1863)](https://commons.wikimedia.org/wiki/File:Flag_of_the_United_States_%281861%E2%80%931863%29.svg) | PD-old-assumed |
| United States of America | Q30 | 1865–1867 | drapeau daté | [Flag of the United States (1865–1867)](https://commons.wikimedia.org/wiki/File:Flag_of_the_United_States_%281865%E2%80%931867%29.svg) | PD-self |
| United States of America | Q30 | 1867–1877 | drapeau daté | [Flag of the United States (1867-1877)](https://commons.wikimedia.org/wiki/File:Flag_of_the_United_States_%281867-1877%29.svg) | PD-old |
| United States of America | Q30 | 1877–1890 | drapeau daté | [Flag of the United States (1877–1890)](https://commons.wikimedia.org/wiki/File:Flag_of_the_United_States_%281877%E2%80%931890%29.svg) | PD-user-retouched |
| United States of America | Q30 | 1890–1891 | drapeau daté | [Flag of the United States (1890–1891)](https://commons.wikimedia.org/wiki/File:Flag_of_the_United_States_%281890%E2%80%931891%29.svg) | PD-self |
| United States of America | Q30 | 1891–1896 | drapeau daté | [Flag of the United States (1891–1896)](https://commons.wikimedia.org/wiki/File:Flag_of_the_United_States_%281891%E2%80%931896%29.svg) | PD-self |
| United States of America | Q30 | 1896–1908 | drapeau daté | [Flag of the United States (1896–1908)](https://commons.wikimedia.org/wiki/File:Flag_of_the_United_States_%281896%E2%80%931908%29.svg) | PD-self |
| United States of America | Q30 | 1908–1912 | drapeau daté | [Flag of the United States (1908–1912)](https://commons.wikimedia.org/wiki/File:Flag_of_the_United_States_%281908%E2%80%931912%29.svg) | PD-self |
| United States of America | Q30 | 1912–1959 | drapeau daté | [Flag of the United States (1912-1959)](https://commons.wikimedia.org/wiki/File:Flag_of_the_United_States_%281912-1959%29.svg) | PD-ineligible |
| United States of America | Q30 | 1959–1960 | drapeau daté | [Flag of the United States (1959–1960)](https://commons.wikimedia.org/wiki/File:Flag_of_the_United_States_%281959%E2%80%931960%29.svg) | PD-USGov |
| United States of Colombia | Q1061488 | 1863–1865 | drapeau associé (non daté) | [Flag of Colombia](https://commons.wikimedia.org/wiki/File:Flag_of_Colombia.svg) | PD-Colombia |
| Vanuatu | Q686 | 1980–… | drapeau associé (non daté) | [Flag of Vanuatu](https://commons.wikimedia.org/wiki/File:Flag_of_Vanuatu.svg) | PD-ineligible |
| Vermont Republic | Q1649602 | 1783–1790 | drapeau associé (non daté) | [Flag of the Vermont Republic](https://commons.wikimedia.org/wiki/File:Flag_of_the_Vermont_Republic.svg) | PD-user-en |
| Vichy France | Q69808 | 1940–1943 | drapeau associé (non daté) | [Flag of France](https://commons.wikimedia.org/wiki/File:Flag_of_France.svg) | PD-simple |
| Yugoslav Partisans | Q155198 | 1943–1946 | drapeau daté | [Flag of Yugoslavia (1943–1946)](https://commons.wikimedia.org/wiki/File:Flag_of_Yugoslavia_%281943%E2%80%931946%29.svg) | PD-ineligible |
| Zaire | Q6500954 | 1971–1997 | drapeau daté | [Flag of Zaire (1971–1997)](https://commons.wikimedia.org/wiki/File:Flag_of_Zaire_%281971%E2%80%931997%29.svg) | PD-ineligible |
| Zambia | Q953 | 1964–1996 | drapeau daté | [Flag of Zambia (1964–1996)](https://commons.wikimedia.org/wiki/File:Flag_of_Zambia_%281964%E2%80%931996%29.svg) | PD-Zambia |
| Zimbabwe Rhodesia | Q890120 | 1979–1979 | drapeau daté | [Flag of Zimbabwe Rhodesia (1979)](https://commons.wikimedia.org/wiki/File:Flag_of_Zimbabwe_Rhodesia_%281979%29.svg) | PD-UK-Gov |

## Énoncés écartés : 914

| Raison | Nombre |
|---|---|
| Wikidata sans date et nom de fichier sans période | 450 |
| dates Wikidata | 182 |
| fichier introuvable sur Commons, ou licence pas encore vérifiée | 83 |
| licence non retenue : «  » | 36 |
| énoncé Wikidata déprécié | 23 |
| début en désaccord | 19 |
| fin en désaccord | 13 |
| période chevauchant un autre drapeau du même État | 4 |
| licence non retenue : « Attribution » | 3 |
| période 1848–1849 hors de l'existence de l'État sur la carte | 2 |
| période 1867–1869 hors de l'existence de l'État sur la carte | 2 |
| période 1869–1874 hors de l'existence de l'État sur la carte | 2 |
| période 1874–1896 hors de l'existence de l'État sur la carte | 2 |
| période 1896–1915 hors de l'existence de l'État sur la carte | 2 |
| période 1915–1918 hors de l'existence de l'État sur la carte | 2 |
| période 1946–1949 hors de l'existence de l'État sur la carte | 2 |
| période 1946–1992 hors de l'existence de l'État sur la carte | 2 |
| période 1911–1920 hors de l'existence de l'État sur la carte | 2 |
| période 1920–1920 hors de l'existence de l'État sur la carte | 2 |
| période 1969–1972 hors de l'existence de l'État sur la carte | 1 |
| période 1972–1977 hors de l'existence de l'État sur la carte | 1 |
| période 1977–2011 hors de l'existence de l'État sur la carte | 1 |
| période 1961–1961 hors de l'existence de l'État sur la carte | 1 |
| période 1936–1938 hors de l'existence de l'État sur la carte | 1 |
| période 1977–1981 hors de l'existence de l'État sur la carte | 1 |
| période 1896–1950 hors de l'existence de l'État sur la carte | 1 |
| période 1657–1701 hors de l'existence de l'État sur la carte | 1 |
| période 1822–1853 hors de l'existence de l'État sur la carte | 1 |
| période 1897–1920 hors de l'existence de l'État sur la carte | 1 |
| période 1858–1896 hors de l'existence de l'État sur la carte | 1 |
| période 1937–1954 hors de l'existence de l'État sur la carte | 1 |
| période 1868–1921 hors de l'existence de l'État sur la carte | 1 |
| période 1806–1808 hors de l'existence de l'État sur la carte | 1 |
| période 1808–1811 hors de l'existence de l'État sur la carte | 1 |
| période 1811–… hors de l'existence de l'État sur la carte | 1 |
| période 1867–1918 hors de l'existence de l'État sur la carte | 1 |
| période 1935–1945 hors de l'existence de l'État sur la carte | 1 |
| période 1919–1933 hors de l'existence de l'État sur la carte | 1 |
| période 1919–1927 hors de l'existence de l'État sur la carte | 1 |
| période 1927–1937 hors de l'existence de l'État sur la carte | 1 |
| période 1937–1951 hors de l'existence de l'État sur la carte | 1 |
| période 1968–1971 hors de l'existence de l'État sur la carte | 1 |
| période 1891–1918 hors de l'existence de l'État sur la carte | 1 |
| période 1146–973 hors de l'existence de l'État sur la carte | 1 |
| période 1806–1816 hors de l'existence de l'État sur la carte | 1 |
| période 1992–… hors de l'existence de l'État sur la carte | 1 |
| période 1990–1990 hors de l'existence de l'État sur la carte | 1 |
| période 1870–1966 hors de l'existence de l'État sur la carte | 1 |
| période 1910–1912 hors de l'existence de l'État sur la carte | 1 |
| période 1892–1918 hors de l'existence de l'État sur la carte | 1 |
| période 1301–1382 hors de l'existence de l'État sur la carte | 1 |
| période 1956–1957 hors de l'existence de l'État sur la carte | 1 |
| période 1949–1956 hors de l'existence de l'État sur la carte | 1 |
| période 1989–2003 hors de l'existence de l'État sur la carte | 1 |
| période 895–1000 hors de l'existence de l'État sur la carte | 1 |
| période 1000–1038 hors de l'existence de l'État sur la carte | 1 |
| période 1919–1928 hors de l'existence de l'État sur la carte | 1 |
| période 1918–1940 hors de l'existence de l'État sur la carte | 1 |
| période 1804–1867 hors de l'existence de l'État sur la carte | 1 |
| période 1835–1882 hors de l'existence de l'État sur la carte | 1 |
| période 1882–1918 hors de l'existence de l'État sur la carte | 1 |
| période 1992–2004 hors de l'existence de l'État sur la carte | 1 |
| période 1941–1944 hors de l'existence de l'État sur la carte | 1 |
| période 1495–1521 hors de l'existence de l'État sur la carte | 1 |
| période 1521–1578 hors de l'existence de l'État sur la carte | 1 |
| période 1578–1640 hors de l'existence de l'État sur la carte | 1 |
| période 1640–1667 hors de l'existence de l'État sur la carte | 1 |
| période 1667–1707 hors de l'existence de l'État sur la carte | 1 |
| période 1830–1911 hors de l'existence de l'État sur la carte | 1 |
| période 1248–1385 hors de l'existence de l'État sur la carte | 1 |
| période 1385–1485 hors de l'existence de l'État sur la carte | 1 |
| période 1095–1143 hors de l'existence de l'État sur la carte | 1 |
| période 1143–1185 hors de l'existence de l'État sur la carte | 1 |
| période 1185–1248 hors de l'existence de l'État sur la carte | 1 |
| image non vectorielle | 1 |
| période 1939–1967 hors de l'existence de l'État sur la carte | 1 |
| période 1903–1967 hors de l'existence de l'État sur la carte | 1 |
| période 1956–1962 hors de l'existence de l'État sur la carte | 1 |
| période 2026–… hors de l'existence de l'État sur la carte | 1 |
| période 1844–1867 hors de l'existence de l'État sur la carte | 1 |
| période 1882–1922 hors de l'existence de l'État sur la carte | 1 |
| période 1924–1958 hors de l'existence de l'État sur la carte | 1 |
| période 1821–1823 hors de l'existence de l'État sur la carte | 1 |
| période 1823–1824 hors de l'existence de l'État sur la carte | 1 |
| période 1824–1824 hors de l'existence de l'État sur la carte | 1 |
| période 1972–1980 hors de l'existence de l'État sur la carte | 1 |
| période 2025–… hors de l'existence de l'État sur la carte | 1 |
| période 1880–1901 hors de l'existence de l'État sur la carte | 1 |
| période 1901–1919 hors de l'existence de l'État sur la carte | 1 |
| période 1909–1926 hors de l'existence de l'État sur la carte | 1 |
| période 1926–1928 hors de l'existence de l'État sur la carte | 1 |
| période 1928–1928 hors de l'existence de l'État sur la carte | 1 |
| période 1928–1929 hors de l'existence de l'État sur la carte | 1 |
| période 1929–1929 hors de l'existence de l'État sur la carte | 1 |
| période 1929–1930 hors de l'existence de l'État sur la carte | 1 |
| période 1931–1973 hors de l'existence de l'État sur la carte | 1 |
| période 1973–1974 hors de l'existence de l'État sur la carte | 1 |
| période 1875–1948 hors de l'existence de l'État sur la carte | 1 |
| période 1957–1958 hors de l'existence de l'État sur la carte | 1 |
| période 1968–1979 hors de l'existence de l'État sur la carte | 1 |

Le détail de chaque énoncé écarté est dans `scripts/historique/drapeaux_ecartes.json`. Un drapeau écarté n'est pas faux : il n'est simplement pas établi par deux indications concordantes ; on peut l'ajouter plus tard avec une source solide (voir `docs/chantiers/historique.md`).
