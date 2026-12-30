// Les 17 pictogrammes des ressources (SVG maison, 24×24, contour clair pour rester lisibles sur tous les fonds).
// Chaque forme suit la demande de Martin : lingot (bauxite, cuivre, or, argent), triangle de couleur (manganèse, chrome,
// cobalt, nickel, lithium, graphite, zinc), et dessins propres pour charbon, gaz, pétrole, uranium, fer, diamant.
import type { RessourceId } from "./ressourcesModel";

const C = "#ffffff"; // contour clair

// Aides de dessin : aplats seulement (pas de dégradés, pour que chaque pictogramme reste autonome dans la carte).
const ROCHE = "M3.800 15 5.500 8.800 10 4.800l6.300.7L20.200 10l.4 6.600-5.600 4H8Z";
const roche = (base: string, clair: string, sombre: string): string =>
  `<path d="${ROCHE}" fill="${base}" stroke="${C}" stroke-width="1.500" stroke-linejoin="round"/>` +
  `<path d="M5.500 8.800 10 4.800l6.300.7-3.800 4.500Z" fill="${clair}"/><path d="M20.600 16.600 15 20.600H8l4.500-6.400Z" fill="${sombre}"/>`;
const eclat = (x: number, y: number, r = 2): string =>
  `<path d="M${x} ${y - r}L${x + r * 0.3} ${y - r * 0.3} ${x + r} ${y} ${x + r * 0.3} ${y + r * 0.3} ${x} ${y + r} ${x - r * 0.3} ${y + r * 0.3} ${x - r} ${y} ${x - r * 0.3} ${y - r * 0.3}Z" fill="#fff"/>`;
const points = (cx: number, cy: number, r: number, couleur: string): string => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${couleur}"/>`;
const pepite = (d: string, base: string): string => `<path d="${d}" fill="${base}" stroke="${C}" stroke-width="1.400" stroke-linejoin="round"/>`;
const pepites = (base: string, clair: string, sombre: string): string =>
  pepite("M2.800 19.500C2.200 16.900 3.800 15.200 6 14.900c2.200-.2 4 1.200 4 3.400 0 2.200-1.800 3.200-3.800 3.200-1.800 0-3-.5-3.400-2Z", base) +
  pepite("M12 19.800c-.5-2.400.9-4.200 3.100-4.500 2.300-.3 4.300 1 4.500 3.200.2 2.200-1.600 3.500-3.700 3.600-1.900.1-3.400-.5-3.900-2.300Z", base) +
  pepite("M6.500 13.200C5.600 10.600 7.200 8 9.800 7.400c2.700-.6 5.200.9 5.500 3.600.3 2.600-1.800 4.400-4.400 4.500-2.200.1-3.700-.8-4.400-2.300Z", base) +
  `<path d="M8 10.200c.8-1 2-1.300 3.100-.9M4.800 17.200c.5-.7 1.300-1 2.100-.8M14.200 17.300c.6-.7 1.500-.9 2.300-.6" stroke="${clair}" stroke-width="1.300" stroke-linecap="round" fill="none"/>` +
  `<path d="M4.500 20.600c1.200.8 2.800.8 4 0M14 21.300c1.200.8 2.800.8 4 0M8.800 15.200c1 .4 2.200.4 3.200 0" stroke="${sombre}" stroke-width="1.200" stroke-linecap="round" fill="none"/>` +
  eclat(18.500, 7, 2.200) + eclat(4.500, 6.500, 1.500);
const prisme = (x: number, y: number, h: number, couleur: string, clair: string, sombre: string): string =>
  `<path d="M${x} ${y}l2.400-1.800 2.400 1.800v${h}l-2.400 1.600-2.400-1.600Z" fill="${couleur}" stroke="${C}" stroke-width="1.300" stroke-linejoin="round"/>` +
  `<path d="M${x} ${y}l2.400-1.800v${h + 3.400}L${x} ${y + h}Z" fill="${clair}"/><path d="M${x + 4.800} ${y}v${h}l-2.400 1.600v-3.400Z" fill="${sombre}"/>`;
const cube = (x: number, y: number, t: number, haut: string, gauche: string, droite: string): string =>
  `<path d="M${x} ${y}l${t} -${t * 0.5} ${t} ${t * 0.5} 0 ${t}l-${t} ${t * 0.5} -${t} -${t * 0.5}Z" fill="${gauche}" stroke="${C}" stroke-width="1.300" stroke-linejoin="round"/>` +
  `<path d="M${x} ${y}l${t} -${t * 0.5} ${t} ${t * 0.5} -${t} ${t * 0.5}Z" fill="${haut}"/><path d="M${x + t} ${y + t * 0.5}l${t} -${t * 0.5} 0 ${t}l-${t} ${t * 0.5}Z" fill="${droite}"/>`;

export const COULEUR_RESSOURCE: Record<RessourceId, string> = {
  charbon: "#2e2e33", gaz: "#3a9bff", petrole: "#3b2a1c", uranium: "#f2d21b",
  bauxite: "#5b8fc7", cuivre: "#c8742e", or: "#e6b422", fer: "#8a949e", argent: "#c3c8cf",
  manganese: "#b79a73", diamant: "#7fe3f0", chrome: "#f08a7a", cobalt: "#7a4a2a", nickel: "#ee86b8",
  lithium: "#8e5bd0", graphite: "#8c1c2e", zinc: "#5bc0f0",
};

const DESSINS: Record<RessourceId, string> = {
  charbon:
    `<path d="M5 15.500 7 8.500l5-3.500 6 2.500 2 6-3.500 5.500H8.500Z" fill="#2e2e33" stroke="${C}" stroke-width="1.500" stroke-linejoin="round"/>` +
    `<path d="M9 9.500 12 7l3.500 2-2.500 3Z" fill="#5a5a63"/>`,
  gaz:
    `<path d="M12 2.500c.8 3.500 5.500 6 5.500 11a5.500 5.500 0 0 1-11 0c0-2 1-3.500 2.200-4.600.2 1.400.9 2.200 1.700 2.600C10 8.500 10.500 5 12 2.500Z" fill="#3a9bff" stroke="${C}" stroke-width="1.500" stroke-linejoin="round"/>` +
    `<path d="M12 12.500c1.500 1.500 2.600 2.600 2.600 4a2.600 2.600 0 0 1-5.200 0c0-1.400 1.100-2.500 2.600-4Z" fill="#bfe3ff"/>`,
  petrole:
    `<rect x="5.500" y="3.500" width="13" height="17" rx="2.500" fill="#3b2a1c" stroke="${C}" stroke-width="1.500"/>` +
    `<path d="M5.500 8.500h13M5.500 15.500h13" stroke="#c9a46b" stroke-width="1.600"/><rect x="10" y="3.500" width="4" height="1.800" fill="#c9a46b"/>`,
  uranium:
    `<circle cx="12" cy="12" r="9.500" fill="#f2d21b" stroke="${C}" stroke-width="1.500"/>` +
    `<g fill="#1a1a1a"><circle cx="12" cy="12" r="1.800"/><path d="M12 10.200 7.600 4.200a9 9 0 0 1 8.800 0Z"/>` +
    `<path d="M12 10.200 7.600 4.200a9 9 0 0 1 8.800 0Z" transform="rotate(120 12 12)"/><path d="M12 10.200 7.600 4.200a9 9 0 0 1 8.800 0Z" transform="rotate(240 12 12)"/></g>`,
  // Roche bleu-gris parsemée de petits cailloux clairs (la bauxite est une roche rougeâtre ; ici bleu métallique demandé par Martin).
  bauxite: roche("#5b8fc7", "#8fb7e3", "#3d6aa0") + points(9, 11, 1.300, "#cfe3f8") + points(14.500, 13, 1.600, "#a9c9ee") + points(11, 16.500, 1.100, "#cfe3f8") + points(16, 9, 1, "#cfe3f8"),
  // Roche cuivrée avec des taches vertes de malachite.
  cuivre: roche("#c8742e", "#e8a468", "#8f4d17") + points(9.500, 10.500, 1.700, "#3fb68b") + points(14.500, 14.500, 1.400, "#2d9a74") + points(10.500, 16.500, 1, "#3fb68b") + points(15.500, 9, 1, "#3fb68b"),
  or: pepites("#f2c230", "#fff3a8", "#b8860b"),
  fer:
    `<g stroke="${C}" stroke-width="1.400" stroke-linejoin="round"><rect x="3.500" y="13.500" width="8" height="5.500" rx="1" fill="#8a949e"/><rect x="12.500" y="13.500" width="8" height="5.500" rx="1" fill="#8a949e"/><rect x="8" y="6" width="8" height="5.500" rx="1" fill="#9aa4ae"/></g>` +
    `<path d="M5 15h5M14 15h5M9.500 7.500h5" stroke="#d3dae0" stroke-width="1.200" stroke-linecap="round"/><path d="M5 17.800h5M14 17.800h5M9.500 10.300h5" stroke="#6a737c" stroke-width="1" stroke-linecap="round"/>`,
  argent: pepites("#c9cfd8", "#f4f6f9", "#8d939c"),
  // Roche brune avec des nodules beiges arrondis.
  manganese: roche("#6a5240", "#8c735c", "#46362a") + points(9.500, 11, 2, "#d9c3a0") + points(14.500, 13.500, 2.300, "#c9b087") + points(11, 16.500, 1.400, "#e6d4b6") + points(15, 8.500, 1.100, "#d9c3a0"),
  diamant:
    `<path d="M7 4.500h10l4 5.500-9 10.500L3 10Z" fill="#7fe3f0" stroke="${C}" stroke-width="1.500" stroke-linejoin="round"/>` +
    `<path d="M3 10h18" stroke="#2c9db0" stroke-width="1"/><path d="M7 4.500 9.500 10 12 4.500 14.500 10 17 4.500M9.500 10 12 20.500 14.500 10" fill="none" stroke="#2c9db0" stroke-width="1" stroke-linejoin="round"/>` +
    `<path d="M3 10h6.500L12 20.500Z" fill="#a9f0f8" opacity=".7"/>` + eclat(19.500, 4.500, 2.200),
  // Roche rose saumon traversée de veines sombres.
  chrome: roche("#f08a7a", "#f8b3a6", "#c35f50") + `<path d="M8 10.500l4 3 5-2M10 17l3-2.500" stroke="#5a2a25" stroke-width="1.500" stroke-linecap="round" fill="none"/>`,
  // Roche brune avec des éclats bleu cobalt.
  cobalt: roche("#7a4a2a", "#9d6a45", "#52301a") + points(9.500, 11, 1.500, "#3b6fd0") + points(14.500, 14, 1.700, "#2d57b0") + points(11.500, 16.500, 1, "#5b8ae8") + points(15.500, 9, 1, "#3b6fd0"),
  // Roche rose avec des veines vertes (garniérite).
  nickel: roche("#ee86b8", "#f6aed0", "#c0588c") + `<path d="M7.500 12.500c2-2.200 3.500-.2 5-2s3 0 4.500-1.200M10 17c1.500-1.800 3-.5 4.500-2" stroke="#4fbf7a" stroke-width="1.800" stroke-linecap="round" fill="none"/>`,
  // Grappe de cristaux violets.
  lithium: prisme(4.500, 11, 7, "#8e5bd0", "#b08ae6", "#6a3fa8") + prisme(9.500, 7, 11, "#9a68dc", "#bd9aee", "#7447b5") + prisme(14.500, 10, 8, "#8e5bd0", "#b08ae6", "#6a3fa8") + eclat(19.500, 5.500, 1.800),
  // Roche bordeaux feuilletée, avec des paillettes argentées.
  graphite: roche("#8c1c2e", "#b0364a", "#5e0f1d") + `<path d="M7 11.500h6M9 14h8M8 16.500h5.500" stroke="#d7dbe2" stroke-width="1.300" stroke-linecap="round"/>` + eclat(16, 8.500, 1.500),
  // Amas de cristaux cubiques bleu ciel.
  zinc: cube(3.500, 13, 4.200, "#bfe8fa", "#5bc0f0", "#3a98c8") + cube(11.500, 11, 4.800, "#bfe8fa", "#5bc0f0", "#3a98c8") + cube(8, 6, 3.600, "#d7f1fc", "#6cc9f4", "#3a98c8"),
};

/** Le pictogramme en SVG (balise complète), à insérer dans la carte, le panneau ou la légende. */
export const svgRessource = (id: RessourceId, taille = 22): string =>
  `<svg viewBox="0 0 24 24" width="${taille}" height="${taille}" aria-hidden="true" focusable="false">${DESSINS[id]}</svg>`;
