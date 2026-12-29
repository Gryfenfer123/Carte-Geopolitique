// Les 17 pictogrammes des ressources (SVG maison, 24×24, contour clair pour rester lisibles sur tous les fonds).
// Chaque forme suit la demande de Martin : lingot (bauxite, cuivre, or, argent), triangle de couleur (manganèse, chrome,
// cobalt, nickel, lithium, graphite, zinc), et dessins propres pour charbon, gaz, pétrole, uranium, fer, diamant.
import type { RessourceId } from "./ressourcesModel";

const C = "#ffffff"; // contour clair

const lingot = (haut: string, face: string, bas: string): string =>
  `<path d="M7.500 7h9l3.500 10H4Z" fill="${face}" stroke="${C}" stroke-width="1.5" stroke-linejoin="round"/>` +
  `<path d="M7.500 7h9l1.500 4.200H6Z" fill="${haut}"/><path d="M4 17h16l-.4-1.200H4.400Z" fill="${bas}"/>`;
const triangle = (couleur: string): string =>
  `<path d="M12 3.500 21 20H3Z" fill="${couleur}" stroke="${C}" stroke-width="1.600" stroke-linejoin="round"/>`;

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
    `<g fill="#1a1a1a"><circle cx="12" cy="12" r="1.800"/><path d="M12 10.200 7.600 4.200a9 9 0 0 1 8.800 0Z" transform="rotate(0 12 12)"/>` +
    `<path d="M12 10.200 7.600 4.200a9 9 0 0 1 8.800 0Z" transform="rotate(120 12 12)"/><path d="M12 10.200 7.600 4.200a9 9 0 0 1 8.800 0Z" transform="rotate(240 12 12)"/></g>`,
  bauxite: lingot("#a9c9ee", "#5b8fc7", "#3d6aa0"),
  cuivre: lingot("#e8a468", "#c8742e", "#8f4d17"),
  or: lingot("#fff0a0", "#e6b422", "#a8790e"),
  fer:
    `<g stroke="${C}" stroke-width="1.400" stroke-linejoin="round" fill="#8a949e"><rect x="3.500" y="13.500" width="8" height="5.500" rx="1"/><rect x="12.500" y="13.500" width="8" height="5.500" rx="1"/><rect x="8" y="6" width="8" height="5.500" rx="1"/></g>` +
    `<path d="M5 15h5M14 15h5M9.500 7.500h5" stroke="#d3dae0" stroke-width="1.200" stroke-linecap="round"/>`,
  argent: lingot("#f2f4f7", "#c3c8cf", "#8d939c"),
  manganese: triangle("#b79a73"),
  diamant:
    `<path d="M7 4.500h10l4 5.500-9 10.500L3 10Z" fill="#7fe3f0" stroke="${C}" stroke-width="1.500" stroke-linejoin="round"/>` +
    `<path d="M3 10h18M9 4.500 7.500 10 12 20.500 16.500 10 15 4.500" fill="none" stroke="#2c9db0" stroke-width="1" stroke-linejoin="round"/>`,
  chrome: triangle("#f08a7a"),
  cobalt: triangle("#7a4a2a"),
  nickel: triangle("#ee86b8"),
  lithium: triangle("#8e5bd0"),
  graphite: triangle("#8c1c2e"),
  zinc: triangle("#5bc0f0"),
};

/** Le pictogramme en SVG (balise complète), à insérer dans la carte, le panneau ou la légende. */
export const svgRessource = (id: RessourceId, taille = 22): string =>
  `<svg viewBox="0 0 24 24" width="${taille}" height="${taille}" aria-hidden="true" focusable="false">${DESSINS[id]}</svg>`;
