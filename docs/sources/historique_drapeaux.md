# Drapeaux de la carte historique — registre des sources (généré)

Fichier **généré** par `scripts/historique/generer_doc_drapeaux.py` (ne pas l'éditer à la main).

**Règle (exactitude avant couverture).** Un drapeau n'est affiché pour un État et une année que si **deux indications indépendantes concordent** : (1) l'énoncé « drapeau » de Wikidata pour cet État porte une date de début et/ou de fin ; (2) le **nom du fichier** sur Wikimedia Commons donne la même période (écart toléré : 1 an). La période doit recouper l'existence de l'État sur la carte ; deux drapeaux d'un même État qui se chevauchent sont tous deux écartés ; l'image doit avoir une licence libre vérifiée sur Commons (domaine public, CC0, CC BY, CC BY-SA) et peser moins de 60 Ko. Sans période qui contienne l'année affichée, **aucun drapeau** n'est montré (jamais le drapeau actuel par défaut). L'année d'un changement de drapeau appartient au nouveau drapeau. Wikidata et Commons sont des pistes recoupées entre elles, pas des preuves : les drapeaux anciens peuvent être des reconstitutions faites par des contributeurs de Commons.

**Sources** : Wikidata (propriété P41 « image du drapeau » et qualificatifs P580/P582), requête du 2026-12-27, licence CC0 — https://www.wikidata.org ; Wikimedia Commons (noms, licences et images des fichiers), consulté lors de la construction — https://commons.wikimedia.org . Fiabilité : tertiaire / à recouper (communautaire).

Données brutes conservées : `scripts/historique/wikidata_drapeaux_brut.json` (réponse Wikidata), `commons_drapeaux_brut.json` (réponse Commons), `drapeaux_ecartes.json` (énoncés écartés et raison). **Emblèmes** (bannière, étendard, blason, emblème, sceau) : un fichier n'est retenu que si Wikidata (P41, P94, P158) ET l'encadré (infobox) de l'article Wikipédia de l'État donnent le même fichier ; données brutes `wikidata_emblemes_brut.json`, `wikipedia_infobox_brut.json` ; résultat `emblemes_candidats.json`.

## Drapeaux retenus : 823 périodes pour 603 États

| État (nom Cliopatria) | Identifiant Wikidata | Période | Nature | Fichier Commons | Licence |
|---|---|---|---|---|---|
| Abbasid Caliphate / Abbasid Caliphate/Buyid Dynasty | Q12536 | 750–1259 | drapeau associé (non daté) | [Black flag](https://commons.wikimedia.org/wiki/File:Black_flag.svg) | PD-shape |
| Achaemenid Empire | Q389688 | -700–… | reconstitution moderne | [Standard of Cyrus the Great](https://commons.wikimedia.org/wiki/File:Standard_of_Cyrus_the_Great.svg) | PD-self |
| Adal Sultanate / Sultanate of Harar | Q2365048 | 1415–1578 | drapeau associé (non daté) | [Flag of Adal Sultanate](https://commons.wikimedia.org/wiki/File:Flag_of_Adal_Sultanate.svg) | PD-shape |
| Afghanistan | Q889 | 1978–1978 | drapeau daté | [Flag of Afghanistan (1978)](https://commons.wikimedia.org/wiki/File:Flag_of_Afghanistan_%281978%29.svg) | PD-shape |
| Afghanistan | Q889 | 1980–1987 | drapeau daté | [Flag of Afghanistan (1980–1987)](https://commons.wikimedia.org/wiki/File:Flag_of_Afghanistan_%281980%E2%80%931987%29.svg) | PD-Afghanistan |
| Afghanistan | Q889 | 1992–1992 | drapeau daté | [Flag of Afghanistan (1992)](https://commons.wikimedia.org/wiki/File:Flag_of_Afghanistan_%281992%29.svg) | pd-textlogo |
| Afghanistan | Q889 | 1996–1997 | drapeau daté | [Flag of Taliban (original)](https://commons.wikimedia.org/wiki/File:Flag_of_Taliban_%28original%29.svg) | PD-shape |
| Afghanistan | Q889 | 2001–2002 | drapeau daté | [Flag of Afghanistan (2001–2002)](https://commons.wikimedia.org/wiki/File:Flag_of_Afghanistan_%282001%E2%80%932002%29.svg) | Cc-by-sa-3.0 |
| Afghanistan | Q889 | 2004–2013 | drapeau daté | [Flag of Afghanistan (2004–2021, variant)](https://commons.wikimedia.org/wiki/File:Flag_of_Afghanistan_%282004%E2%80%932021%2C_variant%29.svg) | PD-Afghanistan |
| Afghanistan | Q889 | 2013–2021 | drapeau daté | [Flag of Afghanistan (2013–2021)](https://commons.wikimedia.org/wiki/File:Flag_of_Afghanistan_%282013%E2%80%932021%29.svg) | PD-Afghanistan |
| Afghanistan | Q889 | 2021–… | drapeau daté | [Flag of the Taliban](https://commons.wikimedia.org/wiki/File:Flag_of_the_Taliban.svg) | PD-ancient-script |
| Ahmadnagar Sultanate | Q400998 | 1490–1652 | drapeau associé (non daté) — source unique | [Flag of the Ahmadnagar Sultanate](https://commons.wikimedia.org/wiki/File:Flag_of_the_Ahmadnagar_Sultanate.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Albania | Q222 | 1912–1914 | drapeau daté | [Flag of Albanian Provisional Government (1912-1914)](https://commons.wikimedia.org/wiki/File:Flag_of_Albanian_Provisional_Government_%281912-1914%29.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Albania | Q222 | 1914–1920 | drapeau daté | [Flag of Albania (1914–1920)](https://commons.wikimedia.org/wiki/File:Flag_of_Albania_%281914%E2%80%931920%29.svg) | PD-author |
| Albania | Q222 | 1920–1926 | drapeau daté | [Flag of Albania (1920–1926)](https://commons.wikimedia.org/wiki/File:Flag_of_Albania_%281920%E2%80%931926%29.svg) | PD-self |
| Albania | Q222 | 1926–1928 | drapeau daté | [Flag of Albania (1926–1928)](https://commons.wikimedia.org/wiki/File:Flag_of_Albania_%281926%E2%80%931928%29.svg) | PD-user-en |
| Albania | Q222 | 1939–1943 | drapeau daté | [Flag of Albania (1939–1943)](https://commons.wikimedia.org/wiki/File:Flag_of_Albania_%281939%E2%80%931943%29.svg) | PD-self |
| Albania | Q222 | 1943–1944 | drapeau daté | [Flag of Albania (1943–1944)](https://commons.wikimedia.org/wiki/File:Flag_of_Albania_%281943%E2%80%931944%29.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Albania | Q222 | 1944–1946 | drapeau daté | [Flag of Albania (1944–1946)](https://commons.wikimedia.org/wiki/File:Flag_of_Albania_%281944%E2%80%931946%29.svg) | PD-Albania-exempt |
| Antigua and Barbuda | Q781 | 1962–1967 | drapeau daté | [Flag of Antigua and Barbuda (1962–1967)](https://commons.wikimedia.org/wiki/File:Flag_of_Antigua_and_Barbuda_%281962%E2%80%931967%29.svg) | cc-by-sa-4.0 |
| Antigua and Barbuda | Q781 | 1997–… | drapeau daté | [Flag of Antigua and Barbuda](https://commons.wikimedia.org/wiki/File:Flag_of_Antigua_and_Barbuda.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Aq Qoyunlu | Q555994 | 1407–1507 | drapeau associé (non daté) — source unique | [راية اوزون حسن](https://commons.wikimedia.org/wiki/File:%D8%B1%D8%A7%D9%8A%D8%A9_%D8%A7%D9%88%D8%B2%D9%88%D9%86_%D8%AD%D8%B3%D9%86.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Arab Federation | Q146713 | 1958–1959 | drapeau associé (non daté) | [Flag of the Arab Federation](https://commons.wikimedia.org/wiki/File:Flag_of_the_Arab_Federation.svg) | PD-Iraq |
| Arab Republic of Egypt / Republic of Egypt | Q79 | 1922–1958 | drapeau daté | [Flag of Egypt (1922-1958)](https://commons.wikimedia.org/wiki/File:Flag_of_Egypt_%281922-1958%29.svg) | PD-user |
| Arab Republic of Egypt / Republic of Egypt | Q79 | 1972–1984 | drapeau daté | [Flag of Egypt (1972–1984)](https://commons.wikimedia.org/wiki/File:Flag_of_Egypt_%281972%E2%80%931984%29.svg) | PD-self |
| Arab Republic of Egypt / Republic of Egypt | Q79 | 1984–… | drapeau daté | [Flag of Egypt](https://commons.wikimedia.org/wiki/File:Flag_of_Egypt.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Arab Socialist Ba'ath Party | Q16243030 | 1967–1972 | drapeau associé (non daté) | [Flag of the Ba'ath Party](https://commons.wikimedia.org/wiki/File:Flag_of_the_Ba%27ath_Party.svg) | PD-Syria |
| Argentine Confederation | Q832554 | -700–… | drapeau daté — source unique | [Flag of the Argentine Confederation](https://commons.wikimedia.org/wiki/File:Flag_of_the_Argentine_Confederation.svg) | PD-old-100 |
| Argentine Republic | Q414 | 1812–1985 | drapeau daté | [Flag of Argentina (civil)](https://commons.wikimedia.org/wiki/File:Flag_of_Argentina_%28civil%29.svg) | PD-Argentina |
| Argentine Republic | Q414 | 1985–… | drapeau daté — source unique | [Flag of Argentina](https://commons.wikimedia.org/wiki/File:Flag_of_Argentina.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Armenia / Republic of Armenia | Q399 | 1990–… | drapeau daté | [Flag of Armenia](https://commons.wikimedia.org/wiki/File:Flag_of_Armenia.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Ashanti Empire | Q722071 | 1702–1897 | drapeau associé (non daté) | [Flag of Ashanti](https://commons.wikimedia.org/wiki/File:Flag_of_Ashanti.svg) | PD-self |
| Ashikaga Shogunate | Q1154406 | 1336–1571 | blason (non daté) | [Ashikaga mon](https://commons.wikimedia.org/wiki/File:Ashikaga_mon.svg) | Cc-by-sa-3.0 |
| Austrian Empire | Q131964 | 1804–1866 | drapeau associé (non daté) | [Flag of the Habsburg Monarchy](https://commons.wikimedia.org/wiki/File:Flag_of_the_Habsburg_Monarchy.svg) | PD-shape |
| Ayutthaya Kingdom | Q841364 | 1350–1766 | drapeau associé (non daté) | [Flag of Thailand (Ayutthaya period)](https://commons.wikimedia.org/wiki/File:Flag_of_Thailand_%28Ayutthaya_period%29.svg) | PD-geometry |
| Ayyubid Sultanate | Q180114 | -700–… | reconstitution moderne — source unique | [Flag of Ayyubid Dynasty](https://commons.wikimedia.org/wiki/File:Flag_of_Ayyubid_Dynasty.svg) | PD-ineligible |
| Azerbaijan Democratic Republic / Republic of Azerbaijan | Q227 | 1991–2013 | drapeau daté | [Flag of Azerbaijan (1991–2013)](https://commons.wikimedia.org/wiki/File:Flag_of_Azerbaijan_%281991%E2%80%932013%29.svg) | PD-shape |
| Azerbaijan Democratic Republic / Republic of Azerbaijan | Q227 | 2013–… | drapeau daté | [Flag of Azerbaijan](https://commons.wikimedia.org/wiki/File:Flag_of_Azerbaijan.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Aztec Triple Alliance | Q2608489 | 1429–1520 | drapeau associé (non daté) | [Glyphs for the member States of the Aztec Triple Alliance](https://commons.wikimedia.org/wiki/File:Glyphs_for_the_member_States_of_the_Aztec_Triple_Alliance.svg) | cc-by-sa-4.0 |
| Ba'athist Syria / Republic of Syria | Q858 | 1961–1963 | drapeau daté | [Flag of Syria (1930–1958, 1961–1963)](https://commons.wikimedia.org/wiki/File:Flag_of_Syria_%281930%E2%80%931958%2C_1961%E2%80%931963%29.svg) | PD-self |
| Bahrain / Kingdom of Bahrain | Q398 | 1932–1972 | drapeau daté | [Flag of Bahrain (1932–1972)](https://commons.wikimedia.org/wiki/File:Flag_of_Bahrain_%281932%E2%80%931972%29.svg) | PD-user-en |
| Bahrain / Kingdom of Bahrain | Q398 | 1972–2002 | drapeau daté | [Flag of Bahrain (1972–2002)](https://commons.wikimedia.org/wiki/File:Flag_of_Bahrain_%281972%E2%80%932002%29.svg) | PD-Bahrain |
| Bahrain / Kingdom of Bahrain | Q398 | 2002–… | drapeau daté | [Flag of Bahrain](https://commons.wikimedia.org/wiki/File:Flag_of_Bahrain.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Banate of Bosnia | Q3627069 | 1188–1376 | drapeau associé (non daté) | [Banate of Bosnia flag of Stjepan II Kotromanic](https://commons.wikimedia.org/wiki/File:Banate_of_Bosnia_flag_of_Stjepan_II_Kotromanic.svg) | cc-by-sa-4.0 |
| Barbados | Q244 | 1967–… | drapeau associé (non daté) | [Flag of Barbados](https://commons.wikimedia.org/wiki/File:Flag_of_Barbados.svg) | PD-ineligible |
| Batavian Republic | Q188553 | 1795–1810 | drapeau associé (non daté) | [Bataafse Republiek nationale vlag](https://commons.wikimedia.org/wiki/File:Bataafse_Republiek_nationale_vlag.svg) | PD-shape |
| Belize | Q242 | 1981–… | drapeau associé (non daté) | [Flag of Belize](https://commons.wikimedia.org/wiki/File:Flag_of_Belize.svg) | PD-ineligible |
| Beylik of Aydin | Q717112 | 1300–1428 | drapeau associé (non daté) — source unique | [Flag of the Beylik of Aydin](https://commons.wikimedia.org/wiki/File:Flag_of_the_Beylik_of_Aydin.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Beylik of Tunis | Q4899891 | 1831–1881 | drapeau daté | [Flag of the Beylik of Tunis (1831–1881) and Tunisia (1881–1959)](https://commons.wikimedia.org/wiki/File:Flag_of_the_Beylik_of_Tunis_%281831%E2%80%931881%29_and_Tunisia_%281881%E2%80%931959%29.svg) | PD-old-100-1923 |
| Bolivia | Q750 | 1851–… | drapeau daté | [Bandera de Bolivia (Estado)](https://commons.wikimedia.org/wiki/File:Bandera_de_Bolivia_%28Estado%29.svg) | PD-self |
| Bornu Empire / Empire of Kanem | Q1139762 | 1072–1894 | drapeau associé (non daté) | [Kanem flag from dulcerta 1339-pt](https://commons.wikimedia.org/wiki/File:Kanem_flag_from_dulcerta_1339-pt.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Bosnia and Herzegovina | Q225 | 1992–1998 | drapeau daté | [Flag of Bosnia and Herzegovina (1992–1998)](https://commons.wikimedia.org/wiki/File:Flag_of_Bosnia_and_Herzegovina_%281992%E2%80%931998%29.svg) | PD-BH-exempt |
| Bosnia and Herzegovina | Q225 | 1998–… | drapeau daté | [Flag of Bosnia and Herzegovina](https://commons.wikimedia.org/wiki/File:Flag_of_Bosnia_and_Herzegovina.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Bourbon Kingdom of France | Q207162 | 1815–1847 | drapeau associé (non daté) | [Drapeau france ancien regime](https://commons.wikimedia.org/wiki/File:Drapeau_france_ancien_regime.svg) | PD-self |
| Brandenburg-Prussia | Q157367 | 1657–1701 | drapeau daté | [Flag of Brandenburg (1657-1701)](https://commons.wikimedia.org/wiki/File:Flag_of_Brandenburg_%281657-1701%29.svg) | Cc-by-sa-3.0 |
| Brazilian Republic / Federated Republic of Brazil / Republic of Brazil / Unitary State of Brazil | Q155 | 1853–1889 | drapeau daté | [Flag of Brazil (1853-1889)](https://commons.wikimedia.org/wiki/File:Flag_of_Brazil_%281853-1889%29.svg) | PD-BrazilGov |
| Brazilian Republic / Federated Republic of Brazil / Republic of Brazil / Unitary State of Brazil | Q155 | 1889–1889 | drapeau daté | [Flag of Brazil (November 1889)](https://commons.wikimedia.org/wiki/File:Flag_of_Brazil_%28November_1889%29.svg) | PD-BrazilGov |
| Brazilian Republic / Federated Republic of Brazil / Republic of Brazil / Unitary State of Brazil | Q155 | 1889–1960 | drapeau daté | [Flag of Brazil (1889–1960)](https://commons.wikimedia.org/wiki/File:Flag_of_Brazil_%281889%E2%80%931960%29.svg) | PD-BrazilGov |
| Brazilian Republic / Federated Republic of Brazil / Republic of Brazil / Unitary State of Brazil | Q155 | 1960–1968 | drapeau daté | [Flag of Brazil (1960–1968)](https://commons.wikimedia.org/wiki/File:Flag_of_Brazil_%281960%E2%80%931968%29.svg) | PD-BrazilGov |
| Brazilian Republic / Federated Republic of Brazil / Republic of Brazil / Unitary State of Brazil | Q155 | 1968–1992 | drapeau daté | [Flag of Brazil (1968–1992)](https://commons.wikimedia.org/wiki/File:Flag_of_Brazil_%281968%E2%80%931992%29.svg) | PD-old |
| Brazilian Republic / Federated Republic of Brazil / Republic of Brazil / Unitary State of Brazil | Q155 | 1992–… | drapeau daté | [Flag of Brazil](https://commons.wikimedia.org/wiki/File:Flag_of_Brazil.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| British Africa | Q179848 | -700–… | drapeau associé (non daté) | [Flag of the United Kingdom (3-5)](https://commons.wikimedia.org/wiki/File:Flag_of_the_United_Kingdom_%283-5%29.svg) | PD-UKGov |
| British Cape Colony | Q370736 | 1876–1910 | drapeau daté | [Flag of the Cape Colony (1876–1910)](https://commons.wikimedia.org/wiki/File:Flag_of_the_Cape_Colony_%281876%E2%80%931910%29.svg) | cc-by-sa-4.0 |
| British Colonial Empire / British Empire | Q8680 | -700–1801 | drapeau daté — source unique | [Flag of Great Britain (1707–1800)](https://commons.wikimedia.org/wiki/File:Flag_of_Great_Britain_%281707%E2%80%931800%29.svg) | PD-UKGov |
| British Colonial Empire / British Empire | Q8680 | 1801–… | drapeau daté | [Flag of the United Kingdom (3-5)](https://commons.wikimedia.org/wiki/File:Flag_of_the_United_Kingdom_%283-5%29.svg) | PD-UKGov |
| British East Africa | Q876185 | 1921–1963 | drapeau daté | [Flag of Kenya (1921–1963)](https://commons.wikimedia.org/wiki/File:Flag_of_Kenya_%281921%E2%80%931963%29.svg) | cc-by-sa-3.0 |
| British Gold Coast | Q503623 | 1877–1957 | drapeau daté | [Flag of the Gold Coast (1877–1957)](https://commons.wikimedia.org/wiki/File:Flag_of_the_Gold_Coast_%281877%E2%80%931957%29.svg) | PD-self |
| British Raj | Q129286 | -700–… | drapeau associé (non daté) | [Flag of the United Kingdom (3-5)](https://commons.wikimedia.org/wiki/File:Flag_of_the_United_Kingdom_%283-5%29.svg) | PD-UKGov |
| Burkina Faso | Q965 | 1984–… | drapeau daté | [Flag of Burkina Faso](https://commons.wikimedia.org/wiki/File:Flag_of_Burkina_Faso.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Burma / Union of Myanmar | Q836 | 2010–… | drapeau daté | [Flag of Myanmar](https://commons.wikimedia.org/wiki/File:Flag_of_Myanmar.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Byzantine Empire | Q112039853 | -700–… | reconstitution moderne | [Byzantine Palaiologos Eagle](https://commons.wikimedia.org/wiki/File:Byzantine_Palaiologos_Eagle.svg) | Cc-by-sa-4.0 |
| California Republic | Q17557 | 1846–1847 | drapeau associé (non daté) | [First Bear Flag of California (1846)](https://commons.wikimedia.org/wiki/File:First_Bear_Flag_of_California_%281846%29.svg) | PD-US |
| Cambodia / Kingdom of Cambodia | Q424 | 1970–1975 | drapeau daté | [Flag of the Khmer Republic](https://commons.wikimedia.org/wiki/File:Flag_of_the_Khmer_Republic.svg) | PD-self |
| Cambodia / Kingdom of Cambodia | Q424 | 1979–1989 | drapeau daté | [Flag of the People's Republic of Kampuchea](https://commons.wikimedia.org/wiki/File:Flag_of_the_People%27s_Republic_of_Kampuchea.svg) | PD-CambodiaGov |
| Cambodia / Kingdom of Cambodia | Q424 | 1989–1992 | drapeau daté | [Flag of the State of Cambodia (1989–1992)](https://commons.wikimedia.org/wiki/File:Flag_of_the_State_of_Cambodia_%281989%E2%80%931992%29.svg) | PD-self |
| Cambodia / Kingdom of Cambodia | Q424 | 1992–1993 | drapeau daté | [Flag of Cambodia (1992–1993)](https://commons.wikimedia.org/wiki/File:Flag_of_Cambodia_%281992%E2%80%931993%29.svg) | Cc-by-sa-3.0 |
| Cambodia / Kingdom of Cambodia | Q424 | 1993–… | drapeau daté | [Flag of Cambodia](https://commons.wikimedia.org/wiki/File:Flag_of_Cambodia.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Canada | Q16 | 1921–1957 | drapeau daté | [Flag of Canada (1921–1957)](https://commons.wikimedia.org/wiki/File:Flag_of_Canada_%281921%E2%80%931957%29.svg) | PD-user |
| Canada | Q16 | 1957–1965 | drapeau daté | [Flag of Canada (1957–1965)](https://commons.wikimedia.org/wiki/File:Flag_of_Canada_%281957%E2%80%931965%29.svg) | PD-Canada |
| Canada | Q16 | 1965–… | drapeau daté | [Flag of Canada (Pantone)](https://commons.wikimedia.org/wiki/File:Flag_of_Canada_%28Pantone%29.svg) | PD-flag |
| Capetian House of Anjou / House of Anjou-Sicily | Q939200 | 1250–1384 | blason (non daté) — source unique | [Arms of Jean dAnjou](https://commons.wikimedia.org/wiki/File:Arms_of_Jean_dAnjou.svg) | cc-by-sa-4.0 |
| Carnatic Sultanate | Q3277580 | 1713–1802 | drapeau associé (non daté) | [Flag of Nawab](https://commons.wikimedia.org/wiki/File:Flag_of_Nawab.svg) | cc-zero |
| Catalonia | Q5705 | 1640–1641 | drapeau associé (non daté) | [Flag of Catalonia](https://commons.wikimedia.org/wiki/File:Flag_of_Catalonia.svg) | PD-ineligible |
| Caucasian Iberia | Q19083 | -63–533 | drapeau associé (non daté) | [Kartli - drosha jvari](https://commons.wikimedia.org/wiki/File:Kartli_-_drosha_jvari.svg) | cc-by-sa-3.0 |
| Caucasian Imamate | Q2088141 | 1828–1858 | drapeau associé (non daté) — source unique | [Caucasian Imamate](https://commons.wikimedia.org/wiki/File:Caucasian_Imamate.svg) | pd-old |
| Central African Republic | Q929 | 1958–… | drapeau daté | [Flag of the Central African Republic](https://commons.wikimedia.org/wiki/File:Flag_of_the_Central_African_Republic.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Centralist Mexico | Q5062192 | 1835–1847 | drapeau associé (non daté) | [Bandera de la República Central Mexicana](https://commons.wikimedia.org/wiki/File:Bandera_de_la_Rep%C3%BAblica_Central_Mexicana.svg) | PD-Coa-Mexico |
| Chechen Republic | Q5187 | 1992–2005 | drapeau associé (non daté) | [Flag of the Chechen Republic](https://commons.wikimedia.org/wiki/File:Flag_of_the_Chechen_Republic.svg) | PD-RU-exempt |
| Chinese Communists / Communist Party of China | Q17427 | 1928–1949 | drapeau associé (non daté) | [Flag of the Chinese Communist Party](https://commons.wikimedia.org/wiki/File:Flag_of_the_Chinese_Communist_Party.svg) | PD-China |
| Cisalpine Republic | Q213353 | 1797–1799 | drapeau associé (non daté) | [Flag of the Repubblica Cisalpina](https://commons.wikimedia.org/wiki/File:Flag_of_the_Repubblica_Cisalpina.svg) | Cc-by-sa-3.0 |
| Cispadane Republic | Q463289 | 1800–1802 | drapeau associé (non daté) | [Flag of the Cispadane Republic](https://commons.wikimedia.org/wiki/File:Flag_of_the_Cispadane_Republic.svg) | cc-zero |
| Commonwealth of Australia | Q408 | 1901–… | drapeau daté | [Flag of Australia](https://commons.wikimedia.org/wiki/File:Flag_of_Australia.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Commonwealth of Dominica | Q784 | 1978–1981 | drapeau daté | [Flag of Dominica (1978–1981)](https://commons.wikimedia.org/wiki/File:Flag_of_Dominica_%281978%E2%80%931981%29.svg) | PD-self |
| Commonwealth of Dominica | Q784 | 1981–1988 | drapeau daté | [Flag of Dominica (1981–1988)](https://commons.wikimedia.org/wiki/File:Flag_of_Dominica_%281981%E2%80%931988%29.svg) | PD-self |
| Commonwealth of Dominica | Q784 | 1988–1990 | drapeau daté | [Flag of Dominica (1988–1990)](https://commons.wikimedia.org/wiki/File:Flag_of_Dominica_%281988%E2%80%931990%29.svg) | PD-self |
| Commonwealth of Dominica | Q784 | 1990–… | drapeau daté | [Flag of Dominica](https://commons.wikimedia.org/wiki/File:Flag_of_Dominica.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Commonwealth of England | Q330362 | 1649–1651 | drapeau daté | [Flag of the Commonwealth (1649-1651)](https://commons.wikimedia.org/wiki/File:Flag_of_the_Commonwealth_%281649-1651%29.svg) | PD-self |
| Commonwealth of The Bahamas | Q778 | 1964–1973 | drapeau daté | [Flag of the Bahamas (1964–1973)](https://commons.wikimedia.org/wiki/File:Flag_of_the_Bahamas_%281964%E2%80%931973%29.svg) | cc-by-sa-4.0 |
| Commonwealth of The Bahamas | Q778 | 1973–… | drapeau daté | [Flag of the Bahamas](https://commons.wikimedia.org/wiki/File:Flag_of_the_Bahamas.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Communist Cuba / Republic of Cuba | Q241 | 1902–… | drapeau daté | [Flag of Cuba](https://commons.wikimedia.org/wiki/File:Flag_of_Cuba.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Communist Laos | Q819 | 1975–… | drapeau associé (non daté) | [Flag of Laos](https://commons.wikimedia.org/wiki/File:Flag_of_Laos.svg) | PD-self |
| Comtat Venaissin | Q1122980 | 1272–1790 | drapeau associé (non daté) | [Flag of Comtat Venaissin](https://commons.wikimedia.org/wiki/File:Flag_of_Comtat_Venaissin.svg) | Cc-Zero |
| Confederate States of America | Q81931 | 1861–1861 | drapeau daté | [Flag of the Confederate States (July – November 1861)](https://commons.wikimedia.org/wiki/File:Flag_of_the_Confederate_States_%28July_%E2%80%93_November_1861%29.svg) | PD-self |
| Confederate States of America | Q81931 | 1861–1861 | drapeau daté | [Flag of the Confederate States (March – May 1861)](https://commons.wikimedia.org/wiki/File:Flag_of_the_Confederate_States_%28March_%E2%80%93_May_1861%29.svg) | PD-old-50 |
| Confederate States of America | Q81931 | 1861–1861 | drapeau daté | [Flag of the Confederate States (May – July 1861)](https://commons.wikimedia.org/wiki/File:Flag_of_the_Confederate_States_%28May_%E2%80%93_July_1861%29.svg) | PD-US-expired |
| Confederate States of America | Q81931 | 1863–1865 | drapeau daté | [Flag of the Confederate States (1863–1865)](https://commons.wikimedia.org/wiki/File:Flag_of_the_Confederate_States_%281863%E2%80%931865%29.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Confederate States of America | Q81931 | 1865–1865 | drapeau daté | [Flag of the Confederate States (1865)](https://commons.wikimedia.org/wiki/File:Flag_of_the_Confederate_States_%281865%29.svg) | PD-old-100 |
| Corsican Republic | Q71234 | 1755–1768 | drapeau associé (non daté) | [Flag of Corsica](https://commons.wikimedia.org/wiki/File:Flag_of_Corsica.svg) | PD-OpenClipart |
| County of Ampuria | Q1541699 | 1000–1414 | drapeau associé (non daté) — source unique | [Bandera del Comtat d'Empúries](https://commons.wikimedia.org/wiki/File:Bandera_del_Comtat_d%27Emp%C3%BAries.svg) | PD-self |
| County of Armagnac | Q676745 | 1206–1496 | drapeau associé (non daté) | [Flag of Armagnac](https://commons.wikimedia.org/wiki/File:Flag_of_Armagnac.svg) | PD-self |
| County of Artois | Q778266 | 1237–1332 | drapeau associé (non daté) | [Flag of Artois](https://commons.wikimedia.org/wiki/File:Flag_of_Artois.svg) | PD-OpenClipart |
| County of Auvergne | Q1152 | 1206–1501 | drapeau associé (non daté) | [Flag of Auvergne](https://commons.wikimedia.org/wiki/File:Flag_of_Auvergne.svg) | PD-OpenClipart |
| County of Berga | Q15487 | 898–1235 | drapeau associé (non daté) | [Berga Spain](https://commons.wikimedia.org/wiki/File:Berga_Spain.svg) | PD-self |
| County of Besalú | Q1541642 | 898–989 | drapeau associé (non daté) | [County of Besalú flag reconstruction](https://commons.wikimedia.org/wiki/File:County_of_Besal%C3%BA_flag_reconstruction.png) | cc-zero |
| County of Blôis | Q19336869 | 990–1401 | blason (non daté) | [Blason Blois ancien](https://commons.wikimedia.org/wiki/File:Blason_Blois_ancien.svg) | cc-by-sa-4.0 |
| County of Boulogne | Q1431527 | 1188–1259 | blason (non daté) | [Blason comté fr Boulogne](https://commons.wikimedia.org/wiki/File:Blason_comt%C3%A9_fr_Boulogne.svg) | cc-by-sa-4.0 |
| County of Béarn | Q213763 | 1385–1452 | drapeau associé (non daté) | [Flag of Béarn](https://commons.wikimedia.org/wiki/File:Flag_of_B%C3%A9arn.svg) | PD-OpenClipart |
| County of Edessa | Q232806 | 1098–1149 | bannière (non datée) | [Banner of the County of Edessa](https://commons.wikimedia.org/wiki/File:Banner_of_the_County_of_Edessa.png) | cc-by-sa-4.0 |
| County of Flanders | Q157070 | 990–1384 | drapeau associé (non daté) | [Generieke vlag van Vlaanderen](https://commons.wikimedia.org/wiki/File:Generieke_vlag_van_Vlaanderen.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| County of Foix | Q1481436 | 1236–1555 | drapeau associé (non daté) | [Flag of the County of Foix](https://commons.wikimedia.org/wiki/File:Flag_of_the_County_of_Foix.svg) | PD-OpenClipart |
| County of Holland | Q762943 | 1260–1362 | blason (non daté) — source unique | [Wapen graafschap Holland](https://commons.wikimedia.org/wiki/File:Wapen_graafschap_Holland.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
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
| Cyprus Condominium / Republic of Cyprus | Q229 | 1960–1960 | drapeau daté | [Flag of Cyprus (1960)](https://commons.wikimedia.org/wiki/File:Flag_of_Cyprus_%281960%29.svg) | PD-self |
| Cyprus Condominium / Republic of Cyprus | Q229 | 1960–2006 | drapeau daté | [Flag of Cyprus (1960–2006)](https://commons.wikimedia.org/wiki/File:Flag_of_Cyprus_%281960%E2%80%932006%29.svg) | PD-ineligible |
| Cyprus Condominium / Republic of Cyprus | Q229 | 2006–… | drapeau daté | [Flag of Cyprus](https://commons.wikimedia.org/wiki/File:Flag_of_Cyprus.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Czech Republic | Q213 | 1992–… | drapeau associé (non daté) | [Flag of the Czech Republic](https://commons.wikimedia.org/wiki/File:Flag_of_the_Czech_Republic.svg) | PD-CzechGov |
| Danish Gold Coast | Q770833 | 1658–1849 | drapeau associé (non daté) | [Flag of Denmark](https://commons.wikimedia.org/wiki/File:Flag_of_Denmark.svg) | PD-shape |
| Danish India | Q912382 | 1757–1808 | étendard (non daté) — source unique | [Naval Ensign of Denmark](https://commons.wikimedia.org/wiki/File:Naval_Ensign_of_Denmark.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Dauphiné | Q151999 | 1260–1351 | bannière (non datée) | [Banner of the Dauphine of France](https://commons.wikimedia.org/wiki/File:Banner_of_the_Dauphine_of_France.svg) | Cc-by-sa-3.0 |
| Democratic People's Republic of Korea | Q423 | 1948–… | drapeau daté | [Flag of North Korea (2026–present)](https://commons.wikimedia.org/wiki/File:Flag_of_North_Korea_%282026%E2%80%93present%29.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Democratic Republic of the Congo | Q974 | 1960–1963 | drapeau daté | [Flag of the Republic of the Congo (Léopoldville) (1960–1963)](https://commons.wikimedia.org/wiki/File:Flag_of_the_Republic_of_the_Congo_%28L%C3%A9opoldville%29_%281960%E2%80%931963%29.svg) | PD-ineligible |
| Democratic Republic of the Congo | Q974 | 1963–1966 | drapeau daté | [Flag of the Republic of the Congo (Léopoldville) (1963–1966)](https://commons.wikimedia.org/wiki/File:Flag_of_the_Republic_of_the_Congo_%28L%C3%A9opoldville%29_%281963%E2%80%931966%29.svg) | PD-ineligible |
| Democratic Republic of the Congo | Q974 | 1966–1971 | drapeau daté | [Flag of the Democratic Republic of the Congo (1966–1971)](https://commons.wikimedia.org/wiki/File:Flag_of_the_Democratic_Republic_of_the_Congo_%281966%E2%80%931971%29.svg) | PD-ineligible |
| Democratic Republic of the Congo | Q974 | 1971–1997 | drapeau daté | [Flag of Zaire (1971–1997)](https://commons.wikimedia.org/wiki/File:Flag_of_Zaire_%281971%E2%80%931997%29.svg) | PD-ineligible |
| Democratic Republic of the Congo | Q974 | 1997–2006 | drapeau daté | [Flag of the Democratic Republic of the Congo (1997–2006)](https://commons.wikimedia.org/wiki/File:Flag_of_the_Democratic_Republic_of_the_Congo_%281997%E2%80%932006%29.svg) | PD-ineligible |
| Democratic Republic of the Congo | Q974 | 2006–… | drapeau daté | [Flag of the Democratic Republic of the Congo](https://commons.wikimedia.org/wiki/File:Flag_of_the_Democratic_Republic_of_the_Congo.svg) | PD-ineligible |
| Democratic Republic of Vietnam | Q172640 | 1955–1976 | drapeau daté | [Flag of North Vietnam (1955–1976)](https://commons.wikimedia.org/wiki/File:Flag_of_North_Vietnam_%281955%E2%80%931976%29.svg) | PD-Vietnam |
| Denmark | nom:Denmark | 1625–… | drapeau daté | [Flag of Denmark](https://commons.wikimedia.org/wiki/File:Flag_of_Denmark.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Denmark-Norway | Q62651 | 1625–… | drapeau daté | [Flag of Denmark](https://commons.wikimedia.org/wiki/File:Flag_of_Denmark.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Despotate of Dobruja | Q542165 | 1363–1394 | drapeau associé (non daté) | [Flag of Vicina](https://commons.wikimedia.org/wiki/File:Flag_of_Vicina.svg) | PD-RO-exempt |
| Despotate of Vidin | Q927154 | 1356–1401 | drapeau associé (non daté) | [Flag of Bulgaria (14th century)](https://commons.wikimedia.org/wiki/File:Flag_of_Bulgaria_%2814th_century%29.svg) | cc-by-sa-3.0 |
| Dominican Republic | Q786 | 1863–… | drapeau daté | [Flag of the Dominican Republic](https://commons.wikimedia.org/wiki/File:Flag_of_the_Dominican_Republic.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Duchy of Anhalt | Q16550783 | 1806–1870 | drapeau associé (non daté) | [Flagge Herzogtum Anhalt](https://commons.wikimedia.org/wiki/File:Flagge_Herzogtum_Anhalt.svg) | PD-shape |
| Duchy of Athens | Q334714 | 1205–1301 | blason (non daté) — source unique | [Arms of the House of de la Roche](https://commons.wikimedia.org/wiki/File:Arms_of_the_House_of_de_la_Roche.svg) | cc-by-sa-4.0 |
| Duchy of Bavaria | Q47261 | 1260–1805 | drapeau associé (non daté) | [Rautenflagge (24 Rauten)](https://commons.wikimedia.org/wiki/File:Rautenflagge_%2824_Rauten%29.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Duchy of Benevento | Q267816 | 577–1084 | blason (non daté) | [Lombard Calvary cross potent (transparent)](https://commons.wikimedia.org/wiki/File:Lombard_Calvary_cross_potent_%28transparent%29.png) | cc-by-sa-4.0 |
| Duchy of Bohemia | Q2162698 | 896–1002 | blason (non daté) | [Přemyslovci erb](https://commons.wikimedia.org/wiki/File:P%C5%99emyslovci_erb.svg) | PD-old |
| Duchy of Brittany | Q71747 | -700–1316 | blason (non daté) — source unique | [Armoiries Bretagne - Arms of Brittany](https://commons.wikimedia.org/wiki/File:Armoiries_Bretagne_-_Arms_of_Brittany.svg) | PD-self |
| Duchy of Brittany | Q71747 | 1316–1491 | blason (non daté) | [Arms of Jean III de Bretagne](https://commons.wikimedia.org/wiki/File:Arms_of_Jean_III_de_Bretagne.svg) | cc-by-sa-4.0 |
| Duchy of Brunswick | Q326029 | 1814–1870 | drapeau associé (non daté) | [Flagge Herzogtum Braunschweig](https://commons.wikimedia.org/wiki/File:Flagge_Herzogtum_Braunschweig.svg) | PD-self |
| Duchy of Burgundy | Q4712 | 1003–1481 | drapeau associé (non daté) | [Ancient Flag of Burgundy](https://commons.wikimedia.org/wiki/File:Ancient_Flag_of_Burgundy.svg) | cc-by-sa-3.0 |
| Duchy of Courland | Q156038 | 1734–1793 | drapeau associé (non daté) | [Flag of Courland (state)](https://commons.wikimedia.org/wiki/File:Flag_of_Courland_%28state%29.svg) | PD-self |
| Duchy of Głogów | Q684501 | 1250–1313 | blason (non daté) | [Arms of the duchy of Glogow](https://commons.wikimedia.org/wiki/File:Arms_of_the_duchy_of_Glogow.svg) | cc-by-sa-4.0 |
| Duchy of Holstein | Q704288 | 1848–1852 | drapeau associé (non daté) | [Merchant Ensign of Holstein-Gottorp (Lions sinister)](https://commons.wikimedia.org/wiki/File:Merchant_Ensign_of_Holstein-Gottorp_%28Lions_sinister%29.svg) | PD-self |
| Duchy of Jawor | Q561204 | 1274–1313 | blason (non daté) | [POL księstwo jaworskie COA](https://commons.wikimedia.org/wiki/File:POL_ksi%C4%99stwo_jaworskie_COA.svg) | cc-by-sa-2.5 |
| Duchy of Legnica | Q570740 | 1279–1313 | blason (non daté) | [POL księstwo legnickie COA](https://commons.wikimedia.org/wiki/File:POL_ksi%C4%99stwo_legnickie_COA.svg) | cc-by-sa-2.5 |
| Duchy of Lorraine | Q155019 | 1431–1765 | drapeau associé (non daté) | [Flag of Lorraine](https://commons.wikimedia.org/wiki/File:Flag_of_Lorraine.svg) | PD-OpenClipart |
| Duchy of Luxembourg | Q2719360 | 1429–1449 | drapeau associé (non daté) | [Army Colours of Luxembourg (Obverse)](https://commons.wikimedia.org/wiki/File:Army_Colours_of_Luxembourg_%28Obverse%29.svg) | cc-by-sa-3.0 |
| Duchy of Masovia | Q2361927 | 1138–1351 | drapeau associé (non daté) — source unique | [Chorągiew księcia mazowieckiego Siemowita](https://commons.wikimedia.org/wiki/File:Chor%C4%85giew_ksi%C4%99cia_mazowieckiego_Siemowita.svg) | cc-by-sa-2.5 |
| Duchy of Milan | Q153529 | 1395–1539 | drapeau associé (non daté) | [Flag of the Duchy of Milan (1450)](https://commons.wikimedia.org/wiki/File:Flag_of_the_Duchy_of_Milan_%281450%29.svg) | PD-user |
| Duchy of Modena and Reggio | Q252580 | 1830–1859 | drapeau daté | [State Flag of the Duchy of Modena and Reggio (1830-1859)](https://commons.wikimedia.org/wiki/File:State_Flag_of_the_Duchy_of_Modena_and_Reggio_%281830-1859%29.svg) | cc-by-sa-4.0 |
| Duchy of Nassau | Q836680 | 1806–1866 | drapeau daté | [Flagge Herzogtum Nassau (1806-1866)](https://commons.wikimedia.org/wiki/File:Flagge_Herzogtum_Nassau_%281806-1866%29.svg) | PD-Flag-Germany |
| Duchy of Oldenburg | Q697084 | 1806–1870 | drapeau associé (non daté) — source unique | [Flag of Oldenburg (Scandinavian Cross)](https://commons.wikimedia.org/wiki/File:Flag_of_Oldenburg_%28Scandinavian_Cross%29.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Duchy of Parma and Piacenza | Q165040 | 1815–1859 | drapeau associé (non daté) | [Flag of the Duchy of Parma](https://commons.wikimedia.org/wiki/File:Flag_of_the_Duchy_of_Parma.svg) | cc-by-sa-4.0 |
| Duchy of Prussia | Q153091 | 1525–1617 | drapeau associé (non daté) | [Flag of Ducal Prussia](https://commons.wikimedia.org/wiki/File:Flag_of_Ducal_Prussia.svg) | PD-self |
| Duchy of Silesia | Q568638 | 1138–1304 | bannière (non datée) — source unique | [Banner of the Duchy of Silesia](https://commons.wikimedia.org/wiki/File:Banner_of_the_Duchy_of_Silesia.svg) | cc-by-sa-3.0 |
| Duchy of Warsaw | Q152115 | 1807–1813 | drapeau associé (non daté) — source unique | [2 Pulk Piechoty Ksiestwa Warszawskiego sztandar](https://commons.wikimedia.org/wiki/File:2_Pulk_Piechoty_Ksiestwa_Warszawskiego_sztandar.jpg) | PD-Polish |
| Durrani Empire | Q467627 | 1747–1825 | drapeau associé (non daté) | [Flag of Herat until 1842](https://commons.wikimedia.org/wiki/File:Flag_of_Herat_until_1842.svg) | PD-shape |
| Dutch Cape Colony / Napoleonic Batavia Republic | Q4807130 | 1652–1805 | drapeau associé (non daté) | [Flag of the Dutch East India Company](https://commons.wikimedia.org/wiki/File:Flag_of_the_Dutch_East_India_Company.svg) | PD-old-100-expired |
| Dutch Gold Coast | Q770776 | 1653–1871 | drapeau associé (non daté) | [Flag of the Dutch West India Company](https://commons.wikimedia.org/wiki/File:Flag_of_the_Dutch_West_India_Company.svg) | PD-self |
| Dutch Republic | Q170072 | 1581–1794 | drapeau associé (non daté) | [Statenvlag](https://commons.wikimedia.org/wiki/File:Statenvlag.svg) | PD-old-100 |
| East Timor | Q574 | 2006–… | drapeau associé (non daté) | [Flag of East Timor](https://commons.wikimedia.org/wiki/File:Flag_of_East_Timor.svg) | PD-shape |
| Eastern Ganga Kingdom | Q250515 | 1056–1351 | blason (non daté) | [Eastern Ganga fanam Chodaganga](https://commons.wikimedia.org/wiki/File:Eastern_Ganga_fanam_Chodaganga.png) | cc-by-sa-4.0 |
| Eastern Hungarian Kingdom | Q625380 | 1526–1569 | drapeau associé (non daté) — source unique | [Flag of John I of Hungary](https://commons.wikimedia.org/wiki/File:Flag_of_John_I_of_Hungary.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Eastern Roman Empire | Q12544 | 395–632 | reconstitution moderne | [Vexilloid of the Roman Empire](https://commons.wikimedia.org/wiki/File:Vexilloid_of_the_Roman_Empire.svg) | CC BY 3.0 (Ssolbergj) |
| Electorate of Baden | Q637238 | 1803–1805 | drapeau associé (non daté) | [Banner of Baden (3^2)](https://commons.wikimedia.org/wiki/File:Banner_of_Baden_%283%5E2%29.svg) | PD-self |
| Electorate of Brandenburg / Margraviate of Brandenburg | Q148499 | 1260–1617 | drapeau associé (non daté) | [Pabellon de Brandeburgo (c. 1684)](https://commons.wikimedia.org/wiki/File:Pabellon_de_Brandeburgo_%28c._1684%29.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Electorate of Hanover | Q706018 | 1709–1802 | drapeau associé (non daté) | [Flag of Hanover (1692)](https://commons.wikimedia.org/wiki/File:Flag_of_Hanover_%281692%29.svg) | Cc-by-sa-2.5 |
| Electorate of Hesse | Q529605 | 1803–1866 | drapeau associé (non daté) | [Flag of Hesse](https://commons.wikimedia.org/wiki/File:Flag_of_Hesse.svg) | PD-Flag-Germany |
| Electorate of Salzburg | Q646390 | 1803–1805 | drapeau associé (non daté) | [Flag of Salzburg, Vienna, Vorarlberg](https://commons.wikimedia.org/wiki/File:Flag_of_Salzburg%2C_Vienna%2C_Vorarlberg.svg) | PD-AustrianGov |
| Electorate of Saxony | Q156199 | 1356–1805 | drapeau associé (non daté) | [Flag of Electoral Saxony](https://commons.wikimedia.org/wiki/File:Flag_of_Electoral_Saxony.svg) | PD-self |
| Electorate of Trier | Q1794352 | 1333–1618 | drapeau associé (non daté) | [Red St George's Cross](https://commons.wikimedia.org/wiki/File:Red_St_George%27s_Cross.svg) | PD-shape |
| Electorate of Württemberg | Q2172530 | 1803–1805 | blason (non daté) | [Coat of arms of the Electorate of Württemberg](https://commons.wikimedia.org/wiki/File:Coat_of_arms_of_the_Electorate_of_W%C3%BCrttemberg.svg) | cc-by-sa-3.0 |
| Emirate of Afghanistan | Q1335260 | 1909–1926 | drapeau daté | [Flag of Afghanistan (1909–1926)](https://commons.wikimedia.org/wiki/File:Flag_of_Afghanistan_%281909%E2%80%931926%29.svg) | PD-user |
| Emirate of Diriyah | Q146871 | 1744–1891 | drapeau daté | [Flag of the First and Second Saudi State (1744-1891)](https://commons.wikimedia.org/wiki/File:Flag_of_the_First_and_Second_Saudi_State_%281744-1891%29.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Emirate of Granada | Q238445 | 1238–1491 | étendard (non daté) | [Royal Standard of Nasrid Dynasty Kingdom of Grenade](https://commons.wikimedia.org/wiki/File:Royal_Standard_of_Nasrid_Dynasty_Kingdom_of_Grenade.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Emirate of Nejd | Q146862 | 1744–1891 | drapeau daté | [Flag of the First and Second Saudi State (1744-1891)](https://commons.wikimedia.org/wiki/File:Flag_of_the_First_and_Second_Saudi_State_%281744-1891%29.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Empire of Brazil | Q217230 | 1822–1822 | drapeau daté | [Flag of the Kingdom of Brazil (18 september - 1 december 1822)](https://commons.wikimedia.org/wiki/File:Flag_of_the_Kingdom_of_Brazil_%2818_september_-_1_december_1822%29.svg) | PD-BrazilGov |
| Empire of Brazil | Q217230 | 1822–1853 | drapeau daté | [Flag of Brazil (1822–1853)](https://commons.wikimedia.org/wiki/File:Flag_of_Brazil_%281822%E2%80%931853%29.svg) | PD-BrazilGov |
| Empire of Brazil | Q217230 | 1853–1889 | drapeau daté | [Flag of Brazil (1853-1889)](https://commons.wikimedia.org/wiki/File:Flag_of_Brazil_%281853-1889%29.svg) | PD-BrazilGov |
| Empire of China | Q175379 | 1915–1916 | drapeau daté | [Flag of the Empire of China (1915–1916)](https://commons.wikimedia.org/wiki/File:Flag_of_the_Empire_of_China_%281915%E2%80%931916%29.svg) | PD-shape |
| Empire of Japan | Q188712 | 1870–1999 | drapeau daté | [Flag of Japan (1870–1999)](https://commons.wikimedia.org/wiki/File:Flag_of_Japan_%281870%E2%80%931999%29.svg) | PD-shape |
| Empire of Trebizond | Q178913 | 1204–1462 | bannière (non datée) | [Banner of the Empire of Trebizond](https://commons.wikimedia.org/wiki/File:Banner_of_the_Empire_of_Trebizond.svg) | PD-Turkey |
| Equatorial Guinea | Q983 | 1973–1979 | drapeau daté | [Flag of Equatorial Guinea (1973–1979)](https://commons.wikimedia.org/wiki/File:Flag_of_Equatorial_Guinea_%281973%E2%80%931979%29.svg) | cc-by-sa-3.0 |
| Equatorial Guinea | Q983 | 1979–… | drapeau daté | [Flag of Equatorial Guinea](https://commons.wikimedia.org/wiki/File:Flag_of_Equatorial_Guinea.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Estonia / Republic of Estonia | Q191 | 1990–… | drapeau daté | [Flag of Estonia](https://commons.wikimedia.org/wiki/File:Flag_of_Estonia.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Eswatini / Swaziland | Q1050 | 1968–… | drapeau daté | [Flag of Eswatini](https://commons.wikimedia.org/wiki/File:Flag_of_Eswatini.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Ethiopia | Q115 | 1897–1974 | drapeau daté | [Flag of Ethiopia (1897–1974)](https://commons.wikimedia.org/wiki/File:Flag_of_Ethiopia_%281897%E2%80%931974%29.svg) | PD-Ethiopia |
| Ethiopia | Q115 | 1975–1987 | drapeau daté | [Flag of Ethiopia (1975–1987)](https://commons.wikimedia.org/wiki/File:Flag_of_Ethiopia_%281975%E2%80%931987%29.svg) | PD-Ethiopia |
| Ethiopia | Q115 | 1987–1991 | drapeau daté | [Flag of Ethiopia (1987–1991)](https://commons.wikimedia.org/wiki/File:Flag_of_Ethiopia_%281987%E2%80%931991%29.svg) | cc-by-sa-3.0 |
| Ethiopia | Q115 | 1991–1996 | drapeau daté | [Flag of Ethiopia (1991–1996)](https://commons.wikimedia.org/wiki/File:Flag_of_Ethiopia_%281991%E2%80%931996%29.svg) | PD-Ethiopia |
| Ethiopia | Q115 | 1996–… | drapeau daté | [Flag of Ethiopia](https://commons.wikimedia.org/wiki/File:Flag_of_Ethiopia.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Ethiopian Empire | Q207521 | 1897–1974 | drapeau daté | [Flag of Ethiopia (1897–1974)](https://commons.wikimedia.org/wiki/File:Flag_of_Ethiopia_%281897%E2%80%931974%29.svg) | PD-Ethiopia |
| Federal League | Q2625228 | 1814–1819 | drapeau associé (non daté) | [Flag of Artigas](https://commons.wikimedia.org/wiki/File:Flag_of_Artigas.svg) | PD-self |
| Federal Republic of Germany | Q713750 | 1949–1959 | drapeau daté | [Flag of East Germany (1949–1959), Flag of West Germany (1949–1990), Flag of Germany (1990–1996)](https://commons.wikimedia.org/wiki/File:Flag_of_East_Germany_%281949%E2%80%931959%29%2C_Flag_of_West_Germany_%281949%E2%80%931990%29%2C_Flag_of_Germany_%281990%E2%80%931996%29.svg) | PD-retouched-user |
| Federal Republic of Nigeria | Q1033 | 1960–… | drapeau daté | [Flag of Nigeria](https://commons.wikimedia.org/wiki/File:Flag_of_Nigeria.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Federal Republic of Somalia | Q1045 | 1960–… | drapeau daté | [Flag of Somalia](https://commons.wikimedia.org/wiki/File:Flag_of_Somalia.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Federated Republic of Germany | Q183 | 1949–… | drapeau daté | [Flag of Germany](https://commons.wikimedia.org/wiki/File:Flag_of_Germany.svg) | PD-simple |
| Federation of Malaya | Q1479726 | 1950–1963 | drapeau daté | [Flag of Malaya (1950–1963)](https://commons.wikimedia.org/wiki/File:Flag_of_Malaya_%281950%E2%80%931963%29.svg) | cc-by-sa-2.5 |
| First French Empire | Q71084 | 1805–1814 | drapeau associé (non daté) | [Flag of France](https://commons.wikimedia.org/wiki/File:Flag_of_France.svg) | PD-simple |
| First Hellenic Republic | Q528546 | 1822–1978 | drapeau daté | [Flag of Greece (1822-1978)](https://commons.wikimedia.org/wiki/File:Flag_of_Greece_%281822-1978%29.svg) | pd-ineligible |
| First Mexican Empire | Q285658 | 1822–1822 | drapeau associé (non daté) | [Bandera del Primer Imperio Mexicano](https://commons.wikimedia.org/wiki/File:Bandera_del_Primer_Imperio_Mexicano.svg) | PD-Coa-Mexico |
| First Spanish Republic | Q497777 | 1873–1874 | drapeau daté | [Flag of Spain (1873–1874)](https://commons.wikimedia.org/wiki/File:Flag_of_Spain_%281873%E2%80%931874%29.svg) | cc-by-sa-2.5 |
| Former Yugoslav Republic of Macedonia | Q221 | 1992–1995 | drapeau daté | [Flag of Macedonia (1992–1995)](https://commons.wikimedia.org/wiki/File:Flag_of_Macedonia_%281992%E2%80%931995%29.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Former Yugoslav Republic of Macedonia | Q221 | 1995–… | drapeau daté | [Flag of North Macedonia](https://commons.wikimedia.org/wiki/File:Flag_of_North_Macedonia.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Francoist Spain | Q13474305 | 1938–1945 | drapeau daté | [Flag of Spain (1938–1945)](https://commons.wikimedia.org/wiki/File:Flag_of_Spain_%281938%E2%80%931945%29.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Francoist Spain | Q13474305 | 1945–1977 | drapeau daté | [Flag of Spain (1945–1977)](https://commons.wikimedia.org/wiki/File:Flag_of_Spain_%281945%E2%80%931977%29.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Free City of Frankfurt | Q704300 | 1820–1865 | drapeau associé (non daté) | [Flag of the Free City of Frankfurt](https://commons.wikimedia.org/wiki/File:Flag_of_the_Free_City_of_Frankfurt.svg) | PD-self |
| Free City of Hamburg | Q1055 | 1814–1870 | drapeau associé (non daté) | [Flag of Hamburg](https://commons.wikimedia.org/wiki/File:Flag_of_Hamburg.svg) | PD-Flag-Germany |
| Free City of Krakow | Q501303 | 1815–1845 | drapeau associé (non daté) | [Flag of Kraków(2-3)](https://commons.wikimedia.org/wiki/File:Flag_of_Krak%C3%B3w%282-3%29.svg) | pd-shape |
| Free City of Lübeck | Q950240 | 1806–1870 | drapeau associé (non daté) | [Flag of the Free City of Lübeck](https://commons.wikimedia.org/wiki/File:Flag_of_the_Free_City_of_L%C3%BCbeck.svg) | PD-Flag-Germany |
| Free French | Q152582 | 1940–1944 | drapeau daté | [Flag of Free France (1940-1944)](https://commons.wikimedia.org/wiki/File:Flag_of_Free_France_%281940-1944%29.svg) | PD-self |
| Free Orange State | Q218023 | 1854–1899 | drapeau associé (non daté) | [Flag of the Orange Free State](https://commons.wikimedia.org/wiki/File:Flag_of_the_Orange_Free_State.svg) | PD-self |
| Freetown Colony | Q3780 | 1788–1796 | drapeau associé (non daté) | [Flag of Freetown, Sierra Leone](https://commons.wikimedia.org/wiki/File:Flag_of_Freetown%2C_Sierra_Leone.png) | cc-zero |
| French Africa | Q19951607 | -700–… | drapeau associé (non daté) | [Flag of France](https://commons.wikimedia.org/wiki/File:Flag_of_France.svg) | PD-simple |
| French Algeria | Q218272 | 1830–1847 | drapeau associé (non daté) | [Flag of France](https://commons.wikimedia.org/wiki/File:Flag_of_France.svg) | PD-simple |
| French Colony of Guiana | Q3769 | 1791–1791 | blason (non daté) — source unique | [Coat of arms of French Guiana, according to the original displayed at the Museum Franconie, at Cayenne](https://commons.wikimedia.org/wiki/File:Coat_of_arms_of_French_Guiana%2C_according_to_the_original_displayed_at_the_Museum_Franconie%2C_at_Cayenne.svg) | cc-by-sa-4.0 |
| French Fifth Republic | Q200686 | 1830–… | drapeau daté | [Flag of France](https://commons.wikimedia.org/wiki/File:Flag_of_France.svg) | PD-simple |
| French First Republic | Q58296 | 1792–1794 | drapeau associé (non daté) | [Flag of France](https://commons.wikimedia.org/wiki/File:Flag_of_France.svg) | PD-simple |
| French Fourth Republic | Q69829 | 1945–1957 | drapeau associé (non daté) | [Flag of France](https://commons.wikimedia.org/wiki/File:Flag_of_France.svg) | PD-simple |
| French Mandate for Syria and Lebanon | Q139708 | 1920–1945 | drapeau associé (non daté) | [Flag of Syria French mandate](https://commons.wikimedia.org/wiki/File:Flag_of_Syria_French_mandate.svg) | PD-user |
| French Second Republic | Q58326 | 1848–1851 | drapeau associé (non daté) | [Flag of France](https://commons.wikimedia.org/wiki/File:Flag_of_France.svg) | PD-simple |
| French Third Republic | Q70802 | 1870–… | drapeau daté | [Flag of France](https://commons.wikimedia.org/wiki/File:Flag_of_France.svg) | PD-simple |
| Funj Sultanate | Q1475713 | 1504–1820 | blason (non daté) | [Royal Funj "wasm" (branding mark)](https://commons.wikimedia.org/wiki/File:Royal_Funj_%22wasm%22_%28branding_mark%29.png) | cc-by-sa-4.0 |
| Gabon | Q1000 | 1959–1960 | drapeau daté | [Flag of Gabon (1959–1960)](https://commons.wikimedia.org/wiki/File:Flag_of_Gabon_%281959%E2%80%931960%29.svg) | PD-self |
| Gabon | Q1000 | 1960–… | drapeau daté | [Flag of Gabon](https://commons.wikimedia.org/wiki/File:Flag_of_Gabon.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Galicia-Volhynia / Halych-Volhynia occupation / Principality of Galicia-Volhynia | Q239502 | 1056–1351 | drapeau associé (non daté) — source unique | [Alex K Halych-Volhynia-flag](https://commons.wikimedia.org/wiki/File:Alex_K_Halych-Volhynia-flag.svg) | PD-self |
| Georgia | Q4962 | 2004–… | drapeau daté | [Flag of Georgia](https://commons.wikimedia.org/wiki/File:Flag_of_Georgia.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| German Democratic Republic | Q16957 | 1949–1959 | drapeau daté | [Flag of Germany](https://commons.wikimedia.org/wiki/File:Flag_of_Germany.svg) | PD-simple |
| German Democratic Republic | Q16957 | 1959–… | drapeau daté | [Flag of the German Democratic Republic](https://commons.wikimedia.org/wiki/File:Flag_of_the_German_Democratic_Republic.svg) | PD-Flag-Germany |
| German Empire | Q43287 | 1867–1918 | drapeau daté | [Flag of Germany (1867–1918)](https://commons.wikimedia.org/wiki/File:Flag_of_Germany_%281867%E2%80%931918%29.svg) | PD-shape |
| Ghana | Q117 | 1958–1961 | drapeau daté | [Flag of the Union of African States (1958-1961)](https://commons.wikimedia.org/wiki/File:Flag_of_the_Union_of_African_States_%281958-1961%29.svg) | PD-self |
| Ghana | Q117 | 1961–1962 | drapeau daté | [Flag of the Union of African States (1961–1962)](https://commons.wikimedia.org/wiki/File:Flag_of_the_Union_of_African_States_%281961%E2%80%931962%29.svg) | PD-self |
| Ghana | Q117 | 1964–1966 | drapeau daté | [Flag of Ghana (1964–1966)](https://commons.wikimedia.org/wiki/File:Flag_of_Ghana_%281964%E2%80%931966%29.svg) | PD-user-en |
| Ghana | Q117 | 1966–… | drapeau daté | [Flag of Ghana](https://commons.wikimedia.org/wiki/File:Flag_of_Ghana.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Giudicato of Arborea | Q1241847 | 866–1419 | drapeau associé (non daté) | [Flag of the Giudicato of Arborea](https://commons.wikimedia.org/wiki/File:Flag_of_the_Giudicato_of_Arborea.svg) | PD-self |
| Giudicato of Cagliari | Q2297073 | 866–1187 | blason (non daté) — source unique | [Coat of arms of Judicate of Cagliari](https://commons.wikimedia.org/wiki/File:Coat_of_arms_of_Judicate_of_Cagliari.svg) | cc-by-sa-4.0 |
| Giudicato of Gallura | Q2723760 | 866–1209 | drapeau associé (non daté) — source unique | [Gallura-Bandiera](https://commons.wikimedia.org/wiki/File:Gallura-Bandiera.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Giudicato of Logudoro | Q1761381 | 866–1258 | blason (non daté) | [Torre Merlata del Giudicato di Torres](https://commons.wikimedia.org/wiki/File:Torre_Merlata_del_Giudicato_di_Torres.svg) | PD-self |
| Goguryeo | Q28370 | -36–681 | drapeau associé (non daté) | [Military Flag of Goguryeo.svg (Tonggu No. 12)](https://commons.wikimedia.org/wiki/File:Military_Flag_of_Goguryeo.svg_%28Tonggu_No._12%29.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Golconda Sultanate | Q1148042 | 1518–1686 | drapeau associé (non daté) | [Qutbshahi Flag](https://commons.wikimedia.org/wiki/File:Qutbshahi_Flag.svg) | PD-ineligible |
| Golden Horde | Q79965 | 1294–1695 | drapeau associé (non daté) — source unique | [Golden Horde flag 1339](https://commons.wikimedia.org/wiki/File:Golden_Horde_flag_1339.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Goryeo | Q28208 | 918–1391 | drapeau associé (non daté) | [Royal flag of Goryeo (Bong-gi)](https://commons.wikimedia.org/wiki/File:Royal_flag_of_Goryeo_%28Bong-gi%29.svg) | PD-old-100 |
| Gran Colombia | Q199821 | 1819–1830 | drapeau associé (non daté) | [Flag of Gran Colombia](https://commons.wikimedia.org/wiki/File:Flag_of_Gran_Colombia.svg) | cc-by-sa-3.0 |
| Granadine Confederation | Q1141215 | 1858–1862 | drapeau associé (non daté) | [Flag of New Granada](https://commons.wikimedia.org/wiki/File:Flag_of_New_Granada.svg) | PD-self |
| Grand Duchy of Berg | Q249428 | 1806–1808 | drapeau daté | [Flag of the Grand Duchy of Berg (1806-1808)](https://commons.wikimedia.org/wiki/File:Flag_of_the_Grand_Duchy_of_Berg_%281806-1808%29.svg) | PD-self |
| Grand Duchy of Hesse | Q20135 | 1806–1870 | drapeau associé (non daté) — source unique | [Flagge Großherzogtum Hessen ohne Wappen](https://commons.wikimedia.org/wiki/File:Flagge_Gro%C3%9Fherzogtum_Hessen_ohne_Wappen.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Grand Duchy of Lithuania | Q49683 | 1220–1449 | drapeau associé (non daté) | [Royal banner of the Grand Duchy of Lithuania](https://commons.wikimedia.org/wiki/File:Royal_banner_of_the_Grand_Duchy_of_Lithuania.svg) | cc-zero |
| Grand Duchy of Saxe-Weimar-Eisenach | Q155570 | 1813–1897 | drapeau daté | [Flagge Großherzogtum Sachsen-Weimar-Eisenach (1813-1897)](https://commons.wikimedia.org/wiki/File:Flagge_Gro%C3%9Fherzogtum_Sachsen-Weimar-Eisenach_%281813-1897%29.svg) | PD-Flag-Germany |
| Grand Duchy of Tuscany | Q154849 | 1797–1848 | drapeau associé (non daté) | [Flag of the Grand Duchy of Tuscany with Great Coat of arms](https://commons.wikimedia.org/wiki/File:Flag_of_the_Grand_Duchy_of_Tuscany_with_Great_Coat_of_arms.svg) | cc-by-sa-4.0 |
| Grand Duchy of Würzburg | Q698089 | 1806–1814 | drapeau associé (non daté) | [Flag of the Grandduchy of Wurzburg](https://commons.wikimedia.org/wiki/File:Flag_of_the_Grandduchy_of_Wurzburg.svg) | PD-self |
| Grand Principality of Moscow | Q170770 | 1294–1546 | sceau (non daté) | [Seal of Ivan 3 (reverse)](https://commons.wikimedia.org/wiki/File:Seal_of_Ivan_3_%28reverse%29.svg) | PD-RU-exempt |
| Grand Principality of Serbia | Q1311990 | 1094–1168 | sceau (non daté) | [Seal of Stefan Nemanja](https://commons.wikimedia.org/wiki/File:Seal_of_Stefan_Nemanja.svg) | cc-zero |
| Greek junta | Q504081 | 1970–1975 | drapeau daté | [Flag of Greece (1970–1975)](https://commons.wikimedia.org/wiki/File:Flag_of_Greece_%281970%E2%80%931975%29.svg) | PD-shape |
| Grenada | Q769 | 1967–1974 | drapeau daté | [Flag of Grenada (1967–1974)](https://commons.wikimedia.org/wiki/File:Flag_of_Grenada_%281967%E2%80%931974%29.svg) | PD-retouched-user |
| Grenada | Q769 | 1974–… | drapeau daté | [Flag of Grenada](https://commons.wikimedia.org/wiki/File:Flag_of_Grenada.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Guatemala | Q774 | 1871–… | drapeau daté | [Flag of Guatemala](https://commons.wikimedia.org/wiki/File:Flag_of_Guatemala.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Guinea | nom:Guinea | 1958–… | drapeau daté | [Flag of Guinea](https://commons.wikimedia.org/wiki/File:Flag_of_Guinea.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Guyana | Q734 | 1966–… | drapeau associé (non daté) | [Flag of Guyana](https://commons.wikimedia.org/wiki/File:Flag_of_Guyana.svg) | PD-shape |
| Hanthawaddy Kingdom | Q1572529 | 1287–1546 | drapeau associé (non daté) | [Golden Hintar flag of Burma](https://commons.wikimedia.org/wiki/File:Golden_Hintar_flag_of_Burma.svg) | Cc-by-sa-3.0 |
| Haudenosaunee | Q68518 | 1450–1782 | drapeau associé (non daté) | [Flag of the Iroquois Confederacy](https://commons.wikimedia.org/wiki/File:Flag_of_the_Iroquois_Confederacy.svg) | PD-flag |
| Helvetic Republic | Q206696 | 1798–1814 | drapeau associé (non daté) | [Flag of the Helvetic Republic (French)](https://commons.wikimedia.org/wiki/File:Flag_of_the_Helvetic_Republic_%28French%29.svg) | PD-self |
| Holy Roman Empire / Holy Roman Empire Minor States | Q12548 | 1430–1806 | drapeau daté | [Banner of the Holy Roman Emperor with haloes (1430-1806)](https://commons.wikimedia.org/wiki/File:Banner_of_the_Holy_Roman_Emperor_with_haloes_%281430-1806%29.svg) | cc-by-sa-3.0 |
| Honduras | Q783 | 1839–1866 | drapeau daté | [Flag of Honduras (1839-1866)](https://commons.wikimedia.org/wiki/File:Flag_of_Honduras_%281839-1866%29.svg) | PD-shape |
| Honduras | Q783 | 1866–1898 | drapeau daté | [Flag of Honduras (1866-1898)](https://commons.wikimedia.org/wiki/File:Flag_of_Honduras_%281866-1898%29.svg) | PD-self |
| Honduras | Q783 | 1949–2022 | drapeau daté | [Flag of Honduras (1949–2022, 2026–present)](https://commons.wikimedia.org/wiki/File:Flag_of_Honduras_%281949%E2%80%932022%2C_2026%E2%80%93present%29.svg) | PD-ineligible |
| Honduras | Q783 | 2022–2026 | drapeau daté | [Flag of Honduras (2022–2026)](https://commons.wikimedia.org/wiki/File:Flag_of_Honduras_%282022%E2%80%932026%29.svg) | PD-shape |
| Hotaki Dynasty | Q627449 | 1709–1737 | drapeau associé (non daté) | [Black flag](https://commons.wikimedia.org/wiki/File:Black_flag.svg) | PD-shape |
| House of Ascania | Q168352 | 1260–1486 | blason (non daté) — source unique | [Arms of the house of Ascania (ancient)](https://commons.wikimedia.org/wiki/File:Arms_of_the_house_of_Ascania_%28ancient%29.svg) | cc-by-sa-4.0 |
| House of Bourbon | Q58389 | 1333–1594 | blason (non daté) | [Grand Royal Coat of Arms of France](https://commons.wikimedia.org/wiki/File:Grand_Royal_Coat_of_Arms_of_France.svg) | cc-by-sa-3.0 |
| House of Habsburg | Q65968 | 1260–1515 | blason (non daté) — source unique | [Arms of Counts of Habsbourg](https://commons.wikimedia.org/wiki/File:Arms_of_Counts_of_Habsbourg.svg) | cc-by-sa-3.0 |
| House of Hohenstaufen | Q130875 | 1260–1271 | blason (non daté) — source unique | [Or three leopards sable](https://commons.wikimedia.org/wiki/File:Or_three_leopards_sable.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| House of Jagiellon | Q194355 | 1450–1568 | blason (non daté) — source unique | [Jagajła, Bojča](https://commons.wikimedia.org/wiki/File:Jagaj%C5%82a%2C_Boj%C4%8Da.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| House of Luxembourg | Q122293 | 1260–1414 | blason (non daté) — source unique | [COA Luxembourg with crest](https://commons.wikimedia.org/wiki/File:COA_Luxembourg_with_crest.svg) | cc-by-sa-4.0 |
| House of Oldenburg | Q155594 | 1450–1458 | blason (non daté) — source unique | [Arms of the County of Oldenburg](https://commons.wikimedia.org/wiki/File:Arms_of_the_County_of_Oldenburg.svg) | cc-by-sa-3.0 |
| House of Valois-Anjou | Q1716871 | 1363–1486 | blason (non daté) — source unique | [Arms of Hercule dAnjou](https://commons.wikimedia.org/wiki/File:Arms_of_Hercule_dAnjou.svg) | cc-by-sa-4.0 |
| Hungarian People's Republic | Q16410 | 1949–1956 | drapeau daté | [Flag of Hungary (1949-1956)](https://commons.wikimedia.org/wiki/File:Flag_of_Hungary_%281949-1956%29.svg) | PD-Hungary |
| Hungarian People's Republic | Q16410 | 1956–1957 | drapeau daté | [Flag of Hungary (1946-1949, 1956-1957)](https://commons.wikimedia.org/wiki/File:Flag_of_Hungary_%281946-1949%2C_1956-1957%29.svg) | PD-Hungary |
| Hungarian Republic | Q28 | 1918–1919 | drapeau daté | [Flag of Hungary (1918–1919)](https://commons.wikimedia.org/wiki/File:Flag_of_Hungary_%281918%E2%80%931919%29.svg) | PD-Hungary |
| Hungarian Republic | Q28 | 1919–1919 | drapeau daté | [Flag of Hungary (1919)](https://commons.wikimedia.org/wiki/File:Flag_of_Hungary_%281919%29.svg) | PD-Hungary |
| Hungarian Republic | Q28 | 1919–1946 | drapeau daté | [Flag of Hungary (1915-1918, 1919-1946)](https://commons.wikimedia.org/wiki/File:Flag_of_Hungary_%281915-1918%2C_1919-1946%29.svg) | PD-Hungary |
| Hungary | nom:Hungary | 1990–… | drapeau daté | [Flag of Hungary](https://commons.wikimedia.org/wiki/File:Flag_of_Hungary.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Iberian Union | Q377350 | 1580–1639 | drapeau associé (non daté) | [Estandarte real de Felipe II](https://commons.wikimedia.org/wiki/File:Estandarte_real_de_Felipe_II.png) | Cc-by-sa-3.0 |
| Icelandic Commonwealth | Q62389 | 930–1271 | drapeau associé (non daté) | [Flag of The Icelandic Commonwealth](https://commons.wikimedia.org/wiki/File:Flag_of_The_Icelandic_Commonwealth.svg) | cc-by-sa-4.0 |
| Ilkhanate | Q178084 | 1294–1343 | drapeau associé (non daté) | [Flag of Ilkhanate](https://commons.wikimedia.org/wiki/File:Flag_of_Ilkhanate.svg) | PD-user-en |
| Imamate of Oman | Q2342282 | 1913–1919 | drapeau associé (non daté) | [Flag of The Imamate of Oman](https://commons.wikimedia.org/wiki/File:Flag_of_The_Imamate_of_Oman.svg) | PD-self |
| Inca Empire | Q28573 | 1438–1571 | drapeau associé (non daté) | [Banner of the Inca Empire](https://commons.wikimedia.org/wiki/File:Banner_of_the_Inca_Empire.svg) | cc-by-sa-2.5 |
| Independent State of Croatia | Q153128 | 1941–1945 | drapeau daté | [Flag of Croatia (1941–1945)](https://commons.wikimedia.org/wiki/File:Flag_of_Croatia_%281941%E2%80%931945%29.svg) | PD-user-en |
| Iraqi Republic / Republic of Iraq | Q796 | 1959–1963 | drapeau daté | [Flag of Iraq (1959–1963)](https://commons.wikimedia.org/wiki/File:Flag_of_Iraq_%281959%E2%80%931963%29.svg) | PD-Iraq |
| Iraqi Republic / Republic of Iraq | Q796 | 1963–1991 | drapeau daté | [Flag of Iraq (1963–1991)](https://commons.wikimedia.org/wiki/File:Flag_of_Iraq_%281963%E2%80%931991%29.svg) | PD-Iraq |
| Iraqi Republic / Republic of Iraq | Q796 | 1991–2004 | drapeau daté | [Flag of Iraq (1991–2004)](https://commons.wikimedia.org/wiki/File:Flag_of_Iraq_%281991%E2%80%932004%29.svg) | PD-Iraq |
| Iraqi Republic / Republic of Iraq | Q796 | 2004–2008 | drapeau daté | [Flag of Iraq (2004–2008)](https://commons.wikimedia.org/wiki/File:Flag_of_Iraq_%282004%E2%80%932008%29.svg) | PD-Iraq |
| Iraqi Republic / Republic of Iraq | Q796 | 2008–… | drapeau daté | [Flag of Iraq](https://commons.wikimedia.org/wiki/File:Flag_of_Iraq.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Irish Catholic Confederation | Q1407718 | 1642–1652 | drapeau associé (non daté) | [Green harp flag of Ireland](https://commons.wikimedia.org/wiki/File:Green_harp_flag_of_Ireland.svg) | cc-by-sa-3.0 |
| Irish Free State | Q31747 | 1922–1936 | drapeau associé (non daté) | [Flag of Ireland](https://commons.wikimedia.org/wiki/File:Flag_of_Ireland.svg) | PD-IrishGov |
| Islamic Republic of Iran | Q794 | 1964–1980 | drapeau daté | [State flag of Iran (1964–1980)](https://commons.wikimedia.org/wiki/File:State_flag_of_Iran_%281964%E2%80%931980%29.svg) | PD-Iran |
| Islamic Republic of Iran | Q794 | 1980–… | drapeau daté | [Flag of Iran](https://commons.wikimedia.org/wiki/File:Flag_of_Iran.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Islamic Republic of Pakistan | Q843 | 1947–… | drapeau daté | [Flag of Pakistan](https://commons.wikimedia.org/wiki/File:Flag_of_Pakistan.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Isle of Man | Q9676 | 1344–1401 | drapeau associé (non daté) | [Flag of the Isle of Man](https://commons.wikimedia.org/wiki/File:Flag_of_the_Isle_of_Man.svg) | PD-OpenClipart |
| Italian Africa | Q926295 | 1861–1946 | drapeau daté | [Flag of Italy (1861–1946)](https://commons.wikimedia.org/wiki/File:Flag_of_Italy_%281861%E2%80%931946%29.svg) | PD-user |
| Jamaica | Q766 | 1962–… | drapeau daté | [Flag of Jamaica](https://commons.wikimedia.org/wiki/File:Flag_of_Jamaica.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Japan | nom:Japan | 1870–1998 | drapeau daté | [Flag of Japan (1870–1999)](https://commons.wikimedia.org/wiki/File:Flag_of_Japan_%281870%E2%80%931999%29.svg) | PD-shape |
| Japan | nom:Japan | 1999–… | drapeau daté | [Flag of Japan](https://commons.wikimedia.org/wiki/File:Flag_of_Japan.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Joseon | nom:Joseon | 1883–1896 | drapeau daté | [Flag of Korea (1882–1910)](https://commons.wikimedia.org/wiki/File:Flag_of_Korea_%281882%E2%80%931910%29.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Kamakura Shogunate | Q736839 | 1185–1332 | blason (non daté) | [Sasa Rindo](https://commons.wikimedia.org/wiki/File:Sasa_Rindo.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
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
| Kingdom of Belgium | Q31 | 1831–… | drapeau daté | [Flag of Belgium](https://commons.wikimedia.org/wiki/File:Flag_of_Belgium.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Kingdom of Bhutan | Q917 | 1969–… | drapeau daté | [Flag of Bhutan](https://commons.wikimedia.org/wiki/File:Flag_of_Bhutan.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Kingdom of Bohemia | Q42585 | 1198–1528 | drapeau associé (non daté) | [Flag of Bohemia](https://commons.wikimedia.org/wiki/File:Flag_of_Bohemia.svg) | PD-self |
| Kingdom of Bosnia | Q2980623 | 1377–1481 | bannière (non datée) — source unique | [Military banner of the Kingdom of Bosnia 01](https://commons.wikimedia.org/wiki/File:Military_banner_of_the_Kingdom_of_Bosnia_01.png) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Kingdom of Bulungan | Q3503548 | 1731–1747 | drapeau associé (non daté) | [Flag of Bulungan](https://commons.wikimedia.org/wiki/File:Flag_of_Bulungan.svg) | PD-shape |
| Kingdom of Castile | Q179293 | 961–1229 | drapeau associé (non daté) | [Royal Banner of the Kingdom of Castile](https://commons.wikimedia.org/wiki/File:Royal_Banner_of_the_Kingdom_of_Castile.svg) | cc-by-sa-3.0 |
| Kingdom of Croatia | Q858841 | 925–1098 | blason (non daté) — source unique | [Crown of Zvonimir (Croatia)](https://commons.wikimedia.org/wiki/File:Crown_of_Zvonimir_%28Croatia%29.svg) | cc-by-sa-3.0 |
| Kingdom of Cyprus | Q213638 | 1192–1488 | drapeau associé (non daté) | [Royal banner of Janus of Cyprus](https://commons.wikimedia.org/wiki/File:Royal_banner_of_Janus_of_Cyprus.svg) | cc-zero |
| Kingdom of Denmark | Q756617 | 936–1406 | drapeau associé (non daté) | [Flag of Denmark](https://commons.wikimedia.org/wiki/File:Flag_of_Denmark.svg) | PD-shape |
| Kingdom of Egypt | Q124943 | 1922–1958 | drapeau daté | [Flag of Egypt (1922-1958)](https://commons.wikimedia.org/wiki/File:Flag_of_Egypt_%281922-1958%29.svg) | PD-user |
| Kingdom of England | Q179876 | 927–1706 | drapeau associé (non daté) | [Flag of England](https://commons.wikimedia.org/wiki/File:Flag_of_England.svg) | PD-shape |
| Kingdom of Etruria | Q223793 | 1801–1806 | blason (non daté) | [Great Royal Coat of Arms of Etruria](https://commons.wikimedia.org/wiki/File:Great_Royal_Coat_of_Arms_of_Etruria.svg) | cc-by-sa-3.0 |
| Kingdom of Fiji | Q17515160 | 1871–1874 | drapeau daté | [Flag of the Kingdom of Fiji (1871-1874)](https://commons.wikimedia.org/wiki/File:Flag_of_the_Kingdom_of_Fiji_%281871-1874%29.svg) | PD-ineligible |
| Kingdom of France | nom:Kingdom of France | 1180–1375 | blason (non daté) | [Arms of the Kingdom of France (Ancien)](https://commons.wikimedia.org/wiki/File:Arms_of_the_Kingdom_of_France_%28Ancien%29.svg) | cc-by-sa-3.0 |
| Kingdom of France | nom:Kingdom of France | 1376–1791 | blason (non daté) | [Arms of the Kingdom of France (Moderne)](https://commons.wikimedia.org/wiki/File:Arms_of_the_Kingdom_of_France_%28Moderne%29.svg) | cc-by-sa-3.0 |
| Kingdom of Galicia | Q303421 | 910–1125 | drapeau associé (non daté) — source unique | [Bandeira Histórica Galega do Escudo de Armas do Reino da Galiza](https://commons.wikimedia.org/wiki/File:Bandeira_Hist%C3%B3rica_Galega_do_Escudo_de_Armas_do_Reino_da_Galiza.svg) | PD-SpanishGov |
| Kingdom of Georgia | Q154667 | -700–1802 | reconstitution moderne — source unique | [Flag of the Kingdom of Georgia](https://commons.wikimedia.org/wiki/File:Flag_of_the_Kingdom_of_Georgia.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Kingdom of Great Britain | Q23666 | 1801–… | drapeau daté | [Flag of the United Kingdom (3-5)](https://commons.wikimedia.org/wiki/File:Flag_of_the_United_Kingdom_%283-5%29.svg) | PD-UKGov |
| Kingdom of Greece | Q209065 | 1945–1966 | drapeau associé (non daté) | [State Flag of Greece (1863-1924 and 1935-1973)](https://commons.wikimedia.org/wiki/File:State_Flag_of_Greece_%281863-1924_and_1935-1973%29.svg) | PD-self |
| Kingdom of Gwynedd | Q816814 | 540–1284 | drapeau associé (non daté) | [Flag of Gwynedd](https://commons.wikimedia.org/wiki/File:Flag_of_Gwynedd.svg) | cc-by-sa-2.5 |
| Kingdom of Hanover | Q164079 | 1803–1865 | drapeau associé (non daté) | [Flag of Hanover 1837-1866](https://commons.wikimedia.org/wiki/File:Flag_of_Hanover_1837-1866.svg) | Cc-by-sa-2.5 |
| Kingdom of Hawaï'i | Q156418 | 1791–1893 | drapeau associé (non daté) — source unique | [Flag of Hawaii](https://commons.wikimedia.org/wiki/File:Flag_of_Hawaii.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Kingdom of Hejaz | Q956357 | 1916–1925 | drapeau associé (non daté) | [Flag of Hejaz (1917)](https://commons.wikimedia.org/wiki/File:Flag_of_Hejaz_%281917%29.svg) | PD-user-en |
| Kingdom of Hungary | Q171150 | -700–1000 | blason (non daté) — source unique | [Armoiries Hongrie ancien](https://commons.wikimedia.org/wiki/File:Armoiries_Hongrie_ancien.svg) | Cc-by-sa-3.0 |
| Kingdom of Hungary | Q171150 | 1000–1038 | drapeau daté | [Flag of Stephen I of Hungary](https://commons.wikimedia.org/wiki/File:Flag_of_Stephen_I_of_Hungary.svg) | cc-zero |
| Kingdom of Hungary | Q171150 | 1301–1382 | drapeau daté | [Flag of Hungary (1301-1382)](https://commons.wikimedia.org/wiki/File:Flag_of_Hungary_%281301-1382%29.svg) | PD-self |
| Kingdom of Iceland | Q62567 | 1918–1944 | drapeau daté | [Flag of Iceland (1918–1944)](https://commons.wikimedia.org/wiki/File:Flag_of_Iceland_%281918%E2%80%931944%29.svg) | PD-shape |
| Kingdom of Iraq | Q149805 | 1924–1959 | drapeau daté | [Flag of Iraq (1924–1959)](https://commons.wikimedia.org/wiki/File:Flag_of_Iraq_%281924%E2%80%931959%29.svg) | PD-Iraq |
| Kingdom of Italy | Q172579 | 1861–1946 | drapeau daté | [Flag of Italy (1861-1946) crowned](https://commons.wikimedia.org/wiki/File:Flag_of_Italy_%281861-1946%29_crowned.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Kingdom of Jerusalem | Q55502 | 1099–1293 | blason (non daté) — source unique | [Arms of the Kingdom of Jerusalem](https://commons.wikimedia.org/wiki/File:Arms_of_the_Kingdom_of_Jerusalem.svg) | cc-by-sa-3.0 |
| Kingdom of Jordan | Q810 | 1928–… | drapeau daté | [Flag of Jordan](https://commons.wikimedia.org/wiki/File:Flag_of_Jordan.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Kingdom of Kakheti | Q1209822 | 1465–1762 | drapeau associé (non daté) | [Flag of Kingdom of Kakheti](https://commons.wikimedia.org/wiki/File:Flag_of_Kingdom_of_Kakheti.svg) | cc-zero |
| Kingdom of Kartli | Q195972 | 1463–1705 | blason (non daté) — source unique | [Coat of arms of Kartli Georgia](https://commons.wikimedia.org/wiki/File:Coat_of_arms_of_Kartli_Georgia.png) | PD-user-w |
| Kingdom of Kongo | Q796583 | 1440–1669 | drapeau associé (non daté) | [Flag of the Kingdom of Kongo according to Giovanni Cavazzi da Montecuccolo](https://commons.wikimedia.org/wiki/File:Flag_of_the_Kingdom_of_Kongo_according_to_Giovanni_Cavazzi_da_Montecuccolo.svg) | PD-ineligible |
| Kingdom of Laos | Q870055 | 1952–1975 | drapeau daté | [Flag of Laos (1952–1975)](https://commons.wikimedia.org/wiki/File:Flag_of_Laos_%281952%E2%80%931975%29.svg) | PD-self |
| Kingdom of León | Q175276 | 910–1229 | bannière (non datée) — source unique | [Royal Banner of León](https://commons.wikimedia.org/wiki/File:Royal_Banner_of_Le%C3%B3n.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Kingdom of Libya | Q31454 | 1951–1968 | drapeau associé (non daté) | [Flag of Libya](https://commons.wikimedia.org/wiki/File:Flag_of_Libya.svg) | PD-Libya |
| Kingdom of Majorca | Q836676 | 1279–1343 | drapeau associé (non daté) | [Bandera del Reino de Mallorca](https://commons.wikimedia.org/wiki/File:Bandera_del_Reino_de_Mallorca.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Kingdom of Monaco / Principality of Monaco | Q235 | 1881–… | drapeau daté | [Flag of Monaco](https://commons.wikimedia.org/wiki/File:Flag_of_Monaco.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Kingdom of Mysore | Q266923 | 1572–1799 | drapeau associé (non daté) | [Flag of Kingdom of Mysore](https://commons.wikimedia.org/wiki/File:Flag_of_Kingdom_of_Mysore.svg) | cc-zero |
| Kingdom of Naples | Q173065 | 1282–1501 | drapeau associé (non daté) | [Bandera de Nápoles - Trastámara](https://commons.wikimedia.org/wiki/File:Bandera_de_N%C3%A1poles_-_Trast%C3%A1mara.svg) | PD-self |
| Kingdom of Naples (Napoleonic) | Q48779892 | 1762–1814 | drapeau associé (non daté) | [Flag of the Kingdom of Naples (1811)](https://commons.wikimedia.org/wiki/File:Flag_of_the_Kingdom_of_Naples_%281811%29.svg) | PD-self |
| Kingdom of Navarre / Kingdom of Pamplona | Q200262 | 825–1428 | drapeau associé (non daté) | [Bandera de Reino de Navarra](https://commons.wikimedia.org/wiki/File:Bandera_de_Reino_de_Navarra.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Kingdom of Norway | Q20 | 1899–… | drapeau daté | [Flag of Norway](https://commons.wikimedia.org/wiki/File:Flag_of_Norway.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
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
| Kingdom of Prussia | Q27306 | 1701–1750 | drapeau daté | [Flag of the Kingdom of Prussia (1701-1750)](https://commons.wikimedia.org/wiki/File:Flag_of_the_Kingdom_of_Prussia_%281701-1750%29.svg) | Attribution |
| Kingdom of Prussia | Q27306 | 1750–1801 | drapeau daté | [Flag of the Kingdom of Prussia (1750-1801)](https://commons.wikimedia.org/wiki/File:Flag_of_the_Kingdom_of_Prussia_%281750-1801%29.svg) | Attribution |
| Kingdom of Prussia | Q27306 | 1803–1892 | drapeau daté | [Flag of the Kingdom of Prussia (1803-1892)](https://commons.wikimedia.org/wiki/File:Flag_of_the_Kingdom_of_Prussia_%281803-1892%29.svg) | Attribution |
| Kingdom of Romania | Q203493 | 1919–1947 | drapeau associé (non daté) | [Flag of Romania](https://commons.wikimedia.org/wiki/File:Flag_of_Romania.svg) | PD-simple |
| Kingdom of Saudi Arabia | Q851 | 1938–1973 | drapeau daté | [Flag of Saudi Arabia (1938–1973)](https://commons.wikimedia.org/wiki/File:Flag_of_Saudi_Arabia_%281938%E2%80%931973%29.svg) | PD-ineligible |
| Kingdom of Saudi Arabia | Q851 | 1973–… | drapeau daté | [Flag of Saudi Arabia](https://commons.wikimedia.org/wiki/File:Flag_of_Saudi_Arabia.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Kingdom of Saxony | Q153015 | 1806–1870 | drapeau associé (non daté) | [Flagge Königreich Sachsen](https://commons.wikimedia.org/wiki/File:Flagge_K%C3%B6nigreich_Sachsen.svg) | PD-shape |
| Kingdom of Scotland | Q230791 | 1286–1608 | drapeau associé (non daté) | [Flag of Scotland (1542–2003, sky blue)](https://commons.wikimedia.org/wiki/File:Flag_of_Scotland_%281542%E2%80%932003%2C_sky_blue%29.svg) | PD-user-retouched |
| Kingdom of Serbia | Q241748 | 1882–1918 | drapeau daté | [Flag of Serbia (1882–1918)](https://commons.wikimedia.org/wiki/File:Flag_of_Serbia_%281882%E2%80%931918%29.svg) | Cc-by-sa-3.0 |
| Kingdom of Sicily | Q188586 | 1130–1384 | drapeau associé (non daté) | [Bandiera del Regno di Sicilia 4](https://commons.wikimedia.org/wiki/File:Bandiera_del_Regno_di_Sicilia_4.svg) | PD-self |
| Kingdom of Spain | Q29 | 1701–1760 | drapeau daté | [Flag of Spain (1701–1760)](https://commons.wikimedia.org/wiki/File:Flag_of_Spain_%281701%E2%80%931760%29.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Kingdom of Spain | Q29 | 1843–1873 | drapeau daté | [Flag of Spain (1785–1873, 1875–1931)](https://commons.wikimedia.org/wiki/File:Flag_of_Spain_%281785%E2%80%931873%2C_1875%E2%80%931931%29.svg) | Cc-by-sa-3.0 |
| Kingdom of Spain | Q29 | 1873–1874 | drapeau daté | [Flag of Spain (1873–1874)](https://commons.wikimedia.org/wiki/File:Flag_of_Spain_%281873%E2%80%931874%29.svg) | cc-by-sa-2.5 |
| Kingdom of Spain | Q29 | 1875–1930 | drapeau daté | [Flag of Spain (1785–1873, 1875–1931)](https://commons.wikimedia.org/wiki/File:Flag_of_Spain_%281785%E2%80%931873%2C_1875%E2%80%931931%29.svg) | Cc-by-sa-3.0 |
| Kingdom of Spain | Q29 | 1931–1939 | drapeau daté | [Flag of the Second Spanish Republic](https://commons.wikimedia.org/wiki/File:Flag_of_the_Second_Spanish_Republic.svg) | PD-self |
| Kingdom of Spain | Q29 | 1938–1945 | drapeau daté | [Flag of Spain (1938–1945)](https://commons.wikimedia.org/wiki/File:Flag_of_Spain_%281938%E2%80%931945%29.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Kingdom of Spain | Q29 | 1945–1977 | drapeau daté | [Flag of Spain (1945–1977)](https://commons.wikimedia.org/wiki/File:Flag_of_Spain_%281945%E2%80%931977%29.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Kingdom of Spain | Q29 | 1977–1981 | drapeau daté | [Flag of Spain (1977–1981)](https://commons.wikimedia.org/wiki/File:Flag_of_Spain_%281977%E2%80%931981%29.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Kingdom of Spain | Q29 | 1981–… | drapeau daté | [Flag of Spain](https://commons.wikimedia.org/wiki/File:Flag_of_Spain.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Kingdom of Sweden | Q34 | -700–1594 | blason (non daté) | [Shield of arms of Sweden](https://commons.wikimedia.org/wiki/File:Shield_of_arms_of_Sweden.svg) | cc-by-sa-4.0 |
| Kingdom of Sweden | Q34 | 1594–1906 | drapeau associé (non daté) | [Flag of Sweden](https://commons.wikimedia.org/wiki/File:Flag_of_Sweden.svg) | PD-shape |
| Kingdom of Sweden | Q34 | 1906–… | drapeau daté | [Flag of Sweden](https://commons.wikimedia.org/wiki/File:Flag_of_Sweden.svg) | PD-shape |
| Kingdom of Thailand | Q869 | 1917–… | drapeau daté | [Flag of Thailand](https://commons.wikimedia.org/wiki/File:Flag_of_Thailand.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Kingdom of the Iberians | Q154816 | 814–999 | drapeau associé (non daté) | [Kartli - drosha jvari](https://commons.wikimedia.org/wiki/File:Kartli_-_drosha_jvari.svg) | cc-by-sa-3.0 |
| Kingdom of the Two Sicilies | Q180393 | 1815–1860 | drapeau associé (non daté) | [Flag of the Kingdom of the Two Sicilies (1816) (Sodacan style)](https://commons.wikimedia.org/wiki/File:Flag_of_the_Kingdom_of_the_Two_Sicilies_%281816%29_%28Sodacan_style%29.svg) | cc-by-sa-4.0 |
| Kingdom of Thessalonica | Q325461 | 1204–1223 | blason (non daté) — source unique | [Kingdom of Thessalonica arms](https://commons.wikimedia.org/wiki/File:Kingdom_of_Thessalonica_arms.png) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Kingdom of Westphalia | Q153943 | 1807–1813 | drapeau associé (non daté) | [Flag of Kingdom of Westphalia](https://commons.wikimedia.org/wiki/File:Flag_of_Kingdom_of_Westphalia.svg) | cc-zero |
| Kingdom of Württemberg | Q159631 | 1806–1870 | drapeau associé (non daté) | [Flagge Königreich Württemberg](https://commons.wikimedia.org/wiki/File:Flagge_K%C3%B6nigreich_W%C3%BCrttemberg.svg) | PD-shape |
| Konbaung Dynasty | Q1062422 | 1741–1819 | drapeau associé (non daté) | [National flag of the Konbaung Empire](https://commons.wikimedia.org/wiki/File:National_flag_of_the_Konbaung_Empire.svg) | cc-by-sa-3.0 |
| Korean Empire | Q28233 | 1897–1909 | drapeau associé (non daté) | [Flag of Korea (1899)](https://commons.wikimedia.org/wiki/File:Flag_of_Korea_%281899%29.svg) | PD-old-100-1923 |
| Kosovo | Q1246 | 2000–… | drapeau associé (non daté) | [Flag of Kosovo](https://commons.wikimedia.org/wiki/File:Flag_of_Kosovo.svg) | PD-ineligible |
| Kuomintang | Q31113 | 1917–1929 | drapeau associé (non daté) | [Naval Jack of the Republic of China](https://commons.wikimedia.org/wiki/File:Naval_Jack_of_the_Republic_of_China.svg) | PD-China-1996 |
| Kuwait / State of Kuwait | Q817 | 1915–1956 | drapeau daté | [Flag of Kuwait (1915–1956)](https://commons.wikimedia.org/wiki/File:Flag_of_Kuwait_%281915%E2%80%931956%29.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Kuwait / State of Kuwait | Q817 | 1956–1961 | drapeau daté | [Maritime Ensign of Kuwait 1956-1961](https://commons.wikimedia.org/wiki/File:Maritime_Ensign_of_Kuwait_1956-1961.svg) | cc-by-sa-4.0 |
| Kuwait / State of Kuwait | Q817 | 1961–… | drapeau daté | [Flag of Kuwait](https://commons.wikimedia.org/wiki/File:Flag_of_Kuwait.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Kyrgyzstan | Q813 | 1952–1991 | drapeau daté | [Flag of the Kirghiz Soviet Socialist Republic (1952–1991); Flag of Kyrgyzstan (1991–1992)](https://commons.wikimedia.org/wiki/File:Flag_of_the_Kirghiz_Soviet_Socialist_Republic_%281952%E2%80%931991%29%3B_Flag_of_Kyrgyzstan_%281991%E2%80%931992%29.svg) | PD-KG-exempt |
| Kyrgyzstan | Q813 | 1992–2023 | drapeau daté | [Flag of Kyrgyzstan (1992–2023)](https://commons.wikimedia.org/wiki/File:Flag_of_Kyrgyzstan_%281992%E2%80%932023%29.svg) | PD-KG-exempt |
| Kyrgyzstan | Q813 | 2023–… | drapeau daté | [Flag of Kyrgyzstan](https://commons.wikimedia.org/wiki/File:Flag_of_Kyrgyzstan.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Lebanon | nom:Lebanon | 1990–… | drapeau daté | [Flag of Lebanon](https://commons.wikimedia.org/wiki/File:Flag_of_Lebanon.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Lesotho | Q1013 | 1966–1987 | drapeau daté | [Flag of Lesotho (1966–1987)](https://commons.wikimedia.org/wiki/File:Flag_of_Lesotho_%281966%E2%80%931987%29.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Lesotho | Q1013 | 1987–2006 | drapeau daté | [Flag of Lesotho (1987–2006)](https://commons.wikimedia.org/wiki/File:Flag_of_Lesotho_%281987%E2%80%932006%29.svg) | PD-xrmap |
| Lesotho | Q1013 | 2006–… | drapeau daté | [Flag of Lesotho](https://commons.wikimedia.org/wiki/File:Flag_of_Lesotho.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Libyan Arab Republic | Q17435890 | 1977–… | drapeau daté | [Flag of Libya (1977–2011)](https://commons.wikimedia.org/wiki/File:Flag_of_Libya_%281977%E2%80%932011%29.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Ligurian Republic | Q659312 | 1797–1814 | drapeau associé (non daté) | [Flag of Genoa](https://commons.wikimedia.org/wiki/File:Flag_of_Genoa.svg) | PD-self |
| Los Altos | Q738264 | 1838–1841 | drapeau associé (non daté) | [Flag of the State of Los Altos](https://commons.wikimedia.org/wiki/File:Flag_of_the_State_of_Los_Altos.svg) | PD-Guatemala |
| Luxembourg | nom:Luxembourg | 1972–… | drapeau daté | [Flag of Luxembourg](https://commons.wikimedia.org/wiki/File:Flag_of_Luxembourg.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Madagascar | Q1019 | 1958–… | drapeau daté | [Flag of Madagascar](https://commons.wikimedia.org/wiki/File:Flag_of_Madagascar.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Mahdist State | Q3125368 | 1885–1899 | drapeau associé (non daté) | [Flag of Mahdist Revolt](https://commons.wikimedia.org/wiki/File:Flag_of_Mahdist_Revolt.svg) | cc-by-sa-3.0 |
| Majapahit | Q49326 | 1293–1518 | drapeau associé (non daté) — source unique | [Naval flag of Majapahit Kingdom](https://commons.wikimedia.org/wiki/File:Naval_flag_of_Majapahit_Kingdom.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Makuria / Makuria Kingdom | Q829356 | 347–1518 | drapeau associé (non daté) | [The flag of the 'Kingdom of Dongola' (Makuria) in the "Book of all kingdoms" (C. 1350)](https://commons.wikimedia.org/wiki/File:The_flag_of_the_%27Kingdom_of_Dongola%27_%28Makuria%29_in_the_%22Book_of_all_kingdoms%22_%28C._1350%29.svg) | PD-old-100 |
| Malawi | Q1020 | 2010–2012 | drapeau daté | [Flag of Malawi (2010–2012)](https://commons.wikimedia.org/wiki/File:Flag_of_Malawi_%282010%E2%80%932012%29.svg) | PD-user |
| Malawi | Q1020 | 2012–… | drapeau daté | [Flag of Malawi](https://commons.wikimedia.org/wiki/File:Flag_of_Malawi.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Malaysia | Q833 | 1950–1963 | drapeau daté | [Flag of Malaya (1950–1963)](https://commons.wikimedia.org/wiki/File:Flag_of_Malaya_%281950%E2%80%931963%29.svg) | cc-by-sa-2.5 |
| Malaysia | Q833 | 1963–… | drapeau daté | [Flag of Malaysia](https://commons.wikimedia.org/wiki/File:Flag_of_Malaysia.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Mali Federation | Q216632 | 1959–1961 | drapeau daté | [Flag of Mali (1959–1961)](https://commons.wikimedia.org/wiki/File:Flag_of_Mali_%281959%E2%80%931961%29.svg) | PD-Mali |
| Malta | Q233 | 1964–… | drapeau associé (non daté) | [Flag of Malta](https://commons.wikimedia.org/wiki/File:Flag_of_Malta.svg) | PD-MaltaGov |
| Mamluk Sultanate | Q282428 | 1241–1516 | drapeau associé (non daté) — source unique | [Mameluke Flag](https://commons.wikimedia.org/wiki/File:Mameluke_Flag.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Maratha Empire | Q83618 | 1674–1845 | drapeau associé (non daté) | [Flag of the Maratha Empire](https://commons.wikimedia.org/wiki/File:Flag_of_the_Maratha_Empire.svg) | PD-self |
| Margraviate of Moravia | Q2670751 | 1385–1414 | drapeau associé (non daté) — source unique | [Historická moravská vlajka](https://commons.wikimedia.org/wiki/File:Historick%C3%A1_moravsk%C3%A1_vlajka.jpg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Massina Empire | Q635394 | 1819–1861 | drapeau associé (non daté) | [Flag of the Massina Empire](https://commons.wikimedia.org/wiki/File:Flag_of_the_Massina_Empire.svg) | PD-ineligible |
| Mataram Sultanate | Q402145 | 1586–1743 | drapeau associé (non daté) | [Flag of the Mataram Sultanate](https://commons.wikimedia.org/wiki/File:Flag_of_the_Mataram_Sultanate.svg) | Cc-zero |
| Mauritania | Q1025 | 1959–2017 | drapeau daté | [Flag of Mauritania (1959–2017)](https://commons.wikimedia.org/wiki/File:Flag_of_Mauritania_%281959%E2%80%932017%29.svg) | PD-shape |
| Mauritania | Q1025 | 2017–… | drapeau daté | [Flag of Mauritania](https://commons.wikimedia.org/wiki/File:Flag_of_Mauritania.svg) | PD-Mauritania |
| Mauritius | Q1027 | 1968–… | drapeau associé (non daté) | [Flag of Mauritius](https://commons.wikimedia.org/wiki/File:Flag_of_Mauritius.svg) | PD-shape |
| Merina Kingdom | Q1071439 | 1792–1896 | drapeau associé (non daté) — source unique | [Merina Kingdom flag](https://commons.wikimedia.org/wiki/File:Merina_Kingdom_flag.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Mexico | nom:Mexico | 1968–… | drapeau daté | [Flag of Mexico](https://commons.wikimedia.org/wiki/File:Flag_of_Mexico.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Micronesia | Q3359409 | 1979–… | drapeau daté | [Flag of the Federated States of Micronesia](https://commons.wikimedia.org/wiki/File:Flag_of_the_Federated_States_of_Micronesia.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Ming Dynasty | Q9903 | 1368–1643 | sceau (non daté) — source unique | [Seal of Ming dynasty](https://commons.wikimedia.org/wiki/File:Seal_of_Ming_dynasty.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Mongol Empire | Q12557 | 1206–1293 | reconstitution moderne | [Reconstitution Empire mongol](https://crwflags.com/FOTW/flags/mn-early.html) | CC0 (dessin du projet) |
| Mongolia | Q711 | 1945–1992 | drapeau daté | [Flag of the Mongolian People's Republic (1945–1992)](https://commons.wikimedia.org/wiki/File:Flag_of_the_Mongolian_People%27s_Republic_%281945%E2%80%931992%29.svg) | PD-self |
| Mongolia | Q711 | 1992–2011 | drapeau daté | [Flag of Mongolia (1992–2011)](https://commons.wikimedia.org/wiki/File:Flag_of_Mongolia_%281992%E2%80%932011%29.svg) | PD-self |
| Mongolia | Q711 | 2011–… | drapeau daté | [Flag of Mongolia](https://commons.wikimedia.org/wiki/File:Flag_of_Mongolia.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Mongolian People's Republic | Q212056 | 1924–1940 | drapeau daté | [Flag of Mongolia (1924–1940)](https://commons.wikimedia.org/wiki/File:Flag_of_Mongolia_%281924%E2%80%931940%29.svg) | PD-self |
| Montenegro | Q236 | 2004–… | drapeau daté | [Flag of Montenegro](https://commons.wikimedia.org/wiki/File:Flag_of_Montenegro.svg) | PD-MNEGov |
| Morocco | Q1028 | 1915–… | drapeau daté | [Flag of Morocco](https://commons.wikimedia.org/wiki/File:Flag_of_Morocco.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Mozambique | Q1029 | 1974–1975 | drapeau daté | [Flag of Mozambique (1974–1975)](https://commons.wikimedia.org/wiki/File:Flag_of_Mozambique_%281974%E2%80%931975%29.svg) | PD-Mozambique |
| Mozambique | Q1029 | 1983–… | drapeau daté | [Flag of Mozambique](https://commons.wikimedia.org/wiki/File:Flag_of_Mozambique.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Mughal Empire | Q33296 | 1526–1857 | drapeau associé (non daté) — source unique | [Alam of the Mughal Empire](https://commons.wikimedia.org/wiki/File:Alam_of_the_Mughal_Empire.svg) | cc-by-sa-3.0 |
| Namibia | Q1030 | 1990–… | drapeau associé (non daté) | [Flag of Namibia](https://commons.wikimedia.org/wiki/File:Flag_of_Namibia.svg) | PD-Namibia |
| Nazi Germany | Q7318 | 1933–1935 | drapeau daté | [Flag of Germany (1933–1935)](https://commons.wikimedia.org/wiki/File:Flag_of_Germany_%281933%E2%80%931935%29.svg) | PD-flag |
| Nazi Germany | Q7318 | 1935–1945 | drapeau daté | [Flag of Germany (1935–1945)](https://commons.wikimedia.org/wiki/File:Flag_of_Germany_%281935%E2%80%931945%29.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Negeri Sembilan | Q213893 | 1775–1894 | drapeau associé (non daté) | [Flag of Negeri Sembilan](https://commons.wikimedia.org/wiki/File:Flag_of_Negeri_Sembilan.svg) | PD-Malaysia |
| Nepal | Q837 | 1962–… | drapeau daté | [Flag of Nepal](https://commons.wikimedia.org/wiki/File:Flag_of_Nepal.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Netherlands | Q55 | 1937–… | drapeau daté | [Flag of the Netherlands](https://commons.wikimedia.org/wiki/File:Flag_of_the_Netherlands.svg) | PD-shape |
| Netherlands Antilles | Q25227 | 1959–1986 | drapeau daté | [Flag of the Netherlands Antilles (1959–1986)](https://commons.wikimedia.org/wiki/File:Flag_of_the_Netherlands_Antilles_%281959%E2%80%931986%29.svg) | cc-by-sa-2.5 |
| Netherlands Antilles | Q25227 | 1986–2010 | drapeau daté | [Flag of the Netherlands Antilles (1986–2010)](https://commons.wikimedia.org/wiki/File:Flag_of_the_Netherlands_Antilles_%281986%E2%80%932010%29.svg) | PD-shape |
| New France | Q170604 | 1609–1791 | drapeau associé (non daté) | [Royal flag of France](https://commons.wikimedia.org/wiki/File:Royal_flag_of_France.svg) | cc-by-sa-3.0 |
| New Netherland | Q382593 | 1622–1802 | sceau (non daté) | [New Netherlands Seal Vector](https://commons.wikimedia.org/wiki/File:New_Netherlands_Seal_Vector.svg) | PD-old-100-expired |
| New Sweden | Q322187 | 1562–1650 | drapeau daté | [Flag of Sweden (1562–1650)](https://commons.wikimedia.org/wiki/File:Flag_of_Sweden_%281562%E2%80%931650%29.svg) | PD-self |
| New Zealand | Q664 | 1902–… | drapeau daté | [Flag of New Zealand](https://commons.wikimedia.org/wiki/File:Flag_of_New_Zealand.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Nguyễn dynasty | Q6500483 | 1791–1884 | drapeau associé (non daté) — source unique | [Long tinh flag](https://commons.wikimedia.org/wiki/File:Long_tinh_flag.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Nieuwe Republiek | Q552157 | 1884–1887 | drapeau associé (non daté) | [Flag of Nieuwe Republiek](https://commons.wikimedia.org/wiki/File:Flag_of_Nieuwe_Republiek.svg) | PD-self |
| Nitra | Q26397 | 898–910 | drapeau associé (non daté) | [Nitra-nitra-flag](https://commons.wikimedia.org/wiki/File:Nitra-nitra-flag.svg) | cc-by-sa-4.0 |
| Nizhny Novgorod | Q891 | 1294–1394 | drapeau associé (non daté) | [Flag of Nizhny Novgorod](https://commons.wikimedia.org/wiki/File:Flag_of_Nizhny_Novgorod.svg) | PD-RU-exempt |
| North German Confederation | Q150981 | 1867–1918 | drapeau daté | [Flag of Germany (1867–1918)](https://commons.wikimedia.org/wiki/File:Flag_of_Germany_%281867%E2%80%931918%29.svg) | PD-shape |
| Odrysian Kingdom | Q870517 | -450–-338 | emblème (non daté) — source unique | [Labrys-symbol-transparent](https://commons.wikimedia.org/wiki/File:Labrys-symbol-transparent.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Oriental Republic of Uruguay | Q77 | 1830–… | drapeau daté | [Flag of Uruguay](https://commons.wikimedia.org/wiki/File:Flag_of_Uruguay.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Ottoman Empire | Q12560 | -700–1793 | drapeau associé (non daté) — source unique | [Flag of the Ottoman Empire (1844–1922)](https://commons.wikimedia.org/wiki/File:Flag_of_the_Ottoman_Empire_%281844%E2%80%931922%29.svg) | PD-Ottoman |
| Ottoman Empire | Q12560 | 1793–1844 | drapeau associé (non daté) | [Flag of the Ottoman Empire (1844–1922)](https://commons.wikimedia.org/wiki/File:Flag_of_the_Ottoman_Empire_%281844%E2%80%931922%29.svg) | PD-Ottoman |
| Ottoman Empire | Q12560 | 1844–1922 | drapeau daté | [Flag of the Ottoman Empire (1844–1922)](https://commons.wikimedia.org/wiki/File:Flag_of_the_Ottoman_Empire_%281844%E2%80%931922%29.svg) | PD-Ottoman |
| Pahlavi Dynasty | Q207991 | 1964–1980 | drapeau daté | [State flag of Iran (1964–1980)](https://commons.wikimedia.org/wiki/File:State_flag_of_Iran_%281964%E2%80%931980%29.svg) | PD-Iran |
| Palau | Q695 | 1994–… | drapeau associé (non daté) | [Flag of Palau](https://commons.wikimedia.org/wiki/File:Flag_of_Palau.svg) | PD-shape |
| Papal States | Q170174 | -700–1803 | emblème (non daté) — source unique | [Emblem of the Holy See usual](https://commons.wikimedia.org/wiki/File:Emblem_of_the_Holy_See_usual.svg) | cc-zero |
| Papal States | Q170174 | 1803–1825 | drapeau daté | [Flag of the Papal States (1803-1825)](https://commons.wikimedia.org/wiki/File:Flag_of_the_Papal_States_%281803-1825%29.svg) | cc-by-sa-3.0 |
| Papal States | Q170174 | 1825–1870 | drapeau daté | [Flag of the Papal States (1825-1870)](https://commons.wikimedia.org/wiki/File:Flag_of_the_Papal_States_%281825-1870%29.svg) | cc-by-sa-3.0 |
| Papua New Guinea | Q691 | 1975–… | drapeau daté | [Flag of Papua New Guinea](https://commons.wikimedia.org/wiki/File:Flag_of_Papua_New_Guinea.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Paraguay | Q733 | 1812–1825 | drapeau daté | [Flag of Paraguay (1812-1826)](https://commons.wikimedia.org/wiki/File:Flag_of_Paraguay_%281812-1826%29.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Paraguay | Q733 | 1842–1954 | drapeau daté | [Flag of Paraguay (1842–1954)](https://commons.wikimedia.org/wiki/File:Flag_of_Paraguay_%281842%E2%80%931954%29.svg) | PD-Paraguay |
| Paraguay | Q733 | 1954–1988 | drapeau daté | [Flag of Paraguay (1954–1988)](https://commons.wikimedia.org/wiki/File:Flag_of_Paraguay_%281954%E2%80%931988%29.svg) | PD-Paraguay |
| Paraguay | Q733 | 1988–1990 | drapeau daté | [Flag of Paraguay (1988–1990)](https://commons.wikimedia.org/wiki/File:Flag_of_Paraguay_%281988%E2%80%931990%29.svg) | PD-Paraguay |
| Paraguay | Q733 | 1990–2013 | drapeau daté | [Flag of Paraguay (1990–2013)](https://commons.wikimedia.org/wiki/File:Flag_of_Paraguay_%281990%E2%80%932013%29.svg) | PD-Paraguay |
| Paraguay | Q733 | 2013–… | drapeau daté | [Flag of Paraguay](https://commons.wikimedia.org/wiki/File:Flag_of_Paraguay.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| People's Democratic Republic of Algeria | Q262 | 1962–… | drapeau daté | [Flag of Algeria](https://commons.wikimedia.org/wiki/File:Flag_of_Algeria.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| People's Democratic Republic of Yemen | Q199841 | 1967–1989 | drapeau associé (non daté) | [Flag of South Yemen](https://commons.wikimedia.org/wiki/File:Flag_of_South_Yemen.svg) | PD-Yemen |
| People's Republic of Angola | Q916 | 1975–… | drapeau associé (non daté) | [Flag of Angola](https://commons.wikimedia.org/wiki/File:Flag_of_Angola.svg) | PD-Angola |
| People's Republic of Bangladesh | Q902 | 1971–… | drapeau associé (non daté) | [Flag of Bangladesh](https://commons.wikimedia.org/wiki/File:Flag_of_Bangladesh.svg) | PD-Bangladesh |
| People's Republic of Bulgaria | Q121932 | 1946–1948 | drapeau daté | [Flag of Bulgaria (1946–1948)](https://commons.wikimedia.org/wiki/File:Flag_of_Bulgaria_%281946%E2%80%931948%29.svg) | PD-self |
| People's Republic of Bulgaria | Q121932 | 1948–1967 | drapeau daté | [Flag of Bulgaria (1948–1967)](https://commons.wikimedia.org/wiki/File:Flag_of_Bulgaria_%281948%E2%80%931967%29.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| People's Republic of Bulgaria | Q121932 | 1967–1971 | drapeau daté | [Flag of Bulgaria (1967–1971)](https://commons.wikimedia.org/wiki/File:Flag_of_Bulgaria_%281967%E2%80%931971%29.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| People's Republic of Bulgaria | Q121932 | 1971–1990 | drapeau daté | [Flag of Bulgaria (1971–1990)](https://commons.wikimedia.org/wiki/File:Flag_of_Bulgaria_%281971%E2%80%931990%29.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| People's Republic of China | Q148 | 1949–… | drapeau daté | [Flag of the People's Republic of China](https://commons.wikimedia.org/wiki/File:Flag_of_the_People%27s_Republic_of_China.svg) | PD-shape |
| People's Republic of Kampuchea | Q867778 | 1979–1995 | drapeau associé (non daté) | [Flag of the People's Republic of Kampuchea](https://commons.wikimedia.org/wiki/File:Flag_of_the_People%27s_Republic_of_Kampuchea.svg) | PD-CambodiaGov |
| People's Socialist Republic of Albania | Q467864 | 1946–1992 | drapeau daté | [Flag of Albania (1946–1992)](https://commons.wikimedia.org/wiki/File:Flag_of_Albania_%281946%E2%80%931992%29.svg) | PD-old-70 |
| Peru-Bolivian Confederation | Q899706 | 1836–1839 | drapeau associé (non daté) | [Flag of the Peru-Bolivian Confederation](https://commons.wikimedia.org/wiki/File:Flag_of_the_Peru-Bolivian_Confederation.svg) | cc-by-sa-2.5 |
| Polish-Lithuanian Commonwealth | Q172107 | 1569–1793 | drapeau associé (non daté) — source unique | [Chorągiew królewska króla Zygmunta III Wazy](https://commons.wikimedia.org/wiki/File:Chor%C4%85giew_kr%C3%B3lewska_kr%C3%B3la_Zygmunta_III_Wazy.svg) | cc-by-sa-2.5 |
| Pontianak Kadriyah Sultanate | Q3048747 | 1771–1827 | drapeau associé (non daté) | [Flag of Pontianak Sultanate](https://commons.wikimedia.org/wiki/File:Flag_of_Pontianak_Sultanate.svg) | PD-self |
| Portugal | Q45 | 1911–… | drapeau daté | [Flag of Portugal (official)](https://commons.wikimedia.org/wiki/File:Flag_of_Portugal_%28official%29.svg) | PD-old |
| Portuguese Colonies / Portuguese Empire | Q200464 | -700–1521 | drapeau daté | [Flag of Portugal (1495)](https://commons.wikimedia.org/wiki/File:Flag_of_Portugal_%281495%29.svg) | PD-self |
| Portuguese Colonies / Portuguese Empire | Q200464 | 1521–1578 | drapeau daté | [Flag of Portugal (1521)](https://commons.wikimedia.org/wiki/File:Flag_of_Portugal_%281521%29.svg) | PD-self |
| Portuguese Colonies / Portuguese Empire | Q200464 | 1578–1640 | drapeau daté | [Flag of Portugal (1578)](https://commons.wikimedia.org/wiki/File:Flag_of_Portugal_%281578%29.svg) | PD-self |
| Portuguese Colonies / Portuguese Empire | Q200464 | 1640–1667 | drapeau daté | [Flag of Portugal (1640)](https://commons.wikimedia.org/wiki/File:Flag_of_Portugal_%281640%29.svg) | PD-self |
| Portuguese Colonies / Portuguese Empire | Q200464 | 1667–1707 | drapeau daté | [Flag of Portugal (1667)](https://commons.wikimedia.org/wiki/File:Flag_of_Portugal_%281667%29.svg) | PD-self |
| Portuguese Colonies / Portuguese Empire | Q200464 | 1707–1830 | drapeau daté | [Flag of Portugal (1707)](https://commons.wikimedia.org/wiki/File:Flag_of_Portugal_%281707%29.svg) | PD-self |
| Portuguese Colonies / Portuguese Empire | Q200464 | 1830–… | drapeau daté | [Flag of Portugal (1830–1910)](https://commons.wikimedia.org/wiki/File:Flag_of_Portugal_%281830%E2%80%931910%29.svg) | PD-self |
| Portuguese Republic | Q167360 | 1910–1925 | drapeau associé (non daté) | [Flag of Portugal (official)](https://commons.wikimedia.org/wiki/File:Flag_of_Portugal_%28official%29.svg) | PD-old |
| Principality of Abkhazia | Q1760473 | 1463–1829 | drapeau associé (non daté) | [Flag of Abkhazia (c. 1770-1864)](https://commons.wikimedia.org/wiki/File:Flag_of_Abkhazia_%28c._1770-1864%29.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Principality of Achaea | Q332005 | 1205–1431 | blason (non daté) — source unique | [Coat of arms of the Principality of Achaea](https://commons.wikimedia.org/wiki/File:Coat_of_arms_of_the_Principality_of_Achaea.svg) | cc-by-sa-4.0 |
| Principality of Andorra | Q228 | 1866–… | drapeau daté | [Flag of Andorra](https://commons.wikimedia.org/wiki/File:Flag_of_Andorra.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Principality of Antioch | Q235030 | 1098–1271 | bannière (non datée) | [Banner of the Principality of Antioch](https://commons.wikimedia.org/wiki/File:Banner_of_the_Principality_of_Antioch.png) | cc-by-sa-4.0 |
| Principality of Beloozero | Q1967380 | 1294–1343 | blason (non daté) — source unique | [Coat of arms of the Bieloziersk Principality](https://commons.wikimedia.org/wiki/File:Coat_of_arms_of_the_Bieloziersk_Principality.png) | cc-zero |
| Principality of Guria | Q2195101 | 1468–1829 | drapeau associé (non daté) | [Banner of Guria](https://commons.wikimedia.org/wiki/File:Banner_of_Guria.svg) | cc-by-sa-3.0 |
| Principality of Hohenzollern-Sigmaringen | Q157013 | 1576–1850 | drapeau daté | [Flag of Hohenzollern (1576–1850)](https://commons.wikimedia.org/wiki/File:Flag_of_Hohenzollern_%281576%E2%80%931850%29.svg) | PD-simple |
| Principality of Hungary | Q2899771 | 895–1000 | drapeau daté | [Flag of Hungary (895-1000)](https://commons.wikimedia.org/wiki/File:Flag_of_Hungary_%28895-1000%29.svg) | cc-zero |
| Principality of Iberia | Q199389 | 682–740 | drapeau associé (non daté) | [Kartli - drosha jvari](https://commons.wikimedia.org/wiki/File:Kartli_-_drosha_jvari.svg) | cc-by-sa-3.0 |
| Principality of Liechtenstein | Q347 | 1721–1814 | drapeau associé (non daté) | [Flag of Liechtenstein](https://commons.wikimedia.org/wiki/File:Flag_of_Liechtenstein.svg) | PD-Flag-Liechtenstein |
| Principality of Lippe | Q14551680 | 1806–1870 | drapeau associé (non daté) | [Flagge Fürstentum Lippe](https://commons.wikimedia.org/wiki/File:Flagge_F%C3%BCrstentum_Lippe.svg) | PD-shape |
| Principality of Moldavia | Q10957559 | 1346–1858 | drapeau associé (non daté) | [Flag of Moldavia](https://commons.wikimedia.org/wiki/File:Flag_of_Moldavia.svg) | PD-RO-exempt |
| Principality of Orange | Q2281221 | 1260–1571 | blason (non daté) | [Blason Raymond IV des Baux](https://commons.wikimedia.org/wiki/File:Blason_Raymond_IV_des_Baux.svg) | cc-by-3.0 |
| Principality of Regensberg | Q701969 | 1803–1813 | drapeau associé (non daté) — source unique | [Flag of the Principality of Regensburg](https://commons.wikimedia.org/wiki/File:Flag_of_the_Principality_of_Regensburg.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Principality of Reuss-Gera | Q639100 | 1806–1870 | drapeau associé (non daté) | [Flagge Fürstentum Reuß jüngere Linie](https://commons.wikimedia.org/wiki/File:Flagge_F%C3%BCrstentum_Reu%C3%9F_j%C3%BCngere_Linie.svg) | PD-shape |
| Principality of Rostov-Suzdal / Principality of Vladimir-Suzdal | Q83546 | 1056–1481 | sceau (non daté) | [Seal of Alexander Nevsky 1236 Avers](https://commons.wikimedia.org/wiki/File:Seal_of_Alexander_Nevsky_1236_Avers.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Principality of Salerno | Q1065299 | 840–1084 | blason (non daté) | [Principatus Salerni coat of arms](https://commons.wikimedia.org/wiki/File:Principatus_Salerni_coat_of_arms.svg) | cc-by-sa-4.0 |
| Principality of Schwarzburg-Sonderhausen | Q708821 | 1820–1870 | blason (non daté) | [Schwarzburg-Wappen](https://commons.wikimedia.org/wiki/File:Schwarzburg-Wappen.png) | PD-Art |
| Principality of Smolensk | Q1483495 | 1056–1406 | blason (non daté) | [Coat of Arms of Smolensk (1430s)](https://commons.wikimedia.org/wiki/File:Coat_of_Arms_of_Smolensk_%281430s%29.svg) | cc-by-sa-4.0 |
| Principality of Svaneti | Q2919545 | 1721–1833 | blason (non daté) — source unique | [Coat of arms of Svaneti](https://commons.wikimedia.org/wiki/File:Coat_of_arms_of_Svaneti.svg) | cc-zero |
| Principality of Theodoro | Q874954 | 1333–1474 | blason (non daté) | [Coat of arms of Gothia](https://commons.wikimedia.org/wiki/File:Coat_of_arms_of_Gothia.svg) | cc-zero |
| Principality of Transylvania | Q655621 | 1570–1695 | drapeau associé (non daté) — source unique | [Transylvanian flag, 1601](https://commons.wikimedia.org/wiki/File:Transylvanian_flag%2C_1601.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Principality of Upper Hungary | Q7245120 | 1682–1684 | drapeau associé (non daté) | [Thokoly imre zaszlaja](https://commons.wikimedia.org/wiki/File:Thokoly_imre_zaszlaja.jpg) | cc-by-sa-4.0 |
| Principality of Waldeck and Pyrmont | Q165763 | 1806–1870 | drapeau associé (non daté) | [Flag of Waldeck before 1830](https://commons.wikimedia.org/wiki/File:Flag_of_Waldeck_before_1830.svg) | PD-self |
| Pro-Habsburg Spain | Q600093 | 1702–1708 | drapeau associé (non daté) — source unique | [Flag of Cross of Burgundy](https://commons.wikimedia.org/wiki/File:Flag_of_Cross_of_Burgundy.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Provisional Priamurye Government | Q1381504 | 1921–1923 | drapeau associé (non daté) | [Flag of Russia](https://commons.wikimedia.org/wiki/File:Flag_of_Russia.svg) | PD-shape |
| Ptolemaic Kingdom | Q2320005 | -331–-28 | blason (non daté) — source unique | [Ptolemaic eagle](https://commons.wikimedia.org/wiki/File:Ptolemaic_eagle.png) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Qajar Dynasty | Q189326 | 1907–1933 | drapeau daté | [State flag of Persia (1907–1933)](https://commons.wikimedia.org/wiki/File:State_flag_of_Persia_%281907%E2%80%931933%29.svg) | PD-Iran |
| Qatar / Qatar Dynasty / State of Qatar | Q846 | 1971–… | drapeau daté | [Flag of Qatar](https://commons.wikimedia.org/wiki/File:Flag_of_Qatar.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Qing Dynasty | Q8733 | 1644–1862 | drapeau associé (non daté) — source unique | [Flag of China (1889–1912)](https://commons.wikimedia.org/wiki/File:Flag_of_China_%281889%E2%80%931912%29.svg) | PD-ROC-official |
| Qing Dynasty | Q8733 | 1862–1889 | drapeau daté | [Flag of China (1862–1889)](https://commons.wikimedia.org/wiki/File:Flag_of_China_%281862%E2%80%931889%29.svg) | PD-old-assumed-expired |
| Qing Dynasty | Q8733 | 1889–1912 | drapeau daté | [Flag of China (1889–1912)](https://commons.wikimedia.org/wiki/File:Flag_of_China_%281889%E2%80%931912%29.svg) | PD-ROC-official |
| Ramadanid Emirate | Q2261321 | 1385–1515 | blason (non daté) — source unique | [Yuregir](https://commons.wikimedia.org/wiki/File:Yuregir.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Rasulid Dynasty | Q2132267 | 1229–1453 | drapeau associé (non daté) — source unique | [Flag of the Rasulid Dynasty](https://commons.wikimedia.org/wiki/File:Flag_of_the_Rasulid_Dynasty.png) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Rattanakosin Kingdom | Q1155700 | 1917–… | drapeau daté | [Flag of Thailand](https://commons.wikimedia.org/wiki/File:Flag_of_Thailand.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Regency of Algiers | Q3045696 | 1706–1845 | drapeau associé (non daté) | [Flag of Regency of Algiers](https://commons.wikimedia.org/wiki/File:Flag_of_Regency_of_Algiers.svg) | PD-shape |
| Republic of Afghanistan | Q1415128 | 1974–1978 | drapeau daté | [Flag of Afghanistan (1974–1978)](https://commons.wikimedia.org/wiki/File:Flag_of_Afghanistan_%281974%E2%80%931978%29.svg) | PD-ineligible |
| Republic of Albania | nom:Republic of Albania | 1992–… | drapeau daté | [Flag of Albania](https://commons.wikimedia.org/wiki/File:Flag_of_Albania.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Republic of Amalfi | Q686312 | 960–1033 | drapeau associé (non daté) | [Flag of the Republic of Amalfi](https://commons.wikimedia.org/wiki/File:Flag_of_the_Republic_of_Amalfi.svg) | cc-by-sa-3.0 |
| Republic of Austria | Q40 | 1918–1937 | drapeau associé (non daté) | [Flag of Austria](https://commons.wikimedia.org/wiki/File:Flag_of_Austria.svg) | PD-AustrianGov |
| Republic of Baja California | Q7314427 | 1853–1856 | drapeau associé (non daté) | [Flag of the Republic of Lower California](https://commons.wikimedia.org/wiki/File:Flag_of_the_Republic_of_Lower_California.svg) | PD-Coa-Mexico |
| Republic of Belarus | Q184 | 1951–1991 | drapeau daté | [Flag of the Byelorussian Soviet Socialist Republic (1951–1991)](https://commons.wikimedia.org/wiki/File:Flag_of_the_Byelorussian_Soviet_Socialist_Republic_%281951%E2%80%931991%29.svg) | PD-BY-exempt |
| Republic of Belarus | Q184 | 1991–1995 | drapeau daté | [Flag of Belarus (1918, 1991–1995)](https://commons.wikimedia.org/wiki/File:Flag_of_Belarus_%281918%2C_1991%E2%80%931995%29.svg) | PD-shape |
| Republic of Belarus | Q184 | 1995–2012 | drapeau daté | [Flag of Belarus (1995–2012)](https://commons.wikimedia.org/wiki/File:Flag_of_Belarus_%281995%E2%80%932012%29.svg) | PD-BY-exempt |
| Republic of Belarus | Q184 | 2012–… | drapeau daté | [Flag of Belarus](https://commons.wikimedia.org/wiki/File:Flag_of_Belarus.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Republic of Benin | Q962 | 1990–… | drapeau daté | [Flag of Benin](https://commons.wikimedia.org/wiki/File:Flag_of_Benin.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Republic of Botswana | Q963 | 1966–… | drapeau associé (non daté) | [Flag of Botswana](https://commons.wikimedia.org/wiki/File:Flag_of_Botswana.svg) | PD-Botswana |
| Republic of Bulgaria | nom:Republic of Bulgaria | 1990–… | drapeau daté | [Flag of Bulgaria](https://commons.wikimedia.org/wiki/File:Flag_of_Bulgaria.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Republic of Burundi | Q967 | 1967–… | drapeau daté | [Flag of Burundi](https://commons.wikimedia.org/wiki/File:Flag_of_Burundi.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Republic of Cabo Verde | Q1011 | 1975–… | drapeau associé (non daté) | [Flag of Cape Verde (10-17)](https://commons.wikimedia.org/wiki/File:Flag_of_Cape_Verde_%2810-17%29.svg) | PD-shape |
| Republic of Cameroon | Q1009 | 1975–… | drapeau daté | [Flag of Cameroon](https://commons.wikimedia.org/wiki/File:Flag_of_Cameroon.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Republic of Chad | Q657 | 1959–… | drapeau daté | [Flag of Chad](https://commons.wikimedia.org/wiki/File:Flag_of_Chad.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Republic of Chile | Q298 | 1817–… | drapeau daté | [Flag of Chile](https://commons.wikimedia.org/wiki/File:Flag_of_Chile.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Republic of China | nom:Republic of China | 1928–… | drapeau daté — source unique | [Flag of the Republic of China](https://commons.wikimedia.org/wiki/File:Flag_of_the_Republic_of_China.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Republic of Colombia | Q739 | 1861–… | drapeau daté | [Flag of Colombia](https://commons.wikimedia.org/wiki/File:Flag_of_Colombia.svg) | PD-Colombia |
| Republic of Costa Rica | Q800 | 1824–1840 | drapeau daté | [Flag of Costa Rica (1824–1840)](https://commons.wikimedia.org/wiki/File:Flag_of_Costa_Rica_%281824%E2%80%931840%29.svg) | PD-self |
| Republic of Costa Rica | Q800 | 1840–1842 | drapeau daté | [Flag of Costa Rica (1840–1842)](https://commons.wikimedia.org/wiki/File:Flag_of_Costa_Rica_%281840%E2%80%931842%29.svg) | PD-self |
| Republic of Costa Rica | Q800 | 1842–1848 | drapeau daté | [Flag of Costa Rica (1842–1848)](https://commons.wikimedia.org/wiki/File:Flag_of_Costa_Rica_%281842%E2%80%931848%29.svg) | PD-self |
| Republic of Costa Rica | Q800 | 1848–1906 | drapeau daté | [Flag of Costa Rica (1848–1906)](https://commons.wikimedia.org/wiki/File:Flag_of_Costa_Rica_%281848%E2%80%931906%29.svg) | PD-old-assumed |
| Republic of Costa Rica | Q800 | 1906–1964 | drapeau daté | [State flag of Costa Rica (1906–1964)](https://commons.wikimedia.org/wiki/File:State_flag_of_Costa_Rica_%281906%E2%80%931964%29.svg) | cc-by-sa-4.0 |
| Republic of Costa Rica | Q800 | 1964–1998 | drapeau daté | [State flag of Costa Rica (1964–1998)](https://commons.wikimedia.org/wiki/File:State_flag_of_Costa_Rica_%281964%E2%80%931998%29.svg) | cc-by-sa-4.0 |
| Republic of Costa Rica | Q800 | 1998–… | drapeau daté | [Flag of Costa Rica](https://commons.wikimedia.org/wiki/File:Flag_of_Costa_Rica.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Republic of Croatia | Q224 | 1991–… | drapeau associé (non daté) | [Flag of Croatia](https://commons.wikimedia.org/wiki/File:Flag_of_Croatia.svg) | PD-CroatiaGov |
| Republic of Côte d'Ivoire | Q1008 | 1959–… | drapeau daté | [Flag of Côte d'Ivoire](https://commons.wikimedia.org/wiki/File:Flag_of_C%C3%B4te_d%27Ivoire.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Republic of Djibouti | Q977 | 1977–… | drapeau associé (non daté) | [Flag of Djibouti](https://commons.wikimedia.org/wiki/File:Flag_of_Djibouti.svg) | PD-shape |
| Republic of Ecuador | Q736 | 1845–1860 | drapeau daté | [Flag of Ecuador (1845–1860)](https://commons.wikimedia.org/wiki/File:Flag_of_Ecuador_%281845%E2%80%931860%29.svg) | PD-user-en |
| Republic of Ecuador | Q736 | 1900–2009 | drapeau daté | [Flag of Ecuador (1900–2009)](https://commons.wikimedia.org/wiki/File:Flag_of_Ecuador_%281900%E2%80%932009%29.svg) | PD-EC-exempt |
| Republic of Ecuador | Q736 | 2009–… | drapeau daté | [Flag of Ecuador](https://commons.wikimedia.org/wiki/File:Flag_of_Ecuador.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Republic of El Salvador | Q792 | 1865–1865 | drapeau daté | [Flag of El Salvador (April 1865)](https://commons.wikimedia.org/wiki/File:Flag_of_El_Salvador_%28April_1865%29.svg) | PD-US |
| Republic of El Salvador | Q792 | 1865–1869 | drapeau daté | [Flag of El Salvador (June 1865)](https://commons.wikimedia.org/wiki/File:Flag_of_El_Salvador_%28June_1865%29.svg) | PD-US |
| Republic of El Salvador | Q792 | 1869–1873 | drapeau daté | [Flag of El Salvador (1869–1873)](https://commons.wikimedia.org/wiki/File:Flag_of_El_Salvador_%281869%E2%80%931873%29.svg) | PD-US |
| Republic of El Salvador | Q792 | 1873–1875 | drapeau daté | [Flag of El Salvador (1873–1875)](https://commons.wikimedia.org/wiki/File:Flag_of_El_Salvador_%281873%E2%80%931875%29.svg) | PD-US |
| Republic of El Salvador | Q792 | 1875–1912 | drapeau daté | [Flag of El Salvador (1875–1912)](https://commons.wikimedia.org/wiki/File:Flag_of_El_Salvador_%281875%E2%80%931912%29.svg) | PD-US |
| Republic of El Salvador | Q792 | 1921–1922 | drapeau daté | [Flag of the Federation of Central America (1921–1922)](https://commons.wikimedia.org/wiki/File:Flag_of_the_Federation_of_Central_America_%281921%E2%80%931922%29.svg) | PD-self |
| Republic of El Salvador | Q792 | 1922–… | drapeau daté | [Flag of El Salvador](https://commons.wikimedia.org/wiki/File:Flag_of_El_Salvador.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Republic of Fiji | Q712 | 1970–… | drapeau associé (non daté) | [Flag of Fiji](https://commons.wikimedia.org/wiki/File:Flag_of_Fiji.svg) | PD-Fiji |
| Republic of Finland | Q33 | 1918–… | drapeau daté | [Flag of Finland](https://commons.wikimedia.org/wiki/File:Flag_of_Finland.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Republic of Florence | Q148540 | -700–1737 | bannière (non datée) — source unique | [Flag of Florence](https://commons.wikimedia.org/wiki/File:Flag_of_Florence.svg) | PD-self |
| Republic of Genoa | Q174306 | 1005–1794 | drapeau associé (non daté) | [Flag of Genoa](https://commons.wikimedia.org/wiki/File:Flag_of_Genoa.svg) | PD-self |
| Republic of Guinea-Bissau | Q1007 | 1973–… | drapeau associé (non daté) | [Flag of Guinea-Bissau](https://commons.wikimedia.org/wiki/File:Flag_of_Guinea-Bissau.svg) | PD-shape |
| Republic of Haiti | Q790 | 1964–1986 | drapeau daté | [Flag of Haiti (1964–1986)](https://commons.wikimedia.org/wiki/File:Flag_of_Haiti_%281964%E2%80%931986%29.svg) | PD-Haiti |
| Republic of Haiti | Q790 | 1986–… | drapeau daté | [Flag of Haiti](https://commons.wikimedia.org/wiki/File:Flag_of_Haiti.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Republic of Hawai'i | Q1057542 | 1894–1897 | drapeau associé (non daté) — source unique | [Flag of Hawaii (1896)](https://commons.wikimedia.org/wiki/File:Flag_of_Hawaii_%281896%29.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Republic of Iceland | Q189 | 1918–1944 | drapeau daté | [Flag of Iceland (1918–1944)](https://commons.wikimedia.org/wiki/File:Flag_of_Iceland_%281918%E2%80%931944%29.svg) | PD-shape |
| Republic of Iceland | Q189 | 1944–… | drapeau daté | [Flag of Iceland](https://commons.wikimedia.org/wiki/File:Flag_of_Iceland.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Republic of India | Q668 | 1947–… | drapeau daté | [Flag of India](https://commons.wikimedia.org/wiki/File:Flag_of_India.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Republic of Indonesia | Q252 | 1945–… | drapeau daté | [Flag of Indonesia](https://commons.wikimedia.org/wiki/File:Flag_of_Indonesia.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Republic of Italy | Q38 | 1861–1946 | drapeau daté | [Flag of Italy (1861–1946)](https://commons.wikimedia.org/wiki/File:Flag_of_Italy_%281861%E2%80%931946%29.svg) | PD-user |
| Republic of Italy | Q38 | 1946–2003 | drapeau daté | [Flag of Italy (1946–2003)](https://commons.wikimedia.org/wiki/File:Flag_of_Italy_%281946%E2%80%932003%29.svg) | PD-ineligible |
| Republic of Italy | Q38 | 2003–2006 | drapeau daté | [Flag of Italy (2003–2006)](https://commons.wikimedia.org/wiki/File:Flag_of_Italy_%282003%E2%80%932006%29.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Republic of Italy | Q38 | 2006–… | drapeau daté | [Flag of Italy](https://commons.wikimedia.org/wiki/File:Flag_of_Italy.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Republic of Kenya | Q114 | 1963–… | drapeau daté | [Flag of Kenya](https://commons.wikimedia.org/wiki/File:Flag_of_Kenya.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Republic of Korea | nom:Republic of Korea | 1950–… | drapeau daté | [Flag of South Korea](https://commons.wikimedia.org/wiki/File:Flag_of_South_Korea.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Republic of Latvia | Q211 | 1990–… | drapeau daté | [Flag of Latvia](https://commons.wikimedia.org/wiki/File:Flag_of_Latvia.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Republic of Liberia | Q1014 | 1847–… | drapeau daté | [Flag of Liberia](https://commons.wikimedia.org/wiki/File:Flag_of_Liberia.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Republic of Lithuania | Q37 | 1990–… | drapeau associé (non daté) | [Flag of Lithuania](https://commons.wikimedia.org/wiki/File:Flag_of_Lithuania.svg) | PD-simple |
| Republic of Moldova | Q217 | 1991–… | drapeau associé (non daté) | [Flag of Moldova](https://commons.wikimedia.org/wiki/File:Flag_of_Moldova.svg) | PD-MD-exempt |
| Republic of New Granada | Q630882 | 1831–1857 | drapeau associé (non daté) | [Flag of New Granada](https://commons.wikimedia.org/wiki/File:Flag_of_New_Granada.svg) | PD-self |
| Republic of Nicaragua | Q811 | 1839–1858 | drapeau daté | [Flag of Nicaragua (1839-1858)](https://commons.wikimedia.org/wiki/File:Flag_of_Nicaragua_%281839-1858%29.svg) | PD-shape |
| Republic of Nicaragua | Q811 | 1889–1893 | drapeau daté | [Flag of Nicaragua (1889–1893)](https://commons.wikimedia.org/wiki/File:Flag_of_Nicaragua_%281889%E2%80%931893%29.svg) | PD-self |
| Republic of Nicaragua | Q811 | 1896–1908 | drapeau daté | [Flag of Nicaragua (1896–1908)](https://commons.wikimedia.org/wiki/File:Flag_of_Nicaragua_%281896%E2%80%931908%29.svg) | PD-self |
| Republic of Nicaragua | Q811 | 1908–1971 | drapeau daté | [Flag of Nicaragua (1908–1971)](https://commons.wikimedia.org/wiki/File:Flag_of_Nicaragua_%281908%E2%80%931971%29.svg) | PD-self |
| Republic of Nicaragua | Q811 | 1971–… | drapeau daté | [Flag of Nicaragua](https://commons.wikimedia.org/wiki/File:Flag_of_Nicaragua.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Republic of Panama | Q804 | 1925–… | drapeau daté | [Flag of Panama](https://commons.wikimedia.org/wiki/File:Flag_of_Panama.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Republic of Peru | Q419 | 1950–… | drapeau daté | [Flag of Peru](https://commons.wikimedia.org/wiki/File:Flag_of_Peru.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Republic of Pisa | Q1365493 | 1162–1406 | drapeau daté | [Flag of the Republic of Pisa (1162-1406)](https://commons.wikimedia.org/wiki/File:Flag_of_the_Republic_of_Pisa_%281162-1406%29.svg) | cc-by-sa-4.0 |
| Republic of Poland | Q36 | 1928–1980 | drapeau daté | [Flag of Poland (1928–1980)](https://commons.wikimedia.org/wiki/File:Flag_of_Poland_%281928%E2%80%931980%29.svg) | PD-shape |
| Republic of Poland | Q36 | 1980–… | drapeau daté | [Flag of Poland](https://commons.wikimedia.org/wiki/File:Flag_of_Poland.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Republic of Ragusa | Q208169 | 1385–1808 | drapeau associé (non daté) | [St. Blaise - National Flag of the Ragusan Republic](https://commons.wikimedia.org/wiki/File:St._Blaise_-_National_Flag_of_the_Ragusan_Republic.png) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Republic of Rwanda | Q1037 | 1961–2001 | drapeau daté | [Flag of Rwanda (1961–2001)](https://commons.wikimedia.org/wiki/File:Flag_of_Rwanda_%281961%E2%80%932001%29.svg) | PD-Rwanda |
| Republic of Rwanda | Q1037 | 2001–… | drapeau daté | [Flag of Rwanda](https://commons.wikimedia.org/wiki/File:Flag_of_Rwanda.svg) | PD-Rwanda |
| Republic of San Marino | Q238 | 1797–1799 | drapeau associé (non daté) | [Flag of San Marino](https://commons.wikimedia.org/wiki/File:Flag_of_San_Marino.svg) | PD-SanMarino |
| Republic of Senegal | Q1041 | 1960–… | drapeau daté | [Flag of Senegal](https://commons.wikimedia.org/wiki/File:Flag_of_Senegal.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Republic of Serbia | Q403 | 2004–2010 | drapeau daté | [Flag of Serbia (2004–2010)](https://commons.wikimedia.org/wiki/File:Flag_of_Serbia_%282004%E2%80%932010%29.svg) | PD-self |
| Republic of Serbia | Q403 | 2010–… | drapeau daté | [Flag of Serbia](https://commons.wikimedia.org/wiki/File:Flag_of_Serbia.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Republic of Singapore | Q334 | 1965–… | drapeau associé (non daté) | [Flag of Singapore](https://commons.wikimedia.org/wiki/File:Flag_of_Singapore.svg) | PD-shape |
| Republic of Slovenia | Q215 | 1991–… | drapeau associé (non daté) | [Flag of Slovenia](https://commons.wikimedia.org/wiki/File:Flag_of_Slovenia.svg) | PD-Slovenia |
| Republic of Sudan | Q1049 | 1956–1970 | drapeau daté | [Flag of Sudan (1956–1970)](https://commons.wikimedia.org/wiki/File:Flag_of_Sudan_%281956%E2%80%931970%29.svg) | PD-self |
| Republic of Sudan | Q1049 | 1970–… | drapeau daté | [Flag of Sudan](https://commons.wikimedia.org/wiki/File:Flag_of_Sudan.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Republic of Suriname | Q730 | 1975–… | drapeau associé (non daté) | [Flag of Suriname](https://commons.wikimedia.org/wiki/File:Flag_of_Suriname.svg) | PD-shape |
| Republic of Tajikistan | Q863 | 1991–… | drapeau associé (non daté) | [Flag of Tajikistan](https://commons.wikimedia.org/wiki/File:Flag_of_Tajikistan.svg) | PD-OpenClipart |
| Republic of Texas | Q170588 | 1836–1839 | drapeau daté | [Flag of the Republic of Texas (1836–1839)](https://commons.wikimedia.org/wiki/File:Flag_of_the_Republic_of_Texas_%281836%E2%80%931839%29.svg) | PD-ineligible |
| Republic of the Congo | nom:Republic of the Congo | 1991–… | drapeau daté | [Flag of the Republic of the Congo](https://commons.wikimedia.org/wiki/File:Flag_of_the_Republic_of_the_Congo.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Republic of The Gambia | Q1005 | 1965–… | drapeau associé (non daté) | [Flag of The Gambia](https://commons.wikimedia.org/wiki/File:Flag_of_The_Gambia.svg) | PD-shape |
| Republic of the Niger | Q1032 | 1959–… | drapeau daté | [Flag of Niger](https://commons.wikimedia.org/wiki/File:Flag_of_Niger.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Republic of the Philippines | Q928 | 1985–1986 | drapeau daté | [Flag of the Philippines (1985–1986)](https://commons.wikimedia.org/wiki/File:Flag_of_the_Philippines_%281985%E2%80%931986%29.svg) | PD-Philippines |
| Republic of the Philippines | Q928 | 1998–… | drapeau daté | [Flag of the Philippines](https://commons.wikimedia.org/wiki/File:Flag_of_the_Philippines.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Republic of the Rif | Q37102 | 1921–1925 | drapeau associé (non daté) | [Flag of the Republic of the Rif](https://commons.wikimedia.org/wiki/File:Flag_of_the_Republic_of_the_Rif.svg) | PD-self |
| Republic of the Rio Grande | Q2014442 | 1840–1841 | drapeau associé (non daté) — source unique | [Flag of the Republic of the Rio Grande (historical)](https://commons.wikimedia.org/wiki/File:Flag_of_the_Republic_of_the_Rio_Grande_%28historical%29.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Republic of Trinidad and Tobago | Q754 | 1962–… | drapeau daté | [Flag of Trinidad and Tobago](https://commons.wikimedia.org/wiki/File:Flag_of_Trinidad_and_Tobago.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Republic of Tunisia | Q948 | 1959–1999 | drapeau daté | [Flag of Tunisia (1959–1999)](https://commons.wikimedia.org/wiki/File:Flag_of_Tunisia_%281959%E2%80%931999%29.svg) | PD-Tunisia |
| Republic of Tunisia | Q948 | 1999–… | drapeau daté | [Flag of Tunisia](https://commons.wikimedia.org/wiki/File:Flag_of_Tunisia.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Republic of Turkey | Q43 | 1936–… | drapeau daté | [Flag of Turkey](https://commons.wikimedia.org/wiki/File:Flag_of_Turkey.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Republic of Uganda | Q1036 | 1962–1962 | drapeau daté | [Flag of Uganda 1962](https://commons.wikimedia.org/wiki/File:Flag_of_Uganda_1962.svg) | PD-self |
| Republic of Uganda | Q1036 | 1962–… | drapeau daté | [Flag of Uganda](https://commons.wikimedia.org/wiki/File:Flag_of_Uganda.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Republic of Uzbekistan | Q265 | 1991–… | drapeau associé (non daté) | [Flag of Uzbekistan](https://commons.wikimedia.org/wiki/File:Flag_of_Uzbekistan.svg) | PD-UZ-exempt |
| Republic of Venezuela / Venezuela | Q717 | 1954–2006 | drapeau daté | [State flag of Venezuela (1954–2006)](https://commons.wikimedia.org/wiki/File:State_flag_of_Venezuela_%281954%E2%80%932006%29.svg) | PD-Venezuela |
| Republic of Venezuela / Venezuela | Q717 | 2006–… | drapeau daté | [Flag of Venezuela](https://commons.wikimedia.org/wiki/File:Flag_of_Venezuela.svg) | PD-Venezuela |
| Republic of Venice | Q4948 | -700–1659 | bannière (non datée) — source unique | [Flag of Most Serene Republic of Venice](https://commons.wikimedia.org/wiki/File:Flag_of_Most_Serene_Republic_of_Venice.svg) | PD-self |
| Republic of Venice | Q4948 | 1659–1675 | drapeau daté | [Flag of Republic of Venice (1659-1675)](https://commons.wikimedia.org/wiki/File:Flag_of_Republic_of_Venice_%281659-1675%29.svg) | cc-by-sa-3.0 |
| Republic of Yemen | nom:Republic of Yemen | 1990–… | drapeau daté | [Flag of Yemen](https://commons.wikimedia.org/wiki/File:Flag_of_Yemen.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Republic of Zimbabwe | Q954 | 1980–… | drapeau associé (non daté) | [Flag of Zimbabwe](https://commons.wikimedia.org/wiki/File:Flag_of_Zimbabwe.svg) | PD-Zimbabwe |
| Rhodesia | Q217169 | 1964–1968 | drapeau daté | [Flag of Rhodesia (1964–1968)](https://commons.wikimedia.org/wiki/File:Flag_of_Rhodesia_%281964%E2%80%931968%29.svg) | PD-UK-Gov |
| Rhodesia | Q217169 | 1968–1979 | drapeau daté | [Flag of Rhodesia (1968–1979)](https://commons.wikimedia.org/wiki/File:Flag_of_Rhodesia_%281968%E2%80%931979%29.svg) | PD-UK-Gov |
| Riograndense Republic | Q162192 | 1836–1844 | drapeau associé (non daté) | [Flag of Piratini Republic](https://commons.wikimedia.org/wiki/File:Flag_of_Piratini_Republic.svg) | PD-user |
| Roman Empire | nom:Roman Empire | -31–394 | reconstitution moderne | [Vexilloid of the Roman Empire](https://commons.wikimedia.org/wiki/File:Vexilloid_of_the_Roman_Empire.svg) | CC BY 3.0 (Ssolbergj) |
| Roman Republic | nom:Roman Republic | -500–-32 | reconstitution moderne | [Vexilloid of the Roman Empire](https://commons.wikimedia.org/wiki/File:Vexilloid_of_the_Roman_Empire.svg) | CC BY 3.0 (Ssolbergj) |
| Romania | nom:Romania | 1989–… | drapeau daté | [Flag of Romania](https://commons.wikimedia.org/wiki/File:Flag_of_Romania.svg) | PD-simple |
| Russian Empire | Q34266 | 1721–1857 | blason (non daté) — source unique | [Coat of arms of the Russian Empire](https://commons.wikimedia.org/wiki/File:Coat_of_arms_of_the_Russian_Empire.svg) | PD-RU-exempt |
| Russian Empire | Q34266 | 1858–1896 | drapeau daté | [Flag of Russia (1858–1896)](https://commons.wikimedia.org/wiki/File:Flag_of_Russia_%281858%E2%80%931896%29.svg) | PD-RU-exempt |
| Russian Empire | Q34266 | 1896–1917 | drapeau daté | [Flag of Russia](https://commons.wikimedia.org/wiki/File:Flag_of_Russia.svg) | PD-shape |
| Russian Federation | Q159 | 1954–1991 | drapeau daté | [Flag of the Russian Soviet Federative Socialist Republic (1954–1991)](https://commons.wikimedia.org/wiki/File:Flag_of_the_Russian_Soviet_Federative_Socialist_Republic_%281954%E2%80%931991%29.svg) | PD-RU-exempt |
| Russian Federation | Q159 | 1991–1993 | drapeau daté | [Flag of Russia (1991–1993)](https://commons.wikimedia.org/wiki/File:Flag_of_Russia_%281991%E2%80%931993%29.svg) | PD-RU-exempt |
| Russian Federation | Q159 | 1993–… | drapeau daté | [Flag of Russia](https://commons.wikimedia.org/wiki/File:Flag_of_Russia.svg) | PD-shape |
| Russian Republic | Q139319 | 1917–1919 | drapeau associé (non daté) | [Flag of Russia](https://commons.wikimedia.org/wiki/File:Flag_of_Russia.svg) | PD-shape |
| Ryukyu Kingdom | Q28025 | 1429–1520 | drapeau associé (non daté) | [Merchant flag of the Ryukyu Kingdom](https://commons.wikimedia.org/wiki/File:Merchant_flag_of_the_Ryukyu_Kingdom.svg) | cc-by-3.0 |
| Safavid Dynasty | Q161205 | -700–… | reconstitution moderne | [Safavid Flag](https://commons.wikimedia.org/wiki/File:Safavid_Flag.svg) | PD-user-w |
| Saint Kitts | Q204989 | 1983–… | drapeau daté | [Flag of Saint Kitts and Nevis](https://commons.wikimedia.org/wiki/File:Flag_of_Saint_Kitts_and_Nevis.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Saint Lucia | Q760 | 1967–1979 | drapeau daté | [Flag of Saint Lucia (1967–1979)](https://commons.wikimedia.org/wiki/File:Flag_of_Saint_Lucia_%281967%E2%80%931979%29.svg) | PD-user-en |
| Saint Lucia | Q760 | 1979–2002 | drapeau daté | [Flag of Saint Lucia (1979–2002)](https://commons.wikimedia.org/wiki/File:Flag_of_Saint_Lucia_%281979%E2%80%932002%29.svg) | PD-shape |
| Saint Lucia | Q760 | 2002–… | drapeau daté | [Flag of Saint Lucia](https://commons.wikimedia.org/wiki/File:Flag_of_Saint_Lucia.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Saint Vincent | Q757 | 1969–… | drapeau associé (non daté) | [Flag of Saint Vincent and the Grenadines](https://commons.wikimedia.org/wiki/File:Flag_of_Saint_Vincent_and_the_Grenadines.svg) | PD-shape |
| Samtskhe-Saatabago | Q2029317 | 1468–1506 | drapeau associé (non daté) | [Flag of the Principality of Samtskhe](https://commons.wikimedia.org/wiki/File:Flag_of_the_Principality_of_Samtskhe.svg) | cc-by-sa-4.0 |
| Sasanian Empire | nom:Sasanian Empire | -700–… | reconstitution moderne | [Derafsh Kaviani flag of the late Sassanid Empire](https://commons.wikimedia.org/wiki/File:Derafsh_Kaviani_flag_of_the_late_Sassanid_Empire.svg) | PD-trivial |
| Saxe-Meiningen | Q157710 | 1826–1911 | drapeau daté | [Flagge Herzogtum Sachsen-Coburg-Gotha (1826-1911)](https://commons.wikimedia.org/wiki/File:Flagge_Herzogtum_Sachsen-Coburg-Gotha_%281826-1911%29.svg) | PD-Flag-Germany |
| Second French Empire | Q71092 | 1852–1870 | drapeau associé (non daté) | [Flag of France](https://commons.wikimedia.org/wiki/File:Flag_of_France.svg) | PD-simple |
| Second Mexican Empire | Q371334 | 1864–1866 | drapeau associé (non daté) | [Flag of the Second Mexican Empire](https://commons.wikimedia.org/wiki/File:Flag_of_the_Second_Mexican_Empire.svg) | PD-Coa-Mexico |
| Second Polish Republic | Q207272 | 1919–1928 | drapeau daté | [Flag of Poland (1919–1928)](https://commons.wikimedia.org/wiki/File:Flag_of_Poland_%281919%E2%80%931928%29.svg) | PD-shape |
| Second Polish Republic | Q207272 | 1928–1980 | drapeau daté | [Flag of Poland (1928–1980)](https://commons.wikimedia.org/wiki/File:Flag_of_Poland_%281928%E2%80%931980%29.svg) | PD-shape |
| Second Republic of Austria | Q187830 | 1945–… | drapeau daté — source unique | [Flag of Austria](https://commons.wikimedia.org/wiki/File:Flag_of_Austria.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Second Spanish Republic | Q178038 | 1931–1939 | drapeau daté | [Flag of Spain (1931–1939)](https://commons.wikimedia.org/wiki/File:Flag_of_Spain_%281931%E2%80%931939%29.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Second Syrian Republic | Q146885 | 1946–1957 | drapeau associé (non daté) | [Flag of Syria (1930–1958, 1961–1963)](https://commons.wikimedia.org/wiki/File:Flag_of_Syria_%281930%E2%80%931958%2C_1961%E2%80%931963%29.svg) | PD-self |
| Septinsular Republic | Q1077630 | 1800–1819 | drapeau associé (non daté) | [Flag of the Septinsular Republic](https://commons.wikimedia.org/wiki/File:Flag_of_the_Septinsular_Republic.svg) | PD-self |
| Serbia-Montenegro | Q37024 | 1992–2006 | drapeau daté | [Flag of Serbia and Montenegro (1992–2006)](https://commons.wikimedia.org/wiki/File:Flag_of_Serbia_and_Montenegro_%281992%E2%80%932006%29.svg) | PD-SCGGov |
| Serbian Despots | Q878319 | 1375–1421 | drapeau associé (non daté) | [Flag of the Serbian Despotate](https://commons.wikimedia.org/wiki/File:Flag_of_the_Serbian_Despotate.svg) | cc-by-sa-3.0 |
| Serbian Empire | Q1406298 | 1346–1458 | drapeau associé (non daté) — source unique | [Flag of the Serbian Empire, reconstruction](https://commons.wikimedia.org/wiki/File:Flag_of_the_Serbian_Empire%2C_reconstruction.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Seychelles | Q1042 | 1961–1976 | drapeau daté | [Flag of Seychelles (1961–1976)](https://commons.wikimedia.org/wiki/File:Flag_of_Seychelles_%281961%E2%80%931976%29.svg) | cc-zero |
| Seychelles | Q1042 | 1976–1977 | drapeau daté | [Flag of Seychelles (1976–1977)](https://commons.wikimedia.org/wiki/File:Flag_of_Seychelles_%281976%E2%80%931977%29.svg) | PD-user-en |
| Seychelles | Q1042 | 1977–1996 | drapeau daté | [Flag of Seychelles (1977–1996)](https://commons.wikimedia.org/wiki/File:Flag_of_Seychelles_%281977%E2%80%931996%29.svg) | PD-user-en |
| Seychelles | Q1042 | 1996–… | drapeau daté | [Flag of Seychelles](https://commons.wikimedia.org/wiki/File:Flag_of_Seychelles.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Sierra Leone | Q1044 | 1961–… | drapeau daté | [Flag of Sierra Leone](https://commons.wikimedia.org/wiki/File:Flag_of_Sierra_Leone.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Sikh Confederacy | Q2578028 | 1762–1806 | sceau (non daté) — source unique | [Incomplete seal of the Sikh Khalsa, from a stamp impression left on a hukamnama regarding reconstruction efforts of the Harmandir Sahib, dated to 12 April 1759](https://commons.wikimedia.org/wiki/File:Incomplete_seal_of_the_Sikh_Khalsa%2C_from_a_stamp_impression_left_on_a_hukamnama_regarding_reconstruction_efforts_of_the_Harmandir_Sahib%2C_dated_to_12_April_1759.jpg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Silla | Q28456 | 378–667 | bannière (non datée) — source unique | [Military Banner of Silla](https://commons.wikimedia.org/wiki/File:Military_Banner_of_Silla.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Slovakia | nom:Slovakia | 1992–… | drapeau daté | [Flag of Slovakia](https://commons.wikimedia.org/wiki/File:Flag_of_Slovakia.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Socialist Federal Republic of Yugoslavia | Q83286 | 1946–1992 | drapeau daté | [Flag of Yugoslavia (1946-1992)](https://commons.wikimedia.org/wiki/File:Flag_of_Yugoslavia_%281946-1992%29.svg) | PD-ineligible |
| Socialist Republic of Romania | Q842794 | 1965–1989 | drapeau daté | [Flag of Romania (1965–1989)](https://commons.wikimedia.org/wiki/File:Flag_of_Romania_%281965%E2%80%931989%29.svg) | PD-RO-exempt |
| Socialist Republic of Vietnam | Q881 | 1976–… | drapeau associé (non daté) | [Flag of Vietnam](https://commons.wikimedia.org/wiki/File:Flag_of_Vietnam.svg) | PD-Vietnam |
| Solomon Islands | Q685 | 1978–… | drapeau associé (non daté) | [Flag of the Solomon Islands](https://commons.wikimedia.org/wiki/File:Flag_of_the_Solomon_Islands.svg) | PD-shape |
| South Africa | Q258 | 1928–1994 | drapeau daté | [Flag of South Africa (1928–1994, dark colors)](https://commons.wikimedia.org/wiki/File:Flag_of_South_Africa_%281928%E2%80%931994%2C_dark_colors%29.svg) | PD-South-Africa-exempt |
| South Africa | Q258 | 1994–… | drapeau daté | [Flag of South Africa](https://commons.wikimedia.org/wiki/File:Flag_of_South_Africa.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| South African Republic | Q550374 | 1852–1899 | drapeau associé (non daté) | [Flag of Transvaal](https://commons.wikimedia.org/wiki/File:Flag_of_Transvaal.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| South Sudan | Q958 | 2011–… | drapeau associé (non daté) | [Flag of South Sudan](https://commons.wikimedia.org/wiki/File:Flag_of_South_Sudan.svg) | PD-Sudan |
| Sovereign Principality of the United Netherlands | Q774783 | 1813–1814 | drapeau associé (non daté) | [Flag of the Netherlands](https://commons.wikimedia.org/wiki/File:Flag_of_the_Netherlands.svg) | PD-shape |
| Spanish Empire | Q80702 | 1701–1760 | drapeau daté | [Flag of Spain (1701–1760)](https://commons.wikimedia.org/wiki/File:Flag_of_Spain_%281701%E2%80%931760%29.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Spanish Empire | Q80702 | 1760–1785 | drapeau daté | [Flag of Spain (1760–1785)](https://commons.wikimedia.org/wiki/File:Flag_of_Spain_%281760%E2%80%931785%29.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Spanish Empire | Q80702 | 1785–1873 | drapeau daté | [Flag of Spain (1785–1873, 1875–1931)](https://commons.wikimedia.org/wiki/File:Flag_of_Spain_%281785%E2%80%931873%2C_1875%E2%80%931931%29.svg) | Cc-by-sa-3.0 |
| Spanish Empire | Q80702 | 1873–1874 | drapeau daté | [Flag of Spain (1873–1874)](https://commons.wikimedia.org/wiki/File:Flag_of_Spain_%281873%E2%80%931874%29.svg) | cc-by-sa-2.5 |
| Spanish Empire | Q80702 | 1875–1931 | drapeau daté | [Flag of Spain (1785–1873, 1875–1931)](https://commons.wikimedia.org/wiki/File:Flag_of_Spain_%281785%E2%80%931873%2C_1875%E2%80%931931%29.svg) | Cc-by-sa-3.0 |
| Sri Lanka | Q854 | 1978–… | drapeau daté | [Flag of Sri Lanka](https://commons.wikimedia.org/wiki/File:Flag_of_Sri_Lanka.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| State of Buenos Aires | Q6553448 | 1852–1861 | drapeau daté | [Flag of the State of Buenos Aires (1852-1861)](https://commons.wikimedia.org/wiki/File:Flag_of_the_State_of_Buenos_Aires_%281852-1861%29.svg) | cc-by-sa-3.0 |
| State of Eritrea | Q986 | 1992–… | drapeau associé (non daté) | [Flag of Eritrea](https://commons.wikimedia.org/wiki/File:Flag_of_Eritrea.svg) | PD-OpenClipart |
| State of Israel | Q801 | 1948–… | drapeau daté | [Flag of Israel](https://commons.wikimedia.org/wiki/File:Flag_of_Israel.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| State of Libya | Q1016 | 2014–… | drapeau associé (non daté) | [Flag of Libya](https://commons.wikimedia.org/wiki/File:Flag_of_Libya.svg) | PD-Libya |
| Sultanate of Banjar | Q1660566 | 1526–1859 | drapeau associé (non daté) | [Banjar Sultanate Flag](https://commons.wikimedia.org/wiki/File:Banjar_Sultanate_Flag.svg) | cc-by-sa-4.0 |
| Sultanate of Banten | Q734867 | 1527–1808 | drapeau associé (non daté) | [Flag of Banten](https://commons.wikimedia.org/wiki/File:Flag_of_Banten.svg) | cc-by-sa-3.0 |
| Sultanate of Bengal | Q4083686 | 1344–1533 | drapeau associé (non daté) | [Bengal sultanate flag reconstruction](https://commons.wikimedia.org/wiki/File:Bengal_sultanate_flag_reconstruction.svg) | PD-self |
| Sultanate of Bima | Q2817348 | 1621–1889 | drapeau associé (non daté) — source unique | [Panggusu Lima Kesultanan Bimaa](https://commons.wikimedia.org/wiki/File:Panggusu_Lima_Kesultanan_Bimaa.png) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Sultanate of Brunei | Q887803 | 1959–… | drapeau daté | [Flag of Brunei](https://commons.wikimedia.org/wiki/File:Flag_of_Brunei.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Sultanate of Cirebon | Q2077648 | 1482–1676 | drapeau associé (non daté) | [COLLECTIE TROPENMUSEUM Katoenen banier met Arabische kalligrafie TMnr 5663-1](https://commons.wikimedia.org/wiki/File:COLLECTIE_TROPENMUSEUM_Katoenen_banier_met_Arabische_kalligrafie_TMnr_5663-1.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Sultanate of Gowa | Q1408641 | 1512–1669 | drapeau associé (non daté) | [Flag of the Sultanate of Gowa](https://commons.wikimedia.org/wiki/File:Flag_of_the_Sultanate_of_Gowa.svg) | cc-zero |
| Sultanate of Hobyo | Q862404 | 1878–1894 | drapeau associé (non daté) — source unique | [Majeerteen sultanate flag](https://commons.wikimedia.org/wiki/File:Majeerteen_sultanate_flag.jpg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Sultanate of Johor | Q1150344 | 1528–1884 | drapeau associé (non daté) | [Flag of Johor](https://commons.wikimedia.org/wiki/File:Flag_of_Johor.svg) | PD-shape |
| Sultanate of Maguindanao | Q248572 | 1521–1852 | drapeau associé (non daté) | [Flag of Maguindanao](https://commons.wikimedia.org/wiki/File:Flag_of_Maguindanao.svg) | PD-self |
| Sultanate of Muscat and Oman | Q157734 | 1900–1946 | drapeau associé (non daté) | [Flag of Muscat](https://commons.wikimedia.org/wiki/File:Flag_of_Muscat.svg) | PD-user-en |
| Sultanate of Oman | Q842 | 1995–… | drapeau daté | [Flag of Oman](https://commons.wikimedia.org/wiki/File:Flag_of_Oman.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Sultanate of Palembang | Q3503555 | 1459–1821 | drapeau associé (non daté) — source unique | [Old Flag of Sultanate of Palembang](https://commons.wikimedia.org/wiki/File:Old_Flag_of_Sultanate_of_Palembang.png) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Sultanate of Sukadana | Q3446232 | 1619–1833 | drapeau associé (non daté) | [Flag of Sultanate of Matan](https://commons.wikimedia.org/wiki/File:Flag_of_Sultanate_of_Matan.svg) | cc-by-sa-4.0 |
| Sultanate of Sulu | Q422065 | 1459–1879 | drapeau associé (non daté) | [Late 19th Century Flag of Sulu](https://commons.wikimedia.org/wiki/File:Late_19th_Century_Flag_of_Sulu.svg) | PD-user-en |
| Sultanate of Zanzibar | Q157904 | 1963–1963 | drapeau associé (non daté) | [Flag of the Sultanate of Zanzibar (1963)](https://commons.wikimedia.org/wiki/File:Flag_of_the_Sultanate_of_Zanzibar_%281963%29.svg) | cc-by-sa-3.0 |
| Surakarta Sunanate | Q2122499 | 1744–1829 | drapeau associé (non daté) | [Flag of Sunanate of Surakarta](https://commons.wikimedia.org/wiki/File:Flag_of_Sunanate_of_Surakarta.svg) | cc-by-sa-4.0 |
| Swedish Empire | Q215443 | 1562–1650 | drapeau daté | [Flag of Sweden (1562–1650)](https://commons.wikimedia.org/wiki/File:Flag_of_Sweden_%281562%E2%80%931650%29.svg) | PD-self |
| Swiss Confederation | Q39 | -700–1889 | drapeau associé (non daté) | [Flag of Switzerland](https://commons.wikimedia.org/wiki/File:Flag_of_Switzerland.svg) | PD-shape |
| Swiss Confederation | Q39 | 1889–… | drapeau daté | [Flag of Switzerland](https://commons.wikimedia.org/wiki/File:Flag_of_Switzerland.svg) | PD-shape |
| São Tomé and Príncipe | Q1039 | 1975–… | drapeau associé (non daté) | [Flag of São Tomé and Príncipe](https://commons.wikimedia.org/wiki/File:Flag_of_S%C3%A3o_Tom%C3%A9_and_Pr%C3%ADncipe.svg) | PD-shape |
| Taliban | Q42418 | 1994–2005 | drapeau associé (non daté) | [Flag of the Taliban](https://commons.wikimedia.org/wiki/File:Flag_of_the_Taliban.svg) | PD-ancient-script |
| Tangier International Zone | Q3497642 | 1912–1957 | drapeau associé (non daté) | [Flag of the Tangier International Zone](https://commons.wikimedia.org/wiki/File:Flag_of_the_Tangier_International_Zone.svg) | cc-by-sa-4.0 |
| Tanzania | Q924 | 1964–… | drapeau daté | [Flag of Tanzania](https://commons.wikimedia.org/wiki/File:Flag_of_Tanzania.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Tenochtitlan | Q13695 | 1325–1428 | blason (non daté) | [Tenochtitlan Glyph ZP](https://commons.wikimedia.org/wiki/File:Tenochtitlan_Glyph_ZP.svg) | PD-self |
| Teutonic Order | Q48189 | 1236–1524 | bannière (non datée) — source unique | [Flag of the State of the Teutonic Order](https://commons.wikimedia.org/wiki/File:Flag_of_the_State_of_the_Teutonic_Order.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Third Hellenic Republic | Q17765809 | 1974–… | drapeau associé (non daté) | [Flag of Greece](https://commons.wikimedia.org/wiki/File:Flag_of_Greece.svg) | PD-ineligible |
| Thonburi Kingdom | Q1115291 | 1767–1781 | drapeau associé (non daté) | [Flag of Thailand (Ayutthaya period)](https://commons.wikimedia.org/wiki/File:Flag_of_Thailand_%28Ayutthaya_period%29.svg) | PD-geometry |
| Timurid Empire | Q484195 | -700–… | reconstitution moderne | [Timurid](https://commons.wikimedia.org/wiki/File:Timurid.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Togo | Q945 | 1960–… | drapeau daté | [Flag of Togo](https://commons.wikimedia.org/wiki/File:Flag_of_Togo.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Tokugawa Shogunate | Q205662 | 1600–1869 | emblème (non daté) — source unique | [Mitsubaaoi](https://commons.wikimedia.org/wiki/File:Mitsubaaoi.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Tsardom of Russia | Q186096 | 1668–1693 | drapeau daté | [Flag of Russia (1668–1693)](https://commons.wikimedia.org/wiki/File:Flag_of_Russia_%281668%E2%80%931693%29.svg) | PD-RU-exempt |
| Turkish Republic of Northern Cyprus | Q23681 | 1976–… | drapeau associé (non daté) | [Flag of the Turkish Republic of Northern Cyprus](https://commons.wikimedia.org/wiki/File:Flag_of_the_Turkish_Republic_of_Northern_Cyprus.svg) | PD-shape |
| Turkmenistan | Q874 | 1992–1997 | drapeau daté | [Flag of Turkmenistan (1992–1997)](https://commons.wikimedia.org/wiki/File:Flag_of_Turkmenistan_%281992%E2%80%931997%29.svg) | PD-TK-exempt |
| Turkmenistan | Q874 | 1997–2001 | drapeau daté | [Flag of Turkmenistan (1997–2001)](https://commons.wikimedia.org/wiki/File:Flag_of_Turkmenistan_%281997%E2%80%932001%29.svg) | PD-TK-exempt |
| Turkmenistan | Q874 | 2001–… | drapeau daté | [Flag of Turkmenistan](https://commons.wikimedia.org/wiki/File:Flag_of_Turkmenistan.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Tver | Q2288 | 1294–1486 | drapeau associé (non daté) | [Flag of Tver](https://commons.wikimedia.org/wiki/File:Flag_of_Tver.svg) | PD-RU-exempt |
| Tây Sơn dynasty | Q1034173 | 1775–1802 | blason (non daté) | [Triều đường chi ấn](https://commons.wikimedia.org/wiki/File:Tri%E1%BB%81u_%C4%91%C6%B0%E1%BB%9Dng_chi_%E1%BA%A5n.svg) | PD-Vietnam |
| Ukraine | nom:Ukraine | 1992–… | drapeau daté | [Flag of Ukraine](https://commons.wikimedia.org/wiki/File:Flag_of_Ukraine.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Ukrainian People's Republic | Q1508143 | 1917–1921 | drapeau daté | [Flag of Ukraine (1917–1921)](https://commons.wikimedia.org/wiki/File:Flag_of_Ukraine_%281917%E2%80%931921%29.svg) | PD-retouched-user |
| Umayyad Caliphate | Q8575586 | -700–… | reconstitution moderne | [White flag 3 to 2](https://commons.wikimedia.org/wiki/File:White_flag_3_to_2.svg) | PD-ineligible |
| Union of Soviet Socialist Republics | Q15180 | 1922–1923 | drapeau daté | [Flag of the Soviet Union (1922–1923)](https://commons.wikimedia.org/wiki/File:Flag_of_the_Soviet_Union_%281922%E2%80%931923%29.svg) | PD-RU-exempt |
| Union of Soviet Socialist Republics | Q15180 | 1924–1936 | drapeau daté | [Flag of the Soviet Union (1924–1936)](https://commons.wikimedia.org/wiki/File:Flag_of_the_Soviet_Union_%281924%E2%80%931936%29.svg) | PD-RU-exempt |
| Union of Soviet Socialist Republics | Q15180 | 1936–1955 | drapeau daté | [Flag of the Soviet Union (1936 – 1955)](https://commons.wikimedia.org/wiki/File:Flag_of_the_Soviet_Union_%281936_%E2%80%93_1955%29.svg) | PD-Russia |
| Union of Soviet Socialist Republics | Q15180 | 1955–… | drapeau daté — source unique | [Flag of the Soviet Union](https://commons.wikimedia.org/wiki/File:Flag_of_the_Soviet_Union.svg) | PD-RU-exempt |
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
| United States of America | Q30 | 1960–… | drapeau daté | [Flag of the United States](https://commons.wikimedia.org/wiki/File:Flag_of_the_United_States.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| United States of Colombia | Q1061488 | 1863–1865 | drapeau associé (non daté) | [Flag of Colombia](https://commons.wikimedia.org/wiki/File:Flag_of_Colombia.svg) | PD-Colombia |
| Vanuatu | Q686 | 1980–… | drapeau associé (non daté) | [Flag of Vanuatu](https://commons.wikimedia.org/wiki/File:Flag_of_Vanuatu.svg) | PD-ineligible |
| Vermont Republic | Q1649602 | 1783–1790 | drapeau associé (non daté) | [Flag of the Vermont Republic](https://commons.wikimedia.org/wiki/File:Flag_of_the_Vermont_Republic.svg) | PD-user-en |
| Vichy France | Q69808 | 1940–1943 | drapeau associé (non daté) | [Flag of France](https://commons.wikimedia.org/wiki/File:Flag_of_France.svg) | PD-simple |
| Western Roman Empire | Q42834 | 395–475 | reconstitution moderne | [Vexilloid of the Roman Empire](https://commons.wikimedia.org/wiki/File:Vexilloid_of_the_Roman_Empire.svg) | CC BY 3.0 (Ssolbergj) |
| Yugoslav Partisans | Q155198 | 1943–1946 | drapeau daté | [Flag of Yugoslavia (1943–1946)](https://commons.wikimedia.org/wiki/File:Flag_of_Yugoslavia_%281943%E2%80%931946%29.svg) | PD-ineligible |
| Zaire | Q6500954 | 1971–1997 | drapeau daté | [Flag of Zaire (1971–1997)](https://commons.wikimedia.org/wiki/File:Flag_of_Zaire_%281971%E2%80%931997%29.svg) | PD-ineligible |
| Zambia | Q953 | 1964–1996 | drapeau daté | [Flag of Zambia (1964–1996)](https://commons.wikimedia.org/wiki/File:Flag_of_Zambia_%281964%E2%80%931996%29.svg) | PD-Zambia |
| Zambia | Q953 | 1996–… | drapeau daté | [Flag of Zambia](https://commons.wikimedia.org/wiki/File:Flag_of_Zambia.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Zaydi Alid dynasties | Q1990528 | 864–927 | drapeau associé (non daté) — source unique | [White flag](https://commons.wikimedia.org/wiki/File:White_flag.png) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |
| Zimbabwe Rhodesia | Q890120 | 1979–1979 | drapeau daté | [Flag of Zimbabwe Rhodesia (1979)](https://commons.wikimedia.org/wiki/File:Flag_of_Zimbabwe_Rhodesia_%281979%29.svg) | PD-UK-Gov |
| Éire | Q5306909 | 1937–… | drapeau daté | [Flag of Ireland](https://commons.wikimedia.org/wiki/File:Flag_of_Ireland.svg) | libre (hébergé sur Wikimedia Commons ; licence non relue fichier par fichier) |

## Liste établie à la main, avec ses sources (185 lignes)

Drapeaux actuels : année d'adoption recoupée entre la liste Wikipédia des dates d'adoption et Flags of the World (FOTW) ; quand les deux diffèrent, on garde la plus récente (les deux s'accordent alors sur l'usage). Fiabilité : tertiaire (Wikipédia) et spécialisée (FOTW, association de vexillologie).

| État | Période | Nature | Fichier | Sources |
|---|---|---|---|---|
| Antigua and Barbuda | 1997–… | drapeau | Flag of Antigua and Barbuda.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Arab Republic of Egypt / Republic of Egypt | 1984–… | drapeau | Flag of Egypt.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Argentine Republic | 1812–… | drapeau | Flag of Argentina.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption)  |
| Bosnia and Herzegovina | 1998–… | drapeau | Flag of Bosnia and Herzegovina.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Burkina Faso | 1984–… | drapeau | Flag of Burkina Faso.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Central African Republic | 1958–… | drapeau | Flag of the Central African Republic.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Commonwealth of Australia | 1901–… | drapeau | Flag of Australia.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Commonwealth of Dominica | 1990–… | drapeau | Flag of Dominica.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Commonwealth of The Bahamas | 1973–… | drapeau | Flag of the Bahamas.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Communist Cuba / Republic of Cuba | 1902–… | drapeau | Flag of Cuba.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Denmark | 1625–… | drapeau | Flag of Denmark.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Dominican Republic | 1863–… | drapeau | Flag of the Dominican Republic.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Equatorial Guinea | 1979–… | drapeau | Flag of Equatorial Guinea.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Eswatini / Swaziland | 1968–… | drapeau | Flag of Eswatini.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Ethiopia | 1996–… | drapeau | Flag of Ethiopia.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Federal Republic of Nigeria | 1960–… | drapeau | Flag of Nigeria.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Federal Republic of Somalia | 1960–… | drapeau | Flag of Somalia.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| French Fifth Republic | 1830–… | drapeau | Flag of France.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Gabon | 1960–… | drapeau | Flag of Gabon.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Georgia | 2004–… | drapeau | Flag of Georgia.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Ghana | 1966–… | drapeau | Flag of Ghana.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Grenada | 1974–… | drapeau | Flag of Grenada.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Guatemala | 1871–… | drapeau | Flag of Guatemala.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Guinea | 1958–… | drapeau | Flag of Guinea.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Hungary | 1990–… | drapeau | Flag of Hungary.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Islamic Republic of Iran | 1980–… | drapeau | Flag of Iran.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Islamic Republic of Pakistan | 1947–… | drapeau | Flag of Pakistan.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Jamaica | 1962–… | drapeau | Flag of Jamaica.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Japan | 1999–… | drapeau | Flag of Japan.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Bahrain / Kingdom of Bahrain | 2002–… | drapeau | Flag of Bahrain.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Kingdom of Belgium | 1831–… | drapeau | Flag of Belgium.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Kingdom of Bhutan | 1969–… | drapeau | Flag of Bhutan.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Cambodia / Kingdom of Cambodia | 1993–… | drapeau | Flag of Cambodia.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Kingdom of Jordan | 1928–… | drapeau | Flag of Jordan.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Kingdom of Norway | 1899–… | drapeau | Flag of Norway.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Kingdom of Saudi Arabia | 1973–… | drapeau | Flag of Saudi Arabia.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Kingdom of Spain | 1981–… | drapeau | Flag of Spain.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Kingdom of Sweden | 1906–… | drapeau | Flag of Sweden.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Kingdom of Thailand | 1917–… | drapeau | Flag of Thailand.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Rattanakosin Kingdom | 1917–… | drapeau | Flag of Thailand.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Kuwait / State of Kuwait | 1961–… | drapeau | Flag of Kuwait.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Kyrgyzstan | 2023–… | drapeau | Flag of Kyrgyzstan.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Lebanon | 1990–… | drapeau | Flag of Lebanon.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Lesotho | 2006–… | drapeau | Flag of Lesotho.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Luxembourg | 1972–… | drapeau | Flag of Luxembourg.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Madagascar | 1958–… | drapeau | Flag of Madagascar.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Malawi | 2012–… | drapeau | Flag of Malawi.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Malaysia | 1963–… | drapeau | Flag of Malaysia.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Mexico | 1968–… | drapeau | Flag of Mexico.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Micronesia | 1979–… | drapeau | Flag of the Federated States of Micronesia.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Mongolia | 1992–… | drapeau | Flag of Mongolia.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Morocco | 1915–… | drapeau | Flag of Morocco.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Mozambique | 1983–… | drapeau | Flag of Mozambique.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Nepal | 1962–… | drapeau | Flag of Nepal.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Netherlands | 1937–… | drapeau | Flag of the Netherlands.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| New Zealand | 1902–… | drapeau | Flag of New Zealand.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Oriental Republic of Uruguay | 1830–… | drapeau | Flag of Uruguay.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Papua New Guinea | 1975–… | drapeau | Flag of Papua New Guinea.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Paraguay | 2013–… | drapeau | Flag of Paraguay.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| People's Democratic Republic of Algeria | 1962–… | drapeau | Flag of Algeria.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Principality of Andorra | 1866–… | drapeau | Flag of Andorra.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Kingdom of Monaco / Principality of Monaco | 1881–… | drapeau | Flag of Monaco.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Republic of Albania | 1992–… | drapeau | Flag of Albania.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Armenia / Republic of Armenia | 1990–… | drapeau | Flag of Armenia.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Azerbaijan Democratic Republic / Republic of Azerbaijan | 1991–… | drapeau | Flag of Azerbaijan.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Republic of Belarus | 2012–… | drapeau | Flag of Belarus.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Republic of Benin | 1990–… | drapeau | Flag of Benin.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Brazilian Republic / Federated Republic of Brazil / Republic of Brazil / Unitary State of Brazil | 1992–… | drapeau | Flag of Brazil.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Republic of Bulgaria | 1990–… | drapeau | Flag of Bulgaria.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Republic of Burundi | 1967–… | drapeau | Flag of Burundi.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Republic of Cameroon | 1975–… | drapeau | Flag of Cameroon.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Republic of Chad | 1959–… | drapeau | Flag of Chad.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Republic of Chile | 1817–… | drapeau | Flag of Chile.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Republic of China | 1928–… | drapeau | Flag of the Republic of China.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption)  |
| Republic of Colombia | 1861–… | drapeau | Flag of Colombia.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Republic of Costa Rica | 1906–… | drapeau | Flag of Costa Rica.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Cyprus Condominium / Republic of Cyprus | 2006–… | drapeau | Flag of Cyprus.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Republic of Côte d'Ivoire | 1959–… | drapeau | Flag of Côte d'Ivoire.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Republic of Ecuador | 1900–… | drapeau | Flag of Ecuador.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Republic of El Salvador | 1912–… | drapeau | Flag of El Salvador.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Estonia / Republic of Estonia | 1990–… | drapeau | Flag of Estonia.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Republic of Finland | 1918–… | drapeau | Flag of Finland.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Republic of Haiti | 1986–… | drapeau | Flag of Haiti.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Republic of Iceland | 1944–… | drapeau | Flag of Iceland.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Republic of Indonesia | 1945–… | drapeau | Flag of Indonesia.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Iraqi Republic / Republic of Iraq | 2008–… | drapeau | Flag of Iraq.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Republic of Italy | 1946–… | drapeau | Flag of Italy.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Republic of Kenya | 1963–… | drapeau | Flag of Kenya.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Republic of Korea | 1950–… | drapeau | Flag of South Korea.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Republic of Latvia | 1990–… | drapeau | Flag of Latvia.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Republic of Liberia | 1847–… | drapeau | Flag of Liberia.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Republic of Nicaragua | 1908–… | drapeau | Flag of Nicaragua.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Republic of Panama | 1925–… | drapeau | Flag of Panama.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Republic of Peru | 1950–… | drapeau | Flag of Peru.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Republic of Poland | 1919–… | drapeau | Flag of Poland.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Republic of Senegal | 1960–… | drapeau | Flag of Senegal.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Republic of Serbia | 2010–… | drapeau | Flag of Serbia.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Republic of Sudan | 1970–… | drapeau | Flag of Sudan.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Republic of Trinidad and Tobago | 1962–… | drapeau | Flag of Trinidad and Tobago.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Republic of Tunisia | 1835–… | drapeau | Flag of Tunisia.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Republic of Turkey | 1936–… | drapeau | Flag of Turkey.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Republic of Uganda | 1962–… | drapeau | Flag of Uganda.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Republic of Yemen | 1990–… | drapeau | Flag of Yemen.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Republic of the Congo | 1991–… | drapeau | Flag of the Republic of the Congo.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Republic of the Niger | 1959–… | drapeau | Flag of Niger.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Republic of the Philippines | 1998–… | drapeau | Flag of the Philippines.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Romania | 1989–… | drapeau | Flag of Romania.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Saint Kitts | 1983–… | drapeau | Flag of Saint Kitts and Nevis.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Saint Lucia | 1979–… | drapeau | Flag of Saint Lucia.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Second Republic of Austria | 1945–… | drapeau | Flag of Austria.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption)  |
| Seychelles | 1996–… | drapeau | Flag of Seychelles.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Sierra Leone | 1961–… | drapeau | Flag of Sierra Leone.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Slovakia | 1992–… | drapeau | Flag of Slovakia.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| South Africa | 1994–… | drapeau | Flag of South Africa.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Sri Lanka | 1978–… | drapeau | Flag of Sri Lanka.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| State of Israel | 1948–… | drapeau | Flag of Israel.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Qatar / Qatar Dynasty / State of Qatar | 1971–… | drapeau | Flag of Qatar.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Sultanate of Brunei | 1959–… | drapeau | Flag of Brunei.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Sultanate of Oman | 1995–… | drapeau | Flag of Oman.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Swiss Confederation | 1889–… | drapeau | Flag of Switzerland.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Tanzania | 1964–… | drapeau | Flag of Tanzania.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Togo | 1960–… | drapeau | Flag of Togo.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Turkmenistan | 2001–… | drapeau | Flag of Turkmenistan.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Ukraine | 1992–… | drapeau | Flag of Ukraine.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Burma / Union of Myanmar | 2010–… | drapeau | Flag of Myanmar.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| United States of America | 1960–… | drapeau | Flag of the United States.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Zambia | 1996–… | drapeau | Flag of Zambia.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Denmark-Norway | 1625–… | drapeau | Flag of Denmark.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Japan | 1870–1998 | drapeau | Flag of Japan (1870–1999).svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Libyan Arab Republic | 1977–… | drapeau | Flag of Libya (1977–2011).svg | [1](https://crwflags.com/FotW/flags/xf_d8-az.html) · [2](https://commons.wikimedia.org/wiki/File:Flag_of_Libya_(1977%E2%80%932011).svg)  |
| Democratic People's Republic of Korea | 1948–… | drapeau | Flag of North Korea (2026–present).svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html) proportions modifiées en 2026, dessin inchangé |
| Former Yugoslav Republic of Macedonia | 1995–… | drapeau | Flag of North Macedonia.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| French Third Republic | 1870–… | drapeau | Flag of France.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Kingdom of Great Britain | 1801–… | drapeau | Flag of the United Kingdom (3-5).svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Republic of India | 1947–… | drapeau | Flag of India.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Éire | 1937–… | drapeau | Flag of Ireland.svg | [1](https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption) · [2](https://crwflags.com/FotW/flags/xf_d8-az.html)  |
| Kingdom of France | 1180–1375 | blason | Arms of the Kingdom of France (Ancien).svg | [1](https://heraldica.org/topics/france/frarms.htm) · [2](https://en.wikipedia.org/wiki/Coat_of_arms_of_France) armes « de France ancien » (semé de lis), fin du XIIe siècle à 1376 |
| Kingdom of France | 1376–1791 | blason | Arms of the Kingdom of France (Moderne).svg | [1](https://heraldica.org/topics/france/frarms.htm) · [2](https://en.wikipedia.org/wiki/Coat_of_arms_of_France) « de France moderne » (trois lis) à partir de 1376 |
| Russian Empire | 1896–1917 | drapeau | Flag of Russia.svg | [1](https://en.wikipedia.org/wiki/Flag_of_the_Russian_Empire) · [2](https://crwflags.com/fotw/flags/ru_emp.html) blanc-bleu-rouge, seul drapeau officiel à partir de 1896 (avant : noir-jaune-blanc) |
| Kingdom of Italy | 1861–1946 | drapeau | Flag of Italy (1861-1946) crowned.svg | [1](https://crwflags.com/FOTW/FLAGS/it-king.html) · [2](https://en.wikipedia.org/wiki/Flag_of_Italy)  |
| Kingdom of Spain | 1875–1930 | drapeau | Flag of Spain (1785–1873, 1875–1931).svg | [1](https://crwflags.com/FoTW/FLAGS/es1785.html) · [2](https://en.wikipedia.org/wiki/Flags_of_Spain)  |
| Francoist Spain | 1945–1975 | drapeau | Flag of Spain (1945–1977).svg | [1](https://crwflags.com/FOTW/FLAGS/es1945.html) · [2](https://en.wikipedia.org/wiki/File:Flag_of_Spain_(1945%E2%80%931977).svg)  |
| Kingdom of Prussia | 1803–1863 | drapeau | Flag of the Kingdom of Prussia (1803-1892).svg | [1](https://crwflags.com/FoTW/FLAGS/de-pr_k.html) · [2](https://en.wikipedia.org/wiki/Flag_of_Prussia)  |
| Joseon | 1883–1896 | drapeau | Flag of Korea (1882–1910).svg | [1](https://crwflags.com/FotW/FLAGS/kr_hist.html) · [2](https://en.wikipedia.org/wiki/Flag_of_South_Korea)  |
| Teutonic Order | 1236–1524 | banniere | Flag of the State of the Teutonic Order.svg | [1](https://crwflags.com/fotw/flags/de_to.html)  |
| Duchy of Brittany | 1316–1491 | blason | Arms of Jean III de Bretagne.svg | [1](https://crwflags.com/fotw/flags/fr-bz-du.html) · [2](https://en.wikipedia.org/wiki/File:Arms_of_Jean_III_de_Bretagne.svg) hermine plain, adoptée en 1316 par le duc Jean III |
| Roman Republic | -500–-32 | reconstitution | Vexilloid of the Roman Empire.svg | [1](https://commons.wikimedia.org/wiki/File:Vexilloid_of_the_Roman_Empire.svg) · [2](https://crwflags.com/FOTW/flags/it_rmemp.html) Choix de Martin (2026-12-31) : l'image la plus connue. FOTW : SPQR n'a figuré sur aucun drapeau antique connu. |
| Roman Empire | -31–394 | reconstitution | Vexilloid of the Roman Empire.svg | [1](https://commons.wikimedia.org/wiki/File:Vexilloid_of_the_Roman_Empire.svg) · [2](https://crwflags.com/FOTW/flags/it_rmemp.html) Choix de Martin (2026-12-31) : l'image la plus connue. FOTW : SPQR n'a figuré sur aucun drapeau antique connu. |
| Western Roman Empire | 395–475 | reconstitution | Vexilloid of the Roman Empire.svg | [1](https://commons.wikimedia.org/wiki/File:Vexilloid_of_the_Roman_Empire.svg) · [2](https://crwflags.com/FOTW/flags/it_rmemp.html) Choix de Martin (2026-12-31) : l'image la plus connue. FOTW : SPQR n'a figuré sur aucun drapeau antique connu. |
| Eastern Roman Empire | 395–632 | reconstitution | Vexilloid of the Roman Empire.svg | [1](https://commons.wikimedia.org/wiki/File:Vexilloid_of_the_Roman_Empire.svg) · [2](https://crwflags.com/FOTW/flags/it_rmemp.html) Choix de Martin (2026-12-31) : l'image la plus connue. FOTW : SPQR n'a figuré sur aucun drapeau antique connu. |
| Mongol Empire | 1206–1293 | reconstitution | Reconstitution_Empire_mongol.svg | [1](https://crwflags.com/FOTW/flags/mn-early.html) Dessin du projet d'après le modèle envoyé par Martin. FOTW : les chroniques décrivent des bannières blanches et noires à neuf queues ; le drapeau bleu est moderne. |
| Achaemenid Empire | -700–… | reconstitution | Standard of Cyrus the Great.svg | [1](https://commons.wikimedia.org/wiki/File:Standard_of_Cyrus_the_Great.svg) · [2](https://iranicaonline.org/articles/derafs) Aigle d'or décrit par Xénophon (Cyropédie VII, 1) ; dessin moderne. |
| Sasanian Empire | -700–… | reconstitution | Derafsh Kaviani flag of the late Sassanid Empire.svg | [1](https://commons.wikimedia.org/wiki/File:Derafsh_Kaviani_flag_of_the_late_Sassanid_Empire.svg) · [2](https://www.iranicaonline.org/articles/derafs-e-kavian) Étendard de Kāva, connu par les textes ; dessin moderne, lien avec les Sassanides admis par une partie des spécialistes. |
| Union of Soviet Socialist Republics | 1955–… | drapeau | Flag of the Soviet Union.svg | [1](https://commons.wikimedia.org/wiki/File:Flag_of_the_Soviet_Union.svg)  |
| Russian Empire | 1721–1857 | blason | Coat of arms of the Russian Empire.svg | [1](https://commons.wikimedia.org/wiki/File:Coat_of_arms_of_the_Russian_Empire.svg) Aigle bicéphale (version du grand blason de 1882). |
| Qing Dynasty | 1644–1862 | associe | Flag of China (1889–1912).svg | [1](https://commons.wikimedia.org/wiki/File:Flag_of_China_(1889–1912).svg) Drapeau au dragon, officiel seulement à la fin de la dynastie. |
| Ottoman Empire | 1793–1844 | associe | Flag of the Ottoman Empire (1844–1922).svg | [1](https://commons.wikimedia.org/wiki/File:Flag_of_the_Ottoman_Empire_(1844–1922).svg) · [2](https://crwflags.com/FOTW/flags/tr-ottom.html) Croissant et étoile attestés vers 1793 (Znamierowski), officiels en 1844. |
| Ottoman Empire | -700–1793 | associe | Flag of the Ottoman Empire (1844–1922).svg | [1](https://commons.wikimedia.org/wiki/File:Flag_of_the_Ottoman_Empire_(1844–1922).svg) Drapeau le plus connu de l'Empire ; officiel à partir de 1844 seulement. |
| Kingdom of Sweden | -700–1594 | blason | Shield of arms of Sweden.svg | [1](https://commons.wikimedia.org/wiki/File:Shield_of_arms_of_Sweden.svg) · [2](https://crwflags.com/fotw/flags/se-3kron.html) Les trois couronnes, attestées au XIVe siècle. |
| Kingdom of Sweden | 1594–1906 | associe | Flag of Sweden.svg | [1](https://commons.wikimedia.org/wiki/File:Flag_of_Sweden.svg) · [2](https://crwflags.com/fotw/flags/se-3kron.html) Drapeau à croix, emblème de l'État sous Gustave II Adolphe ; forme actuelle fixée en 1906. |
| Swiss Confederation | -700–1889 | associe | Flag of Switzerland.svg | [1](https://commons.wikimedia.org/wiki/File:Flag_of_Switzerland.svg) · [2](https://www.bar.admin.ch/en/white-on-red-the-swiss-cross) Croix blanche, signe des Confédérés depuis le XIVe siècle ; drapeau fixé en 1889. |
| Portuguese Colonies / Portuguese Empire | -700–1521 | drapeau | Flag of Portugal (1495).svg | [1](https://commons.wikimedia.org/wiki/File:Flag_of_Portugal_(1495).svg) · [2](https://crwflags.com/FOTW/flags/pt-hist.html)  |
| Portuguese Colonies / Portuguese Empire | 1521–1578 | drapeau | Flag of Portugal (1521).svg | [1](https://commons.wikimedia.org/wiki/File:Flag_of_Portugal_(1521).svg) · [2](https://crwflags.com/FOTW/flags/pt-hist.html)  |
| Portuguese Colonies / Portuguese Empire | 1578–1640 | drapeau | Flag of Portugal (1578).svg | [1](https://commons.wikimedia.org/wiki/File:Flag_of_Portugal_(1578).svg) · [2](https://crwflags.com/FOTW/flags/pt-hist.html)  |
| Portuguese Colonies / Portuguese Empire | 1640–1667 | drapeau | Flag of Portugal (1640).svg | [1](https://commons.wikimedia.org/wiki/File:Flag_of_Portugal_(1640).svg) · [2](https://crwflags.com/FOTW/flags/pt-hist.html)  |
| Portuguese Colonies / Portuguese Empire | 1667–1707 | drapeau | Flag of Portugal (1667).svg | [1](https://commons.wikimedia.org/wiki/File:Flag_of_Portugal_(1667).svg) · [2](https://crwflags.com/FOTW/flags/pt-hist.html)  |
| Portuguese Colonies / Portuguese Empire | 1707–1830 | drapeau | Flag of Portugal (1707).svg | [1](https://commons.wikimedia.org/wiki/File:Flag_of_Portugal_(1707).svg) · [2](https://crwflags.com/FOTW/flags/pt-hist.html)  |
| Portuguese Colonies / Portuguese Empire | 1830–… | drapeau | Flag of Portugal (1830–1910).svg | [1](https://commons.wikimedia.org/wiki/File:Flag_of_Portugal_(1830–1910).svg) · [2](https://crwflags.com/FOTW/flags/pt-hist.html)  |
| British Colonial Empire / British Empire | -700–1801 | drapeau | Flag of Great Britain (1707–1800).svg | [1](https://commons.wikimedia.org/wiki/File:Flag_of_Great_Britain_(1707–1800).svg)  |
| British Colonial Empire / British Empire | 1801–… | drapeau | Flag of the United Kingdom (3-5).svg | [1](https://commons.wikimedia.org/wiki/File:Flag_of_the_United_Kingdom_(3-5).svg) · [2](https://www.royal.uk/union-jack)  |
| British Raj | -700–… | associe | Flag of the United Kingdom (3-5).svg | [1](https://commons.wikimedia.org/wiki/File:Flag_of_the_United_Kingdom_(3-5).svg) · [2](https://www.royal.uk/union-jack) Drapeau de la puissance coloniale. |
| British Africa | -700–… | associe | Flag of the United Kingdom (3-5).svg | [1](https://commons.wikimedia.org/wiki/File:Flag_of_the_United_Kingdom_(3-5).svg) · [2](https://www.royal.uk/union-jack) Drapeau de la puissance coloniale. |
| French Africa | -700–… | associe | Flag of France.svg | [1](https://commons.wikimedia.org/wiki/File:Flag_of_France.svg) · [2](https://www.elysee.fr/la-presidence/le-drapeau-francais) Drapeau de la puissance coloniale. |
| Umayyad Caliphate | -700–… | reconstitution | White flag 3 to 2.svg | [1](https://commons.wikimedia.org/wiki/File:White_flag_3_to_2.svg) · [2](https://crwflags.com/fotw/flags/rel-ishi.html) · [3](https://en.wikipedia.org/wiki/Black_Standard) Bannière blanche : couleur traditionnellement attribuée aux Omeyyades, sans témoin d'époque. |
| Ayyubid Sultanate | -700–… | reconstitution | Flag of Ayyubid Dynasty.svg | [1](https://commons.wikimedia.org/wiki/File:Flag_of_Ayyubid_Dynasty.svg) Jaune uni : la page Commons cite Jane Hathaway, A Tale of Two Factions, p. 97 (le jaune reste la couleur du souverain chez les Ayyoubides) ; page du livre non relue. |
| Safavid Dynasty | -700–… | reconstitution | Safavid Flag.svg | [1](https://commons.wikimedia.org/wiki/File:Safavid_Flag.svg) · [2](https://iranicaonline.org/articles/flags-i) Lion et soleil, emblème reconnu vers 1600 ; pas au début de la dynastie. |
| Timurid Empire | -700–… | reconstitution | Timurid.svg | [1](https://commons.wikimedia.org/wiki/File:Timurid.svg) · [2](https://iranicaonline.org/articles/flags-i) Les trois anneaux, emblème de Tamerlan. |
| Byzantine Empire | -700–… | reconstitution | Byzantine Palaiologos Eagle.svg | [1](https://commons.wikimedia.org/wiki/File:Byzantine_Palaiologos_Eagle.svg) · [2](https://www.medievalists.net/2021/04/double-headed-eagle-byzantine/) · [3](https://crwflags.com/fotw/flags/gr_byz.html) Aigle à deux têtes des Paléologues (XIIIe-XVe siècle), image la plus connue de Byzance. |
| Argentine Confederation | -700–… | drapeau | Flag of the Argentine Confederation.svg | [1](https://commons.wikimedia.org/wiki/File:Flag_of_the_Argentine_Confederation.svg)  |
| Republic of Venice | -700–1659 | banniere | Flag of Most Serene Republic of Venice.svg | [1](https://commons.wikimedia.org/wiki/File:Flag_of_Most_Serene_Republic_of_Venice.svg) Lion de saint Marc. |
| Papal States | -700–1803 | embleme | Emblem of the Holy See usual.svg | [1](https://commons.wikimedia.org/wiki/File:Emblem_of_the_Holy_See_usual.svg) Clés et tiare du Saint-Siège (dessin actuel). |
| Republic of Florence | -700–1737 | banniere | Flag of Florence.svg | [1](https://commons.wikimedia.org/wiki/File:Flag_of_Florence.svg) Lys de Florence. |
| Kingdom of Georgia | -700–1802 | reconstitution | Flag of the Kingdom of Georgia.svg | [1](https://commons.wikimedia.org/wiki/File:Flag_of_the_Kingdom_of_Georgia.svg)  |
| Duchy of Brittany | -700–1316 | blason | Armoiries Bretagne - Arms of Brittany.svg | [1](https://commons.wikimedia.org/wiki/File:Armoiries_Bretagne_-_Arms_of_Brittany.svg) Hermine, portée par les ducs à partir de 1316 ; image la plus connue. |
| Kingdom of Hungary | -700–1000 | blason | Armoiries Hongrie ancien.svg | [1](https://commons.wikimedia.org/wiki/File:Armoiries_Hongrie_ancien.svg)  |

## Énoncés écartés : 864

| Raison | Nombre |
|---|---|
| Wikidata sans date et nom de fichier sans période | 450 |
| dates Wikidata | 182 |
| énoncé Wikidata déprécié | 23 |
| début en désaccord | 19 |
| refusé à la relecture : drapeau régional, communal ou d'État actuel, très postérieur à cet État | 15 |
| fin en désaccord | 13 |
| refusé à la relecture : image d'un autre pays, d'un autre régime ou d'une autre époque | 12 |
| fichier introuvable sur Commons, ou licence pas encore vérifiée | 9 |
| refusé à la relecture : reconstitution ou symbole moderne, pas un emblème attesté de cet État | 9 |
| refusé à la relecture : drapeau ou armoiries d'un État, d'une région ou d'un souverain actuels, postérieurs à cet État | 8 |
| refusé à la relecture : photo d'une monnaie ou image non identifiable : ce n'est ni un drapeau ni un blason | 8 |
| refusé à la relecture : reconstitution incertaine ou drapeau sans lien attesté avec l'époque de cet État | 6 |
| période chevauchant un autre drapeau du même État | 4 |
| refusé à la relecture : photo d'un objet | 4 |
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
| refusé à la relecture : drapeau du XIVe siècle affiché pour les années 395 à 632 | 1 |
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
