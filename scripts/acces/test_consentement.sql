-- Test de securite_v8 : à exécuter APRÈS la migration, dans UNE seule requête ; tout est annulé à la fin (raise exception).
do $test$
declare
  out text[] := '{}'; u1 uuid := gen_random_uuid(); u2 uuid := gen_random_uuid(); u3 uuid := gen_random_uuid(); n int; r text;
begin
  insert into auth.users (id, email, raw_user_meta_data) values
    (u1, 'essai1@example.invalid', '{"username":"essai_v8_a","conditions":"2026-12-28-v1"}'),
    (u2, 'essai2@example.invalid', '{"username":"essai_v8_b"}'),
    (u3, 'essai3@example.invalid', '{"username":"essai_v8_c","conditions":"<b>n''importe quoi</b>"}');
  select count(*) into n from public.profiles where id in (u1,u2,u3) and role = 'reader'; out := array_append(out, '1 profils lecteurs créés : '||n||' (attendu 3)');
  select count(*) into n from public.consentements where user_id = u1; out := array_append(out, '2 accord enregistré par le formulaire : '||n||' (attendu 1)');
  select count(*) into n from public.consentements where user_id in (u2,u3); out := array_append(out, '3 accord inventé : '||n||' (attendu 0)');
  update public.profiles set role = 'contributor' where id = u1;
  select role into r from public.profiles where id = u1; out := array_append(out, '4 avec accord : '||r||' (attendu contributor)');
  begin update public.profiles set role = 'contributor' where id = u2; out := array_append(out, '5 PROMU SANS ACCORD (anormal)');
  exception when raise_exception then out := array_append(out, '5 sans accord : refusé ('||sqlerrm||')'); end;
  insert into public.consentements (user_id, version) values (u2, 'essai');
  update public.profiles set role = 'contributor' where id = u2; out := array_append(out, '6 accord donné ensuite : accepté');
  delete from public.consentements where user_id = u2;
  update public.profiles set role = 'reader' where id = u2; out := array_append(out, '7 baisse de droits sans accord : acceptée');
  raise exception 'RESULTAT (annulé) %', array_to_string(out, E'\n');
end $test$;
