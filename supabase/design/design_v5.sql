-- design_v5 — Rôles et droits d'accès (chantier design, demande de Martin du 2026-12-26)
-- Accord de Martin (2026-12-26) : 4 rôles, nouveaux comptes = lecteur, règles resserrées en base.
-- Idempotente, sans suppression de données. Les 3 comptes existants (tous administrateurs) ne changent pas.
--
-- Rôles (du moins au plus de droits) :
--   reader      lecteur       : consulte (+ favoris), ne modifie rien
--   contributor contributeur  : peut AJOUTER du contenu (mais pas modifier ni supprimer l'existant)
--   moderator   modérateur    : ajoute, modifie, supprime tout le contenu
--   admin       administrateur: tout + gère les comptes, les rôles et les réglages du site
--
-- La vraie barrière est ici (RLS) ; le navigateur ne fait que masquer les boutons.

begin;

-- 1. Vocabulaire des rôles ------------------------------------------------------------------------
alter table public.profiles drop constraint if exists profiles_role_check;
alter table public.profiles
  add constraint profiles_role_check check (role in ('reader', 'contributor', 'moderator', 'admin'));
alter table public.profiles alter column role set default 'reader';

-- 2. Fonctions de décision (une seule logique pour toutes les règles) -----------------------------
create or replace function public.role_rank(r text)
returns int language sql immutable as $$
  select case r when 'admin' then 3 when 'moderator' then 2 when 'contributor' then 1 else 0 end
$$;

create or replace function public.has_role(min_role text)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and public.role_rank(role) >= public.role_rank(min_role)
  );
$$;

-- 3. Journal des changements de rôle + garde-fous --------------------------------------------------
create table if not exists public.role_changes (
  id          bigserial primary key,
  user_id     uuid not null,
  old_role    text,
  new_role    text not null,
  changed_by  uuid,
  changed_at  timestamptz not null default now()
);
alter table public.role_changes enable row level security;
drop policy if exists role_changes_select_admin on public.role_changes;
create policy role_changes_select_admin on public.role_changes for select using (public.is_admin());

create or replace function public.profiles_role_guard()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.role is distinct from old.role then
    -- on ne retire jamais le dernier administrateur
    if old.role = 'admin' and new.role <> 'admin'
       and not exists (select 1 from public.profiles where role = 'admin' and id <> old.id) then
      raise exception 'Impossible de retirer le dernier administrateur.';
    end if;
    insert into public.role_changes (user_id, old_role, new_role, changed_by)
    values (old.id, old.role, new.role, auth.uid());
  end if;
  return new;
end;
$$;
drop trigger if exists profiles_role_guard on public.profiles;
create trigger profiles_role_guard before update on public.profiles
  for each row execute function public.profiles_role_guard();

-- un administrateur peut changer le rôle des autres comptes (profiles_update_self reste en place :
-- personne ne peut se promouvoir soi-même)
drop policy if exists profiles_update_admin on public.profiles;
create policy profiles_update_admin on public.profiles for update
  using (public.is_admin()) with check (public.is_admin());

-- liste des comptes avec e-mail (l'e-mail n'est lisible que dans auth.users) : réservée aux administrateurs
create or replace function public.admin_list_users()
returns table (id uuid, username text, email text, role text, created_at timestamptz, last_sign_in_at timestamptz)
language plpgsql stable security definer set search_path = public, auth as $$
begin
  if not public.is_admin() then
    raise exception 'Réservé aux administrateurs.';
  end if;
  return query
    select p.id, p.username, u.email::text, p.role, p.created_at, u.last_sign_in_at
    from public.profiles p join auth.users u on u.id = p.id
    order by public.role_rank(p.role) desc, p.created_at;
end;
$$;
revoke all on function public.admin_list_users() from public, anon;
grant execute on function public.admin_list_users() to authenticated;

-- 4. Règles d'écriture du contenu ---------------------------------------------------------------------
-- Ajouter : contributeur et plus ; modifier / supprimer : modérateur et plus.
do $$
declare
  t text;
  p record;
begin
  foreach t in array array[
    'countries', 'country_links', 'dossier_categories', 'dossier_entries', 'dossier_sections',
    'group_categories', 'group_members', 'groups', 'indicator_categories', 'indicator_values',
    'indicators', 'map_features',
    'country_leaders', 'genealogy_foreign_states', 'genealogy_legend_items', 'genealogy_member_statuses',
    'genealogy_members', 'genealogy_relations', 'historical_territory_links', 'site_sources',
    'timeline_categories', 'timeline_event_fiches', 'timeline_events', 'timeline_items', 'timeline_placements'
  ] loop
    for p in select policyname from pg_policies where schemaname = 'public' and tablename = t and cmd <> 'SELECT' loop
      execute format('drop policy %I on public.%I', p.policyname, t);
    end loop;
    execute format('create policy droits_insert on public.%I for insert with check (public.has_role(%L))', t, 'contributor');
    execute format('create policy droits_update on public.%I for update using (public.has_role(%L)) with check (public.has_role(%L))', t, 'moderator', 'moderator');
    if t <> 'countries' then  -- aucune suppression de pays n'était permise : on ne l'ouvre pas
      execute format('create policy droits_delete on public.%I for delete using (public.has_role(%L))', t, 'moderator');
    end if;
  end loop;
end $$;

-- Réglages du site (app_settings) : administrateurs seulement.
do $$
declare p record;
begin
  for p in select policyname from pg_policies where schemaname = 'public' and tablename = 'app_settings' and cmd <> 'SELECT' loop
    execute format('drop policy %I on public.app_settings', p.policyname);
  end loop;
end $$;
create policy droits_insert on public.app_settings for insert with check (public.is_admin());
create policy droits_update on public.app_settings for update using (public.is_admin()) with check (public.is_admin());

-- 5. Photos (stockage) ----------------------------------------------------------------------------------
drop policy if exists dossier_photos_auth_insert on storage.objects;
drop policy if exists dossier_photos_admin_update on storage.objects;
drop policy if exists dossier_photos_admin_delete on storage.objects;
create policy dossier_photos_auth_insert on storage.objects for insert
  with check (bucket_id = 'dossier-photos' and public.has_role('contributor'));
create policy dossier_photos_admin_update on storage.objects for update
  using (bucket_id = 'dossier-photos' and public.has_role('moderator'));
create policy dossier_photos_admin_delete on storage.objects for delete
  using (bucket_id = 'dossier-photos' and public.has_role('moderator'));

commit;
