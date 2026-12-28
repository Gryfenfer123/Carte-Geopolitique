-- acces_v5 : consentements (conditions + 15 ans), export de mes données, suppression de compte (anonymisation),
-- demandes de retrait de contribution. Idempotente. Ne supprime aucune donnée existante à l'exécution.
-- Spec : docs/specs/comptes.md. Test : scripts/acces/test_v5.sql (annulé à la fin).

-- 1) Consentements : une ligne par (compte, version des conditions acceptée)
create table if not exists public.consentements (
  user_id uuid not null references auth.users(id) on delete cascade,
  version text not null check (length(version) between 1 and 40),
  age_15 boolean not null default true,
  accepte_le timestamptz not null default now(),
  primary key (user_id, version)
);
alter table public.consentements enable row level security;
drop policy if exists consentements_lecture on public.consentements;
create policy consentements_lecture on public.consentements for select to authenticated using (user_id = auth.uid() or public.has_role('admin'));

create or replace function public.enregistrer_consentement(p_version text) returns timestamptz
language plpgsql security definer set search_path to 'public' as $$
declare t timestamptz;
begin
  if auth.uid() is null then raise exception 'Connexion requise.' using errcode = '42501'; end if;
  if p_version is null or length(trim(p_version)) = 0 or length(p_version) > 40 then raise exception 'Version invalide.'; end if;
  insert into public.consentements (user_id, version) values (auth.uid(), trim(p_version)) on conflict do nothing;
  select accepte_le into t from public.consentements where user_id = auth.uid() and version = trim(p_version);
  return t;
end $$;
revoke all on function public.enregistrer_consentement(text) from public, anon;
grant execute on function public.enregistrer_consentement(text) to authenticated;

-- 2) Demandes de retrait (contribution ou nom) : file traitée par un admin
create table if not exists public.demandes_retrait (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  objet text not null check (objet in ('contribution','nom','autre')),
  reference text not null check (length(reference) between 3 and 500),
  motif text not null check (length(motif) between 10 and 2000),
  statut text not null default 'en_attente' check (statut in ('en_attente','acceptee','refusee')),
  reponse text check (reponse is null or length(reponse) <= 2000),
  created_at timestamptz not null default now(),
  decided_by uuid,
  decided_at timestamptz
);
alter table public.demandes_retrait enable row level security;
drop policy if exists demandes_retrait_lecture on public.demandes_retrait;
create policy demandes_retrait_lecture on public.demandes_retrait for select to authenticated using (user_id = auth.uid() or public.has_role('admin'));

create or replace function public.demander_retrait(p_objet text, p_reference text, p_motif text) returns uuid
language plpgsql security definer set search_path to 'public' as $$
declare n int; rid uuid;
begin
  if auth.uid() is null then raise exception 'Connexion requise.' using errcode = '42501'; end if;
  select count(*) into n from public.demandes_retrait where user_id = auth.uid() and statut = 'en_attente';
  if n >= 5 then raise exception 'Vous avez déjà 5 demandes en attente.'; end if;
  insert into public.demandes_retrait (user_id, objet, reference, motif) values (auth.uid(), p_objet, trim(p_reference), trim(p_motif)) returning id into rid;
  return rid;
end $$;
revoke all on function public.demander_retrait(text, text, text) from public, anon;
grant execute on function public.demander_retrait(text, text, text) to authenticated;

create or replace function public.traiter_demande_retrait(p_id uuid, p_accepter boolean, p_reponse text) returns void
language plpgsql security definer set search_path to 'public' as $$
begin
  if not public.has_role('admin') then raise exception 'Réservé aux administrateurs.' using errcode = '42501'; end if;
  update public.demandes_retrait
     set statut = case when p_accepter then 'acceptee' else 'refusee' end, reponse = p_reponse, decided_by = auth.uid(), decided_at = now()
   where id = p_id and statut = 'en_attente';
  if not found then raise exception 'Demande introuvable ou déjà traitée.'; end if;
end $$;
revoke all on function public.traiter_demande_retrait(uuid, boolean, text) from public, anon;
grant execute on function public.traiter_demande_retrait(uuid, boolean, text) to authenticated;

-- 3) Colonnes « auteur » : trouvées automatiquement (created_by, updated_by, proposed_by) pour ne rien oublier plus tard
create or replace function public.colonnes_auteur() returns table (tbl text, col text)
language sql stable security definer set search_path to 'public' as $$
  select c.table_name::text, c.column_name::text
    from information_schema.columns c
    join information_schema.tables t on t.table_schema = c.table_schema and t.table_name = c.table_name and t.table_type = 'BASE TABLE'
   where c.table_schema = 'public' and c.column_name in ('created_by','updated_by','proposed_by') and c.data_type = 'uuid';
$$;
revoke all on function public.colonnes_auteur() from public, anon, authenticated;

-- 4) Export de mes données (droit d'accès / portabilité) : un seul document JSON
create or replace function public.exporter_mes_donnees() returns jsonb
language plpgsql security definer set search_path to 'public' as $$
declare r record; n bigint; contrib jsonb := '{}'::jsonb; moi uuid := auth.uid();
begin
  if moi is null then raise exception 'Connexion requise.' using errcode = '42501'; end if;
  for r in select * from public.colonnes_auteur() loop
    execute format('select count(*) from public.%I where %I = $1', r.tbl, r.col) into n using moi;
    if n > 0 then contrib := contrib || jsonb_build_object(r.tbl || '.' || r.col, n); end if;
  end loop;
  return jsonb_build_object(
    'exporte_le', now(),
    'compte', (select to_jsonb(p) from public.profiles p where p.id = moi),
    'email', (select email from auth.users where id = moi),
    'consentements', coalesce((select jsonb_agg(to_jsonb(c)) from public.consentements c where c.user_id = moi), '[]'::jsonb),
    'demandes_contributeur', coalesce((select jsonb_agg(to_jsonb(d)) from public.demandes_contributeur d where d.user_id = moi), '[]'::jsonb),
    'demandes_retrait', coalesce((select jsonb_agg(to_jsonb(d)) from public.demandes_retrait d where d.user_id = moi), '[]'::jsonb),
    'changements_de_role', coalesce((select jsonb_agg(to_jsonb(x)) from public.role_changes x where x.user_id = moi), '[]'::jsonb),
    'favoris', coalesce((select jsonb_agg(to_jsonb(f)) from public.favorite_boards f where f.user_id = moi), '[]'::jsonb),
    'contributions_par_table', contrib
  );
end $$;
revoke all on function public.exporter_mes_donnees() from public, anon;
grant execute on function public.exporter_mes_donnees() to authenticated;

-- 5) Suppression de mon compte : données personnelles effacées, contributions conservées sans auteur (« Ancien contributeur »)
create or replace function public.supprimer_mon_compte() returns jsonb
language plpgsql security definer set search_path to 'public' as $$
declare r record; n bigint; total bigint := 0; moi uuid := auth.uid(); nb_admin int;
begin
  if moi is null then raise exception 'Connexion requise.' using errcode = '42501'; end if;
  -- on ne supprime pas le dernier administrateur
  if exists (select 1 from public.profiles where id = moi and role = 'admin') then
    select count(*) into nb_admin from public.profiles where role = 'admin';
    if nb_admin <= 1 then raise exception 'Vous êtes le dernier administrateur : nommez-en un autre avant de supprimer ce compte.'; end if;
  end if;
  for r in select * from public.colonnes_auteur() loop
    execute format('update public.%I set %I = null where %I = $1', r.tbl, r.col, r.col) using moi;
    get diagnostics n = row_count; total := total + n;
  end loop;
  update public.demandes_contributeur set decided_by = null where decided_by = moi;
  update public.demandes_retrait set decided_by = null where decided_by = moi;
  update public.demandes_retrait set user_id = null where user_id = moi;   -- on garde la demande traitée, sans le lien avec la personne
  update public.role_changes set changed_by = null where changed_by = moi;
  delete from auth.users where id = moi;  -- supprime en cascade profil, favoris, demandes, consentements, sessions
  return jsonb_build_object('contributions_anonymisees', total);
end $$;
revoke all on function public.supprimer_mon_compte() from public, anon;
grant execute on function public.supprimer_mon_compte() to authenticated;
