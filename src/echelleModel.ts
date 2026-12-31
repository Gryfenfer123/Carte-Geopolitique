// ---------------------------------------------------------------------------
// Échelle de couleurs d'un indicateur : classes, dégradé continu ou logarithmique.
// Logique pure (sans DOM), partagée par la carte et par l'export.
// ---------------------------------------------------------------------------

export type Echelle = "degrade" | "log" | "classes";

export const ECHELLES: [Echelle, string][] = [
  ["degrade", "Dégradé continu"],
  ["log", "Logarithmique (grands écarts)"],
  ["classes", "Classes (paliers)"],
];

/** Une échelle logarithmique n'a de sens que sans valeur négative. */
export const logPossible = (values: number[]) => values.length > 0 && values.every((v) => v >= 0) && values.some((v) => v > 0);

/**
 * Position d'une valeur dans le dégradé (0 = plus pâle, 1 = plus foncé) et l'inverse, pour les repères.
 * « degrade » suit la racine carrée (l'échelle d'origine de la carte). « log » : un zéro reste au plus pâle.
 * `symetrique` : zéro au milieu (valeurs négatives et positives).
 */
export function echelleContinue(values: number[], type: "degrade" | "log", symetrique = false) {
  const log = type === "log" && logPossible(values);
  const aller = log ? Math.log : (v: number) => Math.sign(v) * Math.sqrt(Math.abs(v));
  const retour = log ? Math.exp : (x: number) => Math.sign(x) * x * x;
  const amplitude = Math.max(...values.map(Math.abs));
  const min = symetrique ? -amplitude : Math.min(...(log ? values.filter((v) => v > 0) : values));
  const max = symetrique ? amplitude : Math.max(...values);
  const a = aller(min);
  const b = aller(max);
  return {
    t: (v: number) => (a === b ? 0.5 : log && v <= min ? 0 : Math.min(1, Math.max(0, (aller(v) - a) / (b - a)))),
    valeur: (t: number) => (t <= 0 ? min : t >= 1 ? max : retour(a + t * (b - a))),
  };
}

// --- Choix fait sur la carte, retenu par indicateur dans ce navigateur -------------
const CLE = "echelle-indicateur:";

export function lireEchelle(id: string): Echelle | null {
  try {
    const v = localStorage.getItem(CLE + id);
    return ECHELLES.some(([e]) => e === v) ? (v as Echelle) : null;
  } catch {
    return null;
  }
}

export function retenirEchelle(id: string, echelle: Echelle) {
  try {
    localStorage.setItem(CLE + id, echelle);
  } catch {
    /* le choix ne sera pas retenu */
  }
}
