-- unesco_v1 — deux rubriques du dossier de l'UNESCO, rangées dans « Actions et compétences » (chantier « unesco », 2026-12-28).
--   1. « Critères de sélection du patrimoine mondial » (les dix critères, valeur universelle exceptionnelle, procédure d'inscription)
--   2. « Patrimoine culturel immatériel » (Convention de 2003, trois listes, cinq domaines)
-- Le groupe UNESCO existe déjà (chantier « groupes »). Idempotente (rien si la rubrique existe déjà), non destructive, sans nouvelle table
-- (donc pas de RLS à ajouter : on n'écrit que dans dossier_entries, déjà protégée).
-- Sources : voir docs/sources/unesco.md.
with d(title, body, src) as (values
('Critères de sélection du patrimoine mondial', $b$
<p>Pour être inscrit sur la Liste du patrimoine mondial, un bien doit avoir une <b>valeur universelle exceptionnelle</b> (VUE) et répondre à <b>au moins un des dix critères</b> de sélection. Ces critères sont définis dans les <b>Orientations devant guider la mise en œuvre de la Convention du patrimoine mondial</b> (Convention de 1972). Jusqu'à la fin de 2004, il y avait deux séries séparées (six critères culturels, quatre critères naturels) ; depuis les Orientations de 2005, il n'y a plus qu'une seule série de dix critères.</p>
<h3>La valeur universelle exceptionnelle</h3>
<p>Selon les Orientations, la valeur universelle exceptionnelle signifie une importance culturelle et/ou naturelle tellement exceptionnelle qu'elle transcende les frontières nationales et qu'elle présente le même caractère inestimable pour les générations actuelles et futures de l'ensemble de l'humanité. À ce titre, la protection permanente de ce patrimoine est de la plus haute importance pour la communauté internationale tout entière.</p>
<p>Un bien doit aussi remplir les conditions d'<b>intégrité</b> et/ou d'<b>authenticité</b> et disposer d'un <b>système de protection et de gestion</b> adéquat pour être inscrit.</p>
<h3>Les critères culturels (i) à (vi)</h3>
<p>Le bien doit :</p>
<ul>
<li><b>(i)</b> représenter un chef-d'œuvre du génie créateur humain ;</li>
<li><b>(ii)</b> témoigner d'un échange d'influences considérable pendant une période donnée ou dans une aire culturelle déterminée, sur le développement de l'architecture ou de la technologie, des arts monumentaux, de la planification des villes ou de la création de paysages ;</li>
<li><b>(iii)</b> apporter un témoignage unique ou du moins exceptionnel sur une tradition culturelle ou une civilisation vivante ou disparue ;</li>
<li><b>(iv)</b> offrir un exemple éminent d'un type de construction ou d'ensemble architectural ou technologique ou de paysage illustrant une ou des périodes significative(s) de l'histoire humaine ;</li>
<li><b>(v)</b> être un exemple éminent d'établissement humain traditionnel, de l'utilisation traditionnelle du territoire ou de la mer, qui soit représentatif d'une culture (ou de cultures), ou de l'interaction humaine avec l'environnement, spécialement quand celui-ci est devenu vulnérable sous l'impact d'une mutation irréversible ;</li>
<li><b>(vi)</b> être directement ou matériellement associé à des événements ou des traditions vivantes, des idées, des croyances ou des œuvres artistiques et littéraires ayant une signification universelle exceptionnelle (le Comité considère que ce critère doit préférablement être utilisé conjointement avec d'autres critères).</li>
</ul>
<h3>Les critères naturels (vii) à (x)</h3>
<p>Le bien doit :</p>
<ul>
<li><b>(vii)</b> représenter des phénomènes naturels remarquables ou des aires d'une beauté naturelle et d'une importance esthétique exceptionnelles ;</li>
<li><b>(viii)</b> être des exemples éminemment représentatifs des grands stades de l'histoire de la terre, y compris le témoignage de la vie, de processus géologiques en cours dans le développement des formes terrestres ou d'éléments géomorphiques ou physiographiques ayant une grande signification ;</li>
<li><b>(ix)</b> être des exemples éminemment représentatifs de processus écologiques et biologiques en cours dans l'évolution et le développement des écosystèmes et communautés de plantes et d'animaux terrestres, aquatiques, côtiers et marins ;</li>
<li><b>(x)</b> contenir les habitats naturels les plus représentatifs et les plus importants pour la conservation in situ de la diversité biologique, y compris ceux où survivent des espèces menacées ayant une valeur universelle exceptionnelle du point de vue de la science ou de la conservation.</li>
</ul>
<h3>Comment les trois catégories en découlent</h3>
<p>Un bien est <b>culturel</b> s'il est inscrit au titre d'un ou plusieurs critères (i) à (vi), <b>naturel</b> s'il l'est au titre de critères (vii) à (x) seulement, et <b>mixte</b> s'il l'est au titre d'au moins un critère de chaque série. Dans les données ouvertes de l'UNESCO (consultées le 28 décembre 2026), la Liste compte 1 273 biens : 991 culturels, 240 naturels et 42 mixtes.</p>
<h3>Exemples de biens (critères tels qu'indiqués dans les données de l'UNESCO)</h3>
<ul>
<li>Le Taj Mahal (Inde) : critère (i) seul.</li>
<li>Angkor (Cambodge) : critères (i), (ii), (iii) et (iv).</li>
<li>Petra (Jordanie) : critères (i), (iii) et (iv).</li>
<li>Les rizières en terrasses des cordillères des Philippines : critères (iii), (iv) et (v).</li>
<li>Auschwitz-Birkenau (Pologne) et le Mémorial de la paix d'Hiroshima (Japon) : critère (vi) seul, au titre de la mémoire.</li>
<li>Les îles Galápagos (Équateur) et le parc national de Yellowstone (États-Unis) : critères (vii), (viii), (ix) et (x).</li>
<li>Le parc national de Serengeti (Tanzanie) : critères (vii) et (x).</li>
<li>Le sanctuaire historique de Machu Picchu (Pérou), bien mixte : critères (i), (iii), (vii) et (ix).</li>
</ul>
<h3>La procédure d'inscription, en grandes étapes</h3>
<ol>
<li>Seul un <b>État partie</b> à la Convention peut proposer un bien. Il dresse d'abord une <b>liste indicative</b> de ses biens : un bien doit y figurer avant de pouvoir être examiné.</li>
<li>L'État dépose un <b>dossier de proposition d'inscription</b> auprès du Centre du patrimoine mondial, avant le <b>1er février</b> ; le Centre vérifie qu'il est complet. Un dossier complet reçu à cette date est examiné l'année suivante.</li>
<li>Le dossier est <b>évalué de façon indépendante</b>, pendant environ quatorze mois, par les organisations consultatives : l'<b>ICOMOS</b> pour les biens culturels, l'<b>UICN</b> pour les biens naturels (l'ICCROM apporte des conseils sur la conservation et la formation).</li>
<li>Le <b>Comité du patrimoine mondial</b>, qui se réunit une fois par an, décide : inscrire le bien, ne pas l'inscrire, le <b>renvoyer</b> (l'État complète son dossier) ou <b>différer</b> l'examen.</li>
</ol>
$b$, $s$[{"url":"https://whc.unesco.org/fr/criteres/","label":"UNESCO, Centre du patrimoine mondial — Les critères de sélection"},{"url":"https://whc.unesco.org/fr/orientations/","label":"UNESCO, Centre du patrimoine mondial — Orientations devant guider la mise en œuvre de la Convention (valeur universelle exceptionnelle, intégrité, authenticité)"},{"url":"https://whc.unesco.org/fr/nominations/","label":"UNESCO, Centre du patrimoine mondial — Propositions d'inscription : liste indicative, dossier, évaluation, décision du Comité"},{"url":"https://data.unesco.org/explore/dataset/whc001/","label":"UNESCO — Jeu de données ouvert « Biens du patrimoine mondial » (whc001), licence CC BY-SA 4.0 : catégories et critères par bien"}]$s$),
('Patrimoine culturel immatériel', $b$
<p>Le <b>patrimoine culturel immatériel</b> (PCI) est distinct du patrimoine mondial « matériel » (monuments, sites, paysages) : il ne désigne pas un lieu, mais des <b>pratiques vivantes</b> que des communautés reconnaissent comme faisant partie de leur patrimoine et qu'elles se transmettent. Il relève d'un autre traité : la <b>Convention pour la sauvegarde du patrimoine culturel immatériel</b>, adoptée à Paris le <b>17 octobre 2003</b> et entrée en vigueur le <b>20 avril 2006</b>.</p>
<h3>Ce que couvre la Convention</h3>
<p>La Convention vise les pratiques, représentations, expressions, connaissances et savoir-faire que les communautés reconnaissent comme faisant partie de leur patrimoine culturel. Elle les range en cinq domaines :</p>
<ul>
<li>les traditions et expressions orales, y compris la langue comme vecteur du patrimoine culturel immatériel ;</li>
<li>les arts du spectacle ;</li>
<li>les pratiques sociales, rituels et événements festifs ;</li>
<li>les connaissances et pratiques concernant la nature et l'univers ;</li>
<li>les savoir-faire liés à l'artisanat traditionnel.</li>
</ul>
<h3>Les trois listes</h3>
<ul>
<li><b>La Liste représentative du patrimoine culturel immatériel de l'humanité</b> (article 16) : elle montre la diversité de ce patrimoine ; elle compte 768 éléments dans les données ouvertes de l'UNESCO consultées le 28 décembre 2026.</li>
<li><b>La Liste du patrimoine culturel immatériel nécessitant une sauvegarde urgente</b> (article 17) : elle regroupe les éléments dont la transmission est menacée ; 92 éléments.</li>
<li><b>Le Registre de bonnes pratiques de sauvegarde</b> (article 18) : il recense des programmes ou projets de sauvegarde jugés exemplaires ; 43 entrées.</li>
</ul>
<p>Au total, 903 éléments (consultation du 28 décembre 2026). Les 90 « chefs-d'œuvre du patrimoine oral et immatériel de l'humanité » proclamés entre 2001 et 2005 ont été intégrés à la Liste représentative en application de l'article 31 de la Convention.</p>
<h3>Sur la carte</h3>
<p>Les données ouvertes de l'UNESCO ne donnent <b>pas de coordonnées</b> pour ces éléments (une pratique n'a pas d'emplacement unique). Ils sont donc montrés <b>par pays</b> : une pastille par pays, dont les couleurs distinguent les trois listes ; un élément partagé entre plusieurs pays apparaît dans chacun d'eux. Chaque élément a sa propre fiche : description, communauté ou pays d'origine, transmission et importance culturelle.</p>
$b$, $s$[{"url":"https://ich.unesco.org/fr/convention","label":"UNESCO — Texte de la Convention pour la sauvegarde du patrimoine culturel immatériel (2003)"},{"url":"https://ich.unesco.org/index.php?lg=fr&pg=00482","label":"UNESCO — 20e anniversaire de la Convention : entrée en vigueur le 20 avril 2006, intégration des chefs-d'œuvre à la Liste représentative"},{"url":"https://www.culture.gouv.fr/Thematiques/Patrimoine-culturel-immateriel/Le-Patrimoine-culturel-immateriel/Le-Patrimoine-culturel-immateriel-a-l-Unesco","label":"Ministère de la Culture — Le patrimoine culturel immatériel à l'Unesco (trois listes, Convention du 17 octobre 2003)"},{"url":"https://data.unesco.org/explore/dataset/ich001/","label":"UNESCO — Jeu de données ouvert « Éléments du patrimoine culturel immatériel » (ich001), licence CC BY-SA 4.0 : listes et effectifs"}]$s$)
)
insert into dossier_entries (owner_type, owner_id, type, title, body_html, sources, status, history, category_id)
select 'group', g.id::text, 'text', d.title, trim(d.body), d.src::jsonb, 'published', '[]'::jsonb, '7467c985-50f7-4b9b-ba3c-bccefce858dc'::uuid
from d join groups g on g.name like 'UNESCO%' and g.kind = 'organisation'
where not exists (
  select 1 from dossier_entries e where e.owner_type = 'group' and e.owner_id = g.id::text and e.title = d.title
);
