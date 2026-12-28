// Cadrage de la carte sur un continent : calcul pur (aucun DOM) à partir des frontières réellement dessinées.
// La boîte d'un continent est calculée sur la géométrie de ses pays, pas fixée à la main.
// Conventions (notées dans docs/sources/design.md) :
//  - Russie : coupée à l'Oural (60° E) entre l'Europe et l'Asie ;
//  - on ignore les petites îles (< 10 000 km²) et les morceaux d'outre-mer d'un pays (> 45° de son plus grand morceau) :
//    la Guyane ne doit pas étirer l'Europe, ni Hawaï l'Amérique du Nord.

import { geoArea, geoBounds, geoCentroid, geoDistance } from "d3";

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
const SURFACE_MIN_KM2 = 10000;
const DISTANCE_OUTRE_MER_DEG = 45;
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

/** Morceaux (polygones, ou parties de polygone pour la Russie) retenus pour un continent. */
function morceaux(entites: EntiteContinent[], cle: string): { w: number; s: number; e: number; n: number }[] {
  const boites: { w: number; s: number; e: number; n: number }[] = [];
  const ajoute = (p: Poly, filtre?: (lon: number) => boolean) => {
    if (!filtre) {
      const [[w, s], [e, n]] = geoBounds(objet(p));
      boites.push({ w, s, e, n });
      return;
    }
    const pts = p.flat().filter((c) => filtre(c[0]));
    if (!pts.length) return;
    const lons = pts.map((c) => c[0]);
    const lats = pts.map((c) => c[1]);
    // arc des longitudes retenues
    const arc = arcMinimal(lons.map((l) => [l, l] as [number, number]));
    if (!arc) return;
    boites.push({ w: arc[0], e: arc[1], s: Math.min(...lats), n: Math.max(...lats) });
  };
  const russie = entites.filter((x) => x.iso === "RUS");
  const autres = entites.filter((x) => x.iso !== "RUS");
  const pourEurope = cle === "Europe";
  const pourAsie = cle === "Asia";
  if (pourEurope || pourAsie) {
    for (const x of russie) {
      for (const p of polygones(x.geometry)) {
        if (surfaceKm2(p) < SURFACE_MIN_KM2) continue;
        ajoute(p, pourEurope ? (lon) => !estOuAsiatique(lon) : estOuAsiatique);
      }
    }
  }
  for (const x of autres) {
    if (x.continent !== cle) continue;
    const polys = polygones(x.geometry);
    if (!polys.length) continue;
    const principal = polys.reduce((a, b) => (surfaceKm2(b) > surfaceKm2(a) ? b : a));
    const centre = geoCentroid(objet(principal));
    for (const p of polys) {
      if (surfaceKm2(p) < SURFACE_MIN_KM2) continue;
      if (p !== principal && (geoDistance(geoCentroid(objet(p)), centre) * 180) / Math.PI > DISTANCE_OUTRE_MER_DEG) continue;
      ajoute(p);
    }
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
