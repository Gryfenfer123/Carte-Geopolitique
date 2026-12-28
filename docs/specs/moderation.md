# Modération : tout ce que fait un contributeur doit être validé (spec — 2026-12-28)

Demande de Martin (2026-12-28) : *ce que fait un contributeur est la même chose que ce que fait un modérateur, sauf que
chaque action doit être validée par un modérateur ou un administrateur ; en attendant, ça se met « en attente » et ne
s'applique pas pour tout le monde.* Choix de Martin : **ajouts ET modifications ensemble**.

## Règles (ce que voit chaque rôle)
| Rôle | Peut faire | Ce que les autres voient |
|---|---|---|
| Lecteur | lire, favoris | — |
| Contributeur | ajouter, modifier, supprimer **comme un modérateur** | **rien tant que ce n'est pas validé** ; lui voit ses propres ajouts « en attente » |
| Modérateur / Administrateur | tout, **sans validation** ; valident ou refusent les actions des contributeurs | tout |

## Mécanisme (tout en base, le navigateur ne fait qu'afficher : la vraie barrière est la RLS)
- **Ajout** : la ligne est créée avec `validation = 'pending'` et `proposed_by = auteur` (déclencheur obligatoire : le client ne peut pas
  s'auto-valider). Lecture : `validated` pour tous ; `pending` seulement pour son auteur et les modérateurs+. Les lignes enfants d'une ligne
  en attente (entrées dans une section, membres d'un arbre…) sont en attente aussi. Valider = passer à `validated` (par lot : « tout valider pour cet auteur »).
- **Modification / suppression** : l'original **n'est pas touché**. Un déclencheur enregistre la proposition (table, ligne, nouvelles valeurs
  ou « suppression », auteur) dans `propositions`, puis annule l'opération. Valider = appliquer ; refuser = classer avec un motif.
- **Rien n'est perdu** : refuser un ajout le garde en `rejected` (visible de l'auteur et des modérateurs, supprimable par un modérateur).
- Un modérateur qui agit lui-même n'est jamais mis en attente. L'historique des fiches existant (colonne `history`) continue.
- Fichiers (photos, bucket `dossier-photos`) : l'envoi reste permis aux contributeurs ; un fichier n'apparaît nulle part tant que la fiche qui l'utilise est en attente.

## Interface (à faire dans le même chantier)
- Contributeur : message clair après chaque action (« enregistré, en attente de validation par un modérateur »), pastille « en attente » sur ses ajouts,
  liste « Mes propositions ».
- Modérateur/administrateur : panneau « À valider » (qui, quoi, avant/après, Valider / Refuser avec motif), compteur dans le menu.
- Le garde-fou `dbGuard` ne doit plus afficher « refusé / 0 ligne » pour une proposition enregistrée.

## Étapes et vérifications prévues
1. Migration `acces_v1` : colonnes `validation`/`proposed_by` sur les tables que les contributeurs peuvent alimenter (≈ 25), table `propositions`,
   déclencheurs, nouvelles règles de lecture. Idempotente, **aucune donnée supprimée** (toutes les lignes actuelles = `validated`).
2. Test en base dans une transaction annulée, avec de faux comptes lecteur / contributeur / modérateur : ce que chacun voit et peut faire.
3. Écrans (contributeur + panneau modérateur), puis test navigateur sur les trois tailles d'écran.
4. Documentation : `DECISIONS.md`, `BASE_DE_DONNEES.md`, journal `chantiers/acces.md`.

## Points de vigilance
- Un changement de règles de lecture touche tout le site : test sur un compte administrateur indispensable avant et après (rien ne doit disparaître).
- Les 4 comptes actuels sont 3 lecteurs et 1 administrateur : aucun contributeur n'existe encore, donc le risque pour l'existant est faible.
- Les lectures sont mises en mémoire côté navigateur (`memoireDonnees`) : vérifier qu'elle ne mélange pas les vues d'un contributeur et d'un lecteur.
