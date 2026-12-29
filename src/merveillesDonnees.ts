import type { Merveille } from "./merveillesModel";

let chargement: Promise<Merveille[]> | null = null;
export let merveilles: Merveille[] = [];

export function chargerMerveilles(): Promise<Merveille[]> {
  chargement ??= fetch(import.meta.env.BASE_URL + "data/raw/MERVEILLES.json").then(async (r) => {
    if (!r.ok) throw new Error("HTTP " + r.status);
    return (merveilles = (await r.json()) as Merveille[]);
  });
  chargement.catch(() => (chargement = null));
  return chargement;
}
