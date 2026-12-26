-- arbres_v185 : photos libres, vague 5 (image principale de la page Wikipédia fr/en, nom identique et dynastie/titre ou années cités dans l'introduction ; relues), déjà cadrées.
-- Ligne = id(8 car.)|fichier Commons (* = original, image plus petite que 500 px)|licence|Wikidata|cadrage (c = image entière, sinon % vertical).
-- Ne remplit que les fiches sans photo. Aucune suppression. Sources : docs/sources/arbres-photos.md.
with raw as (select split_part(l,'|',1) i, split_part(l,'|',2) f, split_part(l,'|',3) lic, split_part(l,'|',4) q, split_part(l,'|',5) k from unnest(string_to_array($r$106e1419|Rappoltstein,_Katharina_Agatha_Gräfin_von.jpg|Public domain|wp:fr|8
1344c854|Bayinnaung.JPG|CC BY-SA 3.0|wp:en|15
13fb03af|Muhammad_Ibn_Ali_Al-Senussi.jpg|Public domain|wp:fr|15
1bd74a80|*Sibylla_of_Acerra.jpg|Public domain|wp:fr|8
1c4bd36d|Cadwallon_ap_Cadfan_Peniarth_MS_23C_(f.99.v)_transparency.png|Public domain|wp:fr|20
25b0f1f8|*GruffuddapLlywelyn_historieofcambria.png|Public domain|wp:fr|15
2c9fee96|Hamengkubuwono_x.jpg|Public domain|wp:fr|15
2d883569|*仁明天皇_日本の第54代天皇.jpg|CC BY-SA 4.0|wp:fr|15
2eeccb07|Cristofano_dell'Altissimo_(attr.),_Contessina_de'_Bardi.jpg|Public domain|wp:en|15
36ca6e33|Ulrika_Eleonora_d.y.,_1688-1741,_drottning_av_Sverige_(Georg_Engelhard_Schröder)_-_Nationalmuseum_-_16028.png|Public domain|wp:fr|8
3b5ac67c|*Solidus_Constantius_III-RIC_1325_(obverse).jpg|CC BY-SA 3.0|wp:fr|c
4220ec94|*Hp_inka8.jpg|Public domain|wp:fr|15
5213b631|*Zwentibold-king.png|Public domain|wp:fr|20
59349703|Sophia-Magdalena-av-Danmark_Droning-av-Sverige.jpg|Public domain|wp:fr|15
5fd64f13|*Flemish_School_-_Lille_-_Margaret_of_Dampierre.jpg|Public domain|wp:fr|15
6d9c1612|Njoya_of_Bamun.jpg|Public domain|wp:en|8
70066139|*天武天皇御影、金剛山寺所蔵.jpg|CC0|wp:fr|15
71483e16|Emperor_Ōjin2.jpg|Public domain|wp:fr|8
7285afdb|*Pausanias_AR_Stater._Circa_395-4-393_BCE.jpg|Public domain|wp:fr|c
76eb0755|Tabinshwehti_Nat.jpg|Public domain|wp:en|15
770d3a38|Margaret_of_Austria_(1480-1530)_by_Lucas_Cranach_(I).jpg|Public domain|wp:fr|15
78cd1d8d|Yusuf_I_Nasrid_gold_coin.jpg|Public domain|wp:fr|c
7d451cad|*Abu_Ya'qub_Yusuf,_Marinid_dinar.png|CC BY-SA 2.5|wp:fr|c
83920605|Theodore_Svetoslav_grosh.jpg|Public domain|wp:fr|20
89a77283|*GeikhatuEnthroned_(cropped).png|Public domain|wp:en|15
8cfe4868|Theodosius_II_Louvre_Ma1036_(cropped).jpg|CC BY 2.5|wp:fr|15
8eed68a4|Harvard_drs_49802792_繡像三國演義續編_v.1_(晉懷帝).jpg|Public domain|wp:fr|15
93b3bb1c|*Magdalena_Augusta_von_Anhalt-Zerbst.jpg|Public domain|wp:fr|15
94fd6cfc|Allegrini_after_Zocchi_-_Piccarda_Bueri.jpg|Public domain|wp:en|15
95cba0fc|The_accession_of_Sultan_Bayezid_I_(enthroned)._Ahmedî,_Iskendername,_VBNM,_circa_1460.,_Cod._Or._XC_(57),_y._240b.jpg|Public domain|wp:fr|15
96ffef2c|*Histamenon_nomisma-John_I-sb1776.jpg|CC BY-SA 3.0|wp:fr|c
9744febc|Flateyjarbok_Haraldr_Halfdan.jpg|Public domain|wp:fr|c
98734619|Nte-kir-sztlaszlo.jpg|CC BY-SA 2.5|wp:fr|15
98de2f2e|SAHUARAURA_p115_-_SAYRI_TTUPAC.jpg|Public domain|wp:en|15
9cd1a566|*Ughurlu_Muhammed_portrait.jpg|Public domain|wp:en|8
9e042b24|P1070865_Louvre_tête_de_Fausta_Ma4881_rwk.JPG|CC BY 3.0|wp:fr|15
a498c6a5|Emilia_Antwerpiana.jpg|Public domain|wp:fr|15
b059c6e2|Duc_Trpimir.jpg|Public domain|wp:fr|15
b2759182|Huehuemoteuczoma_mendoza.jpg|Public domain|wp:en|8
b6decbfd|Thibaut_I_(Théodebald,_ca._535-555),_roi_d'Austrasie,_rejetant_l'offre_des_ambassadeurs_de_l'empereur_byzantin_Justinien_d'abandonner_la_défense_des_Ostrogoths_et_de_s'allier_avec_l'Empire.jpg|Public domain|wp:fr|c
b72b1a81|P1110655_Römisch-Germanisches_museum_Köln_Julia_Domna_rwk.JPG|Public domain|wp:fr|20
bdeb705e|Ghiyath_al-Din_Muhammad.jpg|CC BY 2.0|wp:fr|20
be813550|Olav_den_helliges_saga_-_Sigurd_Syr,_Aasta,_Olav_og_Rane_-_C._Krohg.jpg|Public domain|wp:fr|c
c3d667b7|Ashikaga_Takauji_Jōdo-ji.jpg|Public domain|wp:fr|20
cab4c411|Mary_of_burgundy_pocher.jpg|Public domain|wp:fr|15
cea79c68|DELMATIUS_RIC_VII_142-2410628.jpg|CC BY-SA 2.5|wp:fr|c
d0e2d061|PachacutecIXinca.jpg|Public domain|wp:fr|15
d692baab|Ang_Duong_Chedey.jpg|CC BY-SA 2.0|wp:fr|15
d99f255b|Dronning_Margrethe-Estrid.JPG|CC BY 3.0|wp:en|15
de081e73|KdfsultanNjoya.JPG|CC BY-SA 4.0|wp:fr|15
ebb3f8e6|Mohammad_Hasan_Khan_Qajar_by_unknown_artist.jpg|Public domain|wp:en|15
ebd0612b|*Princess_Louise_of_Monaco,_wife_of_Honoré_IV_of_Monaco_by_an_unknown_artist.jpg|Public domain|wp:fr|15
f0180d2b|Coin_of_Perdikas_II_-_451-413_BCE.jpg|Public domain|wp:fr|c
f0f011e2|*Abusaiduthmaniiicoin.jpg|CC BY-SA 4.0|wp:fr|c
f29d0341|SplitBaptistryKing.jpg|CC BY-SA 4.0|wp:en|15
fe81575b|Eleonora_Barbara_Liechtenstein,_roz._Thun-Hohenstein.jpg|Public domain|wp:fr|15$r$, E'\n')) as t(l) where l<>''),
e as (select raw.*, case when left(f,1)='*' then substr(f,2) else f end fn, left(f,1)='*' o from raw),
h as (select e.*, md5(fn) m, (select string_agg(case when c ~ '^[A-Za-z0-9_.~-]$' then c else (select string_agg('%'||lpad(upper(to_hex(get_byte(b,n))),2,'0'),'' order by n) from (select convert_to(c,'UTF8') b) x, generate_series(0,octet_length(convert_to(c,'UTF8'))-1) n) end,'' order by ord) from regexp_split_to_table(fn,'') with ordinality as t(c,ord)) enc from e)
update public.genealogy_members g set photo_url = 'https://upload.wikimedia.org/wikipedia/commons/' || case when h.o then left(h.m,1)||'/'||left(h.m,2)||'/'||h.enc else 'thumb/'||left(h.m,1)||'/'||left(h.m,2)||'/'||h.enc||'/500px-'||h.enc end || '#cadre=' || case when h.k='c' then 'contain' else '50,'||h.k end
from h where left(g.id::text,8)=h.i and g.photo_url is null;
