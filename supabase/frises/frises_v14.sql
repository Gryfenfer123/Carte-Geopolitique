-- ============================================================
-- Atlas Géopolitique — frises_v14 (2026-12-26) : frise « Histoire de la Russie » (RUS)
--
-- Demande de Martin (2026-12-25) : « fais des frises pour d'autres pays, angleterre, espagne… ne t'arrête pas ».
-- Bornes = périodisation de Bucknell (860, 1689, 1917, 1991) recoupée par la Cambridge History of Russia (1689 et 1917).
-- CRÉATION seulement (aucune suppression) :
--   1) la section « Chronologie » de RUS si elle n'existe pas encore ;
--   2) la frise « Histoire de la Russie » avec 4 périodes (années seules, conventions enseignées) ;
--   3) 10 événements = un point + une fiche (titre, date, sources, sans texte) rangée dans sa période.
-- Règle de bord : un événement daté exactement sur une borne est rangé dans la période qui commence à cette date.
-- Sources, réserves et désaccords : docs/sources/frises.md (section « RUS »). Années seules pour les périodes.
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
  if (select count(distinct name) from public.timeline_categories where name in ('Conquête et territoire', 'Fondation d''un État ou d''une institution', 'Guerre et bataille', 'Loi, réforme, constitution', 'Naissance, avènement, mort', 'Religion, idées et culture', 'Révolte, révolution, coup d''État', 'Élection et changement de régime')) <> 8 then
    raise exception 'Une catégorie de couleur est introuvable : rien n''a été fait.';
  end if;
  if not exists (select 1 from public.dossier_categories where id = v_cat and name = 'Histoire') then
    raise exception 'Catégorie Histoire introuvable : rien n''a été fait.';
  end if;
  insert into public.dossier_sections (id, category_id, owner_type, owner_id, parent_section_id, title, position)
  select '0f9c51ab-d16a-5222-8abf-261b0ad00a7d', v_cat, 'country', 'RUS', null, 'Chronologie', 1
  where not exists (select 1 from public.dossier_sections where owner_id = 'RUS' and category_id = v_cat and title = 'Chronologie' and parent_section_id is null)
  on conflict (id) do nothing;

  insert into public.dossier_entries (id, owner_type, owner_id, type, title, category_id, section_id, tags, sources, status)
  values ('d2e016dd-e778-5449-aa45-b33b1677e057', 'country', 'RUS', 'frise', 'Histoire de la Russie', v_cat, (select id from public.dossier_sections where owner_id = 'RUS' and category_id = v_cat and title = 'Chronologie' and parent_section_id is null order by created_at limit 1), '{}', '[{"label": "Bucknell University (R. Beard) — Chronologie de l''histoire russe : Kievan-Appanage 860-1689, Imperial, Soviet 1917-1991, Post-Soviet", "url": "https://www.departments.bucknell.edu/russian/Site-prior-to-Easyweb-migration/chrono.html"}, {"label": "Cambridge History of Russia (Cambridge UP) — vol. I jusqu''à 1689, vol. II Imperial Russia 1689-1917, vol. III XXe siècle", "url": "https://assets.cambridge.org/052181/2275/frontmatter/0521812275_frontmatter.htm"}, {"label": "Gy. Szvák (Univ. Eötvös Loránd), Russian Studies 2024 — Périodisations de l''histoire russe", "url": "https://real.mtak.hu/196856/1/RS_2024-1_Szvak_PDFA.pdf"}]'::jsonb, 'published')
  on conflict (id) do nothing;
  insert into public.dossier_sections (id, category_id, owner_type, owner_id, parent_section_id, title, position, period_frise_id, period_is_transition, period_color, period_start_year, period_start_month, period_start_day, period_start_circa, period_end_year, period_end_month, period_end_day, period_end_circa)
  values ('731ca9be-2158-5b2f-a1d5-9b4ca3737f40', v_cat, 'country', 'RUS', (select id from public.dossier_sections where owner_id = 'RUS' and category_id = v_cat and title = 'Chronologie' and parent_section_id is null order by created_at limit 1), 'Rus'' de Kiev, principautés et Moscovie', 0, 'd2e016dd-e778-5449-aa45-b33b1677e057', false, '#7f8c8d', 860, null, null, false, 1689, null, null, false)
  on conflict (id) do nothing;
  insert into public.dossier_sections (id, category_id, owner_type, owner_id, parent_section_id, title, position, period_frise_id, period_is_transition, period_color, period_start_year, period_start_month, period_start_day, period_start_circa, period_end_year, period_end_month, period_end_day, period_end_circa)
  values ('c39fa284-ba6c-556f-81b0-9ac298ccf138', v_cat, 'country', 'RUS', (select id from public.dossier_sections where owner_id = 'RUS' and category_id = v_cat and title = 'Chronologie' and parent_section_id is null order by created_at limit 1), 'Empire russe', 1, 'd2e016dd-e778-5449-aa45-b33b1677e057', false, '#8e44ad', 1689, null, null, false, 1917, null, null, false)
  on conflict (id) do nothing;
  insert into public.dossier_sections (id, category_id, owner_type, owner_id, parent_section_id, title, position, period_frise_id, period_is_transition, period_color, period_start_year, period_start_month, period_start_day, period_start_circa, period_end_year, period_end_month, period_end_day, period_end_circa)
  values ('6b203529-2182-5af2-906e-2e480e6942ea', v_cat, 'country', 'RUS', (select id from public.dossier_sections where owner_id = 'RUS' and category_id = v_cat and title = 'Chronologie' and parent_section_id is null order by created_at limit 1), 'Union soviétique', 2, 'd2e016dd-e778-5449-aa45-b33b1677e057', false, '#c0392b', 1917, null, null, false, 1991, null, null, false)
  on conflict (id) do nothing;
  insert into public.dossier_sections (id, category_id, owner_type, owner_id, parent_section_id, title, position, period_frise_id, period_is_transition, period_color, period_start_year, period_start_month, period_start_day, period_start_circa, period_end_year, period_end_month, period_end_day, period_end_circa)
  values ('43b144f9-be14-5a4f-85c6-dba60889456e', v_cat, 'country', 'RUS', (select id from public.dossier_sections where owner_id = 'RUS' and category_id = v_cat and title = 'Chronologie' and parent_section_id is null order by created_at limit 1), 'Russie post-soviétique', 3, 'd2e016dd-e778-5449-aa45-b33b1677e057', false, '#2980b9', 1991, null, null, false, null, null, null, false)
  on conflict (id) do nothing;
  insert into public.timeline_events (id, title, date_year, date_month, date_day, date_circa, date_end_year, date_end_month, date_end_day) values ('6693c39d-207f-5c82-b174-92cb44a2d6f0', 'Baptême du prince Vladimir et christianisation de la Rus'' (vers 988)', 988, null, null, false, null, null, null) on conflict (id) do nothing;
  insert into public.dossier_entries (id, owner_type, owner_id, type, title, category_id, section_id, tags, sources, status)
  values ('7a22ca3b-52aa-5e41-a491-1328ab4d2823', 'country', 'RUS', 'text', 'Baptême du prince Vladimir et christianisation de la Rus'' (vers 988)', v_cat, '731ca9be-2158-5b2f-a1d5-9b4ca3737f40', '{}', '[{"label": "SUNY HCCC (Lumen) — Vladimir I and Christianization", "url": "https://courses.lumenlearning.com/suny-hccc-worldcivilization/chapter/vladimir-i-and-christianization/"}, {"label": "Moscow Times (avis de I. Danilevsky, HSE) — Moscow, Kiev grapple with historic ties to Prince Vladimir", "url": "https://themoscowtimes.com/archive/moscow-kiev-grapple-with-historic-ties-to-prince-vladimir"}, {"label": "Orthodox Church in America — Saint Vladimir of Kiev", "url": "https://oca.org/orthodoxy/the-orthodox-faith/church-history/tenth-century/saint-vladimir-of-kiev"}]'::jsonb, 'published')
  on conflict (id) do nothing;
  insert into public.timeline_event_fiches (entry_id, event_id) values ('7a22ca3b-52aa-5e41-a491-1328ab4d2823', '6693c39d-207f-5c82-b174-92cb44a2d6f0') on conflict (entry_id) do nothing;
  insert into public.timeline_placements (frise_entry_id, event_id, side, category_id)
  values ('d2e016dd-e778-5449-aa45-b33b1677e057', '6693c39d-207f-5c82-b174-92cb44a2d6f0', 'up', (select id from public.timeline_categories where name = 'Religion, idées et culture' limit 1))
  on conflict (frise_entry_id, event_id) do nothing;
  insert into public.timeline_events (id, title, date_year, date_month, date_day, date_circa, date_end_year, date_end_month, date_end_day) values ('98cbd975-b2e4-5160-a9e2-9b4f882491aa', 'Prise de Kiev par les Mongols de Batu Khan', 1240, null, null, false, null, null, null) on conflict (id) do nothing;
  insert into public.dossier_entries (id, owner_type, owner_id, type, title, category_id, section_id, tags, sources, status)
  values ('88d00927-2f2b-5f84-9abd-200ed4a10785', 'country', 'RUS', 'text', 'Prise de Kiev par les Mongols de Batu Khan', v_cat, '731ca9be-2158-5b2f-a1d5-9b4ca3737f40', '{}', '[{"label": "Tufts University — The Mongols in Rus", "url": "https://sites.tufts.edu/ukraine/?p=33"}, {"label": "Herkimer College (Lumen) — The Mongol Threat", "url": "https://courses.lumenlearning.com/atd-herkimer-worldcivilization/chapter/the-mongol-threat/"}, {"label": "Finger Lakes CC (Lumen) — The Mongol Threat", "url": "https://courses.lumenlearning.com/suny-fmcc-worldhistory/chapter/the-mongol-threat/"}]'::jsonb, 'published')
  on conflict (id) do nothing;
  insert into public.timeline_event_fiches (entry_id, event_id) values ('88d00927-2f2b-5f84-9abd-200ed4a10785', '98cbd975-b2e4-5160-a9e2-9b4f882491aa') on conflict (entry_id) do nothing;
  insert into public.timeline_placements (frise_entry_id, event_id, side, category_id)
  values ('d2e016dd-e778-5449-aa45-b33b1677e057', '98cbd975-b2e4-5160-a9e2-9b4f882491aa', 'down', (select id from public.timeline_categories where name = 'Conquête et territoire' limit 1))
  on conflict (frise_entry_id, event_id) do nothing;
  insert into public.timeline_events (id, title, date_year, date_month, date_day, date_circa, date_end_year, date_end_month, date_end_day) values ('058b42e8-b7fb-548e-9b0e-d057aad54bac', 'Ivan IV couronné premier tsar de Russie', 1547, null, null, false, null, null, null) on conflict (id) do nothing;
  insert into public.dossier_entries (id, owner_type, owner_id, type, title, category_id, section_id, tags, sources, status)
  values ('e3accb2d-189c-5cb7-b075-dfe106b18d57', 'country', 'RUS', 'text', 'Ivan IV couronné premier tsar de Russie', v_cat, '731ca9be-2158-5b2f-a1d5-9b4ca3737f40', '{}', '[{"label": "Société historique russe (histrf.ru) — Comment Ivan le Terrible fut couronné", "url": "https://histrf.ru/read/articles/gosudar-po-vysshey-vole-kak-ivan-groznyy-na-carstvo-venchalsya"}, {"label": "Bibliothèque présidentielle de Russie — Anniversary of Ivan IV coronation", "url": "https://prlib.ru/en/node/618950"}, {"label": "EBSCO Research Starters — Coronation of Ivan the Terrible", "url": "https://ebsco.com/research-starters/history/coronation-ivan-terrible"}, {"label": "World History Encyclopedia — Tsar", "url": "https://www.worldhistory.org/Tsar_/"}]'::jsonb, 'published')
  on conflict (id) do nothing;
  insert into public.timeline_event_fiches (entry_id, event_id) values ('e3accb2d-189c-5cb7-b075-dfe106b18d57', '058b42e8-b7fb-548e-9b0e-d057aad54bac') on conflict (entry_id) do nothing;
  insert into public.timeline_placements (frise_entry_id, event_id, side, category_id)
  values ('d2e016dd-e778-5449-aa45-b33b1677e057', '058b42e8-b7fb-548e-9b0e-d057aad54bac', 'up', (select id from public.timeline_categories where name = 'Naissance, avènement, mort' limit 1))
  on conflict (frise_entry_id, event_id) do nothing;
  insert into public.timeline_events (id, title, date_year, date_month, date_day, date_circa, date_end_year, date_end_month, date_end_day) values ('46668607-8b21-5681-8e77-236ddac5048c', 'Michel Romanov élu tsar par le Zemski Sobor : fin du Temps des troubles', 1613, null, null, false, null, null, null) on conflict (id) do nothing;
  insert into public.dossier_entries (id, owner_type, owner_id, type, title, category_id, section_id, tags, sources, status)
  values ('72fb6ed7-0e83-510d-a7b2-f09ff31f7b8b', 'country', 'RUS', 'text', 'Michel Romanov élu tsar par le Zemski Sobor : fin du Temps des troubles', v_cat, '731ca9be-2158-5b2f-a1d5-9b4ca3737f40', '{}', '[{"label": "D. V. Liseitsev (Univ. d''État de Volgograd) — The Zemsky Sobor of 1613", "url": "https://doaj.org/article/9cf4d648b85f48da99d60304fc8765a7"}, {"label": "SUNY HCCC (Lumen) — The Time of Troubles", "url": "https://courses.lumenlearning.com/suny-hccc-worldcivilization/chapter/the-time-of-troubles/"}, {"label": "EBSCO Research Starters — Election of Michael Romanov as Czar", "url": "https://ebsco.com/research-starters/history/election-michael-romanov-czar"}]'::jsonb, 'published')
  on conflict (id) do nothing;
  insert into public.timeline_event_fiches (entry_id, event_id) values ('72fb6ed7-0e83-510d-a7b2-f09ff31f7b8b', '46668607-8b21-5681-8e77-236ddac5048c') on conflict (entry_id) do nothing;
  insert into public.timeline_placements (frise_entry_id, event_id, side, category_id)
  values ('d2e016dd-e778-5449-aa45-b33b1677e057', '46668607-8b21-5681-8e77-236ddac5048c', 'down', (select id from public.timeline_categories where name = 'Élection et changement de régime' limit 1))
  on conflict (frise_entry_id, event_id) do nothing;
  insert into public.timeline_events (id, title, date_year, date_month, date_day, date_circa, date_end_year, date_end_month, date_end_day) values ('563e4e25-81c0-58ff-ac0d-e6c8199866f8', 'Pierre le Grand proclamé empereur (après le traité de Nystad)', 1721, 11, 2, false, null, null, null) on conflict (id) do nothing;
  insert into public.dossier_entries (id, owner_type, owner_id, type, title, category_id, section_id, tags, sources, status)
  values ('b2e2cc2f-38b9-5a89-82e0-6885ebc3726b', 'country', 'RUS', 'text', 'Pierre le Grand proclamé empereur (après le traité de Nystad)', v_cat, 'c39fa284-ba6c-556f-81b0-9ac298ccf138', '{}', '[{"label": "Taylor & Francis (ouvrage universitaire) — Chapitre sur 1721 : le Sénat décerne à Pierre le titre d''empereur", "url": "https://www.taylorfrancis.com/books/9781315699110/chapters/10.4324/9781315699110-11"}, {"label": "Bibliothèque présidentielle de Russie — Peter I took the imperial title", "url": "https://prlib.ru/en/history/619684"}, {"label": "Encyclopedia.com — Peter I (Russia)", "url": "https://encyclopedia.com/people/history/russian-soviet-and-cis-history-biographies/peter-i-russia"}]'::jsonb, 'published')
  on conflict (id) do nothing;
  insert into public.timeline_event_fiches (entry_id, event_id) values ('b2e2cc2f-38b9-5a89-82e0-6885ebc3726b', '563e4e25-81c0-58ff-ac0d-e6c8199866f8') on conflict (entry_id) do nothing;
  insert into public.timeline_placements (frise_entry_id, event_id, side, category_id)
  values ('d2e016dd-e778-5449-aa45-b33b1677e057', '563e4e25-81c0-58ff-ac0d-e6c8199866f8', 'up', (select id from public.timeline_categories where name = 'Naissance, avènement, mort' limit 1))
  on conflict (frise_entry_id, event_id) do nothing;
  insert into public.timeline_events (id, title, date_year, date_month, date_day, date_circa, date_end_year, date_end_month, date_end_day) values ('89c66ecb-689a-5f19-a98d-11edf8be4711', 'Manifeste d''émancipation des serfs d''Alexandre II (19 février 1861, ancien style)', 1861, 3, 3, false, null, null, null) on conflict (id) do nothing;
  insert into public.dossier_entries (id, owner_type, owner_id, type, title, category_id, section_id, tags, sources, status)
  values ('931896b5-99c1-5690-b96e-b6c6539ac215', 'country', 'RUS', 'text', 'Manifeste d''émancipation des serfs d''Alexandre II (19 février 1861, ancien style)', v_cat, 'c39fa284-ba6c-556f-81b0-9ac298ccf138', '{}', '[{"label": "Bibliothèque présidentielle de Russie — Alexander II signed a Manifesto on serfdom abolishment", "url": "https://prlib.ru/en/node/619069"}, {"label": "Prof. Evans (Northern Virginia CC) — Alexander II and the Great Reforms", "url": "https://novaonline.nvcc.edu/eli/evans/HIS241/Remarks/Alexander2CTE.html"}, {"label": "Bibliothèque présidentielle de Russie — Emperor Alexander II: abolish serfdom from above", "url": "https://prlib.ru/en/node/1310462"}]'::jsonb, 'published')
  on conflict (id) do nothing;
  insert into public.timeline_event_fiches (entry_id, event_id) values ('931896b5-99c1-5690-b96e-b6c6539ac215', '89c66ecb-689a-5f19-a98d-11edf8be4711') on conflict (entry_id) do nothing;
  insert into public.timeline_placements (frise_entry_id, event_id, side, category_id)
  values ('d2e016dd-e778-5449-aa45-b33b1677e057', '89c66ecb-689a-5f19-a98d-11edf8be4711', 'down', (select id from public.timeline_categories where name = 'Loi, réforme, constitution' limit 1))
  on conflict (frise_entry_id, event_id) do nothing;
  insert into public.timeline_events (id, title, date_year, date_month, date_day, date_circa, date_end_year, date_end_month, date_end_day) values ('263c242c-f612-573f-ad86-e57743cd59e5', 'Révolution d''Octobre : les bolcheviks prennent le pouvoir à Petrograd (25 octobre, ancien style)', 1917, 11, 7, false, null, null, null) on conflict (id) do nothing;
  insert into public.dossier_entries (id, owner_type, owner_id, type, title, category_id, section_id, tags, sources, status)
  values ('2ca784e6-f651-508a-bca0-96ab973f3f78', 'country', 'RUS', 'text', 'Révolution d''Octobre : les bolcheviks prennent le pouvoir à Petrograd (25 octobre, ancien style)', v_cat, '6b203529-2182-5af2-906e-2e480e6942ea', '{}', '[{"label": "Univ. de Gloucestershire — 1917 and the Russian Revolution", "url": "https://sites.glos.ac.uk/history/?p=914"}, {"label": "Canterbury Christ Church University — Expert comment : la Révolution d''Octobre", "url": "https://blogs.canterbury.ac.uk/expertcomment/?p=2689"}, {"label": "Univ. de Wolverhampton (Prof. M. Haynes) — 100th anniversary of the Russian Revolution", "url": "https://wlv.ac.uk/news-and-events/wlv-blog/2017/100th-anniversary-of-the-russian-revolution/100th-anniversary-of-the-russian-revolution.php"}, {"label": "C. Merridale (Gresham College) — Lenin and the Revolution", "url": "https://www.gresham.ac.uk/sites/default/files/2017-11-08_CatherineMerridale_LeninRevolution.pdf"}]'::jsonb, 'published')
  on conflict (id) do nothing;
  insert into public.timeline_event_fiches (entry_id, event_id) values ('2ca784e6-f651-508a-bca0-96ab973f3f78', '263c242c-f612-573f-ad86-e57743cd59e5') on conflict (entry_id) do nothing;
  insert into public.timeline_placements (frise_entry_id, event_id, side, category_id)
  values ('d2e016dd-e778-5449-aa45-b33b1677e057', '263c242c-f612-573f-ad86-e57743cd59e5', 'up', (select id from public.timeline_categories where name = 'Révolte, révolution, coup d''État' limit 1))
  on conflict (frise_entry_id, event_id) do nothing;
  insert into public.timeline_events (id, title, date_year, date_month, date_day, date_circa, date_end_year, date_end_month, date_end_day) values ('ba5a07b2-76fd-59bc-9aaf-89a18e7c63cf', 'Traité de création de l''URSS', 1922, 12, 30, false, null, null, null) on conflict (id) do nothing;
  insert into public.dossier_entries (id, owner_type, owner_id, type, title, category_id, section_id, tags, sources, status)
  values ('31b57183-272d-5c97-b0b3-c0b4047b30e1', 'country', 'RUS', 'text', 'Traité de création de l''URSS', v_cat, '6b203529-2182-5af2-906e-2e480e6942ea', '{}', '[{"label": "Michigan State Univ. (Soviet History) — Formation of the USSR, December 30, 1922", "url": "https://soviethistory.msu.edu/1921/transcaucasia/transcaucasia-texts/formation-of-the-ussr/"}, {"label": "Library of Congress (Law Library) — Treaty on the Creation of the Soviet Union", "url": "https://blogs.loc.gov/law/2013/01/treaty-on-the-creation-of-the-soviet-union-signed-sealed-and-delivered/"}, {"label": "Bibliothèque présidentielle de Russie — Declaration and Treaty on the Formation of the USSR were signed", "url": "https://prlib.ru/en/node/619858"}]'::jsonb, 'published')
  on conflict (id) do nothing;
  insert into public.timeline_event_fiches (entry_id, event_id) values ('31b57183-272d-5c97-b0b3-c0b4047b30e1', 'ba5a07b2-76fd-59bc-9aaf-89a18e7c63cf') on conflict (entry_id) do nothing;
  insert into public.timeline_placements (frise_entry_id, event_id, side, category_id)
  values ('d2e016dd-e778-5449-aa45-b33b1677e057', 'ba5a07b2-76fd-59bc-9aaf-89a18e7c63cf', 'down', (select id from public.timeline_categories where name = 'Fondation d''un État ou d''une institution' limit 1))
  on conflict (frise_entry_id, event_id) do nothing;
  insert into public.timeline_events (id, title, date_year, date_month, date_day, date_circa, date_end_year, date_end_month, date_end_day) values ('b05752a0-2572-5406-ac26-5e1197499a9a', 'Invasion allemande de l''URSS (opération Barbarossa)', 1941, 6, 22, false, null, null, null) on conflict (id) do nothing;
  insert into public.dossier_entries (id, owner_type, owner_id, type, title, category_id, section_id, tags, sources, status)
  values ('e9396226-4b04-51c4-960a-4295c9e4e852', 'country', 'RUS', 'text', 'Invasion allemande de l''URSS (opération Barbarossa)', v_cat, '6b203529-2182-5af2-906e-2e480e6942ea', '{}', '[{"label": "Ohio State Univ. (Origins) — Operation Barbarossa", "url": "https://origins.osu.edu/milestones/operation-barbarossa"}, {"label": "Stanford Univ. (FSI) — Operation Barbarossa: The German Attack on the Soviet Union, June 22, 1941", "url": "https://fsi.stanford.edu/node/23543"}, {"label": "O. A. Westad (Oxford UP) — The History of the World : Nazis attack the USSR", "url": "https://blog.oup.com/2013/06/history-world-nazis-ussr/"}]'::jsonb, 'published')
  on conflict (id) do nothing;
  insert into public.timeline_event_fiches (entry_id, event_id) values ('e9396226-4b04-51c4-960a-4295c9e4e852', 'b05752a0-2572-5406-ac26-5e1197499a9a') on conflict (entry_id) do nothing;
  insert into public.timeline_placements (frise_entry_id, event_id, side, category_id)
  values ('d2e016dd-e778-5449-aa45-b33b1677e057', 'b05752a0-2572-5406-ac26-5e1197499a9a', 'up', (select id from public.timeline_categories where name = 'Guerre et bataille' limit 1))
  on conflict (frise_entry_id, event_id) do nothing;
  insert into public.timeline_events (id, title, date_year, date_month, date_day, date_circa, date_end_year, date_end_month, date_end_day) values ('f450c89c-4751-5eb4-b9e9-5b8656fb753d', 'Fin de l''URSS : accords de Biélovèje (8 décembre) puis dissolution (26 décembre 1991)', 1991, 12, 8, false, 1991, 12, 26) on conflict (id) do nothing;
  insert into public.dossier_entries (id, owner_type, owner_id, type, title, category_id, section_id, tags, sources, status)
  values ('9e3955ce-33a3-583b-abd0-62b7afb1405e', 'country', 'RUS', 'text', 'Fin de l''URSS : accords de Biélovèje (8 décembre) puis dissolution (26 décembre 1991)', v_cat, '43b144f9-be14-5a4f-85c6-dba60889456e', '{}', '[{"label": "Bibliothèque présidentielle de Russie — The Belavezha Accords signed", "url": "https://www.prlib.ru/en/node/619792"}, {"label": "Radio Free Europe/Radio Liberty — 20 ans de la dissolution de l''URSS", "url": "https://www.rferl.org/a/world_marks_20_years_since_dissolution_of_soviet_union/24415293.html"}, {"label": "SUNY HCCC (Lumen) — Dissolution of the USSR", "url": "https://courses.lumenlearning.com/suny-hccc-worldhistory2/chapter/dissolution-of-the-ussr/"}, {"label": "TVP World — The dissolution of the Soviet Union concluded", "url": "https://www.tvp.pl/tvpworldcom/kategorie/history/the-dissolution-of-the-soviet-union-concluded-32-years-ago/75033166"}]'::jsonb, 'published')
  on conflict (id) do nothing;
  insert into public.timeline_event_fiches (entry_id, event_id) values ('9e3955ce-33a3-583b-abd0-62b7afb1405e', 'f450c89c-4751-5eb4-b9e9-5b8656fb753d') on conflict (entry_id) do nothing;
  insert into public.timeline_placements (frise_entry_id, event_id, side, category_id)
  values ('d2e016dd-e778-5449-aa45-b33b1677e057', 'f450c89c-4751-5eb4-b9e9-5b8656fb753d', 'down', (select id from public.timeline_categories where name = 'Fondation d''un État ou d''une institution' limit 1))
  on conflict (frise_entry_id, event_id) do nothing;
  if (select count(*) from public.dossier_sections where period_frise_id = 'd2e016dd-e778-5449-aa45-b33b1677e057') <> 4
     or (select count(*) from public.timeline_events where id = any(array['6693c39d-207f-5c82-b174-92cb44a2d6f0', '98cbd975-b2e4-5160-a9e2-9b4f882491aa', '058b42e8-b7fb-548e-9b0e-d057aad54bac', '46668607-8b21-5681-8e77-236ddac5048c', '563e4e25-81c0-58ff-ac0d-e6c8199866f8', '89c66ecb-689a-5f19-a98d-11edf8be4711', '263c242c-f612-573f-ad86-e57743cd59e5', 'ba5a07b2-76fd-59bc-9aaf-89a18e7c63cf', 'b05752a0-2572-5406-ac26-5e1197499a9a', 'f450c89c-4751-5eb4-b9e9-5b8656fb753d']::uuid[])) <> 10
     or (select count(*) from public.timeline_event_fiches where event_id = any(array['6693c39d-207f-5c82-b174-92cb44a2d6f0', '98cbd975-b2e4-5160-a9e2-9b4f882491aa', '058b42e8-b7fb-548e-9b0e-d057aad54bac', '46668607-8b21-5681-8e77-236ddac5048c', '563e4e25-81c0-58ff-ac0d-e6c8199866f8', '89c66ecb-689a-5f19-a98d-11edf8be4711', '263c242c-f612-573f-ad86-e57743cd59e5', 'ba5a07b2-76fd-59bc-9aaf-89a18e7c63cf', 'b05752a0-2572-5406-ac26-5e1197499a9a', 'f450c89c-4751-5eb4-b9e9-5b8656fb753d']::uuid[])) <> 10
     or (select count(*) from public.timeline_placements where frise_entry_id = 'd2e016dd-e778-5449-aa45-b33b1677e057') <> 10 then
    raise exception 'Nombre de périodes, d''événements, de fiches ou de placements inattendu : tout est annulé.';
  end if;
end $$;
