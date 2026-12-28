-- Test de acces_v3 : à exécuter APRÈS la migration, dans UNE seule requête ; tout est annulé à la fin (raise exception).
do $test$
declare
  out text[] := '{}'; a uuid := gen_random_uuid(); b uuid := gen_random_uuid(); c uuid := gen_random_uuid();
  admin_id constant uuid := '96d2f891-6b9e-4967-89ed-18f83270ef28'; rid uuid; v text; q timestamptz; ok boolean; n int;
  amr_ok text := json_build_object('sub', null, 'role','authenticated','amr', json_build_array(json_build_object('method','otp','timestamp', extract(epoch from now())::bigint)))::text;
begin
  -- inscriptions
  insert into auth.users (id, instance_id, aud, role, email, encrypted_password, raw_user_meta_data, created_at, updated_at) values
    (a,'00000000-0000-0000-0000-000000000000','authenticated','authenticated','a@t.test','x','{"username":"Alice_01"}',now(),now());
  out := array_append(out, '1 inscription avec nom : '||(select username||' / '||role from public.profiles where id=a));
  begin
    insert into auth.users (id, instance_id, aud, role, email, encrypted_password, raw_user_meta_data, created_at, updated_at) values
      (b,'00000000-0000-0000-0000-000000000000','authenticated','authenticated','b@t.test','x','{"username":"alice_01"}',now(),now());
    out := array_append(out, '2 NOM PRIS ACCEPTÉ (anormal)');
  exception when others then out := array_append(out, '2 nom déjà pris (autre casse) refusé : '||sqlerrm); end;
  begin
    insert into auth.users (id, instance_id, aud, role, email, encrypted_password, raw_user_meta_data, created_at, updated_at) values
      (b,'00000000-0000-0000-0000-000000000000','authenticated','authenticated','b@t.test','x','{"username":"a b"}',now(),now());
    out := array_append(out, '3 NOM INVALIDE ACCEPTÉ (anormal)');
  exception when others then out := array_append(out, '3 nom invalide refusé : '||sqlerrm); end;
  insert into auth.users (id, instance_id, aud, role, email, encrypted_password, created_at, updated_at) values
    (c,'00000000-0000-0000-0000-000000000000','authenticated','authenticated','Alice_01@autre.test','x',now(),now());
  out := array_append(out, '4 sans nom : dérivé du mail = '||(select username from public.profiles where id=c));
  out := array_append(out, '5 nom_disponible(alice_01)='||public.nom_disponible('alice_01')||' (attendu false) ; (zoé)='||public.nom_disponible('zoé')||' (false) ; (libre_42)='||public.nom_disponible('libre_42')||' (true)');

  -- le compte a (lecteur) : nom non modifiable, mail_verified non falsifiable
  perform set_config('request.jwt.claims', json_build_object('sub', a, 'role','authenticated')::text, true);
  set local role authenticated;
  begin update public.profiles set username='Autre' where id=a; out := array_append(out, '6 CHANGEMENT DE NOM ACCEPTÉ (anormal)');
  exception when others then out := array_append(out, '6 changement de nom refusé'); end;
  update public.profiles set email_verified_at = now() where id=a;
  select email_verified_at is null into ok from public.profiles where id=a;
  out := array_append(out, '7 auto-confirmation directe ignorée : '||ok||' (attendu true)');
  begin perform public.demander_contributeur('svp'); out := array_append(out, '8 DEMANDE SANS MAIL CONFIRMÉ ACCEPTÉE (anormal)');
  exception when others then out := array_append(out, '8 demande sans mail confirmé refusée : '||sqlerrm); end;
  begin perform public.confirmer_mon_email(); out := array_append(out, '9 CONFIRMATION SANS CODE ACCEPTÉE (anormal)');
  exception when others then out := array_append(out, '9 confirmation sans preuve refusée : '||sqlerrm); end;
  -- avec une session issue d'un code
  perform set_config('request.jwt.claims', replace(amr_ok, 'null', '"'||a||'"'), true);
  q := public.confirmer_mon_email();
  out := array_append(out, '10 confirmation avec preuve : '||(q is not null));
  rid := public.demander_contributeur('Je connais bien le sujet');
  out := array_append(out, '11 demande créée : '||(rid is not null));
  begin perform public.demander_contributeur('encore'); out := array_append(out, '12 DOUBLE DEMANDE ACCEPTÉE (anormal)');
  exception when others then out := array_append(out, '12 double demande refusée'); end;
  begin perform public.traiter_demande_contributeur(rid, true); out := array_append(out, '13 LECTEUR ACCEPTE SA DEMANDE (anormal)');
  exception when others then out := array_append(out, '13 un lecteur ne peut pas traiter : refusé'); end;
  select count(*) into n from public.demandes_contributeur; out := array_append(out, '14 le lecteur voit '||n||' demande(s) (attendu 1)');
  reset role;

  -- l'admin traite
  perform set_config('request.jwt.claims', json_build_object('sub', admin_id, 'role','authenticated')::text, true);
  set local role authenticated;
  perform public.traiter_demande_contributeur(rid, true);
  select role into v from public.profiles where id=a;
  out := array_append(out, '15 après acceptation, rôle = '||v||' (attendu contributor)');
  select count(*) into n from public.role_changes where user_id=a; out := array_append(out, '16 changement noté dans role_changes : '||n);
  begin perform public.email_de_identifiant('Alice_01'); out := array_append(out, '17 EMAIL_DE_IDENTIFIANT APPELABLE PAR UN COMPTE (anormal)');
  exception when others then out := array_append(out, '17 email_de_identifiant refusée aux comptes : OK'); end;
  reset role;
  set local role service_role;
  out := array_append(out, '18 service_role retrouve le mail : '||coalesce(public.email_de_identifiant('alice_01'), 'NON'));
  reset role;

  raise exception E'TESTS acces_v3 (annulés)\n%', array_to_string(out, E'\n');
end
$test$;
