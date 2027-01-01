-- Suppression complète d'un compte CONTRIBUTEUR (avec accord, favoris, proposition en attente, contenu signé).
-- À exécuter dans UNE seule requête ; tout est annulé à la fin (raise exception). Ne touche à aucun vrai compte.
do $test$
declare
  out text[] := '{}'; a uuid := gen_random_uuid(); n int; j jsonb; e0 uuid; neuf uuid := gen_random_uuid(); ok boolean;
  autres0 int; autres1 int; fiches0 int; fiches1 int; r record; reste int := 0;
begin
  select count(*) into autres0 from auth.users;
  insert into auth.users (id, instance_id, aud, role, email, encrypted_password, raw_user_meta_data, created_at, updated_at) values
    (a,'00000000-0000-0000-0000-000000000000','authenticated','authenticated','essai-suppression@example.invalid','x','{"username":"essai_suppr","conditions":"2026-12-28-v1"}',now(),now());
  update public.profiles set role = 'contributor' where id = a;
  select id into e0 from public.dossier_entries where status is distinct from 'pending' limit 1;
  update public.dossier_entries set created_by = a where id = e0;          -- ancien contenu signé par ce compte
  select count(*) into fiches0 from public.dossier_entries;

  perform set_config('request.jwt.claims', json_build_object('sub', a, 'role','authenticated')::text, true);
  set local role authenticated;
  insert into public.favorite_boards (user_id, data) values (a, '{}');
  insert into public.dossier_entries (id, section_id, category_id, owner_type, owner_id, type, title)
    select neuf, section_id, category_id, owner_type, owner_id, type, 'Essai suppression' from public.dossier_entries where id = e0;
  reset role;
  select count(*) into n from public.contributions where author = a; out := array_append(out, '1 proposition en attente : '||n||' (attendu 1)');
  select count(*) into n from public.favorite_boards where user_id = a; out := array_append(out, '2 favoris : '||n||' (attendu 1)');
  select count(*) into n from public.consentements where user_id = a; out := array_append(out, '3 accord : '||n||' (attendu 1)');

  set local role authenticated;
  j := public.supprimer_mon_compte();
  reset role;
  out := array_append(out, '4 suppression : '||j::text);
  select (select count(*) from auth.users where id = a) + (select count(*) from public.profiles where id = a)
       + (select count(*) from public.favorite_boards where user_id = a) + (select count(*) from public.consentements where user_id = a) into n;
  out := array_append(out, '5 compte, profil, favoris, accord restants : '||n||' (attendu 0)');
  -- toutes les tables, toutes les colonnes (textes et historiques compris)
  for r in select tablename t from pg_tables where schemaname = 'public' loop
    execute format('select count(*) from public.%I x where strpos(x::text, $1) > 0', r.t) into n using a::text;
    if n > 0 then reste := reste + n; out := array_append(out, '  TRACE dans '||r.t||' : '||n); end if;
  end loop;
  out := array_append(out, '6 identifiant encore présent quelque part : '||reste||' (attendu 0)');
  select created_by is null into ok from public.dossier_entries where id = e0; out := array_append(out, '7 contenu signé gardé sans nom : '||coalesce(ok::text,'DISPARU'));
  select count(*) into fiches1 from public.dossier_entries; out := array_append(out, '8 fiches avant/après : '||fiches0||' / '||fiches1||' (attendu +1 : la proposition reste à relire, sans nom)');
  select count(*) into autres1 from auth.users; out := array_append(out, '9 autres comptes avant/après : '||autres0||' / '||autres1);
  raise exception E'RÉSULTATS (annulé)\n%', array_to_string(out, E'\n');
end $test$;
