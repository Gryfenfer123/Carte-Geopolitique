// Cadrage de la carte sur un continent : calcul pur (aucun DOM) à partir des frontières réellement dessinées.
// La boîte d'un continent est calculée sur la géométrie de ses pays, pas fixée à la main.
// Conventions (notées dans docs/sources/design.md) :
//  - Russie : coupée à l'Oural (60° E) entre l'Europe et l'Asie ;
//  - le cadrage suit la MASSE TERRESTRE PRINCIPALE (voir `morceaux`) : noyau (≥ 1 % du continent) + îles de plus de 8 000 km²
//    à moins de 600 km de la masse ; les archipels et territoires d'outre-mer lointains n'étirent plus le cadre
//    (Svalbard, Açores, Hawaï, Guyane, Fidji, Nouvelle-Calédonie…).
//  - Amérique du Nord : aucune île polaire ne fixe le cadre, même grande (archipel arctique canadien, Groenland).

import { geoArea, geoBounds } from "d3";

export type Continent = { id: string; nom: string; cle: string };
export const CONTINENTS: Continent[] = [
  { id: "afrique", nom: "Afrique", cle: "Africa" },
  { id: "amerique-nord", nom: "Amérique du Nord", cle: "North America" },
  { id: "amerique-sud", nom: "Amérique du Sud", cle: "South America" },
  { id: "asie", nom: "Asie", cle: "Asia" },
  { id: "europe", nom: "Europe", cle: "Europe" },
  { id: "oceanie", nom: "Océanie", cle: "Oceania" },
  { id: "antarctique", nom: "Antarctique", cle: "Antarctica" },
];

export const OURAL_LON = 60;
const KM2 = 6371 * 6371;
const SURFACE_MIN_KM2 = 8000; // garde la Crète et la Corse
const PART_NOYAU = 0.01; // un morceau pèse au moins 1 % de la surface du continent : il fait partie de la masse principale
const CERCLE_POLAIRE = 66.5;
const DISTANCE_CONTIGU_KM = 40; // morceaux qui se touchent (frontière terrestre) ou séparés par un simple détroit
const DISTANCE_ILE_PROCHE_KM = 600; // une île de plus de 8 000 km² à 600 km ou moins de la masse principale en fait partie
const LAT_MAX_CARTE = 85; // limite de la projection de la carte (Web Mercator)

export type EntiteContinent = { continent: string; iso: string; geometry: GeoJSON.Geometry };
export type Boite = { sud: number; ouest: number; nord: number; est: number }; // est > 180 si le continent chevauche l'antiméridien

type Poly = GeoJSON.Position[][];
const polygones = (g: GeoJSON.Geometry): Poly[] => (g.type === "Polygon" ? [g.coordinates] : g.type === "MultiPolygon" ? g.coordinates : []);
const objet = (p: Poly): GeoJSON.Polygon => ({ type: "Polygon", coordinates: p });
const surfaceKm2 = (p: Poly) => geoArea(objet(p)) * KM2;
const lon180 = (x: number) => ((((x + 180) % 360) + 360) % 360) - 180;

/** Vrai si le sommet est à l'est de l'Oural (de 60° E jusqu'à l'antiméridien, puis de -180° à -168°). */
const estOuAsiatique = (lon: number) => lon > OURAL_LON || lon < -150;

/** Intervalles de longitude [ouest, est] (est ≥ ouest, éventuellement > 180) puis plus petit arc qui les couvre tous. */
function arcMinimal(intervalles: [number, number][]): [number, number] | null {
  if (!intervalles.length) return null;
  if (intervalles.some(([w, e]) => e - w >= 359)) return [-180, 180]; // tout le tour (Antarctique)
  const norm = intervalles.map(([w, e]) => {
    const ww = ((w % 360) + 360) % 360;
    const largeur = e >= w ? e - w : e + 360 - w;
    return [ww, ww + largeur] as [number, number];
  });
  norm.sort((a, b) => a[0] - b[0]);
  // fusion sur le cercle : on cherche le plus grand trou libre ; l'arc est le complément.
  const fus: [number, number][] = [];
  for (const [w, e] of norm) {
    const dernier = fus[fus.length - 1];
    if (dernier && w <= dernier[1]) dernier[1] = Math.max(dernier[1], e);
    else fus.push([w, e]);
  }
  // on remet les intervalles qui dépassent 360 au début du cercle
  const base = fus.map(([w, e]) => [w, e] as [number, number]);
  let meilleur: { debut: number; fin: number; trou: number } | null = null;
  for (let i = 0; i < base.length; i++) {
    const finCourant = base[i][1];
    const debutSuivant = i + 1 < base.length ? base[i + 1][0] : base[0][0] + 360;
    const trou = debutSuivant - finCourant;
    if (!meilleur || trou > meilleur.trou) meilleur = { debut: debutSuivant, fin: finCourant, trou };
  }
  if (!meilleur) return null;
  const ouest = meilleur.debut % 360;
  const est = ouest + (360 - meilleur.trou);
  return [ouest > 180 ? ouest - 360 : ouest, ouest > 180 ? est - 360 : est];
}

/** Découpe un anneau (lon/lat) entre deux longitudes (Sutherland–Hodgman sur un seul axe). */
function decoupe(anneau: GeoJSON.Position[], lo: number, hi: number): GeoJSON.Position[] {
  const coupe = (pts: GeoJSON.Position[], dedans: (x: number) => boolean, limite: number) => {
    const sortie: GeoJSON.Position[] = [];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i];
      const b = pts[(i + 1) % pts.length];
      const da = dedans(a[0]);
      const db = dedans(b[0]);
      if (da) sortie.push(a);
      if (da !== db) {
        const t = (limite - a[0]) / (b[0] - a[0]);
        sortie.push([limite, a[1] + t * (b[1] - a[1])]);
      }
    }
    return sortie;
  };
  return coupe(coupe(anneau, (x) => x >= lo, lo), (x) => x <= hi, hi);
}
/** Surface (km²) de la part d'un polygone située dans les bandes de longitude données. */
function surfaceBandes(p: Poly, bandes: [number, number][]): number {
  let total = 0;
  for (const [lo, hi] of bandes) {
    const r = decoupe(p[0], lo, hi);
    if (r.length >= 3) total += geoArea({ type: "Polygon", coordinates: [[...r, r[0]]] }) * KM2;
  }
  return total;
}

type Morceau = { poly: Poly; filtre?: (lon: number) => boolean; surface: number };
type Boite4 = { w: number; s: number; e: number; n: number };

/** Sommets d'un morceau (pour la Russie : seulement ceux du côté européen ou asiatique). */
const sommets = (m: Morceau): GeoJSON.Position[] => (m.filtre ? m.poly.flat().filter((c) => m.filtre!(c[0])) : m.poly[0]);

const RAD = Math.PI / 180;
/** Île polaire : latitude moyenne au-delà du cercle polaire (66,5°). */
function estPolaire(m: Morceau): boolean {
  const pts = sommets(m);
  const moyenne = pts.reduce((t, c) => t + c[1], 0) / Math.max(1, pts.length);
  return Math.abs(moyenne) >= CERCLE_POLAIRE;
}
/** Vrai si un sommet du morceau est à `limite` km ou moins d'un sommet du noyau (on s'arrête dès le premier trouvé). */
function procheDuNoyau(m: Morceau, noyau: GeoJSON.Position[], limite: number): boolean {
  const pts = sommets(m);
  if (!pts.length || !noyau.length) return false;
  const pas = Math.max(1, Math.floor(pts.length / 150));
  const echantillon = pts.filter((_, i) => i % pas === 0);
  // On ne compare qu'aux sommets du noyau situés dans la zone élargie du morceau (sinon trop de calculs inutiles).
  const marge = limite / 111 + 1; // degrés de latitude (+1° de sécurité : l'échantillon saute des sommets)
  const lats = echantillon.map((c) => c[1]);
  const sud = Math.min(...lats) - marge;
  const nord = Math.max(...lats) + marge;
  const latMax = Math.min(85, Math.max(Math.abs(sud), Math.abs(nord)));
  const margeLon = Math.min(180, marge / Math.cos(latMax * RAD));
  const centre = echantillon[0][0];
  const demiLargeur = Math.max(...echantillon.map((c) => Math.abs(lon180(c[0] - centre))));
  const proches = noyau.filter((c) => c[1] >= sud && c[1] <= nord && Math.abs(lon180(c[0] - centre)) <= demiLargeur + margeLon);
  // distance au carré en haversine, comparée à la limite
  const seuil = Math.sin(limite / 6371 / 2) ** 2;
  for (const q of echantillon) {
    const la = q[1] * RAD;
    const ca = Math.cos(la);
    for (const c of proches) {
      const lb = c[1] * RAD;
      const h = Math.sin((lb - la) / 2) ** 2 + ca * Math.cos(lb) * Math.sin(((c[0] - q[0]) * RAD) / 2) ** 2;
      if (h <= seuil) return true;
    }
  }
  return false;
}

/**
 * Morceaux retenus pour cadrer un continent = sa masse terrestre principale :
 *  1. le noyau : les morceaux dont la surface pèse au moins 1 % du continent (les grands pays, les grandes îles) ;
 *  2. ce qui y est rattaché de proche en proche à 40 km ou moins (frontières terrestres, détroits : Amérique centrale, Balkans…) ;
 *     (sauf les îles polaires hors noyau : Svalbard, Nouvelle-Zemble… ; l'Antarctique n'est pas concerné, il est tout noyau) ;
 *  3. les îles proches : tout morceau de plus de 8 000 km² à 600 km au plus de cette masse (Sicile, Irlande, Tasmanie, Philippines, Cuba…) ;
 *  4. tout le reste est écarté : archipels et territoires d'outre-mer éloignés (Svalbard, Açores, Hawaï, Fidji, Guyane…).
 * Exception : en Amérique du Nord, les îles polaires sont écartées même quand elles sont assez grandes pour faire partie
 * du noyau (Baffin, Ellesmere, Victoria, Groenland) : en projection Mercator elles repoussaient le cadre jusqu'à 83° N.
 */
function morceaux(entites: EntiteContinent[], cle: string): Boite4[] {
  const tous: Morceau[] = [];
  const russie = entites.filter((x) => x.iso === "RUS");
  const autres = entites.filter((x) => x.iso !== "RUS" && x.continent === cle);
  if (cle === "Europe" || cle === "Asia") {
    const filtre = cle === "Europe" ? (lon: number) => !estOuAsiatique(lon) : estOuAsiatique;
    // Surface de la seule part européenne (60° E et à l'ouest) ou asiatique : le noyau se juge sur ce qui compte pour le continent.
    const bandes: [number, number][] = cle === "Europe" ? [[-150, OURAL_LON]] : [[OURAL_LON, 180], [-180, -150]];
    for (const x of russie) for (const p of polygones(x.geometry)) tous.push({ poly: p, filtre, surface: surfaceBandes(p, bandes) });
  }
  for (const x of autres) for (const p of polygones(x.geometry)) tous.push({ poly: p, surface: surfaceKm2(p) });
  const grands = tous.filter(
    (m) => m.surface >= SURFACE_MIN_KM2 && sommets(m).length > 0 && !(cle === "North America" && estPolaire(m)),
  );
  const total = grands.reduce((t, m) => t + m.surface, 0);
  // 1. noyau : les morceaux qui pèsent au moins 1 % du continent
  const masse = grands.filter((m) => m.surface >= total * PART_NOYAU);
  // 2. on y rattache de proche en proche ce qui le touche par la terre ou un simple détroit (isthme d'Amérique centrale, Balkans…)
  // (les îles polaires hors noyau — Svalbard, Nouvelle-Zemble, Terre du Nord… — ne sont jamais rattachées : elles feraient doubler la hauteur du cadre)
  let reste = grands.filter((m) => !masse.includes(m) && !estPolaire(m));
  for (let tour = 0; tour < 8 && reste.length; tour++) {
    const sommetsMasse = masse.flatMap(sommets);
    const touchent = reste.filter((m) => procheDuNoyau(m, sommetsMasse, DISTANCE_CONTIGU_KM));
    if (!touchent.length) break;
    masse.push(...touchent);
    reste = reste.filter((m) => !touchent.includes(m));
  }
  // 3. îles proches : à 600 km au plus de cette masse ; le reste est écarté
  const sommetsMasse = masse.flatMap(sommets);
  const retenus = [...masse, ...reste.filter((m) => procheDuNoyau(m, sommetsMasse, DISTANCE_ILE_PROCHE_KM))];

  const boites: Boite4[] = [];
  for (const m of retenus) {
    if (!m.filtre) {
      const [[w, s], [e, n]] = geoBounds(objet(m.poly));
      boites.push({ w, s, e, n });
      continue;
    }
    const pts = sommets(m);
    const arc = arcMinimal(pts.map((c) => [c[0], c[0]] as [number, number]));
    if (!arc) continue;
    boites.push({ w: arc[0], e: arc[1], s: Math.min(...pts.map((c) => c[1])), n: Math.max(...pts.map((c) => c[1])) });
  }
  return boites;
}

/** Boîte réelle du continent (en degrés), ou null si aucune géométrie. */
export function boiteContinent(entites: EntiteContinent[], cle: string): Boite | null {
  const parts = morceaux(entites, cle);
  if (!parts.length) return null;
  const arc = arcMinimal(parts.map((b) => [b.w, b.e] as [number, number]));
  if (!arc) return null;
  const sud = Math.max(-LAT_MAX_CARTE, Math.min(...parts.map((b) => b.s)));
  const nord = Math.min(LAT_MAX_CARTE, Math.max(...parts.map((b) => b.n)));
  return { sud, nord, ouest: arc[0], est: arc[1] };
}

export { lon180 };
