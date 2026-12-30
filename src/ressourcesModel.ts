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

/** Affichage de départ : 2 ressources seulement, pour ne pas surcharger la carte. */
export const PAR_DEFAUT: RessourceId[] = ["lithium", "cobalt"];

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

// ---------- Zones calculées ----------
// Quand il y a des centaines de sites au même endroit, on les regroupe en « zones » : un contour autour des sites voisins.
// Ce n'est PAS un bassin officiel : c'est un regroupement automatique calculé à partir des positions de la source.

export type Zone = {
  membres: Site[];
  /** Contour (latitude, longitude) autour des sites, avec une petite marge. */
  contour: [number, number][];
  centre: [number, number];
  /** Cadre (sud, ouest, nord, est) pour zoomer dessus. */
  cadre: [number, number, number, number];
};

export type FinesseZones = { cellule: number; maxDegres: number };
/** Vue d'ensemble (carte du monde) : grandes zones ; vue régionale : zones plus fines. Cellule = degrés entre sites voisins ; maxDegres = largeur maximale d'une zone. */
export const ZONES_GROSSES: FinesseZones = { cellule: 3, maxDegres: 30 };
export const ZONES_FINES: FinesseZones = { cellule: 1, maxDegres: 8 };
/** En dessous de ce zoom, on utilise les grandes zones. */
export const ZOOM_GROSSES_ZONES = 4;
/** Les sites isolés (hors zone) ne sont dessinés qu'à partir de ce zoom. */
export const ZOOM_ISOLES = 4;
export const ZONE_MIN_SITES = 4; // en dessous, les sites restent individuels

function enveloppe(pts: [number, number][]): [number, number][] {
  const p = [...new Set(pts.map((x) => x.join(",")))].map((x) => x.split(",").map(Number) as [number, number]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  if (p.length < 3) return p;
  const croix = (o: [number, number], a: [number, number], b: [number, number]): number => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const bas: [number, number][] = [];
  for (const x of p) {
    while (bas.length >= 2 && croix(bas[bas.length - 2]!, bas[bas.length - 1]!, x) <= 0) bas.pop();
    bas.push(x);
  }
  const haut: [number, number][] = [];
  for (const x of [...p].reverse()) {
    while (haut.length >= 2 && croix(haut[haut.length - 2]!, haut[haut.length - 1]!, x) <= 0) haut.pop();
    haut.push(x);
  }
  return [...bas.slice(0, -1), ...haut.slice(0, -1)];
}

function couper(l: Site[], sortie: Site[][], maxDegres: number): void {
  const lats = l.map((s) => s.ll[0]);
  const lons = l.map((s) => s.ll[1]);
  const dLat = Math.max(...lats) - Math.min(...lats);
  const dLon = Math.max(...lons) - Math.min(...lons);
  if (Math.max(dLat, dLon) <= maxDegres || l.length < 2 * ZONE_MIN_SITES) {
    sortie.push(l);
    return;
  }
  const i = dLon >= dLat ? 1 : 0;
  const tri = [...l].sort((a, b) => a.ll[i] - b.ll[i]);
  const m = Math.floor(tri.length / 2);
  couper(tri.slice(0, m), sortie, maxDegres);
  couper(tri.slice(m), sortie, maxDegres);
}

/** Regroupe les sites en zones (cases voisines d'1°, puis découpage des zones trop larges). */
export function construireZones(sites: Site[], f: FinesseZones = ZONES_FINES): { zones: Zone[]; isoles: Site[] } {
  const cases = new Map<string, Site[]>();
  for (const s of sites) {
    const cle = Math.floor(s.ll[0] / f.cellule) + ":" + Math.floor(s.ll[1] / f.cellule);
    (cases.get(cle) ?? cases.set(cle, []).get(cle)!).push(s);
  }
  const vues = new Set<string>();
  const groupes: Site[][] = [];
  for (const depart of cases.keys()) {
    if (vues.has(depart)) continue;
    const pile = [depart];
    vues.add(depart);
    const g: Site[] = [];
    while (pile.length) {
      const c = pile.pop()!;
      g.push(...cases.get(c)!);
      const [a, b] = c.split(":").map(Number) as [number, number];
      for (let da = -1; da <= 1; da++)
        for (let db = -1; db <= 1; db++) {
          const v = a + da + ":" + (b + db);
          if (cases.has(v) && !vues.has(v)) (vues.add(v), pile.push(v));
        }
    }
    groupes.push(g);
  }
  const feuilles: Site[][] = [];
  groupes.forEach((g) => couper(g, feuilles, f.maxDegres));
  const zones: Zone[] = [];
  const isoles: Site[] = [];
  for (const f of feuilles) {
    if (f.length < ZONE_MIN_SITES) {
      isoles.push(...f);
      continue;
    }
    const marge: [number, number][] = [];
    for (const s of f) for (let k = 0; k < 8; k++) marge.push([s.ll[0] + 0.45 * Math.sin((k * Math.PI) / 4), s.ll[1] + 0.45 * Math.cos((k * Math.PI) / 4)]);
    const lats = f.map((s) => s.ll[0]);
    const lons = f.map((s) => s.ll[1]);
    zones.push({
      membres: f,
      contour: enveloppe(marge),
      centre: [lats.reduce((a, b) => a + b, 0) / f.length, lons.reduce((a, b) => a + b, 0) / f.length],
      cadre: [Math.min(...lats) - 0.5, Math.min(...lons) - 0.5, Math.max(...lats) + 0.5, Math.max(...lons) + 0.5],
    });
  }
  return { zones, isoles };
}

/** Zoom jusqu'auquel on affiche des zones ; au-delà, un symbole par site. */
export const ZOOM_MAX_ZONES = 5.5;

/** Phrase décrivant une zone : « 124 sites de charbon, surtout en Chine ». */
export function decrireZone(z: Zone, nomRes: string): string {
  const par = new Map<string, number>();
  z.membres.forEach((s) => par.set(s.pays, (par.get(s.pays) ?? 0) + 1));
  const [pays, n] = [...par.entries()].sort((a, b) => b[1] - a[1])[0]!;
  const ou = par.size === 1 ? `en ${pays}` : n / z.membres.length >= 0.6 ? `surtout en ${pays}` : `dans ${par.size} pays dont ${pays}`;
  return `${z.membres.length} sites de ${nomRes.toLowerCase()}, ${ou}`;
}
