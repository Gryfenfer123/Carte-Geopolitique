// État du calque des opérations de maintien de la paix : les boutons du dossier ONU et la légende le changent.
import type { ModeOMP } from "./onuModel";

let mode: ModeOMP | null = null;
const abonnes = new Set<(m: ModeOMP | null) => void>();

export const etatOnu = (): ModeOMP | null => mode;
export function changerOnu(m: ModeOMP | null): void {
  mode = m;
  for (const f of abonnes) f(mode);
}
export function surChangementOnu(f: (m: ModeOMP | null) => void): () => void {
  abonnes.add(f);
  return () => abonnes.delete(f);
}
