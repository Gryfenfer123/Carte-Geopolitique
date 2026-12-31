// Lecteur d'une animation : temps successifs, pause, reprise, retour au début.
import { el, bouton } from "./fenetre";
import { SCENES } from "./animations";

export type Animation = { cle: string; titre: string; vegetale?: boolean; temps: string[]; s: number[] };
const DUREE = 4500;

export function lecteur(a: Animation, enPause: boolean): { elements: Node[]; arreter: () => void } {
  const dessin = el("div", "cel-anim");
  dessin.innerHTML = SCENES[a.cle] ?? ""; // dessin constant du code
  const liste = el("ol", "cel-temps");
  let courant = 0;
  let pause = enPause;
  const montrer = (i: number): void => {
    courant = i;
    for (const g of dessin.querySelectorAll<SVGElement>("[data-temps]")) g.toggleAttribute("hidden", Number(g.dataset.temps) !== i);
    [...liste.children].forEach((li, n) => li.classList.toggle("cel-actif", n === i));
  };
  let minuteur = 0;
  const relancer = (): void => {
    window.clearInterval(minuteur);
    if (!pause) minuteur = window.setInterval(() => montrer((courant + 1) % a.temps.length), DUREE);
  };
  const marche = bouton("", "btn-small", () => regler(!pause));
  const regler = (arret: boolean): void => {
    pause = arret;
    dessin.classList.toggle("bio-pause", pause);
    marche.textContent = pause ? "Reprendre l'animation" : "Mettre en pause";
    relancer();
  };
  a.temps.forEach((texte, i) => {
    const li = el("li", "");
    li.append(bouton(texte, "", () => (montrer(i), regler(true))));
    liste.append(li);
  });
  const actions = el("div", "cel-actions");
  actions.append(marche, bouton("Recommencer", "btn-small", () => (montrer(0), regler(false))));
  montrer(0);
  regler(enPause);
  return {
    elements: [dessin, actions, liste, el("p", "cel-note", "Schéma très simplifié : les tailles, les quantités et les étapes intermédiaires ne sont pas représentées.")],
    arreter: () => window.clearInterval(minuteur),
  };
}
