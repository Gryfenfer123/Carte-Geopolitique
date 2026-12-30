-- dossiers_v4 (2026-12-30, demande de Martin) : Encyclopédie › Géographie, avec « Géographie environnementale › Ressources
-- naturelles » et « Géographie physique › Hydrologie › Fleuves et lacs ». Seules les rubriques sont en base ; les pays et les
-- fiches sont affichés par src/geoNature.ts, qui utilise ces identifiants fixes. Idempotente, aucune suppression.
insert into public.dossier_categories (name, space, builtin)
select 'Géographie', 'encyclopedie', true
where not exists (select 1 from public.dossier_categories where space = 'encyclopedie' and name = 'Géographie');

insert into public.dossier_sections (id, owner_type, owner_id, category_id, parent_section_id, title, position)
select v.id::uuid, 'encyclopedie', 'encyclopedie', c.id, v.parent::uuid, v.titre, v.pos
from (values
  ('68796472-0000-4000-8000-000000000001', null, 'Géographie environnementale', 2),
  ('68796472-0000-4000-8000-000000000002', '68796472-0000-4000-8000-000000000001', 'Ressources naturelles', 0),
  ('68796472-0000-4000-8000-000000000003', null, 'Géographie physique', 1),
  ('68796472-0000-4000-8000-000000000004', '68796472-0000-4000-8000-000000000003', 'Hydrologie', 0),
  ('68796472-0000-4000-8000-000000000005', '68796472-0000-4000-8000-000000000004', 'Fleuves et lacs', 0)
) as v(id, parent, titre, pos)
cross join (select id from public.dossier_categories where space = 'encyclopedie' and name = 'Géographie' limit 1) c
order by v.id
on conflict (id) do nothing;
