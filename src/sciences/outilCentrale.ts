// « Fonctionnement d'une centrale nucléaire » (Chimie) : réglages de la mécanique commune et choix d'un circuit.
import "./sciences.css";
import { legendeGroupee, ouvrirOutil } from "../outilScientifique";
import { SCENE_CENTRALE } from "./sceneCentrale";

const GROUPES: [string, string[]][] = [
  ["Circuit primaire (rouge)", ["primaire", "cuve", "barres", "pressuriseur", "generateur", "pompe-primaire"]],
  ["Circuit secondaire (violet)", ["secondaire", "turbine", "alternateur", "condenseur", "pompe-secondaire"]],
  ["Circuit de refroidissement (vert)", ["tertiaire", "tour", "pompe-tertiaire", "source-froide"]],
  ["Électricité et sûreté", ["transformateur", "reseau", "enceinte", "fission", "barrieres"]],
];
const CHOIX = ["Les trois circuits", "Primaire", "Secondaire", "Refroidissement"];

export const ouvrirCentrale = (): Promise<void> =>
  ouvrirOutil({
    nom: "Fonctionnement d'une centrale nucléaire",
    retour: "← Chimie",
    donnees: "sciences/centrale",
    categorie: "sciences-centrale",
    scene: SCENE_CENTRALE,
    plus: "Le principe en bref",
    legende: (fiches, choisir) => legendeGroupee("Les équipements", GROUPES, fiches, choisir),
    apres: ({ scene }) => {
      const barre = document.createElement("div");
      barre.className = "bio-filtres";
      barre.setAttribute("role", "group");
      barre.setAttribute("aria-label", "Circuit mis en avant");
      const boutons = CHOIX.map((nom, i) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "btn-small sci-choix";
        b.textContent = nom;
        b.addEventListener("click", () => montrer(i));
        barre.append(b);
        return b;
      });
      const montrer = (n: number): void => {
        boutons.forEach((b, i) => b.setAttribute("aria-pressed", String(i === n)));
        for (const g of scene.querySelectorAll<SVGElement>("[data-circuit]")) g.classList.toggle("nuc-estompe", n > 0 && g.dataset.circuit !== String(n));
      };
      montrer(0);
      scene.before(barre);
    },
  });
