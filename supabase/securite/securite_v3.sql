-- securite_v3 (2026-12-30) — prérequis : acces_v3 (fonction serveur « connexion »).
-- Limite les essais de connexion répétés. N'enregistre que des empreintes (ni nom, ni mail, ni adresse lisible),
-- effacées au bout d'une heure. Table et fonction réservées à la fonction serveur.
-- Retour arrière : drop function public.tentative_permise(text, text, text); drop table public.tentatives_connexion;
create table if not exists public.tentatives_connexion (
  qui text not null,      -- empreinte action + identifiant
  origine text not null,  -- empreinte de l'adresse réseau
  quand timestamptz not null default now()
);
create index if not exists tentatives_connexion_quand on public.tentatives_connexion (quand);
alter table public.tentatives_connexion enable row level security;
revoke all on public.tentatives_connexion from anon, authenticated;

create or replace function public.tentative_permise(p_action text, p_identifiant text, p_origine text)
returns boolean language plpgsql security definer set search_path = public as $$
declare
  v_qui text := md5(p_action || ':' || lower(p_identifiant));
  v_origine text := md5(coalesce(p_origine, ''));
  v_max int := case when p_action = 'oubli' then 5 else 10 end;
begin
  delete from tentatives_connexion where quand < now() - interval '1 hour';
  -- même personne depuis le même endroit, puis même endroit, puis même compte visé (15, 15 et 60 minutes)
  if (select count(*) from tentatives_connexion where qui = v_qui and origine = v_origine and quand > now() - interval '15 minutes') >= v_max
     or (select count(*) from tentatives_connexion where origine = v_origine and quand > now() - interval '15 minutes') >= 30
     or (select count(*) from tentatives_connexion where qui = v_qui) >= 50 then
    return false;
  end if;
  insert into tentatives_connexion (qui, origine) values (v_qui, v_origine);
  return true;
end $$;
revoke execute on function public.tentative_permise(text, text, text) from public, anon, authenticated;
grant execute on function public.tentative_permise(text, text, text) to service_role;
