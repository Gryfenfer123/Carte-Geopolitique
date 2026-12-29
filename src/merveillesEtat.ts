// État du calque « Merveilles du monde » : affiché ou non, et quelles catégories sont cochées. Partagé entre le dossier « Merveilles du monde » (bouton « Voir sur la carte »),
// l'encadré sur la carte, les fiches et l'encyclopédie.
import { CATEGORIES_MERVEILLES } from "./merveillesModel";
import type { CatMerveille } from "./merveillesModel";

export type EtatMerveilles = { affiche: boolean; cats: Set<CatMerveille> };

const toutes = () => new Set(CATEGORIES_MERVEILLES.map((c) => c.id));
let etat: EtatMerveilles = { affiche: false, cats: toutes() };
const abonnes = new Set<(e: EtatMerveilles) => void>();

export const etatMerveilles = (): EtatMerveilles => etat;
export function changerMerveilles(partiel: Partial<EtatMerveilles>): void {
  etat = { ...etat, ...partiel };
  abonnes.forEach((f) => f(etat));
}
export const surChangementMerveilles = (f: (e: EtatMerveilles) => void): void => void abonnes.add(f);
export const toutesLesCategories = toutes;
