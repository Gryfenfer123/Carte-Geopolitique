# Chantier « unesco » — journal

Périmètre : le dossier de l'organisation UNESCO ; biens du patrimoine mondial (calque de carte, aperçu au clic, fiche complète) ;
rubrique « Critères de sélection » (dossier, carte « Actions et compétences ») ; patrimoine culturel immatériel (listes, carte, fiches).
Migrations : `supabase/unesco/unesco_vN.sql`. Sources : [`../sources/unesco.md`](../sources/unesco.md). Données regénérées par `scripts/unesco/importer.py`.

- 2026-12-28 — Chantier ouvert (demande de Martin « Développement du dossier UNESCO », parties A à D). Décision de Martin : je crée moi-même l'organisation UNESCO (elle n'existait pas en base).
- 2026-12-28 — Constat : le groupe UNESCO **existait déjà** en base (créé par le chantier « groupes », 192 membres, 5 fiches) : je ne l'ai pas recréé, ma décision « je crée l'organisation » est devenue sans objet.
- 2026-12-28 — Données : `scripts/unesco/importer.py` (jeux `whc001` et `ich001`, CC BY-SA 4.0) → `public/data/raw/UNESCO_PM.json`, `UNESCO_PCI.json`, fiches par paquets (`public/data/fiches/patrimoine/`, `immateriel/`, ~12,5 Mo, chargés à la demande). Critère (vi) retrouvé dans la déclaration de valeur (voir `../sources/unesco.md`).
- 2026-12-28 — Carte : calques « biens » (culturels / naturels / mixtes / tous) et « immatériel » (pastilles par pays), regroupement en grille sans dépendance (`unescoModel.ts`), légende (`unescoLegende.ts`), un point par composante pour les biens en série/transfrontaliers. Aperçu + « Ouvrir la fiche » comme ports/détroits/bases (`unescoFiches.ts`, catégories `patrimoine` et `immateriel`).
- 2026-12-28 — Dossier : migration `supabase/unesco/unesco_v1.sql` **exécutée par Claude** (2 fiches ajoutées dans « Actions et compétences », contrôlées en base : 7 fiches pour le groupe, 4 sources chacune). Barre de boutons dans l'en-tête du dossier UNESCO (`unescoDossier.ts`, accroché par une ligne dans `groupHero.ts`).
- **Vérifié** : typecheck, `npm run test:unesco` (critères : Memphis, Auschwitz, Hiroshima, Taj Mahal…, cohérence catégories/critères), migration en base, navigateur (avec base simulée) : boutons, état actif, calques, légende, aperçu, fiche.
- **Non vérifié** : page réelle du dossier UNESCO sur le site déployé ; clic sur un disque regroupé ; thème Nuit et mobile pour la légende et la barre ; relecture des textes des critères sur les Orientations complètes ; paragraphes 49/77/78 cités de mémoire pour la numérotation.

- 2026-12-28 — Encadré UNESCO (légende des calques) déplacé d'en bas à droite vers une **colonne commune en haut à gauche** (`src/colonneInfos.ts` / `.css`), sous « Affiché sur la carte » quand elle existe. Contenu et fonctionnement inchangés. Tout futur encadré décrivant une couche s'ajoute avec `colonneInfos().append(...)`. Aucune donnée ajoutée, aucune migration.
