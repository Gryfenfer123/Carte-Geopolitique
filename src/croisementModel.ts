// Plusieurs indicateurs d'un même pays sur un même graphique : choix de l'échelle. Logique pure (aucun accès à la page).

/**
 * Même unité : les vraies valeurs, sur un seul axe. Unités différentes : chaque courbe est ramenée à sa propre
 * échelle (0 = son plus bas, 100 = son plus haut sur la période), ce qui marche aussi avec des valeurs négatives.
 */
export function echelles(unites: string[], valeurs: (number | null)[][]): { commune: boolean; hauteurs: (number | null)[][] } {
  const commune = new Set(unites).size <= 1;
  if (commune) return { commune, hauteurs: valeurs };
  const hauteurs = valeurs.map((serie) => {
    const nums = serie.filter((v): v is number => v !== null);
    const bas = Math.min(...nums);
    const ecart = Math.max(...nums) - bas;
    return serie.map((v) => (v === null ? null : ecart ? (100 * (v - bas)) / ecart : 50));
  });
  return { commune, hauteurs };
}
