// État commun des deux calques UNESCO de la carte (patrimoine mondial ; patrimoine culturel immatériel).
// Les boutons du dossier UNESCO, les fiches (« Voir sur la carte ») et la légende changent cet état ; les calques s'y abonnent.
import type { ModeBiens, ModePCI } from "./unescoModel";

export type EtatUnesco = { biens: ModeBiens | null; pci: ModePCI | null };
let etat: EtatUnesco = { biens: null, pci: null };
const abonnes = new Set<(e: EtatUnesco) => void>();

export const etatUnesco = (): EtatUnesco => etat;
export function changerUnesco(partiel: Partial<EtatUnesco>): void {
  etat = { ...etat, ...partiel };
  for (const f of abonnes) f(etat);
}
export function surChangementUnesco(f: (e: EtatUnesco) => void): () => void {
  abonnes.add(f);
  return () => abonnes.delete(f);
}
