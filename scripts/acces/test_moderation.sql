-- Test de acces_v1 (à lancer APRÈS la migration, dans la MÊME transaction : tout est annulé à la fin par une exception « TESTS ... »).
-- Faux rôles : on change temporairement le rôle de comptes existants (annulé aussi). Résultat = texte de l'exception finale.
do $test$
declare
  a constant uuid := '96d2f891-6b9e-4967-89ed-18f83270ef28';  -- administrateur
  m constant uuid := '7b325adf-3431-4243-b1b4-8a5cd91bc07c';  -- sera modérateur le temps du test
  r constant uuid := '342adf87-fe6a-4eab-9270-ee0ee65ea7e4';  -- lecteur
  c constant uuid := 'f081f053-5d25-4fe4-8683-16446cdfcd57';  -- contributeur
  out text[] := '{}'; n int; v text; eid uuid; eid2 uuid; eid3 uuid; sec uuid; cat uuid; cid uuid; cid2 uuid; ok boolean;
begin
  update public.profiles set role = 'moderator' where id = m;
  select section_id, category_id into sec, cat from public.dossier_entries where owner_id = 'FRA' and type = 'text' limit 1;
  select id into eid2 from public.dossier_entries where owner_id = 'FRA' and type = 'text' and body_html is not null order by id limit 1;
  select id into eid3 from public.dossier_entries where owner_id = 'FRA' and type = 'text' and body_html is not null and id <> eid2 order by id limit 1;

  -- ===== contributeur =====
  perform set_config('request.jwt.claims', json_build_object('sub', c, 'role', 'authenticated')::text, true);
  set local role authenticated;
  insert into public.dossier_entries (section_id, category_id, owner_type, owner_id, type, title, body_html, created_by)
    values (sec, cat, 'country', 'FRA', 'text', 'TEST nouveau texte', '<p>x</p>', c) returning id into eid;
  select validation into v from public.dossier_entries where id = eid;
  out := array_append(out, ('1 ajout contributeur -> validation=' || v || ' (attendu pending)'));
  select count(*) into n from public.journal_modifications where statut = 'en_attente' and author = c;
  out := array_append(out, ('1b lignes de journal en attente=' || n || ' (attendu 1)'));

  update public.dossier_entries set title = 'TEST modif' where id = eid2;
  select title = 'TEST modif' into ok from public.dossier_entries where id = eid2;
  out := array_append(out, ('2 modif d''une ligne validée appliquée directement ? ' || ok || ' (attendu false)'));
  update public.dossier_entries set title = 'TEST modif 2' where id = eid2;
  select count(distinct contribution_id) into n from public.journal_modifications where table_name = 'dossier_entries' and action = 'modification' and author = c;
  out := array_append(out, ('2b modifs du même texte regroupées dans ' || n || ' contribution(s) (attendu 1)'));

  begin update public.dossier_entries set section_id = (select id from public.dossier_sections where id <> sec limit 1) where id = eid2; out := array_append(out, '3 déplacement par contributeur AUTORISÉ (anormal)');
  exception when others then out := array_append(out, ('3 déplacement refusé : ' || left(sqlerrm, 50))); end;
  delete from public.dossier_entries where id = eid3;
  select count(*) into n from public.dossier_entries where id = eid3;
  out := array_append(out, ('4 suppression : la ligne existe encore=' || n || ' (attendu 1)'));
  begin insert into public.dossier_sections (category_id, owner_type, owner_id, title) values (cat, 'country', 'FRA', 'TEST'); out := array_append(out, '5 section créée par contributeur (anormal)');
  exception when others then out := array_append(out, ('5 création de section refusée : ' || left(sqlerrm, 40))); end;
  select count(*) into n from public.journal_modifications; out := array_append(out, ('6 le contributeur voit ' || n || ' lignes de journal (que les siennes)'));
  begin perform public.valider_contribution(gen_random_uuid()); out := array_append(out, '7 contributeur peut valider (anormal)');
  exception when others then out := array_append(out, ('7 validation par contributeur refusée')); end;
  select id into cid from public.contributions where author = c and root_key = eid::text;
  reset role;

  -- ===== lecteur =====
  perform set_config('request.jwt.claims', json_build_object('sub', r, 'role', 'authenticated')::text, true);
  set local role authenticated;
  select count(*) into n from public.dossier_entries where id = eid; out := array_append(out, ('8 lecteur voit le texte en attente=' || n || ' (attendu 0)'));
  select count(*) into n from public.journal_modifications; out := array_append(out, ('8b lecteur voit ' || n || ' lignes de journal (attendu 0)'));
  select title into v from public.dossier_entries where id = eid2; out := array_append(out, ('8c lecteur voit le titre ancien : ' || (v <> 'TEST modif' and v <> 'TEST modif 2')));
  reset role;

  -- ===== modérateur =====
  perform set_config('request.jwt.claims', json_build_object('sub', m, 'role', 'authenticated')::text, true);
  set local role authenticated;
  select count(*) into n from public.dossier_entries where id = eid; out := array_append(out, ('9 modérateur voit le texte en attente=' || n || ' (attendu 1)'));
  begin insert into public.dossier_sections (category_id, owner_type, owner_id, title) values (cat, 'country', 'FRA', 'TEST'); out := array_append(out, '10 section créée par modérateur (anormal)');
  exception when others then out := array_append(out, '10 création de section par modérateur refusée'); end;
  begin update public.dossier_entries set section_id = (select id from public.dossier_sections where id <> sec limit 1) where id = eid2; out := array_append(out, '10b déplacement par modérateur autorisé (anormal)');
  exception when others then out := array_append(out, '10b déplacement par modérateur refusé'); end;
  select count(*) into n from public.contributions where status = 'en_attente'; out := array_append(out, ('11 contributions en attente=' || n));
  perform public.valider_contribution(cid);
  perform public.valider_contribution((select id from public.contributions where author = c and root_key = eid2::text));
  perform public.valider_contribution((select id from public.contributions where author = c and root_key = eid3::text));
  select validation into v from public.dossier_entries where id = eid; out := array_append(out, ('12 après validation du nouveau texte : ' || v || ' (attendu validated)'));
  select title into v from public.dossier_entries where id = eid2; out := array_append(out, ('12b modification appliquée : ' || coalesce(v,'?') || ' (attendu TEST modif 2)'));
  select count(*) into n from public.dossier_entries where id = eid3; out := array_append(out, ('12c suppression validée : lignes=' || n || ' (attendu 0)'));
  reset role;

  -- ===== lecteur après validation =====
  perform set_config('request.jwt.claims', json_build_object('sub', r, 'role', 'authenticated')::text, true);
  set local role authenticated;
  select count(*) into n from public.dossier_entries where id = eid; out := array_append(out, ('13 lecteur voit le texte validé=' || n || ' (attendu 1)'));
  reset role;

  -- ===== administrateur =====
  perform set_config('request.jwt.claims', json_build_object('sub', a, 'role', 'authenticated')::text, true);
  set local role authenticated;
  insert into public.dossier_sections (category_id, owner_type, owner_id, title) values (cat, 'country', 'FRA', 'TEST admin');
  out := array_append(out, '14 admin crée une section : OK');
  update public.dossier_entries set title = 'TEST admin' where id = eid;
  select count(*) into n from public.journal_modifications where author = a; out := array_append(out, ('15 journal admin=' || n || ' lignes appliquées'));
  begin delete from public.journal_modifications; out := array_append(out, '16 journal effaçable (anormal)'); exception when others then out := array_append(out, '16 journal non effaçable : OK'); end;
  select count(*) into n from public.journal_modifications; out := array_append(out, ('16b lignes restantes=' || n));
  reset role;

  raise exception E'TESTS acces_v1 (annulés)\n%', array_to_string(out, E'\n');
end
$test$;
