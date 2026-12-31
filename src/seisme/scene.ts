// Le grand schéma du séisme (dessin constant du code, pas à l'échelle) : une faille normale qui a déjà glissé plusieurs fois.
// Il est calculé par modele.ts, comme l'animation : les couches se raccordent exactement de part et d'autre de la faille.
import { couches, deplacer, xFaille, type Coupe } from "./modele";

export const COUPE: Coupe = {
  largeur: 1200,
  xf: 540,
  ys: 240,
  pente: 62,
  fonds: [292, 370, 440, 760],
  relief: (x) => 240 - 105 * Math.exp(-(((x - 120) / 120) ** 2)) + 4 * Math.sin(x / 70) * Math.min(1, Math.abs(x - 540) / 200),
};
const GLISSEMENT = 64;
/** Teinte et trame de chaque couche, de haut en bas ; la fiche associée. */
export const TERRAINS = [
  { fiche: "sediments", nom: "Sédiments meubles", trame: "sei-sable" },
  { fiche: "couches", nom: "Roches sédimentaires", trame: "sei-calcaire" },
  { fiche: "couches", nom: "Roches sédimentaires", trame: "sei-gres" },
  { fiche: "socle", nom: "Socle rocheux", trame: "sei-socle" },
] as const;

/** Trames communes au schéma et à l'animation (`p` évite deux identifiants égaux dans la page). */
export const trames = (p = ""): string => `<defs>
<linearGradient id="${p}sei-ciel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a8d0ec"/><stop offset="1" stop-color="#f1f7f8"/></linearGradient>
<linearGradient id="${p}sei-fond" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9c8c84"/><stop offset="1" stop-color="#5f5350"/></linearGradient>
<radialGradient id="${p}sei-feu"><stop offset="0" stop-color="#fff3b0"/><stop offset="0.35" stop-color="#ff7a2f" stop-opacity="0.85"/><stop offset="1" stop-color="#ff3b2f" stop-opacity="0"/></radialGradient>
<pattern id="${p}sei-sable" width="26" height="18" patternUnits="userSpaceOnUse"><rect width="26" height="18" fill="#e6cf8f"/><g fill="#b99a4e"><circle cx="4" cy="5" r="1.5"/><circle cx="15" cy="12" r="1.8"/><circle cx="22" cy="4" r="1.2"/><circle cx="9" cy="15" r="1"/></g></pattern>
<pattern id="${p}sei-calcaire" width="60" height="30" patternUnits="userSpaceOnUse"><rect width="60" height="30" fill="#cfa468"/><path d="M0 .5H60M0 15.5H60M14 0V15M44 15V30" stroke="#a87c40" stroke-width="1.2" fill="none"/></pattern>
<pattern id="${p}sei-gres" width="34" height="14" patternUnits="userSpaceOnUse"><rect width="34" height="14" fill="#b5793f"/><path d="M2 4H16M20 11H32" stroke="#8c5826" stroke-width="1.6" fill="none"/></pattern>
<pattern id="${p}sei-socle" width="64" height="58" patternUnits="userSpaceOnUse"><rect width="64" height="58" fill="#8d7d77"/><path d="M12 10v10M7 15h10M42 38v10M37 43h10" stroke="#6b5c57" stroke-width="2"/><path d="M36 12l9 5M8 44l8-6" stroke="#a89892" stroke-width="2"/></pattern>
</defs>`;

const zone = (cle: string, nom: string, dessin: string): string =>
  `<g class="bio-zone" data-fiche="${cle}" role="button" tabindex="0" aria-label="${nom}">${dessin}</g>`;
/** Nom relié par un trait à ce qu'il désigne ; masqué avec les annotations. */
const nom = (cle: string, texte: string, x: number, y: number, vers?: [number, number], detail = ""): string => {
  const haut = vers && vers[1] < y;
  // Cible à la même hauteur : le trait part du bord du mot, sinon il part du dessus ou du dessous.
  const demi = texte.length * 4.6 + 8;
  const depart = vers && Math.abs(vers[1] - y) < 45 && Math.abs(vers[0] - x) > demi ? `${x + Math.sign(vers[0] - x) * demi} ${y - 6}` : `${x} ${haut ? y - 18 : y + (detail ? 26 : 8)}`;
  return `<g class="bio-zone oz-nom sei-nom" data-fiche="${cle}" aria-hidden="true">${vers ? `<path d="M${depart}L${vers[0]} ${vers[1]}"/><circle cx="${vers[0]}" cy="${vers[1]}" r="4"/>` : ""}<text class="bio-etiquette" x="${x}" y="${y}">${texte}</text>${detail ? `<text class="sei-detail" x="${x}" y="${y + 18}">${detail}</text>` : ""}</g>`;
};
const cote = (x: number): -1 | 1 => (x < COUPE.xf ? -1 : 1);
/** Hauteur du sol à cet endroit, après le glissement. */
export const sol = (x: number, glissement = GLISSEMENT, charge = 1, rupture = 1): number => {
  const [, y] = deplacer(COUPE, [x, COUPE.relief(x)], cote(x), glissement, charge, rupture);
  return y;
};

const maison = (x: number, c: string): string =>
  `<g transform="translate(${x} ${sol(x).toFixed(0)})"><rect x="-17" y="-24" width="34" height="26" fill="#fff6e6" stroke="#4a3b38" stroke-width="2"/><path d="M-22 -23L0 -43L22 -23Z" fill="${c}" stroke="#4a3b38" stroke-width="2"/><path d="M-10 -15h7v8h-7zM4 -15h7v17h-7z" fill="#5a7f9c"/></g>`;
const immeuble = (x: number, l: number, h: number, c: string): string =>
  `<g transform="translate(${x} ${sol(x).toFixed(0)})"><rect x="${-l / 2}" y="${-h}" width="${l}" height="${h + 2}" fill="${c}" stroke="#3a3f55" stroke-width="2"/><path d="M${-l / 2 + 8} ${-h + 10}V-8" stroke="#fff" stroke-width="7" stroke-dasharray="8 8" opacity="0.85"/><path d="M${l / 2 - 8} ${-h + 10}V-8" stroke="#fff" stroke-width="7" stroke-dasharray="8 8" opacity="0.85"/></g>`;
const arbre = (x: number, t = 1): string =>
  `<g transform="translate(${x} ${sol(x).toFixed(0)}) scale(${t})"><path d="M0 2V-14" stroke="#6b4a2b" stroke-width="4"/><path d="M-11 -11L0 -40L11 -11Z" fill="#4c8a4a"/></g>`;

const Y_FOYER = 545;
export const FOYER = { x: xFaille(COUPE, Y_FOYER), y: Y_FOYER };
const EPI = { x: FOYER.x, y: sol(FOYER.x) };
const terrains = ([-1, 1] as const).map((c) => couches(COUPE, c, GLISSEMENT, 1, 1));
const sousSol = terrains.flat().map((d) => `<path d="${d}"/>`).join("");
const ligneSol = (de: number, a: number, onde = 0): string =>
  "M" + Array.from({ length: 61 }, (_, i) => de + ((a - de) * i) / 60).map((x) => `${x.toFixed(0)} ${(sol(x) - 3 + onde * Math.min(1, Math.abs(x - EPI.x) / 60) * Math.sin(x / 9)).toFixed(1)}`).join("L");
const faille = (y1: number, y2: number): string => `M${xFaille(COUPE, y1).toFixed(1)} ${y1}L${xFaille(COUPE, y2).toFixed(1)} ${y2}`;
const demiFleche = (x: number, y: number, sens: 1 | -1): string =>
  `<g transform="translate(${x} ${y}) rotate(${COUPE.pente + (sens < 0 ? 180 : 0)})"><path d="M-46 -7H22V-20L50 0L22 20V7H-46Z" fill="#1b2447" stroke="#fff" stroke-width="3"/></g>`;
const contour = (i: 0 | 1): string => {
  const [a, b] = i ? [EPI.x - 160, 1200] : [0, COUPE.xf - 14];
  return i
    ? `M${xFaille(COUPE, 268)} 268L${ligneSol(COUPE.xf + 20, b).slice(1)}V716H${xFaille(COUPE, 716)}Z`
    : `${ligneSol(a + 3, b)}L${xFaille(COUPE, 716) - 6} 716H3Z`;
};
const anneau = (cle: string, titre: string, r: number, classe: string): string =>
  zone(cle, titre, `<circle class="bio-prise" cx="${FOYER.x}" cy="${FOYER.y}" r="${r}" style="stroke-width:30"/><circle class="sei-front ${classe}" cx="${FOYER.x}" cy="${FOYER.y}" r="${r}"/>`);
/** Les deux ondes partent ensemble ; dans le même temps, l'onde P va environ 1,7 fois plus loin. */
const front = (classe: string, r: number): string => `<circle class="sei-onde ${classe}" r="${r}"/>`;

export const SCENE_SEISME = `<svg class="sci-svg sei-svg" viewBox="0 0 1200 720" role="group" aria-label="Coupe de la croûte terrestre pendant un séisme">
${trames()}<clipPath id="sei-dessous">${sousSol}</clipPath><clipPath id="sei-cadre"><rect width="1200" height="720" rx="14"/></clipPath>
<g clip-path="url(#sei-cadre)">
<rect width="1200" height="720" fill="url(#sei-ciel)"/>
<path d="M0 235L90 150 190 215 330 120 470 220 620 160 760 226 900 150 1040 222 1200 165V330H0Z" fill="#c3d6df" opacity="0.8"/>
${TERRAINS.map((t, i) => zone(t.fiche, t.nom, terrains.map((c) => `<path d="${c[i]}" fill="url(#${t.trame})" stroke="#4a3b38" stroke-width="1.6"/>`).join(""))).join("")}
<g data-fiche="mur" class="bio-zone sei-bloc-contour"><path d="${contour(0)}"/></g>
<g data-fiche="toit" class="bio-zone sei-bloc-contour"><path d="${contour(1)}"/></g>
${zone("surface", "Surface terrestre", `<path class="bio-prise" d="${ligneSol(0, COUPE.xf - 16)}" style="stroke-width:18"/><path class="bio-prise" d="${ligneSol(COUPE.xf + 18, 1200)}" style="stroke-width:18"/><path class="sei-herbe" d="${ligneSol(0, COUPE.xf - 16)}"/><path class="sei-herbe" d="${ligneSol(COUPE.xf + 18, 1200)}"/>`)}
<g aria-hidden="true">${[330, 372, 455, 640, 1010, 1160].map((x, i) => arbre(x, 0.8 + (i % 3) * 0.15)).join("")}</g>
<g clip-path="url(#sei-dessous)">
${zone("ondes", "Ondes sismiques", `<circle cx="${FOYER.x}" cy="${FOYER.y}" r="70" fill="url(#sei-feu)" opacity="0.75"/>`)}
<g class="sei-ondes" transform="translate(${FOYER.x} ${FOYER.y})" aria-hidden="true">${front("sei-p", 640)}${front("sei-s", 372)}</g>
${anneau("onde-s", "Ondes S", 128, "sei-s")}${anneau("onde-p", "Ondes P", 220, "sei-p")}
</g>
${zone("faille", "Faille", `<path class="bio-prise" d="${faille(232, 720)}"/><path class="sei-faille" d="${faille(226, 720)}"/>`)}
${zone("rupture", "Zone de rupture", `<path class="bio-prise" d="${faille(330, 660)}"/><path class="sei-rupture" d="${faille(330, 660)}"/>`)}
${zone("onde-surface", "Ondes de surface", `<path class="bio-prise" d="${ligneSol(EPI.x + 26, 1200)}" style="stroke-width:20"/><path class="sei-vague" d="${ligneSol(EPI.x + 26, 1200, 7)}"/><path class="sei-vague sei-retour" d="${ligneSol(COUPE.xf + 24, EPI.x - 26, 7)}"/><path class="sei-vague sei-retour" d="${ligneSol(250, COUPE.xf - 20, 5)}"/>`)}
${zone("escarpement", "Marche laissée par la faille", `<circle cx="${COUPE.xf}" cy="${COUPE.ys + 2}" r="34" fill="transparent"/><path d="M${COUPE.xf - 15} ${COUPE.ys - 29}L${COUPE.xf + 15} ${COUPE.ys + 27}" stroke="#0f7a5a" stroke-width="9" stroke-linecap="round"/><path d="M${COUPE.xf + 24} ${COUPE.ys + 24}l12 8M${COUPE.xf + 30} ${COUPE.ys + 40}l9 7" stroke="#4a3b38" stroke-width="3"/>`)}
${zone("glissement", "Glissement de terrain", `<path d="M172 ${sol(172) - 4}Q205 ${sol(205) + 14} 262 ${sol(262) + 4}L290 ${sol(290) + 2}Q250 ${sol(250) - 26} 215 ${sol(215) - 18}Q190 ${sol(190) - 14} 172 ${sol(172) - 4}Z" fill="#7a5a34" stroke="#4a3b38" stroke-width="2"/><g fill="#a07c50" stroke="#4a3b38">${[[232, 0], [252, -6], [276, -3], [298, -4]].map(([x, d]) => `<circle cx="${x}" cy="${(sol(x) - 8 + d).toFixed(0)}" r="${7 + (x % 3)}"/>`).join("")}</g>`)}
${zone("batiments", "Bâtiments", `<g class="sei-tremble">${immeuble(800, 40, 96, "#c98a9c")}</g><g class="sei-tremble sei-lent">${maison(848, "#b0503a")}${maison(894, "#7f8f4a")}</g>`)}
${zone("liquefaction", "Liquéfaction des sols", `<ellipse cx="966" cy="${sol(966) + 30}" rx="42" ry="17" fill="#3f8fb5" opacity="0.7"/><path d="M958 ${sol(966) + 16}V${sol(966) - 4}M972 ${sol(966) + 16}V${sol(966) - 4}" stroke="#3f8fb5" stroke-width="5"/><path d="M930 ${sol(966)}Q966 ${sol(966) - 34} 1002 ${sol(966)}Z" fill="#cdb26a" stroke="#4a3b38" stroke-width="2"/><path class="sei-jet" d="M966 ${sol(966) - 16}V${sol(966) - 40}"/>`)}
${zone("station", "Station sismologique", `<g transform="translate(1092 ${sol(1092).toFixed(0)})"><rect x="-26" y="-34" width="52" height="36" rx="4" fill="#2f7f93" stroke="#1d3f4a" stroke-width="2"/><path d="M-20 -16h8l4 -10 6 20 5 -14 4 4h13" fill="none" stroke="#fff" stroke-width="2.4"/><path d="M0 -34V-62" stroke="#1d3f4a" stroke-width="3"/><path d="M-9 -58a12 12 0 0 1 18 0" fill="none" stroke="#1d3f4a" stroke-width="3"/></g>`)}
<path d="M${EPI.x} ${EPI.y}V${FOYER.y}" class="sei-verticale" aria-hidden="true"/>
${zone("deplacement", "Déplacement des blocs", demiFleche(xFaille(COUPE, 640) - 66, 610, -1) + demiFleche(xFaille(COUPE, 640) + 66, 650, 1))}
${zone("foyer", "Foyer ou hypocentre", `<circle cx="${FOYER.x}" cy="${FOYER.y}" r="30" fill="transparent"/><path class="sei-etoile" transform="translate(${FOYER.x} ${FOYER.y})" d="M0-26L7-9 25-8 11 4 16 22 0 12-16 22-11 4-25-8-7-9Z"/>`)}
${zone("epicentre", "Épicentre", `<circle cx="${EPI.x}" cy="${EPI.y}" r="26" fill="transparent"/><path d="M${EPI.x} ${EPI.y}l-15-30a17 17 0 1 1 30 0z" fill="#ff8a1f" stroke="#4a2208" stroke-width="2.5"/><circle cx="${EPI.x}" cy="${EPI.y - 38}" r="6.5" fill="#fff"/>`)}
<g>
${nom("glissement", "Glissement de terrain", 235, 62, [226, sol(226) - 14])}
${nom("escarpement", "Marche dans le terrain", 478, 104, [COUPE.xf - 14, COUPE.ys - 28])}
${nom("epicentre", "Épicentre", EPI.x, 152, [EPI.x, EPI.y - 56], "à la verticale du foyer")}
${nom("batiments", "Bâtiments", 852, 122, [824, sol(824) - 76])}
${nom("liquefaction", "Liquéfaction", 968, 178, [966, sol(966) - 42])}
${nom("station", "Station sismologique", 1086, 128, [1092, sol(1092) - 66])}
${nom("surface", "Surface terrestre", 88, 104, [96, sol(96) - 3])}
${nom("onde-surface", "Ondes de surface", 1108, 330, [1140, sol(1140) + 2])}
${nom("sediments", "Sédiments meubles", 118, 246)}
${nom("couches", "Roches sédimentaires", 126, 346)}
${nom("socle", "Socle rocheux", 92, 490)}
${nom("mur", "Bloc sous la faille", 300, 560)}
${nom("toit", "Bloc au-dessus de la faille", 1040, 640)}
${nom("faille", "Faille", 480, 412, [xFaille(COUPE, 400), 400])}
${nom("rupture", "Zone de rupture", 470, 490, [xFaille(COUPE, 478), 478], "la partie qui glisse")}
${nom("foyer", "Foyer (hypocentre)", FOYER.x + 128, 508, [FOYER.x + 24, FOYER.y - 8])}
${nom("onde-s", "Ondes S", FOYER.x + 128 + 40, 588)}
${nom("onde-p", "Ondes P", FOYER.x + 220 + 48, 470)}
${nom("deplacement", "Déplacement des blocs", 560, 700, [xFaille(COUPE, 640) - 66, 632])}
</g></g></svg>`;

/** Partie du schéma agrandie autour d'un élément, pour illustrer sa fiche. */
export const CADRAGES: Record<string, string> = {
  foyer: `${FOYER.x - 230} 400 480 240`,
  epicentre: `${EPI.x - 230} 130 520 260`,
  rupture: "400 380 520 260",
  faille: "340 200 620 310",
  toit: "440 180 760 380",
  mur: "0 180 760 380",
  sediments: "720 180 440 220",
  couches: "330 220 520 260",
  socle: "60 420 560 280",
  ondes: "360 280 780 390",
  deplacement: "460 500 420 210",
  escarpement: "390 140 320 160",
  surface: "480 90 720 300",
  station: "960 110 240 200",
  batiments: "700 120 320 180",
  glissement: "60 60 340 190",
  liquefaction: "840 160 260 160",
};
