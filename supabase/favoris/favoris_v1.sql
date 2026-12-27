-- favoris_v1 — Espace « Favoris » : un tableau blanc personnel par compte (demande de Martin, 2026-12-27).
-- Prérequis : aucun. Idempotente, sans suppression de données. Ne touche à aucune table existante.
--
-- Droits : chaque compte connecté (y compris « lecteur ») lit et écrit SON tableau, et lui seul.
-- Aucun visiteur anonyme, aucun autre compte (même administrateur) via le site. Pas de règle de suppression.

create table if not exists public.favorite_boards (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  data       jsonb not null,
  updated_at timestamptz not null default now(),
  constraint favorite_boards_taille check (pg_column_size(data) < 2000000)
);

alter table public.favorite_boards enable row level security;
revoke all on public.favorite_boards from anon;

drop policy if exists favorite_boards_lire on public.favorite_boards;
create policy favorite_boards_lire on public.favorite_boards
  for select to authenticated using (user_id = auth.uid());
drop policy if exists favorite_boards_creer on public.favorite_boards;
create policy favorite_boards_creer on public.favorite_boards
  for insert to authenticated with check (user_id = auth.uid());
drop policy if exists favorite_boards_modifier on public.favorite_boards;
create policy favorite_boards_modifier on public.favorite_boards
  for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
