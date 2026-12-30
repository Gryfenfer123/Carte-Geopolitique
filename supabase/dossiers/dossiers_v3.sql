-- dossiers_v3 (2026-12-30, demande de Martin) : Encyclopédie › Géographie › Géographie territoriale et ses trois dossiers.
-- Idempotente, n'ajoute que des rubriques : ne supprime ni ne modifie rien. Identifiants fixes : src/geoDossierModel.ts.
insert into public.dossier_categories (id, name, space, builtin)
select '67656f00-0000-4000-8000-00000000000c', 'Géographie', 'encyclopedie', true
where not exists (select 1 from public.dossier_categories where space = 'encyclopedie' and name = 'Géographie');

insert into public.dossier_sections (id, owner_type, owner_id, category_id, parent_section_id, title, position)
select v.id::uuid, 'encyclopedie', 'encyclopedie', c.id, v.parent::uuid, v.titre, v.pos
from public.dossier_categories c,
  (values ('67656f00-0000-4000-8000-000000000000', null, 'Géographie territoriale', 0),
          ('67656f00-0000-4000-8000-000000000001', '67656f00-0000-4000-8000-000000000000', 'Subdivisions administratives', 0),
          ('67656f00-0000-4000-8000-000000000002', '67656f00-0000-4000-8000-000000000000', 'Territoires d''outre-mer', 1),
          ('67656f00-0000-4000-8000-000000000003', '67656f00-0000-4000-8000-000000000000', 'Métropoles', 2)) as v(id, parent, titre, pos)
where c.space = 'encyclopedie' and c.name = 'Géographie'
on conflict (id) do nothing;
