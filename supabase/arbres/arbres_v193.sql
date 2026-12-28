-- arbres_v193 : les 4 corrections validées par Martin (tableau de bord, 2026-12-28 : arbres-01 à arbres-04).
-- Sauvegarde des lignes supprimées dans arbres_v193_sauvegarde_members / _relations (retour possible). Idempotente.
-- Sources (docs/sources/arbres.md, section arbres_v193) : Wikipédia + Google Arts & Culture + Encyclopedia.com (Mariana Victoria) ;
-- Wikipédia + WikiTree + History Today + World History Encyclopedia (Richard d'York) ; Wikipédia + WeRelate + GenealogieOnline (Madeleine-Catherine) ;
-- Wikipédia (David VII, George IV, David VI).

create table if not exists public.arbres_v193_sauvegarde_members as select * from public.genealogy_members where id in (
  'b3714680-5dd6-4fc6-a674-ad272d47ab48','491d0109-af07-4194-b309-4de280271cd6','79d36fbc-35e0-493c-918b-5a87af426308','9bdaedd3-f708-48b8-b673-39d48cc11dbe');
create table if not exists public.arbres_v193_sauvegarde_relations as select * from public.genealogy_relations where id in (
  'b436cdb9-140c-4231-8968-8229bcef1ef0','713b05ba-f64a-4d02-907d-e7a67e603b8d','db9a94c0-2c61-43b9-bdb2-7d399015cae7','f2603474-293f-4f84-9548-d4bb606e2150',
  'd0aed3fb-6f28-44df-b740-0db8b3fe4b14','97d8ba74-f93c-47ca-8b3d-0d27bfef8588');

-- arbres-01 : trois fiches de test (« tesq », « On est en direct ? », « Geoffroy Stammegna ») et leur seul lien
delete from public.genealogy_relations where id = 'b436cdb9-140c-4231-8968-8229bcef1ef0';
delete from public.genealogy_members where id in ('b3714680-5dd6-4fc6-a674-ad272d47ab48','491d0109-af07-4194-b309-4de280271cd6','79d36fbc-35e0-493c-918b-5a87af426308');

-- arbres-02 : doublon de Mariana Victoria d'Espagne (1718-1781). On garde la fiche de l'arbre « LES BOURBONS » (parents, mari, source).
-- Le lien « mère de Marie Ire » de la fiche en double est reporté sur la fiche gardée ; le mariage avec Joseph Ier est déjà sur la fiche gardée ;
-- le « mariage » avec Louis XV est faux (simple fiançailles 1721-1725, rompues) : supprimé.
update public.genealogy_relations set member_a_id = '6dafcc36-6e9a-5468-8315-01d072f66f56' where id = 'f2603474-293f-4f84-9548-d4bb606e2150';
delete from public.genealogy_relations where id in ('713b05ba-f64a-4d02-907d-e7a67e603b8d','db9a94c0-2c61-43b9-bdb2-7d399015cae7');
delete from public.genealogy_members where id = '9bdaedd3-f708-48b8-b673-39d48cc11dbe';

-- arbres-03 : Richard Plantagenêt, 3e duc d'York : né le 21 sept. 1411, mort le 30 déc. 1460 (bataille de Wakefield)
update public.genealogy_members set death_year = 1460 where id = 'd36cc690-85d3-4acb-8cc9-8409e33899cc' and birth_year = 1411;

-- arbres-04 : deux liens de parenté faux, remplacés par les bons
delete from public.genealogy_relations where id in ('d0aed3fb-6f28-44df-b740-0db8b3fe4b14','97d8ba74-f93c-47ca-8b3d-0d27bfef8588');
insert into public.genealogy_relations (member_a_id, member_b_id, relation_type)
select '3bb8a88a-b177-5b08-b976-f620b6ee373b','eb834158-0274-521d-b930-c34fe4131fa5','parent'   -- Georges IV Lacha -> David VII Ulu
where not exists (select 1 from public.genealogy_relations where member_a_id='3bb8a88a-b177-5b08-b976-f620b6ee373b' and member_b_id='eb834158-0274-521d-b930-c34fe4131fa5');
insert into public.genealogy_relations (member_a_id, member_b_id, relation_type)
select '5898b997-bf92-5d02-acef-b45b992acda2','6a426ce7-4621-5b1a-a7f5-6c6453957321','parent'   -- Jean II de Deux-Ponts -> Madeleine-Catherine
where not exists (select 1 from public.genealogy_relations where member_a_id='5898b997-bf92-5d02-acef-b45b992acda2' and member_b_id='6a426ce7-4621-5b1a-a7f5-6c6453957321');
