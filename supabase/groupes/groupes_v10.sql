-- groupes_v10 — 2 nouvelles organisations : OMS et FMI (chantier « groupes », 2026-12-28).
-- Prérequis : groupes_v5 (statuts) et groupes_v7 (founded_year) exécutés.
-- Sources : docs/sources/groupes.md, section « Ajout de l'OMS et du FMI — 28 décembre 2026 ».
-- Idempotente (on peut la rejouer), non destructive (que des ajouts), RLS inchangée.
-- Listes vérifiées le 28 décembre 2026 : à relire quand l'organisation change (voir le journal).
-- Logos : volontairement NON ajoutés (emblèmes protégés, aucune licence libre trouvée).

-- 1) Les 2 organisations (couleurs différentes de toutes celles déjà utilisées)
insert into groups (name, color, category_id, kind, founded_year, founded_note)
select v.name, v.color, v.cat, 'organisation', v.y, v.n
from (values
  ('OMS (Organisation mondiale de la santé)', '#7e57c2', '35cd4fb2-a631-5ae1-91b8-9dcd8f08d1b6', 1948,
   'Constitution adoptée le 22 juillet 1946 (New York) ; entrée en vigueur le 7 avril 1948 (date retenue pour la création) ; première Assemblée mondiale de la santé le 24 juin 1948 à Genève. Siège à Genève.'),
  ('FMI (Fonds monétaire international)', '#827717', '76d6f366-9ad6-5275-9901-94e8a5e3c428', 1945,
   'Accord adopté à Bretton Woods le 22 juillet 1944 ; entré en vigueur le 27 décembre 1945 (date retenue pour la création) ; début des opérations le 1er mars 1947. Siège à Washington.')
) as v(name, color, cat, y, n)
where not exists (select 1 from groups g where g.name = v.name and g.kind = 'organisation');

-- 2) Membres, depuis la table des pays de la carte
-- OMS : 194 États membres selon l'OMS = 192 sur la carte (+ Îles Cook et Niue, absents de la carte).
--       Exclus de la carte : Liechtenstein (seul État de l'ONU non membre), Kosovo, Palestine, Taïwan, Vatican, Sahara occidental.
insert into group_members (group_id, country_id, status, status_rank)
select g.id, c.id,
  case c.id
    when 'USA' then 'Membre (retrait notifié ; effet déclaré au 22 janvier 2026, en cours d''examen par les organes de l''OMS)'
    when 'ARG' then 'Membre (retrait notifié ; non reconnu formellement par l''Assemblée mondiale de la santé, mai 2026)'
    else 'Membre' end,
  0
from groups g, countries c
where g.name = 'OMS (Organisation mondiale de la santé)' and g.kind = 'organisation'
  and c.id not in ('-99','ESH','KOS','LIE','PSE','TWN','VAT')
on conflict (group_id, country_id) do update set status = excluded.status, status_rank = excluded.status_rank;

-- FMI : 191 membres selon le FMI. Non membres : Cuba (parti en 1964), Corée du Nord, Monaco
--       (+ entités hors liste : Palestine, Taïwan, Vatican, Sahara occidental). Le Kosovo est membre (2009).
insert into group_members (group_id, country_id, status, status_rank)
select g.id, c.id, 'Membre', 0
from groups g, countries c
where g.name = 'FMI (Fonds monétaire international)' and g.kind = 'organisation'
  and c.id not in ('-99','ESH','CUB','PRK','MCO','PSE','TWN','VAT')
on conflict (group_id, country_id) do update set status = excluded.status, status_rank = excluded.status_rank;

-- 3) Dossier : 5 fiches par organisation (identité, gouvernance, composition, activités et rôle, repères historiques)
with d(org, title, body, src) as (values

-- ===================== OMS =====================
('OMS (Organisation mondiale de la santé)', 'Fiche d''identité', $b$
<p><b>Nom officiel</b> : Organisation mondiale de la santé (World Health Organization). <b>Sigle</b> : OMS (WHO en anglais). Institution spécialisée du système des Nations unies pour la santé.</p>
<p><b>Création et entrée en vigueur — deux dates à ne pas confondre</b> :</p>
<ul>
<li><b>22 juillet 1946</b> : la Constitution est adoptée à New York par la Conférence internationale de la santé (signée par des représentants de 51 membres de l'ONU et de 10 autres États).</li>
<li><b>7 avril 1948</b> : la Constitution entre en vigueur, après la ratification par 26 des 61 gouvernements signataires. C'est la date que l'OMS retient pour sa fondation, fêtée chaque année comme Journée mondiale de la santé.</li>
<li><b>24 juin 1948</b> : première Assemblée mondiale de la santé, à Genève. Le <b>31 août 1948</b>, la Commission intérimaire disparaît à minuit et l'OMS lui succède.</li>
</ul>
<p><b>Siège</b> : Genève (Suisse), avec six bureaux régionaux (Afrique, Amériques, Asie du Sud-Est, Europe, Méditerranée orientale, Pacifique occidental).</p>
<p><b>Mission principale et objectif</b> : œuvrer pour que tous les peuples atteignent le niveau de santé le plus élevé possible (objectif posé par la Constitution). Selon la Constitution, l'OMS agit comme autorité directrice et coordonnatrice dans le domaine de la santé internationale.</p>
<p><b>Logo</b> : non ajouté (emblème protégé, aucune licence libre vérifiée).</p>
$b$, $s$[{"url":"https://www.who.int/about/history","label":"OMS — Histoire (Constitution adoptée le 22 juillet 1946, entrée en vigueur le 7 avril 1948, première Assemblée le 24 juin 1948)"},{"url":"https://www.who.int/about/governance/constitution","label":"OMS — Constitution"},{"url":"https://who.int/europe/footer/help/frequently-asked-questions","label":"OMS/Europe — Questions fréquentes (siège à Genève, six régions)"},{"url":"https://www.who.int/monaco/about-us","label":"OMS — Présentation (fondée en 1948, mission)"}]$s$),

('OMS (Organisation mondiale de la santé)', 'Gouvernance et fonctionnement', $b$
<p><b>Assemblée mondiale de la santé</b> : organe suprême de décision. Tous les États membres y sont représentés ; elle se réunit chaque année à Genève, fixe les politiques de l'OMS, nomme le Directeur général, supervise la politique financière et approuve le budget.</p>
<p><b>Conseil exécutif</b> : 34 personnes techniquement qualifiées en santé, désignées par des États élus par l'Assemblée pour trois ans. Il applique les décisions de l'Assemblée et prépare ses travaux (session annuelle en janvier).</p>
<p><b>Secrétariat</b> : dirigé par le Directeur général, nommé par l'Assemblée sur proposition du Conseil exécutif. <b>Tedros Adhanom Ghebreyesus</b> (élu le 23 mai 2017, réélu le 24 mai 2022) est en second mandat depuis le 16 août 2022 ; il s'achève le 15 août 2027, et l'Assemblée de mai 2027 choisira son successeur. Un Directeur général n'est rééligible qu'une fois.</p>
<p><b>Budget</b> : l'Assemblée de mai 2025 a approuvé un budget de base de 4,2 milliards de dollars pour 2026-2027 et une hausse des contributions obligatoires des États (20 %). L'OMS est financée par ces contributions et par des contributions volontaires.</p>
$b$, $s$[{"url":"https://www.who.int/about/governance/.","label":"OMS — Gouvernance (Assemblée, Conseil exécutif, Directeur général)"},{"url":"https://www.who.int/governance/eb/en/","label":"OMS — Conseil exécutif (34 membres, trois ans)"},{"url":"https://www.who.int/about/governance/election-of-the-who-director-general","label":"OMS — Élection du Directeur général (mandat jusqu'au 15 août 2027)"},{"url":"https://www.who.int/governance/en/","label":"OMS — Directeur général (élu 2017, réélu 2022)"},{"url":"https://www.who.int/news/item/20-05-2025-seventy-eighth-world-health-assembly---daily-update--20-may-2025","label":"OMS — Assemblée de mai 2025 : budget 2026-2027 de 4,2 milliards de dollars"},{"url":"https://www.health.gov.au/sites/default/files/2025-09/world-health-organization-frequently-asked-questions.pdf","label":"Gouvernement australien — Foire aux questions sur l'OMS (rôles de l'Assemblée et du Conseil)"}]$s$),

('OMS (Organisation mondiale de la santé)', 'Composition et statuts', $b$
<p><b>194 États membres</b> selon l'OMS (page « Pays », consultée le 28 décembre 2026). Tout État membre de l'ONU peut devenir membre en acceptant la Constitution ; les autres États sont admis par un vote à la majorité simple de l'Assemblée. Les territoires qui ne conduisent pas leurs relations internationales peuvent être admis comme <b>membres associés</b> (Porto Rico et Tokelau, d'après un document de l'OMS ; les îles Féroé ont été admises en 2021 sous réserve de notification, statut actuel non vérifié).</p>
<p><b>Sur la carte : 192 pays.</b> Deux membres ne sont pas sur la carte (Îles Cook et Niue, qui ne sont pas membres de l'ONU). Le <b>Liechtenstein</b> est le seul État de l'ONU qui n'est pas membre. Kosovo, Palestine, Taïwan et Vatican ne figurent pas dans la liste des membres de l'OMS.</p>
<p><b>États-Unis</b> : en 2025, le Secrétaire général de l'ONU (dépositaire de la Constitution) a diffusé leur notification de retrait, avec effet déclaré au 22 janvier 2026. L'OMS les maintient sur sa liste avec la mention que cette notification est « en cours d'examen par ses organes directeurs ».</p>
<p><b>Argentine</b> : elle a notifié son retrait (reçu par l'ONU le 17 mars 2025, effet annoncé au 17 mars 2026). L'Assemblée de mai 2026 en a pris note sans le reconnaître formellement ; l'OMS la garde sur sa liste. La Constitution ne prévoit pas de procédure de retrait, d'où ces situations juridiquement discutées.</p>
$b$, $s$[{"url":"https://who.int/countries/en/","label":"OMS — Pays : 194 États membres, liste et note sur les États-Unis (consultée le 28 décembre 2026)"},{"url":"https://apps.who.int/gb/ebwha/pdf_files/WHA74/A74_INF5-fr.pdf","label":"OMS — Document A74/INF./5 (membres associés : Porto Rico et Tokelau)"},{"url":"https://apps.who.int/gb/ebwha/pdf_files/WHA74/A74_R2-en.pdf","label":"OMS — Résolution WHA74.2 (admission des îles Féroé comme membre associé, 2021)"},{"url":"https://relief.unboundmedicine.com/relief/view/The-World-Factbook/563728/all/World_Health_Organization__WHO_","label":"CIA World Factbook — OMS (tous les membres de l'ONU sauf le Liechtenstein, plus Îles Cook et Niue)"},{"url":"https://healthpolicy-watch.news/who-assembly-declines-argentinas-withdrawal/","label":"Health Policy Watch — l'Assemblée ne reconnaît pas le retrait de l'Argentine (mai 2026)"},{"url":"https://www.bssnews.net/news/389616","label":"AFP/BSS, 23 mai 2026 — les États membres prennent note de la lettre de retrait de l'Argentine"},{"url":"https://apps.who.int/gb/ebwha/pdf_files/WHA79/A79_BCONF4-en.pdf","label":"OMS — Assemblée WHA79 : projet de résolution sur le retrait de l'Argentine (notification reçue le 17 mars 2025)"}]$s$),

('OMS (Organisation mondiale de la santé)', 'Activités et rôle international', $b$
<p>L'OMS assure un leadership sur les questions de santé mondiale, oriente la recherche en santé, fixe des normes et des standards, propose des options de politiques fondées sur les données, apporte un appui technique aux États, suit et évalue les tendances de santé, finance des recherches médicales et fournit une aide d'urgence lors de catastrophes. Elle travaille aussi sur la nutrition, le logement, l'assainissement et les conditions de travail.</p>
<p><b>Rôle international</b> : seule organisation mondiale de santé publique à vocation universelle. Ses États membres peuvent adopter des conventions juridiquement contraignantes (article 19 de la Constitution) : la Convention-cadre pour la lutte antitabac (2003) et l'Accord sur les pandémies (2025). Le Règlement sanitaire international (révisé en 2005, amendé en 2024) est le principal cadre juridique mondial de détection et de réponse aux urgences sanitaires.</p>
<p>L'OMS est présente physiquement dans 166 des 194 États membres.</p>
$b$, $s$[{"url":"https://www.who.int/monaco/about-us","label":"OMS — Présentation : missions et activités"},{"url":"https://who.int/mega-menu/countries/who-in-countries/country-office-profiles","label":"OMS — Présence dans les pays (166 des 194 États membres)"},{"url":"https://www.who.int/news-room/questions-and-answers/item/pandemic-prevention--preparedness-and-response-accord","label":"OMS — Accord sur les pandémies (article 19 de la Constitution)"},{"url":"https://www.un.org/en/focus/pandemic-preparedness","label":"ONU — Préparation aux pandémies (Règlement sanitaire international 2005, amendements 2024)"}]$s$),

('OMS (Organisation mondiale de la santé)', 'Repères historiques', $b$
<ul>
<li><b>1946</b> : adoption de la Constitution (22 juillet). <b>1948</b> : entrée en vigueur (7 avril), première Assemblée (24 juin).</li>
<li><b>1955</b> : lancement du programme mondial d'éradication du paludisme. <b>1967</b> : programme intensifié d'éradication de la variole. <b>1969</b> : l'Assemblée adopte le premier Règlement sanitaire international.</li>
<li><b>1978</b> : Déclaration d'Alma-Ata sur les soins de santé primaires.</li>
<li><b>1980</b> : l'OMS certifie la variole éradiquée.</li>
<li><b>21 mai 2003</b> : adoption de la Convention-cadre pour la lutte antitabac, en vigueur depuis le 27 février 2005 (premier traité négocié sous l'égide de l'OMS).</li>
<li><b>2020-2023</b> : pandémie de COVID-19, qui conduit à la négociation d'un accord mondial.</li>
<li><b>20 mai 2025</b> : l'Assemblée adopte par consensus l'Accord sur les pandémies (124 voix pour, 0 contre, 11 abstentions en commission) ; il entrera en vigueur 30 jours après la ratification par 60 pays.</li>
<li><b>22 janvier 2026</b> : date d'effet déclarée du retrait des États-Unis (en cours d'examen). <b>Mai 2026</b> : l'Assemblée prend note du retrait notifié par l'Argentine sans le reconnaître formellement.</li>
</ul>
$b$, $s$[{"url":"https://www.who.int/about/history","label":"OMS — Histoire"},{"url":"https://oneill.law.georgetown.edu/publications/timeline-of-the-history-of-the-who/","label":"O'Neill Institute (Georgetown) — Chronologie de l'histoire de l'OMS"},{"url":"https://www.who.int/campaigns/75-years-of-improving-public-health/stories","label":"OMS — 75 ans : variole certifiée éradiquée en 1980"},{"url":"https://www.who.int/europe/teams/tobacco/who-framework-convention-on-tobacco-control-%28who-fctc%29","label":"OMS/Europe — Convention-cadre antitabac (adoptée le 21 mai 2003, en vigueur le 27 février 2005)"},{"url":"https://www.who.int/news/item/20-05-2025-world-health-assembly-adopts-historic-pandemic-agreement-to-make-the-world-more-equitable-and-safer-from-future-pandemics","label":"OMS — Adoption de l'Accord sur les pandémies, 20 mai 2025"},{"url":"https://www.who.int/health-topics/pandemic-agreement","label":"OMS — Accord sur les pandémies (entrée en vigueur après 60 ratifications)"}]$s$),

-- ===================== FMI =====================
('FMI (Fonds monétaire international)', 'Fiche d''identité', $b$
<p><b>Nom officiel</b> : Fonds monétaire international (International Monetary Fund). <b>Sigle</b> : FMI (IMF en anglais). Institution financière internationale née des accords de Bretton Woods, rattachée au système des Nations unies.</p>
<p><b>Création, entrée en vigueur, début des opérations — trois dates distinctes</b> :</p>
<ul>
<li><b>Juillet 1944</b> : conférence de Bretton Woods (New Hampshire, 44 pays). Les statuts (Articles of Agreement) sont adoptés le <b>22 juillet 1944</b>.</li>
<li><b>27 décembre 1945</b> : les statuts entrent en vigueur, signés par 29 gouvernements représentant 80 % des quotes-parts initiales. C'est la date où le FMI existe formellement.</li>
<li><b>8-18 mars 1946</b> : réunion inaugurale du Conseil des gouverneurs à Savannah (Géorgie) ; décision d'installer le siège à Washington. <b>1er mars 1947</b> : début des opérations financières, avec 40 membres. Premier pays emprunteur : la France (mai 1947).</li>
</ul>
<p><b>Siège</b> : Washington (États-Unis). <b>Mission principale</b> : coopération monétaire internationale. <b>Objectifs</b> : favoriser le commerce international et la croissance économique, et décourager les politiques nuisibles à la prospérité.</p>
<p><b>Logo</b> : non ajouté (emblème protégé, aucune licence libre vérifiée).</p>
$b$, $s$[{"url":"https://www.imf.org/external/pubs/ft/survey/sup0998/14.htm","label":"FMI — Chronologie (Survey Supplement, 1998) : entrée en vigueur le 27 décembre 1945, Savannah 1946, Allemagne et Japon 1952"},{"url":"https://www.imf.org/external/about/histcoop.htm","label":"FMI — Histoire : naissance en décembre 1945, début d'activité le 1er mars 1947, France premier emprunteur"},{"url":"https://www.imf.org/en/Publications/Articles-of-Agreement/Issues/2016/12/30/Articles-of-Agreement-of-the-International-Monetary-Fund-Adopted-at-the-United-Nations-357","label":"FMI — Statuts : adoptés le 22 juillet 1944, en vigueur le 27 décembre 1945"},{"url":"https://www.govinfo.gov/content/pkg/STATUTE-60/pdf/STATUTE-60-Pg1401.pdf","label":"US Statutes at Large, vol. 60 — Accord du FMI, signé à Washington le 27 décembre 1945"},{"url":"https://www.imf.org/external/about/timeline/index.htm","label":"FMI — Chronologie : opérations depuis mars 1947 avec 40 membres"},{"url":"https://www.imf.org/en/About/Factsheets/IMF-at-a-Glance","label":"FMI — Le FMI en bref (missions)"}]$s$),

('FMI (Fonds monétaire international)', 'Gouvernance et fonctionnement', $b$
<p><b>Conseil des gouverneurs</b> : organe suprême. Chaque pays membre y a un gouverneur et un suppléant ; il se réunit une fois par an, lors des Assemblées annuelles du FMI et de la Banque mondiale, et décide des grandes questions (augmentation des ressources, admission de nouveaux membres).</p>
<p><b>Conseil d'administration</b> : 25 administrateurs, qui assurent la conduite quotidienne des affaires du Fonds.</p>
<p><b>Direction</b> : la directrice générale préside le Conseil d'administration, assistée de quatre directeurs généraux adjoints. <b>Kristalina Georgieva</b> est la directrice générale actuelle. Le premier directeur général fut le Belge Camille Gutt (1946-1951).</p>
<p><b>Moyens</b> : les ressources viennent surtout des quotes-parts des pays membres ; le FMI annonce une capacité de prêt d'environ 1 000 milliards de dollars (mars 2020, repris dans son rapport annuel 2026).</p>
$b$, $s$[{"url":"https://www.imf.org/en/About/Factsheets/IMF-at-a-Glance","label":"FMI — Le FMI en bref (Conseil des gouverneurs, Conseil d'administration de 25 membres, directrice générale et quatre adjoints)"},{"url":"https://www.imf.org/annual-report/2026/who-we-are/resources/","label":"FMI — Rapport annuel 2026 : 191 membres, ressources"},{"url":"https://www.imf.org/external/pubs/ft/survey/sup0998/14.htm","label":"FMI — Chronologie : Camille Gutt, premier directeur général (1946-1951)"},{"url":"https://international.vlex.com/vid/running-the-imf-51332141","label":"« Running the IMF » — le Conseil des gouverneurs se réunit une fois par an"}]$s$),

('FMI (Fonds monétaire international)', 'Composition et statuts', $b$
<p><b>191 pays membres</b> (rapport annuel 2026 du FMI), le dernier arrivé étant la <b>Principauté du Liechtenstein</b>, 191<sup>e</sup> membre le 21 octobre 2024. Avant lui : Andorre (190<sup>e</sup>, 16 octobre 2020), Nauru (189<sup>e</sup>, 12 avril 2016). Le FMI parle de « pays membres » et non d'« États membres » : le <b>Kosovo</b> (membre depuis 2009) en fait partie sans être membre de l'ONU.</p>
<p><b>Non membres parmi les États de l'ONU</b> : <b>Cuba</b> (membre fondateur, parti en 1964), la <b>Corée du Nord</b> (n'a jamais demandé son adhésion) et <b>Monaco</b>. Taïwan, la Palestine, le Vatican et le Sahara occidental ne sont pas non plus dans la liste.</p>
<p><b>Sur la carte : 191 pays.</b> La liste a été reconstituée à partir du total officiel de 191 et de ces exclusions ; la liste nominative officielle du FMI (dernière mise à jour du 11 novembre 2024) n'a été lue qu'en partie.</p>
$b$, $s$[{"url":"https://www.imf.org/annual-report/2026/who-we-are/resources/","label":"FMI — Rapport annuel 2026 : 191 membres"},{"url":"https://www.imf.org/en/news/articles/2024/10/21/pr-24387-liechtenstein-principality-of-liechtenstein-becomes-imfs-191st-member","label":"FMI — Le Liechtenstein devient le 191e membre (21 octobre 2024)"},{"url":"https://www.imf.org/en/News/Articles/2020/10/16/pr20315-andorra-principality-of-andorra-becomes-imfs-190th-member","label":"FMI — Andorre devient le 190e membre (16 octobre 2020)"},{"url":"https://www.imf.org/en/news/articles/2015/09/28/04/53/socar041216a","label":"FMI — Nauru devient le 189e membre (12 avril 2016)"},{"url":"https://www.imf.org/external/np/sec/memdir/memdate.htm","label":"FMI — Liste des membres avec dates d'adhésion (mise à jour le 11 novembre 2024)"},{"url":"https://0-www-imf-org.library.svsu.edu/external/pubs/ft/history/2012/pdf/c2.pdf","label":"FMI — Histoire 1990-2012, chapitre 2 (Cuba parti en 1964 ; Corée du Nord, Monaco, etc. non membres)"},{"url":"https://www.bpb.de/nachschlagen/zahlen-und-fakten/globalisierung/52805/imf","label":"bpb — FMI : le Kosovo, membre du FMI sans être à l'ONU (2009)"}]$s$),

('FMI (Fonds monétaire international)', 'Activités et rôle international', $b$
<p>Le FMI assure trois types d'activités auprès de ses membres : la <b>surveillance</b> de leurs politiques économiques et financières, les <b>prêts</b> (aide financière en contrepartie de réformes, la « conditionnalité » étant explicitement prévue par les statuts depuis 1968) et l'<b>assistance technique</b>.</p>
<p><b>Rôle international</b> : gardien de la stabilité du système monétaire et financier mondial. Il intervient surtout lors des crises de balance des paiements et de dette, et il émet des droits de tirage spéciaux (DTS), actif de réserve dont la première allocation date de 1970. Les membres se retrouvent chaque année aux Assemblées annuelles avec la Banque mondiale.</p>
$b$, $s$[{"url":"https://www.imf.org/en/news/articles/2015/09/28/04/53/socar041216a","label":"FMI — Nauru : accès à la surveillance, aux prêts et à l'assistance technique"},{"url":"https://www.imf.org/en/About/Factsheets/IMF-at-a-Glance","label":"FMI — Le FMI en bref"},{"url":"https://www.zippia.com/international-monetary-fund-careers-27533/history","label":"Zippia — Historique du FMI (conditionnalité depuis 1968) ; piste, à recouper"},{"url":"https://advocatetanmoy.com/a-chronology-imfs-evolution-since-1944/","label":"Chronologie du FMI (reprise des dates de la chronologie officielle du FMI : premières allocations de DTS le 1er janvier 1970) ; piste, à recouper"}]$s$),

('FMI (Fonds monétaire international)', 'Repères historiques', $b$
<ul>
<li><b>Juillet 1944</b> : conférence de Bretton Woods. <b>27 décembre 1945</b> : entrée en vigueur des statuts. <b>1er mars 1947</b> : début des opérations ; mai 1947 : premier prêt, à la France.</li>
<li><b>1950</b> : la Pologne se retire du FMI. <b>1952</b> : l'Allemagne et le Japon deviennent membres (août).</li>
<li><b>1964</b> : Cuba quitte le FMI.</li>
<li><b>1er janvier 1970</b> : première allocation de droits de tirage spéciaux.</li>
<li><b>Août 1971</b> : les États-Unis mettent fin à la convertibilité du dollar en or, ce qui met fin au système de changes fixes de Bretton Woods. <b>Avril 1978</b> : le FMI reconnaît à ses membres le droit de choisir leur régime de change.</li>
<li><b>Août 1982</b> : le Mexique suspend le paiement de sa dette et déclenche la crise de la dette latino-américaine. <b>Juillet 1997</b> : la Thaïlande dévalue le baht, début de la crise financière asiatique.</li>
<li><b>Septembre 2008</b> : faillite de Lehman Brothers, début de la crise financière mondiale ; novembre 2008 : sommet du G20 à Washington.</li>
<li><b>2020</b> : récession liée au COVID-19 ; le FMI se dit prêt à mobiliser 1 000 milliards de dollars.</li>
<li><b>2016-2024</b> : trois nouveaux membres : Nauru (2016), Andorre (2020), Liechtenstein (octobre 2024), qui porte le total à 191.</li>
</ul>
$b$, $s$[{"url":"https://www.imf.org/external/about/timeline/index.htm","label":"FMI — Chronologie : 1944, 1947, 1950, 1971, 1978, 1982, 1997, 2008, 2020"},{"url":"https://www.imf.org/external/pubs/ft/survey/sup0998/14.htm","label":"FMI — Chronologie (Survey Supplement, 1998) : 1945, 1946, 1952"},{"url":"https://www.imf.org/external/about/histcoop.htm","label":"FMI — Histoire : France, premier emprunteur en 1947"},{"url":"https://0-www-imf-org.library.svsu.edu/external/pubs/ft/history/2012/pdf/c2.pdf","label":"FMI — Histoire 1990-2012 : Cuba parti en 1964"},{"url":"https://www.imf.org/en/news/articles/2024/10/21/pr-24387-liechtenstein-principality-of-liechtenstein-becomes-imfs-191st-member","label":"FMI — Liechtenstein, 191e membre"},{"url":"https://www.zippia.com/international-monetary-fund-careers-27533/history","label":"Zippia — mars 2020 : 1 000 milliards de dollars mobilisables ; piste, à recouper"}]$s$)
)
insert into dossier_entries (owner_type, owner_id, type, title, body_html, sources, status, history)
select 'group', g.id::text, 'text', d.title, trim(d.body), d.src::jsonb, 'published', '[]'::jsonb
from d join groups g on g.name = d.org and g.kind = 'organisation'
where not exists (
  select 1 from dossier_entries e where e.owner_type = 'group' and e.owner_id = g.id::text and e.title = d.title
);
