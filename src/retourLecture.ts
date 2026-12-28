// Bouton « Retour à la lecture » : après un clic sur un lien interne d'un texte (fiche, frise, arbre, hémicycle…), ramène EXACTEMENT
// au texte de départ (même dossier, même page, même fiche, même défilement). Plusieurs liens à la suite = plusieurs retours, un par un.
// Le fonctionnement des liens n'est pas modifié : on écoute seulement l'événement « atlas:avant-lien » envoyé par le dossier juste avant.
// Pile : retourLectureModel.ts (pure, testée). Aucune donnée, rien d'enregistré : la pile vit le temps de la visite.

import { depiler, empiler, libelleRetour, type Reprise } from "./retourLectureModel";
import type { ReprisePage } from "./dossier";

type Acces = { appliquer: (page: ReprisePage) => Promise<void> };

/** Couches qui peuvent se trouver au-dessus du texte d'origine après un lien ; on les referme par leur propre bouton. */
const COUCHES: [ouvert: string, fermer: string][] = [
  ["genealogy-view", "genealogy-back"],
  ["timeline-view", "timeline-back"],
  ["fiche-element-view", "fiche-element-close"],
  ["fiche-etat-view", "fiche-etat-close"],
  ["comparaison-view", "comparaison-close"],
];

export function initRetourLecture(acces: Acces): void {
  let pile: Reprise<ReprisePage>[] = [];
  let occupe = false;
  const bouton = document.createElement("div");
  bouton.id = "retour-lecture";
  bouton.hidden = true;
  bouton.innerHTML =
    '<button type="button" class="rl-retour"><span class="rl-fleche" aria-hidden="true">←</span><span class="rl-textes"><span class="rl-titre"></span><span class="rl-detail"></span></span></button>' +
    '<button type="button" class="rl-oublier" aria-label="Oublier le retour à la lecture" title="Oublier ce retour">×</button>';
  document.body.appendChild(bouton);
  const principal = bouton.querySelector<HTMLButtonElement>(".rl-retour")!;

  const afficher = () => {
    const l = libelleRetour(pile);
    bouton.hidden = pile.length === 0;
    bouton.querySelector(".rl-titre")!.textContent = l.principal;
    bouton.querySelector(".rl-detail")!.textContent = l.detail;
  };

  document.addEventListener("atlas:avant-lien", (e) => {
    pile = empiler(pile, (e as CustomEvent<Reprise<ReprisePage>>).detail);
    afficher();
  });

  principal.addEventListener("click", async () => {
    if (occupe) return;
    const r = depiler(pile);
    if (!r.reprise) return;
    occupe = true;
    pile = r.pile;
    afficher();
    try {
      for (const [ouvert, fermer] of COUCHES) {
        if (document.getElementById(ouvert)?.classList.contains("open")) document.getElementById(fermer)?.click();
      }
      await acces.appliquer(r.reprise.donnees);
    } finally {
      occupe = false;
    }
  });
  bouton.querySelector(".rl-oublier")!.addEventListener("click", () => {
    pile = [];
    afficher();
  });
}
