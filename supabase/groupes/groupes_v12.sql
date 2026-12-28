-- groupes_v12 — range la fiche « Composition et statuts » des 9 organisations ajoutées en v8
-- dans la catégorie « Membres et adhésion » du dossier, au lieu de « Non classé » (chantier « groupes », 2026-12-28).
-- Idempotente, non destructive : ne change que la catégorie de ces fiches, et seulement si elle est vide.
update dossier_entries e
set category_id = '4ab13253-4400-4c33-8b20-39196519d934'::uuid  -- Membres et adhésion
from groups g
where e.owner_type = 'group' and e.owner_id = g.id::text and g.kind = 'organisation'
  and g.name in ('G7','G20','ACEUM (ex-ALENA)','CEI (Communauté des États indépendants)','Conseil de l''Europe',
                 'EEE (Espace économique européen)','Ligue arabe',
                 'OCDE (Organisation de coopération et de développement économiques)',
                 'OCI (Organisation de la coopération islamique)')
  and e.title = 'Composition et statuts'
  and e.category_id is null;
