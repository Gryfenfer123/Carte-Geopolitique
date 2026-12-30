// Chargement unique des 118 éléments (public/data/chimie/elements.json, généré par scripts/chimie/generer.py).
import type { ElementChimie } from "./chimieModel";

let promesse: Promise<ElementChimie[]> | null = null;
export function chargerElements(): Promise<ElementChimie[]> {
  promesse ??= fetch(import.meta.env.BASE_URL + "data/chimie/elements.json")
    .then((r) => {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.json() as Promise<{ elements: ElementChimie[] }>;
    })
    .then((j) => j.elements)
    .catch((e) => {
      promesse = null; // on pourra réessayer
      throw e;
    });
  return promesse;
}
