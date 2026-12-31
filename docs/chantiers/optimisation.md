# Chantier « optimisation » — journal

## Dernières nouvelles (la plus récente en haut)
- 2026-12-31 — **Accueil enfin fluide** (demande de Martin) : le globe bloquait la page en continu (≈ 85 ms par image). Dessin déplacé dans un fil à part (`accueil/globe.worker.ts` + `globeDessin.ts`), côtes tracées morceau par morceau en biseau, liseré en couleur pleine : **14 → 60 images/s, plus aucun blocage**, même apparence (captures), survol, rotation et clic vérifiés. Portraits en fond : en pause pendant que la personne agit. Carte (banc, vraies données) : glisser et zoomer sans blocage sur machine rapide ; restent sur petit ordinateur simulé : ouverture de l'éditeur d'export (≈ 0,7 s, chantier export), classement (≈ 0,4 s), arbre Wittelsbach (≈ 0,4 s), choix d'un pays (≈ 0,2 s). Non vérifié : ordinateur de Martin, images et fonds satellite (réseau bloqué au banc). Prochaine étape : son ressenti.
- 2026-12-31 — **Consommation de jetons** (demande de Martin) : `CLAUDE.md` ne fait plus lire toute la doc à chaque tâche (≈ 45 000 jetons évités au départ). Suite : réglages proposés à Martin (résumé automatique plus tôt, effort).
- 2026-12-28 — **Portraits de tous les arbres en dernier palier** (`portraitsEnFond.ts`, réponse de Martin au tableau de bord) : ≈ 3 400 images, 2 à la fois, reprise d'une visite à l'autre ; essai dans Chrome : ≈ 8 par seconde, 0 demande en double. Non vérifié : le vrai Wikimedia sur la durée (refus éventuels). Prochaine étape : attendre son ressenti.
- 2026-12-28 — **Révision 5** (après 50 envois des autres chantiers) : classement et éditeur d'export chargés au premier clic (code au démarrage 395 → 359 Ko, style identique à l'octet près) ; règle notée dans CONVENTIONS §4. Temps des gestes : pas de recul net depuis le 26/12 (petit ordinateur simulé, mesure bruitée) ; plus lourds : arbre Wittelsbach (≈ 0,5–0,8 s, mise en page par le navigateur) et choix d'un pays (≈ 0,4–0,5 s, redessin de la carte). 8 séries de tests passent. Sauvegarde : `sauvegarde-avant-revision-5`. Prochaine étape : découper `main.ts` / `dossier.ts` quand les autres chantiers sont à l'arrêt.
- 2026-12-27 — Compte-rendu et tâches ajoutés au tableau de bord ; contrôles toujours bons. `countries.geojson` est désormais utilisé (`mapData.ts`, `conflits.ts`) : **ne pas le supprimer**. Prochaine étape : remesure complète (nouveautés des autres chantiers) quand Martin la demande.
- 2026-12-26 — **Chargement par paliers** (idée de Martin) : carte historique (année de départ) et images des dossiers préparées sans clic, sur ordinateur (voir DECISIONS.md). Fichiers touchés : `historiqueAnticipation.ts`, `imagesDossiers.ts`. Essai : données historiques présentes 11 s après l'ouverture, 0 demande au clic, aucun blocage ajouté. Sauvegarde : `sauvegarde-avant-paliers`. En attente : préparer aussi tous les portraits des arbres ?
- 2026-12-26 — **Images (ordinateur)** : `public/sw-images.js` garde sur l'appareil les images vues (Wikimedia + stockage, jamais le site) ; portraits d'un arbre préparés 4 par 4 à l'ouverture ; envois d'arbres avec conservation 1 an. Constat : portraits déjà légers (échantillon : médiane 60 Ko Wikimedia, 29 Ko stockage), la gêne venait de la conservation (1 h ou aucune consigne). Sauvegarde : `sauvegarde-avant-images-2`. Priorité de Martin : réactivité sur ordinateur ; téléphone secondaire. Prochaine étape : réponse immédiate au clic (choix d'un pays, ouverture d'arbre).
- 2026-12-26 — **Révision 4 (démarrage)** : frontières et noms demandés en même temps que le code, connexions satellite/base ouvertes d'avance, calques facultatifs chargés après les frontières. Frontières visibles (réseau simulé) : 1,25 s → 0,81 s à 8 Mbit/s ; 3,97 s → 2,99 s à 2 Mbit/s. Vue historique (précharge déjà l'époque suivante) et gestes : rien de net à gagner sans toucher à l'apparence. Sauvegarde : `sauvegarde-avant-revision-4`. Piste à décider avec Martin : copie locale aussi sur téléphone (≈ 1,5 Mo la 1re fois).
- 2026-12-26 — **Copie du contenu gardée sur l'ordinateur** (`memoireDisque.ts`, migration optimisation_v1 exécutée) : à la visite suivante, seules les tables modifiées sont retéléchargées (essai : 47 demandes à la 1re visite, 0 pour les tables inchangées à la 2e) ; blocage au démarrage équivalent. Sauvegarde : `sauvegarde-avant-cache-local`. Prochaine étape : alerte automatique de lourdeur, puis mesures téléphone.
- 2026-12-25 — **Premier diagnostic et premières corrections** : glisser la carte ne recalcule plus rien, calques masqués non dessinés, lecture complète des tables de plus de 1 000 lignes (la recherche et les liens automatiques n'en voyaient qu'une partie), recherche et liens préparés une seule fois, contenu chargé au clic dans la recherche, code divisé (site / bibliothèques), arbres ouverts avec moins d'attente. Aucune migration.
  Prochaine étape : découper les très gros fichiers, puis frises (demandes en parallèle) et arbres (tracé des liens au glisser).

## Mesures (site construit, navigateur sans écran, 1440×900 ; comparatif, pas des temps sur l'ordinateur de Martin)
| Geste | Avant | Après |
|---|---|---|
| Glisser la carte (60 positions), temps de calcul JavaScript | 3 529 ms | 56 ms |
| Le même, tous les calques cochés | 4 848 ms | 38 ms |
| Repérage des liens dans les 2 293 passages de texte (résultat identique : 431 liens) | 1 148 ms | 66 ms |
| Code JavaScript principal | 1 061 Ko (un fichier) | 871 Ko (416 site + 454 bibliothèques) |

## Constaté, pas encore traité
- `dossier.ts` (≈ 4 500 lignes), `frise.ts`, `genealogy.ts`, `main.ts`, `style.css` : découpage à faire un fichier à la fois, quand aucun autre chantier ne les modifie.
- Base de données : petite (quelques Mo), les conseils Supabase (index, règles) n'auraient pas d'effet sensible aujourd'hui ; les règles d'accès ne sont pas touchées.
- Arbres très gros : l'adresse des demandes atteint ≈ 22 000 caractères (Wittelsbach, fonctionne aujourd'hui) ; à découper si un arbre grandit beaucoup.

## 2026-12-25 — Étape 2 : chargement à la demande

Sauvegardes sur GitHub avant d'avancer : `sauvegarde-avant-optimisation` (82221a3, avant tout) et
`sauvegarde-optimisation-etape1` (bb9333d).

- Arbres, frises et carte historique : leur code n'est exécuté qu'à la première ouverture
  (`src/chargementDiffere.ts`), et téléchargé en tâche de fond 3 s après l'affichage du site.
  Code principal au démarrage : 416 Ko → 251 Ko.
- Des ancres dans la page gardent le même ordre d'empilement qu'avant.
- `src/stylesDifferes.ts` garde leurs feuilles de style au démarrage, dans le même ordre : le CSS
  construit est identique à l'octet près. **Toute nouvelle feuille de style d'un écran différé doit y être ajoutée.**
- `friseOfFiche` déplacée dans `friseEvents.ts` (le bouton « voir sur la frise » ne charge pas la frise).
- Vérifié (navigateur de test, données fictives) : accueil, carte historique, arbre, frise et fermetures
  identiques au pixel près à la version précédente, sans erreur.
- Code mort repéré, laissé en place (chantier frises) : `friseProView.ts`, `friseProView.css`, `friseProLayout.ts`.

## 2026-12-26 — Étape 3 : découpage des gros fichiers (déplacements seulement)

- Mesures sur le vrai site : zoom d'un arbre (297 cartes) 16 ms, zoom d'une frise 5 ms, aucune tâche
  longue au glissement — pas d'autre optimisation de fluidité nécessaire sur ces écrans.
- `style.css` découpé en 8 zones dans `src/styles/` (importées dans l'ordre par `style.css`) :
  CSS construit identique à l'octet près. **Toute nouvelle règle va dans le fichier de sa zone.**
- Structures HTML fixes sorties dans `dossierGabarit.ts`, `genealogyGabarit.ts`, `friseGabarit.ts`,
  `mainGabarit.ts` ; branchement des écrans différés dans `ecransDifferes.ts`.
- Vérifié : mêmes éléments de page et mêmes images qu'avant (accueil, historique, arbre, frise, dossier).
- Non fait, volontairement : découper la logique de `dossier.ts`, `frise.ts`, `genealogy.ts`, `main.ts`.
  Les gestes d'administrateur n'ont pas de test automatique, le risque dépasse le gain (aucun pour l'utilisateur).


## 2026-12-26 — Drapeaux après les frontières

- `FLAG_SVG_ISO2.json` (396 Ko transférés, plus lourd que les frontières) était demandé en même temps
  qu'elles. Il est maintenant demandé une fois les frontières reçues (`main.ts`, plus `dossier.ts`).
- Mesure (navigateur de test, connexion simulée à 1,6 Mbit/s, 3 essais) : carte visible à 5,0 s au lieu de 6,1 s ;
  drapeaux disponibles à 6,7 s au lieu de 6,6 s. Drapeau vérifié dans l'en-tête d'un dossier.
- Frise ouverte sans erreur sur le site en ligne après l'étape 3.

## 2026-12-26 — Contenus en mémoire (demande de Martin : charger au début pour attendre moins ensuite)

Sauvegarde avant : branche `sauvegarde-avant-prechargement`.

- 2 s après l'affichage du site, `src/memoireDonnees.ts` lit les tables en entier (ordre de rangement,
  `order=ctid`), sur ordinateur seulement (rien sur écran tactile, économiseur de données ou 2G/3G).
- Les lectures simples sont ensuite servies par `src/memoireRequetes.ts` ; tri sur du texte, égalités de tri,
  jointures, `ilike`, plus de 1 000 lignes : la base répond comme avant.
- Oubli : table modifiée ; tout après une suppression, un changement de connexion ou 10 minutes ;
  les autres onglets du navigateur sont prévenus. **Une écriture faite ailleurs (autre conversation, SQL)
  se voit au plus tard après 10 minutes, ou en rechargeant la page.**
- **Nouvelle table lue par le site : l'ajouter à `TABLES`** pour qu'elle profite de la mémoire.
- Vérifié avant publication sur les vraies données : 110 demandes des écrans, aucune différence de contenu ;
  arbres Wittelsbach et Capétiens dessinés à l'identique avec l'ordre de la mémoire. Tests : `npm run test:memoire`.

## 2026-12-26 — Images des dossiers à la première ouverture

- **Constat** : 40 images envoyées (bannières et photos, environ 11 Mo), demandées au moment de
  l'affichage, donc dessinées petit à petit. La bannière « Politique » pèse 3,4 Mo à elle seule.
- **Fait** (`src/imagesDossiers.ts`) : bannières de catégorie préparées quelques secondes après
  l'ouverture du site, bannières de sous-catégorie dès l'ouverture du dossier (ordinateur et bonne
  connexion seulement) ; couleur unie jusqu'à ce que l'image soit prête ; photos de plus de 400 Ko
  réduites avant envoi (2000 px, WebP) ; fichiers envoyés gardés un an par le navigateur.
- **Bug corrigé** : « Recadrer » une image déjà en ligne ne pouvait pas enregistrer
  (`imageCrop.ts`, export interdit sans `crossOrigin`).
- **Non fait** : les images lourdes déjà en ligne ne sont pas modifiées. Recadrer puis valider
  les remet à 960 px (Politique, Cinéma, Géographie ; France : Valois, Dynastie, Chronologie).
- Retour en arrière : branche `sauvegarde-avant-images`.

## 2026-12-26 — Deuxième passe complète (méthode : `docs/OPTIMISATION.md`)

Banc d'essai ajouté (`scripts/mesure/`), sur les vraies données. Sauvegardes : branches
`sauvegarde-avant-reoptimisation-2` et `-3`.

| Geste (ordinateur rapide) | Avant | Après |
| --- | --- | --- |
| Ouvrir l'arbre Wittelsbach | 1 590 ms | 206 ms |
| Première recherche, plus long blocage | 198 ms | 101 ms |
| Choisir un pays : demandes à la base | ~40 | 0 |

- Mémoire : les tris par identifiant ou code pays sont servis sans la base (ordre vérifié identique
  sur les vraies données) ; les longues listes paginées ne sont triées qu'une fois.
- Arbres : on ne redessine plus tout l'arbre à chaque étiquette « autre arbre » reçue ; tracé des
  traits 5 fois plus rapide (4 135 tracés comparés, identiques).
- **Reste le plus lent** (petit ordinateur simulé) : zoom de la carte (blocages jusqu'à 0,8 s,
  dessin des frontières par la bibliothèque de carte). Le corriger demanderait de simplifier le
  tracé ou de changer de mode de dessin : effet visible, à décider avec Martin.
- Non fait : `public/data/countries.geojson` (inutilisé) toujours en attente de l'accord de Martin.

## 2026-12-26 — Troisième passe, sans rien simplifier à l'écran

Sauvegarde : branche `sauvegarde-avant-reoptimisation-4`.

| Geste (petit ordinateur simulé, ×4) | Avant | Après |
| --- | --- | --- |
| Première recherche, plus long blocage | 223 ms | aucun |
| Dézoom complet de la carte | 321 ms | 145 ms |
| Zoom avant ×4 | 211 ms | 178 ms |

- `geobridge.ts` : même calcul que Leaflet sans objets intermédiaires (300 000 points comparés, 0 écart).
- `main.ts` : un changement de vue ne redessine plus deux fois.
- Recherche et index des liens préparés une fois la mémoire remplie ; reconstruits seulement si le
  contenu a changé (`tamponMemoire`), y compris à l'ouverture des Favoris.
- Vérifié : l'arbre Wittelsbach n'est dessiné qu'une fois ; son temps restant est le dessin des fiches
  par le navigateur.
- Piège de mesure : le tracé après un dézoom animé varie d'un essai à l'autre (ne pas comparer par
  empreinte) ; le volet du navigateur intégré masqué ne donne qu'une image par seconde.
