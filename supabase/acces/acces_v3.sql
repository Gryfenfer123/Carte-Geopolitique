-- acces_v3 (2026-12-28) — comptes : nom d'utilisateur choisi à l'inscription (unique, non modifiable),
-- mail confirmé (preuve par code), demandes pour devenir contributeur. Voir docs/specs/comptes.md.
-- Idempotente, aucune donnée supprimée. Retour arrière : voir docs/specs/comptes.md (fin) — rien à supprimer côté données.

-- 1) Colonne « mail confirmé » + unicité du nom sans tenir compte des majuscules
alter table public.profiles add column if not exists email_verified_at timestamptz;
-- Les comptes déjà créés avaient confirmé leur mail par l'ancien lien Supabase : on reprend cette date.
update public.profiles p set email_verified_at = u.email_confirmed_at
  from auth.users u where u.id = p.id and p.email_verified_at is null and u.email_confirmed_at is not null;
create unique index if not exists profiles_username_lower_key on public.profiles (lower(username));

-- 2) Création du profil : le nom vient de l'inscription (sinon dérivé du mail, comme avant)
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path to 'public' as $$
declare
  demande text := nullif(btrim(new.raw_user_meta_data->>'username'), '');
  base text; nom text; n int := 1;
begin
  if demande is not null then
    if demande !~ '^[A-Za-z0-9._-]{3,20}$' then raise exception 'username_invalide'; end if;
    if exists (select 1 from public.profiles where lower(username) = lower(demande)) then raise exception 'username_pris'; end if;
    nom := demande;
  else
    base := left(coalesce(nullif(regexp_replace(split_part(new.email, '@', 1), '[^A-Za-z0-9._-]', '', 'g'), ''), 'compte'), 17);
    nom := base;
    while exists (select 1 from public.profiles where lower(username) = lower(nom)) loop
      n := n + 1; nom := base || n::text;
    end loop;
  end if;
  insert into public.profiles (id, username) values (new.id, nom);
  return new;
end $$;

-- 3) Champs protégés : le nom ne change plus (sauf admin), « mail confirmé » ne s'écrit que par la fonction prévue
create or replace function public.profiles_champs_proteges()
returns trigger language plpgsql security definer set search_path to 'public' as $$
begin
  if auth.uid() is null then return new; end if;  -- scripts / service : libre
  if new.username is distinct from old.username and not public.has_role('admin') then
    raise exception 'Le nom d''utilisateur ne peut pas être modifié.' using errcode = '42501';
  end if;
  if new.email_verified_at is distinct from old.email_verified_at
     and coalesce(current_setting('app.comptes_confirmation', true), '') <> 'on' then
    new.email_verified_at := old.email_verified_at;
  end if;
  return new;
end $$;
drop trigger if exists profiles_champs_proteges on public.profiles;
create trigger profiles_champs_proteges before update on public.profiles
  for each row execute function public.profiles_champs_proteges();

-- 4) Nom libre ? (utilisable avant l'inscription ; ne révèle que « pris / libre », déjà public)
create or replace function public.nom_disponible(p_nom text) returns boolean
language sql stable security definer set search_path to 'public' as $$
  select p_nom ~ '^[A-Za-z0-9._-]{3,20}$' and not exists (select 1 from public.profiles where lower(username) = lower(p_nom));
$$;
grant execute on function public.nom_disponible(text) to anon, authenticated;

-- 5) Confirmer son mail : accepté seulement si la session vient d'un code reçu par mail (< 15 min)
create or replace function public.confirmer_mon_email() returns timestamptz
language plpgsql security definer set search_path to 'public' as $$
declare ok boolean; quand timestamptz;
begin
  if auth.uid() is null then raise exception 'Connexion requise.' using errcode = '42501'; end if;
  select exists (
    select 1 from jsonb_array_elements(coalesce(auth.jwt()->'amr', '[]'::jsonb)) e
     where e->>'method' in ('otp', 'magiclink')
       and to_timestamp((e->>'timestamp')::bigint) > now() - interval '15 minutes'
  ) into ok;
  if not ok then raise exception 'preuve_absente' using errcode = '42501'; end if;
  perform set_config('app.comptes_confirmation', 'on', true);
  update public.profiles set email_verified_at = coalesce(email_verified_at, now()) where id = auth.uid()
    returning email_verified_at into quand;
  perform set_config('app.comptes_confirmation', 'off', true);
  return quand;
end $$;
revoke all on function public.confirmer_mon_email() from public, anon;
grant execute on function public.confirmer_mon_email() to authenticated;

-- 6) Demandes pour devenir contributeur
create table if not exists public.demandes_contributeur (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  message text check (message is null or char_length(message) <= 500),
  statut text not null default 'en_attente' check (statut in ('en_attente','acceptee','refusee')),
  created_at timestamptz not null default now(),
  decided_by uuid,
  decided_at timestamptz,
  motif text
);
create unique index if not exists demandes_une_en_attente on public.demandes_contributeur (user_id) where statut = 'en_attente';
alter table public.demandes_contributeur enable row level security;
drop policy if exists demandes_select on public.demandes_contributeur;
create policy demandes_select on public.demandes_contributeur for select using (user_id = auth.uid() or public.has_role('admin'));
revoke insert, update, delete, truncate on public.demandes_contributeur from anon, authenticated;

create or replace function public.demander_contributeur(p_message text default null) returns uuid
language plpgsql security definer set search_path to 'public' as $$
declare r text; v timestamptz; nid uuid;
begin
  if auth.uid() is null then raise exception 'Connexion requise.' using errcode = '42501'; end if;
  select role, email_verified_at into r, v from public.profiles where id = auth.uid();
  if v is null then raise exception 'mail_non_confirme' using errcode = '42501'; end if;
  if r <> 'reader' then raise exception 'deja_contributeur' using errcode = '42501'; end if;
  insert into public.demandes_contributeur (user_id, message) values (auth.uid(), nullif(btrim(p_message), '')) returning id into nid;
  return nid;
end $$;
revoke all on function public.demander_contributeur(text) from public, anon;
grant execute on function public.demander_contributeur(text) to authenticated;

create or replace function public.traiter_demande_contributeur(p_id uuid, p_accepter boolean, p_motif text default null) returns void
language plpgsql security definer set search_path to 'public' as $$
declare d record;
begin
  if not public.has_role('admin') then raise exception 'Réservé aux administrateurs.' using errcode = '42501'; end if;
  select * into d from public.demandes_contributeur where id = p_id and statut = 'en_attente' for update;
  if not found then raise exception 'Demande introuvable ou déjà traitée.'; end if;
  if p_accepter then
    update public.profiles set role = 'contributor' where id = d.user_id and role = 'reader';
  end if;
  update public.demandes_contributeur
     set statut = case when p_accepter then 'acceptee' else 'refusee' end, decided_by = auth.uid(), decided_at = now(), motif = p_motif
   where id = p_id;
end $$;
revoke all on function public.traiter_demande_contributeur(uuid, boolean, text) from public, anon;
grant execute on function public.traiter_demande_contributeur(uuid, boolean, text) to authenticated;

-- 7) Retrouver le mail d'un nom d'utilisateur : réservé à la fonction serveur « connexion » (jamais au navigateur)
create or replace function public.email_de_identifiant(p_nom text) returns text
language sql stable security definer set search_path to 'public' as $$
  select u.email::text from public.profiles p join auth.users u on u.id = p.id where lower(p.username) = lower(p_nom) limit 1;
$$;
revoke all on function public.email_de_identifiant(text) from public, anon, authenticated;
grant execute on function public.email_de_identifiant(text) to service_role;
