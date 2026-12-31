# Journal — chantier biologie

Demande de Martin (2026-12-30) : Encyclopédie › Sciences › Biologie, trois outils indépendants (cycle de l'eau, cycle du carbone, carte des plaques), fiches au centre et modifiables, sources dans « Sources », aucun raccourci ailleurs.

- 2026-12-31 — Cycle du carbone : légende identique en fonctionnement à celle du cycle de l'eau (échanges et réservoirs, pictogrammes aux couleurs du schéma, clic = fiche + mise en évidence) ; filtres conservés. Vérifié : les 30 entrées en navigateur (ordinateur et téléphone). Suite : retours de Martin.
- **2026-12-30** : dossier + cycle de l'eau livrés (`src/biologie/`, `biologie_v1`). Prochaine étape : cycle du carbone, puis plaques tectoniques.

Reste sur le cycle de l'eau : illustrations dans les fiches, chiffres à relire sur page entière et temps de séjour à recouper, essai sur vrai téléphone. Images des fiches : l'éditeur commun ne gère que du texte.

- **2026-12-30 (2)** : cycle du carbone livré (réservoirs, flèches par catégorie, isolement d'un réservoir, masquage de catégories, valeurs au choix, rubrique « Approfondir »). Prochaine étape : carte des plaques tectoniques.

Reste sur le cycle du carbone : pas d'illustrations dans les fiches ; stocks du GIEC relevés via Globaia (à relire sur la figure 5.12) ; chiffres issus d'extraits, à relire sur page entière ; détails de la définition du carbone, de l'effet de serre et du captage à sourcer davantage ; essai sur vrai téléphone.

- **2026-12-30 (3), demande de Martin** : le schéma s'ouvrait DERRIÈRE le dossier (`#dossier-view` à 9999, l'outil à 4000), donc « rien ne se passait » (eau et carbone ; le test d'origine n'incluait pas le dossier). Corrigé dans `src/outilPleinEcran.ts`/`.css` (10010, fermeture avec le dossier), désormais commun avec Chimie. Boutons alignés, légende cliquable (`legende.ts`). Testé avec un dossier simulé, pas sur le vrai site.
