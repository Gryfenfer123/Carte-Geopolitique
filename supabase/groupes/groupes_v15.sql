-- Groupes : ajoute les îles Cook et Niue, présentes sur la carte mais absentes de la table des pays.
-- Sans elles, les comptes de l'OMS, de l'UNESCO, de la FAO, de l'OIT et de l'OIM étaient trop bas.
-- Sources (consultées le 31/12/2026, voir docs/sources/groupes.md) :
--   OMS    https://www.who.int/countries (Cook et Niue)
--   UNESCO Basic Texts 2026, section Q (Cook 1989, Niue 1993)
--   FAO    https://www.fao.org/legal/home/Membership-of-FAO/en (Cook 1985, Niue 1999)
--   OIT    https://www.ilo.org/about-ilo/ilo-member-states (Cook seulement)
--   OIM    https://www.iom.int/member-states (Cook seulement)
-- Rejouable, aucune suppression.

insert into countries (id, name_fr, continent)
values ('COK', 'Îles Cook', 'Oceania'), ('NIU', 'Niue', 'Oceania')
on conflict (id) do nothing;

insert into group_members (group_id, country_id, status, status_rank)
select g.id, v.country_id, 'Membre', 0
from (values
  ('39f780f6-2a02-46d4-8b52-4d341e023d71', 'COK'), ('39f780f6-2a02-46d4-8b52-4d341e023d71', 'NIU'),
  ('625ac634-e5e3-4366-a541-c51beaa20e5e', 'COK'), ('625ac634-e5e3-4366-a541-c51beaa20e5e', 'NIU'),
  ('f5307263-855d-46ff-a11c-58be63dfdf6b', 'COK'), ('f5307263-855d-46ff-a11c-58be63dfdf6b', 'NIU'),
  ('ac6eb093-f645-4cc7-93c2-5a495bc53b6f', 'COK'),
  ('39a63ca5-407b-4efa-b820-3542522132a2', 'COK')
) as v(group_id, country_id)
join groups g on g.id::text = v.group_id
on conflict (group_id, country_id) do nothing;

-- Les textes « Composition et statuts » disaient que ces pays n'étaient pas sur la carte : corrigé.
update dossier_entries set body_html = replace(body_html, 'les îles Cook, ces dernières absentes de la carte)', 'les îles Cook)')
where id = 'f4454141-4879-46e6-bfcb-641fc8efa830';
update dossier_entries set body_html = replace(body_html, '<b>Sur la carte : 192 pays.</b> Deux membres ne sont pas sur la carte (Îles Cook et Niue, qui ne sont pas membres de l''ONU). Le', 'Deux membres ne sont pas membres de l''ONU : les îles Cook et Niue. Le')
where id = '2f01d785-0d8d-42ad-a054-7bf1227a633a';
update dossier_entries set body_html = replace(body_html, 'Les îles Cook et Niue, membres, ne figurent pas sur la carte. ', '')
where id = '89531c35-d116-4427-b077-eecca41b2caa';
update dossier_entries set body_html = replace(body_html, 'les îles Cook (absentes de la carte)', 'les îles Cook')
where id = '08069ceb-0537-4a21-8382-ad0373f868a3';
update dossier_entries set body_html = replace(body_html, ' (ces deux dernières ne figurent pas sur la carte)', '')
where id = '2812379d-5ad1-467d-b340-9edb74687f43';
