// Point de départ de la modification d'un encadré d'aperçu : logique pure, sans écran.
import type { SectionEd } from "./ficheEditionModel";

const norme = (t: string) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\s+/g, " ").trim();

/**
 * Les informations affichées aujourd'hui (une rubrique « Informations ») puis, dans une rubrique « À compléter »,
 * les intitulés propres au type d'élément qui n'y figurent pas encore, laissés vides. Aucune valeur n'est inventée.
 */
export function sectionsDepartEncadre(lignes: [string, string][], complements: string[]): SectionEd[] {
  const sections: SectionEd[] = [];
  if (lignes.length) sections.push({ titre: "Informations", lignes: lignes.map(([l, t]) => ({ l, t })) });
  const presents = new Set(lignes.map(([l]) => norme(l)));
  const vides = complements.filter((c) => !presents.has(norme(c)));
  if (vides.length) sections.push({ titre: "Informations complémentaires", lignes: vides.map((l) => ({ l, t: "" })) });
  return sections;
}
