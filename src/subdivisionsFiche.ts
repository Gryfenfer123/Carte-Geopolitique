// Bouton(s) « Afficher les … » de la fiche pays : un par niveau de découpage (deux pour la France).
// Absent quand le pays n'a pas de découpage. Ouvrir la fiche d'un autre pays masque l'affichage précédent.
import { afficherSubdivisions, subdivisionsMontrees, surChangementSubdivisions } from "./subdivisions";
import { SUBDIVISIONS } from "./subdivisionsModel";

const ICONE = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3z"/><path d="M9 3v15M15 6v15"/></svg>';

export function initBoutonSubdivisions(): { pays: (isoA3: string, nom: string) => void } {
  let boutons: HTMLButtonElement[] = [];

  const maj = () => {
    const fichier = subdivisionsMontrees()?.fichier;
    for (const b of boutons) {
      const actif = b.dataset.fichier === fichier;
      b.querySelector(".bc-titre")!.textContent = `${actif ? "Masquer" : "Afficher"} ${b.dataset.quoi}`;
      b.querySelector(".bc-fleche")!.textContent = actif ? "×" : "→";
      b.setAttribute("aria-pressed", String(actif));
      b.classList.toggle("on", actif);
    }
  };
  surChangementSubdivisions(maj);

  return {
    /** À appeler APRÈS boutonClassement.pays() et boutonOutreMer.pays() (ces boutons se placent devant eux). */
    pays(isoA3, nom) {
      const montre = subdivisionsMontrees();
      if (montre && montre.iso3 !== isoA3) afficherSubdivisions(null);
      boutons.forEach((b) => b.remove());
      boutons = (SUBDIVISIONS[isoA3] ?? []).map((n) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "bouton-classement bouton-sub";
        b.dataset.fichier = n.fichier;
        b.dataset.quoi = n.quoi;
        b.innerHTML =
          `<span class="bc-ico" aria-hidden="true">${ICONE}</span>` +
          '<span class="bc-texte"><span class="bc-titre"></span><span class="bc-sous">Subdivisions administratives</span></span>' +
          '<span class="bc-fleche" aria-hidden="true"></span>';
        b.addEventListener("click", () =>
          afficherSubdivisions(subdivisionsMontrees()?.fichier === n.fichier ? null : { iso3: isoA3, fichier: n.fichier, pays: nom }),
        );
        return b;
      });
      const repere = document.querySelector("#fiche-panel .bouton-classement:not(.bouton-sub)") ?? document.querySelector('#fiche-panel [data-sec="liens"]');
      repere?.before(...boutons);
      maj();
    },
  };
}
