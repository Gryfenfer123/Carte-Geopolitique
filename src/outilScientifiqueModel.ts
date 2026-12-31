// Titre, image et légende modifiés d'une fiche scientifique : rangés dans une rubrique réservée de la fiche
// enregistrée (table carte_fiches inchangée). Logique pure, sans écran.
import type { SectionEd } from "./ficheEditionModel";

export const RUBRIQUE_ENTETE = "__entete";
export type Entete = { titre?: string; image?: string; legende?: string };
const CLES = ["titre", "image", "legende"] as const;

export function separerEntete(sections: SectionEd[]): { entete: Entete; sections: SectionEd[] } {
  const entete: Entete = {};
  for (const l of sections.find((s) => s.titre === RUBRIQUE_ENTETE)?.lignes ?? []) {
    const cle = CLES.find((c) => c === l.l);
    if (cle) entete[cle] = l.t;
  }
  return { entete, sections: sections.filter((s) => s.titre !== RUBRIQUE_ENTETE) };
}

export function joindreEntete(entete: Entete, sections: SectionEd[]): SectionEd[] {
  const lignes = CLES.flatMap((c) => (entete[c] ? [{ l: c, t: entete[c]! }] : []));
  return lignes.length ? [{ titre: RUBRIQUE_ENTETE, lignes }, ...sections] : sections;
}

export const imageSure = (url: string): boolean => /^https:\/\/[^\s"'<>]+$/.test(url);
