// Données Our World in Data DÉJÀ présentes dans le site (public/data/raw/OWID_*.json), chargées une seule fois
// et partagées par la petite carte du pays (chiffres en tête) et le choix des chiffres (catégories).
//
// POURQUOI un chargeur à part : avant, la carte et le panneau Indicateurs lisaient chacun le fichier de leur côté
// (deux téléchargements, deux analyses du même JSON). Ici : une promesse mémorisée, aucune donnée nouvelle.

export type OwidEntry = { v: number; y: number; n?: number }; // n : sources concordantes
export type OwidData = Record<string, Record<string, OwidEntry>>;
export type OwidIndicator = { id: string; label: string; unit: string; decimals: number; source: string; url: string; controle: string };
export type OwidCategory = { id: string; label: string; indicators: OwidIndicator[] };

function charger<T>(nom: string): Promise<T | null> {
  return fetch(import.meta.env.BASE_URL + "data/raw/" + nom)
    .then((r) => (r.ok ? (r.json() as Promise<T>) : null))
    .catch(() => null);
}

let donnees: Promise<OwidData | null> | null = null;
let categories: Promise<OwidCategory[] | null> | null = null;

export function owidData(): Promise<OwidData | null> {
  donnees ??= charger<OwidData>("OWID_DATA.json");
  return donnees;
}

export function owidCategories(): Promise<OwidCategory[] | null> {
  categories ??= charger<OwidCategory[]>("OWID_CATEGORIES.json");
  return categories;
}
