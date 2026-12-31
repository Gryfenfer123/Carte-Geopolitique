// ---------------------------------------------------------------------------
// Réglages de la carte exportée : formats, fonds, palettes, paliers, légende. Logique pure, sans DOM.
// Tous les réglages sont des objets simples : ils se copient (annuler) et s'enregistrent tels quels.
// ---------------------------------------------------------------------------

import * as d3 from "d3";
import { formatOwidNumber } from "../indicators";
import { classBreaks, classIndex, classLabels, divergingBreaks, TOTALS, type Method } from "../mapLegendModel";
import type { Block, Indicator, LegendRow } from "../mapData";
import { echelleContinue, logPossible, type Echelle } from "../echelleModel";

// --- Formats de l'image (largeur × hauteur avant choix de la finesse) --------
export const FORMATS = [
  { id: "diapo", label: "Diapo 16:9", w: 3200, h: 1800 },
  { id: "quatre-tiers", label: "Diapo 4:3", w: 2400, h: 1800 },
  { id: "a4-paysage", label: "A4 paysage", w: 3180, h: 2250 },
  { id: "a4-portrait", label: "A4 portrait", w: 2250, h: 3180 },
  { id: "carre", label: "Carré", w: 2200, h: 2200 },
] as const;
export const formatOf = (id: string) => FORMATS.find((f) => f.id === id) ?? FORMATS[0];

// --- Fonds de carte -------------------------------------------------------------
export type Colors = { sea: string; land: string; outside: string; border: string };
export type Look = Colors & {
  id: string;
  label: string;
  ink: string;
  ink2: string;
  halo: string; // cerne des noms posés sur la carte
  panel: string;
  line: string; // filet des cartouches
  hatch: string;
};

// « Clair » suit le modèle donné par Martin : mer blanche, pays gris, frontières blanches.
export const LOOKS: Look[] = [
  { id: "clair", label: "Clair", sea: "#ffffff", land: "#bdbdbd", outside: "#e3e3e3", border: "#ffffff", ink: "#111111", ink2: "#555555", halo: "rgba(255,255,255,0.85)", panel: "#ffffff", line: "#d9d9d9", hatch: "#8f8f8f" },
  { id: "bleu", label: "Mer bleue", sea: "#d3e6f2", land: "#c4c4c0", outside: "#e6e5e1", border: "#ffffff", ink: "#111111", ink2: "#4c5864", halo: "rgba(255,255,255,0.85)", panel: "#ffffff", line: "#c3d3de", hatch: "#8f8f8f" },
  { id: "papier", label: "Papier", sea: "#f7f2e7", land: "#d8cfbd", outside: "#e9e2d3", border: "#fbf8f1", ink: "#2b241a", ink2: "#6b6152", halo: "rgba(251,248,241,0.85)", panel: "#fbf8f1", line: "#d8cfbd", hatch: "#9a8f7a" },
  { id: "nuit", label: "Nuit", sea: "#111a26", land: "#45505e", outside: "#28323f", border: "#111a26", ink: "#f1f3f5", ink2: "#b8c2cd", halo: "rgba(10,16,24,0.85)", panel: "#17212e", line: "#35445a", hatch: "#8b96a8" },
];

export const ACCENTS = ["#d7141f", "#1f5fa8", "#1b7a4b", "#e07b00", "#6a3d9a"];

export const FONT = "'Bricolage Grotesque Variable', system-ui, sans-serif";
export const DISPLAY = "'Bodoni Moda Variable', Georgia, serif";

// --- Palettes ColorBrewer (voir docs/sources/carte.md), fournies par d3 -----------
export const PALETTES = [
  { id: "orange", label: "Jaune → rouge", scheme: d3.schemeYlOrRd },
  { id: "bleu", label: "Jaune → bleu", scheme: d3.schemeYlGnBu },
  { id: "vert", label: "Jaune → vert", scheme: d3.schemeYlGn },
  { id: "violet", label: "Bleu → violet", scheme: d3.schemeBuPu },
  { id: "brun", label: "Jaune → brun", scheme: d3.schemeYlOrBr },
  { id: "rouges", label: "Rouges", scheme: d3.schemeReds },
  { id: "bleus", label: "Bleus", scheme: d3.schemeBlues },
  { id: "gris", label: "Gris (noir et blanc)", scheme: d3.schemeGreys },
] as const;

// Couleur proposée par sujet : le rouge est réservé aux sujets où « beaucoup » évoque une tension.
const BY_CATEGORY: Record<string, string> = {
  demographie: "brun", refugies: "orange", economie: "bleu", energie: "brun", militaire: "orange",
  democratie: "vert", commerce: "bleu", sante: "violet", education: "violet", numerique: "bleu",
};
export const defaultPalette = (category: string) => BY_CATEGORY[category] ?? "bleu";

// --- Réglages -----------------------------------------------------------------------
export type NamesMode = "aucun" | "choisis" | "colores" | "tous";
export type CountryTweak = { color?: string; name?: boolean; text?: string; value?: boolean; dx?: number; dy?: number };
export type Spot = { fx: number; fy: number }; // position d'un cartouche, en fraction de l'image
export type Note = { id: number; zone: string; text: string; x: number; y: number; size: number; color: string; bold: boolean };
export type Arrow = { id: number; zone: string; x1: number; y1: number; x2: number; y2: number; color: string; width: number; dashed: boolean };

export type Settings = {
  format: string;
  region: string;
  view: { k: number; dx: number; dy: number };
  look: string;
  colors: Partial<Colors>; // retouches du fond
  borderWidth: number;
  mode: "couleurs" | "ronds";
  palette: string;
  reverse: boolean;
  echelle: Echelle;
  echelleCarte: Echelle | null; // dernier choix vu sur la carte : s'il change, l'export le reprend
  count: number;
  method: Method | "manuel";
  thresholds: number[];
  classColors: Record<string, string>; // rang du palier → couleur choisie
  accent: string;
  showTitle: boolean;
  title: string;
  subtitle: string | null; // null : automatique
  titleSize: number; // 1 = normal
  titlePanel: boolean;
  showLegend: boolean;
  legendTitle: string | null;
  legendSource: string | null;
  legendLabels: Record<string, string>; // libellé d'origine → libellé choisi
  legendSize: number;
  legendFlat: boolean; // en bandeau horizontal
  legendPanel: boolean;
  noDataRow: boolean;
  spots: Record<string, Spot>; // « titre », « legende », « loupe:XXX » déplacés à la main
  names: NamesMode;
  values: boolean;
  nameSize: number;
  countries: Record<string, CountryTweak>;
  insets: string[];
  notes: Note[];
  arrows: Arrow[];
};

export function defaults(title: string, category: string, total = false): Settings {
  return {
    format: "diapo", region: "monde", view: { k: 1, dx: 0, dy: 0 },
    look: "clair", colors: {}, borderWidth: 1.5,
    mode: "couleurs", palette: defaultPalette(category), reverse: false, echelle: "classes", echelleCarte: null, count: 6, method: total ? "progressif" : "quantiles", thresholds: [], classColors: {}, accent: ACCENTS[0],
    showTitle: true, title, subtitle: null, titleSize: 1, titlePanel: true,
    showLegend: true, legendTitle: null, legendSource: null, legendLabels: {}, legendSize: 1, legendFlat: false, legendPanel: true, noDataRow: true,
    spots: {}, names: "aucun", values: false, nameSize: 1, countries: {}, insets: [], notes: [], arrows: [],
  };
}

export const lookOf = (s: Settings): Look => ({ ...(LOOKS.find((l) => l.id === s.look) ?? LOOKS[0]), ...s.colors });

// --- Valeurs et légende ---------------------------------------------------------
const shortUnit = (unit: string) => {
  const u = unit.startsWith("%") ? "%" : unit.split("(")[0].trim();
  return u === "années" ? "ans" : u; // « 41,8 ans »
};

export function valueText(ind: Indicator, iso: string): string {
  const e = ind.entries.get(iso);
  if (!e) return "Pas de donnée";
  if (ind.unit === "oui/non") return e.v ? "Membre" : "Non membre";
  const n = formatOwidNumber(e.v, globalThis.atlasFormats?.decimales(ind.unit, ind.decimals) ?? ind.decimals);
  return globalThis.atlasFormats?.avecUnite(n, shortUnit(ind.unit)) ?? n + " " + shortUnit(ind.unit);
}

/** Total (effectif, montant) : les ronds proportionnels sont alors proposés en plus des couleurs. */
export const isTotal = (ind: Indicator) => TOTALS.has(ind.id);

export type Circle = { iso: string; r: number; color: string };
export type Theme = { fills: Map<string, string> | null; circles: Circle[]; block: Block; breaks: number[] };

const CIRCLE = "#c0392b";
const CIRCLE_NEG = "#2166ac";
const MAX_RADIUS = 95;

/** Paliers et cercles sont calculés sur le MONDE entier : ils gardent le même sens d'une région à l'autre. */
export function buildTheme(ind: Indicator, s: Settings, years: string): Theme {
  const look = lookOf(s);
  const values = Array.from(ind.entries.values(), (e) => e.v);
  const source = s.legendSource ?? "Source : " + ind.source + "\n" + (years.includes(" ") ? "Années : " : "Année : ") + years;
  const lines = source.split("\n").filter(Boolean);
  const noData: LegendRow[] = s.noDataRow ? [{ label: "Pas de donnée", color: look.panel, rank: 0, hatch: true }] : [];
  const format = (v: number) => formatOwidNumber(v, Number.isInteger(v) ? 0 : ind.decimals);
  if (ind.unit === "oui/non") {
    const fills = new Map(Array.from(ind.entries, ([iso, e]) => [iso, e.v ? s.accent : look.land]));
    const rows = [{ label: "Membre", color: s.accent, rank: 0 }, { label: "Non membre", color: look.land, rank: 0 }];
    return { fills, circles: [], breaks: [], block: { title: "Légende", lines, rows } };
  }
  const signed = Math.min(...values) < 0 && Math.max(...values) > 0;
  if (s.mode === "ronds") {
    const max = Math.max(...values.map(Math.abs)) || 1;
    const radius = (v: number) => MAX_RADIUS * Math.sqrt(Math.abs(v) / max); // surface proportionnelle
    const circles = Array.from(ind.entries, ([iso, e]) => ({ iso, r: radius(e.v), color: e.v < 0 ? CIRCLE_NEG : CIRCLE }))
      .filter((o) => o.r > 0)
      .sort((a, b) => b.r - a.r);
    const legend = [max, max / 4, max / 16].map((v) => {
      const nice = Number(v.toPrecision(1));
      return { r: radius(nice), label: format(nice) };
    });
    const rows: LegendRow[] = signed ? [{ label: "Solde positif", color: CIRCLE, rank: 0 }, { label: "Solde négatif", color: CIRCLE_NEG, rank: 0 }] : [];
    return { fills: null, circles, breaks: [], block: { title: "Unité : " + ind.unit, lines, rows: [...rows, ...noData], circles: legend } };
  }
  const chosen = (PALETTES.find((p) => p.id === s.palette) ?? PALETTES[0]).scheme;
  if (s.echelle === "degrade" || (s.echelle === "log" && logPossible(values))) {
    let stops: string[] = signed ? d3.schemeRdBu[9].map((c) => (c === "#f7f7f7" ? "#e9e3cf" : c)) : chosen[8].slice(1);
    if (s.reverse) stops = [...stops].reverse();
    const color = d3.piecewise(d3.interpolateRgb, stops);
    const e = echelleContinue(values, s.echelle, signed);
    const fills = new Map(Array.from(ind.entries, ([iso, x]) => [iso, color(e.t(x.v)) as string]));
    const ticks = [0, 0.5, 1].map((t) => format(Number(e.valeur(t).toPrecision(2))));
    return { fills, circles: [], breaks: [], block: { title: "Unité : " + ind.unit, lines, rows: noData, bar: { stops, ticks } } };
  }
  const manual = [...new Set(s.thresholds)].sort((a, b) => a - b);
  const breaks = s.method === "manuel" && manual.length ? manual : signed ? divergingBreaks(values, s.count, s.method === "egaux" ? "egaux" : "quantiles") : classBreaks(values, s.count, s.method === "manuel" ? "quantiles" : s.method);
  const n = breaks.length + 1;
  // La teinte la plus pâle de la palette est écartée, sinon le pays disparaît dans le fond.
  const size = Math.max(3, Math.min(n, 8));
  let scheme: string[] = signed
    ? d3.schemeRdBu[Math.max(3, Math.min(n, 11))].map((c) => (c === "#f7f7f7" ? "#e9e3cf" : c))
    : chosen[size + 1].slice(1);
  if (!signed && n > size) scheme = d3.quantize(d3.interpolateRgbBasis(scheme), n);
  if (!signed && n < 3) scheme = [scheme[0], scheme[2]].slice(0, n);
  if (s.reverse) scheme = [...scheme].reverse();
  const colors = d3.range(n).map((i) => s.classColors[i] ?? scheme[i % scheme.length]);
  const fills = new Map(Array.from(ind.entries, ([iso, e]) => [iso, colors[classIndex(e.v, breaks)]]));
  const rows = classLabels(breaks, format).map((label, i) => ({ label, color: colors[i], rank: 0 }));
  return { fills, circles: [], breaks, block: { title: "Unité : " + ind.unit, lines, rows: [...rows, ...noData] } };
}
