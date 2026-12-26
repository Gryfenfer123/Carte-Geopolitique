-- arbres_v181 : photos libres, vague 3 (Wikipédia/Wikidata, année concordante), déjà cadrées.
-- Ligne = id(8 car.)|fichier Commons (* = original, image plus petite que 500 px)|licence|Wikidata|cadrage (c = image entière, sinon % vertical).
-- Ne remplit que les fiches sans photo. Aucune suppression. Sources : docs/sources/arbres-photos.md.
with raw as (select split_part(l,'|',1) i, split_part(l,'|',2) f, split_part(l,'|',3) lic, split_part(l,'|',4) q, split_part(l,'|',5) k from unnest(string_to_array($r$0009c086|Sultan_Wayyid_Said_Bin_Taimur_Bin_Faisal_arriving_in_Wash._to_repay_visit_made_by_Edmund_Roberts_(1832),_who_was_appointed_by_Pres._Andrew_Jackson_to_negotiate_treaties_with_small_nations_of_LCCN2016878033_(cropped).jpg|Public domain|Q879869|15
004ca14a|F._de_Madrazo_-_1851,_Antonio_de_Orleans,_Duque_de_Montpensier_(Palacio_Real_de_Madrid,_220_x_128_cm).jpg|Public domain|Q550766|8
0351677a|*JulianusII-antioch(360-363)-CNG.jpg|CC BY-SA 3.0|Q33941|20
047287e0|*Ruprecht_III_(Pfalz).jpg|Public domain|Q69764|15
061bcb61|Pulzone,_Scipione_-_Ferdinando_I_de'_Medici,_granduca_di_Toscana_-_1590.jpg|Public domain|Q297483|15
06502976|*الشيخ_سلطان_بن_زايد_19-1-1961.jpg|Public domain|Q2661904|15
07363700|*Geoffrey2.jpg|Public domain|Q314550|20
083f6562|Votivni_obraz_Ocko_-_Vaclav.jpg|Public domain|Q196527|15
0845a87a|Effigy_John_Beaufort_1st_Earl_of_Somerset.png|CC0|Q544076|15
09e18d0d|Empress_Kogyoku-Saimei.jpg|Public domain|Q235296|15
0b7d480f|*Nadir_Khan_of_Afghanistan.jpg|Public domain|Q355610|15
0c9a2bf3|*Liudolf_of_Swabia_and_his_wife_Ida.jpg|Public domain|Q504535|15
0cd8bb5a|السلطان_عبد_الحفيظ.jpg|Public domain|Q276936|20
0cf01ac6|*1779_Philipp.jpg|Public domain|Q535506|15
0d5c23ac|1899._Tzarevich_Dmitry_by_M._Nesterov.jpg|Public domain|Q14980|20
0d8e93c1|Imaginary_portrait_of_Sultan_Firuz_Khalji.jpg|Public domain|Q2691885|15
0daae3a4|Pontormo_-_Ritratto_di_Cosimo_il_Vecchio_-_Google_Art_Project.jpg|Public domain|Q48544|15
0dc981f2|Bernhard_of_Lippe-Biesterfeld_1976.jpg|CC BY-SA 3.0 nl|Q57304|15
0e99a082|Likely_idealized_depiction_of_Sultan_Mahmud_of_Ghazni_in_the_pose_of_a_Sasanian_hero-king._Early_11th_century,_Hermitage_Museum,_St_Petersburg.jpg|Public domain|Q189271|15
0e9ec63c|*LouisPhilippeBel.jpg|Public domain|Q555362|20
0ed74f85|Ritratto_di_Amedeo_II_di_Savoia.png|Public domain|Q451920|15
1156c637|*Johor-AbuBakar.jpg|Public domain|Q2637695|15
13071073|Charles_II,_Chronicon_Pictum.jpg|Public domain|Q311861|20
1418d70f|Emperor_Constans_Louvre_Ma1021.jpg|Public domain|Q185538|15
1484517a|Ernst_August_II._(Sachsen-Weimar-Eisenach)@Schloss_Tiefurt.JPG|Public domain|Q64169|15
151a30e1|*Friedrich_IV_Pfalz_MATEO.jpg|Public domain|Q60746|8
1532911e|Eric_Lisper-Halter_of_Sweden_at_Vinköl.jpg|Public domain|Q350202|15
155cbcc0|*Princess_Fawzia_Fuad_of_Egypt_by_Armand.jpg|Public domain|Q238539|15
15896f2d|*Empress_Michiko_Formal_Portrait_(cropped).jpg|CC BY 4.0|Q87610|15
1615e9c8|*Canute_I_of_Sweden_c_1290.jpg|Public domain|Q320977|15
183314e0|Louis_d'Orléans,_pai_do_Conde_D'Eu,_16º._Duque_de_Nemours.jpg|Public domain|Q454297|15
18909a16|*1634_Albertina_Agnes.jpg|Public domain|Q271950|15
197964af|*Valdemar_den_Store.jpg|CC BY-SA 3.0|Q297194|8
1ae01f88|*Karel_van_België_Charles_de_Belgique_Karl_von_Belgien.jpg|Public domain|Q445553|8
1ae279f0|*Charles_II_of_Navarre.png|CC0|Q43082|20
1b1c57b5|*Theobald_I_of_Navarre_2.jpg|Public domain|Q314562|15
1b48fd38|*Prinses_Madeleine,_prins_Xavier_en_Marie_des_Neiges_van_Bourbon-Parma_(cropped).jpg|CC BY-SA 3.0 nl|Q179728|15
1b67083f|Empress_Shōtoku.jpg|Public domain|Q232955|20
1b70b86a|Alexander_the_Great,_from_Alexandria,_Egypt,_3rd_cent._BCE,_Ny_Carlsberg_Glyptotek,_Copenhagen_(5)_(36375553176).jpg|CC BY 2.0|Q8409|15
1bb921f8|Workshop_of_Gerard_van_Honthorst_001.jpg|Public domain|Q311455|15
1bc53dbc|Portrait_assis_de_l'empereur_Ming_Renzong.jpg|Public domain|Q9972|15
1bccc7d5|Napoléon_III_et_l'Italie_-_Félix_Cottrau_-_Le_prince_Napoléon-Louis_Bonaparte_-_001.jpg|CC BY-SA 3.0|Q73465|15
1c8eeb51|Friedrich_der_Siegreiche_von_Albrecht_Altdorfer.jpg|Public domain|Q62811|15
1e2ade20|Isabella_Guilhem_de_Clermont.jpg|CC BY-SA 4.0|Q249953|20
1e3110c1|*Visconti,_Matteo_Magno.jpg|Public domain|Q715225|15
1f88adcf|Fatimiden-_Abu_Tamim_al-Muizz_-_Münzkabinett,_Berlin_-_5545286.jpg|Public domain|Q335443|c
1fd616dd|Shah_Safi_(1883955).jpg|Public domain|Q355327|15
20d20795|*Sct_Bendt-Dagmarmindetavle.jpg|CC BY-SA 3.0|Q263412|15
21053994|Maria_Isabel_of_Portugal_in_front_of_the_Prado_in_1829_by_Bernardo_López_y_piquer.jpg|Public domain|Q232488|15
210bfcdf|*Prince_Louis_of_the_Two_Sicilies,_Count_of_Trani_circa_1870_(anonymous_photographer).jpg|Public domain|Q1477174|15
219e5682|*Talal_of_Jordan.jpg|Public domain|Q294365|15
21f7d97b|Jadwiga_Kaliska_seal.PNG|Public domain|Q433699|c
22f423cd|Piero_di_Lorenzo_de_Medici_-_Domenico_Ghirlandaio.png|Public domain|Q262212|15
260a1810|MingMuzong1.jpg|Public domain|Q10059|15
261abc20|Marie-Louise_d'Orléans,_reine_d'Espagne.jpg|Public domain|Q229076|15
2667e6ba|Großherzog_Ferdinand_IV_von_Toskana.jpg|Public domain|Q313167|0
26b78212|*Grand_Duchess_Kira_Kirillovna_of_Russia.jpg|Public domain|Q237341|15
27571788|*Mihail_II.jpg|Public domain|Q154444|15
277bd2a4|Anarawd_ap_Rhodri.png|CC0|Q486165|20
2781a0f2|*ELIAS_OF_BORBON,_DUKE_OF_PARMA.jpg|Public domain|Q526028|15
2786241f|King_Vajiravudh_portrait_photograph.jpg|Public domain|Q161389|15
27d900f9|Ingiburga_of_Sweden_(daughter_of_Hacon)_bust_2009_Linköping_(2)_crop.jpg|Public domain|Q467530|20
2ba63679|Photo_-_König_Ludwig_III._von_Bayern_-_Perscheid_-_um_1917.jpg|Public domain|Q44393|15
2c808656|*Tvrtko_and_his_brother_Vuk.PNG|Public domain|Q319605|20
2d004442|Vladimir_I_of_Kiev.PNG|Public domain|Q14974|15
2d2f859a|Shah_Alam_Bahadur_(Bahadur_Shah_I_1707-1712).jpg|Public domain|Q544228|15
2dc22905|D._Afonso_Henriques_-_Compendio_de_crónicas_de_reyes_(Biblioteca_Nacional_de_España).png|Public domain|Q587697|8
2dd3f89f|LeopoldVI.jpg|Public domain|Q437303|8
2e8579a5|Nikola_Petrovic-Njegos.jpg|CC BY-SA 4.0|Q705235|15
2efe7026|ChristianIIIofZweibrucken.jpg|Public domain|Q61966|15
2f14d3ea|Jacopo_Pontormo_056.jpg|Public domain|Q378232|15
2f284701|Ludwig_der_Reiche.jpg|Public domain|Q61974|8
2fdd6595|*BlancheTroyes.jpg|Public domain|Q261922|8
2fe09471|*Candale-i_Anna_magyar_királyné.jpg|Public domain|Q231126|8
2fec23e3|*Harald_III_of_Norway.jpg|Public domain|Q203647|20
2ffbb9e9|Roslin_Alexander_-_Hedvig_Elisabeth_Charlotta_av_Holstein-Gottorp.jpg|Public domain|Q236208|15
301c4f2f|*Theobald_II_of_Navarre.jpg|Public domain|Q351859|20
30304cc6|Sultan_Mehmed_IV_(2).jpg|Public domain|Q170514|8
30c3dfc5|*Muhammad_bin_Tughlaq_crop.jpg|Public domain|Q381830|15
349ad12d|*Charles_Ier_de_Savoie_-_Très_Riches_Heures_f75r.jpg|Public domain|Q460215|15
35803429|Catherine_Ascania_of_Sweden.jpg|Public domain|Q236774|15
36c30d2a|Marie-Anne_de_Neubourg,_reine_d'Espagne.jpg|CC BY-SA 3.0|Q57651|15
37327b6d|'Abd_al-Ilah_of_Hejaz.jpg|Public domain|Q307540|15
375d93bc|Izyaslav_II_-_fresco_of_the_Novospassky_Monastery.png|CC BY-SA 4.0|Q269085|0
37776074|Christian_X_-_Peter_Elfelt.jpg|Public domain|Q156617|15
377985f9|Emperor_Ankan.jpg|Public domain|Q241765|15
378b4575|A-portrait-of-Prince-Gustavus-Adolphus-352025366322.jpg|Public domain|Q347374|15
38511164|Charles_II_August_of_Zweibrücken_-_Historisches_Museum_der_Pfalz.png|Public domain|Q64918|15
392d924d|Georg_Pencz_001.jpg|Public domain|Q62117|15
3932f704|*Elisabeth_Helene_of_Thurn_and_Taxis,_Margravine_of_Meissen.jpg|Public domain|Q66553|8
39d77b97|Emperor_Toba.jpg|Public domain|Q349284|15
3a0d89bb|Silesian_Jakub_Ludwik_Sobieski.jpg|Public domain|Q507964|15
3a60a447|*Edmund_1.jpg|Public domain|Q447802|20
3a91264a|Rukn_al-Din_Firoz_(3).jpg|CC BY-SA 4.0|Q2360374|c
3d4f5e66|Jan_Tricius_-_Portrait_of_Maria_Casimire_(ca._1676)_-_Google_Art_Project.jpg|Public domain|Q240113|15
3d928bf2|Empress_Sadako-big-1912.jpg|Public domain|Q1197656|15
3dd45216|Dronning-Sophie-Magdalene.jpg|Public domain|Q234308|15
3e812595|TangTaizong.jpg|Public domain|Q9701|0
3ef5d262|*Fridrich1Bab.jpg|Public domain|Q433963|8
3fe460aa|*Karl_Leopold_von_Mecklenburg-Schwerin.jpg|Public domain|Q682701|15
40b45146|Nicolas_de_Largillière_-_Portrait_of_a_Young_Nobleman_-_Google_Art_Project.jpg|Public domain|Q2072550|15
415b05e0|Leopold,_Count_of_Syracuse.jpg|Public domain|Q2608613|15
421089ca|Coin_of_Sultan_Ahmad_(Aq_Qoyunlu).jpg|Public domain|Q12839839|c
42e23d84|0_Constantinus_I_-_Palazzo_dei_Conservatori_(2).JPG|CC BY-SA 3.0|Q8413|15
433ca589|Sophia_Antonia_of_Brunswick-Wolfenbüttel_-_Royal_Collection.png|Public domain|Q370107|15
434f9b6d|Mahendra_Bir_Bikram_Shah.jpg|Public domain|Q313110|20
435d087e|Pier_Luigi_Farnese_di_Tiziano.jpg|Public domain|Q364023|15
43f8d0ff|*Prince_Erik,_Duke_of_Västmanland.jpg|Public domain|Q714780|8
448bd456|Avrora_Demidova.JPG|Public domain|Q4157508|15
44bd33d8|Fol._249b._The_religious_dispute_in_the_presence_of_Sultan_Orkhan_(detail),_Iskender-name_by_Ahmedi,_late_15th_century_(National_Library_of_Russia,_C133)_Restoration.jpg|Public domain|Q133168|15
45d0c580|Portrait_of_Sultan_Ahmet_I_(r._1603–17)_(cropped).jpg|CC0|Q114749|8
468e3806|Alexander_Pskov.jpg|Public domain|Q679083|20
46c5c9b4|Mohamed_bin_Zayed_Al_Nahyan_-_2024_(cropped).jpg|CC BY 4.0|Q1951896|15
46db7c56|Paolo_Veronese_(Nachfolger)_-_Bildnis_des_Sultans_Murad_I._(1359-1389)_-_2245_-_Bavarian_State_Painting_Collections.jpg|Public domain|Q96261|15
471645f5|Marie_Guilhelmine_Benoist_-_Portrait_of_Elisa_Bonaparte.jpg|Public domain|Q151083|8
473d1033|Clarice_Orsini_de_Medici.JPG|Public domain|Q261871|15
47ba6475|Portrait_Head_of_Caligula_-_Getty_Museum_(72.AA.155).jpg|CC0|Q1409|15
48daba6a|Michał_Stachowicz_-_Maria_Dobroniega_of_Kiev.jpg|Public domain|Q263296|20
4b10f056|Princess_Xenia_of_Montenegro.JPG|Public domain|Q441042|15
4bd527f1|Boleslaw_V_Wstydliwy_(275084).jpg|Public domain|Q53443|15
4bdaecc2|*Emperor_Minh_Mang.jpg|Public domain|Q434419|15
4bdc7cf8|D._Sancho_I_-_Compendio_de_crónicas_de_reyes_(Biblioteca_Nacional_de_España).png|Public domain|Q1058544|15
4c2d7495|Statue_of_Emperor_Keitai.jpg|CC BY-SA 3.0|Q349277|15
4c8f73e7|*Jury_Zvenigorodsky_mal.jpg|Public domain|Q2622520|15
4c925250|Marie-Adélaïde,_Grand_Duchess_of_Luxembourg_2.jpg|Public domain|Q159075|15
4cb961c8|1867_Osaka_Yoshinobu_Tokugawa.jpg|Public domain|Q287657|8
4cd91562|*Mihnea_I_cel_Rau.jpg|Public domain|Q715428|20
4cf8a604|Duncan_II,_King_of_Scotland.jpg|Public domain|Q366745|15
4d3358f5|*Temenggong_Daeng_Ibrahim.jpg|Public domain|Q20448002|15
4ea02c2b|Alessandro_Capalti_-_Ritratto_di_Francesco_di_Borbone,_conte_di_Trapani.jpg|Public domain|Q942153|15
4eaa8ef2|Prince_Friedrich_Christian_of_Saxony.jpg|Public domain|Q62265|15
4f89b94a|GallaPlacidia.JPG|CC BY-SA 3.0|Q237907|20
4fb5d53b|*Stephen_of_Anjou_seal_1351.jpg|Public domain|Q896959|c
507c3d51|Cristofano_Allori_-_Cosimo_II_(1608-1618).jpg|Public domain|Q312297|15
50ae0292|Portrait_of_Prince_Eugene_de_Beauharnais,_Viceroy_of_Italy_and_Duke_of_Leuchtenberg.jpg|Public domain|Q155545|15
50c64c37|Святослав_I_Храбрый,_-_Царский_титулярник.png|CC BY-SA 4.0|Q1058572|15
50ce492d|*Pierre_de_Polignac.jpg|Public domain|Q958562|8
51283158|*HRH_Tomislav_Karadjordjevic.jpg|CC BY-SA 3.0|Q594386|15
5170d532|Alberto,_Duque_de_Baviera_(1948).jpg|Public domain|Q45195|15
51f11348|*Magdalene_of_Sweden_c_1495_(color).jpg|Public domain|Q4813065|15
522c29e7|Wladyslaw_II_Wygnaniec_(275008).jpg|Public domain|Q54051|15
52ed7330|Full_length_portrait_painting_of_Gaston_of_France,_Duke_of_Orléans_in_1634_by_Anthony_van_Dyck_(Musée_Condé).jpg|Public domain|Q644635|8
5394eaab|Pfalzgraf-Philipp-1483.jpg|CC BY-SA 3.0|Q64905|15
5418475b|HywelabIeuaf_historieofcambria.png|Public domain|Q2253191|20
54e4c8f7|*Catherine_of_Sweden_(1568)_by_Eric_XIV_of_Sweden_c_1575.jpg|Public domain|Q237937|15
551982f8|Workshop_of_Lucas_Cranach_(II)_-_Anna_Jagiellon_(Czartoryski_Museum).jpg|Public domain|Q233989|20
5539ea53|Molinaretto_(Dorotea_Sofía_de_Neoburgo,_duquesa_de_Parma).jpg|Public domain|Q60431|15
5554c9a8|*Magnus_den_gode_mynt_p.jpg|Public domain|Q310999|c
56301ebf|Portrait_assis_de_l'empereur_Ming_Yingzong.jpg|Public domain|Q9983|15
5798e197|*Pasquale,_Conte_di_Bari.jpg|Public domain|Q3897173|8
57a4f107|Boleslaw_I_Chrobry_(274954).jpg|Public domain|Q53436|15
57c6d986|David_IV,_detail_from_icon,_St._Catherine_Monastery.jpg|Public domain|Q36760|15
58271324|Joseph_Karl_Stieler_(attribuito)_-_Portrait_of_Ludovica_Princess_of_Bavaria,_Duchess_in_Bavaria.jpg|Public domain|Q57531|15
58437982|Julie_Clary_by_Robert_Lefèvre.jpg|Public domain|Q235412|15
585eee3d|Ritratto_di_Amedeo_VII_-_Google_Art_Project.jpg|Public domain|Q451998|0
58884b9e|Karl_XV_1865_fotograferad_av_Mathias_Hansen.jpg|Public domain|Q52925|15
5898b997|*Johann_II_von_Pfalz-Zweibruecken.jpg|Public domain|Q65796|15
58a06e35|*Guillaume_IV_of_Luxembourg.png|Public domain|Q158235|15
58cd0499|Ghazan_with_wife_at_his_court.jpg|Public domain|Q334496|15
59992324|Ritratto_di_Filiberto_I_il_cacciatore_-_Google_Art_Project.jpg|Public domain|Q461459|0
59afdc4a|Princess_Zorka_of_Montenegro.jpg|Public domain|Q226738|8
5bb58af1|Claudius_crop.jpg|CC BY 2.5|Q1411|15
5c7a03b8|D._Afonso_II_-_Compendio_de_crónicas_de_reyes_(Biblioteca_Nacional_de_España).png|Public domain|Q296463|15
5c92a685|*Marie_Kinsky_von_Wchinitz_und_Tettau_(cropped).jpg|CC BY-SA 4.0|Q238233|15
5c95a47a|Kralj_aleksandar1.jpg|Public domain|Q207384|15
5caa0f9c|Portrait_of_Pope_Leo_X_and_his_cousins,_cardinals_Giulio_de'_Medici_and_Luigi_de'_Rossi_(by_Raphael).jpg|Public domain|Q49237|15
5ccaf7bf|Emperor_Kōbun.jpg|Public domain|Q357242|20
5cd01c04|Egmont_Marie_Louise_Gonzaga.png|Public domain|Q232793|15
5d2ccdf4|Tokugawa_ietsugu.jpg|Public domain|Q366722|0
5d51d0fd|Marie_Jeanne_of_Savoy_by_an_unknown_artist_held_at_the_Palazzo_Madama.jpg|Public domain|Q33188|15
5d853e5e|*吳會稽王亮公像.jpg|Public domain|Q470034|15
5da4451b|Michael_IV_the_Paphlagonian.jpg|Public domain|Q41654|15
5ee04796|Kulmbach_Sigismund_I_the_Old.jpg|Public domain|Q54056|15
5f07d2a7|Sophia_of_Legnica.jpg|Public domain|Q274025|15
5f0e9877|Portrait_of_Lorenzo_di_Medici.jpg|Public domain|Q312612|15
5f70f8ed|Thomas_Francois_de_Carignan,_Prinz_von_Savoyen_(1596-1656)_-_Gemäldegalerie_Berlin_-_5404917.jpg|Public domain|Q426677|20
5ff82d8f|Lucas_Cranach_d.Ä._(Werkst.)_-_Ernst_der_Bekenner,_Herzog_von_Braunschweig-Lüneburg-Celle.jpg|Public domain|Q700441|15
622158dc|Carlo_Ferdinando,_Prince_of_Capua_(1811-62).jpg|Public domain|Q1748721|8
6341738b|Brooklyn_Museum_-_Sinchi_Roca,_Second_Inca,_1_of_14_Portraits_of_Inca_Kings_-_restoration.jpg|Public domain|Q165971|20
6347c78d|Solomon_(Chronica_Hungarorum).jpg|Public domain|Q318824|20
6353580b|Emperor_Nijō.jpg|Public domain|Q440149|15
63781448|*Sobiesław_I.jpg|Public domain|Q506071|15
63819331|Infanta_de_Portugal.jpg|Public domain|Q242180|15
63871a15|*Malik_Salih_Ayyub_(detail),_Prince_of_Damascus_and_great-nephew_of_Saladin,_conversing_with_Dervishes_he_has_met_at_the_Mosque._(The_Pleasure_Garden,_by_Sadi_of_Shiraz._Bokhara,_1555._Bib._Nat.,_Paris.).jpg|Public domain|Q293559|15
6399fb9d|Sultan_Sanjar_with_courtiers_(Sanjar_enthroned),_fol._Walters_Ms._W.676_Fa,_Six_leaves_from_Majma`_al-tavarikh_by_Hafiz_Abru.jpg|Public domain|Q337506|15
640be00d|Ivan_III_of_Russia_3.jpg|Public domain|Q171185|15
6498720a|*Seal_of_King_Dabiša.jpg|Public domain|Q474769|c
64eaa09e|*Андрей_II_на_ВЛадимирском_престоле.png|Public domain|Q472739|8
65dfcfea|*Philippe_III_de_Navarre.jpg|CC BY-SA 3.0|Q505112|20
66e14865|Photograph_of_an_Indian_miniature_painting_depicting_Bahram_Shah_of_the_Mamluk_Sultanate,_published_in_'Tawarikh-i-Ghuri'_by_Munshi_Bulaqi_Das_Sahib_(1881).jpg|Public domain|Q337442|8
6886691a|明興獻王坐像_軸_(1).jpg|Public domain|Q912267|15
68ba7a14|Dedication_by_Guillaume_Fichet_of_his_book_Rhetorica_to_Yolande_of_France,_Duchess_of_Savoy.jpg|Public domain|Q261082|15
68cea387|Schultz_John_III_Sobieski.jpg|Public domain|Q53454|15
68dbdf3d|Elbfas_Portrait_of_a_lady_with_a_fan_(detail).jpg|Public domain|Q469783|8
690a0d60|1793_Caroline.jpg|Public domain|Q2010331|15
69100adc|Joseph_Karl_Emanuel_von_Pfalz-Sulzbach_-_Peter_Jacob_Horemans.jpg|Public domain|Q63649|15
698c9173|*Alp_Arslan_on_throne_Majma_al-Tawarikh_by_Hafiz_Abru_(cropped).png|Public domain|Q200193|15
699fea01|Étienne_Neurdein_-_Comte_de_Chambord_(chiffre_de_trois_quarts_ca_1870).jpg|Public domain|Q88851|8
6a898dbe|King_Carlos_I_of_Portugal_-_National_Portrait_Gallery.png|Public domain|Q158874|15
6a905953|Prince_Alfonso,_Count_of_Caserta_06.jpg|Public domain|Q439014|8
6bd780a2|*Oluf_hunger.jpg|Public domain|Q266495|20
6c5be58b|*Emperor_Constantine_IX.jpg|Public domain|Q30594|15
6c85ff78|Count_of_Bardi_(PP-67-7-016).jpg|Public domain|Q2639259|15
6dafcc36|Mariana_Victoria_de_Borbón_y_Farnesio,_Reina_consorte_de_Portugal.jpg|Public domain|Q230887|15
6db3ef3a|Margherita_of_Savoy,_Queen_of_Italy.jpg|Public domain|Q135631|15
6e3724c6|*Mihailo_Obrenović_III.jpg|Public domain|Q434252|15
6e8eadbe|Emir_of_Qatar_on_February_19,_2025_(cropped).jpg|CC BY 4.0|Q1855372|15
6ec1cc2c|The_triumph_of_Shapur_I_over_the_Roman_emperors_Valerian_and_Philip_the_Arab_(detail),_Naqsh-e_Rostam,_Iran_(48098809022).jpg|CC BY-SA 2.0|Q191455|c
6ed2ddce|Michał_Stachowicz_-_Judith_of_Bohemia.jpg|Public domain|Q2418631|20
6ee2d348|Prinsessan_Märtha_Louise_av_Norge.jpg|CC BY-SA 3.0|Q165096|15
6efad058|Georgina_von_Wilczek.jpg|CC BY-SA 3.0|Q255679|15
6f0e73ad|Jean_II_Comnene.jpg|Public domain|Q41628|8
6f0f7abf|Brooklyn_Museum_-_Huascar,_Thirteenth_Inca,_1_of_14_Portraits_of_Inca_Kings_-_overall.jpg|Public domain|Q213749|20
6f329842|Romanov,_Constantin_Nicolaievitch,_Grand-Duc_de_Russie,_Gallica,_Nadar.jpg|Public domain|Q446724|15
6fe70583|*Anna_Maria_Luisa_de'_Medici_in_1691_by_an_unknown_artist,_held_in_the_Stadtmuseum_Landeshauptstadt_Düsseldorf.jpg|Public domain|Q233181|15
7125a7c9|*ChristianAugustPfalzSulz.jpg|Public domain|Q63539|15
726b04b6|Afonso_III_de_Portugal_-_Carl_Falch_(Universidade_de_Coimbra).png|Public domain|Q295850|8
729c38c4|*Michael_V_in_Madrid_Skylitzes.jpg|Public domain|Q41838|20
73dd90ba|*Prince_Carl_Philip_in_January_2014.jpg|CC BY-SA 4.0|Q214704|15
7401af24|Queen_Christina_(Sébastien_Bourdon)_-_Nationalmuseum_-_18075FXD.jpg|Public domain|Q52937|15
7451ba19|Catherine_Parr_from_NPG.jpg|Public domain|Q192943|15
74584ec3|Emperor_Shirakawa.jpg|Public domain|Q60949|20
749672eb|Pyinoolwin_--_DSA_Alaungpaya.JPG|CC BY-SA 3.0|Q470978|8
74b33e3c|Christian_VII_1772_by_Roslin.jpg|Public domain|Q156572|15
75268b27|Christian_II._(Pfalz-Zweibrücken-Birkenfeld).jpeg|Public domain|Q65139|15
7774af7a|Prince_Harald_of_Denmark.jpg|Public domain|Q1799886|15
78598cea|Portrait-Of-Ferdinand-II-De-Medici.jpg|Public domain|Q465178|15
788c6a97|*His_Royal_Highness_prince_Peter_Petrović-Njegoš_of_Montenegro.jpg|CC0|Q3064966|15
79336c38|Carl_August_Sachsen-Weimar_G.M.Kraus@_Goethe_Nationalmuseum_01.jpg|Public domain|Q213533|15
794cb3a3|Emperor_Go-Yozei3.jpg|Public domain|Q349440|20
7979b5ef|Song_Ningzong.jpg|Public domain|Q7496|8
797ae1e5|LRK-SigvardB.jpg|Public domain|Q447209|15
79af3137|Geza-ChroniconPictum.jpg|Public domain|Q298298|15
79cffa3c|Annam_-_Hué_-_Empereur_d'Annam_en_Costume_de_Ville.jpg|Public domain|Q465059|8
7a11377d|Manoel_II,_King_of_Portugal_(Nov_1909).png|Public domain|Q154308|8
7acd0fe4|*Cayetano_de_las_Dos_Sicillias.jpg|Public domain|Q2714938|8
7b275930|Taq-e_Bostan_-_detail_of_equestrian_statue.jpg|CC BY-SA 3.0|Q212732|15
7b294ba5|*Henry_I_of_Nav.jpg|Public domain|Q366919|20
7b57eb60|Ritratto_di_Filippo_II_-_Google_Art_Project.jpg|Public domain|Q461667|8
7c713744|Jan_Kraeck_-_Ritratto_Di_Carlo_Emanuele_I_Di_Savoia_(1562-1630).jpg|Public domain|Q318091|20
7d5732c6|Abdul_Rahman_bin_Faisal_bin_Turki_Al_Saud.jpg|Public domain|Q317421|15
7d5cdc28|*Natalia_Naryshkina_by_anonymous_(17-18_c.,_Yaroslavl_museum).jpg|Public domain|Q241797|15
7d5e35f8|Stockholms_stads_tredje_sigill.png|Public domain|Q310152|c
7ec545ef|*Effigy_John_Beaufort_1st_Duke_of_Somerset.png|CC0|Q919338|15
7f0cf49b|Jasomirgott_(2).JPG|CC BY-SA 3.0 at|Q168647|15
7f8d5183|*Milica_Nikolajevna.jpg|Public domain|Q233552|15
7fb9d519|Portrait_of_Anton_Ulrich_of_Brunswick-Wolfenbüttel.jpg|Public domain|Q64243|15
7ffc5af2|Mohammed_3_maroc.jpg|Public domain|Q548563|15
80e537e3|*Heinrichvonbraunschweiglueneburg(gest.1416).jpg|Public domain|Q658714|15
8142f915|Gros_emis_de_Iliaș_Voievod.png|Public domain|Q1058328|c
81585eea|Portrait_of_Mikhail_Fedorovich_Romanov.jpg|Public domain|Q181915|0
82197180|Raffaello,_giuliano_de'_medici.jpg|Public domain|Q333340|15
83aeba6d|PecetVladislavaJindricha.jpg|Public domain|Q506060|20
84b539e0|Amédée_VI_de_Savoie,_le_Comte_Vert.jpg|Public domain|Q451995|20
8525ec7e|GS_T_II.jpg|CC BY-SA 4.0|Q3104923|c
853fc3a5|Friedrich_der_Fromme.jpg|Public domain|Q62171|15
8581790f|Henry_B._Goodwin_Prins_Wilhelm_av_Sverige_1917.jpg|Public domain|Q435739|15
879fd82b|Prinsessan_Sibylla.png|Public domain|Q57626|15
87ed6da2|Stift_Heiligenkreuz_-_Babenbergerfenster_7_Leopold.jpg|CC BY-SA 3.0|Q280495|8
8829d484|*BashirChehab.jpg|Public domain|Q685712|15
884eea0b|Robert_Bruce_VI_(seal_1).png|Public domain|Q1772833|c
88753087|Delphine_van_Saksen-Coburg_(2024).png|CC0|Q432537|20
8876b15b|Ritratto_di_Leopoldo_II_di_Toscana.jpg|Public domain|Q313169|15
887a5aae|*Herzog_Heinrich_I._Babenberg.jpg|Public domain|Q504543|20
896d4809|Bilateral_Meeting_with_King_Hamad_bin_Isa_Al_Khalifa_-_54551307222_(cropped).jpg|Public domain|Q57352|15
8a8fadf5|Prince_Impérial,_1878,_Londres,_BNF_Gallica.jpg|Public domain|Q221549|8
8bbb9afd|Julius_Zimmermann_-_Johann_I._(geb._1550,_reg._1569-1604),_Pfalzgraf_bei_Rhein,_Herzog_von_Zweibrücken_-_4489_-_Bavarian_State_Painting_Collections.jpg|Public domain|Q657636|15
8cd43672|*Ashot_Medz.png|Public domain|Q463419|20
8cfd9ecd|Scipione_Pulzone_-_Bianca_Cappello_(1584,_KHM).jpg|Public domain|Q258111|15
8d3dbfb9|*Jabir_II_bin_Mubarak_as-Sabah_(cropped).jpg|Public domain|Q26919|15
8d873dce|*TangWenzongAlt.jpg|Public domain|Q9790|15
8e628cc5|HywelabIeuaf_historieofcambria.png|Public domain|Q2253191|20
8ea9a09f|*Ghazi3.jpg|Public domain|Q314784|15
8eda31ec|Karel3_Evreux_(cropped).jpg|Public domain|Q358365|8
8fcbb51a|*Charlottesahi1800.JPG|Public domain|Q261809|15
905b3423|*Manfred_Sizilien_Manfredi_Sicilia_De_Arte_Venandi_cum_Avibus_-_dated_MSS_1258-1266.png|CC BY-SA 4.0|Q164889|15
90970ffc|Naser_al-Din_Shah_Qajar,_close_up,_with_slight_smile_by_Nadar.jpg|Public domain|Q159416|15
92117617|Mahmud_Shah_(2).jpg|CC BY-SA 4.0|Q3277857|c
92299032|Portrait_of_Lorenzo_de'_Medici_il_Vecchio.jpg|Public domain|Q932292|15
9275fefe|Theodor,_Pfalzgraf_von_Sulzbach_Hz_von_Bayern.jpg|Public domain|Q63534|15
946bba4c|*Herzog_Leopold_III._Babenberg.jpg|Public domain|Q349086|20
9487b763|Surendra_Bikram_Shah.jpg|Public domain|Q2523476|20
948bf5dc|Danloux_-_Charles_Ferdinand_d'Artois_(1778-1820),_duc_de_Berry.jpg|Public domain|Q464657|15
95f38e31|Wilhelmine_Marie_princess_of_Danmark_(1808-1891)_by_Christian_Albrecht_Jensen_(restored_version).jpg|Public domain|Q265249|15
97f11595|Kurfüstin_Elisabeth_Auguste_am_Spinett.jpg|Public domain|Q272476|15
98562bc3|Francesco_medici_rubens.jpg|Public domain|Q299675|0
987ad1f5|Retrato-de-Amadeo-I-M-Hebert-Fot-Madrid_(1).jpg|CC BY 4.0|Q32432|15
99cfbdac|*Maria_Franziska_of_the_Palatinate-Sulzabch,_countess_of_Zweibrücken-Birkenfeld.jpg|Public domain|Q268896|15
9b222ea5|Huizong.jpg|Public domain|Q7486|15
9b67b8fd|Ritratto_di_Amedeo_VIII_-_Google_Art_Project_(cropped).jpg|Public domain|Q312636|8
9b78c578|Portrait_of_Sultan_Mehmed_III._Kitâb-î_zubdet-ettewârîkh,_Karbala,_1595_(Badische_Landesbibliothek,_Cod._Rastatt_201).jpg|Public domain|Q171465|8
9babcb73|Tsunyaoshi.jpg|Public domain|Q313745|20
9d016e63|Henri_d'Orléans,_Duc_D'Aumale,_Studio_of_Franz-Xaver_Winterhalter.jpg|Public domain|Q712502|15
9d7f7c9d|*Erik_plovpenning.jpg|Public domain|Q350226|0
a06a73b7|*Archduchess_Elisabeth_Amalie_of_Austria,_Princess_of_Liechtenstein.JPG|Public domain|Q254613|8
a10da2ba|Trojden_Książę_Czerski.jpg|Public domain|Q2593286|20
a11fdb1f|繡像三國演義續編_惠賈皇后.jpg|Public domain|Q712318|15
a1227e02|Vuk_Branković.jpg|Public domain|Q376360|c
a14df6df|Princess_Christina_of_the_Netherlands_1968.jpg|CC BY-SA 3.0 nl|Q435324|15
a15abf57|Maria_Spanò_-_Ritratto_di_Francesco_II_delle_Due_Sicilie.jpg|Public domain|Q206223|15
a1d1a434|Haakon_in_2025_(cropped).jpg|CC BY 4.0|Q165241|15
a2006b61|Yaroslav_I_the_Wise_-_fresco_of_the_Novospassky_Monastery.png|CC BY-SA 4.0|Q188943|0
a229b45f|Richard_Lauchert_-_Fürst_Karl_Anton_von_Hohenzollern-Sigmaringen_(1811–1885).jpg|Public domain|Q58012|8
a30a73af|*Tangxuanzong.jpg|Public domain|Q9825|15
a339a78e|Crown_Prince_Asfaw_Wossen.jpg|Public domain|Q470528|15
a3b5fd46|Robert_d'Orléans_duc_de_Chartres_(Recueil_Portraits_de_membres_de_(...)_btv1b84329330_23.jpg|Public domain|Q502885|15
a44ddfd7|Oliver_Mark_-_Otto_Habsburg-Lothringen,_Pöcking_2006.jpg|CC BY-SA 4.0|Q76343|15
a642f353|Tennō_Kōkō.jpg|Public domain|Q440518|15
a6463f97|Vaenius_-_Alexander_Farnese.png|Public domain|Q312903|15
a64eb7d5|Ritratto_del_beato_Amedeo_IX_di_Savoia.png|Public domain|Q373236|15
a66b091a|*Marfa_Sobakina.JPG|CC BY-SA 3.0|Q151609|8
a6757017|Artaxerxes_III_of_Persia.jpg|CC BY-SA 3.0|Q192867|15
a68923dc|Alonso_Sánchez_Coello_-_Infant_Don_Carlos_of_Spain_-_Google_Art_Project.jpg|Public domain|Q159817|0
a6d5f4da|*Nikiphoros_Phokas.jpg|Public domain|Q41625|8
aace91c2|HonoriusIIMonaco-1-.jpg|Public domain|Q474802|15
aaf1b3ff|Postkarte1902_-_Prinz_Mirko_von_Montenegro.jpg|Public domain|Q661861|c
ab6f5fa5|*Herzog_Leopold_V._Babenberg.jpg|Public domain|Q319713|20
ac06de1e|Moshoeshoe_II_van_Lesotho.jpg|CC BY-SA 3.0 nl|Q544951|15
ac0f6f8a|*Georgiy_Nikolaevich,_Duke_of_Leuchtenberg.jpg|Public domain|Q4257584|0
ac141afe|149_-_John_III_Doukas_Vatatzes_(Mutinensis_-_color).png|Public domain|Q37072|15
ac3a2097|*Zewditu_Empress.PNG|Public domain|Q148524|15
ac7d2d3f|Muhammad_I_Granada_cropped_CSM_185_(187).jpg|Public domain|Q510879|15
ac80866f|Alexandra_Petrovna_of_Oldenburg._Grand_Duchess_of_Russia.jpg|Public domain|Q58001|15
acb3e847|Alice_de_Battenberg.jpg|Public domain|Q116062|15
ad248eec|Ritratto_di_Amedeo_V_di_Savoia.png|Public domain|Q451989|15
adbbfd7c|Charlottebrabantinaofnassau.jpg|Public domain|Q459423|15
ae11a514|*William2Sicily.jpg|Public domain|Q367387|20
ae8ac6a9|*Henry_XVI_of_Bavaria.jpg|Public domain|Q62216|15
af83cf49|Titulyarnik_-_Vasily_Vasiliyevich.jpg|Public domain|Q210359|15
b0f51325|Star_Lore_Of_All_Ages_(1911),_0579,_Berenice.png|Public domain|Q466696|15
b0facf69|*Theodosius1cng11100822obverse.jpg|CC BY-SA 2.5|Q46696|c
b161abd7|King_Mohammed_VI_(cropped).jpg|CC BY 2.0|Q57553|15
b1c5b481|Louisemecklenburgdenmark.jpg|Public domain|Q57669|15
b1cb283f|Clementi_-_Charles_Emmanuel_III_in_coronation_robes,_Palazzo_Madama_(1).jpg|Public domain|Q312670|15
b1f3cca4|*In_the_Court_of_Abu_Saʿid,_folio_from_a_manuscript_of_Nigaristan,_Iran,_probably_Shiraz,_dated_1573-74_(Abu_Saʿid_detail).jpg|Public domain|Q335301|8
b2807021|David_von_Krafft_-_Porträt_der_Prinzessin_Hedwig_Sophia_von_Schweden,_Herzogin_von_Holstein-Gottorf.jpg|Public domain|Q420706|15
b37e10ce|Albert,_Joseph_-_König_Ludwig_II._von_Bayern_(1845-1886)_(Zeno_Fotografie).jpg|Public domain|Q44039|15
b3d0a535|Portrait_der_Pfalzgräfin_Auguste_Wilhelmine_von_Pfalz-Zweibrücken_(1765-1796).jpg|Public domain|Q234249|15
b47837b7|*Ярослав_Мудрый_и_Ингигерд_Транковского.jpg|Public domain|Q2332287|15
b64e6dfb|Ziemowit_I_Duke_of_Mazovia.PNG|Public domain|Q2701734|15
b658594c|Andrea_Mantegna_-_King_Matthias_Corvinus_of_Hungary.jpg|Public domain|Q188634|15
b66e4589|Sultan_Mehmed_VI_of_the_Ottoman_Empire.jpg|Public domain|Q162543|15
b81f7ff8|1st_Duke_of_Genoa.jpg|Public domain|Q459441|8
b8df005e|Circa_1845_portrait_of_Prince_August_of_Saxe-Coburg_and_Gotha_by_Winterhalter_(Versailles)2.jpg|Public domain|Q651457|8
b8fc96cd|Cherif_Muleÿ-Arxid,_PA07431.jpg|Public domain|Q303729|15
b90f5a99|*사도세자.jpg|Public domain|Q492998|8
b916cc90|Friedrich_Dürck_-_Prinzessin_Theodolinde_von_Leuchtenberg.jpg|Public domain|Q62261|15
b9323ffa|Charles_of_France,_Duke_of_Berry_wearing_the_sash_of_the_order_of_the_Holy_Spirit_(18th_century,_Nicolas_de_Largillière)_.jpg|Public domain|Q317929|15
b94a1745|EmperorSuleiman.jpg|Public domain|Q8474|20
b9f5a22d|Amerling_-_Fürst_Alois_II._von_Liechtenstein_(1796–1858)_im_Ornat_des_Ordens_vom_Goldenen_Vlies.png|Public domain|Q506521|8
ba471bbc|*Radu_I.jpg|Public domain|Q597429|0
bb2ceff8|King_Max_I_Joseph_in_Coronation_Robe.jpg|Public domain|Q44319|15
bbf70094|El_papa_Clemente_VII,_por_Sebastiano_del_Piombo.jpg|Public domain|Q83159|15
bbfa580b|Tommaso_Manzuoli,_called_Maso_da_San_Friano_(1531–1571)_-_Ottavio_Farnese_(1525-86),_2nd_Duke_of_Parma_and_Piacenza_-_CC446_-_Cobbe_Collection.jpg|Public domain|Q442497|15
bc139f8a|Ming_Wuzong.jpg|Public domain|Q10007|15
bc166481|Brooklyn_Museum_-_Tupac_Yupanqui,_Eleventh_Inca,_1_of_14_Portraits_of_Inca_Kings_-_overall.jpg|Public domain|Q311415|20
bc21aeb9|Prince_Claus_of_the_Netherlands_1986.jpg|CC0|Q159609|15
bc82232b|Bezzuoli,_Giuseppe_-_Ritratto_di_Maria_Antonietta_di_Borbone,_granduchessa_di_Toscana,_1836_(Firenze,_Galleria_d'arte_moderna).jpg|Public domain|Q235674|15
bce84c9a|Auguste_von_Österreich.jpg|Public domain|Q253796|15
bfbc556e|*Chatillon_Anna_arcrekonstrukció.jpg|Public domain|Q86846|15
c0bf73d3|August_d.J..jpg|Public domain|Q61963|15
c0c08e96|Fragment_of_an_altarpiece,_thought_to_depict_Johan_I,_count_palatine_of_Simmern.jpg|Public domain|Q67199|15
c10b357d|Honoré_III,_Prince_of_Monaco_by_Jean_Baptiste_van_Loo.jpg|Public domain|Q673897|15
c11e84c4|Koningsdag_Emmen_2024_04_(cropped).jpg|CC BY 4.0|Q1076063|15
c13da2b1|Herzog_Georgs_des_Reichen_von_Paul_Gertner.jpg|Public domain|Q64254|15
c153f240|*Malcolm_II_of_Scotland.jpg|Public domain|Q332136|15
c1669bd6|Abel_af_Danmark.JPG|CC BY-SA 3.0|Q27932|15
c2161757|Leszek_Czarny_(76844125)_(cropped).jpg|Public domain|Q53994|15
c2744b96|Valdemar_Sejr_(kongefrisen).jpg|CC BY 3.0|Q157799|15
c44e8481|King_Nicholas_of_Montenegro_(1911).jpg|Public domain|Q283255|15
c537d9b2|ThomasWoodstock.jpg|Public domain|Q432771|20
c61aa744|Peter_of_Coimbra_(St._Vincent_Panels).jpg|Public domain|Q552417|15
c732b597|Portrait_assis_de_l'empereur_Ming_Xianzong.jpg|Public domain|Q9991|15
c732d411|Louise-Marie-Thérèse_de_Bourbon,_Princesse_de_France)_-_Luigi_Rossi_dis_dal_vero_;_Léon-Noël_litog_LCCN2006676677.jpg|Public domain|Q236566|15
c74a7b87|Nawaf_Al-Ahmad_Al-Jaber_Al-Sabah_(cropped).jpg|CC BY 2.0|Q641805|20
c7520c66|TangXianzong.jpg|Public domain|Q9761|15
c98dc477|Portrait_of_Miguel_I_of_Braganza.jpg|Public domain|Q310790|15
c9deb849|Portrait_of_a_Woman,_Jan_Anthonisz._van_Ravesteyn_(1617).jpg|Public domain|Q447766|20
caa4ed0b|Ludvika_Karalina_Radzivił._Людвіка_Караліна_Радзівіл_(1681).jpg|Public domain|Q274353|15
caeadcd8|Prinsesse_Astrid_-_no-nb_digifoto_20160111_00009_bldsa_pk_kgl0077_(cropped).jpg|Public domain|Q270685|15
caf5671a|Emperor_Sutoku2.jpg|Public domain|Q349287|20
cb45c24b|Ferdinand_Schmutzer_-_Franz_Ferdinand_von_Österreich-Este,_um_1914.jpg|Public domain|Q43063|15
cb563f38|IV._Mustafa_(cropped).jpg|Public domain|Q199830|15
cbb2bc49|Ritratto_del_Conte_d'Aquila.2.jpg|Public domain|Q2720659|15
cd8f4fe1|Ulugh_Beg,_Timurid_painting_1425-50.jpg|Public domain|Q486088|15
cea9855a|*Louis-Joseph,_Dauphin_de_France_-_École_française.jpg|Public domain|Q473506|15
cf59cae5|Louis_de_France_1276-1319.JPG|Public domain|Q352940|15
cf858166|*Rous_Roll_-_Edward,_Prince_of_Wales.jpg|Public domain|Q436676|8
cf87d333|Maria_Adelaide.jpg|Public domain|Q231856|15
cfbdfba6|*Adalbert_der_Siegreiche.jpg|Public domain|Q75692|20
d0610f4f|Bust_of_Shapur_II_the_Great_in_the_Metropolitan_Museum_of_Art.jpg|CC0|Q234860|15
d1559260|Christian_Ernst_Brandenburg-Bayreuth_um_1685_001.JPG|Public domain|Q538128|15
d156f2bd|Rycheza_Lotarynska_(274975).jpg|Public domain|Q269619|15
d1a02d9d|Hanfstaengl,_Franz_-_Königin_Marie_von_Bayern_(1825-1889)_(Zeno_Fotografie).jpg|Public domain|Q234237|15
d21536bd|Princess_Charlotte_of_Wales_by_Dawe_(1817).jpg|Public domain|Q132440|15
d22a4f35|Wilhelm_I._in_Uniform_Ölgemälde.jpg|CC BY-SA 4.0|Q63584|15
d35db6fc|QaboosBinSaidAlSaid.jpg|Public domain|Q57331|15
d5e11d62|Gustav_of_Sweden_(1799)_c_1830.jpg|Public domain|Q472635|15
d73a0781|Coin_of_Tvrtko_II.jpg|Public domain|Q965696|c
d73df912|Christian_I._von_Pfalz-Birkenfeld-Bischweiler.jpeg|Public domain|Q657550|15
d7803f0f|Carlos_María_Isidro_de_Borbón,_por_Vicente_López.jpg|Public domain|Q343621|15
d81a1e6e|Przemysl_II_(76843358)_(cropped).jpg|Public domain|Q54017|15
d81ce1b0|Caroline_Bonaparte_(1782-1839)_(A).jpg|Public domain|Q152782|15
d83f372d|*Fuad_II_of_Egypt_1952.jpg|Public domain|Q311796|20
d8a54c67|Richter,_Franz_Ferdinand_-_Official_portrait_of_Gian_Gastone_de'_Medici_in_grand_ducal_robes.jpg|Public domain|Q256580|15
db5d4cee|Prince_James_Francis_Edward_Stuart_by_Alexis_Simon_Belle.jpg|Public domain|Q211681|15
ddbc82a2|D._Dinis_-_Compendio_de_crónicas_de_reyes_(Biblioteca_Nacional_de_España).png|Public domain|Q212890|8
de195fe7|Clementi_-_Polyxena_of_Hesse-Rotenburg,_Queen_of_Sardinia_-_Venaria.jpg|Public domain|Q262518|15
dea8be65|Catalina_Vasa.JPG|Public domain|Q2073728|8
df334881|*Sophie_Beatrice_of_France1.jpg|Public domain|Q1897565|15
df51266a|Louis_Auguste_François_Aumont_-_Dronning_Caroline_Amalie_fra_Danmark.jpg|Public domain|Q57845|8
dfacc6cd|Erik_Emune_Ribe.JPG|Public domain|Q365085|15
dfd38bea|Magnus_of_Sweden_(1542)_c_1580.jpg|Public domain|Q950278|15
e16532e2|Anonymous_Photographer_-_Photograph_of_Alice_of_Bourbon-Parma,_Grand_Duchess_of_Tuscany.jpg|Public domain|Q238470|15
e16fd3c8|CharlesIIIofSaboy-byJeanClouet.jpg|Public domain|Q444189|15
e17b80ef|*Magnus_Barefoot,_The_Viking_-_geograph.org.uk_-_741722.jpg|CC BY-SA 2.0|Q311996|15
e18ee7ea|Mozaffar_ad-Din_Shah_Qajar.jpg|Public domain|Q467021|15
e23e5175|*A_portrait_of_Agha_Muhammad_Khan,_Persia,_Qajar,_dated_1795.jpg|Public domain|Q324974|15
e268c95a|*Marie_karel2_(cropped,_five_daughters).jpg|Public domain|Q241350|15
e34953ca|*Princess_Aiko_(cropped).jpg|CC BY 4.0|Q743509|15
e3afe90b|Louis_Tocqué_-_Friedrich_Michael_von_Zweibrücken.jpg|Public domain|Q61780|15
e47a9c23|Roberto_il_Guiscardo_Costantino.jpg|CC BY-SA 3.0|Q640793|c
e4f2aaa8|Maria_Theresa,_Queen_Dowager_of_the_Two_Sicilies_(cropped).jpg|Public domain|Q234045|8
e7758921|Sima_Shao_(Emperor_Ming_of_Jin).png|Public domain|Q7393|15
e8c5cded|Assassination_of_Ismail_I_of_Granada_by_Muhammad_ibn_Ismail,_1325.png|Public domain|Q563129|15
e9613daa|*Herzog_Leopold_II._Babenberg.jpg|Public domain|Q304409|20
ea2c9081|*Knjaz_Danilo_Petrović,_talbotipija_Anastasa_Jovanovića_1852_-_1853._godine_(1).jpg|CC BY-SA 4.0|Q1262875|15
ea8998c6|*Kralj_Stjepan_II._Danica,_1940.jpg|Public domain|Q1060057|15
eb2de662|Siria_(damasco),_califfo_hisham,_dirhem_omayyade,_724-743.JPG|CC BY-SA 3.0|Q128332|20
eb3f4198|*Đorđe_Karađorđević_(3x4).jpg|Public domain|Q947641|15
ec89f014|*Charles,_Duke_of_Calabria.jpg|Public domain|Q201737|15
ec8d0db8|Circle_of_Ghulam_Ali_Khan_Portrait_painting_of_Akbar_II_ca_1827_ROM.jpg|Public domain|Q2091579|20
ecc0199c|Stephen_II_(Chronica_Hungarorum).jpg|Public domain|Q82448|15
ecf0c167|Muhammad_Said_Pascha_1855_Nadar.jpg|Public domain|Q366744|15
ed01951b|*Erik_XIV_(1533-1577)_Domenicus_Verwildt.jpg|Public domain|Q52945|8
ede81b4f|*Karl_I._von_Pfalz-Zweibruecken-Birkenfeld.jpg|Public domain|Q66645|15
eef84b46|Bellini,_Gentile_-_Sultan_Mehmet_II.jpg|Public domain|Q34503|15
f01407cc|Marianne,_prinses_der_Nederlanden.jpg|CC BY-SA 4.0|Q253805|15
f03f703d|Prins_Bertil_1934.jpg|Public domain|Q361261|8
f110cd83|Piero_di_Cosimo_de'_Medici.jpg|Public domain|Q299663|15
f11c5885|Firoz_Shah_Taghlak.jpg|Public domain|Q455442|8
f2af0350|Chronicon_Pictum_P121_III._István_koronázása.JPG|Public domain|Q87051|20
f652b240|*Gustav_of_Sweden_(1568)_alleged_portrait_c_1880_by_J._S._Salmson.jpg|Public domain|Q2595418|15
f67bd3a6|Christian_von_Brandenburg-Bayreuth_(aka).jpg|Public domain|Q565577|15
f6eafac5|Robert_Bruce_V_(seal).png|Public domain|Q2526281|c
f8db854b|*Empress_Suiko_painting.png|Public domain|Q298057|8
f915a1af|Hedwig_Elisabeth,_Pfalzgräfin_bei_Rhein_zu_Neuburg_by_Adriaen_van_der_Werff.jpg|Public domain|Q63930|15
f976cbcc|Géza_I.jpg|Public domain|Q82687|20
f9bfef0f|Karađorđe_Petrović,_by_Vladimir_Borovikovsky,_1816.jpg|Public domain|Q315172|15
f9e09fed|Princess_Laurentien_of_the_Netherlands_(cropped).JPG|CC BY-SA 3.0 pl|Q267367|8
f9f30ff5|Bildnis_Johann_Christian_von_Sulzbach_(1700-1733).jpg|CC BY-SA 4.0|Q65947|15
f9f92b66|Friedrichderfromme.jpg|Public domain|Q64548|15
fae09f83|Предположительное_изображение_князя_Святослава_III_(по_версии_А.В._Столетова),_или_Юрия_II_(М.Р._Морозова,_С.А._Карташова).jpg|CC BY-SA 4.0|Q550646|8
fc4e9f7b|Ferdinand_I_of_Portugal_-_Chronique_d'_Angleterre_(Volume_III)_(late_15th_C),_f.201v_-_BL_Royal_MS_14_E_IV_(cropped).png|Public domain|Q108442|15
fdd177aa|*Philibert_II_of_Savoy.jpg|Public domain|Q221263|15
fe6fb459|William,_Duke_of_Brunswick-Lüneburg.jpg|Public domain|Q62481|15
ff53b58b|Bundesarchiv_Bild_102-00061,_Elena_von_Montenegro.jpg|CC BY-SA 3.0 de|Q181530|15$r$, E'\n')) as t(l) where l<>''),
e as (select raw.*, case when left(f,1)='*' then substr(f,2) else f end fn, left(f,1)='*' o from raw),
h as (select e.*, md5(fn) m, (select string_agg(case when c ~ '^[A-Za-z0-9_.~-]$' then c else (select string_agg('%'||lpad(upper(to_hex(get_byte(b,n))),2,'0'),'' order by n) from (select convert_to(c,'UTF8') b) x, generate_series(0,octet_length(convert_to(c,'UTF8'))-1) n) end,'' order by ord) from regexp_split_to_table(fn,'') with ordinality as t(c,ord)) enc from e)
update public.genealogy_members g set photo_url = 'https://upload.wikimedia.org/wikipedia/commons/' || case when h.o then left(h.m,1)||'/'||left(h.m,2)||'/'||h.enc else 'thumb/'||left(h.m,1)||'/'||left(h.m,2)||'/'||h.enc||'/500px-'||h.enc end || '#cadre=' || case when h.k='c' then 'contain' else '50,'||h.k end
from h where left(g.id::text,8)=h.i and g.photo_url is null;
