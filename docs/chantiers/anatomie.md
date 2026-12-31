# Journal — chantier anatomie

Demande de Martin (2026-12-31) : atlas interactif « Anatomie et fonctionnement du corps humain », dans un nouveau dossier Encyclopédie › Sciences › Santé. Corps en 3D, couches, vues, régions, recherche, fiches, animations, notions complémentaires.

Modèle 3D retenu : BodyParts3D 4.0 (DBCLS, CC BY 4.0), corps masculin adulte. **Absents du modèle** : muscles de la mimique et de la mastication, droit de l'abdomen, grand dorsal, surface des poumons, côlon sigmoïde, carotide externe, jugulaire externe, nerfs des membres, plexus, système lymphatique, thyroïde et parathyroïdes, oreille moyenne et interne, appareil féminin. Ne jamais présenter ces systèmes comme complets tant qu'ils manquent. Attention : la liste « Structures sans pièce » du script confirme grand dorsal, carotide externe, jugulaire externe, côlon sigmoïde.

## État au 2026-12-31 (branche `claude/anatomie`, pas encore sur `main`)

Fait et vu fonctionner en local (ordinateur de Martin) : dossier « Santé » (`anatomie_v1` **exécutée** et contrôlée), carte d'accès, atlas 3D (couches, étapes, recherche, sélection, fiche centrale). `npm run build` passe.

Non vérifié : boutons de vues et de régions, isoler/masquer, mode modification, téléphone/tablette, thème Nuit, site en ligne.

## Suite

1. Rédiger les fiches (`scripts/anatomie/fiches/*.txt`, une seule rédigée sur 190) à partir d'OpenStax Anatomy and Physiology 2e (reformuler), puis `node scripts/anatomie/construire-fiches.mjs`. Sources dans `docs/sources/anatomie.md`.
2. Animations avec lecteur (circulation, respiration, digestion, nerfs/réflexe, néphron, hormones) ; voir `src/cellule/lecteur.ts`.
3. « Comprendre le corps humain » ; vues détaillées pour ce qui manque au modèle (peau, alvéoles, néphron, œil, oreille, appareil féminin).
4. Vérifier : « Hors région » signalé par `construire-modele.mjs` (la plupart sont des seuils larges ; à revoir : veines métacarpiennes dorsales FJ2186/FJ2199 placées très bas par le modèle).
5. `docs/ARCHITECTURE.md`, `docs/BASE_DE_DONNEES.md`, tests finaux, fusion dans `main`, contrôle du déploiement.

## Régénérer le modèle

Les fichiers d'origine (archives `isa_BP3D_4.0_obj_99.zip`, `partof_BP3D_4.0_obj_99.zip`, `isa_element_parts.txt`, `partof_element_parts.txt`) viennent de https://dbarchive.biosciencedbc.jp/data/bodyparts3d/LATEST/ et ne sont pas dans le dépôt. Les fichiers allégés sont déjà dans `public/data/anatomie/modele/` : le reste du travail n'a pas besoin des originaux.

`node scripts/anatomie/construire-modele.mjs <listes> <dossier isa .obj> <dossier partof .obj> [--liste]`