-- groupes_v8 — 9 nouvelles organisations : G7, G20, ACEUM (ex-ALENA), CEI, Conseil de l'Europe,
-- EEE, Ligue arabe, OCDE, OCI (chantier « groupes », 2026-12-27).
-- Prérequis : groupes_v5 (statuts) et groupes_v7 (founded_year) exécutés.
-- Sources : docs/sources/groupes.md, section « Ajout de 9 organisations — 27 décembre 2026 ».
-- Idempotente (on peut la rejouer), non destructive (que des ajouts), RLS inchangée.
-- Listes vérifiées le 27 décembre 2026 : à relire quand l'organisation change (voir le journal).

-- 1) Deux nouvelles familles pour distinguer les types d'organisations
insert into group_categories (id, name) values
  ('gcat-forums',   'Forums de concertation'),
  ('gcat-regional', 'Organisations régionales et de coopération')
on conflict (id) do nothing;

-- La Palestine (PSE) est sur la carte mais pas encore dans la table des pays.
insert into countries (id, name_fr, continent) values ('PSE', 'Palestine', 'Asia')
on conflict (id) do nothing;

-- 2) Les 9 organisations (couleurs différentes de celles déjà utilisées)
insert into groups (name, color, category_id, kind, founded_year, founded_note)
select v.name, v.color, v.cat, 'organisation', v.y, v.n
from (values
  ('G7', '#78909c', 'gcat-forums', 1975,
   'Premier sommet à Rambouillet en 1975 (6 pays) ; le Canada rejoint en 1976, l''Union européenne participe depuis 1977. Forum informel, sans traité ni secrétariat.'),
  ('G20', '#f06292', 'gcat-forums', 1999,
   'Créé en septembre 1999 par les ministres des Finances du G7 (première réunion à Berlin, décembre 1999) ; premier sommet des chefs d''État et de gouvernement en novembre 2008 à Washington.'),
  ('ACEUM (ex-ALENA)', '#a5c93c', '76d6f366-9ad6-5275-9901-94e8a5e3c428', 2020,
   'Accord Canada–États-Unis–Mexique (USMCA / CUSMA / T-MEC), en vigueur le 1er juillet 2020. Il remplace l''ALENA (en vigueur depuis le 1er janvier 1994).'),
  ('CEI (Communauté des États indépendants)', '#8c2f39', 'gcat-regional', 1991,
   'Accord de Minsk du 8 décembre 1991, élargi à Alma-Ata le 21 décembre 1991.'),
  ('Conseil de l''Europe', '#3f51b5', 'gcat-regional', 1949,
   'Traité de Londres, 5 mai 1949 (10 États fondateurs). Siège à Strasbourg. Distinct de l''Union européenne.'),
  ('EEE (Espace économique européen)', '#14a3a3', '76d6f366-9ad6-5275-9901-94e8a5e3c428', 1994,
   'Accord signé à Porto le 2 mai 1992, en vigueur le 1er janvier 1994 ; le Liechtenstein est devenu partie le 1er mai 1995.'),
  ('Ligue arabe', '#2e7d32', 'gcat-regional', 1945,
   'Pacte du Caire, 22 mars 1945 (6 États fondateurs, le Yémen les rejoint en mai 1945). Siège au Caire.'),
  ('OCDE (Organisation de coopération et de développement économiques)', '#8e24aa', '76d6f366-9ad6-5275-9901-94e8a5e3c428', 1961,
   'Convention signée à Paris le 14 décembre 1960, en vigueur le 30 septembre 1961 (elle succède à l''OECE). Siège à Paris.'),
  ('OCI (Organisation de la coopération islamique)', '#5d4037', 'gcat-regional', 1969,
   'Sommet de Rabat, 25 septembre 1969 (sous le nom d''Organisation de la conférence islamique) ; nom actuel depuis juin 2011. Siège à Djeddah.')
) as v(name, color, cat, y, n)
where not exists (select 1 from groups g where g.name = v.name and g.kind = 'organisation');

-- 3) Membres : (organisation, pays ISO A3, statut, rang) — rang 0 = membre à part entière, > 0 = plus clair sur la carte
with m(org, iso, st, rk) as (values
  -- G7 (7 pays ; l'Union européenne y participe mais n'a pas de territoire propre sur la carte : voir le dossier)
  ('G7','CAN','Membre',0),('G7','FRA','Membre',0),('G7','DEU','Membre',0),('G7','ITA','Membre',0),
  ('G7','JPN','Membre',0),('G7','GBR','Membre',0),('G7','USA','Membre',0),
  -- G20 (19 pays ; + Union européenne et Union africaine, voir le dossier)
  ('G20','ARG','Membre',0),('G20','AUS','Membre',0),('G20','BRA','Membre',0),('G20','CAN','Membre',0),
  ('G20','CHN','Membre',0),('G20','FRA','Membre',0),('G20','DEU','Membre',0),('G20','IND','Membre',0),
  ('G20','IDN','Membre',0),('G20','ITA','Membre',0),('G20','JPN','Membre',0),('G20','KOR','Membre',0),
  ('G20','MEX','Membre',0),('G20','RUS','Membre',0),('G20','SAU','Membre',0),('G20','ZAF','Membre',0),
  ('G20','TUR','Membre',0),('G20','GBR','Membre',0),('G20','USA','Membre',0),
  -- ACEUM
  ('ACEUM (ex-ALENA)','CAN','Membre',0),('ACEUM (ex-ALENA)','MEX','Membre',0),('ACEUM (ex-ALENA)','USA','Membre',0),
  -- CEI : 9 membres, 1 membre associé
  ('CEI (Communauté des États indépendants)','ARM','Membre',0),
  ('CEI (Communauté des États indépendants)','AZE','Membre',0),
  ('CEI (Communauté des États indépendants)','BLR','Membre',0),
  ('CEI (Communauté des États indépendants)','KAZ','Membre',0),
  ('CEI (Communauté des États indépendants)','KGZ','Membre',0),
  ('CEI (Communauté des États indépendants)','MDA','Membre (retrait en cours, effectif le 8 avril 2027)',1),
  ('CEI (Communauté des États indépendants)','RUS','Membre',0),
  ('CEI (Communauté des États indépendants)','TJK','Membre',0),
  ('CEI (Communauté des États indépendants)','UZB','Membre',0),
  ('CEI (Communauté des États indépendants)','TKM','Membre associé',1),
  -- Conseil de l'Europe : 46 États membres
  ('Conseil de l''Europe','ALB','Membre',0),('Conseil de l''Europe','AND','Membre',0),('Conseil de l''Europe','ARM','Membre',0),
  ('Conseil de l''Europe','AUT','Membre',0),('Conseil de l''Europe','AZE','Membre',0),('Conseil de l''Europe','BEL','Membre',0),
  ('Conseil de l''Europe','BIH','Membre',0),('Conseil de l''Europe','BGR','Membre',0),('Conseil de l''Europe','HRV','Membre',0),
  ('Conseil de l''Europe','CYP','Membre',0),('Conseil de l''Europe','CZE','Membre',0),('Conseil de l''Europe','DNK','Membre',0),
  ('Conseil de l''Europe','EST','Membre',0),('Conseil de l''Europe','FIN','Membre',0),('Conseil de l''Europe','FRA','Membre',0),
  ('Conseil de l''Europe','GEO','Membre',0),('Conseil de l''Europe','DEU','Membre',0),('Conseil de l''Europe','GRC','Membre',0),
  ('Conseil de l''Europe','HUN','Membre',0),('Conseil de l''Europe','ISL','Membre',0),('Conseil de l''Europe','IRL','Membre',0),
  ('Conseil de l''Europe','ITA','Membre',0),('Conseil de l''Europe','LVA','Membre',0),('Conseil de l''Europe','LIE','Membre',0),
  ('Conseil de l''Europe','LTU','Membre',0),('Conseil de l''Europe','LUX','Membre',0),('Conseil de l''Europe','MLT','Membre',0),
  ('Conseil de l''Europe','MDA','Membre',0),('Conseil de l''Europe','MCO','Membre',0),('Conseil de l''Europe','MNE','Membre',0),
  ('Conseil de l''Europe','NLD','Membre',0),('Conseil de l''Europe','MKD','Membre',0),('Conseil de l''Europe','NOR','Membre',0),
  ('Conseil de l''Europe','POL','Membre',0),('Conseil de l''Europe','PRT','Membre',0),('Conseil de l''Europe','ROU','Membre',0),
  ('Conseil de l''Europe','SMR','Membre',0),('Conseil de l''Europe','SRB','Membre',0),('Conseil de l''Europe','SVK','Membre',0),
  ('Conseil de l''Europe','SVN','Membre',0),('Conseil de l''Europe','ESP','Membre',0),('Conseil de l''Europe','SWE','Membre',0),
  ('Conseil de l''Europe','CHE','Membre',0),('Conseil de l''Europe','TUR','Membre',0),('Conseil de l''Europe','UKR','Membre',0),
  ('Conseil de l''Europe','GBR','Membre',0),
  -- EEE : les 27 États de l'UE sont ajoutés plus bas (depuis l'organisation « Union européenne »), + 3 États de l'AELE
  ('EEE (Espace économique européen)','ISL','Membre (État de l''AELE)',0),
  ('EEE (Espace économique européen)','LIE','Membre (État de l''AELE)',0),
  ('EEE (Espace économique européen)','NOR','Membre (État de l''AELE)',0),
  -- Ligue arabe : 22 membres
  ('Ligue arabe','DZA','Membre',0),('Ligue arabe','BHR','Membre',0),('Ligue arabe','COM','Membre',0),('Ligue arabe','DJI','Membre',0),
  ('Ligue arabe','EGY','Membre',0),('Ligue arabe','IRQ','Membre',0),('Ligue arabe','JOR','Membre',0),('Ligue arabe','KWT','Membre',0),
  ('Ligue arabe','LBN','Membre',0),('Ligue arabe','LBY','Membre',0),('Ligue arabe','MRT','Membre',0),('Ligue arabe','MAR','Membre',0),
  ('Ligue arabe','OMN','Membre',0),('Ligue arabe','PSE','Membre',0),('Ligue arabe','QAT','Membre',0),('Ligue arabe','SAU','Membre',0),
  ('Ligue arabe','SOM','Membre',0),('Ligue arabe','SDN','Membre',0),('Ligue arabe','SYR','Membre',0),('Ligue arabe','TUN','Membre',0),
  ('Ligue arabe','ARE','Membre',0),('Ligue arabe','YEM','Membre',0)
)
insert into group_members (group_id, country_id, status, status_rank)
select g.id, m.iso, m.st, m.rk from m join groups g on g.name = m.org and g.kind = 'organisation'
on conflict (group_id, country_id) do update set status = excluded.status, status_rank = excluded.status_rank;

-- EEE : les 27 États membres de l'Union européenne
insert into group_members (group_id, country_id, status, status_rank)
select e.id, um.country_id, 'Membre (État de l''UE)', 0
from groups e
join groups u on u.name = 'Union européenne' and u.kind = 'organisation'
join group_members um on um.group_id = u.id and um.status = 'Membre'
where e.name = 'EEE (Espace économique européen)' and e.kind = 'organisation'
on conflict (group_id, country_id) do update set status = excluded.status, status_rank = excluded.status_rank;

-- OCDE : 38 membres + 8 pays en cours d'adhésion (rang 1 = plus clair)
with m(iso, st, rk) as (values
  ('AUS','Membre',0),('AUT','Membre',0),('BEL','Membre',0),('CAN','Membre',0),('CHL','Membre',0),('COL','Membre',0),
  ('CRI','Membre',0),('CZE','Membre',0),('DNK','Membre',0),('EST','Membre',0),('FIN','Membre',0),('FRA','Membre',0),
  ('DEU','Membre',0),('GRC','Membre',0),('HUN','Membre',0),('ISL','Membre',0),('IRL','Membre',0),('ISR','Membre',0),
  ('ITA','Membre',0),('JPN','Membre',0),('LVA','Membre',0),('LTU','Membre',0),('LUX','Membre',0),('MEX','Membre',0),
  ('NLD','Membre',0),('NZL','Membre',0),('NOR','Membre',0),('POL','Membre',0),('PRT','Membre',0),('SVK','Membre',0),
  ('SVN','Membre',0),('KOR','Membre',0),('ESP','Membre',0),('SWE','Membre',0),('CHE','Membre',0),('TUR','Membre',0),
  ('GBR','Membre',0),('USA','Membre',0),
  ('ARG','Pays candidat à l''adhésion',1),('BRA','Pays candidat à l''adhésion',1),('BGR','Pays candidat à l''adhésion',1),
  ('HRV','Pays candidat à l''adhésion',1),('IDN','Pays candidat à l''adhésion',1),('PER','Pays candidat à l''adhésion',1),
  ('ROU','Pays candidat à l''adhésion',1),('THA','Pays candidat à l''adhésion',1)
)
insert into group_members (group_id, country_id, status, status_rank)
select g.id, m.iso, m.st, m.rk from m
join groups g on g.name = 'OCDE (Organisation de coopération et de développement économiques)' and g.kind = 'organisation'
on conflict (group_id, country_id) do update set status = excluded.status, status_rank = excluded.status_rank;

-- OCI : 57 États membres (Syrie : membre depuis 1972, suspendue en 2012, réintégrée le 7 mars 2025)
with m(iso) as (values
  ('AZE'),('JOR'),('AFG'),('ALB'),('ARE'),('IDN'),('UZB'),('UGA'),('IRN'),('PAK'),('BHR'),('BRN'),('BGD'),('BEN'),('BFA'),
  ('TJK'),('TUR'),('TKM'),('TCD'),('TGO'),('TUN'),('DZA'),('DJI'),('SAU'),('SEN'),('SDN'),('SYR'),('SUR'),('SLE'),('SOM'),
  ('IRQ'),('OMN'),('GAB'),('GMB'),('GUY'),('GIN'),('GNB'),('PSE'),('COM'),('KGZ'),('QAT'),('KAZ'),('CMR'),('CIV'),('KWT'),
  ('LBN'),('LBY'),('MDV'),('MLI'),('MYS'),('EGY'),('MAR'),('MRT'),('MOZ'),('NER'),('NGA'),('YEM')
)
insert into group_members (group_id, country_id, status, status_rank)
select g.id, m.iso, 'Membre', 0 from m
join groups g on g.name = 'OCI (Organisation de la coopération islamique)' and g.kind = 'organisation'
on conflict (group_id, country_id) do update set status = excluded.status, status_rank = excluded.status_rank;

-- 4) Un court dossier « Composition et statuts » par organisation (texte sourcé, daté)
with d(org, body, src) as (values
  ('G7',
   '<p>Forum informel de 7 pays : Allemagne, Canada, États-Unis, France, Italie, Japon, Royaume-Uni. L''Union européenne participe aux travaux depuis 1977 mais n''est pas comptée parmi les « 7 » et n''assure pas la présidence tournante (ordre : France, États-Unis, Royaume-Uni, Allemagne, Japon, Italie, Canada). Il n''y a ni traité ni secrétariat permanent.</p><p><b>Russie</b> : membre du G8 de 1997 à 2014, suspendue après l''annexion de la Crimée ; elle n''est plus invitée.</p><p>Présidence 2026 : France (sommet d''Évian, 15-17 juin 2026) ; présidence 2027 : États-Unis. Liste vérifiée le 27 décembre 2026.</p>',
   '[{"url":"https://www.international.gc.ca/world-monde/international_relations-relations_internationales/G7/index.aspx?lang=eng","label":"Gouvernement du Canada — Le Canada et le G7 (membres, UE depuis 1977, ordre des présidences)"},{"url":"https://www.diplomatie.gouv.fr/en/the-ministry-in-action/contributing-to-sustainable-balanced-globalization/summits-and-global-issues/france-s-action-in-the-g7","label":"Ministère français de l''Europe et des Affaires étrangères — L''action de la France au sein du G7"},{"url":"https://www.elysee.fr/en/G7evian/2026/11/12/joint-declaration-following-the-g7-foreign-ministers-meeting-in-paris-on-9-and-10-november-2026","label":"Élysée — Déclaration des ministres des Affaires étrangères du G7, Paris, 9-10 novembre 2026"}]'),
  ('G20',
   '<p>19 pays : Afrique du Sud, Allemagne, Arabie saoudite, Argentine, Australie, Brésil, Canada, Chine, Corée du Sud, États-Unis, France, Inde, Indonésie, Italie, Japon, Mexique, Royaume-Uni, Russie, Turquie.</p><p>Deux membres ne sont pas des pays et n''apparaissent donc pas sur la carte : l''<b>Union européenne</b> et l''<b>Union africaine</b> (membre permanent depuis le sommet de New Delhi, septembre 2023). Forum informel, sans secrétariat permanent. Présidence 2026 : États-Unis. Liste vérifiée le 27 décembre 2026.</p>',
   '[{"url":"https://g20.org/?p=2956","label":"G20 — Membres"},{"url":"https://www.elysee.fr/en/G7evian/2025/12/13/what-is-the-g7-1","label":"Élysée — Qu''est-ce que le G7 ? (liste des 19 pays du G20, UE, Union africaine, présidence 2026)"},{"url":"https://banque-france.fr/en/banque-de-france/strong-transparent-governance/international-ecosystem","label":"Banque de France — Le G20 (création en 1999, sommets depuis 2008)"}]'),
  ('ACEUM (ex-ALENA)',
   '<p>Accord Canada–États-Unis–Mexique : trois États parties (Canada, États-Unis, Mexique). Il a remplacé l''<b>ALENA</b> le 1er juillet 2020 (l''ALENA, en vigueur depuis 1994, n''existe donc plus). Selon le pays, l''accord s''appelle ACEUM (Canada, version française), USMCA (États-Unis, « T-MEC » au Mexique).</p><p><b>À suivre</b> : le premier examen conjoint du 1er juillet 2026 n''a pas abouti à une prolongation de 16 ans ; l''accord reste en vigueur avec des examens annuels, jusqu''à une prolongation ou son expiration le 1er juillet 2036. Les parties peuvent donc changer d''attitude sans que la liste des membres ne change. Vérifié le 27 décembre 2026.</p>',
   '[{"url":"https://ustr.gov/trade-agreements/free-trade-agreements/united-states-mexico-canada-agreement","label":"USTR — United States-Mexico-Canada Agreement (en vigueur le 1er juillet 2020)"},{"url":"https://ustr.gov/issue-areas/enforcement/dispute-settlement-proceedings/fta-dispute-settlement/usmca","label":"USTR — l''ACEUM remplace l''ALENA"},{"url":"https://sdg.iisd.org/news/new-trade-agreement-between-us-mexico-and-canada-enters-into-force/","label":"IISD — nouvel accord entre les États-Unis, le Mexique et le Canada en vigueur (noms USMCA, CUSMA, T-MEC)"}]'),
  ('CEI (Communauté des États indépendants)',
   '<p>9 États membres : Arménie, Azerbaïdjan, Biélorussie, Kazakhstan, Kirghizistan, Moldavie, Ouzbékistan, Russie, Tadjikistan. Le <b>Turkménistan</b> est membre associé (depuis 2005).</p><p><b>Moldavie</b> : elle a dénoncé les accords fondateurs (loi promulguée le 8 avril 2026, notification reçue à Minsk le 8 avril 2026). Elle est juridiquement sortie 12 mois plus tard, soit le <b>8 avril 2027</b> ; elle reste donc affichée en clair jusque-là. La Géorgie est partie en 2009 ; l''Ukraine a cessé de participer. Liste vérifiée le 27 décembre 2026.</p>',
   '[{"url":"https://tass.com/world/2117509","label":"TASS — Factbox : le retrait de la Moldavie de la CEI (notification à Minsk le 8 avril)"},{"url":"https://armenpress.am/en/article/1247506","label":"Armenpress — la Moldavie quittera la CEI le 8 avril 2027"},{"url":"https://interfax.com/newsroom/top-stories/117146/","label":"Interfax, 15 avril 2026 — déclaration du ministre moldave des Affaires étrangères"},{"url":"https://www.bernama.com/en/news.php?id=2545429","label":"Bernama / Anadolu — 9 membres à part entière, Turkménistan membre associé"}]'),
  ('Conseil de l''Europe',
   '<p>46 États membres, dont tous les États de l''Union européenne (c''est une organisation différente de l''UE). Siège à Strasbourg ; elle porte la Convention européenne des droits de l''homme et la Cour de Strasbourg.</p><p><b>Russie</b> : exclue le 16 mars 2022 après l''invasion de l''Ukraine. <b>Biélorussie</b> : jamais membre (statut d''invité spécial suspendu). Cinq États observateurs (pas affichés sur la carte) : Canada, États-Unis, Japon, Mexique, Saint-Siège. Liste vérifiée le 27 décembre 2026.</p>',
   '[{"url":"https://www.coe.int/en/web/portal/46-members-states","label":"Conseil de l''Europe — 46 États membres"},{"url":"https://www.nyulawglobal.org/globalex/Council_of_Europe1.html","label":"NYU Law, GlobaLex — Le Conseil de l''Europe (46 États, Russie cessant d''être membre le 16 mars 2022, 5 observateurs)"},{"url":"https://www.coe.int/fr/web/tbilisi/the-coe/objectives-and-missions","label":"Conseil de l''Europe — États membres et observateurs (statut d''invité spécial de la Biélorussie suspendu)"}]'),
  ('EEE (Espace économique européen)',
   '<p>30 États : les 27 États membres de l''Union européenne et 3 États de l''AELE (Islande, Liechtenstein, Norvège). Ils participent au marché intérieur (libre circulation des biens, services, personnes et capitaux) sans que les trois pays AELE soient membres de l''UE.</p><p>La <b>Suisse</b> est membre de l''AELE mais pas de l''EEE (rejet par référendum en 1992). Le Royaume-Uni en est sorti avec le Brexit. Accord en vigueur depuis le 1er janvier 1994. Liste vérifiée le 27 décembre 2026.</p>',
   '[{"url":"https://www.efta.int/EEA","label":"AELE — L''Espace économique européen (30 États, entrée en vigueur le 1er janvier 1994)"},{"url":"https://www.efta.int/eea-relations-eu/qa-about-eea-agreement","label":"AELE — Questions-réponses sur l''accord EEE (27 États de l''UE + Islande, Liechtenstein, Norvège)"},{"url":"https://ec.europa.eu/eurostat/statistics-explained/index.php/Glossary:European_Economic_Area_(EEA)","label":"Eurostat — Glossaire : Espace économique européen (30 pays, Suisse exclue)"}]'),
  ('Ligue arabe',
   '<p>22 membres : Algérie, Arabie saoudite, Bahreïn, Comores, Djibouti, Égypte, Émirats arabes unis, Irak, Jordanie, Koweït, Liban, Libye, Maroc, Mauritanie, Oman, Palestine, Qatar, Somalie, Soudan, Syrie, Tunisie, Yémen. Siège au Caire.</p><p><b>Syrie</b> : suspendue en novembre 2011, réadmise en mai 2023 comme membre à part entière. Liste vérifiée le 27 décembre 2026.</p>',
   '[{"url":"https://mfa.gov.ua/en/zovnishni-vidnosyny/mizhnarodni-vidnosini/liga-arabskih-derzhav","label":"Ministère ukrainien des Affaires étrangères — Ligue des États arabes (liste des 22 membres)"},{"url":"https://www.mfa.gov.cn/gjhdq_676201/gjhdqzz_681964/lhg_682830/jbqk_682832/","label":"Ministère chinois des Affaires étrangères — Ligue des États arabes (22 membres, mise à jour avril 2026)"},{"url":"https://english.aawsat.com/arab-world/4314886-arab-league-readmits-syria-relations-assad-normalize","label":"Asharq Al-Awsat — la Ligue arabe réadmet la Syrie (mai 2023)"}]'),
  ('OCDE (Organisation de coopération et de développement économiques)',
   '<p>38 pays membres (le dernier arrivé est le Costa Rica, en mai 2021).</p><p><b>En cours d''adhésion</b> (affichés en clair, pas membres) : Argentine, Brésil, Bulgarie, Croatie, Pérou et Roumanie (discussions ouvertes le 25 janvier 2022), Indonésie et Thaïlande (discussions ouvertes en 2024). L''adhésion exige l''unanimité des membres. La Russie : processus d''adhésion arrêté le 25 février 2022. Liste vérifiée le 27 décembre 2026.</p>',
   '[{"url":"https://www.oecd.org/en/about/legal/oecd-accession-process.html","label":"OCDE — Processus d''adhésion (38 membres, 8 pays en discussions d''adhésion)"},{"url":"https://oecd.org/about/document/enlargement.htm","label":"OCDE — Élargissement (Indonésie et Thaïlande en 2024)"},{"url":"https://search.oecd.org/legal/accession-process.htm","label":"OCDE — Adhésion (processus de la Russie terminé le 25 février 2022)"}]'),
  ('OCI (Organisation de la coopération islamique)',
   '<p>57 États membres sur quatre continents (liste officielle de l''OCI). Siège à Djeddah (Arabie saoudite).</p><p><b>Syrie</b> : membre depuis 1972 d''après la liste de l''OCI, suspendue en août 2012, réintégrée le 7 mars 2025 par le Conseil des ministres des Affaires étrangères (20e session extraordinaire, Djeddah). Liste vérifiée le 27 décembre 2026.</p>',
   '[{"url":"https://www.oic-oci.org/en/members","label":"OCI — États membres (57)"},{"url":"https://new.oic-oci.org/Lists/ConferenceDocuments/Attachments/2723/FINAL%20DECISION%20on%20Syria%20FOR%20THE%20TWENTIETH%20EXTRAORDINARY%20CFM%204-3-2025.pdf","label":"OCI — Décision de la 20e session extraordinaire du CMAE sur la Syrie, 7 mars 2025"},{"url":"https://www.saudigazette.com.sa/article/649949","label":"Saudi Gazette, 8 mars 2025 — l''OCI réintègre la Syrie après 12 ans de suspension"},{"url":"https://www.larousse.fr/encyclopedie/divers/OCI/136280","label":"Larousse — OCI (fondée en septembre 1969 à Rabat ; nom actuel depuis 2011)"}]')
)
insert into dossier_entries (owner_type, owner_id, type, title, body_html, sources, status, history)
select 'group', g.id::text, 'text', 'Composition et statuts', d.body, d.src::jsonb, 'published', '[]'::jsonb
from d join groups g on g.name = d.org and g.kind = 'organisation'
where not exists (
  select 1 from dossier_entries e where e.owner_type = 'group' and e.owner_id = g.id::text and e.title = 'Composition et statuts'
);
