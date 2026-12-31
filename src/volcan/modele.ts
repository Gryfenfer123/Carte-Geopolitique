// Volcan : organisation des fiches (groupes, liens, ordre) et déroulé de l'animation. Logique pure, sans écran.

export const VUES = {
  schema: "Le schéma",
  animation: "L'animation",
  types: "Types de volcans",
  eruptions: "Types d'éruptions",
  dangers: "Phénomènes et dangers",
  essentiel: "L'essentiel sur les volcans",
} as const;
export type Vue = keyof typeof VUES;

/** Légende du schéma : groupe, puis fiches avec la couleur et le symbole employés sur le dessin. */
export type Symbole = "aplat" | "trait" | "points";
export const LEGENDE: [string, [cle: string, couleur: string, symbole: Symbole][]][] = [
  ["Relief", [["edifice", "#8a5a3c", "trait"], ["cone", "#a9825a", "aplat"], ["cratere", "#5a2f24", "aplat"], ["cheminee2", "#7a4a3a", "aplat"]]],
  ["Structures internes", [["conduit", "#ff7a1a", "trait"], ["cheminee", "#ffb02e", "trait"], ["conduits2", "#e8552b", "trait"], ["chambre", "#f0431f", "aplat"], ["reservoirs", "#b8432e", "aplat"], ["fissures", "#d9301a", "trait"], ["roches", "#8f8a86", "aplat"]]],
  ["Matériaux volcaniques", [["couches", "#d9c39a", "aplat"], ["coulee", "#ff5a1f", "trait"], ["dome", "#6b4a4a", "aplat"], ["cendres", "#9a9691", "points"], ["depots", "#77706a", "points"]]],
  ["Phénomènes éruptifs", [["panache", "#7d7a80", "aplat"], ["projections", "#ff9d2e", "points"], ["gaz", "#cfd9dc", "aplat"]]],
];

export const TYPES = ["type-bouclier", "type-strato", "type-scories", "type-dome", "type-fissural"];
export const ERUPTIONS = ["er-effusive", "er-explosive", "er-strombolienne", "er-vulcanienne", "er-plinienne", "er-phreatique", "er-phreatomagmatique"];
export const DANGERS = ["d-coulees", "d-cendres", "d-pyro", "d-lahars", "d-gaz", "d-glissements", "d-tsunamis"];
export const ESSENTIEL = ["e-magma", "e-lave", "e-pourquoi", "e-formation", "e-plaques", "e-sousmarins", "e-pointchaud", "e-surveillance", "e-volcanologie", "e-principaux"];
export const STRUCTURES = LEGENDE.flatMap(([, l]) => l.map(([cle]) => cle));

const SUITES = [STRUCTURES, TYPES, ERUPTIONS, DANGERS, ESSENTIEL];
/** Fiches précédente et suivante dans la même partie (on revient au début après la dernière). */
export function voisines(cle: string): [string, string] | null {
  const suite = SUITES.find((s) => s.includes(cle));
  if (!suite) return null;
  const i = suite.indexOf(cle);
  return [suite[(i - 1 + suite.length) % suite.length], suite[(i + 1) % suite.length]];
}

export const LIENS: Record<string, string[]> = {
  edifice: ["cone", "couches", "e-formation"],
  cone: ["couches", "cratere", "type-strato", "type-scories"],
  cratere: ["cheminee", "conduit", "dome"],
  cheminee2: ["conduits2", "type-scories", "coulee"],
  conduit: ["chambre", "cheminee", "cratere", "er-vulcanienne"],
  cheminee: ["conduit", "cratere"],
  conduits2: ["conduit", "fissures", "cheminee2"],
  chambre: ["reservoirs", "conduit", "e-magma"],
  reservoirs: ["chambre", "e-plaques"],
  fissures: ["type-fissural", "conduits2", "coulee"],
  roches: ["gaz", "d-glissements", "er-phreatique"],
  couches: ["cone", "cendres", "coulee"],
  coulee: ["d-coulees", "er-effusive", "e-lave"],
  dome: ["type-dome", "d-pyro"],
  cendres: ["panache", "d-cendres", "depots"],
  depots: ["cendres", "projections", "d-pyro"],
  panache: ["er-plinienne", "cendres", "gaz"],
  projections: ["er-strombolienne", "depots"],
  gaz: ["d-gaz", "e-surveillance"],
  "type-bouclier": ["er-effusive", "e-pointchaud"],
  "type-strato": ["er-explosive", "couches", "e-plaques"],
  "type-scories": ["er-strombolienne", "cheminee2"],
  "type-dome": ["dome", "d-pyro"],
  "type-fissural": ["fissures", "er-effusive", "d-gaz"],
  "er-effusive": ["coulee", "type-bouclier", "type-fissural"],
  "er-explosive": ["panache", "d-pyro", "d-cendres"],
  "er-strombolienne": ["projections", "type-scories"],
  "er-vulcanienne": ["conduit", "dome"],
  "er-plinienne": ["panache", "d-pyro", "d-cendres"],
  "er-phreatique": ["er-phreatomagmatique", "roches"],
  "er-phreatomagmatique": ["er-phreatique", "cratere", "e-sousmarins"],
  "d-coulees": ["coulee", "er-effusive"],
  "d-cendres": ["cendres", "panache"],
  "d-pyro": ["dome", "er-plinienne", "depots"],
  "d-lahars": ["cendres", "type-strato"],
  "d-gaz": ["gaz", "e-surveillance"],
  "d-glissements": ["d-tsunamis", "d-lahars", "roches"],
  "d-tsunamis": ["d-glissements", "e-sousmarins"],
  "e-magma": ["chambre", "e-lave", "e-plaques"],
  "e-lave": ["coulee", "e-magma"],
  "e-pourquoi": ["conduit", "er-explosive", "er-effusive"],
  "e-formation": ["cone", "couches", "type-strato"],
  "e-plaques": ["e-pointchaud", "e-sousmarins", "type-strato"],
  "e-sousmarins": ["e-plaques", "er-phreatomagmatique", "d-tsunamis"],
  "e-pointchaud": ["e-plaques", "type-bouclier"],
  "e-surveillance": ["gaz", "e-volcanologie"],
  "e-volcanologie": ["e-surveillance", "couches"],
  "e-principaux": ["type-bouclier", "type-strato", "e-plaques"],
};

/** Fiches de volcans déjà présentes dans l'atlas : sites du patrimoine mondial (numéro UNESCO). */
const LIEUX = {
  etna: [1427, "Mont Etna"],
  eoliennes: [908, "Îles Éoliennes (Stromboli)"],
  hawai: [409, "Volcans d'Hawaï"],
  reunion: [1317, "Pitons, cirques et remparts de La Réunion"],
  pelee: [1657, "Montagne Pelée"],
  fuji: [1418, "Mont Fuji"],
  surtsey: [1267, "Surtsey"],
  kamtchatka: [765, "Volcans du Kamchatka"],
  teide: [1258, "Parc national de Teide"],
} as const satisfies Record<string, readonly [number, string]>;
const PAR_FICHE: Record<string, (keyof typeof LIEUX)[]> = {
  "e-principaux": ["hawai", "etna", "eoliennes", "fuji", "kamtchatka", "teide", "reunion", "pelee"],
  "type-bouclier": ["hawai", "reunion"],
  "type-strato": ["etna", "fuji", "pelee", "kamtchatka"],
  "type-dome": ["pelee"],
  "er-strombolienne": ["eoliennes", "etna"],
  "er-explosive": ["pelee"],
  "er-effusive": ["hawai", "reunion"],
  "er-phreatomagmatique": ["surtsey"],
  "d-pyro": ["pelee"],
  "e-sousmarins": ["surtsey"],
  "e-pointchaud": ["hawai", "reunion"],
  "e-plaques": ["kamtchatka", "fuji"],
};
export const lieux = (cle: string): (readonly [number, string])[] => (PAR_FICHE[cle] ?? []).map((l) => LIEUX[l]);

// --- Animation : l'image ne dépend que du temps, on peut donc aller à n'importe quelle étape. ---
export const DUREE_ETAPE = 6; // secondes
export const ETAPES = 6;
export const DUREE = DUREE_ETAPE * ETAPES;
export type Scenario = "composite" | "bouclier";
const borne = (x: number): number => Math.min(1, Math.max(0, x));
const doux = (x: number): number => borne(x) ** 2 * (3 - 2 * borne(x));

export type Couche = { lave: boolean; de: number; a: number; debut: number; fin: number };
/** Couches de la plus ancienne à la plus récente : taille (0 à 1) avant et après, début et fin en secondes. */
export function couches(s: Scenario): Couche[] {
  const lave = s === "composite" ? [false, true, false, true, false, true, false] : Array<boolean>(7).fill(true);
  const temps = [12, 17.5, 20.5, 24, 25.5, 27, 28.5, 30];
  const tailles = [0, 0.34, 0.5, 0.62, 0.73, 0.83, 0.92, 1];
  return lave.map((l, i) => ({ lave: l, de: tailles[i], a: tailles[i + 1], debut: temps[i], fin: temps[i + 1] }));
}

export type Etat = {
  etape: number;
  reservoir: number;
  montee: number;
  tailles: number[];
  /** Éruption en cours : coulée (0 à 1), panache (0 à 1). */
  coulee: number;
  panache: number;
  effondrement: number;
  repos: number;
};
export function etat(s: Scenario, t: number): Etat {
  const liste = couches(s);
  const active = liste.find((c) => t >= c.debut && t < c.fin);
  const avance = active ? borne((t - active.debut) / (active.fin - active.debut)) : 0;
  const fort = Math.sin(Math.PI * borne(avance)) ** 0.5;
  const effondre = doux((t - 31) / 2.5);
  const souffle = t >= 30.5 && t < 34 ? Math.sin((Math.PI * (t - 30.5)) / 3.5) : 0;
  return {
    etape: Math.min(ETAPES - 1, Math.floor(t / DUREE_ETAPE)),
    reservoir: 0.35 + 0.65 * doux(t / 5.5) - 0.35 * effondre,
    montee: doux((t - 6) / 5.5),
    tailles: liste.map((c) => (t < c.debut ? 0 : c.de + (c.a - c.de) * doux((t - c.debut) / (c.fin - c.debut)))),
    coulee: active?.lave ? fort : 0,
    panache: s === "composite" ? Math.max(active ? (active.lave ? 0.3 : 0.75) * fort : 0, souffle) : active ? 0.18 * fort : 0,
    effondrement: effondre,
    repos: doux((t - 34) / 2),
  };
}
