// ---------------------------------------------------------------------------
// Outils géographiques pour les organisations : le « plus grand morceau » d'un pays.
// Sert au cadrage de la carte : la France ne doit pas être cadrée sur la Guyane, ni les
// États-Unis sur Hawaï ou l'Alaska.
// ---------------------------------------------------------------------------

import { geoArea, geoCentroid } from "d3";

/** Le Groenland fait partie de la géométrie du Danemark : on l'écarte pour cadrer le Danemark (pays) et non le Groenland. */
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
