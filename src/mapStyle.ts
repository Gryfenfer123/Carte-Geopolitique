// ---------------------------------------------------------------------------
// Habillage de la carte exportée : couleurs de fond, palettes, et ce que devient un indicateur
// (aplats en paliers, ou cercles proportionnels pour les totaux) avec sa légende.
// ---------------------------------------------------------------------------

import * as d3 from "d3";
import { formatOwidNumber } from "./indicators";
import { classBreaks, classIndex, classLabels, divergingBreaks, TOTALS, type Method } from "./mapLegendModel";
import type { Block, Indicator, LegendRow } from "./mapData";
import type { Look } from "./mapLooks";

const CIRCLE = "#c0392b";
const CIRCLE_NEG = "#2166ac";
const MAX_RADIUS = 95;

// Palettes ColorBrewer (voir docs/sources/carte.md), fournies par d3.
export const PALETTES = [
  { id: "orange", label: "Jaune → rouge", scheme: d3.schemeYlOrRd },
  { id: "bleu", label: "Jaune → bleu", scheme: d3.schemeYlGnBu },
  { id: "vert", label: "Jaune → vert", scheme: d3.schemeYlGn },
  { id: "violet", label: "Bleu → violet", scheme: d3.schemeBuPu },
  { id: "brun", label: "Jaune → brun", scheme: d3.schemeYlOrBr },
] as const;

// Couleur proposée par sujet : le rouge est réservé aux sujets où « beaucoup » évoque une tension.
const BY_CATEGORY: Record<string, string> = {
  demographie: "brun", refugies: "orange", economie: "bleu", energie: "brun", militaire: "orange",
  democratie: "vert", commerce: "bleu", sante: "violet", education: "violet", numerique: "bleu",
};
export const defaultPalette = (category: string) => BY_CATEGORY[category] ?? "bleu";

export type Classing = { count: number; method: Method; palette: string };
export type Circle = { iso: string; r: number; color: string };
export type Theme = { fills: Map<string, string> | null; circles: Circle[]; block: Block };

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

export const isSymbolMap = (ind: Indicator) => TOTALS.has(ind.id);

/** Paliers et cercles sont calculés sur le MONDE entier : ils gardent le même sens d'une région à l'autre. */
export function buildTheme(ind: Indicator, c: Classing, years: string, look: Look, accent: string): Theme {
  const values = Array.from(ind.entries.values(), (e) => e.v);
  const lines = ["Source : " + ind.source, (years.includes(" ") ? "Années : " : "Année : ") + years];
  const noData: LegendRow = { label: "Pas de donnée", color: look.panel, rank: 0, hatch: true };
  const member = accent;
  const format = (v: number) => formatOwidNumber(v, Number.isInteger(v) ? 0 : ind.decimals);
  if (ind.unit === "oui/non") {
    const fills = new Map(Array.from(ind.entries, ([iso, e]) => [iso, e.v ? member : look.land]));
    const rows = [{ label: "Membre", color: member, rank: 0 }, { label: "Non membre", color: look.land, rank: 0 }];
    return { fills, circles: [], block: { title: "Légende", lines, rows } };
  }
  const signed = Math.min(...values) < 0 && Math.max(...values) > 0;
  if (isSymbolMap(ind)) {
    const max = Math.max(...values.map(Math.abs)) || 1;
    const radius = (v: number) => MAX_RADIUS * Math.sqrt(Math.abs(v) / max); // surface proportionnelle
    const circles = Array.from(ind.entries, ([iso, e]) => ({ iso, r: radius(e.v), color: e.v < 0 ? CIRCLE_NEG : CIRCLE }))
      .filter((o) => o.r > 0)
      .sort((a, b) => b.r - a.r);
    const legend = [max, max / 4, max / 16].map((v) => {
      const nice = Number(v.toPrecision(1));
      return { r: radius(nice), label: format(nice) };
    });
    const rows: LegendRow[] = signed
      ? [{ label: "Solde positif", color: CIRCLE, rank: 0 }, { label: "Solde négatif", color: CIRCLE_NEG, rank: 0 }]
      : [];
    return { fills: null, circles, block: { title: "Unité : " + ind.unit, lines, rows: [...rows, noData], circles: legend } };
  }
  const breaks = signed ? divergingBreaks(values, c.count, c.method) : classBreaks(values, c.count, c.method);
  const n = Math.max(3, breaks.length + 1);
  const chosen = (PALETTES.find((p) => p.id === c.palette) ?? PALETTES[0]).scheme;
  // La mer est blanche : la teinte la plus pâle de la palette est écartée, sinon le pays disparaît dans le fond.
    const scheme = signed ? d3.schemeRdBu[n].map((c) => (c === "#f7f7f7" ? "#e9e3cf" : c)) : chosen[n + 1].slice(1);
  const fills = new Map(Array.from(ind.entries, ([iso, e]) => [iso, scheme[classIndex(e.v, breaks)]]));
  const rows = classLabels(breaks, format).map((label, i) => ({ label, color: scheme[i], rank: 0 }));
  return { fills, circles: [], block: { title: "Unité : " + ind.unit, lines, rows: [...rows, noData] } };
}
