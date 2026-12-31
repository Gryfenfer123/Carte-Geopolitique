// Les deux cellules en coupe (SVG écrit à la main : aucun texte saisi n'y entre). Chaque zone `data-fiche` est cliquable.
import { structure, type TypeCellule } from "./modele";

const c = (cle: string): string => structure(cle)!.couleur;
const z = (cle: string, dessin: string): string =>
  `<g class="cel-zone" data-fiche="${cle}" role="button" tabindex="0" aria-label="${structure(cle)!.nom}">${dessin}</g>`;
/** Trait fin rendu facile à toucher par un trait invisible plus large. */
const trait = (d: string, couleur: string, ep: number, extra = ""): string =>
  `<path d="${d}" fill="none" stroke="${couleur}" stroke-width="${ep}" stroke-linecap="round" ${extra}/><path class="cel-prise" d="${d}"/>`;
const points = (liste: readonly (readonly [number, number])[], r: number, couleur: string): string =>
  liste.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${couleur}"/>`).join("");

const mito = (x: number, y: number, a: number, e = 1): string =>
  `<g transform="translate(${x} ${y}) rotate(${a}) scale(${e})"><ellipse rx="56" ry="29" fill="#f6b6ae" stroke="${c("mitochondrie")}" stroke-width="4"/><path d="M-45 0Q-40-19-33-2T-21-3T-10-18T0 2T11-19T21 2T32-16T45 0" fill="none" stroke="${c("mitochondrie")}" stroke-width="4" stroke-linejoin="round"/><path d="M-34 14l8-9 8 11 10-12 10 13 9-11 9 9" fill="none" stroke="${c("mitochondrie")}" stroke-width="3"/></g>`;

const chloro = (x: number, y: number, a: number): string => {
  const pile = (px: number, py: number): string =>
    [0, 7, 14].map((d) => `<rect x="${px}" y="${py + d}" width="20" height="5" rx="2.5" fill="#1d6b2f"/>`).join("");
  return `<g transform="translate(${x} ${y}) rotate(${a})"><ellipse rx="55" ry="31" fill="#b9e5a8" stroke="${c("chloroplaste")}" stroke-width="5"/><ellipse rx="48" ry="25" fill="none" stroke="${c("chloroplaste")}" stroke-width="1.5"/>${pile(-38, -9)}${pile(-10, -16)}${pile(18, -8)}<path d="M-18-2h8M10-6l8 4" stroke="#1d6b2f" stroke-width="2"/></g>`;
};

const noyau = (x: number, y: number, r: number): string => {
  const pores = [20, 80, 140, 200, 260, 320].map((a) => {
    const t = (a * Math.PI) / 180;
    return `<circle cx="${(x + Math.cos(t) * r).toFixed(1)}" cy="${(y + Math.sin(t) * r).toFixed(1)}" r="8" fill="${c("pores")}" stroke="#7a5200" stroke-width="2"/>`;
  });
  return (
    z("noyau", `<circle cx="${x}" cy="${y}" r="${r}" fill="#d9ccf3"/>`) +
    z("chromatine", [[-48, -30], [-10, 40], [38, -34], [20, 8]].map(([dx, dy], i) => trait(`M${x + dx - 22} ${y + dy}q12-${18 + i * 2} 24-2t22 4q8 14-8 16t-20-6`, c("chromatine"), 4)).join("")) +
    z("nucleole", `<circle cx="${x - r * 0.32}" cy="${y + r * 0.08}" r="${r * 0.24}" fill="${c("nucleole")}"/>`) +
    z("enveloppe", `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${c("enveloppe")}" stroke-width="7"/><circle cx="${x}" cy="${y}" r="${r - 9}" fill="none" stroke="${c("enveloppe")}" stroke-width="2.5"/><circle class="cel-prise" cx="${x}" cy="${y}" r="${r}"/>`) +
    z("pores", pores.join(""))
  );
};

const golgi = (x: number, y: number, a: number): string =>
  `<g transform="translate(${x} ${y}) rotate(${a})">${[0, 1, 2, 3].map((i) => `<path d="M${-52 + i * 5} ${-30 + i * 18}Q0 ${-52 + i * 20} ${52 - i * 5} ${-30 + i * 18}" fill="none" stroke="${c("golgi")}" stroke-width="12" stroke-linecap="round"/>`).join("")}${points([[-66, -16], [66, -10], [58, 22]], 8, "#f6c77a")}</g>`;

const rer = (arcs: readonly string[], grains: readonly (readonly [number, number])[]): string =>
  z("rer", arcs.map((d) => trait(d, c("rer"), 13)).join("") + points(grains, 4.5, "#1c2a4a"));

const rel = (d: string): string => z("rel", trait(d, c("rel"), 14) + `<path d="${d}" fill="none" stroke="#bdeeea" stroke-width="4" stroke-linecap="round"/>`);
const libres = (x: number, y: number): string => z("ribosomes", `<circle cx="${x}" cy="${y}" r="30" fill="transparent"/>` + points([[x - 16, y - 8], [x - 2, y - 16], [x + 12, y - 4], [x - 10, y + 10], [x + 6, y + 13], [x + 18, y + 12]], 5.5, c("ribosomes")));
const cytosol = (x: number, y: number): string =>
  z("cytosol", `<circle cx="${x}" cy="${y}" r="26" fill="#f4e2a0" stroke="${c("cytosol")}" stroke-width="2" stroke-dasharray="3 5"/>` + points([[x - 9, y - 7], [x + 8, y - 9], [x, y + 3], [x - 10, y + 11], [x + 11, y + 9]], 2.4, c("cytosol")));
const vesicules = (liste: readonly (readonly [number, number])[]): string =>
  z("vesicules", liste.map(([x, y], i) => `<circle class="cel-flotte" style="animation-delay:-${i}s" cx="${x}" cy="${y}" r="12" fill="#fbd0de" stroke="${c("vesicules")}" stroke-width="3.5"/>`).join(""));
const peroxy = (x: number, y: number): string =>
  z("peroxysome", `<circle cx="${x}" cy="${y}" r="21" fill="#e3e79a" stroke="${c("peroxysome")}" stroke-width="4"/><path d="M${x - 8} ${y}l8-9 9 9-9 9z" fill="${c("peroxysome")}"/>`);

const ANIMALE =
  z("cytoplasme", `<path d="M500 42C650 30 790 110 815 260C842 400 800 560 660 632C560 685 400 678 300 628C190 572 165 440 182 320C200 170 330 55 500 42Z" fill="#fcefc4"/>`) +
  z("membrane", trait("M500 42C650 30 790 110 815 260C842 400 800 560 660 632C560 685 400 678 300 628C190 572 165 440 182 320C200 170 330 55 500 42Z", c("membrane"), 12) + `<path d="M500 42C650 30 790 110 815 260C842 400 800 560 660 632C560 685 400 678 300 628C190 572 165 440 182 320C200 170 330 55 500 42Z" fill="none" stroke="#ffd9c4" stroke-width="3" stroke-dasharray="2 8"/>`) +
  z("cytosquelette", ["M235 205L520 70", "M230 470L330 610", "M450 650L790 420", "M610 85L790 300", "M215 330L300 330"].map((d) => trait(d, c("cytosquelette"), 3, 'opacity=".75"')).join("")) +
  noyau(400, 300, 112) +
  rer(
    ["M530 215Q575 300 535 395", "M560 200Q618 300 563 415", "M592 195Q660 300 592 428"],
    [[544, 232], [557, 270], [558, 320], [549, 372], [580, 222], [597, 262], [601, 312], [591, 366], [577, 398], [618, 222], [636, 266], [640, 318], [628, 370], [608, 412]],
  ) +
  rel("M500 430Q530 480 580 455T640 490Q600 540 545 510T470 520M580 455Q610 420 660 440") +
  golgi(700, 215, 62) +
  libres(345, 170) +
  cytosol(440, 590) +
  z("mitochondrie", mito(300, 500, 28) + mito(720, 440, -55) + mito(470, 115, -8, 0.85)) +
  z("lysosome", [[250, 390], [655, 570]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="27" fill="#e4a8da" stroke="${c("lysosome")}" stroke-width="4"/>` + points([[x - 9, y - 5], [x + 8, y - 8], [x + 3, y + 9], [x - 8, y + 11]], 4.5, c("lysosome"))).join("")) +
  peroxy(590, 130) +
  vesicules([[760, 300], [748, 345], [665, 140], [800, 262]]) +
  z("centrosome", `<circle cx="330" cy="455" r="34" fill="transparent"/><g stroke="${c("centrosome")}" stroke-width="2" opacity=".7"><path d="M330 455l-52-26M330 455l52-30M330 455l-8 56M330 455l48 30"/></g><rect x="302" y="447" width="44" height="17" rx="5" fill="${c("centrosome")}"/><rect x="340" y="430" width="17" height="44" rx="5" fill="#2aa5b5"/><path d="M309 447v17M317 447v17M325 447v17M333 447v17M340 438h17M340 446h17M340 454h17M340 462h17" stroke="#d8f4f7" stroke-width="2"/>`);

const PAROI = "M228 44H772Q812 44 812 84V616Q812 656 772 656H228Q188 656 188 616V84Q188 44 228 44Z";
const VACUOLE = "M520 190C640 150 748 210 744 330C742 440 700 540 590 540C500 545 430 500 435 440C440 385 505 375 512 320C518 270 450 215 520 190Z";
const VEGETALE =
  z("paroi", `<path d="${PAROI}" fill="#b7d68a" stroke="${c("paroi")}" stroke-width="10"/><path class="cel-prise" d="${PAROI}"/>`) +
  z("cytoplasme", `<rect x="210" y="66" width="580" height="568" rx="24" fill="#fcefc4"/>`) +
  z("membrane", trait("M234 66H766Q790 66 790 90V610Q790 634 766 634H234Q210 634 210 610V90Q210 66 234 66Z", c("membrane"), 8)) +
  z("plasmodesmes", [[182, 190], [182, 470], [776, 150], [776, 500]].map(([x, y]) => `<rect x="${x}" y="${y}" width="42" height="24" fill="#fcefc4"/><path d="M${x} ${y}h42M${x} ${y + 24}h42" stroke="${c("plasmodesmes")}" stroke-width="5"/>`).join("")) +
  z("cytosquelette", ["M240 420L330 610", "M560 90L770 190", "M420 620L770 560", "M235 130L330 78"].map((d) => trait(d, c("cytosquelette"), 3, 'opacity=".75"')).join("")) +
  z("vacuole", `<path d="${VACUOLE}" fill="#c3e6fa"/>`) +
  z("tonoplaste", trait(VACUOLE, c("tonoplaste"), 7)) +
  noyau(338, 230, 88) +
  rer(["M437 172Q470 235 437 300", "M462 160Q500 235 460 318"], [[447, 190], [457, 225], [455, 262], [446, 288], [476, 185], [488, 225], [486, 268], [472, 300]]) +
  rel("M265 350Q300 390 340 365T400 385M340 365Q345 330 385 335") +
  golgi(345, 455, -25) +
  libres(510, 140) +
  cytosol(430, 590) +
  z("chloroplaste", chloro(625, 110, 10) + chloro(720, 585, -28) + chloro(280, 560, 40) + chloro(545, 590, -6)) +
  z("mitochondrie", mito(258, 415, 80, 0.7) + mito(400, 108, -12, 0.75) + mito(748, 250, 82, 0.65)) +
  peroxy(410, 530) +
  vesicules([[410, 440], [398, 478], [262, 495], [700, 170]]);

// Étiquettes : côté, hauteur du texte, point désigné sur le dessin.
type Etiquette = [cle: string, cote: "g" | "d", y: number, px: number, py: number];
const ETIQUETTES: Record<TypeCellule, Etiquette[]> = {
  animale: [
    ["membrane", "g", 70, 300, 100], ["ribosomes", "g", 130, 330, 165], ["pores", "g", 190, 295, 262], ["enveloppe", "g", 250, 291, 320], ["noyau", "g", 310, 350, 345], ["nucleole", "g", 370, 355, 320],
    ["lysosome", "g", 430, 232, 392], ["centrosome", "g", 490, 312, 456], ["mitochondrie", "g", 550, 272, 490], ["cytosol", "g", 610, 420, 590],
    ["peroxysome", "d", 60, 592, 126], ["vesicules", "d", 120, 666, 138], ["golgi", "d", 180, 712, 208], ["rer", "d", 250, 618, 262], ["chromatine", "d", 320, 425, 320],
    ["cytoplasme", "d", 390, 760, 380], ["mitochondrie", "d", 450, 732, 452], ["rel", "d", 515, 622, 492], ["lysosome", "d", 575, 670, 570], ["cytosquelette", "d", 635, 560, 577],
  ],
  vegetale: [
    ["paroi", "g", 60, 196, 90], ["membrane", "g", 110, 210, 130], ["plasmodesmes", "g", 170, 200, 200], ["pores", "g", 225, 256, 215], ["noyau", "g", 280, 330, 262], ["nucleole", "g", 335, 312, 238],
    ["rel", "g", 390, 285, 372], ["mitochondrie", "g", 440, 256, 428], ["golgi", "g", 495, 335, 468], ["chloroplaste", "g", 555, 262, 552], ["cytosol", "g", 610, 410, 590],
    ["ribosomes", "d", 55, 520, 135], ["chloroplaste", "d", 110, 655, 112], ["vesicules", "d", 170, 705, 170], ["mitochondrie", "d", 225, 750, 245], ["rer", "d", 275, 487, 230], ["enveloppe", "d", 325, 420, 250],
    ["tonoplaste", "d", 380, 742, 345], ["vacuole", "d", 440, 620, 400], ["chromatine", "d", 490, 362, 236], ["peroxysome", "d", 545, 428, 530], ["cytosquelette", "d", 600, 640, 576], ["cytoplasme", "d", 650, 640, 625],
  ],
};
const DEUX_LIGNES: Record<string, [string, string]> = {
  rer: ["Réticulum", "rugueux"], rel: ["Réticulum", "lisse"], golgi: ["Appareil", "de Golgi"], membrane: ["Membrane", "plasmique"],
  enveloppe: ["Enveloppe", "nucléaire"], pores: ["Pores", "nucléaires"], vacuole: ["Vacuole", "centrale"], paroi: ["Paroi", "cellulaire"], chromatine: ["Chromatine", "(ADN)"],
};

function etiquettes(type: TypeCellule): string {
  return ETIQUETTES[type]
    .map(([cle, cote, y, px, py]) => {
      const x = cote === "g" ? 150 : 850;
      const lignes = DEUX_LIGNES[cle] ?? [structure(cle)!.nom];
      const texte = lignes.map((l, i) => `<tspan x="${x}" y="${y + i * 19 - (lignes.length - 1) * 6}">${l}</tspan>`).join("");
      return `<g class="cel-nom" data-fiche="${cle}"><path d="M${cote === "g" ? x + 8 : x - 8} ${y - 6}L${px} ${py}" /><circle cx="${px}" cy="${py}" r="3.5"/><text text-anchor="${cote === "g" ? "end" : "start"}">${texte}</text></g>`;
    })
    .join("");
}

export const schema = (type: TypeCellule): string =>
  `<svg viewBox="0 0 1000 700" xmlns="http://www.w3.org/2000/svg" aria-label="Cellule ${type === "animale" ? "animale" : "végétale"} en coupe">${type === "animale" ? ANIMALE : VEGETALE}<g class="cel-noms">${etiquettes(type)}</g></svg>`;
