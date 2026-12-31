// ---------------------------------------------------------------------------
// Compose l'image : pays, organisations, noms, loupes, flèches, notes, légende, titre. Le même code sert à
// l'aperçu (petite taille) et au téléchargement (grande taille) : on voit ce qu'on obtient.
// ---------------------------------------------------------------------------

import { flagSvgSpan, frenchCountryName } from "../countryNames";
import { mainPolygon } from "../groupMarkers";
import * as d3 from "d3";
import { inRegion, REGIONS } from "../mapRegions";
import { yearRange } from "../mapLegendModel";
import { ecrireMentionPng, MENTION_PNG, tailleMentionPng } from "../pngProvenance";
import type { Atlas, Block, CountryRef, GroupItem, Indicator, Territory } from "../mapData";
import { hatch, legend, stripes, titleBox, type Rect } from "./cartouches";
import { buildGeo, camera, toImage, toMap, type Camera, type Geo, type Land } from "./geometrie";
import { buildTheme, FONT, formatOf, lookOf, valueText, type Look, type Settings, type Theme } from "./modele";

export type Data = {
  lands: Territory[];
  atlas: Atlas;
  indicator: Indicator | null;
  groups: Block[];
  items: GroupItem[];
  countries: CountryRef[];
  flags: Map<string, HTMLImageElement>;
};

/** Drapeaux des membres, seulement si l'écran les affiche. */
export async function loadFlags(items: GroupItem[], countries: CountryRef[]): Promise<Map<string, HTMLImageElement>> {
  const flags = new Map<string, HTMLImageElement>();
  if (document.body.dataset.groupStyle !== "drapeaux") return flags;
  const refs = new Map(countries.map((c) => [c.isoA3, c]));
  for (const it of items) {
    const ref = refs.get(it.iso3);
    const svg = ref && !flags.has(it.iso3) ? flagSvgSpan(ref.slug, ref.iso2)?.querySelector("svg") : null;
    if (!svg) continue;
    if (!svg.getAttribute("viewBox")) svg.setAttribute("viewBox", `0 0 ${svg.getAttribute("width")} ${svg.getAttribute("height")}`);
    for (const [k, v] of [["xmlns", "http://www.w3.org/2000/svg"], ["preserveAspectRatio", "none"], ["width", "600"], ["height", "400"]]) svg.setAttribute(k, v);
    const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svg)], { type: "image/svg+xml;charset=utf-8" }));
    const img = new Image();
    img.src = url;
    await img.decode().then(() => flags.set(it.iso3, img), () => undefined);
    URL.revokeObjectURL(url);
  }
  return flags;
}

export const countryName = (l: Land) => {
  const site = frenchCountryName(l.f.properties.name);
  return site === l.f.properties.name ? l.frenchName : site;
};

/** Ce qu'on peut saisir sur l'aperçu, avec sa boîte en pixels de l'image. */
export type Hit = Rect & { key: string };
export type Frame = { hits: Hit[]; camera: Camera; geo: Geo; theme: Theme | null; w: number; h: number; subtitle: string; legendTitle: string; legendSource: string; legendLabels: string[] };

const studiedCache = new WeakMap<GeoJSON.Polygon, Territory | null>();
function studiedPart(part: GeoJSON.Polygon, iso3: string, data: Data, regionId: string): boolean {
  let land = studiedCache.get(part);
  if (land === undefined) {
    const center = d3.geoCentroid(part);
    land = data.lands.find((f) => d3.geoContains(f, center)) ?? data.lands.find((f) => f.properties.iso_a3 === iso3) ?? null;
    studiedCache.set(part, land);
  }
  return !!land && inRegion(REGIONS.find((r) => r.id === regionId)!, land.properties);
}

type GroupShape = { item: GroupItem; path: Path2D; bounds: [[number, number], [number, number]] };
const groupCache = new WeakMap<Geo, GroupShape[]>();
function groupShapes(geo: Geo, data: Data, regionId: string): GroupShape[] {
  let shapes = groupCache.get(geo);
  if (shapes) return shapes;
  const world = regionId === "monde";
  shapes = [...data.items].sort((a, b) => a.slot - b.slot).flatMap((item) => {
    // Chaque territoire est traité à part, pour que le Groenland suive la zone étudiée et pas le continent du Danemark.
    const g = item.feature.geometry;
    const parts: GeoJSON.Polygon[] = g.type === "MultiPolygon" ? g.coordinates.map((c) => ({ type: "Polygon", coordinates: c })) : [g as GeoJSON.Polygon];
    const shown = world ? parts : parts.filter((p) => studiedPart(p, item.iso3, data, regionId));
    if (!shown.length) return [];
    const geometry: GeoJSON.MultiPolygon = { type: "MultiPolygon", coordinates: shown.map((p) => p.coordinates) };
    const main = mainPolygon(item.feature, item.iso3) as GeoJSON.Feature;
    const c = d3.geoBounds(main);
    const a = geo.project([c[0][0], c[1][1]]), b = geo.project([c[1][0], c[0][1]]);
    return [{ item, path: geo.path(geometry), bounds: [a, b] as GroupShape["bounds"] }];
  });
  groupCache.set(geo, shapes);
  return shapes;
}

type View = { s: number; tx: number; ty: number };

/** Dessine pays, lacs et organisations (carte principale et loupes) ; `r` = pixels réels par pixel de l'image. */
function paintMap(ctx: CanvasRenderingContext2D, r: number, v: View, geo: Geo, data: Data, s: Settings, theme: Theme | null, look: Look) {
  ctx.setTransform(r * v.s, 0, 0, r * v.s, r * v.tx, r * v.ty);
  ctx.lineJoin = "round";
  const hatched = data.indicator ? hatch(ctx, look.hatch, 1 / v.s) : null;
  ctx.lineWidth = s.borderWidth / v.s;
  ctx.strokeStyle = look.border;
  for (const l of geo.lands) {
    const known = !!data.indicator?.entries.has(l.iso);
    const missing = l.studied && !!data.indicator && !known && s.noDataRow;
    const own = s.countries[l.iso]?.color;
    ctx.fillStyle = own ?? (!l.studied ? look.outside : missing ? look.panel : (theme?.fills?.get(l.iso) ?? look.land));
    ctx.fill(l.path);
    if (missing && !own) {
      ctx.fillStyle = hatched!;
      ctx.fill(l.path);
    }
    if (s.borderWidth) ctx.stroke(l.path);
  }
  ctx.fillStyle = look.sea;
  ctx.fill(geo.lakes);
  // Organisations : la première remplit le pays, les suivantes le rayent.
  const style = document.body.dataset.groupStyle || "aplat";
  const single = data.groups.length === 1;
  for (const { item: it, path, bounds } of groupShapes(geo, data, s.region)) {
    const color = s.countries[it.iso3]?.color ?? (single ? s.accent : it.color);
    ctx.save();
    const flag = style === "drapeaux" && it.slot === 0 ? data.flags.get(it.iso3) : undefined;
    if (flag) {
      ctx.save();
      ctx.clip(path);
      ctx.globalAlpha = it.rank > 0 ? 0.4 : 1;
      ctx.drawImage(flag, bounds[0][0], bounds[0][1], bounds[1][0] - bounds[0][0], bounds[1][1] - bounds[0][1]);
      ctx.restore();
    } else if (style !== "drapeaux") {
      ctx.globalAlpha = it.rank > 1 ? 0.25 : it.rank > 0 ? 0.45 : 1;
      ctx.fillStyle = it.slot === 0 ? color : stripes(ctx, color, 1 / v.s);
      ctx.fill(path);
    }
    ctx.globalAlpha = 1;
    ctx.strokeStyle = style === "drapeaux" || it.rank > 0 ? color : look.border;
    ctx.lineWidth = (style === "drapeaux" ? 2 + (it.slots - it.slot - 1) * 4 : it.rank > 0 ? 2 : 1) / v.s;
    if (it.rank > 0) ctx.setLineDash((it.rank > 1 ? [3, 5] : [8, 4]).map((d) => d / v.s));
    ctx.stroke(path);
    ctx.restore();
  }
  ctx.setTransform(r, 0, 0, r, 0, 0);
}

const overlaps = (a: Rect, b: Rect) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

/** Noms (et valeurs) des pays : les choisis d'abord, toujours écrits ; les automatiques seulement s'il reste de la place. */
function paintNames(ctx: CanvasRenderingContext2D, cam: Camera, geo: Geo, data: Data, s: Settings, look: Look, w: number, h: number, taken: Rect[], hits: Hit[]) {
  const members = new Set(data.items.map((i) => i.iso3));
  const colored = (iso: string) =>
    s.countries[iso]?.color ? true : data.indicator ? (data.indicator.unit === "oui/non" ? !!data.indicator.entries.get(iso)?.v : data.indicator.entries.has(iso)) : members.has(iso);
  const list = geo.lands
    .map((l) => {
      const t = s.countries[l.iso] ?? {};
      const auto = l.studied && (s.names === "tous" || (s.names === "colores" && colored(l.iso)));
      return { l, t, forced: t.name === true, shown: t.name ?? auto };
    })
    .filter((o) => o.shown)
    .sort((a, b) => Number(b.forced) - Number(a.forced) || b.l.area - a.l.area);
  const placed = [...taken];
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.lineJoin = "round";
  for (const { l, t, forced } of list) {
    const anchor = toImage(cam, l.label);
    const x = anchor[0] + (t.dx ?? 0) * cam.s, y = anchor[1] + (t.dy ?? 0) * cam.s;
    if (x < 0 || y < 0 || x > w || y > h) continue;
    const area = l.area * cam.s * cam.s;
    const size = Math.round(Math.max(21, Math.min(Math.sqrt(area) / 9, 38)) * s.nameSize);
    const name = t.text?.trim() || countryName(l);
    const nameFont = `600 ${size}px ${FONT}`;
    ctx.font = nameFont;
    const moved = !!(t.dx || t.dy);
    // Un nom automatique ne s'écrit que s'il tient à peu près dans son pays.
    if (!forced && !moved && ctx.measureText(name).width ** 1.25 * size * 0.14 > area) continue;
    const lines = [{ text: name, font: nameFont, size }];
    const wantsValue = (t.value ?? s.values) && data.indicator && data.indicator.unit !== "oui/non" && data.indicator.entries.has(l.iso);
    if (wantsValue) lines.push({ text: valueText(data.indicator!, l.iso), font: `400 ${size - 2}px ${FONT}`, size: size - 2 });
    const box = () => {
      const bw = Math.max(...lines.map((n) => ((ctx.font = n.font), ctx.measureText(n.text).width)));
      const bh = lines.reduce((sum, n) => sum + n.size * 1.1, 0);
      return { x: x - bw / 2 - 4, y: y - bh / 2 - 2, w: bw + 8, h: bh + 4 };
    };
    let rect = box();
    if (!forced && !moved && placed.some((p) => overlaps(rect, p))) {
      if (lines.length < 2) continue;
      lines.pop();
      rect = box();
      if (placed.some((p) => overlaps(rect, p))) continue;
    }
    placed.push(rect);
    hits.push({ ...rect, key: "nom:" + l.iso });
    if (moved && Math.hypot(x - anchor[0], y - anchor[1]) > rect.h) {
      // Nom déplacé loin de son pays : un trait fin l'y rattache.
      ctx.strokeStyle = look.ink;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(anchor[0], anchor[1]);
      ctx.lineTo(Math.max(rect.x, Math.min(anchor[0], rect.x + rect.w)), Math.max(rect.y, Math.min(anchor[1], rect.y + rect.h)));
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(anchor[0], anchor[1], 4, 0, 2 * Math.PI);
      ctx.fillStyle = look.ink;
      ctx.fill();
    }
    let cy = rect.y + 2;
    for (const n of lines) {
      ctx.font = n.font;
      cy += (n.size * 1.1) / 2;
      ctx.strokeStyle = look.halo;
      ctx.lineWidth = n.size * 0.24;
      ctx.strokeText(n.text, x, cy);
      ctx.fillStyle = look.ink;
      ctx.fillText(n.text, x, cy);
      cy += (n.size * 1.1) / 2;
    }
  }
}

export const INSET = { w: 330, h: 290 };

/** Place libre la plus proche du pays, en évitant les cartouches et, autant que possible, les terres. */
function placeInset(at: [number, number], taken: Rect[], busy: (r: Rect) => number, w: number, h: number): Rect {
  let best: Rect = { x: w - INSET.w - 30, y: 30, ...INSET };
  let score = Infinity;
  for (let d = 280; d <= 1300; d += 85) {
    for (let a = 0; a < 24; a++) {
      const r: Rect = { x: at[0] + d * Math.cos((a * Math.PI) / 12) - INSET.w / 2, y: at[1] + d * Math.sin((a * Math.PI) / 12) - INSET.h / 2, ...INSET };
      if (r.x < 20 || r.y < 20 || r.x + r.w > w - 20 || r.y + r.h > h - 40) continue;
      if (taken.some((t) => overlaps(r, { x: t.x - 14, y: t.y - 14, w: t.w + 28, h: t.h + 28 }))) continue;
      const sc = d + busy(r) * 700;
      if (sc < score) [best, score] = [r, sc];
    }
  }
  return best;
}

/** Repère rapide des zones occupées par des terres, sur une toute petite copie. */
function landMask(geo: Geo, cam: Camera, w: number, h: number): (r: Rect) => number {
  const k = 1 / 16;
  const c = document.createElement("canvas");
  c.width = Math.ceil(w * k);
  c.height = Math.ceil(h * k);
  const t = c.getContext("2d", { willReadFrequently: true })!;
  t.setTransform(k * cam.s, 0, 0, k * cam.s, k * cam.tx, k * cam.ty);
  for (const l of geo.lands) if (l.studied) t.fill(l.path);
  const px = t.getImageData(0, 0, c.width, c.height).data;
  return (r) => {
    let n = 0;
    for (let i = 0; i < 6; i++) for (let j = 0; j < 5; j++) if (px[(Math.floor((r.y + (r.h * j) / 4) * k) * c.width + Math.floor((r.x + (r.w * i) / 5) * k)) * 4 + 3] > 0) n++;
    return n / 30;
  };
}

function arrow(ctx: CanvasRenderingContext2D, a: [number, number], b: [number, number], color: string, width: number, dashed: boolean, halo: string) {
  const angle = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const head = width * 3.5;
  const stroke = (c: string, extra: number) => {
    ctx.strokeStyle = ctx.fillStyle = c;
    ctx.lineWidth = width + extra;
    ctx.lineCap = "round";
    ctx.setLineDash(dashed && !extra ? [width * 2.5, width * 2] : []);
    ctx.beginPath();
    ctx.moveTo(a[0], a[1]);
    ctx.lineTo(b[0] - Math.cos(angle) * head * 0.7, b[1] - Math.sin(angle) * head * 0.7);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.moveTo(b[0], b[1]);
    ctx.lineTo(b[0] - head * Math.cos(angle - 0.45), b[1] - head * Math.sin(angle - 0.45));
    ctx.lineTo(b[0] - head * Math.cos(angle + 0.45), b[1] - head * Math.sin(angle + 0.45));
    ctx.closePath();
    ctx.fill();
    if (extra) ctx.stroke();
  };
  stroke(halo, 5);
  stroke(color, 0);
}

/** `ctx` : canvas de taille (format × r). Renvoie ce qu'on peut saisir et la façon de passer image ↔ carte. */
export function render(ctx: CanvasRenderingContext2D, data: Data, s: Settings, r: number): Frame {
  const { w, h } = formatOf(s.format);
  const look = lookOf(s);
  const region = REGIONS.find((x) => x.id === s.region) ?? REGIONS[0];
  const geo = buildGeo(region, data.lands, data.atlas);
  const cam = camera(geo, !region.box, s.view, w, h);
  const years = yearRange(geo.lands.filter((l) => l.studied).flatMap((l) => data.indicator?.entries.get(l.iso)?.y ?? []));
  const theme = data.indicator ? buildTheme(data.indicator, s, years) : null;

  ctx.setTransform(r, 0, 0, r, 0, 0);
  ctx.fillStyle = look.sea;
  ctx.fillRect(0, 0, w, h);
  paintMap(ctx, r, cam, geo, data, s, theme, look);

  // Cartouches : leur place est connue avant les noms, pour que ceux-ci les évitent.
  const hits: Hit[] = [];
  const at = (key: string, dx: number, dy: number, bw: number, bh: number): Rect => {
    const m = s.spots[key];
    return { x: Math.max(0, Math.min(m ? m.fx * w : dx, w - bw)), y: Math.max(0, Math.min(m ? m.fy * h : dy, h - bh)), w: bw, h: bh };
  };
  const single = data.groups.length === 1;
  const blocks: Block[] = [...(theme ? [theme.block] : []), ...(single ? data.groups.map((g) => ({ ...g, rows: g.rows.map((x) => ({ ...x, color: s.accent })) })) : data.groups)];
  if (data.groups.length > 1 && document.body.dataset.groupStyle !== "drapeaux" && data.items.some((i) => i.slot > 0)) {
    blocks.push({ title: "Plusieurs organisations", lines: ["Un pays rayé appartient aussi à l'organisation de la couleur des rayures."], rows: [] });
  }
  if (region.box) blocks.push({ title: "", lines: [], rows: [{ label: "Hors de la zone étudiée", color: look.outside, rank: 0 }] });
  const legendTitle = blocks[0]?.title ?? "";
  const legendSource = theme?.block.lines.join("\n") ?? "";
  if (s.legendTitle !== null && blocks[0]) blocks[0] = { ...blocks[0], title: s.legendTitle };
  const legendLabels = blocks.flatMap((b) => b.rows.map((x) => x.label));
  const shownBlocks = blocks.map((b) => ({ ...b, rows: b.rows.map((x) => ({ ...x, label: s.legendLabels[x.label] ?? x.label })) }));

  const extra = data.indicator && data.groups.length ? data.groups.map((g) => g.title).join(", ") : "";
  const subtitle = s.subtitle ?? [region.label, years, extra].filter(Boolean).join(" · ");
  const taken: Rect[] = [];
  const title = s.showTitle && (s.title || subtitle) ? titleBox(s.title, subtitle, s.titleSize, s.titlePanel, w - 60, look) : null;
  const titleRect = title && at("titre", 30, 30, title.w, title.h);
  if (titleRect) taken.push(titleRect);
  const key = s.showLegend && blocks.length ? legend(shownBlocks, s.legendSize, s.legendFlat, s.legendPanel, w - 60, s.legendFlat ? h / 2 : h - (titleRect?.h ?? 0) - 90, look) : null;
  const keyRect = key && at("legende", 30, h - key.h - 30, key.w, key.h);
  if (keyRect) taken.push(keyRect);

  // Loupes : les mêmes contours, agrandis autour du pays.
  const insets = s.insets.map((iso) => geo.byIso.get(iso)).filter((l): l is Land => !!l);
  const busy = insets.some((l) => !s.spots["loupe:" + l.iso]) ? landMask(geo, cam, w, h) : () => 0;
  const drawn: { l: Land; rect: Rect; from: [number, number] }[] = [];
  for (const l of insets) {
    const from = toImage(cam, l.center);
    if (from[0] < 0 || from[0] > w || from[1] < 0 || from[1] > h) continue;
    const auto = s.spots["loupe:" + l.iso] ? { x: 0, y: 0 } : placeInset(from, taken, (rr) => busy(rr) + (drawn.some((d) => d.from[0] > rr.x && d.from[0] < rr.x + rr.w && d.from[1] > rr.y && d.from[1] < rr.y + rr.h) ? 2 : 0), w, h);
    const rect = at("loupe:" + l.iso, auto.x, auto.y, INSET.w, INSET.h);
    taken.push(rect);
    drawn.push({ l, rect, from });
  }

  paintNames(ctx, cam, geo, data, s, look, w, h - 36, taken, hits);

  if (theme) {
    for (const c of theme.circles) {
      const l = geo.byIso.get(c.iso);
      if (!l || !l.studied) continue;
      const p = toImage(cam, l.center);
      ctx.beginPath();
      ctx.arc(p[0], p[1], Math.max(c.r, 2.5), 0, 2 * Math.PI);
      ctx.fillStyle = c.color;
      ctx.globalAlpha = 0.6;
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }

  for (const a of s.arrows.filter((x) => x.zone === s.region)) {
    const from = toImage(cam, [a.x1, a.y1]), to = toImage(cam, [a.x2, a.y2]);
    arrow(ctx, from, to, a.color, a.width, a.dashed, look.halo);
    for (const [end, p] of [["debut", from], ["fin", to]] as const) hits.push({ key: `fleche:${a.id}:${end}`, x: p[0] - 24, y: p[1] - 24, w: 48, h: 48 });
    for (const t of [0.3, 0.5, 0.7]) hits.push({ key: `fleche:${a.id}:tout`, x: from[0] + (to[0] - from[0]) * t - 24, y: from[1] + (to[1] - from[1]) * t - 24, w: 48, h: 48 });
  }

  for (const { l, rect, from } of drawn) {
    const end: [number, number] = [Math.max(rect.x, Math.min(from[0], rect.x + rect.w)), Math.max(rect.y, Math.min(from[1], rect.y + rect.h))];
    const angle = Math.atan2(end[1] - from[1], end[0] - from[0]);
    ctx.strokeStyle = look.ink;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(from[0], from[1], 12, 0, 2 * Math.PI);
    ctx.moveTo(from[0] + 12 * Math.cos(angle), from[1] + 12 * Math.sin(angle));
    ctx.lineTo(end[0], end[1]);
    ctx.stroke();
    ctx.save();
    ctx.beginPath();
    ctx.rect(rect.x, rect.y, rect.w, rect.h);
    ctx.clip();
    ctx.fillStyle = look.sea;
    ctx.fill();
    const [[x0, y0], [x1, y1]] = l.bounds;
    // Plafond d'agrandissement : un micro-État garde un peu de son voisinage.
    const zs = Math.min((INSET.w - 150) / (x1 - x0 || 1), (INSET.h - 135) / (y1 - y0 || 1), 60);
    const v = { s: zs, tx: rect.x + INSET.w / 2 - ((x0 + x1) / 2) * zs, ty: rect.y + (INSET.h - 82) / 2 - ((y0 + y1) / 2) * zs };
    paintMap(ctx, r, v, geo, data, s, theme, look);
    // Contour appuyé : le pays agrandi se distingue même s'il a la couleur de ses voisins.
    ctx.setTransform(r * zs, 0, 0, r * zs, r * v.tx, r * v.ty);
    ctx.strokeStyle = look.ink;
    ctx.lineWidth = 3.5 / zs;
    ctx.stroke(l.path);
    ctx.setTransform(r, 0, 0, r, 0, 0);
    ctx.fillStyle = look.panel;
    ctx.fillRect(rect.x, rect.y + rect.h - 82, rect.w, 82);
    ctx.fillStyle = look.ink;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `700 28px ${FONT}`;
    ctx.fillText(s.countries[l.iso]?.text?.trim() || countryName(l), rect.x + rect.w / 2, rect.y + rect.h - 56, rect.w - 16);
    ctx.font = `26px ${FONT}`;
    ctx.fillText(data.indicator ? valueText(data.indicator, l.iso) : "", rect.x + rect.w / 2, rect.y + rect.h - 24, rect.w - 16);
    ctx.restore();
    ctx.strokeStyle = look.ink;
    ctx.lineWidth = 2.5;
    ctx.strokeRect(rect.x, rect.y, rect.w, rect.h);
    hits.push({ ...rect, key: "loupe:" + l.iso });
  }

  if (key && keyRect) {
    key.draw(ctx, keyRect);
    hits.push({ ...keyRect, key: "legende" });
  }
  if (title && titleRect) {
    title.draw(ctx, titleRect);
    hits.push({ ...titleRect, key: "titre" });
  }

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.lineJoin = "round";
  for (const n of s.notes.filter((x) => x.zone === s.region)) {
    const p = toImage(cam, [n.x, n.y]);
    ctx.font = `${n.bold ? 700 : 400} ${n.size}px ${FONT}`;
    const rows = n.text.split("\n");
    const bw = Math.max(20, ...rows.map((t) => ctx.measureText(t).width)), bh = rows.length * n.size * 1.2;
    rows.forEach((t, i) => {
      const y = p[1] - bh / 2 + n.size * 1.2 * (i + 0.5);
      ctx.strokeStyle = look.halo;
      ctx.lineWidth = n.size * 0.24;
      ctx.strokeText(t, p[0], y);
      ctx.fillStyle = n.color;
      ctx.fillText(t, p[0], y);
    });
    hits.push({ key: "note:" + n.id, x: p[0] - bw / 2 - 6, y: p[1] - bh / 2 - 4, w: bw + 12, h: bh + 8 });
  }

  ctx.font = `24px ${FONT}`;
  ctx.textAlign = "right";
  ctx.textBaseline = "bottom";
  ctx.fillStyle = look.ink2;
  // Le crédit du fond laisse le coin à la mention du site.
  const corner = ctx.measureText(MENTION_PNG).width * (tailleMentionPng(w) / 24);
  ctx.fillText("Fond : Natural Earth · Projection de Miller", w - 16 - corner - 40, h - 10);
  ecrireMentionPng(ctx, { droite: w - 16, bas: h - 10, taille: tailleMentionPng(w), couleur: look.ink2, halo: look.halo, police: FONT });

  return { hits, camera: cam, geo, theme, w, h, subtitle, legendTitle, legendSource, legendLabels };
}

/** Pays sous un point de l'image (les micro-États gagnent à petite distance). */
export function countryAt(frame: Frame, ctx: CanvasRenderingContext2D, x: number, y: number): Land | null {
  const [mx, my] = toMap(frame.camera, [x, y]);
  let near: Land | null = null;
  let best = 16 / frame.camera.s;
  for (const l of frame.geo.lands) {
    const size = Math.max(l.bounds[1][0] - l.bounds[0][0], l.bounds[1][1] - l.bounds[0][1]);
    const d = Math.hypot(l.center[0] - mx, l.center[1] - my);
    if (size * frame.camera.s < 30 && d < best) [near, best] = [l, d];
  }
  if (near) return near;
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const found = frame.geo.lands.find((l) => ctx.isPointInPath(l.path, mx, my)) ?? null;
  ctx.restore();
  return found;
}
