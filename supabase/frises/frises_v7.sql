-- ============================================================
-- Atlas Géopolitique — frises_v7 (Allemagne, Moyen Âge : 19 événements sourcés)
--
-- Demande de Martin (2026-12-25) : faire la frise de l'Allemagne complète, période par période (suite : Moyen Âge, de 476 à 1495).
-- CRÉATION seulement (aucune suppression) : 19 événements = un point sur la frise + une fiche (titre, date et sources, sans texte) rangée dans sa période.
-- Chaque date a au moins 2 sources dont une universitaire : voir docs/sources/frises.md. Années seules sauf mention contraire (« circa » = approximatif).
-- Les couleurs sont lues par leur nom dans timeline_categories ; si un nom manque, le script s'arrête sans rien écrire.
-- Prérequis : frises_v4 exécuté. Idempotent. Exécuté par Claude via le connecteur Supabase (décision de Martin, 2026-11-02).
-- Retour arrière : supprimer les points (et leurs fiches) concernés dans l'appli.
-- ============================================================
do $$
declare
  v_cat uuid := '428a2e75-c8e3-51a1-b12a-bfe7a4018659';
begin
  if (select count(*) from public.dossier_sections where owner_id = 'DEU' and id = any(array['8bb0e69e-9276-57de-bd0b-c9575e858889', 'b1b450fd-f399-58e9-96b2-0c14f9cef51c', 'e8e21a18-d256-593c-94f6-57694bca3af4', 'eef4c650-2f41-5b3b-b83a-ff138990a95a', 'f66cc92b-a427-5a6b-b96c-d14a7b33bc36']::uuid[])) <> 5
     or (select count(*) from public.dossier_entries where owner_id = 'DEU' and type = 'frise' and id = any(array['51eac2c8-758f-555d-b7b8-0960d581b35a']::uuid[])) <> 1 then
    raise exception 'Période ou frise de l''Allemagne (frises_v4) introuvable : rien n''a été fait.';
  end if;
  if (select count(distinct name) from public.timeline_categories where name in ('Crise, catastrophe, épidémie', 'Guerre et bataille', 'Loi, réforme, constitution', 'Naissance, avènement, mort', 'Religion, idées et culture', 'Traité et accord', 'Élection et changement de régime')) <> 7 then
    raise exception 'Une catégorie de couleur est introuvable dans timeline_categories : rien n''a été fait.';
  end if;
  insert into public.timeline_events (id, title, date_year, date_month, date_day, date_circa, date_end_year, date_end_month, date_end_day) values ('a448bb33-f505-589f-b7d9-1ea9624d2d5d', 'Boniface reçoit du pape sa mission en Germanie', 719, null, null, false, null, null, null) on conflict (id) do nothing;
  insert into public.dossier_entries (id, owner_type, owner_id, type, title, category_id, section_id, tags, sources, status)
  values ('563d1d2a-e2fd-5da1-a540-2577ffacfaae', 'country', 'DEU', 'text', 'Boniface reçoit du pape sa mission en Germanie', v_cat, 'e8e21a18-d256-593c-94f6-57694bca3af4', '{}', '[{"label": "K. Heinemeyer (Univ. Erfurt), Bonifatius in Thüringen (Heimat Thüringen 2004)", "url": "https://zs.thulb.uni-jena.de/servlets/MCRFileNodeServlet/jportal_derivate_00345572/Heimat_Thueringen_11_2004_Heft_1-7.pdf"}, {"label": "Bonifatius, lettres — notice (Univ. Konstanz, Transmediality)", "url": "https://ojs.ub.uni-konstanz.de/transmed/index.php/tmh/article/download/3/56/67"}, {"label": "Fordham University — Boniface, lettres (éd. Tangl) : mission de 719", "url": "https://sourcebooks.web.fordham.edu/Halsall/basis/boniface-letters.asp"}]'::jsonb, 'published')
  on conflict (id) do nothing;
  insert into public.timeline_event_fiches (entry_id, event_id) values ('563d1d2a-e2fd-5da1-a540-2577ffacfaae', 'a448bb33-f505-589f-b7d9-1ea9624d2d5d') on conflict (entry_id) do nothing;
  insert into public.timeline_placements (frise_entry_id, event_id, side, category_id)
  values ('51eac2c8-758f-555d-b7b8-0960d581b35a', 'a448bb33-f505-589f-b7d9-1ea9624d2d5d', 'up', (select id from public.timeline_categories where name = 'Religion, idées et culture' limit 1))
  on conflict (frise_entry_id, event_id) do nothing;
  insert into public.timeline_events (id, title, date_year, date_month, date_day, date_circa, date_end_year, date_end_month, date_end_day) values ('105d7921-7076-5ac2-af2f-961bc6c7c68d', 'Couronnement impérial de Charlemagne', 800, null, null, false, null, null, null) on conflict (id) do nothing;
  insert into public.dossier_entries (id, owner_type, owner_id, type, title, category_id, section_id, tags, sources, status)
  values ('c39e6d7e-3dc1-58db-8ced-951dd8b1ad22', 'country', 'DEU', 'text', 'Couronnement impérial de Charlemagne', v_cat, 'e8e21a18-d256-593c-94f6-57694bca3af4', '{}', '[{"label": "Univ. de la Sarre (C. Vogel), VL 04B Les derniers Carolingiens — dates : 800, 842, 843, 911", "url": "https://moodle.uni-saarland.de/mod/resource/view.php?id=36232"}, {"label": "Univ. de Tübingen — Mittelalterliche Zeitleiste", "url": "https://uni-tuebingen.de/de/108924"}]'::jsonb, 'published')
  on conflict (id) do nothing;
  insert into public.timeline_event_fiches (entry_id, event_id) values ('c39e6d7e-3dc1-58db-8ced-951dd8b1ad22', '105d7921-7076-5ac2-af2f-961bc6c7c68d') on conflict (entry_id) do nothing;
  insert into public.timeline_placements (frise_entry_id, event_id, side, category_id)
  values ('51eac2c8-758f-555d-b7b8-0960d581b35a', '105d7921-7076-5ac2-af2f-961bc6c7c68d', 'down', (select id from public.timeline_categories where name = 'Naissance, avènement, mort' limit 1))
  on conflict (frise_entry_id, event_id) do nothing;
  insert into public.timeline_events (id, title, date_year, date_month, date_day, date_circa, date_end_year, date_end_month, date_end_day) values ('8ceb855e-768f-57e0-b8d7-df1fbbb7c973', 'Serments de Strasbourg', 842, null, null, false, null, null, null) on conflict (id) do nothing;
  insert into public.dossier_entries (id, owner_type, owner_id, type, title, category_id, section_id, tags, sources, status)
  values ('d70d0de3-3222-5c50-8ae4-8364ff249b49', 'country', 'DEU', 'text', 'Serments de Strasbourg', v_cat, 'e8e21a18-d256-593c-94f6-57694bca3af4', '{}', '[{"label": "Univ. de la Sarre (C. Vogel), VL 04B Les derniers Carolingiens — dates : 800, 842, 843, 911", "url": "https://moodle.uni-saarland.de/mod/resource/view.php?id=36232"}, {"label": "Univ. de Tübingen — Mittelalterliche Zeitleiste", "url": "https://uni-tuebingen.de/de/108924"}]'::jsonb, 'published')
  on conflict (id) do nothing;
  insert into public.timeline_event_fiches (entry_id, event_id) values ('d70d0de3-3222-5c50-8ae4-8364ff249b49', '8ceb855e-768f-57e0-b8d7-df1fbbb7c973') on conflict (entry_id) do nothing;
  insert into public.timeline_placements (frise_entry_id, event_id, side, category_id)
  values ('51eac2c8-758f-555d-b7b8-0960d581b35a', '8ceb855e-768f-57e0-b8d7-df1fbbb7c973', 'up', (select id from public.timeline_categories where name = 'Traité et accord' limit 1))
  on conflict (frise_entry_id, event_id) do nothing;
  insert into public.timeline_events (id, title, date_year, date_month, date_day, date_circa, date_end_year, date_end_month, date_end_day) values ('a189ca17-322a-525a-8a07-ef330e81a548', 'Traité de Verdun : partage de l''empire carolingien', 843, null, null, false, null, null, null) on conflict (id) do nothing;
  insert into public.dossier_entries (id, owner_type, owner_id, type, title, category_id, section_id, tags, sources, status)
  values ('034169c7-f7e3-564e-bf53-22912112baa3', 'country', 'DEU', 'text', 'Traité de Verdun : partage de l''empire carolingien', v_cat, 'eef4c650-2f41-5b3b-b83a-ff138990a95a', '{}', '[{"label": "Univ. de la Sarre (C. Vogel), VL 04B Les derniers Carolingiens — dates : 800, 842, 843, 911", "url": "https://moodle.uni-saarland.de/mod/resource/view.php?id=36232"}, {"label": "Univ. de Tübingen — Mittelalterliche Zeitleiste", "url": "https://uni-tuebingen.de/de/108924"}]'::jsonb, 'published')
  on conflict (id) do nothing;
  insert into public.timeline_event_fiches (entry_id, event_id) values ('034169c7-f7e3-564e-bf53-22912112baa3', 'a189ca17-322a-525a-8a07-ef330e81a548') on conflict (entry_id) do nothing;
  insert into public.timeline_placements (frise_entry_id, event_id, side, category_id)
  values ('51eac2c8-758f-555d-b7b8-0960d581b35a', 'a189ca17-322a-525a-8a07-ef330e81a548', 'down', (select id from public.timeline_categories where name = 'Traité et accord' limit 1))
  on conflict (frise_entry_id, event_id) do nothing;
  insert into public.timeline_events (id, title, date_year, date_month, date_day, date_circa, date_end_year, date_end_month, date_end_day) values ('8c837c18-6e2e-526a-a498-168ce5b8caf7', 'Henri Ier devient roi : début des Ottoniens', 919, null, null, false, null, null, null) on conflict (id) do nothing;
  insert into public.dossier_entries (id, owner_type, owner_id, type, title, category_id, section_id, tags, sources, status)
  values ('a697aef6-dd49-5305-b2ab-2f5bff8fe2d5', 'country', 'DEU', 'text', 'Henri Ier devient roi : début des Ottoniens', v_cat, 'eef4c650-2f41-5b3b-b83a-ff138990a95a', '{}', '[{"label": "Univ. de Tübingen — Mittelalterliche Zeitleiste", "url": "https://uni-tuebingen.de/de/108924"}, {"label": "Univ. de la Sarre (C. Vogel), VL 08 Les Ottoniens (919–936)", "url": "https://moodle.uni-saarland.de/mod/resource/view.php?id=70397"}, {"label": "Univ. Masaryk (Brno) — Ottonen und Salier (extrait de cours)", "url": "https://is.muni.cz/el/phil/jaro2005/NJI_08/um/Ottonen_und_Salier_Vorlesung_Auszug.doc"}]'::jsonb, 'published')
  on conflict (id) do nothing;
  insert into public.timeline_event_fiches (entry_id, event_id) values ('a697aef6-dd49-5305-b2ab-2f5bff8fe2d5', '8c837c18-6e2e-526a-a498-168ce5b8caf7') on conflict (entry_id) do nothing;
  insert into public.timeline_placements (frise_entry_id, event_id, side, category_id)
  values ('51eac2c8-758f-555d-b7b8-0960d581b35a', '8c837c18-6e2e-526a-a498-168ce5b8caf7', 'up', (select id from public.timeline_categories where name = 'Naissance, avènement, mort' limit 1))
  on conflict (frise_entry_id, event_id) do nothing;
  insert into public.timeline_events (id, title, date_year, date_month, date_day, date_circa, date_end_year, date_end_month, date_end_day) values ('02fbcbde-9fd0-5a2f-8c6e-8430008b71b5', 'Otton Ier devient roi', 936, null, null, false, null, null, null) on conflict (id) do nothing;
  insert into public.dossier_entries (id, owner_type, owner_id, type, title, category_id, section_id, tags, sources, status)
  values ('376f6721-6168-53e2-84e1-2ca0426a11a8', 'country', 'DEU', 'text', 'Otton Ier devient roi', v_cat, 'eef4c650-2f41-5b3b-b83a-ff138990a95a', '{}', '[{"label": "Univ. de Tübingen — Mittelalterliche Zeitleiste", "url": "https://uni-tuebingen.de/de/108924"}, {"label": "P. E. Schramm, conférence univ. de Vienne sur le couronnement du 2 février 962 (bpb, APuZ 22/1962)", "url": "https://www.bpb.de/shop/zeitschriften/apuz/archiv/526476/mittelalterliche-staatssymbolik-zur-erinnerung-an-die-kaiserkroenung-otto-i-in-rom-am-2-februar-962/"}]'::jsonb, 'published')
  on conflict (id) do nothing;
  insert into public.timeline_event_fiches (entry_id, event_id) values ('376f6721-6168-53e2-84e1-2ca0426a11a8', '02fbcbde-9fd0-5a2f-8c6e-8430008b71b5') on conflict (entry_id) do nothing;
  insert into public.timeline_placements (frise_entry_id, event_id, side, category_id)
  values ('51eac2c8-758f-555d-b7b8-0960d581b35a', '02fbcbde-9fd0-5a2f-8c6e-8430008b71b5', 'down', (select id from public.timeline_categories where name = 'Naissance, avènement, mort' limit 1))
  on conflict (frise_entry_id, event_id) do nothing;
  insert into public.timeline_events (id, title, date_year, date_month, date_day, date_circa, date_end_year, date_end_month, date_end_day) values ('4590d723-1098-535e-9520-5821383852fc', 'Bataille du Lechfeld', 955, null, null, false, null, null, null) on conflict (id) do nothing;
  insert into public.dossier_entries (id, owner_type, owner_id, type, title, category_id, section_id, tags, sources, status)
  values ('6f87ec71-3941-50d4-8712-ae84ae52bb69', 'country', 'DEU', 'text', 'Bataille du Lechfeld', v_cat, 'eef4c650-2f41-5b3b-b83a-ff138990a95a', '{}', '[{"label": "Univ. de Tübingen — Mittelalterliche Zeitleiste", "url": "https://uni-tuebingen.de/de/108924"}, {"label": "Univ. de la Sarre (C. Vogel), VL 06B Les Ottoniens — dates : 911, 955, 962", "url": "https://moodle.uni-saarland.de/mod/resource/view.php?id=36282"}, {"label": "Lechfeldschlacht und die Folgen für die Region (Univ. Augsburg, Zeitschrift des Hist. Vereins für Schwaben 107)", "url": "https://opus.bibliothek.uni-augsburg.de/opus4/files/37658/Lechfeldschlacht+und+die+Folgen+f%C3%BCr+die+Region-Zeitschrift+des+Historischen+Vereins+f%C3%BCr+Schwaben+107.pdf"}]'::jsonb, 'published')
  on conflict (id) do nothing;
  insert into public.timeline_event_fiches (entry_id, event_id) values ('6f87ec71-3941-50d4-8712-ae84ae52bb69', '4590d723-1098-535e-9520-5821383852fc') on conflict (entry_id) do nothing;
  insert into public.timeline_placements (frise_entry_id, event_id, side, category_id)
  values ('51eac2c8-758f-555d-b7b8-0960d581b35a', '4590d723-1098-535e-9520-5821383852fc', 'up', (select id from public.timeline_categories where name = 'Guerre et bataille' limit 1))
  on conflict (frise_entry_id, event_id) do nothing;
  insert into public.timeline_events (id, title, date_year, date_month, date_day, date_circa, date_end_year, date_end_month, date_end_day) values ('03482c99-af38-5180-926a-004b0d4e484a', 'Couronnement impérial d''Otton Ier à Rome', 962, 2, 2, false, null, null, null) on conflict (id) do nothing;
  insert into public.dossier_entries (id, owner_type, owner_id, type, title, category_id, section_id, tags, sources, status)
  values ('0d4f89bf-b61e-5ffe-83b1-99a945be798f', 'country', 'DEU', 'text', 'Couronnement impérial d''Otton Ier à Rome', v_cat, 'eef4c650-2f41-5b3b-b83a-ff138990a95a', '{}', '[{"label": "Univ. de la Sarre (C. Vogel), VL 06B Les Ottoniens — dates : 911, 955, 962", "url": "https://moodle.uni-saarland.de/mod/resource/view.php?id=36282"}, {"label": "H. Beumann, « Das Kaisertum Ottos des Großen » (Vorträge und Forschungen, univ. Heidelberg)", "url": "https://journals.ub.uni-heidelberg.de/index.php/vuf-sb/article/view/18321/12117"}, {"label": "P. E. Schramm, conférence univ. de Vienne sur le couronnement du 2 février 962 (bpb, APuZ 22/1962)", "url": "https://www.bpb.de/shop/zeitschriften/apuz/archiv/526476/mittelalterliche-staatssymbolik-zur-erinnerung-an-die-kaiserkroenung-otto-i-in-rom-am-2-februar-962/"}, {"label": "Univ. Masaryk (Brno) — Geschichte Mittelalter, Zeittafel", "url": "https://is.muni.cz/el/phil/jaro2017/NJI_08/um/47079282/Geschichte_Mittelalter_Zeittafel.pdf?lang=en"}]'::jsonb, 'published')
  on conflict (id) do nothing;
  insert into public.timeline_event_fiches (entry_id, event_id) values ('0d4f89bf-b61e-5ffe-83b1-99a945be798f', '03482c99-af38-5180-926a-004b0d4e484a') on conflict (entry_id) do nothing;
  insert into public.timeline_placements (frise_entry_id, event_id, side, category_id)
  values ('51eac2c8-758f-555d-b7b8-0960d581b35a', '03482c99-af38-5180-926a-004b0d4e484a', 'down', (select id from public.timeline_categories where name = 'Naissance, avènement, mort' limit 1))
  on conflict (frise_entry_id, event_id) do nothing;
  insert into public.timeline_events (id, title, date_year, date_month, date_day, date_circa, date_end_year, date_end_month, date_end_day) values ('a6693f92-071e-55f8-b3f2-393a955eae8f', 'Synode de Sutri', 1046, null, null, false, null, null, null) on conflict (id) do nothing;
  insert into public.dossier_entries (id, owner_type, owner_id, type, title, category_id, section_id, tags, sources, status)
  values ('4c628b39-031d-59f9-92be-82f703075d7d', 'country', 'DEU', 'text', 'Synode de Sutri', v_cat, '8bb0e69e-9276-57de-bd0b-c9575e858889', '{}', '[{"label": "Univ. de la Sarre (C. Vogel), VL 07B Les Saliens — dates : 1024-1125, 1046, 1077, 1122", "url": "https://moodle.uni-saarland.de/mod/resource/view.php?id=36284"}, {"label": "Univ. de Tübingen — Mittelalterliche Zeitleiste", "url": "https://uni-tuebingen.de/de/108924"}]'::jsonb, 'published')
  on conflict (id) do nothing;
  insert into public.timeline_event_fiches (entry_id, event_id) values ('4c628b39-031d-59f9-92be-82f703075d7d', 'a6693f92-071e-55f8-b3f2-393a955eae8f') on conflict (entry_id) do nothing;
  insert into public.timeline_placements (frise_entry_id, event_id, side, category_id)
  values ('51eac2c8-758f-555d-b7b8-0960d581b35a', 'a6693f92-071e-55f8-b3f2-393a955eae8f', 'up', (select id from public.timeline_categories where name = 'Religion, idées et culture' limit 1))
  on conflict (frise_entry_id, event_id) do nothing;
  insert into public.timeline_events (id, title, date_year, date_month, date_day, date_circa, date_end_year, date_end_month, date_end_day) values ('a78cf41e-c09a-53d9-a563-915e74ae5ae0', 'Henri IV à Canossa', 1077, null, null, false, null, null, null) on conflict (id) do nothing;
  insert into public.dossier_entries (id, owner_type, owner_id, type, title, category_id, section_id, tags, sources, status)
  values ('1bae10be-d1df-5be2-ac58-8ebbf45f3b9c', 'country', 'DEU', 'text', 'Henri IV à Canossa', v_cat, '8bb0e69e-9276-57de-bd0b-c9575e858889', '{}', '[{"label": "Univ. de la Sarre (C. Vogel), VL 07B Les Saliens — dates : 1024-1125, 1046, 1077, 1122", "url": "https://moodle.uni-saarland.de/mod/resource/view.php?id=36284"}, {"label": "Univ. de la Sarre (C. Vogel), VL 04A La réforme de l''Église — dates : 1046, 1077, 1122", "url": "https://moodle.uni-saarland.de/mod/resource/view.php?id=189480"}, {"label": "Deutsche Bibelgesellschaft — Investiturstreit (Gang nach Canossa 1076-77, Wormser Konkordat 1122)", "url": "https://www.die-bibel.de/stichwort/100270"}]'::jsonb, 'published')
  on conflict (id) do nothing;
  insert into public.timeline_event_fiches (entry_id, event_id) values ('1bae10be-d1df-5be2-ac58-8ebbf45f3b9c', 'a78cf41e-c09a-53d9-a563-915e74ae5ae0') on conflict (entry_id) do nothing;
  insert into public.timeline_placements (frise_entry_id, event_id, side, category_id)
  values ('51eac2c8-758f-555d-b7b8-0960d581b35a', 'a78cf41e-c09a-53d9-a563-915e74ae5ae0', 'down', (select id from public.timeline_categories where name = 'Religion, idées et culture' limit 1))
  on conflict (frise_entry_id, event_id) do nothing;
  insert into public.timeline_events (id, title, date_year, date_month, date_day, date_circa, date_end_year, date_end_month, date_end_day) values ('e7324b28-1205-5921-b84a-c8572faf9ae7', 'Concordat de Worms', 1122, null, null, false, null, null, null) on conflict (id) do nothing;
  insert into public.dossier_entries (id, owner_type, owner_id, type, title, category_id, section_id, tags, sources, status)
  values ('046f96ab-9721-5953-982e-afb746ab927e', 'country', 'DEU', 'text', 'Concordat de Worms', v_cat, '8bb0e69e-9276-57de-bd0b-c9575e858889', '{}', '[{"label": "Univ. de la Sarre (C. Vogel), VL 07B Les Saliens — dates : 1024-1125, 1046, 1077, 1122", "url": "https://moodle.uni-saarland.de/mod/resource/view.php?id=36284"}, {"label": "Univ. de la Sarre (C. Vogel), VL 04A La réforme de l''Église — dates : 1046, 1077, 1122", "url": "https://moodle.uni-saarland.de/mod/resource/view.php?id=189480"}, {"label": "Deutsche Bibelgesellschaft — Investiturstreit (Gang nach Canossa 1076-77, Wormser Konkordat 1122)", "url": "https://www.die-bibel.de/stichwort/100270"}]'::jsonb, 'published')
  on conflict (id) do nothing;
  insert into public.timeline_event_fiches (entry_id, event_id) values ('046f96ab-9721-5953-982e-afb746ab927e', 'e7324b28-1205-5921-b84a-c8572faf9ae7') on conflict (entry_id) do nothing;
  insert into public.timeline_placements (frise_entry_id, event_id, side, category_id)
  values ('51eac2c8-758f-555d-b7b8-0960d581b35a', 'e7324b28-1205-5921-b84a-c8572faf9ae7', 'up', (select id from public.timeline_categories where name = 'Traité et accord' limit 1))
  on conflict (frise_entry_id, event_id) do nothing;
  insert into public.timeline_events (id, title, date_year, date_month, date_day, date_circa, date_end_year, date_end_month, date_end_day) values ('8b248155-5dc9-59ea-9dc7-9db737aa8f5e', 'Frédéric Barberousse devient roi', 1152, null, null, false, null, null, null) on conflict (id) do nothing;
  insert into public.dossier_entries (id, owner_type, owner_id, type, title, category_id, section_id, tags, sources, status)
  values ('473f6c02-25df-5c6e-aec6-e85809468275', 'country', 'DEU', 'text', 'Frédéric Barberousse devient roi', v_cat, 'f66cc92b-a427-5a6b-b96c-d14a7b33bc36', '{}', '[{"label": "« Bemerkungen zu Friedrich Barbarossa » (Univ. Leipzig, Qucosa)", "url": "https://ul.qucosa.de/api/qucosa%3A101152/attachment/ATT-0/"}, {"label": "Texte universitaire sur les Staufer (core.ac.uk)", "url": "https://core.ac.uk/download/159167023.pdf"}, {"label": "Lernhelfer (lexique scolaire) — Friedrich I. Barbarossa", "url": "https://www.lernhelfer.de/schuelerlexikon/geschichte/artikel/friedrich-i-barbarossa"}]'::jsonb, 'published')
  on conflict (id) do nothing;
  insert into public.timeline_event_fiches (entry_id, event_id) values ('473f6c02-25df-5c6e-aec6-e85809468275', '8b248155-5dc9-59ea-9dc7-9db737aa8f5e') on conflict (entry_id) do nothing;
  insert into public.timeline_placements (frise_entry_id, event_id, side, category_id)
  values ('51eac2c8-758f-555d-b7b8-0960d581b35a', '8b248155-5dc9-59ea-9dc7-9db737aa8f5e', 'down', (select id from public.timeline_categories where name = 'Naissance, avènement, mort' limit 1))
  on conflict (frise_entry_id, event_id) do nothing;
  insert into public.timeline_events (id, title, date_year, date_month, date_day, date_circa, date_end_year, date_end_month, date_end_day) values ('a77b82d5-261d-54dd-9af7-831eb7dc55cc', 'Couronnement impérial de Frédéric Barberousse', 1155, null, null, false, null, null, null) on conflict (id) do nothing;
  insert into public.dossier_entries (id, owner_type, owner_id, type, title, category_id, section_id, tags, sources, status)
  values ('8c8163e9-cea5-5d2a-9ee9-c20f37b9a970', 'country', 'DEU', 'text', 'Couronnement impérial de Frédéric Barberousse', v_cat, 'f66cc92b-a427-5a6b-b96c-d14a7b33bc36', '{}', '[{"label": "Texte universitaire sur les Staufer (core.ac.uk)", "url": "https://core.ac.uk/download/159167023.pdf"}, {"label": "Lernhelfer (lexique scolaire) — Friedrich I. Barbarossa", "url": "https://www.lernhelfer.de/schuelerlexikon/geschichte/artikel/friedrich-i-barbarossa"}]'::jsonb, 'published')
  on conflict (id) do nothing;
  insert into public.timeline_event_fiches (entry_id, event_id) values ('8c8163e9-cea5-5d2a-9ee9-c20f37b9a970', 'a77b82d5-261d-54dd-9af7-831eb7dc55cc') on conflict (entry_id) do nothing;
  insert into public.timeline_placements (frise_entry_id, event_id, side, category_id)
  values ('51eac2c8-758f-555d-b7b8-0960d581b35a', 'a77b82d5-261d-54dd-9af7-831eb7dc55cc', 'up', (select id from public.timeline_categories where name = 'Naissance, avènement, mort' limit 1))
  on conflict (frise_entry_id, event_id) do nothing;
  insert into public.timeline_events (id, title, date_year, date_month, date_day, date_circa, date_end_year, date_end_month, date_end_day) values ('da943e7b-2429-5c35-8e47-749f2825f2de', 'Mort de Frédéric Barberousse', 1190, null, null, false, null, null, null) on conflict (id) do nothing;
  insert into public.dossier_entries (id, owner_type, owner_id, type, title, category_id, section_id, tags, sources, status)
  values ('6cfe8016-b8ba-5014-a4c2-e86c638bc41f', 'country', 'DEU', 'text', 'Mort de Frédéric Barberousse', v_cat, 'f66cc92b-a427-5a6b-b96c-d14a7b33bc36', '{}', '[{"label": "Neue Deutsche Biographie / Deutsche Biographie — Friedrich I. Barbarossa (1122–1190)", "url": "https://www.deutsche-biographie.de/118535757.html"}, {"label": "Texte universitaire sur les Staufer (core.ac.uk)", "url": "https://core.ac.uk/download/159167023.pdf"}]'::jsonb, 'published')
  on conflict (id) do nothing;
  insert into public.timeline_event_fiches (entry_id, event_id) values ('6cfe8016-b8ba-5014-a4c2-e86c638bc41f', 'da943e7b-2429-5c35-8e47-749f2825f2de') on conflict (entry_id) do nothing;
  insert into public.timeline_placements (frise_entry_id, event_id, side, category_id)
  values ('51eac2c8-758f-555d-b7b8-0960d581b35a', 'da943e7b-2429-5c35-8e47-749f2825f2de', 'down', (select id from public.timeline_categories where name = 'Naissance, avènement, mort' limit 1))
  on conflict (frise_entry_id, event_id) do nothing;
  insert into public.timeline_events (id, title, date_year, date_month, date_day, date_circa, date_end_year, date_end_month, date_end_day) values ('01abd9c1-ca70-5d42-97f0-7b6c3df0d08e', 'Interrègne', 1250, null, null, false, 1273, null, null) on conflict (id) do nothing;
  insert into public.dossier_entries (id, owner_type, owner_id, type, title, category_id, section_id, tags, sources, status)
  values ('73de606d-97a5-5096-96c4-9a0f2e3ea9cc', 'country', 'DEU', 'text', 'Interrègne', v_cat, 'f66cc92b-a427-5a6b-b96c-d14a7b33bc36', '{}', '[{"label": "Univ. de la Sarre (C. Vogel), VL 12B Le Reich au Bas Moyen Âge — dates : 1250-73, 1273, 1356, 1414-18, 1495", "url": "https://moodle.uni-saarland.de/mod/resource/view.php?id=36320"}, {"label": "M. Kaufhold, Interregnum (Univ. Augsburg, Geschichte kompakt)", "url": "https://opus.bibliothek.uni-augsburg.de/opus4/files/42688/Interregnum.pdf"}, {"label": "M. Kaufhold, Das Reich im Umbruch 1250–1308 (Univ. Augsburg)", "url": "https://opus.bibliothek.uni-augsburg.de/opus4/files/42676/Das+Reich+im+Umbruch+%281250+-+1308%29.pdf"}]'::jsonb, 'published')
  on conflict (id) do nothing;
  insert into public.timeline_event_fiches (entry_id, event_id) values ('73de606d-97a5-5096-96c4-9a0f2e3ea9cc', '01abd9c1-ca70-5d42-97f0-7b6c3df0d08e') on conflict (entry_id) do nothing;
  insert into public.timeline_placements (frise_entry_id, event_id, side, category_id)
  values ('51eac2c8-758f-555d-b7b8-0960d581b35a', '01abd9c1-ca70-5d42-97f0-7b6c3df0d08e', 'up', (select id from public.timeline_categories where name = 'Crise, catastrophe, épidémie' limit 1))
  on conflict (frise_entry_id, event_id) do nothing;
  insert into public.timeline_events (id, title, date_year, date_month, date_day, date_circa, date_end_year, date_end_month, date_end_day) values ('9cad43da-ce5e-50d4-85f2-46abdc458d6f', 'Élection de Rodolphe de Habsbourg', 1273, null, null, false, null, null, null) on conflict (id) do nothing;
  insert into public.dossier_entries (id, owner_type, owner_id, type, title, category_id, section_id, tags, sources, status)
  values ('183706b3-6158-5d10-83b8-f764f7d04a1f', 'country', 'DEU', 'text', 'Élection de Rodolphe de Habsbourg', v_cat, 'b1b450fd-f399-58e9-96b2-0c14f9cef51c', '{}', '[{"label": "Univ. de la Sarre (C. Vogel), VL 12B Le Reich au Bas Moyen Âge — dates : 1250-73, 1273, 1356, 1414-18, 1495", "url": "https://moodle.uni-saarland.de/mod/resource/view.php?id=36320"}, {"label": "M. Kaufhold, Interregnum (Univ. Augsburg, Geschichte kompakt)", "url": "https://opus.bibliothek.uni-augsburg.de/opus4/files/42688/Interregnum.pdf"}, {"label": "M. Kaufhold, Das Reich im Umbruch 1250–1308 (Univ. Augsburg)", "url": "https://opus.bibliothek.uni-augsburg.de/opus4/files/42676/Das+Reich+im+Umbruch+%281250+-+1308%29.pdf"}]'::jsonb, 'published')
  on conflict (id) do nothing;
  insert into public.timeline_event_fiches (entry_id, event_id) values ('183706b3-6158-5d10-83b8-f764f7d04a1f', '9cad43da-ce5e-50d4-85f2-46abdc458d6f') on conflict (entry_id) do nothing;
  insert into public.timeline_placements (frise_entry_id, event_id, side, category_id)
  values ('51eac2c8-758f-555d-b7b8-0960d581b35a', '9cad43da-ce5e-50d4-85f2-46abdc458d6f', 'down', (select id from public.timeline_categories where name = 'Élection et changement de régime' limit 1))
  on conflict (frise_entry_id, event_id) do nothing;
  insert into public.timeline_events (id, title, date_year, date_month, date_day, date_circa, date_end_year, date_end_month, date_end_day) values ('aa66d7cb-0f3c-574e-b26f-d614d5cfefbb', 'Fondation de l''université de Prague', 1348, null, null, false, null, null, null) on conflict (id) do nothing;
  insert into public.dossier_entries (id, owner_type, owner_id, type, title, category_id, section_id, tags, sources, status)
  values ('edddbdb0-cd37-517c-9f3b-3cfeb54cf735', 'country', 'DEU', 'text', 'Fondation de l''université de Prague', v_cat, 'b1b450fd-f399-58e9-96b2-0c14f9cef51c', '{}', '[{"label": "Univ. de Leipzig — Les universités européennes jusqu''en 1500 (Prague 1348)", "url": "https://research.uni-leipzig.de/agintern/UNIGESCH/ug100d.pdf"}, {"label": "Univ. de Tübingen — Mittelalterliche Zeitleiste", "url": "https://uni-tuebingen.de/de/108924"}]'::jsonb, 'published')
  on conflict (id) do nothing;
  insert into public.timeline_event_fiches (entry_id, event_id) values ('edddbdb0-cd37-517c-9f3b-3cfeb54cf735', 'aa66d7cb-0f3c-574e-b26f-d614d5cfefbb') on conflict (entry_id) do nothing;
  insert into public.timeline_placements (frise_entry_id, event_id, side, category_id)
  values ('51eac2c8-758f-555d-b7b8-0960d581b35a', 'aa66d7cb-0f3c-574e-b26f-d614d5cfefbb', 'up', (select id from public.timeline_categories where name = 'Religion, idées et culture' limit 1))
  on conflict (frise_entry_id, event_id) do nothing;
  insert into public.timeline_events (id, title, date_year, date_month, date_day, date_circa, date_end_year, date_end_month, date_end_day) values ('c98f4a03-3aa7-5ee9-b115-2b84b6b55fee', 'Bulle d''or de Charles IV', 1356, null, null, false, null, null, null) on conflict (id) do nothing;
  insert into public.dossier_entries (id, owner_type, owner_id, type, title, category_id, section_id, tags, sources, status)
  values ('482be6e9-9214-5d58-a965-4078a0d8f234', 'country', 'DEU', 'text', 'Bulle d''or de Charles IV', v_cat, 'b1b450fd-f399-58e9-96b2-0c14f9cef51c', '{}', '[{"label": "Univ. de la Sarre (C. Vogel), VL 12B Le Reich au Bas Moyen Âge — dates : 1250-73, 1273, 1356, 1414-18, 1495", "url": "https://moodle.uni-saarland.de/mod/resource/view.php?id=36320"}, {"label": "Univ. de Tübingen — Mittelalterliche Zeitleiste", "url": "https://uni-tuebingen.de/de/108924"}, {"label": "Univ. Masaryk (Brno) — Spätmittelalter : Habsbourg, Wittelsbach, Luxembourg", "url": "https://is.muni.cz/el/phil/jaro2017/NJI_08/um/47322939/Spatmittelalter_Habsburger_Wittelsbacher_Luxemburger.pdf?lang=en"}, {"label": "E. Schlotheuber, Die Goldene Bulle von 1356 (Univ. Düsseldorf)", "url": "https://www.geschichte.hhu.de/fileadmin/redaktion/Oeffentliche_Medien/Fakultaeten/Philosophische_Fakultaet/Geschichtswissenschaften/Mittelalterliche_Geschichte/Dateien/Schlotheuber_Goldene_Bulle_2023.Einleitung.pdf"}]'::jsonb, 'published')
  on conflict (id) do nothing;
  insert into public.timeline_event_fiches (entry_id, event_id) values ('482be6e9-9214-5d58-a965-4078a0d8f234', 'c98f4a03-3aa7-5ee9-b115-2b84b6b55fee') on conflict (entry_id) do nothing;
  insert into public.timeline_placements (frise_entry_id, event_id, side, category_id)
  values ('51eac2c8-758f-555d-b7b8-0960d581b35a', 'c98f4a03-3aa7-5ee9-b115-2b84b6b55fee', 'down', (select id from public.timeline_categories where name = 'Loi, réforme, constitution' limit 1))
  on conflict (frise_entry_id, event_id) do nothing;
  insert into public.timeline_events (id, title, date_year, date_month, date_day, date_circa, date_end_year, date_end_month, date_end_day) values ('9e7d68a7-9b34-52d1-8212-7448fbc62613', 'Concile de Constance', 1414, null, null, false, 1418, null, null) on conflict (id) do nothing;
  insert into public.dossier_entries (id, owner_type, owner_id, type, title, category_id, section_id, tags, sources, status)
  values ('1e8111fc-7f43-545e-ad13-93143714cdc3', 'country', 'DEU', 'text', 'Concile de Constance', v_cat, 'b1b450fd-f399-58e9-96b2-0c14f9cef51c', '{}', '[{"label": "Univ. de la Sarre (C. Vogel), VL 12B Le Reich au Bas Moyen Âge — dates : 1250-73, 1273, 1356, 1414-18, 1495", "url": "https://moodle.uni-saarland.de/mod/resource/view.php?id=36320"}, {"label": "Univ. de Tübingen — Mittelalterliche Zeitleiste", "url": "https://uni-tuebingen.de/de/108924"}]'::jsonb, 'published')
  on conflict (id) do nothing;
  insert into public.timeline_event_fiches (entry_id, event_id) values ('1e8111fc-7f43-545e-ad13-93143714cdc3', '9e7d68a7-9b34-52d1-8212-7448fbc62613') on conflict (entry_id) do nothing;
  insert into public.timeline_placements (frise_entry_id, event_id, side, category_id)
  values ('51eac2c8-758f-555d-b7b8-0960d581b35a', '9e7d68a7-9b34-52d1-8212-7448fbc62613', 'up', (select id from public.timeline_categories where name = 'Religion, idées et culture' limit 1))
  on conflict (frise_entry_id, event_id) do nothing;

  if (select count(*) from public.timeline_events where id = any(array['a448bb33-f505-589f-b7d9-1ea9624d2d5d', '105d7921-7076-5ac2-af2f-961bc6c7c68d', '8ceb855e-768f-57e0-b8d7-df1fbbb7c973', 'a189ca17-322a-525a-8a07-ef330e81a548', '8c837c18-6e2e-526a-a498-168ce5b8caf7', '02fbcbde-9fd0-5a2f-8c6e-8430008b71b5', '4590d723-1098-535e-9520-5821383852fc', '03482c99-af38-5180-926a-004b0d4e484a', 'a6693f92-071e-55f8-b3f2-393a955eae8f', 'a78cf41e-c09a-53d9-a563-915e74ae5ae0', 'e7324b28-1205-5921-b84a-c8572faf9ae7', '8b248155-5dc9-59ea-9dc7-9db737aa8f5e', 'a77b82d5-261d-54dd-9af7-831eb7dc55cc', 'da943e7b-2429-5c35-8e47-749f2825f2de', '01abd9c1-ca70-5d42-97f0-7b6c3df0d08e', '9cad43da-ce5e-50d4-85f2-46abdc458d6f', 'aa66d7cb-0f3c-574e-b26f-d614d5cfefbb', 'c98f4a03-3aa7-5ee9-b115-2b84b6b55fee', '9e7d68a7-9b34-52d1-8212-7448fbc62613']::uuid[])) <> 19
     or (select count(*) from public.timeline_event_fiches where event_id = any(array['a448bb33-f505-589f-b7d9-1ea9624d2d5d', '105d7921-7076-5ac2-af2f-961bc6c7c68d', '8ceb855e-768f-57e0-b8d7-df1fbbb7c973', 'a189ca17-322a-525a-8a07-ef330e81a548', '8c837c18-6e2e-526a-a498-168ce5b8caf7', '02fbcbde-9fd0-5a2f-8c6e-8430008b71b5', '4590d723-1098-535e-9520-5821383852fc', '03482c99-af38-5180-926a-004b0d4e484a', 'a6693f92-071e-55f8-b3f2-393a955eae8f', 'a78cf41e-c09a-53d9-a563-915e74ae5ae0', 'e7324b28-1205-5921-b84a-c8572faf9ae7', '8b248155-5dc9-59ea-9dc7-9db737aa8f5e', 'a77b82d5-261d-54dd-9af7-831eb7dc55cc', 'da943e7b-2429-5c35-8e47-749f2825f2de', '01abd9c1-ca70-5d42-97f0-7b6c3df0d08e', '9cad43da-ce5e-50d4-85f2-46abdc458d6f', 'aa66d7cb-0f3c-574e-b26f-d614d5cfefbb', 'c98f4a03-3aa7-5ee9-b115-2b84b6b55fee', '9e7d68a7-9b34-52d1-8212-7448fbc62613']::uuid[])) <> 19
     or (select count(*) from public.timeline_placements where event_id = any(array['a448bb33-f505-589f-b7d9-1ea9624d2d5d', '105d7921-7076-5ac2-af2f-961bc6c7c68d', '8ceb855e-768f-57e0-b8d7-df1fbbb7c973', 'a189ca17-322a-525a-8a07-ef330e81a548', '8c837c18-6e2e-526a-a498-168ce5b8caf7', '02fbcbde-9fd0-5a2f-8c6e-8430008b71b5', '4590d723-1098-535e-9520-5821383852fc', '03482c99-af38-5180-926a-004b0d4e484a', 'a6693f92-071e-55f8-b3f2-393a955eae8f', 'a78cf41e-c09a-53d9-a563-915e74ae5ae0', 'e7324b28-1205-5921-b84a-c8572faf9ae7', '8b248155-5dc9-59ea-9dc7-9db737aa8f5e', 'a77b82d5-261d-54dd-9af7-831eb7dc55cc', 'da943e7b-2429-5c35-8e47-749f2825f2de', '01abd9c1-ca70-5d42-97f0-7b6c3df0d08e', '9cad43da-ce5e-50d4-85f2-46abdc458d6f', 'aa66d7cb-0f3c-574e-b26f-d614d5cfefbb', 'c98f4a03-3aa7-5ee9-b115-2b84b6b55fee', '9e7d68a7-9b34-52d1-8212-7448fbc62613']::uuid[])) <> 19 then
    raise exception 'Nombre d''événements, de fiches ou de placements inattendu : tout est annulé.';
  end if;
end $$;
