# Plans détaillés des grandes villes

Demande de Martin (2026-12-29). Bouton « Ouvrir le plan de la ville » dans l'encadré d'une ville ou d'une capitale.

## Fonctionnement
- Vue plein écran : fond OpenStreetMap, légende à cocher (7 catégories + découpage + quartiers), recherche, encadré de lieu,
  « Vue générale », « Retour à la carte » (ou Échap, ou le bouton Retour du navigateur).
- **Aucune donnée de lieu n'est enregistrée sur le site** : lecture dans OpenStreetMap (Overpass) à l'ouverture,
  une requête à la fois, réponses gardées 30 jours dans le navigateur, bouton « Réessayer » si le service est occupé.
- Découpage : les limites situées à l'intérieur de la commune, groupées par niveau administratif. Le nom du niveau vient
  des données ; à défaut « Découpage de niveau N ». Aucun arrondissement inventé.
- Lieux : uniquement nommés ; monuments, musées, rues, parcs, ponts doivent avoir une fiche Wikidata ou Wikipédia.
- Présentation : UNESCO (textes du site) ; sinon résumé Wikipédia **signalé comme non vérifié** ; photo seulement si
  auteur et licence sont connus sur Commons.

## Ajouter une ville
Une ligne dans `src/plans/villes.ts`.

## Limites connues
- Dépend de services publics gratuits, parfois occupés ; leur règle d'usage ne convient pas à un site très fréquenté.
  Amélioration proposée à Martin : préenregistrer les données de chaque ville dans le site.
- La zone des lieux est un carré autour du centre (rayon par ville), pas toute l'agglomération.
- Pas de « fiche complète » du site pour chaque lieu (seulement liens OpenStreetMap / Wikipédia).
