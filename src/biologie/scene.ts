// Dessin du cycle de l'eau (SVG fixe, écrit à la main : aucun texte saisi n'y entre). Chaque zone `data-fiche` est cliquable.
const z = (cle: string, nom: string, dessin: string, x: number, y: number): string =>
  `<g class="bio-zone" data-fiche="${cle}" role="button" tabindex="0" aria-label="${nom}">${dessin}<text class="bio-etiquette" x="${x}" y="${y}">${nom}</text></g>`;
const fleche = (d: string): string => `<path class="bio-flux" d="${d}" marker-end="url(#bio-pointe)"/><path class="bio-prise" d="${d}"/>`;
const gouttes = (classe: string, x: number, y: number, pas: number, nb: number): string =>
  Array.from({ length: nb }, (_, i) => `<circle class="${classe}" cx="${x + i * pas}" cy="${y + (i % 3) * 12}" r="3.2" style="animation-delay:-${((i * 7) % 20) / 10}s"/>`).join("");
const sapin = (x: number, y: number): string => `<path fill="#2f7d55" d="M${x} ${y - 46}l18 46h-36z"/><rect x="${x - 3}" y="${y}" width="6" height="10" fill="#6b4a2f"/>`;

export const SCENE_EAU = `<svg viewBox="0 0 1200 720" xmlns="http://www.w3.org/2000/svg" aria-label="Schéma du cycle de l'eau">
<defs><marker id="bio-pointe" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0L10 5L0 10z" fill="#0b4f8a"/></marker></defs>
${z("atmosphere", "Atmosphère", `<rect width="1200" height="720" fill="#d6eefb"/>`, 600, 30)}
<circle cx="85" cy="80" r="42" fill="#ffd45c"/>
<path fill="#b9b2a6" d="M560 430L760 170L850 290L930 130L1200 430z"/>
<path fill="#8c7b62" d="M0 520H1200V720H0z"/>
<path fill="#7fbf6a" d="M300 470C420 430 520 440 640 430C800 400 950 380 1200 420V545H300z"/>
${z("glaciers", "Glaciers", `<path fill="#fff" d="M930 130L1010 215L975 210L955 250L915 200L880 222z"/><path fill="#e8f7ff" d="M945 195C990 240 1000 290 975 330L945 315C955 280 935 250 915 215z"/>`, 1070, 285)}
${z("sol", "Sols", `<path fill="#a9825a" d="M300 520H1200V575H300z"/>`, 1120, 555)}
${z("nappe", "Nappe souterraine", `<path fill="#5aa9d6" d="M260 620C480 590 760 640 1200 600V690C820 720 520 680 260 700z"/>`, 760, 672)}
${z("ocean", "Océan", `<path fill="#1f7fbf" d="M0 450C60 440 100 460 170 450S280 445 345 470L250 720H0z"/>`, 110, 540)}
${z("lac", "Lac", `<ellipse cx="760" cy="455" rx="75" ry="24" fill="#2b95cf"/>`, 760, 505)}
${z("riviere", "Rivière", `<path class="bio-lit" d="M955 325C900 380 860 440 830 455M688 458C590 480 470 450 335 472"/><path class="bio-courant" d="M955 325C900 380 860 440 830 455M688 458C590 480 470 450 335 472"/>`, 520, 492)}
${z("biosphere", "Végétation", [430, 475, 520, 565, 610].map((x, i) => sapin(x, 432 - (i % 2) * 8)).join(""), 520, 462)}
${z("condensation", "Condensation", `<g fill="#fff"><ellipse cx="300" cy="130" rx="85" ry="38"/><ellipse cx="355" cy="110" rx="62" ry="40"/><ellipse cx="410" cy="135" rx="70" ry="32"/></g>`, 350, 78)}
${z("precipitations", "Précipitations", `<g fill="#aab8c8"><ellipse cx="790" cy="95" rx="90" ry="34"/><ellipse cx="850" cy="80" rx="62" ry="36"/></g><rect x="710" y="120" width="180" height="120" fill="transparent"/>${gouttes("bio-pluie", 725, 135, 17, 10)}`, 815, 36)}
${z("evaporation", "Évaporation", `${fleche("M120 430C110 330 170 230 250 160")}${gouttes("bio-vapeur", 90, 410, 24, 7)}`, 135, 290)}
${z("transpiration", "Transpiration", `${fleche("M470 365C460 290 430 230 400 180")}${gouttes("bio-vapeur", 440, 355, 16, 4)}`, 520, 285)}
${z("evapotranspiration", "Évapotranspiration", `${fleche("M625 410C640 300 560 190 470 150")}`, 680, 345)}
${z("sublimation", "Sublimation", `${fleche("M1000 200C1060 160 1060 110 1010 75")}`, 1090, 155)}
${z("depot", "Dépôt", `${fleche("M900 60C950 70 955 100 940 135")}`, 975, 58)}
${z("ruissellement", "Ruissellement", `${fleche("M915 300C870 350 850 390 800 430")}`, 935, 385)}
${z("infiltration", "Infiltration", `${fleche("M680 480V560")}`, 620, 548)}
${z("percolation", "Percolation", `${fleche("M880 500V625")}`, 955, 600)}
${z("souterraine", "Écoulement souterrain et sources", `${fleche("M720 655C560 660 430 650 260 600")}`, 450, 632)}
<path class="bio-flux bio-flux-haut" d="M430 100C520 60 620 60 690 85" marker-end="url(#bio-pointe)"/>
</svg>`;
