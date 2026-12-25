-- ============================================================
-- Atlas Géopolitique — frises_v8 (Allemagne, époque moderne : 10 événements sourcés)
--
-- Demande de Martin (2026-12-25) : terminer la frise de l'Allemagne (suite : époque moderne, 1495→1806).
-- CRÉATION seulement (aucune suppression) : 10 événements = un point sur la frise + une fiche (titre, date et sources, sans texte) rangée dans sa période.
-- Chaque date a au moins 2 sources dont une universitaire : voir docs/sources/frises.md. Années seules sauf mention contraire (« circa » = approximatif).
-- Les couleurs sont lues par leur nom dans timeline_categories ; si un nom manque, le script s'arrête sans rien écrire.
-- Prérequis : frises_v4 exécuté. Idempotent. Exécuté par Claude via le connecteur Supabase (décision de Martin, 2026-11-02).
-- Retour arrière : supprimer les points (et leurs fiches) concernés dans l'appli.
-- ============================================================
do $$
declare
  v_cat uuid := '428a2e75-c8e3-51a1-b12a-bfe7a4018659';
begin
  if (select count(*) from public.dossier_sections where owner_id = 'DEU' and id = any(array['0ad31f38-6995-5f9b-abf3-d4316c7a03ad', '355b9ad1-d2ce-5859-99ea-1ed28fd9b42c', '69cc671f-061d-52c8-98d6-d64004abcec7', 'cb4e05e7-211e-5bf4-b7b0-e7962a511e3f']::uuid[])) <> 4
     or (select count(*) from public.dossier_entries where owner_id = 'DEU' and type = 'frise' and id = any(array['634ddf8a-2f14-5810-bddc-f638d2fc887e']::uuid[])) <> 1 then
    raise exception 'Période ou frise de l''Allemagne (frises_v4) introuvable : rien n''a été fait.';
  end if;
  if (select count(distinct name) from public.timeline_categories where name in ('Guerre et bataille', 'Loi, réforme, constitution', 'Religion, idées et culture', 'Révolte, révolution, coup d''État', 'Traité et accord')) <> 5 then
    raise exception 'Une catégorie de couleur est introuvable dans timeline_categories : rien n''a été fait.';
  end if;
  insert into public.timeline_events (id, title, date_year, date_month, date_day, date_circa, date_end_year, date_end_month, date_end_day) values ('338fe990-145e-5eed-af9e-f0df058221c6', 'Luther publie les 95 thèses', 1517, 10, 31, false, null, null, null) on conflict (id) do nothing;
  insert into public.dossier_entries (id, owner_type, owner_id, type, title, category_id, section_id, tags, sources, status)
  values ('88fb1deb-0e2a-5bb5-985f-1190962ae83e', 'country', 'DEU', 'text', 'Luther publie les 95 thèses', v_cat, '355b9ad1-d2ce-5859-99ea-1ed28fd9b42c', '{}', '[{"label": "A. Gotthard (Prof., Univ. Erlangen) pour la bpb — Stationen der deutschen Reformationsgeschichte", "url": "https://www.bpb.de/themen/zeit-kulturgeschichte/reformation/234691/stationen-der-deutschen-reformationsgeschichte/"}, {"label": "Landeszentrale für politische Bildung Rheinland-Pfalz — Luther et la diète de Worms", "url": "https://www.lpb.rlp.de/fileadmin/files/downloads/Faust/BzL_Luther.pdf"}, {"label": "bpb, Zeittafel de la Réforme (1517, 1521, 1525, 1530)", "url": "https://www.bpb.de/shop/zeitschriften/izpb/info-aktuell/253824/zeittafel/"}]'::jsonb, 'published')
  on conflict (id) do nothing;
  insert into public.timeline_event_fiches (entry_id, event_id) values ('88fb1deb-0e2a-5bb5-985f-1190962ae83e', '338fe990-145e-5eed-af9e-f0df058221c6') on conflict (entry_id) do nothing;
  insert into public.timeline_placements (frise_entry_id, event_id, side, category_id)
  values ('634ddf8a-2f14-5810-bddc-f638d2fc887e', '338fe990-145e-5eed-af9e-f0df058221c6', 'up', (select id from public.timeline_categories where name = 'Religion, idées et culture' limit 1))
  on conflict (frise_entry_id, event_id) do nothing;
  insert into public.timeline_events (id, title, date_year, date_month, date_day, date_circa, date_end_year, date_end_month, date_end_day) values ('a967de04-b0ad-5687-9b4c-3d65691c482f', 'Luther devant la diète de Worms', 1521, null, null, false, null, null, null) on conflict (id) do nothing;
  insert into public.dossier_entries (id, owner_type, owner_id, type, title, category_id, section_id, tags, sources, status)
  values ('954fcb9d-1a99-5a6f-8473-6469d5fa2220', 'country', 'DEU', 'text', 'Luther devant la diète de Worms', v_cat, '355b9ad1-d2ce-5859-99ea-1ed28fd9b42c', '{}', '[{"label": "A. Gotthard (Univ. Erlangen) pour la bpb — Schlaglicht 1521 : Luther et Charles Quint à Worms", "url": "https://www.bpb.de/themen/zeit-kulturgeschichte/reformation/235570/schlaglicht-1521-luther-und-karl-v-in-worms/"}, {"label": "Univ. de l''Oregon (D. Luebke) — chronologie impériale (1521, diète de Worms)", "url": "https://pages.uoregon.edu/dluebke/Reformations441/441ImperialChronology.html"}, {"label": "Landeszentrale für politische Bildung Rheinland-Pfalz — Luther et la diète de Worms", "url": "https://www.lpb.rlp.de/fileadmin/files/downloads/Faust/BzL_Luther.pdf"}]'::jsonb, 'published')
  on conflict (id) do nothing;
  insert into public.timeline_event_fiches (entry_id, event_id) values ('954fcb9d-1a99-5a6f-8473-6469d5fa2220', 'a967de04-b0ad-5687-9b4c-3d65691c482f') on conflict (entry_id) do nothing;
  insert into public.timeline_placements (frise_entry_id, event_id, side, category_id)
  values ('634ddf8a-2f14-5810-bddc-f638d2fc887e', 'a967de04-b0ad-5687-9b4c-3d65691c482f', 'down', (select id from public.timeline_categories where name = 'Religion, idées et culture' limit 1))
  on conflict (frise_entry_id, event_id) do nothing;
  insert into public.timeline_events (id, title, date_year, date_month, date_day, date_circa, date_end_year, date_end_month, date_end_day) values ('8177878e-c0e7-52e3-8324-a88bd5cd22fd', 'Confession d''Augsbourg', 1530, null, null, false, null, null, null) on conflict (id) do nothing;
  insert into public.dossier_entries (id, owner_type, owner_id, type, title, category_id, section_id, tags, sources, status)
  values ('2ed687f7-4275-5341-9167-c107777eef11', 'country', 'DEU', 'text', 'Confession d''Augsbourg', v_cat, '355b9ad1-d2ce-5859-99ea-1ed28fd9b42c', '{}', '[{"label": "bpb, Zeittafel de la Réforme (1517, 1521, 1525, 1530)", "url": "https://www.bpb.de/shop/zeitschriften/izpb/info-aktuell/253824/zeittafel/"}, {"label": "A. Gotthard (Prof., Univ. Erlangen) pour la bpb — Stationen der deutschen Reformationsgeschichte", "url": "https://www.bpb.de/themen/zeit-kulturgeschichte/reformation/234691/stationen-der-deutschen-reformationsgeschichte/"}]'::jsonb, 'published')
  on conflict (id) do nothing;
  insert into public.timeline_event_fiches (entry_id, event_id) values ('2ed687f7-4275-5341-9167-c107777eef11', '8177878e-c0e7-52e3-8324-a88bd5cd22fd') on conflict (entry_id) do nothing;
  insert into public.timeline_placements (frise_entry_id, event_id, side, category_id)
  values ('634ddf8a-2f14-5810-bddc-f638d2fc887e', '8177878e-c0e7-52e3-8324-a88bd5cd22fd', 'up', (select id from public.timeline_categories where name = 'Religion, idées et culture' limit 1))
  on conflict (frise_entry_id, event_id) do nothing;
  insert into public.timeline_events (id, title, date_year, date_month, date_day, date_circa, date_end_year, date_end_month, date_end_day) values ('a21d9c04-e7f5-58a6-8992-e7c8ffdf51e0', 'Paix d''Augsbourg', 1555, null, null, false, null, null, null) on conflict (id) do nothing;
  insert into public.dossier_entries (id, owner_type, owner_id, type, title, category_id, section_id, tags, sources, status)
  values ('efcf70af-208b-5587-9aa9-71d2877b7cf0', 'country', 'DEU', 'text', 'Paix d''Augsbourg', v_cat, '355b9ad1-d2ce-5859-99ea-1ed28fd9b42c', '{}', '[{"label": "A. Gotthard (Univ. Erlangen) pour la bpb — Schlaglicht 1555 : la première paix de religion", "url": "https://www.bpb.de/geschichte/deutsche-geschichte/reformation/235579/schlaglicht-1555-der-erste-religionsfrieden"}, {"label": "A. Gotthard (Prof., Univ. Erlangen) pour la bpb — Stationen der deutschen Reformationsgeschichte", "url": "https://www.bpb.de/themen/zeit-kulturgeschichte/reformation/234691/stationen-der-deutschen-reformationsgeschichte/"}]'::jsonb, 'published')
  on conflict (id) do nothing;
  insert into public.timeline_event_fiches (entry_id, event_id) values ('efcf70af-208b-5587-9aa9-71d2877b7cf0', 'a21d9c04-e7f5-58a6-8992-e7c8ffdf51e0') on conflict (entry_id) do nothing;
  insert into public.timeline_placements (frise_entry_id, event_id, side, category_id)
  values ('634ddf8a-2f14-5810-bddc-f638d2fc887e', 'a21d9c04-e7f5-58a6-8992-e7c8ffdf51e0', 'down', (select id from public.timeline_categories where name = 'Traité et accord' limit 1))
  on conflict (frise_entry_id, event_id) do nothing;
  insert into public.timeline_events (id, title, date_year, date_month, date_day, date_circa, date_end_year, date_end_month, date_end_day) values ('dcc57160-a718-523a-8d89-db51bfd7db59', 'Défenestration de Prague : début de la guerre de Trente Ans', 1618, 5, 23, false, null, null, null) on conflict (id) do nothing;
  insert into public.dossier_entries (id, owner_type, owner_id, type, title, category_id, section_id, tags, sources, status)
  values ('270f546c-f43f-52f7-a4d5-fb376fe3a4c2', 'country', 'DEU', 'text', 'Défenestration de Prague : début de la guerre de Trente Ans', v_cat, 'cb4e05e7-211e-5bf4-b7b0-e7962a511e3f', '{}', '[{"label": "Univ. d''Innsbruck (R. Rebitsch) — Prager Fenstersturz, 23 mai 1618", "url": "https://www.uibk.ac.at/de/newsroom/2018/mordversuch-mit-verheerenden-folgen/"}, {"label": "Univ. Masaryk (Brno) — Der Dreißigjährige Krieg 1618-48 (cours)", "url": "https://is.muni.cz/el/phil/jaro2008/NJI_08/um/5045961/5433939/Der_dreissigjahrige_Krieg.pdf?lang=cs"}, {"label": "bpb / APuZ — Zeittafel : Wegmarken des Dreißigjährigen Krieges", "url": "https://www.bpb.de/shop/zeitschriften/apuz/272899/zeittafel-wegmarken-des-dreissigjaehrigen-krieges/"}]'::jsonb, 'published')
  on conflict (id) do nothing;
  insert into public.timeline_event_fiches (entry_id, event_id) values ('270f546c-f43f-52f7-a4d5-fb376fe3a4c2', 'dcc57160-a718-523a-8d89-db51bfd7db59') on conflict (entry_id) do nothing;
  insert into public.timeline_placements (frise_entry_id, event_id, side, category_id)
  values ('634ddf8a-2f14-5810-bddc-f638d2fc887e', 'dcc57160-a718-523a-8d89-db51bfd7db59', 'up', (select id from public.timeline_categories where name = 'Révolte, révolution, coup d''État' limit 1))
  on conflict (frise_entry_id, event_id) do nothing;
  insert into public.timeline_events (id, title, date_year, date_month, date_day, date_circa, date_end_year, date_end_month, date_end_day) values ('0519c947-88da-52e2-9a06-f3206660cd4f', 'Paix de Westphalie', 1648, null, null, false, null, null, null) on conflict (id) do nothing;
  insert into public.dossier_entries (id, owner_type, owner_id, type, title, category_id, section_id, tags, sources, status)
  values ('fcae2c8b-6ecb-55ed-9ce4-127d8eb3a780', 'country', 'DEU', 'text', 'Paix de Westphalie', v_cat, '0ad31f38-6995-5f9b-abf3-d4316c7a03ad', '{}', '[{"label": "H. Duchhardt (Univ. Mayence), APuZ 30-31/2018 — Der Westfälische Friede, das Reich und Europa", "url": "https://www.bpb.de/system/files/dokument_pdf/APuZ_2018-30-31_online.pdf"}, {"label": "Bundeskanzleramt (Autriche) — 1648, la paix de Westphalie", "url": "https://www.bundeskanzleramt.gv.at/bundeskanzleramt/besuchen-sie-uns/gang-der-geschichte/1648.html"}, {"label": "bpb / APuZ — Zeittafel : Wegmarken des Dreißigjährigen Krieges", "url": "https://www.bpb.de/shop/zeitschriften/apuz/272899/zeittafel-wegmarken-des-dreissigjaehrigen-krieges/"}]'::jsonb, 'published')
  on conflict (id) do nothing;
  insert into public.timeline_event_fiches (entry_id, event_id) values ('fcae2c8b-6ecb-55ed-9ce4-127d8eb3a780', '0519c947-88da-52e2-9a06-f3206660cd4f') on conflict (entry_id) do nothing;
  insert into public.timeline_placements (frise_entry_id, event_id, side, category_id)
  values ('634ddf8a-2f14-5810-bddc-f638d2fc887e', '0519c947-88da-52e2-9a06-f3206660cd4f', 'down', (select id from public.timeline_categories where name = 'Traité et accord' limit 1))
  on conflict (frise_entry_id, event_id) do nothing;
  insert into public.timeline_events (id, title, date_year, date_month, date_day, date_circa, date_end_year, date_end_month, date_end_day) values ('ab77365d-4f37-56a2-887e-be299f164444', 'Délivrance de Vienne assiégée par les Ottomans', 1683, 9, 12, false, null, null, null) on conflict (id) do nothing;
  insert into public.dossier_entries (id, owner_type, owner_id, type, title, category_id, section_id, tags, sources, status)
  values ('d2c5f925-c1bb-5978-ba47-136b72cd1eff', 'country', 'DEU', 'text', 'Délivrance de Vienne assiégée par les Ottomans', v_cat, '0ad31f38-6995-5f9b-abf3-d4316c7a03ad', '{}', '[{"label": "Univ. Masaryk (Brno) — Österreich und Deutschland 1648-1780 (cours)", "url": "https://is.muni.cz/el/phil/jaro2005/NJI_08/um/Osterreich_und_Deutschland_1648-1780.doc"}, {"label": "Wien Geschichte Wiki — Frühe Neuzeit (délivrance de Vienne, 12 sept. 1683)", "url": "https://www.geschichtewiki.wien.gv.at/Neuzeit"}]'::jsonb, 'published')
  on conflict (id) do nothing;
  insert into public.timeline_event_fiches (entry_id, event_id) values ('d2c5f925-c1bb-5978-ba47-136b72cd1eff', 'ab77365d-4f37-56a2-887e-be299f164444') on conflict (entry_id) do nothing;
  insert into public.timeline_placements (frise_entry_id, event_id, side, category_id)
  values ('634ddf8a-2f14-5810-bddc-f638d2fc887e', 'ab77365d-4f37-56a2-887e-be299f164444', 'up', (select id from public.timeline_categories where name = 'Guerre et bataille' limit 1))
  on conflict (frise_entry_id, event_id) do nothing;
  insert into public.timeline_events (id, title, date_year, date_month, date_day, date_circa, date_end_year, date_end_month, date_end_day) values ('6489d39b-0af8-5102-8361-72d4a16f4fcc', 'Frédéric II envahit la Silésie', 1740, 12, 16, false, null, null, null) on conflict (id) do nothing;
  insert into public.dossier_entries (id, owner_type, owner_id, type, title, category_id, section_id, tags, sources, status)
  values ('d4e3f5bd-6cf9-5490-8e91-6036154076f8', 'country', 'DEU', 'text', 'Frédéric II envahit la Silésie', v_cat, '0ad31f38-6995-5f9b-abf3-d4316c7a03ad', '{}', '[{"label": "Univ. Marie Curie-Skłodowska (Lublin) — Deutscher Dualismus (1740, 1756-1763)", "url": "https://kampus.umcs.pl/pluginfile.php/1061679/mod_resource/content/1/Deutscher%20Dualismus.pdf"}, {"label": "Edugroup (Autriche) — Maria Theresia : étapes de sa vie", "url": "https://www.edugroup.at/fileadmin/DAM/schuleat/Dateien/300_Jahre_Maria_Theresia_-_Ihre_wichtigsten_Lebensetappen.pdf"}, {"label": "DHM (LeMO) — 1763 : la fin de la guerre de Sept Ans", "url": "https://www.dhm.de/lemo/rueckblick/1763-das-ende-des-siebenjaehrigen-krieges.html"}]'::jsonb, 'published')
  on conflict (id) do nothing;
  insert into public.timeline_event_fiches (entry_id, event_id) values ('d4e3f5bd-6cf9-5490-8e91-6036154076f8', '6489d39b-0af8-5102-8361-72d4a16f4fcc') on conflict (entry_id) do nothing;
  insert into public.timeline_placements (frise_entry_id, event_id, side, category_id)
  values ('634ddf8a-2f14-5810-bddc-f638d2fc887e', '6489d39b-0af8-5102-8361-72d4a16f4fcc', 'down', (select id from public.timeline_categories where name = 'Guerre et bataille' limit 1))
  on conflict (frise_entry_id, event_id) do nothing;
  insert into public.timeline_events (id, title, date_year, date_month, date_day, date_circa, date_end_year, date_end_month, date_end_day) values ('e35b185c-3690-5ab6-8a0c-84a8c59a901d', 'Paix de Hubertusburg', 1763, 2, 15, false, null, null, null) on conflict (id) do nothing;
  insert into public.dossier_entries (id, owner_type, owner_id, type, title, category_id, section_id, tags, sources, status)
  values ('6a88a4f9-2fd4-57bb-99d1-57f49593aefb', 'country', 'DEU', 'text', 'Paix de Hubertusburg', v_cat, '69cc671f-061d-52c8-98d6-d64004abcec7', '{}', '[{"label": "DHM (LeMO) — 1763 : la fin de la guerre de Sept Ans", "url": "https://www.dhm.de/lemo/rueckblick/1763-das-ende-des-siebenjaehrigen-krieges.html"}, {"label": "M. Füssel (Prof., Univ. de Göttingen), Der Siebenjährige Krieg 1756-1763 (Beck)", "url": "https://content.e-bookshelf.de/media/reading/L-18160862-8ba4cdbdca.pdf"}, {"label": "Wien Geschichte Wiki — Friede von Hubertusburg (15 février 1763)", "url": "https://www.geschichtewiki.wien.gv.at/Friede_von_Hubertusburg"}, {"label": "Univ. Marie Curie-Skłodowska (Lublin) — Deutscher Dualismus (1740, 1756-1763)", "url": "https://kampus.umcs.pl/pluginfile.php/1061679/mod_resource/content/1/Deutscher%20Dualismus.pdf"}]'::jsonb, 'published')
  on conflict (id) do nothing;
  insert into public.timeline_event_fiches (entry_id, event_id) values ('6a88a4f9-2fd4-57bb-99d1-57f49593aefb', 'e35b185c-3690-5ab6-8a0c-84a8c59a901d') on conflict (entry_id) do nothing;
  insert into public.timeline_placements (frise_entry_id, event_id, side, category_id)
  values ('634ddf8a-2f14-5810-bddc-f638d2fc887e', 'e35b185c-3690-5ab6-8a0c-84a8c59a901d', 'up', (select id from public.timeline_categories where name = 'Traité et accord' limit 1))
  on conflict (frise_entry_id, event_id) do nothing;
  insert into public.timeline_events (id, title, date_year, date_month, date_day, date_circa, date_end_year, date_end_month, date_end_day) values ('b9e565da-9d1b-5d36-828a-4180ff12fc6e', 'Recès d''Empire (Reichsdeputationshauptschluss)', 1803, 2, 25, false, null, null, null) on conflict (id) do nothing;
  insert into public.dossier_entries (id, owner_type, owner_id, type, title, category_id, section_id, tags, sources, status)
  values ('09d35aff-1149-52f1-93d4-1d7696dcf1f5', 'country', 'DEU', 'text', 'Recès d''Empire (Reichsdeputationshauptschluss)', v_cat, '69cc671f-061d-52c8-98d6-d64004abcec7', '{}', '[{"label": "B. M. Kremer, Das Ende der Reichskirche — la sécularisation de 1803 (BLB Karlsruhe)", "url": "https://regionalia.blb-karlsruhe.de/files/22888/BLB_Kremer_Saekularisation_1803.pdf"}, {"label": "J. Haller, Die Epochen der deutschen Geschichte (Univ. Paderborn, numérisé), chap. « Auflösung des Reiches »", "url": "https://digital.ub.uni-paderborn.de/download/pdf/7311629.pdf"}]'::jsonb, 'published')
  on conflict (id) do nothing;
  insert into public.timeline_event_fiches (entry_id, event_id) values ('09d35aff-1149-52f1-93d4-1d7696dcf1f5', 'b9e565da-9d1b-5d36-828a-4180ff12fc6e') on conflict (entry_id) do nothing;
  insert into public.timeline_placements (frise_entry_id, event_id, side, category_id)
  values ('634ddf8a-2f14-5810-bddc-f638d2fc887e', 'b9e565da-9d1b-5d36-828a-4180ff12fc6e', 'down', (select id from public.timeline_categories where name = 'Loi, réforme, constitution' limit 1))
  on conflict (frise_entry_id, event_id) do nothing;

  if (select count(*) from public.timeline_events where id = any(array['338fe990-145e-5eed-af9e-f0df058221c6', 'a967de04-b0ad-5687-9b4c-3d65691c482f', '8177878e-c0e7-52e3-8324-a88bd5cd22fd', 'a21d9c04-e7f5-58a6-8992-e7c8ffdf51e0', 'dcc57160-a718-523a-8d89-db51bfd7db59', '0519c947-88da-52e2-9a06-f3206660cd4f', 'ab77365d-4f37-56a2-887e-be299f164444', '6489d39b-0af8-5102-8361-72d4a16f4fcc', 'e35b185c-3690-5ab6-8a0c-84a8c59a901d', 'b9e565da-9d1b-5d36-828a-4180ff12fc6e']::uuid[])) <> 10
     or (select count(*) from public.timeline_event_fiches where event_id = any(array['338fe990-145e-5eed-af9e-f0df058221c6', 'a967de04-b0ad-5687-9b4c-3d65691c482f', '8177878e-c0e7-52e3-8324-a88bd5cd22fd', 'a21d9c04-e7f5-58a6-8992-e7c8ffdf51e0', 'dcc57160-a718-523a-8d89-db51bfd7db59', '0519c947-88da-52e2-9a06-f3206660cd4f', 'ab77365d-4f37-56a2-887e-be299f164444', '6489d39b-0af8-5102-8361-72d4a16f4fcc', 'e35b185c-3690-5ab6-8a0c-84a8c59a901d', 'b9e565da-9d1b-5d36-828a-4180ff12fc6e']::uuid[])) <> 10
     or (select count(*) from public.timeline_placements where event_id = any(array['338fe990-145e-5eed-af9e-f0df058221c6', 'a967de04-b0ad-5687-9b4c-3d65691c482f', '8177878e-c0e7-52e3-8324-a88bd5cd22fd', 'a21d9c04-e7f5-58a6-8992-e7c8ffdf51e0', 'dcc57160-a718-523a-8d89-db51bfd7db59', '0519c947-88da-52e2-9a06-f3206660cd4f', 'ab77365d-4f37-56a2-887e-be299f164444', '6489d39b-0af8-5102-8361-72d4a16f4fcc', 'e35b185c-3690-5ab6-8a0c-84a8c59a901d', 'b9e565da-9d1b-5d36-828a-4180ff12fc6e']::uuid[])) <> 10 then
    raise exception 'Nombre d''événements, de fiches ou de placements inattendu : tout est annulé.';
  end if;
end $$;
