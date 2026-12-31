// Animations simplifiées : un fond fixe et un dessin par temps (les légendes sont dans cellule.json).
const svg = (fond: string, temps: string[]): string =>
  `<svg viewBox="0 0 400 220" xmlns="http://www.w3.org/2000/svg">${fond}${temps.map((d, i) => `<g data-temps="${i}">${d}</g>`).join("")}</svg>`;
const t = (x: number, y: number, texte: string): string => `<text x="${x}" y="${y}" text-anchor="middle">${texte}</text>`;
/** Objet qui se déplace de (dx, dy), en boucle. */
const va = (dessin: string, dx: number, dy: number, retard = 0): string =>
  `<g class="cel-va" style="--dx:${dx}px;--dy:${dy}px;animation-delay:-${retard}s">${dessin}</g>`;
const bille = (x: number, y: number, couleur: string, r = 8): string => `<circle cx="${x}" cy="${y}" r="${r}" fill="${couleur}"/>`;
const vesicule = (x: number, y: number, contenu = "#f2b53a"): string =>
  `<circle cx="${x}" cy="${y}" r="17" fill="#fbd0de" stroke="#ee8fb0" stroke-width="4"/>${bille(x, y, contenu, 7)}`;
const membrane = `<rect y="92" width="400" height="36" fill="#f6c3a8"/><path d="M0 95h400M0 125h400" stroke="#e0663a" stroke-width="9" stroke-dasharray="1 13" stroke-linecap="round"/>`;
const dehors = `${t(60, 22, "Extérieur")}${t(60, 210, "Intérieur")}`;
const ribosome = (x: number, y: number): string => `<ellipse cx="${x}" cy="${y - 12}" rx="34" ry="22" fill="#5a6382"/><ellipse cx="${x}" cy="${y + 16}" rx="28" ry="13" fill="#3d4357"/>`;
const mitoFond = `<ellipse cx="250" cy="112" rx="140" ry="90" fill="#f6b6ae" stroke="#d9534f" stroke-width="5"/><path d="M160 150H340" stroke="#b63b37" stroke-width="12" stroke-linecap="round"/>${t(250, 40, "mitochondrie")}${t(52, 30, "cytoplasme")}`;
const chloroFond = `<ellipse cx="200" cy="115" rx="185" ry="95" fill="#dbf2cf" stroke="#2f9b45" stroke-width="5"/>${[0, 1, 2, 3].map((i) => `<rect x="60" y="${78 + i * 20}" width="100" height="14" rx="7" fill="#1d6b2f"/>`).join("")}${t(110, 180, "thylakoïdes")}${t(285, 185, "stroma")}<circle cx="285" cy="112" r="48" fill="none" stroke="#8a6a3f" stroke-width="5" stroke-dasharray="12 7"/>`;
const golgiFond = `<g fill="none" stroke="#3f7fcf" stroke-width="16" stroke-linecap="round"><path d="M20 60q45 50 0 100M50 45q55 65 0 130"/></g><g fill="none" stroke="#e89a2c" stroke-width="14" stroke-linecap="round"><path d="M215 45q-35 65 0 130M243 52q-30 58 0 115M270 60q-24 50 0 100"/></g>${t(62, 205, "réticulum rugueux")}${t(245, 205, "appareil de Golgi")}<path d="M385 10v200" stroke="#e0663a" stroke-width="8"/>${t(345, 22, "membrane")}`;

export const SCENES: Record<string, string> = {
  membrane: svg(`${membrane}<rect x="170" y="80" width="56" height="60" rx="16" fill="#3f7fcf"/><rect x="190" y="80" width="16" height="60" fill="#d9ebfd"/><circle cx="320" cy="110" r="30" fill="#7a5fb5"/>${dehors}`, [
    [40, 80, 120].map((x, i) => va(bille(x, 55, "#2f9b45", 7), 0, 100, i * 0.9)).join("") + t(95, 175, "diffusion"),
    [0, 1, 2].map((i) => va(bille(198, 58, "#f2b53a", 7), 0, 110, i)).join("") + t(198, 185, "canal ou transporteur"),
    [0, 1].map((i) => va(bille(320, 160, "#d9534f"), 0, -115, i * 1.5)).join("") + t(330, 198, "pompe (utilise de l'ATP)"),
  ]),
  transport: svg(`${dehors}`, [
    `<path d="M0 100H150C150 165 250 165 250 100H400" fill="none" stroke="#e0663a" stroke-width="10"/>${va(bille(200, 45, "#f2b53a", 14), 0, 85)}`,
    `<path d="M0 100H400" stroke="#e0663a" stroke-width="10"/>${va(`<circle cx="200" cy="130" r="27" fill="#fbd0de" stroke="#e0663a" stroke-width="6"/>${bille(200, 130, "#f2b53a", 13)}`, 0, 55)}`,
    `<path d="M0 100H170M230 100H400" stroke="#e0663a" stroke-width="10"/>${va(vesicule(200, 185, "#7a5fb5"), 0, -75)}${va(bille(190, 95, "#7a5fb5", 7), -40, -60, 1)}${va(bille(212, 95, "#7a5fb5", 7), 40, -55, 0.4)}`,
  ]),
  proteine: svg(`<circle cx="50" cy="112" r="115" fill="#d9ccf3" stroke="#5b3f99" stroke-width="7"/><rect x="152" y="96" width="24" height="34" fill="#f2b53a"/>${t(65, 30, "noyau")}${t(300, 30, "cytoplasme")}`, [
    `<path d="M30 85q18-22 36 0t36 0 36 0M30 103q18 22 36 0t36 0 36 0" fill="none" stroke="#5b3f99" stroke-width="5"/>${va(`<path d="M40 150q12-12 24 0t24 0 24 0" fill="none" stroke="#c064c8" stroke-width="6"/>`, 0, -25)}${t(75, 182, "gène → ARN messager")}`,
    va(`<path d="M55 113q12-12 24 0t24 0 24 0" fill="none" stroke="#c064c8" stroke-width="6"/>`, 185, 0),
    `<path d="M195 150q12-12 24 0t24 0 24 0 24 0 24 0 24 0 24 0" fill="none" stroke="#c064c8" stroke-width="6"/>${va(ribosome(240, 140), 70, 0)}${[0, 1, 2, 3].map((i) => va(bille(215 + i * 6, 55, "#f2b53a"), 60, 40, i * 0.75)).join("")}`,
    `<g class="cel-pulse"><path d="M250 120c-30-30 20-60 35-30s50-15 50 25-35 20-45 40-55 0-40-35z" fill="none" stroke="#f2b53a" stroke-width="14" stroke-linecap="round" stroke-dasharray="2 17"/></g>${t(295, 190, "protéine repliée")}`,
  ]),
  atp: svg(mitoFond, [
    `${va(`<path d="M25 90l13-8 13 8v15l-13 8-13-8z" fill="#f2b53a"/>`, 55, 0)}${va(bille(95, 98, "#e89a2c"), 30, -30)}${va(bille(95, 108, "#e89a2c"), 30, 30)}${t(55, 140, "glucose coupé")}${t(55, 156, "en deux")}`,
    `${va(bille(85, 100, "#e89a2c"), 110, 0)}${[0, 1].map((i) => va(`${bille(250, 100, "#7f8794", 11)}${t(250, 104, "CO₂")}`, 60, -75, i * 1.5)).join("")}`,
    `${[0, 1, 2].map((i) => va(bille(190 + i * 55, 145, "#3f7fcf", 6), 0, 40, i * 0.6)).join("")}${va(`${bille(375, 110, "#8fcbee", 13)}${t(375, 114, "O₂")}`, -70, 35)}${t(250, 192, "ions hydrogène accumulés")}`,
    `${[0, 1, 2].map((i) => va(bille(190 + i * 55, 190, "#3f7fcf", 6), 0, -45, i * 0.6)).join("")}${[0, 1, 2].map((i) => va(`${bille(250, 130, "#f2b53a", 17)}${t(250, 134, "ATP")}`, -90 + i * 90, -55, i)).join("")}`,
  ]),
  vesicules: svg(golgiFond, [
    `<g class="cel-pulse">${bille(70, 110, "#f2b53a", 12)}</g>`,
    va(vesicule(90, 110), 105, 0),
    va(`${bille(215, 110, "#f2b53a", 11)}<path d="M206 98l-6-8M224 98l6-8" stroke="#2f9b45" stroke-width="4"/>`, 68, 0),
    va(vesicule(305, 110), 60, 0),
  ]),
  photosynthese: svg(chloroFond, [
    `<circle cx="28" cy="28" r="18" fill="#ffd45c"/>${[0, 1, 2].map((i) => va(`<path d="M40 40l14 14" stroke="#e8a800" stroke-width="6" stroke-linecap="round"/>`, 45, 45, i)).join("")}${t(150, 40, "lumière")}`,
    `${va(`${bille(40, 120, "#8fcbee", 14)}${t(40, 124, "H₂O")}`, 45, 0)}${[0, 1].map((i) => va(`${bille(120, 70, "#8fcbee", 12)}${t(120, 74, "O₂")}`, 20, -55, i * 1.5)).join("")}${va(`${bille(170, 112, "#f2b53a", 17)}${t(170, 116, "ATP")}`, 55, -8)}${va(`${bille(168, 148, "#e89a2c", 20)}${t(168, 152, "NADPH")}`, 62, -18, 1)}`,
    `${va(`${bille(370, 45, "#7f8794", 15)}${t(370, 49, "CO₂")}`, -60, 45)}<g class="cel-pulse">${t(285, 108, "cycle de")}${t(285, 124, "Calvin")}</g>`,
    va(`<path d="M300 140l16-9 16 9v18l-16 9-16-9z" fill="#f2b53a"/>`, 55, 35) + t(345, 205, "vers les sucres"),
  ]),
};
