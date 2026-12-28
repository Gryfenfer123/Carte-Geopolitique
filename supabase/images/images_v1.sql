-- images_v1 : couvertures d'origine inconnue remplacées par des images libres de Wikimedia Commons (demande de Martin, n° 1).
-- Les anciennes adresses et cadrages sont gardés dans public.images_remplacees (retour arrière possible). Aucun fichier supprimé.
create table if not exists public.images_remplacees (
  table_name text not null, row_id uuid not null, ancienne_url text not null, ancien_cadrage text,
  nouvelle_url text not null, remplacee_le timestamptz not null default now(), primary key (table_name, row_id)
);
alter table public.images_remplacees enable row level security; -- aucune règle : lisible par personne depuis le site

create temporary table nouvelles (court text primary key, url text) on commit drop;
insert into nouvelles values
 ('428a2e75','https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a7/Eug%C3%A8ne_Delacroix_-_La_libert%C3%A9_guidant_le_peuple.jpg/960px-Eug%C3%A8ne_Delacroix_-_La_libert%C3%A9_guidant_le_peuple.jpg'),
 ('6e964868','https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4b/Mercator_1569_world_map_composite.jpg/960px-Mercator_1569_world_map_composite.jpg'),
 ('97607770','https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ef/Dorchester_Review_for_sale_on_newsstand.jpg/960px-Dorchester_Review_for_sale_on_newsstand.jpg'),
 ('2ca7de52','https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4b/Long_Room_Interior%2C_Trinity_College_Dublin%2C_Ireland_-_Diliff.jpg/960px-Long_Room_Interior%2C_Trinity_College_Dublin%2C_Ireland_-_Diliff.jpg'),
 ('2e9d4603','https://thumb.wikimedia.org/wikipedia/commons/thumb/5/54/Justitia-ffm001.jpg/960px-Justitia-ffm001.jpg'),
 ('30b0c2ca','https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d3/Tokyo_Shibuya_Scramble_Crossing_2021-04-27.jpg/960px-Tokyo_Shibuya_Scramble_Crossing_2021-04-27.jpg'),
 ('3cbe97d6','https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e8/United_Nations_General_Assembly_Hall_%283%29.jpg/960px-United_Nations_General_Assembly_Hall_%283%29.jpg'),
 ('51b4b939','https://thumb.wikimedia.org/wikipedia/commons/thumb/6/68/No_Known_Restrictions_Trading_Floor%2C_New_York_Stock_Exchange_%28Highsmith_LOC%29_%286718386525%29.jpg/960px-No_Known_Restrictions_Trading_Floor%2C_New_York_Stock_Exchange_%28Highsmith_LOC%29_%286718386525%29.jpg'),
 ('0711f0c3','https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8c/David_-_The_Death_of_Socrates.jpg/960px-David_-_The_Death_of_Socrates.jpg'),
 ('c4290674','https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5e/Vintage_laboratory_glassware.jpg/960px-Vintage_laboratory_glassware.jpg'),
 ('2b141c73','https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4d/Ceiling_of_the_Grande_Galerie%2C_Louvre%2C_Paris.jpg/960px-Ceiling_of_the_Grande_Galerie%2C_Louvre%2C_Paris.jpg'),
 ('e4a967c3','https://thumb.wikimedia.org/wikipedia/commons/thumb/8/87/Iranian_Baluchi_children_playing_beach_soccer._South_kerman_01.jpg/960px-Iranian_Baluchi_children_playing_beach_soccer._South_kerman_01.jpg'),
 ('c6e1480e','https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9f/Seats_%2848343957577%29.jpg/960px-Seats_%2848343957577%29.jpg'),
 ('4f35b721','https://thumb.wikimedia.org/wikipedia/commons/thumb/6/68/Assembl%C3%A9e_Nationale_-_H%C3%A9micycle.JPG/960px-Assembl%C3%A9e_Nationale_-_H%C3%A9micycle.JPG'),
 ('0cde28bc','https://thumb.wikimedia.org/wikipedia/commons/thumb/4/45/Basilique_Sainte-Th%C3%A9r%C3%A8se_de_Lisieux-2876.jpg/960px-Basilique_Sainte-Th%C3%A9r%C3%A8se_de_Lisieux-2876.jpg'),
 ('57201b2a','https://thumb.wikimedia.org/wikipedia/commons/thumb/4/46/Royal_Coat_of_Arms_of_Valois_France.svg/960px-Royal_Coat_of_Arms_of_Valois_France.svg.png'),
 ('770794da','https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fd/David_-_Napoleon_crossing_the_Alps_-_Malmaison2.jpg/960px-David_-_Napoleon_crossing_the_Alps_-_Malmaison2.jpg'),
 ('cb30cb93','https://upload.wikimedia.org/wikipedia/commons/5/5a/Robert_Ier_roi_des_Francs.jpg'),
 ('4f910ba4','https://upload.wikimedia.org/wikipedia/commons/a/a3/Master_Of_Saint_Gilles_-_The_Baptism_of_Clovis_-_WGA14482.jpg'),
 ('f82b2907','https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b2/Charlemagne_Louvre_OA8260_n1.jpg/960px-Charlemagne_Louvre_OA8260_n1.jpg'),
 ('3665f662','https://thumb.wikimedia.org/wikipedia/commons/thumb/7/70/Frankish_Empire_481_to_814-fr.svg/960px-Frankish_Empire_481_to_814-fr.svg.png'),
 ('60426ae7','https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e0/Sacre_de_Philippe_Auguste.jpg/960px-Sacre_de_Philippe_Auguste.jpg'),
 ('3adf3d78','https://thumb.wikimedia.org/wikipedia/commons/thumb/0/04/The_Field_of_the_Cloth_of_Gold.jpg/960px-The_Field_of_the_Cloth_of_Gold.jpg'),
 ('ab6165d2','https://thumb.wikimedia.org/wikipedia/commons/thumb/5/58/Portrait_of_Louis_XIV_of_France_in_Coronation_Robes_%28by_Hyacinthe_Rigaud%29_-_Louvre_Museum.jpg/960px-Portrait_of_Louis_XIV_of_France_in_Coronation_Robes_%28by_Hyacinthe_Rigaud%29_-_Louvre_Museum.jpg'),
 ('40714aff','https://thumb.wikimedia.org/wikipedia/commons/thumb/5/56/Rudolf_von_Habsburg_Speyer.jpg/960px-Rudolf_von_Habsburg_Speyer.jpg'),
 ('7897ac82','https://upload.wikimedia.org/wikipedia/commons/a/a4/Charlemagne-by-Durer.jpg'),
 ('2e110483','https://thumb.wikimedia.org/wikipedia/commons/thumb/0/07/Friedrich-barbarossa-und-soehne-welfenchronik_1-1000x1540.jpg/960px-Friedrich-barbarossa-und-soehne-welfenchronik_1-1000x1540.jpg'),
 ('d96335e2','https://upload.wikimedia.org/wikipedia/commons/2/29/Alter_Markt_%28Magdeburg-Altstadt%29.Magdeburger_Reiter_edit.jpg'),
 ('b7c4c6a6','https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2c/Braunschweig_Burgl%C3%B6we.JPG/960px-Braunschweig_Burgl%C3%B6we.JPG'),
 ('301b9c78','https://thumb.wikimedia.org/wikipedia/commons/thumb/d/da/Aerial_view_of_Hohenzollern_Castle_%282017%29.jpg/960px-Aerial_view_of_Hohenzollern_Castle_%282017%29.jpg'),
 ('4f726329','https://thumb.wikimedia.org/wikipedia/commons/thumb/8/81/COA_Wettin.svg/960px-COA_Wettin.svg.png'),
 ('5860ffc3','https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ea/Speyer_-_Altstadt_-_Altp%C3%B6rtel_-_Blick_auf_Domfassade_und_Kircht%C3%BCrme_mit_Abendsonne.jpg/960px-Speyer_-_Altstadt_-_Altp%C3%B6rtel_-_Blick_auf_Domfassade_und_Kircht%C3%BCrme_mit_Abendsonne.jpg'),
 ('9925f2fb','https://thumb.wikimedia.org/wikipedia/commons/thumb/1/16/Charles_IV-John_Ocko_votive_picture-fragment.jpg/960px-Charles_IV-John_Ocko_votive_picture-fragment.jpg'),
 ('f3a71164','https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0b/Coat_of_arms_of_the_House_of_Wittelsbach_%28Bavaria%29.svg/960px-Coat_of_arms_of_the_House_of_Wittelsbach_%28Bavaria%29.svg.png'),
 ('3a8c7d65','https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c1/Alphonse-Marie-Adolphe_de_Neuville_-_Les_derni%C3%A8res_cartouches_%281873%29.jpg/960px-Alphonse-Marie-Adolphe_de_Neuville_-_Les_derni%C3%A8res_cartouches_%281873%29.jpg'),
 ('10f212f1','https://thumb.wikimedia.org/wikipedia/commons/thumb/7/72/Provinces_of_Ireland.svg/960px-Provinces_of_Ireland.svg.png'),
 ('13ecd80d','https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0e/Provinces_of_Nepal_german_2018.svg/960px-Provinces_of_Nepal_german_2018.svg.png'),
 ('c92e9c7e','https://thumb.wikimedia.org/wikipedia/commons/thumb/4/40/Karte_%C3%96sterreich_Bundesl%C3%A4nder.svg/960px-Karte_%C3%96sterreich_Bundesl%C3%A4nder.svg.png'),
 ('91d0ee41','https://thumb.wikimedia.org/wikipedia/commons/thumb/0/03/Saintlouis.jpg/960px-Saintlouis.jpg');

insert into public.images_remplacees (table_name,row_id,ancienne_url,ancien_cadrage,nouvelle_url)
select 'dossier_categories', t.id, t.image_url, t.image_position::text, n.url from public.dossier_categories t join nouvelles n on n.court = left(t.id::text,8)
where t.image_url like '%/storage/v1/object/%' on conflict do nothing;
update public.dossier_categories t set image_url = n.url, image_position = '50% 50%' from nouvelles n
where n.court = left(t.id::text,8) and t.image_url like '%/storage/v1/object/%';

insert into public.images_remplacees (table_name,row_id,ancienne_url,ancien_cadrage,nouvelle_url)
select 'dossier_sections', t.id, t.cover_image_url, t.image_position::text, n.url from public.dossier_sections t join nouvelles n on n.court = left(t.id::text,8)
where t.cover_image_url like '%/storage/v1/object/%' on conflict do nothing;
update public.dossier_sections t set cover_image_url = n.url, image_position = '50% 50%' from nouvelles n
where n.court = left(t.id::text,8) and t.cover_image_url like '%/storage/v1/object/%';

insert into public.images_remplacees (table_name,row_id,ancienne_url,ancien_cadrage,nouvelle_url)
select 'dossier_entries', t.id, t.photo_url, null, n.url from public.dossier_entries t join nouvelles n on n.court = left(t.id::text,8)
where t.photo_url like '%/storage/v1/object/%' on conflict do nothing;
update public.dossier_entries t set photo_url = n.url from nouvelles n
where n.court = left(t.id::text,8) and t.photo_url like '%/storage/v1/object/%';

