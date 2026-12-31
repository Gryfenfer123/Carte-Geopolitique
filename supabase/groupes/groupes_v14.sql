-- Groupes — nouveau classement (6 domaines + région), couleurs distinctes, note interne retirée
-- Demande de Martin, 2026-12-31. Sources : voir docs/sources/groupes.md. Aucune suppression ; rejouable.
--
-- Copie récupérable des valeurs remplacées :
--   Anciennes familles (préfixe de category_id, uniquement les organisations) :
--     35cd4fb2-a631-5ae1-91b8-9dcd8f08d1b6 Institutions politiques : ASEAN, Commonwealth, Conseil de sécurité, Schengen, FAO, OIF, OIM, OIT, OMS, ONU, UNESCO, UNICEF, Union africaine, Union européenne
--     76d6f366-9ad6-5275-9901-94e8a5e3c428 Organisations économiques et commerciales : ACEUM, Banque mondiale, EEE, FMI, Mercosur, OCDE, OMC, Zone euro
--     3ad21391-c887-5e85-9e5e-d2c9cef73a0f Puissances et ressources : BRICS, OPEP
--     ca42851c-ce4d-5cb1-9c4a-6886902dfae0 Alliances militaires et sécurité : OCS, OTAN
--     gcat-forums Forums de concertation : G7, G20
--     gcat-regional Organisations régionales et de coopération : CEI, Conseil de l'Europe, Ligue arabe, OCI
--   Anciennes couleurs : Conseil de sécurité #5b9fe0, Mercosur #5b9fe0, OMC #c07de0.
--   Ancienne phrase de la fiche « UE — États membres (27) » (1ba906fb-210f-5d95-8bb4-3c5dbf863a94) :
--     « Ce groupe sert notamment d'ancrage pour les entrées de dossier transversales concernant l'UE dans son ensemble (ex. dépendance énergétique au gaz russe, ci-dessous), qui ne peuvent pas être rattachées à un seul pays. »

alter table public.groups add column if not exists region text;

insert into public.group_categories (id, name)
select v.id, v.name from (values
  ('gfam-securite', 'Sécurité'),
  ('gfam-onu', 'Système des Nations unies'),
  ('gfam-regions', 'Unions et organisations régionales'),
  ('gfam-puissances', 'Clubs de puissances'),
  ('gfam-economie', 'Commerce, économie et énergie'),
  ('gfam-culture', 'Langue, histoire et religion')
) as v(id, name)
where not exists (select 1 from public.group_categories c where c.id = v.id);

-- « region is null » : un classement déjà posé (ou corrigé à la main ensuite) n'est pas écrasé.
update public.groups g set category_id = v.famille, region = v.region
from (values
  ('ffdd3a51-8c60-53f0-baa3-bbb944672416', 'gfam-securite', 'europe'),     -- OTAN
  ('7d4d5fb8-cb64-5dfb-a365-12d4dd990621', 'gfam-securite', 'monde'),      -- Conseil de sécurité
  ('5710c839-52c8-5c31-bcfb-51f3e5ebdaa6', 'gfam-securite', 'asie'),       -- OCS
  ('bb7aad6f-281a-4309-9409-d8126209c2da', 'gfam-onu', 'monde'),           -- ONU
  ('39f780f6-2a02-46d4-8b52-4d341e023d71', 'gfam-onu', 'monde'),           -- OMS
  ('625ac634-e5e3-4366-a541-c51beaa20e5e', 'gfam-onu', 'monde'),           -- UNESCO
  ('79790612-0a7e-4742-9f8a-c5bf210cae22', 'gfam-onu', 'monde'),           -- UNICEF
  ('ac6eb093-f645-4cc7-93c2-5a495bc53b6f', 'gfam-onu', 'monde'),           -- OIT
  ('f5307263-855d-46ff-a11c-58be63dfdf6b', 'gfam-onu', 'monde'),           -- FAO
  ('39a63ca5-407b-4efa-b820-3542522132a2', 'gfam-onu', 'monde'),           -- OIM
  ('938d6ca4-833a-4dfd-8e10-79d68e339c61', 'gfam-onu', 'monde'),           -- FMI
  ('23992294-a3ec-49d4-b0a8-6aad04374521', 'gfam-onu', 'monde'),           -- Banque mondiale
  ('2d2f1d60-d18b-5e4e-bcdc-60e89f9beb31', 'gfam-regions', 'europe'),      -- Union européenne
  ('aa9f75b9-608d-502d-910e-9809a5339286', 'gfam-regions', 'europe'),      -- Zone euro
  ('c909ab46-444e-5423-99ac-4fdda6258ca4', 'gfam-regions', 'europe'),      -- Espace Schengen
  ('44a94413-fb30-4be0-aa67-41c4b5e38b2b', 'gfam-regions', 'europe'),      -- EEE
  ('0d8cfcbb-0999-4887-8353-0dc4e8a40203', 'gfam-regions', 'europe'),      -- Conseil de l'Europe
  ('565cacee-683e-5358-a91c-5844b5f359d8', 'gfam-regions', 'afrique'),     -- Union africaine
  ('be08c6c8-8ed7-5635-9a41-ae064864b563', 'gfam-regions', 'asie'),        -- ASEAN
  ('96703b5a-5629-5ec5-bec0-586ec8a84006', 'gfam-regions', 'ameriques'),   -- Mercosur
  ('c54ab871-ebf3-455f-b3ce-a10b2ef61214', 'gfam-regions', 'ameriques'),   -- ACEUM
  ('08472fdd-0843-40fe-be6d-e35be3e14e70', 'gfam-regions', 'asie'),        -- CEI
  ('143dce9c-482c-4232-a6e0-69df15c42d77', 'gfam-regions', 'asie'),        -- Ligue arabe
  ('2a279a08-863e-47c9-ab94-d18ca4f8e69f', 'gfam-puissances', 'monde'),    -- G7
  ('fec6d853-6fa8-41f2-a1fe-fe96899101a7', 'gfam-puissances', 'monde'),    -- G20
  ('3e588683-a4db-5515-b27c-5b8564734bb8', 'gfam-puissances', 'monde'),    -- BRICS
  ('82d12ce5-37e1-576d-add1-768bec60b2bd', 'gfam-economie', 'monde'),      -- OMC
  ('e7dc2f53-4cbb-42aa-8673-bb9e35f58bd4', 'gfam-economie', 'monde'),      -- OCDE
  ('8b93cc1b-7329-5502-9ad6-b5d6763063b9', 'gfam-economie', 'monde'),      -- OPEP
  ('e4efe5da-fc93-5a6e-816c-d87123f73ed7', 'gfam-culture', 'monde'),       -- OIF
  ('453552b4-e81e-53ba-8317-1928ec4521cd', 'gfam-culture', 'monde'),       -- Commonwealth
  ('ac0cf310-3ee2-43b1-b647-f779b39669ad', 'gfam-culture', 'monde')        -- OCI
) as v(id, famille, region)
where g.id::text = v.id and g.region is null;

update public.groups set color = '#ef6c00' where id::text = '7d4d5fb8-cb64-5dfb-a365-12d4dd990621' and color = '#5b9fe0';
update public.groups set color = '#26c6da' where id::text = '96703b5a-5629-5ec5-bec0-586ec8a84006' and color = '#5b9fe0';
update public.groups set color = '#ffab91' where id::text = '82d12ce5-37e1-576d-add1-768bec60b2bd' and color = '#c07de0';

update public.dossier_entries
set body_html = replace(body_html, ' Ce groupe sert notamment d''ancrage pour les entrées de dossier transversales concernant l''UE dans son ensemble (ex. dépendance énergétique au gaz russe, ci-dessous), qui ne peuvent pas être rattachées à un seul pays.', '')
where id::text = '1ba906fb-210f-5d95-8bb4-3c5dbf863a94';
