// Bouton « Afficher les territoires d'outre-mer » de la fiche pays (panneau latéral droit), juste au-dessus de « Classement et évolution »
// dont il reprend le style (classes bouton-classement, boutonClassement.css). Remplace la case de la légende.
// Il n'existe QUE si le pays a des territoires rattachés (liste dans outreMerModel.ts) ; sinon il est absent (pas désactivé).
// Cliqué, il montre sur la carte les seuls territoires de CE pays ; recliqué, il les masque. Quand une autre fiche s'ouvre,
// l'affichage suit : territoires du nouveau pays s'il en a, sinon masqués.
import { afficherOutreMer, outreMerMontre, surChangementOutreMer } from "./outreMer";
import { etatDuPays } from "./outreMerModel";

const ICONE = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.7 5.6 3.7 9s-1.2 6.4-3.7 9c-2.5-2.6-3.7-5.6-3.7-9S9.5 5.6 12 3z"/></svg>';

/** À appeler à chaque ouverture de fiche, APRÈS boutonClassement.pays() (le bouton se place devant lui). */
export function initBoutonOutreMer(): { pays: (isoA3: string) => void } {
  const el = document.createElement("button");
  el.type = "button";
  el.className = "bouton-classement bouton-om";
  el.hidden = true;
  el.innerHTML =
    `<span class="bc-ico" aria-hidden="true">${ICONE}</span>` +
    '<span class="bc-texte"><span class="bc-titre"></span><span class="bc-sous">Territoires rattachés à ce pays</span></span>' +
    '<span class="bc-fleche" aria-hidden="true"></span>';
  const titre = el.querySelector(".bc-titre")!;
  const fleche = el.querySelector(".bc-fleche")!;
  let etat: string | null = null;

  const maj = () => {
    const actif = !!etat && outreMerMontre() === etat;
    titre.textContent = actif ? "Masquer les territoires d’outre-mer" : "Afficher les territoires d’outre-mer";
    fleche.textContent = actif ? "×" : "→";
    el.setAttribute("aria-pressed", String(actif));
    el.classList.toggle("on", actif);
  };
  el.addEventListener("click", () => {
    if (etat) afficherOutreMer(outreMerMontre() === etat ? null : etat);
  });
  surChangementOutreMer(maj);

  return {
    pays(isoA3) {
      etat = etatDuPays(isoA3);
      el.hidden = !etat;
      const suivant = document.querySelector("#fiche-panel .bouton-classement:not(.bouton-om):not(.bouton-sub):not(.bouton-zee)");
      if (suivant && suivant.previousElementSibling !== el) suivant.before(el);
      else if (!suivant && !el.isConnected) document.querySelector('#fiche-panel [data-sec="liens"]')?.before(el);
      // L'affichage suit la fiche ouverte : même pays → inchangé ; autre pays → ses territoires (ou rien).
      if (outreMerMontre() && outreMerMontre() !== etat) afficherOutreMer(etat);
      maj();
    },
  };
}
