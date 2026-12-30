// Cours d'eau d'Europe ajoutés à ceux d'origine (scripts/fleuves/construire.py, docs/sources/carte.md).
// Chacun porte `z`, le zoom à partir duquel il apparaît, pour ne pas surcharger la vue d'ensemble.
export type Fleuve = { name: string; scalerank: number; points: [number, number][]; z?: number };

export function chargerFleuvesEurope(): Promise<Fleuve[]> {
  return fetch(import.meta.env.BASE_URL + "data/raw/FLEUVES_EUROPE.json")
    .then((r) => (r.ok ? (r.json() as Promise<Fleuve[]>) : []))
    .catch(() => []);
}

export const fleuvesVisibles = <T extends Fleuve>(liste: T[], zoom: number): T[] => liste.filter((f) => (f.z ?? 0) <= zoom);
