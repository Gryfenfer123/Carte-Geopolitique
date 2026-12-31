// Grande coupe du volcan (dessin constant du code, pas à l'échelle). L'édifice est fait de profils emboîtés, du plus
// récent (dehors) au plus ancien (dedans). Les noms sont dans des groupes « oz-nom », masqués par le bouton d'annotations.
const AX = 600; // axe du volcan
const SOL = 500;
const SOMMET = 180;

/** Profil du cône réduit autour du milieu de sa base ; `ferme` : contour complet. */
export function profil(s: number): string {
  const x = (v: number): string => (AX + (v - AX) * s).toFixed(1);
  const y = (v: number): string => (SOL + (v - SOL) * s).toFixed(1);
  return `M${x(230)} ${SOL}C${x(400)} ${y(478)} ${x(505)} ${y(330)} ${x(556)} ${y(SOMMET)}Q${x(572)} ${y(214)} ${AX} ${y(216)}Q${x(628)} ${y(214)} ${x(644)} ${y(SOMMET)}C${x(695)} ${y(330)} ${x(800)} ${y(478)} ${x(970)} ${SOL}Z`;
}
const zone = (cle: string, nom: string, dessin: string, classe = ""): string =>
  `<g class="bio-zone ${classe}" data-fiche="${cle}" role="button" tabindex="0" aria-label="${nom}">${dessin}</g>`;
/** Nom relié à la partie par un trait. `bout` : où pointe le trait ; `cote` : le texte commence en x ou y est centré. */
const nom = (cle: string, texte: string, x: number, y: number, bout: [number, number], cote: "start" | "middle" = "start"): string => {
  // Le trait part du bord du texte le plus proche de la partie.
  const depart = cote === "middle" ? x : bout[0] < x ? x - 8 : x + texte.length * 9.2 + 8;
  return `<g class="bio-zone oz-nom volc-nom" data-fiche="${cle}" aria-hidden="true"><path d="M${depart.toFixed(0)} ${cote !== "middle" ? y - 6 : bout[1] > y ? y + 6 : y - 17}L${bout[0]} ${bout[1]}"/><circle cx="${bout[0]}" cy="${bout[1]}" r="4"/><text class="bio-etiquette" style="text-anchor:${cote}" x="${x}" y="${y}">${texte}</text></g>`;
};
/** Suite de valeurs entre 0 et 1, toujours la même : le dessin ne change pas d'une ouverture à l'autre. */
export function hasard(graine: number): () => number {
  let n = graine;
  return () => (n = (n * 16807) % 2147483647) / 2147483647;
}
const bouffees = (graine: number, nombre: number, place: (u: number, v: number) => [number, number, number], couleurs: string[]): string => {
  const h = hasard(graine);
  return Array.from({ length: nombre }, (_, i) => {
    const [x, y, r] = place(i / nombre, h());
    return `<circle class="volc-bouffee" style="animation-delay:-${(h() * 6).toFixed(1)}s" cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${r.toFixed(0)}" fill="url(#${couleurs[Math.floor(h() * couleurs.length)]})"/>`;
  }).join("");
};
const points = (graine: number, nombre: number, place: (u: number, v: number) => [number, number], r: number, classe = ""): string => {
  const h = hasard(graine);
  return Array.from({ length: nombre }, () => {
    const [x, y] = place(h(), h());
    return `<circle class="${classe}" style="animation-delay:-${(h() * 5).toFixed(1)}s" cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${(r * (0.6 + h() * 0.8)).toFixed(1)}"/>`;
  }).join("");
};

const COUCHES: [number, string][] = [
  [0.95, "#6d4c41"], [0.905, "#dcc79f"], [0.82, "#7c5647"], [0.775, "#cbb287"], [0.69, "#62433a"], [0.64, "#dcc79f"], [0.55, "#7c5647"], [0.5, "#cbb287"], [0.41, "#62433a"], [0.35, "#dcc79f"], [0.25, "#7c5647"],
];
const magma = (d: string, l: number): string => `<path class="bio-prise" style="stroke-width:${Math.max(26, l + 8)}" d="${d}"/><path class="volc-paroi" style="stroke-width:${l + 7}" d="${d}"/><path class="volc-magma" style="stroke-width:${l}" d="${d}"/><path class="volc-flux" style="stroke-width:${l * 0.34}" d="${d}"/>`;
const VERS_CONE = "M600 588C672 560 768 500 797 384";
const VERS_DOME = "M600 556C548 528 468 474 441 392";

const terrain = `<g class="volc-terrain"><path d="M0 ${SOL}H1200V880H0Z" fill="#a08a72"/><path d="M0 660H1200V760H0Z" fill="#8d817a"/>
<path d="M0 ${SOL}H1200V560Q1000 548 800 562T400 556 0 566Z" fill="#b9a27c"/>
<path d="M0 566Q200 552 400 556T800 562 1200 560V632Q980 618 760 634T330 628 0 640Z" fill="#a08a72"/>
<path d="M0 640Q160 634 330 628T760 634 1200 632V722Q900 706 600 716T0 728Z" fill="#8d817a"/>
<path d="M0 728Q300 722 600 716T1200 722V880H0Z" fill="#6f6a70"/>
<g fill="none" stroke="#ffffff" stroke-opacity="0.16" stroke-width="2"><path d="M0 532Q300 520 600 530T1200 526M0 604Q300 590 600 600T1200 596M0 686Q300 672 600 682T1200 676M0 800Q300 790 600 796T1200 792"/></g></g>`;

export const SCENE_VOLCAN = `<svg class="sci-svg volc-svg" viewBox="0 0 1200 880" role="group" aria-label="Volcan en coupe">
<defs>
<linearGradient id="volc-ciel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fb2d8"/><stop offset="1" stop-color="#e9f1ec"/></linearGradient>
<radialGradient id="volc-chaud"><stop offset="0" stop-color="#ffd34d"/><stop offset="0.45" stop-color="#ff8a1f"/><stop offset="1" stop-color="#e23c17"/></radialGradient>
<radialGradient id="volc-halo"><stop offset="0.55" stop-color="#ff7a3c" stop-opacity="0.55"/><stop offset="1" stop-color="#ff7a3c" stop-opacity="0"/></radialGradient>
${[["f1", "#b4b0b6", "#7b777e"], ["f2", "#9c98a0", "#5f5b63"], ["f3", "#cbc8cc", "#8f8b92"]].map(([n, a, b]) => `<radialGradient id="volc-${n}" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient>`).join("")}
<linearGradient id="volc-peau" x1="0" y1="0" x2="1" y2="0.25"><stop offset="0" stop-color="#93765a"/><stop offset="0.5" stop-color="#7d5f49"/><stop offset="1" stop-color="#4f3a30"/></linearGradient>
<clipPath id="volc-decoupe"><path d="${profil(1)}"/></clipPath>
</defs>
<rect width="1200" height="${SOL + 4}" fill="url(#volc-ciel)"/>
<path d="M0 ${SOL}V430L90 392 170 430 260 380 380 440 520 410 690 436 840 398 960 440 1070 386 1200 432V${SOL}Z" fill="#a9c0bd"/>
<path d="M0 ${SOL}V464Q160 440 330 466T700 458 1200 462V${SOL}Z" fill="#8bab86"/>
${zone("panache", "Panache volcanique", bouffees(7, 46, (u, v) => [600 + (v - 0.5) * (34 + u * 92) + u * u * 44, 172 - u * 128, 17 + u * 32], ["volc-f1", "volc-f2", "volc-f3", "volc-f2"]) + bouffees(23, 54, (u, v) => [548 + u * 540, 34 + v * 58 - u * 14, 20 + ((v * 7) % 1) * 22 - u * 8], ["volc-f1", "volc-f3", "volc-f3"]), "volc-panache")}
<g class="volc-pluie" aria-hidden="true">${points(5, 60, (u, v) => [760 + u * 320, 110 + v * 190], 2.4, "volc-cendre")}</g>
${zone("roches", "Roches autour du volcan", terrain, "volc-roches")}
<path d="M556 ${SOMMET}Q600 158 644 ${SOMMET}Q600 226 556 ${SOMMET}Z" fill="#3b221c" aria-hidden="true"/>
${zone("cone", "Cône volcanique", `<path d="${profil(1)}" fill="#a9825a" stroke="#4a3329" stroke-width="3"/>`)}
${zone("couches", "Couches successives", COUCHES.map(([s, c]) => `<path d="${profil(s)}" fill="${c}"/>`).join(""))}
<ellipse cx="600" cy="748" rx="290" ry="135" fill="url(#volc-halo)" aria-hidden="true"/>
${zone("reservoirs", "Zones de stockage profondes", `<path class="volc-lien" d="M330 830Q440 822 500 780M880 838Q780 826 712 780"/>
<path d="M208 830C214 798 300 792 372 802S462 836 420 854 202 868 208 830Z" fill="#b8432e" stroke="#7d2718" stroke-width="3"/><path d="M262 830q50-18 112 0-50 16-112 0z" fill="#ff9d3c"/>
<path d="M784 842C780 812 870 802 936 812S1010 850 958 862 790 872 784 842Z" fill="#b8432e" stroke="#7d2718" stroke-width="3"/><path d="M836 840q50-16 104 0-50 14-104 0z" fill="#ff9d3c"/><g fill="#f4c9a8" fill-opacity="0.7">${points(41, 26, (u, v) => [226 + u * 190, 812 + v * 34], 2.6)}${points(43, 24, (u, v) => [804 + u * 180, 822 + v * 32], 2.6)}</g>`)}
${zone("fissures", "Fissure et dyke", magma("M292 806C230 720 160 640 128 502", 9) + `<path d="M84 501q14-16 34-5M138 496q18-12 36 5" fill="#4a3029" stroke="#4a3029" stroke-width="7" stroke-linecap="round"/><g class="volc-rideau">${[112, 121, 130, 139, 148].map((x, i) => `<path d="M${x} 498q${(i - 2) * 5}-${46 - Math.abs(i - 2) * 9} ${(i - 2) * 13} ${i === 2 ? -58 : 0}"/>`).join("")}</g>`)}
${zone("chambre", "Chambre magmatique", `<path d="M402 742C408 684 520 672 604 676S800 690 800 748 706 806 602 808 396 800 402 742Z" fill="#a8331d" stroke="#6d1d10" stroke-width="4"/><g fill="#f0b48c" fill-opacity="0.6">${points(3, 80, (u, v) => { const a = u * Math.PI * 2; const r = 0.84 + v * 0.1; return [602 + Math.cos(a) * 192 * r, 743 + Math.sin(a) * 62 * r]; }, 3)}</g><path class="volc-coeur" d="M448 744C456 704 530 694 604 696S752 706 756 746 690 786 602 788 440 784 448 744Z" fill="url(#volc-chaud)"/><g fill="#fff3cf" fill-opacity="0.85">${points(11, 26, (u, v) => [500 + u * 205, 706 + v * 40], 3.4, "volc-bulle")}</g>`)}
${zone("conduits2", "Conduits secondaires", magma(VERS_CONE, 8) + magma(VERS_DOME, 8))}
${zone("conduit", "Conduit volcanique principal", magma("M600 706C596 640 606 580 600 498", 20))}
${zone("cheminee", "Cheminée volcanique", magma("M600 500C596 400 604 300 600 218", 18))}
${zone("cratere", "Cratère", `<path d="M556 ${SOMMET}Q572 214 600 216Q628 214 644 ${SOMMET}L630 176Q614 204 600 205 586 204 570 176Z" fill="#5a2f24"/><ellipse class="volc-lac" cx="600" cy="209" rx="19" ry="6" fill="#ffb02e"/><path d="M552 180Q600 238 648 180" fill="none" stroke="transparent" stroke-width="22"/>`)}
<g class="volc-exterieur">
${zone("edifice", "Extérieur du volcan", `<path d="${profil(1)}" fill="url(#volc-peau)"/><g clip-path="url(#volc-decoupe)"><path d="M230 500Q420 486 600 492T970 500V430Q900 476 800 466T600 474 400 462 230 440Z" fill="#6f8f5c" fill-opacity="0.75"/><g fill="none" stroke="#3b2a22" stroke-opacity="0.35" stroke-width="5">${[[-34, -210], [-22, -120], [-8, -46], [10, 60], [24, 150], [36, 250]].map(([a, b]) => `<path d="M${600 + a} 208Q${600 + a * 1.6 + b * 0.25} 330 ${600 + b} 500"/>`).join("")}</g></g><path d="M556 ${SOMMET}Q600 238 644 ${SOMMET}Q600 160 556 ${SOMMET}Z" fill="#33201a"/><ellipse cx="600" cy="198" rx="24" ry="7" fill="#ffb02e"/>`)}
${zone("coulee", "Coulée sur le flanc", `<path d="M612 208C622 260 600 300 622 350S660 440 640 497" fill="none" stroke="#3a2520" stroke-width="22" stroke-linecap="round"/><path class="volc-lave" style="stroke-width:11" d="M612 208C622 260 600 300 622 350S660 440 640 497"/>`)}
</g>
${zone("cendres", "Dépôts de cendres", `<path class="volc-manteau" d="M552 188C501 334 398 482 236 497"/><path class="volc-manteau volc-grains" d="M552 188C501 334 398 482 236 497"/>`)}
${zone("edifice", "Édifice volcanique", `<path class="volc-contour" d="${profil(1.035)}"/><path d="M226 516V528H974V516" fill="none" stroke="#3d2a20" stroke-width="4"/><path class="bio-prise" d="M226 526H974"/>`, "volc-edifice")}
${zone("dome", "Dôme de lave", `<path d="M394 428C372 404 384 352 424 338 452 328 478 334 474 346Q448 396 394 428Z" fill="#6b4a4a" stroke="#3b2727" stroke-width="3"/><path d="M398 376l14-12 10 10 14-20 14 8M396 398l14-10 10 8 16-18 14 6" fill="none" stroke="#ff8a4a" stroke-width="2.5"/>`)}
${zone("cheminee2", "Cheminée secondaire et son cône", `<path d="M750 372Q776 364 788 334Q799 343 811 334Q820 398 866 468Q800 436 750 372Z" fill="#7a4a3a" stroke="#3b221c" stroke-width="3"/><path class="volc-magma" style="stroke-width:7" d="M796 400L799 342"/><path class="volc-flux" style="stroke-width:3" d="M796 400L799 342"/>`)}
${zone("coulee", "Coulée de lave", `<path d="M826 428C858 466 910 482 966 490S1056 492 1096 497" fill="none" stroke="#3a2520" stroke-width="22" stroke-linecap="round"/><path class="volc-lave" style="stroke-width:12" d="M826 428C858 466 910 482 966 490S1056 492 1090 496"/><path class="volc-flux" style="stroke-width:4" d="M826 428C858 466 910 482 966 490S1056 492 1090 496"/>`)}
${zone("depots", "Dépôts volcaniques", `<path d="M188 503Q232 470 300 480T392 503Z" fill="#77706a" stroke="#4b4641" stroke-width="2"/><g fill="#4b4641">${points(17, 16, (u, v) => [216 + u * 140, 486 + v * 12], 4)}</g><path d="M240 478l12-10 12 6-4 12-14 2zM306 484l9-9 11 5-2 10-12 1z" fill="#544c47"/><ellipse cx="282" cy="476" rx="9" ry="5" fill="#3d2c28"/>`)}
${zone("gaz", "Gaz et fumerolles", `<g class="volc-gaz">${[[522, 262], [508, 292], [536, 232]].map(([x, y], i) => `<path style="animation-delay:-${i}s" d="M${x} ${y}q-16-14-6-28t-8-28 2-26"/>`).join("")}</g><path class="bio-prise" d="M534 236L500 300M514 240V180"/>`)}
${zone("projections", "Projections", `<g class="volc-arcs"><path d="M592 200Q548 70 494 176"/><path d="M596 200Q572 40 520 118"/><path d="M606 200Q646 60 700 190"/><path d="M604 200Q628 36 682 122"/></g><g fill="#ff9d2e" stroke="#6b2414" stroke-width="2"><path d="M487 176l9-9 9 5-2 11-11 2z"/><path d="M514 118l8-7 7 6-4 8-9 1z"/><path d="M694 190l9-8 9 6-3 10-11 1z"/><path d="M676 122l8-7 8 5-3 9-9 1z"/></g><path class="bio-prise" style="stroke-width:16" d="M592 200Q548 70 494 176M606 200Q646 60 700 190"/>`)}
<g>
${nom("projections", "Projections", 300, 122, [506, 138])}
${nom("gaz", "Gaz et fumerolles", 236, 200, [504, 226])}
${nom("dome", "Dôme de lave", 214, 312, [416, 366])}
${nom("cendres", "Dépôts de cendres", 110, 376, [366, 456])}
${nom("depots", "Dépôts volcaniques", 226, 430, [280, 478], "middle")}
${nom("fissures", "Fissure", 22, 440, [118, 474])}
${nom("panache", "Panache volcanique", 1010, 150, [900, 78], "middle")}
${nom("cratere", "Cratère", 800, 212, [636, 194])}
${nom("cone", "Cône volcanique", 834, 262, [672, 256])}
${nom("cheminee", "Cheminée", 860, 306, [607, 330])}
${nom("cheminee2", "Cône et cheminée secondaires", 880, 356, [815, 372])}
${nom("couches", "Couches successives", 944, 404, [716, 440])}
${nom("coulee", "Coulée de lave", 1050, 456, [1010, 488])}
${nom("edifice", "Édifice volcanique", 330, 556, [330, 530], "middle")}
${nom("conduits2", "Conduits secondaires", 860, 590, [712, 530])}
${nom("conduit", "Conduit principal", 716, 660, [612, 640])}
${nom("chambre", "Chambre magmatique", 1010, 744, [770, 744])}
${nom("reservoirs", "Zones de stockage profondes", 640, 858, [418, 838], "middle")}
${nom("roches", "Roches autour du volcan", 1040, 676, [1040, 700], "middle")}
</g>
</svg>`;
