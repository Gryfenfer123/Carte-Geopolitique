# Journal — chantier sciences

Demande de Martin (2026-12-31) : trois modules interactifs (Sciences de la Terre, centrale nucléaire dans Chimie, arbre de l'évolution dans Biologie). Les parties 1 à 3 de son texte n'étaient pas dans le message : construits d'après la liste de tests et l'arborescence, à ajuster s'il les envoie.

Mécanique commune : `src/outilScientifique.ts` (plein écran, fiches au centre, titre/image/légende/textes modifiables, rubrique réservée `__entete` dans `carte_fiches`). Le cycle de l'eau et du carbone l'utilisent aussi. La carte des plaques tectoniques citée par Martin n'est pas encore dans le dépôt.

## Dernières nouvelles (la plus récente en haut)

- **2026-12-31 (5)** : **module « séisme »** (Encyclopédie › Sciences › Sciences de la Terre) : grand schéma en coupe et ses fiches, déroulement en 7 étapes, ondes P, S, Love et Rayleigh animées, failles, sismogramme avec exercice, magnitude et intensité, carte des zones sismiques, conséquences et prévention. Code : `src/seisme/`, textes `public/data/sciences/seisme*.json` (produits par `scripts/seisme/`), sources `docs/sources/seisme.md`. Aucune migration (catégorie `sciences-seisme` de `carte_fiches`). Vérifié : essais dans un navigateur avec une base simulée (ordinateur, largeurs tablette et téléphone, mode Nuit, modification d'un titre et relecture). Non vérifié : enregistrement avec un vrai compte modérateur, envoi d'image, vrai téléphone. À faire : relier la carte au module « tectonique des plaques » quand il existera.

- **2026-12-31 (4)** : mécanique commune complétée pour le séisme et le volcan : `autour(cle)` dans `outilScientifique.ts` (illustration et liens autour du texte d'une fiche) et `outilScientifiqueZoom.ts` (zoom, recentrage, déplacement, annotations). Rien ne change encore à l'écran.

- 2026-12-31 (3) : **Arbre de l'évolution du vivant** (Encyclopédie › Sciences › Biologie) : arbre dépliable, zoom, recherche, fiches, frise des temps géologiques, cinq extinctions, comparateur de parenté. Code : `src/sciences/arbre*.ts`, `outilArbre.ts` ; textes `public/data/sciences/vivant.json`. Vérifié : construction et essais sans connexion (ordinateur, largeurs téléphone et tablette). Non vérifié : enregistrement avec un compte modérateur, envoi d'image, vrai téléphone.

- **2026-12-31 (2)** : centrale nucléaire dans Chimie (`sceneCentrale.ts`, trois circuits mis en avant à la demande, 20 fiches). Aucune migration. Vérifié : ouverture depuis Chimie, fiche, choix du circuit, écran d'ordinateur. Non vérifié : modification avec un compte modérateur, vrai téléphone.

- **2026-12-31** : dossier « Sciences de la Terre » (`sciences_v1`, exécutée), coupe de la Terre (deux découpages) et de l'atmosphère (comparateur). Vérifié : construction, ouverture, fiches, écran d'ordinateur sans session. Non vérifié : enregistrement avec un compte modérateur, envoi d'image, vrai téléphone.
