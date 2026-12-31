-- anatomie_v1 — Encyclopédie › Sciences › « Santé » (demande de Martin, 2026-12-31).
-- Prérequis : la catégorie « Sciences » de l'encyclopédie. Idempotente, ne supprime ni ne modifie rien d'existant.
-- Identifiant fixe : src/anatomie/santeDossier.ts s'en sert pour afficher la carte d'accès à l'atlas.
insert into public.dossier_sections (id, owner_type, owner_id, category_id, parent_section_id, title, position)
select '73616e74-0000-4000-8000-000000000000', 'encyclopedie', 'encyclopedie', c.id, null, 'Santé', 0
from public.dossier_categories c where c.space = 'encyclopedie' and c.name = 'Sciences'
on conflict (id) do nothing;
