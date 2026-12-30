-- actualites_v1 — Liens d'actualité rattachés à des pays, et dossier Encyclopédie › Relations internationales › Actualités
-- (demande n° 8 de Martin). On ne stocke que l'adresse, un titre, le média et la date : aucun contenu des médias.
-- Prérequis : design_v5 (public.has_role). Idempotente, ne supprime aucune donnée.

create table if not exists public.actualites (
  id          uuid primary key default gen_random_uuid(),
  url         text not null unique check (url ~* '^https?://' and char_length(url) <= 2000),
  titre       text not null check (char_length(titre) between 1 and 300),
  source      text not null check (char_length(source) between 1 and 100),
  publie_le   date,
  pays        text[] not null check (cardinality(pays) between 1 and 250),
  created_by  uuid default auth.uid(),
  created_at  timestamptz not null default now()
);
create index if not exists actualites_pays_idx on public.actualites using gin (pays);
alter table public.actualites enable row level security;

drop policy if exists actualites_lecture on public.actualites;
create policy actualites_lecture on public.actualites for select using (true);
drop policy if exists droits_insert on public.actualites;
create policy droits_insert on public.actualites for insert with check (public.has_role('moderator'));
drop policy if exists droits_update on public.actualites;
create policy droits_update on public.actualites for update using (public.has_role('moderator')) with check (public.has_role('moderator'));
drop policy if exists droits_delete on public.actualites;
create policy droits_delete on public.actualites for delete using (public.has_role('moderator'));

grant select on public.actualites to anon, authenticated;
grant insert, update, delete on public.actualites to authenticated;

insert into public.dossier_sections (id, owner_type, owner_id, category_id, parent_section_id, title, position)
select '61637475-0000-4000-8000-000000000000', 'encyclopedie', 'encyclopedie', c.id, null, 'Actualités',
       coalesce((select max(s.position) + 1 from public.dossier_sections s where s.category_id = c.id), 0)
from public.dossier_categories c
where c.space = 'encyclopedie' and c.name = 'Relations internationales'
limit 1
on conflict (id) do nothing;
