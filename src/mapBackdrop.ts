// ---------------------------------------------------------------------------
// Projection de la carte exportée, lacs, et noms de pays posés à la demande, sans chevauchement.
// ---------------------------------------------------------------------------

import * as d3 from "d3";
import { frenchCountryName } from "./countryNames";
import type { Rect } from "./mapCards";
import type { Territory } from "./mapData";
import { FONT, type Look } from "./mapLooks";

export type Atlas = {
  pays: Record<string, [number, number, number, string]>; // nom Natural Earth -> longitude, latitude, importance, nom français
  lakes: GeoJSON.Geometry[];
};

/** Projection cylindrique de Miller : le planisphère « à plat » courant, rectangulaire (Snyder, USGS PP 1395). */
export function miller(): d3.GeoProjection {
  return d3.geoProjection((lambda, phi) => [lambda, 1.25 * Math.log(Math.tan(Math.PI / 4 + 0.4 * phi))]);
}

export function paintLakes(ctx: CanvasRenderingContext2D, projection: d3.GeoProjection, atlas: Atlas, look: Look) {
  const path = d3.geoPath(projection, ctx);
  ctx.beginPath();
  for (const g of atlas.lakes) path(g);
  ctx.fillStyle = look.sea;
  ctx.fill();
}

export type LabelOptions = {
  named: (f: Territory) => boolean; // pays dont on écrit le nom
  value: ((iso: string) => string) | null; // valeur écrite sous le nom, sinon null
  taken: Rect[]; // cartouches et loupes : aucun nom dessous
  width: number;
  height: number;
};

const overlaps = (a: Rect, b: Rect) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

export function paintLabels(ctx: CanvasRenderingContext2D, projection: d3.GeoProjection, lands: Territory[], atlas: Atlas, look: Look, o: LabelOptions) {
  const path = d3.geoPath(projection);
  const placed: Rect[] = [...o.taken];
  ctx.save();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.lineJoin = "round";

  const put = (lines: { text: string; font: string; size: number }[], x: number, y: number): boolean => {
    const widths = lines.map((l) => ((ctx.font = l.font), ctx.measureText(l.text).width));
    const h = lines.reduce((s, l) => s + l.size * 1.1, 0);
    const w = Math.max(...widths);
    const r = { x: x - w / 2 - 4, y: y - h / 2 - 2, w: w + 8, h: h + 4 };
    if (r.x < 4 || r.y < 4 || r.x + r.w > o.width - 4 || r.y + r.h > o.height - 36 || placed.some((p) => overlaps(r, p))) return false;
    placed.push(r);
    let cy = y - h / 2;
    for (const l of lines) {
      ctx.font = l.font;
      cy += (l.size * 1.1) / 2;
      ctx.strokeStyle = look.halo;
      ctx.lineWidth = l.size * 0.24;
      ctx.strokeText(l.text, x, cy);
      ctx.fillStyle = look.ink;
      ctx.fillText(l.text, x, cy);
      cy += (l.size * 1.1) / 2;
    }
    return true;
  };

  // Les grands pays d'abord : ce sont eux qui gardent leur nom quand la place manque.
  const items = lands
    .filter(o.named)
    .map((f) => ({ f, info: atlas.pays[f.properties.name] }))
    .filter((i) => i.info)
    .map((i) => ({ ...i, area: path.area(i.f) }))
    .sort((a, b) => b.area - a.area);
  for (const { f, info, area } of items) {
    const at = projection([info[0], info[1]]);
    if (!at) continue;
    const size = Math.round(Math.max(21, Math.min(Math.sqrt(area) / 9, 38)));
    // Le nom du site d'abord ; celui de Natural Earth pour les territoires que le site ne traduit pas.
    const site = frenchCountryName(f.properties.name);
    const name = site === f.properties.name ? info[3] : site;
    ctx.font = `600 ${size}px ${FONT}`;
    // Un nom ne s'écrit que s'il tient à peu près dans son pays.
    if (ctx.measureText(name).width ** 1.25 * size * 0.14 > area) continue;
    const lines = [{ text: name, font: `600 ${size}px ${FONT}`, size }];
    const value = o.value ? o.value(f.properties.iso_a3) : "";
    if (value) lines.push({ text: value, font: `400 ${size - 2}px ${FONT}`, size: size - 2 });
    if (!put(lines, at[0], at[1]) && value) put(lines.slice(0, 1), at[0], at[1]);
  }
  ctx.restore();
}
