// Petits pictogrammes des encadrés qui ouvrent une frise, un arbre généalogique ou un hémicycle.
// Même grille (24 × 24) et même épaisseur de trait pour les trois ; les couleurs sont dans pictosOuverture.css.
const picto = (d: string) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const point = (cx: number, cy: number, r: number) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="currentColor" stroke="none"/>`;

/** Frise : un axe fléché et trois repères datés, au-dessus et en dessous. */
export const FRISE_PICTO = picto(
  '<path d="M2.5 12h18.5M18.5 9.5 21 12l-2.5 2.5"/><path d="M6 12V7M11 12v5M16 12V8.5"/>' +
    point(6, 5.8, 2) + point(11, 18.2, 2) + point(16, 7.3, 2)
);

/** Arbre généalogique : un couple (carré et rond) et leurs deux enfants. */
export const ARBRE_PICTO = picto(
  '<rect x="3" y="3" width="6" height="6" rx="1.2"/><circle cx="18" cy="6" r="3"/>' +
    '<path d="M9 6h6M12 6v6.5M6 15.5v-3h12v3"/><circle cx="6" cy="18.5" r="3"/><rect x="15" y="15.5" width="6" height="6" rx="1.2"/>'
);

/** Hémicycle : deux rangées de sièges en demi-cercle autour de la tribune. */
export const HEMICYCLE_PICTO = picto(
  [[2.8, 17], [4, 12.4], [7.4, 9], [12, 7.8], [16.6, 9], [20, 12.4], [21.2, 17], [7.4, 17], [9.7, 13], [14.3, 13], [16.6, 17]]
    .map(([x, y]) => point(x, y, 1.65))
    .join("") + '<path d="M10.8 17.4h2.4" stroke-width="2.4"/>'
);
