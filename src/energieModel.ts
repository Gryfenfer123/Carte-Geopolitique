// Couches « énergie » de la carte (demande de Martin, 2026-12-30) : logique pure, sans DOM.
// Première couche : tracés réels des gazoducs et oléoducs (GEM, CC BY 4.0), scripts/energie/pipelines.py.

export type CoucheEnergieId = "pipelines-gaz" | "pipelines-petrole" | "gnl" | "nucleaire" | "centrales-charbon" | "centrales-gaz" | "acieries" | "terminaux-charbon" | "passages";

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

export type CoucheEnergie = { id: CoucheEnergieId; nom: string; fichier: string; couleur: string; note: string; famille: string; points?: { type: string; seuils: [number, number] } };

/** Un site ponctuel (terminal, centrale, aciérie) : scripts/energie/sites.py. */
export type SiteEnergie = { k: string; n: string; ll: [number, number]; pays: string; st: Pipeline["st"]; cap: number | null; capu: string; t: string; an: string; ex: string; wiki: string };

export const COUCHES_ENERGIE: CoucheEnergie[] = [
  { id: "pipelines-gaz", nom: "Gazoducs", fichier: "pipelines-gaz.json", couleur: "#2f86e8", note: "tracés réels, GEM", famille: "Transporter" },
  { id: "pipelines-petrole", nom: "Oléoducs et NGL", fichier: "pipelines-petrole.json", couleur: "#6b4423", note: "pétrole et liquides de gaz, GEM", famille: "Transporter" },
  { id: "passages", nom: "Passages maritimes (volumes)", fichier: "passages-maritimes.json", couleur: "#0b5fa5", note: "EIA, 2024", famille: "Transporter" },
  { id: "gnl", nom: "Terminaux GNL", fichier: "gnl.json", couleur: "#13a8b8", note: "GEM", famille: "Transporter", points: { type: "Terminal de gaz naturel liquéfié", seuils: [10, 3] } },
  { id: "terminaux-charbon", nom: "Terminaux charbon", fichier: "terminaux-charbon.json", couleur: "#444b57", note: "GEM, 2024", famille: "Transporter", points: { type: "Terminal charbonnier", seuils: [30, 10] } },
  { id: "nucleaire", nom: "Centrales nucléaires", fichier: "nucleaire.json", couleur: "#d4a017", note: "GEM", famille: "Transformer et consommer", points: { type: "Centrale nucléaire", seuils: [2000, 800] } },
  { id: "centrales-charbon", nom: "Centrales à charbon", fichier: "centrales-charbon.json", couleur: "#2b2b2b", note: "GEM", famille: "Transformer et consommer", points: { type: "Centrale à charbon", seuils: [2000, 800] } },
  { id: "centrales-gaz", nom: "Centrales à gaz et pétrole", fichier: "centrales-gaz.json", couleur: "#e0662a", note: "GEM", famille: "Transformer et consommer", points: { type: "Centrale à gaz (ou à pétrole)", seuils: [2000, 800] } },
  { id: "acieries", nom: "Aciéries", fichier: "acieries.json", couleur: "#8a3ffc", note: "GEM", famille: "Transformer et consommer", points: { type: "Aciérie", seuils: [4000, 1500] } },
];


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
  // Un réseau national (des dizaines de tronçons rassemblés, ex. 29 000 km en France) n'est pas une « route » : niveau local, visible avec « Tous ».
  if (p.l.length > 40) return 3;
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
  { id: "principaux", nom: "Les plus importants", max: 1 },
  { id: "importants", nom: "+ importants", max: 2 },
  { id: "tous", nom: "Tous", max: 3 },
];

/** Épaisseur du trait selon l'importance : les grandes routes ressortent. */
export const epaisseurNiveau = (n: NiveauPipeline): number => (n === 1 ? 3 : n === 2 ? 2 : 1.2);

export const FAMILLES_ENERGIE = ["Transporter", "Transformer et consommer"];

/** Même idée que pour les pipelines : 1 = très gros site, 2 = gros, 3 = les autres (sans capacité connue = 3). */
export function niveauSite(s: SiteEnergie, seuils: [number, number]): NiveauPipeline {
  const c = s.cap ?? 0;
  return c >= seuils[0] ? 1 : c >= seuils[1] ? 2 : 3;
}
export const rayonNiveau = (n: NiveauPipeline): number => (n === 1 ? 8 : n === 2 ? 6 : 4);

/** Passage maritime stratégique avec les volumes de pétrole (millions de barils par jour) et de GNL (milliards de pieds cubes par jour) : source EIA. */
export type Passage = { n: string; ll: [number, number]; petrole: Record<string, number>; gnl: Record<string, number> | null };
export const ANNEES_PASSAGES = ["2020", "2021", "2022", "2023", "2024", "1H25"];
export const nomAnnee = (a: string): string => (a === "1H25" ? "1er semestre 2025" : a);
/** Rayon du disque : surface proportionnelle au volume (24 Mb/j ≈ 30 px). */
export const rayonPassage = (mbj: number): number => Math.max(7, 30 * Math.sqrt(mbj / 24));
