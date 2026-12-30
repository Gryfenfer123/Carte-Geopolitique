// Couches « énergie » de la carte (demande de Martin, 2026-12-30) : logique pure, sans DOM.
// Première couche : tracés réels des gazoducs et oléoducs (GEM, CC BY 4.0), scripts/energie/pipelines.py.

export type CoucheEnergieId = "pipelines-gaz" | "pipelines-petrole";

export type Pipeline = {
  k: string;
  n: string;
  seg: string;
  st: "en service" | "en construction" | "projet" | "à l'arrêt" | "sous cocon";
  fuel: "gaz" | "petrole" | "ngl";
  pays: string[];
  km: number | null;
  /** Gaz : milliards de m³ par an ; pétrole et NGL : barils équivalent pétrole par jour. */
  cap: number | null;
  diam: string;
  an: string;
  ex: string;
  de: string;
  vers: string;
  wiki: string;
  /** Tracé : une ou plusieurs lignes de points [longitude, latitude]. */
  l: [number, number][][];
};

export type CoucheEnergie = { id: CoucheEnergieId; nom: string; fichier: string; couleur: string; note: string };

export const COUCHES_ENERGIE: CoucheEnergie[] = [
  { id: "pipelines-gaz", nom: "Gazoducs", fichier: "pipelines-gaz.json", couleur: "#2f86e8", note: "tracés réels, GEM" },
  { id: "pipelines-petrole", nom: "Oléoducs et NGL", fichier: "pipelines-petrole.json", couleur: "#6b4423", note: "pétrole et liquides de gaz, GEM" },
];

export const FAMILLE_TRANSPORT = "Transporter";

/** Trait selon le statut : plein = en service ; tirets = en construction ; pointillés = projet ; pâle = à l'arrêt. */
export function styleStatut(st: Pipeline["st"]): { dashArray?: string; opacity: number; weight: number } {
  if (st === "en service") return { opacity: 0.85, weight: 2 };
  if (st === "en construction") return { dashArray: "7 5", opacity: 0.9, weight: 2.4 };
  if (st === "projet") return { dashArray: "2 6", opacity: 0.8, weight: 2.4 };
  return { opacity: 0.4, weight: 1.8 };
}

export const nomPipeline = (p: Pipeline): string => (p.seg && !/^\d+$/.test(p.seg) && p.seg !== "Main Line" ? `${p.n} (${p.seg})` : p.n);

export function capaciteTexte(p: Pipeline): string | null {
  if (p.cap == null) return null;
  return p.fuel === "gaz" ? `${p.cap} milliards de m³ par an` : `${Math.round(p.cap).toLocaleString("fr-FR")} barils équivalent pétrole par jour`;
}

/** Importance d'un ouvrage : 1 = grande route (traverse des frontières, ou très long, ou très gros débit), 2 = important, 3 = local. */
export type NiveauPipeline = 1 | 2 | 3;
export function niveauPipeline(p: Pipeline): NiveauPipeline {
  const km = p.km ?? 0;
  const gros = p.cap != null && (p.fuel === "gaz" ? p.cap >= 20 : p.cap >= 200000);
  const moyen = p.cap != null && (p.fuel === "gaz" ? p.cap >= 8 : p.cap >= 80000);
  const international = new Set(p.pays).size > 1;
  if (km >= 1000 || gros || (international && km >= 150)) return 1;
  if (km >= 300 || moyen || international) return 2;
  return 3;
}

export type ChoixNiveau = "principaux" | "importants" | "tous";
export const CHOIX_NIVEAU: { id: ChoixNiveau; nom: string; max: NiveauPipeline }[] = [
  { id: "principaux", nom: "Grandes routes", max: 1 },
  { id: "importants", nom: "+ importants", max: 2 },
  { id: "tous", nom: "Tous", max: 3 },
];

/** Épaisseur du trait selon l'importance : les grandes routes ressortent. */
export const epaisseurNiveau = (n: NiveauPipeline): number => (n === 1 ? 3 : n === 2 ? 2 : 1.2);
