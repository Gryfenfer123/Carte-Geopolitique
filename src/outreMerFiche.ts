// Bouton « Afficher les territoires d'outre-mer » de la fiche pays (panneau latéral droit). Remplace la case de la légende.
// Il n'existe QUE si le pays a des territoires rattachés (liste dans outreMerModel.ts) ; sinon il est absent (pas désactivé).
// Cliqué, il montre sur la carte les seuls territoires de CE pays ; recliqué, il les masque. Quand une autre fiche s'ouvre,
// l'affichage suit : territoires du nouveau pays s'il en a, sinon masqués.
import { afficherOutreMer, outreMerMontre, surChangementOutreMer } from "./outreMer";
import { etatDuPays } from "./outreMerModel";

export function creerBoutonOutreMer(): { el: HTMLButtonElement; pour: (isoA3: string) => void } {
  const el = document.createElement("button");
  el.type = "button";
  el.className = "card-om";
  el.hidden = true;
  let etat: string | null = null;

  const maj = () => {
    const actif = !!etat && outreMerMontre() === etat;
    el.textContent = actif ? "Masquer les territoires d’outre-mer" : "Afficher les territoires d’outre-mer";
    el.setAttribute("aria-pressed", String(actif));
    el.classList.toggle("on", actif);
  };
  el.addEventListener("click", () => {
    if (etat) afficherOutreMer(outreMerMontre() === etat ? null : etat);
  });
  surChangementOutreMer(maj);

  return {
    el,
    pour(isoA3) {
      etat = etatDuPays(isoA3);
      el.hidden = !etat;
      // L'affichage suit la fiche ouverte : même pays → inchangé ; autre pays → ses territoires (ou rien).
      if (outreMerMontre() && outreMerMontre() !== etat) afficherOutreMer(etat);
      maj();
    },
  };
}
