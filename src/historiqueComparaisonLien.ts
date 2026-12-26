// ---------------------------------------------------------------------------
// Bouton « Comparer » de la carte historique. Le code de la comparaison (deux cartes Leaflet, recherche…) n'est
// téléchargé qu'au premier clic : la carte historique elle-même n'en pèse pas plus.
// Ce petit fichier est le seul point de contact avec historicalMap.ts (une ligne d'appel).
// ---------------------------------------------------------------------------

import { uneSeuleFois } from "./chargementDiffere";
import type { DepartComparaison } from "./historiqueComparaison";

/** Ajoute le bouton dans `parent` ; `lireDepart` donne l'année et la zone actuellement affichées par la carte historique. */
export function brancherComparaison(parent: HTMLElement, lireDepart: () => DepartComparaison): void {
  const bouton = document.createElement("button");
  bouton.type = "button";
  bouton.id = "historical-compare";
  bouton.textContent = "⇄ Comparer";
  bouton.title = "Comparer deux cartes côte à côte : deux dates, deux pays ou deux régions";
  parent.append(bouton);
  const charger = uneSeuleFois(
    () => import("./historiqueComparaison"),
    () => {
      bouton.title = "Chargement impossible : vérifie ta connexion puis réessaie";
    },
  );
  bouton.addEventListener("click", async () => {
    try {
      (await charger()).ouvrirComparaison(lireDepart());
    } catch {
      /* le message est posé par uneSeuleFois ; un nouveau clic réessaie */
    }
  });
}
