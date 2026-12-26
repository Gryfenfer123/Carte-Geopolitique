// ---------------------------------------------------------------------------
// Export de la carte en image 16:9 (PNG), prête pour une diapo : titre, monde ou région (src/mapRegions.ts),
// indicateur en paliers et organisations affichés, légende, loupes facultatives (src/mapInsets.ts).
// Le module LIT ce qui est à l'écran (calques SVG et légende des organisations) : il ne dépend pas
// du détail de groups.ts.
// ---------------------------------------------------------------------------

import * as d3 from "d3";
import "./mapExport.css";
import { flagSvgSpan } from "./countryNames";
import { mainPolygon } from "./groupMarkers";
import { formatOwidNumber } from "./indicators";
import { owidCategories, owidData } from "./design/owid";
import { classBreaks, classIndex, classLabels, yearRange } from "./mapLegendModel";
import { boxOutline, inRegion, REGIONS, type Region } from "./mapRegions";
import { drawInsets, INSET_COLUMN } from "./mapInsets";
import { createInsetPicker } from "./mapInsetPicker";

type CountryRef = { isoA3: string; slug: string; iso2: string | null };
type GroupItem = { iso3: string; color: string; rank: number; slot: number; slots: number; feature: GeoJSON.Feature };
type LegendRow = { label: string; color: string; rank: number; hatch?: boolean };
type Block = { title: string; lines: string[]; rows: LegendRow[] };
type IndicatorData = { binary: boolean; block: Block; fills: Map<string, string>; values: Map<string, string>; years: string };

export type MapExportDeps = {
  button: HTMLElement;
  getFeatures: () => GeoJSON.Feature[];
  getCountries: () => CountryRef[];
  getSelectedIndicator: () => { cat: string | null; ind: string | null };
  showBanner: (text: string) => void;
};

const SEA = "#eef4f8"; // fond clair et neutre : les couleurs des pays ressortent
const OUTSIDE = "#e7e5e1"; // pays hors de la zone étudiée
const NON_MEMBER = "#c9c4b9";
const NO_DATA = "hatch";
const FONT = "'IBM Plex Sans', system-ui, sans-serif";

// --- Ce qui est affiché ------------------------------------------------------

function groupItems(): GroupItem[] {
  return d3.selectAll<SVGPathElement, GroupItem>("#group-highlights path.group-highlight").data();
}

/** Lit la légende des organisations déjà affichée à l'écran (src/groupLegend.ts). */
function groupBlocks(): Block[] {
  const host = document.getElementById("group-legend");
  if (!host || host.hidden) return [];
  return Array.from(host.querySelectorAll(".gl-org")).map((org) => ({
    title: org.querySelector(".gl-title")?.textContent || "",
    lines: [],
    rows: Array.from(org.querySelectorAll(".gl-row")).map((row) => {
      const sw = row.querySelector<HTMLElement>(".gl-swatch")!;
      return {
        label: row.textContent || "",
        color: sw.style.getPropertyValue("--gc") || "#e8b34a",
        rank: sw.classList.contains("near2") ? 2 : sw.classList.contains("near") ? 1 : 0,
      };
    }),
  }));
}

function indicatorVisible(): boolean {
  const layer = document.getElementById("indicator-layer");
  return !!layer && layer.style.display !== "none";
}

async function indicatorBlock(deps: MapExportDeps, region: Region): Promise<IndicatorData | null> {
  const { cat, ind } = deps.getSelectedIndicator();
  if (!ind || !indicatorVisible()) return null;
  const [cats, data] = await Promise.all([owidCategories(), owidData()]);
  const meta = cats?.find((c) => c.id === cat)?.indicators.find((i) => i.id === ind);
  if (!meta || !data) return null;
  // Paliers calculés sur le MONDE entier : une couleur garde le même sens d'une région à l'autre.
  const world: number[] = [];
  const shownYears: number[] = [];
  const entries: [string, { v: number; y: number }][] = [];
  for (const f of deps.getFeatures()) {
    const p = f.properties as { iso_a3: string };
    const e = data[p.iso_a3]?.[ind];
    if (!e) continue;
    world.push(e.v);
    entries.push([p.iso_a3, e]);
    if (inRegion(region, p)) shownYears.push(e.y);
  }
  if (!world.length) return null;
  const format = (v: number) => formatOwidNumber(v, Number.isInteger(v) ? 0 : meta.decimals);
  const binary = meta.unit === "oui/non";
  const breaks = binary ? [] : classBreaks(world);
  const scheme = d3.schemeYlOrRd[Math.max(3, breaks.length + 1)];
  const fills = new Map<string, string>();
  const values = new Map<string, string>();
  for (const [iso, e] of entries) {
    fills.set(iso, binary ? (e.v ? "#2c7fb8" : NON_MEMBER) : scheme[classIndex(e.v, breaks)]);
    values.set(iso, binary ? (e.v ? "Membre" : "Non membre") : formatOwidNumber(e.v, meta.decimals) + (meta.unit.startsWith("%") ? " %" : " " + meta.unit));
  }
  const years = yearRange(shownYears);
  const lines = ["Source : " + meta.source, (years.includes(" ") ? "Années : " : "Année : ") + years];
  const rows: LegendRow[] = binary
    ? [{ label: "Membre", color: "#2c7fb8", rank: 0 }, { label: "Non membre", color: NON_MEMBER, rank: 0 }]
    : [
        ...classLabels(breaks, format).map((label, i) => ({ label, color: scheme[i], rank: 0 })),
        { label: "Pas de donnée", color: "#ffffff", rank: 0, hatch: true },
      ];
  return { binary, block: { title: binary ? "Légende" : "Unité : " + meta.unit, lines, rows }, fills, values, years };
}

// --- Légende -------------------------------------------------------------------

function wrap(ctx: CanvasRenderingContext2D, text: string, width: number): string[] {
  const out: string[] = [];
  let line = "";
  for (const word of text.split(" ")) {
    const next = line ? line + " " + word : word;
    if (line && ctx.measureText(next).width > width) {
      out.push(line);
      line = word;
    } else line = next;
  }
  if (line) out.push(line);
  return out;
}

/** Dessine un bloc à partir de (x, y) et renvoie sa hauteur. `u` = taille du texte courant. */
function drawBlock(ctx: CanvasRenderingContext2D, b: Block, x: number, y: number, w: number, u: number): number {
  let cy = y;
  ctx.textBaseline = "top";
  ctx.textAlign = "left";
  const text = (s: string, font: string, color: string, dx = 0) => {
    ctx.font = font;
    ctx.fillStyle = color;
    for (const l of wrap(ctx, s, w - dx)) {
      ctx.fillText(l, x + dx, cy);
      cy += u * 1.35;
    }
  };
  if (b.title) {
    text(b.title, `700 ${u * 1.15}px ${FONT}`, "#1a1714");
    cy += u * 0.3;
  }
  const drawRows = () => {
    for (const r of b.rows) {
      ctx.save();
      ctx.fillStyle = r.color;
      ctx.globalAlpha = r.rank > 1 ? 0.17 : r.rank > 0 ? 0.35 : 1;
      ctx.fillRect(x, cy + u * 0.1, u * 1.6, u);
      ctx.globalAlpha = 1;
      if (r.hatch) {
        ctx.fillStyle = hatch(ctx);
        ctx.fillRect(x, cy + u * 0.1, u * 1.6, u);
      }
      ctx.strokeStyle = r.hatch || r.color === OUTSIDE ? "#9a968d" : r.color;
      ctx.lineWidth = u * 0.14;
      if (r.rank > 0) ctx.setLineDash(r.rank > 1 ? [u * 0.15, u * 0.25] : [u * 0.4, u * 0.2]);
      ctx.strokeRect(x, cy + u * 0.1, u * 1.6, u);
      ctx.restore();
      text(r.label, `${u}px ${FONT}`, "#1a1714", u * 2.2);
    }
  };
  drawRows();
  if (b.lines.length) cy += u * 0.3;
  for (const l of b.lines) text(l, `${u * 0.85}px ${FONT}`, "#4a4a4a");
  return cy - y;
}

/** Hauteur d'un bloc, mesurée à blanc. */
function blockHeight(b: Block, w: number, u: number): number {
  return drawBlock(document.createElement("canvas").getContext("2d")!, b, 0, 0, w, u);
}

/** Cartouche de légende en bas à gauche de la carte. Le texte rétrécit si la légende est très longue. */
function drawCartouche(canvas: HTMLCanvasElement, blocks: Block[], width: number) {
  if (!blocks.length) return;
  const ctx = canvas.getContext("2d")!;
  const margin = 40;
  let u = 30;
  let pad = 0;
  let height = 0;
  for (; u >= 16; u -= 2) {
    pad = u * 1.2;
    height = blocks.reduce((h, b) => h + blockHeight(b, width - pad * 2, u) + u, pad * 2 - u);
    if (height <= canvas.height - TITLE_HEIGHT - margin * 2) break;
  }
  const x = margin;
  let y = canvas.height - margin - height;
  ctx.save();
  ctx.shadowColor = "rgba(0, 0, 0, 0.22)";
  ctx.shadowBlur = 30;
  ctx.shadowOffsetY = 8;
  ctx.fillStyle = "rgba(255, 255, 255, 0.95)";
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, 22);
  ctx.fill();
  ctx.restore();
  y += pad;
  for (const b of blocks) y += drawBlock(ctx, b, x + pad, y, width - pad * 2, u) + u;
}

// --- Dessin de la carte --------------------------------------------------------

function loadSvg(svg: Element): Promise<HTMLImageElement> {
  const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svg)], { type: "image/svg+xml;charset=utf-8" }));
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("image du drapeau illisible"));
    img.src = url;
  }).finally(() => URL.revokeObjectURL(url));
}

async function flagImage(ref: CountryRef): Promise<HTMLImageElement | null> {
  const svg = flagSvgSpan(ref.slug, ref.iso2)?.querySelector("svg");
  if (!svg) return null;
  if (!svg.getAttribute("viewBox")) svg.setAttribute("viewBox", `0 0 ${svg.getAttribute("width")} ${svg.getAttribute("height")}`);
  svg.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  svg.setAttribute("preserveAspectRatio", "none");
  svg.setAttribute("width", "600");
  svg.setAttribute("height", "400");
  return loadSvg(svg).catch(() => null);
}

const WIDTH = 3200;
const HEIGHT = 1800; // 16:9
const TITLE_HEIGHT = 190;
const CARTOUCHE = 640;

/**
 * Projection, toujours à surfaces égales. Monde : « Equal Earth » sans l'Antarctique. Région : projection
 * azimutale équivalente centrée sur elle, entre la colonne de la légende et celle des loupes.
 */
function frame(region: Region, left: number, right: number): d3.GeoProjection {
  const world = !region.box;
  const box = region.box ?? { west: -179.99, east: 179.99, south: -58, north: 85 };
  const outline: GeoJSON.MultiPoint = { type: "MultiPoint", coordinates: boxOutline(box, world ? 72 : 24) };
  const projection = world
    ? d3.geoEqualEarth()
    : d3.geoAzimuthalEqualArea().rotate([-(box.west + box.east) / 2, -(box.south + box.north) / 2]).clipAngle(120);
  // Monde : la légende se pose sur l'océan, à gauche. Région : une colonne lui est réservée.
  const x0 = world ? 20 : left + 30;
  return projection.fitExtent([[x0, TITLE_HEIGHT + 20], [WIDTH - right - 20, HEIGHT - 30]], outline);
}

/** Hachures grises : « pas de donnée », à ne pas confondre avec le gris uni « hors zone ». */
function hatch(ctx: CanvasRenderingContext2D): CanvasPattern {
  const tile = document.createElement("canvas");
  tile.width = tile.height = 12;
  const t = tile.getContext("2d")!;
  t.strokeStyle = "#9a968d";
  t.lineWidth = 2.5;
  for (const o of [-12, 0, 12]) {
    t.beginPath();
    t.moveTo(o, 12);
    t.lineTo(o + 12, 0);
    t.stroke();
  }
  return ctx.createPattern(tile, "repeat")!;
}

/** Prépare le dessin des pays une fois (drapeaux chargés), pour la carte puis pour chaque loupe. */
async function countryPainter(deps: MapExportDeps, region: Region, indicator: IndicatorData | null) {
  const items = groupItems();
  const style = document.body.dataset.groupStyle || "aplat";
  const ordered = [...items].sort((a, b) => a.slot - b.slot);
  const flags = new Map<string, HTMLImageElement>();
  if (style === "drapeaux") {
    const refs = new Map(deps.getCountries().map((c) => [c.isoA3, c]));
    for (const it of ordered) {
      const ref = refs.get(it.iso3);
      const img = !flags.has(it.iso3) && ref ? await flagImage(ref) : null;
      if (img) flags.set(it.iso3, img);
    }
  }
  return (ctx: CanvasRenderingContext2D, projection: d3.GeoProjection) => {
    const path = d3.geoPath(projection, ctx);
    const trace = (f: GeoJSON.Feature) => {
      ctx.beginPath();
      path(f);
    };
    const inside = new Set<string>();
    for (const f of deps.getFeatures()) {
      const p = f.properties as { iso_a3: string };
      const studied = inRegion(region, p);
      if (studied) inside.add(p.iso_a3);
      const color = !studied ? OUTSIDE : indicator ? (indicator.fills.get(p.iso_a3) ?? (indicator.binary ? NON_MEMBER : NO_DATA)) : NON_MEMBER;
      trace(f);
      ctx.fillStyle = color === NO_DATA ? "#ffffff" : color;
      ctx.fill();
      if (color === NO_DATA) {
        ctx.fillStyle = hatch(ctx);
        ctx.fill();
      }
      ctx.strokeStyle = studied ? "#55514a" : "#c2beb6";
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    // Organisations : la première remplit le pays, les suivantes le rayent.
    for (const it of ordered) {
      if (!inside.has(it.iso3)) continue;
      ctx.save();
      if (style === "drapeaux") {
        const img = it.slot === 0 ? flags.get(it.iso3) : undefined;
        if (img) {
          const b = path.bounds(mainPolygon(it.feature, it.iso3));
          trace(it.feature);
          ctx.save();
          ctx.clip();
          ctx.globalAlpha = it.rank > 0 ? 0.4 : 1;
          ctx.drawImage(img, b[0][0], b[0][1], b[1][0] - b[0][0], b[1][1] - b[0][1]);
          ctx.restore();
        }
      } else {
        trace(it.feature);
        ctx.globalAlpha = it.rank > 1 ? 0.17 : it.rank > 0 ? 0.35 : 0.9;
        if (it.slot === 0) ctx.fillStyle = it.color;
        else {
          const tile = document.createElement("canvas");
          tile.width = tile.height = 36;
          const t = tile.getContext("2d")!;
          t.strokeStyle = it.color;
          t.lineWidth = 11;
          for (const o of [-36, 0, 36]) {
            t.beginPath();
            t.moveTo(o - 9, 45); // un peu au-delà de la tuile, pour des rayures sans coupure
            t.lineTo(o + 45, -9);
            t.stroke();
          }
          ctx.fillStyle = ctx.createPattern(tile, "repeat")!;
        }
        ctx.fill();
      }
      trace(it.feature);
      ctx.globalAlpha = 1;
      ctx.strokeStyle = style === "drapeaux" || it.rank > 0 ? it.color : "rgba(255,255,255,0.9)";
      ctx.lineWidth = style === "drapeaux" ? 2 + (it.slots - it.slot - 1) * 4 : it.rank > 0 ? 2 : 1;
      if (it.rank > 0) ctx.setLineDash(it.rank > 1 ? [3, 5] : [8, 4]);
      ctx.stroke();
      ctx.restore();
    }
  };
}

/** Bandeau de titre ; la taille du texte diminue si le titre est long. */
function drawTitle(ctx: CanvasRenderingContext2D, title: string, subtitle: string) {
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, WIDTH, TITLE_HEIGHT);
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  let size = 78;
  do ctx.font = `700 ${size}px ${FONT}`;
  while (ctx.measureText(title).width > WIDTH - 100 && (size -= 4) > 34);
  ctx.fillStyle = "#1a1714";
  ctx.fillText(title, 50, 100);
  ctx.font = `38px ${FONT}`;
  ctx.fillStyle = "#4a4a4a";
  ctx.fillText(subtitle, 50, 158);
}

// --- Bouton et menu ------------------------------------------------------------

function download(canvas: HTMLCanvasElement, filename: string): Promise<void> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) return reject(new Error("image vide"));
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
      resolve();
    }, "image/png");
  });
}

async function exportImage(deps: MapExportDeps, region: Region, insetIds: string[]) {
  deps.showBanner("Préparation de l'image…");
  try {
    const indicator = await indicatorBlock(deps, region);
    const groups = groupBlocks();
    const items = groupItems();
    const blocks = [...(indicator ? [indicator.block] : []), ...groups];
    if (groups.length > 1 && document.body.dataset.groupStyle !== "drapeaux" && items.some((i) => i.slot > 0)) {
      blocks.push({ title: "Plusieurs organisations", lines: ["Un pays rayé appartient aussi à l'organisation de la couleur des rayures."], rows: [] });
    }
    if (region.box) blocks.push({ title: "", lines: [], rows: [{ label: "Hors de la zone étudiée", color: OUTSIDE, rank: 0 }] });

    const canvas = document.createElement("canvas");
    canvas.width = WIDTH;
    canvas.height = HEIGHT;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = SEA;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    const right = insetIds.length ? INSET_COLUMN : 0;
    const projection = frame(region, blocks.length ? CARTOUCHE + 40 : 0, right);
    const paint = await countryPainter(deps, region, indicator);
    paint(ctx, projection);
    const skipped = drawInsets(ctx, {
      ids: insetIds,
      features: deps.getFeatures(),
      projection,
      paint,
      sea: SEA,
      top: TITLE_HEIGHT,
      width: WIDTH,
      height: HEIGHT,
      font: FONT,
      caption: (iso) => indicator
        ? (indicator.values.get(iso) ?? (indicator.binary ? "Non membre" : "Pas de donnée"))
        : groups.length ? `${items.filter((i) => i.iso3 === iso).length} organisation(s) affichée(s)` : "",
    });
    drawCartouche(canvas, blocks, CARTOUCHE);

    const { cat, ind } = deps.getSelectedIndicator();
    const label = indicator ? (await owidCategories())?.find((c) => c.id === cat)?.indicators.find((i) => i.id === ind)?.label : undefined;
    const title = label ?? (groups.map((g) => g.title).join(" · ") || "Carte du monde");
    const extra = indicator && groups.length ? groups.map((g) => g.title).join(", ") : "";
    drawTitle(ctx, title, [region.label, indicator?.years, extra].filter(Boolean).join(" · "));

    ctx.font = `22px ${FONT}`;
    ctx.textAlign = "right";
    ctx.textBaseline = "bottom";
    ctx.fillStyle = "#6b6f76";
    ctx.fillText("Frontières : Natural Earth · Projection à surfaces égales", WIDTH - 16, HEIGHT - 10);
    await download(canvas, `carte-${region.id}.png`);
    if (skipped.length) deps.showBanner("Loupe non ajoutée (pays hors du cadre) : " + skipped.join(", "));
  } catch (err) {
    console.error("Export de la carte échoué :", err);
    deps.showBanner("Export impossible : " + (err instanceof Error ? err.message : "erreur inconnue"));
  }
}

export function initMapExport(deps: MapExportDeps) {
  const menu = document.createElement("div");
  menu.className = "export-menu";
  menu.hidden = true;
  const title = document.createElement("div");
  title.className = "export-menu-title";
  title.textContent = "Exporter en image";
  menu.appendChild(title);
  // « Monde » exporte tout de suite ; « Régions » déplie la liste des régions.
  const list = document.createElement("div");
  list.className = "export-menu-regions";
  const toggle = document.createElement("button");
  toggle.type = "button";
  toggle.textContent = "Régions ▸";
  const setOpen = (open: boolean) => {
    list.hidden = !open;
    toggle.textContent = open ? "Régions ▾" : "Régions ▸";
    toggle.setAttribute("aria-expanded", String(open));
  };
  // À droite du bouton (il est dans le menu de gauche), sans sortir de l'écran.
  const place = () => {
    const r = deps.button.getBoundingClientRect();
    menu.style.left = Math.min(r.right + 8, window.innerWidth - menu.offsetWidth - 8) + "px";
    menu.style.top = Math.max(8, Math.min(r.top, window.innerHeight - menu.offsetHeight - 8)) + "px";
  };
  toggle.addEventListener("click", () => {
    setOpen(list.hidden === true);
    place();
  });
  for (const region of REGIONS) {
    const b = document.createElement("button");
    b.type = "button";
    b.dataset.region = region.id;
    b.textContent = region.label;
    b.addEventListener("click", () => {
      menu.hidden = true;
      void exportImage(deps, region, picker.selected());
    });
    (region.id === "monde" ? menu : list).appendChild(b);
  }
  const picker = createInsetPicker(deps.getFeatures);
  menu.append(toggle, list, picker.element);
  setOpen(false);
  document.body.appendChild(menu);
  deps.button.addEventListener("click", (e) => {
    e.stopPropagation();
    menu.hidden = !menu.hidden;
    if (menu.hidden) return;
    setOpen(false);
    picker.close();
    place();
  });
  picker.element.addEventListener("click", place);
  document.addEventListener("click", (e) => {
    // composedPath : un bouton retiré par son propre clic reste compté comme « dans le menu ».
    if (!e.composedPath().includes(menu)) menu.hidden = true;
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") menu.hidden = true;
  });
}
