-- ============================================================
-- Atlas Géopolitique — frises_v12 (2026-12-26) : frise « Histoire des États-Unis » (USA)
--
-- Demande de Martin (2026-12-25) : « fais des frises pour d'autres pays, angleterre, espagne… ne t'arrête pas ».
-- Bornes = périodisation SHEC/CUNY (1621, 1751, 1816, 1861, 1877, 1914, 1929, 1946, 1976), recoupée par la Library of Congress et UCLA ; début en 1492 (LoC).
-- CRÉATION seulement (aucune suppression) :
--   1) la section « Chronologie » de USA si elle n'existe pas encore ;
--   2) la frise « Histoire des États-Unis » avec 10 périodes (années seules, conventions enseignées) ;
--   3) 7 événements = un point + une fiche (titre, date, sources, sans texte) rangée dans sa période.
-- Règle de bord : un événement daté exactement sur une borne est rangé dans la période qui commence à cette date.
-- Sources, réserves et désaccords : docs/sources/frises.md (section « USA »). Années seules pour les périodes.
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
  if (select count(distinct name) from public.timeline_categories where name in ('Guerre et bataille', 'Loi, réforme, constitution', 'Révolte, révolution, coup d''État', 'Traité et accord')) <> 4 then
    raise exception 'Une catégorie de couleur est introuvable : rien n''a été fait.';
  end if;
  if not exists (select 1 from public.dossier_categories where id = v_cat and name = 'Histoire') then
    raise exception 'Catégorie Histoire introuvable : rien n''a été fait.';
  end if;
  insert into public.dossier_sections (id, category_id, owner_type, owner_id, parent_section_id, title, position)
  select 'aaea2410-9b99-559a-9e7a-9c168d062ff9', v_cat, 'country', 'USA', null, 'Chronologie', 1
  where not exists (select 1 from public.dossier_sections where owner_id = 'USA' and category_id = v_cat and title = 'Chronologie' and parent_section_id is null)
  on conflict (id) do nothing;

  insert into public.dossier_entries (id, owner_type, owner_id, type, title, category_id, section_id, tags, sources, status)
  values ('71464155-356a-5a1f-b19a-451ca70b6b9c', 'country', 'USA', 'frise', 'Histoire des États-Unis', v_cat, (select id from public.dossier_sections where owner_id = 'USA' and category_id = v_cat and title = 'Chronologie' and parent_section_id is null order by created_at limit 1), '{}', '[{"label": "SHEC / CUNY (American Social History Project) — Périodes de l''histoire des États-Unis (to 1620 … 1976-)", "url": "https://shec.ashp.cuny.edu/voca/show/coverage"}, {"label": "Library of Congress (Learning Page) — Cadre chronologique : Colonial Settlement (1492-1763)…", "url": "https://webarchive.library.unt.edu/eot2008/20090109062114/http:/learning.loc.gov/learn/start/inres/ushist/chrono.html"}, {"label": "UCLA, National Center for History in the Schools — Periodization for U.S. History", "url": "https://phi.history.ucla.edu/history-standards/preface/developing-standards"}]'::jsonb, 'published')
  on conflict (id) do nothing;
  insert into public.dossier_sections (id, category_id, owner_type, owner_id, parent_section_id, title, position, period_frise_id, period_is_transition, period_color, period_start_year, period_start_month, period_start_day, period_start_circa, period_end_year, period_end_month, period_end_day, period_end_circa)
  values ('12709d36-72ad-527b-abeb-392e5c4c5b6a', v_cat, 'country', 'USA', (select id from public.dossier_sections where owner_id = 'USA' and category_id = v_cat and title = 'Chronologie' and parent_section_id is null order by created_at limit 1), 'Les trois mondes se rencontrent', 0, '71464155-356a-5a1f-b19a-451ca70b6b9c', false, '#7f8c8d', 1492, null, null, false, 1621, null, null, false)
  on conflict (id) do nothing;
  insert into public.dossier_sections (id, category_id, owner_type, owner_id, parent_section_id, title, position, period_frise_id, period_is_transition, period_color, period_start_year, period_start_month, period_start_day, period_start_circa, period_end_year, period_end_month, period_end_day, period_end_circa)
  values ('d6b91b14-4eac-5e21-8402-f1887acc085c', v_cat, 'country', 'USA', (select id from public.dossier_sections where owner_id = 'USA' and category_id = v_cat and title = 'Chronologie' and parent_section_id is null order by created_at limit 1), 'Colonisation et peuplement', 1, '71464155-356a-5a1f-b19a-451ca70b6b9c', false, '#8e44ad', 1621, null, null, false, 1751, null, null, false)
  on conflict (id) do nothing;
  insert into public.dossier_sections (id, category_id, owner_type, owner_id, parent_section_id, title, position, period_frise_id, period_is_transition, period_color, period_start_year, period_start_month, period_start_day, period_start_circa, period_end_year, period_end_month, period_end_day, period_end_circa)
  values ('fcb041a7-ee3c-5711-a29b-13b81e0e13df', v_cat, 'country', 'USA', (select id from public.dossier_sections where owner_id = 'USA' and category_id = v_cat and title = 'Chronologie' and parent_section_id is null order by created_at limit 1), 'Révolution et nouvelle nation', 2, '71464155-356a-5a1f-b19a-451ca70b6b9c', false, '#c0392b', 1751, null, null, false, 1816, null, null, false)
  on conflict (id) do nothing;
  insert into public.dossier_sections (id, category_id, owner_type, owner_id, parent_section_id, title, position, period_frise_id, period_is_transition, period_color, period_start_year, period_start_month, period_start_day, period_start_circa, period_end_year, period_end_month, period_end_day, period_end_circa)
  values ('aa684454-ab84-5428-9bc0-7a513cac19d3', v_cat, 'country', 'USA', (select id from public.dossier_sections where owner_id = 'USA' and category_id = v_cat and title = 'Chronologie' and parent_section_id is null order by created_at limit 1), 'Amérique d''avant la guerre de Sécession', 3, '71464155-356a-5a1f-b19a-451ca70b6b9c', false, '#e67e22', 1816, null, null, false, 1861, null, null, false)
  on conflict (id) do nothing;
  insert into public.dossier_sections (id, category_id, owner_type, owner_id, parent_section_id, title, position, period_frise_id, period_is_transition, period_color, period_start_year, period_start_month, period_start_day, period_start_circa, period_end_year, period_end_month, period_end_day, period_end_circa)
  values ('70ec712a-c542-5ce0-9808-82379a289c9a', v_cat, 'country', 'USA', (select id from public.dossier_sections where owner_id = 'USA' and category_id = v_cat and title = 'Chronologie' and parent_section_id is null order by created_at limit 1), 'Guerre de Sécession et Reconstruction', 4, '71464155-356a-5a1f-b19a-451ca70b6b9c', false, '#2980b9', 1861, null, null, false, 1877, null, null, false)
  on conflict (id) do nothing;
  insert into public.dossier_sections (id, category_id, owner_type, owner_id, parent_section_id, title, position, period_frise_id, period_is_transition, period_color, period_start_year, period_start_month, period_start_day, period_start_circa, period_end_year, period_end_month, period_end_day, period_end_circa)
  values ('24f14102-8bff-5060-9d39-b8c41d81632a', v_cat, 'country', 'USA', (select id from public.dossier_sections where owner_id = 'USA' and category_id = v_cat and title = 'Chronologie' and parent_section_id is null order by created_at limit 1), 'Industrialisation et expansion', 5, '71464155-356a-5a1f-b19a-451ca70b6b9c', false, '#16a085', 1877, null, null, false, 1914, null, null, false)
  on conflict (id) do nothing;
  insert into public.dossier_sections (id, category_id, owner_type, owner_id, parent_section_id, title, position, period_frise_id, period_is_transition, period_color, period_start_year, period_start_month, period_start_day, period_start_circa, period_end_year, period_end_month, period_end_day, period_end_circa)
  values ('33dd03d6-1578-5898-a21e-5414110cae36', v_cat, 'country', 'USA', (select id from public.dossier_sections where owner_id = 'USA' and category_id = v_cat and title = 'Chronologie' and parent_section_id is null order by created_at limit 1), 'L''Amérique moderne', 6, '71464155-356a-5a1f-b19a-451ca70b6b9c', false, '#d35400', 1914, null, null, false, 1929, null, null, false)
  on conflict (id) do nothing;
  insert into public.dossier_sections (id, category_id, owner_type, owner_id, parent_section_id, title, position, period_frise_id, period_is_transition, period_color, period_start_year, period_start_month, period_start_day, period_start_circa, period_end_year, period_end_month, period_end_day, period_end_circa)
  values ('e5fe5ee8-ecba-5d64-ab72-a2533b61dc0f', v_cat, 'country', 'USA', (select id from public.dossier_sections where owner_id = 'USA' and category_id = v_cat and title = 'Chronologie' and parent_section_id is null order by created_at limit 1), 'Grande Dépression et Seconde Guerre mondiale', 7, '71464155-356a-5a1f-b19a-451ca70b6b9c', false, '#34495e', 1929, null, null, false, 1946, null, null, false)
  on conflict (id) do nothing;
  insert into public.dossier_sections (id, category_id, owner_type, owner_id, parent_section_id, title, position, period_frise_id, period_is_transition, period_color, period_start_year, period_start_month, period_start_day, period_start_circa, period_end_year, period_end_month, period_end_day, period_end_circa)
  values ('51841a16-12fc-5708-bcd2-7f3297361bcd', v_cat, 'country', 'USA', (select id from public.dossier_sections where owner_id = 'USA' and category_id = v_cat and title = 'Chronologie' and parent_section_id is null order by created_at limit 1), 'L''Amérique d''après-guerre', 8, '71464155-356a-5a1f-b19a-451ca70b6b9c', false, '#27ae60', 1946, null, null, false, 1976, null, null, false)
  on conflict (id) do nothing;
  insert into public.dossier_sections (id, category_id, owner_type, owner_id, parent_section_id, title, position, period_frise_id, period_is_transition, period_color, period_start_year, period_start_month, period_start_day, period_start_circa, period_end_year, period_end_month, period_end_day, period_end_circa)
  values ('afe2e0dd-98c3-5f83-9d9f-565db495ec0a', v_cat, 'country', 'USA', (select id from public.dossier_sections where owner_id = 'USA' and category_id = v_cat and title = 'Chronologie' and parent_section_id is null order by created_at limit 1), 'Les États-Unis contemporains', 9, '71464155-356a-5a1f-b19a-451ca70b6b9c', false, '#8e44ad', 1976, null, null, false, null, null, null, false)
  on conflict (id) do nothing;
  insert into public.timeline_events (id, title, date_year, date_month, date_day, date_circa, date_end_year, date_end_month, date_end_day) values ('9d9a4e1d-d206-5810-aaab-c18f65fc0277', 'Adoption de la Déclaration d''indépendance', 1776, 7, 4, false, null, null, null) on conflict (id) do nothing;
  insert into public.dossier_entries (id, owner_type, owner_id, type, title, category_id, section_id, tags, sources, status)
  values ('c7fe56e4-19e0-52ed-8d3e-98d356832034', 'country', 'USA', 'text', 'Adoption de la Déclaration d''indépendance', v_cat, 'fcb041a7-ee3c-5711-a29b-13b81e0e13df', '{}', '[{"label": "Univ. de Chicago — America turns 250: how the Declaration of Independence endures", "url": "https://news.uchicago.edu/story/america-turns-250-how-declaration-independence-endures"}, {"label": "National Constitution Center — About the Declaration of Independence", "url": "https://constitutioncenter.org/declaration/about-the-declaration-of-independence"}, {"label": "National Park Service — The Road to Independence", "url": "https://nps.gov/inde/learn/historyculture/stories-theroadtoindependence.htm"}, {"label": "Grand Canyon University (D. Dean) — le vote d''indépendance a eu lieu le 2 juillet", "url": "https://news.gcu.edu/?p=82603"}]'::jsonb, 'published')
  on conflict (id) do nothing;
  insert into public.timeline_event_fiches (entry_id, event_id) values ('c7fe56e4-19e0-52ed-8d3e-98d356832034', '9d9a4e1d-d206-5810-aaab-c18f65fc0277') on conflict (entry_id) do nothing;
  insert into public.timeline_placements (frise_entry_id, event_id, side, category_id)
  values ('71464155-356a-5a1f-b19a-451ca70b6b9c', '9d9a4e1d-d206-5810-aaab-c18f65fc0277', 'up', (select id from public.timeline_categories where name = 'Révolte, révolution, coup d''État' limit 1))
  on conflict (frise_entry_id, event_id) do nothing;
  insert into public.timeline_events (id, title, date_year, date_month, date_day, date_circa, date_end_year, date_end_month, date_end_day) values ('b32b36cc-bb93-5ab7-b761-937fd25192d8', 'Traité de Paris : la Grande-Bretagne reconnaît l''indépendance', 1783, 9, 3, false, null, null, null) on conflict (id) do nothing;
  insert into public.dossier_entries (id, owner_type, owner_id, type, title, category_id, section_id, tags, sources, status)
  values ('8c6ec38d-bdf0-5d12-9d2c-7abe82d115d0', 'country', 'USA', 'text', 'Traité de Paris : la Grande-Bretagne reconnaît l''indépendance', v_cat, 'fcb041a7-ee3c-5711-a29b-13b81e0e13df', '{}', '[{"label": "National Archives (États-Unis) — Treaty of Paris (1783)", "url": "https://www.archives.gov/milestone-documents/treaty-of-paris"}, {"label": "Ashbrook Center (Ashland University), TeachingAmericanHistory — Treaty of Paris (1783)", "url": "https://teachingamericanhistory.org/document/treaty-of-paris/"}, {"label": "EBSCO Research Starters — Treaty of Paris", "url": "https://ebsco.com/research-starters/history/treaty-paris"}]'::jsonb, 'published')
  on conflict (id) do nothing;
  insert into public.timeline_event_fiches (entry_id, event_id) values ('8c6ec38d-bdf0-5d12-9d2c-7abe82d115d0', 'b32b36cc-bb93-5ab7-b761-937fd25192d8') on conflict (entry_id) do nothing;
  insert into public.timeline_placements (frise_entry_id, event_id, side, category_id)
  values ('71464155-356a-5a1f-b19a-451ca70b6b9c', 'b32b36cc-bb93-5ab7-b761-937fd25192d8', 'down', (select id from public.timeline_categories where name = 'Traité et accord' limit 1))
  on conflict (frise_entry_id, event_id) do nothing;
  insert into public.timeline_events (id, title, date_year, date_month, date_day, date_circa, date_end_year, date_end_month, date_end_day) values ('a2392add-46eb-54c9-95bc-da0f257a4f66', 'La Constitution entre en vigueur : ratification par le New Hampshire', 1788, 6, 21, false, null, null, null) on conflict (id) do nothing;
  insert into public.dossier_entries (id, owner_type, owner_id, type, title, category_id, section_id, tags, sources, status)
  values ('0622e5a2-a195-5aea-bae7-9be6d768b605', 'country', 'USA', 'text', 'La Constitution entre en vigueur : ratification par le New Hampshire', v_cat, 'fcb041a7-ee3c-5711-a29b-13b81e0e13df', '{}', '[{"label": "National Constitution Center — The day the Constitution was ratified", "url": "https://constitutioncenter.org/amp/blog/the-day-the-constitution-was-ratified"}, {"label": "National Archives (Prologue) — Constitution, Article VII et ratification", "url": "https://prologue.blogs.archives.gov/?p=33454"}, {"label": "EBSCO Research Starters — New Hampshire Ratifies the Constitution", "url": "https://www.ebsco.com/research-starters/history/new-hampshire-ratifies-constitution"}]'::jsonb, 'published')
  on conflict (id) do nothing;
  insert into public.timeline_event_fiches (entry_id, event_id) values ('0622e5a2-a195-5aea-bae7-9be6d768b605', 'a2392add-46eb-54c9-95bc-da0f257a4f66') on conflict (entry_id) do nothing;
  insert into public.timeline_placements (frise_entry_id, event_id, side, category_id)
  values ('71464155-356a-5a1f-b19a-451ca70b6b9c', 'a2392add-46eb-54c9-95bc-da0f257a4f66', 'up', (select id from public.timeline_categories where name = 'Loi, réforme, constitution' limit 1))
  on conflict (frise_entry_id, event_id) do nothing;
  insert into public.timeline_events (id, title, date_year, date_month, date_day, date_circa, date_end_year, date_end_month, date_end_day) values ('e27c7edf-5139-525c-a192-408bb86d0e20', 'Fort Sumter : début de la guerre de Sécession', 1861, 4, 12, false, null, null, null) on conflict (id) do nothing;
  insert into public.dossier_entries (id, owner_type, owner_id, type, title, category_id, section_id, tags, sources, status)
  values ('58406c95-5cce-5a9b-bb56-07f558eb9ecf', 'country', 'USA', 'text', 'Fort Sumter : début de la guerre de Sécession', v_cat, '70ec712a-c542-5ce0-9808-82379a289c9a', '{}', '[{"label": "National Park Service — Civil War Timeline", "url": "https://www.nps.gov/gett/learn/historyculture/civil-war-timeline.htm"}, {"label": "Dickinson College (House Divided) — The bombardment of Fort Sumter", "url": "https://hd.housedivided.dickinson.edu/node/9607"}, {"label": "Smithsonian Magazine — Fort Sumter: The Civil War Begins", "url": "https://www.smithsonianmag.com/history/fort-sumter-the-civil-war-begins-1018791/"}]'::jsonb, 'published')
  on conflict (id) do nothing;
  insert into public.timeline_event_fiches (entry_id, event_id) values ('58406c95-5cce-5a9b-bb56-07f558eb9ecf', 'e27c7edf-5139-525c-a192-408bb86d0e20') on conflict (entry_id) do nothing;
  insert into public.timeline_placements (frise_entry_id, event_id, side, category_id)
  values ('71464155-356a-5a1f-b19a-451ca70b6b9c', 'e27c7edf-5139-525c-a192-408bb86d0e20', 'down', (select id from public.timeline_categories where name = 'Guerre et bataille' limit 1))
  on conflict (frise_entry_id, event_id) do nothing;
  insert into public.timeline_events (id, title, date_year, date_month, date_day, date_circa, date_end_year, date_end_month, date_end_day) values ('df9bf4d8-50ab-56c3-9357-d312102725df', 'Reddition de Lee à Appomattox', 1865, 4, 9, false, null, null, null) on conflict (id) do nothing;
  insert into public.dossier_entries (id, owner_type, owner_id, type, title, category_id, section_id, tags, sources, status)
  values ('108d5a42-aef5-549a-8b21-549c7b8b04d6', 'country', 'USA', 'text', 'Reddition de Lee à Appomattox', v_cat, '70ec712a-c542-5ce0-9808-82379a289c9a', '{}', '[{"label": "American Battlefield Trust — The Month that Started and Ended the Civil War", "url": "https://www.battlefields.org/learn/articles/month-started-and-ended-civil-war"}, {"label": "Taylor & Francis (ouvrage universitaire) — chapitre sur 1861-1865", "url": "https://www.taylorfrancis.com/books/9780203904107/chapters/10.4324/9780203904107-10"}, {"label": "National Park Service — Civil War Timeline", "url": "https://www.nps.gov/gett/learn/historyculture/civil-war-timeline.htm"}]'::jsonb, 'published')
  on conflict (id) do nothing;
  insert into public.timeline_event_fiches (entry_id, event_id) values ('108d5a42-aef5-549a-8b21-549c7b8b04d6', 'df9bf4d8-50ab-56c3-9357-d312102725df') on conflict (entry_id) do nothing;
  insert into public.timeline_placements (frise_entry_id, event_id, side, category_id)
  values ('71464155-356a-5a1f-b19a-451ca70b6b9c', 'df9bf4d8-50ab-56c3-9357-d312102725df', 'up', (select id from public.timeline_categories where name = 'Guerre et bataille' limit 1))
  on conflict (frise_entry_id, event_id) do nothing;
  insert into public.timeline_events (id, title, date_year, date_month, date_day, date_circa, date_end_year, date_end_month, date_end_day) values ('90c133fe-5f88-5647-bea2-c94e2691d92a', 'Attaque de Pearl Harbor (les États-Unis entrent en guerre le lendemain)', 1941, 12, 7, false, null, null, null) on conflict (id) do nothing;
  insert into public.dossier_entries (id, owner_type, owner_id, type, title, category_id, section_id, tags, sources, status)
  values ('b6b9860e-892d-5695-8f2f-7f9718449081', 'country', 'USA', 'text', 'Attaque de Pearl Harbor (les États-Unis entrent en guerre le lendemain)', v_cat, 'e5fe5ee8-ecba-5d64-ab72-a2533b61dc0f', '{}', '[{"label": "US Holocaust Memorial Museum — Pearl Harbor, December 7, 1941", "url": "https://encyclopedia.ushmm.org/content/en/article/pearl-harbor"}, {"label": "Smithsonian (National Museum of American History) — Pearl Harbor", "url": "https://americanhistory.si.edu/ko/node/21964"}, {"label": "Herkimer College (Lumen) — The Pacific War : Pearl Harbor", "url": "https://courses.lumenlearning.com/atd-herkimer-worldhistory2/?p=3501"}]'::jsonb, 'published')
  on conflict (id) do nothing;
  insert into public.timeline_event_fiches (entry_id, event_id) values ('b6b9860e-892d-5695-8f2f-7f9718449081', '90c133fe-5f88-5647-bea2-c94e2691d92a') on conflict (entry_id) do nothing;
  insert into public.timeline_placements (frise_entry_id, event_id, side, category_id)
  values ('71464155-356a-5a1f-b19a-451ca70b6b9c', '90c133fe-5f88-5647-bea2-c94e2691d92a', 'down', (select id from public.timeline_categories where name = 'Guerre et bataille' limit 1))
  on conflict (frise_entry_id, event_id) do nothing;
  insert into public.timeline_events (id, title, date_year, date_month, date_day, date_circa, date_end_year, date_end_month, date_end_day) values ('230ac7af-daed-506c-8005-f339fe9c77a9', 'Loi sur les droits civiques (Civil Rights Act)', 1964, 7, 2, false, null, null, null) on conflict (id) do nothing;
  insert into public.dossier_entries (id, owner_type, owner_id, type, title, category_id, section_id, tags, sources, status)
  values ('072e77ed-96f3-590f-8ef7-05236f3d6ad4', 'country', 'USA', 'text', 'Loi sur les droits civiques (Civil Rights Act)', v_cat, '51841a16-12fc-5708-bcd2-7f3297361bcd', '{}', '[{"label": "Miller Center (Univ. de Virginie) — The Civil Rights Act of 1964", "url": "https://millercenter.org/node/39101"}, {"label": "Chambre des représentants (History, Art & Archives) — Legislation", "url": "https://history.house.gov/Oral-History/Events/Civil-Rights/legislation/"}, {"label": "National Archives — Passage of the Civil Rights Act of 1964", "url": "https://unwritten-record.blogs.archives.gov/2024/07/02/spotlight-passage-of-the-civil-rights-act-of-1964/"}]'::jsonb, 'published')
  on conflict (id) do nothing;
  insert into public.timeline_event_fiches (entry_id, event_id) values ('072e77ed-96f3-590f-8ef7-05236f3d6ad4', '230ac7af-daed-506c-8005-f339fe9c77a9') on conflict (entry_id) do nothing;
  insert into public.timeline_placements (frise_entry_id, event_id, side, category_id)
  values ('71464155-356a-5a1f-b19a-451ca70b6b9c', '230ac7af-daed-506c-8005-f339fe9c77a9', 'up', (select id from public.timeline_categories where name = 'Loi, réforme, constitution' limit 1))
  on conflict (frise_entry_id, event_id) do nothing;
  if (select count(*) from public.dossier_sections where period_frise_id = '71464155-356a-5a1f-b19a-451ca70b6b9c') <> 10
     or (select count(*) from public.timeline_events where id = any(array['9d9a4e1d-d206-5810-aaab-c18f65fc0277', 'b32b36cc-bb93-5ab7-b761-937fd25192d8', 'a2392add-46eb-54c9-95bc-da0f257a4f66', 'e27c7edf-5139-525c-a192-408bb86d0e20', 'df9bf4d8-50ab-56c3-9357-d312102725df', '90c133fe-5f88-5647-bea2-c94e2691d92a', '230ac7af-daed-506c-8005-f339fe9c77a9']::uuid[])) <> 7
     or (select count(*) from public.timeline_event_fiches where event_id = any(array['9d9a4e1d-d206-5810-aaab-c18f65fc0277', 'b32b36cc-bb93-5ab7-b761-937fd25192d8', 'a2392add-46eb-54c9-95bc-da0f257a4f66', 'e27c7edf-5139-525c-a192-408bb86d0e20', 'df9bf4d8-50ab-56c3-9357-d312102725df', '90c133fe-5f88-5647-bea2-c94e2691d92a', '230ac7af-daed-506c-8005-f339fe9c77a9']::uuid[])) <> 7
     or (select count(*) from public.timeline_placements where frise_entry_id = '71464155-356a-5a1f-b19a-451ca70b6b9c') <> 7 then
    raise exception 'Nombre de périodes, d''événements, de fiches ou de placements inattendu : tout est annulé.';
  end if;
end $$;
