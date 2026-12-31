// Petits dessins des fiches : types de volcans, styles éruptifs, dangers, tailles de fragments, cratères, plaques.
// Constantes du code, pas à l'échelle ; les couleurs sont celles de la grande coupe.
import { hasard } from "./scene";

const CIEL = `<rect width="320" height="180" fill="#cfe2ea"/>`;
const TERRE = `<path d="M0 140H320V180H0z" fill="#8d817a"/><path d="M0 140H320V146H0z" fill="#8bab86"/>`;
const cadre = (contenu: string): string => `<svg viewBox="0 0 320 180" aria-hidden="true">${contenu}</svg>`;
const poche = (x = 160, r = 34): string => `<ellipse cx="${x}" cy="166" rx="${r}" ry="10" fill="#ff8a1f" stroke="#a8331d" stroke-width="3"/>`;
const tube = (haut: number, x = 160, l = 6): string => `<path d="M${x} 160V${haut}" stroke="#ff7a1a" stroke-width="${l}"/>`;
const nuage = (graine: number, n: number, place: (u: number, v: number) => [number, number, number], clair = false): string => {
  const h = hasard(graine);
  const teintes = clair ? ["#eef3f5", "#dde6ea", "#f8fbfc"] : ["#8b878d", "#77737a", "#9f9ba1"];
  return Array.from({ length: n }, (_, i) => {
    const [x, y, r] = place(i / n, h());
    return `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${r.toFixed(0)}" fill="${teintes[Math.floor(h() * 3)]}"/>`;
  }).join("");
};
const colonne = (x: number, bas: number, haut: number, large: number, clair = false): string =>
  nuage(bas + large, 20, (u, v) => [x + (v - 0.5) * (6 + u * large), bas - u * (bas - haut), 5 + u * large * 0.32], clair);
const grains = (graine: number, n: number, place: (u: number, v: number) => [number, number], r: number, couleur: string): string => {
  const h = hasard(graine);
  return `<g fill="${couleur}">${Array.from({ length: n }, () => {
    const [x, y] = place(h(), h());
    return `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${(r * (0.6 + h() * 0.8)).toFixed(1)}"/>`;
  }).join("")}</g>`;
};
const cone = (sommet = 52, demi = 104): string =>
  `<path d="M${160 - demi} 140Q${160 - demi * 0.42} 128 146 ${sommet}Q160 ${sommet + 12} 174 ${sommet}Q${160 + demi * 0.42} 128 ${160 + demi} 140Z" fill="#8a6a54" stroke="#4a3329" stroke-width="2"/>`;
const strates = `<path d="M84 137Q128 124 150 70Q160 78 170 70Q192 124 236 137Z" fill="#dcc79f"/><path d="M104 138Q136 126 152 88Q160 94 168 88Q184 126 216 138Z" fill="#6d4c41"/><path d="M122 139Q144 130 154 106H166Q176 130 198 139Z" fill="#dcc79f"/>`;
const mer = `<path d="M0 104q20-8 40 0t40 0 40 0 40 0 40 0 40 0 40 0 40 0V180H0z" fill="#3f86b5"/>`;
const jets = `<g fill="none" stroke="#ff8a1f" stroke-width="2.5" stroke-dasharray="5 5"><path d="M156 58Q138 8 116 62"/><path d="M158 58Q150 -6 134 34"/><path d="M164 58Q182 6 206 64"/><path d="M162 58Q170 -8 188 34"/></g><g fill="#ffb02e" stroke="#a8331d"><circle cx="116" cy="62" r="4"/><circle cx="134" cy="34" r="3"/><circle cx="206" cy="64" r="4"/><circle cx="188" cy="34" r="3"/></g>`;
const lave = (d: string, l = 8): string => `<path d="${d}" fill="none" stroke="#3a2520" stroke-width="${l + 6}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#ff5a1f" stroke-width="${l}" stroke-linecap="round"/>`;
const texte = (x: number, y: number, t: string): string => `<text x="${x}" y="${y}" text-anchor="middle">${t}</text>`;
/** Flèche droite ; la pointe est dessinée (un marqueur SVG disparaît quand sa première définition est masquée). */
const fleche = (x1: number, y1: number, x2: number, y2: number): string => {
  const angle = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
  return `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="#10243d" stroke-width="3"/><path transform="translate(${x2} ${y2}) rotate(${angle.toFixed(0)})" d="M8 0L-4 -7V7z" fill="#10243d"/>`;
};

const FRAGMENTS = cadre(`<rect width="320" height="180" fill="#f3ead8"/>
${grains(9, 46, (u, v) => [14 + u * 54, 62 + v * 52], 1.4, "#77706a")}${texte(41, 146, "Cendres")}${texte(41, 163, "moins de 2 mm")}
${grains(21, 15, (u, v) => [94 + u * 50, 62 + v * 50], 5, "#5b514b")}${texte(119, 146, "Lapilli")}${texte(119, 163, "2 à 64 mm")}
<path d="M168 92q8-26 32-24t30 24q-8 24-32 22t-30-22z" fill="#6b4a4a" stroke="#3b2727" stroke-width="2"/><path d="M178 88q20-10 42 4M180 98q18-6 36 4" fill="none" stroke="#a98" stroke-width="2"/>${texte(199, 146, "Bombe")}${texte(199, 163, "plus de 64 mm")}
<path d="M252 104l4-32 24-10 26 14 2 26-22 14z" fill="#8f8a86" stroke="#4b4641" stroke-width="2"/><path d="M256 72l22 12 28-8M278 84l8 32" fill="none" stroke="#4b4641" stroke-width="2"/>${texte(280, 146, "Bloc")}${texte(280, 163, "plus de 64 mm")}`);

const CRATERES = cadre(`${CIEL}<path d="M0 120H320V180H0z" fill="#8d817a"/>
<path d="M4 120L30 70Q40 86 50 70L76 120z" fill="#a9825a"/><path d="M40 122V80" stroke="#ff7a1a" stroke-width="4"/>
<path d="M82 120l8-8 8 8q14 32 28 0l8-8 8 8z" fill="#b9a27c"/><path d="M98 122q14 26 28 0z" fill="#3f86b5"/>
<path d="M150 120L176 84V112H222V84L248 120z" fill="#a9825a"/><path d="M176 112H222V124H176z" fill="#6d4c41"/><path d="M176 84V124M222 84V124" stroke="#10243d" stroke-width="2" stroke-dasharray="4 3"/>
<path d="M254 120Q286 100 318 120z" fill="#7c5647"/><path d="M278 104H296V146H278z" fill="#33201a"/>
${texte(40, 164, "Sommital")}${texte(112, 164, "Maar")}${texte(199, 164, "Caldera")}${texte(286, 164, "Effondrement")}`);

const PLAQUES = cadre(`<rect width="320" height="180" fill="#cfe2ea"/><path d="M0 60H320V92H0z" fill="#3f86b5"/><path d="M0 92H320V180H0z" fill="#d4703f"/>
<path d="M0 88H46L50 78 56 74V104H0zM60 74L66 78 70 88H108V104H60z" fill="#6f6a70"/><path d="M58 126V80" stroke="#ffd34d" stroke-width="5"/>${fleche(40, 98, 12, 98)}${fleche(76, 98, 102, 98)}
<path d="M112 88H164L206 150 196 158 158 104H112z" fill="#6f6a70"/><path d="M168 88L176 70H190L198 50 206 70H216V108H180z" fill="#a08a72"/><path d="M198 112V56" stroke="#ff5a1f" stroke-width="4"/>${fleche(120, 97, 150, 97)}
<path d="M220 88H320V104H220z" fill="#6f6a70"/><path d="M262 88L274 44 286 88z" fill="#8a6a54"/><path d="M296 88l8-18 8 18z" fill="#8a6a54"/><path d="M262 180Q272 140 270 116H278Q276 140 286 180z" fill="#ffb02e"/><path d="M274 118V50" stroke="#ff5a1f" stroke-width="4"/>${fleche(282, 97, 312, 97)}
<path d="M110 0V180M218 0V180" stroke="#fff" stroke-width="3"/>
${texte(55, 20, "Écartement")}${texte(164, 20, "Subduction")}${texte(269, 20, "Point chaud")}`);

const SURVEILLANCE = cadre(`${CIEL}${TERRE}${cone(58)}${tube(66)}${poche()}<path d="M80 132l8-16 8 16z" fill="#10243d"/><path d="M58 104q8-18 14 2t12-4 10 0 8-12 8 18" fill="none" stroke="#c0392b" stroke-width="2.5"/>
<g stroke="#10243d" stroke-width="2.5"><path d="M236 134V112M226 108l20 8" /><path d="M250 30l24 10M244 44l10-26M270 54l10-26" /></g><path d="M252 26l22 8-6 16-22-8z" fill="#f2c94c" stroke="#10243d" stroke-width="2"/><path d="M248 56L190 106" stroke="#10243d" stroke-width="1.5" stroke-dasharray="4 4"/>${colonne(160, 54, 28, 12, true)}`);

const MAGMA_LAVE = cadre(`${CIEL}${TERRE}${cone(60)}${tube(68, 160, 8)}${poche(160, 60)}${lave("M172 64Q196 118 250 138", 7)}<path d="M20 140H300" stroke="#10243d" stroke-width="1.5" stroke-dasharray="5 5"/>${texte(262, 112, "Lave")}${texte(262, 172, "Magma")}`);

export const DESSINS: Record<string, string> = {
  depots: FRAGMENTS,
  cratere: CRATERES,
  "type-bouclier": cadre(`${CIEL}${TERRE}<path d="M6 141Q110 98 150 96Q160 101 170 96Q210 98 314 141Z" fill="#6d4c41" stroke="#3b2620" stroke-width="2"/><path d="M40 137Q130 108 160 108T280 137M70 138Q140 118 160 118T250 138" fill="none" stroke="#a07a68" stroke-width="2"/>${tube(100)}${poche()}${lave("M168 98Q220 106 280 130", 5)}`),
  "type-strato": cadre(`${CIEL}${TERRE}${cone(34)}${strates}${tube(44)}${poche()}${colonne(160, 34, 8, 20)}`),
  "type-scories": cadre(`${CIEL}${TERRE}<path d="M96 140L142 76Q160 92 178 76L224 140z" fill="#7a4a3a" stroke="#3b221c" stroke-width="2"/>${grains(5, 60, (u, v) => [160 + (u - 0.5) * (36 + v * 84), 92 + v * 44], 2.4, "#4a2c23")}${tube(88)}${poche()}<g transform="translate(0 24)">${jets}</g>${lave("M210 136Q240 138 276 140", 4)}`),
  "type-dome": cadre(`${CIEL}${TERRE}<path d="M110 140C98 96 120 70 150 64S214 72 214 104 212 132 208 140Z" fill="#6b4a4a" stroke="#3b2727" stroke-width="3"/><path d="M126 116l16-20 12 10 14-20 16 14 16-6M124 134l14-12 16 8 18-16 16 10" fill="none" stroke="#ff8a4a" stroke-width="2.5"/>${tube(128, 160, 10)}${poche()}<path d="M92 140l8-10 10 8zM214 140l10-12 10 12z" fill="#544c47"/>`),
  "type-fissural": cadre(`${CIEL}<path d="M0 96H320V180H0z" fill="#8d817a"/><path d="M0 96H320L300 146H20z" fill="#5d4a42"/><path d="M96 132L214 104" stroke="#3a1a12" stroke-width="10"/><path d="M96 132L214 104" stroke="#ffb02e" stroke-width="4"/><path d="M96 132V180M214 104V180" stroke="#ff7a1a" stroke-width="0"/><path d="M96 134L214 106V180H96z" fill="#ff7a1a" fill-opacity="0.35"/><g stroke="#ff5a1f" stroke-width="5" stroke-linecap="round">${[104, 122, 140, 158, 176, 194, 208].map((x, i) => `<path d="M${x} ${130 - (x - 96) * 0.237}v-${[26, 40, 34, 48, 36, 30, 20][i]}"/>`).join("")}</g>${lave("M150 122Q190 140 270 134", 5)}`),
  "er-effusive": cadre(`${CIEL}${TERRE}<path d="M20 141Q120 92 146 84Q160 92 174 84Q200 92 300 141Z" fill="#6d4c41"/>${tube(88)}${poche()}<path d="M160 88q-10-34-16 0M160 88q0-54 2 0M160 88q12-38 18 0" fill="none" stroke="#ff8a1f" stroke-width="5"/>${lave("M172 86Q220 104 292 140", 7)}${lave("M148 86Q110 100 60 126", 5)}`),
  "er-explosive": cadre(`${CIEL}${TERRE}${cone(70)}${tube(78)}${poche()}${colonne(160, 70, 26, 74)}${grains(3, 24, (u, v) => [90 + u * 140, 30 + v * 60], 2.6, "#4b4641")}`),
  "er-strombolienne": cadre(`<rect width="320" height="180" fill="#2c3a5a"/>${TERRE}${cone(58)}${tube(66)}${poche()}${jets}`),
  "er-vulcanienne": cadre(`${CIEL}${TERRE}${cone(76)}${tube(92)}${poche()}<path d="M148 82h24l-3 12h-18z" fill="#3b2727"/>${nuage(31, 34, (u, v) => [160 + Math.cos(u * 40) * (8 + v * 30), 46 - Math.sin(u * 40) * (6 + v * 22), 13])}<g fill="#4b4641"><path d="M96 60l8-6 8 6-5 8-9-1zM216 54l9-6 7 7-6 8-9-2zM112 26l6-5 7 5-4 6-7-1z"/></g>`),
  "er-plinienne": cadre(`${CIEL}${TERRE}${cone(104, 88)}${tube(112)}${poche()}${nuage(61, 24, (u, v) => [160 + (v - 0.5) * (8 + u * 24), 104 - u * 74, 7 + u * 8])}${nuage(71, 40, (u, v) => [40 + u * 240, 20 + v * 12, 14 - Math.abs(u - 0.5) * 8])}${grains(8, 40, (u, v) => [190 + u * 110, 44 + v * 84], 1.6, "#77706a")}`),
  "er-phreatique": cadre(`${CIEL}${TERRE}${cone(70)}<path d="M92 128Q160 100 228 128" fill="none" stroke="#3f86b5" stroke-width="7"/>${poche()}<path d="M150 156v-16M160 154v-18M170 156v-16" stroke="#ff7a1a" stroke-width="3" stroke-dasharray="4 3"/><path d="M160 116V78" stroke="#eef3f5" stroke-width="8"/>${colonne(160, 70, 18, 58, true)}<g fill="#6f6a70"><path d="M112 44l7-6 7 6-4 7-8-1zM202 40l8-5 6 6-5 7-8-2z"/></g>`),
  "er-phreatomagmatique": cadre(`${CIEL}<path d="M0 140H320V180H0z" fill="#8d817a"/><path d="M60 146Q130 126 146 96H174Q190 126 260 146Z" fill="#7c5647"/>${mer.replace('fill="#3f86b5"', 'fill="#3f86b5" fill-opacity="0.72"')}${tube(96, 160, 8)}${poche()}${colonne(160, 98, 22, 60, true)}<g fill="none" stroke="#4b4641" stroke-width="7" stroke-linecap="round"><path d="M154 96Q130 60 104 54M166 96Q190 58 220 56M160 94V44"/></g>`),
  "d-coulees": cadre(`${CIEL}${TERRE}${cone(48)}${lave("M168 54Q190 116 226 136T300 142", 10)}<path d="M262 138V122l12-10 12 10v16z" fill="#f3ead8" stroke="#4a3329" stroke-width="2"/>`),
  "d-cendres": cadre(`<rect width="320" height="180" fill="#a9b3b8"/>${TERRE}<path d="M0 136H320V146H0z" fill="#c9c5c0"/><path d="M4 140Q30 128 44 84Q50 90 56 84Q70 128 100 140Z" fill="#8a6a54"/>${nuage(77, 40, (u, v) => [50 + u * 250, 72 - u * 44 + v * 16, 10 + u * 6])}${grains(13, 90, (u, v) => [110 + u * 200, 54 + v * 84], 1.7, "#5b5650")}<path d="M206 138V112h52v26z" fill="#f3ead8" stroke="#4a3329" stroke-width="2"/><path d="M198 114l34-22 34 22z" fill="#a4452a"/><path d="M198 111l34-22 34 22" fill="none" stroke="#c9c5c0" stroke-width="7"/>`),
  "d-pyro": cadre(`${CIEL}${TERRE}${cone(40)}${colonne(160, 40, 10, 30)}${nuage(19, 54, (u, v) => [172 + u * 128, 50 + Math.sqrt(u) * 84 - v * 22, 8 + u * 13])}<path d="M176 60Q200 120 300 138" fill="none" stroke="#ff8a4a" stroke-width="3" stroke-dasharray="6 6"/>`),
  "d-lahars": cadre(`${CIEL}${TERRE}${cone(40)}<path d="M133 74L146 40Q160 52 174 40L188 74L176 66 168 78 158 66 148 78 142 68Z" fill="#fff"/><path d="M164 74C176 104 214 116 236 130S286 142 320 144V166C270 166 226 154 206 138S158 112 158 76z" fill="#6f4f33"/>${grains(27, 18, (u, v) => [214 + u * 96, 134 + u * 10 + v * 12], 3.4, "#3f2c1c")}<path d="M250 132l40-4 4 10-40 6z" fill="#a4452a" stroke="#3b221c"/>`),
  "d-gaz": cadre(`${CIEL}${TERRE}${cone(56)}${tube(64)}${poche()}<g fill="none" stroke="#e8d86a" stroke-width="6" stroke-linecap="round" stroke-opacity="0.85"><path d="M154 52q-12-14 0-26t0-24M168 52q12-14 0-24t4-24"/><path d="M232 128q-8-10 0-18t0-16"/></g><path d="M20 142q20 16 60 0z" fill="#4b4641"/><path d="M24 143q18 8 52 0" stroke="#e8d86a" stroke-width="5" fill="none"/>${texte(64, 170, "gaz dans un creux")}`),
  "d-glissements": cadre(`${CIEL}${TERRE}<path d="M56 140Q116 128 146 40Q158 50 164 60Q160 100 196 120T264 140Z" fill="#8a6a54" stroke="#4a3329" stroke-width="2"/><path d="M164 60Q160 100 196 120T264 140" fill="none" stroke="#10243d" stroke-width="3" stroke-dasharray="6 5"/><path d="M192 84q20-4 32 20t40 22 44 14H226Q196 118 192 84z" fill="#a08a72" stroke="#4a3329" stroke-width="2"/>${grains(33, 16, (u, v) => [212 + u * 84, 116 + v * 20], 4.4, "#5b4538")}`),
  "d-tsunamis": cadre(`${CIEL}<path d="M108 126Q134 54 176 88Q196 108 222 96T270 104T320 100V180H108z" fill="#3f86b5"/><path d="M0 150Q60 140 78 60Q90 66 98 60Q104 104 130 128L170 180H0z" fill="#8a6a54" stroke="#4a3329" stroke-width="2"/><path d="M100 70q26 8 34 44l-14 8-16-26z" fill="#5b4538"/>${fleche(108, 52, 134, 78)}<path d="M138 96q18-26 36 0M206 106q16-12 32 2M262 112q16-10 32 2" fill="none" stroke="#eaf6fb" stroke-width="3"/><path d="M294 100V84h18v16z" fill="#f3ead8" stroke="#4a3329" stroke-width="2"/>`),
  "e-magma": cadre(`<rect width="320" height="180" fill="#8d817a"/><path d="M40 92C50 40 270 30 284 88S250 160 160 158 30 150 40 92z" fill="#ff8a1f" stroke="#a8331d" stroke-width="5"/>${grains(15, 26, (u, v) => [70 + u * 180, 62 + v * 70], 5, "#fff3cf")}<g fill="#f4c9a8" stroke="#a8331d">${[[80, 90], [120, 122], [170, 74], [214, 116], [244, 82], [150, 132]].map(([x, y]) => `<path d="M${x} ${y}l12-6 10 8-4 12-14 2z"/>`).join("")}</g>${texte(160, 26, "liquide, cristaux et bulles de gaz")}`),
  "e-lave": MAGMA_LAVE,
  "e-pourquoi": cadre(`<rect width="320" height="180" fill="#8d817a"/><path d="M0 0H320V26H0z" fill="#cfe2ea"/><path d="M138 24H182V180H138z" fill="#ff7a1a"/>${grains(35, 10, (u, v) => [146 + u * 28, 130 + v * 44], 2.4, "#fff3cf")}${grains(37, 10, (u, v) => [146 + u * 28, 84 + v * 40], 5, "#fff3cf")}${grains(39, 7, (u, v) => [146 + u * 28, 34 + v * 44], 9, "#fff3cf")}${fleche(108, 160, 108, 44)}${texte(66, 100, "pression")}${texte(66, 116, "qui baisse")}${texte(248, 60, "bulles plus grosses")}${texte(248, 164, "gaz dissous")}`),
  "e-formation": cadre(`${CIEL}${TERRE}${[[52, 118, 26], [150, 88, 44], [256, 46, 56]].map(([x, h, d]) => `<path d="M${x - d} 140Q${x - d * 0.35} 132 ${x - 6} ${h}h12Q${x + d * 0.35} 132 ${x + d} 140z" fill="#8a6a54" stroke="#4a3329" stroke-width="2"/><path d="M${x} 166V${h + 4}" stroke="#ff7a1a" stroke-width="4"/>`).join("")}${fleche(82, 126, 98, 126)}${fleche(196, 112, 212, 112)}`),
  "e-plaques": PLAQUES,
  "e-pointchaud": cadre(`${CIEL}<path d="M0 74H320V118H0z" fill="#3f86b5"/><path d="M0 112H320V132H0z" fill="#6f6a70"/><path d="M0 132H320V180H0z" fill="#d4703f"/><path d="M226 180Q244 156 240 134H258Q254 156 272 180z" fill="#ffb02e"/><path d="M204 114L249 46 294 114z" fill="#8a6a54"/><path d="M249 134V52" stroke="#ff5a1f" stroke-width="5"/><path d="M136 114l30-52 34 52zM78 114l24-34 26 34zM30 114l18-22 20 22z" fill="#8b9a7a"/>${fleche(170, 124, 60, 124)}${texte(110, 156, "la plaque se déplace")}${texte(249, 32, "actif")}${texte(54, 62, "plus ancien")}`),
  "e-sousmarins": cadre(`${mer.replace("M0 104", "M0 34").replace("V180", "V180")}<rect width="320" height="30" fill="#cfe2ea"/><path d="M0 150Q90 146 128 112L150 98 160 106 170 98 192 112Q230 146 320 150V180H0z" fill="#5d4a42"/><path d="M160 180V108" stroke="#ff7a1a" stroke-width="7"/>${[[176, 112, 9], [190, 120, 10], [206, 130, 10], [144, 112, 9], [128, 122, 10], [114, 132, 9]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="7" fill="#3a2520" stroke="#ff8a4a" stroke-width="1.5"/>`).join("")}${grains(45, 22, (u, v) => [130 + u * 60, 48 + v * 48], 3, "#d8eef8")}`),
  "e-surveillance": SURVEILLANCE,
  // Altitudes à l'échelle entre elles (Smithsonian) ; les largeurs ne le sont pas.
  "e-principaux": cadre(`${CIEL}<path d="M0 146H320V180H0z" fill="#8bab86"/>${([["Mauna Loa", 4170, 40, 40], ["Fuji", 3776, 106, 24], ["Etna", 3357, 166, 28], ["Fournaise", 2632, 221, 30], ["Stromboli", 924, 285, 16]] as const)
    .map(([n, m, x, d]) => `<path d="M${x - d} 146Q${x - d * 0.4} ${146 - m / 80} ${x - 5} ${146 - m / 38}h10Q${x + d * 0.4} ${146 - m / 80} ${x + d} 146z" fill="#8a6a54" stroke="#4a3329" stroke-width="2"/>${texte(x, 138 - m / 38, `${m} m`)}${texte(x, 162, n)}`)
    .join("")}`),
  "e-volcanologie": cadre(`<rect width="320" height="180" fill="#f3ead8"/>${["#6d4c41", "#dcc79f", "#8f8a86", "#cbb287", "#7c5647", "#dcc79f"].map((c, i) => `<path d="M20 ${30 + i * 22}q60-8 120 0v22q-60-8-120 0z" fill="${c}"/>`).join("")}<circle cx="212" cy="82" r="42" fill="#fff" fill-opacity="0.7" stroke="#10243d" stroke-width="7"/><path d="M242 114l40 44" stroke="#10243d" stroke-width="12" stroke-linecap="round"/><path d="M190 96l8-22 16 6 12-10 10 22-18 14z" fill="#8f8a86" stroke="#4b4641" stroke-width="2"/>`),
};
