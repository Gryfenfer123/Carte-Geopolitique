// Couche « Ressources naturelles » (demande de Martin, 2026-12-28) : la liste des 17 ressources et le regroupement des
// symboles quand ils sont trop proches. Logique pure, sans écran.

export type RessourceId =
  | "charbon" | "gaz" | "petrole" | "uranium"
  | "bauxite" | "cuivre" | "or" | "fer" | "argent" | "manganese" | "diamant" | "chrome" | "cobalt" | "nickel" | "lithium" | "graphite" | "zinc";

export type GroupeRessource = "energie" | "metaux";
export type Ressource = { id: RessourceId; nom: string; groupe: GroupeRessource };

/** Les 17 ressources, dans l'ordre voulu par Martin. */
export const RESSOURCES: Ressource[] = [
  { id: "charbon", nom: "Charbon", groupe: "energie" },
  { id: "gaz", nom: "Gaz naturel", groupe: "energie" },
  { id: "petrole", nom: "Pétrole", groupe: "energie" },
  { id: "uranium", nom: "Uranium", groupe: "energie" },
  { id: "bauxite", nom: "Bauxite", groupe: "metaux" },
  { id: "cuivre", nom: "Cuivre", groupe: "metaux" },
  { id: "or", nom: "Or", groupe: "metaux" },
  { id: "fer", nom: "Fer", groupe: "metaux" },
  { id: "argent", nom: "Argent", groupe: "metaux" },
  { id: "manganese", nom: "Manganèse", groupe: "metaux" },
  { id: "diamant", nom: "Diamant", groupe: "metaux" },
  { id: "chrome", nom: "Chrome", groupe: "metaux" },
  { id: "cobalt", nom: "Cobalt", groupe: "metaux" },
  { id: "nickel", nom: "Nickel", groupe: "metaux" },
  { id: "lithium", nom: "Lithium", groupe: "metaux" },
  { id: "graphite", nom: "Graphite", groupe: "metaux" },
  { id: "zinc", nom: "Zinc", groupe: "metaux" },
];

export const GROUPES: [GroupeRessource, string][] = [
  ["energie", "Énergies fossiles et ressources énergétiques"],
  ["metaux", "Métaux et minerais"],
];

/** Affichage de départ : rien de coché (demande de Martin) ; on choisit ce qu'on veut voir. */
export const PAR_DEFAUT: RessourceId[] = [];

/** Ressources dont la couverture est connue pour être incomplète : le panneau l'indique (« partiel »). */
export const PARTIELLES: ReadonlySet<string> = new Set(["diamant", "uranium", "chrome", "argent"]);

export const nomRessource = (id: string): string => RESSOURCES.find((r) => r.id === id)?.nom ?? id;

export type Site = {
  k: string;
  r: RessourceId;
  n: string;
  ll: [number, number];
  pays: string;
  reg: string;
  type: string;
  autres: string[];
  src: string;
  /** État d'exploitation en français, tel que donné par la source ; `act` = vrai seulement si « en activité ». */
  st?: string;
  act?: boolean;
  ex?: string;
  don?: string[];
  prec?: string;
  wiki?: string;
};

export type Groupe<T> = { x: number; y: number; membres: T[] };

/**
 * Regroupe des points (en pixels écran) : tous ceux d'une même case de `taille` pixels forment un groupe.
 * Un groupe d'un seul point est affiché seul. Le centre est la moyenne des positions.
 */
export function regrouper<T>(points: { x: number; y: number; v: T }[], taille: number): Groupe<T>[] {
  const cases = new Map<string, { sx: number; sy: number; membres: T[] }>();
  for (const p of points) {
    const cle = Math.floor(p.x / taille) + ":" + Math.floor(p.y / taille);
    const c = cases.get(cle) ?? { sx: 0, sy: 0, membres: [] };
    c.sx += p.x;
    c.sy += p.y;
    c.membres.push(p.v);
    cases.set(cle, c);
  }
  return [...cases.values()].map((c) => ({ x: c.sx / c.membres.length, y: c.sy / c.membres.length, membres: c.membres }));
}

/** Zoom à partir duquel on ne regroupe plus : chaque gisement a son symbole. */
export const ZOOM_SANS_REGROUPEMENT = 6;
