# Chantier « design » — journal

Périmètre : l'identité visuelle de **tout** le site (direction artistique « Poste de l'Atlas »,
thème Jour et Nuit), le menu de navigation, la petite carte « timbre » au clic sur un pays, et
l'habillage de chaque écran. Aucune migration de base de données. Règles et jetons : `docs/DESIGN.md`.

## Dernières nouvelles (la plus récente en haut)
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
