-- chimie_v1 — Encyclopédie › Sciences › « Chimie » : la rubrique qui porte le tableau périodique interactif (demande de Martin, 2026-12-30).
-- Prérequis : la catégorie « Sciences » de l'encyclopédie. Idempotente, ne supprime ni ne modifie rien d'existant.
-- L'identifiant est fixe : src/chimieDossier.ts s'en sert pour monter l'outil. Les fiches modifiées des éléments sont dans
-- la table carte_fiches (catégorie « chimie », clé = numéro atomique) : aucune nouvelle table.

insert into public.dossier_sections (id, owner_type, owner_id, category_id, parent_section_id, title, position)
select '63686d69-0000-4000-8000-000000000000', 'encyclopedie', 'encyclopedie', c.id, null, 'Chimie',
       coalesce((select max(s.position) + 1 from public.dossier_sections s
                 where s.owner_type = 'encyclopedie' and s.owner_id = 'encyclopedie' and s.category_id = c.id and s.parent_section_id is null), 0)
from public.dossier_categories c where c.space = 'encyclopedie' and c.name = 'Sciences'
on conflict (id) do nothing;
