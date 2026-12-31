// Outils « cycle de l'eau » et « cycle du carbone » : réglages de la mécanique commune (src/outilScientifique.ts).
// Textes d'origine : public/data/biologie/cycle-*.json (sources dans le même fichier).
import { ouvrirOutil } from "../outilScientifique";
import type { Reglage } from "../outilScientifique";
import { SCENE_EAU } from "./scene";
import { CATEGORIES_CARBONE, RESERVOIRS_CARBONE, SCENE_CARBONE } from "./sceneCarbone";
import { brancherFiltres } from "./filtres";
import { legendeCarbone, legendeEau } from "./legende";

const commun = { retour: "← Biologie" };
const OUTILS = {
  eau: { ...commun, nom: "Le cycle de l'eau", donnees: "biologie/cycle-eau", categorie: "biologie-eau", scene: SCENE_EAU, plus: "L'essentiel sur l'eau", legende: legendeEau },
  carbone: {
    ...commun,
    nom: "Le cycle du carbone",
    donnees: "biologie/cycle-carbone",
    categorie: "biologie-carbone",
    scene: SCENE_CARBONE,
    plus: "Approfondir",
    legende: legendeCarbone,
    apres: ({ scene }) => scene.before(brancherFiltres(scene, CATEGORIES_CARBONE, RESERVOIRS_CARBONE)),
  },
} satisfies Record<string, Reglage>;
export type CleOutil = keyof typeof OUTILS;

export const ouvrirSchema = (cle: CleOutil): Promise<void> => ouvrirOutil(OUTILS[cle]);
