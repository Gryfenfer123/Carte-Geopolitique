// ---------------------------------------------------------------------------
// Export de la carte en image (PNG) : le monde ou une région (src/mapRegions.ts), redessiné avec
// l'indicateur et les organisations affichés, la légende posée dans un cartouche sur la carte.
// Le module LIT ce qui est à l'écran (calques SVG et légende des organisations) : il ne dépend pas
// du détail de groups.ts.
// ---------------------------------------------------------------------------

import * as d3 from "d3";
import "./mapExport.css";
import { flagSvgSpan } from "./countryNames";
import { mainPolygon } from "./groupMarkers";
import { formatOwidNumber } from "./indicators";
import { owidCategories, owidData } from "./design/owid";
import { indicatorSource, valueAt, yearRange } from "./mapLegendModel";
import { boxOutline, REGIONS, type Region } from "./mapRegions";

type CountryRef = { isoA3: string; slug: string; iso2: string | null };
type GroupItem = { iso3: string; color: string; rank: number; slot: number; slots: number; feature: GeoJSON.Feature };
type LegendRow = { label: string; color: string; rank: number };
type Block = { title: string; lines: string[]; rows: LegendRow[]; scale?: { colors: string[]; ticks: string[] } };

export type MapExportDeps = {
  button: HTMLElement;
  getFeatures: () => GeoJSON.Feature[];
  getCountries: () => CountryRef[];
  getSelectedIndicator: () => { cat: string | null; ind: string | null };
  showBanner: (text: string) => void;
};

const NO_DATA = "#d9d9d9";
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

async function indicatorBlock(deps: MapExportDeps): Promise<Block | null> {
  const { cat, ind } = deps.getSelectedIndicator();
  if (!ind || !indicatorVisible()) return null;
  const [cats, data] = await Promise.all([owidCategories(), owidData()]);
  const meta = cats?.find((c) => c.id === cat)?.indicators.find((i) => i.id === ind);
  if (!meta || !data) return null;
  // Même base que la carte à l'écran (indicators.ts) : les pays dessinés qui ont une valeur.
  const used = d3
    .selectAll<SVGPathElement, GeoJSON.Feature>("#indicator-layer path:not(.no-data)")
    .data()
    .map((f) => data[(f.properties as { iso_a3: string }).iso_a3]?.[ind])
    .filter((e): e is { v: number; y: number } => !!e);
  if (!used.length) return null;
  const min = Math.min(...used.map((e) => e.v));
  const max = Math.max(...used.map((e) => e.v));
  const gradient = document.getElementById("indicator-legend-gradient")?.style.background || "";
  const colors = gradient.match(/#[0-9a-f]{3,8}|rgba?\([^)]*\)/gi) || [];
  const years = yearRange(used.map((e) => e.y));
  const lines = ["Unité : " + meta.unit, "Source : " + indicatorSource(meta.id), (years.includes(" ") ? "Années : " : "Année : ") + years];
  if (meta.unit === "oui/non") {
    // Seuls les membres ont une valeur : le gris veut dire « non membre », pas « inconnu ». La couleur est celle de la carte.
    const color = document.querySelector("#indicator-layer path:not(.no-data)")?.getAttribute("fill") || "#5b9fe0";
    const rows = [{ label: "Membre", color, rank: 0 }, { label: "Non membre", color: NO_DATA, rank: 0 }];
    return { title: meta.label, lines: lines.slice(1), rows };
  }
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => formatOwidNumber(valueAt(t, min, max), meta.decimals));
  return { title: meta.label, lines, rows: [{ label: "Pas de donnée", color: NO_DATA, rank: 0 }], scale: { colors, ticks } };
}

// --- Légende dessinée sous la carte -------------------------------------------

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
  text(b.title, `700 ${u * 1.15}px ${FONT}`, "#1a1714");
  cy += u * 0.3;
  if (b.scale && b.scale.colors.length) {
    const { colors, ticks } = b.scale;
    const g = ctx.createLinearGradient(x, 0, x + w, 0);
    colors.forEach((c, i) => g.addColorStop(colors.length > 1 ? i / (colors.length - 1) : 0, c));
    ctx.fillStyle = g;
    ctx.fillRect(x, cy, w, u);
    cy += u * 1.3;
    ctx.font = `${u * 0.85}px ${FONT}`;
    ctx.fillStyle = "#1a1714";
    ticks.forEach((t, i) => {
      ctx.textAlign = i === 0 ? "left" : i === ticks.length - 1 ? "right" : "center";
      ctx.fillText(t, x + (w * i) / (ticks.length - 1), cy);
    });
    ctx.textAlign = "left";
    cy += u * 1.5;
  }
  const drawRows = () => {
    for (const r of b.rows) {
      ctx.save();
      ctx.fillStyle = r.color;
      ctx.globalAlpha = r.rank > 1 ? 0.17 : r.rank > 0 ? 0.35 : 0.9;
      ctx.fillRect(x, cy + u * 0.1, u * 1.6, u);
      ctx.globalAlpha = 1;
      ctx.strokeStyle = r.color;
      ctx.lineWidth = u * 0.14;
      if (r.rank > 0) ctx.setLineDash(r.rank > 1 ? [u * 0.15, u * 0.25] : [u * 0.4, u * 0.2]);
      ctx.strokeRect(x, cy + u * 0.1, u * 1.6, u);
      ctx.restore();
      text(r.label, `${u}px ${FONT}`, "#1a1714", u * 2.2);
    }
  };
  const drawLines = () => {
    for (const l of b.lines) text(l, `${u * 0.85}px ${FONT}`, "#4a4a4a");
  };
  // Sous une barre de couleurs, l'unité et la source passent avant la case « Pas de donnée ».
  if (b.scale) {
    drawLines();
    cy += u * 0.3;
    drawRows();
  } else {
    drawRows();
    drawLines();
  }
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
    if (height <= canvas.height - margin * 2) break;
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

const CARTOUCHE = 720;

/**
 * Taille de l'image et projection. Monde : planisphère sans l'Antarctique, le cartouche tombe dans le
 * Pacifique sud. Région : projection équivalente centrée sur elle, avec une colonne réservée au cartouche
 * (les pays voisins continuent dessous, la région elle-même n'est jamais masquée).
 */
function frame(region: Region, withLegend: boolean): { width: number; height: number; projection: d3.GeoProjection } {
  const { box } = region;
  if (!box) {
    const width = 2800;
    const projection = d3.geoNaturalEarth1().fitWidth(width, { type: "Sphere" });
    const top = projection([0, 85])![1];
    const height = Math.round(projection([0, -58])![1] - top);
    const [tx, ty] = projection.translate();
    projection.translate([tx, ty - top]);
    return { width, height, projection };
  }
  const outline: GeoJSON.MultiPoint = { type: "MultiPoint", coordinates: boxOutline(box) };
  const projection = d3
    .geoAzimuthalEqualArea()
    .rotate([-(box.west + box.east) / 2, -(box.south + box.north) / 2])
    .clipAngle(120);
  const [[x0, y0], [x1, y1]] = d3.geoPath(projection.scale(1).translate([0, 0])).bounds(outline);
  const height = 1800;
  const mapWidth = Math.round(Math.max(1500, Math.min(2400, (height * (x1 - x0)) / (y1 - y0))));
  const left = withLegend ? CARTOUCHE + 40 : 0;
  const width = left + mapWidth;
  projection.fitExtent([[left + 30, 30], [width - 30, height - 30]], outline);
  return { width, height, projection };
}

async function renderMap(deps: MapExportDeps, region: Region, withLegend: boolean): Promise<HTMLCanvasElement> {
  const { width: W, height: H, projection } = frame(region, withLegend);
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;
  const items = groupItems();
  const style = document.body.dataset.groupStyle || "aplat";
  const backdrop = document.body.dataset.groupBackdrop || "sombre";
  const dark = items.length > 0 && ((style === "aplat" || style === "drapeaux") && backdrop === "sombre");
  const indicator = indicatorVisible();
  const sea = dark ? "#2b2f36" : "#cfe0ee";
  const land = dark ? "#565c66" : indicator ? NO_DATA : items.length ? "#e6e2d8" : "#aebcd4";
  ctx.fillStyle = sea;
  ctx.fillRect(0, 0, W, H);
  const path = d3.geoPath(projection, ctx);
  const trace = (f: GeoJSON.Feature) => {
    ctx.beginPath();
    path(f);
  };

  const fills = new Map<string, string>();
  if (indicator) {
    d3.selectAll<SVGPathElement, GeoJSON.Feature>("#indicator-layer path:not(.no-data)").each(function (f) {
      const c = this.getAttribute("fill");
      if (c) fills.set((f.properties as { iso_a3: string }).iso_a3, c);
    });
  }
  for (const f of deps.getFeatures()) {
    trace(f);
    ctx.fillStyle = fills.get((f.properties as { iso_a3: string }).iso_a3) ?? land;
    ctx.fill();
    ctx.strokeStyle = dark ? "#22252b" : "#4a4a4a";
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  // Organisations : la première remplit le pays, les suivantes le rayent.
  const ordered = [...items].sort((a, b) => a.slot - b.slot);
  const flagged = new Set<string>();
  const refs = new Map(deps.getCountries().map((c) => [c.isoA3, c]));
  for (const it of ordered) {
    const alpha = it.rank > 1 ? 0.17 : it.rank > 0 ? 0.35 : 0.9;
    ctx.save();
    if (style === "drapeaux") {
      const ref = refs.get(it.iso3);
      const img = !flagged.has(it.iso3) && ref ? await flagImage(ref) : null;
      if (img) {
        flagged.add(it.iso3);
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
      ctx.globalAlpha = alpha;
      if (it.slot === 0) ctx.fillStyle = it.color;
      else {
        const tile = document.createElement("canvas");
        tile.width = tile.height = 18;
        const t = tile.getContext("2d")!;
        t.strokeStyle = it.color;
        t.lineWidth = 5;
        for (const o of [-18, 0, 18]) {
          t.beginPath();
          t.moveTo(o, 18);
          t.lineTo(o + 18, 0);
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
  return canvas;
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

async function exportImage(deps: MapExportDeps, region: Region) {
  deps.showBanner("Préparation de l'image…");
  try {
    const indicator = await indicatorBlock(deps);
    const groups = groupBlocks();
    const blocks = [...(indicator ? [indicator] : []), ...groups];
    if (groups.length > 1 && document.body.dataset.groupStyle !== "drapeaux" && groupItems().some((i) => i.slot > 0)) {
      blocks.push({ title: "Plusieurs organisations", lines: ["Un pays rayé appartient aussi à l'organisation de la couleur des rayures."], rows: [] });
    }
    const canvas = await renderMap(deps, region, blocks.length > 0);
    drawCartouche(canvas, blocks, CARTOUCHE);
    const ctx = canvas.getContext("2d")!;
    ctx.font = `20px ${FONT}`;
    ctx.textAlign = "right";
    ctx.textBaseline = "bottom";
    ctx.fillStyle = "#7c828c"; // lisible sur mer claire comme sur mer sombre
    ctx.fillText("Frontières : Natural Earth", canvas.width - 16, canvas.height - 10);
    await download(canvas, `carte-${region.id}.png`);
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
      void exportImage(deps, region);
    });
    (region.id === "monde" ? menu : list).appendChild(b);
  }
  menu.append(toggle, list);
  setOpen(false);
  document.body.appendChild(menu);
  deps.button.addEventListener("click", (e) => {
    e.stopPropagation();
    menu.hidden = !menu.hidden;
    if (menu.hidden) return;
    setOpen(false);
    place();
  });
  document.addEventListener("click", (e) => {
    if (!menu.contains(e.target as Node)) menu.hidden = true;
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") menu.hidden = true;
  });
}
