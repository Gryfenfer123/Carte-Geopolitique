-- ============================================================
-- Atlas Géopolitique — frises_v11 (2026-12-26) : frise « Histoire de l'Espagne » (ESP)
--
-- Demande de Martin (2026-12-25) : « fais des frises pour d'autres pays, angleterre, espagne… ne t'arrête pas ».
-- Bornes = convention enseignée en Espagne : l'Antiquité s'arrête en 711 (fin de la monarchie wisigothique), le Moyen Âge 711-1492, l'époque moderne 1492-1808, l'époque contemporaine à partir de 1808 ; début en 218 av. J.-C. (arrivée des Romains).
-- CRÉATION seulement (aucune suppression) :
--   1) la section « Chronologie » de ESP si elle n'existe pas encore ;
--   2) la frise « Histoire de l'Espagne » avec 4 périodes (années seules, conventions enseignées) ;
--   3) 11 événements = un point + une fiche (titre, date, sources, sans texte) rangée dans sa période.
-- Règle de bord : un événement daté exactement sur une borne est rangé dans la période qui commence à cette date.
-- Sources, réserves et désaccords : docs/sources/frises.md (section « ESP »). Années seules pour les périodes.
-- Prérequis : schema_v27 à v31 et dossiers_v1 exécutés. Idempotent. Exécuté par Claude via le connecteur Supabase (décision de Martin, 2026-11-02).
-- Retour arrière : supprimer la frise (ses périodes sont des sous-catégories) et ses points dans l'appli.
-- ============================================================
do $$
declare
  v_cat uuid := '428a2e75-c8e3-51a1-b12a-bfe7a4018659';
begin
  if not exists (select 1 from public.timeline_categories where name = 'Guerre et bataille') then
    raise exception 'Catégories de couleur introuvables : rien n''a été fait.';
  end if;
  if (select count(distinct name) from public.timeline_categories where name in ('Conquête et territoire', 'Loi, réforme, constitution', 'Naissance, avènement, mort', 'Révolte, révolution, coup d''État', 'Traité et accord', 'Élection et changement de régime')) <> 6 then
    raise exception 'Une catégorie de couleur est introuvable : rien n''a été fait.';
  end if;
  if not exists (select 1 from public.dossier_categories where id = v_cat and name = 'Histoire') then
    raise exception 'Catégorie Histoire introuvable : rien n''a été fait.';
  end if;
  insert into public.dossier_sections (id, category_id, owner_type, owner_id, parent_section_id, title, position)
  select '519d9f04-35d2-59f6-8aef-db462f8aef90', v_cat, 'country', 'ESP', null, 'Chronologie', 1
  where not exists (select 1 from public.dossier_sections where owner_id = 'ESP' and category_id = v_cat and title = 'Chronologie' and parent_section_id is null)
  on conflict (id) do nothing;

  insert into public.dossier_entries (id, owner_type, owner_id, type, title, category_id, section_id, tags, sources, status)
  values ('b03fe453-7b1c-561c-b1d2-33f72d04f390', 'country', 'ESP', 'frise', 'Histoire de l''Espagne', v_cat, (select id from public.dossier_sections where owner_id = 'ESP' and category_id = v_cat and title = 'Chronologie' and parent_section_id is null order by created_at limit 1), '{}', '[{"label": "Manuel d''histoire d''Espagne (e-bookshelf) — Edad Media 711-1492, Edad Moderna 1492-1808, Contemporánea 1808-", "url": "https://content.e-bookshelf.de/media/reading/L-18084128-50c0aa5ea7.pdf"}, {"label": "Programme officiel (BOE) d''Historia de España — de la préhistoire à la fin de la monarchie wisigothique (711)", "url": "https://vrestudiantes.unex.es/wp-content/uploads/sites/23/2024/07/historia_espana_boe-1.pdf"}]'::jsonb, 'published')
  on conflict (id) do nothing;
  insert into public.dossier_sections (id, category_id, owner_type, owner_id, parent_section_id, title, position, period_frise_id, period_is_transition, period_color, period_start_year, period_start_month, period_start_day, period_start_circa, period_end_year, period_end_month, period_end_day, period_end_circa)
  values ('7153d4ff-0f5b-5b0b-b956-e4daf33aadc5', v_cat, 'country', 'ESP', (select id from public.dossier_sections where owner_id = 'ESP' and category_id = v_cat and title = 'Chronologie' and parent_section_id is null order by created_at limit 1), 'Antiquité : Hispanie romaine et royaume wisigoth', 0, 'b03fe453-7b1c-561c-b1d2-33f72d04f390', false, '#7f8c8d', -218, null, null, false, 711, null, null, false)
  on conflict (id) do nothing;
  insert into public.dossier_sections (id, category_id, owner_type, owner_id, parent_section_id, title, position, period_frise_id, period_is_transition, period_color, period_start_year, period_start_month, period_start_day, period_start_circa, period_end_year, period_end_month, period_end_day, period_end_circa)
  values ('88d01576-27ad-5d1c-8f11-4efafe3b125b', v_cat, 'country', 'ESP', (select id from public.dossier_sections where owner_id = 'ESP' and category_id = v_cat and title = 'Chronologie' and parent_section_id is null order by created_at limit 1), 'Moyen Âge : Al-Andalus et royaumes chrétiens', 1, 'b03fe453-7b1c-561c-b1d2-33f72d04f390', false, '#8e44ad', 711, null, null, false, 1492, null, null, false)
  on conflict (id) do nothing;
  insert into public.dossier_sections (id, category_id, owner_type, owner_id, parent_section_id, title, position, period_frise_id, period_is_transition, period_color, period_start_year, period_start_month, period_start_day, period_start_circa, period_end_year, period_end_month, period_end_day, period_end_circa)
  values ('cc49de11-b310-5a04-807d-1d75fdd06230', v_cat, 'country', 'ESP', (select id from public.dossier_sections where owner_id = 'ESP' and category_id = v_cat and title = 'Chronologie' and parent_section_id is null order by created_at limit 1), 'Époque moderne', 2, 'b03fe453-7b1c-561c-b1d2-33f72d04f390', false, '#e67e22', 1492, null, null, false, 1808, null, null, false)
  on conflict (id) do nothing;
  insert into public.dossier_sections (id, category_id, owner_type, owner_id, parent_section_id, title, position, period_frise_id, period_is_transition, period_color, period_start_year, period_start_month, period_start_day, period_start_circa, period_end_year, period_end_month, period_end_day, period_end_circa)
  values ('fe69e1ee-f5bf-5ddb-aa9c-0a635d2f521c', v_cat, 'country', 'ESP', (select id from public.dossier_sections where owner_id = 'ESP' and category_id = v_cat and title = 'Chronologie' and parent_section_id is null order by created_at limit 1), 'Époque contemporaine', 3, 'b03fe453-7b1c-561c-b1d2-33f72d04f390', false, '#2980b9', 1808, null, null, false, null, null, null, false)
  on conflict (id) do nothing;
  insert into public.timeline_events (id, title, date_year, date_month, date_day, date_circa, date_end_year, date_end_month, date_end_day) values ('3101ed75-869b-50af-981c-00b211be42f7', 'Débarquement romain à Emporion : début de la conquête de l''Hispanie', -218, null, null, false, null, null, null) on conflict (id) do nothing;
  insert into public.dossier_entries (id, owner_type, owner_id, type, title, category_id, section_id, tags, sources, status)
  values ('07a25283-73a3-5fe4-a21a-17d428c712ea', 'country', 'ESP', 'text', 'Débarquement romain à Emporion : début de la conquête de l''Hispanie', v_cat, '7153d4ff-0f5b-5b0b-b956-e4daf33aadc5', '{}', '[{"label": "F. J. Gracia Sancho (UOC), mémoire — La Segunda Guerra Púnica en Hispania (218 a. C.)", "url": "https://openaccess.uoc.edu/bitstream/10609/91887/6/fgraciasTFM0119memoria.pdf"}, {"label": "M. J. Bravo Bosch (Univ. de Vigo), Hispania Antiqua XXXII — Itinerario histórico-jurídico (218-133 a. C.)", "url": "https://uvadoc.uva.es/bitstream/handle/10324/9785/HispaniaAntiqua-2008-32-ItinerarioHistoricoJuridico.pdf?sequence=1"}, {"label": "Univ. de Chicago (Encyclopaedia Romana) — Empúries", "url": "https://penelope.uchicago.edu/encyclopaedia_romana/hispania/empuries.html"}]'::jsonb, 'published')
  on conflict (id) do nothing;
  insert into public.timeline_event_fiches (entry_id, event_id) values ('07a25283-73a3-5fe4-a21a-17d428c712ea', '3101ed75-869b-50af-981c-00b211be42f7') on conflict (entry_id) do nothing;
  insert into public.timeline_placements (frise_entry_id, event_id, side, category_id)
  values ('b03fe453-7b1c-561c-b1d2-33f72d04f390', '3101ed75-869b-50af-981c-00b211be42f7', 'up', (select id from public.timeline_categories where name = 'Conquête et territoire' limit 1))
  on conflict (frise_entry_id, event_id) do nothing;
  insert into public.timeline_events (id, title, date_year, date_month, date_day, date_circa, date_end_year, date_end_month, date_end_day) values ('4b1abd33-a4de-53e5-b690-abd6d079ae5b', 'Invasion musulmane et bataille de Guadalete', 711, null, null, false, null, null, null) on conflict (id) do nothing;
  insert into public.dossier_entries (id, owner_type, owner_id, type, title, category_id, section_id, tags, sources, status)
  values ('08102b99-6700-5fd5-bf5b-19308e2fbcd4', 'country', 'ESP', 'text', 'Invasion musulmane et bataille de Guadalete', v_cat, '88d01576-27ad-5d1c-8f11-4efafe3b125b', '{}', '[{"label": "M. Ríos Saloma (UNAM), Anales de Historia del Arte (UCM) — El 711 en la historiografía", "url": "https://revistas.ucm.es/index.php/ANHA/article/download/41571/39645/57425"}, {"label": "Herodote.net — 11 juillet 711 : les musulmans s''emparent de l''Espagne", "url": "https://www.herodote.net/11_juillet_711-evenement-07110711.php"}, {"label": "Programme officiel (BOE) d''Historia de España — de la préhistoire à la fin de la monarchie wisigothique (711)", "url": "https://vrestudiantes.unex.es/wp-content/uploads/sites/23/2024/07/historia_espana_boe-1.pdf"}]'::jsonb, 'published')
  on conflict (id) do nothing;
  insert into public.timeline_event_fiches (entry_id, event_id) values ('08102b99-6700-5fd5-bf5b-19308e2fbcd4', '4b1abd33-a4de-53e5-b690-abd6d079ae5b') on conflict (entry_id) do nothing;
  insert into public.timeline_placements (frise_entry_id, event_id, side, category_id)
  values ('b03fe453-7b1c-561c-b1d2-33f72d04f390', '4b1abd33-a4de-53e5-b690-abd6d079ae5b', 'down', (select id from public.timeline_categories where name = 'Conquête et territoire' limit 1))
  on conflict (frise_entry_id, event_id) do nothing;
  insert into public.timeline_events (id, title, date_year, date_month, date_day, date_circa, date_end_year, date_end_month, date_end_day) values ('257a9f92-e44c-506b-bb4a-2a42f8875e37', 'Prise de Grenade par les Rois Catholiques', 1492, 1, 2, false, null, null, null) on conflict (id) do nothing;
  insert into public.dossier_entries (id, owner_type, owner_id, type, title, category_id, section_id, tags, sources, status)
  values ('7a54f862-fd2f-56cd-8517-93ccb7612162', 'country', 'ESP', 'text', 'Prise de Grenade par les Rois Catholiques', v_cat, 'cc49de11-b310-5a04-807d-1d75fdd06230', '{}', '[{"label": "Oxford University Press (blog) — This Day in World History : 2 janvier 1492", "url": "https://blog.oup.com/?p=22820"}, {"label": "PBS — Expelled from Spain : 31 juillet 1492", "url": "https://www.pbs.org/wnet/exploring-hate/2022/07/26/expelled-from-spain-july-31-1492"}]'::jsonb, 'published')
  on conflict (id) do nothing;
  insert into public.timeline_event_fiches (entry_id, event_id) values ('7a54f862-fd2f-56cd-8517-93ccb7612162', '257a9f92-e44c-506b-bb4a-2a42f8875e37') on conflict (entry_id) do nothing;
  insert into public.timeline_placements (frise_entry_id, event_id, side, category_id)
  values ('b03fe453-7b1c-561c-b1d2-33f72d04f390', '257a9f92-e44c-506b-bb4a-2a42f8875e37', 'up', (select id from public.timeline_categories where name = 'Conquête et territoire' limit 1))
  on conflict (frise_entry_id, event_id) do nothing;
  insert into public.timeline_events (id, title, date_year, date_month, date_day, date_circa, date_end_year, date_end_month, date_end_day) values ('2b6bbd99-ee81-5dc0-add0-1b5fccf750f9', 'Décret de l''Alhambra : expulsion des Juifs', 1492, 3, 31, false, null, null, null) on conflict (id) do nothing;
  insert into public.dossier_entries (id, owner_type, owner_id, type, title, category_id, section_id, tags, sources, status)
  values ('597445bd-6b18-5d2b-aeed-d153f7b7c91d', 'country', 'ESP', 'text', 'Décret de l''Alhambra : expulsion des Juifs', v_cat, 'cc49de11-b310-5a04-807d-1d75fdd06230', '{}', '[{"label": "Govern balear (aula virtual) — Décret d''expulsion des Juifs, Grenade, 31 mars 1492", "url": "https://aulavirtual.caib.es/c07008053/mod/resource/view.php?id=366"}, {"label": "PBS — Expelled from Spain : 31 juillet 1492", "url": "https://www.pbs.org/wnet/exploring-hate/2022/07/26/expelled-from-spain-july-31-1492"}]'::jsonb, 'published')
  on conflict (id) do nothing;
  insert into public.timeline_event_fiches (entry_id, event_id) values ('597445bd-6b18-5d2b-aeed-d153f7b7c91d', '2b6bbd99-ee81-5dc0-add0-1b5fccf750f9') on conflict (entry_id) do nothing;
  insert into public.timeline_placements (frise_entry_id, event_id, side, category_id)
  values ('b03fe453-7b1c-561c-b1d2-33f72d04f390', '2b6bbd99-ee81-5dc0-add0-1b5fccf750f9', 'down', (select id from public.timeline_categories where name = 'Loi, réforme, constitution' limit 1))
  on conflict (frise_entry_id, event_id) do nothing;
  insert into public.timeline_events (id, title, date_year, date_month, date_day, date_circa, date_end_year, date_end_month, date_end_day) values ('45cdbf62-d2de-527b-8f97-1fbfa20a783a', 'Soulèvement du 2 mai à Madrid : début de la guerre d''indépendance', 1808, 5, 2, false, null, null, null) on conflict (id) do nothing;
  insert into public.dossier_entries (id, owner_type, owner_id, type, title, category_id, section_id, tags, sources, status)
  values ('b370cdcc-478f-59be-a048-ed1f924385e8', 'country', 'ESP', 'text', 'Soulèvement du 2 mai à Madrid : début de la guerre d''indépendance', v_cat, 'fe69e1ee-f5bf-5ddb-aa9c-0a635d2f521c', '{}', '[{"label": "Univ. Carlos III de Madrid (OCW, R. Ruiz Franco) — Abdicaciones de Bayona y Guerra de la Independencia", "url": "https://ocw.uc3m.es/pluginfile.php/6364/mod_page/content/59/T1-1-2_Abdicaciones-Bayona-Guerra-Independencia.pdf"}, {"label": "Á. París Martín et J. A. Nieto Sánchez (Univ. de Saragosse / UAM) — Del motín contra Godoy al 2 de mayo de 1808", "url": "https://zaguan.unizar.es/record/86340/files/texto_completo.pdf"}, {"label": "Museo de Historia de Madrid — Daoíz, Velarde, Ruiz y los vecinos levantados", "url": "https://madrid.es/UnidadesDescentralizadas/MuseosMunicipales/MuseoDeHistoriaDeMadrid/Colecciones/LaPiezaDelMes/Daoiz%20y%20Velarde/ficheros/LosHeroesDelDosDeMayo_PiezaMes.pdf"}]'::jsonb, 'published')
  on conflict (id) do nothing;
  insert into public.timeline_event_fiches (entry_id, event_id) values ('b370cdcc-478f-59be-a048-ed1f924385e8', '45cdbf62-d2de-527b-8f97-1fbfa20a783a') on conflict (entry_id) do nothing;
  insert into public.timeline_placements (frise_entry_id, event_id, side, category_id)
  values ('b03fe453-7b1c-561c-b1d2-33f72d04f390', '45cdbf62-d2de-527b-8f97-1fbfa20a783a', 'up', (select id from public.timeline_categories where name = 'Révolte, révolution, coup d''État' limit 1))
  on conflict (frise_entry_id, event_id) do nothing;
  insert into public.timeline_events (id, title, date_year, date_month, date_day, date_circa, date_end_year, date_end_month, date_end_day) values ('c56c3438-1931-5bb4-9c02-c5b3d4aefbac', 'Constitution de Cadix (« la Pepa »)', 1812, 3, 19, false, null, null, null) on conflict (id) do nothing;
  insert into public.dossier_entries (id, owner_type, owner_id, type, title, category_id, section_id, tags, sources, status)
  values ('bec22010-351f-56a6-b92f-02f26eab644c', 'country', 'ESP', 'text', 'Constitution de Cadix (« la Pepa »)', v_cat, 'fe69e1ee-f5bf-5ddb-aa9c-0a635d2f521c', '{}', '[{"label": "Congreso de los Diputados — Constitución de 1812", "url": "https://www.congreso.es/cem/const1812"}, {"label": "M. Ramírez (cat. de droit constitutionnel), UNED, Revista de Derecho Político n° 82 — De las Cortes de Cádiz a nuestra primera Constitución", "url": "https://revistas.uned.es/index.php/derechopolitico/article/download/9162/8755/13252"}, {"label": "Congreso de los Diputados — Cortes de Cádiz, 19 mars 1812", "url": "https://www.congreso.es/es/cem/h1812-3"}]'::jsonb, 'published')
  on conflict (id) do nothing;
  insert into public.timeline_event_fiches (entry_id, event_id) values ('bec22010-351f-56a6-b92f-02f26eab644c', 'c56c3438-1931-5bb4-9c02-c5b3d4aefbac') on conflict (entry_id) do nothing;
  insert into public.timeline_placements (frise_entry_id, event_id, side, category_id)
  values ('b03fe453-7b1c-561c-b1d2-33f72d04f390', 'c56c3438-1931-5bb4-9c02-c5b3d4aefbac', 'down', (select id from public.timeline_categories where name = 'Loi, réforme, constitution' limit 1))
  on conflict (frise_entry_id, event_id) do nothing;
  insert into public.timeline_events (id, title, date_year, date_month, date_day, date_circa, date_end_year, date_end_month, date_end_day) values ('f49bcdbd-fa19-5932-a6a1-04f4d434f081', 'Proclamation de la Seconde République', 1931, 4, 14, false, null, null, null) on conflict (id) do nothing;
  insert into public.dossier_entries (id, owner_type, owner_id, type, title, category_id, section_id, tags, sources, status)
  values ('78271a41-d136-5523-966f-2e1e80455705', 'country', 'ESP', 'text', 'Proclamation de la Seconde République', v_cat, 'fe69e1ee-f5bf-5ddb-aa9c-0a635d2f521c', '{}', '[{"label": "Univ. Carlos III de Madrid (OCW, R. Ruiz Franco) — La proclamación de la II República", "url": "https://ocw.uc3m.es/pluginfile.php/7976/mod_page/content/29/T4-1.1.1_Proclamacion-II-Republica-Gobierno-provisional.pdf"}, {"label": "Biblioteca de la Univ. de Grenade — Día de la II República española, 14 avril 1931", "url": "https://biblioteca.ugr.es/print/pdf/node/8237"}, {"label": "Univ. Carlos III de Madrid (OCW) — Introduction : la Seconde République", "url": "https://ocw.uc3m.es/pluginfile.php/4826/mod_page/content/29/Tema2_Introduccion.pdf"}]'::jsonb, 'published')
  on conflict (id) do nothing;
  insert into public.timeline_event_fiches (entry_id, event_id) values ('78271a41-d136-5523-966f-2e1e80455705', 'f49bcdbd-fa19-5932-a6a1-04f4d434f081') on conflict (entry_id) do nothing;
  insert into public.timeline_placements (frise_entry_id, event_id, side, category_id)
  values ('b03fe453-7b1c-561c-b1d2-33f72d04f390', 'f49bcdbd-fa19-5932-a6a1-04f4d434f081', 'up', (select id from public.timeline_categories where name = 'Élection et changement de régime' limit 1))
  on conflict (frise_entry_id, event_id) do nothing;
  insert into public.timeline_events (id, title, date_year, date_month, date_day, date_circa, date_end_year, date_end_month, date_end_day) values ('01f103ef-08d9-594d-b525-a11210f74d89', 'Soulèvement militaire de juillet 1936 : début de la guerre civile', 1936, 7, 17, false, 1936, 7, 18) on conflict (id) do nothing;
  insert into public.dossier_entries (id, owner_type, owner_id, type, title, category_id, section_id, tags, sources, status)
  values ('f0996f59-3613-5eef-9343-d09d0664f353', 'country', 'ESP', 'text', 'Soulèvement militaire de juillet 1936 : début de la guerre civile', v_cat, 'fe69e1ee-f5bf-5ddb-aa9c-0a635d2f521c', '{}', '[{"label": "Univ. Carlos III de Madrid (OCW, R. Ruiz Franco) — La sublevación militar de julio de 1936", "url": "https://ocw.uc3m.es/pluginfile.php/6930/mod_page/content/22/T4-2.2_Sublevacion-militar-julio-1936.pdf"}, {"label": "UNED (Canal UNED) — De la Segunda República a la Guerra Civil", "url": "https://canal.uned.es/uploads/material/6a58a9cff9f8974a3304b72a/AC_08_48.pdf"}, {"label": "Univ. Complutense de Madrid (Docta) — Le coup d''État du 17 juillet 1936", "url": "https://docta.ucm.es/bitstreams/f1e098de-b808-4860-b311-a5b9b33cf2b0/download"}]'::jsonb, 'published')
  on conflict (id) do nothing;
  insert into public.timeline_event_fiches (entry_id, event_id) values ('f0996f59-3613-5eef-9343-d09d0664f353', '01f103ef-08d9-594d-b525-a11210f74d89') on conflict (entry_id) do nothing;
  insert into public.timeline_placements (frise_entry_id, event_id, side, category_id)
  values ('b03fe453-7b1c-561c-b1d2-33f72d04f390', '01f103ef-08d9-594d-b525-a11210f74d89', 'down', (select id from public.timeline_categories where name = 'Révolte, révolution, coup d''État' limit 1))
  on conflict (frise_entry_id, event_id) do nothing;
  insert into public.timeline_events (id, title, date_year, date_month, date_day, date_circa, date_end_year, date_end_month, date_end_day) values ('4d311fef-f2a0-5e92-ace3-098901e5ad8b', 'Mort de Franco', 1975, 11, 20, false, null, null, null) on conflict (id) do nothing;
  insert into public.dossier_entries (id, owner_type, owner_id, type, title, category_id, section_id, tags, sources, status)
  values ('018c8245-efe3-5df0-a6d2-19398630808f', 'country', 'ESP', 'text', 'Mort de Franco', v_cat, 'fe69e1ee-f5bf-5ddb-aa9c-0a635d2f521c', '{}', '[{"label": "UNED (Canal UNED) — La Transición : la muerte de Franco, 20 novembre 1975", "url": "https://canal.uned.es/uploads/material/6a58c8cc97590da755099da2/AC_08_57.pdf"}, {"label": "Junta de Andalucía (Archivo Histórico Provincial de Málaga) — El proceso electoral", "url": "https://www.juntadeandalucia.es/cultura/archivos_html/sites/default/contenidos/archivos/ahpmalaga/documentos/2.DOC_MES_201706_EL_PROCESO_ELECTORAL.pdf"}, {"label": "C. Romero Salvador (Univ. de la Experiencia, Saragosse) — Claves para entender la Transición", "url": "https://uez.unizar.es/sites/uez/files/users/pjulian/TrabajosTaller/PowerPoints/claves_para_entender_la_transicion_espanola.pdf"}]'::jsonb, 'published')
  on conflict (id) do nothing;
  insert into public.timeline_event_fiches (entry_id, event_id) values ('018c8245-efe3-5df0-a6d2-19398630808f', '4d311fef-f2a0-5e92-ace3-098901e5ad8b') on conflict (entry_id) do nothing;
  insert into public.timeline_placements (frise_entry_id, event_id, side, category_id)
  values ('b03fe453-7b1c-561c-b1d2-33f72d04f390', '4d311fef-f2a0-5e92-ace3-098901e5ad8b', 'down', (select id from public.timeline_categories where name = 'Naissance, avènement, mort' limit 1))
  on conflict (frise_entry_id, event_id) do nothing;
  insert into public.timeline_events (id, title, date_year, date_month, date_day, date_circa, date_end_year, date_end_month, date_end_day) values ('805e1076-79e8-5333-b2b2-8daf9c017420', 'Constitution de 1978 ratifiée par référendum', 1978, 12, 6, false, null, null, null) on conflict (id) do nothing;
  insert into public.dossier_entries (id, owner_type, owner_id, type, title, category_id, section_id, tags, sources, status)
  values ('fc4cc390-1fee-509e-9f7b-db626d00a8f8', 'country', 'ESP', 'text', 'Constitution de 1978 ratifiée par référendum', v_cat, 'fe69e1ee-f5bf-5ddb-aa9c-0a635d2f521c', '{}', '[{"label": "Congreso de los Diputados — Constitución de 1978", "url": "https://www.congreso.es/es/cem/const1978"}, {"label": "Univ. Carlos III de Madrid (OCW, R. Ruiz Franco) — La Constitución de 1978", "url": "https://ocw.uc3m.es/pluginfile.php/7472/mod_page/content/22/T6-3-2_Constitucion-1978.pdf"}, {"label": "Cortes — Sesión conjunta del 27 de diciembre de 1978 (sanción de la Constitución)", "url": "https://www.congreso.es/public_oficiales/L0/CONG/DS/SC_000.PDF"}]'::jsonb, 'published')
  on conflict (id) do nothing;
  insert into public.timeline_event_fiches (entry_id, event_id) values ('fc4cc390-1fee-509e-9f7b-db626d00a8f8', '805e1076-79e8-5333-b2b2-8daf9c017420') on conflict (entry_id) do nothing;
  insert into public.timeline_placements (frise_entry_id, event_id, side, category_id)
  values ('b03fe453-7b1c-561c-b1d2-33f72d04f390', '805e1076-79e8-5333-b2b2-8daf9c017420', 'up', (select id from public.timeline_categories where name = 'Loi, réforme, constitution' limit 1))
  on conflict (frise_entry_id, event_id) do nothing;
  insert into public.timeline_events (id, title, date_year, date_month, date_day, date_circa, date_end_year, date_end_month, date_end_day) values ('f0af13a5-bf22-544a-9d8c-e4b9284252d1', 'Adhésion à la Communauté économique européenne (traité signé le 12 juin 1985)', 1986, 1, 1, false, null, null, null) on conflict (id) do nothing;
  insert into public.dossier_entries (id, owner_type, owner_id, type, title, category_id, section_id, tags, sources, status)
  values ('bffdd183-c453-546c-88d2-6ac2b4960949', 'country', 'ESP', 'text', 'Adhésion à la Communauté économique européenne (traité signé le 12 juin 1985)', v_cat, 'fe69e1ee-f5bf-5ddb-aa9c-0a635d2f521c', '{}', '[{"label": "Ministerio de Asuntos Exteriores — España en la UE", "url": "https://exteriores.gob.es/es/PoliticaExterior/Paginas/EspanaUE.aspx"}, {"label": "BOE — Instrumento de ratificación del Tratado de adhesión (BOE n° 1, 1er janvier 1986)", "url": "https://boe.es/buscar/doc.php?id=BOE-A-1986-1"}, {"label": "CVCE (Univ. du Luxembourg) — L''adhésion de l''Espagne aux Communautés", "url": "https://www.cvce.eu/content/publication/2010/5/4/86271af3-f326-4ce5-96f0-fbc536725764/publishable_es.pdf"}, {"label": "Real Academia Española (DPEJ) — Adhesión de España", "url": "https://dpej.rae.es/lema/adhesi%C3%B3n-de-espa%C3%B1a"}]'::jsonb, 'published')
  on conflict (id) do nothing;
  insert into public.timeline_event_fiches (entry_id, event_id) values ('bffdd183-c453-546c-88d2-6ac2b4960949', 'f0af13a5-bf22-544a-9d8c-e4b9284252d1') on conflict (entry_id) do nothing;
  insert into public.timeline_placements (frise_entry_id, event_id, side, category_id)
  values ('b03fe453-7b1c-561c-b1d2-33f72d04f390', 'f0af13a5-bf22-544a-9d8c-e4b9284252d1', 'down', (select id from public.timeline_categories where name = 'Traité et accord' limit 1))
  on conflict (frise_entry_id, event_id) do nothing;
  if (select count(*) from public.dossier_sections where period_frise_id = 'b03fe453-7b1c-561c-b1d2-33f72d04f390') <> 4
     or (select count(*) from public.timeline_events where id = any(array['3101ed75-869b-50af-981c-00b211be42f7', '4b1abd33-a4de-53e5-b690-abd6d079ae5b', '257a9f92-e44c-506b-bb4a-2a42f8875e37', '2b6bbd99-ee81-5dc0-add0-1b5fccf750f9', '45cdbf62-d2de-527b-8f97-1fbfa20a783a', 'c56c3438-1931-5bb4-9c02-c5b3d4aefbac', 'f49bcdbd-fa19-5932-a6a1-04f4d434f081', '01f103ef-08d9-594d-b525-a11210f74d89', '4d311fef-f2a0-5e92-ace3-098901e5ad8b', '805e1076-79e8-5333-b2b2-8daf9c017420', 'f0af13a5-bf22-544a-9d8c-e4b9284252d1']::uuid[])) <> 11
     or (select count(*) from public.timeline_event_fiches where event_id = any(array['3101ed75-869b-50af-981c-00b211be42f7', '4b1abd33-a4de-53e5-b690-abd6d079ae5b', '257a9f92-e44c-506b-bb4a-2a42f8875e37', '2b6bbd99-ee81-5dc0-add0-1b5fccf750f9', '45cdbf62-d2de-527b-8f97-1fbfa20a783a', 'c56c3438-1931-5bb4-9c02-c5b3d4aefbac', 'f49bcdbd-fa19-5932-a6a1-04f4d434f081', '01f103ef-08d9-594d-b525-a11210f74d89', '4d311fef-f2a0-5e92-ace3-098901e5ad8b', '805e1076-79e8-5333-b2b2-8daf9c017420', 'f0af13a5-bf22-544a-9d8c-e4b9284252d1']::uuid[])) <> 11
     or (select count(*) from public.timeline_placements where frise_entry_id = 'b03fe453-7b1c-561c-b1d2-33f72d04f390') <> 11 then
    raise exception 'Nombre de périodes, d''événements, de fiches ou de placements inattendu : tout est annulé.';
  end if;
end $$;
