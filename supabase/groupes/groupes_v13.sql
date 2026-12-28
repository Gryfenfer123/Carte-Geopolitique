-- Sept organisations : ONU, UNESCO, UNICEF, OIT, FAO, OIM, Banque mondiale.
-- Sources : voir docs/sources/groupes.md. Aucune suppression ; rejouable.

insert into groups (name, color, category_id, kind, founded_year, founded_note)
select 'ONU (Organisation des Nations unies)', '#1e88e5', '35cd4fb2-a631-5ae1-91b8-9dcd8f08d1b6', 'organisation', 1945, 'Charte signée à San Francisco le 26 juin 1945, en vigueur le 24 octobre 1945. Siège à New York.'
where not exists (select 1 from groups g where g.name = 'ONU (Organisation des Nations unies)' and g.kind = 'organisation');

insert into group_members (group_id, country_id, status, status_rank)
select g.id, c.id, 'Membre', 0 from groups g, (select id from countries where id not in ('-99','VAT','PSE','TWN','KOS','ESH')) c
where g.name = 'ONU (Organisation des Nations unies)' and g.kind = 'organisation'
on conflict (group_id, country_id) do update set status = excluded.status, status_rank = excluded.status_rank;

insert into group_members (group_id, country_id, status, status_rank)
select g.id, c.id, 'État observateur', 1 from groups g, (select id from countries where id in ('VAT','PSE')) c
where g.name = 'ONU (Organisation des Nations unies)' and g.kind = 'organisation'
on conflict (group_id, country_id) do update set status = excluded.status, status_rank = excluded.status_rank;

insert into groups (name, color, category_id, kind, founded_year, founded_note)
select 'UNESCO (Organisation des Nations unies pour l’éducation, la science et la culture)', '#00897b', '35cd4fb2-a631-5ae1-91b8-9dcd8f08d1b6', 'organisation', 1945, 'Acte constitutif adopté à Londres le 16 novembre 1945, en vigueur le 4 novembre 1946. Siège à Paris.'
where not exists (select 1 from groups g where g.name = 'UNESCO (Organisation des Nations unies pour l’éducation, la science et la culture)' and g.kind = 'organisation');

insert into group_members (group_id, country_id, status, status_rank)
select g.id, c.id, 'Membre', 0 from groups g, (select id from countries where id not in ('-99','VAT','PSE','TWN','KOS','ESH') and id not in ('ISR','LIE','USA','NIC')) c
where g.name = 'UNESCO (Organisation des Nations unies pour l’éducation, la science et la culture)' and g.kind = 'organisation'
on conflict (group_id, country_id) do update set status = excluded.status, status_rank = excluded.status_rank;

insert into group_members (group_id, country_id, status, status_rank)
select g.id, c.id, 'Membre', 0 from groups g, (select id from countries where id in ('PSE')) c
where g.name = 'UNESCO (Organisation des Nations unies pour l’éducation, la science et la culture)' and g.kind = 'organisation'
on conflict (group_id, country_id) do update set status = excluded.status, status_rank = excluded.status_rank;

insert into group_members (group_id, country_id, status, status_rank)
select g.id, c.id, 'Retrait au 31/12/2026', 1 from groups g, (select id from countries where id in ('USA','NIC')) c
where g.name = 'UNESCO (Organisation des Nations unies pour l’éducation, la science et la culture)' and g.kind = 'organisation'
on conflict (group_id, country_id) do update set status = excluded.status, status_rank = excluded.status_rank;

insert into groups (name, color, category_id, kind, founded_year, founded_note)
select 'UNICEF (Fonds des Nations unies pour l’enfance)', '#29b6f6', '35cd4fb2-a631-5ae1-91b8-9dcd8f08d1b6', 'organisation', 1946, 'Créé par l''Assemblée générale des Nations unies le 11 décembre 1946. Siège à New York. Fonds de l''ONU : il n''a pas d''États membres.'
where not exists (select 1 from groups g where g.name = 'UNICEF (Fonds des Nations unies pour l’enfance)' and g.kind = 'organisation');

insert into groups (name, color, category_id, kind, founded_year, founded_note)
select 'OIT (Organisation internationale du travail)', '#d81b60', '35cd4fb2-a631-5ae1-91b8-9dcd8f08d1b6', 'organisation', 1919, 'Créée en 1919 par le traité de Versailles ; première institution spécialisée de l''ONU. Siège à Genève.'
where not exists (select 1 from groups g where g.name = 'OIT (Organisation internationale du travail)' and g.kind = 'organisation');

insert into group_members (group_id, country_id, status, status_rank)
select g.id, c.id, 'Membre', 0 from groups g, (select id from countries where id not in ('-99','VAT','PSE','TWN','KOS','ESH') and id not in ('AND','BTN','LIE','MCO','FSM','NRU','PRK','NIC')) c
where g.name = 'OIT (Organisation internationale du travail)' and g.kind = 'organisation'
on conflict (group_id, country_id) do update set status = excluded.status, status_rank = excluded.status_rank;

insert into group_members (group_id, country_id, status, status_rank)
select g.id, c.id, 'Retrait au 28/02/2027', 1 from groups g, (select id from countries where id in ('NIC')) c
where g.name = 'OIT (Organisation internationale du travail)' and g.kind = 'organisation'
on conflict (group_id, country_id) do update set status = excluded.status, status_rank = excluded.status_rank;

insert into groups (name, color, category_id, kind, founded_year, founded_note)
select 'FAO (Organisation des Nations unies pour l’alimentation et l’agriculture)', '#689f38', '35cd4fb2-a631-5ae1-91b8-9dcd8f08d1b6', 'organisation', 1945, 'Acte constitutif signé à Québec le 16 octobre 1945. Siège à Rome depuis 1951.'
where not exists (select 1 from groups g where g.name = 'FAO (Organisation des Nations unies pour l’alimentation et l’agriculture)' and g.kind = 'organisation');

insert into group_members (group_id, country_id, status, status_rank)
select g.id, c.id, 'Membre', 0 from groups g, (select id from countries where id not in ('-99','VAT','PSE','TWN','KOS','ESH') and id not in ('LIE','NIC')) c
where g.name = 'FAO (Organisation des Nations unies pour l’alimentation et l’agriculture)' and g.kind = 'organisation'
on conflict (group_id, country_id) do update set status = excluded.status, status_rank = excluded.status_rank;

insert into groups (name, color, category_id, kind, founded_year, founded_note)
select 'OIM (Organisation internationale pour les migrations)', '#3949ab', '35cd4fb2-a631-5ae1-91b8-9dcd8f08d1b6', 'organisation', 1951, 'Créée en décembre 1951 à l''initiative de la conférence de Bruxelles ; nom actuel depuis 1989. Siège à Genève.'
where not exists (select 1 from groups g where g.name = 'OIM (Organisation internationale pour les migrations)' and g.kind = 'organisation');

insert into group_members (group_id, country_id, status, status_rank)
select g.id, c.id, 'Membre', 0 from groups g, (select id from countries where id not in ('-99','VAT','PSE','TWN','KOS','ESH') and id not in ('AND','BHR','BTN','BRN','GNQ','IDN','IRQ','KWT','LBN','LIE','MYS','MCO','NIC','PRK','OMN','QAT','SMR','SAU','SGP','SYR','ARE')) c
where g.name = 'OIM (Organisation internationale pour les migrations)' and g.kind = 'organisation'
on conflict (group_id, country_id) do update set status = excluded.status, status_rank = excluded.status_rank;

insert into group_members (group_id, country_id, status, status_rank)
select g.id, c.id, 'Membre', 0 from groups g, (select id from countries where id in ('VAT')) c
where g.name = 'OIM (Organisation internationale pour les migrations)' and g.kind = 'organisation'
on conflict (group_id, country_id) do update set status = excluded.status, status_rank = excluded.status_rank;

insert into group_members (group_id, country_id, status, status_rank)
select g.id, c.id, 'État observateur', 1 from groups g, (select id from countries where id in ('BHR','BTN','IDN','KWT','MYS','QAT','SMR','SAU')) c
where g.name = 'OIM (Organisation internationale pour les migrations)' and g.kind = 'organisation'
on conflict (group_id, country_id) do update set status = excluded.status, status_rank = excluded.status_rank;

insert into groups (name, color, category_id, kind, founded_year, founded_note)
select 'Banque mondiale', '#6d4c41', '76d6f366-9ad6-5275-9901-94e8a5e3c428', 'organisation', 1944, 'Conçue à la conférence de Bretton Woods (juillet 1944). Siège à Washington. Ensemble d''institutions : la carte montre les membres de la BIRD.'
where not exists (select 1 from groups g where g.name = 'Banque mondiale' and g.kind = 'organisation');

insert into group_members (group_id, country_id, status, status_rank)
select g.id, c.id, 'Membre', 0 from groups g, (select id from countries where id not in ('-99','VAT','PSE','TWN','KOS','ESH') and id not in ('AND','CUB','LIE','MCO','PRK')) c
where g.name = 'Banque mondiale' and g.kind = 'organisation'
on conflict (group_id, country_id) do update set status = excluded.status, status_rank = excluded.status_rank;

insert into group_members (group_id, country_id, status, status_rank)
select g.id, c.id, 'Membre', 0 from groups g, (select id from countries where id in ('KOS')) c
where g.name = 'Banque mondiale' and g.kind = 'organisation'
on conflict (group_id, country_id) do update set status = excluded.status, status_rank = excluded.status_rank;

with s(k,url,label) as (values
('s0','https://www.un.org/en/charter-united-nations/index.html','ONU — Charte des Nations unies (signée le 26 juin 1945, en vigueur le 24 octobre 1945)'),
('s1','https://issuu.com/unpublications/docs/basicfacts/24','Publications des Nations unies — Basic Facts (siège à New York)'),
('s2','https://www.un.org/en/sg-selection-and-appointment','ONU — Désignation du Secrétaire général'),
('s3','https://news.un.org/en/story/2026/12/1169065','ONU Info — Catherine Pollard, Secrétaire générale par intérim (23 décembre 2026)'),
('s4','https://research.un.org/en/maps/flags?web=1','Bibliothèque de l’ONU — emblème : usage réservé (résolution 92 (I))'),
('s5','https://www.archives.gov/milestone-documents/united-nations-charter','Archives nationales des États-Unis — texte de la Charte'),
('s6','https://en.wikipedia.org/wiki/United_Nations_General_Assembly_observers','Wikipédia — États observateurs ; piste, à recouper'),
('s7','https://en.wikipedia.org/wiki/Enlargement_of_the_United_Nations','Wikipédia — 193 États membres ; piste, à recouper'),
('s8','https://research.un.org/en/docs/unsystem/worldbank','Bibliothèque de l’ONU — Groupe de la Banque mondiale, statut des cinq institutions'),
('s9','https://www.iom.int/news/iom-becomes-related-organization-un','OIM — organisation apparentée aux Nations unies (2016)'),
('s10','https://www.archives.gov/milestone-documents/united-nations-charter','Archives nationales des États-Unis — Charte et Déclaration de 1942'),
('s11','https://www.un.org/en/about-us/history-of-the-un','ONU — Histoire'),
('s12','https://research.un.org/en/docs/unsystem/unesco','Bibliothèque de l’ONU — UNESCO : dates et organes'),
('s13','https://cdn.un.org/unyearbook/yun/chapter_pdf/1946-47YUN/1946-47_P2_SEC3.pdf','Annuaire de l’ONU 1946-47 — siège de l’UNESCO à Paris'),
('s14','https://unesco.org.uk/news/unesco-elects-new-director-general','Commission britannique pour l’UNESCO — Khaled El-Enany, en fonction le 15 novembre 2025'),
('s15','https://webarchive.unesco.org/web/20190611091250/http:/portal.unesco.org/es/files/16835/1066818100116nov1945.pdf/16nov1945.pdf','UNESCO — Acte constitutif (organes)'),
('s16','https://pax.unesco.org/countries/ListeMS.html','UNESCO — Liste des États membres (194) et membres associés'),
('s17','https://www.unesco.org/en/member-states-portal/about','UNESCO — États membres (194 et 12 associés, Palestine en 2011)'),
('s18','https://www.state.gov/releases/office-of-the-spokesperson/2025/07/the-united-states-withdraws-from-the-united-nations-educational-scientific-and-cultural-organization-unesco','Département d’État des États-Unis — retrait de l’UNESCO au 31 décembre 2026'),
('s19','https://www.unesco.org/en/articles/unesco-statement-following-nicaraguas-decision-withdraw-organization','UNESCO — retrait du Nicaragua au 31 décembre 2026'),
('s20','https://www.arabnews.pk/node/2621649/middle-east','Arab News — l’UNESCO gère la liste du patrimoine mondial ; piste'),
('s21','https://reference.org/facts/Member_states_of_UNESCO/9rfXq8La','Reference.org — retraits de 2018 et retour de 2023 ; piste'),
('s22','https://www.unicef.org/eca/stories/emerging-ashes-war-19461979','UNICEF — Histoire 1946-1979'),
('s23','https://www.unicef.org/fr/a-propos-unicef/unicef-75ans','UNICEF — 75 ans'),
('s24','https://www.un.org/sg/en/appointments/unicef/catherine-russell','ONU — Catherine Russell, directrice générale de l’UNICEF'),
('s25','https://en.wikipedia.org/wiki/UNICEF','Wikipédia — UNICEF (conseil de 36 membres, financement) ; piste, à recouper'),
('s26','https://modeldiplomat.com/learn/glossary/un-childrens-fund','Model Diplomat — UNICEF (contributions volontaires) ; piste, à recouper'),
('s27','https://nobelprize.org/prizes/peace/1965/unicef/speedread','Prix Nobel — UNICEF, 1965'),
('s28','https://www.ilo.org/about-ilo/history-ilo','OIT — Histoire'),
('s29','https://www.ilo.org/resource/news/100-years-fighting-social-justice','OIT — 100 ans : Philadelphie 1944, institution spécialisée en 1945-1946, Nobel 1969'),
('s30','https://www.ilo.org/resource/news/gilbert-f-houngbo-re-elected-director-general-international-labour','OIT — Gilbert F. Houngbo réélu (16 novembre 2026)'),
('s31','https://nobelprize.org/nobel_prizes/peace/laureates/1969/labour-history.html','Prix Nobel — OIT : création par le traité de Versailles, délégations tripartites'),
('s32','https://en.wikipedia.org/wiki/International_Labour_Organization','Wikipédia — organes de l’OIT ; piste, à recouper'),
('s33','https://www.ilo.org/about-ilo/how-ilo-works/member-states','OIT — 187 États membres'),
('s34','https://en.wikipedia.org/wiki/International_Labour_Organization','Wikipédia — États de l’ONU non membres de l’OIT ; piste, concorde avec le total officiel (187)'),
('s35','https://www.ilo.org/sites/default/files/2026-03/GB356-INS-17-[NORMES-260220-001]-EN.pdf','OIT — retrait du Nicaragua au 28 février 2027'),
('s36','https://openknowledge.fao.org/server/api/core/bitstreams/02e3c6af-7df7-4a38-a7de-85a037e32e64/content/intro.html','FAO — fondation à Québec le 16 octobre 1945'),
('s37','https://www.fao.org/unfao/histo-e.htm','FAO — Chronologie (siège à Rome en 1951, Codex, Journée mondiale de l’alimentation)'),
('s38','https://www.fao.org/newsroom/detail/qu-dongyu-of-china-re-elected-fao-director-general','FAO — Qu Dongyu réélu (mandat 2023-2027)'),
('s39','https://en.wikipedia.org/wiki/Food_and_Agriculture_Organization','Wikipédia — FAO (Conférence tous les deux ans, Conseil de 49 membres) ; piste, à recouper'),
('s40','https://www.fao.org/legal/home/Membership-of-FAO/en','FAO — 193 États membres, l’Union européenne et deux membres associés (4 février 2026)'),
('s41','https://www.fao.org/fileadmin/user_upload/faoweb/e-books/70Years/70EN.epub','FAO — 70 ans : peste bovine, Codex'),
('s42','https://www.fao.org/3/cb1182en/cb1182en.pdf','FAO at 75 — projet commun FAO-UNICEF'),
('s43','https://www.iom.int:443/constitution-and-basic-texts-governing-bodies','OIM — Constitution, organes et siège'),
('s44','https://www.iom.int/director-general?page=1','OIM — Amy Pope, directrice générale depuis le 1er octobre 2023'),
('s45','https://www.iom.int/iom-director-general','OIM — le Directeur général'),
('s46','https://www.iom.int/member-states','OIM — 174 États membres'),
('s47','https://www.iom.int/members-and-observers','OIM — membres et 8 États observateurs'),
('s48','https://www.iom.int/intergovernmental-organizations','OIM — relations avec les organisations'),
('s49','https://unric.org/en/unbt-agencies/iom/','UNRIC — l’OIM coordonne le Réseau des Nations unies sur les migrations'),
('s50','https://www.iom.int:443/iom-history','OIM — Histoire et changements de nom'),
('s51','https://libguides.worldbank.org/WBGInfoguide/basics','Banque mondiale — les cinq institutions, rôles, président'),
('s52','https://www.worldbank.org/ext/en/who-we-are','Banque mondiale — Who We Are (mission)'),
('s53','https://www.worldbank.org/en/news/press-release/2023/05/03/ajay-banga-selected-14th-president-of-the-world-bank','Banque mondiale — Ajay Banga, président (mandat à partir du 2 juin 2023)'),
('s54','https://thedocs.worldbank.org/en/doc/a5772e33d8fdb8e5297588da6c7f2aba-0340012026/original/IBRD-FY26-Information-Statement.pdf','BIRD — Information Statement 2026 (25 administrateurs, 189 membres)'),
('s55','https://en.wikipedia.org/wiki/World_Bank_Group','Wikipédia — gouverneurs et votes ; piste'),
('s56','https://thedocs.worldbank.org/en/doc/e1e53583aa3e0e462e2962515955dd2c-0330032020/original/MembershipAll.pdf','Banque mondiale — membres des cinq institutions (BIRD 189, IFC 186, IDA 175, MIGA 182, CIRDI 159)'),
('s57','https://www.marketswiki.com/wiki/World_Bank,','MarketsWiki — condition d’adhésion au FMI ; piste'),
('s58','https://www.worldbank.org/en/about/history','Banque mondiale — Histoire (IFC 1956, IDA 1960, MIGA 1988)'),
('s59','https://www.worldbank.org/en/news/speech/2019/07/16/remarks-world-bank-group-president-david-malpass-bretton-woods-anniversary','Banque mondiale — premier prêt à la France en 1947')
),
h(n,title,cat) as (values (1,'Fiche d''identité','d05049cc-e762-452d-a0b7-e85121836a7d'::uuid),(2,'Gouvernance et fonctionnement','8e3de230-0e5b-4d69-830b-f272f67d1828'::uuid),(3,'Composition et statuts','4ab13253-4400-4c33-8b20-39196519d934'::uuid),(4,'Activités et rôle international','7467c985-50f7-4b9b-ba3c-bccefce858dc'::uuid),(5,'Repères historiques','a2fe073d-0df9-423f-98e0-e0ba462be1b3'::uuid)),
d(org,n,body,keys) as (values
('ONU (Organisation des Nations unies)',1,$b$<p><b>Organisation des Nations unies (ONU)</b> : organisation internationale universelle, fondée sur la <b>Charte des Nations unies</b>. Siège à <b>New York</b>.</p><p><b>Objectifs</b> : maintenir la paix et la sécurité internationales, développer des relations amicales entre les nations, coopérer pour résoudre les problèmes économiques, sociaux et humanitaires et pour le respect des droits de l'homme, et harmoniser l'action des nations.</p><p><b>Direction</b> : le Secrétaire général. Le mandat d'António Guterres s'achève le 31 décembre 2026 ; <b>Catherine Pollard</b> (Guyana) assure l'intérim du 1er janvier au 28 février 2027, le temps que son successeur soit désigné.</p><p><b>Emblème</b> : officiel et réservé à l'ONU (son usage exige une autorisation) ; il n'est donc pas reproduit ici.</p>$b$,'s0 s1 s2 s3 s4'),
('ONU (Organisation des Nations unies)',2,$b$<p>La Charte institue <b>six organes principaux</b> :</p><ul><li><b>Assemblée générale</b> : tous les États membres, une voix chacun.</li><li><b>Conseil de sécurité</b> : 15 membres, dont 5 permanents ; responsable principal de la paix, ses décisions s'imposent aux membres (voir sa fiche).</li><li><b>Conseil économique et social</b>.</li><li><b>Conseil de tutelle</b>, dont l'activité est suspendue depuis la fin des tutelles.</li><li><b>Cour internationale de Justice</b>, organe judiciaire principal.</li><li><b>Secrétariat</b>, dirigé par le Secrétaire général.</li></ul>$b$,'s0 s5'),
('ONU (Organisation des Nations unies)',3,$b$<p><b>193 États membres</b>. <b>Deux États observateurs non membres</b> : le Saint-Siège (Vatican) et la Palestine. Les observateurs peuvent suivre les travaux mais ne votent pas à l'Assemblée générale.</p><p>L'adhésion est ouverte aux États pacifiques qui acceptent la Charte ; elle est décidée par l'Assemblée générale sur recommandation du Conseil de sécurité.</p>$b$,'s6 s0 s7'),
('ONU (Organisation des Nations unies)',4,$b$<p><b>Domaines d'intervention</b> : paix et sécurité, droit international, droits de l'homme, développement, aide humanitaire.</p><p><b>Relations avec les autres organisations</b> : l'ONU est au centre d'un « système » comprenant des fonds (comme l'UNICEF), des institutions spécialisées (OIT, FAO, UNESCO, OMS, FMI, Banque mondiale) et des organisations apparentées (comme l'OIM). Chacune a ses propres membres et ses propres règles.</p>$b$,'s0 s8 s9'),
('ONU (Organisation des Nations unies)',5,$b$<ul><li><b>1er janvier 1942</b> : « Déclaration des Nations unies » signée par les Alliés.</li><li><b>25 avril - 26 juin 1945</b> : conférence de San Francisco et signature de la Charte par 50 pays.</li><li><b>24 octobre 1945</b> : entrée en vigueur ; c'est la Journée des Nations unies.</li><li><b>23 décembre 2026</b> : désignation de la première femme à la tête de l'organisation, à titre intérimaire.</li></ul>$b$,'s10 s11 s3'),
('UNESCO (Organisation des Nations unies pour l’éducation, la science et la culture)',1,$b$<p><b>Organisation des Nations unies pour l'éducation, la science et la culture</b> : <b>institution spécialisée</b> des Nations unies. Siège à <b>Paris</b>.</p><p><b>Objectif</b> : contribuer à la paix par la coopération dans l'éducation, la science et la culture.</p><p><b>Directeur général</b> : Khaled El-Enany (Égypte), en fonction depuis le 15 novembre 2025 pour quatre ans.</p><p><b>Logo</b> : emblème officiel protégé, non reproduit ici.</p>$b$,'s12 s13 s14'),
('UNESCO (Organisation des Nations unies pour l’éducation, la science et la culture)',2,$b$<ul><li><b>Conférence générale</b> : tous les États membres, réunie tous les deux ans ; elle fixe les orientations et le programme.</li><li><b>Conseil exécutif</b> : 58 membres élus par la Conférence générale, deux sessions par an.</li><li><b>Secrétariat</b>, dirigé par le Directeur général.</li></ul>$b$,'s12 s15'),
('UNESCO (Organisation des Nations unies pour l’éducation, la science et la culture)',3,$b$<p><b>194 États membres</b> au 28 décembre 2026, et <b>12 membres associés</b> (territoires qui ne conduisent pas eux-mêmes leurs relations extérieures). Sont membres sans l'être de l'ONU : la Palestine, les îles Cook et Niue (ces deux dernières ne figurent pas sur la carte). Israël et le Liechtenstein, membres de l'ONU, ne sont pas membres de l'UNESCO.</p><p><b>Départs annoncés</b> : les <b>États-Unis</b> et le <b>Nicaragua</b> quittent l'organisation le <b>31 décembre 2026</b>.</p>$b$,'s16 s17 s18 s19'),
('UNESCO (Organisation des Nations unies pour l’éducation, la science et la culture)',4,$b$<p><b>Domaines</b> : éducation, sciences, culture, communication et information ; l'organisation est connue pour sa liste du patrimoine mondial et elle décerne le prix mondial de la liberté de la presse UNESCO/Guillermo Cano.</p><p><b>Relations avec les autres organisations</b> : institution spécialisée liée à l'ONU par un accord de 1946.</p>$b$,'s12 s19 s20'),
('UNESCO (Organisation des Nations unies pour l’éducation, la science et la culture)',5,$b$<ul><li><b>Novembre 1945</b> : conférence de Londres. <b>4 novembre 1946</b> : entrée en vigueur de l'Acte constitutif. <b>1946</b> : accord avec l'ONU.</li><li><b>2011</b> : admission de la Palestine.</li><li><b>Fin 2018</b> : départ des États-Unis et d'Israël. <b>10 juillet 2023</b> : retour des États-Unis.</li><li><b>2025</b> : annonce d'un nouveau retrait des États-Unis, effectif fin 2026.</li></ul>$b$,'s12 s17 s18 s21'),
('UNICEF (Fonds des Nations unies pour l’enfance)',1,$b$<p><b>Fonds des Nations unies pour l'enfance (UNICEF)</b>. Ce n'est <b>pas une organisation avec des États membres</b> mais un <b>fonds des Nations unies</b>, créé par l'Assemblée générale. Siège à <b>New York</b>.</p><p><b>Objectif</b> : défendre les droits des enfants à survivre, grandir et réaliser leur potentiel.</p><p><b>Direction générale</b> : Catherine M. Russell (États-Unis), nommée par le Secrétaire général de l'ONU, en fonction depuis 2022.</p><p><b>Logo</b> : officiel et protégé, non reproduit ici.</p>$b$,'s22 s23 s24'),
('UNICEF (Fonds des Nations unies pour l’enfance)',2,$b$<ul><li><b>Conseil d'administration</b> de 36 membres : des gouvernements élus par le Conseil économique et social de l'ONU, en général pour trois ans ; il fixe les politiques et approuve les programmes et le budget.</li><li><b>Directeur ou directrice générale</b>, à la tête de l'administration.</li></ul><p><b>Financement</b> : uniquement des contributions volontaires (États et donateurs privés), pas le budget ordinaire de l'ONU.</p>$b$,'s25 s26'),
('UNICEF (Fonds des Nations unies pour l’enfance)',3,$b$<p><b>Pas d'adhésion</b> : la notion d'État membre ne s'applique pas à un fonds. C'est pourquoi aucun pays n'est colorié sur la carte. L'UNICEF travaille dans les pays grâce à des bureaux locaux, et des <b>comités nationaux</b> collectent des fonds dans les pays à revenu élevé.</p>$b$,'s25'),
('UNICEF (Fonds des Nations unies pour l’enfance)',4,$b$<p><b>Missions</b> : santé et vaccination, nutrition, eau et assainissement, éducation, protection de l'enfance, aide d'urgence.</p><p><b>Réalisation majeure</b> : sa contribution à la <b>Convention relative aux droits de l'enfant</b> (1989), le traité de droits de l'homme le plus largement ratifié.</p><p><b>Relations avec les autres organisations</b> : rattaché à l'Assemblée générale et au Conseil économique et social de l'ONU.</p>$b$,'s23 s26 s25'),
('UNICEF (Fonds des Nations unies pour l’enfance)',5,$b$<ul><li><b>11 décembre 1946</b> : création du Fonds international de secours à l'enfance, pour les enfants de l'après-guerre.</li><li><b>1953</b> : il devient permanent ; son nom est raccourci, le sigle reste.</li><li><b>1965</b> : prix Nobel de la paix.</li><li><b>1989</b> : Convention relative aux droits de l'enfant.</li></ul>$b$,'s22 s27 s23'),
('OIT (Organisation internationale du travail)',1,$b$<p><b>Organisation internationale du travail (OIT)</b> : <b>institution spécialisée</b> des Nations unies, plus ancienne que l'ONU. Siège à <b>Genève</b>.</p><p><b>Objectif</b> : la justice sociale, considérée comme la condition d'une paix durable, et le travail décent.</p><p><b>Directeur général</b> : Gilbert F. Houngbo (Togo), réélu le 16 novembre 2026 pour un second mandat (1er octobre 2027 - 30 septembre 2032).</p><p><b>Logo</b> : officiel et protégé, non reproduit ici.</p>$b$,'s28 s29 s30'),
('OIT (Organisation internationale du travail)',2,$b$<p>Particularité unique : le <b>tripartisme</b>. Gouvernements, employeurs et travailleurs participent aux décisions.</p><ul><li><b>Conférence internationale du Travail</b>, annuelle : pour chaque pays, deux délégués du gouvernement, un des employeurs et un des travailleurs.</li><li><b>Conseil d'administration</b> : organe exécutif, lui aussi tripartite ; il élit le Directeur général.</li><li><b>Bureau international du Travail</b> : secrétariat permanent.</li></ul>$b$,'s31 s30 s32'),
('OIT (Organisation internationale du travail)',3,$b$<p><b>187 États membres</b>, dont les îles Cook (absentes de la carte). Ne sont pas membres parmi les États de l'ONU : Andorre, le Bhoutan, le Liechtenstein, la Micronésie, Monaco, Nauru et la Corée du Nord.</p><p><b>Départ annoncé</b> : le <b>Nicaragua</b>, au <b>28 février 2027</b>.</p>$b$,'s33 s34 s35'),
('OIT (Organisation internationale du travail)',4,$b$<p><b>Missions</b> : élaborer des <b>normes internationales du travail</b> (conventions juridiquement contraignantes pour les États qui les ratifient, et recommandations), contrôler leur application et aider les pays.</p><p><b>Domaines</b> : liberté syndicale, négociation collective, travail forcé, égalité de rémunération, non-discrimination.</p><p><b>Relations avec les autres organisations</b> : institution spécialisée de l'ONU ; elle dispose d'un centre de formation à Turin.</p>$b$,'s29 s28'),
('OIT (Organisation internationale du travail)',5,$b$<ul><li><b>1919</b> : création ; première Conférence à Washington. <b>1920</b> : installation à Genève.</li><li><b>1944</b> : Déclaration de Philadelphie, qui réaffirme ses buts.</li><li><b>1945-1946</b> : première institution spécialisée de l'ONU.</li><li><b>1969</b> : prix Nobel de la paix, pour son 50e anniversaire.</li></ul>$b$,'s28 s29'),
('FAO (Organisation des Nations unies pour l’alimentation et l’agriculture)',1,$b$<p><b>Organisation des Nations unies pour l'alimentation et l'agriculture (FAO)</b> : <b>institution spécialisée</b> des Nations unies. Siège à <b>Rome</b>.</p><p><b>Objectif</b> : un monde sans faim ni malnutrition, où l'agriculture améliore le niveau de vie de tous. Devise : <i>Fiat panis</i> (« qu'il y ait du pain »).</p><p><b>Directeur général</b> : Qu Dongyu (Chine), second mandat du 1er août 2023 au 31 juillet 2027.</p><p><b>Logo</b> : officiel et protégé, non reproduit ici.</p>$b$,'s36 s37 s38'),
('FAO (Organisation des Nations unies pour l’alimentation et l’agriculture)',2,$b$<ul><li><b>Conférence</b> : tous les membres, réunie tous les deux ans.</li><li><b>Conseil</b> : 49 membres élus, qui agit entre les sessions.</li><li><b>Directeur général</b>, élu par la Conférence.</li></ul>$b$,'s39 s38'),
('FAO (Organisation des Nations unies pour l’alimentation et l’agriculture)',3,$b$<p><b>193 États membres</b>, plus l'<b>Union européenne</b> (membre en tant qu'organisation depuis 1991) et <b>deux membres associés</b> (îles Féroé et Tokelau). Les îles Cook et Niue, membres, ne figurent pas sur la carte. Le Liechtenstein n'est pas membre ; le <b>Nicaragua</b>, qui a annoncé son retrait en 2025, n'est plus sur la liste.</p>$b$,'s40'),
('FAO (Organisation des Nations unies pour l’alimentation et l’agriculture)',4,$b$<p><b>Missions</b> : sécurité alimentaire, agriculture, forêts, pêche, gestion des ressources naturelles ; expertise technique aux pays.</p><p><b>Réalisations</b> : le <b>Codex Alimentarius</b>, normes alimentaires internationales gérées avec l'OMS ; l'éradication de la peste bovine.</p><p><b>Relations avec les autres organisations</b> : Codex avec l'OMS ; projets communs avec l'UNICEF.</p>$b$,'s37 s41 s42'),
('FAO (Organisation des Nations unies pour l’alimentation et l’agriculture)',5,$b$<ul><li><b>16 octobre 1945</b> : fondation à Québec. Depuis, le 16 octobre est la Journée mondiale de l'alimentation.</li><li><b>1951</b> : siège transféré de Washington à Rome.</li><li><b>Début des années 1960</b> : lancement du Codex Alimentarius avec l'OMS.</li></ul>$b$,'s36 s37'),
('OIM (Organisation internationale pour les migrations)',1,$b$<p><b>Organisation internationale pour les migrations (OIM)</b> : organisation intergouvernementale dotée de sa propre Constitution, <b>apparentée aux Nations unies</b> depuis 2016 (ce n'est pas une institution spécialisée). Siège à <b>Genève</b>.</p><p><b>Objectif</b> : des migrations ordonnées et respectueuses des personnes, au bénéfice de tous.</p><p><b>Directrice générale</b> : Amy Pope (États-Unis), depuis le 1er octobre 2023, pour cinq ans.</p><p><b>Logo</b> : officiel et protégé, non reproduit ici.</p>$b$,'s43 s9 s44'),
('OIM (Organisation internationale pour les migrations)',2,$b$<p>Deux organes :</p><ul><li><b>Conseil</b> : les États membres ; il élit le Directeur général.</li><li><b>Administration</b> : le Directeur général, deux adjoints et le personnel.</li></ul><p>Le Comité exécutif a été supprimé en 2013.</p>$b$,'s43 s45'),
('OIM (Organisation internationale pour les migrations)',3,$b$<p><b>174 États membres</b> (dont le Saint-Siège et les îles Cook, ces dernières absentes de la carte) et <b>8 États observateurs</b> : Bahreïn, Bhoutan, Indonésie, Koweït, Malaisie, Qatar, Saint-Marin et Arabie saoudite. Des organisations internationales et des ONG ont aussi le statut d'observateur.</p>$b$,'s46 s47'),
('OIM (Organisation internationale pour les migrations)',4,$b$<p><b>Missions</b> : aide aux migrants, aux personnes déplacées et aux réfugiés (transport, réinstallation, urgences), conseil aux gouvernements.</p><p><b>Relations avec les autres organisations</b> : membre des équipes des Nations unies dans les pays ; coordonne le Réseau des Nations unies sur les migrations ; travaille avec le HCR, l'OIT et l'UNICEF.</p>$b$,'s48 s49'),
('OIM (Organisation internationale pour les migrations)',5,$b$<ul><li><b>1951</b> : conférence de Bruxelles et création d'un comité provisoire pour les mouvements de migrants d'Europe.</li><li><b>1952, 1980, 1989</b> : changements de nom successifs, jusqu'à « OIM ».</li><li><b>1954</b> : entrée en vigueur de la Constitution.</li><li><b>Septembre 2016</b> : l'OIM devient organisation apparentée à l'ONU.</li></ul>$b$,'s50 s43 s9'),
('Banque mondiale',1,$b$<p><b>« Banque mondiale »</b> désigne au sens strict <b>deux institutions</b> : la <b>BIRD</b> (Banque internationale pour la reconstruction et le développement) et l'<b>IDA</b> (Association internationale de développement). Avec l'<b>IFC</b>, la <b>MIGA</b> et le <b>CIRDI</b>, elles forment le <b>Groupe de la Banque mondiale</b>. Siège à <b>Washington</b>.</p><p><b>Objectif</b> : mettre fin à l'extrême pauvreté et promouvoir une prospérité partagée sur une planète vivable.</p><p><b>Président</b> : Ajay Banga, depuis le 2 juin 2023, pour cinq ans.</p><p><b>Logo</b> : officiel et protégé, non reproduit ici.</p>$b$,'s51 s52 s53'),
('Banque mondiale',2,$b$<ul><li><b>Conseil des gouverneurs</b> : un représentant de chaque pays membre, en général le ministre des Finances ; autorité suprême, réunie une fois par an.</li><li><b>Conseil des administrateurs</b> (25) : gestion courante par délégation.</li><li><b>Président</b>, choisi par les administrateurs.</li></ul><p>Le poids de vote dépend du capital détenu : ce n'est pas « un pays, une voix ».</p>$b$,'s51 s54 s55'),
('Banque mondiale',3,$b$<p>Chaque institution a sa propre liste de membres : <b>BIRD 189</b>, <b>IFC 186</b>, <b>MIGA 182</b>, <b>IDA 175</b>, <b>CIRDI 159</b>. La carte montre les <b>membres de la BIRD</b> : des États de l'ONU sauf Andorre, Cuba, le Liechtenstein, Monaco et la Corée du Nord, plus le Kosovo.</p><p>Pour entrer à la BIRD, il faut d'abord être membre du FMI.</p>$b$,'s56 s57'),
('Banque mondiale',4,$b$<ul><li><b>BIRD</b> : prêts aux pays à revenu intermédiaire et aux pays pauvres solvables.</li><li><b>IDA</b> : ressources pour les pays les plus pauvres.</li><li><b>IFC</b> : secteur privé. <b>MIGA</b> : garanties contre le risque politique. <b>CIRDI</b> : règlement des différends sur les investissements.</li></ul><p><b>Relations avec les autres organisations</b> : la BIRD, l'IFC et l'IDA sont des institutions spécialisées de l'ONU (pas la MIGA ni le CIRDI) ; la Banque a été créée en même temps que le FMI et tient avec lui des assemblées annuelles.</p>$b$,'s51 s58 s8'),
('Banque mondiale',5,$b$<ul><li><b>Juillet 1944</b> : conférence de Bretton Woods. <b>1946</b> : début des activités. <b>1947</b> : premier prêt, à la France.</li><li><b>1956</b> : IFC. <b>1960</b> : IDA. <b>1966</b> : CIRDI. <b>1988</b> : MIGA.</li></ul>$b$,'s58 s59 s8')
)
insert into dossier_entries (owner_type, owner_id, type, category_id, title, body_html, sources, status, history)
select 'group', g.id::text, 'text', h.cat, h.title, d.body,
 (select jsonb_agg(jsonb_build_object('url', s.url, 'label', s.label) order by k.o) from unnest(string_to_array(d.keys,' ')) with ordinality as k(v,o) join s on s.k = k.v),
 'published', '[]'::jsonb
from d join h on h.n = d.n join groups g on g.name = d.org and g.kind = 'organisation'
where not exists (select 1 from dossier_entries e where e.owner_type = 'group' and e.owner_id = g.id::text and e.title = h.title);
