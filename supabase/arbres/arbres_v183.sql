-- arbres_v183 : photos libres, vague 4 (Wikidata : nom + année à ±5 ans, ou nom exact + dynastie/titre pour les fiches sans année ; relues), déjà cadrées.
-- Ligne = id(8 car.)|fichier Commons (* = original, image plus petite que 500 px)|licence|Wikidata|cadrage (c = image entière, sinon % vertical).
-- Ne remplit que les fiches sans photo. Aucune suppression. Sources : docs/sources/arbres-photos.md.
with raw as (select split_part(l,'|',1) i, split_part(l,'|',2) f, split_part(l,'|',3) lic, split_part(l,'|',4) q, split_part(l,'|',5) k from unnest(string_to_array($r$04fb43b3|Emperor_Kenzō.jpg|Public domain|Q360966|15
0515333d|Seleuco_I_Nicatore.JPG|CC BY-SA 2.0 it|Q184176|15
062d2ec2|P1080702_Louvre_Agrippa_Postumus_MND1961_rwk.JPG|CC BY 3.0|Q325906|15
080f94fe|Equestrian_miniature_painting_of_Razia_Sultana,_circa_18th_century.jpg|Public domain|Q465076|15
0963db0d|Sweartgar_I_of_Sweden_relief_2009_Heda_Ödeshög_(crop).jpg|Public domain|Q357435|20
0a7a4c78|*AmaliaSaBaRo.JPG|Public domain|Q452976|8
0af31369|Mahmud_II.jpg|Public domain|Q174791|15
0af4b732|*Emperor_Richū.jpg|Public domain|Q329704|20
0af7d790|Mikhail_Yaroslavich_of_Tverskoy_and_Xenia_before_Christ.png|CC BY-SA 4.0|Q380373|15
0bd2f9fc|*AnezkaMeranie_1263.jpg|Public domain|Q74788|0
0cc944f8|Head_of_Ahmose_I_MET_DP140854.jpg|CC0|Q7222|15
0daddf1b|*Sophie_of_Pomerania_Duchess_of_Brunswick_Lun.jpg|Public domain|Q6301142|15
1015791d|*Queen_Min-oval_portrait.jpg|Public domain|Q464503|15
113f0ab3|Bedd_y_Dywysoges_Elizabeth_Ferrers,_gwraig_Dafydd_ap_Gruffudd_03.jpg|CC BY-SA 4.0|Q592561|15
1461633a|YuanEmperorAlbumTughTemurPortrait.jpg|Public domain|Q8655|15
14b8e74c|*Sorkhagtani_bekhi.jpg|Public domain|Q271016|8
1780f750|Portrait_Head_of_Julia_Titi,_front_-_Getty_Museum_(58.AA.1).jpg|CC0|Q239314|20
17d68feb|Ostia_antica-09.jpg|CC BY 2.0|Q260258|15
1a5046e9|*Kong_Haakon_VI_Magnusson_PI_XVII_1.jpg|Public domain|Q313015|15
1a7199f4|Axayacatl.jpg|Public domain|Q351751|15
1afd008f|-1140_Ahmes-Nefertari_anagoria.JPG|CC BY 3.0|Q239626|8
1bd1304a|Billon_Jital_of_Khusrau_Malik_(Ghaznavid_empire),_struck_in_Lahore.jpg|CC BY-SA 4.0|Q140973|20
1d8f0127|Drottning_Blanka,_målning_av_Albert_Edelfelt_från_1877.jpg|Public domain|Q242598|15
1e09858f|YuanEmperorAlbumIrinchinbalPortrait.jpg|Public domain|Q8664|15
222a3cc7|*Dinar_of_al-Wathiq,_AH_227-232.jpg|CC BY-SA 2.5|Q284585|c
237f60e7|*Itzcoatl.jpg|Public domain|Q318072|0
243e12da|*Emperor_Samprati_Maurya.jpg|CC BY-SA 4.0|Q12455672|20
24c676c6|Timur_reconstruction03.jpg|CC BY-SA 3.0|Q8462|15
24dacdc4|*Stefanradoslav.jpg|Public domain|Q355911|15
24f135d0|Antoninus_Pius_Glyptothek_Munich_337_cropped.jpg|Public domain|Q1429|15
25e261a7|Antiochus_IV_Epiphanes_-_Altes_Museum_-_Berlin_-_Germany_2017.jpg|CC BY-SA 4.0|Q3356|15
27608745|Moctezuma_Mendoza.jpg|Public domain|Q141791|8
27ff14a3|*درهم_أموي_سنة_101هـ.jpg|Public domain|Q298403|c
290c83b2|MansurISamanidPaintingHistoryofIran.jpg|Public domain|Q2717231|c
2989a941|*Sarah-Theodora_of_Bulgaria.jpg|Public domain|Q2915643|0
29b7c014|Gabbiani,_Giovanni_Gaetano_(attr.)_-_Official_portrait_of_Cosimo_III_de'_Medici_as_Grand_Duke_of_Tuscany.jpg|Public domain|Q47292|15
2acdce61|*Gisele_de_Bourgogne.jpg|Public domain|Q623188|8
2b8dc265|Madame_de_Montespan_Pierre_Mignard_Studio.JPG|Public domain|Q230982|15
2c0726f0|C.G._Pilo_-_Portrait_of_Frederik_V_in_Anointment_Robe_-_Google_Art_Project.jpg|Public domain|Q156187|8
2cb15bf5|Ahmet_II.jpg|Public domain|Q199660|15
2d2dd727|*Portrait_of_Mumtaz_Mahal_(Arjumand_Banu_Begum).jpg|Public domain|Q231693|15
2d410458|Marguerite_of_france.jpg|Public domain|Q235480|15
2f877346|III._Ahmet.jpg|Public domain|Q199482|15
2fe75e77|Portrait_of_Seidou_Njimoluh_Njoya.jpg|Public domain|Q1740601|15
303f3172|Miniature_of_Andronikos_II.png|CC BY-SA 4.0|Q37067|8
315f0c13|Toghon_Temur.png|Public domain|Q8666|15
3166e4d4|*Marie_of_Brabant_(1278–1338).png|Public domain|Q32408|20
346b40ee|Ghaznavid_coin_citing_the_Samanid_ruler_Mansur_II_as_overlord.jpg|CC BY-SA 3.0|Q3178975|c
34c736b5|Vazul_da_Hungria.png|Public domain|Q462947|20
34f5f0bd|Liu_Kan.jpg|Public domain|Q7244|20
35ca6a39|Darius_III_of_Persia.jpg|Public domain|Q102865|15
35efa46f|Ippolito_de'_Medici.jpg|Public domain|Q378185|15
3637516f|*Tizoc.jpg|Public domain|Q336816|15
36883efb|Algirdas_kunigaikštis.jpg|Public domain|Q336754|20
379782c2|Ptolomeo_III.JPG|CC BY-SA 3.0|Q39602|15
37be3c5f|Hagia_Eudokia.jpg|Public domain|Q229307|15
38a89622|58_I_Amenhotep_I.jpg|CC BY-SA 2.5|Q157966|8
3951bb06|*Romanos_et_Eudoxie_(cropped2).JPG|CC BY-SA 3.0|Q41847|15
3c93e701|Emperor_Monmu_portrait.png|Public domain|Q357246|20
3ccb3f4a|*Ol-Øys-Sig_8.png|Public domain|Q350385|20
3d20e6eb|Rome_Agrippina_Minor.jpg|CC0|Q154732|15
3e3d18e8|Antiochus_v.jpg|CC BY-SA 3.0|Q298628|c
3fa88d2c|*Flemish_School_-_Lille_-_Philip_II,_Duke_of_Burgundy.jpg|Public domain|Q298892|15
3fcb50fe|Khalili_Collection_Islamic_Art_av_107.jpg|CC BY-SA 3.0 igo|Q61056|c
405eb31c|*Aristobulus_II.jpg|Public domain|Q359679|20
4075d6d2|*Half_Stavraton_John_VII.jpg|Public domain|Q37074|c
414a8326|Ras_Mäkonnen_(Wäldä-Mika'él)_(1852-1906).jpg|Public domain|Q2564998|15
41d8c65f|*Elisabeth_von_Brandenburg_1510-1558.jpg|Public domain|Q542899|15
41dab037|Sadije_Toptani.jpg|Public domain|Q3300254|15
426071c6|Mustafa_I_portrait.jpg|CC BY-SA 4.0|Q174798|8
42a4cec3|Prince_Oscar,_Duke_of_Skåne_2023.jpg|CC BY-SA 4.0|Q22997937|15
430b2a40|Head_Berenike_II_Glyptothek_Munich.jpg|Public domain|Q40010|15
436989cb|*Salome_Alexandra.jpg|Public domain|Q266591|20
439dd911|朝鲜太宗御真.jpg|Public domain|Q14304|8
442d8814|Krum33.jpg|Public domain|Q192104|15
4437c522|Chandragupt_maurya_Birla_mandir_6_dec_2009_(31)_(cropped).JPG|Public domain|Q188541|15
443aed46|*Eleonora_Dorothea_of_Anhalt-Dessau_duchess_of_Saxe-Weimar1.JPG|Public domain|Q456864|20
45ab789d|Knud_den_Sjettes_segl.png|Public domain|Q359596|c
47d9c703|Wilhelm_I_Nassau_by_Vladimir_Hau_1838_(cropped).jpg|Public domain|Q705120|20
487ed0a7|Giovanni_Medici_by_Mina_Fiesole_(casting_in_Pushkin_museum)_01_by_shakko.jpg|CC BY-SA 3.0|Q981561|15
4d093e2e|*Beatrice_d'Este,_Queen_of_Hungary.jpg|Public domain|Q269315|20
4d484653|Contemporary_portrait_of_Shah_Rukh,_painted_in_his_lifetime_in_1435-36,_by_commission_of_his_son_Ibrahim_Sultan.jpg|Public domain|Q553204|20
4fb4c33e|*AlexanderI.jpg|Public domain|Q297657|c
51a7fbf3|King_Zog_I.jpg|Public domain|Q60699|15
527bd60c|*Wife_of_Tumanba_Khan.jpg|Public domain|Q234805|8
56de5db5|*Biruta.JPG|Public domain|Q2371160|20
58648c90|Christina_Louise_of_Oettingen-Oettingen.jpg|Public domain|Q61264|15
5b8d91d9|Coin_of_Perdikkas_III._365-359_BCE.jpg|Public domain|Q318466|c
5cd937c2|Gold_coin_of_the_Samanid_ruler_Abd_al-Malik_I,_minted_at_Nishapur_in_955_or_956.jpg|CC BY-SA 3.0|Q2670959|c
5dbefe08|II._Mustafa.jpg|Public domain|Q199659|15
5e07b8f6|*Emperor_Yuan_of_Han2.jpg|Public domain|Q7232|15
5e45fc23|Gwynedd.830.jpg|CC BY-SA 3.0|Q886414|20
5e818510|Philaret.jpg|Public domain|Q547759|15
5fe7da82|Gnaeus_Domitius_Ahenobarbus_(Konsul_32).jpg|CC BY-SA 4.0|Q351503|20
60654d74|Coin_of_the_Samanid_ruler_Nuh_I,_minted_at_Nishapur_in_948_or_949.jpg|CC BY-SA 3.0|Q2717238|c
613758c4|*Antiochos_II_Theos_portrait.jpg|CC BY-SA 2.5|Q222930|20
6247fa62|Romanus1.jpg|CC0|Q41646|c
645b0578|Annasophiereventlow.jpg|Public domain|Q237745|15
654380a2|Feodora_of_Saxe-Meiningen,_grand_duchess_of_Saxe-Weimar-Eisenach.jpg|Public domain|Q66639|15
658920f6|*Orekidai_seinei.png|Public domain|Q357273|20
666d47aa|Rogier_van_der_Weyden_(workshop_of)_-_Portrait_of_Isabella_of_Portugal.jpg|Public domain|Q466268|15
669aac19|Tsarina_as_nun_-_parsuna.jpg|Public domain|Q151623|15
66e4d1f9|*Ahmed_Ben_Gallini.JPG|Public domain|Q977010|8
685a937d|Portrait_of_Muhammad_XII_of_Granada,_17th_century.jpg|Public domain|Q312763|15
6929441f|*Aristobulus-I.jpg|Public domain|Q335124|20
69fcafcd|*Markgraefin_Adelhaid.JPG|Public domain|Q1885480|15
6c0802d5|*Marcian_RIC_X_510_(obverse).jpg|CC BY-SA 2.5|Q178004|c
6dccf8a4|Slimane_of_Morocco_-_Al-Alam,_V_3,_P_228.jpg|Public domain|Q1355038|20
6dfa9c87|Königin_Karoline_von_Bayern.jpg|Public domain|Q170195|15
6e843258|Caroline_gibert_cl_lg.JPG|Public domain|Q444983|15
6f721d86|Chronicon_Pictum_P037_Szent_István_születése.JPG|Public domain|Q264134|8
71c7c081|Árpád_Ráckeve.JPG|Public domain|Q210207|15
71ca6eb5|IbrahimGhaznavidCoin.jpg|CC BY-SA 3.0|Q141055|c
72e522c8|*Giovanni_V_di_Bisanzio_monete.jpg|Public domain|Q37070|c
73f19b1f|Julia_mammea01_pushkin.jpg|CC BY 3.0|Q235090|15
74d91cf2|Фрагмент_Маламир_831-836.jpg|CC BY-SA 4.0|Q462772|8
75956b3e|Josepha_Sophie_v_Liechtenstein.jpg|Public domain|Q445851|15
75981043|*Konstancie_Uherska_Porta_Coeli.jpg|CC0|Q240860|15
75b2e468|Coin_of_the_Ghaznavid_amir_Sabuktigin,_citing_the_Samanid_amir_Nuh_II_as_his_overlord._Date_unknown,_minted_at_Ghazna.jpg|Public domain|Q32853|c
7757ff58|أمير_المؤمنين_أبي_خالد_يزيد_بن_معاوية_الأموي.png|CC BY-SA 4.0|Q217442|20
78dc3230|*Moncef_bey.jpg|Public domain|Q496706|15
797bd2c4|Jean_II_Le_Bon_-_BnF_-_Musée_du_Louvre_Peinures_RF_2490.jpg|Public domain|Q169992|8
798d544b|Traianus_Glyptothek_Munich_336.jpg|Public domain|Q1425|15
7a05e6b2|*MatyldaSavoy.jpg|Public domain|Q2153473|15
7c421be3|*Charlotte_Amalie_of_Saxe-Meiningen.jpg|Public domain|Q63603|15
7da602bb|*Jelena_Šubić.PNG|Public domain|Q751780|15
7e33a8e0|*Gjon_II_Kastrioti.jpg|Public domain|Q980195|15
7eeb0730|Recueil._Portraits_de_Jeanne_d'Aragon,_femme_du_vice-roi_Ascanio_Colonna_(XVIe_s.)_-_btv1b103352986.jpg|Public domain|Q1077646|15
7ff8e15d|*BeatrixProvensalska.jpg|Public domain|Q126531|8
804c9b10|Qeen_Marie_of_Hanover_and_her_daughter_Mary_by_Wilhelm_von_Kaulbach.jpg|Public domain|Q61452|15
8182b1a3|Emperor_Kinmei.jpg|Public domain|Q329792|15
82828df6|Palazzo_Reale_di_Napoli_-_Carlo_I_d'Angiò.jpg|CC BY-SA 2.5|Q203829|15
83beb51f|*Khutughtu_Khan_Kusala.jpg|CC BY-SA 4.0|Q8659|8
84018d73|*Cuitlahuac2.jpg|Public domain|Q315628|15
84d8fe06|*DemetriusII.jpg|Public domain|Q309719|c
862c91eb|*Bona_Lucemburská.png|Public domain|Q235487|15
87050386|YuanEmperorAlbumAyurbarvadaBuyantuPortrait.jpg|Public domain|Q8540|15
87ac2cd5|Carl_Gustav_of_Sweden_(1782-1783).jpg|Public domain|Q26720405|15
881f06ef|Portrait_of_Wonjong.jpg|Public domain|Q492990|0
887f4cee|*Mingyi_Nyo.jpg|CC BY-SA 3.0|Q1396459|20
8ba9ea6a|King_Faisal_bin_Abdulaziz.jpg|Public domain|Q217167|15
8bd739ed|NasrIISamanidCoinHistoryofIran.jpg|CC BY-SA 3.0|Q693686|c
8bfcd898|Portrait_of_Princess_Maria_Leopoldine_von_Liechtenstein,_née_Countess_von_Sternberg_(1733-1809).jpg|CC BY-SA 4.0|Q274521|8
8c24ea19|*Crop_Cunedda_from_File_History_of_the_Kings.jpg|CC BY-SA 4.0|Q2487300|8
8c755fd3|*Tennō_Yūryaku_detail.jpg|Public domain|Q357235|15
8d70d834|Arcadius_Istanbul_Museum.PNG|CC BY-SA 4.0|Q159369|8
8d94a368|Nofretete_Neues_Museum.jpg|CC BY-SA 3.0|Q40930|15
8f864222|HaakonMargreteHaakon268.jpg|Public domain|Q438646|20
9073a14a|TuthmosisIII.JPG|Public domain|Q157899|15
9131bd2e|*Valdemar_Birgersson.JPG|Public domain|Q1369581|20
92290c04|Alexander_I_(Alba)_i.JPG|Public domain|Q60843|20
940d22f6|Alexander_III_and_Ollamh_Rígh.JPG|Public domain|Q211109|20
9423204a|PrinsAlexanderderNederlanden1818.jpg|Public domain|Q2201566|15
95d18171|Emperor_Buretsu.jpg|Public domain|Q334644|15
9646ccee|Emperor_Ingyō.jpg|Public domain|Q349258|15
9a7d79b7|Herzogin_Theodora_Gemahlin_Leopolds_VI..PNG|Public domain|Q291880|15
9b163e34|Ingeborg_Magnusdatter_af_Sverige_(Ringsted).jpg|CC BY 3.0|Q1883688|15
9ff77bce|Retrato_del_príncipe_Baltasar_Carlos,_by_Martínez_del_Mazo.jpg|Public domain|Q552232|15
a0123866|(Toulouse)_Livie_Musée_Saint-Raymond_Ra_340.jpg|Public domain|Q469701|15
a0a835c5|*Hormidziv.jpg|CC BY-SA 3.0|Q315902|c
a2271b95|*KatharinaSaxony.jpg|Public domain|Q431376|15
a3309e34|I42_1karshapana_Maurya_Bindusara_MACW4165_1ar_(8486583162).jpg|CC BY 2.0|Q315526|c
a34acdd1|Bengt_Birgersson.JPG|Public domain|Q817212|20
a3afdd04|*Aelia_Eudoxia,_wife_of_Arcadius.png|Public domain|Q232981|15
a4ce6bc7|CawdallonabIeuaf_historieofcambria.png|Public domain|Q2178315|20
a68e4485|*Isabella_of_Bourbon_Flemish_School_Hospice_Comtesse.jpg|Public domain|Q466300|15
a79b748a|Seljuk_Sultan_Tugrul_Bey_sitting_on_his_throne._Topkapı_Sarayı_Müzesi_1653-3_(304_B).jpg|Public domain|Q144565|15
aa27450e|*Alexander_the_good.jpg|CC0|Q435994|20
aab34ef2|Portrait_assis_de_l'empereur_Ming_Xuanzong.jpg|Public domain|Q9977|15
ad17990f|Smbat_I_of_Armenia_fresco_at_Ateni_Sioni.jpg|CC BY-SA 4.0|Q2299858|15
aea4d6bf|路允迪面见高丽仁宗.jpg|CC BY 4.0|Q493874|20
aedc2bfa|*Karl_Sverkerssons_sigill.jpg|Public domain|Q315055|c
aef0019f|Emperor_Ankō.jpg|Public domain|Q361010|20
afbdc73f|*Flemish_School_-_Lille_-_Margaret_of_Bavaria.jpg|Public domain|Q271914|15
b0785320|Jean-Paul_Laurens_-_The_Byzantine_Emperor_Honorius_-_1880.jpg|Public domain|Q159798|15
b0e457c7|Roman_Emperor_Basil_I.png|CC0|Q41592|8
b192b919|Aimon_Yolanda.jpg|Public domain|Q4013809|c
b1c0d98f|*Catherine.0.arpad-1-.jpg|Public domain|Q842650|15
b24c6da6|Britannicus-Louvre.jpg|CC BY 2.0|Q313115|c
b4feb0b9|*Margaret_of_Geneva.png|Public domain|Q2359709|20
b5beebc9|*Friedrich_V._1378.png|Public domain|Q63886|20
b60b57e2|8091_-_Roma_-_Ara_Pacis_-_Lucio_Cesare_-_Foto_Giovanni_Dall'Orto_-_28-Mar-2008.jpg|Public domain|Q313735|8
b77b3cfa|Agnes_von_Österreich,_Gemahlin_Steffan_von_Hungern_(1151-1182).png|Public domain|Q80879|15
b890fb38|Muhammad_IV_al-Hadi_(1905).jpg|No restrictions|Q2551816|15
b91542c6|Jadwiga_Śląska.jpg|Public domain|Q434662|8
b920e777|Demetrius_I.png|CC BY-SA 3.0|Q296304|20
b92d3713|Hirohito_in_dress_uniform_(cropped).jpg|Public domain|Q34479|15
ba967f1a|Vasily_I_and_Sofia_Vitovtovna_-_sakkos_of_Metropolitan_Photius.jpg|CC BY-SA 4.0|Q2498514|20
bbf1df8c|(Venice)_Portrait_of_Tommasina_Morosini_-_Museo_Correr.jpg|Public domain|Q725891|20
bd0ee1fc|Eric_of_Sweden_(1251)_effigy_2009.jpg|Public domain|Q3486875|15
bed0f6f7|*Ivan_Alexander_with_Michael_Asen_IV_(coin).jpg|Public domain|Q3292310|c
c091ec22|Perge_-_Julia_Soemias_2.jpg|CC BY-SA 3.0|Q232380|15
c0d1d21e|*MargareteSachsenLüneburg.JPG|Public domain|Q527324|15
c0fcc188|Kleopatra-VII.-Altes-Museum-Berlin1.jpg|Public domain|Q635|15
c114f332|Cleopatra_Selene_II.jpg|CC BY-SA 4.0|Q40058|15
c2581fba|清_佚名_《清太祖天命皇帝朝服像》.jpg|Public domain|Q311189|8
c307c9b0|Jacob_Jacobsz_de_Wet_II_(Haarlem_1641-2_-_Amsterdam_1697)_-_Macbeth,_King_of_Scotland_(1043-60)_-_RCIN_403309_-_Royal_Collection.jpg|Public domain|Q244403|20
c39e67f9|Eduard_Ströhling_-_Fürstin_Karoline_von_Liechtenstein_(1768–1831)_geb._Gräfin_von_Manderscheidt-Blankenheim.jpg|Public domain|Q334615|15
c482d8c6|Abu_Bakr_Abu_Yahya_Marinid_gold_coin.jpg|CC BY-SA 4.0|Q335461|c
c4e5f951|*Aeropos_II._398-395-4_BCE.jpg|Public domain|Q346476|c
c5a69aab|Portrait_Caliph_Abdulmecid_II.jpg|Public domain|Q203768|15
c5aef3a6|Bust_of_Elagabalus_-_Palazzo_Nuovo_-_Musei_Capitolini_-_Rome_2016_(2).jpg|CC BY-SA 4.0|Q1762|15
c824615b|Carol_I_of_Romania_edited.jpg|Public domain|Q57146|15
ca01447f|*Kong_Haakon_Haakonsson_PI_III_1.jpg|Public domain|Q316039|20
ca51aa82|*Trpimir_II._Jurkić.png|Public domain|Q942280|15
cb95d341|Gold-Münze_Ardaschir_I_Sassaniden.jpg|Public domain|Q371319|c
cfcd2a61|Louis_I,_Koning_van_Portugal_(1838_-_1889)_(1).jpg|Public domain|Q156175|15
d1b27d13|Uzun_Hasan_on_horse,_1460s–1470s,_Aq_Qoyunlu_ruler_Uzun_Hasa_hunting_(detail).jpg|Public domain|Q374468|15
d1c3f032|Feodor_III_of_Russia.jpg|Public domain|Q184868|15
d1fcf9e8|Mustafa3.jpg|Public domain|Q199484|15
d210c812|Vespasian_-_Vatikanische_Museen.jpg|CC BY-SA 4.0|Q1419|15
d3202a37|Armorial_de_Gilles_le_Bouvier_BNF_Fr4985_f74.jpg|Public domain|Q447535|15
d328203e|*Loza_Nemanjica_Decani_d_3_2.jpg|Public domain|Q661663|20
d3afd589|*Ingiburga_of_Sweden_(1210s)_seal_1905.jpg|Public domain|Q467512|c
d4fbac19|Emperor_Hanzei.jpg|Public domain|Q329769|15
d5fa4dd2|*S.paleolog_reconstruction03.JPG|CC BY-SA 3.0|Q234944|8
d66fbdfb|Ahuitzotl.jpg|Public domain|Q351758|15
d6b79db2|*Ladislav.jpg|Public domain|Q354918|15
d7102346|Gregorius_the_Great_or_Giric_of_Scotland.jpg|Public domain|Q139139|20
d81941e9|Ramses_II_British_Museum.jpg|CC BY-SA 3.0|Q1523|15
d823ed07|*Sultan_Husayn_of_Persia.jpg|Public domain|Q446965|15
d9bbceb1|*Anna_Dandolo_death.jpg|Public domain|Q468663|c
dc0ad3f1|Anna_lithuania_(682447).jpg|Public domain|Q252763|20
dc24670b|Abu_'Inaniya.jpg|Public domain|Q336990|c
dc2eaa1e|*Jingtai.jpg|Public domain|Q9988|15
dced1082|*Haakon_Magnussens_segl-013.jpg|Public domain|Q313153|20
de5d3754|*Denar_VladislavII_2.jpg|CC BY 3.0|Q367578|c
de62011a|(Venice)_Portrait_of_Agrippine_Major_in_National_archeologic_museum.jpg|Public domain|Q229413|8
e39385b1|Ismail_Ibn_Sharif.jpg|Public domain|Q276938|8
e6ed6a59|Pierre_Mignard_-_Françoise_d'Aubigné,_marquise_de_Maintenon_(1694).jpg|Public domain|Q230670|15
e7557023|Philip_the_good.jpg|Public domain|Q239337|15
e8224264|*Portrait_Cao_Zhi.jpg|Public domain|Q698890|8
eba37784|Azuma_nishiki_chuya_kurabe,_Nintoku_tenno_(detail).jpg|Public domain|Q313119|8
ebe11dea|Woman_from_Severan_dinasty_(casting_in_Pushkin_museum)_01_by_shakko.jpg|CC BY 3.0|Q231258|15
f0557681|Tigran_Mets.jpg|Public domain|Q201303|20
f0b7c909|PrincesaMirkoDeMontenegro--belgradewhitecit00amesrich.jpg|Public domain|Q130119|15
f11886d1|*Tolui_Khan.jpg|Public domain|Q7517|15
f1713bbb|Head_of_Marcus_Cocceius_Nerva_in_Museo_Nazionale_Romano.jpg|CC BY-SA 4.0|Q1424|20
f3237645|Commodo_vestito_da_Ercole_ai_Musei_Capitolini.jpg|CC BY-SA 4.0|Q1434|8
f33790e3|明愍帝朱由检.jpg|Public domain|Q10069|0
f3414b87|KingCanute_and_EarlUlf.jpg|Public domain|Q1710670|15
f34fc30f|Elsa,_Princess_of_Liechtenstein_postcard_(cropped).jpg|Public domain|Q449185|15
f48360b3|Messalina_from_Rome_Louvre_Ma1224_n3.jpg|Public domain|Q229871|15
f488cc99|GD-EG-Caire-Musée061.JPG|CC BY-SA 2.5|Q81794|15
f4c058c3|*Laotian_King_Zakarine.jpg|Public domain|Q772678|15
f5f17bd0|Gojong_of_the_Korean_Empire_02.jpg|Public domain|Q257425|15
f616c94e|*Magdalena_von_Jüloch-Kleve-Berg.jpg|Public domain|Q138155|15
f64e0ae9|Peter-nicolai-arbo-gudtorm-sindre.jpg|Public domain|Q504932|c
f77df0f3|Umar_Shaikh,_in_The_Rulers_of_the_Mughal_Dynasty_from_Babur_to_Awrangzeb,_with_their_Ancestor_Timur_MSS_874,_India,_circa_1707–12._Khalili_Collection.jpg|Public domain|Q3351845|8
f8591703|Rainha_D._Beatriz_de_Castela_I.jpg|Public domain|Q236970|15
f86d2316|Pen_Llywelyn_ab_Iorwerth,_Castell_Degannwy.png|CC BY-SA 4.0|Q467685|15
f8cf8661|Ritratto_di_Adelaide_di_Susa_moglie_di_Oddone_-_Google_Art_Project_(cropped).jpg|Public domain|Q275998|8
f9f39d38|King_Abdullah_portrait.jpg|CC BY-SA 2.0|Q57464|20
fcb9f3c1|*Margaret_of_Bar.jpg|Public domain|Q1911611|15
fce27cde|Titian_-_Portrait_of_a_Woman_(La_Sultana_Rossa).jpg|Public domain|Q255809|15
fd96c722|Sultan_Abdülmecid_-_Google_Art_Project.jpg|Public domain|Q174772|15
fe38c392|Zhou_gong.jpg|Public domain|Q468747|8
feb67048|Catherine_of_Sweden_(1244)_effigy_1905.jpg|Public domain|Q2721477|15
febefba8|*Abydos_sethi.jpg|CC BY-SA 3.0|Q157918|8
fee87e98|*Naceur_Bey.jpg|Public domain|Q2551383|8
fef58161|Emperor_Ninken.jpg|Public domain|Q357266|15
ff5d5182|Ping_Sien_Si_-_046_Bo_yi_kao_(15947992030).jpg|CC BY 2.0|Q2923034|8
ff8be811|Hormidzii.jpg|CC BY-SA 3.0|Q313599|c$r$, E'\n')) as t(l) where l<>''),
e as (select raw.*, case when left(f,1)='*' then substr(f,2) else f end fn, left(f,1)='*' o from raw),
h as (select e.*, md5(fn) m, (select string_agg(case when c ~ '^[A-Za-z0-9_.~-]$' then c else (select string_agg('%'||lpad(upper(to_hex(get_byte(b,n))),2,'0'),'' order by n) from (select convert_to(c,'UTF8') b) x, generate_series(0,octet_length(convert_to(c,'UTF8'))-1) n) end,'' order by ord) from regexp_split_to_table(fn,'') with ordinality as t(c,ord)) enc from e)
update public.genealogy_members g set photo_url = 'https://upload.wikimedia.org/wikipedia/commons/' || case when h.o then left(h.m,1)||'/'||left(h.m,2)||'/'||h.enc else 'thumb/'||left(h.m,1)||'/'||left(h.m,2)||'/'||h.enc||'/500px-'||h.enc end || '#cadre=' || case when h.k='c' then 'contain' else '50,'||h.k end
from h where left(g.id::text,8)=h.i and g.photo_url is null;
