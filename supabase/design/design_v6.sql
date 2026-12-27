-- design_v6 — Dirigeants : identité fiable, date de prise de poste, photo, historique (chantier design, demande de Martin du 2026-12-27)
-- Idempotente, sans suppression de données. Ne change aucun droit (les règles droits_* de design_v5 s'appliquent aux nouvelles colonnes).
--
-- Principe : un dirigeant est relié à UNE personne par son identifiant Wikidata (ex. Q3052772), jamais par son nom.
--   - start_date / start_precision : date de prise de poste et sa précision (9 = année, 10 = mois, 11 = jour), telles que sourcées.
--   - end_date : NULL = en poste. Quand un dirigeant change, l'ancienne ligne reçoit une end_date (elle est CONSERVÉE) et une nouvelle ligne est créée.
--   - photo_file : nom du fichier sur Wikimedia Commons ; photo_author / photo_license : crédit et licence (affichés sous la photo).
--   - identity_source : d'où vient le lien (ex. « wikidata:P35 »), pour pouvoir le contrôler.

begin;

alter table public.country_leaders add column if not exists wikidata_id      text;
alter table public.country_leaders add column if not exists start_date       date;
alter table public.country_leaders add column if not exists start_precision  smallint;
alter table public.country_leaders add column if not exists end_date         date;
alter table public.country_leaders add column if not exists photo_file       text;
alter table public.country_leaders add column if not exists photo_author     text;
alter table public.country_leaders add column if not exists photo_license    text;
alter table public.country_leaders add column if not exists identity_source  text;
alter table public.country_leaders add column if not exists synced_at        timestamptz;

alter table public.country_leaders drop constraint if exists country_leaders_wikidata_id_check;
alter table public.country_leaders add constraint country_leaders_wikidata_id_check check (wikidata_id is null or wikidata_id ~ '^Q[0-9]+$');
alter table public.country_leaders drop constraint if exists country_leaders_start_precision_check;
alter table public.country_leaders add constraint country_leaders_start_precision_check check (start_precision is null or start_precision in (9, 10, 11));
alter table public.country_leaders drop constraint if exists country_leaders_dates_check;
alter table public.country_leaders add constraint country_leaders_dates_check check (end_date is null or start_date is null or end_date >= start_date);

-- une même personne ne peut pas être « en poste » deux fois dans le même pays avec la même fonction
create unique index if not exists country_leaders_actuel_unique
  on public.country_leaders (country_id, wikidata_id, status)
  where end_date is null and wikidata_id is not null;
create index if not exists country_leaders_wikidata_idx on public.country_leaders (wikidata_id) where wikidata_id is not null;

commit;
