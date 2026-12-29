# Chantier « hemicycles » (assemblées, sénats) — journal

## Dernières nouvelles (la plus récente en haut)
- 2026-12-29 — **Hémicycles dans les dossiers d’organisations** (demande de Martin) : bouton « + Hémicycle » dans chaque catégorie, saisie par groupe ou délégation, membres et date de référence ; aucune migration (`owner_type = group` déjà permis). Vérifié : build, formulaire en navigateur isolé ; non vérifié : sur le site connecté.
  Module : `src/hemicycleOrganisation.ts`. Aucune organisation remplie (non demandé).
- 2026-12-29 — Date de création des fiches hémicycle remontée de 16 px (demande de Martin). Vérifié : mesure et capture en navigateur isolé ; non vérifié : site en ligne.
- 2026-12-28 — **Noms des élus au survol** (demande de Martin : tous les pays qui ont des données, sinon rien) : listes officielles en fichiers `public/data/hemicycles/`, France, Canada, Allemagne, Royaume-Uni, États-Unis (2), Suède, Norvège, Pologne (Diète). Vérifié : build, noms reliés à chaque parti ; non vérifié : site en ligne.
  À refaire après le 3/01/2027 (nouveau Congrès américain). Ensuite : autres pays ; Italie en maintenance jusqu'au 25/01/2027.
- 2026-12-27 — **Nouvelle présentation** (demande de Martin, point 10) : module aéré, légende une ligne par groupe (sièges et part alignés), présidence sous le perchoir (nouveau champ ; « Président : X » des anciennes fiches reconnu). Vérifié : build + captures Jour/Nuit hors site.
  Prochaine étape : Martin regarde sur le site ; puis remplissage de tous les pays.
- 2026-12-27 — **Outil refait** (demande de Martin : d'abord l'outil) : dessin pleine largeur avec total au centre, parti mis en avant au survol/clic, saisie qui ne perd plus de ligne en silence. Vérifié : build + essais en navigateur isolé ; non vérifié : dans le site connecté.
  Prochaine étape : remplissage de tous les pays (les 12 existants d'abord, 7 sans vraie source).

## Demandes de Martin (2026-12-27)
- Ordre : 1) l'outil ; 2) remplir **tous les pays** (assemblées et sénats).
- Fonctions supplémentaires (deux chambres ensemble, majorité/opposition, fiche de la chambre, anciennes
  compositions) : « on verra ça plus tard » — ne pas les faire sans lui.
