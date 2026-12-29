/// <reference path="./preferences/global.d.ts" />
// Métropoles : quelles villes montrer selon le zoom (sans écran). Données : public/data/raw/VILLES.json (ONU, WUP 2025).

/** [nom, iso3, lon, lat, population 2025 en milliers, population 2000 (0 = absente), capitale, rang mondial, rang national] */
export type LigneVille = [string, string, number, number, number, number, number, number, number];
export type Ville = { nom: string; iso: string; lon: number; lat: number; pop: number; pop2000: number; capitale: boolean; rangMonde: number; rangPays: number };

export const lireVille = ([nom, iso, lon, lat, pop, pop2000, capitale, rangMonde, rangPays]: LigneVille): Ville =>
  ({ nom, iso, lon, lat, pop, pop2000, capitale: capitale === 1, rangMonde, rangPays });

// Par niveau de zoom : population minimale (milliers) et nombre de villes toujours gardées par pays.
const PALIERS: [zoomMax: number, popMin: number, parPays: number][] = [
  [3, 10000, 0], // monde : mégapoles
  [4, 5000, 0], // continent
  [5, 1500, 1],
  [6, 700, 3], // pays
  [7, 300, 5],
];

export function villeVisible(v: Ville, zoom: number): boolean {
  const palier = PALIERS.find(([z]) => zoom <= z);
  if (!palier) return true; // zoom rapproché : toute la liste
  return v.pop >= palier[1] || v.rangPays <= palier[2];
}

/** Rayon du point en pixels : bien visible, un peu plus gros pour les très grandes villes, toujours sous la taille d'une capitale (6). */
export function rayonVille(v: Ville, zoom: number): number {
  const base = v.pop >= 10000 ? 5.2 : v.pop >= 5000 ? 4.8 : 4.2;
  return zoom >= 7 ? base + 0.6 : base;
}

export const slugVille = (v: Ville): string => `${v.iso}-${v.lon.toFixed(2)}-${v.lat.toFixed(2)}`;

const plat = (s: string) => s.normalize("NFD").replace(/[^a-z0-9]/gi, "").toLowerCase();

/** La ville de l'ONU qui est la capitale affichée sur la carte : même nom à proximité, sinon la « capitale » ONU la plus proche.
 *  La proximité seule ne suffit pas (Kinshasa et Brazzaville se font face). */
export function villeDeLaCapitale(c: { n: string; lon: number; lat: number }, villes: Ville[]): Ville | null {
  // Micro-États enclavés ou voisins d'une capitale : ne pas leur attribuer les chiffres de celle-ci.
  if (c.n === "Cité du Vatican" || c.n === "Saint-Marin") return null;
  const ecart = (v: Ville) => Math.hypot(v.lon - c.lon, v.lat - c.lat);
  const proches = villes.filter((v) => ecart(v) < 0.45).sort((a, b) => ecart(a) - ecart(b));
  return proches.find((v) => plat(v.nom) === plat(c.n)) ?? proches.find((v) => v.capitale && ecart(v) < 0.3) ?? null;
}

export function population(milliers: number): string {
  if (milliers >= 1000) return (globalThis.atlasFormats?.nombre(milliers / 1000, { maximumFractionDigits: 1 }) ?? (milliers / 1000).toLocaleString("fr-FR", { maximumFractionDigits: 1 })) + (milliers >= 2000 ? " millions" : " million");
  return (globalThis.atlasFormats?.nombre(milliers * 1000) ?? (milliers * 1000).toLocaleString("fr-FR")) + " habitants";
}
