// ---------------------------------------------------------------------------
// La carte exportée (16:9) : projection, fond redessiné seulement quand il change, puis titre, légende et
// loupes posés par-dessus et déplaçables. Sert à l'aperçu et au téléchargement : on voit ce qu'on obtient.
// ---------------------------------------------------------------------------

import * as d3 from "d3";
import { flagSvgSpan, frenchCountryName } from "./countryNames";
import { mainPolygon } from "./groupMarkers";
import { boxOutline, inRegion, type Region } from "./mapRegions";
import { drawLegend, drawTitle, hatch, legendLayout, titleLayout, type Rect } from "./mapCards";
import { drawInset, INSET, placeInset } from "./mapInsets";
import { yearRange } from "./mapLegendModel";
import { buildTheme, FONT, isSymbolMap, LAND, OUTSIDE, SEA, valueText, type Classing, type Theme } from "./mapStyle";
import type { Block, CountryRef, GroupItem, Indicator, Territory } from "./mapData";

export const WIDTH = 3200;
export const HEIGHT = 1800;

export type Data = {
  lands: Territory[];
  indicator: Indicator | null;
  groups: Block[];
  items: GroupItem[];
  countries: CountryRef[];
  flags: Map<string, HTMLImageElement>;
};
export type Point = { x: number; y: number };
export type Settings = Classing & {
  region: Region;
  title: string;
  subtitle: string | null; // null : sous-titre automatique
  insets: string[];
  view: { k: number; dx: number; dy: number };
  moved: Map<string, Point>; // cartouches et loupes placés à la main
};

export async function loadFlags(items: GroupItem[], countries: CountryRef[]): Promise<Map<string, HTMLImageElement>> {
  const flags = new Map<string, HTMLImageElement>();
  if (document.body.dataset.groupStyle !== "drapeaux") return flags;
  const refs = new Map(countries.map((c) => [c.isoA3, c]));
  for (const it of items) {
    const ref = refs.get(it.iso3);
    const svg = ref && !flags.has(it.iso3) ? flagSvgSpan(ref.slug, ref.iso2)?.querySelector("svg") : null;
    if (!svg) continue;
    if (!svg.getAttribute("viewBox")) svg.setAttribute("viewBox", `0 0 ${svg.getAttribute("width")} ${svg.getAttribute("height")}`);
    for (const [k, v] of [["xmlns", "http://www.w3.org/2000/svg"], ["preserveAspectRatio", "none"], ["width", "600"], ["height", "400"]]) {
      svg.setAttribute(k, v);
    }
    const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svg)], { type: "image/svg+xml;charset=utf-8" }));
    const img = new Image();
    img.src = url;
    await img.decode().then(() => flags.set(it.iso3, img), () => undefined);
    URL.revokeObjectURL(url);
  }
  return flags;
}

/**
 * Projection « Equal Earth » (surfaces justes), à plat : pour une région, le même planisphère est centré sur
 * son méridien puis cadré sur elle. Elle évite l'effet de globe.
 */
function frame(region: Region, view: Settings["view"], leftRoom: number): d3.GeoProjection {
  const box = region.box ?? { west: -179.99, east: 179.99, south: -58, north: 84 };
  const projection = d3.geoEqualEarth().rotate([region.box ? -(box.west + box.east) / 2 : 0, 0]);
  const outline: GeoJSON.MultiPoint = { type: "MultiPoint", coordinates: boxOutline(box, 72) };
  projection.fitExtent(region.box ? [[leftRoom, 40], [WIDTH - 40, HEIGHT - 40]] : [[20, 200], [WIDTH - 20, HEIGHT - 20]], outline);
  const [tx, ty] = projection.translate();
  return projection
    .scale(projection.scale() * view.k)
    .translate([WIDTH / 2 + (tx - WIDTH / 2) * view.k + view.dx, HEIGHT / 2 + (ty - HEIGHT / 2) * view.k + view.dy]);
}

const canvasOf = (w: number, h: number) => Object.assign(document.createElement("canvas"), { width: w, height: h });

/** Dessine les pays, les organisations et les cercles (carte principale comme loupes). */
function paint(ctx: CanvasRenderingContext2D, projection: d3.GeoProjection, data: Data, region: Region, theme: Theme | null, symbols: boolean) {
  const path = d3.geoPath(projection, ctx);
  const trace = (f: GeoJSON.Feature | GeoJSON.Geometry) => {
    ctx.beginPath();
    path(f);
  };
  for (const f of data.lands) {
    const iso = f.properties.iso_a3;
    const studied = inRegion(region, f.properties);
    const known = data.indicator?.entries.has(iso);
    const missing = studied && !!data.indicator && !known;
    trace(f);
    ctx.fillStyle = !studied ? OUTSIDE : missing ? "#ffffff" : (theme?.fills?.get(iso) ?? LAND);
    ctx.fill();
    if (missing) {
      ctx.fillStyle = hatch(ctx);
      ctx.fill();
    }
    ctx.strokeStyle = studied ? "#55514a" : "#c2beb6";
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  // Organisations : la première remplit le pays, les suivantes le rayent. Chaque territoire est traité à
  // part, pour que le Groenland suive la zone étudiée et pas le continent du Danemark.
  const style = document.body.dataset.groupStyle || "aplat";
  for (const it of [...data.items].sort((a, b) => a.slot - b.slot)) {
    const g = it.feature.geometry;
    const parts: GeoJSON.Polygon[] = g.type === "MultiPolygon" ? g.coordinates.map((c) => ({ type: "Polygon", coordinates: c })) : [g as GeoJSON.Polygon];
    const shown = region.box ? parts.filter((p) => studiedPart(p, it.iso3, data, region)) : parts;
    if (!shown.length) continue;
    const geometry: GeoJSON.MultiPolygon = { type: "MultiPolygon", coordinates: shown.map((p) => p.coordinates) };
    ctx.save();
    const flag = style === "drapeaux" && it.slot === 0 ? data.flags.get(it.iso3) : undefined;
    if (flag) {
      const b = path.bounds(mainPolygon(it.feature, it.iso3));
      trace(geometry);
      ctx.save();
      ctx.clip();
      ctx.globalAlpha = it.rank > 0 ? 0.4 : 1;
      ctx.drawImage(flag, b[0][0], b[0][1], b[1][0] - b[0][0], b[1][1] - b[0][1]);
      ctx.restore();
    } else if (style !== "drapeaux") {
      trace(geometry);
      ctx.globalAlpha = it.rank > 1 ? 0.17 : it.rank > 0 ? 0.35 : 0.9;
      ctx.fillStyle = it.slot === 0 ? it.color : stripes(ctx, it.color);
      ctx.fill();
    }
    trace(geometry);
    ctx.globalAlpha = 1;
    ctx.strokeStyle = style === "drapeaux" || it.rank > 0 ? it.color : "rgba(255,255,255,0.9)";
    ctx.lineWidth = style === "drapeaux" ? 2 + (it.slots - it.slot - 1) * 4 : it.rank > 0 ? 2 : 1;
    if (it.rank > 0) ctx.setLineDash(it.rank > 1 ? [3, 5] : [8, 4]);
    ctx.stroke();
    ctx.restore();
  }
  if (!symbols || !theme || !data.indicator) return;
  const byIso = new Map(data.lands.map((f) => [f.properties.iso_a3, f]));
  for (const c of theme.circles) {
    const f = byIso.get(c.iso);
    if (!f || !inRegion(region, f.properties)) continue;
    const at = projection(d3.geoCentroid(mainPolygon(f, c.iso) as GeoJSON.Feature));
    if (!at) continue;
    ctx.beginPath();
    ctx.arc(at[0], at[1], Math.max(c.r, 2.5), 0, 2 * Math.PI);
    ctx.fillStyle = c.color;
    ctx.globalAlpha = 0.6;
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}

const partCache = new WeakMap<GeoJSON.Polygon, Territory | null>();
function studiedPart(part: GeoJSON.Polygon, iso3: string, data: Data, region: Region): boolean {
  let land = partCache.get(part);
  if (land === undefined) {
    const center = d3.geoCentroid(part);
    land = data.lands.find((f) => d3.geoContains(f, center)) ?? data.lands.find((f) => f.properties.iso_a3 === iso3) ?? null;
    partCache.set(part, land);
  }
  return !!land && inRegion(region, land.properties);
}

function stripes(ctx: CanvasRenderingContext2D, color: string): CanvasPattern {
  const tile = canvasOf(36, 36);
  const t = tile.getContext("2d")!;
  t.strokeStyle = color;
  t.lineWidth = 11;
  for (const o of [-36, 0, 36]) {
    t.beginPath();
    t.moveTo(o - 9, 45);
    t.lineTo(o + 45, -9);
    t.stroke();
  }
  return ctx.createPattern(tile, "repeat")!;
}

export function createScene(data: Data) {
  const base = canvasOf(WIDTH, HEIGHT);
  const boxes = new Map<string, Rect>(); // « title », « legend », « inset:XXX »
  let insets: { iso: string; image: HTMLCanvasElement; at: [number, number]; name: string; value: string }[] = [];
  let blocks: Block[] = [];
  let legendSize = { w: 0, h: 0, u: 30 };
  let title = { text: "", sub: "", size: 72 };
  let outOfFrame: string[] = [];

  /** Redessine le fond et recalcule les tailles ; les positions choisies à la main sont conservées. */
  function update(s: Settings) {
    const years = yearRange(
      data.lands.filter((f) => inRegion(s.region, f.properties)).flatMap((f) => data.indicator?.entries.get(f.properties.iso_a3)?.y ?? [])
    );
    const theme = data.indicator ? buildTheme(data.indicator, s, years) : null;
    blocks = [...(theme ? [theme.block] : []), ...data.groups];
    if (data.groups.length > 1 && document.body.dataset.groupStyle !== "drapeaux" && data.items.some((i) => i.slot > 0)) {
      blocks.push({ title: "Plusieurs organisations", lines: ["Un pays rayé appartient aussi à l'organisation de la couleur des rayures."], rows: [] });
    }
    if (s.region.box) blocks.push({ title: "", lines: [], rows: [{ label: "Hors de la zone étudiée", color: OUTSIDE, rank: 0 }] });
    legendSize = legendLayout(blocks, HEIGHT - 260);

    const extra = data.indicator && data.groups.length ? data.groups.map((g) => g.title).join(", ") : "";
    const sub = s.subtitle ?? [s.region.label, years, extra].filter(Boolean).join(" · ");
    const t = titleLayout(s.title, sub);
    title = { text: s.title, sub, size: t.size };

    const projection = frame(s.region, s.view, blocks.length ? legendSize.w + 60 : 40);
    const ctx = base.getContext("2d", { willReadFrequently: true })!;
    ctx.fillStyle = SEA;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    paint(ctx, projection, data, s.region, theme, true);
    ctx.font = `22px ${FONT}`;
    ctx.textAlign = "right";
    ctx.textBaseline = "bottom";
    ctx.fillStyle = "#6b6f76";
    ctx.fillText("Frontières : Natural Earth · Projection Equal Earth (surfaces justes)", WIDTH - 16, HEIGHT - 10);

    boxes.clear();
    const put = (key: string, x: number, y: number, w: number, h: number) => {
      const m = s.moved.get(key);
      const r = { x: Math.max(0, Math.min(m?.x ?? x, WIDTH - w)), y: Math.max(0, Math.min(m?.y ?? y, HEIGHT - h)), w, h };
      boxes.set(key, r);
    };
    put("title", 30, 30, t.w, t.h);
    if (blocks.length) put("legend", 30, HEIGHT - legendSize.h - 30, legendSize.w, legendSize.h);

    insets = [];
    outOfFrame = [];
    const pixels = ctx.getImageData(0, 0, WIDTH, HEIGHT).data;
    const empty = [SEA, OUTSIDE].map((c) => d3.rgb(c));
    const busy = (r: Rect) => {
      let n = 0;
      for (let i = 0; i < 6; i++) {
        for (let j = 0; j < 5; j++) {
          const o = (Math.round(r.y + (r.h * j) / 4) * WIDTH + Math.round(r.x + (r.w * i) / 5)) * 4;
          if (!empty.some((c) => Math.abs(pixels[o] - c.r) + Math.abs(pixels[o + 1] - c.g) + Math.abs(pixels[o + 2] - c.b) < 8)) n++;
        }
      }
      return n / 30;
    };
    const anchors: [number, number][] = [];
    for (const iso of s.insets) {
      const f = data.lands.find((x) => x.properties.iso_a3 === iso);
      if (!f) continue;
      const name = frenchCountryName(f.properties.name);
      const polygon = mainPolygon(f, iso) as GeoJSON.Feature;
      const [lon, lat] = d3.geoCentroid(polygon);
      const at = projection([lon, lat]);
      if (!inRegion(s.region, f.properties) || !at || at[0] < 0 || at[0] > WIDTH || at[1] < 0 || at[1] > HEIGHT) {
        outOfFrame.push(name);
        continue;
      }
      const image = canvasOf(INSET.w, INSET.h);
      const ictx = image.getContext("2d")!;
      ictx.fillStyle = SEA;
      ictx.fillRect(0, 0, INSET.w, INSET.h);
      const zoom = d3.geoEqualEarth().rotate([-lon, 0]).fitExtent([[75, 35], [INSET.w - 75, INSET.h - 100]], polygon);
      // Plafond d'agrandissement : un micro-État garde un peu de son voisinage.
      if (zoom.scale() > 50000) {
        zoom.scale(50000);
        const c = zoom([lon, lat])!;
        const [tx, ty] = zoom.translate();
        zoom.translate([tx + INSET.w / 2 - c[0], ty + (INSET.h - 82) / 2 - c[1]]);
      }
      paint(ictx, zoom.clipExtent([[0, 0], [INSET.w, INSET.h]]), data, s.region, theme, false);
      // Contour appuyé : le pays agrandi se distingue même s'il a la couleur de ses voisins.
      ictx.beginPath();
      d3.geoPath(zoom, ictx)(polygon);
      ictx.strokeStyle = "#1a1714";
      ictx.lineWidth = 3.5;
      ictx.stroke();
      const value = data.indicator ? valueText(data.indicator, iso) : "";
      const auto = placeInset(at, [...boxes.values()], (r) => busy(r) + (anchors.some((a) => a[0] > r.x && a[0] < r.x + r.w && a[1] > r.y && a[1] < r.y + r.h) ? 2 : 0), WIDTH, HEIGHT);
      put("inset:" + iso, auto.x, auto.y, INSET.w, INSET.h);
      anchors.push(at);
      insets.push({ iso, image, at, name, value });
    }
  }

  /** Compose l'image. `shift` décale le seul fond pendant un recadrage à la souris. */
  function draw(ctx: CanvasRenderingContext2D, shift: Point = { x: 0, y: 0 }) {
    ctx.fillStyle = SEA;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    ctx.drawImage(base, shift.x, shift.y);
    for (const i of insets) {
      drawInset(ctx, i.image, boxes.get("inset:" + i.iso)!, [i.at[0] + shift.x, i.at[1] + shift.y], i.name, i.value);
    }
    const legend = boxes.get("legend");
    if (legend) drawLegend(ctx, blocks, legend, legendSize.u);
    drawTitle(ctx, title.text, title.sub, boxes.get("title")!, title.size);
  }

  return {
    update,
    draw,
    boxes,
    subtitle: () => title.sub,
    outOfFrame: () => outOfFrame,
    symbols: () => !!data.indicator && isSymbolMap(data.indicator),
  };
}
