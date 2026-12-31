-- sciences_v1 — Encyclopédie › Sciences › « Sciences de la Terre » (demande de Martin, 2026-12-31).
-- Prérequis : la catégorie « Sciences » de l'encyclopédie. Idempotente, ne supprime ni ne modifie rien d'existant.
-- Identifiant fixe : src/sciences/terreDossier.ts s'en sert pour afficher les cartes d'accès.
insert into public.dossier_sections (id, owner_type, owner_id, category_id, parent_section_id, title, position)
select '74657272-0000-4000-8000-000000000000', 'encyclopedie', 'encyclopedie', c.id, null, 'Sciences de la Terre', 0
from public.dossier_categories c where c.space = 'encyclopedie' and c.name = 'Sciences'
on conflict (id) do nothing;
