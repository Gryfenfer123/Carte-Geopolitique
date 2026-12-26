-- ============================================================
-- Atlas Géopolitique — frises_v13 (2026-12-26) : frise « Histoire de l'Italie » (ITA)
--
-- Demande de Martin (2026-12-25) : « fais des frises pour d'autres pays, angleterre, espagne… ne t'arrête pas ».
-- Bornes = convention des quatre âges enseignée en Italie : 753 av. J.-C. (Varron), 476, 1492, 1789 (le 1815 est parfois préféré pour la fin de l'âge moderne).
-- CRÉATION seulement (aucune suppression) :
--   1) la section « Chronologie » de ITA si elle n'existe pas encore ;
--   2) la frise « Histoire de l'Italie » avec 4 périodes (années seules, conventions enseignées) ;
--   3) 9 événements = un point + une fiche (titre, date, sources, sans texte) rangée dans sa période.
-- Règle de bord : un événement daté exactement sur une borne est rangé dans la période qui commence à cette date.
-- Sources, réserves et désaccords : docs/sources/frises.md (section « ITA »). Années seules pour les périodes.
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
  if (select count(distinct name) from public.timeline_categories where name in ('Fondation d''un État ou d''une institution', 'Loi, réforme, constitution', 'Révolte, révolution, coup d''État', 'Traité et accord', 'Élection et changement de régime')) <> 5 then
    raise exception 'Une catégorie de couleur est introuvable : rien n''a été fait.';
  end if;
  if not exists (select 1 from public.dossier_categories where id = v_cat and name = 'Histoire') then
    raise exception 'Catégorie Histoire introuvable : rien n''a été fait.';
  end if;
  insert into public.dossier_sections (id, category_id, owner_type, owner_id, parent_section_id, title, position)
  select '1367b4d2-c428-5eed-8592-cf24b5c67637', v_cat, 'country', 'ITA', null, 'Chronologie', 1
  where not exists (select 1 from public.dossier_sections where owner_id = 'ITA' and category_id = v_cat and title = 'Chronologie' and parent_section_id is null)
  on conflict (id) do nothing;

  insert into public.dossier_entries (id, owner_type, owner_id, type, title, category_id, section_id, tags, sources, status)
  values ('4ffb36c0-15c0-5f05-9f1d-ce09e0bb034e', 'country', 'ITA', 'frise', 'Histoire de l''Italie', v_cat, (select id from public.dossier_sections where owner_id = 'ITA' and category_id = v_cat and title = 'Chronologie' and parent_section_id is null order by created_at limit 1), '{}', '[{"label": "Univ. de Florence — La periodizzazione (476 ou 1492 comme grilles indicatives)", "url": "https://e-l.unifi.it/mod/resource/view.php?id=192487"}, {"label": "Univ. de Vérone — Il medioevo occidentale : problemi di periodizzazione (476, Romulus Augustule)", "url": "https://docs.univr.it/documenti/OccorrenzaIns/matdid/matdid019273.doc"}, {"label": "Univ. de Bari (P. Scaramella) — Metodologia : périodisation classique de l''âge moderne (1492, 1789/1815)", "url": "https://www.uniba.it/it/docenti/scaramella-pierroberto/attivita-didattica/lezioni-di-metodologia-della-ricerca-storica/INTRODUZIONEMETODOLOGIA%201.pdf"}, {"label": "Univ. de Gênes — Storia contemporanea (de la Révolution française, 1789, à la fin de la guerre froide)", "url": "https://corsi.unige.it/off.f/2024/ins/77466"}, {"label": "L. Santangelo (Einaudi) — Romani : « Origini (753-509 a. C.) »", "url": "https://einaudi.it/content/uploads/2024/10/santangelo-romani.pdf"}]'::jsonb, 'published')
  on conflict (id) do nothing;
  insert into public.dossier_sections (id, category_id, owner_type, owner_id, parent_section_id, title, position, period_frise_id, period_is_transition, period_color, period_start_year, period_start_month, period_start_day, period_start_circa, period_end_year, period_end_month, period_end_day, period_end_circa)
  values ('c4f20cfa-b294-5258-af1d-7506c023dc82', v_cat, 'country', 'ITA', (select id from public.dossier_sections where owner_id = 'ITA' and category_id = v_cat and title = 'Chronologie' and parent_section_id is null order by created_at limit 1), 'Antiquité (de Rome à la chute de l''Empire d''Occident)', 0, '4ffb36c0-15c0-5f05-9f1d-ce09e0bb034e', false, '#7f8c8d', -753, null, null, false, 476, null, null, false)
  on conflict (id) do nothing;
  insert into public.dossier_sections (id, category_id, owner_type, owner_id, parent_section_id, title, position, period_frise_id, period_is_transition, period_color, period_start_year, period_start_month, period_start_day, period_start_circa, period_end_year, period_end_month, period_end_day, period_end_circa)
  values ('96a98386-1302-534c-95fc-6194f986273f', v_cat, 'country', 'ITA', (select id from public.dossier_sections where owner_id = 'ITA' and category_id = v_cat and title = 'Chronologie' and parent_section_id is null order by created_at limit 1), 'Moyen Âge', 1, '4ffb36c0-15c0-5f05-9f1d-ce09e0bb034e', false, '#8e44ad', 476, null, null, false, 1492, null, null, false)
  on conflict (id) do nothing;
  insert into public.dossier_sections (id, category_id, owner_type, owner_id, parent_section_id, title, position, period_frise_id, period_is_transition, period_color, period_start_year, period_start_month, period_start_day, period_start_circa, period_end_year, period_end_month, period_end_day, period_end_circa)
  values ('38bb4b27-b310-57be-8d95-37e45a06065b', v_cat, 'country', 'ITA', (select id from public.dossier_sections where owner_id = 'ITA' and category_id = v_cat and title = 'Chronologie' and parent_section_id is null order by created_at limit 1), 'Époque moderne', 2, '4ffb36c0-15c0-5f05-9f1d-ce09e0bb034e', false, '#e67e22', 1492, null, null, false, 1789, null, null, false)
  on conflict (id) do nothing;
  insert into public.dossier_sections (id, category_id, owner_type, owner_id, parent_section_id, title, position, period_frise_id, period_is_transition, period_color, period_start_year, period_start_month, period_start_day, period_start_circa, period_end_year, period_end_month, period_end_day, period_end_circa)
  values ('595c47b9-b8dd-58ed-8596-07d9e600a9a0', v_cat, 'country', 'ITA', (select id from public.dossier_sections where owner_id = 'ITA' and category_id = v_cat and title = 'Chronologie' and parent_section_id is null order by created_at limit 1), 'Époque contemporaine', 3, '4ffb36c0-15c0-5f05-9f1d-ce09e0bb034e', false, '#2980b9', 1789, null, null, false, null, null, null, false)
  on conflict (id) do nothing;
  insert into public.timeline_events (id, title, date_year, date_month, date_day, date_circa, date_end_year, date_end_month, date_end_day) values ('33589152-edca-591c-84c8-3e029cd73171', 'Fondation de Rome (date traditionnelle de Varron)', -753, 4, 21, false, null, null, null) on conflict (id) do nothing;
  insert into public.dossier_entries (id, owner_type, owner_id, type, title, category_id, section_id, tags, sources, status)
  values ('2aa46e2e-de20-5aad-b61a-c6c0a1656a60', 'country', 'ITA', 'text', 'Fondation de Rome (date traditionnelle de Varron)', v_cat, 'c4f20cfa-b294-5258-af1d-7506c023dc82', '{}', '[{"label": "L. Santangelo (Einaudi) — Romani : « Origini (753-509 a. C.) »", "url": "https://einaudi.it/content/uploads/2024/10/santangelo-romani.pdf"}, {"label": "Giappichelli — Manuel de droit romain (extrait) : avril 754 ou 753 a. C.", "url": "https://www.giappichelli.it/media/catalog/product/excerpt/9788892119444.pdf"}, {"label": "Comune di Terni — Progetto « Origini di Roma »", "url": "https://bct.comune.terni.it/sites/default/files/progetto_origini_di_roma.pdf"}]'::jsonb, 'published')
  on conflict (id) do nothing;
  insert into public.timeline_event_fiches (entry_id, event_id) values ('2aa46e2e-de20-5aad-b61a-c6c0a1656a60', '33589152-edca-591c-84c8-3e029cd73171') on conflict (entry_id) do nothing;
  insert into public.timeline_placements (frise_entry_id, event_id, side, category_id)
  values ('4ffb36c0-15c0-5f05-9f1d-ce09e0bb034e', '33589152-edca-591c-84c8-3e029cd73171', 'up', (select id from public.timeline_categories where name = 'Fondation d''un État ou d''une institution' limit 1))
  on conflict (frise_entry_id, event_id) do nothing;
  insert into public.timeline_events (id, title, date_year, date_month, date_day, date_circa, date_end_year, date_end_month, date_end_day) values ('a369924a-2d94-5bce-8988-ab7a6ef38e5c', 'Déposition de Romulus Augustule par Odoacre : fin de l''Empire d''Occident', 476, null, null, false, null, null, null) on conflict (id) do nothing;
  insert into public.dossier_entries (id, owner_type, owner_id, type, title, category_id, section_id, tags, sources, status)
  values ('4e513396-fee2-5ec9-b698-99ad5e595b30', 'country', 'ITA', 'text', 'Déposition de Romulus Augustule par Odoacre : fin de l''Empire d''Occident', v_cat, '96a98386-1302-534c-95fc-6194f986273f', '{}', '[{"label": "Univ. de Vérone — Il medioevo occidentale : problemi di periodizzazione (476, Romulus Augustule)", "url": "https://docs.univr.it/documenti/OccorrenzaIns/matdid/matdid019273.doc"}, {"label": "Univ. de Florence — La periodizzazione (476 ou 1492 comme grilles indicatives)", "url": "https://e-l.unifi.it/mod/resource/view.php?id=192487"}]'::jsonb, 'published')
  on conflict (id) do nothing;
  insert into public.timeline_event_fiches (entry_id, event_id) values ('4e513396-fee2-5ec9-b698-99ad5e595b30', 'a369924a-2d94-5bce-8988-ab7a6ef38e5c') on conflict (entry_id) do nothing;
  insert into public.timeline_placements (frise_entry_id, event_id, side, category_id)
  values ('4ffb36c0-15c0-5f05-9f1d-ce09e0bb034e', 'a369924a-2d94-5bce-8988-ab7a6ef38e5c', 'down', (select id from public.timeline_categories where name = 'Fondation d''un État ou d''une institution' limit 1))
  on conflict (frise_entry_id, event_id) do nothing;
  insert into public.timeline_events (id, title, date_year, date_month, date_day, date_circa, date_end_year, date_end_month, date_end_day) values ('01afb0b5-b0be-5359-b903-b5318681a3ea', 'Proclamation du royaume d''Italie', 1861, 3, 17, false, null, null, null) on conflict (id) do nothing;
  insert into public.dossier_entries (id, owner_type, owner_id, type, title, category_id, section_id, tags, sources, status)
  values ('3b9a98a3-cc4d-5613-82a4-c204417c66f4', 'country', 'ITA', 'text', 'Proclamation du royaume d''Italie', v_cat, '595c47b9-b8dd-58ed-8596-07d9e600a9a0', '{}', '[{"label": "Herodote.net — 17 mars 1861 : naissance du royaume d''Italie", "url": "https://www.herodote.net/17_mars_1861-evenement-18610317.php"}, {"label": "EBSCO Research Starters — Italy Is Proclaimed a Kingdom", "url": "https://ebsco.com/research-starters/history/italy-proclaimed-kingdom"}]'::jsonb, 'published')
  on conflict (id) do nothing;
  insert into public.timeline_event_fiches (entry_id, event_id) values ('3b9a98a3-cc4d-5613-82a4-c204417c66f4', '01afb0b5-b0be-5359-b903-b5318681a3ea') on conflict (entry_id) do nothing;
  insert into public.timeline_placements (frise_entry_id, event_id, side, category_id)
  values ('4ffb36c0-15c0-5f05-9f1d-ce09e0bb034e', '01afb0b5-b0be-5359-b903-b5318681a3ea', 'up', (select id from public.timeline_categories where name = 'Fondation d''un État ou d''une institution' limit 1))
  on conflict (frise_entry_id, event_id) do nothing;
  insert into public.timeline_events (id, title, date_year, date_month, date_day, date_circa, date_end_year, date_end_month, date_end_day) values ('fe2ba76f-1e53-50e1-8272-cf41bfe65537', 'Marche sur Rome : Mussolini accède au pouvoir', 1922, 10, 28, false, null, null, null) on conflict (id) do nothing;
  insert into public.dossier_entries (id, owner_type, owner_id, type, title, category_id, section_id, tags, sources, status)
  values ('b199bf63-5720-5313-9e1f-e8e2a0d6a32e', 'country', 'ITA', 'text', 'Marche sur Rome : Mussolini accède au pouvoir', v_cat, '595c47b9-b8dd-58ed-8596-07d9e600a9a0', '{}', '[{"label": "Univ. d''Oslo — 100 ans depuis la marche sur Rome", "url": "https://www.uio.no/om/aktuelt/universitetsplassen/nyheter/2022/100-ar-siden-mussolini.html"}, {"label": "R. Balzani (Rizzoli Education) — Roma, 1922 : fu vera marcia?", "url": "https://www.rizzolieducation.it/news/roma-1922-fu-vera-marcia/?pdf=75537"}, {"label": "Univ. de Teramo — L''avvento del fascismo (cours)", "url": "https://elearning.unite.it/pluginfile.php/312215/mod_resource/content/8/avvento%20fascismo%202025.pdf"}, {"label": "R. Romanelli (Sapienza), Panorama — La Marcia su Roma", "url": "https://www.panorama.it/attualita/romanelli-marcia-su-roma-ricorrenza-giudizio"}]'::jsonb, 'published')
  on conflict (id) do nothing;
  insert into public.timeline_event_fiches (entry_id, event_id) values ('b199bf63-5720-5313-9e1f-e8e2a0d6a32e', 'fe2ba76f-1e53-50e1-8272-cf41bfe65537') on conflict (entry_id) do nothing;
  insert into public.timeline_placements (frise_entry_id, event_id, side, category_id)
  values ('4ffb36c0-15c0-5f05-9f1d-ce09e0bb034e', 'fe2ba76f-1e53-50e1-8272-cf41bfe65537', 'down', (select id from public.timeline_categories where name = 'Révolte, révolution, coup d''État' limit 1))
  on conflict (frise_entry_id, event_id) do nothing;
  insert into public.timeline_events (id, title, date_year, date_month, date_day, date_circa, date_end_year, date_end_month, date_end_day) values ('35e7a1aa-f762-5d15-88fe-595b2a36ae9b', 'Accords du Latran : naissance de l''État de la Cité du Vatican', 1929, 2, 11, false, null, null, null) on conflict (id) do nothing;
  insert into public.dossier_entries (id, owner_type, owner_id, type, title, category_id, section_id, tags, sources, status)
  values ('1448ef6b-419e-51a4-ade8-c6e2890cdd4b', 'country', 'ITA', 'text', 'Accords du Latran : naissance de l''État de la Cité du Vatican', v_cat, '595c47b9-b8dd-58ed-8596-07d9e600a9a0', '{}', '[{"label": "G. Dalla Torre (LUMSA), Vatican News — Patti Lateranensi", "url": "https://www.vaticannews.va/it/vaticano/news/2019-02/patti-lateranensi-accordi-contenuti-intervista-dalla-torre.html"}, {"label": "Saint-Siège — Texte des Accords du Latran, 11 février 1929", "url": "https://vatican.va/roman_curia/secretariat_state/archivio/documents/rc_seg-st_19290211_patti-lateranensi_it.html"}, {"label": "Il Post — La firma dei Patti Lateranensi, 90 anni fa", "url": "https://www.ilpost.it/2019/02/11/patti-lateranensi/"}]'::jsonb, 'published')
  on conflict (id) do nothing;
  insert into public.timeline_event_fiches (entry_id, event_id) values ('1448ef6b-419e-51a4-ade8-c6e2890cdd4b', '35e7a1aa-f762-5d15-88fe-595b2a36ae9b') on conflict (entry_id) do nothing;
  insert into public.timeline_placements (frise_entry_id, event_id, side, category_id)
  values ('4ffb36c0-15c0-5f05-9f1d-ce09e0bb034e', '35e7a1aa-f762-5d15-88fe-595b2a36ae9b', 'up', (select id from public.timeline_categories where name = 'Traité et accord' limit 1))
  on conflict (frise_entry_id, event_id) do nothing;
  insert into public.timeline_events (id, title, date_year, date_month, date_day, date_circa, date_end_year, date_end_month, date_end_day) values ('f0767968-1488-551b-996c-079dc0fc150a', 'Armistice de Cassibile (signé le 3, annoncé le 8 septembre 1943)', 1943, 9, 3, false, 1943, 9, 8) on conflict (id) do nothing;
  insert into public.dossier_entries (id, owner_type, owner_id, type, title, category_id, section_id, tags, sources, status)
  values ('d355a590-63e9-5cd8-a2ac-9eaf13b262d0', 'country', 'ITA', 'text', 'Armistice de Cassibile (signé le 3, annoncé le 8 septembre 1943)', v_cat, '595c47b9-b8dd-58ed-8596-07d9e600a9a0', '{}', '[{"label": "Il Post — L''armistizio di Cassibile, che divise l''Italia in due", "url": "https://www.ilpost.it/2023/09/03/larmistizio-di-cassibile-che-divise-litalia-in-due/"}, {"label": "Avvenire — 8 settembre 1943 : la resa incondizionata", "url": "https://www.avvenire.it/agora/pagine/8-settembre-1943-la-resa-incondizionata-che-cambio-la-storia"}]'::jsonb, 'published')
  on conflict (id) do nothing;
  insert into public.timeline_event_fiches (entry_id, event_id) values ('d355a590-63e9-5cd8-a2ac-9eaf13b262d0', 'f0767968-1488-551b-996c-079dc0fc150a') on conflict (entry_id) do nothing;
  insert into public.timeline_placements (frise_entry_id, event_id, side, category_id)
  values ('4ffb36c0-15c0-5f05-9f1d-ce09e0bb034e', 'f0767968-1488-551b-996c-079dc0fc150a', 'down', (select id from public.timeline_categories where name = 'Traité et accord' limit 1))
  on conflict (frise_entry_id, event_id) do nothing;
  insert into public.timeline_events (id, title, date_year, date_month, date_day, date_circa, date_end_year, date_end_month, date_end_day) values ('ac5ae288-2058-59a5-b38f-ec1ddf10148f', 'Référendum institutionnel : l''Italie devient une république', 1946, 6, 2, false, null, null, null) on conflict (id) do nothing;
  insert into public.dossier_entries (id, owner_type, owner_id, type, title, category_id, section_id, tags, sources, status)
  values ('64cd895b-cd32-55d4-856b-49843ede645e', 'country', 'ITA', 'text', 'Référendum institutionnel : l''Italie devient une république', v_cat, '595c47b9-b8dd-58ed-8596-07d9e600a9a0', '{}', '[{"label": "Univ. Masaryk (Brno) — La Repubblica e la Costituzione", "url": "https://is.muni.cz/el/phil/jaro2011/IJIB556/La_Repubblica_e_la_Costituzione.pdf?lang=cs"}, {"label": "Chambre des députés — Nasce la Repubblica (exposition)", "url": "https://documenti.camera.it/leg19/ufficio-stampa/80costituente/La-Mostra-in-breve.pdf"}, {"label": "Sénat de la République — 80 ans de la République", "url": "https://www.senato.it/CESUS/2026/2giugno/"}]'::jsonb, 'published')
  on conflict (id) do nothing;
  insert into public.timeline_event_fiches (entry_id, event_id) values ('64cd895b-cd32-55d4-856b-49843ede645e', 'ac5ae288-2058-59a5-b38f-ec1ddf10148f') on conflict (entry_id) do nothing;
  insert into public.timeline_placements (frise_entry_id, event_id, side, category_id)
  values ('4ffb36c0-15c0-5f05-9f1d-ce09e0bb034e', 'ac5ae288-2058-59a5-b38f-ec1ddf10148f', 'up', (select id from public.timeline_categories where name = 'Élection et changement de régime' limit 1))
  on conflict (frise_entry_id, event_id) do nothing;
  insert into public.timeline_events (id, title, date_year, date_month, date_day, date_circa, date_end_year, date_end_month, date_end_day) values ('f99e32b3-e841-529c-bb9b-8b0e16ea3d69', 'Entrée en vigueur de la Constitution de la République italienne', 1948, 1, 1, false, null, null, null) on conflict (id) do nothing;
  insert into public.dossier_entries (id, owner_type, owner_id, type, title, category_id, section_id, tags, sources, status)
  values ('363fe0d8-feea-5ccc-8b54-862f85dc9d13', 'country', 'ITA', 'text', 'Entrée en vigueur de la Constitution de la République italienne', v_cat, '595c47b9-b8dd-58ed-8596-07d9e600a9a0', '{}', '[{"label": "Chambre des députés — Chronologie des travaux de l''Assemblée constituante", "url": "https://giovani.camera.it/public/documenti/PDF_PPTAssembleacostituenteePodcast.pdf"}, {"label": "Univ. Masaryk (Brno) — La Repubblica e la Costituzione", "url": "https://is.muni.cz/el/phil/jaro2011/IJIB556/La_Repubblica_e_la_Costituzione.pdf?lang=cs"}]'::jsonb, 'published')
  on conflict (id) do nothing;
  insert into public.timeline_event_fiches (entry_id, event_id) values ('363fe0d8-feea-5ccc-8b54-862f85dc9d13', 'f99e32b3-e841-529c-bb9b-8b0e16ea3d69') on conflict (entry_id) do nothing;
  insert into public.timeline_placements (frise_entry_id, event_id, side, category_id)
  values ('4ffb36c0-15c0-5f05-9f1d-ce09e0bb034e', 'f99e32b3-e841-529c-bb9b-8b0e16ea3d69', 'down', (select id from public.timeline_categories where name = 'Loi, réforme, constitution' limit 1))
  on conflict (frise_entry_id, event_id) do nothing;
  insert into public.timeline_events (id, title, date_year, date_month, date_day, date_circa, date_end_year, date_end_month, date_end_day) values ('f0684a5b-64c0-58bf-9e11-f1cde56d09fb', 'Traités de Rome : création de la CEE et d''Euratom', 1957, 3, 25, false, null, null, null) on conflict (id) do nothing;
  insert into public.dossier_entries (id, owner_type, owner_id, type, title, category_id, section_id, tags, sources, status)
  values ('c79515e6-7d8d-50ba-86ad-e3054b7e6901', 'country', 'ITA', 'text', 'Traités de Rome : création de la CEE et d''Euratom', v_cat, '595c47b9-b8dd-58ed-8596-07d9e600a9a0', '{}', '[{"label": "Institut universitaire européen (EUI) — 60th Anniversary of the Treaties of Rome", "url": "https://eui.eu/ServicesAndAdmin/CommunicationsService/PublicRelations/RomeTreatiesAnniversary"}, {"label": "CVCE (Univ. du Luxembourg) — The signing of the Rome Treaties", "url": "https://www.cvce.eu/education/unit-content/-/unit/en/1c8aa583-8ec5-41c4-9ad8-73674ea7f4a7/828c16d9-443c-4482-adc4-315535f42bc7"}, {"label": "EUR-Lex — 60 Years of the Rome Treaties", "url": "https://eur-lex.europa.eu/content/news/treaty_rome.html"}]'::jsonb, 'published')
  on conflict (id) do nothing;
  insert into public.timeline_event_fiches (entry_id, event_id) values ('c79515e6-7d8d-50ba-86ad-e3054b7e6901', 'f0684a5b-64c0-58bf-9e11-f1cde56d09fb') on conflict (entry_id) do nothing;
  insert into public.timeline_placements (frise_entry_id, event_id, side, category_id)
  values ('4ffb36c0-15c0-5f05-9f1d-ce09e0bb034e', 'f0684a5b-64c0-58bf-9e11-f1cde56d09fb', 'up', (select id from public.timeline_categories where name = 'Traité et accord' limit 1))
  on conflict (frise_entry_id, event_id) do nothing;
  if (select count(*) from public.dossier_sections where period_frise_id = '4ffb36c0-15c0-5f05-9f1d-ce09e0bb034e') <> 4
     or (select count(*) from public.timeline_events where id = any(array['33589152-edca-591c-84c8-3e029cd73171', 'a369924a-2d94-5bce-8988-ab7a6ef38e5c', '01afb0b5-b0be-5359-b903-b5318681a3ea', 'fe2ba76f-1e53-50e1-8272-cf41bfe65537', '35e7a1aa-f762-5d15-88fe-595b2a36ae9b', 'f0767968-1488-551b-996c-079dc0fc150a', 'ac5ae288-2058-59a5-b38f-ec1ddf10148f', 'f99e32b3-e841-529c-bb9b-8b0e16ea3d69', 'f0684a5b-64c0-58bf-9e11-f1cde56d09fb']::uuid[])) <> 9
     or (select count(*) from public.timeline_event_fiches where event_id = any(array['33589152-edca-591c-84c8-3e029cd73171', 'a369924a-2d94-5bce-8988-ab7a6ef38e5c', '01afb0b5-b0be-5359-b903-b5318681a3ea', 'fe2ba76f-1e53-50e1-8272-cf41bfe65537', '35e7a1aa-f762-5d15-88fe-595b2a36ae9b', 'f0767968-1488-551b-996c-079dc0fc150a', 'ac5ae288-2058-59a5-b38f-ec1ddf10148f', 'f99e32b3-e841-529c-bb9b-8b0e16ea3d69', 'f0684a5b-64c0-58bf-9e11-f1cde56d09fb']::uuid[])) <> 9
     or (select count(*) from public.timeline_placements where frise_entry_id = '4ffb36c0-15c0-5f05-9f1d-ce09e0bb034e') <> 9 then
    raise exception 'Nombre de périodes, d''événements, de fiches ou de placements inattendu : tout est annulé.';
  end if;
end $$;
