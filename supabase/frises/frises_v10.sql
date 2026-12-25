-- ============================================================
-- Atlas Géopolitique — frises_v10 (2026-12-26) : frise « Histoire de l'Angleterre et du Royaume-Uni » (GBR)
--
-- Demande de Martin (2026-12-25) : « fais des frises pour d'autres pays, angleterre, espagne… ne t'arrête pas ».
-- Bornes = découpage en périodes de la chronologie CLIO (54 av. J.-C. / 411 / 1485 / 1603 / 1714 / 1837 / 1901), recoupé par Herodote.net et Larousse ; 410 (Honorius) est parfois préféré à 411.
-- CRÉATION seulement (aucune suppression) :
--   1) la section « Chronologie » de GBR si elle n'existe pas encore ;
--   2) la frise « Histoire de l'Angleterre et du Royaume-Uni » avec 7 périodes (années seules, conventions enseignées) ;
--   3) 14 événements = un point + une fiche (titre, date, sources, sans texte) rangée dans sa période.
-- Règle de bord : un événement daté exactement sur une borne est rangé dans la période qui commence à cette date.
-- Sources, réserves et désaccords : docs/sources/frises.md (section « GBR »). Les sources universitaires ne couvrent pas tous les événements : voir les réserves.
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
  if (select count(distinct name) from public.timeline_categories where name in ('Fondation d''un État ou d''une institution', 'Guerre et bataille', 'Loi, réforme, constitution', 'Religion, idées et culture', 'Révolte, révolution, coup d''État', 'Traité et accord', 'Élection et changement de régime')) <> 7 then
    raise exception 'Une catégorie de couleur est introuvable : rien n''a été fait.';
  end if;
  if not exists (select 1 from public.dossier_categories where id = v_cat and name = 'Histoire') then
    raise exception 'Catégorie Histoire introuvable : rien n''a été fait.';
  end if;
  insert into public.dossier_sections (id, category_id, owner_type, owner_id, parent_section_id, title, position)
  select '222386c0-54ab-5ab7-8303-09ba39b0487f', v_cat, 'country', 'GBR', null, 'Chronologie', 1
  where not exists (select 1 from public.dossier_sections where owner_id = 'GBR' and category_id = v_cat and title = 'Chronologie' and parent_section_id is null)
  on conflict (id) do nothing;

  insert into public.dossier_entries (id, owner_type, owner_id, type, title, category_id, section_id, tags, sources, status)
  values ('c230905a-dc59-567c-ae1b-7755c0b56cf7', 'country', 'GBR', 'frise', 'Histoire de l''Angleterre et du Royaume-Uni', v_cat, (select id from public.dossier_sections where owner_id = 'GBR' and category_id = v_cat and title = 'Chronologie' and parent_section_id is null order by created_at limit 1), '{}', '[{"label": "CLIO — L''Angleterre : chronologie (périodes et dates clés)", "url": "https://www.clio.fr/CHRONOLOGIE/pdf/pdf_chronologie_langleterre.pdf"}, {"label": "Herodote.net — Guillaume le Conquérant (1066)", "url": "https://www.herodote.net/articles/article.php?ID=523"}, {"label": "Larousse — Angleterre (histoire)", "url": "https://www.larousse.fr/dictionnaires/college/Angleterre/1685"}]'::jsonb, 'published')
  on conflict (id) do nothing;
  insert into public.dossier_sections (id, category_id, owner_type, owner_id, parent_section_id, title, position, period_frise_id, period_is_transition, period_color, period_start_year, period_start_month, period_start_day, period_start_circa, period_end_year, period_end_month, period_end_day, period_end_circa)
  values ('874a91d5-6ad5-57e8-b0a8-7a67c9323445', v_cat, 'country', 'GBR', (select id from public.dossier_sections where owner_id = 'GBR' and category_id = v_cat and title = 'Chronologie' and parent_section_id is null order by created_at limit 1), 'Bretagne romaine', 0, 'c230905a-dc59-567c-ae1b-7755c0b56cf7', false, '#7f8c8d', -54, null, null, false, 411, null, null, false)
  on conflict (id) do nothing;
  insert into public.dossier_sections (id, category_id, owner_type, owner_id, parent_section_id, title, position, period_frise_id, period_is_transition, period_color, period_start_year, period_start_month, period_start_day, period_start_circa, period_end_year, period_end_month, period_end_day, period_end_circa)
  values ('6288a901-011d-5249-87fe-ffa9ff84d2c8', v_cat, 'country', 'GBR', (select id from public.dossier_sections where owner_id = 'GBR' and category_id = v_cat and title = 'Chronologie' and parent_section_id is null order by created_at limit 1), 'Âge des invasions (anglo-saxons, Normands, Plantagenêts)', 1, 'c230905a-dc59-567c-ae1b-7755c0b56cf7', false, '#8e44ad', 411, null, null, false, 1485, null, null, false)
  on conflict (id) do nothing;
  insert into public.dossier_sections (id, category_id, owner_type, owner_id, parent_section_id, title, position, period_frise_id, period_is_transition, period_color, period_start_year, period_start_month, period_start_day, period_start_circa, period_end_year, period_end_month, period_end_day, period_end_circa)
  values ('a282488e-c6b0-50d1-b0e6-f7a357dfd39d', v_cat, 'country', 'GBR', (select id from public.dossier_sections where owner_id = 'GBR' and category_id = v_cat and title = 'Chronologie' and parent_section_id is null order by created_at limit 1), 'Les Tudor', 2, 'c230905a-dc59-567c-ae1b-7755c0b56cf7', false, '#c0392b', 1485, null, null, false, 1603, null, null, false)
  on conflict (id) do nothing;
  insert into public.dossier_sections (id, category_id, owner_type, owner_id, parent_section_id, title, position, period_frise_id, period_is_transition, period_color, period_start_year, period_start_month, period_start_day, period_start_circa, period_end_year, period_end_month, period_end_day, period_end_circa)
  values ('07c63a45-e242-56b1-b6d1-012668db5115', v_cat, 'country', 'GBR', (select id from public.dossier_sections where owner_id = 'GBR' and category_id = v_cat and title = 'Chronologie' and parent_section_id is null order by created_at limit 1), 'Les Stuart : le siècle des révolutions', 3, 'c230905a-dc59-567c-ae1b-7755c0b56cf7', false, '#e67e22', 1603, null, null, false, 1714, null, null, false)
  on conflict (id) do nothing;
  insert into public.dossier_sections (id, category_id, owner_type, owner_id, parent_section_id, title, position, period_frise_id, period_is_transition, period_color, period_start_year, period_start_month, period_start_day, period_start_circa, period_end_year, period_end_month, period_end_day, period_end_circa)
  values ('94bf8847-611c-5b63-84fd-b1f603b08968', v_cat, 'country', 'GBR', (select id from public.dossier_sections where owner_id = 'GBR' and category_id = v_cat and title = 'Chronologie' and parent_section_id is null order by created_at limit 1), 'Les Hanovre', 4, 'c230905a-dc59-567c-ae1b-7755c0b56cf7', false, '#2980b9', 1714, null, null, false, 1837, null, null, false)
  on conflict (id) do nothing;
  insert into public.dossier_sections (id, category_id, owner_type, owner_id, parent_section_id, title, position, period_frise_id, period_is_transition, period_color, period_start_year, period_start_month, period_start_day, period_start_circa, period_end_year, period_end_month, period_end_day, period_end_circa)
  values ('5141c2d0-167f-51f5-9a6f-45d9094f7540', v_cat, 'country', 'GBR', (select id from public.dossier_sections where owner_id = 'GBR' and category_id = v_cat and title = 'Chronologie' and parent_section_id is null order by created_at limit 1), 'L''Angleterre victorienne', 5, 'c230905a-dc59-567c-ae1b-7755c0b56cf7', false, '#16a085', 1837, null, null, false, 1901, null, null, false)
  on conflict (id) do nothing;
  insert into public.dossier_sections (id, category_id, owner_type, owner_id, parent_section_id, title, position, period_frise_id, period_is_transition, period_color, period_start_year, period_start_month, period_start_day, period_start_circa, period_end_year, period_end_month, period_end_day, period_end_circa)
  values ('c7287f56-a7e2-5144-9b75-0da429dd03e6', v_cat, 'country', 'GBR', (select id from public.dossier_sections where owner_id = 'GBR' and category_id = v_cat and title = 'Chronologie' and parent_section_id is null order by created_at limit 1), 'XXe siècle et époque contemporaine', 6, 'c230905a-dc59-567c-ae1b-7755c0b56cf7', false, '#34495e', 1901, null, null, false, null, null, null, false)
  on conflict (id) do nothing;
  insert into public.timeline_events (id, title, date_year, date_month, date_day, date_circa, date_end_year, date_end_month, date_end_day) values ('b02cb052-e518-53c8-864c-4576edec6962', 'Bataille d''Hastings : Guillaume le Conquérant bat Harold', 1066, 10, 14, false, null, null, null) on conflict (id) do nothing;
  insert into public.dossier_entries (id, owner_type, owner_id, type, title, category_id, section_id, tags, sources, status)
  values ('131a1fbd-f668-5a35-859f-7ffc5349f1fe', 'country', 'GBR', 'text', 'Bataille d''Hastings : Guillaume le Conquérant bat Harold', v_cat, '6288a901-011d-5249-87fe-ffa9ff84d2c8', '{}', '[{"label": "English Heritage — 1066 et la conquête normande", "url": "https://www.english-heritage.org.uk/learn/histories/1066-and-the-norman-conquest/"}, {"label": "English Heritage — Histoire de Battle Abbey et du champ de bataille", "url": "https://www.english-heritage.org.uk/link/c53ba64cef874842bbd07e22cbfe41a1.aspx"}, {"label": "Larousse — Angleterre (histoire)", "url": "https://www.larousse.fr/dictionnaires/college/Angleterre/1685"}, {"label": "CLIO — L''Angleterre : chronologie (périodes et dates clés)", "url": "https://www.clio.fr/CHRONOLOGIE/pdf/pdf_chronologie_langleterre.pdf"}]'::jsonb, 'published')
  on conflict (id) do nothing;
  insert into public.timeline_event_fiches (entry_id, event_id) values ('131a1fbd-f668-5a35-859f-7ffc5349f1fe', 'b02cb052-e518-53c8-864c-4576edec6962') on conflict (entry_id) do nothing;
  insert into public.timeline_placements (frise_entry_id, event_id, side, category_id)
  values ('c230905a-dc59-567c-ae1b-7755c0b56cf7', 'b02cb052-e518-53c8-864c-4576edec6962', 'up', (select id from public.timeline_categories where name = 'Guerre et bataille' limit 1))
  on conflict (frise_entry_id, event_id) do nothing;
  insert into public.timeline_events (id, title, date_year, date_month, date_day, date_circa, date_end_year, date_end_month, date_end_day) values ('3b07b77b-4e41-55a6-8da2-69220e43843b', 'Grande Charte (Magna Carta) à Runnymede', 1215, 6, 15, false, null, null, null) on conflict (id) do nothing;
  insert into public.dossier_entries (id, owner_type, owner_id, type, title, category_id, section_id, tags, sources, status)
  values ('e8edb047-81ba-5d71-bef8-82a99c8bf6c2', 'country', 'GBR', 'text', 'Grande Charte (Magna Carta) à Runnymede', v_cat, '6288a901-011d-5249-87fe-ffa9ff84d2c8', '{}', '[{"label": "Prof. D. Carpenter (King''s College London), Magna Carta Project (UEA) — La date de la Magna Carta", "url": "https://magnacarta.cmp.uea.ac.uk/read/feature_of_the_month/Jun_2015"}, {"label": "The National Archives (UK) — Magna Carta, 1215", "url": "https://www.nationalarchives.gov.uk/education/resources/magna-carta/british-library-magna-carta-1215-runnymede/"}, {"label": "Univ. du Texas (Tarlton Law Library) — Magna Carta", "url": "https://tarlton.law.utexas.edu/magna-carta"}]'::jsonb, 'published')
  on conflict (id) do nothing;
  insert into public.timeline_event_fiches (entry_id, event_id) values ('e8edb047-81ba-5d71-bef8-82a99c8bf6c2', '3b07b77b-4e41-55a6-8da2-69220e43843b') on conflict (entry_id) do nothing;
  insert into public.timeline_placements (frise_entry_id, event_id, side, category_id)
  values ('c230905a-dc59-567c-ae1b-7755c0b56cf7', '3b07b77b-4e41-55a6-8da2-69220e43843b', 'down', (select id from public.timeline_categories where name = 'Loi, réforme, constitution' limit 1))
  on conflict (frise_entry_id, event_id) do nothing;
  insert into public.timeline_events (id, title, date_year, date_month, date_day, date_circa, date_end_year, date_end_month, date_end_day) values ('f40dcd69-9c86-5a0b-99dc-d84089cb339b', 'Bataille de Bosworth : Henri Tudor bat Richard III', 1485, 8, 22, false, null, null, null) on conflict (id) do nothing;
  insert into public.dossier_entries (id, owner_type, owner_id, type, title, category_id, section_id, tags, sources, status)
  values ('0d71d0a4-db53-5abb-8a67-c3e62deb0369', 'country', 'GBR', 'text', 'Bataille de Bosworth : Henri Tudor bat Richard III', v_cat, 'a282488e-c6b0-50d1-b0e6-f7a357dfd39d', '{}', '[{"label": "Ohio State Univ. (Origins) — The Battle of Bosworth Field", "url": "https://origins.osu.edu/read/battle-bosworth-field"}, {"label": "EBSCO Research Starters — Battle of Bosworth", "url": "https://www.ebsco.com/research-starters/military-history-and-science/battle-bosworth"}, {"label": "Universalis — Bosworth (bataille de), 22 août 1485", "url": "https://www.universalis.fr/encyclopedie/bataille-de-bosworth/"}, {"label": "CLIO — L''Angleterre : chronologie (périodes et dates clés)", "url": "https://www.clio.fr/CHRONOLOGIE/pdf/pdf_chronologie_langleterre.pdf"}]'::jsonb, 'published')
  on conflict (id) do nothing;
  insert into public.timeline_event_fiches (entry_id, event_id) values ('0d71d0a4-db53-5abb-8a67-c3e62deb0369', 'f40dcd69-9c86-5a0b-99dc-d84089cb339b') on conflict (entry_id) do nothing;
  insert into public.timeline_placements (frise_entry_id, event_id, side, category_id)
  values ('c230905a-dc59-567c-ae1b-7755c0b56cf7', 'f40dcd69-9c86-5a0b-99dc-d84089cb339b', 'up', (select id from public.timeline_categories where name = 'Guerre et bataille' limit 1))
  on conflict (frise_entry_id, event_id) do nothing;
  insert into public.timeline_events (id, title, date_year, date_month, date_day, date_circa, date_end_year, date_end_month, date_end_day) values ('53e9ffb5-868b-59d1-8412-3db2fe267f56', 'Acte de suprématie : Henri VIII chef de l''Église d''Angleterre', 1534, null, null, false, null, null, null) on conflict (id) do nothing;
  insert into public.dossier_entries (id, owner_type, owner_id, type, title, category_id, section_id, tags, sources, status)
  values ('73b9c09f-ef05-540f-9764-0d96e5256b66', 'country', 'GBR', 'text', 'Acte de suprématie : Henri VIII chef de l''Église d''Angleterre', v_cat, 'a282488e-c6b0-50d1-b0e6-f7a357dfd39d', '{}', '[{"label": "The National Archives (UK) — La dissolution des monastères (Act of Supremacy, 1534)", "url": "https://www.nationalarchives.gov.uk/explore-the-collection/explore-by-time-period/early-modern/the-dissolution-of-the-monasteries/"}, {"label": "Univ. de l''Oregon (S. Shoemaker) — The Act of Supremacy", "url": "https://pages.uoregon.edu/sshoemak/323/texts/act_of_supremacy.htm"}, {"label": "CLIO — L''Angleterre : chronologie (périodes et dates clés)", "url": "https://www.clio.fr/CHRONOLOGIE/pdf/pdf_chronologie_langleterre.pdf"}]'::jsonb, 'published')
  on conflict (id) do nothing;
  insert into public.timeline_event_fiches (entry_id, event_id) values ('73b9c09f-ef05-540f-9764-0d96e5256b66', '53e9ffb5-868b-59d1-8412-3db2fe267f56') on conflict (entry_id) do nothing;
  insert into public.timeline_placements (frise_entry_id, event_id, side, category_id)
  values ('c230905a-dc59-567c-ae1b-7755c0b56cf7', '53e9ffb5-868b-59d1-8412-3db2fe267f56', 'down', (select id from public.timeline_categories where name = 'Religion, idées et culture' limit 1))
  on conflict (frise_entry_id, event_id) do nothing;
  insert into public.timeline_events (id, title, date_year, date_month, date_day, date_circa, date_end_year, date_end_month, date_end_day) values ('8374f6da-8126-5cfb-8e7b-92d41ef72da5', 'Exécution de Charles Ier', 1649, 1, 30, false, null, null, null) on conflict (id) do nothing;
  insert into public.dossier_entries (id, owner_type, owner_id, type, title, category_id, section_id, tags, sources, status)
  values ('fa3df746-41cf-52fd-aa4f-764dfb812fee', 'country', 'GBR', 'text', 'Exécution de Charles Ier', v_cat, '07c63a45-e242-56b1-b6d1-012668db5115', '{}', '[{"label": "Univ. de Warwick — Regicide : le 30 janvier 1649", "url": "https://warwick.ac.uk/news/knowledge-centre-archive/arts/history/regicide/"}, {"label": "The National Archives (UK) — The trial of Charles I", "url": "https://blog.nationalarchives.gov.uk/trial-charles-i"}, {"label": "London Museum — Why Charles I was executed", "url": "https://londonmuseum.org.uk/collections/london-stories/why-charles-i-was-executed"}]'::jsonb, 'published')
  on conflict (id) do nothing;
  insert into public.timeline_event_fiches (entry_id, event_id) values ('fa3df746-41cf-52fd-aa4f-764dfb812fee', '8374f6da-8126-5cfb-8e7b-92d41ef72da5') on conflict (entry_id) do nothing;
  insert into public.timeline_placements (frise_entry_id, event_id, side, category_id)
  values ('c230905a-dc59-567c-ae1b-7755c0b56cf7', '8374f6da-8126-5cfb-8e7b-92d41ef72da5', 'up', (select id from public.timeline_categories where name = 'Révolte, révolution, coup d''État' limit 1))
  on conflict (frise_entry_id, event_id) do nothing;
  insert into public.timeline_events (id, title, date_year, date_month, date_day, date_circa, date_end_year, date_end_month, date_end_day) values ('14f640ff-eab5-5254-9ba9-c22879d2c023', 'Glorieuse Révolution : la couronne offerte à Guillaume et Marie (Déclaration des droits)', 1689, 2, 13, false, null, null, null) on conflict (id) do nothing;
  insert into public.dossier_entries (id, owner_type, owner_id, type, title, category_id, section_id, tags, sources, status)
  values ('89393b30-29d2-50e0-bebb-4f11b7b0af06', 'country', 'GBR', 'text', 'Glorieuse Révolution : la couronne offerte à Guillaume et Marie (Déclaration des droits)', v_cat, '07c63a45-e242-56b1-b6d1-012668db5115', '{}', '[{"label": "The National Archives (UK) — James II and the Declaration of Rights", "url": "https://www.nationalarchives.gov.uk/explore-the-collection/stories/declaration-of-rights/"}, {"label": "UK Parliament (Living Heritage) — Bill of Rights", "url": "https://webtest.parliament.uk/about/living-heritage/evolutionofparliament/parliamentaryauthority/revolution/overview/billofrights"}, {"label": "Universalis — Révolutions anglaises (repères chronologiques)", "url": "https://www.universalis.fr/encyclopedie/revolutions-anglaises-reperes-chronologiques/"}]'::jsonb, 'published')
  on conflict (id) do nothing;
  insert into public.timeline_event_fiches (entry_id, event_id) values ('89393b30-29d2-50e0-bebb-4f11b7b0af06', '14f640ff-eab5-5254-9ba9-c22879d2c023') on conflict (entry_id) do nothing;
  insert into public.timeline_placements (frise_entry_id, event_id, side, category_id)
  values ('c230905a-dc59-567c-ae1b-7755c0b56cf7', '14f640ff-eab5-5254-9ba9-c22879d2c023', 'down', (select id from public.timeline_categories where name = 'Élection et changement de régime' limit 1))
  on conflict (frise_entry_id, event_id) do nothing;
  insert into public.timeline_events (id, title, date_year, date_month, date_day, date_circa, date_end_year, date_end_month, date_end_day) values ('0add5f28-a709-5fb6-a905-bf159c5ad331', 'Acte d''Union : naissance du royaume de Grande-Bretagne', 1707, 5, 1, false, null, null, null) on conflict (id) do nothing;
  insert into public.dossier_entries (id, owner_type, owner_id, type, title, category_id, section_id, tags, sources, status)
  values ('91ebb533-17cd-53e3-b004-499cb14789ce', 'country', 'GBR', 'text', 'Acte d''Union : naissance du royaume de Grande-Bretagne', v_cat, '07c63a45-e242-56b1-b6d1-012668db5115', '{}', '[{"label": "UK Parliament (Living Heritage) — Act of Union 1707", "url": "https://webtest.parliament.uk/about/living-heritage/evolutionofparliament/legislativescrutiny/act-of-union-1707"}, {"label": "UK Parliament (Living Heritage) — Act of Union 1707 : dates clés", "url": "https://webtest.parliament.uk/about/living-heritage/evolutionofparliament/legislativescrutiny/act-of-union-1707/key-dates"}, {"label": "CLIO — L''Angleterre : chronologie (périodes et dates clés)", "url": "https://www.clio.fr/CHRONOLOGIE/pdf/pdf_chronologie_langleterre.pdf"}]'::jsonb, 'published')
  on conflict (id) do nothing;
  insert into public.timeline_event_fiches (entry_id, event_id) values ('91ebb533-17cd-53e3-b004-499cb14789ce', '0add5f28-a709-5fb6-a905-bf159c5ad331') on conflict (entry_id) do nothing;
  insert into public.timeline_placements (frise_entry_id, event_id, side, category_id)
  values ('c230905a-dc59-567c-ae1b-7755c0b56cf7', '0add5f28-a709-5fb6-a905-bf159c5ad331', 'up', (select id from public.timeline_categories where name = 'Fondation d''un État ou d''une institution' limit 1))
  on conflict (frise_entry_id, event_id) do nothing;
  insert into public.timeline_events (id, title, date_year, date_month, date_day, date_circa, date_end_year, date_end_month, date_end_day) values ('2df82a9e-a640-5c44-bdc3-5a65bb7fecb7', 'Union avec l''Irlande : Royaume-Uni de Grande-Bretagne et d''Irlande', 1801, 1, 1, false, null, null, null) on conflict (id) do nothing;
  insert into public.dossier_entries (id, owner_type, owner_id, type, title, category_id, section_id, tags, sources, status)
  values ('006804f7-b29a-54da-b534-1d4d63aa3167', 'country', 'GBR', 'text', 'Union avec l''Irlande : Royaume-Uni de Grande-Bretagne et d''Irlande', v_cat, '94bf8847-611c-5b63-84fd-b1f603b08968', '{}', '[{"label": "legislation.gov.uk — Act of Union (Ireland) 1800", "url": "https://www.legislation.gov.uk/aip/Geo3/40/38/contents"}, {"label": "EBSCO Research Starters — Act of Union (1800)", "url": "https://ebsco.com/research-starters/history/act-union-1800"}, {"label": "Encyclopedia.com — Act of Union", "url": "https://encyclopedia.com/history/modern-europe/british-and-irish-history/acts-union"}]'::jsonb, 'published')
  on conflict (id) do nothing;
  insert into public.timeline_event_fiches (entry_id, event_id) values ('006804f7-b29a-54da-b534-1d4d63aa3167', '2df82a9e-a640-5c44-bdc3-5a65bb7fecb7') on conflict (entry_id) do nothing;
  insert into public.timeline_placements (frise_entry_id, event_id, side, category_id)
  values ('c230905a-dc59-567c-ae1b-7755c0b56cf7', '2df82a9e-a640-5c44-bdc3-5a65bb7fecb7', 'down', (select id from public.timeline_categories where name = 'Fondation d''un État ou d''une institution' limit 1))
  on conflict (frise_entry_id, event_id) do nothing;
  insert into public.timeline_events (id, title, date_year, date_month, date_day, date_circa, date_end_year, date_end_month, date_end_day) values ('e590da86-2020-517a-9654-a4d160750e56', 'Grande loi de réforme électorale (Great Reform Act)', 1832, 6, 7, false, null, null, null) on conflict (id) do nothing;
  insert into public.dossier_entries (id, owner_type, owner_id, type, title, category_id, section_id, tags, sources, status)
  values ('74946f77-eaa0-5efb-8105-64e9845e5585', 'country', 'GBR', 'text', 'Grande loi de réforme électorale (Great Reform Act)', v_cat, '94bf8847-611c-5b63-84fd-b1f603b08968', '{}', '[{"label": "Hansard (Parlement) — Chambre des Lords, 7 juin 1832 (sanction royale)", "url": "https://api.parliament.uk/historic-hansard/lords/1832/jun/07/minutes"}, {"label": "Open University (OpenLearn) — Parliamentary reform", "url": "https://www.open.edu/openlearn/history-the-arts/national-identity-britain-and-ireland-17801840/content-section-4"}, {"label": "The National Archives (UK) — Spotlight on the Great Reform Act", "url": "https://www.nationalarchives.gov.uk/education/teaching-resources/spotlight-on-the-great-reform-act/"}]'::jsonb, 'published')
  on conflict (id) do nothing;
  insert into public.timeline_event_fiches (entry_id, event_id) values ('74946f77-eaa0-5efb-8105-64e9845e5585', 'e590da86-2020-517a-9654-a4d160750e56') on conflict (entry_id) do nothing;
  insert into public.timeline_placements (frise_entry_id, event_id, side, category_id)
  values ('c230905a-dc59-567c-ae1b-7755c0b56cf7', 'e590da86-2020-517a-9654-a4d160750e56', 'up', (select id from public.timeline_categories where name = 'Loi, réforme, constitution' limit 1))
  on conflict (frise_entry_id, event_id) do nothing;
  insert into public.timeline_events (id, title, date_year, date_month, date_day, date_circa, date_end_year, date_end_month, date_end_day) values ('fb6931f1-2495-55fd-9fd9-9862dacafd27', 'Le Royaume-Uni entre en guerre contre l''Allemagne', 1914, 8, 4, false, null, null, null) on conflict (id) do nothing;
  insert into public.dossier_entries (id, owner_type, owner_id, type, title, category_id, section_id, tags, sources, status)
  values ('1c98710d-0a11-5791-939e-d71b651530c1', 'country', 'GBR', 'text', 'Le Royaume-Uni entre en guerre contre l''Allemagne', v_cat, 'c7287f56-a7e2-5144-9b75-0da429dd03e6', '{}', '[{"label": "The National Archives (UK) — Britain and the First World War", "url": "https://www.nationalarchives.gov.uk/europe/britain/"}, {"label": "Univ. du Wisconsin (bibliothèques) — Great Britain and WWI", "url": "https://exhibits.library.wisc.edu/wwi/great-britain-and-wwi"}, {"label": "National Army Museum — 4 août 1914", "url": "https://ww1.nam.ac.uk/?p=80"}]'::jsonb, 'published')
  on conflict (id) do nothing;
  insert into public.timeline_event_fiches (entry_id, event_id) values ('1c98710d-0a11-5791-939e-d71b651530c1', 'fb6931f1-2495-55fd-9fd9-9862dacafd27') on conflict (entry_id) do nothing;
  insert into public.timeline_placements (frise_entry_id, event_id, side, category_id)
  values ('c230905a-dc59-567c-ae1b-7755c0b56cf7', 'fb6931f1-2495-55fd-9fd9-9862dacafd27', 'down', (select id from public.timeline_categories where name = 'Guerre et bataille' limit 1))
  on conflict (frise_entry_id, event_id) do nothing;
  insert into public.timeline_events (id, title, date_year, date_month, date_day, date_circa, date_end_year, date_end_month, date_end_day) values ('d90d775b-6e48-5a7f-8560-f87ec169415f', 'Victoire travailliste aux élections (Attlee)', 1945, 7, 5, false, null, null, null) on conflict (id) do nothing;
  insert into public.dossier_entries (id, owner_type, owner_id, type, title, category_id, section_id, tags, sources, status)
  values ('c39924f1-4835-585b-9c4a-4b945a29d37b', 'country', 'GBR', 'text', 'Victoire travailliste aux élections (Attlee)', v_cat, 'c7287f56-a7e2-5144-9b75-0da429dd03e6', '{}', '[{"label": "K. Laybourn (Univ. de Huddersfield), The Historian — England Arise: the general election of 1945", "url": "https://history.org.uk/files/download/21925/1574352827/England_Arise.pdf"}, {"label": "National WWII Museum — Britain Moves Leftward: the July 1945 election", "url": "https://www.nationalww2museum.org/war/articles/britain-moves-leftward-labour-party-and-july-1945-election"}, {"label": "EBSCO Research Starters — Labour Party forms Britain''s majority government", "url": "https://ebsco.com/research-starters/politics-and-government/labour-party-forms-britains-majority-government"}]'::jsonb, 'published')
  on conflict (id) do nothing;
  insert into public.timeline_event_fiches (entry_id, event_id) values ('c39924f1-4835-585b-9c4a-4b945a29d37b', 'd90d775b-6e48-5a7f-8560-f87ec169415f') on conflict (entry_id) do nothing;
  insert into public.timeline_placements (frise_entry_id, event_id, side, category_id)
  values ('c230905a-dc59-567c-ae1b-7755c0b56cf7', 'd90d775b-6e48-5a7f-8560-f87ec169415f', 'up', (select id from public.timeline_categories where name = 'Élection et changement de régime' limit 1))
  on conflict (frise_entry_id, event_id) do nothing;
  insert into public.timeline_events (id, title, date_year, date_month, date_day, date_circa, date_end_year, date_end_month, date_end_day) values ('3c339c3e-c5b4-50d5-90f4-deb3732ddb7d', 'Adhésion à la Communauté économique européenne', 1973, 1, 1, false, null, null, null) on conflict (id) do nothing;
  insert into public.dossier_entries (id, owner_type, owner_id, type, title, category_id, section_id, tags, sources, status)
  values ('a52feff0-bab4-5b57-adc1-364fe9fb0ead', 'country', 'GBR', 'text', 'Adhésion à la Communauté économique européenne', v_cat, 'c7287f56-a7e2-5144-9b75-0da429dd03e6', '{}', '[{"label": "Bodleian Libraries (Univ. d''Oxford) — 40 years ago: Britain joins the EEC", "url": "https://blogs.bodleian.ox.ac.uk/archivesandmanuscripts/2013/01/14/40-years-ago-britain-joins-the-eec/"}, {"label": "Institut universitaire européen (EUI) — 1973 Enlargement, research guide", "url": "https://www.eui.eu/Documents/Research/HistoricalArchivesofEU/Research-Guides/Research-Guides-1973-Enlargement.pdf"}, {"label": "UK Parliament (Living Heritage) — Europe and trade", "url": "https://webtest.parliament.uk/about/living-heritage/transformingsociety/tradeindustry/importexport/overview/europe"}]'::jsonb, 'published')
  on conflict (id) do nothing;
  insert into public.timeline_event_fiches (entry_id, event_id) values ('a52feff0-bab4-5b57-adc1-364fe9fb0ead', '3c339c3e-c5b4-50d5-90f4-deb3732ddb7d') on conflict (entry_id) do nothing;
  insert into public.timeline_placements (frise_entry_id, event_id, side, category_id)
  values ('c230905a-dc59-567c-ae1b-7755c0b56cf7', '3c339c3e-c5b4-50d5-90f4-deb3732ddb7d', 'down', (select id from public.timeline_categories where name = 'Traité et accord' limit 1))
  on conflict (frise_entry_id, event_id) do nothing;
  insert into public.timeline_events (id, title, date_year, date_month, date_day, date_circa, date_end_year, date_end_month, date_end_day) values ('1c28efce-83fc-517f-b178-d8a6aec4d97a', 'Référendum sur le Brexit', 2016, 6, 23, false, null, null, null) on conflict (id) do nothing;
  insert into public.dossier_entries (id, owner_type, owner_id, type, title, category_id, section_id, tags, sources, status)
  values ('34085d28-9257-5635-80b1-67e4e3ad27b0', 'country', 'GBR', 'text', 'Référendum sur le Brexit', v_cat, 'c7287f56-a7e2-5144-9b75-0da429dd03e6', '{}', '[{"label": "Univ. de Louisville (bibliothèque de droit) — Brexit", "url": "https://library.louisville.edu/law/uk/brexit"}, {"label": "bpb — 31. Januar 2020 : Großbritannien verlässt die EU", "url": "https://www.bpb.de/kurz-knapp/hintergrund-aktuell/558735/31-januar-2020-brexit-grossbritannien-verlaesst-die-eu/"}]'::jsonb, 'published')
  on conflict (id) do nothing;
  insert into public.timeline_event_fiches (entry_id, event_id) values ('34085d28-9257-5635-80b1-67e4e3ad27b0', '1c28efce-83fc-517f-b178-d8a6aec4d97a') on conflict (entry_id) do nothing;
  insert into public.timeline_placements (frise_entry_id, event_id, side, category_id)
  values ('c230905a-dc59-567c-ae1b-7755c0b56cf7', '1c28efce-83fc-517f-b178-d8a6aec4d97a', 'up', (select id from public.timeline_categories where name = 'Élection et changement de régime' limit 1))
  on conflict (frise_entry_id, event_id) do nothing;
  insert into public.timeline_events (id, title, date_year, date_month, date_day, date_circa, date_end_year, date_end_month, date_end_day) values ('7f4bfc69-401b-5f30-b69d-a1571165a744', 'Sortie effective du Royaume-Uni de l''Union européenne', 2020, 1, 31, false, null, null, null) on conflict (id) do nothing;
  insert into public.dossier_entries (id, owner_type, owner_id, type, title, category_id, section_id, tags, sources, status)
  values ('c9cca2a2-0fcb-5454-8bda-0b3f703531a9', 'country', 'GBR', 'text', 'Sortie effective du Royaume-Uni de l''Union européenne', v_cat, 'c7287f56-a7e2-5144-9b75-0da429dd03e6', '{}', '[{"label": "Conseil de l''UE / Commission européenne — Brexit : UK leaves EU after 47 years", "url": "https://ec.europa.eu/newsroom/councileu/redirection/item/663312"}, {"label": "Univ. de Louisville (bibliothèque de droit) — Brexit", "url": "https://library.louisville.edu/law/uk/brexit"}, {"label": "bpb — 31. Januar 2020 : Großbritannien verlässt die EU", "url": "https://www.bpb.de/kurz-knapp/hintergrund-aktuell/558735/31-januar-2020-brexit-grossbritannien-verlaesst-die-eu/"}]'::jsonb, 'published')
  on conflict (id) do nothing;
  insert into public.timeline_event_fiches (entry_id, event_id) values ('c9cca2a2-0fcb-5454-8bda-0b3f703531a9', '7f4bfc69-401b-5f30-b69d-a1571165a744') on conflict (entry_id) do nothing;
  insert into public.timeline_placements (frise_entry_id, event_id, side, category_id)
  values ('c230905a-dc59-567c-ae1b-7755c0b56cf7', '7f4bfc69-401b-5f30-b69d-a1571165a744', 'down', (select id from public.timeline_categories where name = 'Traité et accord' limit 1))
  on conflict (frise_entry_id, event_id) do nothing;
  if (select count(*) from public.dossier_sections where period_frise_id = 'c230905a-dc59-567c-ae1b-7755c0b56cf7') <> 7
     or (select count(*) from public.timeline_events where id = any(array['b02cb052-e518-53c8-864c-4576edec6962', '3b07b77b-4e41-55a6-8da2-69220e43843b', 'f40dcd69-9c86-5a0b-99dc-d84089cb339b', '53e9ffb5-868b-59d1-8412-3db2fe267f56', '8374f6da-8126-5cfb-8e7b-92d41ef72da5', '14f640ff-eab5-5254-9ba9-c22879d2c023', '0add5f28-a709-5fb6-a905-bf159c5ad331', '2df82a9e-a640-5c44-bdc3-5a65bb7fecb7', 'e590da86-2020-517a-9654-a4d160750e56', 'fb6931f1-2495-55fd-9fd9-9862dacafd27', 'd90d775b-6e48-5a7f-8560-f87ec169415f', '3c339c3e-c5b4-50d5-90f4-deb3732ddb7d', '1c28efce-83fc-517f-b178-d8a6aec4d97a', '7f4bfc69-401b-5f30-b69d-a1571165a744']::uuid[])) <> 14
     or (select count(*) from public.timeline_event_fiches where event_id = any(array['b02cb052-e518-53c8-864c-4576edec6962', '3b07b77b-4e41-55a6-8da2-69220e43843b', 'f40dcd69-9c86-5a0b-99dc-d84089cb339b', '53e9ffb5-868b-59d1-8412-3db2fe267f56', '8374f6da-8126-5cfb-8e7b-92d41ef72da5', '14f640ff-eab5-5254-9ba9-c22879d2c023', '0add5f28-a709-5fb6-a905-bf159c5ad331', '2df82a9e-a640-5c44-bdc3-5a65bb7fecb7', 'e590da86-2020-517a-9654-a4d160750e56', 'fb6931f1-2495-55fd-9fd9-9862dacafd27', 'd90d775b-6e48-5a7f-8560-f87ec169415f', '3c339c3e-c5b4-50d5-90f4-deb3732ddb7d', '1c28efce-83fc-517f-b178-d8a6aec4d97a', '7f4bfc69-401b-5f30-b69d-a1571165a744']::uuid[])) <> 14
     or (select count(*) from public.timeline_placements where frise_entry_id = 'c230905a-dc59-567c-ae1b-7755c0b56cf7') <> 14 then
    raise exception 'Nombre de périodes, d''événements, de fiches ou de placements inattendu : tout est annulé.';
  end if;
end $$;
