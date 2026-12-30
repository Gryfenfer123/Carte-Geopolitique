# Chantier « chimie » — journal

Périmètre : Encyclopédie › Sciences › Chimie (tableau périodique interactif). Migration : `chimie_v1` (rubrique à identifiant fixe `63686d69-0000-4000-8000-000000000000`).

## Dernières nouvelles
- **2026-12-30** (demande de Martin) : création. Accès uniquement par Encyclopédie › Sciences › Chimie (`chimieDossier.ts`, une ligne dans `dossier.ts`). 118 éléments (`public/data/chimie/elements.json`, généré par `scripts/chimie/generer.py`), tableau CSS-grid (lanthanides/actinides séparés), légende interactive (mettre en évidence / masquer), recherche, 5 filtres, modes Classification / Propriétés / Découverte / Comparer (2–4) / Chercher par usage / Quiz (3 niveaux), fiche flottante (déplaçable, ‹ ›, clavier), schémas de Bohr et de maille cristalline (étiquetés « schéma »). Édition des fiches via `ficheEditionUi` et `carte_fiches` (catégorie `chimie`, clé = Z) : le tableau n'est jamais modifié par une fiche. Sources : page « Sources » seulement.
  Vérifié : typecheck, `npm run test:chimie`, navigateur (Jour/Nuit, 1440 et 390 px : tableau, fiche, suivant, déplacement, recherche, comparaison, quiz, usage). Non vérifié : édition réelle en admin, tablette, modes Propriétés/Découverte à l'œil sur toutes les familles.
