-- optimisation_v1 — « Qu'est-ce qui a changé ? » pour garder le contenu sur l'appareil.
-- Prérequis : aucun. N'ajoute qu'une table, deux fonctions et un déclencheur par table ; ne touche
-- à aucune donnée existante. Idempotente.
-- Chaque modification d'une table (ajout, correction, suppression) change son numéro de version.
-- Le site compare ces numéros à ceux de sa copie et ne retélécharge que les tables modifiées.

create table if not exists public.versions_contenu (
  nom text primary key,
  version bigint not null,
  derniere_transaction bigint
);
alter table public.versions_contenu enable row level security;
drop policy if exists versions_contenu_lecture on public.versions_contenu;
create policy versions_contenu_lecture on public.versions_contenu for select using (true);
revoke all on public.versions_contenu from anon, authenticated;
grant select on public.versions_contenu to anon, authenticated;

create or replace function public.noter_version_contenu() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  -- Une seule mise à jour par table et par transaction, même pour un long chargement.
  insert into public.versions_contenu as v (nom, version, derniere_transaction)
  values (tg_table_name, (extract(epoch from clock_timestamp()) * 1000000)::bigint, txid_current())
  on conflict (nom) do update set version = excluded.version, derniere_transaction = excluded.derniere_transaction
  where v.derniere_transaction is distinct from excluded.derniere_transaction;
  return null;
end $$;
revoke all on function public.noter_version_contenu() from public, anon, authenticated;

-- Les tables de src/memoireDonnees.ts. Une table absente d'ici n'est simplement pas gardée sur l'appareil.
do $$
declare t text;
begin
  foreach t in array array[
    'dossier_sections','dossier_entries','dossier_categories','genealogy_members','genealogy_relations',
    'genealogy_foreign_states','genealogy_member_statuses','genealogy_legend_items','timeline_events',
    'timeline_placements','timeline_event_fiches','timeline_categories','timeline_reigns','timeline_items',
    'countries','country_leaders','country_links','groups','group_categories','group_members',
    'indicators','indicator_categories','indicator_values','site_sources','app_settings']
  loop
    continue when to_regclass('public.' || t) is null;
    execute format('drop trigger if exists atlas_version on public.%I', t);
    execute format('create trigger atlas_version after insert or update or delete or truncate on public.%I '
                   'for each statement execute function public.noter_version_contenu()', t);
    insert into public.versions_contenu (nom, version)
    values (t, (extract(epoch from clock_timestamp()) * 1000000)::bigint)
    on conflict (nom) do nothing;
  end loop;
end $$;

-- État de chaque table : sa version + une empreinte de ses colonnes et règles de lecture (un changement
-- de structure ou de droits invalide aussi la copie). Une table sans son déclencheur n'est pas listée.
create or replace function public.etat_contenu() returns table (nom text, etat text)
language sql stable security invoker set search_path = '' as $$
  select v.nom, v.version::text || ':' || md5(
    coalesce((select string_agg(a.attname || ' ' || a.atttypid::text, ',' order by a.attnum)
              from pg_catalog.pg_attribute a where a.attrelid = c.oid and a.attnum > 0 and not a.attisdropped), '')
    || '|' ||
    coalesce((select string_agg(p.policyname || p.roles::text || coalesce(p.qual, ''), ',' order by p.policyname)
              from pg_catalog.pg_policies p where p.schemaname = 'public' and p.tablename = v.nom), ''))
  from public.versions_contenu v
  join pg_catalog.pg_class c on c.relname = v.nom and c.relnamespace = 'public'::regnamespace
  where exists (select 1 from pg_catalog.pg_trigger g
                where g.tgrelid = c.oid and g.tgname = 'atlas_version' and g.tgenabled <> 'D')
$$;
revoke all on function public.etat_contenu() from public;
grant execute on function public.etat_contenu() to anon, authenticated;
