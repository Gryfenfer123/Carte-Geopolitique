// Accès léger aux fiches d'éléments : le bouton « Ouvrir la fiche » ; l'écran n'est chargé qu'au premier clic.

import type { CarteFiches } from "./ficheElement";
import type { Categorie } from "./ficheElementModel";

export function boutonFicheElement(categorie: Categorie, slug: string, carte: CarteFiches): HTMLButtonElement {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "btn-primary fe-ouvrir";
  b.textContent = "Ouvrir la fiche →";
  b.addEventListener("click", () => {
    b.disabled = true;
    import("./ficheElement")
      .then((m) => m.ouvrirEcranElement(categorie, slug, carte))
      .catch((e) => {
        console.error("Fiche : chargement impossible", e);
        b.textContent = "Échec du chargement — réessayer";
      })
      .finally(() => (b.disabled = false));
  });
  return b;
}
