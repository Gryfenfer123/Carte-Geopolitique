-- design_v7 — Dirigeants : date « confirmée » + trois corrections trouvées en rapprochant la base de Wikidata (chantier design, 2026-12-27)
-- Idempotente, sans suppression de données.
--
-- start_verified : la date de prise de poste n'est AFFICHÉE que si elle est confirmée par une source autre que Wikipédia/Wikidata seul
-- (règle du projet : Wikidata = piste). Les dates non confirmées sont gardées en base, mais cachées, en attendant un contrôle.
--
-- Corrections (sources : voir docs/sources/design.md, § « Dirigeants : photos, dates et corrections ») :
--   CAN  « Mike Carney »       -> « Mark Carney »        (Premier ministre du Canada ; pm.gc.ca)
--   IRL  « Cathrine Connolly » -> « Catherine Connolly » (présidente de l'Irlande ; president.ie)
--   UKR  « Première ministre » -> « Premier ministre »   (Serhii Koretskyi, nommé le 16 juillet 2026 ; kmu.gov.ua)

begin;

alter table public.country_leaders add column if not exists start_verified boolean not null default false;

update public.country_leaders set name = 'Mark Carney'        where country_id = 'CAN' and name = 'Mike Carney';
update public.country_leaders set name = 'Catherine Connolly' where country_id = 'IRL' and name = 'Cathrine Connolly';
update public.country_leaders set status = 'Premier ministre' where country_id = 'UKR' and name = 'Serhiï Koretsky' and status = 'Première ministre';

commit;
