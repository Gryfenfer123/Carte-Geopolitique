-- astronomie_v1 — Dossier Encyclopédie › Sciences › Astronomie et fiches modifiables du système solaire
-- (demande de Martin, 2026-12-30). Prérequis : design_v5 (public.has_role), catégorie « Sciences » de l'encyclopédie.
-- Idempotente, ne supprime aucune donnée.
-- Une ligne de astro_fiches = la fiche d'un astre telle que modifiée ; sans ligne, la fiche d'origine
-- (public/data/astronomie/astres.json) s'affiche. Lecture pour tous ; écriture : modérateurs et administrateurs.

create table if not exists public.astro_fiches (
  slug        text primary key check (char_length(slug) between 1 and 60),
  donnees     jsonb not null check (jsonb_typeof(donnees) = 'object' and pg_column_size(donnees) < 200000),
  updated_by  uuid default auth.uid(),
  updated_at  timestamptz not null default now()
);
alter table public.astro_fiches enable row level security;

drop policy if exists astro_fiches_lecture on public.astro_fiches;
create policy astro_fiches_lecture on public.astro_fiches for select using (true);
drop policy if exists droits_insert on public.astro_fiches;
create policy droits_insert on public.astro_fiches for insert with check (public.has_role('moderator'));
drop policy if exists droits_update on public.astro_fiches;
create policy droits_update on public.astro_fiches for update using (public.has_role('moderator')) with check (public.has_role('moderator'));
drop policy if exists droits_delete on public.astro_fiches;
create policy droits_delete on public.astro_fiches for delete using (public.has_role('moderator'));

grant select on public.astro_fiches to anon, authenticated;
grant insert, update, delete on public.astro_fiches to authenticated;

insert into public.dossier_sections (id, owner_type, owner_id, category_id, parent_section_id, title, position)
select '61737472-0000-4000-8000-000000000000', 'encyclopedie', 'encyclopedie', c.id, null, 'Astronomie',
       coalesce((select max(s.position) + 1 from public.dossier_sections s where s.category_id = c.id), 0)
from public.dossier_categories c
where c.space = 'encyclopedie' and c.name = 'Sciences'
limit 1
on conflict (id) do nothing;
