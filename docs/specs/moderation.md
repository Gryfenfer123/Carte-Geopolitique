# Modération : tout ce que fait un contributeur doit être validé (spec — 2026-12-28)

Demande de Martin (2026-12-28) : *ce que fait un contributeur est la même chose que ce que fait un modérateur, sauf que
chaque action doit être validée par un modérateur ou un administrateur ; en attendant, ça se met « en attente » et ne
s'applique pas pour tout le monde.* Choix de Martin : **ajouts ET modifications ensemble**.

## Deux précisions de Martin (2026-12-28, 01h42) — elles PRIMENT sur le reste de ce document
1. **La structure est réservée aux administrateurs, jamais aux contributeurs ni aux modérateurs** : fiches (création/suppression d'une fiche pays ou groupe),
   catégories, sections, **emplacement des éléments** (déplacer, réordonner, changer de section), légendes/catégories de frises, réglages du site.
   Les contributeurs ne touchent qu'au **contenu** : un texte (nouveau ou modifié), une frise (événements), un arbre (membres, liens), une photo ou un lien dans un
   emplacement qui existe déjà. Appliqué en base : un contributeur qui tente de modifier la structure est **refusé** (pas mis en attente) ; une modification d'un
   élément existant ne peut pas changer son emplacement (`section_id`, position).
   *Interprétation à confirmer* : créer une **entrée de contenu** (texte, frise, arbre) dans une section existante = contenu (permis, en attente) ; créer la section elle-même = structure (admin).
2. **Pas de déluge de notifications** : l'unité à valider est une **contribution** (« nouveau texte X », « nouvelle frise Y », « modifications de l'arbre Z »), jamais un clic.
   Toutes les actions d'un même auteur sur un même objet (texte, frise, arbre) sont **regroupées automatiquement** dans une seule contribution, ouverte tant que l'auteur continue
   (30 minutes sans action = elle se referme et part en validation). Le modérateur voit **une ligne par contribution** (auteur, objet, nombre de changements) avec Valider / Refuser
   pour le tout, et peut ouvrir le détail avant/après. Aucune alerte par e-mail ni par message à chaque action : seulement un compteur « À valider (n contributions) ».
   Le journal garde le détail ligne à ligne ; l'écran principal ne montre que les contributions.

## Règles (ce que voit chaque rôle)
| Rôle | Peut faire | Ce que les autres voient |
|---|---|---|
| Lecteur | lire, favoris | — |
| Contributeur | ajouter, modifier, supprimer **du contenu** (pas la structure) | **rien tant que ce n'est pas validé** ; lui voit ses propres ajouts « en attente » |
| Modérateur | tout le contenu, **sans validation** ; valide ou refuse les contributions | tout |
| Administrateur | en plus : **la structure**, les comptes, les rôles, les réglages | tout |

## Mécanisme (tout en base, le navigateur ne fait qu'afficher : la vraie barrière est la RLS)
- **Regroupement** : chaque action est rattachée à une contribution (table `contributions`: auteur, objet racine = texte / frise / arbre, ouverture, fermeture, statut) ; le journal pointe vers elle.
- **Ajout** : la ligne est créée avec `validation = 'pending'` et `proposed_by = auteur` (déclencheur obligatoire : le client ne peut pas
  s'auto-valider). Lecture : `validated` pour tous ; `pending` seulement pour son auteur et les modérateurs+. Les lignes enfants d'une ligne
  en attente (entrées dans une section, membres d'un arbre…) sont en attente aussi. Valider = passer à `validated` (par lot : « tout valider pour cet auteur »).
- **Modification / suppression** : l'original **n'est pas touché**. Un déclencheur enregistre la proposition (table, ligne, nouvelles valeurs
  ou « suppression », auteur) dans `journal_modifications` (statut `en_attente`), puis annule l'opération. Valider = appliquer ; refuser = classer avec un motif.
- **Rien n'est perdu** : refuser un ajout le garde en `rejected` (visible de l'auteur et des modérateurs, supprimable par un modérateur).
- Un modérateur qui agit lui-même n'est jamais mis en attente. L'historique des fiches existant (colonne `history`) continue.
- Fichiers (photos, bucket `dossier-photos`) : l'envoi reste permis aux contributeurs ; un fichier n'apparaît nulle part tant que la fiche qui l'utilise est en attente.

## Journal des modifications (« logs ») — demande de Martin, 2026-12-28
Un outil pour voir **toutes** les modifications, **en attente** comme **effectives** (et refusées).
- Table `journal_modifications` remplie **par la base elle-même** (déclencheurs sur les mêmes tables, impossible à contourner depuis le navigateur) :
  date, auteur (nom du compte et rôle), action (ajout / modification / suppression), table et ligne concernées, valeurs **avant / après**,
  **statut** (`en_attente`, `appliquée`, `refusée`), validateur, date de validation, motif de refus.
- Un modérateur/administrateur qui agit directement : une ligne `appliquée` tout de suite. Un contributeur : `en_attente`, puis `appliquée` ou `refusée` après décision.
  Le journal est la même donnée que la file « À valider » (un seul registre, pas deux : la proposition = une ligne du journal `en_attente`).
- Lecture : modérateurs et administrateurs voient tout ; un contributeur voit seulement ses propres lignes ; les lecteurs n'y ont pas accès.
  Le journal **ne s'efface pas** (aucune suppression possible, même pour un administrateur, sauf migration explicite).
- Écran « Journal » : liste du plus récent au plus ancien, filtres (statut, auteur, type d'action, table/pays, période), clic sur une ligne = avant/après
  et lien vers la fiche concernée ; bouton Valider / Refuser sur les lignes en attente ; export CSV.
- Historique des lignes existantes : pas de reconstitution du passé (non sourcé) ; le journal commence à la date de la migration. L'historique des fiches (`history`) reste consultable.

## Ce qui a été construit (2026-12-31) — prime sur les sections plus bas et plus haut en cas d'écart
- Migration `acces_v6` (et non `acces_v1`) ; **10 tables de contenu** (fiches, arbres, frises), pas 25. Les tables de structure sont réservées aux administrateurs ; les autres tables éditables, aux modérateurs.
- Un ajout refusé n'est plus visible sur le site, même de son auteur ; il reste dans le journal. Les simples liaisons refusées sont retirées de leur table, leur contenu reste au journal.
- L'auteur peut retirer sa proposition. Si l'élément publié a changé depuis la proposition, le modérateur est averti et doit confirmer.
- Écrans faits : « À valider », « Journal » (filtres état, action, auteur, période ; export tableur), « Mes propositions », messages au contributeur. Le compteur est une pastille sur le bouton Paramètres.
- Boutons de modification ouverts aux contributeurs (fiches, arbres, points de frise) et pastille « En attente » sur leurs ajouts : faits (`src/modeEdition.ts`).

## Interface (à faire dans le même chantier)
- Contributeur : message clair après chaque action (« enregistré, en attente de validation par un modérateur »), pastille « en attente » sur ses ajouts,
  liste « Mes propositions ».
- Modérateur/administrateur : panneau « À valider » (qui, quoi, avant/après, Valider / Refuser avec motif), compteur dans le menu.
- Le garde-fou `dbGuard` ne doit plus afficher « refusé / 0 ligne » pour une proposition enregistrée.

## Étapes et vérifications prévues
1. Migration `acces_v6` : table `journal_modifications` (unifie propositions et journal), colonnes `validation`/`proposed_by` sur les tables que les contributeurs peuvent alimenter (≈ 25), 
   déclencheurs, nouvelles règles de lecture. Idempotente, **aucune donnée supprimée** (toutes les lignes actuelles = `validated`).
2. Test en base dans une transaction annulée, avec de faux comptes lecteur / contributeur / modérateur : ce que chacun voit et peut faire.
3. Écrans (contributeur + panneau modérateur), puis test navigateur sur les trois tailles d'écran.
4. Documentation : `DECISIONS.md`, `BASE_DE_DONNEES.md`, journal `chantiers/acces.md`.

## Points de vigilance
- Un changement de règles de lecture touche tout le site : test sur un compte administrateur indispensable avant et après (rien ne doit disparaître).
- Les 4 comptes actuels sont 3 lecteurs et 1 administrateur : aucun contributeur n'existe encore, donc le risque pour l'existant est faible.
- Les lectures sont mises en mémoire côté navigateur (`memoireDonnees`) : vérifier qu'elle ne mélange pas les vues d'un contributeur et d'un lecteur.
