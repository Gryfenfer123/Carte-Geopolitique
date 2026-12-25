// ---------------------------------------------------------------------------
// Repères sur la carte pour les organisations : pastilles (petits pays) et noms.
// On vise le plus grand morceau du pays (pas les îles lointaines : la France ne doit pas
// avoir son repère en Guyane).
// ---------------------------------------------------------------------------

import { geoArea } from "d3";

/** Le plus grand polygone d'un pays (par surface), sous forme d'objet GeoJSON mesurable. */
export function mainPolygon(f: GeoJSON.Feature): GeoJSON.Feature {
  const g = f.geometry;
  if (!g || g.type !== "MultiPolygon") return f;
  let best: GeoJSON.Position[][] | null = null;
  let bestArea = -1;
  for (const poly of g.coordinates) {
    const a = geoArea({ type: "Polygon", coordinates: poly } as GeoJSON.Polygon);
    if (a > bestArea) {
      bestArea = a;
      best = poly;
    }
  }
  if (!best) return f;
  return { type: "Feature", properties: f.properties, geometry: { type: "Polygon", coordinates: best } };
}

export type Marker = { id: string; x: number; y: number; color: string; near: boolean; name: string };

/** Largeur/hauteur en pixels en dessous de laquelle un pays est « petit » (une pastille aide à le voir). */
export const SMALL_COUNTRY_PX = 26;
/** Largeur minimale (px) pour écrire le nom d'un pays dessus. */
export const LABEL_MIN_PX = 38;
