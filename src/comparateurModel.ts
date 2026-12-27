// Comparateur : calculs des barres et des années. Logique pure (aucun accès à la page).

/** Position et largeur (en %) de chaque barre sur une échelle commune qui contient toujours zéro. */
export function barres(valeurs: (number | null)[]): { zero: number; barres: ({ debut: number; largeur: number } | null)[] } {
  const nombres = valeurs.filter((v): v is number => v !== null);
  const min = Math.min(0, ...nombres);
  const etendue = Math.max(0, ...nombres) - min || 1;
  const zero = (-min / etendue) * 100;
  return {
    zero,
    barres: valeurs.map((v) => (v === null ? null : { debut: v < 0 ? zero + (v / etendue) * 100 : zero, largeur: (Math.abs(v) / etendue) * 100 })),
  };
}

/** Vrai si les chiffres comparés ne datent pas tous de la même année. */
export function anneesDifferentes(annees: (number | null)[]): boolean {
  return new Set(annees.filter((a) => a !== null)).size > 1;
}
