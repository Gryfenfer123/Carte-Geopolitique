// Bouton « Afficher les zones économiques exclusives » de la fiche pays ; absent si l'État n'en a pas dans les données.
import { afficherZee, etatsAvecZee, masquerZee, surChangementZee, zeeMontree } from "./zee";

const ICONE = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9c2-2 4-2 6 0s4 2 6 0 4-2 6 0M3 15c2-2 4-2 6 0s4 2 6 0 4-2 6 0"/></svg>';

export function initBoutonZee(): { pays: (isoA3: string, nom: string) => void } {
  const el = document.createElement("button");
  el.type = "button";
  el.className = "bouton-classement bouton-zee";
  el.hidden = true;
  el.innerHTML =
    `<span class="bc-ico" aria-hidden="true">${ICONE}</span>` +
    '<span class="bc-texte"><span class="bc-titre"></span><span class="bc-sous">Espaces maritimes de ce pays</span></span>' +
    '<span class="bc-fleche" aria-hidden="true"></span>';
  let courant: { iso3: string; pays: string } | null = null;

  const maj = () => {
    const actif = !!courant && zeeMontree(courant.iso3); // ne concerne que le pays de cette fiche
    el.querySelector(".bc-titre")!.textContent = actif ? "Masquer les zones économiques exclusives" : "Afficher les zones économiques exclusives";
    el.querySelector(".bc-fleche")!.textContent = actif ? "×" : "→";
    el.setAttribute("aria-pressed", String(actif));
    el.classList.toggle("on", actif);
  };
  el.addEventListener("click", () => {
    if (courant) zeeMontree(courant.iso3) ? masquerZee(courant.iso3) : afficherZee(courant);
  });
  surChangementZee(maj);

  return {
    /** À appeler après les boutons classement, outre-mer et subdivisions. */
    pays(isoA3, nom) {
      courant = { iso3: isoA3, pays: nom };
      el.hidden = true;
      // Les ZEE déjà affichées (d'autres pays) restent à l'écran : ouvrir une fiche n'en retire aucune.
      const repere =
        document.querySelector("#fiche-panel .bouton-classement:not(.bouton-sub):not(.bouton-om):not(.bouton-zee)") ??
        document.querySelector('#fiche-panel [data-sec="liens"]');
      repere?.before(el);
      maj();
      void etatsAvecZee().then((s) => {
        if (courant?.iso3 === isoA3) el.hidden = !s.has(isoA3);
      }, (e) => console.error("ZEE : liste indisponible", e));
    },
  };
}
