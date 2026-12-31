// Petites illustrations des fiches et des cartes (dessins constants du code).
import { CADRAGES, SCENE_SEISME } from "./scene";
import { dessinFaille } from "./failles";
import { vignetteIntensite, vignetteSismogramme } from "./mesures";

const svg = (contenu: string, fond = "#dcecf6"): string => `<svg viewBox="0 0 600 260" aria-hidden="true"><rect width="600" height="260" fill="${fond}"/>${contenu}</svg>`;
const t = (x: number, y: number, texte: string, ancre = "middle"): string => `<text class="sei-t sei-blanc" x="${x}" y="${y}" text-anchor="${ancre}">${texte}</text>`;
const etages = (x: number, base: number, couleur: string): string =>
  `<rect x="${x}" y="${base - 140}" width="110" height="140" fill="${couleur}" stroke="#33415c" stroke-width="3"/>${[0, 1, 2, 3].map((i) => `<path d="M${x + 14} ${base - 120 + i * 34}h82" stroke="#fff" stroke-width="15" stroke-dasharray="18 14"/>`).join("")}`;

const REPLIQUES = [0, 40, 62, 96, 122, 170, 205, 262, 330, 415, 470].map((x, i) => [70 + x, i ? 118 * Math.exp(-x / 210) * (0.55 + 0.45 * Math.abs(Math.sin(i * 2.3))) + 8 : 185]);
const DESSINS: Record<string, () => string> = {
  intensite: vignetteIntensite,
  ems98: vignetteIntensite,
  magnitude: () => svg(`${[[90, 9, "5"], [235, 28, "6"], [430, 90, "7"]].map(([x, r, m]) => `<circle cx="${x}" cy="118" r="${r}" fill="#ff8a1f" stroke="#a34a08" stroke-width="2"/>${t(Number(x), 236, `Magnitude ${m}`)}`).join("")}${t(16, 24, "Énergie libérée : environ 32 fois plus à chaque degré", "start")}`, "#fffdf6"),
  sismogramme: vignetteSismogramme,
  sismometre: () => svg(`<g class="sei-sol"><path d="M0 214H600V260H0Z" fill="#a98a6b"/><path d="M90 214V40H330V214M90 60H330" fill="none" stroke="#33415c" stroke-width="10"/><rect x="392" y="84" width="92" height="130" rx="12" fill="#fffdf6" stroke="#33415c" stroke-width="4"/><path d="M438 214V84" stroke="#c9c2b0"/><path d="M438 200q-26-8 0-16t0-16q-34-8 0-16t0-16q22-8 0-16" fill="none" stroke="#d9480f" stroke-width="3"/></g><path d="M210 66l-14 9 28 10-28 10 28 10-28 10 28 10-14 9" fill="none" stroke="#7f8794" stroke-width="4"/><rect x="172" y="134" width="76" height="46" rx="6" fill="#2f7f93" stroke="#1d3f4a" stroke-width="3"/><path d="M248 157H434" stroke="#33415c" stroke-width="4"/>${t(210, 204, "masse presque immobile")}${t(210, 246, "le sol et le bâti bougent")}${t(438, 74, "enregistrement")}`),
  repliques: () => svg(`<path d="M50 214H580" stroke="#33415c" stroke-width="3"/>${REPLIQUES.map(([x, h], i) => `<path d="M${x} 214V${214 - h}" stroke="${i ? "#ff8a1f" : "#c0261c"}" stroke-width="11"/>`).join("")}${t(92, 22, "choc principal", "start")}${t(230, 96, "répliques", "start")}${t(560, 242, "temps", "end")}`, "#fffdf6"),
  tsunami: () => svg(`<path d="M0 84Q120 84 190 70T300 48 410 78 500 84V260H0Z" fill="#5aa9d6"/><path d="M0 206L250 206 250 180 420 172 600 60V260H0Z" fill="#a98a6b" stroke="#4a3b38" stroke-width="2"/><path d="M150 260L250 200" stroke="#c0261c" stroke-width="6"/><path d="M300 172V112M286 128L300 108 314 128" stroke="#1b2447" stroke-width="7" fill="none"/>${t(300, 34, "l'eau est soulevée")}${t(330, 226, "le fond monte d'un coup")}${t(562, 44, "côte")}`),
  paysage: () => svg(`<path d="M0 260V96L130 84 236 106 290 150 420 168 600 204V260Z" fill="#a98a6b" stroke="#4a3b38" stroke-width="2"/><path d="M0 92L130 80 232 102" fill="none" stroke="#5f9e4a" stroke-width="9"/><path d="M405 178H600V206L420 170Z" fill="#5aa9d6"/><path d="M292 150L418 166" stroke="#e6cf8f" stroke-width="11"/><path d="M292 124H600" stroke="#1f6fd1" stroke-width="3" stroke-dasharray="9 7"/><path d="M350 238V194M336 208L350 190 364 208" stroke="#1b2447" stroke-width="7" fill="none"/>${t(446, 112, "ancien niveau de la mer")}${t(352, 142, "fond marin à l'air libre")}`),
  construction: () => svg(`<g class="sei-sol"><path d="M0 214H600V260H0Z" fill="#a98a6b"/>${etages(100, 214, "#c98a9c")}<path d="M150 214l12-34-18-26 22-30" fill="none" stroke="#4a1522" stroke-width="4"/></g><g class="sei-sol"><g fill="#1b2447"><rect x="398" y="198" width="24" height="16"/><rect x="438" y="198" width="24" height="16"/><rect x="478" y="198" width="24" height="16"/></g></g>${etages(395, 196, "#6fa88a")}${t(155, 242, "fixé au sol : il suit la secousse")}${t(450, 242, "sur appuis souples : il bouge peu")}`),
};

/** Dessin de la fiche `cle`, ou une chaîne vide s'il n'y en a pas. */
export function vignette(cle: string): string {
  if (DESSINS[cle]) return DESSINS[cle]();
  if (cle === "f-normale" || cle === "f-inverse" || cle === "f-chevauchement" || cle === "f-decrochante") return dessinFaille(cle, 1);
  if (!CADRAGES[cle]) return "";
  // Le grand schéma, recadré sur l'élément. Identifiants propres : la page contient déjà le schéma d'origine.
  const boite = document.createElement("div");
  boite.innerHTML = SCENE_SEISME.replaceAll('id="', 'id="v-').replaceAll("url(#", "url(#v-");
  const dessin = boite.querySelector("svg")!;
  dessin.setAttribute("viewBox", CADRAGES[cle]);
  for (const n of dessin.querySelectorAll(".oz-nom")) n.remove();
  for (const z of dessin.querySelectorAll("[data-fiche]")) {
    z.classList.toggle("bio-choisi", z.getAttribute("data-fiche") === cle && cle !== "ondes");
    for (const a of ["data-fiche", "role", "tabindex", "aria-label"]) z.removeAttribute(a);
  }
  dessin.setAttribute("aria-hidden", "true");
  return boite.innerHTML;
}
