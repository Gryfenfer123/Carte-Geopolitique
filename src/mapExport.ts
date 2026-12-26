// ---------------------------------------------------------------------------
// Export de la carte en image (PNG), avec sa légende SOUS la carte (rien n'est masqué).
//   - « Ce que je vois » : la vue à l'écran (fond, couches, organisations, indicateur) ;
//   - « Monde entier » : planisphère redessiné, avec l'indicateur et les organisations affichés.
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

type CountryRef = { isoA3: string; slug: string; iso2: string | null };
type GroupItem = { iso3: string; color: string; rank: number; slot: number; slots: number; feature: GeoJSON.Feature };
type LegendRow = { label: string; color: string; rank: number };
type Block = { title: string; lines: string[]; rows: LegendRow[]; scale?: { colors: string[]; ticks: string[] } };

export type MapExportDeps = {
  button: HTMLElement;
  mapEl: HTMLElement;
  svgEl: SVGSVGElement;
  getFeatures: () => GeoJSON.Feature[];
  getCountries: () => CountryRef[];
  getSelectedIndicator: () => { cat: string | null; ind: string | null };
  showBanner: (text: string) => void;
};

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
  const lines = [
    "Unité : " + meta.unit,
    "Source : " + indicatorSource(meta.id),
    "Années : " + yearRange(used.map((e) => e.y)) + " (dernière disponible par pays) · gris : pas de donnée",
  ];
  if (meta.unit === "oui/non") {
    // Seuls les membres ont une valeur : le gris veut dire « non membre », pas « inconnu ». La couleur est celle de la carte.
    const color = document.querySelector("#indicator-layer path:not(.no-data)")?.getAttribute("fill") || "#5b9fe0";
    return { title: meta.label, lines: [lines[1], "Année : " + yearRange(used.map((e) => e.y)) + " · gris : pays non membre"], rows: [{ label: "Membre", color, rank: 0 }] };
  }
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => formatOwidNumber(valueAt(t, min, max), meta.decimals));
  return { title: meta.label, lines, rows: [], scale: { colors, ticks } };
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
  for (const l of b.lines) text(l, `${u * 0.85}px ${FONT}`, "#4a4a4a");
  return cy - y;
}

/** Ajoute la bande de légende (en colonnes) sous l'image de la carte. */
function withLegend(map: HTMLCanvasElement, blocks: Block[], credit: string, u: number): HTMLCanvasElement {
  const pad = u * 1.5;
  const perRow = Math.max(1, Math.min(blocks.length, Math.floor((map.width - pad) / (u * 22))));
  const colW = blocks.length ? Math.min(u * 40, (map.width - pad * (perRow + 1)) / perRow) : 0;
  // Premier passage à blanc pour connaître la hauteur.
  const probe = document.createElement("canvas").getContext("2d")!;
  const heights = blocks.map((b) => drawBlock(probe, b, 0, 0, colW, u));
  let total = 0;
  for (let i = 0; i < blocks.length; i += perRow) total += Math.max(...heights.slice(i, i + perRow)) + pad;
  const band = (blocks.length ? pad + total : 0) + (credit ? u * 1.8 : 0);
  const out = document.createElement("canvas");
  out.width = map.width;
  out.height = map.height + Math.ceil(band);
  const ctx = out.getContext("2d")!;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, out.width, out.height);
  ctx.drawImage(map, 0, 0);
  let y = map.height + pad;
  for (let i = 0; i < blocks.length; i += perRow) {
    blocks.slice(i, i + perRow).forEach((b, col) => drawBlock(ctx, b, pad + col * (colW + pad), y, colW, u));
    y += Math.max(...heights.slice(i, i + perRow)) + pad;
  }
  if (credit) {
    ctx.font = `${u * 0.7}px ${FONT}`;
    ctx.fillStyle = "#6b6b6b";
    ctx.textAlign = "right";
    ctx.textBaseline = "bottom";
    ctx.fillText(credit, out.width - pad / 2, out.height - u * 0.4);
  }
  return out;
}

// --- « Ce que je vois » --------------------------------------------------------

const SVG_STYLE_PROPS = [
  "display", "visibility", "opacity", "fill", "fill-opacity", "fill-rule", "stroke", "stroke-width", "stroke-opacity",
  "stroke-dasharray", "stroke-dashoffset", "stroke-linecap", "stroke-linejoin", "stroke-miterlimit", "paint-order",
  "vector-effect", "font-family", "font-size", "font-weight", "font-style", "letter-spacing", "text-anchor",
  "dominant-baseline", "filter", "mix-blend-mode",
];

function loadSvg(svg: Element): Promise<HTMLImageElement> {
  const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svg)], { type: "image/svg+xml;charset=utf-8" }));
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("image du tracé illisible"));
    img.src = url;
  }).finally(() => URL.revokeObjectURL(url));
}

function effectiveOpacity(el: Element, stopAt: Element): number {
  let o = 1;
  for (let n: Element | null = el; n && n !== stopAt; n = n.parentElement) {
    const cs = getComputedStyle(n);
    if (cs.display === "none" || cs.visibility === "hidden") return 0;
    o *= parseFloat(cs.opacity || "1");
  }
  return o;
}

/** Tuiles (avec le filtre de fond des organisations) puis calque SVG, à leur position réelle à l'écran. */
async function renderView(mapEl: HTMLElement, svgEl: SVGSVGElement): Promise<{ canvas: HTMLCanvasElement; scale: number }> {
  const rect = mapEl.getBoundingClientRect();
  const scale = Math.min(window.devicePixelRatio || 1, 2);
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(rect.width * scale);
  canvas.height = Math.round(rect.height * scale);
  const ctx = canvas.getContext("2d")!;
  ctx.scale(scale, scale);
  const bg = getComputedStyle(mapEl).backgroundColor;
  if (bg && bg !== "rgba(0, 0, 0, 0)" && bg !== "transparent") {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, rect.width, rect.height);
  }
  const pane = mapEl.querySelector(".leaflet-tile-pane");
  const filter = pane ? getComputedStyle(pane).filter : "none";
  ctx.filter = filter && filter !== "none" ? filter : "none";
  for (const img of Array.from(mapEl.querySelectorAll<HTMLImageElement>("img.leaflet-tile"))) {
    if (!img.complete || !img.naturalWidth) continue;
    const op = effectiveOpacity(img, mapEl);
    if (op <= 0) continue;
    const r = img.getBoundingClientRect();
    const grow = op >= 1 ? 1 : 0;
    ctx.globalAlpha = op;
    ctx.drawImage(img, r.left - rect.left, r.top - rect.top, r.width + grow, r.height + grow);
  }
  ctx.globalAlpha = 1;
  ctx.filter = "none";

  const clone = svgEl.cloneNode(true) as SVGSVGElement;
  const src: Element[] = [svgEl, ...Array.from(svgEl.querySelectorAll("*"))];
  const dst: Element[] = [clone, ...Array.from(clone.querySelectorAll("*"))];
  src.forEach((el, i) => {
    const cs = getComputedStyle(el);
    for (const p of SVG_STYLE_PROPS) (dst[i] as SVGElement).style.setProperty(p, cs.getPropertyValue(p));
  });
  const sr = svgEl.getBoundingClientRect();
  clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  clone.setAttribute("width", String(sr.width));
  clone.setAttribute("height", String(sr.height));
  for (const p of ["left", "top", "position", "transform"]) clone.style.removeProperty(p);
  ctx.drawImage(await loadSvg(clone), sr.left - rect.left, sr.top - rect.top, sr.width, sr.height);
  return { canvas, scale };
}

// --- « Monde entier » ----------------------------------------------------------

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

async function renderWorld(deps: MapExportDeps): Promise<HTMLCanvasElement> {
  const W = 2800;
  const H = 1450;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;
  const items = groupItems();
  const style = document.body.dataset.groupStyle || "aplat";
  const backdrop = document.body.dataset.groupBackdrop || "sombre";
  const dark = items.length > 0 && (style === "sombre" || ((style === "aplat" || style === "drapeaux") && backdrop === "sombre"));
  const indicator = indicatorVisible();
  const sea = dark ? "#2b2f36" : "#cfe0ee";
  const land = dark ? "#565c66" : indicator ? "#d9d9d9" : items.length ? "#e6e2d8" : "#aebcd4";
  ctx.fillStyle = sea;
  ctx.fillRect(0, 0, W, H);
  const projection = d3.geoNaturalEarth1().fitExtent([[10, 10], [W - 10, H - 10]], { type: "Sphere" });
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

async function exportImage(deps: MapExportDeps, mode: "vue" | "monde") {
  deps.showBanner("Préparation de l'image…");
  try {
    const indicator = await indicatorBlock(deps);
    const groups = groupBlocks();
    const blocks = [...(indicator ? [indicator] : []), ...groups];
    if (groups.length > 1 && mode === "monde" && document.body.dataset.groupStyle !== "drapeaux" && groupItems().some((i) => i.slot > 0)) {
      blocks.push({ title: "Plusieurs organisations", lines: ["Un pays rayé appartient aussi à l'organisation de la couleur des rayures."], rows: [] });
    }
    if (mode === "vue") {
      const { canvas, scale } = await renderView(deps.mapEl, deps.svgEl);
      const credit = deps.mapEl.querySelector(".leaflet-control-attribution")?.textContent?.trim() || "";
      await download(withLegend(canvas, blocks, credit, 13 * scale), "carte-geopolitique.png");
    } else {
      await download(withLegend(await renderWorld(deps), blocks, "Frontières : Natural Earth", 28), "planisphere-geopolitique.png");
    }
  } catch (err) {
    console.error("Export de la carte échoué :", err);
    deps.showBanner("Export impossible : " + (err instanceof Error ? err.message : "erreur inconnue"));
  }
}

export function initMapExport(deps: MapExportDeps) {
  const menu = document.createElement("div");
  menu.className = "export-menu";
  menu.hidden = true;
  const choices: ["vue" | "monde", string][] = [
    ["vue", "Ce que je vois"],
    ["monde", "Monde entier"],
  ];
  for (const [mode, label] of choices) {
    const b = document.createElement("button");
    b.type = "button";
    b.dataset.mode = mode;
    b.textContent = label;
    b.addEventListener("click", () => {
      menu.hidden = true;
      void exportImage(deps, mode);
    });
    menu.appendChild(b);
  }
  document.body.appendChild(menu);
  deps.button.addEventListener("click", (e) => {
    e.stopPropagation();
    menu.hidden = !menu.hidden;
    if (menu.hidden) return;
    const r = deps.button.getBoundingClientRect();
    // À droite du bouton (il est dans le menu de gauche), sans sortir de l'écran.
    menu.style.left = Math.min(r.right + 8, window.innerWidth - menu.offsetWidth - 8) + "px";
    menu.style.top = Math.min(r.top, window.innerHeight - menu.offsetHeight - 8) + "px";
  });
  document.addEventListener("click", (e) => {
    if (!menu.contains(e.target as Node)) menu.hidden = true;
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") menu.hidden = true;
  });
}
