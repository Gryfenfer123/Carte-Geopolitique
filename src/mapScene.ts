// ---------------------------------------------------------------------------
// La carte exportée (16:9) : projection, fond redessiné seulement quand il change, puis titre, légende et
// loupes posés par-dessus et déplaçables. Sert à l'aperçu et au téléchargement : on voit ce qu'on obtient.
// ---------------------------------------------------------------------------

import { ecrireMentionPng, MENTION_PNG, tailleMentionPng } from "./pngProvenance";
import * as d3 from "d3";
import { flagSvgSpan, frenchCountryName } from "./countryNames";
import { miller, paintLabels, paintLakes, type Atlas } from "./mapBackdrop";
import { mainPolygon } from "./groupMarkers";
import { boxOutline, inRegion, type Region } from "./mapRegions";
import { drawLegend, drawTitle, hatch, legendLayout, titleLayout, type Rect } from "./mapCards";
import { drawInset, INSET, placeInset } from "./mapInsets";
import { yearRange } from "./mapLegendModel";
import { FONT, type Look } from "./mapLooks";
import { buildTheme, isSymbolMap, valueText, type Classing, type Theme } from "./mapStyle";
import type { Block, CountryRef, GroupItem, Indicator, Territory } from "./mapData";

export const WIDTH = 3200;
export const HEIGHT = 1800;

export type Data = {
  lands: Territory[];
  atlas: Atlas;
  indicator: Indicator | null;
  groups: Block[];
  items: GroupItem[];
  countries: CountryRef[];
  flags: Map<string, HTMLImageElement>;
};
export type Point = { x: number; y: number };
export type Shift = { k: number; x: number; y: number };
export type Settings = Classing & {
  region: Region;
  look: Look;
  names: boolean; // noms des pays mis en avant
  values: boolean; // valeur écrite sous chaque nom
  accent: string; // couleur des pays mis en avant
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

// Le planisphère courant est coupé dans le Pacifique (méridien central 11° E) : la Russie reste d'un seul tenant.
const WORLD = { west: -168.99, east: 190.99, south: -57, north: 84 };

/** Carte à plat (projection de Miller), centrée sur la zone puis cadrée sur elle. */
function frame(region: Region, view: Settings["view"], leftRoom: number): d3.GeoProjection {
  const box = region.box ?? WORLD;
  const projection = miller().rotate([-(box.west + box.east) / 2, 0]);
  const outline: GeoJSON.MultiPoint = { type: "MultiPoint", coordinates: boxOutline(box, 72) };
  if (!region.box) projection.fitExtent([[10, 240], [WIDTH - 10, HEIGHT - 30]], outline);
  else {
    // La zone est centrée sur l'image ; on ne la pousse à droite que si la légende la recouvrirait.
    projection.fitExtent([[40, 40], [WIDTH - 40, HEIGHT - 40]], outline);
    if (d3.geoPath(projection).bounds(outline)[0][0] < leftRoom) projection.fitExtent([[leftRoom, 40], [WIDTH - 40, HEIGHT - 40]], outline);
  }
  const [tx, ty] = projection.translate();
  return projection
    .scale(projection.scale() * view.k)
    .translate([WIDTH / 2 + (tx - WIDTH / 2) * view.k + view.dx, HEIGHT / 2 + (ty - HEIGHT / 2) * view.k + view.dy]);
}

const canvasOf = (w: number, h: number) => Object.assign(document.createElement("canvas"), { width: w, height: h });

/** Dessine les pays, les organisations et les cercles (carte principale comme loupes). */
function paint(ctx: CanvasRenderingContext2D, projection: d3.GeoProjection, data: Data, region: Region, theme: Theme | null, look: Look) {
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
    ctx.fillStyle = !studied ? look.outside : missing ? look.panel : (theme?.fills?.get(iso) ?? look.land);
    ctx.fill();
    if (missing) {
      ctx.fillStyle = hatch(ctx, look.hatch);
      ctx.fill();
    }
    ctx.strokeStyle = look.border;
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
  paintLakes(ctx, projection, data.atlas, look);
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
      ctx.globalAlpha = it.rank > 1 ? 0.25 : it.rank > 0 ? 0.45 : 1;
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
}

function paintCircles(ctx: CanvasRenderingContext2D, projection: d3.GeoProjection, data: Data, region: Region, theme: Theme | null) {
  if (!theme || !data.indicator) return;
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
  let items = data.items;
  let look: Look;

  /** Redessine le fond et recalcule les tailles ; les positions choisies à la main sont conservées. */
  function update(s: Settings) {
    const years = yearRange(
      data.lands.filter((f) => inRegion(s.region, f.properties)).flatMap((f) => data.indicator?.entries.get(f.properties.iso_a3)?.y ?? [])
    );
    look = s.look;
    const theme = data.indicator ? buildTheme(data.indicator, s, years, look, s.accent) : null;
    const single = data.groups.length === 1;
    items = single ? data.items.map((i) => ({ ...i, color: s.accent })) : data.items;
    const groups = single ? data.groups.map((g) => ({ ...g, rows: g.rows.map((r) => ({ ...r, color: s.accent })) })) : data.groups;
    blocks = [...(theme ? [theme.block] : []), ...groups];
    if (data.groups.length > 1 && document.body.dataset.groupStyle !== "drapeaux" && data.items.some((i) => i.slot > 0)) {
      blocks.push({ title: "Plusieurs organisations", lines: ["Un pays rayé appartient aussi à l'organisation de la couleur des rayures."], rows: [] });
    }
    if (s.region.box) blocks.push({ title: "", lines: [], rows: [{ label: "Hors de la zone étudiée", color: look.outside, rank: 0 }] });
    legendSize = legendLayout(blocks, HEIGHT - 260, look);

    const extra = data.indicator && data.groups.length ? data.groups.map((g) => g.title).join(", ") : "";
    const sub = s.subtitle ?? [s.region.label, years, extra].filter(Boolean).join(" · ");
    const t = titleLayout(s.title, sub);
    title = { text: s.title, sub, size: t.size };

    const projection = frame(s.region, s.view, blocks.length ? legendSize.w + 60 : 40);
    const ctx = base.getContext("2d")!;
    ctx.fillStyle = look.sea;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    const shown = { ...data, items };
    paint(ctx, projection, shown, s.region, theme, look);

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
    // Pour placer les loupes : on repère les zones vides sur une petite copie du fond (bien plus rapide).
    const SCALE = 8;
    const small = canvasOf(WIDTH / SCALE, HEIGHT / SCALE);
    const sctx = small.getContext("2d", { willReadFrequently: true })!;
    if (s.insets.length) sctx.drawImage(base, 0, 0, small.width, small.height);
    const pixels = s.insets.length ? sctx.getImageData(0, 0, small.width, small.height).data : new Uint8ClampedArray();
    const empty = [look.sea, look.outside].map((c) => d3.rgb(c));
    const busy = (r: Rect) => {
      let n = 0;
      for (let i = 0; i < 6; i++) {
        for (let j = 0; j < 5; j++) {
          const o = (Math.floor((r.y + (r.h * j) / 4) / SCALE) * small.width + Math.floor((r.x + (r.w * i) / 5) / SCALE)) * 4;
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
      ictx.fillStyle = look.sea;
      ictx.fillRect(0, 0, INSET.w, INSET.h);
      const zoom = miller().rotate([-lon, 0]).fitExtent([[75, 35], [INSET.w - 75, INSET.h - 100]], polygon);
      // Plafond d'agrandissement : un micro-État garde un peu de son voisinage.
      if (zoom.scale() > 50000) {
        zoom.scale(50000);
        const c = zoom([lon, lat])!;
        const [tx, ty] = zoom.translate();
        zoom.translate([tx + INSET.w / 2 - c[0], ty + (INSET.h - 82) / 2 - c[1]]);
      }
      paint(ictx, zoom.clipExtent([[0, 0], [INSET.w, INSET.h]]), shown, s.region, theme, look);
      // Contour appuyé : le pays agrandi se distingue même s'il a la couleur de ses voisins.
      ictx.beginPath();
      d3.geoPath(zoom, ictx)(polygon);
      ictx.strokeStyle = look.ink;
      ictx.lineWidth = 3.5;
      ictx.stroke();
      const value = data.indicator ? valueText(data.indicator, iso) : "";
      const auto = placeInset(at, [...boxes.values()], (r) => busy(r) + (anchors.some((a) => a[0] > r.x && a[0] < r.x + r.w && a[1] > r.y && a[1] < r.y + r.h) ? 2 : 0), WIDTH, HEIGHT);
      put("inset:" + iso, auto.x, auto.y, INSET.w, INSET.h);
      anchors.push(at);
      insets.push({ iso, image, at, name, value });
    }
    // S'il y a des pays mis en avant (organisation, « membre »), on ne nomme qu'eux.
    const members = new Set(data.items.map((i) => i.iso3));
    const highlighted = (iso: string) =>
      data.indicator ? data.indicator.unit !== "oui/non" || !!data.indicator.entries.get(iso)?.v : !members.size || members.has(iso);
    if (s.names || s.values) {
      paintLabels(ctx, projection, data.lands, data.atlas, look, {
        named: (f) => inRegion(s.region, f.properties) && highlighted(f.properties.iso_a3),
        value: s.values && data.indicator && data.indicator.unit !== "oui/non" ? (iso) => (data.indicator!.entries.has(iso) ? valueText(data.indicator!, iso) : "") : null,
        taken: [...boxes.values()],
        width: WIDTH,
        height: HEIGHT,
      });
    }
    paintCircles(ctx, projection, data, s.region, theme);
    ctx.font = `24px ${FONT}`;
    ctx.textAlign = "right";
    ctx.textBaseline = "bottom";
    ctx.fillStyle = look.ink2;
    // Le crédit du fond laisse le coin à la mention du site (écrite par draw, par-dessus tout).
    const corner = ctx.measureText(MENTION_PNG).width * (tailleMentionPng(WIDTH) / 24);
    ctx.fillText("Fond : Natural Earth · Projection de Miller", WIDTH - 16 - corner - 40, HEIGHT - 10);
  }

  /** Compose l'image. `v` déplace et agrandit le seul fond pendant un recadrage (le net revient ensuite). */
  function draw(ctx: CanvasRenderingContext2D, v: Shift = { k: 1, x: 0, y: 0 }) {
    const at = (p: [number, number]): [number, number] => [p[0] * v.k + v.x, p[1] * v.k + v.y];
    ctx.fillStyle = look.sea;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    ctx.drawImage(base, v.x, v.y, WIDTH * v.k, HEIGHT * v.k);
    for (const i of insets) {
      drawInset(ctx, i.image, boxes.get("inset:" + i.iso)!, at(i.at), i.name, i.value, look);
    }
    const legend = boxes.get("legend");
    if (legend) drawLegend(ctx, blocks, legend, legendSize.u, look);
    drawTitle(ctx, title.text, title.sub, boxes.get("title")!, title.size, look);
    ecrireMentionPng(ctx, { droite: WIDTH - 16, bas: HEIGHT - 10, taille: tailleMentionPng(WIDTH), couleur: look.ink2, halo: look.halo, police: FONT });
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
