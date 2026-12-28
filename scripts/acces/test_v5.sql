-- Test de acces_v5 : à exécuter APRÈS la migration, dans UNE seule requête ; tout est annulé à la fin (raise exception).
do $test$
declare
  out text[] := '{}'; a uuid := gen_random_uuid(); n int; j jsonb; rid uuid; t1 uuid; t2 uuid; ok boolean;
begin
  insert into auth.users (id, instance_id, aud, role, email, encrypted_password, raw_user_meta_data, created_at, updated_at) values
    (a,'00000000-0000-0000-0000-000000000000','authenticated','authenticated','v5@t.test','x','{"username":"Test_V5"}',now(),now());
  -- deux lignes de contenu « signées » par ce compte (annulé à la fin)
  select id into t1 from public.site_sources limit 1;
  select id into t2 from public.dossier_entries limit 1;
  update public.site_sources set created_by = a where id = t1;
  update public.dossier_entries set created_by = a where id = t2;
  out := array_append(out, '1 contenu signé : '||(select count(*) from public.site_sources where created_by=a)||' + '||(select count(*) from public.dossier_entries where created_by=a));

  perform set_config('request.jwt.claims', json_build_object('sub', a, 'role','authenticated')::text, true);
  set local role authenticated;
  perform public.enregistrer_consentement('2026-12-28-v1');
  perform public.enregistrer_consentement('2026-12-28-v1');
  select count(*) into n from public.consentements; out := array_append(out, '2 consentement enregistré 1 seule fois : '||n||' (attendu 1)');
  begin perform public.enregistrer_consentement('  '); out := array_append(out, '3 VERSION VIDE ACCEPTÉE (anormal)');
  exception when others then out := array_append(out, '3 version vide refusée'); end;
  rid := public.demander_retrait('contribution','fiche X','Information fausse et sourcée nulle part.');
  out := array_append(out, '4 demande de retrait créée : '||(rid is not null));
  begin perform public.demander_retrait('contribution','x','court'); out := array_append(out, '5 MOTIF TROP COURT ACCEPTÉ (anormal)');
  exception when others then out := array_append(out, '5 motif trop court refusé'); end;
  begin perform public.traiter_demande_retrait(rid, true, 'ok'); out := array_append(out, '6 NON-ADMIN TRAITE UNE DEMANDE (anormal)');
  exception when others then out := array_append(out, '6 non-admin ne peut pas traiter : refusé'); end;
  begin perform * from public.colonnes_auteur(); out := array_append(out, '7 colonnes_auteur ACCESSIBLE AU PUBLIC (anormal)');
  exception when others then out := array_append(out, '7 colonnes_auteur interdite aux comptes : refusé'); end;
  j := public.exporter_mes_donnees();
  out := array_append(out, '8 export : email='||(j->>'email')||' ; contributions='||(j->'contributions_par_table')::text||' ; consent='||jsonb_array_length(j->'consentements'));
  j := public.supprimer_mon_compte();
  out := array_append(out, '9 suppression : '||j::text);
  reset role;
  select count(*) into n from public.profiles where id=a; out := array_append(out, '10 profil restant : '||n||' (attendu 0)');
  select count(*) into n from auth.users where id=a; out := array_append(out, '11 compte auth restant : '||n||' (attendu 0)');
  select count(*) into n from public.consentements where user_id=a; out := array_append(out, '12 consentements restants : '||n||' (attendu 0)');
  select (created_by is null) into ok from public.site_sources where id=t1; out := array_append(out, '13 site_sources anonymisé : '||ok);
  select (created_by is null) into ok from public.dossier_entries where id=t2; out := array_append(out, '14 dossier_entries anonymisé : '||ok);
  select (user_id is null and statut='en_attente') into ok from public.demandes_retrait where id=rid; out := array_append(out, '15 demande de retrait gardée, sans lien avec la personne : '||ok);
  raise exception E'RÉSULTATS (annulé)\n%', array_to_string(out, E'\n');
end $test$;
