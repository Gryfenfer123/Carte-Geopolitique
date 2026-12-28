# Chantier « design » — journal

Périmètre : l'identité visuelle de **tout** le site (direction artistique « Poste de l'Atlas »,
thème Jour et Nuit), le menu de navigation, la petite carte « timbre » au clic sur un pays, et
l'habillage de chaque écran. Migrations : `design_v1` à `design_v10` (infos clés, dirigeants, rôles et droits). Règles et jetons : `docs/DESIGN.md`.

## Dernières nouvelles (la plus récente en haut)
- 2026-12-28 — **Carte du pays, « Chiffres »** : à l'ouverture, aucune catégorie n'est choisie et aucun chiffre n'est affiché ; un clic sur un timbre montre ses chiffres, un second clic les range (demande de Martin).
- 2026-12-28 — **Menu « Continents »** : recentre la carte (vol fluide) sur Afrique, Amérique du Nord, Amérique du Sud, Asie, Europe, Océanie ou Antarctique d'après leurs limites calculées sur les frontières (Natural Earth), avec « Vue mondiale » ; calques inchangés. Modules `continentsModel.ts` (calcul), `continentsCarte.ts` (menu), `npm run test:continents`. Étiquettes des océans : marge à gauche élargie pour éviter le menu.
  Prochaine étape : revue de Martin (cadrages jugés trop serrés ou trop larges ?).
- 2026-12-28 — **Noms français des lacs et fleuves** (étiquette, panneau et fiche utilisent la même table `noms_lacs.json` / `noms_fleuves.json`) et **nouveau calque « Océans »** dans le panneau des calques (cinq océans, taille et position selon le zoom, évitent marqueurs, capitales et autres étiquettes ; indépendant des autres calques). Modules `oceansModel.ts` (logique), `oceansCarte.ts`, test `npm run test:oceans`. Demandes arrivées dans la conversation design alors qu'elles relèvent du chantier `carte`.
  Prochaine étape : Martin relit les noms (liste dans `docs/sources/design.md`) ; fiches mers si besoin.
- 2026-12-27 — **Dirigeants : dates, intitulés, 5 changements** (`design_v8`) : 197 dates affichées sur 335 (151 recoupées par 2 sources + Macron, Lecornu officiels) ; intitulés au féminin pour 8 femmes ; Israël, Estonie, Roumanie, Laos, Maroc mis à jour (anciens dirigeants gardés en historique). Reste : photos manquantes (43), 40 désaccords de dates, Paraguay/Serbie/Mongolie/Mali à vérifier.
  Prochaine étape : photos, puis mise à jour automatique.
- 2026-12-27 — **Nouveau menu du panneau Indicateurs** (demande de Martin : même style que les fiches pays) : timbres de catégories, légende et boutons de l'indicateur actif épinglés, liste cliquable ; 2e clic = retirer. Vérifié en navigateur (bureau et mobile : choix, changement de catégorie, retrait) ; non vérifié : sur le site en ligne.
- 2026-12-26 — **Menu de gauche et mention des sources corrigés** : le menu s'arrête au-dessus des boutons de zoom (plus de chevauchement) et se compacte sur les écrans peu hauts, donc « Paramètres » reste visible ; la mention « Esri… » descend juste au-dessus de l'attribution Leaflet. Vérifié aux tailles 1915×862, 1440×900, 1366×650, 390×800 (mesures + capture) ; non vérifié : le vrai site connecté.
- 2026-12-26 — **Rôles et droits + onglet Paramètres** (migration `design_v5`, accord de Martin) : 4 rôles, nouveau compte = lecteur, écriture resserrée en base ; onglet réservé aux administrateurs (comptes, rôles, journal). Vérifié : base, build, test des rôles, onglet en navigateur avec faux comptes ; non vérifié : sur le vrai site avec un vrai compte non administrateur.
  Prochaine étape : écrans d'ajout pour les contributeurs ; confirmation d'e-mail à l'inscription.
- 2026-12-26 — **Langues non officielles retirées** (migration `design_v4`, 24 pays) : on ne garde une langue non officielle que si elle est extrêmement présente.
  Prochaine étape : réexaminer les langues déjà écrites par `design_v1` avec cette règle.
- 2026-12-26 — **Dates corrigées, infos clés complétées, dirigeants de 138 pays** (migrations `design_v2` et `design_v3`, sourcées) : 197 pays sur 198 ont monnaie, fête et langues ; les dirigeants sont rangés du plus important au moins important. Non vérifié : tout ce qui a changé après le 21/12/2026.
  Prochaine étape : Martin relit les règles de choix (fêtes, langues) dans `docs/sources/design.md`.
- 2026-12-26 — **Infos clés de 141 pays écrites en base** (migration `design_v1`, sourcée) : monnaie 140, fête nationale 127, langues 91. Quand les sources ne concordent pas, la ligne reste vide (liste dans `docs/sources/design.md`). Saisies de Martin intactes.
  Prochaine étape : trancher avec Martin les lignes non écrites.
- 2026-12-26 — **Bouton Retour du navigateur** : revient à l'état précédent de la carte (ferme dossier, catégorie, arbre, frise, panneau…), 36 scénarios automatisés réussis. Non testé : vrais gestes mobiles, Safari, Firefox.
  Prochaine étape : infos clés de tous les pays.
- 2026-12-26 — **Carte du pays refaite** : tout ouvert d'emblée, polices de la charte partout, infos clés en lignes illustrées, choix des chiffres en planche de catégories. Contrôlée en Jour, Nuit et mobile.
  Prochaine étape : bouton Retour du navigateur, puis infos clés de tous les pays.
- 2026-12-26 — **Fluidité** : le menu de gauche ne surveille plus toute la page (cause probable de la perte de fluidité après le nouveau design). Autres pistes à mesurer (chantier optimisation) : ombres `drop-shadow` du pays sélectionné et de la carte du pays, polices variables.
  Prochaine étape : fiche pays refaite, bouton Retour.
- 2026-12-25 — **Finitions** : petits écrans (menu, carte du pays et panneaux adaptés), repères d'intérêt de la carte visibles en Jour (couleur propre), apparition douce des panneaux, encyclopédie sans décalage de titre.
  Prochaine étape : revue visuelle avec Martin (éléments mal placés, en trop ou en moins).
- 2026-12-25 — **Dossiers, frises, arbres et panneaux dans la DA**, Jour et Nuit (contrastes calculés : tous les textes ≥ 4,5:1). Couleur de catégorie stable. Corrigé : panneau Sources qui débordait.
  Prochaine étape : revue visuelle écran par écran avec Martin (placements, éléments en trop ou en moins), puis mobile.
- 2026-12-25 — **Fondations + menu + carte timbre livrés** : jetons Jour/Nuit et polices locales (tout le site change de peau), menu de gauche, légende en pastille, surbrillance « découpe de papier » du pays cliqué, petite carte timbre (silhouette, chiffres OWID avec tampon). Pas encore refaits : dossiers, frises, arbres, panneaux.
  Prochaine étape : dossiers et catégories (couleur stable par catégorie), puis frises et arbres.
- 2026-12-25 — **Ouverture du chantier.** Direction artistique validée par Martin (planches Jour/Nuit : papier découpé + timbre-poste). Sauvegarde de l'état d'avant : tag local `avant-design` et **branche `avant-design`** sur GitHub (les tags sont refusés par GitHub depuis l'environnement de travail : erreur 403).
  Prochaine étape : polices auto-hébergées + jetons Jour/Nuit (tout le site change d'un coup), puis menu à gauche et carte « timbre ».

- 2026-12-27 — **Dirigeants refaits** : hiérarchie fonction/nom, photo + « en poste depuis… » au survol/toucher, liaison Wikidata sûre (293/335 reliés, 47 dates confirmées), `design_v6`/`v7`. Script : `scripts/dirigeants/`.
  Prochaine étape : mise à jour automatique planifiée (discussion « actualisation » avec Martin) ; examiner `ecarts.md`.

- 2026-12-28 — **Fiches latérales harmonisées** : composant commun `habillerTimbre` (timbre dentelé, largeur, marges, ombre Jour/Nuit, mobile) appliqué à la fiche pays, au panneau des ports/bases/détroits, à la fiche complète d'élément et à la fiche de groupe ; ajoutés le même jour : calque Océans, menu Continents, noms français des lacs et fleuves.
  Prochaine étape : brancher les panneaux d'outils (indicateurs, arbres) si Martin le souhaite ; photos des dirigeants manquants.

- 2026-12-28 — **Organisations : année de création à droite** dans l'en-tête (`groupHero.ts`, `groups.css`) : à gauche les données actuelles (pays au total, statuts), à droite la donnée historique, séparée par un filet en pointillé ; sur mobile les statuts passent sur deux colonnes et l'année reste à droite.

- 2026-12-28 — **Hymne national dans les Infos clés** : nouvelle ligne sous « Langue(s) parlée(s) » (icône note de musique), 197 pays renseignés (`design_v9`, exécutée et contrôlée dans la base : 197 lignes, 0 en double), Iran remis au même format ; `keyInfo.ts` reconnaît le libellé « Hymne » (et la faute « Hymne nationale »). Sources et cas particuliers : `docs/sources/design.md`.
  Prochaine étape : relecture par Martin des cas listés en fin de section ; Mauritanie, Sahara occidental sans ligne.

- 2026-12-28 — **Vue par continent recentrée sur la masse terrestre principale** (`continentsModel.ts`) : noyau + rattachements contigus + îles proches (≤ 600 km), îles polaires et outre-mer lointain écartés ; Europe : zoom 3 → 4. Test `npm run test:continents` étendu (Sicile, Irlande, Tasmanie, Cuba, Timor… dedans ; Svalbard, Fidji… dehors).
  Limite connue : le zoom de la carte reste en niveaux entiers (décision du 2026-10-27, joints entre tuiles) : un continent peut donc laisser de la marge autour de lui.

- 2026-12-28 — **Fiches des éléments de la carte : fiche complète sans timbre + modification commune** (demande de Martin). Les 10 catégories demandées (territoires contestés, métropoles, capitales, ports, détroits, fleuves, pipelines, bases, zones naturelles, câbles) avaient déjà l'aperçu au clic + « Ouvrir la fiche » (`apercu.ts`) : rien à étendre. Fiche complète : timbre retiré (fenêtre classique). Modification : bouton « Modifier », éditeur unique (`ficheEdition*.ts`), table `carte_fiches` (**design_v10**, exécutée par moi, 4 règles d'accès contrôlées, aller-retour d'une ligne d'essai vérifié puis supprimée).
  Vérifié : `typecheck`, `check:repo`, `build`, `test:ficheedition`, navigateur d'essai avec base simulée (modifier, ajouter une information et une rubrique, enregistrer, fermer, rouvrir : le texte est là ; retour à l'origine ; téléphone). Non vérifié : enregistrement réel avec un compte modérateur dans le vrai site (aucune connexion possible depuis mon espace), déploiement.
  Source : aucune donnée ajoutée (le contenu saisi par les modérateurs est de leur responsabilité ; la fiche rappelle d'indiquer la source dans le texte).
- 2026-12-28 — Couleurs de la carte : déplacées de la légende vers « Paramètres » → « Apparence de la carte » (onglet désormais visible par tous ; comptes et droits restent réservés aux administrateurs). Les choix sont **personnels** (`src/couleursPerso.ts` : métadonnées du compte `couleurs_carte`, ou navigateur sans compte ; logique dans `couleursPersoModel.ts`, `npm run test:couleurs`). La table `app_settings` ne sert plus que de couleurs par défaut du site (plus d'écriture depuis l'interface). Aucune migration.
