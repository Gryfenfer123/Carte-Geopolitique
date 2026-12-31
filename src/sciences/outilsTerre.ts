// « Structure interne de la Terre » et « Structure de l'atmosphère » : réglages de la mécanique commune.
import "./sciences.css";
import { ouvrirOutil } from "../outilScientifique";
import type { Reglage } from "../outilScientifique";
import { SCENE_TERRE } from "./sceneTerre";
import { SCENE_ATMOSPHERE } from "./sceneAtmosphere";
import { comparateurCouches } from "./comparateurCouches";

const commun = { retour: "← Sciences de la Terre" };
const OUTILS = {
  terre: {
    ...commun,
    nom: "Structure interne de la Terre",
    donnees: "sciences/terre",
    categorie: "sciences-terre",
    scene: SCENE_TERRE,
    plus: "Comment lire la coupe",
    apres: ({ scene, action }) => {
      let mecanique = false;
      const b = action("", "btn-small", () => basculer(!mecanique));
      const basculer = (vers: boolean): void => {
        mecanique = vers;
        for (const g of scene.querySelectorAll<SVGElement>("[data-mode]")) g.style.display = (g.dataset.mode === "mecanique") === vers ? "" : "none";
        b.textContent = vers ? "Voir la composition chimique" : "Voir le comportement mécanique";
      };
      basculer(false);
    },
  },
  atmosphere: {
    ...commun,
    nom: "Structure de l'atmosphère",
    donnees: "sciences/atmosphere",
    categorie: "sciences-atmosphere",
    scene: SCENE_ATMOSPHERE,
    plus: "Composition et lecture",
    apres: ({ outil }) => outil.querySelector(".bio-voile")?.before(comparateurCouches()),
  },
} satisfies Record<string, Reglage>;
export type CleTerre = keyof typeof OUTILS;

export const ouvrirTerre = (cle: CleTerre): Promise<void> => ouvrirOutil(OUTILS[cle]);
