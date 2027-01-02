# Design — « Poste de l'Atlas »

Direction artistique de tout le site (validée par Martin le 2026-12-25). Chantier : `design`
(journal : `docs/chantiers/design.md`, sources : `docs/sources/design.md`).

## L'idée en une phrase
Un atlas fait de **papier découpé et de timbres-poste** : chaque pays est un timbre dentelé, les surfaces sont
des feuilles superposées éclairées d'en haut à gauche, et chaque donnée chiffrée porte un **tampon de poste** qui
dit d'où elle vient.

## Deux thèmes : Jour et Nuit
- Jour = thème par défaut (papier crème, encre bleu nuit). Nuit = anthracite et graphite, texte blanc cassé, accent bleu ardoise ; le bleu n’y est jamais un fond général. Profondeur : champs < page (`--d-paper-2`) < panneaux (`--d-paper`) < survol (`--d-hover`). Retouches propres à la Nuit : `design/nuit.css`.
- Choix mémorisé dans `localStorage` (clé `atlas-theme`) ; **pas** de détection automatique du système
  (décision de Martin : Jour par défaut). Le bouton lune/soleil est en bas à gauche.
- Un petit script dans `index.html` applique le thème avant le premier affichage (pas d'éclair).

## Règle d'or : aucune couleur écrite en dur
Toute couleur vient d'une variable de `src/design/tokens.css`. Si une couleur manque, on **ajoute un jeton**
(avec ses deux valeurs, Jour et Nuit) — on n'écrit jamais `#abc123` dans un composant.
Exceptions admises : couleurs qui sont des **données** (statuts d'arbres, couleurs de groupes, de catégories de
frises, légende venue de la base), et les ombres noires (`rgba(var(--d-sh), …)`).

| Famille | Jetons | Usage |
|---|---|---|
| Encre | `--d-ink`, `--d-ink-2` | texte principal, texte secondaire |
| Papier | `--d-paper`, `--d-paper-2`, `--d-well` | surface, surface en retrait, champs de saisie |
| Traits | `--d-line`, `--d-line-2` | bordures, séparateurs en pointillé |
| Pastels | `--d-sky`, `--d-lilac`, `--d-sage`, `--d-butter`, `--d-coral`, `--d-pink` | décor, silhouettes, onglets |
| Catégories | `--d-cat-1` … `--d-cat-6`, `--d-on-cat` | **même couleur pour la même catégorie partout** |
| Actions | `--d-btn-bg/fg`, `--d-accent`, `--d-on-accent`, `--d-sel`, `--d-on-sel`, `--d-danger`, `--d-ok` | boutons, sélection |
| Carte | `--map-select-stroke/fill`, `--map-hover-stroke`, `--map-poi`, `--map-glass` | surbrillance des pays, points |
| Relief | `--d-elev-1/2/3`, `--d-sh`, `--d-rim` | ombres (Jour) / liseré clair (Nuit) |
| Polices | `--font-display` (Bodoni Moda : titres, chiffres), `--font-ui` (Bricolage Grotesque : interface) | |

**Pont avec l'ancien CSS** : les anciennes variables (`--surface`, `--ink`, `--accent`, `--text`, `--text-dim`,
`--surface-border`, `--border`) sont **redéfinies** dans `tokens.css` à partir des nouveaux jetons. Le vieux code
suit donc le thème sans être réécrit ; en retouchant un écran, préférer les jetons `--d-*`.

## Navigation : une seule porte d'entrée par fonction
- **Accueil** (`src/accueil/`) : à chaque arrivée sur le site ; retour par l'entrée « Accueil » du menu ou la marque en haut à gauche.
- **Menu de gauche** (`src/design/shell.ts`) : Accueil, Carte, Indicateurs, Groupes, Comparer, Historique, Encyclopédie, Favoris ;
  puis les outils Exporter et Sources. Les boutons existants sont **déplacés** (mêmes identifiants, mêmes écouteurs).
- **Bas gauche** : zoom, pastille « Légende » (calques seulement ; les couleurs sont dans « Paramètres » → « Apparence de la carte »), Jour/Nuit.
- **Haut** : marque + recherche à gauche ; Mode lecture + compte à droite.
- **Frises et arbres ne sont PAS dans le menu** : ce sont des entrées d'un dossier de pays (Pays › Histoire › Dynastie…).
  Une chose = un seul endroit.
- Un seul panneau à droite à la fois (le menu suit : l'entrée active est celle du panneau ouvert).
- Pas d'entrée « Droits » tant que le chantier `acces` n'a pas livré l'écran.

## Motifs
- **Timbre** : bord dentelé fait par masque CSS (utilitaire `.d-perfo` dans `base.css`, utilisé par la carte du pays et les onglets de catégories). L'ombre est portée par le parent (le masque la couperait).
- **Silhouette en strates** : `src/design/stamp.ts` (`silhouetteSvg`), dérivée des tracés `SOV.json` déjà dans le site
  (territoire principal + îles proches ≤ 14°, hors zones polaires). Couleur = continent.
- **Tampon de source** : `postmarkSvg` — tout chiffre affiché indique sa source et son année.
- **Découpe soulevée** : le pays cliqué sur la carte (`mapHighlight.ts`) est cerné de blanc (Jour) ou d'or (Nuit) avec ombre.
- Un seul éclairage : en haut à gauche. Ombres vers le bas-droite.

## Fichiers
| Fichier | Rôle |
|---|---|
| `src/design/index.ts` | point d'entrée, **importé en dernier** par `main.ts` (ses feuilles passent après les anciennes) |
| `tokens.css` | tous les jetons + pont avec l'ancien CSS |
| `base.css` | composants génériques : boutons, champs, puces, panneaux, boîtes de dialogue |
| `shell.ts` / `shell.css` | menu, marque, recherche, dock, légende |
| `theme.ts` | Jour/Nuit (mémorisation, événement de changement) |
| `fonts.ts` | polices auto-hébergées (Fontsource, licence OFL) |
| `mapHighlight.ts` / `map.css` | survol et sélection des pays |
| `countryCard.ts` / `.css`, `cardSections.css`, `stamp.ts` | carte du pays (voir « Carte du pays ») |
| `cardIndicators.ts` / `.css`, `indicatorStats.ts`, `owid.ts`, `cardIcons.ts` | choix des chiffres de la carte du pays ; calculs purs (rang, barre) ; chargement unique des données OWID ; icônes |
| `dirigeants.ts` | logique pure des dirigeants : phrase « en poste depuis… », adresse de photo Commons, crédit, dirigeant principal (test : `npm run test:dirigeants`) |
| `dirigeantsCarte.ts` / `.css` | présentation des dirigeants dans la carte du pays : pastille de fonction, nom, fenêtre photo au survol ou au toucher, silhouette neutre |
| `panneauIndicateurs.ts` / `.css` | menu du panneau Indicateurs : même planche de timbres que la carte du pays, légende et boutons de l'indicateur actif sous les timbres, puis liste des indicateurs de la catégorie. Les 2 listes d'origine restent dans la page, masquées (`indicators.ts` inchangé) |
| `access.ts` | rôles et droits (fonctions pures, miroir de `design_v5.sql`) ; testé par `npm run test:access` |
| `parametres.ts` / `.css` | onglet « Paramètres » (administrateurs) : comptes, rôles, « qui peut quoi », journal ; entrée du menu et panneau créés ici, jamais dans `main.ts` |
| `keyInfo.ts` | lecture du texte des « Infos clés » (fonction pure, sans page) |
| `navStack.ts` / `navHistory.ts` | bouton Retour du navigateur (voir « Bouton Retour ») |
| `dossier.css` | page dossier : bandeau ondulé en deux strates, drapeau en timbre, cartes de catégories, entrées |
| `frise.css` | frises : barre de papier, bandes de périodes, étiquettes d'événements, panneau latéral (complète `friseTheme.css` & co) |
| `tree.css` | arbres généalogiques (plan de travail bleu, fiches en papier) et cartes d'ouverture d'arbre/frise dans les dossiers |
| `comparaison.css` | outil « Comparer deux cartes » de la carte historique (`historiqueComparaison.ts`) : plein écran à deux colonnes (une sur l'autre sous 820 px), jetons `--d-*` uniquement |
| `fiche-etat.css` | fiche d'un État de la carte historique (`historiqueFiche.ts`) : bandeau teinté de la couleur de l'État (25 % sur le papier en Jour, 15 % en Nuit, filet de 6 px à la couleur pleine), cartes de contenu, graphique de superficie, tableau défilant ; contraste texte ≥ 4,5:1 vérifié sur les 318 couleurs de la carte en Jour et en Nuit ; jetons `--d-*` uniquement (la couleur de l'État arrive par `--fe-couleur` / `--fe-contour`, données de la carte) |

## Carte du pays (clic sur un pays)
- **Toujours complète** : plus de « Fiche rapide » à déplier. En-tête fixe (silhouette, nom, continent, population et PIB par habitant avec tampon OWID, bouton « Ouvrir le dossier »), puis corps défilant.
- Rubriques du corps : Infos clés, Dirigeants, Groupes, Chiffres, Liens, Lieux d'intérêt, Notes. Une rubrique vide est **masquée** pour un lecteur (visible pour qui peut éditer).
- **Infos clés** : texte de `countries.key_info`, une ligne `Libellé : valeur`. Les trois libellés reconnus (icône et couleur propres) sont `Monnaie`, `Fête nationale`, `Langue(s) parlée(s)` ; une autre ligne s'affiche telle quelle. Une ligne absente n'est pas affichée (jamais de « — »).
- **Chiffres** : une planche de 9 catégories (onglets dentelés) ; la catégorie ouverte liste ses indicateurs (valeur, unité, année, barre, rang « 22e/216 »). Cliquer un chiffre colorie la carte du monde (même état que le panneau Indicateurs).
- **Échelle typographique de la carte** : titres de rubrique Bodoni 700 18 px ; noms et chiffres Bodoni 700 17–19 px ; libellés Bricolage 600 12 px ; valeurs 14–15 px ; texte courant 13,5–14 px. Seules les deux polices de la charte sont autorisées (contrôle automatisé en test : liste des polices hors charte = vide).

## Fiches latérales : un seul composant « timbre »

Toute fiche qui s'ouvre sur le côté (pays, port, base, détroit, câble, fleuve, lac, capitale, métropole, territoire, groupe)
porte **le même timbre** : bord dentelé, même épaisseur de dents, même largeur (392 px), mêmes marges (16 px), même ombre (Jour et Nuit), même comportement sur mobile (≤ 700 px : pleine largeur avec marges de 16 px).

- Composant : `src/design/timbreLateral.ts` (`habillerTimbre(panneau)`) + `src/design/timbre.css` (tailles et ombre, **un seul endroit**).
- Principe : le contenu du panneau est rangé dans une « feuille » (`.timbre-feuille.d-perfo`) ; c'est elle qui défile ; l'ombre est portée par le panneau (le masque dentelé la couperait).
- **Règle : une nouvelle fiche latérale appelle `habillerTimbre(...)` ; on ne recopie jamais les bordures à la main.**
- **Exception voulue (demande de Martin, 2026-12-28)** : la fiche COMPLÈTE d'un élément (`#fiche-element-view`, plein écran) n'a **pas** de timbre : fenêtre classique, sans bordure décorative. Le timbre reste sur l'aperçu (`#infra-panel`) et les autres fiches latérales.
- Branché sur : `#fiche-panel` (pays), `#infra-panel` (ports, bases, détroits…), fiche de groupe (`groupFiche.ts`), menu Organisations (`#groups-panel`), menu Indicateurs (`#indicators-panel`).
- Pas encore branchés : fiche de membre des arbres, éditeur de liens (partie masquée). Un appel suffit pour les adopter.
- Vignettes de thèmes des dossiers : mêmes dents, en CSS seul (`src/design/vignettes.css`).

### Critères communs (à vérifier pour tout nouvel écran)
- **Un seul état « choisi »** : onglet, menu ou option active = `--d-sel` / `--d-on-sel`. L'aplat foncé (`--d-btn-bg` / `--d-btn-fg`) est réservé aux boutons d'action.
- **Aucune couleur en dur** pour le papier, l'encre, l'ombre (`rgba(var(--d-sh), a)`) ou le voile ; seules restent les couleurs qui portent une donnée ou un emblème.
- **Arrondis** par jetons (`--d-r-*`), boutons en pilule, titres en `--font-display`, pas de petites capitales.
- **Séparateurs** en pointillé (`1.5px dashed var(--d-line)`), champs de saisie en creux (`--d-well`).

## Bouton Retour du navigateur
- **Retour = fermer la couche du dessus** (carte du pays, dossier, page de catégorie, vue de lecture, arbre, frise, mode historique, comparaison de deux cartes, fiche d'un État historique (au-dessus de la comparaison), panneau, fenêtre de connexion). Un dernier Retour quitte le site, ou ramène à l'accueil si on est entré par lui.
- La hauteur de l'historique du navigateur est égale au nombre de couches ouvertes (une entrée par couche). Fermer par un bouton du site redescend l'historique d'autant. « Avancer » est ignoré. Passer d'un panneau à un autre n'ajoute pas d'étape.
- Garde-fou : si un texte est en cours de rédaction, Retour est refusé avec un message (rien n'est perdu).
- Le module lit l'état de la page (identifiants des écrans) et clique sur leurs propres boutons de fermeture : **si un écran change l'identifiant de son bouton de fermeture, mettre à jour `navHistory.ts`**. Logique pure testable : `navStack.ts`.

## Couleur d'une catégorie
Une catégorie de dossier prend toujours la même teinte (`--d-cat-1` … `--d-cat-6`) : `categoryBannerGradient()` (dans `dossier.ts`)
la choisit à partir de l'**identifiant** de la catégorie. C'est la seule modification faite dans `dossier.ts` par le chantier design
(les 6 couleurs écrites en dur sont remplacées par les jetons). Les couleurs de **période** (frises), de **statut** (arbres), de **groupe**
et de **légende** restent des données de la base : on ne les remplace jamais.

## Ajouter ou retoucher un écran
1. Ne pas toucher aux gros fichiers (`dossier.ts`, `frise.ts`, `genealogy.ts`, `style.css`) : écrire une feuille `src/design/<écran>.css`
   et l'importer dans `src/design/index.ts`.
2. N'utiliser que des jetons. Tester en **Jour et en Nuit**.
3. Texte en minuscules avec majuscule initiale (pas de petites capitales partout) ; titres et chiffres en `--font-display`.
4. Contraste : texte ≥ 4,5:1, éléments d'interface ≥ 3:1 (WCAG 2.2, critères 1.4.3 et 1.4.11).

## Fiches d'éléments modifiables (un seul éditeur)

Bouton « Modifier » (classe `edit-control`, masqué en mode lecture) dans la fiche complète de tout élément (capitales, métropoles, territoires, ports, détroits, fleuves, lacs, pipelines, bases, zones naturelles, câbles, Antarctique, points d'intérêt). Un seul mécanisme :
- `src/ficheEditionModel.ts` (logique pure, testée par `npm run test:ficheedition`), `src/ficheEditionStore.ts` (table `carte_fiches`, relue après chaque écriture), `src/ficheEditionUi.ts` (éditeur), style `src/design/fiche-edition.css`.
- Format : une liste de rubriques, chacune avec des lignes « intitulé / texte » ; on peut modifier, ajouter, supprimer lignes et rubriques. Un texte modifié perd son numéro de source ; les sources d'origine restent affichées.
- Sans ligne en base, la fiche d'origine (`public/data/fiches`) s'affiche ; « Revenir à la fiche d'origine » (confirmation en deux clics) retire seulement la version modifiée de cet élément.
- Texte brut uniquement (affiché par `textContent`, jamais en HTML). Droits : écriture modérateur/administrateur (RLS, `design_v10`), comme `carte_notes`.
