-- Test de securite_v7 : à exécuter APRÈS la migration, dans UNE seule requête ; tout est annulé à la fin (raise exception).
do $test$
declare
  out text[] := '{}'; a uuid; l uuid; n int; ref text; rid uuid; i int;
begin
  select id into a from public.profiles where role = 'admin' limit 1;
  select id into l from public.profiles where role <> 'admin' limit 1;
  delete from public.tentatives_connexion; -- annulé à la fin
  perform set_config('request.jwt.claims', '{"role":"anon"}', true);
  perform set_config('request.headers', '{"x-forwarded-for":"192.0.2.1, 10.0.0.1"}', true);
  set local role anon;
  ref := public.signaler('erreur', 'France › Histoire', 'La date indiquée est fausse.', '', '', false);
  out := array_append(out, '1 visiteur : signalement reçu, référence de '||length(ref)||' caractères (attendu 8)');
  begin select count(*) into n from public.signalements; out := array_append(out, '2 LECTURE PAR UN VISITEUR (anormal)');
  exception when others then out := array_append(out, '2 lecture par un visiteur : refusée'); end;
  begin insert into public.signalements (type, emplacement, message) values ('erreur','xx','direct, sans la fonction'); out := array_append(out, '3 ÉCRITURE DIRECTE (anormal)');
  exception when others then out := array_append(out, '3 écriture directe : refusée'); end;
  begin perform public.signaler('illicite', 'France', 'Contenu illicite sans déclaration.', '', '', false); out := array_append(out, '4 ILLICITE SANS BONNE FOI (anormal)');
  exception when others then out := array_append(out, '4 illicite sans bonne foi : refusé'); end;
  begin perform public.signaler('erreur', 'France', 'court', '', '', false); out := array_append(out, '5 TROP COURT (anormal)');
  exception when others then out := array_append(out, '5 message trop court : refusé'); end;
  begin perform public.signaler('erreur', 'France', 'Message assez long.', '', 'a@b.fr?bcc=c@d.fr', false); out := array_append(out, '6 E-MAIL PIÉGÉ (anormal)');
  exception when others then out := array_append(out, '6 e-mail piégé : refusé'); end;
  begin perform public.traiter_signalement(gen_random_uuid(), true, ''); out := array_append(out, '7 VISITEUR TRAITE (anormal)');
  exception when insufficient_privilege then out := array_append(out, '7 visiteur ne peut pas traiter : refusé'); end;
  begin perform public.effacer_contacts_signalements(); out := array_append(out, '8 VISITEUR EFFACE (anormal)');
  exception when insufficient_privilege then out := array_append(out, '8 effacement automatique hors de portée du public'); end;
  i := 1;
  begin loop perform public.signaler('autre', 'France', 'Message numéro '||i||' assez long.', 'Nom', 'a@b.fr', false); i := i + 1; exit when i > 40; end loop;
  exception when others then null; end;
  out := array_append(out, '9 envois acceptés avant blocage pour une même adresse : '||i||' (attendu 10)');
  reset role;
  if l is not null then
    perform set_config('request.jwt.claims', json_build_object('sub', l, 'role', 'authenticated')::text, true); set local role authenticated;
    select count(*) into n from public.signalements; out := array_append(out, '10 vus par un compte ordinaire : '||n||' (attendu 0)');
    begin perform public.traiter_signalement(gen_random_uuid(), true, ''); out := array_append(out, '11 COMPTE ORDINAIRE TRAITE (anormal)');
    exception when insufficient_privilege then out := array_append(out, '11 compte ordinaire ne peut pas traiter : refusé'); end;
    reset role;
  end if;
  perform set_config('request.jwt.claims', json_build_object('sub', a, 'role', 'authenticated')::text, true);
  perform set_config('request.headers', '{"x-forwarded-for":"192.0.2.2"}', true); set local role authenticated;
  perform public.signaler('illicite', 'Allemagne', 'Contenu à retirer, voici pourquoi.', 'Nom', 'a@b.fr', true);
  select id into rid from public.signalements where emplacement = 'Allemagne' order by created_at desc limit 1;
  perform public.traiter_signalement(rid, true, 'retiré'); 
  begin perform public.traiter_signalement(rid, false, ''); out := array_append(out, '12 TRAITÉ DEUX FOIS (anormal)');
  exception when others then out := array_append(out, '12 administrateur : traité une fois, pas deux'); end;
  reset role;
  update public.signalements set decided_at = now() - interval '13 months' where id = rid;
  perform public.effacer_contacts_signalements();
  select count(*) into n from public.signalements where id = rid and email is null and nom is null and statut = 'retenu'; out := array_append(out, '13 nom et e-mail effacés après un an : '||n||' (attendu 1)');
  raise exception E'RÉSULTATS\n%', array_to_string(out, E'\n');
end $test$;
