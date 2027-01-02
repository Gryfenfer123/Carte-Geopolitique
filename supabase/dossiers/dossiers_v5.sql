-- dossiers_v5 (2027-01-02, demande de Martin : dernières données partout) : fiches pays, dirigeants et Knesset.
-- Idempotente, aucune suppression. Valeurs d'avant : dirigeants terminés gardés (end_date) ; Serbie : la ligne
-- « Radomir Saicic / Président de la République / sans date » est remplacée (élu, pas encore investi) ;
-- Knesset : l'ancienne composition est ajoutée à l'historique de la fiche. Sources : docs/sources/dossiers.md.
-- Ancienne ligne SRB (copie) : name=Radomir Saicic, status=Président de la République, position=1, start_date, end_date, wikidata_id, identity_source vides, start_verified=false, créée le 2026-10-03 14:58:17.

-- Suisse : présidence 2027
insert into public.country_leaders (country_id, status, name, position, start_date, start_precision, identity_source, start_verified)
select country_id, status, 'Ignazio Cassis', position, date '2027-01-01', start_precision, 'https://www.eda.admin.ch/en/presidency-2027', true
from public.country_leaders
where country_id = 'CHE' and name = 'Guy Parmelin' and status = 'Président du Conseil fédéral'
  and not exists (select 1 from public.country_leaders where country_id = 'CHE' and name = 'Ignazio Cassis' and end_date is null);
update public.country_leaders set end_date = date '2026-12-31'
where country_id = 'CHE' and name = 'Guy Parmelin' and end_date is null;

-- Bosnie-Herzégovine : présidence entrée en fonction le 16/11/2026
insert into public.country_leaders (country_id, status, name, position, start_date, start_precision, identity_source, start_verified)
select country_id, status, 'Darijana Filipović', position, date '2026-11-16', start_precision,
  'https://europeanwesternbalkans.com/2026/11/16/newly-elected-members-of-bih-presidency-assume-office/', true
from public.country_leaders
where country_id = 'BIH' and name = 'Željko Komšić'
  and not exists (select 1 from public.country_leaders where country_id = 'BIH' and name = 'Darijana Filipović' and end_date is null);
update public.country_leaders set end_date = date '2026-11-16'
where country_id = 'BIH' and name = 'Željko Komšić' and end_date is null;

-- Serbie : président par intérim tant que le président élu n'a pas prêté serment
update public.country_leaders
set name = 'Aleksandar Čupić', status = 'Président de la République par intérim', start_date = null, start_verified = false,
  identity_source = 'https://www.parlament.gov.rs/ (Vršilac dužnosti predsednika Republike)', wikidata_id = null,
  photo_file = null, photo_author = null, photo_license = null, synced_at = null
where country_id = 'SRB' and name = 'Radomir Saicic' and end_date is null;

-- Israël : 26e Knesset (élection du 27/10/2026, installée le 10/11/2026)
with neuf(h) as (values (jsonb_build_object(
  'title', 'Knesset - 26ème législature - Depuis novembre 2026',
  'source', 'Président : Matan Kahana. Résultats de la commission électorale centrale, élection du 27/10/2026.',
  'totalSeats', 120,
  'parties', jsonb_build_array(
    jsonb_build_object('name','Liste unifiée','color','#ac2020','seats',11),
    jsonb_build_object('name','Ra''am','color','#0e8b1c','seats',8),
    jsonb_build_object('name','Les Démocrates','color','#ee1f11','seats',8),
    jsonb_build_object('name','Beyahad (Ensemble)','color','#94b4ff','seats',12),
    jsonb_build_object('name','Yashar','color','#2cdfe2','seats',21),
    jsonb_build_object('name','Israel Beytenou','color','#97b4b4','seats',7),
    jsonb_build_object('name','Likoud','color','#218cde','seats',27),
    jsonb_build_object('name','Judaïsme unifié de la Torah','color','#2e3f66','seats',7),
    jsonb_build_object('name','Force juive','color','#944300','seats',7),
    jsonb_build_object('name','Shas','color','#1e1a1a','seats',6),
    jsonb_build_object('name','Parti sioniste religieux','color','#17004d','seats',6)))))
update public.dossier_entries e
set history = coalesce(e.history, '[]'::jsonb) || jsonb_build_array(jsonb_build_object(
      'title', e.title, 'hemicycle', e.hemicycle_data, 'archivedAt', (extract(epoch from now()) * 1000)::bigint)),
    title = neuf.h ->> 'title', hemicycle_data = neuf.h, updated_at = now()
from neuf
where e.id = '9e60d6fe-4f94-483e-a5bb-eae781ba7433' and e.title like '%25ème législature%';
