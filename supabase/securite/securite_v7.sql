-- securite_v7 (2026-12-31) — prérequis : securite_v4 (compteur `tentative_permise`), acces_v6.
-- Bouton « Signaler » : n'importe quel visiteur, même sans compte, signale une erreur ou un contenu à retirer.
-- Écriture par la seule fonction `signaler` (contrôlée et limitée) ; lecture et traitement : administrateurs.
-- Le compte de la personne n'est PAS enregistré ; nom et e-mail sont facultatifs et effacés un an après la décision.
-- Non destructif, rejouable. Retour arrière : select cron.unschedule('signalements_contacts');
--   drop function public.signaler(text,text,text,text,text,boolean), public.traiter_signalement(uuid,boolean,text),
--   public.effacer_contacts_signalements(); drop table public.signalements;
create table if not exists public.signalements (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('erreur','illicite','image','autre')),
  emplacement text not null check (length(emplacement) between 2 and 500),
  message text not null check (length(message) between 10 and 3000),
  nom text check (nom is null or length(nom) <= 120),
  email text check (email is null or (length(email) <= 254 and email ~ '^[^@\s<>"?&]+@[^@\s<>"?&]+\.[^@\s<>"?&]+$')),
  bonne_foi boolean not null default false,
  statut text not null default 'en_attente' check (statut in ('en_attente','retenu','ecarte')),
  decision text check (decision is null or length(decision) <= 2000),
  created_at timestamptz not null default now(),
  decided_by uuid references auth.users(id) on delete set null,
  decided_at timestamptz
);
create index if not exists signalements_en_attente on public.signalements (created_at) where statut = 'en_attente';
create index if not exists signalements_decided_by on public.signalements (decided_by);
alter table public.signalements enable row level security;
revoke all on public.signalements from anon, authenticated;
grant select on public.signalements to authenticated;
drop policy if exists signalements_lecture on public.signalements;
create policy signalements_lecture on public.signalements for select to authenticated using ((select public.has_role('admin')));

create or replace function public.signaler(p_type text, p_emplacement text, p_message text, p_nom text, p_email text, p_bonne_foi boolean)
returns text language plpgsql security definer set search_path to 'public' as $$
declare
  h json := nullif(current_setting('request.headers', true), '')::json;
  v_origine text := coalesce(h->>'cf-connecting-ip', split_part(h->>'x-forwarded-for', ',', 1), '');
  rid uuid;
begin
  -- Un visiteur pourrait envoyer des milliers de messages : compteur par adresse réseau (empreinte gardée une heure),
  -- plafond commun, et liste d'attente bornée pour que la base ne puisse pas être remplie.
  if not public.tentative_permise('signalement', 'tous', v_origine)
     or (select count(*) from public.signalements where statut = 'en_attente') >= 1000 then
    raise exception 'Trop de signalements envoyés. Réessayez dans un quart d''heure.' using errcode = 'P0001';
  end if;
  if p_type = 'illicite' and p_bonne_foi is not true then
    raise exception 'La déclaration de bonne foi est nécessaire pour un contenu illicite.' using errcode = 'P0001';
  end if;
  insert into public.signalements (type, emplacement, message, nom, email, bonne_foi)
  values (p_type, trim(p_emplacement), trim(p_message), nullif(trim(p_nom), ''), nullif(trim(p_email), ''), coalesce(p_bonne_foi, false))
  returning id into rid;
  return upper(left(rid::text, 8)); -- référence donnée au visiteur ; elle ne permet pas de lire le signalement
end $$;
revoke all on function public.signaler(text, text, text, text, text, boolean) from public;
grant execute on function public.signaler(text, text, text, text, text, boolean) to anon, authenticated;

create or replace function public.traiter_signalement(p_id uuid, p_retenir boolean, p_decision text) returns void
language plpgsql security definer set search_path to 'public' as $$
begin
  if public.has_role('admin') is not true then raise exception 'Réservé aux administrateurs.' using errcode = '42501'; end if;
  if p_retenir is null then raise exception 'Décision manquante.'; end if;
  update public.signalements
     set statut = case when p_retenir then 'retenu' else 'ecarte' end, decision = nullif(trim(p_decision), ''), decided_by = auth.uid(), decided_at = now()
   where id = p_id and statut = 'en_attente';
  if not found then raise exception 'Signalement introuvable ou déjà traité.'; end if;
end $$;
revoke all on function public.traiter_signalement(uuid, boolean, text) from public, anon;
grant execute on function public.traiter_signalement(uuid, boolean, text) to authenticated;

create or replace function public.effacer_contacts_signalements() returns void
language sql security definer set search_path to 'public' as $$
  update public.signalements set nom = null, email = null
   where decided_at < now() - interval '1 year' and (nom is not null or email is not null);
$$;
revoke all on function public.effacer_contacts_signalements() from public, anon, authenticated;

do $$ begin
  if exists (select 1 from pg_extension where extname = 'pg_cron') then
    perform cron.schedule('signalements_contacts', '20 3 * * *', 'select public.effacer_contacts_signalements()');
  end if;
end $$;
