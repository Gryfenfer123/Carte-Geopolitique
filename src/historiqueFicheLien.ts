// ---------------------------------------------------------------------------
// Ouverture à la demande de la fiche d'un État (historiqueFiche.ts) : son code n'est téléchargé qu'au premier clic, comme celui de la
// comparaison. Ce petit fichier est le seul point de contact avec les deux cartes qui proposent la fiche (carte historique et
// comparaison) : chacune ne fait qu'une ligne d'appel.
// ---------------------------------------------------------------------------

import { uneSeuleFois } from "./chargementDiffere";
import type { ActionsFiche, DemandeFiche } from "./historiqueFiche";

const charger = uneSeuleFois(
  () => import("./historiqueFiche"),
  () => {
    /* l'appelant dit à la personne que le chargement a échoué (voir surEchec) */
  },
);

/** Ouvre la fiche. `surEchec` est appelé si son code n'a pas pu être téléchargé (connexion) ; un nouvel appel réessaie. */
export async function ouvrirFicheDifferee(demande: DemandeFiche, actions: ActionsFiche, surEchec?: () => void): Promise<void> {
  let module: typeof import("./historiqueFiche");
  try {
    module = await charger();
  } catch {
    surEchec?.();
    return;
  }
  void module.ouvrirFiche(demande, actions);
}

/** Le bouton « Fiche de l'État → » posé sur la petite carte d'information d'un territoire cliqué. */
export function boutonFiche(demande: DemandeFiche, actions: ActionsFiche): HTMLButtonElement {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "btn-small historique-fiche-bouton";
  b.textContent = "Fiche de l'État →";
  b.title = "Ouvre la fiche de cet État : existence, superficie, lignée de couleurs et sources";
  b.addEventListener("click", () => {
    b.title = "Ouvre la fiche de cet État : existence, superficie, lignée de couleurs et sources";
    void ouvrirFicheDifferee(demande, actions, () => {
      b.title = "Chargement impossible : vérifie ta connexion puis réessaie";
    });
  });
  return b;
}
