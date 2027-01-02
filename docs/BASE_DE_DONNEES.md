# Base de données (Supabase)

L'appli utilise un projet **Supabase** (PostgreSQL + authentification + stockage de fichiers).
L'adresse du projet et la clé « anon » sont dans `.env.production` (voir plus bas pourquoi
c'est acceptable de les commiter). **Aucune migration ne s'applique automatiquement par le site** ;
**depuis le 2026-11-02 c'est l'IA qui exécute chaque migration** via le connecteur Supabase (avant, Martin les collait
à la main dans SQL Editor, d'où les mentions « à lancer dans SQL Editor » dans les anciens fichiers, qu'on ne modifie pas).

## ⚠️ Le dépôt ne permet pas, à ce jour, de reconstruire la base à l'identique

Numéros de migration **absents du dépôt** : **v13, v14, v15, v16, v17, v18, v21, v22, v23, v25**.

Conséquences concrètes :

- Si le projet Supabase était perdu, rejouer les fichiers présents **ne redonnerait pas** la
  base actuelle.
- `schema_v28.sql` dit que l'appli est en régime « administrateur seul » **depuis schema_v13**,
  qui n'existe pas ici. Le régime réel des droits d'écriture ne peut donc pas être vérifié
  depuis le dépôt (voir « Droits d'accès »).

**Action recommandée (à faire une fois, par Martin, ~10 minutes)** : exporter le schéma réel
depuis Supabase (Dashboard → Database → export du schéma, ou `supabase db dump --schema public`)
et le déposer dans `supabase/schema_actuel.sql`, avec la date d'export en première ligne.
Ce fichier devient la référence de l'état réel ; les `schema_vN.sql` restent l'historique.
**Faire aussi une sauvegarde des données** (export CSV/SQL) avant tout gros chantier.

## Tables (d'après les fichiers du dépôt)

| Domaine | Tables |
|---|---|
| Utilisateurs | `profiles` (champ `role` : `reader`, `contributor`, `moderator`, `admin`) ; `role_changes` (journal des changements de rôle) |
| Pays | `countries`, `country_leaders` (dirigeants multiples), `country_links` (liens entre pays/groupes) |
| Dossiers | `dossier_categories`, `dossier_sections` (sous-catégories imbriquables, portent aussi les périodes de frise), `dossier_entries` (fiches : texte, photo, lien, hémicycle, généalogie, frise) |
| Groupes | `groups`, `group_members`, `group_categories` |
| Indicateurs | `indicator_categories`, `indicators`, `indicator_values` (chargées par `data_owid_load.sql` ; **l'affichage utilise les JSON statiques**, pas ces tables) |
| Carte | `map_features` (ports, détroits, bases, câbles, pipelines, points d'intérêt), `historical_territory_links` |
| Généalogie | `genealogy_members`, `genealogy_relations`, `genealogy_member_statuses` |
| Frises | `timeline_events`, `timeline_event_fiches`, `timeline_placements`, `timeline_categories` ; `timeline_items` = **ancien prototype, abandonné, volontairement non supprimé** |
| Monnaies | `devises`, `taux_devises`, `devises_etat` (lecture publique ; écriture seulement par la tâche automatique) |
| Réglages | `app_settings` |
| Fichiers | bucket de stockage public en lecture : `dossier-photos` |

Fonction clé : `public.is_admin()` (définie en v1) — vrai si l'utilisateur connecté a le rôle
`admin` dans `profiles`. Les règles de sécurité au niveau des lignes (RLS) l'utilisent.

## Droits d'accès

**Régime en vigueur depuis `design_v5` (2026-12-26, accord de Martin)** — 4 rôles, une seule fonction de décision `has_role(...)` :
lecteur (consulte) · contributeur (AJOUTE du contenu et des photos) · modérateur (ajoute, modifie, supprime tout le contenu, arbres et frises compris) ·
administrateur (tout + comptes, rôles, `app_settings`). Un nouveau compte est **lecteur**. Lecture publique partout. Chaque changement de rôle est noté dans `role_changes` ;
le dernier administrateur ne peut pas être rétrogradé (déclencheur) ; personne ne se promeut soi-même (`profiles_update_self`). Les règles s'appellent `droits_insert` / `droits_update` / `droits_delete`.
Gérer les rôles : onglet « Paramètres » du site (administrateurs). Avant `design_v5`, n'importe quel compte connecté pouvait AJOUTER dans une douzaine de tables
(l'inscription étant ouverte) : c'est corrigé. **Ce qui suit est l'historique, gardé pour mémoire.**

- Lecture : publique (policies `select` publiques).
- Écriture : l'historique est contradictoire dans le dépôt. v1 : admin ; v4/v8 (2026-10-01) :
  tout compte connecté ; puis « admin seul depuis v13 » (fichier absent) ; v28 remet les frises
  en admin seul. Côté navigateur, `isAdmin()` (dans `src/dossier.ts`) exige `role = 'admin'` et
  que le mode lecture soit désactivé.
- **Le navigateur n'est PAS une protection** : la vraie barrière, ce sont les policies RLS en
  base. **À vérifier une fois dans Supabase** (Authentication → Policies) que les tables
  d'édition (dossiers, groupes, liens, généalogie, frises, `map_features`, stockage) n'autorisent
  bien l'écriture qu'aux administrateurs, si c'est le régime voulu.
- Cas à part : les politiques de stockage v4 limitent la modification/suppression d'une photo à
  son propriétaire (`owner = auth.uid()`) ; l'envoi est ouvert à tout compte connecté.

## Clé « anon » commitée : pourquoi c'est acceptable (et ses limites)

`VITE_SUPABASE_ANON_KEY` est une clé **publique par conception** : elle finit de toute façon
dans le JavaScript envoyé à chaque visiteur. Sa sécurité repose **entièrement sur les policies
RLS**. Règles :

- Ne **jamais** commiter une clé `service_role` / `sb_secret_…` (`npm run check:repo` bloque ça).
- Toute nouvelle table : activer la RLS et écrire les policies **dans la même migration**.

## Écrire une nouvelle migration

1. Nom = `supabase/<chantier>/<chantier>_vN.sql` (chantiers : arbres, frises, carte, historique, groupes, dossiers, indicateurs ;
   voir `docs/CHANTIERS.md`), **N = plus grand numéro de ce chantier + 1** (arbres continue à **arbres_v61** ; les autres
   commencent à v1). Les fichiers `schema_v1…v60` ci-dessous gardent leur nom. Jamais deux fichiers avec le même nom.
2. En-tête : date, raison (la demande de Martin), ce que le script ajoute/modifie.
3. **Idempotente** (`if not exists`, `drop policy if exists`…) et **sans suppression de
   données**, sauf accord explicite de Martin.
4. Ne **jamais modifier** une migration déjà exécutée : écrire une migration corrective
   (comme v28, v34, v35).
5. **Exécuter le fichier soi-même** (connecteur Supabase), contrôler le résultat par une requête, puis le dire à Martin.
   Suppression de données ou changement de droits : accord de Martin d'abord.
6. Ajouter une ligne ci-dessous.

## Historique des migrations présentes

| Fichier | Contenu |
|---|---|
| v1 | Schéma initial (profils, `is_admin`, pays, dossiers…) |
| v2 | Compléments (dont `map_features`) |
| v3 | Dossiers pour ports / détroits / bases / câbles / pipelines |
| v4 | Fiche pays + système de dossier complet ; bucket `dossier-photos` |
| v5 | Hémicycles, groupes, indicateurs OWID, encyclopédie |
| v6 | Panneau Apparence (couleurs) |
| v7 | Liens entre pays/groupes |
| v8 | Édition ouverte à tout compte connecté (2026-10-01) |
| v9 | Points d'intérêt (`kind='poi'`, colonne `note`) |
| v10 | Image + cadrage sur catégories et sous-catégories |
| v11 | Arbres généalogiques (dynasties) |
| v12 | Dirigeants multiples par pays |
| v19 | Frises — **ancien prototype, abandonné** |
| v20 | Correspondance territoire historique → fiche actuelle (clé = nom OpenHistoricalMap ; **non utilisée** par la carte historique actuelle, voir `chantiers/historique.md`) |
| v24 | Statuts cumulés autour d'un membre (anneaux concentriques) |
| v26 | Subdivisions administratives par pays |
| v27 | Frises — nouveau modèle |
| v28 | Frises — écriture réservée aux administrateurs |
| v29 | Frises — couleurs des périodes, transitions cliquables, points colorés |
| v30 | Frises — hauteur réglée à la main d'un point (tige) |
| v31 | Frises — catégories de points, durée, sous-frise |
| v32 | Arbre généalogique « Luxembourg » (données) |
| v33 | Arbres « Wettin » et « Hohenzollern » (données) |
| v34 | Correctif de v33 |
| v35 | Correctif : ascendants d'Élisabeth de Misnie |
| v36 | Membres d'un autre arbre « épinglés » (`pinned`) |
| v37 | Masquer un membre étranger dans un arbre (`hidden`) sans supprimer ses liens |
| v38 | Données : branche ernestine des Wettin (29 membres, épouses créées dans Wittelsbach / Welf / Glücksbourg) — à exécuter une seule fois |
| v39 | Données : Pologne — arbres Piast, Anjou-Hongrie, Báthory, Leszczyński, Poniatowski (créés) + Jagellon, Vasa, Wiśniowiecki, Sobieski (complétés) ; épouses créées dans Přemyslides / Habsbourg / Saliens / Wittelsbach / Stuart — à exécuter une seule fois, après v38 |
| v40 | Données : Tchéquie — Přemyslides complétés (épouses, frères, fils), arbres « Jagellon » (Bohême-Hongrie) et « Poděbrady » créés — à exécuter après v39 |
| v41 | Données : Hongrie — arbres Árpád, Anjou-Hongrie, Hunyadi, Zápolya (créés) ; épouses créées dans Ottoniens / Capétiens / Barcelone / Habsbourg / Luxembourg / Piast / Wittelsbach ; Adélaïde et Constance de Hongrie, sainte Kinga et Barbara Zápolya rattachées à leur vrai arbre — à exécuter après v40 |
| v42 | Données : Autriche — arbres Babenberg et Habsbourg-Lorraine (créés) ; Hélène de Hongrie (Árpád), Henri (VII) (Hohenstaufen), épouses bavaroises, siciliennes, parmesanes, belge et saxonne créées dans leur arbre ; Agnès de Babenberg, Gertrude, Marguerite et Agnès d'Autriche rattachées à Babenberg — à exécuter après v41 |
| v43 | Données : Russie — arbres Riourikides, Godounov, Romanov (créés) ; épouses créées dans Hohenzollern / Glücksbourg / Welf ; femmes riourikides déplacées depuis Árpád / Piast / Jagellon / Saliens ; Marie-Louise d'Autriche déplacée de Bonaparte vers Habsbourg-Lorraine ; lien avec Maria Alexandrovna (v38) — à exécuter après v41 et v42 |
| v44 | Données : Roumanie — arbres Basarab, Mușat, Hohenzollern-Sigmaringen (créés) ; branche de Sigmaringen dans l'arbre Hohenzollern ; Anne de Bourbon-Parme dans Bourbon-Parme ; liens vers Alfred et Maria Alexandrovna (v38) — à exécuter après v43 |
| v45 | Données : Grèce — arbres Wittelsbach (Othon Ier) et Glücksbourg (Georges Ier → Constantin II) ; épouses créées dans Wettin / Romanov / Hohenzollern / Welf ; Christian X, Frédéric IX, Ingrid et Anne-Marie ajoutés à Glücksbourg (Danemark) ; Hélène de Grèce rattachée — à exécuter après v44 |
| v46 | Données : Bulgarie — arbres Krum, Asen, Chichman, Saxe-Cobourg-Gotha (créés) ; Basarab Ier et Nicolas Alexandre ajoutés à Basarab (Roumanie) ; Anne-Marie de Hongrie (Árpád), Marie-Louise de Bourbon-Parme, Clémentine d'Orléans et ascendants Saxe-Cobourg-Koháry créés dans leur arbre ; dates des premiers khans laissées vides — à exécuter après v45 |
| v47 | Données : Serbie — arbres Nemanjić, Lazarević, Branković, Obrenović, Karađorđević (créés, Yougoslavie incluse) ; Dragana et Jelena Branković rattachées à leur arbre ; Catherine de Hongrie (Árpád), Hélène de Bulgarie (Chichman), Anne de Valachie (Basarab), Alexandra/Olga/Nicolas de Grèce (Glücksbourg) créées dans leur arbre ; Zorka du Monténégro provisoirement signalée — à exécuter après v46 |
| v48 | Données : Monténégro — arbre Petrović-Njegoš (créé) ; Zorka déplacée depuis Karađorđević ; Nicolas Nikolaïevitch l'Ancien et ses fils créés dans Romanov ; Victor-Emmanuel III relié à Jeanne de Savoie — à exécuter après v47 |
| v49 | Données : Bosnie — arbre Kotromanić (créé) ; Élisabeth de Bosnie déplacée depuis Anjou-Hongrie ; Élisabeth de Serbie (Nemanjić), Dorothée de Bulgarie (Chichman), Hélène Branković (Branković), Élisabeth de Gniewkowo (Piast) créées — à exécuter après v48 |
| v50 | Données : Albanie — arbres Kastrioti, Wied, Zogu (créés) ; Jerina Branković créée dans Branković — à exécuter après v49 |
| v51 | Données : Chypre — arbre Lusignan (créé, de Guy de Lusignan à Jacques III) — à exécuter après v50 |
| v52 | Données : Luxembourg — arbre Nassau-Weilburg (grands-ducs, Guillaume de Nassau → Guillaume V) ; Louise de Saxe-Hildburghausen (Wettin), Élisabeth Mikhaïlovna et Michel Pavlovitch (Romanov), Félix et Maria Antonia (Bourbon-Parme), Joséphine-Charlotte (Couronne belge) créées — à exécuter après v51 |
| v53 | Données : Monaco — arbre Grimaldi (Honoré II → Albert II et ses enfants) — à exécuter après v52 |
| v54 | Données : Liechtenstein — arbre Liechtenstein (Karl Ier → Hans-Adam II → Alois et ses enfants) ; Sophie en Bavière créée dans Wittelsbach, Margaretha de Luxembourg reliée — à exécuter après v53 |
| v55 | Données : Ukraine — arbre Riourikides de Galicie-Volhynie (Mstislav II → Iouri II Boleslas) ; Agnès de Pologne, Euphémie, Siemovit, Trojden (Piast), Constance et Marie Laskarina (Árpád), André Iaroslavitch (Riourikides) créés — à exécuter après v54 |
| v56 | Données : Chine (1/…) — arbres Zhou (roi Wen → roi Nan) et Qin (Huiwen → Ziying) ; années avant J.-C. en valeurs négatives — à exécuter après v55 |
| v57 | Données : Chine (2/…) — arbres Han (Gaozu → Xian, avec impératrices) et Xin (Wang Mang) ; années avant J.-C. en négatif — à exécuter après v56 |
| v58 | Données : Chine (3/…) — arbres Cao Wei, Shu Han et Wu oriental (Trois Royaumes) ; Cao Jie reliée à Xian (Han), dame Sun reliée à Liu Bei — à exécuter après v57 |
| v59 | Données : Chine (4/…) — arbre Jin (Sima Yi → Gong de Jin, 57 membres) — à exécuter après v58 |
| v60 | Photos : 209 portraits Wikipédia/Wikimedia ajoutés aux membres sans photo (ne remplace jamais une photo existante) — à exécuter après v59 |
| arbres_v61 | Wittelsbach : branches palatine, Simmern, Deux-Ponts, Neubourg, Sulzbach, Landshut, rois de Bavière (+102 membres, relie les 9 isolés) |
| arbres_v62 | Wettin : Saxe-Weimar, Saxe-Gotha-Altenbourg, Saxe-Altenbourg, descendants de Frédéric-Auguste III, liens polonais/britanniques/belges rangés (+44 membres) ; corrige les parents de Madeleine-Catherine de Deux-Ponts |
| arbres_v63 | Hohenzollern : Kulmbach, Bayreuth, famille de Marie de Prusse, descendants de Guillaume II jusqu'à Georges-Frédéric (+20 membres) |
| arbres_v64 | Welf : chaîne continue d'Albert le Grand à Ernest-Auguste de Hanovre, Calenberg, Dannenberg, Wolfenbüttel-Bevern, maison de Hanovre jusqu'au chef actuel (+54 membres) |
| arbres_v65 | Habsbourg : branche de Toscane (Ferdinand III, Léopold II, Ferdinand IV), liens Wittelsbach, dates manquantes (+9 membres, 2 membres isolés reliés) |
| arbres_v66 | arbres_v66 | Petites dynasties allemandes : 13 membres (enfants de Barberousse, Conradin, Manfred, Liudolf, Conrad II d'Italie) |
| arbres_v67 | Luxembourg et Carolingiens : 12 membres (Henri V, enfants de Charles IV, Zwentibold…) |
| arbres_v68 | Maison de Savoie : arbre créé, 84 membres (comtes, ducs, rois de Sardaigne et d'Italie jusqu'à Emmanuel-Philibert) |
| arbres_v69 | Bourbon-Siciles et Parme complétés : 48 membres (enfants de Ferdinand Ier, François Ier, Ferdinand II ; Parme de Louis d'Étrurie à Élie) |
| arbres_v70 | Orange-Nassau complété : 69 membres (Guillaume le Taciturne → princesse Amalia) |
| arbres_v71 | Couronne belge complétée : 25 membres (enfants de Léopold Ier, Léopold II, Philippe de Flandre, Léopold III, Albert II, Philippe) |
| arbres_v72 | Vasa (Suède) : 27 membres (Gustave Ier, Éric XIV, Charles IX, Gustave II Adolphe, Christine, liens avec Charles X-XII) |
| arbres_v73 | Suède : Holstein-Gottorp (16) et Bernadotte (35) créés, 60 membres au total ; correction de l'arbre en double de v72 |
| arbres_v74 | Danemark : 48 membres (Oldenbourg de Frédéric IV à Frédéric VII ; Glücksbourg de Christian IX à Frédéric X) |
| arbres_v75 | Rois de Norvège : 60 membres (Harald à la Belle Chevelure → Ingrid Alexandra) |
| arbres_v76 | arbres_v76 : Suède médiévale (nouvel arbre, 80 membres) |
| arbres_v77 | arbres_v77 : Bourbons de France et Orléans (51 membres) |
| arbres_v78 | arbres_v78 : Bonaparte (18 membres) |
| arbres_v79 | arbres_v79 : Médicis (nouvel arbre, 45 membres) |
| arbres_v80 | arbres_v80 : Visconti et Sforza (2 nouveaux arbres, 28 membres) |
| arbres_v81 | arbres_v81 : Ottomans (nouvel arbre, 40 membres) |
| arbres_v82 | arbres_v82 : Sui et Tang (2 nouveaux arbres, 27 membres) |
| arbres_v86 | arbres_v83 à v86 : Song (19), Gengiskhanides/Yuan (26), Ming (20), Qing (16) |
| arbres_v87 | arbres_v87 : Empereurs du Japon (nouvel arbre, 124 membres) |
| arbres_v88 | arbres_v88 : shoguns Minamoto, Ashikaga, Oda/Toyotomi, Tokugawa (4 nouveaux arbres, 33 membres) |
| arbres_v89 | arbres_v89 : Corée, dynastie Joseon (nouvel arbre, 34 membres) |
| arbres_v90 | arbres_v90 : compléments Plantagenêts, Lancastre, York, Tudor (23 membres) |
| arbres_v91 | arbres_v91 : Empire byzantin (nouvel arbre, 48 membres) |
| arbres_v92 | arbres_v92 : Écosse, Dunkeld, Balliol, Bruce (35 membres, 2 nouveaux arbres) |
| arbres_v93 | arbres_v93 : Danemark médiéval (25 membres) + correctif de dates v92 |
| arbres_v94 | arbres_v94 : Hauteville (nouvel arbre, 23 membres) |
| arbres_v95 | arbres_v95 : Este, Gonzague, Farnèse (3 nouveaux arbres, 40 membres) |
| arbres_v96 | arbres_v96 : Gediminides, Lituanie (nouvel arbre, 9 membres) |
| arbres_v97 | v97 : Corée, dynastie Goryeo (37 membres, nouvel arbre KR_GOR) |
| arbres_v98 | v98 : Portugal, maison de Bourgogne (23 membres, nouvel arbre PT_BOU) + Pierre de Coimbra et Henri le Navigateur dans Aviz |
| arbres_v99 | v99 : Portugal, maison de Bragance de Pierre III à Manuel II + Brésil impérial (21 membres) |
| arbres_v100 | v100 : Espagne, compléments Habsbourg et Bourbon d'Espagne (13 membres) |
| arbres_v101 | v101 : Navarre, nouvel arbre du royaume (34 membres) |
| arbres_v102 | v102 : Naples, Anjou-Naples et Aragon-Naples (27 membres, 2 nouveaux arbres) |
| arbres_v103 | v103 : Bulgarie, suite des souverains (18 membres, nouvel arbre Terter) |
| arbres_v104 | v104 : Iran, Achéménides, Sassanides, Safavides, Qajars, Pahlavi (49 membres, 5 nouveaux arbres) |
| arbres_v105 | v105 : Égypte — arbres Ptolémées (22) et Dynastie de Méhémet-Ali (15), Fawzia reliée à Fouad Ier |
| arbres_v106 | v106 : Hachémites (Jordanie, Irak) et Al Saoud (31 membres) |
| arbres_v107 | v107 : Alaouites (Maroc), Senoussi (Libye), dynastie salomonide (Éthiopie), 29 membres |
| arbres_v108 | v108 : Moghols, Chakri, Nguyen, Durrani/Barakzaï (50 membres) |
| arbres_v109 | v109 : Bagrationi (Géorgie), Arménie, Hasmonéens et Hérodiens (Israël), 40 membres |
| arbres_v110 | v110 : sources et corrections de dates (Égypte, Fawzia) ; champ Notes rempli |
| arbres_v111 | v111 : sources et corrections de dates (Iran), Mohammad Hasan Khan Qajar ajouté |
| arbres_v112 | v112 : sources et corrections (Hachémites, Al Saoud, Alaouites, Senoussi, salomonide) ; Moulay Hicham ajouté |
| arbres_v113 | v113 : sources et corrections (Moghols, Chakri, Nguyen, Durrani) |
| arbres_v114 | v114 : sources et corrections (Bagrationi, Arménie, Hasmonéens-Hérodiens) |
| arbres_v115 | v115 : sources du Goryeo (37 fiches) |
| arbres_v116 | v116 : sources et corrections (Portugal, Brésil, ajouts Espagne) |
| arbres_v117 | v117 : sources et corrections (Navarre, Naples, Bulgarie) ; Louis de Duras ajouté |
| arbres_v118 | v118 : Égypte — XVIIIe et XIXe dynasties, Fatimides, Ayyoubides (34 membres, sourcés) |
| arbres_v119 | v119 : Omeyyades (Syrie) et Abbassides (Irak), 26 fiches sourcées |
| arbres_v120 | v120 : Al Sabah (Koweït), 16 fiches sourcées |
| arbres_v121 | v121 : Al Thani (Qatar), 8 fiches sourcées |
| arbres_v122 | v122 : arbre Bahreïn, fiches sourcées |
| arbres_v123 | v123 : arbre Émirats, fiches sourcées |
| arbres_v124 | v124 : arbre Oman, fiches sourcées |
| arbres_v125 | v125 : arbre Tunisie, fiches sourcées |
| arbres_v126 | v126 : arbre Yémen, fiches sourcées |
| arbres_v127 | v127 : arbre Croatie, fiches sourcées |
| arbres_v128 | v128 : arbre Irlande, fiches sourcées |
| arbres_v129 | v129 : arbre Liban, fiches sourcées |
| arbres_v130 | v130 : arbre Népal, fiches sourcées |
| arbres_v131 | v131 : arbre Bhoutan, fiches sourcées |
| arbres_v132 | v132 : arbre Cambodge, fiches sourcées |
| arbres_v133 | v133 : arbre Birmanie, fiches sourcées |
| arbres_v134 | v134 : Mongolie-Gengiskhanides, sourcé |
| arbres_v135 | v135 : Zoulous, sourcé |
| arbres_v136 | v136 : Laos, sourcé |
| arbres_v137 | Brunéi : Maison de Bolkiah (7 personnes, lignée directe) |
| arbres_v138 | Malaisie : sultans de Johor (6 personnes) |
| arbres_v139 | Indonésie : sultans de Yogyakarta (10 personnes) |
| arbres_v140 | Eswatini : rois (4 personnes) |
| arbres_v141 | Tonga : maison Tupou (5 personnes) |
| arbres_v142 | Lesotho : rois (5 personnes, 2 branches) |
| arbres_v143 | Pérou : Sapa Inca (19 personnes) |
| arbres_v144 | Madagascar : monarchie merina (7 personnes) |
| arbres_v145 | Ghana : Asantehene (3 personnes) |
| arbres_v146 | Mexique : tlatoani de Tenochtitlan (7 personnes) |
| arbres_v147 | Ouzbékistan : Timourides (15 personnes) |
| arbres_v148 | Iran : Seldjoukides (9 personnes) |
| arbres_v149 | Afghanistan : Ghaznévides (17 personnes) |
| arbres_v150 | Égypte : Qalawunides (15 personnes) |
| arbres_v151 | Iran : Bouyides (6 personnes) |
| arbres_v152 | Rwanda : bami (5 personnes) |
| arbres_v153 | Nigeria : Oba du Bénin (3 personnes) |
| arbres_v154 | Ouzbékistan : Samanides (18 personnes) |
| arbres_v155 | Syrie : Zengides (20 personnes) |
| arbres_v156 | Azerbaïdjan : Aq Qoyunlu (7 personnes) |
| arbres_v157 | Yémen : Rasoulides (4 personnes) |
| arbres_v158 | Inde : Gupta (11 personnes) |
| arbres_v159 | Inde : Maurya (5 personnes) |
| arbres_v160 | Kazakhstan : Khanat kazakh (7 personnes) |
| arbres_v161 | Cameroun : Bamoun (4 personnes) |
| arbres_v162 | Italie : Julio-Claudiens (24 personnes) |
| arbres_v163 | Italie : Nerva-Antonins (7) |
| arbres_v164 | Italie : Flaviens (8) |
| arbres_v165 | Italie : Sévères (9) |
| arbres_v166 | Grèce : Argéades (21) |
| arbres_v167 | Syrie : Séleucides (15) |
| arbres_v168 | Italie : Théodosiens (20) |
| arbres_v169 | Italie : Constantiniens (18) |
| arbres_v170 | Afghanistan : Ghurides (8) |
| arbres_v171 | Iran : Ilkhans (9) |
| arbres_v172 | Maroc : Mérinides (19) |
| arbres_v173 | Birmanie : Toungoo (5) |
| arbres_v174 | Arbre généalogique : Nasrides (13 membres). Idempotente, aucune suppression. |
| arbres_v175 | Arbre généalogique : Valois-Bourgogne (13). Idempotente, aucune suppression. |
| arbres_v176 | Arbre généalogique : Rois de Gwynedd (34). Idempotente, aucune suppression. |
| arbres_v177 | Arbre généalogique : Sultanat de Delhi (30). Idempotente, aucune suppression. |
| arbres_v178 | Photos libres (Wikimedia Commons) pour 1 101 fiches sans photo (`photo_url` seulement si vide). Idempotente, aucune suppression. |
| arbres_v179 | Photos libres (vague 2, tous types d’images) pour 108 fiches sans photo. Idempotente, aucune suppression. |
| arbres_v180 | Cadrage des 1 209 photos ajoutées (v178/v179) : `#cadre=X,Y` ou `#cadre=contain` en fin d’adresse, lu par `src/photoFraming.ts`. Idempotente, aucune suppression. |
| arbres_v190 | Nouvelle disposition de tous les arbres (pos_x/pos_y des membres recalculés, positions des membres venus d'un autre arbre remises à vide). Crée deux tables de sauvegarde `genealogy_members_pos_v190` et `genealogy_foreign_states_pos_v190` (retour arrière). Aucune suppression ; exécutée en 5 morceaux. |
| arbres_v191 | Disposition « arbre de famille » de tous les arbres (couples côte à côte, enfants dessous) : pos_x/pos_y des membres recalculés, positions des étrangers remises à vide. Sauvegarde `genealogy_members_pos_v191` (état avant). Aucune suppression ; exécutée en 5 morceaux. |
| arbres_v192 | Disposition « arbre de famille » avec les membres venus d'autres arbres : pos_x/pos_y des membres recalculés, positions des étrangers écrites dans `genealogy_foreign_states` (insert … on conflict update). Sauvegarde `genealogy_members_pos_v191`. Aucune suppression ; exécutée en 7 morceaux. |
| arbres_v193 | 4 corrections validées par Martin : suppression de 4 fiches (3 tests + 1 doublon) et de 5 liens faux, report d'un lien de parenté, dates de Richard d'York, 2 liens de parenté corrigés. Sauvegarde des lignes supprimées dans `arbres_v193_sauvegarde_members` et `arbres_v193_sauvegarde_relations`. |
| arbres_v194 | Suppression de 2 arbres vides (doublon « Palatinat-Deux-Ponts (Suède) », « MAISON DE HABSBOURG »). Sauvegardes `arbres_v194_sauvegarde_entries/members/foreign_states`. |
| arbres_v196 | Nouvelle disposition par rangées de tous les arbres (module `genealogyLayered.ts`) : pos_x/pos_y des membres et des étrangers recalculés. Sauvegardes `arbres_v196_sauvegarde_pos` et `arbres_v196_sauvegarde_foreign`. Aucune suppression ; exécutée en 7 morceaux. |
| arbres_v197 | 121 photos libres (recoupement par les proches via Wikidata), cadrées. Ne remplit que les fiches sans photo. Idempotente, aucune suppression. |
| arbres_v189 | Ponts ottomans : Théodora Cantacuzène (Orhan), Olivera Lazarević (Bayezid Ier), Mara Branković (Mourad II), créées dans l'arbre de leur dynastie et reliées. Idempotente, aucune suppression. |
| arbres_v188 | Ottomans : 20 mères de sultans (sources TDV), reliées à leur fils et à leur époux. Idempotente, aucune suppression. |
| arbres_v187 | Cadrage exact de 1209 portraits par détection de visage (ne modifie que « #cadre=50,Y » à la fin de photo_url). Idempotente, aucune suppression. |
| arbres_v186 | 1 photo libre (Stefan Uroš III Dečanski), après une passe de recherche sur les Wikipédia de, es, it. Idempotente, aucune suppression. |
| arbres_v185 | Photos libres (vague 5, 56 fiches : image principale de la page Wikipédia, relues), posées avec leur cadrage. Idempotente, aucune suppression. |
| arbres_v184 | Retire un lien d'image mort (Jacques de Monaco, fichier supprimé de Commons). Une seule fiche, ancien lien noté dans le fichier. |
| arbres_v183 | Photos libres (vague 4, 263 fiches : recherche Wikidata par nom, y compris fiches sans année avec contrôle dynastie/titre), posées avec leur cadrage. Idempotente, aucune suppression. |
| arbres_v182 | Photos libres (vague 3 bis, 298 fiches : année à ±5 ans ou recherche par nom, relues), posées avec leur cadrage. Idempotente, aucune suppression. |
| arbres_v181 | Photos libres (vague 3, 457 fiches), posées avec leur cadrage ; l’adresse est calculée en SQL (md5 Commons + encodage). Idempotente, aucune suppression. |
| `data_owid_load.sql` + `owid_chunks/` | Chargement des données d'indicateurs (rejouable, upserts) — à exécuter après v1 à v7 |
| frises_v2 | Frises : table `timeline_reigns` (règnes d'un membre d'arbre sur une frise : dates + sources) ; lecture publique, écriture admin ; ne touche à aucune donnée existante — **non exécutée** au 2026-11-02 |
| frises_v1 | Frises : EXEMPLE « Histoire de France » — 3 frises emboîtées (14 périodes ; Révolution : 4 ; Convention : 3), 40 points avec fiches vides sourcées ; ajoute des données, ne modifie aucune table, idempotent — à exécuter une seule fois (une 2e exécution ne duplique rien) |
| frises_v3 | Frises : « Histoire de France » refaite — SUPPRIME le test de frises_v1 (21 sections, 3 frises, 40 fiches vides, 40 événements, repérés par identifiants ; garde-fou si contenu étranger) puis crée la frise dans Histoire > Chronologie (4 époques + 17 sous-périodes). Exécutée le 2026-11-02 par Claude (Supabase), idempotente |
| frises_v5 | Frises : catégories de points PERTINENTES (nature de l'événement : Guerre et bataille, Traité et accord, Révolte/révolution/coup d'État, Conquête et territoire, Naissance/avènement/mort, Fondation, Loi/réforme/constitution, Élection et changement de régime, Religion/idées/culture, Science/technique/économie, Crise/catastrophe/épidémie) — RENOMME les 9 catégories existantes (mêmes identifiants, points conservés) et en ajoute 2 ; rien de supprimé, idempotente. Exécutée le 2026-11-12 par Claude (Supabase), vérifiée dans la base (11 catégories, 11 points de test conservés) |
| frises_v6 | Frises : Allemagne, période Antiquité — 8 événements (points + fiches sans texte, sourcées) sur la frise « Histoire de l'Allemagne » ; création seulement, idempotente, s'arrête si une catégorie de couleur manque — **exécutée par Claude le 2026-12-25** (noms de catégories corrigés avant exécution ; relecture en base : 8 événements placés) |
| frises_v7 | Frises : Allemagne, Moyen Âge — 19 événements (points + fiches sans texte, sourcées) sur la sous-frise « Moyen Âge » ; création seulement, idempotente, contrôle des catégories — **exécutée par Claude le 2026-12-25** (contrôle interne : 19 placements sur la sous-frise) |
| frises_v8 | Frises : Allemagne, Époque moderne — 10 événements (1517→1803) sur la sous-frise « Époque moderne » ; création seulement, idempotente — **exécutée par Claude le 2026-12-25** (10 placements relus en base) |
| frises_v9 | Frises : Allemagne, Époque contemporaine — 22 événements (1806→1992) sur la sous-frise « Époque contemporaine » ; création seulement, idempotente — **exécutée par Claude le 2026-12-25** (22 placements relus en base) |
| frises_v10 | Frises : Angleterre/Royaume-Uni — section « Chronologie » de GBR (créée), frise, 7 périodes, 14 événements ; création seulement, idempotente — **exécutée par Claude le 2026-12-26** (7 périodes, 14 placements relus en base) |
| frises_v11 | Frises : Espagne — section « Chronologie » de ESP (créée), frise, 4 périodes, 11 événements ; création seulement, idempotente — **exécutée par Claude le 2026-12-26** (4 périodes, 11 placements relus en base) |
| frises_v12 | Frises : États-Unis — section « Chronologie » de USA (existante), frise, 10 périodes (SHEC/CUNY, 1492→), 7 événements ; création seulement, idempotente — **exécutée par Claude le 2026-12-26** (10 périodes, 7 placements relus en base) |
| frises_v13 | Frises : Italie — section « Chronologie » de ITA (existante), frise, 4 époques (−753, 476, 1492, 1789), 9 événements ; création seulement, idempotente — **exécutée par Claude le 2026-12-26** (4 périodes, 9 placements relus en base) |
| frises_v14 | Frises : Russie — section « Chronologie » de RUS (existante), frise, 4 périodes (860/1689/1917/1991), 10 événements ; création seulement, idempotente — **exécutée par Claude le 2026-12-26** (4 périodes, 10 placements relus en base) |
| frises_v15 | Frises : Chine — section « Chronologie » de CHN, frise, 13 périodes dynastiques, 6 événements ; création seulement, idempotente — **exécutée par Claude le 2026-12-26** (13 périodes, 6 placements relus en base) |
| frises_v16 | Frises : Japon — section « Chronologie » de JPN, frise, 10 périodes, 8 événements ; création seulement, idempotente — **exécutée par Claude le 2026-12-26** (10 périodes, 8 placements relus en base) |
| frises_v17 | Frises : Turquie (Empire ottoman → République) — section « Chronologie » de TUR, frise, 4 périodes, 6 événements ; création seulement, idempotente — **exécutée par Claude le 2026-12-26** (4 périodes, 6 placements relus en base) |
| frises_v18 | Frises : Pologne — section « Chronologie » de POL, frise, 8 périodes, 9 événements ; création seulement, idempotente — **exécutée par Claude le 2026-12-26** (8 périodes, 9 placements relus en base) |
| frises_v19 | Frises : Brésil — section « Chronologie » de BRA, frise, 7 périodes, 7 événements ; création seulement, idempotente — **exécutée par Claude le 2026-12-26** (7 périodes, 7 placements relus en base) |
| frises_v20 | Frises : enrichissement de la Chine — 3 événements ajoutés (Han 202 av. J.-C., Song 960, Ming 1368) ; création seulement, idempotente — **exécutée par Claude le 2026-12-26** (frise CHN : 9 placements relus en base) |
| frises_v21 | Frises : Inde — section « Chronologie » de IND, frise, 6 périodes, 2 événements (1947, 1950) ; création seulement, idempotente — **exécutée par Claude le 2026-12-26** (6 périodes, 2 placements relus en base) |
| frises_v22 | Frises : Angleterre, « Âge des invasions » (411→1485) — 6 sous-frises (dynasties, puis règnes anglo-saxons / Normands / Plantagenêts / Lancastre / York), 34 périodes, 18 événements, 40 placements ; création seulement, idempotente — **exécutée par Claude le 2026-12-27** (34 périodes, 40 placements, 18 fiches relus en base) |
| frises_v23 | Frises : Angleterre, Tudor et Stuart — 2 sous-frises (5 règnes Tudor ; 7 périodes Stuart dont le Commonwealth), 12 événements, 17 placements ; création seulement, idempotente — **exécutée par Claude le 2026-12-27** (12 périodes, 17 placements, 12 fiches contrôlés dans la base) |
| frises_v24 | Frises : Angleterre, Hanovre / Victoria / XXe siècle — 3 sous-frises (5 règnes Hanovre, règne de Victoria, 5 périodes du XXe siècle à Charles III), 15 événements, 22 placements ; création seulement, idempotente — **exécutée par Claude le 2026-12-27** (11 périodes, 22 placements, 15 fiches contrôlés dans la base) |
| frises_v25 | Frises : Angleterre, Bretagne romaine (-54→411) — 1 sous-frise de 4 périodes, 7 événements, 7 placements ; création seulement, idempotente — **exécutée par Claude le 2026-12-27** (4 périodes, 7 placements, 7 fiches contrôlés dans la base) |
| frises_v26 | Frises : Angleterre, 18 événements ajoutés sur les frises existantes (guerre des Deux-Roses, Pèlerinage de grâce, guerres contre la France, ère victorienne, XXe siècle) — 18 fiches, 22 placements ; création seulement, idempotente — **exécutée par Claude le 2026-12-27** (18 fiches, 22 placements contrôlés dans la base) |
| frises_v27 | Frises : Angleterre, 6 sous-sous-frises (Édouard IV, Henri VIII, Charles Ier, George III, George V, Édouard VIII et George VI) — 20 périodes, 22 événements, 32 placements ; création seulement, idempotente — **exécutée par Claude le 2026-12-27** (20 périodes, 32 placements, 22 fiches contrôlés dans la base) |
| frises_v4 | Frises : « Histoire de l'Allemagne » — CRÉE (aucune suppression) dans Histoire > Chronologie de l'Allemagne 4 frises et 22 périodes (4 époques : Antiquité −58→476, Moyen Âge 476→1495, moderne 1495→1806, contemporaine 1806→… ; 18 sous-périodes). Le contenu de test existant de l'Allemagne n'est pas touché. Exécutée le 2026-11-06 par Claude (Supabase), idempotente, vérifiée dans la base |
| frises_v5 | Frises : SUPPRIME le contenu de test de l'Allemagne (4 frises, 8 sections, 9 fiches, 8 événements/placements, repérés par identifiants ; garde-fou). Demande explicite de Martin. Exécutée le 2026-11-12 par Claude (Supabase) ; frises_v4 intacte |

- `supabase/dossiers/dossiers_v1.sql` (2026-11-02, **exécutée**) : renomme « Conflits, traités et crises » en « Chronologie » (196 sections racine de la catégorie Histoire des pays). Aucune suppression ; retour arrière indiqué en tête du fichier.
- `supabase/groupes/groupes_v1.sql` (2026-11-02, **exécutée**) : nouvel espace de catégories `group` dans `dossier_categories` + 7 catégories de base pour les dossiers de groupes. Aucune suppression ni déplacement.
- `supabase/groupes/groupes_v2.sql`, `groupes_v3.sql`, `groupes_v4.sql` (2026-11-02, **exécutées**) : contenu du dossier d'exemple « OTAN » (60 entrées de texte, 21 sous-catégories, chaque entrée avec ses sources). Données seulement, aucune structure nouvelle ; retour arrière indiqué en tête de `groupes_v2.sql` (balise « Exemple OTAN »).
- `supabase/groupes/groupes_v5.sql` (2026-12-25, **exécutée**) : un groupe = une organisation. Ajoute `groups.kind` (`organisation` / `liste` / `fusionne`), `groups.merged_into`, `group_members.status`, `group_members.status_rank` (rang ≥ 90 = ligne masquée). Fusionne OTAN (3→1), UE (2→1), Conseil de sécurité (2→1) en copiant les membres avec leur statut et en rattachant entrées de dossier, sections et liens. Aucune suppression ; retour arrière en tête du fichier.
- `supabase/groupes/groupes_v6.sql` (2026-12-26, **exécutée**) : vérification des listes. OTAN : + Bosnie-Herzégovine (Partenariat pour la paix = 16), + Dialogue méditerranéen (7) et Initiative d'Istanbul (4) ; Mercosur : Venezuela « Membre suspendu », + 7 États associés ; textes de 6 entrées de dossier corrigés (dont un lien de source erroné). Aucune suppression ; retour arrière en tête du fichier.
- `supabase/groupes/groupes_v7.sql` (2026-12-27, **exécutée**) : `groups.founded_year` et `groups.founded_note` (année de création et ce qu'elle désigne), remplies pour les 14 organisations. Aucune suppression.
- `supabase/groupes/groupes_v14.sql` (2026-12-31, **exécutée**) : `groups.region` (Monde, Europe, Amériques, Afrique, Asie et monde arabe) et six familles `gfam-*` dans `group_categories`. Aucune suppression.
- `supabase/groupes/groupes_v15.sql` (2026-12-31, **exécutée**) : îles Cook et Niue dans `countries`, leurs adhésions (OMS, UNESCO, FAO, OIT, OIM) et cinq textes corrigés.
- `supabase/groupes/groupes_v8.sql` (2026-12-27, **exécutée**) : 9 nouvelles organisations (G7, G20, ACEUM ex-ALENA, CEI, Conseil de l'Europe, EEE, Ligue arabe, OCDE, OCI) avec leurs membres, statuts, année de création et un dossier « Composition et statuts » sourcé ; 2 nouvelles familles (`gcat-forums`, `gcat-regional`) ; ligne `PSE` (Palestine) ajoutée dans `countries`. Aucune suppression ; relançable sans doublon.
- `supabase/groupes/groupes_v9.sql` (2026-12-27, **exécutée**) : correction de deux notes de date de v8 (CEI, Ligue arabe).
- `supabase/groupes/groupes_v10.sql` (2026-12-28, **exécutée** par Claude via le connecteur Supabase, contrôlée en base) : ajout de l'**OMS** (192 pays sur la carte ; 194 États membres selon l'OMS dont Îles Cook et Niue absents de la carte) et du **FMI** (191 pays), avec 5 fiches de dossier chacune (identité, gouvernance, composition, activités, repères historiques). Idempotente, sans suppression. Famille : OMS → « Institutions politiques », FMI → « Organisations économiques et commerciales ».
- `supabase/groupes/groupes_v11.sql` (2026-12-28, **exécutée**) : range les 10 fiches de l'OMS et du FMI dans les catégories du dossier d'organisation (Présentation, Fonctionnement, Membres et adhésion, Actions et compétences, Origines et raison d'être) au lieu de « Non classé ». Première version corrigée avant exécution (colonne `category_id` de type uuid).
- `supabase/groupes/groupes_v12.sql` (2026-12-28, **exécutée**) : même rangement pour la fiche « Composition et statuts » des 9 organisations de v8 (catégorie « Membres et adhésion »).
- `supabase/design/design_v1.sql` (2026-12-26, **exécutée**) : remplit `countries.key_info` (Monnaie / Fête nationale / Langue(s) parlée(s)) pour 141 pays dont le champ était vide. Ne modifie que les champs vides (les 56 saisies de Martin sont intactes), aucune suppression, aucun droit changé ; rejouable sans effet. Sources et lignes non écrites : `docs/sources/design.md`.
- `supabase/design/design_v2.sql` (2026-12-26, **exécutée**) : corrige 2 dates saisies par Martin (Tchéquie, Israël), complète les lignes manquantes de `countries.key_info` (14 fêtes, 50 langues, monnaie du Zimbabwe) et ajoute des langues très parlées (76 pays). Chaque ligne n'est modifiée que si son texte actuel a l'empreinte md5 attendue ; aucune suppression, aucun droit changé.
- `supabase/design/design_v3.sql` (2026-12-26, **exécutée**) : ajoute les dirigeants (`country_leaders`, position 0 = le plus important) de 138 pays qui n'en avaient aucun (217 lignes). N'ajoute que pour un pays sans aucun dirigeant ; aucune suppression. À jour au 21/12/2026 : à rafraîchir quand un dirigeant change.
- `supabase/design/design_v4.sql` (2026-12-26, **exécutée**) : retire de `countries.key_info` 24 langues non officielles peu présentes (règle de Martin). Garde-fou par empreinte md5 ; aucune suppression de ligne.
- `supabase/design/design_v6.sql` (2026-12-27, **exécutée**, additive) : `country_leaders` reçoit `wikidata_id`, `start_date`, `start_precision`, `end_date`, `photo_file`, `photo_author`, `photo_license`, `identity_source`, `synced_at` (+ unicité du dirigeant actuel par pays). Aucune donnée supprimée.
- `supabase/design/design_v7.sql` (2026-12-27, **exécutée**) : colonne `start_verified` (date confirmée ou non) et 3 corrections de noms sourcées (Carney, Connolly, Koretsky).
- `supabase/design/design_v5.sql` (2026-12-26, **exécutée**, **change les droits**, accord de Martin) : rôles `reader`/`contributor`/`moderator`/`admin` (contrainte, défaut `reader`), fonctions `role_rank`/`has_role`/`admin_list_users`, journal `role_changes`, garde-fou « dernier administrateur », règles d'écriture `droits_*` sur 25 tables + réglages (`app_settings` : administrateurs) + photos. Aucune donnée supprimée ; les 3 comptes existants (administrateurs) inchangés.
- `supabase/optimisation/optimisation_v1.sql` (2026-12-26, **exécutée**) : table `versions_contenu` + un déclencheur `atlas_version` par table gardée en mémoire + fonction `etat_contenu()`, pour que le site ne retélécharge que les tables modifiées. Ajout seulement, aucune donnée ni règle existante touchée. **Nouvelle table à garder sur l'appareil : l'ajouter à `TABLES` (`memoireDonnees.ts`) ET lui poser le déclencheur dans une migration `optimisation_vN`** (sinon elle est simplement retéléchargée à chaque visite). Retrait : supprimer les déclencheurs `atlas_version` suffit à désactiver la copie.
- `supabase/favoris/favoris_v1.sql` (2026-12-27, **exécutée**, accord de Martin, contrôlée) : table `favorite_boards` (un tableau blanc par compte ; RLS : chacun lit, crée et modifie le sien seulement ; rien pour les visiteurs).
| carte_v1 | Carte : table `carte_notes` (notes corrigées des éléments de la carte ; lecture pour tous, écriture modérateurs) — ajout seul, idempotente — **exécutée par Claude le 2026-12-28** |
| design_v10 | Design : table `carte_fiches` (fiche complète modifiée d'un élément de la carte : rubriques et lignes en JSON ; lecture pour tous, écriture modérateurs ; exécutée le 2026-12-28) |
| astronomie_v1 | Système solaire : table `astro_fiches` (fiche modifiée d'un astre ; lecture pour tous, écriture modérateurs) et dossier Encyclopédie › Sciences › Astronomie ; exécutée le 2026-12-30 par Claude, contrôlée dans la base |
| actualites_v1 | Table `actualites` (adresse, titre, média, date, pays ; lecture pour tous, écriture modérateurs) et dossier Encyclopédie › Relations internationales › Actualités ; exécutée le 2026-12-30 par Claude, contrôlée dans la base |
| design_v13 | Design : déclencheur `garder_dates_fiche` sur `dossier_entries` — `created_at` ne change plus jamais ; `updated_at` n'est posée (par le serveur) que si le contenu change (titre, texte, légende, étiquettes, sources, photo, lien, hémicycle, type, statut ; pas : catégorie, favori, historique) ; aucune ligne existante modifiée ; exécutée le 2026-12-29 |
| unesco_v1 | UNESCO : 2 fiches ajoutées au dossier du groupe UNESCO (« Critères de sélection du patrimoine mondial », « Patrimoine culturel immatériel »), catégorie « Actions et compétences » ; aucune nouvelle table ; exécutée le 2026-12-28 par Claude, sans suppression |
- 2026-12-28 : la colonne `dossier_entries.favorite` n’est plus utilisée par le site (conservée, rien supprimé). Aucune migration.
- `supabase/devises/devises_v1.sql` (2026-12-28, **exécutée**, ajout seulement) : extensions `http` et `pg_cron`, tables `devises` / `taux_devises` / `devises_etat` (RLS, lecture publique), fonctions d'actualisation (interdites aux visiteurs et aux comptes), tâche `devises-actualisation` deux fois par jour.
- `supabase/devises/devises_v2.sql` (2026-12-28, **exécutée**) : règle de l'alerte « plusieurs taux » (au moins deux sources écartées) ; une fonction remplacée, aucune donnée supprimée.
- `supabase/acces/acces_v4.sql` (2026-12-28, **exécutée par Claude**, non destructive, essai annulé OK) : `handle_new_user()` et `profiles_champs_proteges()` ne sont plus appelables par l'API (conseil du contrôle de sécurité) ; les déclencheurs fonctionnent toujours.
- `supabase/acces/acces_v6.sql` (2026-12-31, **exécutée par Claude le 2026-12-31**, base contrôlée : aucun contenu perdu ni modifié, essai annulé avec deux faux comptes OK ; remplace le brouillon `acces_v1`, jamais exécuté) : validation des contributions. Tables `contributions` (une ligne par proposition) et `journal_modifications` (registre avant / après, sans écriture possible depuis le site), colonnes `validation` / `proposed_by` / `contribution_id` et déclencheurs sur les 10 tables de contenu (fiches, arbres, frises), fonctions `valider_contribution`, `refuser_contribution`, `auteurs_contributions`. Structure (fiches, catégories, sections) réservée aux administrateurs. Aucune donnée supprimée. Test sur une base locale : `scripts/acces/base_locale.sql` puis la migration, puis `scripts/acces/test_moderation.sql`.
- `supabase/acces/acces_v5.sql` (2026-12-28, **exécutée par Claude**, non destructive, essai annulé 15/15 OK : `scripts/acces/test_v5.sql`) : tables `consentements` (version des textes acceptée + date) et `demandes_retrait` (file admin) ; fonctions `enregistrer_consentement`, `demander_retrait`, `traiter_demande_retrait` (admin), `exporter_mes_donnees`, `supprimer_mon_compte` (contributions gardées sans auteur : toutes les colonnes `created_by` / `updated_by` / `proposed_by` sont retrouvées automatiquement par `colonnes_auteur()`, donc les futures tables sont couvertes ; dernier administrateur protégé).
- `supabase/acces/acces_v3.sql` (2026-12-28, **exécutée par Claude en 2 morceaux**, test annulé 18/18 OK, base contrôlée : 4 comptes, aucun faux compte, non destructive) : comptes — `profiles.email_verified_at`, nom unique sans casse, nom choisi à l'inscription et non modifiable (sauf admin), `nom_disponible`, `confirmer_mon_email` (preuve = session ouverte par un code reçu par mail), table `demandes_contributeur` + `demander_contributeur` / `traiter_demande_contributeur` (admin), `email_de_identifiant` (réservée à la fonction serveur). Test : `scripts/acces/test_comptes.sql`. Fonction serveur : `supabase/functions/connexion/` (**déployée**, sans vérification de jeton car la clé publique du site n'est pas un JWT ; répond « identifiants » à l'identique pour nom inconnu / mauvais mot de passe).
- `supabase/acces/acces_v2.sql` (2026-12-28, **exécutée par Claude**, non destructive, contrôlée dans un essai annulé) : `handle_new_user()` ajoute un numéro au nom d'utilisateur s'il est déjà pris (avant : l'inscription échouait).
- `supabase/favoris/favoris_v2.sql` (2026-12-28, **exécutée par Claude**, contrôlée avec deux comptes dans un essai annulé) : sur `favorite_boards`, un compte connecté n’a plus que lire, créer, modifier (sa ligne) ; suppression et vidage retirés.
- `supabase/merveilles/merveilles_v1.sql` (2026-12-29, **exécutée par Claude**, ajout seul, contrôlée) : 5 rubriques « Merveilles du monde » dans la catégorie « Arts » de l'encyclopédie (identifiants fixes utilisés par `merveillesDossier.ts`).
- `supabase/securite/securite_v7.sql` (exécutée le 2027-01-01, ajout seulement) : table `signalements` (lecture admin, aucune écriture directe), fonctions `signaler` (visiteurs, limitée par `tentative_permise`), `traiter_signalement` (admin), `effacer_contacts_signalements` (tâche quotidienne : nom et e-mail effacés un an après la décision). Test annulé : `scripts/acces/test_signalements.sql`.
- `supabase/securite/securite_v8.sql` (**exécutée par Claude le 2027-01-01**, contrôlée dans la base : 7 contrôles sur 7, essai annulé) : l'accord donné à l'inscription est enregistré par la base elle-même (`handle_new_user`), et `profiles_role_guard` refuse de donner des droits à un compte sans accord. Droits déjà donnés inchangés. Test annulé : `scripts/acces/test_consentement.sql`.
- `supabase/acces/acces_v7.sql` (**exécutée par Claude le 2027-01-01**, contrôlée) : `role_changes.user_id` est relié au compte, donc effacé avec lui (l'identifiant y restait après une suppression de compte). Aucune ligne supprimée. Test annulé : `scripts/acces/test_suppression.sql`.
- `supabase/images/images_v5.sql` (**exécutée par Claude le 2027-01-01**, contrôlée) : couvertures Histoire et Droit remplacées par des images libres, anciennes adresses copiées dans `images_remplacees`, dont la clé accepte désormais plusieurs copies pour une même ligne.
- `supabase/securite/securite_v1.sql` (2026-12-29) : dossier de stockage `dossier-photos` limité à 5 Mo et aux images jpeg/png/webp/gif/avif ; aucun fichier existant modifié.
- `supabase/securite/securite_v2.sql` (2026-12-30) : droits inutilisés retirés (écriture anonyme, vidage de table, appel direct de trois fonctions internes) ; lecture publique inchangée.
- `supabase/securite/securite_v3.sql` (2026-12-30) : compteur des essais de connexion (empreintes, effacées après une heure), utilisé par la fonction serveur `connexion`.
- `supabase/securite/securite_v4.sql` (2026-12-30) : limite par compte visé ramenée à 20 essais par quart d’heure.
- `supabase/biologie/biologie_v1.sql` (2026-12-30, **exécutée par Claude**, ajout seul, contrôlée) : rubrique « Biologie » dans la catégorie « Sciences » de l’encyclopédie (identifiant fixe utilisé par `biologie/biologieDossier.ts`).

- `supabase/chimie/chimie_v1.sql` (2026-12-30, **exécutée par Claude**, ajout seul, contrôlée) : rubrique « Chimie » (id fixe `63686d69-0000-4000-8000-000000000000`) dans la catégorie « Sciences » de l'encyclopédie. Les fiches modifiées sont dans `carte_fiches` (catégorie `chimie`).

## Anatomie

`supabase/anatomie/anatomie_v1.sql` (exécutée le 2026-12-31) : crée la rubrique « Santé » sous « Sciences ».
