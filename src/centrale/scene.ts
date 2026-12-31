// Schéma pédagogique d'une centrale à eau sous pression (SVG fixe écrit à la main : aucun texte saisi n'y entre).
// Volontairement simplifié : ce n'est le plan d'aucune installation réelle. Chaque zone `data-fiche` est cliquable.
// Les trois circuits ne se touchent jamais : la chaleur passe à travers les parois (générateur de vapeur, condenseur).
// Couleurs : primaire rouge-orange (#d9481c), secondaire bleu (#1f6fb5), refroidissement turquoise (#0f9d98).

const zone = (cle: string, nom: string, contenu: string): string => `<g class="bio-zone" data-fiche="${cle}" role="button" tabindex="0" aria-label="${nom}">${contenu}</g>`;
const et = (x: number, y: number, texte: string, ancre = "middle"): string => `<text class="bio-etiquette cen-et" x="${x}" y="${y}" text-anchor="${ancre}">${texte}</text>`;
/** Tuyau : trait de fond + points qui avancent dans le sens du dessin. `prise` élargit la zone de clic. */
const tuyau = (d: string, circuit: "p" | "s" | "r", prise = true, vapeur = false): string =>
  `<path class="cen-tuyau cen-${circuit}${vapeur ? " cen-vap" : ""}" d="${d}"/><path class="cen-flux cen-f${circuit}" d="${d}"/>${prise ? `<path class="bio-prise cen-prise" d="${d}"/>` : ""}`;
const bouffees = (x: number, y: number, pas: number, nb: number, classe = "cen-bouffee"): string =>
  Array.from({ length: nb }, (_, i) => `<circle class="${classe}" cx="${x + i * pas}" cy="${y}" r="${6 + (i % 3) * 2}" style="animation-delay:-${((i * 7) % 20) / 10}s"/>`).join("");
const chaleur = (x: number, y: number, n: number): string =>
  Array.from({ length: n }, (_, i) => `<path class="cen-chaleur" d="M${x + i * 22} ${y}l6 9l6 -9z" style="animation-delay:-${i * 0.4}s"/>`).join("");
/** Roue de turbine : trois pales qui se croisent, tournant autour de leur centre. */
const roue = (cx: number, cy: number, r: number, retard: number): string =>
  `<g class="cen-tourne" style="animation-delay:-${retard}s"><path d="M${cx - r} ${cy}H${cx + r}M${cx} ${cy - r}V${cy + r}M${cx - r * 0.7} ${cy - r * 0.7}L${cx + r * 0.7} ${cy + r * 0.7}M${cx - r * 0.7} ${cy + r * 0.7}L${cx + r * 0.7} ${cy - r * 0.7}" class="cen-pale"/></g>`;
const pylone = (x: number): string =>
  `<path class="cen-pylone" d="M${x - 22} 262L${x} 120L${x + 22} 262M${x - 15} 200H${x + 15}M${x - 28} 150H${x + 28}M${x - 19} 232H${x + 19}"/>`;

export const SCENE_CENTRALE = `<svg viewBox="0 0 1200 720" xmlns="http://www.w3.org/2000/svg" aria-label="Schéma d'une centrale nucléaire à eau sous pression">
<defs>
  <marker id="cen-pointe-p" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0L10 5L0 10z" fill="#d9481c"/></marker>
</defs>
<rect width="1200" height="720" fill="#e6f0f7"/>
<rect y="560" width="1200" height="60" fill="#a9bba3"/>
${zone(
  "source",
  "Source d'eau froide",
  `<rect y="610" width="1200" height="110" fill="#4aa3c7"/><path d="M0 640C100 628 200 652 300 640S500 628 600 640S800 652 900 640S1100 628 1200 640" fill="none" stroke="#8fd0e8" stroke-width="3"/>${et(250, 690, "Source d'eau froide (fleuve ou mer)")}`,
)}

<rect x="440" y="85" width="360" height="345" rx="12" fill="#eceff3" stroke="#8a93a0" stroke-width="3" opacity="0.7"/>
<text class="cen-hall" x="790" y="418" text-anchor="end">Salle des machines</text>
${zone(
  "batiment",
  "Bâtiment réacteur",
  `<path d="M8 560V240Q8 70 214 70Q420 70 420 240V560Z" fill="#dde2e8" stroke="#6b7480" stroke-width="4"/>${et(214, 548, "Bâtiment réacteur (zone nucléaire)")}
${zone(
  "pressuriseur",
  "Pressuriseur",
  `<rect x="195" y="130" width="40" height="125" rx="18" fill="#f1d9cf" stroke="#7a3a2a" stroke-width="3.5"/><path d="M197 205H233V240Q233 253 215 253Q197 253 197 240Z" fill="#f08a62"/><path d="M203 232l6 -8l6 8l6 -8l6 8" fill="none" stroke="#7a3a2a" stroke-width="2"/>${bouffees(209, 175, 12, 3, "cen-bulle")}${et(215, 122, "Pressuriseur")}`,
)}
${zone(
  "generateur",
  "Générateur de vapeur",
  `<rect x="290" y="210" width="80" height="270" rx="30" fill="#d6e6f7" stroke="#3b6e8f" stroke-width="3.5"/><path d="M292 240H368V452Q368 478 330 478Q292 478 292 452Z" fill="#8cbfe6"/>${bouffees(312, 225, 18, 3)}${et(330, 505, "Générateur de vapeur")}`,
)}
${zone(
  "reacteur",
  "Réacteur nucléaire",
  `${zone("cuve", "Cuve du réacteur", `<rect x="70" y="240" width="70" height="240" rx="26" fill="#f7e6dc" stroke="#4b4f57" stroke-width="7"/>${et(40, 300, "Cuve")}`)}
${zone(
  "combustible",
  "Combustible nucléaire",
  `<rect x="82" y="350" width="46" height="95" fill="#d9c46a" stroke="#7a6a1f" stroke-width="2"/>${[90, 98, 106, 114, 122].map((x) => `<path d="M${x} 353V442" stroke="#8d7b25" stroke-width="2"/>`).join("")}<text class="bio-etiquette cen-et cen-vert" transform="rotate(-90 118 398)" x="118" y="403" text-anchor="middle">Combustible</text>`,
)}
${zone(
  "barres",
  "Barres de contrôle",
  `<rect x="88" y="198" width="34" height="44" rx="4" fill="#8b929c" stroke="#4b4f57" stroke-width="2.5"/>${[92, 105, 118].map((x) => `<path d="M${x} 242V372" stroke="#2b2f36" stroke-width="5" stroke-linecap="round"/>`).join("")}${et(105, 188, "Barres de contrôle")}`,
)}
${et(105, 505, "Réacteur")}`,
)}

${zone(
  "primaire",
  "Circuit primaire",
  `${tuyau("M140 335H290", "p")}${tuyau("M290 450H140", "p")}${tuyau("M215 255V335", "p")}
<path class="cen-tuyau cen-p cen-fin" d="M290 335H318V260H348V450H290"/><path class="cen-flux cen-fp" d="M290 335H318V260H348V450H290"/>
<path class="cen-tuyau cen-p cen-fin" d="M140 450H105V335H140"/><path class="cen-flux cen-fp" d="M140 450H105V335H140"/>
<circle cx="215" cy="450" r="15" fill="#f4d0c3" stroke="#a23212" stroke-width="3"/><g class="cen-tourne"><path d="M205 450H225M215 440V460" stroke="#a23212" stroke-width="3"/></g>
${chaleur(298, 305, 3)}${et(215, 395, "Circuit primaire")}`,
)}



`,
)}
${zone("secondaire", "Circuit secondaire", `${tuyau("M330 212V150H500", "s", true, true)}${tuyau("M600 196V290", "s", true, true)}${tuyau("M520 358H395V280H370", "s")}<circle cx="465" cy="358" r="12" fill="#cfe3f7" stroke="#1f6fb5" stroke-width="3"/><g class="cen-tourne"><path d="M458 358H472M465 351V365" stroke="#1f6fb5" stroke-width="2.5"/></g>${et(420, 130, "Circuit secondaire")}`)}

<path d="M470 150H700" stroke="#6b7480" stroke-width="9" stroke-linecap="round"/>
${zone(
  "turbine",
  "Turbine",
  `<polygon points="500,128 640,98 640,202 500,172" fill="#b8c2cf" stroke="#5c6673" stroke-width="3.5"/>${roue(530, 150, 22, 0)}${roue(570, 150, 30, 0.5)}${roue(610, 150, 38, 1)}${et(560, 232, "Turbine")}`,
)}
${zone(
  "alternateur",
  "Alternateur",
  `<rect x="690" y="115" width="90" height="70" rx="14" fill="#9fb7d8" stroke="#3d5a80" stroke-width="3.5"/><g class="cen-tourne"><rect x="716" y="140" width="38" height="20" rx="4" fill="#c9503a"/><rect x="722" y="145" width="26" height="10" rx="3" fill="#3d5a80"/></g><path class="cen-eclair" d="M739 124l-8 14h8l-5 14l14 -18h-9l7 -10z" fill="#ffd23f"/>${et(735, 208, "Alternateur")}`,
)}
${zone(
  "transformateur",
  "Transformateur",
  `<rect x="850" y="118" width="64" height="72" rx="8" fill="#d8d2c4" stroke="#6b6352" stroke-width="3.5"/><circle cx="871" cy="154" r="13" fill="none" stroke="#b46b2a" stroke-width="4"/><circle cx="893" cy="154" r="13" fill="none" stroke="#b46b2a" stroke-width="4"/>${et(882, 215, "Transformateur")}`,
)}
${zone(
  "lignes",
  "Lignes à très haute tension",
  `${pylone(1040)}${pylone(1140)}<path class="cen-elec-fond" d="M780 152H850M914 152H1190"/><path class="cen-elec" d="M780 152H850M914 152H1190"/><path class="bio-prise cen-prise" d="M914 152H1190"/>${et(1090, 290, "Lignes très haute tension")}`,
)}

${zone(
  "condenseur",
  "Condenseur",
  `<rect x="520" y="290" width="220" height="80" rx="34" fill="#d3e8f2" stroke="#3b6e8f" stroke-width="3.5"/><path d="M548 357H712" stroke="#1f6fb5" stroke-width="7" stroke-linecap="round" opacity="0.55"/>${bouffees(570, 303, 40, 4)}${chaleur(603, 318, 3)}${et(630, 395, "Condenseur")}`,
)}
${zone(
  "refroidissement",
  "Circuit de refroidissement",
  `${tuyau("M560 650V350H760", "r")}${tuyau("M535 328H745", "r", false)}${tuyau("M535 340H745", "r", false)}${tuyau("M760 350H868", "r")}${tuyau("M920 545V645", "r")}<circle cx="560" cy="590" r="12" fill="#c7f0ee" stroke="#0f9d98" stroke-width="3"/><g class="cen-tourne"><path d="M553 590H567M560 583V597" stroke="#0f9d98" stroke-width="2.5"/></g>${et(578, 520, "Circuit de refroidissement", "start")}`,
)}
${zone(
  "tour",
  "Tour aéroréfrigérante",
  `<path d="M850 545C880 480 885 400 870 330L862 268H978L970 330C955 400 960 480 990 545Z" fill="#e5e7ea" stroke="#7b8491" stroke-width="3.5"/><path d="M880 360C900 350 940 350 960 360" fill="none" stroke="#12a5a0" stroke-width="3"/>${[886, 906, 926, 946].map((x, i) => `<circle class="cen-goutte" cx="${x}" cy="${375 + (i % 2) * 18}" r="3" style="animation-delay:-${i * 0.4}s"/>`).join("")}${bouffees(890, 262, 20, 5, "cen-panache")}${et(1000, 520, "Tour aéroréfrigérante", "start")}`,
)}
</svg>`;

export type EntreeLegende = { cle: string; nom: string; couleur?: string };
/** Équipements proposés sous le schéma (mêmes clés que les zones du dessin). */
export const EQUIPEMENTS: EntreeLegende[] = [
  { cle: "batiment", nom: "Bâtiment réacteur" },
  { cle: "reacteur", nom: "Réacteur nucléaire" },
  { cle: "cuve", nom: "Cuve" },
  { cle: "combustible", nom: "Combustible nucléaire" },
  { cle: "barres", nom: "Barres de contrôle" },
  { cle: "pressuriseur", nom: "Pressuriseur" },
  { cle: "generateur", nom: "Générateur de vapeur" },
  { cle: "turbine", nom: "Turbine" },
  { cle: "alternateur", nom: "Alternateur" },
  { cle: "transformateur", nom: "Transformateur" },
  { cle: "lignes", nom: "Lignes très haute tension" },
  { cle: "condenseur", nom: "Condenseur" },
  { cle: "tour", nom: "Tour aéroréfrigérante" },
  { cle: "source", nom: "Source d'eau froide" },
];
export const CIRCUITS: EntreeLegende[] = [
  { cle: "primaire", nom: "Circuit primaire : l'eau sous pression qui traverse le cœur", couleur: "#d9481c" },
  { cle: "secondaire", nom: "Circuit secondaire : l'eau et la vapeur qui font tourner la turbine", couleur: "#1f6fb5" },
  { cle: "refroidissement", nom: "Circuit de refroidissement : l'eau qui évacue la chaleur", couleur: "#0f9d98" },
];
