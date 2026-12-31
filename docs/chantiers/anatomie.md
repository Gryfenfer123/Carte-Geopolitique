# Journal — chantier anatomie

Demande de Martin (2026-12-31) : atlas interactif « Anatomie et fonctionnement du corps humain », dans un nouveau dossier Encyclopédie › Sciences › Santé. Corps en 3D, couches, vues, régions, recherche, fiches, animations, notions complémentaires.

Modèle 3D retenu : BodyParts3D 4.0 (DBCLS, CC BY 4.0), corps masculin adulte. **Absents du modèle** : muscles de la mimique et de la mastication, droit de l'abdomen, grand dorsal, surface des poumons, côlon sigmoïde, carotide externe, jugulaire externe, nerfs des membres, plexus, système lymphatique, thyroïde et parathyroïdes, oreille moyenne et interne, appareil féminin. Ne jamais présenter ces systèmes comme complets tant qu'ils manquent. Attention : la liste « Structures sans pièce » du script confirme grand dorsal, carotide externe, jugulaire externe, côlon sigmoïde.

## Femme et graisse (2026-12-31)

Choix Homme / Femme (`modele-femme/`, construit par `construire-femme.mjs` depuis le fichier Human Reference Atlas, non versionné, 375 Mo) et curseur « graisse » (`graisse.ts`, illustration). Chez la femme : squelette et muscles très partiels, pas de nerfs des membres. Demande de Martin : variable de graisse, femme non obèse de base.

## État au 2026-12-31 (version 1)

Fait et vu en local : dossier « Santé » (`anatomie_v1` exécutée et contrôlée), atlas 3D (couches, étapes, vues, régions, recherche, sélection, isoler), 195 fiches rédigées, 10 pages « Comprendre », 6 animations (`parcours.json`, lecteur `lecteur.ts`, schémas `schemas.ts`), largeur téléphone, thème Nuit.

Non vérifié : modification des fiches en mode édition (demande une connexion), tablette, vrai téléphone.

Ajout du 2026-12-31 : 7 vues détaillées (`vuesDetaillees.ts`) : cœur, œil, oreille, appareil féminin, thyroïde, lymphatique, peau.

## Suite

1. Fiches « à compléter » (5) et pages Sommeil / Vieillissement à étoffer avec une source.
2. Vues détaillées pour ce qui manque au modèle : peau, œil, oreille, coupe du cœur, appareil féminin ; systèmes absents (voir plus haut), avec une autre source de modèle (demander avant tout téléchargement).
3. Noms français et latins à relire contre une source de nomenclature.
4. Veines métacarpiennes dorsales FJ2186/FJ2199 placées très bas par le modèle : à revoir.

## Régénérer le modèle

Les fichiers d'origine (archives `isa_BP3D_4.0_obj_99.zip`, `partof_BP3D_4.0_obj_99.zip`, `isa_element_parts.txt`, `partof_element_parts.txt`) viennent de https://dbarchive.biosciencedbc.jp/data/bodyparts3d/LATEST/ et ne sont pas dans le dépôt. Les fichiers allégés sont déjà dans `public/data/anatomie/modele/` : le reste du travail n'a pas besoin des originaux.

`node scripts/anatomie/construire-modele.mjs <listes> <dossier isa .obj> <dossier partof .obj> [--liste]`