# Journal — tutoriels

## 2027-01-02 — premiers tutoriels
Demande de Martin : accompagner qui découvre le site (visite générale à l'arrivée, puis tutoriels précis, dont les Favoris).

- `src/tutoriels/` : textes (`contenu.ts`), placement (`modele.ts`, sans DOM), affichage (`index.ts`, `tutoriels.css`).
- Invitation à la première visite seulement (mémoire locale `atlas.tutoriels.vu`) ; ensuite, bouton rond « ? » en bas à gauche (à côté de Jour/Nuit).
- Deux tutoriels : visite générale (8 étapes) et Favoris (7 étapes). La visite ne décrit pas l'emplacement des boutons,
  car la navigation est en cours de refonte (autre fil).
- Les cibles entourées sont des sélecteurs du site : si l'un disparaît, l'étape reste affichée sans cadre.
  **Après la refonte de la navigation** : revoir les textes et sélecteurs, et la place du bouton « ? »
  (`#shell-dock`).
- Pas encore traduit dans les 9 autres langues (textes appelés à changer avec la navigation).
- Textes vérifiés sur le code du site ; aucune donnée externe, donc pas de fichier de sources.

Constaté (non corrigé, chantier navigation) : sur un écran de 768 px de haut, le menu de gauche défile et « Sources » est caché sous le bas.
