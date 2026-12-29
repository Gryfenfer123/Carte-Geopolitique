// Villes qui ont un plan détaillé. Ajouter une ville = une ligne.
// lat/lon : centre de la vue ; rayon : demi-côté (km) de la zone où l'on cherche lieux et monuments ;
// wikidata : identifiant de la commune (ou région urbaine) dont on lit le découpage dans OpenStreetMap.
export type VillePlan = { id: string; nom: string; autresNoms?: string[]; lat: number; lon: number; rayon: number; wikidata: string };

export const VILLES_PLAN: VillePlan[] = [
  { id: "paris", nom: "Paris", lat: 48.8566, lon: 2.3522, rayon: 8, wikidata: "Q90" },
  { id: "londres", nom: "Londres", autresNoms: ["London"], lat: 51.5074, lon: -0.1278, rayon: 10, wikidata: "Q23306" },
  { id: "rome", nom: "Rome", lat: 41.8955, lon: 12.4823, rayon: 9, wikidata: "Q220" },
  { id: "madrid", nom: "Madrid", lat: 40.4168, lon: -3.7038, rayon: 9, wikidata: "Q2807" },
  { id: "berlin", nom: "Berlin", lat: 52.5170, lon: 13.3889, rayon: 11, wikidata: "Q64" },
  { id: "new-york", nom: "New York", lat: 40.7306, lon: -73.9866, rayon: 12, wikidata: "Q60" },
  { id: "rio", nom: "Rio de Janeiro", lat: -22.9200, lon: -43.2100, rayon: 12, wikidata: "Q8678" },
  { id: "tokyo", nom: "Tokyo", lat: 35.6812, lon: 139.7500, rayon: 10, wikidata: "Q1490" },
  { id: "new-delhi", nom: "New Delhi", autresNoms: ["Delhi"], lat: 28.6139, lon: 77.2090, rayon: 12, wikidata: "Q1353" },
  { id: "mexico", nom: "Mexico", autresNoms: ["Mexico City", "Ciudad de México"], lat: 19.4326, lon: -99.1332, rayon: 11, wikidata: "Q1489" },
  { id: "le-caire", nom: "Le Caire", autresNoms: ["Cairo"], lat: 30.0444, lon: 31.2357, rayon: 12, wikidata: "Q85" },
  { id: "mumbai", nom: "Mumbai", autresNoms: ["Bombay"], lat: 18.9750, lon: 72.8350, rayon: 14, wikidata: "Q1156" },
  { id: "pekin", nom: "Pékin", autresNoms: ["Beijing"], lat: 39.9075, lon: 116.3972, rayon: 12, wikidata: "Q956" },
  { id: "moscou", nom: "Moscou", autresNoms: ["Moscow"], lat: 55.7520, lon: 37.6175, rayon: 11, wikidata: "Q649" },
  { id: "los-angeles", nom: "Los Angeles", autresNoms: ["Los Angeles-Long Beach-Santa Ana"], lat: 34.0522, lon: -118.2437, rayon: 16, wikidata: "Q65" },
  { id: "istanbul", nom: "Istanbul", autresNoms: ["İstanbul"], lat: 41.0136, lon: 28.9550, rayon: 12, wikidata: "Q406" },
  { id: "sao-paulo", nom: "São Paulo", lat: -23.5505, lon: -46.6333, rayon: 12, wikidata: "Q174" },
  { id: "calcutta", nom: "Calcutta", autresNoms: ["Kolkata"], lat: 22.5626, lon: 88.3630, rayon: 10, wikidata: "Q1348" },
  { id: "lagos", nom: "Lagos", lat: 6.4550, lon: 3.3900, rayon: 14, wikidata: "Q8673" },
  { id: "shanghai", nom: "Shanghai", lat: 31.2304, lon: 121.4737, rayon: 12, wikidata: "Q8686" },
];

const plat = (s: string) => s.normalize("NFD").replace(/[^a-z0-9]/gi, "").toLowerCase();

/** Le plan qui correspond à un point de la carte : même nom (ou alias) et à moins d'environ 60 km. */
export function planPour(nom: string, lon: number, lat: number): VillePlan | null {
  const n = plat(nom);
  return VILLES_PLAN.find((v) => [v.nom, ...(v.autresNoms ?? [])].some((x) => plat(x) === n) && Math.hypot(v.lon - lon, v.lat - lat) < 0.6) ?? null;
}
