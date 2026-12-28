-- groupes_v11 — range les 5 fiches de l'OMS et du FMI (créées dans groupes_v10) dans les catégories
-- du dossier d'organisation (comme l'OTAN), au lieu de « Non classé » (chantier « groupes », 2026-12-28).
-- Idempotente, non destructive : ne change que la catégorie de ces 10 fiches, et seulement si elle est vide.
update dossier_entries e
set category_id = case e.title
  when 'Fiche d''identité'              then 'd05049cc-e762-452d-a0b7-e85121836a7d'::uuid  -- Présentation
  when 'Gouvernance et fonctionnement'  then '8e3de230-0e5b-4d69-830b-f272f67d1828'::uuid  -- Fonctionnement
  when 'Composition et statuts'         then '4ab13253-4400-4c33-8b20-39196519d934'::uuid  -- Membres et adhésion
  when 'Activités et rôle international' then '7467c985-50f7-4b9b-ba3c-bccefce858dc'::uuid  -- Actions et compétences
  when 'Repères historiques'            then 'a2fe073d-0df9-423f-98e0-e0ba462be1b3'::uuid  -- Origines et raison d'être
end
from groups g
where e.owner_type = 'group' and e.owner_id = g.id::text and g.kind = 'organisation'
  and g.name in ('OMS (Organisation mondiale de la santé)', 'FMI (Fonds monétaire international)')
  and e.category_id is null
  and e.title in ('Fiche d''identité','Gouvernance et fonctionnement','Composition et statuts','Activités et rôle international','Repères historiques');
