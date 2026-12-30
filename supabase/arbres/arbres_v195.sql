-- arbres_v195 (2026-12-30) : trois corrections acceptées par Martin (demande n° 5). Idempotente, aucune suppression.
-- Sources : docs/sources/arbres.md, § « Demande n° 5 ».
-- 1) Victoire de Saxe-Cobourg : née en 1786 (et non 1768).
update public.genealogy_members set birth_year = 1786
  where id = '55c3b278-9597-4931-aefc-9c945c953c1f' and birth_year = 1768;
-- 2) Liutgarde : sa mère est Édith d'Angleterre ; le lien qui désignait Adélaïde pointe désormais vers Édith.
update public.genealogy_relations set member_a_id = '0b83dc74-b25e-5efb-97b9-bfe9f4f8f4a0'
  where id = 'be766b98-4392-48f8-b791-65d527850605' and member_a_id = '1b306ff6-2377-4783-9d0e-d4d2105dba79';
-- 3) Sabah II : année de naissance incompatible avec celle de son père, donc laissée vide.
update public.genealogy_members set birth_year = null,
  bio = 'Année de naissance non retenue : les dates publiées sont incompatibles avec celle de son père Jaber Ier.'
  where id = 'c1574d25-8b33-51da-831d-ae7e1c7fd8cf' and birth_year = 1784;
