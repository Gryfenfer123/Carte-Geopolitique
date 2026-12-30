// Rubrique « Actualités » de la fiche pays (panneau de droite). Absente quand aucun lien ne concerne le pays.
import "./actualites.css";
import { lire } from "./stockage";
import { el, ligne } from "./vue";

const VISIBLES = 5;

/** À appeler à chaque ouverture de fiche pays. */
export function initActualitesFiche(): { pays: (isoA3: string) => void } {
  const racine = el("section", "card-sec actu-sec");
  racine.dataset.sec = "actualites";
  racine.hidden = true;
  const titre = el("h3", "card-sec-titre");
  titre.append(el("span", "card-sec-nom", "Actualités"));
  const corps = el("div", "card-sec-corps");
  racine.append(titre, corps);
  let tour = 0;

  return {
    pays(isoA3) {
      const mon = ++tour;
      racine.hidden = true;
      corps.replaceChildren();
      void lire(isoA3).then((liste) => {
        if (mon !== tour || !liste?.length) return;
        if (!racine.isConnected) {
          const repere = document.querySelector('#fiche-panel [data-sec="liens"]');
          if (repere) repere.before(racine);
          else document.getElementById("fiche-panel")?.append(racine);
        }
        const ul = el("ul", "actu-liste");
        ul.append(...liste.slice(0, VISIBLES).map(ligne));
        corps.append(ul);
        if (liste.length > VISIBLES) {
          const suite = el("details", "actu-suite");
          const reste = el("ul", "actu-liste");
          reste.append(...liste.slice(VISIBLES).map(ligne));
          suite.append(el("summary", "", `Voir les ${liste.length - VISIBLES} autres`), reste);
          corps.append(suite);
        }
        racine.hidden = false;
      });
    },
  };
}
