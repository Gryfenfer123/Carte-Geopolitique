// ---------------------------------------------------------------------------
// Contenu des légendes (export de la carte, panneau Indicateurs). Logique pure, sans DOM.
// ---------------------------------------------------------------------------

/** « 2024 » ou « 2019 à 2024 » : les années des valeurs réellement affichées. */
export function yearRange(years: number[]): string {
  if (!years.length) return "";
  const min = Math.min(...years);
  const max = Math.max(...years);
  return min === max ? String(min) : `${min} à ${max}`;
}

/** Arrondit à deux chiffres significatifs, pour des bornes de paliers lisibles. */
function round2(v: number): number {
  return v === 0 ? 0 : Number(v.toPrecision(2));
}

/** « quantiles » : même nombre de pays par palier. « egaux » : même largeur. « progressif » : chaque borne multiplie la précédente (grands écarts). */
export type Method = "quantiles" | "egaux" | "progressif";

function quantile(sorted: number[], t: number): number {
  const pos = t * (sorted.length - 1);
  const lo = Math.floor(pos);
  return sorted[lo] + (sorted[Math.ceil(pos)] - sorted[lo]) * (pos - lo);
}

/** Bornes de paliers, arrondies ; les doublons sautent (on obtient alors moins de paliers). */
export function classBreaks(values: number[], count = 6, method: Method = "quantiles"): number[] {
  const s = [...values].sort((a, b) => a - b);
  if (!s.length) return [];
  const min = s[0];
  const max = s[s.length - 1];
  const breaks: number[] = [];
  // Le départ de la progression ignore les plus petites valeurs, sinon les premiers paliers restent presque vides.
  const low = Math.max(quantile(s, 0.1), max / 1e5);
  const progressive = method === "progressif" && min >= 0 && low > 0;
  for (let i = 1; i < count; i++) {
    const b = round2(progressive ? low * (max / low) ** ((i - 0.5) / count) : method === "egaux" ? min + ((max - min) * i) / count : quantile(s, i / count));
    if (b > min && b <= max && b !== breaks[breaks.length - 1]) breaks.push(b);
  }
  return breaks;
}

/** Valeurs négatives ET positives : paliers symétriques autour de zéro (nombre pair de paliers). */
export function divergingBreaks(values: number[], count: number, method: Method): number[] {
  const half = Math.max(2, Math.floor(count / 2));
  const abs = values.map(Math.abs).filter((v) => v > 0).sort((a, b) => a - b);
  const positive: number[] = [];
  for (let i = 1; i < half && abs.length; i++) {
    const b = round2(method === "egaux" ? (quantile(abs, 0.95) * i) / half : quantile(abs, i / half));
    if (b > 0 && b !== positive[positive.length - 1]) positive.push(b);
  }
  return [...positive.map((b) => -b).reverse(), 0, ...positive];
}

/**
 * Indicateurs qui sont des TOTAUX (effectifs, montants) et non des taux : la convention cartographique
 * est de les représenter par des cercles proportionnels, pas en coloriant les pays (docs/sources/carte.md).
 */
export const TOTALS = new Set([
  "population", "solde_migratoire", "refugies_accueillis", "refugies_origine", "demandeurs_asile",
  "refugies_palestine_unrwa", "deplaces_internes_conflits", "deplacements_catastrophes", "apatrides", "pib",
  "co2_total", "mil_depenses", "effectifs_armee", "ogives_nucleaires", "casques_bleus_onu", "effectifs_otan",
]);

/** Rang du palier d'une valeur : une valeur égale à une borne va dans le palier du dessus. */
export function classIndex(v: number, breaks: number[]): number {
  return breaks.filter((b) => v >= b).length;
}

export function classLabels(breaks: number[], format: (v: number) => string): string[] {
  if (!breaks.length) return ["Toutes les valeurs"];
  return [
    "moins de " + format(breaks[0]),
    ...breaks.slice(1).map((b, i) => `${format(breaks[i])} – ${format(b)}`),
    format(breaks[breaks.length - 1]) + " et plus",
  ];
}
