// ---------------------------------------------------------------------------
// Bouton « Comparer » de la carte historique. Le code de la comparaison (deux cartes Leaflet, recherche…) n'est
// téléchargé qu'au premier clic : la carte historique elle-même n'en pèse pas plus.
// Ce petit fichier est le seul point de contact avec historicalMap.ts (une ligne d'appel). La fiche d'un État (historiqueFiche.ts)
// l'utilise aussi pour son bouton « Comparer … » : ouvrirComparaisonDifferee.
// ---------------------------------------------------------------------------

import { uneSeuleFois } from "./chargementDiffere";
import type { DepartComparaison } from "./historiqueComparaison";

const charger = uneSeuleFois(
  () => import("./historiqueComparaison"),
  () => {
    /* l'appelant dit à la personne que le chargement a échoué (voir surEchec) */
  },
);

/** Ouvre la comparaison de deux cartes. `surEchec` est appelé si son code n'a pas pu être téléchargé (connexion) ; un nouvel appel réessaie. */
export async function ouvrirComparaisonDifferee(depart: DepartComparaison, surEchec?: () => void): Promise<void> {
  let module: typeof import("./historiqueComparaison");
  try {
    module = await charger();
  } catch {
    surEchec?.();
    return;
  }
  void module.ouvrirComparaison(depart);
}

/** Ajoute le bouton dans `parent` ; `lireDepart` donne l'année et la zone actuellement affichées par la carte historique. */
export function brancherComparaison(parent: HTMLElement, lireDepart: () => DepartComparaison): void {
  const bouton = document.createElement("button");
  bouton.type = "button";
  bouton.id = "historical-compare";
  bouton.textContent = "⇄ Comparer";
  bouton.title = "Comparer deux cartes côte à côte : deux dates, deux pays ou deux régions";
  parent.append(bouton);
  bouton.addEventListener("click", () => {
    void ouvrirComparaisonDifferee(lireDepart(), () => {
      bouton.title = "Chargement impossible : vérifie ta connexion puis réessaie";
    });
  });
}
