// ---------------------------------------------------------------------------
// Repères sur la carte pour les organisations : pastilles (petits pays) et noms.
// On vise le plus grand morceau du pays (pas les îles lointaines : la France ne doit pas
// avoir son repère en Guyane).
// ---------------------------------------------------------------------------

import { geoArea, geoCentroid } from "d3";

/** Le Groenland fait partie de la géométrie du Danemark : on l'écarte pour placer les repères du Danemark (pays) et non du Groenland. */
function isGreenland(poly: GeoJSON.Position[][]): boolean {
  const [lon, lat] = geoCentroid({ type: "Polygon", coordinates: poly } as GeoJSON.Polygon);
  return lon > -75 && lon < -10 && lat > 59 && lat < 84;
}

/** Le plus grand polygone d'un pays (par surface), sous forme d'objet GeoJSON mesurable. */
export function mainPolygon(f: GeoJSON.Feature, iso3?: string): GeoJSON.Feature {
  const g = f.geometry;
  if (!g || g.type !== "MultiPolygon") return f;
  let best: GeoJSON.Position[][] | null = null;
  let bestArea = -1;
  for (const poly of g.coordinates) {
    if (iso3 === "DNK" && isGreenland(poly)) continue;
    const a = geoArea({ type: "Polygon", coordinates: poly } as GeoJSON.Polygon);
    if (a > bestArea) {
      bestArea = a;
      best = poly;
    }
  }
  if (!best) return f;
  return { type: "Feature", properties: f.properties, geometry: { type: "Polygon", coordinates: best } };
}

/** Centre (longitude, latitude) du plus grand morceau d'un pays. */
export function mainCentroid(f: GeoJSON.Feature, iso3?: string): [number, number] {
  return geoCentroid(mainPolygon(f, iso3) as GeoJSON.Feature) as [number, number];
}

/** Boîte (sud, ouest, nord, est) qui entoure l'essentiel des points : on écarte les 10 % les plus éloignés de chaque côté. */
export function trimmedBox(points: [number, number][], marginLat = 3, marginLon = 5): [[number, number], [number, number]] | null {
  if (!points.length) return null;
  const trim = (vals: number[]) => {
    const s = [...vals].sort((x, y) => x - y);
    const k = s.length >= 10 ? Math.floor(s.length * 0.1) : 0;
    return [s[k], s[s.length - 1 - k]];
  };
  const [lonMin, lonMax] = trim(points.map((p) => p[0]));
  const [latMin, latMax] = trim(points.map((p) => p[1]));
  return [
    [latMin - marginLat, lonMin - marginLon],
    [latMax + marginLat, lonMax + marginLon],
  ];
}

export type Marker = { id: string; x: number; y: number; color: string; near: boolean; name: string };

/** Largeur/hauteur en pixels en dessous de laquelle un pays est « petit » (une pastille aide à le voir). */
export const SMALL_COUNTRY_PX = 26;
/** Largeur minimale (px) pour écrire le nom d'un pays dessus. */
export const LABEL_MIN_PX = 38;
