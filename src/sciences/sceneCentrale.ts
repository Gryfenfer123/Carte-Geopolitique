// Centrale nucléaire à eau sous pression : dessin de principe (constant), pas à l'échelle. Trois circuits séparés,
// chacun de sa couleur : 1 primaire (rouge), 2 secondaire (violet), 3 refroidissement (vert).
const equipement = (cle: string, nom: string, dessin: string, x: number, y: number): string =>
  `<g class="bio-zone" data-fiche="${cle}" role="button" tabindex="0" aria-label="${nom}">${dessin}<text class="bio-etiquette nuc-nom" x="${x}" y="${y}">${nom}</text></g>`;
const tuyau = (cle: string, nom: string, circuit: number, trajets: string[]): string =>
  `<g class="bio-zone nuc-circuit" data-circuit="${circuit}" data-fiche="${cle}" role="button" tabindex="0" aria-label="${nom}">${trajets
    .map((d) => `<path class="bio-prise" d="${d}"/><path class="nuc-tube nuc-c${circuit}" d="${d}"/><path class="nuc-flux" d="${d}"/>`)
    .join("")}</g>`;
const pompe = (x: number, y: number): string => `<circle cx="${x}" cy="${y}" r="24" fill="#dfe5ee" stroke="#33415c" stroke-width="3"/><g transform="translate(${x} ${y})"><path class="nuc-rotor" d="M0-16L5 0 0 16-5 0zM-16 0L0-5 16 0 0 5z" fill="#33415c"/></g>`;
const groupe = (circuit: number, contenu: string): string => `<g data-circuit="${circuit}">${contenu}</g>`;

export const SCENE_CENTRALE = `<svg class="sci-svg nuc-svg" viewBox="0 0 1100 660" role="group" aria-label="Schéma d'une centrale nucléaire à eau sous pression">
<rect width="1100" height="660" rx="14" fill="#eef4fb"/>
<path d="M0 600H1100V660H0z" fill="#9fcbe8"/>
${equipement("enceinte", "Enceinte de confinement", `<path d="M25 560V190C25 20 435 20 435 190V560Z" fill="#e9e3d6" stroke="#8b8272" stroke-width="10"/>`, 230, 588)}
${tuyau("primaire", "Circuit primaire", 1, ["M150 350H296", "M296 350V215C296 185 344 185 344 215V430", "M344 430V495H264", "M216 495H105V465"])}
${tuyau("secondaire", "Circuit secondaire", 2, ["M320 140V85H565", "M640 185V320", "M560 410H494", "M446 410H376"])}
${tuyau("tertiaire", "Circuit de refroidissement", 3, ["M720 355H860", "M870 505H789", "M741 505H680V430"])}
${groupe(1, equipement("cuve", "Cuve et cœur", `<rect x="60" y="270" width="90" height="200" rx="40" fill="#b9c2cf" stroke="#33415c" stroke-width="4"/><rect class="nuc-coeur" x="74" y="370" width="62" height="70" rx="6" fill="#ff8a3c"/><path d="M84 376v58M95 376v58M105 376v58M115 376v58M126 376v58" stroke="#8a3b12" stroke-width="4"/>`, 105, 530))}
${groupe(1, equipement("barres", "Barres de commande", `<g class="nuc-barres"><path d="M88 230v135M105 230v135M122 230v135" stroke="#1d2433" stroke-width="7"/><path d="M80 232h50" stroke="#1d2433" stroke-width="10"/></g>`, 115, 215))}
${groupe(1, `<path class="nuc-tube nuc-c1" d="M228 270V350" aria-hidden="true"/>` + equipement("pressuriseur", "Pressuriseur", `<rect x="205" y="160" width="46" height="120" rx="22" fill="#b9c2cf" stroke="#33415c" stroke-width="4"/><path d="M209 225h38v30q-19 22-38 0z" fill="#e4553f"/>`, 228, 145))}
${equipement("generateur", "Générateur de vapeur", `<path d="M270 190q50-90 100 0V440q-50 40-100 0Z" fill="#cdd6e2" stroke="#33415c" stroke-width="4" fill-opacity="0.45"/>`, 345, 465)}
${groupe(1, equipement("pompe-primaire", "Pompe primaire", pompe(240, 495), 240, 545))}
${groupe(2, equipement("turbine", "Turbine", `<path d="M565 60L700 25V165L565 130Z" fill="#c9bfe0" stroke="#33415c" stroke-width="4"/><path class="nuc-pales" d="M590 60v70M615 52v84M640 46v96M665 40v108" stroke="#5b4b8a" stroke-width="7"/><path d="M640 160v30" stroke="#33415c" stroke-width="4"/>`, 590, 205))}
<path d="M700 95H750" stroke="#33415c" stroke-width="10" aria-hidden="true"/>
${equipement("alternateur", "Alternateur", `<rect x="750" y="55" width="90" height="80" rx="14" fill="#f2c94c" stroke="#33415c" stroke-width="4"/><g transform="translate(795 95)"><circle r="24" fill="#fff" stroke="#33415c" stroke-width="3"/><path class="nuc-rotor" d="M-18 0H18M0-18V18" stroke="#33415c" stroke-width="5"/></g>`, 795, 160)}
<path class="nuc-courant" d="M840 95H900M960 95H1090" aria-hidden="true"/>
${equipement("transformateur", "Transformateur", `<rect x="900" y="65" width="60" height="60" rx="6" fill="#d0d7e2" stroke="#33415c" stroke-width="4"/><path d="M915 65V50M945 65V50" stroke="#33415c" stroke-width="5"/>`, 935, 150)}
${equipement("reseau", "Réseau électrique", `<path d="M1030 250L1055 80h10l25 170M1040 180h45M1045 140h35M1035 105h50" fill="none" stroke="#33415c" stroke-width="4"/>`, 1035, 278)}
${groupe(2, equipement("condenseur", "Condenseur", `<rect x="560" y="320" width="160" height="110" rx="14" fill="#cfe3ee" stroke="#33415c" stroke-width="4"/>`, 640, 310))}
${groupe(2, equipement("pompe-secondaire", "Pompe secondaire", pompe(470, 410), 505, 460))}
${groupe(3, equipement("tour", "Tour de refroidissement", `<path d="M860 540q35-110 15-260h130q-20 150 15 260z" fill="#d9dde3" stroke="#33415c" stroke-width="4"/><g class="nuc-panache" fill="#fff" stroke="#b7c3d0"><circle cx="915" cy="262" r="17"/><circle cx="945" cy="255" r="23"/><circle cx="975" cy="264" r="16"/></g>`, 940, 440))}
${groupe(3, equipement("pompe-tertiaire", "Pompe de refroidissement", pompe(765, 505), 745, 555))}
${groupe(3, equipement("source-froide", "Rivière ou mer", `<rect x="560" y="600" width="520" height="52" fill="transparent"/><path d="M930 600V545" stroke="#1f9d77" stroke-width="10"/>`, 780, 638))}
</svg>`;
