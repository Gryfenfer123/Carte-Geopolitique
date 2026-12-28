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

/** Une capitale est déjà dessinée par la couche « Capitales » : on ne la redessine pas comme métropole (aucun doublon sur la carte). */
export const estMetropoleSeule = (v: Ville): boolean => !v.capitale;

export function villeVisible(v: Ville, zoom: number): boolean {
  if (!estMetropoleSeule(v)) return false;
  const palier = PALIERS.find(([z]) => zoom <= z);
  if (!palier) return true; // zoom rapproché : toute la liste
  return v.pop >= palier[1] || v.rangPays <= palier[2];
}

/** Rayon du point en pixels : plus gros pour les grandes villes et les zooms proches, toujours discret. */
export function rayonVille(v: Ville, zoom: number): number {
  const base = v.pop >= 10000 ? 3.6 : v.pop >= 5000 ? 3 : v.pop >= 1000 ? 2.5 : 2;
  return base + Math.max(0, Math.min(zoom, 8) - 3) * 0.3;
}

export function population(milliers: number): string {
  if (milliers >= 1000) return (milliers / 1000).toLocaleString("fr-FR", { maximumFractionDigits: 1 }) + (milliers >= 2000 ? " millions" : " million");
  return (milliers * 1000).toLocaleString("fr-FR") + " habitants";
}

const rang = (n: number) => (n === 1 ? "1re" : n + "e");

export function lignesVille(v: Ville, pays: string): [string, string][] {
  const lignes: [string, string][] = [
    ["Pays", pays],
    ["Population (2025)", population(v.pop) + " (estimation ONU)"],
    ["Ce qui est compté", "La ville au sens du « degré d'urbanisation » de l'ONU : la zone urbaine dense et continue, au-delà des limites de la commune. Ce n'est pas l'aire métropolitaine."],
    ["Statut", v.capitale ? "Capitale nationale" : "Ville (pas capitale nationale)"],
    ["Poids démographique", `${rang(v.rangMonde)} ville du monde, ${rang(v.rangPays)} du pays par la population`],
  ];
  if (v.pop2000) lignes.push(["En 2000", population(v.pop2000) + " (même définition)"]);
  return lignes;
}
