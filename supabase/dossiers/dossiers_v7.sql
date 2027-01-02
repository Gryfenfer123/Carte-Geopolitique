-- dossiers_v7 (2027-01-02) : capitales fausses ou manquantes. Idempotente, aucune suppression.
-- Copie des anciennes valeurs (pour revenir en arrière) :
--   GBR 'Hamilton' · ITA 'Cité du Vatican' · VAT 'Rome' · ZAF 'Bloemfontein' · KOS vide.
-- ZAF : trois capitales (Pretoria exécutif, Le Cap parlement, Bloemfontein justice) ; convention enseignée : Pretoria.
-- Sources : docs/sources/dossiers.md.
update public.countries set capital = 'Londres' where id = 'GBR' and capital = 'Hamilton';
update public.countries set capital = 'Rome' where id = 'ITA' and capital = 'Cité du Vatican';
update public.countries set capital = 'Cité du Vatican' where id = 'VAT' and capital = 'Rome';
update public.countries set capital = 'Pretoria' where id = 'ZAF' and capital = 'Bloemfontein';
update public.countries set capital = 'Pristina' where id = 'KOS' and capital is null;
