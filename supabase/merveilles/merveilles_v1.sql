-- merveilles_v1 — Encyclopédie › Arts › « Merveilles du monde » et ses rubriques (demande de Martin, 2026-12-29).
-- Prérequis : la catégorie « Arts » de l'encyclopédie. Idempotente, ne supprime ni ne modifie rien d'existant.
-- Les identifiants sont fixes : src/merveillesDossier.ts s'en sert pour afficher les vignettes.

insert into public.dossier_sections (id, owner_type, owner_id, category_id, parent_section_id, title, position)
select '6d657276-0000-4000-8000-000000000000', 'encyclopedie', 'encyclopedie', c.id, null, 'Merveilles du monde', 0
from public.dossier_categories c where c.space = 'encyclopedie' and c.name = 'Arts'
on conflict (id) do nothing;

insert into public.dossier_sections (id, owner_type, owner_id, category_id, parent_section_id, title, position)
select '6d657276-0000-4000-8000-000000000001', 'encyclopedie', 'encyclopedie', c.id, '6d657276-0000-4000-8000-000000000000', 'Merveilles du monde antique', 0
from public.dossier_categories c where c.space = 'encyclopedie' and c.name = 'Arts'
on conflict (id) do nothing;

insert into public.dossier_sections (id, owner_type, owner_id, category_id, parent_section_id, title, position)
select '6d657276-0000-4000-8000-000000000002', 'encyclopedie', 'encyclopedie', c.id, '6d657276-0000-4000-8000-000000000000', 'Nouvelles merveilles du monde', 1
from public.dossier_categories c where c.space = 'encyclopedie' and c.name = 'Arts'
on conflict (id) do nothing;

insert into public.dossier_sections (id, owner_type, owner_id, category_id, parent_section_id, title, position)
select '6d657276-0000-4000-8000-000000000003', 'encyclopedie', 'encyclopedie', c.id, '6d657276-0000-4000-8000-000000000000', 'Autres finalistes du vote de 2007', 2
from public.dossier_categories c where c.space = 'encyclopedie' and c.name = 'Arts'
on conflict (id) do nothing;

insert into public.dossier_sections (id, owner_type, owner_id, category_id, parent_section_id, title, position)
select '6d657276-0000-4000-8000-000000000004', 'encyclopedie', 'encyclopedie', c.id, '6d657276-0000-4000-8000-000000000000', 'Merveilles naturelles du monde', 3
from public.dossier_categories c where c.space = 'encyclopedie' and c.name = 'Arts'
on conflict (id) do nothing;
