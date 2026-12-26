// ---------------------------------------------------------------------------
// Loupes de l'export (src/mapExport.ts) : un encadré agrandi par pays choisi, dans une colonne à droite,
// relié à sa position sur la carte.
// ---------------------------------------------------------------------------

import * as d3 from "d3";
import { frenchCountryName } from "./countryNames";
import { mainPolygon } from "./groupMarkers";

export const INSET_COLUMN = 480;
const W = 430;
const H = 370;

type Options = {
  ids: string[];
  features: GeoJSON.Feature[];
  projection: d3.GeoProjection;
  paint: (ctx: CanvasRenderingContext2D, projection: d3.GeoProjection) => void;
  caption: (iso: string) => string;
  sea: string;
  top: number;
  width: number;
  height: number;
  font: string;
};

/** Dessine les loupes et renvoie les noms des pays situés hors du cadre (pas de loupe pour eux). */
export function drawInsets(ctx: CanvasRenderingContext2D, o: Options): string[] {
  const skipped: string[] = [];
  const found: { iso: string; name: string; polygon: GeoJSON.Feature; at: [number, number] }[] = [];
  for (const iso of o.ids) {
    const f = o.features.find((x) => (x.properties as { iso_a3: string }).iso_a3 === iso);
    if (!f) continue;
    const name = frenchCountryName((f.properties as { name: string }).name);
    const polygon = mainPolygon(f, iso) as GeoJSON.Feature;
    const at = o.projection(d3.geoCentroid(polygon));
    if (!at || at[0] < 0 || at[0] > o.width || at[1] < o.top || at[1] > o.height) skipped.push(name);
    else found.push({ iso, name, polygon, at });
  }
  // De haut en bas comme sur la carte : les traits se croisent moins.
  found.sort((a, b) => a.at[1] - b.at[1]);
  found.forEach((c, i) => {
    const x = o.width - W - 30;
    const y = o.top + 20 + i * (H + 20);
    ctx.save();
    ctx.strokeStyle = "rgba(26,23,20,0.75)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(c.at[0], c.at[1], 12, 0, 2 * Math.PI);
    ctx.stroke();
    const angle = Math.atan2(y + H / 2 - c.at[1], x - c.at[0]);
    ctx.beginPath();
    ctx.moveTo(c.at[0] + 12 * Math.cos(angle), c.at[1] + 12 * Math.sin(angle));
    ctx.lineTo(x, y + H / 2);
    ctx.stroke();

    ctx.beginPath();
    ctx.rect(x, y, W, H);
    ctx.clip();
    ctx.fillStyle = o.sea;
    ctx.fillRect(x, y, W, H);
    const [lon, lat] = d3.geoCentroid(c.polygon);
    const zoom = d3
      .geoAzimuthalEqualArea()
      .rotate([-lon, -lat])
      .fitExtent([[x + W * 0.22, y + 60], [x + W * 0.78, y + H - 100]], c.polygon);
    // Plafond d'agrandissement : un micro-État garde un peu de son voisinage.
    if (zoom.scale() > 60000) zoom.scale(60000).translate([x + W / 2, y + H / 2 - 20]);
    o.paint(ctx, zoom.clipExtent([[x, y], [x + W, y + H]]));
    ctx.fillStyle = "rgba(255,255,255,0.93)";
    ctx.fillRect(x, y + H - 84, W, 84);
    ctx.fillStyle = "#1a1714";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `700 30px ${o.font}`;
    ctx.fillText(c.name, x + W / 2, y + H - 58, W - 20);
    ctx.font = `28px ${o.font}`;
    ctx.fillText(o.caption(c.iso), x + W / 2, y + H - 24, W - 20);
    ctx.restore();
    ctx.strokeStyle = "#1a1714";
    ctx.lineWidth = 2.5;
    ctx.strokeRect(x, y, W, H);
  });
  return skipped;
}
