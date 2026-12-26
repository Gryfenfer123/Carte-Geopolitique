-- arbres_v182 : photos libres, vague 3 bis (Wikipédia/Wikidata, année à ±5 ans ou recherche par nom, relues), déjà cadrées.
-- Ligne = id(8 car.)|fichier Commons (* = original, image plus petite que 500 px)|licence|Wikidata|cadrage (c = image entière, sinon % vertical).
-- Ne remplit que les fiches sans photo. Aucune suppression. Sources : docs/sources/arbres-photos.md.
with raw as (select split_part(l,'|',1) i, split_part(l,'|',2) f, split_part(l,'|',3) lic, split_part(l,'|',4) q, split_part(l,'|',5) k from unnest(string_to_array($r$0049f4b0|Elisabethofnassau.jpg|Public domain|Q443476|15
008ef7cc|Gabbiani,_Giovanni_Gaetano_(attr.)_-_Official_portrait_of_Anna_Maria_Franziska_von_Sachsen-Lauenburg_as_Grand_Duchess_of_Tuscany.jpg|Public domain|Q433395|15
00e0d77e|Khalid_II_of_Saudi_Arabia_portrait.jpg|Public domain|Q208301|15
01d87a50|*YemenAhmad.jpg|Public domain|Q400961|8
0232cd78|*Sancho_VI_de_Navarra_-_Compendio_de_crónicas_de_reyes_(Biblioteca_Nacional_de_España).png|Public domain|Q318258|8
0239e9f8|*Bhutan-Jigme-Wangchuck.jpg|Public domain|Q318177|15
0373f6a9|Berengaria_of_Portugal_cro.png|CC BY-SA 4.0|Q253571|15
039f860f|Koning_van_Lybie_Mohammed_Sayed_el_Idriss,_Bestanddeelnr_905-4130.jpg|CC0|Q116430|15
03d5e693|Cardinal_Ippolito_d’Este,_by_Bartolomeo_Veneto_(1502-1531).jpg|Public domain|Q765798|15
041202f4|*ZhaoShiDuanzong.png|Public domain|Q7501|15
041b1b67|Shah_Ismail_II_hunting._Frontispiece._Isma'il_II_Shahnama._Attributed_to_Ali_Asghar._Qazvin,_1576-77.jpg|Public domain|Q123088|15
042ac223|Prince_Alois_I_von_Liechtenstein,_by_Peter_Eduard_Ströhling.jpg|Public domain|Q452200|15
0742ea74|*Thuwaini_bin_Said.jpg|Public domain|Q888050|15
0791ac01|Sheikh_Haydar_Husayni,_and_Sultan_ʿAli_Safavi_(Brother_of_Ismaʿil_I),_detail._Cemʿ-i_Tārīh,_Museum_of_Ethnography,_Ankara,_No._8457,_fol._17a.jpg|Public domain|Q3119243|15
07b1b9ca|AndrejKaradjordjevic.jpg|CC BY-SA 3.0|Q501446|15
07c0cfa1|Princess_Anna_Maria_of_Saxony_02_(crop).jpg|CC BY-SA 4.0|Q238935|8
0a69853a|Jeanne_d'Aragon_(BM_1871,1209.2124).jpg|Public domain|Q948330|15
0f077568|Portrait_of_D._Maria_II,_Queen_of_Portugal_-_Google_Art_Project.jpg|Public domain|Q221145|15
0f7c69b3|Princesslouiseorange_ofnetherlands.jpg|Public domain|Q2423476|15
0f7d67d7|Giovanna_II.jpg|CC BY-SA 4.0|Q236933|15
107c907f|Edward_Balliol,_King_of_Scotland_seal.png|Public domain|Q471796|c
10a480b8|Леопольд_Фердинанд_Бельгийский.jpg|Public domain|Q690327|20
145db2c1|Emperor_Kotoku.jpg|Public domain|Q317980|15
147883b2|*Robert_Guiscard_(by_Merry-Joseph_Blondel).jpg|Public domain|Q203792|15
167db292|King_of_Navarre_GarciaIV.JPG|Public domain|Q431172|15
1768c948|24-7-26,_Sa_Majesté_le_sultan_Moulai_Youssef_-_btv1b53166526t_(cropped).jpg|Public domain|Q276937|20
183bf9c1|Ernest_Augustus,_Hereditary_Prince_of_Brunswick.jpg|Public domain|Q61079|15
190248c5|*Boris_II.jpg|Public domain|Q441182|15
19723825|Josef_Johann_Adam_v_Liechtenstein.jpg|Public domain|Q693086|15
19816912|*Sun_Jian_Qing_dynasty_illustration.jpg|Public domain|Q334101|15
1995be71|*Bernabò_e_Beatrice_Visconti.jpg|Public domain|Q51089|20
1adc035c|2022_-_Centre_Stage_RC1_5109_(52471937166)_(cropped).jpg|CC BY 2.0|Q200678|15
1b01ac01|*Marie_of_Savoy,_Duchess_of_Milan.png|CC BY-SA 3.0|Q3847632|8
1d12dc56|Ghirlandaio_-_lucreziatornabuoni.jpg|Public domain|Q1113645|15
1e63ace8|Nte-kir-2andras.jpg|CC BY-SA 2.5|Q271104|15
2340da59|*Clouet_Renee_Duchess_of_Ferrara.jpg|Public domain|Q235841|15
25321fcd|*Naruko_Yanagiwara.png|Public domain|Q8193045|15
2537c4ee|Chagatai_Khan.JPG|CC BY-SA 3.0|Q487543|15
25c04be1|*Frederick_IV_of_Naples.jpg|CC BY-SA 3.0|Q264060|20
260a33dd|Prokop_Lucemburský_zajat_bratrancem_Zikmundem_(Česko-moravská_kronika,_1868).png|Public domain|Q474347|c
264bc1c4|DpedroI-brasil-full.jpg|Public domain|Q939|15
26829c4f|*Ludwig_IV._Hans_Wertinger.jpg|Public domain|Q66918|8
26921d84|Al-Muhtadee_Billah_(2023).jpg|Public domain|Q431442|15
27512845|Dost_Mohammad_Khan_of_Afghanistan.jpg|Public domain|Q32027|15
27898321|Franz_Joseph_von_Battenberg.jpg|Public domain|Q61246|8
288d0d4d|Charlotte_Amalie_of_Denmark_-_Nasjonalmuseet.png|Public domain|Q1973462|15
2a06f1e7|G._Dury_-_Portrait_of_Dom_Augusto,_Duke_of_Leuchtenberg_-_Google_Art_Project.jpg|Public domain|Q461630|15
2b6baa10|*William_I_of_Sicily.jpg|Public domain|Q367415|15
2bf0c4e3|Ahmad_bin_Ali_Al_Thani_(1972)_(cropped).jpg|Public domain|Q2827460|0
2c330219|Emperor_Senka.jpg|Public domain|Q329728|15
2c368b8d|Johann_Adam_Andreas_v_Liechtenstein.jpg|Public domain|Q581481|15
2e965584|Bildarchiv_BSB_–_Albrecht_von_Bayern_und_seine_Gemahlin,_Gräfin_Maria_Draskovic_von_Trakostjan_(cropped).jpg|Public domain|Q5177067|8
2eaef7e5|Chronicon_Pictum_P105_Kálmán_és_Álmos_kibékülése_Dömösön.JPG|Public domain|Q250731|20
2ecdedea|*Kong_niels.jpg|Public domain|Q364751|20
2f8c274f|Catherine_de_Foix.jpg|CC0|Q236896|8
30ba3616|AlejandroIDeSerbiaEn1900.jpg|Public domain|Q297547|15
30fd81da|Emperor_Sanjō.jpg|Public domain|Q357231|15
312ad662|*Svend_Estridsen_mønt_a.jpg|Public domain|Q246812|c
33eaa7fd|Amir_Abdur_Rahman_Khan_of_Afghanistan-cropped.jpg|Public domain|Q31649|15
35bb553a|Official_Portrait_of_Sultan_Hamengkubowono_V.jpg|Public domain|Q2581159|8
366ebb9c|Képes_krónika_-_114.oldal_-_II._(Vak)_Béla_uralkodói_díszben.jpg|Public domain|Q82686|20
36e7b5f5|Rusudan_of_Georgia_(Gelati_Monastery).jpg|CC0|Q272443|15
376de58a|Portrait_of_Duchess_Eleonora_de'_Medici.jpg|Public domain|Q1991420|15
389a967c|Johann_Nepomuk_Karl_v_Liechtenstein.jpg|Public domain|Q702668|15
38c6b355|Pashiz_of_Yazid_II,_722-723_AD.jpg|CC BY-SA 2.5|Q314791|c
39c7fc24|Masaccio_-_Medallion_-_WGA14182.jpg|Public domain|Q269826|c
3bafdc8a|Head_Titus_Glyptothek_Munich_338.jpg|Public domain|Q1421|15
3bb8a88a|George_IV_of_Georgia_(portrait_2).jpg|Public domain|Q714595|20
3e99b200|Franz_I_Portrait.jpg|Public domain|Q455890|15
3e9aa62e|*Erik_1._Ejegod.jpg|Public domain|Q318478|20
3ef5ff0e|Ritratto_di_Beatrice_di_Braganza_-_Google_Art_Project_(cropped).jpg|Public domain|Q621453|15
4026ff1b|Portrait_of_Emperor_Peter_II_Alexeyevich_-_Google_Cultural_Institute.jpg|Public domain|Q160227|15
41f5b9f8|*Giovanna_I_di_Napoli_-_Niccolò_di_Tommaso_(1360_circa).jpg|CC BY-SA 3.0|Q235381|20
4334a1a9|Pedro_V,_King_of_Portugal_(1854)_-_Franz_Xaver_Winterhalter.png|Public domain|Q156048|15
4395604b|Illustration_of_Omar_Ali_Saifuddin_II.jpg|Public domain|Q40107|15
43998cc6|Zypern-_Peter_II._-_Münzkabinett,_Berlin_-_5538438.jpg|Public domain|Q546544|c
44a1e863|WLANL_-_koopmanrob_-_Maat-ka-Re_Hatsjepsoet_(RMO).jpg|CC BY-SA 2.0|Q129234|8
454c220f|Cranach_the_Younger_Sophia_Jagiellon.jpg|Public domain|Q455255|15
476ff9f3|Alois_von_und_zu_Liechtenstein.jpg|Public domain|Q78567|8
477cdb51|*Prince_Henry_of_Scotland_1139_692124.jpg|CC BY-SA 3.0|Q719846|c
483b6a2c|Elisabeth_of_Bohemia.png|Public domain|Q254322|15
48b2a0ec|Hojo_Masako.jpg|Public domain|Q463961|20
491d0b27|Herzog_Leopold_I._Babenberg.jpg|Public domain|Q348137|20
49bbf742|Emperor_Go-Kashiwabara.jpg|Public domain|Q349452|15
4b944882|Carl_of_Sweden_(1861)_1929.jpg|Public domain|Q793616|15
4c7a4b31|Ferdinando_Cavalleri_-_Ritratto_di_Maria_Teresa_d’Asburgo-Lorena_Toscana_con_i_figli_Vittorio_Emanuele_e_Ferdinando.jpg|Public domain|Q234568|15
4d221f17|Mathilde_Ludovika,_Countess_of_Trani.jpg|Public domain|Q60516|8
4daa3092|Paolo_Veronese_(Nachfolger)_-_Sultan_Murad_II._-_2237_-_Bavarian_State_Painting_Collections.jpg|Public domain|Q131394|15
4df9fbcd|*Margarete_von_Babenberg.JPG|Public domain|Q253778|8
4e7094fc|Flavia_Domitilla,_daughter_of_Emperor_Vespasian,_from_Rome,_c._AD_69-96,_Ny_Carlsberg_Glyptotek,_Copenhagen_(12949175183).jpg|CC BY-SA 2.0|Q260156|15
4e8e3c31|*Friso_2b.jpg|CC BY-SA 3.0|Q352981|8
4f23604e|144_-_Isaac_II_Angelos_(Mutinensis_-_color).png|Public domain|Q37135|15
5041d7fd|Ashikaga_Yoshimasa.jpg|Public domain|Q447034|20
508c58e4|Ludwig_Doell_-_Porträt_des_Herzogs_August_von_Sachsen-Gotha-Altenburg_(1812).jpg|Public domain|Q62262|15
51f0e47d|*Herzogin_Charlotta_Johanna_von_Sachsen-Saalfeld_-_Veste_Coburg.jpg|Public domain|Q86673|15
56719fce|136_-_Romanos_IV_Diogenes_(Mutinensis_-_color).png|Public domain|Q41834|20
58830e15|*Maria_of_Sweden_(1908)_c_1907.jpg|Public domain|Q235438|15
58edca92|*Illustration_of_the_Safavid_shah_Mohammad_Khodabandeh.jpg|Public domain|Q353091|8
5a494b4a|Miniature_of_Michael_VIII.png|Public domain|Q200033|8
5c0cce7b|Maximilian_Leuchtenberg.jpg|Public domain|Q442284|15
5cdcc8fd|Calif_al_Mahdi_Kairouan_912_CE(png).png|CC0|Q307629|20
5dc94500|Dirhem_of_Al-Hadi,_AH_170.jpg|CC BY-SA 2.5|Q293490|c
5ddf7e11|Antoinette_Amalie_of_Brunswick-Lüneburg,_duchess_of_Brunswick-Wolfenbüttel.jpg|Public domain|Q259725|15
5ee44375|Gold_dinar_of_al-Mansur,_al-Mansuriya,_AH_338.jpg|CC BY-SA 2.5|Q982704|c
5f4e8779|Boleslaw_Smialy_(76848573)_(cropped).jpg|Public domain|Q53440|15
60ef275f|*Cleopatra-III-at-Kom-Ombo.jpg|CC BY-SA 3.0|Q40003|8
62edc692|*Champassak-Kham-Souk.jpg|Public domain|Q1740509|15
6360dcd6|Edouard-II-Farnese-pere-dElisabeth.jpg|CC BY-SA 4.0|Q964936|15
65fdf014|HerodtheGreat2.jpg|Public domain|Q51672|20
6734c7fd|AlexanderNevskyTitul.jpg|Public domain|Q174044|15
67d76c43|Juchi_Khan.JPG|CC BY-SA 3.0|Q186581|15
6954d8be|*Skylitzes.George_I_of_Georgia_(Basil_II_vs_Georgians-2).jpg|Public domain|Q560244|15
69a6e43d|Charles_of_Luxembourg_1964,_Bestanddeelnr_916-0758.jpg|CC0|Q1124323|8
69c5dfeb|Stieler_Archduchess_1832.jpg|Public domain|Q57653|15
69de4325|Augustus_of_Prima_Porta_(inv._2290).jpg|CC BY-SA 4.0|Q1405|8
69f8e934|Emperor_Suzaku.jpg|Public domain|Q361019|15
6b313c8b|*Thomas_Aquinas_and_the_king_of_Cyprus.jpg|Public domain|Q878554|20
6ba14820|Albert_of_Sweden_effigy_2010.jpg|Public domain|Q167250|15
6c2d7388|*Pedro2_marie.jpg|Public domain|Q268731|20
6da7b938|*Empress_Menen_Asfaw_with_Crown.jpg|Public domain|Q913749|15
716152f7|*Giovanna_I_di_Napoli_e_Andrea_d'Ungheria_-_Bibbia_angioina_(particolare).jpg|CC0|Q501504|20
7174394a|*Elizabeth_of_Bosnia_1383.jpg|Public domain|Q231166|20
7210ef6c|Sratsimir_of_Bulgaria.jpg|CC BY-SA 4.0|Q556835|15
73d1ae8d|Anton_Einsle_-_Maria_Anna_Carolina_Pia,_Prinzessin_von_Savoyen.jpg|Public domain|Q170182|15
74020134|Christoph_Bernhard_Francke_-_Herzog_Anton_Ulrich_von_Braunschweig_(1633-1714).jpg|Public domain|Q61213|15
741386c7|Emperor_reizei.jpg|Public domain|Q374125|15
74e6ef51|*MariaofBrabant.jpg|Public domain|Q230906|15
75b05532|III.László.jpg|Public domain|Q86932|15
76007a97|*Stefan_Lazarevic.jpg|Public domain|Q336531|15
766dcced|Empress_Jito_by_Katsukawa_Shunsho.png|Public domain|Q232026|15
785a34f9|Jeremi_Wiśniowiecki.jpg|Public domain|Q963002|20
787f4c3c|Ptolemy_II_MAN_Napoli_Inv5600.jpg|CC BY 2.5|Q39576|15
78cd4f03|Pierre_Goudreaux_-_Elisabeth_Auguste_Sofie_of_Neuburg.png|Public domain|Q65713|20
79fd79b5|Andrea_Mantegna_056_detail.jpg|Public domain|Q64222|15
7cf5a589|*Tang_Daizong.jpg|Public domain|Q9753|15
7e28df95|*AlzbetaKumanska_kralovna.jpg|Public domain|Q265467|20
7e93e8ac|Empress_Genshō_Tsubosaka-dera.jpg|Public domain|Q235343|20
7f1aa5df|*Elvira_Alfonsez.jpg|CC BY-SA 4.0|Q272111|20
802b54af|Shah_Abbas_II.jpg|CC BY 2.0|Q287081|c
812d20d7|Shah-Zaman-Khan.jpg|Public domain|Q145401|15
8172df7c|Erik_Menved_(Sankt_Bendts_Kirke).jpg|CC BY 3.0|Q359601|15
82129dfa|Sultan_Ahmad_Tajuddin_Akhazul_Khairi_Waddien.jpg|Public domain|Q40111|15
838e7650|Abderrahman_Ben_Hicham.jpg|Public domain|Q508848|15
84c84410|Bildnis_des_Pfalzgrafen_Wolfgang_von_Zweibrücken-Neuburg.jpg|Public domain|Q63775|15
84f2ab55|Portrait_of_Pierfrancesco_de'_Medici_il_Vecchio_(by_Cristofano_dell'Altissimo).jpg|Public domain|Q256359|15
85d72a3e|Unknown_Artist_-_Iouri_II_de_Vladimir.jpg|CC BY-SA 4.0|Q547869|15
86c8074e|Alexander_Severus_Musei_Capitolini_MC471.jpg|Public domain|Q1769|15
8756d660|*OLdřich.jpg|Public domain|Q454577|20
8802af10|Emperor_Kammu_large.jpg|Public domain|Q314846|15
88ce1e7e|*Habibullah.jpg|Public domain|Q334869|15
8d001eb5|*Prinsessan_Eugénie_daguerrotypi_restaurerad.JPG|Public domain|Q526915|15
8ea66eb9|Emperor_Go-Nara.jpg|Public domain|Q349467|20
8eb035db|Statue_of_Oda_Nobuhide_at_Banshō-ji.jpg|Public domain|Q1153962|20
930bcb4f|Danilo,_Crown_Prince_of_Montenegro_(1911).jpg|Public domain|Q721995|8
93cd2aac|*Maria_Teresa_of_Savoy_by_Bernero.jpeg|Public domain|Q242865|15
95214df0|Hans_Holbein_the_Younger_-_Portrait_of_a_Lady,_perhaps_Katherine_Howard_(Royal_Collection).JPG|Public domain|Q188926|20
958f4f9f|*Visconti,_Luchino_(12.._1349).jpg|Public domain|Q195825|15
9596fd33|Gold_dinar_of_al-Zahir_li-I'zaz_Din_Allah,_AH_416.jpg|CC BY-SA 2.5|Q1740272|c
95bd52f4|Sui_Yangdi_Tang.jpg|Public domain|Q7419|8
962d50b2|*Princess_Wilhelmina_Ernestine_of_Denmark.jpg|Public domain|Q241196|20
976e2f0b|Louise_Juliana_van_oranje.jpg|Public domain|Q265243|15
991cc390|Head_of_a_Ptolemy_-_Getty_Museum_(83.AA.330).jpg|CC0|Q3340|15
9a6f97a1|Stefano_Visconti.jpg|Public domain|Q1120971|c
9b62b7f6|*Lancelet_Volders_-_Portrait_of_Maria_Louise,_princess_of_Hessen-Kassel.JPG|Public domain|Q62593|8
9df5a377|*Wilhelm-Georg-Friedrich-Oranien.jpg|Public domain|Q316076|15
9e1203a6|Princess_Ragnhild.jpg|CC BY-SA 4.0|Q235236|15
9ff1e551|*Adolf_I._von_Schleswig-Holstein-Gottorf.jpg|Public domain|Q60211|15
a127df16|*Regina_Margareta_(cropped).jpg|CC BY-SA 4.0|Q663875|15
a1c2fc8c|Reiterbildnis_des_Fürsten_Emanuel_von_Liechtenstein_(1700–1771).jpg|Public domain|Q3052915|20
a2a3a712|George_Plantagenet,_Duke_of_Clarence.jpg|Public domain|Q356173|15
a3b37039|Retrato_D._Joao_(Henri-François_Riesener).jpg|Public domain|Q676301|15
a4786cce|Ritratto_di_Umberto_III_il_beato_-_Google_Art_Project.jpg|Public domain|Q664561|0
a5f32fe9|*Aleksandra_Karadjordjevic.jpg|CC BY-SA 3.0|Q167423|15
a6d496bd|1845_Wilhelm.JPG|Public domain|Q66130|15
a7048bf4|Giacomo_II_di_Cipro_(1439-1473).png|Public domain|Q878977|20
a7285580|Henry_IV_of_Silesia_(89921214).jpg|Public domain|Q53447|15
a9281f7a|*Le_sultan_marocain_Chérif_ben_Ali.png|CC BY-SA 4.0|Q3050987|20
ab2a9cb8|Gerrit_van_Honthorst_(c.1590-1592-1656)_-_Princess_Mary_Henrietta_(1631–1660),_Princess_Royal,_Princess_of_Orange_-_493052_-_National_Trust.jpg|Public domain|Q236930|15
ab4675ee|Portret_van_Willem_I,_graaf_van_Nassau-Dillenburg.jpg|CC0|Q688471|15
abdd7027|Gertrude_of_Austria,_duchess_of_Bohemia.jpg|Public domain|Q2243803|15
abe219c2|Amir-Muhammad-Afzal-Khan.jpg|Public domain|Q268600|15
ac169a15|Rainha_D._Urraca_-_Rei_D._Afonso_II_2.jpg|Public domain|Q236990|15
ac472375|Carl_II_of_Sweden,_Carl_I_of_Norway.jpg|Public domain|Q310433|15
aca08788|Portrait_de_Louis,_duc_d'Orléans_(Bgw19_0712).jpg|Public domain|Q363992|15
acabe6e7|Septimius_Severus_Glyptothek_Munich_357.jpg|Public domain|Q1442|15
ace83db1|Képes_krónika_-_138.oldal_-_Károly_Róbert_király.jpg|Public domain|Q213061|15
addc4169|GoldBezantHughIOfCyprus1205-1218.jpg|CC BY-SA 4.0|Q552405|20
ade2efd9|King_Rama_II_of_Siam_(Naphalai)_Portrait.jpg|Public domain|Q319675|15
ae053ea5|Emperor_Daigo.jpg|Public domain|Q329753|8
ae269912|Képes_krónika_-_127.oldal_-_V._István_koronázása.jpg|Public domain|Q237076|8
ae55af42|King_Lulach_of_Scotland.png|CC0|Q117633|0
b06b959c|HusseinJordanien.jpg|Public domain|Q146906|15
b125b30e|Elżbieta_Łokietkówna_z_dziećmi.JPG|Public domain|Q242825|20
b1a85658|Juliane_v_Braunschweig-Wolfenbüttel_Residenzmuseum_Celle.JPG|Public domain|Q57637|15
b20237a8|First_Umayyad_gold_dinar,_Caliph_Abd_al-Malik,_695_CE.jpg|Public domain|Q36788|c
b270132d|*Stauffer_-_Adelheid_von_Anhalt.jpg|Public domain|Q266195|8
b2c6ad62|Karl_Friedrich_of_Saxe-Weimar-Eisenach.jpg|Public domain|Q60631|15
b38eba3b|Rares.jpg|CC BY-SA 3.0|Q249558|20
b3b7f90c|*Piece_Agrippa_I.jpg|CC BY-SA 3.0|Q298636|20
b594e2c4|Trémissis_de_Sigebert_II_frappé_à_Viviers_(Ardèche).png|Public domain|Q316888|c
b59daa60|Vytautas_dydysis.jpg|Public domain|Q218186|15
b5d7c420|*Princess_Maria_Clotilde_of_Savoy.jpg|Public domain|Q923098|15
b644d79b|Stanisław_II_August_Poniatowski_in_coronation_clothes.PNG|Public domain|Q54019|15
b6706767|F._Martorelli_-_Ritratto_di_Ferdinando_II.jpg|Public domain|Q332717|15
b681cbc3|*Visconti,_Azzone.jpg|Public domain|Q511928|15
b68e21d4|Pulzone,_Scipione_-_Cristina_di_Lorena,_granduchessa_di_Toscana_-_1590.jpg|Public domain|Q257579|15
b68fcf36|*Marketa_pecet.jpg|Public domain|Q70590|15
b87cf92a|Margareta_Leijonhufvud.jpg|Public domain|Q239443|8
b915a25d|Portrait_of_Duke_Vincenzo_I_Gonzaga_with_the_Collar_of_the_Order_of_the_Redeemer.png|Public domain|Q452580|15
b92a749b|Boleslaw_IV_Kedzierzawy_(76848902)_(cropped).jpg|Public domain|Q53442|15
b9c17442|Fürstin_Franziska_von_Liechtenstein_(1813–1881).jpg|Public domain|Q433689|15
b9cb5eac|Jan_Zygmunt_Zapolya.jpg|Public domain|Q313396|15
bb9cb492|*Jana2Navarra_hlava.jpg|Public domain|Q230031|20
bbc0fa82|*Francesco_II_Gonzaga.jpg|Public domain|Q715191|15
bbd673a6|Hossein_Qoli_Khan_Qajar_Portrait.jpg|Public domain|Q3141002|8
bc331b50|RobertNeapol_Martini,_Simone.jpg|Public domain|Q290720|8
bc586678|Margaret_of_Connaught.png|Public domain|Q158173|15
bde4904c|Jadwiga_by_Bacciarelli.jpg|Public domain|Q53449|15
bed3a4e0|*Simeon_Dumny.jpg|Public domain|Q297102|15
bf539724|Harun_Al-Rashid_and_the_World_of_the_Thousand_and_One_Nights.jpg|Public domain|Q131002|8
c0fe8e66|Prince_Henry_of_Holland.jpg|Public domain|Q503991|15
c2eba8a9|NHMB-Anthrolopogical-reconstruction-of-the-head-of-Tsar-Kaloyan-by-Prof.Yordan-Yordanov.jpg|CC BY-SA 3.0|Q294439|15
c45cf3d7|A_portrait_of_Cheoljong.jpg|Public domain|Q482850|15
c4651f24|*Henry_II_of_Bavaria_and_his_wife.jpg|Public domain|Q254389|8
c4958146|Sophia_of_Minsk,_portrait_bust_(1855).jpg|Public domain|Q2026887|15
c4bf45b3|*Theresa_of_Portugal_(1080-1130)_mini.jpg|Public domain|Q237987|0
c4cdb47d|Yolande_of_Aragon.jpg|CC BY-SA 3.0|Q235174|8
c50e171f|Balami_-_Tarikhnama_-_Abu'l-'Abbas_al-Saffah_is_proclaimed_the_first_'Abbasid_Caliph_(cropped).jpg|Public domain|Q252087|c
c5f0446b|*Waldemar_of_Sweden_(1240s)_bust_2009_Skara_(2).jpg|Public domain|Q357200|8
c6ed5e6a|Rainier_III_(JFKWHP-KN-C17888,_cropped).jpg|Public domain|Q185025|15
c7175bc4|*Ferdinand-Saxe-Coburg-Kohary.jpg|Public domain|Q63000|20
c71cce09|*KonstancieAragonska_Uhry.jpg|Public domain|Q234253|15
c7351f07|*Maria_Voichita_Wallachia.jpg|Public domain|Q4281659|15
c75e9e3b|*Boleslaw_Pobożny.jpeg|Public domain|Q2452949|15
c8128982|*1910_Princess_Dagmar_of_Denmark_(1890-1961).jpg|Public domain|Q972656|15
c82f84ad|*Prince_Jean_of_Luxembourg_(1971).jpg|CC0|Q2188802|15
c953e913|Yazdgardiii.jpg|CC BY-SA 3.0|Q208463|c
ca1dfd26|Peter_Nicolai_Arbo-Håkon_den_gode_og_bøndene_ved_blotet_på_Mære.jpg|Public domain|Q314477|c
ca1e4e2b|Tiziano_-_Federico_II_Gonzaga_(1529).jpg|Public domain|Q932200|15
cad96bb4|Sultan_Hassanal_Bolkiah_-_53857993945.jpg|CC BY-SA 2.0|Q57327|15
cafb51c8|*Eliška_Pomořanská.jpg|Public domain|Q266519|8
cb3e65af|Konrad_I_mazowiecki_(275073).jpg|Public domain|Q53460|15
cb46b5d5|Charlene,_Princess_of_Monaco-6.jpg|CC BY-SA 3.0|Q208466|15
cb8a3583|Brzetysław_II.jpg|Public domain|Q251752|15
cc28cf9b|Emperor_Reigen.jpg|Public domain|Q313808|20
cc31b7ba|*Eryk_I_Pomorski_Darłowo.jpg|CC BY 2.5 pl|Q161958|20
cd42b052|Official_Portrait_of_Sultan_Hamengkubowono_IV.jpg|Public domain|Q2012278|8
cd933915|Bassin_au_nom_d'Hugues_de_Lusignan,_roi_de_Chypre_et_aux_armes_des_Ibelin_et_de_Jérusalem_-_Musée_du_Louvre_Arts_de_l'Islam_MAO_101.jpg|CC0|Q712809|c
ce881189|*Agnes_of_Austria,queen_of_Hungary.jpg|Public domain|Q272413|15
cfaef95f|Bohemond_I_of_Antioch_(by_Blondel).jpg|Public domain|Q220806|15
d00c84b0|Herzogin_Helena_Gemahlin_Leopolds_V..PNG|Public domain|Q5068474|8
d3782636|Grand_Duchess_Anastasia_Nikolaevna_of_Russia_(born_Princess_Stana_Petrović-Njegoš).jpg|Public domain|Q235583|8
d4baa6f1|*8-_Rainha_D._Inês_-_A_Morta.jpg|Public domain|Q234022|15
d50d4549|Skirgajła._Скіргайла_(A._Guagnini,_1578).jpg|Public domain|Q992978|20
d54c92e1|Toespraak_van_internationaal_jurist_dr_Prins_Wolf_Heinrich_van_Hannover_(Duitse,_Bestanddeelnr_909-8084.jpg|CC0|Q6529315|15
d6793496|Inconnu_d'après_J.-M._Nattier,_Portrait_de_Pierre_Ier_(musée_de_l’Ermitage).jpg|Public domain|Q8479|15
d6eb4cf6|Ferdinando_I_Napoli.JPG|CC BY-SA 3.0|Q437838|20
d6ed24e3|Henryk_Pobozny.jpg|Public domain|Q53446|20
d74bc2e8|*Ota3_Thurocsi.jpg|Public domain|Q57323|20
d9dc312e|Magnussonnenes_saga_4_-_G._Munthe.jpg|Public domain|Q313005|c
da0571a0|Andrea_Mantegna_057.jpg|Public domain|Q969770|15
dc650c90|Vjera_Petrović_Njegoš.jpg|Public domain|Q16083598|15
dcaeed5f|*Emperor_Kōnin.jpg|CC BY-SA 4.0|Q958662|20
df4c7a36|Heungseon_Daewongun_Portrait.jpg|Public domain|Q469432|15
df6fc598|Alexander,_Prince_of_Orange_(cropped).jpg|Public domain|Q1938760|15
df98882b|Hunyadi_János_-_Nemzeti_Múzeum.jpg|Public domain|Q242688|8
e0ab3c72|Egyptian_-_Intaglio_Portrait_of_Cleopatra_II_-_Walters_421319.jpg|Public domain|Q40247|20
e185b883|*AlzbetaLuc.jpg|Public domain|Q167401|15
e22e32dd|Princess_Theresa_of_Bavaria.jpg|Public domain|Q68918|15
e25bcf2d|Justus_Sustermans_-_Portrait_of_Vincenzo_II_Gonzaga_-_WGA21973.jpg|Public domain|Q2142124|8
e3c62b63|Dirham_of_Marwan_II_ibn_Muhammad,_AH_127-132.jpg|CC BY-SA 2.5|Q128371|c
e45584dc|Mu'izz_al-Din_Muhammad._AH_599-602_AD_1171-1206.jpg|CC BY-SA 3.0|Q1647182|c
e502bf27|Vad-0321_052_Konrad_von_Schwaben.jpg|Public domain|Q664749|0
e5f62908|*Conradmazovia_and_Agafia.jpeg|Public domain|Q2975930|0
e69e4dd3|Василий_II_и_Константин_VIII_убеждают_Анну_выйти_за_Владимира.jpg|CC BY-SA 4.0|Q2042216|c
e700712f|*Pir_Muhammad_b._Jahangir,_in_Timur_Feasts_at_the_Occasion_of_the_Marriage_of_His_Grandsons._Habib_al-siyar,_1579-1580_(Arthur_M._Sackler_Gallery,_S86.0047).jpg|Public domain|Q3389106|8
e88ab996|Suleiman_I_of_Persia,_by_Ali_Culi_Jabbadar_(1670).jpg|Public domain|Q210704|8
e9bbf6db|Portrait_of_King_Teimuraz_II_of_Kakheti.jpg|CC0|Q1993853|15
e9d2bdea|Gegeen_Khan.png|Public domain|Q8549|15
eb834158|King_David_VII_Ulugh.jpg|Public domain|Q887093|8
ecf2c72b|Coin_of_Ahmad_Qavurt,_minted_in_Jiroft.jpg|CC BY-SA 2.5|Q870223|c
edf4ea64|*King_Stefan_Uroš_I_with_his_son_Stefan_Dragutin.jpg|Public domain|Q73810|15
ee3d8009|Prince_Baudouin_(1869-1891)-nb-crop.jpg|Public domain|Q635716|15
ee400799|Ritratto_di_gentildonna_(Madeleine_de_la_Tour_d'Auvergne_?)_-_Uffizi.jpg|Public domain|Q272509|15
ef9c7b74|Michael-Asen-Kastoria.jpg|Public domain|Q518598|15
f14ab534|Oeystein.jpg|CC BY 2.5|Q314595|8
f359e4fe|*MatyldaBoulogne.jpg|Public domain|Q257001|15
f44ba8c4|Emperor_Saga_large.jpg|Public domain|Q316654|15
f5fd1f0c|Flemish_School_-_Carl_Philip_of_Sweden.jpg|Public domain|Q938013|8
f66e6467|364_Col·legi_de_Sant_Jaume_i_Sant_Maties_(Tortosa),_Jaume_I_i_Violant_d'Hongria.JPG|CC BY-SA 3.0|Q51779|c
f7cf6b93|Prins_Eugen,_Svenskt_porträttgalleri.jpg|Public domain|Q327758|15
f9265945|*Magnustorquatus.jpg|Public domain|Q657947|c
f9388ba3|Duke_Eric_saves_Saint_Bridget's_mother,_Johannes_Rosenrod_1437.jpg|Public domain|Q547911|20
fa89a476|Armorial_de_Gilles_Le_Bouvier_-_BNF_Fr._4985_f_119v_-_Gaston_IV_de_Foix-Bearn.jpg|Public domain|Q372977|15
fad1fef7|Marceli_Krajewski_-_Anna_Cylejska.jpg|Public domain|Q258360|15
fccfb9dc|Emperor_Murakami.jpg|Public domain|Q374015|8
fcd2c9c5|Leopold,_Prinz_von_Neapel-Sizilien.jpg|Public domain|Q768366|15
fcf034b9|Grzymislawa1.jpg|Public domain|Q3331104|15$r$, E'\n')) as t(l) where l<>''),
e as (select raw.*, case when left(f,1)='*' then substr(f,2) else f end fn, left(f,1)='*' o from raw),
h as (select e.*, md5(fn) m, (select string_agg(case when c ~ '^[A-Za-z0-9_.~-]$' then c else (select string_agg('%'||lpad(upper(to_hex(get_byte(b,n))),2,'0'),'' order by n) from (select convert_to(c,'UTF8') b) x, generate_series(0,octet_length(convert_to(c,'UTF8'))-1) n) end,'' order by ord) from regexp_split_to_table(fn,'') with ordinality as t(c,ord)) enc from e)
update public.genealogy_members g set photo_url = 'https://upload.wikimedia.org/wikipedia/commons/' || case when h.o then left(h.m,1)||'/'||left(h.m,2)||'/'||h.enc else 'thumb/'||left(h.m,1)||'/'||left(h.m,2)||'/'||h.enc||'/500px-'||h.enc end || '#cadre=' || case when h.k='c' then 'contain' else '50,'||h.k end
from h where left(g.id::text,8)=h.i and g.photo_url is null;
