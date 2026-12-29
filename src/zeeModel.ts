// Zones économiques exclusives : types, couleurs et libellés. Sans DOM. Données : Marine Regions (voir docs/sources/carte.md).
export type TypeZone = "zee" | "chevauchement" | "commune";
export type Statut = "accord" | "arret" | "200" | "unilaterale" | "mediane" | "commune" | "raccord" | "litige";

export type Zone = { genre: "zone"; type: TypeZone; id: number; nom: string; territoire: string | null; etats: string[]; surface: number | null; point: [number, number] };
export type Limite = { genre: "limite"; statut: Statut; nom: string; document: string | null; date: string | null };

export const TYPES: Record<TypeZone, string> = {
  zee: "Zone économique exclusive",
  chevauchement: "Zone revendiquée par plusieurs États",
  commune: "Zone gérée en commun",
};

type Style = { libelle: string; couleur: string; pointille?: string; epaisseur: number };
const ETABLIE = "#7fe0d0";
export const STATUTS: Record<Statut, Style> = {
  accord: { libelle: "Limite fixée par un traité", couleur: ETABLIE, epaisseur: 2 },
  arret: { libelle: "Limite fixée par une décision de justice ou d'arbitrage", couleur: ETABLIE, epaisseur: 2 },
  "200": { libelle: "Limite extérieure des 200 milles marins", couleur: ETABLIE, epaisseur: 1 },
  raccord: { libelle: "Raccord technique entre deux limites", couleur: ETABLIE, epaisseur: 1 },
  commune: { libelle: "Limite d'une zone gérée en commun", couleur: "#c6a4ff", epaisseur: 2 },
  unilaterale: { libelle: "Limite fixée par un seul État, non contestée", couleur: "#ffffff", pointille: "10 4", epaisseur: 1.5 },
  mediane: { libelle: "Ligne médiane, sans accord : limite à déterminer", couleur: "#ffd166", pointille: "2 6", epaisseur: 2 },
  litige: { libelle: "Limite contestée ou non réglée", couleur: "#ff6b5e", pointille: "7 5", epaisseur: 2.4 },
};

/** « Overlapping claim Western Sahara: … » → nom lisible en français, à partir des seuls champs de la source. */
export function nomZone(z: Zone, traduire: (nomAnglais: string) => string): string {
  const lieu = z.territoire ? " : " + traduire(z.territoire) : "";
  if (z.type === "chevauchement") return TYPES.chevauchement + lieu;
  if (z.type === "commune") return TYPES.commune;
  return "ZEE" + lieu;
}

/** Intitulés proposés (vides) quand on modifie l'encadré d'une ZEE : à remplir, jamais préremplis. */
export const COMPLEMENTS_ZEE = ["Délimitation maritime", "Statut juridique", "Accords éventuels", "Contestations", "Sources"];
