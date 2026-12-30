-- securite_v4 (2026-12-30) — prérequis : securite_v3. Limite par compte visé resserrée (20 essais par quart d'heure,
-- quelle que soit l'adresse) : l'essai de v3 a montré que des adresses changeantes passaient trop facilement.
-- Retour arrière : rejouer la fonction de securite_v3.
create or replace function public.tentative_permise(p_action text, p_identifiant text, p_origine text)
returns boolean language plpgsql security definer set search_path = public as $$
declare
  v_qui text := md5(p_action || ':' || lower(p_identifiant));
  v_origine text := md5(coalesce(p_origine, ''));
  v_max int := case when p_action = 'oubli' then 5 else 10 end;
begin
  delete from tentatives_connexion where quand < now() - interval '1 hour';
  -- même personne depuis le même endroit, puis même endroit, puis même compte visé (sur 15 minutes)
  if (select count(*) from tentatives_connexion where qui = v_qui and origine = v_origine and quand > now() - interval '15 minutes') >= v_max
     or (select count(*) from tentatives_connexion where origine = v_origine and quand > now() - interval '15 minutes') >= 30
     or (select count(*) from tentatives_connexion where qui = v_qui and quand > now() - interval '15 minutes') >= v_max * 2 then
    return false;
  end if;
  insert into tentatives_connexion (qui, origine) values (v_qui, v_origine);
  return true;
end $$;
