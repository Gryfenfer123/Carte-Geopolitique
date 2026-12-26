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

/**
 * Bornes de paliers « par quantiles » : chaque palier regroupe à peu près le même nombre de pays, ce qui
 * permet d'en différencier beaucoup. Les bornes sont arrondies ; les doublons sautent (moins de paliers).
 */
export function classBreaks(values: number[], count = 6): number[] {
  const s = [...values].sort((a, b) => a - b);
  if (!s.length) return [];
  const breaks: number[] = [];
  for (let i = 1; i < count; i++) {
    const pos = (i / count) * (s.length - 1);
    const lo = Math.floor(pos);
    const hi = Math.ceil(pos);
    const b = round2(s[lo] + (s[hi] - s[lo]) * (pos - lo));
    if (b > s[0] && b <= s[s.length - 1] && b !== breaks[breaks.length - 1]) breaks.push(b);
  }
  return breaks;
}

/** Rang du palier d'une valeur : une valeur égale à une borne va dans le palier du dessus. */
export function classIndex(v: number, breaks: number[]): number {
  return breaks.filter((b) => v >= b).length;
}

export function classLabels(breaks: number[], format: (v: number) => string): string[] {
  if (!breaks.length) return ["Toutes les valeurs"];
  return [
    "moins de " + format(breaks[0]),
    ...breaks.slice(1).map((b, i) => `de ${format(breaks[i])} à moins de ${format(b)}`),
    format(breaks[breaks.length - 1]) + " et plus",
  ];
}
