-- dossiers_v5 (2027-01-02) : retire quatre essais vides de la France (« test », « test », « test 2 », « test 3 », créés le
-- 2026-11-03) : la fiche sans texte, le point de frise du même nom (1512, 1514, 1514, 1600) et leurs liens.
-- Prérequis : dossiers_v4, frises_v27. Copie complète d'abord dans public.dossiers_v5_sauvegarde. Idempotente.
-- Retour arrière : pour chaque table, dans l'ordre dossier_entries, timeline_events, timeline_event_fiches, timeline_placements :
--   insert into <table> select (jsonb_populate_record(null::<table>, donnees)).* from dossiers_v5_sauvegarde where table_name = '<table>';
create table if not exists public.dossiers_v5_sauvegarde (
  table_name text not null, donnees jsonb not null, sauvegarde_le timestamptz not null default now(),
  primary key (table_name, donnees));
alter table public.dossiers_v5_sauvegarde enable row level security; -- aucune règle : illisible depuis le site
revoke all on public.dossiers_v5_sauvegarde from anon, authenticated;

do $$
declare
  fiches uuid[]; points uuid[];
begin
  -- Seulement si la fiche est toujours un essai vide.
  select array_agg(id) into fiches from public.dossier_entries
  where id in ('806de4b0-f6eb-4d3c-9706-ac77a6848223','a3f462cb-0a9b-489f-94a3-d615cbb67e67',
               '07a2fb0f-7a14-4335-98f9-0d408df01d46','94f232d7-a6f3-4221-9ed7-c3200f6f9c27')
    and title ~ '^test( [23])?$' and coalesce(body_html, '') = '' and photo_url is null and link_url is null
    and hemicycle_data is null;
  if fiches is null then return; end if;
  select array_agg(e.id) into points from public.timeline_events e
  where e.title ~ '^test( [23])?$'
    and e.id in (select event_id from public.timeline_event_fiches where entry_id = any(fiches))
    and not exists (select 1 from public.timeline_event_fiches f where f.event_id = e.id and f.entry_id <> all(fiches));

  insert into public.dossiers_v5_sauvegarde (table_name, donnees)
  select 'dossier_entries', to_jsonb(d) from public.dossier_entries d where id = any(fiches)
  union all select 'timeline_events', to_jsonb(e) from public.timeline_events e where id = any(points)
  union all select 'timeline_event_fiches', to_jsonb(f) from public.timeline_event_fiches f
    where entry_id = any(fiches) or event_id = any(points)
  union all select 'timeline_placements', to_jsonb(p) from public.timeline_placements p where event_id = any(points)
  on conflict do nothing;

  delete from public.timeline_events where id = any(points);
  delete from public.dossier_entries where id = any(fiches);
end $$;
