// Règles de la page d'accueil — logique pure, sans DOM (test : npm run test:accueil).

/**
 * L'accueil s'affiche à la première visite ; ensuite le site s'ouvre directement sur la carte.
 * Une adresse qui porte un « # » vise déjà quelque chose de précis (page légale, lien d'un mail de compte) : on n'y met pas d'écran devant.
 */
export function doitAfficher(etat: { dejaEntre: boolean; hash: string }): boolean {
  return !etat.dejaEntre && etat.hash.replace(/^#/, "") === "";
}

/** Contour dentelé d'un timbre rond (repère 1000 × 1000) : `n` dents de rayon `b` creusées dans un cercle de rayon `r`. */
export function contourTimbreRond(r: number, n: number, b: number): string {
  const pas = (2 * Math.PI) / n;
  const g = b / r; // demi-angle d'une dent
  const p = (a: number) => `${(500 + r * Math.cos(a)).toFixed(1)},${(500 + r * Math.sin(a)).toFixed(1)}`;
  let d = `M${p(g)}`;
  for (let i = 0; i < n; i++) d += `A${r},${r} 0 0 1 ${p((i + 1) * pas - g)}A${b},${b} 0 0 0 ${p((i + 1) * pas + g)}`;
  return d + "Z";
}
