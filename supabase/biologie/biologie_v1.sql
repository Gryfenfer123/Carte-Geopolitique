-- biologie_v1 — Encyclopédie › Sciences › « Biologie » (demande de Martin, 2026-12-30).
-- Prérequis : la catégorie « Sciences » de l'encyclopédie. Idempotente, ne supprime ni ne modifie rien d'existant.
-- Identifiant fixe : src/biologie/biologieDossier.ts s'en sert pour afficher la carte d'accès à l'outil.
insert into public.dossier_sections (id, owner_type, owner_id, category_id, parent_section_id, title, position)
select '62696f6c-0000-4000-8000-000000000000', 'encyclopedie', 'encyclopedie', c.id, null, 'Biologie', 0
from public.dossier_categories c where c.space = 'encyclopedie' and c.name = 'Sciences'
on conflict (id) do nothing;
