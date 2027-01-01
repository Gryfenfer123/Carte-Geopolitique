# Registre des images — licences (vérifié le 2026-11-01)

Demande de Martin (2026-11-01) : **toutes les images du site doivent être libres de droit**. Inventaire fait dans la base
(`genealogy_members.photo_url`, `dossier_entries.photo_url`, `dossier_categories.image_url`, `dossier_sections.cover_image_url`).

## Bilan
| Origine | Nombre | État |
|---|---|---|
| Wikimedia Commons (liens directs, compte du 2026-11-01) | 306 membres / 302 fichiers | **Vérifié** : aucun fichier non libre (voir ci-dessous) |
| Wikipédia anglaise (fichier local) | 1 (`Honore_V_Monaco.gif`) | Catégorisé « All free media / auteur mort depuis > 100 ans, domaine public » : libre |
| Fichiers téléversés par les utilisateurs (portraits de membres) | 834 | **Origine inconnue** (noms « photo.jpg » ; téléversés par 3 comptes du 03 au 22/10) |
| ↳ état au 2027-01-01 | **18 restants** | Remplacés par des images libres (images_v2 et v4), voir « Portraits de personnages (images_v4) » |
| Fichiers téléversés (couvertures de catégories, sections, entrées) | 40 | **Non libres pour la plupart** : noms montrant Adobe Stock, Getty Images, Etsy, presse, mème… |

## 1. Images Wikimedia Commons (302 fichiers) — vérifié
Méthode : API Commons (`extmetadata`), script `scripts/images/verifier-licences-wikimedia.js`, rejouable. Aucune image « non libre » (`NonFree`).
- **248 : domaine public** (œuvres anciennes ; auteur mort depuis longtemps ; documents officiels). Aucune obligation légale, mais l'auteur reste cité sur Commons.
- **54 : licence libre avec obligation de citer l'auteur** (liste ci-dessous). Les CC BY-SA imposent en plus que toute version **modifiée** garde la même licence.
- Page de chaque fichier : `https://commons.wikimedia.org/wiki/File:<nom du fichier>` (le nom se lit dans `photo_url`).
- **Points à surveiller** :
  - 2 fichiers ont une mention de restriction « droit à l'image / personnalité » (personnes vivantes) : `Sébastien_vu_Lëtzebuerg,…Wedding_2012.jpg`, `Sophie,_Hereditary_Princess_of_Liechtenstein_(cropped).jpg`.
  - Licences non-CC à lire : « Attribution » (3 photos du gouvernement du Liechtenstein : citer la source), « European Parliament » (`GD_Jean_1994_(cropped).jpg` : réutilisation avec citation), « FAL » (Free Art License, copyleft : `Radu_cel_Frumos_of_Wallachia_2.png`).
  - Une photo à licence « CC BY-SA 4.0 » mais dont l'auteur est l'artiste ancien (`Frederick_Augustus_I_of_Saxony…Bacciarelli`) : probablement une reproduction ; Commons la déclare libre.

### Les 54 fichiers à citation obligatoire (fichier — licence — auteur indiqué sur Commons)
- Saint_Ludmila_icon.jpg — CC BY-SA 2.0 — Иерей Максим Массалитин
- Blagoverny_kniaz_Dmitry_Yurievich_Shemyaka.jpg — CC BY 3.0 — Polar Man
- 1000_Donskoi.jpg — CC BY-SA 3.0 — Дар Ветер
- Князь_Ярослав_Ярославич_Тверской.jpg — CC BY-SA 4.0 — Фреска Архангельского собора
- Princess_Nora_of_Liechtenstein_(cropped).jpg — Attribution — Information und Kommunikation der Regierung, Vaduz
- Marie-Astrid_2025_(cropped).jpg — CC BY 4.0 — SIP / Commission européenne
- Prince_Louis_of_Luxembourg_2025_(cropped).jpg — CC BY 4.0 — (auteur non indiqué sur Commons)
- Prince_Georg_Antonius.jpg — CC0 — Teresa Marenzi & Daniel Bachler
- Ludovico_il_Bavaro.jpeg — CC BY-SA 3.0 — (auteur non indiqué)
- Irina_godunova01_reconstruction.jpg — CC BY-SA 3.0 — Shakko
- Radu_cel_Frumos_of_Wallachia_2.png — FAL — auteur inconnu
- Sébastien_vu_Lëtzebuerg,_Stéphanie_and_Guillaume_Wedding_2012.jpg — CC BY-SA 3.0 lu — Denis Probst (restriction : droit à l'image)
- Guillaume_de_Luxembourg-_1963_201506.jpg — CC BY-SA 4.0 — Sultan Edijingo
- Фреска_с_изображеним_князя_Дмитрия_Переяславского.png — CC BY-SA 4.0 — Архангельский собор
- GD_Jean_1994_(cropped).jpg — European Parliament — Parlement européen
- Beatrycze.jpg — CC BY-SA 3.0 — auteur inconnu
- Joanna_of_Bavaria.jpg — CC BY 3.0 — Parléřova huť
- Busta_Anna_Falcká.jpg, Busta_Anna_Svidnicka.jpg, Busta_Alzbeta_Pomoranska.jpg — CC0 — Packare
- Beatrix_de_Nápoles.jpg — CC BY-SA 3.0 — Chris Furkert
- PremyslOtakarI_bazilikasvJiri.jpg — CC BY 3.0 — User:Acoma
- Anling_2.jpg — CC0 — Brücke-Osteuropa
- Smíchov_729,_Johana_z_Rožmitálu.jpg — CC BY-SA 3.0 — ŠJů
- JanJindra.jpg — CC BY-SA 3.0 — Parléřova huť
- Elizabeth_Charlotte_of_the_Palatinate.jpg — CC BY-SA 3.0 — Franzy89
- Prinsesse_Hedevig_(1581-1641).jpg — CC BY-SA 4.0 — Orf3us
- Leka_of_Albania.jpg — CC BY-SA 4.0 — UKmapper
- Frederik_IX_(cropped)_-_Det_Kongelige_Bibliotek_(KE069531).jpg — CC BY 3.0 — Elfelt & Co.
- GD_Stéphanie_Trounwiessel.jpg — CC BY 4.0 — (auteur non indiqué)
- Leka_Zogu_II.jpg — CC0 — Sobola M
- S.A.S._le_Prince_héréditaire_Jacques_de_Monaco.jpg — CC BY-SA 4.0 — Monegasque2026
- Břetislav_I.-Chrudim2.jpg — CC BY 2.5 — Ben Skála
- Bundesarchiv_Bild_146-2004-0099,_Kaiser_Friedrich_III..jpg — CC BY-SA 3.0 de — Reichard & Lindner (Bundesarchiv)
- Prince_Nikolaus.jpg — Attribution — Landesverwaltung Liechtenstein
- Simeon_Sakskoburggotski.jpg — CC BY 2.5 bg — V. Nikolov
- Vojvoda_Mirko_Petrović-Njegoš_(1863,_Beaufort).png — CC0
- Prince_Constantin_of_Liechtenstein.jpg — CC BY 3.0 — RTVJ
- 2017-07-04-MMPF-WP-IMG_7681_(retouched).jpg — CC BY-SA 4.0 — Grey Geezer, retouche MagentaGreen
- HugoIIIdenario.jpg — CC BY-SA 4.0 — vcoins
- Frederick_Augustus_I_of_Saxony_by_Marcello_Bacciarelli_(ca_1808-1809).png — CC BY-SA 4.0 — Marcello Bacciarelli (reproduction)
- Henry_II_of_Lusignan_(Cropped).jpg — CC BY-SA 4.0 — Кардам
- Anna_Maria_of_Brunswick-Lüneburg.png — CC BY 4.0 — (auteur non indiqué)
- Albert_II_-_08.06.2025_-_Encontro_com_Sua_Alteza_o_Príncipe_de_Mônaco,_Alberto_II_(54574973880).jpg — CC BY-SA 2.0 — Lula Oficial
- Andrius_Kubilius_and_Grand_Duke_Guillaume_V_(3x4_cropped).jpg — CC BY 4.0 — Mathieu Cugnot
- PrinceAlexander_I_w.jpg — CC BY-SA 3.0 — (auteur non indiqué)
- H.M._Queen_Anne-Marie_of_Greece_Allan_Warren_cropped.jpg — CC BY-SA 3.0 — Allan Warren
- ReginaAnaARomaniei.jpg — CC BY-SA 4.0 — MrBoise
- HRH_Crown_Prince_Alexander_II_with_Legion_of_Honour.jpg — CC BY-SA 3.0 — Famille royale de Serbie
- Fotografija_kneginje_Natalije_2.jpg — CC BY-SA 4.0 — Muzej rudničko-takovskog kraja
- Solomoniya_Yurievna_Saburova.jpg — CC BY-SA 4.0 — (auteur non indiqué)
- Prince_Nikolaus_Sebastian.jpg — CC0 — Teresa Marenzi & Daniel Bachler
- Prince_Maximilian_of_Liechtenstein_(born_1969)_at_World_Economic_Forum_Davos_2024.png — CC BY 3.0 — World Economic Forum
- Sophie,_Hereditary_Princess_of_Liechtenstein_(cropped).jpg — Attribution — Roland Korner / Gouvernement du Liechtenstein (restriction : droit à l'image)

## 2. Images téléversées : origine inconnue — NON VÉRIFIABLES en l'état
### 2a. Portraits de membres (834 fichiers dans le stockage `dossier-photos/genealogy/…`)
Le nom d'origine et la source n'ont pas été conservés. Tri par âge de la personne (approximation de la nature de l'image) :
| Tranche (naissance) | Nombre | Risque |
|---|---|---|
| avant 1500 | 538 | faible : peintures, enluminures, sceaux (œuvres tombées dans le domaine public) — mais source à retrouver |
| 1500–1799 | 231 | faible : portraits peints |
| 1800–1849 | 17 | moyen : peinture ou premiers daguerréotypes |
| 1850–1919 | 15 | moyen : photographies anciennes, souvent domaine public selon pays/date |
| après 1920 | 26 | **élevé** : photos récentes, droits d'auteur de photographes probables ; **personnes vivantes : droit à l'image** |
| date inconnue | 7 | à voir (princesses légendaires du Japon, etc.) |

Personnes à photo récente (priorité 1) : Alphonse XII, Marie-Christine d'Autriche, George V, Mary de Teck, Albert Ier, Élisabeth en Bavière, Alphonse XIII,
Victoire-Eugénie de Battenberg, Édouard VIII, George VI, Elizabeth Bowes-Lyon, Léopold III, Astrid de Suède, Marie de las Mercedes, Jean de Bourbon,
Philip Mountbatten, Élisabeth II, Baudouin, Albert II, Paola, Sophie de Grèce, Juan Carlos Ier, Charles III, Anne, Camilla, Andrew, Philippe (Belgique),
Diana, Edward, Philippe VI, Letizia, Mathilde, Meghan Markle, Kate Middleton, William, Harry, **et quatre mineurs** (Élisabeth de Belgique, Leonor, George,
Charlotte et Louis de Galles). Ce sont les cas les plus risqués : photos de presse très probables, personnes vivantes et enfants.

### 2b. Images de couvertures (40 fichiers : catégories, sections « dynasties », entrées)
Les noms de fichiers montrent des images récupérées sur le web, **sans licence libre vérifiable**. Quelques signes :
- Adobe Stock (`adobestock_187854068…`, `…photo-adobe-stock-1660137538`), Getty Images (`gettyimages-56911981`), Shutterstock (`…-260nw-2447752881`), Etsy (`il_570xN…`),
  un mème (`makeitmeme_FHLA0.jpeg`), visuels de presse (`presse08.jpg`, `cc-128`…), éditeurs divers (`1315725-Fantassin_wisigoth`, `20230209153150…`).
- Concernées : 14 catégories (Actualité, Arts, Cinéma, Culture générale, Droit, Économie, Géographie, Histoire, Philosophie, Politique, Relations internationales,
  Sciences, Sociologie, Sport), 5 entrées et 21 sections de dynasties (Bonaparte, Capétiens, Carolingiens ×2, Bourbon, Mérovingiens, Ottoniens, Habsbourg,
  Hohenstaufen, Hohenzollern, Luxembourg, Saliens, Welf, Wettin, Wittelsbach, Valois, Robertiens, Conflits, Relations avec le monde, Religion, Dynastie).
- Une partie a une origine probablement libre (cartes Wikipédia : `Provinces_of_Nepal_german_2018.svg`, blason `Royal_Coat_of_Arms_of_Valois_France.svg`,
  `Robert_Ier_roi_des_Francs.jpg`) mais **la source n'est pas notée**.

## Décision à prendre (Martin)
1. **Couvertures (40)** : les remplacer par des images Wikimedia Commons libres (tableaux du domaine public, cartes, blasons), source notée ici, ou les retirer.
2. **Portraits anciens (≈ 800)** : essayer de retrouver pour chacun la même image sur Commons (comparaison automatique d'empreintes visuelles) ; ce qui est retrouvé
   est relié à sa page Commons (licence, auteur). Le reste : remplacé par l'image libre de Wikipédia/Commons si elle existe.
3. **Photos récentes (≈ 33 + dates inconnues)** : à retirer tant qu'on n'a pas une photo à licence libre (Commons) ; mineurs et personnes vivantes en priorité.
4. **Règle pour toutes les conversations** : n'ajouter une image que si elle vient de Wikimedia Commons (ou est créée par Martin), avec page du fichier, auteur et licence notés ici.
5. **Site** : ajouter une page « Crédits des images » (lien, auteur, licence) alimentée par ce registre.

## Couvertures remplacées le 2026-12-28 (demande de Martin, images_v1)
39 images d'origine inconnue remplacées par des fichiers Wikimedia Commons (licence lue par l'API Commons). Anciennes adresses gardées dans la table `images_remplacees` ; fichiers d'origine non supprimés. Les CC BY / CC BY-SA imposent de citer l'auteur (page « Crédits des images » à faire).

| Fiche (id) | Fichier Commons | Licence | Auteur |
|---|---|---|---|
| 428a2e75 | [Eugène Delacroix - La liberté guidant le peuple.jpg](https://commons.wikimedia.org/wiki/File:Eug%C3%A8ne_Delacroix_-_La_libert%C3%A9_guidant_le_peuple.jpg) | Public domain | Eugène Delacroix |
| 6e964868 | [Mercator 1569 world map composite.jpg](https://commons.wikimedia.org/wiki/File:Mercator_1569_world_map_composite.jpg) | Public domain | Gerardus Mercator |
| 97607770 | [Dorchester Review for sale on newsstand.jpg](https://commons.wikimedia.org/wiki/File:Dorchester_Review_for_sale_on_newsstand.jpg) | CC BY-SA 4.0 | Huntingleaf |
| 2ca7de52 | [Long Room Interior, Trinity College Dublin, Ireland - Diliff.jpg](https://commons.wikimedia.org/wiki/File:Long_Room_Interior%2C_Trinity_College_Dublin%2C_Ireland_-_Diliff.jpg) | CC BY-SA 4.0 | Diliff |
| 2e9d4603 | [Justitia-ffm001.jpg](https://commons.wikimedia.org/wiki/File:Justitia-ffm001.jpg) | CC BY-SA 3.0 | Dontworry |
| 30b0c2ca | [Tokyo Shibuya Scramble Crossing 2021-04-27.jpg](https://commons.wikimedia.org/wiki/File:Tokyo_Shibuya_Scramble_Crossing_2021-04-27.jpg) | CC BY-SA 4.0 | しんぎんぐきゃっと |
| 3cbe97d6 | [United Nations General Assembly Hall (3).jpg](https://commons.wikimedia.org/wiki/File:United_Nations_General_Assembly_Hall_%283%29.jpg) | CC BY-SA 3.0 | Basil D Soufi |
| 51b4b939 | [No Known Restrictions Trading Floor, New York Stock Exchange (Highsmith LOC) (6718386525).jpg](https://commons.wikimedia.org/wiki/File:No_Known_Restrictions_Trading_Floor%2C_New_York_Stock_Exchange_%28Highsmith_LOC%29_%286718386525%29.jpg) | Public domain | Carol M. Highsmith |
| 0711f0c3 | [David - The Death of Socrates.jpg](https://commons.wikimedia.org/wiki/File:David_-_The_Death_of_Socrates.jpg) | Public domain | Jacques-Louis David |
| c4290674 | [Vintage laboratory glassware.jpg](https://commons.wikimedia.org/wiki/File:Vintage_laboratory_glassware.jpg) | CC BY 4.0 | LukaszKatlewa |
| 2b141c73 | [Ceiling of the Grande Galerie, Louvre, Paris.jpg](https://commons.wikimedia.org/wiki/File:Ceiling_of_the_Grande_Galerie%2C_Louvre%2C_Paris.jpg) | CC0 | Wilfredo Rodríguez |
| e4a967c3 | [Iranian Baluchi children playing beach soccer. South kerman 01.jpg](https://commons.wikimedia.org/wiki/File:Iranian_Baluchi_children_playing_beach_soccer._South_kerman_01.jpg) | CC BY-SA 4.0 | Mostafameraji |
| c6e1480e | [Seats (48343957577).jpg](https://commons.wikimedia.org/wiki/File:Seats_%2848343957577%29.jpg) | CC BY 2.0 | Sam Howzit |
| 4f35b721 | [Assemblée Nationale - Hémicycle.JPG](https://commons.wikimedia.org/wiki/File:Assembl%C3%A9e_Nationale_-_H%C3%A9micycle.JPG) | CC BY-SA 3.0 | Sunala |
| 0cde28bc | [Basilique Sainte-Thérèse de Lisieux-2876.jpg](https://commons.wikimedia.org/wiki/File:Basilique_Sainte-Th%C3%A9r%C3%A8se_de_Lisieux-2876.jpg) | CC BY-SA 4.0 | Raimond Spekking |
| 57201b2a | [Royal Coat of Arms of Valois France.svg](https://commons.wikimedia.org/wiki/File:Royal_Coat_of_Arms_of_Valois_France.svg) | CC BY-SA 3.0 | Sodacan |
| 770794da | [David - Napoleon crossing the Alps - Malmaison2.jpg](https://commons.wikimedia.org/wiki/File:David_-_Napoleon_crossing_the_Alps_-_Malmaison2.jpg) | Public domain | Jacques-Louis David |
| cb30cb93 | [Robert Ier roi des Francs.jpg](https://commons.wikimedia.org/wiki/File:Robert_Ier_roi_des_Francs.jpg) | Public domain | Anonyme |
| 4f910ba4 | [Master Of Saint Gilles - The Baptism of Clovis - WGA14482.jpg](https://commons.wikimedia.org/wiki/File:Master_Of_Saint_Gilles_-_The_Baptism_of_Clovis_-_WGA14482.jpg) | Public domain | Maître de saint Gilles |
| f82b2907 | [Charlemagne Louvre OA8260 n1.jpg](https://commons.wikimedia.org/wiki/File:Charlemagne_Louvre_OA8260_n1.jpg) | Public domain | Marie-Lan Nguyen |
| 3665f662 | [Frankish Empire 481 to 814-fr.svg](https://commons.wikimedia.org/wiki/File:Frankish_Empire_481_to_814-fr.svg) | CC BY-SA 3.0 | Sémhur |
| 60426ae7 | [Sacre de Philippe Auguste.jpg](https://commons.wikimedia.org/wiki/File:Sacre_de_Philippe_Auguste.jpg) | Public domain | Anonyme |
| 3adf3d78 | [The Field of the Cloth of Gold.jpg](https://commons.wikimedia.org/wiki/File:The_Field_of_the_Cloth_of_Gold.jpg) | Public domain | Anonyme |
| ab6165d2 | [Portrait of Louis XIV of France in Coronation Robes (by Hyacinthe Rigaud) - Louvre Museum.jpg](https://commons.wikimedia.org/wiki/File:Portrait_of_Louis_XIV_of_France_in_Coronation_Robes_%28by_Hyacinthe_Rigaud%29_-_Louvre_Museum.jpg) | Public domain | Hyacinthe Rigaud |
| 40714aff | [Rudolf von Habsburg Speyer.jpg](https://commons.wikimedia.org/wiki/File:Rudolf_von_Habsburg_Speyer.jpg) | CC BY-SA 3.0 | Haselburg-müller |
| 7897ac82 | [Charlemagne-by-Durer.jpg](https://commons.wikimedia.org/wiki/File:Charlemagne-by-Durer.jpg) | Public domain | Albrecht Dürer |
| 2e110483 | [Friedrich-barbarossa-und-soehne-welfenchronik 1-1000x1540.jpg](https://commons.wikimedia.org/wiki/File:Friedrich-barbarossa-und-soehne-welfenchronik_1-1000x1540.jpg) | Public domain | Anonyme (Chronique des Welf) |
| d96335e2 | [Alter Markt (Magdeburg-Altstadt).Magdeburger Reiter edit.jpg](https://commons.wikimedia.org/wiki/File:Alter_Markt_%28Magdeburg-Altstadt%29.Magdeburger_Reiter_edit.jpg) | CC BY-SA 3.0 de | Ajepbah ; retouche Crisco 1492 |
| b7c4c6a6 | [Braunschweig Burglöwe.JPG](https://commons.wikimedia.org/wiki/File:Braunschweig_Burgl%C3%B6we.JPG) | CC0 | Zairon |
| 301b9c78 | [Aerial view of Hohenzollern Castle (2017).jpg](https://commons.wikimedia.org/wiki/File:Aerial_view_of_Hohenzollern_Castle_%282017%29.jpg) | CC BY-SA 4.0 | Olga Ernst |
| 4f726329 | [COA Wettin.svg](https://commons.wikimedia.org/wiki/File:COA_Wettin.svg) | CC BY-SA 4.0 | Wereszczyński |
| 5860ffc3 | [Speyer - Altstadt - Altpörtel - Blick auf Domfassade und Kirchtürme mit Abendsonne.jpg](https://commons.wikimedia.org/wiki/File:Speyer_-_Altstadt_-_Altp%C3%B6rtel_-_Blick_auf_Domfassade_und_Kircht%C3%BCrme_mit_Abendsonne.jpg) | CC BY-SA 4.0 | Roman Eisele |
| 9925f2fb | [Charles IV-John Ocko votive picture-fragment.jpg](https://commons.wikimedia.org/wiki/File:Charles_IV-John_Ocko_votive_picture-fragment.jpg) | Public domain | Entourage de maître Théodoric |
| f3a71164 | [Coat of arms of the House of Wittelsbach (Bavaria).svg](https://commons.wikimedia.org/wiki/File:Coat_of_arms_of_the_House_of_Wittelsbach_%28Bavaria%29.svg) | CC BY-SA 4.0 | voir la page Commons |
| 3a8c7d65 | [Alphonse-Marie-Adolphe de Neuville - Les dernières cartouches (1873).jpg](https://commons.wikimedia.org/wiki/File:Alphonse-Marie-Adolphe_de_Neuville_-_Les_derni%C3%A8res_cartouches_%281873%29.jpg) | Public domain | Alphonse de Neuville |
| 10f212f1 | [Provinces of Ireland.svg](https://commons.wikimedia.org/wiki/File:Provinces_of_Ireland.svg) | CC BY-SA 3.0 | Caomhan27 |
| 13ecd80d | [Provinces of Nepal german 2018.svg](https://commons.wikimedia.org/wiki/File:Provinces_of_Nepal_german_2018.svg) | CC BY-SA 4.0 | Finanzer |
| c92e9c7e | [Karte Österreich Bundesländer.svg](https://commons.wikimedia.org/wiki/File:Karte_%C3%96sterreich_Bundesl%C3%A4nder.svg) | CC BY-SA 2.5 | Lencer |
| 91d0ee41 | [Saintlouis.jpg](https://commons.wikimedia.org/wiki/File:Saintlouis.jpg) | Public domain | Anonyme |

## Portraits de personnages (images_v2, 2026-12-28, demande n° 1)

530 portraits d'origine inconnue remplacés. Liste complète (fiche, fichier Wikimedia Commons, licence, auteur,
identifiant Wikidata) : `scripts/photos/portraits-images-v2.txt`. Page du fichier : `https://commons.wikimedia.org/wiki/File:<nom>`.
Licences : Public domain (491), CC BY-SA 4.0 (11), CC BY-SA 3.0 (7), CC BY 2.0 (6), CC BY-SA 2.0 (5), CC0 (5), CC BY 4.0 (4), CC BY 3.0 (1). Les licences CC BY / CC BY-SA demandent de citer
l'auteur à l'écran (page « Crédits des images » à faire).
Méthode : image principale (propriété P18) de la fiche Wikidata correspondant au personnage ; tri à l'œil
(monnaies, sceaux, médailles, statues, bustes, scènes, images illisibles et mineur vivant écartés).
**Limite** : la ressemblance ou l'identité représentée n'est pas vérifiée une par une par une seconde source.

## Portraits de personnages (images_v4, 2027-01-01)

282 portraits d'origine inconnue remplacés, 3 photos d'enfants retirées (George, Charlotte et Louis de Galles : mineurs, aucune photo affichée).
Liste complète (fiche, fichier, licence, auteur, Wikidata, vu ou non vu) : `scripts/photos/portraits-images-v4.txt`. Page du fichier :
`https://commons.wikimedia.org/wiki/File:<nom>`. Anciennes adresses gardées dans la table `images_remplacees` ; les anciens fichiers restent dans le stockage.
Licences relevées sur Commons : Public domain (226), CC BY-SA 3.0 (19), CC BY-SA 4.0 (18), CC BY 3.0 (6), CC0 (4), CC BY-SA 2.5 (2), CC BY-SA 2.0 (2),
Attribution (2), GODL-India (1), CC BY 4.0 (1), CC BY 2.0 (1).
- Méthode : image principale (P18) de la fiche Wikidata du personnage, sinon autre fichier Commons à son nom ; licence et auteur lus par l'interface de Commons.
- « Attribution » (William : © European Union ; Leonor : Pool Moncloa/Borja Puig de la Bellacasa) : usage libre en citant l'auteur, ce que fait l'onglet « Sources ».
  Le refus noté dans `DECISIONS.md` concerne les drapeaux copiés dans le dépôt.
- **Limites** : 81 images regardées ; **201 choisies d'après leur titre, leur licence et leurs dimensions, sans être vues** (Wikimedia a limité nos
  téléchargements) : cadrage et ressemblance à contrôler. Quelques photos d'œuvres anciennes ont une licence mais « auteur inconnu » sur Commons.
- **18 fiches gardent leur ancienne image d'origine inconnue** (pas d'image libre fiable trouvée) : Ingonde `eaa94549`, Arégonde `fdb6c0c9`,
  Thierry II `b14d5f16`, Sichilde `7810f811`, Clovis III `f4e743f5`, Clotaire IV `30419e08`, Ansgarde `0e9dd07e`, Béatrice de Vermandois `2f296663`,
  Werner II `be017a45`, Frédéric II de Sicile `d2a6f685`, Jean II de Bavière-Munich `6f923d08`, Guillaume IV de Bavière `a36b545d`, Faileube `2bd6185b`,
  Himetataraisuzu-hime `49d3de79`, Isuzuyori-hime `c4bee1af`, Yamatohime `aad2666e`, Raimond-Bérenger V `c9ad5920`, Étienne II `cdef06dd`.
  À remplacer ou à retirer avant l'ouverture.
- Trois couvertures téléversées fin décembre 2026 n'ont pas d'origine notée : Histoire, Droit (fiches pays), Gastronomie (Encyclopédie). Le 2027-01-01, à la demande de Martin et en attendant son choix, Histoire et Droit reprennent les images libres notées plus haut (*La Liberté guidant le peuple*, `Justitia-ffm001.jpg`) ; Gastronomie reste à remplacer.

## Références affichées dans le site (2026-12-30)
Demande de Martin : **aucun crédit, source ou provenance d'image ailleurs que dans l'onglet « Sources »**
(catégorie « Sources des images et photographies », `src/sourcesImages*.ts`). La liste est calculée à partir des contenus
(une référence par image, avec tous les contenus qui l'utilisent) ; auteur et licence des fichiers Commons sont lus
chez Wikimedia Commons à l'affichage. Table `sources_images` (images_v3) : seulement les renseignements saisis à la main.
Ce qu'on ignore est affiché « inconnu » ; rien n'est supposé.
Exceptions conservées : mention « Représentation imaginée » (avertissement, pas une source) et mention obligatoire des
fonds de carte (Esri, OpenStreetMap) sur la carte.
Toute nouvelle famille d'images doit être ajoutée à `src/sourcesImagesCollecte.ts`.
