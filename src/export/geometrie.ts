// ---------------------------------------------------------------------------
// Contours projetés une seule fois par zone, puis réutilisés : zoom, recadrage et couleurs ne recalculent
// plus la géographie (c'est ce qui rendait l'ancien éditeur lent). « Espace carte » : la zone tient dans 1000 × 1000.
// ---------------------------------------------------------------------------

import * as d3 from "d3";
import { mainPolygon } from "../groupMarkers";
import { boxOutline, inRegion, type Region } from "../mapRegions";
import type { Atlas } from "../mapData";
import type { Territory } from "../mapData";

/** Projection cylindrique de Miller : le planisphère « à plat » courant, rectangulaire (Snyder, USGS PP 1395). */
const miller = () => d3.geoProjection((lambda, phi) => [lambda, 1.25 * Math.log(Math.tan(Math.PI / 4 + 0.4 * phi))]);

// Le planisphère courant est coupé dans le Pacifique (méridien central 11° E) : la Russie reste d'un seul tenant.
const WORLD = { west: -168.99, east: 190.99, south: -57, north: 84 };

export type Land = {
  f: Territory;
  iso: string;
  path: Path2D;
  studied: boolean;
  area: number; // surface dessinée, en unités de carte
  bounds: [[number, number], [number, number]]; // du territoire principal
  center: [number, number]; // du territoire principal (ronds, loupes)
  label: [number, number]; // où écrire le nom
  frenchName: string; // nom français de Natural Earth
};

export type Geo = {
  lands: Land[];
  byIso: Map<string, Land>;
  lakes: Path2D;
  box: { x: number; y: number; w: number; h: number }; // la zone, en unités de carte
  path: (g: GeoJSON.Geometry | GeoJSON.Feature) => Path2D;
  project: (p: [number, number]) => [number, number];
};

const cache = new Map<string, Geo>();

export function buildGeo(region: Region, territories: Territory[], atlas: Atlas): Geo {
  const hit = cache.get(region.id);
  if (hit && hit.lands.length === territories.length) return hit;
  const box = region.box ?? WORLD;
  const projection = miller().rotate([-(box.west + box.east) / 2, 0]);
  const outline: GeoJSON.MultiPoint = { type: "MultiPoint", coordinates: boxOutline(box, 72) };
  projection.fitExtent([[0, 0], [1000, 1000]], outline);
  const draw = d3.geoPath(projection);
  const [[x0, y0], [x1, y1]] = draw.bounds(outline);
  const path = (g: GeoJSON.Geometry | GeoJSON.Feature) => new Path2D(draw(g as GeoJSON.Feature) ?? "");
  const project = (p: [number, number]) => projection(p) as [number, number];
  const lands = territories.map((f): Land => {
    const iso = f.properties.iso_a3;
    const main = mainPolygon(f, iso) as GeoJSON.Feature;
    const center = project(d3.geoCentroid(main));
    const info = atlas.pays[f.properties.name];
    return {
      f, iso, path: path(f), studied: inRegion(region, f.properties), area: draw.area(f), bounds: draw.bounds(main), center,
      label: info ? project([info[0], info[1]]) : center, frenchName: info?.[3] ?? f.properties.name,
    };
  });
  const lakes = new Path2D();
  for (const g of atlas.lakes) lakes.addPath(path(g));
  const geo: Geo = { lands, byIso: new Map(lands.map((l) => [l.iso, l])), lakes, box: { x: x0, y: y0, w: x1 - x0, h: y1 - y0 }, path, project };
  cache.set(region.id, geo);
  return geo;
}

/** Passage de l'espace carte à l'image : point = carte × s + (tx, ty). */
export type Camera = { s: number; tx: number; ty: number };

export function camera(geo: Geo, world: boolean, view: { k: number; dx: number; dy: number }, w: number, h: number): Camera {
  const top = world ? 240 : 40;
  const side = world ? 10 : 40;
  const s0 = Math.min((w - 2 * side) / geo.box.w, (h - top - 30) / geo.box.h);
  const cx = w / 2, cy = top + (h - top - 30) / 2;
  const tx0 = cx - (geo.box.x + geo.box.w / 2) * s0;
  const ty0 = cy - (geo.box.y + geo.box.h / 2) * s0;
  return { s: s0 * view.k, tx: w / 2 + (tx0 - w / 2) * view.k + view.dx, ty: h / 2 + (ty0 - h / 2) * view.k + view.dy };
}

export const toImage = (c: Camera, p: [number, number]): [number, number] => [p[0] * c.s + c.tx, p[1] * c.s + c.ty];
export const toMap = (c: Camera, p: [number, number]): [number, number] => [(p[0] - c.tx) / c.s, (p[1] - c.ty) / c.s];
