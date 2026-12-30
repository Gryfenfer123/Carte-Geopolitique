-- arbres_v197 : 121 photos libres (demande n°7), trouvées en recoupant les parents/enfants/conjoints avec Wikidata (image P18 d'un homonyme dont au moins un proche porte le même nom que dans notre arbre), licences relues sur Commons (domaine public, CC0, CC BY, CC BY-SA).
-- Ligne = id(8 car.)|fichier Commons (* = original, image plus petite que 500 px)|licence|Wikidata|cadrage (c = image entière, sinon % vertical).
-- Ne remplit que les fiches sans photo. Aucune suppression. Sources : docs/sources/arbres-photos.md.
with raw as (select split_part(l,'|',1) i, split_part(l,'|',2) f, split_part(l,'|',3) lic, split_part(l,'|',4) q, split_part(l,'|',5) k from unnest(string_to_array($r$047dd9dd|*HelenaofBulgaria.jpg|Public domain|Q2655693|15
0a17ee8e|Vua_Duy_Tân_lên_ngôi_lúc_nhỏ_1907_ảnh_phục_dựng_chuẩn.jpg|Public domain|Q465277|15
0a9222c3|*KiyskiyKrest_detail01.jpg|Public domain|Q259907|15
0b3840f4|StatueHeadOfParamessu-TitledFrontalView-RamessesI_MuseumOfFineArtsBoston.png|CC BY-SA 2.5|Q1526|c
0c175805|Ritratto_di_Filippo_II_-_Google_Art_Project.jpg|Public domain|Q461667|15
0c954b62|Thumtmoses_IV-E_13889-IMG_0034-gradient.jpg|CC BY-SA 3.0 fr|Q157985|c
0e02f0d3|*Sńatek_OB.jpg|Public domain|Q3563195|15
0e7e2ec3|*Urraca,_wife_of_Ramiro_I.jpg|CC BY-SA 4.0|Q123286474|c
0ea36d9a|*周平王.jpg|CC BY-SA 4.0|Q1193546|15
1089a451|MACEDON,_Aegae._Circa_510-480_BC.jpg|CC BY-SA 3.0|Q313912|c
157d9a44|StMargareth_edinburgh_castle2.jpg|CC BY 2.5|Q230507|15
15d6072a|*COLLECTIE_TROPENMUSEUM_Portret_van_Ali_Bey_van_Tunis_TMnr_60028247.jpg|CC BY-SA 3.0|Q2551359|15
15f18c19|Ibrahim_Lodi_at_the_Battle_of_Panipat_(1526).jpg|Public domain|Q381754|15
18fc01e8|*Erblucemburksa.gif|Public domain|Q2057054|15
1d3db228|History_of_King_Yu.jpg|Public domain|Q1193397|c
1df6a877|Mahfiruz_Hatice_Sultan.png|CC BY 4.0|Q2682717|15
1e1cbf2e|Oddone_di_Savoia_(XI_century).jpg|Public domain|Q451377|15
1e3cec19|Sophie_Charlotte_Albertine_Herzogin_von_Sachsen-Weimar-Eisenach_geb._Prinzessin_von_Brandenburg-Bayreuth_(1713-1747).jpg|Public domain|Q6327385|15
1eebc7b4|Cleopatra_I_El_Kab.jpg|CC BY-SA 2.0|Q40252|c
203d6196|NuhIISamanidCoinHistoryofIran.jpg|CC BY-SA 3.0|Q3103401|c
205dc1f8|Emperor_Enyu.jpg|Public domain|Q374104|15
20bac5b0|*Detalle_del_Sepulcro_de_Beatriz_de_Portugal.jpg|Public domain|Q233745|15
21b10631|Gorm-the-old.jpg|Public domain|Q314490|15
25299975|Tomb_of_Nefertari_(52785688763).jpg|CC BY 2.0|Q210535|15
2602e809|Thieu_tri_imperial_edict01.jpg|Public domain|Q540994|c
28ebec86|Tekening_van_de_graftombe_van_Mechtild_van_Nassau.jpg|CC0|Q2779130|c
2cd897ee|*Rhodri_Mawr_-_Historiae_Cambriae.png|CC0|Q470862|c
2ffff5e4|*Tiberius_Nero.jpg|Public domain|Q342512|c
30326bb6|Darius_(or_Xerxes_I)_-_Audience_scene_of_Darius_(or_Xerxes_I)_-_National_Museum_of_Iran_-_2_-_Inventory_number_1-2001.jpg|CC BY 3.0|Q129165|15
317a8426|*ArghunEnthroned_(cropped).png|Public domain|Q220099|15
340c07a2|INC-1558-a_Солид_Валентиниан_I_ок._364-367_гг._(аверс).png|CC BY-SA 4.0|Q46720|c
343ffe50|Andronikos_IV_Palaiologos.jpg|Public domain|Q37078|15
363a7d67|Frescos_in_Cathedral_of_the_Archangel_in_Moscow_-_west_wall_01_-_Vasily_Kosoy.jpg|Public domain|Q1282755|15
37821184|Al-Nasir_I_Salah_al-Din_Yusuf_(Saladin)._AH_564-589_(1169-1193_CE)_Æ_Dirham_(30.1mm,_13.28_g,_6h)._Without_mint-name._Dated_AH_586_(AD_1190-91)._Sultan_sitting_facing,_cross-legged,_on_high-backed_throne_(obverse).jpg|CC BY-SA 2.5|Q8581|c
37cfa2d6|Constance_of_Hungary_Uzhhorod_castle.jpg|CC BY-SA 4.0|Q737328|15
383f5881|Coin_of_Amyntas_III-161113.jpg|Public domain|Q313907|c
39d2d97d|Maqamat_of_al-Hariri._Probably_Al-Nasir_Muhammad,_Egypt_1334.jpg|Public domain|Q293505|15
3ee2ae34|*Nakşidil.JPG|Public domain|Q13420049|c
41ebb18b|MuhammadITaparSeljuqCoin.jpg|CC BY-SA 3.0|Q1296751|c
43643782|ChandraguptaIIOnHorse.jpg|CC BY-SA 3.0|Q844536|c
464a1c46|*Favorita_Anne_1480_Gülbahar_Hatun.jpg|Public domain|Q2690022|15
4c86b19e|Palazzo_Ducale_statua16.JPG|CC BY-SA 4.0|Q546626|15
581b5707|Alfonso_jimena.jpg|Public domain|Q1627093|15
595a15cc|Altstetten_(cut).jpg|Public domain|Q272199|c
5a6d5ed9|Hannibalianus_-_Follis_s3935.jpg|Public domain|Q319252|c
5b393652|*Markgraefin_Ita_(Itha)_Gemahlin_Leopolds_II..PNG|Public domain|Q268004|15
5b8a9dd4|Toyotomi_Hideyoshi_(Kodaiji).jpg|Public domain|Q187550|15
5c31d956|*Buchau_Stiftskirche_Irmgard_von_Buchau.jpg|Public domain|Q452407|15
5ffc7908|Vukan_Nemanjić,_Studenica.jpg|Public domain|Q648277|c
6c659f05|Gold_dinar_of_the_Seljuk_sultan_Mahmud_I,_minted_at_Isfahan_in_1093_or_1094.jpg|CC0|Q1252100|c
6df6a56f|Prince_Thado_Minsaw.JPG|CC BY-SA 3.0|Q7709033|15
6e87c29c|*Stela_Cambyses_Apis_closeup.jpg|Public domain|Q182483|c
6fcfb05d|Stone_block_with_relief_at_Karnak_Temple_Thutmosis_II.jpg|CC0|Q158025|c
715b5577|Khan_Oljaitu_accepts_Yuan_ambassadors,_as_featured_in_Majma'_al-Tavarikh.jpg|Public domain|Q297065|15
7417c42a|*Sophia_of_Brandenburg-Ansbach.jpg|Public domain|Q6411475|15
7c8df56c|Emperor_Go-Uda.jpg|Public domain|Q440538|c
84a2e297|Syria_-_king_Antiochos_II_-_261-246_BC_-_silver_tetradrachm_-_head_of_Antiochos_I_-_Apollon_-_Berlin_MK_AM_18203078.jpg|CC BY-SA 4.0|Q211488|c
856539c2|SamudraguptaCoin.jpg|CC BY-SA 3.0|Q1133363|c
859daf76|Queen_Sophia,_consort_of_King_Waldemar_-_seal,_1268.jpg|Public domain|Q2321295|c
8651c9bb|Porträt_der_Fürstin_Maria_Anna_von_Liechtenstein,_geb._Öttingen-Spielberg_(1693–1729).jpg|Public domain|Q144611|15
8b022100|*Liutgard_von_Sachsen.jpg|Public domain|Q265921|c
8f963624|Composizione_di_sarcofagi_trecenteschi_02_giovanni_d'angiò_duca_di_durazzo_di_tino_di_camaino_(m._1335).JPG|CC BY-SA 3.0|Q576665|c
904e4476|焦秉贞画历朝贤后故事册.png|Public domain|Q866471|c
9209a634|*Solidus_ValentinianIII-wedding.jpg|CC BY-SA 3.0|Q170026|c
9339d509|*Nur_ad-Din_Zangi2.jpg|Public domain|Q312973|15
961697f9|Konstantinos_XI_Palaiologos_fresco_(less_edited).jpg|CC0|Q37142|15
99609738|Qutb_al-Din_Mawdud_ibn_Zengi,_al-Mawsil,_556_H_(portrait).jpg|CC BY-SA 2.5|Q1135925|c
996a0c05|Portrait_of_Ghaznavid_ruler_Bahrām_Shāh_(d._1152),_from_the_genealogy,_Zübdet-üt_Tevarih_(1578).jpg|Public domain|Q141094|15
99d00425|*AntiochusVI.jpg|Public domain|Q298624|c
9b4dc3f6|Tutanchamun_Maske.jpg|CC BY-SA 3.0|Q12154|15
9b676ced|*As-Aelia_Flaccilla-antioch_RIC_62.jpg|CC BY-SA 3.0|Q235603|c
9c5cdff2|*Agnes_Premyslovna.jpg|Public domain|Q2656351|c
9fbed755|Statue_of_Liu_Chen_in_the_Temple_of_Marquis_Wu_2014-09.JPG|CC BY-SA 4.0|Q709777|15
a0a743f0|Richardice_of_Sweden_cenotaph_effigy_2010_(1).jpg|Public domain|Q64214|15
a1216a8e|Bronze-Flavia_Maximiana_Theodora-trier_RIC_65.jpg|CC BY-SA 3.0|Q232094|c
a35a8ce8|Portrait_of_Infante_Luis,_Duke_of_Beja,_Belem_Collection.JPG|Public domain|Q2241324|15
a4ac83c8|*Maria_(Oneca)_de_Pamplona_-_The_Portuguese_Genealogy_(Genealogia_dos_Reis_de_Portugal).jpg|Public domain|Q631083|15
a4ff09d5|*Anne-Éléonore_de_Hesse-Darmstadt,_duchesse_de_Calemberg.jpg|Public domain|Q270110|15
a632d858|Portrait_of_Valide_and_Mustafa_II's_wife_Saliha_Sebkati_Sultan.jpg|Public domain|Q2746974|15
a94d698d|Gemma_Giovannini_-_Le_donne_di_casa_Savoia_(page_78_crop).jpg|Public domain|Q740325|c
a95e7f3a|Maw'dudGhaznavidCoin.jpg|CC BY-SA 3.0|Q32625|c
aca8c433|KumaraguptaFightingLion.jpg|CC BY-SA 3.0|Q470715|c
acc7d364|Mara_Branković,_Esphigmenou_charter_(1429).jpg|Public domain|Q452777|15
ae059a85|Marcus_Aurelius_Louvre_MR561_n02.jpg|CC BY 2.5|Q1430|15
af9715e3|Écritoire_du_sultan_mamelouk_Al-Kâmil_Sayf_ad-Dîn_Shaban.jpg|Public domain|Q294139|c
b35ebc7e|*Gaudiosa_das_Astúrias.png|Public domain|Q5056642|15
b6364da9|Gold_dinar_of_al-Hakim_bi-Amr_Allah,_AH_391.jpg|CC BY-SA 2.5|Q342137|c
b685f2d9|*Regina_Geloira_(cropped).jpg|CC BY-SA 4.0|Q621999|c
b6921179|Reina_Nuña,_esposa_de_Ordoño_I_de_Asturias.jpg|Public domain|Q6047235|15
b6d3a0ff|Al_Malik_Al_Ashraf_Saladin_Khalil.png|CC BY-SA 4.0|Q392815|c
b748a0ed|*Phil6france.jpg|Public domain|Q170586|15
b7562d7e|*Abusaiduthmaniiicoin.jpg|CC BY-SA 4.0|Q2688156|c
b80c9493|*Tamerlan_und_Bajazet_(Celesti)_(cropped).jpg|Public domain|Q458610|15
b9f8fe30|Jam’i_Jam_(The_Cup_of_Jamshid)_22.jpg|Public domain|Q1192519|15
bc39726d|Retrato_de_Julio_César_(26724093101)_(cropped).jpg|Public domain|Q1048|15
bd928960|Licinia_Eudoxia.JPG|CC BY-SA 3.0|Q232329|c
bf55fded|*Cao_Cao_scth.jpg|Public domain|Q204077|15
c1acb5ac|*Michael_IX_Palaiologos.jpg|Public domain|Q37098|15
c1d66452|Berger_-_Maria_Cristina_of_Naples_and_Sicily_-_Castle_of_Agliè.jpg|Public domain|Q235513|15
c4e8c6dc|Queen_Ankhesenamun_with_Sitrum_and_menat.jpg|CC BY-SA 4.0|Q230863|c
cf1465c8|Skandagupta_Circa_455-480_CE.jpg|CC BY-SA 3.0|Q1275876|c
d11da0e4|*Leonore_Teles_de_Menezes.jpg|Public domain|Q237747|15
d2909b59|*Nicolas_de_Nicolay-_La_grande_dame_turcque.jpg|CC BY-SA 4.0|Q238091|15
d6016dac|*Qin_Er_Shi.png|CC BY 4.0|Q7196|15
dceb9927|Liu_Bei_Tang.jpg|Public domain|Q245315|15
de95c3c4|Muhammad_V_Nasrid_gold_coin.jpg|Public domain|Q1267953|c
dee68bad|Queen_Kumaradevi_and_King_Chandragupta_I_on_a_coin.jpg|CC BY-SA 3.0|Q849802|c
e2423707|Gratian_Solidus.jpg|CC BY-SA 3.0|Q189108|c
e2e58571|*Pulcheria_(fresco).jpg|Public domain|Q231919|15
e3229409|Gold_dinar_of_Sulayman_ibn_Abd_al-Malik,_715-716.jpg|CC0|Q284233|c
e53b61c3|Safiye_sultan_l.jpg|CC BY-SA 4.0|Q437197|15
e556b2c8|Emperor_Uda_large.jpg|Public domain|Q349267|15
e86a8dd6|Emperor_Go-En'yū_detail.jpg|Public domain|Q471799|15
eb5c3906|Alexander_Aegus_Pharaoh.jpg|Public domain|Q207847|c
eed8ee4f|Rahvałod,_Rahnieda_(Połacak)._Рагвалод,_Рагнеда_(Полацак).jpg|Public domain|Q2298294|c
eff53390|Emperor_Go-Sai.jpg|Public domain|Q349414|15
f1844f54|*Malcolm_IV,_King_of_Scotland,_charter_to_Kelso_Abbey,_1159,_initial_(crop_David_I).jpg|Public domain|Q216787|15
f2467a25|*Eleanor_of_Castile,_Queen_of_Navarre.jpg|CC BY-SA 4.0|Q237734|c
f8c8bef2|Bourgogne,_Bresse,_Bourg-en-Bresse,_Brou_036-1.jpg|CC BY-SA 3.0|Q292205|c
fb34f8b2|*Guy_Sibyla_(Cropped).jpg|CC BY-SA 4.0|Q294192|c
fbec3cc0|Wgt_Stifterbüchlein_29r.jpg|Public domain|Q2798291|15$r$, E'\n')) as t(l) where l<>''),
e as (select raw.*, case when left(f,1)='*' then substr(f,2) else f end fn, left(f,1)='*' o from raw),
h as (select e.*, md5(fn) m, (select string_agg(case when c ~ '^[A-Za-z0-9_.~-]$' then c else (select string_agg('%'||lpad(upper(to_hex(get_byte(b,n))),2,'0'),'' order by n) from (select convert_to(c,'UTF8') b) x, generate_series(0,octet_length(convert_to(c,'UTF8'))-1) n) end,'' order by ord) from regexp_split_to_table(fn,'') with ordinality as t(c,ord)) enc from e)
update public.genealogy_members g set photo_url = 'https://upload.wikimedia.org/wikipedia/commons/' || case when h.o then left(h.m,1)||'/'||left(h.m,2)||'/'||h.enc else 'thumb/'||left(h.m,1)||'/'||left(h.m,2)||'/'||h.enc||'/500px-'||h.enc end || '#cadre=' || case when h.k='c' then 'contain' else '50,'||h.k end
from h where left(g.id::text,8)=h.i and g.photo_url is null;
