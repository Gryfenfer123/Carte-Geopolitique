// Petits pictogrammes des encadrés qui ouvrent une frise, un arbre généalogique ou un hémicycle.
// La frise garde son dessin au trait (grille 24 × 24) en attendant le choix de Martin ; tailles et couleurs : pictosOuverture.css.
const picto = (d: string) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const point = (cx: number, cy: number, r: number) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="currentColor" stroke="none"/>`;

/** Frise : un axe fléché et trois repères datés, au-dessus et en dessous. */
export const FRISE_PICTO = picto(
  '<path d="M2.5 12h18.5M18.5 9.5 21 12l-2.5 2.5"/><path d="M6 12V7M11 12v5M16 12V8.5"/>' +
    point(6, 5.8, 2) + point(11, 18.2, 2) + point(16, 7.3, 2)
);

// Arbre et hémicycle : pastilles « timbre rond » choisies par Martin (codes AA2 et HH4, 2026-12-30).
const ENCRE = "#1b2447"; // fixe : la pastille garde son fond pastel en thème sombre aussi
const f = (n: number) => Math.round(n * 100) / 100;

/** Disque à bord perforé (24 crans) dans une grille 48 × 48. */
function bordTimbre(rayon = 22, cran = 1.7, crans = 24): string {
  const point = (angle: number) => `${f(24 + rayon * Math.cos(angle))} ${f(24 + rayon * Math.sin(angle))}`;
  let d = "";
  for (let i = 0; i < crans; i++) {
    const a = (2 * Math.PI * i) / crans;
    const ouverture = cran / rayon;
    d += i === 0 ? `M${point(a - ouverture)}` : `A${rayon} ${rayon} 0 0 1 ${point(a - ouverture)}`;
    d += `A${cran} ${cran} 0 0 0 ${point(a + ouverture)}`;
  }
  return `${d}A${rayon} ${rayon} 0 0 1 ${point(-cran / rayon)}Z`;
}

const pastille = (fond: string, dessin: string) =>
  `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="${bordTimbre()}" fill="${fond}"/>` +
  `<g transform="translate(9 9) scale(1.25)" fill="${ENCRE}">${dessin}</g></svg>`;
const bloc = (x: number, y: number, l: number, h: number, rx = 0.35) => `<rect x="${x}" y="${y}" width="${l}" height="${h}" rx="${rx}"/>`;

/** Arbre généalogique : deux parents et leur enfant, en cases reliées. */
export const ARBRE_PICTO = pastille(
  "#f5a9c6",
  bloc(1, 2.7, 8, 4.6) + bloc(15, 2.7, 8, 4.6) + bloc(7.5, 17, 9, 5) +
    `<path d="M5 7v5h14V7M12 12v5" fill="none" stroke="${ENCRE}" stroke-width="1.5"/>`
);

/** Hémicycle : un palais à trois colonnes sur son perron (le siège d'une assemblée). */
export const HEMICYCLE_PICTO = pastille(
  "#cdb9e6",
  '<path d="M12 1L21.5 6v2h-19V6Z"/>' +
    [6, 12, 18].map((x) => bloc(x - 1.3, 9, 2.6, 7, 0.1)).join("") +
    bloc(3, 17, 18, 2.2, 0.2) + bloc(1, 20.2, 22, 2.6, 0.2)
);
