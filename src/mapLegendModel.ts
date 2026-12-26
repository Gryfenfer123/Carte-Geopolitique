// ---------------------------------------------------------------------------
// Contenu des légendes (export de la carte, panneau Indicateurs). Logique pure, sans DOM.
// ---------------------------------------------------------------------------

// Indicateurs présents depuis la reprise de l'ancienne version : attribués à Our World in Data.
const OWID_IDS = new Set([
  "population", "pib", "pib_par_habitant", "co2_total", "co2_par_habitant", "ges_par_habitant",
  "energie_par_habitant", "mil_pct_pib", "mil_depenses", "effectifs_armee_pct", "democratie_electorale",
  "democratie_liberale", "corruption_ipc", "commerce_pct_pib", "esperance_vie", "fecondite", "age_median",
  "urbanisation", "chomage", "idh", "ide_entrant_pct_pib", "pauvrete_extreme", "gini", "part_renouvelables",
  "part_fossile", "part_charbon", "part_gaz", "part_petrole", "part_nucleaire",
]);

/**
 * Source d'un indicateur, telle que le projet l'a notée. Les indicateurs ajoutés le 17/10/2026 n'ont
 * pas de source individuelle enregistrée : on le dit au lieu d'en attribuer une.
 */
export function indicatorSource(id: string): string {
  return OWID_IDS.has(id)
    ? "Our World in Data"
    : "non enregistrée précisément (compilation CIA Factbook, Banque mondiale, OMS/UNICEF, UNESCO, UIT, OCDE, FAS, via Wikipédia)";
}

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
