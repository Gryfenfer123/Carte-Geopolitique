// ---------------------------------------------------------------------------
// Fond de la carte exportée (mer, côtes, méridiens, lacs) et noms posés dessus (pays, mers), sans chevauchement.
// ---------------------------------------------------------------------------

import * as d3 from "d3";
import { frenchCountryName } from "./countryNames";
import type { Rect } from "./mapCards";
import type { Territory } from "./mapData";
import { FONT, type Look } from "./mapLooks";

export type Atlas = {
  pays: Record<string, [number, number, number, string]>; // nom Natural Earth -> longitude, latitude, importance, nom français
  mers: [string, number, number, number][]; // nom, longitude, latitude, importance
  lakes: GeoJSON.Geometry[];
};

/** Contour du planisphère, arrêté aux latitudes montrées (l'Antarctique n'est pas dessiné). */
function worldOutline(ctx: CanvasRenderingContext2D, projection: d3.GeoProjection, south: number, north: number) {
  const side = (lon: number, from: number, to: number) =>
    d3.range(0, 41).forEach((i) => ctx.lineTo(...projection([lon, from + ((to - from) * i) / 40])!));
  ctx.beginPath();
  side(-179.999, south, north);
  side(179.999, north, south);
  ctx.closePath();
}

export function paintSea(ctx: CanvasRenderingContext2D, projection: d3.GeoProjection, lands: Territory[], look: Look, w: number, h: number, world: boolean) {
  const path = d3.geoPath(projection, ctx);
  ctx.fillStyle = look.page;
  ctx.fillRect(0, 0, w, h);
  if (world) worldOutline(ctx, projection, -60, 85);
  else {
    ctx.beginPath();
    path({ type: "Sphere" });
  }
  ctx.fillStyle = look.sea;
  ctx.fill();
  ctx.save();
  ctx.clip();
  if (look.grid) {
    ctx.beginPath();
    path(d3.geoGraticule().step([20, 20])());
    ctx.strokeStyle = look.grid;
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
  if (look.coast) {
    ctx.beginPath();
    for (const f of lands) path(f);
    ctx.lineJoin = "round";
    [13, 6].forEach((width, i) => {
      ctx.strokeStyle = look.coast![i];
      ctx.lineWidth = width;
      ctx.stroke();
    });
  }
  ctx.restore();
}

export function paintLakes(ctx: CanvasRenderingContext2D, projection: d3.GeoProjection, atlas: Atlas, look: Look) {
  const path = d3.geoPath(projection, ctx);
  ctx.beginPath();
  for (const g of atlas.lakes) path(g);
  ctx.fillStyle = look.lake;
  ctx.fill();
  ctx.strokeStyle = look.borderOutside;
  ctx.lineWidth = 1;
  ctx.stroke();
}

export type LabelOptions = {
  studied: (f: Territory) => boolean;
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

  const put = (lines: { text: string; font: string; size: number }[], x: number, y: number, color: string, halo: boolean): boolean => {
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
      if (halo) {
        ctx.strokeStyle = look.halo;
        ctx.lineWidth = l.size * 0.24;
        ctx.strokeText(l.text, x, cy);
      }
      ctx.fillStyle = color;
      ctx.fillText(l.text, x, cy);
      cy += (l.size * 1.1) / 2;
    }
    return true;
  };

  // Les grands pays d'abord : ce sont eux qui gardent leur nom quand la place manque.
  const items = lands
    .map((f) => ({ f, info: atlas.pays[f.properties.name], studied: o.studied(f) }))
    .filter((i) => i.info)
    .map((i) => ({ ...i, area: path.area(i.f) }))
    .sort((a, b) => Number(b.studied) - Number(a.studied) || b.area - a.area);
  for (const { f, info, studied, area } of items) {
    const at = projection([info[0], info[1]]);
    if (!at) continue;
    const size = Math.round(Math.max(21, Math.min(Math.sqrt(area) / 9, studied ? 38 : 28)));
    // Le nom du site d'abord ; celui de Natural Earth pour les territoires que le site ne traduit pas.
    const site = frenchCountryName(f.properties.name);
    const name = site === f.properties.name ? info[3] : site;
    ctx.font = `600 ${size}px ${FONT}`;
    // Un nom ne s'écrit que s'il tient à peu près dans son pays.
    if (ctx.measureText(name).width ** 1.25 * size * 0.14 > area) continue;
    const lines = [{ text: name, font: `600 ${size}px ${FONT}`, size }];
    const value = studied && o.value ? o.value(f.properties.iso_a3) : "";
    if (value) lines.push({ text: value, font: `400 ${size - 2}px ${FONT}`, size: size - 2 });
    const color = studied ? look.ink : look.ink2;
    if (!put(lines, at[0], at[1], color, true) && value) put(lines.slice(0, 1), at[0], at[1], color, true);
  }

  for (const [name, lon, lat, rank] of atlas.mers) {
    const at = projection([lon, lat]);
    if (!at) continue;
    const size = rank === 0 ? 40 : rank === 1 ? 30 : 24;
    // Les petites mers n'apparaissent que sur les cartes de région.
    if (rank > 1 && projection.scale() < 900) continue;
    put([{ text: name, font: `italic 400 ${size}px ${FONT}`, size }], at[0], at[1], look.seaInk, false);
  }
  ctx.restore();
}
