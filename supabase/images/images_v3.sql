-- images_v3 (2026-12-30, demande de Martin) : renseignements saisis à la main sur une image (onglet « Sources »).
-- Idempotente, n'ajoute qu'une table. La liste des images elle-même est calculée depuis les contenus du site.
create table if not exists public.sources_images (
  cle text primary key check (length(cle) between 1 and 600),
  titre text, auteur text, institution text, page_url text, fichier_url text, date_image text, licence text,
  updated_at timestamptz not null default now(),
  updated_by uuid default auth.uid()
);
alter table public.sources_images enable row level security;
drop policy if exists sources_images_select on public.sources_images;
create policy sources_images_select on public.sources_images for select using (true);
drop policy if exists droits_insert on public.sources_images;
create policy droits_insert on public.sources_images for insert with check (has_role('moderator'));
drop policy if exists droits_update on public.sources_images;
create policy droits_update on public.sources_images for update using (has_role('moderator')) with check (has_role('moderator'));
grant select on public.sources_images to anon, authenticated;
grant insert, update on public.sources_images to authenticated;
