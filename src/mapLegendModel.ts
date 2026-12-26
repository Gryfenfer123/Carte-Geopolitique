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

/**
 * Valeur correspondant à la position t (0 à 1) sur la barre de couleurs. La carte utilise une échelle
 * en racine carrée (voir indicators.ts) : le milieu de la barre n'est PAS la moyenne du min et du max.
 */
export function valueAt(t: number, min: number, max: number): number {
  const root = (v: number) => Math.sign(v) * Math.sqrt(Math.abs(v));
  const r = root(min) + t * (root(max) - root(min));
  return Math.sign(r) * r * r;
}
