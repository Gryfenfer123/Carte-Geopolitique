-- groupes_v6 — vérification des listes imprécises (2026-12-26), chantier « groupes ».
-- Sources : voir docs/sources/groupes.md, section « Vérification des listes — 26 décembre 2026 ».
-- Idempotente, non destructive (aucune ligne supprimée ; des lignes ajoutées ou précisées), RLS inchangée.
-- Retour arrière : delete from group_members where (group_id, country_id) in (...) pour les ajouts ci-dessous ;
--   update group_members set status='Membre', status_rank=0 where country_id='VEN' (Mercosur) ; textes : voir l'historique Git.
--
-- 1) OTAN : Bosnie-Herzégovine ajoutée au Partenariat pour la paix (16 pays selon la liste officielle, mise à jour le 12 mai 2025) ;
--    Dialogue méditerranéen (7) et Initiative de coopération d'Istanbul (4) ajoutés pour que les 35 partenaires de l'OTAN y soient.
-- 2) Mercosur : Venezuela = « Membre suspendu » ; 7 États associés ajoutés.
-- 3) Textes de dossier corrigés (PfP 16, Mercosur, UE candidats/Géorgie, Conseil de sécurité) + lien de source erroné remplacé.

with otan as (select 'ffdd3a51-8c60-53f0-baa3-bbb944672416'::uuid as id)
insert into group_members (group_id, country_id, status, status_rank)
select otan.id, v.iso, v.st, v.rk
from otan, (values
  ('BIH','Partenaire pour la paix',1),
  ('DZA','Dialogue méditerranéen',2),('EGY','Dialogue méditerranéen',2),('ISR','Dialogue méditerranéen',2),
  ('JOR','Dialogue méditerranéen',2),('MRT','Dialogue méditerranéen',2),('MAR','Dialogue méditerranéen',2),('TUN','Dialogue méditerranéen',2),
  ('BHR','Initiative de coopération d''Istanbul',2),('KWT','Initiative de coopération d''Istanbul',2),
  ('QAT','Initiative de coopération d''Istanbul',2),('ARE','Initiative de coopération d''Istanbul',2)
) as v(iso, st, rk)
on conflict (group_id, country_id) do update set status = excluded.status, status_rank = excluded.status_rank;

update group_members set status = 'Membre suspendu', status_rank = 1
where country_id = 'VEN' and group_id = (select id from groups where name = 'Mercosur' and kind = 'organisation');

insert into group_members (group_id, country_id, status, status_rank)
select g.id, v.iso, 'État associé', 2
from (select id from groups where name = 'Mercosur' and kind = 'organisation') g,
     (values ('CHL'),('COL'),('ECU'),('GUY'),('PAN'),('PER'),('SUR')) as v(iso)
on conflict (group_id, country_id) do update set status = excluded.status, status_rank = excluded.status_rank;

-- Textes de dossier ---------------------------------------------------------------------------------------------

-- OTAN — Partenariat pour la paix : 16 pays
update dossier_entries set
  body_html = replace(replace(body_html,
    '15 pays y participent aujourd''hui sans être membres de plein droit de l''OTAN.',
    '16 pays y participent aujourd''hui sans être membres de plein droit de l''OTAN (liste officielle, mise à jour le 12 mai 2025) : Arménie, Autriche, Azerbaïdjan, Bosnie-Herzégovine, Géorgie, Irlande, Kazakhstan, Kirghizistan, Malte, Moldavie, Serbie, Suisse, Tadjikistan, Turkménistan, Ukraine, Ouzbékistan.'),
    'Vérifié le 19 septembre 2026.',
    'Vérifié le 19 septembre 2026 ; liste revérifiée le 26 décembre 2026 (ajout de la Bosnie-Herzégovine).'),
  sources = '[{"url":"https://www.nato.int/cps/en/natohq/topics_50349.htm","label":"Partnership for Peace programme — nato.int"},{"url":"https://www.nato.int/en/what-we-do/partnerships-and-cooperation/natos-partnerships","label":"NATO''s partnerships — nato.int (liste des 16 pays, mise à jour le 12 mai 2025)"}]'::jsonb,
  updated_at = now()
where id = '1395f604-aa75-5c35-bf9a-83af3937e196';

-- OTAN — Les partenaires de l'OTAN : renvoi vers l'organisation (les anciens sous-groupes sont fusionnés)
update dossier_entries set
  body_html = replace(body_html,
    '<p>Dans l''atlas, voir aussi les groupes « OTAN — Partenariat pour la paix » et les autres groupes liés à l''OTAN.</p>',
    '<p>Dans l''atlas, ces 35 partenaires apparaissent dans l''organisation OTAN avec leur statut : Partenaire pour la paix (16), Dialogue méditerranéen (7 : Algérie, Égypte, Israël, Jordanie, Mauritanie, Maroc, Tunisie), Initiative de coopération d''Istanbul (4 : Bahreïn, Koweït, Qatar, Émirats arabes unis), Partenaire dans le monde (8). Biélorussie et Russie (partenariats suspendus) et Afghanistan (suspendu) ne sont pas comptés.</p>'),
  updated_at = now()
where id = '316b96c6-034b-e43b-d428-a8fe066eb505';

-- OTAN — Chine, UE, ONU : renvoi vers les organisations actuelles
update dossier_entries set
  body_html = regexp_replace(body_html,
    '<li><strong>Dans l''atlas :</strong>[^<]*</li>',
    '<li><strong>Dans l''atlas :</strong> voir aussi les organisations « Union européenne » (membres et pays candidats) et « Conseil de sécurité de l''ONU ».</li>'),
  updated_at = now()
where id = 'd4af9c19-0741-18fb-d032-d10fb5a6b3ff';

-- Mercosur : 5 États parties actifs + Venezuela suspendu + 7 États associés ; date d'entrée de la Bolivie corrigée
update dossier_entries set
  body_html = $b$<p>5 États parties actifs : Argentine, Brésil, Paraguay, Uruguay (fondateurs, 1991) et Bolivie (État partie depuis l'entrée en vigueur de son protocole d'adhésion, le 7 août 2024, après le dépôt de son instrument de ratification en juillet 2024).</p><p><b>Cas particulier — Venezuela</b> : État partie mais <b>suspendu</b> de tous ses droits et obligations depuis le 1er décembre 2016 (protocole d'Ushuaia, article 5). Sur la carte, il a le statut « Membre suspendu » (teinte claire pointillée), pas celui de membre actif.</p><p><b>États associés</b> (non comptés comme États parties) : Chili, Colombie, Équateur, Guyana, Panama (depuis décembre 2024), Pérou, Suriname ; statut « État associé » sur la carte.</p><p>Revérifié le 26 décembre 2026 sur les pages officielles du Mercosur.</p>$b$,
  sources = '[{"url":"https://www.mercosur.int/quienes-somos/en-pocas-palabras/","label":"Mercosur — États parties"},{"url":"https://betaweb.mercosur.int/en?p=36341","label":"MERCOSUR countries — mercosur.int (États parties, États associés, suspension du Venezuela)"},{"url":"https://documentos.mercosur.int/simfiles/docreuniones/103541_CMC_2024_ACTA02_ES.docx","label":"Acta CMC 2024 — entrée en vigueur du protocole de la Bolivie (7 août 2024) et Panama État associé"},{"url":"https://www.gub.uy/presidencia/comunicacion/noticias/mercosur-concreto-ingreso-panama-estado-asociado","label":"Mercosur concretó ingreso de Panamá como Estado asociado — Présidence de l''Uruguay, 6 décembre 2024"},{"url":"https://revistasice.com/index.php/ICE/article/download/7971/8254/10328","label":"Casilda Béjar, R., Panamá como Estado Asociado del Mercosur — Información Comercial Española n° 942, 2026"}]'::jsonb,
  updated_at = now()
where id = 'a9790c3e-ee65-5064-ae98-440ee5748c59';

-- UE — Pays candidats : Géorgie (paquet « élargissement » du 4 novembre 2026), feuilles de route
update dossier_entries set
  body_html = replace(regexp_replace(body_html,
    '<p><b>Cas particulier — Géorgie</b>.*?</p>',
    '<p><b>Cas particulier — Géorgie</b> : candidate depuis décembre 2023, mais la Commission européenne conclut, dans son paquet « élargissement » publié le 4 novembre 2026, que le processus d''adhésion de la Géorgie reste de fait à l''arrêt : le pays ne remplit pas les neuf étapes demandées par la Commission (état de droit, droits fondamentaux, espace civique).</p><p><b>Feuilles de route (novembre 2026)</b> : la Commission a présenté des feuilles de route indicatives pour les quatre pays les plus avancés dans les négociations — Monténégro, Albanie, Ukraine et Moldavie.</p>'),
    'Vérifié le 19 septembre 2026.',
    'Vérifié le 19 septembre 2026 ; liste des 9 candidats, Kosovo (non candidat) et Géorgie revérifiés le 26 décembre 2026.'),
  sources = '[{"url":"https://european-union.europa.eu/principles-countries-history/eu-enlargement_fr","label":"Étapes vers l''adhésion — european-union.europa.eu"},{"url":"https://commission.europa.eu/news-and-media/news/assessing-candidate-countries-progress-towards-eu-membership-2026-11-04_en","label":"Assessing candidate countries'' progress towards EU membership — Commission européenne, 4 novembre 2026"},{"url":"https://euneighbourseast.eu/news/latest-news/2026-enlargement-package-shows-that-reform-commitment-delivers-progress-towards-eu-membership/","label":"2026 enlargement package — EU Neighbours East (Géorgie, Moldavie, Ukraine)"},{"url":"https://lasvegassun.com/news/2026/jul/14/its-super-tuesday-for-eu-enlargement-as-4-candidat/","label":"Associated Press, 14 juillet 2026 — neuf pays candidats, Kosovo sans statut de candidat"},{"url":"https://icds.ee/static/icds_analysis_the_state_of_eu_enlargement_at_the_outset_of_2026_blockmans_emerson_february_2026.pdf","label":"Blockmans, S. et Emerson, M., The State of EU Enlargement at the Outset of 2026 — ICDS, février 2026 (analyse de chercheurs)"}]'::jsonb,
  updated_at = now()
where id = 'c18b871f-db98-5fae-9f40-a032eda42cf5';

-- Conseil de sécurité — membres élus : lien de source erroné (ga12345) remplacé par le vrai communiqué (GA/12762)
update dossier_entries set
  body_html = replace(replace(body_html,
    'voir le groupe « P5 »', 'voir les membres permanents de cette organisation'),
    'Vérifié le 19 septembre 2026.',
    'Vérifié le 19 septembre 2026 ; composition 2026 et élus 2027 revérifiées le 26 décembre 2026 sur les pages de l''ONU.'),
  sources = '[{"url":"https://www.un.org/securitycouncil/fr/content/current-members","label":"Current Members — Conseil de sécurité (un.org)"},{"url":"https://press.un.org/en/2026/ga12762.doc.htm","label":"General Assembly Elects Austria, Kyrgyzstan, Portugal, Trinidad and Tobago, Zimbabwe to Security Council — UN meetings coverage GA/12762, 3 juin 2026"},{"url":"https://peacekeeping.un.org/en/node/51307","label":"Five countries elected to serve on UN Security Council — ONU (membres 2026 : Danemark, Grèce, Pakistan, Panama, Somalie)"}]'::jsonb,
  updated_at = now()
where id = '067be3e8-159f-5f2c-a6f7-b56d3450b5cc';
