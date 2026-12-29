# Interface multilingue

## Principe
Le code du site reste écrit en français. `src/langues/ecran.ts` remplace à l'affichage les textes, infobulles,
champs vides et messages par leur traduction, et garde le français pour revenir en arrière. En français, rien ne tourne.
Un texte absent du dictionnaire reste en français : aucune clé technique ne peut apparaître.

- Dictionnaires : `src/langues/textes/<code>.json` (clé = texte français exact, sans les signes « + », « … », « : » autour).
  Une clé avec `{}` couvre un texte à partie variable. Seule la langue choisie est téléchargée.
- Noms de pays : base Unicode CLDR fournie par le navigateur (`Intl.DisplayNames`), pas de traduction maison.
- Choix : Paramètres › Langue du site ; gardé dans le navigateur et, connecté, dans le compte.

## Ajouter une langue
1. Copier `en.json` en `<code>.json` et traduire les valeurs. 2. Ajouter la ligne dans `src/langues/langues.ts`.
3. `npm run test:langues`. Écriture de droite à gauche : `sens: "rtl"`. Titres écrits en CSS : voir `langues.css`.

## Nouveau texte dans le site
L'ajouter aux 9 fichiers (sinon il reste en français ; `test:langues` refuse une clé présente dans une seule partie).

## Jamais traduits
Contenus documentaires et saisies (liste `CONTENUS` dans `ecran.ts`), textes juridiques, mentions des sources.

## Reste à faire
- Couvrir le reste de l'interface (dossiers, frises, arbres, historique, calques et leurs aperçus, administration).
- Dates et nombres écrits en français par le code (`fr-FR`).
- Arabe : les panneaux restent à la même place (pas de mise en page en miroir).
- Contenus de l'encyclopédie : pas encore de traductions. Piste : une table (contenu, langue, texte, source, relu)
  affichée à la place du français quand une version relue existe. Demande une migration, à décider avec Martin.

## Qualité
Traductions rédigées par Claude, **non relues par des locuteurs natifs**.
