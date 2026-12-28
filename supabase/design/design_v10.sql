-- design_v10 — Fiches des éléments de la carte entièrement modifiables (demande de Martin, 2026-12-28).
-- Une ligne = la fiche complète d'un élément (port, détroit, fleuve, capitale…) telle que modifiée : la liste de ses
-- rubriques, chacune avec ses lignes « libellé / texte ». Sans ligne, la fiche d'origine (public/data/fiches) s'affiche.
-- Prérequis : design_v5 (fonction public.has_role). Idempotente, ne supprime aucune donnée existante.
-- Droits : lecture pour tous ; écriture et suppression pour les modérateurs et administrateurs (comme carte_notes).

create table if not exists public.carte_fiches (
  categorie   text not null check (char_length(categorie) between 1 and 40),
  cle         text not null check (char_length(cle) between 1 and 200),
  sections    jsonb not null check (jsonb_typeof(sections) = 'array' and pg_column_size(sections) < 200000),
  updated_by  uuid default auth.uid(),
  updated_at  timestamptz not null default now(),
  primary key (categorie, cle)
);
alter table public.carte_fiches enable row level security;

drop policy if exists carte_fiches_lecture on public.carte_fiches;
create policy carte_fiches_lecture on public.carte_fiches for select using (true);
drop policy if exists droits_insert on public.carte_fiches;
create policy droits_insert on public.carte_fiches for insert with check (public.has_role('moderator'));
drop policy if exists droits_update on public.carte_fiches;
create policy droits_update on public.carte_fiches for update using (public.has_role('moderator')) with check (public.has_role('moderator'));
drop policy if exists droits_delete on public.carte_fiches;
create policy droits_delete on public.carte_fiches for delete using (public.has_role('moderator'));

grant select on public.carte_fiches to anon, authenticated;
grant insert, update, delete on public.carte_fiches to authenticated;
